# Framework rules (read before writing code)

Stack: Playwright Test + playwright-bdd + TypeScript (strict) + Zod.

## Architecture and dependency rules
- features/*.feature -> src/steps -> src/fixtures -> src/pages | src/api | src/data -> src/config
- Only import in that direction. ESLint blocks imports across the wrong layer.
- Page objects only do UI and NEVER call the API. The API client does not import Page.
- Only src/config may read process.env.

## Pyramid
- Most business logic is tested at the API layer: tests/api/*.spec.ts (plain Playwright Test, no Gherkin).
- UI covers only a few critical flows: features/*.feature.
- Anything that can be tested through the API is not tested through the UI.

## Required
- Steps: use Given/When/Then from src/steps/bdd.ts, at most ~5 lines, only call fixtures.
- State between steps: only through the `ctx` fixture. Import expect from src/fixtures.
- New page: extend BasePage, follow src/pages/order-detail.page.ts. Declare fields, then assign them in the constructor.
- New step: look for an existing step first; follow src/steps/order.steps.ts. Put step files by domain.
- API responses: always parse with a Zod schema in src/api/schemas.ts.
- Test data: use the factories in src/data, create data through the API in the Given step.
- Gherkin: business language, 3-5 steps per scenario, Given is state, Then is an observable result.
- Login role: tag @admin / @guest (default is user).

## Forbidden
- any, as (except as const), !, @ts-ignore
- waitForTimeout, XPath, long CSS selectors, nth()
- `expect(await x.isVisible())`: use `await expect(x).toBeVisible()`
- Locators, page or request used directly in a step
- Initializing a field from this.page at the declaration site (breaks since Playwright 1.65)
- @only, @fail; @fixme must reference a ticket

## Before reporting done
npm run check && npm run test:api
