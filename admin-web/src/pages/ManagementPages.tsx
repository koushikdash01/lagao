import { useEffect, useState } from "react";
import { Download, Plus, Trash2, X, RefreshCw, Edit, Leaf } from "lucide-react";
import { Button, Card, DataTable, PageHeader, StatusPill } from "../components/ui";
import { apiRequest } from "../lib/api";

export function PlantsPage() {
  const [plants, setPlants] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingPlant, setEditingPlant] = useState<any | null>(null);

  // Form states
  const [name, setName] = useState("");
  const [productKind, setProductKind] = useState("plant");
  const [sku, setSku] = useState("");
  const [unitLabel, setUnitLabel] = useState("piece");
  const [scientificName, setScientificName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState(299);
  const [discountPrice, setDiscountPrice] = useState<number | "">("");
  const [stockQuantity, setStockQuantity] = useState(10);
  const [type, setType] = useState<"indoor" | "outdoor">("indoor");
  const [sunlight, setSunlight] = useState("Bright indirect");
  const [watering, setWatering] = useState("Water weekly");
  const [potSize, setPotSize] = useState("6 inch");
  const [imageUrl, setImageUrl] = useState("");

  const resetForm = () => {
    setName("");
    setProductKind("plant");
    setSku("");
    setUnitLabel("piece");
    setScientificName("");
    setCategoryId(categories[0]?.id || "");
    setDescription("");
    setPrice(299);
    setDiscountPrice("");
    setStockQuantity(10);
    setType("indoor");
    setSunlight("Bright indirect");
    setWatering("Water weekly");
    setPotSize("6 inch");
    setImageUrl("");
  };

  const handleOpenEdit = (plant: any) => {
    setEditingPlant(plant);
    setName(plant.name);
    setProductKind(plant.product_kind || "plant");
    setSku(plant.sku || "");
    setUnitLabel(plant.unit_label || "piece");
    setScientificName(plant.scientific_name || "");
    setCategoryId(plant.category_id || "");
    setDescription(plant.description || "");
    setPrice(Number(plant.price));
    setDiscountPrice(plant.discount_price ? Number(plant.discount_price) : "");
    setStockQuantity(plant.stock_quantity);
    setType(plant.type || "indoor");
    setSunlight(plant.sunlight_requirement || "Bright indirect");
    setWatering(plant.watering_frequency || "Water weekly");
    setPotSize(plant.pot_size || "6 inch");
    setImageUrl(plant.image_url || "");
  };

function formatImageUrl(url: string): string {
  if (!url) return url;
  const trimmed = url.trim();
  const match = trimmed.match(/\/file\/d\/([^\/\?]+)/) || trimmed.match(/[?&]id=([^&]+)/) || trimmed.match(/\/d\/([^\/\?]+)/);
  if (match && match[1]) {
    return `https://drive.google.com/thumbnail?id=${match[1]}&sz=w1000`;
  }
  return trimmed;
}

  const handleEditPlant = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest(`/demo/plants/${editingPlant.id}`, {
        method: "PUT",
        body: JSON.stringify({
          name,
          productKind,
          sku: sku || null,
          unitLabel,
          scientificName: scientificName || null,
          categoryId,
          description,
          price,
          discountPrice: discountPrice === "" ? null : Number(discountPrice),
          stockQuantity,
          type,
          sunlightRequirement: productKind === "plant" ? sunlight : null,
          wateringFrequency: productKind === "plant" ? watering : null,
          potSize: productKind === "plant" ? potSize : null,
          imageUrl: formatImageUrl(imageUrl) || null,
        }),
      });
      setEditingPlant(null);
      resetForm();
      loadData();
    } catch (e: any) {
      alert(e?.message || "Failed to update product");
    }
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [plantsRes, catsRes] = await Promise.all([
        apiRequest<{ data: any[] }>("/demo/plants"),
        apiRequest<{ data: any[] }>("/demo/categories"),
      ]);
      setPlants(plantsRes.data);
      setCategories(catsRes.data);
      if (catsRes.data.length > 0 && !categoryId) {
        setCategoryId(catsRes.data[0].id);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddPlant = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest("/demo/plants", {
        method: "POST",
        body: JSON.stringify({
          name,
          productKind,
          sku: sku || null,
          unitLabel,
          scientificName: scientificName || null,
          categoryId,
          description,
          price,
          discountPrice: discountPrice === "" ? null : Number(discountPrice),
          stockQuantity,
          type,
          sunlightRequirement: productKind === "plant" ? sunlight : null,
          wateringFrequency: productKind === "plant" ? watering : null,
          potSize: productKind === "plant" ? potSize : null,
          imageUrl: formatImageUrl(imageUrl) || null,
        }),
      });
      setShowAddModal(false);
      // Reset form
      setName("");
      setScientificName("");
      setDescription("");
      setImageUrl("");
      loadData();
    } catch (e: any) {
      alert(e?.message || "Failed to add product");
    }
  };

  const handleAdjustStock = async (id: string, change: number) => {
    try {
      await apiRequest(`/demo/plants/${id}/stock`, {
        method: "PATCH",
        body: JSON.stringify({ change }),
      });
      setPlants(prev =>
        prev.map(p => {
          if (p.id === id) {
            const newStock = Math.max(0, p.stock_quantity + change);
            return {
              ...p,
              stock_quantity: newStock,
              status: newStock > 0 ? "available" : "out_of_stock",
            };
          }
          return p;
        })
      );
    } catch (e) {
      alert("Failed to update stock");
    }
  };

  const [deletingPlant, setDeletingPlant] = useState<any | null>(null);

  const confirmDeletePlant = async () => {
    if (!deletingPlant) return;
    const id = deletingPlant.id;
    try {
      await apiRequest(`/demo/plants/${id}`, { method: "DELETE" });
      setPlants(prev => prev.filter(p => p.id !== id));
      setDeletingPlant(null);
    } catch (e: any) {
      console.error("Failed to delete plant:", e);
      alert(e?.message || "Failed to delete plant");
      setDeletingPlant(null);
    }
  };

  return (
    <>
      <PageHeader
        title="Product Management"
        description="Create, edit and manage live and demo catalogue products in the database."
        action={
          <Button onClick={() => { resetForm(); setShowAddModal(true); }}>
            <Plus className="mr-2 inline h-4 w-4" />Add Plant
          </Button>
        }
      />
      {loading ? (
        <div className="py-10 flex flex-col items-center justify-center gap-3">
          <Leaf className="h-10 w-10 animate-bounce text-leaf-500" />
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Loading plants...</span>
        </div>
      ) : (
        <DataTable
          columns={["Product", "Category", "Price", "Stock", "Status", "Actions"]}
          rows={plants.map((plant) => [
            <div className="flex items-center gap-3">
              {plant.image_url && <img src={plant.image_url} alt="" className="h-10 w-10 rounded object-cover" />}
              <div>
                <strong>{plant.name}</strong>
                <p className="text-xs text-slate-400">{plant.product_kind || "plant"} · {plant.unit_label || "piece"}</p>
                {plant.sku?.startsWith("DEMO-") && <span className="mt-1 inline-flex rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-800 dark:bg-amber-400/15 dark:text-amber-300">Demo product</span>}
                {plant.scientific_name && <p className="text-xs italic text-slate-400">{plant.scientific_name}</p>}
              </div>
            </div>,
            plant.category_name || "Other Greens",
            `Rs. ${plant.discount_price ?? plant.price}`,
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleAdjustStock(plant.id, -1)}
                className="h-7 w-7 rounded bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/20 flex items-center justify-center font-bold text-sm select-none dark:text-white"
              >
                -
              </button>
              <span className="w-8 text-center font-semibold">{plant.stock_quantity}</span>
              <button
                type="button"
                onClick={() => handleAdjustStock(plant.id, 1)}
                className="h-7 w-7 rounded bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/20 flex items-center justify-center font-bold text-sm select-none dark:text-white"
              >
                +
              </button>
            </div>,
            <StatusPill value={plant.stock_quantity > 0 ? "Available" : "Out of Stock"} />,
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => alert(`Details:\nDescription: ${plant.description}\nSunlight: ${plant.sunlight_requirement}\nWatering: ${plant.watering_frequency}`)}>Details</Button>
              <Button variant="secondary" onClick={() => handleOpenEdit(plant)}><Edit className="h-4 w-4" /></Button>
              <Button variant="danger" onClick={() => setDeletingPlant(plant)}><Trash2 className="h-4 w-4" /></Button>
            </div>,
          ])}
        />
      )}

      {(showAddModal || editingPlant) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/15 dark:bg-[#0c1a11] text-slate-900 dark:text-white overflow-y-auto max-h-[90vh]">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3 dark:border-white/10">
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">{editingPlant ? "Edit Product" : "Add New Product"}</h3>
              <button onClick={() => { setShowAddModal(false); setEditingPlant(null); resetForm(); }} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={editingPlant ? handleEditPlant : handleAddPlant} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 dark:text-slate-300">Product Name</label>
                <input required value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 shadow-sm outline-none focus:border-leaf-500 dark:border-white/15 dark:bg-[#06110a] dark:text-white" placeholder="e.g. Snake Plant" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 dark:text-slate-300">Product Type</label>
                <select value={productKind} onChange={(e) => setProductKind(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 dark:border-white/15 dark:bg-[#06110a] dark:text-white">
                  {["plant","seed","compost","pot","soil","fertiliser","tool","accessory","other"].map((kind) => <option key={kind} value={kind}>{kind[0].toUpperCase()+kind.slice(1)}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-xs font-bold text-slate-700 mb-1 dark:text-slate-300">SKU (optional)</label><input value={sku} onChange={(e) => setSku(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-white/15 dark:bg-[#06110a] dark:text-white" /></div>
                <div><label className="block text-xs font-bold text-slate-700 mb-1 dark:text-slate-300">Sell by</label><input required value={unitLabel} onChange={(e) => setUnitLabel(e.target.value)} placeholder="piece, packet, kg, bag" className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-white/15 dark:bg-[#06110a] dark:text-white" /></div>
              </div>
              <>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 dark:text-slate-300">Scientific Name</label>
                <input value={scientificName} onChange={(e) => setScientificName(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 shadow-sm outline-none focus:border-leaf-500 dark:border-white/15 dark:bg-[#06110a] dark:text-white" placeholder="e.g. Sansevieria trifasciata" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 dark:text-slate-300">Category</label>
                <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 shadow-sm outline-none focus:border-leaf-500 dark:border-white/15 dark:bg-[#06110a] dark:text-white">
                  {categories.map((c) => (
                    <option key={c.id} value={c.id} className="bg-white text-slate-900 dark:bg-[#0c1a11] dark:text-white">{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 dark:text-slate-300">Description</label>
                <textarea required value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 shadow-sm outline-none focus:border-leaf-500 dark:border-white/15 dark:bg-[#06110a] dark:text-white" rows={3} placeholder="Describe the plant..." />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 dark:text-slate-300">Price (Rs.)</label>
                  <input required type="number" min="0" step="0.01" value={price} onChange={(e) => setPrice(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 shadow-sm outline-none focus:border-leaf-500 dark:border-white/15 dark:bg-[#06110a] dark:text-white" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 dark:text-slate-300">Discount Price (Rs.)</label>
                  <input type="number" min="0" step="0.01" value={discountPrice} onChange={(e) => setDiscountPrice(e.target.value === "" ? "" : Number(e.target.value))} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 shadow-sm outline-none focus:border-leaf-500 dark:border-white/15 dark:bg-[#06110a] dark:text-white" placeholder="Optional" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 dark:text-slate-300">Stock Quantity</label>
                  <input required type="number" min="0" value={stockQuantity} onChange={(e) => setStockQuantity(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 shadow-sm outline-none focus:border-leaf-500 dark:border-white/15 dark:bg-[#06110a] dark:text-white" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 dark:text-slate-300">Type</label>
                  <select value={type} onChange={(e) => setType(e.target.value as "indoor" | "outdoor")} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 shadow-sm outline-none focus:border-leaf-500 dark:border-white/15 dark:bg-[#06110a] dark:text-white">
                    <option value="indoor" className="bg-white text-slate-900 dark:bg-[#0c1a11] dark:text-white">Indoor</option>
                    <option value="outdoor" className="bg-white text-slate-900 dark:bg-[#0c1a11] dark:text-white">Outdoor</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 dark:text-slate-300">Sunlight Requirement</label>
                  <input value={sunlight} onChange={(e) => setSunlight(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 shadow-sm outline-none focus:border-leaf-500 dark:border-white/15 dark:bg-[#06110a] dark:text-white" placeholder="e.g. Low to bright indirect" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 dark:text-slate-300">Watering Frequency</label>
                  <input value={watering} onChange={(e) => setWatering(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 shadow-sm outline-none focus:border-leaf-500 dark:border-white/15 dark:bg-[#06110a] dark:text-white" placeholder="e.g. Every 2-3 weeks" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 dark:text-slate-300">Pot Size</label>
                <input value={potSize} onChange={(e) => setPotSize(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 shadow-sm outline-none focus:border-leaf-500 dark:border-white/15 dark:bg-[#06110a] dark:text-white" placeholder="e.g. 6 inch" />
              </div>
              </>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 dark:text-slate-300">Image URL</label>
                <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 shadow-sm outline-none focus:border-leaf-500 dark:border-white/15 dark:bg-[#06110a] dark:text-white" placeholder="https://... or Google Drive link" />
              </div>
              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-white/10">
                <Button type="button" variant="secondary" onClick={() => { setShowAddModal(false); setEditingPlant(null); resetForm(); }}>Cancel</Button>
                <Button type="submit">{editingPlant ? "Update Product" : "Save Product"}</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deletingPlant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/15 dark:bg-[#0c1a11]">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Delete Plant</h3>
            <p className="mt-2 text-sm font-medium text-slate-600 dark:text-slate-300">
              Are you sure you want to delete <strong className="text-slate-900 dark:text-white">{deletingPlant.name}</strong>? This action cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-3 dark:border-white/10">
              <Button variant="secondary" onClick={() => setDeletingPlant(null)}>Cancel</Button>
              <Button variant="danger" onClick={confirmDeletePlant}>Delete</Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function CategoriesPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<any | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [deletingCategory, setDeletingCategory] = useState<any | null>(null);

  const loadCategories = async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ data: any[] }>("/demo/categories");
      setCategories(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const resetCategoryForm = () => {
    setName("");
    setDescription("");
    setEditingCategory(null);
  };

  const handleOpenAdd = () => {
    resetCategoryForm();
    setShowAddModal(true);
  };

  const handleOpenEdit = (category: any) => {
    setEditingCategory(category);
    setName(category.name || "");
    setDescription(category.description || "");
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCategory) {
        await apiRequest(`/demo/categories/${editingCategory.id}`, {
          method: "PUT",
          body: JSON.stringify({ name, description }),
        });
        setEditingCategory(null);
      } else {
        await apiRequest("/demo/categories", {
          method: "POST",
          body: JSON.stringify({ name, description }),
        });
        setShowAddModal(false);
      }
      resetCategoryForm();
      loadCategories();
    } catch (e) {
      alert(`Failed to ${editingCategory ? "update" : "add"} category`);
    }
  };

  const confirmDeleteCategory = async () => {
    if (!deletingCategory) return;
    const id = deletingCategory.id;
    try {
      await apiRequest(`/demo/categories/${id}`, { method: "DELETE" });
      setCategories((prev) => prev.filter((c) => c.id !== id));
      setDeletingCategory(null);
    } catch (e: any) {
      console.error("Failed to delete category:", e);
      alert(e?.message || "Failed to delete category");
      setDeletingCategory(null);
    }
  };

  return (
    <>
      <PageHeader
        title="Category Management"
        description="Manage plant categories in the database."
        action={
          <Button onClick={handleOpenAdd}>
            <Plus className="mr-2 inline h-4 w-4" />Add Category
          </Button>
        }
      />
      {loading ? (
        <div className="py-10 flex flex-col items-center justify-center gap-3">
          <Leaf className="h-10 w-10 animate-bounce text-leaf-500" />
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Loading categories...</span>
        </div>
      ) : (
        <DataTable
          columns={["Category", "Description", "Status", "Actions"]}
          rows={categories.map((c) => [
            <strong>{c.name}</strong>,
            c.description || "Curated storefront collection",
            <StatusPill value="Active" />,
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => handleOpenEdit(c)}>
                <Edit className="h-4 w-4" />
              </Button>
              <Button variant="danger" onClick={() => setDeletingCategory(c)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>,
          ])}
        />
      )}

      {(showAddModal || editingCategory) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/15 dark:bg-[#0c1a11] text-slate-900 dark:text-white">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3 dark:border-white/10">
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                {editingCategory ? "Edit Category" : "Add New Category"}
              </h3>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  resetCategoryForm();
                }}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveCategory} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 dark:text-slate-300">Category Name</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 shadow-sm outline-none focus:border-leaf-500 dark:border-white/15 dark:bg-[#06110a] dark:text-white"
                  placeholder="e.g. Succulents"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 dark:text-slate-300">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 shadow-sm outline-none focus:border-leaf-500 dark:border-white/15 dark:bg-[#06110a] dark:text-white"
                  rows={3}
                  placeholder="Category details..."
                />
              </div>
              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-white/10">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setShowAddModal(false);
                    resetCategoryForm();
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit">
                  {editingCategory ? "Update Category" : "Save Category"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deletingCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/15 dark:bg-[#0c1a11] text-slate-900 dark:text-white">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Delete Category</h3>
            <p className="mt-2 text-sm font-medium text-slate-600 dark:text-slate-300">
              Are you sure you want to delete <strong className="text-slate-900 dark:text-white">{deletingCategory.name}</strong>? All plants in this category will be shifted to 'Other Greens'.
            </p>
            <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-3 dark:border-white/10">
              <Button variant="secondary" onClick={() => setDeletingCategory(null)}>Cancel</Button>
              <Button variant="danger" onClick={confirmDeleteCategory}>Delete</Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function InventoryPage() {
  const [plants, setPlants] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingPlant, setEditingPlant] = useState<any | null>(null);
  const [deletingPlant, setDeletingPlant] = useState<any | null>(null);

  // Form state for plant edit modal inside Inventory page
  const [name, setName] = useState("");
  const [scientificName, setScientificName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState(299);
  const [discountPrice, setDiscountPrice] = useState<number | "">("");
  const [stockQuantity, setStockQuantity] = useState(10);
  const [type, setType] = useState<"indoor" | "outdoor">("indoor");
  const [sunlight, setSunlight] = useState("Bright indirect");
  const [watering, setWatering] = useState("Water weekly");
  const [potSize, setPotSize] = useState("6 inch");
  const [imageUrl, setImageUrl] = useState("");

  const loadData = async () => {
    setLoading(true);
    try {
      const [plantsRes, catsRes] = await Promise.all([
        apiRequest<{ data: any[] }>("/demo/plants"),
        apiRequest<{ data: any[] }>("/demo/categories"),
      ]);
      setPlants(plantsRes.data);
      setCategories(catsRes.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAdjustStock = async (id: string, change: number) => {
    try {
      await apiRequest(`/demo/plants/${id}/stock`, {
        method: "PATCH",
        body: JSON.stringify({ change }),
      });
      setPlants((prev) =>
        prev.map((p) => {
          if (p.id === id) {
            const newStock = Math.max(0, p.stock_quantity + change);
            return {
              ...p,
              stock_quantity: newStock,
              status: newStock > 0 ? "available" : "out_of_stock",
            };
          }
          return p;
        })
      );
    } catch (e) {
      alert("Failed to update stock");
    }
  };

  function formatImageUrl(url: string): string {
    if (!url) return url;
    const trimmed = url.trim();
    const match = trimmed.match(/\/file\/d\/([^\/\?]+)/) || trimmed.match(/[?&]id=([^&]+)/) || trimmed.match(/\/d\/([^\/\?]+)/);
    if (match && match[1]) {
      return `https://drive.google.com/thumbnail?id=${match[1]}&sz=w1000`;
    }
    return trimmed;
  }

  const handleOpenEdit = (plant: any) => {
    setEditingPlant(plant);
    setName(plant.name || "");
    setScientificName(plant.scientific_name || "");
    setCategoryId(plant.category_id || (categories[0]?.id || ""));
    setDescription(plant.description || "");
    setPrice(Number(plant.price));
    setDiscountPrice(plant.discount_price ? Number(plant.discount_price) : "");
    setStockQuantity(plant.stock_quantity);
    setType(plant.type || "indoor");
    setSunlight(plant.sunlight_requirement || "Bright indirect");
    setWatering(plant.watering_frequency || "Water weekly");
    setPotSize(plant.pot_size || "6 inch");
    setImageUrl(plant.image_url || "");
  };

  const handleEditPlant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlant) return;
    try {
      await apiRequest(`/demo/plants/${editingPlant.id}`, {
        method: "PUT",
        body: JSON.stringify({
          name,
          scientificName: scientificName || null,
          categoryId,
          description,
          price,
          discountPrice: discountPrice === "" ? null : Number(discountPrice),
          stockQuantity,
          type,
          sunlightRequirement: sunlight,
          wateringFrequency: watering,
          potSize,
          imageUrl: formatImageUrl(imageUrl) || null,
        }),
      });
      setEditingPlant(null);
      loadData();
    } catch (e) {
      alert("Failed to update plant details");
    }
  };

  const confirmDeletePlant = async () => {
    if (!deletingPlant) return;
    const id = deletingPlant.id;
    try {
      await apiRequest(`/demo/plants/${id}`, { method: "DELETE" });
      setPlants((prev) => prev.filter((p) => p.id !== id));
      setDeletingPlant(null);
    } catch (e: any) {
      console.error("Failed to delete plant:", e);
      alert(e?.message || "Failed to delete plant");
      setDeletingPlant(null);
    }
  };

  return (
    <>
      <PageHeader
        title="Inventory Monitor"
        description="Monitor real stock counts, low stock alerts, catalog availability, and perform stock adjustments."
      />
      {loading ? (
        <div className="py-10 flex flex-col items-center justify-center gap-3">
          <Leaf className="h-10 w-10 animate-bounce text-leaf-500" />
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Loading inventory...</span>
        </div>
      ) : (
        <DataTable
          columns={["Plant", "Category", "Current Stock", "Alert Status", "Last Update", "Actions"]}
          rows={plants.map((plant) => [
            <div className="flex items-center gap-3">
              {plant.image_url && <img src={plant.image_url} alt="" className="h-9 w-9 rounded-lg object-cover" />}
              <div>
                <strong className="text-slate-900 dark:text-white">{plant.name}</strong>
                {plant.scientific_name && <p className="text-xs italic text-slate-400">{plant.scientific_name}</p>}
              </div>
            </div>,
            plant.category_name || "Other Greens",
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleAdjustStock(plant.id, -1)}
                className="h-7 w-7 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/20 flex items-center justify-center font-bold text-sm select-none text-slate-800 dark:text-white transition-colors"
                title="Decrease stock"
              >
                -
              </button>
              <span className="w-8 text-center font-bold">{plant.stock_quantity}</span>
              <button
                type="button"
                onClick={() => handleAdjustStock(plant.id, 1)}
                className="h-7 w-7 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/20 flex items-center justify-center font-bold text-sm select-none text-slate-800 dark:text-white transition-colors"
                title="Increase stock"
              >
                +
              </button>
            </div>,
            <StatusPill value={plant.stock_quantity === 0 ? "Out of Stock" : plant.stock_quantity <= 5 ? "Low Stock" : "Available"} />,
            new Date(plant.updated_at || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => handleOpenEdit(plant)}>
                <Edit className="h-4 w-4" />
              </Button>
              <Button variant="danger" onClick={() => setDeletingPlant(plant)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>,
          ])}
        />
      )}

      {editingPlant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/15 dark:bg-[#0c1a11] text-slate-900 dark:text-white overflow-y-auto max-h-[90vh]">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3 dark:border-white/10">
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Edit Plant Details</h3>
              <button
                onClick={() => setEditingPlant(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleEditPlant} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 dark:text-slate-300">Plant Name</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 shadow-sm outline-none focus:border-leaf-500 dark:border-white/15 dark:bg-[#06110a] dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 dark:text-slate-300">Scientific Name</label>
                <input
                  value={scientificName}
                  onChange={(e) => setScientificName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 shadow-sm outline-none focus:border-leaf-500 dark:border-white/15 dark:bg-[#06110a] dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 dark:text-slate-300">Category</label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 shadow-sm outline-none focus:border-leaf-500 dark:border-white/15 dark:bg-[#06110a] dark:text-white"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id} className="bg-white text-slate-900 dark:bg-[#0c1a11] dark:text-white">
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 dark:text-slate-300">Description</label>
                <textarea
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 shadow-sm outline-none focus:border-leaf-500 dark:border-white/15 dark:bg-[#06110a] dark:text-white"
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 dark:text-slate-300">Price (Rs.)</label>
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 shadow-sm outline-none focus:border-leaf-500 dark:border-white/15 dark:bg-[#06110a] dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 dark:text-slate-300">Stock Quantity</label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={stockQuantity}
                    onChange={(e) => setStockQuantity(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 shadow-sm outline-none focus:border-leaf-500 dark:border-white/15 dark:bg-[#06110a] dark:text-white"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-white/10">
                <Button type="button" variant="secondary" onClick={() => setEditingPlant(null)}>
                  Cancel
                </Button>
                <Button type="submit">Update Plant</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deletingPlant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/15 dark:bg-[#0c1a11] text-slate-900 dark:text-white">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Delete Plant</h3>
            <p className="mt-2 text-sm font-medium text-slate-600 dark:text-slate-300">
              Are you sure you want to delete <strong className="text-slate-900 dark:text-white">{deletingPlant.name}</strong>? This action cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-3 dark:border-white/10">
              <Button variant="secondary" onClick={() => setDeletingPlant(null)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={confirmDeletePlant}>
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function DistanceBadge({ meters, lat, lng }: { meters?: number | null; lat?: number | null; lng?: number | null }) {
  if (meters == null || meters === undefined) {
    return <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">📍 N/A</span>;
  }

  let colorClass = "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300";
  let icon = "⚡";
  let tag = "Nearby";

  if (meters > 15000) {
    colorClass = "bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300";
    icon = "⚠️";
    tag = "Far";
  } else if (meters > 5000) {
    colorClass = "bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300";
    icon = "🚗";
    tag = "Medium";
  }

  const distanceStr = meters < 1000 ? `${meters} m` : `${(meters / 1000).toFixed(1)} km (${meters.toLocaleString()} m)`;

  return (
    <div className="space-y-1">
      <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-bold ${colorClass}`}>
        <span>{icon}</span> {distanceStr} ({tag})
      </span>
      {lat != null && lng != null && (
        <a
          href={`https://www.google.com/maps?q=${lat},${lng}`}
          target="_blank"
          rel="noreferrer"
          className="block text-[11px] font-semibold text-leaf-600 hover:underline dark:text-leaf-400"
        >
          🗺️ Open Map ({Number(lat).toFixed(3)}, {Number(lng).toFixed(3)})
        </a>
      )}
    </div>
  );
}

export function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const loadOrders = async () => { setLoading(true); try { const res = await apiRequest<{ data: any[] }>("/demo/orders"); setOrders(res.data); } catch (e) { console.error(e); } finally { setLoading(false); } };
  useEffect(() => { loadOrders(); }, []);
  const updateOrder = async (id: string, patch: Record<string, unknown>) => { try { if (patch.status === "cancelled") await apiRequest(`/demo/orders/${id}/cancel`, { method: "POST" }); else await apiRequest(`/demo/orders/${id}`, { method: "PATCH", body: JSON.stringify(patch) }); await loadOrders(); } catch (e: any) { alert(e?.message || "Failed to update order"); } };
  const editOrder = (o: any) => {
    const customerName = window.prompt("Customer name", o.customer_name || ""); if (customerName === null) return;
    const customerEmail = window.prompt("Customer email", o.customer_email || ""); if (customerEmail === null) return;
    const shippingAddress = window.prompt("Delivery address", o.shipping_address || ""); if (shippingAddress === null) return;
    const adminNote = window.prompt("Internal order note", o.admin_note || ""); if (adminNote === null) return;
    updateOrder(o.id, { customerName, customerEmail, shippingAddress, adminNote });
  };
  const archiveOrder = async (o: any) => { if (!window.confirm("Archive order " + o.order_number + "? It will be removed from the active list but retained in records.")) return; try { await apiRequest(`/demo/orders/${o.id}`, { method: "DELETE" }); await loadOrders(); } catch (e: any) { alert(e?.message || "Failed to archive order"); } };
  const editShipping = (o: any) => {
    const shippingCarrier = window.prompt("Shipping carrier", o.shipping_carrier || ""); if (shippingCarrier === null) return;
    const trackingNumber = window.prompt("Tracking number", o.tracking_number || ""); if (trackingNumber === null) return;
    updateOrder(o.id, { shippingCarrier, trackingNumber });
  };
  return <>
    <PageHeader title="Order Management" description="Edit order details, manage fulfilment status and record shipping information." action={<Button variant="secondary" onClick={loadOrders}><RefreshCw className="mr-2 inline h-4 w-4" />Refresh</Button>} />
    {loading ? <div className="py-10 text-center text-sm text-slate-500">Loading orders...</div> : orders.length === 0 ? <div className="rounded-lg bg-white p-8 text-center text-sm text-slate-500">No orders yet.</div> :
      <DataTable columns={["Order", "Items", "Customer / Delivery", "Total", "Payment", "Fulfilment", "Shipping", "Date", "Actions"]} rows={orders.map((o) => [
        <div><strong>{o.order_number}</strong><p className="text-xs text-slate-400">{o.payment_status}</p></div>,
        <div className="space-y-1">{(o.items || []).map((item: any, idx: number) => <p key={idx} className="text-xs">{item.plant_name} × {item.quantity}</p>)}</div>,
        <div className="max-w-[220px] text-xs"><strong>{o.customer_name || "Guest"}</strong><p>{o.customer_email}</p><p className="mt-1">{o.shipping_address || "Address not provided"}</p></div>,
        `Rs. ${Number(o.total_amount).toFixed(2)}`, String(o.payment_method || "").toUpperCase(),
        <select value={o.status} onChange={(e) => updateOrder(o.id, { status: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs dark:bg-slate-900 dark:text-white">
          {["placed","confirmed","packed","shipped","delivered","cancelled"].map((s) => <option key={s} value={s}>{s[0].toUpperCase()+s.slice(1)}</option>)}
        </select>,
        <div className="text-xs"><p>{o.shipping_carrier || "Carrier not set"}</p><p>{o.tracking_number || "Tracking not set"}</p></div>,
        new Date(o.created_at).toLocaleDateString(),
        <div className="flex flex-col gap-1"><Button variant="secondary" className="py-1 text-xs" onClick={() => editOrder(o)}>Edit details</Button><Button variant="secondary" className="py-1 text-xs" onClick={() => editShipping(o)}>Shipping / tracking</Button><Button variant="danger" className="py-1 text-xs" onClick={() => archiveOrder(o)}>Archive order</Button></div>
      ])} />}
  </>;
}

export function CustomersPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCustomers() {
      setLoading(true);
      try {
        const res = await apiRequest<{ data: any[] }>("/demo/customers");
        setCustomers(res.data);
      } catch (e) {
        console.error("Customers fetch error:", e);
      } finally {
        setLoading(false);
      }
    }
    loadCustomers();
  }, []);

  return (
    <>
      <PageHeader title="Customer Management" description="Real-time view of customer profiles, order history, addresses, and total spending." />
      {loading ? (
        <div className="py-10 flex flex-col items-center justify-center gap-3">
          <Leaf className="h-10 w-10 animate-bounce text-leaf-500" />
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Loading customers...</span>
        </div>
      ) : customers.length === 0 ? (
        <div className="rounded-lg bg-white p-8 text-center shadow-soft dark:bg-white/10 text-slate-500 text-sm">
          🌱 No registered customers yet. Customer profiles will appear here when orders are placed.
        </div>
      ) : (
        <DataTable
          columns={["Customer", "Email", "Delivery Address", "Orders Placed", "Total Spending"]}
          rows={customers.map((c) => [
            <strong>{c.name}</strong>,
            c.email,
            c.address || "Address N/A",
            c.order_count,
            `Rs. ${Number(c.total_spent).toLocaleString()}`,
          ])}
        />
      )}
    </>
  );
}

export function CouponsPage() {
  const [coupons, setCoupons] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [plants, setPlants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<any | null>(null);
  const [deletingCoupon, setDeletingCoupon] = useState<any | null>(null);

  // Form states
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<"flat" | "percentage">("percentage");
  const [discountValue, setDiscountValue] = useState(10);
  const [expiryDate, setExpiryDate] = useState("");
  const [minimumOrderAmount, setMinimumOrderAmount] = useState(0);
  const [isActive, setIsActive] = useState(true);
  
  // Selective Coupon states
  const [appliesTo, setAppliesTo] = useState<"all" | "category" | "plant">("all");
  const [categoryId, setCategoryId] = useState("");
  const [plantId, setPlantId] = useState("");

  const loadData = async () => {
    setLoading(true);
    try {
      const [couponsRes, catsRes, plantsRes] = await Promise.all([
        apiRequest<{ data: any[] }>("/coupons"),
        apiRequest<{ data: any[] }>("/demo/categories"),
        apiRequest<{ data: any[] }>("/demo/plants")
      ]);
      setCoupons(couponsRes.data);
      setCategories(catsRes.data);
      setPlants(plantsRes.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const resetForm = () => {
    setCode("");
    setDiscountType("percentage");
    setDiscountValue(10);
    const nextMonth = new Date();
    nextMonth.setDate(nextMonth.getDate() + 30);
    setExpiryDate(nextMonth.toISOString().split("T")[0]);
    setMinimumOrderAmount(0);
    setIsActive(true);
    setAppliesTo("all");
    setCategoryId(categories[0]?.id || "");
    setPlantId(plants[0]?.id || "");
  };

  const handleOpenAdd = () => {
    resetForm();
    setShowAddModal(true);
  };

  const handleOpenEdit = (coupon: any) => {
    setEditingCoupon(coupon);
    setCode(coupon.code);
    setDiscountType(coupon.discount_type || "percentage");
    setDiscountValue(Number(coupon.discount_value));
    setExpiryDate(coupon.expiry_date.split("T")[0]);
    setMinimumOrderAmount(Number(coupon.minimum_order_amount || 0));
    setIsActive(coupon.is_active);
    
    if (coupon.category_id) {
      setAppliesTo("category");
      setCategoryId(coupon.category_id);
      setPlantId(plants[0]?.id || "");
    } else if (coupon.plant_id) {
      setAppliesTo("plant");
      setPlantId(coupon.plant_id);
      setCategoryId(categories[0]?.id || "");
    } else {
      setAppliesTo("all");
      setCategoryId(categories[0]?.id || "");
      setPlantId(plants[0]?.id || "");
    }
  };

  const handleAddCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest("/coupons", {
        method: "POST",
        body: JSON.stringify({
          code,
          discountType,
          discountValue,
          expiryDate,
          minimumOrderAmount,
          isActive,
          categoryId: appliesTo === "category" ? categoryId : null,
          plantId: appliesTo === "plant" ? plantId : null,
        }),
      });
      setShowAddModal(false);
      resetForm();
      loadData();
    } catch (e) {
      alert("Failed to add coupon");
    }
  };

  const handleEditCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest(`/coupons/${editingCoupon.id}`, {
        method: "PUT",
        body: JSON.stringify({
          code,
          discountType,
          discountValue,
          expiryDate,
          minimumOrderAmount,
          isActive,
          categoryId: appliesTo === "category" ? categoryId : null,
          plantId: appliesTo === "plant" ? plantId : null,
        }),
      });
      setEditingCoupon(null);
      resetForm();
      loadData();
    } catch (e) {
      alert("Failed to update coupon");
    }
  };

  const confirmDeleteCoupon = async () => {
    if (!deletingCoupon) return;
    const id = deletingCoupon.id;
    try {
      await apiRequest(`/coupons/${id}`, { method: "DELETE" });
      setCoupons(prev => prev.filter(c => c.id !== id));
      setDeletingCoupon(null);
    } catch (e: any) {
      console.error("Failed to delete coupon:", e);
      alert(e?.message || "Failed to delete coupon");
      setDeletingCoupon(null);
    }
  };

  const getAppliesToText = (c: any) => {
    if (c.category_id) {
      const cat = categories.find(cat => cat.id === c.category_id);
      return `Category: ${cat ? cat.name : "Unknown Category"}`;
    }
    if (c.plant_id) {
      const plant = plants.find(p => p.id === c.plant_id);
      return `Plant: ${plant ? plant.name : "Unknown Plant"}`;
    }
    return "All Items (Global)";
  };

  return (
    <>
      <PageHeader
        title="Coupon Management"
        description="Create, edit, and manage flat or percentage coupons with selective plant/category applicability, expiry, min order, and active status."
        action={
          <Button onClick={handleOpenAdd}>
            <Plus className="mr-2 inline h-4 w-4" />Add Coupon
          </Button>
        }
      />
      {loading ? (
        <div className="py-10 flex flex-col items-center justify-center gap-3">
          <Leaf className="h-10 w-10 animate-bounce text-leaf-500" />
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Loading coupons...</span>
        </div>
      ) : (
        <DataTable
          columns={["Code", "Type", "Value", "Expiry", "Applies To", "Minimum Order", "Status", "Actions"]}
          rows={coupons.map((c) => [
            <strong>{c.code}</strong>,
            c.discount_type === "percentage" ? "Percentage" : "Flat Amount",
            c.discount_type === "percentage" ? `${c.discount_value}%` : `Rs. ${c.discount_value}`,
            new Date(c.expiry_date).toLocaleDateString(),
            <span className="text-xs font-bold text-slate-500">{getAppliesToText(c)}</span>,
            `Rs. ${c.minimum_order_amount || 0}`,
            <StatusPill value={c.is_active ? "Active" : "Out of Stock"} />,
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => handleOpenEdit(c)}><Edit className="h-4 w-4" /></Button>
              <Button variant="danger" onClick={() => setDeletingCoupon(c)}><Trash2 className="h-4 w-4" /></Button>
            </div>
          ])}
        />
      )}

      {(showAddModal || editingCoupon) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/15 dark:bg-[#0c1a11] text-slate-900 dark:text-white overflow-y-auto max-h-[90vh]">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3 dark:border-white/10">
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">{editingCoupon ? "Edit Coupon" : "Add New Coupon"}</h3>
              <button onClick={() => { setShowAddModal(false); setEditingCoupon(null); resetForm(); }} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={editingCoupon ? handleEditCoupon : handleAddCoupon} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 dark:text-slate-300">Coupon Code</label>
                <input required value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm font-semibold text-slate-900 shadow-sm outline-none focus:border-leaf-500 dark:border-white/15 dark:bg-[#06110a] dark:text-white" placeholder="e.g. SAVE20" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 dark:text-slate-300">Discount Type</label>
                  <select value={discountType} onChange={(e) => setDiscountType(e.target.value as "percentage" | "flat")} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 shadow-sm outline-none focus:border-leaf-500 dark:border-white/15 dark:bg-[#06110a] dark:text-white">
                    <option value="percentage" className="bg-white text-slate-900 dark:bg-[#0c1a11] dark:text-white">Percentage (%)</option>
                    <option value="flat" className="bg-white text-slate-900 dark:bg-[#0c1a11] dark:text-white">Flat Amount (Rs.)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 dark:text-slate-300">Discount Value</label>
                  <input required type="number" min="0" step="0.01" value={discountValue} onChange={(e) => setDiscountValue(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 shadow-sm outline-none focus:border-leaf-500 dark:border-white/15 dark:bg-[#06110a] dark:text-white" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 dark:text-slate-300">Applies To</label>
                <select value={appliesTo} onChange={(e) => setAppliesTo(e.target.value as "all" | "category" | "plant")} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 shadow-sm outline-none focus:border-leaf-500 dark:border-white/15 dark:bg-[#06110a] dark:text-white">
                  <option value="all" className="bg-white text-slate-900 dark:bg-[#0c1a11] dark:text-white">All Items (Global)</option>
                  <option value="category" className="bg-white text-slate-900 dark:bg-[#0c1a11] dark:text-white">Specific Category</option>
                  <option value="plant" className="bg-white text-slate-900 dark:bg-[#0c1a11] dark:text-white">Specific Plant</option>
                </select>
              </div>

              {appliesTo === "category" && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 dark:text-slate-300">Select Category</label>
                  <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 shadow-sm outline-none focus:border-leaf-500 dark:border-white/15 dark:bg-[#06110a] dark:text-white">
                    {categories.map((c) => (
                      <option key={c.id} value={c.id} className="bg-white text-slate-900 dark:bg-[#0c1a11] dark:text-white">{c.name}</option>
                    ))}
                  </select>
                </div>
              )}

              {appliesTo === "plant" && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 dark:text-slate-300">Select Plant</label>
                  <select value={plantId} onChange={(e) => setPlantId(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 shadow-sm outline-none focus:border-leaf-500 dark:border-white/15 dark:bg-[#06110a] dark:text-white">
                    {plants.map((p) => (
                      <option key={p.id} value={p.id} className="bg-white text-slate-900 dark:bg-[#0c1a11] dark:text-white">{p.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 dark:text-slate-300">Expiry Date</label>
                  <input required type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 shadow-sm outline-none focus:border-leaf-500 dark:border-white/15 dark:bg-[#06110a] dark:text-white" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 dark:text-slate-300">Min Order Amount (Rs.)</label>
                  <input type="number" min="0" value={minimumOrderAmount} onChange={(e) => setMinimumOrderAmount(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 shadow-sm outline-none focus:border-leaf-500 dark:border-white/15 dark:bg-[#06110a] dark:text-white" />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="isActive" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="h-4 w-4 rounded accent-leaf-600" />
                <label htmlFor="isActive" className="text-xs font-bold text-slate-700 dark:text-slate-300">Active Coupon</label>
              </div>
              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-white/10">
                <Button type="button" variant="secondary" onClick={() => { setShowAddModal(false); setEditingCoupon(null); resetForm(); }}>Cancel</Button>
                <Button type="submit">{editingCoupon ? "Update Coupon" : "Save Coupon"}</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deletingCoupon && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/15 dark:bg-[#0c1a11] text-slate-900 dark:text-white">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Delete Coupon</h3>
            <p className="mt-2 text-sm font-medium text-slate-600 dark:text-slate-300">
              Are you sure you want to delete coupon <strong className="text-slate-900 dark:text-white">{deletingCoupon.code}</strong>? This action cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-3 dark:border-white/10">
              <Button variant="secondary" onClick={() => setDeletingCoupon(null)}>Cancel</Button>
              <Button variant="danger" onClick={confirmDeleteCoupon}>Delete</Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function ReviewsPage() {
  return <ResourcePage title="Reviews Management" description="Approve, hide, delete, and reply to product reviews from customers." columns={["Plant", "Customer", "Rating", "Review", "Status"]} rows={[["Snake Plant", "Koushik Dash", "5/5", "Healthy plant and fast delivery", <StatusPill value="Pending" />]]} />;
}

export function BannersPage() {
  return <ResourcePage title="Banner Management" description="Upload banners, add promotional text, schedule visibility, manage sliders, and feature plants." columns={["Title", "Image", "Schedule", "Sort", "Status"]} rows={[["Monsoon Greens", "banner.jpg", "Jun 1 - Jul 15", 1, <StatusPill value="Active" />]]} />;
}

export function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAnalytics() {
      setLoading(true);
      try {
        const res = await apiRequest<{ data: any }>("/demo/analytics");
        setAnalytics(res.data);
      } catch (e) {
        console.error("Analytics fetch error:", e);
      } finally {
        setLoading(false);
      }
    }
    loadAnalytics();
  }, []);

  const items = [
    { label: "Best-selling plant", value: analytics?.bestSellingPlant ?? "No sales yet" },
    { label: "Top category", value: analytics?.topCategory ?? "No sales yet" },
    { label: "Customer activity", value: analytics?.topCustomer !== "No sales yet" ? "Active" : "Fresh start" },
    { label: "Top customer", value: analytics?.topCustomer ?? "No sales yet" },
  ];

  return (
    <>
      <PageHeader title="Analytics" description="Live insights on best-selling products, top categories, customer growth, and top buyers." />
      {loading ? (
        <div className="py-10 flex flex-col items-center justify-center gap-3">
          <Leaf className="h-10 w-10 animate-bounce text-leaf-500" />
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Loading analytics...</span>
        </div>
      ) : (
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {items.map((item) => (
            <Card key={item.label}>
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">{item.label}</p>
              <strong className="mt-2 block text-xl text-leaf-900 dark:text-white">{item.value}</strong>
            </Card>
          ))}
        </section>
      )}
    </>
  );
}

function ResourcePage({ title, description, columns, rows }: { title: string; description: string; columns: string[]; rows: React.ReactNode[][] }) {
  return (
    <>
      <PageHeader title={title} description={description} action={<Button><Plus className="mr-2 inline h-4 w-4" />Create</Button>} />
      <DataTable columns={columns} rows={rows} />
    </>
  );
}
