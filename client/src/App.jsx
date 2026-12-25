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
import { Routes, Route, useLocation } from "react-router-dom";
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
const HomePage = ({ onScrollToTop }) => {
  const sectionRefs = useRef([]);
  const themeControllerRef = useRef(null);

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

// Main App with routing
const App = () => {
  const location = useLocation();
  const lenisRef = useRef(null);

  // Sync Lenis to GSAP's ticker (single rAF loop + proper cleanup)
  useEffect(() => {
    const lenis = new Lenis();
    lenisRef.current = lenis;

    const update = (time) => {
      lenis.raf(time * 1000);
    };

    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(update);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Handle scroll to top or hash on route change
  useLayoutEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    if (location.hash) {
      const el = document.querySelector(location.hash);
      if (el) {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(el, { immediate: true });
        } else {
          el.scrollIntoView({ behavior: "smooth" });
        }
      }
    } else {
      window.scrollTo(0, 0);
      document.body.scrollTo(0, 0);

      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { immediate: true });
      }
    }
  }, [location.pathname, location.hash]);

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
        <Route path="/" element={<HomePage onScrollToTop={handleScrollToTop} />} />
        <Route path="/projects/:slug" element={<ProjectPage />} />
        <Route path="/wwdc" element={<WWDCPage />} />
      </Routes>
    </Suspense>
  );
};

export default App;
