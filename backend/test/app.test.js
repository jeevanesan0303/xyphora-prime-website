import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { createApp } from "../src/app.js";
import { sanitize } from "../src/resources.js";
const config = {
  FRONTEND_ORIGIN: "http://localhost:5173",
  SUPABASE_URL: "https://example.supabase.co",
  SUPABASE_ANON_KEY: "test",
  R2_ACCOUNT_ID: "test",
  R2_ACCESS_KEY_ID: "test",
  R2_SECRET_ACCESS_KEY: "test",
  R2_BUCKET: "test",
  API_PUBLIC_URL: "http://localhost:3001",
};
const fake = (_url, _key, options) => {
  const token = options.global?.headers.Authorization;
  return {
    auth: {
      getUser: async () =>
        token === "Bearer good"
          ? { data: { user: { id: "u" } } }
          : { data: { user: null }, error: true },
    },
    rpc: async () => ({ data: token === "Bearer good" }),
    from: () => ({
      select: () => ({
        limit: () => ({eq(){return this},order(){return this},then(resolve,reject){return Promise.resolve({data:[],error:null}).then(resolve,reject)}}),
      }),
    }),
  };
};
const app = createApp(config, {
  createClient: fake,
  s3: {
    send: async () => {
      throw new Error("unexpected R2 call");
    },
  },
});
test("admin and upload routes require a bearer token", async () => {
  assert.equal((await request(app).get("/api/admin/staff")).status, 401);
  assert.equal((await request(app).post("/api/media")).status, 401);
});
test("invalid token denied and verified admin permitted", async () => {
  assert.equal(
    (
      await request(app)
        .get("/api/admin/session")
        .set("Authorization", "Bearer bad")
    ).status,
    401,
  );
  assert.equal(
    (
      await request(app)
        .get("/api/admin/session")
        .set("Authorization", "Bearer good")
    ).status,
    200,
  );
});
test("private resources are unavailable in public endpoint", async () => {
  assert.equal((await request(app).get("/api/public/clients")).status, 404);
  assert.equal((await request(app).get("/api/public/staff")).status, 200);
});
test("schema rejects unexpected columns and empty required fields", () => {
  assert.throws(() => sanitize("clients", { name: "", status: "Active" }));
  assert.throws(() =>
    sanitize("clients", { name: "Test", status: "Active", owner: "bad" }),
  );
  assert.equal(
    sanitize("clients", { name: "Test", status: "Active" }).name,
    "Test",
  );
});

test("category schema and staff social fields match migration", () => {
  assert.equal(
    sanitize("categories", {
      name: "eCommerce",
      slug: "ecommerce",
      status: "Active",
    }).slug,
    "ecommerce",
  );
  assert.throws(() =>
    sanitize("categories", {
      name: "Bad",
      slug: "Bad Slug!",
      status: "Active",
    }),
  );
  assert.throws(() =>
    sanitize("categories", {
      name: "Hidden",
      slug: "hidden",
      status: "Published",
    }),
  );
  assert.equal(
    sanitize("staff", {
      name: "Team member",
      status: "Active",
      linkedin_url: "https://www.linkedin.com/in/example/",
    }).name,
    "Team member",
  );
});

test('public statistics use exact database counts and public visibility filters', async () => {
  const calls = [];
  const countClient = (_url, _key, options) => {
    assert.equal(options.global, undefined);
    return {
      from(table) {
        const call = { table };
        calls.push(call);
        return {
          select(columns, opts) {
            assert.equal(columns, 'id');
            assert.deepEqual(opts, { count: 'exact', head: true });
            return {
              eq(column, value) {
                call[column] = value;
                return {
                  then(resolve, reject) {
                    return Promise.resolve({ count: table === 'staff' ? 5 : 12, error: null }).then(resolve, reject);
                  },
                  or(filter) {
                    call.filter = filter;
                    return Promise.resolve({ count: 3, error: null });
                  }
                };
              }
            };
          }
        };
      }
    };
  };
  const countApp = createApp(config, { createClient: countClient, s3: {} });
  const result = await request(countApp).get('/api/public/stats');
  assert.equal(result.status, 200);
  assert.deepEqual(result.body.data, { projects: 12, posProjects: 3, staff: 5 });
  assert.deepEqual(calls.map(c => c.status), ['Published', 'Published', 'Active']);
  assert.equal(calls[1].filter, 'category.ilike.POS systems,category.ilike.POS');
});


test('project progress is independent of publication and featured accepts booleans only', () => {
 const row = sanitize('projects', {name:'Test',category:'Websites',status:'Draft',project_stage:'Ongoing',is_featured:true});
 assert.equal(row.status,'Draft'); assert.equal(row.project_stage,'Ongoing'); assert.equal(row.is_featured,true);
 assert.throws(()=>sanitize('projects',{name:'Test',category:'Websites',status:'Published',project_stage:'Invalid'}));
 assert.throws(()=>sanitize('projects',{name:'Test',category:'Websites',status:'Published',is_featured:'false'}));
});
test('public project listing explicitly filters publication, never progress', async()=>{
 const filters=[];
 const publicApp=createApp(config,{s3:{},createClient:()=>({from:()=>({select:()=>({limit(){return this},eq(k,v){filters.push([k,v]);return this},order(){return this},then(resolve,reject){return Promise.resolve({data:[],error:null}).then(resolve,reject)}})})})});
 const response=await request(publicApp).get('/api/public/projects');
 assert.equal(response.status,200);assert.deepEqual(filters,[['status','Published']]);
});
