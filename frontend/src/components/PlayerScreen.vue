<template>
  <section class="screen-frame player-screen-frame" aria-label="Tela dos Jogadores">
    <div v-if="isPreview" class="preview-strip">
      <span class="live-dot"></span>
      <span>Prévia ao vivo — Tela dos Jogadores</span>
    </div>

    <div class="player-viewport">
      <!-- Botão discreto de Tela Cheia quando aberto na TV / 2º Monitor (aparece no hover) -->
      <button
        v-if="isExternalPlayer"
        type="button"
        class="player-fs-btn"
        title="Alternar Tela Cheia na TV"
        aria-label="Alternar Tela Cheia"
        @click="toggleTvFullscreen"
      >
        <SvgIcon name="maximize" size="md" />
      </button>

      <!-- Moldura ornamental RPG + cantoneiras de obsidiana forjada no tema Lava -->
      <div class="rpg-frame-corners" aria-hidden="true">
        <span class="corner tl"></span>
        <span class="corner tr"></span>
        <span class="corner bl"></span>
        <span class="corner br"></span>
        <svg
          v-for="pos in ['tl', 'tr', 'bl', 'br']"
          :key="pos"
          class="lava-corner-plate"
          :class="`plate-${pos}`"
          viewBox="0 0 92 92"
          fill="none"
        >
          <!-- Pedra de obsidiana orgânica sob a cantoneira -->
          <path
            d="M0 0 H74 C60 6 50 12 42 14 C28 16 16 28 14 42 C12 50 6 60 0 74 Z"
            fill="#140708"
            opacity="0.92"
          />
          <!-- Fissuras vulcânicas orgânicas pulsando sob a pedra -->
          <path
            class="lava-vein-outer"
            d="M4 4 Q16 14 26 11 T46 15 M4 4 Q14 16 11 26 T15 46 M18 14 Q24 22 33 24 M14 18 Q22 24 24 33"
            stroke="#dc2626"
            stroke-width="2.3"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            class="lava-vein-core"
            d="M5 5 Q16 14 26 11 T42 14 M5 5 Q14 16 11 26 T14 42 M18 14 Q23 21 30 23"
            stroke="#ff935c"
            stroke-width="0.95"
            stroke-linecap="round"
          />
          <!-- Cantoneira medieval de ferro batido (arcos góticos + ponta de lança) -->
          <path
            d="M1 1 H70 Q56 4 46 8 Q24 10 10 24 Q4 46 8 46 Q4 56 1 70 Z"
            fill="none"
            stroke="rgba(255, 136, 98, 0.42)"
            stroke-width="1.2"
            stroke-linejoin="round"
          />
          <!-- Filigrana curva interna + ponta gótica -->
          <path
            d="M3 22 Q18 20 22 3"
            stroke="#2e1113"
            stroke-width="3.2"
            stroke-linecap="round"
          />
          <path
            d="M3 22 Q18 20 22 3"
            stroke="rgba(255, 145, 108, 0.55)"
            stroke-width="1"
            stroke-linecap="round"
          />
          <!-- Ponta ornamental medieval no vértice -->
          <path
            class="lava-vein-core"
            d="M19 19 L27 21 L23 23 L21 27 Z"
            fill="#ff7849"
            stroke="#2a0a0c"
            stroke-width="0.8"
          />
          <!-- Rebites forjados -->
          <circle cx="9" cy="9" r="2.2" fill="#2c1012" stroke="#ff8257" stroke-width="0.85" />
          <circle cx="38" cy="5.5" r="1.4" fill="#3a1618" stroke="rgba(255, 145, 108, 0.5)" stroke-width="0.65" />
          <circle cx="5.5" cy="38" r="1.4" fill="#3a1618" stroke="rgba(255, 145, 108, 0.5)" stroke-width="0.65" />
        </svg>
      </div>

      <!-- Cabeçalho RPG -->
      <div class="player-hud-top">
        <div class="hud-left-emblem">
          <span class="hud-mode-pill">
            <SvgIcon :name="store.data.mode === 'combat' ? 'swords' : 'scroll'" size="xs" />
            <span>{{ store.data.mode === 'combat' ? 'Combate' : 'Cena / Lore' }}</span>
          </span>
          <span v-if="store.data.mode === 'combat'" class="hud-round-pill">
            Rodada {{ store.data.round }}
          </span>
        </div>

        <div class="hud-title-crest">
          <span class="crest-ornament">❖</span>
          <div class="crest-text">
            <h1 class="crest-main">Guilenor</h1>
            <p class="crest-sub">
              {{ store.data.mode === 'combat' ? (store.activeMap?.name || 'Mesa Tática') : (store.activeScene?.name || 'Terras de Guilenor') }}
            </p>
          </div>
          <span class="crest-ornament">❖</span>
        </div>

        <div class="hud-right-emblem">
          <span v-if="store.data.mode === 'combat'" class="hud-active-turn-mini">
            {{ activeTurnLabel }}
          </span>
        </div>
      </div>

      <!-- Corpo: Palco + Ordem do Turno -->
      <div class="player-body">
        <div class="player-stage-wrap">
          <div class="lava-atmosphere" aria-hidden="true">
            <div class="lava-basalt-texture"></div>
            <div class="lava-hearth-glow"></div>
            <div class="lava-embers-layer">
              <span
                v-for="e in lavaEmbers"
                :key="e.id"
                class="lava-ember"
                :class="e.depth"
                :style="e.style"
              ></span>
            </div>
          </div>

          <Transition name="stage-fade" mode="out-in">
            <BattleStage v-if="store.data.mode === 'combat'" key="combat" :is-gm="false" />

            <div v-else key="scene" class="lore-stage">
              <img
                v-if="store.activeScene"
                class="lore-scene-img"
                :src="store.activeScene.src"
                :alt="store.activeScene.name"
                draggable="false"
              />
              <div class="lore-vignette"></div>
              <div class="lore-particles" aria-hidden="true">
                <span
                  v-for="p in loreParticles"
                  :key="p.id"
                  class="lore-particle"
                  :style="p.style"
                ></span>
              </div>
              <div v-if="store.activeScene" class="lore-caption-card">
                <span class="lore-tag">{{ store.activeScene.tag || 'Terras de Guilenor' }}</span>
                <h2 class="lore-title">{{ store.activeScene.name }}</h2>
                <p class="lore-desc">{{ store.activeScene.desc }}</p>
              </div>
              <div v-else class="stage-empty-overlay">
                <div class="stage-empty-player">
                  <span class="stage-empty-sigil"><SvgIcon name="scroll" size="xl" /></span>
                  <h3>Terras de Guilenor</h3>
                  <p>Um novo capítulo está prestes a começar...</p>
                </div>
              </div>
            </div>
          </Transition>

          <div class="turn-announcement" :class="{ show: store.turnAnnouncement.visible }" aria-live="polite">
            <span class="turn-ann-label">Vez de Agir</span>
            <strong class="turn-ann-name">{{ store.turnAnnouncement.name }}</strong>
          </div>

          <CurtainOverlay />
        </div>

        <TurnRail />
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue';
import { useTabletopStore } from '../stores/tabletop.js';
import BattleStage from './BattleStage.vue';
import CurtainOverlay from './CurtainOverlay.vue';
import SvgIcon from './SvgIcon.vue';
import TurnRail from './TurnRail.vue';

defineProps({
  isPreview: { type: Boolean, default: false },
  isExternalPlayer: { type: Boolean, default: false }
});

const store = useTabletopStore();

const loreParticles = Array.from({ length: 16 }, (_, i) => {
  const size = 2 + (i % 4);
  const drift = (i % 2 === 0 ? 1 : -1) * (14 + (i % 5) * 8);
  return {
    id: i,
    style: {
      left: `${(i * 19 + 7) % 96}%`,
      width: `${size}px`,
      height: `${size}px`,
      '--dur': `${10 + (i % 7) * 2.2}s`,
      '--delay': `${-((i * 1.9) % 14)}s`,
      '--drift': `${drift}px`
    }
  };
});

const lavaEmbers = Array.from({ length: 14 }, (_, i) => {
  const depth = i % 3 === 0 ? 'is-far' : i % 3 === 1 ? 'is-mid' : 'is-near';
  const size = depth === 'is-far' ? 2 + (i % 2) : depth === 'is-mid' ? 2.5 + (i % 2) : 3.2 + (i % 2);
  const swayA = (i % 2 === 0 ? 1 : -1) * (10 + (i % 4) * 6);
  const swayB = -swayA * 0.7;
  return {
    id: i,
    depth,
    style: {
      left: `${(i * 17 + 4) % 94 + 3}%`,
      width: `${size}px`,
      height: `${size}px`,
      '--dur': `${6.4 + (i % 5) * 1.5}s`,
      '--delay': `${-((i * 1.3) % 9)}s`,
      '--sway-a': `${swayA}px`,
      '--sway-b': `${swayB}px`
    }
  };
});

const activeTurnLabel = computed(() => {
  const tok = store.activeTurnToken;
  if (!tok || tok.hidden) return 'Combate em andamento';
  return `Turno: ${tok.name}`;
});

function toggleTvFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen?.().catch(() => {});
  } else {
    document.exitFullscreen?.().catch(() => {});
  }
}
</script>
