# Testing guide

## Contents

- [Component tests](#component-tests)
  - [Using test ID to query elements](#using-test-id-to-query-elements)
  - [Use of Snapshot tests](#use-of-snapshot-tests)
  - [Continuous Integration (CI)](#continuous-integration-ci)
- [Package smoke tests](#package-smoke-tests)
- [Browser-based component tests](#browser-based-component-tests)
  - [Playwright File Structure](#playwright-file-structure)
  - [Locators](#locators)
  - [Code Coverage](#code-coverage)
- [Visual Testing](#visual-testing)

## Introduction

This guide details Carbon's testing setup, common conventions, and utilities available to you.

## Component tests

We use [Jest](https://jestjs.io/) and [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/) (RTL) for our component tests. Tests should describe the **behaviour of the components** rather than describe the implementation to keep the tests clean and reliable. All props, branches, and paths and each of their conditions need to be tested to meet Carbon's 100% coverage policy.

### Using test ID to query elements

RTL follows a user-centric testing approach. To encourage this the library provides query functions for locating DOM elements by user-facing attributes like text, ARIA roles, etc.

If you need to use [RTL's `*ByTestId()` query functions](https://testing-library.com/docs/queries/bytestid), we have configured RTL to locate the `data-role` attribute:

```tsx
<span data-role="icon" data-element="pdf" />
```

```ts
const icon = screen.getByTestId("icon");

await expect(icon).toBeInTheDocument();
await expect(icon).toHaveAttribute("data-element", "pdf");
```

### Use of Snapshot tests

Snapshots are left up to the developer to be used where there is value. If you do want to use them, ensure they are small, focused, and effective.

> Further information on snapshots can be found on [Jest's official docs](https://jestjs.io/docs/snapshot-testing).

Jest 29 generates external `.snap` files using CommonJS `exports[...]` syntax. We retain `toMatchSnapshot()` and these generated files for now: converting the large existing snapshots to inline snapshots makes the tests difficult to maintain, and manually editing `.snap` files would be undone by Jest. Revisit ESM snapshot storage when the test tooling supports it.

### Continuous Integration (CI)

GitHub Actions runs component tests for a particular Pull Request when it is created and on every commit push. You can manually run these steps with:

1. `npm run format` - run Prettier on JavaScript and TypeScript files under `/src` and `/playwright`.
2. `npm run lint` - run linter on code under `/src`.
3. `npm run type-check` - run TypeScript compiler to check for type errors.
4. `npm test` - runs unit tests.

## Package smoke tests

Run `npm run build && npm run test:smoke` to check the package consumers install. The smoke runner packs Carbon from the repository root, installs the tarball in a temporary consumer outside the checkout, and removes that consumer when finished. It requires npm registry access to install dependencies. Peer and type dependency versions match the repository lockfile; Carbon's transitive dependencies resolve from their published ranges under the repository's `.npmrc` release-age policy and exclusions, copied into the consumer. The runner invokes npm's CLI through Node so it does not require a platform-specific npm shell wrapper.

The checks cover direct Node SSR, Vite SSR with default dependency externalization, and Vite SSR with Carbon bundled. Each renders a Button, collects styled-components CSS, and resolves representative component, locale, theme, and font stylesheet entry points. A TypeScript NodeNext consumer also checks the emitted declarations and selected prop constraints. It uses `skipLibCheck` to avoid checking every dependency's declarations; it still checks the consumer's imports and assignments. These checks complement component and browser tests rather than proving SSR compatibility for every component.

CI runs `test:smoke` after the build on both supported Node majors (24 and 26). Fixtures live under `scripts/smoke/fixtures/`.

The installed `lib/package.json` must declare ESM. React coverage follows the version in the repository lockfile. These checks focus on ESM packaging and do not depend on the separate `inert` API migration or React 17 removal.

### Generated package exports

The existing `build:generate-package-json-files` step still writes the ESM metadata under `lib/` and now also refreshes `exports` in the root `package.json`. The root export map is generated and tracked: after adding or removing modules, run `npm run build` and commit its `package.json` changes rather than editing aliases manually.

The generator in `scripts/package/generate-exports.mjs` defines the compatibility import families (`components`, `hooks`, `locales`, `style`, and public spec helpers). Within these families it derives extensionless aliases from emitted JavaScript and directory aliases from `index` entry points, excluding internal directories. Declaration-only modules receive `types` exports without a runtime target. Existing explicit `.js` and asset paths retain their passthrough mappings. This preserves legacy import spellings without promising public support for unexported implementation symbols. File/directory alias collisions fail the build instead of depending on rule ordering.

Run `npm run test:package` for generator and metadata-build tests. The installed-tarball smoke check independently verifies runtime and asset resolution, and its NodeNext fixture also imports a declaration-only entry point.

The package remains publishable from the repository root. `npm pack`, `npm publish`, beta release commands, and semantic-release configuration are unchanged. The generated map updates only `exports`; version fields, scripts, dependencies, and the generated `lib/package.json` metadata retain their existing roles.

## Browser-based component tests

We use [Playwright](https://playwright.dev) for conducting component tests that necessitate a real browser environment. This is particularly useful for certain scenarios, such as event handling, where it is beneficial to more accurately simulate and test user interactions.

Further details on installing Playwright and our configuration for it can be found in our [Getting Started with Playwright](../playwright/README.md) guide.

### Playwright File Structure

All Playwright tests must go within `*.pw.tsx` for the relevant component.

```none
.
├── src/
│   ├── components/
│   │   └── [component-name]/
│   │       └── [component-name].pw.tsx
│   │       └──  components.test-pw.tsx
│
├── playwright/
│   ├── components/
│   │   └── [component-name]/
│   │       └── locators.ts
│   │       └── index.ts
│   │
│   ├── support/
│   │   └── helper.ts
│   │
│   ├── index.html
│   ├── index.tsx
│   └── README.md
│
└── playwright-ct.config.mts
```

A typical `*.pw.tsx` file may look like the following:

```tsx
// inside src/components/button/button.pw.tsx
import { test, expect } from "../../../playwright/helpers/base-test";
import Button from "./button.component";
import { buttonDataComponent } from "../../../playwright/components/button";

test.describe("Check props for Button component", () => {
  test("should render Button label when passed to the component", async ({
    mount,
    page,
  }) => {
    const label = "foobar";

    await mount(<Button>{label}</Button>);

    await expect(buttonDataComponent(page)).toHaveText(label);
  });
});
```

Where `mount` renders the component in Chromium and `buttonDataComponent` is a _locator_ that returns the DOM element we want to test.

### Locators

Playwright offers [built-in locators](https://playwright.dev/docs/locators) to find DOM elements within a rendered component. These locators focus on finding user-facing attributes like text and ARIA roles to encourage the creation of resilient tests.

```tsx
await page.getByLabel("User Name").fill("John");

await page.getByRole("button", { name: "Sign in" }).click();

await expect(page.getByText("Welcome, John!")).toBeVisible();
```

#### Test ID tests

If you need to use [Playwright's `page.getByTestId()` locator](https://playwright.dev/docs/locators#locate-by-test-id), we have configured Playwright to locate the `data-role` attribute:

```tsx
<span data-role="icon" data-element="pdf" />
```

```ts
const icon = page.getByTestId("icon");

await expect(icon).toBeAttached();
await expect(icon).toHaveAttribute("data-element", "pdf");
```

#### Custom locators

We also have custom locators for many of our components. These locators typically follow a specific structure:

`playwright/components/<component-name>/index.ts`

```ts
/* in index.ts */
import type { Page } from "@playwright/test";
import { BUTTON_DATA_COMPONENT, BUTTON_SUBTEXT } from "./locators";

const buttonDataComponent = (page: Page) => {
  return page.locator(BUTTON_DATA_COMPONENT);
};

const buttonSubtext = (page: Page) => {
  return page.locator(BUTTON_SUBTEXT);
};

export { buttonDataComponent, buttonSubtext };
```

`playwright/components/<component-name>/locators.ts`

```ts
/* locators.ts */
// `data-component` prop is typically reserved for the root element of the component. Whereas `data-element` is for specific elements.
export const BUTTON_DATA_COMPONENT = '[data-component="button"]';
export const BUTTON_SUBTEXT = '[data-element="subtext"]';
```

### Code Coverage

Currently, we do not enforce a code coverage threshold for our browser-based component tests; however, this policy may change in the future.

We leverage Playwright's built-in code coverage capabilities to analyze the JavaScript and CSS executed during test runs. Coverage is collected by our custom base test fixture whenever Playwright component tests run.
We use [monocart-coverage-reports](https://www.npmjs.com/package/monocart-coverage-reports) to generate the JSON data and [nyc](https://www.npmjs.com/package/nyc) to produce the formatted HTML report.

To clear existing coverage data and collect fresh coverage for the whole Playwright test suite, run `npm run test:ct:coverage` (note that this process may take a significant amount of time to complete). To collect fresh coverage data for a specific component, run `npm run test:ct:coverage -- component.pw`. To generate the coverage report, run `npm run pw:coverage:report`. This generates `playwright/coverage/index.html`. Run `open playwright/coverage/index.html` on macOS or `start playwright/coverage/index.html` on Windows to open the report in your browser.

## Visual Testing

We use [Chromatic](https://www.chromatic.com/) for flagging any visual regressions introduced into our Storybook stories. When CI checks are run on a pull request, Chromatic automatically generates a snapshot for each story and compares the snapshots with their baseline counterparts.

### Adding new visual tests

Chromatic is set up to check for visual regressions in all component stories. Typically, components will have the following story files:

```none
.
└─ src/components/
     └── [component-name]/
          ├── [component-name].stories.*  (stories used in carbon docs)
          └── [component-name]-test.stories.* (private stories)
```

To introduce a new visual test, create a story in the relevant stories file that demonstrates the behaviour.

Carbon automatically enables snapshots for all stories, though be wary that this can be overridden by story files. Make sure to check if snapshots have been disabled for a story file in its metadata-level parameters:

```tsx
// Button.stories.tsx
import Button from ".";
import type { Meta } from "@storybook/react";

const meta: Meta<typeof Button> = {
  title: "Button",
  component: Button,
  // 👇 Disables snapshots for all stories in this file
  parameters: { chromatic: { disableSnapshot: true } },
};

export default meta;
```

If required, you can explicitly enable snapshots for a story via its own parameters:

```tsx
// Button.stories.tsx
import Button from ".";
import type { StoryObj } from "@storybook/react";

type Story = StoryObj<typeof Button>;

export const OnDark: Story = {
  // 👇 Story-level parameters
  parameters: {
    chromatic: {
      disableSnapshot: false,
    },
  },
};
```
