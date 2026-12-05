<template>
  <div class="draw-toolbar" role="toolbar" aria-label="Ferramentas de desenho" @pointerdown.stop @click.stop>
    <button
      type="button"
      class="draw-tool-btn"
      :class="{ active: store.drawTool === 'pen' }"
      title="Caneta — desenhar livremente no mapa"
      @click="store.setDrawTool('pen')"
    >
      <SvgIcon name="pen" size="sm" />
    </button>
    <button
      type="button"
      class="draw-tool-btn"
      :class="{ active: store.drawTool === 'eraser' }"
      title="Borracha — clique ou arraste sobre um traço para apagá-lo"
      @click="store.setDrawTool('eraser')"
    >
      <SvgIcon name="eraser" size="sm" />
    </button>

    <div class="draw-toolbar-sep"></div>

    <button
      v-for="c in DRAW_COLORS"
      :key="c.color"
      type="button"
      class="draw-swatch"
      :class="{ active: store.drawColor === c.color && store.drawTool === 'pen' }"
      :style="{ background: c.color }"
      :title="c.label"
      @click="store.setDrawColor(c.color)"
    ></button>

    <div class="draw-toolbar-sep"></div>

    <button
      v-for="w in DRAW_WIDTHS"
      :key="w.value"
      type="button"
      class="draw-tool-btn draw-width-btn"
      :class="{ active: store.drawWidth === w.value }"
      :title="`Espessura ${w.label}`"
      @click="store.setDrawWidth(w.value)"
    >
      <span class="draw-width-dot" :style="{ width: `${w.value + 2}px`, height: `${w.value + 2}px` }"></span>
    </button>

    <div class="draw-toolbar-sep"></div>

    <button
      type="button"
      class="draw-tool-btn"
      :disabled="!store.canUndo"
      title="Desfazer último traço (Ctrl+Z)"
      @click="store.undo()"
    >
      <SvgIcon name="undo" size="sm" />
    </button>
    <button
      type="button"
      class="draw-tool-btn"
      :class="{ 'confirm-armed': clearArmed }"
      :title="clearArmed ? 'Clique novamente para confirmar' : 'Limpar todos os desenhos deste mapa'"
      @click="onClearClick"
    >
      <SvgIcon name="trash" size="sm" />
      <span v-if="clearArmed" class="draw-confirm-label">Confirma?</span>
    </button>

    <div class="draw-toolbar-sep"></div>

    <button
      type="button"
      class="draw-tool-btn"
      title="Sair do modo de desenho (Esc)"
      @click="store.toggleDrawMode(false)"
    >
      <SvgIcon name="x" size="sm" />
    </button>
  </div>
</template>

<script setup>
import { onBeforeUnmount, ref } from 'vue';
import { DRAW_COLORS, DRAW_WIDTHS } from '../domain/drawing.js';
import { useTabletopStore } from '../stores/tabletop.js';
import SvgIcon from './SvgIcon.vue';

const store = useTabletopStore();
const clearArmed = ref(false);
let armTimer = null;

onBeforeUnmount(() => clearTimeout(armTimer));

function onClearClick() {
  if (!clearArmed.value) {
    clearArmed.value = true;
    clearTimeout(armTimer);
    armTimer = setTimeout(() => {
      clearArmed.value = false;
    }, 2600);
    return;
  }
  clearTimeout(armTimer);
  clearArmed.value = false;
  store.clearMapDrawings();
}
</script>
