'use strict'

module.exports = (page, pageSize) => {
  const offset = (page - 1) * pageSize

  return {
    offset: offset,
    limit: offset + pageSize
  }
}
