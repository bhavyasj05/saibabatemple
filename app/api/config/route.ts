import { webConfig } from "@/lib/server/firebase";
import { json } from "@/lib/server/http";
export const runtime="nodejs";
export async function GET(){const config=webConfig();return config?json({firebase:config}):json({error:"Firebase Authentication is not configured"},503);}
