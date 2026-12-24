import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { PlantCard } from "../components/ui";
import { type Plant } from "../data/catalog";
import { apiRequest } from "../lib/api";
import { useStore } from "../lib/store";

const fallbackSlides = [
  { id: "plants", name: "Plants", kind: "plant", title: "A little more green. A lot more life.", detail: "Find plants for your home, balcony and garden.", image: "https://images.unsplash.com/photo-1497250681960-ef046c08a56e?q=90&w=2200&auto=format&fit=crop", buttonLabel: "Shop Plants", isActive: true },
  { id: "seeds", name: "Seeds", kind: "seed", title: "Every garden begins somewhere.", detail: "Start small, sow a seed and see where it takes you.", image: "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?q=90&w=2200&auto=format&fit=crop", buttonLabel: "Shop Seeds", isActive: true },
  { id: "compost", name: "Compost", kind: "compost", title: "Better soil. Healthier growing.", detail: "Give your plants the care that begins beneath the surface.", image: "https://images.unsplash.com/photo-1589923188900-85dae523342b?q=90&w=2200&auto=format&fit=crop", buttonLabel: "Shop Compost", isActive: true },
];
const fallbackSections = {
  seasonal: { eyebrow: "For this season · West Bengal", title: "In season, right now.", subtitle: "Seasonal plants, seeds and growing essentials.", enabled: true },
  beginner: { eyebrow: "Easy does it", title: "Easy for beginners.", subtitle: "Approachable plants and seeds for your first windowsill, balcony or garden bed.", enabled: true },
  categories: { eyebrow: "Explore the catalogue", title: "Shop by category.", subtitle: "Go straight to the collection you're looking for.", enabled: true },
  garden: { eyebrow: "A little more personal", title: "From our garden to yours.", subtitle: "Lagao grows from a real garden in Bankura. Some things are grown here, some are carefully sourced, and everything is chosen with growing in mind.", image: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?q=90&w=1800&auto=format&fit=crop", enabled: true },
};
const groupFallbacks: Record<string,string> = {
  plants: "https://images.unsplash.com/photo-1497250681960-ef046c08a56e?q=85&w=900&auto=format&fit=crop",
  seeds: "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?q=85&w=900&auto=format&fit=crop",
  compost: "https://images.unsplash.com/photo-1589923188900-85dae523342b?q=85&w=900&auto=format&fit=crop",
};

function ProductSection({ eyebrow,title,subtitle,products,emptyMessage }: { eyebrow:string;title:string;subtitle:string;products:Plant[];emptyMessage:string }) {
  const rail = useRef<HTMLDivElement>(null);
  const [canLeft,setCanLeft]=useState(false),[canRight,setCanRight]=useState(false);
  const sync=()=>{const el=rail.current;if(!el)return;setCanLeft(el.scrollLeft>4);setCanRight(el.scrollLeft+el.clientWidth<el.scrollWidth-4);};
  useEffect(()=>{sync();const el=rail.current;if(!el)return;el.addEventListener("scroll",sync,{passive:true});const observer=new ResizeObserver(sync);observer.observe(el);return()=>{el.removeEventListener("scroll",sync);observer.disconnect();};},[products.length]);
  const move=(direction:number)=>rail.current?.scrollBy({left:direction*Math.max(260,(rail.current?.clientWidth||900)*0.78),behavior:"smooth"});
  return <section className="mx-auto max-w-[1440px] px-5 py-9 sm:px-8 lg:px-12 lg:py-12">
    <div className="mb-6 max-w-2xl"><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#aab5a4]">{eyebrow}</p><h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2><p className="mt-3 text-sm leading-6 text-[#c7cec1]">{subtitle}</p></div>
    {products.length ? <div className="flex items-center gap-3"><button type="button" aria-label="Scroll products left" onClick={()=>move(-1)} disabled={!canLeft} className="hidden h-10 w-10 shrink-0 place-items-center rounded-full border border-[#566456] text-white disabled:opacity-25 sm:grid"><ChevronLeft className="h-4 w-4"/></button><div ref={rail} className="flex min-w-0 flex-1 snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">{products.map(product=><div key={product.id} className="w-[210px] shrink-0 snap-start sm:w-[240px]"><PlantCard plant={product}/></div>)}</div><button type="button" aria-label="Scroll products right" onClick={()=>move(1)} disabled={!canRight} className="hidden h-10 w-10 shrink-0 place-items-center rounded-full border border-[#566456] text-white disabled:opacity-25 sm:grid"><ChevronRight className="h-4 w-4"/></button></div> : <p className="rounded-2xl border border-[#4a594c] bg-[#2c382f] px-5 py-8 text-sm text-[#c7cec1]">{emptyMessage}</p>}
  </section>;
}

export function Home() {
  const { plants, productsReady } = useStore();
  const [content,setContent]=useState<any>({heroSlides:fallbackSlides,sections:fallbackSections});
  const [groups,setGroups]=useState<any[]>([
    { id: "fallback-plants", name: "Plants", description: "Plants for indoor and outdoor spaces", image_url: groupFallbacks.plants },
    { id: "fallback-seeds", name: "Seeds", description: "Vegetable, flower and other seeds", image_url: groupFallbacks.seeds },
    { id: "fallback-compost", name: "Compost", description: "Organic compost and soil nutrition", image_url: groupFallbacks.compost },
  ]);
  const [activeSlide,setActiveSlide]=useState(0);
  const activeSlides=(content.heroSlides||fallbackSlides).filter((slide:any)=>slide.isActive!==false).sort((a:any,b:any)=>(a.sortOrder||0)-(b.sortOrder||0));
  const slides=activeSlides.length?activeSlides:fallbackSlides;
  const sections={...fallbackSections,...(content.sections||{})};
  const catalogue=useMemo(()=>{const seen=new Set<string>();return plants.filter(p=>{if(p.isPublished===false)return false;const key=(p.productKind||"plant").toLowerCase()+"|"+p.name.trim().toLowerCase();if(seen.has(key))return false;seen.add(key);return true;});},[plants]);
  const seasonal=useMemo(()=>catalogue.filter(p=>p.isSeasonal),[catalogue]);
  const beginner=useMemo(()=>catalogue.filter(p=>p.isBeginnerFriendly),[catalogue]);
  useEffect(()=>{
    let active=true;
    // Load CMS content and catalogue navigation independently. A failure in one
    // endpoint must never blank the other homepage sections.
    apiRequest<{data:any}>("/storefront/content/home")
      .then(home=>{if(active&&home.data)setContent(home.data);})
      .catch(error=>console.error("Failed to load homepage content",error));
    apiRequest<{data:{groups:any[]}}>("/storefront/catalogue")
      .then(result=>{
        if(!active)return;
        const liveGroups=Array.isArray(result.data?.groups)?result.data.groups:[];
        if(liveGroups.length)setGroups(liveGroups);
      })
      .catch(error=>console.error("Failed to load catalogue groups; using built-in navigation",error));
    return()=>{active=false;};
  },[]);
  useEffect(()=>{if(slides.length<2)return;const timer=window.setInterval(()=>setActiveSlide(v=>(v+1)%slides.length),5500);return()=>window.clearInterval(timer);},[slides.length]);
  useEffect(()=>{if(activeSlide>=slides.length)setActiveSlide(0);},[slides.length,activeSlide]);
  useEffect(()=>{if(window.location.hash==="#catalogue-categories"){requestAnimationFrame(()=>document.getElementById("catalogue-categories")?.scrollIntoView({behavior:"smooth",block:"start"}));}},[]);
  const slide=slides[activeSlide]||fallbackSlides[0];
  const shopLink=(kind:string)=>"/catalog?kind="+encodeURIComponent(kind);
  return <main className="bg-[#263229] text-[#f0eee3]">
    <section aria-label="Shop plants, seeds and compost" className="mx-auto max-w-[1440px] px-5 py-6 sm:px-8 sm:py-7 lg:px-12 lg:py-8"><div className="relative isolate h-[370px] overflow-hidden rounded-2xl bg-[#17251b] shadow-[0_18px_50px_rgba(0,0,0,0.18)] sm:h-[420px] sm:rounded-[1.75rem] lg:h-[460px]">
      {slides.map((item:any,index:number)=><div key={item.id||index} aria-hidden={activeSlide!==index} className={"absolute inset-0 transition-opacity duration-1000 "+(activeSlide===index?"z-0 opacity-100":"pointer-events-none z-[-1] opacity-0")}><img src={item.image||groupFallbacks[item.kind]||groupFallbacks.plants} alt="" className="absolute inset-0 h-full w-full object-cover"/><div className="absolute inset-0 bg-gradient-to-r from-[#101b14]/85 via-[#101b14]/50 to-[#101b14]/15"/></div>)}
      <div className="relative z-10 flex h-full items-center px-6 sm:px-10 lg:px-14"><div className="max-w-[620px] text-white"><h1 className="max-w-[560px] text-[2rem] font-semibold leading-[1.05] tracking-[-0.045em] sm:text-[2.75rem] lg:text-[3.1rem]">{slide.title}</h1><p className="mt-4 max-w-lg text-sm leading-6 text-white/80 sm:text-base">{slide.detail}</p><Link to={shopLink(slide.kind)} className="mt-6 inline-flex items-center gap-2.5 rounded-full bg-[#f6f5f1] px-5 py-2.5 text-sm font-bold text-[#29372d] transition hover:bg-white sm:mt-7 sm:px-6">{slide.buttonLabel||("Shop "+slide.name)}<ArrowRight className="h-4 w-4"/></Link></div></div>
      <div className="absolute bottom-4 left-5 right-5 z-20 flex items-center justify-between sm:bottom-5 sm:left-8 sm:right-8 lg:left-9 lg:right-9"><div className="flex items-center gap-2">{slides.map((item:any,index:number)=><button key={item.id||index} type="button" aria-label={"Show "+item.name} aria-current={activeSlide===index?"true":undefined} onClick={()=>setActiveSlide(index)} className={"h-1.5 rounded-full transition-all "+(activeSlide===index?"w-12 bg-white":"w-6 bg-white/45 hover:bg-white/75")}/>) }<span className="ml-3 text-xs font-medium tracking-[0.16em] text-white/75">0{activeSlide+1} / {String(slides.length).padStart(2,"0")}</span></div><div className="flex gap-2"><button type="button" aria-label="Previous category" onClick={()=>setActiveSlide(v=>(v-1+slides.length)%slides.length)} className="grid h-11 w-11 place-items-center rounded-full border border-white/50 text-white transition hover:bg-white hover:text-[#263229]"><ChevronLeft className="h-5 w-5"/></button><button type="button" aria-label="Next category" onClick={()=>setActiveSlide(v=>(v+1)%slides.length)} className="grid h-11 w-11 place-items-center rounded-full border border-white/50 text-white transition hover:bg-white hover:text-[#263229]"><ChevronRight className="h-5 w-5"/></button></div></div>
    </div></section>
    {sections.seasonal.enabled!==false&&<ProductSection eyebrow={sections.seasonal.eyebrow} title={sections.seasonal.title} subtitle={sections.seasonal.subtitle} products={seasonal} emptyMessage={productsReady?"Seasonal products will appear here when you mark them in Product Management.":"Loading seasonal products…"}/>}
    {sections.beginner.enabled!==false&&<ProductSection eyebrow={sections.beginner.eyebrow} title={sections.beginner.title} subtitle={sections.beginner.subtitle} products={beginner} emptyMessage={productsReady?"Beginner-friendly products will appear here when you mark them in Product Management.":"Loading beginner-friendly products…"}/>}
    {sections.categories.enabled!==false&&<section id="catalogue-categories" className="mx-auto max-w-[1440px] scroll-mt-24 px-5 py-8 sm:px-8 lg:px-12 lg:py-10"><div className="mb-8 max-w-2xl"><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#aab5a4]">{sections.categories.eyebrow}</p><h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{sections.categories.title}</h2><p className="mt-3 text-sm leading-6 text-[#c7cec1]">{sections.categories.subtitle}</p></div><div className="grid gap-5 sm:grid-cols-3">{groups.map((group:any)=>{const slug=group.name.toLowerCase().replace(/s$/,"");const image=group.image_url||groupFallbacks[slug]||groupFallbacks.plants;return <Link key={group.id} to={shopLink(slug)} className="group overflow-hidden rounded-2xl border border-[#4a594c] bg-[#2c382f] transition hover:-translate-y-1 hover:border-[#9cac91] hover:shadow-[0_18px_40px_rgba(0,0,0,0.2)]"><div className="relative h-40 overflow-hidden sm:h-44"><img src={image} alt={group.name+" collection preview"} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105"/></div><div className="flex min-h-[148px] items-center justify-between gap-4 p-5 sm:p-6"><div><h3 className="text-2xl font-semibold">{group.name}</h3><p className="mt-1 text-sm leading-5 text-[#c7cec1]">{group.description||"Browse the "+group.name.toLowerCase()+" collection."}</p><span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#d5dfca]">Browse {group.name}<ArrowRight className="h-4 w-4"/></span></div></div></Link>;})}</div></section>}
    {sections.garden.enabled!==false&&<section className="mx-auto max-w-[1440px] px-5 pb-14 pt-8 sm:px-8 lg:px-12 lg:pb-20"><div className="grid overflow-hidden rounded-2xl border border-[#4a594c] bg-[#2c382f] md:grid-cols-2"><div className="relative min-h-[250px] md:min-h-[360px]"><img src={sections.garden.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover"/></div><div className="flex flex-col justify-center p-7 sm:p-10 lg:p-14"><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#aab5a4]">{sections.garden.eyebrow}</p><h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{sections.garden.title}</h2><p className="mt-4 text-sm leading-7 text-[#c7cec1]">{sections.garden.subtitle}</p><Link to="/about" className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-[#d5dfca]">A little more about Lagao<ArrowRight className="h-4 w-4"/></Link></div></div></section>}
  </main>;
}
