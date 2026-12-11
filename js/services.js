'use strict';

class PokeApiService {
  constructor() {
    this.moveCache = new Map();
  }

  formatMoveName(slug) {
    return String(slug)
      .split('-')
      .map(part => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');
  }

  buildFallbackMovepool(nameLower, primaryType) {
    const sig = window.PokeData.SIGNATURE_MOVESETS[nameLower];
    if (sig) return [...sig];
    const allMoveKeys = Object.keys(window.PokeData.OFFLINE_MOVES);
    const matching = allMoveKeys.filter(k => window.PokeData.OFFLINE_MOVES[k].type === primaryType);
    const combined = [...new Set([...matching, 'quick-attack', 'hyper-voice', 'shadow-ball', 'earthquake'])];
    return combined.slice(0, 6);
  }

  async fetchPokemon(query) {
    const cleanQuery = String(query).toLowerCase().trim();

    try {
      const pokeRes = await fetch(`https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(cleanQuery)}`);
      if (!pokeRes.ok) {
        throw new Error(`Pokémon "${query}" was not found in PokéAPI.`);
      }
      const pokeData = await pokeRes.json();

      let flavorText = 'A mysterious Pokémon catalogued in the regional database.';
      try {
        const speciesRes = await fetch(pokeData.species.url);
        if (speciesRes.ok) {
          const speciesData = await speciesRes.json();
          const englishEntry = speciesData.flavor_text_entries.find(e => e.language.name === 'en');
          if (englishEntry) {
            flavorText = englishEntry.flavor_text.replace(/[\n\f\r]+/g, ' ');
          }
        }
      } catch (speciesErr) {
        console.warn('Species flavor fetch skipped:', speciesErr.message);
      }

      const rawMoveNames = (pokeData.moves || [])
        .map(m => m.move?.name)
        .filter(Boolean);

      const knownStaples = Object.keys(window.PokeData.OFFLINE_MOVES);
      const prioritized = [
        ...rawMoveNames.filter(m => knownStaples.includes(m)),
        ...rawMoveNames.filter(m => !knownStaples.includes(m))
      ];
      const availableMoves = [...new Set(prioritized)].slice(0, 36);
      const types = pokeData.types.map(t => t.type.name);

      return {
        id: pokeData.id,
        name: pokeData.name.charAt(0).toUpperCase() + pokeData.name.slice(1),
        types,
        height: pokeData.height / 10,
        weight: pokeData.weight / 10,
        baseExp: pokeData.base_experience || 100,
        sprite: pokeData.sprites.other?.['official-artwork']?.front_default || pokeData.sprites.front_default,
        shinySprite: pokeData.sprites.other?.['official-artwork']?.front_shiny || pokeData.sprites.front_shiny,
        cryUrl: pokeData.cries?.latest || null,
        flavorText: flavorText,
        availableMoves: availableMoves.length > 0 ? availableMoves : this.buildFallbackMovepool(pokeData.name, types[0]),
        stats: {
          hp: pokeData.stats[0]?.base_stat || 50,
          attack: pokeData.stats[1]?.base_stat || 50,
          defense: pokeData.stats[2]?.base_stat || 50,
          spAtk: pokeData.stats[3]?.base_stat || 50,
          spDef: pokeData.stats[4]?.base_stat || 50,
          speed: pokeData.stats[5]?.base_stat || 50
        }
      };
    } catch (err) {
      const offlineMap = window.PokeData.OFFLINE_POKEMON;
      const attachFallbackMoves = (p) => ({
        ...p,
        availableMoves: this.buildFallbackMovepool(p.name.toLowerCase(), p.types[0])
      });

      if (offlineMap[cleanQuery]) {
        return attachFallbackMoves(offlineMap[cleanQuery]);
      }
      const matchById = Object.values(offlineMap).find(p => p.id === parseInt(cleanQuery, 10));
      if (matchById) {
        return attachFallbackMoves(matchById);
      }
      throw err;
    }
  }

  async fetchMoveDetails(moveSlug) {
    if (!moveSlug) return null;
    const clean = String(moveSlug).toLowerCase().trim();

    if (this.moveCache.has(clean)) {
      return this.moveCache.get(clean);
    }

    const offlineMoves = window.PokeData.OFFLINE_MOVES;
    if (offlineMoves[clean]) {
      this.moveCache.set(clean, offlineMoves[clean]);
      return offlineMoves[clean];
    }

    try {
      const res = await fetch(`https://pokeapi.co/api/v2/move/${encodeURIComponent(clean)}`);
      if (!res.ok) throw new Error('Move lookup failed');
      const data = await res.json();
      const moveObj = {
        slug: clean,
        name: this.formatMoveName(clean),
        type: data.type?.name || 'normal',
        power: data.power,
        accuracy: data.accuracy,
        category: data.damage_class?.name || 'physical'
      };
      this.moveCache.set(clean, moveObj);
      return moveObj;
    } catch {
      const fallback = {
        slug: clean,
        name: this.formatMoveName(clean),
        type: 'normal',
        power: 60,
        accuracy: 100,
        category: 'physical'
      };
      this.moveCache.set(clean, fallback);
      return fallback;
    }
  }
}

class PokedexVoiceNarrator {
  constructor(onStatusChange, onVoicesUpdated) {
    this.synth = window.speechSynthesis || null;
    this.voices = [];
    this.selectedVoice = null;
    this.rate = 1.0;
    this.pitch = 1.0;
    this.isSpeaking = false;
    this.isPaused = false;
    this.onStatusChange = onStatusChange;
    this.onVoicesUpdated = onVoicesUpdated;

    if (this.synth) {
      this.loadVoices();
      if (this.synth.onvoiceschanged !== undefined) {
        this.synth.onvoiceschanged = () => this.loadVoices();
      }
    }
  }

  loadVoices() {
    if (!this.synth) return;
    this.voices = this.synth.getVoices();
    if (!this.selectedVoice && this.voices.length > 0) {
      this.selectedVoice =
        this.voices.find(v => v.lang.startsWith('en') && (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Samantha'))) ||
        this.voices.find(v => v.lang.startsWith('en')) ||
        this.voices[0];
    }
    if (typeof this.onVoicesUpdated === 'function') {
      this.onVoicesUpdated(this.voices);
    }
  }

  speak(text, onWordBoundary) {
    if (!this.synth) return false;
    this.stop();

    const utterance = new SpeechSynthesisUtterance(text);
    if (this.selectedVoice) utterance.voice = this.selectedVoice;
    utterance.rate = this.rate;
    utterance.pitch = this.pitch;

    utterance.onstart = () => {
      this.isSpeaking = true;
      this.isPaused = false;
      if (this.onStatusChange) this.onStatusChange('speaking');
    };

    utterance.onpause = () => {
      this.isPaused = true;
      if (this.onStatusChange) this.onStatusChange('paused');
    };

    utterance.onresume = () => {
      this.isPaused = false;
      if (this.onStatusChange) this.onStatusChange('speaking');
    };

    utterance.onend = () => {
      this.isSpeaking = false;
      this.isPaused = false;
      if (this.onStatusChange) this.onStatusChange('ready');
    };

    utterance.onerror = () => {
      this.isSpeaking = false;
      this.isPaused = false;
      if (this.onStatusChange) this.onStatusChange('ready');
    };

    if (typeof onWordBoundary === 'function') {
      utterance.onboundary = (event) => {
        if (event.name === 'word') {
          onWordBoundary(event.charIndex, event.charLength);
        }
      };
    }

    this.synth.speak(utterance);
    return true;
  }

  pause() {
    if (this.synth && this.isSpeaking && !this.isPaused) {
      this.synth.pause();
    }
  }

  resume() {
    if (this.synth && this.isPaused) {
      this.synth.resume();
    }
  }

  stop() {
    if (this.synth) {
      this.synth.cancel();
      this.isSpeaking = false;
      this.isPaused = false;
      if (this.onStatusChange) this.onStatusChange('ready');
    }
  }
}

class ChiptuneAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.analyser = null;
    this.volume = 0.7;
    this.isMuted = false;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime);

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;

      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return true;
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.ctx && !this.isMuted) {
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime);
    }
    return this.isMuted;
  }

  playToneSequence(notes, type = 'square', duration = 0.11, peakGain = 0.2) {
    if (!this.ensureContext()) return;
    const now = this.ctx.currentTime;

    notes.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const start = now + i * duration;
      const stop = start + duration;

      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(peakGain, start);
      gain.gain.exponentialRampToValueAtTime(0.001, stop);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(start);
      osc.stop(stop);
    });
  }

  playFanfare() {
    this.playToneSequence([261.63, 329.63, 392.0, 523.25], 'square', 0.11, 0.18);
  }

  playHeal() {
    this.playToneSequence([330, 392, 659, 523, 587, 784], 'sine', 0.09, 0.22);
  }

  playZap() {
    if (!this.ensureContext()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.24);
    gain.gain.setValueAtTime(0.26, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  playTackle() {
    if (!this.ensureContext()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.19);
    gain.gain.setValueAtTime(0.45, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  playBeep() {
    this.playToneSequence([480], 'square', 0.05, 0.07);
  }
}

class AudioVisualizer {
  constructor(canvasId, audioEngine) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    this.audio = audioEngine;
    this.dataArray = new Uint8Array(64);
    this.freqReadout = document.getElementById('visualizer-freq-readout');

    if (this.canvas) {
      this.startLoop();
    }
  }

  startLoop() {
    const draw = () => {
      requestAnimationFrame(draw);
      if (!this.ctx || !this.canvas) return;

      const w = this.canvas.width;
      const h = this.canvas.height;
      this.ctx.clearRect(0, 0, w, h);

      if (!this.audio.analyser) {
        this.ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.moveTo(0, h / 2);
        this.ctx.lineTo(w, h / 2);
        this.ctx.stroke();
        return;
      }

      this.audio.analyser.getByteFrequencyData(this.dataArray);
      let sum = 0;
      const barWidth = (w / this.dataArray.length) * 1.5;
      let x = 0;

      for (let i = 0; i < this.dataArray.length; i++) {
        const val = this.dataArray[i];
        sum += val;
        const barHeight = (val / 255) * h * 0.9;

        const grad = this.ctx.createLinearGradient(0, h, 0, h - barHeight);
        grad.addColorStop(0, '#0284c7');
        grad.addColorStop(0.7, '#38bdf8');
        grad.addColorStop(1, '#facc15');

        this.ctx.fillStyle = grad;
        this.ctx.fillRect(x, h - barHeight, barWidth - 1, barHeight);
        x += barWidth;
        if (x > w) break;
      }

      const avg = Math.round((sum / this.dataArray.length) * 4);
      if (this.freqReadout) {
        this.freqReadout.textContent = avg > 0 ? `${avg} Hz` : 'Standby';
      }
    };
    draw();
  }
}

class RadarChartRenderer {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
  }

  render(avgStats) {
    if (!this.ctx || !this.canvas) return;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const radius = Math.min(w, h) * 0.34;
    const labels = ['HP', 'ATK', 'DEF', 'SpA', 'SpD', 'SPE'];
    const keys = ['hp', 'attack', 'defense', 'spAtk', 'spDef', 'speed'];

    this.ctx.clearRect(0, 0, w, h);

    const rings = [0.25, 0.5, 0.75, 1.0];
    rings.forEach((factor) => {
      this.ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i - Math.PI / 2;
        const x = cx + Math.cos(angle) * radius * factor;
        const y = cy + Math.sin(angle) * radius * factor;
        if (i === 0) this.ctx.moveTo(x, y);
        else this.ctx.lineTo(x, y);
      }
      this.ctx.closePath();
      this.ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
      this.ctx.lineWidth = 1;
      this.ctx.stroke();
    });

    this.ctx.font = '700 11px "Chakra Petch", sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';

    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 3) * i - Math.PI / 2;
      const xEnd = cx + Math.cos(angle) * radius;
      const yEnd = cy + Math.sin(angle) * radius;

      this.ctx.beginPath();
      this.ctx.moveTo(cx, cy);
      this.ctx.lineTo(xEnd, yEnd);
      this.ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
      this.ctx.stroke();

      const labelX = cx + Math.cos(angle) * (radius + 22);
      const labelY = cy + Math.sin(angle) * (radius + 22);
      this.ctx.fillStyle = '#94a3b8';
      this.ctx.fillText(labels[i], labelX, labelY);
    }

    if (!avgStats) return;

    this.ctx.beginPath();
    keys.forEach((key, i) => {
      const val = avgStats[key] || 0;
      const normalized = Math.min(1, val / 150);
      const angle = (Math.PI / 3) * i - Math.PI / 2;
      const x = cx + Math.cos(angle) * radius * normalized;
      const y = cy + Math.sin(angle) * radius * normalized;
      if (i === 0) this.ctx.moveTo(x, y);
      else this.ctx.lineTo(x, y);
    });
    this.ctx.closePath();
    this.ctx.fillStyle = 'rgba(56, 189, 248, 0.28)';
    this.ctx.fill();
    this.ctx.strokeStyle = '#38bdf8';
    this.ctx.lineWidth = 2.5;
    this.ctx.stroke();
  }
}

window.PokeServices = {
  PokeApiService,
  PokedexVoiceNarrator,
  ChiptuneAudioEngine,
  AudioVisualizer,
  RadarChartRenderer
};
