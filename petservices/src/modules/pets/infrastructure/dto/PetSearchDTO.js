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
  pet_type: Joi.string().valid(VALID_PET_TYPES).optional().description('Pet type (dog, cat)'),
  profile_type: Joi.string().valid(VALID_PET_PROFILE_TYPES).optional().description('Profile type (lost, found)'),
  pet_state: Joi.string().valid(VALID_PET_STATES).optional().description('Current profile processing state'),
  user_uid: Joi.string().optional().description('Firebase UID'),
  usr_profile_id: Joi.string().optional().description('User Profile ID'),
  page: Joi.number().integer().min(1).optional().description('Número de página a devolver. Por defecto es la 1.'),
  limit: Joi.number().integer().min(1).optional().description('Número de elementos por página. Por defecto son 10.')
}

module.exports = {
  schema,
  validate: data => validate(data, schema)
}
