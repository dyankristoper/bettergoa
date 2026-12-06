import { useState } from 'react';

import { Link } from 'react-router-dom';

import { ArrowRight, Building2Icon, Globe, Phone, User2 } from 'lucide-react';

import { PageHero } from '@/components/layout/PageLayouts';
import SearchInput from '@/components/ui/SearchInput';

import { officeIcons } from '@/lib/officeIcons';
import { formatGovName, toTitleCase } from '@/lib/stringUtils';

import departmentsData from '@/data/directory/departments.json';

type Department = (typeof departmentsData)[number];

function firstTrunkline(department: Department) {
  return Array.isArray(department.trunkline)
    ? department.trunkline[0]
    : department.trunkline;
}

function DepartmentCard({ department }: { department: Department }) {
  const Icon = officeIcons[department.slug] || Building2Icon;
  const head = department.department_head?.name;
  const phone = firstTrunkline(department);

  return (
    <Link
      to={department.slug}
      aria-label={`View details for ${department.office_name}`}
      className='group border-kapwa-border-weak bg-kapwa-bg-surface hover:border-kapwa-border-brand flex h-full items-start gap-3 rounded-xl border p-4 shadow-xs transition-colors'
    >
      <div className='bg-kapwa-bg-surface text-kapwa-text-brand border-kapwa-border-brand group-hover:bg-kapwa-bg-brand-default group-hover:text-kapwa-text-inverse shrink-0 rounded-lg border p-2 transition-colors'>
        <Icon aria-hidden='true' className='h-5 w-5' />
      </div>
      <div className='min-w-0 flex-1'>
        <h2 className='group-hover:text-kapwa-text-brand text-kapwa-text-strong text-base leading-tight font-bold transition-colors'>
          {toTitleCase(formatGovName(department.office_name, 'department'))}
        </h2>
        {head && (
          <p className='text-kapwa-text-support mt-1 flex items-center gap-1.5 text-sm'>
            <User2 aria-hidden='true' className='h-3.5 w-3.5 shrink-0' />
            {toTitleCase(head)}
          </p>
        )}
        {phone && (
          <p className='text-kapwa-text-support mt-1 flex items-center gap-1.5 text-sm'>
            <Phone aria-hidden='true' className='h-3.5 w-3.5 shrink-0' />
            {phone}
          </p>
        )}
        {department.website && (
          <p className='text-kapwa-text-support mt-1 flex items-center gap-1.5 text-sm'>
            <Globe aria-hidden='true' className='h-3.5 w-3.5 shrink-0' />
            Website available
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

export default function DepartmentsIndex() {
  const [search, setSearch] = useState('');

  const filtered = departmentsData
    .filter(d => d.office_name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      const clean = (name: string) =>
        name.replace(/DEPARTMENT OF |MUNICIPAL |LOCAL /g, '');
      return clean(a.office_name).localeCompare(clean(b.office_name));
    });

  const withoutHead = filtered.filter(d => !d.department_head?.name).length;
  const withoutPhone = filtered.filter(d => !firstTrunkline(d)).length;
  const noneListed =
    withoutHead === filtered.length && withoutPhone === filtered.length;
  const someMissing = withoutHead > 0 || withoutPhone > 0;

  return (
    <>
      <PageHero
        title='Municipal Departments'
        description={`${filtered.length} active offices.`}
      >
        <SearchInput
          value={search}
          onChangeValue={setSearch}
          placeholder='Search departments...'
          className='md:w-72'
        />
      </PageHero>

      {someMissing && (
        <p className='text-kapwa-text-support mb-4 text-sm'>
          {noneListed
            ? 'Office heads and contact numbers are not published here yet.'
            : 'Some offices do not have a head or contact number listed yet.'}
        </p>
      )}

      <ul className='grid grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] gap-3'>
        {filtered.map(dept => (
          <li key={dept.slug}>
            <DepartmentCard department={dept} />
          </li>
        ))}
      </ul>
    </>
  );
}
