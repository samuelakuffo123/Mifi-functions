import { describe, it, expect } from "vitest";
import { redact } from "../src/main/services/logging";

describe("redact", () => {
  it("redacts common secret patterns", () => {
    const input = "password=hunter2 token=abc123 Authorization: Bearer SECRET";
    const out = redact(input);
    expect(out).not.toContain("hunter2");
    expect(out).not.toContain("abc123");
    expect(out).not.toContain("Bearer SECRET");
    expect(out).toContain("[REDACTED]");
  });
});
