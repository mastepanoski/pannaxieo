'use strict'

const defineContext = (globalConfig, server) => ({
  globalConfig,
  getDependency: key => server.app[key],
  addDependency: (key, cnt) => {
    server.app = {
      ...server.app[key],
      [key]: cnt
    }
  }
})

const defineRoute = server => endpointDef => {
  server.route(endpointDef.definition)
}

module.exports = ({
  name,
  version = '0.0.1',
  dependencies = null,
  setup = () => {}
} = {
  name: null,
  version: '0.0.1',
  dependencies: null,
  setup: () => {}
}) => config => {
  if (!name) {
    throw new Error('Se debe definir un nombre para el plugin')
  }

  return {
    register: (server, options) => {
      const afterResolve = server => {
        setup({
          context: defineContext(config, server),
          defineEndpoint: defineRoute(server)
        })
      }

      afterResolve(server)
    },
    name,
    dependencies: dependencies || [],
    version
  }
}
