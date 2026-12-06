import { GlobeIcon, MapPinIcon, PhoneIcon } from 'lucide-react';

import { Badge } from '@/components/ui/Badge';

import { toTitleCase } from '@/lib/stringUtils';
import { lguLabels } from '@/lib/lguLabels';

import type { Barangay } from '@/types/directoryTypes';

interface BarangayHeaderProps {
  barangay: Pick<
    Barangay,
    'barangay_name' | 'address' | 'trunkline' | 'website' | 'officials'
  >;
}

export function BarangayHeader({ barangay }: BarangayHeaderProps) {
  const contactValue = Array.isArray(barangay.trunkline)
    ? barangay.trunkline[0]
    : barangay.trunkline;
  const hasProfileData = Boolean(
    barangay.address ||
    contactValue ||
    barangay.website ||
    barangay.officials?.length
  );

  return (
    <div className='bg-kapwa-bg-surface border-kapwa-border-weak rounded-xl border p-6 shadow-sm'>
      <div className='flex flex-wrap items-start justify-between gap-3'>
        <div className='flex min-w-0 items-start gap-3'>
          <MapPinIcon
            aria-hidden='true'
            className='text-kapwa-text-brand mt-2 h-5 w-5 shrink-0'
          />
          <h1 className='kapwa-heading-lg text-kapwa-text-strong min-w-0 break-words'>
            Barangay{' '}
            {toTitleCase(barangay.barangay_name.replace('BARANGAY', ''))}
          </h1>
        </div>
        {hasProfileData && (
          <Badge variant='secondary' dot className='shrink-0'>
            Official Profile
          </Badge>
        )}
      </div>

      {/* Middle: Address */}
      {barangay.address && (
        <p className='text-kapwa-text-support mt-4 text-sm'>
          {barangay.address}, {lguLabels.location}
        </p>
      )}

      {/* Bottom: Contact Row */}
      {(contactValue || barangay.website) && (
        <div className='mt-4 flex flex-col gap-4 text-sm md:flex-row md:gap-6'>
          {contactValue && (
            <a
              href={`tel:${contactValue}`}
              className='text-kapwa-text-support hover:text-kapwa-text-brand flex items-center gap-2 transition-colors'
            >
              <PhoneIcon aria-hidden='true' className='h-4 w-4' />
              <span>{contactValue}</span>
            </a>
          )}
          {barangay.website && (
            <a
              href={barangay.website}
              target='_blank'
              rel='noreferrer'
              className='text-kapwa-text-support hover:text-kapwa-text-brand flex items-center gap-2 transition-colors'
            >
              <GlobeIcon aria-hidden='true' className='h-4 w-4' />
              <span>Facebook</span>
            </a>
          )}
        </div>
      )}
    </div>
  );
}
