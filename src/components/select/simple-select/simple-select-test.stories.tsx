import React, { useState } from "react";
import type { SimpleSelectProps } from "./simple-select.component";
import {
  Select,
  Option,
  OptionGroupHeader,
} from "../../../../src/components/select";
import Box from "../../box";
import Icon from "../../icon";
import Portrait from "../../portrait";
import Typography from "../../typography";

export default {
  component: Select,
  title: "Select/Test",
  parameters: {
    info: { disable: true },
    themeProvider: {
      chromatic: {
        theme: "sage",
      },
    },
    chromatic: {
      disableSnapshot: true,
    },
    controls: {
      exclude: [
        "onChange",
        "onChangeDeferred",
        "onListScrollBottom",
        "onOpen",
        "onBlur",
        "onClick",
        "onFocus",
        "onKeyDown",
        "onMouseDown",
        "iconOnClick",
        "iconOnMouseDown",
        "children",
        "value",
        "defaultValue",
        "tableHeader",
        "multiColumn",
        "leftChildren",
        "as",
      ],
    },
  },
  argTypes: {
    error: {
      control: {
        type: "text",
      },
    },
    warning: {
      control: {
        type: "text",
      },
    },
    info: {
      control: {
        type: "text",
      },
    },
    fieldHelp: {
      control: {
        type: "text",
      },
    },
  },
};

const chromaticOptions = [
  <Option key="amber" text="Amber" value="amber" />,
  <Option key="black" text="Black" value="black" />,
  <Option key="blue" text="Blue" value="blue" />,
  <Option key="brown" text="Brown" value="brown" />,
  <Option key="green" text="Green" value="green" />,
  <Option key="orange" text="Orange" value="orange" />,
];

const truncatedOptionText =
  "A very long selected option that should truncate rather than expand the input";
const testPrefix = "<prefix>";

export const ChromaticSnapshotDropdownClosed = () => {
  return (
    <Box
      p={4}
      display="grid"
      gridTemplateColumns="repeat(auto-fit, minmax(280px, 1fr))"
      gap="32px 16px"
    >
      <Select
        required
        name="snapshot-typical"
        id="snapshot-typical"
        label="Typical — small"
        size="small"
        inputHint="Tests label, required indicator, hint and prefix"
        prefix={testPrefix}
        value="amber"
        onChange={() => {}}
      >
        {chromaticOptions}
      </Select>
      <Select
        name="snapshot-error"
        id="snapshot-error"
        label="Error state — medium"
        prefix={testPrefix}
        error="Tests the error message and error input styling"
        value="black"
        onChange={() => {}}
      >
        {chromaticOptions}
      </Select>
      <Select
        name="snapshot-warning"
        id="snapshot-warning"
        label="Warning state — large"
        size="large"
        prefix={testPrefix}
        warning="Tests the warning message and warning input styling"
        value="blue"
        onChange={() => {}}
      >
        {chromaticOptions}
      </Select>
      <Select
        name="snapshot-error-below"
        id="snapshot-error-below"
        label="Error below — medium"
        error="Tests validation below the input"
        validationMessagePositionTop={false}
        value="green"
        onChange={() => {}}
      >
        {chromaticOptions}
      </Select>
      <Select
        name="snapshot-inline"
        id="snapshot-inline"
        label="Inline label — medium"
        labelInline
        prefix={testPrefix}
        value="amber"
        onChange={() => {}}
      >
        {chromaticOptions}
      </Select>
      <Select
        name="snapshot-truncated"
        id="snapshot-truncated"
        label="Truncated selected text — medium"
        maxWidth="240px"
        prefix={testPrefix}
        value="long"
        onChange={() => {}}
      >
        <Option key="long" text={truncatedOptionText} value="long" />
        {chromaticOptions}
      </Select>
      <Select
        name="snapshot-readonly"
        id="snapshot-readonly"
        label="Read-only state — medium"
        readOnly
        prefix={testPrefix}
        value="black"
        onChange={() => {}}
      >
        {chromaticOptions}
      </Select>
      <Select
        name="snapshot-disabled"
        id="snapshot-disabled"
        label="Disabled state — medium"
        disabled
        prefix={testPrefix}
        value="blue"
        onChange={() => {}}
      >
        {chromaticOptions}
      </Select>
      <Select
        name="snapshot-subtle"
        id="snapshot-subtle"
        label="Subtle variant — medium"
        variant="subtle"
        prefix={testPrefix}
        value="amber"
        onChange={() => {}}
      >
        {chromaticOptions}
      </Select>
      <Select
        name="snapshot-subtle-disabled"
        id="snapshot-subtle-disabled"
        label="Subtle disabled — medium"
        variant="subtle"
        disabled
        prefix={testPrefix}
        value="black"
        onChange={() => {}}
      >
        {chromaticOptions}
      </Select>
    </Box>
  );
};
ChromaticSnapshotDropdownClosed.storyName =
  "Chromatic Snapshot - Dropdown Closed";
ChromaticSnapshotDropdownClosed.parameters = {
  chromatic: { disableSnapshot: false },
};

const WrappedInformationalOption = () => (
  <Option>Wrapped informational option</Option>
);

export const ChromaticSnapshotDropdownOpen = () => {
  const [value, setValue] = useState("1");

  return (
    <Box height={800} width={800} p={4}>
      <Select
        autoFocus
        openOnFocus
        name="snapshot-complex-compositions"
        id="snapshot-complex-compositions"
        label="Complex option compositions — dropdown open"
        listMaxHeight={800}
        value={value}
        onChange={(event) => setValue(event.target.value)}
      >
        <OptionGroupHeader label="Basic options" icon="settings" />
        <WrappedInformationalOption />
        <Option
          text="A really really really really really really really really really really long option text which causes some very very very good truncation within the input and causes an really significant multi-line overflow in the dropdown. You can clearly see this multi-line overflow by looking very closely at the open dropdown."
          value="1"
        />
        <Option
          text="Leading icon"
          value="2"
          leading={<Icon type="favourite" />}
        />
        <Option text="Prefix" value="3" prefix="New " />
        <OptionGroupHeader>
          <Icon type="individual" /> <span>Composed options</span>
        </OptionGroupHeader>
        <Option text="Subtext" value="4" subtext="Some helpful subtext" />
        <Option
          text="Leading icon and prefix"
          value="5"
          leading={<Icon type="favourite" />}
          prefix="New "
        />
        <Option
          text="Leading icon, prefix and subtext"
          value="6"
          leading={<Icon type="individual" />}
          prefix="Team"
          subtext="A complete metadata combination"
          divider
        />
        <Option
          text="Disabled option"
          value="7"
          disabled
          subtext="Unavailable choices remain visible"
        />
        <Option text="Custom child content" value="8" divider>
          <Box
            display="flex"
            alignItems="center"
            justifyContent="space-between"
          >
            <Typography variant="strong">Custom child content</Typography>
            <Typography color="secondary" variant="small" mr={1}>
              Status: active
            </Typography>
          </Box>
        </Option>
        <Option
          text="Icon, portrait, prefix and subtext"
          value="9"
          leading={
            <>
              <Icon type="individual" />
              <Portrait initials="JD" size="XS" />
            </>
          }
          prefix="Owner "
          subtext="Jane Doe · Product team"
        />
      </Select>
    </Box>
  );
};
ChromaticSnapshotDropdownOpen.storyName = "Chromatic Snapshot - Dropdown Open";
ChromaticSnapshotDropdownOpen.parameters = {
  chromatic: { disableSnapshot: false },
};

const CustomSnapshotOption = (props: React.ComponentProps<typeof Option>) => (
  <Option {...props} />
);

const HardcodedSnapshotOption = () => (
  <Option text="Hardcoded custom option" value="7" />
);
const WrappedSnapshotEmptyOption = () => <Option>No results found</Option>;

export const ChromaticSnapshotCustomOptionsOpen = () => {
  const [value, setValue] = useState("2");

  return (
    <Box height={720} width={800} p={4}>
      <Select
        autoFocus
        openOnFocus
        name="snapshot-custom-options"
        id="snapshot-custom-options"
        label="Custom option components — dropdown open"
        listMaxHeight={700}
        value={value}
        onChange={(event) => setValue(event.target.value)}
      >
        <OptionGroupHeader label="Custom options" icon="settings" />
        <WrappedSnapshotEmptyOption />
        <CustomSnapshotOption text="Amber" value="1" />
        <CustomSnapshotOption
          text="Black"
          value="2"
          leading={<Icon type="favourite" />}
        />
        <CustomSnapshotOption
          text="Blue"
          value="3"
          prefix="New "
          subtext="A custom option with subtext"
        />
        <CustomSnapshotOption text="Disabled" value="4" disabled />
        <CustomSnapshotOption text="Green" value="5" divider />
        <CustomSnapshotOption
          text="Portrait"
          value="6"
          leading={<Portrait initials="JD" size="XS" />}
        />
        <HardcodedSnapshotOption />
      </Select>
    </Box>
  );
};
ChromaticSnapshotCustomOptionsOpen.storyName =
  "Chromatic Snapshot - Custom Options Dropdown Open";
ChromaticSnapshotCustomOptionsOpen.parameters = {
  chromatic: { disableSnapshot: false },
};

const selectOptions = [
  <Option key="option-1" text="Option 1" value="1" />,
  <Option key="option-2" text="Option 2" value="2" />,
  <Option key="option-3" text="Option 3" value="3" />,
  <Option key="option-4" text="Option 4" value="4" />,
  <Option key="option-5" text="Option 5" value="5" />,
  <Option key="option-6" text="Option 6" value="6" />,
];

const sharedSelectProps = {
  required: true,
  inputHint: "Hint text",
  prefix: testPrefix,
};

const sizes = ["medium", "small", "large"] as const;

export const DropdownSimple = () => {
  const [value, setValue] = useState("1");

  return (
    <Box
      p={4}
      display="grid"
      gridTemplateColumns="repeat(auto-fit, minmax(280px, 1fr))"
      gap="24px 16px"
    >
      {sizes.map((size) => (
        <Select
          key={`simple-${size}`}
          {...sharedSelectProps}
          name={`simple-${size}`}
          id={`simple-${size}`}
          label={`Default — ${size}`}
          size={size}
          value={value}
          onChange={(event) => setValue(event.target.value)}
        >
          {selectOptions}
        </Select>
      ))}
      {sizes.map((size) => (
        <Select
          key={`simple-error-${size}`}
          {...sharedSelectProps}
          name={`simple-error-${size}`}
          id={`simple-error-${size}`}
          label={`Error — ${size}`}
          size={size}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          error="Error message (fix is required)"
        >
          {selectOptions}
        </Select>
      ))}
      {sizes.map((size) => (
        <Select
          key={`simple-warning-${size}`}
          {...sharedSelectProps}
          name={`simple-warning-${size}`}
          id={`simple-warning-${size}`}
          label={`Warning — ${size}`}
          size={size}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          warning="Caution message (fix is optional)"
        >
          {selectOptions}
        </Select>
      ))}
      {sizes.map((size) => (
        <Select
          key={`simple-readonly-${size}`}
          {...sharedSelectProps}
          name={`simple-readonly-${size}`}
          id={`simple-readonly-${size}`}
          label={`Read-only — ${size}`}
          size={size}
          value="2"
          onChange={() => {}}
          readOnly
        >
          {selectOptions}
        </Select>
      ))}
      {sizes.map((size) => (
        <Select
          key={`simple-disabled-${size}`}
          {...sharedSelectProps}
          name={`simple-disabled-${size}`}
          id={`simple-disabled-${size}`}
          label={`Disabled — ${size}`}
          size={size}
          value="3"
          onChange={() => {}}
          disabled
        >
          {selectOptions}
        </Select>
      ))}
    </Box>
  );
};
DropdownSimple.storyName = "Dropdown: simple";

export const DropdownInline = () => {
  const [value, setValue] = useState("1");

  return (
    <Box
      p={4}
      display="grid"
      gridTemplateColumns="repeat(auto-fit, minmax(280px, 1fr))"
      gap="24px 16px"
    >
      {sizes.map((size) => (
        <Select
          key={`inline-${size}`}
          {...sharedSelectProps}
          name={`inline-${size}`}
          id={`inline-${size}`}
          label={`Default inline — ${size}`}
          size={size}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          labelInline
        >
          {selectOptions}
        </Select>
      ))}
      {sizes.map((size) => (
        <Select
          key={`inline-error-${size}`}
          {...sharedSelectProps}
          name={`inline-error-${size}`}
          id={`inline-error-${size}`}
          label={`Error inline — ${size}`}
          size={size}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          labelInline
          error="Error message (fix is required)"
        >
          {selectOptions}
        </Select>
      ))}
      {sizes.map((size) => (
        <Select
          key={`inline-warning-${size}`}
          {...sharedSelectProps}
          name={`inline-warning-${size}`}
          id={`inline-warning-${size}`}
          label={`Warning inline — ${size}`}
          size={size}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          labelInline
          warning="Caution message (fix is optional)"
        >
          {selectOptions}
        </Select>
      ))}
      {sizes.map((size) => (
        <Select
          key={`inline-readonly-${size}`}
          {...sharedSelectProps}
          name={`inline-readonly-${size}`}
          id={`inline-readonly-${size}`}
          label={`Read-only inline — ${size}`}
          size={size}
          value="2"
          onChange={() => {}}
          labelInline
          readOnly
        >
          {selectOptions}
        </Select>
      ))}
      {sizes.map((size) => (
        <Select
          key={`inline-disabled-${size}`}
          {...sharedSelectProps}
          name={`inline-disabled-${size}`}
          id={`inline-disabled-${size}`}
          label={`Disabled inline — ${size}`}
          size={size}
          value="3"
          onChange={() => {}}
          labelInline
          disabled
        >
          {selectOptions}
        </Select>
      ))}
    </Box>
  );
};
DropdownInline.storyName = "Dropdown: inline";

const subtleSelectOptions = [
  <Option
    key="subtle-option-selected"
    text="Selected option>"
    value="selected"
  />,
  <Option key="subtle-option-alt" text="Option 2" value="option-2" />,
  <Option key="subtle-option-extra" text="Option 3" value="option-3" />,
  <Option key="subtle-option-4" text="Option 4" value="option-4" />,
  <Option key="subtle-option-5" text="Option 5" value="option-5" />,
  <Option key="subtle-option-6" text="Option 6" value="option-6" />,
];

export const DropdownSubtle = () => {
  const [value, setValue] = useState("selected");

  return (
    <Box p={4}>
      <Box
        p={4}
        display="grid"
        gridTemplateColumns="repeat(auto-fit, minmax(280px, 1fr))"
        gap="24px 16px"
      >
        {sizes.map((size) => (
          <Select
            key={`subtle-default-${size}`}
            name={`subtle-default-${size}`}
            id={`subtle-default-${size}`}
            label={`Subtle — ${size}`}
            size={size}
            variant="subtle"
            prefix={testPrefix}
            value={value}
            onChange={(event) => setValue(event.target.value)}
          >
            {subtleSelectOptions}
          </Select>
        ))}
        {sizes.map((size) => (
          <Select
            key={`subtle-disabled-${size}`}
            name={`subtle-disabled-${size}`}
            id={`subtle-disabled-${size}`}
            label={`Subtle disabled — ${size}`}
            size={size}
            variant="subtle"
            prefix={testPrefix}
            value="selected"
            onChange={() => {}}
            disabled
          >
            {subtleSelectOptions}
          </Select>
        ))}
      </Box>
    </Box>
  );
};
DropdownSubtle.storyName = "Dropdown: subtle";

const AllItemPropsSelect = ({
  size = "medium",
}: Pick<SimpleSelectProps, "size">) => {
  const [value, setValue] = useState("2");
  return (
    <Box width={336} flexShrink={0}>
      <Select
        name={`complexCompositions-${size}`}
        id={`complexCompositions-${size}`}
        size={size}
        label={size.charAt(0).toUpperCase() + size.slice(1)}
        inputHint="Hint text"
        required
        prefix="prefix:"
        listMaxHeight={700}
        value={value}
        onChange={(ev) => setValue(ev.target.value)}
      >
        {Array.from({ length: 8 }, (_, index) => {
          const optionNumber = index + 1;
          return (
            <React.Fragment key={optionNumber}>
              {(optionNumber === 1 || optionNumber === 6) && (
                <OptionGroupHeader label="Heading" />
              )}
              <Option
                text={`Option ${optionNumber}`}
                value={String(optionNumber)}
                prefix="prefix:"
                subtext="Subtext"
                divider={optionNumber === 5}
                leading={
                  <>
                    <Portrait size="XS" />
                    <Icon type="placeholder" />
                  </>
                }
              />
            </React.Fragment>
          );
        })}
      </Select>
    </Box>
  );
};

export const AllSizesWithAllItemProps = () => (
  <Box height={950} display="flex" gap="var(--global-space-comp-xl)">
    {(["small", "medium", "large"] as const).map((size) => (
      <AllItemPropsSelect key={size} size={size} />
    ))}
  </Box>
);
AllSizesWithAllItemProps.storyName = "AllSizesWithAllItemProps";
