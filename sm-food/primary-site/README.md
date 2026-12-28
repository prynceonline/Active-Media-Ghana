# SM FOOD Ghana — Primary Site

Production Wix Headless site:
https://headless-vjnigdqfwyp-prynceonline-140c.wix-site-host.com

The existing SM FOOD Ghana site was preserved. The new production pages are:
- /order.html — food directory, official ordering links, live partner menus, cart, email OTP checkout, and food-partner application.
- /brandbook.html — 32-brand reference archive with 11 asset categories per brand.
- / — original homepage, with new Order food and Brand showcase navigation.

## Existing backend (primary)
Supabase project: hgpiiwigenzggopznpwk
- Uses the existing food_connect_restaurant_directory, food_connect_vendors, food_connect_menu_items, food_connect_orders and food_connect_order_items tables.
- Uses the existing food_connect_create_order SQL RPC for authenticated orders.
- Customer email OTP is used before order placement.
- Cash-on-delivery is the only payment choice exposed in this first release. Delivery requires a vendor-configured delivery fee; pickup is enabled separately by an approved vendor.
- Vendor applications are inserted inactive and require admin review before orders can be accepted.

## Current launch state (2026-12-28)
- 32 restaurant directory profiles.
- 8 official menu/order links.
- 0 verified partners.
- 0 active delivery vendors.
- 0 available menu items.
- 0 placed orders.
- 0 uploaded restaurant logos and 0 uploaded storefront/cover photos.

The ordering interface is live, but central SM FOOD ordering cannot fulfil real orders until restaurant owners authorise their listings, activate vendor accounts, publish verified menus/prices and enable delivery. Customers can use the official menu/order links while onboarding proceeds. Delivery fees and online payments are not represented as free or active.

## Brand reference policy
Each brand keeps its own identity. The reference library covers logos, colours, storefronts, interiors, counter/POS screens, menus, food photography, packaging, uniforms, websites and apps. The live page currently shows the 11 collection slots; official logos and photographs have not yet been supplied or licensed. The colour accents are visual cues, not certified brand specifications. Do not copy proprietary websites, app screens or packaging artwork.

## Open-source stack
- Static HTML/CSS/JavaScript and installable PWA shell.
- Supabase Postgres, RLS, Auth and the existing Food Connect SQL order function.
- Supabase JavaScript client (MIT-licensed).
- Wix Headless static hosting.
- GitHub source branch: feature/sm-food-primary-ordering.

## Staging note
A separate Wix site was provisioned during setup as a staging copy:
https://headless-ugalljicmkf-prynceonline-140c.wix-site-host.com

The production site is the existing SM FOOD Ghana URL above. The separate sm_food_* database tables and sm-food-orders Edge Function are an unused staging experiment; the production order page uses food_connect_* instead.
