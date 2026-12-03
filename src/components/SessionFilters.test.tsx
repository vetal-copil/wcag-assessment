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
    expect(screen.getByRole('radio', { name: 'All sessions' }).closest('label')).toHaveAttribute(
      'data-selected',
      'true',
    );
  });

  it('keeps all filter options the same width when the selected option changes', () => {
    const { rerender } = render(<SessionFilters activeFilter="all" onFilterChange={vi.fn()} />);
    const options = ['Live only', 'All sessions', 'Finished'].map((name) =>
      screen.getByRole('radio', { name }).closest('label'),
    );

    for (const option of options) {
      expect(option).toHaveClass('flex_1', 'min-w_0');
    }

    rerender(<SessionFilters activeFilter="finished" onFilterChange={vi.fn()} />);

    for (const option of options) {
      expect(option).toHaveClass('flex_1', 'min-w_0');
    }
  });

  it('distinguishes the selected filter without a brand-colored background', () => {
    const { rerender } = render(<SessionFilters activeFilter="all" onFilterChange={vi.fn()} />);

    const filterNames = ['Live only', 'All sessions', 'Finished'];
    const expectSelection = (selectedName: string) => {
      for (const name of filterNames) {
        const radio = screen.getByRole('radio', { name });
        const label = radio.closest('label');
        const isSelected = name === selectedName;

        expect(radio).toHaveProperty('checked', isSelected);
        expect(label).toHaveAttribute('data-selected', String(isSelected));
        if (isSelected) {
          expect(label).toHaveTextContent(`${name} ✓`);
          expect(label).toHaveClass(
            '[&[data-selected=true]]:bg_surface.base_alt',
            'c_text.primary',
          );
          expect(label).not.toHaveClass('[&[data-selected=true]]:bg_surface.brand');
        } else {
          expect(label).not.toHaveTextContent('✓');
        }
      }
    };

    expectSelection('All sessions');
    rerender(<SessionFilters activeFilter="live" onFilterChange={vi.fn()} />);
    expectSelection('Live only');
    rerender(<SessionFilters activeFilter="finished" onFilterChange={vi.fn()} />);
    expectSelection('Finished');
  });

  it('notifies the parent when the selected filter changes', () => {
    const onFilterChange = vi.fn();
    render(<SessionFilters activeFilter="all" onFilterChange={onFilterChange} />);

    fireEvent.click(screen.getByRole('radio', { name: 'Finished' }));

    expect(onFilterChange).toHaveBeenCalledExactlyOnceWith('finished');
  });
});
