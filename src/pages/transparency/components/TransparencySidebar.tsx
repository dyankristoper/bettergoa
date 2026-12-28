import { CreditCard, Hammer, Truck } from 'lucide-react';

import {
  SidebarContainer,
  SidebarItem,
} from '@/components/navigation/SidebarNavigation';
import { showFinancialReports } from '@/lib/dataAvailability';

const sections = [
  {
    name: 'Budget & Finances',
    slug: 'financial',
    icon: CreditCard,
  },
  {
    name: 'Procurement',
    slug: 'procurement',
    icon: Hammer,
  },
  {
    name: 'DPWH Projects',
    slug: 'infrastructure',
    icon: Truck,
  },
];

export default function TransparencySidebar() {
  return (
    <SidebarContainer title='Transparency'>
      {sections
        .filter(s => s.slug !== 'financial' || showFinancialReports())
        .map(section => (
          <SidebarItem
            key={section.slug}
            label={section.name}
            icon={section.icon}
            path={`${section.slug}`}
          />
        ))}
    </SidebarContainer>
  );
}
