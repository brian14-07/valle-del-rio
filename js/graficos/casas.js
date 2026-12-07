/*
  CASAS DECORATIVAS (equivalente a Casas.pde)
  Construye 4 casas reutilizables en coordenadas locales con cimiento,
  paredes con textura de estuco, frontones, tejado inclinado con tejas,
  puerta, ventanas con marco, porche, chimenea, valla blanca y buzón.
*/
window.VDR = window.VDR || {};

window.VDR.Casas = (function () {
  var Ambiente = window.VDR.Ambiente;
  var Texturas = window.VDR.Texturas;
  var MathUtil = window.VDR.Math;

  function agregarCaja(grupo, x, y, z, ancho, alto, fondo, colorHex, textura) {
    var bloque = Ambiente.crearBloque(ancho, alto, fondo, {
      color: colorHex,
      textura: textura || null,
      brillo: 22,
      dureza: 8
    });
    bloque.position.set(x, y, z);
    grupo.add(bloque);
  }

  function agregarVentana(grupo, x, y, z, giro, marcoHex, vidrioHex) {
    var ventana = new THREE.Group();
    agregarCaja(ventana, 0, 0, 0, 19, 24, 2, marcoHex);
    agregarCaja(ventana, 0, 0, 1.5, 15, 20, 1, vidrioHex);
    agregarCaja(ventana, 0, 0, 2.5, 2, 21, 1, marcoHex);
    agregarCaja(ventana, 0, 0, 2.5, 16, 2, 1, marcoHex);
    agregarCaja(ventana, 0, -13, 2, 24, 3, 7, marcoHex);
    ventana.position.set(x, y, z);
    ventana.rotation.y = giro;
    grupo.add(ventana);
  }

  function crearFronton(lado, paredHex) {
    var geom = new THREE.BufferGeometry();
    var z = lado * 38;
    var verts = lado > 0
      ? new Float32Array([-44, 70, z, 44, 70, z, 0, 103, z])
      : new Float32Array([44, 70, z, -44, 70, z, 0, 103, z]);
    geom.setAttribute("position", new THREE.BufferAttribute(verts, 3));
    geom.computeVertexNormals();
    var mat = Ambiente.crearMaterial({
      color: paredHex,
      brillo: 18,
      dureza: 8,
      side: THREE.DoubleSide
    });
    var mesh = new THREE.Mesh(geom, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  function crearFaldon(lado, techoHex, texTejas) {
    var geom = new THREE.BufferGeometry();
    var verts;
    if (lado < 0) {
      verts = new Float32Array([
        -52, 69, -47,   0, 108, -47,   0, 108, 47,
        -52, 69, -47,   0, 108, 47,  -52, 69, 47
      ]);
    } else {
      verts = new Float32Array([
        0, 108, -47,  52, 69, -47,  52, 69, 47,
        0, 108, -47,  52, 69, 47,    0, 108, 47
      ]);
    }
    var uvs = new Float32Array([
      0, 0,  1, 0,  1, 1,
      0, 0,  1, 1,  0, 1
    ]);
    geom.setAttribute("position", new THREE.BufferAttribute(verts, 3));
    geom.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
    geom.computeVertexNormals();

    var mat = Ambiente.crearMaterial({
      color: techoHex,
      textura: texTejas,
      brillo: 24,
      dureza: 10,
      side: THREE.DoubleSide
    });
    var mesh = new THREE.Mesh(geom, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  function crearModeloCasa(paredRGB, techoRGB) {
    var grupo = new THREE.Group();
    var paredHex = MathUtil.rgbHex(paredRGB[0], paredRGB[1], paredRGB[2]);
    var techoHex = MathUtil.rgbHex(techoRGB[0], techoRGB[1], techoRGB[2]);
    var estuco = Texturas.crearTexturaCasa(paredRGB, false);
    var tejas = Texturas.crearTexturaCasa(techoRGB, true);

    var blanco = MathUtil.rgbHex(239, 229, 201);
    var madera = MathUtil.rgbHex(92, 66, 48);
    var vidrio = MathUtil.rgbHex(63, 122, 139);

    // Cimiento, cuerpo principal y zócalo
    agregarCaja(grupo, 0, 3, 0, 106, 6, 98, MathUtil.rgbHex(143, 151, 143));
    agregarCaja(grupo, 0, 38, 0, 88, 64, 76, paredHex, estuco);
    agregarCaja(grupo, 0, 8, 0, 92, 6, 80, MathUtil.rgbHex(170, 157, 128));

    // Frontones y faldones del tejado
    grupo.add(crearFronton(1, paredHex));
    grupo.add(crearFronton(-1, paredHex));
    grupo.add(crearFaldon(-1, techoHex, tejas));
    grupo.add(crearFaldon(1, techoHex, tejas));

    // Cumbrera y aleros
    agregarCaja(grupo, 0, 108, 0, 5, 4, 98, techoHex);
    agregarCaja(grupo, -52, 69, 0, 4, 4, 99, blanco);
    agregarCaja(grupo, 52, 69, 0, 4, 4, 99, blanco);

    // Esquinas y franja superior
    [-1, 1].forEach(function (sx) {
      [-1, 1].forEach(function (sz) {
        agregarCaja(grupo, sx * 44, 38, sz * 38, 4, 64, 4, blanco);
      });
    });
    agregarCaja(grupo, 0, 68, 39, 90, 4, 3, blanco);

    // Puerta y manija
    agregarCaja(grupo, 0, 25, 39, 19, 38, 3, madera);
    agregarCaja(grupo, 0, 33, 41, 12, 13, 1, MathUtil.rgbHex(168, 189, 166));
    agregarCaja(grupo, 6, 23, 42, 2, 2, 2, MathUtil.rgbHex(218, 179, 92));

    // Ventanas laterales, frontales, trasera y del frontón
    [-1, 1].forEach(function (lado) {
      agregarVentana(grupo, lado * 28, 42, 39, 0, blanco, vidrio);
      agregarVentana(grupo, lado * 45, 41, 0, lado * (Math.PI / 2), blanco, vidrio);
    });
    agregarVentana(grupo, 0, 42, -39, Math.PI, blanco, vidrio);
    agregarCaja(grupo, 0, 82, 39, 13, 13, 2, blanco);
    agregarCaja(grupo, 0, 82, 41, 9, 9, 1, vidrio);

    // Porche, escalón, pilares, marquesina y chimenea
    agregarCaja(grupo, 0, 3, 54, 44, 6, 31, MathUtil.rgbHex(163, 152, 126));
    agregarCaja(grupo, 0, 1, 74, 50, 2, 10, MathUtil.rgbHex(163, 152, 126));
    [-1, 1].forEach(function (lado) {
      agregarCaja(grupo, lado * 20, 28, 65, 3, 50, 3, blanco);
    });
    agregarCaja(grupo, 0, 53, 54, 49, 4, 32, techoHex);
    agregarCaja(grupo, 23, 99, -17, 13, 35, 15, MathUtil.rgbHex(150, 101, 78));
    agregarCaja(grupo, 23, 118, -17, 18, 4, 20, MathUtil.rgbHex(93, 94, 87));

    // Jardín: camino, valla blanca, jardineras y buzón
    agregarCaja(grupo, 0, 0.4, 103, 32, 0.8, 48, MathUtil.rgbHex(187, 173, 139));
    [-1, 1].forEach(function (lado) {
      for (var i = 0; i < 5; i++) {
        agregarCaja(grupo, lado * (35 + i * 10), 12, 91, 3, 24, 3, blanco);
      }
      agregarCaja(grupo, lado * 55, 18, 91, 45, 3, 3, blanco);
      agregarCaja(grupo, lado * 55, 8, 91, 45, 3, 3, blanco);
      agregarCaja(grupo, lado * 28, 26, 44, 23, 6, 10, MathUtil.rgbHex(139, 77, 48));
      for (var j = 0; j < 4; j++) {
        agregarCaja(grupo, lado * 28 - 8 + j * 5, 32, 44, 4, 7, 5, MathUtil.rgbHex(77, 121, 71));
        agregarCaja(grupo, lado * 28 - 8 + j * 5, 36, 44, 4, 3, 4, MathUtil.rgbHex(230, 178 + j * 8, 104));
      }
    });

    agregarCaja(grupo, 65, 16, 110, 3, 32, 3, madera);
    agregarCaja(grupo, 65, 33, 110, 13, 10, 17, MathUtil.rgbHex(83, 121, 113));
    agregarCaja(grupo, 65, 33, 119, 9, 1, 1, MathUtil.rgbHex(43, 59, 58));

    return grupo;
  }

  function construirTodas(padre) {
    var lista = [
      { x: -810, z: -205, giro: 0, escala: 1.25, pared: [225, 196, 145], techo: [150, 71, 48] },
      { x: 810, z: 205, giro: Math.PI, escala: 1.25, pared: [184, 205, 204], techo: [69, 88, 99] },
      { x: -390, z: -690, giro: 0, escala: 1.35, pared: [214, 176, 145], techo: [101, 83, 70] },
      { x: 390, z: 690, giro: Math.PI, escala: 1.35, pared: [224, 214, 176], techo: [141, 76, 53] }
    ];

    lista.forEach(function (cfg) {
      var casa = crearModeloCasa(cfg.pared, cfg.techo);
      casa.position.set(cfg.x, 2, cfg.z);
      casa.rotation.y = cfg.giro;
      casa.scale.setScalar(cfg.escala);
      padre.add(casa);
    });
  }

  return {
    construirTodas: construirTodas
  };
})();
