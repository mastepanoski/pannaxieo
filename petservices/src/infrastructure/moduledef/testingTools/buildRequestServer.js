'use strict'

const ServerBuilder = require('../../apiserver')
const FormData = require('form-data')
const streamToPromise = require('stream-to-promise')
const fs = require('fs-extra')

const DEFAULT_ACCEPT_HEADER = {
  accept: 'application/json'
}
const DEFAULT_CONTENT_HEADER = {
  'content-type': 'application/json'
}

module.exports = async function () {
  const serverBuilder = new ServerBuilder()
  let server = await serverBuilder.build()

  const doEffect = method => async (
    {
      endpoint,
      body = null,
      headers = {},
      files = {}
    }
  ) => {
    if (!endpoint) {
      throw new Error('Se debe definir un endpoint para el test')
    }

    let reqHeaders = {
      ...DEFAULT_ACCEPT_HEADER,
      ...DEFAULT_CONTENT_HEADER,
      ...headers
    }

    let payload = body ? {
      ...body
    } : null

    if (files && Object.keys(files).length) {
      const form = new FormData()

      if (body && Object.keys(body).length) {
        for (const prop in body) {
          form.append(prop, body[prop])
        }
      }

      for (const file in files) {
        form.append(file, fs.createReadStream(files[file]))
      }

      reqHeaders = {
        ...form.getHeaders(),
        ...DEFAULT_ACCEPT_HEADER
      }

      payload = await streamToPromise(form)
    }

    return server.inject({
      url: endpoint,
      method,
      payload,
      headers: reqHeaders
    })
  }

  return {
    doGET: (
      {
        endpoint,
        headers = {}
      }
    ) => {
      if (!endpoint) {
        throw new Error('Se debe definir un endpoint para el test')
      }

      const reqHeaders = {
        ...DEFAULT_ACCEPT_HEADER,
        ...headers
      }

      return server.inject({
        url: endpoint,
        method: 'GET',
        headers: reqHeaders
      })
    },
    doPOST: doEffect('POST'),
    doPUT: doEffect('PUT'),
    doDELETE: ({
      endpoint,
      headers = {}
    }) => {
      if (!endpoint) {
        throw new Error('Se debe definir un endpoint para el test')
      }

      const reqHeaders = {
        ...DEFAULT_ACCEPT_HEADER,
        ...headers
      }

      return server.inject({
        url: endpoint,
        method: 'DELETE',
        headers: reqHeaders
      })
    },
    getContext: () => serverBuilder.getContext(),
    stop: async () => {
      await ServerBuilder.stop()
      await server.stop()
      server = null
    }
  }
}
