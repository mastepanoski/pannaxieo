'use strict'

const Joi = require('joi')
const {
  validate
} = require('@quickwire/moduledef/commonDTOValidation')

const schema = {
  lost_pet_id: Joi.string().max(36).required().description('Pet system ID')
}

module.exports = {
  schema,
  validate: data => validate(data, schema)
}
