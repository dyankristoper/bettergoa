import { describe, expect, it } from 'vitest';

import {
  type DpwhLocationGroup,
  classifyDpwhLocation,
  lguLocationRules,
} from './dpwhLocation';

// Descriptions are from the live DPWH index unless marked as a variant.
const cases: Record<DpwhLocationGroup, Record<string, string>> = {
  local: {
    'names the town':
      'CONSTRUCTION OF GOA COMMUNITY COLLEGE, GOA, CAMARINES SUR',
    'names the town after a road name':
      'OFF-CARRIAGEWAY IMPROVEMENT ALONG GOA-SAN ISIDRO ROAD K0494+778.00 - K0494+904.00; K0500+278.00 - K0500+407.00 GOA, CAMARINES SUR',
    'has no space before the town':
      'CONSTRUCTION OF LEGISLATIVE BUILDINGGOA, CAMARINES SUR',
    'has a street named after another town':
      'REHABILITATION / MAJOR REPAIR OF PERMANENT BRIDGES, KIULASI BRIDGE (B00480LZ) ALONG TIGAON-GOA-SAN JOSE-LAGONOY-GUIJALO VIA SAN VICENTE ROAD, SAN JOSE STREET, GOA, CAMARINES SUR',
    'names only barangays of the town': 'CONCRETING OF CAGAYCAY FMR (variant)',
    'names a barangay that shares a town name':
      'CONSTRUCTION OF ROAD, BARANGAY SAN JOSE, GOA, CAMARINES SUR (variant)',
  },
  unclear: {
    'spans two towns':
      'CONSTRUCTION OF WATER SUPPLY SYSTEM LEVEL 3 (PHASE-2) GOA AND SAN JOSE, CAMARINES SURGOA AND SAN JOSE, CAMARINES SUR',
    'joins two towns with a hyphen':
      'CONSTRUCTION OF LEVEL III WATER SUPPLY SYSTEM (GOA-SAN JOSE) CAMARINES SURGOA-SAN JOSE, CAMARINES SUR',
    'spans barangays of two towns':
      'CY-2019 LOCAL INFRASTRUCTURE PROGRAM - CONSTRUCTION OF MULTI-PURPOSE BUILDINGSTABGON ELEM. SCHOOL, GOA AND BRGY. GUIJALO (DAY CARE CENTER) CARAMOAN, CAMARINES SUR',
    'has only the highway name':
      'REHAB./RECONST. OF ROADS WITH SLIPS ALONG TIGAON-GOA-SAN JOSE-LAGONOY-GUIJALO VIA SAN VICENTE RD (MALIGAYA-GUIJALO SECT.)K0552+070-K0552+166',
    'has only a barangay in a road name':
      'UPGRADING OF DAMAGED PAVED NATIONAL ROAD ALONG JCT. BALAYNAN-TABGON-PINAMIHAGAN ROAD, KO505+478 - K0505+769',
    'names only a shared barangay name':
      'CONSTRUCTION OF LOCAL ROADS, SAN ISIDRO STA.0+000.00 - STA0+100.00 (variant)',
  },
  elsewhere: {
    'is in Caramoan':
      'REHABILITATION/RECONSTRUCTION/UPGRADING OF DAMAGED PAVED ROADS ALONG TIGAON-GOA-SN JOSE-LAGONOY-GUIJALO VIA SAN VICENTE RD (VARIOUS SECTIONS; K0563+919 - K0564+155 TO K0570+796 - K0571+000, CARAMOAN, CAMARINES SUR',
    'is in Lagonoy':
      'CONSTRUCTION OF ROAD WITH DRAINAGE ALONG TIGAON-GOA-SAN JOSE-LAGONOY-GUIJALO VIA SAN VICENTE ROAD, BARANGAY SAN RAFAEL SECTIONLAGONOY, CAMARINES SUR',
    'spaces the road name hyphens':
      'CONSTRUCTION OF MISSING LINK / NEW ROAD, MANAGNAG (TIGAON - GOA - SAN JOSE - LAGONOY - GUIJALO VIA SAN VICENTE ROAD) HIMANAG ROAD LAGONOY, CAMARINES SUR',
    'brackets the town in a road name':
      'OFF-CARRIAGEWAY IMPROVEMENT ALONG JCT. DIGDIGON (GOA) - TINAMBAC ROADSECTION 1: K0502+269.00 - K0502+815.70 (B/S)TINAMBAC, CAMARINES SUR',
    'hyphenates the whole road name':
      'DRAINAGE ALONG JCT. DIGDIGON-GOA-TINAMBAC-ROAD, TINAMBAC, CAMARINES SUR',
    'names a shared barangay in another town':
      'CONSTRUCTION OF MULTI-PURPOSE BUILDING, TABGON ES, CARAMOAN, CAMARINES SUR',
    'has a word that only starts like the town':
      'CONSTRUCTION OF GOAT HOUSE (variant)',
  },
};

describe('classifyDpwhLocation', () => {
  describe.each(Object.entries(cases))('%s', (group, examples) => {
    it.each(Object.entries(examples))('%s', (_, description) => {
      expect(classifyDpwhLocation({ description })).toBe(group);
    });
  });

  it('trusts a municipality when the record has one', () => {
    const description = 'CONSTRUCTION OF ROAD, GOA, CAMARINES SUR';

    expect(
      classifyDpwhLocation({
        description,
        location: { municipality: 'Lagonoy' },
      })
    ).toBe('elsewhere');
  });

  it('excludes a record with no description', () => {
    expect(classifyDpwhLocation({})).toBe('elsewhere');
  });

  it('takes its town and barangay names from the rules', () => {
    const rules = {
      ...lguLocationRules,
      townNames: ['tigaon'],
      otherTowns: ['goa'],
      barangays: [],
    };

    expect(classifyDpwhLocation({ description: 'SCHOOL, TIGAON' }, rules)).toBe(
      'local'
    );
  });
});
