'use strict'

const path = require('path')
const glob = require('glob')
const Topo = require('topo')

module.exports = function (config) {
  const mods = glob.sync('**/infrastructure/config.js', {
    cwd: path.resolve('src', 'modules'),
    absolute: true
  })
  const context = require('../moduledef/defineContext')(config)

  return {
    plugin: {
      register: (server, options) => {
        if (mods.length) {
          const plugins = new Topo()

          mods.forEach(current => {
            let plugin = require(current)(context)

            if (Object.prototype.hasOwnProperty.call(plugin, 'plugin')) {
              plugin = plugin.plugin
            }

            if (plugin.dependencies && plugin.dependencies.length) {
              plugins.add(plugin, { after: plugin.dependencies, group: plugin.name })
            } else {
              plugins.add(plugin, { group: plugin.name })
            }
          })

          server.register(plugins.nodes, options)
        }
      },
      name: '@quickwire.ModsLoader',
      version: '1.0.0'
    }
  }
}
