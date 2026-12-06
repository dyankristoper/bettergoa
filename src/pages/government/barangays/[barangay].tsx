import { Link, useParams } from 'react-router-dom';

import {
  ArrowLeft,
  Briefcase,
  ExternalLink,
  GraduationCapIcon,
  UsersIcon,
} from 'lucide-react';

import { BarangayHeader } from '@/components/government/BarangayHeader';
import {
  OfficialCard,
  PunongBarangayCard,
} from '@/components/government/OfficialCard';
import { BreadcrumbTrail } from '@/components/navigation/Breadcrumb';

import { config } from '@/lib/lguConfig';
import { lguLabels } from '@/lib/lguLabels';
import { toTitleCase } from '@/lib/stringUtils';

import type { Barangay, DirectoryOfficial } from '@/types/directoryTypes';

import barangaysJson from '@/data/directory/barangays.json';

const barangaysData = barangaysJson as Barangay[];

function groupOfficials(officials: DirectoryOfficial[] = []) {
  const withRole = (keyword: string) =>
    officials.filter(o => o.role.includes(keyword));

  return {
    punongBarangay: withRole('Punong Barangay')[0],
    kagawads: withRole('SB Member'),
    skOfficials: withRole('SK'),
    secretary: withRole('Secretary')[0],
    treasurer: withRole('Treasurer')[0],
  };
}

const noticeLinkClass =
  'text-kapwa-text-link hover:text-kapwa-text-link-hover inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline underline-offset-2';

function BarangayNoDataNotice() {
  return (
    <section className='bg-kapwa-bg-surface-raised border-kapwa-border-weak rounded-xl border p-6'>
      <p className='text-kapwa-text-strong text-base font-semibold'>
        Detailed information for this barangay is not available yet.
      </p>
      <div className='mt-3 flex flex-col gap-x-6 sm:flex-row sm:flex-wrap'>
        <Link to='/government/barangays' className={noticeLinkClass}>
          <ArrowLeft aria-hidden='true' className='h-4 w-4' />
          Back to all barangays
        </Link>
        <a
          href={config.lgu.officialWebsite}
          target='_blank'
          rel='noopener noreferrer'
          className={noticeLinkClass}
        >
          {lguLabels.name} Official Page
          <ExternalLink aria-hidden='true' className='h-4 w-4' />
        </a>
        <Link to='/contact' className={noticeLinkClass}>
          Contact us
        </Link>
      </div>
    </section>
  );
}

export default function BarangayDetail() {
  const { barangay: slug } = useParams();
  const barangay = barangaysData.find(b => b.slug === slug);

  if (!barangay)
    return <div className='p-20 text-center'>Barangay not found</div>;

  const { punongBarangay, kagawads, skOfficials, secretary, treasurer } =
    groupOfficials(barangay.officials);
  const hasOfficials = (barangay.officials?.length ?? 0) > 0;
  const hasAdministration = Boolean(secretary || treasurer);
  const hasProfileData = Boolean(
    barangay.address || barangay.trunkline || barangay.website
  );
  const barangayName = toTitleCase(
    barangay.barangay_name.replace('BARANGAY ', '')
  );

  return (
    <div className='animate-in fade-in space-y-6 pb-20 duration-500'>
      <BreadcrumbTrail
        items={[
          { label: 'Home', href: '/' },
          { label: 'Barangays', href: '/government/barangays' },
          {
            label: barangayName,
            href: `/government/barangays/${barangay.slug}`,
          },
        ]}
      />

      {/* --- COMPACT IDENTITY HEADER --- */}
      <BarangayHeader barangay={barangay} />

      {/* --- OFFICIALS SECTION (Unified) --- */}
      {!hasOfficials && !hasProfileData && <BarangayNoDataNotice />}

      <div className='space-y-6'>
        {hasOfficials && (
          <div className='border-kapwa-border-weak flex items-center gap-2 border-b pb-3'>
            <UsersIcon
              aria-hidden='true'
              className='text-kapwa-text-support h-4 w-4'
            />
            <h2
              id='officials-heading'
              className='kapwa-heading-md text-kapwa-text-strong'
            >
              Barangay Officials
            </h2>
          </div>
        )}

        {/* Punong Barangay */}
        {punongBarangay && (
          <section className='space-y-2'>
            <h3 className='text-kapwa-text-strong kapwa-heading-sm pl-1'>
              Chief Executive
            </h3>
            <PunongBarangayCard official={punongBarangay} />
          </section>
        )}

        {kagawads.length > 0 && (
          <section className='space-y-2'>
            <h3 className='text-kapwa-text-strong kapwa-heading-sm pl-1'>
              Sangguniang Barangay
            </h3>
            <div className='grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3'>
              {kagawads.map(kagawad => (
                <OfficialCard
                  key={kagawad.name}
                  official={kagawad}
                  role='Barangay Kagawad'
                  icon={UsersIcon}
                />
              ))}
            </div>
          </section>
        )}

        {skOfficials.length > 0 && (
          <section className='space-y-2'>
            <h3 className='text-kapwa-text-strong kapwa-heading-sm pl-1'>
              Sangguniang Kabataan
            </h3>
            <div className='grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3'>
              {skOfficials.map(sk => (
                <OfficialCard
                  key={sk.name}
                  official={sk}
                  role={sk.role.replace('SK ', '')}
                  icon={GraduationCapIcon}
                />
              ))}
            </div>
          </section>
        )}

        {hasAdministration && (
          <section className='space-y-2'>
            <h3 className='text-kapwa-text-strong kapwa-heading-sm pl-1'>
              Barangay Administration
            </h3>
            <div className='grid grid-cols-1 gap-3 md:grid-cols-2'>
              {secretary && (
                <OfficialCard
                  official={secretary}
                  role='Barangay Secretary'
                  icon={Briefcase}
                />
              )}
              {treasurer && (
                <OfficialCard
                  official={treasurer}
                  role='Barangay Treasurer'
                  icon={Briefcase}
                />
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
