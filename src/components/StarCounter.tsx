import { useEffect, useState } from "react";
export function StarCounter({ stars }: { stars: number }) {
  const [bump, setBump] = useState(false);
  useEffect(() => { if (!stars) return; setBump(true); const t = setTimeout(() => setBump(false), 500); return () => clearTimeout(t); }, [stars]);
  return (
    <div className={`flex items-center gap-2 rounded-full bg-star px-5 py-2 text-2xl font-bold text-star-foreground shadow-pop transition-transform ${bump ? "scale-125" : ""}`}>
      <span className={bump ? "animate-spin" : ""}>⭐</span><span dir="ltr">{stars}</span>
    </div>
  );
}
