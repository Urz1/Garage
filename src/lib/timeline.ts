import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export type PartId =
  | "lugNuts"
  | "tire"
  | "rim"
  | "caliper"
  | "pads"
  | "rotor"
  | "hub"
  | "spring"
  | "strut";

export interface SceneRigState {
  cameraPos: { x: number; y: number; z: number };
  cameraTarget: { x: number; y: number; z: number };
  explode: Record<PartId, number>;
  lugStar: [number, number, number, number, number];
  lugSpin: number;
  rotorHeat: number;
  padWear: number;
  springCompress: number;
  lasers: number;
  xray: number;
  scanLine: number;
  reassemble: number;
  floorReveal: number;
  wheelSlideRight: number;
  labelsOpacity: number;
  treadGauge: number;
  torqueProgress: number; // 0..5 for lug nuts torqued
  activeBeat: number; // 0..8
}

export const sceneState: SceneRigState = {
  cameraPos: { x: 2.2, y: 0.45, z: 3.6 },
  cameraTarget: { x: 0, y: 0, z: 0 },
  explode: {
    lugNuts: 0,
    tire: 0,
    rim: 0,
    caliper: 0,
    pads: 0,
    rotor: 0,
    hub: 0,
    spring: 0,
    strut: 0,
  },
  lugStar: [0, 0, 0, 0, 0],
  lugSpin: 0,
  rotorHeat: 0,
  padWear: 0,
  springCompress: 0,
  lasers: 0,
  xray: 0,
  scanLine: 0,
  reassemble: 0,
  floorReveal: 0,
  wheelSlideRight: 0,
  labelsOpacity: 0,
  treadGauge: 0,
  torqueProgress: 0,
  activeBeat: 0,
};

export function resetSceneState() {
  sceneState.cameraPos = { x: 2.2, y: 0.45, z: 3.6 };
  sceneState.cameraTarget = { x: 0, y: 0, z: 0 };
  sceneState.explode = {
    lugNuts: 0,
    tire: 0,
    rim: 0,
    caliper: 0,
    pads: 0,
    rotor: 0,
    hub: 0,
    spring: 0,
    strut: 0,
  };
  sceneState.lugStar = [0, 0, 0, 0, 0];
  sceneState.lugSpin = 0;
  sceneState.rotorHeat = 0;
  sceneState.padWear = 0;
  sceneState.springCompress = 0;
  sceneState.lasers = 0;
  sceneState.xray = 0;
  sceneState.scanLine = 0;
  sceneState.reassemble = 0;
  sceneState.floorReveal = 0;
  sceneState.wheelSlideRight = 0;
  sceneState.labelsOpacity = 0;
  sceneState.treadGauge = 0;
  sceneState.torqueProgress = 0;
  sceneState.activeBeat = 0;
}

/**
 * Builds the single master GSAP timeline scrubbed by ScrollTrigger over `triggerEl`.
 * Duration is normalized to 100 units so positions map directly to scroll % (0..100).
 */
export function createMasterTimeline(
  triggerEl: HTMLElement,
  onBeatChange?: (beat: number, progress: number) => void
) {
  resetSceneState();

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: triggerEl,
      start: "top top",
      end: "bottom bottom",
      scrub: 1,
      onUpdate: (self) => {
        const p = self.progress;
        let beat = 0;
        if (p < 0.08) beat = 0;
        else if (p < 0.20) beat = 1;
        else if (p < 0.32) beat = 2;
        else if (p < 0.46) beat = 3;
        else if (p < 0.58) beat = 4;
        else if (p < 0.70) beat = 5;
        else if (p < 0.85) beat = 6;
        else if (p < 0.93) beat = 7;
        else beat = 8;

        sceneState.activeBeat = beat;
        onBeatChange?.(beat, p);
      },
    },
  });

  // Ensure total duration is 100
  tl.set({}, {}, 100);

  // Beat 0: Hero (0 -> 8)
  tl.to(
    sceneState.cameraPos,
    { x: 2.8, y: 0.6, z: 3.9, duration: 8, ease: "power2.inOut" },
    0
  );

  // Beat 1: Disassembly (8 -> 20)
  // Star order unscrew: 1-3-5-2-4 (indices 0, 2, 4, 1, 3)
  const starOrder = [0, 2, 4, 1, 3];
  starOrder.forEach((idx, orderIdx) => {
    tl.to(
      sceneState.lugStar,
      {
        [idx]: 1,
        duration: 2.2,
        ease: "power3.inOut",
      },
      8 + orderIdx * 0.45
    );
  });

  tl.to(
    sceneState,
    { lugSpin: Math.PI * 6, duration: 4.5, ease: "power2.inOut" },
    8
  );

  // Fan out parts staggered 0.06s (mapped to ~0.6 timeline units)
  const partOrder: PartId[] = [
    "lugNuts",
    "tire",
    "rim",
    "caliper",
    "pads",
    "rotor",
    "hub",
    "spring",
    "strut",
  ];
  partOrder.forEach((part, idx) => {
    tl.to(
      sceneState.explode,
      {
        [part]: 1,
        duration: 5.5,
        ease: "power3.inOut",
      },
      9.2 + idx * 0.55
    );
  });

  tl.to(
    sceneState.cameraPos,
    { x: 0.4, y: 0.85, z: 5.6, duration: 10, ease: "power3.inOut" },
    8.5
  );
  tl.to(
    sceneState.cameraTarget,
    { x: -0.2, y: 0, z: 0, duration: 10, ease: "power3.inOut" },
    8.5
  );
  tl.to(
    sceneState,
    { labelsOpacity: 1, duration: 2.5, ease: "power2.out" },
    15.5
  );

  // Beat 2: Tires (20 -> 32)
  tl.to(
    sceneState,
    { labelsOpacity: 0, duration: 1.5, ease: "power2.in" },
    20
  );
  tl.to(
    sceneState.cameraPos,
    { x: 2.4, y: 0.35, z: 2.6, duration: 5, ease: "power3.inOut" },
    20.5
  );
  tl.to(
    sceneState.cameraTarget,
    { x: 1.45, y: 0.15, z: 0.2, duration: 5, ease: "power3.inOut" },
    20.5
  );
  tl.to(
    sceneState,
    { treadGauge: 1, duration: 4, ease: "power2.out" },
    23.5
  );
  tl.to(
    sceneState,
    { treadGauge: 0, duration: 1.5, ease: "power2.in" },
    30.5
  );

  // Beat 3: Brakes (32 -> 46)
  tl.to(
    sceneState.cameraPos,
    { x: 0.35, y: 0.35, z: 2.4, duration: 5, ease: "power3.inOut" },
    32
  );
  tl.to(
    sceneState.cameraTarget,
    { x: -0.15, y: 0.05, z: 0, duration: 5, ease: "power3.inOut" },
    32
  );
  tl.to(
    sceneState,
    { rotorHeat: 1, padWear: 1, duration: 7, ease: "power2.inOut" },
    35
  );
  tl.to(
    sceneState,
    { rotorHeat: 0, padWear: 0, duration: 3, ease: "power2.out" },
    43
  );

  // Beat 4: Suspension & alignment (46 -> 58)
  tl.to(
    sceneState.cameraPos,
    { x: -2.0, y: 0.55, z: 2.9, duration: 4.5, ease: "power3.inOut" },
    46
  );
  tl.to(
    sceneState.cameraTarget,
    { x: -1.35, y: 0.25, z: 0, duration: 4.5, ease: "power3.inOut" },
    46
  );
  tl.to(
    sceneState,
    { springCompress: 1, duration: 3.5, ease: "power2.inOut" },
    49
  );
  tl.to(
    sceneState,
    { springCompress: 0, duration: 3.5, ease: "power2.inOut" },
    52.5
  );
  tl.to(
    sceneState,
    { lasers: 1, duration: 2, ease: "power2.out" },
    49.5
  );
  tl.to(
    sceneState,
    { lasers: 0, duration: 2, ease: "power2.in" },
    55.5
  );

  // Beat 5: Diagnostics & oil (58 -> 70)
  tl.to(
    sceneState.cameraPos,
    { x: 0.8, y: 0.75, z: 5.0, duration: 4.5, ease: "power3.inOut" },
    58
  );
  tl.to(
    sceneState.cameraTarget,
    { x: -0.1, y: 0, z: 0, duration: 4.5, ease: "power3.inOut" },
    58
  );
  tl.to(
    sceneState,
    { xray: 1, duration: 3, ease: "power2.inOut" },
    59
  );
  tl.fromTo(
    sceneState,
    { scanLine: 0 },
    { scanLine: 1, duration: 6, ease: "none" },
    61
  );
  tl.to(
    sceneState,
    { xray: 0, duration: 2.5, ease: "power2.inOut" },
    67.5
  );

  // Beat 6: Reassembly (70 -> 85)
  // Reverse parts home with heavier ease
  const reverseOrder = [...partOrder].reverse();
  reverseOrder.forEach((part, idx) => {
    if (part === "lugNuts") return;
    tl.to(
      sceneState.explode,
      {
        [part]: 0,
        duration: 4.5,
        ease: "power4.inOut",
      },
      70 + idx * 0.45
    );
  });

  // Lug nuts return and torque in star order 1-3-5-2-4
  tl.to(
    sceneState.explode,
    { lugNuts: 0, duration: 3.5, ease: "power4.inOut" },
    74.5
  );
  starOrder.forEach((idx, orderIdx) => {
    tl.to(
      sceneState.lugStar,
      {
        [idx]: 0,
        duration: 1.6,
        ease: "power3.in",
      },
      75.5 + orderIdx * 1.1
    );
  });
  tl.to(
    sceneState,
    { torqueProgress: 5, duration: 5.5, ease: "none" },
    75.8
  );
  tl.to(
    sceneState,
    { lugSpin: 0, duration: 5.5, ease: "power3.inOut" },
    75.5
  );

  tl.to(
    sceneState,
    { reassemble: 1, floorReveal: 1, duration: 5, ease: "power3.out" },
    78
  );
  tl.to(
    sceneState.cameraPos,
    { x: 2.1, y: 0.4, z: 3.5, duration: 6, ease: "power3.inOut" },
    74
  );
  tl.to(
    sceneState.cameraTarget,
    { x: 0, y: -0.1, z: 0, duration: 6, ease: "power3.inOut" },
    74
  );

  // Beat 7: Booking (85 -> 93)
  tl.to(
    sceneState,
    { wheelSlideRight: 1, duration: 5, ease: "power3.inOut" },
    85
  );
  tl.to(
    sceneState.cameraPos,
    { x: 1.5, y: 0.45, z: 4.1, duration: 5, ease: "power3.inOut" },
    85
  );
  tl.to(
    sceneState.cameraTarget,
    { x: -0.6, y: -0.1, z: 0, duration: 5, ease: "power3.inOut" },
    85
  );

  // Beat 8: Loyalty (93 -> 100)
  tl.to(
    sceneState.cameraPos,
    { x: 2.4, y: 0.65, z: 4.6, duration: 6, ease: "power3.inOut" },
    93
  );

  return tl;
}
