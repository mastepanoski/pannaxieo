'use strict'

const Joi = require('@hapi/joi')
const {
  validate
} = require('@quickwire/moduledef/commonDTOValidation')
const pet = require('./PetDTO')
const {
  VALID_CONNECTION_STATES
} = require('../constants')

const schema = {
  pet: Joi.object(pet.schema).description('Candidate'),
  c_state: Joi.string().valid(...VALID_CONNECTION_STATES).required().description('Current candidate relationship state'),
  distance: Joi.number().required().description('Distance between both pets (kms)'),
  created_at: Joi.date().required(),
  updated_at: Joi.date().required()
}

module.exports = {
  schema,
  validate: data => validate(data, schema)
}
