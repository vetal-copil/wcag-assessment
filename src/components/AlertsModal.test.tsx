import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { describe, expect, it, vi } from 'vitest';

import { AlertsModal } from './AlertsModal';

describe('AlertsModal', () => {
  it('names the modal, focuses its first control, and restores focus on close', () => {
    const onClose = vi.fn();
    const opener = document.createElement('button');
    opener.type = 'button';
    opener.textContent = 'Open alerts';
    document.body.append(opener);
    opener.focus();
    const { unmount } = render(<AlertsModal onClose={onClose} />);

    const dialog = screen.getByRole('dialog', { name: 'Alert preferences' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveClass('bg_surface.elevated');
    expect(dialog).toHaveClass('max-h_full', 'ov-y_auto');
    expect(dialog.parentElement).toHaveClass('bg_surface.scrim');
    expect(screen.getByRole('checkbox', { name: 'Heat changes' })).toHaveFocus();

    fireEvent.keyDown(dialog, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledExactlyOnceWith();

    unmount();
    expect(opener).toHaveFocus();
    opener.remove();
  });

  it('wraps keyboard focus at both ends of the dialog', () => {
    render(<AlertsModal onClose={vi.fn()} />);

    const heatChanges = screen.getByRole('checkbox', { name: 'Heat changes' });
    const closeButton = screen.getByRole('button', { name: 'Close' });
    expect(closeButton).toHaveClass('as_flex-end');
    expect(closeButton).toHaveClass('bg_surface.brand');
    expect(closeButton).toHaveClass('c_text.on_brand');

    heatChanges.focus();
    fireEvent.keyDown(heatChanges, { key: 'Tab', shiftKey: true });
    expect(closeButton).toHaveFocus();

    closeButton.focus();
    fireEvent.keyDown(closeButton, { key: 'Tab' });
    expect(heatChanges).toHaveFocus();
  });
});
