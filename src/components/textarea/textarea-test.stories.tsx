import React, { useState } from "react";
import { Meta, StoryObj } from "@storybook/react-vite";

import Textarea, { TextareaProps } from ".";
import Dialog from "../dialog";
import Form from "../form";
import Box from "../box";
import Button from "../button/__next__";
import isChromatic from "../../../.storybook/isChromatic";

const meta = {
  id: "textarea-test",
  title: "Components/Textarea/Test",
  component: Textarea,
  parameters: {
    themeProvider: { chromatic: { theme: "sage" } },
  },
  decorators: [
    (Story) => (
      <Box gap={4} display="flex" flexDirection="column">
        <Story />
      </Box>
    ),
  ],
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof Textarea>;

const sizes = ["small", "medium", "large"] as const;

const longText =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Faucibus in ornare quam viverra orci sagittis eu. Pellentesque nec nam aliquam sem et tortor consequat. Nibh sit amet commodo nulla. Cursus metus aliquam eleifend mi. Mi proin sed libero enim sed faucibus turpis in. Ullamcorper velit sed ullamcorper morbi tincidunt ornare massa eget. Est lorem ipsum dolor sit amet consectetur. Morbi enim nunc faucibus a pellentesque sit. Ultrices neque ornare aenean euismod elementum nisi quis eleifend quam. Dapibus ultrices in iaculis nunc sed augue lacus viverra. Feugiat vivamus at augue eget arcu dictum varius. Eget velit aliquet sagittis id consectetur purus ut faucibus. Tincidunt arcu non sodales neque sodales. Ipsum faucibus vitae aliquet nec ullamcorper sit. Faucibus a pellentesque sit amet. Amet porttitor eget dolor morbi non. Arcu non odio euismod lacinia at quis risus sed vulputate. Blandit volutpat maecenas volutpat blandit. Purus ut faucibus pulvinar elementum integer enim neque. Viverra mauris in aliquam sem fringilla ut morbi. Amet mattis vulputate enim nulla aliquet porttitor lacus luctus accumsan. Nibh mauris cursus mattis molestie a. Turpis nunc eget lorem dolor sed viverra ipsum nunc aliquet. Facilisis mauris sit amet massa vitae tortor condimentum lacinia. Consequat mauris nunc congue nisi vitae. Nisl nunc mi ipsum faucibus vitae aliquet nec ullamcorper. Eu facilisis sed odio morbi quis commodo. Ultrices vitae auctor eu augue ut lectus arcu. Ut tellus elementum sagittis vitae et leo duis ut. Sapien eget mi proin sed libero. Dictum non consectetur a erat nam at. Suspendisse interdum consectetur libero id faucibus nisl tincidunt eget nullam. Pretium fusce id velit ut tortor pretium. Donec pretium vulputate sapien nec sagittis aliquam malesuada. Semper quis lectus nulla at volutpat diam.Velit dignissim sodales ut eu sem integer. In massa tempor nec feugiat nisl pretium fusce id. Eu scelerisque felis imperdiet proin fermentum. Amet purus gravida quis blandit. Feugiat in fermentum posuere urna nec tincidunt praesent. Sit amet mauris commodo quis. Lorem sed risus ultricies tristique nulla aliquet enim tortor. Rhoncus aenean vel elit scelerisque mauris pellentesque pulvinar pellentesque. Pellentesque pulvinar pellentesque habitant morbi tristique senectus. Nibh sit amet commodo nulla facilisi nullam vehicula ipsum. Pellentesque elit ullamcorper dignissim cras tincidunt lobortis feugiat. Velit laoreet id donec ultrices tincidunt arcu non sodales neque. A scelerisque purus semper eget duis. Ut faucibus pulvinar elementum integer enim neque. Integer feugiat scelerisque varius morbi enim nunc faucibus a. Amet nulla facilisi morbi tempus iaculis urna id volutpat lacus. Egestas purus viverra accumsan in nisl nisi. Sed turpis tincidunt id aliquet risus feugiat in ante. In mollis nunc sed id semper risus in hendrerit gravida. Faucibus a pellentesque sit amet porttitor eget dolor morbi. Ornare arcu dui vivamus arcu felis bibendum ut. Tempor commodo ullamcorper a lacus vestibulum sed arcu non odio. Lacinia quis vel eros donec ac odio. Amet volutpat consequat mauris nunc congue nisi vitae. Ultrices dui sapien eget mi proin sed. Adipiscing bibendum est ultricies integer quis auctor elit. Sagittis nisl rhoncus mattis rhoncus urna neque. Integer enim neque volutpat ac tincidunt. Curabitur gravida arcu ac tortor dignissim convallis aenean et tortor.";

type ControlledTextareaProps = Omit<TextareaProps, "value" | "onChange"> & {
  value?: string;
};

const ControlledTextarea = ({
  value: initialValue = "",
  ...props
}: ControlledTextareaProps) => {
  const [value, setValue] = useState(initialValue);

  return (
    <Textarea
      {...props}
      value={value}
      onChange={({ target }) => setValue(target.value)}
    />
  );
};

const capitalise = (text: string) =>
  `${text.charAt(0).toUpperCase()}${text.slice(1)}`;

const validationVariants = [
  { suffix: "", props: {} },
  {
    suffix: " + Required + Hint",
    props: { required: true, inputHint: "Hint text" },
  },
];

const renderValidation = (
  type: "error" | "warning",
  extraProps: Partial<TextareaProps> = {},
) => (
  <>
    {sizes.map((size) =>
      validationVariants.map(({ suffix, props }) => (
        <ControlledTextarea
          key={`${size}${suffix}`}
          label={`${capitalise(size)} + ${capitalise(type)}${suffix}`}
          size={size}
          {...{ [type]: `${capitalise(type)} message` }}
          {...props}
          {...extraProps}
        />
      )),
    )}
  </>
);

export const ValidationError: Story = {
  render: () => renderValidation("error"),
};

export const ValidationWarning: Story = {
  render: () => renderValidation("warning"),
};

export const ValidationInlineError: Story = {
  render: () => renderValidation("error", { labelInline: true }),
};

export const ValidationInlineWarning: Story = {
  render: () => renderValidation("warning", { labelInline: true }),
};

export const ValidationMessageBelow: Story = {
  render: () => (
    <>
      {sizes.map((size) => (
        <React.Fragment key={size}>
          <ControlledTextarea
            label={`${capitalise(size)} + Error below`}
            size={size}
            error="Error message"
            validationMessagePositionTop={false}
          />
          <ControlledTextarea
            label={`${capitalise(size)} + Warning below`}
            size={size}
            warning="Warning message"
            validationMessagePositionTop={false}
          />
          <ControlledTextarea
            label={`Inline ${capitalise(size)} + Error below`}
            size={size}
            labelInline
            error="Error message"
            validationMessagePositionTop={false}
          />
        </React.Fragment>
      ))}
    </>
  ),
};

export const Disabled: Story = {
  render: () => (
    <>
      <ControlledTextarea label="Disabled" disabled value="Disabled value" />
      <ControlledTextarea
        label="Disabled + Hint + Required"
        disabled
        required
        inputHint="Hint text"
        placeholder="Placeholder is not shown"
      />
      <ControlledTextarea
        label="Disabled + Character Limit"
        disabled
        characterLimit={20}
        value="Disabled value"
      />
      <ControlledTextarea
        label="Disabled + Icon"
        disabled
        inputIcon="search"
        value="Disabled value"
      />
    </>
  ),
};

export const ReadOnly: Story = {
  render: () => (
    <>
      <ControlledTextarea label="Read Only" readOnly value="Read only value" />
      <ControlledTextarea
        label="Read Only + Hint"
        readOnly
        inputHint="Hint text"
        value="Read only value"
      />
      <ControlledTextarea
        label="Read Only + Icon"
        readOnly
        inputIcon="search"
        value="Read only value"
      />
    </>
  ),
};

export const CharacterLimit: Story = {
  render: () => (
    <>
      {sizes.map((size) => (
        <React.Fragment key={size}>
          <ControlledTextarea
            label={`${capitalise(size)} + Under limit`}
            size={size}
            characterLimit={20}
            value="Under limit"
          />
          <ControlledTextarea
            label={`${capitalise(size)} + Over limit`}
            size={size}
            characterLimit={10}
            value="This value is over the limit"
          />
        </React.Fragment>
      ))}
      <ControlledTextarea
        label="Inline + Character Limit"
        labelInline
        characterLimit={50}
      />
      <ControlledTextarea
        label="Character Limit + Error below"
        characterLimit={10}
        value="This value is over the limit"
        error="Error message"
        validationMessagePositionTop={false}
      />
    </>
  ),
};

export const Resize: Story = {
  render: () => (
    <>
      {(["none", "both", "horizontal", "vertical"] as const).map((resize) => (
        <ControlledTextarea
          key={resize}
          label={`Resize ${resize}`}
          resize={resize}
          value={longText}
        />
      ))}
    </>
  ),
};

export const Dimensions: Story = {
  render: () => (
    <>
      <ControlledTextarea label="Rows 2" rows={2} />
      <ControlledTextarea label="Rows 8" rows={8} />
      <ControlledTextarea label="Min Height 200" minHeight={200} />
      <ControlledTextarea label="Max Width 50%" maxWidth="50%" />
      <ControlledTextarea
        label="Inline + Max Width 50%"
        labelInline
        maxWidth="50%"
      />
    </>
  ),
};

export const Expandable: Story = {
  render: () => (
    <>
      <ControlledTextarea label="Expandable" expandable value={longText} />
      <ControlledTextarea
        label="Expandable + Max Rows 4"
        expandable
        maxRows={4}
        value={longText}
      />
    </>
  ),
};

export const InScrollableContainer: Story = {
  render: function InScrollableContainerRender() {
    const [isOpen, setIsOpen] = useState(true);

    return (
      <Dialog
        open={isOpen}
        onCancel={() => setIsOpen(false)}
        title="Title"
        subtitle="Subtitle"
        size="small"
      >
        <Form
          height="300px"
          leftSideButtons={
            <Button onClick={() => setIsOpen(false)}>Cancel</Button>
          }
          saveButton={
            <Button buttonType="primary" type="submit">
              Save
            </Button>
          }
        >
          <ControlledTextarea value={longText} expandable rows={5} />
        </Form>
      </Dialog>
    );
  },
};

const defaultOpenState = isChromatic();

export const WithExpandableAndRows: Story = {
  render: function WithExpandableAndRowsRender() {
    const [isOpen, setIsOpen] = useState(defaultOpenState);

    return (
      <>
        <Button onClick={() => setIsOpen(true)}>Open Dialog</Button>
        <Dialog
          open={isOpen}
          onCancel={() => setIsOpen(false)}
          title="Title"
          subtitle="Subtitle"
          size="small"
        >
          <Form
            height="300px"
            leftSideButtons={
              <Button onClick={() => setIsOpen(false)}>Cancel</Button>
            }
            saveButton={
              <Button buttonType="primary" type="submit">
                Save
              </Button>
            }
          >
            <ControlledTextarea value="Generic text" expandable rows={11} />
          </Form>
        </Dialog>
      </>
    );
  },
  decorators: [
    (Story) => (
      <Box height="100vh" width="100vw">
        <Story />
      </Box>
    ),
  ],
};

export const AutoFocus: Story = {
  render: () => <ControlledTextarea label="Textarea" autoFocus />,
};
