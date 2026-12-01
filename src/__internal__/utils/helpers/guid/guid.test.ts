import guid from ".";

test("generates id with carbon prefix", () => {
  expect(guid()).toMatch(/^carbon-/);
});

test("should generate a unique guid each time it is called", () => {
  const guids = Array.from({ length: 3 }, () => guid());
  const uniqueGuids = new Set(guids);
  expect(uniqueGuids.size).toEqual(3);
});

test("encodes a React ID deterministically with selector-safe characters", () => {
  expect(guid(":root-R1:")).toBe(guid(":root-R1:"));
  expect(guid(":root-R1:")).toMatch(/^carbon-[a-f0-9-]+$/);
});

test("preserves distinctions between prefixes, punctuation and UTF-16 code units", () => {
  const seeds = [
    "",
    "ab",
    "a-b",
    ":ab:",
    "root-a:R1:",
    "root-b:R1:",
    "😀",
    "😁",
  ];
  expect(new Set(seeds.map((seed) => guid(seed))).size).toBe(seeds.length);
});
