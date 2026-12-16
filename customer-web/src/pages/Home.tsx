import { ArrowRight, Leaf, Sprout } from "lucide-react";
import { Link } from "react-router-dom";
import { PlantCard, SectionHeader } from "../components/ui";
import { useStore } from "../lib/store";

const categories = [
  { name: "Plants", description: "Bring a little more green into your everyday spaces.", image: "https://images.unsplash.com/photo-1497250681960-ef046c08a56e?q=85&w=1000&auto=format&fit=crop", available: true },
  { name: "Seeds", description: "Start something small. Grow something of your own.", image: "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?q=85&w=1000&auto=format&fit=crop", available: false },
  { name: "Organic Compost", description: "Simple, soil-first essentials for healthier growing.", image: "https://images.unsplash.com/photo-1589923188900-85dae523342b?q=85&w=1000&auto=format&fit=crop", available: false },
];

export function Home() {
  const { plants } = useStore();
  const featuredPlants = plants.slice(0, 4);

  return (
    <main className="bg-[#f5f2e9] text-[#24352a] dark:bg-[#08120c] dark:text-white">
      <section className="relative isolate min-h-[570px] overflow-hidden bg-[#263b2b] sm:min-h-[650px]">
        <img src="https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?q=90&w=2200&auto=format&fit=crop" alt="A lush green nursery garden" className="absolute inset-0 -z-20 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#14251b]/85 via-[#14251b]/55 to-[#14251b]/10" />
        <div className="mx-auto flex min-h-[570px] max-w-7xl items-center px-5 py-20 sm:min-h-[650px] sm:px-8 lg:px-12">
          <div className="max-w-2xl text-white">
            <p className="mb-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.24em] text-[#e5d6b8]"><Sprout className="h-4 w-4" /> Rooted in nature</p>
            <h1 className="max-w-xl text-4xl font-semibold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">A little more life, closer to home.</h1>
            <p className="mt-6 max-w-lg text-sm leading-7 text-white/80 sm:text-base">Plants, seeds and thoughtful growing essentials, brought to you from our corner of Bengal.</p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link to="/catalog" className="inline-flex items-center gap-3 rounded-full bg-[#e8dfca] px-6 py-3.5 text-sm font-bold text-[#263b2b] transition hover:bg-white">Explore plants <ArrowRight className="h-4 w-4" /></Link>
              <a href="#our-categories" className="rounded-full border border-white/50 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10">Explore Lagao</a>
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-[#f5f2e9] to-transparent dark:from-[#08120c]" />
      </section>

      <section id="our-categories" className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
        <div className="mb-8 max-w-xl">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#8b7955]">Find your starting point</p>
          <h2 className="text-3xl font-semibold tracking-tight text-[#263b2b] dark:text-white sm:text-4xl">Grow at your own pace.</h2>
          <p className="mt-3 text-sm leading-6 text-[#687267] dark:text-stone-300">From ready-to-grow plants to the essentials for starting from seed.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {categories.map((category) => (
            <article key={category.name} className="group overflow-hidden rounded-2xl bg-white shadow-sm dark:bg-white/5">
              <div className="relative aspect-[5/4] overflow-hidden bg-[#e7e3d8]">
                <img src={category.image} alt={category.name} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                {!category.available && <span className="absolute left-4 top-4 rounded-full bg-[#f5f2e9]/95 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#59654f]">Catalogue coming soon</span>}
              </div>
              <div className="p-5">
                <h3 className="text-xl font-semibold text-[#263b2b] dark:text-white">{category.name}</h3>
                <p className="mt-2 min-h-12 text-sm leading-6 text-[#687267] dark:text-stone-300">{category.description}</p>
                {category.available ? <Link to="/catalog" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#526b4d] hover:text-[#263b2b] dark:text-[#b7c9a9]">Browse plants <ArrowRight className="h-4 w-4" /></Link> : <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#8b8c7e]">Coming soon</span>}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-[#ebe8dc] py-16 dark:bg-[#101c13] sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div><p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#8b7955]">A few favourites</p><SectionHeader title="Plants to bring home." subtitle="Explore the plants currently listed in our nursery catalogue." /></div>
            <Link to="/catalog" className="mb-6 hidden shrink-0 items-center gap-2 text-sm font-bold text-[#526b4d] hover:text-[#263b2b] sm:inline-flex dark:text-[#b7c9a9]">View all <ArrowRight className="h-4 w-4" /></Link>
          </div>
          {featuredPlants.length > 0 ? <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">{featuredPlants.map((plant) => <PlantCard key={plant.id} plant={plant} />)}</div> : <div className="rounded-2xl border border-dashed border-[#b9b7a8] p-10 text-center text-sm text-[#687267] dark:border-white/15 dark:text-stone-300">New plants are being added to the catalogue.</div>}
          <Link to="/catalog" className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#526b4d] sm:hidden dark:text-[#b7c9a9]">View all plants <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1fr_0.9fr] lg:items-center lg:px-12">
        <div>
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#8b7955]">A nursery with roots</p>
          <h2 className="max-w-lg text-3xl font-semibold leading-tight tracking-tight text-[#263b2b] dark:text-white sm:text-4xl">Grown with care. Shared with you.</h2>
          <p className="mt-5 max-w-xl text-sm leading-7 text-[#687267] dark:text-stone-300">Lagao begins with a simple idea: make growing things feel a little more accessible. We are building a small, thoughtful nursery catalogue, one plant and one season at a time.</p>
          <Link to="/about" className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-[#526b4d] hover:text-[#263b2b] dark:text-[#b7c9a9]">More about Lagao <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <div className="relative overflow-hidden rounded-2xl">
          <img src="https://images.unsplash.com/photo-1416879595882-3373a0480b5b?q=85&w=1400&auto=format&fit=crop" alt="Hands caring for young plants in a nursery" loading="lazy" className="aspect-[5/4] w-full object-cover" />
          <div className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-[#f5f2e9]/95 px-4 py-2 text-xs font-semibold text-[#263b2b]"><Leaf className="h-4 w-4" /> A little closer to nature</div>
        </div>
      </section>
    </main>
  );
}
