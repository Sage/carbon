import React, { useState } from "react";
import { action } from "storybook/actions";

import {
  ActionPopover,
  ActionPopoverDivider,
  ActionPopoverItem,
  ActionPopoverMenu,
  ActionPopoverProps,
  ActionPopoverMenuButton,
} from ".";
import {
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableHeader,
  TableCell,
} from "../table";
import Box from "../box";
import { FlexTileCell, FlexTileContainer, Tile } from "../tile";
import Typography from "../typography";
import Dialog from "../dialog";

export default {
  id: "action-popover-test",
  title: "Components/Action Popover/Test",
  includeStories: [
    "Default",
    "HrefItemsBasic",
    "LongMenuExample",
    "WithAriaAttributes",
    "WithoutDefaultAriaLabel",
    "ActionPopoverClick",
    "ActionPopoverSubmenuClick",
    "TestParentOverflow",
    "ActionPopoverNestedInDialog",
  ],
  parameters: {
    info: { disable: true },
    chromatic: {
      disableSnapshot: true,
    },
  },
};

export const ActionPopoverNestedInDialog = () => {
  const [isOpen, setIsOpen] = useState(true);
  return (
    <Dialog open={isOpen} onCancel={() => setIsOpen(false)} title="Dialog">
      <ActionPopover>
        <ActionPopoverItem icon="email" onClick={() => {}}>
          Email Invoice
        </ActionPopoverItem>
        <ActionPopoverDivider />
        <ActionPopoverItem onClick={() => {}} icon="delete">
          Delete
        </ActionPopoverItem>
      </ActionPopover>{" "}
    </Dialog>
  );
};
ActionPopoverNestedInDialog.storyName = "Action Popover Nested in Dialog";

export const HrefItemsBasic = () => (
  <ActionPopover>
    <ActionPopoverItem href="http://www.sage.com">
      Item with href
    </ActionPopoverItem>
    <ActionPopoverItem
      href="data:text/plain;charset=utf-8,Hello%20world"
      download
    >
      Item with href and download
    </ActionPopoverItem>
  </ActionPopover>
);

export const Default = () => {
  const submenu = (
    <ActionPopoverMenu>
      <ActionPopoverItem onClick={action("sub menu 1")}>
        Sub Menu 1
      </ActionPopoverItem>
      <ActionPopoverItem onClick={action("sub menu 2")}>
        Sub Menu 2
      </ActionPopoverItem>
      <ActionPopoverItem disabled onClick={action("sub menu 3")}>
        Sub Menu 3
      </ActionPopoverItem>
    </ActionPopoverMenu>
  );
  const submenuWithIcons = (
    <ActionPopoverMenu>
      <ActionPopoverItem icon="graph" onClick={action("sub menu 1")}>
        Sub Menu 1
      </ActionPopoverItem>
      <ActionPopoverItem icon="add" onClick={action("sub menu 2")}>
        Sub Menu 2
      </ActionPopoverItem>
      <ActionPopoverItem icon="print" disabled onClick={action("sub menu 3")}>
        Sub Menu 3
      </ActionPopoverItem>
    </ActionPopoverMenu>
  );
  return (
    <div style={{ marginTop: "40px", height: "275px" }}>
      <Table isZebraStriped>
        <TableHead>
          <TableRow id="header-row">
            <TableHeader>First Name</TableHeader>
            <TableHeader>Last Name</TableHeader>
            <TableHeader>Options</TableHeader>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow id="row-1">
            <TableCell>John</TableCell>
            <TableCell>Doe</TableCell>
            <TableCell>
              <ActionPopover
                onOpen={action("popover opened")}
                onClose={action("popover closed")}
              >
                <ActionPopoverItem
                  disabled
                  icon="graph"
                  submenu={submenu}
                  onClick={action("email")}
                >
                  Business
                </ActionPopoverItem>
                <ActionPopoverItem icon="email" onClick={action("email")}>
                  Email Invoice
                </ActionPopoverItem>
                <ActionPopoverItem
                  icon="print"
                  onClick={action("print")}
                  submenu={submenu}
                >
                  Print Invoice
                </ActionPopoverItem>
                <ActionPopoverItem
                  icon="pdf"
                  submenu={submenu}
                  onClick={action("pdf")}
                >
                  Download PDF
                </ActionPopoverItem>
                <ActionPopoverItem icon="csv" onClick={action("csv")}>
                  Download CSV
                </ActionPopoverItem>
                <ActionPopoverDivider />
                <ActionPopoverItem icon="delete" onClick={action("delete")}>
                  Delete
                </ActionPopoverItem>
              </ActionPopover>
            </TableCell>
          </TableRow>
          <TableRow id="row-2">
            <TableCell>Jane</TableCell>
            <TableCell>Smith</TableCell>
            <TableCell>
              <ActionPopover>
                <ActionPopoverItem icon="csv" onClick={action("csv")}>
                  Download CSV
                </ActionPopoverItem>
              </ActionPopover>
            </TableCell>
          </TableRow>
          <TableRow id="row-3">
            <TableCell>Bob</TableCell>
            <TableCell>Jones</TableCell>
            <TableCell>
              <ActionPopover>
                <ActionPopoverItem
                  icon="csv"
                  submenu={submenuWithIcons}
                  onClick={action("csv")}
                >
                  Download CSV
                </ActionPopoverItem>
              </ActionPopover>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  );
};

Default.storyName = "default";

export const ActionPopoverCustom = ({ ...props }) => {
  const submenu = (
    <ActionPopoverMenu>
      <ActionPopoverItem data-element="submenu1" {...props}>
        Sub Menu 1
      </ActionPopoverItem>
      <ActionPopoverItem {...props}>Sub Menu 2</ActionPopoverItem>
      <ActionPopoverItem disabled>Sub Menu 3</ActionPopoverItem>
    </ActionPopoverMenu>
  );

  const submenuWithIcons = (
    <ActionPopoverMenu>
      <ActionPopoverItem icon="graph">Sub Menu 1</ActionPopoverItem>
      <ActionPopoverItem icon="add">Sub Menu 2</ActionPopoverItem>
      <ActionPopoverItem icon="print" disabled>
        Sub Menu 3
      </ActionPopoverItem>
    </ActionPopoverMenu>
  );

  return (
    <div
      style={{
        marginTop: "40px",
        height: "275px",
      }}
    >
      <Table isZebraStriped>
        <TableHead>
          <TableRow id="header-row-custom-popover">
            <TableHeader>First Name</TableHeader>
            <TableHeader>Last Name</TableHeader>
            <TableHeader>Options</TableHeader>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow id="row-1-custom-popover">
            <TableCell>John</TableCell>
            <TableCell>Doe</TableCell>
            <TableCell>
              <ActionPopover>
                <ActionPopoverItem
                  disabled
                  icon="graph"
                  submenu={submenu}
                  {...props}
                >
                  Business
                </ActionPopoverItem>
                <ActionPopoverItem icon="email" {...props}>
                  Email Invoice
                </ActionPopoverItem>
                <ActionPopoverItem icon="print" {...props} submenu={submenu}>
                  Print Invoice
                </ActionPopoverItem>
                <ActionPopoverItem icon="pdf" {...props} submenu={submenu}>
                  Download PDF
                </ActionPopoverItem>
                <ActionPopoverItem icon="csv" {...props}>
                  Download CSV
                </ActionPopoverItem>
                <ActionPopoverDivider />
                <ActionPopoverItem icon="delete" {...props}>
                  Delete
                </ActionPopoverItem>
              </ActionPopover>
            </TableCell>
          </TableRow>
          <TableRow id="row-2-custom-popover">
            <TableCell>Jane</TableCell>
            <TableCell>Smith</TableCell>
            <TableCell>
              <ActionPopover>
                <ActionPopoverItem
                  download
                  {...props}
                  icon="download"
                  href="example-img.jpg"
                >
                  Download
                </ActionPopoverItem>
              </ActionPopover>
            </TableCell>
          </TableRow>
          <TableRow id="row-3-custom-popover">
            <TableCell>Bob</TableCell>
            <TableCell>Jones</TableCell>
            <TableCell>
              <ActionPopover>
                <ActionPopoverItem
                  icon="csv"
                  {...props}
                  submenu={submenuWithIcons}
                >
                  Download CSV
                </ActionPopoverItem>
              </ActionPopover>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  );
};

export const ActionPopoverWithProps = ({ ...props }) => {
  return (
    <div
      style={{
        height: "250px",
      }}
    >
      <Table>
        <TableHead>
          <TableRow id="header-row-action-popover">
            <TableHeader>First Name</TableHeader>
            <TableHeader>Last Name</TableHeader>
            <TableHeader>Third Column</TableHeader>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow id="row-1-action-popover">
            <TableCell>John</TableCell>
            <TableCell>Doe</TableCell>
            <TableCell>
              <ActionPopover {...props}>
                <ActionPopoverItem
                  data-element="menu-item1"
                  icon="email"
                  disabled
                  onClick={() => {}}
                >
                  Email Invoice
                </ActionPopoverItem>
                <ActionPopoverDivider />
                <ActionPopoverItem
                  data-element="menu-item2"
                  onClick={() => {}}
                  icon="delete"
                >
                  Delete
                </ActionPopoverItem>
              </ActionPopover>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  );
};

export const ActionPopoverWithNoIconsOrSubmenus = ({ ...props }) => (
  <ActionPopover {...props}>
    <ActionPopoverItem onClick={() => {}}>Business</ActionPopoverItem>
    <ActionPopoverItem onClick={() => {}}>Email Invoice</ActionPopoverItem>
    <ActionPopoverItem onClick={() => {}}>Print Invoice</ActionPopoverItem>
    <ActionPopoverItem onClick={() => {}}>Download PDF</ActionPopoverItem>
    <ActionPopoverItem onClick={() => {}}>Download CSV</ActionPopoverItem>
    <ActionPopoverDivider />
    <ActionPopoverItem onClick={() => {}}>Delete</ActionPopoverItem>
    <ActionPopoverItem onClick={() => {}}>Return Home</ActionPopoverItem>
  </ActionPopover>
);

export const ActionPopoverWithSomeSubmenusAndNoIcons = ({ ...props }) => {
  const submenu = (
    <ActionPopoverMenu>
      <ActionPopoverItem data-element="submenu1" icon="bin" onClick={() => {}}>
        Sub Menu 1
      </ActionPopoverItem>
      <ActionPopoverItem data-element="submenu2" onClick={() => {}}>
        Sub Menu 2
      </ActionPopoverItem>
      <ActionPopoverItem data-element="submenu3" onClick={() => {}}>
        Sub Menu 3
      </ActionPopoverItem>
      <ActionPopoverItem data-element="submenu4" onClick={() => {}}>
        Sub Menu 4
      </ActionPopoverItem>
    </ActionPopoverMenu>
  );

  return (
    <ActionPopover {...props}>
      <ActionPopoverItem onClick={() => {}}>Business</ActionPopoverItem>
      <ActionPopoverItem onClick={() => {}} submenu={submenu}>
        Email Invoice
      </ActionPopoverItem>
      <ActionPopoverItem onClick={() => {}}>Print Invoice</ActionPopoverItem>
      <ActionPopoverItem onClick={() => {}}>Download PDF</ActionPopoverItem>
      <ActionPopoverItem onClick={() => {}} submenu={submenu}>
        Download CSV
      </ActionPopoverItem>
      <ActionPopoverDivider />
      <ActionPopoverItem onClick={() => {}} submenu={submenu}>
        Delete
      </ActionPopoverItem>
      <ActionPopoverItem onClick={() => {}} submenu={submenu}>
        Return Home
      </ActionPopoverItem>
    </ActionPopover>
  );
};

export const ActionPopoverWithSubmenusAndNoIcons = ({ ...props }) => {
  const submenu = (
    <ActionPopoverMenu>
      <ActionPopoverItem data-element="submenu1" icon="bin" onClick={() => {}}>
        Sub Menu 1
      </ActionPopoverItem>
      <ActionPopoverItem data-element="submenu2" onClick={() => {}}>
        Sub Menu 2
      </ActionPopoverItem>
      <ActionPopoverItem data-element="submenu3" onClick={() => {}}>
        Sub Menu 3
      </ActionPopoverItem>
      <ActionPopoverItem data-element="submenu4" onClick={() => {}}>
        Sub Menu 4
      </ActionPopoverItem>
    </ActionPopoverMenu>
  );

  return (
    <ActionPopover {...props}>
      <ActionPopoverItem onClick={() => {}} submenu={submenu}>
        Business
      </ActionPopoverItem>
      <ActionPopoverItem onClick={() => {}} submenu={submenu}>
        Email Invoice
      </ActionPopoverItem>
      <ActionPopoverItem onClick={() => {}} submenu={submenu}>
        Print Invoice
      </ActionPopoverItem>
      <ActionPopoverItem onClick={() => {}} submenu={submenu}>
        Download PDF
      </ActionPopoverItem>
      <ActionPopoverItem onClick={() => {}} submenu={submenu}>
        Download CSV
      </ActionPopoverItem>
      <ActionPopoverDivider />
      <ActionPopoverItem onClick={() => {}} submenu={submenu}>
        Delete
      </ActionPopoverItem>
      <ActionPopoverItem onClick={() => {}} submenu={submenu}>
        Return Home
      </ActionPopoverItem>
    </ActionPopover>
  );
};
export const ActionPopoverWithIconsAndNoSubmenus = ({ ...props }) => (
  <ActionPopover {...props}>
    <ActionPopoverItem icon="graph" onClick={() => {}}>
      Business
    </ActionPopoverItem>
    <ActionPopoverItem icon="email" onClick={() => {}}>
      Email Invoice
    </ActionPopoverItem>
    <ActionPopoverItem icon="print" onClick={() => {}}>
      Print Invoice
    </ActionPopoverItem>
    <ActionPopoverItem icon="pdf" onClick={() => {}}>
      Download PDF
    </ActionPopoverItem>
    <ActionPopoverItem icon="csv" onClick={() => {}}>
      Download CSV
    </ActionPopoverItem>
    <ActionPopoverDivider />
    <ActionPopoverItem icon="delete" onClick={() => {}}>
      Delete
    </ActionPopoverItem>
    <ActionPopoverItem icon="home" onClick={() => {}}>
      Return Home
    </ActionPopoverItem>
  </ActionPopover>
);

export const ActionPopoverWithSubmenusAndIcons = ({ ...props }) => {
  const submenu = (
    <ActionPopoverMenu>
      <ActionPopoverItem icon="bin" onClick={() => {}}>
        Sub Menu 1
      </ActionPopoverItem>
      <ActionPopoverItem onClick={() => {}}>Sub Menu 2</ActionPopoverItem>
      <ActionPopoverItem onClick={() => {}}>Sub Menu 3</ActionPopoverItem>
      <ActionPopoverItem onClick={() => {}}>Sub Menu 4</ActionPopoverItem>
    </ActionPopoverMenu>
  );

  return (
    <ActionPopover {...props}>
      <ActionPopoverItem
        data-element="menu-item1"
        icon="graph"
        onClick={() => {}}
        submenu={submenu}
      >
        Business
      </ActionPopoverItem>
      <ActionPopoverItem icon="email" onClick={() => {}} submenu={submenu}>
        Email Invoice
      </ActionPopoverItem>
      <ActionPopoverItem icon="print" onClick={() => {}} submenu={submenu}>
        Print Invoice
      </ActionPopoverItem>
      <ActionPopoverItem icon="pdf" onClick={() => {}} submenu={submenu}>
        Download PDF
      </ActionPopoverItem>
      <ActionPopoverItem icon="csv" onClick={() => {}} submenu={submenu}>
        Download CSV
      </ActionPopoverItem>
      <ActionPopoverDivider />
      <ActionPopoverItem icon="delete" onClick={() => {}} submenu={submenu}>
        Delete
      </ActionPopoverItem>
      <ActionPopoverItem icon="home" onClick={() => {}} submenu={submenu}>
        Return Home
      </ActionPopoverItem>
    </ActionPopover>
  );
};

export const ActionPopoverWithIconsAndSomeSubmenus = ({ ...props }) => {
  const submenu = (
    <ActionPopoverMenu>
      <ActionPopoverItem icon="bin" onClick={() => {}}>
        Sub Menu 1
      </ActionPopoverItem>
      <ActionPopoverItem onClick={() => {}}>Sub Menu 2</ActionPopoverItem>
      <ActionPopoverItem onClick={() => {}}>Sub Menu 3</ActionPopoverItem>
      <ActionPopoverItem onClick={() => {}}>Sub Menu 4</ActionPopoverItem>
    </ActionPopoverMenu>
  );

  return (
    <ActionPopover {...props}>
      <ActionPopoverItem icon="graph" onClick={() => {}}>
        Business
      </ActionPopoverItem>
      <ActionPopoverItem icon="email" onClick={() => {}}>
        Email Invoice
      </ActionPopoverItem>
      <ActionPopoverItem icon="print" onClick={() => {}}>
        Print Invoice
      </ActionPopoverItem>
      <ActionPopoverItem icon="pdf" onClick={() => {}}>
        Download PDF
      </ActionPopoverItem>
      <ActionPopoverItem icon="csv" onClick={() => {}} submenu={submenu}>
        Download CSV
      </ActionPopoverItem>
      <ActionPopoverDivider />
      <ActionPopoverItem icon="delete" onClick={() => {}} submenu={submenu}>
        Delete
      </ActionPopoverItem>
      <ActionPopoverItem icon="home" onClick={() => {}} submenu={submenu}>
        Return Home
      </ActionPopoverItem>
    </ActionPopover>
  );
};

export const ActionPopoverWithSubmenusAndSomeIcons = ({ ...props }) => {
  const submenu = (
    <ActionPopoverMenu>
      <ActionPopoverItem icon="bin" onClick={() => {}}>
        Sub Menu 1
      </ActionPopoverItem>
      <ActionPopoverItem onClick={() => {}}>Sub Menu 2</ActionPopoverItem>
      <ActionPopoverItem onClick={() => {}}>Sub Menu 3</ActionPopoverItem>
      <ActionPopoverItem onClick={() => {}}>Sub Menu 4</ActionPopoverItem>
    </ActionPopoverMenu>
  );

  return (
    <ActionPopover {...props}>
      <ActionPopoverItem onClick={() => {}} submenu={submenu}>
        Business
      </ActionPopoverItem>
      <ActionPopoverItem onClick={() => {}} submenu={submenu}>
        Email Invoice
      </ActionPopoverItem>
      <ActionPopoverItem onClick={() => {}} submenu={submenu}>
        Print Invoice
      </ActionPopoverItem>
      <ActionPopoverItem onClick={() => {}} submenu={submenu}>
        Download PDF
      </ActionPopoverItem>
      <ActionPopoverItem icon="csv" onClick={() => {}} submenu={submenu}>
        Download CSV
      </ActionPopoverItem>
      <ActionPopoverDivider />
      <ActionPopoverItem icon="delete" onClick={() => {}} submenu={submenu}>
        Delete
      </ActionPopoverItem>
      <ActionPopoverItem icon="home" onClick={() => {}} submenu={submenu}>
        Return Home
      </ActionPopoverItem>
    </ActionPopover>
  );
};

export const ActionPopoverWithVariableChildren = ({ ...props }) => {
  const submenu = (
    <ActionPopoverMenu>
      <ActionPopoverItem icon="bin" onClick={() => {}}>
        Sub Menu 1
      </ActionPopoverItem>
      <ActionPopoverItem onClick={() => {}}>Sub Menu 2</ActionPopoverItem>
      <ActionPopoverItem onClick={() => {}}>Sub Menu 3</ActionPopoverItem>
      <ActionPopoverItem onClick={() => {}}>Sub Menu 4</ActionPopoverItem>
    </ActionPopoverMenu>
  );

  return (
    <ActionPopover {...props}>
      <ActionPopoverItem onClick={() => {}}>Business</ActionPopoverItem>
      <ActionPopoverItem onClick={() => {}}>Email Invoice</ActionPopoverItem>
      <ActionPopoverItem onClick={() => {}}>Print Invoice</ActionPopoverItem>
      <ActionPopoverItem onClick={() => {}}>Download PDF</ActionPopoverItem>
      <ActionPopoverItem icon="csv" onClick={() => {}} submenu={submenu}>
        Download CSV
      </ActionPopoverItem>
      <ActionPopoverDivider />
      <ActionPopoverItem icon="delete" onClick={() => {}} submenu={submenu}>
        Delete
      </ActionPopoverItem>
      <ActionPopoverItem icon="home" onClick={() => {}} submenu={submenu}>
        Return Home
      </ActionPopoverItem>
    </ActionPopover>
  );
};

export const ActionPopoverMenuWithProps = ({ ...props }) => {
  return (
    <ActionPopover>
      <ActionPopoverItem
        submenu={
          <ActionPopoverMenu {...props}>
            <ActionPopoverItem icon="graph">Sub Menu 1</ActionPopoverItem>
            <ActionPopoverItem icon="add">Sub Menu 2</ActionPopoverItem>
            <ActionPopoverItem icon="print" disabled>
              Sub Menu 3
            </ActionPopoverItem>
            <ActionPopoverItem icon="bin">Sub Menu 4</ActionPopoverItem>
          </ActionPopoverMenu>
        }
      >
        Sub Menu 1
      </ActionPopoverItem>
      <ActionPopoverItem>Sub Menu 2</ActionPopoverItem>
    </ActionPopover>
  );
};

export const ActionPopoverPropsComponent = (
  props: Partial<ActionPopoverProps>,
) => {
  return (
    <ActionPopover {...props}>
      <ActionPopoverItem>Sub Menu 1</ActionPopoverItem>
      <ActionPopoverItem>Sub Menu 2</ActionPopoverItem>
    </ActionPopover>
  );
};

export const ActionPopoverPropsComponentWithFirstAndLastDisabled = (
  props: Partial<ActionPopoverProps>,
) => {
  return (
    <ActionPopover {...props}>
      <ActionPopoverItem disabled>Item 1</ActionPopoverItem>
      <ActionPopoverItem>Item 2</ActionPopoverItem>
      <ActionPopoverItem>Item 3</ActionPopoverItem>
      <ActionPopoverItem>Item 4</ActionPopoverItem>
      <ActionPopoverItem>Item 5</ActionPopoverItem>
      <ActionPopoverItem>Item 6</ActionPopoverItem>
      <ActionPopoverItem disabled>Item 7</ActionPopoverItem>
    </ActionPopover>
  );
};

export const ActionPopoverPropsComponentWithOnlyFirstAndLastNotDisabled = (
  props: Partial<ActionPopoverProps>,
) => {
  return (
    <ActionPopover {...props}>
      <ActionPopoverItem>Item 1</ActionPopoverItem>
      <ActionPopoverItem disabled>Item 2</ActionPopoverItem>
      <ActionPopoverItem disabled>Item 3</ActionPopoverItem>
      <ActionPopoverItem disabled>Item 4</ActionPopoverItem>
      <ActionPopoverItem disabled>Item 5</ActionPopoverItem>
      <ActionPopoverItem disabled>Item 6</ActionPopoverItem>
      <ActionPopoverItem>Item 7</ActionPopoverItem>
    </ActionPopover>
  );
};

export const ActionPopoverPropsComponentWithOnlyFirstDisabled = (
  props: Partial<ActionPopoverProps>,
) => {
  return (
    <ActionPopover {...props}>
      <ActionPopoverItem disabled>Item 1</ActionPopoverItem>
      <ActionPopoverItem>Item 2</ActionPopoverItem>
      <ActionPopoverItem>Item 3</ActionPopoverItem>
      <ActionPopoverItem>Item 4</ActionPopoverItem>
      <ActionPopoverItem>Item 5</ActionPopoverItem>
      <ActionPopoverItem>Item 6</ActionPopoverItem>
      <ActionPopoverItem>Item 7</ActionPopoverItem>
    </ActionPopover>
  );
};

export const ActionPopoverPropsComponentWithOnlyLastDisabled = (
  props: Partial<ActionPopoverProps>,
) => {
  return (
    <ActionPopover {...props}>
      <ActionPopoverItem>Item 1</ActionPopoverItem>
      <ActionPopoverItem>Item 2</ActionPopoverItem>
      <ActionPopoverItem>Item 3</ActionPopoverItem>
      <ActionPopoverItem>Item 4</ActionPopoverItem>
      <ActionPopoverItem>Item 5</ActionPopoverItem>
      <ActionPopoverItem>Item 6</ActionPopoverItem>
      <ActionPopoverItem disabled>Item 7</ActionPopoverItem>
    </ActionPopover>
  );
};

export const ActionPopoverPropsComponentWithSomeDisabled = (
  props: Partial<ActionPopoverProps>,
) => {
  return (
    <ActionPopover {...props}>
      <ActionPopoverItem>Item 1</ActionPopoverItem>
      <ActionPopoverItem disabled>Item 2</ActionPopoverItem>
      <ActionPopoverItem disabled>Item 3</ActionPopoverItem>
      <ActionPopoverItem>Item 4</ActionPopoverItem>
      <ActionPopoverItem disabled>Item 5</ActionPopoverItem>
      <ActionPopoverItem>Item 6</ActionPopoverItem>
      <ActionPopoverItem disabled>Item 7</ActionPopoverItem>
    </ActionPopover>
  );
};

export const ActionPopoverPropsComponentAllDisabled = (
  props: Partial<ActionPopoverProps>,
) => {
  return (
    <ActionPopover {...props}>
      <ActionPopoverItem disabled>Item 1</ActionPopoverItem>
      <ActionPopoverItem disabled>Item 2</ActionPopoverItem>
      <ActionPopoverItem disabled>Item 3</ActionPopoverItem>
      <ActionPopoverItem disabled>Item 4</ActionPopoverItem>
      <ActionPopoverItem disabled>Item 5</ActionPopoverItem>
      <ActionPopoverItem disabled>Item 6</ActionPopoverItem>
      <ActionPopoverItem disabled>Item 7</ActionPopoverItem>
    </ActionPopover>
  );
};

export const LongMenuExample = () => {
  const submenu = (
    <ActionPopoverMenu>
      <ActionPopoverItem onClick={() => {}}>Sub Menu 1</ActionPopoverItem>
      <ActionPopoverItem onClick={() => {}}>Sub Menu 2</ActionPopoverItem>
      <ActionPopoverItem disabled onClick={() => {}}>
        Sub Menu 3
      </ActionPopoverItem>
    </ActionPopoverMenu>
  );
  const submenuWithIcons = (
    <ActionPopoverMenu>
      <ActionPopoverItem icon="graph" onClick={() => {}}>
        Sub Menu 1
      </ActionPopoverItem>
      <ActionPopoverItem icon="add" onClick={() => {}}>
        Sub Menu 2
      </ActionPopoverItem>
      <ActionPopoverItem icon="print" disabled onClick={() => {}}>
        Sub Menu 3
      </ActionPopoverItem>
    </ActionPopoverMenu>
  );
  return (
    <Box mt={60} height={275}>
      <ActionPopover onOpen={() => {}} onClose={() => {}}>
        <ActionPopoverItem
          disabled
          icon="graph"
          submenu={submenu}
          onClick={() => {}}
        >
          Business
        </ActionPopoverItem>
        <ActionPopoverItem icon="email" onClick={() => {}}>
          Email Invoiceee
        </ActionPopoverItem>
        <ActionPopoverItem icon="print" onClick={() => {}} submenu={submenu}>
          Print Invoice
        </ActionPopoverItem>
        <ActionPopoverItem icon="pdf" submenu={submenu} onClick={() => {}}>
          Download PDF
        </ActionPopoverItem>
        <ActionPopoverItem icon="csv" onClick={() => {}}>
          Download CSV
        </ActionPopoverItem>
        <ActionPopoverItem icon="email" onClick={() => {}}>
          Email Invoiceee
        </ActionPopoverItem>
        <ActionPopoverItem icon="print" onClick={() => {}} submenu={submenu}>
          Print Invoice
        </ActionPopoverItem>
        <ActionPopoverItem icon="pdf" submenu={submenu} onClick={() => {}}>
          Download PDF
        </ActionPopoverItem>
        <ActionPopoverItem icon="csv" onClick={() => {}}>
          Download CSV
        </ActionPopoverItem>
        <ActionPopoverItem icon="email" onClick={() => {}}>
          Email Invoiceee
        </ActionPopoverItem>
        <ActionPopoverItem icon="print" onClick={() => {}} submenu={submenu}>
          Print Invoice
        </ActionPopoverItem>
        <ActionPopoverItem icon="pdf" submenu={submenu} onClick={() => {}}>
          Download PDF
        </ActionPopoverItem>
        <ActionPopoverItem icon="csv" onClick={() => {}}>
          Download CSV
        </ActionPopoverItem>
        <ActionPopoverDivider />
        <ActionPopoverItem disabled icon="delete" onClick={() => {}}>
          Delete
        </ActionPopoverItem>
      </ActionPopover>
      <ActionPopover>
        <ActionPopoverItem icon="csv" onClick={() => {}}>
          Download CSV
        </ActionPopoverItem>
      </ActionPopover>
      <ActionPopover>
        <ActionPopoverItem
          icon="csv"
          submenu={submenuWithIcons}
          onClick={() => {}}
        >
          Download CSV
        </ActionPopoverItem>
      </ActionPopover>
    </Box>
  );
};

export const WithAriaAttributes = () => {
  return (
    <>
      <span id="test-label-id">
        Instead of "actions", this should be the label
      </span>
      <br />
      <span id="test-description-id">This should be the description</span>

      <ActionPopover
        aria-labelledby="test-label-id"
        aria-describedby="test-description-id"
      >
        <ActionPopoverItem>example item</ActionPopoverItem>
      </ActionPopover>

      <span id="foo-label-id">Instead of "Foo", this should be the label </span>
      <br />
      <span id="foo-description-id">
        This should be the description for Foo
      </span>

      <ActionPopover
        aria-labelledby="foo-label-id"
        aria-describedby="foo-description-id"
        renderButton={({
          tabIndex,
          "data-element": dataElement,
          ariaAttributes,
        }) => (
          <ActionPopoverMenuButton
            buttonType="tertiary"
            iconType="dropdown"
            iconPosition="after"
            size="small"
            tabIndex={tabIndex}
            data-element={dataElement}
            ariaAttributes={ariaAttributes}
          >
            Foo
          </ActionPopoverMenuButton>
        )}
      >
        <ActionPopoverItem onClick={() => {}}>foo</ActionPopoverItem>
      </ActionPopover>
    </>
  );
};

export const WithoutDefaultAriaLabel = () => {
  return (
    <Box height={250}>
      <ActionPopover
        renderButton={(props) => {
          return (
            <ActionPopoverMenuButton
              buttonType="tertiary"
              iconType="ellipsis_vertical"
              iconPosition="after"
              size="small"
              {...props}
            >
              Button Text
            </ActionPopoverMenuButton>
          );
        }}
      >
        <ActionPopoverItem icon="email" onClick={() => {}}>
          Email Invoice
        </ActionPopoverItem>
        <ActionPopoverItem disabled icon="csv" onClick={() => {}}>
          Download CSV
        </ActionPopoverItem>
        <ActionPopoverItem icon="pdf" onClick={() => {}}>
          Download PDF
        </ActionPopoverItem>
        <ActionPopoverDivider />
        <ActionPopoverItem onClick={() => {}} icon="delete">
          Delete
        </ActionPopoverItem>
      </ActionPopover>
    </Box>
  );
};

export const TestParentOverflow = () => {
  return (
    <Tile my={1} py={0}>
      <FlexTileContainer>
        <FlexTileCell flexBasis="80px" flexGrow={0} py={1}>
          <Box>
            <Box alignItems="center" display="flex" minHeight="48px">
              <Typography mb={0}>Foo</Typography>
              <Typography variant="b" wordBreak="break-word">
                Bar
              </Typography>
            </Box>
          </Box>
        </FlexTileCell>
        <FlexTileCell flexBasis="80px" flexGrow={0} py={1}>
          <Box>
            <Box alignItems="center" display="flex" minHeight="48px">
              <Typography mb={0}>Foo</Typography>
              <Typography variant="b" wordBreak="break-word">
                Bar
              </Typography>
            </Box>
          </Box>
        </FlexTileCell>
        <FlexTileCell flexBasis="80px" flexGrow={0} py={1}>
          <Box>
            <Box alignItems="center" display="flex" minHeight="48px">
              <Typography mb={0}>Foo</Typography>
              <Typography variant="b" wordBreak="break-word">
                Bar
              </Typography>
            </Box>
          </Box>
        </FlexTileCell>
        <FlexTileCell flexBasis="160px" flexGrow={1} justifyContent="flex-end">
          <Box>
            <Box alignItems="center" display="flex" minHeight="48px">
              <ActionPopover id="action" mr={1}>
                <ActionPopoverItem onClick={() => {}}>
                  Action 1
                </ActionPopoverItem>
                <ActionPopoverItem onClick={() => {}}>
                  Action 2
                </ActionPopoverItem>
                <ActionPopoverItem onClick={() => {}}>
                  Action 3
                </ActionPopoverItem>
                <ActionPopoverItem onClick={() => {}}>
                  Action 4
                </ActionPopoverItem>
              </ActionPopover>
            </Box>
          </Box>
        </FlexTileCell>
      </FlexTileContainer>
    </Tile>
  );
};
