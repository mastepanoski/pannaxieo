'use strict'

const Joi = require('@hapi/joi')
const {
  validate,
  imageFile
} = require('@quickwire/moduledef/commonDTOValidation')
const {
  VALID_PET_PROFILE_TYPES
} = require('../constants')

const schema = {
  file: imageFile().required().description('Pet photo'),
  profile_type: Joi.string().valid(...VALID_PET_PROFILE_TYPES).required().description('Profile type (lost, found)'),
  user_profile_id: Joi.string().required().description('User Profile ID')
}

module.exports = {
  schema,
  validate: data => validate(data, schema)
}
