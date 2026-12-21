"use client";

import { useState } from "react";
import { ArrowUpRight, HandHeart, Menu, X, Sun, Clock3 } from "lucide-react";
export const links = [
  ["Home", "#home"], ["About", "#about"], ["Darshan", "#darshan"], ["Sevas", "#sevas"],
  ["Events", "#events"], ["Facilities", "#facilities"], ["Gallery", "#gallery"], ["Contact", "#contact"]
];

export function TempleHeader() {
  const [open, setOpen] = useState(false);
  return <>
    <div className="topbar"><div className="container topbar-inner"><span><Sun size={14}/> Om Sai Ram</span><span className="topbar-message">May peace, faith and compassion guide your day.</span><a href="#darshan"><Clock3 size={14}/> Darshan timings <ArrowUpRight size={13}/></a></div></div>
    <header className="header"><div className="container header-inner">
      <a href="#home" className="brand" aria-label="Shiva Sai Baba Temple home">
        <span className="brand-symbol" aria-hidden="true">ॐ</span>
        <span><strong>Shiva Sai Baba</strong><small>T E M P L E</small></span>
      </a>
      <nav aria-label="Main navigation" className={open ? "nav open" : "nav"}>
        {links.map(([label,href])=><a key={href} href={href} onClick={()=>setOpen(false)}>{label}</a>)}
        <a className="mobile-donate" href="#donations" onClick={()=>setOpen(false)}>Donate</a>
      </nav>
      <a href="#donations" className="btn btn-primary desktop-donate"><HandHeart size={18}/> Donate</a>
      <button className="menu-toggle" aria-label={open?"Close menu":"Open menu"} aria-expanded={open} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
    </div></header>
  </>;
}
