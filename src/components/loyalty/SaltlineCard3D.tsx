"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import QRCode from "qrcode";
import { createBrushedMetalNormalMap } from "@/components/scene/proceduralTextures";
import { useAppStore } from "@/lib/store";

interface CardMeshProps {
  memberName: string;
  memberId: string;
  tierName: string;
  tierAccent: string;
  points: number;
}

function CardMesh({
  memberName,
  memberId,
  tierName,
  tierAccent,
  points,
}: CardMeshProps) {
  const groupRef = useRef<THREE.Group>(null);
  const { pointer } = useThree();
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  useEffect(() => {
    QRCode.toDataURL(`https://saltlinegarage.ca/card/${memberId}`, {
      width: 160,
      margin: 1,
      color: { dark: "#F4F1EA", light: "#00000000" },
    })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [memberId]);

  const brushedNormal = useMemo(() => createBrushedMetalNormalMap(), []);

  const faceTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 640;
    const ctx = canvas.getContext("2d")!;

    // Deep brushed slate metallic base
    const grad = ctx.createLinearGradient(0, 0, 1024, 640);
    grad.addColorStop(0, "#1A1F26");
    grad.addColorStop(0.5, "#232A34");
    grad.addColorStop(1, "#12161C");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 640);

    // Subtle hairline border
    ctx.strokeStyle = "rgba(111, 211, 193, 0.35)";
    ctx.lineWidth = 4;
    ctx.strokeRect(28, 28, 968, 584);

    // Brand header
    ctx.fillStyle = "#F4F1EA";
    ctx.font = "800 36px sans-serif";
    ctx.fillText("SALTLINE GARAGE", 64, 98);

    ctx.fillStyle = "#6FD3C1";
    ctx.font = "600 20px monospace";
    ctx.fillText("HALIFAX · NOVA SCOTIA", 64, 132);

    // Tier pill
    ctx.fillStyle = tierAccent;
    ctx.font = "700 24px monospace";
    ctx.fillText(tierName.toUpperCase(), 64, 210);

    // Points
    ctx.fillStyle = "#F4F1EA";
    ctx.font = "800 72px monospace";
    ctx.fillText(`${points.toLocaleString()} PTS`, 64, 430);

    // Member Name & ID
    ctx.fillStyle = "#C9D1D9";
    ctx.font = "600 30px sans-serif";
    ctx.fillText(memberName.toUpperCase(), 64, 535);

    ctx.fillStyle = "rgba(201, 209, 217, 0.65)";
    ctx.font = "500 22px monospace";
    ctx.fillText(memberId, 64, 572);

    // Draw QR if ready
    if (qrDataUrl) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 780, 390, 170, 170);
        tex.needsUpdate = true;
      };
      img.src = qrDataUrl;
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, [memberName, memberId, tierName, tierAccent, points, qrDataUrl]);

  useEffect(() => {
    return () => {
      brushedNormal.dispose();
      faceTexture.dispose();
    };
  }, [brushedNormal, faceTexture]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const dt = Math.min(delta, 0.05);
    const targetY = pointer.x * 0.35;
    const targetX = -pointer.y * 0.25;
    groupRef.current.rotation.y = THREE.MathUtils.damp(
      groupRef.current.rotation.y,
      targetY,
      6,
      dt
    );
    groupRef.current.rotation.x = THREE.MathUtils.damp(
      groupRef.current.rotation.x,
      targetX,
      6,
      dt
    );
  });

  return (
    <group ref={groupRef}>
      <RoundedBox args={[3.4, 2.12, 0.08]} radius={0.14} smoothness={4}>
        <meshStandardMaterial
          color="#232A34"
          metalness={1}
          roughness={0.26}
          normalMap={brushedNormal}
          normalScale={new THREE.Vector2(0.4, 0.4)}
        />
      </RoundedBox>
      <mesh position={[0, 0, 0.042]}>
        <planeGeometry args={[3.28, 2.0]} />
        <meshStandardMaterial
          map={faceTexture}
          metalness={0.75}
          roughness={0.28}
          normalMap={brushedNormal}
          normalScale={new THREE.Vector2(0.18, 0.18)}
        />
      </mesh>
    </group>
  );
}

export function SaltlineCard3D(props: CardMeshProps) {
  const reducedMotion = useAppStore((s) => s.reducedMotion);

  if (reducedMotion) {
    return (
      <div className="glass-panel p-6 aspect-[1.6/1] flex flex-col justify-between bg-gradient-to-br from-[#1A1F26] to-[#0B0F14]">
        <div className="flex justify-between items-start">
          <div>
            <div className="font-display text-lg font-bold text-[#F4F1EA]">
              SALTLINE GARAGE
            </div>
            <div className="font-mono-tech text-xs text-[#6FD3C1]">
              {props.tierName.toUpperCase()}
            </div>
          </div>
          <div className="font-mono-tech text-xs text-[#C9D1D9]">
            {props.memberId}
          </div>
        </div>
        <div>
          <div className="font-mono-tech text-3xl font-bold text-[#F4F1EA]">
            {props.points.toLocaleString()} PTS
          </div>
          <div className="text-sm text-[#C9D1D9] mt-1">{props.memberName}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-64 sm:h-72 w-full rounded-[14px] overflow-hidden border border-[#2A313B] bg-[#0B0F14]/60">
      <Canvas camera={{ position: [0, 0, 4.1], fov: 36 }} dpr={[1, 2]}>
        <ambientLight intensity={0.65} />
        <directionalLight position={[3, 4, 5]} intensity={2.2} color="#FFF0DE" />
        <directionalLight
          position={[-3, -2, 3]}
          intensity={1.1}
          color="#6FD3C1"
        />
        <CardMesh {...props} />
      </Canvas>
    </div>
  );
}
