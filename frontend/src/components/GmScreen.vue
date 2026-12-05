<template>
  <section class="screen-frame gm-screen-frame" aria-label="Estúdio do Mestre">
    <div class="gm-desk">
      <GmLibrary ref="libraryRef" @open-import="(cat) => $emit('open-import', cat)" />

      <!-- Coluna 2: Mesa ao vivo -->
      <div class="gm-panel gm-board-panel">
        <div class="panel-head">
          <div class="board-head-left">
            <h3>
              <SvgIcon :name="store.data.mode === 'combat' ? 'map' : 'scroll'" size="md" />
              <span>{{ boardTitle }}</span>
            </h3>
            <span v-if="hasActiveProjection" class="live-pill">NO AR</span>
          </div>
          <div class="board-tools">
            <button
              type="button"
              class="tool-chip"
              :class="{ active: store.data.snapToGrid }"
              title="Encaixar tokens automaticamente na grade"
              @click="store.updateGrid({ snapToGrid: !store.data.snapToGrid })"
            >
              <SvgIcon name="grid" size="xs" />
              <span>Grade Magnética</span>
            </button>
            <button
              type="button"
              class="tool-chip"
              :class="{ active: store.pingMode }"
              title="Enviar sinal visual no mapa (ou use Shift+Clique / Botão Direito)"
              @click="store.togglePingMode()"
            >
              <SvgIcon name="target" size="xs" />
              <span>Ping</span>
            </button>
            <button
              type="button"
              class="tool-chip"
              :class="{ active: store.drawMode }"
              title="Desenhar no mapa — traços visíveis para os jogadores (Atalho: D)"
              @click="store.toggleDrawMode()"
            >
              <SvgIcon name="pen" size="xs" />
              <span>Desenhar</span>
            </button>
          </div>
        </div>

        <div class="gm-stage-container">
          <BattleStage
            v-if="store.data.mode === 'combat'"
            :is-gm="true"
            @open-import="(cat) => $emit('open-import', cat)"
          />

          <div v-else-if="store.activeScene" class="gm-lore-preview">
            <img :src="store.activeScene.src" :alt="store.activeScene.name" />
            <div class="gm-lore-overlay">
              <h4>{{ store.activeScene.name }}</h4>
              <p>Os jogadores estão vendo esta ilustração em tela cheia. Escolha um mapa na Biblioteca para retornar ao tabuleiro tático.</p>
              <div class="gm-lore-edit-row">
                <label>
                  Título na tela
                  <input
                    type="text"
                    :value="store.activeScene.name"
                    @input="(ev) => store.updateActiveScene({ name: ev.target.value })"
                  />
                </label>
                <label>
                  Subtítulo / Legenda
                  <input
                    type="text"
                    :value="store.activeScene.desc"
                    @input="(ev) => store.updateActiveScene({ desc: ev.target.value })"
                  />
                </label>
              </div>
            </div>
          </div>

          <div v-else class="stage-empty-card">
            <span class="stage-empty-sigil"><SvgIcon name="scroll" size="xl" /></span>
            <h4>Nenhuma Cena de Lore Ativa</h4>
            <p>Importe uma ilustração para exibir em tela cheia aos jogadores.</p>
            <button type="button" class="btn-primary-rpg" @click="$emit('open-import', 'scene')">
              <SvgIcon name="upload" size="xs" />
              <span>Importar Cena</span>
            </button>
          </div>
        </div>

        <div class="gm-board-footer">
          <label class="control-inline">
            <input
              type="checkbox"
              :checked="store.data.gridEnabled"
              @change="(ev) => store.updateGrid({ gridEnabled: ev.target.checked })"
            />
            <span>Grade</span>
          </label>

          <label class="control-inline slider-inline">
            <span>Colunas: <strong>{{ store.data.gridCols }}</strong></span>
            <input
              type="range"
              min="10"
              max="28"
              :value="store.data.gridCols"
              @input="(ev) => store.updateGrid({ gridCols: parseInt(ev.target.value, 10) })"
            />
          </label>

          <label class="control-inline slider-inline">
            <span>Opacidade</span>
            <input
              type="range"
              min="10"
              max="80"
              :value="store.data.gridOpacity"
              @input="(ev) => store.updateGrid({ gridOpacity: parseInt(ev.target.value, 10) })"
            />
          </label>

          <label class="control-inline slider-inline" title="Calibração horizontal da grade">
            <span>X</span>
            <input
              type="range"
              min="-50"
              max="50"
              :value="store.data.gridOffsetX || 0"
              @input="(ev) => store.updateGrid({ gridOffsetX: parseInt(ev.target.value, 10) })"
            />
          </label>

          <label class="control-inline slider-inline" title="Calibração vertical da grade">
            <span>Y</span>
            <input
              type="range"
              min="-50"
              max="50"
              :value="store.data.gridOffsetY || 0"
              @input="(ev) => store.updateGrid({ gridOffsetY: parseInt(ev.target.value, 10) })"
            />
          </label>

          <label class="control-inline">
            <input
              type="checkbox"
              :checked="store.data.showTurnRail"
              @change="(ev) => store.updateGrid({ showTurnRail: ev.target.checked })"
            />
            <span>Ordem do Turno</span>
          </label>
        </div>
      </div>

      <!-- Coluna 3: Inspetor & Turnos -->
      <aside class="gm-panel gm-inspector-panel">
        <div class="inspector-tabs" role="tablist">
          <button
            type="button"
            class="insp-tab"
            :class="{ active: inspTab === 'token' }"
            @click="inspTab = 'token'"
          >
            <SvgIcon name="sparkles" size="xs" />
            <span>Token &amp; D&amp;D</span>
          </button>
          <button
            type="button"
            class="insp-tab"
            :class="{ active: inspTab === 'turns' }"
            @click="inspTab = 'turns'"
          >
            <SvgIcon name="clock" size="xs" />
            <span>Ordem do Turno</span>
          </button>
        </div>

        <GmInspector v-if="inspTab === 'token'" />
        <GmTurnTracker v-else />
      </aside>
    </div>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useTabletopStore } from '../stores/tabletop.js';
import BattleStage from './BattleStage.vue';
import GmInspector from './GmInspector.vue';
import GmLibrary from './GmLibrary.vue';
import GmTurnTracker from './GmTurnTracker.vue';
import SvgIcon from './SvgIcon.vue';

defineEmits(['open-import']);

const store = useTabletopStore();
const inspTab = ref('token');
const libraryRef = ref(null);

const boardTitle = computed(() =>
  store.data.mode === 'combat'
    ? store.activeMap?.name || 'Mesa Tática'
    : store.activeScene?.name || 'Cena / Lore'
);

const hasActiveProjection = computed(() =>
  store.data.mode === 'combat'
    ? Boolean(store.activeMap || store.data.boardTokens.length)
    : Boolean(store.activeScene)
);

defineExpose({
  setLibraryTab(tab) {
    libraryRef.value?.setTab(tab);
  }
});
</script>
