import { useEffect, useState } from 'react';
import { getBriefing } from '../../../services/dashboardService';
import DashboardViewSwitch from '../../../components/dashboard/DashboardViewSwitch';
import PageHeader from '../../../components/ui/PageHeader';
import SetupChecklist from '../../../components/dashboard/SetupChecklist';
import { readSetupHidden, shapeSetup, writeSetupHidden } from '../../../components/dashboard/setupSteps.js';
import useDashboardView from '../../../components/dashboard/useDashboardView';
import { ErrorState, Skeleton } from '../../../components/ui';
import { storedUser } from '../../../utils/collegeIdentity';
import CollegeGraphs from '../department-head/CollegeGraphs';
import CollegeOversightHome from '../department-head/CollegeOversightHome';

// What the dean's office staff land on. They act with the dean's reach over the college, so the page is the dean's:
// what waits on them, then how the college's organizations stand. Above it sits only their own short first-run list
// (a contact number, then the applications), which goes away once it is done or hidden.
export default function OfficeStaffHomePage() {
  const [view, setView] = useDashboardView();
  return (
    <div className="w-full space-y-6">
      <PageHeader actions={<DashboardViewSwitch value={view} onChange={setView} />} actionsClassName="w-full sm:w-auto" />
      {view === 'visualization' ? <CollegeGraphs /> : <OfficeStaffOverview />}
    </div>
  );
}

function OfficeStaffOverview() {
  const user = storedUser();
  const userKey = `${user?.school_id ?? 'me'}.OFFICE_STAFF`;
  const [checklist, setChecklist] = useState({ loading: true, error: false, setup: null });
  const [checklistReload, setChecklistReload] = useState(0);
  const [checklistHidden, setChecklistHidden] = useState(() => readSetupHidden(userKey));

  useEffect(() => {
    let active = true;
    setChecklist((current) => ({ ...current, loading: true, error: false }));
    getBriefing()
      .then((response) => { if (active) setChecklist({ loading: false, error: false, setup: shapeSetup('OFFICE_STAFF', response.data?.setup) }); })
      .catch(() => { if (active) setChecklist({ loading: false, error: true, setup: null }); });
    return () => { active = false; };
  }, [checklistReload]);

  return (
    <div className="w-full space-y-6">
      {checklist.loading && <div role="status" className="rounded-card border border-line bg-surface p-4 sm:p-5"><Skeleton className="h-4 w-1/2" /><span className="sr-only">Loading your checklist</span></div>}
      {checklist.error && <ErrorState title="Your checklist could not load." description="The rest of this page still works. Check your connection and try again." onRetry={() => setChecklistReload((value) => value + 1)} />}
      {!checklist.loading && !checklist.error && !checklistHidden && (
        <SetupChecklist
          setup={checklist.setup}
          title="Your first steps"
          description="Each step checks itself off once the work is done."
          primaryFirst={false}
          onHide={() => { writeSetupHidden(userKey); setChecklistHidden(true); }}
        />
      )}
      <CollegeOversightHome />
    </div>
  );
}
