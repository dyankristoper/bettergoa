import { ReactNode } from 'react';

/**
 * A row of four StatCards without trends, wide enough to keep a peso figure on
 * one line. Columns follow the room available, not the window, because the
 * sidebar can be opened: one on phones, then two, then four. The hidden trend
 * figure is removed because it takes up room.
 */
export default function StatRow({ children }: { children: ReactNode }) {
  // Not CardGrid: it has role="list", and StatCard is not a list item.
  return (
    <div className='@container'>
      <div className='grid grid-cols-1 gap-6 @xl:grid-cols-2 @min-[67rem]:grid-cols-4 [&_.invisible]:hidden'>
        {children}
      </div>
    </div>
  );
}
