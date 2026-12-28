import { lguLabels } from '@/lib/lguLabels';

interface StatisticsComingSoonProps {
  title: string;
  source: string;
}

/**
 * Placeholder shown until verified local figures are added.
 * Replace the page body with real charts once data for the LGU is sourced.
 */
export default function StatisticsComingSoon({
  title,
  source,
}: StatisticsComingSoonProps) {
  return (
    <div className='rounded-xl border border-kapwa-border-weak bg-white p-8 text-center'>
      <h2 className='text-2xl font-bold text-kapwa-text-strong'>{title}</h2>
      <p className='mt-3 text-kapwa-text-support'>
        {lguLabels.name} figures are not published here yet. We will add them
        once verified data is available from {source}.
      </p>
    </div>
  );
}
