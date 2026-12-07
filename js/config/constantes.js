/*
  CONSTANTES Y UTILIDADES MATEMÁTICAS
  Centraliza medidas del escenario, parámetros físicos, costos,
  presupuestos de niveles y funciones matemáticas reutilizables.
*/
window.VDR = window.VDR || {};

window.VDR.CFG = {
  // Dimensiones del escenario (Escenario.pde y Ambiente.pde)
  MITAD_RIO: 170,
  ANCHO_ORILLA: 420,
  LARGO_MAPA: 700,
  NUMERO_TRAMOS: 6,
  ANCHO_CAMINO: 100,
  EXTENSION_PAISAJE: 900,

  // Dirección solar (Ambiente.pde: SOL_DY > 0 hacia abajo en Processing)
  SOL_DX: 0.55,
  SOL_DY: 1.0,
  SOL_DZ: -0.35,

  // Materiales y costos (Construccion.pde y Pruebas.pde)
  VACIO: -1,
  MADERA: 0,
  ACERO: 1,
  CONCRETO: 2,
  COSTO_MADERA: 10,
  COSTO_ACERO: 25,
  COSTO_CONCRETO: 40,
  COSTO_REFUERZO: 8,
  CAPACIDAD_MADERA: 2,
  CAPACIDAD_ACERO: 5,
  CAPACIDAD_CONCRETO: 8,
  BONO_REFUERZO: 2,

  // Geometría del puente (en Y positivo hacia arriba para Three.js)
  ALTURA_PUENTE: 5.8,
  GROSOR_PUENTE: 8,
  DURACION_COLOCACION: 0.35,

  // Personaje constructor (Constructor.pde)
  VELOCIDAD_CONSTRUCTOR: 140,
  ESCALA_CONSTRUCTOR: 1.0,
  RADIO_CONSTRUCTOR: 24,
  INICIO_CONSTRUCTOR_X: -350,
  INICIO_CONSTRUCTOR_Z: 0,
  FRECUENCIA_PASO: 0.12,

  // Animación de colocación (AccionConstructor.pde)
  SIN_TRABAJO: 0,
  ACERCANDO: 1,
  ENTREGANDO: 2,
  TERMINANDO: 3,
  VELOCIDAD_TRABAJO: 240,
  DURACION_ENTREGA: 1.05,
  ALTURA_ARCO_PIEZA: 26,

  // Cámara (Camara.pde)
  GIRO_INICIAL: -0.65,
  ELEVACION_INICIAL: 0.60,
  DISTANCIA_INICIAL: 620,
  SUAVIDAD_CAMARA: 0.12,

  // Vehículos y pruebas (Pruebas.pde)
  BICICLETA: 0,
  MOTO: 1,
  CARRO: 2,
  PRUEBA_LISTA: 0,
  PRUEBA_EN_MARCHA: 1,
  PRUEBA_EXITOSA: 2,
  PRUEBA_FALLIDA: 3,
  CARGA_BICICLETA: 1,
  CARGA_MOTO: 3,
  CARGA_CARRO: 6,
  VELOCIDAD_BICICLETA: 65,
  VELOCIDAD_MOTO: 95,
  VELOCIDAD_CARRO: 80,
  ESCALA_VEHICULO: 1.0,

  // Pantallas y campaña (Juego.pde)
  PANTALLA_MENU: 0,
  PANTALLA_NIVELES: 1,
  PANTALLA_JUGANDO: 2,
  PANTALLA_PAUSA: 3,
  PANTALLA_AYUDA: 4,
  PANTALLA_OPCIONES: 5,
  PANTALLA_RESULTADO: 6,
  TITULOS_NIVEL: [
    "La primera conexión",
    "Un nuevo recorrido",
    "La gran travesía"
  ],
  DESCRIPCIONES_NIVEL: [
    "Conecta las dos orillas para que cruce la bicicleta.",
    "Mejora tu puente para soportar el paso de una moto.",
    "Prepara una estructura capaz de sostener el carro."
  ],
  PRESUPUESTOS: [80, 130, 220],

  // Efectos de sonido (Audio.pde)
  SONIDO_CLIC: 0,
  SONIDO_COLOCAR: 1,
  SONIDO_REFUERZO: 2,
  SONIDO_QUITAR: 3,
  SONIDO_EXITO: 4,
  SONIDO_FALLO: 5,
  SONIDO_PASO: 6,
  ARCHIVOS_EFECTOS: [
    "clic.wav",
    "colocar.wav",
    "refuerzo.wav",
    "quitar.wav",
    "exito.wav",
    "fallo.wav",
    "paso.wav"
  ]
};

window.VDR.Math = {
  lerp: function (a, b, t) {
    return a + (b - a) * t;
  },

  constrain: function (valor, minimo, maximo) {
    return Math.max(minimo, Math.min(maximo, valor));
  },

  factorLerp: function (suavidad, segundos) {
    return 1 - Math.pow(1 - suavidad, segundos * 60);
  },

  interpolarAngulo: function (actual, destino, factor) {
    var diferencia = Math.atan2(
      Math.sin(destino - actual),
      Math.cos(destino - actual)
    );
    return actual + diferencia * factor;
  },

  suavizarEntrega: function (t) {
    return t * t * (3 - 2 * t);
  },

  dist2D: function (x1, y1, x2, y2) {
    return Math.hypot(x2 - x1, y2 - y1);
  },

  degToRad: function (grados) {
    return (grados * Math.PI) / 180;
  },

  rgbHex: function (r, g, b) {
    var rr = Math.max(0, Math.min(255, Math.round(r)));
    var gg = Math.max(0, Math.min(255, Math.round(g)));
    var bb = Math.max(0, Math.min(255, Math.round(b)));
    return (rr << 16) | (gg << 8) | bb;
  },

  mezclarHex: function (hexA, hexB, t) {
    var rA = (hexA >> 16) & 255;
    var gA = (hexA >> 8) & 255;
    var bA = hexA & 255;
    var rB = (hexB >> 16) & 255;
    var gB = (hexB >> 8) & 255;
    var bB = hexB & 255;
    return this.rgbHex(
      this.lerp(rA, rB, t),
      this.lerp(gA, gB, t),
      this.lerp(bA, bB, t)
    );
  }
};
