import { FC, ReactNode } from 'react';

import { Link } from 'react-router-dom';

import {
  Briefcase,
  Building2,
  ChevronRight,
  FileCheck,
  FileText,
  Globe,
  Home,
} from 'lucide-react';

import { SEO } from '@/components/layout/SEO';
import serviceCategories from '@/data/service_categories.json';
import {
  showFinancialReports,
  showStandingCommittees,
} from '@/lib/dataAvailability';
import { config } from '@/lib/lguConfig';

interface SitemapSection {
  title: string;
  icon: ReactNode;
  links: {
    title: string;
    url: string;
    description?: string;
  }[];
}

function buildSitemapSections(): SitemapSection[] {
  const sections: SitemapSection[] = [
    {
      title: 'Main Pages',
      icon: <Home className='w-5 h-5' />,
      links: [
        { title: 'Home', url: '/', description: 'Main landing page' },
        {
          title: 'About',
          url: '/about',
          description: `About ${config.portal.name}`,
        },
        {
          title: 'Contact Us',
          url: '/contact',
          description: 'Get in touch with the portal team',
        },
        {
          title: 'Join Us',
          url: '/join-us',
          description: 'Volunteer and help build the portal',
        },
        {
          title: 'Ideas',
          url: '/ideas',
          description: 'Suggest features and improvements',
        },
        {
          title: 'Accessibility',
          url: '/accessibility',
          description: 'Accessibility statement and features',
        },
        {
          title: 'Terms of Service',
          url: '/terms-of-service',
          description: 'Terms for using this portal',
        },
        {
          title: 'Search',
          url: '/search',
          description: 'Search municipal services',
        },
      ],
    },
    {
      title: 'Government',
      icon: <Building2 className='w-5 h-5' />,
      links: [
        {
          title: 'Elected Officials',
          url: '/government/elected-officials',
          description: `Elected officials of ${config.lgu.fullName}`,
        },
        ...(showStandingCommittees()
          ? [
              {
                title: 'Municipal Committees',
                url: '/government/elected-officials/committees',
                description: 'Sangguniang Bayan committees',
              },
            ]
          : []),
        {
          title: 'Departments',
          url: '/government/departments',
          description: 'Municipal departments and offices',
        },
        {
          title: 'Barangays',
          url: '/government/barangays',
          description: 'Barangay directory',
        },
      ],
    },
    {
      title: 'Services',
      icon: <Briefcase className='w-5 h-5' />,
      links: [
        {
          title: 'All Services',
          url: '/services',
          description: 'Browse all municipal services',
        },
        ...serviceCategories.categories.map(category => ({
          title: category.name,
          url: `/services?category=${category.slug}`,
        })),
      ],
    },
    {
      title: 'Data Services',
      icon: <Globe className='w-5 h-5' />,
      links: [
        {
          title: 'Weather',
          url: '/data/weather',
          description: 'Current weather conditions',
        },
        {
          title: 'Foreign Exchange Rates',
          url: '/data/forex',
          description: 'Latest foreign exchange rates',
        },
      ],
    },
  ];

  if (config.features.transparency) {
    sections.push({
      title: 'Transparency',
      icon: <FileCheck className='w-5 h-5' />,
      links: [
        { title: 'Transparency Portal', url: '/transparency' },
        ...(showFinancialReports()
          ? [{ title: 'Financial Reports', url: '/transparency/financial' }]
          : []),
        { title: 'Procurement', url: '/transparency/procurement' },
        { title: 'DPWH Projects', url: '/transparency/infrastructure' },
      ],
    });
  }

  if (config.features.statistics) {
    sections.push({
      title: 'Statistics',
      icon: <FileText className='w-5 h-5' />,
      links: [
        { title: 'Demographics', url: '/statistics/population' },
        { title: 'Competitiveness', url: '/statistics/competitiveness' },
        { title: 'Municipal Income', url: '/statistics/municipal-income' },
      ],
    });
  }

  if (config.features.openLGU) {
    sections.push({
      title: 'OpenLGU',
      icon: <FileText className='w-5 h-5' />,
      links: [
        { title: 'Legislation', url: '/openlgu' },
        { title: 'Officials', url: '/openlgu/officials' },
        { title: 'Terms', url: '/openlgu/terms' },
      ],
    });
  }

  if (config.portal.discordUrl) {
    sections[0].links.push({
      title: 'Discord',
      url: '/discord',
      description: 'Join the community Discord',
    });
  }

  return sections;
}

const SitemapPage: FC = () => {
  const sitemapSections = buildSitemapSections();

  return (
    <div className='py-12 min-h-screen bg-kapwa-bg-surface-raised'>
      <SEO
        title='Sitemap'
        description='Complete sitemap — find all pages and services available on this portal.'
        keywords={[
          'sitemap',
          'navigation',
          'government services',
          'goa government',
          'website map',
        ]}
      />

      <div className='container mx-auto px-4 py-8 md:py-12'>
        <div className='mx-auto max-w-5xl'>
          <div className='overflow-hidden rounded-xl bg-kapwa-bg-surface shadow-xs'>
            <div className='p-6 border-b border-kapwa-border-weak md:p-8'>
              <h1 className='text-kapwa-text-strong kapwa-heading-xl font-extrabold'>
                Sitemap
              </h1>
              <p className='mt-2 text-kapwa-text-support'>
                A complete guide to all pages and services available on{' '}
                {config.portal.name}
              </p>
            </div>

            <div className='p-6 md:p-8'>
              <div className='space-y-12'>
                {sitemapSections.map((section, index) => (
                  <div key={index}>
                    <div className='flex items-center mb-4'>
                      <div className='p-2 mr-3 rounded-md bg-kapwa-bg-surface text-kapwa-text-brand'>
                        {section.icon}
                      </div>
                      <h2 className='text-xl font-bold text-kapwa-text-strong'>
                        {section.title}
                      </h2>
                    </div>

                    <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3'>
                      {section.links.map((link, linkIndex) => (
                        <Link
                          key={linkIndex}
                          to={link.url}
                          className='flex flex-col p-4 rounded-lg border transition-colors group hover:border-kapwa-border-brand hover:bg-kapwa-bg-surface-brand border-kapwa-border-weak'
                        >
                          <div className='flex justify-between items-center mb-2'>
                            <h3 className='font-medium group-hover:text-kapwa-text-brand text-kapwa-text-strong'>
                              {link.title}
                            </h3>
                            <ChevronRight className='w-4 h-4 group-hover:text-kapwa-text-link text-kapwa-text-support' />
                          </div>
                          {link.description && (
                            <p className='text-sm text-kapwa-text-support'>
                              {link.description}
                            </p>
                          )}
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className='mt-8 text-sm text-center text-kapwa-text-support'>
            <p>
              Can&apos;t find what you&apos;re looking for? Try using our{' '}
              <Link
                to='/search'
                className='text-kapwa-text-brand hover:underline'
              >
                search feature
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SitemapPage;
