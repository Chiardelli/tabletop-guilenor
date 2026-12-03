/* ==========================================================================
   TABLETOP — GUILENOR | Lógica Interativa do Mockup
   ========================================================================== */

(() => {
  'use strict';

  const VFX_META = {
    agarrado:     { icon: '✊', label: 'Agarrado' },
    amedrontado:  { icon: '😱', label: 'Amedrontado' },
    atordoado:    { icon: '💫', label: 'Atordoado',    particles: '<span>✦</span><span>★</span><span>✦</span>' },
    caido:        { icon: '⬇️', label: 'Caído' },
    cego:         { icon: '🙈', label: 'Cego' },
    contido:      { icon: '⛓️', label: 'Contido' },
    enfeiticado:  { icon: '💖', label: 'Enfeitiçado',  particles: '<span>♥</span><span>✦</span><span>♥</span>' },
    envenenado:   { icon: '☠️', label: 'Envenenado',   particles: '<span></span><span></span><span></span>' },
    exaustao:     { icon: '😮‍💨', label: 'Exaustão' },
    incapacitado: { icon: '🚫', label: 'Incapacitado' },
    inconsciente: { icon: '💤', label: 'Inconsciente', particles: '<span>Z</span><span>z</span><span>z</span>' },
    invisivel:    { icon: '👻', label: 'Invisível' },
    paralisado:   { icon: '⚡', label: 'Paralisado' },
    petrificado:  { icon: '🗿', label: 'Petrificado' },
    surdo:        { icon: '🔇', label: 'Surdo' },
    sangrando:    { icon: '🩸', label: 'Sangrando',    particles: '<span></span><span></span><span></span>' }
  };

  const CURTAIN_SCENES = [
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

  // Estado inicial pré-carregado com os assets reais de Guilenor
  const INITIAL_STATE = {
    theme: 'lava',         // 'lava' | 'dark-fantasy' | 'parchment'
    mode: 'combat',        // 'combat' | 'scene'
    curtain: false,
    curtainOpenCount: 0,
    curtainVariant: 0,
    curtainMsgIndex: 0,
    activeMapId: 'map-deserto',
    activeSceneId: 'scene-caravana',
    gridEnabled: false,    // Deserto já tem grade desenhada; Templo ativa grade automaticamente
    gridCols: 18,
    gridOpacity: 35,
    snapToGrid: true,
    showTurnRail: true,
    round: 1,
    activeTurnIndex: 0,
    selectedTokenId: 'tok-lyra',

    maps: [
      {
        id: 'map-deserto',
        name: 'Emboscada no Desfiladeiro',
        subtitle: 'Mapa original do Canva (grade inclusa)',
        src: 'assets/map-deserto.jpg',
        defaultGrid: false,
        defaultCols: 18
      },
      {
        id: 'map-templo',
        name: 'Ruínas do Templo Soterrado',
        subtitle: 'Mapa limpo com grade ajustável',
        src: 'assets/map-templo.jpg',
        defaultGrid: true,
        defaultCols: 16
      }
    ],

    scenes: [
      {
        id: 'scene-caravana',
        name: 'Oásis da Caravana',
        tag: 'Local de Guilenor',
        desc: 'As lanternas do mercado brilham sob os monólitos antigos enquanto viajantes trocam histórias e relíquias.',
        src: 'assets/scene-caravana.jpg'
      }
    ],

    // Biblioteca de tokens (os 6 tokens reais do cliente! Monstros ficam sem borda)
    libraryTokens: [
      { id: 'lib-lyra',      name: 'Lyra, a Espadachim',  role: 'Jogadora', src: 'assets/token-guerreira.png',  border: '#d4a656', defaultSize: 1, isMonster: false },
      { id: 'lib-kaelen',    name: 'Kaelen, o Caçador',   role: 'Jogador',  src: 'assets/token-cacador.png',    border: '#b88346', defaultSize: 1, isMonster: false },
      { id: 'lib-vaelor',    name: 'Vaelor, o Arcanista', role: 'Jogador',  src: 'assets/token-mago.png',       border: '#8b5cf6', defaultSize: 1, isMonster: false },
      { id: 'lib-rowan',     name: 'Rowan, Patrulheiro',  role: 'Jogador',  src: 'assets/token-arqueiro.png',   border: '#5c8d58', defaultSize: 1, isMonster: false },
      { id: 'lib-seraphina', name: 'Seraphina',           role: 'Jogadora', src: 'assets/token-feiticeira.png', border: '#d94b6a', defaultSize: 1, isMonster: false },
      { id: 'lib-drake',     name: 'Drake das Dunas',     role: 'Monstro',  src: 'assets/token-drake.png',      border: '#3f9b5f', defaultSize: 2, isMonster: true }
    ],

    // Tokens atualmente posicionados no mapa
    boardTokens: [
      { id: 'tok-lyra',      libId: 'lib-lyra',      name: 'Lyra',      fullName: 'Lyra, a Espadachim',  src: 'assets/token-guerreira.png',  border: '#d4a656', x: 30.5, y: 55.0, size: 1, isMonster: false, vfx: [] },
      { id: 'tok-kaelen',    libId: 'lib-kaelen',    name: 'Kaelen',    fullName: 'Kaelen, o Caçador',   src: 'assets/token-cacador.png',    border: '#b88346', x: 36.0, y: 45.0, size: 1, isMonster: false, vfx: ['envenenado'] },
      { id: 'tok-vaelor',    libId: 'lib-vaelor',    name: 'Vaelor',    fullName: 'Vaelor, o Arcanista', src: 'assets/token-mago.png',       border: '#8b5cf6', x: 25.0, y: 65.0, size: 1, isMonster: false, vfx: ['atordoado'] },
      { id: 'tok-rowan',     libId: 'lib-rowan',     name: 'Rowan',     fullName: 'Rowan, Patrulheiro',  src: 'assets/token-arqueiro.png',   border: '#5c8d58', x: 19.5, y: 45.0, size: 1, isMonster: false, vfx: [] },
      { id: 'tok-seraphina', libId: 'lib-seraphina', name: 'Seraphina', fullName: 'Seraphina',           src: 'assets/token-feiticeira.png', border: '#d94b6a', x: 25.0, y: 35.0, size: 1, isMonster: false, vfx: [] },
      { id: 'tok-drake',     libId: 'lib-drake',     name: 'Drake',     fullName: 'Drake das Dunas',     src: 'assets/token-drake.png',      border: '#3f9b5f', x: 52.8, y: 50.0, size: 2, isMonster: true,  vfx: ['sangrando'] }
    ],

    // Ordem do Turno (manual — dados físicos)
    turnOrder: [
      { tokenId: 'tok-lyra',      init: 19 },
      { tokenId: 'tok-kaelen',    init: 17 },
      { tokenId: 'tok-vaelor',    init: 15 },
      { tokenId: 'tok-rowan',     init: 13 },
      { tokenId: 'tok-seraphina', init: 11 },
      { tokenId: 'tok-drake',     init: 9  }
    ]
  };

  let state = JSON.parse(JSON.stringify(INITIAL_STATE));
  let activeLibTab = 'maps';
  let pingMode = false;
  let announceTimer = null;
  let pendingImportDataUrl = null;

  // Detecta se esta aba foi aberta como 2ª janela exclusiva dos jogadores
  const urlParams = new URLSearchParams(window.location.search);
  const isExternalPlayerWindow = urlParams.get('view') === 'player';

  // Canal de sincronização entre janelas (2 monitores reais)
  const syncChannel = ('BroadcastChannel' in window) ? new BroadcastChannel('guilenor-vtt-sync') : null;
  const STORAGE_KEY = 'guilenor_vtt_state_v1';

  // =========================================================================
  // ELEMENTOS DOM
  // =========================================================================
  const $ = (id) => document.getElementById(id);

  const els = {
    html: document.documentElement,
    openSecondWindowBtn: $('openSecondWindowBtn'),
    toggleFullscreenBtn: $('toggleFullscreenBtn'),
    exitZenBtn: $('exitZenBtn'),

    // Player screen
    playerModePill: $('playerModePill'),
    playerRoundPill: $('playerRoundPill'),
    playerSceneTitle: $('playerSceneTitle'),
    playerActiveTurnMini: $('playerActiveTurnMini'),
    playerBattleStage: $('playerBattleStage'),
    playerMapImg: $('playerMapImg'),
    playerGridOverlay: $('playerGridOverlay'),
    playerTokensLayer: $('playerTokensLayer'),
    playerBurstsLayer: $('playerBurstsLayer'),
    playerLoreStage: $('playerLoreStage'),
    playerLoreImg: $('playerLoreImg'),
    playerLoreTag: $('playerLoreTag'),
    playerLoreTitle: $('playerLoreTitle'),
    playerLoreDesc: $('playerLoreDesc'),
    turnAnnouncement: $('turnAnnouncement'),
    turnAnnName: $('turnAnnName'),
    playerCurtain: $('playerCurtain'),
    curtainScene: $('curtainScene'),
    curtainTitle: $('curtainTitle'),
    curtainMsg: $('curtainMsg'),
    curtainTag: $('curtainTag'),
    playerTurnRail: $('playerTurnRail'),
    railRoundLabel: $('railRoundLabel'),
    playerTurnList: $('playerTurnList'),

    // GM screen
    curtainToggleBtn: $('curtainToggleBtn'),
    nextTurnQuickBtn: $('nextTurnQuickBtn'),
    libHint: $('libHint'),
    libGrid: $('libGrid'),
    gmBoardHeading: $('gmBoardHeading'),
    snapGridBtn: $('snapGridBtn'),
    pingModeBtn: $('pingModeBtn'),
    gmBattleStage: $('gmBattleStage'),
    gmMapImg: $('gmMapImg'),
    gmGridOverlay: $('gmGridOverlay'),
    gmTokensLayer: $('gmTokensLayer'),
    gmBurstsLayer: $('gmBurstsLayer'),
    gmLorePreview: $('gmLorePreview'),
    gmLorePreviewImg: $('gmLorePreviewImg'),
    gmLorePreviewTitle: $('gmLorePreviewTitle'),
    loreTitleInput: $('loreTitleInput'),
    loreDescInput: $('loreDescInput'),
    gridToggleCheck: $('gridToggleCheck'),
    gridColsSlider: $('gridColsSlider'),
    gridColsVal: $('gridColsVal'),
    gridOpacitySlider: $('gridOpacitySlider'),
    showTurnRailCheck: $('showTurnRailCheck'),

    // Inspector & Turns
    selectedTokenCard: $('selectedTokenCard'),
    tokenControlsSection: $('tokenControlsSection'),
    tokenSizePills: $('tokenSizePills'),
    tokenMonsterCheck: $('tokenMonsterCheck'),
    clearConditionsBtn: $('clearConditionsBtn'),
    vfxToggleGrid: $('vfxToggleGrid'),
    vfxBurstGrid: $('vfxBurstGrid'),
    toggleInTurnBtn: $('toggleInTurnBtn'),
    removeTokenBtn: $('removeTokenBtn'),
    nextTurnBtn: $('nextTurnBtn'),
    resetRoundBtn: $('resetRoundBtn'),
    gmTurnList: $('gmTurnList'),
    addTurnTokenSelect: $('addTurnTokenSelect'),
    addTurnTokenBtn: $('addTurnTokenBtn'),

    // Import Modal
    openImportModalBtn: $('openImportModalBtn'),
    importModal: $('importModal'),
    closeImportModalBtn: $('closeImportModalBtn'),
    cancelImportBtn: $('cancelImportBtn'),
    confirmImportBtn: $('confirmImportBtn'),
    importDropzone: $('importDropzone'),
    importFileInput: $('importFileInput'),
    dropzoneInner: $('dropzoneInner'),
    importPreviewImg: $('importPreviewImg'),
    importNameInput: $('importNameInput'),
    importCategorySelect: $('importCategorySelect'),
    importTokenExtras: $('importTokenExtras'),
    importBorderColor: $('importBorderColor'),
    importCircularCheck: $('importCircularCheck')
  };

  // =========================================================================
  // SINCRONIZAÇÃO ENTRE JANELAS
  // =========================================================================
  function broadcastState(extraEvent = null) {
    if (isExternalPlayerWindow) return;
    const payload = { type: 'STATE_SYNC', state, extraEvent, ts: Date.now() };
    if (syncChannel) {
      syncChannel.postMessage(payload);
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (_) {
      // Ignora caso imagem base64 ultrapasse cota do localStorage
    }
  }

  function broadcastBurst(type, x, y) {
    spawnBurstOnLayer(els.playerBurstsLayer, type, x, y);
    spawnBurstOnLayer(els.gmBurstsLayer, type, x, y);
    if (!isExternalPlayerWindow && syncChannel) {
      syncChannel.postMessage({ type: 'BURST', burstType: type, x, y });
    }
  }

  if (syncChannel) {
    syncChannel.onmessage = (ev) => {
      const msg = ev.data;
      if (!msg) return;
      if (isExternalPlayerWindow && msg.type === 'STATE_SYNC') {
        state = msg.state;
        renderAll(false);
        if (msg.extraEvent && msg.extraEvent.type === 'TURN_ANNOUNCE') {
          showTurnAnnouncement(msg.extraEvent.name);
        }
      } else if (isExternalPlayerWindow && msg.type === 'BURST') {
        spawnBurstOnLayer(els.playerBurstsLayer, msg.burstType, msg.x, msg.y);
      } else if (!isExternalPlayerWindow && msg.type === 'REQUEST_SYNC') {
        broadcastState();
      }
    };
  }

  window.addEventListener('storage', (ev) => {
    if (isExternalPlayerWindow && ev.key === STORAGE_KEY && ev.newValue) {
      try {
        const parsed = JSON.parse(ev.newValue);
        if (parsed && parsed.state) {
          state = parsed.state;
          renderAll(false);
        }
      } catch (_) {}
    }
  });

  // =========================================================================
  // HELPERS DE ESTADO
  // =========================================================================
  function getActiveMap() {
    return state.maps.find((m) => m.id === state.activeMapId) || state.maps[0];
  }

  function getActiveScene() {
    return state.scenes.find((s) => s.id === state.activeSceneId) || state.scenes[0];
  }

  function getTokenById(id) {
    return state.boardTokens.find((t) => t.id === id) || null;
  }

  function getActiveTurnToken() {
    if (!state.turnOrder.length) return null;
    const entry = state.turnOrder[state.activeTurnIndex % state.turnOrder.length];
    return entry ? getTokenById(entry.tokenId) : null;
  }

  function computeGridStyle() {
    if (!state.gridEnabled) {
      return { opacity: '0', backgroundImage: 'none' };
    }
    const cols = state.gridCols;
    const cellW = 100 / cols;
    // Aspect ratio 16:9 -> altura da célula proporcional para formar quadrados perfeitos
    const cellH = cellW * (16 / 9);
    const alpha = (state.gridOpacity / 100).toFixed(2);
    const lineColor = state.theme === 'lava'
      ? `rgba(255, 92, 72, ${alpha})`
      : state.theme === 'parchment'
        ? `rgba(255, 232, 180, ${alpha})`
        : `rgba(242, 206, 134, ${alpha})`;

    return {
      opacity: '1',
      backgroundSize: `${cellW}% ${cellH}%`,
      backgroundImage: `linear-gradient(to right, ${lineColor} 1px, transparent 1px), linear-gradient(to bottom, ${lineColor} 1px, transparent 1px)`
    };
  }

  function getTokenDimensionsPct(sizeUnits) {
    // Escala do token ligada à grade: 1x1 cabe perfeitamente em 1 quadrado!
    const cellW = 100 / state.gridCols;
    const cellH = cellW * (16 / 9);
    const factor = sizeUnits * 0.92;
    return {
      wPct: cellW * factor,
      hPct: cellH * factor
    };
  }

  function snapCoords(xPct, yPct, sizeUnits) {
    if (!state.snapToGrid) {
      return {
        x: Math.max(3, Math.min(97, xPct)),
        y: Math.max(4, Math.min(96, yPct))
      };
    }
    const cellW = 100 / state.gridCols;
    const cellH = cellW * (16 / 9);
    // Tokens 2x2 encaixam melhor nos cruzamentos; 1x1 e 3x3 no centro do quadrado
    const isEven = Math.round(sizeUnits) === 2;
    const col = isEven ? Math.round(xPct / cellW) : Math.floor(xPct / cellW) + 0.5;
    const row = isEven ? Math.round(yPct / cellH) : Math.floor(yPct / cellH) + 0.5;
    return {
      x: Math.max(cellW * 0.5, Math.min(100 - cellW * 0.5, col * cellW)),
      y: Math.max(cellH * 0.5, Math.min(100 - cellH * 0.5, row * cellH))
    };
  }

  // =========================================================================
  // RENDERIZAÇÃO COMPLETA
  // =========================================================================
  function renderAll(shouldBroadcast = true, extraEvent = null) {
    // Aplica tema visual
    els.html.setAttribute('data-theme', state.theme);
    document.querySelectorAll('[data-theme-btn]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.themeBtn === state.theme);
    });

    renderPlayerScreen();
    if (!isExternalPlayerWindow) {
      renderGmLibrary();
      renderGmBoard();
      renderGmInspector();
      renderGmTurnList();
      syncGmControlInputs();
    }

    if (shouldBroadcast) {
      broadcastState(extraEvent);
    }
  }

  function renderPlayerScreen() {
    const activeMap = getActiveMap();
    const activeScene = getActiveScene();
    const activeTurnTok = getActiveTurnToken();

    // Cortina (com animação medieval e mensagem rotativa sincronizada)
    els.playerCurtain.classList.toggle('hidden', !state.curtain);
    const variantIdx = (state.curtainVariant || 0) % CURTAIN_SCENES.length;
    const curtainData = CURTAIN_SCENES[variantIdx];
    if (els.curtainScene && curtainData) {
      els.curtainScene.querySelectorAll('.curtain-scene-item').forEach((item) => {
        item.classList.toggle('is-active', Number(item.dataset.curtainScene) === variantIdx);
      });
      const msgIdx = (state.curtainMsgIndex || 0) % curtainData.messages.length;
      if (els.curtainTitle) els.curtainTitle.textContent = curtainData.title;
      if (els.curtainMsg) els.curtainMsg.textContent = curtainData.messages[msgIdx];
      if (els.curtainTag) els.curtainTag.textContent = curtainData.tag;
    }

    // Cabeçalho RPG
    els.playerRoundPill.textContent = `Rodada ${state.round}`;
    els.railRoundLabel.textContent = `Rodada ${state.round}`;
    els.playerActiveTurnMini.textContent = activeTurnTok
      ? `Turno: ${activeTurnTok.name}`
      : 'Sem combate ativo';

    if (state.mode === 'combat') {
      els.playerModePill.textContent = '⚔️ Combate';
      els.playerRoundPill.classList.remove('hidden');
      els.playerActiveTurnMini.classList.remove('hidden');
      els.playerSceneTitle.textContent = activeMap.name;
      els.playerBattleStage.classList.remove('hidden');
      els.playerLoreStage.classList.add('hidden');

      if (els.playerMapImg.getAttribute('src') !== activeMap.src) {
        els.playerMapImg.src = activeMap.src;
      }

      // Grade
      const gridCss = computeGridStyle();
      Object.assign(els.playerGridOverlay.style, gridCss);

      // Tokens
      renderTokensOnLayer(els.playerTokensLayer, false);

      // Barra lateral Ordem do Turno
      els.playerTurnRail.classList.toggle('is-hidden', !state.showTurnRail);
    } else {
      els.playerModePill.textContent = '📜 Cena / Lore';
      els.playerRoundPill.classList.add('hidden');
      els.playerActiveTurnMini.classList.add('hidden');
      els.playerSceneTitle.textContent = activeScene.name;
      els.playerBattleStage.classList.add('hidden');
      els.playerLoreStage.classList.remove('hidden');

      if (els.playerLoreImg.getAttribute('src') !== activeScene.src) {
        els.playerLoreImg.src = activeScene.src;
      }
      els.playerLoreTag.textContent = activeScene.tag || 'Terras de Guilenor';
      els.playerLoreTitle.textContent = activeScene.name;
      els.playerLoreDesc.textContent = activeScene.desc || '';

      // Em modo Cena/Lore, oculta a Ordem do Turno automaticamente para imersão total
      els.playerTurnRail.classList.add('is-hidden');
    }

    // Lista visual de Ordem do Turno (Tela dos Jogadores)
    els.playerTurnList.innerHTML = '';
    state.turnOrder.forEach((entry, idx) => {
      const tok = getTokenById(entry.tokenId);
      if (!tok) return;
      const isActive = idx === state.activeTurnIndex;
      const isDefeated = tok.vfx.includes('inconsciente') || tok.vfx.includes('petrificado');

      const li = document.createElement('li');
      li.className = `turn-rail-item${isActive ? ' is-active' : ''}${isDefeated ? ' is-defeated' : ''}`;

      const badgesHtml = tok.vfx
        .filter((k) => VFX_META[k])
        .map((k) => `<span title="${VFX_META[k].label}">${VFX_META[k].icon}</span>`)
        .join('');

      li.innerHTML = `
        <div class="rail-avatar-wrap">
          <img class="rail-avatar${tok.isMonster ? ' is-monster' : ''}" src="${tok.src}" alt="${tok.name}" style="--token-border: ${tok.border}" />
        </div>
        <span class="rail-name">${tok.name}</span>
        ${badgesHtml ? `<div class="rail-vfx-row">${badgesHtml}</div>` : ''}
      `;
      els.playerTurnList.appendChild(li);
    });
  }

  function renderTokensOnLayer(layerEl, isInteractiveGm) {
    const activeTurnTok = getActiveTurnToken();
    const existingNodes = new Map();
    layerEl.querySelectorAll('.board-token').forEach((node) => {
      existingNodes.set(node.dataset.tokenId, node);
    });

    const seenIds = new Set();

    state.boardTokens.forEach((tok) => {
      seenIds.add(tok.id);
      let el = existingNodes.get(tok.id);
      if (!el) {
        el = document.createElement('div');
        el.className = 'board-token';
        el.dataset.tokenId = tok.id;
        el.innerHTML = `
          <div class="active-turn-ring"></div>
          <div class="token-disc-wrap">
            <div class="token-disc"><img src="${tok.src}" alt="${tok.name}" draggable="false" /></div>
          </div>
          <div class="token-cond-fx"></div>
          <div class="token-badges"></div>
          <div class="token-nameplate">${tok.name}</div>
        `;
        if (isInteractiveGm) {
          attachTokenDrag(el, tok.id);
        }
        layerEl.appendChild(el);
      }

      const { wPct, hPct } = getTokenDimensionsPct(tok.size);
      el.style.left = `${tok.x}%`;
      el.style.top = `${tok.y}%`;
      el.style.width = `${wPct}%`;
      el.style.height = `${hPct}%`;
      el.style.setProperty('--token-border', tok.border);

      const isActiveTurn = activeTurnTok && activeTurnTok.id === tok.id && state.mode === 'combat';
      const isSelected = isInteractiveGm && state.selectedTokenId === tok.id;

      el.classList.toggle('is-active-turn', Boolean(isActiveTurn));
      el.classList.toggle('is-selected', Boolean(isSelected));
      el.classList.toggle('is-monster', Boolean(tok.isMonster));
      el.querySelector('.active-turn-ring').style.display = isActiveTurn ? 'block' : 'none';

      // Classes das 16 condições de D&D
      Object.keys(VFX_META).forEach((vfxKey) => {
        el.classList.toggle(`vfx-${vfxKey}`, tok.vfx.includes(vfxKey));
      });

      // Camadas individuais de animação para cada condição ativa (sem colisão!)
      const activeConds = tok.vfx.filter((k) => VFX_META[k]);
      const condSig = activeConds.join(',');
      const condFxEl = el.querySelector('.token-cond-fx');
      if (condFxEl && condFxEl.dataset.sig !== condSig) {
        condFxEl.dataset.sig = condSig;
        condFxEl.innerHTML = activeConds
          .map((k) => `<div class="cond-fx cond-fx-${k}">${VFX_META[k].particles || ''}</div>`)
          .join('');
      }

      // Badges pequenos no canto do token
      const badgesEl = el.querySelector('.token-badges');
      badgesEl.innerHTML = activeConds
        .slice(0, 4)
        .map((k) => `<span class="token-badge-dot" title="${VFX_META[k].label}">${VFX_META[k].icon}</span>`)
        .join('');
    });

    // Remove tokens removidos do estado
    existingNodes.forEach((node, id) => {
      if (!seenIds.has(id)) node.remove();
    });
  }

  function renderGmBoard() {
    const activeMap = getActiveMap();
    const activeScene = getActiveScene();

    if (state.mode === 'combat') {
      els.gmBoardHeading.textContent = `🗺️ Mesa ao Vivo — ${activeMap.name}`;
      els.gmBattleStage.classList.remove('hidden');
      els.gmLorePreview.classList.add('hidden');
      if (els.gmMapImg.getAttribute('src') !== activeMap.src) {
        els.gmMapImg.src = activeMap.src;
      }
      Object.assign(els.gmGridOverlay.style, computeGridStyle());
      renderTokensOnLayer(els.gmTokensLayer, true);
    } else {
      els.gmBoardHeading.textContent = `📜 Cena Projetada — ${activeScene.name}`;
      els.gmBattleStage.classList.add('hidden');
      els.gmLorePreview.classList.remove('hidden');
      els.gmLorePreviewImg.src = activeScene.src;
      els.gmLorePreviewTitle.textContent = activeScene.name;
      if (document.activeElement !== els.loreTitleInput) {
        els.loreTitleInput.value = activeScene.name;
      }
      if (document.activeElement !== els.loreDescInput) {
        els.loreDescInput.value = activeScene.desc || '';
      }
    }

    els.gmBattleStage.classList.toggle('ping-cursor', pingMode);
  }

  function renderGmLibrary() {
    els.libGrid.innerHTML = '';
    els.libGrid.classList.toggle('is-tokens', activeLibTab === 'tokens');

    if (activeLibTab === 'maps') {
      els.libHint.textContent = 'Clique em um mapa para projetar instantaneamente na tela dos jogadores.';
      state.maps.forEach((map) => {
        const isLive = state.mode === 'combat' && state.activeMapId === map.id;
        const card = document.createElement('div');
        card.className = `lib-card${isLive ? ' is-live' : ''}`;
        card.innerHTML = `
          ${isLive ? '<span class="lib-live-tag">NO AR</span>' : ''}
          <img class="lib-thumb" src="${map.src}" alt="${map.name}" />
          <div class="lib-card-meta">
            <span class="lib-card-title">${map.name}</span>
            <span class="lib-card-sub">${map.subtitle || 'Mapa de Combate'}</span>
          </div>
        `;
        card.addEventListener('click', () => {
          state.mode = 'combat';
          state.activeMapId = map.id;
          state.gridEnabled = Boolean(map.defaultGrid);
          if (map.defaultCols) state.gridCols = map.defaultCols;
          renderAll();
        });
        els.libGrid.appendChild(card);
      });
    } else if (activeLibTab === 'scenes') {
      els.libHint.textContent = 'Cenas e artes de lore aparecem em tela cheia cinemática pros jogadores.';
      state.scenes.forEach((scene) => {
        const isLive = state.mode === 'scene' && state.activeSceneId === scene.id;
        const card = document.createElement('div');
        card.className = `lib-card${isLive ? ' is-live' : ''}`;
        card.innerHTML = `
          ${isLive ? '<span class="lib-live-tag">NO AR</span>' : ''}
          <img class="lib-thumb" src="${scene.src}" alt="${scene.name}" />
          <div class="lib-card-meta">
            <span class="lib-card-title">${scene.name}</span>
            <span class="lib-card-sub">${scene.tag || 'Cena / Lore'}</span>
          </div>
        `;
        card.addEventListener('click', () => {
          state.mode = 'scene';
          state.activeSceneId = scene.id;
          renderAll();
        });
        els.libGrid.appendChild(card);
      });
    } else {
      els.libHint.textContent = 'Clique em um token para colocá-lo no centro do mapa (pode adicionar vários).';
      state.libraryTokens.forEach((lt) => {
        const isMon = Boolean(lt.isMonster || lt.role === 'Inimigo' || lt.role === 'Monstro');
        const card = document.createElement('div');
        card.className = `lib-card token-card${isMon ? ' is-monster' : ''}`;
        card.innerHTML = `
          <img class="lib-thumb" src="${lt.src}" alt="${lt.name}" style="--token-border: ${lt.border}" />
          <div class="lib-card-meta">
            <span class="lib-card-title">${lt.name}</span>
            <span class="lib-card-sub">${lt.role} · ${lt.defaultSize}×${lt.defaultSize}</span>
          </div>
        `;
        card.addEventListener('click', () => addTokenFromLibrary(lt));
        els.libGrid.appendChild(card);
      });
    }
  }

  function renderGmInspector() {
    const tok = getTokenById(state.selectedTokenId);
    if (!tok) {
      els.selectedTokenCard.innerHTML = `
        <div class="sel-tok-info">
          <div class="sel-tok-name">Nenhum token selecionado</div>
          <div class="sel-tok-sub">Clique em qualquer token no mapa para ajustar tamanho e VFX.</div>
        </div>
      `;
      els.tokenControlsSection.classList.add('hidden');
      return;
    }

    els.tokenControlsSection.classList.remove('hidden');
    const activeCondCount = tok.vfx.filter((k) => VFX_META[k]).length;
    els.selectedTokenCard.innerHTML = `
      <img class="sel-tok-avatar${tok.isMonster ? ' is-monster' : ''}" src="${tok.src}" alt="${tok.name}" style="border-color: ${tok.border}" />
      <div class="sel-tok-info">
        <div class="sel-tok-name">${tok.fullName || tok.name}</div>
        <div class="sel-tok-sub">${tok.isMonster ? 'Monstro (sem borda)' : 'Token'} · ${tok.size}×${tok.size} · ${activeCondCount} condição(ões)</div>
      </div>
    `;

    // Tamanho e estilo de monstro
    els.tokenSizePills.querySelectorAll('.size-pill').forEach((btn) => {
      btn.classList.toggle('active', parseFloat(btn.dataset.size) === tok.size);
    });
    if (els.tokenMonsterCheck) {
      els.tokenMonsterCheck.checked = Boolean(tok.isMonster);
    }
    if (els.clearConditionsBtn) {
      els.clearConditionsBtn.classList.toggle('hidden', activeCondCount === 0);
    }

    // VFX toggles
    els.vfxToggleGrid.querySelectorAll('.vfx-chip').forEach((btn) => {
      btn.classList.toggle('active', tok.vfx.includes(btn.dataset.vfx));
    });

    // Botão Ordem do Turno
    const inTurn = state.turnOrder.some((e) => e.tokenId === tok.id);
    els.toggleInTurnBtn.textContent = inTurn ? '✓ Já está na Ordem do Turno' : '+ Adicionar à Ordem do Turno';
    els.toggleInTurnBtn.disabled = inTurn;
  }

  function renderGmTurnList() {
    els.gmTurnList.innerHTML = '';
    state.turnOrder.forEach((entry, idx) => {
      const tok = getTokenById(entry.tokenId);
      if (!tok) return;
      const isActive = idx === state.activeTurnIndex;

      const li = document.createElement('li');
      li.className = `gm-turn-item${isActive ? ' is-active' : ''}`;
      li.innerHTML = `
        <img class="gm-turn-avatar${tok.isMonster ? ' is-monster' : ''}" src="${tok.src}" alt="${tok.name}" style="--token-border: ${tok.border}" />
        <span class="gm-turn-name" title="${tok.fullName || tok.name}">${isActive ? '▶ ' : ''}${tok.name}</span>
        <input class="gm-init-input" type="number" value="${entry.init}" title="Valor do dado físico" />
        <div class="turn-order-btns">
          <button class="tiny-icon-btn" data-move="-1" title="Subir">↑</button>
          <button class="tiny-icon-btn" data-move="1" title="Descer">↓</button>
          <button class="tiny-icon-btn" data-remove="1" title="Remover da iniciativa">✕</button>
        </div>
      `;

      li.querySelector('.gm-turn-name').addEventListener('click', () => {
        state.selectedTokenId = tok.id;
        state.activeTurnIndex = idx;
        renderAll(true, { type: 'TURN_ANNOUNCE', name: tok.fullName || tok.name });
        showTurnAnnouncement(tok.fullName || tok.name);
      });

      li.querySelector('.gm-init-input').addEventListener('change', (ev) => {
        entry.init = parseInt(ev.target.value, 10) || 0;
        broadcastState();
      });

      li.querySelector('[data-move="-1"]').addEventListener('click', () => moveTurnEntry(idx, -1));
      li.querySelector('[data-move="1"]').addEventListener('click', () => moveTurnEntry(idx, 1));
      li.querySelector('[data-remove="1"]').addEventListener('click', () => {
        state.turnOrder.splice(idx, 1);
        if (state.activeTurnIndex >= state.turnOrder.length) state.activeTurnIndex = 0;
        renderAll();
      });

      els.gmTurnList.appendChild(li);
    });

    // Atualiza select de tokens disponíveis para adicionar à ordem
    const inOrderIds = new Set(state.turnOrder.map((e) => e.tokenId));
    const available = state.boardTokens.filter((t) => !inOrderIds.has(t.id));
    els.addTurnTokenSelect.innerHTML = available.length
      ? available.map((t) => `<option value="${t.id}">${t.fullName || t.name}</option>`).join('')
      : '<option value="">Todos os tokens já estão na lista</option>';
    els.addTurnTokenBtn.disabled = !available.length;
  }

  function syncGmControlInputs() {
    els.gridToggleCheck.checked = state.gridEnabled;
    els.gridColsSlider.value = state.gridCols;
    els.gridColsVal.textContent = state.gridCols;
    els.gridOpacitySlider.value = state.gridOpacity;
    els.showTurnRailCheck.checked = state.showTurnRail;
    els.snapGridBtn.classList.toggle('active', state.snapToGrid);
    els.pingModeBtn.classList.toggle('active', pingMode);
    els.curtainToggleBtn.textContent = state.curtain ? '🎭 Cortina: ON' : '🎭 Cortina: OFF';
    els.curtainToggleBtn.classList.toggle('accent', state.curtain);
  }

  // =========================================================================
  // AÇÕES DE JOGO (DRAG, VFX, TURNO, BIBLIOTECA)
  // =========================================================================
  function attachTokenDrag(el, tokenId) {
    el.addEventListener('pointerdown', (ev) => {
      if (pingMode) return;
      ev.stopPropagation();
      state.selectedTokenId = tokenId;
      renderGmInspector();
      // Destaque imediato sem reconstruir DOM
      els.gmTokensLayer.querySelectorAll('.board-token').forEach((n) => {
        n.classList.toggle('is-selected', n.dataset.tokenId === tokenId);
      });

      const tok = getTokenById(tokenId);
      if (!tok) return;

      el.setPointerCapture(ev.pointerId);
      el.classList.add('dragging');
      const rect = els.gmBattleStage.getBoundingClientRect();

      const onMove = (moveEv) => {
        const rawX = ((moveEv.clientX - rect.left) / rect.width) * 100;
        const rawY = ((moveEv.clientY - rect.top) / rect.height) * 100;
        const clampedX = Math.max(2, Math.min(98, rawX));
        const clampedY = Math.max(3, Math.min(97, rawY));
        el.style.left = `${clampedX}%`;
        el.style.top = `${clampedY}%`;
        tok.x = clampedX;
        tok.y = clampedY;
        // Atualiza tela dos jogadores ao vivo enquanto arrasta
        const pNode = els.playerTokensLayer.querySelector(`[data-token-id="${tokenId}"]`);
        if (pNode) {
          pNode.style.left = `${clampedX}%`;
          pNode.style.top = `${clampedY}%`;
        }
      };

      const onUp = () => {
        el.classList.remove('dragging');
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerup', onUp);
        el.removeEventListener('pointercancel', onUp);
        const snapped = snapCoords(tok.x, tok.y, tok.size);
        tok.x = snapped.x;
        tok.y = snapped.y;
        renderAll();
      };

      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerup', onUp);
      el.addEventListener('pointercancel', onUp);
    });
  }

  function addTokenFromLibrary(libTok) {
    if (state.mode !== 'combat') {
      state.mode = 'combat';
    }
    const countSame = state.boardTokens.filter((t) => t.libId === libTok.id).length;
    const suffix = countSame > 0 ? ` #${countSame + 1}` : '';
    const shortBase = libTok.name.split(',')[0];
    const jitterX = 48 + (Math.random() * 14 - 7);
    const jitterY = 48 + (Math.random() * 14 - 7);
    const snapped = snapCoords(jitterX, jitterY, libTok.defaultSize || 1);

    const newTok = {
      id: `tok-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      libId: libTok.id,
      name: `${shortBase}${suffix}`,
      fullName: `${libTok.name}${suffix}`,
      src: libTok.src,
      border: libTok.border || '#d4a656',
      x: snapped.x,
      y: snapped.y,
      size: libTok.defaultSize || 1,
      isMonster: Boolean(libTok.isMonster || libTok.role === 'Inimigo' || libTok.role === 'Monstro'),
      vfx: []
    };

    state.boardTokens.push(newTok);
    state.selectedTokenId = newTok.id;
    renderAll();
    broadcastBurst('arcane', newTok.x, newTok.y);
  }

  function advanceTurn() {
    if (!state.turnOrder.length) return;
    state.activeTurnIndex += 1;
    if (state.activeTurnIndex >= state.turnOrder.length) {
      state.activeTurnIndex = 0;
      state.round += 1;
    }
    const activeTok = getActiveTurnToken();
    if (activeTok) {
      state.selectedTokenId = activeTok.id;
      showTurnAnnouncement(activeTok.fullName || activeTok.name);
      renderAll(true, { type: 'TURN_ANNOUNCE', name: activeTok.fullName || activeTok.name });
    } else {
      renderAll();
    }
  }

  function moveTurnEntry(index, delta) {
    const target = index + delta;
    if (target < 0 || target >= state.turnOrder.length) return;
    const [item] = state.turnOrder.splice(index, 1);
    state.turnOrder.splice(target, 0, item);
    if (state.activeTurnIndex === index) state.activeTurnIndex = target;
    else if (state.activeTurnIndex === target) state.activeTurnIndex = index;
    renderAll();
  }

  function showTurnAnnouncement(name) {
    els.turnAnnName.textContent = name;
    els.turnAnnouncement.classList.add('show');
    clearTimeout(announceTimer);
    announceTimer = setTimeout(() => {
      els.turnAnnouncement.classList.remove('show');
    }, 2300);
  }

  function spawnBurstOnLayer(layerEl, type, xPct, yPct) {
    if (!layerEl) return;
    const node = document.createElement('div');
    node.className = `vfx-burst ${type}`;
    node.style.left = `${xPct}%`;
    node.style.top = `${yPct}%`;
    layerEl.appendChild(node);
    setTimeout(() => node.remove(), 1250);
  }

  // =========================================================================
  // EVENTOS DE INTERFACE
  // =========================================================================
  function bindEvents() {
    // Alternador de layout (2 Telas / Jogadores / Mestre)
    document.querySelectorAll('[data-layout-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const layout = btn.dataset.layoutBtn;
        els.html.setAttribute('data-layout', layout);
        document.querySelectorAll('[data-layout-btn]').forEach((b) => {
          b.classList.toggle('active', b === btn);
        });
      });
    });

    // Alternador de Tema Visual (Fantasia Sombria vs Pergaminho)
    document.querySelectorAll('[data-theme-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.theme = btn.dataset.themeBtn;
        renderAll();
      });
    });

    // Abrir 2ª janela real dos jogadores (funciona tanto em localhost quanto file://)
    els.openSecondWindowBtn.addEventListener('click', () => {
      const baseUrl = window.location.href.split('?')[0].split('#')[0];
      window.open(`${baseUrl}?view=player`, 'GuilenorPlayerWindow', 'width=1280,height=760');
      setTimeout(() => broadcastState(), 600);
    });

    // Modo Tela Cheia (Zen)
    els.toggleFullscreenBtn.addEventListener('click', () => {
      els.html.classList.add('zen-mode');
    });
    els.exitZenBtn.addEventListener('click', () => {
      els.html.classList.remove('zen-mode');
    });
    window.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && !isExternalPlayerWindow) {
        els.html.classList.remove('zen-mode');
        closeImportModal();
      }
    });

    // Abas da Mini Biblioteca
    document.querySelectorAll('[data-lib-tab]').forEach((tab) => {
      tab.addEventListener('click', () => {
        activeLibTab = tab.dataset.libTab;
        document.querySelectorAll('[data-lib-tab]').forEach((t) => t.classList.toggle('active', t === tab));
        renderGmLibrary();
      });
    });

    // Abas do Inspetor (Token & VFX | Ordem do Turno)
    document.querySelectorAll('[data-insp-tab]').forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.inspTab;
        document.querySelectorAll('[data-insp-tab]').forEach((t) => t.classList.toggle('active', t === tab));
        $('inspPaneToken').classList.toggle('active', target === 'token');
        $('inspPaneTurns').classList.toggle('active', target === 'turns');
      });
    });

    // Ações rápidas do Mestre
    els.curtainToggleBtn.addEventListener('click', () => {
      const opening = !state.curtain;
      state.curtain = opening;
      if (opening) {
        const count = state.curtainOpenCount || 0;
        state.curtainVariant = count % CURTAIN_SCENES.length;
        state.curtainMsgIndex = Math.floor(count / CURTAIN_SCENES.length);
        state.curtainOpenCount = count + 1;
      }
      renderAll();
    });
    els.nextTurnQuickBtn.addEventListener('click', advanceTurn);
    els.nextTurnBtn.addEventListener('click', advanceTurn);
    els.resetRoundBtn.addEventListener('click', () => {
      state.round = 1;
      state.activeTurnIndex = 0;
      renderAll();
    });

    // Controles de grade e ping
    els.snapGridBtn.addEventListener('click', () => {
      state.snapToGrid = !state.snapToGrid;
      syncGmControlInputs();
    });
    els.pingModeBtn.addEventListener('click', () => {
      pingMode = !pingMode;
      syncGmControlInputs();
      els.gmBattleStage.classList.toggle('ping-cursor', pingMode);
    });
    els.gmBattleStage.addEventListener('click', (ev) => {
      if (!pingMode) return;
      const rect = els.gmBattleStage.getBoundingClientRect();
      const xPct = ((ev.clientX - rect.left) / rect.width) * 100;
      const yPct = ((ev.clientY - rect.top) / rect.height) * 100;
      broadcastBurst('ping', xPct, yPct);
    });

    els.gridToggleCheck.addEventListener('change', (ev) => {
      state.gridEnabled = ev.target.checked;
      renderAll();
    });
    els.gridColsSlider.addEventListener('input', (ev) => {
      state.gridCols = parseInt(ev.target.value, 10);
      renderAll();
    });
    els.gridOpacitySlider.addEventListener('input', (ev) => {
      state.gridOpacity = parseInt(ev.target.value, 10);
      renderAll();
    });
    els.showTurnRailCheck.addEventListener('change', (ev) => {
      state.showTurnRail = ev.target.checked;
      renderAll();
    });

    // Edição de legenda de cena ao vivo
    els.loreTitleInput.addEventListener('input', (ev) => {
      const sc = getActiveScene();
      if (sc) {
        sc.name = ev.target.value;
        renderAll();
      }
    });
    els.loreDescInput.addEventListener('input', (ev) => {
      const sc = getActiveScene();
      if (sc) {
        sc.desc = ev.target.value;
        renderAll();
      }
    });

    // Tamanho do token
    els.tokenSizePills.querySelectorAll('.size-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tok = getTokenById(state.selectedTokenId);
        if (!tok) return;
        tok.size = parseFloat(btn.dataset.size);
        const snapped = snapCoords(tok.x, tok.y, tok.size);
        tok.x = snapped.x;
        tok.y = snapped.y;
        renderAll();
      });
    });

    // Toggle Monstro (sem borda)
    els.tokenMonsterCheck?.addEventListener('change', (ev) => {
      const tok = getTokenById(state.selectedTokenId);
      if (!tok) return;
      tok.isMonster = ev.target.checked;
      renderAll();
    });

    // Limpar todas as condições D&D do token selecionado
    els.clearConditionsBtn?.addEventListener('click', () => {
      const tok = getTokenById(state.selectedTokenId);
      if (!tok) return;
      tok.vfx = [];
      renderAll();
    });

    // Toggle VFX contínuos (Condições D&D)
    els.vfxToggleGrid.querySelectorAll('.vfx-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tok = getTokenById(state.selectedTokenId);
        if (!tok) return;
        const key = btn.dataset.vfx;
        if (tok.vfx.includes(key)) {
          tok.vfx = tok.vfx.filter((k) => k !== key);
        } else {
          tok.vfx.push(key);
        }
        renderAll();
      });
    });

    // Disparar VFX instantâneo
    els.vfxBurstGrid.querySelectorAll('.burst-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tok = getTokenById(state.selectedTokenId);
        if (!tok) return;
        broadcastBurst(btn.dataset.burst, tok.x, tok.y);
      });
    });

    // Adicionar token selecionado à Ordem do Turno
    els.toggleInTurnBtn.addEventListener('click', () => {
      const tok = getTokenById(state.selectedTokenId);
      if (!tok || state.turnOrder.some((e) => e.tokenId === tok.id)) return;
      state.turnOrder.push({ tokenId: tok.id, init: 10 });
      renderAll();
    });

    // Remover token do mapa
    els.removeTokenBtn.addEventListener('click', () => {
      const id = state.selectedTokenId;
      if (!id) return;
      state.boardTokens = state.boardTokens.filter((t) => t.id !== id);
      state.turnOrder = state.turnOrder.filter((e) => e.tokenId !== id);
      if (state.activeTurnIndex >= state.turnOrder.length) state.activeTurnIndex = 0;
      state.selectedTokenId = state.boardTokens[0] ? state.boardTokens[0].id : null;
      renderAll();
    });

    // Adicionar token via select na aba Ordem do Turno
    els.addTurnTokenBtn.addEventListener('click', () => {
      const tokId = els.addTurnTokenSelect.value;
      if (!tokId) return;
      state.turnOrder.push({ tokenId: tokId, init: 12 });
      renderAll();
    });

    // Modal de importação do Canva / PC
    els.openImportModalBtn.addEventListener('click', openImportModal);
    els.closeImportModalBtn.addEventListener('click', closeImportModal);
    els.cancelImportBtn.addEventListener('click', closeImportModal);
    els.importModal.addEventListener('click', (ev) => {
      if (ev.target === els.importModal) closeImportModal();
    });

    els.importCategorySelect.addEventListener('change', () => {
      els.importTokenExtras.classList.toggle('hidden', els.importCategorySelect.value !== 'token');
    });

    els.importFileInput.addEventListener('change', (ev) => {
      const file = ev.target.files && ev.target.files[0];
      if (file) handleImportFile(file);
    });

    els.importDropzone.addEventListener('dragover', (ev) => {
      ev.preventDefault();
      els.importDropzone.style.borderColor = 'var(--accent-bright)';
    });
    els.importDropzone.addEventListener('dragleave', () => {
      els.importDropzone.style.borderColor = '';
    });
    els.importDropzone.addEventListener('drop', (ev) => {
      ev.preventDefault();
      els.importDropzone.style.borderColor = '';
      const file = ev.dataTransfer.files && ev.dataTransfer.files[0];
      if (file) handleImportFile(file);
    });

    els.confirmImportBtn.addEventListener('click', confirmImport);
  }

  // =========================================================================
  // IMPORTAÇÃO REAL DE IMAGENS (CANVA -> BIBLIOTECA)
  // =========================================================================
  function openImportModal() {
    pendingImportDataUrl = null;
    els.importFileInput.value = '';
    els.importNameInput.value = '';
    els.importPreviewImg.classList.add('hidden');
    els.dropzoneInner.classList.remove('hidden');
    els.confirmImportBtn.disabled = true;
    els.importTokenExtras.classList.toggle('hidden', els.importCategorySelect.value !== 'token');
    els.importModal.classList.remove('hidden');
  }

  function closeImportModal() {
    els.importModal.classList.add('hidden');
  }

  function handleImportFile(file) {
    const reader = new FileReader();
    reader.onload = (ev) => {
      pendingImportDataUrl = ev.target.result;
      els.importPreviewImg.src = pendingImportDataUrl;
      els.importPreviewImg.classList.remove('hidden');
      els.dropzoneInner.classList.add('hidden');
      if (!els.importNameInput.value.trim()) {
        els.importNameInput.value = file.name.replace(/\.[^.]+$/, '');
      }
      els.confirmImportBtn.disabled = false;
    };
    reader.readAsDataURL(file);
  }

  function confirmImport() {
    if (!pendingImportDataUrl) return;
    const name = els.importNameInput.value.trim() || 'Nova Arte';
    const category = els.importCategorySelect.value;
    const id = `custom-${Date.now()}`;

    if (category === 'map') {
      state.maps.unshift({
        id,
        name,
        subtitle: 'Importado do Canva / PC',
        src: pendingImportDataUrl,
        defaultGrid: true,
        defaultCols: 18
      });
      activeLibTab = 'maps';
      state.mode = 'combat';
      state.activeMapId = id;
    } else if (category === 'scene') {
      state.scenes.unshift({
        id,
        name,
        tag: 'Cena Importada',
        desc: 'Ilustração projetada em tela cheia para os jogadores.',
        src: pendingImportDataUrl
      });
      activeLibTab = 'scenes';
      state.mode = 'scene';
      state.activeSceneId = id;
    } else {
      const isMonster = category === 'monster' || !els.importCircularCheck.checked;
      const newLibTok = {
        id,
        name,
        role: isMonster ? 'Monstro' : 'Importado',
        src: pendingImportDataUrl,
        border: els.importBorderColor.value || '#d4a656',
        defaultSize: isMonster ? 2 : 1,
        isMonster
      };
      state.libraryTokens.unshift(newLibTok);
      activeLibTab = 'tokens';
      addTokenFromLibrary(newLibTok);
    }

    document.querySelectorAll('[data-lib-tab]').forEach((t) => {
      t.classList.toggle('active', t.dataset.libTab === activeLibTab);
    });

    closeImportModal();
    renderAll();
  }

  // =========================================================================
  // INICIALIZAÇÃO
  // =========================================================================
  function init() {
    if (isExternalPlayerWindow) {
      els.html.setAttribute('data-layout', 'player');
      els.html.classList.add('zen-mode', 'player-window-mode');
      document.title = 'Tabletop — Guilenor | Tela dos Jogadores';

      // Pede estado atualizado à janela principal do mestre
      try {
        const cached = localStorage.getItem(STORAGE_KEY);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed && parsed.state) state = parsed.state;
        }
      } catch (_) {}
      if (syncChannel) syncChannel.postMessage({ type: 'REQUEST_SYNC' });
    } else {
      bindEvents();
    }

    renderAll(false);
  }

  init();
})();
