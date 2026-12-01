import * as THREE from 'three';

export interface LiquidRevealMaterialHandle {
  material: THREE.ShaderMaterial;
  setMouseUv: (u: number, v: number) => void;
  setRevealTarget: (target: number) => void;
  update: (time: number, dt: number) => boolean;
}

/**
 * Custom GLSL Liquid Cursor Reveal Shader for the Hero LEGO Minifigure Head.
 * Blends the procedural LEGO face texture with Gonçalo's real portrait using
 * multi-lobe organic metaball ripples centered around uMouseUv.
 */
export function createLiquidRevealMaterial(
  legoFaceTex: THREE.Texture,
  portraitTex: THREE.Texture,
): LiquidRevealMaterialHandle {
  let targetReveal = 0;
  let currentReveal = 0;

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uLegoTex: { value: legoFaceTex },
      uPortraitTex: { value: portraitTex },
      uMouseUv: { value: new THREE.Vector2(0.5, 0.5) },
      uReveal: { value: 0.0 },
      uTime: { value: 0.0 },
      uRimColorA: { value: new THREE.Color('#B03A5B') }, // Berry Crimson
      uRimColorB: { value: new THREE.Color('#D4A843') }, // Warm Crest Gold
      uLightDir: { value: new THREE.Vector3(0.45, 0.65, 0.85).normalize() },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormalWorld;

      void main() {
        vUv = uv;
        vNormalWorld = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uLegoTex;
      uniform sampler2D uPortraitTex;
      uniform vec2 uMouseUv;
      uniform float uReveal;
      uniform float uTime;
      uniform vec3 uRimColorA;
      uniform vec3 uRimColorB;
      uniform vec3 uLightDir;

      varying vec2 vUv;
      varying vec3 vNormalWorld;

      // Smooth 2D value noise for organic liquid boundary distortion
      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float noise2D(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 3; i++) {
          v += a * noise2D(p);
          p = p * 2.05 + vec2(1.7, 9.2);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        // Organic metaball-like field around pointer UV
        vec2 delta = vUv - uMouseUv;
        float dist = length(delta);

        float swirlA = sin(atan(delta.y, delta.x) * 4.0 + uTime * 2.6) * 0.045;
        float swirlB = cos(atan(delta.y, delta.x) * 6.0 - uTime * 1.9) * 0.028;
        float organicNoise = (fbm(vUv * 5.5 + vec2(uTime * 0.45, -uTime * 0.35)) - 0.5) * 0.22;

        // Secondary trailing metaball lobe for organic fluid distortion
        vec2 lobeOffsetA = uMouseUv + vec2(sin(uTime * 1.6) * 0.11, cos(uTime * 1.3) * 0.09);
        vec2 lobeOffsetB = uMouseUv - vec2(cos(uTime * 1.2) * 0.09, sin(uTime * 1.5) * 0.08);
        float distLobeA = length(vUv - lobeOffsetA);
        float distLobeB = length(vUv - lobeOffsetB);
        float metaball = (0.36 / (dist + 0.12)) + (0.14 / (distLobeA + 0.13)) + (0.11 / (distLobeB + 0.14));
        float field = metaball * 0.34 + organicNoise + swirlA + swirlB;

        // Threshold driven by uReveal (0 = fully LEGO, 1 = wide organic portrait unmask)
        float radiusThreshold = mix(2.6, 0.38, uReveal);
        float mask = smoothstep(radiusThreshold - 0.07, radiusThreshold + 0.07, field) * smoothstep(0.0, 0.08, uReveal);

        // Refracted UV wobble near liquid rim
        float rimBand = smoothstep(0.0, 0.45, mask) * (1.0 - smoothstep(0.55, 1.0, mask));
        vec2 refractUv = vUv + normalize(delta + vec2(0.0001)) * rimBand * 0.025;

        // Portrait framing inside cylindrical face UV (centered on face)
        vec2 portraitUv = clamp((refractUv - 0.5) * vec2(0.92, 0.92) + vec2(0.5, 0.52), 0.0, 1.0);

        vec3 legoCol = texture2D(uLegoTex, vUv).rgb;
        vec3 realCol = texture2D(uPortraitTex, portraitUv).rgb;

        // Calibrated lighting matching surrounding ABS head cylinder brightness
        float ndl = clamp(dot(normalize(vNormalWorld), uLightDir), 0.0, 1.0);
        float shade = 0.96 + 0.14 * ndl;

        vec3 blended = mix(legoCol * shade, realCol * (0.94 + 0.1 * ndl), mask);

        // Iridescent Berry Crimson / Warm Crest Gold liquid meniscus highlight
        vec3 rimCol = mix(uRimColorA, uRimColorB, 0.5 + 0.5 * sin(uTime * 3.0 + vUv.y * 8.0));
        blended = mix(blended, rimCol, rimBand * 0.72 * uReveal);

        gl_FragColor = vec4(blended, 1.0);
      }
    `,
  });

  return {
    material,
    setMouseUv(u: number, v: number) {
      material.uniforms.uMouseUv.value.set(
        THREE.MathUtils.clamp(u, 0.12, 0.88),
        THREE.MathUtils.clamp(v, 0.12, 0.88),
      );
    },
    setRevealTarget(target: number) {
      targetReveal = THREE.MathUtils.clamp(target, 0, 1);
    },
    update(time: number, dt: number): boolean {
      material.uniforms.uTime.value = time;
      const prev = currentReveal;
      currentReveal = THREE.MathUtils.damp(currentReveal, targetReveal, 9.5, dt);
      if (Math.abs(currentReveal - targetReveal) < 0.002) {
        currentReveal = targetReveal;
      }
      material.uniforms.uReveal.value = currentReveal;
      return Math.abs(currentReveal - prev) > 0.0005 || currentReveal > 0.01;
    },
  };
}
