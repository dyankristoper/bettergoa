import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  WEATHER_UNAVAILABLE_MESSAGE,
  WeatherUnavailableError,
  fetchWeatherData,
} from './weather';

describe('fetchWeatherData', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('replaces raw HTTP errors with the friendly unavailable error', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('', { status: 503 }))
    );

    const result = fetchWeatherData();

    await expect(result).rejects.toBeInstanceOf(WeatherUnavailableError);
    await expect(result).rejects.toThrow(WEATHER_UNAVAILABLE_MESSAGE);
  });

  it('replaces network failures with the friendly unavailable error', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('Failed to fetch');
      })
    );

    await expect(fetchWeatherData()).rejects.toThrow(
      WEATHER_UNAVAILABLE_MESSAGE
    );
  });
});
