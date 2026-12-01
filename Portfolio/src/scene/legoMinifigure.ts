import * as THREE from 'three';
import type { MinifigPose } from './math';
import { createLiquidRevealMaterial, type LiquidRevealMaterialHandle } from './liquidRevealShader';
import {
  createContactShadowTexture,
  createLegoFaceTexture,
  createLegoTorsoTexture,
  createSignpostTexture,
} from './proceduralTextures';

export interface MinifigRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  hipsPivot: THREE.Group;
  torsoPivot: THREE.Group;
  headPivot: THREE.Group;
  headHitMesh: THREE.Mesh;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  deskGroup: THREE.Group;
  signpostGroup: THREE.Group;
  contactShadow: THREE.Mesh;
  liquidReveal: LiquidRevealMaterialHandle;
  dispose: () => void;
}

function makeRoundedBoxShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function makeTrapezoidTorsoShape(): THREE.Shape {
  const s = new THREE.Shape();
  // Bottom width 1.18, top shoulder width 0.88, height 1.05
  s.moveTo(-0.56, 0);
  s.lineTo(0.56, 0);
  s.lineTo(0.44, 1.04);
  s.quadraticCurveTo(0.42, 1.1, 0.36, 1.1);
  s.lineTo(-0.36, 1.1);
  s.quadraticCurveTo(-0.42, 1.1, -0.44, 1.04);
  s.closePath();
  return s;
}

export function createLegoMinifigureRig(
  portraitTexture: THREE.Texture,
  maxAnisotropy: number,
  enableShadows: boolean,
): MinifigRig {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  // Materials with calibrated PBR roughness/metalness contrast
  const absYellowMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xf4c430,
      roughness: 0.22,
      metalness: 0.02,
      clearcoat: 0.4,
      clearcoatRoughness: 0.18,
    }),
  );

  const hairMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1c1917,
      roughness: 0.42,
      metalness: 0.05,
    }),
  );

  const pineKnitMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x0d3b3e,
      roughness: 0.62,
      metalness: 0.02,
    }),
  );

  const navyPantsMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x0f2544,
      roughness: 0.54,
      metalness: 0.04,
    }),
  );

  const crimsonAccentMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xb03a5b,
      roughness: 0.32,
      metalness: 0.06,
    }),
  );

  const goldMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd4a843,
      roughness: 0.22,
      metalness: 0.85,
    }),
  );

  const legoFaceTex = track(createLegoFaceTexture(maxAnisotropy));
  const legoTorsoTex = track(createLegoTorsoTexture(maxAnisotropy));
  const torsoPrintMat = track(
    new THREE.MeshStandardMaterial({
      map: legoTorsoTex,
      color: 0xffffff,
      roughness: 0.58,
      metalness: 0.02,
    }),
  );

  const liquidReveal = createLiquidRevealMaterial(legoFaceTex, portraitTexture);
  track(liquidReveal.material);

  // 1. Contact Shadow Disc (grounded at y = 0.01)
  const shadowTex = track(createContactShadowTexture());
  const shadowGeo = track(new THREE.CircleGeometry(1.15, 32));
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = track(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.85,
    }),
  );
  const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
  contactShadow.position.y = 0.012;
  root.add(contactShadow);

  // 2. Hips & Legs (feet bottom sits exactly at y = 0)
  const hipsPivot = new THREE.Group();
  hipsPivot.position.y = 1.08;
  bodyGroup.add(hipsPivot);

  const hipBlockGeo = track(new THREE.BoxGeometry(1.08, 0.22, 0.54));
  const hipBlock = new THREE.Mesh(hipBlockGeo, navyPantsMat);
  hipBlock.castShadow = enableShadows;
  hipsPivot.add(hipBlock);

  const hipCenterGeo = track(new THREE.BoxGeometry(0.16, 0.34, 0.56));
  const hipCenter = new THREE.Mesh(hipCenterGeo, navyPantsMat);
  hipCenter.position.y = -0.14;
  hipsPivot.add(hipCenter);

  const buildLeg = (side: -1 | 1): THREE.Group => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.28, -0.08, 0);

    // Upper hip cylinder joint
    const jointGeo = track(new THREE.CylinderGeometry(0.21, 0.21, 0.44, 18));
    jointGeo.rotateZ(Math.PI / 2);
    const joint = new THREE.Mesh(jointGeo, navyPantsMat);
    legPivot.add(joint);

    // Leg shaft
    const legGeo = track(new THREE.BoxGeometry(0.45, 0.72, 0.48));
    const leg = new THREE.Mesh(legGeo, navyPantsMat);
    leg.position.set(0, -0.38, 0);
    leg.castShadow = enableShadows;
    legPivot.add(leg);

    // Classic LEGO toe foot extending forward (+Z) without coplanar overlap
    const footGeo = track(new THREE.BoxGeometry(0.45, 0.16, 0.64));
    const foot = new THREE.Mesh(footGeo, navyPantsMat);
    foot.position.set(0, -0.82, 0.08);
    foot.castShadow = enableShadows;
    legPivot.add(foot);

    // Crisp Berry Crimson sneaker sole accent (offset cleanly below foot)
    const soleGeo = track(new THREE.BoxGeometry(0.452, 0.06, 0.644));
    const sole = new THREE.Mesh(soleGeo, crimsonAccentMat);
    sole.position.set(0, -0.94, 0.08);
    legPivot.add(sole);

    hipsPivot.add(legPivot);
    return legPivot;
  };

  const leftLegPivot = buildLeg(-1);
  const rightLegPivot = buildLeg(1);

  // 3. Torso (extruded tapered LEGO silhouette)
  const torsoPivot = new THREE.Group();
  torsoPivot.position.y = 0.11;
  hipsPivot.add(torsoPivot);

  const torsoGeo = track(
    new THREE.ExtrudeGeometry(makeTrapezoidTorsoShape(), {
      depth: 0.5,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.03,
      bevelSegments: 3,
    }),
  );
  torsoGeo.translate(0, 0, -0.25);
  const torsoMesh = new THREE.Mesh(torsoGeo, pineKnitMat);
  torsoMesh.castShadow = enableShadows;
  torsoPivot.add(torsoMesh);

  // Printed front chest graphic plane sized strictly inside tapered torso bounds
  const chestPrintGeo = track(new THREE.PlaneGeometry(0.72, 0.86));
  const chestPrint = new THREE.Mesh(chestPrintGeo, torsoPrintMat);
  chestPrint.position.set(0, 0.52, 0.295);
  torsoPivot.add(chestPrint);

  // Neck stud
  const neckGeo = track(new THREE.CylinderGeometry(0.18, 0.2, 0.2, 20));
  const neck = new THREE.Mesh(neckGeo, absYellowMat);
  neck.position.y = 1.18;
  torsoPivot.add(neck);

  // 4. Articulated Arms & C-Claw Hands
  const buildArm = (side: -1 | 1): THREE.Group => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.52, 0.96, 0);

    // Shoulder socket
    const shoulderGeo = track(new THREE.SphereGeometry(0.17, 16, 16));
    const shoulder = new THREE.Mesh(shoulderGeo, pineKnitMat);
    armPivot.add(shoulder);

    // Upper sleeve angled outward
    const upperGeo = track(new THREE.CylinderGeometry(0.145, 0.155, 0.52, 16));
    const upper = new THREE.Mesh(upperGeo, pineKnitMat);
    upper.position.set(side * 0.1, -0.24, 0.02);
    upper.rotation.z = side * 0.24;
    upper.castShadow = enableShadows;
    armPivot.add(upper);

    // Forearm bent forward slightly
    const foreGeo = track(new THREE.CylinderGeometry(0.14, 0.14, 0.44, 16));
    const fore = new THREE.Mesh(foreGeo, pineKnitMat);
    fore.position.set(side * 0.17, -0.62, 0.14);
    fore.rotation.x = -0.45;
    fore.castShadow = enableShadows;
    armPivot.add(fore);

    // Wrist peg
    const wristGeo = track(new THREE.CylinderGeometry(0.08, 0.08, 0.14, 12));
    const wrist = new THREE.Mesh(wristGeo, absYellowMat);
    wrist.position.set(side * 0.17, -0.82, 0.23);
    wrist.rotation.x = -0.45;
    armPivot.add(wrist);

    // Classic LEGO C-claw hand
    const clawGeo = track(new THREE.TorusGeometry(0.13, 0.055, 10, 20, Math.PI * 1.48));
    const claw = new THREE.Mesh(clawGeo, absYellowMat);
    claw.position.set(side * 0.17, -0.96, 0.31);
    claw.rotation.y = Math.PI / 2;
    claw.rotation.z = -Math.PI * 0.24;
    claw.castShadow = enableShadows;
    armPivot.add(claw);

    torsoPivot.add(armPivot);
    return armPivot;
  };

  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  // 5. Head, Top Stud, Sculpted Hair & Liquid Reveal Face Patch
  const headPivot = new THREE.Group();
  headPivot.position.y = 1.28;
  torsoPivot.add(headPivot);

  // Cylindrical head body with chamfered top/bottom rings
  const headCylGeo = track(new THREE.CylinderGeometry(0.46, 0.46, 0.72, 32));
  const headCyl = new THREE.Mesh(headCylGeo, absYellowMat);
  headCyl.position.y = 0.38;
  headCyl.castShadow = enableShadows;
  headPivot.add(headCyl);

  const headTopBevelGeo = track(new THREE.CylinderGeometry(0.36, 0.46, 0.11, 32));
  const headTopBevel = new THREE.Mesh(headTopBevelGeo, absYellowMat);
  headTopBevel.position.y = 0.79;
  headPivot.add(headTopBevel);

  const headBottomBevelGeo = track(new THREE.CylinderGeometry(0.46, 0.34, 0.08, 32));
  const headBottomBevel = new THREE.Mesh(headBottomBevelGeo, absYellowMat);
  headBottomBevel.position.y = -0.02;
  headPivot.add(headBottomBevel);

  // Top head stud
  const studGeo = track(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 24));
  const stud = new THREE.Mesh(studGeo, absYellowMat);
  stud.position.y = 0.91;
  headPivot.add(stud);

  // Curved cylindrical face patch covering front 118 degrees for Liquid Reveal Shader
  const faceArc = Math.PI * 0.68;
  const faceGeo = track(
    new THREE.CylinderGeometry(0.466, 0.466, 0.68, 32, 1, true, -faceArc / 2, faceArc),
  );
  const faceMesh = new THREE.Mesh(faceGeo, liquidReveal.material);
  faceMesh.position.y = 0.38;
  faceMesh.renderOrder = 2;
  headPivot.add(faceMesh);

  // Dedicated invisible raycast sphere for responsive Hero face unmasking (layer 1)
  const headHitGeo = track(new THREE.SphereGeometry(0.68, 16, 16));
  const headHitMat = track(new THREE.MeshBasicMaterial({ visible: false }));
  const headHitMesh = new THREE.Mesh(headHitGeo, headHitMat);
  headHitMesh.position.y = 0.44;
  headHitMesh.layers.set(1);
  headPivot.add(headHitMesh);

  // Sculpted modern short-dark hairpiece (flush dome + integrated brow sweep)
  const hairCapGeo = track(
    new THREE.SphereGeometry(0.51, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.58),
  );
  const hairCap = new THREE.Mesh(hairCapGeo, hairMat);
  hairCap.position.set(0, 0.58, -0.02);
  hairCap.scale.set(1.03, 0.82, 1.07);
  hairCap.castShadow = enableShadows;
  headPivot.add(hairCap);

  // Integrated sculpted front hair wave sitting flush on top brow
  const quiffGeo = track(
    new THREE.CylinderGeometry(0.49, 0.51, 0.2, 24, 1, false, -Math.PI * 0.42, Math.PI * 0.84),
  );
  const quiff = new THREE.Mesh(quiffGeo, hairMat);
  quiff.position.set(0, 0.72, 0.04);
  quiff.rotation.x = 0.14;
  quiff.rotation.z = 0.06;
  headPivot.add(quiff);

  // Sideburns / back hair wrap
  const backHairGeo = track(
    new THREE.CylinderGeometry(0.49, 0.49, 0.45, 24, 1, false, Math.PI * 0.45, Math.PI * 1.1),
  );
  const backHair = new THREE.Mesh(backHairGeo, hairMat);
  backHair.position.set(0, 0.52, -0.01);
  headPivot.add(backHair);

  // 6. Miniature Desk & Laptop Workstation (Section 3: Seated LEGO Builder)
  const deskGroup = new THREE.Group();
  deskGroup.visible = false;
  root.add(deskGroup);

  const deskMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.35,
      metalness: 0.08,
    }),
  );
  const metalMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.24,
      metalness: 0.85,
    }),
  );
  const screenMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x0d3b3e,
      emissive: 0x0d3b3e,
      emissiveIntensity: 0.55,
      roughness: 0.15,
    }),
  );

  // Desk top & legs positioned in front of seated minifigure (+Z)
  const deskTopGeo = track(new THREE.BoxGeometry(2.5, 0.12, 1.2));
  const deskTop = new THREE.Mesh(deskTopGeo, deskMat);
  deskTop.position.set(0, 1.38, 1.08);
  deskTop.castShadow = enableShadows;
  deskTop.receiveShadow = enableShadows;
  deskGroup.add(deskTop);

  const deskTrimGeo = track(new THREE.BoxGeometry(2.52, 0.04, 1.22));
  const deskTrim = new THREE.Mesh(deskTrimGeo, pineKnitMat);
  deskTrim.position.set(0, 1.32, 1.08);
  deskGroup.add(deskTrim);

  const deskLegGeo = track(new THREE.CylinderGeometry(0.055, 0.055, 1.34, 12));
  [
    [-1.08, 0.67, 0.6],
    [1.08, 0.67, 0.6],
    [-1.08, 0.67, 1.56],
    [1.08, 0.67, 1.56],
  ].forEach(([lx, ly, lz]) => {
    const leg = new THREE.Mesh(deskLegGeo, metalMat);
    leg.position.set(lx, ly, lz);
    deskGroup.add(leg);
  });

  // Minimalist LEGO chair beneath seated figure
  const chairSeatGeo = track(new THREE.BoxGeometry(1.1, 0.12, 0.9));
  const chairSeat = new THREE.Mesh(chairSeatGeo, navyPantsMat);
  chairSeat.position.set(0, 0.88, -0.08);
  deskGroup.add(chairSeat);

  const chairStemGeo = track(new THREE.CylinderGeometry(0.1, 0.12, 0.86, 12));
  const chairStem = new THREE.Mesh(chairStemGeo, metalMat);
  chairStem.position.set(0, 0.44, -0.08);
  deskGroup.add(chairStem);

  const chairBaseGeo = track(new THREE.CylinderGeometry(0.45, 0.48, 0.08, 16));
  const chairBase = new THREE.Mesh(chairBaseGeo, metalMat);
  chairBase.position.set(0, 0.04, -0.08);
  deskGroup.add(chairBase);

  // Open Laptop on desk
  const laptopBaseGeo = track(new THREE.BoxGeometry(0.92, 0.05, 0.64));
  const laptopBase = new THREE.Mesh(laptopBaseGeo, metalMat);
  laptopBase.position.set(0, 1.465, 0.96);
  deskGroup.add(laptopBase);

  const laptopLidGeo = track(new THREE.BoxGeometry(0.92, 0.6, 0.04));
  const laptopLid = new THREE.Mesh(laptopLidGeo, metalMat);
  laptopLid.position.set(0, 1.74, 1.29);
  laptopLid.rotation.x = 0.25;
  deskGroup.add(laptopLid);

  const laptopScreenGeo = track(new THREE.PlaneGeometry(0.84, 0.52));
  const laptopScreen = new THREE.Mesh(laptopScreenGeo, screenMat);
  laptopScreen.position.set(0, 1.74, 1.265);
  laptopScreen.rotation.y = Math.PI;
  laptopScreen.rotation.x = -0.25;
  deskGroup.add(laptopScreen);

  // Coffee mug + tiny gold/crimson LEGO brick stack on desk
  const mugGeo = track(new THREE.CylinderGeometry(0.11, 0.1, 0.22, 14));
  const mug = new THREE.Mesh(mugGeo, crimsonAccentMat);
  mug.position.set(0.86, 1.55, 0.92);
  deskGroup.add(mug);

  const brickGeo = track(new THREE.BoxGeometry(0.28, 0.14, 0.16));
  const brick = new THREE.Mesh(brickGeo, goldMat);
  brick.position.set(-0.85, 1.51, 1.15);
  brick.rotation.y = 0.35;
  deskGroup.add(brick);

  // 7. Section 6 "Thanks for visiting" Signpost Prop
  const signpostGroup = new THREE.Group();
  signpostGroup.visible = false;
  signpostGroup.position.set(1.55, 0, -0.1);
  root.add(signpostGroup);

  const postPoleGeo = track(new THREE.CylinderGeometry(0.08, 0.09, 2.35, 14));
  const postPole = new THREE.Mesh(postPoleGeo, pineKnitMat);
  postPole.position.y = 1.175;
  postPole.castShadow = enableShadows;
  signpostGroup.add(postPole);

  const postCapGeo = track(new THREE.CylinderGeometry(0.13, 0.13, 0.12, 16));
  const postCap = new THREE.Mesh(postCapGeo, goldMat);
  postCap.position.y = 2.4;
  signpostGroup.add(postCap);

  const signBoardGeo = track(new THREE.BoxGeometry(1.72, 0.86, 0.1));
  const signTex = track(createSignpostTexture(maxAnisotropy));
  const signFaceMat = track(
    new THREE.MeshStandardMaterial({
      map: signTex,
      color: 0xffffff,
      roughness: 0.4,
    }),
  );
  const signBoard = new THREE.Mesh(signBoardGeo, [
    pineKnitMat,
    pineKnitMat,
    pineKnitMat,
    pineKnitMat,
    signFaceMat,
    pineKnitMat,
  ]);
  signBoard.position.set(0, 1.85, 0.06);
  signBoard.rotation.y = -0.18;
  signBoard.castShadow = enableShadows;
  signpostGroup.add(signBoard);

  return {
    root,
    bodyGroup,
    hipsPivot,
    torsoPivot,
    headPivot,
    headHitMesh,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    deskGroup,
    signpostGroup,
    contactShadow,
    liquidReveal,
    dispose() {
      disposables.forEach((d) => d.dispose());
    },
  };
}

/**
 * Smoothly interpolates joint rotations & accessories for each of the 6 section poses.
 */
export function applyMinifigPose(
  rig: MinifigRig,
  pose: MinifigPose,
  time: number,
  dt: number,
  pointerX: number,
  pointerY: number,
  reducedMotion: boolean,
): void {
  const damp = (cur: number, target: number, lambda = 7.5) =>
    reducedMotion ? target : THREE.MathUtils.damp(cur, target, lambda, dt);

  let targetLeftLegX = 0;
  let targetRightLegX = 0;
  let targetLeftArmX = 0.08;
  let targetRightArmX = 0.08;
  let targetLeftArmZ = 0.08;
  let targetRightArmZ = -0.08;
  let targetBodyY = 0;
  let targetBodyRotX = 0;
  let targetBodyRotZ = 0;
  let targetHeadY = 0;
  let targetHeadX = 0;
  let showDesk = false;
  let showSignpost = false;

  const idleBob = reducedMotion ? 0 : Math.sin(time * 2.1) * 0.025;

  switch (pose) {
    case 'hero': {
      targetHeadY = THREE.MathUtils.clamp(pointerX * 0.28, -0.35, 0.35);
      targetHeadX = THREE.MathUtils.clamp(-pointerY * 0.14, -0.18, 0.18);
      targetBodyY = idleBob;
      targetLeftArmX = 0.08 + Math.sin(time * 1.4) * 0.04;
      targetRightArmX = -0.18 + Math.cos(time * 1.4) * 0.04;
      break;
    }
    case 'companion': {
      targetBodyY = Math.sin(time * 2.6) * 0.05;
      targetHeadY = Math.sin(time * 1.1) * 0.18;
      targetRightArmX = -0.35;
      targetRightArmZ = -0.25;
      break;
    }
    case 'seated': {
      showDesk = true;
      targetLeftLegX = -Math.PI * 0.47;
      targetRightLegX = -Math.PI * 0.47;
      targetBodyY = -0.14;
      targetBodyRotX = 0.08;
      const typingA = reducedMotion ? 0 : Math.sin(time * 10.5) * 0.08;
      const typingB = reducedMotion ? 0 : Math.cos(time * 10.5) * 0.08;
      targetLeftArmX = -0.82 + typingA;
      targetRightArmX = -0.82 + typingB;
      targetLeftArmZ = -0.12;
      targetRightArmZ = 0.12;
      targetHeadX = 0.16;
      targetHeadY = Math.sin(time * 0.9) * 0.12;
      break;
    }
    case 'center-spiral': {
      targetBodyY = idleBob;
      targetHeadY = Math.sin(time * 0.7) * 0.22;
      targetLeftArmX = 0.12;
      targetRightArmX = 0.12;
      break;
    }
    case 'sliding': {
      targetLeftLegX = -0.32;
      targetRightLegX = 0.22;
      targetBodyRotX = 0.24;
      targetBodyRotZ = Math.sin(time * 2.5) * 0.08;
      targetLeftArmZ = 0.62;
      targetRightArmZ = -0.62;
      targetLeftArmX = -0.25;
      targetRightArmX = -0.25;
      targetHeadX = -0.14;
      break;
    }
    case 'signpost': {
      showSignpost = true;
      targetBodyY = idleBob * 0.6;
      const wave = reducedMotion ? -2.2 : -2.2 + Math.sin(time * 4.5) * 0.28;
      targetRightArmX = -0.25;
      targetRightArmZ = wave * 0.45;
      targetHeadY = -0.12;
      break;
    }
  }

  rig.deskGroup.visible = showDesk;
  rig.signpostGroup.visible = showSignpost;
  rig.contactShadow.visible = pose !== 'companion';

  rig.leftLegPivot.rotation.x = damp(rig.leftLegPivot.rotation.x, targetLeftLegX);
  rig.rightLegPivot.rotation.x = damp(rig.rightLegPivot.rotation.x, targetRightLegX);
  rig.leftArmPivot.rotation.x = damp(rig.leftArmPivot.rotation.x, targetLeftArmX);
  rig.rightArmPivot.rotation.x = damp(rig.rightArmPivot.rotation.x, targetRightArmX);
  rig.leftArmPivot.rotation.z = damp(rig.leftArmPivot.rotation.z, targetLeftArmZ);
  rig.rightArmPivot.rotation.z = damp(rig.rightArmPivot.rotation.z, targetRightArmZ);
  rig.bodyGroup.position.y = damp(rig.bodyGroup.position.y, targetBodyY);
  rig.bodyGroup.rotation.x = damp(rig.bodyGroup.rotation.x, targetBodyRotX);
  rig.bodyGroup.rotation.z = damp(rig.bodyGroup.rotation.z, targetBodyRotZ);
  rig.headPivot.rotation.y = damp(rig.headPivot.rotation.y, targetHeadY);
  rig.headPivot.rotation.x = damp(rig.headPivot.rotation.x, targetHeadX);
}
