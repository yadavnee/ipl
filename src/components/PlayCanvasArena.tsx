import React, { useEffect, useRef, useState } from 'react';
import {
  AppBase,
  AppOptions,
  CameraComponentSystem,
  Color,
  createGraphicsDevice,
  DEVICETYPE_WEBGL2,
  DEVICETYPE_WEBGPU,
  Entity,
  FILLMODE_NONE,
  LightComponentSystem,
  RenderComponentSystem,
  RESOLUTION_AUTO,
  StandardMaterial,
} from 'playcanvas';

export interface PlayCanvasArenaProps {
  teamColor?: string;
  teamShort?: string | null;
  lotTitle?: string;
  gavelStatus?: string;
  pulseKey?: number;
  isUrgent?: boolean;
  paused?: boolean;
  soldBurst?: {
    key: string;
    teamColor: string;
    teamShort: string;
    playerName: string;
    price: number;
  } | null;
  mode?: 'live' | 'champion';
  height?: number;
}

function hexToRgbUnit(hex?: string): [number, number, number] {
  const clean = String(hex || '').replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return [0.96, 0.75, 0.14];
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return [r, g, b];
}

function makeMaterial(
  diffuseRgb: [number, number, number],
  emissiveRgb: [number, number, number] = [0, 0, 0],
  metalness = 0.35,
  gloss = 0.72
) {
  const mat = new StandardMaterial();
  mat.diffuse = new Color(diffuseRgb[0], diffuseRgb[1], diffuseRgb[2]);
  mat.emissive = new Color(emissiveRgb[0], emissiveRgb[1], emissiveRgb[2]);
  mat.useMetalness = true;
  mat.metalness = metalness;
  mat.gloss = gloss;
  mat.update();
  return mat;
}

interface StageController {
  backendLabel: string;
  setAccent: (rgb: [number, number, number], urgent: boolean) => void;
  pulse: () => void;
  triggerSoldBurst: (rgb: [number, number, number]) => void;
  setPaused: (p: boolean) => void;
  destroy: () => void;
}

export const PlayCanvasArena: React.FC<PlayCanvasArenaProps> = ({
  teamColor = '#fbbf24',
  teamShort = null,
  lotTitle = 'Auction Stage',
  gavelStatus = 'OPENING',
  pulseKey = 0,
  isUrgent = false,
  paused = false,
  soldBurst = null,
  mode = 'live',
  height,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const controllerRef = useRef<StageController | null>(null);
  const lastPulseRef = useRef<number>(pulseKey);
  const lastBurstRef = useRef<string | null>(null);
  const dragStateRef = useRef<{ active: boolean; startX: number; yawOffset: number; targetYaw: number }>({
    active: false,
    startX: 0,
    yawOffset: 0,
    targetYaw: 0,
  });

  const [engineLabel, setEngineLabel] = useState<string>('Initializing 3D...');
  const [fallbackError, setFallbackError] = useState<string | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    let disposed = false;
    let ctrl: StageController | null = null;

    const boot = async () => {
      try {
        const initRect = container.getBoundingClientRect();
        canvas.width = Math.max(300, Math.floor(initRect.width || 680));
        canvas.height = Math.max(120, Math.floor(initRect.height || 180));

        const device = await createGraphicsDevice(canvas, {
          deviceTypes: [DEVICETYPE_WEBGL2, DEVICETYPE_WEBGPU],
        });
        if (disposed) return;

        // Thermal-friendly crisp pixel cap prevents mobile overheating
        device.maxPixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);

        const options = new AppOptions();
        options.graphicsDevice = device;
        options.componentSystems = [RenderComponentSystem, CameraComponentSystem, LightComponentSystem];

        const app = new AppBase(canvas);
        app.init(options);
        app.setCanvasFillMode(FILLMODE_NONE);
        app.setCanvasResolution(RESOLUTION_AUTO);
        app.scene.ambientLight = new Color(0.16, 0.22, 0.36);

        let lastW = 0;
        let lastH = 0;
        let rafId: number | null = null;
        const syncSizeNow = () => {
          rafId = null;
          if (disposed) return;
          const r = container.getBoundingClientRect();
          const w = Math.floor(r.width);
          const h = Math.floor(r.height);
          if (w > 10 && h > 10 && (w !== lastW || h !== lastH)) {
            lastW = w;
            lastH = h;
            app.resizeCanvas(w, h);
          }
        };
        const scheduleSync = () => {
          if (rafId !== null) return;
          rafId = window.requestAnimationFrame(syncSizeNow);
        };
        syncSizeNow();
        const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleSync) : null;
        ro?.observe(container);
        window.addEventListener('resize', scheduleSync);

        // Broadcast Stadium Camera
        const camera = new Entity('BroadcastCamera');
        camera.addComponent('camera', {
          clearColor: new Color(0.024, 0.026, 0.038),
          fov: 38,
        });
        camera.setLocalPosition(0, 2.28, 5.85);
        camera.lookAt(0, 0.82, 0);
        app.root.addChild(camera);

        // Warm Overhead Stadium Key Light
        const keyLight = new Entity('StadiumSunLight');
        keyLight.addComponent('light', {
          type: 'directional',
          color: new Color(1, 0.96, 0.9),
          intensity: 1.45,
        });
        keyLight.setLocalEulerAngles(50, 34, 0);
        app.root.addChild(keyLight);

        // Dynamic Franchise Accent Light
        const accentLight = new Entity('FranchiseSpotLight');
        accentLight.addComponent('light', {
          type: 'omni',
          color: new Color(0.96, 0.77, 0.25),
          intensity: 3.6,
          range: 14,
        });
        accentLight.setLocalPosition(0, 3.2, 1.4);
        app.root.addChild(accentLight);

        // Stadium Field Floor & Pitch Strip (Velvet Obsidian + Champagne Gold)
        const fieldMat = makeMaterial([0.045, 0.05, 0.072], [0.008, 0.01, 0.016], 0.42, 0.78);
        const field = new Entity('StadiumFloor');
        field.addComponent('render', { type: 'cylinder', material: fieldMat });
        field.setLocalScale(11.5, 0.14, 11.5);
        field.setLocalPosition(0, -0.45, 0);
        app.root.addChild(field);

        const pitchMat = makeMaterial([0.15, 0.135, 0.11], [0.025, 0.02, 0.015], 0.18, 0.5);
        const pitch = new Entity('CenterPitch');
        pitch.addComponent('render', { type: 'box', material: pitchMat });
        pitch.setLocalScale(1.15, 0.04, 3.8);
        pitch.setLocalPosition(0, -0.36, 0);
        app.root.addChild(pitch);

        // Tiered Podium Base
        const podiumMat = makeMaterial([0.085, 0.095, 0.13], [0.015, 0.018, 0.028], 0.65, 0.88);
        const podium = new Entity('PodiumBase');
        podium.addComponent('render', { type: 'cylinder', material: podiumMat });
        podium.setLocalScale(3.2, 0.34, 3.2);
        podium.setLocalPosition(0, -0.14, 0);
        app.root.addChild(podium);

        // Glowing Team Energy Ring
        const ringMat = makeMaterial([0.92, 0.77, 0.36], [0.58, 0.46, 0.16], 0.5, 0.94);
        const glowRing = new Entity('TeamGlowRing');
        glowRing.addComponent('render', { type: 'cylinder', material: ringMat });
        glowRing.setLocalScale(3.55, 0.08, 3.55);
        glowRing.setLocalPosition(0, 0.06, 0);
        app.root.addChild(glowRing);

        // Centerpiece Trophy / Crystal Group
        const centerGroup = new Entity('AuctionCenterpiece');
        centerGroup.setLocalPosition(0, 1.35, 0);
        app.root.addChild(centerGroup);

        const crystalMat = makeMaterial([0.95, 0.8, 0.42], [0.35, 0.25, 0.08], 0.9, 0.96);
        const crystal = new Entity('AuctionCrystal');
        crystal.addComponent('render', { type: 'box', material: crystalMat });
        crystal.setLocalScale(0.86, 0.86, 0.86);
        crystal.setLocalEulerAngles(35, 45, 35);
        centerGroup.addChild(crystal);

        const innerMat = makeMaterial([0.98, 0.92, 0.75], [0.45, 0.38, 0.2], 0.7, 0.98);
        const innerCore = new Entity('CrystalCore');
        innerCore.addComponent('render', { type: 'sphere', material: innerMat });
        innerCore.setLocalScale(0.54, 0.54, 0.54);
        centerGroup.addChild(innerCore);

        // Dual Counter-Orbiting Telemetry Orbs
        const orbA = new Entity('OrbitOrbA');
        orbA.addComponent('render', { type: 'sphere', material: innerMat });
        orbA.setLocalScale(0.22, 0.22, 0.22);
        orbA.setLocalPosition(1.45, 0.08, 0);
        centerGroup.addChild(orbA);

        const orbBMat = makeMaterial([0.96, 0.77, 0.25], [0.45, 0.35, 0.08], 0.5, 0.9);
        const orbB = new Entity('OrbitOrbB');
        orbB.addComponent('render', { type: 'sphere', material: orbBMat });
        orbB.setLocalScale(0.16, 0.16, 0.16);
        orbB.setLocalPosition(-1.45, -0.08, 0);
        centerGroup.addChild(orbB);

        // 8 Stadium Floodlight Towers + Illuminated Heads
        const towerMat = makeMaterial([0.14, 0.19, 0.32], [0.03, 0.06, 0.14], 0.65, 0.72);
        const lampMat = makeMaterial([0.96, 0.86, 0.58], [0.75, 0.62, 0.3], 0.2, 0.95);
        for (let i = 0; i < 8; i += 1) {
          const angle = (i / 8) * Math.PI * 2 + Math.PI / 8;
          const tx = Math.cos(angle) * 4.45;
          const tz = Math.sin(angle) * 4.45;

          const tower = new Entity(`StadiumTower-${i}`);
          tower.addComponent('render', { type: 'box', material: towerMat });
          tower.setLocalScale(0.16, 2.35, 0.16);
          tower.setLocalPosition(tx, 0.72, tz);
          app.root.addChild(tower);

          const lamp = new Entity(`StadiumLamp-${i}`);
          lamp.addComponent('render', { type: 'box', material: lampMat });
          lamp.setLocalScale(0.32, 0.14, 0.22);
          lamp.setLocalPosition(tx * 0.96, 1.94, tz * 0.96);
          lamp.lookAt(0, 0.8, 0);
          app.root.addChild(lamp);
        }

        // 36-Piece 3D Confetti Burst Pool
        const confettiPool: Array<{
          entity: Entity;
          material: StandardMaterial;
          vx: number;
          vy: number;
          vz: number;
          life: number;
        }> = [];
        for (let i = 0; i < 36; i += 1) {
          const cMat = makeMaterial([0.98, 0.8, 0.2], [0.45, 0.32, 0.06], 0.25, 0.85);
          const piece = new Entity(`Confetti3D-${i}`);
          piece.addComponent('render', { type: 'box', material: cMat });
          piece.setLocalScale(0.11, 0.11, 0.03);
          piece.enabled = false;
          app.root.addChild(piece);
          confettiPool.push({ entity: piece, material: cMat, vx: 0, vy: 0, vz: 0, life: 0 });
        }

        let elapsed = 0;
        let pulseVal = 0;
        let urgentFlag = false;
        let pausedFlag = false;

        app.on('update', (dt) => {
          if (document.hidden) return;
          const stepDt = Math.min(dt, 0.05);
          elapsed += pausedFlag ? stepDt * 0.2 : stepDt;
          pulseVal = Math.max(0, pulseVal - stepDt * 2.4);

          const spinRate = urgentFlag ? 88 : mode === 'champion' ? 54 : 36;
          const scaleBoost = 1 + pulseVal * 0.18 + (urgentFlag ? Math.sin(elapsed * 14) * 0.06 : 0);

          centerGroup.setLocalPosition(0, 1.32 + Math.sin(elapsed * 2.2) * 0.1, 0);
          centerGroup.rotate(0, spinRate * stepDt, 0);
          crystal.setLocalScale(0.86 * scaleBoost, 0.86 * scaleBoost, 0.86 * scaleBoost);

          if (urgentFlag) {
            const flash = 0.5 + 0.5 * Math.sin(elapsed * 15);
            ringMat.emissive.set(0.75 * flash + 0.25, 0.08, 0.08);
            ringMat.update();
            lampMat.emissive.set(0.95 * flash + 0.15, 0.16, 0.16);
            lampMat.update();
          }

          // Smooth pointer-drag orbit
          dragStateRef.current.yawOffset += (dragStateRef.current.targetYaw - dragStateRef.current.yawOffset) * Math.min(1, stepDt * 8);
          const camAngle = Math.sin(elapsed * 0.28) * 0.32 + dragStateRef.current.yawOffset;
          const camRadius = 5.85;
          camera.setLocalPosition(Math.sin(camAngle) * camRadius, 2.28, Math.cos(camAngle) * camRadius);
          camera.lookAt(0, 0.82, 0);

          for (const item of confettiPool) {
            if (item.life <= 0) continue;
            item.life -= stepDt;
            if (item.life <= 0) {
              item.entity.enabled = false;
              continue;
            }
            item.vy -= 5.6 * stepDt;
            const pos = item.entity.getLocalPosition();
            item.entity.setLocalPosition(pos.x + item.vx * stepDt, pos.y + item.vy * stepDt, pos.z + item.vz * stepDt);
            item.entity.rotate(240 * stepDt, 190 * stepDt, 150 * stepDt);
          }
        });

        app.start();

        const backend = device.isWebGPU ? 'WebGPU 3D' : 'WebGL2 3D';
        setEngineLabel(backend);

        ctrl = {
          backendLabel: backend,
          setAccent(rgb, urgent) {
            urgentFlag = urgent;
            const [r, g, b] = urgent ? [0.94, 0.22, 0.22] : rgb;
            ringMat.diffuse.set(r, g, b);
            ringMat.emissive.set(r * 0.58, g * 0.58, b * 0.58);
            ringMat.update();

            crystalMat.diffuse.set(r, g, b);
            crystalMat.emissive.set(r * 0.34, g * 0.34, b * 0.34);
            crystalMat.update();

            if (!urgent) {
              lampMat.emissive.set(Math.max(0.28, r * 0.65), Math.max(0.28, g * 0.65), Math.max(0.28, b * 0.65));
              lampMat.update();
            }

            if (accentLight.light) {
              accentLight.light.color = new Color(r, g, b);
            }
          },
          pulse() {
            pulseVal = 1.0;
          },
          triggerSoldBurst(rgb) {
            const [r, g, b] = rgb;
            const goldRgb: [number, number, number] = [0.98, 0.78, 0.16];
            confettiPool.forEach((item, idx) => {
              const col = idx % 3 === 0 ? goldRgb : [r, g, b];
              const spreadAngle = (idx / confettiPool.length) * Math.PI * 2;
              const speed = 1.4 + (idx % 6) * 0.42;
              item.material.diffuse.set(col[0], col[1], col[2]);
              item.material.emissive.set(col[0] * 0.45, col[1] * 0.45, col[2] * 0.45);
              item.material.update();
              item.entity.setLocalPosition(0, 1.45, 0);
              item.vx = Math.cos(spreadAngle) * speed;
              item.vy = 2.8 + (idx % 5) * 0.65;
              item.vz = Math.sin(spreadAngle) * speed;
              item.life = 2.3;
              item.entity.enabled = true;
            });
            pulseVal = 1.25;
          },
          setPaused(p) {
            pausedFlag = p;
          },
          destroy() {
            if (rafId !== null) {
              window.cancelAnimationFrame(rafId);
              rafId = null;
            }
            ro?.disconnect();
            window.removeEventListener('resize', scheduleSync);
            app.destroy();
          },
        };

        controllerRef.current = ctrl;
        ctrl.setAccent(hexToRgbUnit(teamColor), isUrgent);
        ctrl.setPaused(paused);
      } catch (err) {
        if (!disposed) {
          setEngineLabel('2D Stage Fallback');
          setFallbackError(err instanceof Error ? err.message : '3D renderer unavailable');
        }
      }
    };

    boot();
    return () => {
      disposed = true;
      ctrl?.destroy();
      controllerRef.current = null;
    };
  }, [mode]);

  useEffect(() => {
    controllerRef.current?.setAccent(hexToRgbUnit(teamColor), isUrgent);
  }, [teamColor, isUrgent]);

  useEffect(() => {
    controllerRef.current?.setPaused(paused);
  }, [paused]);

  useEffect(() => {
    if (pulseKey !== lastPulseRef.current) {
      lastPulseRef.current = pulseKey;
      controllerRef.current?.pulse();
    }
  }, [pulseKey]);

  useEffect(() => {
    if (soldBurst && soldBurst.key !== lastBurstRef.current) {
      lastBurstRef.current = soldBurst.key;
      controllerRef.current?.triggerSoldBurst(hexToRgbUnit(soldBurst.teamColor));
    }
  }, [soldBurst]);

  return (
    <div
      ref={containerRef}
      className={`pavilion-3d-stage ${isUrgent ? 'pavilion-3d-urgent' : ''}`}
      style={height ? { height } : undefined}
      onPointerDown={(e) => {
        dragStateRef.current.active = true;
        dragStateRef.current.startX = e.clientX;
      }}
      onPointerMove={(e) => {
        if (!dragStateRef.current.active) return;
        const dx = e.clientX - dragStateRef.current.startX;
        dragStateRef.current.targetYaw = Math.max(-1.4, Math.min(1.4, dx * 0.008));
      }}
      onPointerUp={() => {
        dragStateRef.current.active = false;
      }}
      onPointerLeave={() => {
        dragStateRef.current.active = false;
      }}
      title="Interactive PlayCanvas 3D Stadium Stage — drag horizontally to orbit camera"
    >
      <canvas ref={canvasRef} className="pavilion-3d-canvas" />
      <div className="pavilion-3d-hud">
        <div className="pavilion-3d-hud-row">
          <span className="pavilion-3d-badge">
            {engineLabel.includes('WebGL2') ? '3D STADIUM · LIVE' : engineLabel.replace('PlayCanvas · ', '3D · ')}
          </span>
          {teamShort ? (
            <span className="pavilion-3d-team-pill" style={{ backgroundColor: teamColor }}>
              {mode === 'champion' ? `🏆 CHAMPION · ${teamShort}` : `LEADING · ${teamShort}`}
            </span>
          ) : (
            <span className="pavilion-3d-muted-pill">{lotTitle}</span>
          )}
        </div>
        <div className="pavilion-3d-hud-row">
          <span className={`pavilion-3d-status-pill ${isUrgent ? 'pavilion-3d-status-urgent' : ''}`}>
            {gavelStatus}
          </span>
          <span className="pavilion-3d-hint">
            {fallbackError ? 'Broadcast 2D Stage' : 'Drag stage to orbit'}
          </span>
        </div>
      </div>
    </div>
  );
};
