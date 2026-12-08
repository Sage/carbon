import React, { useEffect, useState } from "react";
import { Meta, StoryObj } from "@storybook/react-vite";

import I18nProvider from "../i18n-provider";
import generateStyledSystemProps from "../../../.storybook/utils/styled-system-props";

import Box from "../box";
import Textbox from ".";

const styledSystemProps = generateStyledSystemProps({
  margin: true,
});

const meta: Meta<typeof Textbox> = {
  title: "Textbox",
  component: Textbox,
  parameters: {
    themeProvider: { chromatic: { theme: "sage" } },
    chromatic: {
      disableSnapshot: true,
    },
  },
  argTypes: {
    ...styledSystemProps,
  },
};

export default meta;
type Story = StoryObj<typeof Textbox>;

export const Playground: Story = {
  render: (args) => {
    const [value, setValue] = useState(args.value);

    useEffect(() => {
      setValue(args.value);
    }, [args.value]);

    return (
      <Textbox
        {...args}
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
    );
  },
  args: {
    label: "Textbox",
    value: "",
    placeholder: "Textbox",
    inputHint: "Hint text (optional).",
    prefix: undefined,
    characterLimit: undefined,
    size: "medium",
    disabled: false,
    readOnly: false,
    required: false,
    labelInline: false,
    inputWidth: undefined,
    maxWidth: undefined,
  },
};
Playground.storyName = "Playground";

export const CharacterCounterTranslations: Story = () => {
  const [state, setState] = useState("Textbox");
  const setValue = ({ target }: React.ChangeEvent<HTMLInputElement>) => {
    setState(target.value);
  };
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
      <Textbox
        label="Textbox"
        inputHint="Texte de l'indice (facultatif)."
        value={state}
        onChange={setValue}
        characterLimit={10}
      />
    </I18nProvider>
  );
};
CharacterCounterTranslations.storyName = "Character Counter Translations";

export const Sizes: Story = () => {
  const [smallState, setSmallState] = useState("");
  const [mediumState, setMediumState] = useState("");
  const [largeState, setLargeState] = useState("");
  const setValue = (
    { target }: React.ChangeEvent<HTMLInputElement>,
    size: string,
  ) => {
    if (size === "small") setSmallState(target.value);
    else if (size === "medium") setMediumState(target.value);
    else if (size === "large") setLargeState(target.value);
  };
  return (
    <Box>
      <Textbox
        key={`Textbox - small`}
        label={`Textbox - small`}
        value={smallState}
        size={"small"}
        mb={2}
        onChange={(e) => setValue(e, "small")}
        placeholder="Textbox"
      />

      <Textbox
        key={`Textbox - medium`}
        label={`Textbox - medium`}
        value={mediumState}
        size={"medium"}
        mb={2}
        onChange={(e) => setValue(e, "medium")}
        placeholder="Textbox"
      />

      <Textbox
        key={`Textbox - large`}
        label={`Textbox - large`}
        value={largeState}
        size={"large"}
        mb={2}
        onChange={(e) => setValue(e, "large")}
        placeholder="Textbox"
      />
    </Box>
  );
};
Sizes.storyName = "Sizes";
