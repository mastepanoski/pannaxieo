'use strict'

const Joi = require('@hapi/joi')
const {
  validate
} = require('@quickwire/moduledef/commonDTOValidation')
const ChatMessageDTO = require('./ChatMessageDTO')

const schema = {
  total: Joi.number().integer().min(0).required().description('Total filtered chat messages'),
  offset: Joi.number().integer().min(0).required().description('Current offset'),
  page: Joi.number().integer().min(1).required().description('Current page'),
  limit: Joi.number().integer().min(1).required().description('Total messages by page'),
  collection: Joi.array().items(ChatMessageDTO.schema).description('Chat messages on this page')
}

module.exports = {
  schema,
  validate: data => validate(data, schema)
}
