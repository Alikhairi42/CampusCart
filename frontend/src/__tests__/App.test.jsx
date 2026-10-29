import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import "../i18n";
import App from "../App.jsx";

describe("App", () => {
  it("renders the marketplace header", () => {
    window.history.pushState({}, "", "/");
    render(<App />);
    expect(screen.getAllByText(/CampusCart/i).length).toBeGreaterThan(0);
  });
});
