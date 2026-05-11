## Nova aba "Horários" no painel admin

Criar uma aba que permite controlar quais horários de entrega ficam disponíveis em cada data, com calendário brasileiro e feriados nacionais.

### O que será criado

**1. Nova tabela no banco: `delivery_schedule_overrides`**
- `date` (data específica, única)
- `morning_enabled` (boolean) — Manhã 9h-13h
- `afternoon_enabled` (boolean) — Tarde 14h-18h
- `special_enabled` (boolean) — Especial 9h-14h
- `note` (texto opcional, ex: "Feriado")
- RLS: apenas admin lê/escreve; checkout público lê via policy específica

**2. Nova rota admin: `/admin/horarios`**
- Item "Horários" no `AdminLayout` (ícone Clock)
- Calendário (shadcn `Calendar` em pt-BR) mostrando o mês inteiro
- Feriados nacionais brasileiros marcados visualmente (lista hardcoded de feriados 2026, com função utilitária reutilizável)
- Datas com override marcadas com indicador visual (bolinha colorida)
- Ao clicar em uma data: painel lateral com 3 switches:
  - ✅ Manhã (9h-13h)
  - ✅ Tarde (14h-18h)
  - ✅ Especial (9h-14h)
  - Campo de observação opcional
  - Botão "Salvar" (upsert) e "Resetar para padrão" (delete)
- Lista das próximas datas com regras especiais

**3. Integração no Checkout**
- Buscar overrides para os próximos dias
- Para cada dia: se houver override, usar exatamente os slots habilitados nele (substitui regras padrão atuais de fim-de-semana, segunda de manhã, etc.)
- Se não houver override, manter comportamento atual

**4. Lista de feriados nacionais BR**
Arquivo `src/utils/brazilianHolidays.ts` com feriados fixos 2026/2027 (Confraternização, Carnaval, Sexta-feira Santa, Tiradentes, Trabalho, Corpus Christi, Independência, N.Sra. Aparecida, Finados, Proclamação, Natal). Função `getHolidayName(date)` retorna o nome ou null.

### Detalhes técnicos
- Migration cria a tabela + RLS (admin full, public SELECT)
- Calendar com `modifiers` para destacar feriados (vermelho) e datas com override (anel colorido)
- Estado local + React Query para overrides
- Em Checkout, buscar overrides já salvos no carregamento e mesclar na lógica de `availableTimeSlots`

### O que NÃO está no escopo
- Editar feriados (lista fixa em código)
- Horários totalmente customizáveis (apenas os 3 slots fixos pedidos)
- Bloqueio retroativo de datas que já têm pedidos