'use strict'

const Joi = require('@hapi/joi')
const faker = require('faker')
const commonDTOValidation = require('../commonDTOValidation')
const {
  HTTP_GET,
  HTTP_POST,
  HTTP_PUT,
  HTTP_DELETE,
  FORM_TYPE,
  JSON_TYPE,
  doGET,
  doPOST,
  doPUT,
  doDELETE,
  defineShape,
  consumes,
  acceptBody,
  acceptParams,
  acceptQuery,
  acceptFiles
} = require('../endpointBuilder')

/* global describe */
/* global expect */
/* global it */
/* global jasmine */

jasmine.DEFAULT_TIMEOUT_INTERVAL = 60000

describe('Testing endpointBuilder', () => {
  it('It should return a basic route shape (defineShape)', () => {
    const aShape = defineShape(
      consumes([JSON_TYPE])
    )({
      outputDTO: {
        schema: {
          field1: Joi.object()
        }
      }
    })

    expect(aShape).toHaveProperty('schema')
    expect(aShape).toHaveProperty('definition.method')
    expect(aShape).toHaveProperty('definition.path')
    expect(aShape).toHaveProperty('definition.config.plugins.hapi-swagger.consumes', ['application/json'])
    expect(aShape).toHaveProperty('definition.config.description')
    expect(aShape).toHaveProperty('definition.config.notes')
    expect(aShape).toHaveProperty('definition.config.tags')
    expect(aShape).toHaveProperty('definition.config.handler')
  })

  it('It should return a basic form route shape (defineShape)', () => {
    const aShape = defineShape(
      consumes([FORM_TYPE])
    )({
      outputDTO: {
        schema: {
          field1: Joi.object()
        }
      }
    })

    expect(aShape).toHaveProperty('schema')
    expect(aShape).toHaveProperty('definition.method')
    expect(aShape).toHaveProperty('definition.path')
    expect(aShape).toHaveProperty('definition.config.plugins.hapi-swagger.consumes', ['multipart/form-data', 'application/x-www-form-urlencoded'])
    expect(aShape).toHaveProperty('definition.config.description')
    expect(aShape).toHaveProperty('definition.config.notes')
    expect(aShape).toHaveProperty('definition.config.tags')
    expect(aShape).toHaveProperty('definition.config.handler')
  })

  it('It should return a basic GET route', () => {
    const samplePath = '/sampleendpoint'
    const aShape = doGET(samplePath, defineShape(
      consumes([JSON_TYPE])
    )({
      outputDTO: {
        schema: {
          field1: Joi.object()
        }
      }
    }))

    expect(aShape).toHaveProperty('schema')
    expect(aShape).toHaveProperty('definition.method', HTTP_GET)
    expect(aShape).toHaveProperty('definition.path', samplePath)
    expect(aShape).toHaveProperty('definition.config.plugins.hapi-swagger.consumes', ['application/json'])
    expect(aShape).toHaveProperty('definition.config.description')
    expect(aShape).toHaveProperty('definition.config.notes')
    expect(aShape).toHaveProperty('definition.config.tags')
    expect(aShape).toHaveProperty('definition.config.handler')
  })

  it('It should return a basic POST route', () => {
    const samplePath = '/sampleendpoint'
    const aShape = doPOST(samplePath, defineShape(
      consumes([JSON_TYPE])
    )({
      outputDTO: {
        schema: {
          field1: Joi.object()
        }
      }
    }))

    expect(aShape).toHaveProperty('schema')
    expect(aShape).toHaveProperty('definition.method', HTTP_POST)
    expect(aShape).toHaveProperty('definition.path', samplePath)
    expect(aShape).toHaveProperty('definition.config.plugins.hapi-swagger.consumes', ['application/json'])
    expect(aShape).toHaveProperty('definition.config.description')
    expect(aShape).toHaveProperty('definition.config.notes')
    expect(aShape).toHaveProperty('definition.config.tags')
    expect(aShape).toHaveProperty('definition.config.handler')
  })

  it('It should return a basic PUT route', async () => {
    const samplePath = '/sampleendpoint/{id}'
    const aShape = doPUT(samplePath, defineShape(
      consumes([JSON_TYPE])
    )({
      outputDTO: {
        schema: {
          field1: Joi.object()
        }
      }
    }))

    expect(aShape).toHaveProperty('schema')
    expect(aShape).toHaveProperty('definition.method', HTTP_PUT)
    expect(aShape).toHaveProperty('definition.path', samplePath)
    expect(aShape).toHaveProperty('definition.config.plugins.hapi-swagger.consumes', ['application/json'])
    expect(aShape).toHaveProperty('definition.config.description')
    expect(aShape).toHaveProperty('definition.config.notes')
    expect(aShape).toHaveProperty('definition.config.tags')
    expect(aShape).toHaveProperty('definition.config.handler')
  })

  it('It should return a basic DELETE route', () => {
    const samplePath = '/sampleendpoint/{id}'
    const aShape = doDELETE(samplePath, defineShape(
      consumes([JSON_TYPE])
    )({
      outputDTO: {
        schema: {
          field1: Joi.object()
        }
      }
    }))

    expect(aShape).toHaveProperty('schema')
    expect(aShape).toHaveProperty('definition.method', HTTP_DELETE)
    expect(aShape).toHaveProperty('definition.path', samplePath)
    expect(aShape).toHaveProperty('definition.config.plugins.hapi-swagger.consumes', ['application/json'])
    expect(aShape).toHaveProperty('definition.config.description')
    expect(aShape).toHaveProperty('definition.config.notes')
    expect(aShape).toHaveProperty('definition.config.tags')
    expect(aShape).toHaveProperty('definition.config.handler')
  })

  it('It should return a POST route with a body', () => {
    const samplePath = '/sampleendpoint'
    const inputDTOSchema = {
      field1: Joi.object(),
      field2: Joi.string()
    }
    const inputDTO = {
      schema: inputDTOSchema
    }
    const destParams = ['field_1', 'field_2']

    const aShape = doPOST(samplePath, defineShape(
      consumes([JSON_TYPE]),
      acceptBody([
        ['field_1', 'field1'],
        ['field_2', 'field2']
      ])
    )({
      inputDTO,
      outputDTO: {
        schema: {
          field1: Joi.object()
        }
      }
    }))

    expect(aShape).toHaveProperty('schema')
    expect(aShape).toHaveProperty('definition.method', HTTP_POST)
    expect(aShape).toHaveProperty('definition.path', samplePath)
    expect(aShape).toHaveProperty('definition.config.plugins.hapi-swagger.consumes', ['application/json'])
    expect(aShape).toHaveProperty('definition.config.description')
    expect(aShape).toHaveProperty('definition.config.notes')
    expect(aShape).toHaveProperty('definition.config.tags')
    expect(Array.from(aShape.definition.config.validate.payload._ids._byKey.keys()).sort()).toEqual(destParams.sort())
  })

  it('It should return a GET route with params', () => {
    const samplePath = '/sampleendpoint/{p1}'
    const inputDTOSchema = {
      field1: Joi.string()
    }
    const inputDTO = {
      schema: inputDTOSchema
    }
    const destParams = ['p1']

    const aShape = doGET(samplePath, defineShape(
      consumes([JSON_TYPE]),
      acceptParams([
        ['p1', 'field1']
      ])
    )({
      inputDTO,
      outputDTO: {
        schema: {
          field1: Joi.object()
        }
      }
    }))

    expect(aShape).toHaveProperty('schema')
    expect(aShape).toHaveProperty('definition.method', HTTP_GET)
    expect(aShape).toHaveProperty('definition.path', samplePath)
    expect(aShape).toHaveProperty('definition.config.plugins.hapi-swagger.consumes', ['application/json'])
    expect(aShape).toHaveProperty('definition.config.description')
    expect(aShape).toHaveProperty('definition.config.notes')
    expect(aShape).toHaveProperty('definition.config.tags')
    expect(Array.from(aShape.definition.config.validate.params._ids._byKey.keys()).sort()).toEqual(destParams.sort())
  })

  it('It should return a GET route with query', () => {
    const samplePath = '/sampleendpoint'
    const inputDTOSchema = {
      field1: Joi.string()
    }
    const inputDTO = {
      schema: inputDTOSchema
    }
    const destParams = ['q1']

    const aShape = doGET(samplePath, defineShape(
      consumes([JSON_TYPE]),
      acceptQuery([
        ['q1', 'field1']
      ])
    )({
      inputDTO,
      outputDTO: {
        schema: {
          field1: Joi.object()
        }
      }
    }))

    expect(aShape).toHaveProperty('schema')
    expect(aShape).toHaveProperty('definition.method', HTTP_GET)
    expect(aShape).toHaveProperty('definition.path', samplePath)
    expect(aShape).toHaveProperty('definition.config.plugins.hapi-swagger.consumes', ['application/json'])
    expect(aShape).toHaveProperty('definition.config.description')
    expect(aShape).toHaveProperty('definition.config.notes')
    expect(aShape).toHaveProperty('definition.config.tags')
    expect(Array.from(aShape.definition.config.validate.query._ids._byKey.keys()).sort()).toEqual(destParams.sort())
  })

  it('It should return a POST route with a file', () => {
    const samplePath = '/sampleendpoint'
    const maxBytes = 100000
    const inputDTOSchema = {
      field1: Joi.object(),
      field2: Joi.string(),
      file1: commonDTOValidation.imageFile(),
      file2: commonDTOValidation.imageFile()
    }
    const inputDTO = {
      schema: inputDTOSchema
    }
    const destParams = ['field_1', 'field_2', 'file_1', 'file_2']

    const aShape = doPOST(samplePath, defineShape(
      consumes([FORM_TYPE]),
      acceptBody([
        ['field_1', 'field1'],
        ['field_2', 'field2']
      ]),
      acceptFiles([
        ['file_1', 'file1'],
        ['file_2', 'file2']
      ], maxBytes)
    )({
      inputDTO,
      outputDTO: {
        schema: {
          field1: Joi.object()
        }
      }
    }))

    expect(aShape).toHaveProperty('schema')
    expect(aShape).toHaveProperty('definition.method', HTTP_POST)
    expect(aShape).toHaveProperty('definition.path', samplePath)
    expect(aShape).toHaveProperty('definition.config.plugins.hapi-swagger.consumes', ['multipart/form-data', 'application/x-www-form-urlencoded'])
    expect(aShape).toHaveProperty('definition.config.description')
    expect(aShape).toHaveProperty('definition.config.notes')
    expect(aShape).toHaveProperty('definition.config.tags')
    expect(Array.from(aShape.definition.config.validate.payload._ids._byKey.keys()).sort()).toEqual(destParams.sort())
    expect(aShape).toHaveProperty('definition.config.payload.maxBytes', maxBytes)
  })

  it('It should return a POST route with a file and an action', () => {
    const samplePath = '/sampleendpoint'
    const info = {
      description: faker.lorem.sentence(),
      notes: faker.lorem.paragraph(),
      tags: ['api']
    }
    const inputDTOSchema = {
      field1: Joi.object(),
      field2: Joi.string()
    }
    const inputDTO = {
      schema: inputDTOSchema
    }
    const destParams = ['field_1', 'field_2']
    const sampleRequest = {
      pre: {
        version: 1
      },
      payload: {
        field_1: {
          a: 1
        },
        field_2: 'sample'
      }
    }

    const aShape = doPOST(samplePath, defineShape(
      consumes([FORM_TYPE]),
      acceptBody([
        ['field_1', 'field1'],
        ['field_2', 'field2']
      ])
    )({
      inputDTO,
      outputDTO: {
        schema: {
          field1: Joi.object()
        }
      },
      info
    }), ({
      inputDTO,
      responseBuilder
    }) => {
      expect(inputDTO).toHaveProperty('field1', sampleRequest.payload.field_1)
      expect(inputDTO).toHaveProperty('field2', sampleRequest.payload.field_2)

      const data = {
        field1: {
          f1: 1
        }
      }
      const response = responseBuilder.makeSuccess(data)

      expect(response).toHaveProperty('statusCode', 200)
      expect(response).toHaveProperty('result', data)
    })

    expect(aShape).toHaveProperty('schema')
    expect(aShape).toHaveProperty('definition.method', HTTP_POST)
    expect(aShape).toHaveProperty('definition.path', samplePath)
    expect(aShape).toHaveProperty('definition.config.plugins.hapi-swagger.consumes', ['multipart/form-data', 'application/x-www-form-urlencoded'])
    expect(aShape).toHaveProperty('definition.config.description', info.description)
    expect(aShape).toHaveProperty('definition.config.notes', info.notes)
    expect(aShape).toHaveProperty('definition.config.tags', info.tags)
    expect(Array.from(aShape.definition.config.validate.payload._ids._byKey.keys()).sort()).toEqual(destParams.sort())

    aShape.definition.config.handler(sampleRequest, {
      response: function (data) {
        const res = {
          result: data,
          statusCode: 100
        }

        return {
          get statusCode () {
            return res.statusCode
          },
          get result () {
            return res.result
          },
          code: code => {
            res.statusCode = code
          },
          type: () => {}
        }
      }
    })
  })
})
