export const DEFAULT_SESSION_ID = 'guilenor';
export const DEFAULT_ASPECT_RATIO = 16 / 9;

export const THEMES = [
  { id: 'lava', label: 'Lava Carmesim', swatch: '#dc2626' },
  { id: 'dark-fantasy', label: 'Fantasia Sombria', swatch: '#d4a656' },
  { id: 'parchment', label: 'Pergaminho', swatch: '#e1c79c' }
];

export const DND_CONDITIONS = [
  { key: 'agarrado', icon: 'hand', label: 'Agarrado', color: '#e69a45' },
  { key: 'amedrontado', icon: 'ghost', label: 'Amedrontado', color: '#a78bfa' },
  { key: 'atordoado', icon: 'star', label: 'Atordoado', color: '#fde047', particles: ['✦', '★', '✦'] },
  { key: 'caido', icon: 'arrow-down', label: 'Caído', color: '#d6a46c' },
  { key: 'cego', icon: 'eye-off', label: 'Cego', color: '#94a3b8' },
  { key: 'contido', icon: 'link', label: 'Contido', color: '#cbd5e1' },
  { key: 'enfeiticado', icon: 'heart', label: 'Enfeitiçado', color: '#f472b6', particles: ['♥', '✦', '♥'] },
  { key: 'envenenado', icon: 'flask', label: 'Envenenado', color: '#4ade80', particles: ['', '', ''] },
  { key: 'exaustao', icon: 'wind', label: 'Exaustão', color: '#c2a67a' },
  { key: 'incapacitado', icon: 'ban', label: 'Incapacitado', color: '#fbbf24' },
  { key: 'inconsciente', icon: 'moon', label: 'Inconsciente', color: '#7dd3fc', particles: ['Z', 'z', 'z'] },
  { key: 'invisivel', icon: 'sparkles', label: 'Invisível', color: '#bae6fd' },
  { key: 'paralisado', icon: 'zap', label: 'Paralisado', color: '#38bdf8' },
  { key: 'petrificado', icon: 'mountain', label: 'Petrificado', color: '#9ca3af' },
  { key: 'surdo', icon: 'volume-off', label: 'Surdo', color: '#fbbf24' },
  { key: 'sangrando', icon: 'droplet', label: 'Sangrando', color: '#f87171', particles: ['', '', ''] }
];

export const DND_CONDITIONS_MAP = Object.fromEntries(
  DND_CONDITIONS.map((c) => [c.key, c])
);

export const BURST_ACTIONS = [
  { id: 'damage', icon: 'swords', label: 'Dano', variant: 'dmg' },
  { id: 'fireball', icon: 'flame', label: 'Explosão', variant: 'fire' },
  { id: 'arcane', icon: 'sparkles', label: 'Magia', variant: 'arcane' },
  { id: 'heal', icon: 'heart', label: 'Cura', variant: 'heal' }
];

export const TOKEN_SIZES = [
  { value: 0.75, label: 'Peq.' },
  { value: 1, label: '1×1' },
  { value: 2, label: '2×2' },
  { value: 3, label: '3×3' }
];

export const TOKEN_BORDER_STYLES = [
  { id: 'classic', label: 'Clássica', desc: 'Aro metálico polido' },
  { id: 'sunburst', label: 'Espinhos', desc: 'Raios pontiagudos forjados' },
  { id: 'prismatic', label: 'Cristais', desc: '6 gemas elementais orbitando' },
  { id: 'sylvan', label: 'Vinhas', desc: 'Cipós e folhas orgânicas' },
  { id: 'skull', label: 'Ceifador', desc: 'Caveira medieval & ossos' },
  { id: 'royal', label: 'Coroa Real', desc: 'Pontas cardeais & gemas' },
  { id: 'runic', label: 'Rúnica', desc: 'Runas gravadas & estrelas' },
  { id: 'forged', label: 'Forjada', desc: 'Escudo com rebites' },
  { id: 'ember', label: 'Dracônica', desc: 'Garras & brilho vulcânico' }
];

export const TOKEN_BORDER_SWATCHES = [
  { color: '#d4a656', label: 'Ouro Real' },
  { color: '#dc2626', label: 'Rubi Carmesim' },
  { color: '#8b5cf6', label: 'Ametista Arcana' },
  { color: '#3f9b5f', label: 'Esmeralda Silvestre' },
  { color: '#38bdf8', label: 'Safira Gélida' },
  { color: '#cbd5e1', label: 'Prata Forjada' },
  { color: '#c87a42', label: 'Bronze Antigo' }
];

export const CURTAIN_SCENES = [
  {
    id: 'campfire',
    title: 'Acampamento de Guilenor',
    tag: '✦ Descanso curto ao redor da fogueira ✦',
    messages: [
      'O Mestre está preparando a próxima cena...',
      'Aqueçam as mãos na fogueira — o descanso curto já vai terminar.',
      'Enquanto o ensopado borbulha, algo se move além das sombras...'
    ]
  },
  {
    id: 'tavern',
    title: 'Taverna do Dragão Sonolento',
    tag: '✦ Intervalo na Taverna de Guilenor ✦',
    messages: [
      'O taverneiro está enchendo as canecas enquanto o próximo capítulo se aproxima...',
      'Um bardo afina o alaúde no canto da taverna. Aproveitem a pausa!',
      'A rodada é por conta da casa — descansem antes da próxima emboscada.'
    ]
  },
  {
    id: 'grimoire',
    title: 'Torre dos Tomos Antigos',
    tag: '✦ O Mestre está conjurando a próxima cena ✦',
    messages: [
      'Consultando os tomos antigos e embaralhando o destino do grupo...',
      'A coruja mensageira acabou de trazer novas ordens do Mestre...',
      'Conjurando mapas, segredos e reviravoltas no plano astral...'
    ]
  },
  {
    id: 'mimic',
    title: 'Câmara dos Tesouros',
    tag: '✦ Cuidado com o baú enquanto aguarda ✦',
    messages: [
      'Escondendo armadilhas, polindo tesouros e alimentando os monstros...',
      'Dica do Mestre: nunca cutuque um baú sem testar antes...',
      'Separando os dados atrás do escudo para o próximo encontro...'
    ]
  }
];

export function createFallbackState() {
  return {
    theme: 'lava',
    mode: 'combat',
    curtain: false,
    curtainOpenCount: 0,
    curtainVariant: 0,
    curtainMsgIndex: 0,
    activeMapId: null,
    activeSceneId: null,
    gridEnabled: true,
    gridCols: 18,
    gridOpacity: 35,
    gridOffsetX: 0,
    gridOffsetY: 0,
    snapToGrid: true,
    showTurnRail: true,
    round: 1,
    activeTurnIndex: 0,
    selectedTokenId: null,
    maps: [],
    scenes: [],
    libraryTokens: [],
    boardTokens: [],
    turnOrder: [],
    drawings: []
  };
}
