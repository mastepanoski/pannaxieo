'use strict'

const DEFAULT_LIMIT_PER_PAGE = 10

module.exports = {
  DEFAULT_LIMIT_PER_PAGE,
  calculateOffset: (page, limit = DEFAULT_LIMIT_PER_PAGE) => {
    return (page - 1) * limit
  },
  calculateTotalPages: (total, limit = DEFAULT_LIMIT_PER_PAGE) => {
    return Math.ceil(total / limit)
  },
  calculatePage: (offset, limit = DEFAULT_LIMIT_PER_PAGE) => {
    return Math.floor(offset / limit) + 1
  }
}
