import { getSession } from "@/lib/server/session";
import { readContent,publishContent } from "@/lib/server/content-repository";
import { saveContentSchema } from "@/lib/schema";
import { json,fail,requireSameOrigin,parseJson } from "@/lib/server/http";
export const runtime="nodejs";
export async function GET(){try{await getSession();return json(await readContent());}catch(error){return fail(error);}}
export async function PATCH(request:Request){try{requireSameOrigin(request);const user=await getSession();const data=await parseJson(request,saveContentSchema);const version=await publishContent(data.content,data.version,user);return json({version,published:true});}catch(error){return fail(error);}}
