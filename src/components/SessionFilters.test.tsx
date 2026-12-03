import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { describe, expect, it, vi } from 'vitest';

import { SessionFilters } from './SessionFilters';

describe('SessionFilters', () => {
  it('renders a labelled radio group with the selected option checked', () => {
    render(<SessionFilters activeFilter="all" onFilterChange={vi.fn()} />);

    expect(screen.getByRole('group', { name: 'Filter sessions' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'All sessions' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Live only' })).not.toBeChecked();
    expect(screen.getByRole('radio', { name: 'Finished' })).not.toBeChecked();
    expect(screen.getByRole('radio', { name: 'All sessions' }).closest('label')).toHaveTextContent(
      'All sessions ✓',
    );
  });

  it('notifies the parent when the selected filter changes', () => {
    const onFilterChange = vi.fn();
    render(<SessionFilters activeFilter="all" onFilterChange={onFilterChange} />);

    fireEvent.click(screen.getByRole('radio', { name: 'Finished' }));

    expect(onFilterChange).toHaveBeenCalledExactlyOnceWith('finished');
  });
});
