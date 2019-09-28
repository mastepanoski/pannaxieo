'use strict'

const {
  SERVICE_SUCCESS,
  SERVICE_ERROR,
  SERVICE_VALIDATION_ERROR,
  BAD_OUTPUT_DTO
} = require('@quickwire/moduledef/constants')
const {
  doPOST,
  defineShape,
  acceptParams,
  acceptBody,
  identityParamMap
} = require('@quickwire/moduledef/endpointBuilder')

const chatMessageCreateDTOSpec = require('../../dto/ChatMessageCreateDTO')
const chatMessageDTOSpec = require('../../dto/ChatMessageDTO')

module.exports = ({
  context,
  defineEndpoint
}) => {
  defineEndpoint(doPOST('/chats/{lost_pet_id}/{found_pet_id}/messages', defineShape(
    acceptParams([
      identityParamMap('lost_pet_id'),
      identityParamMap('found_pet_id')
    ]),
    acceptBody(Object.keys(chatMessageCreateDTOSpec.schema).filter(key => key.indexOf('_pet_id') < 0).map(identityParamMap))
  )({
    inputDTO: chatMessageCreateDTOSpec,
    outputDTO: chatMessageDTOSpec,
    info: {
      description: 'Endpoint to create a chat message',
      notes: ['This endpoint allows to create a chat message'],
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
      chatMessageProvider = context.getDependency('ChatMessageProvider')
    } catch (err) {
      console.error('Error al definir el endpoint /chats/{lost_pet_id}/{found_pet_id}/messages [POST]: ', err)
      return Promise.reject(responseBuilder.makeInternalError(err))
    }

    return new Promise((resolve, reject) => {
      chatMessageProvider.add(inputDTO).on(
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
