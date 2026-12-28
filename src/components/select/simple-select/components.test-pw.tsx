import React, { useState } from "react";
import Typography from "../../../components/typography";
import Content from "../../../components/content";
import {
  CustomSelectChangeEvent,
  Select as SimpleSelect,
  Select,
  Option,
  SimpleSelectProps,
  OptionRow,
} from "../../../../src/components/select";
import OptionGroupHeader from "../option-group-header/option-group-header.component";
import Box from "../../box";
import Dialog from "../../dialog";
import Button from "../../button";
import Icon from "../../icon";
import Form from "../../form";

export const SimpleSelectComponent = (props: Partial<SimpleSelectProps>) => {
  const [value, setValue] = useState("");
  function onChangeHandler(event: React.ChangeEvent<HTMLInputElement>) {
    setValue(event.target.value);
  }

  return (
    <SimpleSelect
      label="simple select"
      labelInline
      value={value}
      onChange={onChangeHandler}
      {...props}
    >
      <Option
        id="option1"
        data-element="option1"
        data-role="option1"
        text="Amber"
        value="1"
      />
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
    </SimpleSelect>
  );
};

export const SimpleSelectMultipleColumnsComponent = (
  props: Partial<SimpleSelectProps>,
) => {
  const [value, setValue] = useState("");
  function onChangeHandler(event: React.ChangeEvent<HTMLInputElement>) {
    setValue(event.target.value);
  }

  return (
    <SimpleSelect
      name="withMultipleColumns"
      id="withMultipleColumns"
      label="Clients"
      multiColumn
      value={value}
      onChange={onChangeHandler}
      {...props}
      tableHeader={
        <tr>
          <th>Name</th>
          <th>Surname</th>
          <th>Occupation</th>
        </tr>
      }
    >
      <OptionRow id="1" value="1" text="John Doe">
        <td>John</td>
        <td>Doe</td>
        <td>Welder</td>
      </OptionRow>
      <OptionRow id="2" value="2" text="Joe Vick">
        <td>Joe</td>
        <td>Vick</td>
        <td>Accountant</td>
      </OptionRow>
      <OptionRow
        id="3"
        value="3"
        text="Jane Poe"
        data-component="option-row"
        data-role="option-row"
        data-element="option-row"
      >
        <td>Jane</td>
        <td>Poe</td>
        <td>Accountant</td>
      </OptionRow>
      <OptionRow id="4" value="4" text="Jill Moe">
        <td>Jill</td>
        <td>Moe</td>
        <td>Engineer</td>
      </OptionRow>
      <OptionRow id="5" value="5" text="Bill Zoe">
        <td>Bill</td>
        <td>Zoe</td>
        <td>Astronaut</td>
      </OptionRow>
    </SimpleSelect>
  );
};

export const SimpleSelectObjectAsValueComponent = (
  props: Partial<SimpleSelectProps>,
) => {
  const optionListValues = [
    { id: "Amber", value: 1, text: "Amber" },
    { id: "Black", value: 2, text: "Black" },
    { id: "Blue", value: 3, text: "Blue" },
    { id: "Brown", value: 4, text: "Brown" },
    { id: "Green", value: 5, text: "Green" },
    { id: "Orange", value: 6, text: "Orange" },
    { id: "Pink", value: 7, text: "Pink" },
    { id: "Purple", value: 8, text: "Purple" },
    { id: "Red", value: 9, text: "Red" },
    { id: "White", value: 10, text: "White" },
    { id: "Yellow", value: 11, text: "Yellow" },
  ];

  const [value, setValue] = useState<Record<string, unknown>>(
    optionListValues[4],
  );

  function onChangeHandler(event: React.ChangeEvent<HTMLInputElement>) {
    setValue(event.target.value as unknown as Record<string, unknown>);
  }
  return (
    <SimpleSelect
      id="withObject"
      name="withObject"
      value={value}
      onChange={onChangeHandler}
      {...props}
    >
      {optionListValues.map((option) => (
        <Option key={option.id} text={option.text} value={option} />
      ))}
    </SimpleSelect>
  );
};

export const WithVirtualScrolling = (
  props: Partial<SimpleSelectProps> = {},
) => {
  const [value, setValue] = useState("");
  function onChangeHandler(event: React.ChangeEvent<HTMLInputElement>) {
    setValue(event.target.value);
  }

  return (
    <SimpleSelect
      name="Virtualised"
      id="Virtualised"
      value={value}
      onChange={onChangeHandler}
      label="Choose an option"
      enableVirtualScroll
      virtualScrollOverscan={1}
      {...props}
    >
      {Array(20)
        .fill(undefined)
        .map((_, index) => (
          <Option
            key={`Option-${index + 1}`}
            value={index.toString()}
            text={`Option ${index + 1}`}
          />
        ))}
    </SimpleSelect>
  );
};

export const WithGroupedVirtualScrolling = () => {
  const [value, setValue] = useState("");
  const renderOptions = (start: number, end: number) =>
    Array.from({ length: end - start + 1 }, (_, offset) => {
      const optionNumber = start + offset;
      return (
        <Option
          key={`grouped-option-${optionNumber}`}
          value={String(optionNumber)}
          text={`Grouped option ${optionNumber}`}
          divider
        />
      );
    });

  return (
    <SimpleSelect
      label="Grouped virtual options"
      value={value}
      onChange={(event) => setValue(event.target.value)}
      enableVirtualScroll
      virtualScrollOverscan={1}
    >
      <OptionGroupHeader key="first-group" label="First group" />
      {renderOptions(1, 20)}
      <OptionGroupHeader key="second-group" label="Second group" />
      {renderOptions(21, 40)}
    </SimpleSelect>
  );
};

export const VirtualTypeaheadSelect = () => {
  const [value, setValue] = useState("amber");

  return (
    <Select
      label="Color"
      enableVirtualScroll
      value={value}
      onChange={(event) => setValue(event.target.value as string)}
    >
      <Option text="Amber" value="amber" />
      <Option text="Black" value="black" />
      <Option text="Blue" value="blue" />
    </Select>
  );
};

export const GroupedTypeaheadSelect = () => {
  const [value, setValue] = useState("amber");

  return (
    <Select
      label="Color"
      value={value}
      onChange={(event) => setValue(event.target.value as string)}
    >
      <OptionGroupHeader label="Warm colours" />
      <Option text="Amber" value="amber" />
      <OptionGroupHeader label="Neutral colours" />
      <Option text="Black" value="black" />
    </Select>
  );
};

export const SimpleSelectNestedInDialog = ({
  openOnFocus = false,
  autofocus = false,
}) => {
  const [isOpen, setIsOpen] = useState(true);
  const [value, setValue] = useState("");
  function onChangeHandler(event: React.ChangeEvent<HTMLInputElement>) {
    setValue(event.target.value);
  }

  return (
    <Dialog open={isOpen} onCancel={() => setIsOpen(false)} title="Dialog">
      <SimpleSelect
        openOnFocus={openOnFocus}
        autoFocus={autofocus}
        name="testSelect"
        id="testSelect"
        label="choose an option"
        value={value}
        onChange={onChangeHandler}
      >
        <Option value="opt1" text="red" />
        <Option value="opt2" text="green" />
        <Option value="opt3" text="blue" />
        <Option value="opt4" text="black" />
      </SimpleSelect>
    </Dialog>
  );
};

export const SimpleSelectNestedInDialogWithStickyFooter = () => {
  const [value, setValue] = useState("");

  return (
    <Dialog open>
      <Form
        stickyFooter
        saveButton={<Button buttonType="primary">Accept</Button>}
      >
        <Box mt="40px">
          <SimpleSelect
            name="dialogSelect"
            id="dialogSelect"
            label="Color"
            value={value}
            onChange={(event) => setValue(event.target.value)}
          >
            <Option text="Red" value="red" />
            <Option text="Blue" value="blue" />
            <Option text="Green" value="green" />
            <Option text="Yellow" value="yellow" />
            <Option text="Black" value="black" />
            <Option text="White" value="white" />
          </SimpleSelect>
        </Box>
      </Form>
    </Dialog>
  );
};

export const SelectWithOptionGroupHeader = () => {
  const reportGroup = [
    {
      id: 1,
      title: "There are 2 more options",
      content: "content",
    },
    {
      id: 2,
      title: "There is 1 more below",
      content: "content",
    },
    {
      id: 3,
      title: "This is the last",
      content: "content",
    },
  ];
  const [value, setValue] = useState("");
  function onChangeHandler(event: React.ChangeEvent<HTMLInputElement>) {
    setValue(event.target.value);
  }

  return (
    <Box p={10}>
      <Select
        label="with option group header"
        placeholder="Scroll does not reach the last option"
        value={value}
        onChange={onChangeHandler}
      >
        <OptionGroupHeader label="Scroll does not reach the last option" />
        {reportGroup.map(({ id, title, content }) => {
          return (
            <Option key={id} value={title} tabIndex={0} text={title}>
              <Content title={title}>
                <Typography>{content}</Typography>
              </Content>
            </Option>
          );
        })}
      </Select>
    </Box>
  );
};

export const SelectionConfirmed = () => {
  const [value, setValue] = useState("");
  const [confirmedSelection, setConfirmedSelection] = useState("");
  const handleChange = (event: CustomSelectChangeEvent) => {
    setValue(event.target.value);
    if (event.selectionConfirmed) {
      setConfirmedSelection(event.target.value);
    }
  };
  return (
    <>
      <Select
        name="testing"
        value={value}
        onChange={handleChange}
        openOnFocus
        label="Test"
        placeholder=" "
      >
        <Option value="1" text="One" />
        <Option value="2" text="Two" />
        <Option value="3" text="Three" />
        <Option value="4" text="Four" />
        <Option value="5" text="Five" />
        <Option value="6" text="Six" />
        <Option value="7" text="Seven" />
        <Option value="8" text="Eight" />
        <Option value="9" text="Nine" />
      </Select>

      {confirmedSelection ? (
        <span data-element={`confirmed-selection-${confirmedSelection}`}>
          {confirmedSelection}
        </span>
      ) : null}
    </>
  );
};

export const SelectionConfirmedManyOptions = () => {
  const [value, setValue] = useState("");
  const [confirmedSelection, setConfirmedSelection] = useState("");
  const handleChange = (event: CustomSelectChangeEvent) => {
    setValue(event.target.value);
    if (event.selectionConfirmed) {
      setConfirmedSelection(event.target.value);
    }
  };
  return (
    <>
      <Select
        name="testing"
        value={value}
        onChange={handleChange}
        openOnFocus
        label="Test"
        placeholder=" "
      >
        {Array.from({ length: 20 }, (_, index) => (
          <Option
            key={index + 1}
            value={`${index + 1}`}
            text={`Option ${index + 1}`}
          />
        ))}
      </Select>

      <Button data-role="next-focusable">Next</Button>

      {confirmedSelection ? (
        <span data-element={`confirmed-selection-${confirmedSelection}`}>
          {confirmedSelection}
        </span>
      ) : null}
    </>
  );
};

export const SimpleSelectControlled = () => {
  const [value, setValue] = useState("5");
  function onChangeHandler(event: React.ChangeEvent<HTMLInputElement>) {
    setValue(event.target.value);
  }
  function clearValue() {
    setValue("");
  }
  return (
    <>
      <Button onClick={clearValue} mb={2}>
        clear
      </Button>
      <Select
        id="controlled"
        name="controlled"
        value={value}
        onChange={onChangeHandler}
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
    </>
  );
};

export const WithObjectAsValue = () => {
  const optionListValues = [
    { id: "Amber", value: 1, text: "Amber" },
    { id: "Black", value: 2, text: "Black" },
    { id: "Blue", value: 3, text: "Blue" },
    { id: "Brown", value: 4, text: "Brown" },
    { id: "Green", value: 5, text: "Green" },
    { id: "Orange", value: 6, text: "Orange" },
    { id: "Pink", value: 7, text: "Pink" },
    { id: "Purple", value: 8, text: "Purple" },
    { id: "Red", value: 9, text: "Red" },
    { id: "White", value: 10, text: "White" },
    { id: "Yellow", value: 11, text: "Yellow" },
  ];

  const [value, setValue] = useState<Record<string, unknown>>(
    optionListValues[4],
  );

  function onChangeHandler(event: React.ChangeEvent<HTMLInputElement>) {
    if (typeof event.target.value === "object") {
      setValue(event.target.value);
    }
  }
  function clearValue() {
    setValue({});
  }
  return (
    <>
      <Button onClick={clearValue} mb={2}>
        clear
      </Button>
      <Select
        id="with-object"
        name="with-object"
        value={value}
        onChange={onChangeHandler}
        label="color"
      >
        {optionListValues.map((option) => (
          <Option key={option.id} text={option.text} value={option} />
        ))}
      </Select>
    </>
  );
};

export const ListWidth = ({
  listPlacement,
  listWidth,
  margin,
}: Partial<SimpleSelectProps>) => {
  const [value, setValue] = useState("");
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setValue(event.target.value);
  };

  return (
    <Box width="200px" margin={margin}>
      <Select
        label="label"
        value={value}
        onChange={handleChange}
        listPlacement={listPlacement}
        listWidth={listWidth}
      >
        <Option text="Amber" value="1" />
        <Option text="Black" value="2" />
        <Option text="Blue" value="3" />
      </Select>
    </Box>
  );
};

export const ComplexCustomChildren = () => {
  return (
    <Box height={220}>
      <Select
        mb={0}
        key="key"
        id="id"
        label="Select"
        aria-label="aria label"
        name="name"
        value="value"
        isLoading={false}
        readOnly={false}
        placeholder="placeholder"
        onChange={() => {}}
        onOpen={() => {}}
        onListScrollBottom={() => {}}
      >
        <Option>
          <Box
            width="100%"
            display="flex"
            alignItems="center"
            justifyContent="center"
            mt={2}
            mb={3}
            flexDirection="column"
            as="span"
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
  );
};

export const WithWrappingOptions = ({
  optionSet,
  grouped = false,
  ...props
}: Partial<SimpleSelectProps> & {
  optionSet: "allLong" | "mixed" | "customContent";
  grouped?: boolean;
}) => {
  const [value, setValue] = useState("");
  const options = Array.from(
    { length: optionSet === "allLong" ? 5 : 20 },
    (_, index) => {
      const isLong = optionSet === "allLong" || index % 3 === 0;
      const text = `Option ${index + 1}${
        isLong && optionSet !== "customContent"
          ? " has a long description which only fits on a single line when the menu is wide"
          : ""
      }`;
      return (
        <Option key={text} text={text} value={String(index + 1)}>
          {optionSet === "customContent" && isLong ? (
            <div style={{ height: 90 }}>{`Option ${index + 1}`}</div>
          ) : undefined}
        </Option>
      );
    },
  );

  return (
    <Box width="200px">
      <SimpleSelect
        label="Wrapping options"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        {...props}
      >
        {grouped
          ? [
              <OptionGroupHeader
                key="first-group"
                label="First group of options with a heading which wraps"
              />,
              ...options.slice(0, 10),
              <OptionGroupHeader
                key="second-group"
                label="Second group of options with a heading which wraps"
              />,
              ...options.slice(10),
            ]
          : options}
      </SimpleSelect>
    </Box>
  );
};
