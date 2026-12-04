import { type KeyboardEvent, useEffect, useRef } from 'react';
import { css } from 'styled-system/css';
import { Stack } from 'styled-system/jsx';

import { copy } from '../data/fixtures';

export interface AlertsModalProps {
  onClose: () => void;
}

const closeButtonClass = css({
  alignSelf: 'flex-end',
  bg: 'surface.brand',
  borderColor: 'border.brand',
  borderRadius: 'md',
  borderStyle: 'solid',
  borderWidth: 'xs',
  color: 'text.on_brand',
  cursor: 'pointer',
  h: '11',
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

const checkboxClass = css({
  accentColor: 'graphics.brand',
  h: '5',
  w: '5',
  _focusVisible: {
    outlineColor: 'focus.default',
    outlineOffset: '0.125rem',
    outlineStyle: 'solid',
    outlineWidth: '0.125rem',
  },
});

const labelClass = css({
  alignItems: 'center',
  color: 'text.primary',
  cursor: 'pointer',
  display: 'flex',
  gap: '3',
  minH: '11',
  textStyle: 't_medium',
});

export function AlertsModal({ onClose }: AlertsModalProps) {
  const heatChangesRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previouslyFocused = document.activeElement;
    heatChangesRef.current?.focus();

    return () => {
      if (previouslyFocused instanceof HTMLElement) {
        previouslyFocused.focus();
      }
    };
  }, []);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      onClose();
      return;
    }

    if (event.key === 'Tab') {
      const focusableElements = dialogRef.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
      );
      const firstElement = focusableElements?.item(0);
      const lastElement = focusableElements?.item(focusableElements.length - 1);

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement?.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement?.focus();
      }
    }
  };

  return (
    <div
      className={css({
        alignItems: 'center',
        bg: 'surface.scrim',
        display: 'flex',
        inset: '0',
        justifyContent: 'center',
        p: '4',
        position: 'fixed',
        zIndex: '10',
      })}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="alert-preferences-title"
        onKeyDown={handleKeyDown}
        className={css({
          bg: 'surface.elevated',
          borderColor: 'border.secondary',
          borderRadius: 'lg',
          borderStyle: 'solid',
          borderWidth: 'xs',
          color: 'text.primary',
          maxW: '24rem',
          maxH: 'full',
          overflowY: 'auto',
          p: '6',
          w: 'full',
        })}
      >
        <Stack gap="4">
          <h2
            id="alert-preferences-title"
            className={css({ color: 'text.primary', textStyle: 'h_small' })}
          >
            {copy.alertTitle}
          </h2>
          <Stack gap="3">
            <label className={labelClass}>
              <input ref={heatChangesRef} type="checkbox" className={checkboxClass} />
              {copy.heatChanges}
            </label>
            <label className={labelClass}>
              <input type="checkbox" className={checkboxClass} />
              {copy.medalCeremonies}
            </label>
          </Stack>
          <button type="button" className={closeButtonClass} onClick={onClose}>
            {copy.close}
          </button>
        </Stack>
      </div>
    </div>
  );
}

AlertsModal.displayName = 'AlertsModal';
