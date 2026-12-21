-- Ditados de consulta · Portal Dra. Renata Bertazzi (schema renata, projeto Vezpa Gestão)
-- Guarda só o texto conferido e a transcrição; o áudio não é guardado.
create table if not exists renata.ditados (
  id uuid primary key default gen_random_uuid(),
  criado_em timestamptz not null default now(),
  autor text default lower(coalesce(auth.jwt() ->> 'email','')),
  paciente_id text, atendimento_id text, paciente_nome text, local text, convenio text,
  modelo text, transcricao text, texto_final text not null,
  retorno_em date, indicacao_cirurgia text, proxima_injecao_em date
);
alter table renata.ditados enable row level security;
drop policy if exists "equipe autorizada" on renata.ditados;
create policy "equipe autorizada" on renata.ditados for all to authenticated using (renata.autorizado()) with check (renata.autorizado());
grant select, insert, update, delete on renata.ditados to authenticated;
create index if not exists ditados_criado_em_idx on renata.ditados (criado_em desc);
