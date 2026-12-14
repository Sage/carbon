import React from "react";
import { render } from "@testing-library/react";
import Button from "../../../../components/button";
import NextButton from "../../../../components/button/__next__";
import IconButton from "../../../../components/icon-button";
import Link from "../../../../components/link";
import { Checkbox } from "../../../../components/checkbox";
import Textbox from "../../../../components/textbox";
import Textarea from "../../../../components/textarea";
import DateInput from "../../../../components/date";
import Sidebar from "../../../../components/sidebar";
import Toast from "../../../../components/toast";
import SimpleSelect from "../../../../components/select/simple-select";
import FilterableSelect from "../../../../components/select/filterable-select";
import MultiSelect from "../../../../components/select/multi-select";
import Option from "../../../../components/select/option";

import FileInput from "../../../../components/file-input";
import {
  AnchorNavigation,
  AnchorNavigationItem,
} from "../../../../components/anchor-navigation";
import {
  Table,
  TableBody,
  TableRow,
  TableCell,
} from "../../../../components/table";

import { PopoverMenu } from "../../../popover-menu";

type Example = [
  string,
  (ref: React.RefCallback<HTMLElement>) => React.ReactElement,
];

const examples: Example[] = [
  [
    "PopoverMenu",
    (ref) => (
      <PopoverMenu<HTMLButtonElement>
        ref={ref}
        open={false}
        onClose={() => {}}
        popoverControl={(controlRef, props) => (
          <button ref={controlRef} {...props}>
            Control
          </button>
        )}
      >
        <button>Item</button>
      </PopoverMenu>
    ),
  ],
  [
    "FileInput",
    (ref) => <FileInput ref={ref} label="Files" onChange={() => {}} />,
  ],
  [
    "AnchorNavigationItem",
    (ref) => (
      <AnchorNavigation
        stickyNavigation={
          <AnchorNavigationItem ref={ref} href="#section">
            Section
          </AnchorNavigationItem>
        }
      >
        <div id="section">Content</div>
      </AnchorNavigation>
    ),
  ],
  [
    "TableRow",
    (ref) => (
      <Table>
        <TableBody>
          <TableRow id="row" ref={ref}>
            <TableCell>Cell</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    ),
  ],
  ["Button", (ref) => <Button ref={ref}>Action</Button>],
  ["NextButton", (ref) => <NextButton ref={ref}>Action</NextButton>],
  [
    "IconButton",
    (ref) => (
      <IconButton ref={ref} aria-label="Action">
        <span>Icon</span>
      </IconButton>
    ),
  ],
  [
    "Link",
    (ref) => (
      <Link ref={ref} href="#target">
        Target
      </Link>
    ),
  ],
  [
    "Checkbox",
    (ref) => (
      <Checkbox ref={ref} label="Agree" checked={false} onChange={() => {}} />
    ),
  ],
  [
    "Textbox",
    (ref) => <Textbox ref={ref} label="Name" value="" onChange={() => {}} />,
  ],
  [
    "Textarea",
    (ref) => (
      <Textarea ref={ref} label="Message" value="" onChange={() => {}} />
    ),
  ],
  ["Date", (ref) => <DateInput ref={ref} value="" onChange={() => {}} />],
  ["Sidebar", (ref) => <Sidebar ref={ref} open header="Details" />],
  [
    "Toast",
    (ref) => (
      <Toast ref={ref} open timeout={0}>
        Saved
      </Toast>
    ),
  ],
  [
    "SimpleSelect",
    (ref) => (
      <SimpleSelect ref={ref} value="" onChange={() => {}}>
        <Option value="one">One</Option>
      </SimpleSelect>
    ),
  ],
  [
    "FilterableSelect",
    (ref) => (
      <FilterableSelect ref={ref} value="" onChange={() => {}}>
        <Option value="one">One</Option>
      </FilterableSelect>
    ),
  ],
  [
    "MultiSelect",
    (ref) => (
      <MultiSelect ref={ref} value={[]} onChange={() => {}}>
        <Option value="one">One</Option>
      </MultiSelect>
    ),
  ],
];

describe.each(examples)("%s ref contract", (_name, example) => {
  test("runs every consumer cleanup once without sending a null callback", () => {
    const cleanups: jest.Mock[] = [];
    const callback = jest.fn((node: HTMLElement | null) => {
      if (node === null) return;
      const cleanup = jest.fn();
      cleanups.push(cleanup);
      return cleanup;
    });
    const { unmount } = render(example(callback));

    expect(cleanups.length).toBeGreaterThan(0);
    expect(callback.mock.calls.some(([node]) => node?.isConnected)).toBe(true);
    unmount();

    expect(
      callback.mock.calls.every(([node]) => node instanceof HTMLElement),
    ).toBe(true);
    cleanups.forEach((cleanup) => expect(cleanup).toHaveBeenCalledTimes(1));
  });

  test.each([false, true])(
    "keeps the mounted ref across parent rerenders (cleanup: %s)",
    (returnsCleanup) => {
      const cleanup = jest.fn();
      const callback = jest.fn((node: HTMLElement | null) => {
        if (node && returnsCleanup) return cleanup;
        return undefined;
      });
      const { rerender, unmount } = render(example(callback));
      const node = callback.mock.calls[callback.mock.calls.length - 1][0];
      expect(node).toBeInstanceOf(HTMLElement);
      const attachments = callback.mock.calls.length;
      const cleanups = cleanup.mock.calls.length;

      rerender(example(callback));
      rerender(example(callback));

      expect(callback).toHaveBeenCalledTimes(attachments);
      expect(cleanup).toHaveBeenCalledTimes(cleanups);
      expect(node).toBeInTheDocument();
      unmount();
      expect(cleanup).toHaveBeenCalledTimes(cleanups + Number(returnsCleanup));
      expect(callback).toHaveBeenCalledTimes(
        attachments + Number(!returnsCleanup),
      );
    },
  );

  test("continues to notify void-returning callback refs when detached", () => {
    const callback = jest.fn<void, [HTMLElement | null]>();
    const { unmount } = render(example(callback));

    expect(
      callback.mock.calls.some(([node]) => node instanceof HTMLElement),
    ).toBe(true);
    unmount();

    expect(callback).toHaveBeenLastCalledWith(null);
  });
});
