import Icon from "../ui/Icon";
import { useEffect, useState, useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { gsap } from "gsap";
import Heading from "../ui/Heading";

gsap.registerPlugin(ScrollTrigger);

// Isolated leaf component so 1s clock ticks never re-render the Contact tree,
// and paused when scrolled off-screen or when the browser tab is hidden.
function LiveClock() {
  const [time, setTime] = useState(() => new Date().toLocaleTimeString());
  const clockRef = useRef(null);

  useEffect(() => {
    const el = clockRef.current;
    if (!el) return;

    let timer = null;
    let isVisible = false;

    const start = () => {
      if (timer || document.hidden || !isVisible) return;
      setTime(new Date().toLocaleTimeString());
      timer = setInterval(() => {
        setTime(new Date().toLocaleTimeString());
      }, 1000);
    };

    const stop = () => {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) start();
        else stop();
      },
      { threshold: 0 }
    );

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    observer.observe(el);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stop();
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <span ref={clockRef}>{time}</span>;
}

export default function Contact() {
  const [buttonText, setButtonText] = useState("Send Message");

  const heading = useRef(null);
  const body = useRef(null);
  const contactSection = useRef(null);
  const apiURL = import.meta.env.VITE_APP_API_URL;

  useEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: contactSection.current,
        start: "180px bottom",
        animation: gsap
          .timeline()
          .to(heading.current, { opacity: 1, y: 0, ease: "power4.out", duration: 1.25 }, 0)
          .to(body.current, { opacity: 1, y: 0, ease: "power4.out", duration: 1.25 }, 0.2),
        toggleActions: "play none none none",
      });
    }, contactSection);

    return () => ctx.revert();
  }, []);

  const sendEmail = async (e) => {
    e.preventDefault();
    setButtonText("Sending...");

    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());
    const timeoutController = new AbortController();
    const timeout = setTimeout(() => timeoutController.abort(), 15000);

    try {
      if (!apiURL) {
        throw new Error("VITE_APP_API_URL is not configured");
      }

      const res = await fetch(`${apiURL}/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: timeoutController.signal,
        body: JSON.stringify(data),
      });
      clearTimeout(timeout);

      if (res.ok) {
        setButtonText("Message Sent! ^_^");
        e.target.reset();
      } else {
        const errorData = await res.json().catch(() => ({}));
        console.error("Server Error:", errorData);
        setButtonText(errorData.error || "Failed to send :(");
      }
    } catch (err) {
      clearTimeout(timeout);
      console.error("Network Error:", err);
      if (err.name === "AbortError") {
        setButtonText("Request timed out :(");
      } else {
        setButtonText("Network Error :(");
      }
    }

    setTimeout(() => {
      setButtonText("Send Message");
    }, 6000);
  };

  return (
    <section
      id="contact"
      className="my-[10%] overflow-hidden"
      aria-label="contact me"
    >
      
      
      <Heading title="Contact" />
      <div ref={contactSection} className="mt-10 flex flex-col gap-20 md:grid md:grid-cols-6 md:px-12">
        <div className="col-span-4">
          <h3 ref={heading} className="max-w-lg 2xl:max-w-3xl text-heading-3 2xl:text-7xl font-semibold leading-tight translate-y-10 opacity-0">
            Have an awesome idea? Let&apos;s bring it to life.
          </h3>
          <form
            name="contact"
            action="/contact"
            autoComplete="off"
            onSubmit={sendEmail}
            className="mt-10 font-grotesk"
            method="POST" 
          >
            <input type="hidden" name="form-name" value="contact"/>
            <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2">
              <div className="relative z-0">
                  <input
                    required
                    type="text"
                    id="name"
                    name="name"
                    className="peer block w-full appearance-none border-0 border-b border-accent-100 bg-transparent px-0 py-2.5 focus:outline-none focus:ring-0"
                    placeholder=" "
                  />
                <label
                  htmlFor="name"
                  className="absolute top-3 -z-10 origin-[0] -translate-y-6 scale-75 transform text-body-3 2xl:text-body-2 text-secondary-600 duration-300 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:left-0 peer-focus:-translate-y-6 peer-focus:scale-75"
                >
                  Lewis Hamilton {"("}your name{")"} 
                </label>
              </div>
              <div className="relative z-0">
                <input
                  required
                  type="text"
                  name="email"
                  id="email"
                  className="peer block w-full appearance-none border-0 border-b border-accent-100 bg-transparent px-0 py-2.5 focus:outline-none focus:ring-0"
                  placeholder=" "
                />
                <label
                  htmlFor="email"
                  className="absolute top-3 -z-10 origin-[0] -translate-y-6 scale-75 transform text-body-3 2xl:text-body-2 text-secondary-600 duration-300 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:left-0 peer-focus:-translate-y-6 peer-focus:scale-75"
                >
                  lh@44.com {"("}your email{")"} 
                </label>
              </div>
              <div className="relative z-0 sm:col-span-2">
                <textarea
                  required
                  id="message"
                  name="message"
                  rows="5"
                  className="peer block w-full appearance-none border-0 border-b border-accent-100 bg-transparent px-0 py-2.5 focus:outline-none focus:ring-0"
                  placeholder=" "
                ></textarea>
                <label
                  htmlFor="message"
                  className="absolute top-3 -z-10 origin-[0] -translate-y-6 scale-75 transform text-body-3 2xl:text-body-2 text-secondary-600 duration-300 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:left-0 peer-focus:-translate-y-6 peer-focus:scale-75"
                >
                  Through goes Hamilton!! {"("}your message{")"}
                </label>
              </div>
            </div>
            <button
              type="submit"
              className="button group mt-10 border duration-200 hover:border-accent-400 hover:bg-transparent"
            >
              <span className="relative">
                <span className="absolute top-4 h-1 w-full origin-left scale-x-0 bg-secondary-700 opacity-90 transition-transform duration-300 ease-in-out group-hover:scale-x-100"></span>
                <span className="group-hover:text-accent-400">
                  {buttonText}
                </span>
              </span>
            </button>
          </form>
        </div>
        <div className="col-span-2 grid grid-cols-1 gap-x-4 gap-y-8 text-accent-300 sm:grid-cols-2 sm:gap-y-0 md:grid-cols-1">
          <div className="space-y-3 ">
            <h4 className="text-body-1 2xl:text-4xl font-semibold">Contact Details</h4>
            <div className="flex flex-col space-y-3 text-body-2 2xl:text-3xl">
              <a
                href="mailto:nikunjmathur0810@gmail.com"
                className="group relative w-fit cursor-pointer"
                target="_blank"
                rel="noreferrer"
              >
                <span>nikunjmathur0810@gmail.com</span>
                <span className="absolute bottom-0 left-0 h-[0.12em] w-full origin-left scale-x-0 rounded-full bg-secondary-600 transition-transform duration-300 ease-in-out group-hover:scale-x-100"></span>
              </a>
              <a
                href="https://drive.google.com/file/d/10oU_LPu2yACsx3lZIBjTJyC44mN_N-O2/view?usp=sharing"
                className="group relative w-fit cursor-pointer"
                target="_blank"
                rel="noreferrer"
              >
                <span>Resume</span>
                <span className="absolute bottom-0 left-0 h-[0.12em] w-full origin-left scale-x-0 rounded-full bg-secondary-600 transition-transform duration-300 ease-in-out group-hover:scale-x-100"></span>
              </a>
             
            </div>
          </div>
          <div className="space-y-3 ">
            <h4 className="text-body-1 2xl:text-4xl font-semibold">My Digital Spaces</h4>
            <div className="space-y-3 text-body-2 2xl:text-3xl">
              <a
                href="https://github.com/nikunjmathur08"
                className="group flex items-center space-x-2"
                target="_blank"
                rel="noreferrer"
              >
                <Icon icon="pajamas:github" color="#666" />
                <div className="relative">
                  <span>Github</span>
                  <span className="absolute bottom-0 left-0 h-[0.10em] w-full origin-left scale-x-0 rounded-full bg-secondary-600 transition-transform duration-300 ease-in-out group-hover:scale-x-100"></span>
                </div>
              </a>
              <a
                href="https://www.linkedin.com/in/nikunjmathur08/"
                className="group group flex w-fit items-center space-x-2"
                target="_blank"
                rel="noreferrer"
              >
                <Icon icon="pajamas:linkedin" color="#666" />
                <div className="relative">
                  <span>LinkedIn</span>
                  <span className="absolute bottom-0 left-0 h-[0.12em] w-full origin-left scale-x-0 rounded-full bg-secondary-600 transition-transform duration-300 ease-in-out group-hover:scale-x-100"></span>
                </div>
              </a>
              <a
                href="https://x.com/nikunjmathur08"
                className="group group flex w-fit items-center space-x-2"
                target="_blank"
                rel="noreferrer"
              >
                <Icon icon="pajamas:twitter" color="#666" />
                <div className="relative">
                  <span>X</span>
                  <span className="absolute bottom-0 left-0 h-[0.12em] w-full origin-left scale-x-0 rounded-full bg-secondary-600 transition-transform duration-300 ease-in-out group-hover:scale-x-100"></span>
                </div>
              </a>
            </div>
          </div>
          <div className="space-y-3 ">
            <h4 className="text-body-1 font-semibold 2xl:text-4xl">Location</h4>
            <div className="space-y-2 text-body-2 2xl:text-3xl">
              <p>
                New Delhi, India <br />
                <LiveClock />
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
