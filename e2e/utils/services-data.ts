import { readFileSync } from 'node:fs';

const mergedServices: unknown[] = JSON.parse(
  readFileSync('src/data/citizens-charter/merged-services.json', 'utf-8')
);

export const hasServices = mergedServices.length > 0;

export const NO_SERVICES_TITLE = 'Services are not yet listed';
