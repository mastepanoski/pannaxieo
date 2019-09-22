'use strict'

// const config = require('@quickwire/apiserver/config')
// const buildRequestServer = require('@quickwire/moduledef/testingTools/buildRequestServer')

/* global beforeAll */
/* global describe */
/* global expect */
/* global it */
/* global jasmine */
/* global afterAll */

jasmine.DEFAULT_TIMEOUT_INTERVAL = 60000

describe('Testing PetRestController End-to-End', () => {
  // let requestServer = null
  // const pets = []

  beforeAll(async () => {
    // requestServer = await buildRequestServer()
  })

  it('It should precommit a pet profile through the endpoint: /pets/{petType} [POST]', async () => {
    console.warn('Implementar tests de PetsServices!!!!')
    expect(true).toEqual(true)
    /* const body = {

    }

    const response1 = await requestServer.doPOST({
      endpoint: '/userprofiles/adminusers',
      body
    })

    expect(response1.result).toHaveProperty('id')
    expect(response1.result).toHaveProperty('global_user_id')

    Object.keys(body).forEach(key => {
      expect(response1.result).toHaveProperty(key, body[key])
    }) */
  })

  afterAll(async () => {

  })
})
