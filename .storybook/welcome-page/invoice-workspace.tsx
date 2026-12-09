import React, { useRef, useState } from "react";
import Button from "../../src/components/button/__next__";
import Textbox from "../../src/components/textbox";
import Decimal from "../../src/components/decimal";
import Dialog from "../../src/components/dialog";
import Message from "../../src/components/message";
import Pill from "../../src/components/pill";
import Icon from "../../src/components/icon";
import { Tile } from "../../src/components/tile";
import Link from "../../src/components/link";
import Typography from "../../src/components/typography";
import {
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableHeader,
  TableCell,
} from "../../src/components/table";
import { Actions } from "./welcome.style";
import {
  Workspace,
  WorkspaceBar,
  WorkspaceContent,
  WorkspaceHeading,
  Metrics,
  Toolbar,
  Filters,
  TableViewport,
  WorkspaceFooter,
  FormFields,
  InvoiceDetails,
} from "./invoice-workspace.style";

type Status = "Awaiting payment" | "Overdue" | "Paid";
type Invoice = {
  number: number;
  customer: string;
  amount: number;
  due: string;
  status: Status;
};
const initialInvoices: Invoice[] = [
  {
    number: 1048,
    customer: "Oat & Co Studio",
    amount: 245000,
    due: "14 Dec",
    status: "Paid",
  },
  {
    number: 1047,
    customer: "Northstar Works",
    amount: 128000,
    due: "20 Dec",
    status: "Awaiting payment",
  },
  {
    number: 1046,
    customer: "Willow & Fern",
    amount: 86000,
    due: "02 Dec",
    status: "Overdue",
  },
  {
    number: 1045,
    customer: "Common Ground",
    amount: 325000,
    due: "12 Dec",
    status: "Paid",
  },
  {
    number: 1044,
    customer: "Juniper Design",
    amount: 174000,
    due: "22 Dec",
    status: "Awaiting payment",
  },
  {
    number: 1043,
    customer: "Fieldwork Studio",
    amount: 59500,
    due: "01 Dec",
    status: "Overdue",
  },
];
const filters = [
  "All invoices",
  "Awaiting payment",
  "Overdue",
  "Paid",
] as const;
const money = (pence: number) =>
  new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(pence / 100);
const pillVariants = {
  "Awaiting payment": "blue",
  Overdue: "orange",
  Paid: "green",
} as const;

const InvoiceWorkspace = () => {
  const [invoices, setInvoices] = useState(initialInvoices);
  const [search, setSearch] = useState("");
  const [filter, setFilter] =
    useState<(typeof filters)[number]>("All invoices");
  const [sort, setSort] = useState<"ascending" | "descending" | "unsorted">(
    "unsorted",
  );
  const [activeInvoice, setActiveInvoice] = useState<Invoice | null>(null);
  const [creating, setCreating] = useState(false);
  const [customer, setCustomer] = useState("");
  const [amount, setAmount] = useState("");
  const [errors, setErrors] = useState<{ customer?: string; amount?: string }>(
    {},
  );
  const [notice, setNotice] = useState("");
  const customerRef = useRef<HTMLInputElement>(null);
  const amountRef = useRef<HTMLInputElement>(null);
  const total = invoices.reduce((sum, invoice) => sum + invoice.amount, 0);
  const paid = invoices.filter((invoice) => invoice.status === "Paid");
  const collected = paid.reduce((sum, invoice) => sum + invoice.amount, 0);
  const overdue = invoices.filter((invoice) => invoice.status === "Overdue");
  const query = search.trim().toLowerCase();
  const visibleInvoices = invoices.filter(
    (invoice) =>
      (filter === "All invoices" || invoice.status === filter) &&
      `${invoice.customer} INV-${invoice.number}`.toLowerCase().includes(query),
  );
  if (sort !== "unsorted") {
    visibleInvoices.sort((a, b) =>
      sort === "ascending" ? a.amount - b.amount : b.amount - a.amount,
    );
  }
  const closeForm = () => {
    setCreating(false);
    setCustomer("");
    setAmount("");
    setErrors({});
  };
  const createInvoice = (event: React.FormEvent) => {
    event.preventDefault();
    const pence = Math.round(Number(amount) * 100);
    const nextErrors = {
      ...(!customer.trim() && { customer: "Enter a customer name." }),
      ...((!Number.isSafeInteger(pence) || pence <= 0) && {
        amount: "Enter an amount greater than £0.00.",
      }),
    };
    setErrors(nextErrors);
    if (nextErrors.customer || nextErrors.amount) {
      (nextErrors.customer ? customerRef : amountRef).current?.focus();
      return;
    }
    const number = Math.max(...invoices.map((invoice) => invoice.number)) + 1;
    setInvoices([
      {
        number,
        customer: customer.trim(),
        amount: pence,
        due: "Not set",
        status: "Awaiting payment",
      },
      ...invoices,
    ]);
    setSearch("");
    setFilter("All invoices");
    setNotice(
      `INV-${number} created for ${customer.trim()}. Your workspace is up to date.`,
    );
    closeForm();
  };

  return (
    <>
      <Workspace aria-label="Interactive invoice workspace">
        <WorkspaceBar>
          <span>
            <Icon type="business" aria-hidden /> Your business, in good company.
          </span>
          <span>CARBON IN ACTION · SAMPLE DATA</span>
        </WorkspaceBar>
        <WorkspaceContent>
          <WorkspaceHeading>
            <div>
              <Typography variant="h3" mt={0} mb={1}>
                Invoices
              </Typography>
              <Typography mb={0}>A clear view of what’s coming in.</Typography>
            </div>
            <Button onClick={() => setCreating(true)} iconType="add">
              Create invoice
            </Button>
          </WorkspaceHeading>
          <div id="welcome-workspace-content">
            <Metrics>
              <Tile>
                <dl>
                  <dt>Total invoiced</dt>
                  <dd>
                    {money(total)}
                    <small>{invoices.length} invoices, all in one place</small>
                  </dd>
                </dl>
              </Tile>
              <Tile>
                <dl>
                  <dt>Collected</dt>
                  <dd>
                    {money(collected)}
                    <small>{paid.length} invoices paid</small>
                  </dd>
                </dl>
              </Tile>
              <Tile>
                <dl>
                  <dt>Outstanding</dt>
                  <dd>
                    {money(total - collected)}
                    <small>
                      {overdue.length} overdue invoices to follow up
                    </small>
                  </dd>
                </dl>
              </Tile>
            </Metrics>
            <div role="status">
              {notice && (
                <Message variant="success" onDismiss={() => setNotice("")}>
                  {notice}
                </Message>
              )}
            </div>
            <Toolbar>
              <div>
                <Textbox
                  label="Search invoices"
                  inputIcon="search"
                  placeholder="Customer or invoice number"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>
              <Filters role="group" aria-label="Filter invoices by status">
                {filters.map((status) => (
                  <Button
                    key={status}
                    size="small"
                    variantType={filter === status ? "primary" : "secondary"}
                    aria-pressed={filter === status}
                    onClick={() => setFilter(status)}
                  >
                    {status}
                  </Button>
                ))}
              </Filters>
            </Toolbar>
            <TableViewport>
              <Table
                aria-label="Invoices"
                variant="subtle-white"
                maxWidth="100%"
              >
                <TableHead>
                  <TableRow id="welcome-invoice-headings">
                    <TableHeader scope="col">Invoice</TableHeader>
                    <TableHeader scope="col">Customer</TableHeader>
                    <TableHeader scope="col">Due</TableHeader>
                    <TableHeader scope="col">Status</TableHeader>
                    <TableHeader
                      scope="col"
                      align="right"
                      sortType={sort}
                      onSort={() =>
                        setSort(
                          sort === "ascending" ? "descending" : "ascending",
                        )
                      }
                    >
                      Amount
                    </TableHeader>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {visibleInvoices.map((invoice) => (
                    <TableRow
                      id={`welcome-invoice-${invoice.number}`}
                      key={invoice.number}
                    >
                      <TableCell as="th" scope="row">
                        <Link
                          onClick={() => setActiveInvoice(invoice)}
                          aria-label={`View invoice INV-${invoice.number}`}
                        >
                          INV-{invoice.number}
                        </Link>
                      </TableCell>
                      <TableCell>{invoice.customer}</TableCell>
                      <TableCell>{invoice.due}</TableCell>
                      <TableCell>
                        <Pill variant={pillVariants[invoice.status]} size="S">
                          {invoice.status}
                        </Pill>
                      </TableCell>
                      <TableCell align="right">
                        {money(invoice.amount)}
                      </TableCell>
                    </TableRow>
                  ))}
                  {visibleInvoices.length === 0 && (
                    <TableRow id="welcome-invoices-empty">
                      <TableCell colSpan={5}>
                        No invoices match. Try another search or status.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableViewport>
            <WorkspaceFooter>
              <span aria-live="polite">
                Showing {visibleInvoices.length} of {invoices.length} invoices
              </span>
              <span>
                Built with{" "}
                <a href="./?path=/docs/tile--docs" target="_top">
                  Tile
                </a>
                ,{" "}
                <a href="./?path=/docs/table--docs" target="_top">
                  Table
                </a>
                ,{" "}
                <a href="./?path=/docs/textbox--docs" target="_top">
                  Textbox
                </a>
                ,{" "}
                <a href="./?path=/docs/pill--docs" target="_top">
                  Pill
                </a>{" "}
                &{" "}
                <a href="./?path=/docs/dialog--docs" target="_top">
                  Dialog
                </a>
              </span>
            </WorkspaceFooter>
          </div>
        </WorkspaceContent>
      </Workspace>
      <Dialog
        open={creating}
        onCancel={closeForm}
        title="Create an invoice"
        size="medium"
      >
        <Typography>
          Make it yours. This example only saves invoices in your browser’s
          current page.
        </Typography>
        <form onSubmit={createInvoice} noValidate>
          <FormFields>
            <Textbox
              ref={customerRef}
              label="Customer name"
              value={customer}
              onChange={(event) => setCustomer(event.target.value)}
              error={errors.customer}
              required
              autoFocus
            />
            <Decimal
              ref={amountRef}
              label="Amount"
              prefix="£"
              value={amount}
              allowEmptyValue
              onChange={(event) => setAmount(event.target.value.rawValue)}
              error={errors.amount}
              required
              precision={2}
            />
          </FormFields>
          <Actions>
            <Button type="submit">Create invoice</Button>
            <Button variantType="secondary" onClick={closeForm}>
              Cancel
            </Button>
          </Actions>
        </form>
      </Dialog>
      <Dialog
        open={Boolean(activeInvoice)}
        onCancel={() => setActiveInvoice(null)}
        title={`Invoice INV-${activeInvoice?.number ?? ""}`}
        size="medium"
      >
        {activeInvoice && (
          <>
            <Pill variant={pillVariants[activeInvoice.status]}>
              {activeInvoice.status}
            </Pill>
            <InvoiceDetails>
              <div>
                <dt>Customer</dt>
                <dd>{activeInvoice.customer}</dd>
              </div>
              <div>
                <dt>Amount</dt>
                <dd>{money(activeInvoice.amount)}</dd>
              </div>
              <div>
                <dt>Due date</dt>
                <dd>{activeInvoice.due}</dd>
              </div>
              <div>
                <dt>Invoice number</dt>
                <dd>INV-{activeInvoice.number}</dd>
              </div>
            </InvoiceDetails>
            <Message variant="info">
              A focused view, without losing your place in the workspace.
            </Message>
            <Actions>
              <Button onClick={() => setActiveInvoice(null)}>Done</Button>
            </Actions>
          </>
        )}
      </Dialog>
    </>
  );
};

export default InvoiceWorkspace;
