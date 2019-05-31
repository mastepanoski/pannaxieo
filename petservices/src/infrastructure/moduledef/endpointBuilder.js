'use strict'

const R = require('ramda')
const Joi = require('joi')

const buildMethod = method => (url, endpoint) => ({
  ...endpoint,
  path: url,
  method
})

const mapConsumeType = type => {
  switch ((type || '').toLowerCase()) {
    case 'form':
      return ['multipart/form-data', 'application/x-www-form-urlencoded']
    default:
      return ['application/json']
  }
}

const consumes = types => endpoint => {
  const plugins = endpoint.plugins || {}

  return {
    ...endpoint,
    plugins: {
      ...plugins,
      'hapi-swagger': {
        ...plugins['hapi-swagger'],
        consumes: R.flatten(types.map(mapConsumeType))
      }
    }
  }
}

const defineShape = (...fncs) => ({
  inputDTO = null,
  outputDTO
} = {
  inputDTO: null,
  outputDTO: Joi.object({
    message: Joi.string().description('Mensaje de respuesta')
  })
}) => R.compose(...fncs)({
  schema: {
    inputDTO,
    outputDTO
  },
  definition: {

  }
})

module.exports = {
  doGET: buildMethod('GET'),
  doPOST: buildMethod('POST'),
  doPUT: buildMethod('PUT'),
  doDELETE: buildMethod('DELETE'),
  defineShape,
  consumes /*,
  acceptBody,
  acceptParams,
  acceptQuery,
  acceptFiles */
}

/*
doGET('/someendpoint/{id}', defineShape(
  consumes(['json']),
  acceptParams([{
    'attrOrg1': 'attrDest1'
  }]),
  acceptQuery([{
    'attrOrg1': 'attrDest1'
  }]),
  acceptBody([{
    'attrOrg1': 'attrDest1'
  }]),
  acceptFiles({
    'attrOrg1': 'attrDest1'
  }, {
    maxSize: 10000
  })
)) */
