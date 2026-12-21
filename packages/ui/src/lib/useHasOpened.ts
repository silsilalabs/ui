import { useState } from 'react';

/**
 * True from the first render where `open` is true, and stays true after. Lets an
 * overlay skip loading its lazy implementation until it is first opened, then keep it
 * mounted so close animations and focus restore still run.
 */
export function useHasOpened(open: boolean): boolean {
  const [opened, setOpened] = useState(open);
  if (open && !opened) setOpened(true);
  return opened || open;
}
