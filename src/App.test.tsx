import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';
import axe from 'axe-core';
import { describe, expect, it } from 'vitest';

import { App } from './App';

describe('Championship Day', () => {
  it('renders the page heading', () => {
    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: 'Championship Day' })).toBeInTheDocument();
    expect(
      screen.getByRole('img', {
        name: 'Alpine skiing course with 58 gates and a vertical drop of 180 m',
      }),
    ).toBeInTheDocument();
  });

  it('shows every heat on the schedule', () => {
    render(<App />);

    expect(screen.getByText('Heat 1')).toBeInTheDocument();
    expect(screen.getByText('Heat 2')).toBeInTheDocument();
    expect(screen.getByText('Heat 3')).toBeInTheDocument();
  });

  it('shows finished sessions when Finished is chosen', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('radio', { name: 'Finished' }));

    expect(screen.getByText('Heat 2')).toBeInTheDocument();
    expect(screen.queryByText('Heat 1')).not.toBeInTheDocument();
  });

  it('changes the single-choice session filter with the keyboard', async () => {
    const user = userEvent.setup();
    render(<App />);

    const allSessions = screen.getByRole('radio', { name: 'All sessions' });
    allSessions.focus();
    await user.keyboard('{ArrowLeft}');

    expect(screen.getByRole('radio', { name: 'Live only' })).toBeChecked();
    expect(screen.getByText('Heat 1')).toBeInTheDocument();
    expect(screen.queryByText('Heat 2')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Showing 1 session.');
  });

  it('shows an athlete when Results is chosen', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('tab', { name: 'Results' }));

    expect(screen.getByText('Lena Berg')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Scrollable heat results' })).toHaveAttribute(
      'tabindex',
      '0',
    );
  });

  it('switches tabs using arrow keys and exposes the active panel', async () => {
    const user = userEvent.setup();
    render(<App />);

    screen.getByRole('tab', { name: 'Schedule' }).focus();
    await user.keyboard('{ArrowRight}');

    expect(screen.getByRole('tab', { name: 'Results' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', 'view-tab-results');
    expect(screen.getByText('Lena Berg')).toBeInTheDocument();
  });

  it('labels result standings with text and exposes sortable table headers', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('tab', { name: 'Results' }));

    expect(screen.getByRole('columnheader', { name: 'Athlete' })).toBeInTheDocument();
    expect(screen.getByRole('rowheader', { name: 'Lena Berg' })).toBeInTheDocument();
    expect(screen.getAllByRole('cell', { name: 'Qualified' })).toHaveLength(2);
    expect(screen.getAllByRole('cell', { name: 'Eliminated' })).toHaveLength(2);

    await user.click(screen.getByRole('button', { name: 'Sort by Bib' }));
    expect(screen.getByRole('columnheader', { name: 'Bib' })).toHaveAttribute(
      'aria-sort',
      'descending',
    );
  });

  it('shows the medal ceremonies note when Medals is chosen', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('tab', { name: 'Medals' }));

    expect(
      screen.getByText('Medal ceremonies are published after the final heat.'),
    ).toBeInTheDocument();
  });

  it('shows the heat detail when Details is activated', async () => {
    const user = userEvent.setup();
    render(<App />);

    const heatOneDetails = screen.getByRole('button', {
      name: 'Details for Heat 1',
    });
    if (heatOneDetails === undefined) {
      throw new Error('Expected a Details control');
    }

    await user.click(heatOneDetails);

    expect(screen.getByText('First run starts at 10:15.')).toBeInTheDocument();
  });

  it('opens and closes alert preferences', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Manage alerts' }));
    const dialog = screen.getByRole('dialog', { name: 'Alert preferences' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByRole('checkbox', { name: 'Heat changes' })).toHaveFocus();

    await user.keyboard('{Shift>}{Tab}{/Shift}');
    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();
    await user.keyboard('{Tab}');
    expect(screen.getByRole('checkbox', { name: 'Heat changes' })).toHaveFocus();

    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    const manageAlerts = screen.getByRole('button', { name: 'Manage alerts' });
    expect(manageAlerts).toHaveFocus();

    await user.click(manageAlerts);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(manageAlerts).toHaveFocus();
  });

  it('shows a confirmation when the share control is used', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Copy link' }));

    expect(screen.getByText('Link copied')).toBeInTheDocument();
  });

  it('exposes the save event toggle state', async () => {
    const user = userEvent.setup();
    render(<App />);

    const saveButton = screen.getByRole('button', { name: 'Save event' });
    expect(saveButton).toHaveAttribute('aria-pressed', 'false');
    await user.click(saveButton);
    expect(saveButton).toHaveAttribute('aria-pressed', 'true');
  });

  it('has no WCAG 2.1 A/AA axe violations in the main views and dialog', async () => {
    const user = userEvent.setup();
    render(<App />);

    const checkAccessibility = async () => {
      const { violations } = await axe.run(document.body, {
        runOnly: {
          type: 'tag',
          values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
        },
      });
      expect(violations).toEqual([]);
    };

    await checkAccessibility();
    await user.click(screen.getByRole('tab', { name: 'Results' }));
    await checkAccessibility();
    await user.click(screen.getByRole('tab', { name: 'Medals' }));
    await checkAccessibility();
    await user.click(screen.getByRole('tab', { name: 'Schedule' }));
    await user.click(screen.getByRole('button', { name: 'Manage alerts' }));
    await checkAccessibility();
  });
});
