import { useEffect, useRef } from 'react';
import { VERTICES, FRAGMENTOS } from './giaShader';

const { sin, cos, exp, abs, min, max, PI } = Math;

// Cada ánimo define colores, ojos y ritmo del disco.
const ANIMOS = {
  tranquila: {
    colores: ['#7df3ff', '#3f6bff', '#7a2be0'],
    ojo: [0, 0.045, 0.03], gesto: [0, 0, 1], parpado: [0.2, -0.2, 0],
    escala: [1, 1], mirada: [0, 0], velocidad: 1, energia: 0.2, zoom: 1
  },
  curiosa: {
    colores: ['#9dffd8', '#1fb6c9', '#4a3be0'],
    ojo: [0, 0.05, 0.036], gesto: [0, 0, 1.1], parpado: [0.2, -0.2, 0],
    escala: [0.82, 1.28], mirada: [0.5, 0.35], velocidad: 1.3, energia: 0.35, zoom: 1.05
  },
  pensando: {
    colores: ['#d3c2ff', '#7f6bff', '#1f7fd0'],
    ojo: [0, 0.04, 0.034], gesto: [0, 0, 0.9], parpado: [0.05, -0.2, -0.15],
    escala: [1.12, 0.8], mirada: [0.85, 1.05], velocidad: 2.2, energia: 0.55, zoom: 0.98
  },
  atenta: {
    colores: ['#ffe08a', '#ff8a2e', '#b0246e'],
    ojo: [0, 0.066, 0.037], gesto: [0, 0, 1.4], parpado: [0.2, -0.2, 0],
    escala: [1.1, 1.1], mirada: [0, 0.1], velocidad: 1.9, energia: 0.6, zoom: 1.08
  },
  preocupada: {
    colores: ['#ff9d86', '#e8264f', '#5a1a8c'],
    ojo: [0.004, 0.034, 0.033], gesto: [0, -0.3, 0.85], parpado: [0.03, -0.2, -0.75],
    escala: [1.05, 1.05], mirada: [0, -0.75], velocidad: 0.6, energia: 0.3, zoom: 0.93
  },
  clave: {
    colores: ['#b9b4ff', '#5a55d6', '#2c2280'],
    ojo: [0.05, 0, 0.0095], gesto: [-9, 0, 0.5], parpado: [0.2, -0.2, 0],
    escala: [1, 1], mirada: [-1.5, -0.25], velocidad: 0.4, energia: 0.08, zoom: 0.95
  },
  celebra: {
    colores: ['#ffe6a0', '#ff5fa8', '#4a4cff'],
    ojo: [0.05, 0, 0.014], gesto: [13, 0, 1.7], parpado: [0.2, -0.2, 0],
    escala: [1.15, 1.15], mirada: [0, 0.25], velocidad: 2.8, energia: 1, zoom: 1.05
  }
};

// Movimiento del cuerpo: [x, y, giro, ancho]. s = segundos desde el cambio de ánimo, T = reloj.
const CUERPO = {
  tranquila: (s, T) => [0, 0.016 * sin(T * 0.9), 0, 0.014 * sin(T * 1.5)],
  curiosa: (s, T) => [0.05 * sin(T * 0.7), 0.02, -0.24 + 0.07 * sin(T * 1.1), -0.03],
  pensando: (s, T) => [0.05 * sin(T * 0.8), 0.03 * cos(T * 0.8), 0.1 * sin(T * 0.8), 0.012 * sin(T * 2)],
  atenta: (s, T) => [
    0,
    0.02 + 0.15 * exp(-s * 3.2) * abs(sin(s * 8)),
    0,
    -0.05 - 0.12 * exp(-s * 4) * cos(s * 11) + 0.012 * sin(T * 5)
  ],
  preocupada: (s, T) => [
    0.03 * sin(T * 2.1) * exp(-(((T % 5) - 1) ** 2)),
    -0.085,
    0.07 * sin(T * 0.6),
    0.085 + 0.012 * sin(T * 1.2)
  ],
  clave: (s, T) => [-0.05, -0.02, 0.17, 0.01 * sin(T)],
  celebra: (s, T) => {
    const salto = abs(sin(T * 3.6));
    const vuelta = s < 0.9 ? -2 * PI * (1 - (1 - s / 0.9) ** 3) : 0;
    return [0.035 * sin(T * 3.6), -0.05 + 0.17 * salto, vuelta + 0.1 * sin(T * 3.6), 0.09 - 0.15 * salto];
  }
};

const canales = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 1.6);

// Aplana un ánimo a una lista de números para poder pasar suavemente de uno a otro.
const aNumeros = (a) => [
  ...a.colores.flatMap(canales), // 0-8
  ...a.ojo, // 9-11
  ...a.gesto, // 12-14
  ...a.parpado, // 15-17
  ...a.escala, // 18-19
  ...a.mirada, // 20-21
  a.velocidad, // 22
  a.energia, // 23
  a.zoom // 24
];
const NUMEROS = Object.fromEntries(Object.entries(ANIMOS).map(([k, a]) => [k, aNumeros(a)]));

const UNIFORMES = [
  'uLienzo', 'uUnidad', 'uFlujo', 'uTiempo', 'uClaro', 'uMedio', 'uFondo', 'uOjo', 'uGesto',
  'uParpado', 'uEscalaOjos', 'uMirada', 'uOnda', 'uCuerpo', 'uEnergia', 'uZoom'
];

function prepararPrograma(gl) {
  const programa = gl.createProgram();
  [[gl.VERTEX_SHADER, VERTICES], [gl.FRAGMENT_SHADER, FRAGMENTOS]].forEach(([tipo, codigo]) => {
    const shader = gl.createShader(tipo);
    gl.shaderSource(shader, codigo);
    gl.compileShader(shader);
    gl.attachShader(programa, shader);
  });
  gl.linkProgram(programa);
  if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) return null;

  gl.useProgram(programa);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(programa, 'a');
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  return Object.fromEntries(UNIFORMES.map((n) => [n, gl.getUniformLocation(programa, n)]));
}

/**
 * Gia, la mascota. Es decorativa: el mensaje importante va siempre en texto aparte.
 * animo: tranquila | curiosa | pensando | atenta | preocupada | clave | celebra
 * Sin WebGL queda el retrato fijo en CSS (.gia-mascota).
 */
export default function GiaMascota({ animo = 'tranquila', tamano = 160, className = '' }) {
  const cajaRef = useRef(null);
  const animoRef = useRef(animo);
  const cambiarRef = useRef(null);

  useEffect(() => {
    animoRef.current = animo;
    cambiarRef.current?.();
  }, [animo]);

  useEffect(() => {
    const caja = cajaRef.current;
    // El lienzo se crea aquí para que cada montaje tenga su propio contexto WebGL.
    const lienzo = document.createElement('canvas');
    const gl = lienzo.getContext('webgl', { antialias: false, alpha: false });
    const u = gl && prepararPrograma(gl);
    if (!u) return undefined;

    const lado = Math.round(tamano * min(window.devicePixelRatio || 1, 2));
    lienzo.width = lado;
    lienzo.height = lado;
    gl.viewport(0, 0, lado, lado);
    caja.appendChild(lienzo);

    const quieto = window.matchMedia('(prefers-reduced-motion: reduce)');
    let actual = [...NUMEROS[animoRef.current]];
    let cuerpo = [0, 0, 0, 0];
    let puntero = [0, 0];
    let mirada = [0, 0];
    let cambio = performance.now();
    let toque = -1e5;
    let onda = -1e5;
    let parpadeo = cambio + 2500;
    let flujo = 8;
    let anterior = 0;
    let cuadro = 0;
    let visible = true;

    const dibujar = (ahora) => {
      const fijo = quieto.matches;
      const nombre = animoRef.current;
      const dt = min(ahora - (anterior || ahora), 60);
      anterior = ahora;
      const T = fijo ? 0 : ahora / 1000;
      const s = fijo ? 99 : max(0, (ahora - cambio) / 1000);

      const suave = fijo ? 1 : 1 - exp(-dt / 210);
      actual = actual.map((v, i) => v + (NUMEROS[nombre][i] - v) * suave);
      const c = actual;
      if (!fijo) flujo += (dt / 1000) * c[22];
      mirada = mirada.map((v, i) => v + (puntero[i] - v) * 0.07);

      // Parpadeo
      if (ahora > parpadeo + 150) parpadeo = ahora + (Math.random() < 0.2 ? 120 : 2200 + Math.random() * 3200);
      const cierre = !fijo && ahora > parpadeo ? sin(((ahora - parpadeo) / 150) * PI) : 0;

      // Postura
      const meta = CUERPO[nombre](s, T);
      const rapido = fijo ? 1 : 1 - exp(-dt / 90);
      const girando = nombre === 'celebra' && s < 0.9;
      cuerpo = cuerpo.map((v, i) => (i === 2 && girando ? meta[i] : v + (meta[i] - v) * rapido));
      if (!girando && cuerpo[2] < -3) cuerpo[2] += 2 * PI;
      const t = (ahora - toque) / 1000;
      const rebote = t < 1.6 && !fijo ? 0.2 * exp(-t * 3.4) * cos(t * 15) : 0;

      const busca = fijo ? 0 : nombre === 'curiosa' ? 0.45 * sin(T * 1.7) : nombre === 'pensando' ? 0.35 * sin(T * 0.9) : 0;
      const sigue = nombre === 'clave' ? 0 : 1; // con la contraseña nunca mira
      let w = (ahora - onda) / 1000;
      if (nombre === 'celebra') w %= 1.15;

      gl.uniform2f(u.uLienzo, lado, lado);
      gl.uniform1f(u.uUnidad, lado / 1.85);
      gl.uniform1f(u.uFlujo, flujo);
      gl.uniform1f(u.uTiempo, T);
      gl.uniform3f(u.uClaro, c[0], c[1], c[2]);
      gl.uniform3f(u.uMedio, c[3], c[4], c[5]);
      gl.uniform3f(u.uFondo, c[6], c[7], c[8]);
      gl.uniform3f(u.uOjo, c[9], c[10] * (1 - 0.95 * cierre), c[11] * (1 - (c[10] > 0.01 ? 0.6 * cierre : 0)));
      gl.uniform3f(u.uGesto, c[12], c[13], c[14]);
      gl.uniform3f(u.uParpado, c[15], c[16], c[17]);
      gl.uniform2f(u.uEscalaOjos, c[18], c[19]);
      gl.uniform2f(u.uMirada, c[20] + mirada[0] * sigue + busca, c[21] + mirada[1] * sigue);
      gl.uniform2f(u.uOnda, fijo ? 9 : 0.3 + w * 1.15, fijo ? 0 : max(0, 1 - w / 1.1) * 0.6);
      gl.uniform4f(u.uCuerpo, cuerpo[0], cuerpo[1], cuerpo[2], cuerpo[3] + rebote);
      gl.uniform1f(u.uEnergia, c[23]);
      gl.uniform1f(u.uZoom, c[24]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const ciclo = (ahora) => {
      dibujar(ahora);
      cuadro = visible && !quieto.matches ? requestAnimationFrame(ciclo) : 0;
    };
    const arrancar = () => {
      if (!cuadro) {
        anterior = 0;
        cuadro = requestAnimationFrame(ciclo);
      }
    };

    cambiarRef.current = () => {
      cambio = performance.now();
      onda = cambio;
      arrancar();
    };
    const alMover = (e) => {
      const r = lienzo.getBoundingClientRect();
      const acotar = (v) => max(-1, min(1, v / 400));
      puntero = [acotar(e.clientX - r.left - r.width / 2), acotar(r.top + r.height / 2 - e.clientY)];
    };
    const alTocar = () => {
      toque = performance.now();
      onda = toque;
    };
    const alPerder = () => {
      visible = false;
      lienzo.remove();
    };
    // Fuera de pantalla no gasta batería.
    const vigia = new IntersectionObserver(([entrada]) => {
      visible = entrada.isIntersecting;
      if (visible) arrancar();
    });

    vigia.observe(caja);
    window.addEventListener('pointermove', alMover);
    caja.addEventListener('click', alTocar);
    lienzo.addEventListener('webglcontextlost', alPerder);
    quieto.addEventListener('change', arrancar);
    arrancar();

    return () => {
      cancelAnimationFrame(cuadro);
      vigia.disconnect();
      window.removeEventListener('pointermove', alMover);
      caja.removeEventListener('click', alTocar);
      lienzo.removeEventListener('webglcontextlost', alPerder);
      quieto.removeEventListener('change', arrancar);
      cambiarRef.current = null;
      lienzo.remove();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [tamano]);

  return (
    <div
      ref={cajaRef}
      aria-hidden="true"
      data-animo={animo}
      className={`gia-mascota ${className}`}
      style={{ width: tamano, height: tamano }}
    />
  );
}
