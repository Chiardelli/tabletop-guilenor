# Tabletop — Guilenor

Mesa Virtual (VTT) de duas telas para sessões presenciais ou híbridas de RPG de mesa, construída com **Vue 3 (JavaScript puro)** no front-end e **Python + FastAPI** no back-end.

> **MVP estático preservado:** o protótipo original em HTML/CSS/JS puro continua salvo na branch `mvp-prototipo` e na tag `v0.1-mvp` (`git checkout mvp-prototipo`).

---

## Estrutura do Projeto

```text
tabletop-guilenor/
├── backend/       # Python + FastAPI + SQLAlchemy (SQLite local / Neon PostgreSQL) + WebSockets
└── frontend/      # Vue 3 (<script setup>, JS puro) + Vite + Pinia + Vue Router
```

### Principais Recursos
* **Duas Telas Sincronizadas em Tempo Real** (WebSocket FastAPI + fallback `BroadcastChannel`):
  * `/` — Estúdio do Mestre em tela cheia (com botão **Prévia** opcional e **Tela dos Jogadores**)
  * `/player` — Tela exclusiva dos Jogadores (Monitor / TV)
  * `/preview` — Prévia com as duas telas lado a lado
* **16 Condições de D&D com animações próprias e combináveis**: Agarrado, Amedrontado, Atordoado, Caído, Cego, Contido, Enfeitiçado, Envenenado, Exaustão, Incapacitado, Inconsciente, Invisível, Paralisado, Petrificado, Surdo e Sangrando.
* **Monstros sem borda** (no tabuleiro, biblioteca, inspetor e ordem do turno) + **Ocultar token** (emboscada).
* **4 Cortinas Medievais Animadas Rotativas** (Fogueira, Taverna, Coruja & Grimório, Baú Mímico & d20) alternando cena e mensagem a cada abertura.
* **3 Temas Visuais**: 🌋 *Lava Carmesim*, ⚔️ *Fantasia Sombria* e 📜 *Pergaminho*.
* **Upload real de imagens do Canva** (`/api/assets/upload`) + persistência em banco SQL.

---

## Como rodar localmente

### 1. Back-end (Python + FastAPI)
```bash
cd backend
uv sync
uv run python -m uvicorn app.main:app --reload --port 8000
```
* Documentação interativa da API: `http://localhost:8000/docs`
* Testes automatizados: `uv run python -m pytest -v`

### 2. Front-end (Vue 3 + Vite)
```bash
cd frontend
npm install
npm run dev
```
* Abra `http://localhost:5173` (o proxy do Vite conecta `/api`, `/uploads` e `/ws` automaticamente no FastAPI em `localhost:8000`).

---

## Hospedagem 100% Gratuita (Produção)
* **Front-end (`frontend/`):** Vercel ou Cloudflare Pages (defina `VITE_API_URL` e `VITE_WS_URL` apontando para o back-end).
* **Back-end (`backend/`):** Render Free ou Koyeb Free.
* **Banco de Dados:** Neon PostgreSQL Free (configure `DATABASE_URL` no painel do Render/Koyeb — acorda automaticamente sem precisar reativar manualmente).
