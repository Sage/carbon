# Getting Your Dev Environment Started

This guide will provide you with the information you need to be able to get started on your development journey.

- [Getting Your Dev Environment Started](#getting-your-dev-environment-started)
  - [Prerequisites](#prerequisites)
    - [Node.js \& NPM](#nodejs--npm)
    - [Git](#git)
      - [New to Git?](#new-to-git)
      - [Git Alias](#git-alias)
    - [Signing commits](#signing-commits)
  - [First time setup](#first-time-setup)
  - [Optional supplementary tools](#optional-supplementary-tools)

## Prerequisites

### Node.js & NPM

Carbon uses Node.js 26 for development and releases, as specified in `.nvmrc`. We support Node.js 24.15.0 or newer within the 24.x line and Node.js 26.x, and test and build against both majors in CI. Node.js 22 is no longer supported.

Use npm 11.21.3 or newer, as required by `package.json#engines`. CI pins npm to 11.21.3 on both supported Node.js versions.

We recommend using [nvm](https://github.com/nvm-sh/nvm) to install and select the default Node.js version:

```sh
# Check node version you're currently using:
node --version

# Install and select the default version for Carbon:
nvm install
nvm use

# Install the npm version used in CI:
npm install --global npm@11.21.3

# Verify the npm version:
npm --version
```

If you are a Windows user, you'll need to [enable the Windows Subsystem for Linux (WSL)](https://learn.microsoft.com/en-us/windows/wsl/install) to allow you to execute our scripts.

### Git

To find out if you already have a version of Git installed on your machine, simply run
`git --version` in your terminal or command line. If you have Git installed, you will receive a console output similar to this: `git version 2.23.0`

If you do not have Git already installed, you can download the latest version of Git from [here](https://git-scm.com/downloads).

#### New to Git?

If you are new to Git, it can be a little overwhelming at first. Luckily there are a lot of dedicated information and training for Git. Atlassian have an easy to understand and informative article that explains [the Feature Branch workflow.](https://www.atlassian.com/git/tutorials/comparing-workflows/feature-branch-workflow)

Pluralsight also offers excellent training courses ranging from beginner to advanced users. A good place to start is with the [How Git Works](https://app.pluralsight.com/library/courses/how-git-works/table-of-contents) training course. This will start you off with the very basic principles of Git.

#### Git Alias

You need to add the following to `~/.gitconfig`:

```shell
[alias]
        pr = "!f() { git fetch -fu ${2:-origin} refs/pull/$1/head:pr/$1 && git checkout pr/$1; }; f"
        pr-clean = "!git checkout master ; git for-each-ref refs/heads/pr/* --format=\"%(refname)\" | while read ref ; do branch=${ref#refs/heads/} ; git branch -D $branch ; done"
```

This allows you to review PRs very easily. For example, if you are reviewing [https://github.com/Sage/carbon/pull/2408/](https://github.com/Sage/carbon/pull/2408/), you can use `git pr 2408` which will check out a new branch named pr/2408. This gives you the ability to review, change branches, merge and make experimental changes. The second command `git pr-clean` removes all branches that start with pr/. This is a useful for housekeeping of branches.

### Signing commits

Carbon requires all git commits to be signed with a GPG key for verification. To set this up, please follow these instructions [to create a GPG key](https://docs.github.com/en/authentication/managing-commit-signature-verification/about-commit-signature-verification#gpg-commit-signature-verification) and associate it with Git and your GitHub account.

Then add this to your shell profile (i.e`~/.zshrc` or `~/.bashrc`), so `gpg-agent` can prompt for your passphrase:

`export GPG_TTY=$(tty)`

Then execute this command to sign all of your commits by default:

`$ git config --global commit.gpgsign true`

Restart of gpg-agent may be required. Use the command below to kill it (it will start next time its needed):

`$ gpgconf --kill gpg-agent`

## First time setup

Run the following command once to set-up your local environment:

```sh
npm run setup
```

Storybook 11 requires TypeScript 5.9 or newer. When upgrading Storybook, upgrade TypeScript first if necessary and run `npm run type-check` before running the Storybook upgrader.

For function-based stories, assign annotations directly with `Story.args`, `Story.argTypes`, `Story.parameters`, and `Story.storyName`. Storybook 11 ignores the legacy `Story.story = { ... }` form, including default args and Chromatic snapshot overrides.

Storybook uses its native docgen server. The middleware in `scripts/storybook/docgen-provider.mjs` filters inherited third-party and Storybook-only props and restores prop-level `@deprecated` tags, which the native React extractor currently omits. It applies to main components and subcomponents without changing component source or story overrides. The `experimental_docgenProvider` API and React metadata shape are upgrade-sensitive: run `node --test scripts/storybook/*.test.mjs` and check prop tables when upgrading Storybook.

The sidebar groups main component stories under `Components/`, followed by Experimental and the existing documentation sections. Component story metadata and standalone component MDX pages retain explicit IDs from before this grouping change, so existing story and documentation links remain valid. When reorganising stories, preserve those IDs rather than deriving new ones from the sidebar title. No Storybook dependency patch is required.

The standalone Welcome landing page lives in `.storybook/welcome-page/welcome.mdx` and is the first entry in the stories configuration. Link to it using `?path=/docs/welcome--docs`.

The Welcome showcase uses current Carbon components with fictional, in-memory invoice data. Its summary uses Tile, its invoices use the subtle-white Table variant, and its highlighted code uses Storybook's Source block. The building-block previews demonstrate a profile that starts in its Skeleton state and uses a "Finished loading" Switch to reveal matching Portrait/Typography content, plus a meeting planner using Date Input, Select, and Message. The planner only previews details; it does not book meetings. Standalone MDX receives tokens through the shared docs container, rather than the component canvas decorators. When changing the showcase, check search, filtering, sorting, invoice dialogs, profile loading/finished layout alignment, meeting date validation and calendar/Select keyboard interaction, reduced-motion Skeleton rendering, code examples, and narrow-screen layouts. The footer's npm badge links to the latest published package, independently of the documentation version being viewed.

Local Storybook development replaces the Sage/no-theme selector with a **Theme (dev)** toolbar menu offering Light, Dark, and System. The preference is saved locally and synchronises the manager, docs pages (including Welcome), and component canvases without reloading. System follows changes to the operating system preference. Static builds, including Chromatic, keep the existing theme selector, omit the development control, and keep the shared wrappers and Storybook UI in light mode, regardless of saved preferences; explicitly themed examples such as the Tokens Wrapper Dark Mode story retain their own mode.

Dark mode is an internal compatibility preview, not a claim that every component and legacy example supports it. Check custom surfaces, text, links, focus states, validation, and portalled dialogs/dropdowns in both modes. Welcome's hero keeps its own light token scope to preserve its black/Sage-green branding and inverse controls; the code window also intentionally stays dark.

Now you're ready to contribute!

## Optional supplementary tools

If you use VSCode, we suggest using the following extensions as useful aids:

- [Auto Close Tag](https://marketplace.visualstudio.com/items?itemName=formulahendry.auto-close-tag) - automatically adds the closing tags for HTML and XML.
- [Auto Rename Tag](https://marketplace.visualstudio.com/items?itemName=formulahendry.auto-rename-tag) - automatically renames HTML and XML tags.
- [CodeSnap](https://marketplace.visualstudio.com/items?itemName=adpyke.codesnap) - lets you take screenshots of your code and save them to a clipboard.
- [Code Spell Checker](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker) - basic spelling checker that works well with many file types. There is an [additional extension for getting the British English dictionary](https://marketplace.visualstudio.com/items?itemName=streetsidesoftware.code-spell-checker-british-english).
- [ESLint](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint) - a code quality tool that checks your code for syntax errors and can automatically fix the syntax errors.
- [GitLens](https://marketplace.visualstudio.com/items?itemName=eamodio.gitlens) - provides a list of complementary features for use with git repositories, such as in-editor file annotations identifying who changed a line of code last.
- [markdownlint](https://marketplace.visualstudio.com/items?itemName=DavidAnson.vscode-markdownlint) - linter and style checker for markdown files.
- [MDX](https://marketplace.visualstudio.com/items?itemName=unifiedjs.vscode-mdx) - official extension for supporting MDX files.
- [Package Json Upgrade](https://marketplace.visualstudio.com/items?itemName=codeandstuff.package-json-upgrade) - adds in-editor file annotations to `package.json` stating if an installed package has a newly available version.
- [Playwright Test for VSCode](https://marketplace.visualstudio.com/items?itemName=ms-playwright.playwright) - for running Playwright tests directly within VSCode.
- [Total TypeScript](https://marketplace.visualstudio.com/items?itemName=mattpocock.ts-error-translator) - provides human-readable hints for TypeScript errors that are difficult to decipher.
- [vscode-styled-components](https://marketplace.visualstudio.com/items?itemName=styled-components.vscode-styled-components) - this extension helps with the readability of the code for styled-components. The tool highlights syntax and reports any syntax errors in the code.
