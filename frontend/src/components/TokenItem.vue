<template>
  <div
    class="board-token"
    :class="tokenClasses"
    :style="tokenStyle"
    :data-token-id="token.id"
    @pointerdown="onPointerDown"
  >
    <Transition name="ring-pop">
      <div v-if="isActiveTurn" class="active-turn-ring"></div>
    </Transition>

    <div class="token-disc-wrap">
      <div class="token-disc" :class="{ 'has-svg-frame': !token.isMonster }">
        <img :src="token.src" :alt="token.name" draggable="false" />
      </div>
      <TokenFrameSvg
        v-if="!token.isMonster"
        :border-style="token.borderStyle || 'classic'"
        :color="token.border || '#d4a656'"
      />
    </div>

    <div class="token-cond-fx">
      <div
        v-for="cond in activeConditions"
        :key="cond.key"
        class="cond-fx"
        :class="`cond-fx-${cond.key}`"
      >
        <span v-for="(p, i) in cond.particles || []" :key="i">{{ p }}</span>
      </div>
    </div>

    <div v-if="isGm && token.hidden" class="token-hidden-badge" title="Oculto dos jogadores">
      <SvgIcon name="eye-off" size="xs" />
    </div>

    <div class="token-badges">
      <span
        v-for="cond in activeConditions.slice(0, 4)"
        :key="cond.key"
        class="token-badge-dot"
        :title="cond.label"
        :style="{ '--vfx-color': cond.color }"
      >
        <SvgIcon :name="cond.icon" size="xs" />
      </span>
    </div>

    <div class="token-nameplate">{{ token.name }}</div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { DND_CONDITIONS_MAP } from '../constants.js';
import { getTokenDimensionsPct } from '../domain/grid.js';
import SvgIcon from './SvgIcon.vue';
import TokenFrameSvg from './TokenFrameSvg.vue';

const props = defineProps({
  token: { type: Object, required: true },
  gridCols: { type: Number, default: 18 },
  isGm: { type: Boolean, default: false },
  isActiveTurn: { type: Boolean, default: false },
  isSelected: { type: Boolean, default: false },
  isDragging: { type: Boolean, default: false }
});

const emit = defineEmits(['pointerdown-token']);

const activeConditions = computed(() =>
  (props.token.vfx || [])
    .map((key) => DND_CONDITIONS_MAP[key])
    .filter(Boolean)
);

const tokenClasses = computed(() => {
  const classes = {
    'is-active-turn': props.isActiveTurn,
    'is-selected': props.isSelected,
    'is-monster': Boolean(props.token.isMonster),
    'is-hidden-gm': Boolean(props.isGm && props.token.hidden),
    dragging: props.isDragging
  };
  for (const cond of activeConditions.value) {
    classes[`vfx-${cond.key}`] = true;
  }
  return classes;
});

const tokenStyle = computed(() => {
  const { wPct, hPct } = getTokenDimensionsPct(props.token.size, props.gridCols);
  return {
    left: `${props.token.x}%`,
    top: `${props.token.y}%`,
    width: `${wPct}%`,
    height: `${hPct}%`,
    '--token-border': props.token.border || '#d4a656'
  };
});

function onPointerDown(ev) {
  if (!props.isGm) return;
  emit('pointerdown-token', { ev, token: props.token });
}
</script>
