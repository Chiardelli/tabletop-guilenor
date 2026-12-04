<template>
  <aside
    class="turn-rail"
    :class="{ 'is-hidden': store.data.mode !== 'combat' || !store.data.showTurnRail || !entries.length }"
    aria-label="Ordem do Turno"
  >
    <div class="turn-rail-header">
      <span class="rail-deco">⸻</span>
      <h2>Ordem do Turno</h2>
      <span class="rail-round">Rodada {{ store.data.round }}</span>
    </div>

    <TransitionGroup name="rail-move" tag="ol" class="turn-rail-list">
      <li
        v-for="item in entries"
        :key="item.token.id"
        class="turn-rail-item"
        :class="{ 'is-active': item.isActive, 'is-next': item.isNext, 'is-defeated': item.isDefeated }"
      >
        <div class="rail-avatar-wrap">
          <img
            class="rail-avatar"
            :class="{ 'is-monster': item.token.isMonster, 'has-svg-frame': !item.token.isMonster }"
            :src="item.token.src"
            :alt="item.token.name"
            :style="{ '--token-border': item.token.border }"
          />
          <TokenFrameSvg
            v-if="!item.token.isMonster"
            :border-style="item.token.borderStyle || 'classic'"
            :color="item.token.border || '#d4a656'"
          />
        </div>
        <span class="rail-name">{{ item.token.name }}</span>
        <span v-if="item.isNext" class="rail-next-tag">Próximo</span>
        <div v-if="item.badges.length" class="rail-vfx-row">
          <span
            v-for="b in item.badges.slice(0, 4)"
            :key="b.key"
            class="rail-vfx-pill"
            :title="b.label"
            :style="{ '--vfx-color': b.color }"
          >
            <SvgIcon :name="b.icon" size="xs" />
          </span>
        </div>
      </li>
    </TransitionGroup>
  </aside>
</template>

<script setup>
import { computed } from 'vue';
import { DND_CONDITIONS_MAP } from '../constants.js';
import { useTabletopStore } from '../stores/tabletop.js';
import SvgIcon from './SvgIcon.vue';
import TokenFrameSvg from './TokenFrameSvg.vue';

const store = useTabletopStore();

const entries = computed(() => {
  const order = store.data.turnOrder;
  const tokenMap = new Map(store.data.boardTokens.map((t) => [t.id, t]));
  const nextIdx = order.length > 1 ? (store.data.activeTurnIndex + 1) % order.length : -1;

  return order
    .map((entry, idx) => {
      const token = tokenMap.get(entry.tokenId);
      if (!token || token.hidden) return null;
      const vfx = token.vfx || [];
      return {
        token,
        isActive: idx === store.data.activeTurnIndex,
        isNext: idx === nextIdx && idx !== store.data.activeTurnIndex,
        isDefeated: vfx.includes('inconsciente') || vfx.includes('petrificado'),
        badges: vfx.map((k) => DND_CONDITIONS_MAP[k]).filter(Boolean)
      };
    })
    .filter(Boolean);
});
</script>
