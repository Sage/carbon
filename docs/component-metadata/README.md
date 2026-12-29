# Component skill metadata

This directory contains the human-authored part of the Carbon React skill. One
JSON file represents one component that has been reviewed for agent use. The
absence of a file means that the component still uses source-generated API data
and uncurated Storybook examples; it does not mean that placeholder guidance
should be added.

## Sources of truth

| Information                                                      | Source                                                 |
| ---------------------------------------------------------------- | ------------------------------------------------------ |
| Public exports, imports, props, types, defaults and deprecations | Component source, read by the generator                |
| Developer usage guidance                                         | Carbon Storybook MDX and stories                       |
| Supplementary design context                                     | Fusion guidance, when available and relevant           |
| Curated decision guidance, pitfalls and example selection        | `docs/component-metadata/<component>.json`             |
| Runnable example implementation                                  | The selected Storybook story                           |
| Agent-facing Markdown                                            | `skills/carbon-react/`, generated; never edit directly |

This split keeps facts that can silently drift tied to code while allowing
maintainers to author product guidance that cannot be inferred reliably.

## Add or review a component

1. Run `npm run skills:status` and confirm the component is listed for active
   review. If it is absent, check whether it is internal, deprecated, or exported
   only from a secondary entry point. Do not expand the public API solely for
   skill coverage.
2. Create a kebab-case JSON file matching the generated component name. Use
   `pill.json` as the structural example, but assess the component independently.
3. Inspect Carbon's Storybook MDX and stories as the primary developer guidance.
   Consult Fusion for supplementary design context when it is available and
   relevant, but do not make curation depend on access to it.
4. Write a concise `summary` that distinguishes the component. Add optional
   sections only when they change an agent's decision; do not repeat the summary
   in `useWhen` or add text merely to fill a section.
5. Metadata may condense Carbon documentation or supplement it with reviewed
   design-system guidance. Do not contradict public component behaviour or
   present a design recommendation as an enforced technical constraint. Preserve
   whether the source describes a recommendation or requirement.
6. Select only stories that demonstrate useful consumer behaviour. Playground
   stories are interactive documentation and should not be curated by default.
   A selected story must resolve to public consumer imports after generation,
   avoid deprecated APIs and components, and produce a focused example that makes
   sense outside Storybook. Inspect the generated example for unresolved
   references to module-level helpers, constants, or assets omitted during
   extraction.
7. Improve the source story when the example itself is incomplete, inaccessible,
   or uses an obsolete pattern. Do not compensate by hand-editing generated
   Markdown.
8. If the generator misreads valid source information or a supported Storybook
   pattern, fix it rather than changing the component to suit the generator. Add
   a focused regression test and put that fix in a separate commit before the
   component curation. Regenerate and review every output affected by the fix.
9. Run `npm run build:skills`, then review the component entry and every generated
   example as an agent-facing consumer would.

### Look for API choices

Pick a common consumer task and read the generated skill as if you were doing
it for the first time. Can you find the right API, tell how it differs from
similar options, and find the relevant part of the example?

- Look for methods, props or callbacks with similar names or signatures that
  behave differently. Check when they run, what they change and where focus
  goes. For example, Data Grid's `focusCell` moves focus to a cell, while
  `editCell` opens the editor for an editable text or dropdown cell.
- Put a short explanation of an API's behaviour in its public type comment so
  the generator can include it. Use the component's Storybook docs and source
  to verify the behaviour.
- Use metadata when it helps explain how APIs work together for a task. Point
  to an existing example where helpful and keep each example focused on the
  task it teaches.

Supported fields:

| Field          | Required | Purpose                                                                |
| -------------- | -------- | ---------------------------------------------------------------------- |
| `component`    | Yes      | Exact generated component name, such as `Pill` or `ButtonNext`.        |
| `summary`      | Yes      | One sentence explaining the component's distinct purpose.              |
| `useWhen`      | No       | Situations not already obvious from the summary.                       |
| `avoidWhen`    | No       | Important boundaries that are clearer without naming one alternative.  |
| `alternatives` | No       | A non-deprecated Carbon component and when to choose it instead.       |
| `pitfalls`     | No       | Non-obvious accessibility, composition or implementation risks.        |
| `examples`     | No       | Story export names and descriptions explaining why each is useful.     |
| `relatedTypes` | No       | Names of supporting types to include in the generated component skill. |
| `playground`   | No       | Reviewed capability highlights and an optional story export override.  |

Use `relatedTypes` for supporting API contracts that agents need alongside the
component props, for example `"relatedTypes": ["DataGridColumn", "DataGridApi"]`.
Names must resolve to type aliases or interfaces exported by the component's
public module. The generator reads their declarations from source.

The generator discovers documented Playground controls from literal
`<Controls include={[...]} />` lists in Storybook MDX. It includes controls
that match public component props and leaves out Storybook-only controls.
Use `playground.highlights` when a supported behaviour needs explanation.
Set `playground.story` only when the story export is named something other
than `Playground`. Keep highlights consistent with the public documentation.

Add the JSDoc tag `@skillHidden` to a prop or a supporting type's property
signature when it is deliberately outside the documented API. The generator
omits it from the skill's API reference and control list and rejects curated
examples where TypeScript identifies use of that property. Select a story
that uses the documented API. The TypeScript API remains available to existing
callers.

Omit an optional field when there is no useful content. If supplied, list fields
must be non-empty. The generator rejects unknown fields, invalid component or
story references, deprecated alternatives, deprecated APIs in curated examples,
and curated examples that retain source-relative imports.

For curated examples, use a render function whose dependencies are declared in
the same story module or imported through a public package entry point. The
generator preserves source order, reports direct cycles between variable
initialisers, and limits extraction to 80 module-level declarations. Recursive
types and functions can be included. Calls made during initialisation can hide
dependencies that this static check cannot see.

Use a self-contained render function or a block-bodied arrow function with
literal story args and an `args` parameter. Storybook decorators and inherited
meta args are outside the standalone example. Playground discovery supports
literal MDX allowlists; dynamic control lists are left to Storybook.

## Completion checklist

- The metadata adds decision-making value and contains no duplicated filler.
- Guidance is grounded in reviewed Carbon documentation, component behaviour, or
  supplementary design-system guidance rather than inferred from the component
  name or API shape.
- Design guidance does not contradict public behaviour or overstate a
  recommendation as a technical constraint.
- Alternatives and selected stories use current, public APIs.
- For a common task, the generated skill explains any API choice that affects
  the result and points to the relevant example when one exists.
- Curated examples are focused, accessible, syntactically valid, and readable
  without interpreting Storybook composition or resolving omitted identifiers.
- The generated component file has accurate imports, props, defaults and
  deprecation details.
- Files changed by the task conform to Prettier without reformatting unrelated
  files.
- Using the Node version declared by `.nvmrc`, `npm run test:skills`,
  `npm run build:skills -- --check`, `npm run type-check`, and `npm run lint`
  pass.
- Relevant component or Storybook tests pass when source behaviour or stories
  changed.

Run `npm run skills:status` to list reviewed components and those still awaiting
authored metadata. Deprecated components are reported separately and do not need
authored metadata unless useful migration guidance is missing. Coverage is
intentionally incremental; CI checks correctness and generated-file drift rather
than requiring filler for every component.
