import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import KpiTile, { KpiRow } from './KpiTile';

const tile = (label) => <KpiTile key={label} label={label} value="1" context="a line" />;

describe('KpiRow', () => {
  it('fills a wide row in thirds when it has three tiles', () => {
    render(<MemoryRouter><KpiRow label="Summary">{[tile('A'), tile('B'), tile('C')]}</KpiRow></MemoryRouter>);

    expect(screen.getByRole('region', { name: 'Summary' })).toHaveClass('lg:grid-cols-3');
    expect(screen.getByRole('region', { name: 'Summary' })).not.toHaveClass('lg:grid-cols-4');
  });

  it('lets the third tile span both columns below the wide layout so no cell is left empty', () => {
    render(<MemoryRouter><KpiRow label="Summary">{[tile('A'), tile('B'), tile('C')]}</KpiRow></MemoryRouter>);

    expect(screen.getByRole('region', { name: 'Summary' })).toHaveClass('max-lg:[&>:last-child]:col-span-2');
  });

  it('does not stretch the last of four tiles', () => {
    render(<MemoryRouter><KpiRow label="Summary">{[tile('A'), tile('B'), tile('C'), tile('D')]}</KpiRow></MemoryRouter>);

    expect(screen.getByRole('region', { name: 'Summary' })).not.toHaveClass('max-lg:[&>:last-child]:col-span-2');
  });

  it('uses four columns for four tiles', () => {
    render(<MemoryRouter><KpiRow label="Summary">{[tile('A'), tile('B'), tile('C'), tile('D')]}</KpiRow></MemoryRouter>);

    expect(screen.getByRole('region', { name: 'Summary' })).toHaveClass('lg:grid-cols-4');
  });

  it('counts only the tiles that render, not null children', () => {
    render(<MemoryRouter><KpiRow label="Summary">{tile('A')}{tile('B')}{tile('C')}{null}{false}</KpiRow></MemoryRouter>);

    expect(screen.getByRole('region', { name: 'Summary' })).toHaveClass('lg:grid-cols-3');
  });
});

describe('KpiTile height', () => {
  it('gives every tile the same minimum height, loaded or not', () => {
    const { container } = render(
      <MemoryRouter>
        <KpiTile label="Ready" value="1" />
        <KpiTile label="Loading" status="loading" />
      </MemoryRouter>,
    );

    const heights = [...container.children].map((node) => node.className.match(/min-h-\S+/)?.[0]);
    expect(heights).toEqual(['min-h-28', 'min-h-28']);
  });
});
