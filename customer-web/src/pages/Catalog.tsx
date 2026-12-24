import { ArrowLeft, ArrowRight, Sprout } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { type Plant } from "../data/catalog";
import { PlantCard } from "../components/ui";
import { apiRequest } from "../lib/api";
import { useStore } from "../lib/store";

type CatalogueData = { groups: any[]; categories: any[] };
const heroFallback = "https://images.unsplash.com/photo-1497250681960-ef046c08a56e?q=90&w=2000&auto=format&fit=crop";
const groupFallbacks: Record<string,string> = {
  plants:"https://images.unsplash.com/photo-1497250681960-ef046c08a56e?q=85&w=900&auto=format&fit=crop",
  seeds:"https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?q=85&w=900&auto=format&fit=crop",
  compost:"https://images.unsplash.com/photo-1589923188900-85dae523342b?q=85&w=900&auto=format&fit=crop",
};
const collectionLabels: Record<string,{title:string;subtitle:string;image:string}> = {
  seasonal:{title:"In season, right now.",subtitle:"A considered collection of seasonal plants, seeds and growing essentials.",image:"https://images.unsplash.com/photo-1576045057995-568f588f82fb?q=90&w=2000&auto=format&fit=crop"},
  beginner:{title:"Easy for beginners.",subtitle:"Approachable plants and seeds for your first windowsill, balcony or garden bed.",image:"https://images.unsplash.com/photo-1593482892290-f54927ae2b7f?q=90&w=2000&auto=format&fit=crop"},
};

export function getCatalogSearchProducts(products: Plant[]): Plant[] {
  const seen = new Set<string>();
  return products.filter(product => {
    if (!product?.id || !product.name?.trim()) return false;
    const duplicateKey = (product.productKind || "plant").toLowerCase() + "|" + product.name.trim().toLowerCase().replace(/\s+/g, " ");
    if (seen.has(duplicateKey)) return false;
    seen.add(duplicateKey);
    return true;
  });
}

export function Catalog() {
  const { plants, productsReady } = useStore();
  const [params,setParams]=useSearchParams();
  const navigate=useNavigate();
  const folderScrollPosition=useRef<number|null>(null);
  const [catalogue,setCatalogue]=useState<CatalogueData>({groups:[],categories:[]});
  const [catalogueReady,setCatalogueReady]=useState(false);
  const [sort,setSort]=useState("newest");
  const searchQuery=(params.get("q")||"").trim().toLowerCase();
  const isSearch=!!searchQuery;
  const curated=(params.get("collection")||"").toLowerCase();
  const isCurated=curated==="seasonal"||curated==="beginner";
  const kind=(params.get("kind")||"plant").toLowerCase();
  const selectedCategory=(params.get("category")||"").trim();
  const selectedFolder=(params.get("folder")||"").trim();
  const normalizeGroup = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "").replace(/s$/, "");
  const activeGroup=catalogue.groups.find(g=>normalizeGroup(g.name)===normalizeGroup(kind));
  const folders=catalogue.categories
    .filter(c=>activeGroup&&c.group_id===activeGroup.id)
    .sort((a,b)=>(Number(a.sort_order)||0)-(Number(b.sort_order)||0));
  const activeFolder=folders.find(c=>c.id===selectedFolder||c.name===selectedFolder);
  const baseProducts=useMemo(()=>getCatalogSearchProducts(plants),[plants]);
  const groupCategoryIds = useMemo(() => new Set(folders.map(folder => String(folder.id))), [catalogue.categories, activeGroup?.id]);
  const collectionProducts=useMemo(()=>{
    if(isSearch||selectedCategory)return baseProducts;
    if(isCurated)return baseProducts.filter(p=>curated==="seasonal"?p.isSeasonal===true:p.isBeginnerFriendly===true);
    if(kind==="all")return baseProducts;
    // Category membership is authoritative. Do not rely on the optional group_name
    // join field to decide whether products belong in a main collection.
    if(groupCategoryIds.size) return baseProducts.filter(p =>
      p.categoryId
        ? groupCategoryIds.has(String(p.categoryId))
        : normalizeGroup(p.groupName||"")===normalizeGroup(activeGroup?.name||kind) || normalizeGroup(p.productKind||"plant")===normalizeGroup(kind)
    );
    return baseProducts.filter(p=>normalizeGroup(p.productKind||"plant")===normalizeGroup(kind));
  },[baseProducts,isSearch,selectedCategory,isCurated,curated,kind,groupCategoryIds,activeGroup?.name]);
  const filtered=useMemo(()=>{
    let result=[...collectionProducts];
    if(isSearch){const terms=searchQuery.split(/\s+/).filter(Boolean);result=result.filter(p=>terms.every(term=>[p.name,p.category,p.description,p.type,p.groupName].join(" ").toLowerCase().includes(term)));}
    if(selectedCategory)result=result.filter(p=>p.category.toLowerCase()===selectedCategory.toLowerCase());
    if(activeFolder)result=result.filter(p=>p.categoryId
      ? String(p.categoryId)===String(activeFolder.id)
      : p.category.toLowerCase().trim()===activeFolder.name.toLowerCase().trim());
    if(sort==="price-low")result.sort((a,b)=>a.price-b.price);
    else if(sort==="price-high")result.sort((a,b)=>b.price-a.price);
    else result.sort((a,b)=>(a.sortOrder||0)-(b.sortOrder||0));
    return result;
  },[collectionProducts,isSearch,searchQuery,selectedCategory,activeFolder,sort]);
  const productsForFolder=(folder:any)=>baseProducts
    .filter(p=>p.categoryId
      ? String(p.categoryId)===String(folder.id)
      : p.category.toLowerCase().trim()===String(folder.name).toLowerCase().trim())
    .sort((a,b)=>(a.sortOrder||0)-(b.sortOrder||0));
  const groupSections=folders.map(folder=>({folder,products:productsForFolder(folder)})).filter(section=>section.products.length>0);
  const isGroupRoute=!isSearch&&!isCurated&&!selectedCategory&&!activeFolder&&kind!=="all"&&kind!=="compost";
  const showGroupSections=isGroupRoute&&(!catalogueReady||!!activeGroup);
  useEffect(()=>{
    let active=true;
    apiRequest<{data:CatalogueData}>("/storefront/catalogue")
      .then(r=>{if(active&&r.data)setCatalogue(r.data);})
      .catch(()=>{})
      .finally(()=>{if(active)setCatalogueReady(true);});
    return()=>{active=false;};
  },[]);
  const update=(key:string,value:string|null)=>{
    if(key==="folder"&&value)folderScrollPosition.current=window.scrollY;
    const next=new URLSearchParams(params);
    if(value)next.set(key,value);else next.delete(key);
    setParams(next);
  };
  useEffect(()=>{
    if(!activeFolder&&folderScrollPosition.current!==null){
      const position=folderScrollPosition.current;
      folderScrollPosition.current=null;
      requestAnimationFrame(()=>window.scrollTo({top:position,behavior:"instant"}));
    }
  },[activeFolder]);
  const goBack=()=>{
    if(activeFolder){update("folder",null);return;}
    if(selectedCategory){update("category",null);return;}
    if(isCurated||isSearch){navigate("/#catalogue-categories");return;}
    // A main collection (Plants, Seeds or Compost) always returns to the
    // homepage catalogue cards, rather than clearing the filter in place.
    navigate("/#catalogue-categories");
  };
  const collection=isSearch?{title:"Search results",subtitle:"Matching products from the Lagao catalogue.",image:heroFallback}:isCurated?collectionLabels[curated]:selectedCategory?{title:selectedCategory,subtitle:"Products in this collection.",image:heroFallback}:{title:activeGroup?.name||"The Lagao collection",subtitle:activeGroup?.description||"A considered collection for greener homes, balconies and gardens.",image:activeGroup?.image_url||groupFallbacks[kind]||heroFallback};
  const showProductGrid=!showGroupSections;
  return <main className="min-h-screen bg-[#263229] text-[#f0eee3]">
    <section className="mx-auto max-w-[1440px] px-5 pb-8 pt-6 sm:px-8 lg:px-12"><div className="relative isolate overflow-hidden rounded-2xl bg-[#17251b]"><img src={activeFolder?.image_url||collection.image} alt="" className="absolute inset-0 h-full w-full object-cover"/><div className="absolute inset-0 bg-gradient-to-r from-[#101b14]/90 via-[#101b14]/65 to-[#101b14]/15"/><div className="relative flex min-h-[230px] flex-col justify-center px-6 py-8 sm:min-h-[270px] sm:px-10 lg:px-14"><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#c2cdb9]">LAGAO · FROM OUR GARDEN TO YOURS</p><h1 className="mt-3 max-w-2xl text-4xl font-semibold tracking-[-0.04em] text-white sm:text-5xl">{activeFolder?.name||collection.title}</h1><p className="mt-3 max-w-xl text-sm leading-6 text-white/80">{activeFolder?.description||collection.subtitle}</p>{<button type="button" onClick={goBack} className="mt-5 inline-flex w-fit items-center gap-2 rounded-full border border-white/35 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/20"><ArrowLeft className="h-4 w-4"/> Back</button>}</div></div></section>
    <section className="mx-auto max-w-[1440px] px-5 pb-16 sm:px-8 lg:px-12">
      {showGroupSections&&<div className="space-y-12">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
          {folders.map(folder=>{
            const count=productsForFolder(folder).length;
            return <button key={folder.id} type="button" onClick={()=>update("folder",folder.id)} className="group overflow-hidden rounded-2xl border border-[#4a594c] bg-[#2c382f] text-left transition hover:-translate-y-1 hover:border-[#9cac91]">
              <div className="relative h-32 overflow-hidden bg-[#1c2920] sm:h-40"><img src={folder.image_url||groupFallbacks[kind]||heroFallback} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105"/></div>
              <div className="p-4 sm:p-5"><h3 className="text-lg font-semibold text-white sm:text-xl">{folder.name}</h3>{folder.description&&<p className="mt-1 line-clamp-2 text-xs leading-5 text-[#c7cec1]">{folder.description}</p>}<span className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-[#d5dfca]">{count} products <ArrowRight className="h-4 w-4"/></span></div>
            </button>;
          })}
        </div>
        {groupSections.map(({folder,products})=><section key={folder.id} id={folder.id}>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#aab5a4]"> {products.length} products</p><h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{folder.name}</h2>{folder.description&&<p className="mt-2 max-w-2xl text-sm text-[#c7cec1]">{folder.description}</p>}</div><button type="button" onClick={()=>update("folder",folder.id)} className="inline-flex items-center gap-2 text-xs font-bold text-[#d5dfca] hover:text-white">View all <ArrowRight className="h-4 w-4"/></button></div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5">{products.map(product=><PlantCard key={product.id} plant={product}/>)}</div>
        </section>)}
        {!groupSections.length&&<div className="rounded-2xl border border-[#4a594c] bg-[#2c382f] px-5 py-12 text-center"><Sprout className="mx-auto h-8 w-8 text-[#b8c6ae]"/><h3 className="mt-4 text-lg font-semibold text-white">{!catalogueReady||!productsReady?"Loading the catalogue…":"Nothing here just yet."}</h3><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#c7cec1]">{!catalogueReady||!productsReady?"Please wait while we fetch the latest categories and products.":"Products will appear here once they are published and assigned to a subcategory."}</p></div>}
      </div>}
      {showProductGrid&&<>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#aab5a4]">{activeFolder?"Subcategory":isSearch?"Search":isCurated?"Curated collection":"Catalogue"}</p><h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{activeFolder?activeFolder.name:selectedCategory||collection.title}</h2><p className="mt-2 text-xs text-[#c7cec1]">{filtered.length} products</p></div><label className="flex items-center gap-2 text-xs text-[#c7cec1]">Sort by<select value={sort} onChange={e=>setSort(e.target.value)} className="rounded-lg border border-[#566456] bg-[#2c382f] px-3 py-2 text-sm text-white"><option value="newest">Recommended</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label></div>
        {filtered.length?<div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5">{filtered.map(product=><PlantCard key={product.id} plant={product}/>)}</div>:<div className="rounded-2xl border border-[#4a594c] bg-[#2c382f] px-5 py-12 text-center"><Sprout className="mx-auto h-8 w-8 text-[#b8c6ae]"/><h3 className="mt-4 text-lg font-semibold text-white">{productsReady&&catalogueReady?"Nothing here just yet.":"Loading the catalogue…"}</h3><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#c7cec1]">{productsReady&&catalogueReady?"Products will appear here once they are published and assigned to this collection.":"Please wait while we fetch the latest products."}</p>{!isSearch&&!isCurated&&<Link to="/catalog?kind=all" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#d5dfca]">Browse all products<ArrowRight className="h-4 w-4"/></Link>}</div>}
      </>}
    </section>
  </main>;
}
