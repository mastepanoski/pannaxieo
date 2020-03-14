'use strict'

const Joi = require('@hapi/joi')
const {
  validate
} = require('@quickwire/moduledef/commonDTOValidation')

const schema = {
  total: Joi.number().integer().min(0).required().description('Total filtered chats'),
  page: Joi.number().integer().min(1).required().description('Current page'),
  limit: Joi.number().integer().min(1).required().description('Total chats by page'),
  collection: Joi.array().items({
    lost_pet_id: Joi.string().required().description('Lost Pet ID'),
    found_pet_id: Joi.string().required().description('Found Pet ID'),
    from_user_id: Joi.string().required().description('The user profile from which the message originated'),
    to_user_id: Joi.string().required().description('The user profile to which the message is addressed')
  }).description('Chats on this page')
}

module.exports = {
  schema,
  validate: data => validate(data, schema)
}
