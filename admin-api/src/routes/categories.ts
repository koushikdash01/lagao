import { Router } from "express";
import { z } from "zod";
import { query } from "../config/db.js";
import { asyncHandler } from "../utils/asyncHandler.js";
const router=Router();
const groupSchema=z.object({name:z.string().min(2),description:z.string().optional().nullable(),imageUrl:z.string().url().optional().nullable()});
const categorySchema=groupSchema.extend({groupId:z.string().uuid()});
const ensure=()=>query(`
 create table if not exists catalogue_groups(id uuid primary key default gen_random_uuid(),name text not null unique,description text,image_url text,status text not null default 'active',created_at timestamptz not null default now(),updated_at timestamptz not null default now());
 alter table categories add column if not exists group_id uuid references catalogue_groups(id) on delete restrict;
 insert into catalogue_groups(name,description) values ('Plants','Plants for indoor and outdoor spaces'),('Seeds','Vegetable, flower and other seeds'),('Compost','Organic compost and soil nutrition') on conflict(name) do nothing;
 update categories c set group_id=g.id from catalogue_groups g where c.group_id is null and (
  (lower(c.name) like '%seed%' and g.name='Seeds') or
  (lower(c.name) like '%compost%' and g.name='Compost') or
  (g.name='Plants' and lower(c.name) not like '%seed%' and lower(c.name) not like '%compost%')
 );
`).catch(e=>console.error("Catalogue hierarchy migration:",e.message));
void ensure();
router.get("/groups",asyncHandler(async(_req,res)=>{await ensure();const r=await query("select g.*,count(distinct c.id)::int as category_count from catalogue_groups g left join categories c on c.group_id=g.id group by g.id order by g.name");res.json({data:r.rows});}));
router.post("/groups",asyncHandler(async(req,res)=>{await ensure();const x=groupSchema.parse(req.body);const r=await query("insert into catalogue_groups(name,description,image_url) values($1,$2,$3) returning *",[x.name,x.description||null,x.imageUrl||null]);res.status(201).json({data:r.rows[0]});}));
router.put("/groups/:id",asyncHandler(async(req,res)=>{const x=groupSchema.parse(req.body);const r=await query("update catalogue_groups set name=$2,description=$3,image_url=$4,updated_at=now() where id=$1 returning *",[req.params.id,x.name,x.description||null,x.imageUrl||null]);if(!r.rowCount)return res.status(404).json({message:"Group not found"});res.json({data:r.rows[0]});}));
router.delete("/groups/:id",asyncHandler(async(req,res)=>{const r=await query("select count(*)::int n from categories where group_id=$1",[req.params.id]);if(r.rows[0].n)return res.status(409).json({message:"Move or delete its categories before deleting this group."});await query("delete from catalogue_groups where id=$1",[req.params.id]);res.json({message:"Group deleted"});}));
router.get("/",asyncHandler(async(_req,res)=>{await ensure();const r=await query("select c.*,g.name as group_name from categories c left join catalogue_groups g on g.id=c.group_id order by c.name");res.json({data:r.rows});}));
router.post("/",asyncHandler(async(req,res)=>{await ensure();const x=categorySchema.parse(req.body);const r=await query("insert into categories(name,description,image_url,status,group_id) values($1,$2,$3,'active',$4) returning *",[x.name,x.description||null,x.imageUrl||null,x.groupId]);res.status(201).json({data:r.rows[0]});}));
router.put("/:id",asyncHandler(async(req,res)=>{const x=categorySchema.parse(req.body);const r=await query("update categories set name=$2,description=$3,image_url=$4,group_id=$5,updated_at=now() where id=$1 returning *",[req.params.id,x.name,x.description||null,x.imageUrl||null,x.groupId]);if(!r.rowCount)return res.status(404).json({message:"Category not found"});res.json({data:r.rows[0]});}));
router.delete("/:id",asyncHandler(async(req,res)=>{const linked=await query<{count:string}>("select count(*)::text as count from plants where category_id=$1",[req.params.id]);if(Number(linked.rows[0]?.count||0)>0)return res.status(409).json({message:"This category still contains products. Reassign those products before deleting it."});await query("delete from categories where id=$1",[req.params.id]);res.json({message:"Category deleted"});}));
export default router;
