<template>
  <div class="insp-pane active">
    <div v-if="!tok" class="selected-token-card">
      <div class="sel-tok-info">
        <div class="sel-tok-name">Nenhum token selecionado</div>
        <div class="sel-tok-sub">Clique em qualquer token no mapa para ajustar tamanho e condições.</div>
      </div>
    </div>

    <template v-else>
      <div class="selected-token-card">
        <div class="sel-tok-avatar-wrap">
          <img
            class="sel-tok-avatar"
            :class="{ 'is-monster': tok.isMonster, 'has-svg-frame': !tok.isMonster }"
            :src="tok.src"
            :alt="tok.name"
            :style="{ borderColor: tok.border }"
          />
          <TokenFrameSvg
            v-if="!tok.isMonster"
            :border-style="tok.borderStyle || 'classic'"
            :color="tok.border || '#d4a656'"
          />
        </div>
        <div class="sel-tok-info">
          <input
            type="text"
            class="sel-tok-name-input"
            :value="tok.fullName || tok.name"
            title="Clique para renomear este token"
            @change="(ev) => store.updateSelectedToken({ fullName: ev.target.value })"
          />
          <div class="sel-tok-sub">
            {{ tok.isMonster ? 'Monstro' : 'Token' }}{{ tok.hidden ? ' · Oculto' : '' }} · {{ tok.size }}×{{ tok.size }} · {{ tok.vfx.length }} condição(ões)
          </div>
        </div>
      </div>

      <div class="insp-section">
        <div class="insp-label">Aparência &amp; Visibilidade</div>
        <div class="token-quick-props">
          <input
            type="color"
            :value="normalizeHex(tok.border)"
            title="Cor da moldura do token"
            aria-label="Cor da moldura"
            @input="(ev) => store.updateSelectedToken({ border: ev.target.value })"
          />
          <button
            type="button"
            class="tool-chip"
            :class="{ active: tok.isMonster }"
            title="Alternar modo Monstro (sem borda)"
            @click="store.updateSelectedToken({ isMonster: !tok.isMonster })"
          >
            <SvgIcon name="skull" size="xs" />
            <span>{{ tok.isMonster ? 'Sem Borda' : 'Com Borda' }}</span>
          </button>
          <button
            type="button"
            class="tool-chip"
            :class="{ active: tok.hidden }"
            title="Ocultar apenas na tela dos jogadores (emboscada)"
            @click="store.updateSelectedToken({ hidden: !tok.hidden })"
          >
            <SvgIcon :name="tok.hidden ? 'eye-off' : 'eye'" size="xs" />
            <span>{{ tok.hidden ? 'Oculto' : 'Visível' }}</span>
          </button>
        </div>

        <div v-if="!tok.isMonster" class="insp-border-picker">
          <div class="insp-label">Moldura do Token</div>
          <div class="insp-border-grid">
            <button
              v-for="bs in TOKEN_BORDER_STYLES"
              :key="bs.id"
              type="button"
              class="insp-border-opt"
              :class="{ active: (tok.borderStyle || 'classic') === bs.id }"
              :title="`${bs.label} — ${bs.desc}`"
              @click="store.updateSelectedToken({ borderStyle: bs.id })"
            >
              <span class="insp-border-preview">
                <TokenFrameSvg :border-style="bs.id" :color="normalizeHex(tok.border)" />
              </span>
              <span>{{ bs.label }}</span>
            </button>
          </div>
        </div>

        <div class="insp-label">Tamanho na Grade</div>
        <div class="size-pills">
          <button
            v-for="sz in TOKEN_SIZES"
            :key="sz.value"
            type="button"
            class="size-pill"
            :class="{ active: tok.size === sz.value }"
            @click="store.updateSelectedToken({ size: sz.value })"
          >
            {{ sz.label }}
          </button>
        </div>

        <div class="insp-label-row">
          <div class="insp-label">Condições D&amp;D</div>
          <button
            v-if="tok.vfx.length"
            type="button"
            class="clear-cond-btn"
            @click="store.clearConditions()"
          >
            Limpar
          </button>
        </div>

        <div class="vfx-grid">
          <button
            v-for="cond in DND_CONDITIONS"
            :key="cond.key"
            type="button"
            class="vfx-chip"
            :class="{ active: tok.vfx.includes(cond.key) }"
            :style="{ '--vfx-color': cond.color }"
            @click="store.toggleCondition(cond.key)"
          >
            <SvgIcon :name="cond.icon" size="xs" />
            <span>{{ cond.label }}</span>
          </button>
        </div>

        <div class="insp-label">Efeitos Instantâneos</div>
        <div class="burst-grid">
          <button
            v-for="b in BURST_ACTIONS"
            :key="b.id"
            type="button"
            class="burst-btn"
            :class="b.variant"
            @click="store.triggerBurst(b.id, tok.x, tok.y)"
          >
            <SvgIcon :name="b.icon" size="xs" />
            <span>{{ b.label }}</span>
          </button>
        </div>

        <div class="insp-footer-actions">
          <button
            type="button"
            class="mini-btn"
            :disabled="isInTurnOrder"
            @click="store.addToTurnOrder(tok.id, 10)"
          >
            <SvgIcon :name="isInTurnOrder ? 'check' : 'plus'" size="xs" />
            <span>{{ isInTurnOrder ? 'Na Ordem do Turno' : 'Adicionar ao Turno' }}</span>
          </button>
          <div class="insp-action-pair">
            <button type="button" class="mini-btn" @click="store.duplicateSelectedToken()">
              <SvgIcon name="copy" size="xs" />
              <span>Duplicar</span>
            </button>
            <button type="button" class="mini-btn danger" @click="store.removeSelectedToken()">
              <SvgIcon name="trash" size="xs" />
              <span>Remover</span>
            </button>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { BURST_ACTIONS, DND_CONDITIONS, TOKEN_BORDER_STYLES, TOKEN_SIZES } from '../constants.js';
import { useTabletopStore } from '../stores/tabletop.js';
import SvgIcon from './SvgIcon.vue';
import TokenFrameSvg from './TokenFrameSvg.vue';

const store = useTabletopStore();
const tok = computed(() => store.selectedToken);
const isInTurnOrder = computed(() =>
  Boolean(tok.value && store.data.turnOrder.some((e) => e.tokenId === tok.value.id))
);

function normalizeHex(color) {
  return typeof color === 'string' && /^#[0-9a-f]{6}$/i.test(color) ? color : '#d4a656';
}
</script>
