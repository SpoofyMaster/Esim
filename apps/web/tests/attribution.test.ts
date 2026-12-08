// T9: where a visit came from.
import { describe, expect, it } from "vitest";
import { touchFrom } from "../lib/attribution";

describe("first touch (T9)", () => {
  it("keeps utm parameters", () => {
    expect(touchFrom("https://bleusim.com/esim/turkey/?utm_source=test&utm_medium=email&utm_campaign=x", "")).toMatchObject({ source: "test", medium: "email", campaign: "x", landing: "/esim/turkey/" });
  });
  it("names AI assistants", () => {
    expect(touchFrom("https://bleusim.com/", "https://chatgpt.com/")).toMatchObject({ source: "chatgpt.com", medium: "ai-assistant" });
    expect(touchFrom("https://bleusim.com/", "https://www.perplexity.ai/search")).toMatchObject({ source: "perplexity.ai", medium: "ai-assistant" });
  });
  it("tells search engines from other sites, ignores direct and internal visits", () => {
    expect(touchFrom("https://bleusim.com/", "https://www.google.co.uk/")).toMatchObject({ medium: "organic" });
    expect(touchFrom("https://bleusim.com/", "https://example.org/post")).toMatchObject({ source: "example.org", medium: "referral" });
    expect(touchFrom("https://bleusim.com/", "")).toBeNull();
    expect(touchFrom("https://bleusim.com/esim/", "https://bleusim.com/")).toBeNull();
  });
});
