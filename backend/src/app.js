import { sendContactMail } from "./contact-mail.js";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import multer from "multer";
import sharp from "sharp";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
} from "@aws-sdk/client-s3";
import { resources, sanitize } from "./resources.js";
import { z } from "zod";
export function createApp(config, overrides = {}) {
  const app = express();
  app.disable("x-powered-by");
  app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
  app.use(
    cors({ origin: config.FRONTEND_ORIGIN.split(",").map((s) => s.trim()) }),
  );
  app.use(express.json({ limit: "64kb" }));
  app.use(
    "/api",
    rateLimit({
      windowMs: 60_000,
      limit: 120,
      standardHeaders: true,
      legacyHeaders: false,
    }),
  );
  const supabase = overrides.createClient || createClient;
  const client = (token) =>
    supabase(config.SUPABASE_URL, config.SUPABASE_ANON_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
      ...(token
        ? { global: { headers: { Authorization: `Bearer ${token}` } } }
        : {}),
    });
  const s3 =
    overrides.s3 ||
    new S3Client({
      region: "auto",
      endpoint: `https://${config.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: config.R2_ACCESS_KEY_ID,
        secretAccessKey: config.R2_SECRET_ACCESS_KEY,
      },
    });
  const guard = async (req, res, next) => {
    try {
      const m = /^Bearer (.+)$/.exec(req.get("authorization") || "");
      if (!m) return res.status(401).json({ error: "Sign in required." });
      const db = client(m[1]);
      const { data, error } = await db.auth.getUser(m[1]);
      if (error || !data.user)
        return res.status(401).json({ error: "Session invalid or expired." });
      const admin = await db.rpc("is_admin");
      if (admin.error || !admin.data)
        return res
          .status(403)
          .json({ error: "This account is not an administrator." });
      req.db = db;
      next();
    } catch {
      res.status(503).json({ error: "Authentication service unavailable." });
    }
  };
  app.get("/api/health", (_req, res) => res.json({ ok: true }));
  app.post(
    "/api/contact",
    rateLimit({
      windowMs: 10 * 60_000,
      limit: 5,
      standardHeaders: true,
      legacyHeaders: false,
    }),
    async (req, res, next) => {
      try {
        if (!config.SUPABASE_SERVICE_ROLE_KEY)
          return res
            .status(503)
            .json({ error: "Contact submission is not configured." });
        const body = z
          .object({
            name: z.string().trim().min(1).max(120),
            email: z.string().trim().email().max(200),
            message: z.string().trim().min(10).max(4000),
            service_id: z.string().uuid().nullable().optional(),
          })
          .strict()
          .parse(req.body);
        const admin = supabase(
          config.SUPABASE_URL,
          config.SUPABASE_SERVICE_ROLE_KEY,
          { auth: { persistSession: false, autoRefreshToken: false } },
        );
        const { error } = await admin
          .from("enquiries")
          .insert({ ...body, status: "Active" });
        if (error) throw error;
        const emailStatus = await (overrides.sendContactMail || sendContactMail)(config, body);
        if (emailStatus !== "accepted") console.warn("Contact email notification:", emailStatus);
        res.status(201).json({ ok: true, emailStatus });
      } catch (err) {
        next(err);
      }
    },
  );
  app.get("/api/admin/session", guard, (_req, res) => res.json({ ok: true }));
  // Anonymous client preserves public RLS visibility; no private records are exposed.
  app.get("/api/public/stats", async (_req,res,next)=>{
    try {
      const db=client();
      const results=await Promise.all([
        db.from('projects').select('id',{count:'exact',head:true}).eq('status','Published'),
        db.from('projects').select('id',{count:'exact',head:true}).eq('status','Published').or('category.ilike.POS systems,category.ilike.POS'),
        db.from('staff').select('id',{count:'exact',head:true}).eq('status','Active')
      ]);
      const failed=results.find(r=>r.error);if(failed)throw failed.error;
      if(results.some(r=>!Number.isInteger(r.count)))throw new Error('Count response unavailable');
      res.json({data:{projects:results[0].count,posProjects:results[1].count,staff:results[2].count}});
    } catch(error){next(error)}
  });
  app.get("/api/public/:resource", async (req, res, next) => {
    try {
      const r = resources[req.params.resource];
      if (!r?.publicColumns)
        return res.status(404).json({ error: "Not found." });
      let query = client().from(r.table).select(r.publicColumns).limit(200);
      const publicStatus = {categories:"Active", staff:"Active", website:"Active", projects:"Published", blog:"Published", news:"Published", services:"Published", testimonials:"Published"}[req.params.resource];
      if(publicStatus) query = query.eq("status", publicStatus);
      if(req.params.resource === "news") query = query.lte("published_at", new Date().toISOString()).order("published_at", {ascending:false});
      else if(["projects", "blog"].includes(req.params.resource)) query = query.order("created_at", {ascending:false});
      if (
        ["services", "testimonials", "project-images"].includes(
          req.params.resource,
        )
      )
        query = query.order("display_order");
      const { data, error } = await query;
      if (error) throw error;
      res.json({ data });
    } catch (err) {
      next(err);
    }
  });
  app.use("/api/admin", guard);
  app.get("/api/admin/:resource", async (req, res, next) => {
    try {
      const r = resources[req.params.resource];
      if (!r) return res.status(404).json({ error: "Not found." });
      const { data, error } = await req.db.from(r.table).select("*").limit(500);
      if (error) throw error;
      res.json({ data });
    } catch (err) {
      next(err);
    }
  });
  app.post("/api/admin/:resource", async (req, res, next) => {
    try {
      const r = resources[req.params.resource];
      if (!r) return res.status(404).json({ error: "Not found." });
      let body = sanitize(req.params.resource, req.body);
      if (req.params.resource === "website") body.id = 1;
      const { data, error } = await req.db
        .from(r.table)
        .insert(body)
        .select()
        .single();
      if (error) throw error;
      res.status(201).json({ data });
    } catch (err) {
      next(err);
    }
  });
  app.patch("/api/admin/:resource/:id", async (req, res, next) => {
    try {
      const r = resources[req.params.resource];
      if (!r) return res.status(404).json({ error: "Not found." });
      const body = sanitize(req.params.resource, req.body, true);
      if (!Object.keys(body).length)
        return res.status(400).json({ error: "No fields supplied." });
      const { data, error } = await req.db
        .from(r.table)
        .update(body)
        .eq("id", req.params.id)
        .select()
        .maybeSingle();
      if (error) throw error;
      if (!data) return res.status(404).json({ error: "Record not found." });
      res.json({ data });
    } catch (err) {
      next(err);
    }
  });
  app.delete("/api/admin/:resource/:id", async (req, res, next) => {
    try {
      const r = resources[req.params.resource];
      if (!r) return res.status(404).json({ error: "Not found." });
      const { data, error } = await req.db
        .from(r.table)
        .delete()
        .eq("id", req.params.id)
        .select("id")
        .maybeSingle();
      if (error) throw error;
      if (!data) return res.status(404).json({ error: "Record not found." });
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  });
  app.post(
    "/api/media",
    guard,
    upload.single("image"),
    async (req, res, next) => {
      try {
        if (!req.file)
          return res.status(400).json({ error: "Select an image." });
        const image = sharp(req.file.buffer, { limitInputPixels: 20_000_000 });
        const metadata = await image.metadata();
        if (!["jpeg", "png", "webp"].includes(metadata.format))
          return res
            .status(400)
            .json({ error: "Only JPEG, PNG and WebP images are accepted." });
        const output = await image
          .rotate()
          .resize({
            width: 1800,
            height: 1800,
            fit: "inside",
            withoutEnlargement: true,
          })
          .webp({ quality: 82 })
          .toBuffer();
        const key = `media/${randomUUID()}.webp`;
        await s3.send(
          new PutObjectCommand({
            Bucket: config.R2_BUCKET,
            Key: key,
            Body: output,
            ContentType: "image/webp",
          }),
        );
        res
          .status(201)
          .json({
            url: `${config.API_PUBLIC_URL.replace(/\/$/, "")}/api/media/${key.split("/")[1]}`,
          });
      } catch (err) {
        next(err);
      }
    },
  );
  app.get("/api/media/:file", async (req, res, next) => {
    try {
      if (
        !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.webp$/i.test(
          req.params.file,
        )
      )
        return res.sendStatus(404);
      const item = await s3.send(
        new GetObjectCommand({
          Bucket: config.R2_BUCKET,
          Key: `media/${req.params.file}`,
        }),
      );
      res.set({
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=86400",
        "X-Content-Type-Options": "nosniff",
      });
      item.Body.on("error", next);
      item.Body.pipe(res);
    } catch (err) {
      if (err.name === "NoSuchKey" || err.$metadata?.httpStatusCode === 404)
        return res.sendStatus(404);
      next(err);
    }
  });
  app.use((err, req, res, _next) => {
    if (err.code === "23505")
      return res
        .status(409)
        .json({
          error: "This name or slug already exists. Please choose another.",
        });
    if (err.code === "23503")
      return res
        .status(409)
        .json({
          error:
            "This record is linked to other data. Choose a valid linked record, or reassign projects before deleting a category.",
        });
    if (err.name === "ZodError")
      return res
        .status(400)
        .json({
          error: err.issues
            .map((x) => `${x.path.join(".")}: ${x.message}`)
            .join("; "),
        });
    if (err.code === "LIMIT_FILE_SIZE")
      return res.status(413).json({ error: "Image must be 5 MB or smaller." });
    console.error("Request failed:", err.message);
    return res
      .status(500)
      .json({ error: "Request failed. Check backend logs and configuration." });
  });
  return app;
}
