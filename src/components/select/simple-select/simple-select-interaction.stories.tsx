import { StoryObj } from "@storybook/react-vite";
import { userEvent, screen, within, expect, waitFor } from "storybook/test";
import React, { useState } from "react";

import SimpleSelect, {
  CustomSelectChangeEvent,
  SimpleSelectProps,
} from "./simple-select.component";
import { Select, Option } from "..";
import OptionGroupHeader from "../option-group-header/option-group-header.component";

import Box from "../../box";
import Dialog from "../../dialog";
import Icon from "../../icon";
import Typography from "../../../components/typography";

import { allowInteractions } from "../../../../.storybook/interaction-toggle/reduced-motion";
import DefaultDecorator from "../../../../.storybook/utils/default-decorator";

type Story = StoryObj<typeof SimpleSelect>;

type InteractiveComponentProps = Omit<
  SimpleSelectProps,
  "onChange" | "value"
> & {
  children: React.ReactNode;
  onChange: (
    ev: CustomSelectChangeEvent | React.ChangeEvent<HTMLInputElement>,
  ) => void;
  value?: string;
};

const InteractiveComponent = ({
  children,
  onChange,
  value = "1",
  ...props
}: InteractiveComponentProps) => {
  const [internalValue, setValue] = useState(value);
  return (
    <SimpleSelect
      onChange={(event) => {
        setValue(event.target.value);
        onChange(event);
      }}
      value={internalValue}
      {...props}
    >
      {children}
    </SimpleSelect>
  );
};

export default {
  title: "Select/Interactions",
  parameters: {
    themeProvider: { chromatic: { theme: "sage" } },
  },
};

export const OpenComplexList: Story = {
  render: () => (
    <Box height={250}>
      <Select
        onChange={() => {}}
        value="2"
        name="complex"
        id="complex"
        label="Employee"
        enableVirtualScroll
      >
        {Array(500)
          .fill(undefined)
          .map((_, index) => (
            <Option
              key={`option-${index + 1}`}
              id={`option-${index}`}
              value={`${index}`}
              text={`John Doe ${index + 1} — Welder ${index + 1}`}
            />
          ))}
      </Select>
    </Box>
  ),
  play: async ({ canvasElement }) => {
    if (!allowInteractions()) {
      return;
    }
    const canvas = within(canvasElement);
    const select = canvas.getByRole("combobox", { name: "Employee" });
    await userEvent.click(select, { delay: 200 });
    const nameOption = canvas.getByRole("option", {
      name: /John Doe 1(?!\d)/,
    });
    await expect(nameOption).toBeVisible();
  },
  decorators: [
    (StoryToRender) => (
      <DefaultDecorator>
        <StoryToRender />
      </DefaultDecorator>
    ),
  ],
};

OpenComplexList.storyName = "Open Complex List";

export const HighlightedItem: Story = {
  render: () => (
    <Box height={250}>
      <InteractiveComponent
        onChange={() => {}}
        name="simple"
        id="simple"
        label="Color"
      >
        <Option text="Amber" value="1" />
        <Option text="Black" value="2" />
        <Option text="Blue" value="3" />
        <Option text="Brown" value="4" />
        <Option text="Green" value="5" />
        <Option text="Orange" value="6" />
        <Option text="Pink" value="7" />
        <Option text="Purple" value="8" />
        <Option text="Red" value="9" />
        <Option text="White" value="10" />
        <Option text="Yellow" value="11" />
      </InteractiveComponent>
    </Box>
  ),
  play: async ({ canvasElement }) => {
    if (!allowInteractions()) {
      return;
    }
    const canvas = within(canvasElement);
    const select = canvas.getByRole("combobox", { name: "Color" });
    await userEvent.click(select);

    await userEvent.click(canvas.getByRole("option", { name: "Green" }));
    await userEvent.click(select, { delay: 200 });
    await expect(
      canvas.getByRole("option", { name: "Green", selected: true }),
    ).toHaveAttribute("data-has-focus", "true");
  },
  decorators: [
    (StoryToRender) => (
      <DefaultDecorator>
        <StoryToRender />
      </DefaultDecorator>
    ),
  ],
};

HighlightedItem.storyName = "Highlighted Item";

export const Prefix: Story = {
  render: () => (
    <Box height={250}>
      <InteractiveComponent
        onChange={() => {}}
        name="simple-prefix"
        id="simple-prefix"
        label="Color"
        prefix="prefix"
      >
        <Option text="Amber" value="1" />
        <Option text="Black" value="2" />
        <Option text="Blue" value="3" />
        <Option text="Brown" value="4" />
        <Option text="Green" value="5" />
        <Option text="Orange" value="6" />
      </InteractiveComponent>
    </Box>
  ),
  play: async ({ canvasElement }) => {
    if (!allowInteractions()) {
      return;
    }
    const canvas = within(canvasElement);
    const select = canvas.getByRole("combobox", { name: "Color" });
    await userEvent.click(select, { delay: 100 });

    await expect(canvas.getByRole("option", { name: "Amber" })).toBeVisible();
  },
  decorators: [
    (StoryToRender) => (
      <DefaultDecorator>
        <StoryToRender />
      </DefaultDecorator>
    ),
  ],
};
Prefix.storyName = "Prefix";

/* Also demonstrates that falsy children are filtered out correctly */
export const SelectedItemHover: Story = {
  render: () => (
    <Box height={250}>
      <InteractiveComponent
        onChange={() => {}}
        name="simple"
        id="simple"
        label="Color"
      >
        <Option text="Amber" value="1" />
        <Option text="Black" value="2" />
        <Option text="Blue" value="3" />
        <Option text="Brown" value="4" />
        {undefined}
        {null}
        {false}
        <Option text="Green" value="5" data-role="selected-hover-option" />
        <Option text="Orange" value="6" />
        <Option text="Pink" value="7" />
        <Option text="Purple" value="8" />
        <Option text="Red" value="9" />
        <Option text="White" value="10" />
        <Option text="Yellow" value="11" />
      </InteractiveComponent>
    </Box>
  ),
  play: async ({ canvasElement }) => {
    if (!allowInteractions()) {
      return;
    }
    const canvas = within(canvasElement);
    const select = canvas.getByRole("combobox", { name: "Color" });
    await userEvent.click(select);

    await userEvent.click(canvas.getByRole("option", { name: "Green" }));
    await userEvent.click(select);
    await expect(
      canvas.getByRole("option", { name: "Green", selected: true }),
    ).toBeVisible();
  },
  decorators: [
    (StoryToRender) => (
      <DefaultDecorator>
        <StoryToRender />
      </DefaultDecorator>
    ),
  ],
};

SelectedItemHover.storyName = "Selected Item Hover";
SelectedItemHover.parameters = {
  pseudo: {
    hover: "[data-role='selected-hover-option']",
  },
};

export const NonSelectedItemHover: Story = {
  render: () => (
    <Box height={250}>
      <InteractiveComponent
        onChange={() => {}}
        name="simple"
        id="simple"
        label="Color"
      >
        <Option text="Amber" value="1" />
        <Option text="Black" value="2" />
        <Option text="Blue" value="3" data-role="hover-option" />
        <Option text="Brown" value="4" />
        <Option text="Green" value="5" />
        <Option text="Orange" value="6" />
        <Option text="Pink" value="7" />
        <Option text="Purple" value="8" />
        <Option text="Red" value="9" />
        <Option text="White" value="10" />
        <Option text="Yellow" value="11" />
      </InteractiveComponent>
    </Box>
  ),
  play: async ({ canvasElement }) => {
    if (!allowInteractions()) {
      return;
    }
    const canvas = within(canvasElement);
    const select = canvas.getByRole("combobox", { name: "Color" });
    await userEvent.click(select);

    await userEvent.click(canvas.getByRole("option", { name: "Green" }));
    await userEvent.click(select, { delay: 200 });
    await expect(canvas.getByRole("option", { name: "Blue" })).toBeVisible();
  },
  decorators: [
    (StoryToRender) => (
      <DefaultDecorator>
        <StoryToRender />
      </DefaultDecorator>
    ),
  ],
};

NonSelectedItemHover.storyName = "Non-Selected Item Hover";
NonSelectedItemHover.parameters = {
  pseudo: {
    hover: "[data-role='hover-option']",
  },
};

export const FocusTransparent: Story = {
  render: () => (
    <Box height={250}>
      <InteractiveComponent
        onChange={() => {}}
        name="simple"
        id="simple"
        label="Color"
        transparent
      >
        <Option text="Amber" value="1" />
        <Option text="Black" value="2" />
        <Option text="Blue" value="3" />
        <Option text="Brown" value="4" />
        <Option text="Green" value="5" />
        <Option text="Orange" value="6" />
        <Option text="Pink" value="7" />
        <Option text="Purple" value="8" />
        <Option text="Red" value="9" />
        <Option text="White" value="10" />
        <Option text="Yellow" value="11" />
      </InteractiveComponent>
    </Box>
  ),
  play: async ({ canvasElement }) => {
    if (!allowInteractions()) {
      return;
    }
    const canvas = within(canvasElement);
    const select = canvas.getByRole("combobox", { name: "Color" });

    await select.focus();
    await userEvent.keyboard(" ", { delay: 200 });
    const highlightedOption = canvas.getByRole("option", { name: "Amber" });
    await expect(highlightedOption).toBeVisible();
  },
  decorators: [
    (StoryToRender) => (
      <DefaultDecorator>
        <StoryToRender />
      </DefaultDecorator>
    ),
  ],
};

FocusTransparent.storyName = "Transparent Focus";

export const FocusTransparentWithSelection: Story = {
  render: () => (
    <Box height={250}>
      <InteractiveComponent
        onChange={() => {}}
        name="simple"
        id="simple"
        label="Color"
        transparent
      >
        <Option text="Amber" value="1" />
        <Option text="Black" value="2" />
        <Option text="Blue" value="3" />
        <Option text="Brown" value="4" />
        <Option text="Green" value="5" />
        <Option text="Orange" value="6" />
        <Option text="Pink" value="7" />
        <Option text="Purple" value="8" />
        <Option text="Red" value="9" />
        <Option text="White" value="10" />
        <Option text="Yellow" value="11" />
      </InteractiveComponent>
    </Box>
  ),
  play: async ({ canvasElement }) => {
    if (!allowInteractions()) {
      return;
    }
    const canvas = within(canvasElement);

    const select = canvas.getByRole("combobox", { name: "Color" });
    await userEvent.click(select);
    await userEvent.click(canvas.getByRole("option", { name: "Green" }));
    await userEvent.click(select, { delay: 100 });
    await expect(
      canvas.getByRole("option", { name: "Green", selected: true }),
    ).toBeVisible();
  },
  decorators: [
    (StoryToRender) => (
      <DefaultDecorator>
        <StoryToRender />
      </DefaultDecorator>
    ),
  ],
};

FocusTransparentWithSelection.storyName = "Transparent Focus With Selection";
export const OptionGroupHeaders: Story = {
  render: () => (
    <Box height={250}>
      <InteractiveComponent
        onChange={() => {}}
        name="simple"
        id="simple"
        label="Color"
      >
        <OptionGroupHeader
          id="groupHeader1"
          label="Group one"
          icon="individual"
        />
        <Option text="Amber" value="1" />
        <Option text="Black" value="2" />
        <Option text="Blue" value="3" />
        <Option text="Brown" value="4" />
        <OptionGroupHeader id="groupHeader2" label="Group two" icon="shop" />
        <Option text="Green" value="5" />
        <Option text="Orange" value="6" />
        <Option text="Pink" value="7" />
        <OptionGroupHeader id="groupHeader3" label="Group three" />
        <Option text="Purple" value="8" />
        <Option text="Red" value="9" />
        <Option text="White" value="10" />
        <Option text="Yellow" value="11" />
      </InteractiveComponent>
    </Box>
  ),
  play: async ({ canvasElement }) => {
    if (!allowInteractions()) {
      return;
    }
    const canvas = within(canvasElement);
    const select = canvas.getByRole("combobox", { name: "Color" });
    await userEvent.click(select, { delay: 200 });
    const highlightedOption = canvas.getByRole("option", { name: "Amber" });
    await expect(highlightedOption).toBeVisible();
  },
  decorators: [
    (StoryToRender) => (
      <DefaultDecorator>
        <StoryToRender />
      </DefaultDecorator>
    ),
  ],
};

OptionGroupHeaders.storyName = "Option Group Headers";

export const ComplexOptions: Story = {
  render: () => (
    <Box height={220}>
      <Select
        mb={0}
        key="key"
        id="id"
        label="Select"
        aria-label="aria label"
        name="name"
        value="load-error"
        isLoading={false}
        readOnly={false}
        onChange={() => {}}
        onOpen={() => {}}
        onListScrollBottom={() => {}}
      >
        <Option
          id="load-error-message"
          value="load-error"
          text="Something went wrong"
        >
          <Box
            width="100%"
            display="flex"
            alignItems="center"
            justifyContent="center"
            mt={2}
            mb={3}
            flexDirection="column"
          >
            <Box display="flex" mx={2}>
              <Icon type="error" color="errorRed" />
              <Box ml={1} width="100%">
                <Box mb={1}>
                  <Typography variant="b" color="negative">
                    Something went wrong
                  </Typography>
                </Box>
                <Typography variant="p" color="negative" mb={0}>
                  We couldn't load the data. Please try again later.
                </Typography>
              </Box>
            </Box>
          </Box>
        </Option>
      </Select>
    </Box>
  ),
  play: async ({ canvasElement }) => {
    if (!allowInteractions()) {
      return;
    }
    const canvas = within(canvasElement);
    const select = canvas.getByRole("combobox");
    await userEvent.click(select, { delay: 100 });
    const listbox = await within(document.body).findByRole("listbox");
    await expect(
      within(listbox).getByText("Something went wrong"),
    ).toBeVisible();
  },
  decorators: [
    (StoryToRender) => (
      <DefaultDecorator>
        <StoryToRender />
      </DefaultDecorator>
    ),
  ],
};

ComplexOptions.storyName = "Complex Options";

export const NestedInDialog: Story = {
  render: () => (
    <Box height={250}>
      <Dialog open onCancel={() => {}} title="Dialog">
        <InteractiveComponent
          onChange={() => {}}
          name="testSelect"
          id="testSelect"
          value="opt1"
        >
          <Option value="opt1" text="red" />
          <Option value="opt2" text="green" />
          <Option value="opt3" text="blue" />
          <Option value="opt4" text="black" />
          <Option value="opt5" text="white" />
          <Option value="opt6" text="yellow" />
        </InteractiveComponent>
        <Typography>
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nulla in
          ornare neque. Maecenas pellentesque et erat tincidunt mollis. Etiam
          diam nisi, elementum efficitur ipsum et, imperdiet iaculis ligula.
          Cras eget lorem aliquam lorem mollis fringilla a sit amet nisl. Donec
          semper odio elit, tempus ultrices est molestie id. Ut sit amet
          sollicitudin ipsum, eu tristique ligula. Praesent velit velit, finibus
          ut odio sit amet, fringilla iaculis lacus. Aliquam facilisis libero
          nec ipsum tincidunt imperdiet. Ut commodo mi ac odio blandit, ac
          molestie ante dapibus. Ut molestie auctor turpis, quis ultrices ante
          aliquet eu. Aenean et condimentum arcu, non malesuada elit. Cras a
          magna vestibulum, semper tortor id, molestie eros.
        </Typography>
      </Dialog>
    </Box>
  ),
  play: async () => {
    if (!allowInteractions()) {
      return;
    }

    const dialog = await screen.findByRole("dialog");
    await waitFor(() =>
      expect(dialog.contains(document.activeElement)).toBe(true),
    );

    const combobox = within(dialog).getByRole("combobox");
    await userEvent.click(combobox, { delay: 100 });
    await expect(
      await within(dialog).findByRole("option", { name: "red" }),
    ).toBeVisible();
  },
  decorators: [
    (StoryToRender) => (
      <DefaultDecorator>
        <StoryToRender />
      </DefaultDecorator>
    ),
  ],
};

export const OpenWithValidationBelow: Story = {
  render: () => (
    <Box height={300}>
      <InteractiveComponent
        onChange={() => {}}
        name="simple"
        id="simple"
        label="Color"
        error="Error message"
        validationMessagePositionTop={false}
      >
        <Option text="Amber" value="1" />
        <Option text="Black" value="2" />
        <Option text="Blue" value="3" />
        <Option text="Brown" value="4" />
        <Option text="Green" value="5" />
        <Option text="Orange" value="6" />
      </InteractiveComponent>
    </Box>
  ),
  play: async ({ canvasElement }) => {
    if (!allowInteractions()) {
      return;
    }
    const canvas = within(canvasElement);
    const select = canvas.getByRole("combobox", { name: "Color" });
    await userEvent.click(select, { delay: 100 });
    await expect(
      await canvas.findByRole("option", { name: "Amber" }),
    ).toBeVisible();
  },
  decorators: [
    (StoryToRender) => (
      <DefaultDecorator>
        <StoryToRender />
      </DefaultDecorator>
    ),
  ],
};

OpenWithValidationBelow.storyName = "Open With Validation Below";

export const ScrollToSelected: Story = {
  render: () => (
    <Box height={250}>
      <InteractiveComponent
        onChange={() => {}}
        label="simple select"
        labelInline
        value=""
      >
        <Option text="Amber" value="1" />
        <Option text="Black" value="2" />
        <Option text="Blue" value="3" />
        <Option text="Brown" value="4" />
        <Option text="Green" value="5" />
        <Option text="Orange" value="6" />
        <Option text="Pink" value="7" />
        <Option
          text="Like a lot of intelligent animals, most crows are quite social. For instance, American crows spend most of the year living in pairs or small family groups. During the winter months, they will congregate with hundreds or even thousands of their peers to sleep together at night"
          value="8"
        />
        <Option text="Red" value="9" />
        <Option text="White" value="10" />
        <Option text="Yellow" value="11" />
      </InteractiveComponent>
    </Box>
  ),
  play: async ({ canvasElement }) => {
    if (!allowInteractions()) {
      return;
    }
    const canvas = within(canvasElement);
    const select = canvas.getByRole("combobox", { name: "simple select" });

    // open the select
    await userEvent.click(select);

    // scroll to the Yellow option
    const yellow = await canvas.findByRole("option", { name: "Yellow" });
    yellow.scrollIntoView({ block: "nearest" });

    // select it, which closes the select
    await userEvent.click(yellow);
    await waitFor(() =>
      expect(select).toHaveAttribute("aria-expanded", "false"),
    );

    // reopen the select
    await userEvent.click(select, { delay: 200 });
    const list = await canvas.findByRole("listbox");
    const selected = await canvas.findByRole("option", { name: "Yellow" });

    // Let the menu finish positioning, so a brief correct scroll does not pass.
    await new Promise((resolve) => {
      setTimeout(resolve, 500);
    });

    // Yellow should be entirely in view (1px allowance for rounding)
    const listRect = list.getBoundingClientRect();
    const optionRect = selected.getBoundingClientRect();
    await expect(optionRect.top).toBeGreaterThanOrEqual(listRect.top - 1);
    await expect(optionRect.bottom).toBeLessThanOrEqual(listRect.bottom + 1);
  },
  decorators: [
    (StoryToRender) => (
      <DefaultDecorator>
        <StoryToRender />
      </DefaultDecorator>
    ),
  ],
};

ScrollToSelected.storyName = "Scroll To Selected";
