import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const HISTORY_FILE = path.join(__dirname, "growth_tips_history.json");

const STOP_WORDS = new Set([
  "the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for", "of", "with",
  "by", "from", "up", "about", "into", "over", "after", "is", "are", "was", "were",
  "be", "been", "being", "have", "has", "had", "do", "does", "did", "can", "could",
  "will", "would", "shall", "should", "may", "might", "must", "your", "you", "their",
  "our", "my", "this", "that", "these", "those", "each", "every", "all", "any", "some",
  "more", "most", "other", "such", "only", "own", "same", "so", "than", "too", "very",
  "just", "now", "also", "into", "through", "during", "before", "after", "above", "below"
]);

// In-memory tip history cache
let historyStore = {};

function loadHistory() {
  try {
    if (fs.existsSync(HISTORY_FILE)) {
      const raw = fs.readFileSync(HISTORY_FILE, "utf-8");
      historyStore = JSON.parse(raw);
    }
  } catch (e) {
    historyStore = {};
  }
}

function saveHistory() {
  try {
    fs.writeFileSync(HISTORY_FILE, JSON.stringify(historyStore, null, 2), "utf-8");
  } catch (e) {
    // Graceful silent fail on read-only environments
  }
}

loadHistory();

export function tokenizeTip(text) {
  if (!text) return new Set();
  const clean = String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
  return new Set(clean);
}

export function computeTokenSimilarity(setA, setB) {
  if (!setA.size || !setB.size) return 0;
  let matches = 0;
  for (const item of setA) {
    if (setB.has(item)) matches++;
  }
  const union = setA.size + setB.size - matches;
  return union > 0 ? matches / union : 0;
}

export function isTipSimilar(tipA, tipB) {
  if (!tipA || !tipB) return false;
  
  // Exact title match
  if (tipA.title && tipB.title && tipA.title.trim().toLowerCase() === tipB.title.trim().toLowerCase()) {
    return true;
  }

  const titleTokensA = tokenizeTip(tipA.title);
  const titleTokensB = tokenizeTip(tipB.title);
  const titleSim = computeTokenSimilarity(titleTokensA, titleTokensB);
  if (titleSim >= 0.50) return true;

  const bodyTokensA = tokenizeTip(tipA.tip);
  const bodyTokensB = tokenizeTip(tipB.tip);
  const bodySim = computeTokenSimilarity(bodyTokensA, bodyTokensB);
  if (bodySim >= 0.42) return true;

  // Combined title + body similarity
  const combinedA = new Set([...titleTokensA, ...bodyTokensA]);
  const combinedB = new Set([...titleTokensB, ...bodyTokensB]);
  return computeTokenSimilarity(combinedA, combinedB) >= 0.38;
}

export function deduplicateTipList(tips) {
  if (!Array.isArray(tips)) return [];
  const unique = [];

  for (const candidate of tips) {
    if (!candidate || !candidate.title || !candidate.tip) continue;
    const isDup = unique.some((existing) => isTipSimilar(candidate, existing));
    if (!isDup) {
      unique.push(candidate);
    }
  }

  return unique;
}

export function getHistoryForBusiness(biz, loc) {
  const key = `${(biz || "").trim().toLowerCase()}::${(loc || "").trim().toLowerCase()}`;
  return historyStore[key] || [];
}

export function recordHistoryForBusiness(biz, loc, tips) {
  if (!biz || !Array.isArray(tips) || tips.length === 0) return;
  const key = `${(biz || "").trim().toLowerCase()}::${(loc || "").trim().toLowerCase()}`;

  const current = historyStore[key] || [];
  const newItems = tips.map((t) => ({
    title: t.title,
    tip: t.tip,
    category: t.category,
    timestamp: Date.now()
  }));

  // Keep last 32 tips for rotation
  const combined = [...newItems, ...current].slice(0, 32);
  historyStore[key] = combined;
  saveHistory();
}
