import { useState } from 'react';

import { Link } from 'react-router-dom';

import { ArrowRight, MapPinIcon, Phone, User2 } from 'lucide-react';

import { PageHero } from '@/components/layout/PageLayouts';
import SearchInput from '@/components/ui/SearchInput';

import { toTitleCase } from '@/lib/stringUtils';
import { lguLabels } from '@/lib/lguLabels';

import type { Barangay } from '@/types/directoryTypes';

import barangaysJson from '@/data/directory/barangays.json';

const barangaysData = barangaysJson as Barangay[];

function findPunongBarangay(barangay: Barangay) {
  return barangay.officials?.find(o => o.role.includes('Punong Barangay'));
}

function BarangayCard({ barangay }: { barangay: Barangay }) {
  const punong = findPunongBarangay(barangay);
  const phone = barangay.trunkline?.[0];

  return (
    <Link
      to={barangay.slug}
      aria-label={`View profile of Barangay ${barangay.barangay_name}`}
      className='group border-kapwa-border-weak bg-kapwa-bg-surface hover:border-kapwa-border-brand flex h-full items-start gap-3 rounded-xl border p-4 shadow-xs transition-colors'
    >
      <div className='bg-kapwa-bg-surface text-kapwa-text-brand border-kapwa-border-brand group-hover:bg-kapwa-bg-brand-default group-hover:text-kapwa-text-inverse shrink-0 rounded-lg border p-2 transition-colors'>
        <MapPinIcon aria-hidden='true' className='h-5 w-5' />
      </div>
      <div className='min-w-0 flex-1'>
        <h2 className='group-hover:text-kapwa-text-brand text-kapwa-text-strong text-base leading-tight font-bold transition-colors'>
          {toTitleCase(barangay.barangay_name.replace('BARANGAY ', ''))}
        </h2>
        {punong && (
          <p className='text-kapwa-text-support mt-1 flex items-center gap-1.5 text-sm'>
            <User2 aria-hidden='true' className='h-3.5 w-3.5 shrink-0' />
            {toTitleCase(punong.name)}
          </p>
        )}
        {phone && (
          <p className='text-kapwa-text-support mt-1 flex items-center gap-1.5 text-sm'>
            <Phone aria-hidden='true' className='h-3.5 w-3.5 shrink-0' />
            {phone}
          </p>
        )}
      </div>
      <ArrowRight
        aria-hidden='true'
        className='group-hover:text-kapwa-text-brand text-kapwa-text-support mt-1 h-4 w-4 shrink-0 transition-colors'
      />
    </Link>
  );
}

export default function BarangaysIndex() {
  const [search, setSearch] = useState('');

  const filtered = barangaysData
    .filter(b => b.barangay_name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => a.barangay_name.localeCompare(b.barangay_name));

  const withoutPunong = filtered.filter(b => !findPunongBarangay(b)).length;
  const withoutPhone = filtered.filter(b => !b.trunkline?.length).length;
  const noneListed =
    withoutPunong === filtered.length && withoutPhone === filtered.length;
  const someMissing = withoutPunong > 0 || withoutPhone > 0;

  return (
    <>
      <PageHero
        title='Local Barangays'
        description={`${filtered.length} component barangays of the ${lguLabels.fullName}.`}
      >
        <SearchInput
          value={search}
          onChangeValue={setSearchTerm => setSearch(setSearchTerm)}
          placeholder='Search by name (e.g. Abucayan)...'
          className='md:w-72'
        />
      </PageHero>

      {someMissing && (
        <p className='text-kapwa-text-support mb-4 text-sm'>
          {noneListed
            ? 'Barangay officials and contact numbers are not published here yet.'
            : 'Some barangays do not have officials or contact numbers listed yet.'}
        </p>
      )}

      <ul className='grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3'>
        {filtered.map(brgy => (
          <li key={brgy.slug}>
            <BarangayCard barangay={brgy} />
          </li>
        ))}
      </ul>
    </>
  );
}
