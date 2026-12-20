import { useState } from "react";
import { Mail, Code2, BriefcaseBusiness, Send, Phone, MessageCircle, Camera, Download, Braces, Trophy } from "lucide-react";
import { hasValue, profile } from "../data/profile";
import "./ProfessionalSections.css";

function ContactLink({ icon: Icon, label, detail, href, external = false }) {
  const configured = hasValue(href);
  return configured ? <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}><Icon /> <span><small>{label}</small>{detail}</span></a> : <div className="contact-link-disabled"><Icon /> <span><small>{label}</small>Add your {label.toLowerCase()} in profile.js</span></div>;
}

export default function Contact() {
  const [formState, setFormState] = useState({ status: "idle", message: "" });
  const whatsappUrl = hasValue(profile.whatsappNumber) ? `https://wa.me/${profile.whatsappNumber.replace(/\D/g, "")}` : "";
  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormState({ status: "sending", message: "" });
    const form = event.currentTarget;
    const formData = new FormData(form);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(formData.entries())),
      });
      const result = response.headers.get("content-type")?.includes("application/json")
        ? await response.json()
        : null;
      if (!response.ok) throw new Error(result?.error || "The contact service is unavailable. Please email me directly.");
      if (!result?.ok) throw new Error("The contact service returned an unexpected response. Please email me directly.");
      form.reset();
      setFormState({ status: "success", message: "Thanks for reaching out. Your message has been sent." });
    } catch (error) {
      setFormState({ status: "error", message: error.message || "Unable to send your message. Please email me directly." });
    }
  };
  return <section className="professional-section contact-section" id="contact">
    <p className="section-kicker">LET'S CONNECT</p><h2>Let's build something <span>useful.</span></h2>
    <div className="contact-grid"><div className="contact-copy"><p>I’m open to internships, collaborative projects, and conversations about software development, data analytics, and AI.</p><div className="contact-links">
      <ContactLink icon={Mail} label="Email" detail={profile.email} href={hasValue(profile.email) ? `mailto:${profile.email}` : ""} />
      <ContactLink icon={Phone} label="Phone" detail={profile.phone} href={hasValue(profile.phone) ? `tel:${profile.phone.replace(/\s/g, "")}` : ""} />
      {hasValue(whatsappUrl) && <ContactLink icon={MessageCircle} label="WhatsApp" detail="Start a conversation" href={whatsappUrl} external />}
      <ContactLink icon={BriefcaseBusiness} label="LinkedIn" detail="Connect professionally" href={profile.linkedin} external />
      <ContactLink icon={Code2} label="GitHub" detail="View code and projects" href={profile.github} external />
      <ContactLink icon={Braces} label="LeetCode" detail="View problem-solving profile" href={profile.leetcode} external />
      {hasValue(profile.hackerrank) && <ContactLink icon={Trophy} label="HackerRank" detail="View skills and badges" href={profile.hackerrank} external />}
      {hasValue(profile.instagram) && <ContactLink icon={Camera} label="Instagram" detail="Follow my journey" href={profile.instagram} external />}
    </div><a href={profile.resume} className="secondary-button contact-resume" download>Download Resume <Download size={16} /></a></div>
    <form className="contact-form" onSubmit={handleSubmit}><label>Name<input name="name" autoComplete="name" placeholder="Your name" minLength="2" maxLength="100" required /></label><label>Email<input type="email" name="email" autoComplete="email" placeholder="you@example.com" maxLength="254" required /></label><label>Subject<input name="subject" placeholder="How can I help?" minLength="3" maxLength="150" required /></label><label>Message<textarea name="message" rows="4" placeholder="Write your message here" minLength="10" maxLength="5000" required /></label><button type="submit" className="primary-button" aria-describedby="form-note" disabled={formState.status === "sending"}>{formState.status === "sending" ? "Sending…" : "Send message"} <Send size={16} /></button><p id="form-note" className={`form-note form-${formState.status}`} role={formState.status === "error" ? "alert" : "status"}>{formState.message || "Send messages through the configured contact service. Required fields are validated before submission."}</p></form></div>
  </section>;
}
