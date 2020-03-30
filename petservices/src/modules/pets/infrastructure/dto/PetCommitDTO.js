'use strict'

const Joi = require('@hapi/joi')
const {
  validate,
  coordinates
} = require('@quickwire/moduledef/commonDTOValidation')
const {
  VALID_PET_TYPES,
  VALID_PET_PROFILE_TYPES,
  UNDEFINED_PET_TYPE
} = require('../constants')

const schema = {
  id: Joi.string().max(36).description('Pet system ID'),
  coords: coordinates().description('Last location [latitude, longitude]'),
  pet_type: Joi.string().valid(...VALID_PET_TYPES.filter(item => item !== UNDEFINED_PET_TYPE)).required().description('Pet type (dog, cat)'),
  profile_type: Joi.string().valid(...VALID_PET_PROFILE_TYPES).required().description('Profile type (lost, found)'),
  name: Joi.string().required().description('Pet name'),
  desc: Joi.string().optional().description('Pet description'),
  user_profile_id: Joi.string().required().description('User Profile ID'),
  notification_date: Joi.string().required()
}

module.exports = {
  schema,
  validate: data => validate(data, schema)
}
