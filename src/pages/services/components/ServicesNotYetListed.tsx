import { lguLabels } from '@/lib/lguLabels';

export default function ServicesNotYetListed() {
  return (
    <div className='rounded-xl border border-kapwa-border-weak bg-kapwa-bg-surface p-8 text-center'>
      <h2 className='text-2xl font-bold text-kapwa-text-strong'>
        Services are not yet listed
      </h2>
      <p className='mt-3 text-kapwa-text-support'>
        We have not yet collected the {lguLabels.fullName}&apos;s Citizens&apos;
        Charter. For requirements, fees and steps, ask the office concerned at
        the Municipal Hall.
      </p>
    </div>
  );
}
