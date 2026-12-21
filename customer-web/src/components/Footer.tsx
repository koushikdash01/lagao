import { Link } from "react-router-dom";
import { Heart, Leaf, PackageCheck, ShieldCheck, Truck } from "lucide-react";

export function Footer() {
  const policies = [
    { label: "Shipping Policy", path: "/pages/shipping-policy" },
    { label: "Return Policy", path: "/pages/return-policy" },
    { label: "Privacy Policy", path: "/pages/privacy-policy" },
    { label: "Terms and Conditions", path: "/pages/terms-and-conditions" },
    { label: "Contact Us", path: "/contact" },
    { label: "About Us", path: "/about" },
    { label: "FAQs", path: "/faqs" }
  ];

  return (
    <footer className="relative mt-20 border-t border-leaf-800/40 bg-gradient-to-b from-[#112a19] via-[#0d2214] to-[#07130b] text-white">
      {/* Top Value Badges (Mobile & Desktop) */}
      <div className="border-b border-white/10 bg-black/20">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-3.5 sm:gap-4 md:grid-cols-4">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-leaf-500/20 text-leaf-300 ring-1 ring-leaf-400/30">
                <Truck className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold text-white">Express Delivery</p>
                <p className="text-[10px] sm:text-[11px] text-white/60 truncate">Free over ₹999</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/30">
                <Leaf className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold text-white">Fresh Nursery Plants</p>
                <p className="text-[10px] sm:text-[11px] text-white/60 truncate">100% Healthy Guarantee</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-teal-500/20 text-teal-300 ring-1 ring-teal-400/30">
                <PackageCheck className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold text-white">Secure Packaging</p>
                <p className="text-[10px] sm:text-[11px] text-white/60 truncate">Damage-proof transit</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300 ring-1 ring-amber-400/30">
                <ShieldCheck className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold text-white">Secure Payments</p>
                <p className="text-[10px] sm:text-[11px] text-white/60 truncate">UPI, Cards & COD</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {/* Essential Policy Links */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-white/10 pt-6 text-xs text-white/70">
          {policies.map((item) => (
            <Link
              key={item.label}
              to={item.path}
              className="hover:text-white hover:underline transition"
            >
              {item.label}
            </Link>
          ))}
        </div>

        {/* Bottom Copyright Row */}
        <div className="mt-5 flex flex-col items-center justify-between gap-2 border-t border-white/5 pt-5 text-center text-[11px] sm:text-xs text-white/50 sm:flex-row sm:text-left">
          <p>© {new Date().getFullYear()} Lagao.shop · All rights reserved.</p>
          <p className="flex items-center justify-center gap-1 text-white/70">
            Handcrafted with <Heart className="h-3.5 w-3.5 fill-red-500 text-red-500 inline" /> for green living in India 🇮🇳
          </p>
        </div>
      </div>
    </footer>
  );
}
