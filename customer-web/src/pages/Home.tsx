import { ArrowRight, Leaf, Sprout } from "lucide-react";
import { Link } from "react-router-dom";
import { PlantCard } from "../components/ui";
import { useStore } from "../lib/store";

const images = {
  hero: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?q=90&w=2200&auto=format&fit=crop",
  plants: "https://images.unsplash.com/photo-1497250681960-ef046c08a56e?q=85&w=1000&auto=format&fit=crop",
  seeds: "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?q=85&w=1000&auto=format&fit=crop",
  compost: "https://images.unsplash.com/photo-1589923188900-85dae523342b?q=85&w=1000&auto=format&fit=crop",
};

const categories = [
  { name: "Plants", detail: "For your home, balcony and garden.", image: images.plants },
  { name: "Seeds", detail: "Start something from the beginning.", image: images.seeds },
  { name: "Compost", detail: "Give your soil a healthier start.", image: images.compost },
];

const samples = [
  { name: "Basil Seeds", detail: "Herb seeds · Sample pack", price: "₹49", image: "https://images.unsplash.com/photo-1591857177580-dc82b9ac4e1e?q=85&w=900&auto=format&fit=crop" },
  { name: "Vermicompost", detail: "Sample pack · 1 kg", price: "₹99", image: images.compost },
  { name: "Garden Compost", detail: "Sample pack · 1 kg", price: "₹79", image: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?q=85&w=900&auto=format&fit=crop" },
];

export function Home() {
  const { plants } = useStore();
  const featuredPlants = plants.slice(0, 4);

  return (
    <main className="bg-[#f7f6ef] text-[#26372b] dark:bg-[#0b160f] dark:text-[#f5f4ec]">
      <section className="mx-auto grid max-w-[1440px] gap-7 px-4 pb-10 pt-5 sm:px-7 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10 lg:px-12 lg:pb-14 lg:pt-8">
        <div className="flex flex-col justify-center rounded-[1.6rem] bg-[#e9eddf] px-7 py-10 dark:bg-[#17271b] sm:px-10 sm:py-14 lg:px-12">
          <p className="mb-6 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#667b57] dark:text-[#bdcba9]"><Sprout className="h-4 w-4" /> Plants, seeds and growing essentials</p>
          <h1 className="max-w-xl text-5xl font-semibold leading-[1.02] tracking-[-0.045em] sm:text-6xl lg:text-[4.5rem]">Bring a little more green home.</h1>
          <p className="mt-6 max-w-md text-base leading-7 text-[#596655] dark:text-[#c8d0c1]">A garden-led collection of plants and simple essentials for the things you want to grow.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/catalog" className="inline-flex items-center gap-2 rounded-full bg-[#304a35] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#203626] dark:bg-[#dce6ce] dark:text-[#26372b]">Shop the collection <ArrowRight className="h-4 w-4" /></Link>
            <a href="#categories" className="inline-flex items-center rounded-full border border-[#9eaa94] px-6 py-3.5 text-sm font-semibold text-[#344a36] transition hover:bg-white/60 dark:border-white/25 dark:text-white">Browse categories</a>
          </div>
          <p className="mt-9 text-xs font-medium text-[#74806d] dark:text-[#b7c3ae]">Rooted in Bankura, West Bengal</p>
        </div>
        <div className="relative min-h-[380px] overflow-hidden rounded-[1.6rem] sm:min-h-[500px] lg:min-h-[600px]">
          <img src={images.hero} alt="Sunlit garden with green plants" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#142319]/45 via-transparent to-transparent" />
          <div className="absolute bottom-6 left-6 rounded-2xl bg-[#f7f6ef]/95 px-5 py-4 text-[#26372b] shadow-lg sm:bottom-8 sm:left-8">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#74806d]">Lagao</p>
            <p className="mt-1 text-lg font-semibold">From our garden to yours.</p>
          </div>
        </div>
      </section>

      <section id="categories" className="mx-auto max-w-[1440px] px-4 py-10 sm:px-7 lg:px-12 lg:py-14">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#74806d]">Shop by category</p><h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">What are you growing?</h2></div>
          <Link to="/catalog" className="hidden items-center gap-2 pb-1 text-sm font-semibold text-[#466347] hover:text-[#26372b] sm:inline-flex dark:text-[#c5d3b7]">View all <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {categories.map((category) => (
            <Link key={category.name} to={`/catalog?category=${encodeURIComponent(category.name)}`} className="group overflow-hidden rounded-2xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md dark:bg-[#142219]">
              <div className="aspect-[5/3] overflow-hidden"><img src={category.image} alt={category.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /></div>
              <div className="flex items-center justify-between gap-3 px-5 py-4"><div><h3 className="text-xl font-semibold">{category.name}</h3><p className="mt-1 text-sm text-[#758071] dark:text-[#b8c4b1]">{category.detail}</p></div><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#edf1e7] text-[#3c593f] dark:bg-white/10 dark:text-white"><ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span></div>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-[#edf0e7] py-12 dark:bg-[#111f16] lg:py-16">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-7 lg:px-12">
          <div className="mb-7 flex items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#74806d]">A few picks</p><h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Good things to grow with.</h2></div><span className="hidden text-xs text-[#758071] sm:block">Sample products for storefront preview</span></div>
          <div className="grid gap-4 sm:grid-cols-3">
            {samples.map((item) => (
              <article key={item.name} className="overflow-hidden rounded-2xl bg-white dark:bg-[#19291e]">
                <div className="relative aspect-[5/4] overflow-hidden bg-[#e4e8dc]"><img src={item.image} alt={item.name} loading="lazy" className="h-full w-full object-cover transition duration-500 hover:scale-105" /><span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#52634f]">Demo listing</span></div>
                <div className="flex items-center justify-between gap-3 p-5"><div><h3 className="text-lg font-semibold">{item.name}</h3><p className="mt-1 text-sm text-[#758071] dark:text-[#b8c4b1]">{item.detail}</p></div><span className="text-base font-bold">{item.price}</span></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {featuredPlants.length > 0 && (
        <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-7 lg:px-12 lg:py-16">
          <div className="mb-7 flex items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#74806d]">In the nursery</p><h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Plants in our collection.</h2></div><Link to="/catalog" className="inline-flex items-center gap-2 text-sm font-semibold text-[#466347] dark:text-[#c5d3b7]">Shop plants <ArrowRight className="h-4 w-4" /></Link></div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-5">{featuredPlants.map((plant) => <PlantCard key={plant.id} plant={plant} />)}</div>
        </section>
      )}

      <section className="mx-auto grid max-w-[1440px] gap-8 px-4 py-12 sm:px-7 lg:grid-cols-[1fr_1fr] lg:items-center lg:px-12 lg:py-16">
        <div className="overflow-hidden rounded-2xl"><img src={images.plants} alt="Green plants growing in a garden" loading="lazy" className="aspect-[5/3] h-full w-full object-cover" /></div>
        <div className="max-w-xl lg:px-8"><p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#74806d]"><Leaf className="h-4 w-4" /> A note from the garden</p><h2 className="mt-4 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">A small garden, shared with more homes.</h2><p className="mt-5 text-base leading-7 text-[#596655] dark:text-[#c8d0c1]">Lagao grew from the everyday pleasure of looking after plants. We are sharing what we grow, what we learn and useful things that help a garden take shape.</p><p className="mt-5 text-sm font-semibold text-[#52634f] dark:text-[#c5d3b7]">Ishaan, Bankura</p><Link to="/about" className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-[#304a35] hover:gap-3 dark:text-[#dce6ce]">Read about Lagao <ArrowRight className="h-4 w-4" /></Link></div>
      </section>
    </main>
  );
}
