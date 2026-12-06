import { FC } from 'react';

import { Button } from '@bettergov/kapwa/button';
import { ArrowRightIcon, LightbulbIcon, MessageCircleIcon } from 'lucide-react';

import {
  CommitmentText,
  ProvisionsList,
} from '@/components/community/CommunityContent';
import { SEO } from '@/components/layout/SEO';

import { config } from '@/lib/lguConfig';

const lightButtonClass =
  'bg-kapwa-bg-surface text-kapwa-text-brand hover:bg-kapwa-bg-brand-weak rounded-lg px-8';
const outlineInverseButtonClass =
  'text-kapwa-text-inverse border-kapwa-border-inverse hover:bg-kapwa-bg-brand-hover rounded-lg border-2 bg-transparent px-8';
const sectionHeadingClass =
  'text-kapwa-text-strong mb-4 kapwa-heading-lg font-bold';
const bodyClass = 'text-kapwa-text-support mb-4 text-lg leading-relaxed';

const JoinUs: FC = () => {
  const discordUrl = config.portal.discordUrl;

  return (
    <div className='bg-kapwa-bg-surface min-h-screen'>
      <SEO
        title='Join Us'
        description='A volunteer-led civic tech initiative building open-source tools to make government more transparent, efficient, and accessible.'
      />

      <section className='bg-kapwa-bg-brand-default text-kapwa-text-inverse'>
        <div className='container mx-auto px-4 py-16 md:py-20'>
          <div className='mx-auto max-w-3xl text-center'>
            <h1 className='text-kapwa-text-inverse kapwa-heading-xl mb-4 font-extrabold'>
              Join the {config.portal.name} community
            </h1>
            <p className='text-kapwa-text-inverse mb-8 text-lg leading-relaxed'>
              We&apos;re building <strong>{config.portal.name}</strong>, a
              community-powered portal of the {config.lgu.fullName}, to make
              government transparent, efficient, and accessible.
            </p>
            <div className='flex flex-col justify-center gap-4 sm:flex-row'>
              {discordUrl && (
                <Button
                  href={discordUrl}
                  target='_blank'
                  rel='noopener noreferrer'
                  variant='secondary'
                  size='lg'
                  leftIcon={<MessageCircleIcon className='h-5 w-5' />}
                  className={lightButtonClass}
                >
                  Join Our Discord
                </Button>
              )}
              <Button
                href='#mission'
                variant='outline'
                size='lg'
                rightIcon={<ArrowRightIcon className='h-5 w-5' />}
                className={outlineInverseButtonClass}
              >
                Learn More
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section id='mission' className='py-16 md:py-20'>
        <div className='container mx-auto max-w-3xl px-4'>
          <h2 className={sectionHeadingClass}>Our Mission</h2>
          <p className={bodyClass}>
            {config.portal.name} is a{' '}
            <strong>volunteer-led tech initiative</strong> committed to creating
            civic tech projects aimed at making government more transparent,
            efficient, and accessible to citizens.
          </p>
          <p className={bodyClass}>
            Our goal is to support, promote, consolidate, and empower citizen
            builders.
          </p>
        </div>
      </section>

      <section className='bg-kapwa-bg-surface-raised py-16 md:py-20'>
        <div className='container mx-auto max-w-3xl px-4'>
          <h2 className={sectionHeadingClass}>What BetterGov.ph Provides</h2>
          <p className={`${bodyClass} mb-8`}>
            {config.portal.name} is a community project under BetterGov.ph,
            which supports citizen builders with:
          </p>
          <ProvisionsList />
        </div>
      </section>

      <section className='py-16 md:py-20'>
        <div className='container mx-auto max-w-3xl px-4'>
          <h2 className={sectionHeadingClass}>Our Commitment</h2>
          <CommitmentText className={bodyClass} />
        </div>
      </section>

      <section className='bg-kapwa-bg-brand-default py-16 md:py-20'>
        <div className='container mx-auto px-4 text-center'>
          <div className='mx-auto max-w-3xl'>
            <h2 className='text-kapwa-text-inverse kapwa-heading-lg mb-4 font-bold'>
              Get involved
            </h2>
            <p className='text-kapwa-text-inverse mb-8 text-lg'>
              Join our community of volunteers and help build better public
              websites for {config.lgu.name}.
            </p>

            <div className='flex flex-col items-center justify-center gap-4 sm:flex-row'>
              {discordUrl && (
                <Button
                  href={discordUrl}
                  target='_blank'
                  rel='noopener noreferrer'
                  variant='secondary'
                  size='lg'
                  leftIcon={<MessageCircleIcon className='h-5 w-5' />}
                  className={lightButtonClass}
                >
                  Join Our Discord Community
                </Button>
              )}

              <Button
                href='/ideas'
                variant='outline'
                size='lg'
                leftIcon={<LightbulbIcon className='h-5 w-5' />}
                className={outlineInverseButtonClass}
              >
                Explore Project Ideas
              </Button>
            </div>

            <p className='text-kapwa-text-inverse mt-8 text-sm'>
              Open source · Community-driven · Built for {config.lgu.name}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default JoinUs;
