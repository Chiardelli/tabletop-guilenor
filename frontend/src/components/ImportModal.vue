<template>
  <Transition name="modal-fade">
    <div v-if="open" class="modal-backdrop" role="dialog" aria-modal="true" @click.self="close">
      <div class="modal-card modal-studio">
        <!-- Cabeçalho medieval moderno -->
        <div class="modal-head">
          <div class="modal-head-title">
            <span class="modal-head-crest" aria-hidden="true">
              <SvgIcon :name="activeCategoryMeta.icon" size="md" />
            </span>
            <div>
              <h3>{{ activeCategoryMeta.heading }}</h3>
              <p class="modal-head-sub">{{ activeCategoryMeta.subtitle }}</p>
            </div>
          </div>
          <button type="button" class="modal-close" aria-label="Fechar" @click="close">
            <SvgIcon name="x" size="md" />
          </button>
        </div>

        <!-- Seletor de categoria em abas visuais -->
        <div class="modal-cat-bar" role="tablist" aria-label="Tipo de item">
          <button
            v-for="cat in CATEGORIES"
            :key="cat.id"
            type="button"
            role="tab"
            class="modal-cat-pill"
            :class="{ active: category === cat.id }"
            :aria-selected="category === cat.id"
            @click="selectCategory(cat.id)"
          >
            <SvgIcon :name="cat.icon" size="sm" />
            <span>{{ cat.label }}</span>
          </button>
        </div>

        <!-- Corpo em 2 colunas: Palco de Prévia + Personalização -->
        <div class="modal-studio-body" :class="{ 'is-landscape': !isTokenCategory }">
          <!-- COLUNA ESQUERDA: Prévia ao vivo & Upload -->
          <div class="studio-preview-col">
            <label
              class="studio-stage-drop"
              :class="{ 'is-dragover': isDragOver, 'has-image': Boolean(previewUrl), 'is-landscape': !isTokenCategory }"
              @dragover.prevent="isDragOver = true"
              @dragleave="isDragOver = false"
              @drop.prevent="onDrop"
            >
              <input type="file" accept="image/*" :multiple="!isTokenCategory" hidden @change="onFileChange" />

              <!-- Modo lote (apenas Mapas e Cenas / Lore com 2+ imagens) -->
              <template v-if="!isTokenCategory && batchItems.length > 1">
                <div class="studio-batch-header">
                  <strong>{{ batchItems.length }} imagens selecionadas</strong>
                  <span>Clique aqui ou arraste mais para adicionar</span>
                </div>
                <div class="studio-batch-list" @click.prevent.stop>
                  <div v-for="(item, idx) in batchItems" :key="item.uid" class="studio-batch-item">
                    <img class="studio-batch-thumb" :src="item.previewUrl" :alt="item.name" />
                    <input
                      v-model="item.name"
                      type="text"
                      class="studio-batch-name"
                      placeholder="Nome do item"
                      @click.stop
                    />
                    <button
                      type="button"
                      class="studio-batch-remove"
                      title="Remover da fila"
                      aria-label="Remover da fila"
                      @click.prevent.stop="removeBatchItem(idx)"
                    >
                      <SvgIcon name="x" size="xs" />
                    </button>
                  </div>
                </div>
              </template>

              <!-- Palco circular ao vivo para Tokens e Monstros -->
              <template v-else-if="isTokenCategory">
                <div class="studio-pedestal-glow" :style="{ '--preview-color': border }"></div>

                <div class="studio-token-preview" :class="{ 'is-monster': category === 'monster' }">
                  <div class="studio-token-disc" :class="{ 'is-monster': category === 'monster' }">
                    <img v-if="previewUrl" :src="previewUrl" alt="Prévia do token" draggable="false" />
                    <div v-else class="studio-token-placeholder">
                      <SvgIcon :name="category === 'monster' ? 'skull' : 'upload'" size="xl" />
                      <span>Enviar arte</span>
                    </div>
                  </div>
                  <TokenFrameSvg
                    v-if="category === 'token'"
                    :border-style="borderStyle"
                    :color="border"
                  />
                </div>

                <div class="studio-nameplate-preview">
                  <span>{{ name.trim() || (category === 'monster' ? 'Novo Monstro' : 'Novo Aventureiro') }}</span>
                  <small>{{ sizeLabel }}</small>
                </div>

                <span class="studio-upload-chip">
                  <SvgIcon name="upload" size="xs" />
                  <span>{{ previewUrl ? 'Trocar imagem' : 'Escolher PNG, JPG ou WebP' }}</span>
                </span>
              </template>

              <!-- Palco widescreen 16:9 para Mapas e Cenas -->
              <template v-else>
                <img v-if="previewUrl" class="studio-landscape-img" :src="previewUrl" alt="Prévia da arte" />
                <div v-else class="studio-landscape-empty">
                  <span class="dz-icon"><SvgIcon name="image" size="xl" /></span>
                  <strong>Arraste ou clique para enviar</strong>
                  <span>Recomendado 16:9 · PNG, JPG ou WebP</span>
                </div>
                <span v-if="previewUrl" class="studio-upload-chip floating">
                  <SvgIcon name="upload" size="xs" />
                  <span>Trocar imagem</span>
                </span>
              </template>
            </label>
          </div>

          <!-- COLUNA DIREITA: Formulário & Molduras -->
          <div class="studio-form-col">
            <label class="studio-field">
              <span class="studio-field-label">Nome na mesa</span>
              <input
                v-model="name"
                type="text"
                class="studio-input"
                :placeholder="activeCategoryMeta.placeholder"
              />
            </label>

            <!-- Tamanho inicial para Tokens & Monstros -->
            <div v-if="isTokenCategory" class="studio-field">
              <span class="studio-field-label">Tamanho na grade</span>
              <div class="studio-size-row">
                <button
                  v-for="sz in TOKEN_SIZES"
                  :key="sz.value"
                  type="button"
                  class="studio-size-btn"
                  :class="{ active: defaultSize === sz.value }"
                  @click="defaultSize = sz.value"
                >
                  {{ sz.label }}
                </button>
              </div>
            </div>

            <!-- Personalização de Moldura (apenas Herói / NPC) -->
            <template v-if="category === 'token'">
              <div class="studio-field">
                <div class="studio-field-head">
                  <span class="studio-field-label">Moldura do Token</span>
                  <span class="studio-field-hint">{{ activeBorderMeta.desc }}</span>
                </div>
                <div class="border-style-grid">
                  <button
                    v-for="bs in TOKEN_BORDER_STYLES"
                    :key="bs.id"
                    type="button"
                    class="border-style-card"
                    :class="{ active: borderStyle === bs.id }"
                    @click="borderStyle = bs.id"
                  >
                    <span class="border-style-thumb">
                      <span class="border-style-thumb-core"></span>
                      <TokenFrameSvg :border-style="bs.id" :color="border" />
                    </span>
                    <span class="border-style-name">{{ bs.label }}</span>
                  </button>
                </div>
              </div>

              <div class="studio-field">
                <span class="studio-field-label">Cor do Metal / Acabamento</span>
                <div class="swatch-row">
                  <button
                    v-for="sw in TOKEN_BORDER_SWATCHES"
                    :key="sw.color"
                    type="button"
                    class="swatch-dot"
                    :class="{ active: border.toLowerCase() === sw.color.toLowerCase() }"
                    :style="{ '--swatch': sw.color }"
                    :title="sw.label"
                    :aria-label="sw.label"
                    @click="border = sw.color"
                  ></button>
                  <label class="swatch-custom" title="Escolher cor personalizada">
                    <input v-model="border" type="color" aria-label="Cor personalizada da moldura" />
                    <span class="swatch-custom-ring" :style="{ background: border }"></span>
                  </label>
                </div>
              </div>
            </template>

            <!-- Aviso elegante para Monstros -->
            <div v-else-if="category === 'monster'" class="studio-info-note">
              <SvgIcon name="skull" size="sm" />
              <p>
                <strong>Recorte livre sem moldura:</strong> monstros são projetados diretamente sobre o mapa com sombra projetada para valorizar PNGs com fundo transparente.
              </p>
            </div>

            <!-- Dica para Mapas e Cenas -->
            <div v-else class="studio-info-note">
              <SvgIcon :name="category === 'map' ? 'map' : 'scroll'" size="sm" />
              <p v-if="category === 'map'">
                O mapa entra direto no palco tático com grade ajustável (colunas, opacidade e calibração X/Y).
              </p>
              <p v-else>
                Cenas de Lore aparecem em tela cheia cinemática com movimento suave e título editável ao vivo. Você pode selecionar várias imagens de uma vez para importar em lote!
              </p>
            </div>

            <p v-if="uploadError" class="studio-error-banner" role="alert">
              {{ uploadError }}
            </p>
          </div>
        </div>

        <!-- Rodapé -->
        <div class="modal-foot">
          <button type="button" class="mini-btn" @click="close">Cancelar</button>
          <button type="button" class="btn-primary-rpg" :disabled="!hasReadyFiles || uploading" @click="submit">
            <SvgIcon name="plus" size="xs" />
            <span>{{ submitLabel }}</span>
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { TOKEN_BORDER_STYLES, TOKEN_BORDER_SWATCHES, TOKEN_SIZES } from '../constants.js';
import { useTabletopStore } from '../stores/tabletop.js';
import SvgIcon from './SvgIcon.vue';
import TokenFrameSvg from './TokenFrameSvg.vue';

const CATEGORIES = [
  {
    id: 'token',
    label: 'Herói / NPC',
    icon: 'sparkles',
    heading: 'Forjar Novo Token',
    subtitle: 'Personalize a arte, moldura medieval e tamanho antes de posicionar na mesa.',
    placeholder: 'Ex.: Sir Aldric, Paladino',
    cta: 'Criar e Posicionar no Mapa'
  },
  {
    id: 'monster',
    label: 'Monstro',
    icon: 'skull',
    heading: 'Cadastrar Monstro',
    subtitle: 'Tokens de criatura entram sem moldura, com recorte limpo sobre o terreno.',
    placeholder: 'Ex.: Hidra das Cinzas',
    cta: 'Adicionar Monstro ao Mapa'
  },
  {
    id: 'map',
    label: 'Mapa',
    icon: 'map',
    heading: 'Importar Mapa Tático',
    subtitle: 'Envie mapas do Canva, Inkarnate ou PC para projetar na tela dos jogadores.',
    placeholder: 'Ex.: Ponte da Garganta Rubra',
    cta: 'Adicionar e Projetar Mapa'
  },
  {
    id: 'scene',
    label: 'Cena / Lore',
    icon: 'scroll',
    heading: 'Importar Cena de Lore',
    subtitle: 'Ilustrações em tela cheia para momentos narrativos, cidades ou encontros.',
    placeholder: 'Ex.: Portões de Guilenor',
    cta: 'Adicionar e Exibir Cena'
  }
];

const props = defineProps({
  open: { type: Boolean, default: false },
  initialCategory: { type: String, default: 'token' }
});

const emit = defineEmits(['close', 'imported']);

const store = useTabletopStore();
const selectedFile = ref(null);
const previewUrl = ref('');
const batchItems = ref([]);
const name = ref('');
const category = ref('token');
const border = ref('#d4a656');
const borderStyle = ref('royal');
const defaultSize = ref(1);
const isDragOver = ref(false);
const uploading = ref(false);
const uploadProgress = ref('');
const uploadError = ref('');

const isTokenCategory = computed(() => category.value === 'token' || category.value === 'monster');
const hasReadyFiles = computed(() => batchItems.value.length > 0 || Boolean(previewUrl.value));

const activeCategoryMeta = computed(
  () => CATEGORIES.find((c) => c.id === category.value) || CATEGORIES[0]
);

const activeBorderMeta = computed(
  () => TOKEN_BORDER_STYLES.find((b) => b.id === borderStyle.value) || TOKEN_BORDER_STYLES[0]
);

const sizeLabel = computed(
  () => TOKEN_SIZES.find((s) => s.value === defaultSize.value)?.label || '1×1'
);

const submitLabel = computed(() => {
  if (uploading.value) return uploadProgress.value || 'Enviando...';
  if (!isTokenCategory.value && batchItems.value.length > 1) {
    return `Importar ${batchItems.value.length} Itens`;
  }
  return activeCategoryMeta.value.cta;
});

function selectCategory(catId) {
  category.value = catId;
  if (catId === 'monster' && defaultSize.value === 1) {
    defaultSize.value = 2;
  } else if (catId === 'token' && defaultSize.value === 2) {
    defaultSize.value = 1;
  }
  if ((catId === 'token' || catId === 'monster') && batchItems.value.length > 1) {
    batchItems.value = [batchItems.value[0]];
    selectedFile.value = batchItems.value[0].file;
    previewUrl.value = batchItems.value[0].previewUrl;
    name.value = batchItems.value[0].name;
  }
}

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      const startCat = CATEGORIES.some((c) => c.id === props.initialCategory)
        ? props.initialCategory
        : 'token';
      selectedFile.value = null;
      previewUrl.value = '';
      batchItems.value = [];
      name.value = '';
      category.value = startCat;
      border.value = '#d4a656';
      borderStyle.value = 'royal';
      defaultSize.value = startCat === 'monster' ? 2 : 1;
      uploading.value = false;
      uploadProgress.value = '';
      uploadError.value = '';
    }
  }
);

function readFileAsDataUrl(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (ev) => resolve(String(ev.target.result || ''));
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
}

async function loadFiles(fileList) {
  const allImages = Array.from(fileList || []).filter((f) => f && f.type.startsWith('image/'));
  if (!allImages.length) return;
  const images = isTokenCategory.value ? allImages.slice(0, 1) : allImages;
  uploadError.value = '';

  const loaded = await Promise.all(
    images.map(async (file, idx) => ({
      uid: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      file,
      previewUrl: await readFileAsDataUrl(file),
      name: file.name.replace(/\.[^.]+$/, '')
    }))
  );

  const combined = isTokenCategory.value ? loaded : [...batchItems.value, ...loaded];
  batchItems.value = combined;
  if (combined.length === 1) {
    selectedFile.value = combined[0].file;
    previewUrl.value = combined[0].previewUrl;
    if (isTokenCategory.value || !name.value.trim()) name.value = combined[0].name;
  }
}

function removeBatchItem(idx) {
  batchItems.value.splice(idx, 1);
  if (batchItems.value.length === 1) {
    selectedFile.value = batchItems.value[0].file;
    previewUrl.value = batchItems.value[0].previewUrl;
    name.value = batchItems.value[0].name;
  } else if (batchItems.value.length === 0) {
    selectedFile.value = null;
    previewUrl.value = '';
  }
}

function onFileChange(ev) {
  loadFiles(ev.target.files);
  ev.target.value = '';
}

function onDrop(ev) {
  isDragOver.value = false;
  loadFiles(ev.dataTransfer?.files);
}

function close() {
  emit('close');
}

async function submit() {
  if (!hasReadyFiles.value || uploading.value) return;
  uploading.value = true;
  uploadError.value = '';
  uploadProgress.value = '';
  try {
    let tab;
    if (!isTokenCategory.value && batchItems.value.length > 1) {
      const payload = batchItems.value.map((item) => ({
        file: item.file,
        fallbackDataUrl: item.previewUrl,
        name: item.name,
        category: category.value,
        border: border.value,
        borderStyle: borderStyle.value,
        defaultSize: defaultSize.value
      }));
      tab = await store.importAssetsBatch(payload, (current, total) => {
        uploadProgress.value = `Enviando ${current} de ${total}...`;
      });
    } else {
      tab = await store.importAsset({
        file: selectedFile.value,
        fallbackDataUrl: previewUrl.value,
        name: name.value,
        category: category.value,
        border: border.value,
        borderStyle: borderStyle.value,
        defaultSize: defaultSize.value
      });
    }
    emit('imported', tab);
    close();
  } catch (err) {
    uploadError.value = err?.message || 'Erro ao enviar imagem. Tente novamente.';
  } finally {
    uploading.value = false;
    uploadProgress.value = '';
  }
}
</script>
