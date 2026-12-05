import DashboardViewSwitch from '../../../components/dashboard/DashboardViewSwitch';
import useDashboardView from '../../../components/dashboard/useDashboardView';
import { ProcessTracker } from '../../../components/process';
import CollegeGraphs from './CollegeGraphs';
import CollegeOversightHome from './CollegeOversightHome';

export default function DepartmentHeadHomePage() {
  const [view, setView] = useDashboardView();
  return (
    <div className="w-full space-y-6">
      <div className="sm:flex sm:justify-end"><DashboardViewSwitch value={view} onChange={setView} /></div>
      {view === 'graphs' ? <CollegeGraphs /> : (
        <div className="w-full space-y-6">
          <ProcessTracker />
          <CollegeOversightHome />
        </div>
      )}
    </div>
  );
}
