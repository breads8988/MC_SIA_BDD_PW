import type { Locator } from '@playwright/test';
import type { UiProfile } from '../profile/ui-profile';

/**
 * Component chỉ có hành vi. Cách tìm phần tử lấy từ `ui` (profile).
 * `root` giới hạn phạm vi: component chỉ tìm phần tử bên trong root.
 */
export abstract class Component {
  constructor(
    protected readonly root: Locator,
    protected readonly ui: UiProfile,
  ) {}
}
