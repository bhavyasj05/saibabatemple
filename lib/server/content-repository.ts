import "server-only";
import { FieldValue } from "firebase-admin/firestore";
import { db,firebaseConfigured } from "./firebase";
import { contentSchema,type ContentResponse,type TempleContent } from "../schema";
import { defaultContent } from "../content";
import { HttpError } from "./http";
import type {Session} from "./session";

const partition = {
  homepage:["about"],
  announcements:["announcement"],
  schedules:["timings"],
  events:["events"],
  sevas:["sevas"],
  facilities:["facilities"],
  projects:["projects"],
  galleryAlbums:["gallery"],
  templeSettings:["address","phone","email","mapUrl","donationDescription","donationPurposes"]
} as const;
const collections=Object.keys(partition) as (keyof typeof partition)[];
const metaPath="websiteState/current";
export function donationUrl():string|null{
  const raw=process.env.RAZORPAY_HOSTED_DONATION_URL;
  if(!raw)return null;
  try{const u=new URL(raw);if(u.protocol==="https:"&&!u.username&&!u.password&&["rzp.io","rzp.in","pages.razorpay.com","razorpay.com"].includes(u.hostname))return u.href;}catch{}
  return null;
}
export async function readContent():Promise<ContentResponse>{
  if(!firebaseConfigured())return {content:defaultContent,version:0,published:false,donationUrl:null};
  const database=db();
  const refs=[database.doc(metaPath),...collections.map(c=>database.collection(c).doc("current"))];
  const [meta,...parts]=await database.getAll(...refs);
  if(!meta.exists)return {content:defaultContent,version:0,published:false,donationUrl:donationUrl()};
  const result:Record<string,unknown>={...defaultContent};
  for(let i=0;i<collections.length;i++){
    const data=parts[i].data();
    if(!data)throw new Error("Incomplete published content");
    for(const key of partition[collections[i]])result[key]=data[key];
  }
  return {content:contentSchema.parse(result),version:meta.get("version"),published:true,donationUrl:donationUrl()};
}
export async function publishContent(content:TempleContent,expectedVersion:number,user:Session){
  const database=db(); const metaRef=database.doc(metaPath);
  return database.runTransaction(async tx=>{
    const [meta,gallery,actor]=await tx.getAll(metaRef,database.collection("galleryAlbums").doc("current"),database.collection("administrators").doc(user.uid));
    if(actor.get("active")!==true||!["content_editor","super_admin"].includes(actor.get("role")))throw new HttpError(403,"Administrator access required");
    const version=meta.exists?Number(meta.get("version")):0;
    if(version!==expectedVersion)throw new HttpError(409,"Content has changed. Reload before saving.");
    const previous=(gallery.get("gallery")||[]) as {imageId:string}[];
    const imageIds=[...new Set([...previous.map(x=>x.imageId),...content.gallery.map(x=>x.imageId)])];
    const imageRefs=imageIds.map(id=>database.collection("media").doc(id));
    const mediaDocs=imageRefs.length?await tx.getAll(...imageRefs):[];
    for(const entry of content.gallery){
      const doc=mediaDocs.find(current=>current.id===entry.imageId);
      if(!doc?.exists)throw new HttpError(400,"Gallery contains an unknown image");
    }
    for(const collection of collections){
      const data:Record<string,unknown>={updatedAt:FieldValue.serverTimestamp()};
      for(const key of partition[collection])data[key]=content[key];
      tx.set(database.collection(collection).doc("current"),data);
    }
    for(const doc of mediaDocs)if(doc.exists)tx.update(doc.ref,{published:content.gallery.some(x=>x.imageId===doc.id)});
    tx.set(metaRef,{version:version+1,updatedAt:FieldValue.serverTimestamp(),updatedBy:user.uid});
    tx.set(database.collection("auditLogs").doc(),{action:"content.publish",actor:user.uid,role:user.role,version:version+1,createdAt:FieldValue.serverTimestamp()});
    return version+1;
  });
}
