import { test } from '@playwright/test';

/**
 * Wraps a method in a report step named `ClassName.methodName`.
 * `box: true`: on failure, the report points at the line that called the method,
 * not at a line inside the core.
 */
export function step<This, Args extends unknown[], Return>(
  target: (this: This, ...args: Args) => Promise<Return>,
  context: ClassMethodDecoratorContext<This>,
) {
  const methodName = String(context.name);

  return function (this: This, ...args: Args): Promise<Return> {
    const className = this instanceof Object ? this.constructor.name : 'Anonymous';
    return test.step(`${className}.${methodName}`, () => target.call(this, ...args), { box: true });
  };
}
