'use strict'

const Joi = require('@hapi/joi')
const Boom = require('@hapi/boom')
const R = require('ramda')
const util = require('util')

const JSON_TYPE = 'json'
const FORM_TYPE = 'form'
const HTTP_GET = 'GET'
const HTTP_POST = 'POST'
const HTTP_PUT = 'PUT'
const HTTP_DELETE = 'DELETE'

const getUploadFileData = fileStream => fileStream.hapi

const responseBuilder = (h, outputDTO) => ({
  makeValidationError: errorMsg => {
    return Boom.notAcceptable(errorMsg)
  },
  makeInternalError: errorMsg => {
    return Boom.badGateway(errorMsg)
  },
  makeMisusedError: errorMsg => {
    return Boom.badRequest(errorMsg)
  },
  makeImplementationError: errorMsg => {
    return Boom.badImplementation(errorMsg)
  },
  makeSuccess: data => {
    if (Joi.object(outputDTO.schema).validate(data)) {
      const res = h.response(data)
      res.code(200)
      res.type('application/json')

      return res
    } else {
      return Boom.badImplementation('El DTO de salida de no se corresponde con el especificado, se esperaba: ' + Joi.describe(outputDTO.schema) + ' y se recibió: ' + util.inspect(data))
    }
  },
  makeSpecificType: (specificType, data) => {
    const res = h.response(data)
    res.code(200)
    res.type(specificType)

    return res
  }
})

const buildMethod = (
  method /*: string */
) /*: (url: string, endpoint: { definition: {} }) => {} */ => (
  url /*: string */,
  endpoint /*: { definition: {} } */,
  action = null
) /*: {} */ => {
  if (action && typeof action !== 'function') {
    return Boom.notAcceptable('Se debe proveer una acción para el endpoint')
  }

  return ({
    ...endpoint,
    definition: {
      ...endpoint.definition,
      path: url,
      method,
      config: {
        ...endpoint.definition.config,
        validate: Object.keys(endpoint.definition.config.validate || {}).reduce((result, cur) => {
          result[cur] = Joi.object(endpoint.definition.config.validate[cur])
          return result
        }, {}),
        handler: !action ? endpoint.definition.config.handler : (req, h) => {
          let inputDTO = {}

          if (endpoint.schema.map) {
            if (endpoint.schema.map.params) {
              inputDTO = endpoint.schema.map.params.reduce((prev, cur) => {
                inputDTO[cur[1]] = req.params[cur[0]]
                return inputDTO
              }, inputDTO)
            }
            if (endpoint.schema.map.query) {
              inputDTO = endpoint.schema.map.query.reduce((prev, cur) => {
                inputDTO[cur[1]] = req.query[cur[0]]
                return inputDTO
              }, inputDTO)
            }

            if (endpoint.schema.map.payload) {
              inputDTO = endpoint.schema.map.payload.reduce((prev, cur) => {
                inputDTO[cur[1]] = req.payload[cur[0]]
                return inputDTO
              }, inputDTO)
            }
          }

          return action({
            inputDTO,
            responseBuilder: responseBuilder(h, endpoint.schema.outputDTO)
          }, {
            version: req.pre.apiVersion
          })
        }
      }
    }
  })
}

const mapConsumeType = (type /*: string */) => {
  switch ((type || '').toLowerCase()) {
    case FORM_TYPE:
      return ['multipart/form-data', 'application/x-www-form-urlencoded']
    default:
      return ['application/json']
  }
}

const mapFromSchema = (
  paramsMap /*: [[string, string]] */,
  inputDTO /*: { schema: {} } */
) /*: {} */ => {
  return paramsMap.reduce((prev, current) => {
    prev[current[0]] = inputDTO.schema[current[1]]
    return prev
  }, {})
}

const consumes = (
  types /*: [string] */
) => endpoint => {
  const modEndpoint = {
    ...endpoint
  }

  modEndpoint.definition.config.plugins['hapi-swagger'].consumes = R.flatten(types.map(mapConsumeType))
  modEndpoint.definition.config.plugins['hapi-swagger'].payloadType = types.findIndex(item => item.toLowerCase() === 'form') >= 0 ? 'form' : 'json'

  return modEndpoint
}

const acceptMapper = (
  paramsMap /*: [[string, string]] */,
  toMap /*: string */
) => endpoint => {
  const out = {
    ...endpoint
  }

  out.schema = {
    ...out.schema,
    map: {
      ...(out.schema.map || {}),
      [toMap]: [
        ...((out.schema.map && out.schema.map[toMap]) || []),
        ...paramsMap
      ]
    }
  }

  out.definition.config.validate = {
    ...(out.definition.config.validate || {}),
    [toMap]: {
      ...((out.definition.config.validate && out.definition.config.validate[toMap]) || {}),
      ...mapFromSchema(paramsMap, out.schema.inputDTO)
    }
  }

  return out
}

const acceptBody = (
  paramsMap /*: [[string, string]] */
) => endpoint => {
  return acceptMapper(paramsMap, 'payload')(endpoint)
}

const acceptParams = (
  paramsMap /*: [[string, string]] */
) => endpoint => {
  return acceptMapper(paramsMap, 'params')(endpoint)
}

const acceptQuery = (
  paramsMap /*: [[string, string]] */
) => endpoint => {
  return acceptMapper(paramsMap, 'query')(endpoint)
}

const acceptFiles = (
  paramsMap /*: [[string, string]] */,
  maxBytes /*: number */
) => endpoint => {
  const out = acceptMapper(paramsMap, 'payload')(endpoint)

  paramsMap.forEach(mapped => {
    out.definition.config.validate.payload[mapped[0]] = out.definition.config.validate.payload[mapped[0]].meta({
      swaggerType: 'file'
    })
  })
  out.definition.config.payload = {
    ...out.definition.config.payload,
    output: 'stream',
    parse: true,
    multipart: true,
    maxBytes: ((out.definition.config.payload && out.definition.config.payload.maxBytes) || 0) + maxBytes
  }

  return out
}

const defineShape = (...fncs /*: [({}) => {}] */) => ({
  inputDTO = null,
  outputDTO,
  info = {
    description: 'api endpoint',
    notes: 'api endpoint',
    tags: ['api']
  }
} = {
  inputDTO: null,
  outputDTO: {},
  info: {
    description: 'api',
    notes: '',
    tags: ['api']
  }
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
              200: {
                description: 'Success',
                schema: Joi.object(outputDTO.schema).label('Result')
              },
              400: {
                description: 'BadRequest'
              }
            }
          }
        },
        ...info,
        handler: (req, h) => {
          return Boom.notImplemented('No se implementó una acción asociada al endpoint.')
        }
      }
    }
  })
}

const fromUrlToDTOParam = (from, to) => ([from, to])
const identityParamMap = from => ([from, from])

module.exports = {
  getUploadFileData,
  fromUrlToDTOParam,
  identityParamMap,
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
  acceptBody,
  acceptParams,
  acceptQuery,
  acceptFiles
}
