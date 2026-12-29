---
name: carbon-react
description: Use for Carbon React selection and implementation, including imports, props, defaults, deprecations, examples, and guidance.
---

# Carbon Component Catalog

## Check the installed version

Before choosing imports, props or examples, check the installed version in the workspace that owns the change, for example with `npm ls carbon-react --depth=0`. If dependencies are unavailable, look for the resolved version in that workspace's lockfile. A version range in `package.json` is not evidence of an exact installed version.

Use the skill from the matching Carbon release tag where available. If the skill came from an unpinned checkout or a different release, use the installed package's public exports and types, or documentation and skills from the matching release tag, to verify the API. If you cannot verify the version or an API, say so before relying on it.

Use `index.md` to select a component, then open its file and only the relevant linked examples.

Component files combine authored selection guidance with source-derived API details. Curated components link to selected examples; others retain generated Storybook examples.

Load references only when needed:

- `references/docs/usage.md`: package setup and basic use.
- `references/docs/installation.md`: installation and configuration.
- `references/docs/recommended-practices.md`: project-wide conventions.
- `references/docs/usage-with-routing.md`: routing integration.
- `references/docs/extending-styles-using-styled-components.md`: style extension.
- `references/docs/colors.md`: colours and tokens.
- `references/docs/i18n.md`: translation.
- `references/docs/deprecation-migration.md`: deprecation migration.

Before finishing, confirm that imports and props match the installed package and that deprecated APIs are either avoided or handled using the migration guidance.
