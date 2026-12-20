import * as React from 'react';

interface HistoryState<T> {
  past: T[];
  present: T;
  future: T[];
}

export function useUndoRedo<T>(initialValue: T, maxHistory = 40) {
  const [history, setHistory] = React.useState<HistoryState<T>>({
    past: [],
    present: initialValue,
    future: [],
  });

  const reset = React.useCallback((next: T) => {
    setHistory({ past: [], present: next, future: [] });
  }, []);

  const set = React.useCallback(
    (updater: T | ((prev: T) => T)) => {
      setHistory((curr) => {
        const nextPresent =
          typeof updater === 'function'
            ? (updater as (prev: T) => T)(curr.present)
            : updater;
        if (Object.is(nextPresent, curr.present)) return curr;
        const nextPast = [...curr.past.slice(-(maxHistory - 1)), curr.present];
        return { past: nextPast, present: nextPresent, future: [] };
      });
    },
    [maxHistory]
  );

  const undo = React.useCallback(() => {
    setHistory((curr) => {
      if (curr.past.length === 0) return curr;
      const previous = curr.past[curr.past.length - 1];
      return {
        past: curr.past.slice(0, -1),
        present: previous,
        future: [curr.present, ...curr.future.slice(0, maxHistory - 1)],
      };
    });
  }, [maxHistory]);

  const redo = React.useCallback(() => {
    setHistory((curr) => {
      if (curr.future.length === 0) return curr;
      const next = curr.future[0];
      return {
        past: [...curr.past.slice(-(maxHistory - 1)), curr.present],
        present: next,
        future: curr.future.slice(1),
      };
    });
  }, [maxHistory]);

  return {
    state: history.present,
    set,
    reset,
    undo,
    redo,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
  };
}
