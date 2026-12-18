import { ArrowLeft, ArrowRight, Leaf, Search, Sprout, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { type Plant } from "../data/catalog";
import { PlantCard } from "../components/ui";
import { useStore } from "../lib/store";

const plantFolders = [
  {
    name: "Flowering Plants",
    description: "Colour, blooms and seasonal favourites.",
    image: "https://images.unsplash.com/photo-1490750967868-88aa4486c946?q=85&w=1000&auto=format&fit=crop",
    match: (p: Plant) => /flower|bloom|rose|marigold|hibiscus|jasmine|lily|petunia|bougainvillea/i.test(`${p.category} ${p.name}`),
  },
  {
    name: "Fruiting Plants",
    description: "Grow something you can harvest.",
    image: "https://images.unsplash.com/photo-1591857177580-dc82b9ac4e1e?q=85&w=1000&auto=format&fit=crop",
    match: (p: Plant) => /fruit|citrus|lemon|guava|mango|chilli|tomato|berry|papaya/i.test(`${p.category} ${p.name}`),
  },
  {
    name: "Ornamental Plants",
    description: "Foliage and form for every corner.",
    image: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?q=85&w=1000&auto=format&fit=crop",
    match: (p: Plant) => /ornamental|foliage|decorative|areca|monstera|palm|pothos|money plant/i.test(`${p.category} ${p.name}`),
  },
  {
    name: "Indoor Plants",
    description: "Bring a little green indoors.",
    image: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=85&w=1000&auto=format&fit=crop",
    match: (p: Plant) => p.type === "Indoor" || /indoor|air purifying/i.test(p.category),
  },
  {
    name: "Succulents",
    description: "Sculptural plants that need less fuss.",
    image: "https://images.unsplash.com/photo-1509423350716-97f9360b4e09?q=85&w=1000&auto=format&fit=crop",
    match: (p: Plant) => /succulent|cactus|aloe|jade/i.test(`${p.category} ${p.name}`),
  },
];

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
  const [searchParams, setSearchParams] = useSearchParams();
  const kind = (searchParams.get("kind") || "plant").toLowerCase();
  const collection = kindLabels[kind] || kindLabels.plant;
  const isPlantCollection = kind === "plant" || kind === "all";
  const selectedFolder = searchParams.get("folder") || "";
  const [search, setSearch] = useState(searchParams.get("q") || "");
  const [sort, setSort] = useState("newest");

  useEffect(() => {
    setSearch(searchParams.get("q") || "");
  }, [searchParams]);

  const updateParams = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    setSearchParams(next, { replace: true });
  };

  const activeFolder = plantFolders.find((folder) => folder.name === selectedFolder);
  const folderProducts = useMemo(() => {
    let result = plants.filter((p) => (p.productKind || "plant").toLowerCase() === kind);
    if (activeFolder) result = result.filter(activeFolder.match);
    const term = search.trim().toLowerCase();
    if (term) {
      result = result.filter((p) =>
        [p.name, p.category, p.description, p.sunlight].some((v) => (v || "").toLowerCase().includes(term))
      );
    }
    if (sort === "price-low") result = [...result].sort((a, b) => (a.discountPrice ?? a.price) - (b.discountPrice ?? b.price));
    if (sort === "price-high") result = [...result].sort((a, b) => (b.discountPrice ?? b.price) - (a.discountPrice ?? a.price));
    if (sort === "rating") result = [...result].sort((a, b) => b.rating - a.rating);
    return result;
  }, [plants, kind, activeFolder, search, sort]);

  const folderCounts = useMemo(
    () => Object.fromEntries(plantFolders.map((folder) => [
      folder.name,
      plants.filter((p) => (p.productKind || "plant").toLowerCase() === kind && folder.match(p)).length,
    ])),
    [plants, kind]
  );

  const resetFolder = () => updateParams({ folder: null, q: null });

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
            {activeFolder && (
              <button type="button" onClick={resetFolder} className="mt-5 inline-flex w-fit items-center gap-2 text-sm font-semibold text-white/90 transition hover:text-white">
                <ArrowLeft className="h-4 w-4" /> All plant folders
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 pb-16 sm:px-8 lg:px-12">
        {isPlantCollection && !activeFolder && (
          <div className="mb-10">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#aab5a4]">Browse by type</p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Find your kind of green.</h2>
              </div>
              <span className="text-xs text-[#c7cec1]">Choose a folder to explore</span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {plantFolders.map((folder) => (
                <button
                  key={folder.name}
                  type="button"
                  onClick={() => updateParams({ folder: folder.name, q: null })}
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

        {(activeFolder || !isPlantCollection) && (
          <>
            <div className="mb-6 flex flex-col gap-4 border-b border-[#435144] pb-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#aab5a4]">{activeFolder ? "Inside this folder" : "THE COLLECTION"}</p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight">{activeFolder ? activeFolder.name : collection.title}</h2>
                <p className="mt-1 text-sm text-[#c7cec1]">{folderProducts.length} {folderProducts.length === 1 ? "product" : "products"}</p>
              </div>
              <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                <div className="relative sm:w-72">
                  <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6e7b6e]" />
                  <input value={search} onChange={(e) => updateParams({ q: e.target.value || null })} placeholder={`Search ${activeFolder?.name.toLowerCase() || collection.title.toLowerCase()}...`} className="w-full rounded-full border border-[#d8ddd3] bg-[#f6f5f1] py-3 pl-10 pr-10 text-sm text-[#263229] outline-none transition placeholder:text-[#899187] focus:border-[#8da17e] focus:ring-2 focus:ring-[#8da17e]/20" />
                  {search && <button type="button" onClick={() => updateParams({ q: null })} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#657264]"><X className="h-4 w-4" /></button>}
                </div>
                <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-full border border-[#4a594c] bg-[#2c382f] px-4 py-3 text-sm text-[#f0eee3] outline-none focus:border-[#9cac91]">
                  <option value="newest">Featured</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                </select>
              </div>
            </div>

            {folderProducts.length ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
                {folderProducts.map((plant) => <PlantCard key={plant.id} plant={plant} />)}
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-[#566555] bg-[#2c382f] px-6 py-14 text-center">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#405344] text-[#e0e8d8]"><Sprout className="h-7 w-7" /></span>
                <h3 className="mt-5 text-xl font-semibold">{search ? "No matches in this folder." : "This folder is being filled."}</h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#c7cec1]">
                  {search ? "Try a different name or clear the search to see this folder again." : "We're adding more plants to this collection. Browse another folder or come back soon."}
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  {search && <button type="button" onClick={() => updateParams({ q: null })} className="rounded-full border border-[#82917e] px-5 py-2.5 text-sm font-semibold text-[#e8eddf]">Clear search</button>}
                  {activeFolder && <button type="button" onClick={resetFolder} className="rounded-full bg-[#f6f5f1] px-5 py-2.5 text-sm font-bold text-[#263229]">Back to plant folders</button>}
                  {!activeFolder && <Link to="/" className="rounded-full bg-[#f6f5f1] px-5 py-2.5 text-sm font-bold text-[#263229]">Back to home</Link>}
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
