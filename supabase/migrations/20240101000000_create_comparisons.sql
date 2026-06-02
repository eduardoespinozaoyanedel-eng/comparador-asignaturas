-- Tabla principal de comparaciones de asignaturas
create table if not exists public.comparisons (
  id uuid primary key default gen_random_uuid(),
  recent_subject_code text not null,
  recent_subject_name text,
  old_subject_code text not null,
  old_subject_name text,
  summary_data jsonb,
  congruence_details jsonb,
  average_congruence numeric(5, 2),
  validation_decision text,
  created_at timestamptz not null default now()
);

-- Índices para búsquedas frecuentes
create index if not exists comparisons_recent_code_idx on public.comparisons (recent_subject_code);
create index if not exists comparisons_old_code_idx on public.comparisons (old_subject_code);
create index if not exists comparisons_created_at_idx on public.comparisons (created_at desc);

-- RLS: acceso público de lectura y escritura (ajustar según necesidades)
alter table public.comparisons enable row level security;

create policy "Permitir lectura pública"
  on public.comparisons for select
  using (true);

create policy "Permitir inserción pública"
  on public.comparisons for insert
  with check (true);
