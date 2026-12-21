import { Heart, Search, ShoppingBag, User, X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, Outlet, useLocation, useNavigate, useNavigationType } from "react-router-dom";
import { categories } from "../data/catalog";
import { getCatalogSearchProducts } from "../pages/Catalog";
import { useStore } from "../lib/store";
import { FloatingCheckoutBar } from "./FloatingCheckoutBar";
import { Footer } from "./Footer";

export function Layout() {

  const [searchQuery, setSearchQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRefs = useRef<Array<HTMLDivElement | null>>([]);
  const navigate = useNavigate();
  const location = useLocation();
  const { cartCount, wishlist, plants } = useStore();

  // Save scroll per history entry: PUSH starts at the top, POP restores the prior entry.
  const navigationType = useNavigationType();
  const scrollPositions = useRef<Record<string, number>>({});
  const activeLocationKey = useRef(location.key);

  useLayoutEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    const saveScrollPosition = () => {
      const position = window.scrollY;
      scrollPositions.current[activeLocationKey.current] = position;
      try {
        sessionStorage.setItem(`lagao:scroll-entry:${activeLocationKey.current}`, String(position));
      } catch {
        // In-memory restoration remains available if storage is unavailable.
      }
    };
    // Save before every in-app interaction, including links and controls that
    // navigate through navigate() rather than a normal anchor.
    const saveBeforeNavigation = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      saveScrollPosition();
    };
    window.addEventListener("scroll", saveScrollPosition, { passive: true });
    document.addEventListener("click", saveBeforeNavigation, true);

    return () => {
      window.removeEventListener("scroll", saveScrollPosition);
      document.removeEventListener("click", saveBeforeNavigation, true);
    };
  }, []);

  useLayoutEffect(() => {
    // Preserve the outgoing history entry, then restore the destination entry.
    scrollPositions.current[activeLocationKey.current] = window.scrollY;
    activeLocationKey.current = location.key;
    let persistedScroll: string | null = null;
    if (navigationType === "POP") {
      try {
        persistedScroll = sessionStorage.getItem(`lagao:scroll-entry:${location.key}`);
      } catch {
        persistedScroll = null;
      }
    }
    const nextScrollY = navigationType === "POP"
      ? (persistedScroll !== null
          ? Math.max(0, Number(persistedScroll) || 0)
          : scrollPositions.current[location.key] ?? 0)
      : 0;

    if (navigationType !== "POP" || nextScrollY === 0) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      return;
    }

    // The catalogue may still be loading when POP occurs. Retry after layout
    // and observe document growth so the saved position is not clamped early.
    let frame = 0;
    let attempts = 0;
    let finished = false;
    const restore = () => {
      if (finished) return;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      if (maxScroll >= nextScrollY || attempts >= 60) {
        window.scrollTo({ top: Math.min(nextScrollY, maxScroll), left: 0, behavior: "instant" });
        if (maxScroll >= nextScrollY || attempts >= 60) {
          finished = true;
          observer.disconnect();
        }
      } else {
        attempts += 1;
        frame = window.requestAnimationFrame(restore);
      }
    };
    const observer = new ResizeObserver(() => {
      if (!finished) restore();
    });
    observer.observe(document.documentElement);
    observer.observe(document.body);
    frame = window.requestAnimationFrame(restore);

    return () => {
      finished = true;
      window.cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [location.key, navigationType]);


  useEffect(() => {
    document.documentElement.classList.remove("dark");
    localStorage.removeItem("theme");
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!searchRefs.current.some((element) => element?.contains(event.target as Node))) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (searchQuery.trim()) {
      setShowSuggestions(false);
      navigate(`/catalog?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handlePlantClick = (id: string) => {
    setShowSuggestions(false);
    navigate(`/plants/${id}`);
  };

  const handleCategoryClick = (categoryName: string) => {
    setShowSuggestions(false);
    navigate(`/catalog?category=${encodeURIComponent(categoryName)}`);
  };

  const queryLower = searchQuery.trim().toLowerCase();

  const matchingCategories = queryLower
    ? categories.filter((cat) => cat.toLowerCase().includes(queryLower))
    : [];

  const matchingPlants = queryLower
    ? getCatalogSearchProducts(plants)
        .filter((p) => {
          return (
            p.name.toLowerCase().includes(queryLower) ||
            p.category.toLowerCase().includes(queryLower) ||
            p.type.toLowerCase().includes(queryLower) ||
            (p.description && p.description.toLowerCase().includes(queryLower))
          );
        })
        .slice(0, 5)
    : [];

  const hasSuggestions = showSuggestions && (matchingCategories.length > 0 || matchingPlants.length > 0);

  return (
    <div className="min-h-screen bg-[#1b2820] text-[#e9e7d9]">
      <header className="sticky top-0 z-40 border-b border-[#d8d5c8] bg-[#F6F5F1] text-[#29372d] shadow-[0_2px_16px_rgba(25,38,28,0.06)] backdrop-blur">
        <div className="mx-auto grid h-16 max-w-7xl grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 sm:h-20 sm:px-6 lg:px-8">
          <Link to="/" className="flex h-12 w-28 shrink-0 items-center sm:h-14 sm:w-32">
            <img src="/logo.png" alt="Lagao.shop" className="h-12 w-auto object-contain sm:h-14" />
          </Link>
          {/* Desktop Search Bar */}
          <div ref={(element) => { searchRefs.current[0] = element; }} className="relative mx-auto hidden w-full max-w-2xl items-center md:flex">
              <form onSubmit={handleSearchSubmit} className="flex w-full items-center gap-3 rounded-full border border-[#c9d0c5] bg-white px-5 py-3 text-[#29372d] shadow-md transition-all focus-within:border-[#71866f] focus-within:ring-2 focus-within:ring-[#71866f]/25">
                <Search className="h-5 w-5 text-[#536452]" />
                <input
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowSuggestions(true);
                  }}
                  onFocus={() => setShowSuggestions(true)}
                  onKeyDown={(e) => { if (e.key === "Escape") setShowSuggestions(false); }}
                  className="w-full bg-transparent text-base outline-none placeholder:text-[#788176]"
                  placeholder="Search plants, categories..."
                />
                {searchQuery && (
                  <button type="button" onClick={() => { setSearchQuery(""); setShowSuggestions(false); }} className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
                    <X className="h-4 w-4" />
                  </button>
                )}
              </form>

              {/* Desktop Autocomplete dropdown */}
              {hasSuggestions && (
                <div className="absolute left-0 right-0 top-full mt-2 overflow-hidden rounded-2xl border border-black/5 bg-[#fffefa] py-2 text-[#29372d] shadow-xl backdrop-blur-lg">
                  {matchingCategories.length > 0 && (
                    <div className="border-b border-black/5 px-3 py-2 dark:border-white/5">
                      <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">Categories</p>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {matchingCategories.map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              handleCategoryClick(cat);
                            }}
                            className="rounded-full bg-leaf-50 px-2.5 py-1 text-xs font-semibold text-leaf-800 hover:bg-leaf-100 dark:bg-white/10 dark:text-leaf-300 dark:hover:bg-white/20"
                          >
                            🌿 {cat}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {matchingPlants.map((plant) => (
                    <button
                      key={plant.id}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handlePlantClick(plant.id);
                      }}
                      className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-leaf-50 dark:hover:bg-white/10"
                    >
                      <img src={plant.image} alt={plant.name} className="h-10 w-10 rounded-lg object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{plant.name}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{plant.category} · ₹{plant.discountPrice ?? plant.price}</p>
                      </div>
                    </button>
                  ))}
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSearchSubmit();
                    }}
                    className="w-full border-t border-black/5 px-4 py-2.5 text-left text-xs font-bold text-leaf-600 hover:bg-leaf-50 dark:border-white/10 dark:text-leaf-400 dark:hover:bg-white/10"
                  >
                    View all results for "{searchQuery}" →
                  </button>
                </div>
              )}
          </div>
          <div className="flex shrink-0 items-center justify-end gap-2 sm:gap-3">
          <Link to="/wishlist" aria-label="Wishlist" className="relative rounded-full bg-[#e3e9df] p-2 text-[#344437] shadow-sm">
            <Heart className="h-5 w-5" />
            {wishlist.length ? <Badge value={wishlist.length} /> : null}
          </Link>
          <Link to="/cart" aria-label="Cart" className="relative rounded-full bg-[#e3e9df] p-2 text-[#344437] shadow-sm">
            <ShoppingBag className="h-5 w-5" />
            {cartCount ? <Badge value={cartCount} /> : null}
          </Link>
          <Link to="/profile" aria-label="Account" className="rounded-full bg-white p-2 shadow-sm dark:bg-white/10">
            <User className="h-5 w-5" />
          </Link>
          </div>
        </div>

        {/* Mobile Search Bar Row */}
        <div ref={(element) => { searchRefs.current[1] = element; }} className="border-t border-black/5 px-4 pb-3 pt-2 dark:border-white/10 md:hidden">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center rounded-xl border border-[#c9d0c5] bg-white px-4 py-3 text-[#29372d] shadow-md transition-all focus-within:border-[#71866f] focus-within:ring-2 focus-within:ring-[#71866f]/25">
              <Search className="mr-3 h-5 w-5 shrink-0 text-[#536452]" />
              <input
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                onKeyDown={(e) => { if (e.key === "Escape") setShowSuggestions(false); }}
                className="w-full bg-transparent text-base outline-none placeholder:text-[#788176]"
                placeholder="Search plants, categories..."
              />
              {searchQuery && (
                <button type="button" onClick={() => { setSearchQuery(""); setShowSuggestions(false); }} className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-white">
                  <X className="h-4 w-4" />
                </button>
              )}
            </form>

            {/* Mobile Autocomplete Dropdown */}
            {hasSuggestions && (
              <div className="mt-2 overflow-hidden rounded-2xl border border-black/5 bg-[#fffefa] text-[#29372d] shadow-xl backdrop-blur-lg">
                {matchingCategories.length > 0 && (
                  <div className="border-b border-black/5 px-3 py-2 dark:border-white/5">
                    <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">Categories</p>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {matchingCategories.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            handleCategoryClick(cat);
                          }}
                          className="rounded-full bg-leaf-50 px-2.5 py-1 text-xs font-semibold text-leaf-800 hover:bg-leaf-100 dark:bg-white/10 dark:text-leaf-300 dark:hover:bg-white/20"
                        >
                          🌿 {cat}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {matchingPlants.map((plant) => (
                  <button
                    key={plant.id}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handlePlantClick(plant.id);
                    }}
                    className="flex w-full items-center gap-3 border-b border-black/5 px-3.5 py-2.5 text-left last:border-0 hover:bg-leaf-50 dark:border-white/5 dark:hover:bg-white/10"
                  >
                    <img src={plant.image} alt={plant.name} className="h-10 w-10 rounded-lg object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{plant.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{plant.category} · ₹{plant.discountPrice ?? plant.price}</p>
                    </div>
                  </button>
                ))}
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleSearchSubmit();
                  }}
                  className="w-full bg-leaf-50/50 px-4 py-2.5 text-center text-xs font-bold text-leaf-700 hover:bg-leaf-50 dark:bg-white/5 dark:text-leaf-300 dark:hover:bg-white/10"
                >
                  View all results for "{searchQuery}" →
                </button>
              </div>
            )}
        </div>
      </header>

      <div className={cartCount > 0 ? "pb-24 sm:pb-28" : ""}>
        <Outlet />
      </div>

      <FloatingCheckoutBar />

      <div className={location.pathname.startsWith("/profile") ? "hidden lg:block" : ""}>
        <Footer />
      </div>
    </div>
  );
}

function Badge({ value }: { value: number }) {
  return <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-clay px-1 text-xs font-bold text-white">{value}</span>;
}
