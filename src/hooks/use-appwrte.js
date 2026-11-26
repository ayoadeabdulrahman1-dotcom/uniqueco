// hook that accept function, params and dependencies and return a function that will be called when the dependencies change, and support loading state and error state and have a retry function that will call the function again with the same params
import { useState, useEffect, useCallback } from "react";

export function useAppwriteAction(action, params = [], deps = []) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const execute = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await action(...params);

      setResult(response);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [action, params]);

  useEffect(() => {
    execute();
  }, [...deps]);

  const retry = useCallback(() => {
    execute();
  }, []);

  return { loading, error, result, retry };
}
