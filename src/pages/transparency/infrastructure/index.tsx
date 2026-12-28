import { useEffect, useMemo, useState } from 'react';

import {
  AlertCircle,
  BarChart3,
  CalendarCheck,
  ExternalLink,
  FileText,
  HardHat,
  Layers,
  TrendingUp,
  Wallet,
} from 'lucide-react';

import { StatCard } from '@/components/ui/StatCard';
import { ModuleHeader } from '@/components/layout/PageLayouts';
import { EmptyState } from '@/components/ui/EmptyState';
import SearchInput from '@/components/ui/SearchInput';
import SelectPicker from '@/components/ui/SelectPicker';

import {
  type DpwhLocationGroup,
  classifyDpwhLocation,
} from '@/lib/dpwhLocation';
import { formatPesoAdaptive } from '@/lib/format';
import { config } from '@/lib/lguConfig';
import { lguLabels } from '@/lib/lguLabels';
import { DPWHProject, INDICES, client } from '@/lib/meilisearch';

import ProjectTable from '../components/ProjectTable';
import StatRow from '../components/StatRow';
import { usePagination } from '../components/usePagination';

// Above the district's record count (about 1,100 in 2026).
const RESULT_LIMIT = 5000;
const RESULT_FIELDS = [
  'contractId',
  'description',
  'category',
  'status',
  'budget',
  'progress',
  'infraYear',
  'location',
];

export default function InfrastructurePage() {
  // External URLs constructed from config
  const dpwhDashboardUrl = useMemo(
    () =>
      `https://transparency.bettergov.ph/dpwh?q=${encodeURIComponent(config.lgu.name)}&regions=${encodeURIComponent(config.lgu.region)}&provinces=${encodeURIComponent(config.lgu.region)}%2C${encodeURIComponent(config.lgu.districtEngineeringOffice || config.lgu.province)}`,
    []
  );

  const bistoProjectsUrl = useMemo(
    () =>
      `https://bisto.ph/projects?search=${encodeURIComponent(config.lgu.name)}&region=${encodeURIComponent(config.lgu.region)}`,
    []
  );

  // Filters & Search
  const [query, setQuery] = useState('');
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [results, setResults] = useState<DPWHProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const STATUS_OPTIONS = [
    { label: 'Active', value: 'On-Going' },
    { label: 'Completed', value: 'Completed' },
    { label: 'For Procurement', value: 'For Procurement' },
    { label: 'Not Yet Started', value: 'Not Yet Started' },
    { label: 'Terminated', value: 'Terminated' },
  ];

  const { localProjects, unclearProjects } = useMemo(() => {
    const groups: Record<DpwhLocationGroup, DPWHProject[]> = {
      local: [],
      unclear: [],
      elsewhere: [],
    };
    results.forEach(item => groups[classifyDpwhLocation(item)].push(item));
    return { localProjects: groups.local, unclearProjects: groups.unclear };
  }, [results]);

  const localPages = usePagination(localProjects);
  const unclearPages = usePagination(unclearProjects);

  // Reset to page 1 when filters change
  const resetLocalPage = localPages.onPageChange;
  const resetUnclearPage = unclearPages.onPageChange;
  useEffect(() => {
    resetLocalPage(1);
    resetUnclearPage(1);
  }, [query, selectedStatuses, resetLocalPage, resetUnclearPage]);

  //  Compute Stats
  const stats = useMemo(() => {
    if (localProjects.length === 0) {
      return {
        totalBudget: 0,
        avgProgress: 0,
        count: 0,
        infraYear: null,
      };
    }

    // Total budget
    const totalBudget = localProjects.reduce(
      (sum, item) => sum + (Number(item.budget) || 0),
      0
    );

    // Average progress
    const avgProgress =
      localProjects.reduce(
        (sum, item) => sum + (Number(item.progress) || 0),
        0
      ) / localProjects.length;

    // Most recent year
    const infraYear = Math.max(
      ...localProjects.map(item => Number(item.infraYear) || 0)
    );

    return {
      totalBudget,
      avgProgress,
      count: localProjects.length,
      infraYear,
    };
  }, [localProjects]);

  //  Fetch Data
  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      setLoading(true);
      setError(false);
      try {
        const index = client.index(INDICES.DPWH);

        const provinces = [
          config.lgu.districtEngineeringOffice,
          config.lgu.province,
        ]
          .filter(Boolean)
          .map(province => `location.province = "${province}"`)
          .join(' OR ');

        const filterConditions: string[] = [
          `location.region = "${config.lgu.region}"`,
          `(${provinces})`,
          selectedStatuses.length > 0
            ? `(${selectedStatuses.map(s => `status = "${s}"`).join(' OR ')})`
            : '',
        ].filter(Boolean);

        // Every record in the district is fetched and matched here: searching
        // for the town name misses records such as "BUILDINGGOA".
        const response = await index.search(query, {
          filter: filterConditions.join(' AND '),
          sort: ['infraYear:desc', 'budget:desc'],
          matchingStrategy: 'all',
          attributesToRetrieve: RESULT_FIELDS,
          limit: RESULT_LIMIT,
        });

        if (!cancelled) {
          setResults(response.hits as unknown as DPWHProject[]);
        }
      } catch (err) {
        console.error('Search Error:', err);
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    const timer = setTimeout(fetchData, 400);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, selectedStatuses]);

  // What to say when nothing is confirmed to be in the town.
  const getEmptyState = () => {
    if (unclearProjects.length > 0) {
      return {
        title: 'No Confirmed Projects',
        message: `No projects are confirmed in ${lguLabels.name} for this search. See the projects with an unclear or shared location below.`,
      };
    }
    if (selectedStatuses[0] === 'On-Going') {
      return {
        title: 'No Active Projects',
        message: 'There are no reported on-going DPWH projects in this area.',
      };
    }
    return { title: 'No Records Found', message: 'Try adjusting your search.' };
  };
  const emptyState = getEmptyState();

  return (
    <div className='animate-in fade-in mx-auto max-w-full space-y-8 px-4 pb-20 duration-500 md:px-8'>
      {/* Header + Search + Status Toggle  */}
      <ModuleHeader
        titleAs='h1'
        title='Infrastructure Projects'
        description={`Monitoring of national DPWH infrastructure projects within ${lguLabels.name}.`}
      >
        <div className='flex w-full flex-col items-center gap-4 md:w-auto lg:flex-row'>
          <SearchInput
            value={query}
            onChangeValue={setQuery}
            placeholder='Search projects...'
            className='md:w-72'
          />
          <SelectPicker
            options={STATUS_OPTIONS}
            selectedValues={selectedStatuses}
            onSelect={selected =>
              setSelectedStatuses(selected.map(opt => opt.value))
            }
            placeholder='Select status...'
            className='md:w-72 lg:w-56'
            searchable={false}
            clearable={true}
          />
        </div>
      </ModuleHeader>

      {/* Stats Grid  */}
      <StatRow>
        <StatCard
          loading={loading}
          label='Total Allocation'
          value={
            error ? 'N/A' : formatPesoAdaptive(stats.totalBudget).fullString
          }
          subtext='Current List'
          icon={Wallet}
          iconBg='bg-kapwa-green-50 text-kapwa-green-600'
        />

        <StatCard
          loading={loading}
          label='Avg Progress'
          value={error ? 'N/A' : `${stats.avgProgress.toFixed(1)}%`}
          subtext='Completion Rate'
          icon={TrendingUp}
          iconBg='bg-kapwa-bg-brand-weak text-kapwa-text-brand'
        />

        <StatCard
          loading={loading}
          label='Project Count'
          value={error ? 'N/A' : stats.count}
          subtext='Projects Found'
          icon={FileText}
          iconBg='bg-kapwa-bg-surface-raised text-kapwa-text-strong'
        />

        <StatCard
          loading={loading}
          label='Fiscal Year'
          // A string, because StatCard adds thousands separators to numbers.
          value={error || !stats.infraYear ? 'N/A' : String(stats.infraYear)}
          subtext='Most Recent'
          icon={CalendarCheck}
          iconBg='bg-kapwa-orange-50 text-kapwa-orange-600'
        />
      </StatRow>

      {/*  Table List  */}
      {loading ? (
        <div className='space-y-4'>
          {[1, 2, 3].map(i => (
            <div
              key={i}
              className='bg-kapwa-bg-surface-raised h-16 animate-pulse rounded-xl'
            />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          title='Unavailable'
          message='Could not connect to transparency engine.'
          icon={AlertCircle}
        />
      ) : (
        <>
          {localProjects.length === 0 ? (
            <EmptyState {...emptyState} icon={HardHat} />
          ) : (
            <ProjectTable
              {...localPages}
              locationFallback={lguLabels.name}
              totalItems={localProjects.length}
            />
          )}

          {unclearProjects.length > 0 && (
            <section
              aria-labelledby='unclear-projects-heading'
              className='space-y-3'
            >
              <div>
                <h2
                  id='unclear-projects-heading'
                  className='text-kapwa-text-strong text-lg font-bold'
                >
                  Location unclear or shared with another town (
                  {unclearProjects.length})
                </h2>
                <p className='text-kapwa-text-support text-sm'>
                  These may or may not be in {lguLabels.name}. They are not
                  included in the totals above.
                </p>
              </div>
              <ProjectTable
                {...unclearPages}
                locationFallback='Location not confirmed'
                totalItems={unclearProjects.length}
              />
            </section>
          )}
        </>
      )}

      <aside className='border-kapwa-border-weak bg-kapwa-bg-surface-raised text-kapwa-text-support rounded-xl border p-4 text-sm leading-relaxed'>
        <h2 className='text-kapwa-text-strong mb-1 font-bold'>
          How projects are matched
        </h2>
        <p>
          These DPWH records do not name a municipality, so we read each project
          description. A project counts for {lguLabels.name} when its
          description names {lguLabels.name} or one of its barangays and no
          other town. Road names are ignored, because a highway can carry the
          name of {lguLabels.name} far outside it. Projects with an unclear
          location, or shared with another town, are listed separately and left
          out of the totals. This automatic matching can get some projects
          wrong.
        </p>
      </aside>

      {/*  External Links Footer  */}
      <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
        <div className='hover:border-kapwa-border-brand border-kapwa-border-weak bg-kapwa-bg-surface flex h-full flex-col justify-between rounded-xl border p-6 shadow-sm transition-all'>
          <div className='mb-4 flex items-start gap-4'>
            <div className='bg-kapwa-bg-brand-weak text-kapwa-text-brand shrink-0 rounded-xl p-3'>
              <BarChart3 className='h-6 w-6' />
            </div>
            <div>
              <h4 className='text-kapwa-text-strong mb-1 font-bold'>
                Data & Analytics
              </h4>
              <p className='text-kapwa-text-support text-xs leading-relaxed'>
                View detailed budget breakdowns, regional comparisons, and
                contractor performance charts on BetterGov Transparency
                Dashboard.
              </p>
            </div>
          </div>
          <a
            href={dpwhDashboardUrl}
            target='_blank'
            rel='noreferrer'
            className='text-kapwa-text-inverse bg-kapwa-brand-600 hover:bg-kapwa-brand-700 inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold transition-colors'
          >
            Open Transparency Dashboard <ExternalLink className='h-3 w-3' />
          </a>
        </div>

        <div className='hover:border-kapwa-border-brand border-kapwa-border-weak bg-kapwa-bg-surface flex h-full flex-col justify-between rounded-xl border p-6 shadow-sm transition-all'>
          <div className='mb-4 flex items-start gap-4'>
            <div className='text-kapwa-text-inverse bg-kapwa-brand-600 shrink-0 rounded-xl p-3'>
              <Layers className='h-6 w-6' />
            </div>
            <div>
              <h4 className='text-kapwa-text-strong mb-1 font-bold'>
                Citizen Verification
              </h4>
              <p className='text-kapwa-text-support text-xs leading-relaxed'>
                Report issues, upload photos, and verify actual physical
                progress of infrastructure projects in your barangay on
                Bisto.ph.
              </p>
            </div>
          </div>
          <a
            href={bistoProjectsUrl}
            target='_blank'
            rel='noreferrer'
            className='text-kapwa-text-inverse bg-kapwa-brand-600 hover:bg-kapwa-brand-700 inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold transition-colors'
          >
            Visit Bisto.ph <ExternalLink className='h-3 w-3' />
          </a>
        </div>
      </div>
    </div>
  );
}
