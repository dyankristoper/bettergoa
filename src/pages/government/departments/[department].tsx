import { Link, useParams } from 'react-router-dom';

import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  GlobeIcon,
  MailIcon,
  PhoneIcon,
  UserIcon,
} from 'lucide-react';
import { BreadcrumbTrail } from '@/components/navigation/Breadcrumb';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent } from '@/components/ui/Card';

import { toTitleCase } from '@/lib/stringUtils';
import { toTelUri } from '@/lib/utils';
import { lguLabels } from '@/lib/lguLabels';

import departmentsData from '@/data/directory/departments.json';
import mergedServicesData from '@/data/citizens-charter/merged-services.json';

export default function DepartmentDetail() {
  const { department: slug } = useParams();

  // 1. Data Lookup
  const dept = departmentsData.find(d => d.slug === slug);

  // Filter services from merged-services.json
  const associatedServices = mergedServicesData.filter(s => {
    const officeSlug = s.officeSlug;
    const slugs = Array.isArray(officeSlug)
      ? officeSlug
      : officeSlug
        ? [officeSlug]
        : [];
    return slugs.includes(slug || '');
  });

  if (!dept)
    return (
      <div
        className='text-kapwa-text-support p-20 text-center font-bold tracking-widest uppercase'
        role='alert'
      >
        Office Not Found
      </div>
    );

  const contactValue = Array.isArray(dept.trunkline)
    ? dept.trunkline[0]
    : dept.trunkline;
  const telUri = contactValue ? toTelUri(contactValue) : null;
  const officeName = toTitleCase(dept.office_name);
  const hasProfileData = Boolean(
    dept.address ||
    contactValue ||
    dept.website ||
    dept.email ||
    dept.department_head?.name
  );

  return (
    <div className='animate-in fade-in space-y-6 pb-20 duration-500'>
      <BreadcrumbTrail
        items={[
          { label: 'Home', href: '/' },
          { label: 'Departments', href: '/government/departments' },
          { label: officeName, href: `/government/departments/${dept.slug}` },
        ]}
      />

      {/* --- COMPACT IDENTITY HEADER --- */}
      <Card hover={false} className='rounded-xl p-6'>
        <div className='flex flex-wrap items-start justify-between gap-3'>
          <div className='flex min-w-0 items-start gap-3'>
            <Briefcase
              aria-hidden='true'
              className='text-kapwa-text-brand mt-1.5 h-5 w-5 shrink-0'
            />
            <h1 className='text-kapwa-text-strong min-w-0 text-2xl leading-tight font-extrabold tracking-tight break-words sm:text-4xl'>
              {officeName}
            </h1>
          </div>
          {hasProfileData && (
            <Badge variant='secondary' dot className='shrink-0'>
              Official Profile
            </Badge>
          )}
        </div>

        {/* Middle: Address */}
        {dept.address && (
          <p className='text-kapwa-text-support mt-4 text-sm'>
            {dept.address}, {lguLabels.location}
          </p>
        )}

        {/* Bottom: Contact Row */}
        {(contactValue || dept.website || dept.email) && (
          <div className='mt-4 flex flex-col gap-4 text-sm md:flex-row md:gap-6'>
            {contactValue &&
              (telUri ? (
                <a
                  href={telUri}
                  className='text-kapwa-text-support hover:text-kapwa-text-brand flex items-center gap-2 transition-colors'
                >
                  <PhoneIcon aria-hidden='true' className='h-4 w-4' />
                  <span>{contactValue}</span>
                </a>
              ) : (
                <span className='text-kapwa-text-support flex items-center gap-2'>
                  <PhoneIcon aria-hidden='true' className='h-4 w-4' />
                  <span>{contactValue}</span>
                </span>
              ))}
            {dept.website && (
              <a
                href={dept.website}
                target='_blank'
                rel='noreferrer'
                className='text-kapwa-text-support hover:text-kapwa-text-brand flex items-center gap-2 transition-colors'
              >
                <GlobeIcon aria-hidden='true' className='h-4 w-4' />
                <span>Website</span>
              </a>
            )}
            {dept.email && (
              <a
                href={`mailto:${dept.email}`}
                className='text-kapwa-text-support hover:text-kapwa-text-brand flex items-center gap-2 transition-colors'
              >
                <MailIcon aria-hidden='true' className='h-4 w-4' />
                <span>{dept.email}</span>
              </a>
            )}
          </div>
        )}
      </Card>

      {/* --- MAIN CONTENT --- */}
      <div className='space-y-6'>
        {/* Office Leadership */}
        {dept.department_head?.name && (
          <section className='space-y-2'>
            <h2 className='text-kapwa-text-strong kapwa-heading-sm pl-1'>
              Office Leadership
            </h2>
            <Card hover={false} className='rounded-xl'>
              <div className='flex flex-col gap-4 md:flex-row md:items-center md:gap-6'>
                <div className='border-kapwa-border-brand text-kapwa-text-brand bg-kapwa-bg-surface flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2'>
                  <UserIcon className='h-8 w-8' />
                </div>
                <div className='flex-1'>
                  <p className='text-kapwa-text-strong text-xl font-bold'>
                    {dept.department_head.name}
                  </p>
                  <Badge variant='secondary' className='mt-1'>
                    Department Head
                  </Badge>
                  {dept.department_head.email && (
                    <a
                      href={`mailto:${dept.department_head.email}`}
                      className='text-kapwa-text-brand mt-2 flex items-center gap-2 text-sm'
                    >
                      <MailIcon className='h-4 w-4' />
                      {dept.department_head.email}
                    </a>
                  )}
                </div>
              </div>
            </Card>
          </section>
        )}

        {/* Department Services */}
        {associatedServices.length > 0 && (
          <section className='space-y-2'>
            <h2 className='text-kapwa-text-strong kapwa-heading-sm pl-1'>
              Department Services
            </h2>
            <div className='grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3'>
              {associatedServices.map(service => (
                <Link
                  key={service.slug}
                  to={`/services/${service.slug}`}
                  className='group block'
                >
                  <Card
                    hover
                    className='hover:border-kapwa-border-brand border-kapwa-border-weak h-full shadow-xs'
                  >
                    <CardContent className='flex h-full items-center justify-between gap-3 p-4'>
                      <div className='flex min-w-0 items-center gap-3'>
                        <div className='bg-kapwa-bg-surface text-kapwa-text-brand group-hover:bg-kapwa-bg-brand-default border-kapwa-border-brand group-hover:text-kapwa-text-inverse shrink-0 rounded-lg border p-2 shadow-sm transition-colors'>
                          <CheckCircle2 className='h-5 w-5' />
                        </div>
                        <div className='min-w-0'>
                          <p className='text-kapwa-text-brand mb-0.5 truncate text-xs font-bold tracking-wide uppercase'>
                            Service
                          </p>
                          <p className='group-hover:text-kapwa-text-brand-bold text-kapwa-text-support text-sm leading-tight font-bold transition-colors'>
                            {service.plainLanguageName || service.service}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className='group-hover:text-kapwa-text-brand text-kapwa-text-support h-4 w-4 shrink-0 transition-all group-hover:translate-x-1' />
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Office Mandate */}
        <section className='space-y-2'>
          <h2 className='text-kapwa-text-strong kapwa-heading-sm pl-1'>
            Office Mandate
          </h2>
          <Card variant='default' hover={false} className='bg-kapwa-bg-surface'>
            <CardContent className='p-6'>
              <p className='text-kapwa-text-support text-sm leading-relaxed'>
                {`The ${officeName} is a frontline office of the ${lguLabels.fullName}. It is responsible for executing administrative mandates and technical functions to ensure the delivery of public services in ${lguLabels.name}.`}
              </p>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
