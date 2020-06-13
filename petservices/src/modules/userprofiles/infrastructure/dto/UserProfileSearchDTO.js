'use strict'

const Joi = require('@hapi/joi')
const {
  validate
} = require('@quickwire/moduledef/commonDTOValidation')

const schema = {
  id: Joi.string().max(36).optional().description('User Profile ID'),
  user_uid: Joi.string().optional().description('Firebase UID'),
  ids: Joi.array().items(Joi.string().max(36)).optional().description('User Profile IDs'),
  user_uids: Joi.array().items(Joi.string()).optional().description('Firebase UIDs'),
  offset: Joi.number().integer().min(0).optional().description('Offset number. Default 0.'),
  page: Joi.number().integer().min(1).optional().description('Page number. Default null.'),
  limit: Joi.number().integer().min(1).optional().description('Total items by page. Default 10.')
}

module.exports = {
  schema,
  validate: data => validate(data, schema)
}
