
"use client";

import {
  Children,
  cloneElement,
  isValidElement,
  useEffect,
  useRef,
  type HTMLAttributes,
  type ReactNode,
} from "react";

type RevealAnimation =
  | "up"
  | "down"
  | "left"
  | "right"
  | "zoom"
  | "fade";

interface ScrollRevealProps {
  children: ReactNode;
  animation?: RevealAnimation;
  delay?: number;
  duration?: number;
  threshold?: number;
  className?: string;
  once?: boolean;
}

export default function ScrollReveal({
  children,
  animation = "up",
  delay = 0,
  duration = 700,
  threshold = 0.12,
  className = "",
  once = true,
}: ScrollRevealProps) {
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = elementRef.current;

    if (!element) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduceMotion) {
      element.classList.add("cb-visible");
      return;
    }

    element.style.setProperty(
      "--cb-reveal-duration",
      `${Math.max(0, duration)}ms`
    );

    element.style.setProperty(
      "--cb-reveal-delay",
      `${Math.max(0, delay)}ms`
    );

    element.dataset.animation = animation;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            element.classList.add("cb-visible");

            if (once) {
              observer.unobserve(element);
            }
          } else if (!once) {
            element.classList.remove("cb-visible");
          }
        });
      },
      {
        threshold: Math.min(1, Math.max(0, threshold)),
        rootMargin: "0px 0px -40px 0px",
      }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [animation, delay, duration, threshold, once]);

  return (
    <div
      ref={elementRef}
      className={`cb-scroll-reveal ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * StaggeredReveal
 *
 * Animates children one after another.
 */

interface StaggeredRevealProps {
  children: ReactNode;
  interval?: number;
  animation?: RevealAnimation;
  className?: string;
}

export function StaggeredReveal({
  children,
  interval = 100,
  animation = "up",
  className = "",
}: StaggeredRevealProps) {
  return (
    <div className={className}>
      {Children.map(children, (child, index) => {
        if (!isValidElement(child)) {
          return (
            <ScrollReveal
              animation={animation}
              delay={index * interval}
              key={index}
            >
              {child}
            </ScrollReveal>
          );
        }

        return (
          <ScrollReveal
            animation={animation}
            delay={index * interval}
            key={child.key ?? index}
          >
            {child}
          </ScrollReveal>
        );
      })}
    </div>
  );
}
