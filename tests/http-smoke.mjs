import {spawn} from "node:child_process";
import assert from "node:assert/strict";
const port=3987,origin="http://127.0.0.1:"+port;
const env={...process.env,APP_ORIGIN:origin,NEXT_TELEMETRY_DISABLED:"1",FIREBASE_PROJECT_ID:"",GOOGLE_CLOUD_PROJECT:"",FIREBASE_WEB_API_KEY:"",FIREBASE_WEB_AUTH_DOMAIN:"",FIREBASE_STORAGE_BUCKET:"",RAZORPAY_HOSTED_DONATION_URL:""};
const server=spawn(process.execPath,["node_modules/next/dist/bin/next","start","--hostname","127.0.0.1","--port",String(port)],{env,stdio:"inherit"});
const request=(path,options)=>fetch(origin+path,options);
try{
  let started=false;
  for(let i=0;i<30;i++){try{const r=await request("/api/health");if(r.ok){started=true;break;}}catch{}await new Promise(r=>setTimeout(r,250));}
  assert.ok(started,"Server failed to start");
  for(const path of ["/","/admin","/shrine.webp","/api/content","/api/health"])assert.equal((await request(path)).status,200,path);
  const content=await (await request("/api/content")).json();
  assert.equal(content.published,false);assert.equal(content.donationUrl,null);
  for(const path of ["/api/config","/api/session","/api/admin/content","/api/admin/enquiries","/api/admin/administrators"])assert.equal((await request(path)).status,503,path);
  const post=(path,body,headers={Origin:origin,"Content-Type":"application/json"},method="POST")=>request(path,{method,headers,body:JSON.stringify(body)});
  assert.equal((await post("/api/session",{idToken:"x".repeat(100)},{Origin:"https://wrong.example","Content-Type":"application/json"})).status,403);
  assert.equal((await post("/api/session",{idToken:"short"})).status,400);
  assert.equal((await post("/api/session",{idToken:"x".repeat(100)})).status,503);
  assert.equal((await post("/api/contact",{name:"X",email:"bad",message:"hello"})).status,400);
  assert.equal((await post("/api/contact",{name:"Visitor",email:"visitor@example.test",message:"Please let me know the opening hours."})).status,503);
  assert.equal((await post("/api/admin/content",{version:0,content:content.content},undefined,"PATCH")).status,503);
  assert.equal((await request("/api/media/not-a-uuid")).status,404);
  const logout=await request("/api/session",{method:"DELETE",headers:{Origin:origin}});
  assert.equal(logout.status,200);assert.match(logout.headers.get("set-cookie")||"",/HttpOnly/i);
  assert.match(logout.headers.get("set-cookie")||"",/SameSite=strict/i);
  assert.match(logout.headers.get("set-cookie")||"",/Secure/i);
  console.log("PASS: Public pages, config guards, invalid requests, origin rejection, admin fail-closed behavior and secure logout cookie.");
}finally{server.kill("SIGTERM");}
