// Original recorded scores and foley. Scores use one exclusive audio-clock
// transition; the Web Audio instruments remain for pitch-linked puzzle cues.
const SCORES = [['starlit',0], ...Array.from({length:19},(_,i)=>['chapter-'+String(i+1).padStart(2,'0'),0])];

// Timing for the ten speaking pipes in Wind Court.
export const WIN_NOTES = Object.freeze([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
export const WIN_BEAT_MS = 110;

const MODES = {
  // Semitone offsets from the chapter root
  lydian:     [0, 2, 4, 6, 7, 9, 11, 12, 14, 16, 19, 24],
  major:      [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24],
  dorian:     [0, 2, 3, 5, 7, 9, 10, 12, 14, 15, 19, 24],
  mystic:     [0, 2, 3, 7, 8, 10, 12, 14, 15, 19, 22, 24],
  suspended:  [0, 2, 5, 7, 9, 12, 14, 17, 19, 21, 24],
  celestial:  [0, 2, 4, 7, 11, 12, 14, 16, 19, 23, 24]
};

// No score crossfade: two unrelated harmonies must never overlap. A short
// fade to silence also avoids clicks even when navigating during a fade-in.
const SCORE_FADE_OUT = .22;
const CINEMATIC_EFFECTS = .30;

function semiToHz(rootHz, semitones) {
  return rootHz * Math.pow(2, semitones / 12);
}

// Yield between blocks so title-screen idle time can cover the expensive
// decay curve. A first gesture can finish the same generator synchronously.
function* makeImpulse(rate, makeBuffer) {
  const irSec = 3.2;
  const irLen = Math.floor(rate * irSec);
  const irBuf = makeBuffer(2, irLen, rate);
  for (let ch = 0; ch < 2; ch++) {
    const data = irBuf.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < irLen; i++) {
      const t = i / rate;
      const env = Math.pow(Math.max(0, 1 - t / irSec), 2.8) * Math.min(1, t / 0.025);
      const raw = (Math.random() * 2 - 1) * env;
      lp += 0.24 * (raw - lp); // silky dark stone damping
      data[i] = lp * 0.42;
      if ((i & 8191) === 8191) yield;
    }
    // Subtle early reflection taps
    [0.022, 0.041, 0.068, 0.095].forEach((tapSec, ti) => {
      const idx = Math.floor((tapSec + ch * 0.009) * rate);
      if (idx < irLen) data[idx] += (0.12 - ti * 0.02) * (ch === 0 ? 1 : -1);
    });
  }
  return irBuf;
}

class SoundEngine {
  constructor() {
    this.chapter = 1;
    this.samples = new Map();
    this.loading = new Map();
    this.ctx = null;
    this.muted = false;
    try{this.muted=localStorage.getItem('sbt_mute')==='1';}catch{}
    this.levels={music:1,effects:1};
    this.masterGain = null;
    this.reverbInput = null;

    this.rootHz = 146.83; // D3 default
    this.modeName = 'lydian';
    this.scale = MODES.lydian;
    this.pendingAmbient = { freq: 146.83, mode: 'lydian' };

    this.ambientStarted = false;
    this.scoreVoice = null;
    this.scoreSource = null;
    this.retiringScores = new Set();
    this.scoreSafeAt = 0;
    this.cinematic = false;
    this.environmentMode=null;this.environmentVoice=null;

    // Melodic footstep contour (arch up and down the pentatonic degrees)
    this.stepPattern = [0, 1, 2, 3, 4, 5, 4, 3, 2, 1];
    this.stepCursor = 0;
    this.rotateCursor = 0;
  }

  // The offline edition embeds the same MP3s as data URLs.
  async prepareSamples(ctx, chapter = this.chapter) {
    if (!ctx?.decodeAudioData) return;
    const score = SCORES[chapter][0];
    await Promise.all(['steps','gear','bell','arrival','passage-'+Math.max(1,Math.min(10,chapter)),score].map(name => {
      if (!this.loading.has(name)) {
        const load = async () => {
          const url = globalThis.mvAudio?.[name] ?? new URL('./sound/' + name + '.mp3', import.meta.url);
          const response = await fetch(url);
          if (!response.ok) throw Error(response.status);
          const buffer = await ctx.decodeAudioData(await response.arrayBuffer());
          this.samples.set(name, buffer);
          // Keep at most three decoded chapter scores (roughly 45 MiB),
          // rather than accumulating 14 stereo buffers on mobile.
          const tracks=[...this.samples.keys()].filter(k=>/^chapter-\d+$/.test(k));
          while(tracks.length>3){const index=tracks.findIndex(k=>k!==SCORES[this.chapter][0]&&k!==name&&k!==SCORES[this.scoreChapter]?.[0]);if(index<0)break;const [old]=tracks.splice(index,1);this.samples.delete(old);this.loading.delete(old);}
          if (name === SCORES[this.chapter][0] && this.pendingAmbient && !this.scoreSource && this._canSchedule()) {
            this._launchAmbient();
          }
          // The next likely score can decode while the player reads the title.
          // Do not hold the CG or lock input on media; a late download stays
          // silent and can only start if its chapter is still selected.
          if (name === 'starlit' && this.chapter === 0 && !this.loading.has('chapter-01')) {
            void this.prepareSamples(ctx, 1);
          }
        };
        this.loading.set(name, load().catch(() => this.loading.delete(name)));
      }
      return this.loading.get(name);
    }));
  }

  _sample(name, volume, rate = 1, offset = 0, length = Infinity) {
    const buffer = this.samples.get(name);
    if (!buffer) return false;
    if(this.chapter>0)volume*=.48;
    const ctx = this.ctx, now = ctx.currentTime;
    const src = ctx.createBufferSource(), gain = ctx.createGain();
    src.buffer = buffer;
    src.playbackRate.value = rate;
    const duration = Math.min(length, (buffer.duration - offset) / rate);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(volume, now + .002);
    gain.gain.setValueAtTime(volume, now + duration * .72);
    gain.gain.linearRampToValueAtTime(0, now + duration);
    src.connect(gain);
    gain.connect(this.masterGain);
    gain.connect(this.reverbInput);
    src.start(now, offset);
    src.stop(now + duration);
    return true;
  }

  // A suspended realtime context never reaches scheduled stop times.
  // Offline rendering intentionally schedules all notes before its clock starts.
  _canSchedule() {
    const ctx = this.ctx;
    return !!ctx && (!ctx.state || ctx.state === 'running' || !!ctx.startRendering);
  }

  _syncAmbient() {
    this._syncEnvironment();
    if (!this._canSchedule()) {
      if (this.ambientStarted || this.retiringScores.size) this.stopAmbient();
    } else if (!this.ambientStarted && this.pendingAmbient) {
      this._launchAmbient();
    }
  }

  // resume() may resolve a full frame before statechange. Schedule a fresh
  // input immediately, before preparing the noise bed and ambient voices.
  _flushTap() {
    if (!this.pendingTap || !this._canSchedule()) return;
    const {distance, time} = this.pendingTap;
    this.pendingTap = null;
    if (!this.muted && performance.now() - time < 150) this._tapAttack(distance);
  }

  init() {
    try {
      const first = !this.ctx;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = this.preparedContext ?? new AudioCtx();
          this.preparedContext = null;
          this.ctx.addEventListener?.('statechange', () => {
            this._flushTap();
            this._syncAmbient();
          });
        }
      }
      if (this.ctx?.state === 'suspended' && !this.ctx.startRendering &&
          !this.resuming && window.navigator?.userActivation?.hasBeenActive !== false) {
        // Ask the device to wake up before finishing any remaining impulse
        // blocks. Both the resume promise and statechange run after this task.
        this.resuming = true;
        this.ctx.resume().then(() => this._flushTap(), () => {
          this.pendingTap = null;
        }).finally(() => { this.resuming = false; });
      }
      if (first && this.ctx) {
        if (this.readyContext !== this.ctx) this.setupAudioGraph();
        this.readyContext = null;
        this.prepareSamples(this.ctx);
      }
      this._syncAmbient();
    } catch (_) {
      this.ctx = null;
    }
  }

  setLevel(channel,value){
    this.levels[channel]=value;
    const bus=channel==='music'?this.musicGain:this.masterGain;
    if(bus)bus.gain.setTargetAtTime(value,bus.context.currentTime,.04);
  }

  // During an input-locked storyboard, leave the chapter score and voice
  // chat untouched. Attenuate environmental ambience and incidental foley
  // (including their wet signal), without overwriting the saved user levels.
  setCinematic(active) {
    this.cinematic = Boolean(active);
    const gain = this.sceneEffectsGain?.gain;
    if (gain) {
      const now = this.sceneEffectsGain.context.currentTime;
      gain.setTargetAtTime(this.cinematic ? CINEMATIC_EFFECTS : 1, now, .065);
    }
  }

  // No second soundtrack on joining a room.
  playDuet(){
    if(this.muted||!this._canSchedule())return;
    this._sample('bell',.16,.92,0,.95);
  }

  playArrival(){
    if(!this.muted&&this._canSchedule())this._sample('arrival',.25,1,0,1.1);
  }

  setupAudioGraph(ctx = this.ctx) {

    // Dynamics compressor to keep chords + chimes silky and prevent clipping
    this.compressor = ctx.createDynamicsCompressor();
    this.compressor.threshold.setValueAtTime(-16, ctx.currentTime);
    this.compressor.knee.setValueAtTime(18, ctx.currentTime);
    this.compressor.ratio.setValueAtTime(3, ctx.currentTime);
    this.compressor.attack.setValueAtTime(0.01, ctx.currentTime);
    this.compressor.release.setValueAtTime(0.25, ctx.currentTime);
    this.compressor.connect(ctx.destination);

    this.masterGain = ctx.createGain();
    this.musicGain=ctx.createGain();
    this.scoreMix=ctx.createGain();this.scoreMix.connect(this.musicGain);
    this.outputGain=ctx.createGain();
    this.outputGain.gain.value=this.muted?0:.88;
    this.masterGain.gain.value=this.levels.effects;
    this.musicGain.gain.value=this.levels.music;
    this.sceneEffectsGain=ctx.createGain();
    this.sceneEffectsGain.gain.value=this.cinematic?CINEMATIC_EFFECTS:1;
    this.masterGain.connect(this.sceneEffectsGain);
    this.sceneEffectsGain.connect(this.outputGain);
    this.voiceMix=ctx.createGain();this.musicGain.connect(this.voiceMix);this.voiceMix.connect(this.outputGain);
    this.outputGain.connect(this.compressor);

    // Lush Stereo Cathedral Impulse Reverb + Soft Ping-Pong Diffusion
    this.reverbInput = ctx.createGain();
    this.reverbInput.gain.setValueAtTime(0.52, ctx.currentTime);

    if (ctx.createConvolver && ctx.createBuffer) {
      let irBuf = this.impulse;
      if (!irBuf || irBuf.sampleRate !== ctx.sampleRate) {
        const blocks = this.impulseBlocks ?? makeImpulse(ctx.sampleRate, ctx.createBuffer.bind(ctx));
        let result;
        do { result = blocks.next(); } while (!result.done);
        irBuf = result.value;
      }
      this.impulseBlocks = this.impulse = null;
      this.convolver = ctx.createConvolver();
      this.convolver.buffer = irBuf;
      const revOut = ctx.createGain();
      revOut.gain.setValueAtTime(0.56, ctx.currentTime);
      this.reverbInput.connect(this.convolver);
      this.convolver.connect(revOut);
      revOut.connect(this.masterGain);
    }

    this.delayL = ctx.createDelay(2.0);
    this.delayR = ctx.createDelay(2.0);
    this.delayL.delayTime.setValueAtTime(0.36, ctx.currentTime);
    this.delayR.delayTime.setValueAtTime(0.54, ctx.currentTime);

    this.fbL = ctx.createGain();
    this.fbR = ctx.createGain();
    this.fbL.gain.setValueAtTime(0.28, ctx.currentTime);
    this.fbR.gain.setValueAtTime(0.26, ctx.currentTime);

    this.reverbLPF = ctx.createBiquadFilter();
    this.reverbLPF.type = 'lowpass';
    this.reverbLPF.frequency.setValueAtTime(1650, ctx.currentTime);

    this.reverbHPF = ctx.createBiquadFilter();
    this.reverbHPF.type = 'highpass';
    this.reverbHPF.frequency.setValueAtTime(180, ctx.currentTime);

    // Cross feedback loop
    this.delayL.connect(this.fbL);
    this.fbL.connect(this.delayR);
    this.delayR.connect(this.fbR);
    this.fbR.connect(this.reverbLPF);
    this.reverbLPF.connect(this.reverbHPF);
    this.reverbHPF.connect(this.delayL);

    const wetGain = ctx.createGain();
    wetGain.gain.setValueAtTime(0.28, ctx.currentTime);

    if (ctx.createStereoPanner) {
      const panL = ctx.createStereoPanner();
      const panR = ctx.createStereoPanner();
      panL.pan.setValueAtTime(-0.55, ctx.currentTime);
      panR.pan.setValueAtTime(0.55, ctx.currentTime);
      this.delayL.connect(panL);
      this.delayR.connect(panR);
      panL.connect(wetGain);
      panR.connect(wetGain);
    } else {
      this.delayL.connect(wetGain);
      this.delayR.connect(wetGain);
    }

    wetGain.connect(this.masterGain);
    this.reverbInput.connect(this.delayL);
    this.reverbInput.connect(this.delayR);
  }

  setupUnlockListeners() {
    // Audio device setup can block for several frames on a cold start.
    // Build the silent graph during idle time. Only a user gesture can
    // resume the context and start sources, with synchronous fallback.
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (window.requestIdleCallback && AudioCtx) {
      const warm = deadline => {
        if (this.ctx) return;
        try {
          if (!this.preparedContext) {
            const ctx = this.preparedContext = new AudioCtx();
            this.prepareSamples(ctx);
            this.impulseBlocks = makeImpulse(ctx.sampleRate, ctx.createBuffer.bind(ctx));
          }
          // A busy renderer may never have an idle frame. On timeout,
          // make a bounded amount of progress towards the same full IR.
          const end = performance.now()+2;
          while (deadline.timeRemaining() > 2 || (deadline.didTimeout && performance.now()<end)) {
            const result = this.impulseBlocks.next();
            if (result.done) {
              this.impulse = result.value;
              this.impulseBlocks = null;
              this.setupAudioGraph(this.preparedContext);
              this.readyContext = this.preparedContext;
              this._airBed(this.preparedContext);
              return;
            }
          }
          window.requestIdleCallback(warm,{timeout:120});
        } catch {
          this.impulseBlocks = null;
        }
      };
      window.requestIdleCallback(warm,{timeout:120});
    }
    const unlock = () => {
      this.init();
      if (this.ctx && this.ctx.state === 'running') {
        ['click', 'touchstart', 'keydown', 'pointerdown'].forEach(evt => {
          window.removeEventListener(evt, unlock);
        });
      }
    };
    ['click', 'touchstart', 'keydown', 'pointerdown'].forEach(evt => {
      window.addEventListener(evt, unlock, { passive: true });
    });
  }

  toggleMute() {
    this.muted = !this.muted;
    try{localStorage.setItem('sbt_mute',this.muted?'1':'0');}catch{}
    if (this.muted) this.pendingTap = null;
    if (this.outputGain) {
      this.outputGain.gain.setTargetAtTime(this.muted ? 0 : 0.88, this.outputGain.context.currentTime, 0.06);
    }
    return this.muted;
  }

  noteHz(degree, octaveShift = 0) {
    const sc = this.scale || MODES.lydian;
    const idx = ((degree % sc.length) + sc.length) % sc.length;
    const oct = Math.floor(degree / sc.length) + octaveShift;
    return semiToHz(this.rootHz, sc[idx] + oct * 12);
  }

  // Short, dry attacks keep input cues distinct from the sustained puzzle chords.
  _strike(hz, endHz, volume, duration, delay = 0, type = 'sine') {
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(hz, t);
    osc.frequency.exponentialRampToValueAtTime(endHz, t + duration * 0.55);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(volume, t + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(env);
    env.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + duration + 0.01);
  }

  playPathTap(distance) {
    if (this.muted) return;
    this.init();
    if (!this._canSchedule()) {
      // The first pointer-up can arrive before the audio device starts.
      // Keep only the latest tap, never a queue of suspended sound nodes.
      if (this.resuming) this.pendingTap = {distance, time:performance.now()};
      return;
    }
    this.pendingTap = null;
    this._tapAttack(distance);
  }

  _tapAttack(distance) {
    const now = this.ctx.currentTime;
    if (now - this._lastTap < 0.065) return;
    this._lastTap = now;
    if (this._sample('bell', .09, 1.45 + Math.min(8, distance || 0)*.035, 0, .16)) return;
    const pitch = this.noteHz(Math.min(3, Math.floor(distance / 2)), 2);
    this._strike(pitch * 1.03, pitch, 0.085, 0.24);
    this._strike(pitch * 2, pitch * 2, 0.021, 0.105, 0.012);
  }

  playDetent(changed) {
    if (this.muted) return;
    this.init();
    if (!this._canSchedule()) return;
    if (this._sample('gear', changed ? .22 : .13, 1.7, .875, .12)) return;
    this._strike(1450, 460, 0.055, 0.044, 0, 'triangle');
    this._strike(265, 104, changed ? 0.13 : 0.065, 0.115, 0.029);
  }

  // Melodic wooden marimba / kalimba footstep tuned to the chapter's scale
  playStep(surface = 'stone') {
    if (this.muted) return;
    this.init();
    if (!this._canSchedule()) return;

    const now = this.ctx.currentTime;
    if (now - (this._lastFootfall ?? -1) < .085) return;
    this._lastFootfall = now;
    const weight = (this.stepCursor % 2 ? .86 : 1) * (surface === 'stair' ? .8 : 1);
    const deg = this.stepPattern[this.stepCursor % this.stepPattern.length];
    this.stepCursor++;
    const rate = surface === 'wall' ? 1.19 : surface === 'stair' ? 1.1 : 1;
    if (this._sample('steps', .22 * weight, rate + .018*(this.stepCursor%3), this.stepCursor%2 ? 0 : 1, .18)) return;
    const freq = this.noteHz(deg, 1) * (surface === 'wall' ? 1.5 : 1);

    // 1. Warm wooden body transient
    const body = this.ctx.createOscillator();
    const bodyGain = this.ctx.createGain();
    body.type = 'sine';
    body.frequency.setValueAtTime(freq, now);
    body.frequency.exponentialRampToValueAtTime(freq * 0.992, now + 0.16);

    bodyGain.gain.setValueAtTime(0.001, now);
    bodyGain.gain.linearRampToValueAtTime(.085 * weight, now + .008);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

    body.connect(bodyGain);
    bodyGain.connect(this.masterGain);
    bodyGain.connect(this.reverbInput);
    body.start(now);
    body.stop(now + 0.24);

    // 2. Crisp kalimba tine overtone (2nd/3rd harmonic)
    const tine = this.ctx.createOscillator();
    const tineGain = this.ctx.createGain();
    tine.type = 'triangle';
    tine.frequency.setValueAtTime(freq * 2.0, now);

    tineGain.gain.setValueAtTime(0.001, now);
    tineGain.gain.linearRampToValueAtTime((surface === 'wall' ? .029 : .018)*weight, now + .004);
    tineGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

    tine.connect(tineGain);
    tineGain.connect(this.reverbInput);
    tine.start(now);
    tine.stop(now + 0.13);
  }

  // Pitched stone & brass mechanism ratchet click
  playRotate() {
    if (this.muted) return;
    this.init();
    if (!this._canSchedule()) return;
    if (this.samples.has('gear')) {
      const now = this.ctx.currentTime;
      if (now - (this.lastSlide ?? -1) >= .18) {
        this.lastSlide = now;
        this._sample('gear', .20, 1.05, .035, .24);
      }
      return;
    }

    const now = this.ctx.currentTime;
    const deg = this.rotateCursor % 5;
    this.rotateCursor++;
    const freq = this.noteHz(deg, 0);

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq * 1.25, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.65, now + 0.055);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq * 1.6, now);
    filter.Q.setValueAtTime(2.4, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.075, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    gain.connect(this.reverbInput);

    osc.start(now);
    osc.stop(now + 0.07);
  }

  // Singing bowl / harmonic crystal chord when a mechanism aligns
  playRotateSnap() {
    if (this.muted) return;
    this.init();
    if (!this._canSchedule()) return;
    if (this._sample('gear', .26, 1.03, .875, .4)) return;

    const now = this.ctx.currentTime;
    const degrees = [0, 2, 4, 7]; // Root, 3rd/4th, 5th, Octave+
    degrees.forEach((deg, i) => {
      const freq = this.noteHz(deg, 1);
      const t0 = now + i * 0.028;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t0);

      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.058, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.00008, t0 + 1.75);

      osc.connect(gain);
      gain.connect(this.masterGain);
      gain.connect(this.reverbInput);

      osc.start(t0);
      osc.stop(t0 + 1.85);
    });
  }

  // Temple bronze gong & harmonic bell when stepping on a pressure plate
  playBell() {
    if (this.muted) return;
    this.init();
    if (!this._canSchedule()) return;
    if (this._sample('bell', .42)) return;
    const hz = this.noteHz(0, 2);
    this._strike(hz, hz, .15, 1.4);
    this._strike(hz*2.01, hz*2, .068, .8);
    this._strike(hz*2.74, hz*2.74, .032, .38);
  }

  playSwitch() {
    // The garden changes scene by raising the two terraces in place.
    if (this.chapter === 1) return this._passageCue(1,.55,.18);
    if (this.muted) return;
    this.init();
    if (!this._canSchedule()) return;
    if (this._sample('bell', .32, .82)) {
      this._sample('gear', .28, .89, .875, .4);
      return;
    }

    const now = this.ctx.currentTime;
    const root = this.rootHz;

    // Deep resonant sub-gong
    const gong = this.ctx.createOscillator();
    const gongGain = this.ctx.createGain();
    gong.type = 'sine';
    gong.frequency.setValueAtTime(root, now);
    gong.frequency.exponentialRampToValueAtTime(root * 0.5, now + 0.75);

    gongGain.gain.setValueAtTime(0.001, now);
    gongGain.gain.linearRampToValueAtTime(0.125, now + 0.015);
    gongGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);

    gong.connect(gongGain);
    gongGain.connect(this.masterGain);
    gong.start(now);
    gong.stop(now + 1.0);

    // Shimmering fifth + octave bell
    [2, 4, 6].forEach((deg, idx) => {
      const bell = this.ctx.createOscillator();
      const bellGain = this.ctx.createGain();
      const t0 = now + 0.03 + idx * 0.04;
      bell.type = 'sine';
      bell.frequency.setValueAtTime(this.noteHz(deg, 1), t0);

      bellGain.gain.setValueAtTime(0.0001, t0);
      bellGain.gain.linearRampToValueAtTime(0.065, t0 + 0.02);
      bellGain.gain.exponentialRampToValueAtTime(0.00008, t0 + 2.0);

      bell.connect(bellGain);
      bellGain.connect(this.masterGain);
      bellGain.connect(this.reverbInput);
      bell.start(t0);
      bell.stop(t0 + 2.1);
    });
  }

  // The three cues share the chapter's timbre. Separate slices keep a
  // short door traversal or a route change from playing the full arrival.
  _passageCue(offset, duration, volume) {
    if (this.muted) return;
    this.init();
    if (!this._canSchedule()) return;
    if (this._sample('passage-' + Math.min(10,this.chapter), volume, 1, offset, duration)) return;

    // Cold start or unavailable asset: a soft rising fifth without a bass sweep.
    const pitch = this.noteHz(0, 2);
    this._strike(pitch, pitch, .062, .34);
    this._strike(pitch * 1.5, pitch * 1.5, .045, .42, Math.min(.18, duration / 4));
  }

  playPortal() {
    if(this.muted||!this._canSchedule()||!this._sample('arrival',.32,1.13,0,.85))this._passageCue(0,.78,.25);
  }

  // Soft musical woodwind call for Crow
  playCrowSquawk() {
    if (this.muted) return;
    this.init();
    if (!this._canSchedule()) return;

    const now = this.ctx.currentTime;
    if (now - (this._lastCall ?? -1) < .48) return;
    this._lastCall = now;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    const base = this.noteHz(3, 1);
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.18, now + 0.07);
    osc.frequency.exponentialRampToValueAtTime(base * 0.84, now + 0.22);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(base * 1.5, now);
    filter.Q.setValueAtTime(2.5, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.reverbInput);

    osc.start(now);
    osc.stop(now + 0.26);
  }

  // Warm resonant stone-and-wood chord for Totem / Ferry movement
  playTotemMove() {
    if (this.muted) return;
    this.init();
    if (!this._canSchedule()) return;
    if (this.samples.has('gear')) {
      // One scrape per stroke. The stop already has its own latch sound.
      const now = this.ctx.currentTime;
      if (now - (this.lastGlide ?? -1) > .4) {
        this.lastGlide = now;
        this._sample('gear', .18, .86, .045, .55);
      }
      return;
    }

    const now = this.ctx.currentTime;
    const f0 = this.noteHz(0, 0);
    const f1 = f0 * .74;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(f0, now);
    osc.frequency.exponentialRampToValueAtTime(f1, now + 0.18);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);

    osc.connect(gain);
    gain.connect(this.masterGain);
    gain.connect(this.reverbInput);

    osc.start(now);
    osc.stop(now + 0.35);
  }

  playActTransition() {
    this._passageCue(1, .7, .16);
  }

  // Deep tidal ebb / flood resonance
  playTide() {
    if (this.muted) return;
    this.init();
    if (!this._canSchedule()) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(this.rootHz * 0.75, now);
    osc.frequency.exponentialRampToValueAtTime(this.rootHz * 0.5, now + 0.95);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    gain.connect(this.reverbInput);
    osc.start(now);
    osc.stop(now + 1.2);
  }

  // Two-note crystal chime for clutch / toggle switches
  playToggle(on = true) {
    if (this.muted) return;
    this.init();
    if (!this._canSchedule()) return;
    if (this._sample('bell', .16, on ? 1.75 : 1.25, 0, .3)) return;

    const now = this.ctx.currentTime;
    const pair = on ? [2, 5] : [5, 2];
    pair.forEach((deg, idx) => {
      const t0 = now + idx * 0.065;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(this.noteHz(deg, 2), t0);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.06, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.00008, t0 + 1.0);
      osc.connect(gain);
      gain.connect(this.masterGain);
      gain.connect(this.reverbInput);
      osc.start(t0);
      osc.stop(t0 + 1.05);
    });
  }

  playPrismShift() {
    this._passageCue(4.1, .44, .19);
  }

  // One resonant cue leaves the chapter theme audible under the closing page.
  playWin() {
    if(this.muted)return;
    this.init();
    if(!this._canSchedule())return;
    if(!this._sample('bell',.32,.74,0,2.5))this._strike(this.rootHz*2,this.rootHz*2,.035,.85);
  }

  // Soft muted wooden tap when a destination cannot be reached
  playDenied() {
    if (this.muted) return;
    this.init();
    if (!this._canSchedule()) return;
    if (this._sample('gear', .27, .7, .875, .22)) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(this.rootHz * 1.1, now);
    osc.frequency.exponentialRampToValueAtTime(this.rootHz * 0.65, now + 0.14);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(480, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.075, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  /**
   * Select the recorded score. Until the file has decoded, stay quiet rather
   * than playing a second temporary score. Puzzle pitch stays chapter-specific.
   */
  startAmbient(baseFreq = 146.83, mode = 'lydian', chapter = this.chapter) {
    this.chapter = chapter;
    this.prepareSamples(this.ctx ?? this.preparedContext);
    this.rootHz = baseFreq;
    this.modeName = MODES[mode] ? mode : 'lydian';
    this.scale = MODES[this.modeName];
    this.pendingTap = null;
    this.pendingAmbient = { freq: baseFreq, mode: this.modeName };
    this.stepCursor = 0;

    this._syncEnvironment();
    if (this._canSchedule()) this._launchAmbient();
    else this._syncAmbient();
  }

  // Original non-musical ambience, generated from the existing cached
  // noise buffer. Each chapter-six act has a distinct low-level sound bed.
  // No extra downloads, decoder workers, or per-frame audio allocations.
  setEnvironment(mode){
    this.environmentMode=['forest','sanctuary','harbor','river','cave','ravine','grove'].includes(mode)?mode:null;
    this._syncEnvironment();
  }

  _retireEnvironment(){
    const voice=this.environmentVoice;if(!voice)return;
    this.environmentVoice=null;
    const ctx=this.ctx,retire=()=>{for(const n of voice.nodes){try{n.stop?.();}catch{}try{n.disconnect();}catch{}}};
    if(!this._canSchedule()){retire();return;}
    const now=ctx.currentTime;
    try{voice.bus.gain.cancelScheduledValues(now);voice.bus.gain.setTargetAtTime(0,now,.12);}catch{}
    setTimeout(retire,500);
  }

  _syncEnvironment(){
    if(!this._canSchedule()||!this.masterGain||!this.environmentMode){this._retireEnvironment();return;}
    if(this.environmentVoice?.mode===this.environmentMode)return;
    this._retireEnvironment();
    const ctx=this.ctx,now=ctx.currentTime;
    const cfg={
      forest:{freq:880,q:.32,gain:.22,rate:.17,depth:.10,low:180},
      sanctuary:{freq:310,q:1.35,gain:.14,rate:.11,depth:.04,low:90},
      harbor:{freq:560,q:.47,gain:.29,rate:.24,depth:.19,low:115},
      river:{freq:1320,q:.28,gain:.18,rate:.36,depth:.045,low:290},
      ravine:{freq:1780,q:.33,gain:.22,rate:.17,depth:.062,low:180},
      grove:{freq:520,q:.68,gain:.18,rate:.12,depth:.045,low:110},
      cave:{freq:610,q:.45,gain:.14,rate:.20,depth:.035,low:135}
    }[this.environmentMode],src=ctx.createBufferSource();
    src.buffer=this._airBed(ctx);src.loop=true;
    const hi=ctx.createBiquadFilter(),lo=ctx.createBiquadFilter();
    hi.type='highpass';hi.frequency.value=cfg.low;lo.type='lowpass';lo.frequency.value=cfg.freq;lo.Q.value=cfg.q;
    const swell=ctx.createGain(),bus=ctx.createGain(),lfo=ctx.createOscillator(),amount=ctx.createGain();
    swell.gain.value=cfg.gain;lfo.frequency.value=cfg.rate;amount.gain.value=cfg.depth;
    src.connect(hi);hi.connect(lo);lo.connect(swell);swell.connect(bus);bus.connect(this.masterGain);
    lfo.connect(amount);amount.connect(swell.gain);
    bus.gain.setValueAtTime(0,now);bus.gain.linearRampToValueAtTime(1,now+.68);
    const extra=[];
    if(this.environmentMode==='cave'||this.environmentMode==='grove'){
      // Quiet running mineral spring: same cached noise, separately
      // band-pass-shaped and softly modulated. All nodes retire together.
      const spring=ctx.createBufferSource(),band=ctx.createBiquadFilter(),gain=ctx.createGain();
      spring.buffer=src.buffer;spring.loop=true;band.type='bandpass';band.frequency.value=this.environmentMode==='grove'?1930:1550;band.Q.value=.56;gain.gain.value=this.environmentMode==='grove'?.092:.076;
      spring.connect(band);band.connect(gain);gain.connect(bus);spring.start(now,.71);
      extra.push(spring,band,gain);
    }
    this.environmentVoice={mode:this.environmentMode,bus,nodes:[src,hi,lo,swell,bus,lfo,amount,...extra]};
    src.start(now);lfo.start(now);
  }

  _airBed(ctx) {
    // Reuse the four-second noise bed across scene and chapter changes.
    if (this.airBuffer?.sampleRate !== ctx.sampleRate) {
      const noiseLen = ctx.sampleRate * 4;
      const noiseBuf = this.airBuffer = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
      const ch = noiseBuf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < noiseLen; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + w * 0.099;
        b1 = 0.96300 * b1 + w * 0.296;
        b2 = 0.57000 * b2 + w * 1.052;
        ch[i] = (b0 + b1 + b2) * 0.06;
      }
    }
    return this.airBuffer;
  }

  _launchAmbient() {
    // A change of sky or a repeated request in one chapter must not restart
    // the score (including when its start is scheduled after a previous fade).
    if (this.scoreSource && this.scoreChapter === this.chapter && this._canSchedule()) return;
    this.stopAmbient();
    if (!this._canSchedule()) return;

    const ctx = this.ctx;
    const [scoreName, offset] = SCORES[this.chapter];
    const buffer = this.samples.get(scoreName);
    this.ambientStarted = true;
    // A delayed or unavailable file must never start title synth voices or
    // leak a wet tail into the next chapter. Effects remain independently usable.
    if (!buffer) return;

    const now = ctx.currentTime;
    const startAt = Math.max(now, this.scoreSafeAt);
    const fadeInEnd = startAt + (this.chapter > 0 ? 3 : .95);
    const src = ctx.createBufferSource(), bus = ctx.createGain();
    src.buffer = buffer;
    src.loop = true;
    bus.gain.setValueAtTime(0, now);
    bus.gain.setValueAtTime(0, startAt);
    bus.gain.linearRampToValueAtTime(.68, fadeInEnd);
    src.connect(bus);
    bus.connect(this.scoreMix);
    const voice = { src, bus, startAt, fadeInEnd, chapter: this.chapter };
    this.scoreVoice = voice;
    this.scoreSource = src;
    this.scoreChapter = this.chapter;
    src.addEventListener('ended', () => this._disposeScore(voice), { once: true });
    src.start(startAt, offset);
  }

  _disposeScore(voice) {
    this.retiringScores.delete(voice);
    try { voice.src.disconnect(); } catch {}
    try { voice.bus.disconnect(); } catch {}
    if (this.scoreVoice === voice) {
      this.scoreVoice = null;
      this.scoreSource = null;
      this.ambientStarted = false;
    }
  }

  stopAmbient() {
    const voice = this.scoreVoice;
    this.scoreVoice = null;
    this.scoreSource = null;
    this.scoreChapter = null;
    this.ambientStarted = false;
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    if (!this._canSchedule()) {
      // The audio clock is frozen. Dispose every scheduled/retiring source
      // immediately; otherwise a suspended tab may keep an old loop alive.
      for (const old of [...this.retiringScores, ...(voice ? [voice] : [])]) {
        try { old.src.stop(now); } catch {}
        this._disposeScore(old);
      }
      this.scoreSafeAt = now;
      return;
    }
    if (!voice) return;
    const {src,bus,startAt,fadeInEnd} = voice;
    if (startAt >= now) {
      // Rapid chapter change: this source never made a sound. Cancel it
      // without prolonging the outstanding fade of the earlier source.
      try { src.stop(now); } catch {}
      this._disposeScore(voice);
      return;
    }
    const endAt = now + SCORE_FADE_OUT;
    // Hold the real fade-in envelope at its current value. The analytic
    // fallback is exact for this single linear envelope (older WebKit).
    const gain = bus.gain;
    if (typeof gain.cancelAndHoldAtTime === 'function') gain.cancelAndHoldAtTime(now);
    else {
      const value = .68 * Math.min(1, Math.max(0, (now-startAt)/(fadeInEnd-startAt)));
      gain.cancelScheduledValues(now);
      gain.setValueAtTime(value, now);
    }
    gain.linearRampToValueAtTime(0, endAt);
    this.retiringScores.add(voice);
    this.scoreSafeAt = Math.max(this.scoreSafeAt, endAt);
    // Web Audio time, not a throttled wall-clock timer, is authoritative.
    // The next source starts no earlier than endAt. Cleanup is on ended.
    src.stop(endAt);
  }
}

export const sound = new SoundEngine();
