import { z } from "zod";

const title = z.string().trim().min(1).max(160);
const short = z.string().trim().max(250);
const description = z.string().trim().max(4000);
const imageId = z.string().uuid();
export const timingSchema = z.object({ name: title, time: title, note: short }).strict();
export const eventSchema = z.object({ name: title, detail: description, category: title }).strict();
export const serviceSchema = z.object({ name: title, description }).strict();
export const projectSchema = z.object({ name: title, description, status: z.enum(["planned", "ongoing", "completed"]) }).strict();
export const gallerySchema = z.object({ imageId, title, alt: title }).strict();
export const contentSchema = z.object({
  announcement: short,
  about: description,
  timings: z.array(timingSchema).max(24),
  events: z.array(eventSchema).max(50),
  sevas: z.array(serviceSchema).max(30),
  facilities: z.array(serviceSchema).max(30),
  projects: z.array(projectSchema).max(30),
  gallery: z.array(gallerySchema).max(100).refine(g=>new Set(g.map(x=>x.imageId)).size===g.length,"Duplicate gallery image"),
  address: short, phone: short, email: z.union([z.literal(""),z.string().trim().email().max(254)]),
  mapUrl: z.union([z.literal(""),z.string().url().max(500).refine(v=>{
    const u=new URL(v); return u.protocol==="https:" && ["maps.google.com","www.google.com","maps.app.goo.gl"].includes(u.hostname) && (u.hostname!=="www.google.com" || u.pathname==="/maps" || u.pathname.startsWith("/maps/"));
  },"Use an official Google Maps URL")]),
  donationDescription: description,
  donationPurposes: z.array(title).min(1).max(12)
}).strict();
export const saveContentSchema = z.object({version:z.number().int().nonnegative(),content:contentSchema}).strict();
export const loginSchema = z.object({idToken:z.string().min(50).max(8192)}).strict();
export const contactSchema = z.object({
  name: title, email: z.string().trim().email().max(254).transform(s=>s.toLowerCase()),
  message: z.string().trim().min(10).max(2000), website:z.string().max(200).optional().default("")
}).strict();
export const administratorSchema = z.object({uid:z.string().min(1).max(128).regex(/^[^/]+$/),role:z.enum(["super_admin","content_editor"]),active:z.boolean()}).strict();
export type Timing = z.infer<typeof timingSchema>;
export type Event = z.infer<typeof eventSchema>;
export type TempleContent = z.infer<typeof contentSchema>;
export type AdministratorRole = "super_admin" | "content_editor";
export type ContentResponse = { content:TempleContent; version:number; published:boolean; donationUrl:string|null };
