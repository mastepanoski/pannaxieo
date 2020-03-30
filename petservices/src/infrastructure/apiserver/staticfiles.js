'use strict'

const path = require('path')

module.exports = function (config) {
  return {
    plugin: {
      register: async function (server, options) {
        await server.register(require('@hapi/inert'))
        server.route({
          method: 'GET',
          path: '/files/{param*}',
          handler: {
            directory: {
              path: path.dirname(config.uploadDir),
              listing: true,
              index: false,
              redirectToSlash: true
            }
          }
        })
      },
      name: '@quickwire.FileAssets',
      version: '1.0.0'
    }
  }
}
