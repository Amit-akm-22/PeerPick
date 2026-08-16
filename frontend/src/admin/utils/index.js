/**
 * Utility functions — formatting, helpers used across the admin UI.
 */

/**
 * Format a date string to a readable format.
 * @param {string|Date} date
 * @param {boolean} includeTime
 */
export const formatDate = (date, includeTime = false) => {
  if (!date) return '—';
  const d = new Date(date);
  const opts = { day: '2-digit', month: 'short', year: 'numeric' };
  if (includeTime) {
    opts.hour = '2-digit';
    opts.minute = '2-digit';
  }
  return d.toLocaleDateString('en-IN', opts);
};

/**
 * Format a price value in Indian Rupees.
 * @param {number} price
 */
export const formatPrice = (price) => {
  if (price === null || price === undefined) return '—';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price);
};

/**
 * Truncate a string to a given max length with ellipsis.
 */
export const truncate = (str, max = 50) => {
  if (!str) return '—';
  return str.length > max ? str.slice(0, max) + '…' : str;
};

/**
 * Get initials from a name string.
 */
export const getInitials = (name) => {
  if (!name) return '??';
  return name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
};

/**
 * Convert a camelCase / snake_case string to a readable label.
 */
export const toLabel = (str) => {
  if (!str) return '';
  return str
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\b\w/g, (c) => c.toUpperCase());
};

/**
 * Build a query string from an object, omitting null/undefined/empty values.
 */
export const buildQueryString = (params) => {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== '') {
      qs.append(key, value);
    }
  });
  return qs.toString();
};

/**
 * Debounce a function.
 */
export const debounce = (fn, delay = 300) => {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
};
