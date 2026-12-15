/* CHIN - Reglamento Oficial: dibujos animados e interfaz */
/* ============================================================
   1) HERRAMIENTAS PARA DIBUJAR EN SVG
   ============================================================ */
const NS = 'http://www.w3.org/2000/svg';

/* Crea un elemento SVG, le pone atributos y lo cuelga de su padre */
function el(parent, tag, attrs = {}, text) {
  const node = document.createElementNS(NS, tag);
  for (const k in attrs) node.setAttribute(k, attrs[k]);
  if (text !== undefined) node.textContent = text;
  parent.appendChild(node);
  return node;
}
/* Mueve un elemento: posición, escala, giro y opacidad (la transición CSS lo hace fluido) */
function put(node, x, y, s = 1, r = 0, o = 1) {
  node.style.transform = `translate(${x}px, ${y}px) rotate(${r}deg) scale(${s})`;
  node.style.opacity = o;
}
/* Grupo vacío que se puede mover */
const group = (p, x = 0, y = 0, s = 1, r = 0, o = 1) => { const g = el(p, 'g', { class: 'mv' }); put(g, x, y, s, r, o); return g; };
const text = (p, x, y, str, cls = 'lbl') => el(p, 'text', { x, y, class: cls }, str);
const use = (p, id, attrs = {}) => el(p, 'use', { href: '#' + id, ...attrs });

/* Posición de los palos según el número de la carta */
const PIPS = {
  1: [[0, 2]],
  2: [[0, -14], [0, 14]],
  3: [[0, -18], [0, 0], [0, 18]],
  4: [[-8, -15], [8, -15], [-8, 15], [8, 15]],
  5: [[-8, -15], [8, -15], [0, 0], [-8, 15], [8, 15]],
  6: [[-8, -17], [8, -17], [-8, 0], [8, 0], [-8, 17], [8, 17]],
  7: [[-8, -17], [8, -17], [0, -8], [-8, 0], [8, 0], [-8, 16], [8, 16]],
  8: [[-8, -19], [8, -19], [-8, -6.5], [8, -6.5], [-8, 6.5], [8, 6.5], [-8, 19], [8, 19]],
  9: [[-10, -17], [0, -17], [10, -17], [-10, 0], [0, 0], [10, 0], [-10, 17], [0, 17], [10, 17]]
};
const FIGURES = { 10: 'fig-sota', 11: 'fig-caballo', 12: 'fig-rey' };

/* Carta completa con frente y dorso. n = número (o 'C' para comodín); up = boca arriba */
function card(parent, n, suit, up = true) {
  const g = el(parent, 'g', { class: 'mv card' + (up ? ' up' : '') });
  use(el(g, 'g', { class: 'flip back' }), 'card-back');
  const face = el(g, 'g', { class: 'flip face' });
  el(face, 'rect', { class: 'c-body', x: -25.5, y: -38.75, width: 51, height: 77.5, rx: 5 });
  if (n === 'C') {
    use(face, 'frame-oros');
    use(face, 'comodin-art', { transform: 'translate(0 2)' });
    text(face, 0, 27, 'COMODÍN', 'c-com');
    return g;
  }
  use(face, 'frame-' + suit);
  const coin = suit === 'oros';
  const pip = (x, y, k) => use(face, 'pip-' + suit, { transform: `translate(${x} ${y}) scale(${k})` });
  if (n >= 10) {
    use(face, FIGURES[n], { transform: 'translate(0 -6)' });
    pip(0, 17, coin ? .6 : 1);
  } else {
    const k = n === 1 ? (coin ? 1 : 1.9) : n >= 8 ? (coin ? .42 : .82) : (coin ? .5 : 1);
    PIPS[n].forEach(([x, y]) => pip(x, y, k));
  }
  text(face, -17.8, -23, n, 'c-num');
  el(face, 'text', { x: -17.8, y: -23, class: 'c-num', transform: 'rotate(180)' }, n);
  return g;
}
/* Carta ya colocada en un lugar */
function cardAt(p, n, suit, x, y, s = 1, up = true) { const c = card(p, n, suit, up); put(c, x, y, s); return c; }
const flip = (c, up) => c.classList.toggle('up', up);
const highlight = (c, on) => c.classList.toggle('hl', on);

/* Borde de una pila: dos cartas apenas giradas debajo */
function pile(p, x, y, s) {
  [-5, 4].forEach(r => el(group(p, x, y, s, r), 'rect', { class: 'c-body', x: -25.5, y: -38.75, width: 51, height: 77.5, rx: 5 }));
}
/* Mazo boca abajo; devuelve el texto contador para actualizarlo */
function deck(p, x, y, s, count) {
  [3, 2, 1, 0].forEach(i => use(group(p, x + i * 2.5, y + i * 2.5, s), 'card-back'));
  if (count === undefined) return null;
  el(p, 'circle', { class: 'badge', cx: x + 26 * s, cy: y - 38 * s, r: 13 });
  return text(p, x + 26 * s, y - 38 * s + 4, count, 'badge-t');
}
/* Mano apoyada. El dibujo original es una mano derecha; left = true la espeja para hacer la izquierda,
   así las dos manos de un jugador quedan con los pulgares hacia adentro */
const hand = (p, x, y, s = 1, left = false) => { const g = group(p, x, y, s); use(g, 'hand', left ? { transform: 'scale(-1 1)' } : {}); return g; };
/* Cartel redondeado, como el "¡CHIN!" */
function pill(p, str, width = 90) {
  const g = group(p);
  el(g, 'rect', { class: 'pill', x: -width / 2, y: -15, width, height: 30, rx: 15 });
  text(g, 0, 5, str, 'pill-t');
  return g;
}
/* Ícono de Google dentro del dibujo */
const icon = (p, x, y, name, cls = 'acc') => text(p, x, y, name, 'ic mv ' + cls);
/* Círculo numerado */
function badge(p, x, y, n, cls = '') {
  const g = group(p, x, y);
  el(g, 'circle', { class: 'badge ' + cls, r: 12 });
  text(g, 0, 4, n, 'badge-t');
  return g;
}
const show = (node, on = true) => { node.style.opacity = on ? 1 : 0; };
/* Pila de fichas planas (2D): rectángulos de bordes redondeados apilados. La usan la partida de ejemplo y el marcador.
   De abajo hacia arriba: normales del color del jugador, blancas y negras. La negra vale 5 puntos y por eso
   es 5 veces más alta: la altura de la pila siempre equivale a los puntos.
   Devuelve set(normales, blancas, negras, altoDeUnPunto, ritmo), que informa dónde quedó la punta de la pila.
   Con ritmo 0 acomoda sin animar; con otro número, las que llegan caen y rebotan y las que se van salen volando */
function chipStack(parent, x, base, a, color) {
  const layers = [0, 1, 2].map(() => el(parent, 'g'));
  const chips = [[], [], []], before = [0, 0, 0];
  const fills = [color, '--c-chip-white', '--c-chip-black'];
  /* Posición de una ficha; el origen es el centro de su base, así el aplastón del rebote queda apoyado */
  const at = (y, sx = 1, sy = 1, r = 0, dx = 0) => `translate(${x + dx}px, ${y}px) rotate(${r}deg) scale(${sx}, ${sy})`;
  const draw = (g, h, i) => {
    const gap = Math.min(1.6, h * .25), tall = h - gap;
    g.replaceChildren();
    el(g, 'rect', { class: 'coin', x: -a, y: -tall, width: 2 * a, height: tall, rx: Math.min(tall / 2, 7), style: `fill: var(${fills[i]})` });
    if (i === 2 && tall > 11) text(g, 0, -tall / 2 + 4, '5', 'coin-t');
  };
  /* Caída con gravedad: baja estirada y girada, se aplasta al tocar, rebota y se asienta */
  const fall = (g, to, side, wait, rate) => g.animate([
    { transform: at(-12, .85, 1.5, side * 9), opacity: 0, easing: 'cubic-bezier(.5, 0, 1, .6)' },
    { opacity: 1, offset: .14 },
    { transform: at(to), offset: .56, easing: 'ease-out' },
    { transform: at(to, 1.2, .5), offset: .66, easing: 'ease-out' },
    { transform: at(to - 14, .94, 1.14, -side * 3), offset: .8, easing: 'ease-in' },
    { transform: at(to, 1.07, .84), offset: .91, easing: 'ease-out' },
    { transform: at(to) }
  ], { duration: 640 / rate, delay: wait / rate, fill: 'backwards' });
  /* La que se pierde salta hacia un costado, gira y desaparece */
  const fly = (g, from, side, wait, rate) => g.animate([
    { transform: at(from), opacity: 1, easing: 'ease-out' },
    { transform: at(from - 30, 1.05, .95, side * 16, side * a * .5), opacity: 1, offset: .35, easing: 'ease-in' },
    { transform: at(from + 45, .55, .55, side * 110, side * a * 2), opacity: 0 }
  ], { duration: 600 / rate, delay: wait / rate, fill: 'backwards' });
  /* La que sigue en la pila pero cambia de altura (porque debajo se sacaron o pusieron otras) */
  const slide = (g, from, to, wait, rate) => g.animate([
    { transform: at(from), easing: 'cubic-bezier(.5, 0, .8, .6)' },
    { transform: at(to), offset: .72, easing: 'ease-out' },
    { transform: at(to, 1.1, .8), offset: .85, easing: 'ease-out' },
    { transform: at(to) }
  ], { duration: 520 / rate, delay: wait / rate, fill: 'backwards' });

  return (n, w, k, u, rate = 0) => {
    const counts = [n, w, k];
    const added = counts.reduce((sum, c, i) => sum + Math.max(0, c - before[i]), 0);
    const removed = counts.reduce((sum, c, i) => sum + Math.max(0, before[i] - c), 0);
    /* Caen una detrás de otra, sin que una pila grande se haga eterna */
    const gapIn = Math.min(45, 620 / (added || 1)), gapOut = Math.min(40, 360 / (removed || 1));
    let y = base, incoming = 0, outgoing = 0;
    /* Las que se van salen de arriba hacia abajo: primero las negras, después blancas y normales */
    for (let i = 2; i >= 0; i--) {
      for (let j = before[i] - 1; j >= counts[i]; j--) {
        const g = chips[i][j];
        g.getAnimations().forEach(x => x.cancel());
        g.style.opacity = 0;
        if (rate) fly(g, g.top, outgoing % 2 ? 1 : -1, outgoing++ * gapOut, rate);
      }
    }
    counts.forEach((count, i) => {
      const h = i === 2 ? 5 * u : u;
      while (chips[i].length < count) chips[i].push(el(layers[i], 'g'));
      chips[i].slice(0, count).forEach((g, j) => {
        if (g.dataset.h !== String(h)) { draw(g, h, i); g.dataset.h = h; }
        const from = g.top, to = y - j * h;
        g.getAnimations().forEach(x => x.cancel());
        g.style.transform = at(to);
        g.style.opacity = 1;
        g.top = to;
        if (!rate) return;
        if (j >= before[i]) fall(g, to, j % 2 ? 1 : -1, (removed ? 260 : 0) + incoming++ * gapIn, rate);
        else if (from !== to) slide(g, from, to, 180, rate);
      });
      before[i] = count;
      y -= count * h;
    });
    return y;
  };
}

/* Hace correr un número del valor anterior al nuevo en ms milisegundos (0: lo pone directo).
   Usa requestAnimationFrame solo mientras dura la cuenta */
function countTo(node, to, ms = 0) {
  cancelAnimationFrame(node.tween);
  const from = Number(node.dataset.v ?? to);
  node.dataset.v = to;
  if (!ms || from === to) { node.textContent = to; return; }
  node.textContent = from;
  const t0 = performance.now();
  const tick = now => {
    const k = Math.max(0, Math.min(1, (now - t0) / ms));
    node.textContent = Math.round(from + (to - from) * (1 - (1 - k) ** 3));
    if (k < 1) node.tween = requestAnimationFrame(tick);
  };
  node.tween = requestAnimationFrame(tick);
}

/* ============================================================
   2) LAS ESCENAS
   Cada una recibe el lienzo, los controles (ctl) y "narrow"
   (pantalla de celular). En celular se usa otra disposición,
   más angosta y en vertical, para que todo se lea.
   Devuelven: tamaño del lienzo, reset() (estado inicial)
   y steps: [duración en ms, explicación, acción]
   ============================================================ */
const SCENES = {

  /* Portada: se forman dos 7 y llega el ¡CHIN! */
  cover(svg, ctl, narrow) {
    const at = (wide, small) => narrow ? small : wide;
    const [L, R] = at([230, 370], [110, 220]), s = at(1.6, 1.5);
    const mid = at(300, 165);
    el(svg, 'rect', { class: 'table', x: at(90, 8), y: at(16, 12), width: at(420, 314), height: at(250, 262), rx: 22 });
    pile(svg, L, 145, s); pile(svg, R, 145, s);
    cardAt(svg, 5, 'espadas', L, 145, s);
    cardAt(svg, 7, 'oros', R, 145, s);
    const six = card(svg, 6, 'copas'), seven = card(svg, 7, 'espadas');
    put(card(svg, 1, 'copas'), at(78, 36), at(228, 236), at(1.25, .8), -18);
    put(card(svg, 12, 'bastos'), at(522, 294), at(228, 236), at(1.25, .8), 18);
    const h1 = hand(svg, L, 380, 1.5, true), h2 = hand(svg, R, 380, 1.5); // izquierda y derecha
    const chin = pill(svg, '¡CHIN!');
    return {
      size: at([600, 300], [330, 290]),
      reset() {
        put(six, at(120, 40), 360, s, -30, 0); put(seven, at(120, 40), 360, s, -30, 0);
        put(h1, L, 380, 1.4, 0, 0); put(h2, R, 380, 1.4, 0, 0);
        put(chin, mid, 45, .3, 0, 0);
      },
      steps: [
        [1400, 'Dos carriles en el centro: se juega en escalera.'],
        [1200, 'Sobre el 5 va un 6…', () => put(six, L, 145, s)],
        [1400, '…y sobre el 6, un 7. ¡Los dos carriles muestran un 7!', () => put(seven, L, 145, s)],
        [800, 'Una mano en cada carril…', () => { put(h1, L, 175, at(1.5, 1.4)); put(h2, R, 175, at(1.5, 1.4)); }],
        [2600, '…y a gritar «¡CHIN!» antes que tu rival.', () => put(chin, mid, at(45, 42), 1.15)]
      ]
    };
  },

  /* Materiales: las cartas se reparten y se dan vuelta una por una (en celular, en dos filas) */
  materials(svg, ctl, narrow) {
    const list = [[1, 'oros', 'Oros'], [3, 'copas', 'Copas'], [5, 'espadas', 'Espadas'], [7, 'bastos', 'Bastos'],
                  [10, 'copas', 'Sota'], [11, 'espadas', 'Caballo'], [12, 'oros', 'Rey'], ['C', '', 'Comodín']];
    const x = i => narrow ? 45 + (i % 4) * 80 : 48 + i * 72;
    const y = i => narrow ? 58 + Math.floor(i / 4) * 138 : 62;
    const cards = list.map(([n, s]) => card(svg, n, s, false));
    const labels = list.map((d, i) => text(svg, x(i), y(i) + 68, d[2], 'mut'));
    const captions = ['Oros: este es el 1.', 'Copas: este es el 3.', 'Espadas: este es el 5.', 'Bastos: este es el 7.',
                      'La sota vale 10.', 'El caballo vale 11.', 'El rey vale 12.', 'El comodín: solo hay 2 en todo el mazo.'];
    return {
      size: narrow ? [330, 275] : [600, 145],
      reset() { cards.forEach(c => { put(c, narrow ? 165 : 300, narrow ? 125 : 62, 1.15); flip(c, false); highlight(c, false); }); labels.forEach(l => show(l, false)); },
      steps: [
        [1200, 'Un solo mazo de 50 cartas españolas.', () => cards.forEach((c, i) => put(c, x(i), y(i), 1.15))],
        ...cards.map((c, i) => [900, captions[i], () => { cards.forEach(o => highlight(o, false)); highlight(c, true); flip(c, true); show(labels[i]); }]),
        [2400, 'Cuatro palos, tres figuras y el comodín.', () => cards.forEach(c => highlight(c, false))]
      ]
    };
  },

  /* La mesa: reparto paso a paso y cuenta regresiva */
  setup(svg, ctl, narrow) {
    const at = (wide, small) => narrow ? small : wide;
    const mid = at(300, 165), [cL, cR] = at([250, 350], [115, 215]);
    const theirX = i => at(220 + i * 70, 120 + i * 56), mineX = i => at(160 + i * 70, 57 + i * 72);
    const theirDeck = at([110, 95], [48, 90]), myDeck = at([490, 450], [165, 570]);
    const theirS = at(1.05, .95), mineS = at(1.05, 1.1), deckS = at(1.05, .85), midY = at(280, 270);
    el(svg, 'rect', { class: 'table', x: at(40, 4), y: 6, width: at(520, 322), height: at(552, 632), rx: 20 });
    text(svg, mid, 30, 'RIVAL', 'title'); text(svg, mid, at(205, 198), 'CARRILES CENTRALES', 'title'); text(svg, mid, at(546, 630), 'TÚ', 'title');
    el(svg, 'line', { class: 'divider', x1: at(60, 20), y1: at(172, 168), x2: at(540, 310), y2: at(172, 168) });
    el(svg, 'line', { class: 'divider', x1: at(60, 20), y1: at(380, 392), x2: at(540, 310), y2: at(380, 392) });
    text(svg, theirDeck[0], at(158, 150), 'Su mazo', 'mut');
    text(svg, at(490, 236), at(520, 575), 'Tu mazo', 'mut');
    text(svg, at(265, 165), at(520, 510), 'Tus 4 espacios (boca arriba)', 'mut');
    text(svg, cL, at(350, 335), 'Izquierdo', 'mut'); text(svg, cR, at(350, 335), 'Derecho', 'mut');
    /* En celular la aclaración va en dos renglones */
    if (narrow) { text(svg, mid, 362, 'Una carta boca abajo por jugador,', 'mut'); text(svg, mid, 379, 'con la mano encima', 'mut'); }
    else text(svg, 300, 372, 'Una carta boca abajo por jugador, con la mano encima', 'mut');
    const make = list => list.map(([n, s]) => card(svg, n, s, false));
    const theirs = make([[2, 'bastos'], [10, 'copas'], [7, 'oros'], [4, 'espadas']]);
    const mine = make([[5, 'copas'], [1, 'espadas'], [12, 'bastos'], [8, 'oros']]);
    const center = make([[9, 'copas'], [3, 'bastos']]);
    const theirCount = deck(svg, ...theirDeck, deckS, 25), myCount = deck(svg, ...myDeck, deckS, 25);
    const hTheirs = hand(svg, cL, midY), hMine = hand(svg, cR, midY);
    const count = text(svg, mid, midY + 14, '', 'big');
    const counts = n => { theirCount.textContent = n; myCount.textContent = n; };
    return {
      size: at([600, 565], [330, 642]),
      reset() {
        theirs.forEach(c => { put(c, ...theirDeck, deckS, 0, 0); flip(c, false); });
        mine.forEach(c => { put(c, ...myDeck, deckS, 0, 0); flip(c, false); });
        put(center[0], ...theirDeck, 1.1, 0, 0); put(center[1], ...myDeck, 1.1, 0, 0); center.forEach(c => flip(c, false));
        put(hTheirs, cL, 120, 1, 180, 0); put(hMine, cR, 450, 1, 0, 0);
        counts(25); count.textContent = '';
      },
      steps: [
        [1600, '1 · Cada uno toma sus 25 cartas, boca abajo.'],
        ...[0, 1, 2, 3].map(i => [i < 3 ? 400 : 1400, '2 · Cuatro cartas boca arriba, sacadas desde arriba del mazo.', () => {
          put(theirs[i], theirX(i), at(95, 90), theirS); put(mine[i], mineX(i), 450, mineS);
          flip(theirs[i], true); flip(mine[i], true); counts(24 - i);
        }]),
        [1900, '3 · Cada uno pone una carta boca abajo en el centro, con la mano encima.', () => {
          put(center[0], cL, midY, 1.1); put(center[1], cR, midY, 1.1);
          put(hTheirs, cL, midY + 10, 1, 180); put(hMine, cR, midY + 10); counts(20);
        }],
        [850, '¡3…', () => count.textContent = '3'],
        [850, '…2…', () => count.textContent = '2'],
        [850, '…1!', () => count.textContent = '1'],
        [3000, 'Se dan vuelta las dos cartas centrales: la ronda comenzó.', () => {
          count.textContent = ''; put(hTheirs, cL, midY - 100, 1, 180, 0); put(hMine, cR, midY + 110, 1, 0, 0);
          center.forEach(c => flip(c, true));
        }]
      ]
    };
  },

  /* Cómo se dividen las 25 cartas */
  split(svg, ctl, narrow) {
    const at = (wide, small) => narrow ? small : wide;
    const deckPos = at([75, 62], [60, 55]), servePos = at([475, 62], [180, 55]);
    const spaces = [[5, 'copas'], [1, 'espadas'], [12, 'bastos'], [8, 'oros']].map(([n, s]) => card(svg, n, s, false));
    const serve = card(svg, 9, 'copas', false);
    const count = deck(svg, ...deckPos, 1, 25);
    const plus = [text(svg, at(137, 120), at(72, 68), '+', 'big'), text(svg, at(418, 165), at(72, 150), '+', 'big'),
                  text(svg, at(555, 265), at(75, 70), '= 25', 'big')];
    text(svg, at(78, 62), at(132, 122), 'Mazo', 'mut');
    const l1 = text(svg, at(278, 165), at(132, 256), '4 espacios, boca arriba', 'mut'), l2 = text(svg, servePos[0], at(132, 122), '1 de saque', 'mut');
    return {
      size: at([600, 145], [330, 270]),
      reset() {
        [...spaces, serve].forEach(c => { put(c, ...deckPos, 1, 0, 0); flip(c, false); });
        plus.forEach(p => show(p, false)); show(l1, false); show(l2, false); count.textContent = 25;
      },
      steps: [
        [1300, 'Empiezas con 25 cartas.'],
        ...spaces.map((c, i) => [i < 3 ? 350 : 1200, 'Cuatro van boca arriba: son tus espacios.', () => {
          put(c, at(195 + i * 55, 75 + i * 60), at(62, 194)); flip(c, true); count.textContent = 24 - i; show(l1);
        }]),
        [1500, 'Una va boca abajo al centro: la carta de saque.', () => { put(serve, ...servePos); show(l2); count.textContent = 20; }],
        [2800, '20 en el mazo + 4 en los espacios + 1 de saque = 25.', () => plus.forEach(p => show(p))]
      ]
    };
  },

  /* Escalera circular: sube, baja y se puede tocar */
  wheel(svg, ctl, narrow) {
    el(svg, 'circle', { class: 'divider', fill: 'none', cx: 200, cy: 200, r: 100 });
    el(svg, 'path', { class: 'arrow', d: 'M150 165 Q200 115 250 165', 'marker-start': 'url(#head)', 'marker-end': 'url(#head)' });
    text(svg, 200, 210, 'SUBE o BAJA', 'title'); text(svg, 200, 232, '12 y 1 se tocan', 'mut');
    const nodes = {};
    const clear = () => Object.values(nodes).forEach(g => g.classList.remove('cur', 'near'));
    const current = n => { clear(); nodes[n].classList.add('cur'); };
    const pick = n => {
      current(n);
      const low = n === 1 ? 12 : n - 1, high = n === 12 ? 1 : n + 1;
      nodes[low].classList.add('near'); nodes[high].classList.add('near');
      ctl.hold(`Sobre un ${n} puedes poner un ${low} o un ${high}. Otro ${n}, no.`);
    };
    for (let n = 1; n <= 12; n++) {
      const a = (n * 30 - 90) * Math.PI / 180, x = 200 + 155 * Math.cos(a), y = 200 + 155 * Math.sin(a);
      const g = nodes[n] = el(svg, 'g', { class: 'wheel-g', tabindex: 0, role: 'button', 'aria-label': 'Número ' + n });
      el(g, 'circle', { class: 'wheel-c', cx: x, cy: y, r: 26 });
      text(g, x, y + 6, n, 'wheel-n');
      g.addEventListener('click', () => pick(n));
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(n); } });
    }
    return {
      size: [400, 400],
      /* En celular se recorta el margen para agrandar el círculo */
      view: narrow ? '14 14 372 372' : null,
      reset: clear,
      steps: [
        [900, 'Se puede subir de uno en uno: 9…', () => current(9)],
        [650, '…10…', () => current(10)],
        [650, '…11…', () => current(11)],
        [900, '…12…', () => current(12)],
        [1500, '…¡y después del 12 viene el 1!', () => current(1)],
        [900, '…2.', () => current(2)],
        [900, 'También se puede bajar: 1…', () => current(1)],
        [1500, '…y antes del 1 viene el 12.', () => current(12)],
        [700, '11…', () => current(11)],
        [1200, '10. Sube o baja cuando quieras.', () => current(10)]
      ]
    };
  },

  /* Sobre un 6: qué vale y qué no */
  validate(svg, ctl, narrow) {
    const at = (wide, small) => narrow ? small : wide;
    const mid = at(300, 165), [x5, x7] = at([110, 490], [50, 280]), side = at(1.1, 1);
    const y6 = at(200, 222);
    const base = cardAt(svg, 6, 'copas', mid, 80, 1.15); highlight(base, true);
    text(svg, mid, 148, 'Arriba hay un 6');
    const l5 = text(svg, x5, 148, 'Vale: un 5', 'lbl ok'), l7 = text(svg, x7, 148, 'Vale: un 7', 'lbl ok');
    const l6 = text(svg, at(420, 265), at(212, 250), 'No vale: otro 6', 'lbl no');
    const five = card(svg, 5, 'oros'), seven = card(svg, 7, 'espadas'), six = card(svg, 6, 'bastos');
    const mark = icon(svg, 0, 0, 'check_circle', 'ok');
    const okPos = at([365, 55], [227, 55]), noPos = at([355, 200], [225, 215]);
    const verdict = (name, cls, pos = okPos) => { mark.textContent = name; mark.setAttribute('class', 'ic mv ' + cls); put(mark, ...pos, 1.4); };
    const off = () => put(mark, ...okPos, .2, 0, 0);
    return {
      size: at([600, 245], [330, 270]),
      reset() { put(five, x5, 80, side); put(seven, x7, 80, side); put(six, mid, y6, 1.1); off(); [l5, l7, l6].forEach(l => show(l, false)); },
      steps: [
        [1200, 'Arriba del carril hay un 6.'],
        [1600, 'Un 5 vale: es un número menos.', () => { put(five, mid, 80, 1.15, -6); verdict('check_circle', 'ok'); show(l5); }],
        [900, 'Ahora probemos con un 7…', () => { put(five, x5, 80, side); off(); }],
        [1600, 'Un 7 vale: es un número más.', () => { put(seven, mid, 80, 1.15, 6); verdict('check_circle', 'ok'); show(l7); }],
        [900, '¿Y otro 6?', () => { put(seven, x7, 80, side); off(); }],
        [800, '¿Y otro 6?', () => put(six, mid, at(118, 128), 1.1, 8)],
        [2600, 'No: nunca se repite el número. La carta vuelve.', () => { put(six, mid, y6, 1.1); verdict('cancel', 'no', noPos); show(l6); }]
      ]
    };
  },

  /* Cada carta va a su carril */
  lanes(svg, ctl, narrow) {
    const at = (wide, small) => narrow ? small : wide;
    const [L, R] = at([190, 410], [90, 240]), homeY = at(232, 235), size = at(1.1, 1.05);
    /* En celular los títulos se abrevian para que no se toquen */
    text(svg, L, 20, at('CARRIL IZQUIERDO', 'CARRIL IZQ.'), 'title'); text(svg, R, 20, at('CARRIL DERECHO', 'CARRIL DER.'), 'title');
    text(svg, at(300, 165), at(290, 298), 'Tus cartas en los espacios', 'mut');
    const paths = at(['M70 190 Q80 110 148 98', 'M197 190 L192 145', 'M403 190 L408 145', 'M530 190 Q520 110 452 98'],
                     ['M40 190 Q36 118 52 102', 'M116 190 L104 147', 'M214 190 L226 147', 'M290 190 Q294 118 278 102'])
      .map(d => el(svg, 'path', { class: 'arrow', d, 'marker-end': 'url(#head)' }));
    pile(svg, L, 84, 1.2); pile(svg, R, 84, 1.2);
    cardAt(svg, 6, 'copas', L, 84, 1.2); cardAt(svg, 12, 'oros', R, 84, 1.2);
    const home = at([70, 200, 400, 530], [42, 122, 208, 288]), target = [L, L, R, R];
    const cards = [[5, 'bastos'], [7, 'oros'], [11, 'copas'], [1, 'espadas']].map(([n, s]) => card(svg, n, s));
    const captions = ['El 5 va al carril izquierdo: 6 − 1.', 'El 7 también: 6 + 1.', 'El 11 va al carril derecho: 12 − 1.', 'Y el 1 también va al derecho: el 12 y el 1 se conectan.'];
    const arrows = on => paths.forEach((p, i) => p.setAttribute('class', 'arrow ' + (on === -1 ? '' : i === on ? 'on' : 'off')));
    const back = i => { put(cards[i], home[i], homeY, size); arrows(-1); };
    return {
      size: at([600, 300], [330, 308]),
      reset() { cards.forEach((c, i) => put(c, home[i], homeY, size)); arrows(-1); },
      steps: [
        [1400, 'Arriba hay un 6 y un 12. ¿Dónde va cada carta?'],
        ...cards.flatMap((c, i) => [
          [1500, captions[i], () => { arrows(i); put(c, target[i], 84, 1.2, i % 2 ? 7 : -7); }],
          [700, captions[i], () => back(i)]
        ]),
        [1800, 'Los carriles son compartidos: cualquiera de los dos puede jugar en cualquiera.']
      ]
    };
  },

  /* CHIN: las dos manos a la vez contra una y después la otra (en celular, un panel arriba del otro) */
  chin(svg, ctl, narrow) {
    const x = narrow ? [117, 213, 117, 213] : [105, 201, 399, 495];
    const top = i => narrow && i > 1 ? 276 : 0; // altura extra del segundo panel en celular
    el(svg, 'rect', { class: 'zone z-green', x: narrow ? 10 : 16, y: 8, width: narrow ? 310 : 274, height: 264 });
    el(svg, 'rect', { class: 'zone z-orange', x: 310 - (narrow ? 300 : 0), y: 8 + top(2), width: narrow ? 310 : 274, height: 264 });
    x.forEach((px, i) => cardAt(svg, 8, i % 2 ? 'bastos' : 'copas', px, 130 + top(i), 1.5));
    const later = group(svg, x[3], 150 + top(3));
    el(later, 'circle', { class: 'slot', r: 30 }); text(later, 0, 5, 'luego', 'mut');
    const hands = x.map((px, i) => hand(svg, px, 250 + top(i), 1.3, i % 2 === 0)); // en cada par: izquierda y derecha
    const chin = pill(svg, '¡CHIN!'), chinX = narrow ? 165 : 153;
    const one = badge(svg, x[2], 40 + top(2), 1, 'warn'), two = badge(svg, x[3], 40 + top(3), 2, 'warn');
    icon(svg, narrow ? 36 : 46, 258, 'check_circle', 'ok'); icon(svg, narrow ? 36 : 336, 258 + top(2), 'warning', 'warn');
    text(svg, narrow ? 175 : 165, 253, 'Las dos manos a la vez'); text(svg, narrow ? 175 : 460, 253 + top(2), 'Primero una, después otra');
    const land = i => put(hands[i], x[i], 160 + top(i), 1.3);
    const [first, second] = narrow ? ['Arriba', 'Abajo'] : ['A la izquierda', 'A la derecha'];
    return {
      size: narrow ? [330, 556] : [600, 280],
      reset() {
        hands.forEach((h, i) => put(h, x[i], 250 + top(i), 1.3, 0, 0));
        put(chin, chinX, 40, .3, 0, 0); show(later, true); put(one, x[2], 40 + top(2), .2, 0, 0); put(two, x[3], 40 + top(3), .2, 0, 0);
      },
      steps: [
        [1300, 'Aparecen dos 8: hay oportunidad de CHIN.'],
        [800, first + ', las dos manos caen a la vez…', () => { land(0); land(1); land(2); put(one, x[2], 40 + top(2)); }],
        [1500, '…y ya puede gritar «¡CHIN!».', () => put(chin, chinX, 40, 1.1)],
        [1200, second + ' recién ahora llega la segunda mano.', () => { land(3); show(later, false); put(two, x[3], 40 + top(3)); }],
        [2600, 'Está permitido, pero le regalas tiempo a tu rival.']
      ]
    };
  },

  /* Consecuencia del CHIN: el rival se lleva los carriles y se hace un saque */
  consequence(svg, ctl, narrow) {
    const at = (wide, small) => narrow ? small : wide;
    const mid = at(300, 165), [L, R] = at([250, 350], [115, 215]);
    const chinPos = at([500, 170], [165, 113]);
    text(svg, at(90, 55), 56, 'RIVAL', 'title'); text(svg, at(90, 55), 290, 'TÚ', 'title');
    el(svg, 'rect', { class: 'slot', x: L - 31, y: 123, width: 62, height: 92, rx: 7 });
    el(svg, 'rect', { class: 'slot', x: R - 31, y: 123, width: 62, height: 92, rx: 7 });
    const left = [0, 1, 2, 3, 4].map(i => card(svg, 8, 'copas', i === 4));
    const right = [0, 1, 2, 3].map(i => card(svg, 8, 'bastos', i === 3));
    const all = [...left, ...right];
    const serve = [card(svg, 3, 'espadas', false), card(svg, 10, 'oros', false)];
    const theirs = deck(svg, mid, 55, 1, 12), mine = deck(svg, mid, 285, 1, 11);
    const h = [hand(svg, L, 380, 1.15, true), hand(svg, R, 380, 1.15)]; // tus dos manos
    const chin = pill(svg, '¡CHIN!');
    const hideHands = () => h.forEach((n, i) => put(n, i ? R : L, 380, 1.15, 0, 0));
    return {
      size: at([600, 340], [330, 340]),
      reset() {
        all.forEach(c => c.style.transitionDelay = '0s');
        left.forEach((c, i) => { put(c, L - 8 + i * 2, 161 + i * 2, 1.15); flip(c, i === 4); });
        right.forEach((c, i) => { put(c, R - 8 + i * 2, 163 + i * 2, 1.15); flip(c, i === 3); });
        put(serve[0], mid, 55, 1.15, 0, 0); put(serve[1], mid, 285, 1.15, 0, 0); serve.forEach(c => flip(c, false));
        hideHands(); put(chin, ...chinPos, .3, 0, 0);
        theirs.textContent = 12; mine.textContent = 11;
      },
      steps: [
        [1600, 'Hay dos 8 arriba. Entre los dos carriles hay 9 cartas.'],
        [1400, 'Tú haces CHIN primero.', () => { h.forEach((n, i) => put(n, i ? R : L, 185, 1.15)); put(chin, ...chinPos, 1.1); }],
        [1600, 'Tu rival se lleva todas las cartas de los dos carriles…', () => {
          hideHands(); put(chin, ...chinPos, .3, 0, 0);
          all.forEach((c, i) => { c.style.transitionDelay = `calc(${i * 48}ms / var(--vel, 1))`; flip(c, false); put(c, mid, 55, 1); });
          theirs.textContent = 21;
        }],
        [1200, '…y las pone al fondo de su mazo.', () => all.forEach(c => c.style.opacity = 0)],
        [1400, 'Con los carriles vacíos, se hace un saque.', () => {
          put(serve[0], L, 169, 1.15); put(serve[1], R, 169, 1.15); theirs.textContent = 20; mine.textContent = 10;
        }],
        [2800, '¡3, 2, 1! Se dan vuelta y se sigue jugando.', () => serve.forEach(c => flip(c, true))]
      ]
    };
  },

  /* Comodín: levantar, decir el número y recién ahí tirar (en celular, tres paneles en vertical) */
  joker(svg, ctl, narrow) {
    const at = (wide, small) => narrow ? small : wide;
    const zones = [0, 1, 2].map(i => el(svg, 'rect', { class: 'zone z-plain', x: at(10 + i * 200, 10), y: at(8, 8 + i * 158), width: at(180, 310), height: at(232, 150) }));
    [['Levántalo a la', 'altura del pecho'], ['Di en voz alta', 'el número'], ['Recién ahí,', 'tíralo al carril']]
      .forEach((lines, i) => {
        badge(svg, at(30 + i * 200, 30), at(28, 28 + i * 158), i + 1);
        lines.forEach((l, j) => text(svg, at(100 + i * 200, 232), at(205, 80 + i * 158) + j * 19, l));
      });
    /* Posiciones de cada momento */
    const rest = at([90, 130], [95, 96]), lifted = at([90, 96], [95, 80]), lane = at([500, 108], [95, 402]);
    const upPos = at([148, 100], [153, 92]), sayPos = at([300, 76], [112, 204]), voicePos = at([300, 165], [112, 292]);
    const away = at([650, 200], [420, 402]), worthPos = at([500, 42], [95, 344]);
    const up = icon(svg, 0, 0, 'swap_vert');
    const voice = icon(svg, 0, 0, 'record_voice_over');
    const say = pill(svg, '«¡SIETE!»', 120);
    pile(svg, ...lane, 1.2); cardAt(svg, 6, 'copas', ...lane, 1.2);
    const joker = card(svg, 'C'), eight = card(svg, 8, 'oros');
    const worth = pill(svg, 'vale 7', 74);
    const active = i => zones.forEach((z, k) => z.classList.toggle('on', k === i));
    return {
      size: at([600, 250], [330, 482]),
      reset() {
        active(-1); put(joker, ...rest, 1.2); put(up, ...upPos, 1, 0, 0); put(say, ...sayPos, .3, 0, 0);
        put(voice, ...voicePos, 1.6, 0, .25); put(eight, ...away, 1.2, 25, 0); put(worth, ...worthPos, .3, 0, 0);
      },
      steps: [
        [1000, 'Arriba hay un 6 y no tienes ni 5 ni 7. Pero tienes un comodín.'],
        [1700, '1 · Levántalo a la altura del pecho.', () => { active(0); put(joker, ...lifted, 1.2); put(up, ...upPos, 1.2); }],
        [1900, '2 · Di en voz alta el número: «¡Siete!».', () => { active(1); put(say, ...sayPos, 1.1); put(voice, ...voicePos, 2); }],
        [1700, '3 · Recién ahí, tíralo al carril.', () => { active(2); put(up, ...upPos, 1, 0, 0); put(joker, ...lane, 1.2, 9); }],
        [1500, 'Ahora ese comodín vale 7…', () => put(worth, ...worthPos, 1)],
        [2600, '…y la escalera sigue a partir de él: por ejemplo, con un 8.', () => put(eight, ...lane, 1.2, -6)]
      ]
    };
  },

  /* Saque en tres momentos */
  saque(svg, ctl, narrow) {
    const at = (wide, small) => narrow ? small : wide;
    const [L, R] = at([235, 365], [100, 230]), mid = at(300, 165);
    /* En celular los títulos de los pasos son cortos; la explicación completa va debajo */
    const names = at(['Boca abajo, mano encima', 'Cuenta regresiva', 'Se dan vuelta'], ['Boca abajo', '3, 2, 1', 'Se dan vuelta']);
    const heads = names.map((n, i) => { const g = el(svg, 'g'), x = at(100 + i * 200, 55 + i * 110); badge(g, x, 20, i + 1); text(g, x, 52, n); return g; });
    const active = i => heads.forEach((g, k) => g.setAttribute('class', k === i ? '' : 'dim'));
    pile(svg, L, 160, 1.35); pile(svg, R, 160, 1.35);
    cardAt(svg, 4, 'oros', L, 160, 1.35); cardAt(svg, 7, 'espadas', R, 160, 1.35);
    const a = card(svg, 3, 'bastos', false), b = card(svg, 9, 'copas', false);
    /* El saque lo hacen los dos: la carta y la mano del rival entran desde arriba (mano girada) y las tuyas desde abajo */
    const ha = hand(svg, 0, 0, 1.2), hb = hand(svg, 0, 0, 1.2);
    const [whoL, whoR] = at([165, 435], [36, 294]);
    text(svg, whoL, 120, 'Rival', 'title'); text(svg, whoR, 212, 'Tú', 'title');
    const count = text(svg, mid, 176, '', 'big');
    const [outL, outR] = at([80, 520], [20, 310]);
    const away = () => { put(ha, outL, -80, 1.2, 180, 0); put(hb, outR, 320, 1.2, 0, 0); };
    return {
      size: at([600, 250], [330, 240]),
      reset() {
        active(-1); put(a, outL, -80, 1.35, -20, 0); put(b, outR, 300, 1.35, 20, 0); flip(a, false); flip(b, false);
        away(); count.textContent = '';
      },
      steps: [
        [1000, 'Nadie puede (o quiere) tirar: hay saque.'],
        [1600, '1 · Cada jugador pone una carta boca abajo sobre un carril, con la mano encima.', () => {
          active(0); put(a, L, 156, 1.35); put(b, R, 156, 1.35); put(ha, L, 140, 1.2, 180); put(hb, R, 172, 1.2);
        }],
        [850, '2 · Cuenta regresiva: 3…', () => { active(1); count.textContent = '3'; }],
        [850, '2 · Cuenta regresiva: 2…', () => count.textContent = '2'],
        [850, '2 · Cuenta regresiva: 1…', () => count.textContent = '1'],
        [3000, '3 · Se dan vuelta: las nuevas quedan encima de las que ya estaban.', () => {
          active(2); count.textContent = ''; away(); flip(a, true); flip(b, true);
        }]
      ]
    };
  },

  /* Muerte Súbita: se mezclan las cartas del centro */
  sudden(svg, ctl, narrow) {
    const at = (wide, small) => narrow ? small : wide;
    const mid = at(300, 165), [me, rival] = at([80, 520], [45, 285]), [L, R] = at([250, 350], [125, 205]);
    const final = at(1.3, 1.2);
    text(svg, me, 268, 'Tú', 'title'); text(svg, rival, 268, 'Rival', 'title');
    const faces = [[4, 'oros'], [6, 'bastos'], [9, 'copas'], [2, 'copas'], [11, 'espadas'], [7, 'oros']];
    const cards = faces.map(([n, s]) => card(svg, n, s));
    const mix = icon(svg, 0, 0, 'shuffle');
    const mine = cards[3], theirs = cards[4];
    const rest = cards.filter(c => c !== mine && c !== theirs);
    const shuffle = dir => cards.forEach((c, i) => put(c, mid + dir * (i % 2 ? 26 : -26), 110, 1.15, dir * (i % 2 ? 12 : -12)));
    return {
      size: at([600, 285], [330, 285]),
      reset() {
        cards.forEach((c, i) => { const l = i < 3; put(c, mid + (l ? -55 : 55) + (i % 3) * 3, 110 + (i % 3) * 3, 1.15); flip(c, true); });
        put(mix, mid, 40, 1, 0, 0);
      },
      steps: [
        [1500, 'Nadie tiene mazo, pero los dos conservan cartas.'],
        [900, '1 · Se retiran y se mezclan las cartas centrales…', () => cards.forEach((c, i) => { flip(c, false); put(c, mid + i, 110 + i, 1.15); })],
        [450, '…y se mezclan.', () => { put(mix, mid, 40, 1.5); shuffle(1); }],
        [450, '…y se mezclan.', () => shuffle(-1)],
        [450, '…y se mezclan.', () => shuffle(1)],
        [700, '…y se mezclan.', () => cards.forEach((c, i) => put(c, mid + i, 110 + i, 1.15))],
        [1700, '2 · Una al azar a cada uno.', () => {
          put(mix, mid, 40, .3, 0, 0); put(mine, me, 200, 1.15); put(theirs, rival, 200, 1.15);
          rest.forEach((c, i) => put(c, mid + i, 50 + i, .9, 0, .45));
        }],
        [1300, '3 · Saque y se sigue: las dos al centro, boca abajo…', () => { put(mine, L, 170, final); put(theirs, R, 170, final); }],
        [2800, '…se dan vuelta y se sigue jugando.', () => { flip(mine, true); flip(theirs, true); }]
      ]
    };
  },

  /* Las 4 cartas pasan de la mesa a la mano (en celular, de arriba hacia abajo) */
  inhand(svg, ctl, narrow) {
    const at = (wide, small) => narrow ? small : wide;
    const cx = at(455, 165), fanY = at(100, 280), sayY = at(225, 412);
    const rowX = i => at(57 + i * 60, 66 + i * 66);
    text(svg, at(147, 165), at(26, 22), 'Tus espacios, sin mazo', 'title'); text(svg, cx, at(26, 210), 'Cartas en mano', 'title');
    el(svg, 'path', { class: 'arrow', d: at('M285 105 L335 105', 'M165 155 L165 185'), 'marker-end': 'url(#head)' });
    const cards = [[3, 'oros'], [8, 'bastos'], [10, 'copas'], [1, 'espadas']].map(([n, s]) => card(svg, n, s));
    const h = hand(svg, cx, fanY + 200, 1.4);
    const say = pill(svg, '«¡Cartas en mano!»', 190);
    const fan = [[-48, 10, -24], [-16, 0, -8], [16, 0, 8], [48, 10, 24]];
    return {
      size: at([600, 250], [330, 436]),
      reset() {
        cards.forEach((c, i) => { put(c, rowX(i), at(105, 95), 1.1); flip(c, true); });
        put(h, cx, fanY + 200, 1.4, 0, 0); put(say, cx, sayY, .3, 0, 0);
      },
      steps: [
        [1500, 'Se acabó el mazo: tus cartas siguen en la mesa.'],
        [1500, 'Puedes levantarlas, como en el 150.', () => {
          cards.forEach((c, i) => put(c, cx + fan[i][0], fanY + fan[i][1], 1.15, fan[i][2])); put(h, cx, fanY + 60, 1.4);
        }],
        [1800, 'Tienes que decir «Cartas en mano».', () => put(say, cx, sayY, 1)],
        [1800, 'Tu rival solo ve el dorso: no puede anticipar tu jugada.', () => cards.forEach(c => flip(c, false))],
        [2200, 'Tú, en cambio, las ves perfectamente.', () => cards.forEach(c => flip(c, true))]
      ]
    };
  },

  /* MITI: 13 cartas repartidas una por una (en celular, contadas en dos filas) */
  miti(svg, ctl, narrow) {
    const at = (wide, small) => narrow ? small : wide;
    const [L, R] = at([200, 400], [95, 235]), pileY = at(90, 75);
    const gx = at([135, 345, 485], [60, 175, 275]), lblY = at(318, 318);
    const slots = [0, 1, 2].map(() => el(svg, 'g'));
    text(slots[0], gx[0], lblY, at('Culpable (fondo del mazo)', 'Culpable'));
    text(slots[1], gx[1], lblY, at('Carril izquierdo', 'Carril izq.'));
    text(slots[2], gx[2], lblY, at('Carril derecho', 'Carril der.'));
    const small = Array.from({ length: 13 }, () => { const g = group(svg); use(g, 'card-back'); return g; });
    const tops = [cardAt(svg, 4, 'oros', 0, 0), cardAt(svg, 9, 'copas', 0, 0)];
    const bL = at([170, 40], [45, 40]), bR = at([450, 40], [290, 40]);
    const nL = badge(svg, ...bL, 7), nR = badge(svg, ...bR, 6);
    const eq = text(svg, at(300, 165), at(190, 200), '', 'big');
    const res = [text(slots[0], gx[0], 340, '6 cartas', 'mut'), text(slots[1], gx[1], 340, '3 cartas', 'mut'), text(slots[2], gx[2], 340, '3 cartas', 'mut')];
    const extra = small[12];
    const lined = i => at([48 + i * 42, 90], [42 + (i % 7) * 41, 50 + Math.floor(i / 7) * 62]);
    return {
      size: at([600, 350], [330, 350]),
      reset() {
        small.forEach((c, i) => { const l = i < 7, k = l ? i : i - 7; put(c, (l ? L : R) + k * 3, pileY + k * 2, 1); });
        put(tops[0], L + 18, pileY + 12, 1); put(tops[1], R + 15, pileY + 10, 1);
        put(nL, ...bL); put(nR, ...bR);
        eq.textContent = '7 + 6 = 13'; slots.forEach(g => show(g, false)); res[2].textContent = '3 cartas';
      },
      steps: [
        [1800, 'En los carriles hay 7 cartas y 6 cartas.'],
        [2000, '1 · Se juntan y se cuentan: son 13.', () => {
          tops.forEach(c => c.style.opacity = 0); put(nL, ...bL, .3, 0, 0); put(nR, ...bR, .3, 0, 0);
          small.forEach((c, i) => put(c, ...lined(i), .72));
        }],
        [2000, '2 · El total es impar: se descuenta 1 carta.', () => { put(extra, ...at([552, 42], [300, 128]), .72, 18); eq.textContent = '13 − 1 = 12'; }],
        [2200, '3 · El culpable se lleva la mitad: 6, al fondo de su mazo.', () => {
          small.slice(0, 6).forEach((c, i) => put(c, gx[0] - 13 + i * 5, 262 - i * 2, .9)); eq.textContent = '12 ÷ 2 = 6'; show(slots[0]);
        }],
        [2200, 'La otra mitad vuelve a los carriles: 3 por carril.', () => {
          small.slice(6, 9).forEach((c, i) => put(c, gx[1] - 7 + i * 7, 262 - i * 2, .9));
          small.slice(9, 12).forEach((c, i) => put(c, gx[2] - 7 + i * 7, 262 - i * 2, .9));
          eq.textContent = '6 ÷ 2 = 3'; show(slots[1]); show(slots[2]);
        }],
        [1800, 'La descontada va a uno de los dos carriles.', () => { put(extra, gx[2] + 14, 254, .9, 14); res[2].textContent = '3 + 1 cartas'; }],
        [2600, '4 · Después de un MITI, siempre se hace un saque.', () => eq.textContent = '+ saque']
      ]
    };
  },

  /* Stackear: dos 6 en un espacio y carta nueva */
  stack(svg, ctl, narrow) {
    const at = (wide, small) => narrow ? small : wide;
    const xs = at([90, 170, 250, 330], [36, 100, 164, 228]), size = at(1.15, 1.05);
    const lane = at([300, 74], [132, 74]), deckPos = at([472, 220], [292, 220]), deckS = at(1.15, .95);
    const half = at(32, 30);
    xs.forEach(x => el(svg, 'rect', { class: 'slot', x: x - half, y: 172, width: half * 2, height: 96, rx: 8 }));
    text(svg, lane[0], 18, 'Carril', 'mut'); text(svg, at(210, 132), 292, 'Tus 4 espacios', 'mut'); text(svg, deckPos[0], 292, 'Tu mazo', 'mut');
    pile(svg, ...lane, 1.1); cardAt(svg, 7, 'oros', ...lane, 1.1);
    const sixA = card(svg, 6, 'oros'), sixB = card(svg, 6, 'espadas');
    cardAt(svg, 9, 'copas', xs[2], 220, size); cardAt(svg, 2, 'bastos', xs[3], 220, size);
    const fresh = card(svg, 4, 'oros', false);
    deck(svg, ...deckPos, deckS);
    return {
      size: at([600, 300], [330, 300]),
      reset() {
        put(sixA, xs[0], 220, size); put(sixB, xs[1], 220, size); put(fresh, ...deckPos, deckS, 0, 0); flip(fresh, false);
        highlight(sixA, false); highlight(sixB, false); highlight(fresh, false);
      },
      steps: [
        [1500, 'Tienes dos 6 en tus espacios.', () => { highlight(sixA, true); highlight(sixB, true); }],
        [1500, 'Apílalos: los dos ocupan un solo espacio.', () => put(sixB, xs[0], 204, size)],
        [1600, 'El espacio libre se repone con la carta de arriba del mazo.', () => { put(fresh, xs[1], 220, size); flip(fresh, true); highlight(fresh, true); }],
        [1600, 'Ahora ves 5 cartas en 4 espacios.', () => highlight(fresh, false)],
        [1600, 'Se tira una a la vez: un 6 sobre el 7…', () => put(sixB, ...lane, 1.1, 8)],
        [2600, '…y el espacio sigue ocupado hasta que la pila se vacíe.', () => highlight(sixB, false)]
      ]
    };
  },

  /* Dónde van las manos (en celular, un caso arriba del otro) */
  hands(svg, ctl, narrow) {
    const block = [0, 1].map(i => narrow ? { x: 10, y: i * 302, w: 310 } : { x: 14 + i * 300, y: 0, w: 272 });
    const center = block.map(b => b.x + b.w / 2);
    ['CON TUS 4 ESPACIOS', 'CON CARTAS EN MANO'].forEach((t, i) => text(svg, center[i], block[i].y + 18, t, 'title'));
    block.forEach(({ x, y, w }, i) => {
      el(svg, 'rect', { class: 'zone z-red', x, y: y + 32, width: w, height: 112 });
      el(svg, 'rect', { class: 'zone z-green', x, y: y + 166, width: w, height: 124 });
      el(svg, 'line', { class: 'limit', x1: x, y1: y + 155, x2: x + w, y2: y + 155 });
      cardAt(svg, 6, 'copas', center[i] - 50, y + 80); cardAt(svg, 12, 'oros', center[i] + 34, y + 80);
    });
    const hand4 = [[5, 'espadas'], [7, 'oros'], [11, 'copas'], [1, 'espadas']];
    const mine = hand4.map(([n, s], i) => cardAt(svg, n, s, center[0] - 90 + i * 60, block[0].y + 213));
    hand4.forEach(([n, s], i) => put(card(svg, n, s), center[1] - 42 + i * 28, block[1].y + 213 + Math.abs(i - 1.5) * 6, 1, -24 + i * 16));
    const h = [hand(svg, 0, 0), hand(svg, 0, 0)];
    const no = block.map(b => text(svg, b.x + 60, b.y + 134, 'Adelante: NO', 'lbl no'));
    text(svg, center[0], block[0].y + 278, 'A la altura: SÍ', 'lbl ok'); text(svg, center[1], block[1].y + 278, 'Misma altura: SÍ', 'lbl ok');
    const cross = [icon(svg, 0, 0, 'cancel', 'no'), icon(svg, 0, 0, 'cancel', 'no')];
    const rest = () => { put(h[0], center[0] - 88, block[0].y + 225); put(h[1], center[1], block[1].y + 232); };
    const front = i => put(h[i], center[i] + 82, block[i].y + 82);
    const marks = on => {
      no.forEach(n => n.style.opacity = on ? 1 : .35);
      cross.forEach((c, i) => put(c, block[i].x + block[i].w - 26, block[i].y + 100, on ? 1 : .3, 0, on ? 1 : 0));
    };
    return {
      size: narrow ? [330, 596] : [600, 300],
      reset() { rest(); marks(false); put(mine[1], center[0] - 30, 213); },
      steps: [
        [1800, 'Las manos esperan a la altura de tus 4 cartas.'],
        [1800, 'Nunca por delante.', () => { front(0); front(1); marks(true); }],
        [1600, 'Vuelven a su altura, encima de las cartas o algo detrás.', () => { rest(); marks(false); }],
        [1300, 'Solo se pasa el límite para tirar una carta o hacer CHIN.', () => { put(mine[1], center[0] - 50, 80, 1, -8); put(h[0], center[0] - 42, 112); }],
        [2000, 'Solo se pasa el límite para tirar una carta o hacer CHIN.', () => rest()]
      ]
    };
  },

  /* Ejemplo de partida: cada barra es una pila de fichas planas del color del jugador */
  match(svg, ctl, narrow) {
    const at = (wide, small) => narrow ? small : wide;
    const rows = document.querySelectorAll('#matchTable tbody tr');
    const mid = at(300, 165), [xa, xb] = at([200, 400], [92, 238]), a = at(46, 38);
    const base = 362, u = 6, goal = base - 50 * u; // cada punto mide u de alto
    el(svg, 'line', { class: 'goal', x1: at(100, 10), y1: goal, x2: at(500, 320), y2: goal });
    text(svg, mid, goal - 8, 'Meta: 50', 'mut');
    el(svg, 'line', { class: 'floor', x1: at(100, 10), y1: base + 3, x2: at(500, 320), y2: base + 3 });
    const players = [[xa, 'Ana', '--c-chip-blue'], [xb, 'Beto', '--c-chip-red']].map(([x, name, color]) => {
      text(svg, x, base + 27, name, 'title');
      const stack = chipStack(svg, x, base, a, color);
      const value = el(svg, 'text', { class: 'title mv' });
      return (n, w, k, rate) => {
        const top = stack(n, w, k, u, rate);
        put(value, x, top - 9);
        countTo(value, n + w + 5 * k, rate ? 700 / rate : 0);
      };
    });
    /* [normales, blancas, negras] de Ana y de Beto, y la explicación de cada momento */
    const data = [
      [[10, 0, 0], [10, 0, 0], 'Los dos empiezan con 10 fichas.'],
      [[13, 0, 0], [8, 0, 0], 'Ronda 1 · apuestas 3 / 2 · gana Ana: +3.'],
      [[9, 0, 0], [16, 0, 1], 'Ronda 2 · 4 / 8 (todo) · gana Beto: +8 y una negra (+5).'],
      [[18, 0, 1], [6, 0, 1], 'Ronda 3 · 9 (todo) / 10 · gana Ana: +9 y una negra (+5).'],
      [[23, 1, 1], [1, 0, 1], 'Ronda 4 · 5 / 5 · gana Ana: +5 y una blanca (+1).'],
      [[29, 2, 1], [0, 0, 0], 'Ronda 5 · 6 / 6 (todo) · Ana: +6 y blanca (+1). Beto se quedó sin fichas.']
    ];
    const set = (counts, rate) => players.forEach((player, p) => player(...counts[p], rate));
    const mark = i => rows.forEach((r, k) => r.classList.toggle('now', k === i));
    return {
      size: at([600, 396], [330, 396]),
      /* Arranca sin fichas: en el primer paso caen las 10 de cada uno */
      reset() { set([[0, 0, 0], [0, 0, 0]], 0); mark(-1); },
      steps: data.map((d, i) => [i === 5 ? 3500 : 2100, d[2], () => {
        set(d, svg.classList.contains('no-anim') ? 0 : speed); // al saltar de paso se acomoda sin animar
        mark(i - 1);
      }])
    };
  }
};

/* ============================================================
   PALABRAS CLAVE: en el texto se convierten en enlaces a su sección
   ============================================================ */
/* [expresión, sección]. El orden importa: "CHIN ilegal" va antes que "CHIN" */
const TERMS = [
  ['CHIN ilegal(?:es)?', 's09'], ['CHIN', 's08'], ['MITI', 's13'], ['[Cc]omod[ií]n(?:es)?', 's10'],
  ['[Ss]aques?', 's11'], ['[Mm]uerte [Ss]úbita', 's11'], ['[Cc]artas en [Mm]ano', 's12'], ['[Úú]ltima [Cc]arta', 's12'],
  ['[Ss]tackear|[Aa]pil(?:ar|ando|arlas|as)', 's14'], ['ALTO|AFK', 's15'], ['[Ee]scaleras?', 's05'],
  ['[Cc]arril(?:es)?', 's07'], ['[Ff]ichas?', 's16'], ['[Aa]puestas?|[Aa]postar', 's17']
];
const termRegex = new RegExp('(?<![\\p{L}\\p{N}])(?:' + TERMS.map(t => '(' + t[0] + ')').join('|') + ')(?![\\p{L}\\p{N}])', 'gu');
/* Dónde no se ponen enlaces: títulos, controles, dibujos, herramientas y el nombre del juego (.no-term) */
const NO_TERMS = 'h1, h2, h3, a, button, label, select, option, output, svg, th, .no-term, .calc, .search, .score, .caption, .controls';
/* Recorre los textos de un bloque; own es la sección en la que está (no se enlaza a sí misma) */
function linkTerms(root, own) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) if (!walker.currentNode.parentElement.closest(NO_TERMS)) nodes.push(walker.currentNode);
  nodes.forEach(node => {
    const str = node.nodeValue, parts = [];
    let last = 0;
    for (const m of str.matchAll(termRegex)) {
      const id = TERMS[m.slice(1).findIndex(g => g !== undefined)][1];
      if (id === own) continue;
      const link = document.createElement('a');
      link.className = 'term'; link.href = '#' + id; link.textContent = m[0];
      parts.push(str.slice(last, m.index), link);
      last = m.index + m[0].length;
    }
    if (parts.length) node.replaceWith(...parts, str.slice(last));
  });
}

/* ============================================================
   3) MOTOR DE ANIMACIÓN
   Reproduce los pasos, al terminar funde a transparente,
   vuelve al inicio y repite en bucle.
   ============================================================ */
/* Velocidad base de las escenas (la que se ve como 1×): los tiempos de cada paso se dividen por este número */
const SPEED = 1.25;
const FADE = 600; // fundido entre vueltas (con SPEED dura los .48s del CSS)
const players = [];
/* Pantalla de celular: las escenas usan su disposición vertical */
const narrowQuery = matchMedia('(max-width: 640px)');

/* Velocidad que elige el lector; vale para todas las animaciones y se recuerda en el dispositivo.
   El reloj la usa para los pasos y el CSS (variable --vel) para los movimientos */
const SPEEDS = [1, 1.5, 2, .5];
let speed = 1;
try { const saved = Number(localStorage.getItem('chin-velocidad')); if (SPEEDS.includes(saved)) speed = saved; } catch (e) {}
const speedName = () => String(speed).replace('.', ',') + '×';
function paintSpeed() {
  document.documentElement.style.setProperty('--vel', speed);
  document.querySelectorAll('.controls .speed').forEach(b => {
    b.textContent = speedName();
    b.setAttribute('aria-label', `Velocidad ${speedName()}. Cambiar`);
  });
}
function nextSpeed() {
  speed = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length];
  try { localStorage.setItem('chin-velocidad', speed); } catch (e) {}
  paintSpeed();
}

/* Animación de aparición de los textos de las escenas (suben un poco mientras se ven), para que
   se note qué texto es nuevo. Usa translate y no transform para no mover lo que ubica put() */
function appear(node) {
  node.animate([{ opacity: 0, translate: '0 10px', offset: 0 }], { duration: 420 / speed, easing: 'cubic-bezier(.2, .7, .2, 1)' });
}
/* Lo que se lee en un texto del dibujo: nada si él o el grupo que lo contiene está oculto */
function shownText(node) {
  for (let n = node; n.tagName !== 'svg'; n = n.parentNode) if (n.style.opacity === '0') return '';
  return node.textContent;
}

function mount(fig) {
  /* Arma la estructura de la escena: dibujo, explicación, botones y nota */
  const narrow = narrowQuery.matches;
  const note = (narrow && fig.dataset.noteNarrow) || fig.dataset.note;
  const button = (cls, ic, tip) => `<button type="button" class="${cls}" aria-label="${tip}" data-tip="${tip}"><span class="ms">${ic}</span></button>`;
  /* Botones de paso: más grandes y con su nombre escrito */
  const stepButton = (cls, inner, label) => `<button type="button" class="step ${cls}" aria-label="${label}">${inner}</button>`;
  fig.innerHTML = `<div class="stage"><svg role="img"></svg></div>
    <div class="caption"></div>
    <div class="controls">
      ${stepButton('prev', '<span class="ms">skip_previous</span>Anterior', 'Paso anterior')}
      ${button('play', 'pause', 'Pausar')}
      ${stepButton('next', 'Siguiente<span class="ms">skip_next</span>', 'Paso siguiente')}
      <button type="button" class="speed" data-tip="Velocidad"></button>
      ${button('again', 'replay', 'Volver a empezar')}
    </div>` + (note ? `<figcaption>${note}</figcaption>` : '');
  if (note) linkTerms(fig.querySelector('figcaption'), fig.closest('section')?.id);
  const stage = fig.querySelector('.stage'), svg = fig.querySelector('svg'), caption = fig.querySelector('.caption');
  const playBtn = fig.querySelector('.play');
  /* i = paso actual; t = ms dentro del paso */
  const p = { narrow, visible: false, paused: false, held: false, t: 0, i: 0, fading: false };

  const icons = () => {
    const name = p.paused ? 'Reproducir' : 'Pausar';
    playBtn.firstElementChild.textContent = p.paused ? 'play_arrow' : 'pause';
    playBtn.setAttribute('aria-label', name);
    playBtn.dataset.tip = name;
  };
  /* Pausa la escena y muestra un texto propio (lo usa la escalera al tocar un número) */
  const hold = msg => { p.paused = p.held = true; p.fading = false; stage.classList.remove('is-fading'); say(msg); icons(); };
  /* Cambia la explicación de abajo del dibujo, con su animación de aparición */
  const say = msg => { caption.textContent = msg; appear(caption); };

  const scene = SCENES[fig.dataset.scene](svg, { hold }, narrow);
  const [w, h] = scene.size;
  svg.setAttribute('viewBox', scene.view || `0 0 ${w} ${h}`);
  svg.setAttribute('aria-label', note || scene.steps[0][1]);
  /* Si el dibujo tiene botones propios, no se lo anuncia como imagen para que los lectores de pantalla lleguen a ellos */
  if (svg.querySelector('[role="button"]')) svg.setAttribute('role', 'group');
  /* Tope de ancho para que los dibujos angostos no queden gigantes */
  if (w <= 400) svg.style.maxWidth = (narrow ? w * 1.3 : w) + 'px';
  /* Ejecuta un paso; los textos del dibujo que aparecen o cambian entran animados */
  const run = i => {
    say(scene.steps[i][1]);
    const texts = [...svg.querySelectorAll('text:not(.c-num, .c-com, .coin-t)')];
    const before = texts.map(shownText);
    scene.steps[i][2]?.();
    texts.forEach((node, k) => { const now = shownText(node); if (now && now !== before[k]) appear(node); });
  };
  /* Salta a un paso: rearma sin animar todo lo anterior y anima solo el paso elegido */
  const go = i => {
    svg.classList.add('no-anim');
    scene.reset();
    for (let k = 0; k < i; k++) scene.steps[k][2]?.();
    svg.getBoundingClientRect();
    svg.classList.remove('no-anim');
    Object.assign(p, { i, t: 0, fading: false, held: false });
    stage.classList.remove('is-fading');
    run(i);
  };
  const restart = () => go(0);
  /* Botones de paso: avanzan o retroceden de a uno y dejan la escena en pausa para mirarla */
  const stepBy = d => {
    const n = scene.steps.length;
    p.paused = true;
    go((p.i + d + n) % n);
    icons();
  };

  p.tick = dt => {
    if (!p.visible || p.paused) return;
    p.t += dt;
    if (p.fading) { if (p.t >= FADE) restart(); return; }
    if (p.t < scene.steps[p.i][0]) return;
    p.t = 0;
    if (p.i < scene.steps.length - 1) run(++p.i);
    else { p.fading = true; stage.classList.add('is-fading'); }
  };

  playBtn.addEventListener('click', () => {
    p.paused = !p.paused;
    /* Pausar justo durante el fundido dejaba el dibujo invisible: se vuelve a mostrar */
    if (p.paused && p.fading) { p.fading = false; p.t = scene.steps[p.i][0]; stage.classList.remove('is-fading'); }
    if (!p.paused && p.held) restart();
    icons();
  });
  fig.querySelector('.prev').addEventListener('click', () => stepBy(-1));
  fig.querySelector('.next').addEventListener('click', () => stepBy(1));
  fig.querySelector('.speed').addEventListener('click', nextSpeed);
  fig.querySelector('.again').addEventListener('click', () => { p.paused = false; restart(); icons(); });

  restart();
  icons();
  players.push(p);
  paintSpeed();
  return p;
}

/* Monta todas las escenas y solo anima las que se están viendo */
const watcher = new IntersectionObserver(list => list.forEach(e => e.target.player.visible = e.isIntersecting), { threshold: .25 });
/* Las escenas se montan de a una, cediendo el control entre cada una,
   para que la página responda desde el principio en celulares lentos */
const pendingScenes = [...document.querySelectorAll('.scene')];
(function mountNext() {
  const fig = pendingScenes.shift();
  if (!fig) {
    /* Si se entró con un enlace a una sección, se vuelve a ubicar con las alturas finales */
    document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
    return;
  }
  fig.player = mount(fig);
  watcher.observe(fig);
  setTimeout(mountNext);
})();

/* Al girar el celular o cambiar el ancho se vuelven a armar las escenas con la otra disposición */
function rebuild() {
  players.length = 0;
  document.querySelectorAll('.scene').forEach(fig => {
    /* Se salta lo que todavía no se montó o ya tiene la disposición correcta: así un cambio
       momentáneo de ancho (imprimir, capturas) no reinicia las animaciones */
    if (!fig.player) return;
    if (fig.player.narrow === narrowQuery.matches) { players.push(fig.player); return; }
    const seen = fig.player.visible;
    fig.player = mount(fig);
    fig.player.visible = seen;
  });
  drawChips();
}
/* Se espera a que el ancho quede quieto: cambios de un instante (imprimir, capturas) no reinician nada */
let rebuildTimer;
narrowQuery.addEventListener('change', () => {
  clearTimeout(rebuildTimer);
  rebuildTimer = setTimeout(rebuild, 250);
});

/* Reloj de las animaciones: unos 12 avisos por segundo alcanzan (el movimiento fluido lo hace el CSS)
   y gastan mucha menos batería que redibujar en cada fotograma */
let last = performance.now();
setInterval(() => {
  const now = performance.now(), dt = Math.min(now - last, 200);
  last = now;
  players.forEach(p => p.tick(dt * SPEED * speed));
}, 80);

/* ============================================================
   4) FICHAS DIBUJADAS
   ============================================================ */
function drawChips() {
  const svg = document.getElementById('chips'), narrow = narrowQuery.matches;
  svg.replaceChildren();
  svg.setAttribute('viewBox', narrow ? '0 0 330 230' : '0 0 600 120');
  /* [x, y, color, letra, color de las marcas]; en celular, blanca y negra van en una segunda fila */
  const list = [[90, 45, 'red', 'R', 'white'], [narrow ? 165 : 160, 45, 'green', 'V', 'white'], [narrow ? 240 : 230, 45, 'blue', 'A', 'white'],
                [narrow ? 100 : 380, narrow ? 160 : 45, 'white', '', 'blue'], [narrow ? 230 : 510, narrow ? 160 : 45, 'black', '', 'white']];
  list.forEach(([x, y, color, letter, marks]) => {
    const wrap = el(svg, 'g', { class: 'chip-g' });
    const g = el(wrap, 'g', { class: 'chip' });
    el(g, 'circle', { class: 'chip-body', cx: x, cy: y, r: 33, style: `fill: var(--c-chip-${color})` });
    el(g, 'circle', { class: 'chip-marks', cx: x, cy: y, r: 27, style: `stroke: var(--c-chip-${marks})` });
    el(g, 'circle', { class: 'chip-center', cx: x, cy: y, r: 19 });
    text(wrap, x, y + 6, letter, 'chip-letter');
  });
  text(svg, narrow ? 165 : 160, 108, 'Normales: roja, verde, azul', 'mut');
  text(svg, narrow ? 100 : 380, narrow ? 222 : 108, 'Blanca: vale 1', 'mut');
  text(svg, narrow ? 230 : 510, narrow ? 222 : 108, 'Negra: vale 5', 'mut');
}
drawChips();

/* ============================================================
   5) INTERFAZ: índice, tema, imprimir, apariciones, buscador y calculadora
   ============================================================ */
const toc = document.getElementById('toc'), veil = document.getElementById('tocVeil'), menuBtn = document.getElementById('menuBtn');

/* Arma el índice (lateral y el del contenido) a partir de las secciones */
document.querySelectorAll('section[data-icon]').forEach(sec => {
  const [num, title] = sec.querySelectorAll('h2 span');
  const icon = sec.dataset.icon;
  sec.querySelector('h2').insertAdjacentHTML('beforeend', `<span class="ms" aria-hidden="true">${icon}</span>`);
  const link = `<a href="#${sec.id}"><span class="n">${num.textContent}</span><span class="ms" aria-hidden="true">${icon}</span><span>${title.textContent}</span></a>`;
  toc.insertAdjacentHTML('beforeend', link);
  document.getElementById('indexList').insertAdjacentHTML('beforeend', link);
});

/* Acceso directo al marcador en el índice lateral */
toc.insertAdjacentHTML('beforeend', '<a href="#marcador"><span class="n"></span><span class="ms" aria-hidden="true">scoreboard</span><span>Marcador</span></a>');
/* Palabras clave con enlace en todas las secciones */
document.querySelectorAll('main section.sec').forEach(sec => linkTerms(sec, sec.id));

/* Panel del índice en celulares */
const setMenu = open => {
  toc.classList.toggle('open', open); veil.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.firstElementChild.textContent = open ? 'close' : 'menu';
};
menuBtn.addEventListener('click', () => setMenu(!toc.classList.contains('open')));
veil.addEventListener('click', () => setMenu(false));
toc.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

/* Marca en el índice la sección que se está leyendo y avanza la barra de progreso */
const sections = [...document.querySelectorAll('section[data-icon]')];
let current = null;
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  document.getElementById('progress').style.transform = `scaleX(${max ? scrollY / max : 0})`;
  const sec = sections.filter(s => s.getBoundingClientRect().top < innerHeight * .35).pop();
  if (sec === current) return;
  current = sec;
  toc.querySelectorAll('a').forEach(a => a.classList.toggle('active', !!sec && a.hash === '#' + sec.id));
  toc.querySelector('a.active')?.scrollIntoView({ block: 'nearest' });
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* Tema claro / oscuro: sigue al sistema hasta que se toca el switch, y lo recuerda */
const sw = document.getElementById('themeSwitch'), darkQuery = matchMedia('(prefers-color-scheme: dark)');
function syncTheme() {
  const theme = document.documentElement.dataset.theme || (darkQuery.matches ? 'dark' : 'light');
  sw.checked = theme === 'dark';
  document.getElementById('themeIcon').textContent = sw.checked ? 'dark_mode' : 'light_mode';
  /* Color de la barra del sistema (app instalada y celulares): el fondo de la página en cada tema */
  const bar = document.getElementById('themeColor');
  bar.style.color = 'var(--c-bg)';
  bar.content = getComputedStyle(bar).color;
}
sw.addEventListener('change', () => {
  const theme = sw.checked ? 'dark' : 'light';
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem('chin-tema', theme); } catch (e) {}
  syncTheme();
});
darkQuery.addEventListener('change', syncTheme);
syncTheme();

/* Imprimir el PDF: se carga oculto y se manda a imprimir.
   Si el navegador no lo permite (archivo local o celular), se abre en otra pestaña. */
const PDF = 'CHIN-Reglamento-Oficial.pdf';
document.getElementById('printBtn').addEventListener('click', () => {
  if (location.protocol === 'file:' || matchMedia('(pointer: coarse)').matches) { window.open(PDF, '_blank'); return; }
  document.getElementById('printFrame')?.remove();
  const frame = document.createElement('iframe');
  frame.id = 'printFrame';
  frame.style.cssText = 'position:fixed;width:0;height:0;border:0;visibility:hidden';
  frame.onload = () => {
    try { frame.contentWindow.focus(); frame.contentWindow.print(); }
    catch (e) { location.href = PDF; }
  };
  frame.src = PDF;
  document.body.appendChild(frame);
});

/* Aparición suave de párrafos y bloques al entrar en pantalla, escalonada */
const blocks = 'h1, h2, h3, p, li, .call, .tile, .tbl, .calc, .score, .search, figure, .features > div, .credits, .index a';
const targets = [...document.querySelectorAll('main :is(' + blocks + ')')]
  .filter(n => !n.parentElement.closest('.call, .tile, figure, .tbl, .calc, .score, .features, li'));
const revealer = new IntersectionObserver(entries => {
  entries.filter(e => e.isIntersecting).forEach((e, i) => {
    const node = e.target;
    node.style.transitionDelay = Math.min(i * 56, 448) + 'ms';
    node.classList.add('in');
    revealer.unobserve(node);
    /* Al terminar se quitan las clases para no interferir con los efectos al pasar el mouse */
    setTimeout(() => { node.classList.remove('reveal', 'in'); node.style.transitionDelay = ''; }, 1040);
  });
}, { rootMargin: '0px 0px -6% 0px' });
targets.forEach(n => { n.classList.add('reveal'); revealer.observe(n); });

/* Buscador de situaciones especiales (ignora mayúsculas y acentos) */
const plain = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
document.getElementById('search').addEventListener('input', e => {
  const q = plain(e.target.value.trim());
  let found = 0;
  document.querySelectorAll('#cases tbody tr').forEach(row => {
    row.hidden = !plain(row.textContent).includes(q);
    if (!row.hidden) found++;
  });
  document.getElementById('noCases').hidden = found > 0;
});

/* Campos de números: solo dígitos (sin "e", signos, puntos ni símbolos), también al pegar */
document.addEventListener('beforeinput', e => {
  if (e.target.matches('.num-in') && e.data && /\D/.test(e.data)) e.preventDefault();
});
document.addEventListener('input', e => {
  const input = e.target;
  if (!input.matches('.num-in')) return;
  const max = Number(input.dataset.max);
  let v = input.value.replace(/\D/g, '');
  if (v && max && Number(v) > max) v = String(max);
  if (v !== input.value) input.value = v;
}, true);
/* Botones − y + de los campos de números */
document.addEventListener('click', e => {
  const btn = e.target.closest('[data-step]');
  if (!btn) return;
  const input = btn.parentElement.querySelector('input');
  const max = Number(input.dataset.max) || 99;
  input.value = Math.max(0, Math.min(max, Number(input.value) + Number(btn.dataset.step)));
  input.dispatchEvent(new Event('input', { bubbles: true }));
});

/* Menú desplegable con la estética de la página (la lista nativa del navegador no se puede pintar).
   El <select> original queda oculto y sigue guardando el valor elegido */
function dropdown(select) {
  const wrap = document.createElement('span');
  wrap.className = 'drop';
  select.after(wrap);
  select.hidden = true;
  wrap.innerHTML = '<button type="button" aria-haspopup="listbox" aria-expanded="false"><span></span><span class="ms" aria-hidden="true">expand_more</span></button><ul role="listbox" hidden></ul>';
  wrap.prepend(select);
  const btn = wrap.querySelector('button'), list = wrap.querySelector('ul');
  const items = [...select.options].map((option, i) => {
    const li = document.createElement('li');
    li.setAttribute('role', 'option'); li.tabIndex = -1; li.textContent = option.textContent;
    li.addEventListener('click', () => choose(i));
    list.appendChild(li);
    return li;
  });
  const paint = () => {
    btn.firstElementChild.textContent = select.options[select.selectedIndex].textContent;
    items.forEach((li, i) => li.setAttribute('aria-selected', i === select.selectedIndex));
  };
  const open = on => {
    list.hidden = !on;
    btn.setAttribute('aria-expanded', on);
    if (on) items[select.selectedIndex].focus();
  };
  const choose = i => {
    select.selectedIndex = i;
    paint(); open(false); btn.focus();
    select.dispatchEvent(new Event('input', { bubbles: true }));
    select.dispatchEvent(new Event('change', { bubbles: true }));
  };
  btn.addEventListener('click', () => open(list.hidden));
  wrap.addEventListener('keydown', e => {
    const i = items.indexOf(document.activeElement), n = items.length;
    const move = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: n - 1 }[e.key];
    if (move !== undefined) {
      e.preventDefault();
      if (list.hidden) open(true); else items[(move + n) % n].focus();
    } else if ((e.key === 'Enter' || e.key === ' ') && i >= 0) { e.preventDefault(); choose(i); }
    else if (e.key === 'Escape' && !list.hidden) { e.stopPropagation(); open(false); btn.focus(); }
  });
  /* Se cierra al salir con Tab o al tocar fuera */
  wrap.addEventListener('focusout', e => { if (!wrap.contains(e.relatedTarget)) open(false); });
  paint();
}

/* Calculadora de MITI: aplica los pasos de la sección 13 */
const mitiL = document.getElementById('mitiL'), mitiR = document.getElementById('mitiR'), mitiWho = document.getElementById('mitiWho');
function miti() {
  const total = Number(mitiL.value) + Number(mitiR.value), odd = total % 2, half = (total - odd) / 2;
  const cards = n => n === 1 ? '1 carta' : n + ' cartas';
  let msg = `Total: <b>${cards(total)}</b>.` + (odd ? ' Es impar: se descuenta 1.' : '');
  /* Más cartas que las del mazo: se avisa y no se reparte */
  if (total > 50) { document.getElementById('mitiOut').innerHTML = `Total: <b>${cards(total)}</b>. <b>Revisa los números:</b> todo el mazo tiene 50 cartas.`; return; }
  if (half === 0) msg += ' No queda nada para repartir.';
  else if (mitiWho.value === '1') {
    const a = Math.ceil(half / 2), b = Math.floor(half / 2);
    msg += ` El culpable se lleva <b>${cards(half)}</b> al fondo de su mazo.` +
           ` ${a === 1 ? 'Vuelve' : 'Vuelven'} <b>${a}</b> a un carril y <b>${b || 'ninguna'}</b> al otro` +
           (odd ? ', y la descontada va a uno de ellos.' : '.');
  } else {
    msg += ` Cada jugador se lleva <b>${cards(half)}</b> al fondo de su mazo.`;
  }
  document.getElementById('mitiOut').innerHTML = msg + ' Después, saque.';
}
[mitiL, mitiR, mitiWho].forEach(n => n.addEventListener('input', miti));
dropdown(mitiWho);
miti();

/* ============================================================
   6) MARCADOR DE PARTIDA
   Anota una partida real aplicando las reglas de las secciones 16 y 17
   ============================================================ */
const board = document.getElementById('score');
const GAMES = { larga: { chips: 10, goal: 50 }, corta: { chips: 5, goal: 25 } };
const COLORS = { red: 'Roja', green: 'Verde', blue: 'Azul' };
const points = pl => pl.n + pl.w + 5 * pl.k; // blanca vale 1, negra vale 5

/* La partida se recuerda en el dispositivo */
let game = null;
try {
  const saved = JSON.parse(localStorage.getItem('chin-marcador'));
  if (saved && GAMES[saved.type] && saved.players?.length === 2 && Array.isArray(saved.log)) game = saved;
} catch (e) {}
const saveGame = () => {
  try { game ? localStorage.setItem('chin-marcador', JSON.stringify(game)) : localStorage.removeItem('chin-marcador'); } catch (e) {}
};

/* Quita puntos al que pierde: primero fichas normales, después blancas y, si hace falta, cambia una negra por 5 normales */
function pay(pl, stake) {
  let part = Math.min(pl.n, stake); pl.n -= part; stake -= part;
  part = Math.min(pl.w, stake); pl.w -= part; stake -= part;
  while (stake > 0 && pl.k > 0) {
    pl.k--;
    part = Math.min(5, stake); pl.n += 5 - part; stake -= part;
  }
}

/* Foto de la partida antes de un cambio, para poder deshacerlo */
const snapshot = () => JSON.stringify({ players: game.players, log: game.log, over: game.over });

/* Cierra una ronda: w es quién ganó (0 o 1) y bets lo que apostó cada uno (0 = todo, sin premio) */
function playRound(w, bets) {
  game.past.push(snapshot());
  const win = game.players[w], lose = game.players[1 - w], bet = bets[w];
  const allIn = bet === points(win), prize = [];
  if (bet > 0) {
    win.n += bet; prize.push('+' + bet);
    if (allIn) { win.k++; prize.push('negra (+5)'); }
  }
  win.streak++;
  if (bet > 0 && win.streak > 1) { win.w++; prize.push('blanca (+1)'); }
  pay(lose, bets[1 - w] || points(lose));
  lose.streak = 0;
  game.log.push({ bets, winner: w, prize: prize.join(', ') || 'sin premio (apostó 0)', points: game.players.map(points) });
  if (points(win) >= GAMES[game.type].goal || points(lose) === 0) game.over = w;
}

/* Formulario para empezar */
function renderSetup() {
  const player = i => `<fieldset><legend>Jugador ${i + 1}</legend>
    <div class="field"><label for="name${i}">Nombre</label><input type="text" id="name${i}" name="name${i}" maxlength="14" autocomplete="off" placeholder="Jugador ${i + 1}"></div>
    <div class="field"><span>Color de fichas</span><div class="swatches">${Object.entries(COLORS).map(([color, name]) =>
      `<label><input type="radio" name="color${i}" value="${color}"${color === ['blue', 'red'][i] ? ' checked' : ''}><span class="dot" style="background:var(--c-chip-${color})"></span>${name}</label>`).join('')}</div></div>
  </fieldset>`;
  board.innerHTML = `<form>
    <div class="field"><span id="typeLbl">Partida</span><select name="type" aria-labelledby="typeLbl"><option value="larga">Larga: 10 fichas, meta 50</option><option value="corta">Corta: 5 fichas, meta 25</option></select></div>
    <div class="score-players">${player(0)}${player(1)}</div>
    <button type="submit" class="action primary">Empezar partida</button>
  </form>`;
  const form = board.querySelector('form');
  dropdown(form.elements.type);
  /* Los dos no pueden elegir el mismo color */
  const lock = () => [0, 1].forEach(i => {
    const other = form.elements['color' + (1 - i)].value;
    form.querySelectorAll(`input[name="color${i}"]`).forEach(r => r.disabled = r.value === other);
  });
  form.addEventListener('change', lock);
  lock();
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (board.classList.contains('leaving')) return; // doble toque mientras se va el formulario
    const data = new FormData(form), type = data.get('type');
    game = {
      type, log: [], past: [], over: null,
      players: [0, 1].map(i => ({ name: data.get('name' + i).trim() || `Jugador ${i + 1}`, color: data.get('color' + i), n: GAMES[type].chips, w: 0, k: 0, streak: 0, bet: 1 }))
    };
    saveGame();
    swap(() => {
      renderGame(noChips()); // las fichas iniciales caen desde arriba
      announce('¡A jugar!', `Meta: ${GAMES[type].goal} puntos`, 'small');
      showChart();
    });
  });
}

/* ---- Animaciones del marcador ---- */
/* Fichas de cada uno antes de una acción: desde ahí se anima hasta lo nuevo */
const chipsNow = () => game.players.map(pl => ({ n: pl.n, w: pl.w, k: pl.k, total: points(pl) }));
const noChips = () => [0, 1].map(() => ({ n: 0, w: 0, k: 0, total: 0 }));

/* Vuelve a disparar una animación de styles.css aunque la clase ya estuviera puesta */
function replayClass(node, cls) {
  node.classList.remove(cls);
  node.getBoundingClientRect();
  node.classList.add(cls);
}

/* Desvanece el contenido del marcador, lo cambia y lo hace entrar */
function swap(render) {
  board.classList.add('leaving');
  setTimeout(() => {
    board.classList.remove('leaving');
    render();
    replayClass(board, 'entering');
    setTimeout(() => board.classList.remove('entering'), 800);
  }, 240);
}

/* Cartel grande en el centro de la pantalla: se ve aunque el dibujo haya quedado fuera de la vista */
function announce(title, detail = '', cls = '') {
  document.querySelector('.score-banner')?.remove();
  const box = document.createElement('div'), big = document.createElement('b'), small = document.createElement('span');
  box.className = 'score-banner ' + cls;
  big.textContent = title;
  small.textContent = detail;
  box.append(big, small);
  box.addEventListener('animationend', () => box.remove());
  document.body.append(box);
}

/* Lluvia de fichitas para el final de la partida, con el color del ganador */
function confetti(color) {
  const box = document.createElement('div');
  box.className = 'confetti';
  box.setAttribute('aria-hidden', 'true');
  const colors = ['--c-chip-' + color, '--c-accent', '--c-sky', '--c-chip-white'];
  for (let i = 0; i < 70; i++) {
    const bit = document.createElement('i');
    bit.style.cssText = `left:${Math.random() * 100}%;background:var(${colors[i % colors.length]});--dx:${Math.random() * 160 - 80}px;--turn:${Math.random() * 900 - 450}deg;animation-delay:${Math.random() * .7}s;animation-duration:${1.6 + Math.random()}s`;
    box.append(bit);
  }
  document.body.append(box);
  setTimeout(() => box.remove(), 3500);
}

/* Número que sube desde la pila (lo que ganó) o cae (lo que perdió) */
function floater(svg, x, y, str, cls) {
  const node = text(svg, x, y, str, 'float ' + cls), dir = cls === 'gain' ? -1 : 1;
  node.animate([
    { translate: '0 0', opacity: 0 },
    { translate: `0 ${dir * 12}px`, opacity: 1, offset: .2 },
    { translate: `0 ${dir * 22}px`, opacity: 1, offset: .75 },
    { translate: `0 ${dir * 40}px`, opacity: 0 }
  ], { duration: 1600, delay: 250, easing: 'ease-out', fill: 'both' }).onfinish = () => node.remove();
}

/* Marca la tarjeta del que está apostando todo (todos sus puntos, o 0, que es todo sin premio) */
function markAllIn(input) {
  const all = input.value !== '' && [0, Number(input.dataset.max)].includes(Number(input.value));
  input.closest('.score-player').classList.toggle('allin', all);
  return all;
}
/* Las fichas de un jugador saltan en ola cuando apuesta todo */
function wave(i) {
  const coins = [...board.querySelectorAll(`.score-chart g[data-p="${i}"] .coin`)].filter(c => c.parentNode.style.opacity !== '0');
  coins.forEach((coin, j) => coin.animate([{ translate: '0 0' }, { translate: '0 -10px', offset: .4 }, { translate: '0 0' }],
    { duration: 420, delay: j * Math.min(20, 500 / coins.length), easing: 'ease-out' }));
}

/* Si el dibujo quedó fuera de la pantalla, se acerca para ver caer las fichas */
const showChart = () => board.querySelector('.score-chart')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });

/* Festejo del final de la partida */
function showEnd() {
  const why = board.querySelector('.score-status').dataset.why || '';
  if (game.over === 'tie') { announce('¡Empate!', 'Partida terminada', 'champion'); return; }
  announce(`¡${game.players[game.over].name} ganó la partida!`, why, 'champion');
  confetti(game.players[game.over].color);
}

/* Anima el resultado de una ronda: cartel, tarjetas, lo que sube y lo que baja y, si terminó, el festejo */
function showRound(w, before, bets) {
  const chart = board.querySelector('.score-chart'), cards = board.querySelectorAll('.score-player');
  cards[w].classList.add('won');
  cards[1 - w].classList.add('lost');
  board.querySelector('tbody tr:last-child')?.classList.add('row-in');
  game.players.forEach((pl, i) => {
    const diff = points(pl) - before[i].total;
    if (diff) floater(chart, [152, 312][i], 150, (diff > 0 ? '+' : '−') + Math.abs(diff), diff > 0 ? 'gain' : 'loss');
  });
  const allIn = game.players.filter((pl, i) => bets[i] === 0 || bets[i] === before[i].total).map(pl => pl.name);
  if (allIn.length) replayClass(chart, 'quake');
  if (game.over !== null) showEnd();
  else announce(`¡Gana ${game.players[w].name}!`, (allIn.length ? `All in de ${allIn.join(' y ')} · ` : '') + game.log.at(-1).prize, allIn.length ? 'allin' : '');
  showChart();
}

/* Partida en curso: pilas de fichas, apuestas, botones e historial.
   from son las fichas anteriores (ver chipsNow); sin from se dibuja sin animar */
function renderGame(from) {
  const { goal } = GAMES[game.type], playing = game.over === null;
  const player = (pl, i) => `<div class="score-player" data-p="${i}">
    <span class="stamp">All in</span>
    <h4></h4><p class="score-points"><span class="total"></span> <small>puntos</small></p>
    <p class="score-detail">Normales: ${pl.n} · Blancas: ${pl.w} · Negras: ${pl.k}</p>` + (playing ? `
    <div class="field"><label for="bet${i}">Apuesta</label>
      <span class="stepper"><button type="button" data-step="-1" aria-label="Apostar una menos"><span class="ms">remove</span></button><input type="text" class="num-in bet" id="bet${i}" value="${Math.min(pl.bet, points(pl))}" data-max="${points(pl)}" maxlength="3" inputmode="numeric" pattern="[0-9]*" autocomplete="off"><button type="button" data-step="1" aria-label="Apostar una más"><span class="ms">add</span></button></span></div>
    <button type="button" class="action all">Apostar todo</button>
    <button type="button" class="action primary win"></button>` : '') + `</div>`;
  board.innerHTML = `<p class="score-status" aria-live="polite"></p>
    <svg class="score-chart" viewBox="0 0 330 330" role="img" aria-label="Fichas de cada jugador"></svg>
    <div class="score-players">${game.players.map(player).join('')}</div>
    <div class="score-actions">
      <button type="button" class="action undo"${game.past.length ? '' : ' disabled'}><span class="ms">undo</span><span>Deshacer</span></button>
      ${playing ? '<button type="button" class="action finish">Terminar partida</button>' : ''}
      <button type="button" class="action new">Partida nueva</button>
    </div>
    <div class="score-confirm" hidden><p></p><button type="button" class="action primary yes">Sí</button><button type="button" class="action no">No</button></div>
    ${game.log.length ? '<div class="tbl"><table><thead><tr><th>Ronda</th><th>Apuestas</th><th>Gana</th><th></th><th></th></tr></thead><tbody></tbody></table></div>' : ''}`;

  /* Los nombres se escriben como texto (nunca como HTML) */
  const names = game.players.map(pl => pl.name), totals = game.players.map(points);
  let status = `Ronda ${game.log.length + 1} · meta: ${goal} puntos. Anoten las apuestas y, al terminar, toquen quién ganó. Apostar 0 es apostar todo sin premio.`;
  if (game.over === 'tie') status = 'Partida terminada: empate.';
  else if (!playing) {
    const win = game.players[game.over], lose = game.players[1 - game.over];
    const why = points(win) >= goal ? 'Llegó a la meta.' : points(lose) === 0 ? `${lose.name} se quedó sin fichas.` : 'Tenía más puntos al terminar.';
    status = `¡${win.name} ganó la partida! ${why}`;
    board.querySelector('.score-status').dataset.why = why; // lo repite el cartel del final
  }
  board.querySelector('.score-status').textContent = status;
  if (from) board.querySelector('.score-status').classList.add('in');

  /* Pilas de fichas: la escala se achica si alguien pasa la meta */
  const svg = board.querySelector('.score-chart');
  const base = 290, u = 240 / Math.max(goal, ...totals, ...(from || []).map(f => f.total)), line = base - goal * u;
  el(svg, 'line', { class: 'goal', x1: 10, y1: line, x2: 320, y2: line });
  text(svg, 165, line - 6, 'Meta: ' + goal, 'mut');
  el(svg, 'line', { class: 'floor', x1: 10, y1: base + 3, x2: 320, y2: base + 3 });
  game.players.forEach((pl, i) => {
    const x = [85, 245][i];
    const stack = chipStack(el(svg, 'g', { 'data-p': i }), x, base, 42, '--c-chip-' + pl.color);
    const value = el(svg, 'text', { class: 'title mv' });
    const show = (chips, rate) => {
      put(value, x, stack(chips.n, chips.w, chips.k, u, rate) - 9);
      countTo(value, chips.total, rate ? 800 : 0);
    };
    if (from) { show(from[i], 0); svg.getBoundingClientRect(); }
    show({ n: pl.n, w: pl.w, k: pl.k, total: totals[i] }, from ? 1 : 0);
    text(svg, x, base + 28, pl.name, 'title');
  });

  board.querySelectorAll('.score-player').forEach((box, i) => {
    box.querySelector('h4').textContent = names[i];
    const total = box.querySelector('.total');
    if (from) countTo(total, from[i].total);
    countTo(total, totals[i], from ? 800 : 0);
    if (game.over === i) box.querySelector('h4').insertAdjacentHTML('beforeend', ' <span class="ms" aria-hidden="true">emoji_events</span>');
    box.classList.toggle('champ', game.over === i);
    box.classList.toggle('out', !playing && game.over !== 'tie' && game.over !== i);
    if (playing) {
      box.querySelector('.win').textContent = 'Ganó ' + names[i];
      markAllIn(box.querySelector('.bet'));
    }
  });

  if (!game.log.length) return;
  const head = board.querySelectorAll('thead th');
  head[3].textContent = names[0]; head[4].textContent = names[1];
  const body = board.querySelector('tbody');
  game.log.forEach((round, i) => {
    const row = body.insertRow();
    [i + 1, round.bets.join(' / '), `${names[round.winner]}: ${round.prize}`, ...round.points].forEach(v => row.insertCell().textContent = v);
  });
}

/* Botones del marcador (un solo oyente, porque el contenido se vuelve a dibujar) */
let pending = null, confirmTimer; // acción que espera confirmación
board.addEventListener('click', e => {
  const btn = e.target.closest('button');
  if (!btn || !game) return;
  const box = btn.closest('.score-player');
  const inputs = [...board.querySelectorAll('.bet')];
  const ask = (question, action) => {
    pending = action;
    const confirm = board.querySelector('.score-confirm');
    clearTimeout(confirmTimer);
    confirm.classList.remove('leaving');
    confirm.querySelector('p').textContent = question;
    confirm.hidden = false;
    confirm.querySelector('.no').focus();
  };
  if (btn.matches('.all')) {
    const input = box.querySelector('.bet');
    input.value = input.dataset.max;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  } else if (btn.matches('.win')) {
    const empty = inputs.filter(input => input.value === '');
    if (empty.length) {
      const status = board.querySelector('.score-status');
      status.textContent = 'Falta una apuesta: escriban las dos antes de marcar quién ganó.';
      replayClass(status, 'warn');
      empty.forEach(input => replayClass(input.parentElement, 'warn'));
      return;
    }
    const w = Number(box.dataset.p), bets = inputs.map(input => Number(input.value)), before = chipsNow();
    playRound(w, bets);
    saveGame(); renderGame(before); showRound(w, before, bets);
  } else if (btn.matches('.undo')) {
    const before = chipsNow();
    Object.assign(game, JSON.parse(game.past.pop()));
    saveGame(); renderGame(before);
    replayClass(board.querySelector('.score-players'), 'rewind');
    announce('Deshecho', '', 'small');
    showChart();
  } else if (btn.matches('.finish')) {
    ask('¿Terminar la partida ahora? Gana quien tenga más puntos.', () => {
      const before = chipsNow();
      game.past.push(snapshot());
      const [a, b] = game.players.map(points);
      game.over = a === b ? 'tie' : a > b ? 0 : 1;
      saveGame(); renderGame(before); showEnd(); showChart();
    });
  } else if (btn.matches('.new')) {
    ask('¿Borrar esta partida y empezar otra?', () => swap(() => { game = null; saveGame(); renderSetup(); }));
  } else if (btn.matches('.yes')) {
    pending?.();
    pending = null;
  } else if (btn.matches('.no')) {
    const confirm = board.querySelector('.score-confirm');
    confirm.classList.add('leaving');
    confirmTimer = setTimeout(() => { confirm.hidden = true; confirm.classList.remove('leaving'); }, 200);
  }
});
board.addEventListener('input', e => {
  if (!game || !e.target.matches('.bet')) return;
  const input = e.target, i = Number(input.closest('.score-player').dataset.p);
  game.players[i].bet = Number(input.value);
  saveGame();
  replayClass(input, 'bump');
  const was = input.closest('.score-player').classList.contains('allin');
  if (markAllIn(input) && !was) {
    announce('¡All in!', game.players[i].name + (Number(input.value) === 0 ? ' apuesta 0: todo, sin premio' : ' apuesta todo'), 'allin small');
    wave(i);
  }
});
game ? renderGame() : renderSetup();

/* ============================================================
   7) BUSCADOR DE TODO EL REGLAMENTO
   ============================================================ */
const finder = document.getElementById('finder'), finderInput = document.getElementById('finderInput');
const finderList = document.getElementById('finderList'), finderInfo = document.getElementById('finderInfo');
const searchBox = finderInput.closest('.searchbar-in'), installHelp = document.getElementById('installHelp');
/* Compara sin mayúsculas ni acentos, letra por letra (así las posiciones coinciden con el texto original) */
const norm = str => [...str].map(c => c.normalize('NFD')[0].toLowerCase()).join('');

/* Primera posición en la que word aparece al comienzo de una palabra (así "miti" no encuentra "permitido") */
function wordStart(str, word, from = 0) {
  for (let i = str.indexOf(word, from); i >= 0; i = str.indexOf(word, i + 1)) if (i === 0 || !/[\p{L}\p{N}]/u.test(str[i - 1])) return i;
  return -1;
}

/* Junta los títulos, párrafos, filas y recuadros de todas las secciones */
function pieces() {
  const out = [];
  document.querySelectorAll('section[data-icon]').forEach(sec => {
    const [num, title] = sec.querySelectorAll('h2 span');
    const label = num.textContent + ' · ' + title.textContent;
    out.push({ label, node: sec.querySelector('h2'), text: title.textContent, head: true });
    sec.querySelectorAll('h3, p, li, figcaption, tbody tr, .call > div, .tile > div, .calc h4').forEach(node => {
      if (node.parentElement.closest('li, tbody tr, .call > div, .tile > div, .score') || node.id === 'noCases') return;
      const split = node.matches('tr, .call > div, .tile > div, ol.steps li');
      const parts = split ? [...node.childNodes].map(n => n.textContent.trim()).filter(Boolean) : [node.textContent];
      out.push({ label, node, text: parts.join(node.matches('tr') ? ' — ' : ': ').replace(/\s+/g, ' ').trim() });
    });
  });
  return out;
}

/* Fragmento del texto alrededor de lo encontrado, con las coincidencias resaltadas */
function snippet(str, words) {
  const plainStr = norm(str), found = new Array(str.length).fill(false);
  words.forEach(word => {
    for (let i = wordStart(plainStr, word); i >= 0; i = wordStart(plainStr, word, i + word.length)) found.fill(true, i, i + word.length);
  });
  const from = Math.max(0, found.indexOf(true) - 40), to = Math.min(str.length, from + 140);
  const out = document.createElement('span');
  if (from) out.append('…');
  for (let i = from, j = from; i < to; i = j) {
    while (j < to && found[j] === found[i]) j++;
    if (found[i]) { const mark = document.createElement('mark'); mark.textContent = str.slice(i, j); out.append(mark); }
    else out.append(str.slice(i, j));
  }
  if (to < str.length) out.append('…');
  return out;
}

/* Muestra u oculta los resultados bajo la barra del buscador */
function showFinder(open) {
  finder.hidden = !open;
  finderInput.setAttribute('aria-expanded', open);
}

/* Cierra los resultados, va hasta el texto y lo resalta un momento */
function jumpTo(node) {
  showFinder(false);
  document.activeElement?.blur(); // en celulares esconde el teclado
  if (node.hidden) { // fila escondida por el buscador de la sección 18
    const local = document.getElementById('search');
    local.value = '';
    local.dispatchEvent(new Event('input', { bubbles: true }));
    showFinder(false);
  }
  node.scrollIntoView({ block: 'center' });
  replayClass(node, 'found');
  setTimeout(() => node.classList.remove('found'), 2600);
}

function findInRules() {
  const words = norm(finderInput.value).split(/\s+/).filter(Boolean);
  finderList.replaceChildren();
  if (words.join('').length < 2) { finderInfo.textContent = 'Escribe al menos 2 letras. Por ejemplo: MITI, saque o comodín.'; return; }
  const hits = pieces().filter(hit => { const t = norm(hit.text); return words.every(word => wordStart(t, word) >= 0); });
  hits.sort((a, b) => !!b.head - !!a.head); // primero las secciones que se llaman así
  finderInfo.textContent = hits.length === 0 ? 'No hay resultados.' : hits.length === 1 ? '1 resultado' : hits.length + ' resultados';
  hits.forEach(hit => {
    const li = document.createElement('li'), btn = document.createElement('button'), where = document.createElement('b');
    btn.type = 'button';
    where.textContent = hit.label;
    btn.append(where, snippet(hit.text, words));
    btn.addEventListener('click', () => jumpTo(hit.node));
    li.append(btn);
    finderList.append(li);
  });
}

/* La barra está siempre a la vista: los resultados se abren al tocarla (también con / o Ctrl+K) */
function openFinder() {
  if (!finder.hidden) return;
  setMenu(false);
  installHelp.hidden = true;
  showFinder(true);
  findInRules();
}
finderInput.addEventListener('focus', openFinder);
finderInput.addEventListener('click', openFinder);
finderInput.addEventListener('input', () => { showFinder(true); findInRules(); });
/* Teclado: Enter va al primer resultado, las flechas recorren la lista y Escape la cierra */
searchBox.addEventListener('keydown', e => {
  const results = [...finderList.querySelectorAll('button')], i = results.indexOf(document.activeElement);
  if (e.key === 'Escape') { e.preventDefault(); document.activeElement.blur(); showFinder(false); installHelp.hidden = true; return; }
  if (e.key === 'Enter' && e.target === finderInput) { e.preventDefault(); results[0]?.click(); }
  if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && results.length && !finder.hidden) {
    e.preventDefault();
    const next = i + (e.key === 'ArrowDown' ? 1 : -1);
    (next < 0 ? finderInput : results[Math.min(next, results.length - 1)]).focus();
  }
});
/* Se cierra al tocar fuera o al salir con el tabulador */
addEventListener('pointerdown', e => {
  if (searchBox.contains(e.target)) return;
  showFinder(false);
  installHelp.hidden = true;
});
searchBox.addEventListener('focusout', e => { if (e.relatedTarget && !searchBox.contains(e.relatedTarget)) showFinder(false); });
addEventListener('keydown', e => {
  const typing = e.target.matches('input, select, textarea');
  if ((e.key === '/' && !typing) || (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey))) { e.preventDefault(); finderInput.focus(); openFinder(); finderInput.select(); }
});
/* El botón Marcador del header lleva al marcador y lo resalta un momento */
document.getElementById('scoreBtn').addEventListener('click', () => { setMenu(false); replayClass(board, 'found'); });

/* Botón propio para borrar lo escrito en los buscadores (reemplaza la X del navegador) */
document.querySelectorAll('.search').forEach(box => {
  const input = box.querySelector('input'), clear = box.querySelector('.clear');
  input.addEventListener('input', () => clear.hidden = !input.value);
  clear.addEventListener('click', () => {
    input.value = '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.focus();
  });
});

/* ============================================================
   8) IMPRIMIR LA CHULETA Y USAR SIN INTERNET
   ============================================================ */
/* Marca la página para que al imprimir salga solo la sección 20 (ver styles.css) */
document.getElementById('cheatBtn').addEventListener('click', () => {
  document.documentElement.classList.add('print-cheat');
  window.print();
});
addEventListener('afterprint', () => document.documentElement.classList.remove('print-cheat'));

/* Instala sw.js y le pasa los archivos que usa esta página para que los guarde en el dispositivo */
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.addEventListener('message', e => {
    if (e.data === 'guardado') document.getElementById('offlineNote').hidden = false;
  });
  navigator.serviceWorker.register('sw.js')
    .then(() => navigator.serviceWorker.ready)
    /* El PDF va en la lista para que la copia guardada se actualice cuando se sube una versión nueva */
    .then(reg => reg.active.postMessage([location.href.split('#')[0], new URL(PDF, location.href).href,
      ...[...document.querySelectorAll('link[rel="stylesheet"], script[src]')].map(n => n.href || n.src)]))
    .catch(() => {});
}

/* ============================================================
   9) INSTALAR COMO APP (PWA)
   Android, Windows, etc. avisan con beforeinstallprompt cuando se puede instalar. iPhone y iPad no avisan,
   así que ahí el botón explica cómo hacerlo. Instalada, el botón no aparece
   ============================================================ */
const installBtn = document.getElementById('installBtn');
const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const apple = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let installEvent = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvent = e; installBtn.hidden = false; });
addEventListener('appinstalled', () => { installBtn.hidden = true; });
if (apple && !installed) installBtn.hidden = false;
installBtn.addEventListener('click', async () => {
  showFinder(false);
  if (!installEvent) { installHelp.hidden = !installHelp.hidden; return; }
  const event = installEvent;
  installEvent = null; // cada aviso sirve una sola vez
  event.prompt();
  await event.userChoice;
  installBtn.hidden = true;
});
