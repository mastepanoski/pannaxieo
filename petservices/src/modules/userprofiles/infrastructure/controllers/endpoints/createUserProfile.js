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
  acceptBody,
  identityParamMap
} = require('@quickwire/moduledef/endpointBuilder')

const userProfileCreateDTOSpec = require('../../dto/UserProfileCreateDTO')
const userProfileDTOSpec = require('../../dto/UserProfileDTO')

module.exports = ({
  context,
  defineEndpoint
}) => {
  defineEndpoint(doPOST('/userprofiles', defineShape(
    acceptBody(Object.keys(userProfileCreateDTOSpec.schema).map(identityParamMap))
  )({
    inputDTO: userProfileCreateDTOSpec,
    outputDTO: userProfileDTOSpec,
    info: {
      description: 'Endpoint to create an user profile',
      notes: ['This endpoint allows to create an user profile allowing to bind and existing Firebase user'],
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
      console.error('Error al definir el endpoint /userprofiles [POST]: ', err)
      return Promise.reject(responseBuilder.makeInternalError(err))
    }

    return new Promise((resolve, reject) => {
      userProfileProvider.add(inputDTO).on(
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
