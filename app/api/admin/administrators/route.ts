import { FieldValue } from "firebase-admin/firestore";
import { auth,db } from "@/lib/server/firebase";
import { requireSuperAdmin } from "@/lib/server/session";
import { administratorSchema } from "@/lib/schema";
import { json,fail,HttpError,requireSameOrigin,parseJson } from "@/lib/server/http";
export const runtime="nodejs";
export async function GET(){try{await requireSuperAdmin();const snapshot=await db().collection("administrators").limit(100).get();return json({items:snapshot.docs.map(d=>({uid:d.id,role:d.get("role"),active:d.get("active")===true}))});}catch(e){return fail(e);}}
export async function PUT(request:Request){try{
  requireSameOrigin(request);const actor=await requireSuperAdmin();
  const {uid,role,active}=await parseJson(request,administratorSchema);
  if(uid===actor.uid)throw new HttpError(400,"You cannot change your own access");
  try{await auth().getUser(uid);}catch{throw new HttpError(400,"Firebase user was not found");}
  const database=db();const actorRef=database.collection("administrators").doc(actor.uid);
  await database.runTransaction(async tx=>{
    const actorDoc=await tx.get(actorRef);
    if(actorDoc.get("active")!==true||actorDoc.get("role")!=="super_admin")throw new HttpError(403,"Super admin access required");
    tx.set(database.collection("administrators").doc(uid),{role,active,updatedAt:FieldValue.serverTimestamp(),updatedBy:actor.uid},{merge:true});
    tx.create(database.collection("auditLogs").doc(),{action:"administrator.update",actor:actor.uid,target:uid,role,active,createdAt:FieldValue.serverTimestamp()});
  });
  return json({ok:true});
}catch(e){return fail(e);}}
