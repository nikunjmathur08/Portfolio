import { Link } from "react-router-dom";
import { projectSummaries as projects } from "../../data/home";
import Projects from "../ui/Projects";
import Heading from "../ui/Heading";

const CARD_LAYOUTS = [
  "col-span-1 md:col-span-12",
  "col-span-1 md:col-span-12",
  "col-span-1 pt-0 md:col-span-7 md:pt-16",
  "col-span-1 pt-0 md:col-span-5 md:pt-80",
  "col-span-1 h-fit pt-0 md:col-span-7 md:pt-20",
  "col-span-1 h-fit md:col-span-5",
];

export default function Works({ forwardedRef }) {
  return (
    <section
      ref={forwardedRef}
      id="works"
      className="nav-change overflow-hidden my-[10%]"
      aria-label="projects"
    >
      <Heading title="Projects" />
      <div className="mt-10 grid grid-cols-1 gap-16 gap-y-10 md:grid-cols-12">
        {projects.slice(0, 6).map((project, idx) => (
          <div key={project.slug} className={CARD_LAYOUTS[idx]}>
            <Link
              to={`/projects/${project.slug}`}
              aria-label={`View project: ${project.name}`}
            >
              <Projects
                img={project.image}
                width={project.width}
                height={project.height}
                alt={project.name}
                name={project.name}
                type={project.type}
                year={project.year}
                tools={project.tools.join(" • ")}
              />
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}
