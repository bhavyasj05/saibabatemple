"use client";
import { useEffect, useState } from "react";
import { ArrowLeft, Check, LayoutDashboard, Save } from "lucide-react";
import { defaultContent, getContent, saveContent, type TempleContent } from "@/lib/content";

export default function AdminPreview() {
  const [content,setContent]=useState<TempleContent>(defaultContent);
  const [saved,setSaved]=useState(false);
  useEffect(()=>{setContent(getContent())},[]);
  const update=(key:keyof TempleContent,value:string)=>{setContent(v=>({...v,[key]:value}));setSaved(false)};
  return <main className="admin">
    <aside className="admin-sidebar"><a href="/" className="brand"><span className="brand-symbol">ॐ</span><span><strong>Shiva Sai Baba</strong><small>ADMIN PREVIEW</small></span></a><a className="admin-nav active" href="#content"><LayoutDashboard size={19}/> Website content</a><a className="admin-nav" href="/"><ArrowLeft size={19}/> Public website</a></aside>
    <div className="admin-main"><header className="admin-top"><div><p className="eyebrow">Content management</p><h1>Website content</h1></div><a href="/" className="text-link">View website <ArrowLeft size={16}/></a></header>
      <div className="notice"><strong>Prototype only.</strong> This editor stores changes in your browser. No authentication, public publication or backend has been connected yet.</div>
      <form className="admin-form" id="content" onSubmit={e=>{e.preventDefault();saveContent(content);setSaved(true);}}>
        <section className="admin-card"><h2>Homepage & contact</h2><label>Announcement<input required value={content.announcement} onChange={e=>update("announcement",e.target.value)}/></label><label>About the temple<textarea rows={4} value={content.about} onChange={e=>update("about",e.target.value)}/></label><label>Address<input value={content.address} onChange={e=>update("address",e.target.value)}/></label><label>Phone<input value={content.phone} onChange={e=>update("phone",e.target.value)}/></label><label>Email<input value={content.email} onChange={e=>update("email",e.target.value)}/></label></section>
        <section className="admin-card"><h2>Darshan & aarti timings</h2>{content.timings.map((t,i)=><div className="admin-row" key={i}><label>Activity<input required value={t.name} onChange={e=>{const timings=content.timings.map((x,j)=>j===i?{...x,name:e.target.value}:x);setContent({...content,timings});setSaved(false)}}/></label><label>Time<input required value={t.time} onChange={e=>{const timings=content.timings.map((x,j)=>j===i?{...x,time:e.target.value}:x);setContent({...content,timings});setSaved(false)}}/></label><label>Note<input value={t.note} onChange={e=>{const timings=content.timings.map((x,j)=>j===i?{...x,note:e.target.value}:x);setContent({...content,timings});setSaved(false)}}/></label></div>)}</section>
        <section className="admin-card"><h2>Events & festivals</h2>{content.events.map((event,i)=><div className="admin-event" key={i}><label>Event name<input required value={event.name} onChange={e=>{setContent({...content,events:content.events.map((x,j)=>j===i?{...x,name:e.target.value}:x)});setSaved(false)}}/></label><label>Category<input required value={event.category} onChange={e=>{setContent({...content,events:content.events.map((x,j)=>j===i?{...x,category:e.target.value}:x)});setSaved(false)}}/></label><label>Description<textarea value={event.detail} onChange={e=>{setContent({...content,events:content.events.map((x,j)=>j===i?{...x,detail:e.target.value}:x)});setSaved(false)}}/></label><button type="button" className="text-link" onClick={()=>{setContent({...content,events:content.events.filter((_,j)=>j!==i)});setSaved(false)}}>Remove event</button></div>)}<button type="button" className="btn btn-secondary" onClick={()=>{setContent({...content,events:[...content.events,{name:"New event",category:"Temple programme",detail:""}]});setSaved(false)}}>Add event</button></section>
        <div className="admin-actions"><button type="submit" className="btn btn-primary"><Save size={18}/> Save preview changes</button>{saved&&<span role="status" className="saved"><Check size={18}/> Saved locally</span>}</div>
      </form>
    </div>
  </main>
}
