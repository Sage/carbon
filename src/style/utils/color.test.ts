import color from "./color";
import { baseTheme } from "../themes";

const assert = (
  props: Record<string, string>,
  result: Record<string, string>,
) => {
  expect(
    color({
      theme: baseTheme,
      ...props,
    }),
  ).toEqual(result);
};

it("changes the opacity", () => {
  assert({ opacity: "10%" }, { opacity: "10%" });

  expect(
    color({
      theme: baseTheme,
      opacity: 0,
    }),
  ).toEqual({ opacity: 0 });
});

it("resolves opacity from the consumer scale, including zero values", () => {
  const theme = { opacity: { muted: 0.5, invisible: 0 } };
  expect(color({ theme, opacity: "muted" })).toEqual({ opacity: 0.5 });
  expect(color({ theme, opacity: "invisible" })).toEqual({ opacity: 0 });
  expect(color({ theme, opacity: 0 })).toEqual({ opacity: 0 });
});

describe.each([
  ["color", "color"],
  ["bg", "backgroundColor"],
  ["backgroundColor", "backgroundColor"],
])("changes the color using the `%s` prop", (prop, css) => {
  it("uses the palette instead of a CSS string", () => {
    assert(
      {
        [prop]: "gold",
      },
      {
        [css]: "#FFB500",
      },
    );
  });

  it("uses theme.colors", () => {
    assert(
      {
        [prop]: "primary",
      },
      {
        [css]: "#008200",
      },
    );
  });

  it("uses nested theme.colors", () => {
    assert(
      {
        [prop]: "destructive.hover",
      },
      {
        [css]: "#9F2D3F",
      },
    );
  });

  it("falls back when a nested theme-color path is incomplete", () => {
    assert(
      {
        [prop]: "destructive.missing",
      },
      {
        [css]: "destructive.missing",
      },
    );
  });

  it("falls back when nested lookup reaches a missing intermediate value", () => {
    assert(
      {
        [prop]: "destructive.missing.value",
      },
      {
        [css]: "destructive.missing.value",
      },
    );
  });

  it("uses theme.palette", () => {
    assert(
      {
        [prop]: "brilliantGreenTint38",
      },
      {
        [css]: "#61E961",
      },
    );
  });

  it("uses opacityAt(black)", () => {
    assert(
      {
        [prop]: "blackOpacity10",
      },
      {
        [css]: "rgba(0,0,0,0.10)",
      },
    );
  });

  it("uses opacityAt(white)", () => {
    assert(
      {
        [prop]: "whiteOpacity10",
      },
      {
        [css]: "rgba(255,255,255,0.10)",
      },
    );
  });

  it("uses CSS strings", () => {
    assert(
      {
        [prop]: "blue",
      },
      {
        [css]: "blue",
      },
    );

    assert(
      {
        [prop]: "#eee",
      },
      {
        [css]: "#eee",
      },
    );
  });

  it("uses design token", () => {
    assert(
      {
        [prop]: "--colorsYang100",
      },
      {
        [css]: "var(--colorsYang100)",
      },
    );
  });
});
