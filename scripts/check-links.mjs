#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = path.join(root, 'src');
const config = JSON.parse(
  fs.readFileSync(path.join(root, 'config/lgu.config.json'), 'utf8')
);
const features = config.features;

const GATED_DIRS = {
  admin: ['pages/admin'],
  openLGU: ['pages/openlgu', 'components/openlgu'],
  statistics: ['pages/statistics', 'components/statistics'],
  tourism: ['pages/tourism', 'components/tourism'],
};

function readAppSource() {
  return fs.readFileSync(path.join(srcDir, 'App.tsx'), 'utf8');
}

function skipBalanced(source, start, open, close) {
  let depth = 0;
  for (let i = start; i < source.length; i++) {
    if (source[i] === open) depth++;
    else if (source[i] === close && --depth === 0) return i;
  }
  return source.length;
}

function readRouteTag(source, start) {
  let i = start + '<Route'.length;
  while (i < source.length) {
    const ch = source[i];
    if (ch === '{') i = skipBalanced(source, i, '{', '}');
    else if (ch === '>') {
      return {
        attrs: source.slice(start, i),
        selfClosing: source[i - 1] === '/',
        end: i,
      };
    }
    i++;
  }
  return { attrs: source.slice(start), selfClosing: true, end: source.length };
}

function readPathAttr(attrs) {
  const match = attrs.match(/\bpath=(?:'([^']*)'|"([^"]*)")/);
  if (match) return match[1] ?? match[2];
  return /\bindex\b/.test(attrs) ? '' : null;
}

function joinRoute(parent, segment) {
  if (segment.startsWith('/')) return segment;
  return `${parent.replace(/\/$/, '')}/${segment}`.replace(/\/$/, '') || '/';
}

function collectRoutes(source) {
  const routes = [];
  const stack = [{ path: '/', enabled: true }];
  const tokenPattern = /<Route\b|<\/Route>|config\.features\.(\w+)\s*&&/g;
  let pendingGate = null;
  let match;
  while ((match = tokenPattern.exec(source))) {
    if (match[1]) {
      pendingGate = match[1];
      continue;
    }
    const parent = stack[stack.length - 1];
    if (match[0] === '</Route>') {
      stack.pop();
      continue;
    }
    const tag = readRouteTag(source, match.index);
    const segment = readPathAttr(tag.attrs);
    const enabled =
      parent.enabled && (pendingGate ? features[pendingGate] : true);
    pendingGate = null;
    const full =
      segment === null ? parent.path : joinRoute(parent.path, segment);
    if (segment !== null && !full.includes('*'))
      routes.push({ path: full, enabled });
    tokenPattern.lastIndex = tag.end;
    if (!tag.selfClosing) stack.push({ path: full, enabled });
  }
  return routes;
}

function routeToRegex(route) {
  const body = route
    .split('/')
    .map(part =>
      part.startsWith(':')
        ? '[^/]+'
        : part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    )
    .join('/');
  return new RegExp(`^${body || '/'}/?$`);
}

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return /\.(tsx?|jsx?)$/.test(entry.name) &&
      !/\.(test|spec)\./.test(entry.name)
      ? [full]
      : [];
  });
}

function isGatedFile(file) {
  const rel = path.relative(srcDir, file).split(path.sep).join('/');
  return Object.entries(GATED_DIRS).some(
    ([flag, dirs]) => !features[flag] && dirs.some(dir => rel.startsWith(dir))
  );
}

const LINK_PATTERNS = [
  /\b(?:to|href)=\{?\s*(['"`])(\/[^'"`]*)\1/g,
  /\b(?:href|url|to):\s*(['"`])(\/[^'"`]*)\1/g,
  /\bnavigate\(\s*(['"`])(\/[^'"`]*)\1/g,
];

function normalizeTarget(raw) {
  return raw.replace(/\$\{[^}]*\}/g, 'x').split(/[?#]/)[0];
}

function blankComments(text) {
  return text
    .replace(/\/\*[\s\S]*?\*\//g, block => block.replace(/[^\n]/g, ' '))
    .replace(/^\s*\/\/.*$/gm, line => ' '.repeat(line.length));
}

function extractLinks(file) {
  const text = blankComments(fs.readFileSync(file, 'utf8'));
  const found = [];
  for (const pattern of LINK_PATTERNS) {
    for (const match of text.matchAll(pattern)) {
      const line = text.slice(0, match.index).split('\n').length;
      found.push({ raw: match[2], target: normalizeTarget(match[2]), line });
    }
  }
  return found;
}

function main() {
  const routes = collectRoutes(readAppSource());
  const enabled = routes.filter(r => r.enabled).map(r => routeToRegex(r.path));
  const disabled = routes
    .filter(r => !r.enabled)
    .map(r => routeToRegex(r.path));
  const broken = [];
  let checked = 0;

  for (const file of walk(srcDir)) {
    if (isGatedFile(file)) continue;
    for (const link of extractLinks(file)) {
      checked++;
      const isKnown =
        enabled.some(rx => rx.test(link.target)) ||
        disabled.some(rx => rx.test(link.target));
      if (!isKnown) {
        broken.push(`${path.relative(root, file)}:${link.line}  ${link.raw}`);
      }
    }
  }

  console.log(
    `Checked ${checked} internal links against ${routes.length} routes (${routes.filter(r => !r.enabled).length} feature-gated).`
  );
  if (broken.length) {
    console.error(`\n${broken.length} link(s) do not match any route:`);
    broken.forEach(line => console.error(`  ${line}`));
    process.exit(1);
  }
  console.log('No broken internal links.');
}

main();
