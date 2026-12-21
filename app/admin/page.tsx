"use client";
import { useEffect,useState,type FormEvent } from "react";
import { ArrowLeft,Check,LayoutDashboard,Save,LogOut,ImagePlus,ShieldCheck,Mail } from "lucide-react";
import { getApps,initializeApp,type FirebaseOptions } from "firebase/app";
import { getAuth,inMemoryPersistence,setPersistence,signInWithEmailAndPassword,signOut } from "firebase/auth";
import { defaultContent, type TempleContent,type ContentResponse,type AdministratorRole } from "@/lib/content";

type User={uid:string;role:AdministratorRole};
type Enquiry={id:string;name:string;email:string;message:string;createdAt:string|null};
type AdminRecord={uid:string;role:AdministratorRole;active:boolean};
async function request<T>(url:string,init?:RequestInit):Promise<T>{
  const res=await fetch(url,{...init,cache:"no-store",credentials:"same-origin"});
  const data=await res.json();
  if(!res.ok)throw new Error(data.error||"Request failed");
  return data as T;
}
const jsonInit=(method:string,data:unknown)=>({method,headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});

export default function AdminPage(){
  const [user,setUser]=useState<User|null>(null);
  const [loading,setLoading]=useState(true),[busy,setBusy]=useState(false);
  const [configured,setConfigured]=useState(true);
  const [error,setError]=useState(""),[notice,setNotice]=useState("");
  const [email,setEmail]=useState(""),[password,setPassword]=useState("");
  const [content,setContent]=useState<TempleContent>(defaultContent),[version,setVersion]=useState(0),[published,setPublished]=useState(false);
  const [enquiries,setEnquiries]=useState<Enquiry[]>([]),[admins,setAdmins]=useState<AdminRecord[]>([]);
  const [targetUid,setTargetUid]=useState(""),[role,setRole]=useState<AdministratorRole>("content_editor"),[active,setActive]=useState(true);
  const [photo,setPhoto]=useState<File|null>(null),[photoTitle,setPhotoTitle]=useState("");
  const [tab,setTab]=useState<"content"|"access"|"enquiries">("content");
  async function loadContent(){
    const data=await request<ContentResponse>("/api/admin/content");
    setContent(data.content);setVersion(data.version);setPublished(data.published);
  }
  useEffect(()=>{
    let mounted=true;
    (async()=>{
      try{const res=await fetch("/api/session",{cache:"no-store"});
        if(res.status===503){if(mounted)setConfigured(false);return;}
        if(!res.ok)return;
        const data=await res.json();
        if(mounted){setUser(data.user);await loadContent();}
      }catch{if(mounted)setError("Unable to reach the backend.");}finally{if(mounted)setLoading(false);}
    })();
    return()=>{mounted=false;};
  },[]);
  async function login(e:FormEvent){
    e.preventDefault();setBusy(true);setError("");
    let clientAuth:ReturnType<typeof getAuth>|undefined;
    try{
      const config=await request<{firebase:FirebaseOptions}>("/api/config");
      const app=getApps().find(x=>x.name==="temple-web")||initializeApp(config.firebase,"temple-web");
      clientAuth=getAuth(app);await setPersistence(clientAuth,inMemoryPersistence);
      const credentials=await signInWithEmailAndPassword(clientAuth,email,password);
      const token=await credentials.user.getIdToken();
      const result=await request<{user:User}>("/api/session",jsonInit("POST",{idToken:token}));
      setUser(result.user);setPassword("");await loadContent();
    }catch(e){setError(e instanceof Error && !e.message.includes("Firebase:")?e.message:"Could not sign in. Verify your credentials and administrator access.");}
    finally{if(clientAuth)await signOut(clientAuth).catch(()=>{});setBusy(false);}
  }
  async function logout(){
    setBusy(true);setError("");
    try{await request("/api/session",{method:"DELETE"});setUser(null);setContent(defaultContent);setTab("content");setEnquiries([]);setAdmins([]);setNotice("");}
    catch(e){setError(e instanceof Error?e.message:"Could not sign out");}finally{setBusy(false)}
  }
  function update<K extends keyof TempleContent>(key:K,value:TempleContent[K]){setContent(v=>({...v,[key]:value}));setNotice("");}
  async function publish(e:FormEvent){
    e.preventDefault();setBusy(true);setError("");setNotice("");
    try{const result=await request<{version:number}>("/api/admin/content",jsonInit("PATCH",{content,version}));setVersion(result.version);setPublished(true);setNotice("Published to Firestore. Visitors will see the updated content after refreshing.");}
    catch(e){setError(e instanceof Error?e.message:"Publish failed");}finally{setBusy(false);}
  }
  async function upload(e:FormEvent){
    e.preventDefault();if(!photo||!photoTitle.trim())return;setBusy(true);setError("");
    try{const body=new FormData();body.set("image",photo);
      const data=await request<{imageId:string}>("/api/admin/media",{method:"POST",body});
      setContent(old=>({...old,gallery:[...old.gallery,{imageId:data.imageId,title:photoTitle.trim(),alt:photoTitle.trim()}]}));
      setPhoto(null);setPhotoTitle("");setNotice("Photo uploaded as a draft. Publish changes to display it publicly.");
    }catch(e){setError(e instanceof Error?e.message:"Upload failed");}finally{setBusy(false)}
  }
  async function selectTab(next:typeof tab){
    setTab(next);setError("");setNotice("");
    try{
      if(next==="access")setAdmins((await request<{items:AdminRecord[]}>("/api/admin/administrators")).items);
      if(next==="enquiries")setEnquiries((await request<{items:Enquiry[]}>("/api/admin/enquiries")).items);
    }catch(e){setError(e instanceof Error?e.message:"Could not load data")}
  }
  async function saveAccess(e:FormEvent){
    e.preventDefault();setBusy(true);setError("");
    try{await request("/api/admin/administrators",jsonInit("PUT",{uid:targetUid,role,active}));setAdmins((await request<{items:AdminRecord[]}>("/api/admin/administrators")).items);setNotice("Administrator access updated.");setTargetUid("");}
    catch(e){setError(e instanceof Error?e.message:"Access update failed");}finally{setBusy(false)}
  }
  if(loading)return <main className="login-shell"><div className="admin-card">Loading administrator session…</div></main>;
  if(!user)return <main className="login-shell">
    <form className="admin-card login-card" onSubmit={login}>
      <a href="/" className="brand"><span className="brand-symbol">ॐ</span><span><strong>Shiva Sai Baba</strong><small>TEMPLE ADMINISTRATION</small></span></a>
      <h1>Administrator sign in</h1><p>Sign in with your authorized Firebase account to manage temple content.</p>
      {!configured&&<div className="notice">The backend is ready, but Firebase has not been configured for this deployment. Set the project credentials and web configuration first.</div>}
      {error&&<div className="notice" role="alert">{error}</div>}
      <label>Email<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} disabled={!configured||busy}/></label>
      <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} disabled={!configured||busy}/></label>
      <button className="btn btn-primary" disabled={!configured||busy} type="submit">{busy?"Signing in…":"Sign in"}</button><a href="/" className="text-link"><ArrowLeft size={16}/> Return to website</a>
    </form>
  </main>;
  return <main className="admin">
    <aside className="admin-sidebar"><a href="/" className="brand"><span className="brand-symbol">ॐ</span><span><strong>Shiva Sai Baba</strong><small>ADMINISTRATION</small></span></a>
      <button className={"admin-nav "+(tab==="content"?"active":"")} onClick={()=>selectTab("content")}><LayoutDashboard size={19}/> Website content</button>
      {user.role==="super_admin"&&<><button className={"admin-nav "+(tab==="access"?"active":"")} onClick={()=>selectTab("access")}><ShieldCheck size={19}/> Administrators</button><button className={"admin-nav "+(tab==="enquiries"?"active":"")} onClick={()=>selectTab("enquiries")}><Mail size={19}/> Enquiries</button></>}
      <a className="admin-nav" href="/"><ArrowLeft size={19}/> Public website</a>
      <button className="admin-nav" onClick={logout} disabled={busy}><LogOut size={19}/> Sign out</button>
    </aside>
    <div className="admin-main">
      <header className="admin-top"><div><p className="eyebrow">{user.role.replace("_"," ")}</p><h1>{tab==="content"?"Website content":tab==="access"?"Administrators":"Enquiries"}</h1></div><button className="btn btn-secondary" onClick={logout} disabled={busy}><LogOut size={17}/> Sign out</button></header>
      <div className="admin-mobile-tabs"><button className="btn btn-secondary" onClick={()=>selectTab("content")}>Content</button>{user.role==="super_admin"&&<><button className="btn btn-secondary" onClick={()=>selectTab("access")}>Access</button><button className="btn btn-secondary" onClick={()=>selectTab("enquiries")}>Enquiries</button></>}</div>
      {error&&<div className="notice" role="alert">{error}</div>}{notice&&<div className="notice" role="status"><Check size={18}/>{notice}</div>}
      {tab==="content"&&<>
        {!published&&<div className="notice">This is draft sample content. Replace it with approved temple information before publishing.</div>}
        <form className="admin-form" onSubmit={publish}>
          <section className="admin-card"><h2>Homepage & contact</h2>
            <label>Announcement<input value={content.announcement} onChange={e=>update("announcement",e.target.value)} maxLength={250}/></label>
            <label>About the temple<textarea rows={5} maxLength={4000} value={content.about} onChange={e=>update("about",e.target.value)}/></label>
            <label>Address<input value={content.address} onChange={e=>update("address",e.target.value)}/></label>
            <label>Phone<input value={content.phone} onChange={e=>update("phone",e.target.value)}/></label>
            <label>Email<input type="email" value={content.email} onChange={e=>update("email",e.target.value)}/></label>
            <label>Google Maps URL<input type="url" value={content.mapUrl} onChange={e=>update("mapUrl",e.target.value)}/></label>
          </section>
          <section className="admin-card"><h2>Darshan & aarti timings</h2>
            {content.timings.map((t,i)=><div className="admin-row" key={i}>{(["name","time","note"] as const).map(key=><label key={key}>{key==="name"?"Activity":key}<input value={t[key]} required={key!=="note"} onChange={e=>update("timings",content.timings.map((x,j)=>j===i?{...x,[key]:e.target.value}:x))}/></label>)}<button type="button" className="text-link" onClick={()=>update("timings",content.timings.filter((_,j)=>j!==i))}>Remove</button></div>)}
            <button type="button" className="btn btn-secondary" onClick={()=>update("timings",[...content.timings,{name:"New timing",time:"",note:""}])}>Add timing</button>
          </section>
          <section className="admin-card"><h2>Events & festivals</h2>{content.events.map((event,i)=><div className="admin-event" key={i}>{(["name","category","detail"] as const).map(k=><label key={k}>{k}{k==="detail"?<textarea value={event[k]} onChange={e=>update("events",content.events.map((x,j)=>j===i?{...x,[k]:e.target.value}:x))}/>:<input required value={event[k]} onChange={e=>update("events",content.events.map((x,j)=>j===i?{...x,[k]:e.target.value}:x))}/>}</label>)}<button type="button" className="text-link" onClick={()=>update("events",content.events.filter((_,j)=>j!==i))}>Remove event</button></div>)}<button type="button" className="btn btn-secondary" onClick={()=>update("events",[...content.events,{name:"New event",category:"Temple programme",detail:""}])}>Add event</button></section>
          {(["sevas","facilities"] as const).map(key=><section className="admin-card" key={key}><h2>{key==="sevas"?"Sevas & activities":"Facilities"}</h2>{content[key].map((item,i)=><div className="admin-event" key={i}><label>Name<input required value={item.name} onChange={e=>update(key,content[key].map((x,j)=>j===i?{...x,name:e.target.value}:x))}/></label><label>Description<textarea value={item.description} onChange={e=>update(key,content[key].map((x,j)=>j===i?{...x,description:e.target.value}:x))}/></label><button type="button" className="text-link" onClick={()=>update(key,content[key].filter((_,j)=>j!==i))}>Remove</button></div>)}<button type="button" className="btn btn-secondary" onClick={()=>update(key,[...content[key],{name:"New item",description:""}])}>Add item</button></section>)}
          <section className="admin-card"><h2>Temple projects</h2>{content.projects.map((item,i)=><div key={i} className="admin-event"><label>Name<input required value={item.name} onChange={e=>update("projects",content.projects.map((x,j)=>j===i?{...x,name:e.target.value}:x))}/></label><label>Details<textarea value={item.description} onChange={e=>update("projects",content.projects.map((x,j)=>j===i?{...x,description:e.target.value}:x))}/></label><label>Status<select value={item.status} onChange={e=>update("projects",content.projects.map((x,j)=>j===i?{...x,status:e.target.value as typeof item.status}:x))}><option value="planned">Planned</option><option value="ongoing">Ongoing</option><option value="completed">Completed</option></select></label><button type="button" className="text-link" onClick={()=>update("projects",content.projects.filter((_,j)=>j!==i))}>Remove project</button></div>)}<button type="button" className="btn btn-secondary" onClick={()=>update("projects",[...content.projects,{name:"New project",description:"",status:"planned"}])}>Add project</button></section>
          <section className="admin-card"><h2>Donations</h2><label>Donation information<textarea value={content.donationDescription} onChange={e=>update("donationDescription",e.target.value)}/></label><label>Donation purposes (one per line)<textarea value={content.donationPurposes.join("\n")} onChange={e=>update("donationPurposes",e.target.value.split("\n"))}/></label><p>The approved Razorpay payment page is configured by the project owner in a server environment variable.</p></section>
          <section className="admin-card"><h2>Gallery</h2><div className="admin-gallery">{content.gallery.map((item,i)=><div key={item.imageId}><img src={"/api/media/"+item.imageId} alt={item.alt}/><label>Title<input required value={item.title} onChange={e=>update("gallery",content.gallery.map((x,j)=>j===i?{...x,title:e.target.value}:x))}/></label><label>Alternative text<input required value={item.alt} onChange={e=>update("gallery",content.gallery.map((x,j)=>j===i?{...x,alt:e.target.value}:x))}/></label><button type="button" className="text-link" onClick={()=>update("gallery",content.gallery.filter((_,j)=>j!==i))}>Remove</button></div>)}</div></section>
          <div className="admin-actions"><button type="submit" disabled={busy} className="btn btn-primary"><Save size={18}/>{busy?"Working…":"Publish changes"}</button><button type="button" className="btn btn-secondary" disabled={busy} onClick={()=>{loadContent().then(()=>setNotice("Reloaded from Firestore.")).catch(e=>setError(e.message))}}>Reload saved content</button></div>
        </form>
        <form className="admin-card admin-form" onSubmit={upload}><h2>Upload a gallery photo</h2><label>Photo title<input required value={photoTitle} onChange={e=>setPhotoTitle(e.target.value)}/></label><label>JPG, PNG or WebP (max 4 MB)<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setPhoto(e.target.files?.[0]||null)} required/></label><button className="btn btn-primary" disabled={busy||!photo}><ImagePlus size={18}/> Upload draft photo</button></form>
      </>}
      {tab==="access"&&user.role==="super_admin"&&<><section className="admin-card"><h2>Authorized accounts</h2>{admins.map(a=><p key={a.uid}><code>{a.uid}</code> · {a.role} · {a.active?"Active":"Disabled"}</p>)}<p>Only existing Firebase Authentication UIDs may be added.</p></section><form className="admin-card admin-form" onSubmit={saveAccess}><label>Firebase user UID<input required value={targetUid} onChange={e=>setTargetUid(e.target.value)}/></label><label>Role<select value={role} onChange={e=>setRole(e.target.value as AdministratorRole)}><option value="content_editor">Content editor</option><option value="super_admin">Super admin</option></select></label><label><input type="checkbox" checked={active} onChange={e=>setActive(e.target.checked)} style={{width:"auto",display:"inline"}}/> Active</label><button className="btn btn-primary" disabled={busy}>Update access</button></form></>}
      {tab==="enquiries"&&user.role==="super_admin"&&<section className="admin-card"><h2>Recent enquiries</h2>{enquiries.length===0?<p>No enquiries.</p>:enquiries.map(e=><article key={e.id} className="admin-event"><h3>{e.name}</h3><p>{e.email} · {e.createdAt?new Date(e.createdAt).toLocaleString():""}</p><p>{e.message}</p></article>)}</section>}
    </div>
  </main>;
}
