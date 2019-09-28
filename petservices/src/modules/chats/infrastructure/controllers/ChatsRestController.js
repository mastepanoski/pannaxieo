'use strict'

/* const defineListChatMessages = require('./endpoints/listChatMessages')
const defineListChatMessagesByUser = require('./endpoints/listChatMessagesByUser') */
const defineCreateChatMessage = require('./endpoints/createChatMessage')
// const defineDeleteChatMessage = require('./endpoints/deleteChatMessage')

module.exports = {
  setup: ({
    context,
    defineEndpoint
  }) => {
    /* defineListChatMessages({
      context,
      defineEndpoint
    }) */
    defineCreateChatMessage({
      context,
      defineEndpoint
    })
    /* defineListChatMessagesByUser({
      context,
      defineEndpoint
    })
    defineDeleteChatMessage({
      context,
      defineEndpoint
    }) */
  }
}
