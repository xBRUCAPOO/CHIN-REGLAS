/* CHIN: lo que comparten el reglamento (index.html) y el marcador (marcador.html): herramientas de dibujo,
   fichas, tema, campos de números y uso sin internet. Se carga antes que script.js y marcador.js */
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
    const body = { x: -a, y: -tall, width: 2 * a, height: tall, rx: Math.min(tall / 2, 1.8) };
    el(g, 'rect', { ...body, class: 'coin', style: `fill: var(${fills[i]})` });
    /* Marcas verticales: blancas (azules en la ficha blanca). En la negra se deja libre el centro para el «5» */
    const five = i === 2 && tall > 11, width = a * .17;
    (five ? [-.6, .6] : [-.6, 0, .6]).forEach(k => el(g, 'rect', { x: k * a - width / 2, y: -tall, width, height: tall, style: `fill: var(${i === 1 ? '--c-chip-blue' : '--c-chip-white'})` }));
    el(g, 'rect', { ...body, class: 'coin-edge' }); // el borde va encima para que las marcas no lo corten
    if (five) text(g, 0, -tall / 2 + 4, '5', 'coin-t');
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

/* Vuelve a disparar una animación de styles.css aunque la clase ya estuviera puesta */
function replayClass(node, cls) {
  node.classList.remove(cls);
  node.getBoundingClientRect();
  node.classList.add(cls);
}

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

/* Instala sw.js y le pasa los archivos de las dos páginas, para que todo funcione sin internet aunque
   solo se haya abierto una */
const PDF = 'CHIN-Reglamento-Oficial.pdf';
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.addEventListener('message', e => {
    if (e.data === 'guardado') document.getElementById('offlineNote').hidden = false;
  });
  navigator.serviceWorker.register('sw.js')
    .then(() => navigator.serviceWorker.ready)
    .then(async reg => {
      const urls = [];
      for (const page of ['./', 'marcador.html']) {
        const address = new URL(page, location.href).href;
        const doc = new DOMParser().parseFromString(await (await fetch(address)).text(), 'text/html');
        urls.push(address, ...[...doc.querySelectorAll('link[rel="stylesheet"], script[src]')]
          .map(n => new URL(n.getAttribute('href') || n.getAttribute('src'), address).href));
      }
      /* El PDF va en la lista para que la copia guardada se actualice cuando se sube una versión nueva */
      urls.push(new URL(PDF, location.href).href);
      reg.active.postMessage([...new Set(urls)]);
    })
    .catch(() => {});
}
