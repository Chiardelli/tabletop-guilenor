<template>
  <Transition name="curtain-fade">
    <div v-if="store.data.curtain" class="curtain-overlay" :class="`curtain-mood-${curtain.id}`">
      <div class="curtain-ambient-motes" aria-hidden="true">
        <span v-for="m in ambientMotes" :key="m.id" class="curtain-mote" :style="m.style"></span>
      </div>

      <div class="curtain-emblem">
        <div class="curtain-scene-card" aria-hidden="true">
          <div class="scene-card-aura"></div>

          <!-- =============================================================
               CENA 0: ACAMPAMENTO DA FOGUEIRA (ilustrado com sombras e luz)
          ============================================================== -->
          <svg v-if="curtain.index === 0" class="medieval-scene-svg" viewBox="0 0 320 215" fill="none">
            <defs>
              <clipPath id="clipCamp"><rect x="6" y="6" width="308" height="203" rx="18" /></clipPath>
              <filter id="glowSoft" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="4" result="b" />
                <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
              <filter id="shadowDrop" x="-35%" y="-35%" width="170%" height="170%">
                <feDropShadow dx="0" dy="4" stdDeviation="3" flood-color="#050307" flood-opacity="0.65" />
              </filter>
            <linearGradient id="campSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#0d1326" />
              <stop offset="55%" stop-color="#192340" />
              <stop offset="100%" stop-color="#2c1d24" />
            </linearGradient>
            <radialGradient id="campFireGlow" cx="50%" cy="68%" r="48%">
              <stop offset="0%" stop-color="#ffbe55" stop-opacity="0.68" />
              <stop offset="45%" stop-color="#e85d1a" stop-opacity="0.28" />
              <stop offset="100%" stop-color="#e85d1a" stop-opacity="0" />
            </radialGradient>
            <radialGradient id="campGround" cx="52%" cy="30%" r="60%">
              <stop offset="0%" stop-color="#5a3822" />
              <stop offset="48%" stop-color="#271d1a" />
              <stop offset="100%" stop-color="#120f12" />
            </radialGradient>
            <linearGradient id="tentRed" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#b83b3b" />
              <stop offset="65%" stop-color="#7c2020" />
              <stop offset="100%" stop-color="#481212" />
            </linearGradient>
            <linearGradient id="tentCream" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#f7e6c4" />
              <stop offset="70%" stop-color="#d2b27c" />
              <stop offset="100%" stop-color="#8c6d42" />
            </linearGradient>
            <linearGradient id="cauldronMetal" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#495063" />
              <stop offset="55%" stop-color="#232630" />
              <stop offset="100%" stop-color="#111319" />
            </linearGradient>
            <linearGradient id="cauldronRim" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stop-color="#ff8c2e" stop-opacity="0.7" />
              <stop offset="60%" stop-color="#ff8c2e" stop-opacity="0" />
            </linearGradient>
            <radialGradient id="lanternHalo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#ffe596" stop-opacity="0.65" />
              <stop offset="100%" stop-color="#f59e0b" stop-opacity="0" />
            </radialGradient>
          </defs>

          <g clip-path="url(#clipCamp)">
            <!-- Céu noturno -->
            <rect x="6" y="6" width="308" height="203" fill="url(#campSky)" />

            <!-- Nuvens suaves de névoa noturna -->
            <ellipse cx="90" cy="64" rx="68" ry="16" fill="#2b3a63" opacity="0.28" />
            <ellipse cx="220" cy="78" rx="76" ry="18" fill="#2b3a63" opacity="0.22" />

            <!-- Lua crescente com brilho suave -->
            <g class="ms-moon" filter="url(#glowSoft)">
              <circle cx="242" cy="40" r="18" fill="#fde68a" opacity="0.16" />
              <path d="M245 25a15 15 0 1 0 12 22 11.5 11.5 0 1 1-12-22z" fill="#fff1c2" />
            </g>

            <!-- Estrelinhas cintilando -->
            <g fill="#fff4d2">
              <path class="ms-star s1" d="M52 34l1.8 4.2 4.2 1.8-4.2 1.8-1.8 4.2-1.8-4.2-4.2-1.8 4.2-1.8z" />
              <path class="ms-star s2" d="M138 22l1.4 3.2 3.2 1.4-3.2 1.4-1.4 3.2-1.4-3.2-3.2-1.4 3.2-1.4z" />
              <path class="ms-star s3" d="M196 36l1.5 3.4 3.4 1.5-3.4 1.5-1.5 3.4-1.5-3.4-3.4-1.5 3.4-1.5z" />
              <circle class="ms-star s4" cx="88" cy="24" r="1.8" />
              <circle class="ms-star s2" cx="278" cy="64" r="1.6" />
              <circle class="ms-star s3" cx="28" cy="66" r="1.5" />
              <circle class="ms-star s1" cx="170" cy="18" r="1.3" />
            </g>

            <!-- Pinheiros ao fundo (2 camadas de profundidade) -->
            <g fill="#111a2e" opacity="0.85">
              <polygon points="18,158 38,88 58,158" />
              <polygon points="94,154 114,96 134,154" />
              <polygon points="196,154 218,90 240,154" />
              <polygon points="264,160 288,80 312,160" />
            </g>
            <g fill="#0c1221">
              <polygon points="-4,166 18,98 40,166" />
              <polygon points="122,162 138,112 154,162" />
              <polygon points="228,162 248,104 268,162" />
            </g>

            <!-- Chão iluminado pela fogueira -->
            <ellipse cx="164" cy="186" rx="172" ry="42" fill="url(#campGround)" />
            <ellipse class="ms-fire-halo" cx="168" cy="146" rx="108" ry="52" fill="url(#campFireGlow)" />

            <!-- Tronquinho e machadinha fofa -->
            <g transform="translate(80, 173)" filter="url(#shadowDrop)">
              <rect x="0" y="3" width="32" height="10" rx="5" fill="#5b371e" stroke="#2d190c" stroke-width="1.2" />
              <ellipse cx="30" cy="8" rx="3.5" ry="5" fill="#b38352" stroke="#472814" stroke-width="1" />
              <circle cx="30" cy="8" r="1.4" fill="#6f4426" />
            </g>

            <!-- Tenda medieval detalhada (esquerda) -->
            <g transform="translate(20, 74)" filter="url(#shadowDrop)">
              <!-- Sombra da tenda no chão -->
              <ellipse cx="48" cy="94" rx="46" ry="8" fill="#070508" opacity="0.65" />
              <!-- Cordas esticadas -->
              <line x1="8" y1="90" x2="18" y2="54" stroke="#b4925c" stroke-width="1" opacity="0.65" />
              <line x1="88" y1="90" x2="78" y2="54" stroke="#b4925c" stroke-width="1" opacity="0.65" />
              <!-- Mastro e bandeirinha tremulando -->
              <line x1="48" y1="2" x2="48" y2="20" stroke="#e4bc72" stroke-width="2.4" stroke-linecap="round" />
              <path class="ms-flag" d="M48 4 Q60 6 72 10 Q60 13 48 16 Z" fill="#dc4444" stroke="#f5d284" stroke-width="0.9" />
              <!-- Corpo da tenda -->
              <path d="M48 18 L10 90 Q48 96 86 90 Z" fill="url(#tentRed)" stroke="#d4a656" stroke-width="1.5" stroke-linejoin="round" />
              <path d="M48 18 L28 91 Q48 94 68 91 Z" fill="url(#tentCream)" />
              <!-- Brilho quente rebatido da fogueira no lado direito da tenda -->
              <path d="M48 18 L68 91 L86 90 Z" fill="#ff9f43" opacity="0.18" />
              <!-- Abertura escura + brilho quente interno -->
              <path d="M48 44 L34 91 Q48 93 62 91 Z" fill="#1b0f10" />
              <path d="M48 54 L40 91 Q48 92 56 91 Z" fill="#ff9f43" opacity="0.22" />
              <!-- Acabamento em vieira dourada -->
              <path d="M24 62 Q30 67 36 62 Q42 67 48 62 Q54 67 60 62 Q66 67 72 62" stroke="#f5d284" stroke-width="1.6" fill="none" />
              <!-- Ponta dourada -->
              <circle cx="48" cy="18" r="3.4" fill="#fde68a" stroke="#996420" stroke-width="1" />
            </g>

            <!-- Poste com lanterna balançando (direita) -->
            <g transform="translate(238, 86)" filter="url(#shadowDrop)">
              <ellipse cx="26" cy="86" rx="18" ry="4.5" fill="#070508" opacity="0.6" />
              <path d="M26 84 V14 Q26 6 16 6 H2" stroke="#6f472b" stroke-width="4.5" stroke-linecap="round" fill="none" />
              <path d="M26 84 V14 Q26 6 16 6 H2" stroke="#9d6b43" stroke-width="1.4" stroke-linecap="round" fill="none" opacity="0.55" />
              <line x1="26" y1="24" x2="14" y2="8" stroke="#5b3820" stroke-width="2.5" stroke-linecap="round" />
              <g class="ms-lantern">
                <circle class="ms-lantern-core" cx="5" cy="28" r="24" fill="url(#lanternHalo)" />
                <line x1="5" y1="6" x2="5" y2="17" stroke="#d4a656" stroke-width="1.6" />
                <path d="M-2 19 L5 13 L12 19 Z" fill="#d4a656" stroke="#784f18" stroke-width="1" />
                <rect x="-1" y="19" width="12" height="17" rx="3" fill="#2a190e" stroke="#e4bc72" stroke-width="1.4" />
                <rect class="ms-lantern-core" x="1.5" y="21.5" width="7" height="12" rx="2" fill="#ffe694" filter="url(#glowSoft)" />
                <line x1="5" y1="19" x2="5" y2="36" stroke="#85581b" stroke-width="0.9" opacity="0.7" />
                <rect x="-1.5" y="36" width="13" height="2.8" rx="1.4" fill="#d4a656" />
              </g>
            </g>

            <!-- Tripé de madeira + Caldeirão borbulhando -->
            <g filter="url(#shadowDrop)">
              <line x1="126" y1="176" x2="168" y2="88" stroke="#5c3a22" stroke-width="4.2" stroke-linecap="round" />
              <line x1="126" y1="176" x2="168" y2="88" stroke="#9d693e" stroke-width="1.2" stroke-linecap="round" opacity="0.5" />
              <line x1="210" y1="176" x2="168" y2="88" stroke="#4a2e1a" stroke-width="4.2" stroke-linecap="round" />
              <line x1="168" y1="88" x2="168" y2="112" stroke="#b8a586" stroke-width="2" stroke-dasharray="3 2" />
              <!-- Nó de corda no topo -->
              <rect x="162" y="88" width="12" height="6" rx="2.5" fill="#c9a268" stroke="#6b4a22" stroke-width="1" />

              <!-- Vaporzinho enrolado subindo -->
              <g stroke="#f6e7cb" stroke-width="2" stroke-linecap="round" fill="none" opacity="0.75">
                <path class="ms-steam-1" d="M160 112 Q155 102 162 94" />
                <path class="ms-steam-2" d="M168 109 Q174 99 167 89" />
                <path class="ms-steam-3" d="M176 112 Q181 103 175 95" />
              </g>

              <!-- Caldeirão 3D com reflexo quente por baixo -->
              <path d="M150 118 C150 138 186 138 186 118 Z" fill="url(#cauldronMetal)" stroke="#7a8298" stroke-width="1.3" />
              <path d="M151 124 C153 136 183 136 185 124 Z" fill="url(#cauldronRim)" />
              <path d="M156 122 Q158 131 163 133" stroke="#9aa3ba" stroke-width="1.6" stroke-linecap="round" opacity="0.4" />
              <ellipse cx="168" cy="118" rx="18" ry="4.6" fill="#3a4052" stroke="#9aa3ba" stroke-width="1.2" />
              <ellipse class="ms-potion-glow" cx="168" cy="118" rx="13.5" ry="2.8" fill="#5eead4" filter="url(#glowSoft)" />
              <circle class="ms-foam f1" cx="164" cy="116" r="2.2" fill="#a7f3d0" />
              <circle class="ms-foam f2" cx="173" cy="115" r="1.7" fill="#fde68a" />
            </g>

            <!-- Lenhas e pedras da fogueira com rim light quente -->
            <g>
              <ellipse cx="168" cy="176" rx="44" ry="11" fill="#090607" opacity="0.7" />
              <rect x="142" y="162" width="52" height="9" rx="4.5" transform="rotate(-11 168 166)" fill="#5e371e" stroke="#2a1509" stroke-width="1.2" />
              <rect x="142" y="162" width="52" height="9" rx="4.5" transform="rotate(12 168 166)" fill="#784829" stroke="#2a1509" stroke-width="1.2" />
              <!-- Pedras do círculo -->
              <ellipse cx="136" cy="173" rx="8.5" ry="5" fill="#4f4a57" stroke="#252229" stroke-width="1.2" />
              <path d="M133 170 Q139 169 143 172" stroke="#ff9f43" stroke-width="1.2" opacity="0.65" />
              <ellipse cx="152" cy="178" rx="9.5" ry="5.4" fill="#615c6b" stroke="#252229" stroke-width="1.2" />
              <path d="M148 174 Q154 173 159 175" stroke="#ffbe55" stroke-width="1.3" opacity="0.75" />
              <ellipse cx="174" cy="179" rx="10" ry="5.5" fill="#4c4754" stroke="#252229" stroke-width="1.2" />
              <path d="M169 175 Q175 174 180 176" stroke="#ffbe55" stroke-width="1.3" opacity="0.75" />
              <ellipse cx="195" cy="174" rx="8.5" ry="5" fill="#5e5968" stroke="#252229" stroke-width="1.2" />
              <path d="M190 171 Q195 170 198 172" stroke="#ff9f43" stroke-width="1.2" opacity="0.6" />
            </g>

            <!-- Chamas vibrantes com brilho -->
            <g filter="url(#glowSoft)">
              <path class="ms-flame-outer" d="M168 130 C179 144 187 153 182 167 C178 174 158 174 154 167 C149 153 157 144 168 130 Z" fill="#f25c19" />
              <path class="ms-flame-mid" d="M168 139 C175 148 180 156 177 166 C174 171 162 171 159 166 C156 156 161 148 168 139 Z" fill="#ffad26" />
              <path class="ms-flame-core" d="M168 149 C172 155 174 160 172 166 C170 169 166 169 164 166 C162 160 164 155 168 149 Z" fill="#fff7c2" />
            </g>

            <!-- Brasas subindo -->
            <g>
              <circle class="ms-ember e1" cx="158" cy="142" r="2.2" fill="#fde68a" />
              <circle class="ms-ember e2" cx="176" cy="138" r="2" fill="#ff9f1c" />
              <circle class="ms-ember e3" cx="168" cy="134" r="1.7" fill="#fff7c2" />
              <circle class="ms-ember e4" cx="152" cy="148" r="1.6" fill="#ff9f1c" />
              <circle class="ms-ember e2" cx="182" cy="146" r="1.5" fill="#fde68a" />
            </g>

            <!-- Dado d20 facetado descansando na pedra com musgo -->
            <g filter="url(#shadowDrop)">
              <ellipse cx="228" cy="182" rx="18" ry="6.5" fill="#464b42" stroke="#21261f" stroke-width="1.2" />
              <path d="M214 180 Q222 175 236 177" stroke="#5f824b" stroke-width="2.5" stroke-linecap="round" opacity="0.8" />
              <g transform="translate(218, 159)">
                <g class="ms-d20-camp">
                  <polygon points="10,0 20,5.5 20,16.5 10,22 0,16.5 0,5.5" fill="#5b3b8c" stroke="#f5d284" stroke-width="1.3" />
                  <polygon points="10,0 20,5.5 10,10.5" fill="#7c56b8" opacity="0.7" />
                  <polygon points="10,10.5 20,16.5 10,22" fill="#3a235e" opacity="0.8" />
                  <polygon points="10,3 16.5,14.5 3.5,14.5" fill="none" stroke="#f5d284" stroke-width="0.7" opacity="0.75" />
                  <text x="10" y="13.2" text-anchor="middle" fill="#fff5cc" font-size="6.5" font-weight="800" font-family="serif">20</text>
                </g>
              </g>
            </g>
          </g>
        </svg>

        <!-- =============================================================
             CENA 1: TAVERNA DO DRAGÃO SONOLENTO (ilustrado com sombras e luz)
        ============================================================== -->
        <svg v-else-if="curtain.index === 1" class="medieval-scene-svg" viewBox="0 0 320 215" fill="none">
          <defs>
            <clipPath id="clipTavern"><rect x="6" y="6" width="308" height="203" rx="18" /></clipPath>
            <filter id="tavGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <filter id="tavShadow" x="-35%" y="-35%" width="170%" height="170%">
              <feDropShadow dx="0" dy="4" stdDeviation="3" flood-color="#0a0503" flood-opacity="0.7" />
            </filter>
            <linearGradient id="tavWall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#22140d" />
              <stop offset="65%" stop-color="#352014" />
              <stop offset="100%" stop-color="#1a0f0a" />
            </linearGradient>
            <radialGradient id="tavCandleGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#ffe28a" stop-opacity="0.62" />
              <stop offset="50%" stop-color="#e08424" stop-opacity="0.22" />
              <stop offset="100%" stop-color="#e08424" stop-opacity="0" />
            </radialGradient>
            <linearGradient id="tavTable" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#7c4c29" />
              <stop offset="28%" stop-color="#5e371c" />
              <stop offset="100%" stop-color="#361e0f" />
            </linearGradient>
            <linearGradient id="mugWood" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#4e2b15" />
              <stop offset="35%" stop-color="#8c542b" />
              <stop offset="65%" stop-color="#734220" />
              <stop offset="100%" stop-color="#3d210f" />
            </linearGradient>
            <linearGradient id="luteBody" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#e09a4e" />
              <stop offset="55%" stop-color="#9e5a24" />
              <stop offset="100%" stop-color="#4f280e" />
            </linearGradient>
            <linearGradient id="brassGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#8c6223" />
              <stop offset="45%" stop-color="#f5d284" />
              <stop offset="100%" stop-color="#78501a" />
            </linearGradient>
          </defs>

          <g clip-path="url(#clipTavern)">
            <rect x="6" y="6" width="308" height="203" fill="url(#tavWall)" />

            <!-- Vigas e arco de madeira ao fundo -->
            <rect x="6" y="6" width="308" height="14" fill="#1b0f09" />
            <rect x="266" y="6" width="18" height="165" fill="#24140c" />
            <rect x="26" y="6" width="16" height="165" fill="#24140c" />

            <!-- Lareira acolhedora ao fundo -->
            <g opacity="0.88">
              <path d="M188 158 V92 Q216 74 244 92 V158 Z" fill="#3a2c26" stroke="#1f1714" stroke-width="2" />
              <path d="M196 158 V104 Q216 90 236 104 V158 Z" fill="#170d0a" />
              <ellipse class="ms-fire-halo" cx="216" cy="144" rx="22" ry="18" fill="url(#tavCandleGlow)" />
              <path class="ms-flame-mid" d="M216 122 C223 132 226 142 222 152 C218 156 214 156 210 152 C206 142 209 132 216 122 Z" fill="#f26419" />
              <path class="ms-flame-core" d="M216 132 C220 138 221 144 218 151 C216 153 216 153 214 151 C211 144 212 138 216 132 Z" fill="#ffd97d" />
            </g>

            <!-- Placa "✦ TAVERNA ✦" balançando no suporte de ferro -->
            <g transform="translate(36, 18)" filter="url(#tavShadow)">
              <line x1="0" y1="14" x2="92" y2="14" stroke="#6c5e56" stroke-width="3.6" stroke-linecap="round" />
              <circle cx="88" cy="14" r="3" fill="#c89d54" />
              <g class="ms-sign-sway">
                <line x1="22" y1="14" x2="22" y2="28" stroke="#d4a656" stroke-width="1.8" />
                <line x1="70" y1="14" x2="70" y2="28" stroke="#d4a656" stroke-width="1.8" />
                <rect x="8" y="28" width="76" height="34" rx="6" fill="#4f2c16" stroke="#e4bc72" stroke-width="1.8" />
                <rect x="12" y="32" width="68" height="26" rx="3.5" fill="none" stroke="#a67c37" stroke-width="0.9" opacity="0.65" />
                <text x="46" y="49.5" text-anchor="middle" fill="#fce4a8" font-size="11.5" font-family="serif" font-weight="700" letter-spacing="0.06em">✦ TAVERNA ✦</text>
              </g>
            </g>

            <!-- Clarão quente da vela iluminando a cena -->
            <ellipse class="ms-fire-halo" cx="176" cy="108" rx="92" ry="62" fill="url(#tavCandleGlow)" />

            <!-- Balcão de madeira maciça -->
            <rect x="6" y="160" width="308" height="49" fill="url(#tavTable)" />
            <line x1="6" y1="160" x2="314" y2="160" stroke="#a66d3f" stroke-width="2" />
            <line x1="24" y1="178" x2="140" y2="178" stroke="#422411" stroke-width="1.2" opacity="0.55" />
            <line x1="172" y1="186" x2="294" y2="186" stroke="#422411" stroke-width="1.2" opacity="0.55" />

            <!-- Sombras projetadas no balcão -->
            <ellipse cx="106" cy="171" rx="32" ry="7" fill="#170b05" opacity="0.68" />
            <ellipse cx="176" cy="172" rx="20" ry="5.5" fill="#170b05" opacity="0.65" />
            <ellipse cx="244" cy="170" rx="28" ry="7" fill="#170b05" opacity="0.65" />

            <!-- Alaúde detalhado com sombras e cordas -->
            <g transform="translate(222, 86) rotate(13)" filter="url(#tavShadow)">
              <rect x="14" y="-4" width="6.5" height="42" rx="2.5" fill="#633a1d" stroke="#2e180a" stroke-width="1.1" />
              <circle cx="12" cy="2" r="2" fill="#e4bc72" />
              <circle cx="22.5" cy="6" r="2" fill="#e4bc72" />
              <ellipse cx="17.5" cy="56" rx="21" ry="25" fill="url(#luteBody)" stroke="#f0c87d" stroke-width="1.5" />
              <path d="M4 46 Q9 36 18 35" stroke="#ffe4ad" stroke-width="2" stroke-linecap="round" opacity="0.35" />
              <circle cx="17.5" cy="52" r="7" fill="#2c160a" stroke="#e4bc72" stroke-width="1.3" />
              <circle cx="17.5" cy="52" r="4" fill="none" stroke="#d4a656" stroke-width="0.8" stroke-dasharray="2 1.5" />
              <rect x="11" y="67" width="13" height="3.2" rx="1.2" fill="#3a2010" />
              <line x1="15.5" y1="4" x2="15.5" y2="67" stroke="#f7e6c4" stroke-width="0.6" opacity="0.7" />
              <line x1="17.5" y1="4" x2="17.5" y2="67" stroke="#f7e6c4" stroke-width="0.6" opacity="0.7" />
              <line x1="19.5" y1="4" x2="19.5" y2="67" stroke="#f7e6c4" stroke-width="0.6" opacity="0.7" />
            </g>

            <!-- Notas musicais flutuando -->
            <g fill="#fce097" font-family="serif" filter="url(#tavGlow)">
              <text class="ms-note n1" x="220" y="76" font-size="16">♪</text>
              <text class="ms-note n2" x="246" y="62" font-size="18">♫</text>
              <text class="ms-note n3" x="208" y="56" font-size="13">♪</text>
            </g>

            <!-- Caneca medieval 3D espumante -->
            <g transform="translate(76, 102)" filter="url(#tavShadow)">
              <g class="ms-mug-clink">
                <!-- Alça -->
                <path d="M48 20 H59 C67 20 67 52 59 52 H48" stroke="url(#brassGrad)" stroke-width="6.5" stroke-linecap="round" fill="none" />
                <path d="M48 20 H59 C67 20 67 52 59 52 H48" stroke="#361f0e" stroke-width="1.5" stroke-linecap="round" fill="none" opacity="0.3" />
                <!-- Corpo cilíndrico de madeira -->
                <rect x="4" y="12" width="46" height="56" rx="7" fill="url(#mugWood)" stroke="#2b170a" stroke-width="1.4" />
                <!-- Divisões das tábuas -->
                <line x1="16" y1="14" x2="16" y2="66" stroke="#2b170a" stroke-width="1" opacity="0.5" />
                <line x1="27" y1="14" x2="27" y2="66" stroke="#2b170a" stroke-width="1" opacity="0.5" />
                <line x1="38" y1="14" x2="38" y2="66" stroke="#2b170a" stroke-width="1" opacity="0.5" />
                <!-- Aros metálicos com rebites -->
                <rect x="3" y="21" width="48" height="6.5" rx="2" fill="url(#brassGrad)" stroke="#4d3210" stroke-width="0.9" />
                <rect x="3" y="52" width="48" height="6.5" rx="2" fill="url(#brassGrad)" stroke="#4d3210" stroke-width="0.9" />
                <circle cx="11" cy="24.2" r="1.4" fill="#fff3c4" />
                <circle cx="27" cy="24.2" r="1.4" fill="#fff3c4" />
                <circle cx="43" cy="24.2" r="1.4" fill="#fff3c4" />
                <circle cx="11" cy="55.2" r="1.4" fill="#fff3c4" />
                <circle cx="27" cy="55.2" r="1.4" fill="#fff3c4" />
                <circle cx="43" cy="55.2" r="1.4" fill="#fff3c4" />
                <!-- Espuma cremosa sombreada e escorrendo -->
                <path d="M6 15 Q4 3 16 4 Q24 -4 35 4 Q49 2 48 15 Z" fill="#e8d6b3" />
                <circle cx="14" cy="11" r="8.5" fill="#fff9ea" />
                <circle cx="27" cy="7.5" r="10.5" fill="#ffffff" />
                <circle cx="40" cy="11" r="8.5" fill="#fff5dd" />
                <path d="M36 15 Q39 27 35 30 Q31 27 33 17 Z" fill="#fff6df" />
                <!-- Bolhinhas de espuma subindo -->
                <circle class="ms-foam f1" cx="18" cy="0" r="2.6" fill="#fff8e6" />
                <circle class="ms-foam f2" cx="33" cy="-2" r="2.1" fill="#ffe6a7" />
                <circle class="ms-foam f3" cx="25" cy="-5" r="1.6" fill="#ffffff" />
              </g>
            </g>

            <!-- Vela derretendo em castiçal de latão -->
            <g transform="translate(160, 96)" filter="url(#tavShadow)">
              <ellipse cx="16" cy="72" rx="17" ry="4.5" fill="url(#brassGrad)" stroke="#5c3d13" stroke-width="1" />
              <rect x="12" y="64" width="8" height="8" rx="2" fill="url(#brassGrad)" />
              <rect x="9" y="25" width="14" height="40" rx="3.5" fill="#f7ebd2" stroke="#c8b08a" stroke-width="1" />
              <!-- Sombra lateral e cera derretida -->
              <rect x="17" y="26" width="5" height="38" rx="2" fill="#d9c29c" opacity="0.65" />
              <path d="M9 28 Q12 41 11 45 Q14 44 14 31 Q18 38 19 42 Q22 39 22 28 Z" fill="#fffaf0" />
              <line x1="16" y1="21" x2="16" y2="26" stroke="#2c1d12" stroke-width="1.4" />
              <g filter="url(#tavGlow)">
                <path class="ms-flame-outer" d="M16 4 C22 12 23 19 16 23 C9 19 10 12 16 4 Z" fill="#f5821f" />
                <path class="ms-flame-core" d="M16 10 C19 15 19.5 19 16 22 C12.5 19 13 15 16 10 Z" fill="#fff7c2" />
              </g>
            </g>

            <!-- Moedinhas douradas no balcão -->
            <g transform="translate(204, 173)">
              <ellipse cx="8" cy="6" rx="6.5" ry="2.6" fill="#d4a656" stroke="#754c14" stroke-width="0.9" />
              <ellipse cx="8" cy="3.5" rx="6.5" ry="2.6" fill="#f7d77d" stroke="#754c14" stroke-width="0.9" />
              <ellipse cx="19" cy="7.5" rx="6" ry="2.4" fill="#f5d284" stroke="#754c14" stroke-width="0.9" />
            </g>
          </g>
        </svg>

        <!-- =============================================================
             CENA 2: TORRE DOS TOMOS ANTIGOS (Coruja fofa & Grimório mágico)
        ============================================================== -->
        <svg v-else-if="curtain.index === 2" class="medieval-scene-svg" viewBox="0 0 320 215" fill="none">
          <defs>
            <clipPath id="clipGrim"><rect x="6" y="6" width="308" height="203" rx="18" /></clipPath>
            <filter id="arcGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4.5" result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <filter id="grimShadow" x="-35%" y="-35%" width="170%" height="170%">
              <feDropShadow dx="0" dy="4" stdDeviation="3" flood-color="#06040d" flood-opacity="0.72" />
            </filter>
            <linearGradient id="towerBg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#110d20" />
              <stop offset="100%" stop-color="#1e1530" />
            </linearGradient>
            <linearGradient id="windowSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#0b1029" />
              <stop offset="100%" stop-color="#221f4d" />
            </linearGradient>
            <radialGradient id="grimAura" cx="50%" cy="55%" r="50%">
              <stop offset="0%" stop-color="#c084fc" stop-opacity="0.58" />
              <stop offset="55%" stop-color="#38bdf8" stop-opacity="0.22" />
              <stop offset="100%" stop-color="#38bdf8" stop-opacity="0" />
            </radialGradient>
            <linearGradient id="owlBody" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#a87c5a" />
              <stop offset="65%" stop-color="#6e4d37" />
              <stop offset="100%" stop-color="#452f20" />
            </linearGradient>
            <linearGradient id="bookCover" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#7c3aed" />
              <stop offset="60%" stop-color="#4c1d95" />
              <stop offset="100%" stop-color="#2e1065" />
            </linearGradient>
            <linearGradient id="deskWood" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#5e3e2c" />
              <stop offset="100%" stop-color="#261710" />
            </linearGradient>
          </defs>

          <g clip-path="url(#clipGrim)">
            <rect x="6" y="6" width="308" height="203" fill="url(#towerBg)" />

            <!-- Estantes de livros sombreadas nas laterais -->
            <g opacity="0.55">
              <rect x="12" y="24" width="66" height="140" fill="#181024" stroke="#2d2042" stroke-width="1.2" />
              <rect x="18" y="42" width="11" height="32" rx="1.5" fill="#6b2b3e" />
              <rect x="31" y="46" width="9" height="28" rx="1.5" fill="#2d5a4c" />
              <rect x="42" y="38" width="12" height="36" rx="1.5" fill="#4f3b78" />
              <rect x="56" y="45" width="10" height="29" rx="1.5" fill="#825b2d" />
              <rect x="14" y="74" width="62" height="5" fill="#322347" />
              <rect x="242" y="24" width="66" height="140" fill="#181024" stroke="#2d2042" stroke-width="1.2" />
              <rect x="248" y="44" width="11" height="30" rx="1.5" fill="#4a3875" />
              <rect x="261" y="38" width="12" height="36" rx="1.5" fill="#7c3535" />
              <rect x="275" y="46" width="10" height="28" rx="1.5" fill="#2d5a4c" />
              <rect x="244" y="74" width="62" height="5" fill="#322347" />
            </g>

            <!-- Janela gótica em arco com céu estrelado -->
            <path d="M108 164 V66 Q160 16 212 66 V164 Z" fill="url(#windowSky)" stroke="#3e3559" stroke-width="5" />
            <g fill="#f8ecc4">
              <circle class="ms-star s1" cx="136" cy="54" r="1.5" />
              <circle class="ms-star s2" cx="182" cy="46" r="1.7" />
              <circle class="ms-star s3" cx="152" cy="36" r="1.3" />
              <path class="ms-moon" d="M180 62a9 9 0 1 0 8 13 7 7 0 1 1-8-13z" fill="#fef0bd" />
            </g>

            <!-- Mesa do mago -->
            <rect x="6" y="164" width="308" height="45" fill="url(#deskWood)" />
            <line x1="6" y1="164" x2="314" y2="164" stroke="#8c6248" stroke-width="1.8" />

            <!-- Brilho arcano + círculo rúnico girando atrás do grimório -->
            <ellipse class="ms-fire-halo" cx="160" cy="116" rx="88" ry="52" fill="url(#grimAura)" />
            <circle class="ms-arcane-circle" cx="160" cy="112" r="46" stroke="#c4b5fd" stroke-width="1.2" stroke-dasharray="5 5" opacity="0.55" />

            <!-- Sombra mágica na mesa embaixo do grimório -->
            <ellipse class="ms-book-shadow" cx="160" cy="174" rx="44" ry="7.5" fill="#130921" opacity="0.72" />

            <!-- Grimório aberto levitando com múltiplas páginas e fita -->
            <g transform="translate(106, 98)" filter="url(#grimShadow)">
              <g class="ms-book-float">
                <!-- Feixe de luz arcana saindo das páginas -->
                <polygon points="54,28 24,-22 84,-22" fill="url(#grimAura)" opacity="0.65" />
                <!-- Capa roxa sombreada com borda dourada -->
                <path d="M54 48 Q27 38 2 45 L7 15 Q32 8 54 20 Q76 8 101 15 L106 45 Q81 38 54 48 Z" fill="url(#bookCover)" stroke="#f5d284" stroke-width="1.8" />
                <!-- Camada inferior de páginas (espessura) -->
                <path d="M54 44 Q29 34 6 41 L10 17 Q33 10 54 21 Q75 10 98 17 L102 41 Q79 34 54 44 Z" fill="#d9c6a3" />
                <!-- Páginas superiores iluminadas -->
                <path d="M54 40 Q31 30 9 36 L13 15 Q35 9 54 20 Q73 9 95 15 L99 36 Q77 30 54 40 Z" fill="#fbf2dc" />
                <!-- Vinco central e linhas de runas desenhadas -->
                <line x1="54" y1="20" x2="54" y2="42" stroke="#9e8260" stroke-width="1.3" />
                <path d="M22 21 L44 24 M20 27 L45 30 M24 33 L43 35" stroke="#a78bfa" stroke-width="1.3" stroke-linecap="round" opacity="0.8" />
                <path d="M64 24 L86 21 M63 30 L88 27 M65 35 L84 33" stroke="#38bdf8" stroke-width="1.3" stroke-linecap="round" opacity="0.8" />
                <!-- Fita marca-página carmesim -->
                <path d="M54 41 Q58 51 54 57 L50 53 Z" fill="#dc2626" />
              </g>
            </g>

            <!-- Runas brilhantes flutuando -->
            <g font-family="serif" filter="url(#arcGlow)">
              <text class="ms-rune r1" x="132" y="98" fill="#e9d5ff" font-size="14">✦</text>
              <text class="ms-rune r2" x="158" y="88" fill="#7dd3fc" font-size="13">❖</text>
              <text class="ms-rune r3" x="182" y="100" fill="#fde68a" font-size="13">✧</text>
              <text class="ms-rune r4" x="146" y="76" fill="#c4b5fd" font-size="11">✦</text>
            </g>

            <!-- Corujinha super fofa e detalhada no poleiro (esquerda) -->
            <g transform="translate(26, 94)" filter="url(#grimShadow)">
              <!-- Poleiro fixo apoiado na mesa -->
              <ellipse cx="34" cy="80" rx="22" ry="5" fill="#0d0814" opacity="0.6" />
              <line x1="34" y1="62" x2="34" y2="79" stroke="#5b3a24" stroke-width="5" stroke-linecap="round" />
              <line x1="8" y1="64" x2="60" y2="64" stroke="#7c5234" stroke-width="5" stroke-linecap="round" />
              <!-- Corujinha mexendo suavemente no poleiro -->
              <g class="ms-owl-bob">
                <!-- Orelhinhas tufadas -->
                <path d="M18 17 L13 7 L25 14 Z" fill="#6e4d37" />
                <path d="M50 17 L55 7 L43 14 Z" fill="#6e4d37" />
                <!-- Corpinho e asinhas -->
                <ellipse cx="34" cy="40" rx="21" ry="25" fill="url(#owlBody)" stroke="#d4a656" stroke-width="1.1" />
                <path d="M14 34 Q8 47 18 57" fill="#523726" stroke="#3b2619" stroke-width="1" />
                <path d="M54 34 Q60 47 50 57" fill="#523726" stroke="#3b2619" stroke-width="1" />
                <!-- Barriguinha creme com risquinhos de penas -->
                <ellipse cx="34" cy="46" rx="13.5" ry="15" fill="#f2e1c4" />
                <path d="M27 42 Q29 45 31 42 M37 42 Q39 45 41 42 M32 49 Q34 52 36 49 M26 53 Q28 56 30 53 M38 53 Q40 56 42 53" stroke="#b38d68" stroke-width="1.2" stroke-linecap="round" />
                <!-- Patinhas no poleiro -->
                <path d="M26 62 L24 66 M29 62 L29 66 M39 62 L39 66 M42 62 L44 66" stroke="#e8a43c" stroke-width="2" stroke-linecap="round" />
                <!-- Olhões brilhantes que piscam -->
                <g class="ms-owl-eyes">
                  <circle cx="26" cy="29" r="7.2" fill="#fff7dc" stroke="#523726" stroke-width="1.2" />
                  <circle cx="42" cy="29" r="7.2" fill="#fff7dc" stroke="#523726" stroke-width="1.2" />
                  <circle cx="26.5" cy="29" r="4.2" fill="#1e132b" />
                  <circle cx="42.5" cy="29" r="4.2" fill="#1e132b" />
                  <circle cx="28" cy="27.2" r="1.6" fill="#ffffff" />
                  <circle cx="44" cy="27.2" r="1.6" fill="#ffffff" />
                  <circle cx="25" cy="31" r="0.8" fill="#fde68a" />
                  <circle cx="41" cy="31" r="0.8" fill="#fde68a" />
                </g>
                <!-- Biquinho fofo -->
                <polygon points="34,32 30.5,38 37.5,38" fill="#f5a623" stroke="#9e600c" stroke-width="0.9" />
              </g>
            </g>

            <!-- Poções brilhantes com reflexo de vidro + pena (direita) -->
            <g transform="translate(230, 118)" filter="url(#grimShadow)">
              <ellipse cx="28" cy="57" rx="30" ry="6" fill="#0d0814" opacity="0.62" />
              <!-- Frasco violeta maior -->
              <rect x="13" y="13" width="10" height="8" rx="1.5" fill="#c4b5fd" opacity="0.35" stroke="#ddd6fe" stroke-width="1.2" />
              <rect x="14.5" y="9" width="7" height="5" rx="1.5" fill="#9c6c40" />
              <circle cx="18" cy="38" r="17" fill="#251542" stroke="#d8b4fe" stroke-width="1.5" />
              <path d="M3 39 A15 15 0 1 0 33 39 Q25 43 18 39 Q11 35 3 39 Z" fill="#9333ea" opacity="0.9" />
              <path d="M9 28 Q6 36 10 44" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity="0.55" />
              <circle class="ms-foam f1" cx="15" cy="34" r="2.2" fill="#f3e8ff" />
              <circle class="ms-foam f2" cx="23" cy="37" r="1.6" fill="#e9d5ff" />
              <!-- Frasco ciano menor -->
              <rect x="44" y="25" width="7" height="6" rx="1" fill="#bae6fd" opacity="0.4" stroke="#bae6fd" stroke-width="1" />
              <rect x="45" y="22" width="5" height="4" rx="1" fill="#9c6c40" />
              <circle cx="47.5" cy="43" r="11.5" fill="#0c2a3a" stroke="#7dd3fc" stroke-width="1.3" />
              <path d="M37.5 44 A10 10 0 1 0 57.5 44 Z" fill="#06b6d4" opacity="0.88" />
              <path d="M41.5 37 Q40 42 42.5 47" stroke="#ffffff" stroke-width="1.7" stroke-linecap="round" opacity="0.55" />
            </g>
          </g>
        </svg>

        <!-- =============================================================
             CENA 3: CÂMARA DOS TESOUROS (Baú Mímico fofo & d20 3D)
        ============================================================== -->
        <svg v-else class="medieval-scene-svg" viewBox="0 0 320 215" fill="none">
          <defs>
            <clipPath id="clipMimic"><rect x="6" y="6" width="308" height="203" rx="18" /></clipPath>
            <filter id="goldGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <filter id="mimicShadow" x="-35%" y="-35%" width="170%" height="170%">
              <feDropShadow dx="0" dy="5" stdDeviation="3.5" flood-color="#060403" flood-opacity="0.75" />
            </filter>
            <linearGradient id="dungeonBg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#171316" />
              <stop offset="68%" stop-color="#241c1b" />
              <stop offset="100%" stop-color="#120e0d" />
            </linearGradient>
            <radialGradient id="treasureGlow" cx="50%" cy="55%" r="52%">
              <stop offset="0%" stop-color="#fde047" stop-opacity="0.52" />
              <stop offset="50%" stop-color="#d97706" stop-opacity="0.2" />
              <stop offset="100%" stop-color="#d97706" stop-opacity="0" />
            </radialGradient>
            <linearGradient id="chestWood" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#9e5e2e" />
              <stop offset="55%" stop-color="#6e3d1c" />
              <stop offset="100%" stop-color="#42220e" />
            </linearGradient>
            <linearGradient id="chestGold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#fef08a" />
              <stop offset="45%" stop-color="#d4a656" />
              <stop offset="100%" stop-color="#855817" />
            </linearGradient>
          </defs>

          <g clip-path="url(#clipMimic)">
            <rect x="6" y="6" width="308" height="203" fill="url(#dungeonBg)" />

            <!-- Blocos de pedra sutis na parede da masmorra -->
            <g stroke="#342a28" stroke-width="1.2" opacity="0.55">
              <rect x="14" y="18" width="54" height="26" rx="3" fill="#1e1819" />
              <rect x="74" y="18" width="64" height="26" rx="3" fill="#211a1b" />
              <rect x="196" y="18" width="52" height="26" rx="3" fill="#1e1819" />
              <rect x="254" y="18" width="52" height="26" rx="3" fill="#211a1b" />
              <rect x="22" y="50" width="48" height="24" rx="3" fill="#211a1b" />
              <rect x="246" y="50" width="58" height="24" rx="3" fill="#1e1819" />
            </g>

            <!-- Velinha acesa no fundo esquerdo -->
            <g transform="translate(36, 94)" opacity="0.88">
              <rect x="4" y="18" width="10" height="26" rx="2" fill="#f3e5c7" />
              <g filter="url(#goldGlow)">
                <path class="ms-flame-mid" d="M9 4 C13 10 13.5 15 9 17.5 C4.5 15 5 10 9 4 Z" fill="#ffad26" />
              </g>
            </g>

            <!-- Piso de pedra + aura dourada -->
            <ellipse cx="160" cy="186" rx="164" ry="38" fill="#1a1514" />
            <ellipse class="ms-fire-halo" cx="160" cy="136" rx="108" ry="58" fill="url(#treasureGlow)" />

            <!-- d20 3D facetado flutuando acima do baú -->
            <g transform="translate(136, 22)" filter="url(#mimicShadow)">
              <g class="ms-d20-hover">
                <circle cx="24" cy="27" r="30" fill="url(#treasureGlow)" />
                <polygon points="24,0 48,13.5 48,40.5 24,54 0,40.5 0,13.5" fill="#991b1b" stroke="#fde68a" stroke-width="2" />
                <!-- Facetas sombreadas 3D -->
                <polygon points="24,0 48,13.5 24,14" fill="#ef4444" opacity="0.85" />
                <polygon points="24,0 0,13.5 24,14" fill="#dc2626" opacity="0.7" />
                <polygon points="0,13.5 24,14 8,37" fill="#b91c1c" opacity="0.75" />
                <polygon points="48,13.5 24,14 40,37" fill="#7f1d1d" opacity="0.85" />
                <polygon points="8,37 40,37 24,54" fill="#5c1111" opacity="0.9" />
                <!-- Triângulo central iluminado -->
                <polygon points="24,14 40,37 8,37" fill="#dc2626" stroke="#fde68a" stroke-width="1.1" />
                <text x="24" y="31.5" text-anchor="middle" fill="#fff7d6" font-size="13" font-weight="800" font-family="serif">20</text>
              </g>
            </g>

            <!-- Sombra projetada do Baú Mímico -->
            <ellipse cx="160" cy="178" rx="76" ry="12" fill="#070505" opacity="0.76" />

            <!-- Montinhos de moedas & gemas atrás/laterais -->
            <g>
              <ellipse cx="88" cy="173" rx="12" ry="4.5" fill="#d97706" />
              <ellipse cx="96" cy="175" rx="9" ry="3.5" fill="#facc15" />
              <polygon points="82,171 88,164 94,171 88,175" fill="#ef4444" stroke="#fecaca" stroke-width="0.8" />
              <ellipse cx="232" cy="173" rx="14" ry="5" fill="#d97706" />
              <ellipse cx="222" cy="176" rx="10" ry="3.8" fill="#fde047" />
              <polygon points="234,171 240,164 246,171 240,175" fill="#38bdf8" stroke="#e0f2fe" stroke-width="0.8" />
            </g>

            <!-- BAÚ MÍMICO FOFO E DETALHADO -->
            <g transform="translate(102, 98)" filter="url(#mimicShadow)">
              <!-- Base de madeira com faixas douradas -->
              <rect x="6" y="32" width="104" height="46" rx="7" fill="url(#chestWood)" stroke="#2b160a" stroke-width="1.5" />
              <line x1="8" y1="47" x2="108" y2="47" stroke="#361c0c" stroke-width="1.2" opacity="0.65" />
              <line x1="8" y1="62" x2="108" y2="62" stroke="#361c0c" stroke-width="1.2" opacity="0.65" />
              <!-- Faixas verticais de ouro + rebites -->
              <rect x="16" y="32" width="11" height="46" fill="url(#chestGold)" stroke="#5c3b10" stroke-width="0.9" />
              <rect x="89" y="32" width="11" height="46" fill="url(#chestGold)" stroke="#5c3b10" stroke-width="0.9" />
              <circle cx="21.5" cy="40" r="1.7" fill="#fff7cc" />
              <circle cx="21.5" cy="70" r="1.7" fill="#fff7cc" />
              <circle cx="94.5" cy="40" r="1.7" fill="#fff7cc" />
              <circle cx="94.5" cy="70" r="1.7" fill="#fff7cc" />

              <!-- Boca escura entreaberta com olhinhos curiosos + dentinhos fofos + língua -->
              <rect x="10" y="21" width="96" height="17" rx="4" fill="#12090a" />
              <!-- Dentinhos fofos sutis -->
              <polygon points="18,37 22,31 26,37" fill="#f7eedc" opacity="0.9" />
              <polygon points="90,37 94,31 98,37" fill="#f7eedc" opacity="0.9" />
              <!-- Língua rosada fofa aparecendo discretamente -->
              <path d="M51 37 Q58 43 65 37 Z" fill="#f472b6" />
              <!-- Olhões dourados curiosos que piscam -->
              <g class="ms-owl-eyes" filter="url(#goldGlow)">
                <ellipse cx="42" cy="29" rx="6.2" ry="5.4" fill="#fde047" />
                <ellipse cx="74" cy="29" rx="6.2" ry="5.4" fill="#fde047" />
                <circle cx="43.5" cy="29" r="2.8" fill="#1a0d08" />
                <circle cx="75.5" cy="29" r="2.8" fill="#1a0d08" />
                <circle cx="44.8" cy="27.5" r="1.2" fill="#ffffff" />
                <circle cx="76.8" cy="27.5" r="1.2" fill="#ffffff" />
              </g>

              <!-- Tampa arqueada abrindo e fechando devagarinho -->
              <g class="ms-chest-lid">
                <path d="M4 27 C4 4 112 4 112 27 Z" fill="url(#chestWood)" stroke="#2b160a" stroke-width="1.5" />
                <path d="M16 27 C16 9 27 9 27 27 Z" fill="url(#chestGold)" stroke="#5c3b10" stroke-width="0.9" />
                <path d="M89 27 C89 9 100 9 100 27 Z" fill="url(#chestGold)" stroke="#5c3b10" stroke-width="0.9" />
                <rect x="4" y="23" width="108" height="5.5" rx="2" fill="url(#chestGold)" stroke="#5c3b10" stroke-width="0.9" />
                <!-- Fechadura dourada -->
                <rect x="50" y="21" width="16" height="14" rx="3.5" fill="url(#chestGold)" stroke="#5c3b10" stroke-width="1.1" />
                <circle cx="58" cy="27.5" r="2" fill="#2b160a" />
                <rect x="57" y="28.5" width="2" height="3.5" rx="0.8" fill="#2b160a" />
              </g>
            </g>

            <!-- Moedinhas na frente + cintilações douradas -->
            <g>
              <ellipse cx="144" cy="182" rx="7" ry="2.6" fill="#fde047" stroke="#92400e" stroke-width="0.8" />
              <ellipse cx="158" cy="184" rx="6.5" ry="2.4" fill="#f59e0b" stroke="#92400e" stroke-width="0.8" />
              <ellipse cx="172" cy="181" rx="7" ry="2.6" fill="#fef08a" stroke="#92400e" stroke-width="0.8" />
              <polygon points="184,182 189,176 194,182 189,186" fill="#ef4444" stroke="#fecaca" stroke-width="0.7" />
            </g>
            <g fill="#fffbeb" filter="url(#goldGlow)">
              <text class="ms-star s1" x="92" y="164" font-size="11">✦</text>
              <text class="ms-star s2" x="228" y="163" font-size="12">✦</text>
              <text class="ms-star s3" x="122" y="42" font-size="10">✧</text>
              <text class="ms-star s4" x="192" y="46" font-size="11">✦</text>
            </g>
          </g>
        </svg>
      </div>

        <h2 class="curtain-title">{{ curtain.title }}</h2>
        <p class="curtain-message">{{ curtain.message }}</p>
        <span class="curtain-rest-tag">{{ curtain.tag }}</span>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { computed } from 'vue';
import { useTabletopStore } from '../stores/tabletop.js';

const store = useTabletopStore();
const curtain = computed(() => store.currentCurtain);

const ambientMotes = Array.from({ length: 14 }, (_, i) => {
  const size = 2.5 + (i % 3.5);
  const drift = (i % 2 === 0 ? 1 : -1) * (14 + (i % 5) * 8);
  return {
    id: i,
    style: {
      left: `${(i * 19 + 5) % 94}%`,
      width: `${size}px`,
      height: `${size}px`,
      '--dur': `${9 + (i % 6) * 2.1}s`,
      '--delay': `${-((i * 1.4) % 11)}s`,
      '--drift': `${drift}px`
    }
  };
});
</script>
