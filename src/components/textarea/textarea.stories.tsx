import React, { useState } from "react";
import { Meta, StoryObj } from "@storybook/react-vite";

import generateStyledSystemProps from "../../../.storybook/utils/styled-system-props";
import I18nProvider from "../i18n-provider";

import Textarea from ".";

const styledSystemProps = generateStyledSystemProps({
  margin: true,
});

const deprecatedProps = [
  "adaptiveLabelBreakpoint",
  "align",
  "as",
  "borderRadius",
  "children",
  "fieldHelp",
  "helpAriaLabel",
  "hideBorders",
  "info",
  "inputBorderRadius",
  "isOptional",
  "labelAlign",
  "labelHelp",
  "labelSpacing",
  "labelWidth",
  "tooltipPosition",
  "validationIconId",
  "validationOnLabel",
] as const;

const disabledControls = Object.fromEntries(
  deprecatedProps.map((prop) => [prop, { control: false }]),
);

const meta: Meta<typeof Textarea> = {
  id: "textarea",
  title: "Components/Textarea",
  component: Textarea,
  parameters: {
    chromatic: {
      disableSnapshot: true,
    },
  },
  argTypes: {
    ...styledSystemProps,
    ...disabledControls,
    value: {
      control: false,
    },
    onChange: {
      control: false,
    },
    size: {
      options: ["small", "medium", "large"],
      control: { type: "radio" },
    },
    resize: {
      options: ["none", "both", "horizontal", "vertical"],
      control: { type: "radio" },
    },
    error: {
      control: "text",
    },
    warning: {
      control: "text",
    },
    characterLimit: {
      control: "number",
    },
    rows: {
      control: "number",
    },
    maxRows: {
      control: "number",
    },
    minHeight: {
      control: "number",
    },
    maxWidth: {
      control: "text",
    },
    inputWidth: {
      control: "number",
    },
    inputIcon: {
      options: ["none", "search", "edit", "info"],
      mapping: {
        none: undefined,
        search: "search",
        edit: "edit",
        info: "info",
      },
      control: { type: "radio" },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Textarea>;

export const Playground: Story = {
  render: ({ ...args }) => {
    const [value, setValue] = useState("");

    return (
      <Textarea
        {...args}
        value={value}
        onChange={({ target }) => setValue(target.value)}
      />
    );
  },
  args: {
    label: "Textarea",
    inputHint: "Hint text (optional).",
    placeholder: "",
    size: "medium",
    labelInline: false,
    required: false,
    disabled: false,
    readOnly: false,
    expandable: false,
    resize: "none",
    characterLimit: undefined,
    rows: undefined,
    maxRows: undefined,
    minHeight: undefined,
    maxWidth: undefined,
    inputWidth: undefined,
    error: undefined,
    warning: undefined,
    validationMessagePositionTop: true,
    inputIcon: undefined,
  },
};

export const CharacterLimitWithTranslations: Story = {
  render: ({ ...args }) => {
    const [value, setValue] = useState("");

    return (
      <I18nProvider
        locale={{
          locale: () => "fr-FR",
          characterCount: {
            charactersLeft: (count, formattedCount) =>
              count === 1
                ? `${formattedCount} caractère restant`
                : `${formattedCount} caractères restants`,
            tooManyCharacters: (count, formattedCount) =>
              count === 1
                ? `${formattedCount} caractère de trop`
                : `${formattedCount} caractères de trop`,
            visuallyHiddenHint: (formattedCount) =>
              `Vous pouvez saisir jusqu'à ${formattedCount} caractères`,
          },
        }}
      >
        <Textarea
          label="Textarea"
          inputHint="Texte de l'indice (facultatif)."
          expandable
          characterLimit={50}
          {...args}
          value={value}
          onChange={({ target }) => setValue(target.value)}
        />
      </I18nProvider>
    );
  },
};
