/*
  ESTADO CENTRALIZADO DE LA APLICACIÓN
  Mantiene las variables compartidas entre simulación, cámara,
  construcción, pruebas, opciones visuales y audio.
*/
window.VDR = window.VDR || {};

(function () {
  var CFG = window.VDR.CFG;

  window.VDR.App = {
    scene: null,
    camera: null,
    renderer: null,
    contenedor: null,
    grupos: {}
  };

  window.VDR.Estado = {
    // Opciones visuales (Ambiente.pde)
    mostrarSombras: true,
    mostrarDetalles: true,
    usarTexturas: true,
    brilloEspecular: true,
    mostrarEjes: false,
    tiempoAmbiente: 0,

    // Pantalla y campaña (Juego.pde)
    pantalla: CFG.PANTALLA_MENU,
    pantallaAnterior: CFG.PANTALLA_MENU,
    nivelActual: -1,
    nivelesSuperados: [false, false, false],
    paginaAyuda: 0,
    paginaOpciones: 0,
    hayPartida: false,
    resultadoProcesado: false,
    esperaResultado: 0,
    avisoJuego: "",
    segundosAviso: 0,

    // Construcción del puente (Construccion.pde)
    plataformas: [],
    refuerzos: [],
    progresoTramos: [],
    tramoSeleccionado: 0,
    materialSeleccionado: CFG.MADERA,
    modoConstruccion: false,
    avisoConstruccion: "Elige material y tramo; después pulsa Colocar.",

    // Constructor (Constructor.pde)
    constructorX: CFG.INICIO_CONSTRUCTOR_X,
    constructorZ: CFG.INICIO_CONSTRUCTOR_Z,
    anguloConstructor: Math.PI / 2,
    fasePaso: 0,
    amplitudPaso: 0,
    caminando: false,
    movimientoBloqueado: false,

    // Acción animada de colocación (AccionConstructor.pde)
    faseTrabajo: CFG.SIN_TRABAJO,
    tramoTrabajo: 0,
    materialTrabajo: CFG.MADERA,
    tiempoTrabajo: 0,
    inicioTrabajoX: 0,
    inicioTrabajoZ: 0,
    destinoTrabajoX: 0,
    longitudTrabajoZ: 0,
    longitudTrabajoX: 0,
    salidaPieza: { x: 0, y: 0, z: 0 },

    // Cámara (Camara.pde)
    giroActual: CFG.GIRO_INICIAL,
    elevacionActual: CFG.ELEVACION_INICIAL,
    distanciaActual: CFG.DISTANCIA_INICIAL,
    giroObjetivo: CFG.GIRO_INICIAL,
    elevacionObjetivo: CFG.ELEVACION_INICIAL,
    distanciaObjetivo: CFG.DISTANCIA_INICIAL,
    focoX: CFG.INICIO_CONSTRUCTOR_X,
    focoY: 35,
    focoZ: 0,
    vistaElevada: false,

    // Pruebas de carga (Pruebas.pde)
    panelPruebas: false,
    vehiculoSeleccionado: CFG.BICICLETA,
    estadoPrueba: CFG.PRUEBA_LISTA,
    tramoFallido: -1,
    progresoRecorrido: 0,
    vehiculoX: 0,
    giroRuedas: 0,
    tiempoFallo: 0,
    resultadoPrueba: "Elige un vehículo y pulsa Probar.",

    // Entradas (Controles.pde)
    teclas: {},
    arrastreDesdeMapa: false,
    ventanaActiva: true,

    // Audio (Audio.pde)
    musicaActivada: true,
    efectosActivados: true,
    silencioGeneral: false,
    volumenMusica: 0.35,
    volumenEfectos: 0.55,
    audioDisponible: true,
    detalleAudio: ""
  };
})();
