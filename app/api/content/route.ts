import { readContent } from "@/lib/server/content-repository";
import { json,fail } from "@/lib/server/http";
export const runtime="nodejs";
export async function GET(){try{return json(await readContent());}catch(e){return fail(e);}}
