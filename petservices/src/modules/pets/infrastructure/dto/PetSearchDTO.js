'use strict'

const Joi = require('@hapi/joi')
const {
  validate
} = require('@quickwire/moduledef/commonDTOValidation')
const {
  VALID_PET_TYPES,
  VALID_PET_PROFILE_TYPES,
  VALID_PET_STATES
} = require('../constants')

const schema = {
  id: Joi.string().max(36).optional().description('Pet system ID'),
  pet_type: Joi.string().valid(...VALID_PET_TYPES).optional().description('Pet type (dog, cat)'),
  profile_type: Joi.string().valid(...VALID_PET_PROFILE_TYPES).optional().description('Profile type (lost, found)'),
  pet_state: Joi.string().valid(...VALID_PET_STATES).optional().description('Current profile processing state'),
  user_uid: Joi.string().optional().description('Firebase UID'),
  user_profile_id: Joi.string().optional().description('User Profile ID'),
  offset: Joi.number().integer().min(0).optional().description('Offset number. Default 0.'),
  page: Joi.number().integer().min(1).optional().description('Page number. Default null.'),
  limit: Joi.number().integer().min(1).optional().description('Total items by collection. Default 10.')
}

module.exports = {
  schema,
  validate: data => validate(data, schema)
}
