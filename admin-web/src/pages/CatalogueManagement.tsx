import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { apiRequest } from "../lib/api";

type Group = { id: string; name: string; description?: string; image_url?: string; status: string; sort_order: number; category_count?: number };
type Category = { id: string; name: string; description?: string; image_url?: string; group_id: string; group_name?: string; status: string; sort_order: number };
type Product = {
  id: string; name: string; product_kind: string; unit_label: string; category_id: string; category_name?: string;
  group_id?: string; description: string; price: number; discount_price?: number | null; stock_quantity: number;
  type: string; scientific_name?: string; sunlight_requirement?: string; watering_frequency?: string; pot_size?: string;
  image_url?: string; gallery_images?: string[]; is_featured: boolean; is_published: boolean;
  is_seasonal: boolean; is_beginner_friendly: boolean; sort_order: number;
};

const field = "w-full rounded-xl border border-[#d9dfd7] bg-white px-3.5 py-3 text-sm text-[#1d2b20] outline-none focus:border-[#537b55] focus:ring-2 focus:ring-[#537b55]/10 dark:border-white/15 dark:bg-[#0a170e] dark:text-white";
const primary = "rounded-xl bg-[#315b38] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#24472b] disabled:opacity-50";
const secondary = "rounded-xl border border-[#d9dfd7] px-3 py-2 text-sm font-semibold text-[#344438] hover:bg-[#f4f6f1] dark:border-white/15 dark:text-white dark:hover:bg-white/10";

const blankProduct = (categoryId = "", productKind = "plant") => ({
  name: "", productKind, unitLabel: productKind === "seed" ? "packet" : productKind === "compost" ? "pack" : "piece",
  categoryId, description: "", price: "", discountPrice: "", stockQuantity: "0", type: "indoor",
  scientificName: "", sunlightRequirement: "", wateringFrequency: "", potSize: "",
  imageUrl: "", galleryText: "", isPublished: true,
  isSeasonal: false, isBeginnerFriendly: false, sortOrder: "0",
});

export function CatalogueProductsPage() {
  const [params, setParams] = useSearchParams();
  const groupId = params.get("group");
  const categoryId = params.get("category");
  const unassigned = params.get("unassigned") === "1";
  const [groups, setGroups] = useState<Group[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modal, setModal] = useState<"group" | "category" | "product" | null>(null);
  const [editing, setEditing] = useState<any>(null);
  const [meta, setMeta] = useState({ name: "", description: "", imageUrl: "", status: "active", sortOrder: "0", groupId: "" });
  const [form, setForm] = useState<any>(blankProduct());
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true); setError("");
    try {
      const [g, c, p] = await Promise.all([
        apiRequest<{ data: Group[] }>("/categories/groups"),
        apiRequest<{ data: Category[] }>("/categories"),
        apiRequest<{ data: Product[] }>("/catalogue-products"),
      ]);
      setGroups(g.data || []); setCategories(c.data || []); setProducts(p.data || []);
    } catch (e: any) { setError(e.message || "Could not load the catalogue."); }
    finally { setLoading(false); }
  };
  useEffect(() => { void load(); }, []);

  const group = groups.find(x => x.id === groupId);
  const category = categories.find(x => x.id === categoryId);
  const visibleCategories = useMemo(() => categories.filter(c => c.group_id === groupId), [categories, groupId]);
  const visibleProducts = useMemo(() => unassigned ? products.filter(p => !p.category_id) : products.filter(p => p.category_id === categoryId), [products, categoryId, unassigned]);

  const openMeta = (kind: "group" | "category", item?: any) => {
    setEditing(item || null); setModal(kind);
    setMeta({ name: item?.name || "", description: item?.description || "", imageUrl: item?.image_url || "", status: item?.status || "active", sortOrder: String(item?.sort_order ?? 0), groupId: item?.group_id || groupId || "" });
  };

  const openProduct = (item?: Product) => {
    setEditing(item || null); setModal("product");
    const p = item ? {
      name: item.name, productKind: item.product_kind || group?.name.toLowerCase().replace(/s$/, "") || "plant",
      unitLabel: item.unit_label || "piece", categoryId: item.category_id, description: item.description || "",
      price: String(item.price), discountPrice: item.discount_price == null ? "" : String(item.discount_price),
      stockQuantity: String(item.stock_quantity), type: item.type || "indoor", scientificName: item.scientific_name || "",
      sunlightRequirement: item.sunlight_requirement || "", wateringFrequency: item.watering_frequency || "",
      potSize: item.pot_size || "", imageUrl: item.image_url || "",
      galleryText: (item.gallery_images || []).filter(url => url !== item.image_url).join("\n"),
      isPublished: item.is_published !== false, isSeasonal: !!item.is_seasonal,
      isBeginnerFriendly: !!item.is_beginner_friendly, sortOrder: String(item.sort_order ?? 0),
    } : blankProduct(categoryId || "", group?.name.toLowerCase().replace(/s$/, "") || "plant");
    setForm(p);
  };

  const save = async (event: FormEvent) => {
    event.preventDefault(); setSaving(true);
    try {
      if (modal === "group" || modal === "category") {
        const body = {
          name: meta.name.trim(), description: meta.description.trim() || null,
          imageUrl: meta.imageUrl.trim() || null, status: meta.status, sortOrder: Number(meta.sortOrder) || 0,
          ...(modal === "category" ? { groupId: meta.groupId || groupId } : {}),
        };
        const path = modal === "group" ? "/categories/groups" : "/categories";
        await apiRequest(editing ? path + "/" + editing.id : path, { method: editing ? "PUT" : "POST", body: JSON.stringify(body) });
      } else {
        const galleryImages = String(form.galleryText).split("\n").map((x: string) => x.trim()).filter(Boolean);
        const body = {
          ...form, name: form.name.trim(), categoryId: form.categoryId || categoryId,
          price: Number(form.price), discountPrice: form.discountPrice === "" ? null : Number(form.discountPrice),
          stockQuantity: Number(form.stockQuantity), sortOrder: Number(form.sortOrder) || 0,
          imageUrl: form.imageUrl.trim() || null, galleryImages,
        };
        await apiRequest(editing ? "/catalogue-products/" + editing.id : "/catalogue-products", { method: editing ? "PUT" : "POST", body: JSON.stringify(body) });
      }
      setModal(null); setEditing(null); await load();
    } catch (e: any) { alert(e.message || "Could not save changes."); }
    finally { setSaving(false); }
  };

  const [orderSaving, setOrderSaving] = useState(false);
  const [orderNotice, setOrderNotice] = useState("");

  const persistOrder = async (kind: "group" | "category" | "product", items: any[], draggedId: string, targetId: string) => {
    if (draggedId === targetId || orderSaving) return;
    const next = [...items];
    const from = next.findIndex(item => item.id === draggedId);
    const to = next.findIndex(item => item.id === targetId);
    if (from < 0 || to < 0) return;
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setOrderSaving(true); setOrderNotice("");
    const base = kind === "group" ? "/categories/groups/" : kind === "category" ? "/categories/" : "/catalogue-products/";
    try {
      await Promise.all(next.map((item, index) => {
        const sortOrder = (index + 1) * 10;
        const body = kind === "group"
          ? { name: item.name, description: item.description || null, imageUrl: item.image_url || null, status: item.status, sortOrder }
          : kind === "category"
            ? { name: item.name, description: item.description || null, imageUrl: item.image_url || null, status: item.status, groupId: item.group_id, sortOrder }
            : {
                name: item.name, scientificName: item.scientific_name || null, categoryId: item.category_id,
                description: item.description || " ", productKind: item.product_kind || "plant",
                unitLabel: item.unit_label || "piece", price: Number(item.price) || 0,
                discountPrice: item.discount_price == null ? null : Number(item.discount_price),
                stockQuantity: Number(item.stock_quantity) || 0, type: item.type === "outdoor" ? "outdoor" : "indoor",
                sunlightRequirement: item.sunlight_requirement || null, wateringFrequency: item.watering_frequency || null,
                potSize: item.pot_size || null, imageUrl: item.image_url || null,
                galleryImages: (item.gallery_images || []).filter((url: string) => url && url !== item.image_url),
                isPublished: item.is_published !== false, isSeasonal: !!item.is_seasonal,
                isBeginnerFriendly: !!item.is_beginner_friendly, sortOrder,
              };
        return apiRequest(base + item.id, { method: "PUT", body: JSON.stringify(body) });
      }));
      setOrderNotice("Display order saved. The storefront will use this order.");
      await load();
    } catch (e: any) { setOrderNotice(e.message || "Could not save the new order."); await load(); }
    finally { setOrderSaving(false); }
  };
  const remove = async (kind: "group" | "category" | "product", item: any) => {
    if (!window.confirm("Delete " + item.name + "?")) return;
    const path = kind === "group" ? "/categories/groups/" : kind === "category" ? "/categories/" : "/catalogue-products/";
    try { await apiRequest(path + item.id, { method: "DELETE" }); await load(); }
    catch (e: any) { alert(e.message || "Could not delete this item."); }
  };

  const back = () => setParams(unassigned ? {} : categoryId && groupId ? { group: groupId } : {});
  const image = (url?: string) => url ? <img src={url} alt="" className="h-14 w-14 rounded-xl object-cover bg-[#edf0e9]" /> : <div className="h-14 w-14 rounded-xl bg-[#edf0e9] dark:bg-white/5" />;
  const metaCards = (items: any[], kind: "group" | "category") => (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {items.map(item => <article key={item.id} draggable onDragStart={event => { event.dataTransfer.setData("text/plain", item.id); event.dataTransfer.effectAllowed = "move"; }} onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); void persistOrder(kind, items, event.dataTransfer.getData("text/plain"), item.id); }} className="group rounded-2xl border border-[#e0e5dc] bg-white p-5 transition hover:border-[#9caf96] hover:shadow-lg hover:shadow-[#203d25]/5 dark:border-white/10 dark:bg-[#0c1a11]">
        <div className="mb-3 flex items-center justify-between"><span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">Drag to reorder</span><span title="Drag to reorder" className="cursor-grab select-none rounded-lg border border-slate-200 px-2 py-1 text-lg text-slate-400 active:cursor-grabbing dark:border-white/10">⠿</span></div><div className="flex gap-3">{image(item.image_url)}<div className="min-w-0 flex-1"><div className="flex items-center gap-2"><h3 className="font-semibold">{item.name}</h3><span className={item.status === "active" ? "rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] text-emerald-800" : "rounded-full bg-slate-100 px-2 py-0.5 text-[10px] text-slate-600"}>{item.status}</span></div><p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">{item.description || "No description yet."}</p><p className="mt-2 text-xs font-medium text-emerald-800">{kind === "group" ? (item.category_count || 0) + " subcategories" : products.filter(p => p.category_id === item.id).length + " products"}</p></div></div>
        <div className="mt-4 flex items-center justify-between"><button onClick={() => setParams(kind === "group" ? { group: item.id } : { group: groupId!, category: item.id })} className="text-sm font-semibold text-emerald-800">Open category →</button><div className="flex gap-2"><button onClick={() => openMeta(kind,item)} className={secondary}>Edit</button><button onClick={() => void remove(kind,item)} className="rounded-xl border border-red-200 px-3 py-2 text-sm font-semibold text-red-700">Delete</button></div></div>
      </article>)}
    </div>
  );

  return <section className="space-y-5">
    <header className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-800">Catalogue</p><h1 className="mt-1 text-2xl font-bold">Product Management</h1><p className="mt-1 text-sm text-slate-500">Organise categories and products. Drag items to change their storefront order.</p></div>
      {unassigned ? <button className={primary} onClick={() => openProduct()}>Add Product</button> : !groupId ? <button className={primary} onClick={() => openMeta("group")}>Add Main Category</button> : !categoryId ? <button className={primary} onClick={() => openMeta("category")}>Add {group?.name || "Subcategory"}</button> : <button className={primary} onClick={() => openProduct()}>Add Product</button>}
    </header>
    {(groupId || unassigned) && <button onClick={back} className="text-sm font-semibold text-emerald-800">← Back {categoryId ? "to " + group?.name : "to Product Management"}</button>}
    {orderNotice && <p role="status" className="rounded-xl border border-[#dce6d8] bg-[#f1f6ef] px-4 py-3 text-sm text-[#315b38]">{orderSaving ? "Saving new order…" : orderNotice}</p>}
    {error && <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}<button onClick={() => void load()} className="ml-2 underline">Retry</button></div>}
    {loading ? <p className="py-14 text-center text-sm text-slate-500">Loading catalogue…</p> : unassigned ? <>
      <div><h2 className="text-xl font-semibold">Unassigned products</h2><p className="mt-1 text-sm text-slate-500">These products are not connected to a subcategory yet. Edit one and assign its category to make it appear in the storefront.</p></div>
      <div className="overflow-x-auto rounded-2xl border border-[#e0e5dc] bg-white dark:border-white/10 dark:bg-[#0c1a11]"><table className="w-full min-w-[720px] text-left text-sm"><thead className="bg-[#f5f6f2] text-[11px] uppercase text-slate-500 dark:bg-white/5"><tr>{["Product","Type","Price","Stock","Actions"].map(x=><th key={x} className="px-4 py-3">{x}</th>)}</tr></thead><tbody>{visibleProducts.map(p=><tr key={p.id} className="border-t dark:border-white/10"><td className="px-4 py-3 font-semibold">{p.name}</td><td className="px-4 py-3">{p.product_kind}</td><td className="px-4 py-3">₹{p.discount_price ?? p.price}</td><td className="px-4 py-3">{p.stock_quantity}</td><td className="px-4 py-3"><button onClick={()=>openProduct(p)} className={secondary}>Edit & assign</button></td></tr>)}</tbody></table>{visibleProducts.length===0&&<p className="p-8 text-center text-sm text-slate-500">No unassigned products.</p>}</div>
    </> : !groupId ? <>
      {groups.length ? metaCards(groups,"group") : <p className="rounded-2xl border p-8 text-center text-sm text-slate-500">No main categories yet. Add Plants, Seeds or Compost to begin.</p>}
      {products.some(p=>!p.category_id)&&<button type="button" onClick={()=>setParams({unassigned:"1"})} className="flex w-full items-center justify-between rounded-2xl border border-dashed border-amber-400/70 bg-amber-50/70 p-5 text-left text-amber-950 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-100"><span><strong className="block text-sm">Unassigned products</strong><span className="mt-1 block text-xs opacity-75">Products that still need a subcategory</span></span><strong className="text-lg">{products.filter(p=>!p.category_id).length} →</strong></button>}
    </> : !categoryId ? <><h2 className="text-lg font-semibold">{group?.name} <span className="font-normal text-slate-500">/ Subcategories</span></h2>{metaCards(visibleCategories,"category")}</> : <>
      <div className="flex flex-wrap items-end justify-between gap-2"><div><p className="text-xs text-slate-500">{group?.name} / {category?.name}</p><h2 className="text-xl font-semibold">Products</h2></div><p className="text-xs text-slate-500">{visibleProducts.length} products</p></div>
      <div className="overflow-x-auto rounded-2xl border border-[#e0e5dc] bg-white dark:border-white/10 dark:bg-[#0c1a11]"><table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-[#f5f6f2] text-[11px] uppercase tracking-wide text-slate-500 dark:bg-white/5"><tr>{["Product","Price","Stock","Storefront","Collections","Actions"].map(x=><th key={x} className="px-4 py-3">{x}</th>)}</tr></thead><tbody>{visibleProducts.map(p=><tr key={p.id} draggable onDragStart={event=>{event.dataTransfer.setData("text/plain",p.id);event.dataTransfer.effectAllowed="move";}} onDragOver={event=>event.preventDefault()} onDrop={event=>{event.preventDefault();void persistOrder("product",visibleProducts,event.dataTransfer.getData("text/plain"),p.id);}} className="border-t border-[#edf0e9] dark:border-white/10"><td className="px-4 py-3"><div className="flex items-center gap-3"><span title="Drag to reorder" className="cursor-grab select-none text-lg text-slate-400 active:cursor-grabbing">⠿</span>{image(p.image_url)}<div><p className="font-semibold">{p.name}</p><p className="text-xs text-slate-500">{p.product_kind} · {p.category_name}</p></div></div></td><td className="px-4 py-3 tabular-nums">₹{p.discount_price ?? p.price}{p.discount_price != null && <p className="text-xs text-slate-400 line-through">₹{p.price}</p>}</td><td className="px-4 py-3 tabular-nums">{p.stock_quantity}</td><td className="px-4 py-3"><span className={p.is_published ? "text-emerald-700" : "text-slate-400"}>{p.is_published ? "Published" : "Hidden"}</span><p className="text-xs text-slate-500">{p.stock_quantity > 0 ? "Available" : "Out of stock"}</p></td><td className="px-4 py-3"><div className="flex flex-wrap gap-1">{p.is_featured && <span className="rounded bg-amber-50 px-2 py-1 text-[10px] text-amber-800">Featured</span>}{p.is_seasonal && <span className="rounded bg-blue-50 px-2 py-1 text-[10px] text-blue-800">Seasonal</span>}{p.is_beginner_friendly && <span className="rounded bg-emerald-50 px-2 py-1 text-[10px] text-emerald-800">Beginner</span>}</div></td><td className="px-4 py-3"><div className="flex gap-2"><button onClick={() => openProduct(p)} className={secondary}>Edit</button><button onClick={() => void remove("product",p)} className="rounded-xl border border-red-200 px-3 py-2 text-xs font-semibold text-red-700">Delete</button></div></td></tr>)}</tbody></table>{visibleProducts.length === 0 && <p className="p-10 text-center text-sm text-slate-500">No products in this subcategory yet.</p>}</div>
    </>}
    {modal && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"><form onSubmit={save} className="max-h-[92vh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-2xl bg-[#fbfcf8] p-6 text-[#1d2b20] shadow-2xl dark:bg-[#0c1a11] dark:text-white">
      <div className="flex items-start justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-800">Catalogue editor</p><h2 className="mt-1 text-xl font-bold">{editing ? "Edit" : "Add"} {modal === "group" ? "main category" : modal === "category" ? "subcategory" : "product"}</h2></div><button type="button" onClick={() => setModal(null)} className={secondary}>Close</button></div>
      {modal !== "product" ? <>
        <label className="block text-xs font-semibold">Name<input required className={field+" mt-1"} value={meta.name} onChange={e=>setMeta({...meta,name:e.target.value})}/></label>
        <label className="block text-xs font-semibold">Description<textarea className={field+" mt-1"} rows={3} value={meta.description} onChange={e=>setMeta({...meta,description:e.target.value})}/></label>
        <label className="block text-xs font-semibold">Image URL<input type="url" className={field+" mt-1"} value={meta.imageUrl} onChange={e=>setMeta({...meta,imageUrl:e.target.value})}/></label>
        {modal === "category" && <label className="block text-xs font-semibold">Main category<select className={field+" mt-1"} value={meta.groupId} onChange={e=>setMeta({...meta,groupId:e.target.value})}>{groups.map(g=><option key={g.id} value={g.id}>{g.name}</option>)}</select></label>}
        <div className="grid gap-3 sm:grid-cols-2"><label className="block text-xs font-semibold">Visibility<select className={field+" mt-1"} value={meta.status} onChange={e=>setMeta({...meta,status:e.target.value})}><option value="active">Visible</option><option value="inactive">Hidden</option></select></label><label className="block text-xs font-semibold">Display order<input type="number" className={field+" mt-1"} value={meta.sortOrder} onChange={e=>setMeta({...meta,sortOrder:e.target.value})}/></label></div>
      </> : <>
        <div className="grid gap-3 sm:grid-cols-2"><label className="block text-xs font-semibold">Product name<input required minLength={2} className={field+" mt-1"} value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label className="block text-xs font-semibold">Product type<select className={field+" mt-1"} value={form.productKind} onChange={e=>setForm({...form,productKind:e.target.value})}>{["plant","seed","compost","fertiliser","soil","pot","tool","accessory","other"].map(v=><option key={v} value={v}>{v[0].toUpperCase()+v.slice(1)}</option>)}</select></label></div>
        <label className="block text-xs font-semibold">Subcategory<select required className={field+" mt-1"} value={form.categoryId} onChange={e=>setForm({...form,categoryId:e.target.value})}><option value="">Choose a subcategory</option>{categories.map(c=><option key={c.id} value={c.id}>{c.group_name ? c.group_name+" / " : ""}{c.name}{c.status==="inactive"?" (hidden)":""}</option>)}</select></label>
        <label className="block text-xs font-semibold">Description<textarea required rows={3} className={field+" mt-1"} value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label>
        <div className="grid gap-3 sm:grid-cols-3"><label className="block text-xs font-semibold">Price (₹)<input required type="number" min="0" step="0.01" className={field+" mt-1"} value={form.price} onChange={e=>setForm({...form,price:e.target.value})}/></label><label className="block text-xs font-semibold">Discount price<input type="number" min="0" step="0.01" className={field+" mt-1"} value={form.discountPrice} onChange={e=>setForm({...form,discountPrice:e.target.value})}/></label><label className="block text-xs font-semibold">Available stock<input required type="number" min="0" step="1" className={field+" mt-1"} value={form.stockQuantity} onChange={e=>setForm({...form,stockQuantity:e.target.value})}/></label></div>
        <div className="grid gap-3 sm:grid-cols-3"><label className="block text-xs font-semibold">Unit label<input className={field+" mt-1"} value={form.unitLabel} onChange={e=>setForm({...form,unitLabel:e.target.value})}/></label><label className="block text-xs font-semibold">Display order<input type="number" className={field+" mt-1"} value={form.sortOrder} onChange={e=>setForm({...form,sortOrder:e.target.value})}/></label><label className="block text-xs font-semibold">Product type<select className={field+" mt-1"} value={form.type} onChange={e=>setForm({...form,type:e.target.value})}><option value="indoor">Indoor</option><option value="outdoor">Outdoor</option></select></label></div>
        <label className="block text-xs font-semibold">Main image URL<input type="url" className={field+" mt-1"} value={form.imageUrl} onChange={e=>setForm({...form,imageUrl:e.target.value})}/></label>
        <label className="block text-xs font-semibold">Additional gallery image URLs<textarea rows={3} placeholder="One image URL per line" className={field+" mt-1"} value={form.galleryText} onChange={e=>setForm({...form,galleryText:e.target.value})}/></label>
        {form.productKind === "plant" && <div className="grid gap-3 sm:grid-cols-2"><label className="block text-xs font-semibold">Scientific name<input className={field+" mt-1"} value={form.scientificName} onChange={e=>setForm({...form,scientificName:e.target.value})}/></label><label className="block text-xs font-semibold">Pot size<input className={field+" mt-1"} value={form.potSize} onChange={e=>setForm({...form,potSize:e.target.value})}/></label><label className="block text-xs font-semibold">Sunlight<input className={field+" mt-1"} value={form.sunlightRequirement} onChange={e=>setForm({...form,sunlightRequirement:e.target.value})}/></label><label className="block text-xs font-semibold">Watering frequency<input className={field+" mt-1"} value={form.wateringFrequency} onChange={e=>setForm({...form,wateringFrequency:e.target.value})}/></label></div>}
        <div className="grid gap-2 rounded-xl border border-[#e0e5dc] p-4 sm:grid-cols-2 dark:border-white/10">
          {([["isPublished","Published on storefront"],["isSeasonal","Include in seasonal collection"],["isBeginnerFriendly","Include in beginner collection"]] as const).map(([key,label])=><label key={key} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form[key]} onChange={e=>setForm({...form,[key]:e.target.checked})} className="h-4 w-4 accent-emerald-700"/>{label}</label>)}
        </div>
      </>}
      <div className="flex justify-end gap-2 border-t border-[#e4e9e0] pt-4 dark:border-white/10"><button type="button" className={secondary} onClick={()=>setModal(null)}>Cancel</button><button type="submit" disabled={saving} className={primary}>{saving ? "Saving…" : "Save changes"}</button></div>
    </form></div>}
  </section>;
}
