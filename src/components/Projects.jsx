
import { motion } from "framer-motion";
import { FolderGit2 } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { projects } from "../data/portfolio";
import ProjectCard from "./ProjectCard";

import "./Projects.css";

function Projects() {
  const [selectedProject, setSelectedProject] = useState(null);
  useEffect(() => {
    if (!selectedProject) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setSelectedProject(null);
    };
    document.addEventListener("keydown", closeOnEscape);
    document.body.classList.add("modal-open");
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.body.classList.remove("modal-open");
    };
  }, [selectedProject]);
  return (
    <section className="projects-section" id="projects">

      <div className="projects-glow"></div>

      {/* Section Heading */}
      <motion.div
        className="projects-heading"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7 }}
      >
        <span className="projects-label">
          <FolderGit2 size={15} />
          MY RECENT WORK
        </span>

        <h2>
          Featured <span>Projects.</span>
        </h2>

        <p>
          Some of my projects, experiments and practical
          learning experiences.
        </p>
      </motion.div>

      {/* Projects Grid */}
      <div className="projects-grid">

        {projects.map((project, index) => <ProjectCard key={project.number} project={project} index={index} onViewDetails={setSelectedProject} />)}

      </div>

      {/* Bottom Message */}
      <motion.div
        className="projects-footer"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        <p>
          More ideas. More experiments. More projects to build.
        </p>
        <span>Always building something new.</span>
      </motion.div>

      {selectedProject && createPortal(<div className="project-modal-backdrop" role="presentation" onClick={() => setSelectedProject(null)}>
        <motion.div className="project-modal" role="dialog" aria-modal="true" aria-labelledby="project-modal-title" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} onClick={(event) => event.stopPropagation()}>
          <button type="button" className="project-modal-close" onClick={() => setSelectedProject(null)} aria-label="Close project details">×</button>
          <span className="project-category">{selectedProject.category}</span>
          <h3 id="project-modal-title">{selectedProject.title}</h3>
          <p>{selectedProject.description}</p>
          <p><strong>Status:</strong> {selectedProject.status}</p>
          <div className="project-tech">{selectedProject.technologies.map((technology) => <span key={technology}>{technology}</span>)}</div>
        </motion.div>
      </div>, document.body)}

    </section>
  );
}

export default Projects;
