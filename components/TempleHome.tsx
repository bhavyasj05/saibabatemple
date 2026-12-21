"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, Bell, CalendarDays, Clock3, Flower2, HeartHandshake, HandHeart, MapPin, Phone, Mail, Accessibility, Droplets, Users, Flame, Sparkles, ShieldCheck, ChevronRight, Image as ImageIcon, X, CircleCheck, Gift, Building2, Heart } from "lucide-react";
import { TempleHeader } from "@/components/TempleHeader";
import type { ContentResponse } from "@/lib/content";

const sevaIcons = [Flame,Flower2,HandHeart,HeartHandshake];
const facilityIcons = [Accessibility,Droplets,Users];

export default function TempleHome({initial}:{initial:ContentResponse}) {
  const {content,published,donationUrl}=initial;
  const [galleryOpen,setGalleryOpen]=useState<{src:string;alt:string;illustrative?:boolean}|null>(null);
  const [contactStatus,setContactStatus]=useState("");
  const [contactBusy,setContactBusy]=useState(false);
  async function sendEnquiry(event:FormEvent<HTMLFormElement>){
    event.preventDefault();setContactBusy(true);setContactStatus("");
    const form=event.currentTarget;
    const body=Object.fromEntries(new FormData(form));
    try {
      const response=await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
      const result=await response.json();
      if(!response.ok)throw new Error(result.error||"Enquiry could not be submitted");
      setContactStatus("Your enquiry has been submitted.");form.reset();
    }catch(e){setContactStatus(e instanceof Error?e.message:"Unable to submit enquiry");}finally{setContactBusy(false);}
  }
  useEffect(()=>{ if(!galleryOpen)return; const close=(event:KeyboardEvent)=>{if(event.key==="Escape")setGalleryOpen(null)}; window.addEventListener("keydown",close);return()=>window.removeEventListener("keydown",close);},[galleryOpen]);

  return <>
    <TempleHeader/>
    <main id="home">
      <section className="hero" aria-label="Welcome to the temple">
        <div className="container hero-content">
          <div className="eyebrow hero-eyebrow"><span className="line"/> A sacred space for every devotee</div>
          <h1>Faith. Patience.<br/><em>Divine Grace.</em></h1>
          <p>Discover a place of peace, devotion and selfless service at Shiva Sai Baba Temple. May Baba's blessings be with you, always.</p>
          <div className="hero-actions"><a href="#darshan" className="btn btn-primary">Plan your visit <ArrowRight size={18}/></a><a href="#sevas" className="btn btn-outline">Explore sevas</a></div>
          <div className="hero-mantra" aria-label="Shraddha and Saburi"><span>श्रद्धा</span><span className="mantra-dot"/> <span>सबुरी</span></div>
        </div>
        <span className="image-note">Illustrative shrine imagery</span>
      </section>
      <div className="container quick-wrap">
        <div className="quick-links">
          <a href="#darshan"><div className="quick-icon"><Clock3/></div><span><strong>Darshan & Aarti</strong><small>Daily temple timings</small></span><ChevronRight className="quick-arrow" size={20}/></a>
          <a href="#sevas"><div className="quick-icon"><Flower2/></div><span><strong>Seva & Worship</strong><small>Offer your devotion</small></span><ChevronRight className="quick-arrow" size={20}/></a>
          <a href="#events"><div className="quick-icon"><CalendarDays/></div><span><strong>Events & Festivals</strong><small>Temple celebrations</small></span><ChevronRight className="quick-arrow" size={20}/></a>
          <a href="#donations"><div className="quick-icon"><Gift/></div><span><strong>Support the Temple</strong><small>Give with faith</small></span><ChevronRight className="quick-arrow" size={20}/></a>
        </div>
        <div className="announcement"><Bell size={18}/><strong>Announcement</strong><span>{content.announcement}</span></div>
      </div>
      <section id="about" className="section container about">
        <div className="about-art"><div className="arch-pattern"/><div className="about-icon"><Flower2 size={68} strokeWidth={1.15}/></div><div className="quote-text">“Faith and patience.”</div><span>SHRADDHA & SABURI</span></div>
        <div className="about-content"><p className="eyebrow">About the temple</p><h2>A home for devotion,<br/> a path to inner peace.</h2><p>{content.about}</p><p>Our temple is a place to pause, reflect and connect with the divine. Temple history, dedicated services and community initiatives will be shared here as they are provided by the temple administration.</p><a href="#facilities" className="text-link">Discover the temple <ArrowRight size={17}/></a></div>
      </section>
      <section id="darshan" className="section muted"><div className="container">
        <div className="section-head"><div><p className="eyebrow">Plan your visit</p><h2>Darshan & aarti timings</h2></div><span className="pill"><Clock3 size={16}/> {published?"Temple schedule":"Example schedule"}</span></div>
        <div className="timing-grid">{content.timings.map((t,i)=><article className="timing-card" key={i}><Flame size={23} strokeWidth={1.5}/><h3>{t.name}</h3><strong>{t.time}</strong><p>{t.note}</p></article>)}</div>
        {!published&&<p className="section-note">Illustrative timings only. Official schedules and special festival timings will be confirmed by the temple.</p>}
      </div></section>
      <section id="sevas" className="section container">
        <div className="section-head"><div><p className="eyebrow">Faith in action</p><h2>Sevas & religious activities</h2></div><p>Discover opportunities for spiritual practice and selfless service.</p></div>
        <div className="service-grid">{content.sevas.map((s,i)=>{const Icon=sevaIcons[i%sevaIcons.length];return <article key={i} className="service-card"><div className="service-icon"><Icon size={28} strokeWidth={1.5}/></div><h3>{s.name}</h3><p>{s.description}</p><a href="#contact" className="text-link">Enquire <ArrowRight size={15}/></a></article>})}</div>
      </section>
      <section id="events" className="section muted"><div className="container">
        <div className="section-head"><div><p className="eyebrow">Gather in devotion</p><h2>Events & festivals</h2></div><span className="pill"><CalendarDays size={15}/> {published?"Temple programmes":"Sample programmes"}</span></div>
        <div className="events-grid">{content.events.map((e,i)=><article className="event-card" key={i}><div className={"event-cover event-"+(i%3)}><CalendarDays size={36} strokeWidth={1.25}/><span>{e.category}</span></div><div className="event-body"><h3>{e.name}</h3><p>{e.detail}</p><a href="#contact" className="text-link">Enquire <ArrowRight size={15}/></a></div></article>)}</div>
      </div></section>
      <section id="facilities" className="section container">
        <div className="section-head"><div><p className="eyebrow">A welcoming experience</p><h2>Facilities for devotees</h2></div><p>Visitor services will be updated when confirmed by temple management.</p></div>
        <div className="facilities-grid">{content.facilities.map((f,i)=>{const Icon=facilityIcons[i%facilityIcons.length];return <article key={i} className="facility-card"><Icon size={29} strokeWidth={1.6}/><div><h3>{f.name}</h3><p>{f.description}</p></div></article>})}</div>
        <div className="project-card" id="projects"><div><p className="eyebrow">Building our future</p><h3>Temple projects & initiatives</h3>{content.projects.length===0&&<p>Updates about ongoing and upcoming temple projects will be published here.</p>}</div><Building2 size={47} strokeWidth={1.25}/></div>{content.projects.length>0&&<div className="project-list">{content.projects.map((p,i)=><article key={i}><span className="pill">{p.status}</span><h3>{p.name}</h3><p>{p.description}</p></article>)}</div>}
      </section>
      <section id="donations" className="section donation-section"><div className="container donation-layout">
        <div className="donate-copy"><div className="eyebrow"><Heart size={16}/> A gift of devotion</div><h2>Every act of giving<br/>is an act of faith.</h2><p>{content.donationDescription}</p><div className="donation-assurance"><ShieldCheck size={22}/> {donationUrl?'Continue to the temple’s approved Razorpay donation page.':'Payment integration will become available when the temple’s donation account is approved.'}</div></div>
        <div className="donate-form"><h3>Make a donation</h3>
          <p className="form-subtitle">Donation purposes</p>
          <ul>{content.donationPurposes.map(p=><li key={p}>• {p}</li>)}</ul>
          {donationUrl?<><p className="form-subtitle">Choose the amount and complete payment on the approved Razorpay page.</p><a className="btn btn-primary full" href={donationUrl}>Continue to Razorpay <ArrowRight size={17}/></a></>:<div className="notice">Online donations are not enabled yet. No payments are accepted on this preview.</div>}
        </div>
      </div></section>
      <section id="gallery" className="section container">
        <div className="section-head"><div><p className="eyebrow">Moments of devotion</p><h2>Temple gallery</h2></div>{!content.gallery.length&&<p>Original temple photographs will be added after content approval.</p>}</div>
        <div className="gallery-grid">{content.gallery.length?content.gallery.map(image=><button className="gallery-item" key={image.imageId} onClick={()=>setGalleryOpen({src:"/api/media/"+image.imageId,alt:image.alt})}><img src={"/api/media/"+image.imageId} alt={image.alt}/><span>{image.title}</span></button>):<><button className="gallery-preview" onClick={()=>setGalleryOpen({src:"/shrine.webp",alt:"Illustrative Sai Baba shrine",illustrative:true})} aria-label="Open illustrative shrine image"><span><ImageIcon size={21}/> Illustrative shrine</span></button><div className="gallery-placeholder"><ImageIcon size={34}/><h3>Temple photographs</h3><p>Awaiting official images</p></div><div className="gallery-placeholder"><Sparkles size={34}/><h3>Festivals & celebrations</h3><p>Awaiting official images</p></div></>}</div>
      </section>
      <section id="contact" className="section muted"><div className="container contact-layout"><div><p className="eyebrow">We welcome you</p><h2>Visit the temple</h2><p>Get in touch with the temple administration for darshan, services and other enquiries.</p>{published&&<form className="contact-form" onSubmit={sendEnquiry}><label>Name<input name="name" required maxLength={160}/></label><label>Email<input name="email" type="email" required maxLength={254}/></label><label>Message<textarea name="message" required minLength={10} maxLength={2000} rows={4}/></label><label className="sr-only-field" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off"/></label><button className="btn btn-primary" disabled={contactBusy}>{contactBusy?"Submitting…":"Send enquiry"}</button>{contactStatus&&<p role="status">{contactStatus}</p>}</form>}</div><div className="contact-list"><div><MapPin/><span><strong>Address</strong>{content.address||"Official address to be confirmed"}{content.mapUrl&&<a className="text-link" href={content.mapUrl} target="_blank" rel="noopener noreferrer">Open in Google Maps <ArrowRight size={15}/></a>}</span></div><div><Phone/><span><strong>Phone</strong>{content.phone||"Contact number to be confirmed"}</span></div><div><Mail/><span><strong>Email</strong>{content.email||"Email to be confirmed"}</span></div></div></div></section>
    </main>
    <footer className="footer"><div className="container footer-main"><div><a className="brand footer-brand" href="#home"><span className="brand-symbol">ॐ</span><span><strong>Shiva Sai Baba</strong><small>T E M P L E</small></span></a><p>A place of faith, patience and service.</p></div><div className="footer-links"><a href="#about">About</a><a href="#darshan">Darshan</a><a href="#sevas">Sevas</a><a href="#events">Events</a><a href="#donations">Donations</a><a href="#contact">Contact</a><a href="/admin">Admin login</a></div></div><div className="container footer-bottom"><span>© {new Date().getFullYear()} Shiva Sai Baba Temple</span><span>{published?"Designed by Mrora":"Development preview · Designed by Mrora"}</span></div></footer>
    {galleryOpen && <div className="modal" onClick={()=>setGalleryOpen(null)} role="dialog" aria-modal="true" aria-label="Temple gallery image"><div className="modal-content" onClick={e=>e.stopPropagation()}><button autoFocus className="modal-close" aria-label="Close image" onClick={()=>setGalleryOpen(null)}><X/></button><img src={galleryOpen.src} alt={galleryOpen.alt}/>{galleryOpen.illustrative&&<p>Illustrative image, not an official photograph of the temple.</p>}</div></div>}
  </>;
}
