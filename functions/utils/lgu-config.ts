import lguConfig from '../../config/lgu.config.json';

export const lgu = lguConfig.lgu;
export const portal = lguConfig.portal;

function toOrigin(url: string): string | null {
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
}

export const portalOrigin = toOrigin(portal.baseUrl);
