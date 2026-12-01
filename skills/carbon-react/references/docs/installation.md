import { Meta } from "@storybook/addon-docs/blocks";

<Meta title="Getting Started/Installation" />

# Installation

## Contents

- [Try Carbon](#try-carbon)
- [Starting a new Carbon project](#starting-a-new-carbon-project)
  - [Peer dependencies](#peer-dependencies)
  - [Upgrading from an earlier Carbon release](#upgrading-from-an-earlier-carbon-release)
  - [Known SSR limitation](#known-ssr-limitation)
  - [Fonts and icons](#fonts-and-icons)

## Try Carbon

You don't need to install anything to experiment with Carbon. Try playing with this live sandbox:

[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz.svg)](https://stackblitz.com/fork/github/Parsium/carbon-starter)

Or try Carbon locally on your computer, by [downloading or git cloning this GitHub template](https://github.com/Parsium/carbon-starter).

> NOTE: You need to install **Node.js** and **npm** for local development.

## Starting a new Carbon project

Carbon is available as an [npm package](https://www.npmjs.com/package/carbon-react). To install it into your project run the following command:

```shell
npm install carbon-react
```

### Peer dependencies

You will need to install the following dependencies in your project, as they are required for Carbon to work:

```shell
npm install @sage/design-tokens@^4.17.0 react@^18.1.0 react-dom@^18.1.0 styled-components@^5.3.11
```

React runtime minimums are **18.1.0** and **19.0.0**. Use matching
React and React DOM versions. To use React 19, replace the React dependencies in
the command above with `react@^19.0.0 react-dom@^19.0.0`.

For TypeScript, install up-to-date definitions for the React major you use. The
validated type baselines are `@types/react@18.3.23` with
`@types/react-dom@18.3.7`, and `@types/react@19.0.0` with
`@types/react-dom@19.0.0`. Runtime and type-package patch versions do not need to
match. Older React 18 definitions can lack the scoped `React.JSX` namespace used
by Carbon's declarations.

Consumer declaration checks with `skipLibCheck: false` pass on Node 24 and 26 with
`module: "ESNext"` / `moduleResolution: "Bundler"`, or with
`module: "NodeNext"` / `moduleResolution: "NodeNext"`.

### Upgrading from an earlier Carbon release

See [React 18 and 19](./?path=/docs/getting-started-react-18-and-19--docs) before
adopting the release candidate. React 18.0 is outside its peer range. The guide
covers scoped JSX types, nullable refs, deprecated inert props, generated IDs and
interaction fixes. React 17 removal remains separate; its existing peer allowance
has not been removed by this work.

### Known SSR limitation

With styled-components 5.3.11, React 18 development Strict Mode hydration can
leave `createGlobalStyle` CSS in the document after the global-style component
unmounts. This can leave stale styling, including global reset or token rules.
The issue also reproduces without Carbon.

The same cleanup checks passed with React 18 production hydration, React 18
hydration without Strict Mode, and React 19 Strict Mode hydration. This is a
known limitation of the React 18 development Strict Mode SSR/hydration path;
these results do not establish compatibility for every Strict Mode scenario.

The dependency fix is deferred. Carbon does not ship a patched styled-components
runtime or require consumers to apply a patch. SSR consumers should account for
this limitation when evaluating global-style cleanup in development.

### Fonts and icons

Carbon uses **Sage UI** font by default, or a fallback Sans-Serif font if it cannot find it. **Carbon does not come with Sage UI built in**, so make sure you have `@sage/design-tokens` installed as it provides the font assets:

```shell
npm install @sage/design-tokens@^4.17.0
```

For icons, Carbon comes with its own icon font out of the box, **CarbonIcons**, which is utilised by many Carbon components.

To load both Sage UI and CarbonIcons into your project, add the following import to your entry-point CSS:

```css
/* Import Sage UI and CarbonIcons fonts */
@import "~carbon-react/lib/style/fonts.css";
```

or this import to your entry-point JavaScript:

```js
// Import Sage UI and CarbonIcons fonts
import "carbon-react/lib/style/fonts.css";
```

#### Self-storing font assets

If you intend to store the static Sage UI and CarbonIcons font assets directly in your own project, be aware **you will required to load these directly into your project yourself via your web bundler or build system**. Many popular web bundlers should have advice on how to achieve this:

- [Webpack](https://webpack.js.org/guides/asset-modules/)
- [Vite](https://vitejs.dev/guide/features.html#static-assets)
