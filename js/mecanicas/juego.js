/*
  CONTROL GENERAL DEL JUEGO (equivalente a Juego.pde)
  Gestiona la máquina de estados de pantallas, la campaña de 3 niveles,
  el modo libre, el reloj de simulación y las acciones compartidas.
*/
window.VDR = window.VDR || {};

window.VDR.Juego = (function () {
  var CFG = window.VDR.CFG;
  var Estado = window.VDR.Estado;
  var MathUtil = window.VDR.Math;

  function inicializar() {
    Estado.pantalla = CFG.PANTALLA_MENU;
    Estado.hayPartida = false;
    Estado.nivelActual = -1;

    // Puente demostrativo de portada (acero reforzado)
    for (var i = 0; i < CFG.NUMERO_TRAMOS; i++) {
      Estado.plataformas[i] = CFG.ACERO;
      Estado.refuerzos[i] = true;
      Estado.progresoTramos[i] = 1;
    }
  }

  function nivelDesbloqueado(n) {
    return n >= 0 && n < CFG.PRESUPUESTOS.length && (n === 0 || Estado.nivelesSuperados[n - 1]);
  }

  function siguienteNivelPendiente() {
    for (var i = 0; i < Estado.nivelesSuperados.length; i++) {
      if (!Estado.nivelesSuperados[i]) return i;
    }
    return 0;
  }

  function dentroDelPresupuesto() {
    return Estado.nivelActual < 0 || window.VDR.Construccion.costoPuente() <= CFG.PRESUPUESTOS[Estado.nivelActual];
  }

  function notificar(mensaje) {
    Estado.avisoJuego = mensaje;
    Estado.segundosAviso = 4.5;
  }

  function empezarNivel(n, conservarPuente) {
    if (!nivelDesbloqueado(n)) return;
    if (!conservarPuente) window.VDR.Construccion.inicializarDatos();
    window.VDR.Pruebas.inicializar();
    window.VDR.Constructor.reiniciar();

    Estado.nivelActual = n;
    Estado.vehiculoSeleccionado = n;
    Estado.hayPartida = true;
    Estado.resultadoProcesado = false;
    Estado.esperaResultado = 0;
    Estado.pantalla = CFG.PANTALLA_JUGANDO;
    Estado.modoConstruccion = true;
    window.VDR.Controles.limpiarTeclas();
    Estado.arrastreDesdeMapa = false;
    window.VDR.Camara.activarVistaMapa();
    notificar("Nivel " + (n + 1) + ": " + CFG.DESCRIPCIONES_NIVEL[n]);
  }

  function empezarLibre() {
    window.VDR.Construccion.inicializarDatos();
    window.VDR.Pruebas.inicializar();
    window.VDR.Constructor.reiniciar();

    Estado.nivelActual = -1;
    Estado.hayPartida = true;
    Estado.resultadoProcesado = false;
    Estado.esperaResultado = 0;
    Estado.pantalla = CFG.PANTALLA_JUGANDO;
    Estado.modoConstruccion = true;
    window.VDR.Controles.limpiarTeclas();
    window.VDR.Camara.activarVistaMapa();
    notificar("Modo libre: construye y elige cualquiera de los tres vehículos.");
  }

  function actualizar(segundos) {
    Estado.tiempoAmbiente += segundos;
    Estado.segundosAviso = Math.max(0, Estado.segundosAviso - segundos);
    if (Estado.pantalla !== CFG.PANTALLA_JUGANDO) return;

    window.VDR.Construccion.actualizar(segundos);
    window.VDR.Pruebas.actualizar(segundos);

    if (window.VDR.AccionConstructor.trabajoEnCurso()) {
      window.VDR.AccionConstructor.actualizar(segundos);
    } else {
      window.VDR.Constructor.actualizar(segundos);
    }

    if (!Estado.panelPruebas || Estado.resultadoProcesado) return;
    if (Estado.estadoPrueba === CFG.PRUEBA_EXITOSA) {
      Estado.esperaResultado += segundos;
      if (Estado.esperaResultado >= 0.45) mostrarResultado();
    } else if (Estado.estadoPrueba === CFG.PRUEBA_FALLIDA && Estado.tiempoFallo >= 0.8) {
      mostrarResultado();
    }
  }

  function mostrarResultado() {
    Estado.resultadoProcesado = true;
    if (Estado.estadoPrueba === CFG.PRUEBA_EXITOSA && dentroDelPresupuesto() && Estado.nivelActual >= 0) {
      Estado.nivelesSuperados[Estado.nivelActual] = true;
    }
    Estado.pantalla = CFG.PANTALLA_RESULTADO;
    window.VDR.Audio.reproducirEfecto(
      Estado.estadoPrueba === CFG.PRUEBA_EXITOSA ? CFG.SONIDO_EXITO : CFG.SONIDO_FALLO
    );
    window.VDR.Controles.limpiarTeclas();
    Estado.arrastreDesdeMapa = false;
  }

  function pausar() {
    if (Estado.pantalla !== CFG.PANTALLA_JUGANDO) return;
    Estado.pantalla = CFG.PANTALLA_PAUSA;
    window.VDR.Controles.limpiarTeclas();
    Estado.arrastreDesdeMapa = false;
  }

  function continuar() {
    if (!Estado.hayPartida) return;
    Estado.pantalla =
      Estado.resultadoProcesado &&
      (Estado.estadoPrueba === CFG.PRUEBA_EXITOSA || Estado.estadoPrueba === CFG.PRUEBA_FALLIDA)
        ? CFG.PANTALLA_RESULTADO
        : CFG.PANTALLA_JUGANDO;
    window.VDR.Controles.limpiarTeclas();
    window.VDR.Camara.volverAVistaInicial();
  }

  function abrirPantalla(destino) {
    Estado.pantallaAnterior = Estado.pantalla;
    Estado.pantalla = destino;
    window.VDR.Controles.limpiarTeclas();
    Estado.arrastreDesdeMapa = false;
  }

  function volverPantalla() {
    if (Estado.pantalla === CFG.PANTALLA_AYUDA || Estado.pantalla === CFG.PANTALLA_OPCIONES) {
      Estado.pantalla = Estado.pantallaAnterior;
    } else if (Estado.pantalla === CFG.PANTALLA_NIVELES) {
      Estado.pantalla = CFG.PANTALLA_MENU;
    } else if (Estado.pantalla === CFG.PANTALLA_PAUSA) {
      continuar();
    } else if (Estado.pantalla === CFG.PANTALLA_JUGANDO) {
      pausar();
    } else if (Estado.pantalla === CFG.PANTALLA_RESULTADO) {
      editarDespuesDePrueba();
    }
    window.VDR.Controles.limpiarTeclas();
  }

  function irAlMenu() {
    Estado.pantalla = CFG.PANTALLA_MENU;
    window.VDR.Controles.limpiarTeclas();
    Estado.arrastreDesdeMapa = false;
  }

  function camaraDePortada() {
    return (
      Estado.pantalla === CFG.PANTALLA_MENU ||
      Estado.pantalla === CFG.PANTALLA_NIVELES ||
      ((Estado.pantalla === CFG.PANTALLA_AYUDA || Estado.pantalla === CFG.PANTALLA_OPCIONES) &&
        Estado.pantallaAnterior === CFG.PANTALLA_MENU)
    );
  }

  function solicitarPrueba() {
    var Pruebas = window.VDR.Pruebas;
    if (Estado.pantalla !== CFG.PANTALLA_JUGANDO || Pruebas.pruebaEnCurso()) return;
    if (window.VDR.AccionConstructor.trabajoEnCurso()) {
      notificar("Espera a que el constructor termine de colocar.");
      return;
    }
    if (!Estado.panelPruebas) Pruebas.alternarPanelPruebas();
    if (Estado.nivelActual >= 0) Pruebas.seleccionarVehiculo(Estado.nivelActual);
    Pruebas.iniciarPrueba();
    if (!Pruebas.pruebaEnCurso()) notificar(Estado.resultadoPrueba);
  }

  function editarDespuesDePrueba() {
    window.VDR.Pruebas.cerrarPruebasParaEditar();
    Estado.resultadoProcesado = false;
    Estado.esperaResultado = 0;
    Estado.pantalla = CFG.PANTALLA_JUGANDO;
    Estado.modoConstruccion = true;
    window.VDR.Controles.limpiarTeclas();
    window.VDR.Camara.activarVistaMapa();
    notificar("Ajusta los materiales y refuerzos; pulsa Probar cuando esté listo.");
  }

  function ejecutarAccion(accion) {
    var Construccion = window.VDR.Construccion;
    var Pruebas = window.VDR.Pruebas;
    var Accion = window.VDR.AccionConstructor;
    var Audio = window.VDR.Audio;

    if (accion.indexOf("audio:") === 0) {
      Audio.cambiar(accion.substring(6));
      return;
    }
    if (accion.indexOf("opciones:") === 0) {
      Estado.paginaOpciones = MathUtil.constrain(parseInt(accion.substring(9), 10) || 0, 0, 1);
      return;
    }
    if (accion === "jugar") { empezarNivel(siguienteNivelPendiente(), false); return; }
    if (accion === "continuar") { continuar(); return; }
    if (accion === "niveles") { abrirPantalla(CFG.PANTALLA_NIVELES); return; }
    if (accion === "libre") { empezarLibre(); return; }
    if (accion === "ayuda") { abrirPantalla(CFG.PANTALLA_AYUDA); return; }
    if (accion === "opciones") { abrirPantalla(CFG.PANTALLA_OPCIONES); return; }
    if (accion === "volver") { volverPantalla(); return; }
    if (accion === "menu") { irAlMenu(); return; }
    if (accion.indexOf("nivel:") === 0) {
      empezarNivel(parseInt(accion.substring(6), 10), false);
      return;
    }
    if (accion.indexOf("ayuda:") === 0) {
      Estado.paginaAyuda = MathUtil.constrain(parseInt(accion.substring(6), 10) || 0, 0, 2);
      return;
    }
    if (accion.indexOf("efecto:") === 0) {
      window.VDR.Ambiente.alternarEfecto(parseInt(accion.substring(7), 10));
      return;
    }
    if (
      accion === "siguiente" &&
      Estado.pantalla === CFG.PANTALLA_RESULTADO &&
      Estado.estadoPrueba === CFG.PRUEBA_EXITOSA &&
      Estado.nivelActual >= 0 &&
      Estado.nivelActual < 2
    ) {
      empezarNivel(Estado.nivelActual + 1, true);
      return;
    }
    if (accion === "editar" && Estado.pantalla === CFG.PANTALLA_RESULTADO) {
      editarDespuesDePrueba();
      return;
    }

    if (Estado.pantalla !== CFG.PANTALLA_JUGANDO) return;
    if (accion === "pausa") { pausar(); return; }
    if (Accion.trabajoEnCurso()) {
      notificar("El constructor está ocupado. Espera un momento.");
      return;
    }
    if (accion === "construir") {
      Construccion.alternarConstruccion();
      if (Pruebas.pruebaEnCurso()) notificar(Estado.resultadoPrueba);
    }
    if (accion === "vistaPrueba") Pruebas.alternarPanelPruebas();
    if (accion === "probar") solicitarPrueba();
    if (accion === "detener") { Pruebas.detenerPrueba(); notificar(Estado.resultadoPrueba); }
    if (accion.indexOf("material:") === 0) Construccion.seleccionarMaterial(parseInt(accion.substring(9), 10));
    if (accion.indexOf("tramo:") === 0) Construccion.seleccionarTramo(parseInt(accion.substring(6), 10));
    if (accion.indexOf("vehiculo:") === 0) Pruebas.seleccionarVehiculo(parseInt(accion.substring(9), 10));
    if (accion === "colocar") Accion.solicitarColocacion();
    if (accion === "quitar") {
      var antesMat = Estado.plataformas[Estado.tramoSeleccionado];
      Construccion.quitarTramo();
      if (antesMat !== CFG.VACIO && Estado.plataformas[Estado.tramoSeleccionado] === CFG.VACIO) {
        Audio.reproducirEfecto(CFG.SONIDO_QUITAR);
      }
      notificar(Estado.avisoConstruccion);
    }
    if (accion === "refuerzo") {
      var antesRef = Estado.refuerzos[Estado.tramoSeleccionado];
      Construccion.alternarRefuerzo();
      if (antesRef !== Estado.refuerzos[Estado.tramoSeleccionado]) {
        Audio.reproducirEfecto(CFG.SONIDO_REFUERZO);
      }
      notificar(Estado.avisoConstruccion);
    }
  }

  return {
    inicializar: inicializar,
    nivelDesbloqueado: nivelDesbloqueado,
    dentroDelPresupuesto: dentroDelPresupuesto,
    notificar: notificar,
    actualizar: actualizar,
    abrirPantalla: abrirPantalla,
    volverPantalla: volverPantalla,
    camaraDePortada: camaraDePortada,
    ejecutarAccion: ejecutarAccion
  };
})();
