import { Outlet, useLocation } from 'react-router-dom';

import { PageHeader, useBreadcrumbs } from '@/components/layout';
import { BreadcrumbTrail } from '@/components/navigation/Breadcrumb';
import { SidebarLayout } from '@/components/layout/SidebarLayout';

import TransparencySidebar from './components/TransparencySidebar';
import { lguLabels } from '@/lib/lguLabels';

const PAGES_WITH_OWN_BREADCRUMB =
  /^\/transparency\/(financial|infrastructure\/[^/]+)\/?$/;

export default function TransparencyLayout() {
  const location = useLocation();
  const isIndexPage = location.pathname === '/transparency';
  const ownsBreadcrumb = PAGES_WITH_OWN_BREADCRUMB.test(location.pathname);
  const breadcrumbs = useBreadcrumbs();

  return (
    <SidebarLayout
      sidebar={<TransparencySidebar />}
      collapsible={true}
      defaultCollapsed={!isIndexPage}
      contentVariant={isIndexPage ? 'card' : 'plain'}
      headerNode={
        isIndexPage ? (
          <PageHeader
            variant='centered'
            title='Transparency Portal'
            description={`A community-led initiative to make ${lguLabels.name} public data accessible, readable, and verifiable for every citizen.`}
          />
        ) : ownsBreadcrumb ? undefined : (
          <BreadcrumbTrail items={breadcrumbs} />
        )
      }
    >
      <Outlet />
    </SidebarLayout>
  );
}
