'use strict'

const {
  SERVICE_SUCCESS,
  SERVICE_ERROR,
  SERVICE_VALIDATION_ERROR,
  BAD_OUTPUT_DTO
} = require('@quickwire/moduledef/constants')
const {
  doPUT,
  defineShape,
  acceptBody,
  acceptParams,
  identityParamMap
} = require('@quickwire/moduledef/endpointBuilder')

const userProfileUpdateDTOSpec = require('../../dto/UserProfileUpdateDTO')
const userProfileDTOSpec = require('../../dto/UserProfileDTO')

module.exports = ({
  context,
  defineEndpoint
}) => {
  defineEndpoint(doPUT('/userprofiles/{id}', defineShape(
    acceptParams([
      identityParamMap('id')
    ]),
    acceptBody(Object.keys(userProfileUpdateDTOSpec.schema).filter(key => key !== 'id').map(identityParamMap))
  )({
    inputDTO: userProfileUpdateDTOSpec,
    outputDTO: userProfileDTOSpec,
    info: {
      description: 'Endpoint to update an user profile',
      notes: ['This endpoint allows to update an existing user profile'],
      tags: ['api', 'users', 'profiles']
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
    let userProfileProvider = null

    try {
      userProfileProvider = context.getDependency('UserProfileProvider')
    } catch (err) {
      console.error('Error al definir el endpoint /userprofiles/{id} [PUT]: ', err)
      return Promise.reject(responseBuilder.makeInternalError(err))
    }

    return new Promise((resolve, reject) => {
      userProfileProvider.update(inputDTO).on(
        SERVICE_SUCCESS, userProfile => {
          if (userProfileDTOSpec.validate(userProfile)) {
            resolve(responseBuilder.makeSuccess(userProfile))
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
