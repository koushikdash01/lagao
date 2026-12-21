import { ArrowLeft, Check, Heart, Minus, Package, Plus, ShieldCheck, ShoppingBag, Sprout, Sun, Truck } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { PlantCard } from "../components/ui";
import { type Plant } from "../data/catalog";
import { getCatalogSearchProducts } from "./Catalog";
import { useStore } from "../lib/store";

export function PlantDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const goBackToCollection = () => {
    if (location.key !== "default") navigate(-1);
    else navigate("/catalog");
  };
  const { plants, productsReady, cart, addToCart, removeFromCart, updateQuantity, toggleWishlist, wishlist } = useStore();
  const products = useMemo(() => getCatalogSearchProducts(plants), [plants]);
  const product = products.find((item) => String(item.id) === id);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState("");

  useEffect(() => {
    setQuantity(1);
    setActiveImage(product?.image || "");
  }, [id, product?.image]);

  const cartItem = product ? cart.find((item) => item.id === product.id) : undefined;
  const wished = product ? wishlist.some((item) => item.id === product.id) : false;
  const productKind = (product?.productKind || "plant").toLowerCase();
  const isPlant = productKind === "plant";
  const isSeed = productKind === "seed";
  const isCompost = productKind === "compost";
  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return products
      .filter((item) => item.id !== product.id && (item.productKind || "plant").toLowerCase() === productKind)
      .sort((a, b) => Number(b.category === product.category) - Number(a.category === product.category))
      .slice(0, 4);
  }, [products, product, productKind]);

  if (!product && !productsReady) {
    return (
      <main className="grid min-h-[65vh] place-items-center bg-[#263229] px-5 text-[#f0eee3]">
        <div className="text-center">
          <Sprout className="mx-auto h-9 w-9 animate-pulse text-[#b7c6ad]" />
          <p className="mt-4 text-sm text-[#c7cec1]">Loading product details…</p>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="min-h-[65vh] bg-[#263229] px-5 py-20 text-[#f0eee3]">
        <div className="mx-auto max-w-xl rounded-3xl border border-[#4a594c] bg-[#2c382f] px-7 py-12 text-center">
          <Sprout className="mx-auto h-10 w-10 text-[#b7c6ad]" />
          <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#aab5a4]">LAGAO · PRODUCT NOT FOUND</p>
          <h1 className="mt-3 text-3xl font-semibold">This product isn’t here.</h1>
          <p className="mt-3 text-sm leading-6 text-[#c7cec1]">The link may be outdated, or this product may no longer be listed.</p>
          <Link to="/catalog" className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#f0eee3] px-5 py-3 text-sm font-bold text-[#263229]">
            <ArrowLeft className="h-4 w-4" /> Browse the collection
          </Link>
        </div>
      </main>
    );
  }

  const price = product.discountPrice ?? product.price;
  const discountPercent = product.discountPrice
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;
  const available = product.stock > 0;
  const displayedQuantity = cartItem?.quantity ?? quantity;
  const galleryImages = [...new Set([product.image, ...(product.galleryImages || [])].filter(Boolean))];

  const decreaseQuantity = () => {
    if (cartItem) {
      if (cartItem.quantity <= 1) removeFromCart(product.id);
      else updateQuantity(product.id, cartItem.quantity - 1);
    } else {
      setQuantity((current) => Math.max(1, current - 1));
    }
  };

  const increaseQuantity = () => {
    if (!available) return;
    if (cartItem) updateQuantity(product.id, Math.min(product.stock, cartItem.quantity + 1));
    else setQuantity((current) => Math.min(product.stock, current + 1));
  };

  const handleAddToCart = () => {
    if (!available || cartItem) return;
    addToCart(product, Math.min(quantity, product.stock));
  };

  const handleBuyNow = () => {
    if (!available) return;
    if (!cartItem) addToCart(product, Math.min(quantity, product.stock));
    navigate("/checkout");
  };

  return (
    <main className="min-h-screen bg-[#263229] pb-20 text-[#f0eee3]">
      <div className="mx-auto max-w-[1440px] px-5 pt-7 sm:px-8 lg:px-12">
        <button type="button" onClick={goBackToCollection} className="inline-flex items-center gap-2 text-sm font-semibold text-[#c7cec1] transition hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Back to collection
        </button>

        <section className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(390px,0.92fr)] lg:gap-12">
          <div className="min-w-0">
            <div className="relative overflow-hidden rounded-[1.6rem] border border-[#4a594c] bg-[#202c23]">
              <img src={activeImage || product.image} alt={product.name} className="aspect-square w-full object-cover" />
              {discountPercent > 0 && (
                <span className="absolute left-4 top-4 rounded-full bg-[#f0eee3] px-3 py-1.5 text-[10px] font-extrabold tracking-wide text-[#263229]">
                  SAVE {discountPercent}%
                </span>
              )}
              <span className="absolute bottom-4 left-4 rounded-full border border-white/20 bg-[#17251b]/75 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white backdrop-blur">
                {isPlant ? "Live plant" : isSeed ? "Seeds" : isCompost ? "Growing essential" : productKind}
              </span>
            </div>

            {galleryImages.length > 1 && (
              <div className="mt-3 grid grid-cols-4 gap-3">
                {galleryImages.map((image, index) => (
                  <button key={image} type="button" onClick={() => setActiveImage(image)} className={`overflow-hidden rounded-xl border transition ${activeImage === image ? "border-[#d7e2cc] ring-2 ring-[#aab99e]/40" : "border-[#4a594c] opacity-75 hover:opacity-100"}`} aria-label={`View product image ${index + 1}`}>
                    <img src={image} alt={`${product.name} view ${index + 1}`} className="aspect-square w-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="flex items-start gap-3 rounded-2xl border border-[#435144] bg-[#2c382f] p-4">
                <Package className="mt-0.5 h-5 w-5 shrink-0 text-[#c2cdb9]" />
                <div>
                  <p className="text-sm font-semibold text-[#f0eee3]">Product details</p>
                  <p className="mt-1 text-xs leading-5 text-[#c7cec1]">{product.unitLabel || (isPlant ? "1 plant" : isSeed ? "1 packet" : "1 pack")}{product.sku ? ` · SKU ${product.sku}` : ""}</p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-2xl border border-[#435144] bg-[#2c382f] p-4">
                <Truck className="mt-0.5 h-5 w-5 shrink-0 text-[#c2cdb9]" />
                <div>
                  <p className="text-sm font-semibold text-[#f0eee3]">Delivery details</p>
                  <p className="mt-1 text-xs leading-5 text-[#c7cec1]">Enter your address at checkout to confirm delivery availability and charges.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#aab5a4]">{product.category}</p>
            <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-[-0.035em] text-white sm:text-4xl">{product.name}</h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-[#c7cec1]">{product.description}</p>

            <div className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-3xl font-semibold tabular-nums text-white">₹{price}</span>
              {product.discountPrice && <span className="text-base text-[#aab5a4] line-through">₹{product.price}</span>}
              {discountPercent > 0 && <span className="text-xs font-bold text-[#c7d8b8]">{discountPercent}% off</span>}
              <span className="w-full text-xs text-[#aab5a4]">{product.unitLabel ? `Price per ${product.unitLabel}` : "Inclusive of applicable product pricing"}</span>
            </div>

            <div className="mt-6 flex items-center gap-2 border-y border-[#435144] py-4">
              <span className={`h-2 w-2 rounded-full ${available ? "bg-[#a9c58f]" : "bg-[#d28c7c]"}`} />
              <span className={`text-sm font-semibold ${available ? "text-[#d4e2c9]" : "text-[#e0a99d]"}`}>{available ? product.stock <= 5 ? `Only ${product.stock} left` : "In stock" : "Currently unavailable"}</span>
            </div>

            {isPlant && (
              <div className="mt-6">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#aab5a4]">Growing conditions</p>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-[#435144] bg-[#2c382f] p-4">
                    <Sun className="h-4 w-4 text-[#d9c58e]" />
                    <p className="mt-2 text-[10px] uppercase tracking-wider text-[#aab5a4]">Light</p>
                    <p className="mt-1 text-sm font-semibold text-[#f0eee3]">{product.sunlight || "Not specified"}</p>
                  </div>
                  <div className="rounded-xl border border-[#435144] bg-[#2c382f] p-4">
                    <Sprout className="h-4 w-4 text-[#c2cdb9]" />
                    <p className="mt-2 text-[10px] uppercase tracking-wider text-[#aab5a4]">Placement</p>
                    <p className="mt-1 text-sm font-semibold text-[#f0eee3]">{product.type || "Not specified"}</p>
                  </div>
                </div>
              </div>
            )}

            {isSeed && (
              <div className="mt-6 rounded-xl border border-[#435144] bg-[#2c382f] p-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#aab5a4]">Seed pack</p>
                <p className="mt-2 text-sm font-semibold text-[#f0eee3]">{product.unitLabel || "1 packet"}</p>
                <p className="mt-1 text-xs leading-5 text-[#c7cec1]">Variety, seed count and sowing instructions will be shown here when provided in the product listing.</p>
              </div>
            )}

            {isCompost && (
              <div className="mt-6 rounded-xl border border-[#435144] bg-[#2c382f] p-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#aab5a4]">Pack information</p>
                <p className="mt-2 text-sm font-semibold text-[#f0eee3]">{product.unitLabel || "1 pack"}</p>
                <p className="mt-1 text-xs leading-5 text-[#c7cec1]">Composition and application instructions will be shown here when provided in the product listing.</p>
              </div>
            )}

            <div className="mt-7 rounded-2xl border border-[#526252] bg-[#202c23] p-4 sm:p-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-white">Quantity</p>
                  <p className="mt-1 text-xs text-[#aab5a4]">{available ? "Choose how many you need." : "This item cannot be ordered right now."}</p>
                </div>
                <div className="flex items-center gap-3 rounded-full border border-[#526252] bg-[#2c382f] p-1">
                  <button type="button" onClick={decreaseQuantity} disabled={!available || displayedQuantity <= 1} aria-label="Decrease quantity" className="grid h-8 w-8 place-items-center rounded-full text-white transition hover:bg-[#435144] disabled:cursor-not-allowed disabled:opacity-35"><Minus className="h-4 w-4" /></button>
                  <span className="min-w-5 text-center text-sm font-bold tabular-nums text-white">{displayedQuantity}</span>
                  <button type="button" onClick={increaseQuantity} disabled={!available || displayedQuantity >= product.stock} aria-label="Increase quantity" className="grid h-8 w-8 place-items-center rounded-full text-white transition hover:bg-[#435144] disabled:cursor-not-allowed disabled:opacity-35"><Plus className="h-4 w-4" /></button>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <button type="button" onClick={handleAddToCart} disabled={!available || !!cartItem} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#e7eadf] px-5 py-3 text-sm font-bold text-[#263229] transition hover:bg-white disabled:cursor-not-allowed disabled:bg-[#435144] disabled:text-[#c7cec1]">
                  {cartItem ? <><Check className="h-4 w-4" /> In your cart</> : <><ShoppingBag className="h-4 w-4" /> Add to cart</>}
                </button>
                <button type="button" onClick={handleBuyNow} disabled={!available} className="min-h-12 rounded-full border border-[#84937d] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#344438] disabled:cursor-not-allowed disabled:opacity-40">Buy now</button>
              </div>

              <button type="button" onClick={() => toggleWishlist(product)} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#c7cec1] transition hover:text-white">
                <Heart className={`h-4 w-4 ${wished ? "fill-current text-[#d99a8d]" : ""}`} />
                {wished ? "Saved to wishlist" : "Add to wishlist"}
              </button>
            </div>

            <div className="mt-4 flex items-center gap-2 text-xs leading-5 text-[#aab5a4]">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              Your cart is updated instantly. Delivery and payment details are handled at checkout.
            </div>
          </div>
        </section>

        <section className="mt-16 border-t border-[#435144] pt-10">
          <div className="max-w-3xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#aab5a4]">A little more about it</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white">Details that matter.</h2>
            <p className="mt-3 text-sm leading-7 text-[#c7cec1]">{product.description}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-full border border-[#526252] px-3 py-1.5 text-xs text-[#d5ddce]">{product.category}</span>
              <span className="rounded-full border border-[#526252] px-3 py-1.5 text-xs text-[#d5ddce]">{isPlant ? product.type : isSeed ? "Seeds" : isCompost ? "Compost" : productKind}</span>
              {product.unitLabel && <span className="rounded-full border border-[#526252] px-3 py-1.5 text-xs text-[#d5ddce]">{product.unitLabel}</span>}
            </div>
          </div>
        </section>

        {relatedProducts.length > 0 && (
          <section className="mt-16 border-t border-[#435144] pt-10">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#aab5a4]">Keep exploring</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white">You might also like.</h2>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {relatedProducts.map((item) => <PlantCard key={item.id} plant={item} />)}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
