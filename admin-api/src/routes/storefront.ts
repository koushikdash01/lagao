import { Router } from "express";
import { query } from "../config/db.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { getPagination } from "../utils/pagination.js";
import { defaultHomeContent, defaultAboutContent, ensureStorefrontCms } from "./siteContent.js";

const router = Router();

router.get("/content/:key", asyncHandler(async (req, res) => {
  await ensureStorefrontCms();
  const result = await query("select content_json from site_content where content_key=$1", [req.params.key]);
  const fallback = req.params.key === "about" ? defaultAboutContent : req.params.key === "home" ? defaultHomeContent : null;
  res.json({ data: result.rows[0]?.content_json ?? fallback });
}));

router.get("/pages/:slug", asyncHandler(async (req, res) => {
  await ensureStorefrontCms();
  const result = await query("select content_json from site_content where content_key=$1", [req.params.slug]);
  res.json({ data: result.rows[0]?.content_json ?? null });
}));

router.get("/catalogue", asyncHandler(async (_req, res) => {
  await ensureStorefrontCms();
  const [groups, categories] = await Promise.all([
    query("select g.*, count(distinct c.id)::int as category_count from catalogue_groups g left join categories c on c.group_id=g.id and c.status='active' where g.status='active' group by g.id order by g.sort_order,g.name"),
    query("select c.*, g.name as group_name from categories c left join catalogue_groups g on g.id=c.group_id where c.status='active' order by c.sort_order,c.name")
  ]);
  res.json({ data: { groups: groups.rows, categories: categories.rows } });
}));

router.get("/homepage", asyncHandler(async (_req, res) => {
  await ensureStorefrontCms();
  const [featured, bestSellers, categories, banners, content] = await Promise.all([
    query("select p.*, c.name as category_name, c.group_id, (select image_url from plant_images where plant_id=p.id order by sort_order limit 1) as image_url from plants p left join categories c on c.id=p.category_id where p.is_featured=true and p.is_published=true and p.status='available' order by p.sort_order,p.created_at desc limit 8"),
    query("select p.*, c.name as category_name, c.group_id, (select image_url from plant_images where plant_id=p.id order by sort_order limit 1) as image_url from plants p left join categories c on c.id=p.category_id where p.is_published=true and p.status='available' order by p.sort_order,p.created_at desc limit 100"),
    query("select * from categories where status='active' order by sort_order,name"),
    query("select * from banners where is_active=true order by sort_order asc limit 5"),
    query("select content_json from site_content where content_key='home'")
  ]);
  res.json({ hero: (content.rows[0]?.content_json ?? defaultHomeContent).heroSlides, featured: featured.rows, bestSellers: bestSellers.rows, categories: categories.rows, banners: banners.rows, content: content.rows[0]?.content_json ?? defaultHomeContent });
}));

router.get("/plants", asyncHandler(async (req, res) => {
  const { page, limit, offset } = getPagination(req.query);
  // Short public cache reduces repeat database round-trips while keeping admin
  // catalogue edits visible quickly.
  res.setHeader("Cache-Control", "public, max-age=15, stale-while-revalidate=30");
  await ensureStorefrontCms();
  const search = `%${String(req.query.search ?? "")}%`;
  const categoryId = req.query.categoryId ? String(req.query.categoryId) : null;
  const kind = req.query.kind ? String(req.query.kind) : null;
  const minPrice = Number(req.query.minPrice ?? 0);
  const maxPrice = Number(req.query.maxPrice ?? 999999);
  const result = await query(
    `select p.*, c.name as category_name, c.group_id, g.name as group_name,
      images.image_url, images.gallery_images
     from plants p
     left join categories c on c.id=p.category_id
     left join catalogue_groups g on g.id=c.group_id
     left join lateral (
       select
         (array_agg(pi.image_url order by pi.sort_order asc))[1] as image_url,
         coalesce(json_agg(pi.image_url order by pi.sort_order asc) filter (where pi.image_url is not null), '[]'::json) as gallery_images
       from plant_images pi where pi.plant_id=p.id
     ) images on true
     where p.is_published=true and p.status='available'
       and (p.name ilike $1 or coalesce(p.scientific_name,'') ilike $1)
       and ($2::uuid is null or p.category_id=$2)
       and ($3::text is null or p.product_kind=$3)
       and p.price between $4 and $5
     order by p.sort_order asc,p.created_at desc
     limit $6 offset $7`,
    [search, categoryId, kind, minPrice, maxPrice, limit, offset]
  );
  res.json({ data: result.rows, pagination: { page, limit } });
}));

router.get("/categories", asyncHandler(async (_req, res) => {
  await ensureStorefrontCms();
  const result = await query("select c.*, g.name as group_name from categories c left join catalogue_groups g on g.id=c.group_id where c.status='active' order by c.sort_order,c.name");
  res.json({ data: result.rows });
}));

export default router;
