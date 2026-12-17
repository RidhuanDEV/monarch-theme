'use client';

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';

export interface UseControllableStateOptions<T> {
  readonly value: T | undefined;
  readonly defaultValue: T;
  readonly onChange?: ((next: T) => void) | undefined;
}

/**
 * Shared controlled/uncontrolled state hook for Monarch interactive primitives.
 */
export function useControllableState<T>({
  value,
  defaultValue,
  onChange,
}: UseControllableStateOptions<T>): readonly [T, (next: T) => void] {
  const [internal, setInternal] = useState<T>(defaultValue);
  const isControlled = value !== undefined;
  const current = isControlled ? value : internal;

  const setValue = useCallback(
    (next: T) => {
      if (!isControlled) {
        setInternal(next);
      }
      onChange?.(next);
    },
    [isControlled, onChange],
  );

  return [current, setValue] as const;
}

export interface UseDisclosureOptions {
  readonly defaultOpen?: boolean;
  readonly open?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
}

export interface UseDisclosureReturn {
  readonly open: boolean;
  readonly onOpen: () => void;
  readonly onClose: () => void;
  readonly onToggle: () => void;
  readonly setOpen: (open: boolean) => void;
}

/**
 * Disclosure state hook for dialogs, drawers, popovers, and collapsibles.
 */
export function useDisclosure(options: UseDisclosureOptions = {}): UseDisclosureReturn {
  const [open, setOpen] = useControllableState<boolean>({
    value: options.open,
    defaultValue: options.defaultOpen ?? false,
    onChange: options.onOpenChange,
  });

  const onOpen = useCallback(() => {
    setOpen(true);
  }, [setOpen]);

  const onClose = useCallback(() => {
    setOpen(false);
  }, [setOpen]);

  const onToggle = useCallback(() => {
    setOpen(!open);
  }, [open, setOpen]);

  return { open, onOpen, onClose, onToggle, setOpen };
}

/**
 * Debounces rapidly changing values (e.g., search inputs, filter bars).
 */
export function useDebouncedValue<T>(value: T, delayMs = 200): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    if (delayMs <= 0) return undefined;
    const timer = window.setTimeout(() => {
      setDebounced(value);
    }, delayMs);
    return () => {
      window.clearTimeout(timer);
    };
  }, [delayMs, value]);

  return delayMs <= 0 ? value : debounced;
}

/**
 * SSR-safe CSS media query subscription hook.
 */
export function useMediaQuery(query: string, defaultMatches = false): boolean {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
        return () => undefined;
      }
      const mq = window.matchMedia(query);
      mq.addEventListener('change', onStoreChange);
      return () => {
        mq.removeEventListener('change', onStoreChange);
      };
    },
    [query],
  );

  const getSnapshot = useCallback((): boolean => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return defaultMatches;
    }
    return window.matchMedia(query).matches;
  }, [defaultMatches, query]);

  return useSyncExternalStore(subscribe, getSnapshot, () => defaultMatches);
}

/**
 * Returns true when the OS prefers reduced motion.
 */
export function useReducedMotion(): boolean {
  return useMediaQuery('(prefers-reduced-motion: reduce)', false);
}
