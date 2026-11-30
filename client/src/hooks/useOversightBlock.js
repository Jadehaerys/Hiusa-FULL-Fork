import { useCallback, useEffect, useRef, useState } from 'react';
import { useRefetchOnReturn } from './useRefetchOnReturn';

// One block of an oversight home page: its own loading, ready and error state, so a failing source
// takes down only the block that reads it. `fetcher` must be stable (a module function or a useCallback).
// A refresh when the tab comes back is silent: it never shows loading and never replaces data with an error.
export default function useOversightBlock(fetcher) {
  const [state, setState] = useState({ status: 'loading', data: null });
  const ticket = useRef(0);

  const run = useCallback(({ silent = false } = {}) => {
    ticket.current += 1;
    const mine = ticket.current;
    if (!silent) setState({ status: 'loading', data: null });
    return Promise.resolve()
      .then(fetcher)
      .then((data) => {
        if (mine !== ticket.current) return;
        setState((current) => (silent && current.status === 'ready' && JSON.stringify(current.data) === JSON.stringify(data) ? current : { status: 'ready', data }));
      })
      .catch(() => {
        if (!silent && mine === ticket.current) setState({ status: 'error', data: null });
      });
  }, [fetcher]);

  useEffect(() => {
    run();
    return () => { ticket.current += 1; };
  }, [run]);
  useRefetchOnReturn(() => run({ silent: true }));

  const reload = useCallback(() => run(), [run]);
  return { status: state.status, data: state.data, reload };
}
