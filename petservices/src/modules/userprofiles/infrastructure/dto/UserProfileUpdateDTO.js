'use strict'

const Joi = require('@hapi/joi')
const {
  validate
} = require('@quickwire/moduledef/commonDTOValidation')

const schema = {
  id: Joi.string().max(36).description('User Profile System ID'),
  name: Joi.string().optional().description('User Fullname'),
  address: Joi.string().optional().description('User Address'),
  phone: Joi.string().optional().description('User Phone')
}

module.exports = {
  schema,
  validate: data => validate(data, schema)
}
