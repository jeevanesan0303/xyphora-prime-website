import { z } from "zod";
const opt = z.string().trim().max(12000).nullable().optional();
const name = z.string().trim().min(1).max(200);
const uuid = z.string().uuid().nullable().optional();
const textStatus = z.enum([
  "Active",
  "Inactive",
  "In progress",
  "Completed",
  "Archived",
]);
const pubStatus = z.enum(["Draft", "Published", "Archived"]);
const slug = z
  .string()
  .trim()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .max(200)
  .nullable()
  .optional();
const url = z
  .union([
    z.string().url().max(2048),
    z.string().regex(/^\/images\/[a-z0-9._-]+$/i),
    z.literal(""),
    z.null(),
  ])
  .optional();
export const resources = {
  categories: {
    table: "categories",
    publicColumns: "id,name,slug,status",
    schema: z.object({
      name,
      slug: z
        .string()
        .trim()
        .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
      status: z.enum(["Active", "Inactive"]),
    }),
  },
  staff: {
    table: "staff",
    publicColumns:
      "id,name,position,image_url,status,linkedin_url,facebook_url,instagram_url,github_url",
    schema: z.object({
      name,
      position: opt,
      email: z.union([z.string().email(), z.literal(""), z.null()]).optional(),
      image_url: url,
      linkedin_url: url,
      facebook_url: url,
      instagram_url: url,
      github_url: url,
      status: textStatus,
    }),
  },
  clients: {
    table: "clients",
    schema: z.object({ name, contact: opt, location: opt, status: textStatus }),
  },
  projects: {
    table: "projects",
    publicColumns:
      "id,name,client_name,category,description,project_url,image_url,status,created_at,slug,seo_title,seo_description,seo_image_url,project_stage,is_featured",
    schema: z.object({
      name,
      client_id: uuid,
      client_name: opt,
      project_stage: z.enum(["Live", "Ongoing", "Upcoming"]).optional(),
      is_featured: z.boolean().optional(),
      category: name,
      description: opt,
      project_url: url,
      image_url: url,
      status: pubStatus,
      slug,
      seo_title: opt,
      seo_description: opt,
      seo_image_url: url,
    }),
  },
  blog: {
    table: "blog_posts",
    publicColumns:
      "id,title,category,content,image_url,status,created_at,slug,seo_title,seo_description,seo_image_url",
    schema: z.object({
      title: name,
      category: opt,
      content: opt,
      image_url: url,
      status: pubStatus,
      slug,
      seo_title: opt,
      seo_description: opt,
      seo_image_url: url,
    }),
  },
  news: {
    table: "news_posts",
    publicColumns:
      "id,title,category,content,image_url,status,created_at,slug,seo_title,seo_description,seo_image_url,summary,author,published_at",
    schema: z.object({
      title: name,
      summary: opt,
      author: opt,
      published_at: z.string().datetime({offset:true}).optional(),
      category: opt,
      content: opt,
      image_url: url,
      status: pubStatus,
      slug,
      seo_title: opt,
      seo_description: opt,
      seo_image_url: url,
    }),
  },
  enquiries: {
    table: "enquiries",
    schema: z.object({
      name,
      email: z.union([z.string().email(), z.literal(""), z.null()]).optional(),
      message: opt,
      status: textStatus,
      service_id: uuid,
    }),
  },
  tasks: {
    table: "tasks",
    schema: z.object({
      title: name,
      assigned_staff_id: uuid,
      project_id: uuid,
      due_date: z
        .union([
          z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
          z.literal(""),
          z.null(),
        ])
        .optional(),
      status: textStatus,
    }),
  },
  website: {
    table: "website_content",
    publicColumns: "id,hero_heading,hero_text,about_heading,about_text,status",
    schema: z.object({
      hero_heading: name,
      hero_text: opt,
      about_heading: opt,
      about_text: opt,
      status: textStatus,
    }),
  },
  services: {
    table: "services",
    publicColumns:
      "id,name,slug,short_description,full_description,image_url,seo_title,seo_description,display_order,status",
    schema: z.object({
      name,
      slug: z
        .string()
        .trim()
        .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
      short_description: opt,
      full_description: opt,
      image_url: url,
      seo_title: opt,
      seo_description: opt,
      display_order: z.coerce.number().int(),
      status: pubStatus,
    }),
  },
  testimonials: {
    table: "testimonials",
    publicColumns:
      "id,display_name,company_name,message,image_url,display_order,status",
    schema: z.object({
      client_id: uuid,
      display_name: name,
      company_name: opt,
      message: name,
      image_url: url,
      display_order: z.coerce.number().int(),
      status: pubStatus,
    }),
  },
  "project-images": {
    table: "project_images",
    publicColumns: "id,project_id,image_url,alt_text,display_order",
    schema: z.object({
      project_id: z.string().uuid(),
      image_url: z.string().url(),
      alt_text: opt,
      display_order: z.coerce.number().int(),
    }),
  },
};
export function sanitize(resource, body, partial = false) {
  const schema = partial
    ? resources[resource].schema.partial()
    : resources[resource].schema;
  return schema.strict().parse(body);
}
