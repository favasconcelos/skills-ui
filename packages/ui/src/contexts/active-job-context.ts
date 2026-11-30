import { createContext } from 'react';

export interface ActiveJobContextValue {
  activeJobId: string | null;
  openJob: (id: string | null) => void;
}

export const ActiveJobContext = createContext<ActiveJobContextValue | null>(null);
