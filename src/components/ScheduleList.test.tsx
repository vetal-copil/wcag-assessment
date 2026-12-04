import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { describe, expect, it } from 'vitest';

import { sessions } from '../data/fixtures';
import { ScheduleList } from './ScheduleList';

describe('ScheduleList', () => {
  it('provides a keyboard-focusable scrolling region around the session list', () => {
    render(<ScheduleList sessions={sessions} />);

    const scheduleRegion = screen.getByRole('region', { name: 'Session schedule' });
    expect(scheduleRegion).toHaveAttribute('tabindex', '0');
    expect(scheduleRegion).toHaveClass('schedule-scroll-region');
    expect(scheduleRegion).toContainElement(screen.getByRole('list'));
    expect(scheduleRegion).toContainElement(screen.getByText('Heat 1'));
  });

  it('gives each detail disclosure a session-specific name and controlled panel', () => {
    render(<ScheduleList sessions={sessions} />);

    const heatOneButton = screen.getByRole('button', { name: 'Details for Heat 1' });
    const heatTwoButton = screen.getByRole('button', { name: 'Details for Heat 2' });
    expect(heatOneButton).toHaveClass('ml_auto');
    expect(heatOneButton).toHaveClass('bg_surface.brand');
    expect(heatOneButton).toHaveClass('c_text.on_brand');
    const heatOnePanel = document.getElementById('session-detail-heat-1');
    expect(heatOneButton).toHaveAttribute('aria-expanded', 'false');
    expect(heatOneButton).toHaveAttribute('aria-controls', 'session-detail-heat-1');
    expect(heatOneButton.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(heatOneButton.querySelector('svg')).toHaveAttribute('data-expanded', 'false');
    expect(heatTwoButton).toHaveAttribute('aria-controls', 'session-detail-heat-2');
    expect(heatOnePanel).toHaveAttribute('aria-hidden', 'true');
    expect(heatOnePanel).toHaveAttribute('inert');
    expect(heatOnePanel).toHaveAttribute('data-expanded', 'false');

    fireEvent.click(heatOneButton);
    expect(heatOneButton).toHaveAttribute('aria-expanded', 'true');
    expect(heatOneButton.querySelector('svg')).toHaveAttribute('data-expanded', 'true');
    expect(heatOnePanel).toHaveAttribute('aria-hidden', 'false');
    expect(heatOnePanel).not.toHaveAttribute('inert');
    expect(heatOnePanel).toHaveAttribute('data-expanded', 'true');
    expect(heatOnePanel).toHaveClass('bg_surface.base_alt');
    expect(screen.getByText('First run starts at 10:15.')).toBeInTheDocument();
    expect(document.getElementById('session-detail-heat-2')).toHaveAttribute('aria-hidden', 'true');

    fireEvent.click(heatOneButton);
    expect(heatOneButton).toHaveAttribute('aria-expanded', 'false');
    expect(heatOneButton.querySelector('svg')).toHaveAttribute('data-expanded', 'false');
    expect(heatOnePanel).toHaveAttribute('aria-hidden', 'true');
    expect(heatOnePanel).toHaveAttribute('inert');
    expect(heatOnePanel).toHaveAttribute('data-expanded', 'false');
  });

  it('renders an empty list when no sessions match', () => {
    render(<ScheduleList sessions={[]} />);

    expect(screen.getByRole('list')).toBeEmptyDOMElement();
  });
});
