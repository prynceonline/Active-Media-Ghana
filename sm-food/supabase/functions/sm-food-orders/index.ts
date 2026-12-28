import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const reply = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...cors, "Content-Type": "application/json" } });
Deno.serve(async (req: Request) => {
 if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
 if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);
 try {
  const url = Deno.env.get("SUPABASE_URL"), serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !serviceKey) return reply({ error: "Order service is not configured" }, 503);
  const body = await req.json(), name = String(body.customer_name || "").trim(), phone = String(body.customer_phone || "").trim(), restaurantId = String(body.restaurant_id || "");
  const orderType = body.order_type === "pickup" ? "pickup" : "delivery", payment = body.payment_method === "pay_at_pickup" ? "pay_at_pickup" : "cash_on_delivery", items = Array.isArray(body.items) ? body.items : [];
  if (name.length < 2 || name.length > 100) return reply({ error: "Enter your full name." }, 400);
  if (phone.replace(/\D/g, "").length < 9 || phone.length > 25) return reply({ error: "Enter a valid phone number." }, 400);
  if (!restaurantId || items.length < 1 || items.length > 30) return reply({ error: "Your basket is empty or invalid." }, 400);
  if (orderType === "delivery" && !String(body.delivery_address || "").trim()) return reply({ error: "A delivery address is required." }, 400);
  const clean = items.map((x: any) => ({ id: String(x.menu_item_id || ""), quantity: Number(x.quantity) }));
  if (clean.some((x: any) => !/^[0-9a-f-]{36}$/i.test(x.id) || !Number.isInteger(x.quantity) || x.quantity < 1 || x.quantity > 20)) return reply({ error: "Invalid basket item." }, 400);
  const db = createClient(url, serviceKey, { auth: { persistSession: false } });
  const { data: restaurant, error: re } = await db.from("sm_food_restaurants").select("id,ordering_enabled,is_published,delivery_available,pickup_available,delivery_fee").eq("id", restaurantId).maybeSingle();
  if (re || !restaurant || !restaurant.is_published) return reply({ error: "Restaurant unavailable." }, 404);
  if (!restaurant.ordering_enabled) return reply({ error: "This restaurant's SM FOOD ordering is not active yet." }, 409);
  if (orderType === "delivery" && !restaurant.delivery_available) return reply({ error: "Delivery is not enabled. Choose pickup." }, 409);
  if (orderType === "pickup" && !restaurant.pickup_available) return reply({ error: "Pickup is not available." }, 409);
  const ids = [...new Set(clean.map((x: any) => x.id))];
  const { data: menu, error: me } = await db.from("sm_food_menu_items").select("id,name,price").in("id", ids).eq("restaurant_id", restaurantId).eq("is_available", true).eq("is_published", true);
  if (me || !menu || menu.length !== ids.length) return reply({ error: "A menu item is no longer available." }, 409);
  let subtotal = 0;
  for (const line of clean) { const item = menu.find((m: any) => m.id === line.id); if (!item || item.price === null) return reply({ error: "Menu item has no verified price." }, 409); subtotal += Number(item.price) * line.quantity; }
  const deliveryFee = orderType === "delivery" ? Number(restaurant.delivery_fee || 0) : 0;
  const code = "SMF-" + Date.now().toString(36).toUpperCase() + "-" + crypto.randomUUID().slice(0, 4).toUpperCase();
  const { data: order, error: oe } = await db.from("sm_food_orders").insert({ public_code: code, restaurant_id: restaurantId, customer_name: name, customer_phone: phone, order_type: orderType, delivery_address: orderType === "delivery" ? String(body.delivery_address).trim().slice(0,300) : null, landmark: String(body.landmark || "").slice(0,180), customer_notes: String(body.customer_notes || "").slice(0,500), payment_method: payment, subtotal, delivery_fee: deliveryFee, total: subtotal + deliveryFee, status: "pending_restaurant_confirmation" }).select("id,public_code,total").single();
  if (oe || !order) return reply({ error: "Could not save your order." }, 500);
  const rows = clean.map((line: any) => { const item = menu.find((m: any) => m.id === line.id); return { order_id: order.id, menu_item_id: item.id, item_name: item.name, unit_price: Number(item.price), quantity: line.quantity, line_total: Number(item.price) * line.quantity }; });
  const { error: ie } = await db.from("sm_food_order_items").insert(rows);
  if (ie) { await db.from("sm_food_orders").delete().eq("id", order.id); return reply({ error: "Could not save order items." }, 500); }
  return reply({ ok: true, order_code: order.public_code, total: Number(order.total), status: "pending_restaurant_confirmation" }, 201);
 } catch (e) { return reply({ error: e instanceof Error ? e.message : "Unexpected order error" }, 400); }
});