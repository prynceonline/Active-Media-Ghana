-- Add additional Ghana food brands to the existing Food Connect directory.
-- All new entries remain prospects until a real business authorises its listing and menu.
insert into public.food_connect_restaurant_directory(name,slug,cuisine_categories,listing_status,public_description,official_ordering_url)
values
('Debonairs Pizza','debonairs-pizza',array['pizza','fast food'],'prospect','Restaurant directory profile. Current Ghana menu and ordering partnership are not yet confirmed.',null),
('Pizza Hut Ghana','pizza-hut-ghana',array['pizza','pasta','wings'],'prospect','Restaurant directory profile. Use the official website for current menu and branch details.','https://www.pizzahut.com.gh/'),
('Cheezzy Pizza','cheezzy-pizza',array['pizza','fast food'],'prospect','Restaurant directory profile. Current Ghana menu and ordering partnership are not yet confirmed.',null),
('Marwako','marwako',array['shawarma','Middle Eastern','grills'],'prospect','Restaurant directory profile. Current menu and ordering partnership are not yet confirmed.',null),
('Starbites','starbites',array['grills','rice','chicken'],'prospect','Restaurant directory profile. Current menu and ordering partnership are not yet confirmed.',null),
('Noble House','noble-house',array['Chinese','Asian cuisine'],'prospect','Restaurant directory profile. Current menu and ordering partnership are not yet confirmed.',null),
('RocoMamas','rocomamas',array['burgers','ribs','grills'],'prospect','Restaurant directory profile. Current Ghana menu and ordering partnership are not yet confirmed.',null),
('Pizza Inn','pizza-inn',array['pizza','sides'],'prospect','Restaurant directory profile. Current Ghana menu and ordering partnership are not yet confirmed.',null),
('Chicken Republic','chicken-republic',array['chicken','rice','burgers'],'prospect','Restaurant directory profile. Current Ghana menu and ordering partnership are not yet confirmed.',null)
on conflict(slug) do nothing;