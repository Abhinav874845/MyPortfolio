import { motion } from "framer-motion";
import { ArrowUpRight, Bot, Code2, Database, ExternalLink } from "lucide-react";

export default function ProjectCard({ project, index, onViewDetails }) {
  const Icon = project.category.includes("AI") ? Bot : project.category === "DATABASE" ? Database : Code2;

  return <motion.article
    className="project-card"
    initial={{ opacity: 0, y: 40 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.6, delay: index * 0.15 }}
    whileHover={{ y: -8 }}
  >
    <div className="project-preview">
      <div className="project-preview-top">
        <span>PROJECT / {project.number}</span>
        <span className="project-status">{project.status}</span>
      </div>
      {project.image
        ? <img className="project-preview-image" src={project.image} alt={`${project.title} preview`} loading="lazy" />
        : <div className="project-preview-icon"><Icon size={55} strokeWidth={1.3} /></div>}
      <span className="project-preview-title">{project.title}</span>
      <div className="project-preview-decoration"><span /><span /><span /></div>
    </div>

    <div className="project-details">
      <span className="project-category">{project.category}</span>
      <div className="project-title-row"><h3>{project.title}</h3><ArrowUpRight size={21} /></div>
      <p className="project-description">{project.description}</p>
      <div className="project-tech">{project.technologies.map((technology) => <span key={technology}>{technology}</span>)}</div>
      <div className="project-links">
        {project.github
          ? <a href={project.github} target="_blank" rel="noopener noreferrer"><Code2 size={17} /> GitHub</a>
          : <span className="project-link-disabled"><Code2 size={20} /> GitHub</span>}
        {project.demo
          ? <a href={project.demo} target="_blank" rel="noopener noreferrer">Live Demo <ExternalLink size={16} /></a>
          : <span className="project-link-disabled">Live Demo <ExternalLink size={16} /></span>}
      </div>
      <button className="project-details-button" type="button" onClick={() => onViewDetails(project)}>View Details <ArrowUpRight size={16} /></button>
    </div>
  </motion.article>;
}
