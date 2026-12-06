const finder = { locator: (selector: string) => selector };
const rowName = 'Jane';

export const badRow = finder.locator(`//tr[td='${rowName}']`);
