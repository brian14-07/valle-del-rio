/*
  SISTEMA DE AUDIO WEB (equivalente a Audio.pde)
  Reproduce los 8 archivos WAV originales desde assets/audio/
  con desbloqueo automático tras la primera interacción del usuario
  y respaldo Web Audio API si algún navegador bloquea archivos locales.
*/
window.VDR = window.VDR || {};

window.VDR.Audio = (function () {
  var CFG = window.VDR.CFG;
  var Estado = window.VDR.Estado;
  var MathUtil = window.VDR.Math;

  var musicaFondo = null;
  var efectos = [];
  var desbloqueado = false;
  var audioCtx = null;
  var distanciaParaPaso = 0;

  function inicializar() {
    try {
      musicaFondo = new Audio("assets/audio/valle.wav");
      musicaFondo.loop = true;
      musicaFondo.preload = "auto";

      efectos = CFG.ARCHIVOS_EFECTOS.map(function (archivo) {
        var a = new Audio("assets/audio/" + archivo);
        a.preload = "auto";
        return a;
      });
      Estado.audioDisponible = true;
    } catch (err) {
      Estado.audioDisponible = false;
      Estado.detalleAudio = "Revisa la salida de sonido del navegador.";
    }

    var desbloquear = function () {
      if (!desbloqueado) {
        desbloqueado = true;
        actualizar();
      }
    };
    window.addEventListener("pointerdown", desbloquear, { passive: true });
    window.addEventListener("keydown", desbloquear, { passive: true });
  }

  function sintetizarRespaldo(numero) {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();

      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      var ahora = audioCtx.currentTime;
      var freqs = [520, 260, 420, 190, 640, 150, 120];
      var dur = numero === CFG.SONIDO_EXITO ? 0.35 : 0.11;

      osc.type = numero === CFG.SONIDO_FALLO ? "sawtooth" : "triangle";
      osc.frequency.setValueAtTime(freqs[numero] || 300, ahora);
      if (numero === CFG.SONIDO_EXITO) {
        osc.frequency.exponentialRampToValueAtTime(880, ahora + dur);
      }
      gain.gain.setValueAtTime(Estado.volumenEfectos * 0.18, ahora);
      gain.gain.exponentialRampToValueAtTime(0.001, ahora + dur);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(ahora);
      osc.stop(ahora + dur);
    } catch (e) {
      // Silencio seguro si el navegador restringe Web Audio
    }
  }

  function actualizar() {
    var puedeSonar = Estado.ventanaActiva && !Estado.silencioGeneral;

    if (musicaFondo) {
      if (desbloqueado && puedeSonar && Estado.musicaActivada && Estado.volumenMusica > 0) {
        var atenuar =
          Estado.pantalla === CFG.PANTALLA_PAUSA ||
          Estado.pantalla === CFG.PANTALLA_AYUDA
            ? 0.45
            : 1.0;
        musicaFondo.volume = MathUtil.constrain(Estado.volumenMusica * atenuar, 0, 1);
        if (musicaFondo.paused) {
          var promesa = musicaFondo.play();
          if (promesa && typeof promesa.catch === "function") {
            promesa.catch(function () {});
          }
        }
      } else if (!musicaFondo.paused) {
        musicaFondo.pause();
      }
    }
  }

  function reproducirEfecto(numero) {
    if (
      numero < 0 ||
      numero >= efectos.length ||
      !Estado.ventanaActiva ||
      Estado.silencioGeneral ||
      !Estado.efectosActivados ||
      Estado.volumenEfectos <= 0
    ) {
      return;
    }

    var base = efectos[numero];
    if (!base) {
      sintetizarRespaldo(numero);
      return;
    }

    try {
      var instancia = base.cloneNode();
      instancia.volume = MathUtil.constrain(Estado.volumenEfectos, 0, 1);
      var promesa = instancia.play();
      if (promesa && typeof promesa.catch === "function") {
        promesa.catch(function () {
          sintetizarRespaldo(numero);
        });
      }
    } catch (e) {
      sintetizarRespaldo(numero);
    }
  }

  function sonidoDePasos(distancia) {
    distanciaParaPaso += distancia;
    if (distanciaParaPaso >= 28) {
      distanciaParaPaso %= 28;
      reproducirEfecto(CFG.SONIDO_PASO);
    }
  }

  function reiniciarPasos() {
    distanciaParaPaso = 0;
  }

  function cambiar(accion) {
    if (accion === "silencio") Estado.silencioGeneral = !Estado.silencioGeneral;
    if (accion === "musica") Estado.musicaActivada = !Estado.musicaActivada;
    if (accion === "efectos") Estado.efectosActivados = !Estado.efectosActivados;
    if (accion === "musica-") Estado.volumenMusica = MathUtil.constrain(Math.round((Estado.volumenMusica - 0.1) * 10) / 10, 0, 1);
    if (accion === "musica+") Estado.volumenMusica = MathUtil.constrain(Math.round((Estado.volumenMusica + 0.1) * 10) / 10, 0, 1);
    if (accion === "efectos-") Estado.volumenEfectos = MathUtil.constrain(Math.round((Estado.volumenEfectos - 0.1) * 10) / 10, 0, 1);
    if (accion === "efectos+") Estado.volumenEfectos = MathUtil.constrain(Math.round((Estado.volumenEfectos + 0.1) * 10) / 10, 0, 1);
    actualizar();
    if (accion === "probar") reproducirEfecto(CFG.SONIDO_COLOCAR);
  }

  return {
    inicializar: inicializar,
    actualizar: actualizar,
    reproducirEfecto: reproducirEfecto,
    sonidoDePasos: sonidoDePasos,
    reiniciarPasos: reiniciarPasos,
    cambiar: cambiar
  };
})();
