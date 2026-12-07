/*
  AMBIENTE, ILUMINACIÓN, MATERIALES Y SOMBRAS (equivalente a Ambiente.pde y Sombras.pde)
  Gestiona cielo degradado, luz ambiental, luz solar direccional con mapa de sombras
  y registro de materiales para alternar texturas (K) y brillo especular (L).
*/
window.VDR = window.VDR || {};

window.VDR.Ambiente = (function () {
  var CFG = window.VDR.CFG;
  var Estado = window.VDR.Estado;
  var App = window.VDR.App;

  var luzAmbiental = null;
  var luzSol = null;
  var materialesRegistrados = [];

  function inicializar() {
    var scene = App.scene;

    // Fondo degradado equivalente a dibujarCielo() en Ambiente.pde
    var cieloCanvas = document.createElement("canvas");
    cieloCanvas.width = 4;
    cieloCanvas.height = 256;
    var ctx = cieloCanvas.getContext("2d");
    var grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "rgb(125, 178, 202)");
    grad.addColorStop(1, "rgb(226, 235, 218)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 4, 256);
    scene.background = new THREE.CanvasTexture(cieloCanvas);
    scene.fog = new THREE.Fog(0xdbe6dc, 2200, 4600);

    // Luz ambiental suave
    luzAmbiental = new THREE.AmbientLight(0x8899aa, 0.72);
    scene.add(luzAmbiental);

    // Luz hemisférica ligera para conservar volumen en sombras
    var hemi = new THREE.HemisphereLight(0xcfe4ee, 0x6b7c68, 0.35);
    scene.add(hemi);

    // Luz solar direccional (en Three.js +Y es arriba, opuesto al rayo SOL_DX, -SOL_DY, SOL_DZ)
    luzSol = new THREE.DirectionalLight(0xeee2c8, 1.05);
    luzSol.position.set(-CFG.SOL_DX * 1400, CFG.SOL_DY * 1400, -CFG.SOL_DZ * 1400);
    luzSol.castShadow = true;
    luzSol.shadow.mapSize.width = 2048;
    luzSol.shadow.mapSize.height = 2048;
    luzSol.shadow.camera.near = 200;
    luzSol.shadow.camera.far = 3600;
    var rango = 1150;
    luzSol.shadow.camera.left = -rango;
    luzSol.shadow.camera.right = rango;
    luzSol.shadow.camera.top = rango;
    luzSol.shadow.camera.bottom = -rango;
    luzSol.shadow.bias = -0.0005;
    scene.add(luzSol);

    aplicarOpcionesVisuales();
  }

  function crearMaterial(opciones) {
    var colorPlano = opciones.color !== undefined ? opciones.color : 0xffffff;
    var textura = opciones.textura || null;
    var brillo = opciones.brillo !== undefined ? opciones.brillo : 25;
    var dureza = opciones.dureza !== undefined ? opciones.dureza : 12;
    var emisivo = opciones.emisivo !== undefined ? opciones.emisivo : 0x000000;
    var transparente = !!opciones.transparent;
    var opacidad = opciones.opacity !== undefined ? opciones.opacity : 1;

    var mat = new THREE.MeshPhongMaterial({
      color: textura && Estado.usarTexturas ? 0xffffff : colorPlano,
      map: textura && Estado.usarTexturas ? textura : null,
      specular: new THREE.Color(
        Estado.brilloEspecular ? brillo / 255 : 0,
        Estado.brilloEspecular ? brillo / 255 : 0,
        Estado.brilloEspecular ? brillo / 255 : 0
      ),
      shininess: dureza,
      emissive: new THREE.Color(emisivo),
      transparent: transparente,
      opacity: opacidad,
      side: opciones.side || THREE.FrontSide
    });

    materialesRegistrados.push({
      mat: mat,
      colorPlano: colorPlano,
      textura: textura,
      brillo: brillo
    });

    return mat;
  }

  function aplicarOpcionesVisuales() {
    if (App.renderer) {
      App.renderer.shadowMap.enabled = Estado.mostrarSombras;
      App.renderer.shadowMap.needsUpdate = true;
    }
    if (luzSol) {
      luzSol.castShadow = Estado.mostrarSombras;
    }
    if (App.grupos.decoracion) {
      App.grupos.decoracion.visible = Estado.mostrarDetalles;
    }

    for (var i = 0; i < materialesRegistrados.length; i++) {
      var item = materialesRegistrados[i];
      var usarTex = Estado.usarTexturas && item.textura !== null;
      item.mat.map = usarTex ? item.textura : null;
      item.mat.color.setHex(usarTex ? 0xffffff : item.colorPlano);
      var sp = Estado.brilloEspecular ? item.brillo / 255 : 0;
      item.mat.specular.setRGB(sp, sp, sp);
      item.mat.needsUpdate = true;
    }
  }

  function alternarEfecto(numero) {
    if (numero === 0) Estado.mostrarSombras = !Estado.mostrarSombras;
    if (numero === 1) Estado.mostrarDetalles = !Estado.mostrarDetalles;
    if (numero === 2) Estado.usarTexturas = !Estado.usarTexturas;
    if (numero === 3) Estado.brilloEspecular = !Estado.brilloEspecular;
    aplicarOpcionesVisuales();
  }

  function crearBloque(w, h, d, opciones) {
    var geom = new THREE.BoxGeometry(w, h, d);
    var mat = crearMaterial(opciones);
    var mesh = new THREE.Mesh(geom, mat);
    mesh.castShadow = opciones.castShadow !== false;
    mesh.receiveShadow = opciones.receiveShadow !== false;
    return mesh;
  }

  return {
    inicializar: inicializar,
    crearMaterial: crearMaterial,
    crearBloque: crearBloque,
    aplicarOpcionesVisuales: aplicarOpcionesVisuales,
    alternarEfecto: alternarEfecto
  };
})();
