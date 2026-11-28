"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";

// How far each flow's tour has played, shared with the left nav. The setter lives in its own
// context so flows that only write never re-render when the numbers change.

const Setter = createContext<{ setProgress: (id: string, value: number) => void }>({ setProgress: () => {} });
const Values = createContext<Record<string, number>>({});

export function FlowProgressProvider({ children }: { children: React.ReactNode }) {
  const [values, setValues] = useState<Record<string, number>>({});
  const setProgress = useCallback((id: string, value: number) => {
    setValues((v) => (v[id] === value ? v : { ...v, [id]: value }));
  }, []);
  const setter = useMemo(() => ({ setProgress }), [setProgress]);
  return (
    <Setter.Provider value={setter}>
      <Values.Provider value={values}>{children}</Values.Provider>
    </Setter.Provider>
  );
}

export const useFlowProgress = () => useContext(Setter);
export const useFlowProgressValues = () => useContext(Values);
