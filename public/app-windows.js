/* Agrega el enlace "App para Windows" (Microsoft Store) al menú lateral y al pie.
   Se carga igual en todas las páginas. Para cambiar el enlace, se edita solo acá. */
(function () {
  var URL_STORE = 'https://apps.microsoft.com/detail/9P9R4VLMNQHJ?hl=es&gl=AR';
  var ICONO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5.5l7-1v7H3z"></path><path d="M12 4.3l9-1.3v8.5h-9z"></path><path d="M3 12.5h7v7l-7-1z"></path><path d="M12 12.5h9V21l-9-1.3z"></path></svg>';

  function agregar() {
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
