-- Registro das mensagens enviadas (véspera, pós-operatório, próxima aplicação, grupos).
-- Rodar UMA vez no SQL Editor do projeto "Vezpa Gestão". Só cria o que não existe; não altera nem apaga dados.
create table if not exists renata.mensagens (
  id uuid primary key default gen_random_uuid(),
  paciente text not null,
  nome text,
  tipo text not null,
  ref date,
  status text not null default 'enviado' check (status in ('enviado','adiado','nao_enviar')),
  em date not null default current_date,
  adiar_ate date,
  por text,
  criado_em timestamptz not null default now()
);
create index if not exists mensagens_paciente_idx on renata.mensagens (paciente, tipo, ref);
alter table renata.mensagens enable row level security;
drop policy if exists "equipe autorizada" on renata.mensagens;
create policy "equipe autorizada" on renata.mensagens for all to authenticated
  using (renata.autorizado()) with check (renata.autorizado());
grant usage on schema renata to authenticated;
grant select, insert, update, delete on renata.mensagens to authenticated;
revoke all on renata.mensagens from anon;
