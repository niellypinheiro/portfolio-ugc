
-- =========================================================================
-- FINANCEIRO: vendas da loja por pedido (relatório do Olist/Tiny "Agrupar por: Nenhum")
-- Uma linha por pedido, com a data. O número do pedido é único: importar de novo não duplica.
-- Rode no SQL Editor do projeto "niellypinheiro portfólio". Pode rodar mais de uma vez.
-- Depende de public.eh_da_smartbrand() (criada no banco.sql).
-- =========================================================================

create table if not exists public.fin_vendas_loja_pedidos (
  id         uuid primary key default gen_random_uuid(),
  pedido     text not null unique check (char_length(pedido) between 1 and 60),
  data       date not null,
  cliente    text check (char_length(cliente) <= 300),
  vendedor   text check (char_length(vendedor) <= 120),
  valor      numeric(14,2) not null default 0,
  frete      numeric(14,2) not null default 0,
  total      numeric(14,2) not null default 0,
  arquivo    text check (char_length(arquivo) <= 200),
  criado_em  timestamptz not null default now()
);
create index if not exists fin_vendas_loja_pedidos_data_idx on public.fin_vendas_loja_pedidos (data);

alter table public.fin_vendas_loja_pedidos enable row level security;
grant select, insert, update, delete on public.fin_vendas_loja_pedidos to authenticated;
drop policy if exists "so_smartbrand_fin_vendas_loja_pedidos" on public.fin_vendas_loja_pedidos;
create policy "so_smartbrand_fin_vendas_loja_pedidos" on public.fin_vendas_loja_pedidos
  for all to authenticated using (public.eh_da_smartbrand()) with check (public.eh_da_smartbrand());
