// Verification / account status
export const USER_STATUS = {
  ACTIVE_VERIFIED: 'active_verified',
  ACTIVE_UNVERIFIED: 'active_unverified',
  DEACTIVATED: 'deactivated',
};

// Listing statuses
export const LISTING_STATUS = {
  ACTIVE: 'active',
  SOLD: 'sold',
  REMOVED: 'removed',
};

// Listing conditions
export const LISTING_CONDITION = {
  NEW: 'new',
  LIKE_NEW: 'like_new',
  GOOD: 'good',
  FAIR: 'fair',
  POOR: 'poor',
};

// Connect request statuses
export const REQUEST_STATUS = {
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  REJECTED: 'rejected',
  CLOSED_SOLD: 'closed_sold',
  CLOSED_REMOVED: 'closed_removed',
};

// Report statuses
export const REPORT_STATUS = {
  PENDING: 'pending',
  REVIEWED: 'reviewed',
  RESOLVED: 'resolved',
  DISMISSED: 'dismissed',
};

// Report reasons
export const REPORT_REASONS = [
  { value: 'inappropriate_content', label: 'Inappropriate Content' },
  { value: 'spam', label: 'Spam' },
  { value: 'misleading_information', label: 'Misleading Information' },
  { value: 'fake_listing', label: 'Fake Listing' },
  { value: 'harassment', label: 'Harassment' },
  { value: 'scam', label: 'Scam' },
  { value: 'other', label: 'Other' },
];

// Shop statuses
export const SHOP_STATUS = { ACTIVE: 'active', INACTIVE: 'inactive' };

// Admin roles
export const ADMIN_ROLES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  MODERATOR: 'moderator',
};

// Location tags for shops
export const LOCATION_TAGS = [
  'Near Gate 1',
  'Near Gate 2',
  'Main Market',
  'Railway Station Area',
  'Bus Stand Area',
  'Campus Hostel Area',
  'Other',
];

// Product type tags for shops
export const PRODUCT_TYPE_TAGS = [
  'Books',
  'Electronics',
  'Furniture',
  'Stationery',
  'Bedding',
  'Daily Essentials',
  'Clothing',
  'Food & Snacks',
  'Sports',
  'Other',
];

// Sidebar navigation items
export const NAV_ITEMS = [
  { label: 'Dashboard', path: '/admin/dashboard', icon: 'LayoutDashboard' },
  { label: 'Users', path: '/admin/users', icon: 'Users' },
  { label: 'Listings', path: '/admin/listings', icon: 'ShoppingBag' },
  { label: 'Requests', path: '/admin/requests', icon: 'GitPullRequestArrow' },
  { label: 'Shops', path: '/admin/shops', icon: 'Store' },
  { label: 'Categories', path: '/admin/categories', icon: 'Tag' },
  { label: 'Reports', path: '/admin/reports', icon: 'Flag' },
  { label: 'Settings', path: '/admin/settings', icon: 'Settings' },
];

export const DEFAULT_PAGE_SIZE = 20;
