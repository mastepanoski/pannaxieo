'use strict'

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
}) => context => {
  if (!name) {
    throw new Error('Se debe definir un nombre para el plugin')
  }

  return {
    register: (server, options) => {
      setup({
        context,
        defineEndpoint: defineRoute(server)
      })
    },
    name,
    dependencies: dependencies || [],
    version
  }
}
