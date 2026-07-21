import { describe, expect, it } from "vitest";

describe("Supabase credentials", () => {
  it("has valid Supabase URL configured", () => {
    const url = process.env.SUPABASE_URL;
    expect(url).toBeTruthy();
    expect(url).toMatch(/^https:\/\/[a-z0-9]+\.supabase\.co$/);
  });

  it("has valid Supabase anon key configured", () => {
    const key = process.env.SUPABASE_ANON_KEY;
    expect(key).toBeTruthy();
    expect(key.length).toBeGreaterThan(100);
  });

  it("has valid Supabase service role key configured", () => {
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    expect(key).toBeTruthy();
    expect(key.length).toBeGreaterThan(100);
  });
});
