# Draft release notes: React 18 and 19

**Unreleased release candidate.** No release version or publication date has been
assigned. These notes are prepared for the release owner; final validation and a
consuming-team prerelease trial are still required.
The release workflow does not automatically read this draft file; include the
migration text in the eventual release notes and release-driving commit footer.

## React compatibility

Use one Carbon release while teams migrate independently from React 18 to 19.
The candidate accepts React and React DOM `^18.1.0 || ^19.0.0`, alongside the
existing `^17.0.2` allowance pending its separately planned removal. Keep the React
and React DOM versions matched. React 17 is not revalidated by this work.

See the [consumer upgrade guide](../../../docs/react-18-19-upgrade.mdx).

## Breaking changes and migration

- **React 18.0 is outside the peer range.** Upgrade both React and React DOM to
  at least 18.1.0, or stay on a Carbon release whose peer range includes 18.0.
- **TypeScript declarations use `React.JSX`.** Older React 18 definitions without
  that namespace must be updated. Tested pairs are `@types/react@18.3.23` /
  `@types/react-dom@18.3.7`, and `@types/react@19.0.0` /
  `@types/react-dom@19.0.0`. These are tested baselines, not an earliest-patch
  claim. Runtime and type-package patches need not match.
- **Deprecated inert props have explicit types.** `Option`, `ActionOption` and
  `SimpleSelect` accept `boolean | string`, rejecting arbitrary values previously
  allowed by an unresolved attribute lookup in some React 18 builds. Remove
  number/object/array values. SimpleSelect still ignores this deprecated prop;
  Option and ActionOption preserve attribute presence for strings, including
  `"false"`. Use boolean `false` to remove inert.
- **Generated markup values change.** Generated IDs and default names are now
  hydration-safe and must be treated as opaque. Update tests/integrations that
  assume UUID formatting; use explicit unique `id`/`name` values where those
  props are exposed and needed, and role/label queries in tests.

## Compatibility and behavioural fixes

- Preserve composed callback-ref cleanup, void-callback null delivery and object
  ref clearing on React 18 and 19. Public borrowed ref inputs explicitly allow
  null; check `.current` before use. Existing hooks and forwardRef APIs remain.
- Use hydration-safe generated IDs for labels, hints, validation and portal
  relationships. Match server/client trees and per-root identifier prefixes.
- Preserve parent modals when a nested popover handles Escape. A fresh Escape
  can dismiss the parent. Correct submenu/Sidebar focus and preserve fullscreen
  Menu child keys.
- Cancel Toast's pending dismissal timer on unmount so it cannot call onDismiss
  after the component has been removed.
- Fix published declaration compatibility through a Day Picker update and
  inclusion of transition-group types. Consumers do not need forced peer
  resolution or declaration patches for those fixes.
- Run the React 18/19 CI matrix and restore the 15 reviewed Playwright cases.

## Known limitation

With styled-components 5.3.11, React 18 development Strict Mode hydration can
leave createGlobalStyle CSS behind after unmount. The issue also reproduces
without Carbon. The corresponding React 18 production/non-Strict hydration and
React 19 Strict Mode hydration checks pass. The fix is deferred; no fork,
consumer-applied patch or styled-components v6 migration is introduced.
This is not an unrestricted Strict Mode/SSR compatibility claim.

## Proposed merge/squash commit classification

Keep a major-release marker even if the branch is squashed. Adapt this footer to
the final reviewed scope; it is documentation, not a request to rewrite history:

```text
feat!: support React 18 and 19 together

BREAKING CHANGE: React and React DOM 18.0 are no longer in the peer range;
upgrade both to at least 18.1.0 or remain on an older compatible Carbon release.
Consumers using older React type definitions must update to definitions with
React.JSX; validated pairs are React types 18.3.23 / DOM 18.3.7 and 19.0.0 /
19.0.0. Deprecated inert props now accept only boolean or string values.
Generated IDs and default names have changed; remove format assumptions or use
explicit unique IDs/names where available. React 17 removal remains separate.
```

The package version and generated changelog remain unchanged until the release
workflow runs. Update these notes if the separate React 17 change is included in
the eventual release.
