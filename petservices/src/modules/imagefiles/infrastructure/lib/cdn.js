'use strict'

const path = require('path')

module.exports = function (config) {
  const normalizeUrl = resource => {
    let out = (config.cdn[config.cdn.length - 1] === '/' ? config.cdn.substring(0, config.cdn.length - 1) : config.cdn)
    out += '/files' + config.uploadDir.replace(path.dirname(config.uploadDir), '').replace(/\\/, '/').replace(path.resolve('.'), '')
    out += '/' + resource

    return out
  }

  const urlResolve = resource => {
    if (resource && Array.isArray(resource)) {
      return Object.keys(resource).reduce((result, key) => {
        result[key] = normalizeUrl(resource[key])
        return result
      }, {})
    }
    if (resource) {
      return normalizeUrl(resource)
    } else {
      return null
    }
  }

  return Object.freeze({
    urlResolve
  })
}
