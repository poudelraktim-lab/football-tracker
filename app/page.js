import { NextResponse } from "next/server";

const PATHS = {
  "Premier League": "/football/premier-league/",
  "La Liga": "/football/la-liga/",
  "Bundesliga": "/football/bundesliga/",
  "Serie A": "/football/serie-a/",
  "Ligue 1": "/football/ligue-1/",
  "UEFA Champions League": "/football/champions-league/",
  "UEFA Europa League": "/football/europa-league/",
};

export async function POST(req) {
  const { league } = await req.json();
  const logs = [];
  const matches = [];
  const news = [];

  try {
    const fsHost = ["www", "flashscore", "mobi"].join(".");
    const res = await fetch("https://" + fsHost + "/", { headers: { "User-Agent": "Mozilla/5.0" }, cache: "no-store" });
    const html = await res.text();
    const lines = html.replace(/<[^>]+>/g, "\n").split("\n").map((s) => s.trim()).filter(Boolean);
    for (let i = 0; i < lines.length; i++) {
      if (/^\d{2}:\d{2}$/.test(lines[i]) && (lines[i + 1] || "").includes(" - ")) {
        matches.push({ time: lines[i], fixture: lines[i + 1], score: /^\d+-\d+$/.test(lines[i + 2] || "") ? lines[i + 2] : "Scheduled" });
      }
    }
    logs.push({ source: "Flashscore", status: res.ok ? "OK" : "FAILED", reason: res.ok ? fsHost : "HTTP " + res.status });
  } catch (e) {
    logs.push({ source: "Flashscore", status: "FAILED", reason: e.message });
  }

  try {
    const smHost = ["www", "sportsmole", "co", "uk"].join(".");
    const path = PATHS[league] || "/football/premier-league/";
    const res = await fetch("https://" + smHost + path, { headers: { "User-Agent": "Mozilla/5.0" }, cache: "no-store" });
    const html = await res.text();
    const items = [...html.matchAll(/<h[23][^>]*>(.*?)<\/h[23]>/gi)].map((m) => m[1].replace(/<[^>]+>/g, "").trim()).filter((t) => t.length > 20 && t.length < 130).slice(0, 15);
    for (const title of items) news.push({ title });
    logs.push({ source: "Sports Mole", status: res.ok ? "OK" : "FAILED", reason: res.ok ? smHost : "HTTP " + res.status });
  } catch (e) {
    logs.push({ source: "Sports Mole", status: "FAILED", reason: e.message });
  }

  return NextResponse.json({ source_logs: logs, matches: matches.slice(0, 40), news });
}
