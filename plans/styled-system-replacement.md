# Styled-system replacement delivery plan

This is an execution plan for replacing Carbon's internal use of
`styled-system`. It is deliberately not an RFC: it records agreed delivery
work rather than proposing a new public feature.

Source: [PR #8242](https://github.com/Sage/carbon/pull/8242).

## Delivery phases

1. **Plan** — land this document so the work, scope and follow-up ownership
   are visible in the repository.
2. **Compatibility utilities** — add Carbon-owned, styling-engine-neutral
   style-prop types and rule generators. They preserve the supported
   `styled-system` behaviour for spacing, layout, flexbox, grid, position,
   background and colour props. Spacing also accepts Carbon global-space
   aliases.
3. **Box adoption** — make `Box` the first consumer, with a small
   styled-components adapter at its boundary. Its public API and legacy numeric
   spacing behaviour remain unchanged.

Each phase is a separately reviewable and releasable pull request.

## Compatibility rules

- Numeric spacing indexes a supplied `theme.space`. With no provider (or an
  empty theme), it uses equivalent new global-space tokens. A non-empty theme
  without `space` retains styled-system's numeric pixel fallback. Box does not
  inject the legacy base theme.
- Numeric `gap`, `rowGap` and `columnGap` always use the new global-space tokens,
  independently of theme providers and consumer scales. CSS strings pass through
  unchanged. These gap props remain distinct from the grid-gap compatibility
  utilities, which honour the supplied scale.
- New token references require their definitions, for example from TokensWrapper.
  They do not fall back to legacy CSS variables. Consumers that only define or
  override legacy variables must supply a spacing scale for ordinary spacing,
  and use new token definitions or explicit CSS strings for gaps.
- Consumer theme scales, palette overrides and breakpoint configuration remain
  supported. CarbonProvider is unchanged for components still using the theme.
- Legacy color aliases retain their existing values through standalone defaults;
  they do not require construction or injection of a legacy theme. New APIs
  should use design tokens directly.
- Token aliases (`none`, `3xs` through `4xl`) are additive and resolve to the
  corresponding global-space CSS variables.
- Responsive arrays, responsive objects, custom scales, zero and negative
  spacing remain supported where `styled-system` supported them.
- Negative margins negate resolved CSS lengths and tokens with `calc(-1 * ...)`.
  This intentionally fixes styled-system's invalid `-var(...)` output rather
  than preserving it in the compatibility comparisons. Numeric scales and raw
  pixel fallbacks retain their existing negative-value semantics.
- Responsive arrays use the existing default breakpoints when none are supplied,
  preserve null slots, and ignore entries beyond the configured breakpoints.
  Responsive-object rules retain styled-system's ordering after props are merged.
- The compatibility utilities return Carbon-owned plain style objects and must
  not import `styled-components`.

## Out of scope for these phases

- Removing `styled-system` or its type packages. Other Carbon components still
  use them, so the dependency remains installed.
- `BoxNext`, codemods, ESLint migration rules, or consumer migration guidance.
- Migrating components other than `Box`.

## Review and verification

The utilities need direct compatibility coverage against the supported
`styled-system` behaviour and focused token-alias tests. The Box change must
retain its unit, TypeScript and component/Playwright coverage. Future component
migrations should reuse these utilities before dependency removal is proposed.
