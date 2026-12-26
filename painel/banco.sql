-- Painel do Sargento Bittencourt · banco de dados (Supabase, projeto "sargentobittencourt")
-- Rodar uma vez no SQL Editor do projeto. Pode rodar de novo sem estragar nada.
--
-- Segurança:
--  * Quem visita o site (chave pública) só consegue GRAVAR: uma visita ou um pedido de palestra.
--    Não lê nada.
--  * Só os e-mails da tabela "equipe" (o Thiago) leem e editam tudo, depois de entrar no painel.
--  * O cadastro aberto fica desligado em Authentication: só entra quem for convidado.
--  * Nada se apaga pelo painel: pedido sai de cena mudando o status.

-- Equipe (quem pode ver o painel) -------------------------------------------
create table if not exists public.equipe (
  email text primary key
);
insert into public.equipe(email) values ('thiagogbittencourt@hotmail.com') on conflict do nothing;

create or replace function public.eh_equipe() returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.equipe e where lower(e.email) = lower(coalesce(auth.jwt()->>'email','')));
$$;

-- Visitas do site (sem cookie, sem dado pessoal) -----------------------------
create table if not exists public.visitas (
  id         bigint generated always as identity primary key,
  criado_em  timestamptz not null default now(),
  pagina     text,
  origem     text,          -- site de onde veio (instagram.com, google.com...)
  utm        text,          -- utm_source, se houver
  aparelho   text check (aparelho in ('celular','computador','tablet')),
  visitante  text           -- código aleatório do dia, guardado só na aba (conta pessoas únicas do dia)
);
create index if not exists visitas_criado_em on public.visitas(criado_em);

-- Pedidos de palestra (do formulário do site) --------------------------------
create table if not exists public.pedidos (
  id          uuid primary key default gen_random_uuid(),
  criado_em   timestamptz not null default now(),
  status      text not null default 'novo'
              check (status in ('novo','proposta_enviada','fechado','nao_fechou')),
  palestra    text,
  nome        text,
  empresa     text,
  cargo       text,
  cidade      text,
  tipo        text,
  formato     text,
  data_prev   text,
  publico     text,
  obs         text,
  valor       numeric,
  anotacoes   text,
  atualizado_em timestamptz not null default now()
);

-- Segurança por linha --------------------------------------------------------
alter table public.equipe  enable row level security;
alter table public.visitas enable row level security;
alter table public.pedidos enable row level security;

revoke all on public.equipe, public.visitas, public.pedidos from anon, authenticated;
grant insert (pagina, origem, utm, aparelho, visitante) on public.visitas to anon, authenticated;
grant insert (palestra, nome, empresa, cargo, cidade, tipo, formato, data_prev, publico, obs) on public.pedidos to anon, authenticated;
grant select on public.visitas to authenticated;
grant select, update on public.pedidos to authenticated;
grant select on public.equipe to authenticated;

drop policy if exists visitas_grava on public.visitas;
create policy visitas_grava on public.visitas for insert to anon, authenticated
  with check (char_length(coalesce(pagina,'')) <= 200 and char_length(coalesce(origem,'')) <= 200
              and char_length(coalesce(utm,'')) <= 100 and char_length(coalesce(visitante,'')) <= 40);
drop policy if exists visitas_le on public.visitas;
create policy visitas_le on public.visitas for select to authenticated using (public.eh_equipe());

drop policy if exists pedidos_grava on public.pedidos;
create policy pedidos_grava on public.pedidos for insert to anon, authenticated
  with check (char_length(coalesce(nome,'')) between 1 and 200 and char_length(coalesce(empresa,'')) between 1 and 200
              and char_length(coalesce(obs,'')) <= 2000);
drop policy if exists pedidos_le on public.pedidos;
create policy pedidos_le on public.pedidos for select to authenticated using (public.eh_equipe());
drop policy if exists pedidos_edita on public.pedidos;
create policy pedidos_edita on public.pedidos for update to authenticated using (public.eh_equipe()) with check (public.eh_equipe());

drop policy if exists equipe_le on public.equipe;
create policy equipe_le on public.equipe for select to authenticated using (public.eh_equipe());

-- Resumo das visitas por dia (só a equipe enxerga) ---------------------------
create or replace function public.resumo_visitas(dias int default 30)
returns table(dia date, visitas bigint, pessoas bigint)
language sql stable security definer set search_path = public as $$
  select (v.criado_em at time zone 'America/Sao_Paulo')::date as dia,
         count(*) as visitas,
         count(distinct coalesce(v.visitante, v.id::text)) as pessoas
  from public.visitas v
  where public.eh_equipe()
    and v.criado_em >= now() - make_interval(days => greatest(dias,1))
  group by 1 order by 1;
$$;
revoke all on function public.resumo_visitas(int) from public, anon;
grant execute on function public.resumo_visitas(int) to authenticated;
revoke all on function public.eh_equipe() from public, anon;
grant execute on function public.eh_equipe() to authenticated;
