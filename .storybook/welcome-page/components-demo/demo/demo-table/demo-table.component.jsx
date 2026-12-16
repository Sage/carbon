import React from "react";

import {
  ActionPopover,
  ActionPopoverItem,
} from "../../../../../src/components/action-popover";
import {
  Table,
  TableHead,
  TableBody,
  TableHeader,
  TableRow,
  TableCell,
} from "../../../../../src/components/table";

const DemoTable = () => (
  <Table>
    <TableHead>
      <TableRow id="demo-table-header">
        <TableHeader>First Name</TableHeader>
        <TableHeader>Second Name</TableHeader>
        <TableHeader align="center">Actions</TableHeader>
      </TableRow>
    </TableHead>
    <TableBody>
      <TableRow id="demo-table-john-doe">
        <TableCell>John</TableCell>
        <TableCell>Doe</TableCell>
        <TableCell>
          <ActionPopover mb="4px" mt="4px">
            <ActionPopoverItem onClick={() => {}} icon="email">
              Email Invoice
            </ActionPopoverItem>
          </ActionPopover>
        </TableCell>
      </TableRow>
      <TableRow id="demo-table-paul-smith">
        <TableCell>Paul</TableCell>
        <TableCell>Smith</TableCell>
        <TableCell>
          <ActionPopover mb="4px" mt="4px">
            <ActionPopoverItem onClick={() => {}} icon="email">
              Email Invoice
            </ActionPopoverItem>
          </ActionPopover>
        </TableCell>
      </TableRow>
    </TableBody>
  </Table>
);

export default DemoTable;
