'use strict'

const Joi = require('@hapi/joi')
const {
  validate
} = require('@quickwire/moduledef/commonDTOValidation')

const {
  VALID_PET_PROFILE_TYPES
} = require('../constants')

const schema = {
  id: Joi.string().max(36).required().description('Pet system ID'),
  profile_type: Joi.string().valid(...VALID_PET_PROFILE_TYPES).required().description('Profile type (lost, found)'),
  offset: Joi.number().integer().min(0).optional().description('Page number. Default 0.'),
  page: Joi.number().integer().min(1).optional().description('Page number. Default null.'),
  limit: Joi.number().integer().min(1).optional().description('Total items by page. Default 10.')
}

module.exports = {
  schema,
  validate: data => validate(data, schema)
}
