"use client";
import React, { useState } from "react";

const h = React.createElement;
const LEAGUES = ["Premier League", "La Liga", "Bundesliga", "Serie A", "Ligue 1", "UEFA Champions League", "UEFA Europa League"];

export default function App() {
  const [league, setLeague] = useState("Premier League");
  const [tab, setTab] = useState("matches");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const runNow = async () => {
    setLoading(true);
    const res = await fetch("/api/scrape", { method: "POST", body: JSON.stringify({ league }) });
    setData(await res.json());
    setLoading(false);
  };

  return h("div", { className: "min-h-screen flex flex-col md:flex-row" },
    h("aside", { className: "w-full md:w-72 bg-slate-900 text-white p-5 flex flex-col gap-4 shrink-0" },
      h("h1", { className: "text-xl font-extrabold" }, "FOOTBALL TRACKER"),
      h("button", { onClick: runNow, className: "bg-rose-600 py-2.5 rounded-lg font-bold text-sm" }, loading ? "LOADING..." : "RUN NOW"),
      h("select", { value: league, onChange: (e) => setLeague(e.target.value), className: "bg-slate-800 p-2 rounded text-xs" },
        LEAGUES.map((l) => h("option", { key: l, value: l }, l))
      )
    ),
    h("main", { className: "flex-1 p-6" },
      h("div", { className: "flex gap-2 mb-4" },
        ["matches", "news", "status"].map((t) =>
          h("button", { key: t, onClick: () => setTab(t), className: "px-3 py-1.5 rounded text-xs font-bold uppercase " + (tab === t ? "bg-slate-900 text-white" : "bg-white border") }, t)
        )
      ),
      tab === "status" ? h("div", { className: "bg-white p-4 rounded border" },
        (data?.source_logs || []).map((l, i) => h("p", { key: i, className: "py-1 text-sm" }, l.source + ": " + l.status + " " + (l.reason || "")))
      ) : tab === "news" ? h("div", { className: "bg-white p-4 rounded border divide-y" },
        (data?.news || []).map((n, i) => h("p", { key: i, className: "py-2 text-sm" }, n.title))
      ) : h("div", { className: "bg-white p-4 rounded border divide-y" },
        (data?.matches || []).map((m, i) => h("p", { key: i, className: "py-2 text-sm flex justify-between" }, h("span", null, m.time + " — " + m.fixture), h("strong", null, m.score)))
      )
    )
  );
}
