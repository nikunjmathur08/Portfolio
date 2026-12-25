import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function NavBar({ sectionRefs, color, themeControllerRef }) {
  const navBar = useRef(null);
  const logo = useRef(null);
  const cta = useRef(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();

  // Close menu on route change
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location]);

  // Prevent body scroll when menu is open without overriding index.css overflow-x: hidden
  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to(navBar.current, {
        y: 0,
        duration: 1.0,
        delay: 0.2,
        ease: "power3.out",
      });
    });
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    let heroDark = false;
    let roleTrigger = null;
    let workTrigger = null;
    let currentlyDark = false;

    const applyTheme = (dark) => {
      if (dark === currentlyDark) return;
      currentlyDark = dark;

      const root = document.getElementById("page-theme-root");
      const dur = 0.55;
      const ease = "power2.inOut";

      if (root) {
        gsap.to(root, {
          backgroundColor: dark ? "#0E0E0C" : "#FAFAF9",
          duration: dur,
          ease,
          overwrite: "auto",
        });
      }
      if (logo.current) {
        gsap.to(logo.current, {
          fill: dark ? "#DDDDD5" : color || "#0E0E0C",
          duration: dur,
          ease,
          overwrite: "auto",
        });
      }
      if (navBar.current) {
        gsap.to(navBar.current, {
          color: dark ? "#DDDDD5" : "#0E0E0C",
          duration: dur,
          ease,
          overwrite: "auto",
        });
      }
      if (cta.current) {
        gsap.to(cta.current, {
          backgroundColor: dark ? "#D1D1C7" : "#262626",
          color: dark ? "#0E0E0C" : "#E8E8E3",
          duration: dur,
          ease,
          overwrite: "auto",
        });
      }
    };

    // Derive theme directly from live ScrollTrigger state so jumps, resizes,
    // mobile rubber-banding, and fast flicks can never leave the navbar stuck.
    const syncTheme = () => {
      const roleDark = Boolean(roleTrigger?.isActive);
      const workDark = Boolean(workTrigger?.isActive);
      applyTheme(heroDark || roleDark || workDark);
    };

    if (themeControllerRef) {
      themeControllerRef.current = {
        setHeroDark: (dark) => {
          heroDark = dark;
          syncTheme();
        },
        syncTheme,
      };
    }

    const ctx = gsap.context(() => {
      const roleSection = sectionRefs[0];
      const awardsSection = sectionRefs[1];
      const projectsSection = sectionRefs[3];

      // refreshPriority: -1 guarantees Hero's pin-spacer (priority 10) is measured first
      if (roleSection) {
        roleTrigger = ScrollTrigger.create({
          id: "nav-role",
          trigger: roleSection,
          start: "top 92%",
          end: "bottom 25%",
          refreshPriority: -1,
          onToggle: syncTheme,
          onRefresh: syncTheme,
        });
      }

      if (awardsSection) {
        workTrigger = ScrollTrigger.create({
          id: "nav-work",
          trigger: awardsSection,
          start: "top 50%",
          endTrigger: projectsSection || awardsSection,
          end: "bottom 30%",
          refreshPriority: -1,
          onToggle: syncTheme,
          onRefresh: syncTheme,
        });
      }

      syncTheme();
    });

    return () => {
      ctx.revert();
      if (themeControllerRef) themeControllerRef.current = null;
    };
  }, [sectionRefs, color, themeControllerRef]);

  const handleLinkClick = () => {
    setIsMenuOpen(false);
  };

  return (
    <>
      <header
        ref={navBar}
        className="fixed top-0 z-50 flex w-full -translate-y-full items-center justify-between backdrop-blur-md px-5 py-3 text-accent-400"
      >
        {/* logo */}
        <Link to="/" aria-label="Logo" className="z-50">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="100"
            height="35"
            preserveAspectRatio="xMidYMid"
            viewBox="0 0 428 133"
          >
            <g
              ref={logo}
              transform="translate(0.000000,133.000000) scale(0.100000,-0.100000)"
              fill={color || "#0E0E0C"}
              stroke="none"
            >
              <path
                d="M2337 1260 c-110 -119 -270 -339 -401 -550 -57 -93 -245 -183 -320 -154 -26 10 -18 53 25 132 38 69 44 102 19 102 -35 0 -120 -148 -120 -207 0 -19 9 -43 23 -59 40 -46 127 -43 248 10 12 5 18 1 22 -13 8 -34 34 -25 110 39 l71 61 17 -33 c22 -43 49 -67 96 -84 82 -29 207 -11 332 46 35 17 65 30 67 30 2 0 4 -11 4 -25 0 -14 10 -35 21 -46 18 -18 29 -20 67 -15 51 7 146 56 221 116 28 22 53 40 56 40 3 0 5 -11 5 -25 0 -72 53 -125 123 -125 45 0 153 34 192 60 40 26 42 26 37 -14 -3 -24 1 -35 13 -40 22 -8 42 3 165 94 110 81 158 110 185 110 12 0 15 -13 15 -62 0 -99 50 -158 132 -158 31 0 27 -4 -51 -50 -238 -142 -340 -276 -286 -379 44 -86 184 -76 308 21 76 60 179 220 228 353 12 33 26 65 33 72 12 12 134 52 224 73 46 11 52 15 52 37 0 25 -1 26 -52 20 -29 -3 -88 -16 -130 -30 l-78 -25 0 82 c0 87 -15 126 -49 126 -22 0 -33 -21 -20 -41 5 -8 9 -31 9 -52 0 -31 -6 -44 -31 -65 -91 -78 -177 -103 -215 -61 -15 17 -19 34 -16 90 2 58 -1 72 -18 89 -11 11 -30 20 -42 20 -36 0 -121 -44 -203 -105 -82 -60 -83 -54 -11 39 25 33 46 63 46 67 0 3 -7 13 -16 20 -15 12 -23 7 -69 -44 -29 -31 -55 -57 -60 -57 -4 0 -39 -21 -77 -46 -82 -55 -154 -84 -207 -84 -56 0 -69 21 -73 110 -2 59 -6 75 -19 78 -9 2 -56 -29 -104 -67 -135 -107 -245 -159 -245 -116 0 26 46 109 94 167 49 60 58 88 28 88 -19 0 -70 -49 -117 -112 -15 -21 -31 -38 -36 -38 -4 0 -36 -17 -71 -37 -164 -96 -355 -113 -397 -34 -14 25 -5 31 41 31 51 0 157 36 186 63 15 14 22 30 20 46 -7 61 -115 51 -262 -23 -50 -25 -91 -45 -92 -43 -1 1 41 67 94 147 108 162 222 313 307 407 56 62 67 94 34 101 -10 2 -43 -26 -82 -68z m1534 -846 c-78 -163 -177 -277 -268 -308 -59 -20 -92 -20 -115 1 -55 50 19 160 182 270 59 40 233 133 239 128 2 -3 -15 -44 -38 -91z"
              ></path>
              <path
                d="M865 1206 c-156 -72 -396 -329 -610 -651 -121 -182 -248 -423 -243 -463 6 -56 32 -35 82 65 204 413 567 873 778 988 93 51 96 32 38 -273 -52 -277 -63 -378 -58 -521 3 -104 7 -124 32 -175 66 -135 173 -125 294 26 73 93 148 222 326 568 87 167 164 312 172 324 21 30 18 66 -5 66 -29 0 -48 -32 -208 -343 -180 -349 -250 -472 -320 -564 -88 -116 -146 -139 -190 -75 -64 95 -57 300 23 709 15 76 27 173 28 216 1 74 -1 80 -27 103 -35 30 -49 30 -112 0z"
              ></path>
              <path
                d="M3961 911 c-16 -29 -13 -61 5 -68 22 -8 46 24 42 57 -4 31 -33 38 -47 11z"
              ></path>
              <path
                d="M1692 860 c-17 -28 -15 -50 6 -50 25 0 56 35 49 55 -9 21 -40 19 -55 -5z"
              ></path>
            </g>
          </svg>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex space-x-7 font-grotesk text-body-3 items-center">
          <Link to="/#about" className="group relative min-h-[44px] flex items-center">
            <span>about</span>
            <span className="absolute bottom-0 left-0 h-[0.125em] w-full origin-left scale-x-0 rounded-full bg-secondary-600 transition-transform duration-300 ease-in-out group-hover:scale-x-100"></span>
          </Link>
          <Link to="/#services" className="group relative min-h-[44px] flex items-center">
            <span>services</span>
            <span className="absolute bottom-0 left-0 h-[0.125em] w-full origin-left scale-x-0 rounded-full bg-secondary-600 transition-transform duration-300 ease-in-out group-hover:scale-x-100"></span>
          </Link>
          <Link to="/#awards" className="group relative min-h-[44px] flex items-center">
            <span>awards</span>
            <span className="absolute bottom-0 left-0 h-[0.125em] w-full origin-left scale-x-0 rounded-full bg-secondary-600 transition-transform duration-300 ease-in-out group-hover:scale-x-100"></span>
          </Link>
          <Link to="/#experience" className="group relative min-h-[44px] flex items-center">
            <span>experience</span>
            <span className="absolute bottom-0 left-0 h-[0.125em] w-full origin-left scale-x-0 rounded-full bg-secondary-600 transition-transform duration-300 ease-in-out group-hover:scale-x-100"></span>
          </Link>
          <Link to="/#works" className="group relative min-h-[44px] flex items-center">
            <span>projects</span>
            <span className="absolute bottom-0 left-0 h-[0.125em] w-full origin-left scale-x-0 rounded-full bg-secondary-600 transition-transform duration-300 ease-in-out group-hover:scale-x-100"></span>
          </Link>
          <Link
            ref={cta}
            className="button group relative hover:bg-transparent min-h-[44px] flex items-center"
            to="/#contact"
          >
            <span className="relative w-fit">
              <span className="absolute top-4 h-[0.15em] w-full origin-left scale-x-0 bg-secondary-700 opacity-90 transition-transform duration-300 ease-out group-hover:scale-x-100"></span>
              <span>Let&apos;s Talk.</span>
            </span>
          </Link>
        </nav>

        {/* Mobile Hamburger Button */}
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="md:hidden z-50 w-11 h-11 flex flex-col items-center justify-center gap-1.5 rounded-lg"
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMenuOpen}
        >
          <span
            className={`block w-6 h-0.5 bg-current transition-all duration-300 ease-out ${
              isMenuOpen ? "rotate-45 translate-y-2" : ""
            }`}
          />
          <span
            className={`block w-6 h-0.5 bg-current transition-all duration-300 ease-out ${
              isMenuOpen ? "opacity-0 scale-0" : ""
            }`}
          />
          <span
            className={`block w-6 h-0.5 bg-current transition-all duration-300 ease-out ${
              isMenuOpen ? "-rotate-45 -translate-y-2" : ""
            }`}
          />
        </button>
      </header>

      {/* Mobile Menu Overlay */}
      <div
        className={`fixed inset-0 z-40 bg-accent-400/95 backdrop-blur-xl transition-all duration-500 ease-out md:hidden ${
          isMenuOpen ? "opacity-100 visible" : "opacity-0 invisible"
        }`}
      >
        <nav className="flex flex-col items-center justify-center h-full gap-8 font-grotesk">
          <Link
            to="/#about"
            onClick={handleLinkClick}
            className={`text-3xl text-secondary-300 hover:text-white transition-all duration-300 min-h-[44px] min-w-[44px] flex items-center justify-center ${
              isMenuOpen ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
            }`}
            style={{ transitionDelay: isMenuOpen ? "100ms" : "0ms" }}
          >
            about
          </Link>
          <Link
            to="/#services"
            onClick={handleLinkClick}
            className={`text-3xl text-secondary-300 hover:text-white transition-all duration-300 min-h-[44px] min-w-[44px] flex items-center justify-center ${
              isMenuOpen ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
            }`}
            style={{ transitionDelay: isMenuOpen ? "150ms" : "0ms" }}
          >
            services
          </Link>
          <Link
            to="/#awards"
            onClick={handleLinkClick}
            className={`text-3xl text-secondary-300 hover:text-white transition-all duration-300 min-h-[44px] min-w-[44px] flex items-center justify-center ${
              isMenuOpen ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
            }`}
            style={{ transitionDelay: isMenuOpen ? "175ms" : "0ms" }}
          >
            awards
          </Link>
          <Link
            to="/#experience"
            onClick={handleLinkClick}
            className={`text-3xl text-secondary-300 hover:text-white transition-all duration-300 min-h-[44px] min-w-[44px] flex items-center justify-center ${
              isMenuOpen ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
            }`}
            style={{ transitionDelay: isMenuOpen ? "200ms" : "0ms" }}
          >
            experience
          </Link>
          <Link
            to="/#works"
            onClick={handleLinkClick}
            className={`text-3xl text-secondary-300 hover:text-white transition-all duration-300 min-h-[44px] min-w-[44px] flex items-center justify-center ${
              isMenuOpen ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
            }`}
            style={{ transitionDelay: isMenuOpen ? "225ms" : "0ms" }}
          >
            projects
          </Link>
          <Link
            to="/#contact"
            onClick={handleLinkClick}
            className={`mt-4 px-8 py-4 bg-secondary-400 text-accent-400 rounded-full text-xl font-medium transition-all duration-300 min-h-[44px] flex items-center justify-center ${
              isMenuOpen ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
            }`}
            style={{ transitionDelay: isMenuOpen ? "275ms" : "0ms" }}
          >
            Let&apos;s Talk.
          </Link>
        </nav>
      </div>
    </>
  );
}
