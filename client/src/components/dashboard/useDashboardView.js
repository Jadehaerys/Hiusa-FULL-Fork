import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

export const DASHBOARD_VIEW_STORAGE_KEY = 'hiusa.dashboardView';
export const DEFAULT_DASHBOARD_VIEW = 'overview';
const VIEWS = ['overview', 'visualization'];
// The visualization view was first called "graphs"; links shared and choices stored under that word still open it.
const LEGACY_VIEWS = { graphs: 'visualization' };

const isView = (value) => VIEWS.includes(value);
const toView = (value) => (isView(value) ? value : (Object.hasOwn(LEGACY_VIEWS, value) ? LEGACY_VIEWS[value] : null));

function readStoredView() {
  try {
    return toView(window.localStorage.getItem(DASHBOARD_VIEW_STORAGE_KEY));
  } catch {
    return null;
  }
}

function storeView(view) {
  try {
    window.localStorage.setItem(DASHBOARD_VIEW_STORAGE_KEY, view);
  } catch {
    // A browser that refuses storage still switches; it just forgets the choice on the next visit.
  }
}

// Which view of a role home page to show: the address wins (a shared link keeps its view), then the last choice
// this browser made, then the overview. Only a switch click writes the choice, so opening a link never changes it.
export default function useDashboardView() {
  const [params, setParams] = useSearchParams();
  const view = toView(params.get('view')) ?? readStoredView() ?? DEFAULT_DASHBOARD_VIEW;

  const setView = useCallback((next) => {
    if (!isView(next)) return;
    storeView(next);
    setParams((current) => {
      const updated = new URLSearchParams(current);
      updated.set('view', next);
      return updated;
    }, { replace: true });
  }, [setParams]);

  return [view, setView];
}
