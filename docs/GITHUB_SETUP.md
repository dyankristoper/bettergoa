# GitHub Setup

How this repository is configured on GitHub, for the maintainer. Vercel deploys `main` through its Git integration (see [DEPLOY.md](../DEPLOY.md)); GitHub Actions only run checks and releases.

## Workflows

| Workflow file              | Runs on                                  | What it does                                                                                     |
| -------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `quality-check.yml`        | push and PR to `main`                    | Type check, lint, Prettier, unit tests, production build, `npm audit` and an ESLint report        |
| `validate-json-schema.yml` | push and PR to `main`, **path-filtered** | Validates directory, SEO and service-category JSON against their schemas when `src/data/**` changes |
| `zizmor.yml`               | push and PR to `main`                    | Security lint of the workflows themselves                                                        |
| `codeql.yml`               | push and PR to `main`, weekly (Mon)      | CodeQL code scanning for JavaScript/TypeScript and for the workflows (`actions`)                 |
| `dependency-review.yml`    | PR to `main`                             | Fails the PR if it adds a runtime dependency with a known high or critical vulnerability. Dev dependencies are not scanned by default |
| `pr-title.yml`             | PR opened, edited, synchronized, reopened | Checks that the PR title is a Conventional Commit, since it becomes the squash commit           |
| `release-please.yml`       | push to `main`                           | Opens and updates the release PR; merging it tags the release and writes `CHANGELOG.md`          |
| `stale.yml`                | daily                                    | Labels and closes inactive issues and PRs                                                        |
| `e2e.yml`                  | manual only                              | Playwright suite. Off until the tests are ported from Los Baños to Goa                           |
| `verify-contributions.yml` | manual only, job disabled                | Turns verified contribution issues into service data commits. Off until Goa has services data   |

Every workflow pins actions to a full commit SHA, applies least-privilege `permissions` at the workflow or job level, disables persisted checkout credentials, and has a `timeout-minutes` on each job. Dependabot keeps the SHAs current.

## Required status checks

Require these check names in the `main` ruleset. They run on every PR to `main`:

| Workflow          | Check name                      |
| ----------------- | ------------------------------- |
| Quality Check     | `Code Quality Checks`           |
| Quality Check     | `Unit Tests`                    |
| Quality Check     | `Production Build Check`        |
| zizmor            | `zizmor`                        |
| CodeQL            | `CodeQL (javascript-typescript)` |
| CodeQL            | `CodeQL (actions)`              |
| Dependency Review | `Dependency Review`             |
| PR Title          | `PR Title`                      |

Do **not** require:

- `CodeQL`: the separate results check that code scanning adds. The two `CodeQL (...)` analysis jobs above are the ones to require.
- `Validate JSON files against schema`: it is path-filtered and only runs when data files change, so PRs that don't touch them would wait forever.
- `Security Vulnerability Scan` and `Code Complexity Analysis`: they are informational and always pass.

Check names come from each job's `name:`. Renaming a job silently breaks the ruleset, so update both together.

## Ruleset for `main`

Settings → Rules → Rulesets → New branch ruleset, target the default branch, enforcement **Active**:

- Require a pull request before merging, with **0** required approvals. Leave "Require review from Code Owners" off: a solo maintainer cannot approve their own PR.
- Require status checks to pass, using the list above.
- Require linear history.
- Block force pushes.
- Restrict deletions.
- Bypass list: empty, including for the owner.

## Merging

Settings → General → Pull Requests:

- Allow **squash merging** only, with the default commit message set to "Pull request title" and the commit message set to **Blank**, so the squash commit is just the PR title. Mark breaking changes with `!` in the title (`feat!: ...`) so Release Please sees them.
- Turn off merge commits and rebase merging.
- Turn on "Automatically delete head branches".

Because the PR title becomes the commit on `main`, `pr-title.yml` enforces the same types as `commitlint.config.js` (`build`, `chore`, `ci`, `docs`, `feat`, `fix`, `perf`, `refactor`, `revert`, `style`, `test`) and a subject that doesn't start with a capital letter.

## Security features

Settings → Code security:

- Dependency graph: on (needed by `dependency-review.yml`).
- Dependabot alerts and Dependabot security updates: on.
- Dependabot version updates: configured in `.github/dependabot.yml` (GitHub Actions and npm, weekly, grouped, 7-day cooldown; only major bumps of `react`, `react-dom` and `@bettergov/kapwa` are ignored; minor and patch updates still flow).
- Code scanning: CodeQL through `codeql.yml`. Keep CodeQL **default setup off**; it conflicts with the workflow.
- Secret scanning and push protection: on.
- Private vulnerability reporting: on. [SECURITY.md](../SECURITY.md) points reporters to it.

## Release Please token

`RELEASE_PLEASE_TOKEN` is **required** for releases. The default `GITHUB_TOKEN` cannot work: this repo forbids Actions from creating PRs, and GitHub doesn't start workflows for PRs that token creates anyway. Without the secret, `release-please.yml` only logs a notice and succeeds, and no release PR is opened. Create a personal access token:

1. GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token.
2. Resource owner: `dyankristoper`. Repository access: **Only select repositories** → `bettergoa`.
3. Repository permissions: **Contents: Read and write**, **Pull requests: Read and write**, **Issues: Read and write** (Release Please creates `autorelease:*` labels). Scope it to `dyankristoper/bettergoa` only. Metadata: Read is added automatically.
4. Pick an expiry (90 days or less) and put a reminder to rotate it.
5. In the repository: Settings → Secrets and variables → Actions → New repository secret, name `RELEASE_PLEASE_TOKEN`, paste the token.

Releases start from the commit set as `bootstrap-sha` in `release-please-config.json`, so the first changelog doesn't replay the upstream Los Baños history. While the version is below 1.0.0, `feat` bumps the minor version and `fix` bumps the patch version.

## Issues and the project board

New issues must use a form (blank issues are off):

| Form                   | Labels added                 |
| ---------------------- | ---------------------------- |
| Bug report             | `type: bug`, `needs-triage`  |
| Feature request        | `type: feature`, `needs-triage` |
| Data correction        | `type: data`, `needs-triage` |
| Service Contribution   | `contribution`               |

Vulnerabilities go to the private advisory form linked from the issue chooser.

Work is tracked on the "BetterGoa Roadmap" project (https://github.com/users/dyankristoper/projects/1), linked to this repository. Add new issues to it. Its fields are Status (Todo, In Progress, Done), Priority, Phase (P1 deploy, P2 pre-launch, P3 post-launch), Area, Size and Target date. Priority, Phase and Area mirror the labels below. Triage an issue by removing `needs-triage` and adding one label from each group:

- `priority: high` / `medium` / `low`
- `phase: P1 deploy` / `P2 pre-launch` / `P3 post-launch`
- `area: content` / `ui` / `seo` / `ci` / `infra`

PRs link their issue with `Closes #N` (see the PR template), so merging closes the issue.

`CODEOWNERS` assigns every path to @dyankristoper. It mainly matters for outside contributors' PRs, since the owner's own PRs don't need a review request.

## npm install flags

`.npmrc` sets `legacy-peer-deps=true`, so local installs and Dependabot behave the same as CI and Vercel. Workflows, `vercel.json` and `DEPLOY.md` still pass `--legacy-peer-deps` explicitly, which is harmless.
