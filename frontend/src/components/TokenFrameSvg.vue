<template>
  <svg
    class="token-frame-svg"
    :class="`frame-${resolvedStyle}`"
    viewBox="0 0 140 140"
    fill="none"
    aria-hidden="true"
  >
    <defs>
      <!-- Brilho metálico suave (Clássica & Rúnica) -->
      <linearGradient :id="`tfSheen-${uid}`" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.72" />
        <stop offset="42%" stop-color="#ffffff" stop-opacity="0.1" />
        <stop offset="100%" stop-color="#000000" stop-opacity="0.52" />
      </linearGradient>

      <!-- Bisel metálico 3D direcional (luz topo-esquerda -> sombra base-direita + bounce) -->
      <linearGradient :id="`tfMetal-${uid}`" x1="12%" y1="8%" x2="88%" y2="92%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.88" />
        <stop offset="22%" stop-color="#ffffff" stop-opacity="0.22" />
        <stop offset="52%" stop-color="#000000" stop-opacity="0.12" />
        <stop offset="82%" stop-color="#000000" stop-opacity="0.58" />
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0.34" />
      </linearGradient>

      <!-- Reflexo especular fino no aro interno -->
      <linearGradient :id="`tfRimLight-${uid}`" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fff8e7" stop-opacity="0.85" />
        <stop offset="45%" stop-color="#ffffff" stop-opacity="0.12" />
        <stop offset="100%" stop-color="#fff8e7" stop-opacity="0.45" />
      </linearGradient>

      <!-- Gradiente iridescente moderno para Cristais Arcanos -->
      <linearGradient :id="`tfPrism-${uid}`" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#93c5fd" />
        <stop offset="28%" stop-color="#e879f9" />
        <stop offset="56%" stop-color="#67e8f9" />
        <stop offset="82%" stop-color="#a78bfa" />
        <stop offset="100%" stop-color="#f9a8d4" />
      </linearGradient>

      <!-- Osso esculpido 3D para Ceifador -->
      <radialGradient :id="`tfBone3d-${uid}`" cx="38%" cy="30%" r="70%">
        <stop offset="0%" stop-color="#fffaf0" />
        <stop offset="52%" stop-color="#e7dcc4" />
        <stop offset="100%" stop-color="#a5957a" />
      </radialGradient>

      <!-- Rebite metálico 3D para Forjada -->
      <radialGradient :id="`tfRivet-${uid}`" cx="34%" cy="30%" r="65%">
        <stop offset="0%" stop-color="#fff7e6" />
        <stop offset="45%" stop-color="#9c8f86" />
        <stop offset="100%" stop-color="#1a1416" />
      </radialGradient>

      <!-- Brilho quente interno para Dracônica -->
      <linearGradient :id="`tfMolten-${uid}`" x1="0%" y1="100%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#ff5e3a" />
        <stop offset="50%" stop-color="#ffb36b" />
        <stop offset="100%" stop-color="#fff0c2" />
      </linearGradient>

      <!-- Brilho suave para gemas/partículas -->
      <filter :id="`tfGlow-${uid}`" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="1.8" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>

    <!-- ================================================================
         1. CLÁSSICA — Aro metálico polido limpo
         ================================================================ -->
    <template v-if="resolvedStyle === 'classic'">
      <circle cx="70" cy="70" r="50.5" stroke="#09070a" stroke-width="6.4" />
      <circle cx="70" cy="70" r="50.5" :stroke="resolvedColor" stroke-width="4.4" />
      <circle cx="70" cy="70" r="50.5" :stroke="`url(#tfSheen-${uid})`" stroke-width="4.4" />
      <circle cx="70" cy="70" r="48" stroke="rgba(255,255,255,0.3)" stroke-width="0.8" />
    </template>

    <!-- ================================================================
         2. ESPINHOS — Lâminas solares facetadas em 2 planos (luz/sombra)
         ================================================================ -->
    <template v-else-if="resolvedStyle === 'sunburst'">
      <!-- 16 espinhos solares facetados com crista central 3D -->
      <g v-for="(angle, idx) in SUNBURST_ANGLES" :key="angle" :transform="`rotate(${angle} 70 70)`">
        <template v-if="idx % 2 === 0">
          <!-- Espinho longo: metade esquerda iluminada, metade direita sombreada -->
          <polygon
            points="65.2,21.5 70,2.5 74.8,21.5"
            :fill="resolvedColor"
            stroke="#100506"
            stroke-width="1.1"
            stroke-linejoin="round"
          />
          <polygon points="65.8,21 70,3.8 70,21" fill="#ffffff" opacity="0.32" />
          <polygon points="70,3.8 74.2,21 70,21" fill="#000000" opacity="0.36" />
          <line x1="70" y1="4.5" x2="70" y2="20" stroke="#fff4dc" stroke-width="0.55" opacity="0.55" />
        </template>
        <template v-else>
          <!-- Espinho curto intermediário facetado -->
          <polygon
            points="66.8,21.2 70,9.5 73.2,21.2"
            :fill="resolvedColor"
            stroke="#100506"
            stroke-width="1"
            stroke-linejoin="round"
          />
          <polygon points="67.2,21 70,10.5 70,21" fill="#ffffff" opacity="0.24" />
          <polygon points="70,10.5 72.8,21 70,21" fill="#000000" opacity="0.35" />
        </template>
      </g>
      <!-- Aro duplo forjado -->
      <circle cx="70" cy="70" r="51" stroke="#0d0405" stroke-width="7.4" />
      <circle cx="70" cy="70" r="51" :stroke="resolvedColor" stroke-width="4.6" />
      <circle cx="70" cy="70" r="51" :stroke="`url(#tfMetal-${uid})`" stroke-width="4.6" />
      <circle cx="70" cy="70" r="53.1" :stroke="`url(#tfRimLight-${uid})`" stroke-width="0.7" opacity="0.7" />
      <circle cx="70" cy="70" r="48.5" stroke="#0b0405" stroke-width="1.2" />
      <circle cx="70" cy="70" r="49.2" stroke="rgba(255,228,196,0.45)" stroke-width="0.7" />
    </template>

    <!-- ================================================================
         3. CRISTAIS — Aro prismático + 6 gemas lapidadas em órbita suave
         ================================================================ -->
    <template v-else-if="resolvedStyle === 'prismatic'">
      <!-- Trilha orbital etérea sutil -->
      <circle cx="70" cy="70" r="59.5" :stroke="`url(#tfPrism-${uid})`" stroke-width="0.65" stroke-dasharray="2 5" opacity="0.45" />
      <!-- Aro principal iridescente com brilho cristalino -->
      <circle cx="70" cy="70" r="50.5" stroke="#070914" stroke-width="5.2" />
      <circle cx="70" cy="70" r="50.5" :stroke="`url(#tfPrism-${uid})`" stroke-width="2.8" />
      <circle cx="70" cy="70" r="50.5" :stroke="`url(#tfRimLight-${uid})`" stroke-width="1.1" opacity="0.65" />
      <circle cx="70" cy="70" r="48.6" stroke="#ffffff" stroke-width="0.55" opacity="0.55" />

      <!-- 6 cristais lapidados 3D orbitando devagarinho -->
      <g class="tf-orbit-slow">
        <g
          v-for="(gem, i) in PRISM_GEMS"
          :key="gem.angle"
          :transform="`rotate(${gem.angle} 70 70)`"
        >
          <!-- Aura suave atrás da gema -->
          <circle
            class="tf-gem-pulse"
            :style="{ animationDelay: `${i * 0.45}s` }"
            cx="70"
            cy="10.5"
            r="6.2"
            :fill="gem.fill"
            opacity="0.28"
            :filter="`url(#tfGlow-${uid})`"
          />
          <!-- Corpo lapidado em 4 facetas -->
          <polygon
            points="70,3.2 75.8,10.5 70,17.8 64.2,10.5"
            :fill="gem.fill"
            stroke="#0e0a1a"
            stroke-width="1"
            stroke-linejoin="round"
          />
          <!-- Faceta superior iluminada -->
          <polygon points="70,4.2 74.4,10.5 70,10.5" fill="#ffffff" opacity="0.52" />
          <polygon points="70,4.2 65.6,10.5 70,10.5" fill="#ffffff" opacity="0.28" />
          <!-- Faceta inferior sombreada -->
          <polygon points="70,10.5 74.4,10.5 70,16.8" fill="#000000" opacity="0.32" />
          <!-- Brilho central lapidado -->
          <polygon points="70,8.1 71.8,10.5 70,12.9 68.2,10.5" fill="#ffffff" opacity="0.92" />
        </g>
      </g>
    </template>

    <!-- ================================================================
         4. VINHAS — Cipós botânicos em camadas, folhas sombreadas & vagalumes
         ================================================================ -->
    <template v-else-if="resolvedStyle === 'sylvan'">
      <!-- Aro natural com textura de casca/ouro verde -->
      <circle cx="70" cy="70" r="50.4" stroke="#08120a" stroke-width="4.4" />
      <circle cx="70" cy="70" r="50.4" :stroke="resolvedColor" stroke-width="2.5" />
      <circle cx="70" cy="70" r="50.4" :stroke="`url(#tfMetal-${uid})`" stroke-width="2.5" opacity="0.65" />

      <!-- Camada traseira de sombra dos cipós (profundidade) -->
      <g stroke="#071109" stroke-width="3.2" stroke-linecap="round" fill="none" opacity="0.72">
        <path d="M23 45 C14 34 21 16 39 14 C51 13 58 19 68 15 C80 10 94 14 98 23" />
        <path d="M114 37 C127 48 129 69 122 87 C118 99 111 109 99 117" />
        <path d="M98 119 C83 129 59 130 43 122 C33 117 23 106 19 91" />
        <path d="M18 86 C11 72 14 54 22 44" />
      </g>

      <!-- Camada frontal dos cipós + gavinhas enroladas -->
      <g :stroke="resolvedColor" stroke-width="1.75" stroke-linecap="round" fill="none">
        <path d="M23 45 C14 34 21 16 39 14 C51 13 58 19 68 15 C80 10 94 14 98 23" />
        <path d="M114 37 C127 48 129 69 122 87 C118 99 111 109 99 117" />
        <path d="M98 119 C83 129 59 130 43 122 C33 117 23 106 19 91" />
        <path d="M18 86 C11 72 14 54 22 44" />
        <path d="M35 15 C31 9 37 6 41 10" stroke-width="1.2" />
        <path d="M124 75 C131 77 132 85 125 87" stroke-width="1.2" />
        <path d="M51 125 C48 132 40 130 41 124" stroke-width="1.2" />
        <path d="M115 103 C122 107 118 115 112 112" stroke-width="1.2" />
      </g>
      <!-- Filete de luz nos cipós -->
      <g stroke="#dcfce7" stroke-width="0.55" stroke-linecap="round" fill="none" opacity="0.55">
        <path d="M26 26 C32 16 44 13 54 16" />
        <path d="M123 50 C127 62 125 75 121 86" />
        <path d="M84 125 C70 128 56 126 45 121" />
      </g>

      <!-- Folhas esculpidas em 2 tons com nervura central -->
      <g
        v-for="(leaf, i) in SYLVAN_LEAVES"
        :key="i"
        :transform="`translate(${leaf.x}, ${leaf.y}) rotate(${leaf.rot}) scale(${leaf.s})`"
      >
        <path d="M0 0 C4 -6 12 -6 15 0 C12 6 4 6 0 0 Z" :fill="resolvedColor" stroke="#08140b" stroke-width="0.95" />
        <path d="M0 0 C4 -5.5 11.5 -5.5 14.5 0 L0 0 Z" fill="#ffffff" opacity="0.26" />
        <path d="M1.5 0 L12.5 0" stroke="#ecfdf5" stroke-width="0.6" opacity="0.7" />
      </g>

      <!-- Pontinhos mágicos de pólen / orvalho cintilando -->
      <g :filter="`url(#tfGlow-${uid})`">
        <circle class="tf-sparkle" cx="56" cy="11" r="1.5" fill="#fef08a" />
        <circle class="tf-sparkle s2" cx="129" cy="52" r="1.4" fill="#bbf7d0" />
        <circle class="tf-sparkle s3" cx="20" cy="104" r="1.5" fill="#fef08a" />
        <circle class="tf-sparkle s4" cx="85" cy="129" r="1.3" fill="#bbf7d0" />
      </g>
    </template>

    <!-- ================================================================
         5. CEIFADOR — Caveira esculpida 3D + ossos sombreados + aço escuro
         ================================================================ -->
    <template v-else-if="resolvedStyle === 'skull'">
      <!-- Ossos cruzados 3D saindo na base (5h e 7h) -->
      <g stroke="#140f0d" stroke-width="1.2" stroke-linejoin="round">
        <g transform="rotate(42 70 70)">
          <rect x="67.2" y="114" width="5.6" height="16" rx="2.4" :fill="`url(#tfBone3d-${uid})`" />
          <circle cx="67.8" cy="130.5" r="3" :fill="`url(#tfBone3d-${uid})`" />
          <circle cx="72.2" cy="130.5" r="3" :fill="`url(#tfBone3d-${uid})`" />
          <line x1="69" y1="117" x2="69" y2="127" stroke="#ffffff" stroke-width="0.75" opacity="0.55" />
        </g>
        <g transform="rotate(-42 70 70)">
          <rect x="67.2" y="114" width="5.6" height="16" rx="2.4" :fill="`url(#tfBone3d-${uid})`" />
          <circle cx="67.8" cy="130.5" r="3" :fill="`url(#tfBone3d-${uid})`" />
          <circle cx="72.2" cy="130.5" r="3" :fill="`url(#tfBone3d-${uid})`" />
          <line x1="69" y1="117" x2="69" y2="127" stroke="#ffffff" stroke-width="0.75" opacity="0.55" />
        </g>
      </g>

      <!-- Aro forjado em aço sombrio com chanfro duplo -->
      <circle cx="70" cy="70" r="50.8" stroke="#090709" stroke-width="6.6" />
      <circle cx="70" cy="70" r="50.8" :stroke="resolvedColor" stroke-width="3.6" />
      <circle cx="70" cy="70" r="50.8" :stroke="`url(#tfMetal-${uid})`" stroke-width="3.6" />
      <circle cx="70" cy="70" r="52.6" :stroke="`url(#tfRimLight-${uid})`" stroke-width="0.65" opacity="0.65" />
      <circle cx="70" cy="70" r="48.5" stroke="#0b080a" stroke-width="1.1" />

      <!-- Caveira medieval esculpida em 3D coroando o topo -->
      <g transform="translate(53, 2.5)">
        <!-- Contorno principal com maçãs do rosto e mandíbula -->
        <path
          d="M17 1.2 C8.2 1.2 2.4 7.4 2.4 15 C2.4 19.6 4.7 22.8 7.2 24.4 C7.7 25.4 8.2 27.6 8.8 29 C9.3 30.2 10.4 30.8 11.8 30.8 H22.2 C23.6 30.8 24.7 30.2 25.2 29 C25.8 27.6 26.3 25.4 26.8 24.4 C29.3 22.8 31.6 19.6 31.6 15 C31.6 7.4 25.8 1.2 17 1.2 Z"
          :fill="`url(#tfBone3d-${uid})`"
          stroke="#15100f"
          stroke-width="1.5"
          stroke-linejoin="round"
        />
        <!-- Brilho na testa + leve rachadura antiga -->
        <path d="M9.5 6.5 Q15.5 3.5 22.5 5.8" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round" opacity="0.65" />
        <path d="M21 5.5 L19.2 9.5 L20.8 11.4" stroke="#85755d" stroke-width="0.85" stroke-linecap="round" opacity="0.7" />
        <!-- Sombreamento das têmporas -->
        <path d="M4.5 17.5 Q6 21 8.5 22.5 M29.5 17.5 Q28 21 25.5 22.5" stroke="#9e8e74" stroke-width="1.1" stroke-linecap="round" opacity="0.6" />
        <!-- Órbitas profundas com leve ponto de brilho espectral -->
        <path d="M7.8 14.5 C8.2 12 12.6 12 13.8 14.8 C14 17.4 11.6 18.8 9.2 18.2 C7.8 17.8 7.4 16.2 7.8 14.5 Z" fill="#140f12" />
        <path d="M26.2 14.5 C25.8 12 21.4 12 20.2 14.8 C20 17.4 22.4 18.8 24.8 18.2 C26.2 17.8 26.6 16.2 26.2 14.5 Z" fill="#140f12" />
        <circle class="tf-sparkle" cx="11.2" cy="15.3" r="1.15" :fill="resolvedColor" :filter="`url(#tfGlow-${uid})`" />
        <circle class="tf-sparkle" cx="22.8" cy="15.3" r="1.15" :fill="resolvedColor" :filter="`url(#tfGlow-${uid})`" />
        <!-- Cavidade nasal e dentes definidos -->
        <path d="M17 18 L15 21.8 L17 21.1 L19 21.8 Z" fill="#171214" />
        <line x1="12.2" y1="25.8" x2="12.2" y2="30.2" stroke="#171214" stroke-width="1.25" stroke-linecap="round" />
        <line x1="15.4" y1="25.5" x2="15.4" y2="30.2" stroke="#171214" stroke-width="1.25" stroke-linecap="round" />
        <line x1="18.6" y1="25.5" x2="18.6" y2="30.2" stroke="#171214" stroke-width="1.25" stroke-linecap="round" />
        <line x1="21.8" y1="25.8" x2="21.8" y2="30.2" stroke="#171214" stroke-width="1.25" stroke-linecap="round" />
      </g>
    </template>

    <!-- ================================================================
         6. COROA REAL — Joalheria dupla + 4 cabochões lapidados & milgrain
         ================================================================ -->
    <template v-else-if="resolvedStyle === 'royal'">
      <circle cx="70" cy="70" r="51.2" stroke="#080609" stroke-width="8.2" />
      <circle cx="70" cy="70" r="51.2" :stroke="resolvedColor" stroke-width="5.2" />
      <circle cx="70" cy="70" r="51.2" :stroke="`url(#tfMetal-${uid})`" stroke-width="5.2" />
      <circle cx="70" cy="70" r="53.8" :stroke="`url(#tfRimLight-${uid})`" stroke-width="0.75" />
      <!-- Friso milgrain interno delicado -->
      <circle cx="70" cy="70" r="47.4" :stroke="resolvedColor" stroke-width="1.3" stroke-dasharray="1.6 2.6" opacity="0.92" />
      <!-- 4 pontas de coroa com gemas lapidadas -->
      <g v-for="angle in [0, 90, 180, 270]" :key="angle" :transform="`rotate(${angle} 70 70)`">
        <path d="M62 21.5 Q70 16 78 21.5 L70 7.5 Z" :fill="resolvedColor" stroke="#100a08" stroke-width="1.2" stroke-linejoin="round" />
        <polygon points="70,9.5 74.2,17.5 70,22.5 65.8,17.5" fill="#fff7dc" opacity="0.24" />
        <polygon points="70,13.5 72.8,17.5 70,21.2 67.2,17.5" fill="#fff4cc" stroke="#180e0a" stroke-width="0.75" />
        <circle cx="69.4" cy="16.4" r="0.9" fill="#ffffff" />
      </g>
      <!-- Pinos ornamentais diagonais -->
      <g v-for="angle in [45, 135, 225, 315]" :key="angle" :transform="`rotate(${angle} 70 70)`">
        <circle cx="70" cy="18.2" r="2.8" :fill="resolvedColor" stroke="#110b09" stroke-width="1.1" />
        <circle cx="69.2" cy="17.4" r="0.95" fill="#fff8e0" opacity="0.85" />
      </g>
    </template>

    <!-- ================================================================
         7. RÚNICA — Duplo anel místico com marcas rúnicas e 4 estrelas
         ================================================================ -->
    <template v-else-if="resolvedStyle === 'runic'">
      <circle cx="70" cy="70" r="51" stroke="#080610" stroke-width="8" />
      <circle cx="70" cy="70" r="53" :stroke="resolvedColor" stroke-width="2" />
      <circle cx="70" cy="70" r="47.8" :stroke="resolvedColor" stroke-width="1.6" opacity="0.88" />
      <circle cx="70" cy="70" r="50.4" :stroke="resolvedColor" stroke-width="2.4" stroke-dasharray="1.8 5.8 4.6 5" opacity="0.94" />
      <g v-for="angle in [0, 90, 180, 270]" :key="angle" :transform="`rotate(${angle} 70 70)`">
        <path d="M70 10.5 L72.6 15.6 L77.6 18 L72.6 20.4 L70 25.5 L67.4 20.4 L62.4 18 L67.4 15.6 Z" fill="#fff6db" :stroke="resolvedColor" stroke-width="1.1" />
      </g>
    </template>

    <!-- ================================================================
         8. FORJADA — Escudo chanfrado pesado com 8 rebites 3D em cúpula
         ================================================================ -->
    <template v-else-if="resolvedStyle === 'forged'">
      <circle cx="70" cy="70" r="51.2" stroke="#0a0809" stroke-width="9.6" />
      <circle cx="70" cy="70" r="51.2" :stroke="resolvedColor" stroke-width="6.2" />
      <circle cx="70" cy="70" r="51.2" :stroke="`url(#tfMetal-${uid})`" stroke-width="6.2" />
      <!-- Entalhes chanfrados entre os rebites -->
      <circle cx="70" cy="70" r="54.5" :stroke="`url(#tfRimLight-${uid})`" stroke-width="0.9" opacity="0.72" />
      <circle cx="70" cy="70" r="47.6" stroke="#0a0709" stroke-width="1.5" />
      <circle cx="70" cy="70" r="48.5" stroke="rgba(255,255,255,0.28)" stroke-width="0.7" />
      <!-- 8 rebites 3D martelados -->
      <g v-for="angle in [0, 45, 90, 135, 180, 225, 270, 315]" :key="angle" :transform="`rotate(${angle} 70 70)`">
        <circle cx="70" cy="18.8" r="3.4" :fill="`url(#tfRivet-${uid})`" stroke="#120c0e" stroke-width="1.15" />
        <circle cx="69" cy="17.8" r="1.05" fill="#ffffff" opacity="0.88" />
      </g>
    </template>

    <!-- ================================================================
         9. DRACÔNICA — Escamas & garras facetadas com filete incandescente
         ================================================================ -->
    <template v-else-if="resolvedStyle === 'ember'">
      <!-- Aro principal de metal escuro/vulcânico -->
      <circle cx="70" cy="70" r="50.8" stroke="#0a0304" stroke-width="8.4" />
      <circle cx="70" cy="70" r="50.8" :stroke="resolvedColor" stroke-width="4.8" />
      <circle cx="70" cy="70" r="50.8" :stroke="`url(#tfMetal-${uid})`" stroke-width="4.8" />
      <!-- Filete incandescente pulsante no aro interno -->
      <circle
        class="tf-ember-rim"
        cx="70"
        cy="70"
        r="48.1"
        :stroke="`url(#tfMolten-${uid})`"
        stroke-width="1.35"
        :filter="`url(#tfGlow-${uid})`"
      />
      <!-- 4 garras dracônicas principais facetadas em 3D -->
      <g v-for="angle in [0, 90, 180, 270]" :key="angle" :transform="`rotate(${angle} 70 70)`">
        <path d="M62.5 22 L70 7.5 L77.5 22 L70 26.5 Z" :fill="resolvedColor" stroke="#110405" stroke-width="1.2" stroke-linejoin="round" />
        <polygon points="63.5,21.5 70,9 70,25.2" fill="#ffffff" opacity="0.28" />
        <polygon points="70,9 76.5,21.5 70,25.2" fill="#000000" opacity="0.34" />
        <path d="M67.8 20.5 L70 13 L72.2 20.5 L70 22.8 Z" :fill="`url(#tfMolten-${uid})`" opacity="0.92" />
      </g>
      <!-- 4 escamas pontiagudas diagonais facetadas -->
      <g v-for="angle in [45, 135, 225, 315]" :key="angle" :transform="`rotate(${angle} 70 70)`">
        <path d="M65.5 21.5 L70 12.2 L74.5 21.5 L70 24.5 Z" :fill="resolvedColor" stroke="#110405" stroke-width="1.1" stroke-linejoin="round" />
        <polygon points="66.2,21 70,13.5 70,23.5" fill="#ffffff" opacity="0.25" />
        <polygon points="70,13.5 73.8,21 70,23.5" fill="#000000" opacity="0.32" />
      </g>
    </template>
  </svg>
</template>

<script setup>
import { computed, useId } from 'vue';

const SUNBURST_ANGLES = Array.from({ length: 16 }, (_, i) => i * 22.5);

const PRISM_GEMS = [
  { angle: 0, fill: '#fb4f7a' },
  { angle: 60, fill: '#38bdf8' },
  { angle: 120, fill: '#4ade80' },
  { angle: 180, fill: '#fbbf24' },
  { angle: 240, fill: '#a855f7' },
  { angle: 300, fill: '#f472b6' }
];

const SYLVAN_LEAVES = [
  { x: 48, y: 15, rot: -12, s: 0.92 },
  { x: 87, y: 15, rot: 18, s: 0.96 },
  { x: 22, y: 28, rot: -102, s: 0.88 },
  { x: 123, y: 46, rot: 22, s: 0.92 },
  { x: 118, y: 95, rot: 68, s: 0.9 },
  { x: 76, y: 125, rot: 138, s: 0.94 },
  { x: 28, y: 105, rot: -158, s: 0.92 },
  { x: 15, y: 67, rot: -78, s: 0.86 }
];

const VALID_STYLES = new Set([
  'classic',
  'sunburst',
  'prismatic',
  'sylvan',
  'skull',
  'royal',
  'runic',
  'forged',
  'ember'
]);

const props = defineProps({
  borderStyle: { type: String, default: 'classic' },
  color: { type: String, default: '#d4a656' }
});

const uid = useId();

const resolvedStyle = computed(() =>
  VALID_STYLES.has(props.borderStyle) ? props.borderStyle : 'classic'
);

const resolvedColor = computed(() => props.color || '#d4a656');
</script>
