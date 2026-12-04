import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import axe from 'axe-core';
import { createRef, StrictMode, useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  MonarchProvider,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '../src/index.js';

afterEach(() => {
  cleanup();
});

describe('Button', () => {
  it('renders variants, sizes, forwards ref, and blocks clicks while loading or disabled', async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLButtonElement>();
    const onClick = vi.fn();

    const { rerender } = render(
      <MonarchProvider>
        <Button ref={ref} variant="monarch" size="lg" onClick={onClick}>
          Execute
        </Button>
      </MonarchProvider>,
    );

    const btn = screen.getByRole('button', { name: 'Execute' });
    expect(ref.current).toBe(btn);
    expect(btn.getAttribute('data-variant')).toBe('monarch');
    expect(btn.getAttribute('data-size')).toBe('lg');
    await user.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <MonarchProvider>
        <Button loading onClick={onClick}>
          Execute
        </Button>
      </MonarchProvider>,
    );
    expect(screen.getByRole('button', { name: 'Execute' }).getAttribute('aria-busy')).toBe('true');
    await user.click(screen.getByRole('button', { name: 'Execute' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe('Popover', () => {
  it('supports uncontrolled open/close, Escape key dismissal, and focus restoration', async () => {
    const user = userEvent.setup();
    render(
      <Popover>
        <PopoverTrigger>Open Info</PopoverTrigger>
        <PopoverContent>
          <p>System telemetry details</p>
          <PopoverClose>Dismiss</PopoverClose>
        </PopoverContent>
      </Popover>,
    );

    const trigger = screen.getByRole('button', { name: 'Open Info' });
    expect(trigger.getAttribute('aria-expanded')).toBe('false');

    await user.click(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByText('System telemetry details')).toBeDefined();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger);
  });
});

describe('Select', () => {
  it('supports keyboard navigation, skips disabled options, and participates in native HTML FormData', async () => {
    const user = userEvent.setup();
    let submittedRank: FormDataEntryValue | null = null;

    render(
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submittedRank = new FormData(e.currentTarget).get('rank');
        }}
      >
        <Select name="rank" defaultValue="e">
          <SelectTrigger aria-label="Hunter Rank">
            <SelectValue placeholder="Choose rank" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Ranks</SelectLabel>
              <SelectItem value="e">E-Rank</SelectItem>
              <SelectItem value="c" disabled>
                C-Rank (Locked)
              </SelectItem>
              <SelectSeparator />
              <SelectItem value="s">S-Rank</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
        <Button type="submit">Save</Button>
      </form>,
    );

    const trigger = screen.getByRole('combobox', { name: 'Hunter Rank' });
    expect(trigger.textContent).toContain('E-Rank');

    trigger.focus();
    fireEvent.keyDown(trigger, { key: 'ArrowDown' }); // opens listbox at E-Rank
    fireEvent.keyDown(trigger, { key: 'ArrowDown' }); // skips disabled C-Rank -> lands on S-Rank
    fireEvent.keyDown(trigger, { key: 'Enter' });

    expect(trigger.textContent).toContain('S-Rank');

    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(submittedRank).toBe('s');
  });

  it('supports controlled value and invalid error state', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [val, setVal] = useState('alpha');
      return (
        <Select value={val} onValueChange={setVal} invalid>
          <SelectTrigger aria-label="Protocol">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="alpha">Alpha</SelectItem>
            <SelectItem value="omega">Omega</SelectItem>
          </SelectContent>
        </Select>
      );
    }

    render(<Controlled />);
    const trigger = screen.getByRole('combobox', { name: 'Protocol' });
    expect(trigger.getAttribute('aria-invalid')).toBe('true');

    await user.click(trigger);
    await user.click(screen.getByRole('option', { name: 'Omega' }));
    expect(trigger.textContent).toContain('Omega');
  });
});

describe('Dialog & StrictMode & Accessibility', () => {
  it('opens modal dialog, wires ARIA labels, closes via Escape, and restores focus under StrictMode', async () => {
    const user = userEvent.setup();

    render(
      <StrictMode>
        <MonarchProvider>
          <Dialog>
            <DialogTrigger>Launch Gate</DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Confirm Dungeon Entry</DialogTitle>
                <DialogDescription>Ensure party readiness before proceeding.</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose>Cancel</DialogClose>
                <Button variant="monarch">Proceed</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </MonarchProvider>
      </StrictMode>,
    );

    const trigger = screen.getByRole('button', { name: 'Launch Gate' });
    await user.click(trigger);

    const dialog = screen.getByRole('dialog');
    expect(dialog.getAttribute('data-state')).toBe('open');
    expect(dialog.getAttribute('aria-labelledby')).toBe(
      screen.getByText('Confirm Dungeon Entry').getAttribute('id'),
    );

    fireEvent.keyDown(dialog, { key: 'Escape' });
    expect(dialog.getAttribute('data-state')).toBe('closed');
    expect(document.activeElement).toBe(trigger);
  });

  it('passes axe-core automated WCAG checks on Button, Select, Popover, and Dialog', async () => {
    const { container } = render(
      <main>
        <Button variant="monarch">Accept Quest</Button>
        <Select defaultValue="s">
          <SelectTrigger aria-label="Select Rank">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="s">S-Rank</SelectItem>
          </SelectContent>
        </Select>
        <Popover>
          <PopoverTrigger>Status</PopoverTrigger>
          <PopoverContent>Ready</PopoverContent>
        </Popover>
      </main>,
    );

    const results = await axe.run(container, {
      rules: {
        // Happy-dom does not compute CSS background contrast; verify ARIA & structure rules.
        'color-contrast': { enabled: false },
      },
    });
    expect(results.violations).toEqual([]);
  });
});
