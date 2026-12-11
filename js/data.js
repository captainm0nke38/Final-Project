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
      note: 'High-speed Electric sweepers. Ground-type coverage neutralizes his entire lineup.'
    },
    {
      id: 'sabrina',
      name: 'Sabrina',
      badge: '🔮 Marsh Badge • Saffron Gym',
      specialty: 'psychic',
      roster: ['Alakazam', 'Espeon', 'Mr. Mime'],
      note: 'Blistering Special Attack pressure. Dark, Ghost, or Bug attackers hit hard.'
    },
    {
      id: 'cynthia',
      name: 'Champion Cynthia',
      badge: '🏆 Sinnoh League • Elite Summit',
      specialty: 'dragon',
      roster: ['Spiritomb', 'Lucario', 'Garchomp'],
      note: 'Balanced championship squad with minimal weaknesses. Requires Ice and Fairy coverage.'
    }
  ]
};
