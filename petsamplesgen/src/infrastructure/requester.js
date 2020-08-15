'use strict'

const FormData = require('form-data')
const streamToPromise = require('stream-to-promise')
const fs = require('fs-extra')
const axios = require('axios')

const DEFAULT_ACCEPT_HEADER = {
  accept: 'application/json'
}
const DEFAULT_CONTENT_HEADER = {
  'content-type': 'application/json'
}

const doEffect = method => async (
  {
    endpoint,
    body = null,
    headers = {},
    files = {}
  }
) => {
  if (!endpoint) {
    throw new Error('You must define an endpoint URL')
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

  const response = await axios({
    url: endpoint,
    method,
    data: payload,
    headers: reqHeaders
  })

  return response.data
}

module.exports = Object.freeze({
  doGET: async (
    {
      endpoint,
      headers = {}
    }
  ) => {
    if (!endpoint) {
      throw new Error('You must define an endpoint URL')
    }

    const reqHeaders = {
      ...DEFAULT_ACCEPT_HEADER,
      ...headers
    }

    const response = await axios({
      url: endpoint,
      method: 'GET',
      headers: reqHeaders
    })

    return response.data
  },
  doPOST: doEffect('POST'),
  doPUT: doEffect('PUT'),
  doDELETE: async ({
    endpoint,
    headers = {}
  }) => {
    if (!endpoint) {
      throw new Error('You must define an endpoint URL')
    }

    const reqHeaders = {
      ...DEFAULT_ACCEPT_HEADER,
      ...headers
    }

    const response = await axios({
      url: endpoint,
      method: 'DELETE',
      headers: reqHeaders
    })

    return response.data
  }
})
