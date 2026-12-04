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
    expect(screen.getByText("Alpine skiing — women's slalom")).toBeInTheDocument();
    expect(screen.getByText('12 February')).toBeInTheDocument();
    expect(
      screen.getByRole('img', {
        name: 'Alpine skiing course with 58 gates and a vertical drop of 180 m',
      }),
    ).toBeInTheDocument();
  });

  it('shows every heat on the schedule', () => {
    render(<App />);

    expect(screen.getByRole('main')).toHaveClass('app-main');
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
    expect(screen.queryByText('Heat 3')).not.toBeInTheDocument();
    expect(screen.getByText('Showing 1 session.').closest('[role="status"]')).toBeInTheDocument();
  });

  it('exposes the selected session filter and restores all sessions when reset', async () => {
    const user = userEvent.setup();
    render(<App />);

    const filterGroup = screen.getByRole('group', { name: 'Filter sessions' });
    expect(filterGroup).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'All sessions' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Live only' })).not.toBeChecked();
    expect(screen.getByRole('radio', { name: 'All sessions' }).closest('label')).toHaveTextContent(
      'All sessions ✓',
    );

    await user.click(screen.getByRole('radio', { name: 'Finished' }));
    await user.click(screen.getByRole('radio', { name: 'All sessions' }));

    expect(screen.getByRole('radio', { name: 'All sessions' })).toBeChecked();
    expect(screen.getByText('Showing 3 sessions.').closest('[role="status"]')).toBeInTheDocument();
    expect(screen.getByText('Heat 1')).toBeInTheDocument();
    expect(screen.getByText('Heat 2')).toBeInTheDocument();
    expect(screen.getByText('Heat 3')).toBeInTheDocument();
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
    expect(screen.getByText('Showing 1 session.').closest('[role="status"]')).toBeInTheDocument();
  });

  it('shows an athlete when Results is chosen', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('tab', { name: 'Results' }));

    expect(document.getElementById('view-panel-schedule')).toHaveClass('d_none');
    expect(screen.getByText('Lena Berg')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Scrollable heat results' })).toHaveAttribute(
      'tabindex',
      '0',
    );
  });

  it('switches tabs using arrow keys and exposes the active panel', async () => {
    const user = userEvent.setup();
    render(<App />);

    const scheduleTab = screen.getByRole('tab', { name: 'Schedule' });
    const resultsTab = screen.getByRole('tab', { name: 'Results' });
    const medalsTab = screen.getByRole('tab', { name: 'Medals' });
    scheduleTab.focus();
    await user.keyboard('{ArrowRight}');

    expect(resultsTab).toHaveFocus();
    expect(resultsTab).toHaveAttribute('aria-selected', 'true');
    expect(resultsTab).toHaveAttribute('tabindex', '0');
    expect(scheduleTab).toHaveAttribute('tabindex', '-1');
    expect(screen.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', 'view-tab-results');
    expect(screen.getByRole('tabpanel')).toHaveAttribute('id', 'view-panel-results');
    expect(screen.getByText('Lena Berg')).toBeInTheDocument();

    await user.keyboard('{End}');
    expect(medalsTab).toHaveFocus();
    expect(screen.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', 'view-tab-medals');

    await user.keyboard('{Home}');
    expect(scheduleTab).toHaveFocus();
    expect(screen.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', 'view-tab-schedule');

    await user.keyboard('{ArrowLeft}');
    expect(medalsTab).toHaveFocus();
    expect(medalsTab).toHaveAttribute('aria-selected', 'true');
  });

  it('associates each tab with its panel and keeps inactive tabs out of the tab order', () => {
    render(<App />);

    const tablist = screen.getByRole('tablist', { name: 'Championship views' });
    expect(tablist).toHaveAttribute('aria-orientation', 'horizontal');

    for (const tab of screen.getAllByRole('tab')) {
      const panelId = tab.getAttribute('aria-controls');
      expect(panelId).not.toBeNull();
      const panel = document.getElementById(panelId ?? '');
      expect(panel).toHaveAttribute('aria-labelledby', tab.id);

      if (tab.getAttribute('aria-selected') === 'true') {
        expect(tab).toHaveAttribute('tabindex', '0');
        expect(panel).not.toHaveAttribute('hidden');
      } else {
        expect(tab).toHaveAttribute('tabindex', '-1');
        expect(panel).toHaveAttribute('hidden');
      }
    }

    expect(document.getElementById('view-panel-schedule')).toHaveClass('d_flex');
  });

  it('labels result standings with text and exposes sortable table headers', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('tab', { name: 'Results' }));

    expect(screen.getByRole('columnheader', { name: 'Athlete' })).toBeInTheDocument();
    expect(screen.getByRole('rowheader', { name: 'Lena Berg' })).toBeInTheDocument();
    expect(screen.getAllByRole('cell', { name: 'Qualified' })).toHaveLength(2);
    expect(screen.getAllByRole('cell', { name: 'Eliminated' })).toHaveLength(2);
    expect(screen.getByRole('columnheader', { name: 'Rank' })).toHaveAttribute(
      'aria-sort',
      'ascending',
    );
    expect(screen.getAllByRole('rowheader')[0]).toHaveTextContent('Lena Berg');

    await user.click(screen.getByRole('button', { name: 'Sort by Bib' }));
    expect(screen.getByRole('columnheader', { name: 'Bib' })).toHaveAttribute(
      'aria-sort',
      'descending',
    );
    expect(screen.getByRole('columnheader', { name: 'Rank' })).not.toHaveAttribute('aria-sort');
    expect(screen.getAllByRole('rowheader')[0]).toHaveTextContent('Hana Novak');

    await user.keyboard('{Enter}');
    expect(screen.getByRole('columnheader', { name: 'Bib' })).toHaveAttribute(
      'aria-sort',
      'ascending',
    );
    expect(screen.getAllByRole('rowheader')[0]).toHaveTextContent('Sofia Rossi');

    await user.click(screen.getByRole('button', { name: 'Sort by Rank' }));
    expect(screen.getByRole('columnheader', { name: 'Rank' })).toHaveAttribute(
      'aria-sort',
      'descending',
    );
    expect(screen.getAllByRole('rowheader')[0]).toHaveTextContent('Hana Novak');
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

    expect(heatOneDetails).toHaveAttribute('aria-expanded', 'false');
    expect(heatOneDetails).toHaveAttribute('aria-controls', 'session-detail-heat-1');
    await user.click(heatOneDetails);

    expect(screen.getByText('First run starts at 10:15.')).toBeInTheDocument();
    expect(heatOneDetails).toHaveAttribute('aria-expanded', 'true');

    await user.keyboard('{Enter}');
    expect(document.getElementById('session-detail-heat-1')).toHaveAttribute('aria-hidden', 'true');
    expect(document.getElementById('session-detail-heat-1')).toHaveAttribute('inert');
    expect(heatOneDetails).toHaveAttribute('aria-expanded', 'false');
  });

  it('opens and closes alert preferences', async () => {
    const user = userEvent.setup();
    render(<App />);

    const main = screen.getByRole('main');
    expect(main).not.toHaveAttribute('inert');
    await user.click(screen.getByRole('button', { name: 'Manage alerts' }));
    const dialog = screen.getByRole('dialog', { name: 'Alert preferences' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(main).not.toContainElement(dialog);
    expect(main).toHaveAttribute('inert');
    expect(screen.getByRole('checkbox', { name: 'Heat changes' })).toHaveFocus();
    expect(screen.getByRole('checkbox', { name: 'Heat changes' })).not.toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Medal ceremonies' })).not.toBeChecked();

    await user.keyboard('{Shift>}{Tab}{/Shift}');
    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();
    await user.keyboard('{Tab}');
    expect(screen.getByRole('checkbox', { name: 'Heat changes' })).toHaveFocus();
    await user.keyboard(' ');
    expect(screen.getByRole('checkbox', { name: 'Heat changes' })).toBeChecked();

    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(main).not.toHaveAttribute('inert');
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

    expect(screen.getByText('Link copied').closest('[role="status"]')).toBeInTheDocument();
  });

  it('exposes the save event toggle state', async () => {
    const user = userEvent.setup();
    render(<App />);

    const saveButton = screen.getByRole('button', { name: 'Save event' });
    expect(saveButton).toHaveAttribute('aria-pressed', 'false');
    await user.click(saveButton);
    expect(saveButton).toHaveAttribute('aria-pressed', 'true');
    await user.keyboard(' ');
    expect(saveButton).toHaveAttribute('aria-pressed', 'false');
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
    await user.click(screen.getByRole('radio', { name: 'Live only' }));
    await checkAccessibility();
    await user.click(screen.getByRole('radio', { name: 'Finished' }));
    await checkAccessibility();
    await user.click(screen.getByRole('radio', { name: 'All sessions' }));
    await user.click(screen.getByRole('button', { name: 'Manage alerts' }));
    await checkAccessibility();
  });
});
