'use strict'

const {
  SERVICE_SUCCESS,
  SERVICE_ERROR,
  SERVICE_VALIDATION_ERROR,
  BAD_OUTPUT_DTO
} = require('@quickwire/moduledef/constants')
const {
  doDELETE,
  defineShape,
  acceptParams,
  identityParamMap
} = require('@quickwire/moduledef/endpointBuilder')

const chatMessageDeleteDTOSpec = require('../../dto/ChatMessageDeleteDTO')
const chatMessageDTOSpec = require('../../dto/ChatMessageDTO')

module.exports = ({
  context,
  defineEndpoint
}) => {
  defineEndpoint(doDELETE('/chats/{lost_pet_id}/{found_pet_id}/messages/{id}', defineShape(
    acceptParams([
      identityParamMap('lost_pet_id'),
      identityParamMap('found_pet_id'),
      identityParamMap('id')
    ])
  )({
    inputDTO: chatMessageDeleteDTOSpec,
    outputDTO: chatMessageDTOSpec,
    info: {
      description: 'Endpoint to delete a chat message',
      notes: ['This endpoint allows to delete an existing chat message'],
      tags: ['api', 'chats']
    }
  }), async ({
    inputDTO,
    responseBuilder
  }
  /**
   * Si es requerido puede definirse un segundo parámetro,
   * en el cual se recibirán parámetros de la resquest,
   * como ser la versión de la API ,{ version }
   */
  ) => {
    let chatMessageProvider = null

    try {
      chatMessageProvider = context.getDependency('ChatMessagesProvider')
    } catch (err) {
      console.error('Error al definir el endpoint /chats/{lost_pet_id}/{found_pet_id}/messages/{id} [DELETE]: ', err)
      return Promise.reject(responseBuilder.makeInternalError(err))
    }

    return new Promise((resolve, reject) => {
      chatMessageProvider.remove(inputDTO).on(
        SERVICE_SUCCESS, chatMessage => {
          if (chatMessageDTOSpec.validate(chatMessage)) {
            resolve(responseBuilder.makeSuccess(chatMessage))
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
