'use strict'

const Joi = require('@hapi/joi')
const {
  validate
} = require('@quickwire/moduledef/commonDTOValidation')

const schema = {
  id: Joi.string().max(36).description('User Profile System ID'),
  name: Joi.string().optional().description('User Fullname'),
  address: Joi.string().optional().description('User Address'),
  phone: Joi.string().optional().description('User Phone'),
  user_uid: Joi.string().required().description('Firebase UID'),
  suspended: Joi.boolean().required().description('This flag indicates if the user profile was suspended'),
  created_at: Joi.date().required(),
  updated_at: Joi.date().required()
}

module.exports = {
  schema,
  validate: data => validate(data, schema)
}
