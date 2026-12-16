import { describe, expect, it } from "vitest";
import { kConverter } from "../kConverter";
import timeFormat from "../timeFormat";
import isoTimeFormat from "../isoTimeFormat";

describe("kConverter", () => {
  it("keeps numbers under 1000 as they are", () => {
    expect(kConverter(999)).toBe(999);
  });

  it("shortens thousands with one decimal", () => {
    expect(kConverter(1000)).toBe("1.0k");
    expect(kConverter(12345)).toBe("12.3k");
  });
});

describe("timeFormat", () => {
  it("formats a runtime in minutes as hours and minutes", () => {
    expect(timeFormat(148)).toBe("2h 28m");
    expect(timeFormat(59)).toBe("0h 59m");
  });
});

describe("isoTimeFormat", () => {
  it("returns a 12-hour clock time", () => {
    expect(isoTimeFormat("2026-01-01T13:05:00Z")).toMatch(/^\d{2}:\d{2}\s?(AM|PM)$/);
  });

  it("matches the browser's local time for the same moment", () => {
    const iso = "2026-06-15T08:30:00Z";
    const expected = new Date(iso).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    expect(isoTimeFormat(iso)).toBe(expected);
  });
});
