'use strict'

const path = require('path')
const glob = require('glob')

module.exports = function (config) {
  const routes = glob.sync('**/routes.js', {
    cwd: path.resolve('src', 'features'),
    absolute: true
  })

  return {
    plugin: {
      register: (server, options) => {
        const transformedRoutes = routes.reduce((prev, current) => {
          return prev.concat(require(current)(config))
        }, [])
        server.route(transformedRoutes)
      },
      name: 'naxieo.petservices.Router',
      version: '1.0.0'
    }
  }
}
