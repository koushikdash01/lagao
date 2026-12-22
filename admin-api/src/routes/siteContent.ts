import { Router } from "express";
import { z } from "zod";
import { query } from "../config/db.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const defaultHomeContent = {
  heroSlides: [
    { id: "plants", name: "Plants", kind: "plant", title: "A little more green. A lot more life.", detail: "Find plants for your home, balcony and garden.", image: "https://images.unsplash.com/photo-1497250681960-ef046c08a56e?q=90&w=2200&auto=format&fit=crop", buttonLabel: "Shop Plants", isActive: true, sortOrder: 0 },
    { id: "seeds", name: "Seeds", kind: "seed", title: "Every garden begins somewhere.", detail: "Start small, sow a seed and see where it takes you.", image: "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?q=90&w=2200&auto=format&fit=crop", buttonLabel: "Shop Seeds", isActive: true, sortOrder: 1 },
    { id: "compost", name: "Compost", kind: "compost", title: "Better soil. Healthier growing.", detail: "Give your plants the care that begins beneath the surface.", image: "https://images.unsplash.com/photo-1589923188900-85dae523342b?q=90&w=2200&auto=format&fit=crop", buttonLabel: "Shop Compost", isActive: true, sortOrder: 2 }
  ],
  sections: {
    seasonal: { eyebrow: "For this season · West Bengal", title: "In season, right now.", subtitle: "Winter-friendly plants and seeds, alongside compost for preparing and feeding your soil.", enabled: true },
    beginner: { eyebrow: "Easy does it", title: "Easy for beginners.", subtitle: "Approachable plants and seeds for your first windowsill, balcony or garden bed.", enabled: true },
    categories: { eyebrow: "Explore the catalogue", title: "Shop by category.", subtitle: "Go straight to the collection you're looking for.", enabled: true },
    garden: { eyebrow: "A little more personal", title: "From our garden to yours.", subtitle: "Lagao grows from a real garden in Bankura. Some things are grown here, some are carefully sourced, and everything is chosen with growing in mind.", image: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?q=90&w=1800&auto=format&fit=crop", enabled: true }
  }
};

export const defaultAboutContent = {
  eyebrow: "A LITTLE MORE ABOUT LAGAO",
  title: "A garden that happens to sell things online.",
  subtitle: "Lagao began with a simple thought: the joy of growing something should be easier to bring home.",
  heroImage: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?q=90&w=2000&auto=format&fit=crop",
  intro: "Rooted in Bankura, West Bengal, Lagao brings together plants, seeds and growing essentials for people who want to make a little more room for green.",
  sections: [
    { id: "roots", eyebrow: "WHERE IT BEGINS", title: "Not a warehouse. A growing place.", body: "Lagao is shaped by the everyday rhythm of a garden: preparing soil, tending plants, learning what works, and starting again when it doesn't. That practical connection to growing is the starting point for what we offer.", image: "https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?q=85&w=1400&auto=format&fit=crop", layout: "image-left" },
    { id: "selection", eyebrow: "WHAT YOU'LL FIND", title: "Useful things for real gardens.", body: "Plants for homes and balconies. Seeds for the next growing season. Compost and soil essentials that support healthy growth. The catalogue will evolve, but the aim stays simple: make choosing and growing feel less complicated.", image: "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?q=85&w=1400&auto=format&fit=crop", layout: "image-right" },
    { id: "care", eyebrow: "HOW WE THINK", title: "Thoughtful, practical, and always learning.", body: "We believe in clear product information, honest availability, sensible growing guidance and careful packing. Not every product is grown by us; when something is sourced or prepared, we want to be clear about it.", image: "https://images.unsplash.com/photo-1589923188900-85dae523342b?q=85&w=1400&auto=format&fit=crop", layout: "image-left" }
  ],
  closingTitle: "Make room for something growing.",
  closingBody: "Start with one plant, one packet of seeds, or one small corner of your home.",
  ctaLabel: "Explore the catalogue",
  ctaUrl: "/catalog"
};

const router = Router();
let cmsReady: Promise<void> | null = null;
export const ensureStorefrontCms = () => cmsReady ??= (async () => {
  await query(`
    create table if not exists site_content (
      content_key text primary key,
      content_json jsonb not null default '{}'::jsonb,
      updated_at timestamptz not null default now()
    );
    create table if not exists catalogue_groups (id uuid primary key default gen_random_uuid(), name text not null unique, description text, image_url text, status text not null default 'active', sort_order integer not null default 0, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
    alter table categories add column if not exists group_id uuid references catalogue_groups(id) on delete restrict;
    alter table catalogue_groups add column if not exists sort_order integer not null default 0;
    insert into catalogue_groups(name,description,sort_order) values ('Plants','Plants for indoor and outdoor spaces',0),('Seeds','Vegetable, flower and other seeds',1),('Compost','Organic compost and soil nutrition',2) on conflict(name) do nothing;
    update categories c set group_id=g.id from catalogue_groups g where c.group_id is null and ((lower(c.name) like '%seed%' and g.name='Seeds') or (lower(c.name) like '%compost%' and g.name='Compost') or (g.name='Plants' and lower(c.name) not like '%seed%' and lower(c.name) not like '%compost%'));
    alter table plants add column if not exists product_kind text not null default 'plant';
    alter table plants add column if not exists unit_label text not null default 'piece';
    alter table plants add column if not exists sku text;
    alter table plants add column if not exists is_featured boolean not null default false;
    alter table plants add column if not exists is_published boolean not null default true;
    alter table plants add column if not exists is_seasonal boolean not null default false;
    alter table plants add column if not exists is_beginner_friendly boolean not null default false;
    alter table plants add column if not exists sort_order integer not null default 0;
    alter table categories add column if not exists sort_order integer not null default 0;
    alter table catalogue_groups add column if not exists sort_order integer not null default 0;
  `);
  await query("insert into site_content(content_key,content_json) values ('home',$1::jsonb),('about',$2::jsonb) on conflict(content_key) do nothing", [JSON.stringify(defaultHomeContent), JSON.stringify(defaultAboutContent)]);
  await query("create table if not exists site_migrations(migration_key text primary key, applied_at timestamptz not null default now())");
  const migration = await query("insert into site_migrations(migration_key) values ('demo_collection_flags_and_categories_v1') on conflict do nothing returning migration_key");
  const groupOrderMigration = await query("insert into site_migrations(migration_key) values ('catalogue_group_order_v1') on conflict do nothing returning migration_key");
  if (groupOrderMigration.rowCount) await query("update catalogue_groups set sort_order=case name when 'Plants' then 0 when 'Seeds' then 1 when 'Compost' then 2 else sort_order end where name in ('Plants','Seeds','Compost')");
  if (migration.rowCount) {
    await query("update plants set is_seasonal=true where sku ilike 'DEMO-SEASON-%'; update plants set is_beginner_friendly=true where sku ilike 'DEMO-BEGINNER-%'; update plants set category_id=(select id from categories where lower(name)='flowering plants' limit 1) where category_id is null and lower(name) in ('calendula plant','marigold plant'); update plants set category_id=(select id from categories where lower(name)='indoor plants' limit 1) where category_id is null and lower(name)='peace lily'");
  }
})();

router.get("/", asyncHandler(async (_req, res) => {
  await ensureStorefrontCms();
  const result = await query("select content_key, content_json, updated_at from site_content order by content_key");
  res.json({ data: result.rows });
}));

router.get("/:key", asyncHandler(async (req, res) => {
  await ensureStorefrontCms();
  const result = await query("select content_key, content_json, updated_at from site_content where content_key=$1", [req.params.key]);
  res.json({ data: result.rows[0] || null });
}));

router.put("/:key", asyncHandler(async (req, res) => {
  await ensureStorefrontCms();
  const input = z.object({ content: z.record(z.string(), z.unknown()) }).parse(req.body);
  const result = await query(
    "insert into site_content(content_key,content_json,updated_at) values($1,$2::jsonb,now()) on conflict(content_key) do update set content_json=excluded.content_json,updated_at=now() returning content_key,content_json,updated_at",
    [req.params.key, JSON.stringify(input.content)]
  );
  res.json({ data: result.rows[0] });
}));

export default router;
