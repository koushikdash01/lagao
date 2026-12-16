import { ArrowDown, ArrowRight, Leaf, Sprout } from "lucide-react";
import { Link } from "react-router-dom";
import { PlantCard } from "../components/ui";
import { useStore } from "../lib/store";

const demoImages = {
  hero: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?q=90&w=2400&auto=format&fit=crop",
  plants: "https://images.unsplash.com/photo-1497250681960-ef046c08a56e?q=85&w=1200&auto=format&fit=crop",
  seeds: "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?q=85&w=1200&auto=format&fit=crop",
  compost: "https://images.unsplash.com/photo-1589923188900-85dae523342b?q=85&w=1200&auto=format&fit=crop",
  garden: "https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?q=85&w=1600&auto=format&fit=crop",
};

const categories = [
  { number: "01", name: "Plants", description: "A little green for your windowsill, balcony or garden.", image: demoImages.plants, href: "/catalog" },
  { number: "02", name: "Seeds", description: "For the things you want to grow from the very beginning.", image: demoImages.seeds, href: "/catalog" },
  { number: "03", name: "Compost", description: "Good soil is where every good garden begins.", image: demoImages.compost, available: false, href: "/catalog" },
];

export function Home() {
  const { plants } = useStore();
  const featuredPlants = plants.slice(0, 4);

  return (
    <main className="overflow-hidden bg-[#f4f1e8] text-[#26372b] dark:bg-[#09130d] dark:text-[#f4f1e8]">
      <section className="relative isolate min-h-[650px] bg-[#23372a] sm:min-h-[740px]">
        <img src={demoImages.hero} alt="Demo photograph of a sunlit garden" className="absolute inset-0 -z-20 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#142319]/85 via-[#142319]/55 to-[#142319]/15" />
        <div className="mx-auto flex min-h-[650px] max-w-[1440px] items-end px-6 pb-20 pt-36 sm:min-h-[740px] sm:px-10 sm:pb-24 lg:px-16">
          <div className="max-w-3xl text-[#fffdf5]">
            <div className="mb-7 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.32em] text-[#e8d9b8] sm:text-xs">
              <span className="h-px w-9 bg-[#d7c49a]" />
              A garden-grown venture · Bankura, West Bengal
            </div>
            <h1 className="max-w-3xl font-serif text-5xl font-medium leading-[0.98] tracking-[-0.045em] sm:text-7xl lg:text-[88px]">
              From our garden
              <br />
              <span className="italic text-[#d9d0b7]">to yours.</span>
            </h1>
            <p className="mt-7 max-w-lg text-sm leading-7 text-white/80 sm:text-base sm:leading-8">
              Plants, seeds and simple growing essentials for the spaces we call home. A little more green, shared one garden at a time.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-5">
              <Link to="/catalog" className="inline-flex items-center gap-3 rounded-full bg-[#e8dfca] px-6 py-3.5 text-sm font-semibold text-[#26372b] transition hover:bg-white">
                Explore the plants <ArrowRight className="h-4 w-4" />
              </Link>
              <a href="#the-lagao-way" className="inline-flex items-center gap-2 text-sm font-medium text-white/85 transition hover:text-white">
                Get to know Lagao <ArrowDown className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-[#f4f1e8] to-transparent dark:from-[#09130d]" />
        <span className="absolute bottom-8 right-8 hidden text-[10px] uppercase tracking-[0.25em] text-white/70 md:block">Growing, season by season</span>
      </section>

      <section id="the-lagao-way" className="mx-auto grid max-w-[1440px] gap-10 px-6 py-20 sm:px-10 sm:py-28 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24 lg:px-16">
        <div className="max-w-md">
          <p className="mb-5 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#8b7955]"><span className="h-px w-8 bg-[#a99b78]" /> The Lagao way</p>
          <h2 className="font-serif text-4xl font-medium leading-[1.08] tracking-tight sm:text-5xl">Not just plants.<br /><span className="italic text-[#7c876b] dark:text-[#b5c19f]">A little connection.</span></h2>
        </div>
        <div className="flex flex-col justify-end">
          <p className="max-w-2xl text-lg leading-8 text-[#536052] dark:text-[#c7cdbf] sm:text-xl sm:leading-9">
            Lagao starts with a simple thought: the joy of growing something should travel beyond one garden. We share a considered selection of plants and growing essentials, shaped by the seasons and the everyday pleasure of caring for something living.
          </p>
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-[#8b7955]">Rooted in Bankura, West Bengal</p>
        </div>
      </section>

      <section className="bg-[#e9e6da] py-20 dark:bg-[#111e15] sm:py-24">
        <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-16">
          <div className="mb-10 flex flex-col justify-between gap-5 sm:mb-14 sm:flex-row sm:items-end">
            <div>
              <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#8b7955]">Explore the collection</p>
              <h2 className="font-serif text-4xl font-medium tracking-tight sm:text-5xl">Find your kind of green.</h2>
            </div>
            <p className="max-w-xs text-sm leading-6 text-[#687267] dark:text-[#b7c0b2]">Start with a plant today. There is always something new to grow into.</p>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {categories.map((category) => (
              <article key={category.name} className="group">
                <Link to={category.href} className="relative block overflow-hidden bg-[#d8d6c9]">
                  <div className="aspect-[4/5]">
                    <img src={category.image} alt={`Demo photograph for ${category.name.toLowerCase()}`} loading="lazy" className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.045]" />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-[#152319]/75 via-transparent to-black/5" />
                  <span className="absolute left-5 top-5 text-xs font-medium tracking-[0.2em] text-white/85">{category.number} / 03</span>
                  
                  <div className="absolute bottom-0 left-0 right-0 p-6 text-white sm:p-7">
                    <h3 className="font-serif text-3xl font-medium">{category.name}</h3>
                    <p className="mt-2 max-w-xs text-sm leading-6 text-white/80">{category.description}</p>
                    <span className="mt-5 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em]">"Explore collection" <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-6 py-20 sm:px-10 sm:py-24 lg:px-16">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div><p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#8b7955]">A few ideas for your garden</p><h2 className="font-serif text-4xl font-medium tracking-tight sm:text-5xl">Small beginnings. Good things.</h2></div>
          <p className="max-w-xs text-xs leading-6 text-[#687267] dark:text-[#b7c0b2]">Sample product listings for the first version of the shop. Names, photographs and prices can all be replaced later.</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-3">
          {[
            { name: "Basil Seeds", detail: "Herb seeds · Sample pack", price: "₹49", image: "https://images.unsplash.com/photo-1591857177580-dc82b9ac4e1e?q=85&w=900&auto=format&fit=crop" },
            { name: "Vermicompost", detail: "Organic soil nourishment · Sample 1 kg", price: "₹99", image: "https://images.unsplash.com/photo-1589923188900-85dae523342b?q=85&w=900&auto=format&fit=crop" },
            { name: "Garden Compost", detail: "Soil conditioner · Sample 1 kg", price: "₹79", image: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?q=85&w=900&auto=format&fit=crop" },
          ].map((item) => (
            <article key={item.name} className="group">
              <div className="relative overflow-hidden bg-[#e5e1d5]"><div className="aspect-[5/4]"><img src={item.image} alt={item.name} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" /></div><span className="absolute left-4 top-4 bg-[#f4f1e8]/95 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#52634f]">Sample listing</span></div>
              <div className="flex items-start justify-between gap-3 border-b border-[#d3d0c3] py-4 dark:border-white/15"><div><h3 className="font-serif text-2xl font-medium">{item.name}</h3><p className="mt-1 text-xs text-[#73796e] dark:text-[#b7c0b2]">{item.detail}</p></div><span className="pt-1 text-sm font-semibold">{item.price}</span></div>
            </article>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-[1440px] px-6 py-20 sm:px-10 sm:py-28 lg:px-16">
        <div className="mb-10 flex items-end justify-between gap-4">
          <div>
            <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#8b7955]">From the current collection</p>
            <h2 className="font-serif text-4xl font-medium tracking-tight sm:text-5xl">A few things growing on us.</h2>
          </div>
          <Link to="/catalog" className="mb-1 hidden items-center gap-2 text-sm font-semibold text-[#526b4d] transition hover:text-[#26372b] sm:inline-flex dark:text-[#c1cda9]">View all plants <ArrowRight className="h-4 w-4" /></Link>
        </div>
        {featuredPlants.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {featuredPlants.map((plant) => <PlantCard key={plant.id} plant={plant} />)}
          </div>
        ) : (
          <div className="border-y border-[#c9c6b8] py-12 text-sm text-[#687267] dark:border-white/15 dark:text-[#b7c0b2]">The next additions to our plant collection are taking shape.</div>
        )}
        <Link to="/catalog" className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-[#526b4d] sm:hidden dark:text-[#c1cda9]">View all plants <ArrowRight className="h-4 w-4" /></Link>
      </section>

      <section className="relative isolate overflow-hidden bg-[#26372b] text-[#f4f1e8]">
        <img src={demoImages.garden} alt="Demo photograph of a green garden" loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-35" />
        <div className="absolute inset-0 -z-10 bg-[#17271d]/75" />
        <div className="mx-auto grid max-w-[1440px] gap-10 px-6 py-20 sm:px-10 sm:py-24 lg:grid-cols-[1fr_auto] lg:items-end lg:px-16">
          <div className="max-w-2xl">
            <p className="mb-5 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#d9c9a7]"><Sprout className="h-4 w-4" /> A note from the garden</p>
            <h2 className="font-serif text-4xl font-medium leading-tight tracking-tight sm:text-5xl">A little of what we grow, learn and love — finding its way into your garden.</h2>
            <p className="mt-6 text-sm leading-7 text-white/70">Lagao is a small, growing venture. We are learning with every season, and sharing that journey through the plants and essentials we bring together.</p>
            <p className="mt-7 font-serif text-xl italic text-[#e4d8bd]">— Ishaan</p>
          </div>
          <Link to="/about" className="inline-flex w-fit items-center gap-3 rounded-full border border-white/45 px-6 py-3.5 text-sm font-semibold transition hover:bg-white/10">Our story <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>
    </main>
  );
}
