import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { gsap } from "gsap";

const BASE_SIZE = 112;
const REST_SCALE = 12 / BASE_SIZE;

export default function Cursor() {
  const wrapRef = useRef(null);
  const circleRef = useRef(null);
  const svgRef = useRef(null);
  const location = useLocation();

  const isDetailPage =
    location.pathname === "/wwdc" ||
    location.pathname.startsWith("/projects/");

  // GPU-composited pointer tracking with zero React re-renders
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    gsap.set(wrap, { x: -200, y: -200, xPercent: -50, yPercent: -50 });
    const xTo = gsap.quickTo(wrap, "x", { duration: 0.08, ease: "power2.out" });
    const yTo = gsap.quickTo(wrap, "y", { duration: 0.08, ease: "power2.out" });

    function onMouseMove(e) {
      xTo(e.clientX);
      yTo(e.clientY);
    }

    document.addEventListener("mousemove", onMouseMove, { passive: true });
    return () => document.removeEventListener("mousemove", onMouseMove);
  }, []);

  useEffect(() => {
    const circle = circleRef.current;
    const svg = svgRef.current;
    if (!circle || !svg) return;
    gsap.killTweensOf([circle, svg]);
    gsap.set(circle, { scale: REST_SCALE });
    gsap.set(svg, { opacity: 0, scale: 0.5 });
  }, [location.pathname]);

  useEffect(() => {
    if (isDetailPage) return;
    const circle = circleRef.current;
    const svg = svgRef.current;
    if (!circle || !svg) return;

    function handleMouseOver(e) {
      const target = e.target.closest(".img");
      if (!target) return;
      if (e.relatedTarget && target.contains(e.relatedTarget)) return;

      const size = parseFloat(target.dataset.cursorSize) || BASE_SIZE;
      gsap.killTweensOf([circle, svg]);
      gsap.to(circle, {
        scale: size / BASE_SIZE,
        duration: 0.45,
        ease: "expo.out",
      });
      gsap.to(svg, {
        opacity: 1,
        scale: 1,
        duration: 0.45,
        ease: "expo.out",
      });
    }

    function handleMouseOut(e) {
      const target = e.target.closest(".img");
      if (!target) return;
      if (e.relatedTarget && target.contains(e.relatedTarget)) return;

      gsap.killTweensOf([circle, svg]);
      gsap.to(circle, {
        scale: REST_SCALE,
        duration: 0.45,
        ease: "expo.out",
      });
      gsap.to(svg, {
        opacity: 0,
        scale: 0.5,
        duration: 0.45,
        ease: "expo.out",
      });
    }

    document.addEventListener("mouseover", handleMouseOver);
    document.addEventListener("mouseout", handleMouseOut);

    return () => {
      document.removeEventListener("mouseover", handleMouseOver);
      document.removeEventListener("mouseout", handleMouseOut);
      gsap.killTweensOf([circle, svg]);
      gsap.set(circle, { scale: REST_SCALE });
      gsap.set(svg, { opacity: 0, scale: 0.5 });
    };
  }, [isDetailPage]);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="cursor pointer-events-none fixed left-0 top-0 z-[10000] hidden h-[112px] w-[112px] items-center justify-center sm:flex"
    >
      <div
        ref={circleRef}
        className="flex h-full w-full items-center justify-center rounded-full bg-secondary-600 will-change-transform"
        style={{ transform: `scale(${REST_SCALE})` }}
      >
        <svg
          ref={svgRef}
          xmlns="http://www.w3.org/2000/svg"
          className="h-16 w-16 opacity-0"
          width="64"
          height="64"
          viewBox="0 0 24 24"
        >
          <path
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
            d="M6 19L19 6m0 0v12.48M19 6H6.52"
          />
        </svg>
      </div>
    </div>
  );
}
