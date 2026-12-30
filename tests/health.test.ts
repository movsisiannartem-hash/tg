import { expect, test, vi } from "vitest";
import { GET } from "../src/app/api/health/route";

const { connect, query } = vi.hoisted(() => ({
  connect: vi.fn(),
  query: vi.fn(),
}));
vi.mock("../src/server/db", () => ({ database: connect }));

test.each(["configuration", "query"])(
  "health hides internal %s errors",
  async (failure) => {
    const internal = new Error("private driver diagnostics");
    if (failure === "configuration") {
      connect.mockImplementationOnce(() => {
        throw internal;
      });
    } else {
      connect.mockReturnValueOnce({ foundationProbe: { findFirst: query } });
      query.mockRejectedValueOnce(internal);
    }
    const response = await GET();
    expect(response.status).toBe(503);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.json()).toEqual({
      app: "ok",
      database: "unavailable",
    });
  },
);
