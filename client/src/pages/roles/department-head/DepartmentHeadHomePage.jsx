import DashboardViewSwitch from '../../../components/dashboard/DashboardViewSwitch';
import PageHeader from '../../../components/ui/PageHeader';
import useDashboardView from '../../../components/dashboard/useDashboardView';
import { ProcessTracker } from '../../../components/process';
import CollegeGraphs from './CollegeGraphs';
import CollegeOversightHome from './CollegeOversightHome';

export default function DepartmentHeadHomePage() {
  const [view, setView] = useDashboardView();
  return (
    <div className="w-full space-y-6">
      <PageHeader actions={<DashboardViewSwitch value={view} onChange={setView} />} actionsClassName="w-full sm:w-auto" />
      {view === 'visualization' ? <CollegeGraphs /> : (
        <div className="w-full space-y-6">
          <ProcessTracker />
          <CollegeOversightHome />
        </div>
      )}
    </div>
  );
}
