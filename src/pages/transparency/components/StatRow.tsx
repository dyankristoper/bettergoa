import { ReactNode } from 'react';

import { CardGrid } from '@/components/ui/Card';

/**
 * A row of four StatCards without trends, wide enough to keep a peso figure on
 * one line: one column on phones, two from md, four from xl. The hidden trend
 * figure is removed because it takes up room.
 */
export default function StatRow({ children }: { children: ReactNode }) {
  return (
    <CardGrid
      columns={4}
      className='lg:grid-cols-2 xl:grid-cols-4 [&_.invisible]:hidden'
    >
      {children}
    </CardGrid>
  );
}
