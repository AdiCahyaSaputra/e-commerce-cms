-- Cart items for signed-in users (digital products, one per product).
create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

create index if not exists cart_items_user_id_idx on public.cart_items (user_id);

alter table public.cart_items enable row level security;

create policy "Users can view own cart items"
  on public.cart_items
  for select
  using (auth.uid() = user_id);

create policy "Users can insert own cart items"
  on public.cart_items
  for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own cart items"
  on public.cart_items
  for delete
  using (auth.uid() = user_id);
