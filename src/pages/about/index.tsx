import { FC } from 'react';

import { Link } from 'react-router-dom';

import { LightbulbIcon, MessageCircleIcon } from 'lucide-react';
import { SEO } from '@/components/layout/SEO';
import { useTranslation } from 'react-i18next';

import {
  CommitmentText,
  ProvisionsList,
} from '@/components/community/CommunityContent';
import { config } from '@/lib/lguConfig';

const sectionHeadingClass = 'text-kapwa-text-strong mb-4 text-2xl font-bold';
const bodyClass = 'text-kapwa-text-support mb-4 text-base leading-relaxed';
const inlineLinkClass =
  'text-kapwa-text-link hover:text-kapwa-text-link-hover mx-1 underline underline-offset-2';
const ctaBaseClass =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-6 py-3 font-semibold transition-colors';
const ctaPrimaryClass = `${ctaBaseClass} bg-kapwa-bg-surface text-kapwa-text-brand hover:bg-kapwa-bg-brand-weak`;
const ctaSecondaryClass = `${ctaBaseClass} border-kapwa-border-inverse text-kapwa-text-inverse hover:bg-kapwa-bg-brand-hover border`;

const AboutPage: FC = () => {
  const { t } = useTranslation('about');
  return (
    <div className='bg-kapwa-bg-surface-raised min-h-screen'>
      <SEO
        title='About'
        description='A volunteer-led tech initiative committed to creating civic tech projects aimed at making government more transparent, efficient, and accessible to citizens.'
        keywords={[
          'government projects',
          'civic tech',
          'transparency',
          'accountability',
          'innovation',
        ]}
      />
      <div className='container mx-auto px-4 py-8 md:py-12'>
        <div className='bg-kapwa-bg-surface border-kapwa-border-weak mt-4 rounded-lg border p-6 shadow-xs md:px-8 md:py-16'>
          <div className='mx-auto max-w-3xl'>
            <h1 className='text-kapwa-text-strong kapwa-heading-xl mb-8 font-extrabold'>
              {t('title')}
            </h1>

            <section className='mb-10'>
              <h2 className={sectionHeadingClass}>{t('mission.title')}</h2>
              <p className={bodyClass}>
                {config.portal.name} is a{' '}
                <strong>volunteer-led tech initiative</strong> committed to
                creating civic tech projects aimed at making government more
                transparent, efficient, and accessible to citizens.
              </p>
              <p className={bodyClass}>
                Our goal is to support, promote, consolidate, and empower
                citizen builders.
              </p>
            </section>

            <section className='mb-10'>
              <h2 className={sectionHeadingClass}>{t('mission.goalsIntro')}</h2>
              <ul className='text-kapwa-text-support list-disc space-y-2 pl-6 text-base leading-relaxed'>
                {(
                  t('mission.goalsList', { returnObjects: true }) as string[]
                ).map((goal: string, index: number) => (
                  <li key={index}>{goal}</li>
                ))}
              </ul>
            </section>

            <section className='mb-10'>
              <h2 className={sectionHeadingClass}>
                What BetterGov.ph Provides
              </h2>
              <p className={bodyClass}>
                {config.portal.name} is a community project under BetterGov.ph,
                which supports citizen builders with:
              </p>
              <ProvisionsList />
            </section>

            <section className='mb-10'>
              <h2 className={sectionHeadingClass}>{t('whyBuilding.title')}</h2>
              <p className={bodyClass}>
                {t('whyBuilding.intro')}
                <a href='https://www.gov.ph' className={inlineLinkClass}>
                  {t('whyBuilding.govPhLink')}
                </a>
                {t('whyBuilding.challenges')}
              </p>
              <ul className='text-kapwa-text-support mb-4 list-disc space-y-2 pl-6 text-base leading-relaxed'>
                {(
                  t('whyBuilding.challengesList', {
                    returnObjects: true,
                  }) as string[]
                ).map((challenge: string, index: number) => (
                  <li key={index}>{challenge}</li>
                ))}
              </ul>
              <p className={bodyClass}>{t('whyBuilding.conclusion')}</p>
            </section>

            <section className='mb-10'>
              <h2 className={sectionHeadingClass}>Our Commitment</h2>
              <CommitmentText className={bodyClass} />
            </section>

            <section>
              <h2 className={sectionHeadingClass}>{t('license.title')}</h2>
              <p className={bodyClass}>
                {t('license.description')}
                <a
                  href='https://creativecommons.org/publicdomain/zero/1.0/'
                  className={inlineLinkClass}
                >
                  {t('license.ccLink')}
                </a>
                {t('license.explanation')}
              </p>
            </section>

            <section className='bg-kapwa-bg-brand-default mt-12 rounded-lg p-8 text-center'>
              <h2 className='text-kapwa-text-inverse mb-3 text-2xl font-bold'>
                Get involved
              </h2>
              <p className='text-kapwa-text-inverse mx-auto mb-6 max-w-2xl text-base'>
                Have a question, or want to help? Contact us or join as a
                volunteer.
              </p>
              <div className='flex flex-col justify-center gap-3 sm:flex-row'>
                <Link to='/contact' className={ctaPrimaryClass}>
                  <MessageCircleIcon aria-hidden='true' className='h-5 w-5' />
                  Contact us
                </Link>
                <Link to='/join-us' className={ctaSecondaryClass}>
                  <LightbulbIcon aria-hidden='true' className='h-5 w-5' />
                  Join Us
                </Link>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
