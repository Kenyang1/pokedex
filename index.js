'use strict';

const get = (id) => document.getElementById(id);
const form = get('searchForm');
const input = get('pokemonName');
const submit = get('fetchButton');
const device = document.querySelector('.device');
const screen = get('pokemonScreen');
const sprite = get('pokemonSprite');
const feedback = get('searchFeedback');
const details = get('pokemonCard');
const neighbors = [...document.querySelectorAll('[data-neighbor]')];
const statLabels = {
  hp: 'HP', attack: 'Attack', defense: 'Defense', 'special-attack': 'Sp. Attack',
  'special-defense': 'Sp. Defense', speed: 'Speed',
};
let current = null;
let request = null;

function normalize(value) {
  const text = value.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[♀]/g, '-f').replace(/[♂]/g, '-m').replace(/[.’']/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return /^\d+$/.test(text) ? text.replace(/^0+(?=\d)/, '') : text;
}

function displayName(value) {
  return value.replace(/-/g, ' ').replace(/(^|\s)\w/g, (c) => c.toUpperCase());
}

function setStatus(state, message = '') {
  device.dataset.state = state;
  screen.setAttribute('aria-busy', String(state === 'loading'));
  submit.disabled = state === 'loading';
  submit.textContent = state === 'loading' ? 'Searching…' : 'Search';
  feedback.textContent = message;
  neighbors.forEach((button) => {
    button.disabled = state === 'loading' || current === null ||
      (current === 1 && button.dataset.neighbor === '-1');
  });
}

function put(tag, text, className) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== null) el.textContent = text;
  return el;
}

function renderPokemon(data) {
  current = data.id;
  const name = displayName(data.name);
  get('pokemonName1').textContent = name;
  get('pokemonID').textContent = '#' + String(current).padStart(3, '0');
  get('screenHint').textContent = '';
  get('pokemonHeight').textContent = (data.height / 10) + ' m';
  get('pokemonWeight').textContent = (data.weight / 10) + ' kg';
  const art = data.sprites?.other?.['official-artwork']?.front_default || data.sprites?.front_default;
  sprite.hidden = !art;
  sprite.alt = art ? name : '';
  if (art) sprite.src = art;
  else sprite.removeAttribute('src');

  const types = get('pokemonTypes');
  types.replaceChildren(...data.types.map(({type}) => put('span', displayName(type.name), 'type type-' + type.name)));
  types.hidden = false;
  get('pokemonAbilities').replaceChildren(...data.abilities.map(({ability, is_hidden}) => {
    const item = put('li', displayName(ability.name));
    if (is_hidden) item.append(put('small', 'Hidden'));
    return item;
  }));
  get('pokemonStats').replaceChildren(...data.stats.map(({stat, base_stat: value}) => {
    const label = statLabels[stat.name] || displayName(stat.name);
    const row = put('div', null, 'stat');
    const meter = put('meter', null);
    meter.min = 0;
    meter.max = 255;
    meter.value = value;
    meter.setAttribute('aria-label', label);
    row.append(put('span', label), meter, put('strong', value));
    return row;
  }));
  details.hidden = false;
}

sprite.addEventListener('error', () => { sprite.hidden = true; });

async function search(value) {
  const query = normalize(value);
  if (!query) {
    setStatus('error', 'Enter a Pokémon name or number to search.');
    input.focus();
    return;
  }
  request?.abort();
  const controller = new AbortController();
  request = controller;
  setStatus('loading', 'Looking up ' + value.trim() + '…');
  try {
    const response = await fetch('https://pokeapi.co/api/v2/pokemon/' + encodeURIComponent(query), {
      signal: controller.signal,
    });
    if (request !== controller) return;
    if (response.status === 404) {
      setStatus('error', 'No Pokémon found. Try another name or number.');
      return;
    }
    if (!response.ok) throw new Error('PokéAPI unavailable');
    const data = await response.json();
    if (request !== controller) return;
    renderPokemon(data);
    setStatus('ready', 'Showing ' + displayName(data.name) + '.');
  } catch (error) {
    if (request === controller && error.name !== 'AbortError') {
      setStatus('error', 'Couldn’t reach PokéAPI. Check your connection and try again.');
    }
  } finally {
    if (request === controller) request = null;
  }
}

form.addEventListener('submit', (event) => { event.preventDefault(); search(input.value); });
form.addEventListener('reset', (event) => {
  event.preventDefault();
  request?.abort();
  request = null;
  current = null;
  input.value = '';
  sprite.hidden = true;
  sprite.removeAttribute('src');
  get('pokemonTypes').hidden = true;
  details.hidden = true;
  get('pokemonID').textContent = 'FIELD SCANNER';
  get('pokemonName1').textContent = 'Ready to scan';
  get('screenHint').textContent = 'Enter a name or Pokédex number.';
  setStatus('idle');
  input.focus();
});
document.querySelectorAll('[data-example]').forEach((button) => {
  button.addEventListener('click', () => { input.value = button.dataset.example; search(input.value); });
});
document.querySelectorAll('[data-digit]').forEach((button) => {
  button.addEventListener('click', () => {
    if (!/^\d*$/.test(input.value)) input.value = '';
    if (input.value.length < 7) input.value += button.dataset.digit;
  });
});
neighbors.forEach((button) => {
  button.addEventListener('click', () => {
    if (current === null) return;
    input.value = String(current + Number(button.dataset.neighbor));
    search(input.value);
  });
});
