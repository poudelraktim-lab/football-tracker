import { NextResponse } from "next/server";

const SPORTSMOLE_PATHS = {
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

  // 1. Fetch Flashscore Mobile Live Scores & Today's Schedule
  try {
    const fsHost = ["www", "flashscore", "mobi"].join(".");
    const fsRes = await fetch("https://" + fsHost + "/", {
      headers: { "User-Agent": "Mozilla/5.0" },
      cache: "no-store",
    });
    if (!fsRes.ok) throw new Error("HTTP " + fsRes.status);
    const html = await fsRes.text();
    const lines = html.replace(/<[^>]+>/g, "\n").split("\n").map((s) => s.trim()).filter(Boolean);

    for (let i = 0; i < lines.length; i++) {
      if (/^\d{2}:\d{2}$/.test(lines[i]) || /^\d+'$/.test(lines[i])) {
        const timeOrMin = lines[i];
        const fixture = lines[i + 1] || "";
        const score = /^\d+-\d+$/.test(lines[i + 2] || "") ? lines[i + 2] : "Scheduled";
        if (fixture.includes(" - ")) {
          matches.push({ time: timeOrMin, fixture, score, source: "Flashscore" });
        }
      }
    }
    logs.push({ source: "Flashscore", status: "OK", url: fsHost });
  } catch (e) {
    logs.push({ source: "Flashscore", status: "FAILED", reason: e.message });
  }

  // 2. Fetch Sports Mole Team News, Previews & Injury Updates
  try {
    const smHost = ["www", "sportsmole", "co", "uk"].join(".");
    const path = SPORTSMOLE_PATHS[league] || "/football/premier-league/";
    const smRes = await fetch("https://" + smHost + path, {
      headers: { "User-Agent": "Mozilla/5.0" },
      cache: "no-store",
    });
    if (!smRes.ok) throw new Error("HTTP " + smRes.status);
    const smHtml = await smRes.text();
    const titles = [...smHtml.matchAll(/<h[23][^>]*>(.*?)<\/h[23]>/gi)]
      .map((m) => m[1].replace(/<[^>]+>/g, "").trim())
      .filter((t) => t.length > 20 && t.length < 130)
      .slice(0, 15);

    for (const title of titles) {
      const isInjury = /injury|suspension|out|doubt|ban|fitness/i.test(title);
      news.push({ title, category: isInjury ? "Injury / Team News" : "Match Preview", source: "Sports Mole" });
    }
    logs.push({ source: "Sports Mole", status: "OK", url: smHost + path });
  } catch (e) {
    logs.push({ source: "Sports Mole", status: "FAILED", reason: e.message });
  }

  return NextResponse.json({
    id: Date.now(),
    league,
    completed_at: new Date().toISOString(),
    sources_ok: logs.filter((l) => l.status === "OK").length,
    sources_total: logs.length,
    source_logs: logs,
    matches: matches.slice(0, 40),
    news,
  });
}
