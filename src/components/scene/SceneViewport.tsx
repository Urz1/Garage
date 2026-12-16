"use client";

import dynamic from "next/dynamic";

const StudioCanvas = dynamic(
  () => import("./StudioCanvas").then((m) => m.StudioCanvas),
  { ssr: false }
);

export function SceneViewport() {
  return <StudioCanvas />;
}
