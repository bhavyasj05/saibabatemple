import { z } from "zod";
import { db,mediaBucket } from "@/lib/server/firebase";
import { getSession } from "@/lib/server/session";
import { fail,HttpError } from "@/lib/server/http";
export const runtime="nodejs";
export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}){
  try{
    const {id}=await params;if(!z.string().uuid().safeParse(id).success)throw new HttpError(404,"Image not found");
    const data=(await db().collection("media").doc(id).get()).data();
    if(!data||data.path!=="temple-media/gallery/"+id+".webp")throw new HttpError(404,"Image not found");
    if(data.published!==true){try{await getSession();}catch{throw new HttpError(404,"Image not found");}}
    const [bytes]=await mediaBucket().file(data.path).download();
    return new Response(new Uint8Array(bytes),{headers:{"Content-Type":"image/webp","Cache-Control":data.published?"public,max-age=60":"private,no-store","X-Content-Type-Options":"nosniff"}});
  }catch(error){return fail(error);}
}
