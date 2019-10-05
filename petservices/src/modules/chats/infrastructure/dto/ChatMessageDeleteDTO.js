'use strict'

const Joi = require('@hapi/joi')
const {
  validate
} = require('@quickwire/moduledef/commonDTOValidation')

const schema = {
  id: Joi.string().max(36).required().description('Message ID'),
  found_pet_id: Joi.string().required().description('Found Pet ID'),
  lost_pet_id: Joi.string().required().description('Lost Pet ID')
}

module.exports = {
  schema,
  validate: data => validate(data, schema)
}
