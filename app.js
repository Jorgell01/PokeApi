async function getPokemon(id) {
  try {
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
    if (!response.ok) throw new Error('Network response was not ok');
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching Pokémon data:', error);
  }
}

// Set para evitar duplicados (guardamos los IDs numéricos)
const loadedPokemon = new Set();
// Contador de cuántos Pokémon se han cargado en total (para "Cargar más")
let currentLoadedCount = 0;

function createCard(pokemon) {
  const container = document.getElementById('pokemon-container') || document.body;
  // Asegurarnos de tener un grid dentro del contenedor
  let grid = container.querySelector('.pokemon-grid');
  if (!grid) {
    grid = document.createElement('div');
    grid.className = 'pokemon-grid';
    container.innerHTML = '';
    container.appendChild(grid);
  }

  const card = document.createElement('div');
  card.className = 'pokemon-card';
  // Aplicar clase según tipo principal (si existe)
  try {
    if (pokemon.types && pokemon.types.length > 0) {
      const type1 = pokemon.types[0].type.name.toLowerCase();
      const type2 = pokemon.types[1]?.type.name.toLowerCase();

      if (type2) {
      // Si tiene dos tipos, combinar colores 
      const color1 = getTypeColor(type1);
      const color2 = getTypeColor(type2);
      card.style.background = `linear-gradient(135deg, ${color1}, ${color2})`;
      card.style.color = "white";
      } else {
        // Solo un tipo
        card.classList.add(`type-${type1}`);
      }
    }
  } catch (err) {
    console.warn('Error al asignar clase de tipo:', err);
  }

  card.innerHTML = `
    <h2 class="pokemon-name">${pokemon.name}</h2>
    <p class="pokemon-id">#${String(pokemon.id).padStart(3, '0')}</p>
    <img class="pokemon-img" src="${pokemon.sprites.front_default || ''}" alt="${pokemon.name}">
    <p class="pokemon-types">Type: ${pokemon.types.map(t => t.type.name).join(', ')}</p>
    <p class="pokemon-dim">Height: ${pokemon.height} | Weight: ${pokemon.weight}</p>
  `;

  // Evitar duplicados por ID
  if (pokemon && typeof pokemon.id === 'number') {
    if (loadedPokemon.has(pokemon.id)) {
      // showMessage está definida más abajo y está hoisted
      showMessage('Ese Pokémon ya está cargado en la cuadrícula.', true);
      return;
    }
  }

  grid.appendChild(card);

  // Registrar el Pokémon añadido
  if (pokemon && typeof pokemon.id === 'number') {
    loadedPokemon.add(pokemon.id);
    // Asegurar que currentLoadedCount refleja el mayor id mostrado
    currentLoadedCount = Math.max(currentLoadedCount, pokemon.id);
  }
}

// Función para obtener color según tipo
function getTypeColor(type) {
  const colors = {
    normal: '#A8A77A',
    fire: '#FF675C',
    water: '#3B9DFE',
    grass: '#63BF5D',
    electric: '#F6D55C',
    ice: '#91D8FF',
    fighting: '#9C2F2F',
    poison: '#9B59B6',
    ground: '#D8A25A',
    flying: '#8A79E6',
    psychic: '#FF5598',
    bug: '#8FB71B',
    rock: '#A58E2E',
    ghost: '#6B4FA0',
    dragon: '#5A2FDA',
    dark: '#5C4B3E',
    steel: '#9EA1B4',
    fairy: '#F6B0D9'
  };
  return colors[type] || '#fff';
}

async function displayPokemons(count) {
  // Limpiar cualquier contenido previo
  const container = document.getElementById('pokemon-container');
  if (container) container.innerHTML = '';
  // También limpiar registro de cargados
  loadedPokemon.clear();
  // Reiniciar contador de cargados para que "Cargar más" empiece desde 1
  currentLoadedCount = 0;

  // Hacer todas las peticiones en serie para evitar sobrecarga simple
  for (let i = 1; i <= count; i++) {
    try {
      const pokemon = await getPokemon(i);
      createCard(pokemon);
      currentLoadedCount = Math.max(currentLoadedCount, i);
    } catch (err) {
      console.warn(`No se pudo cargar el Pokémon ${i}:`, err);
    }
  }
}

// Cargar más Pokémon, por ejemplo cargar 'count' adicionales a partir del siguiente ID
async function loadMore(count = 10) {
  const start = currentLoadedCount + 1;
  for (let i = start; i < start + count; i++) {
    try {
      const pokemon = await getPokemon(i);
      createCard(pokemon);
      currentLoadedCount = Math.max(currentLoadedCount, i);
    } catch (err) {
      console.warn(`No se pudo cargar el Pokémon ${i}:`, err);
    }
  }
}

// Mensajes de búsqueda
function showMessage(msg, isError = false) {
  const el = document.getElementById('search-message');
  if (!el) return;
  el.textContent = msg;
  el.style.color = isError ? 'red' : '';
}

// Busca por ID o por nombre
async function searchPokemon() {
  const input = document.getElementById('searchInput');
  if (!input) return;
  const raw = input.value.trim().toLowerCase();
  if (!raw) {
    showMessage('Introduce un nombre o ID de Pokémon.', true);
    return;
  }

  showMessage('Buscando...');

  try {
    // Si es un número, lo usamos como ID; si no, usamos el nombre
    const maybeId = Number(raw);
    const identifier = (Number.isInteger(maybeId) && maybeId > 0) ? maybeId : raw;

    const pokemon = await getPokemon(identifier);
    createCard(pokemon);
    showMessage('');
  } catch (err) {
    console.error(err);
    showMessage('No se encontró el Pokémon. Comprueba el nombre o ID.', true);
  }
}

// Conectar eventos al DOM
document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('searchBtn');
  const input = document.getElementById('searchInput');
  if (btn) btn.addEventListener('click', searchPokemon);
  if (input) input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') searchPokemon();
  });

  // Cargar más
  const loadMoreBtn = document.getElementById('loadMoreBtn');
  if (loadMoreBtn) loadMoreBtn.addEventListener('click', () => loadMore(10));

  // Muestra los 9 primeros al cargar la página
  // Inicial: cargar 9 (o 10) primeros y actualizar contador
  (async () => {
    await displayPokemons(9);
    // currentLoadedCount se actualiza dentro de displayPokemons
  })();
});

// Botón para limpiar la cuadrícula
document.addEventListener('DOMContentLoaded', () => {
  const clearBtn = document.getElementById('clearBtn');
  if (clearBtn) clearBtn.addEventListener('click', () => {
    const container = document.getElementById('pokemon-container');
    if (container) container.innerHTML = '';
    loadedPokemon.clear();
    // Reiniciar contador para que "Cargar más" empiece desde el principio
    currentLoadedCount = 0;
    // Limpiar mensaje de búsqueda
    showMessage('');
  });
});