import { ProcessTracker } from '../../../components/process';
import CollegeOversightHome from './CollegeOversightHome';

export default function DepartmentHeadHomePage() {
  return (
    <div className="w-full space-y-6">
      <ProcessTracker />
      <CollegeOversightHome />
    </div>
  );
}
