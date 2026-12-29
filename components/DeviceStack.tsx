"use client";

import { useRef } from "react";
import Image from "next/image";
import { useTransition } from "@/app/context/TransitionContext";
import { gsap, useGSAP } from "@/lib/gsap";

interface DeviceStackProps {
  title: string;
  screens: { desktop: string; tablet: string; phone: string };
}

// Final position of each device, and where it flies in from.
// Order matters: later devices sit on top.
const DEVICES = [
  {
    key: "desktop",
    place: "right-0 top-0 w-[86%]",
    screen: "aspect-[16/10]",
    frame: "rounded-[1.6cqw] p-[0.7cqw]",
    inner: "rounded-[1cqw]",
    hover: "group-hover:translate-x-[1.5%] group-hover:-translate-y-[1.5%]",
    sizes: "(min-width: 768px) 50vw, 86vw",
    from: { xPercent: 38, yPercent: -22, rotationY: -38, rotationZ: 5, scale: 0.82 },
  },
  {
    key: "tablet",
    place: "bottom-[2%] left-0 w-[33%]",
    screen: "aspect-[4/5]",
    frame: "rounded-[2cqw] p-[0.8cqw]",
    inner: "rounded-[1.3cqw]",
    hover: "group-hover:-translate-x-[4%]",
    sizes: "(min-width: 768px) 20vw, 33vw",
    from: { xPercent: -95, yPercent: 30, rotationY: 45, rotationZ: -10, scale: 0.9 },
  },
  {
    key: "phone",
    place: "bottom-0 left-[27%] w-[17%]",
    screen: "aspect-[9/16]",
    frame: "rounded-[2.2cqw] p-[0.6cqw]",
    inner: "rounded-[1.7cqw]",
    hover: "group-hover:translate-y-[4%]",
    sizes: "(min-width: 768px) 12vw, 20vw",
    from: { xPercent: 70, yPercent: 125, rotationY: -25, rotationZ: 16, scale: 1.15 },
  },
] as const;

// Desktop, tablet and phone screenshots that come together while scrolling
export default function DeviceStack({ title, screens }: DeviceStackProps) {
  const { isTransitioning } = useTransition();
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (isTransitioning) return;

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const root = rootRef.current;
        if (!root) return;
        const devices = gsap.utils.toArray<HTMLElement>("[data-device]", root);

        // Already on the first screen: play on load, there is no scroll to follow
        const top = root.getBoundingClientRect().top + window.scrollY;
        const onFirstScreen = top < window.innerHeight * 0.9;

        const timeline = gsap.timeline({
          defaults: { duration: 1, ease: "power2.out" },
          delay: onFirstScreen ? 0.3 : 0,
          scrollTrigger: onFirstScreen
            ? undefined
            : {
                trigger: root,
                start: "top 95%",
                end: "center 58%",
                scrub: 0.8,
              },
        });
        devices.forEach((device, i) => {
          timeline.from(device, { ...DEVICES[i].from, transformPerspective: 1400 }, i * 0.12);
          timeline.from(device, { opacity: 0, duration: 0.3, ease: "none" }, i * 0.12);
        });
      });

      return () => mm.revert();
    },
    { scope: rootRef, dependencies: [isTransitioning] },
  );

  return (
    <div ref={rootRef} className="[container-type:inline-size]">
      <div className="relative aspect-[16/11] w-full">
        {DEVICES.map((device) => (
          <div key={device.key} data-device className={`absolute ${device.place}`}>
            <div
              className={`bg-[#05060f] shadow-[0_1.5cqw_4cqw_rgba(5,6,15,0.45)] ring-1 ring-white/25 transition-[translate] duration-500 ease-out ${device.frame} ${device.hover}`}
            >
              <div className={`relative overflow-hidden ${device.screen} ${device.inner}`}>
                <Image
                  src={screens[device.key]}
                  alt={`${title}, ${device.key} view`}
                  fill
                  sizes={device.sizes}
                  className="object-cover object-top"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
