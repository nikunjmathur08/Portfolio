import { useEffect, useRef } from "react";
import profileImg from "/src/assets/images/profile2.avif";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { gsap } from "gsap";
import Heading from "../ui/Heading";

export default function About() {
  const profile = useRef(null);
  const aboutSection = useRef(null);
  const heading = useRef(null);
  const body = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: aboutSection.current,
        start: "top 20%",
        animation: gsap
          .timeline()
          .to(
            heading.current,
            { opacity: 1, y: 0, ease: "power4.out", duration: 1.25 },
            0
          )
          .to(
            body.current,
            { opacity: 1, y: 0, ease: "power4.out", duration: 1.25 },
            0.2
          ),
        toggleActions: "play none none none",
      });
    }, aboutSection);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={aboutSection} aria-label="about me">
      <Heading title="about me" />
      <div className="mt-10 flex flex-col items-start gap-8 md:flex-row lg:gap-10 ">
        <div className="top-28 overflow-hidden rounded-md md:sticky md:w-1/2">
          <img
            ref={profile}
            loading="lazy"
            decoding="async"
            className="aspect-square h-auto w-full rounded-2xl object-cover object-center md:aspect-auto"
            src={profileImg}
            width="1600"
            height="1200"
            alt="portrait image of Nikunj posing at an event"
          />
        </div>
        <div className="top-20 sm:sticky md:top-28 lg:top-32 md:w-1/2">
          <div className="w-full space-y-4 2xl:space-y-10">
            <h3
              ref={heading}
              className="translate-y-10 text-heading-3 2xl:text-7xl font-semibold leading-tight opacity-0"
            >
              A brief intro, who am I?
            </h3>
            <p ref={body} className=" translate-y-10 text-body-1 2xl:text-4xl opacity-0">
              I am a tech enthusiast since middle school and love to interact with technology!

              <br></br>
              <br></br>I build iOS apps, from on-device ML experiences to App Store-shipped products — with Swift and SwiftUI at the core. I care deeply about the intersection of clean engineering and intentional design: software that feels as good as it works.
              <br></br>
              <br></br>
              I bring a full-stack background from years of working across React, Node.js and the broader web ecosystem, which means I can prototype fast, own the product end-to-end, and collaborate well across the stack. But iOS is where I do my best work and where I&apos;m heading.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
