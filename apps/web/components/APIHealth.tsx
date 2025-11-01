"use client";
import { useEffect, useState } from "react";
import { getHealth } from "../lib/api";

export default function APIHealth() {
  const [ok, setOk] = useState<boolean | null>(null);
  useEffect(() => { getHealth().then((d) => setOk(!!d.ok)).catch(() => setOk(false)); }, []);
  return (
    <div className="card w-fit">
      <div className="badge">
        <div className={`h-2 w-2 rounded-full ${ok ? "bg-green-400" : ok === null ? "bg-yellow-400" : "bg-red-400"}`} />
        API {ok === null ? "checking…" : ok ? "healthy" : "down"}
      </div>
    </div>
  );
}
