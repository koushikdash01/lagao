import { Router } from "express";
import { z } from "zod";
import { pool, query } from "../config/db.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();
const productSchema = z.object({
  name: z.string().trim().min(2),
  scientificName: z.string().optional().nullable(),
  categoryId: z.string().uuid(),
  description: z.string().trim().min(1),
  productKind: z.enum(["plant","seed","compost","pot","soil","fertiliser","tool","accessory","other"]),
  unitLabel: z.string().trim().min(1).default("piece"),
  price: z.number().nonnegative(),
  discountPrice: z.number().nonnegative().optional().nullable(),
  stockQuantity: z.number().int().nonnegative(),
  type: z.enum(["indoor","outdoor"]).default("indoor"),
  sunlightRequirement: z.string().optional().nullable(),
  wateringFrequency: z.string().optional().nullable(),
  potSize: z.string().optional().nullable(),
  imageUrl: z.string().url().optional().nullable(),
  galleryImages: z.array(z.string().url()).default([]),
  isPublished: z.boolean().default(true),
  isSeasonal: z.boolean().default(false),
  isBeginnerFriendly: z.boolean().default(false),
  sortOrder: z.number().int().default(0),
});

let productsReady: Promise<void> | null = null;
function ensure() {
  return productsReady ??= query(`
    alter table plants add column if not exists product_kind text not null default 'plant';
    alter table plants add column if not exists unit_label text not null default 'piece';
    alter table plants add column if not exists sku text;
    alter table plants add column if not exists is_featured boolean not null default false;
    alter table plants add column if not exists is_published boolean not null default true;
    alter table plants add column if not exists is_seasonal boolean not null default false;
    alter table plants add column if not exists is_beginner_friendly boolean not null default false;
    alter table plants add column if not exists sort_order integer not null default 0;
  `).then(() => undefined);
}

async function replaceImages(client: any, productId: string, input: z.infer<typeof productSchema>) {
  const images = [...new Set([input.imageUrl, ...input.galleryImages].filter(Boolean))] as string[];
  await client.query("delete from plant_images where plant_id=$1", [productId]);
  for (let i = 0; i < images.length; i++) {
    await client.query("insert into plant_images(plant_id,image_url,sort_order) values($1,$2,$3)", [productId, images[i], i]);
  }
}

router.get("/", asyncHandler(async (_req, res) => {
  await ensure();
  const result = await query(`
    select p.*,c.name as category_name,c.group_id,g.name as group_name,
      (select image_url from plant_images where plant_id=p.id order by sort_order limit 1) as image_url,
      coalesce((select json_agg(image_url order by sort_order) from plant_images where plant_id=p.id),'[]'::json) as gallery_images
    from plants p left join categories c on c.id=p.category_id
    left join catalogue_groups g on g.id=c.group_id
    order by p.sort_order,p.created_at desc
  `);
  res.json({ data: result.rows });
}));

router.post("/", asyncHandler(async (req, res) => {
  await ensure();
  const input = productSchema.parse(req.body);
  const client = await pool.connect();
  try {
    await client.query("begin");
    const result = await client.query(`
      insert into plants(name,scientific_name,category_id,description,price,discount_price,stock_quantity,type,
        sunlight_requirement,watering_frequency,pot_size,status,product_kind,unit_label,
        is_published,is_seasonal,is_beginner_friendly,sort_order)
      values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18) returning id
    `, [input.name,input.scientificName || "",input.categoryId,input.description,input.price,input.discountPrice ?? null,
      input.stockQuantity,input.type,input.sunlightRequirement || "",input.wateringFrequency || "",input.potSize || "",
      input.stockQuantity > 0 ? "available" : "out_of_stock",input.productKind,input.unitLabel,
      input.isPublished,input.isSeasonal,input.isBeginnerFriendly,input.sortOrder]);
    await replaceImages(client,result.rows[0].id,input);
    await client.query("commit");
    res.status(201).json({ data: { id: result.rows[0].id } });
  } catch (error) {
    await client.query("rollback");
    throw error;
  } finally {
    client.release();
  }
}));

router.put("/:id", asyncHandler(async (req, res) => {
  await ensure();
  const input = productSchema.parse(req.body);
  const client = await pool.connect();
  try {
    await client.query("begin");
    const result = await client.query(`
      update plants set name=$2,scientific_name=$3,category_id=$4,description=$5,price=$6,discount_price=$7,
        stock_quantity=$8,type=$9,sunlight_requirement=$10,watering_frequency=$11,pot_size=$12,
        status=$13,product_kind=$14,unit_label=$15,is_published=$16,is_seasonal=$17,is_beginner_friendly=$18,
        sort_order=$19,updated_at=now() where id=$1 returning id
    `, [req.params.id,input.name,input.scientificName || "",input.categoryId,input.description,input.price,
      input.discountPrice ?? null,input.stockQuantity,input.type,input.sunlightRequirement || "",
      input.wateringFrequency || "",input.potSize || "",input.stockQuantity > 0 ? "available" : "out_of_stock",
      input.productKind,input.unitLabel,input.isPublished,input.isSeasonal,input.isBeginnerFriendly,input.sortOrder]);
    if (!result.rowCount) {
      await client.query("rollback");
      return res.status(404).json({ message: "Product not found" });
    }
    await replaceImages(client,String(req.params.id),input);
    await client.query("commit");
    res.json({ data: { id: req.params.id } });
  } catch (error) {
    await client.query("rollback");
    throw error;
  } finally {
    client.release();
  }
}));

router.delete("/:id", asyncHandler(async (req, res) => {
  await ensure();
  const id = String(req.params.id);
  const [legacyReferences, customerReferences] = await Promise.all([
    query("select count(*)::int as count from order_items where plant_id=$1", [id]),
    query("select count(*)::int as count from customer_order_items where plant_id=$1", [id]),
  ]);
  if ((legacyReferences.rows[0]?.count || 0) + (customerReferences.rows[0]?.count || 0) > 0) return res.status(409).json({ message: "This product appears in an order. Unpublish it instead of deleting its order history." });
  const result = await query("delete from plants where id=$1 returning id", [req.params.id]);
  if (!result.rowCount) return res.status(404).json({ message: "Product not found" });
  res.json({ message: "Product deleted" });
}));

export default router;
