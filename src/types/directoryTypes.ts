/**
 * Directory Types
 *
 * Shapes of the JSON files in src/data/directory/, mirroring the JSON schemas
 * in src/data/directory/schema/. Fields an LGU may not have collected yet are
 * optional.
 *
 * @module types/directoryTypes
 */

export interface DirectoryOfficial {
  role: string;
  name: string;
  contact?: string | null;
  website?: string | null;
  personId?: string;
}

export interface Barangay {
  slug: string;
  barangay_name: string;
  address?: string;
  trunkline?: string[];
  website?: string | null;
  officials?: DirectoryOfficial[];
}

export interface CommitteeMember {
  name: string;
  role?: string;
}

export interface Committee {
  committee: string;
  chairperson: string;
  members?: CommitteeMember[];
}

export interface LegislativeBody {
  slug: string;
  branch: string;
  chamber: string;
  address?: string | null;
  trunkline?: string | null;
  website?: string | null;
  officials?: DirectoryOfficial[];
  permanent_committees?: Committee[];
}
