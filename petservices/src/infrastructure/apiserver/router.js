'use strict'

const path = require('path')
const glob = require('glob')

module.exports = function (config) {
  const mods = glob.sync('**/infrastructure/config.js', {
    cwd: path.resolve('src', 'modules'),
    absolute: true
  })

  return {
    plugin: {
      register: (server, options) => {
        mods.map(current => {
          server.register(require(current)(config))
        })
      },
      name: '@naxieo.pan.ModsLoader',
      version: '1.0.0'
    }
  }
}
