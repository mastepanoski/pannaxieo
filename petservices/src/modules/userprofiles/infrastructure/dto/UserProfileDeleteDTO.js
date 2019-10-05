'use strict'

const Joi = require('@hapi/joi')
const {
  validate
} = require('@quickwire/moduledef/commonDTOValidation')

const schema = {
  id: Joi.string().max(36).required().description('User Profile System ID')
}

module.exports = {
  schema,
  validate: data => validate(data, schema)
}
