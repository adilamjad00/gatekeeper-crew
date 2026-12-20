import { describe, expect, it } from "vitest";
import { MASK, maskSecrets } from "../../../src/util/mask.js";

const fakeGhp = "ghp_" + "a".repeat(36);
const fakePat = "github_pat_" + "B1".repeat(20);
const fakeSonar = "sqp_" + "0f".repeat(20);
const fakeOpenRouter = "sk-or-v1-" + "c".repeat(40);
const fakeAnthropic = "sk-ant-api03-" + "d".repeat(30);

describe("maskSecrets", () => {
  it("returns text unchanged when nothing matches", () => {
    expect(maskSecrets("heartbeat ok, queue=3")).toBe("heartbeat ok, queue=3");
  });

  it("masks configured secret values everywhere they appear", () => {
    const secret = "hunter2-very-secret";
    expect(maskSecrets(`a ${secret} b ${secret}`, [secret])).toBe(`a ${MASK} b ${MASK}`);
  });

  it("masks the longer secret whole when one secret contains another", () => {
    const short = "abcdef";
    const long = "abcdef-ghijkl";
    expect(maskSecrets(`x ${long} y`, [short, long])).toBe(`x ${MASK} y`);
  });

  it("ignores configured values that are too short to mask safely", () => {
    expect(maskSecrets("the cat sat", ["cat", ""])).toBe("the cat sat");
  });

  it.each([
    ["GitHub classic token", fakeGhp],
    ["GitHub fine-grained token", fakePat],
    ["SonarQube token", fakeSonar],
    ["OpenRouter key", fakeOpenRouter],
    ["Anthropic key", fakeAnthropic],
  ])("masks a %s by pattern", (_name, token) => {
    expect(maskSecrets(`Authorization: Bearer ${token} end`)).toBe(`Authorization: Bearer ${MASK} end`);
  });

  it("does not mask short look-alikes such as package names", () => {
    expect(maskSecrets("pip install sk-learn and ghp_x")).toBe("pip install sk-learn and ghp_x");
  });
});
