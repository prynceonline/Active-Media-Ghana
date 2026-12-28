-- SM FOOD Ghana: complete design-reference taxonomy and public Google Maps links.
-- Public map listings are discovery links only; they do not imply a restaurant partnership.
alter table public.sm_food_restaurants
  add column if not exists google_locations jsonb not null default '[]'::jsonb,
  add column if not exists last_location_checked_at timestamptz;

alter table public.food_connect_restaurant_directory
  add column if not exists google_locations jsonb not null default '[]'::jsonb,
  add column if not exists location_source_url text,
  add column if not exists last_location_checked_at timestamptz;

-- Ensure every published brand has all eleven reference categories.
insert into public.sm_food_brand_assets (restaurant_id,asset_type,title,source_url,usage_status,is_published)
select r.id,a.asset_type,a.title,r.official_website,
       case when r.official_website is not null then 'reference_only' else 'awaiting_permission' end,true
from public.sm_food_restaurants r
cross join (values
 ('logo','Official logo & wordmark'),('colour_palette','Brand colours & typography'),
 ('storefront','Shopfront & exterior signage'),('interior','Restaurant interior & dining'),
 ('counter_screen','Counter, POS & ordering screens'),('menu','Menus, menu boards & current prices'),
 ('food_photography','Food photography & presentation'),('packaging','Boxes, cups, bags & packaging'),
 ('uniform','Staff uniforms & delivery gear'),('website','Official website storefront'),
 ('mobile_app','Mobile app & digital ordering')
) a(asset_type,title)
where not exists(select 1 from public.sm_food_brand_assets x where x.restaurant_id=r.id and x.asset_type=a.asset_type);

-- Official menu/storefront entry points. These are external links; central ordering stays gated
-- until the restaurant has explicitly authorised SM FOOD and published its menu.
update public.sm_food_restaurants set official_order_url=case slug
 when 'kfc-ghana' then 'https://www.kfc.com.gh/en/menu'
 when 'papaye' then 'https://www.papayegroup.com/menu'
 when 'papas-pizza' then 'https://www.papaspizzaghana.com/stores'
 when 'eddys-pizza' then 'https://www.eddyspizza.com/menu'
 when 'pizzaman-chickenman' then 'https://www.pizzamanchickenman.com/outlets'
 when 'frankies' then 'https://frankies.com.gh/menu' else official_order_url end
where slug in ('kfc-ghana','papaye','papas-pizza','eddys-pizza','pizzaman-chickenman','frankies');

update public.food_connect_restaurant_directory
set official_ordering_url=case slug
 when 'kfc' then 'https://www.kfc.com.gh/en/menu'
 when 'papaye' then 'https://www.papayegroup.com/menu'
 when 'papas-pizza' then 'https://www.papaspizzaghana.com/stores'
 when 'eddys-pizza' then 'https://www.eddyspizza.com/menu'
 when 'pizzaman-chickenman' then 'https://chrisb.app/menu/category/packages'
 when 'frankies' then 'https://frankies.com.gh/menu'
 else official_ordering_url end
where slug in ('kfc','papaye','papas-pizza','eddys-pizza','pizzaman-chickenman','frankies');

-- Google Place IDs and branch addresses returned by public Google Business listings.
-- Keep them as map links in the directory; do not create authorised branch/vendor records.
update public.food_connect_restaurant_directory set
 google_locations='[{"branch":"KFC Weija","address":"N1 / SSNIT Road, Accra, Ghana","phone":"+233 59 394 2759","google_place_id":"ChIJ23NDUUBDIBARAedsXGX2mNY","maps_url":"https://www.google.com/maps/search/?api=1&query=KFC+Weija+N1+SSNIT+Road+Accra+Ghana&query_place_id=ChIJ23NDUUBDIBARAedsXGX2mNY"},{"branch":"KFC Kwashieman","address":"Kwashieman Junction, N1, Accra, Ghana","phone":"+233 59 406 2648","google_place_id":"ChIJCTNKs1GZ3w8R6yBrvqAvaL8","maps_url":"https://www.google.com/maps/search/?api=1&query=KFC+Kwashieman+Accra+Ghana&query_place_id=ChIJCTNKs1GZ3w8R6yBrvqAvaL8"}]'::jsonb,
 location_source_url='Google Maps public business listings; checked 2026-12-28',last_location_checked_at=now()
where slug='kfc';

update public.food_connect_restaurant_directory set
 google_locations='[{"branch":"Papaye Weija","address":"Adjacent to West Hills Mall, Weija-Bortianor, Accra, Ghana","phone":"+233 50 660 4535","google_place_id":"ChIJd6zPgEmZ3w8RlqAEQRUHzz0","maps_url":"https://www.google.com/maps/search/?api=1&query=Papaye+Weija+West+Hills+Mall+Accra+Ghana&query_place_id=ChIJd6zPgEmZ3w8RlqAEQRUHzz0"},{"branch":"Papaye Lapaz","address":"1st Abete Link, Lapaz, Accra, Ghana","phone":"+233 50 025 8229","google_place_id":"ChIJAxw7XHOZ3w8RPlz286bWKzg","maps_url":"https://www.google.com/maps/search/?api=1&query=Papaye+Lapaz+Accra+Ghana&query_place_id=ChIJAxw7XHOZ3w8RPlz286bWKzg"}]'::jsonb,
 location_source_url='Google Maps public business listings; checked 2026-12-28',last_location_checked_at=now()
where slug='papaye';

update public.food_connect_restaurant_directory set
 google_locations='[{"branch":"Papa’s Pizza Weija","address":"Near West Hills Mall, Mile 11, Accra, Ghana","phone":"+233 56 060 0761","google_place_id":"ChIJ3zVn4cSj3w8RT-H6wnfiid8","maps_url":"https://www.google.com/maps/search/?api=1&query=Papas+Pizza+Weija+Mile+11+Accra+Ghana&query_place_id=ChIJ3zVn4cSj3w8RT-H6wnfiid8"}]'::jsonb,
 location_source_url='Google Maps public business listing; checked 2026-12-28',last_location_checked_at=now()
where slug='papas-pizza';

update public.food_connect_restaurant_directory set
 google_locations='[{"branch":"Eddy’s Pizza Weija","address":"HM88+94G, Weija, Accra, Ghana","phone":"+233 50 755 8003","google_place_id":"ChIJ2bfqN6Wj3w8REfnqllYpWeo","maps_url":"https://www.google.com/maps/search/?api=1&query=Eddys+Pizza+Weija+Accra+Ghana&query_place_id=ChIJ2bfqN6Wj3w8REfnqllYpWeo"},{"branch":"Eddy’s Pizza Kwashieman","address":"N1, Kwashieman, Accra, Ghana","phone":"+233 27 113 3397","google_place_id":"ChIJQzvCOvKZ3w8Ru6ZukDZYiPs","maps_url":"https://www.google.com/maps/search/?api=1&query=Eddys+Pizza+Kwashieman+Accra+Ghana&query_place_id=ChIJQzvCOvKZ3w8Ru6ZukDZYiPs"}]'::jsonb,
 location_source_url='Google Maps public business listings; checked 2026-12-28',last_location_checked_at=now()
where slug='eddys-pizza';

update public.food_connect_restaurant_directory set
 google_locations='[{"branch":"Pizzaman Chickenman Weija","address":"Adjacent University College of Management Studies, SCC Junction, Accra, Ghana","phone":"+233 30 275 3430","google_place_id":"ChIJZ9rrjOOj3w8RA4AT7vVPzAA","maps_url":"https://www.google.com/maps/search/?api=1&query=Pizzaman+Chickenman+Weija+SCC+Junction+Accra+Ghana&query_place_id=ChIJZ9rrjOOj3w8RA4AT7vVPzAA"}]'::jsonb,
 location_source_url='Google Maps public business listing; checked 2026-12-28',last_location_checked_at=now()
where slug='pizzaman-chickenman';

update public.food_connect_restaurant_directory set
 google_locations='[{"branch":"Chicken Inn West Hills Mall","address":"GMV4+RHX, Mile 11, Accra, Ghana","phone":"+233 59 381 6685","google_place_id":"ChIJT-ktaNy83w8RvJCvM-SWzKA","maps_url":"https://www.google.com/maps/search/?api=1&query=Chicken+Inn+West+Hills+Mall+Accra+Ghana&query_place_id=ChIJT-ktaNy83w8RvJCvM-SWzKA"}]'::jsonb,
 location_source_url='Google Maps public business listing; checked 2026-12-28',last_location_checked_at=now()
where slug='chicken-inn';

update public.food_connect_restaurant_directory set
 google_locations='[{"branch":"Barcelos West Hills Mall","address":"GMV4+VG4, Mile 11, Accra, Ghana","phone":"+233 50 297 0053","google_place_id":"ChIJDVnmZ9y83w8Rco_B8HMFj3g","maps_url":"https://www.google.com/maps/search/?api=1&query=Barcelos+West+Hills+Mall+Accra+Ghana&query_place_id=ChIJDVnmZ9y83w8Rco_B8HMFj3g"}]'::jsonb,
 location_source_url='Google Maps public business listing; checked 2026-12-28',last_location_checked_at=now()
where slug='barcelos';

-- Mirror the same public discovery links into the brand-archive records used by /brandbook.html.
update public.sm_food_restaurants set
 google_locations=case slug
 when 'kfc-ghana' then '[{"branch":"KFC Weija","address":"N1 / SSNIT Road, Accra, Ghana","phone":"+233 59 394 2759","google_place_id":"ChIJ23NDUUBDIBARAedsXGX2mNY","maps_url":"https://www.google.com/maps/search/?api=1&query=KFC+Weija+N1+SSNIT+Road+Accra+Ghana&query_place_id=ChIJ23NDUUBDIBARAedsXGX2mNY"},{"branch":"KFC Kwashieman","address":"Kwashieman Junction, N1, Accra, Ghana","phone":"+233 59 406 2648","google_place_id":"ChIJCTNKs1GZ3w8R6yBrvqAvaL8","maps_url":"https://www.google.com/maps/search/?api=1&query=KFC+Kwashieman+Accra+Ghana&query_place_id=ChIJCTNKs1GZ3w8R6yBrvqAvaL8"}]'::jsonb
 when 'papaye' then '[{"branch":"Papaye Weija","address":"Adjacent to West Hills Mall, Weija-Bortianor, Accra, Ghana","phone":"+233 50 660 4535","google_place_id":"ChIJd6zPgEmZ3w8RlqAEQRUHzz0","maps_url":"https://www.google.com/maps/search/?api=1&query=Papaye+Weija+West+Hills+Mall+Accra+Ghana&query_place_id=ChIJd6zPgEmZ3w8RlqAEQRUHzz0"},{"branch":"Papaye Lapaz","address":"1st Abete Link, Lapaz, Accra, Ghana","phone":"+233 50 025 8229","google_place_id":"ChIJAxw7XHOZ3w8RPlz286bWKzg","maps_url":"https://www.google.com/maps/search/?api=1&query=Papaye+Lapaz+Accra+Ghana&query_place_id=ChIJAxw7XHOZ3w8RPlz286bWKzg"}]'::jsonb
 when 'papas-pizza' then '[{"branch":"Papa’s Pizza Weija","address":"Near West Hills Mall, Mile 11, Accra, Ghana","phone":"+233 56 060 0761","google_place_id":"ChIJ3zVn4cSj3w8RT-H6wnfiid8","maps_url":"https://www.google.com/maps/search/?api=1&query=Papas+Pizza+Weija+Mile+11+Accra+Ghana&query_place_id=ChIJ3zVn4cSj3w8RT-H6wnfiid8"}]'::jsonb
 when 'eddys-pizza' then '[{"branch":"Eddy’s Pizza Weija","address":"HM88+94G, Weija, Accra, Ghana","phone":"+233 50 755 8003","google_place_id":"ChIJ2bfqN6Wj3w8REfnqllYpWeo","maps_url":"https://www.google.com/maps/search/?api=1&query=Eddys+Pizza+Weija+Accra+Ghana&query_place_id=ChIJ2bfqN6Wj3w8REfnqllYpWeo"},{"branch":"Eddy’s Pizza Kwashieman","address":"N1, Kwashieman, Accra, Ghana","phone":"+233 27 113 3397","google_place_id":"ChIJQzvCOvKZ3w8Ru6ZukDZYiPs","maps_url":"https://www.google.com/maps/search/?api=1&query=Eddys+Pizza+Kwashieman+Accra+Ghana&query_place_id=ChIJQzvCOvKZ3w8Ru6ZukDZYiPs"}]'::jsonb
 when 'pizzaman-chickenman' then '[{"branch":"Pizzaman Chickenman Weija","address":"Adjacent University College of Management Studies, SCC Junction, Accra, Ghana","phone":"+233 30 275 3430","google_place_id":"ChIJZ9rrjOOj3w8RA4AT7vVPzAA","maps_url":"https://www.google.com/maps/search/?api=1&query=Pizzaman+Chickenman+Weija+SCC+Junction+Accra+Ghana&query_place_id=ChIJZ9rrjOOj3w8RA4AT7vVPzAA"}]'::jsonb
 when 'chicken-inn' then '[{"branch":"Chicken Inn West Hills Mall","address":"GMV4+RHX, Mile 11, Accra, Ghana","phone":"+233 59 381 6685","google_place_id":"ChIJT-ktaNy83w8RvJCvM-SWzKA","maps_url":"https://www.google.com/maps/search/?api=1&query=Chicken+Inn+West+Hills+Mall+Accra+Ghana&query_place_id=ChIJT-ktaNy83w8RvJCvM-SWzKA"}]'::jsonb
 when 'barcelos' then '[{"branch":"Barcelos West Hills Mall","address":"GMV4+VG4, Mile 11, Accra, Ghana","phone":"+233 50 297 0053","google_place_id":"ChIJDVnmZ9y83w8Rco_B8HMFj3g","maps_url":"https://www.google.com/maps/search/?api=1&query=Barcelos+West+Hills+Mall+Accra+Ghana&query_place_id=ChIJDVnmZ9y83w8Rco_B8HMFj3g"}]'::jsonb
 else google_locations end,
 last_location_checked_at=now(),updated_at=now()
where slug in ('kfc-ghana','papaye','papas-pizza','eddys-pizza','pizzaman-chickenman','chicken-inn','barcelos');
