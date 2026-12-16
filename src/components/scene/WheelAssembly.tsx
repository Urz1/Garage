"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { sceneState } from "@/lib/timeline";
import {
  createBrushedMetalNormalMap,
  createCaliperDecalTexture,
  createWinterTreadNormalMap,
} from "./proceduralTextures";

// Wheel local X axis is the axle axis (+X is outboard toward viewer/lug nuts, -X is inboard toward strut)
const EXPLODE_OFFSETS = {
  lugNuts: 2.35,
  tire: 1.55,
  rim: 0.95,
  caliper: 0.35,
  pads: 0.18,
  rotor: -0.15,
  hub: -0.65,
  spring: -1.25,
  strut: -1.75,
};

const STUD_RADIUS = 0.24;
const STUD_ANGLES = [0, 1, 2, 3, 4].map((i) => (i * Math.PI * 2) / 5);

export function WheelAssembly() {
  const rootRef = useRef<THREE.Group>(null);
  const wheelSpinRef = useRef<THREE.Group>(null);

  const tireRef = useRef<THREE.Group>(null);
  const rimRef = useRef<THREE.Group>(null);
  const lugRefs = useRef<(THREE.Group | null)[]>([]);
  const caliperRef = useRef<THREE.Group>(null);
  const padsRef = useRef<THREE.Group>(null);
  const rotorRef = useRef<THREE.Group>(null);
  const hubRef = useRef<THREE.Group>(null);
  const springRef = useRef<THREE.Group>(null);
  const strutRef = useRef<THREE.Group>(null);
  const scanPlaneRef = useRef<THREE.Mesh>(null);
  const laserTopRef = useRef<THREE.Mesh>(null);
  const laserBotRef = useRef<THREE.Mesh>(null);

  const pointerTarget = useRef({ x: 0, y: 0 });
  const { pointer } = useThree();

  // Gyroscope tilt support on mobile if available
  useEffect(() => {
    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma !== null && e.beta !== null) {
        pointerTarget.current.x = THREE.MathUtils.clamp(e.gamma / 45, -1, 1);
        pointerTarget.current.y = THREE.MathUtils.clamp((e.beta - 45) / 45, -1, 1);
      }
    };
    window.addEventListener("deviceorientation", handleOrientation, true);
    return () =>
      window.removeEventListener("deviceorientation", handleOrientation, true);
  }, []);

  // Procedural textures
  const textures = useMemo(() => {
    const treadNormal = createWinterTreadNormalMap();
    const brushedNormal = createBrushedMetalNormalMap();
    const caliperDecal = createCaliperDecalTexture();
    return { treadNormal, brushedNormal, caliperDecal };
  }, []);

  useEffect(() => {
    return () => {
      textures.treadNormal.dispose();
      textures.brushedNormal.dispose();
      textures.caliperDecal.dispose();
    };
  }, [textures]);

  // Geometries
  const geometries = useMemo(() => {
    // 1. Tire LatheGeometry (revolved around Y, then rotated so axle is X)
    const tirePoints = [
      new THREE.Vector2(0.58, -0.34),
      new THREE.Vector2(0.72, -0.36),
      new THREE.Vector2(0.86, -0.33),
      new THREE.Vector2(0.92, -0.25),
      new THREE.Vector2(0.94, 0.0),
      new THREE.Vector2(0.92, 0.25),
      new THREE.Vector2(0.86, 0.33),
      new THREE.Vector2(0.72, 0.36),
      new THREE.Vector2(0.58, 0.34),
    ];
    const tireGeo = new THREE.LatheGeometry(tirePoints, 64);
    tireGeo.rotateZ(-Math.PI / 2);

    // 2. Rim barrel LatheGeometry
    const rimPoints = [
      new THREE.Vector2(0.56, -0.31),
      new THREE.Vector2(0.59, -0.31),
      new THREE.Vector2(0.57, -0.18),
      new THREE.Vector2(0.54, 0.0),
      new THREE.Vector2(0.57, 0.2),
      new THREE.Vector2(0.59, 0.3),
      new THREE.Vector2(0.55, 0.3),
      new THREE.Vector2(0.53, 0.22),
    ];
    const rimBarrelGeo = new THREE.LatheGeometry(rimPoints, 56);
    rimBarrelGeo.rotateZ(-Math.PI / 2);

    // 3. Rim spoke extruded shape (5 spokes)
    const spokeShape = new THREE.Shape();
    spokeShape.moveTo(-0.06, 0.14);
    spokeShape.lineTo(-0.045, 0.54);
    spokeShape.lineTo(0.045, 0.54);
    spokeShape.lineTo(0.06, 0.14);
    spokeShape.closePath();
    const spokeGeo = new THREE.ExtrudeGeometry(spokeShape, {
      depth: 0.055,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.008,
      bevelThickness: 0.008,
    });
    spokeGeo.rotateY(Math.PI / 2);

    // 4. Caliper rounded box
    const calShape = new THREE.Shape();
    const cw = 0.18;
    const ch = 0.34;
    const cr = 0.04;
    calShape.moveTo(-cw + cr, -ch);
    calShape.lineTo(cw - cr, -ch);
    calShape.quadraticCurveTo(cw, -ch, cw, -ch + cr);
    calShape.lineTo(cw, ch - cr);
    calShape.quadraticCurveTo(cw, ch, cw - cr, ch);
    calShape.lineTo(-cw + cr, ch);
    calShape.quadraticCurveTo(-cw, ch, -cw, ch - cr);
    calShape.lineTo(-cw, -ch + cr);
    calShape.quadraticCurveTo(-cw, -ch, -cw + cr, -ch);
    const caliperGeo = new THREE.ExtrudeGeometry(calShape, {
      depth: 0.19,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.018,
      bevelThickness: 0.018,
    });
    caliperGeo.center();

    // 5. Coil spring TubeGeometry along a helix
    const helixPts: THREE.Vector3[] = [];
    const turns = 6.5;
    const steps = 110;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const angle = t * turns * Math.PI * 2;
      const r = 0.16;
      const y = (t - 0.5) * 0.72;
      helixPts.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
    }
    const helixCurve = new THREE.CatmullRomCurve3(helixPts);
    const springGeo = new THREE.TubeGeometry(helixCurve, 120, 0.024, 12, false);

    return { tireGeo, rimBarrelGeo, spokeGeo, caliperGeo, springGeo };
  }, []);

  useEffect(() => {
    return () => {
      geometries.tireGeo.dispose();
      geometries.rimBarrelGeo.dispose();
      geometries.spokeGeo.dispose();
      geometries.caliperGeo.dispose();
      geometries.springGeo.dispose();
    };
  }, [geometries]);

  // Materials (kept in refs/memo so we can animate rotorHeat & xray smoothly in useFrame)
  const materials = useMemo(() => {
    const tireMat = new THREE.MeshStandardMaterial({
      color: "#15181E",
      roughness: 0.85,
      metalness: 0.05,
      normalMap: textures.treadNormal,
      normalScale: new THREE.Vector2(1.1, 1.1),
    });

    const rimMat = new THREE.MeshStandardMaterial({
      color: "#D3D8DF",
      metalness: 1,
      roughness: 0.25,
      normalMap: textures.brushedNormal,
      normalScale: new THREE.Vector2(0.35, 0.35),
    });

    const chromeMat = new THREE.MeshStandardMaterial({
      color: "#EEF2F6",
      metalness: 1,
      roughness: 0.1,
    });

    const rotorMat = new THREE.MeshStandardMaterial({
      color: "#6B727D",
      metalness: 0.75,
      roughness: 0.48,
      emissive: new THREE.Color("#FF5A1F"),
      emissiveIntensity: 0,
    });

    const caliperMat = new THREE.MeshPhysicalMaterial({
      color: "#E84C16",
      metalness: 0.25,
      roughness: 0.28,
      clearcoat: 1,
      clearcoatRoughness: 0.12,
    });

    const caliperDecalMat = new THREE.MeshStandardMaterial({
      map: textures.caliperDecal,
      roughness: 0.3,
      metalness: 0.2,
    });

    const padMat = new THREE.MeshStandardMaterial({
      color: "#2C313A",
      roughness: 0.75,
      metalness: 0.15,
    });

    const hubMat = new THREE.MeshStandardMaterial({
      color: "#434A54",
      metalness: 0.8,
      roughness: 0.38,
    });

    const springMat = new THREE.MeshStandardMaterial({
      color: "#1E2530",
      metalness: 0.45,
      roughness: 0.35,
    });

    const strutBodyMat = new THREE.MeshStandardMaterial({
      color: "#232933",
      metalness: 0.65,
      roughness: 0.35,
    });

    return {
      tireMat,
      rimMat,
      chromeMat,
      rotorMat,
      caliperMat,
      caliperDecalMat,
      padMat,
      hubMat,
      springMat,
      strutBodyMat,
    };
  }, [textures]);

  const materialsRef = useRef(materials);
  useEffect(() => {
    materialsRef.current = materials;
  }, [materials]);

  // Rotor drilled holes (instanced)
  const rotorHolesRef = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    if (!rotorHolesRef.current) return;
    const dummy = new THREE.Object3D();
    let idx = 0;
    for (let ring = 0; ring < 3; ring++) {
      const r = 0.28 + ring * 0.065;
      for (let spoke = 0; spoke < 10; spoke++) {
        const angle = (spoke / 10) * Math.PI * 2 + ring * 0.18;
        dummy.position.set(0, Math.cos(angle) * r, Math.sin(angle) * r);
        dummy.rotation.set(0, 0, Math.PI / 2);
        dummy.updateMatrix();
        rotorHolesRef.current.setMatrixAt(idx++, dummy.matrix);
      }
    }
    rotorHolesRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  // Hub 5 studs (instanced)
  const hubStudsRef = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    if (!hubStudsRef.current) return;
    const dummy = new THREE.Object3D();
    STUD_ANGLES.forEach((angle, i) => {
      dummy.position.set(
        0.1,
        Math.cos(angle) * STUD_RADIUS,
        Math.sin(angle) * STUD_RADIUS
      );
      dummy.rotation.set(0, 0, Math.PI / 2);
      dummy.updateMatrix();
      hubStudsRef.current!.setMatrixAt(i, dummy.matrix);
    });
    hubStudsRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  // Frame loop: read mutable sceneState ref and damp all transforms + materials
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const mats = materialsRef.current;

    // 1. Pointer tilt (up to 6 degrees = 0.1047 rad)
    if (rootRef.current) {
      const px = pointer.x || pointerTarget.current.x;
      const py = pointer.y || pointerTarget.current.y;
      const maxTilt = THREE.MathUtils.degToRad(6);

      rootRef.current.rotation.y = THREE.MathUtils.damp(
        rootRef.current.rotation.y,
        px * maxTilt,
        6,
        dt
      );
      rootRef.current.rotation.x = THREE.MathUtils.damp(
        rootRef.current.rotation.x,
        -py * maxTilt,
        6,
        dt
      );

      // Slide right & scale down in booking beat (Beat 7)
      const slide = sceneState.wheelSlideRight;
      rootRef.current.position.x = THREE.MathUtils.damp(
        rootRef.current.position.x,
        slide * 1.15,
        5,
        dt
      );
      const targetScale = 1 - slide * 0.24;
      rootRef.current.scale.setScalar(
        THREE.MathUtils.damp(rootRef.current.scale.x, targetScale, 5, dt)
      );

      // Drop onto floor during reassembly
      const dropY = sceneState.floorReveal * -0.12;
      rootRef.current.position.y = THREE.MathUtils.damp(
        rootRef.current.position.y,
        dropY,
        5,
        dt
      );
    }

    // 2. Slow hero rotation when assembled
    if (wheelSpinRef.current) {
      const isAssembled = sceneState.explode.tire < 0.05 && sceneState.xray < 0.05;
      if (isAssembled) {
        wheelSpinRef.current.rotation.x += dt * 0.32;
      } else {
        wheelSpinRef.current.rotation.x = THREE.MathUtils.damp(
          wheelSpinRef.current.rotation.x,
          0,
          4,
          dt
        );
      }
    }

    // 3. Exploded part positions along local X axis + subtle rotation
    const ex = sceneState.explode;
    if (tireRef.current) {
      tireRef.current.position.x = THREE.MathUtils.damp(
        tireRef.current.position.x,
        ex.tire * EXPLODE_OFFSETS.tire,
        7,
        dt
      );
      tireRef.current.rotation.x = THREE.MathUtils.damp(
        tireRef.current.rotation.x,
        ex.tire * 0.2,
        6,
        dt
      );
    }
    if (rimRef.current) {
      rimRef.current.position.x = THREE.MathUtils.damp(
        rimRef.current.position.x,
        ex.rim * EXPLODE_OFFSETS.rim,
        7,
        dt
      );
      rimRef.current.rotation.x = THREE.MathUtils.damp(
        rimRef.current.rotation.x,
        -ex.rim * 0.15,
        6,
        dt
      );
    }
    if (caliperRef.current) {
      caliperRef.current.position.x = THREE.MathUtils.damp(
        caliperRef.current.position.x,
        ex.caliper * EXPLODE_OFFSETS.caliper,
        7,
        dt
      );
    }
    if (padsRef.current) {
      padsRef.current.position.x = THREE.MathUtils.damp(
        padsRef.current.position.x,
        ex.pads * EXPLODE_OFFSETS.pads,
        7,
        dt
      );
    }
    if (rotorRef.current) {
      rotorRef.current.position.x = THREE.MathUtils.damp(
        rotorRef.current.position.x,
        ex.rotor * EXPLODE_OFFSETS.rotor,
        7,
        dt
      );
    }
    if (hubRef.current) {
      hubRef.current.position.x = THREE.MathUtils.damp(
        hubRef.current.position.x,
        ex.hub * EXPLODE_OFFSETS.hub,
        7,
        dt
      );
    }
    if (springRef.current) {
      springRef.current.position.x = THREE.MathUtils.damp(
        springRef.current.position.x,
        ex.spring * EXPLODE_OFFSETS.spring,
        7,
        dt
      );
      // Spring compression in suspension chapter
      const compY = 1 - sceneState.springCompress * 0.28;
      springRef.current.scale.y = THREE.MathUtils.damp(
        springRef.current.scale.y,
        compY,
        8,
        dt
      );
    }
    if (strutRef.current) {
      strutRef.current.position.x = THREE.MathUtils.damp(
        strutRef.current.position.x,
        ex.strut * EXPLODE_OFFSETS.strut,
        7,
        dt
      );
    }

    // 4. Lug nuts star-pattern unscrew / torque
    lugRefs.current.forEach((lug, idx) => {
      if (!lug) return;
      const starOut = sceneState.lugStar[idx];
      const baseOut = ex.lugNuts * EXPLODE_OFFSETS.lugNuts;
      const targetX = 0.27 + starOut * 0.45 + baseOut;
      lug.position.x = THREE.MathUtils.damp(lug.position.x, targetX, 9, dt);
      lug.rotation.x = starOut * Math.PI * 4 + sceneState.lugSpin;
    });

    // 5. Rotor heat emissive glow
    const rotorMat = mats.rotorMat;
    rotorMat.emissiveIntensity = THREE.MathUtils.damp(
      rotorMat.emissiveIntensity,
      sceneState.rotorHeat * 2.2,
      6,
      dt
    );

    // 6. X-Ray blueprint blend
    const xr = sceneState.xray;
    Object.values(mats).forEach((mat) => {
      if (xr > 0.02) {
        mat.transparent = true;
        mat.opacity = THREE.MathUtils.lerp(1, 0.24, xr);
        if ("emissive" in mat && mat !== rotorMat) {
          mat.emissive.set("#6FD3C1");
          mat.emissiveIntensity = xr * 0.45;
        }
        mat.wireframe = xr > 0.65;
      } else {
        mat.transparent = false;
        mat.opacity = 1;
        mat.wireframe = false;
        if ("emissive" in mat && mat !== rotorMat) {
          mat.emissiveIntensity = 0;
        }
      }
    });

    // 7. Diagnostics horizontal scan plane
    if (scanPlaneRef.current) {
      scanPlaneRef.current.visible = xr > 0.05;
      scanPlaneRef.current.position.y = THREE.MathUtils.lerp(
        1.1,
        -1.1,
        sceneState.scanLine
      );
    }

    // 8. Suspension alignment lasers
    const laserAlpha = sceneState.lasers;
    if (laserTopRef.current && laserBotRef.current) {
      laserTopRef.current.visible = laserAlpha > 0.02;
      laserBotRef.current.visible = laserAlpha > 0.02;
      (laserTopRef.current.material as THREE.MeshBasicMaterial).opacity =
        laserAlpha * 0.85;
      (laserBotRef.current.material as THREE.MeshBasicMaterial).opacity =
        laserAlpha * 0.85;
    }

    // Subtle camera rig damping
    state.camera.position.x = THREE.MathUtils.damp(
      state.camera.position.x,
      sceneState.cameraPos.x,
      4.5,
      dt
    );
    state.camera.position.y = THREE.MathUtils.damp(
      state.camera.position.y,
      sceneState.cameraPos.y,
      4.5,
      dt
    );
    state.camera.position.z = THREE.MathUtils.damp(
      state.camera.position.z,
      sceneState.cameraPos.z,
      4.5,
      dt
    );
    state.camera.lookAt(
      sceneState.cameraTarget.x,
      sceneState.cameraTarget.y,
      sceneState.cameraTarget.z
    );
  });

  return (
    <group ref={rootRef}>
      <group ref={wheelSpinRef}>
        {/* TIRE */}
        <group ref={tireRef}>
          <mesh
            geometry={geometries.tireGeo}
            material={materials.tireMat}
            castShadow
            receiveShadow
          />
        </group>

        {/* RIM (barrel + 5 spokes + center cap) */}
        <group ref={rimRef}>
          <mesh
            geometry={geometries.rimBarrelGeo}
            material={materials.rimMat}
            castShadow
            receiveShadow
          />
          {STUD_ANGLES.map((angle, i) => (
            <mesh
              key={`spoke-${i}`}
              geometry={geometries.spokeGeo}
              material={materials.rimMat}
              position={[0.2, 0, 0]}
              rotation={[angle, 0, 0]}
              castShadow
            />
          ))}
          <mesh
            position={[0.24, 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
            material={materials.rimMat}
            castShadow
          >
            <cylinderGeometry args={[0.14, 0.15, 0.06, 32]} />
          </mesh>
        </group>

        {/* 5 LUG NUTS */}
        {STUD_ANGLES.map((angle, i) => (
          <group
            key={`lug-${i}`}
            ref={(el) => {
              lugRefs.current[i] = el;
            }}
            position={[
              0.27,
              Math.cos(angle) * STUD_RADIUS,
              Math.sin(angle) * STUD_RADIUS,
            ]}
          >
            <mesh rotation={[0, 0, Math.PI / 2]} material={materials.chromeMat} castShadow>
              <cylinderGeometry args={[0.036, 0.04, 0.075, 6]} />
            </mesh>
            <mesh
              position={[0.04, 0, 0]}
              rotation={[0, 0, Math.PI / 2]}
              material={materials.chromeMat}
            >
              <cylinderGeometry args={[0.022, 0.036, 0.018, 6]} />
            </mesh>
          </group>
        ))}

        {/* BRAKE CALIPER */}
        <group ref={caliperRef} position={[0, 0.38, 0.25]} rotation={[0.45, 0, 0]}>
          <mesh
            geometry={geometries.caliperGeo}
            material={materials.caliperMat}
            castShadow
          />
          <mesh position={[0.115, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={materials.caliperDecalMat}>
            <planeGeometry args={[0.26, 0.1]} />
          </mesh>
        </group>

        {/* BRAKE PADS */}
        <group ref={padsRef} position={[0, 0.36, 0.23]} rotation={[0.45, 0, 0]}>
          <mesh position={[0.06, 0, 0]} material={materials.padMat}>
            <boxGeometry args={[0.026, 0.24, 0.12]} />
          </mesh>
          <mesh position={[-0.06, 0, 0]} material={materials.padMat}>
            <boxGeometry args={[0.026, 0.24, 0.12]} />
          </mesh>
        </group>

        {/* BRAKE ROTOR */}
        <group ref={rotorRef}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={materials.rotorMat} castShadow receiveShadow>
            <cylinderGeometry args={[0.47, 0.47, 0.045, 48]} />
          </mesh>
          <mesh position={[0.045, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={materials.hubMat}>
            <cylinderGeometry args={[0.22, 0.23, 0.06, 32]} />
          </mesh>
          <instancedMesh
            ref={rotorHolesRef}
            args={[undefined, undefined, 30]}
          >
            <cylinderGeometry args={[0.011, 0.011, 0.052, 10]} />
            <meshStandardMaterial color="#0B0F14" roughness={0.9} />
          </instancedMesh>
        </group>

        {/* HUB + 5 STUDS */}
        <group ref={hubRef}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={materials.hubMat} castShadow>
            <cylinderGeometry args={[0.29, 0.26, 0.14, 32]} />
          </mesh>
          <instancedMesh
            ref={hubStudsRef}
            args={[undefined, undefined, 5]}
            material={materials.chromeMat}
          >
            <cylinderGeometry args={[0.016, 0.016, 0.12, 12]} />
          </instancedMesh>
        </group>

        {/* COIL SPRING */}
        <group ref={springRef} position={[0, 0.48, 0]}>
          <mesh
            geometry={geometries.springGeo}
            material={materials.springMat}
            castShadow
          />
        </group>

        {/* STRUT */}
        <group ref={strutRef} position={[0, 0.42, 0]}>
          <mesh position={[0, -0.18, 0]} material={materials.strutBodyMat} castShadow>
            <cylinderGeometry args={[0.068, 0.068, 0.56, 24]} />
          </mesh>
          <mesh position={[0, 0.24, 0]} material={materials.chromeMat}>
            <cylinderGeometry args={[0.032, 0.032, 0.44, 20]} />
          </mesh>
          <mesh position={[0, 0.48, 0]} material={materials.strutBodyMat}>
            <cylinderGeometry args={[0.14, 0.14, 0.05, 24]} />
          </mesh>
        </group>
      </group>

      {/* Diagnostics horizontal scan plane */}
      <mesh ref={scanPlaneRef} visible={false} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.8, 2.2]} />
        <meshBasicMaterial
          color="#6FD3C1"
          transparent
          opacity={0.28}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Suspension alignment laser lines */}
      <mesh ref={laserTopRef} visible={false} position={[-0.6, 0.96, 0]}>
        <planeGeometry args={[4.4, 0.012]} />
        <meshBasicMaterial
          color="#6FD3C1"
          transparent
          opacity={0}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh ref={laserBotRef} visible={false} position={[-0.6, -0.96, 0]}>
        <planeGeometry args={[4.4, 0.012]} />
        <meshBasicMaterial
          color="#6FD3C1"
          transparent
          opacity={0}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
