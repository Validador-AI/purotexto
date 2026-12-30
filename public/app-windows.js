/* Agrega el enlace "App para Windows" (Microsoft Store) al menú lateral y al pie,
   pero SOLO en computadoras con Windows. En celulares y Mac se oculta.
   Se carga igual en todas las páginas. Para cambiar el enlace, se edita solo acá. */
(function () {
  var URL_STORE = 'https://apps.microsoft.com/detail/9P9R4VLMNQHJ?hl=es&gl=AR';
  var ICONO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5.5l7-1v7H3z"></path><path d="M12 4.3l9-1.3v8.5h-9z"></path><path d="M3 12.5h7v7l-7-1z"></path><path d="M12 12.5h9V21l-9-1.3z"></path></svg>';

  function esWindows() {
    var ua = navigator.userAgent || '';
    var plataforma = (navigator.userAgentData && navigator.userAgentData.platform) || '';
    if (/Windows Phone/i.test(ua)) return false;
    return plataforma === 'Windows' || /Windows NT/i.test(ua);
  }

  // Insignia oficial "Obtenerlo de Microsoft" (la dibuja Microsoft, no se modifica).
  // Va debajo de los íconos de redes del pie. Para cambiarla: ID_STORE y language.
  var ID_STORE = '9P9R4VLMNQHJ';
  function agregarInsignia() {
    if (document.querySelector('.pie-insignia-store')) return;
    var redes = document.querySelector('.pie-redes');
    if (!redes || !redes.parentNode) return;
    var caja = document.createElement('div');
    caja.className = 'pie-insignia-store solo-web';
    caja.style.marginTop = '14px';
    var insignia = document.createElement('ms-store-badge');
    insignia.setAttribute('productid', ID_STORE);
    insignia.setAttribute('language', 'es');
    insignia.setAttribute('cid', 'purotexto-pie');
    caja.appendChild(insignia);
    redes.parentNode.appendChild(caja);
    var estilo = document.createElement('style');
    estilo.textContent = 'ms-store-badge::part(img){max-height:48px;width:auto}';
    document.head.appendChild(estilo);
    var js = document.createElement('script');
    js.type = 'module';
    js.src = 'https://get.microsoft.com/badge/ms-store-badge.bundled.js';
    document.head.appendChild(js);
  }

  function agregar() {
    // Fuera de Windows: se oculta cualquier enlace a la Store que ya traiga la página
    if (!esWindows()) {
      var ocultar = document.querySelectorAll('.solo-web');
      for (var k = 0; k < ocultar.length; k++) ocultar[k].style.display = 'none';
      return;
    }

    // 0) Insignia oficial de Microsoft Store en el pie, debajo de las redes (solo Windows)
    agregarInsignia();

    // Si la página ya trae el enlace escrito a mano (como index.html), no se repite
    if (document.querySelector('.sidebar-app')) return;

    // 1) Menú lateral: arriba de "Hazte Premium"
    var abajo = document.querySelector('.sidebar-bottom');
    if (abajo) {
      var a = document.createElement('a');
      a.href = URL_STORE;
      a.className = 'sidebar-item sidebar-app solo-web';
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.innerHTML = ICONO + '<span>App para Windows</span>';
      abajo.insertBefore(a, abajo.firstChild);
    }

    // 2) Pie de página: en la columna "PuroTexto"
    var titulos = document.querySelectorAll('.pie-columna-titulo');
    for (var i = 0; i < titulos.length; i++) {
      if (titulos[i].textContent.trim() === 'PuroTexto') {
        var lista = titulos[i].parentNode.querySelector('ul');
        if (lista) {
          var li = document.createElement('li');
          li.className = 'solo-web';
          li.innerHTML = '<a href="' + URL_STORE + '" target="_blank" rel="noopener noreferrer">App para Windows</a>';
          lista.appendChild(li);
        }
        break;
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', agregar);
  } else {
    agregar();
  }
})();
