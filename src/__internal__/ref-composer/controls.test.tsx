import React from "react";
import { render } from "@testing-library/react";
import Search from "../../components/search";
import SplitButton from "../../components/split-button";
import MultiActionButton from "../../components/multi-action-button";
import Button from "../../components/button/__next__";
import SimpleSelect from "../../components/select/simple-select";
import Option from "../../components/select/option";

const mockCleanup = jest.fn();
const mockControlRef = jest.fn((node: HTMLElement | null) => {
  if (node) return mockCleanup;
  return undefined;
});

// Observe the control-ref contract at the render-prop boundary while rendering
// the real controls and their nested input/button components.
jest.mock("../popover-menu", () => {
  const actual = jest.requireActual("../popover-menu");
  const { forwardRef, createElement } =
    jest.requireActual<typeof import("react")>("react");
  return {
    ...actual,
    PopoverMenu: forwardRef<
      HTMLDivElement,
      {
        popoverControl: (
          ref: React.RefCallback<HTMLElement>,
          props: object,
        ) => React.ReactNode;
      }
    >(({ popoverControl }, ref) =>
      createElement("div", { ref }, popoverControl(mockControlRef, {})),
    ),
  };
});

const examples: [string, () => React.ReactElement][] = [
  [
    "Search",
    () => <Search value="" onChange={() => {}} open={false} listData={[]} />,
  ],
  [
    "SplitButton",
    () => (
      <SplitButton text="Action" onClick={() => {}}>
        <Button>Other</Button>
      </SplitButton>
    ),
  ],
  [
    "MultiActionButton",
    () => (
      <MultiActionButton text="Action">
        <Button>Other</Button>
      </MultiActionButton>
    ),
  ],
  [
    "SimpleSelect",
    () => (
      <SimpleSelect value="" onChange={() => {}}>
        <Option value="one">One</Option>
      </SimpleSelect>
    ),
  ],
];

test.each(examples)(
  "%s retains its control ref across parent rerenders",
  (_name, example) => {
    mockCleanup.mockClear();
    mockControlRef.mockClear();
    const { rerender, unmount } = render(example());
    expect(mockControlRef).toHaveBeenCalled();
    const control =
      mockControlRef.mock.calls[mockControlRef.mock.calls.length - 1][0];
    expect(control).toBeInstanceOf(HTMLElement);
    const calls = mockControlRef.mock.calls.length;
    const cleanups = mockCleanup.mock.calls.length;
    rerender(example());
    rerender(example());
    expect(mockControlRef).toHaveBeenCalledTimes(calls);
    expect(mockCleanup).toHaveBeenCalledTimes(cleanups);
    expect(control).toBeInTheDocument();
    unmount();
    expect(mockCleanup).toHaveBeenCalledTimes(cleanups + 1);
  },
);
