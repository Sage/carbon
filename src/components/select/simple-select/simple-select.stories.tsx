import React, { useState, useRef, useEffect, useMemo } from "react";
import { Meta, StoryObj } from "@storybook/react-vite";

import {
  Select,
  Option,
  ActionOption,
  OptionGroupHeader,
  CustomSelectChangeEvent,
} from "..";
import Button from "../../button/__next__";
import Dialog from "../../dialog";
import Icon from "../../icon";
import Box from "../../box";
import Typography from "../../typography";
import Portrait from "../../portrait";
import Textbox from "../../textbox";
import generateStyledSystemProps from "../../../../.storybook/utils/styled-system-props";

import SimpleSelect, { SimpleSelectProps } from "./simple-select.component";

const styledSystemProps = generateStyledSystemProps({
  margin: true,
});

const meta: Meta<typeof SimpleSelect> = {
  title: "Select",
  component: SimpleSelect,
  argTypes: {
    ...styledSystemProps,
  },
  parameters: {
    chromatic: {
      disableSnapshot: true,
      theme: "sage",
    },
  },
};

export default meta;
type Story = StoryObj<typeof SimpleSelect>;

const DIALOG_CLOSE_FOCUS_DELAY = 350;

const PLAYGROUND_VIRTUAL_OPTION_COUNT = 10000;

const PlaygroundStory = (args: SimpleSelectProps) => {
  const [value, setValue] = useState(args.value ?? "select");

  useEffect(() => {
    setValue(args.value ?? "select");
  }, [args.value]);

  const virtualOptions = useMemo(() => {
    if (!args.enableVirtualScroll) return null;

    return Array.from(
      { length: PLAYGROUND_VIRTUAL_OPTION_COUNT - 5 },
      (_, index) => {
        const optionNumber = index + 6;
        return (
          <Option
            key={optionNumber}
            text={`Color ${optionNumber}`}
            value={String(optionNumber)}
          />
        );
      },
    );
  }, [args.enableVirtualScroll]);

  return (
    <Box height={500}>
      {args.isLoading && (
        <Typography mb={2}>
          The loading spinner appears at the end of the option list. Scroll down
          to see it.
        </Typography>
      )}
      <Select
        {...args}
        value={value}
        onChange={(ev) => setValue(ev.target.value)}
      >
        <Option text="Select an option" value="select" />
        <Option text="Amber" value="1" />
        <Option text="Black" value="2" />
        <Option text="Blue" value="3" />
        <Option text="Green" value="4" />
        <Option text="Orange" value="5" />
        {virtualOptions}
      </Select>
    </Box>
  );
};

export const Playground: Story = {
  render: (args) => <PlaygroundStory {...args} />,
  args: {
    label: "Color",
    size: "medium",
    variant: "typical",
    disabled: false,
    readOnly: false,
    required: false,
    isLoading: false,
    openOnFocus: false,
    labelInline: false,
    flipEnabled: true,
    enableVirtualScroll: false,
    virtualScrollOverscan: 5,
    typeaheadTimeout: 1500,
    value: "select",
  },
  parameters: {
    controls: {
      include: [
        "validationMessagePositionTop",
        "maxWidth",
        "inputWidth",
        "formattedValue",
        "inputHint",
        "prefix",
        "autoFocus",
        "warning",
        "error",
        "required",
        "value",
        "listMaxHeight",
        "flipEnabled",
        "typeaheadTimeout",
        "virtualScrollOverscan",
        "enableVirtualScroll",
        "labelInline",
        "openOnFocus",
        "isLoading",
        "readOnly",
        "disabled",
        "variant",
        "size",
        "label",
      ],
    },
  },
  argTypes: {
    size: {
      options: ["small", "medium", "large"],
      control: { type: "radio" },
    },
    variant: {
      options: ["typical", "subtle"],
      control: { type: "radio" },
    },
    value: {
      control: { type: "text" },
    },
    error: {
      control: { type: "text" },
    },
    warning: {
      control: { type: "text" },
    },
    inputWidth: {
      control: { type: "range", min: 10, max: 100, step: 10 },
    },
    listMaxHeight: {
      control: { type: "range", min: 80, max: 400, step: 20 },
    },
    typeaheadTimeout: {
      control: { type: "number", min: 0, step: 100 },
    },
    virtualScrollOverscan: {
      control: { type: "number", min: 0, step: 1 },
    },
  },
};
Playground.storyName = "Playground";

const DEMO_LOADING_DELAY = 6000;

export const LazyLoading: Story = () => {
  const preventLoading = useRef(false);
  const loadTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [value, setValue] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [optionList, setOptionList] = useState<React.ReactElement[]>([]);

  useEffect(
    () => () => {
      if (loadTimer.current !== null) clearTimeout(loadTimer.current);
    },
    [],
  );

  function loadList() {
    if (preventLoading.current) {
      return;
    }

    preventLoading.current = true;
    setIsLoading(true);
    loadTimer.current = setTimeout(() => {
      setOptionList([
        <Option text="Amber" value="amber" key="Amber" />,
        <Option text="Black" value="black" key="Black" />,
        <Option text="Blue" value="blue" key="Blue" />,
        <Option text="Brown" value="brown" key="Brown" />,
        <Option text="Green" value="green" key="Green" />,
      ]);
      setIsLoading(false);
      loadTimer.current = null;
    }, DEMO_LOADING_DELAY);
  }

  function reset() {
    if (loadTimer.current !== null) clearTimeout(loadTimer.current);
    loadTimer.current = null;
    setOptionList([]);
    setValue("");
    setIsLoading(true);
    preventLoading.current = false;
  }

  return (
    <Box height={300}>
      <Button onClick={reset} mb={2}>
        Reset
      </Button>
      <Select
        name="lazyLoading"
        id="lazyLoading"
        label="Color"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onOpen={loadList}
        isLoading={isLoading}
      >
        {optionList}
      </Select>
    </Box>
  );
};
LazyLoading.storyName = "Lazy Loading";

const INFINITE_SCROLL_BATCH_SIZE = 20;

export const WithInfiniteScroll: Story = () => {
  const loadTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [value, setValue] = useState("1");
  const [optionCount, setOptionCount] = useState(INFINITE_SCROLL_BATCH_SIZE);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(
    () => () => {
      if (loadTimer.current !== null) clearTimeout(loadTimer.current);
    },
    [],
  );

  function loadMoreOptions() {
    if (loadTimer.current !== null) return;

    setIsLoading(true);
    loadTimer.current = setTimeout(() => {
      setOptionCount((count) => count + INFINITE_SCROLL_BATCH_SIZE);
      setIsLoading(false);
      loadTimer.current = null;
    }, DEMO_LOADING_DELAY);
  }

  function reset() {
    if (loadTimer.current !== null) {
      clearTimeout(loadTimer.current);
      loadTimer.current = null;
    }
    setOptionCount(INFINITE_SCROLL_BATCH_SIZE);
    setValue("1");
    setIsLoading(false);
  }

  return (
    <Box height={400}>
      <Typography mb={2}>
        Scroll to the bottom to load {INFINITE_SCROLL_BATCH_SIZE} more options.
        Currently {optionCount} options loaded.
      </Typography>
      <Button onClick={reset} mb={2}>
        Reset
      </Button>
      <Select
        name="infiniteScroll"
        id="infiniteScroll"
        label="Options"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        enableVirtualScroll={false}
        isLoading={isLoading}
        onListScrollBottom={loadMoreOptions}
      >
        {Array.from({ length: optionCount }, (_, index) => {
          const optionNumber = index + 1;
          return (
            <Option
              key={optionNumber}
              text={`Option ${optionNumber}`}
              value={String(optionNumber)}
            />
          );
        })}
      </Select>
    </Box>
  );
};
WithInfiniteScroll.storyName = "With infinite scroll";

export const Virtualised: Story = () => {
  const [value, setValue] = useState("0");
  return (
    <Box height={320}>
      <Select
        name="virtualised"
        id="virtualised"
        label="choose an option"
        labelInline
        enableVirtualScroll
        virtualScrollOverscan={20}
        value={value}
        onChange={(ev) => setValue(ev.target.value)}
      >
        {Array(10000)
          .fill(undefined)
          .map((_, index) => (
            <Option
              key={`option-${index + 1}`}
              value={`${index}`}
              text={`Option ${index + 1}`}
            />
          ))}
      </Select>
    </Box>
  );
};
Virtualised.storyName = "Virtualised";

export const SelectionConfirmedStory: Story = () => {
  const [selectionConfirmed, setSelectionConfirmed] = useState(false);
  const [value, setValue] = useState("1");
  return (
    <Box height={380}>
      <Typography variant="strong">
        Selection Confirmed:{" "}
        {selectionConfirmed ? (
          <Icon type="tick" bg="primary" color="white" />
        ) : (
          <Icon type="cross" bg="red" color="white" />
        )}
      </Typography>
      <Select
        value={value}
        onChange={(ev: CustomSelectChangeEvent) => {
          setSelectionConfirmed(!!ev.selectionConfirmed);
          setValue(ev.target.value);
        }}
        name="selection confirmed"
        id="selection confirmed"
        label="color"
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
      </Select>
    </Box>
  );
};
SelectionConfirmedStory.storyName = "Selection Confirmed";

const options = ["A", "B", "C", "D", "E"];
const allOptions = ["All"];

export const SelectWithDynamicallyAddedOption: Story = () => {
  const [optionsList, setOptionsList] = useState(options);
  const [currentOption, setCurrentOption] = useState<string | null>("A");
  useEffect(() => {
    if (currentOption && currentOption !== "A") {
      setOptionsList([...allOptions, ...options]);
    }
  }, [currentOption]);
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCurrentOption(e.target.value);
  };
  return (
    <Box height={320}>
      <Select
        label="Choose your option"
        data-role="selector"
        onChange={handleChange}
        value={currentOption || ""}
      >
        {optionsList.map((opt) => (
          <Option
            data-role={`option-${opt}`}
            text={opt}
            value={opt}
            key={opt}
          />
        ))}
      </Select>
    </Box>
  );
};
SelectWithDynamicallyAddedOption.storyName = "Dynamically Adding Options";

export const AddOptionFromDialog: Story = () => {
  const selectRef = useRef<HTMLInputElement>(null);
  const nextOptionId = useRef(4);
  const shouldRestoreSelectFocus = useRef(false);
  const [value, setValue] = useState("option-1");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newOptionLabel, setNewOptionLabel] = useState("");
  const [optionLabelError, setOptionLabelError] = useState("");
  const [optionList, setOptionList] = useState([
    { value: "option-1", text: "Dropdown item 1" },
    { value: "option-2", text: "Dropdown item 2" },
    { value: "option-3", text: "Dropdown item 3" },
  ]);

  useEffect(() => {
    if (dialogOpen || !shouldRestoreSelectFocus.current) return;

    shouldRestoreSelectFocus.current = false;
    const focusTimer = window.setTimeout(
      () => selectRef.current?.focus(),
      DIALOG_CLOSE_FOCUS_DELAY,
    );

    return () => window.clearTimeout(focusTimer);
  }, [dialogOpen]);

  const closeDialogAndFocusSelect = () => {
    setOptionLabelError("");
    shouldRestoreSelectFocus.current = true;
    setDialogOpen(false);
  };

  const addOption = () => {
    const text = newOptionLabel.trim();
    if (!text) {
      setOptionLabelError("Enter an option label.");
      return;
    }

    const optionValue = `option-${nextOptionId.current}`;
    nextOptionId.current += 1;
    setOptionList((currentOptions) => [
      ...currentOptions,
      { value: optionValue, text },
    ]);
    setNewOptionLabel("");
    closeDialogAndFocusSelect();
  };

  return (
    <Box height={300}>
      <Select
        ref={selectRef}
        name="addOption"
        id="addOption"
        label="Object"
        required
        value={value}
        onChange={(event) => setValue(event.target.value)}
      >
        <ActionOption
          value="add-option"
          text="Add an option"
          leading={<Icon type="add" />}
          onClick={() => setDialogOpen(true)}
        />
        {optionList.map((option) => (
          <Option key={option.value} {...option} />
        ))}
      </Select>

      <Dialog
        open={dialogOpen}
        onCancel={closeDialogAndFocusSelect}
        restoreFocusOnClose={false}
        title="Add an option"
        footer={
          <Box display="flex" justifyContent="flex-end" gap={1}>
            <Button variantType="subtle" onClick={closeDialogAndFocusSelect}>
              Cancel
            </Button>
            <Button onClick={addOption}>Add</Button>
          </Box>
        }
      >
        <Textbox
          autoFocus
          label="Option label"
          value={newOptionLabel}
          error={optionLabelError || undefined}
          onChange={(event) => {
            setNewOptionLabel(event.target.value);
            setOptionLabelError("");
          }}
        />
      </Dialog>
    </Box>
  );
};
AddOptionFromDialog.storyName = "Add Option From Dialog";

export const ComplexCompositions: Story = () => {
  const [value, setValue] = useState("1");
  return (
    <Box height={500}>
      <Select
        name="complexCompositions"
        id="complexCompositions"
        label="Option compositions"
        listMaxHeight={400}
        value={value}
        onChange={(ev) => setValue(ev.target.value)}
      >
        <Option
          text="Option with an icon"
          value="1"
          leading={<Icon type="favourite" />}
        />
        <Option text="Option with a divider" value="2" divider />
        <OptionGroupHeader label="Option heading" />
        <Option text="Option with a prefix" value="3" prefix="New " />
        <Option
          text="Option with subtext"
          value="4"
          subtext="Some helpful subtext"
        />
        <Option
          text="Option with an icon and portrait"
          value="5"
          leading={
            <>
              <Icon type="individual" />
              <Portrait initials="JD" size="XS" />
            </>
          }
        />
      </Select>
    </Box>
  );
};
ComplexCompositions.storyName = "Complex Compositions";

const animals = [
  {
    id: "red-panda",
    name: "Red panda",
    habitat: "Temperate forests",
    diet: "Bamboo and fruit",
  },
  {
    id: "sea-turtle",
    name: "Green sea turtle",
    habitat: "Tropical oceans",
    diet: "Seagrass and algae",
  },
  {
    id: "snowy-owl",
    name: "Snowy owl",
    habitat: "Arctic tundra",
    diet: "Lemmings and small birds",
  },
];

export const AssociatedData: Story = () => {
  const [animalId, setAnimalId] = useState("red-panda");

  return (
    <Box height={300}>
      <Select
        name="associatedAnimal"
        id="associatedAnimal"
        label="Animal"
        value={animalId}
        onChange={(event) => setAnimalId(event.target.value)}
      >
        {animals.map((animal) => (
          <Option
            key={animal.id}
            value={animal.id}
            text={animal.name}
            subtext={`${animal.habitat} · Diet: ${animal.diet}`}
          />
        ))}
      </Select>
    </Box>
  );
};
AssociatedData.storyName = "Associated Data Without a Table";

export const GroupedAssociatedData: Story = () => {
  const [value, setValue] = useState("forest");

  return (
    <Box height={300}>
      <Select
        name="associatedHabitat"
        id="associatedHabitat"
        label="Habitat"
        value={value}
        onChange={(event) => setValue(event.target.value)}
      >
        <OptionGroupHeader label="Land" />
        <Option
          value="forest"
          text="Forest"
          subtext="Woodland and tree cover"
        />
        <Option
          value="grassland"
          text="Grassland"
          subtext="Open plains and meadows"
        />
        <OptionGroupHeader label="Water" />
        <Option value="ocean" text="Ocean" subtext="Saltwater habitats" />
        <Option
          value="wetland"
          text="Wetland"
          subtext="Marshes and shallow water"
        />
      </Select>
    </Box>
  );
};
GroupedAssociatedData.storyName = "Grouped Associated Data";
