import { Link } from 'react-router-dom';

import { format, isValid } from 'date-fns';
import {
  AlertCircle,
  BookOpenIcon,
  BriefcaseIcon,
  ClockIcon,
  DollarSignIcon,
  FileTextIcon,
  HammerIcon,
  HeartIcon,
  LeafIcon,
  LucideIcon,
  ShieldIcon,
  UsersIcon,
} from 'lucide-react';

import { Badge } from '@/components/ui/Badge';
import { Card, CardContent } from '@/components/ui/Card';

import { toTitleCase } from '@/lib/stringUtils';

import type { Service } from '@/types/servicesTypes';

// Icons
const categoryIcons: Record<string, LucideIcon> = {
  'certificates-vital-records': FileTextIcon,
  'business-licensing': BriefcaseIcon,
  'business-trade-investment': BriefcaseIcon,
  'taxation-assessment': DollarSignIcon,
  'taxation-payments': DollarSignIcon,
  'infrastructure-engineering': HammerIcon,
  'infrastructure-public-works': HammerIcon,
  'social-services': UsersIcon,
  'social-services-assistance': UsersIcon,
  'health-wellness': HeartIcon,
  'agriculture-livelihood': LeafIcon,
  'agriculture-economic-development': LeafIcon,
  'environment-waste': LeafIcon,
  'environment-natural-resources': LeafIcon,
  'education-scholarship': BookOpenIcon,
  'public-safety': ShieldIcon,
  'public-safety-security': ShieldIcon,
  'other-municipal': FileTextIcon,
};

interface ServiceCardProps {
  service: Service;
}

function serviceMetaLine(service: Service) {
  return [
    service.category.name,
    service.officeDivision ? toTitleCase(service.officeDivision) : null,
    service.classification,
    service.url ? 'Online' : null,
  ]
    .filter(Boolean)
    .join(' · ');
}

function ServiceStatus({ service }: ServiceCardProps) {
  const needsVerification = service.needsVerification === true;
  const isOfficialSource = service.source === 'citizens-charter';
  const hasValidDate =
    service.updatedAt && isValid(new Date(service.updatedAt));

  if (needsVerification) {
    return (
      <p className='text-kapwa-text-warning flex items-center gap-1.5 text-xs font-semibold'>
        <AlertCircle aria-hidden='true' className='h-3.5 w-3.5' />
        Pending Verification
      </p>
    );
  }
  if (hasValidDate) {
    return (
      <p className='text-kapwa-text-support flex items-center gap-1.5 text-xs font-semibold'>
        <ClockIcon aria-hidden='true' className='h-3.5 w-3.5' />
        {format(new Date(service.updatedAt!), 'MMM yyyy')}
      </p>
    );
  }
  if (isOfficialSource) return null;
  return (
    <p className='text-kapwa-text-support flex items-center gap-1.5 text-xs italic'>
      <span
        aria-hidden='true'
        className='bg-kapwa-text-support h-1.5 w-1.5 shrink-0 rounded-full'
      />
      Unverified
    </p>
  );
}

export default function ServiceCard({ service }: ServiceCardProps) {
  const CategoryIcon = categoryIcons[service.category.slug] || FileTextIcon;
  const isOfficialSource = service.source === 'citizens-charter';
  const title = service.plainLanguageName || service.service;

  return (
    <Link
      to={`/services/${service.slug}`}
      className='group'
      data-testid='service-card'
      data-service-slug={service.slug}
      aria-label={`View details for ${title}`}
    >
      <Card
        hover
        className='border-kapwa-border-weak flex h-full flex-col shadow-sm'
      >
        <CardContent className='flex h-full flex-col gap-3 p-5'>
          <div className='flex items-start justify-between gap-2'>
            <div className='bg-kapwa-bg-surface text-kapwa-text-brand border-kapwa-border-brand rounded-xl border p-2.5 shadow-xs'>
              <CategoryIcon aria-hidden='true' className='h-5 w-5' />
            </div>
            <Badge variant={isOfficialSource ? 'success' : 'secondary'} dot>
              {isOfficialSource ? 'Official' : 'Community'}
            </Badge>
          </div>

          <div className='flex-1'>
            <h2 className='group-hover:text-kapwa-text-brand text-kapwa-text-strong mb-1 text-base leading-snug font-bold transition-colors'>
              {title}
            </h2>
            <p className='text-kapwa-text-support text-sm leading-snug'>
              {serviceMetaLine(service)}
            </p>
          </div>

          <ServiceStatus service={service} />
        </CardContent>
      </Card>
    </Link>
  );
}
