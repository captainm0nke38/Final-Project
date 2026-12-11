
'use strict';

class PokeArchitectApp {
  constructor() {
    this.STORAGE_KEY = 'pokearchitect_squad_v1';
    this.api = new window.PokeServices.PokeApiService();
    this.audio = new window.PokeServices.ChiptuneAudioEngine();
    this.voice = new window.PokeServices.PokedexVoiceNarrator(
      (status) => this.handleVoiceStatusChange(status),
      (voices) => this.populateVoiceDropdown(voices)
    );
    this.visualizer = new window.PokeServices.AudioVisualizer('audio-visualizer-canvas', this.audio);
    this.radar = new window.PokeServices.RadarChartRenderer('team-radar-canvas');

    this.currentPokemon = null;
    this.isShowingShiny = false;
    this.team = this.loadTeamFromStorage();
    this.selectedLeaderId = null;

    this.cacheDOM();
    this.bindEvents();
    this.renderTeamLab();
    this.renderGymLeaders();
    this.loadPokemon('pikachu');
  }

  cacheDOM() {
    this.domTabBtns = document.querySelectorAll('.mode-tab');
    this.domTabPanels = document.querySelectorAll('.tab-panel');
    this.domTeamCountBadge = document.getElementById('team-count-badge');

    this.domMainLens = document.getElementById('main-lens');
    this.domToastContainer = document.getElementById('toast-container');
    this.domSystemBanner = document.getElementById('system-banner');
    this.domBannerText = document.getElementById('banner-text');
    this.domBannerDismissBtn = document.getElementById('banner-dismiss-btn');

    this.domSearchForm = document.getElementById('search-form');
    this.domSearchInput = document.getElementById('pokemon-search-input');
    this.domBtnRandom = document.getElementById('btn-random-pokemon');
    this.domBtnAddToTeam = document.getElementById('btn-add-to-team');
    this.domBtnShare = document.getElementById('btn-share-card');
    this.domPresetChips = document.querySelectorAll('.preset-chip');

    this.domDexIdPill = document.getElementById('dex-id-pill');
    this.domPokemonSprite = document.getElementById('pokemon-sprite');
    this.domBtnToggleShiny = document.getElementById('btn-toggle-shiny');
    this.domBtnPlayCry = document.getElementById('btn-play-cry');
    this.domPokemonName = document.getElementById('pokemon-name');
    this.domTypesContainer = document.getElementById('types-container');
    this.domMetricHeight = document.getElementById('metric-height');
    this.domMetricWeight = document.getElementById('metric-weight');
    this.domMetricExp = document.getElementById('metric-exp');
    this.domBstBadge = document.getElementById('bst-badge');
    this.domStatBarsList = document.getElementById('stat-bars-list');

    this.domBtnSpeakEntry = document.getElementById('btn-speak-entry');
    this.domSpeakBtnText = document.getElementById('speak-btn-text');
    this.domBtnPauseSpeech = document.getElementById('btn-pause-speech');
    this.domPauseBtnText = document.getElementById('pause-btn-text');
    this.domBtnStopSpeech = document.getElementById('btn-stop-speech');
    this.domSpeechStatusIndicator = document.getElementById('speech-status-indicator');
    this.domSpeechStatusText = document.getElementById('speech-status-text');
    this.domPokedexLoreText = document.getElementById('pokedex-lore-text');
    this.domSelectVoice = document.getElementById('select-voice');
    this.domSliderSpeechRate = document.getElementById('slider-speech-rate');
    this.domValSpeechRate = document.getElementById('val-speech-rate');
    this.domSliderSpeechPitch = document.getElementById('slider-speech-pitch');
    this.domValSpeechPitch = document.getElementById('val-speech-pitch');

    this.domBtnSfxFanfare = document.getElementById('btn-sfx-fanfare');
    this.domBtnSfxZap = document.getElementById('btn-sfx-zap');
    this.domBtnSfxTackle = document.getElementById('btn-sfx-tackle');
    this.domBtnSfxHeal = document.getElementById('btn-sfx-heal');
    this.domBtnToggleMute = document.getElementById('btn-toggle-mute');
    this.domMuteIcon = document.getElementById('mute-icon');
    this.domMuteText = document.getElementById('mute-text');
    this.domSliderMasterVolume = document.getElementById('slider-master-volume');
    this.domValMasterVolume = document.getElementById('val-master-volume');
    this.domAudioStatusLabel = document.getElementById('audio-status-label');

    this.domTeamSlotsGrid = document.getElementById('team-slots-grid');
    this.domTeamAvgBst = document.getElementById('team-avg-bst');
    this.domTeamSynergyGrade = document.getElementById('team-synergy-grade');
    this.domSynergyNote = document.getElementById('synergy-note');
    this.domWeaknessPillsRow = document.getElementById('weakness-pills-row');
    this.domBtnAutofillTeam = document.getElementById('btn-autofill-team');
    this.domBtnClearTeam = document.getElementById('btn-clear-team');

    this.domGymLeadersGrid = document.getElementById('gym-leaders-grid');
    this.domArenaScoutText = document.getElementById('arena-scout-text');
  }

  bindEvents() {
    this.domTabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.playBeep();
        this.switchTab(btn.getAttribute('data-tab'));
      });
    });

    this.domSearchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const query = this.domSearchInput.value.trim();
      if (query) {
        this.audio.playBeep();
        this.loadPokemon(query);
      }
    });

    this.domBtnRandom.addEventListener('click', () => {
      this.audio.playBeep();
      const randomId = Math.floor(Math.random() * 649) + 1;
      this.loadPokemon(randomId);
    });

    this.domBtnAddToTeam.addEventListener('click', () => {
      if (this.currentPokemon) {
        this.addPokemonToTeam(this.currentPokemon);
      }
    });

    this.domBtnShare.addEventListener('click', () => this.shareCard());

    this.domPresetChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        this.audio.playBeep();
        this.loadPokemon(chip.getAttribute('data-pokemon'));
      });
    });

    this.domBtnToggleShiny.addEventListener('click', () => {
      this.audio.playBeep();
      this.toggleShiny();
    });

    this.domBtnPlayCry.addEventListener('click', () => this.playPokemonCry());

    this.domBtnSpeakEntry.addEventListener('click', () => this.handleSpeakClick());
    this.domBtnPauseSpeech.addEventListener('click', () => this.handlePauseSpeech());
    this.domBtnStopSpeech.addEventListener('click', () => this.voice.stop());

    this.domSliderSpeechRate.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      this.voice.rate = val;
      this.domValSpeechRate.textContent = `${val.toFixed(1)}x`;
    });

    this.domSliderSpeechPitch.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      this.voice.pitch = val;
      this.domValSpeechPitch.textContent = val.toFixed(1);
    });

    this.domSelectVoice.addEventListener('change', (e) => {
      const idx = parseInt(e.target.value, 10);
      if (this.voice.voices[idx]) {
        this.voice.selectedVoice = this.voice.voices[idx];
      }
    });

    this.domBtnSfxFanfare.addEventListener('click', () => {
      this.audio.playFanfare();
      this.flashAudioStatus('Victory Chime');
    });
    this.domBtnSfxZap.addEventListener('click', () => {
      this.audio.playZap();
      this.flashAudioStatus('Thunder Zap');
    });
    this.domBtnSfxTackle.addEventListener('click', () => {
      this.audio.playTackle();
      this.flashAudioStatus('Tackle Strike');
    });
    this.domBtnSfxHeal.addEventListener('click', () => {
      this.audio.playHeal();
      this.flashAudioStatus('Recovery Tone');
    });

    this.domSliderMasterVolume.addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10);
      this.domValMasterVolume.textContent = `${val}%`;
      this.audio.setVolume(val / 100);
    });

    this.domBtnToggleMute.addEventListener('click', () => {
      const muted = this.audio.toggleMute();
      this.domMuteIcon.textContent = muted ? '🔇' : '🔊';
      this.domMuteText.textContent = muted ? 'Sound OFF' : 'Sound ON';
      this.showToast(muted ? 'Sound effects muted.' : 'Sound effects enabled.', '🔊');
    });

    this.domBtnAutofillTeam.addEventListener('click', () => this.autofillSampleTeam());
    this.domBtnClearTeam.addEventListener('click', () => this.clearTeam());
    this.domBannerDismissBtn.addEventListener('click', () => this.hideBanner());
  }

  switchTab(tabName) {
    this.domTabBtns.forEach((btn) => {
      const isMatch = btn.getAttribute('data-tab') === tabName;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-selected', String(isMatch));
    });

    this.domTabPanels.forEach((panel) => {
      const isMatch = panel.id === `panel-${tabName}`;
      panel.classList.toggle('active', isMatch);
      panel.classList.toggle('hidden', !isMatch);
    });

    if (tabName === 'team') {
      this.renderTeamLab();
    }
  }

  async loadPokemon(query) {
    this.domMainLens.classList.add('pulsing');
    this.hideBanner();

    try {
      const data = await this.api.fetchPokemon(query);
      this.currentPokemon = data;
      this.isShowingShiny = false;
      this.domBtnToggleShiny.textContent = '✨ View Shiny';
      this.domBtnToggleShiny.setAttribute('aria-pressed', 'false');
      this.renderPokemon(data);
      this.updateActiveChip(data.name.toLowerCase());
    } catch (err) {
      this.showBanner(`Could not find "${query}" in PokéAPI. Loaded Pikachu fallback.`, 'warning');
      const fallback = window.PokeData.OFFLINE_POKEMON.pikachu;
      this.currentPokemon = fallback;
      this.renderPokemon(fallback);
    } finally {
      this.domMainLens.classList.remove('pulsing');
    }
  }

  renderPokemon(p) {
    this.domDexIdPill.textContent = `#${String(p.id).padStart(3, '0')}`;
    this.domPokemonName.textContent = p.name;
    this.domPokemonSprite.src = p.sprite;
    this.domPokemonSprite.alt = `Official artwork of ${p.name}`;

    this.domTypesContainer.innerHTML = '';
    p.types.forEach((type) => {
      const pill = document.createElement('span');
      pill.className = `type-pill type-${type.toLowerCase()}`;
      pill.textContent = type;
      this.domTypesContainer.appendChild(pill);
    });

    this.domMetricHeight.textContent = `${p.height.toFixed(1)} m`;
    this.domMetricWeight.textContent = `${p.weight.toFixed(1)} kg`;
    this.domMetricExp.textContent = `${p.baseExp} XP`;

    const bst = Object.values(p.stats).reduce((acc, v) => acc + v, 0);
    this.domBstBadge.textContent = `BST: ${bst}`;

    this.renderStatBars(p.stats);
    this.domPokedexLoreText.textContent = p.flavorText;
    this.voice.stop();
  }

  renderStatBars(stats) {
    this.domStatBarsList.innerHTML = '';
    const labels = {
      hp: 'HP',
      attack: 'ATK',
      defense: 'DEF',
      spAtk: 'Sp.A',
      spDef: 'Sp.D',
      speed: 'SPD'
    };

    Object.entries(labels).forEach(([key, label]) => {
      const val = stats[key] || 50;
      const pct = Math.min(100, Math.round((val / 160) * 100));

      const row = document.createElement('div');
      row.className = 'stat-row';

      const nameEl = document.createElement('span');
      nameEl.className = 'stat-name';
      nameEl.textContent = label;

      const valEl = document.createElement('span');
      valEl.className = 'stat-val';
      valEl.textContent = val;

      const track = document.createElement('div');
      track.className = 'stat-track';

      const fill = document.createElement('div');
      fill.className = 'stat-fill';
      fill.style.width = `${pct}%`;

      track.appendChild(fill);
      row.appendChild(nameEl);
      row.appendChild(valEl);
      row.appendChild(track);
      this.domStatBarsList.appendChild(row);
    });
  }

  toggleShiny() {
    if (!this.currentPokemon) return;
    this.isShowingShiny = !this.isShowingShiny;
    this.domBtnToggleShiny.setAttribute('aria-pressed', String(this.isShowingShiny));

    if (this.isShowingShiny && this.currentPokemon.shinySprite) {
      this.domPokemonSprite.src = this.currentPokemon.shinySprite;
      this.domBtnToggleShiny.textContent = '🔄 Normal Form';
      this.showToast(`Viewing Shiny ${this.currentPokemon.name}!`, '✨');
    } else {
      this.domPokemonSprite.src = this.currentPokemon.sprite;
      this.domBtnToggleShiny.textContent = '✨ View Shiny';
    }
  }

  playPokemonCry() {
    if (!this.currentPokemon) return;
    if (this.currentPokemon.cryUrl) {
      const audio = new Audio(this.currentPokemon.cryUrl);
      audio.volume = this.audio.isMuted ? 0 : this.audio.volume;
      audio.play().catch(() => this.audio.playZap());
      this.showToast(`Playing ${this.currentPokemon.name}'s cry.`, '🔊');
    } else {
      this.audio.playZap();
    }
  }

  handleSpeakClick() {
    if (!this.currentPokemon) return;
    const text = `${this.currentPokemon.name}, number ${this.currentPokemon.id}. ${this.currentPokemon.types.join(' and ')} type. ${this.currentPokemon.flavorText}`;
    const ok = this.voice.speak(text, (idx, len) => this.highlightWord(idx, len, text));
    if (!ok) {
      this.showBanner('Web Speech API is unavailable in this browser.', 'warning');
      return;
    }
    this.domBtnPauseSpeech.disabled = false;
    this.domBtnStopSpeech.disabled = false;
  }

  handlePauseSpeech() {
    if (this.voice.isPaused) {
      this.voice.resume();
      this.domPauseBtnText.textContent = 'Pause';
    } else {
      this.voice.pause();
      this.domPauseBtnText.textContent = 'Resume';
    }
  }

  handleVoiceStatusChange(status) {
    if (status === 'speaking') {
      this.domSpeechStatusIndicator.classList.add('speaking');
      this.domSpeechStatusText.textContent = 'Speaking';
      this.domSpeakBtnText.textContent = 'Restart Entry';
    } else if (status === 'paused') {
      this.domSpeechStatusIndicator.classList.remove('speaking');
      this.domSpeechStatusText.textContent = 'Paused';
    } else {
      this.domSpeechStatusIndicator.classList.remove('speaking');
      this.domSpeechStatusText.textContent = 'Ready';
      this.domSpeakBtnText.textContent = 'Read Pokédex Entry';
      this.domBtnPauseSpeech.disabled = true;
      this.domBtnStopSpeech.disabled = true;
      this.domPauseBtnText.textContent = 'Pause';
      if (this.currentPokemon) {
        this.domPokedexLoreText.textContent = this.currentPokemon.flavorText;
      }
    }
  }

  highlightWord(charIndex, charLength, fullText) {
    if (charIndex >= 0 && charIndex < fullText.length) {
      const before = fullText.slice(0, charIndex);
      const target = fullText.slice(charIndex, charIndex + (charLength || 6));
      const after = fullText.slice(charIndex + (charLength || 6));
      this.domPokedexLoreText.innerHTML = '';
      this.domPokedexLoreText.appendChild(document.createTextNode(before));
      const mark = document.createElement('mark');
      mark.className = 'word-active';
      mark.textContent = target;
      this.domPokedexLoreText.appendChild(mark);
      this.domPokedexLoreText.appendChild(document.createTextNode(after));
    }
  }

  populateVoiceDropdown(voices) {
    if (!voices || voices.length === 0) return;
    this.domSelectVoice.innerHTML = '';
    voices.forEach((v, idx) => {
      const opt = document.createElement('option');
      opt.value = idx;
      opt.textContent = `${v.name} (${v.lang})`;
      if (this.voice.selectedVoice === v) opt.selected = true;
      this.domSelectVoice.appendChild(opt);
    });
  }

  loadTeamFromStorage() {
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed.slice(0, 6) : [];
    } catch {
      return [];
    }
  }

  saveTeamToStorage() {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.team));
    } catch (err) {
      console.warn('Could not save squad to localStorage:', err);
    }
  }

  addPokemonToTeam(pokemon) {
    if (this.team.length >= 6) {
      this.audio.playTackle();
      this.showToast('Your 6-Pokémon squad is full! Remove a member in Team Lab first.', '⚠️');
      return;
    }

    this.team.push({
      uid: `${pokemon.id}-${Date.now()}`,
      id: pokemon.id,
      name: pokemon.name,
      types: pokemon.types,
      sprite: pokemon.sprite,
      stats: pokemon.stats
    });
    this.saveTeamToStorage();
    this.renderTeamLab();
    this.audio.playFanfare();
    this.showToast(`${pokemon.name} joined your squad (${this.team.length}/6)!`, '🛡️');
  }

  removeTeamMember(index) {
    const removed = this.team.splice(index, 1)[0];
    this.saveTeamToStorage();
    this.renderTeamLab();
    this.audio.playBeep();
    if (removed) {
      this.showToast(`Removed ${removed.name} from squad.`, '🗑️');
    }
  }

  autofillSampleTeam() {
    const sampleKeys = ['charizard', 'blastoise', 'venusaur', 'pikachu', 'gengar', 'lucario'];
    const offline = window.PokeData.OFFLINE_POKEMON;
    this.team = sampleKeys.map((key, idx) => {
      const p = offline[key];
      return {
        uid: `${p.id}-sample-${idx}`,
        id: p.id,
        name: p.name,
        types: p.types,
        sprite: p.sprite,
        stats: p.stats
      };
    });
    this.saveTeamToStorage();
    this.renderTeamLab();
    this.audio.playHeal();
    this.showToast('Loaded balanced 6-Pokémon sample squad!', '⚡');
  }

  clearTeam() {
    this.team = [];
    this.saveTeamToStorage();
    this.renderTeamLab();
    this.audio.playBeep();
    this.showToast('Squad roster cleared.', '🗑️');
  }

  renderTeamLab() {
    this.domTeamCountBadge.textContent = `${this.team.length}/6`;
    this.domTeamSlotsGrid.innerHTML = '';

    for (let i = 0; i < 6; i++) {
      const member = this.team[i];
      if (member) {
        const card = document.createElement('div');
        card.className = 'team-slot-card';

        const img = document.createElement('img');
        img.className = 'slot-sprite';
        img.src = member.sprite;
        img.alt = `${member.name} sprite`;

        const info = document.createElement('div');
        info.className = 'slot-info';

        const name = document.createElement('div');
        name.className = 'slot-name';
        name.textContent = member.name;

        const typesDiv = document.createElement('div');
        typesDiv.className = 'slot-types';
        member.types.forEach((t) => {
          const pill = document.createElement('span');
          pill.className = `type-pill type-${t.toLowerCase()}`;
          pill.textContent = t;
          typesDiv.appendChild(pill);
        });

        info.appendChild(name);
        info.appendChild(typesDiv);

        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'slot-remove-btn';
        removeBtn.setAttribute('aria-label', `Remove ${member.name} from slot ${i + 1}`);
        removeBtn.textContent = '✕';
        removeBtn.addEventListener('click', () => this.removeTeamMember(i));

        card.appendChild(img);
        card.appendChild(info);
        card.appendChild(removeBtn);
        this.domTeamSlotsGrid.appendChild(card);
      } else {
        const emptySlot = document.createElement('button');
        emptySlot.type = 'button';
        emptySlot.className = 'team-slot-card team-slot-empty';
        emptySlot.textContent = `+ Slot ${i + 1} Empty (Scan in Pokédex)`;
        emptySlot.addEventListener('click', () => this.switchTab('pokedex'));
        this.domTeamSlotsGrid.appendChild(emptySlot);
      }
    }

    this.updateTeamAnalytics();
  }

  updateTeamAnalytics() {
    if (this.team.length === 0) {
      this.domTeamAvgBst.textContent = 'Avg BST: 0';
      this.domTeamSynergyGrade.textContent = 'Grade: --';
      this.domSynergyNote.textContent = 'Add Pokémon to your squad to analyze 18-type defensive weaknesses and immunities.';
      this.domWeaknessPillsRow.innerHTML = '';
      this.radar.render(null);
      return;
    }

    const keys = ['hp', 'attack', 'defense', 'spAtk', 'spDef', 'speed'];
    const avgStats = { hp: 0, attack: 0, defense: 0, spAtk: 0, spDef: 0, speed: 0 };

    this.team.forEach((m) => {
      keys.forEach((k) => {
        avgStats[k] += m.stats[k] || 50;
      });
    });

    let totalAvgBst = 0;
    keys.forEach((k) => {
      avgStats[k] = Math.round(avgStats[k] / this.team.length);
      totalAvgBst += avgStats[k];
    });

    this.domTeamAvgBst.textContent = `Avg BST: ${totalAvgBst}`;
    this.radar.render(avgStats);

    const chart = window.PokeData.DEFENSE_CHART;
    const allTypes = window.PokeData.ALL_TYPES;
    const riskCounts = {};
    const resistCounts = {};

    allTypes.forEach((atkType) => {
      riskCounts[atkType] = 0;
      resistCounts[atkType] = 0;
      this.team.forEach((member) => {
        let mult = 1;
        member.types.forEach((defType) => {
          const table = chart[defType.toLowerCase()];
          if (table && table[atkType] !== undefined) {
            mult *= table[atkType];
          }
        });
        if (mult >= 2) riskCounts[atkType]++;
        if (mult <= 0.5) resistCounts[atkType]++;
      });
    });

    const majorRisks = Object.entries(riskCounts)
      .filter(([, count]) => count >= 2)
      .sort((a, b) => b[1] - a[1]);

    const strongResists = Object.entries(resistCounts)
      .filter(([, count]) => count >= 3)
      .sort((a, b) => b[1] - a[1]);

    this.domWeaknessPillsRow.innerHTML = '';
    majorRisks.slice(0, 5).forEach(([type, count]) => {
      const tag = document.createElement('span');
      tag.className = 'weakness-tag';
      tag.textContent = `${type.toUpperCase()} (${count} weak)`;
      this.domWeaknessPillsRow.appendChild(tag);
    });
    strongResists.slice(0, 3).forEach(([type, count]) => {
      const tag = document.createElement('span');
      tag.className = 'resist-tag';
      tag.textContent = `${type.toUpperCase()} (${count} resist)`;
      this.domWeaknessPillsRow.appendChild(tag);
    });

    const unmitigatedHighRisks = majorRisks.filter(([, count]) => count >= 3).length;
    const grade = this.team.length < 3 ? 'Incomplete' : unmitigatedHighRisks === 0 ? 'A (Balanced)' : unmitigatedHighRisks === 1 ? 'B (Solid)' : 'C (Exposed)';
    this.domTeamSynergyGrade.textContent = `Grade: ${grade}`;
    this.domSynergyNote.textContent = majorRisks.length > 0
      ? `Scanned ${this.team.length} squad member(s). Highlighted shared vulnerabilities and key resistances:`
      : `Scanned ${this.team.length} squad member(s). Zero major overlapping type weaknesses detected!`;
  }

  renderGymLeaders() {
    this.domGymLeadersGrid.innerHTML = '';
    window.PokeData.GYM_LEADERS.forEach((leader) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'leader-card';
      btn.setAttribute('data-leader', leader.id);

      const name = document.createElement('div');
      name.className = 'leader-name';
      name.textContent = leader.name;

      const badge = document.createElement('div');
      badge.className = 'leader-badge';
      badge.textContent = leader.badge;

      const roster = document.createElement('div');
      roster.className = 'leader-roster';
      roster.textContent = `Lineup: ${leader.roster.join(', ')}`;

      btn.appendChild(name);
      btn.appendChild(badge);
      btn.appendChild(roster);

      btn.addEventListener('click', () => {
        this.selectedLeaderId = leader.id;
        this.audio.playZap();
        document.querySelectorAll('.leader-card').forEach((el) => {
          el.classList.toggle('selected', el.getAttribute('data-leader') === leader.id);
        });
        const squadStatus = this.team.length > 0
          ? `Your active ${this.team.length}-Pokémon squad is staged for deployment.`
          : 'Add Pokémon in the Pokédex tab first to challenge this leader.';
        this.domArenaScoutText.textContent = `${leader.name} Scouting Report: ${leader.note} (${squadStatus})`;
      });

      this.domGymLeadersGrid.appendChild(btn);
    });
  }

  async shareCard() {
    if (!this.currentPokemon) return;
    const text = `PokéArchitect Scan: ${this.currentPokemon.name} (#${this.currentPokemon.id}) | ${this.currentPokemon.types.join('/')} | "${this.currentPokemon.flavorText}"`;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        this.showToast(`Copied ${this.currentPokemon.name}'s Trainer Card!`, '📋');
      }
    } catch {
      this.showToast('Clipboard permission unavailable.', '⚠️');
    }
  }

  updateActiveChip(name) {
    this.domPresetChips.forEach((chip) => {
      chip.classList.toggle('active', chip.getAttribute('data-pokemon') === name);
    });
  }

  flashAudioStatus(label) {
    this.domAudioStatusLabel.textContent = label;
    setTimeout(() => {
      this.domAudioStatusLabel.textContent = 'Standby';
    }, 1100);
  }

  showToast(msg, icon = '✨') {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = `${icon} ${msg}`;
    this.domToastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 3200);
  }

  showBanner(msg) {
    this.domBannerText.textContent = msg;
    this.domSystemBanner.classList.remove('hidden');
  }

  hideBanner() {
    this.domSystemBanner.classList.add('hidden');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.app = new PokeArchitectApp();
});
