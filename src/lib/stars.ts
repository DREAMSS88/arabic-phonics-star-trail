import { useEffect, useState } from "react";
const KEY = "psb-stars";
export function useStars() {
  const [stars, setStars] = useState(0);
  useEffect(() => { setStars(Number(localStorage.getItem(KEY) ?? 0)); }, []);
  const add = () => setStars((s) => { const n = s + 1; localStorage.setItem(KEY, String(n)); return n; });
  return { stars, add };
}
