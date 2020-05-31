'use strict'

const Joi = require('@hapi/joi')
const Readable = require('stream').Readable

const fileValidator = validMimeTypes => Joi
  .object()
  .instance(Readable)
  .keys({
    _readableState: Joi.any(),
    readable: Joi.any(),
    domain: Joi.any(),
    _events: Joi.any(),
    _eventsCount: Joi.any(),
    _maxListeners: Joi.any(),
    _data: Joi.any(),
    _position: Joi.any(),
    _encoding: Joi.any(),
    hapi: Joi.object({
      filename: Joi.string(),
      headers: Joi.object({
        'content-disposition': Joi
          .string()
          .required(),
        'content-length': Joi
          .string()
          .optional(),
        name: Joi.string(),
        filename: Joi.string(),
        'content-type': Joi
          .string()
          .valid(...validMimeTypes)
          .required()
      }).required()
    }).required()
  })

module.exports = {
  file: fileValidator,
  imageFile: () => fileValidator([
    'image/jpeg',
    'image/jpg',
    'image/png'
  ]),
  coordinates: () => Joi.array().ordered(
    Joi.number().min(-90).max(90).required(),
    Joi.number().min(-180).max(180).required()
  ),
  latitude: () => Joi.number().min(-90).max(90),
  longitude: () => Joi.number().min(-180).max(180),
  validate: (data, schema) => {
    let res = true
    let resError = null

    if (Array.isArray(schema)) {
      const {
        error
      } = Joi.array(schema).validate(data)
      res = !error
      resError = error
    } else {
      const {
        error
      } = Joi.object(schema).validate(data)
      res = !error
      resError = error
    }

    if (resError) {
      console.error('error ' + JSON.stringify(resError))
    }

    return res
  }
}
