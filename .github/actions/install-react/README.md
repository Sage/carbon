# React CI dependency setup

CI tests React 18 and 19 independently. The canonical `package.json` and
`package-lock.json` remain the React 18 development baseline. Published peer
ranges are managed separately from this CI configuration.

The composite action runs three steps in a fresh checkout:

1. Prepare the selected dependency tree. React 18 uses the canonical files
   unchanged. React 19 applies `react-19-lock.json` to the job's working copy.
2. Run `npm ci` with the repository's existing npm policy.
3. Verify the installed React, React DOM, and both type packages against the
   selected lockfile, then check their installed dependency status with `npm ls`.

The React 19 overlay contains npm-generated metadata for React 19.3.1, React DOM
19.3.1, both 19.3.0 type packages, and their required `scheduler` and `csstype`
versions. It preserves the canonical `@types/prop-types` entry because other
dependencies, including react-markdown 8, still require it. The metadata includes
exact versions, registry URLs, and integrity hashes. No npm
resolution step, forced peer resolution, or unrelated dependency update occurs
in CI. Only the four development dependencies change in the manifest; published
peers and other dependencies are preserved.

Use Node and npm versions satisfying the repository engines. To reproduce an
installation locally, use a disposable checkout and run:

```sh
node .github/actions/install-react/configure-react.mjs prepare 19
npm ci
node .github/actions/install-react/configure-react.mjs verify 19
npm ls react react-dom @types/react @types/react-dom --depth=0
```

Use `18` in a fresh canonical checkout for the other matrix leg. Test the setup
with `node --test .github/actions/install-react/configure-react.test.mjs`.

When upgrading the React 19 test versions, regenerate the corresponding lockfile
metadata using npm in a disposable checkout. Update the overlay's four direct
versions and the required React dependency entries, preserve the canonical
non-React dependency graph, and validate a clean `npm ci` before running both
matrix legs. Keep the overlay consistent with npm's lockfile format.

## Matrix and reports

- Builds and Jest coverage run on Node 24/26 with React 18/19. Type checks also
  have explicit React 18/19 jobs using `.nvmrc`; each build includes type checking.
- Playwright runs eight shards for each React major, using `.nvmrc` and the
  existing pinned Linux Playwright image. Report merging uses Node 24: with
  Playwright 1.55, the local Node 26 merge exited successfully without producing
  reports, while Node 24 replayed the same blobs correctly. The merge job checks
  that the HTML file exists before uploading it.
- Jest coverage is merged and checked independently for each Node/React pair.
  Playwright blob, HTML, and accessibility artifacts are separated by React major.
- Dependency caches contain npm downloads, not shared `node_modules` trees.

These workflows run on pull requests; Playwright also runs on pushes to `master`.
Review required status checks when adopting the new matrix job names.

## Integration order

This change adds validation; it does not enable React 19 support by itself.
Land the outstanding component fixes and React 19 runtime, type and dependency
compatibility fixes before merging these required workflow jobs. The React 19 leg should expose missing prerequisites
rather than allowing its failures to pass. Published React peer ranges and React
17 removal remain separate release changes.
