import { describe, it, expect } from "vitest";
import { validateUssdCode } from "../src/main/services/ussd";

describe("validateUssdCode", () => {
  it("accepts common USSD codes", () => {
    expect(validateUssdCode("*138#").ok).toBe(true);
    expect(validateUssdCode("*124#").ok).toBe(true);
    expect(validateUssdCode("*100*1#").ok).toBe(true);
  });

  it("rejects empty or invalid codes", () => {
    expect(validateUssdCode("").ok).toBe(false);
    expect(validateUssdCode("123").ok).toBe(false);
    expect(validateUssdCode("abc").ok).toBe(false);
    expect(validateUssdCode("*123;rm -rf").ok).toBe(false);
  });
});
