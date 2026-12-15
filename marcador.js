/* CHIN - Marcador (marcador.html): anota una partida real aplicando las reglas de las secciones 16 y 17 del
   reglamento. Usa las herramientas de comun.js (dibujo, fichas, tema y campos de números) */
const board = document.getElementById('score');
/* Tipos de partida: rápida y normal son las dos del reglamento; en la personalizada se eligen los números.
   Las claves corta/larga se mantienen para no perder las partidas ya guardadas */
const MODES = {
  corta: { name: 'Rápida', icon: 'bolt', chips: 5, goal: 25 },
  larga: { name: 'Normal', icon: 'style', chips: 10, goal: 50 },
  custom: { name: 'Personalizada', icon: 'tune' }
};
const COLORS = { red: 'Roja', green: 'Verde', blue: 'Azul' };
const points = pl => pl.n + pl.w + 5 * pl.k; // blanca vale 1, negra vale 5
const rulesOf = g => g.type === 'custom' ? g.rules : MODES[g.type];

/* Ayudas para dibujar datos con ícono. mini() es una ficha en miniatura (en lugar de un círculo de color): tipo 'n' = normal
   (toma el color del jugador o el de `color`), 'w' = blanca, 'k' = negra; big la agranda */
const icon = name => `<span class="ms" aria-hidden="true">${name}</span>`;
const LETTERS = { red: 'R', green: 'V', blue: 'A' }; // marca del centro de la ficha según su color
const mini = (type = 'n', big = false, color = '') =>
  `<span class="mchip${type === 'n' ? '' : ' ' + type}${big ? ' big' : ''}"${color ? ` style="--chip:var(--c-chip-${color});--l:'${LETTERS[color]}'"` : ''} aria-hidden="true"></span>`;
const CHIP_NAMES = { n: ['normal', 'normales'], w: ['blanca', 'blancas'], k: ['negra', 'negras'] };
/* «[ficha] 5 normales», con singular cuando es 1 */
const chipTag = (type, count) => `<span class="tag">${mini(type)}${count} ${CHIP_NAMES[type][count === 1 ? 0 : 1]}</span>`;

/* La partida se recuerda en el dispositivo */
let game = null;
try {
  const saved = JSON.parse(localStorage.getItem('chin-marcador'));
  if (saved && MODES[saved.type] && rulesOf(saved)?.goal && saved.players?.length === 2 && Array.isArray(saved.log)) game = saved;
} catch (e) {}
const saveGame = () => {
  try { game ? localStorage.setItem('chin-marcador', JSON.stringify(game)) : localStorage.removeItem('chin-marcador'); } catch (e) {}
};

/* ============================================================
   1) REGLAS
   ============================================================ */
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

/* Cierra una ronda: w es quién ganó (0 o 1) y bets lo que apostó cada uno (0 = todo, sin premio).
   En el historial se guarda también con qué fichas quedó cada uno */
function playRound(w, bets) {
  game.past.push(snapshot());
  const win = game.players[w], lose = game.players[1 - w], bet = bets[w];
  const allIn = bet === points(win), prize = [], gain = { n: 0, w: 0, k: 0 };
  if (bet > 0) {
    win.n += bet; prize.push('+' + bet); gain.n = bet;
    if (allIn) { win.k++; prize.push('negra (+5)'); gain.k = 1; }
  }
  win.streak++;
  if (bet > 0 && win.streak > 1) { win.w++; prize.push('blanca (+1)'); gain.w = 1; }
  pay(lose, bets[1 - w] || points(lose));
  lose.streak = 0;
  /* gain son las fichas que ganó (se dibujan en miniatura); prize es el mismo dato en texto, para las rondas guardadas antes */
  game.log.push({
    bets, winner: w, gain, prize: prize.join(', ') || 'sin premio (apostó 0)',
    points: game.players.map(points), chips: game.players.map(({ n, w: white, k }) => ({ n, w: white, k }))
  });
  if (points(win) >= rulesOf(game).goal || points(lose) === 0) game.over = w;
}

/* ============================================================
   2) ANTES DE EMPEZAR: tipo de partida y jugadores
   ============================================================ */
function renderModes() {
  board.innerHTML = `<h2>¿Qué partida quieren jugar?</h2><div class="modes">` + Object.entries(MODES).map(([key, m]) =>
    `<button type="button" class="mode" data-mode="${key}">${icon(m.icon)}<b>${m.name}</b>
      <span class="facts"><span class="fact">${icon('poker_chip')}Fichas: ${m.chips || 'a elección'}</span><span class="fact">${icon('emoji_events')}Meta: ${m.goal || 'a elección'}</span></span></button>`
  ).join('') + '</div>';
}

function renderPlayers(mode) {
  const m = MODES[mode];
  const player = i => `<fieldset><legend>${icon('person')}Jugador ${i + 1}</legend>
    <div class="field"><label for="name${i}">Nombre</label><input type="text" id="name${i}" name="name${i}" maxlength="14" autocomplete="off" placeholder="Jugador ${i + 1}"></div>
    <div class="field"><span class="lbl">${icon('palette')}Color de fichas</span><div class="swatches">${Object.entries(COLORS).map(([color, name]) =>
      `<label><input type="radio" name="color${i}" value="${color}"${color === ['blue', 'red'][i] ? ' checked' : ''}>${mini('n', true, color)}${name}</label>`).join('')}</div></div>
  </fieldset>`;
  const number = (name, label, value, max, ic) => `<div class="field"><label class="lbl" for="${name}">${ic}${label}</label>
    <span class="stepper"><button type="button" data-step="-1" aria-label="Uno menos"><span class="ms">remove</span></button><input type="text" class="num-in" id="${name}" name="${name}" value="${value}" data-max="${max}" maxlength="3" inputmode="numeric" pattern="[0-9]*" autocomplete="off"><button type="button" data-step="1" aria-label="Uno más"><span class="ms">add</span></button></span></div>`;
  board.innerHTML = `<h2>Partida ${m.name.toLowerCase()}</h2><form>
    ${m.chips ? `<div class="facts"><span class="fact">${icon('poker_chip')}Fichas: ${m.chips}</span><span class="fact">${icon('emoji_events')}Meta: ${m.goal}</span></div>
      <p class="mode-note">Gana quien llegue a la meta.</p>`
      : `<div class="score-players">${number('chips', 'Fichas iniciales', 15, 99, icon('poker_chip'))}${number('goal', 'Meta de puntos', 75, 500, icon('emoji_events'))}</div>`}
    <div class="score-players">${player(0)}${player(1)}</div>
    <p class="score-status" role="alert"></p>
    <div class="score-actions"><button type="button" class="action back">${icon('arrow_back')}Volver</button><button type="submit" class="action primary">${icon('play_arrow')}Empezar partida</button></div>
  </form>`;
  const form = board.querySelector('form');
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
    const data = new FormData(form);
    const rules = m.chips ? m : { chips: Number(data.get('chips')), goal: Number(data.get('goal')) };
    if (!rules.chips || rules.goal <= rules.chips) {
      const status = form.querySelector('.score-status');
      status.textContent = 'La meta tiene que ser mayor que las fichas iniciales, y las fichas, al menos 1.';
      replayClass(status, 'warn');
      return;
    }
    game = {
      type: mode, log: [], past: [], over: null,
      players: [0, 1].map(i => ({ name: data.get('name' + i).trim() || `Jugador ${i + 1}`, color: data.get('color' + i), n: rules.chips, w: 0, k: 0, streak: 0, bet: 1 }))
    };
    if (mode === 'custom') game.rules = { chips: rules.chips, goal: rules.goal };
    saveGame();
    swap(() => {
      renderGame(noChips()); // las fichas iniciales caen desde arriba
      announce('¡A jugar!', `Meta: ${rules.goal} puntos`, 'small');
      showChart();
    });
  });
}

/* ============================================================
   3) ANIMACIONES
   ============================================================ */
// ¿El jugador i perdió la partida ya terminada? Solo entonces se ve gris (en las rondas no)
const lostGame = i => typeof game.over === 'number' && game.over !== i;
/* Fichas de cada uno antes de una acción: desde ahí se anima hasta lo nuevo */
const chipsNow = () => game.players.map(pl => ({ n: pl.n, w: pl.w, k: pl.k, total: points(pl) }));
const noChips = () => [0, 1].map(() => ({ n: 0, w: 0, k: 0, total: 0 }));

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

/* Cartel chico en el centro de la pantalla: all in, deshacer y comienzo */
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
  const colors = color === 'tie' ? ['--c-accent', '--c-sky', '--c-chip-white'] : ['--c-chip-' + color, '--c-ink-' + color, '--c-chip-white'];
  for (let i = 0; i < 90; i++) {
    const bit = document.createElement('i');
    bit.style.cssText = `left:${Math.random() * 100}%;background:var(${colors[i % colors.length]});--dx:${Math.random() * 160 - 80}px;--turn:${Math.random() * 900 - 450}deg;animation-delay:${Math.random() * 1.2}s;animation-duration:${1.6 + Math.random()}s`;
    box.append(bit);
  }
  document.body.append(box);
  setTimeout(() => box.remove(), 4200);
}

/* Festejo a pantalla completa con el color del ganador: rayos, un contenedor con el mensaje (letras que caen,
   fichas que rebotan y chispas) y, solo al terminar la partida, una copa que cae arriba. El de una ronda se
   cierra solo (la barra de abajo marca cuánto falta); el de la partida espera a que lo toquen.
   done() se llama al cerrarlo, y recién ahí caen las fichas, para que se vean */
let busy = false; // mientras dura el festejo no se puede anotar otra cosa
function celebrate({ tag, title, detail, color, champion }, done) {
  const box = document.createElement('div');
  box.className = `win-show p-${color}` + (champion ? ' champion' : '');
  box.setAttribute('role', champion ? 'dialog' : 'status');
  box.setAttribute('aria-label', title);
  box.innerHTML = `<div class="win-rays"></div><div class="win-ring"></div><div class="win-card">
    ${champion ? '<div class="win-cup"><span class="ms" aria-hidden="true">emoji_events</span></div>' : ''}
    <span class="win-tag"></span><b aria-hidden="true"></b>
    <div class="win-chips">${[0, 1, 2, 3, 4, 5, 6].map(k => `<i style="--k:${k}"></i>`).join('')}</div>
    <span class="win-detail"></span>
    ${champion ? '<button type="button" class="action primary">Ver el marcador</button>' : '<small>Toca para seguir</small><span class="win-timer"><i></i></span>'}
  </div>`;
  box.querySelector('.win-tag').textContent = tag;
  /* detail es un texto o una lista de textos y elementos (el premio lleva fichas en miniatura) */
  box.querySelector('.win-detail').append(...[].concat(detail || []));
  /* El título entra letra por letra; las palabras no se parten al cambiar de renglón */
  let n = 0;
  title.split(' ').forEach((word, w) => {
    if (w) box.querySelector('b').append(' ');
    const span = document.createElement('span');
    span.className = 'w';
    [...word].forEach(ch => {
      const letter = document.createElement('span');
      letter.className = 'l';
      letter.textContent = ch;
      letter.style.animationDelay = `${.35 + n++ * .03}s`;
      span.append(letter);
    });
    box.querySelector('b').append(span);
  });
  const card = box.querySelector('.win-card');
  for (let i = 0; i < 18; i++) {
    const spark = document.createElement('i');
    spark.className = 'burst';
    spark.style.cssText = `--a:${i * 20 + Math.random() * 10}deg;--d:${150 + Math.random() * 110}px;animation-delay:${.3 + Math.random() * .25}s`;
    card.append(spark);
  }
  busy = true;
  const born = performance.now();
  let timer, closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    clearTimeout(timer);
    removeEventListener('keydown', key);
    box.classList.add('bye');
    setTimeout(() => box.remove(), 350);
    busy = false;
    done();
  };
  const key = e => { if (e.key === 'Escape') close(); };
  /* Se ignoran los primeros instantes para que un doble toque no se saltee el festejo */
  box.addEventListener('click', () => { if (performance.now() - born > 450) close(); });
  addEventListener('keydown', key);
  document.body.append(box);
  if (champion) { confetti(color); box.querySelector('button').focus(); }
  else timer = setTimeout(close, 2800);
}

/* Número que sube desde la pila (lo que ganó) o cae (lo que perdió), del color de ese jugador */
function floater(svg, x, y, str, cls, color) {
  const node = text(svg, x, y, str, `float pfill p-${color} ${cls}`), dir = cls === 'gain' ? -1 : 1;
  node.animate([
    { translate: '0 0', opacity: 0 },
    { translate: `0 ${dir * 12}px`, opacity: 1, offset: .2 },
    { translate: `0 ${dir * 22}px`, opacity: 1, offset: .75 },
    { translate: `0 ${dir * 40}px`, opacity: 0 }
  ], { duration: 1600, delay: 250, easing: 'ease-out', fill: 'both' }).onfinish = () => node.remove();
}

/* Marca la tarjeta del que apuesta todo: naranja si apuesta todos sus puntos y roja si apuesta 0
   (que también es todo, pero sin premio). Devuelve 'all', 'zero' o '' */
function markAllIn(input) {
  const v = input.value, card = input.closest('.score-player');
  const kind = v === '' ? '' : Number(v) === 0 ? 'zero' : Number(v) === Number(input.dataset.max) ? 'all' : '';
  card.classList.toggle('allin', kind !== '');
  card.classList.toggle('zero', kind === 'zero');
  return kind;
}
/* Las fichas de un jugador saltan en ola cuando apuesta todo */
function wave(i) {
  const coins = [...board.querySelectorAll(`.score-chart g[data-p="${i}"] .coin`)].filter(c => c.parentNode.style.opacity !== '0');
  coins.forEach((coin, j) => coin.parentNode.animate([{ translate: '0 0' }, { translate: '0 -10px', offset: .4 }, { translate: '0 0' }],
    { duration: 420, delay: j * Math.min(20, 500 / coins.length), easing: 'ease-out' }));
}

/* Si el dibujo quedó fuera de la pantalla, se acerca para ver caer las fichas */
const showChart = () => board.querySelector('.score-chart')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });

/* Premio de una ronda con fichas en miniatura: «[ficha] +7 [blanca] +1 [negra] +1». Las rondas guardadas antes no tienen
   `gain`: ahí se escribe el texto de siempre */
function prizeNode(round) {
  const box = document.createElement('span'), gain = round.gain;
  box.className = 'prize';
  if (!gain) { box.textContent = round.prize; return box; }
  const kinds = ['n', 'w', 'k'].filter(t => gain[t]);
  if (!kinds.length) { box.textContent = 'Sin premio (apostó 0)'; return box; }
  box.innerHTML = kinds.map(t => `<span class="gain" role="img" aria-label="${gain[t]} ${CHIP_NAMES[t][gain[t] === 1 ? 0 : 1]}">${mini(t)}<span>+${gain[t]}</span></span>`).join('');
  return box;
}

/* Aviso de quién fue all in en la ronda (rojo si alguien apostó 0, naranja si apostó todo) */
function allInNode(names, zero) {
  const box = document.createElement('span');
  box.className = 'allin-note' + (zero ? ' zero' : '');
  box.innerHTML = icon('bolt');
  box.append(`All in de ${names.join(' y ')}`); // los nombres se escriben como texto
  return box;
}

/* Festejo del final de la partida (ganada o empatada) con la copa y, al cerrarlo, el marcador final.
   parts: lo que ganó en la última ronda (textos o elementos), si la partida terminó con una ronda */
function finishShow(before, parts = []) {
  const why = whyOver();
  const tie = game.over === 'tie', win = tie ? null : game.players[game.over];
  celebrate({
    champion: true, color: tie ? 'tie' : win.color, tag: 'Fin de la partida',
    title: tie ? '¡Empate!' : `¡${win.name} ganó la partida!`,
    detail: parts.length ? [...parts, why] : why
  }, () => { renderGame(before); showChart(); });
}

/* Anima el resultado de una ronda: festejo (sin copa) y, al cerrarlo, las fichas, las tarjetas y lo que sube y baja */
function showRound(w, before, bets) {
  const allIn = game.players.filter((pl, i) => bets[i] === 0 || bets[i] === before[i].total).map(pl => pl.name);
  const parts = [prizeNode(game.log.at(-1))];
  if (allIn.length) parts.unshift(allInNode(allIn, bets.includes(0)));
  if (game.over !== null) { finishShow(before, parts); return; }
  const winner = game.players[w];
  celebrate({ tag: `Ronda ${game.log.length}`, title: `Ronda ganada para ${winner.name}`, detail: parts, color: winner.color }, () => {
    renderGame(before);
    const chart = board.querySelector('.score-chart'), cards = board.querySelectorAll('.score-player');
    cards[w].classList.add('won');
    cards[1 - w].classList.add('lost');
    board.querySelector('.rounds li')?.classList.add('row-in');
    game.players.forEach((pl, i) => {
      const diff = points(pl) - before[i].total;
      if (diff) floater(chart, [152, 312][i], 210, (diff > 0 ? '+' : '−') + Math.abs(diff), diff > 0 ? 'gain' : 'loss', pl.color);
    });
    if (allIn.length) replayClass(chart, 'quake');
    showChart();
  });
}

/* ============================================================
   4) PARTIDA EN CURSO
   ============================================================ */
/* Por qué terminó la partida */
function whyOver() {
  if (game.over === 'tie') return 'Los dos tenían los mismos puntos.';
  const win = game.players[game.over], lose = game.players[1 - game.over];
  return points(win) >= rulesOf(game).goal ? 'Llegó a la meta.' : points(lose) === 0 ? `${lose.name} se quedó sin fichas.` : 'Tenía más puntos al terminar.';
}

/* Pilas de fichas, apuestas, botones e historial.
   from son las fichas anteriores (ver chipsNow); sin from se dibuja sin animar */
function renderGame(from) {
  const { goal, chips: startChips } = rulesOf(game), playing = game.over === null;
  /* El que perdió la partida se ve todo gris (tarjeta, pila y nombre) */
  const tone = i => typeof game.over === 'number' && game.over !== i ? 'gray' : game.players[i].color;
  const player = (pl, i) => `<div class="score-player p-${tone(i)}" data-p="${i}">
    <span class="stamp">All in</span>
    <h4></h4><p class="score-points"><span class="total"></span> <small>puntos</small></p>
    <div class="score-detail tags">${chipTag('n', pl.n)}${chipTag('w', pl.w)}${chipTag('k', pl.k)}</div>` + (playing ? `
    <div class="field"><label class="lbl" for="bet${i}">${icon('casino')}Apuesta</label>
      <span class="stepper"><button type="button" data-step="-1" aria-label="Apostar una menos"><span class="ms">remove</span></button><input type="text" class="num-in bet" id="bet${i}" value="${Math.min(pl.bet, points(pl))}" data-max="${points(pl)}" maxlength="3" inputmode="numeric" pattern="[0-9]*" autocomplete="off"><button type="button" data-step="1" aria-label="Apostar una más"><span class="ms">add</span></button></span></div>
    <button type="button" class="action all">${icon('bolt')}Apostar todo</button>
    <button type="button" class="action primary win"></button>` : '') + `</div>`;
  const played = game.log.length;
  board.innerHTML = `<div class="facts">
      <span class="fact">${icon(MODES[game.type].icon)}Partida ${MODES[game.type].name.toLowerCase()}</span>
      <span class="fact">${icon('flag')}${playing ? 'Ronda ' + (played + 1) : played + (played === 1 ? ' ronda' : ' rondas')}</span>
      <span class="fact">${icon('emoji_events')}Meta: ${goal}</span>
      <span class="fact">${icon('poker_chip')}Fichas: ${startChips}</span>
    </div>
    <p class="score-status" aria-live="polite"></p>
    <svg class="score-chart" viewBox="0 0 330 430" role="img" aria-label="Fichas de cada jugador"></svg>
    <div class="score-players">${game.players.map(player).join('')}</div>
    <div class="score-actions">
      <button type="button" class="action undo"${game.past.length ? '' : ' disabled'}><span class="ms">undo</span><span>Deshacer</span></button>
      ${playing ? `<button type="button" class="action finish">${icon('flag')}Terminar partida</button>` : ''}
      <button type="button" class="action new">${icon('restart_alt')}Partida nueva</button>
    </div>
    <div class="score-confirm" hidden><p></p><button type="button" class="action primary yes">Sí</button><button type="button" class="action no">No</button></div>
    <section class="history"></section>`;

  /* Los nombres se escriben como texto (nunca como HTML) */
  const names = game.players.map(pl => pl.name), totals = game.players.map(points);
  const status = board.querySelector('.score-status');
  status.textContent = playing
    ? 'Anoten las apuestas y, al terminar, toquen quién ganó. Apostar 0 es apostar todo sin premio.'
    : game.over === 'tie' ? 'Partida terminada: empate.' : `¡${names[game.over]} ganó la partida! ${whyOver()}`;
  if (from) status.classList.add('in');

  /* Pilas de fichas: la escala se achica si alguien pasa la meta. Arriba del ganador de la última ronda
     (o de la partida) queda el trofeo */
  const svg = board.querySelector('.score-chart');
  const base = 390, u = 340 / Math.max(goal, ...totals, ...(from || []).map(f => f.total)), line = base - goal * u;
  const champ = typeof game.over === 'number' ? game.over : null; // la copa es solo del campeón de la partida
  el(svg, 'line', { class: 'goal', x1: 10, y1: line, x2: 320, y2: line });
  text(svg, 165, line - 6, 'Meta: ' + goal, 'mut');
  el(svg, 'line', { class: 'floor', x1: 10, y1: base + 3, x2: 320, y2: base + 3 });
  game.players.forEach((pl, i) => {
    const x = [85, 245][i];
    const stack = chipStack(el(svg, 'g', { 'data-p': i }), x, base, 42, '--c-chip-' + tone(i));
    const value = el(svg, 'text', { class: `title mv pfill p-${tone(i)}` });
    const show = (chips, rate) => {
      const top = stack(chips.n, chips.w, chips.k, u, rate);
      put(value, x, top - 9);
      countTo(value, chips.total, rate ? 800 : 0);
      return top;
    };
    if (from) { show(from[i], 0); svg.getBoundingClientRect(); }
    const top = show({ n: pl.n, w: pl.w, k: pl.k, total: totals[i] }, from ? 1 : 0);
    if (champ === i) text(svg, x, Math.max(26, top - 30), 'emoji_events', `cup pfill p-${pl.color}` + (from ? ' in' : ''));
    text(svg, x, base + 28, pl.name, `title pfill p-${tone(i)}`);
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
      const win = box.querySelector('.win');
      win.innerHTML = icon('check_circle');
      win.append('Ganó ' + names[i]);
      markAllIn(box.querySelector('.bet'));
    }
  });
  renderHistory(board.querySelector('.history'));
}

/* ============================================================
   5) HISTORIAL: fichas de cada uno ronda a ronda y quién ganó
   ============================================================ */
function renderHistory(box) {
  box.innerHTML = `<h2>${mini('n', true, 'blue')}Historial de fichas</h2><div class="hist-scroll"></div><h2>${icon('flag')}Quién ganó cada ronda</h2>`;
  const { chips, goal } = rulesOf(game);
  const start = [0, 1].map(() => ({ n: chips, w: 0, k: 0 }));
  /* Las rondas guardadas antes de este cambio no tienen las fichas: se muestran los puntos como normales */
  const rounds = game.log.map(r => r.chips || r.points.map(n => ({ n, w: 0, k: 0 })));
  const columns = [start, ...rounds];

  /* Una columna por ronda con las dos pilas, separadas por rayas verticales. Una rayita sobre el número marca quién ganó
     la ronda y la pila del que perdió va en gris */
  const width = Math.max(columns.length * 62, 62), base = 142;
  const u = 108 / Math.max(goal, ...columns.flat().map(points));
  const svg = el(box.querySelector('.hist-scroll'), 'svg', { viewBox: `0 0 ${width} 172`, width, height: 172, role: 'img', 'aria-label': 'Fichas de cada jugador ronda a ronda' });
  el(svg, 'line', { class: 'floor', x1: 0, y1: base + 2, x2: width, y2: base + 2 });
  columns.forEach((column, r) => {
    const winner = r ? game.log[r - 1].winner : null;
    if (r) el(svg, 'line', { class: 'hist-sep', x1: r * 62, y1: 6, x2: r * 62, y2: base + 28 });
    column.forEach((pile, i) => {
      const x = r * 62 + [18, 44][i], color = lostGame(i) ? 'gray' : game.players[i].color; // gris solo si perdió la partida, no la ronda
      const top = chipStack(svg, x, base, 11, '--c-chip-' + color)(pile.n, pile.w, pile.k, u);
      text(svg, x, top - 4, points(pile), `hist-n pfill p-${color}`);
      if (winner === i) el(svg, 'rect', { class: `pfill p-${color}`, x: x - 8, y: Math.max(4, top - 19), width: 16, height: 3, rx: 1 });
    });
    text(svg, r * 62 + 31, base + 20, r ? 'R' + r : 'Inicio', 'hist-n');
  });
  const scroll = box.querySelector('.hist-scroll');
  scroll.scrollLeft = scroll.scrollWidth; // se ve lo último

  if (!game.log.length) {
    box.insertAdjacentHTML('beforeend', '<p class="mode-note">Todavía no se jugó ninguna ronda.</p>');
    return;
  }
  const list = document.createElement('ol');
  list.className = 'rounds';
  /* La última ronda va arriba */
  for (let r = game.log.length - 1; r >= 0; r--) {
    const round = game.log[r], item = document.createElement('li');
    /* El contorno es del color de quien ganó la ronda; el que perdió va todo en gris */
    item.className = 'p-' + game.players[round.winner].color;
    item.innerHTML = `<div class="round-head"><b>${icon('flag')}Ronda ${r + 1}</b><span class="round-win">${mini('n', true)}<span></span></span></div>
      <p class="round-prize"></p>` + [0, 1].map(i => {
        const pile = rounds[r][i];
        return `<div class="round-player p-${lostGame(i) ? 'gray' : game.players[i].color}"><span class="who"></span><span class="bet-made">${icon('casino')}apostó ${round.bets[i]}</span><span class="pts">${round.points[i]} pts</span>
          <span class="tags">${chipTag('n', pile.n)}${chipTag('w', pile.w)}${chipTag('k', pile.k)}</span></div>`;
      }).join('');
    item.querySelector('.round-win span:last-child').textContent = 'Ronda ganada para ' + game.players[round.winner].name;
    item.querySelector('.round-prize').append(prizeNode(round));
    item.querySelectorAll('.who').forEach((n, i) => n.textContent = game.players[i].name);
    list.append(item);
  }
  box.append(list);
}

/* ============================================================
   6) BOTONES (un solo oyente, porque el contenido se vuelve a dibujar)
   ============================================================ */
let pending = null, confirmTimer; // acción que espera confirmación
board.addEventListener('click', e => {
  const btn = e.target.closest('button');
  if (!btn || busy || board.classList.contains('leaving')) return;
  if (btn.dataset.mode) { swap(() => renderPlayers(btn.dataset.mode)); return; }
  if (btn.matches('.back')) { swap(renderModes); return; }
  if (!game) return;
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
    saveGame(); showRound(w, before, bets);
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
      board.querySelector('.score-confirm').hidden = true;
      saveGame(); finishShow(before);
    });
  } else if (btn.matches('.new')) {
    ask('¿Borrar esta partida y empezar otra?', () => swap(() => { game = null; saveGame(); renderModes(); scrollTo({ top: 0, behavior: 'smooth' }); }));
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
  const card = input.closest('.score-player');
  const was = card.classList.contains('zero') ? 'zero' : card.classList.contains('allin') ? 'all' : '';
  const kind = markAllIn(input);
  if (kind && kind !== was) {
    announce('¡All in!', game.players[i].name + (kind === 'zero' ? ' apuesta 0: todo, sin premio' : ' apuesta todo'), 'allin small' + (kind === 'zero' ? ' zero' : ''));
    wave(i);
  }
});
game ? renderGame() : renderModes();
