## Unreleased

### Docs

- Docs: credit Zelcus in the GitHub Action metadata.

## 0.4.0

### Feature

- Feature: run 18 Core 2.2.0 accessibility checks (ZMD023–ZMD040) and report the findings as pull-request annotations and SARIF.
- Feature: configure page routes and entry files for checks that need a resolved page, including missing ARIA reference targets (ZMD025).

## 0.3.9

### Bugfix

- Bugfix: validate cross-component depth inputs as non-negative safe integers before analysis and consistently use the documented default of three when the input is omitted or empty.
- Bugfix: include Core 2.0.2 corrections for language tags, directly referenced hidden accessible names, and inline lint-control comment boundaries.

### Security

- Security: update the bundled engine to Core 2.0.2 to prevent crafted script URLs and component paths from causing excessive processing.
- Security: provide verifiable Sigstore signatures for GitHub release downloads.

### Docs

- Docs: add contribution guidance, community conduct and private security reporting policies, bug and feature request forms, and a pull request checklist.

## 0.3.8

### Security

- Security: remove the Action's direct glob and HTTP-client dependency chains by using Node.js file discovery and a tested GitHub runner adapter, preserving annotations and SARIF outputs.
- Security: update the bundled engine to Core 2.0.0, removing its runtime glob dependency chain.

## 0.3.7

### Feature

- Feature: emit canonical Core diagnostics as column-precise GitHub annotations and a SARIF 2.1.0 report path for code-scanning uploads.
- Feature: add Marketplace branding, versioned first-screen onboarding, and tested metadata, input, output, and failure-behavior documentation.

### Docs

- Docs: correct public workflow examples to the existing `v0.3.6` Action release tag.
- Docs: align Action metadata, workflow examples, and README copy with the
  approved ZemDomu GitHub Action name, pull-request annotation outcome,
  supported cross-component scope, and static-analysis limits.

### Security

- Security: add a fail-closed public-repository policy and mirror gate that reject unapproved Markdown, internal agent material, local credentials, and secret-shaped content before publication.

### Chore

- Chore: align file discovery on the same supported glob major as Core while preserving the Action input contract.
- Chore: add the tracked MIT license and explicit package ownership metadata.
- Chore: publish the exact verified Action bundle with matching changelog notes, public tag, and non-draft GitHub release through fail-closed release automation.
- Chore: run the Action on GitHub's Node.js 24 runtime.
- Chore: remove the unused `@actions/github` runtime dependency from the bundled Action graph.

### Bugfix

- Bugfix: make file discovery deterministic across path separators while excluding hidden files, dependencies, directories, and symlink traversal.
- Bugfix: ignore imported stylesheets and other non-code assets during cross-component analysis instead of reporting parser errors for them.

## 0.3.6

### Security

- Security: update the undici override and lockfile to patched GitHub Action runtime dependencies.
- Security: override @isaacs/brace-expansion to 5.0.1 to address the dependabot alert.
- Security: refresh Action dependency overrides to clear npm audit vulnerabilities in the bundled action runtime.

### Bugfix

- Bugfix: bundle updated requireLinkText behavior for accessible link names.
- Bugfix: bundle updated requireHtmlLang validation for invalid language tags.
- Bugfix: bundle updated requireAltText behavior for inline SVG icons.

### Feature

- Feature: surface `requireDocumentTitle` (ZMD019) violations in GitHub Action annotations.
- Feature: surface `requireSingleMain` (ZMD020) violations in GitHub Action annotations.
- Feature: surface `ariaValidAttrValue` (ZMD021) violations in GitHub Action annotations.
- Feature: add npm funding metadata linking to Buy Me a Coffee for `npm fund`.

### Chore

- Chore: bundle ZemDomu Core 1.3.20 and refresh the tracked GitHub Action distribution.

## 0.3.5

### Feature

- Feature: surface unresolved TODO-ZMD placeholders (ZMD018)

### Docs

- Docs: note button accessible-name checks (text, aria-label, aria-labelledby, labeled content)

### Security

- Security: upgrade GitHub Actions SDK dependencies to address undici advisory.

### Chore

- Chore: bump zemdomu core dependency to 1.3.17.
## 0.3.4

- Chore: bump zemdomu core dependency to 1.3.15
