/** Original 2D hunter portraits, drawn in code so they stay sharp at any size. */

type Look = {
  skin: string;
  skinShade: string;
  hair: string;
  hairShade: string;
  hairLight: string;
  eyes: string;
  /** Behind the head. */
  hairBack: string;
  /** Over the forehead. */
  hairFront: string;
  /** Lighter strands. */
  strands: string;
  outfit: string;
  extras?: string;
  soft?: boolean;
};

export type Avatar = { id: string; name: string; line: string; color: string; xml: string };

function portrait(color: string, look: Look) {
  const { skin, skinShade, hair, hairShade, hairLight, eyes, soft } = look;
  const eye = (flip: boolean) => `
    <g ${flip ? 'transform="translate(200 0) scale(-1 1)"' : ''}>
      <path d="${soft ? 'M73 101 Q82 89 94 100 Q92 110 83 110.5 Q75 109 73 101Z' : 'M72 98 Q82 92 94 102 Q91 108 83 108 Q75 106 72 98Z'}" fill="#F7FBFF"/>
      <ellipse cx="84.5" cy="${soft ? 102 : 101.5}" rx="${soft ? 5.6 : 4.8}" ry="${soft ? 7 : 6}" fill="${eyes}"/>
      <ellipse cx="84.5" cy="${soft ? 102.5 : 102}" rx="2.3" ry="3.4" fill="#0A0F1A"/>
      <circle cx="86.4" cy="99" r="1.7" fill="#FFFFFF"/>
      <path d="${soft ? 'M71 101 Q81 87 95 100.5 Q83 92.5 71 101Z' : 'M69 96 Q82 89 95.5 102.5 Q83 94.5 69 96Z'}" fill="#10141F" stroke="#10141F" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="${soft ? 'M72 88 Q82 82 93 87' : 'M69 85 L94 92'}" stroke="${hairShade}" stroke-width="${soft ? 2.2 : 3.2}" stroke-linecap="round" fill="none"/>
    </g>`;

  return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="bg" cx="50%" cy="42%" r="62%">
        <stop offset="0" stop-color="${color}" stop-opacity="0.55"/>
        <stop offset="1" stop-color="#070C15" stop-opacity="1"/>
      </radialGradient>
    </defs>
    <rect width="200" height="200" fill="#070C15"/>
    <rect width="200" height="200" fill="url(#bg)"/>
    <path d="${look.hairBack}" fill="${hairShade}"/>
    <path d="M86 128 L86 160 Q100 172 114 160 L114 128Z" fill="${skinShade}"/>
    ${look.outfit}
    <path d="M62 96 Q56 94 57 104 Q59 114 66 115Z" fill="${skinShade}"/>
    <path d="M138 96 Q144 94 143 104 Q141 114 134 115Z" fill="${skinShade}"/>
    <path d="M63 72 Q61 104 67 119 Q76 137 ${soft ? '96 147 Q100 149 104 147' : '94 149 L106 149'} Q124 137 133 119 Q139 104 137 72 Q132 44 100 44 Q68 44 63 72Z" fill="${skin}"/>
    <path d="M63 78 Q80 92 100 84 Q120 92 137 78 L137 68 Q130 44 100 44 Q70 44 63 68Z" fill="${skinShade}"/>
    ${eye(false)}${eye(true)}
    <path d="M100 109 L97.5 119 L101 120" stroke="${skinShade}" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${soft ? 'M93 130 Q100 135 107 130' : 'M92 131 Q101 132 109 129'}" stroke="#7A3B3B" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path d="${look.hairFront}" fill="${hair}"/>
    <path d="${look.strands}" stroke="${hairLight}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    ${look.extras ?? ''}
  </svg>`;
}

const fair = { skin: '#F6D3BC', skinShade: '#DBA68D' };
const tan = { skin: '#D9A07A', skinShade: '#B57A58' };
const deep = { skin: '#9A6548', skinShade: '#774A33' };

export const avatars: Avatar[] = [
  {
    id: 'assassin',
    name: 'Shadow Assassin',
    line: 'Fast, silent and always alone.',
    color: '#7C5CFC',
    xml: portrait('#7C5CFC', {
      ...fair,
      hair: '#1A1D2E',
      hairShade: '#0D0F1A',
      hairLight: '#4A4F78',
      eyes: '#8F6BFF',
      hairBack: 'M54 98 L46 70 L56 74 L52 48 L66 54 L70 30 L86 38 L100 22 L112 36 L130 28 L134 50 L149 48 L145 72 L155 72 L146 100Z',
      hairFront:
        'M58 94 L50 66 L60 68 L58 46 L72 50 L78 32 L92 40 L106 27 L116 40 L132 36 L134 54 L146 56 L141 72 L149 76 L141 95 L134 76 L128 92 L119 72 L110 98 L101 74 L90 94 L83 72 L72 92 L67 76Z',
      strands: 'M84 48 L79 66 M102 42 L101 62 M120 50 L122 66',
      outfit: `
        <path d="M20 200 Q26 164 66 154 L84 146 L100 168 L116 146 L134 154 Q174 164 180 200Z" fill="#141726"/>
        <path d="M84 146 L70 132 L62 156 L92 200 L100 172Z" fill="#242945"/>
        <path d="M116 146 L130 132 L138 156 L108 200 L100 172Z" fill="#1C2038"/>
        <path d="M70 132 L62 156 L92 200 M130 132 L138 156 L108 200" stroke="#7C5CFC" stroke-width="2" fill="none"/>`,
    }),
  },
  {
    id: 'knight',
    name: 'Iron Knight',
    line: 'Takes the hit so nobody else has to.',
    color: '#FF6262',
    xml: portrait('#C2283B', {
      ...tan,
      hair: '#8E1F2B',
      hairShade: '#571019',
      hairLight: '#D6505C',
      eyes: '#E8A33A',
      hairBack: 'M56 104 Q48 62 66 44 Q84 26 110 30 Q144 34 147 68 Q149 88 143 104Z',
      hairFront:
        'M59 96 Q52 60 72 42 Q92 26 118 34 Q146 42 142 94 L136 76 Q128 60 112 56 Q92 72 72 70 Q64 78 59 96Z',
      strands: 'M78 52 Q92 42 110 44 M74 62 Q88 58 100 50',
      outfit: `
        <path d="M14 200 Q18 162 60 154 L82 150 Q100 166 118 150 L140 154 Q182 162 186 200Z" fill="#59657A"/>
        <path d="M76 136 Q100 158 124 136 L128 160 Q100 180 72 160Z" fill="#8795AD"/>
        <path d="M14 200 Q14 158 58 152 Q66 176 54 200Z" fill="#7B899F"/>
        <path d="M186 200 Q186 158 142 152 Q134 176 146 200Z" fill="#6A778D"/>
        <path d="M22 180 Q34 164 58 164 M178 180 Q166 164 142 164" stroke="#C8D3E4" stroke-width="2.5" fill="none"/>
        <path d="M100 172 L108 184 L100 198 L92 184Z" fill="#FF6262"/>`,
      extras: '<path d="M117 106 L125 124" stroke="#8A4A3A" stroke-width="2.4" stroke-linecap="round"/>',
    }),
  },
  {
    id: 'mage',
    name: 'Flame Mage',
    line: 'Small spark. Very large fire.',
    color: '#FFB84D',
    xml: portrait('#E8762E', {
      ...fair,
      soft: true,
      hair: '#E8762E',
      hairShade: '#A8461A',
      hairLight: '#FFC07A',
      eyes: '#D9482B',
      hairBack:
        'M58 80 Q50 34 100 32 Q150 34 142 80 Q146 120 160 158 Q146 164 132 156 L68 156 Q54 164 40 158 Q54 120 58 80Z',
      hairFront:
        'M59 108 Q50 42 100 34 Q150 42 141 108 Q136 92 134 78 Q124 84 116 66 Q110 84 98 88 Q100 78 97 70 Q86 88 68 86 Q64 94 59 108Z',
      strands: 'M80 48 Q74 58 72 72 M102 44 Q104 54 102 64 M122 50 Q130 60 131 70 M52 128 Q50 142 47 150 M148 128 Q150 142 153 150',
      outfit: `
        <path d="M24 200 Q30 166 68 156 L86 150 Q100 164 114 150 L132 156 Q170 166 176 200Z" fill="#3A1420"/>
        <path d="M68 156 L86 150 L100 188 L94 200 L62 200Z" fill="#5A1E2C"/>
        <path d="M132 156 L114 150 L100 188 L106 200 L138 200Z" fill="#4A1825"/>
        <path d="M86 150 L100 188 L114 150" stroke="#FFB84D" stroke-width="2.5" fill="none"/>
        <circle cx="100" cy="186" r="6" fill="#FFB84D"/><circle cx="100" cy="186" r="3" fill="#FFF1D0"/>`,
      extras: '<path d="M134 74 L141 62 L144 76 L150 84 L140 86Z" fill="#FFB84D"/>',
    }),
  },
  {
    id: 'blade',
    name: 'Blade Dancer',
    line: 'You see the bow after the cut.',
    color: '#4CC9FF',
    xml: portrait('#4CC9FF', {
      ...fair,
      soft: true,
      hair: '#DDE8F5',
      hairShade: '#8FA6C2',
      hairLight: '#FFFFFF',
      eyes: '#2F9BE0',
      hairBack:
        'M60 78 Q54 34 100 34 Q146 34 140 78 L142 116 Q138 132 128 136 L72 136 Q62 132 58 116Z M126 40 Q168 22 172 66 Q176 112 160 150 Q160 104 146 78Z',
      hairFront:
        'M60 124 Q50 44 100 36 Q150 44 140 124 Q136 104 134 76 Q122 78 112 62 L108 90 L99 66 L90 90 L86 64 Q76 80 66 78 Q66 106 60 124Z',
      strands: 'M84 48 Q78 58 75 70 M100 46 L99 60 M118 50 Q124 58 127 68 M156 58 Q164 84 162 112',
      outfit: `
        <path d="M26 200 Q32 166 70 157 L86 150 Q100 162 114 150 L130 157 Q168 166 174 200Z" fill="#E6EEF8"/>
        <path d="M84 138 Q100 152 116 138 L118 158 Q100 170 82 158Z" fill="#1B4E7A"/>
        <path d="M100 166 L78 200 L122 200Z" fill="#1B4E7A"/>
        <path d="M82 158 Q100 170 118 158 M100 166 L78 200 M100 166 L122 200" stroke="#4CC9FF" stroke-width="2.2" fill="none"/>`,
      extras: '<path d="M124 38 L136 30 L140 44 L130 48Z" fill="#4CC9FF"/>',
    }),
  },
  {
    id: 'healer',
    name: 'Dawn Healer',
    line: 'Nobody falls while they are standing.',
    color: '#37D67A',
    xml: portrait('#2FAE68', {
      ...deep,
      soft: true,
      hair: '#2A1B1A',
      hairShade: '#170E0E',
      hairLight: '#6B4640',
      eyes: '#37B56E',
      hairBack:
        'M52 92 Q38 76 50 60 Q48 40 68 38 Q80 20 100 26 Q120 20 132 38 Q152 40 150 60 Q162 76 148 92 Q156 112 142 124 L58 124 Q44 112 52 92Z',
      hairFront:
        'M59 100 Q50 84 58 70 Q56 50 74 48 Q84 32 100 38 Q116 32 126 48 Q144 50 142 70 Q150 84 141 100 Q138 86 132 78 Q122 80 118 68 Q108 78 100 68 Q92 78 82 68 Q78 80 68 78 Q62 86 59 100Z',
      strands: 'M74 58 Q80 50 88 52 M98 48 Q106 44 112 50 M124 60 Q132 58 134 66',
      outfit: `
        <path d="M24 200 Q30 166 68 156 L84 150 Q100 170 116 150 L132 156 Q170 166 176 200Z" fill="#F1F6F0"/>
        <path d="M84 150 Q100 170 116 150 L124 156 Q100 188 76 156Z" fill="#2FAE68"/>
        <path d="M97 178 h6 v6 h6 v6 h-6 v6 h-6 v-6 h-6 v-6 h6Z" fill="#37D67A"/>
        <path d="M44 200 L56 162 M156 200 L144 162" stroke="#C4D6C8" stroke-width="2.5" fill="none"/>`,
      extras: `<path d="M61 76 Q100 60 139 76" stroke="#FFD777" stroke-width="3" fill="none"/><circle cx="100" cy="68" r="4" fill="#37D67A" stroke="#FFD777" stroke-width="1.5"/>`,
    }),
  },
  {
    id: 'ranger',
    name: 'Storm Ranger',
    line: 'One arrow is usually enough.',
    color: '#35C5F0',
    xml: portrait('#1F8A96', {
      ...deep,
      hair: '#23303A',
      hairShade: '#121A21',
      hairLight: '#5C7A8A',
      eyes: '#35D6D0',
      hairBack: 'M42 150 Q34 60 72 36 Q100 18 128 36 Q166 60 158 150 Q148 164 128 160 L72 160 Q52 164 42 150Z',
      hairFront: 'M64 90 Q62 58 84 52 L80 74 L96 54 L98 80 L112 54 L118 76 L122 54 Q138 62 136 90 L130 72 L122 86 L108 78 L98 92 L88 78 L76 86 L70 74Z',
      strands: 'M90 60 L88 72 M110 60 L112 72',
      outfit: `
        <path d="M22 200 Q28 166 66 156 L84 148 Q100 164 116 148 L134 156 Q172 166 178 200Z" fill="#17434A"/>
        <path d="M40 200 L128 154 L140 160 L66 200Z" fill="#7A5230"/>
        <circle cx="96" cy="178" r="5" fill="#D9B26A"/>`,
      extras: `
        <path fill-rule="evenodd" d="M40 158 Q26 62 70 34 Q100 14 130 34 Q174 62 160 158 Q142 172 118 160 Q140 134 141 96 Q142 48 100 46 Q58 48 59 96 Q60 134 82 160 Q58 172 40 158Z" fill="#1E5C64"/>
        <path d="M82 160 Q60 134 59 96 Q58 48 100 46 Q142 48 141 96 Q140 134 118 160" stroke="#35D6D0" stroke-width="2" fill="none"/>`,
    }),
  },
];

export function getAvatar(id: string) {
  return avatars.find((avatar) => avatar.id === id) ?? avatars[0];
}
