<template>
  <header class="app-topbar">
    <div class="topbar-brand">
      <span class="brand-sigil" aria-hidden="true">
        <SvgIcon name="sparkle-brand" size="lg" />
      </span>
      <span class="brand-title">Tabletop — Guilenor</span>
      <span
        class="status-pill"
        :class="{ online: store.backendOnline }"
        :title="store.backendOnline ? 'Sincronizado via FastAPI WebSocket' : 'Operando em modo local (BroadcastChannel)'"
      >
        <span class="status-dot"></span>
        {{ store.backendOnline ? 'Online' : 'Local' }}
      </span>
    </div>

    <!-- Ações Rápidas da Sessão -->
    <div class="topbar-center">
      <button
        type="button"
        class="topbar-btn"
        :class="{ 'is-active': store.data.curtain }"
        title="Ocultar ou revelar a tela dos jogadores (Atalho: C)"
        @click="store.toggleCurtain()"
      >
        <SvgIcon name="curtain" size="sm" />
        <span>{{ store.data.curtain ? 'Cortina: ON' : 'Cortina' }}</span>
      </button>

      <button
        type="button"
        class="btn-primary-rpg"
        title="Avançar para o próximo turno (Atalho: Espaço ou N)"
        @click="store.advanceTurn()"
      >
        <SvgIcon name="play" size="sm" />
        <span>Próximo Turno</span>
      </button>

      <button
        type="button"
        class="topbar-btn icon-only"
        :disabled="!store.canUndo"
        title="Desfazer última ação (Ctrl+Z)"
        aria-label="Desfazer"
        @click="store.undo()"
      >
        <SvgIcon name="undo" size="md" />
      </button>
    </div>

    <!-- Controles de Tela dos Jogadores, Prévia, Tema e Configurações -->
    <div class="topbar-right">
      <button
        type="button"
        class="topbar-btn"
        :class="{ 'is-active': layout === 'split' }"
        title="Mostra uma prévia ao vivo da tela dos jogadores ao lado"
        @click="$emit('update:layout', layout === 'split' ? 'gm' : 'split')"
      >
        <SvgIcon name="split" size="sm" />
        <span>Prévia</span>
      </button>

      <button
        type="button"
        class="topbar-btn tv-btn"
        :class="{ 'is-connected': store.playersConnected > 0 }"
        title="Abre a Tela dos Jogadores sincronizada para colocar na TV ou 2º monitor"
        @click="$emit('open-second-window')"
      >
        <span v-if="store.playersConnected > 0" class="conn-dot"></span>
        <SvgIcon name="tv" size="sm" />
        <span>
          {{ store.playersConnected > 0 ? `TV Conectada (${store.playersConnected})` : 'Tela dos Jogadores' }}
        </span>
      </button>

      <!-- Menu Discreto de Tema & Sessão -->
      <div ref="menuRef" class="dropdown-wrap">
        <button
          type="button"
          class="topbar-btn icon-only"
          :class="{ 'is-active': menuOpen }"
          title="Tema visual e opções da campanha"
          aria-label="Configurações e temas"
          @click.stop="menuOpen = !menuOpen"
        >
          <SvgIcon name="settings" size="md" />
        </button>

        <div v-if="menuOpen" class="dropdown-menu" role="menu">
          <div class="dropdown-header">Tema Visual</div>
          <button
            v-for="t in THEMES"
            :key="t.id"
            type="button"
            class="dropdown-item"
            :class="{ active: store.data.theme === t.id }"
            role="menuitem"
            @click="selectTheme(t.id)"
          >
            <span class="theme-dot" :style="{ background: t.swatch }"></span>
            <span class="dropdown-item-label">{{ t.label }}</span>
            <SvgIcon v-if="store.data.theme === t.id" name="check" size="xs" />
          </button>

          <div class="dropdown-sep"></div>
          <div class="dropdown-header">Campanha</div>
          <button type="button" class="dropdown-item" role="menuitem" @click="triggerImportJson">
            Importar Backup (.json)
          </button>
          <button type="button" class="dropdown-item" role="menuitem" @click="exportJson">
            Exportar Backup (.json)
          </button>
          <button type="button" class="dropdown-item danger" role="menuitem" @click="askResetSession">
            Limpar Campanha
          </button>
          <template v-if="store.authRequired">
            <div class="dropdown-sep"></div>
            <button type="button" class="dropdown-item" role="menuitem" @click="logout">
              Bloquear Estúdio (Sair)
            </button>
          </template>
          <input
            ref="jsonInputRef"
            type="file"
            accept=".json,application/json"
            hidden
            @change="onImportJsonFile"
          />
        </div>
      </div>

      <button
        type="button"
        class="topbar-btn icon-only"
        title="Tela cheia (ESC para sair)"
        aria-label="Tela cheia"
        @click="$emit('enter-zen')"
      >
        <SvgIcon name="maximize" size="md" />
      </button>
    </div>

    <ConfirmDialog
      :open="resetConfirmOpen"
      title="Limpar toda a campanha?"
      message="Isso apaga mapas, cenas, tokens, ordem de turno e desenhos da sessão atual, voltando ao estado inicial."
      hint="A ação vale para todos os jogadores conectados e não pode ser desfeita depois de sair da página."
      confirm-label="Limpar tudo"
      @confirm="confirmResetSession"
      @cancel="resetConfirmOpen = false"
    />
  </header>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { THEMES } from '../constants.js';
import { useTabletopStore } from '../stores/tabletop.js';
import ConfirmDialog from './ConfirmDialog.vue';
import SvgIcon from './SvgIcon.vue';

defineProps({
  layout: { type: String, required: true }
});

defineEmits(['update:layout', 'open-second-window', 'enter-zen']);

const store = useTabletopStore();
const menuOpen = ref(false);
const menuRef = ref(null);
const jsonInputRef = ref(null);
const resetConfirmOpen = ref(false);

function selectTheme(id) {
  store.setTheme(id);
  menuOpen.value = false;
}

function triggerImportJson() {
  jsonInputRef.value?.click();
}

function onImportJsonFile(ev) {
  const file = ev.target.files?.[0];
  ev.target.value = '';
  menuOpen.value = false;
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (loadEv) => {
    try {
      const parsed = JSON.parse(String(loadEv.target?.result || ''));
      store.importCampaignState(parsed);
    } catch {
      store.notify('Não foi possível ler o arquivo JSON selecionado.');
    }
  };
  reader.readAsText(file);
}

function exportJson() {
  menuOpen.value = false;
  const blob = new Blob([JSON.stringify({ app: 'Tabletop Guilenor', state: store.data }, null, 2)], {
    type: 'application/json'
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `guilenor-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function askResetSession() {
  menuOpen.value = false;
  resetConfirmOpen.value = true;
}

async function confirmResetSession() {
  resetConfirmOpen.value = false;
  await store.resetCampaign();
}

async function logout() {
  menuOpen.value = false;
  await store.logoutGm();
}

function onDocClick(ev) {
  if (menuRef.value && !menuRef.value.contains(ev.target)) {
    menuOpen.value = false;
  }
}

onMounted(() => document.addEventListener('click', onDocClick));
onBeforeUnmount(() => document.removeEventListener('click', onDocClick));
</script>
