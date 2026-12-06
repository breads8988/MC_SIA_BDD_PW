/**
 * Gives a test a `create` function and removes everything it created when the test ends,
 * newest first. A failed removal is logged and does not fail the test.
 *
 * Call it INSIDE a fixture of the project: Playwright reads the fixture's source to find
 * its dependencies, so the first parameter must stay an object pattern like `{ api }`.
 *
 * ```ts
 * createClaim: async ({ api }, use) => {
 *   await withCleanup(use, (newClaim: NewClaim) => api.createClaim(newClaim), (claim) => api.deleteClaim(claim.id));
 * },
 * ```
 */
export async function withCleanup<Input, Item>(
  use: (createItem: (input: Input) => Promise<Item>) => Promise<void>,
  createItem: (input: Input) => Promise<Item>,
  removeItem: (item: Item) => Promise<void>,
): Promise<void> {
  const createdItems: Item[] = [];

  await use(async (input) => {
    const item = await createItem(input);
    createdItems.push(item);
    return item;
  });

  for (const item of createdItems.reverse()) {
    try {
      await removeItem(item);
    } catch (error) {
      console.warn('[withCleanup] failed to remove test data:', error);
    }
  }
}
