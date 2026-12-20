import { Award, ExternalLink, Star, Trophy } from "lucide-react";
import { hackerrank } from "../data/hackerrank";
import { profile } from "../data/profile";
import "./ProfessionalSections.css";

const skillNames = ["Java", "Python", "SQL"];

export default function HackerRank() {
  const hasPublicData = hackerrank.badges.length || hackerrank.certificates.length || hackerrank.achievements.length || Object.keys(hackerrank.stars).length;

  return <section className="professional-section hackerrank-section" id="hackerrank">
    <div className="leetcode-heading-row"><div><p className="section-kicker">SKILLS & BADGES</p><h2>HackerRank <span>Achievements.</span></h2></div>{profile.hackerrank && <a className="profile-visit" href={profile.hackerrank} target="_blank" rel="noopener noreferrer">Open profile <ExternalLink size={15} /></a>}</div>
    {hasPublicData ? <div className="hackerrank-content">
      {Object.keys(hackerrank.stars).length > 0 && <div className="hackerrank-stars">{skillNames.filter((skill) => hackerrank.stars[skill] !== undefined).map((skill) => <div className="hackerrank-star-card" key={skill}><span>{skill}</span><div aria-label={`${hackerrank.stars[skill]} out of 5 stars`}>{Array.from({ length: 5 }, (_, index) => <Star key={index} size={16} fill={index < hackerrank.stars[skill] ? "currentColor" : "none"} />)}</div></div>)}</div>}
      {hackerrank.badges.length > 0 && <div className="hackerrank-items">{hackerrank.badges.map((badge) => <article className="hackerrank-item" key={badge.name}><Award /><div><h3>{badge.name}</h3><p>{badge.category || "Badge"}{badge.stars ? ` · ${badge.stars} stars` : ""}</p></div></article>)}</div>}
      {hackerrank.certificates.length > 0 && <div className="hackerrank-items">{hackerrank.certificates.map((certificate) => <article className="hackerrank-item" key={certificate.name}><Trophy /><div><h3>{certificate.name}</h3><p>{certificate.date || "Date not provided"}</p>{certificate.url && <a className="text-link" href={certificate.url} target="_blank" rel="noopener noreferrer">View certificate <ExternalLink size={14} /></a>}</div></article>)}</div>}
      {hackerrank.achievements.map((achievement) => <article className="hackerrank-item" key={achievement.title}><Trophy /><div><h3>{achievement.title}</h3><p>{achievement.description}</p></div></article>)}
    </div> : <div className="empty-achievements"><Award /><div><h3>No verified HackerRank achievements added yet</h3><p>Java, Python, and SQL badges, star ratings, certificates, and achievements will appear here when verified details are added to <code>src/data/hackerrank.js</code>. No badges or ratings have been assumed.</p>{!profile.hackerrank && <p className="placeholder-note">Add a public HackerRank profile URL to src/data/profile.js when available.</p>}</div></div>}
  </section>;
}
