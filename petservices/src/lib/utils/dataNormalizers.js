'use strict'

module.exports = Object.freeze({
  normalizeId: id => id ? id.toLowerCase() : id,
  normalizeRepoData: item => item && typeof item.toJSON !== 'undefined' ? item.toJSON() : item
})
