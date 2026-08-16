/**
 * Builds a pagination object from query parameters.
 * @param {Object} query  - Express req.query
 * @param {number} [defaultLimit=20] - Default items per page
 * @returns {{ skip: number, limit: number, page: number }}
 */
const getPagination = (query, defaultLimit = 20) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || defaultLimit));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

/**
 * Builds the standard paginated API response envelope.
 * @param {Array}  data       - Array of records for this page
 * @param {number} total      - Total count of matching records
 * @param {number} page       - Current page number
 * @param {number} limit      - Items per page
 * @returns {Object}
 */
const buildPaginationResponse = (data, total, page, limit) => {
  const totalPages = Math.ceil(total / limit);
  return {
    success: true,
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
};

module.exports = { getPagination, buildPaginationResponse };
