import * as THREE from 'three';
import type { PlanetLook } from './planet';

export interface Pointer { x: number; y: number; sx: number; sy: number }

/** The "lower" half of a journey: what you see once you are through the haze. */
export interface LowerScene {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  /** g runs 0..1 over the whole time the visitor stays in this scene */
  update(g: number, dt: number, t: number, pointer: Pointer, reduce: boolean): void;
  /** Text for the right-hand ruler while in this scene */
  readout(g: number): string;
  toneMapping?: THREE.ToneMapping;
  exposure?: number;
  shadows?: boolean;
  /** which way the moons in this sky stand, seen from the camera */
  moons?: THREE.Vector3[];
}

export interface Moon { orbitR: number; size: number; color: number; seed: number; speed: number; phase: number; /** shown beside the moon while the camera is pulled back */ name?: string; /** a round moon with a map, drawn at its true size against the planet and without its path */ map?: string }

export interface OrbitConfig {
  look: PlanetLook;
  radiusKm: number;
  /** starting altitude, in planet radii */
  startAltRadii: number;
  /** altitude where the haze takes over, in planet radii */
  handoverAlt: number;
  target: { lat: number; lon: number };
  startYaw: number;
  startTilt: number;
  /** how the end of the descent is lit and framed, matching the lower scene */
  landing: {
    sunElev: number; sunYaw: number; faceYaw: number; pitch: number;
    /** instead: the Sun's direction in the planet's own frame (y = north pole), and face due south */
    sun?: [number, number, number]; faceSouth?: boolean;
  };
  moons: Moon[];
  /** pull back early in the descent until the orbit of this radius (in planet radii) fits the screen, then fall */
  wide?: {
    fit: number;
    /** the same for an upright screen, when only part of the orbit has to show */
    fitTall?: number;
    /** where the planet stands meanwhile, as a share of the width to the right (or left, below 0) of the middle */
    aside?: number; asideTall?: number;
    /** the share of the descent by which the fall begins: later where the words about the moons stay longer */
    hold?: number;
  };
}

export interface World {
  slug: string;
  orbit: OrbitConfig;
  hazeCss: string;
  buildLower(): LowerScene;
}
