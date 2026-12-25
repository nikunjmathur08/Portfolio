import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
} from "react";
import { Routes, Route, useLocation, useNavigationType } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import Lenis from "lenis";

import NavBar from "./components/ui/NavBar";
import Hero from "./components/homepage/Hero";
import Role from "./components/homepage/Role";
import About from "./components/homepage/About";
import Services from "./components/homepage/Services";
import Awards from "./components/homepage/Awards";
import Experience from "./components/homepage/Experience";
import Works from "./components/homepage/Works";
import Contact from "./components/homepage/Contact";
import Footer from "./components/ui/Footer";
import { siteConfig } from "./data/home";

const ProjectPage = lazy(() => import("./components/ProjectPage"));
const WWDCPage = lazy(() => import("./components/WWDCPage"));

gsap.registerPlugin(ScrollTrigger);

const RouteFallback = () => (
  <div className="min-h-screen bg-accent-400" aria-hidden="true" />
);

// Homepage component
const HomePage = ({ onScrollToTop, onLayoutReady, themeControllerRef }) => {
  const sectionRefs = useRef([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const sectionHeadings = document.querySelectorAll(".section-heading");
      sectionHeadings.forEach((heading) => {
        const headings = heading.querySelectorAll(".heading");

        headings.forEach((individualHeading) => {
          ScrollTrigger.create({
            trigger: heading,
            start: "top 550px",
            end: "bottom 550px",
            animation: gsap.to(individualHeading, {
              opacity: 1,
              y: 0,
              ease: "power4.out",
              duration: 1,
            }),
            toggleActions: "play none none none",
          });
        });
      });

      // Single consolidated refresh after Hero pin and all child triggers mount
      ScrollTrigger.refresh();
    });

    return () => ctx.revert();
  }, []);

  return (
    <>
      <Helmet>
        <title>{siteConfig.title}</title>
        <meta name="description" content={siteConfig.description} />
        <link rel="canonical" href={`${siteConfig.url}/`} />
      </Helmet>
      <div id="page-theme-root" className="bg-secondary-100">
        <NavBar
          sectionRefs={sectionRefs.current}
          themeControllerRef={themeControllerRef}
        />
        <Hero
          onDarkChange={(dark) => themeControllerRef.current?.setHeroDark(dark)}
          onReady={onLayoutReady}
        />
        <main className="px-5 md:px-10 xl:px-20 2xl:px-28">
          <Role forwardedRef={(el) => (sectionRefs.current[0] = el)} />
          <About />
          <Services />
          <Awards forwardedRef={(el) => (sectionRefs.current[1] = el)} />
          <Experience forwardedRef={(el) => (sectionRefs.current[2] = el)} />
          <Works forwardedRef={(el) => (sectionRefs.current[3] = el)} />
          <Contact />
        </main>
        <Footer onScrollToTop={onScrollToTop} />
      </div>
    </>
  );
};

// Persists scroll offsets per history entry and last homepage offset for in-app Back links
const scrollPositions = new Map();
let lastHomeScrollY = 0;

// Main App with routing
const App = () => {
  const location = useLocation();
  const navigationType = useNavigationType();
  const lenisRef = useRef(null);
  const themeControllerRef = useRef(null);
  const activeRouteRef = useRef({ key: location.key, pathname: location.pathname });
  const pendingHomeRestoreRef = useRef(null);

  // Sync Lenis to GSAP's ticker (single rAF loop + proper cleanup)
  useEffect(() => {
    const lenis = new Lenis();
    lenisRef.current = lenis;

    const recordScroll = () => {
      const y = window.scrollY;
      const { key, pathname } = activeRouteRef.current;
      // Don't overwrite the saved homepage offset while waiting to restore it
      if (pathname === "/" && pendingHomeRestoreRef.current !== null) return;
      scrollPositions.set(key, y);
      if (pathname === "/") {
        lastHomeScrollY = y;
      }
    };

    const handleRefresh = () => {
      lenis.resize();
    };

    const update = (time) => {
      lenis.raf(time * 1000);
    };

    lenis.on("scroll", ScrollTrigger.update);
    lenis.on("scroll", recordScroll);
    ScrollTrigger.addEventListener("refresh", handleRefresh);
    window.addEventListener("scroll", recordScroll, { passive: true });
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    return () => {
      ScrollTrigger.removeEventListener("refresh", handleRefresh);
      window.removeEventListener("scroll", recordScroll);
      gsap.ticker.remove(update);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const restoreScrollTo = useCallback((y) => {
    const lenis = lenisRef.current;
    if (lenis) {
      // Sync Lenis's cached scrollHeight/limit BEFORE jumping so it never clamps
      // to the previous route's shorter height and desyncs from window.scrollY.
      lenis.resize();
      lenis.scrollTo(y, { immediate: true, force: true });
    } else {
      window.scrollTo({ top: y, left: 0, behavior: "instant" });
    }
    ScrollTrigger.update();
    themeControllerRef.current?.syncTheme?.();
  }, []);

  const handleHomeLayoutReady = useCallback(() => {
    if (pendingHomeRestoreRef.current === null) return;
    const targetY = pendingHomeRestoreRef.current;
    pendingHomeRestoreRef.current = null;
    restoreScrollTo(targetY);
  }, [restoreScrollTo]);

  // Restore exact scroll offset on browser Back/Forward or in-app Back links
  useLayoutEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    // Update active route ref BEFORE any scrollTo so saved offsets never get clobbered
    activeRouteRef.current = { key: location.key, pathname: location.pathname };

    const wantsRestore =
      location.state?.restoreScroll === true && location.pathname === "/";
    const isPop = navigationType === "POP";
    const savedY = wantsRestore
      ? lastHomeScrollY
      : isPop
        ? scrollPositions.get(location.key)
        : undefined;

    if (typeof savedY === "number") {
      if (location.pathname === "/") {
        // Wait for Hero's pin-spacer + ScrollTrigger.refresh() before jumping so
        // both document height and Lenis's limit match the real homepage height.
        pendingHomeRestoreRef.current = savedY;
        return;
      }
      pendingHomeRestoreRef.current = null;
      const raf = requestAnimationFrame(() => restoreScrollTo(savedY));
      return () => cancelAnimationFrame(raf);
    }

    pendingHomeRestoreRef.current = null;

    const lenis = lenisRef.current;
    if (location.hash) {
      const el = document.querySelector(location.hash);
      if (el) {
        if (lenis) {
          lenis.resize();
          lenis.scrollTo(el, { immediate: true, force: true });
        } else {
          el.scrollIntoView({ behavior: "smooth" });
        }
      }
    } else if (lenis) {
      lenis.resize();
      lenis.scrollTo(0, { immediate: true, force: true });
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      document.body.scrollTo(0, 0);
    }
  }, [location.key, location.pathname, location.hash, location.state, navigationType, restoreScrollTo]);

  const handleScrollToTop = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route
          path="/"
          element={
            <HomePage
              onScrollToTop={handleScrollToTop}
              onLayoutReady={handleHomeLayoutReady}
              themeControllerRef={themeControllerRef}
            />
          }
        />
        <Route path="/projects/:slug" element={<ProjectPage />} />
        <Route path="/wwdc" element={<WWDCPage />} />
      </Routes>
    </Suspense>
  );
};

export default App;
