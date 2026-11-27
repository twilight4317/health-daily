import { describe, expect, it } from "vitest";
import {
  createEmptyAppData,
  exportAppData,
  validateAppData
} from "./storage";

describe("app data validation", () => {
  it("accepts a valid exported backup and preserves unknown modules", () => {
    const data = createEmptyAppData();
    data.modules.futureModule = { enabled: true };
    const parsed = JSON.parse(exportAppData(data));
    const result = validateAppData(parsed);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.modules.futureModule).toEqual({ enabled: true });
    }
  });

  it("rejects unsupported schema versions", () => {
    const data = { ...createEmptyAppData(), schemaVersion: 99 };
    const result = validateAppData(data);
    expect(result.ok).toBe(false);
  });

  it("rejects incomplete imported data", () => {
    const result = validateAppData({ schemaVersion: 1, profile: {} });
    expect(result.ok).toBe(false);
  });
});
