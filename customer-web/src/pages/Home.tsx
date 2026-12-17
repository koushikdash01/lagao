import { useEffect, useState } from "react";
import {
  ArrowRight, Leaf, Sprout, ShieldCheck, PackageCheck, BookOpen,
  ChevronLeft, ChevronRight,
} from "lucide-react";
import { Link } from "react-router-dom";
import { PlantCard } from "../components/ui";
import { type Plant } from "../data/catalog";
import { useStore } from "../lib/store";

const heroSlides = [
  {
    name: "Plants",
    kind: "plant",
    eyebrow: "Bring your space to life",
    title: "A little more green. A lot more life.",
    detail: "Find plants for your home, balcony and garden.",
    image: "https://images.unsplash.com/photo-1497250681960-ef046c08a56e?q=90&w=2200&auto=format&fit=crop",
  },
  {
    name: "Seeds",
    kind: "seed",
    eyebrow: "Start something of your own",
    title: "Every garden begins somewhere.",
    detail: "Start small, sow a seed and see where it takes you.",
    image: "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?q=90&w=2200&auto=format&fit=crop",
  },
  {
    name: "Compost",
    kind: "compost",
    eyebrow: "Feed the soil",
    title: "Better soil. Healthier growing.",
    detail: "Give your plants the care that begins beneath the surface.",
    image: "https://images.unsplash.com/photo-1589923188900-85dae523342b?q=90&w=2200&auto=format&fit=crop",
  },
];

const seasonalDemoProducts: Plant[] = [
  { id: "demo-spinach-seeds", sku: "DEMO-SEASON-01", name: "Spinach Seeds", category: "Vegetable Seeds", productKind: "seed", price: 35, rating: 4.8, stock: 30, type: "Outdoor", sunlight: "Full sun", unitLabel: "1 packet", image: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?q=80&w=900&auto=format&fit=crop", description: "A quick-growing leafy green suited to the cool-season kitchen garden." },
  { id: "demo-coriander-seeds", sku: "DEMO-SEASON-02", name: "Coriander Seeds", category: "Herb Seeds", productKind: "seed", price: 30, rating: 4.7, stock: 30, type: "Outdoor", sunlight: "Full sun", unitLabel: "1 packet", image: "https://images.unsplash.com/photo-1515586000433-45406d8e6662?q=80&w=900&auto=format&fit=crop", description: "Grow fresh coriander leaves in a pot or a small garden bed." },
  { id: "demo-marigold-plant", sku: "DEMO-SEASON-03", name: "Marigold Plant", category: "Flowering Plants", productKind: "plant", price: 49, rating: 4.8, stock: 20, type: "Outdoor", sunlight: "Full sun", unitLabel: "1 plant", image: "https://images.unsplash.com/photo-1508610048659-a06b669e3321?q=80&w=900&auto=format&fit=crop", description: "A cheerful flowering plant for sunny balconies and winter gardens." },
  { id: "demo-vermicompost", sku: "DEMO-SEASON-04", name: "Vermicompost", category: "Compost", productKind: "compost", price: 49, rating: 4.9, stock: 25, type: "Outdoor", sunlight: "Not applicable", unitLabel: "1 kg", image: "https://images.unsplash.com/photo-1589923188900-85dae523342b?q=80&w=900&auto=format&fit=crop", description: "A nutrient-rich soil amendment for pots, beds and kitchen gardens." },
];

const beginnerDemoProducts: Plant[] = [
  { id: "demo-snake-plant", sku: "DEMO-BEGINNER-01", name: "Snake Plant", category: "Indoor Plants", productKind: "plant", price: 199, rating: 4.8, stock: 20, type: "Indoor", sunlight: "Low to bright indirect", unitLabel: "1 plant", image: "https://images.unsplash.com/photo-1593482892290-f54927ae2b7f?q=80&w=900&auto=format&fit=crop", description: "A hardy indoor plant that tolerates low light and occasional missed watering." },
  { id: "demo-chilli-seeds", sku: "DEMO-BEGINNER-02", name: "Green Chilli Seeds", category: "Vegetable Seeds", productKind: "seed", price: 25, rating: 4.7, stock: 30, type: "Outdoor", sunlight: "Full sun", unitLabel: "1 packet", image: "https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?q=80&w=900&auto=format&fit=crop", description: "An easy kitchen-garden crop for a sunny pot or grow bag." },
  { id: "demo-mint-plant", sku: "DEMO-BEGINNER-03", name: "Mint Plant", category: "Herb Plants", productKind: "plant", price: 49, rating: 4.8, stock: 20, type: "Outdoor", sunlight: "Morning sun / partial shade", unitLabel: "1 plant", image: "https://images.unsplash.com/photo-1628556270448-4d4e4148e1b1?q=80&w=900&auto=format&fit=crop", description: "A forgiving herb that grows well in a container with regular watering." },
  { id: "demo-aloe-vera", sku: "DEMO-BEGINNER-04", name: "Aloe Vera", category: "Succulents", productKind: "plant", price: 79, rating: 4.8, stock: 20, type: "Outdoor", sunlight: "Bright indirect to full sun", unitLabel: "1 plant", image: "https://images.unsplash.com/photo-1509423350716-97f9360b4e09?q=80&w=900&auto=format&fit=crop", description: "A low-maintenance succulent that prefers bright light and infrequent watering." },
];

const fillWithDemo = (live: Plant[], demo: Plant[]) => [
  ...live.slice(0, 4),
  ...demo.slice(0, Math.max(0, 4 - live.length)),
];

const winterKeywords = [
  "pea", "coriander", "dhaniya", "spinach", "palak", "radish", "mooli", "carrot",
  "beetroot", "cabbage", "cauliflower", "tomato", "fenugreek", "methi", "mustard",
  "marigold", "petunia", "calendula", "chrysanthemum", "lettuce", "broccoli",
];

const beginnerKeywords = [
  "chilli", "chili", "snake plant", "basil", "tulsi", "mint", "pudina",
  "aloe", "money plant", "pothos", "spinach", "radish", "coriander",
];

const getKind = (product: { productKind?: string }) => (product.productKind || "plant").toLowerCase();
const matchesName = (product: { name: string }, terms: string[]) => {
  const name = ` ${product.name.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()} `;
  return terms.some((term) => name.includes(` ${term} `));
};

export function Home() {
  const { plants } = useStore();
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % heroSlides.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, []);

  const showSlide = (index: number) => {
    setActiveSlide((index + heroSlides.length) % heroSlides.length);
  };

  const seasonalPlantsAndSeeds = plants.filter(
    (product) => ["plant", "seed"].includes(getKind(product)) && matchesName(product, winterKeywords),
  );
  const seasonalCompost = plants.filter((product) => getKind(product) === "compost");
  const seasonalPicks = fillWithDemo([...seasonalPlantsAndSeeds, ...seasonalCompost], seasonalDemoProducts);

  const beginnerPicks = fillWithDemo(plants.filter((product) => ["plant", "seed"].includes(getKind(product)) && matchesName(product, beginnerKeywords)), beginnerDemoProducts);

  return (
    <main className="bg-[#263229] text-[#f0eee3]">
      {/* 1. Rotating category hero */}
      <section id="shop" aria-label="Shop plants, seeds and compost" className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 sm:pt-7 lg:px-8 lg:pt-8">
        <div className="relative isolate h-[360px] overflow-hidden rounded-[1.5rem] bg-[#17251b] shadow-[0_18px_50px_rgba(0,0,0,0.18)] sm:h-[410px] sm:rounded-[2rem] lg:h-[450px]">
        {heroSlides.map((slide, index) => (
          <div
            key={slide.kind}
            aria-hidden={activeSlide !== index}
            className={`absolute inset-0 transition-opacity duration-1000 ${activeSlide === index ? "z-0 opacity-100" : "pointer-events-none z-[-1] opacity-0"}`}
          >
            <img src={slide.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#101b14]/85 via-[#101b14]/50 to-[#101b14]/15" />
          </div>
        ))}
        <div className="relative z-10 flex h-full items-center px-6 pb-12 sm:px-10 lg:px-14">
          <div className="max-w-[620px] text-white">
            <p className="mb-4 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#d5dfca] sm:text-xs">
              <Sprout className="h-4 w-4" /> {heroSlides[activeSlide].eyebrow}
            </p>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-white/75 sm:text-sm">Lagao · {heroSlides[activeSlide].name}</p>
            <h1 className="max-w-[600px] text-[2.15rem] font-semibold leading-[1.04] tracking-[-0.045em] sm:text-5xl lg:text-[3.4rem]">
              {heroSlides[activeSlide].title}
            </h1>
            <p className="mt-4 max-w-md text-sm leading-6 text-white/85 sm:mt-5 sm:text-base sm:leading-7">{heroSlides[activeSlide].detail}</p>
            <Link
              to={`/catalog?kind=${heroSlides[activeSlide].kind}`}
              className="mt-5 inline-flex items-center gap-2.5 rounded-full bg-[#f6f5f1] px-5 py-3 text-sm font-bold text-[#29372d] transition hover:bg-white sm:mt-6 sm:px-6"
            >
              Shop {heroSlides[activeSlide].name} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="absolute bottom-4 left-5 right-5 z-20 flex items-center justify-between sm:bottom-5 sm:left-8 sm:right-8 lg:left-10 lg:right-10">
          <div className="flex items-center gap-2" aria-label="Choose hero category">
            {heroSlides.map((slide, index) => (
              <button
                key={slide.kind}
                type="button"
                aria-label={`Show ${slide.name}`}
                aria-current={activeSlide === index ? "true" : undefined}
                onClick={() => showSlide(index)}
                className={`h-1.5 rounded-full transition-all ${activeSlide === index ? "w-12 bg-white" : "w-6 bg-white/45 hover:bg-white/75"}`}
              />
            ))}
            <span className="ml-3 text-xs font-medium tracking-[0.16em] text-white/75">0{activeSlide + 1} / 03</span>
          </div>
          <div className="flex gap-2">
            <button type="button" aria-label="Previous category" onClick={() => showSlide(activeSlide - 1)} className="grid h-11 w-11 place-items-center rounded-full border border-white/50 text-white transition hover:bg-white hover:text-[#263229]"><ChevronLeft className="h-5 w-5" /></button>
            <button type="button" aria-label="Next category" onClick={() => showSlide(activeSlide + 1)} className="grid h-11 w-11 place-items-center rounded-full border border-white/50 text-white transition hover:bg-white hover:text-[#263229]"><ChevronRight className="h-5 w-5" /></button>
          </div>
        </div>
        </div>
      </section>

      {/* 2. Current-season selection */}
      <ProductSection
        eyebrow="For this season · West Bengal"
        title="In season, right now."
        subtitle="Winter-friendly plants and seeds, alongside compost for preparing and feeding your soil."
        products={seasonalPicks}
        link="/catalog"
        linkLabel="Browse the collection"
        emptyMessage="Seasonal products are being added to the catalogue. Check back as the winter collection takes shape."
      />

      {/* 3. Beginner-friendly selection */}
      <ProductSection
        eyebrow="Easy does it"
        title="Easy for beginners."
        subtitle="Approachable plants and seeds for your first windowsill, balcony or garden bed."
        products={beginnerPicks}
        link="/catalog"
        linkLabel="Browse beginner-friendly picks"
        emptyMessage="Beginner-friendly picks will appear here as these products are added to the catalogue."
      />

      {/* 4. Browse the full collection by category */}
      <section className="mx-auto max-w-[1440px] px-5 py-14 sm:px-8 lg:px-12 lg:py-20">
        <div className="mb-8 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#aab5a4]">Explore the catalogue</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Shop by category.</h2>
          <p className="mt-3 text-sm leading-6 text-[#c7cec1]">Go straight to the collection you're looking for.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {heroSlides.map((category) => (
            <Link key={category.kind} to={`/catalog?kind=${category.kind}`} className="group flex items-center justify-between rounded-2xl border border-[#4a594c] bg-[#2c382f] p-6 transition hover:border-[#9cac91] hover:bg-[#344237]">
              <div>
                <h3 className="text-2xl font-semibold">{category.name}</h3>
                <p className="mt-1 text-sm text-[#c7cec1]">{category.detail}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#d5dfca]">Browse {category.name} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
              </div>
              <span className="ml-4 grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#405344] text-[#e0e8d8]"><Leaf className="h-5 w-5" /></span>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. From our garden */}
      <section className="border-y border-[#435144] bg-[#202d24] py-14 lg:py-20">
        <div className="mx-auto grid max-w-[1440px] gap-8 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:px-12">
          <div className="flex min-h-[300px] flex-col justify-between rounded-[1.5rem] border border-dashed border-[#687665] bg-[#29372d] p-7 sm:p-9">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#c2cfb8]"><Leaf className="h-4 w-4" /> From our garden</div>
            <div>
              <p className="text-sm leading-6 text-[#c7cec1]">Garden photographs and growing updates will live here — the plants we're raising, the work behind the nursery and what each season brings.</p>
              <p className="mt-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#aab5a4]">Real garden updates · Bankura, West Bengal</p>
            </div>
          </div>
          <div className="max-w-2xl lg:pl-8">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#aab5a4]">A nursery with roots</p>
            <h2 className="mt-3 text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">A small garden, growing into something bigger.</h2>
            <p className="mt-5 text-base leading-7 text-[#c7cec1]">Lagao is built around the everyday work of growing things. We'll share what we're planting, what we're learning and the small changes happening in our garden — alongside a useful, honest catalogue for yours.</p>
            <p className="mt-5 text-sm font-semibold text-[#d5dfca]">From our garden to yours.</p>
            <Link to="/about" className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-[#c3d0b8] hover:text-white">A little more about Lagao <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </div>
      </section>

      {/* 6. Why Lagao */}
      <section className="py-14 lg:py-20">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="mb-8 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#aab5a4]">Why Lagao</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Good growing starts with honest choices.</h2>
            <p className="mt-3 text-sm leading-6 text-[#c7cec1]">Know what you're buying, where it comes from and what it needs to grow.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <TrustPoint icon={<ShieldCheck className="h-5 w-5" />} title="Clear product details" text="Straightforward descriptions, prices and useful growing information." />
            <TrustPoint icon={<Leaf className="h-5 w-5" />} title="Honest sourcing" text="We distinguish what comes from our garden from what we source." />
            <TrustPoint icon={<BookOpen className="h-5 w-5" />} title="Practical guidance" text="Useful information to help you care for what you bring home." />
            <TrustPoint icon={<PackageCheck className="h-5 w-5" />} title="Clear delivery" text="Delivery details should be clear before you place an order." />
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
  emptyMessage,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  products: Plant[];
  link: string;
  linkLabel: string;
  emptyMessage: string;
}) {
  return (
    <section className="bg-[#2c382f] py-12 lg:py-16">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#aab5a4]">{eyebrow}</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>
            <p className="mt-2 max-w-2xl text-sm text-[#c7cec1]">{subtitle}</p>
          </div>
          <Link to={link} className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-[#c3d0b8] hover:text-white">{linkLabel} <ArrowRight className="h-4 w-4" /></Link>
        </div>
        {products.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
            {products.map((product) => (
              <div key={product.id} className="relative">
                <PlantCard plant={product} />
                {product.sku?.startsWith("DEMO-") && <span className="pointer-events-none absolute right-3 top-3 z-10 rounded-full bg-[#f6f5f1]/95 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.12em] text-[#29372d] shadow">Demo</span>}
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#526153] bg-[#263229]/60 px-5 py-7 text-sm text-[#c7cec1]">
            {emptyMessage}
            <Link to="/catalog" className="ml-2 inline-flex items-center gap-1 font-semibold text-[#d6e0cd] hover:text-white">Browse the catalogue <ArrowRight className="h-3.5 w-3.5" /></Link>
          </div>
        )}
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
