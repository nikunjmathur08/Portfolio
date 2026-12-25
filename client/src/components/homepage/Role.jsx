export default function Role({ forwardedRef }) {
  return (
    <section
      ref={forwardedRef}
      id="about"
      className="nav-change relative z-30 flex flex-col items-center justify-center overflow-hidden pb-24 pt-12 motion-safe:-mt-[40svh] md:pb-[12%] md:pt-16 select-none scroll-mt-20"
      aria-label="tagline"
    >
      <div className="flex w-full items-center space-x-20">
        <h2 className="text-heading-1 font-medium text-secondary-400 leading-[1.25em] md:leading-[1.08em]">
          Crafting iOS experiences where thoughtful design meets Swift and occasionally the crash logs write the best documentation.
        </h2>
      </div>
    </section>
  );
}
