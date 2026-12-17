import { ArrowRight, Leaf, Sprout, Sun, ShieldCheck, PackageCheck, BookOpen } from "lucide-react";
import { Link } from "react-router-dom";
import { PlantCard } from "../components/ui";
import { useStore } from "../lib/store";

const images = {
  plants: "https://images.unsplash.com/photo-1497250681960-ef046c08a56e?q=85&w=1200&auto=format&fit=crop",
  seeds: "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?q=85&w=1200&auto=format&fit=crop",
  compost: "https://images.unsplash.com/photo-1589923188900-85dae523342b?q=85&w=1200&auto=format&fit=crop",
  garden: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?q=90&w=1800&auto=format&fit=crop",
};

const shopCards = [
  { name: "Plants", kind: "plant", detail: "For your home, balcony and garden.", image: images.plants },
  { name: "Seeds", kind: "seed", detail: "Start something from the beginning.", image: images.seeds },
  { name: "Compost", kind: "compost", detail: "Give your soil a healthier start.", image: images.compost },
];

const winterKeywords = [
  "pea", "coriander", "dhaniya", "spinach", "palak", "radish", "mooli", "carrot",
  "beetroot", "cabbage", "cauliflower", "tomato", "fenugreek", "methi", "mustard",
  "marigold", "petunia", " calendula", "chrysanthemum", "lettuce", "broccoli",
];

const beginnerKeywords = [
  "chilli", "chili", "snake plant", "basil", "tulsi", "mint", "pudina",
  "aloe", "money plant", "pothos", "spinach", "radish", "coriander",
];

const getKind = (product: { productKind?: string }) => (product.productKind || "plant").toLowerCase();
const matchesTerms = (product: { name: string; category: string; description: string }, terms: string[]) => {
  const searchable = `${product.name} ${product.category} ${product.description}`.toLowerCase();
  return terms.some((term) => searchable.includes(term.trim()));
};

export function Home() {
  const { plants, addToCart } = useStore();

  const winterPicks = plants
    .filter((product) => {
      const kind = getKind(product);
      if (kind === "compost") return true;
      return matchesTerms(product, winterKeywords);
    })
    .slice(0, 4);

  const beginnerPicks = plants
    .filter((product) => matchesTerms(product, beginnerKeywords))
    .slice(0, 4);

  const categoryCounts = {
    plant: plants.filter((product) => getKind(product) === "plant").length,
    seed: plants.filter((product) => getKind(product) === "seed").length,
    compost: plants.filter((product) => getKind(product) === "compost").length,
  };

  return (
    <main className="bg-[#263229] text-[#f0eee3]">
      <section id="shop" className="mx-auto max-w-[1440px] px-4 pb-8 pt-7 sm:px-7 lg:px-12 lg:pb-12 lg:pt-10">
        <div className="mb-6 max-w-2xl">
          <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#b8c6a9]"><Sprout className="h-4 w-4" /> From our garden to yours</p>
          <h1 className="text-4xl font-semibold leading-[1.04] tracking-[-0.04em] sm:text-5xl lg:text-6xl">Make room for a little more green.</h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-[#c7cec1] sm:text-base">Plants, seeds and growing essentials for the garden you're building.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {shopCards.map((card) => (
            <Link key={card.kind} to={`/catalog?kind=${card.kind}`} className="group relative isolate min-h-[300px] overflow-hidden rounded-[1.5rem] bg-[#354238] sm:min-h-[360px]">
              <img src={card.image} alt={card.name} className="absolute inset-0 -z-20 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#101a13]/90 via-[#101a13]/15 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7">
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#d5dfca]">Explore Lagao</p>
                <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">{card.name}</h2>
                <p className="mt-2 max-w-xs text-sm text-white/80">{card.detail}</p>
                <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#f6f5f1] px-5 py-3 text-sm font-semibold text-[#29372d] transition group-hover:bg-white">
                  Shop now <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {winterPicks.length > 0 && (
        <ProductSection
          eyebrow="Seasonal collection · West Bengal"
          title="Right for the season."
          subtitle="Winter-friendly plants, seeds and soil essentials for the months ahead."
          products={winterPicks}
          link="/catalog?kind=seed"
          linkLabel="Explore seasonal picks"
        />
      )}

      {beginnerPicks.length > 0 && (
        <ProductSection
          eyebrow="Start small"
          title="New to gardening?"
          subtitle="Easy-going plants and seeds that make a first garden feel less intimidating."
          products={beginnerPicks}
          link="/catalog"
          linkLabel="Find your first plants"
        />
      )}

      <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-7 lg:px-12 lg:py-16">
        <div className="mb-7 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#aab5a4]">Browse the full collection</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Explore by category.</h2>
            <p className="mt-2 text-sm text-[#c7cec1]">Go straight to the things you need for your garden.</p>
          </div>
          <Link to="/catalog" className="inline-flex items-center gap-2 text-sm font-semibold text-[#c3d0b8] hover:text-white">View everything <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {shopCards.map((card) => (
            <Link key={card.kind} to={`/catalog?kind=${card.kind}`} className="flex items-center justify-between rounded-2xl border border-[#526153] bg-[#354238] px-5 py-5 transition hover:border-[#91a486] hover:bg-[#3a493d]">
              <div>
                <h3 className="text-lg font-semibold">{card.name}</h3>
                <p className="mt-1 text-xs text-[#b8c6b0]">{categoryCounts[card.kind as keyof typeof categoryCounts]} {categoryCounts[card.kind as keyof typeof categoryCounts] === 1 ? "item" : "items"} available</p>
              </div>
              <span className="grid h-10 w-10 place-items-center rounded-full bg-[#465747] text-[#e2eadb]"><ArrowRight className="h-4 w-4" /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-[1440px] gap-8 px-4 py-12 sm:px-7 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:px-12 lg:py-16">
        <div className="relative overflow-hidden rounded-[1.5rem]">
          <img src={images.garden} alt="A garden in soft natural light" loading="lazy" className="aspect-[5/4] h-full w-full object-cover" />
          <span className="absolute bottom-4 left-4 rounded-full bg-[#17251b]/85 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#e4eadc]">Lagao · Bankura</span>
        </div>
        <div className="max-w-xl lg:px-8">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#aab5a4]"><Leaf className="h-4 w-4" /> From our garden</p>
          <h2 className="mt-4 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">A little garden, growing into something bigger.</h2>
          <p className="mt-5 text-base leading-7 text-[#c7cec1]">Lagao is rooted in the everyday work of growing things. Follow what we're planting, what we're learning and the small changes happening in our garden.</p>
          <p className="mt-5 text-sm font-semibold text-[#c7d1bf]">A note from Ishaan · Bankura, West Bengal</p>
          <Link to="/about" className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-[#b8c6a9] hover:gap-3">Get to know Lagao <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>

      <section className="border-t border-[#435144] bg-[#202d24] py-12 lg:py-16">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-7 lg:px-12">
          <div className="mb-8 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#aab5a4]">Why Lagao</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Good growing starts with honest choices.</h2>
            <p className="mt-3 text-sm leading-6 text-[#c7cec1]">Know what you're buying, where it comes from and what it needs to grow.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <TrustPoint icon={<ShieldCheck className="h-5 w-5" />} title="Clear product details" text="Straightforward descriptions, prices and growing information." />
            <TrustPoint icon={<Leaf className="h-5 w-5" />} title="Honest sourcing" text="We make it clear what comes from our garden and what we source." />
            <TrustPoint icon={<BookOpen className="h-5 w-5" />} title="Practical guidance" text="Useful information to help you care for what you bring home." />
            <TrustPoint icon={<PackageCheck className="h-5 w-5" />} title="Delivery information" text="Know the delivery details before you place an order." />
          </div>
        </div>
      </section>
    </main>
  );
}

function ProductSection({
  eyebrow,
  title,
  subtitle,
  products,
  link,
  linkLabel,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  products: ReturnType<typeof useStore>["plants"];
  link: string;
  linkLabel: string;
}) {
  return (
    <section className="bg-[#2c382f] py-12 lg:py-16">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-7 lg:px-12">
        <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#aab5a4]">{eyebrow}</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>
            <p className="mt-2 max-w-2xl text-sm text-[#c7cec1]">{subtitle}</p>
          </div>
          <Link to={link} className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-[#c3d0b8] hover:text-white">{linkLabel} <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
          {products.map((product) => <PlantCard key={product.id} plant={product} />)}
        </div>
      </div>
    </section>
  );
}

function TrustPoint({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className="rounded-2xl border border-[#465548] bg-[#29372d] p-5">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#405344] text-[#d7e2cf]">{icon}</span>
      <h3 className="mt-4 text-base font-semibold">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-[#b9c4b4]">{text}</p>
    </div>
  );
}
