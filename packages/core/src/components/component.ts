import type { Locator } from '@playwright/test';
import type { UiProfile } from '../profile/ui-profile';

/**
 * A component only has behavior. How elements are found comes from `ui` (the profile).
 * `root` limits the scope: a component only looks for elements inside its root.
 */
export abstract class Component {
  constructor(
    protected readonly root: Locator,
    protected readonly ui: UiProfile,
  ) {}
}
