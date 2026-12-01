# React 18/19 public API and breaking-change review

- Reviewed: 2026-12-01
- Baseline: Carbon 164.1.0, `6b3626c6ea16a5051d621b58e8a2666e469408dc`
- Candidate code: `c50a899` on `spike/react-19-baseline-inventory`
- Release recommendation: **major**, with the migration notes below
- Status: documentation prepared; final release-candidate validation and a
  consuming-team prerelease trial remain pending

## Public surface

The baseline and candidate declarations were rebuilt from their source trees.
Both expose 161 non-internal `index` entry points and 367 root exports. No entry
point or named/default export was removed or added in that comparison. The root
and component export files were also checked against the branch diff.

Changed `Props`/`Handle` snapshots include inherited props, so public types are
reviewed even when their implementation lives under `__internal__`. For example,
Dialog's internal implementation supplies public Dialog, Alert, Confirm and
Sidebar focus-ref types; PopoverContainer exports its render-prop ref types.
Those changes are public. A private file path alone is not an API classification.

There are 44 changed property records across entry points (including re-exports)
and 29 changed callable-signature records. The signature text changes are scoped
JSX return annotations. No newly required or removed prop was found in the
compared public prop types. Sixteen distinct changed public prop types passed
bidirectional structural assignment checks under React 18.3.23 definitions.
That assignment check does not detect an `any`-to-concrete literal restriction;
the separate inert probe below does. These checks support the review, rather
than proving compatibility for all possible consumer programs.

## Release-impact decisions

| Change                                                                                              | Classification                                                                                                            | Consumer action                                                                                                                                                                                                                                   |
| --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| React / React DOM `^18.0.0` becomes `^18.1.0`                                                       | Breaking minimum-version change                                                                                           | Upgrade both runtime packages to at least 18.1.0, or stay on a Carbon release that allows 18.0.                                                                                                                                                   |
| Public declarations use `React.JSX`                                                                 | Breaking for older type definitions without that namespace                                                                | Update React type packages while retaining the chosen runtime major. Validated React 18 types are 18.3.23 / DOM 18.3.7; React 19 types start with the tested 19.0.0 pair. These are validated baselines, not claimed earliest compatible patches. |
| Deprecated `Option`, `ActionOption`, `SimpleSelect` inert props become explicit `boolean \| string` | Treat as a breaking type correction                                                                                       | Remove arbitrary number/object/array values. Prefer a boolean when inert applies. SimpleSelect still ignores this deprecated prop.                                                                                                                |
| Generated IDs and default names use hydration-safe React IDs                                        | Observable markup change; include in conservative breaking-change notes                                                   | Remove UUID/format assumptions and update affected snapshots. Supply explicit unique IDs/names where exposed and needed; use roles/labels in tests.                                                                                               |
| Public ref inputs explicitly include nullable targets and read-only ownership                       | Compatibility typing change under the tested React 18 definitions; migration guidance needed when adopting React 19 types | Use `useRef<Element \| null>(null)`, check `.current`, and avoid writing through borrowed render-prop refs. Object and void-callback refs remain supported.                                                                                       |
| Forwarded callback cleanup and null delivery                                                        | Ref lifecycle bug fixes                                                                                                   | Balance attachment/cleanup and accept null for void callbacks; do not assume identical Strict Mode counts between React majors.                                                                                                                   |
| Popover Escape priority, submenu/Sidebar focus, Toast timer cleanup, preserved child keys           | Behavioural bug fixes                                                                                                     | Verify dismissal/focus flows and callback expectations in consumer integration tests. No component prop was removed for these fixes.                                                                                                              |
| Day Picker 9.3.2 to 9.4.4; transition-group types become a published dependency                     | Declaration/packaging fixes                                                                                               | No consumer declaration patch or forced peer install is required.                                                                                                                                                                                 |
| react-markdown 8 to 10                                                                              | Development/Storybook dependency change                                                                                   | Not a new Carbon runtime peer requirement or a consumer Markdown API migration.                                                                                                                                                                   |

The inert negative probe used the actual baseline and candidate declarations with
React 18.3.23 and `skipLibCheck: true`. The old indexed React HTML attribute type
resolved to `any`; number/object/array assignments compiled. The candidate rejects
all three with TS2322 while preserving string and boolean inputs. The old lookup
can itself fail with strict library checking; this review does not claim it was
a sound declaration. Its correction is still recorded conservatively for users
whose existing builds accepted those values.

The explicit nullable ref changes remain structurally compatible in the React 18
comparison. Scoped JSX annotations preserve the element/return contracts under
the tested definitions. This does not promise that arbitrary custom JSX
augmentations or old React definitions work unchanged.

Internal ReactElement type parameters, child-cloning guards and the FlatTable
styled footer flag are not new public component props. No standard hook was
replaced with `use`, no ref-as-prop-only component API was introduced, and no
styled-components fork or v6 dependency was added.

## Versioning and release notes

The existing `feat!: support React 18.1 and 19 peer ranges` commit (`8a5a1f7`)
already includes a `BREAKING CHANGE:` footer for the React 18 floor. A major
release is required regardless of the additional compatibility notes above.
Do not rewrite pushed commits. Preserve the highest release classification when
merging/squashing, and include all migration impacts in the final release notes.
A proposed combined footer is in [the draft notes](./release-notes.md).
The draft file is not automatically consumed by semantic-release; carry its
migration text into the final release notes and merge/squash commit as applicable.

Leave `CHANGELOG.md`, the package version and publication to the normal release
workflow. This review does not assign a version/date or publish a prerelease.
React 17 removal remains separate: the candidate still declares `^17.0.2` and
keeps its runtime fallback. Align release documentation and metadata with that
separate change before publication; do not silently claim it was removed here.
The React 18/19 checks do not establish renewed React 17 validation.

## Remaining release gates

- Validate the final unmodified-peer candidate on React 18/19: builds, strict
  consumer declarations, full Jest coverage, full Playwright and required
  Storybook/visual checks. Confirm hosted CI is green for that candidate.
- Build and pack that same candidate; repeat normal consumer installation and
  type/build smoke checks, including the minimum supported versions. Earlier
  distributable/integration checks are evidence, not final-candidate sign-off.
- Arrange the prerelease channel and a consuming-team trial, preferably with
  one React 18 application and one React 19 application. The existing release
  workflow is not changed to publish a prerelease by this documentation pass.
- Finalise the React 17 coordination, migration notes and release classification,
  then remove the release-candidate status wording when officially publishing.

The styled-components 5.3.11 React 18 development Strict Mode hydration cleanup
issue is accepted and documented, not a blocker requiring a fork in this work.
All 15 previous Playwright skips were restored and checked on both React majors;
there is no remaining skip-review gate from that inventory.
