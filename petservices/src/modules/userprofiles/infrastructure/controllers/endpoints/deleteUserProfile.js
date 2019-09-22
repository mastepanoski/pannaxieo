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

const userProfileDeleteDTOSpec = require('../../dto/UserProfileDeleteDTO')
const userProfileDTOSpec = require('../../dto/UserProfileDTO')

module.exports = ({
  context,
  defineEndpoint
}) => {
  defineEndpoint(doDELETE('/userprofiles/{id}', defineShape(
    acceptParams([
      identityParamMap('id')
    ])
  )({
    inputDTO: userProfileDeleteDTOSpec,
    outputDTO: userProfileDTOSpec,
    info: {
      description: 'Endpoint to delete an user profile',
      notes: ['This endpoint allows to delete an existing user profile'],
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
      console.error('Error al definir el endpoint /userprofiles/{id} [DELETE]: ', err)
      return Promise.reject(responseBuilder.makeInternalError(err))
    }

    return new Promise((resolve, reject) => {
      userProfileProvider.remove(inputDTO).on(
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
