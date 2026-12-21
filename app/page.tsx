"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Bell, CalendarDays, Clock3, Flower2, HeartHandshake, HandHeart, MapPin, Phone, Mail, Accessibility, Droplets, Users, Flame, Sparkles, ShieldCheck, ChevronRight, Image as ImageIcon, X, CircleCheck, Gift, Building2, Heart } from "lucide-react";
import { TempleHeader } from "@/components/TempleHeader";
import { defaultContent, getContent, type TempleContent } from "@/lib/content";

const sevas = [
  { icon: Flame, name: "Aarti & Pooja", description: "Offer prayers and experience the peace of daily rituals." },
  { icon: Flower2, name: "Abhisheka Seva", description: "Take part in traditional offerings and sacred worship." },
  { icon: HandHeart, name: "Annadan Seva", description: "Support the tradition of sharing food with the community." },
  { icon: HeartHandshake, name: "Volunteer Seva", description: "Serve the temple and fellow devotees with compassion." }
];
const facilities = [
  {icon: Accessibility, name:"Senior citizen assistance", text:"Learn about accessible visitor support and assistance."},
  {icon: Droplets, name:"Drinking water", text:"Visitor amenities and essential facilities."},
  {icon: Users, name:"Devotee information", text:"Guidance for a smooth and peaceful temple visit."},
];
const purposes = ["Temple maintenance", "Annadan seva", "Religious activities", "General donation"];
const amounts = [501, 1001, 2001, 5001];

export default function Home() {
  const [content, setContent] = useState<TempleContent>(defaultContent);
  const [amount, setAmount] = useState("1001");
  const [purpose, setPurpose] = useState(purposes[0]);
  const [paymentNotice, setPaymentNotice] = useState(false);
  const [galleryOpen,setGalleryOpen]=useState(false);
  useEffect(()=>{setContent(getContent()); const onStorage=()=>setContent(getContent()); window.addEventListener("storage",onStorage); return()=>window.removeEventListener("storage",onStorage);},[]);
  useEffect(()=>{ if(!galleryOpen)return; const close=(event:KeyboardEvent)=>{if(event.key==="Escape")setGalleryOpen(false)}; window.addEventListener("keydown",close);return()=>window.removeEventListener("keydown",close);},[galleryOpen]);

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
        <div className="section-head"><div><p className="eyebrow">Plan your visit</p><h2>Darshan & aarti timings</h2></div><span className="pill"><Clock3 size={16}/> Example schedule</span></div>
        <div className="timing-grid">{content.timings.map((t,i)=><article className="timing-card" key={i}><Flame size={23} strokeWidth={1.5}/><h3>{t.name}</h3><strong>{t.time}</strong><p>{t.note}</p></article>)}</div>
        <p className="section-note">Illustrative timings only. Official schedules and special festival timings will be confirmed by the temple.</p>
      </div></section>
      <section id="sevas" className="section container">
        <div className="section-head"><div><p className="eyebrow">Faith in action</p><h2>Sevas & religious activities</h2></div><p>Discover opportunities for spiritual practice and selfless service.</p></div>
        <div className="service-grid">{sevas.map(s=><article key={s.name} className="service-card"><div className="service-icon"><s.icon size={28} strokeWidth={1.5}/></div><h3>{s.name}</h3><p>{s.description}</p><a href="#contact" className="text-link">Enquire <ArrowRight size={15}/></a></article>)}</div>
      </section>
      <section id="events" className="section muted"><div className="container">
        <div className="section-head"><div><p className="eyebrow">Gather in devotion</p><h2>Events & festivals</h2></div><span className="pill"><CalendarDays size={15}/> Sample programmes</span></div>
        <div className="events-grid">{content.events.map((e,i)=><article className="event-card" key={i}><div className={"event-cover event-"+(i%3)}><CalendarDays size={36} strokeWidth={1.25}/><span>{e.category}</span></div><div className="event-body"><h3>{e.name}</h3><p>{e.detail}</p><a href="#contact" className="text-link">Enquire <ArrowRight size={15}/></a></div></article>)}</div>
      </div></section>
      <section id="facilities" className="section container">
        <div className="section-head"><div><p className="eyebrow">A welcoming experience</p><h2>Facilities for devotees</h2></div><p>Visitor services will be updated when confirmed by temple management.</p></div>
        <div className="facilities-grid">{facilities.map(f=><article key={f.name} className="facility-card"><f.icon size={29} strokeWidth={1.6}/><div><h3>{f.name}</h3><p>{f.text}</p></div></article>)}</div>
        <div className="project-card" id="projects"><div><p className="eyebrow">Building our future</p><h3>Temple projects & initiatives</h3><p>Updates about ongoing and upcoming temple projects will be published here.</p></div><Building2 size={47} strokeWidth={1.25}/></div>
      </section>
      <section id="donations" className="section donation-section"><div className="container donation-layout">
        <div className="donate-copy"><div className="eyebrow"><Heart size={16}/> A gift of devotion</div><h2>Every act of giving<br/>is an act of faith.</h2><p>Your support helps sustain the temple, spiritual activities and community service. Choose a donation purpose and contribute with a generous heart.</p><div className="donation-assurance"><ShieldCheck size={22}/> Payment integration planned with the temple's approved Razorpay account.</div></div>
        <form className="donate-form" onSubmit={e=>{e.preventDefault();setPaymentNotice(true);}}><h3>Make a donation</h3><p className="form-subtitle">Frontend preview — payments are not enabled.</p><label htmlFor="purpose">Donation purpose</label><select id="purpose" value={purpose} onChange={e=>{setPurpose(e.target.value);setPaymentNotice(false)}}>{purposes.map(p=><option key={p}>{p}</option>)}</select>
          <label htmlFor="amount">Donation amount (₹)</label><div className="amount-grid">{amounts.map(a=><button key={a} type="button" aria-pressed={amount===String(a)} className={amount===String(a)?"amount active":"amount"} onClick={()=>{setAmount(String(a));setPaymentNotice(false)}}>₹{a.toLocaleString("en-IN")}</button>)}</div>
          <input id="amount" inputMode="decimal" type="number" min="1" required value={amount} onChange={e=>{setAmount(e.target.value);setPaymentNotice(false)}} placeholder="Custom amount"/>
          <button className="btn btn-primary full" type="submit">Continue <ArrowRight size={17}/></button>
          {paymentNotice && <div className="notice" role="status"><CircleCheck size={18}/> Selected ₹{Number(amount).toLocaleString("en-IN")} for {purpose.toLowerCase()}. No payment has been processed.</div>}
        </form>
      </div></section>
      <section id="gallery" className="section container">
        <div className="section-head"><div><p className="eyebrow">Moments of devotion</p><h2>Temple gallery</h2></div><p>Original temple photographs will be added after content approval.</p></div>
        <div className="gallery-grid"><button className="gallery-preview" onClick={()=>setGalleryOpen(true)} aria-label="Open illustrative shrine image"><span><ImageIcon size={21}/> Illustrative shrine</span></button><div className="gallery-placeholder"><ImageIcon size={34}/><h3>Temple photographs</h3><p>Awaiting official images</p></div><div className="gallery-placeholder"><Sparkles size={34}/><h3>Festivals & celebrations</h3><p>Awaiting official images</p></div></div>
      </section>
      <section id="contact" className="section muted"><div className="container contact-layout"><div><p className="eyebrow">We welcome you</p><h2>Visit the temple</h2><p>Get in touch with the temple administration for darshan, services and other enquiries.</p></div><div className="contact-list"><div><MapPin/><span><strong>Address</strong>{content.address}</span></div><div><Phone/><span><strong>Phone</strong>{content.phone}</span></div><div><Mail/><span><strong>Email</strong>{content.email}</span></div></div></div></section>
    </main>
    <footer className="footer"><div className="container footer-main"><div><a className="brand footer-brand" href="#home"><span className="brand-symbol">ॐ</span><span><strong>Shiva Sai Baba</strong><small>T E M P L E</small></span></a><p>A place of faith, patience and service.</p></div><div className="footer-links"><a href="#about">About</a><a href="#darshan">Darshan</a><a href="#sevas">Sevas</a><a href="#events">Events</a><a href="#donations">Donations</a><a href="#contact">Contact</a><a href="/admin">Admin preview</a></div></div><div className="container footer-bottom"><span>© {new Date().getFullYear()} Shiva Sai Baba Temple</span><span>Development preview · Designed by Mrora</span></div></footer>
    {galleryOpen && <div className="modal" onClick={()=>setGalleryOpen(false)} role="dialog" aria-modal="true" aria-label="Temple gallery image"><div className="modal-content" onClick={e=>e.stopPropagation()}><button autoFocus className="modal-close" aria-label="Close image" onClick={()=>setGalleryOpen(false)}><X/></button><img src="/shrine.webp" alt="Illustrative Sai Baba shrine"/><p>Illustrative image, not an official photograph of the temple.</p></div></div>}
  </>;
}
