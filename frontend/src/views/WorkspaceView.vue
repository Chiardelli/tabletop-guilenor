<template>
  <GmLoginGate v-if="!isExternalPlayer && (store.authChecking || (store.authRequired && !store.gmAuthenticated))" />

  <div
    v-else
    class="app-shell"
    :class="{ 'zen-mode': zenMode || isExternalPlayer, 'player-window-mode': isExternalPlayer }"
    :data-layout="layout"
  >
    <AppTopBar
      v-if="!isExternalPlayer"
      v-model:layout="layout"
      @open-second-window="openSecondWindow"
      @enter-zen="enterZen"
    />

    <button
      v-if="zenMode && !isExternalPlayer"
      type="button"
      class="exit-zen-btn"
      @click="exitZen"
    >
      <SvgIcon name="x" size="xs" />
      <span>Sair da Tela Cheia</span>
    </button>

    <main class="workspace">
      <PlayerScreen
        v-if="layout === 'split' || layout === 'player'"
        :is-preview="layout === 'split'"
        :is-external-player="isExternalPlayer"
      />
      <GmScreen
        v-if="!isExternalPlayer && (layout === 'split' || layout === 'gm')"
        ref="gmScreenRef"
        @open-import="openImportModal"
      />
    </main>

    <ImportModal
      :open="importOpen"
      :initial-category="importCategory"
      @close="importOpen = false"
      @imported="(tab) => gmScreenRef?.setLibraryTab(tab)"
    />

    <Transition name="toast-pop">
      <div v-if="store.toastMessage" class="app-toast" role="status" aria-live="polite">
        {{ store.toastMessage }}
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { DEFAULT_SESSION_ID } from '../constants.js';
import { useTabletopStore } from '../stores/tabletop.js';
import AppTopBar from '../components/AppTopBar.vue';
import GmLoginGate from '../components/GmLoginGate.vue';
import GmScreen from '../components/GmScreen.vue';
import ImportModal from '../components/ImportModal.vue';
import PlayerScreen from '../components/PlayerScreen.vue';
import SvgIcon from '../components/SvgIcon.vue';

const props = defineProps({
  initialLayout: { type: String, default: 'gm' },
  isExternalPlayer: { type: Boolean, default: false }
});

const route = useRoute();
const store = useTabletopStore();

const layout = ref(props.initialLayout);
const zenMode = ref(false);
const importOpen = ref(false);
const importCategory = ref('token');
const gmScreenRef = ref(null);

watch(
  () => store.data.theme,
  (theme) => {
    document.documentElement.setAttribute('data-theme', theme || 'lava');
  },
  { immediate: true }
);

function openImportModal(cat = 'token') {
  importCategory.value = typeof cat === 'string' ? cat : 'token';
  importOpen.value = true;
}

function openSecondWindow() {
  const session = encodeURIComponent(store.sessionId);
  window.open(`/player?session=${session}`, 'GuilenorPlayerWindow', 'width=1280,height=760');
}

function enterZen() {
  zenMode.value = true;
  if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
  }
}

function exitZen() {
  zenMode.value = false;
  if (document.fullscreenElement && document.exitFullscreen) {
    document.exitFullscreen().catch(() => {});
  }
}

function onFullscreenChange() {
  if (!document.fullscreenElement && !props.isExternalPlayer) {
    zenMode.value = false;
  }
}

function onKeyDown(ev) {
  if (ev.key === 'Escape' && !props.isExternalPlayer) {
    store.toggleDrawMode(false);
    exitZen();
    importOpen.value = false;
    return;
  }
  if (props.isExternalPlayer) return;

  const target = ev.target;
  if (
    target instanceof HTMLElement &&
    (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable)
  ) {
    return;
  }

  if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'z') {
    ev.preventDefault();
    store.undo();
    return;
  }
  if (ev.ctrlKey || ev.metaKey || ev.altKey) return;

  const key = ev.key.toLowerCase();
  if (key === ' ' || key === 'n') {
    ev.preventDefault();
    store.advanceTurn();
  } else if (key === 'c') {
    store.toggleCurtain();
  } else if (key === 'g') {
    store.updateGrid({ gridEnabled: !store.data.gridEnabled });
  } else if (key === 'p') {
    store.togglePingMode();
  } else if (key === 'd') {
    store.toggleDrawMode();
  }
}

onMounted(() => {
  const sessionId = String(route.query.session || DEFAULT_SESSION_ID);
  store.init(sessionId, props.isExternalPlayer);
  document.title = props.isExternalPlayer
    ? 'Tabletop — Guilenor | Tela dos Jogadores'
    : 'Tabletop — Guilenor';
  window.addEventListener('keydown', onKeyDown);
  document.addEventListener('fullscreenchange', onFullscreenChange);
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeyDown);
  document.removeEventListener('fullscreenchange', onFullscreenChange);
  store.dispose();
});
</script>
