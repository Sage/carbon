---
name: curate-carbon-component
description: Curate or review one Carbon React component's authored skill metadata and agent-facing Storybook examples. Use when extending component skill coverage or changing docs/component-metadata; do not use for ordinary component implementation alone.
---

# Curate a Carbon component

Read `docs/component-metadata/README.md` before making changes. It defines the
source-of-truth split, metadata fields, example criteria, and completion checks.

Keep the task to one active component unless the user requests a wider scope. If
a component has not been chosen, run `npm run skills:status` and select from the
active components awaiting review; do not spend coverage effort on deprecated
components unless migration guidance is specifically needed. Confirm each target
appears in that report before adding metadata. If it does not, establish whether
it is internal, deprecated, or available only from a secondary entry point; do
not expand the public API solely to make it eligible for skill generation.

Inspect the component source, its Storybook stories and MDX, and its current
generated component file before authoring metadata. Carbon source and Storybook
are the primary developer-facing sources. Metadata may condense them or add
reviewed Fusion guidance, but Fusion is not a prerequisite. Do not infer guidance
from prop names, contradict public component behaviour, or present a design
recommendation as an enforced technical constraint. Add only guidance that
changes an agent's decisions. Omit optional fields instead of repeating the
summary or filling a template.

Apply the guide's API-choice check to a common consumer task. Look for similar
methods, props or callbacks where choosing the wrong one changes the result.
Explain verified behaviour in public type comments and use metadata for
guidance that connects APIs across a task.

Keep capability and design decisions separate. Explain what props and visual
variants enable, plus any technical constraints, without prescribing when a
designer should choose them. Preserve whether reviewed guidance describes a
recommendation or a requirement. Prescriptive guidance belongs here only when it
is needed for component selection, accessibility, implementation correctness, or
an explicit requirement.

Curate a small set of focused, consumer-useful stories. Do not curate playground
stories or examples using deprecated APIs or components. Preserve the Storybook
patterns the project wants to use; improve the extractor or source story when
necessary rather than rewriting stories merely for extraction. If a selected
example is incomplete or inaccessible, correct the source story so Storybook and
the skill remain aligned. Inspect the generated example for unresolved references
to module-level helpers, constants, or assets as well as invalid imports; it must
stand alone outside Storybook.

If valid source information or a supported Storybook pattern is extracted
incorrectly, fix the generator instead of changing the component to suit it. Add
a focused regression test, regenerate and review every affected output, and keep
the generator fix in a separate commit before the component-curation commit.

Format only files changed by the task with Prettier. Do not run broad write-mode
formatting commands that modify unrelated files.

Never edit `skills/carbon-react/` directly. Run `npm run build:skills`, inspect
the generated component and every linked example. Use the Node version declared
by `.nvmrc`, then run:

```shell
npm run test:skills
npm run build:skills -- --check
npm run type-check
npm run lint
```

Run relevant component or Storybook tests when source behaviour or stories have
changed.

Finish only when the generated guidance is concise, imports and props are
current, deprecations are represented accurately, examples are understandable
without Storybook context, and the checks pass.
