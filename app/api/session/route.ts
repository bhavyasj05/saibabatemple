import { loginSchema } from "@/lib/schema";
import { getSession,exchangeToken,SESSION_COOKIE,SESSION_MS,cookieOptions } from "@/lib/server/session";
import { json,fail,requireSameOrigin,parseJson } from "@/lib/server/http";
export const runtime="nodejs";
export async function GET(){try{return json({user:await getSession()});}catch(error){return fail(error);}}
export async function POST(request:Request){try{
  requireSameOrigin(request);
  const {idToken}=await parseJson(request,loginSchema,12_000);
  const {session,user}=await exchangeToken(idToken);
  const response=json({user});response.cookies.set(SESSION_COOKIE,session,{...cookieOptions,maxAge:SESSION_MS/1000});return response;
}catch(error){return fail(error);}}
export async function DELETE(request:Request){try{requireSameOrigin(request);const response=json({ok:true});response.cookies.set(SESSION_COOKIE,"",{...cookieOptions,maxAge:0});return response;}catch(error){return fail(error);}}
