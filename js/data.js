'use strict';

window.PokeData = {
  ALL_TYPES: [
    'normal', 'fire', 'water', 'electric', 'grass', 'ice',
    'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug',
    'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy'
  ],

  DEFENSE_CHART: {
    normal:   { fighting: 2, ghost: 0 },
    fire:     { water: 2, ground: 2, rock: 2, fire: 0.5, grass: 0.5, ice: 0.5, bug: 0.5, steel: 0.5, fairy: 0.5 },
    water:    { electric: 2, grass: 2, fire: 0.5, water: 0.5, ice: 0.5, steel: 0.5 },
    electric: { ground: 2, electric: 0.5, flying: 0.5, steel: 0.5 },
    grass:    { fire: 2, ice: 2, poison: 2, flying: 2, bug: 2, water: 0.5, electric: 0.5, grass: 0.5, ground: 0.5 },
    ice:      { fire: 2, fighting: 2, rock: 2, steel: 2, ice: 0.5 },
    fighting: { flying: 2, psychic: 2, fairy: 2, bug: 0.5, rock: 0.5, dark: 0.5 },
    poison:   { ground: 2, psychic: 2, grass: 0.5, fighting: 0.5, poison: 0.5, bug: 0.5, fairy: 0.5 },
    ground:   { water: 2, grass: 2, ice: 2, poison: 0.5, rock: 0.5, electric: 0 },
    flying:   { electric: 2, ice: 2, rock: 2, grass: 0.5, fighting: 0.5, bug: 0.5, ground: 0 },
    psychic:  { bug: 2, ghost: 2, dark: 2, fighting: 0.5, psychic: 0.5 },
    bug:      { fire: 2, flying: 2, rock: 2, grass: 0.5, fighting: 0.5, ground: 0.5 },
    rock:     { water: 2, grass: 2, fighting: 2, ground: 2, steel: 2, normal: 0.5, fire: 0.5, poison: 0.5, flying: 0.5 },
    ghost:    { ghost: 2, dark: 2, poison: 0.5, bug: 0.5, normal: 0, fighting: 0 },
    dragon:   { ice: 2, dragon: 2, fairy: 2, fire: 0.5, water: 0.5, electric: 0.5, grass: 0.5 },
    dark:     { fighting: 2, bug: 2, fairy: 2, ghost: 0.5, dark: 0.5, psychic: 0 },
    steel:    { fire: 2, fighting: 2, ground: 2, normal: 0.5, grass: 0.5, ice: 0.5, flying: 0.5, psychic: 0.5, bug: 0.5, rock: 0.5, dragon: 0.5, steel: 0.5, fairy: 0.5, poison: 0 },
    fairy:    { poison: 2, steel: 2, fighting: 0.5, bug: 0.5, dark: 0.5, dragon: 0 }
  },

  OFFENSE_CHART: {
    normal:   [],
    fire:     ['grass', 'ice', 'bug', 'steel'],
    water:    ['fire', 'ground', 'rock'],
    electric: ['water', 'flying'],
    grass:    ['water', 'ground', 'rock'],
    ice:      ['grass', 'ground', 'flying', 'dragon'],
    fighting: ['normal', 'ice', 'rock', 'dark', 'steel'],
    poison:   ['grass', 'fairy'],
    ground:   ['fire', 'electric', 'poison', 'rock', 'steel'],
    flying:   ['grass', 'fighting', 'bug'],
    psychic:  ['fighting', 'poison'],
    bug:      ['grass', 'psychic', 'dark'],
    rock:     ['fire', 'ice', 'flying', 'bug'],
    ghost:    ['psychic', 'ghost'],
    dragon:   ['dragon'],
    dark:     ['psychic', 'ghost'],
    steel:    ['ice', 'rock', 'fairy'],
    fairy:    ['fighting', 'dragon', 'dark']
  },

  ROLES: ['Balanced', 'Physical Sweeper', 'Special Sweeper', 'Tank / Wall', 'Lead Support'],

  OFFLINE_MOVES: {
    'thunderbolt':   { slug: 'thunderbolt', name: 'Thunderbolt', type: 'electric', power: 90, accuracy: 100, category: 'special' },
    'quick-attack':  { slug: 'quick-attack', name: 'Quick Attack', type: 'normal', power: 40, accuracy: 100, category: 'physical' },
    'iron-tail':     { slug: 'iron-tail', name: 'Iron Tail', type: 'steel', power: 100, accuracy: 75, category: 'physical' },
    'thunder-wave':  { slug: 'thunder-wave', name: 'Thunder Wave', type: 'electric', power: null, accuracy: 90, category: 'status' },
    'flamethrower':  { slug: 'flamethrower', name: 'Flamethrower', type: 'fire', power: 90, accuracy: 100, category: 'special' },
    'air-slash':     { slug: 'air-slash', name: 'Air Slash', type: 'flying', power: 75, accuracy: 95, category: 'special' },
    'dragon-claw':   { slug: 'dragon-claw', name: 'Dragon Claw', type: 'dragon', power: 80, accuracy: 100, category: 'physical' },
    'roost':         { slug: 'roost', name: 'Roost', type: 'flying', power: null, accuracy: null, category: 'status' },
    'hydro-pump':    { slug: 'hydro-pump', name: 'Hydro Pump', type: 'water', power: 110, accuracy: 80, category: 'special' },
    'surf':          { slug: 'surf', name: 'Surf', type: 'water', power: 90, accuracy: 100, category: 'special' },
    'ice-beam':      { slug: 'ice-beam', name: 'Ice Beam', type: 'ice', power: 90, accuracy: 100, category: 'special' },
    'flash-cannon':  { slug: 'flash-cannon', name: 'Flash Cannon', type: 'steel', power: 80, accuracy: 100, category: 'special' },
    'energy-ball':   { slug: 'energy-ball', name: 'Energy Ball', type: 'grass', power: 90, accuracy: 100, category: 'special' },
    'sludge-bomb':   { slug: 'sludge-bomb', name: 'Sludge Bomb', type: 'poison', power: 90, accuracy: 100, category: 'special' },
    'earthquake':    { slug: 'earthquake', name: 'Earthquake', type: 'ground', power: 100, accuracy: 100, category: 'physical' },
    'shadow-ball':   { slug: 'shadow-ball', name: 'Shadow Ball', type: 'ghost', power: 80, accuracy: 100, category: 'special' },
    'dark-pulse':    { slug: 'dark-pulse', name: 'Dark Pulse', type: 'dark', power: 80, accuracy: 100, category: 'special' },
    'focus-blast':   { slug: 'focus-blast', name: 'Focus Blast', type: 'fighting', power: 120, accuracy: 70, category: 'special' },
    'psychic':       { slug: 'psychic', name: 'Psychic', type: 'psychic', power: 90, accuracy: 100, category: 'special' },
    'aura-sphere':   { slug: 'aura-sphere', name: 'Aura Sphere', type: 'fighting', power: 80, accuracy: null, category: 'special' },
    'calm-mind':     { slug: 'calm-mind', name: 'Calm Mind', type: 'psychic', power: null, accuracy: null, category: 'status' },
    'dragon-pulse':  { slug: 'dragon-pulse', name: 'Dragon Pulse', type: 'dragon', power: 85, accuracy: 100, category: 'special' },
    'hyper-voice':   { slug: 'hyper-voice', name: 'Hyper Voice', type: 'normal', power: 90, accuracy: 100, category: 'special' },
    'tackle':        { slug: 'tackle', name: 'Tackle', type: 'normal', power: 40, accuracy: 100, category: 'physical' },
    'thunder':       { slug: 'thunder', name: 'Thunder', type: 'electric', power: 110, accuracy: 70, category: 'special' },
    'dazzling-gleam':{ slug: 'dazzling-gleam', name: 'Dazzling Gleam', type: 'fairy', power: 80, accuracy: 100, category: 'special' },
    'crunch':        { slug: 'crunch', name: 'Crunch', type: 'dark', power: 80, accuracy: 100, category: 'physical' },
    'close-combat':  { slug: 'close-combat', name: 'Close Combat', type: 'fighting', power: 120, accuracy: 100, category: 'physical' }
  },

  SIGNATURE_MOVESETS: {
    pikachu:   ['thunderbolt', 'quick-attack', 'iron-tail', 'thunder-wave'],
    charizard: ['flamethrower', 'air-slash', 'dragon-claw', 'roost'],
    blastoise: ['surf', 'ice-beam', 'flash-cannon', 'hydro-pump'],
    venusaur:  ['energy-ball', 'sludge-bomb', 'earthquake', 'hyper-voice'],
    gengar:    ['shadow-ball', 'sludge-bomb', 'focus-blast', 'dark-pulse'],
    mewtwo:    ['psychic', 'aura-sphere', 'ice-beam', 'calm-mind'],
    lucario:   ['aura-sphere', 'flash-cannon', 'dragon-pulse', 'quick-attack'],
    eevee:     ['hyper-voice', 'quick-attack', 'shadow-ball', 'tackle']
  },

  OFFLINE_POKEMON: {
    pikachu: {
      id: 25,
      name: 'Pikachu',
      types: ['electric'],
      height: 0.4,
      weight: 6.0,
      baseExp: 112,
      sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png',
      shinySprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/25.png',
      cryUrl: 'https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/25.ogg',
      flavorText: 'When several of these Pokémon gather, their electricity could build and cause lightning storms.',
      stats: { hp: 35, attack: 55, defense: 40, spAtk: 50, spDef: 50, speed: 90 }
    },
    charizard: {
      id: 6,
      name: 'Charizard',
      types: ['fire', 'flying'],
      height: 1.7,
      weight: 90.5,
      baseExp: 267,
      sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/6.png',
      shinySprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/6.png',
      cryUrl: 'https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/6.ogg',
      flavorText: 'It spits fire that is hot enough to melt boulders. It may cause forest fires by blowing flames.',
      stats: { hp: 78, attack: 84, defense: 78, spAtk: 109, spDef: 85, speed: 100 }
    },
    blastoise: {
      id: 9,
      name: 'Blastoise',
      types: ['water'],
      height: 1.6,
      weight: 85.5,
      baseExp: 265,
      sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/9.png',
      shinySprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/9.png',
      cryUrl: 'https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/9.ogg',
      flavorText: 'It crushes its foe under its heavy body to cause fainting. In a pinch, it will withdraw inside its shell.',
      stats: { hp: 79, attack: 83, defense: 100, spAtk: 85, spDef: 105, speed: 78 }
    },
    venusaur: {
      id: 3,
      name: 'Venusaur',
      types: ['grass', 'poison'],
      height: 2.0,
      weight: 100.0,
      baseExp: 263,
      sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/3.png',
      shinySprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/3.png',
      cryUrl: 'https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/3.ogg',
      flavorText: 'A bewitching aroma wafts from its flower. The fragrance calms engaged battlers.',
      stats: { hp: 80, attack: 82, defense: 83, spAtk: 100, spDef: 100, speed: 80 }
    },
    gengar: {
      id: 94,
      name: 'Gengar',
      types: ['ghost', 'poison'],
      height: 1.5,
      weight: 40.5,
      baseExp: 250,
      sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/94.png',
      shinySprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/94.png',
      cryUrl: 'https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/94.ogg',
      flavorText: 'On the night of a full moon, if shadows move on their own and laugh, it must be Gengar\'s doing.',
      stats: { hp: 60, attack: 65, defense: 60, spAtk: 130, spDef: 75, speed: 110 }
    },
    mewtwo: {
      id: 150,
      name: 'Mewtwo',
      types: ['psychic'],
      height: 2.0,
      weight: 122.0,
      baseExp: 340,
      sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/150.png',
      shinySprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/150.png',
      cryUrl: 'https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/150.ogg',
      flavorText: 'Its DNA is almost the same as Mew\'s. However, its size and disposition are vastly different.',
      stats: { hp: 106, attack: 110, defense: 90, spAtk: 154, spDef: 90, speed: 130 }
    },
    lucario: {
      id: 448,
      name: 'Lucario',
      types: ['fighting', 'steel'],
      height: 1.2,
      weight: 54.0,
      baseExp: 184,
      sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/448.png',
      shinySprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/448.png',
      cryUrl: 'https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/448.ogg',
      flavorText: 'A well-trained one can sense auras to identify and take in the feelings of creatures a mile away.',
      stats: { hp: 70, attack: 110, defense: 70, spAtk: 115, spDef: 70, speed: 90 }
    },
    eevee: {
      id: 133,
      name: 'Eevee',
      types: ['normal'],
      height: 0.3,
      weight: 6.5,
      baseExp: 65,
      sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/133.png',
      shinySprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/133.png',
      cryUrl: 'https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/133.ogg',
      flavorText: 'Its genetic code is irregular. It may mutate if it is exposed to radiation from element stones.',
      stats: { hp: 55, attack: 55, defense: 50, spAtk: 45, spDef: 65, speed: 55 }
    }
  },

  GYM_LEADERS: [
    {
      id: 'surge',
      name: 'Lt. Surge',
      badge: '⚡ Thunder Badge • Vermilion Gym',
      specialty: 'electric',
      roster: ['Raichu', 'Electrode', 'Magneton'],
      note: 'High-speed Electric sweepers. Ground-type coverage neutralizes his entire lineup.',
      squad: [
        {
          id: 26,
          name: 'Raichu',
          types: ['electric'],
          sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/26.png',
          stats: { hp: 60, attack: 90, defense: 55, spAtk: 90, spDef: 80, speed: 110 },
          moves: ['thunderbolt', 'quick-attack', 'iron-tail', 'focus-blast']
        },
        {
          id: 101,
          name: 'Electrode',
          types: ['electric'],
          sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/101.png',
          stats: { hp: 60, attack: 50, defense: 70, spAtk: 80, spDef: 80, speed: 150 },
          moves: ['thunder', 'hyper-voice', 'thunder-wave', 'quick-attack']
        },
        {
          id: 82,
          name: 'Magneton',
          types: ['electric', 'steel'],
          sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/82.png',
          stats: { hp: 50, attack: 60, defense: 95, spAtk: 120, spDef: 70, speed: 70 },
          moves: ['thunderbolt', 'flash-cannon', 'thunder-wave', 'hyper-voice']
        }
      ]
    },
    {
      id: 'sabrina',
      name: 'Sabrina',
      badge: '🔮 Marsh Badge • Saffron Gym',
      specialty: 'psychic',
      roster: ['Mr. Mime', 'Espeon', 'Alakazam'],
      note: 'Blistering Special Attack pressure. Dark, Ghost, or Bug attackers hit hard.',
      squad: [
        {
          id: 122,
          name: 'Mr. Mime',
          types: ['psychic', 'fairy'],
          sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/122.png',
          stats: { hp: 40, attack: 45, defense: 65, spAtk: 100, spDef: 120, speed: 90 },
          moves: ['psychic', 'dazzling-gleam', 'shadow-ball', 'calm-mind']
        },
        {
          id: 196,
          name: 'Espeon',
          types: ['psychic'],
          sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/196.png',
          stats: { hp: 65, attack: 65, defense: 60, spAtk: 130, spDef: 95, speed: 110 },
          moves: ['psychic', 'dazzling-gleam', 'shadow-ball', 'quick-attack']
        },
        {
          id: 65,
          name: 'Alakazam',
          types: ['psychic'],
          sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/65.png',
          stats: { hp: 55, attack: 50, defense: 45, spAtk: 135, spDef: 95, speed: 120 },
          moves: ['psychic', 'focus-blast', 'energy-ball', 'shadow-ball']
        }
      ]
    },
    {
      id: 'cynthia',
      name: 'Champion Cynthia',
      badge: '🏆 Sinnoh League • Elite Summit',
      specialty: 'dragon',
      roster: ['Spiritomb', 'Lucario', 'Garchomp'],
      note: 'Balanced championship squad with minimal weaknesses. Requires Ice and Fairy coverage.',
      squad: [
        {
          id: 442,
          name: 'Spiritomb',
          types: ['ghost', 'dark'],
          sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/442.png',
          stats: { hp: 50, attack: 92, defense: 108, spAtk: 92, spDef: 108, speed: 35 },
          moves: ['shadow-ball', 'dark-pulse', 'psychic', 'calm-mind']
        },
        {
          id: 448,
          name: 'Lucario',
          types: ['fighting', 'steel'],
          sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/448.png',
          stats: { hp: 70, attack: 110, defense: 70, spAtk: 115, spDef: 70, speed: 90 },
          moves: ['aura-sphere', 'flash-cannon', 'close-combat', 'dragon-pulse']
        },
        {
          id: 445,
          name: 'Garchomp',
          types: ['dragon', 'ground'],
          sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/445.png',
          stats: { hp: 108, attack: 130, defense: 95, spAtk: 80, spDef: 85, speed: 102 },
          moves: ['dragon-claw', 'earthquake', 'crunch', 'flamethrower']
        }
      ]
    }
  ]
};
