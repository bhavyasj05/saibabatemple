import "server-only";
import { cookies } from "next/headers";
import { auth,db,firebaseConfigured } from "./firebase";
import { HttpError } from "./http";
import type { AdministratorRole } from "../schema";

export const SESSION_COOKIE=process.env.NODE_ENV==="production"?"__Host-temple_session":"temple_session";
export const SESSION_MS=60*60*1000*8;
export const cookieOptions={httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict" as const,path:"/"};
export type Session={uid:string;role:AdministratorRole};
export async function roleFor(uid:string):Promise<AdministratorRole>{
  const record=(await db().collection("administrators").doc(uid).get()).data();
  if(record?.active!==true||!["super_admin","content_editor"].includes(record.role))throw new HttpError(403,"Administrator access required");
  return record.role as AdministratorRole;
}
export async function getSession():Promise<Session>{
  if(!firebaseConfigured())throw new HttpError(503,"Firebase is not configured");
  const session=(await cookies()).get(SESSION_COOKIE)?.value;
  if(!session)throw new HttpError(401,"Sign in required");
  let uid:string;
  try { uid=(await auth().verifySessionCookie(session,true)).uid; }
  catch { throw new HttpError(401,"Session expired or invalid"); }
  return {uid,role:await roleFor(uid)};
}
export async function requireSuperAdmin(){const user=await getSession();if(user.role!=="super_admin")throw new HttpError(403,"Super admin access required");return user;}
export async function exchangeToken(idToken:string){
  if(!firebaseConfigured())throw new HttpError(503,"Firebase is not configured");
  let claims;
  try{claims=await auth().verifyIdToken(idToken,true);}catch{throw new HttpError(401,"Invalid sign-in token");}
  if(Date.now()/1000-claims.auth_time>300)throw new HttpError(401,"Sign in again to establish a session");
  const role=await roleFor(claims.uid);
  const session=await auth().createSessionCookie(idToken,{expiresIn:SESSION_MS});
  return {session,user:{uid:claims.uid,role}};
}
