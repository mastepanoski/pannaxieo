'use strict'

const Joi = require('@hapi/joi')
const {
  validate
} = require('@quickwire/moduledef/commonDTOValidation')
const {
  VALID_CONNECTION_STATES
} = require('../constants')

const schema = {
  lost_pet_id: Joi.string().max(36).required().description('Lost Pet system ID'),
  found_pet_id: Joi.string().max(36).required().description('Found Pet system ID'),
  c_state: Joi.string().valid(...VALID_CONNECTION_STATES).required().description('Current candidate relationship state'),
  distance: Joi.number().required().description('Distance between both pets (kms)'),
  created_at: Joi.date().required(),
  updated_at: Joi.date().required()
}

module.exports = {
  schema,
  validate: data => validate(data, schema)
}
