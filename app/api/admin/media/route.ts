import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { FieldValue } from "firebase-admin/firestore";
import { db,mediaBucket } from "@/lib/server/firebase";
import { getSession } from "@/lib/server/session";
import { json,fail,HttpError,requireSameOrigin } from "@/lib/server/http";
export const runtime="nodejs";
const limit=4*1024*1024;
export async function POST(request:Request){
  try{
    requireSameOrigin(request);const user=await getSession();
    const length=Number(request.headers.get("content-length")||0);
    if(length>limit+32_000)throw new HttpError(413,"Photo must be smaller than 4 MB");
    if(!request.headers.get("content-type")?.startsWith("multipart/form-data"))throw new HttpError(415,"Expected multipart form data");
    // Bound the entire stream before invoking the multipart parser.
    const reader=request.body?.getReader(); if(!reader)throw new HttpError(400,"Missing upload");
    const chunks:Uint8Array[]=[];let total=0;
    while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>limit+32_000){await reader.cancel();throw new HttpError(413,"Photo must be smaller than 4 MB");}chunks.push(value);}
    const body=Buffer.concat(chunks);
    const form=await new Response(body,{headers:{"Content-Type":request.headers.get("content-type")!}}).formData();
    const image=form.get("image");if(!(image instanceof File)||!image.size||image.size>limit)throw new HttpError(400,"Choose a photo smaller than 4 MB");
    if(!["image/jpeg","image/png","image/webp"].includes(image.type))throw new HttpError(415,"Use JPG, PNG or WebP");
    let optimized:Buffer;
    try {
      const input=Buffer.from(await image.arrayBuffer());
      const pipeline=sharp(input,{limitInputPixels:30_000_000,failOn:"error"});
      const info=await pipeline.metadata();
      if(!["jpeg","png","webp"].includes(info.format||"")||(info.pages||1)>1)throw new Error("Unsupported image");
      optimized=await pipeline.rotate().resize({width:1800,height:1800,fit:"inside",withoutEnlargement:true}).webp({quality:82}).toBuffer();
    }catch{throw new HttpError(400,"Invalid or unsupported photograph");}
    const id=randomUUID();const path="temple-media/gallery/"+id+".webp";const object=mediaBucket().file(path);
    await object.save(optimized,{resumable:false,metadata:{contentType:"image/webp",cacheControl:"private,no-store"}});
    const database=db();
    try{const batch=database.batch();batch.create(database.collection("media").doc(id),{path,mimeType:"image/webp",size:optimized.length,published:false,createdBy:user.uid,createdAt:FieldValue.serverTimestamp()});batch.create(database.collection("auditLogs").doc(),{action:"media.upload",actor:user.uid,mediaId:id,createdAt:FieldValue.serverTimestamp()});await batch.commit();}
    catch(error){await object.delete({ignoreNotFound:true}).catch(()=>{});throw error;}
    return json({imageId:id,url:"/api/media/"+id},201);
  }catch(error){return fail(error);}
}
