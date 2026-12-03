import { css } from 'styled-system/css';
import { Stack } from 'styled-system/jsx';
import { useCallback, useState } from 'react';

import { AlertsModal } from './components/AlertsModal';
import { ResultsTable } from './components/ResultsTable';
import { ScheduleList } from './components/ScheduleList';
import { SessionFilters } from './components/SessionFilters';
import { SiteHeader } from './components/SiteHeader';
import { ViewSwitcher } from './components/ViewSwitcher';
import { copy, filterSessions, type SessionFilterId, sessions, type ViewId } from './data/fixtures';

export function App() {
  const [activeView, setActiveView] = useState<ViewId>('schedule');
  const [activeFilter, setActiveFilter] = useState<SessionFilterId>('all');
  const [isAlertsOpen, setIsAlertsOpen] = useState(false);

  const handleCloseAlerts = useCallback(() => {
    setIsAlertsOpen(false);
  }, []);

  const visibleSessions = filterSessions(sessions, activeFilter);

  return (
    <main
      className={css({
        color: 'text.primary',
        maxW: { md: '48rem' },
        mx: 'auto',
        px: { base: '4', md: '8' },
        py: { base: '6', md: '8' },
        w: 'full',
      })}
    >
      <Stack gap="6">
        <SiteHeader onManageAlerts={() => setIsAlertsOpen(true)} />
        {isAlertsOpen && <AlertsModal onClose={handleCloseAlerts} />}
        <ViewSwitcher activeView={activeView} onViewChange={setActiveView} />
        {activeView === 'schedule' && (
          <section
            id="view-panel-schedule"
            role="tabpanel"
            aria-labelledby="view-tab-schedule"
            tabIndex={0}
            className={css({ display: 'flex', flexDirection: 'column', gap: '4' })}
          >
            <SessionFilters activeFilter={activeFilter} onFilterChange={setActiveFilter} />
            <p role="status" aria-atomic="true" className={css({ srOnly: true })}>
              {copy.showingSessions(visibleSessions.length)}
            </p>
            <ScheduleList sessions={visibleSessions} />
          </section>
        )}
        {activeView === 'results' && (
          <section
            id="view-panel-results"
            role="tabpanel"
            aria-labelledby="view-tab-results"
            tabIndex={0}
          >
            <ResultsTable />
          </section>
        )}
        {activeView === 'medals' && (
          <section
            id="view-panel-medals"
            role="tabpanel"
            aria-labelledby="view-tab-medals"
            tabIndex={0}
          >
            <p className={css({ color: 'text.primary', textStyle: 't_medium' })}>{copy.medals}</p>
          </section>
        )}
      </Stack>
    </main>
  );
}

App.displayName = 'App';
