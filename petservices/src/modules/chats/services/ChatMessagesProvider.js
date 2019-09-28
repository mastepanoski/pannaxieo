'use strict'

const actionFactory = require('@quickwire/moduledef/providerActionFactory')
const checkDependencies = require('@quickwire/moduledef/checkDependency')
const {
  triggerValidationError
} = require('@quickwire/moduledef/normalizeError')

const add = ({ chatMessagesRepository }) => {
  return messageData => actionFactory(async () => {
    return chatMessagesRepository.create(messageData)
  })
}

const remove = ({
  chatMessagesRepository
}) => ({ id }) => {
  return actionFactory(() => {
    return chatMessagesRepository.remove(({ id }))
  })
}

const list = ({ chatMessagesRepository }) => messagesSearch => {
  return actionFactory(() => {
    return chatMessagesRepository.find(messagesSearch)
  })
}

const listMessagesGroupByUser = ({
  chatMessagesRepository
}) => chatsSearch => {
  return actionFactory(() => {
    if (!chatsSearch.user_profile_id) {
      triggerValidationError('You should provide the user profile ID')
    }
    return chatMessagesRepository.findMessageGroups(chatsSearch)
  })
}

module.exports = function ({ chatMessagesRepository }) {
  checkDependencies({ chatMessagesRepository })

  return {
    add: add({ chatMessagesRepository }),
    remove: remove({ chatMessagesRepository }),
    list: list({ chatMessagesRepository }),
    listMessagesGroupByUser: listMessagesGroupByUser({
      chatMessagesRepository
    })
  }
}
