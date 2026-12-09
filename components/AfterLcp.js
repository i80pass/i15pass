"use client";

import { useEffect, useState } from "react";
import { whenLcpPainted } from "@/lib/after-lcp";

// Renders its children (third party Script tags) only once the lead
// still's largest paint is on screen and the page has loaded. Server and
// first client render are both empty, so hydration matches. See
// lib/after-lcp.js for the measurements behind it.
export default function AfterLcp({ children }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let gone = false;
    whenLcpPainted().then(() => { if (!gone) setReady(true); });
    return () => { gone = true; };
  }, []);
  return ready ? children : null;
}
