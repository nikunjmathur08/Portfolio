import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { createZoomCanvas } from "../../utils/zoomCanvas";
import { useRef, useEffect } from "react";

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

/**
 * Measures the exact vertical stem center & width of the letter "j"
 * using an offscreen canvas rendered in the headline's active webfont.
 * Falls back cleanly if canvas context is unavailable.
 */
function measureLetterStem(sectionEl, introWrapEl, headlineEl, targetEl, letter = "j") {
  const prevTransform = headlineEl.style.transform;
  headlineEl.style.transform = "none";

  const sectionRect = sectionEl.getBoundingClientRect();
  const hRect = headlineEl.getBoundingClientRect();
  const jRect = targetEl.getBoundingClientRect();
  const cs = window.getComputedStyle(headlineEl);

  headlineEl.style.transform = prevTransform;

  // Remove any active mount-entrance y offset so metrics always reflect true resting position
  const introOffsetY = Number(gsap.getProperty(introWrapEl, "y")) || 0;

  const vw = sectionRect.width || window.innerWidth;
  const vh = sectionRect.height || window.innerHeight;
  const fontSize = parseFloat(cs.fontSize) || 120;

  // Fallback stem ratios for General Sans Bold "j" (measured from rendered glyph)
  let stemCenterX = jRect.left - sectionRect.left + jRect.width * 0.72;
  let stemCenterY = jRect.top - sectionRect.top - introOffsetY + jRect.height * 0.54;
  let stemWidthPx = Math.max(fontSize * 0.145, 6);
  let stemHeightPx = Math.max(fontSize * 0.42, 20);

  try {
    const sampleSize = 200;
    const canvas = document.createElement("canvas");
    canvas.width = sampleSize;
    canvas.height = Math.round(sampleSize * 1.5);
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (ctx) {
      ctx.font = `${cs.fontWeight} ${sampleSize}px ${cs.fontFamily}`;
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = "#000";

      const metrics = ctx.measureText(letter);
      const drawX = Math.round((sampleSize - metrics.width) / 2);
      const baselineY = sampleSize;
      ctx.fillText(letter, drawX, baselineY);

      const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const isInk = (x, y) => data[(y * width + x) * 4 + 3] > 200;

      // Scan straight vertical stem zone (well below dot, above bottom hook)
      const scanY = Math.round(baselineY - sampleSize * 0.30);
      let rightmostStart = -1;
      let rightmostEnd = -1;
      let inRun = false;
      for (let x = 0; x < width; x++) {
        if (isInk(x, scanY)) {
          if (!inRun) {
            rightmostStart = x;
            inRun = true;
          }
          rightmostEnd = x;
        } else {
          inRun = false;
        }
      }

      if (rightmostEnd >= rightmostStart && rightmostStart >= 0) {
        const stemMidXCanvas = (rightmostStart + rightmostEnd) / 2;
        const measuredWCanvas = rightmostEnd - rightmostStart + 1;

        // Measure contiguous vertical span of the solid stem at stemMidXCanvas
        const cxInt = Math.round(stemMidXCanvas);
        let topY = scanY;
        let botY = scanY;
        while (topY > 0 && isInk(cxInt, topY - 1)) topY--;
        while (botY < height - 1 && isInk(cxInt, botY + 1)) botY++;
        const stemMidYCanvas = (topY + botY) / 2;
        const measuredHCanvas = botY - topY + 1;

        // Map canvas coordinates inside the letter's advance box back to jRect
        const relX = (stemMidXCanvas - drawX) / Math.max(metrics.width, 1);
        const relY =
          (stemMidYCanvas - (baselineY - metrics.actualBoundingBoxAscent)) /
          Math.max(metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent, 1);

        // Estimate glyph ink top/bottom inside jRect (line-height: 1)
        const scalePx = fontSize / sampleSize;
        stemWidthPx = Math.max(measuredWCanvas * scalePx, 6);
        stemHeightPx = Math.max(measuredHCanvas * scalePx, 20);
        stemCenterX =
          jRect.left -
          sectionRect.left +
          jRect.width * Math.min(Math.max(relX, 0.25), 0.92);
        stemCenterY =
          jRect.top -
          sectionRect.top -
          introOffsetY +
          jRect.height * Math.min(Math.max(relY, 0.35), 0.72);
      }
    }
  } catch {
    // Use fallback ratios above
  }

  const originX = stemCenterX - (hRect.left - sectionRect.left);
  const originY = stemCenterY - (hRect.top - sectionRect.top - introOffsetY);
  const tx = vw / 2 - stemCenterX;
  const ty = vh / 2 - stemCenterY;

  // Ensure the solid vertical stem of "j" physically covers BOTH full width and height
  const scaleW = (vw / stemWidthPx) * 1.25;
  const scaleH = (vh / stemHeightPx) * 1.25;
  const maxScale = Math.max(Math.ceil(Math.max(scaleW, scaleH)), 85);

  return { originX, originY, tx, ty, maxScale };
}

const INHERIT_FONT = {
  fontFamily: "inherit",
  fontWeight: "inherit",
  letterSpacing: "inherit",
};

export default function Hero({ onDarkChange }) {
  const sectionRef = useRef(null);
  const headlineRef = useRef(null);
  const word1Ref = useRef(null);
  const word2Ref = useRef(null);
  const word3Ref = useRef(null);
  const targetRef = useRef(null);
  const taglineRef = useRef(null);
  const fillSafetyRef = useRef(null);
  const scrollWrapRef = useRef(null);
  const scrollLineRef = useRef(null);
  const onDarkChangeRef = useRef(onDarkChange);
  const canvasRef = useRef(null);

  useEffect(() => {
    onDarkChangeRef.current = onDarkChange;
  }, [onDarkChange]);

  useEffect(() => {
    const section = sectionRef.current;
    const headline = headlineRef.current;
    const word1 = word1Ref.current;
    const word2 = word2Ref.current;
    const word3 = word3Ref.current;
    const target = targetRef.current;
    const tagline = taglineRef.current;
    const fillSafety = fillSafetyRef.current;
    const scrollWrap = scrollWrapRef.current;
    const scrollLine = scrollLineRef.current;
    if (
      !section ||
      !headline ||
      !word1 ||
      !word2 ||
      !word3 ||
      !target ||
      !tagline ||
      !fillSafety
    )
      return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let cancelled = false;
    let ctx;
    let cancelSettle = () => {};

    const setup = () => {
      if (cancelled) return;
      ctx = gsap.context(() => {
        // Measure resting stem + exact word-centering shifts BEFORE any intro transforms run
        let metrics = measureLetterStem(section, headline, headline, target, "j");

        const hRect = headline.getBoundingClientRect();
        const w1Rect = word1.getBoundingClientRect();
        const w2Rect = word2.getBoundingClientRect();
        const hCenter = hRect.left + hRect.width / 2;
        // Shift needed to center "Hey," alone (Desktop - 1) and "Hey, I'm" together (Desktop - 4)
        const groupX1 = hCenter - (w1Rect.left + w1Rect.right) / 2;
        const groupX2 = hCenter - (w1Rect.left + w2Rect.right) / 2;

        // Ensure intro word transforms never conflict with ScrollTrigger's headline transform
        const introTl = gsap.timeline();

        const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
        const useCanvas = isSafari || window.matchMedia("(pointer: coarse)").matches;

        const painter = createZoomCanvas(canvasRef.current, section, headline);
        let captured = false;

        if (prefersReducedMotion) {
          introTl
            .fromTo(
              [word1, word2, word3],
              { opacity: 0 },
              { opacity: 1, duration: 0.35, ease: "power2.out" }
            )
            .fromTo(
              tagline,
              { opacity: 0 },
              { opacity: 1, duration: 0.35, ease: "power2.out" },
              "-=0.2"
            );
        } else {
          gsap.set([word1, word2, word3], { transformOrigin: "center bottom" });
          const slideBlur = "blur(3.5px)";
          gsap.set(word1, { x: groupX1 + 72, opacity: 0, ...(slideBlur ? { filter: slideBlur } : {}) });
          gsap.set(word2, { x: groupX2 + 96, opacity: 0, ...(slideBlur ? { filter: slideBlur } : {}) });
          gsap.set(word3, { x: 112, opacity: 0, ...(slideBlur ? { filter: slideBlur } : {}) });

          // Desktop - 1: "Hey," slides in from the right into center
          introTl
            .to(
              word1,
              {
                x: groupX1,
                opacity: 1,
                ...(slideBlur ? { filter: "blur(0px)" } : {}),
                duration: 0.52,
                ease: "power3.out",
              },
              0
            )
            .fromTo(
              tagline,
              { y: 10, opacity: 0 },
              { y: 0, opacity: 1, duration: 0.5, ease: "power3.out" },
              0.12
            )
            // Desktop - 4: "I'm" slides in from the right, nudging "Hey," left with a subtle wobble
            .to(
              word2,
              {
                x: groupX2,
                opacity: 1,
                ...(slideBlur ? { filter: "blur(0px)" } : {}),
                duration: 0.48,
                ease: "back.out(1.4)",
              },
              0.5
            )
            .to(
              word1,
              {
                x: groupX2,
                duration: 0.56,
                ease: "elastic.out(1, 0.68)",
              },
              0.55
            )
            .to(
              word1,
              {
                keyframes: [
                  { rotation: -2.1, scaleX: 0.98, scaleY: 1.015, duration: 0.1 },
                  { rotation: 0.8, scaleX: 1.01, scaleY: 0.995, duration: 0.14 },
                  { rotation: 0, scaleX: 1, scaleY: 1, duration: 0.16 },
                ],
                ease: "power2.out",
              },
              0.56
            )
            // Desktop - 5: "Nikunj" slides in from the right, rippling a soft wobble through "I'm" then "Hey,"
            .to(
              word3,
              {
                x: 0,
                opacity: 1,
                ...(slideBlur ? { filter: "blur(0px)" } : {}),
                duration: 0.52,
                ease: "back.out(1.35)",
              },
              1.04
            )
            // Primary ripple on "I'm"
            .to(
              word2,
              {
                x: 0,
                duration: 0.58,
                ease: "elastic.out(1, 0.92)",
              },
              1.09
            )
            .to(
              word2,
              {
                keyframes: [
                  { rotation: -1.1, scaleX: 0.99, scaleY: 1.006, duration: 0.1 },
                  { rotation: 0.4, scaleX: 1.004, scaleY: 0.998, duration: 0.14 },
                  { rotation: 0, scaleX: 1, scaleY: 1, duration: 0.16 },
                ],
                ease: "power2.out",
              },
              1.1
            )
            // Secondary damped ripple on "Hey,"
            .to(
              word1,
              {
                x: 0,
                duration: 0.62,
                ease: "elastic.out(1, 0.72)",
              },
              1.15
            )
            .to(
              word1,
              {
                keyframes: [
                  { rotation: -1.3, scaleX: 0.988, scaleY: 1.008, duration: 0.1 },
                  { rotation: 0.45, scaleX: 1.005, scaleY: 0.998, duration: 0.14 },
                  { rotation: 0, scaleX: 1, scaleY: 1, duration: 0.16 },
                ],
                ease: "power2.out",
              },
              1.16
            )
            .set([word1, word2, word3], { clearProps: "transform,filter" });
        }

        if (scrollWrap && !prefersReducedMotion) {
          introTl.fromTo(
            scrollWrap,
            { opacity: 0 },
            { opacity: 1, duration: 0.45, ease: "power2.out" },
            1.4
          );
        }

        if (scrollLine && !prefersReducedMotion) {
          gsap.fromTo(
            scrollLine,
            { yPercent: -100 },
            {
              yPercent: 100,
              duration: 1.4,
              ease: "power3.inOut",
              repeat: -1,
            }
          );
        }

        if (prefersReducedMotion) return;

        const prepare = () => {
          if (!painter || introTl.progress() < 1) return;
          painter.capture();
          captured = true;
        };
        introTl.eventCallback("onComplete", prepare);

        const isDesktop = window.matchMedia("(min-width: 768px)").matches;
        let wasDark = false;
        let prevZoom = null;
        let lagZoom = null;
        let next = null;
        let shown = null;
        let blurred = false;

        const paint = () => {
          if (cancelled) return gsap.ticker.remove(paint);
          if (!next) {
            shown = null;
            return;
          }
          const moved = !shown || next.s !== shown.s || next.tx !== shown.tx || next.ty !== shown.ty;
          if (!moved && !blurred) return;
          painter.draw(next.s, next.tx, next.ty, metrics, moved ? shown : null, gsap.ticker.deltaRatio(60));
          blurred = moved && !!shown;
          shown = next;
        };
        gsap.ticker.add(paint);

        gsap.set(headline, {
          transformOrigin: `${metrics.originX}px ${metrics.originY}px`,
          x: 0,
          y: 0,
          scale: 1,
          force3D: false,
        });

        const proxy = { p: 0 };

        let tween;

        const syncDark = (st) => {
          if (!st) return;
          // Require BOTH live ScrollTrigger position and scrubbed progress so fast
          // flicks back to top never get stuck light while scrub catches up.
          const isDark = st.isActive && st.progress >= 0.82 && proxy.p >= 0.82;
          if (isDark !== wasDark) {
            wasDark = isDark;
            onDarkChangeRef.current?.(isDark);
          }
        };

        const render = (prog) => {
          // If user starts scrolling mid-intro, settle words immediately so zoom stays locked on "j"
          if (prog > 0.005 && introTl.progress() < 1) {
            introTl.progress(1);
            metrics = measureLetterStem(section, headline, headline, target, "j");
            gsap.set(headline, {
              transformOrigin: `${metrics.originX}px ${metrics.originY}px`,
            });
          }

          // Zoom completes across 0.00 -> 0.88 so the Role section starts gliding in right as it finishes
          const zoomT = Math.min(prog / 0.88, 1);

          // Exponential scale gives constant perceived camera velocity from 1x -> ~120x
          const scale = Math.pow(metrics.maxScale, zoomT);

          // Smooth S-curve pan avoids any horizontal lurch on tiny scroll nudges
          const rawPan = Math.min(zoomT / 0.7, 1);
          const panT = 0.5 - 0.5 * Math.cos(rawPan * Math.PI);
          const x = metrics.tx * panT;
          const y = metrics.ty * panT;

          const zooming = prog > 0.001;
          if (zooming && !captured) {
            painter.capture();
            captured = true;
          }
          headline.style.visibility = zooming ? "hidden" : "visible";
          canvasRef.current.style.visibility = zooming ? "visible" : "hidden";
          next = zooming && prog < 0.89 ? { s: scale, tx: x, ty: y } : null;

          // Scroll indicator fades out right away
          if (scrollWrap) {
            const sOp = Math.max(0, 1 - prog / 0.1);
            gsap.set(scrollWrap, { opacity: sOp, y: (1 - sOp) * 10 });
          }

          // Tagline stays crisp at Desktop 1, then softens & fades out (Desktop 2 -> Desktop 3)
          const tagT = Math.min(Math.max((prog - 0.08) / 0.34, 0), 1);
          const tagOpacity = 1 - tagT;
          if (isDesktop) {
            gsap.set(tagline, {
              opacity: tagOpacity,
              filter: tagT > 0.01 ? `blur(${(tagT * 6).toFixed(2)}px)` : "none",
            });
          } else {
            gsap.set(tagline, { opacity: tagOpacity });
          }

          // Safety solid #0E0E0C layer ONLY after the "j" stem already engulfs the viewport
          const safetyOp = Math.min(Math.max((prog - 0.82) / 0.06, 0), 1);
          gsap.set(fillSafety, { opacity: safetyOp });

          // Flip NavBar + #page-theme-root cleanly once the screen is pure #0E0E0C
          syncDark(tween?.scrollTrigger);
        };
        // Single scrubbed ScrollTrigger with exponential camera zoom into the "j" stem.
        // Background stays pure #FAFAF9 throughout the zoom — ONLY the ink of "j" floods the screen!
        tween = gsap.to(proxy, {
          p: 1,
          ease: "none",
          onUpdate: () => render(proxy.p),
          scrollTrigger: {
            id: "hero-zoom",
            trigger: section,
            start: "top top",
            end: "+=210%",
            pin: true,
            scrub: 0.5,
            anticipatePin: 1,
            refreshPriority: 10,
            invalidateOnRefresh: false,
            onRefresh: (st) => {
              prepare();
              shown = null;
              syncDark(st);
            },
            onRefreshInit: () => {
              captured = false;
              prevZoom = null;
              lagZoom = null;
              cancelSettle();
              if (introTl.progress() < 1) return;
              metrics = measureLetterStem(section, headline, headline, target, "j");
              gsap.set(headline, {
                transformOrigin: `${metrics.originX}px ${metrics.originY}px`,
              });
            },
            onLeave: () => {
              prevZoom = null;
              lagZoom = null;
              cancelSettle();
              if (wasDark) {
                wasDark = false;
                onDarkChangeRef.current?.(false);
              }
            },
            onEnterBack: (st) => {
              prevZoom = null;
              lagZoom = null;
              cancelSettle();
              syncDark(st);
            },
            onLeaveBack: () => {
              prevZoom = null;
              lagZoom = null;
              cancelSettle();
              if (wasDark) {
                wasDark = false;
                onDarkChangeRef.current?.(false);
              }
            },
          }
        });
      }, section);
    };

    // Wait for webfont metrics so stem measurement is exact on cold loads
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        setup();
        ScrollTrigger.refresh();
      });
    } else {
      setup();
    }

    return () => {
      cancelled = true;
      cancelSettle();
      ctx?.revert();
      headline.style.visibility = "";
      if (canvasRef.current) canvasRef.current.style.visibility = "hidden";
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="hero"
      style={{ backgroundColor: "#FAFAF9" }}
      className="relative flex h-[100svh] w-full select-none items-center justify-center overflow-hidden"
      aria-label="hero"
    >
      <div className="relative z-10 flex w-full flex-col items-center justify-center px-4 text-center">
        <h1
          ref={headlineRef}
          className="whitespace-nowrap font-general text-[clamp(2.5rem,9.2vw,9.25rem)] font-bold leading-none tracking-[-0.04em] text-accent-400"
        >
          <span ref={word1Ref} className="inline-block opacity-0" style={INHERIT_FONT}>
            Hey,
          </span>{" "}
          <span ref={word2Ref} className="inline-block opacity-0" style={INHERIT_FONT}>
            I&rsquo;m
          </span>{" "}
          <span ref={word3Ref} className="inline-block opacity-0" style={INHERIT_FONT}>
            Nikun
            <span ref={targetRef} className="inline-block" style={INHERIT_FONT}>
              j
            </span>
          </span>
        </h1>
        <p
          ref={taglineRef}
          className="mt-4 max-w-xl px-2 font-grotesk text-[clamp(1.2rem,1.6vw,1.5rem)] font-normal leading-relaxed text-accent-200 opacity-0 md:mt-6 md:max-w-3xl"
        >
          iOS Developer &middot; Product Engineer &mdash; Building thoughtful
          products across <br className="hidden sm:inline" />
          Swift, AI &amp; the web
        </p>
      </div>

      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        style={{ visibility: "hidden" }}
      />

      {/* Sub-pixel antialiasing safety layer only engaged at progress >= 0.86 */}
      <div
        ref={fillSafetyRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 bg-accent-400 opacity-0"
      />

      <div
        ref={scrollWrapRef}
        className="pointer-events-none absolute bottom-10 right-5 z-10 flex flex-col items-center justify-center gap-5 opacity-0 md:bottom-12 md:right-8"
      >
        <span className="rotate-90 font-grotesk text-[11px] uppercase tracking-[0.2em] text-accent-200">
          scroll
        </span>
        <div className="relative h-10 w-[1.5px] overflow-hidden bg-accent-400/15">
          <span ref={scrollLineRef} className="absolute inset-0 bg-accent-400" />
        </div>
      </div>
    </section>
  );
}
