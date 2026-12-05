<template>
  <aside class="gm-panel gm-library">
    <div class="panel-head">
      <h3>
        <SvgIcon name="book" size="md" />
        <span>Biblioteca</span>
      </h3>
      <button type="button" class="btn-upload" @click="$emit('open-import', activeCategoryForImport)">
        <SvgIcon name="plus" size="xs" />
        <span>Importar</span>
      </button>
    </div>

    <div class="lib-tabs" role="tablist">
      <button type="button" class="lib-tab" :class="{ active: activeTab === 'maps' }" @click="activeTab = 'maps'">
        Mapas
      </button>
      <button type="button" class="lib-tab" :class="{ active: activeTab === 'scenes' }" @click="activeTab = 'scenes'">
        Cenas / Lore
      </button>
      <button type="button" class="lib-tab" :class="{ active: activeTab === 'tokens' }" @click="activeTab = 'tokens'">
        Tokens
      </button>
    </div>

    <div class="lib-hint">{{ hintText }}</div>

    <!-- Estados vazios por aba -->
    <div v-if="isCurrentTabEmpty" class="lib-empty-state">
      <span class="lib-empty-icon">
        <SvgIcon :name="emptyMeta.icon" size="xl" />
      </span>
      <strong>{{ emptyMeta.title }}</strong>
      <p>{{ emptyMeta.desc }}</p>
      <button type="button" class="mini-btn" @click="$emit('open-import', activeCategoryForImport)">
        <SvgIcon name="plus" size="xs" />
        <span>{{ emptyMeta.cta }}</span>
      </button>
    </div>

    <div v-else class="lib-grid" :class="{ 'is-tokens': activeTab === 'tokens' }">
      <!-- Mapas -->
      <template v-if="activeTab === 'maps'">
        <div
          v-for="map in store.data.maps"
          :key="map.id"
          role="button"
          tabindex="0"
          class="lib-card"
          :class="{ 'is-live': store.data.mode === 'combat' && store.activeMap?.id === map.id }"
          @click="store.selectMap(map.id)"
          @keydown.enter.prevent="store.selectMap(map.id)"
        >
          <span v-if="store.data.mode === 'combat' && store.activeMap?.id === map.id" class="lib-live-tag">NO AR</span>
          <button
            type="button"
            class="lib-delete-btn"
            title="Excluir mapa da biblioteca"
            aria-label="Excluir mapa"
            @click.stop="askRemoveMap(map)"
          >
            <SvgIcon name="trash" size="xs" />
          </button>
          <img class="lib-thumb" :src="map.src" :alt="map.name" />
          <div class="lib-card-meta">
            <span class="lib-card-title">{{ map.name }}</span>
            <span class="lib-card-sub">{{ map.subtitle || 'Mapa de Combate' }}</span>
          </div>
        </div>
      </template>

      <!-- Cenas / Lore -->
      <template v-else-if="activeTab === 'scenes'">
        <div
          v-for="scene in store.data.scenes"
          :key="scene.id"
          role="button"
          tabindex="0"
          class="lib-card"
          :class="{ 'is-live': store.data.mode === 'scene' && store.activeScene?.id === scene.id }"
          @click="store.selectScene(scene.id)"
          @keydown.enter.prevent="store.selectScene(scene.id)"
        >
          <span v-if="store.data.mode === 'scene' && store.activeScene?.id === scene.id" class="lib-live-tag">NO AR</span>
          <button
            type="button"
            class="lib-delete-btn"
            title="Excluir cena da biblioteca"
            aria-label="Excluir cena"
            @click.stop="askRemoveScene(scene)"
          >
            <SvgIcon name="trash" size="xs" />
          </button>
          <img class="lib-thumb" :src="scene.src" :alt="scene.name" />
          <div class="lib-card-meta">
            <span class="lib-card-title">{{ scene.name }}</span>
            <span class="lib-card-sub">{{ scene.tag || 'Cena / Lore' }}</span>
          </div>
        </div>
      </template>

      <!-- Tokens (arrastáveis direto para o mapa!) -->
      <template v-else>
        <div
          v-for="lt in store.data.libraryTokens"
          :key="lt.id"
          role="button"
          tabindex="0"
          class="lib-card token-card"
          :class="{ 'is-monster': lt.isMonster }"
          draggable="true"
          @dragstart="(ev) => onDragToken(ev, lt.id)"
          @click="store.addTokenFromLibrary(lt)"
          @keydown.enter.prevent="store.addTokenFromLibrary(lt)"
        >
          <button
            type="button"
            class="lib-delete-btn"
            title="Excluir token da biblioteca"
            aria-label="Excluir token"
            @click.stop="askRemoveLibraryToken(lt)"
          >
            <SvgIcon name="trash" size="xs" />
          </button>
          <div class="lib-token-thumb-wrap">
            <img
              class="lib-thumb"
              :class="{ 'has-svg-frame': !lt.isMonster }"
              :src="lt.src"
              :alt="lt.name"
              :style="{ '--token-border': lt.border }"
            />
            <TokenFrameSvg
              v-if="!lt.isMonster"
              :border-style="lt.borderStyle || 'classic'"
              :color="lt.border || '#d4a656'"
            />
          </div>
          <div class="lib-card-meta">
            <span class="lib-card-title">{{ lt.name }}</span>
            <span class="lib-card-sub">{{ lt.role }} · {{ lt.defaultSize }}×{{ lt.defaultSize }}</span>
          </div>
        </div>
      </template>
    </div>

    <ConfirmDialog
      :open="Boolean(confirmState)"
      :title="confirmState?.title || ''"
      :message="confirmState?.message || ''"
      :hint="confirmState?.hint || ''"
      :confirm-label="confirmState?.confirmLabel || 'Excluir'"
      @confirm="runConfirm"
      @cancel="confirmState = null"
    />
  </aside>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useTabletopStore } from '../stores/tabletop.js';
import ConfirmDialog from './ConfirmDialog.vue';
import SvgIcon from './SvgIcon.vue';
import TokenFrameSvg from './TokenFrameSvg.vue';

defineEmits(['open-import']);

const store = useTabletopStore();
const activeTab = ref('maps');
const confirmState = ref(null);

function askRemoveMap(map) {
  confirmState.value = {
    title: 'Excluir mapa?',
    message: `O mapa "${map.name}" será removido da biblioteca, junto com os desenhos feitos sobre ele.`,
    hint: 'Dá para desfazer logo em seguida com Ctrl+Z.',
    confirmLabel: 'Excluir mapa',
    run: () => store.removeMap(map.id)
  };
}

function askRemoveScene(scene) {
  confirmState.value = {
    title: 'Excluir cena de lore?',
    message: `A cena "${scene.name}" será removida da biblioteca.`,
    hint: 'Dá para desfazer logo em seguida com Ctrl+Z.',
    confirmLabel: 'Excluir cena',
    run: () => store.removeScene(scene.id)
  };
}

function askRemoveLibraryToken(lt) {
  confirmState.value = {
    title: 'Excluir token?',
    message: `O token "${lt.name}" será removido da biblioteca.`,
    hint: 'Tokens já posicionados no mapa não são afetados. Dá para desfazer com Ctrl+Z.',
    confirmLabel: 'Excluir token',
    run: () => store.removeLibraryToken(lt.id)
  };
}

function runConfirm() {
  confirmState.value?.run?.();
  confirmState.value = null;
}

const activeCategoryForImport = computed(() => {
  if (activeTab.value === 'maps') return 'map';
  if (activeTab.value === 'scenes') return 'scene';
  return 'token';
});

const isCurrentTabEmpty = computed(() => {
  if (activeTab.value === 'maps') return store.data.maps.length === 0;
  if (activeTab.value === 'scenes') return store.data.scenes.length === 0;
  return store.data.libraryTokens.length === 0;
});

const emptyMeta = computed(() => {
  if (activeTab.value === 'maps') {
    return {
      icon: 'map',
      title: 'Nenhum mapa cadastrado',
      desc: 'Envie mapas táticos do Canva, Inkarnate ou PC para projetar na mesa.',
      cta: 'Importar Mapa'
    };
  }
  if (activeTab.value === 'scenes') {
    return {
      icon: 'scroll',
      title: 'Nenhuma cena de Lore',
      desc: 'Adicione ilustrações de cidades, NPCs ou paisagens para exibir em tela cheia.',
      cta: 'Importar Cena'
    };
  }
  return {
    icon: 'sparkles',
    title: 'Nenhum token na biblioteca',
    desc: 'Crie heróis com molduras personalizadas ou monstros sem borda.',
    cta: 'Forjar Token'
  };
});

const hintText = computed(() => {
  if (activeTab.value === 'maps') return 'Clique em um mapa para projetar instantaneamente na tela dos jogadores.';
  if (activeTab.value === 'scenes') return 'Cenas de lore aparecem em tela cheia cinemática para os jogadores.';
  return 'Arraste um token direto para o mapa ou clique para posicioná-lo no centro.';
});

function onDragToken(ev, libId) {
  ev.dataTransfer.setData('application/x-guilenor-token', libId);
  ev.dataTransfer.effectAllowed = 'copy';
}

defineExpose({
  setTab(tab) {
    activeTab.value = tab;
  }
});
</script>
