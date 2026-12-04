import { useCallback, useState } from 'react';
import { createPortal } from 'react-dom';
import { css } from 'styled-system/css';
import { Stack } from 'styled-system/jsx';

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
      inert={isAlertsOpen}
      className={`app-main ${css({
        color: 'text.primary',
        maxW: { md: '48rem' },
        mx: 'auto',
        px: { base: '4', md: '8' },
        py: { base: '6', md: '8' },
        w: 'full',
      })}`}
    >
      <Stack gap="6" className="app-layout">
        <SiteHeader onManageAlerts={() => setIsAlertsOpen(true)} />
        {isAlertsOpen && createPortal(<AlertsModal onClose={handleCloseAlerts} />, document.body)}
        <ViewSwitcher activeView={activeView} onViewChange={setActiveView} />
        <section
          id="view-panel-schedule"
          role="tabpanel"
          aria-labelledby="view-tab-schedule"
          // biome-ignore lint/a11y/noNoninteractiveTabindex: tab panels must be keyboard reachable
          tabIndex={0}
          hidden={activeView !== 'schedule'}
          className={css({
            display: activeView === 'schedule' ? 'flex' : 'none',
            flex: '1',
            flexDirection: 'column',
            gap: '4',
          })}
        >
          {activeView === 'schedule' && (
            <>
              <SessionFilters activeFilter={activeFilter} onFilterChange={setActiveFilter} />
              <p role="status" aria-atomic="true" className={css({ srOnly: true })}>
                {copy.showingSessions(visibleSessions.length)}
              </p>
              <ScheduleList sessions={visibleSessions} />
            </>
          )}
        </section>
        <section
          id="view-panel-results"
          role="tabpanel"
          aria-labelledby="view-tab-results"
          // biome-ignore lint/a11y/noNoninteractiveTabindex: tab panels must be keyboard reachable
          tabIndex={0}
          hidden={activeView !== 'results'}
        >
          {activeView === 'results' && <ResultsTable />}
        </section>
        <section
          id="view-panel-medals"
          role="tabpanel"
          aria-labelledby="view-tab-medals"
          // biome-ignore lint/a11y/noNoninteractiveTabindex: tab panels must be keyboard reachable
          tabIndex={0}
          hidden={activeView !== 'medals'}
        >
          {activeView === 'medals' && (
            <p className={css({ color: 'text.primary', textStyle: 't_medium' })}>{copy.medals}</p>
          )}
        </section>
      </Stack>
    </main>
  );
}

App.displayName = 'App';
