/* =============================================================================
   tarjeta.js — Tarjetas para compartir resultados (imagen vertical para historias).
   Va en public/tarjeta.js
   -----------------------------------------------------------------------------
   Se arma todo en el navegador (sin IA, sin servidor, sin costo).
   Uso desde una página:  PuroTextoTarjeta.abrir({ tipo: 'juego' | 'muletillas' | 'detector', ... })
   ========================================================================== */
(function () {
  'use strict';

  var W = 1080, H = 1920;
  var C = {
    verde: '#264B4A', terracota: '#B84E2E', crema: '#FBF7F1', suave: '#5E6F6D',
    ok: '#2F7D5B', rosado: '#F2DDD2', linea: '#E3D5BE'
  };
  var SERIF = 'Lora, Georgia, "Times New Roman", serif';
  var SANS = 'Inter, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';

  /* ---------- utilidades de dibujo ---------- */
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function txt(ctx, t, x, y, font, color, align, base) {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = align || 'center';
    ctx.textBaseline = base || 'alphabetic';
    ctx.fillText(t, x, y);
  }
  function lineas(ctx, t, maxW) {
    var pal = t.split(' '), res = [], act = '';
    pal.forEach(function (p) {
      var prueba = act ? act + ' ' + p : p;
      if (ctx.measureText(prueba).width > maxW && act) { res.push(act); act = p; } else { act = prueba; }
    });
    if (act) res.push(act);
    return res;
  }
  function recortar(ctx, t, maxW) {
    if (ctx.measureText(t).width <= maxW) return t;
    while (t.length > 1 && ctx.measureText(t + '…').width > maxW) t = t.slice(0, -1);
    return t + '…';
  }
  function pildora(ctx, t, cx, cy, fg, bg) {
    ctx.font = '600 34px ' + SANS;
    try { ctx.letterSpacing = '3px'; } catch (e) {}
    var w = ctx.measureText(t).width + 72, h = 72;
    rr(ctx, cx - w / 2, cy - h / 2, w, h, h / 2);
    ctx.fillStyle = bg; ctx.fill();
    ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(t, cx + 1, cy + 2);
    try { ctx.letterSpacing = '0px'; } catch (e) {}
  }
  function sinEmoji(t) {
    return String(t || '').replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '').replace(/\s+/g, ' ').trim();
  }

  function cargarImagen(src) {
    return new Promise(function (ok) {
      var im = new Image();
      im.onload = function () { ok(im); };
      im.onerror = function () { ok(null); };
      im.src = src;
    });
  }
  function fuentes() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var carga = Promise.all([
      document.fonts.load('500 100px Lora'), document.fonts.load('italic 500 100px Lora'),
      document.fonts.load('700 100px Lora'), document.fonts.load('400 40px Inter'),
      document.fonts.load('600 40px Inter')
    ]).catch(function () {});
    return Promise.race([carga, new Promise(function (r) { setTimeout(r, 1800); })]);
  }

  /* ---------- contenido de cada tipo de tarjeta (dentro del recuadro central) ---------- */
  function contenidoJuego(ctx, d, cx) {
    pildora(ctx, '¿HUMANO O IA?', cx, 530, C.terracota, C.rosado);
    txt(ctx, d.aciertos + '/' + d.total, cx, 830, '500 290px ' + SERIF, C.terracota);
    ctx.font = '500 70px ' + SERIF;
    var tit = lineas(ctx, sinEmoji(d.titulo), 820);
    tit.slice(0, 2).forEach(function (l, i) { txt(ctx, l, cx, 1020 + i * 80, '500 70px ' + SERIF, C.verde); });
    // puntitos: uno por ronda
    var n = d.total, r = 34, gap = 30, total = n * r * 2 + (n - 1) * gap, x0 = cx - total / 2 + r, y = 1160;
    for (var i = 0; i < n; i++) {
      var x = x0 + i * (r * 2 + gap), acerto = !!(d.rondas && d.rondas[i]);
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = acerto ? C.ok : C.rosado; ctx.fill();
      ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = acerto ? '#fff' : C.terracota;
      ctx.beginPath();
      if (acerto) { ctx.moveTo(x - 14, y + 2); ctx.lineTo(x - 4, y + 13); ctx.lineTo(x + 16, y - 12); }
      else { ctx.moveTo(x - 12, y - 12); ctx.lineTo(x + 12, y + 12); ctx.moveTo(x + 12, y - 12); ctx.lineTo(x - 12, y + 12); }
      ctx.stroke();
    }
    txt(ctx, '¿A vos te sale mejor?', cx, 1300, 'italic 500 56px ' + SERIF, C.suave);
    txt(ctx, '¿Te animás?', cx, 1370, 'italic 500 56px ' + SERIF, C.suave);
  }

  function contenidoMuletillas(ctx, d, cx) {
    pildora(ctx, 'DETECTOR DE MULETILLAS', cx, 530, C.terracota, C.rosado);
    var comparar = (d.antes !== null && d.antes !== undefined && d.antes !== d.total);
    var baseNum = 850;
    if (comparar) {
      ctx.font = '500 250px ' + SERIF;
      var wa = ctx.measureText(String(d.antes)).width, wb = ctx.measureText(String(d.total)).width, fl = 150, sp = 50;
      var tot = wa + fl + wb + sp * 2, x = cx - tot / 2;
      txt(ctx, String(d.antes), x, baseNum, '500 250px ' + SERIF, C.suave, 'left');
      ctx.strokeStyle = C.terracota; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      var ax = x + wa + sp, ay = baseNum - 90;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + fl, ay); ctx.moveTo(ax + fl - 36, ay - 36); ctx.lineTo(ax + fl, ay); ctx.lineTo(ax + fl - 36, ay + 36); ctx.stroke();
      txt(ctx, String(d.total), x + wa + fl + sp * 2, baseNum, '500 250px ' + SERIF, d.total < d.antes ? C.ok : C.terracota, 'left');
      txt(ctx, 'muletillas de IA: antes y ahora', cx, 925, '600 42px ' + SANS, C.verde);
      var cambio = d.total === 0 ? '¡Cero muletillas!' : (d.total < d.antes ? 'Bajé ' + (d.antes - d.total) + (d.antes - d.total === 1 ? ' muletilla' : ' muletillas') : 'Subieron ' + (d.total - d.antes));
      txt(ctx, cambio, cx, 1030, '500 62px ' + SERIF, d.total < d.antes ? C.ok : C.terracota);
    } else {
      txt(ctx, String(d.total), cx, baseNum, '500 330px ' + SERIF, d.total === 0 ? C.ok : C.terracota);
      txt(ctx, d.total === 1 ? 'muletilla de IA en ' + d.palabras + ' palabras' : 'muletillas de IA en ' + d.palabras + ' palabras', cx, 935, '600 42px ' + SANS, C.verde);
    }
    var top = (d.top || []).slice(0, 3);
    var yEtiq = comparar ? 1115 : 1030, yPil = comparar ? 1150 : 1070, yHook = comparar ? 1440 : 1385;
    if (top.length) {
      var etiqueta = comparar ? 'Todavía me quedan' : (top[0].n > 1 ? 'Las que más repetí' : 'Mis muletillas');
      txt(ctx, etiqueta, cx, yEtiq, '400 34px ' + SANS, C.suave);
      var colores = { 1: '#B84E2E', 2: '#3F7774', 3: '#C9961E' };
      top.forEach(function (t, i) {
        var y = yPil + i * (comparar ? 84 : 86), x = 130, w = 820, h = 68;
        rr(ctx, x, y, w, h, 34); ctx.fillStyle = '#F4ECDF'; ctx.fill();
        ctx.beginPath(); ctx.arc(x + 38, y + h / 2, 12, 0, Math.PI * 2); ctx.fillStyle = colores[t.cat] || C.terracota; ctx.fill();
        ctx.font = '600 34px ' + SANS;
        var frase = recortar(ctx, '«' + t.texto + '»', w - 150);
        txt(ctx, frase, x + 68, y + h / 2 + 2, '600 34px ' + SANS, C.verde, 'left', 'middle');
        txt(ctx, '×' + t.n, x + w - 34, y + h / 2 + 2, '600 32px ' + SANS, C.suave, 'right', 'middle');
      });
      if (!comparar) txt(ctx, '¿Y las tuyas?', cx, yHook, 'italic 500 56px ' + SERIF, C.suave);
    } else if (comparar) {
      txt(ctx, '¿Y tu texto?', cx, 1200, 'italic 500 56px ' + SERIF, C.suave);
    } else {
      txt(ctx, sinEmoji(d.veredicto) || 'Se lee natural', cx, 1080, '500 62px ' + SERIF, C.verde);
      txt(ctx, '¿Y tu texto?', cx, 1230, 'italic 500 56px ' + SERIF, C.suave);
    }
  }

  function contenidoDetector(ctx, d, cx) {
    pildora(ctx, 'NATURALIDAD DEL TEXTO', cx, 530, C.terracota, C.rosado);
    txt(ctx, d.puntaje + '%', cx, 860, '500 330px ' + SERIF, d.puntaje >= 60 ? C.ok : C.terracota);
    ctx.font = '500 66px ' + SERIF;
    lineas(ctx, sinEmoji(d.veredicto), 820).slice(0, 2).forEach(function (l, i) {
      txt(ctx, l, cx, 985 + i * 76, '500 66px ' + SERIF, C.verde);
    });
    // medidor
    var x0 = 140, ancho = 800, y = 1135, h = 30;
    var g = ctx.createLinearGradient(x0, 0, x0 + ancho, 0);
    g.addColorStop(0, '#B84E2E'); g.addColorStop(0.45, '#D9A441'); g.addColorStop(1, '#2F7D5B');
    rr(ctx, x0, y, ancho, h, h / 2); ctx.fillStyle = g; ctx.fill();
    var mx = x0 + ancho * Math.max(0, Math.min(100, d.puntaje)) / 100;
    ctx.beginPath(); ctx.arc(mx, y + h / 2, 30, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.lineWidth = 8; ctx.strokeStyle = C.verde; ctx.stroke();
    txt(ctx, 'Suena a IA', x0, y + 95, '400 32px ' + SANS, C.suave, 'left');
    txt(ctx, 'Suena humano', x0 + ancho, y + 95, '400 32px ' + SANS, C.suave, 'right');
    txt(ctx, '¿Y el tuyo?', cx, 1335, 'italic 500 56px ' + SERIF, C.suave);
  }

  /* ---------- la imagen completa ---------- */
  function dibujar(d) {
    return Promise.all([fuentes(), cargarImagen('/logo-icono.png')]).then(function (res) {
      var logo = res[1];
      var cv = document.createElement('canvas');
      cv.width = W; cv.height = H;
      var ctx = cv.getContext('2d');
      var cx = W / 2;

      var fondo = ctx.createLinearGradient(0, 0, 0, H);
      fondo.addColorStop(0, '#F3EADB'); fondo.addColorStop(1, '#E6D8C3');
      ctx.fillStyle = fondo; ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 0.1;
      ctx.fillStyle = C.terracota; ctx.beginPath(); ctx.arc(1020, 110, 250, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = C.verde; ctx.beginPath(); ctx.arc(70, 1780, 330, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;

      // logo + nombre
      ctx.font = '700 74px ' + SERIF;
      var w1 = ctx.measureText('Puro').width, w2 = ctx.measureText('Texto').width;
      var ic = logo ? 96 : 0, sep = logo ? 26 : 0;
      var x = cx - (ic + sep + w1 + w2) / 2;
      if (logo) ctx.drawImage(logo, x, 265, ic, ic);
      txt(ctx, 'Puro', x + ic + sep, 340, '700 74px ' + SERIF, C.verde, 'left');
      txt(ctx, 'Texto', x + ic + sep + w1, 340, '700 74px ' + SERIF, C.terracota, 'left');

      // recuadro central
      ctx.save();
      ctx.shadowColor = 'rgba(38,75,74,0.18)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 24;
      rr(ctx, 60, 440, 960, 1010, 64); ctx.fillStyle = C.crema; ctx.fill();
      ctx.restore();

      if (d.tipo === 'juego') contenidoJuego(ctx, d, cx);
      else if (d.tipo === 'muletillas') contenidoMuletillas(ctx, d, cx);
      else contenidoDetector(ctx, d, cx);

      // botón-invitación
      var url = d.tipo === 'juego' ? 'purotexto.com/humano-o-ia' : (d.tipo === 'muletillas' ? 'purotexto.com/muletillas' : 'purotexto.com');
      rr(ctx, 110, 1500, 860, 170, 85); ctx.fillStyle = C.terracota; ctx.fill();
      txt(ctx, d.tipo === 'juego' ? 'Jugá gratis' : 'Probalo gratis', cx, 1578, '700 54px ' + SANS, '#fff');
      txt(ctx, url, cx, 1636, '500 40px ' + SANS, 'rgba(255,255,255,0.9)');
      if (d.nota) txt(ctx, d.nota, cx, 1725, '400 30px ' + SANS, C.suave);
      return cv;
    });
  }

  /* ---------- ventana para ver y compartir ---------- */
  var CSS =
    '.pt-tj-fondo{position:fixed;inset:0;z-index:99999;background:rgba(20,40,40,.62);display:flex;align-items:center;justify-content:center;padding:16px;overflow-y:auto}' +
    '.pt-tj-caja{background:var(--superficie,#FBF7F1);color:var(--texto,#1E3A3A);border-radius:24px;padding:20px;max-width:420px;width:100%;box-shadow:0 24px 60px rgba(0,0,0,.35);font-family:var(--fuente,Inter,system-ui,sans-serif);text-align:center}' +
    '.pt-tj-caja h2{font-family:var(--fuente-editorial,Lora,Georgia,serif);font-weight:500;font-size:1.3rem;margin:0 0 12px}' +
    '.pt-tj-img{display:block;width:auto;max-width:100%;max-height:62vh;margin:0 auto 14px;border-radius:14px;box-shadow:0 6px 24px rgba(38,75,74,.2)}' +
    '.pt-tj-carga{padding:60px 0;color:var(--texto-suave,#5E6F6D)}' +
    '.pt-tj-acciones{display:flex;flex-direction:column;gap:10px}' +
    '.pt-tj-acciones button{font:inherit;font-weight:600;border-radius:999px;padding:13px 20px;cursor:pointer;border:2px solid var(--terracota,#B84E2E)}' +
    '.pt-tj-pri{background:var(--terracota,#B84E2E);color:#fff}' +
    '.pt-tj-sec{background:transparent;color:var(--terracota,#B84E2E)}' +
    '.pt-tj-cerrar{background:none!important;border:0!important;color:var(--texto-suave,#5E6F6D)!important;font-weight:400!important;text-decoration:underline}' +
    '.pt-tj-nota{font-size:.85rem;color:var(--texto-suave,#5E6F6D);margin:12px 0 0;min-height:1.2em}';

  var fondoAbierto = null;
  function cerrar() {
    if (fondoAbierto) { fondoAbierto.remove(); fondoAbierto = null; }
    document.removeEventListener('keydown', alTeclear);
  }
  function alTeclear(e) { if (e.key === 'Escape') cerrar(); }

  function el(tag, cls, texto) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (texto) e.textContent = texto;
    return e;
  }

  function abrir(datos) {
    cerrar();
    if (!document.getElementById('pt-tj-estilos')) {
      var st = document.createElement('style');
      st.id = 'pt-tj-estilos'; st.textContent = CSS;
      document.head.appendChild(st);
    }
    var fondo = el('div', 'pt-tj-fondo');
    var caja = el('div', 'pt-tj-caja');
    caja.setAttribute('role', 'dialog'); caja.setAttribute('aria-modal', 'true'); caja.setAttribute('aria-label', 'Tarjeta para compartir');
    caja.appendChild(el('h2', '', 'Tu tarjeta'));
    var carga = el('div', 'pt-tj-carga', 'Preparando tu tarjeta…');
    caja.appendChild(carga);
    fondo.appendChild(caja);
    fondo.addEventListener('click', function (e) { if (e.target === fondo) cerrar(); });
    document.body.appendChild(fondo);
    document.addEventListener('keydown', alTeclear);
    fondoAbierto = fondo;

    dibujar(datos).then(function (cv) {
      cv.toBlob(function (blob) {
        if (!blob || fondoAbierto !== fondo) return;
        var url = URL.createObjectURL(blob);
        var archivo = null;
        try { archivo = new File([blob], 'purotexto-tarjeta.png', { type: 'image/png' }); } catch (e) {}
        var puedeCompartir = !!(archivo && navigator.canShare && navigator.canShare({ files: [archivo] }));

        carga.remove();
        var img = el('img', 'pt-tj-img');
        img.src = url; img.alt = 'Tarjeta con tu resultado en PuroTexto';
        caja.appendChild(img);

        var acciones = el('div', 'pt-tj-acciones');
        var nota = el('p', 'pt-tj-nota', puedeCompartir ? 'Tocá «Compartir» y elegí Instagram, WhatsApp u otra app.' : 'Descargala y subila a tus historias o a tus chats.');
        if (puedeCompartir) {
          var bc = el('button', 'pt-tj-pri', 'Compartir');
          bc.type = 'button';
          bc.addEventListener('click', function () {
            navigator.share({ files: [archivo], title: 'PuroTexto', text: datos.texto || 'Mirá mi resultado en PuroTexto' }).catch(function () {});
          });
          acciones.appendChild(bc);
        }
        var bd = el('button', puedeCompartir ? 'pt-tj-sec' : 'pt-tj-pri', 'Descargar imagen');
        bd.type = 'button';
        bd.addEventListener('click', function () {
          var a = document.createElement('a');
          a.href = url; a.download = 'purotexto-tarjeta.png';
          document.body.appendChild(a); a.click(); a.remove();
          nota.textContent = 'Listo: la imagen quedó en tus descargas.';
        });
        acciones.appendChild(bd);
        var bx = el('button', 'pt-tj-cerrar', 'Cerrar');
        bx.type = 'button';
        bx.addEventListener('click', cerrar);
        acciones.appendChild(bx);
        caja.appendChild(acciones);
        caja.appendChild(nota);
      }, 'image/png');
    }).catch(function () {
      carga.textContent = 'No pudimos armar la tarjeta. Probá de nuevo en un momento.';
    });
  }

  window.PuroTextoTarjeta = { abrir: abrir, dibujar: dibujar };
})();
