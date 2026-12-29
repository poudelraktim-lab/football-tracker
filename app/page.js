"use client";
import React, { useState } from "react";

const h = React.createElement;
const LEAGUES = ["Premier League", "La Liga", "Bundesliga", "Serie A", "Ligue 1", "UEFA Champions League", "UEFA Europa League"];

export default function App() {
  const [league, setLeague] = useState("Premier League");
  const [tab, setTab] = useState("Flashscore Live & Today");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const runNow = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ league }),
      });
      setData(await res.json());
    } finally {
      setLoading(false);
    }
  };

  return h("div", { className: "min-h-screen flex flex-col md:flex-row" },
    h("aside", { className: "w-full md:w-72 bg-slate-900 text-white p-5 flex flex-col gap-4 shrink-0" },
      h("h1", { className: "text-xl font-extrabold" }, "FOOTBALL TRACKER"),
      h("button", { onClick: runNow, disabled: loading, className: "bg-rose-600 hover:bg-rose-700 py-2.5 rounded-lg font-bold text-sm" }, loading ? "SCRAPING..." : "RUN NOW"),
      h("label", { className: "text-xs text-slate-400" }, "Competition"),
      h("select", { value: league, onChange: (e) => setLeague(e.target.value), className: "bg-slate-800 border border-slate-700 rounded p-2 text-xs" },
        LEAGUES.map((l) => h("option", { key: l, value: l }, l))
      )
    ),
    h("main", { className: "flex-1 p-6" },
      h("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-4 mb-6" },
        h("div", { className: "bg-white p-4 rounded-xl border" }, h("p", { className: "text-xs text-slate-500 font-bold" }, "LAST RUN"), h("p", { className: "font-bold mt-1" }, data ? new Date(data.completed_at).toLocaleTimeString() : "Click RUN NOW")),
        h("div", { className: "bg-white p-4 rounded-xl border" }, h("p", { className: "text-xs text-slate-500 font-bold" }, "COMPETITION"), h("p", { className: "font-bold mt-1 text-emerald-700" }, league)),
        h("div", { className: "bg-white p-4 rounded-xl border" }, h("p", { className: "text-xs text-slate-500 font-bold" }, "SOURCES OK"), h("p", { className: "font-bold mt-1" }, data ? data.sources_ok + " / " + data.sources_total : "0 / 2"))
      ),
      h("div", { className: "flex gap-2 mb-4" },
        ["Flashscore Live & Today", "Sports Mole Team News", "Source Status"].map((t) =>
          h("button", { key: t, onClick: () => setTab(t), className: "px-3 py-1.5 rounded-lg text-xs font-semibold " + (tab === t ? "bg-slate-900 text-white" : "bg-white border") }, t)
        )
      ),
      tab === "Source Status" ? h("div", { className: "bg-white rounded-xl border p-4 space-y-2" },
        (data?.source_logs || []).map((l, i) => h("div", { key: i, className: "flex justify-between border-b py-2 text-sm" }, h("span", null, l.source + " (" + (l.reason || l.url) + ")"), h("span", { className: "font-bold" }, l.status)))
      ) : tab === "Sports Mole Team News" ? h("div", { className: "bg-white rounded-xl border divide-y" },
        (data?.news || []).length === 0 ? h("p", { className: "p-6 text-sm text-slate-500" }, "Click RUN NOW to fetch Sports Mole updates.") :
        data.news.map((n, i) => h("div", { key: i, className: "p-3 flex justify-between text-sm" }, h("span", null, n.title), h("span", { className: "text-xs font-semibold text-amber-700" }, n.category)))
      ) : h("div", { className: "bg-white rounded-xl border divide-y" },
        (data?.matches || []).length === 0 ? h("p", { className: "p-6 text-sm text-slate-500" }, "Click RUN NOW to fetch Flashscore matches.") :
        data.matches.map((m, i) => h("div", { key: i, className: "p-3 flex justify-between text-sm" }, h("span", { className: "font-mono text-xs text-slate-500" }, m.time), h("span", { className: "font-semibold" }, m.fixture), h("span", { className: "font-bold text-emerald-700" }, m.score)))
      )
    )
  );
}
