import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  // Netlify detects its Next.js runtime. Use standalone when building the Cloud Run Docker image.
  ...(process.env.CLOUD_RUN_BUILD==="true"?{output:"standalone" as const}:{}),
  serverExternalPackages: ["firebase-admin","sharp"],
  async headers(){return [{source:"/:path*",headers:[
    {key:"X-Content-Type-Options",value:"nosniff"},
    {key:"Referrer-Policy",value:"strict-origin-when-cross-origin"},
    {key:"X-Frame-Options",value:"DENY"}
  ]}];}
};
export default nextConfig;
