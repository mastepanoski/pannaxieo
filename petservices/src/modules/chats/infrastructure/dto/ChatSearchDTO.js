'use strict'

const Joi = require('@hapi/joi')
const {
  validate
} = require('@quickwire/moduledef/commonDTOValidation')

const schema = {
  user_profile_id: Joi.string().required().description('User Profile ID')
}

module.exports = {
  schema,
  validate: data => validate(data, schema)
}
