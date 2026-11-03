import { describe, expect, it, vi } from "vitest";
vi.mock("@/lib/storefront.functions", () => ({ getStorefront: vi.fn() }));
import { linePriceCents, type StoreModel } from "@/lib/storefront";
import { parseReferencePrice, referenceOffer } from "@/lib/reference-price";

const model: StoreModel = { id: "oak", name: "Chêne", priceCents: 8900, referencePriceCents: 10000, currency: "EUR", visual: "oak", imageUrl: null };
describe("Reference prices", () => {
  it("keeps the selling amount unchanged when a reference is configured", () => {
    expect(linePriceCents(model)).toBe(8900);
    expect(referenceOffer(model)).toEqual({ referenceCents: 10000, percent: 11 });
  });
  it("adds the size surcharge to both prices without exaggerating the percentage", () => {
    const size = { id: "large", label: "40×30", width: 40, height: 30, unit: "cm", surchargeCents: 1000 };
    expect(linePriceCents(model, size)).toBe(9900);
    expect(referenceOffer(model, size)).toEqual({ referenceCents: 11000, percent: 10 });
  });
  it("does not show an offer without a higher reference price", () => {
    expect(referenceOffer({ priceCents: 8900 })).toBeNull();
    expect(referenceOffer({ priceCents: 8900, referencePriceCents: 8900 })).toBeNull();
    expect(referenceOffer({ priceCents: 8900, referencePriceCents: 8800 })).toBeNull();
  });
  it("removes the reference when the optional field is empty", () => {
    expect(parseReferencePrice(" ", 8900)).toBeNull();
  });
  it("parses euro cents exactly and rejects lower or malformed references", () => {
    expect(parseReferencePrice("100,50", 8900)).toBe(10050);
    expect(() => parseReferencePrice("89", 8900)).toThrow();
    expect(() => parseReferencePrice("88", 8900)).toThrow();
    expect(() => parseReferencePrice("10000.01", 8900)).toThrow();
    expect(() => parseReferencePrice("100.555", 8900)).toThrow();
  });
});