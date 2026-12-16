import { FC } from 'react';

import { Link } from 'react-router-dom';

import {
  SiDiscord,
  SiFacebook,
  SiGithub,
  SiInstagram,
  SiYoutube,
} from '@icons-pack/react-simple-icons';
import { useTranslation } from 'react-i18next';

import { config } from '@/lib/lguConfig';

import { footerNavigation } from '../../data/navigation';

const footerLinkClass =
  'text-kapwa-text-inverse-subtle hover:text-kapwa-text-inverse rounded-sm text-sm transition-colors hover:underline';

export const Footer: FC = () => {
  const { t } = useTranslation('common');

  const getSocialIcon = (label: string) => {
    switch (label) {
      case 'Facebook':
        return <SiFacebook className='w-5 h-5' />;
      case 'Instagram':
        return <SiInstagram className='w-5 h-5' />;
      case 'YouTube':
        return <SiYoutube className='w-5 h-5' />;
      case 'Discord':
        return <SiDiscord className='w-5 h-5' />;
      case 'GitHub':
        return <SiGithub className='w-5 h-5' />;
      default:
        return null;
    }
  };

  const year = new Date().getFullYear();

  return (
    <footer className='bg-kapwa-bg-surface-bold text-kapwa-text-inverse selection:bg-kapwa-bg-brand-default selection:text-kapwa-text-inverse [&_:focus-visible]:outline-kapwa-orange-400'>
      <div className='container mx-auto px-4 pt-16 pb-12'>
        <div className='grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6'>
          <div className='col-span-2 space-y-6 md:col-span-3 lg:col-span-2'>
            <div className='flex items-center'>
              <img
                src={config.portal.logoWhitePath}
                alt=''
                width={48}
                height={48}
                className='mr-4 h-12 w-12'
              />
              <div>
                <img
                  src={config.portal.wordmarkWhitePath}
                  alt={config.portal.footerBrandName}
                  height={24}
                  className='h-6 w-auto'
                />
                <div className='text-kapwa-text-inverse-subtle kapwa-body-xs-default'>
                  {config.portal.footerTagline}
                </div>
              </div>
            </div>
            <p className='text-kapwa-text-inverse-subtle max-w-sm text-sm leading-relaxed'>
              An open-source initiative providing transparent access to
              municipal services, local legislation, and public data for the
              people of {config.lgu.name}.
            </p>
            <ul className='-ml-2 flex gap-2'>
              {footerNavigation.socialLinks.map(link => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    aria-label={`${link.label} (opens in a new tab)`}
                    className='text-kapwa-text-inverse-subtle hover:text-kapwa-text-inverse flex h-10 w-10 items-center justify-center rounded-md transition-colors'
                    target='_blank'
                    rel='noopener noreferrer'
                  >
                    {getSocialIcon(link.label)}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {footerNavigation.mainSections.map(section => (
            <div key={section.title} className='col-span-1'>
              <h3 className='text-kapwa-text-inverse kapwa-label-sm mb-4'>
                {section.title}
              </h3>
              <ul className='space-y-3'>
                {section.links.map(link => (
                  <li key={link.href}>
                    {link.href.startsWith('http') ? (
                      <a
                        href={link.href}
                        target='_blank'
                        rel='noopener noreferrer'
                        className={footerLinkClass}
                      >
                        {link.label}
                        <span className='sr-only'> (opens in a new tab)</span>
                      </a>
                    ) : (
                      <Link to={link.href} className={footerLinkClass}>
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className='mt-20 flex justify-center'>
          <div className='border-kapwa-border-strong inline-flex flex-col items-center gap-2 rounded-full border px-6 py-4 text-center md:flex-row md:gap-4'>
            <p className='text-kapwa-text-inverse-subtle text-xs font-medium md:text-sm'>
              Built by the community for the community.
            </p>
            <span
              aria-hidden='true'
              className='bg-kapwa-border-strong hidden h-1 w-1 rounded-full md:block'
            />
            <p className='text-xs font-bold md:text-sm'>
              Cost to the People of {config.lgu.name} ={' '}
              <span className='text-kapwa-orange-300'>₱0</span>
            </p>
          </div>
        </div>

        <div className='border-kapwa-border-strong mt-16 flex flex-col items-center justify-between gap-6 border-t pt-8 md:flex-row'>
          <p className='text-kapwa-text-inverse-subtle kapwa-body-xs-default text-center md:text-left'>
            {t('footer.copyright', { year })}
          </p>
          <ul className='flex gap-6'>
            <li>
              <a
                href={config.portal.githubUrl}
                target='_blank'
                rel='noopener noreferrer'
                className={footerLinkClass}
              >
                GitHub
                <span className='sr-only'> (opens in a new tab)</span>
              </a>
            </li>
            <li>
              <Link to='/sitemap' className={footerLinkClass}>
                Sitemap
              </Link>
            </li>
            <li>
              <Link to='/accessibility' className={footerLinkClass}>
                Accessibility
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
};
