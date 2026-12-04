# Tabletop — Guilenor

Mesa Virtual (VTT) de duas telas para sessões presenciais ou híbridas de RPG de mesa, construída com **Python + FastAPI** no back-end e **Vue 3 (JavaScript puro)** no front-end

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

* Documentação interativa da API: `http://localhost:8000/docs`
* Testes automatizados: `uv run python -m pytest -v`
