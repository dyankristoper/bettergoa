import { FC, useEffect, useState } from 'react';

import { Link } from 'react-router-dom';

import { cn } from '@/lib/utils';

import { fetchForexData } from '../../lib/forex';
import { fetchWeatherData } from '../../lib/weather';
import { ForexRate, WeatherData } from '../../types';

const TICKER_CURRENCIES = ['USD', 'EUR', 'JPY', 'GBP'];

const CURRENCY_VISIBILITY: Record<string, string> = {
  USD: 'hidden sm:inline-flex',
  EUR: 'hidden lg:inline-flex',
  JPY: 'hidden xl:inline-flex',
  GBP: 'hidden xl:inline-flex',
};

const tickerLinkClass =
  'inline-flex h-10 items-center gap-3 rounded-sm px-1 transition-colors hover:text-kapwa-orange-300 focus-visible:outline-2 focus-visible:outline-kapwa-orange-400';

function useLoaded<T>(load: () => Promise<T[]>): T[] {
  const [items, setItems] = useState<T[]>([]);

  useEffect(() => {
    let active = true;
    load()
      .then(result => {
        if (active) setItems(result);
      })
      .catch(() => {
        if (active) setItems([]);
      });
    return () => {
      active = false;
    };
  }, [load]);

  return items;
}

const loadForex = async () => {
  const rates = await fetchForexData(TICKER_CURRENCIES);
  return [...rates].sort(
    (a, b) =>
      TICKER_CURRENCIES.indexOf(a.code) - TICKER_CURRENCIES.indexOf(b.code)
  );
};

const WeatherReading: FC<{ reading: WeatherData }> = ({ reading }) => (
  <Link
    to='/data/weather'
    className={cn(tickerLinkClass, 'hidden min-[360px]:inline-flex')}
  >
    <span className='sr-only text-kapwa-brand-200 min-[400px]:not-sr-only'>
      {reading.location}
    </span>
    <span className='kapwa-body-xs-strong'>{reading.temperature}°C</span>
  </Link>
);

const ForexReadings: FC<{ rates: ForexRate[] }> = ({ rates }) => (
  <Link
    to='/data/forex'
    className={cn(
      tickerLinkClass,
      'hidden sm:inline-flex md:hidden lg:inline-flex'
    )}
  >
    <span className='sr-only'>Exchange rates:</span>
    {rates.map(rate => (
      <span
        key={rate.code}
        className={cn('items-center gap-1', CURRENCY_VISIBILITY[rate.code])}
      >
        <span className='text-kapwa-orange-300 kapwa-body-xs-strong'>
          {rate.code}
        </span>
        <span>₱{rate.rate.toFixed(2)}</span>
      </span>
    ))}
  </Link>
);

const Ticker: FC = () => {
  const weather = useLoaded(fetchWeatherData);
  const rates = useLoaded(loadForex);
  const reading = weather[0];

  return (
    <div className='flex min-w-0 items-center gap-4 tabular-nums kapwa-body-xs-default'>
      {reading && <WeatherReading reading={reading} />}
      {reading && rates.length > 0 && (
        <span
          aria-hidden='true'
          className='hidden h-4 w-px bg-kapwa-brand-700 sm:block md:hidden lg:block'
        />
      )}
      {rates.length > 0 && <ForexReadings rates={rates} />}
    </div>
  );
};

export default Ticker;
