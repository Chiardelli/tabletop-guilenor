<template>
  <div class="gm-login-backdrop">
    <form class="gm-login-card" @submit.prevent="onSubmit">
      <div class="gm-login-sigil" aria-hidden="true">
        <SvgIcon name="sparkle-brand" size="xl" />
      </div>
      <h1>Tabletop — Guilenor</h1>
      <p class="gm-login-sub">
        {{ store.authChecking ? 'Conectando ao servidor...' : 'Área restrita ao Mestre da Sessão' }}
      </p>

      <template v-if="store.authChecking">
        <p class="gm-login-sub">Aguarde um instante enquanto verificamos o acesso.</p>
      </template>

      <template v-else-if="store.authError">
        <p class="gm-login-error" role="alert">{{ store.authError }}</p>
        <button type="button" class="btn-primary-rpg gm-login-btn" @click="retryConnection">
          <SvgIcon name="play" size="sm" />
          <span>Tentar novamente</span>
        </button>
      </template>

      <template v-else>
        <label class="gm-login-field">
          <span>Senha do Mestre</span>
          <input
            v-model="password"
            type="password"
            autocomplete="current-password"
            placeholder="Digite a senha de acesso"
            autofocus
            required
          />
        </label>

        <p v-if="errorMsg" class="gm-login-error" role="alert">{{ errorMsg }}</p>

        <button type="submit" class="btn-primary-rpg gm-login-btn" :disabled="submitting || !password.trim()">
          <SvgIcon name="play" size="sm" />
          <span>{{ submitting ? 'Verificando...' : 'Entrar no Estúdio' }}</span>
        </button>
      </template>

      <RouterLink class="gm-login-player-link" to="/player">
        Abrir Tela dos Jogadores (somente visualização)
      </RouterLink>
    </form>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { RouterLink } from 'vue-router';
import { useTabletopStore } from '../stores/tabletop.js';
import SvgIcon from './SvgIcon.vue';

const store = useTabletopStore();
const password = ref('');
const errorMsg = ref('');
const submitting = ref(false);

async function retryConnection() {
  errorMsg.value = '';
  await store.init(store.sessionId, false);
}

async function onSubmit() {
  if (!password.value.trim() || submitting.value) return;
  submitting.value = true;
  errorMsg.value = '';
  try {
    await store.loginGm(password.value);
    password.value = '';
  } catch (err) {
    errorMsg.value = err?.message || 'Senha incorreta.';
  } finally {
    submitting.value = false;
  }
}
</script>
