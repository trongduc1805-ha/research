import { useState, useEffect, useCallback } from 'react';
import { get, set, del } from 'idb-keyval';

type SetValue<T> = (value: T | ((val: T) => T)) => void;

export function usePersistentState<T>(key: string, initialValue: T): [T, SetValue<T>] {
  const [state, setState] = useState<T>(initialValue);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    get<T>(key)
      .then(value => {
        if (value !== undefined && value !== null) {
          setState(value);
        } else {
          setState(initialValue);
        }
      })
      .catch(err => {
        console.error(`Failed to retrieve state for key "${key}" from IndexedDB:`, err);
        setState(initialValue); // Fallback to initial value on error
      })
      .finally(() => {
        setIsInitialized(true);
      });
  }, [key]);

  const setPersistentState: SetValue<T> = useCallback(
    (newValue) => {
      setState(prevState => {
        const valueToStore = newValue instanceof Function ? newValue(prevState) : newValue;
        set(key, valueToStore)
          .catch(err => {
            console.error(`Failed to save state for key "${key}" to IndexedDB:`, err);
          });
        return valueToStore;
      });
    },
    [key]
  );
  
  // Return the initialValue until the state is loaded from IndexedDB
  // to prevent rendering with incomplete/default data.
  return [isInitialized ? state : initialValue, setPersistentState];
}