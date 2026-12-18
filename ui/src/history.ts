// h4ckCodePlug — editor de codeplug multiplataforma para rádios DMR
// Copyright (C) 2026 Chris Cruz aka h4ckd4d
// SPDX-License-Identifier: GPL-3.0-or-later

import { useCallback, useState } from "react";

/** Estado com desfazer/refazer. */
export function useHistory<T>(initial: T, limit = 200) {
  const [state, setState] = useState({ past: [] as T[], present: initial, future: [] as T[] });

  const set = useCallback(
    (next: T | ((prev: T) => T)) =>
      setState((s) => {
        const value = typeof next === "function" ? (next as (p: T) => T)(s.present) : next;
        if (value === s.present) return s;
        return { past: [...s.past, s.present].slice(-limit), present: value, future: [] };
      }),
    [limit],
  );
  const reset = useCallback((value: T) => setState({ past: [], present: value, future: [] }), []);
  const undo = useCallback(
    () =>
      setState((s) =>
        s.past.length ? { past: s.past.slice(0, -1), present: s.past[s.past.length - 1], future: [s.present, ...s.future] } : s,
      ),
    [],
  );
  const redo = useCallback(
    () => setState((s) => (s.future.length ? { past: [...s.past, s.present], present: s.future[0], future: s.future.slice(1) } : s)),
    [],
  );

  return { value: state.present, set, reset, undo, redo, canUndo: state.past.length > 0, canRedo: state.future.length > 0 };
}
