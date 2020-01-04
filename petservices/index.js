'use strict'

const Hoek = require('@hapi/hoek')
const ServerBuilder = require('./src/infrastructure/apiserver')

const start = async function () {
  try {
    const server = await new ServerBuilder().build()
    await server.start()
    console.log(`Petservices de Naxieo se está ejecutando en: ${server.info.uri}`)
  } catch (err) {
    Hoek.assert(!err, err)
  }
}

start()
