import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Donut from './Donut';

const SEGMENTS = [
  { label: 'Paid', value: 52000 },
  { label: 'Pending', value: 505 },
];

describe('Donut centerFormat', () => {
  it('formats only the center figure, leaving the legend on valueFormat', () => {
    render(<Donut segments={SEGMENTS} valueFormat={(amount) => `P${amount}`} centerFormat={(amount) => `${Math.round(amount / 1000)}K`} centerLabel="Income" />);

    expect(screen.getByText('53K')).toBeInTheDocument();
    expect(screen.getAllByText('P52000').length).toBeGreaterThan(0);
  });

  it('falls back to valueFormat for the center figure', () => {
    render(<Donut segments={SEGMENTS} valueFormat={(amount) => `P${amount}`} centerLabel="Income" />);

    expect(screen.getByText('P52505')).toBeInTheDocument();
  });
});
