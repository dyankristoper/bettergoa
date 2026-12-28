#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import {
  hasFinancialData,
  hasStandingCommittees,
} from '../src/lib/dataChecks.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.join(__dirname, '..');

const STATIC_PATHS = [
  '/',
  '/about',
  '/contact',
  '/accessibility',
  '/search',
  '/ideas',
  '/join-us',
  '/terms-of-service',
  '/sitemap',
  '/contribute',
  '/data/weather',
  '/data/forex',
  '/services',
  '/government',
  '/government/elected-officials',
  '/government/elected-officials/committees',
  '/government/departments',
  '/government/barangays',
];

const FEATURE_PATHS = {
  transparency: [
    '/transparency',
    '/transparency/financial',
    '/transparency/procurement',
    '/transparency/infrastructure',
  ],
  statistics: [
    '/statistics',
    '/statistics/population',
    '/statistics/municipal-income',
    '/statistics/competitiveness',
  ],
  openLGU: ['/openlgu', '/openlgu/officials', '/openlgu/terms'],
};

function readJson(relativePath) {
  return JSON.parse(fs.readFileSync(path.join(rootDir, relativePath), 'utf8'));
}

function featurePaths(features) {
  return Object.entries(FEATURE_PATHS).flatMap(([feature, paths]) =>
    features[feature] ? paths : []
  );
}

function slugPaths(dataPath, basePath) {
  return readJson(dataPath)
    .filter(entry => entry.slug)
    .map(entry => `${basePath}/${encodeURIComponent(entry.slug)}`);
}

// Pages that stay out of the sitemap until they have data to show.
function emptyPaths(config) {
  const paths = new Set();
  if (!hasFinancialData(readJson('src/data/transparency/sre.json'))) {
    paths.add('/transparency/financial');
  }
  if (!hasStandingCommittees(readJson(config.dataPaths.legislative))) {
    paths.add('/government/elected-officials/committees');
  }
  return paths;
}

function collectPaths(config) {
  const empty = emptyPaths(config);
  return [
    ...STATIC_PATHS,
    ...featurePaths(config.features),
    ...slugPaths(config.dataPaths.departments, '/government/departments'),
    ...slugPaths(config.dataPaths.barangays, '/government/barangays'),
  ].filter(urlPath => !empty.has(urlPath));
}

function escapeXml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function buildSitemapXml(baseUrl, paths, lastmod) {
  const urls = paths.map(
    urlPath =>
      `  <url>\n    <loc>${escapeXml(`${baseUrl}${urlPath}`)}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`
  );
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

function buildRobotsTxt(baseUrl) {
  return `User-Agent: *\nAllow: /\n\nSitemap: ${baseUrl}/sitemap.xml\n`;
}

function main() {
  const config = readJson('config/lgu.config.json');
  const baseUrl = config.portal.baseUrl.replace(/\/$/, '');
  const paths = [...new Set(collectPaths(config))];
  const lastmod = new Date().toISOString().split('T')[0];

  fs.writeFileSync(
    path.join(rootDir, 'public/sitemap.xml'),
    buildSitemapXml(baseUrl, paths, lastmod)
  );
  fs.writeFileSync(
    path.join(rootDir, 'public/robots.txt'),
    buildRobotsTxt(baseUrl)
  );

  console.log(`Generated sitemap.xml (${paths.length} URLs) and robots.txt`);
}

main();
