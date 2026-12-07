/*
  CONTROLES DE TECLADO, RATÓN Y PANTALLA TÁCTIL (equivalente a Controles.pde)
  Conserva todos los atajos originales de Processing (WASD, B, V, P, O, C, R, T,
  G, H, J, K, L, M, I, Esc, 1/2/3, Flechas, Enter, X, F) y añade soporte táctil.
*/
window.VDR = window.VDR || {};

window.VDR.Controles = (function () {
  var CFG = window.VDR.CFG;
  var Estado = window.VDR.Estado;
  var MathUtil = window.VDR.Math;

  var ultimoX = 0;
  var ultimoY = 0;
  var distanciaPinch = null;
  var teclasActivas = {};

  function limpiarTeclas() {
    Estado.teclas = {};
    teclasActivas = {};
  }

  function inicializar() {
    var contenedor = window.VDR.App.contenedor;

    window.addEventListener("keydown", function (ev) {
      var tecla = ev.key;
      if (tecla === "Escape") {
        ev.preventDefault();
        if (!teclasActivas.Escape) {
          teclasActivas.Escape = true;
          window.VDR.Juego.volverPantalla();
        }
        return;
      }

      if (tecla === "ArrowLeft" || tecla === "ArrowRight") {
        ev.preventDefault();
        teclasActivas[tecla] = true;
        return;
      }

      var lower = tecla.length === 1 ? tecla.toLowerCase() : tecla;
      if (lower === "w" || lower === "a" || lower === "s" || lower === "d") {
        Estado.teclas[lower] = true;
      }
      teclasActivas[lower] = true;
    });

    window.addEventListener("keyup", function (ev) {
      var tecla = ev.key;
      if (tecla === "Escape") {
        teclasActivas.Escape = false;
        return;
      }

      var lower = tecla.length === 1 ? tecla.toLowerCase() : tecla;
      var estabaPresionada = !!teclasActivas[lower];
      teclasActivas[lower] = false;
      if (lower === "w" || lower === "a" || lower === "s" || lower === "d") {
        Estado.teclas[lower] = false;
      }
      if (!estabaPresionada) return;

      var Juego = window.VDR.Juego;
      var Construccion = window.VDR.Construccion;
      var Pruebas = window.VDR.Pruebas;
      var Camara = window.VDR.Camara;

      if (lower === "m") {
        window.VDR.Audio.cambiar("silencio");
        return;
      }
      if (lower === "i" && (Estado.pantalla === CFG.PANTALLA_JUGANDO || Estado.pantalla === CFG.PANTALLA_PAUSA)) {
        Juego.abrirPantalla(CFG.PANTALLA_AYUDA);
        return;
      }
      if (Estado.pantalla !== CFG.PANTALLA_JUGANDO) return;
      if (window.VDR.AccionConstructor.trabajoEnCurso()) return;

      if (lower === "ArrowLeft" && Estado.modoConstruccion) {
        Construccion.seleccionarTramo(Estado.tramoSeleccionado - 1);
        return;
      }
      if (lower === "ArrowRight" && Estado.modoConstruccion) {
        Construccion.seleccionarTramo(Estado.tramoSeleccionado + 1);
        return;
      }

      if (lower === "b") Juego.ejecutarAccion("construir");
      if (lower === "v") Juego.ejecutarAccion("vistaPrueba");
      if (lower === "p") Juego.ejecutarAccion("probar");
      if (lower === "o" && Estado.panelPruebas) Juego.ejecutarAccion("detener");
      if (lower === "c") Camara.alternarVista();
      if (lower === "r") Camara.volverAVistaInicial();
      if (lower === "t" && !Estado.panelPruebas) window.VDR.Constructor.reiniciar();
      if (lower === "g") Estado.mostrarEjes = !Estado.mostrarEjes;
      if (lower === "h") window.VDR.Ambiente.alternarEfecto(0);
      if (lower === "j") window.VDR.Ambiente.alternarEfecto(1);
      if (lower === "k") window.VDR.Ambiente.alternarEfecto(2);
      if (lower === "l") window.VDR.Ambiente.alternarEfecto(3);

      if (Estado.modoConstruccion) {
        if (lower === "1" || lower === "2" || lower === "3") {
          Construccion.seleccionarMaterial(parseInt(lower, 10) - 1);
        }
        if (lower === "Enter") Juego.ejecutarAccion("colocar");
        if (lower === "x") Juego.ejecutarAccion("quitar");
        if (lower === "f") Juego.ejecutarAccion("refuerzo");
      }

      if (Estado.panelPruebas && (lower === "1" || lower === "2" || lower === "3")) {
        Pruebas.seleccionarVehiculo(parseInt(lower, 10) - 1);
      }
    });

    // Rotación orbital con ratón sobre el lienzo 3D
    contenedor.addEventListener("mousedown", function (ev) {
      if (ev.button !== 0 || Estado.pantalla !== CFG.PANTALLA_JUGANDO) return;
      Estado.arrastreDesdeMapa = true;
      ultimoX = ev.clientX;
      ultimoY = ev.clientY;
    });

    window.addEventListener("mousemove", function (ev) {
      if (!Estado.arrastreDesdeMapa || Estado.pantalla !== CFG.PANTALLA_JUGANDO) return;
      var dx = ev.clientX - ultimoX;
      var dy = ev.clientY - ultimoY;
      ultimoX = ev.clientX;
      ultimoY = ev.clientY;

      Estado.giroObjetivo -= dx * 0.008;
      Estado.elevacionObjetivo = MathUtil.constrain(Estado.elevacionObjetivo + dy * 0.006, 0.25, 1.45);
      if (!Estado.modoConstruccion) Estado.vistaElevada = false;
    });

    window.addEventListener("mouseup", function () {
      Estado.arrastreDesdeMapa = false;
    });

    // Zoom con rueda del ratón
    contenedor.addEventListener("wheel", function (ev) {
      if (Estado.pantalla !== CFG.PANTALLA_JUGANDO) return;
      ev.preventDefault();
      var paso = ev.deltaY > 0 ? 80 : -80;
      Estado.distanciaObjetivo = MathUtil.constrain(Estado.distanciaObjetivo + paso, 350, 2400);
    }, { passive: false });

    // Soporte táctil (1 dedo orbita cámara, 2 dedos hacen zoom)
    contenedor.addEventListener("touchstart", function (ev) {
      if (Estado.pantalla !== CFG.PANTALLA_JUGANDO) return;
      if (ev.touches.length === 1) {
        Estado.arrastreDesdeMapa = true;
        ultimoX = ev.touches[0].clientX;
        ultimoY = ev.touches[0].clientY;
        distanciaPinch = null;
      } else if (ev.touches.length === 2) {
        Estado.arrastreDesdeMapa = false;
        distanciaPinch = MathUtil.dist2D(
          ev.touches[0].clientX,
          ev.touches[0].clientY,
          ev.touches[1].clientX,
          ev.touches[1].clientY
        );
      }
    }, { passive: true });

    contenedor.addEventListener("touchmove", function (ev) {
      if (Estado.pantalla !== CFG.PANTALLA_JUGANDO) return;
      if (ev.touches.length === 1 && Estado.arrastreDesdeMapa) {
        var dx = ev.touches[0].clientX - ultimoX;
        var dy = ev.touches[0].clientY - ultimoY;
        ultimoX = ev.touches[0].clientX;
        ultimoY = ev.touches[0].clientY;
        Estado.giroObjetivo -= dx * 0.009;
        Estado.elevacionObjetivo = MathUtil.constrain(Estado.elevacionObjetivo + dy * 0.007, 0.25, 1.45);
        if (!Estado.modoConstruccion) Estado.vistaElevada = false;
      } else if (ev.touches.length === 2 && distanciaPinch !== null) {
        var nuevaDist = MathUtil.dist2D(
          ev.touches[0].clientX,
          ev.touches[0].clientY,
          ev.touches[1].clientX,
          ev.touches[1].clientY
        );
        var delta = distanciaPinch - nuevaDist;
        distanciaPinch = nuevaDist;
        Estado.distanciaObjetivo = MathUtil.constrain(Estado.distanciaObjetivo + delta * 3.5, 350, 2400);
      }
    }, { passive: true });

    contenedor.addEventListener("touchend", function () {
      Estado.arrastreDesdeMapa = false;
      distanciaPinch = null;
    });
  }

  return {
    inicializar: inicializar,
    limpiarTeclas: limpiarTeclas
  };
})();
