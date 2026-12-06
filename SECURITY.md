# Security Policy

## Supported versions

Only the `main` branch, which is what https://bettergoa.vercel.app serves, receives security fixes. Older releases and tags are not patched.

| Version         | Supported |
| --------------- | --------- |
| `main`          | Yes       |
| Anything else   | No        |

## Reporting a vulnerability

Report vulnerabilities privately through GitHub:

1. Open the repository's **Security** tab.
2. Click **Report a vulnerability**.
3. Describe the issue, the affected URL or file, and the steps to reproduce it.

Direct link: https://github.com/dyankristoper/bettergoa/security/advisories/new

Do **not** open a public issue, pull request or discussion for a vulnerability. If you have already opened one by mistake, close it and file a private report instead.

This is a volunteer project with a single maintainer. Reports are acknowledged on a best-effort basis, and you will be credited in the advisory unless you ask not to be.

## Scope

In scope:

- The static site built from this repository and deployed on Vercel.
- The `/api/weather` Vercel function (`api/weather.ts`).
- The GitHub Actions workflows in `.github/workflows/`.

Out of scope:

- The Cloudflare Pages Functions backend in `functions/` (admin API, OpenLGU, D1). It is not deployed for BetterGoa.
- Third-party services the site reads from, such as the shared BetterGov Meilisearch instance, OpenWeatherMap, PAGASA and BSP. Report issues with those to their owners.
- Wrong or outdated public information about officials, barangays or services. Use the **Data correction** issue form for that.
