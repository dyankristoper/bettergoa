// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import lguConfig from '../config/lgu.config.json' with { type: 'json' };
import type { WeatherResponseData } from './_types.js';
import { GET, OPTIONS } from './weather.js';

const portalOrigin = new URL(lguConfig.portal.baseUrl).origin;
const API_KEY = 'owm-test-secret-4f2a';

const currentWeather = {
  name: 'Goa',
  coord: { lat: 13.6983, lon: 123.4889 },
  weather: [{ id: 800, main: 'Clear', description: 'clear sky', icon: '01d' }],
  main: {
    temp: 30.2,
    feels_like: 34.1,
    temp_min: 29,
    temp_max: 31,
    pressure: 1009,
    humidity: 70,
  },
  visibility: 10000,
  wind: { speed: 3.1, deg: 90 },
  clouds: { all: 5 },
  dt: 1_760_000_000,
  sys: { country: 'PH' },
  timezone: 28800,
  id: 1712345,
};

const forecastEntry = {
  dt: 1_760_010_800,
  main: { temp: 29.5, feels_like: 33, humidity: 72 },
  weather: [{ icon: '02d', description: 'few clouds' }],
  wind: { speed: 2.8 },
};

const forecast = { list: Array.from({ length: 10 }, () => forecastEntry) };

function jsonOk(body: unknown): Response {
  return new Response(JSON.stringify(body), { status: 200 });
}

async function readWeather(response: Response): Promise<WeatherResponseData> {
  return (await response.json()) as WeatherResponseData;
}

function mockUpstream(current: Response, nextForecast?: Response) {
  const fetchMock = vi.fn<typeof fetch>(async input => {
    const url = String(input);
    if (url.includes('/forecast')) return nextForecast ?? jsonOk(forecast);
    return current;
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

function weatherRequest(query = '?city=Goa', origin?: string): Request {
  const headers = origin ? { Origin: origin } : undefined;
  return new Request(`${portalOrigin}/api/weather${query}`, {
    headers,
  });
}

describe('GET /api/weather', () => {
  beforeEach(() => {
    vi.stubEnv('OPENWEATHERMAP_API_KEY', API_KEY);
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('returns weather keyed by city with CDN cache headers', async () => {
    const fetchMock = mockUpstream(jsonOk(currentWeather));

    const response = await GET(weatherRequest());
    const body = await readWeather(response);

    expect(response.status).toBe(200);
    expect(response.headers.get('Cache-Control')).toBe(
      'public, s-maxage=1800, stale-while-revalidate=600'
    );
    expect(Object.keys(body)).toEqual(['goa']);
    expect(body.goa).toMatchObject({
      name: 'Goa',
      coordinates: { lat: 13.6983, lon: 123.4889 },
      weather: currentWeather.weather,
      main: currentWeather.main,
      visibility: 10000,
      wind: currentWeather.wind,
    });
    expect(body.goa.hourly).toHaveLength(8);
    expect(body.goa.hourly[0]).toEqual({
      dt: forecastEntry.dt,
      temp: 29.5,
      feels_like: 33,
      icon: '02d',
      description: 'few clouds',
      humidity: 72,
      wind_speed: 2.8,
    });
    expect(String(fetchMock.mock.calls[0][0])).toContain(`appid=${API_KEY}`);
  });

  it('returns the default city when no city is given', async () => {
    mockUpstream(jsonOk(currentWeather));

    const body = await readWeather(await GET(weatherRequest('?update=true')));

    expect(Object.keys(body)).toEqual(['goa']);
  });

  it('returns an empty object for an unknown city', async () => {
    const fetchMock = mockUpstream(jsonOk(currentWeather));

    const response = await GET(weatherRequest('?city=Atlantis'));

    expect(response.status).toBe(200);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(await response.json()).toEqual({});
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('keeps current conditions when the forecast returns an error', async () => {
    mockUpstream(jsonOk(currentWeather), new Response('', { status: 500 }));

    const response = await GET(weatherRequest());
    const body = await readWeather(response);

    expect(response.status).toBe(200);
    expect(body.goa.main).toEqual(currentWeather.main);
    expect(body.goa.weather).toEqual(currentWeather.weather);
    expect(body.goa.hourly).toEqual([]);
  });

  it('keeps current conditions when the forecast request throws', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: string | URL | Request) => {
        if (String(input).includes('/forecast')) {
          throw new DOMException('timed out', 'TimeoutError');
        }
        return jsonOk(currentWeather);
      })
    );

    const response = await GET(weatherRequest());
    const body = await readWeather(response);

    expect(response.status).toBe(200);
    expect(body.goa.main).toEqual(currentWeather.main);
    expect(body.goa.hourly).toEqual([]);
  });

  it('tolerates forecast entries without weather conditions', async () => {
    const entryWithoutWeather = {
      dt: forecastEntry.dt,
      main: forecastEntry.main,
      wind: forecastEntry.wind,
    };
    mockUpstream(
      jsonOk(currentWeather),
      jsonOk({ list: [entryWithoutWeather] })
    );

    const body = await readWeather(await GET(weatherRequest()));

    expect(body.goa.hourly[0]).toMatchObject({ icon: '', description: '' });
  });

  it('requests current weather and forecast with a timeout signal', async () => {
    const fetchMock = mockUpstream(jsonOk(currentWeather));

    await GET(weatherRequest());

    expect(fetchMock).toHaveBeenCalledTimes(2);
    for (const [, init] of fetchMock.mock.calls) {
      expect(init?.signal).toBeInstanceOf(AbortSignal);
    }
  });

  it('returns 503 without calling upstream when the API key is missing', async () => {
    vi.stubEnv('OPENWEATHERMAP_API_KEY', '');
    const fetchMock = mockUpstream(jsonOk(currentWeather));

    const response = await GET(weatherRequest());

    expect(response.status).toBe(503);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(await response.json()).toEqual({ error: 'weather not configured' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('returns 502 with no-store when upstream fails', async () => {
    mockUpstream(new Response('', { status: 401 }));

    const response = await GET(weatherRequest());

    expect(response.status).toBe(502);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(await response.json()).toEqual({ error: 'weather unavailable' });
  });

  it('returns 502 with no-store when the upstream request throws', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new Error('network down');
      })
    );

    const response = await GET(weatherRequest());

    expect(response.status).toBe(502);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(await response.json()).toEqual({ error: 'weather unavailable' });
  });

  it.each([
    ['success', () => mockUpstream(jsonOk(currentWeather)), '?city=Goa'],
    [
      'upstream error',
      () => mockUpstream(new Response('', { status: 401 })),
      '?city=Goa',
    ],
    ['unknown city', () => mockUpstream(jsonOk(currentWeather)), '?city=X'],
  ])('never exposes the API key in the body (%s)', async (_, mock, query) => {
    mock();

    const text = await (await GET(weatherRequest(query))).text();

    expect(text).not.toContain(API_KEY);
  });
});

describe('CORS', () => {
  beforeEach(() => {
    vi.stubEnv('OPENWEATHERMAP_API_KEY', API_KEY);
    mockUpstream(jsonOk(currentWeather));
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('allows the portal origin on GET', async () => {
    const response = await GET(weatherRequest('?city=Goa', portalOrigin));

    expect(response.headers.get('Access-Control-Allow-Origin')).toBe(
      portalOrigin
    );
    expect(response.headers.get('Vary')).toBe('Origin');
  });

  it('omits the allow-origin header on GET from other origins', async () => {
    const response = await GET(
      weatherRequest('?city=Goa', 'https://evil.example')
    );

    expect(response.headers.get('Access-Control-Allow-Origin')).toBeNull();
  });

  it('allows the portal origin on preflight', () => {
    const response = OPTIONS(weatherRequest('', portalOrigin));

    expect(response.status).toBe(204);
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe(
      portalOrigin
    );
  });

  it('allows the local dev origin on preflight', () => {
    const response = OPTIONS(weatherRequest('', 'http://localhost:5173'));

    expect(response.headers.get('Access-Control-Allow-Origin')).toBe(
      'http://localhost:5173'
    );
  });

  it('omits the allow-origin header for other origins', () => {
    const response = OPTIONS(weatherRequest('', 'https://evil.example'));

    expect(response.headers.get('Access-Control-Allow-Origin')).toBeNull();
  });
});
