import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { categories as defaultCategories, type Plant } from "../data/catalog";
import { apiRequest } from "./api";

export type SavedAddress = {
  id: string;
  type: string;
  name: string;
  phone: string;
  line: string;
  city: string;
  pin: string;
  latitude?: number;
  longitude?: number;
  isDefault?: boolean;
};

type CartItem = Plant & { quantity: number };
type StoreState = {
  plants: Plant[];
  productsReady: boolean;
  categories: string[];
  loadPlants: () => Promise<void>;
  loadCategories: () => Promise<void>;
  cart: CartItem[];
  wishlist: Plant[];
  addToCart: (plant: Plant, quantity?: number) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  toggleWishlist: (plant: Plant) => void;
  cartCount: number;
  cartTotal: number;
  clearCart: () => void;
  addresses: SavedAddress[];
  selectedAddressId: string | null;
  selectedAddress?: SavedAddress;
  addAddress: (addr: Omit<SavedAddress, "id">) => SavedAddress;
  updateAddress: (id: string, addr: Partial<SavedAddress>) => void;
  deleteAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  selectAddress: (id: string) => void;
};



const PLANTS_CACHE_KEY = "lagao_storefront_plants_v1";
const CATEGORIES_CACHE_KEY = "lagao_storefront_categories_v1";

function readCache<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const saved = localStorage.getItem(key);
    return saved ? (JSON.parse(saved) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeCache<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be unavailable or full; the live catalogue still works.
  }
}

const StoreContext = createContext<StoreState | null>(null);

const defaultAddresses: SavedAddress[] = [
  {
    id: "addr-home",
    type: "Home",
    name: "Koushik Dash",
    phone: "+91 98765 43210",
    line: "Flat 4B, Greenwood Heights, Salt Lake Sector V",
    city: "Kolkata",
    pin: "700091",
    latitude: 22.5726,
    longitude: 88.3639,
    isDefault: true
  },
  {
    id: "addr-work",
    type: "Work / Office",
    name: "Koushik Dash",
    phone: "+91 98765 43210",
    line: "Tech Park Tower 2, 8th Floor, New Town",
    city: "Kolkata",
    pin: "700156",
    latitude: 22.5855,
    longitude: 88.4688,
    isDefault: false
  }
];

export function StoreProvider({ children }: { children: ReactNode }) {
  const [plantsState, setPlantsState] = useState<Plant[]>(() => readCache<Plant[]>(PLANTS_CACHE_KEY, []));
  const [productsReady, setProductsReady] = useState(() => readCache<Plant[]>(PLANTS_CACHE_KEY, []).length > 0);
  const [categoriesState, setCategoriesState] = useState<string[]>(() =>
    readCache<string[]>(CATEGORIES_CACHE_KEY, defaultCategories)
  );
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<Plant[]>([]);
  const [addresses, setAddresses] = useState<SavedAddress[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("lagao_saved_addresses");
        if (saved) return JSON.parse(saved);
      } catch { /* Keep the in-memory address list when browser storage is unavailable. */ }
    }
    return defaultAddresses;
  });

  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(() => {
    return addresses.find(a => a.isDefault)?.id || addresses[0]?.id || null;
  });

  useEffect(() => {
    try {
      localStorage.setItem("lagao_saved_addresses", JSON.stringify(addresses));
    } catch { /* Browser storage is optional; the in-memory state remains usable. */ }
  }, [addresses]);

  const loadPlants = async () => {
    try {
      let records: any[] = [];
      try {
        const res = await apiRequest<{ data: any[] }>("/storefront/plants?limit=100");
        records = Array.isArray(res.data) ? res.data : [];
      } catch (primaryError) {
        console.error("Primary storefront product endpoint failed; trying homepage catalogue fallback", primaryError);
      }
      // The homepage endpoint is a separate, simpler database query. Use it as
      // a recovery path so a failure in the paginated catalogue query cannot
      // leave every storefront product rail empty.
      if (records.length === 0) {
        try {
          const fallback = await apiRequest<{ bestSellers?: any[]; featured?: any[] }>("/storefront/homepage");
          const fallbackRows = [
            ...(Array.isArray(fallback.bestSellers) ? fallback.bestSellers : []),
            ...(Array.isArray(fallback.featured) ? fallback.featured : [])
          ];
          records = Array.from(new Map(fallbackRows.map((row) => [String(row.id), row])).values());
        } catch (fallbackError) {
          console.error("Homepage product fallback also failed", fallbackError);
        }
      }
      const mapped: Plant[] = records
        .filter((p) => p?.id !== undefined && p?.id !== null && String(p.name || "").trim())
        .map((p) => ({
          id: String(p.id),
          name: String(p.name).trim(),
          category: p.category_name || "Other Greens",
          price: Number(p.price) || 0,
          discountPrice: p.discount_price ? Number(p.discount_price) : undefined,
          rating: Number(p.rating) || 0,
          stock: Math.max(0, Number(p.stock_quantity) || 0),
          type: p.type === "outdoor" ? "Outdoor" : "Indoor",
          sunlight: p.sunlight_requirement || "",
          image: p.image_url || "",
          description: p.description || "",
          categoryId: p.category_id,
          productKind: p.product_kind || "plant",
          sku: p.sku || undefined,
          unitLabel: p.unit_label || "piece",
          galleryImages: Array.isArray(p.gallery_images) ? p.gallery_images.filter((url: string) => url && url !== (p.image_url || "")) : [],
          isFeatured: !!p.is_featured,
          isSeasonal: !!p.is_seasonal,
          isBeginnerFriendly: !!p.is_beginner_friendly,
          isPublished: p.is_published !== false,
          sortOrder: Number(p.sort_order) || 0,
          groupName: p.group_name || ""
        }));
      // Replace the current catalogue only when the API returned usable rows.
      // If both endpoints fail, retain the last cached catalogue rather than
      // clearing the storefront.
      if (mapped.length > 0) {
        setPlantsState(mapped);
        writeCache(PLANTS_CACHE_KEY, mapped);
      }
      if (mapped.length > 0) {
        const currentById = new Map(mapped.map((product) => [product.id, product]));
        setCart((items) => items.flatMap((item) => {
          const current = currentById.get(item.id);
          if (!current || current.stock <= 0) return [];
          return [{ ...current, quantity: Math.min(item.quantity, current.stock) }];
        }));
        setWishlist((items) => items.flatMap((item) => {
          const current = currentById.get(item.id);
          return current ? [current] : [];
        }));
      }
    } catch (e) {
      // Keep the cached or local catalogue visible while the API is unavailable.
      console.error("Failed to refresh products from database", e);
    } finally {
      setProductsReady(true);
    }
  };

  const loadCategories = async () => {
    try {
      const res = await apiRequest<{ data: any[] }>("/storefront/categories");
      const mapped = (res.data || []).map((c) => c.name).filter(Boolean);
      if (mapped.length > 0) {
        setCategoriesState(mapped);
        writeCache(CATEGORIES_CACHE_KEY, mapped);
      }
    } catch (e) {
      // Keep cached or built-in categories available without blocking the page.
      console.error("Failed to refresh categories from database", e);
    }
  };

  useEffect(() => {
    loadPlants();
    loadCategories();
  }, []);

  const addAddress = (addrData: Omit<SavedAddress, "id">): SavedAddress => {
    const newAddr: SavedAddress = {
      id: `addr-${Date.now()}`,
      ...addrData,
      isDefault: addresses.length === 0 || !!addrData.isDefault
    };
    setAddresses(prev => {
      const updated = addrData.isDefault ? prev.map(a => ({ ...a, isDefault: false })) : prev;
      return [...updated, newAddr];
    });
    setSelectedAddressId(newAddr.id);
    return newAddr;
  };

  const updateAddress = (id: string, addrData: Partial<SavedAddress>) => {
    setAddresses(prev =>
      prev.map(a => {
        if (a.id === id) {
          return { ...a, ...addrData };
        }
        if (addrData.isDefault) {
          return { ...a, isDefault: false };
        }
        return a;
      })
    );
  };

  const deleteAddress = (id: string) => {
    setAddresses(prev => {
      const filtered = prev.filter(a => a.id !== id);
      if (selectedAddressId === id) {
        setSelectedAddressId(filtered[0]?.id || null);
      }
      return filtered;
    });
  };

  const setDefaultAddress = (id: string) => {
    setAddresses(prev =>
      prev.map(a => ({
        ...a,
        isDefault: a.id === id
      }))
    );
    setSelectedAddressId(id);
  };

  const selectAddress = (id: string) => {
    setSelectedAddressId(id);
  };

  const selectedAddress = useMemo(() => {
    return addresses.find(a => a.id === selectedAddressId) || addresses.find(a => a.isDefault) || addresses[0];
  }, [addresses, selectedAddressId]);

  const value = useMemo<StoreState>(() => ({
    plants: plantsState,
    productsReady,
    categories: categoriesState,
    loadPlants,
    loadCategories,
    cart,
    wishlist,
    addToCart: (plant, quantity = 1) => {
      setCart((items) => {
        const existing = items.find((item) => item.id === plant.id);
        if (existing) {
          return items.map((item) => item.id === plant.id ? { ...item, quantity: item.quantity + quantity } : item);
        }
        return [...items, { ...plant, quantity }];
      });
    },
    removeFromCart: (id) => setCart((items) => items.filter((item) => item.id !== id)),
    updateQuantity: (id, quantity) => setCart((items) => items.map((item) => item.id === id ? { ...item, quantity: Math.max(1, quantity) } : item)),
    toggleWishlist: (plant) => setWishlist((items) => items.some((item) => item.id === plant.id) ? items.filter((item) => item.id !== plant.id) : [...items, plant]),
    cartCount: cart.reduce((total, item) => total + item.quantity, 0),
    cartTotal: cart.reduce((total, item) => total + (item.discountPrice ?? item.price) * item.quantity, 0),
    clearCart: () => setCart([]),
    addresses,
    selectedAddressId,
    selectedAddress,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
    selectAddress
  }), [plantsState, productsReady, categoriesState, cart, wishlist, addresses, selectedAddressId, selectedAddress]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const value = useContext(StoreContext);
  if (!value) throw new Error("useStore must be used inside StoreProvider");
  return value;
}
