import { useEffect, useState } from "react";
import { getStatus } from "../../api/client.js";

const POLL_MS = 10000;
const DOWN = { backend: "down", database: "down" };

function Row({ name, state }) {
  const up = state === "up";
  return (
    <li className="flex items-center justify-between rounded border p-3">
      <span className="capitalize">{name}</span>
      <span className="flex items-center gap-2">
        <span className={`h-3 w-3 rounded-full ${up ? "bg-green-500" : "bg-red-500"}`} />
        {up ? "Operational" : "Down"}
      </span>
    </li>
  );
}

export default function StatusPage() {
  const [services, setServices] = useState(null);
  const [updated, setUpdated] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      let result;
      try {
        const { data } = await getStatus();
        result = data?.services ?? DOWN; // nginx 502 etc. has no JSON → all down
      } catch {
        result = DOWN; // backend unreachable
      }
      if (!cancelled) {
        setServices(result);
        setUpdated(new Date());
      }
    }

    void load();
    const id = setInterval(load, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  if (!services) return <p className="p-6">Checking…</p>;

  const allUp = Object.values(services).every((s) => s === "up");

  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="mb-4 text-2xl font-bold">
        {allUp ? "All systems operational" : "Some services are down"}
      </h1>
      <ul className="space-y-2">
        {Object.entries(services).map(([name, state]) => (
          <Row key={name} name={name} state={state} />
        ))}
      </ul>
      <p className="mt-4 text-sm text-gray-500">
        Last checked: {updated.toLocaleTimeString()} (refreshes every 10 s)
      </p>
    </main>
  );
}