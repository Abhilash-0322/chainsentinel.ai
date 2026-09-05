"use client";

import dynamic from "next/dynamic";
import { Suspense } from "react";

const AuroraScene = dynamic(() => import("./AuroraScene"), { ssr: false });

export function AuroraBackground() {
  return (
    <>
      <div className="aurora-bg" aria-hidden />
      <Suspense fallback={null}>
        <AuroraScene />
      </Suspense>
    </>
  );
}
