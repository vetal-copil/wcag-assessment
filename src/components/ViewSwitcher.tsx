import { type KeyboardEvent, useRef } from 'react';
import { css } from 'styled-system/css';

import { copy, type ViewId, type ViewOption, views } from '../data/fixtures';

export interface ViewSwitcherProps {
  activeView: ViewId;
  onViewChange: (view: ViewId) => void;
}

const tabClass = css({
  alignItems: 'center',
  borderBottomColor: 'transparent',
  borderBottomStyle: 'solid',
  borderBottomWidth: 'sm',
  color: 'text.primary',
  display: 'inline-flex',
  px: '4',
  py: '2',
  textDecoration: 'none',
  textStyle: 't_small_b',
  minH: '11',
  _hover: { color: 'text.link_hover' },
  '&[aria-selected=true]': {
    borderBottomColor: 'border.selected',
    color: 'text.selected',
  },
  _focusVisible: {
    outlineColor: 'focus.default',
    outlineOffset: '0.125rem',
    outlineStyle: 'solid',
    outlineWidth: '0.125rem',
  },
});

export function ViewSwitcher({ activeView, onViewChange }: ViewSwitcherProps) {
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    let nextIndex: number;

    switch (event.key) {
      case 'ArrowRight':
        nextIndex = (currentIndex + 1) % views.length;
        break;
      case 'ArrowLeft':
        nextIndex = (currentIndex - 1 + views.length) % views.length;
        break;
      case 'Home':
        nextIndex = 0;
        break;
      case 'End':
        nextIndex = views.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    const nextView = views[nextIndex];
    if (nextView !== undefined) {
      onViewChange(nextView.id);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div
      role="tablist"
      aria-label={copy.views}
      aria-orientation="horizontal"
      className={css({
        borderBottomColor: 'border.secondary',
        borderBottomStyle: 'solid',
        borderBottomWidth: 'xs',
        display: 'flex',
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: '2',
      })}
    >
      {views.map((view: ViewOption, index) => (
        <button
          key={view.id}
          ref={(element) => {
            tabRefs.current[index] = element;
          }}
          id={`view-tab-${view.id}`}
          type="button"
          role="tab"
          aria-selected={view.id === activeView}
          aria-controls={`view-panel-${view.id}`}
          tabIndex={view.id === activeView ? 0 : -1}
          className={tabClass}
          onClick={() => onViewChange(view.id)}
          onKeyDown={(event) => handleKeyDown(event, index)}
        >
          {view.label}
        </button>
      ))}
    </div>
  );
}

ViewSwitcher.displayName = 'ViewSwitcher';
