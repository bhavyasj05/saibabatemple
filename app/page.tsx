import TempleHome from "@/components/TempleHome";
import { defaultContent,type ContentResponse } from "@/lib/content";
import { readContent } from "@/lib/server/content-repository";

export const dynamic="force-dynamic";
export const runtime="nodejs";
export default async function Home(){
  let initial:ContentResponse={content:defaultContent,version:0,published:false,donationUrl:null};
  try{initial=await readContent();}catch{console.error("[temple] Content unavailable. Showing labeled defaults.");}
  return <TempleHome initial={initial}/>;
}
