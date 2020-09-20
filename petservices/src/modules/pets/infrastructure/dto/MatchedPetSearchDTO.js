'use strict'

const Joi = require('joi')
const {
  validate
} = require('@quickwire/moduledef/commonDTOValidation')

const {
  VALID_PET_PROFILE_TYPES
} = require('../constants')

const schema = {
  id: Joi.string().max(36).required().description('Pet system ID'),
  profile_type: Joi.string().valid(...VALID_PET_PROFILE_TYPES).required().description('Profile type (lost, found)')
}

module.exports = {
  schema,
  validate: data => validate(data, schema)
}
