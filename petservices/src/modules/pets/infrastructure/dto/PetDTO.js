'use strict'

const Joi = require('@hapi/joi')
const {
  validate,
  coordinates
} = require('@quickwire/moduledef/commonDTOValidation')
const {
  VALID_PET_TYPES,
  VALID_PET_PROFILE_TYPES,
  VALID_PET_STATES
} = require('../constants')

const schema = {
  id: Joi.string().max(36).description('Pet system ID'),
  coords: coordinates().allow(null).description('Last location [latitude, longitude]'),
  pet_type: Joi.string().valid(...VALID_PET_TYPES).required().description('Pet type (dog, cat)'),
  profile_type: Joi.string().valid(...VALID_PET_PROFILE_TYPES).required().description('Profile type (lost, found)'),
  name: Joi.string().allow(null).description('Pet name'),
  desc: Joi.string().allow(null).description('Pet description'),
  pet_state: Joi.string().valid(...VALID_PET_STATES).required().description('Current profile processing state'),
  user_profile: Joi.object({
    id: Joi.string(),
    name: Joi.string(),
    phone: Joi.string(),
    user_uid: Joi.string(),
    address: Joi.string()
  }).required().description('User profile who create the pet profile'),
  image_file: Joi.string().required().description('Pet image URL'),
  notification_date: Joi.date().required(),
  total_suggestions: Joi.number().allow(null).required(),
  last_suggestion: Joi.date().allow(null).required(),
  created_at: Joi.date().required(),
  updated_at: Joi.date().required()
}

module.exports = {
  schema,
  validate: data => validate(data, schema)
}
