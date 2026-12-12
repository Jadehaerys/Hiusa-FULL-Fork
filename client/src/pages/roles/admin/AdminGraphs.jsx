import { getAdminDashboard } from '../../../services/adminDashboardService';
import useOversightBlock from '../../../hooks/useOversightBlock';
import KpiTile, { KpiRow } from '../../../components/dashboard/KpiTile';
import { ErrorState } from '../../../components/ui';
import FinanceGraphs from './FinanceGraphs';
import { adminKpis } from './graphSupport';

const loadGraphs = () => getAdminDashboard({ graphs: 1 }).then((response) => response.data);

export default function AdminGraphs() {
  const { status, data, reload } = useOversightBlock(loadGraphs);

  if (status === 'error') {
    return (
      <div role="alert" className="rounded-card border border-line bg-surface px-4">
        <ErrorState title="Your visualizations could not load" description="Check your connection and try again." onRetry={reload} />
      </div>
    );
  }

  const loading = status !== 'ready';

  return (
    <div className="space-y-6">
      <KpiRow label="Organization summary">
        {loading
          ? [0, 1, 2, 3].map((index) => <KpiTile key={index} status="loading" />)
          : adminKpis(data).map(({ key, ...tile }) => <KpiTile key={key} {...tile} />)}
      </KpiRow>
      <div className="grid grid-cols-1 gap-4 sm:grid-flow-dense sm:grid-cols-2">
        <FinanceGraphs finance={data?.graphs?.finance} budget={data?.budget} loading={loading} />
      </div>
    </div>
  );
}
