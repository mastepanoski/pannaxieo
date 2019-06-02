// @flow

'use strict'

const Boom = require('boom')
const R = require('ramda')

const JSON_TYPE = 'json'
const FORM_TYPE = 'form'
const HTTP_GET = 'GET'
const HTTP_POST = 'POST'
const HTTP_PUT = 'PUT'
const HTTP_DELETE = 'DELETE'

const buildMethod = (
  method /*: string */
) /*: (url: string, endpoint: { definition: {} }) => {} */ => (
  url /*: string */,
  endpoint /*: { definition: {} } */
) /*: {} */ => ({
  ...endpoint,
  definition: {
    ...endpoint.definition,
    path: url,
    method
  }
})

const mapConsumeType = (type /*: string */) => {
  switch ((type || '').toLowerCase()) {
    case FORM_TYPE:
      return ['multipart/form-data', 'application/x-www-form-urlencoded']
    default:
      return ['application/json']
  }
}

const consumes = (
  types /*: [string] */
) /*: (endpoint: { definition: { config: { plugins: { 'hapi-swagger': { consumes: [string] } } } } }) => {} */ => (
  endpoint /*: { definition: { config: { plugins: { 'hapi-swagger': { consumes: [string] } } } } } */
) /*: {} */ => {
  const modEndpoint = {
    ...endpoint
  }

  modEndpoint.definition.config.plugins['hapi-swagger'].consumes = R.flatten(types.map(mapConsumeType))

  return modEndpoint
}

const acceptBody = (
  paramsMap /*: [[string, string]] */
) /*: {} */ => ({
  // todo
})

// $FlowIgnore: suppressing this error
const defineShape = (...fncs /*: [({}) => {}] */) => ({
  inputDTO = null,
  outputDTO
} = {
  inputDTO: null,
  outputDTO: {}
}) => {
  if (!outputDTO || !outputDTO.schema) {
    throw new Error('Error de implementación. Se tiene que definir un DTO de salida')
  }

  return R.compose(...fncs)({
    schema: {
      inputDTO,
      outputDTO
    },
    definition: {
      method: null,
      path: null,
      config: {
        plugins: {
          'hapi-swagger': {
            consumes: ['application/json'],
            responses: {
              '200': {
                'description': 'Success',
                'schema': outputDTO.schema.label('Result')
              },
              '400': {
                'description': 'BadRequest'
              }
            }
          }
        },
        description: '',
        notes: '',
        tags: ['api'],
        handler: (req, h) => {
          return Boom.notImplemented('No se implementó una acción asociada al endpoint.')
        }
      }
    }
  })
}

module.exports = {
  JSON_TYPE,
  FORM_TYPE,
  HTTP_GET,
  HTTP_POST,
  HTTP_PUT,
  HTTP_DELETE,
  doGET: buildMethod(HTTP_GET),
  doPOST: buildMethod(HTTP_POST),
  doPUT: buildMethod(HTTP_PUT),
  doDELETE: buildMethod(HTTP_DELETE),
  defineShape,
  consumes,
  acceptBody
  /* acceptParams,
   acceptQuery,
   acceptFiles */
}

/*
doGET('/someendpoint/{id}', defineShape(
  consumes(['json']),
  acceptParams({
    'attrOrg1': 'attrDest1'
  }),
  acceptQuery({
    'attrOrg1': 'attrDest1'
  }),
  acceptBody({
    'attrOrg1': 'attrDest1'
  }),
  acceptFiles({
    'attrOrg1': 'attrDest1'
  }, {
    maxSize: 10000
  })
)) */
