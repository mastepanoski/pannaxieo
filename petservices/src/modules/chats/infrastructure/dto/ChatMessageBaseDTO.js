'use strict'

const Joi = require('@hapi/joi')
const {
  validate
} = require('@quickwire/moduledef/commonDTOValidation')

const schema = {
  lost_pet_id: Joi.string().required().description('Lost Pet ID'),
  found_pet_id: Joi.string().required().description('Found Pet ID'),
  from_user_id: Joi.string().required().description('The user profile from which the message originated'),
  to_user_id: Joi.string().required().description('The user profile to which the message is addressed'),
  body: Joi.string().required().description('The message body')
}

module.exports = {
  schema,
  validate: data => validate(data, schema)
}
