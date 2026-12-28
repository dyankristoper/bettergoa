/**
 * Decides whether a DPWH project is located in this LGU, from its description.
 * DPWH records do not fill in a municipality, and highway names such as
 * "Tigaon-Goa-San Jose-Lagonoy Road" mention towns a project is not in.
 */
import barangays from '@/data/directory/barangays.json';

import { config } from '@/lib/lguConfig';

export type DpwhLocationGroup = 'local' | 'unclear' | 'elsewhere';

export interface DpwhLocationRules {
  /** Names of this LGU, e.g. ["goa"]. */
  townNames: string[];
  /** Neighbouring towns that a description may name instead. */
  otherTowns: string[];
  /** Barangays of this LGU. */
  barangays: string[];
  /** Barangay names also used elsewhere, so not enough to place a project. */
  ambiguousBarangays: string[];
}

export interface DpwhLocationInput {
  description?: string;
  location?: { municipality?: string };
}

const { exactMatchTargets, otherTowns, ambiguousBarangays } =
  config.transparency.infrastructure;

export const lguLocationRules: DpwhLocationRules = {
  townNames: exactMatchTargets,
  otherTowns: otherTowns ?? [],
  barangays: barangays.map(barangay => barangay.barangay_name),
  ambiguousBarangays: ambiguousBarangays ?? [],
};

// Upper-case without accents, with glued chainage markers split off
// ("ROADK0558") and hyphenated words that are not road names opened up.
const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/(?=K\d{3})|(?=STA\s*\.)/g, ' ')
    .replace(
      /FARM-TO-MARKET|MULTI-PURPOSE|OFF-CARRIAGEWAY|BY-PASS/g,
      compound => compound.replace(/-/g, ' ')
    );

// A road name: two or more hyphen-joined places followed by ROAD or RD.
const WORD = String.raw`(?:[A-Z']+\.?|\([^()]*\))`;
const WORD_GAP = String.raw`(?:\s+|(?=\()|(?<=[).]))`;
const PLACE = `${WORD}(?:${WORD_GAP}${WORD}){0,4}`;
const ROAD_NAME = new RegExp(
  String.raw`${PLACE}(?:\s*-\s*${PLACE})+(?:[\s-]+|(?<=\)))(?:ROAD|RD)`,
  'g'
);

// Data often lacks the space before a name ("SURGOA"), so only the end of a
// name is required to be a word boundary.
const namePattern = (name: string) =>
  `${normalize(name)
    .trim()
    .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    .replace(/\s+/g, '\\s+')}(?![A-Z])`;

const mentionsAny = (text: string, names: string[]) =>
  names.some(name => new RegExp(namePattern(name)).test(text));

// A town name used for a barangay, street or bridge is not a town mention.
const removeNonTownUses = (text: string, towns: string[]) =>
  towns.reduce((result, town) => {
    const name = namePattern(town);
    return result.replace(
      new RegExp(
        String.raw`(?:BRGY\.?|BARANGAY|SITIO)\s*${name}|${name}\s*(?:STREET|ST\.|BRIDGE)`,
        'g'
      ),
      ' '
    );
  }, text);

export function classifyDpwhLocation(
  project: DpwhLocationInput,
  rules: DpwhLocationRules = lguLocationRules
): DpwhLocationGroup {
  const { townNames, otherTowns, barangays, ambiguousBarangays } = rules;

  const municipality = normalize(project.location?.municipality ?? '').trim();
  if (municipality) {
    return mentionsAny(municipality, townNames) ? 'local' : 'elsewhere';
  }

  const description = normalize(project.description ?? '');
  const withoutRoads = description.replace(ROAD_NAME, ' ');

  const namesTown = mentionsAny(withoutRoads, townNames);
  const namesOtherTown = mentionsAny(
    removeNonTownUses(withoutRoads, otherTowns),
    otherTowns
  );

  if (namesTown) return namesOtherTown ? 'unclear' : 'local';
  if (namesOtherTown) return 'elsewhere';

  const ambiguous = new Set(ambiguousBarangays.map(normalize));
  const distinct = barangays.filter(name => !ambiguous.has(normalize(name)));

  if (mentionsAny(withoutRoads, distinct)) return 'local';

  // Only a road name or a shared barangay name points here.
  const mightBeHere =
    mentionsAny(withoutRoads, ambiguousBarangays) ||
    mentionsAny(description, [...townNames, ...distinct]);

  return mightBeHere ? 'unclear' : 'elsewhere';
}
