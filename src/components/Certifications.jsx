import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Download, ExternalLink, FileBadge, ZoomIn, ZoomOut, X } from "lucide-react";
import { certifications } from "../data/certificates";
import "./ProfessionalSections.css";
import "./CertificateGallery.css";

const categories = ["All", "Hackathons", "Technical Certifications", "Programming", "Courses", "Achievements"];

function CertificatePreview({ certificate, onClose, onNavigate, hasMultiple }) {
  const [zoomState, setZoomState] = useState({ title: certificate.title, value: 1 });
  const zoom = zoomState.title === certificate.title ? zoomState.value : 1;
  const file = certificate.file || certificate.image;
  const isPdf = typeof file === "string" && file.toLowerCase().endsWith(".pdf");

  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key === "Escape") onClose();
      if (hasMultiple && event.key === "ArrowLeft") onNavigate(-1);
      if (hasMultiple && event.key === "ArrowRight") onNavigate(1);
    };
    document.addEventListener("keydown", closeOnEscape);
    document.body.classList.add("modal-open");
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.body.classList.remove("modal-open");
    };
  }, [hasMultiple, onClose, onNavigate]);

  return createPortal(<div className="certificate-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <motion.div className="certificate-modal" role="dialog" aria-modal="true" aria-labelledby="certificate-modal-title" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}>
      <header className="certificate-modal-header"><div><p className="card-eyebrow">{certificate.category}</p><h3 id="certificate-modal-title">{certificate.title}</h3><p className="certificate-meta">{certificate.issuer || "Issuing organization not provided"}{certificate.date && ` · ${certificate.date}`}</p></div><div className="certificate-modal-actions">{hasMultiple && <><button type="button" onClick={() => onNavigate(-1)} aria-label="Previous certificate"><ChevronLeft size={20} /></button><button type="button" onClick={() => onNavigate(1)} aria-label="Next certificate"><ChevronRight size={20} /></button></>}{file && <><button type="button" onClick={() => setZoomState({ title: certificate.title, value: Math.max(0.75, zoom - 0.25) })} aria-label="Zoom out"><ZoomOut size={18} /></button><button type="button" onClick={() => setZoomState({ title: certificate.title, value: Math.min(2, zoom + 0.25) })} aria-label="Zoom in"><ZoomIn size={18} /></button><a href={file} download aria-label="Download certificate"><Download size={18} /></a></>}<button type="button" onClick={onClose} aria-label="Close preview"><X size={20} /></button></div></header>
      <div className="certificate-modal-content">{file ? isPdf ? <iframe title={`${certificate.title} PDF certificate`} src={file} style={{ transform: `scale(${zoom})` }} /> : <img src={file} alt={`${certificate.title} certificate`} style={{ transform: `scale(${zoom})` }} /> : null}</div>
      {certificate.credentialUrl && <a className="text-link" href={certificate.credentialUrl} target="_blank" rel="noopener noreferrer">Verify credential <ExternalLink size={15} /></a>}
    </motion.div>
  </div>, document.body);
}

export default function Certifications() {
  const [category, setCategory] = useState("All");
  const [selectedIndex, setSelectedIndex] = useState(null);
  const visibleCertificates = certifications.filter((certificate) => category === "All" || certificate.category === category);
  const selectedCertificate = selectedIndex === null ? null : visibleCertificates[selectedIndex];
  const navigateCertificate = (direction) => {
    setSelectedIndex((index) => (index + direction + visibleCertificates.length) % visibleCertificates.length);
  };

  return <>
    <section className="professional-section" id="certifications">
      <p className="section-kicker">VERIFIED MILESTONES</p><h2>Certificates & <span>Achievements.</span></h2>
      <div className="certificate-filters" aria-label="Filter certificates by category">{categories.map((item) => <button type="button" key={item} className={category === item ? "selected" : ""} aria-pressed={category === item} onClick={() => { setCategory(item); setSelectedIndex(null); }}>{item}</button>)}</div>
      {visibleCertificates.length ? <div className="certification-grid">{visibleCertificates.map((certificate, index) => {
        const file = certificate.file || certificate.image;
        const isPdf = typeof file === "string" && file.toLowerCase().endsWith(".pdf");
        return <motion.article className="certification-card certificate-card" key={certificate.title} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} whileHover={{ y: -6 }} viewport={{ once: true }} transition={{ delay: index * 0.08 }}>
          <div className="certificate-art">{file && !isPdf && <img src={file} alt={`${certificate.title} certificate`} loading="lazy" />}{isPdf && <span className="certificate-file-type">PDF</span>}</div>
          <div className="certificate-content"><p className="card-eyebrow">{certificate.category}</p><h3>{certificate.title}</h3><p>{certificate.issuer || "Issuing organization not provided"}</p><p>{certificate.date || "Issue date not provided"}</p><button type="button" className="certificate-view-button" onClick={() => setSelectedIndex(index)}>View Certificate <ExternalLink size={15} /></button></div>
        </motion.article>;
      })}</div> : <div className="empty-achievements"><FileBadge /><div><h3>No {category.toLowerCase()} added yet</h3><p>Only verified certificates and achievements are shown here.</p></div></div>}
    </section>
    <AnimatePresence>{selectedCertificate && <CertificatePreview certificate={selectedCertificate} onClose={() => setSelectedIndex(null)} onNavigate={navigateCertificate} hasMultiple={visibleCertificates.length > 1} />}</AnimatePresence>
  </>;
}
