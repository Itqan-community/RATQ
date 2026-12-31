import React from 'react';
import { describe, it, expect, vi, beforeAll } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import '@/i18n/config';
import { CommandPalette } from '@/components/layout/CommandPalette';

beforeAll(() => {
  Element.prototype.scrollIntoView = () => {};
});

const Path = () => <span data-testid="path">{useLocation().pathname}</span>;
const open = (onClose = () => {}) =>
  render(
    <MemoryRouter>
      <CommandPalette isOpen onClose={onClose} />
      <Path />
    </MemoryRouter>
  );
const input = () => screen.getByRole('textbox');
const options = () => screen.getAllByRole('option');
const selected = () => options().findIndex((o) => o.getAttribute('aria-selected') === 'true');
const press = (key: string) => fireEvent.keyDown(input(), { key });

describe('CommandPalette keyboard', () => {
  it('arrows move the highlight and wrap around', () => {
    open();
    expect(selected()).toBe(0);
    press('ArrowDown');
    expect(selected()).toBe(1);
    press('ArrowUp');
    press('ArrowUp');
    expect(selected()).toBe(options().length - 1);
    press('ArrowDown');
    expect(selected()).toBe(0);
  });

  it('typing moves the highlight back to the first result', () => {
    open();
    press('ArrowDown');
    fireEvent.change(input(), { target: { value: 'a' } });
    expect(selected()).toBe(0);
  });

  it('Enter opens the highlighted item and closes', () => {
    const onClose = vi.fn();
    open(onClose);
    // The last item is always a quick link; the developer portal lives at /app.
    press('ArrowUp');
    press('Enter');
    expect(screen.getByTestId('path').textContent).toBe('/app');
    expect(onClose).toHaveBeenCalled();
  });
});
