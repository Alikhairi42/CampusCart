import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import StatusPage from "../pages/StatusPage.jsx";

vi.mock("../api/client.js", () => ({
  getStatus: vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    data: { services: { backend: "up", database: "up" } },
  }),
}));

describe("StatusPage", () => {
  it("shows all systems operational", async () => {
    render(<StatusPage />);
    expect(await screen.findByText("All systems operational")).toBeTruthy();
  });
});