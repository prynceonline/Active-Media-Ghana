-- SM FOOD schema for the ACTIVE Supabase project. All objects are namespaced and additive.
create table if not exists public.sm_food_restaurants (
 id uuid primary key default gen_random_uuid(), slug text unique not null, name text not null, category text not null default 'other', description text, brand_primary text, official_website text, official_order_url text, phone text, address text, city text default 'Accra', region text default 'Greater Accra', delivery_available boolean not null default false, pickup_available boolean not null default true, delivery_fee numeric(10,2) not null default 0 check(delivery_fee>=0), ordering_enabled boolean not null default false, is_verified boolean not null default false, partnership_status text not null default 'directory_only' check(partnership_status in ('directory_only','contacted','pending_authorisation','authorised','suspended')), is_published boolean not null default true, display_order integer not null default 100, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.sm_food_menu_items (
 id uuid primary key default gen_random_uuid(), restaurant_id uuid not null references public.sm_food_restaurants(id) on delete cascade, name text not null, description text, category text not null default 'mains', price numeric(10,2), currency text not null default 'GHS', image_url text, source_url text, last_verified_at timestamptz, is_available boolean not null default false, is_published boolean not null default false, display_order integer not null default 100, created_at timestamptz not null default now(), updated_at timestamptz not null default now(), check(price is null or price>=0)
);
create table if not exists public.sm_food_brand_assets (
 id uuid primary key default gen_random_uuid(), restaurant_id uuid not null references public.sm_food_restaurants(id) on delete cascade, asset_type text not null check(asset_type in ('logo','colour_palette','storefront','interior','counter_screen','menu','food_photography','packaging','uniform','website','mobile_app')), title text not null, asset_url text, source_url text, usage_status text not null default 'reference_only' check(usage_status in ('reference_only','licensed','permission_granted','awaiting_permission','not_for_reuse')), notes text, is_published boolean not null default true, created_at timestamptz not null default now()
);
create table if not exists public.sm_food_orders (
 id uuid primary key default gen_random_uuid(), public_code text unique not null, restaurant_id uuid not null references public.sm_food_restaurants(id), customer_name text not null, customer_phone text not null, order_type text not null check(order_type in ('delivery','pickup')), delivery_address text, landmark text, customer_notes text, payment_method text not null check(payment_method in ('cash_on_delivery','pay_at_pickup')), subtotal numeric(10,2) not null check(subtotal>=0), delivery_fee numeric(10,2) not null default 0 check(delivery_fee>=0), total numeric(10,2) not null check(total>=0), status text not null default 'pending_restaurant_confirmation' check(status in ('pending_restaurant_confirmation','accepted','preparing','ready','out_for_delivery','completed','cancelled')), created_at timestamptz not null default now()
);
create table if not exists public.sm_food_order_items (
 id uuid primary key default gen_random_uuid(), order_id uuid not null references public.sm_food_orders(id) on delete cascade, menu_item_id uuid references public.sm_food_menu_items(id), item_name text not null, unit_price numeric(10,2) not null check(unit_price>=0), quantity integer not null check(quantity between 1 and 20), line_total numeric(10,2) not null check(line_total>=0)
);
create index if not exists sm_food_restaurants_public_idx on public.sm_food_restaurants(is_published,display_order);
create index if not exists sm_food_menu_public_idx on public.sm_food_menu_items(restaurant_id,is_published,is_available);
create index if not exists sm_food_orders_created_idx on public.sm_food_orders(created_at desc);
create index if not exists sm_food_orders_restaurant_idx on public.sm_food_orders(restaurant_id,status,created_at desc);
alter table public.sm_food_restaurants enable row level security;
alter table public.sm_food_menu_items enable row level security;
alter table public.sm_food_brand_assets enable row level security;
alter table public.sm_food_orders enable row level security;
alter table public.sm_food_order_items enable row level security;
grant select on public.sm_food_restaurants,public.sm_food_menu_items,public.sm_food_brand_assets to anon,authenticated;
revoke all on public.sm_food_orders,public.sm_food_order_items from anon,authenticated;
grant all on public.sm_food_orders,public.sm_food_order_items to service_role;
drop policy if exists "SM Food public restaurants" on public.sm_food_restaurants;
create policy "SM Food public restaurants" on public.sm_food_restaurants for select to anon,authenticated using(is_published=true);
drop policy if exists "SM Food public menu" on public.sm_food_menu_items;
create policy "SM Food public menu" on public.sm_food_menu_items for select to anon,authenticated using(is_published=true and is_available=true and exists(select 1 from public.sm_food_restaurants r where r.id=restaurant_id and r.is_published=true));
drop policy if exists "SM Food public brand references" on public.sm_food_brand_assets;
create policy "SM Food public brand references" on public.sm_food_brand_assets for select to anon,authenticated using(is_published=true);
-- Seed directory profiles only; no restaurant is marked as an authorised ordering partner.
insert into public.sm_food_restaurants(slug,name,category,description,brand_primary,official_website,partnership_status,ordering_enabled,display_order) values
('kfc-ghana','KFC Ghana','chicken','Fried chicken, burgers, fries and family buckets.','#e5232b','https://www.kfc.com.gh/','directory_only',false,1),
('papaye','Papaye','chicken','Fried and grilled chicken, rice dishes, burgers and Ghanaian favourites.','#e3a326','https://www.papayegroup.com/','directory_only',false,2),
('pizzaman-chickenman','Pizzaman Chickenman','pizza','Pizza, wings, chicken and combo meals.','#d52d35','https://pizzaman.com.gh/','directory_only',false,3),
('chicken-inn','Chicken Inn','chicken','Chicken, chips, burgers and family meals.','#f5bd28',null,'directory_only',false,4),
('chicken-republic','Chicken Republic','chicken','Chicken, rice, burgers and combo meals.','#e52e37',null,'directory_only',false,5),
('burger-king-ghana','Burger King Ghana','burgers','Burgers, fries, chicken and drinks.','#e94b29',null,'directory_only',false,6),
('papas-pizza','Papa''s Pizza','pizza','Pizza, sides and family combos.','#c72d37','https://www.papaspizzaghana.com/','directory_only',false,7),
('eddys-pizza','Eddy''s Pizza','pizza','Pizza, chicken, rice and sides.','#e86b38','https://www.eddyspizza.com/','directory_only',false,8),
('pizza-inn','Pizza Inn','pizza','Pizza, sides and combo meals.','#cf2935',null,'directory_only',false,9),
('pizza-hut-ghana','Pizza Hut Ghana','pizza','Pizza, pasta, wings and sides.','#d72832','https://www.pizzahut.com.gh/','directory_only',false,10),
('debonairs-pizza','Debonairs Pizza','pizza','Pizza, sides and family deals.','#e3a52b',null,'directory_only',false,11),
('cheezzy-pizza','Cheezzy Pizza','pizza','Pizza and fast-food favourites.','#e5bd18',null,'directory_only',false,12),
('marwako','Marwako','grills','Middle Eastern and Ghanaian meals.','#3a8b68',null,'directory_only',false,13),
('frankies','Frankie''s','burgers','Burgers, pizza, fries and milkshakes.','#1d4c8d',null,'directory_only',false,14),
('starbites','Starbites','grills','Grilled chicken, rice, burgers and sides.','#d7a43a',null,'directory_only',false,15),
('barcelos','Barcelos','chicken','Flame-grilled chicken and sides.','#b52c34',null,'directory_only',false,16),
('noble-house','Noble House','ghanaian','Chinese and Asian cuisine.','#9b2434','https://www.noblehouseghana.com/','directory_only',false,17),
('rocomamas','RocoMamas','burgers','Smash burgers, ribs and sides.','#222222','https://rocomamas.com/gh/menu','directory_only',false,18),
('buka-restaurant','Buka Restaurant','ghanaian','Ghanaian and West African cuisine.','#9c6a3e','https://bukarestaurant.com/','directory_only',false,19),
('vida-e-caffe','Vida e Caffè','cafe','Coffee, sandwiches and pastries.','#d52e3b',null,'directory_only',false,20),
('auntie-munis-waakye','Auntie Muni''s Waakye','ghanaian','Waakye and local Ghanaian dishes.','#32834e',null,'directory_only',false,21),
('gold-coast-kenkey','Gold Coast Kenkey','ghanaian','Kenkey, fish and pepper.','#d5a13a',null,'directory_only',false,22),
('azmera-restaurant','Azmera Restaurant','ghanaian','Ghanaian buffet and local dishes.','#a86e38','https://www.azmerarestaurant.com/','directory_only',false,23),
('asanka-avenue','Asanka Avenue','ghanaian','Local Ghanaian cuisine.','#315c4b','https://asankaavenue.com/','directory_only',false,24),
('aristocrat','Aristocrat','grills','Grills and continental dishes.','#805239',null,'directory_only',false,25),
('king-pie','King Pie','cafe','Meat pies, chicken pies and savoury snacks.','#d72d35',null,'directory_only',false,26),
('munchys','Munchys','burgers','Burgers, shawarma and sandwiches.','#9b603c',null,'directory_only',false,27),
('admirals-ice-cream','Admiral''s Ice Cream','cafe','Ice cream and desserts.','#5e80c2',null,'directory_only',false,28),
('pinkberry','Pinkberry','cafe','Frozen yoghurt and toppings.','#d47e9d',null,'directory_only',false,29),
('perfect-touch','Perfect Touch','ghanaian','Fast food and restaurant meals.','#2782b7',null,'directory_only',false,30)
on conflict(slug) do update set description=excluded.description,official_website=coalesce(excluded.official_website,sm_food_restaurants.official_website),display_order=excluded.display_order;