# Grow Up — Plano: app de foco e estudo

> Estado atual: template Expo SDK 58 (expo-router, NativeTabs, `Colors` light/dark em `src/constants/theme.ts`, `npm`). Nada de domínio implementado ainda.

## 1. Visão

App que entrega, todos os dias, à hora e com a frequência escolhida pelo utilizador, um **subtema** para estudar. O conteúdo vem de um **CMS alimentado semanalmente** e está organizado em **Categorias → Temas → Subtemas**, do básico ao avançado. O utilizador só avança para temas mais complexos depois de marcar o tema atual como **entendido** ou de concluir todos os subtemas.

Categorias iniciais: **Pagamentos**, **IA**, **Python**.

---

## 2. CMS

**Recomendação: Sanity** (alternativas: Strapi/Payload se quiseres self-host).

Porquê: hosted e com free tier, editor pronto (Sanity Studio) para escrever conteúdo semanal, publicação agendada, rich text com blocos de código (útil para Python), API de leitura via CDN sem precisar de backend próprio, e campo `_updatedAt` automático (serve para "última atualização").

### Modelo de conteúdo

**Category**
| campo | tipo | notas |
|---|---|---|
| title | string | "Pagamentos" |
| slug | slug | `pagamentos` |
| icon | string | nome de SF Symbol / ícone |
| order | number | ordem na lista |

**Topic (Tema)**
| campo | tipo | notas |
|---|---|---|
| title | string | ex. "Cartões e redes de pagamento" |
| slug | slug | |
| category | ref → Category | |
| difficulty | number 1–5 | nível de complexidade do tema |
| order | number | posição na trilha da categoria |
| prerequisites | ref[] → Topic | opcional; por omissão = tema anterior na ordem |
| summary | text | |

**Subtopic (Subtema)** — a unidade que é entregue ao utilizador
| campo | tipo | obrigatório |
|---|---|---|
| title | string | sim |
| topic | ref → Topic | sim |
| level | enum `basico` \| `intermedio` \| `avancado` | sim |
| order | number | sim (ordem dentro do tema) |
| definition | rich text | sim |
| history | rich text | não — "história por trás da necessidade da criação" |
| examples | array de blocos (texto + código + imagem) | sim |
| links | array `{ title, url }` | sim (≥1) |
| creator | string | não — ex. "Guido van Rossum" |
| originDate | date | não — data de criação do conceito/tecnologia |
| publishedAt | datetime | sim |
| `_updatedAt` | (automático) | "última atualização" mostrada na app |
| estimatedMinutes | number | opcional, útil para foco |

### Fluxo semanal de conteúdo
1. Escrever/rever subtemas no Studio (podes usar IA para rascunhos e rever manualmente).
2. Agendar publicação para um dia fixo (ex. domingo).
3. A app sincroniza incrementalmente (`_updatedAt > lastSync`).
4. Checklist editorial: cada subtema tem definição, ≥1 exemplo, ≥1 link; `history`/`creator`/`originDate` quando aplicável.

---

## 3. Regras de progressão (núcleo da app)

Estado por utilizador:
- `SubtopicProgress`: `not_started | read | done`
- `TopicProgress`: `locked | available | in_progress | understood`

Regras:
1. Dentro de um tema, os subtemas são sugeridos por `level` (básico → intermédio → avançado) e depois `order`.
2. Um tema fica **understood** quando:
   - o utilizador toca em **"Já percebi este tema"**, **ou**
   - todos os subtemas estão `done`.
3. Um tema fica **available** quando todos os `prerequisites` estão `understood` (por omissão, o tema anterior da mesma categoria). O primeiro tema de cada categoria começa `available`.
4. **Próxima sugestão** (função pura `getNextSuggestion(categoryIds, progress, content)`):
   - se há tema `in_progress` → próximo subtema não concluído desse tema;
   - senão → tema `available` de menor `difficulty`/`order` nas categorias seguidas pelo utilizador;
   - com várias categorias ativas, alternar entre elas (round-robin) para variar o dia.
5. Conteúdo novo publicado num tema já `understood` aparece como "Novo" mas não volta a bloquear nada.

Esta lógica fica num módulo isolado (`src/domain/progression.ts`) com testes unitários — é o que mais vai mudar com o tempo.

---

## 4. Notificações

Assumo que "notificar via message" = **notificação local** no telemóvel (sem servidor de push). Se quiseres WhatsApp/SMS/email isso muda bastante a arquitetura (precisa de backend) — ver secção 9.

- Biblioteca: `expo-notifications` (instalar com `npx expo install expo-notifications`; plugin no `app.json` com `enableRemoteNotifications: false`).
- Preferências do utilizador: lista de horários `[{hour, minute}]` (1 ou mais por dia) + dias da semana opcionais.
- **Problema:** um trigger diário repetido tem texto fixo, mas queremos que a mensagem diga o subtema do dia.
- **Solução:** agendar notificações **one-shot** (`DATE`) para os próximos ~7 dias × horários, cada uma com o título do subtema previsto e `data.url = /subtopic/<id>`. Reagendar sempre que:
  - a app abre / volta ao foreground,
  - o utilizador conclui um subtema ou marca um tema como entendido,
  - muda horários.
  Respeitar o limite de ~64 notificações pendentes no iOS (ex. 4 horários × 7 dias = 28).
- Fallback: se o utilizador não abrir a app durante a janela agendada, a última notificação diz "Tens conteúdo novo à tua espera" (genérica).
- Android: criar canal `study-reminders` **antes** de pedir permissão (Android 13+); considerar `SCHEDULE_EXACT_ALARM` para horários exatos.
- Toque na notificação → `addNotificationResponseReceivedListener` + `getLastNotificationResponseAsync` no `_layout.tsx` → `router.push(data.url)`.
- Fase posterior: `expo-background-task` para sincronizar o CMS e reagendar sem abrir a app.

Testar num **development build** (`npx expo run:ios|android`) — mais fiável que Expo Go para notificações.

---

## 5. Dados locais e sincronização

- **expo-sqlite** como cache de conteúdo (categorias, temas, subtemas) + progresso + preferências. Funciona offline.
- Sync: no arranque e no foreground, `GET` ao CDN do Sanity com `_updatedAt > lastSyncAt`; upsert no SQLite.
- Rich text do Sanity guardado como JSON e renderizado com um renderer de Portable Text para RN (componentes próprios para código, links, imagens via `expo-image`).
- **MVP sem login** — progresso apenas no dispositivo. Contas + sync de progresso entre dispositivos fica para depois (ex. Supabase/Clerk).

---

## 6. Ecrãs (expo-router, `src/app/`)

```
src/app/
  _layout.tsx                 ThemeProvider + handler de notificações + DB provider
  onboarding/                 1ª vez: escolher categorias → horários → permissão
  (tabs)/
    _layout.tsx               NativeTabs
    index.tsx                 "Hoje": sugestão(ões) do dia + streak + botão "começar foco"
    categories.tsx            lista de categorias e progresso (%)
    settings.tsx              tema (claro/escuro/sistema), horários, categorias seguidas
  category/[slug].tsx         trilha de temas (bloqueado / disponível / entendido) por dificuldade
  topic/[slug].tsx            subtemas agrupados por nível + "Já percebi este tema"
  subtopic/[id].tsx           conteúdo completo + "Marcar como concluído"
```

**Ecrã de subtema** (ordem fixa):
1. Categoria › Tema › Subtema + badge de nível
2. Definição
3. História (se existir)
4. Exemplos práticos (com blocos de código)
5. Links para aprofundar (`expo-web-browser`)
6. Criador e data de criação (se existirem)
7. "Publicado em … · Atualizado em …"
8. Botão **Concluído** → atualiza progresso → mostra próxima sugestão

Código fora das rotas: `src/domain/` (progressão), `src/data/` (sqlite, sync CMS), `src/notifications/`, `src/components/`.

---

## 7. Tema claro/escuro

- Já existe `Colors.light/dark` e `useTheme()`. Adicionar preferência `system | light | dark` guardada localmente, aplicada com `Appearance.setColorScheme` e lida pelo `ThemeProvider` do router.
- Expandir tokens (`primary`, `success`, `border`, cores por categoria, cores de nível básico/intermédio/avançado) para manter os dois temas consistentes.

---

## 8. Fases de entrega

| Fase | Entregável | Feito quando |
|---|---|---|
| **0. Base** | Limpar template, estrutura de pastas, tokens de tema, toggle claro/escuro/sistema | toggle persiste entre arranques |
| **1. CMS** | Projeto Sanity + schemas (Category/Topic/Subtopic) + 3 categorias com ~2 temas × 3 subtemas cada | conteúdo visível na API |
| **2. Conteúdo na app** | SQLite + sync + ecrãs Categorias / Tema / Subtema | navegar e ler offline |
| **3. Progressão** | `progression.ts` + testes, "Concluído", "Já percebi", bloqueio/desbloqueio, ecrã "Hoje" | regras da secção 3 cobertas por testes |
| **4. Notificações** | Onboarding de horários, permissões, agendamento one-shot, deep link | notificação no horário abre o subtema certo (dev build iOS + Android) |
| **5. Polimento** | Streaks, modo foco (timer), estados vazios, ícones de categoria | — |
| **6. Mais tarde** | Contas + sync de progresso, background sync, quizzes por subtema, novas categorias, EAS Build/Update | — |

Cada fase termina com `npx expo lint` e `npx tsc --noEmit` limpos.

---

## 9. Decisões em aberto

1. **"Message"**: notificação local no telemóvel (assumido) ou WhatsApp/SMS/email? Os últimos exigem backend + fornecedor (Twilio, etc.).
2. **CMS**: Sanity (recomendado) vs. self-host (Strapi/Payload).
3. **Login** no MVP ou só progresso local?
4. **Plataformas**: iOS + Android? (o template também tem web)
5. **Idioma do conteúdo**: só PT, ou PT + EN?
