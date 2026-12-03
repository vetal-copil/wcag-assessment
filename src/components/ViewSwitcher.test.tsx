import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { describe, expect, it, vi } from 'vitest';

import { ViewSwitcher } from './ViewSwitcher';

describe('ViewSwitcher', () => {
  it('exposes a labelled horizontal tablist with a single selected tab', () => {
    render(<ViewSwitcher activeView="schedule" onViewChange={vi.fn()} />);

    expect(screen.getByRole('tablist', { name: 'Championship views' })).toHaveAttribute(
      'aria-orientation',
      'horizontal',
    );
    expect(screen.getByRole('tab', { name: 'Schedule' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Schedule' })).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('tab', { name: 'Results' })).toHaveAttribute('tabindex', '-1');
    expect(screen.getByRole('tab', { name: 'Medals' })).toHaveAttribute(
      'aria-controls',
      'view-panel-medals',
    );
  });

  it.each([
    ['ArrowRight', 'results'],
    ['ArrowLeft', 'medals'],
    ['End', 'medals'],
    ['Home', 'schedule'],
  ])('moves focus and selection with %s', (key, expectedView) => {
    const onViewChange = vi.fn();
    const viewLabels: Record<string, string> = {
      schedule: 'Schedule',
      results: 'Results',
      medals: 'Medals',
    } as const;
    render(<ViewSwitcher activeView="schedule" onViewChange={onViewChange} />);

    const scheduleTab = screen.getByRole('tab', { name: 'Schedule' });
    scheduleTab.focus();
    fireEvent.keyDown(scheduleTab, { key });

    expect(onViewChange).toHaveBeenCalledExactlyOnceWith(expectedView);
    expect(screen.getByRole('tab', { name: viewLabels[expectedView] })).toHaveFocus();
  });
});
