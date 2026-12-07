/*
  PUNTO DE ENTRADA PRINCIPAL (equivalente a ConstructorPuentes3D.pde)
  Configura el renderizador WebGL, inicializa los módulos en orden
  y ejecuta el ciclo de animación independiente de la tasa de cuadros.
*/
(function () {
  var App = window.VDR.App;
  var Estado = window.VDR.Estado;
  var MathUtil = window.VDR.Math;

  var tiempoAnterior = 0;

  function inicializarRenderizador() {
    App.contenedor = document.getElementById("escena-contenedor");
    App.scene = new THREE.Scene();

    var ancho = window.innerWidth || 1100;
    var alto = window.innerHeight || 720;
    App.camera = new THREE.PerspectiveCamera(60, ancho / alto, 10, 9000);

    App.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    App.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    App.renderer.setSize(ancho, alto);
    App.renderer.shadowMap.enabled = Estado.mostrarSombras;
    App.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    App.contenedor.appendChild(App.renderer.domElement);
  }

  function manejarRedimension() {
    var ancho = window.innerWidth || 1100;
    var alto = window.innerHeight || 720;
    App.camera.aspect = ancho / alto;
    App.camera.updateProjectionMatrix();
    App.renderer.setSize(ancho, alto);
  }

  function manejarFoco() {
    Estado.ventanaActiva = !document.hidden;
    if (!Estado.ventanaActiva) {
      window.VDR.Controles.limpiarTeclas();
      Estado.arrastreDesdeMapa = false;
    }
    window.VDR.Audio.actualizar();
  }

  function cicloPrincipal(ahora) {
    window.requestAnimationFrame(cicloPrincipal);

    var segundos = MathUtil.constrain((ahora - tiempoAnterior) / 1000, 0, 0.05);
    tiempoAnterior = ahora;

    window.VDR.Juego.actualizar(segundos);
    window.VDR.Audio.actualizar();
    window.VDR.Camara.actualizar(segundos);

    window.VDR.Escenario.actualizar();
    window.VDR.Decoracion.actualizar();
    window.VDR.Construccion.actualizarVisuales();
    window.VDR.Constructor.actualizarVisuales();
    window.VDR.AccionConstructor.actualizarVisuales();
    window.VDR.Vehiculos.actualizarVisuales();

    App.renderer.render(App.scene, App.camera);
    window.VDR.Interfaz.actualizar(false);
  }

  function iniciarAplicacion() {
    if (typeof window.THREE === "undefined") {
      document.getElementById("interfaz-capa").innerHTML =
        '<div class="velo-pantalla"><div class="tarjeta modal-chico">' +
        '<h2 class="titulo-medio">Sin conexión a Three.js</h2>' +
        '<p class="subtitulo">No se pudo cargar la biblioteca 3D desde internet. Verifica tu conexión y recarga la página.</p>' +
        "</div></div>";
      return;
    }

    inicializarRenderizador();

    // Inicialización ordenada de módulos
    window.VDR.Texturas.inicializar();
    window.VDR.Ambiente.inicializar();
    window.VDR.Escenario.inicializar();
    window.VDR.Decoracion.inicializar();
    window.VDR.Construccion.inicializarDatos();
    window.VDR.Construccion.inicializarEscena();
    window.VDR.Pruebas.inicializar();
    window.VDR.Constructor.inicializar();
    window.VDR.AccionConstructor.inicializar();
    window.VDR.Vehiculos.inicializar();
    window.VDR.Camara.inicializar();
    window.VDR.Juego.inicializar();
    window.VDR.Audio.inicializar();
    window.VDR.Controles.inicializar();
    window.VDR.Interfaz.inicializar();

    window.addEventListener("resize", manejarRedimension);
    document.addEventListener("visibilitychange", manejarFoco);

    tiempoAnterior = performance.now();
    window.requestAnimationFrame(cicloPrincipal);
  }

  window.addEventListener("DOMContentLoaded", iniciarAplicacion);
})();
