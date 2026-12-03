import { fireEvent, render, screen, within } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { describe, expect, it } from 'vitest';

import { ResultsTable } from './ResultsTable';

const firstResultRow = () => {
  const row = screen.getByRole('table').querySelector<HTMLElement>('tbody tr');
  if (!row) {
    throw new Error('Expected a results row');
  }
  return row;
};

describe('ResultsTable', () => {
  it('provides a labelled keyboard-scrollable region and semantic table headers', () => {
    render(<ResultsTable />);

    expect(screen.getByRole('region', { name: 'Scrollable heat results' })).toHaveAttribute(
      'tabindex',
      '0',
    );
    expect(screen.getByRole('table', { name: 'Heat results' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Athlete' })).toBeInTheDocument();
    expect(screen.getByRole('rowheader', { name: 'Lena Berg' })).toBeInTheDocument();
    expect(screen.getAllByRole('cell', { name: 'Qualified' })).toHaveLength(2);
    expect(screen.getAllByRole('cell', { name: 'Eliminated' })).toHaveLength(2);
  });

  it('sorts by the chosen column and updates its announced direction', () => {
    render(<ResultsTable />);

    const rankHeader = screen.getByRole('columnheader', { name: 'Rank' });
    const bibHeader = screen.getByRole('columnheader', { name: 'Bib' });
    expect(rankHeader).toHaveAttribute('aria-sort', 'ascending');
    expect(bibHeader).not.toHaveAttribute('aria-sort');

    fireEvent.click(screen.getByRole('button', { name: 'Sort by Bib' }));
    expect(bibHeader).toHaveAttribute('aria-sort', 'descending');
    expect(rankHeader).not.toHaveAttribute('aria-sort');
    expect(within(firstResultRow()).getByRole('rowheader')).toHaveTextContent('Hana Novak');

    fireEvent.click(screen.getByRole('button', { name: 'Sort by Bib' }));
    expect(bibHeader).toHaveAttribute('aria-sort', 'ascending');
    expect(within(firstResultRow()).getByRole('rowheader')).toHaveTextContent('Sofia Rossi');
  });
});
