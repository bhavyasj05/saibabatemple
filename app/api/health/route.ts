import { firebaseConfigured,webConfig } from "@/lib/server/firebase";
import { json } from "@/lib/server/http";
export const runtime="nodejs";
export async function GET(){return json({status:"ok",configuration:{firebase:firebaseConfigured(),webAuth:Boolean(webConfig()),storage:Boolean(process.env.FIREBASE_STORAGE_BUCKET)}});}
