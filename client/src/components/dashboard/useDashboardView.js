import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

export const DASHBOARD_VIEW_STORAGE_KEY = 'hiusa.dashboardView';
export const DEFAULT_DASHBOARD_VIEW = 'overview';
const VIEWS = ['overview', 'graphs'];

const isView = (value) => VIEWS.includes(value);

function readStoredView() {
  try {
    const stored = window.localStorage.getItem(DASHBOARD_VIEW_STORAGE_KEY);
    return isView(stored) ? stored : null;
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
  const fromUrl = params.get('view');
  const view = isView(fromUrl) ? fromUrl : (readStoredView() ?? DEFAULT_DASHBOARD_VIEW);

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
