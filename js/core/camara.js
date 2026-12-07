/*
  CÁMARA ORBITAL Y SEGUIMIENTO SUAVE (equivalente a Camara.pde)
  Usa interpolación lineal (lerp) independiente de FPS para seguir al
  constructor, al vehículo en prueba, la vista elevada del mapa o la portada.
*/
window.VDR = window.VDR || {};

window.VDR.Camara = (function () {
  var CFG = window.VDR.CFG;
  var Estado = window.VDR.Estado;
  var App = window.VDR.App;
  var MathUtil = window.VDR.Math;

  function inicializar() {
    volverAVistaInicial();
    Estado.giroActual = Estado.giroObjetivo;
    Estado.elevacionActual = Estado.elevacionObjetivo;
    Estado.distanciaActual = Estado.distanciaObjetivo;
    Estado.focoX = Estado.constructorX;
    Estado.focoY = 35;
    Estado.focoZ = Estado.constructorZ;
  }

  function actualizar(segundos) {
    var Juego = window.VDR.Juego;
    var Accion = window.VDR.AccionConstructor;
    var Construccion = window.VDR.Construccion;

    if (Juego.camaraDePortada()) {
      Estado.giroObjetivo = -0.35 + Math.sin(Estado.tiempoAmbiente * 0.045) * 0.18;
      Estado.elevacionObjetivo = 0.78;
      Estado.distanciaObjetivo = 1450;
    } else if (Accion.trabajoEnCurso()) {
      Estado.giroObjetivo = -0.65;
      Estado.elevacionObjetivo = 0.65;
      var centroTramo = Construccion.inicioTramo(Estado.tramoTrabajo) + CFG.MITAD_RIO / CFG.NUMERO_TRAMOS;
      Estado.distanciaObjetivo = Math.max(570, Math.abs(Estado.constructorX - centroTramo) * 1.6);
    }

    var factor = MathUtil.factorLerp(CFG.SUAVIDAD_CAMARA, segundos);
    Estado.giroActual = MathUtil.lerp(Estado.giroActual, Estado.giroObjetivo, factor);
    Estado.elevacionActual = MathUtil.lerp(Estado.elevacionActual, Estado.elevacionObjetivo, factor);
    Estado.distanciaActual = MathUtil.lerp(Estado.distanciaActual, Estado.distanciaObjetivo, factor);

    var objetivoX = Estado.constructorX;
    var objetivoY = 35;
    var objetivoZ = Estado.constructorZ;

    if (Estado.panelPruebas) {
      objetivoX = Estado.vehiculoX;
      objetivoY = 25;
      objetivoZ = 0;
    }
    if (Estado.vistaElevada) {
      objetivoX = 0;
      objetivoY = 0;
      objetivoZ = 0;
    }
    if (Juego.camaraDePortada()) {
      objetivoX = 100;
      objetivoY = 15;
      objetivoZ = 0;
    } else if (Accion.trabajoEnCurso()) {
      var centro = Construccion.inicioTramo(Estado.tramoTrabajo) + CFG.MITAD_RIO / CFG.NUMERO_TRAMOS;
      objetivoX = MathUtil.lerp(Estado.constructorX, centro, 0.35);
      objetivoY = 35;
      objetivoZ = Estado.constructorZ;
    }

    Estado.focoX = MathUtil.lerp(Estado.focoX, objetivoX, factor);
    Estado.focoY = MathUtil.lerp(Estado.focoY, objetivoY, factor);
    Estado.focoZ = MathUtil.lerp(Estado.focoZ, objetivoZ, factor);

    var ancho = window.innerWidth || 1100;
    var alto = window.innerHeight || 720;
    var factorVentana = Math.max(1, (1100 / 720) / (ancho / alto));
    var distanciaVista = Estado.distanciaActual * factorVentana;
    var radioHorizontal = distanciaVista * Math.cos(Estado.elevacionActual);

    var ojoX = Estado.focoX + radioHorizontal * Math.sin(Estado.giroActual);
    var ojoY = Estado.focoY + distanciaVista * Math.sin(Estado.elevacionActual);
    var ojoZ = Estado.focoZ + radioHorizontal * Math.cos(Estado.giroActual);

    App.camera.position.set(ojoX, ojoY, ojoZ);
    App.camera.lookAt(Estado.focoX, Estado.focoY, Estado.focoZ);
  }

  function alternarVista() {
    if (Estado.modoConstruccion) return;
    Estado.vistaElevada = !Estado.vistaElevada;
    if (Estado.vistaElevada) activarVistaMapa();
    else volverAVistaInicial();
  }

  function volverAVistaInicial() {
    if (Estado.modoConstruccion) {
      activarVistaMapa();
      return;
    }
    if (Estado.panelPruebas) {
      configurarCamaraPrueba();
      return;
    }
    Estado.vistaElevada = false;
    Estado.giroObjetivo = CFG.GIRO_INICIAL;
    Estado.elevacionObjetivo = CFG.ELEVACION_INICIAL;
    Estado.distanciaObjetivo = CFG.DISTANCIA_INICIAL;
  }

  function configurarCamaraPrueba() {
    Estado.vistaElevada = false;
    Estado.giroObjetivo = -0.65;
    Estado.elevacionObjetivo = 0.65;
    Estado.distanciaObjetivo = 700;
  }

  function activarVistaMapa() {
    Estado.vistaElevada = true;
    Estado.giroObjetivo = 0;
    Estado.elevacionObjetivo = 1.45;
    Estado.distanciaObjetivo = 1450;
  }

  return {
    inicializar: inicializar,
    actualizar: actualizar,
    alternarVista: alternarVista,
    volverAVistaInicial: volverAVistaInicial,
    configurarCamaraPrueba: configurarCamaraPrueba,
    activarVistaMapa: activarVistaMapa
  };
})();
