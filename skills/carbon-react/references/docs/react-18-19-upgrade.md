import { Meta } from "@storybook/addon-docs/blocks";

<Meta title="Getting Started/React 18 and 19" />

# React 18 and 19

This guide describes the React 18/19 release candidate. A release version and
publication date have not been assigned. Use the peer dependencies and versioned
documentation for the Carbon release installed in your application.

## Runtime and type versions

The candidate supports React and React DOM **18.1.0 or newer within 18.x**, or
**19.0.0 or newer within 19.x**. Keep React and React DOM on matching versions.
Teams can upgrade Carbon while staying on React 18, then migrate React separately.

| Runtime                  | Validated type baseline                           |
| ------------------------ | ------------------------------------------------- |
| React / React DOM 18.1.0 | `@types/react@18.3.23`, `@types/react-dom@18.3.7` |
| React / React DOM 19.0.0 | `@types/react@19.0.0`, `@types/react-dom@19.0.0`  |

These are tested baselines, not claims about the earliest usable type-package
patch. Runtime and type-package patch versions do not need to match. React
18.3.1 and 19.3.1 runtimes have also been exercised. React 18.0 is outside the
candidate peer range; upgrade both runtime packages before upgrading Carbon.

The existing React 17 peer allowance remains pending its separately planned
removal. This work validates React 18/19 and does not revalidate React 17 or
announce its removal.

For React 18 applications, update the type packages as needed:

```shell
npm install --save-dev @types/react@^18.3.23 @types/react-dom@^18.3.7
```

When migrating to React 19, update the runtime and types together:

```shell
npm install react@^19.0.0 react-dom@^19.0.0
npm install --save-dev @types/react@^19.0.0 @types/react-dom@^19.0.0
```

Keep styled-components on the supported **5.3.11 or newer within 5.x** peer range.
This upgrade does not require a fork, a consumer patch or styled-components v6.
See [Installation](./?path=/docs/getting-started-installation--docs) for the other
peer dependencies and fonts.

## Application changes

### JSX and hooks

Enable the modern JSX transform in the tool that emits your application's
JavaScript. TypeScript applications can use `jsx: "react-jsx"`; Babel applications
can use the React preset's automatic runtime. See the
[React 19 upgrade guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide).

Existing state, effect, context, memoisation and ref hooks remain available.
There is no Carbon hook-replacement layer to adopt. `forwardRef` and
`useImperativeHandle` can remain while an application supports both React majors.

Carbon's declarations use `React.JSX`. Older React 18 type definitions that lack
that namespace need updating even if the runtime remains on React 18. Use scoped
JSX types in application annotations, and review custom JSX augmentations against
React's upgrade guide instead of adding a global JSX shim.

```tsx
import * as React from "react";

export const renderAction = (): React.JSX.Element => (
  <button type="button">Continue</button>
);
```

Strict consumer declaration checks have passed with TypeScript 5.8.3 on Node 24
and 26 using either `module: "ESNext"` / `moduleResolution: "Bundler"`, or
`module: "NodeNext"` / `moduleResolution: "NodeNext"`. This is a validation record,
not a newly established minimum TypeScript version. Keep `skipLibCheck: false`
in a consumer declaration check to expose dependency type errors.

### Refs

Ref targets may be null before attachment and after detachment. Use nullable ref
objects and handle null in callback refs. Carbon's read-only ref inputs, including
Dialog focus refs and PopoverContainer render-prop refs, explicitly model this.
Reading a ref does not give a render callback ownership of its `.current` value.

The following callback returns void and works with both React majors:

```tsx
import * as React from "react";
import Textbox from "carbon-react/lib/components/textbox";

export function SearchField() {
  const [value, setValue] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const attach: React.RefCallback<HTMLInputElement> = (node) => {
    inputRef.current = node;
  };

  return (
    <Textbox
      label="Search"
      value={value}
      onChange={(event) => setValue(event.target.value)}
      ref={attach}
    />
  );
}
```

Avoid assignment-expression callbacks that accidentally return the assigned node.
React 19 also supports cleanup-returning refs. Carbon's ref composition preserves
cleanup callbacks; void callbacks receive null on detach and object refs clear.
Do not depend on identical development Strict Mode callback counts between React
versions. See [React's ref callback documentation](https://react.dev/reference/react-dom/components/common#ref-callback).

### Deprecated inert props

`Option`, `ActionOption` and `SimpleSelect` now declare their deprecated `inert`
prop as `boolean | string`. In React 18 consumers, the old declaration could
resolve to `any` because the referenced React HTML attribute type was missing.
Numbers, objects and arrays that slipped through that declaration now fail type
checking. Remove those values; use a boolean where the component applies inert,
or remove the deprecated prop. Strings remain accepted for compatibility.
`SimpleSelect` continues to ignore this deprecated prop. `Option` and
`ActionOption` apply inert for `true` or any string, including `"false"`; use
boolean `false` to remove it.

### Generated IDs and default names

Automatically generated IDs and default names can differ from earlier Carbon
releases. Treat them as opaque rather than UUIDs or stable selector strings.
Where a component exposes `id` or `name`, supply an explicit unique value if an
application integration needs one. Prefer role and label queries in tests, and
review snapshots that include generated markup.

For SSR, render the same initial tree and props on both sides, collect styles per
request, and match `identifierPrefix` values for each hydrated root. See
[Usage](./?path=/docs/getting-started-usage--docs#server-rendering-and-generated-ids).

### Interaction fixes

Escape handled by a popover inside a modal dismisses the popover first. A fresh
Escape can dismiss the parent modal. Do not rely on one handled Escape closing
both. Toast cancels a pending dismissal timeout on unmount; `onDismiss` is no
longer called later by that timer. Include these flows in an application's
integration checks if it depends on dismissal callbacks.

## Known limitation and release validation

With styled-components 5.3.11, React 18 development Strict Mode hydration can
leave global CSS behind after unmount. This accepted limitation also reproduces
without Carbon. The corresponding React 18 production/non-Strict hydration and
React 19 Strict Mode hydration checks passed. See the
[installation limitation](./?path=/docs/getting-started-installation--docs#known-ssr-limitation).

These representative checks do not certify every Strict Mode, browser or SSR
framework combination. Final validation of the release candidate and a
consuming-team prerelease trial remain required before official publication.
