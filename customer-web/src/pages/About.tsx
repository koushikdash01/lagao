import { useEffect, useState } from "react";
import { ArrowRight, Leaf } from "lucide-react";
import { Link } from "react-router-dom";
import { apiRequest } from "../lib/api";

const fallback = {
  eyebrow: "A LITTLE MORE ABOUT LAGAO",
  title: "A garden that happens to sell things online.",
  subtitle: "Lagao began with a simple thought: the joy of growing something should be easier to bring home.",
  heroImage: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?q=90&w=2000&auto=format&fit=crop",
  intro: "Rooted in Bankura, West Bengal, Lagao brings together plants, seeds and growing essentials for people who want to make a little more room for green.",
  sections: [
    { id: "roots", eyebrow: "WHERE IT BEGINS", title: "Not a warehouse. A growing place.", body: "Lagao is shaped by the everyday rhythm of a garden: preparing soil, tending plants, learning what works, and starting again when it doesn't. That practical connection to growing is the starting point for what we offer.", image: "https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?q=85&w=1400&auto=format&fit=crop", layout: "image-left" },
    { id: "selection", eyebrow: "WHAT YOU'LL FIND", title: "Useful things for real gardens.", body: "Plants for homes and balconies. Seeds for the next growing season. Compost and soil essentials that support healthy growth. The catalogue will evolve, but the aim stays simple: make choosing and growing feel less complicated.", image: "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?q=85&w=1400&auto=format&fit=crop", layout: "image-right" },
    { id: "care", eyebrow: "HOW WE THINK", title: "Thoughtful, practical, and always learning.", body: "We believe in clear product information, honest availability, sensible growing guidance and careful packing. Not every product is grown by us; when something is sourced or prepared, we want to be clear about it.", image: "https://images.unsplash.com/photo-1589923188900-85dae523342b?q=85&w=1400&auto=format&fit=crop", layout: "image-left" }
  ],
  closingTitle: "Make room for something growing.",
  closingBody: "Start with one plant, one packet of seeds, or one small corner of your home.",
  ctaLabel: "Explore the catalogue",
  ctaUrl: "/catalog"
};

export function About() {
  const [content,setContent]=useState<any>(fallback);
  useEffect(()=>{let active=true;apiRequest<{data:any}>("/storefront/content/about").then(r=>{if(active&&r.data)setContent({...fallback,...r.data});}).catch(()=>{});return()=>{active=false;};},[]);
  return <main className="bg-[#263229] text-[#f0eee3]">
    <section className="relative isolate min-h-[540px] overflow-hidden sm:min-h-[620px]">
      <img src={content.heroImage||fallback.heroImage} alt="" className="absolute inset-0 h-full w-full object-cover"/>
      <div className="absolute inset-0 bg-gradient-to-r from-[#101b14]/90 via-[#101b14]/65 to-[#101b14]/20"/>
      <div className="relative mx-auto flex min-h-[540px] max-w-[1440px] items-end px-5 pb-16 pt-28 sm:min-h-[620px] sm:px-8 sm:pb-20 lg:px-12">
        <div className="max-w-3xl"><p className="text-[10px] font-bold tracking-[0.24em] text-[#d0d9c8]">{content.eyebrow}</p><h1 className="mt-5 max-w-3xl text-4xl font-semibold leading-[1.06] tracking-[-0.045em] text-white sm:text-6xl">{content.title}</h1><p className="mt-6 max-w-2xl text-base leading-7 text-white/80 sm:text-lg sm:leading-8">{content.subtitle}</p></div>
      </div>
    </section>
    <section className="mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-24 lg:px-12"><div className="grid grid-cols-1 items-start gap-6 md:grid-cols-[180px_minmax(0,1fr)] md:gap-14"><div className="flex max-w-[180px] items-start gap-3 text-[#b8c6ae]"><Leaf className="mt-1 h-5 w-5 shrink-0"/><span className="block max-w-[140px] text-[10px] font-bold uppercase leading-5 tracking-[0.18em]">The thought behind it</span></div><p className="min-w-0 text-xl leading-9 text-[#e5e8dc] sm:text-2xl sm:leading-10">{content.intro}</p></div></section>
    <section className="mx-auto max-w-[1280px] space-y-16 px-5 pb-20 sm:space-y-24 sm:px-8 lg:px-12">
      {(content.sections||[]).map((section:any,index:number)=><article key={section.id||index} className="grid items-center gap-8 md:grid-cols-2 md:gap-14">
        <div className={section.layout==="image-right"?"md:order-2":""}><div className="overflow-hidden rounded-[1.5rem] bg-[#1a291f]"><img src={section.image||fallback.heroImage} alt="" loading="lazy" className="aspect-[5/4] w-full object-cover"/></div></div>
        <div className={section.layout==="image-right"?"md:order-1":""}><p className="text-[10px] font-bold tracking-[0.22em] text-[#aab9a1]">{section.eyebrow}</p><h2 className="mt-4 max-w-xl text-3xl font-semibold leading-tight tracking-[-0.035em] text-white sm:text-4xl">{section.title}</h2><p className="mt-5 max-w-xl text-sm leading-8 text-[#c7cec1] sm:text-base">{section.body}</p></div>
      </article>)}
    </section>
    <section className="border-t border-[#435144] bg-[#202c24] px-5 py-16 text-center sm:px-8 sm:py-24"><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#aab9a1]">From our garden to yours</p><h2 className="mx-auto mt-4 max-w-2xl text-3xl font-semibold tracking-tight text-white sm:text-4xl">{content.closingTitle}</h2><p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#c7cec1]">{content.closingBody}</p><Link to="/#catalogue-categories" className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#f6f5f1] px-6 py-3 text-sm font-bold text-[#29372d] transition hover:bg-white">{content.ctaLabel||"Explore the catalogue"}<ArrowRight className="h-4 w-4"/></Link></section>
  </main>;
}
