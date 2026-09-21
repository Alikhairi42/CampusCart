import { useEffect, useState } from "react";

export default function App() {
  const [health, setHealth] = useState(null);

  useEffect(() => {
    fetch("/api/health")
      .then((res) => res.json())
      .then(setHealth)
      .catch(() => setHealth({ status: "unreachable" }));
  }, []);

  return (
    <div style={{ fontFamily: "sans-serif", padding: "2rem" }}>
      <h1>Transcendence — pipeline check</h1>
      <p>Frontend is up. Backend health check:</p>
      <pre>{health ? JSON.stringify(health, null, 2) : "loading..."}</pre>
    </div>
  );
}