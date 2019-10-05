'use strict'

const {
  SERVICE_SUCCESS,
  SERVICE_ERROR,
  SERVICE_VALIDATION_ERROR,
  BAD_OUTPUT_DTO
} = require('@quickwire/moduledef/constants')
const {
  doGET,
  defineShape,
  acceptParams,
  acceptQuery,
  identityParamMap
} = require('@quickwire/moduledef/endpointBuilder')

const chatMessageListDTOSpec = require('../../dto/ChatMessageListDTO')
const chatMessageSearchDTOSpec = require('../../dto/ChatMessageSearchDTO')

module.exports = ({
  context,
  defineEndpoint
}) => {
  defineEndpoint(doGET('/chats/{lost_pet_id}/{found_pet_id}/messages', defineShape(
    acceptParams([
      identityParamMap('lost_pet_id'),
      identityParamMap('found_pet_id')
    ]),
    acceptQuery(Object.keys(chatMessageSearchDTOSpec.schema).filter(key => key !== 'lost_pet_id' && key !== 'found_pet_id').map(identityParamMap))
  )({
    inputDTO: chatMessageSearchDTOSpec,
    outputDTO: chatMessageListDTOSpec,
    info: {
      description: 'Endpoint to get a chat message list',
      notes: ['Get a page of chat messages'],
      tags: ['api', 'chats']
    }
  }), (
    {
      inputDTO,
      responseBuilder
    }
  ) => {
    let chatMessageProvider = null

    try {
      chatMessageProvider = context.getDependency('ChatMessagesProvider')
    } catch (err) {
      console.error('Error al definir el endpoint /chats/{lost_pet_id}/{found_pet_id}/messages [GET]: ', err)
      return Promise.reject(responseBuilder.makeInternalError(err))
    }

    return new Promise((resolve, reject) => {
      chatMessageProvider.list(inputDTO).on(
        SERVICE_SUCCESS, chatMessagesPage => {
          if (chatMessageListDTOSpec.validate(chatMessagesPage)) {
            resolve(responseBuilder.makeSuccess(chatMessagesPage))
          } else {
            reject(responseBuilder.makeImplementationError(BAD_OUTPUT_DTO))
          }
        }
      ).on(
        SERVICE_ERROR, error => {
          reject(responseBuilder.makeInternalError(error))
        }
      ).on(
        SERVICE_VALIDATION_ERROR, error => {
          reject(responseBuilder.makeValidationError(error))
        }
      )
    })
  }))
}
