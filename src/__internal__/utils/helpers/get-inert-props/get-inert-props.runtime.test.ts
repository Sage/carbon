afterEach(() => {
  jest.dontMock("react");
});

test.each([
  { version: "17.0.2", enabledValue: "" },
  { version: "18.3.1", enabledValue: "" },
  { version: "19.0.0", enabledValue: true },
])(
  "returns the expected inert props for React $version",
  ({ version, enabledValue }) => {
    jest.isolateModules(() => {
      jest.doMock("react", () => ({
        ...jest.requireActual<typeof import("react")>("react"),
        version,
      }));
      const { default: getInertProps } =
        jest.requireActual<typeof import(".")>(".");

      expect(getInertProps(true)).toEqual({ inert: enabledValue });
      expect(getInertProps(false)).toEqual({ inert: undefined });
      for (const value of [
        "",
        "false",
        "custom",
        0,
        12,
        {},
        [],
        ["a", "b"],
        BigInt(0),
      ]) {
        expect(getInertProps(value)).toEqual({
          inert: enabledValue === true ? true : value,
        });
      }
      for (const value of [null, undefined, () => {}, Symbol("legacy")]) {
        expect(getInertProps(value)).toEqual({ inert: undefined });
      }
    });
  },
);
