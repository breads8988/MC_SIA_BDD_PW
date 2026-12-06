function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Khớp đúng label, cho phép thêm dấu `*` của ô bắt buộc ở cuối.
 *
 * `labelText('Email')` khớp "Email" và "Email *", không khớp "Email xác nhận".
 */
export function labelText(label: string): RegExp {
  return new RegExp(`^\\s*${escapeRegExp(label)}\\s*\\*?\\s*$`);
}
