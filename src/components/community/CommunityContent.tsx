import {
  BuildingIcon,
  GlobeIcon,
  HeartIcon,
  ServerIcon,
  StarIcon,
  UsersIcon,
} from 'lucide-react';

import { cn } from '@/lib/utils';

const PROVISIONS = [
  {
    icon: ServerIcon,
    title: 'Infrastructure & Tools',
    desc: 'Servers, AI credits, development tools, and more.',
  },
  {
    icon: UsersIcon,
    title: 'Tech Hackathons',
    desc: 'Regular events to collaborate and build together',
  },
  {
    icon: GlobeIcon,
    title: 'Data & APIs',
    desc: 'Access to government data and API endpoints',
  },
  {
    icon: HeartIcon,
    title: 'Find Your Team',
    desc: 'Connect with the right people and resource persons',
  },
  {
    icon: StarIcon,
    title: 'Industry Mentorship',
    desc: 'Guidance from seasoned tech and startup veterans',
  },
  {
    icon: BuildingIcon,
    title: 'Office Space',
    desc: 'Physical workspace for collaboration and meetings',
  },
];

export function ProvisionsList({ className }: { className?: string }) {
  return (
    <ul
      className={cn(
        'grid grid-cols-1 gap-x-8 gap-y-5 text-left sm:grid-cols-2',
        className
      )}
    >
      {PROVISIONS.map(item => (
        <li key={item.title} className='flex gap-3'>
          <item.icon
            aria-hidden='true'
            className='text-kapwa-text-brand mt-0.5 h-5 w-5 shrink-0'
          />
          <div>
            <h3 className='text-kapwa-text-strong text-base font-semibold'>
              {item.title}
            </h3>
            <p className='text-kapwa-text-support text-sm leading-relaxed'>
              {item.desc}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

const COMMITMENT = [
  'Everyone can contribute in their own way, no matter how small. We work together in the open: community-run and open source.',
  'We are committed to putting time, resources, and money into this initiative, and to keep building open source, public, high-quality sites.',
  'We are always looking for people who can help.',
];

export function CommitmentText({ className }: { className?: string }) {
  return (
    <>
      {COMMITMENT.map(paragraph => (
        <p key={paragraph} className={className}>
          {paragraph}
        </p>
      ))}
    </>
  );
}
