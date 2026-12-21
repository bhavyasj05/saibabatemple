import { createHash } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { contactSchema } from "@/lib/schema";
import { db,firebaseConfigured } from "@/lib/server/firebase";
import { json,fail,HttpError,requireSameOrigin,parseJson } from "@/lib/server/http";
export const runtime="nodejs";
export async function POST(request:Request){try{
  requireSameOrigin(request);
  const {name,email,message,website}=await parseJson(request,contactSchema,10_000);
  if(website)return json({ok:true},201); // Honeypot.
  if(!firebaseConfigured())throw new HttpError(503,"Contact form is not configured");
  const database=db();
  // Global and per-email limits reduce spam; add an approved CAPTCHA or WAF before public launch.
  const hour=Math.floor(Date.now()/3_600_000), key=createHash("sha256").update(email).digest("hex");
  const global=database.collection("contactRateLimits").doc("global_"+hour);
  const personal=database.collection("contactRateLimits").doc(key+"_"+hour);
  await database.runTransaction(async tx=>{
    const [globalSnap,personalSnap]=await tx.getAll(global,personal);
    if((globalSnap.get("count")||0)>=100||(personalSnap.get("count")||0)>=3)throw new HttpError(429,"Too many enquiries. Try again later.");
    const expireAt=new Date((hour+2)*3_600_000);
    for(const ref of [global,personal])tx.set(ref,{count:FieldValue.increment(1),expireAt},{merge:true});
    tx.create(database.collection("enquiries").doc(),{name,email,message,status:"new",createdAt:FieldValue.serverTimestamp()});
  });
  return json({ok:true},201);
}catch(error){return fail(error);}}
