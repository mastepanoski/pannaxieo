'use strict'

const ChatMessage = require('@naxieo_pet_mods/chats/infrastructure/entities/ChatMessage')

module.exports = {
  up: (queryInterface, Sequelize) => {
    return queryInterface.createTable(ChatMessage.tableName, ChatMessage.attributes)
  },

  down: (queryInterface, Sequelize) => {
    return queryInterface.dropTable(ChatMessage.tableName)
  }
}
