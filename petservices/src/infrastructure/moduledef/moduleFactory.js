'use strict'

module.exports = ({
  name,
  version = '0.0.1',
  dependencies = null
} = {
  name: null,
  version: '0.0.1',
  dependencies: null
}) => ({
  register: (server, options) => {
    const afterResolve = server => {
      // resolve routing here.
    }

    if (dependencies) {
      server.dependency(dependencies, afterResolve)
    }
  },
  name,
  version
})
