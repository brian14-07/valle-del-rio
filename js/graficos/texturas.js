/*
  TEXTURAS PROCEDURALES (equivalente a Texturas.pde y Casas.pde)
  Se generan una sola vez en memoria usando HTML5 Canvas y se aplican
  como THREE.CanvasTexture con repetición periódica y ruido determinista.
*/
window.VDR = window.VDR || {};

window.VDR.Texturas = (function () {
  var CFG = window.VDR.CFG;
  var semilla = 2026;
  var banco = {};

  function reiniciarSemilla(valor) {
    semilla = valor >>> 0;
  }

  function aleatorio(min, max) {
    semilla = (1664525 * semilla + 1013904223) >>> 0;
    var r = semilla / 4294967296;
    if (typeof min === "undefined") return r;
    if (typeof max === "undefined") return r * min;
    return min + r * (max - min);
  }

  function hash2D(ix, iy) {
    var n = Math.sin(ix * 127.1 + iy * 311.7 + 2026.0) * 43758.5453123;
    return n - Math.floor(n);
  }

  function ruido2D(x, y) {
    var ix = Math.floor(x);
    var iy = Math.floor(y);
    var fx = x - ix;
    var fy = y - iy;
    var ux = fx * fx * (3 - 2 * fx);
    var uy = fy * fy * (3 - 2 * fy);
    var a = hash2D(ix, iy);
    var b = hash2D(ix + 1, iy);
    var c = hash2D(ix, iy + 1);
    var d = hash2D(ix + 1, iy + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  }

  function colorBaseRGB(tipo) {
    if (tipo === CFG.MADERA) return [166, 111, 65];
    if (tipo === CFG.ACERO) return [112, 153, 178];
    if (tipo === CFG.CONCRETO) return [174, 180, 175];
    if (tipo === 3) return [96, 143, 88];   // Pasto
    if (tipo === 4) return [136, 103, 72];  // Tierra
    if (tipo === 5) return [55, 67, 70];    // Asfalto
    return [42, 139, 163];                  // Agua
  }

  function clampByte(v) {
    return Math.max(0, Math.min(255, Math.round(v)));
  }

  function crearCanvasTextura(tipo) {
    var canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 128;
    var ctx = canvas.getContext("2d");
    var img = ctx.createImageData(128, 128);
    var data = img.data;
    var base = colorBaseRGB(tipo);

    for (var y = 0; y < 128; y++) {
      for (var x = 0; x < 128; x++) {
        var grano = aleatorio(-7, 7);
        var detalle = 0;

        if (tipo === 0) {
          detalle = 10 * Math.sin(x * 0.16 + 3 * Math.sin(y * 0.1)) + grano;
          if (y % 32 < 2) detalle -= 42;
        } else if (tipo === 1) {
          detalle = grano * 0.5;
          if ((x + y) % 32 < 3 || (x - y + 128) % 32 < 3) detalle += 28;
          var dx = (x % 64) - 7;
          var dy = (y % 64) - 7;
          if (dx * dx + dy * dy < 8) detalle -= 58;
        } else if (tipo === 2) {
          detalle = aleatorio(-20, 20) + 8 * ruido2D(x * 0.12, y * 0.12);
          if (aleatorio(0, 1) > 0.987) detalle -= 38;
        } else if (tipo === 3) {
          detalle = 24 * (ruido2D(x * 0.09, y * 0.09) - 0.5) + grano;
          if ((x * 7 + y * 13) % 29 === 0) detalle += 22;
        } else if (tipo === 4) {
          detalle = 9 * Math.sin(y * 0.2) + 22 * (ruido2D(x * 0.1, y * 0.1) - 0.5) + grano;
        } else if (tipo === 5) {
          detalle = aleatorio(-9, 9);
          if (Math.abs((x % 63) - 8 - 4 * Math.sin(y * 0.13)) < 0.8) detalle -= 12;
        } else {
          var onda = Math.sin((Math.PI * 2 * y) / 32 + 1.4 * Math.sin((Math.PI * 2 * x) / 128));
          detalle = onda * 5 + 4 * Math.sin((Math.PI * 2 * y) / 64 + 2 * Math.sin((Math.PI * 2 * x) / 64));
          if (onda > 0.97) detalle += 8;
        }

        var idx = (y * 128 + x) * 4;
        data[idx] = clampByte(base[0] + detalle);
        data[idx + 1] = clampByte(base[1] + detalle);
        data[idx + 2] = clampByte(base[2] + detalle);
        data[idx + 3] = 255;
      }
    }

    ctx.putImageData(img, 0, 0);
    var tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.needsUpdate = true;
    return tex;
  }

  function crearTexturaCasa(rgb, esTejas) {
    var canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 128;
    var ctx = canvas.getContext("2d");
    var img = ctx.createImageData(128, 128);
    var data = img.data;

    for (var y = 0; y < 128; y++) {
      for (var x = 0; x < 128; x++) {
        var detalle = aleatorio(-5, 5);
        if (esTejas) {
          var fila = Math.floor(y / 16);
          var desfase = (fila % 2) * 8;
          detalle += Math.sin(((y % 16) * Math.PI) / 16) * 16;
          if (y % 16 < 2 || (x + desfase) % 16 < 1) detalle -= 35;
        } else {
          detalle += 8 * (ruido2D(x * 0.1, y * 0.1) - 0.5);
        }
        var idx = (y * 128 + x) * 4;
        data[idx] = clampByte(rgb[0] + detalle);
        data[idx + 1] = clampByte(rgb[1] + detalle);
        data[idx + 2] = clampByte(rgb[2] + detalle);
        data[idx + 3] = 255;
      }
    }

    ctx.putImageData(img, 0, 0);
    var tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.needsUpdate = true;
    return tex;
  }

  function crearCartel(esVelocidad) {
    var canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 160;
    var ctx = canvas.getContext("2d");

    ctx.fillStyle = "rgb(242, 235, 210)";
    ctx.fillRect(0, 0, 256, 160);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (esVelocidad) {
      ctx.beginPath();
      ctx.arc(128, 65, 50, 0, Math.PI * 2);
      ctx.fillStyle = "rgb(250, 248, 230)";
      ctx.fill();
      ctx.lineWidth = 10;
      ctx.strokeStyle = "rgb(190, 65, 46)";
      ctx.stroke();

      ctx.fillStyle = "rgb(35, 54, 56)";
      ctx.font = "bold 46px Sans-Serif";
      ctx.fillText("30", 128, 66);
      ctx.font = "bold 17px Sans-Serif";
      ctx.fillText("ZONA DE OBRA", 128, 137);
    } else {
      ctx.beginPath();
      ctx.moveTo(128, 12);
      ctx.lineTo(70, 106);
      ctx.lineTo(186, 106);
      ctx.closePath();
      ctx.fillStyle = "rgb(246, 193, 58)";
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = "rgb(57, 61, 49)";
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(96, 82);
      ctx.lineTo(160, 82);
      ctx.moveTo(106, 82);
      ctx.lineTo(128, 48);
      ctx.lineTo(150, 82);
      ctx.stroke();

      ctx.fillStyle = "rgb(35, 54, 56)";
      ctx.font = "bold 20px Sans-Serif";
      ctx.fillText("PUENTE EN OBRA", 128, 137);
    }

    var tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }

  function clonarConRepeticion(baseTex, repX, repY) {
    var clon = baseTex.clone();
    clon.wrapS = THREE.RepeatWrapping;
    clon.wrapT = THREE.RepeatWrapping;
    clon.repeat.set(Math.max(1, repX), Math.max(1, repY));
    clon.needsUpdate = true;
    return clon;
  }

  function inicializar() {
    reiniciarSemilla(2026);
    banco.madera = crearCanvasTextura(0);
    banco.acero = crearCanvasTextura(1);
    banco.concreto = crearCanvasTextura(2);
    banco.pasto = crearCanvasTextura(3);
    banco.tierra = crearCanvasTextura(4);
    banco.asfalto = crearCanvasTextura(5);
    banco.agua = crearCanvasTextura(6);
    banco.cartelObra = crearCartel(false);
    banco.cartelVelocidad = crearCartel(true);
  }

  function obtenerMaterial(materialId) {
    if (materialId === CFG.MADERA) return banco.madera;
    if (materialId === CFG.ACERO) return banco.acero;
    return banco.concreto;
  }

  return {
    inicializar: inicializar,
    banco: banco,
    obtenerMaterial: obtenerMaterial,
    crearTexturaCasa: crearTexturaCasa,
    clonarConRepeticion: clonarConRepeticion,
    ruido2D: ruido2D
  };
})();
