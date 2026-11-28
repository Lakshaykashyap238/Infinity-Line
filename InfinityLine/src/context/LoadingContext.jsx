
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

const LoadingContext = createContext(null);

export function LoadingProvider({ children }) {
  const [activeLoads, setActiveLoads] = useState(() => new Set());

  // Start a new independent loading task
  const startLoading = useCallback(() => {
    const token = Symbol("loading-task");

    setActiveLoads((previous) => {
      const next = new Set(previous);
      next.add(token);
      return next;
    });

    return token;
  }, []);

  // Stop only the corresponding loading task
  const stopLoading = useCallback((token) => {
    if (!token) return;

    setActiveLoads((previous) => {
      if (!previous.has(token)) return previous;

      const next = new Set(previous);
      next.delete(token);
      return next;
    });
  }, []);

  // Loader stays visible exactly while API tasks are active
  const isLoading = activeLoads.size > 0;

  const value = useMemo(
    () => ({
      isLoading,
      startLoading,
      stopLoading,
    }),
    [isLoading, startLoading, stopLoading]
  );

  return (
    <LoadingContext.Provider value={value}>
      {children}
    </LoadingContext.Provider>
  );
}

// Access global loading state and controls
export function useGlobalLoading() {
  const context = useContext(LoadingContext);

  if (!context) {
    throw new Error(
      "useGlobalLoading must be used inside LoadingProvider"
    );
  }

  return context;
}

// Optional: Read only the loading boolean
export function useLoadingState() {
  const { isLoading } = useGlobalLoading();
  return isLoading;
}
