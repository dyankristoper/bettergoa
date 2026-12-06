import { FC, useState } from 'react';

import { Link } from 'react-router-dom';

import { Button } from '@bettergov/kapwa/button';
import {
  ArrowRightIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  GlobeIcon,
  HeartHandshakeIcon,
  MailIcon,
  MessageCircleIcon,
  UsersIcon,
} from 'lucide-react';

import { config } from '@/lib/lguConfig';
import { cn } from '@/lib/utils';
import { SEO } from '@/components/layout/SEO';

const portalName = config.portal.name;

const ContactUs: FC = () => {
  const allContactMethods = [
    {
      icon: <MailIcon className='h-8 w-8' />,
      title: 'Email Us',
      description:
        'Send us an email for general inquiries and collaboration opportunities',
      contact: config.portal.contactEmail,
      action: `mailto:${config.portal.contactEmail}`,
      color: 'bg-kapwa-bg-brand-weak text-kapwa-text-brand',
    },
    {
      icon: <MessageCircleIcon className='h-8 w-8' />,
      title: 'Discord Community',
      description:
        'Join our volunteer community for real-time discussions and support',
      contact: 'Discord',
      action: config.portal.discordUrl,
      color: 'bg-kapwa-bg-brand-weak text-kapwa-text-brand',
    },
    {
      icon: <UsersIcon className='h-8 w-8' />,
      title: 'Volunteer With Us',
      description: `Help us build better digital services for ${config.lgu.name}`,
      contact: 'Become a Volunteer',
      action: '/join-us',
      color: 'bg-kapwa-bg-brand-weak text-kapwa-text-brand',
    },
    {
      icon: <GlobeIcon className='h-8 w-8' />,
      title: 'Report Issues',
      description: 'Found a bug or have a suggestion? Open an issue on GitHub',
      contact: 'GitHub Issues',
      action: `${config.portal.githubUrl}/issues`,
      color: 'bg-kapwa-bg-brand-weak text-kapwa-text-brand',
    },
  ];
  const contactMethods = allContactMethods.filter(method => method.action);

  const faqs = [
    {
      question: `How can I volunteer for ${portalName}?`,
      answer:
        'We welcome volunteers with various skills. Check out our Join Us page to see current opportunities.',
      link: { text: 'Join Us page', href: '/join-us' },
    },
    {
      question: `Is ${portalName} affiliated with the government?`,
      answer: `No. ${portalName} is an independent, volunteer-led initiative. It is not an official LGU website; the official page of the ${config.lgu.fullName} is ${config.lgu.officialWebsite}.`,
    },
    {
      question: 'How do I report a bug or request a feature?',
      answer:
        'The best way is to open an issue on our GitHub repository. This helps us track and prioritize all requests.',
      link: {
        text: 'GitHub repository',
        href: `${config.portal.githubUrl}/issues`,
      },
    },
    {
      question: `Can I use ${portalName} content for my project?`,
      answer: `Yes. ${portalName} is released under Creative Commons CC0, meaning our content is in the public domain and can be used freely for any purpose.`,
    },
    {
      question: `Where does the data on ${portalName} come from?`,
      answer:
        'Our data is aggregated from various publicly available government sources. We use custom scripts and tools to collect, process, and display this information in a way that is easy for citizens to access and understand.',
    },
  ];

  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className='bg-kapwa-bg-surface-raised min-h-screen'>
      <SEO
        title='Contact Us'
        description='Get in touch with our volunteers, report issues, or join our community.'
        keywords={['contact', 'volunteer', 'feedback', 'support']}
      />

      <div className='container mx-auto px-4 py-8 md:py-12'>
        {/* Header Section */}
        <div className='bg-kapwa-bg-surface border-kapwa-border-weak mt-4 rounded-lg border p-6 shadow-xs md:p-8 md:py-12'>
          <div className='mx-auto max-w-4xl text-center'>
            <div className='mb-6 flex justify-center'>
              <div className='bg-kapwa-bg-brand-weak rounded-full p-4'>
                <HeartHandshakeIcon
                  aria-hidden='true'
                  className='text-kapwa-text-brand h-12 w-12'
                />
              </div>
            </div>
            <h1 className='text-kapwa-text-strong kapwa-heading-xl font-extrabold'>
              Connect with Us
            </h1>
            <p className='text-kapwa-text-support mx-auto max-w-3xl text-lg md:text-xl'>
              We&apos;re a passionate community of volunteers, developers, and
              designers dedicated to improving digital public services in{' '}
              {config.lgu.name}. Whether you have a question, a suggestion, or
              want to join our mission, we&apos;d love to hear from you.
            </p>
          </div>
        </div>

        {/* Contact Methods Grid */}
        <div
          className={cn(
            'mt-8 grid grid-cols-1 gap-6 md:grid-cols-2',
            contactMethods.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
          )}
        >
          {contactMethods.map((method, index) => (
            <div
              key={index}
              className='bg-kapwa-bg-surface border-kapwa-border-weak rounded-lg border p-6 shadow-xs transition-shadow hover:shadow-md'
            >
              <div className={`${method.color} mb-4 w-fit rounded-lg p-3`}>
                {method.icon}
              </div>
              <h2 className='text-kapwa-text-strong mb-2 text-lg font-semibold'>
                {method.title}
              </h2>
              <p className='text-kapwa-text-support mb-4 text-sm'>
                {method.description}
              </p>
              <Button
                href={method.action}
                variant='link'
                size='sm'
                rightIcon={<ArrowRightIcon className='h-4 w-4' />}
                target={method.action.startsWith('http') ? '_blank' : undefined}
                rel={
                  method.action.startsWith('http')
                    ? 'noopener noreferrer'
                    : undefined
                }
              >
                {method.contact}
              </Button>
            </div>
          ))}
        </div>

        {/* FAQ Section */}
        <div className='bg-kapwa-bg-surface mt-8 rounded-lg border p-6 shadow-xs md:p-8'>
          <div className='mx-auto max-w-4xl'>
            <div className='mb-8 text-center'>
              <h2 className='text-kapwa-text-strong mb-4 kapwa-heading-lg font-bold'>
                Frequently Asked Questions
              </h2>
              <p className='text-kapwa-text-support'>
                Find answers to common questions about {portalName}
              </p>
            </div>

            <div className='space-y-4'>
              {faqs.map((faq, index) => (
                <div key={index} className='rounded-lg border'>
                  <button
                    onClick={() => setOpenFaq(openFaq === index ? null : index)}
                    aria-expanded={openFaq === index}
                    className='flex w-full items-center justify-between p-4 text-left'
                  >
                    <h3 className='text-kapwa-text-strong flex-1 font-semibold'>
                      {faq.question}
                    </h3>
                    {openFaq === index ? (
                      <ChevronUpIcon className='text-kapwa-text-support h-5 w-5' />
                    ) : (
                      <ChevronDownIcon className='text-kapwa-text-support h-5 w-5' />
                    )}
                  </button>
                  {openFaq === index && (
                    <div className='text-kapwa-text-support p-4 pt-0 text-sm leading-relaxed'>
                      <p>
                        {faq.answer}
                        {faq.link && (
                          <>
                            {' '}
                            <Link
                              to={faq.link.href}
                              className='text-kapwa-text-link hover:text-kapwa-text-link-hover font-medium underline underline-offset-2'
                              target={
                                faq.link.href.startsWith('http')
                                  ? '_blank'
                                  : '_self'
                              }
                              rel={
                                faq.link.href.startsWith('http')
                                  ? 'noopener noreferrer'
                                  : undefined
                              }
                            >
                              {faq.link.text}
                            </Link>
                            .
                          </>
                        )}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <section className='bg-kapwa-bg-brand-default mt-8 rounded-lg p-8 text-center'>
          <h2 className='text-kapwa-text-inverse kapwa-heading-md mb-3 font-bold'>
            Get involved
          </h2>
          <p className='text-kapwa-text-inverse mx-auto mb-6 max-w-2xl text-base'>
            Join our community of volunteers building better digital services
            for {config.lgu.name}.
          </p>
          <Link
            to='/join-us'
            className='bg-kapwa-bg-surface text-kapwa-text-brand hover:bg-kapwa-bg-brand-weak inline-flex min-h-12 items-center rounded-lg px-6 py-3 font-semibold transition-colors'
          >
            Become a Volunteer
            <ArrowRightIcon aria-hidden='true' className='ml-2 h-5 w-5' />
          </Link>
        </section>
      </div>
    </div>
  );
};

export default ContactUs;
