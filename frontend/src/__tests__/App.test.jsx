import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import App from "../App.jsx";

describe("App", () => {
  it("renders the pipeline check heading", () => {
    globalThis.fetch = vi.fn(() =>
      Promise.resolve({ json: () => Promise.resolve({ status: "ok" }) })
    );
    window.history.pushState({}, "", "/health");
    render(<App />);
    expect(screen.getByText(/Transcendence/i)).toBeTruthy();
  });
});
