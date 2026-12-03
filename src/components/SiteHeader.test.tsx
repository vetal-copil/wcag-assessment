import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { describe, expect, it, vi } from 'vitest';

import { SiteHeader } from './SiteHeader';

describe('SiteHeader', () => {
  it('provides accessible labels for its graphic and icon-only actions', () => {
    render(<SiteHeader onManageAlerts={vi.fn()} />);

    expect(
      screen.getByRole('img', {
        name: 'Alpine skiing course with 58 gates and a vertical drop of 180 m',
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save event' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    expect(screen.getByRole('button', { name: 'Copy link' })).toBeInTheDocument();
  });

  it('toggles save state, announces link copy, and opens alert preferences', () => {
    const onManageAlerts = vi.fn();
    render(<SiteHeader onManageAlerts={onManageAlerts} />);

    const saveButton = screen.getByRole('button', { name: 'Save event' });
    fireEvent.click(saveButton);
    expect(saveButton).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(saveButton);
    expect(saveButton).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(screen.getByRole('button', { name: 'Copy link' }));
    expect(screen.getByRole('status')).toHaveTextContent('Link copied');

    fireEvent.click(screen.getByRole('button', { name: 'Manage alerts' }));
    expect(onManageAlerts).toHaveBeenCalledTimes(1);
  });
});
