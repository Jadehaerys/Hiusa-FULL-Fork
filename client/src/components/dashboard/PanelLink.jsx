import { Link } from 'react-router-dom';

// The one text link a chart panel offers to the page that holds the full picture.
export default function PanelLink({ to, children, className = '' }) {
  return (
    <Link to={to} className={`inline-flex min-h-11 items-center self-start text-sm font-medium text-brand-700 underline underline-offset-2 hover:text-brand-800 ${className}`}>
      {children}
    </Link>
  );
}
