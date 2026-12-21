import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Sprout } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { type Plant } from "../data/catalog";
import { PlantCard } from "../components/ui";
import { useStore } from "../lib/store";
import { beginnerDemoProducts, seasonalDemoProducts } from "../data/home-demo-products";

const plantFolders = [
  {
    name: "Flowering Plants",
    description: "Colour, blooms and seasonal favourites.",
    image: "https://images.unsplash.com/photo-1508610048659-a06b669e3321?auto=format&fit=crop&w=900&q=85",
    match: (p: Plant) => /flower|bloom|rose|marigold|hibiscus|jasmine|lily|petunia|bougainvillea/i.test(`${p.category} ${p.name}`),
  },
  {
    name: "Fruiting Plants",
    description: "Grow something you can harvest.",
    image: "https://images.unsplash.com/photo-1591857177580-dc82b9ac4e1e?auto=format&fit=crop&w=900&q=85",
    match: (p: Plant) => /fruit|citrus|lemon|guava|mango|chilli|tomato|berry|papaya/i.test(`${p.category} ${p.name}`),
  },
  {
    name: "Ornamental Plants",
    description: "Foliage and form for every corner.",
    image: "https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=900&q=85",
    match: (p: Plant) => /ornamental|foliage|decorative|areca|monstera|palm|pothos|money plant/i.test(`${p.category} ${p.name}`),
  },
  {
    name: "Indoor Plants",
    description: "Bring a little green indoors.",
    image: "https://images.unsplash.com/photo-1593482892290-f54927ae2b7f?auto=format&fit=crop&w=900&q=85",
    match: (p: Plant) => p.type === "Indoor" || /indoor|air purifying/i.test(p.category),
  },
  {
    name: "Succulents",
    description: "Sculptural plants that need less fuss.",
    image: "https://images.unsplash.com/photo-1509423350716-97f9360b4e09?auto=format&fit=crop&w=900&q=85",
    match: (p: Plant) => /succulent|cactus|aloe|jade/i.test(`${p.category} ${p.name}`),
  },
];


const seedFolders = [
  { name: "Vegetable Seeds", description: "Grow vegetables in pots and beds.", image: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=900&q=85" },
  { name: "Flower Seeds", description: "Bring colour to balconies and gardens.", image: "https://images.unsplash.com/photo-1508610048659-a06b669e3321?auto=format&fit=crop&w=1000&q=85" },
  { name: "Herb Seeds", description: "Start a useful kitchen herb garden.", image: "https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?auto=format&fit=crop&w=1000&q=85" },
  { name: "Leafy Vegetable Seeds", description: "Fresh leafy greens for regular harvests.", image: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=1000&q=85" },
];

const uniqueProducts = (items: Plant[]) => {
  const seen = new Set<string>();
  return items.filter((product) => {
    if (!product.id || !product.name?.trim()) return false;
    const key = `${(product.productKind || "plant").toLowerCase()}|${product.name.trim().toLowerCase().replace(/\\s+/g, " ")}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

// Keep temporary demo products visible until real listings replace them.
// Live API records come first, so a real listing always takes precedence over
// a same-name demo item. Product detail, search, homepage rails and collections
// all use this shared catalogue resolver.
export function getCatalogSearchProducts(plants: Plant[]): Plant[] {
  return uniqueProducts([...plants, ...seasonalDemoProducts, ...beginnerDemoProducts]);
}

const curatedCollectionLabels: Record<string, { title: string; subtitle: string; image: string }> = {
  seasonal: {
    title: "In season, right now.",
    subtitle: "A collection of plants, seeds and growing essentials suited to the current season in West Bengal.",
    image: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?q=90&w=2000&auto=format&fit=crop",
  },
  beginner: {
    title: "Easy for beginners.",
    subtitle: "Approachable plants and seeds for your first windowsill, balcony or garden bed.",
    image: "https://images.unsplash.com/photo-1593482892290-f54927ae2b7f?q=90&w=2000&auto=format&fit=crop",
  },
};

const seasonalKeywords = [
  "pea", "coriander", "dhaniya", "spinach", "palak", "radish", "mooli", "carrot",
  "beetroot", "cabbage", "cauliflower", "tomato", "fenugreek", "methi", "mustard",
  "marigold", "petunia", "calendula", "chrysanthemum", "lettuce", "broccoli",
];
const beginnerKeywords = [
  "chilli", "chili", "snake plant", "basil", "tulsi", "mint", "pudina",
  "aloe", "money plant", "pothos", "spinach", "radish", "coriander",
];
const matchesCollectionKeywords = (product: Plant, keywords: string[]) => {
  const searchable = ` ${product.name} ${product.category} `.toLowerCase().replace(/[^a-z0-9]+/g, " ");
  return keywords.some((keyword) => searchable.includes(` ${keyword} `));
};

const kindLabels: Record<string, { title: string; subtitle: string; image: string }> = {
  all: {
    title: "The Lagao collection",
    subtitle: "A considered collection for greener homes, balconies and gardens.",
    image: "https://images.unsplash.com/photo-1497250681960-ef046c08a56e?q=90&w=2000&auto=format&fit=crop",
  },
  plant: {
    title: "Plants",
    subtitle: "Find the right green companions for your home, balcony and garden.",
    image: "https://images.unsplash.com/photo-1497250681960-ef046c08a56e?q=90&w=2000&auto=format&fit=crop",
  },
  seed: {
    title: "Seeds",
    subtitle: "Start small. Sow something and see where it takes you.",
    image: "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?q=90&w=2000&auto=format&fit=crop",
  },
  compost: {
    title: "Compost",
    subtitle: "Healthy growing begins with better soil.",
    image: "https://images.unsplash.com/photo-1589923188900-85dae523342b?q=90&w=2000&auto=format&fit=crop",
  },
};

export function Catalog() {
  const { plants } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const searchQuery = (searchParams.get("q") || "").trim().toLowerCase();
  const isSearchResults = searchQuery.length > 0;
  const curatedCollection = (searchParams.get("collection") || "").toLowerCase();
  const isCuratedCollection = curatedCollection === "seasonal" || curatedCollection === "beginner";
  const selectedCategory = (searchParams.get("category") || "").trim();
  const kind = (searchParams.get("kind") || "plant").toLowerCase();
  const collection = isSearchResults
    ? { title: `Search results for “${searchParams.get("q") || ""}”`, subtitle: "Matching plants, seeds and growing essentials.", image: kindLabels.all.image }
    : selectedCategory
      ? { title: selectedCategory, subtitle: "Products in this category.", image: kindLabels.all.image }
      : isCuratedCollection ? curatedCollectionLabels[curatedCollection] : (kindLabels[kind] || kindLabels.plant);
  const isPlantCollection = kind === "plant" || kind === "all";
  const selectedFolder = isCuratedCollection || isSearchResults ? "" : (searchParams.get("folder") || "");

  const [sort, setSort] = useState("newest");

  const updateParams = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    setSearchParams(next);
  };

  const activeFolder = isCuratedCollection ? undefined : (kind === "seed" ? seedFolders : plantFolders).find((folder) => folder.name === selectedFolder);
  const collectionProducts = useMemo(() => {
    const catalogue = getCatalogSearchProducts(plants);
    if (isSearchResults) return catalogue;
    if (isCuratedCollection) {
      return catalogue.filter((product) => {
        if (curatedCollection === "seasonal") {
          return (product.productKind || "plant").toLowerCase() === "compost" || matchesCollectionKeywords(product, seasonalKeywords);
        }
        return ["plant", "seed"].includes((product.productKind || "plant").toLowerCase()) && matchesCollectionKeywords(product, beginnerKeywords);
      });
    }
    return catalogue.filter((product) => (product.productKind || "plant").toLowerCase() === kind);
  }, [plants, kind, isCuratedCollection, curatedCollection, isSearchResults]);
  const folderProducts = useMemo(() => {
    let result = collectionProducts;
    if (isSearchResults) {
      const terms = searchQuery.split(/\s+/).filter(Boolean);
      result = result.filter((product) => {
        const searchable = `${product.name} ${product.category} ${product.type} ${product.description || ""}`.toLowerCase();
        return terms.every((term) => searchable.includes(term));
      });
    }
    if (selectedCategory) {
      result = result.filter((product) => product.category.toLowerCase() === selectedCategory.toLowerCase());
    }
    if (activeFolder) {
      if (kind === "plant") { result = result.filter((p) => (activeFolder as typeof plantFolders[number]).match(p)); }
      else result = result.filter((p) => p.category.toLowerCase() === activeFolder.name.toLowerCase());
    }
    if (sort === "price-low") result = [...result].sort((a, b) => (a.discountPrice ?? a.price) - (b.discountPrice ?? b.price));
    if (sort === "price-high") result = [...result].sort((a, b) => (b.discountPrice ?? b.price) - (a.discountPrice ?? a.price));
    if (sort === "rating") result = [...result].sort((a, b) => b.rating - a.rating);
    return result;
  }, [collectionProducts, kind, activeFolder, sort, isSearchResults, searchQuery, selectedCategory]);
  const folderCounts = useMemo(() => {
    if (kind === "seed") {
      return Object.fromEntries(seedFolders.map((folder) => [folder.name, collectionProducts.filter((p) => p.category.toLowerCase() === folder.name.toLowerCase()).length]));
    }
    return Object.fromEntries(plantFolders.map((folder) => [folder.name, collectionProducts.filter((p) => folder.match(p)).length]));
  }, [plants, kind, collectionProducts]);
  const resetFolder = () => updateParams({ folder: null });
  const goBack = () => {
    if (selectedFolder) {
      // Returning from a folder should POP to the exact category overview
      // history entry so the browser restores its previous scroll position.
      if (location.key !== "default") navigate(-1);
      else resetFolder();
      return;
    }
    if (selectedCategory) {
      if (location.key !== "default") navigate(-1);
      else updateParams({ category: null });
      return;
    }
    if (isSearchResults) {
      navigate("/catalog");
      return;
    }
    if (location.key !== "default") {
      navigate(-1);
      return;
    }
    navigate("/");
  };
  return (
    <main className="min-h-screen bg-[#263229] pb-20 text-[#f0eee3]">
      <section className="mx-auto max-w-[1440px] px-5 pb-8 pt-7 sm:px-8 lg:px-12 lg:pt-10">
        <div className="relative isolate min-h-[230px] overflow-hidden rounded-[1.5rem] bg-[#17251b] sm:min-h-[270px]">
          <img src={collection.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#101b14]/90 via-[#101b14]/65 to-[#101b14]/15" />
          <div className="relative flex min-h-[230px] flex-col justify-center px-6 py-8 sm:min-h-[270px] sm:px-10 lg:px-14">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#c2cdb9]">LAGAO · FROM OUR GARDEN TO YOURS</p>
            <h1 className="mt-3 max-w-2xl text-4xl font-semibold tracking-[-0.04em] text-white sm:text-5xl">{activeFolder?.name || collection.title}</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/80">{activeFolder?.description || collection.subtitle}</p>
            <button type="button" onClick={goBack} className="mt-5 inline-flex w-fit items-center gap-2 rounded-full border border-white/35 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/20"><ArrowLeft className="h-4 w-4" /> Back</button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 pb-16 sm:px-8 lg:px-12">
        {!isCuratedCollection && !isSearchResults && !selectedCategory && !activeFolder && (isPlantCollection || kind === "seed") && (
          <div className="mb-10">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#aab5a4]">Browse by type</p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{kind === "seed" ? "Choose what you want to grow." : "Find your kind of green."}</h2>
              </div>
              <span className="text-xs text-[#c7cec1]">Choose a folder to explore</span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {(kind === "seed" ? seedFolders : kind === "plant" ? plantFolders : []).filter((folder) => (folderCounts[folder.name] || 0) > 0).map((folder) => (
                <button
                  key={folder.name}
                  type="button"
                  onClick={() => updateParams({ folder: folder.name })}
                  className="group overflow-hidden rounded-2xl border border-[#4a594c] bg-[#2c382f] text-left transition duration-300 hover:-translate-y-1 hover:border-[#9cac91] hover:shadow-[0_18px_40px_rgba(0,0,0,0.22)]"
                >
                  <div className="relative h-40 overflow-hidden sm:h-44">
                    <img src={folder.image} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#142018]/75 via-transparent to-transparent" />
                    <span className="absolute bottom-3 left-3 rounded-full bg-[#142018]/75 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur">Demo photo</span>
                    <span className="absolute right-3 top-3 rounded-full bg-[#f6f5f1] px-2.5 py-1 text-[10px] font-bold text-[#29372d]">{folderCounts[folder.name] || 0} items</span>
                  </div>
                  <div className="flex min-h-[116px] items-center justify-between gap-3 p-4">
                    <div>
                      <h3 className="text-base font-semibold text-[#f0eee3]">{folder.name}</h3>
                      <p className="mt-1 text-xs leading-5 text-[#c7cec1]">{folder.description}</p>
                    </div>
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#405344] text-[#e0e8d8] transition group-hover:bg-[#dce6d4] group-hover:text-[#263229]"><ArrowRight className="h-4 w-4" /></span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {!isCuratedCollection && !isSearchResults && !selectedCategory && !activeFolder && (kind === "plant" || kind === "seed" || kind === "compost") && (
          <div className="space-y-12">
            {(kind === "plant" ? plantFolders : kind === "seed" ? seedFolders : [{ name: "Organic Compost", description: "Soil nourishment and growing mixes.", image: "" }, { name: "Growing Medium", description: "Ready-to-use blends for containers.", image: "" }, { name: "Soil Improvers", description: "Build healthier soil over time.", image: "" }]).map((folder) => {
              const products = collectionProducts.filter((product) => kind === "plant" ? (folder as typeof plantFolders[number]).match(product) : product.category.toLowerCase().includes(folder.name.toLowerCase().replace(" seeds", "")) || (kind === "compost" && (folder.name === "Organic Compost" ? /compost|manure/i.test(product.name) : folder.name === "Growing Medium" ? /mix|medium/i.test(product.name) : /conditioner|soil/i.test(product.name))));
              return products.length ? <ProductRail key={folder.name} title={folder.name} subtitle={folder.description} products={products} viewAllTo={`/catalog?kind=${kind}&folder=${encodeURIComponent(folder.name)}`} /> : null;
            })}
          </div>
        )}
        {(isCuratedCollection || isSearchResults || selectedCategory || activeFolder || (!isPlantCollection && kind !== "seed")) && (
          <>
            <div className="mb-6 flex flex-col gap-4 border-b border-[#435144] pb-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#aab5a4]">{activeFolder ? "Inside this folder" : "THE COLLECTION"}</p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight">{activeFolder ? activeFolder.name : collection.title}</h2>
                <p className="mt-1 text-sm text-[#c7cec1]">{folderProducts.length} {folderProducts.length === 1 ? "product" : "products"}</p>
              </div>
              <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-full border border-[#4a594c] bg-[#2c382f] px-4 py-3 text-sm text-[#f0eee3] outline-none focus:border-[#9cac91]">
                  <option value="newest">Default order</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                </select>
              </div>
            </div>

            {folderProducts.length ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
                {folderProducts.map((product) => (
                  <div key={product.id} className="relative min-w-0">
                    <PlantCard plant={product} />
                    {product.sku?.startsWith("DEMO-") && <span className="pointer-events-none absolute right-3 top-3 z-10 rounded-full bg-[#f6f5f1]/95 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.12em] text-[#29372d] shadow">Demo</span>}
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-[#566555] bg-[#2c382f] px-6 py-14 text-center">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#405344] text-[#e0e8d8]"><Sprout className="h-7 w-7" /></span>
                <h3 className="mt-5 text-xl font-semibold">No matches in this folder.</h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#c7cec1]">
                  "Try a different name or clear the search to see this folder again."
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  
                  {activeFolder && <button type="button" onClick={resetFolder} className="rounded-full bg-[#f6f5f1] px-5 py-2.5 text-sm font-bold text-[#263229]">Back to folders</button>}
                  
                </div>
              </div>
            )}
          </>
        )}

      </section>
    </main>
  );
}

function ProductRail({ title, subtitle, products, viewAllTo }: { title: string; subtitle: string; products: Plant[]; viewAllTo?: string }) {
  const railRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const updateEdges = () => {
    const rail = railRef.current;
    if (!rail) return;
    setCanScrollLeft(rail.scrollLeft > 4);
    setCanScrollRight(rail.scrollLeft + rail.clientWidth < rail.scrollWidth - 4);
  };
  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    updateEdges();
    rail.addEventListener("scroll", updateEdges, { passive: true });
    const observer = new ResizeObserver(updateEdges);
    observer.observe(rail);
    return () => {
      rail.removeEventListener("scroll", updateEdges);
      observer.disconnect();
    };
  }, [products.length]);
  const scroll = (direction: "left" | "right") => {
    const rail = railRef.current;
    if (!rail) return;
    rail.scrollBy({ left: direction === "left" ? -rail.clientWidth * 0.85 : rail.clientWidth * 0.85, behavior: "smooth" });
  };
  const arrowClass = "grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#647365] bg-[#263229]/95 text-[#f0eee3] shadow-lg backdrop-blur transition hover:bg-[#dce6d4] hover:text-[#263229]";
  return (
    <section className="min-w-0">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div><h2 className="text-xl font-semibold tracking-tight sm:text-2xl">{title}</h2><p className="mt-1 text-sm text-[#c7cec1]">{subtitle} <span className="text-[#aab5a4]">· {products.length} items</span></p></div>
        {viewAllTo && <Link to={viewAllTo} className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-[#c3d0b8] hover:text-white">View full category <ArrowRight className="h-4 w-4" /></Link>}
      </div>
      <div className="flex min-w-0 items-stretch gap-2">
        <div className="flex w-10 shrink-0 items-center justify-center">
          {canScrollLeft && <button type="button" aria-label={"Scroll " + title + " left"} onClick={() => scroll("left")} className={arrowClass}><ChevronLeft className="h-5 w-5" /></button>}
        </div>
        <div ref={railRef} className="flex min-w-0 flex-1 snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain scroll-smooth px-1 pb-3 [scrollbar-width:thin] [scrollbar-color:#647365_transparent]">
          {products.map((plant) => <div key={plant.id} className="relative w-[220px] shrink-0 snap-start sm:w-[250px] lg:w-[270px]"><PlantCard plant={plant} />{plant.sku?.startsWith("DEMO-") && <span className="pointer-events-none absolute right-3 top-3 z-10 rounded-full bg-[#f6f5f1]/95 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.12em] text-[#29372d] shadow">Demo</span>}</div>)}
        </div>
        <div className="flex w-10 shrink-0 items-center justify-center">
          {canScrollRight && <button type="button" aria-label={"Scroll " + title + " right"} onClick={() => scroll("right")} className={arrowClass}><ChevronRight className="h-5 w-5" /></button>}
        </div>
      </div>
    </section>
  );
}
