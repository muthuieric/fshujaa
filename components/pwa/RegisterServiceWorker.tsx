"use client";

import { useEffect } from "react";

const RegisterServiceWorker = () => {
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch((err) => console.log("Offline mode is unavailable", err));
    }
  }, []);
  return null;
};

export default RegisterServiceWorker;
