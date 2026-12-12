import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation, useNavigationType } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import DashboardViewSwitch from './DashboardViewSwitch';
import useDashboardView, { DASHBOARD_VIEW_STORAGE_KEY } from './useDashboardView';

function Harness() {
  const [view, setView] = useDashboardView();
  const location = useLocation();
  const navigationType = useNavigationType();
  return (
    <>
      <DashboardViewSwitch value={view} onChange={setView} />
      <p data-testid="view">{view}</p>
      <p data-testid="search">{location.search}</p>
      <p data-testid="navigation">{navigationType}</p>
    </>
  );
}

function renderAt(url) {
  return render(<MemoryRouter initialEntries={[url]}><Harness /></MemoryRouter>);
}

describe('DashboardViewSwitch', () => {
  beforeEach(() => window.localStorage.clear());

  it('shows the overview by default with nothing in the address or storage', () => {
    renderAt('/dashboard');
    expect(screen.getByTestId('view')).toHaveTextContent('overview');
    expect(screen.getByRole('radio', { name: 'Overview' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('radio', { name: 'Visualization' })).toHaveAttribute('aria-checked', 'false');
    expect(screen.getByRole('radiogroup', { name: 'Dashboard view' })).toBeInTheDocument();
  });

  it('lets the address win over the stored choice', () => {
    window.localStorage.setItem(DASHBOARD_VIEW_STORAGE_KEY, 'visualization');
    renderAt('/dashboard?view=overview');
    expect(screen.getByTestId('view')).toHaveTextContent('overview');
  });

  it('opens the visualization when the address asks for it, without storing that as a choice', () => {
    renderAt('/dashboard?view=visualization');
    expect(screen.getByTestId('view')).toHaveTextContent('visualization');
    expect(window.localStorage.getItem(DASHBOARD_VIEW_STORAGE_KEY)).toBeNull();
  });

  it('still opens the visualization for a shared ?view=graphs link and shows the switch on it', () => {
    renderAt('/dashboard?view=graphs');
    expect(screen.getByTestId('view')).toHaveTextContent('visualization');
    expect(screen.getByRole('radio', { name: 'Visualization' })).toHaveAttribute('aria-checked', 'true');
    expect(window.localStorage.getItem(DASHBOARD_VIEW_STORAGE_KEY)).toBeNull();
  });

  it('still reads a stored "graphs" choice as the visualization', () => {
    window.localStorage.setItem(DASHBOARD_VIEW_STORAGE_KEY, 'graphs');
    renderAt('/dashboard');
    expect(screen.getByTestId('view')).toHaveTextContent('visualization');
  });

  it('remembers the last choice when the address says nothing', () => {
    window.localStorage.setItem(DASHBOARD_VIEW_STORAGE_KEY, 'visualization');
    renderAt('/dashboard');
    expect(screen.getByTestId('view')).toHaveTextContent('visualization');
  });

  it('ignores a value it does not know in the address and in storage', () => {
    window.localStorage.setItem(DASHBOARD_VIEW_STORAGE_KEY, 'tables');
    renderAt('/dashboard?view=tables');
    expect(screen.getByTestId('view')).toHaveTextContent('overview');
  });

  it('switching updates the address and storage and keeps other query values', () => {
    renderAt('/dashboard?tab=a');
    fireEvent.click(screen.getByRole('radio', { name: 'Visualization' }));

    expect(screen.getByTestId('view')).toHaveTextContent('visualization');
    expect(window.localStorage.getItem(DASHBOARD_VIEW_STORAGE_KEY)).toBe('visualization');
    expect(screen.getByTestId('search')).toHaveTextContent('tab=a');
    expect(screen.getByTestId('search')).toHaveTextContent('view=visualization');

    fireEvent.click(screen.getByRole('radio', { name: 'Overview' }));
    expect(screen.getByTestId('view')).toHaveTextContent('overview');
    expect(window.localStorage.getItem(DASHBOARD_VIEW_STORAGE_KEY)).toBe('overview');
    expect(screen.getByTestId('search')).toHaveTextContent('view=overview');
  });

  it('replaces the history entry instead of adding one', () => {
    renderAt('/dashboard');
    fireEvent.click(screen.getByRole('radio', { name: 'Visualization' }));
    expect(screen.getByTestId('navigation')).toHaveTextContent('REPLACE');
  });

  it('gives only the active option a tab stop and is at least 44px tall', () => {
    renderAt('/dashboard');
    expect(screen.getByRole('radio', { name: 'Overview' })).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('radio', { name: 'Visualization' })).toHaveAttribute('tabindex', '-1');
    expect(screen.getByRole('radio', { name: 'Visualization' })).toHaveClass('h-11');
  });

  it('moves the choice and the focus with the arrow keys, Home and End', () => {
    renderAt('/dashboard');
    const overview = screen.getByRole('radio', { name: 'Overview' });
    overview.focus();

    fireEvent.keyDown(overview, { key: 'ArrowRight' });
    expect(screen.getByTestId('view')).toHaveTextContent('visualization');
    expect(screen.getByRole('radio', { name: 'Visualization' })).toHaveFocus();

    fireEvent.keyDown(screen.getByRole('radio', { name: 'Visualization' }), { key: 'ArrowRight' });
    expect(screen.getByTestId('view')).toHaveTextContent('overview');

    fireEvent.keyDown(screen.getByRole('radio', { name: 'Overview' }), { key: 'End' });
    expect(screen.getByTestId('view')).toHaveTextContent('visualization');

    fireEvent.keyDown(screen.getByRole('radio', { name: 'Visualization' }), { key: 'Home' });
    expect(screen.getByTestId('view')).toHaveTextContent('overview');
  });
});
