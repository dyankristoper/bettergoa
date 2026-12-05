import lguConfig from '../config/lgu.config.json' with { type: 'json' };
import type {
  CityCoordinates,
  HourlyForecast,
  OpenWeatherMapForecastResponse,
  OpenWeatherMapResponse,
  WeatherData,
  WeatherResponseData,
} from './_types.js';

const OPENWEATHERMAP_BASE_URL = 'https://api.openweathermap.org/data/2.5';
const FORECAST_ENTRIES = 8;
const UPSTREAM_TIMEOUT_MS = 5000;
const SUCCESS_CACHE_CONTROL =
  'public, s-maxage=1800, stale-while-revalidate=600';

const DEFAULT_CITY: CityCoordinates = {
  name: lguConfig.location.weather.defaultCity,
  lat: lguConfig.location.coordinates.lat,
  lon: lguConfig.location.coordinates.lon,
};

const ALLOWED_ORIGINS = [
  toOrigin(lguConfig.portal.baseUrl),
  'http://localhost:5173',
  'http://localhost:3000',
].filter((origin): origin is string => origin !== null);

function toOrigin(url: string): string | null {
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
}

function corsHeaders(origin: string | null): Record<string, string> {
  const base = {
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin',
  };
  if (!origin || !ALLOWED_ORIGINS.includes(origin)) return base;
  return {
    ...base,
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Max-Age': '86400',
  };
}

function jsonResponse(
  body: unknown,
  status: number,
  cacheControl: string,
  origin: string | null
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': cacheControl,
      ...corsHeaders(origin),
    },
  });
}

function errorResponse(
  error: string,
  status: number,
  origin: string | null
): Response {
  return jsonResponse({ error }, status, 'no-store', origin);
}

function normalizeCityKey(cityName: string): string {
  return cityName.toLowerCase().replace(/\s+/g, '_');
}

function findCity(cityName: string | null): CityCoordinates | undefined {
  if (!cityName) return DEFAULT_CITY;
  return cityName.toLowerCase() === DEFAULT_CITY.name.toLowerCase()
    ? DEFAULT_CITY
    : undefined;
}

function buildUrl(
  endpoint: 'weather' | 'forecast',
  city: CityCoordinates,
  apiKey: string
): string {
  const params = new URLSearchParams({
    lat: String(city.lat),
    lon: String(city.lon),
    units: 'metric',
    appid: apiKey,
  });
  return `${OPENWEATHERMAP_BASE_URL}/${endpoint}?${params}`;
}

async function fetchUpstream<T>(
  endpoint: 'weather' | 'forecast',
  city: CityCoordinates,
  apiKey: string
): Promise<T | null> {
  try {
    const response = await fetch(buildUrl(endpoint, city, apiKey), {
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    if (!response.ok) {
      console.error(
        `OpenWeatherMap ${endpoint} failed for ${city.name}: ${response.status}`
      );
      return null;
    }
    return (await response.json()) as T;
  } catch (error) {
    console.error(
      `OpenWeatherMap ${endpoint} request failed for ${city.name}:`,
      error instanceof Error ? error.name : 'unknown error'
    );
    return null;
  }
}

function toHourlyForecast(
  forecast: OpenWeatherMapForecastResponse | null
): HourlyForecast[] {
  return (forecast?.list ?? []).slice(0, FORECAST_ENTRIES).map(entry => ({
    dt: entry.dt,
    temp: entry.main.temp,
    feels_like: entry.main.feels_like,
    icon: entry.weather?.[0]?.icon ?? '',
    description: entry.weather?.[0]?.description ?? '',
    humidity: entry.main.humidity,
    wind_speed: entry.wind.speed,
  }));
}

function toWeatherData(
  city: CityCoordinates,
  current: OpenWeatherMapResponse,
  hourly: HourlyForecast[]
): WeatherData {
  return {
    name: current.name || city.name,
    coordinates: current.coord || { lat: city.lat, lon: city.lon },
    weather: current.weather || [],
    main: current.main || {
      temp: 0,
      feels_like: 0,
      temp_min: 0,
      temp_max: 0,
      pressure: 0,
      humidity: 0,
    },
    visibility: current.visibility || 0,
    wind: current.wind || { speed: 0, deg: 0 },
    clouds: current.clouds || { all: 0 },
    rain: current.rain || undefined,
    dt: current.dt || Math.floor(Date.now() / 1000),
    sys: current.sys || {},
    timezone: current.timezone || 0,
    id: current.id || 0,
    timestamp: new Date().toISOString(),
    hourly,
  };
}

async function fetchCityWeather(
  city: CityCoordinates,
  apiKey: string
): Promise<WeatherData | null> {
  const [current, forecast] = await Promise.all([
    fetchUpstream<OpenWeatherMapResponse>('weather', city, apiKey),
    fetchUpstream<OpenWeatherMapForecastResponse>('forecast', city, apiKey),
  ]);
  if (!current) return null;
  return toWeatherData(city, current, toHourlyForecast(forecast));
}

async function handleWeatherRequest(
  request: Request,
  origin: string | null
): Promise<Response> {
  const apiKey = process.env.OPENWEATHERMAP_API_KEY;
  if (!apiKey) return errorResponse('weather not configured', 503, origin);

  const city = findCity(new URL(request.url).searchParams.get('city'));
  if (!city) return jsonResponse({}, 200, 'no-store', origin);

  const data = await fetchCityWeather(city, apiKey);
  if (!data) return errorResponse('weather unavailable', 502, origin);

  const body: WeatherResponseData = { [normalizeCityKey(city.name)]: data };
  return jsonResponse(body, 200, SUCCESS_CACHE_CONTROL, origin);
}

export function OPTIONS(request: Request): Response {
  return new Response(null, {
    status: 204,
    headers: corsHeaders(request.headers.get('Origin')),
  });
}

export async function GET(request: Request): Promise<Response> {
  const origin = request.headers.get('Origin');
  try {
    return await handleWeatherRequest(request, origin);
  } catch (error) {
    console.error('Error in weather endpoint:', error);
    return errorResponse('Internal server error', 500, origin);
  }
}
