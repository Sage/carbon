import React from "react";
import { render, screen } from "@testing-library/react";
import scrollOptionIntoView from "./scroll-option-into-view";

test.each<[string, number, number, number]>([
  ["visible", 510, 540, 200],
  ["partly above", 480, 520, 178],
  ["entirely above", 450, 480, 148],
  ["partly below", 590, 630, 228],
  ["entirely below", 630, 660, 258],
  ["touching the top", 502, 540, 200],
  ["touching the bottom", 570, 602, 200],
  ["taller than and spanning the viewport", 480, 650, 200],
  ["tall and above", 300, 480, 78],
  ["tall and below", 630, 850, 328],
])(
  "reveals an option that is %s using only its own list",
  (_, top, bottom, expected) => {
    render(
      <div role="region" aria-label="Scrollable ancestor">
        <div data-component="scroll-wrapper">
          <ul role="listbox" aria-label="Outer list">
            <li role="presentation">
              <div data-component="scroll-wrapper">
                <ul role="listbox" aria-label="Inner list">
                  <li role="presentation">
                    <ul role="listbox" aria-label="Unbounded group">
                      <li role="option" aria-selected="true">
                        Selected option
                      </li>
                    </ul>
                  </li>
                </ul>
              </div>
            </li>
          </ul>
        </div>
      </div>,
    );
    const list = screen.getByRole("listbox", { name: "Inner list" });
    const outer = screen.getByRole("listbox", { name: "Outer list" });
    const ancestor = screen.getByRole("region");
    const option = screen.getByRole("option");
    const group = screen.getByRole("listbox", { name: "Unbounded group" });
    list.scrollTop = 200;
    outer.scrollTop = 100;
    ancestor.scrollTop = 50;
    group.scrollTop = 0;
    Object.defineProperties(list, {
      clientTop: { value: 2 },
      clientHeight: { value: 100 },
    });
    jest
      .spyOn(list, "getBoundingClientRect")
      .mockReturnValue({ top: 500 } as DOMRect);
    jest
      .spyOn(option, "getBoundingClientRect")
      .mockReturnValue({ top, bottom } as DOMRect);
    option.scrollIntoView = jest.fn();

    scrollOptionIntoView(option);

    expect(list.scrollTop).toBe(expected);
    expect(outer.scrollTop).toBe(100);
    expect(ancestor.scrollTop).toBe(50);
    expect(group.scrollTop).toBe(0);
    expect(option.scrollIntoView).not.toHaveBeenCalled();
  },
);

test.each([undefined, null])("ignores a missing option (%s)", (option) => {
  expect(() => scrollOptionIntoView(option)).not.toThrow();
});

test("does not scroll an element outside a listbox", () => {
  render(<button>Outside list</button>);
  const button = screen.getByRole("button");
  button.scrollIntoView = jest.fn();

  scrollOptionIntoView(button);

  expect(button.scrollIntoView).not.toHaveBeenCalled();
});
