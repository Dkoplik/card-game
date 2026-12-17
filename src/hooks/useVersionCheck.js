import { useState, useEffect } from "react";

export function useVersionCheck() {
  const [hasUpdate, setHasUpdate] = useState(false);

  useEffect(() => {
    const check = async () => {
      try {
        const res = await fetch("/version.json?t=" + Date.now());
        const data = await res.json();
        if (data.version && data.version > __APP_VERSION__) {
          setHasUpdate(true);
        }
      } catch (e) {
        // игнорируем ошибки сети
      }
    };
    check();
    const interval = setInterval(check, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  return hasUpdate;
}
