'use strict'

const defineContext = (globalConfig, server) => ({
  globalConfig,
  get: (key) => server.app[key],
  add: (key, cnt) => {
    server.app[key] = {
      ...server.app[key],
      [key]: cnt
    }
  }
})

const defineRoute = server => endpointDef => {
  server.route(endpointDef)
}

module.exports = config => ({
  name,
  version = '0.0.1',
  dependencies = null,
  setup = () => {}
} = {
  name: null,
  version: '0.0.1',
  dependencies: null,
  setup: () => {}
}) => ({
  register: (server, options) => {
    const afterResolve = server => {
      setup({
        context: defineContext(config, server),
        defineEndpoint: defineRoute(server)
      })
    }

    if (dependencies) {
      server.dependency(dependencies, afterResolve)
    } else {
      afterResolve(server)
    }
  },
  name,
  version
})
