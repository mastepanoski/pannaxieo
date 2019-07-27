'use strict'

module.exports = (prevConditions, key, cond, val) => {
  const opts = {
    ...prevConditions
  }

  if (!opts.where) {
    opts.where = {}
  }

  if (!opts.where[key]) {
    opts.where[key] = {}
  }

  opts.where[key][cond] = val

  return opts
}
