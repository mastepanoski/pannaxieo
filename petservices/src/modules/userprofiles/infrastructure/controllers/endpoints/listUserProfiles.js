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
  acceptQuery,
  identityParamMap
} = require('@quickwire/moduledef/endpointBuilder')

const userProfileListDTOSpec = require('../../dto/UserProfileListDTO')
const userProfileSearchDTOSpec = require('../../dto/UserProfileSearchDTO')

module.exports = ({
  context,
  defineEndpoint
}) => {
  defineEndpoint(doGET('/userprofiles', defineShape(
    acceptQuery(Object.keys(userProfileSearchDTOSpec.schema).map(identityParamMap))
  )({
    inputDTO: userProfileSearchDTOSpec,
    outputDTO: userProfileListDTOSpec,
    info: {
      description: 'Endpoint to get an user profile list',
      notes: ['Get a page of user profiles'],
      tags: ['api', 'users', 'profiles']
    }
  }), (
    {
      inputDTO,
      responseBuilder
    }
  ) => {
    let userProfileProvider = null

    try {
      userProfileProvider = context.getDependency('UserProfileProvider')
    } catch (err) {
      console.error('Error al definir el endpoint /userprofiles [GET]: ', err)
      return Promise.reject(responseBuilder.makeInternalError(err))
    }

    return new Promise((resolve, reject) => {
      userProfileProvider.list(inputDTO).on(
        SERVICE_SUCCESS, userProfilesPage => {
          if (userProfileListDTOSpec.validate(userProfilesPage)) {
            resolve(responseBuilder.makeSuccess(userProfilesPage))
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
