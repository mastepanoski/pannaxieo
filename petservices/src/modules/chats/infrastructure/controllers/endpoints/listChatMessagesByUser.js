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

const chatListDTOSpec = require('../../dto/ChatListDTO')
const chatSearchDTOSpec = require('../../dto/ChatSearchDTO')

module.exports = ({
  context,
  defineEndpoint
}) => {
  defineEndpoint(doGET('/userprofiles/{user_profile_id}/chats', defineShape(
    acceptParams([
      identityParamMap('user_profile_id')
    ]),
    acceptQuery(Object.keys(chatSearchDTOSpec.schema).filter(key => key !== 'user_profile_id').map(identityParamMap))
  )({
    inputDTO: chatSearchDTOSpec,
    outputDTO: chatListDTOSpec,
    info: {
      description: 'Endpoint to get the chat list from an user profile',
      notes: ['Get a page of chats'],
      tags: ['api', 'chats', 'users']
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
      console.error('Error al definir el endpoint /userprofiles/{user_profile_id}/chats [GET]: ', err)
      return Promise.reject(responseBuilder.makeInternalError(err))
    }

    return new Promise((resolve, reject) => {
      chatMessageProvider.listMessagesGroupByUser(inputDTO).on(
        SERVICE_SUCCESS, chatsPage => {
          if (chatListDTOSpec.validate(chatsPage)) {
            resolve(responseBuilder.makeSuccess(chatsPage))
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
