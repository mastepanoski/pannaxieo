'use strict'

const moduleFactory = require('../moduleFactory')
const defineContext = require('../defineContext')

/* global describe */
/* global expect */
/* global it */
/* global jasmine */

jasmine.DEFAULT_TIMEOUT_INTERVAL = 60000

describe('Testing moduleFactory', () => {
  it('It should return a module plugin', () => {
    const config = {
      something: '123'
    }
    const sampleEndoint = {
      definition: {
        path: '/1234'
      }
    }
    const sampleServer = {
      dependency: function (dependencies, afterResolve) {
        afterResolve(this)
      },
      route: endpoint => {
        expect(endpoint).toEqual(sampleEndoint.definition)
      }
    }

    const modDef = {
      name: 'mod-1',
      version: '1.0.0',
      setup: ({
        context,
        defineEndpoint
      }) => {
        expect(context).toHaveProperty('globalConfig', config)
        defineEndpoint(sampleEndoint)
      }
    }
    const mod = moduleFactory(modDef)(defineContext(config))

    expect(mod).toHaveProperty('name', modDef.name)
    expect(mod).toHaveProperty('version', modDef.version)

    mod.register(sampleServer)
  })
})
