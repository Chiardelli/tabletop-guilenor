<template>
  <div class="insp-pane active">
    <div class="turns-note">
      <strong>Dados físicos na mesa:</strong> anote o resultado, clique em <strong>Ordenar</strong> ou ajuste com ↑ / ↓.
    </div>

    <div class="turns-controls-top">
      <button type="button" class="btn-primary-rpg" @click="store.advanceTurn()">
        <SvgIcon name="play" size="xs" />
        <span>Próximo</span>
      </button>
      <button type="button" class="mini-btn" title="Ordenar do maior para o menor dado" @click="store.sortTurnOrder()">
        <SvgIcon name="sort-desc" size="xs" />
        <span>Ordenar</span>
      </button>
      <button type="button" class="mini-btn" title="Voltar para Rodada 1" @click="store.resetRound()">
        R1
      </button>
    </div>

    <ul class="gm-turn-list">
      <li
        v-for="(item, idx) in entries"
        :key="item.entry.tokenId"
        class="gm-turn-item"
        :class="{ 'is-active': idx === store.data.activeTurnIndex }"
      >
        <img
          class="gm-turn-avatar"
          :class="{ 'is-monster': item.token.isMonster }"
          :src="item.token.src"
          :alt="item.token.name"
          :style="{ '--token-border': item.token.border }"
        />
        <button
          type="button"
          class="gm-turn-name-btn"
          :title="item.token.fullName || item.token.name"
          @click="store.jumpToTurn(idx)"
        >
          {{ idx === store.data.activeTurnIndex ? '▶ ' : '' }}{{ item.token.name }}{{ item.token.hidden ? ' (oculto)' : '' }}
        </button>
        <input
          class="gm-init-input"
          type="number"
          :value="item.entry.init"
          title="Valor do dado físico"
          @change="(ev) => store.setInitiative(idx, ev.target.value)"
        />
        <div class="turn-order-btns">
          <button type="button" class="tiny-icon-btn" title="Subir" @click="store.moveTurnEntry(idx, -1)">
            <SvgIcon name="chev-up" size="xs" />
          </button>
          <button type="button" class="tiny-icon-btn" title="Descer" @click="store.moveTurnEntry(idx, 1)">
            <SvgIcon name="chev-down" size="xs" />
          </button>
          <button type="button" class="tiny-icon-btn" title="Remover" @click="store.removeTurnEntry(idx)">
            <SvgIcon name="x" size="xs" />
          </button>
        </div>
      </li>
    </ul>

    <div class="turns-add-row">
      <select v-model="selectedAddId" aria-label="Adicionar token à ordem do turno">
        <option v-if="!store.availableTurnTokens.length" value="">Todos os tokens já estão na lista</option>
        <option v-for="t in store.availableTurnTokens" :key="t.id" :value="t.id">
          {{ t.fullName || t.name }}
        </option>
      </select>
      <button
        type="button"
        class="mini-btn"
        :disabled="!selectedAddId"
        @click="addSelected"
      >
        + Incluir
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watchEffect } from 'vue';
import { useTabletopStore } from '../stores/tabletop.js';
import SvgIcon from './SvgIcon.vue';

const store = useTabletopStore();
const selectedAddId = ref('');

const entries = computed(() => {
  const tokenMap = new Map(store.data.boardTokens.map((t) => [t.id, t]));
  return store.data.turnOrder
    .map((entry) => {
      const token = tokenMap.get(entry.tokenId);
      return token ? { entry, token } : null;
    })
    .filter(Boolean);
});

watchEffect(() => {
  const avail = store.availableTurnTokens;
  if (!avail.length) {
    selectedAddId.value = '';
  } else if (!avail.some((t) => t.id === selectedAddId.value)) {
    selectedAddId.value = avail[0].id;
  }
});

function addSelected() {
  if (!selectedAddId.value) return;
  store.addToTurnOrder(selectedAddId.value, 12);
}
</script>
