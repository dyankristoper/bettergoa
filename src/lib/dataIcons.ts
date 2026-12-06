import {
  Cloud,
  CloudDrizzle,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  DollarSign,
  Euro,
  JapaneseYen,
  type LucideIcon,
  Moon,
  PoundSterling,
  Sun,
} from 'lucide-react';

export const weatherIcons: Record<string, LucideIcon> = {
  Sun,
  Moon,
  CloudSun,
  CloudMoon,
  Cloud,
  CloudDrizzle,
  CloudRain,
  CloudLightning,
  CloudSnow,
};

export const currencyIcons: Record<string, LucideIcon> = {
  DollarSign,
  Euro,
  JapaneseYen,
  PoundSterling,
};
