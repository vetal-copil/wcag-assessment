import { useState } from 'react';
import { css } from 'styled-system/css';

import { copy, type Session } from '../data/fixtures';

export interface ScheduleListProps {
  sessions: readonly Session[];
}

const detailsButtonClass = css({
  bg: 'surface.brand',
  borderColor: 'border.brand',
  borderRadius: 'md',
  borderStyle: 'solid',
  borderWidth: 'xs',
  color: 'text.on_brand',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '2',
  h: '11',
  ml: 'auto',
  px: '4',
  textStyle: 't_small_b',
  _hover: { bg: 'action.brand_hover' },
  _focusVisible: {
    outlineColor: 'focus.default',
    outlineOffset: '0.125rem',
    outlineStyle: 'solid',
    outlineWidth: '0.125rem',
  },
});

const detailsPanelClass = css({
  bg: 'surface.base_alt',
  borderTopColor: 'border.secondary',
  borderTopStyle: 'solid',
  borderTopWidth: '0',
  display: 'grid',
  flexBasis: '100%',
  gridTemplateRows: '0fr',
  opacity: '0',
  transition:
    'grid-template-rows 250ms ease, opacity 250ms ease, padding-top 250ms ease, border-top-width 250ms ease',
  _motionReduce: {
    transition: 'none',
  },
  '&[data-expanded=true]': {
    borderTopWidth: 'xs',
    gridTemplateRows: '1fr',
    opacity: '1',
    pt: '3',
  },
});

const detailsContentClass = css({
  minH: '0',
  overflow: 'hidden',
});

export function ScheduleList({ sessions }: ScheduleListProps) {
  const [expandedIds, setExpandedIds] = useState<ReadonlySet<string>>(() => new Set());

  const handleToggle = (sessionId: string) => {
    setExpandedIds((current) => {
      const next = new Set(current);
      if (next.has(sessionId)) {
        next.delete(sessionId);
      } else {
        next.add(sessionId);
      }
      return next;
    });
  };

  return (
    <section
      aria-label={copy.sessionSchedule}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: focus lets keyboard users scroll this region
      tabIndex={0}
      className={`schedule-scroll-region ${css({
        _focusVisible: {
          outlineColor: 'focus.default',
          outlineOffset: '0.125rem',
          outlineStyle: 'solid',
          outlineWidth: '0.125rem',
        },
      })}`}
    >
      <ul
        className={css({
          display: 'flex',
          flexDirection: 'column',
          gap: '3',
          listStyle: 'none',
          m: '0',
          p: '0',
        })}
      >
        {sessions.map((session) => {
          const isExpanded = expandedIds.has(session.id);

          return (
            <li
              key={session.id}
              className={css({
                alignItems: { md: 'center' },
                bg: 'surface.base',
                borderColor: 'border.secondary',
                borderRadius: 'lg',
                borderStyle: 'solid',
                borderWidth: 'xs',
                display: 'flex',
                flexDirection: { base: 'column', md: 'row' },
                flexWrap: 'wrap',
                gap: '3',
                p: '4',
              })}
            >
              <h2 className={css({ color: 'text.primary', textStyle: 'h_small' })}>
                {session.name}
              </h2>
              <p className={css({ color: 'text.secondary', textStyle: 't_small' })}>
                {session.venue}
              </p>
              <p className={css({ color: 'text.primary', textStyle: 't_small' })}>
                {session.status}
              </p>
              <button
                type="button"
                aria-expanded={isExpanded}
                aria-controls={`session-detail-${session.id}`}
                aria-label={copy.detailsFor(session.name)}
                className={detailsButtonClass}
                onClick={() => handleToggle(session.id)}
              >
                {copy.details}
                <svg
                  aria-hidden="true"
                  focusable="false"
                  data-expanded={isExpanded}
                  viewBox="0 0 16 16"
                  className={css({
                    fill: 'none',
                    h: '4',
                    stroke: 'currentColor',
                    strokeLinecap: 'round',
                    strokeLinejoin: 'round',
                    strokeWidth: '2',
                    transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 200ms ease',
                    w: '4',
                    _motionReduce: { transition: 'none' },
                  })}
                >
                  <path d="m3 6 5 5 5-5" />
                </svg>
              </button>
              <div
                id={`session-detail-${session.id}`}
                aria-hidden={!isExpanded}
                inert={!isExpanded}
                data-expanded={isExpanded}
                className={detailsPanelClass}
              >
                <div className={detailsContentClass}>
                  <p
                    className={css({
                      color: 'text.primary',
                      textStyle: 't_small',
                      w: 'full',
                    })}
                  >
                    {session.detail}
                  </p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

ScheduleList.displayName = 'ScheduleList';
