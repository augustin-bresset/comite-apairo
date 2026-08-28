-- Comité Apéro — schéma Supabase
-- À coller tel quel dans le SQL Editor du projet (Run), une seule fois.

create table if not exists public.apero_state (
  id int primary key,
  version bigint not null default 1,
  state jsonb not null
);

-- État initial (celui du site au moment de la génération de ce fichier).
insert into public.apero_state (id, version, state)
values (1, 1, '{"v":2,"groups":[{"id":"g-bm","name":"Bières & Maths","tagline":"La preuve par l''apéro.","stamp":"QG Bières & Maths","gateSalt":"porte-bm","gateHash":"5fa0cb502948e500c4044a27df83d3a23d5cad52922f75108b7d0a2fb94c9d0b","maxSeats":12,"accent":"#F5B942","accent2":"#4C7DFF","glow":"#FFD166","bg":"#0B0F18","glyphs":["π","∑","∫","√","∞","≠","φ","ε"],"members":[{"id":"mf6fd917c20c2","name":"Gauguss","salt":"7fb7ef84b796","passHash":"532ec4c0827891516c1f0ade39408f78515bc8caa09d36348995162968f23703","color":0,"joinedAt":"2026-08-27"}],"savedBars":[{"name":"le mousk","addedBy":"mf6fd917c20c2"}],"verres":[{"id":"v82bfcb13886f","title":"Le retour du TONTONN","date":"2026-09-04","createdBy":"mf6fd917c20c2","going":["mf6fd917c20c2"],"slots":[],"zones":{},"bars":[{"id":"bc4eff6a6a729","name":"le mousk","addedBy":"mf6fd917c20c2","votes":[]}]}]},{"id":"g-comite","name":"Le Comité","tagline":"La démocratie liquide, au sens propre.","stamp":"Accès limité","gateSalt":"porte","gateHash":"c5b29ab6a8980e63f9aeba995bdf81fb55401fe57757cc9cab22ca89cf2cd07b","maxSeats":12,"accent":"#FF7043","accent2":"#E8C77B","glow":"#FF9F68","bg":"#0B0E14","glyphs":["○","◦","∘"],"members":[],"savedBars":[],"verres":[]}]}'::jsonb)
on conflict (id) do nothing;

-- RLS : lecture et mise à jour ouvertes à la clé anon (pas d'insert/delete).
-- Sécurité niveau apéro : quiconque possède l'URL + la clé anon peut écrire.
alter table public.apero_state enable row level security;

drop policy if exists "apero read" on public.apero_state;
create policy "apero read" on public.apero_state for select using (true);

drop policy if exists "apero update" on public.apero_state;
create policy "apero update" on public.apero_state for update using (true) with check (true);
