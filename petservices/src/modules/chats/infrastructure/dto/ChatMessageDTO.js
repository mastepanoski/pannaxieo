'use strict'

const Joi = require('@hapi/joi')
const ChatMessageBaseDTO = require('./ChatMessageBaseDTO')
const extendDTO = require('@quickwire/moduledef/extendDTO')

const schema = {
  id: Joi.string().max(36).description('Message ID'),
  created_at: Joi.date().required().description('Creation date')
}

module.exports = extendDTO(ChatMessageBaseDTO, schema)
