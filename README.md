# Sinapse — Plataforma de Treino Cognitivo

Plataforma web full-stack de brain training: mini-jogos rápidos (2–5 min) que exercitam memória, atenção, velocidade, lógica, cálculo e raciocínio espacial, com acompanhamento de progresso por partida, contas locais e banco PostgreSQL.

## Jogos

| Jogo | Categoria | Métrica |
|---|---|---|
| Teste de Stroop | Atenção | pontos (acertos, velocidade) |
| Sequência de Memória | Memória | maior sequência |
| Memória de Números | Memória | dígitos memorizados |
| Cálculo Mental | Cálculo | acertos em 60s |
| Tabela de Schulte | Atenção | tempo (menor = melhor) |
| Tempo de Reação | Velocidade | média em ms (menor = melhor) |
| Ache o Diferente | Espacial | rodadas × bônus de velocidade |

Recursos de progresso: melhores marcas por jogo, gráfico de evolução, resumo por categoria, streak de dias consecutivos, conquistas e "Treino do dia" (rotina sugerida com base na categoria menos treinada).

## Stack

- **Next.js 14 (App Router)** + **TypeScript (strict)**
- **Tailwind CSS** (design tokens via CSS variables, tema claro/escuro)
- **PostgreSQL 17** (`pg`) + autenticação própria (`scrypt` + cookie HTTP-only)
- **Docker & Docker Compose** (stack completo self-hosted)
- **Zustand** (estado transitório de jogo) · **Recharts** (gráficos) · **lucide-react** (ícones)

## Rodando com Docker (recomendado)

```bash
docker compose up -d --build
```

O Compose sobe o **PostgreSQL 17** (com schema automático via `db/schema.sql`) e a aplicação Next.js em http://localhost:3400.

Opcionalmente, defina `POSTGRES_PASSWORD` em um arquivo `.env` na raiz antes de subir.

## Rodando em desenvolvimento (sem Docker)

Pré-requisitos: Node.js 20+ e um banco PostgreSQL acessível.

```bash
npm install
cp .env.example .env.local   # ajuste DATABASE_URL
npm run dev
```

Acesse http://localhost:3000. Sem login, a plataforma também funciona em modo anônimo salvando no `localStorage`, com opção de migrar as partidas locais para sua conta no PostgreSQL em `/profile`.

| Comando | Descrição |
|---|---|
| `npm run dev` | servidor de desenvolvimento |
| `npm run build` | build de produção |
| `npm run start` | serve o build |
| `npm run lint` | ESLint |

## Variáveis de ambiente

| Variável | Descrição |
|---|---|
| `DATABASE_URL` | String de conexão PostgreSQL (ex.: `postgres://sinapse:senha@localhost:5432/sinapse`) |
| `COOKIE_SECURE` | `true` em produção atrás de HTTPS; `false` para uso em rede local HTTP |

Nunca commite `.env` ou `.env.local`.

## Estrutura

```
app/                  rotas App Router + Route Handlers (/api/auth/*, /api/sessions)
components/ui/        componentes base (Button, Card, Badge, Modal, ScoreBar)
components/layout/    Navbar, AuthMenu, Footer, Container, ThemeToggle
components/games/     GameShell (moldura comum) + um diretório por jogo
components/charts/    ProgressChart (Recharts)
db/schema.sql         schema PostgreSQL (users, auth_sessions, game_sessions)
lib/db.ts             pool PostgreSQL + criação idempotente de tabelas
lib/auth.ts           hash scrypt e sessões por cookie HTTP-only
lib/sessions.ts       persistência de partidas (PostgreSQL logado / localStorage anônimo)
lib/stats.ts          agregações (melhor score, evolução, médias, streak)
store/useGameStore.ts estado transitório do jogo (Zustand)
types/database.ts     tipos de autenticação e sessões
```

## Como adicionar um jogo novo

1. Crie o componente em `components/games/<id>/SeuJogo.tsx` implementando `GameProps` (recebe `onComplete` e reporta um `GameResult`).
2. Adicione uma entrada em `lib/games/registry.ts` (`GAMES`) com id, nome, categoria, instruções e o componente via `next/dynamic`.

Pronto — o jogo aparece na landing, ganha rota em `/games/<id>`, persistência no PostgreSQL e estatísticas automaticamente.

## PWA e offline

- `public/manifest.webmanifest` torna o app instalável.
- `public/sw.js` faz cache do app shell para uso offline no modo anônimo.
- Sons de feedback usam Web Audio (sem arquivos de áudio externos) com toggle de mudo salvo no navegador.
