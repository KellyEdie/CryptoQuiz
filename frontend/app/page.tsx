"use client";

import { useState } from "react";
import { App } from "@/components/App";

export default function Page() {
  const [ready, setReady] = useState(true);
  return ready ? <App /> : null;
}


