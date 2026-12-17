// Fake pywebview backend for the Panel de Proyectos demo (see serve.py). Every answer is fictitious:
// projects, domains, mail, meetings, notes, processes and home devices are made up for screenshots.
// ?tema=claro|oscuro picks the theme; ?vista=monitor|agenda|ha|... opens that view after loading;
// ?captura=1 turns animations off for screenshots.
(() => {
  const q = new URLSearchParams(location.search);
  const tema = q.get('tema') || 'oscuro';
  const ahora = () => Date.now() / 1000;
  const T0 = ahora();
  const GB = 1024 ** 3, MB = 1024 ** 2;
  const serie = (n, base, ruido, caidas = []) => Array.from({ length: n }, (_, i) => (caidas.includes(i) ? 0 : Math.round(base + Math.sin(i * 1.7) * ruido + (i % 5) * 9)));

  const proyecto = (o) => ({
    keep: false, alerta: false, notas: 0, corriendo: false, accion: null, consola: false, local_texto: 'Detenido', local_clase: 'gris',
    puertos: [], local: null, publica: null, web: null, lenta: false, historial: null, ultimas: [], recursos: null, git: null, comandos: [], icono: null, ...o,
  });
  const proyectos = [
    proyecto({ id: 'acceso', nombre: 'Control de Acceso y Casino', tipo: 'Python', dir: 'control-acceso', keep: true, alerta: true, notas: 2, corriendo: true,
      local_texto: 'Levantado', local_clase: 'verde', puertos: [{ n: 8000, estado: 'arriba' }, { n: 5173, estado: 'arriba' }, { n: 5432, estado: 'arriba' }],
      local: 'http://localhost:5173', publica: 'https://acceso.ejemplo.cl', web: { ok: true, ms: 182, code: 200 },
      historial: { u24: 100, u7: 99.8 }, ultimas: serie(40, 170, 40), recursos: { cpu: 3.4, ram: 412 * MB }, git: { rama: 'main', cambios: 3 } }),
    proyecto({ id: 'kuentas', nombre: 'Kuentas Klaras', tipo: 'Node', dir: 'kuentas-klaras', alerta: true, corriendo: true, local_texto: 'Levantado', local_clase: 'verde',
      puertos: [{ n: 4321, estado: 'arriba' }, { n: 8787, estado: 'arriba' }], local: 'http://localhost:4321', publica: 'https://cuentas.ejemplo.cl',
      web: { ok: true, ms: 96, code: 200 }, historial: { u24: 100, u7: 99.9 }, ultimas: serie(40, 90, 25), recursos: { cpu: 1.2, ram: 188 * MB }, git: { rama: 'main', cambios: 0 } }),
    proyecto({ id: 'tienda', nombre: 'Tienda online', tipo: 'Node', dir: 'tienda', notas: 1, alerta: true, corriendo: true, local_texto: 'Levantado', local_clase: 'verde',
      puertos: [{ n: 3001, estado: 'arriba' }, { n: 9000, estado: 'arriba' }, { n: 6379, estado: 'arriba' }], local: 'http://localhost:3001', publica: 'https://tienda.ejemplo.cl',
      web: { ok: false, code: 502, motivo: 'Error 502' }, historial: { u24: 97.2, u7: 99.1 }, ultimas: serie(40, 240, 60, [36, 37, 38, 39]),
      recursos: { cpu: 6.8, ram: 530 * MB }, git: { rama: 'rediseno', cambios: 12 } }),
    proyecto({ id: 'riego', nombre: 'Smart Riego', tipo: 'Python', dir: 'riego', keep: true, corriendo: true, local_texto: 'Levantado', local_clase: 'verde',
      puertos: [{ n: 8081, estado: 'arriba' }], local: 'http://localhost:8081', recursos: { cpu: 0.2, ram: 64 * MB }, git: { rama: 'main', cambios: 0 } }),
    proyecto({ id: 'ideas', nombre: 'Ideas Blueprint', tipo: 'Node', dir: 'ideas', puertos: [{ n: 5174, estado: 'libre' }], publica: 'https://ideas.ejemplo.cl',
      web: { ok: true, ms: 640, code: 200 }, historial: { u24: 100, u7: 100 }, ultimas: serie(40, 600, 80) }),
    proyecto({ id: 'famidoc', nombre: 'Famidoc · servidor', tipo: 'Worker', dir: 'famidoc/server', puertos: [{ n: 8787, estado: 'libre' }], publica: 'https://sync.ejemplo.cl',
      web: { ok: true, ms: 71, code: 200 }, historial: { u24: 100, u7: 100 }, ultimas: serie(40, 70, 15) }),
    proyecto({ id: 'portfolio', nombre: 'Portafolio', tipo: 'Astro', dir: 'portfolio', puertos: [{ n: 4322, estado: 'libre' }], git: { rama: 'main', cambios: 0 } }),
    proyecto({ id: 'landing', nombre: 'Landing estudio', tipo: 'Astro', dir: 'landing', puertos: [{ n: 4400, estado: 'libre' }] }),
  ];

  const hoy0 = new Date(); hoy0.setHours(0, 0, 0, 0);
  const hora = (h, m = 0, dias = 0) => hoy0.getTime() / 1000 + dias * 86400 + h * 3600 + m * 60;
  const hhmm = (ts) => new Date(ts * 1000).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', hour12: false });
  const reunion = (titulo, h, m, dur, dias = 0, meet = true) => {
    const ini = hora(h, m, dias);
    const man = new Date((T0 + 86400) * 1000);
    return { titulo, hora: hhmm(ini), hasta: hhmm(ini + dur * 60), dia: dias ? `${String(man.getDate()).padStart(2, '0')}/${String(man.getMonth() + 1).padStart(2, '0')}` : 'hoy',
      en_min: Math.round((ini - T0) / 60), meet: meet ? 'https://meet.google.com/abc-defg-hij' : '', url: 'https://calendar.google.com/' };
  };
  const hNow = new Date().getHours();
  const base = Math.min(Math.max(hNow, 9), 15);
  const reuniones = [
    reunion('Daily del equipo', base, 30, 15),
    reunion('Revisión de diseño · Tienda online', base + 2, 0, 60),
    reunion('Llamada con cliente', base + 4, 15, 30, 0, false),
    reunion('Planificación del sprint', 10, 0, 60, 1),
  ].filter((r) => r.dia !== 'hoy' || r.en_min > -40);

  const correo = (id, de, email, hora, asunto, fragmento) => ({ id, de, email, hora, asunto, fragmento, url: 'https://mail.google.com/' });
  const correos = [
    correo('c1', 'Equipo de Soporte', 'soporte@ejemplo.cl', '10:42', 'Ticket #4821 resuelto', 'El problema con el lector de huellas quedó solucionado tras actualizar…'),
    correo('c2', 'Cloud Hosting', 'avisos@hosting.ejemplo', '09:15', 'Tu certificado SSL vence en 11 días', 'Renueva el certificado de tienda.ejemplo.cl para evitar…'),
    correo('c3', 'Camila Rojas', 'camila@ejemplo.cl', '08:03', 'Cotización app de reservas', 'Hola, te comparto el detalle de lo que necesitamos para…'),
    correo('c4', 'GitHub', 'noreply@github.com', 'ayer', '[tienda] Pull request #57 aprobado', 'El cambio en el checkout está listo para fusionar.'),
  ];

  let nid = 100;
  const foco = {
    alarmas: [
      { id: 'a1', tipo: 'temporizador', etiqueta: 'Pomodoro', cuando: T0 + 14 * 60 + 32, duracion: 25 * 60, pausado: false },
      { id: 'a2', tipo: 'alarma', etiqueta: 'Despertar', cuando: hora(7, 15, 1), repetir: true, dias: [0, 1, 2, 3, 4], activa: true },
      { id: 'a3', tipo: 'alarma', etiqueta: 'Sacar la basura', cuando: hora(21, 0, hNow >= 21 ? 1 : 0), repetir: true, dias: [1, 3], activa: true },
      { id: 'a4', tipo: 'alarma', etiqueta: 'Gimnasio', cuando: hora(19, 0, hNow >= 19 ? 1 : 0), repetir: true, dias: [0, 2, 4], activa: false },
    ],
    sonando: false, sonido: 'campanas.mp3',
    tareas: [
      { id: 't1', texto: 'Renovar el certificado de la tienda', hecha: false, recordar: T0 + 2 * 3600 },
      { id: 't2', texto: 'Responder la cotización de reservas', hecha: false, recordar: hora(17, 0, hNow >= 17 ? 1 : 0) },
      { id: 't3', texto: 'Subir la versión 1.4 a producción', hecha: false },
      { id: 't4', texto: 'Respaldar la base de Smart Riego', hecha: true },
    ],
    notas: [
      { id: 'n1', titulo: 'Puertos reservados', texto: '5173 front · 8000 API · 5432 Postgres\nNo usar 3000: lo toma Docker.', color: 'amarillo', fija: true, t: T0 - 86400 * 3, proyecto: 'Control de Acceso y Casino' },
      { id: 'n2', titulo: 'Ideas para la tienda', texto: 'Carro persistente, cupones y envío gratis desde $40.000.', color: 'azul', fija: false, t: T0 - 86400, proyecto: 'Tienda online' },
      { id: 'n3', titulo: '', texto: 'Comprar sensor de humedad para el riego del patio.', color: 'verde', fija: false, t: T0 - 7200, proyecto: '' },
      { id: 'n4', titulo: 'Checklist de entrega', texto: 'Probar en iPhone · revisar textos · subir capturas', color: 'rosa', fija: true, t: T0 - 3600 * 5, proyecto: '' },
    ],
  };
  foco.proxima = foco.alarmas[0];

  const procesos = [
    { veredicto: 'bucle', dueno: 'VS Code', familia: 'node', proyecto: 'Tienda online', comando: 'nest start --watch', pid: 18244, hijos: 2, edad: 5400, puertos: [3001], cpu: 24.5, nucleos: 0.98, ram_mb: 820 },
    { veredicto: 'dormido', dueno: '', familia: 'node', proyecto: 'Kuentas Klaras', comando: 'astro dev', pid: 7712, hijos: 0, edad: 85980, puertos: [4321], cpu: 0, nucleos: 0.01, ram_mb: 168 },
    { veredicto: 'ok', dueno: '', familia: 'python', proyecto: 'Control de Acceso y Casino', comando: 'uvicorn app.main:app --reload', pid: 9120, hijos: 1, edad: 7300, puertos: [8000], cpu: 1.8, nucleos: 0.05, ram_mb: 210 },
    { veredicto: 'ok', dueno: '', familia: 'node', proyecto: 'Control de Acceso y Casino', comando: 'vite', pid: 9188, hijos: 0, edad: 7280, puertos: [5173], cpu: 0.6, nucleos: 0.02, ram_mb: 140 },
    { veredicto: 'ok', dueno: '', familia: 'python', proyecto: 'Smart Riego', comando: 'python servidor.py', pid: 4410, hijos: 0, edad: 172800, puertos: [8081], cpu: 0.2, nucleos: 0, ram_mb: 64 },
    { veredicto: 'ok', dueno: '', familia: 'python', proyecto: '', comando: 'panel_web.py', pid: 3001, hijos: 0, edad: 9000, puertos: [], cpu: 0.9, nucleos: 0.03, ram_mb: 96, propio: true },
  ];

  let fase = 0;
  const sistema = () => {
    fase += 1;
    const o = (a, b) => a + Math.sin(fase / 3) * b + Math.random() * b * 0.6;
    return {
      cpu: o(17, 5), ram: 46 + Math.random(), nucleos: 16, hilos: 24, ram_usada_gb: 14.7, ram_total_gb: 32,
      hw: { cpu: 'Intel Core i7-14700K', ram: '32 GB DDR5' },
      temp: { cpu: o(54, 3), gpu: o(47, 2), gpu_uso: o(12, 4), lhm: true, gpu_info: { nombre: 'NVIDIA GeForce RTX 5070 Ti', vram_usada_gb: 3.1, vram_total_gb: 16 } },
      discos: [{ unidad: 'C:', libre_pct: 38, libre_gb: 712, total_gb: 1863 }, { unidad: 'D:', libre_pct: 61, libre_gb: 1140, total_gb: 1863 }, { unidad: 'E:', libre_pct: 12, libre_gb: 110, total_gb: 931 }],
    };
  };
  const problemas = ['Web caída: Tienda online', 'Certificado de tienda.ejemplo.cl vence en 11 días', 'node · Tienda online colgado en bucle'];
  const voz = { preset: 'mayordomo', voz: 'edge:es-CL-CatalinaNeural', velocidad: 1.05, tono: 1, estilo: '', respaldo: '' };
  const config = { voz: true, resumen: true, logs: true, ssl: true, dominio: true, sistema: true, servidores: true, notificaciones: false, avisos_windows: true, gemini_interpreta: true, pantalla_completa: true };
  const apariencia = { tema, acento: q.get('acento') || 'menta', material: 'solido', transparencia: 20, desenfoque: 30, dock_auto: false };

  const monitor = () => ({
    google: { conectado: true, reuniones, correos, destacados: correos.slice(2, 3), no_leidos: correos.length, puede_modificar: true,
      calendar_url: 'https://calendar.google.com/', gmail_url: 'https://mail.google.com/' },
    gestado: { credenciales: true, conectado: true },
    vigilancia: {
      sistema: sistema(),
      servidores: [{ nombre: 'PI5 · CasaOS', url: 'http://192.168.1.50', ok: true, ms: 4 }, { nombre: 'VPS producción', url: 'https://vps.ejemplo.cl', ok: true, ms: 38 }],
      certs: { 'tienda.ejemplo.cl': 11, 'acceso.ejemplo.cl': 64, 'cuentas.ejemplo.cl': 82 }, dominios: { 'ejemplo.cl': 140 },
    },
    foco, problemas, animo: { estado: 'preocupada', motivo: problemas[0], problemas: problemas.length }, config, voz, procs: { procesos },
  });

  const grupos = [
    { name: 'Control de Acceso completo', projects: ['acceso'], autostart: false, total: 1, corriendo: 1 },
    { name: 'Servicios de casa', projects: ['riego'], autostart: true, total: 1, corriendo: 1 },
  ];

  const ha = {
    ok: true,
    escenas: [{ id: 'e1', nombre: 'Buenas noches', icono: 'noche' }, { id: 'e2', nombre: 'Llegué a casa', icono: 'casa' }, { id: 'e3', nombre: 'Película', icono: 'pelicula' }, { id: 'e4', nombre: 'Salir', icono: 'salir' }],
    items: [
      { id: 'l1', nombre: 'Living', tipo: 'luz', icono: 'lampara', on: true, disponible: true, brillo: 80, n: 1, nenc: 1, puede_brillo: true, puede_temp: true, puede_color: true },
      { id: 'l2', nombre: 'Comedor', tipo: 'luz', icono: 'foco', on: true, disponible: true, brillo: 55, n: 2, nenc: 2, puede_brillo: true, puede_temp: true },
      { id: 'l3', nombre: 'Escritorio', tipo: 'luz', icono: 'tira', on: true, disponible: true, brillo: 100, n: 1, nenc: 1, puede_brillo: true, puede_color: true },
      { id: 'l4', nombre: 'Dormitorio', tipo: 'luz', icono: 'velador', on: false, disponible: true, n: 1, nenc: 0, puede_brillo: true },
      { id: 'l5', nombre: 'Patio', tipo: 'luz', icono: 'exterior', on: false, disponible: true, n: 3, nenc: 0 },
      { id: 'p1', nombre: 'Cafetera', tipo: 'enchufe', icono: 'enchufe', on: false, disponible: true, n: 1, nenc: 0 },
      { id: 'p2', nombre: 'Ventilador', tipo: 'enchufe', icono: 'ventilador', on: true, disponible: true, n: 1, nenc: 1 },
      { id: 't1', nombre: 'TV del living', tipo: 'tv', icono: 'tv', on: false, disponible: true, n: 2, nenc: 0 },
      { id: 'v1', nombre: 'Robot', tipo: 'aspiradora', icono: 'aspiradora', on: false, disponible: true, n: 1, nenc: 0 },
      { id: 'o1', nombre: 'Riego del jardín', tipo: 'otro', icono: 'agua', on: false, disponible: true, n: 1, nenc: 0 },
    ],
  };

  const portada = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff7a59"/><stop offset="1" stop-color="#6a4cff"/></linearGradient></defs><rect width="120" height="120" fill="url(#g)"/><circle cx="60" cy="60" r="30" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="6"/><circle cx="60" cy="60" r="6" fill="#fff"/></svg>');
  const reproductor = { activo: true, sonando: true, app: 'Spotify', titulo: 'Horizonte', artista: 'Lumen Trío', album: 'Mapas', posicion: 74, duracion: 213, volumen: 62, caratula: portada, caratula_id: 'demo', puede: { anterior: true, siguiente: true } };

  const reglas = {
    reglas: [
      { id: 'paraguas', activa: true, cuando: '07:30', dias: 'lun-vie', si: { llueve: true }, entonces: { decir: 'Lleva paraguas, está lloviendo.' } },
      { id: 'cpu-caliente', activa: true, cada: 10, si: { cpu_mayor: 85 }, entonces: { decir: 'El procesador va muy caliente.' } },
      { id: 'disco-lleno', activa: true, cada: 60, si: { disco_libre_menor: 50 }, entonces: { decir: 'Queda poco espacio en disco.' } },
      { id: 'abrigo', activa: false, cuando: '08:00', dias: 'todos', si: { clima_temp_menor: 8 }, entonces: { decir: 'Hace frío, abrígate.' } },
    ],
    lecturas: { clima_temp: 17.4, cpu: 54, gpu: 47, ram: 46, disco_libre: 712 },
    ultimo: 'paraguas · hoy 07:30',
  };
  const escucha = { estado: 'dormida', activa: true, modelo: true, conocida: true, palabra: 'chucky', sugeridas: ['chucky', 'jarvis', 'oye panel'], extra: [], atajo: 'insert', microfono: 'Micrófono (USB Audio)' };

  const respuestas = {
    estado: () => ({ proyectos, grupos, avisos: [], acrilico: false, apariencia, silencio: false, inicio_windows: true, monitor: monitor(), pedir_vista: null, comprobando: false, listo: true, hace: 12 }),
    apariencia: () => apariencia,
    apariencia_guardar: (d) => Object.assign(apariencia, d || {}),
    inicio_windows: () => true,
    preferencias: () => ({ inicio_windows: true }),
    google_estado: () => ({ credenciales: true, conectado: true, cuenta: 'demo@ejemplo.cl' }),
    icono: () => null,
    ha_estado: () => ha,
    ha_config: () => ({ url: 'http://homeassistant.local:8123', tiene_token: true, items: ha.items }),
    camaras: () => [],
    reproductor_estado: () => reproductor,
    reglas_lista: () => reglas,
    comandos_lista: () => ({
      comandos: [
        { frases: ['prende la luz del living', 'enciende el living'], accion: 'ha_encender', args: { boton: 'Living' } },
        { frases: ['buenas noches'], accion: 'ha_escena', args: { escena: 'Buenas noches' } },
        { frases: ['cómo está el pc', 'estado del computador'], accion: 'resumen_pc', args: {} },
        { frases: ['levanta la tienda'], accion: 'levantar', args: { proyecto: 'Tienda online' } },
        { frases: ['pon música', 'ponme música'], accion: 'musica', args: {} },
      ],
      acciones: [], gemini: { clave: true, modelo: 'gemini-flash-latest' },
    }),
    musica_config: () => ({ url: 'https://music.apple.com/cl/playlist/demo', nombre: 'Mi estación' }),
    escucha_estado: () => escucha,
    escucha_microfonos: () => ({ lista: ['Micrófono (USB Audio)', 'Micrófono del monitor'], actual: 'Micrófono (USB Audio)' }),
    foco_estado: () => foco,
    hw_estado: () => null,
    modelos: () => ({ lista: [], elegido: null, ajustes: {}, general: {} }),
    nota_editar: () => foco,
  };

  const api = new Proxy({}, {
    get: (_, nombre) => async (...args) => {
      const r = respuestas[nombre];
      if (!r) console.debug('[demo] sin respuesta para', nombre, args);
      return r ? r(...args) : null;
    },
  });
  window.pywebview = { api };
  document.documentElement.dataset.tema = tema;
  // ?captura=1: no entry animations or transitions, so a headless screenshot never lands mid-fade.
  if (q.get('captura')) {
    const st = document.createElement('style');
    st.textContent = '*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition:none!important}';
    document.head.appendChild(st);
  }
  addEventListener('load', () => {
    dispatchEvent(new Event('pywebviewready'));
    const v = q.get('vista');
    if (v && typeof irA === 'function') setTimeout(() => irA(v), 600);
  });
})();
