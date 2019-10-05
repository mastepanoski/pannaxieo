'use strict'

const moduleFactory = require('@quickwire/moduledef/moduleFactory')
const ChatMessagesRepository = require('./repositories/ChatMessagesRepository')
const ChatMessagesProvider = require('../services/ChatMessagesProvider')
const ChatsRestController = require('./controllers/ChatsRestController')

module.exports = moduleFactory({
  name: '@naxieo.pan.srv.chatmessages',
  version: '1.0.0',
  setup: setupCtx => {
    setupCtx.context.addDependency('ChatMessagesProvider', ChatMessagesProvider({
      chatMessagesRepository: ChatMessagesRepository.build(setupCtx.context)
    }))
    ChatsRestController.setup(setupCtx)
  }
})
