<template>
  <Transition name="modal-fade">
    <div
      v-if="open"
      class="modal-backdrop"
      role="dialog"
      aria-modal="true"
      :aria-label="title"
      @click.self="$emit('cancel')"
    >
      <div class="modal-card confirm-dialog-card">
        <div class="modal-head">
          <div class="modal-head-title">
            <span class="modal-head-crest confirm-crest" aria-hidden="true">
              <SvgIcon :name="icon" size="md" />
            </span>
            <div>
              <h3>{{ title }}</h3>
            </div>
          </div>
          <button type="button" class="modal-close" aria-label="Fechar" @click="$emit('cancel')">
            <SvgIcon name="x" size="md" />
          </button>
        </div>

        <div class="confirm-dialog-body">
          <p class="confirm-dialog-message">{{ message }}</p>
          <p v-if="hint" class="confirm-dialog-hint">{{ hint }}</p>
        </div>

        <div class="modal-foot">
          <button ref="cancelRef" type="button" class="mini-btn confirm-cancel-btn" @click="$emit('cancel')">
            <span>Cancelar</span>
          </button>
          <button type="button" class="btn-danger-rpg" @click="$emit('confirm')">
            <SvgIcon :name="icon" size="xs" />
            <span>{{ confirmLabel }}</span>
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { nextTick, ref, watch } from 'vue';
import SvgIcon from './SvgIcon.vue';

const props = defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, default: 'Confirmar ação' },
  message: { type: String, default: '' },
  hint: { type: String, default: '' },
  confirmLabel: { type: String, default: 'Excluir' },
  icon: { type: String, default: 'trash' }
});

defineEmits(['confirm', 'cancel']);

const cancelRef = ref(null);

// Foco inicial no Cancelar: um Enter acidental nunca confirma a exclusão.
watch(
  () => props.open,
  async (isOpen) => {
    if (isOpen) {
      await nextTick();
      cancelRef.value?.focus();
    }
  }
);
</script>
