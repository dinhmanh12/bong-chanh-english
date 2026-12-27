/* Tranh minh hoạ SVG vẽ riêng cho trang: chim bồng chanh và bốn khung cảnh theo khối lớp */
const Art = (() => {
  const bird = (cls = '') => `<svg class="bird ${cls}" viewBox="-12 0 244 206" aria-hidden="true"><g class="b-all">
    <path d="M168 134 222 166 210 184 156 160Z" fill="#0a4a78"/><path d="M168 134 222 166 217 174 160 148Z" fill="#1277b5"/>
    <path d="M96 92C78 130 92 180 130 187c38 5 62-30 54-70C178 90 132 76 96 92Z" fill="#ff8a2b"/>
    <path d="M100 150c8 26 18 36 30 37 38 5 62-30 54-70 0 40-44 66-84 33Z" fill="#e2621a"/>
    <path d="M92 104c-6 14-7 28-3 42 10-8 14-26 12-44Z" fill="#ffb469"/>
    <g class="b-wing"><path d="M118 92c32-16 82 6 98 68-26 2-68-4-88-28-10-12-14-26-10-40Z" fill="#1277b5"/>
      <path d="M128 132c20 24 62 30 88 28-3-12-8-22-13-31-26 12-52 14-75 3Z" fill="#0a5588"/>
      <path d="M130 100c24-8 52 6 66 30M128 112c20-4 42 6 54 22" stroke="#4cc3f2" stroke-width="5" fill="none" stroke-linecap="round"/>
      <g fill="#aeeaff"><circle cx="136" cy="94" r="3"/><circle cx="152" cy="94" r="3"/><circle cx="168" cy="101" r="3"/><circle cx="182" cy="112" r="3"/></g></g>
    <path d="M57 80C58 40 100 20 134 40c24 14 24 54 2 70-26 14-74 4-79-30Z" fill="#1c9bdc"/>
    <path d="M58 70c6-32 46-46 76-30 18 11 21 30 16 44-26-26-58-28-92-14Z" fill="#0c6aa8"/>
    <g fill="#8fdcff"><circle cx="82" cy="48" r="2.6"/><circle cx="96" cy="42" r="2.6"/><circle cx="111" cy="42" r="2.6"/><circle cx="125" cy="48" r="2.6"/><circle cx="136" cy="59" r="2.6"/><circle cx="104" cy="52" r="2.2"/><circle cx="120" cy="58" r="2.2"/></g>
    <path d="M76 90c14-8 38-6 44 6-12 12-34 10-44-6Z" fill="#ff8a2b"/>
    <path d="M118 98c12-8 26-2 22 12-10 6-20 0-22-12Z" fill="#fff"/><path d="M61 92c8 18 28 26 48 22-12 14-40 6-48-22Z" fill="#fff"/>
    <path d="M66 70-10 84l74 5Z" fill="#17323f"/><path d="M64 88-4 85l70 13Z" fill="#f2602a"/>
    <g class="b-eye"><circle cx="89" cy="73" r="10" fill="#0b1d26"/><circle cx="85.500" cy="69.500" r="3.400" fill="#fff"/></g>
    <path d="M120 186v12m-7 0h16M146 183v14m-7 0h16" stroke="#d8412a" stroke-width="5" stroke-linecap="round" fill="none"/></g></svg>`;

  const petal = (a, c, s = 1) => `<path transform="rotate(${a}) scale(${s})" d="M0 0C-15-16-12-40 0-54 12-40 15-16 0 0Z" fill="${c}"/>`;
  const lotus = (x, y, k = 1, cls = '') => `<g transform="translate(${x} ${y}) scale(${k})"><g class="${cls}">${[-72, 72].map(a => petal(a, '#e0588c')).join('')}${[-48, 48].map(a => petal(a, '#f27aa7')).join('')}${[-24, 24].map(a => petal(a, '#f99cc0')).join('')}${petal(0, '#ffc6dc', 1.05)}<ellipse cy="-2" rx="24" ry="7" fill="#c93f76"/></g></g>`;
  const pad = (x, y, r, c = '#3f9f5a', d = '#2c7d46') => `<g transform="translate(${x} ${y})"><ellipse cy="${r * .07}" rx="${r}" ry="${r * .34}" fill="#0b4f4c" opacity=".35"/><path d="M0 0 ${r * .92} ${-r * .13}A${r} ${r * .32} 0 1 0 ${r * .96} ${r * .1}Z" fill="${c}"/><path d="M0 0 ${-r * .8} ${-r * .1}M0 0 ${-r * .4} ${r * .26}M0 0 ${-r * .2} ${-r * .28}M0 0 ${r * .35} ${r * .27}" stroke="${d}" stroke-width="${Math.max(1.5, r * .025)}" fill="none"/></g>`;
  const reed = (x, y, h, l = 1) => `<g transform="translate(${x} ${y}) scale(${l} 1)"><path d="M0 0C4 ${-h * .5} 2 ${-h * .8} 10 ${-h}" stroke="#2f7a45" stroke-width="6" fill="none"/><path d="M7 ${-h + 42}q-1-40 4-52 8 10 5 50Z" fill="#8a4b20"/><path d="M0 0C-24 ${-h * .4}-34 ${-h * .6}-52 ${-h * .72}-28 ${-h * .62}-8 ${-h * .3} 6 0Z" fill="#4c9f4f"/><path d="M4 0C22 ${-h * .36} 40 ${-h * .5} 64 ${-h * .56} 38 ${-h * .42} 20 ${-h * .2} 12 0Z" fill="#3a8a48"/></g>`;
  const cloud = (x, y, k, c = '#fff', cls = '') => `<g transform="translate(${x} ${y}) scale(${k})"><path class="${cls}" d="M0 40C-26 40-28 8 0 8 4-18 46-22 56 0 78-12 104 6 96 24 116 26 114 40 98 40Z" fill="${c}"/></g>`;
  const karst = (d, c) => `<path d="${d}" fill="${c}"/>`;
  const waves = (y0, n, c, w = 1440) => Array.from({ length: n }, (_, i) => { const y = y0 + i * 34, x = (i * 397) % (w - 260), l = 90 + (i * 53) % 130; return `<path class="wv" style="animation-delay:${-i * .7}s" d="M${x} ${y}q${l / 4}-8 ${l / 2} 0t${l / 2} 0" stroke="${c}" stroke-width="5" stroke-linecap="round" fill="none"/>`; }).join('');

  const hero = () => `<svg class="hero-svg" viewBox="0 0 1440 800" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
    <defs><linearGradient id="hs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5cc4ea"/><stop offset="1" stop-color="#fdf0cf"/></linearGradient>
    <linearGradient id="hw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fdcd3"/><stop offset=".35" stop-color="#2fa9a6"/><stop offset="1" stop-color="#0a5d66"/></linearGradient></defs>
    <rect width="1440" height="800" fill="url(#hs)"/>
    <circle cx="905" cy="300" r="92" fill="#fff6d8" opacity=".55"/><circle cx="905" cy="300" r="62" fill="#fffbea"/>
    <g class="px" data-d="6">${cloud(760, 60, .9, '#f3fbff', 'drift slow')}${cloud(1180, 130, 1, '#fff', 'drift')}</g>
    <g class="px" data-d="10">${karst('M0 470V400c40-10 50-70 90-74s50 40 84 52 34-92 84-98 58 74 92 92 40-30 74-34 44 46 82 58 50-78 98-80 56 66 96 84 40-46 78-48 46 50 88 62 44-104 100-108 64 88 108 104 36-36 70-38 46 52 86 58 40-68 82-70 54 60 98 72v70Z', '#9fd5dd')}</g>
    <g class="px" data-d="18">${karst('M0 490V430c60-6 60-96 116-100s62 82 118 96c56 10 60-34 104-34s50 46 110 48c90 6 170 0 250 0 60 0 60-60 110-64s62 58 116 62c50 2 54-128 122-132s72 112 128 122 70-52 126-56 80 40 140 46v72Z', '#5fb0ae')}${karst('M1048 372c20-90 60-76 78-76-30 20-40 60-40 130Z', '#7cc4bd')}</g>
    <rect y="470" width="1440" height="330" fill="url(#hw)"/>
    <path d="M820 470h170l60 330H700Z" fill="#fff6d8" opacity=".2"/>
    ${waves(505, 8, 'rgba(255,255,255,.35)')}
    <g class="px" data-d="26">${pad(120, 560, 70, '#5db56a')}${pad(300, 540, 48, '#6cc177')}${pad(700, 545, 54, '#5db56a')}${pad(840, 575, 74, '#4aa75e')}${lotus(710, 540, .62, 'sway')}${lotus(286, 536, .5, 'sway')}
      ${pad(1010, 550, 46, '#6cc177')}</g>
    <g class="px" data-d="40">${pad(80, 720, 150)}${pad(420, 690, 120, '#4aa75e')}${pad(650, 760, 150)}${lotus(440, 684, 1.25, 'sway')}${pad(1000, 700, 110, '#4aa75e')}${lotus(985, 694, .95, 'sway')}${pad(1330, 760, 170)}</g>
    ${reed(1400, 810, 330, -1)}${reed(1340, 820, 260)}${reed(24, 820, 220)}
  </svg>`;

  const s6 = () => `<rect width="800" height="500" fill="#bfeaf0"/><circle cx="600" cy="120" r="46" fill="#fff7dc"/>${cloud(90, 60, .9, '#fff', 'drift')}
    ${karst('M0 270v-60c40-4 46-70 88-72s48 56 90 64 50-60 96-62 54 58 100 66 60-90 108-92 56 80 104 88 52-40 90-42 60 44 124 48v62Z', '#58afae')}
    <rect y="262" width="800" height="240" fill="#1f9a8e"/><path d="M0 262h800v40q-200 30-400 8T0 306Z" fill="#6fd0c1"/>${waves(330, 4, 'rgba(255,255,255,.3)', 800)}
    ${pad(150, 330, 60, '#63bb6c')}${pad(660, 340, 74, '#63bb6c')}${pad(360, 400, 110, '#46a75c')}${pad(90, 460, 120)}${pad(690, 465, 130)}${lotus(360, 396, 1.35, 'sway')}${lotus(655, 336, .8, 'sway')}${lotus(120, 452, 1, 'sway')}${reed(780, 510, 230, -1)}`;
  const boat = (x, y, k, s) => `<g transform="translate(${x} ${y}) scale(${k})"><g class="bobx"><path d="M-6-8V-150C60-110 76-60 70-14Z" fill="${s}"/><path d="M-14-10V-130C-60-90-66-50-62-14Z" fill="#fff"/><path d="M-90 0H96C84 34 60 40 40 40H-46C-70 40-84 20-90 0Z" fill="#8a3f22"/><path d="M-90 0H96l-5 12H-86Z" fill="#f4c04a"/></g></g>`;
  const s7 = () => `<rect width="800" height="500" fill="#8fdcf5"/><circle cx="170" cy="110" r="50" fill="#fff3bf"/>${cloud(420, 50, 1.1, '#fff', 'drift')}${cloud(40, 170, .6, '#fff', 'drift slow')}
    ${karst('M520 250c10-60 40-90 74-90s40 40 66 46 30-30 60-28 46 40 80 50v24Z', '#4aa0b8')}<path d="M0 244h800v256H0Z" fill="#1487c9"/><path d="M0 244h800v26q-100 16-200 0t-200 0-200 0-200 0Z" fill="#5cc4ec"/>
    ${boat(300, 306, 1, '#ff7d68')}${boat(600, 270, .45, '#ffd05a')}
    <path d="M0 370q50-22 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0v130H0Z" fill="#0f6fae"/><path d="M0 430q50-18 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0v80H0Z" fill="#f8dc9a"/>
    <path d="M640 470c-20-30-10-60 6-70M646 470c0-40 10-60 30-76M652 470c10-20 30-34 46-34" stroke="#ff7d68" stroke-width="13" stroke-linecap="round" fill="none"/>
    <path d="M120 440l10 20 22 3-16 15 4 22-20-10-20 10 4-22-16-15 22-3Z" fill="#ff9a5a"/>`;
  const s8 = () => `<rect width="800" height="500" fill="#ffe3a6"/><circle cx="520" cy="130" r="54" fill="#fff7dd"/>${cloud(110, 70, .9, '#fffaf0', 'drift')}
    ${karst('M0 260 130 110l80 80 90-120 120 150 90-80 110 100 90-70 90 60v60Z', '#8fb58c')}${karst('M0 300 100 210l120 70 150-90 140 90 130-60 160 80v80H0Z', '#5f9a5c')}
    ${['#f7cf47', '#e9b52d', '#f7cf47', '#8fbf45', '#6aa53a', '#f2c23a'].map((c, i) => `<path d="M0 ${300 + i * 36}q160-${40 - i * 4} 330 6t470-${26 - i * 3}V500H0Z" fill="${c}"/><path d="M0 ${300 + i * 36}q160-${40 - i * 4} 330 6t470-${26 - i * 3}" stroke="#7a5a12" stroke-opacity=".35" stroke-width="4" fill="none"/>`).join('')}
    <g transform="translate(560 330)"><path d="M-44 0v44M44 0v44M-16 0v44M18 0v44" stroke="#6a3d1c" stroke-width="7"/><path d="M-54-34H54V6H-54Z" fill="#a8683a"/><path d="M-10-30h20V6h-20Z" fill="#5b3217"/><path d="M-76-30 0-84 76-30Z" fill="#7a4a22"/><path d="M-76-30 0-84 12-76-46-30Z" fill="#96602f"/></g>
    <g transform="translate(210 430)"><path d="M-46 0c0-34 24-42 56-42s52 16 52 42v24h-14V6h-68v18h-16Z" fill="#574a45"/><path d="M-40-12c-14-18-34-16-40-2 4 16 18 26 38 20Z" fill="#6b5b54"/><path d="M-72-20c-14-10-16-24-6-32M-54-26c2-14 14-22 24-20" stroke="#efe6d6" stroke-width="6" stroke-linecap="round" fill="none"/></g>`;
  const lantern = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})"><g class="floaty"><ellipse rx="70" ry="76" fill="${c}" opacity=".18"/><path d="M-26-34H26C46-16 46 20 24 36H-24C-46 20-46-16-26-34Z" fill="${c}"/><path d="M-10-34C-22-10-22 14-10 36M10-34C22-10 22 14 10 36" stroke="#a83a12" stroke-opacity=".5" stroke-width="3" fill="none"/><path d="M-20-42h40v8h-40ZM-18 36h36v7h-36Z" fill="#7a2b10"/><path d="M0 43v26" stroke="#ffd98a" stroke-width="4"/></g></g>`;
  const s9 = () => `<rect width="800" height="500" fill="#143463"/><path d="M0 0h800v180Q400 260 0 170Z" fill="#0e2549"/><g fill="#fff">${Array.from({ length: 46 }, (_, i) => `<circle class="${i % 4 ? '' : 'tw'}" style="animation-delay:${-i * .3}s" cx="${(i * 173) % 800}" cy="${(i * 67) % 230}" r="${1.2 + (i % 3)}"/>`).join('')}</g>
    <path d="M660 60a52 52 0 1 0 38 88 44 44 0 1 1-38-88Z" fill="#fff0bd"/>${karst('M0 320v-60c60 0 60-70 110-72s54 50 100 58 50-96 104-98 60 90 110 100 60-40 100-40 50 40 100 44 60-60 100-60 40 30 76 34v94Z', '#1f4c82')}
    <rect y="312" width="800" height="190" fill="#0c3a63"/>${waves(336, 5, 'rgba(255,214,130,.4)', 800)}
    ${lantern(180, 180, 1, '#ff9a3c')}${lantern(330, 110, .62, '#ffb648')}${lantern(500, 220, .8, '#ff7d4a')}${lantern(90, 330, .5, '#ffcb62')}
    <g transform="translate(560 400)"><g class="bobx"><path d="M-150 0H150C120 40 90 44 60 44H-70C-110 44-134 24-150 0Z" fill="#5b2f1a"/><path d="M-60 0c0-40 24-52 56-52s56 12 56 52Z" fill="#8a532c"/><circle cx="-88" cy="-14" r="13" fill="#ffc34f"/></g></g>`;
  const scene = (g, cls = '') => `<svg class="scene ${cls}" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${({ 6: s6, 7: s7, 8: s8, 9: s9 })[g]()}</svg>`;

  /* Trạm trên bản đồ: lá sen, phao cứu sinh, nón lá, đèn lồng */
  const node = g => ({
    6: `<ellipse cx="60" cy="66" rx="54" ry="50" fill="#0a5d57" opacity=".4"/><path d="M60 58 108 38A54 50 0 1 0 113 62Z" fill="#69c26f"/><path d="M60 58 22 26M60 58 8 62M60 58 30 98M60 58 74 107M60 58 58 10" stroke="#3f9f5a" stroke-width="4"/><circle cx="60" cy="58" r="29" fill="#fff"/>`,
    7: `<circle cx="60" cy="65" r="52" fill="#084b7a" opacity=".45"/><circle cx="60" cy="58" r="52" fill="#fff"/><g fill="none" stroke="#ff7d68" stroke-width="20" stroke-dasharray="33 33"><circle cx="60" cy="58" r="42"/></g><circle cx="60" cy="58" r="30" fill="#fff"/>`,
    8: `<ellipse cx="60" cy="90" rx="56" ry="18" fill="#8a5a10" opacity=".35"/><path d="M60 4C78 26 108 62 116 84 90 100 30 100 4 84 12 62 42 26 60 4Z" fill="#fff3cf"/><path d="M60 4C44 34 28 66 24 93M60 4C76 34 92 66 96 93M60 4V97" stroke="#d9a94a" stroke-width="3" fill="none"/><path d="M4 84c26 16 86 16 112 0l-6-12c-26 14-74 14-100 0Z" fill="#e9b85c"/><circle cx="60" cy="58" r="27" fill="#fff"/>`,
    9: `<circle cx="60" cy="58" r="58" fill="#ffb648" opacity=".22"/><path d="M36 14H84C112 34 112 82 82 102H38C8 82 8 34 36 14Z" fill="#ff8f3c"/><path d="M50 14C36 42 36 74 50 102M70 14C84 42 84 74 70 102" stroke="#c44a17" stroke-width="3" fill="none"/><path d="M40 6h40v9H40ZM42 101h36v8H42Z" fill="#7a2b10"/><circle cx="60" cy="58" r="28" fill="#fff"/>`
  })[g];

  const fish = (c, d) => `<path d="M150 40C176 14 190 12 196 14 188 30 188 50 196 66 184 66 172 58 150 40Z" fill="${d}"/><path d="M4 40C30 2 120-6 164 40 120 86 30 78 4 40Z" fill="${c}"/><path d="M70 12C88-6 112-4 122 10ZM78 69c12 14 28 14 38 2Z" fill="${d}"/><circle cx="28" cy="33" r="6" fill="#0b1d26"/><circle cx="26" cy="31" r="2" fill="#fff"/>`;

  const I = {
    book: '<path d="M4 5.500A2.500 2.500 0 0 1 6.500 3H20v15H6.500A2.500 2.500 0 0 0 4 20.500Zm0 15A2.500 2.500 0 0 0 6.500 21H20"/>', sound: '<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500ZM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>', mute: '<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500ZM16 9.500l5 5m0-5-5 5"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>', star: '<path d="m12 3 2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8Z"/>', check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>', x: '<path d="m6 6 12 12M18 6 6 18"/>',
    left: '<path d="M15 5 8 12l7 7"/>', right: '<path d="m9 5 7 7-7 7"/>', plus: '<path d="M12 5v14M5 12h14"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16ZM13 7l4 4"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6.500 7l1 13h9l1-13M10 11v5M14 11v5"/>', print: '<path d="M7 8V3h10v5M7 17H4V9h16v8h-3M7 14h10v7H7Z"/>',
    screen: '<rect x="3" y="4" width="18" height="12" rx="1.500"/><path d="M12 16v4M8 20.500h8"/>', link: '<path d="M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1-1"/>', file: '<path d="M6 3h8l4 4v14H6ZM14 3v4h4M9 12h6M9 16h6"/>', eye: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12Z"/><circle cx="12" cy="12" r="3"/>', off: '<path d="M4 4l16 16M9.500 5.900A9.800 9.800 0 0 1 12 5.500c6 0 9.500 6.500 9.500 6.500a17 17 0 0 1-3 3.700M6 8a17 17 0 0 0-3.500 4S6 18.500 12 18.500a9 9 0 0 0 4-.9"/>',
    list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>', home: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4Z"/>', users: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20a6.500 6.500 0 0 1 13 0M16 4.800a3.500 3.500 0 0 1 0 6.400M18 14.200A6.500 6.500 0 0 1 21.500 20"/>', dice: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.500 8.500h.01M15.500 8.500h.01M12 12h.01M8.500 15.500h.01M15.500 15.500h.01"/>', save: '<path d="M12 3v12m-5-5 5 5 5-5M4 20h16"/>', up: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>', full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>', copy: '<path d="M8 8h12v12H8ZM16 8V4H4v12h4"/>', game: '<path d="M7 8h10a5 5 0 0 1 4.500 7c-1 3.500-3.500 3-5 .5H7.500C6 18 3.500 18.500 2.500 15A5 5 0 0 1 7 8ZM8 10.500v3M6.500 12h3M15.500 11h.01M17.500 13h.01"/>', pen: '<path d="M4 20c4-1 6-3 8-6l7-9 1.500 1.500-8 8c-3 2-5 4-8.500 5.500Z"/>', undo: '<path d="M8 5 4 9l4 4M4 9h10a5.500 5.500 0 0 1 0 11H9"/>'
  };
  const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[n] || ''}</svg>`;
  return { bird, hero, scene, node, fish, ic, lotus };
})();
const ic = Art.ic;
