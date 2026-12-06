<!-- PR title must be a Conventional Commit, e.g. "fix(directory): correct barangay captain names". Feature and fix PRs target `staging` and are squash-merged, so the title becomes the commit. Release PRs (`staging` to `main`) and sync PRs (`main` to `staging`) use a merge commit. Hotfixes target `main`. -->

## Summary

Brief description of the change and why it is needed.

## Changes

-

## Testing

- Tested on: [browsers]
- E2E tests: [pass/fail/NA]

## Related Issues

Closes #

## Checklist

- [ ] `npm run lint`, `npx prettier --check .` and `npm test -- --run` pass
- [ ] UI uses Kapwa tokens only (no raw Tailwind colors)
- [ ] No secrets, API keys or `.env` values are committed
- [ ] Screenshots attached for UI changes
