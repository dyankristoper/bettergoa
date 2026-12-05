export interface CityCoordinates {
  name: string;
  lat: number;
  lon: number;
}

interface WeatherCondition {
  id: number;
  main: string;
  description: string;
  icon: string;
}

interface MainReadings {
  temp: number;
  feels_like: number;
  temp_min: number;
  temp_max: number;
  pressure: number;
  humidity: number;
}

export interface OpenWeatherMapResponse {
  name?: string;
  coord?: { lat: number; lon: number };
  weather?: WeatherCondition[];
  main?: MainReadings;
  visibility?: number;
  wind?: { speed: number; deg: number };
  clouds?: { all: number };
  rain?: Record<string, number>;
  dt?: number;
  sys?: Record<string, unknown>;
  timezone?: number;
  id?: number;
}

export interface OpenWeatherMapForecastResponse {
  list?: Array<{
    dt: number;
    main: { temp: number; feels_like: number; humidity: number };
    weather?: Array<{ icon: string; description: string }>;
    wind: { speed: number };
  }>;
}

export interface HourlyForecast {
  dt: number;
  temp: number;
  feels_like: number;
  icon: string;
  description: string;
  humidity: number;
  wind_speed: number;
}

export interface WeatherData {
  name: string;
  coordinates: { lat: number; lon: number };
  weather: WeatherCondition[];
  main: MainReadings;
  visibility: number;
  wind: { speed: number; deg: number };
  clouds: { all: number };
  rain?: Record<string, number>;
  dt: number;
  sys: Record<string, unknown>;
  timezone: number;
  id: number;
  timestamp: string;
  hourly: HourlyForecast[];
}

export type WeatherResponseData = Record<string, WeatherData>;
