import { css } from 'styled-system/css';

import { copy, type SessionFilterId, sessionFilters } from '../data/fixtures';

export interface SessionFiltersProps {
  activeFilter: SessionFilterId;
  onFilterChange: (filter: SessionFilterId) => void;
}

const chipClass = css({
  alignItems: 'center',
  bg: 'surface.base',
  borderColor: 'border.primary',
  borderRadius: 'full',
  borderStyle: 'solid',
  borderWidth: 'xs',
  color: 'text.primary',
  cursor: 'pointer',
  display: 'inline-flex',
  h: '11',
  px: '4',
  position: 'relative',
  textStyle: 't_small',
  userSelect: 'none',
  '&[data-selected=true]': {
    bg: 'surface.brand',
    borderColor: 'border.brand',
    color: 'text.on_brand',
  },
  _focusWithin: {
    outlineColor: 'focus.default',
    outlineOffset: '0.125rem',
    outlineStyle: 'solid',
    outlineWidth: '0.125rem',
  },
  _hover: { bg: 'surface.subtle' },
  '&[data-selected=true]:hover': {
    bg: 'action.brand_hover',
  },
});

const filterOptionClass = css({
  flex: '1',
  justifyContent: 'center',
  minW: '0',
});

export function SessionFilters({ activeFilter, onFilterChange }: SessionFiltersProps) {
  return (
    <fieldset className={css({ border: '0', m: '0', p: '0' })}>
      <legend className={css({ srOnly: true })}>{copy.filterSessions}</legend>
      <div
        className={css({
          display: 'flex',
          flexDirection: { base: 'column', md: 'row' },
          gap: '2',
        })}
      >
        {sessionFilters.map((filter) => {
          const isSelected = filter.id === activeFilter;

          return (
            <label
              key={filter.id}
              className={`${chipClass} ${filterOptionClass}`}
              data-selected={isSelected}
            >
              <input
                type="radio"
                name="session-filter"
                value={filter.id}
                checked={isSelected}
                onChange={() => onFilterChange(filter.id)}
                className={css({
                  cursor: 'pointer',
                  h: 'full',
                  inset: '0',
                  m: '0',
                  opacity: '0',
                  position: 'absolute',
                  w: 'full',
                })}
              />
              <span className={css({ pointerEvents: 'none' })}>
                {filter.label}
                {isSelected && <span aria-hidden="true">{' ✓'}</span>}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

SessionFilters.displayName = 'SessionFilters';
