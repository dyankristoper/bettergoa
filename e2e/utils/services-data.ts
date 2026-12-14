import { readFileSync } from 'node:fs';

const mergedServices: { source?: string }[] = JSON.parse(
  readFileSync('src/data/citizens-charter/merged-services.json', 'utf-8')
);

export const isCharterCollected = mergedServices.some(
  service => service.source === 'citizens-charter'
);

export const CHARTER_NOTICE_TITLE = 'Most services are not yet listed';
