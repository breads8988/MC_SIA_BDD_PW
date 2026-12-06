export function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Matches a label exactly, allowing a trailing `*` that marks a required field.
 *
 * `labelText('Email')` matches "Email" and "Email *", but not "Email confirmation".
 */
export function labelText(label: string): RegExp {
  return new RegExp(`^\\s*${escapeRegExp(label)}\\s*\\*?\\s*$`);
}
