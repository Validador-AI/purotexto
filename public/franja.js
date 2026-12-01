/* =============================================================================
   franja.js — Franja de aviso arriba de cada página (la persona la puede cerrar).
   Va en public/franja.js
   -----------------------------------------------------------------------------
   Para cambiar el mensaje: editá solo las líneas de abajo y subí este archivo.
   Si cambiás el mensaje, cambiá también el ID: así reaparece para quienes la cerraron.
   Para sacarla de todo el sitio: poné ACTIVA = false.
   ========================================================================== */
(function () {
  var ACTIVA = true;
  var ID = 'humano-o-ia-1';
  var TEXTO = '🎲 Nuevo: ¿Humano o IA? ¿Te animás a adivinar quién escribió?';
  var ENLACE_TEXTO = 'Jugar ahora →';
  var ENLACE_URL = '/humano-o-ia';

  if (!ACTIVA) return;
  if (location.pathname.indexOf('humano-o-ia') !== -1) return; // en el juego no hace falta
  var clave = 'purotexto_franja_' + ID;
  try { if (localStorage.getItem(clave)) return; } catch (e) {}

  function poner() {
    var cont = document.querySelector('.contenido-principal');
    if (!cont) return;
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
    cont.insertBefore(franja, cont.firstChild);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', poner);
  else poner();
})();
