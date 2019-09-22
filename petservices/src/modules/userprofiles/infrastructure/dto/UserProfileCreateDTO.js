'use strict'

const Joi = require('@hapi/joi')
const {
  validate
} = require('@quickwire/moduledef/commonDTOValidation')

const schema = {
  name: Joi.string().optional().description('User Fullname'),
  address: Joi.string().optional().description('User Address'),
  phone: Joi.string().optional().description('User Phone'),
  user_uid: Joi.string().required().description('Firebase Authentication System UID')
}

module.exports = {
  schema,
  validate: data => validate(data, schema)
}
