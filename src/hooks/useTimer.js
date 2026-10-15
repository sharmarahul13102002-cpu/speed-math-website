import { useEffect, useState } from "react";

export default function useTimer() {
  const [time, setTime] = useState(0);
  useEffect(() => { const t = setInterval(() => setTime((s) => s + 1), 1000); return () => clearInterval(t); }, []);
  return time;
}