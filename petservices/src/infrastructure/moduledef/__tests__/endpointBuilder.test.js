'use strict'

const Joi = require('joi')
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
  acceptQuery
} = require('../endpointBuilder')

/* global describe */
/* global expect */
/* global it */
/* global jasmine */

jasmine.DEFAULT_TIMEOUT_INTERVAL = 60000

describe('Testing endpointBuilder', () => {
  it('It should return a basic route shape (defineShape)', async () => {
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

  it('It should return a basic form route shape (defineShape)', async () => {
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

  it('It should return a basic GET route', async () => {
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

  it('It should return a basic POST route', async () => {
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

  it('It should return a basic DELETE route', async () => {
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

  it('It should return a POST route with a body', async () => {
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
    expect(Object.keys(aShape.definition.config.validate.payload).sort()).toEqual(destParams.sort())
  })

  it('It should return a GET route with params', async () => {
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
    expect(Object.keys(aShape.definition.config.validate.params).sort()).toEqual(destParams.sort())
  })

  it('It should return a GET route with query', async () => {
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
    expect(Object.keys(aShape.definition.config.validate.query).sort()).toEqual(destParams.sort())
  })
})
