// Viñetas de la edición de Kenny y Cata. SVG sin dependencias ni identificadores compartidos.
window.Arte = (() => {
  const tinta='#49354b', oro='#f5bf62', rosa='#e7748c', claro='#fdeac6', verde='#91bf9f', azul='#85b4d6', noche='#393461';
  // Lo relleno va sin contorno (igual que Kenny, Cata y la moto); solo los hilitos llevan línea
  const p=(d,f='none')=>`<path d="${d}" fill="${f}"${f==='none'?'':' stroke="none"'}/>`;
  const c=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="none"/>`;
  const caja=(x,y,w,h,r,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="none"/>`;
  const g=(t,s)=>`<g transform="${t}">${s}</g>`;
  const cor=(x,y,k,f=rosa)=>g(`translate(${x} ${y}) scale(${k})`,p('M0 13C-23-1-9-15 0-6C9-15 23-1 0 13Z',f));
  const brilla=p('M0-6Q1-1 5 0Q1 1 0 6Q-1 1-5 0Q-1-1 0-6',oro);
  const destellos=g('translate(8 10) scale(.82)',brilla)+g('translate(90 49) scale(.72)',brilla);
  const camiseta=f=>p('M-8-15Q0-7 8-15L21-8L15 3L11 1V19H-11V1L-15 3L-21-8Z',f)+cor(3,0,.33,claro);
  const galleta=f=>c(0,0,18,f)+c(-6,0,1,tinta)+c(6,0,1,tinta)+p('M-4 5Q0 10 4 5M-12-7l2-2M6-11l3 1M-11 10l2 1');
  const recuerdos=[
    p('M14 30Q48 11 82 30L76 51Q48 60 20 51Z',verde)+p('M20 30V13m-6 0h12v6H14zM75 30V13m-6 0h12v6H69zM16 37q32-12 64 0',oro)+g('rotate(-14 34 45)',caja(17,39,27,13,2,claro)+p('M24 39v13m4-7h11'))+c(59,43,15,claro)+p('M53 41l6-5 6 5-2 7h-8z',noche)+p('M59 36v-8M53 41l-8-3m20 3 8-3M55 48l-4 6m12-6 4 6'),
    p('M36 24V15H51V24')+caja(16,23,56,33,6,oro)+p('M26 24v31M62 24v31')+cor(42,39,.65)+g('rotate(-18 65 19)',p('M47 16h14L55 5h6l11 11h10q7 3 0 6H72L60 33h-5l6-11H47Z',azul)),
    c(24,48,12,noche)+c(72,48,12,noche)+c(24,48,6,claro)+c(72,48,6,claro)+p('M24 48l13-18 17 18H24M55 17h7l10 31M62 26L49 48',oro)+p('M12 23l27 5q10-13 25-2L52 43H36L23 31Z',claro)+p('M15 23l23 5 7-5M40 33l18-5')+p('M45 35l13-5-7 9H40Z',azul)+c(66,22,4,oro)+cor(32,14,.55),
    g('translate(30 34) rotate(-12)',camiseta(verde))+g('translate(64 34) rotate(12)',camiseta(verde)),
    p('M38 6l10 10 12-10M30 53l-4 7m39-7 4 7')+caja(15,16,66,39,7,oro)+caja(21,21,45,29,5,claro)+c(73,29,3,rosa)+c(73,40,3,verde)+c(34,36,9,'#bd8262')+c(53,36,10,'#f2bc96')+p('M25 35q-3-13 9-10 10-2 9 10l-6-4-5 2zM43 41q-4-17 10-17t10 18l-4-9-6-5-7 6z',tinta)+p('M31 39q3 4 6 0m13 0q3 4 6 0')+c(61,28,3,rosa),
    p('M10 54Q38 42 86 49M68 48l10-8')+p('M33 31l4-10 5 6 5-10 5 9 6-9 3 11',oro)+p('M59 26q10-18 19-3 10 16-13 13Q53 48 38 39C16 28 15 51 24 46Q8 52 15 35Q21 21 59 26Z',verde)+c(70,24,2,tinta)+p('M67 31q6 3 10-1M36 36l-4 8h7m16-8 4 9h6'),
    p('M28 24v13q20 11 40 0V24',azul)+p('M11 21L48 7l37 14-37 14Z',noche)+p('M48 20l29 2v17')+c(77,40,3,oro)+g('rotate(-12 48 50)',caja(25,44,46,12,5,claro)+p('M45 44v12h7V44Z',rosa)),
    p('M37 24V15H59V24')+caja(18,22,60,34,5,'#bd815f')+p('M18 26l5 12h50l5-12',oro)+caja(43,34,10,10,2,claro)+cor(64,46,.38),
    p('M26 10v16q-9-3-10 4t12-1V15l11-4V6Z',rosa)+g('rotate(36 50 34)',p('M43 28l3 28h8l3-28',azul)+c(50,20,13,noche)+p('M38 20h24',claro)+p('M50 57q22 3 20-14'))+g('translate(74 18)',brilla),
    g('translate(32 36) rotate(-12)',galleta('#c78f62')+p('M-15-10q2-11 10-7 5-5 10 0 10-2 10 8',tinta))+g('translate(64 32) rotate(12)',galleta('#f1bd7d')+c(12,-12,5,rosa)+c(12,-12,1,oro)),
    [36,53,70].map((x,i)=>g('translate('+x+' '+(i===1?7:13)+')',p('M-5 9Q-7-1 0 0T5 9Q3 15 8 25Q13 36 6 43H-6Q-13 36-8 25Q-3 15-5 9Z',claro)+p('M-5 13h10v5H-5Z',rosa))).join('')+c(27,44,15,azul)+c(24,39,1,tinta)+c(30,38,1,tinta)+c(28,44,1,tinta),
    caja(16,6,64,53,14,noche)+[oro,rosa,verde].map((f,i)=>g('translate('+(32+i*16)+' '+[26,41,21][i]+')',Array.from({length:8},(_,j)=>g('rotate('+j*45+')','<path stroke="'+f+'" d="M0 5v6"/>')).join('')+c(0,0,3,f))).join(''),
    p('M22 56V30l26-16 26 16v26Z',claro)+p('M15 32L48 8l33 24-4 5-29-20-29 20Z',rosa)+p('M40 56V44a8 8 0 0 1 16 0v12Z',azul)+cor(48,28,.48),
    p('M46 46h4v10l10 3H36l10-3Z',azul)+p('M56 24L66 6l8 4-10 18Z',oro)+c(35,29,11,'#935941')+c(59,29,11,'#bc7950')+c(47,21,12,'#e4ac74')+p('M22 32h52Q69 50 48 49T22 32Z',claro)+p('M32 38h32')+c(46,9,5,rosa),
    g('rotate(-10 48 33)',caja(18,15,60,40,4,claro)+p('M19 53l29-23 29 23M18 17l30 23 30-23', '#ffdecf')+p('M33 34q10-10 15-6 6-4 15 6-14 16-30 0Z',rosa)+p('M35 34q13 3 26 0'))
  ];
  const reinos=[
    g('rotate(-15 35 33)',cor(35,32,1.65))+g('rotate(12 61 32)',cor(61,33,1.54,oro)),
    caja(19,14,58,41,10,'#c08057')+caja(18,31,60,25,3,oro)+p('M28 16v39m39-39v39M19 29h58')+caja(42,28,12,12,2,claro)+c(48,33,2,tinta)+c(75,51,8,oro),
    p('M48 44V24Q21 30 21 9Q45 8 48 24M48 34Q49 13 74 15Q73 36 48 34Z',verde)+p('M31 37h34l-6 20H37Z','#e68d74')+caja(28,36,40,6,3,oro),
    p('M46 34L31 58m15-24 16 24M46 36v20')+g('rotate(-25 48 28)',caja(21,24,32,10,2,oro)+caja(38,20,32,17,2,azul)+caja(65,16,8,24,2,oro))+g('translate(78 11)',brilla),
    p('M25 29L48 11l23 18v27H25Z',claro)+p('M17 30L48 6l31 24-5 6-26-20-26 20Z',rosa)+caja(34,35,13,21,2,verde)+caja(53,34,12,12,1,oro)+p('M59 34v12m-6-6h12')+cor(48,26,.4)
  ];
  const escena = dibujo => `<svg class="vineta" viewBox="0 0 96 66" aria-hidden="true" stroke="#7a4f38" stroke-opacity=".75" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="48" cy="59" rx="31" ry="3" fill="#573748" opacity=".09" stroke="none"/>${destellos}${dibujo}</svg>`;
  const sello = `<svg viewBox="0 0 100 100" aria-hidden="true" class="monograma">
    <circle cx="50" cy="50" r="41" fill="none" stroke="#7e1935" stroke-width="3"/>
    <circle cx="50" cy="51" r="39" fill="none" stroke="#ffb398" stroke-width="1.3"/>
    <g fill="#ffe2b5" font-family="Georgia,serif" text-anchor="middle" font-style="italic">
      <text x="33" y="55" font-size="39">K</text><text x="67" y="67" font-size="40">C</text>
      <text x="47" y="67" font-size="20">&amp;</text>
      <path d="M50 26Q37 16 46 15L50 18Q60 11 56 20Z"/>
    </g>
    <path d="M26 68q8 10 23 11m-16-4-1-8m7 10-1-6m-5 2-8-1m16 6-7 2" stroke="#ffcb9c" stroke-width="2" stroke-linecap="round" fill="none"/>
  </svg>`;
  const lineas = {
    tiempo:'M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 6V2M9 2h6m-3 12 3-4m3-2 2-2',
    girar:'M3 10a9 9 0 0 1 16-4l2 3m0-6v6h-6M21 14a9 9 0 0 1-16 4l-2-3m0 6v-6h6',
    repetir:'M4 9h10a6 6 0 0 1 0 12h-3M9 4 4 9l5 5',
    amor:'M12 21C-6 10 5-2 12 6c7-8 18 4 0 15Z',
    borrar:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
    ok:'M4 12l5 5L20 6',
    cerrar:'M6 6l12 12M18 6 6 18',
    estrella:'M12 2l3 6.5 7 1-5 5 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5-5 7-1Z',
    selfie:'M5 2h14v20H5zM10 19h4M9 9a3 3 0 1 1 6 0 3 3 0 1 1-6 0M8 16q4-7 8 0',
    vela:'M8 11h8v10H8zM5 21h14M12 2q-6 7 0 7t0-7Z',
    manos:'M2 11l6-6 4 2 4-2 6 6-8 9-5-1zM12 7l-4 5 3 1 3-3 5 5M7 16l3 3',
    rosa:'M12 22v-9M5 4q11-4 11 5Q10 0 19 4q0 10-7 10T5 4M12 21q-8 0-9-6 7 0 9 6Zm0-3 7-3',
    risa:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M6 10q2-4 4 0m4 0q2-4 4 0M7 14q5 8 10 0Z',
    beso:'M2 12q7-9 10-5 4-4 10 5Q12 25 2 12Zm0 0q10 3 20 0'
  };

  // ---------- Dibujitos planos: reemplazan a los emojis para que todo el arte hable el mismo idioma ----------
  // Mismo estilo de Kenny, Cata y la moto: formas planas, sin contorno negro, con un brillito claro.
  const O = '#f5bf62', Od = '#d9953a', R = '#e7748c', Rd = '#c24d6b', V = '#8fbf9a', Vd = '#5f9a72', A = '#8fbbdc', Ad = '#5b8fb8', N = '#4a4272', C = '#fff4dc', K = '#a8704e', B = '#fff';
  const brillo = (x, y, r = 1.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${B}" opacity=".55"/>`;
  const corazon = (f, d) => `<path d="M12 21C3 15 1.5 10 3.4 6.8 5.5 3.4 10 4 12 7.6 14 4 18.5 3.4 20.6 6.8 22.5 10 21 15 12 21Z" fill="${f}"/><path d="M12 21C8 18.3 5.4 15.8 4.2 13.4 7 16 9.5 17.6 12 18.6Z" fill="${d}" opacity=".5"/>${brillo(7.6, 8.6)}`;
  const nube = f => `<path d="M6.5 18.5a4.5 4.5 0 0 1-.4-9A6 6 0 0 1 17.5 8a4.6 4.6 0 0 1 .3 10.5Z" fill="${f}"/>`;
  const MINI = {
    estrella: `<path d="M12 2.2l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17l-5.9 3.3 1.3-6.6L2.5 9.1l6.6-.8Z" fill="${O}"/><path d="M12 17l-5.9 3.3 1.3-6.6L12 13.5Z" fill="${Od}" opacity=".45"/>${brillo(10, 8.4, 1.4)}`,
    destello: `<path d="M12 1.5Q13.3 10.7 22.5 12 13.3 13.3 12 22.5 10.7 13.3 1.5 12 10.7 10.7 12 1.5Z" fill="${O}"/><path d="M19 3.5Q19.4 6.6 22.5 7 19.4 7.4 19 10.5 18.6 7.4 15.5 7 18.6 6.6 19 3.5Z" fill="${R}"/>`,
    vaca: `<path d="M5.4 7.6Q1.4 5.600 1.300 9.200q2 2.600 5.200 1.400ZM18.600 7.600q4-2 4.100 1.600-2 2.600-5.200 1.400Z" fill="${N}"/><path d="M12 3.800c5 0 7 3.200 7 7.400 0 6-2.800 9.300-7 9.300s-7-3.300-7-9.300c0-4.200 2-7.400 7-7.400Z" fill="${C}"/><path d="M12.800 3.800c4.400.2 6.200 3.200 6.200 7-1.400 2.400-4.400 2.400-5.600.2-1.300-2.300-1.400-5-.6-7.200Z" fill="${N}"/><ellipse cx="12" cy="17.400" rx="5.600" ry="3.600" fill="#f6c3cf"/><circle cx="10" cy="17" r=".8" fill="${Rd}"/><circle cx="14" cy="17" r=".8" fill="${Rd}"/><circle cx="8.900" cy="11.400" r="1.200" fill="${K}"/><circle cx="15.200" cy="11.400" r="1.200" fill="${B}"/>`,
    gallina: `<path d="M9.600 18v3.500M13 18v3.500M8 21.700h3M11.600 21.700h3" stroke="${Od}" stroke-width="1.300" stroke-linecap="round"/><path d="M4.800 13Q1.500 9.500 3 5q4.200 2 5 6.400Z" fill="#e9cfae"/><path d="M4 11.500q3 .8 5.500-1 2.300-5.200 6-5.200 4 0 4.300 5.600.4 8.100-7.600 8.100-7.700 0-8.200-7.500Z" fill="${C}"/><path d="M13.200 6q-1-2.800 1.300-2.300.3-2.300 2.200-1.200 2.300-.4 1.800 3.200Z" fill="${R}"/><path d="m19.600 8.500 3.200 1.200-3.200 1.200Z" fill="${O}"/><circle cx="17" cy="8.700" r="1.100" fill="${K}"/><path d="M7 13q1 3.500 4.500 3 1.800-.4 2.300-2-2.600-.4-3.400-1.800Z" fill="#e9cfae"/>`,
    ojo: `<path d="M1.800 12Q12 1.500 22.200 12 12 22.500 1.800 12Z" fill="${C}" stroke="${K}" stroke-width="1.500" stroke-linejoin="round"/><circle cx="12" cy="12" r="4.600" fill="${K}"/><circle cx="12" cy="12" r="2.300" fill="#2a1a1f"/><circle cx="13.700" cy="10.300" r="1.300" fill="${B}"/><path d="M4.500 6.600 3 4.600M9 4 8.300 1.800M15 4l.7-2.200M19.500 6.600 21 4.600" stroke="${K}" stroke-width="1.500" stroke-linecap="round"/>`,
    colibri: `<path d="M3 21.500 7.500 14l2.800 2.300Z" fill="${Vd}"/><path d="M10.500 12Q4.500 9.500 5.500 2q7 2 8.600 8.300Z" fill="${A}"/><path d="M6.800 14.600q1.200-6 7.400-6.800 3.800-.3 4 3-.6 6.400-6.800 6.800-3.800 0-4.600-3Z" fill="${V}"/><path d="M13 9.600Q11.600 4 16 1q3.600 5 .6 9.300Z" fill="${Ad}" opacity=".85"/><circle cx="16.200" cy="9" r="3.100" fill="${V}"/><path d="M14.300 11.600q2.600 1.300 4.800-1.200-2.800-.8-4.800 1.200Z" fill="${R}"/><path d="m18.800 8.200 4.700-1.200-4.500 2.700Z" fill="${N}"/><circle cx="17" cy="8.400" r=".8" fill="#2a1a1f"/>`,
    corazon: corazon(R, Rd), corazonOro: corazon(O, Od),
    carta: `<rect x="2.5" y="5.5" width="19" height="13.5" rx="2.2" fill="#f6dfb8"/><path d="M2.8 6.6 12 13.4 21.2 6.6" fill="#e9c58f"/><path d="M12 15.4c-2.6-1.8-3.4-3.2-2.5-4.1.8-.8 1.9-.4 2.5.5.6-.9 1.7-1.3 2.5-.5.9.9.1 2.3-2.5 4.1Z" fill="${R}"/>`,
    beso: `<path d="M2.5 12.5Q7 6.5 12 9.2 17 6.5 21.5 12.5 17 18.5 12 18.5T2.5 12.5Z" fill="${R}"/><path d="M2.5 12.5Q12 15 21.5 12.5 17 18.5 12 18.5T2.5 12.5Z" fill="${Rd}"/>${brillo(8, 10.6, 1.2)}`,
    rosa: `<path d="M12 12v9.5" stroke="${Vd}" stroke-width="1.8" stroke-linecap="round"/><path d="M12 17.5q-5-.5-6-4 4.5-.3 6 4Z" fill="${V}"/><circle cx="12" cy="7.8" r="5.6" fill="#d9445f"/><path d="M8.6 7.6q3.4-3.6 6.8 0-3.4 2.6-6.8 0Z" fill="#b5304b"/>${brillo(10, 5.6, 1.2)}`,
    flor: `${[0, 72, 144, 216, 288].map(r => `<ellipse cx="12" cy="6.8" rx="3.6" ry="4.4" transform="rotate(${r} 12 12)" fill="#f6b5c6"/>`).join('')}<circle cx="12" cy="12" r="3.2" fill="${O}"/>`,
    vela: `<path d="M4.5 19.5h15q-.6 3-3.6 3H8.1q-3 0-3.6-3Z" fill="${K}"/><rect x="8" y="10" width="8" height="10.5" rx="1.8" fill="#f3d9a6"/><path d="M8 13.4V11.8A1.8 1.8 0 0 1 9.8 10h4.4A1.8 1.8 0 0 1 16 11.8v3.4q-1.5 1.4-2.4-.6-1.2-1.4-2.4 0-1.6 1.6-3.2-1.2Z" fill="${C}"/><path d="M12 2.5Q16 7 12 9.6 8 7 12 2.5Z" fill="${O}"/><path d="M12 5.4Q13.6 7.6 12 8.7 10.4 7.6 12 5.4Z" fill="#fff1c2"/>`,
    foto: `<rect x="2.5" y="6.5" width="19" height="13.5" rx="3" fill="${N}"/><path d="M8 6.5l1.6-2.6h4.8L16 6.5Z" fill="${N}"/><circle cx="12" cy="13.2" r="4.4" fill="${A}"/><circle cx="12" cy="13.2" r="2.2" fill="${Ad}"/>${brillo(10.6, 11.8, 1)}<circle cx="18.3" cy="9.3" r="1.1" fill="${O}"/>`,
    candado: `<path d="M7.5 11V8a4.5 4.5 0 0 1 9 0v3" fill="none" stroke="${K}" stroke-width="2.4"/><rect x="4.5" y="10.5" width="15" height="11" rx="2.6" fill="${O}"/><circle cx="12" cy="15.4" r="1.7" fill="${Od}"/>`,
    libro: `<path d="M12 6Q7.5 3.2 2.5 4.4V19q5-1.2 9.5 1.6Z" fill="${C}"/><path d="M12 6q4.5-2.8 9.5-1.6V19q-5-1.2-9.5 1.6Z" fill="#f3e2c1"/><path d="M12 6v14.6" stroke="${R}" stroke-width="1.4"/>`,
    bombilla: `<path d="M12 2.5a6.8 6.8 0 0 0-3.9 12.4V17h7.8v-2.1A6.8 6.8 0 0 0 12 2.5Z" fill="${O}"/><rect x="8.6" y="17.6" width="6.8" height="3.6" rx="1.4" fill="#b9aaa0"/>${brillo(9.6, 7, 1.5)}`,
    nube: nube('#d7e4f1') + `<path d="M7 18.5h10.8a4.6 4.6 0 0 0 1.7-.4H6.1Z" fill="${A}" opacity=".5"/>`,
    lluvia: nube('#c8d8ea') + [7, 12, 17].map(x => `<path d="M${x} 19.5l-1 2.6" stroke="${Ad}" stroke-width="1.6" stroke-linecap="round"/>`).join(''),
    sol: `${Array.from({ length: 8 }, (_, k) => `<path d="M12 1.6l1.2 3h-2.4Z" fill="${O}" transform="rotate(${k * 45} 12 12)"/>`).join('')}<circle cx="12" cy="12" r="5.6" fill="${O}"/>${brillo(10.2, 10.2, 1.4)}`,
    luna: `<path d="M15.5 3A9.3 9.3 0 1 0 21 17.2 7.4 7.4 0 0 1 15.5 3Z" fill="${O}"/>${brillo(9, 9, 1.4)}`,
    brote: `<path d="M12 21.5V12" stroke="${Vd}" stroke-width="1.8" stroke-linecap="round"/><path d="M12 13Q4 13 3.5 5.5 11 5.5 12 13Z" fill="${V}"/><path d="M12 11.5Q12.5 4 20.5 3.5 20.5 11 12 11.5Z" fill="${Vd}"/>`,
    calendario: `<rect x="3" y="4.5" width="18" height="16.5" rx="2.6" fill="${C}"/><path d="M3 7.1A2.6 2.6 0 0 1 5.6 4.5h12.8A2.6 2.6 0 0 1 21 7.1V9H3Z" fill="${R}"/>${[[8, 13], [12, 13], [16, 13], [8, 17], [12, 17]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="${K}"/>`).join('')}`,
    pin: `<path d="M12 22s-7-6.6-7-12a7 7 0 0 1 14 0c0 5.4-7 12-7 12Z" fill="${R}"/><circle cx="12" cy="10" r="2.6" fill="${C}"/>`,
    mochila: `<rect x="5" y="6" width="14" height="15.5" rx="4" fill="${V}"/><path d="M9 6V4.5a3 3 0 0 1 6 0V6" fill="none" stroke="${Vd}" stroke-width="1.8"/><rect x="8" y="13" width="8" height="5" rx="1.6" fill="${Vd}"/>`,
    regalo: `<rect x="3.5" y="9.5" width="17" height="12" rx="2" fill="${R}"/><rect x="2.5" y="7" width="19" height="4" rx="1.4" fill="${Rd}"/><rect x="10.6" y="7" width="2.8" height="14.5" fill="${O}"/><path d="M12 7Q7 1.5 6 5.5T12 7Q17 1.5 18 5.5T12 7Z" fill="${O}"/>`,
    check: `<circle cx="12" cy="12" r="10" fill="${V}"/><path d="M7 12.4l3.2 3.2L17 8.8" fill="none" stroke="${B}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,
    farol: `<path d="M7 7.5h10v11a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3Z" fill="#f3a24a"/><path d="M9.5 7.5h5v14h-5Z" fill="#ffe7ae"/><path d="M6 6.5h12M8 4.5l2-2h4l2 2" stroke="${K}" stroke-width="1.8" stroke-linecap="round" fill="none"/>`,
    copa: `<path d="M7 3h10l-.8 6.2A4.2 4.2 0 0 1 12 13a4.2 4.2 0 0 1-4.2-3.8Z" fill="#f8dc8c"/><path d="M12 13v6.5M8.5 21h7" stroke="${Od}" stroke-width="1.8" stroke-linecap="round"/>${brillo(9.6, 6.4, 1)}`,
    corona: `<path d="M3 8l4.5 4.2L12 4.5l4.5 7.7L21 8l-1.8 11H4.8Z" fill="${O}"/><rect x="4.8" y="17.4" width="14.4" height="3" rx="1" fill="${Od}"/><circle cx="12" cy="13.6" r="1.6" fill="${R}"/>`,
    pergamino: `<rect x="4" y="5" width="16" height="14" rx="1.5" fill="${C}"/><rect x="2.5" y="3.5" width="19" height="3.4" rx="1.7" fill="${K}"/><rect x="2.5" y="17.1" width="19" height="3.4" rx="1.7" fill="${K}"/><path d="M7.5 10h9M7.5 13.4h6" stroke="#d6bf98" stroke-width="1.4" stroke-linecap="round"/>`,
    cohete: `<path d="M12 2.5Q17.5 7 16 15H8Q6.5 7 12 2.5Z" fill="${C}"/><circle cx="12" cy="9.4" r="2.2" fill="${A}"/><path d="M8 12l-3.4 4.4L8.4 16ZM16 12l3.4 4.4-3.8-.4Z" fill="${R}"/><path d="M9.8 15.5h4.4L12 21.5Z" fill="${O}"/>`,
    casa: `<path d="M4.5 11v10h15V11" fill="${C}"/><path d="M2 12.2 12 3.5l10 8.7-1.6 1.6L12 6.5l-8.4 7.3Z" fill="${R}"/><rect x="9.8" y="14.5" width="4.4" height="6.5" rx="1" fill="${A}"/>`,
    dinero: `<circle cx="9.5" cy="14" r="6.5" fill="${Od}"/><circle cx="14.5" cy="10" r="6.5" fill="${O}"/><path d="M14.5 6.8v6.4M12.6 8.4h3a1.4 1.4 0 0 1 0 2.8" stroke="${Od}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`,
    bandera: `<path d="M5.5 21.5V3" stroke="${K}" stroke-width="1.8" stroke-linecap="round"/><path d="M6 3.5h12.5l-2.6 4 2.6 4H6Z" fill="${R}"/>`,
    reloj: `<path d="M6 2.5h12M6 21.5h12" stroke="${K}" stroke-width="2" stroke-linecap="round"/><path d="M7 3h10q0 6-5 9 5 3 5 9H7q0-6 5-9-5-3-5-9Z" fill="#d3e4ee"/><path d="M9 20q0-3.6 3-5.2 3 1.6 3 5.2Z" fill="${O}"/>`,
    musica: `<path d="M9 17V5.5l11-2.5v11.5" fill="none" stroke="${N}" stroke-width="2"/><circle cx="6.5" cy="17.5" r="3" fill="${N}"/><circle cx="17.5" cy="15" r="3" fill="${N}"/>`,
    sonrisa: `<circle cx="12" cy="12" r="10" fill="${O}"/><path d="M7.4 10.4q1.4-1.8 2.8 0M13.8 10.4q1.4-1.8 2.8 0" stroke="${K}" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M7.5 13.6Q12 19.5 16.5 13.6Z" fill="${K}"/><circle cx="6.8" cy="14" r="1.5" fill="${R}" opacity=".55"/><circle cx="17.2" cy="14" r="1.5" fill="${R}" opacity=".55"/>`,
    pluma: `<path d="M20.5 3.5Q8 5 5.5 17.5L7 19Q19 16 20.5 3.5Z" fill="${A}"/><path d="M20.5 3.5 6.2 18.3M4 21l2.6-3" stroke="${K}" stroke-width="1.5" stroke-linecap="round" fill="none"/>`,
    alerta: `<path d="M12 3 22 20.5H2Z" fill="${O}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/><path d="M12 9.5v5" stroke="${K}" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="17.4" r="1.2" fill="${K}"/>`,
    vestido: `<path d="M9 3h6l-.6 4.4L19.5 20q-7.5 2.6-15 0L9.6 7.4Z" fill="${R}"/><path d="M4.5 20q7.5 2.6 15 0l-.9-2.3q-6.6 2-13.2 0Z" fill="${Rd}"/><rect x="9.4" y="6.6" width="5.2" height="1.8" rx=".9" fill="${O}"/>${brillo(9.4, 13, 1.2)}`,
    galeria: `<rect x="2.5" y="4" width="19" height="16" rx="2.6" fill="${A}"/><circle cx="16.6" cy="8.6" r="2.1" fill="${O}"/><path d="M2.5 17.4 8.6 10l4.6 5.4 2.8-3 5.5 5.6a2.6 2.6 0 0 1-2.6 2H5.1a2.6 2.6 0 0 1-2.6-2.6Z" fill="${Vd}"/>`,
    dado: `<rect x="3" y="3" width="18" height="18" rx="4.4" fill="${R}"/><path d="M3 16.6A4.4 4.4 0 0 0 7.4 21h9.2a4.4 4.4 0 0 0 4.4-4.4V14q-1 4-5.4 4H8.4Q4 18 3 14Z" fill="${Rd}"/>${[[8, 8], [16, 8], [12, 12], [8, 16], [16, 16]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="${C}"/>`).join('')}`,
    raya: `<rect x="5" y="10.8" width="14" height="2.4" rx="1.2" fill="${K}"/>`
  };
  const EMOJI = {
    '✨': 'destello', '⭐': 'estrella', '🌟': 'estrella', '💫': 'destello', '🎉': 'destello', '🎆': 'destello', '👀': 'destello', '☝️': 'destello', '☝': 'destello',
    '💌': 'carta', '💋': 'beso', '😘': 'beso', '💗': 'corazon', '💕': 'corazon', '💖': 'corazon', '💞': 'corazon', '❤️': 'corazon', '🤝': 'corazon', '💛': 'corazonOro',
    '🌹': 'rosa', '🌸': 'flor', '🕯️': 'vela', '🕯': 'vela', '📸': 'foto', '📷': 'foto', '🤳': 'foto', '🔒': 'candado', '🤫': 'candado', '📖': 'libro', '💾': 'libro',
    '💡': 'bombilla', '☁️': 'nube', '☁': 'nube', '🌥️': 'nube', '🌥': 'nube', '🌧️': 'lluvia', '🌧': 'lluvia', '🌤️': 'sol', '🌤': 'sol', '☀️': 'sol', '🌗': 'luna', '🌙': 'luna',
    '🌱': 'brote', '🌿': 'brote', '🗓️': 'calendario', '🗓': 'calendario', '📅': 'calendario', '📍': 'pin', '🎒': 'mochila', '🎁': 'regalo', '💝': 'regalo', '✅': 'check',
    '🏮': 'farol', '🥂': 'copa', '👑': 'corona', '📜': 'pergamino', '🚀': 'cohete', '🏡': 'casa', '💰': 'dinero', '🏁': 'bandera', '⏳': 'reloj', '🎵': 'musica',
    '😄': 'sonrisa', '😉': 'sonrisa', '😝': 'sonrisa', '🎭': 'sonrisa', '🪶': 'pluma', '✍️': 'pluma', '✍': 'pluma', '⚠️': 'alerta', '⚠': 'alerta', '➖': 'raya'
  };
  const dibujito = nombre => MINI[nombre] ? `<svg class="dib" viewBox="0 0 24 24" aria-hidden="true">${MINI[nombre]}</svg>` : '';
  const deEmoji = e => dibujito(EMOJI[e] || EMOJI[e.replace(/\uFE0F/g, '')]);
  // Recorre un pedazo de la página y cambia cada emoji por su dibujito (sin tocar lo que ellos escriben).
  const RE = /\p{Extended_Pictographic}\uFE0F?/gu;
  function sinEmojis(raiz) {
    const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, {
      acceptNode: n => (RE.lastIndex = 0, RE.test(n.data) && !n.parentElement.closest('textarea,input,select,option,svg,script,style,[contenteditable]') ? 1 : 2)
    });
    const nodos = []; while (w.nextNode()) nodos.push(w.currentNode);
    for (const n of nodos) {
      const html = n.data.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])).replace(RE, e => deEmoji(e) || e);
      if (!html.includes('class="dib"')) continue;
      const t = document.createElement('template'); t.innerHTML = html;
      n.replaceWith(t.content);
    }
  }
  const icono = nombre => `<svg class="trazo" viewBox="0 0 24 24" aria-hidden="true"><path d="${lineas[nombre]}"/></svg>`;
  // Sello de caucho: borde de galletica, dos anillos y el dibujito adentro (el color del anillo lo pone la página)
  const FILO = (() => { let d = ''; for (let i = 0; i <= 44; i++) { const a = i / 44 * Math.PI * 2, r = i % 2 ? 21.300 : 23.400; d += (i ? 'L' : 'M') + (24 + Math.cos(a) * r).toFixed(2) + ' ' + (24 + Math.sin(a) * r).toFixed(2); } return d + 'Z'; })();
  const timbre = nombre => `<svg class="timbre" viewBox="0 0 48 48" aria-hidden="true"><path d="${FILO}" fill="#fff6e2" stroke="currentColor" stroke-width="1.500" stroke-linejoin="round"/><circle cx="24" cy="24" r="18.600" fill="#f7dfae" stroke="currentColor" stroke-width="1.900"/><circle cx="24" cy="24" r="16.400" fill="none" stroke="currentColor" stroke-width=".7"/><g transform="translate(12.600 12.600) scale(.95)">${MINI[nombre] || ''}</g></svg>`;
  const RETOS = ['foto','vela','corazon','rosa','sonrisa','beso'];
  return { sello, timbre, icono, dibujito, deEmoji, sinEmojis, recuerdo:i=>escena(recuerdos[i]), reino:i=>escena(reinos[i]), reto:i=>dibujito(RETOS[i]), retoSello:i=>timbre(RETOS[i]) };
})();
