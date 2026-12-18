"use client";

import { useEffect, useRef, useState } from "react";
import { Press_Start_2P } from "next/font/google";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import {
  makeConsoleScreen,
  makeFloor,
  makeNamePoster,
  makeWallpaper,
} from "./retroTextures";

const pixel = Press_Start_2P({ weight: "400", subsets: ["latin"] });

// Zimmermaße in Metern (halbe Breite, halbe Tiefe, Höhe)
const HX = 3;
const HZ = 2.5;
const ROOM_H = 2.7;
const EYE_HEIGHT = 1.6;
const PLAYER_RADIUS = 0.3;

const MODELS = [
  "arcade/arcade-machine",
  "bedSingle",
  "televisionVintage",
  "cabinetTelevision",
  "desk",
  "chairDesk",
  "bookcaseOpen",
  "rugRectangle",
  "radio",
  "speaker",
  "lampRoundFloor",
  "books",
  "computerScreen",
  "computerKeyboard",
  "pottedPlant",
  "bear",
  "loungeChair",
  "sideTableDrawers",
  "lampSquareTable",
] as const;
type ModelName = (typeof MODELS)[number];

type Placed = { w: number; h: number; d: number; x: number; y: number; z: number };
type Coord = number | ((size: { w: number; h: number; d: number }) => number);
type PutOptions = {
  x: Coord;
  z: Coord;
  y?: number;
  /** Drehung in Viertelkreisen um die senkrechte Achse */
  turn?: number;
  scale?: number;
  collide?: boolean;
  /** Materialfarben nach Materialname überschreiben */
  colors?: Record<string, string>;
};

type Props = { motto?: string; name: string; adresse?: string };

export default function RetroRoom({ motto, name, adresse }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const keysRef = useRef<Set<string>>(new Set());
  const [loaded, setLoaded] = useState(false);
  const [started, setStarted] = useState(false);
  const [error, setError] = useState(false);
  const startedRef = useRef(false);
  startedRef.current = started;

  const screenText = motto || "Hallo Du! Willkommen beim Kurs";

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let disposed = false;
    const keys = keysRef.current;

    /* ── Grundgerüst ── */
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.touchAction = "none";

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#140a2e");

    const camera = new THREE.PerspectiveCamera(
      70,
      mount.clientWidth / mount.clientHeight,
      0.05,
      50
    );
    camera.rotation.order = "YXZ";
    camera.position.set(0.3, EYE_HEIGHT, 1.9);
    let yaw = 0;
    let pitch = 0;

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const canvasTexture = (canvas: HTMLCanvasElement) => {
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAniso;
      return tex;
    };

    /* ── Raum: Boden, Decke, Wände ── */
    const floorTex = canvasTexture(makeFloor());
    floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
    floorTex.repeat.set(HX, HZ);
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(HX * 2, HZ * 2),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.75 })
    );
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    const ceiling = new THREE.Mesh(
      new THREE.PlaneGeometry(HX * 2, HZ * 2),
      new THREE.MeshStandardMaterial({ color: "#d9cfee", roughness: 1 })
    );
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = ROOM_H;
    scene.add(ceiling);

    const wallpaper = makeWallpaper();
    const addWall = (
      width: number,
      x: number,
      z: number,
      rotY: number
    ) => {
      const tex = canvasTexture(wallpaper);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(width / 1.8, ROOM_H / 1.8);
      const wall = new THREE.Mesh(
        new THREE.PlaneGeometry(width, ROOM_H),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 })
      );
      wall.position.set(x, ROOM_H / 2, z);
      wall.rotation.y = rotY;
      scene.add(wall);

      // Fußleiste und Neonröhre unter der Decke
      const skirting = new THREE.Mesh(
        new THREE.BoxGeometry(width, 0.12, 0.03),
        new THREE.MeshStandardMaterial({ color: "#f4ecff", roughness: 0.6 })
      );
      skirting.position.set(0, -ROOM_H / 2 + 0.06, 0.015);
      wall.add(skirting);
    };
    addWall(HX * 2, 0, -HZ, 0);
    addWall(HX * 2, 0, HZ, Math.PI);
    addWall(HZ * 2, -HX, 0, Math.PI / 2);
    addWall(HZ * 2, HX, 0, -Math.PI / 2);

    const addNeon = (
      color: string,
      length: number,
      x: number,
      z: number,
      alongX: boolean
    ) => {
      const tube = new THREE.Mesh(
        new THREE.BoxGeometry(alongX ? length : 0.05, 0.05, alongX ? 0.05 : length),
        new THREE.MeshBasicMaterial({ color })
      );
      tube.position.set(x, ROOM_H - 0.12, z);
      scene.add(tube);
    };
    addNeon("#ff3fa8", HX * 2 - 0.3, 0, -HZ + 0.06, true);
    addNeon("#27e0d0", HZ * 2 - 0.3, -HX + 0.06, 0, false);
    addNeon("#27e0d0", HZ * 2 - 0.3, HX - 0.06, 0, false);
    addNeon("#ff3fa8", HX * 2 - 0.3, 0, HZ - 0.06, true);

    /* ── Licht ── */
    scene.add(new THREE.HemisphereLight("#cdbcff", "#3a2140", 1.1));
    const ceilingLight = new THREE.PointLight("#ffe2b0", 14, 12, 1.6);
    ceilingLight.position.set(0, ROOM_H - 0.4, 0.2);
    scene.add(ceilingLight);
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 20, 12),
      new THREE.MeshBasicMaterial({ color: "#fff3d0" })
    );
    bulb.position.set(0, ROOM_H - 0.2, 0.2);
    scene.add(bulb);
    const pinkLight = new THREE.PointLight("#ff3fa8", 7, 7, 1.8);
    pinkLight.position.set(1.6, 2.2, -1.6);
    scene.add(pinkLight);
    const cyanLight = new THREE.PointLight("#27e0d0", 7, 7, 1.8);
    cyanLight.position.set(-2.2, 2.2, 0.6);
    scene.add(cyanLight);

    /* ── Poster mit dem Namen ── */
    const posterMaterial = new THREE.MeshStandardMaterial({
      color: "#1a1030",
      roughness: 0.6,
    });
    const poster = new THREE.Mesh(
      new THREE.PlaneGeometry(1.2, 1.6),
      posterMaterial
    );
    poster.position.set(-0.15, 1.55, -HZ + 0.012);
    scene.add(poster);

    /* ── Bildschirm der Spielkonsole ── */
    const consoleScreen = makeConsoleScreen(screenText, pixel.style.fontFamily);
    const screenTex = canvasTexture(consoleScreen.canvas);
    const screenMaterial = new THREE.MeshBasicMaterial({
      map: screenTex,
      toneMapped: false,
    });
    consoleScreen.draw(0);

    // Schrift laden, dann Poster zeichnen (der Bildschirm zeichnet sich
    // ohnehin laufend neu).
    document.fonts
      .load(`20px ${pixel.style.fontFamily}`)
      .catch(() => undefined)
      .then(() => {
        if (disposed) return;
        posterMaterial.map = canvasTexture(
          makeNamePoster(name, pixel.style.fontFamily)
        );
        posterMaterial.color.set("#ffffff");
        posterMaterial.needsUpdate = true;
      });

    /* ── Möbel aus den 3D-Modellen ── */
    const obstacles: THREE.Box3[] = [];
    const loader = new GLTFLoader();
    const sources = new Map<ModelName, THREE.Object3D>();

    const put = (model: ModelName, options: PutOptions): Placed => {
      const source = sources.get(model)!;
      const object = source.clone(true);
      const scale = options.scale ?? 2;
      object.scale.setScalar(scale);
      object.rotation.y = ((options.turn ?? 0) * Math.PI) / 2;

      if (options.colors) {
        object.traverse((child) => {
          const mesh = child as THREE.Mesh;
          if (!mesh.isMesh) return;
          const swap = (m: THREE.Material) => {
            const color = options.colors![m.name];
            if (!color) return m;
            const copy = (m as THREE.MeshStandardMaterial).clone();
            copy.color.set(color);
            return copy;
          };
          mesh.material = Array.isArray(mesh.material)
            ? mesh.material.map(swap)
            : swap(mesh.material);
        });
      }

      // Modell so verschieben, dass sein Fußpunkt in der Mitte liegt.
      const box = new THREE.Box3().setFromObject(object);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      object.position.set(-center.x, -box.min.y, -center.z);

      const dims = { w: size.x, h: size.y, d: size.z };
      const x = typeof options.x === "function" ? options.x(dims) : options.x;
      const z = typeof options.z === "function" ? options.z(dims) : options.z;
      const y = options.y ?? 0;
      const group = new THREE.Group();
      group.add(object);
      group.position.set(x, y, z);
      scene.add(group);

      if (options.collide ?? true) {
        obstacles.push(
          new THREE.Box3(
            new THREE.Vector3(x - dims.w / 2, 0, z - dims.d / 2),
            new THREE.Vector3(x + dims.w / 2, ROOM_H, z + dims.d / 2)
          )
        );
      }
      return { ...dims, x, y, z };
    };

    const addScreen = (
      width: number,
      height: number,
      position: [number, number, number],
      rotY: number,
      tilt = 0
    ) => {
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(width, height),
        screenMaterial
      );
      mesh.position.set(...position);
      mesh.rotation.order = "YXZ";
      mesh.rotation.y = rotY;
      mesh.rotation.x = tilt;
      scene.add(mesh);
      return mesh;
    };

    const buildFurniture = () => {
      const eighties = { carpet: "#ff4fa3", carpetDarker: "#8a3fd1" };

      // Spielautomat an der Rückwand – auf seinem Bildschirm steht das Motto
      const arcade = put("arcade/arcade-machine", {
        scale: 2.5,
        x: 1.55,
        z: ({ d }) => -HZ + d / 2 + 0.04,
      });
      // Lage und Neigung passen zur schrägen Bildschirmfläche des Modells.
      addScreen(0.68, 0.42, [arcade.x, 1.06, arcade.z + 0.235], 0, -0.325);

      // Schreibtisch mit Computer
      const desk = put("desk", { x: -2.05, z: ({ d }) => -HZ + d / 2 + 0.04 });
      put("computerScreen", {
        x: desk.x - 0.15,
        z: desk.z - 0.12,
        y: desk.h,
        collide: false,
      });
      put("computerKeyboard", {
        x: desk.x - 0.15,
        z: desk.z + 0.25,
        y: desk.h,
        collide: false,
      });
      put("books", {
        x: desk.x + 0.5,
        z: desk.z - 0.1,
        y: desk.h,
        collide: false,
        colors: { carpetDarker: "#ff4fa3", plant: "#27e0d0" },
      });
      put("chairDesk", {
        x: desk.x,
        z: desk.z + 0.75,
        turn: 2,
        colors: { carpet: "#27e0d0" },
      });

      // Fernsehecke an der linken Wand, davor die Spielkonsole
      const cabinet = put("cabinetTelevision", {
        turn: 1,
        x: ({ w }) => -HX + w / 2 + 0.04,
        z: -0.2,
      });
      const tv = put("televisionVintage", {
        turn: 1,
        x: cabinet.x,
        z: cabinet.z,
        y: cabinet.h,
        collide: false,
      });
      addScreen(
        tv.d * 0.53,
        tv.h * 0.6,
        [tv.x + tv.w / 2 + 0.01, cabinet.h + tv.h * 0.49, tv.z + tv.d * 0.1],
        Math.PI / 2
      );
      put("speaker", {
        turn: 1,
        x: ({ w }) => -HX + w / 2 + 0.04,
        z: cabinet.z - cabinet.d / 2 - 0.3,
      });
      put("speaker", {
        turn: 1,
        x: ({ w }) => -HX + w / 2 + 0.04,
        z: cabinet.z + cabinet.d / 2 + 0.3,
      });
      put("loungeChair", {
        turn: -1,
        x: -0.95,
        z: cabinet.z,
        colors: { carpet: "#8a3fd1" },
      });
      buildGameConsole(-2.1, cabinet.z);

      // Bücherregal
      put("bookcaseOpen", {
        turn: 1,
        x: ({ w }) => -HX + w / 2 + 0.04,
        z: 1.75,
      });

      // Bett an der rechten Wand mit Teddy
      const bed = put("bedSingle", {
        turn: -1,
        x: ({ w }) => HX - w / 2 - 0.04,
        z: 1.2,
        colors: { carpet: "#27e0d0" },
      });
      put("bear", {
        turn: -1,
        scale: 1.3,
        x: bed.x + 0.1,
        z: bed.z + 0.35,
        y: bed.h * 0.62,
        collide: false,
      });

      // Nachttisch mit Radio und Lampe
      const side = put("sideTableDrawers", {
        turn: -1,
        x: ({ w }) => HX - w / 2 - 0.04,
        z: -0.55,
      });
      put("radio", {
        turn: -1,
        x: side.x,
        z: side.z + 0.2,
        y: side.h,
        collide: false,
      });
      put("lampSquareTable", {
        x: side.x,
        z: side.z - 0.35,
        y: side.h,
        collide: false,
      });

      // Deko
      put("rugRectangle", {
        x: 0.2,
        z: 0.2,
        scale: 1.6,
        collide: false,
        colors: eighties,
      });
      put("pottedPlant", { x: 2.6, z: -2.1 });
      put("lampRoundFloor", { x: -2.65, z: 0.95 });
    };

    // Die Spielkonsole selbst ist aus einfachen Formen gebaut.
    const buildGameConsole = (x: number, z: number) => {
      const group = new THREE.Group();
      const grey = new THREE.MeshStandardMaterial({ color: "#d9d6cf", roughness: 0.6 });
      const dark = new THREE.MeshStandardMaterial({ color: "#2a2730", roughness: 0.5 });
      const red = new THREE.MeshStandardMaterial({ color: "#e0263c", roughness: 0.4 });

      const body = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.09, 0.42), grey);
      body.position.y = 0.045;
      group.add(body);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.325, 0.03, 0.3), dark);
      stripe.position.set(0, 0.06, 0);
      group.add(stripe);
      const lid = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.012, 0.3), dark);
      lid.position.set(-0.03, 0.094, 0);
      group.add(lid);
      const power = new THREE.Mesh(
        new THREE.BoxGeometry(0.01, 0.02, 0.02),
        new THREE.MeshBasicMaterial({ color: "#ff2030" })
      );
      power.position.set(0.163, 0.03, 0.15);
      group.add(power);

      const cableMaterial = new THREE.LineBasicMaterial({ color: "#15131a" });
      [-0.28, 0.28].forEach((offsetZ, i) => {
        const pad = new THREE.Group();
        const shell = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.022, 0.26), grey);
        pad.add(shell);
        const cross1 = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.012, 0.07), dark);
        cross1.position.set(0, 0.014, -0.07);
        pad.add(cross1);
        const cross2 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.012, 0.02), dark);
        cross2.position.set(0, 0.014, -0.07);
        pad.add(cross2);
        [0.05, 0.095].forEach((bz) => {
          const button = new THREE.Mesh(
            new THREE.CylinderGeometry(0.016, 0.016, 0.014, 16),
            red
          );
          button.position.set(0, 0.016, bz);
          pad.add(button);
        });
        pad.position.set(0.55 + i * 0.08, 0.012, offsetZ);
        pad.rotation.y = i === 0 ? 0.35 : -0.25;
        group.add(pad);

        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.16, 0.03, offsetZ * 0.3),
          new THREE.Vector3(0.3, 0.004, offsetZ * 0.9),
          new THREE.Vector3(0.42, 0.004, offsetZ * 0.6),
          new THREE.Vector3(0.5 + i * 0.08, 0.012, offsetZ),
        ]);
        group.add(
          new THREE.Line(
            new THREE.BufferGeometry().setFromPoints(curve.getPoints(24)),
            cableMaterial
          )
        );
      });

      group.position.set(x, 0, z);
      scene.add(group);
    };

    Promise.all(
      MODELS.map((name) =>
        loader.loadAsync(`/models/${name}.glb`).then((gltf) => {
          sources.set(name, gltf.scene);
        })
      )
    )
      .then(() => {
        if (disposed) return;
        buildFurniture();
        setLoaded(true);
      })
      .catch((err) => {
        console.error("3D-Modelle konnten nicht geladen werden", err);
        if (!disposed) setError(true);
      });

    /* ── Steuerung ── */
    const canvas = renderer.domElement;
    const look = (dx: number, dy: number) => {
      yaw -= dx * 0.0025;
      pitch = Math.max(-1.3, Math.min(1.3, pitch - dy * 0.0025));
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (!startedRef.current) return;
      if (e.code.startsWith("Arrow") || e.code === "Space") e.preventDefault();
      keys.add(e.code);
    };
    const onKeyUp = (e: KeyboardEvent) => keys.delete(e.code);
    const onBlur = () => keys.clear();

    const onMouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement === canvas) look(e.movementX, e.movementY);
    };

    // Ohne Mausfang (z. B. am Handy): ziehen, um sich umzusehen.
    let dragId: number | null = null;
    let lastX = 0;
    let lastY = 0;
    const onPointerDown = (e: PointerEvent) => {
      if (document.pointerLockElement === canvas) return;
      if (e.pointerType === "mouse") {
        const result = canvas.requestPointerLock?.() as unknown;
        if (result instanceof Promise) result.catch(() => undefined);
      }
      dragId = e.pointerId;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (dragId !== e.pointerId || document.pointerLockElement === canvas) return;
      look((e.clientX - lastX) * 1.6, (e.clientY - lastY) * 1.6);
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onPointerUp = (e: PointerEvent) => {
      if (dragId === e.pointerId) dragId = null;
    };

    const onResize = () => {
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    document.addEventListener("mousemove", onMouseMove);
    canvas.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("resize", onResize);

    const blocked = (x: number, z: number) => {
      const limitX = HX - PLAYER_RADIUS;
      const limitZ = HZ - PLAYER_RADIUS;
      if (x < -limitX || x > limitX || z < -limitZ || z > limitZ) return true;
      return obstacles.some(
        (box) =>
          x > box.min.x - PLAYER_RADIUS &&
          x < box.max.x + PLAYER_RADIUS &&
          z > box.min.z - PLAYER_RADIUS &&
          z < box.max.z + PLAYER_RADIUS
      );
    };

    /* ── Hauptschleife ── */
    const clock = new THREE.Clock();
    let lastScreenDraw = -1;
    let walkPhase = 0;
    let frame = 0;

    const tick = () => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.05);
      const time = clock.elapsedTime;

      const has = (...codes: string[]) => codes.some((c) => keys.has(c));
      const forward =
        (has("KeyW", "ArrowUp") ? 1 : 0) - (has("KeyS", "ArrowDown") ? 1 : 0);
      const strafe = (has("KeyD") ? 1 : 0) - (has("KeyA") ? 1 : 0);
      const turn =
        (has("ArrowLeft", "KeyQ") ? 1 : 0) - (has("ArrowRight", "KeyE") ? 1 : 0);
      yaw += turn * 2 * dt;

      if (forward || strafe) {
        const speed = has("ShiftLeft", "ShiftRight") ? 4 : 2.4;
        const length = Math.hypot(forward, strafe);
        const sin = Math.sin(yaw);
        const cos = Math.cos(yaw);
        const dx = ((-sin * forward + cos * strafe) / length) * speed * dt;
        const dz = ((-cos * forward - sin * strafe) / length) * speed * dt;
        const pos = camera.position;
        // Achsen einzeln prüfen, damit man an Möbeln entlanggleitet.
        if (!blocked(pos.x + dx, pos.z)) pos.x += dx;
        if (!blocked(pos.x, pos.z + dz)) pos.z += dz;
        walkPhase += dt * speed * 3.2;
      }
      camera.position.y = EYE_HEIGHT + Math.sin(walkPhase) * 0.025;
      camera.rotation.set(pitch, yaw, 0);

      // Bildschirm etwa 15-mal pro Sekunde neu zeichnen
      if (time - lastScreenDraw > 1 / 15) {
        consoleScreen.draw(time);
        screenTex.needsUpdate = true;
        lastScreenDraw = time;
      }
      pinkLight.intensity = 7 + Math.sin(time * 1.3) * 1.2;

      renderer.render(scene, camera);
    };
    tick();

    if (process.env.NODE_ENV !== "production") {
      // Hilfe beim Entwickeln: Kamera von der Konsole aus versetzen.
      (window as unknown as Record<string, unknown>).__retroRoom = {
        camera,
        scene,
        setView: (x: number, z: number, newYaw: number, newPitch = 0) => {
          camera.position.x = x;
          camera.position.z = z;
          yaw = newYaw;
          pitch = newPitch;
        },
      };
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("mousemove", onMouseMove);
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", onResize);
      if (document.pointerLockElement === canvas) document.exitPointerLock();
      scene.traverse((object) => {
        const mesh = object as THREE.Mesh;
        if (!mesh.geometry) return;
        mesh.geometry.dispose();
        const materials = Array.isArray(mesh.material)
          ? mesh.material
          : [mesh.material];
        materials.forEach((material) => {
          const map = (material as THREE.MeshStandardMaterial).map;
          if (map) map.dispose();
          material.dispose();
        });
      });
      renderer.dispose();
      mount.removeChild(canvas);
    };
  }, [name, screenText]);

  const start = () => {
    setStarted(true);
    const canvas = mountRef.current?.querySelector("canvas");
    const result = canvas?.requestPointerLock?.() as unknown;
    if (result instanceof Promise) result.catch(() => undefined);
  };

  const hold = (code: string) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      keysRef.current.add(code);
    },
    onPointerUp: () => keysRef.current.delete(code),
    onPointerLeave: () => keysRef.current.delete(code),
    onPointerCancel: () => keysRef.current.delete(code),
  });

  return (
    <main className={`fixed inset-0 overflow-hidden bg-[#140a2e] ${pixel.className}`}>
      {/* Für Screenreader und Suchmaschinen steht der Inhalt auch als Text da. */}
      <div className="sr-only">
        <h1>{name}</h1>
        <p>{screenText}</p>
      </div>

      <div ref={mountRef} className="absolute inset-0" />

      {!started && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#140a2e]/70 px-6 text-center">
          <div className="max-w-xl">
            <p className="text-[10px] tracking-widest text-[#27e0d0] md:text-xs">
              ★ 1985 ★
            </p>
            <p className="mt-5 text-xl leading-relaxed text-[#ffe14a] drop-shadow-[3px_3px_0_#ff2f8e] md:text-3xl md:leading-relaxed">
              {name}s Zimmer
            </p>
            <p className="mt-6 text-[10px] leading-6 text-white/90 md:text-xs md:leading-7">
              W A S D oder Pfeiltasten: laufen
              <br />
              Maus: umsehen · Shift: rennen · Esc: Maus lösen
            </p>
            {error ? (
              <p className="mt-8 text-xs text-[#ff6b6b]">
                Die 3D-Modelle konnten nicht geladen werden.
              </p>
            ) : (
              <button
                type="button"
                onClick={start}
                disabled={!loaded}
                className="mt-8 border-4 border-[#ff2f8e] bg-[#1b0440] px-6 py-4 text-xs text-white shadow-[0_0_24px_#ff2f8e] transition hover:bg-[#ff2f8e] disabled:opacity-60 md:text-sm"
              >
                {loaded ? "▶ PRESS START" : "LOADING ..."}
              </button>
            )}
          </div>
        </div>
      )}

      {started && (
        <>
          <p className="pointer-events-none absolute left-4 top-4 text-[9px] leading-5 text-white/70">
            WASD / Pfeile: laufen · Klick + Maus: umsehen
          </p>
          <div className="absolute bottom-16 right-5 hidden select-none gap-3 [@media(pointer:coarse)]:flex">
            <button
              type="button"
              aria-label="Rückwärts gehen"
              className="h-14 w-14 touch-none border-2 border-[#27e0d0] bg-[#1b0440]/80 text-white"
              {...hold("KeyS")}
            >
              ▼
            </button>
            <button
              type="button"
              aria-label="Vorwärts gehen"
              className="h-14 w-14 touch-none border-2 border-[#27e0d0] bg-[#1b0440]/80 text-white"
              {...hold("KeyW")}
            >
              ▲
            </button>
          </div>
        </>
      )}

      {adresse && (
        <footer className="pointer-events-none absolute inset-x-0 bottom-0 bg-black/55 px-4 py-2 text-center font-sans text-[11px] text-white/85">
          <span className="font-semibold uppercase tracking-widest text-white/60">
            Impressum
          </span>{" "}
          · {adresse}
        </footer>
      )}
    </main>
  );
}
