import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ExternalLink, RefreshCw, Trophy } from "lucide-react";
import {
  leetcodeApiUrl,
  leetcodeCacheDuration,
  leetcodeCacheKey,
  leetcodeFallbackStats,
} from "../data/leetcode";
import { profile } from "../data/profile";
import "./ProfessionalSections.css";

const difficultyColors = { Easy: "#4ade80", Medium: "#fbbf24", Hard: "#f87171" };
const circumference = 2 * Math.PI * 44;

function getInitialData() {
  try {
    const cached = JSON.parse(localStorage.getItem(leetcodeCacheKey) || "null");
    const values = [cached?.stats?.total, cached?.stats?.easy, cached?.stats?.medium, cached?.stats?.hard];
    const acceptanceRate = cached?.stats?.acceptanceRate;
    const validAcceptanceRate = acceptanceRate === null || acceptanceRate === undefined || (Number.isFinite(acceptanceRate) && acceptanceRate >= 0 && acceptanceRate <= 100);
    if (values.every((value) => Number.isFinite(value) && value >= 0) && validAcceptanceRate && Number.isFinite(Date.parse(cached.savedAt))) {
      return { stats: cached.stats, source: "cache", updatedAt: cached.savedAt, error: "" };
    }
  } catch {
    return { stats: leetcodeFallbackStats, source: leetcodeFallbackStats ? "fallback" : "", updatedAt: "", error: "Saved LeetCode statistics could not be read; requesting fresh data." };
  }
  return { stats: leetcodeFallbackStats, source: leetcodeFallbackStats ? "fallback" : "", updatedAt: "", error: "" };
}

function AnimatedNumber({ value }) {
  const counter = useMotionValue(0);
  const spring = useSpring(counter, { duration: 900, bounce: 0 });
  const rounded = useTransform(spring, (current) => Math.round(current).toLocaleString());
  useEffect(() => counter.set(value), [counter, value]);
  return <motion.strong>{rounded}</motion.strong>;
}

function normalizeStats(data) {
  const { solvedProblem: total, easySolved: easy, mediumSolved: medium, hardSolved: hard } = data;
  if (![total, easy, medium, hard].every((value) => typeof value === "number" && Number.isFinite(value) && value >= 0)) {
    throw new Error("The statistics provider returned an invalid response.");
  }

  const acceptedSubmissions = data.acSubmissionNum?.find((item) => item.difficulty === "All")?.submissions;
  const totalSubmissions = data.totalSubmissionNum?.find((item) => item.difficulty === "All")?.submissions;
  const acceptanceRate = Number.isFinite(acceptedSubmissions) && Number.isFinite(totalSubmissions) && totalSubmissions > 0
    ? (acceptedSubmissions / totalSubmissions) * 100
    : null;

  return { total, easy, medium, hard, acceptanceRate };
}

function DifficultyRing({ label, count, total, color, index }) {
  const progress = total ? count / total : 0;
  const offset = circumference * (1 - progress);
  return <div className="difficulty-ring">
    <svg viewBox="0 0 100 100" role="progressbar" aria-label={`${label}: ${count} solved, ${Math.round(progress * 100)} percent of solved problems`} aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(progress * 100)}>
      <circle className="ring-track" cx="50" cy="50" r="44" />
      <motion.circle className="ring-progress" cx="50" cy="50" r="44" stroke={color} strokeDasharray={circumference} initial={{ strokeDashoffset: circumference }} whileInView={{ strokeDashoffset: offset }} viewport={{ once: true }} transition={{ duration: 1, delay: index * 0.15 }} />
      <text x="50" y="52" textAnchor="middle" className="ring-count">{count}</text>
      <text x="50" y="66" textAnchor="middle" className="ring-percent">{Math.round(progress * 100)}%</text>
    </svg>
    <span>{label}</span>
  </div>;
}

export default function LeetCodeDashboard() {
  const [data, setData] = useState(getInitialData);
  const initialData = useRef(data);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(data.error);
  const { stats, source, updatedAt } = data;

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(leetcodeApiUrl, { signal: controller.signal, headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error(`LeetCode data provider returned ${response.status}.`);
      const freshStats = normalizeStats(await response.json());
      const savedAt = new Date().toISOString();
      setData({ stats: freshStats, source: "live", updatedAt: savedAt, error: "" });
      try {
        localStorage.setItem(leetcodeCacheKey, JSON.stringify({ stats: freshStats, savedAt }));
      } catch {
        setError("Live statistics loaded, but this browser did not allow caching.");
      }
    } catch (requestError) {
      setError(requestError.name === "AbortError" ? "The LeetCode statistics request timed out." : requestError.message || "Unable to load LeetCode statistics.");
      if (leetcodeFallbackStats) setData((current) => ({ ...current, stats: leetcodeFallbackStats, source: "fallback" }));
    } finally {
      window.clearTimeout(timeout);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const cachedData = initialData.current;
      const hasFreshCache = cachedData.source === "cache" && Date.now() - Date.parse(cachedData.updatedAt) < leetcodeCacheDuration;
      if (hasFreshCache) setLoading(false);
      else refresh();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [initialData, refresh]);

  const sourceLabel = source === "live" ? "Live data" : source === "cache" ? "Cached data" : source === "fallback" ? "Configured fallback" : "";

  return <section className="professional-section leetcode-section" id="leetcode-stats">
    <div className="leetcode-heading-row"><div><p className="section-kicker">PROBLEM SOLVING</p><h2>LeetCode <span>Dashboard.</span></h2></div><a className="profile-visit" href={profile.leetcode} target="_blank" rel="noopener noreferrer">Open profile <ExternalLink size={15} /></a></div>
    <div className="leetcode-dashboard">
      <div className="leetcode-summary">
        <div className="leetcode-total"><span>Total solved</span>{stats ? <span aria-live="polite"><AnimatedNumber value={stats.total} /></span> : <strong aria-live="polite">{loading ? "…" : "—"}</strong>}<small>{sourceLabel || "Public profile statistics"}</small></div>
        <button type="button" className="refresh-button" onClick={refresh} disabled={loading} aria-label="Refresh LeetCode statistics"><RefreshCw size={17} className={loading ? "refreshing" : ""} />{loading ? "Refreshing" : "Refresh"}</button>
      </div>
      {stats ? <div className="leetcode-stats-content">
        <div className="difficulty-rings">{[["Easy", stats.easy], ["Medium", stats.medium], ["Hard", stats.hard]].map(([label, count], index) => <DifficultyRing key={label} label={label} count={count} total={stats.total} color={difficultyColors[label]} index={index} />)}</div>
        <div className="leetcode-detail-stats"><div><span>Easy</span><strong>{stats.easy}</strong></div><div><span>Medium</span><strong>{stats.medium}</strong></div><div><span>Hard</span><strong>{stats.hard}</strong></div>{stats.acceptanceRate !== null && <div><span>Accepted / submissions</span><strong>{stats.acceptanceRate.toFixed(1)}%</strong></div>}</div>
      </div> : !loading && <div className="leetcode-unavailable"><Trophy /><p>Statistics are unavailable right now. The page will keep trying on refresh.</p></div>}
      {error && <p className="dashboard-message dashboard-error" role="status">{error}</p>}
      <p className="dashboard-footnote">Rings show each difficulty as a share of solved problems. {updatedAt && <>Last updated {new Date(updatedAt).toLocaleString()} · </>}Statistics from the public <a href="https://alfa-leetcode-api.onrender.com/" target="_blank" rel="noopener noreferrer">LeetCode Stats API</a>. Contest rating and submission activity are not provided by this endpoint.</p>
    </div>
  </section>;
}
