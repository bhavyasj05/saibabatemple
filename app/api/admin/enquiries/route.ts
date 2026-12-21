import { db } from "@/lib/server/firebase";
import { requireSuperAdmin } from "@/lib/server/session";
import { json,fail } from "@/lib/server/http";
export const runtime="nodejs";
export async function GET(){try{await requireSuperAdmin();const snapshot=await db().collection("enquiries").orderBy("createdAt","desc").limit(50).get();return json({items:snapshot.docs.map(doc=>{const data=doc.data();return {id:doc.id,name:data.name,email:data.email,message:data.message,status:data.status,createdAt:data.createdAt?.toDate().toISOString()||null};})});}catch(error){return fail(error);}}
