import { useCallback, useEffect, useState } from 'react';

import {
  Database,
  HeartHandshake,
  Languages,
  Layers,
  Megaphone,
  Palette,
  type LucideIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router-dom';

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/Dialog';
import { config } from '@/lib/lguConfig';

export const COLLABORATORS_MODAL_STORAGE_KEY =
  'bettergoa:collaborators-modal-dismissed';
export const COLLABORATORS_MODAL_DELAY_MS = 2500;

const EXCLUDED_PATH_PREFIXES = ['/join-us', '/about', '/admin'];

const SKILLS: { key: string; icon: LucideIcon }[] = [
  { key: 'writers', icon: Megaphone },
  { key: 'design', icon: Palette },
  { key: 'research', icon: Database },
  { key: 'translation', icon: Languages },
  { key: 'serviceGuides', icon: Layers },
  { key: 'outreach', icon: HeartHandshake },
];

function isExcludedPath(pathname: string): boolean {
  return EXCLUDED_PATH_PREFIXES.some(
    prefix => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

function hasBeenDismissed(): boolean {
  try {
    return (
      window.localStorage.getItem(COLLABORATORS_MODAL_STORAGE_KEY) !== null
    );
  } catch {
    return true;
  }
}

function persistDismissal(): void {
  try {
    window.localStorage.setItem(COLLABORATORS_MODAL_STORAGE_KEY, '1');
  } catch {
    // Storage unavailable (private mode, quota): the modal simply may reappear.
  }
}

function useCollaboratorsModal() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const eligible = !isExcludedPath(pathname);

  useEffect(() => {
    if (!eligible || hasBeenDismissed()) {
      setOpen(false);
      return;
    }
    const timer = window.setTimeout(
      () => setOpen(true),
      COLLABORATORS_MODAL_DELAY_MS
    );
    return () => window.clearTimeout(timer);
  }, [eligible]);

  const dismiss = useCallback(() => {
    persistDismissal();
    setOpen(false);
  }, []);

  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (!next) dismiss();
    },
    [dismiss]
  );

  return { open, dismiss, handleOpenChange };
}

const primaryButtonClass =
  'bg-kapwa-bg-brand-default hover:bg-kapwa-bg-brand-hover text-kapwa-text-inverse inline-flex items-center justify-center rounded-lg px-3 py-2.5 text-center text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kapwa-border-brand sm:px-5';

const secondaryButtonClass =
  'border-kapwa-border-brand text-kapwa-text-brand hover:bg-kapwa-bg-brand-weak inline-flex items-center justify-center rounded-lg border px-3 py-2.5 text-center text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kapwa-border-brand sm:px-5';

export function CollaboratorsModal() {
  const { t } = useTranslation('common');
  const { open, dismiss, handleOpenChange } = useCollaboratorsModal();

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className='text-kapwa-text-inverse max-h-[90dvh] max-w-xl gap-0! overflow-y-auto p-0! motion-reduce:animate-none motion-reduce:transition-none sm:rounded-2xl'
        aria-describedby='collaborators-modal-description'
      >
        <div className='from-kapwa-brand-950 via-kapwa-brand-800 to-kapwa-brand-600 text-kapwa-text-inverse bg-gradient-to-br px-6 pt-8 pb-6 text-center'>
          <img
            src='/logos/svg/goa-icon-white.svg'
            alt=''
            className='mx-auto mb-4 h-10 w-auto'
          />
          <p className='bg-kapwa-bg-surface/15 text-kapwa-text-inverse mb-3 inline-block rounded-full px-3 py-1 text-xs font-semibold tracking-wide'>
            {t('collaboratorsModal.pill')}
          </p>
          <DialogTitle className='text-kapwa-text-inverse text-2xl leading-tight'>
            {t('collaboratorsModal.title')}
          </DialogTitle>
          <DialogDescription
            id='collaborators-modal-description'
            className='text-kapwa-brand-100! mt-2 text-sm'
          >
            {t('collaboratorsModal.pitch')}
          </DialogDescription>
        </div>

        <div className='bg-kapwa-bg-surface p-6'>
          <p className='text-kapwa-text-support mb-4 text-sm'>
            {t('collaboratorsModal.intro')}
          </p>
          <ul className='mb-6 grid grid-cols-2 gap-2'>
            {SKILLS.map(({ key, icon: Icon }) => (
              <li
                key={key}
                className='border-kapwa-border-weak bg-kapwa-bg-surface-raised text-kapwa-text-strong flex items-center gap-2 rounded-lg border px-3 py-2 text-sm'
              >
                <Icon
                  className='text-kapwa-text-brand h-4 w-4 shrink-0'
                  aria-hidden='true'
                />
                {t(`collaboratorsModal.skills.${key}`)}
              </li>
            ))}
          </ul>

          <div className='flex gap-3'>
            <a
              href={config.portal.githubUrl}
              target='_blank'
              rel='noopener noreferrer'
              onClick={dismiss}
              className={`${primaryButtonClass} flex-1`}
            >
              {t('collaboratorsModal.contribute')}
            </a>
            <Link
              to='/about'
              onClick={dismiss}
              className={`${secondaryButtonClass} flex-1`}
            >
              {t('collaboratorsModal.readAbout')}
            </Link>
          </div>
          <DialogClose asChild>
            <button
              type='button'
              className='text-kapwa-text-support hover:text-kapwa-text-strong mx-auto mt-8 flex rounded-lg px-3 py-2.5 text-sm underline-offset-4 hover:underline'
            >
              {t('collaboratorsModal.maybeLater')}
            </button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
