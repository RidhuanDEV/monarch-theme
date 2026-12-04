import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';

export type PackageManager = 'pnpm' | 'npm' | 'yarn' | 'bun';

export interface DocsPreferencesValue {
  readonly packageManager: PackageManager;
  readonly setPackageManager: (pm: PackageManager) => void;
  readonly searchOpen: boolean;
  readonly setSearchOpen: (open: boolean) => void;
  readonly mobileNavOpen: boolean;
  readonly setMobileNavOpen: (open: boolean) => void;
}

const PM_STORAGE_KEY = 'monarch-docs-pm';
const DocsPreferencesContext = createContext<DocsPreferencesValue | null>(null);

function isPackageManager(v: string | null): v is PackageManager {
  return v === 'pnpm' || v === 'npm' || v === 'yarn' || v === 'bun';
}

function subscribeStorage(cb: () => void): () => void {
  if (typeof window === 'undefined') return () => undefined;
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener('storage', cb);
  };
}

export function DocsPreferencesProvider(props: { readonly children: ReactNode }) {
  const storedPm = useSyncExternalStore(
    subscribeStorage,
    () => {
      if (typeof window === 'undefined') return null;
      try {
        return window.localStorage.getItem(PM_STORAGE_KEY);
      } catch {
        return null;
      }
    },
    () => null,
  );

  const [pmOverride, setPmOverride] = useState<PackageManager | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const packageManager: PackageManager =
    pmOverride ?? (isPackageManager(storedPm) ? storedPm : 'pnpm');

  const setPackageManager = useCallback((next: PackageManager) => {
    setPmOverride(next);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(PM_STORAGE_KEY, next);
      } catch {
        // Ignore storage errors in private mode.
      }
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const value = useMemo<DocsPreferencesValue>(
    () => ({
      packageManager,
      setPackageManager,
      searchOpen,
      setSearchOpen,
      mobileNavOpen,
      setMobileNavOpen,
    }),
    [packageManager, setPackageManager, searchOpen, mobileNavOpen],
  );

  return (
    <DocsPreferencesContext.Provider value={value}>
      {props.children}
    </DocsPreferencesContext.Provider>
  );
}

export function useDocsPreferences(): DocsPreferencesValue {
  const ctx = useContext(DocsPreferencesContext);
  if (!ctx) {
    throw new Error('useDocsPreferences must be used inside <DocsPreferencesProvider>.');
  }
  return ctx;
}
