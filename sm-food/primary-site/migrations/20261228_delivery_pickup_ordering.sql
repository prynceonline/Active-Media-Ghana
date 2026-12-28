-- Add vendor pickup/delivery configuration and explicit order type.
alter table public.food_connect_vendors
  add column if not exists pickup_enabled boolean not null default false,
  add column if not exists delivery_fee numeric(12,2) null;
alter table public.food_connect_vendors drop constraint if exists food_connect_vendors_delivery_fee_check;
alter table public.food_connect_vendors add constraint food_connect_vendors_delivery_fee_check check(delivery_fee is null or delivery_fee >= 0);
alter table public.food_connect_orders add column if not exists order_type text not null default 'delivery';
alter table public.food_connect_orders drop constraint if exists food_connect_orders_order_type_check;
alter table public.food_connect_orders add constraint food_connect_orders_order_type_check check(order_type in ('delivery','pickup'));

-- New 9-argument overload preserves the existing 8-argument RPC for older callers.
create or replace function public.food_connect_create_order(
  p_vendor_id uuid,p_customer_name text,p_customer_phone text,p_delivery_address jsonb,p_currency_code text,
  p_payment_method text,p_items jsonb,p_notes text default null,p_order_type text default 'delivery'
) returns jsonb language plpgsql security definer set search_path to 'public','auth'
as $function$
declare
  v_user_id uuid := auth.uid(); v_order_id uuid; v_order_number text; v_subtotal numeric(12,2) := 0;
  v_item jsonb; v_menu public.food_connect_menu_items%rowtype; v_qty integer;
  v_delivery_fee numeric(12,2) := 0; v_total numeric(12,2); v_vendor_currency text;
  v_delivery_enabled boolean; v_pickup_enabled boolean; v_vendor_fee numeric(12,2);
  v_order_type text := lower(coalesce(p_order_type,'delivery'));
begin
  if v_user_id is null then raise exception 'Sign in before placing an order'; end if;
  if coalesce(trim(p_customer_name),'')='' or coalesce(trim(p_customer_phone),'')='' then raise exception 'Customer name and phone are required'; end if;
  if jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then raise exception 'Add at least one item'; end if;
  if v_order_type not in ('delivery','pickup') then raise exception 'Choose delivery or pickup'; end if;
  if v_order_type='delivery' and coalesce(trim(p_delivery_address->>'line1'),'')='' then raise exception 'A delivery address is required'; end if;
  select upper(currency_code),delivery_enabled,pickup_enabled,delivery_fee into v_vendor_currency,v_delivery_enabled,v_pickup_enabled,v_vendor_fee
  from public.food_connect_vendors where id=p_vendor_id and is_active=true;
  if not found then raise exception 'This vendor is not active'; end if;
  if v_order_type='delivery' and not v_delivery_enabled then raise exception 'This vendor is not accepting delivery orders'; end if;
  if v_order_type='pickup' and not v_pickup_enabled then raise exception 'This vendor is not accepting pickup orders'; end if;
  if v_order_type='delivery' and v_vendor_fee is null then raise exception 'The vendor has not configured its delivery fee yet'; end if;
  if upper(p_currency_code)<>v_vendor_currency then raise exception 'Order currency does not match the vendor currency'; end if;
  for v_item in select value from jsonb_array_elements(p_items) loop
    v_qty:=greatest(1,least(99,coalesce((v_item->>'quantity')::integer,1)));
    select * into v_menu from public.food_connect_menu_items where id=(v_item->>'menu_item_id')::uuid and vendor_id=p_vendor_id and is_available=true;
    if not found then raise exception 'A selected menu item is no longer available'; end if;
    v_subtotal:=v_subtotal+(v_menu.price*v_qty);
  end loop;
  v_delivery_fee:=case when v_order_type='delivery' then v_vendor_fee else 0 end;
  v_total:=v_subtotal+v_delivery_fee;
  v_order_number:='FC-'||to_char(now(),'YYYYMMDD')||'-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,6));
  insert into public.food_connect_orders(order_number,customer_id,vendor_id,customer_name,customer_phone,delivery_address,order_type,currency_code,subtotal,delivery_fee,tax_amount,total_amount,payment_method,order_status,notes)
  values(v_order_number,v_user_id,p_vendor_id,trim(p_customer_name),trim(p_customer_phone),case when v_order_type='delivery' then coalesce(p_delivery_address,'{}'::jsonb) else '{}'::jsonb end,v_order_type,v_vendor_currency,v_subtotal,v_delivery_fee,0,v_total,p_payment_method,'pending',p_notes)
  returning id into v_order_id;
  for v_item in select value from jsonb_array_elements(p_items) loop
    v_qty:=greatest(1,least(99,coalesce((v_item->>'quantity')::integer,1)));
    select * into v_menu from public.food_connect_menu_items where id=(v_item->>'menu_item_id')::uuid and vendor_id=p_vendor_id and is_available=true;
    insert into public.food_connect_order_items(order_id,menu_item_id,item_name,quantity,unit_price,line_total)
    values(v_order_id,v_menu.id,v_menu.name,v_qty,v_menu.price,v_menu.price*v_qty);
  end loop;
  return jsonb_build_object('id',v_order_id,'order_number',v_order_number,'subtotal',v_subtotal,'delivery_fee',v_delivery_fee,'total_amount',v_total,'currency_code',v_vendor_currency,'order_type',v_order_type,'order_status','pending');
end;
$function$;