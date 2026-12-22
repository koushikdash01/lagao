import { Router } from "express";
import { z } from "zod";
import { query } from "../config/db.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();
const groupSchema = z.object({
  name: z.string().trim().min(2),
  description: z.string().optional().nullable(),
  imageUrl: z.string().url().optional().nullable(),
  status: z.enum(["active", "inactive"]).default("active"),
  sortOrder: z.number().int().default(0),
});
const categorySchema = groupSchema.extend({ groupId: z.string().uuid() });

let categoriesReady: Promise<void> | null = null;
function ensure() {
  return categoriesReady ??= query(`
    create table if not exists catalogue_groups (
      id uuid primary key default gen_random_uuid(), name text not null unique,
      description text, image_url text, status text not null default 'active',
      sort_order integer not null default 0, created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    );
    alter table categories add column if not exists group_id uuid references catalogue_groups(id) on delete restrict;
    alter table catalogue_groups add column if not exists sort_order integer not null default 0;
    alter table categories add column if not exists sort_order integer not null default 0;
    insert into catalogue_groups(name,description,sort_order) values
      ('Plants','Plants for indoor and outdoor spaces',0),
      ('Seeds','Vegetable, flower and other seeds',1),
      ('Compost','Organic compost and soil nutrition',2)
    on conflict(name) do nothing;
    update categories c set group_id=g.id from catalogue_groups g where c.group_id is null and (
      (lower(c.name) like '%seed%' and g.name='Seeds') or
      (lower(c.name) like '%compost%' and g.name='Compost') or
      (g.name='Plants' and lower(c.name) not like '%seed%' and lower(c.name) not like '%compost%')
    );
  `).then(() => undefined);
}

router.get("/groups", asyncHandler(async (_req, res) => {
  await ensure();
  const result = await query("select g.*,count(distinct c.id)::int as category_count from catalogue_groups g left join categories c on c.group_id=g.id group by g.id order by g.sort_order,g.name");
  res.json({ data: result.rows });
}));

router.post("/groups", asyncHandler(async (req, res) => {
  await ensure();
  const input = groupSchema.parse(req.body);
  const result = await query("insert into catalogue_groups(name,description,image_url,status,sort_order) values($1,$2,$3,$4,$5) returning *", [input.name,input.description || null,input.imageUrl || null,input.status,input.sortOrder]);
  res.status(201).json({ data: result.rows[0] });
}));

router.put("/groups/:id", asyncHandler(async (req, res) => {
  await ensure();
  const input = groupSchema.parse(req.body);
  const result = await query("update catalogue_groups set name=$2,description=$3,image_url=$4,status=$5,sort_order=$6,updated_at=now() where id=$1 returning *", [req.params.id,input.name,input.description || null,input.imageUrl || null,input.status,input.sortOrder]);
  if (!result.rowCount) return res.status(404).json({ message: "Main category not found" });
  res.json({ data: result.rows[0] });
}));

router.delete("/groups/:id", asyncHandler(async (req, res) => {
  await ensure();
  const count = await query("select count(*)::int as count from categories where group_id=$1", [req.params.id]);
  if (count.rows[0].count > 0) return res.status(409).json({ message: "Move or delete its subcategories before deleting this main category." });
  const result = await query("delete from catalogue_groups where id=$1 returning id", [req.params.id]);
  if (!result.rowCount) return res.status(404).json({ message: "Main category not found" });
  res.json({ message: "Main category deleted" });
}));

router.get("/", asyncHandler(async (_req, res) => {
  await ensure();
  const result = await query("select c.*,g.name as group_name from categories c left join catalogue_groups g on g.id=c.group_id order by g.sort_order,g.name,c.sort_order,c.name");
  res.json({ data: result.rows });
}));

router.post("/", asyncHandler(async (req, res) => {
  await ensure();
  const input = categorySchema.parse(req.body);
  const result = await query("insert into categories(name,description,image_url,status,group_id,sort_order) values($1,$2,$3,$4,$5,$6) returning *", [input.name,input.description || null,input.imageUrl || null,input.status,input.groupId,input.sortOrder]);
  res.status(201).json({ data: result.rows[0] });
}));

router.put("/:id", asyncHandler(async (req, res) => {
  await ensure();
  const input = categorySchema.parse(req.body);
  const result = await query("update categories set name=$2,description=$3,image_url=$4,status=$5,group_id=$6,sort_order=$7,updated_at=now() where id=$1 returning *", [req.params.id,input.name,input.description || null,input.imageUrl || null,input.status,input.groupId,input.sortOrder]);
  if (!result.rowCount) return res.status(404).json({ message: "Category not found" });
  res.json({ data: result.rows[0] });
}));

router.delete("/:id", asyncHandler(async (req, res) => {
  await ensure();
  const count = await query("select count(*)::int as count from plants where category_id=$1", [req.params.id]);
  if (count.rows[0].count > 0) return res.status(409).json({ message: "This category still contains products. Move those products before deleting it." });
  const result = await query("delete from categories where id=$1 returning id", [req.params.id]);
  if (!result.rowCount) return res.status(404).json({ message: "Category not found" });
  res.json({ message: "Category deleted" });
}));

export default router;
