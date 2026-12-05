import { searchCities, getWeather, HttpError } from './api.js';
import { renderCity } from './dom.js';

const form = document.querySelector('#search-form');
const input = document.querySelector('#query');
const button = form.querySelector('button');
const statusEl = document.querySelector('#status');
const list = document.querySelector('#results');

let state = { status: 'idle', cities: [], message: '' };
const cityById = new Map();
let controller;

function setState(patch) {
  state = { ...state, ...patch };
  render();
}

function render() {
  const { status, cities, message } = state;

  button.disabled = status === 'loading';
  statusEl.className = status === 'error' ? 'error' : status === 'loading' ? 'spinner' : '';

  if (status === 'loading') statusEl.textContent = 'Шукаю…';
  else if (status === 'error') statusEl.textContent = message;
  else if (status === 'success') {
    statusEl.textContent = cities.length ? `Знайдено: ${cities.length}` : 'Нічого не знайдено';
  } else {
    statusEl.textContent = '';
  }

  list.replaceChildren(...cities.map(renderCity));
}

export function debounce(fn, delay = 400) {
  let timer;
  const debounced = (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
  debounced.cancel = () => clearTimeout(timer);
  return debounced;
}

async function search(name) {
  controller?.abort();
  controller = new AbortController();
  const { signal } = controller;

  setState({ status: 'loading', cities: [] });
  try {
    const cities = await searchCities(name, { signal });
    cityById.clear();
    cities.forEach(c => cityById.set(String(c.id), c));
    setState({ status: 'success', cities });
  } catch (error) {
    if (error.name === 'AbortError') return;
    const message = error instanceof HttpError
      ? error.message
      : 'Не вдалося з\'єднатися з сервером. Перевірте мережу.';
    setState({ status: 'error', cities: [], message });
  }
}

const debouncedSearch = debounce(search, 400);

form.addEventListener('submit', event => {
  event.preventDefault();
  debouncedSearch.cancel();
  const name = input.value.trim();
  if (name.length < 2) {
    setState({ status: 'error', cities: [], message: 'Введіть щонайменше 2 символи' });
    return;
  }
  search(name);
});

input.addEventListener('input', () => {
  const name = input.value.trim();
  if (name.length < 2) {
    debouncedSearch.cancel();
    controller?.abort();
    setState({ status: 'idle', cities: [] });
    return;
  }
  debouncedSearch(name);
});

async function showWeather(card) {
  const city = cityById.get(card.dataset.id);
  const out = card.querySelector('.weather');
  out.hidden = false;
  out.textContent = 'Завантажую погоду…';
  try {
    const w = await getWeather(city);
    out.textContent = `${w.temperature_2m} °C, вітер ${w.wind_speed_10m} км/год`;
  } catch {
    out.textContent = 'Погоду отримати не вдалося';
  }
}

list.addEventListener('click', event => {
  const card = event.target.closest('.card');
  if (card && list.contains(card)) showWeather(card);
});

list.addEventListener('keydown', event => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  const card = event.target.closest('.card');
  if (card) {
    event.preventDefault();
    showWeather(card);
  }
});