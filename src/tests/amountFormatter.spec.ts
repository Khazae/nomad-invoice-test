import { describe, it, expect } from "vitest";
import { formatAmount } from "../utils/amountFormatter";

describe("formatAmount", () => {
  it("formats amount correctly", () => {
    expect(formatAmount(145000, "KZT")).toBe("1450.00 KZT");
    expect(formatAmount(28990, "KZT")).toBe("289.90 KZT");
    expect(formatAmount(500000, "KZT")).toBe("5000.00 KZT");
  });

  it("handles zero amount", () => {
    expect(formatAmount(0, "KZT")).toBe("0.00 KZT");
  });
});
