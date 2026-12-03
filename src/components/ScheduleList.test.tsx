import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { describe, expect, it } from 'vitest';

import { sessions } from '../data/fixtures';
import { ScheduleList } from './ScheduleList';

describe('ScheduleList', () => {
  it('gives each detail disclosure a session-specific name and controlled panel', () => {
    render(<ScheduleList sessions={sessions} />);

    const heatOneButton = screen.getByRole('button', { name: 'Details for Heat 1' });
    const heatTwoButton = screen.getByRole('button', { name: 'Details for Heat 2' });
    expect(heatOneButton).toHaveAttribute('aria-expanded', 'false');
    expect(heatOneButton).toHaveAttribute('aria-controls', 'session-detail-heat-1');
    expect(heatTwoButton).toHaveAttribute('aria-controls', 'session-detail-heat-2');

    fireEvent.click(heatOneButton);
    expect(heatOneButton).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('First run starts at 10:15.')).toHaveAttribute(
      'id',
      'session-detail-heat-1',
    );
    expect(screen.queryByText('Both runs are complete.')).not.toBeInTheDocument();

    fireEvent.click(heatOneButton);
    expect(heatOneButton).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('First run starts at 10:15.')).not.toBeInTheDocument();
  });

  it('renders an empty list when no sessions match', () => {
    render(<ScheduleList sessions={[]} />);

    expect(screen.getByRole('list')).toBeEmptyDOMElement();
  });
});
