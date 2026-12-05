import { createBdd } from 'playwright-bdd';
import { test } from '../fixtures'; // import missing in doc snippet
export const { Given, When, Then } = createBdd(test);
