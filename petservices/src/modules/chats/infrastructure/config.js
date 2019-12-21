'use strict'

const moduleFactory = require('@quickwire/moduledef/moduleFactory')
const ChatMessagesRepository = require('./repositories/ChatMessagesRepository')
const ChatMessagesProvider = require('../services/ChatMessagesProvider')
const ChatsRestController = require('./controllers/ChatsRestController')

module.exports = moduleFactory({
  name: 'naxieo-pan-chatmessages',
  version: '1.0.0',
  dependencies: [
    'naxieo-pan-users',
    'naxieo-pan-pets'
  ],
  setup: setupCtx => {
    setupCtx.context.addDependency('ChatMessagesProvider', ChatMessagesProvider({
      chatMessagesRepository: ChatMessagesRepository.build(setupCtx.context)
    }))
    ChatsRestController.setup(setupCtx)
  }
})
