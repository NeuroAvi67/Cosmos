import gsap from 'gsap';
import type * as THREE from 'three';

export interface CameraGlideOptions {
  camera: THREE.Camera;
  controlsTarget?: THREE.Vector3;
  toPosition: [number, number, number];
  toTarget: [number, number, number];
  duration?: number;
  reducedMotion?: boolean;
  onUpdate?: () => void;
  onComplete?: () => void;
}

export function createCameraGlideTimeline({
  camera,
  controlsTarget,
  toPosition,
  toTarget,
  duration = 1.65,
  reducedMotion = false,
  onUpdate,
  onComplete,
}: CameraGlideOptions): gsap.core.Timeline {
  const actualDuration = reducedMotion ? 0.05 : duration;
  const tl = gsap.timeline({
    defaults: { ease: 'power3.inOut', duration: actualDuration },
    onUpdate,
    onComplete,
  });

  tl.to(
    camera.position,
    {
      x: toPosition[0],
      y: toPosition[1],
      z: toPosition[2],
    },
    0
  );

  if (controlsTarget) {
    tl.to(
      controlsTarget,
      {
        x: toTarget[0],
        y: toTarget[1],
        z: toTarget[2],
      },
      0
    );
  }

  return tl;
}

export function createIntroTitleTimeline(
  container: HTMLElement,
  reducedMotion = false
): gsap.core.Timeline {
  const letters = container.querySelectorAll('[data-intro-char]');
  const subtitle = container.querySelector('[data-intro-subtitle]');
  const cta = container.querySelector('[data-intro-cta]');
  const meta = container.querySelector('[data-intro-meta]');

  const tl = gsap.timeline();

  if (reducedMotion) {
    tl.set([letters, subtitle, cta, meta], { opacity: 1, y: 0, filter: 'blur(0px)' });
    return tl;
  }

  tl.fromTo(
    letters,
    { opacity: 0, y: 20, filter: 'blur(8px)' },
    {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      duration: 0.58,
      stagger: 0.05,
      ease: 'power3.out',
      delay: 0.08,
    }
  )
    .fromTo(
      subtitle,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' },
      '-=0.25'
    )
    .fromTo(
      cta,
      { opacity: 0, y: 12, scale: 0.97 },
      { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: 'power2.out' },
      '-=0.25'
    )
    .fromTo(
      meta,
      { opacity: 0 },
      { opacity: 1, duration: 0.4, ease: 'power1.out' },
      '-=0.25'
    );

  return tl;
}

export function createTransitionPulseTimeline(
  overlayEl: HTMLElement,
  reducedMotion = false,
  onMidpoint?: () => void
): gsap.core.Timeline {
  const tl = gsap.timeline();
  if (reducedMotion) {
    onMidpoint?.();
    return tl;
  }

  tl.fromTo(
    overlayEl,
    { opacity: 0 },
    {
      opacity: 0.85,
      duration: 0.28,
      ease: 'power2.in',
      onComplete: () => {
        onMidpoint?.();
      },
    }
  ).to(overlayEl, {
    opacity: 0,
    duration: 0.55,
    ease: 'power2.out',
  });

  return tl;
}
