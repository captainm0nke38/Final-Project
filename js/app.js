'use strict';

class PokeArchitectApp {
  constructor() {
    this.STORAGE_KEY = 'pokearchitect_squad_v1';
    this.BADGES_KEY = 'pokearchitect_badges_v1';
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
    this.earnedBadges = this.loadBadgesFromStorage();
    this.selectedSlotIndex = this.team.length > 0 ? 0 : null;
    this.matrixFilter = 'all';
    this.selectedMatrixType = null;
    this.selectedLeaderId = null;
    this.battle = null;
    this.announceBattleTurns = false;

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
    this.domSpriteStage = document.getElementById('sprite-stage');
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
    this.domBtnOpenShowdown = document.getElementById('btn-open-showdown');
    this.domBtnCopyTrainerPass = document.getElementById('btn-copy-trainer-pass');

    this.domShowdownModal = document.getElementById('showdown-modal');
    this.domBtnCloseShowdown = document.getElementById('btn-close-showdown');
    this.domBtnLoadSampleImport = document.getElementById('btn-load-sample-import');
    this.domShowdownTextarea = document.getElementById('showdown-textarea');
    this.domBtnCopyShowdown = document.getElementById('btn-copy-showdown');
    this.domBtnImportShowdown = document.getElementById('btn-import-showdown');

    this.domEditorMemberTitle = document.getElementById('editor-member-title');
    this.domEditorMemberSubtitle = document.getElementById('editor-member-subtitle');
    this.domBtnAutopickMoves = document.getElementById('btn-autopick-moves');
    this.domEditorControlsBody = document.getElementById('editor-controls-body');
    this.domSelectMemberRole = document.getElementById('select-member-role');
    this.domMoveSlotsGrid = document.getElementById('move-slots-grid');
    this.domMatrixFilterBtns = document.querySelectorAll('.matrix-filter-btn');
    this.domCoverageTable = document.getElementById('coverage-table');
    this.domMatrixInsightBar = document.getElementById('matrix-insight-bar');

    this.domGymLeadersGrid = document.getElementById('gym-leaders-grid');
    this.domArenaScoutText = document.getElementById('arena-scout-text');
    this.domArenaBadgesEarned = document.getElementById('arena-badges-earned');
    this.domBtnStartBattle = document.getElementById('btn-start-battle');
    this.domBtnResetBattle = document.getElementById('btn-reset-battle');
    this.domBattleStageContainer = document.getElementById('battle-stage-container');
    this.domBattleMatchupLabel = document.getElementById('battle-matchup-label');
    this.domBattleTurnCounter = document.getElementById('battle-turn-counter');
    this.domOppName = document.getElementById('opp-name');
    this.domOppTypes = document.getElementById('opp-types');
    this.domOppHpBar = document.getElementById('opp-hp-bar');
    this.domOppHpText = document.getElementById('opp-hp-text');
    this.domOppPartyPips = document.getElementById('opp-party-pips');
    this.domOppSprite = document.getElementById('opp-sprite');
    this.domPlayerName = document.getElementById('player-name');
    this.domPlayerTypes = document.getElementById('player-types');
    this.domPlayerHpBar = document.getElementById('player-hp-bar');
    this.domPlayerHpText = document.getElementById('player-hp-text');
    this.domPlayerPartyPips = document.getElementById('player-party-pips');
    this.domPlayerSprite = document.getElementById('player-sprite');
    this.domBattleCommandDeck = document.getElementById('battle-command-deck');
    this.domBattleMovesGrid = document.getElementById('battle-moves-grid');
    this.domBattleSwitchRow = document.getElementById('battle-switch-row');
    this.domBtnBattleHeal = document.getElementById('btn-battle-heal');
    this.domPotionsLeftCount = document.getElementById('potions-left-count');
    this.domCombatLogList = document.getElementById('combat-log-list');
    this.domBtnToggleAnnouncer = document.getElementById('btn-toggle-announcer');
    this.domBattleResultBanner = document.getElementById('battle-result-banner');
    this.domBattleResultTitle = document.getElementById('battle-result-title');
    this.domBattleResultDesc = document.getElementById('battle-result-desc');
    this.domBtnBattleRematch = document.getElementById('btn-battle-rematch');
    this.domBtnBattleToLab = document.getElementById('btn-battle-to-lab');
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
    this.domBtnAutopickMoves.addEventListener('click', () => this.autoPickSelectedMoves());
    this.domSelectMemberRole.addEventListener('change', (e) => this.updateSelectedMemberRole(e.target.value));
    this.domMatrixFilterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.playBeep();
        this.matrixFilter = btn.getAttribute('data-filter');
        this.domMatrixFilterBtns.forEach(b => b.classList.toggle('active', b === btn));
        this.renderCoverageMatrix();
      });
    });
    this.domBannerDismissBtn.addEventListener('click', () => this.hideBanner());

    this.domBtnStartBattle.addEventListener('click', () => this.startBattle());
    this.domBtnResetBattle.addEventListener('click', () => this.resetBattleUI());
    this.domBtnBattleHeal.addEventListener('click', () => this.handleBattleHeal());
    this.domBtnBattleRematch.addEventListener('click', () => this.startBattle());
    this.domBtnBattleToLab.addEventListener('click', () => this.switchTab('team'));
    this.domBtnToggleAnnouncer.addEventListener('click', () => {
      this.announceBattleTurns = !this.announceBattleTurns;
      this.domBtnToggleAnnouncer.setAttribute('aria-pressed', String(this.announceBattleTurns));
      this.domBtnToggleAnnouncer.textContent = this.announceBattleTurns ? '🎙️ Voice: ON' : '🎙️ Voice: OFF';
      if (!this.announceBattleTurns) this.voice.stop();
    });

    this.domBtnOpenShowdown.addEventListener('click', () => this.openShowdownModal());
    this.domBtnCloseShowdown.addEventListener('click', () => this.domShowdownModal.close());
    this.domShowdownModal.addEventListener('click', (e) => {
      if (e.target === this.domShowdownModal) this.domShowdownModal.close();
    });
    this.domBtnLoadSampleImport.addEventListener('click', () => {
      this.domShowdownTextarea.value = this.getSampleShowdownText();
      this.audio.playBeep();
    });
    this.domBtnCopyShowdown.addEventListener('click', () => this.copyShowdownText());
    this.domBtnImportShowdown.addEventListener('click', () => this.importShowdownTeam());
    this.domBtnCopyTrainerPass.addEventListener('click', () => this.copyTrainerPass());

    document.addEventListener('keydown', (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (this.domShowdownModal?.open) return;
      if (e.key === '1') this.switchTab('pokedex');
      else if (e.key === '2') this.switchTab('team');
      else if (e.key === '3') this.switchTab('arena');
    });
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
    if (this.domSpriteStage && p.types && p.types[0]) {
      this.domSpriteStage.setAttribute('data-primary-type', p.types[0].toLowerCase());
    }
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

  hydrateMemberDefaults(member) {
    const nameLower = (member.name || '').toLowerCase();
    const primaryType = (member.types && member.types[0]) || 'normal';
    const available = Array.isArray(member.availableMoves) && member.availableMoves.length > 0
      ? member.availableMoves
      : this.api.buildFallbackMovepool(nameLower, primaryType);

    let moves = Array.isArray(member.moves) && member.moves.length === 4 ? [...member.moves] : null;
    if (!moves) {
      const sig = window.PokeData.SIGNATURE_MOVESETS[nameLower];
      if (sig) {
        moves = [...sig];
      } else {
        moves = [
          available[0] || 'quick-attack',
          available[1] || 'hyper-voice',
          available[2] || 'shadow-ball',
          available[3] || 'earthquake'
        ];
      }
    }

    return {
      ...member,
      role: member.role || 'Balanced',
      availableMoves: [...new Set([...moves, ...available])],
      moves
    };
  }

  loadTeamFromStorage() {
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed)
        ? parsed.slice(0, 6).map(m => this.hydrateMemberDefaults(m))
        : [];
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

    const hydrated = this.hydrateMemberDefaults({
      uid: `${pokemon.id}-${Date.now()}`,
      id: pokemon.id,
      name: pokemon.name,
      types: pokemon.types,
      sprite: pokemon.sprite,
      stats: pokemon.stats,
      availableMoves: pokemon.availableMoves
    });

    this.team.push(hydrated);
    this.selectedSlotIndex = this.team.length - 1;
    this.saveTeamToStorage();
    this.renderTeamLab();
    this.audio.playFanfare();
    this.showToast(`${pokemon.name} joined your squad (${this.team.length}/6)!`, '🛡️');
  }

  removeTeamMember(index) {
    const removed = this.team.splice(index, 1)[0];
    if (this.team.length === 0) {
      this.selectedSlotIndex = null;
    } else if (this.selectedSlotIndex >= this.team.length) {
      this.selectedSlotIndex = this.team.length - 1;
    }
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
      return this.hydrateMemberDefaults({
        uid: `${p.id}-sample-${idx}`,
        id: p.id,
        name: p.name,
        types: p.types,
        sprite: p.sprite,
        stats: p.stats
      });
    });
    this.selectedSlotIndex = 0;
    this.saveTeamToStorage();
    this.renderTeamLab();
    this.audio.playHeal();
    this.showToast('Loaded balanced 6-Pokémon sample squad with signature moves!', '⚡');
  }

  clearTeam() {
    this.team = [];
    this.selectedSlotIndex = null;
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
        if (this.selectedSlotIndex === i) {
          card.classList.add('selected-member');
        }
        card.addEventListener('click', () => {
          this.selectedSlotIndex = i;
          this.audio.playBeep();
          this.renderTeamLab();
        });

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

        const roleSpan = document.createElement('span');
        roleSpan.className = 'slot-role-label';
        roleSpan.textContent = member.role || 'Balanced';

        info.appendChild(name);
        info.appendChild(typesDiv);
        info.appendChild(roleSpan);

        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'slot-remove-btn';
        removeBtn.setAttribute('aria-label', `Remove ${member.name} from slot ${i + 1}`);
        removeBtn.textContent = '✕';
        removeBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.removeTeamMember(i);
        });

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

    this.renderMovesetEditor();
    this.updateTeamAnalytics();
  }

  async renderMovesetEditor() {
    if (this.selectedSlotIndex === null || !this.team[this.selectedSlotIndex]) {
      this.domEditorMemberTitle.textContent = 'Select a Squad Member Above';
      this.domEditorMemberSubtitle.textContent = 'Click any occupied slot to customize its role and 4 PokéAPI moves.';
      this.domBtnAutopickMoves.disabled = true;
      this.domEditorControlsBody.classList.add('hidden');
      return;
    }

    const member = this.team[this.selectedSlotIndex];
    this.domEditorMemberTitle.textContent = `Slot #${this.selectedSlotIndex + 1}: ${member.name}`;
    this.domEditorMemberSubtitle.textContent = `Configure ${member.name}'s competitive role and 4-move loadout.`;
    this.domBtnAutopickMoves.disabled = false;
    this.domEditorControlsBody.classList.remove('hidden');

    this.domSelectMemberRole.innerHTML = '';
    window.PokeData.ROLES.forEach((role) => {
      const opt = document.createElement('option');
      opt.value = role;
      opt.textContent = role;
      if ((member.role || 'Balanced') === role) opt.selected = true;
      this.domSelectMemberRole.appendChild(opt);
    });

    this.domMoveSlotsGrid.innerHTML = '';
    const moveDetails = await Promise.all(
      member.moves.map(slug => this.api.fetchMoveDetails(slug))
    );

    for (let mIdx = 0; mIdx < 4; mIdx++) {
      const currentSlug = member.moves[mIdx];
      const details = moveDetails[mIdx];

      const box = document.createElement('div');
      box.className = 'move-slot-box';

      const label = document.createElement('label');
      label.className = 'tuning-label';
      label.setAttribute('for', `move-select-${mIdx}`);
      label.textContent = `Move Slot ${mIdx + 1}`;

      const select = document.createElement('select');
      select.id = `move-select-${mIdx}`;
      select.className = 'select-input';

      member.availableMoves.forEach((slug) => {
        const opt = document.createElement('option');
        opt.value = slug;
        opt.textContent = this.api.formatMoveName(slug);
        if (slug === currentSlug) opt.selected = true;
        select.appendChild(opt);
      });

      select.addEventListener('change', (e) => {
        this.updateMemberMove(this.selectedSlotIndex, mIdx, e.target.value);
      });

      const metaRow = document.createElement('div');
      metaRow.className = 'move-meta-row';

      if (details) {
        const typePill = document.createElement('span');
        typePill.className = `type-pill type-${details.type.toLowerCase()}`;
        typePill.textContent = details.type;

        const statsText = document.createElement('span');
        const pwrText = details.power ? `${details.power} PWR` : 'STATUS';
        statsText.textContent = `${pwrText} • ${details.category}`;

        metaRow.appendChild(typePill);
        metaRow.appendChild(statsText);

        if (details.power && member.types.includes(details.type)) {
          const stab = document.createElement('span');
          stab.className = 'stab-badge';
          stab.textContent = 'STAB';
          metaRow.appendChild(stab);
        }
      }

      box.appendChild(label);
      box.appendChild(select);
      box.appendChild(metaRow);
      this.domMoveSlotsGrid.appendChild(box);
    }
  }

  updateSelectedMemberRole(role) {
    if (this.selectedSlotIndex === null || !this.team[this.selectedSlotIndex]) return;
    this.team[this.selectedSlotIndex].role = role;
    this.saveTeamToStorage();
    this.renderTeamLab();
    this.showToast(`Updated ${this.team[this.selectedSlotIndex].name}'s role to ${role}.`, '🛡️');
  }

  async updateMemberMove(slotIdx, moveIdx, newSlug) {
    if (!this.team[slotIdx]) return;
    this.team[slotIdx].moves[moveIdx] = newSlug;
    this.saveTeamToStorage();
    this.audio.playBeep();
    await this.renderMovesetEditor();
    await this.renderCoverageMatrix();
  }

  async autoPickSelectedMoves() {
    if (this.selectedSlotIndex === null || !this.team[this.selectedSlotIndex]) return;
    const member = this.team[this.selectedSlotIndex];
    const sig = window.PokeData.SIGNATURE_MOVESETS[member.name.toLowerCase()];

    if (sig) {
      member.moves = [...sig];
    } else {
      const pool = member.availableMoves;
      member.moves = [
        pool[0] || 'quick-attack',
        pool[1] || 'hyper-voice',
        pool[2] || 'shadow-ball',
        pool[3] || 'earthquake'
      ];
    }

    this.saveTeamToStorage();
    this.audio.playHeal();
    await this.renderMovesetEditor();
    await this.renderCoverageMatrix();
    this.showToast(`Auto-picked competitive moveset for ${member.name}!`, '⚡');
  }

  getDefensiveMultiplier(member, atkType) {
    const chart = window.PokeData.DEFENSE_CHART;
    let mult = 1;
    member.types.forEach((defType) => {
      const table = chart[defType.toLowerCase()];
      if (table && table[atkType] !== undefined) {
        mult *= table[atkType];
      }
    });
    return mult;
  }

  async getTeamOffenseCoverage() {
    const coveredTypes = new Map();
    window.PokeData.ALL_TYPES.forEach(t => coveredTypes.set(t, []));

    for (const member of this.team) {
      const details = await Promise.all(
        (member.moves || []).map(slug => this.api.fetchMoveDetails(slug))
      );
      details.forEach((move) => {
        if (!move || !move.power) return;
        const hits = window.PokeData.OFFENSE_CHART[move.type] || [];
        hits.forEach((defType) => {
          const list = coveredTypes.get(defType);
          if (list && !list.includes(member.name)) {
            list.push(member.name);
          }
        });
      });
    }
    return coveredTypes;
  }

  async updateTeamAnalytics() {
    if (this.team.length === 0) {
      this.domTeamAvgBst.textContent = 'Avg BST: 0';
      this.domTeamSynergyGrade.textContent = 'Grade: --';
      this.domSynergyNote.textContent = 'Add Pokémon to your squad to analyze 18-type defensive weaknesses and offensive move coverage.';
      this.domWeaknessPillsRow.innerHTML = '';
      this.radar.render(null);
      await this.renderCoverageMatrix();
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

    const allTypes = window.PokeData.ALL_TYPES;
    const riskCounts = {};
    const resistCounts = {};

    allTypes.forEach((atkType) => {
      riskCounts[atkType] = 0;
      resistCounts[atkType] = 0;
      this.team.forEach((member) => {
        const mult = this.getDefensiveMultiplier(member, atkType);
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
      ? `Scanned ${this.team.length} squad member(s). Review the 18×6 Heatmap Matrix below for detailed matchups:`
      : `Scanned ${this.team.length} squad member(s). Zero major overlapping type weaknesses detected!`;

    await this.renderCoverageMatrix();
  }

  formatMultiplierCell(mult) {
    if (mult === 4) return { label: '4×', cls: 'mult-4' };
    if (mult === 2) return { label: '2×', cls: 'mult-2' };
    if (mult === 0.5) return { label: '½×', cls: 'mult-half' };
    if (mult === 0.25) return { label: '¼×', cls: 'mult-quarter' };
    if (mult === 0) return { label: '0×', cls: 'mult-0' };
    return { label: '·', cls: 'mult-1' };
  }

  async renderCoverageMatrix() {
    if (!this.domCoverageTable) return;
    this.domCoverageTable.innerHTML = '';

    if (this.team.length === 0) {
      const emptyRow = document.createElement('tr');
      const cell = document.createElement('td');
      cell.textContent = 'Add at least 1 Pokémon to your squad to generate the 18-type defensive heatmap and offensive move coverage table.';
      emptyRow.appendChild(cell);
      const tbody = document.createElement('tbody');
      tbody.appendChild(emptyRow);
      this.domCoverageTable.appendChild(tbody);
      return;
    }

    const offenseMap = await this.getTeamOffenseCoverage();

    const thead = document.createElement('thead');
    const headRow = document.createElement('tr');

    const thType = document.createElement('th');
    thType.scope = 'col';
    thType.className = 'coverage-type-cell';
    thType.textContent = 'Attacking Type';
    headRow.appendChild(thType);

    this.team.forEach((member) => {
      const th = document.createElement('th');
      th.scope = 'col';
      const wrap = document.createElement('div');
      wrap.className = 'matrix-member-head';

      const img = document.createElement('img');
      img.className = 'matrix-mini-sprite';
      img.src = member.sprite;
      img.alt = member.name;

      const label = document.createElement('span');
      label.textContent = member.name;

      wrap.appendChild(img);
      wrap.appendChild(label);
      th.appendChild(wrap);
      headRow.appendChild(th);
    });

    ['Weak', 'Resist', '2× Move Hit'].forEach((heading) => {
      const th = document.createElement('th');
      th.scope = 'col';
      th.textContent = heading;
      headRow.appendChild(th);
    });

    thead.appendChild(headRow);
    this.domCoverageTable.appendChild(thead);

    const tbody = document.createElement('tbody');

    window.PokeData.ALL_TYPES.forEach((atkType) => {
      const mults = this.team.map(m => this.getDefensiveMultiplier(m, atkType));
      const weakCount = mults.filter(m => m >= 2).length;
      const resistCount = mults.filter(m => m <= 0.5).length;
      const offenseDealers = offenseMap.get(atkType) || [];

      if (this.matrixFilter === 'risks' && weakCount === 0) return;
      if (this.matrixFilter === 'gaps' && offenseDealers.length > 0) return;

      const tr = document.createElement('tr');
      if (this.selectedMatrixType === atkType) {
        tr.classList.add('selected-type-row');
      }

      const typeTh = document.createElement('th');
      typeTh.scope = 'row';
      typeTh.className = 'coverage-type-cell';
      const pill = document.createElement('span');
      pill.className = `type-pill type-${atkType}`;
      pill.textContent = atkType;
      typeTh.appendChild(pill);
      tr.appendChild(typeTh);

      mults.forEach((m) => {
        const td = document.createElement('td');
        const info = this.formatMultiplierCell(m);
        td.className = `mult-cell ${info.cls}`;
        td.textContent = info.label;
        tr.appendChild(td);
      });

      const tdWeak = document.createElement('td');
      tdWeak.textContent = weakCount > 0 ? String(weakCount) : '0';
      if (weakCount >= 2) tdWeak.className = 'mult-2';
      tr.appendChild(tdWeak);

      const tdResist = document.createElement('td');
      tdResist.textContent = resistCount > 0 ? String(resistCount) : '0';
      if (resistCount >= 2) tdResist.className = 'mult-half';
      tr.appendChild(tdResist);

      const tdOff = document.createElement('td');
      if (offenseDealers.length > 0) {
        tdOff.className = 'offense-yes';
        tdOff.textContent = `✓ (${offenseDealers.length})`;
      } else {
        tdOff.className = 'offense-no';
        tdOff.textContent = 'Gap';
      }
      tr.appendChild(tdOff);

      tr.addEventListener('click', () => {
        this.selectedMatrixType = atkType;
        this.audio.playBeep();
        const offenseMsg = offenseDealers.length > 0
          ? `Super-effective moves carried by: ${offenseDealers.join(', ')}.`
          : `No squad member currently carries a super-effective move against ${atkType.toUpperCase()}.`;
        this.domMatrixInsightBar.textContent = `${atkType.toUpperCase()} Analysis — ${weakCount} member(s) weak, ${resistCount} resistant/immune. ${offenseMsg}`;
        this.renderCoverageMatrix();
      });

      tbody.appendChild(tr);
    });

    if (tbody.children.length === 0) {
      const emptyRow = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = this.team.length + 4;
      td.textContent = 'Great news! No rows match that warning filter for your current squad.';
      emptyRow.appendChild(td);
      tbody.appendChild(emptyRow);
    }

    this.domCoverageTable.appendChild(tbody);
  }

  loadBadgesFromStorage() {
    try {
      const saved = localStorage.getItem(this.BADGES_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  saveBadgesToStorage() {
    try {
      localStorage.setItem(this.BADGES_KEY, JSON.stringify(this.earnedBadges));
    } catch (err) {
      console.warn('Could not save badges:', err);
    }
  }

  renderGymLeaders() {
    if (this.domArenaBadgesEarned) {
      this.domArenaBadgesEarned.textContent = `Badges: ${this.earnedBadges.length}/${window.PokeData.GYM_LEADERS.length}`;
    }

    this.domGymLeadersGrid.innerHTML = '';
    window.PokeData.GYM_LEADERS.forEach((leader) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'leader-card';
      if (this.selectedLeaderId === leader.id) {
        btn.classList.add('selected');
      }
      btn.setAttribute('data-leader', leader.id);

      const topRow = document.createElement('div');
      topRow.className = 'leader-top-row';

      const name = document.createElement('div');
      name.className = 'leader-name';
      name.textContent = leader.name;
      topRow.appendChild(name);

      if (this.earnedBadges.includes(leader.id)) {
        const cleared = document.createElement('span');
        cleared.className = 'leader-cleared-pill';
        cleared.textContent = '🏅 DEFEATED';
        topRow.appendChild(cleared);
      }

      const badge = document.createElement('div');
      badge.className = 'leader-badge';
      badge.textContent = leader.badge;

      const roster = document.createElement('div');
      roster.className = 'leader-roster';
      roster.textContent = `Lineup: ${leader.roster.join(', ')}`;

      btn.appendChild(topRow);
      btn.appendChild(badge);
      btn.appendChild(roster);

      btn.addEventListener('click', () => {
        this.selectedLeaderId = leader.id;
        this.audio.playZap();
        document.querySelectorAll('.leader-card').forEach((el) => {
          el.classList.toggle('selected', el.getAttribute('data-leader') === leader.id);
        });
        this.domBtnStartBattle.disabled = false;
        const squadStatus = this.team.length > 0
          ? `Your active ${this.team.length}-Pokémon squad is ready.`
          : 'No custom squad yet — clicking Start Battle will auto-load the balanced 6-Pokémon starter squad!';
        this.domArenaScoutText.textContent = `${leader.name} Scouting Report: ${leader.note} (${squadStatus})`;
      });

      this.domGymLeadersGrid.appendChild(btn);
    });
  }

  calcLevel50MaxHp(baseHp) {
    return Math.floor(((2 * baseHp + 31) * 50) / 100) + 60;
  }

  calcLevel50Stat(baseStat) {
    return Math.floor(((2 * baseStat + 31) * 50) / 100) + 5;
  }

  async createBattleFighter(member) {
    const moveSlugs = Array.isArray(member.moves) && member.moves.length > 0
      ? member.moves
      : ['quick-attack', 'hyper-voice', 'shadow-ball', 'earthquake'];
    const moves = await Promise.all(moveSlugs.map(slug => this.api.fetchMoveDetails(slug)));
    const maxHp = this.calcLevel50MaxHp(member.stats.hp || 60);

    return {
      name: member.name,
      types: member.types || ['normal'],
      sprite: member.sprite,
      maxHp,
      hp: maxHp,
      atkMod: 1.0,
      stats: {
        attack: this.calcLevel50Stat(member.stats.attack || 60),
        defense: this.calcLevel50Stat(member.stats.defense || 60),
        spAtk: this.calcLevel50Stat(member.stats.spAtk || 60),
        spDef: this.calcLevel50Stat(member.stats.spDef || 60),
        speed: this.calcLevel50Stat(member.stats.speed || 60)
      },
      moves: moves.filter(Boolean)
    };
  }

  async startBattle() {
    if (!this.selectedLeaderId) {
      this.selectedLeaderId = window.PokeData.GYM_LEADERS[0].id;
    }

    const leader = window.PokeData.GYM_LEADERS.find(l => l.id === this.selectedLeaderId);
    if (!leader) return;

    if (this.team.length === 0) {
      this.autofillSampleTeam();
    }

    const playerParty = await Promise.all(this.team.map(m => this.createBattleFighter(m)));
    const oppParty = await Promise.all(leader.squad.map(m => this.createBattleFighter(m)));

    this.battle = {
      leader,
      playerParty,
      oppParty,
      playerIdx: 0,
      oppIdx: 0,
      turn: 1,
      potionsLeft: 2,
      isBusy: false,
      isOver: false
    };

    this.domBattleMatchupLabel.textContent = `CHALLENGER VS ${leader.name.toUpperCase()}`;
    this.domBattleResultBanner.classList.add('hidden');
    this.domBattleCommandDeck.classList.remove('hidden');
    this.domBtnResetBattle.classList.remove('hidden');
    this.domBattleStageContainer.classList.remove('hidden');
    this.domCombatLogList.innerHTML = '';

    this.audio.playFanfare();
    this.appendBattleLog(`${leader.name} accepts your challenge! Sent out ${oppParty[0].name}!`, 'log-system');
    this.appendBattleLog(`Go, ${playerParty[0].name}!`, 'log-system');
    this.renderBattleState();
  }

  resetBattleUI() {
    this.battle = null;
    this.domBattleStageContainer.classList.add('hidden');
    this.domBtnResetBattle.classList.add('hidden');
  }

  getActivePlayerFighter() {
    return this.battle.playerParty[this.battle.playerIdx];
  }

  getActiveOppFighter() {
    return this.battle.oppParty[this.battle.oppIdx];
  }

  renderTypePillsInto(container, types) {
    container.innerHTML = '';
    types.forEach((t) => {
      const pill = document.createElement('span');
      pill.className = `type-pill type-${t.toLowerCase()}`;
      pill.textContent = t;
      container.appendChild(pill);
    });
  }

  renderHpBar(barEl, textEl, fighter) {
    const pct = Math.max(0, Math.round((fighter.hp / fighter.maxHp) * 100));
    barEl.style.width = `${pct}%`;
    barEl.classList.remove('hp-warn', 'hp-low');
    if (pct <= 25) barEl.classList.add('hp-low');
    else if (pct <= 55) barEl.classList.add('hp-warn');
    textEl.textContent = `${fighter.hp} / ${fighter.maxHp} HP`;
  }

  renderPartyPips(container, party) {
    container.innerHTML = '';
    party.forEach((member) => {
      const pip = document.createElement('span');
      pip.className = 'party-pip';
      if (member.hp <= 0) pip.classList.add('fainted');
      pip.title = `${member.name}: ${member.hp}/${member.maxHp} HP`;
      container.appendChild(pip);
    });
  }

  renderBattleState() {
    if (!this.battle) return;
    const pFighter = this.getActivePlayerFighter();
    const oFighter = this.getActiveOppFighter();

    this.domBattleTurnCounter.textContent = `Turn ${this.battle.turn}`;
    this.domPotionsLeftCount.textContent = String(this.battle.potionsLeft);
    this.domBtnBattleHeal.disabled = this.battle.isBusy || this.battle.isOver || this.battle.potionsLeft <= 0 || pFighter.hp <= 0 || pFighter.hp === pFighter.maxHp;

    this.domOppName.textContent = oFighter.name;
    this.renderTypePillsInto(this.domOppTypes, oFighter.types);
    this.renderHpBar(this.domOppHpBar, this.domOppHpText, oFighter);
    this.renderPartyPips(this.domOppPartyPips, this.battle.oppParty);
    this.domOppSprite.src = oFighter.sprite;
    this.domOppSprite.alt = `${oFighter.name} opponent sprite`;
    this.domOppSprite.classList.toggle('fainted-sprite', oFighter.hp <= 0);

    this.domPlayerName.textContent = pFighter.name;
    this.renderTypePillsInto(this.domPlayerTypes, pFighter.types);
    this.renderHpBar(this.domPlayerHpBar, this.domPlayerHpText, pFighter);
    this.renderPartyPips(this.domPlayerPartyPips, this.battle.playerParty);
    this.domPlayerSprite.src = pFighter.sprite;
    this.domPlayerSprite.alt = `${pFighter.name} active sprite`;
    this.domPlayerSprite.classList.toggle('fainted-sprite', pFighter.hp <= 0);

    this.domBattleMovesGrid.innerHTML = '';
    pFighter.moves.forEach((move) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'battle-move-btn';
      btn.disabled = this.battle.isBusy || this.battle.isOver || pFighter.hp <= 0;

      const top = document.createElement('div');
      top.className = 'battle-move-top';

      const mName = document.createElement('span');
      mName.className = 'battle-move-name';
      mName.textContent = move.name;
      top.appendChild(mName);

      if (move.power) {
        const mult = this.getDefensiveMultiplier(oFighter, move.type);
        if (mult >= 2 || mult < 1) {
          const hint = document.createElement('span');
          hint.className = 'eff-hint';
          if (mult >= 2) {
            hint.classList.add('eff-super');
            hint.textContent = `${mult}× Super`;
          } else if (mult === 0) {
            hint.classList.add('eff-immune');
            hint.textContent = '0× Immune';
          } else {
            hint.classList.add('eff-resist');
            hint.textContent = `${mult}× Resist`;
          }
          top.appendChild(hint);
        }
      }

      const meta = document.createElement('div');
      meta.className = 'move-meta-row';
      const tPill = document.createElement('span');
      tPill.className = `type-pill type-${move.type}`;
      tPill.textContent = move.type;
      const spec = document.createElement('span');
      spec.textContent = move.power ? `${move.power} PWR • ${move.category}` : `STATUS • ${move.category}`;
      meta.appendChild(tPill);
      meta.appendChild(spec);

      btn.appendChild(top);
      btn.appendChild(meta);
      btn.addEventListener('click', () => this.executePlayerMove(move));
      this.domBattleMovesGrid.appendChild(btn);
    });

    this.domBattleSwitchRow.innerHTML = '';
    this.battle.playerParty.forEach((member, idx) => {
      const sBtn = document.createElement('button');
      sBtn.type = 'button';
      sBtn.className = 'switch-btn';
      if (idx === this.battle.playerIdx) sBtn.classList.add('active-fighter');
      sBtn.textContent = member.hp > 0 ? `${member.name} (${member.hp})` : `${member.name} (KO)`;
      sBtn.disabled = this.battle.isBusy || this.battle.isOver || idx === this.battle.playerIdx || member.hp <= 0;
      sBtn.addEventListener('click', () => this.handlePlayerSwitch(idx));
      this.domBattleSwitchRow.appendChild(sBtn);
    });
  }

  computeAttackDamage(attacker, defender, move) {
    if (!move.power || move.category === 'status') {
      return { isStatus: true, damage: 0, mult: 1, isCrit: false };
    }

    const mult = this.getDefensiveMultiplier(defender, move.type);
    if (mult === 0) {
      return { isStatus: false, damage: 0, mult: 0, isCrit: false };
    }

    const isPhysical = move.category === 'physical';
    const atkStat = (isPhysical ? attacker.stats.attack : attacker.stats.spAtk) * attacker.atkMod;
    const defStat = isPhysical ? defender.stats.defense : defender.stats.spDef;
    const stab = attacker.types.includes(move.type) ? 1.5 : 1.0;
    const isCrit = Math.random() < 0.0625;
    const critMult = isCrit ? 1.5 : 1.0;
    const rng = 0.85 + Math.random() * 0.15;

    const base = (((2 * 50) / 5 + 2) * move.power * (atkStat / defStat)) / 50 + 2;
    const damage = Math.max(1, Math.floor(base * stab * mult * critMult * rng));
    return { isStatus: false, damage, mult, isCrit };
  }

  triggerHitAnimation(spriteEl) {
    spriteEl.classList.remove('hit-shake');
    void spriteEl.offsetWidth;
    spriteEl.classList.add('hit-shake');
  }

  performStrike(attacker, defender, move, isPlayerAttack) {
    const targetSprite = isPlayerAttack ? this.domOppSprite : this.domPlayerSprite;
    const result = this.computeAttackDamage(attacker, defender, move);

    if (result.isStatus) {
      if (move.slug === 'roost') {
        const healAmt = Math.max(1, Math.round(attacker.maxHp * 0.35));
        attacker.hp = Math.min(attacker.maxHp, attacker.hp + healAmt);
        this.audio.playHeal();
        this.appendBattleLog(`${attacker.name} used ${move.name} and restored ${healAmt} HP!`, isPlayerAttack ? 'log-super' : 'log-enemy');
      } else {
        attacker.atkMod = Math.min(2.0, attacker.atkMod + 0.25);
        this.audio.playHeal();
        this.appendBattleLog(`${attacker.name} used ${move.name}! Offensive power rose!`, isPlayerAttack ? 'log-super' : 'log-enemy');
      }
      return;
    }

    if (result.mult === 0) {
      this.audio.playBeep();
      this.appendBattleLog(`${attacker.name} used ${move.name}, but it had no effect on ${defender.name}!`, 'log-system');
      return;
    }

    if (move.category === 'physical') this.audio.playTackle();
    else this.audio.playZap();

    defender.hp = Math.max(0, defender.hp - result.damage);
    this.triggerHitAnimation(targetSprite);

    let suffix = '';
    if (result.mult >= 2) suffix += " It's super effective!";
    else if (result.mult < 1) suffix += " It's not very effective...";
    if (result.isCrit) suffix += ' A critical hit!';

    const logCls = result.mult >= 2 && isPlayerAttack ? 'log-super' : isPlayerAttack ? '' : 'log-enemy';
    this.appendBattleLog(`${attacker.name} used ${move.name} for ${result.damage} dmg!${suffix}`, logCls);
  }

  chooseAiMove(aiFighter, targetFighter) {
    const damagingMoves = aiFighter.moves.filter(m => m.power && m.power > 0);
    if (damagingMoves.length === 0) return aiFighter.moves[0];

    let bestMove = damagingMoves[0];
    let bestScore = -1;
    damagingMoves.forEach((m) => {
      const mult = this.getDefensiveMultiplier(targetFighter, m.type);
      const stab = aiFighter.types.includes(m.type) ? 1.5 : 1.0;
      const score = m.power * mult * stab * (0.9 + Math.random() * 0.2);
      if (score > bestScore) {
        bestScore = score;
        bestMove = m;
      }
    });
    return bestMove;
  }

  waitMs(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async executePlayerMove(move) {
    if (!this.battle || this.battle.isBusy || this.battle.isOver) return;
    this.battle.isBusy = true;
    this.renderBattleState();

    const pFighter = this.getActivePlayerFighter();
    const oFighter = this.getActiveOppFighter();
    const playerFirst = pFighter.stats.speed >= oFighter.stats.speed;

    if (playerFirst) {
      this.performStrike(pFighter, oFighter, move, true);
      this.renderBattleState();
      if (await this.checkPostStrikeState()) return;

      await this.waitMs(550);
      const aiMove = this.chooseAiMove(oFighter, pFighter);
      this.performStrike(oFighter, pFighter, aiMove, false);
      this.renderBattleState();
      if (await this.checkPostStrikeState()) return;
    } else {
      const aiMove = this.chooseAiMove(oFighter, pFighter);
      this.performStrike(oFighter, pFighter, aiMove, false);
      this.renderBattleState();
      if (await this.checkPostStrikeState()) return;

      await this.waitMs(550);
      this.performStrike(pFighter, oFighter, move, true);
      this.renderBattleState();
      if (await this.checkPostStrikeState()) return;
    }

    this.battle.turn += 1;
    this.battle.isBusy = false;
    this.renderBattleState();
  }

  async handleBattleHeal() {
    if (!this.battle || this.battle.isBusy || this.battle.isOver || this.battle.potionsLeft <= 0) return;
    const pFighter = this.getActivePlayerFighter();
    if (pFighter.hp <= 0 || pFighter.hp === pFighter.maxHp) return;

    this.battle.isBusy = true;
    this.battle.potionsLeft -= 1;
    const healAmt = Math.max(1, Math.round(pFighter.maxHp * 0.45));
    pFighter.hp = Math.min(pFighter.maxHp, pFighter.hp + healAmt);
    this.audio.playHeal();
    this.appendBattleLog(`Used Hyper Potion! ${pFighter.name} recovered ${healAmt} HP.`, 'log-super');
    this.renderBattleState();

    await this.waitMs(550);
    const oFighter = this.getActiveOppFighter();
    if (oFighter.hp > 0) {
      const aiMove = this.chooseAiMove(oFighter, pFighter);
      this.performStrike(oFighter, pFighter, aiMove, false);
      this.renderBattleState();
      if (await this.checkPostStrikeState()) return;
    }

    this.battle.turn += 1;
    this.battle.isBusy = false;
    this.renderBattleState();
  }

  async handlePlayerSwitch(newIdx) {
    if (!this.battle || this.battle.isBusy || this.battle.isOver) return;
    const target = this.battle.playerParty[newIdx];
    if (!target || target.hp <= 0) return;

    const wasForcedSwitch = this.getActivePlayerFighter().hp <= 0;
    this.battle.isBusy = true;
    this.battle.playerIdx = newIdx;
    this.audio.playBeep();
    this.appendBattleLog(`Switched in ${target.name}!`, 'log-system');
    this.renderBattleState();

    if (!wasForcedSwitch) {
      await this.waitMs(550);
      const oFighter = this.getActiveOppFighter();
      if (oFighter.hp > 0) {
        const aiMove = this.chooseAiMove(oFighter, target);
        this.performStrike(oFighter, target, aiMove, false);
        this.renderBattleState();
        if (await this.checkPostStrikeState()) return;
      }
      this.battle.turn += 1;
    }

    this.battle.isBusy = false;
    this.renderBattleState();
  }

  async checkPostStrikeState() {
    const pFighter = this.getActivePlayerFighter();
    const oFighter = this.getActiveOppFighter();

    if (oFighter.hp <= 0) {
      this.appendBattleLog(`${oFighter.name} fainted!`, 'log-super');
      const nextOppIdx = this.battle.oppParty.findIndex(f => f.hp > 0);
      if (nextOppIdx === -1) {
        this.endBattle(true);
        return true;
      }
      await this.waitMs(500);
      this.battle.oppIdx = nextOppIdx;
      const nextOpp = this.getActiveOppFighter();
      this.appendBattleLog(`${this.battle.leader.name} sent out ${nextOpp.name}!`, 'log-system');
      this.battle.turn += 1;
      this.battle.isBusy = false;
      this.renderBattleState();
      return true;
    }

    if (pFighter.hp <= 0) {
      this.appendBattleLog(`${pFighter.name} fainted!`, 'log-enemy');
      const nextAlive = this.battle.playerParty.findIndex(f => f.hp > 0);
      if (nextAlive === -1) {
        this.endBattle(false);
        return true;
      }
      this.appendBattleLog('Choose your next squad member from the Switch bar below!', 'log-system');
      this.battle.isBusy = false;
      this.renderBattleState();
      return true;
    }

    return false;
  }

  endBattle(playerWon) {
    this.battle.isOver = true;
    this.battle.isBusy = false;
    this.domBattleCommandDeck.classList.add('hidden');
    this.domBattleResultBanner.classList.remove('hidden');

    if (playerWon) {
      this.audio.playFanfare();
      if (!this.earnedBadges.includes(this.battle.leader.id)) {
        this.earnedBadges.push(this.battle.leader.id);
        this.saveBadgesToStorage();
        this.renderGymLeaders();
      }
      this.domBattleResultTitle.textContent = `🏆 Victory vs ${this.battle.leader.name}!`;
      this.domBattleResultDesc.textContent = `You conquered ${this.battle.leader.badge} in ${this.battle.turn} turns!`;
      this.appendBattleLog(`VICTORY! Earned ${this.battle.leader.badge}!`, 'log-super');
    } else {
      this.audio.playTackle();
      this.domBattleResultTitle.textContent = `Defeated by ${this.battle.leader.name}`;
      this.domBattleResultDesc.textContent = 'Check your type weaknesses in Team Lab, adjust movesets, and challenge again!';
      this.appendBattleLog('All squad members fainted. Regroup in Team Lab!', 'log-enemy');
    }

    this.renderBattleState();
  }

  appendBattleLog(message, styleClass = '') {
    const li = document.createElement('li');
    li.className = `log-entry ${styleClass}`.trim();
    li.textContent = message;
    this.domCombatLogList.appendChild(li);
    this.domCombatLogList.scrollTop = this.domCombatLogList.scrollHeight;

    if (this.announceBattleTurns) {
      this.voice.speak(message);
    }
  }

  exportShowdownText() {
    if (this.team.length === 0) return '';
    return this.team
      .map((member) => {
        const moveLines = (member.moves || [])
          .map(slug => `- ${this.api.formatMoveName(slug)}`)
          .join('\n');
        return `${member.name}\nAbility: Competitive (${member.role || 'Balanced'})\nLevel: 50\n${moveLines}`;
      })
      .join('\n\n');
  }

  getSampleShowdownText() {
    return [
      'Garchomp @ Rocky Helmet',
      '- Earthquake',
      '- Dragon Claw',
      '- Crunch',
      '- Flamethrower',
      '',
      'Gengar @ Focus Sash',
      '- Shadow Ball',
      '- Sludge Bomb',
      '- Focus Blast',
      '- Dark Pulse',
      '',
      'Lucario @ Life Orb',
      '- Aura Sphere',
      '- Flash Cannon',
      '- Dragon Pulse',
      '- Quick Attack'
    ].join('\n');
  }

  parseShowdownText(rawText) {
    const blocks = String(rawText || '')
      .trim()
      .split(/\n\s*\n+/)
      .filter(Boolean)
      .slice(0, 6);

    return blocks
      .map((block) => {
        const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
        if (lines.length === 0) return null;

        let header = lines[0].split('@')[0].trim();
        header = header.replace(/\([MF]\)\s*$/i, '').trim();
        const parenMatch = header.match(/\(([^)]+)\)\s*$/);
        const speciesName = (parenMatch ? parenMatch[1] : header).trim();

        const moves = lines
          .filter(line => line.startsWith('-'))
          .map(line => line.replace(/^-\s*/, '').trim().toLowerCase().replace(/\s+/g, '-'))
          .slice(0, 4);

        return { speciesName, moves };
      })
      .filter(entry => entry && entry.speciesName);
  }

  openShowdownModal() {
    this.domShowdownTextarea.value = this.exportShowdownText() || '';
    if (typeof this.domShowdownModal.showModal === 'function') {
      this.domShowdownModal.showModal();
    }
  }

  async copyShowdownText() {
    const text = this.domShowdownTextarea.value.trim() || this.exportShowdownText();
    if (!text) {
      this.showToast('Your squad is empty — add Pokémon or load an example first.', '⚠️');
      return;
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        this.showToast('Copied Showdown team text to clipboard!', '📋');
      }
    } catch {
      this.showToast('Clipboard permission unavailable.', '⚠️');
    }
  }

  async importShowdownTeam() {
    const raw = this.domShowdownTextarea.value.trim();
    if (!raw) {
      this.showToast('Paste a Showdown team or click "Load Pro Example" first.', '⚠️');
      return;
    }

    const parsed = this.parseShowdownText(raw);
    if (parsed.length === 0) {
      this.showToast('Could not detect any Pokémon entries in that text.', '⚠️');
      return;
    }

    this.domBtnImportShowdown.disabled = true;
    this.domBtnImportShowdown.textContent = 'Importing...';
    const importedTeam = [];

    for (let i = 0; i < parsed.length; i++) {
      const entry = parsed[i];
      try {
        const poke = await this.api.fetchPokemon(entry.speciesName);
        const hydrated = this.hydrateMemberDefaults({
          uid: `${poke.id}-import-${Date.now()}-${i}`,
          id: poke.id,
          name: poke.name,
          types: poke.types,
          sprite: poke.sprite,
          stats: poke.stats,
          availableMoves: poke.availableMoves,
          moves: entry.moves.length === 4 ? entry.moves : undefined
        });
        importedTeam.push(hydrated);
      } catch (err) {
        console.warn(`Skipped unknown import "${entry.speciesName}":`, err.message);
      }
    }

    this.domBtnImportShowdown.disabled = false;
    this.domBtnImportShowdown.textContent = '📥 Import Squad';

    if (importedTeam.length > 0) {
      this.team = importedTeam;
      this.selectedSlotIndex = 0;
      this.saveTeamToStorage();
      this.renderTeamLab();
      this.audio.playFanfare();
      this.domShowdownModal.close();
      this.showToast(`Imported ${importedTeam.length} Pokémon into Team Lab!`, '📥');
    } else {
      this.showToast('None of those Pokémon names were recognized by PokéAPI.', '⚠️');
    }
  }

  async copyTrainerPass() {
    const names = this.team.length > 0 ? this.team.map(m => m.name).join(', ') : 'No Pokémon staged';
    const grade = this.domTeamSynergyGrade?.textContent || 'Grade: --';
    const avgBst = this.domTeamAvgBst?.textContent || 'Avg BST: 0';
    const badgeCount = `${this.earnedBadges.length}/${window.PokeData.GYM_LEADERS.length}`;
    const pass = `🏆 PokéArchitect Trainer Pass\nSquad (${this.team.length}/6): ${names}\n${grade} | ${avgBst}\nGym Badges Earned: ${badgeCount}`;

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(pass);
        this.audio.playBeep();
        this.showToast('Copied Trainer Pass summary to clipboard!', '🪪');
      }
    } catch {
      this.showToast('Clipboard permission unavailable.', '⚠️');
    }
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
