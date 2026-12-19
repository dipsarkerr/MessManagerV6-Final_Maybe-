// hooks/useFetch.jsx
// Loads data from the API when a page opens, and again when something in "deps" changes.
// Usage: const { data, error, reload } = useFetch(() => getBazar(messId, { month }), [messId, month]);

import { useCallback, useEffect, useState } from "react";

const useFetch = (loadData, deps) => {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let isCurrent = true; // ignores a slow old answer after the month or page changed
    loadData()
      .then((result) => {
        if (!isCurrent) return;
        setData(result);
        setError("");
      })
      .catch((err) => isCurrent && setError(err.message));
    return () => { isCurrent = false; };
  }, [...deps, version]);

  const reload = useCallback(() => setVersion((old) => old + 1), []);
  return { data, error, reload };
};

export default useFetch;
