import { Link } from 'react-router-dom';

import { Button } from '@bettergov/kapwa/button';
import { ArrowRightIcon, HomeIcon } from 'lucide-react';

import { SEO } from '@/components/layout/SEO';

const SUGGESTED_PAGES = [
  { label: 'Services', href: '/services' },
  { label: 'Government', href: '/government' },
  { label: 'Search', href: '/search' },
];

export default function NotFound() {
  return (
    <div className='bg-kapwa-bg-surface min-h-[70vh]'>
      <SEO
        title='Page not found'
        description='The page you are looking for could not be found.'
        keywords={['Not Found', '404', 'Page Not Found']}
        noIndex
      />

      <div className='container mx-auto max-w-2xl px-4 py-16 md:py-24'>
        <h1 className='text-kapwa-text-strong kapwa-heading-xl mb-4 font-extrabold'>
          Page not found
        </h1>
        <p className='text-kapwa-text-support mb-8 text-lg leading-relaxed'>
          The page you are looking for does not exist or may have moved. Check
          the address, or go to one of these pages:
        </p>

        <nav aria-label='Suggested pages' className='mb-10'>
          <ul className='border-kapwa-border-weak divide-kapwa-border-weak divide-y rounded-xl border'>
            {SUGGESTED_PAGES.map(page => (
              <li key={page.href}>
                <Link
                  to={page.href}
                  className='text-kapwa-text-brand hover:bg-kapwa-bg-brand-weak flex min-h-12 items-center justify-between px-4 py-3 font-semibold transition-colors'
                >
                  {page.label}
                  <ArrowRightIcon aria-hidden='true' className='h-4 w-4' />
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className='flex flex-col gap-3 sm:flex-row'>
          <Link
            to='/'
            className='bg-kapwa-bg-brand-default text-kapwa-text-inverse hover:bg-kapwa-bg-brand-hover active:bg-kapwa-bg-brand-active inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-6 py-3 font-semibold transition-colors'
          >
            <HomeIcon aria-hidden='true' className='h-5 w-5' />
            Return to Homepage
          </Link>
          <Button
            variant='outline'
            size='lg'
            onClick={() => window.history.back()}
          >
            Go Back
          </Button>
        </div>
      </div>
    </div>
  );
}
