import { NextResponse } from "next/server";
import { z } from "zod";

export class HttpError extends Error {
  constructor(public status:number,message:string){super(message);}
}
export function json<T>(body:T,status=200){return NextResponse.json(body,{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});}
export function fail(error:unknown) {
  if(error instanceof HttpError)return json({error:error.message},error.status);
  if(error instanceof z.ZodError)return json({error:"Invalid input",issues:error.issues.map(i=>({path:i.path,message:i.message}))},400);
  console.error("[temple-api] Request failed",error instanceof Error?error.name:"UnknownError");
  return json({error:"Service temporarily unavailable"},503);
}
export function requireSameOrigin(request:Request) {
  const origin=request.headers.get("origin");
  const allowed=(process.env.APP_ORIGIN||new URL(request.url).origin).replace(/\/$/,"");
  if(!origin||origin!==allowed)throw new HttpError(403,"Request origin not allowed");
}
export async function parseJson<T>(request:Request,schema:z.ZodType<T>,maxBytes=256_000):Promise<T>{
  if(!request.headers.get("content-type")?.toLowerCase().startsWith("application/json"))throw new HttpError(415,"Expected JSON");
  const length=Number(request.headers.get("content-length")||0);
  if(length>maxBytes)throw new HttpError(413,"Request too large");
  const stream=request.body;
  if(!stream)throw new HttpError(400,"Missing body");
  const reader=stream.getReader(); const chunks: Uint8Array[]=[];let total=0;
  while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>maxBytes){await reader.cancel();throw new HttpError(413,"Request too large");}chunks.push(value);}
  const buffer=Buffer.concat(chunks);let parsed:unknown;
  try{parsed=JSON.parse(buffer.toString("utf8"));}catch{throw new HttpError(400,"Malformed JSON");}
  return schema.parse(parsed);
}
