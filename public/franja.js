/* =============================================================================
   franja.js — Avisito arriba de cada página (la persona lo puede cerrar).
   Va en public/franja.js
   -----------------------------------------------------------------------------
   Para cambiar el mensaje: editá solo las líneas de abajo y subí este archivo.
   Si cambiás el mensaje, cambiá también el ID: así reaparece para quienes lo cerraron.
   Para sacarlo de todo el sitio: poné ACTIVA = false.
   ========================================================================== */
(function () {
  var ACTIVA = true;
  var ID = 'humano-o-ia-2';
  var TEXTO = '🎲 Nuevo: ¿Humano o IA? ¿Te animás a adivinar?';
  var ENLACE_TEXTO = 'Jugar';
  var ENLACE_URL = '/humano-o-ia';

  if (!ACTIVA) return;
  if (location.pathname.indexOf('humano-o-ia') !== -1) return; // en el juego no hace falta
  var clave = 'purotexto_franja_' + ID;
  try { if (localStorage.getItem(clave)) return; } catch (e) {}

  var CSS =
    '.franja-nuevo{display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;width:fit-content;max-width:calc(100% - 32px);margin:14px auto 0;padding:7px 8px 7px 18px;background:var(--superficie,#fff);border:1px solid var(--linea,#E2D7C8);border-radius:999px;box-shadow:0 2px 10px rgba(38,75,74,.08);font-family:var(--fuente,Inter,system-ui,sans-serif);font-size:.88rem;color:var(--texto,#1E3A3A);text-align:center}' +
    '.franja-nuevo a{background:var(--terracota,#B84E2E);color:#fff;text-decoration:none;font-weight:600;padding:6px 16px;border-radius:999px;white-space:nowrap}' +
    '.franja-nuevo a:hover{background:var(--terracota-hover,#9E3C1F)}' +
    '.franja-cerrar{background:none;border:0;color:var(--texto-suave,#576564);font-size:1rem;line-height:1;padding:6px 9px;cursor:pointer;border-radius:50%}' +
    '.franja-cerrar:hover{background:var(--superficie-suave,#EDE6DD)}' +
    '@media (max-width:520px){.franja-nuevo{flex-wrap:nowrap;border-radius:18px;padding:8px 6px 8px 14px;gap:8px;font-size:.82rem;text-align:left}.franja-nuevo span{flex:1}}';

  function poner() {
    var cont = document.querySelector('.contenido-principal');
    if (!cont) return;
    var estilo = document.createElement('style');
    estilo.textContent = CSS;
    document.head.appendChild(estilo);

    var franja = document.createElement('div');
    franja.className = 'franja-nuevo';
    franja.setAttribute('role', 'region');
    franja.setAttribute('aria-label', 'Novedad');

    var span = document.createElement('span');
    span.textContent = TEXTO;
    var enlace = document.createElement('a');
    enlace.href = ENLACE_URL;
    enlace.textContent = ENLACE_TEXTO;
    var cerrar = document.createElement('button');
    cerrar.type = 'button';
    cerrar.className = 'franja-cerrar';
    cerrar.setAttribute('aria-label', 'Cerrar aviso');
    cerrar.textContent = '✕';
    cerrar.addEventListener('click', function () {
      franja.remove();
      try { localStorage.setItem(clave, '1'); } catch (e) {}
    });

    franja.appendChild(span);
    franja.appendChild(enlace);
    franja.appendChild(cerrar);
    var principal = cont.querySelector('main');
    cont.insertBefore(franja, principal || cont.firstChild);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', poner);
  else poner();
})();
