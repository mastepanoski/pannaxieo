'use strict'

const Joi = require('@hapi/joi')
const {
  validate,
  imageFile
} = require('@quickwire/moduledef/commonDTOValidation')
const {
  VALID_PET_TYPES,
  VALID_PET_PROFILE_TYPES
} = require('../constants')

const schema = {
  file: imageFile().required().description('Pet photo'),
  pet_type: Joi.string().valid(VALID_PET_TYPES).required().description('Pet type (dog, cat)'),
  profile_type: Joi.string().valid(VALID_PET_PROFILE_TYPES).required().description('Profile type (lost, found)'),
  user_uid: Joi.string().required().description('Firebase UID')
}

module.exports = {
  schema,
  validate: data => validate(data, schema)
}
