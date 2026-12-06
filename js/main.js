// Interacciones de la página CardioGen

(function () {
  "use strict";

  var reducirMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Menú móvil
  var botonMenu = document.getElementById("menu-boton");
  var menu = document.getElementById("menu");

  function alternarMenu(abrir) {
    var estaAbierto = typeof abrir === "boolean" ? abrir : !menu.classList.contains("abierto");
    menu.classList.toggle("abierto", estaAbierto);
    botonMenu.classList.toggle("abierto", estaAbierto);
    botonMenu.setAttribute("aria-expanded", String(estaAbierto));
    botonMenu.setAttribute("aria-label", estaAbierto ? "Cerrar menú" : "Abrir menú");
  }

  botonMenu.addEventListener("click", function () { alternarMenu(); });

  // Cierra el menú al elegir una opción
  menu.querySelectorAll("a").forEach(function (enlace) {
    enlace.addEventListener("click", function () { alternarMenu(false); });
  });

  // Sombra del encabezado al desplazarse
  var encabezado = document.getElementById("encabezado");
  function revisarEncabezado() {
    encabezado.classList.toggle("desplazado", window.scrollY > 20);
  }
  window.addEventListener("scroll", revisarEncabezado, { passive: true });
  revisarEncabezado();

  // Revelado de elementos al entrar en pantalla
  var elementosRevelar = document.querySelectorAll(".revelar");
  if ("IntersectionObserver" in window && !reducirMovimiento) {
    var observadorRevelar = new IntersectionObserver(function (entradas, observador) {
      entradas.forEach(function (entrada) {
        if (entrada.isIntersecting) {
          entrada.target.classList.add("visible");
          observador.unobserve(entrada.target);
        }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });

    // Escalonado sencillo para tarjetas dentro del mismo grupo
    elementosRevelar.forEach(function (elemento, indice) {
      elemento.style.transitionDelay = (indice % 3) * 0.08 + "s";
      observadorRevelar.observe(elemento);
    });
  } else {
    elementosRevelar.forEach(function (elemento) { elemento.classList.add("visible"); });
  }

  // Contadores animados
  var formatoNumero = function (valor, decimales) {
    return valor.toLocaleString("es-MX", {
      minimumFractionDigits: decimales,
      maximumFractionDigits: decimales
    });
  };

  function animarContador(elemento) {
    var destino = parseFloat(elemento.dataset.count);
    var prefijo = elemento.dataset.prefijo || "";
    var sufijo = elemento.dataset.sufijo || "";
    var decimales = parseInt(elemento.dataset.decimales || "0", 10);
    var duracion = 1600;
    var inicio = null;

    function paso(marca) {
      if (inicio === null) inicio = marca;
      var progreso = Math.min((marca - inicio) / duracion, 1);
      // Curva suave al final
      var eased = 1 - Math.pow(1 - progreso, 3);
      var actual = destino * eased;
      elemento.textContent = prefijo + formatoNumero(actual, decimales) + sufijo;
      if (progreso < 1) {
        requestAnimationFrame(paso);
      } else {
        elemento.textContent = prefijo + formatoNumero(destino, decimales) + sufijo;
      }
    }
    requestAnimationFrame(paso);
  }

  // Barras de distribución de costos
  function animarBarras(contenedor) {
    contenedor.querySelectorAll(".barra-parte").forEach(function (parte) {
      parte.style.width = parte.dataset.ancho + "%";
    });
  }

  var contadores = document.querySelectorAll("[data-count]");
  var barra = document.querySelector(".barra-distribucion");

  if ("IntersectionObserver" in window && !reducirMovimiento) {
    var observadorDatos = new IntersectionObserver(function (entradas, observador) {
      entradas.forEach(function (entrada) {
        if (!entrada.isIntersecting) return;
        var objetivo = entrada.target;
        if (objetivo.hasAttribute("data-count")) {
          animarContador(objetivo);
        } else {
          animarBarras(objetivo);
        }
        observador.unobserve(objetivo);
      });
    }, { threshold: 0.4 });

    contadores.forEach(function (contador) { observadorDatos.observe(contador); });
    if (barra) observadorDatos.observe(barra);
  } else {
    contadores.forEach(function (contador) {
      contador.textContent = contador.dataset.prefijo + formatoNumero(parseFloat(contador.dataset.count), parseInt(contador.dataset.decimales || "0", 10)) + (contador.dataset.sufijo || "");
    });
    if (barra) animarBarras(barra);
  }

  // Parallax suave del banner
  var imagenBanner = document.getElementById("banner-img");
  if (imagenBanner && !reducirMovimiento) {
    var seccionBanner = imagenBanner.closest(".banner");
    var pendiente = false;

    function actualizarParallax() {
      pendiente = false;
      var rect = seccionBanner.getBoundingClientRect();
      var altoVentana = window.innerHeight;
      if (rect.bottom < 0 || rect.top > altoVentana) return;
      // Progreso del banner dentro de la ventana, de -1 a 1
      var progreso = (rect.top + rect.height / 2 - altoVentana / 2) / altoVentana;
      imagenBanner.style.transform = "translate3d(0, " + (progreso * -6).toFixed(2) + "%, 0)";
    }

    window.addEventListener("scroll", function () {
      if (!pendiente) {
        pendiente = true;
        requestAnimationFrame(actualizarParallax);
      }
    }, { passive: true });
    actualizarParallax();
  }
})();
