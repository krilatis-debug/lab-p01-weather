const GEO_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

export class HttpError extends Error {
  constructor(status, statusText) {
    super(`Сервер відповів: ${status} ${statusText}`.trim());
    this.name = 'HttpError';
    this.status = status;
  }
}

async function getJson(url, { signal } = {}) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new HttpError(response.status, response.statusText);
  return response.json();
}

export async function searchCities(name, options) {
  const url = new URL(GEO_URL);
  url.search = new URLSearchParams({ name, count: '10', language: 'uk', format: 'json' });
  const data = await getJson(url, options);
  return data.results ?? [];
}

export async function getWeather({ latitude, longitude }, options) {
  const url = new URL(FORECAST_URL);
  url.search = new URLSearchParams({
    latitude,
    longitude,
    current: 'temperature_2m,wind_speed_10m',
    timezone: 'auto',
  });
  const data = await getJson(url, options);
  return data.current;
}