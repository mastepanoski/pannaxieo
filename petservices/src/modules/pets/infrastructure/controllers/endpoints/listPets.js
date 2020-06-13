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
  acceptParams,
  fromUrlToDTOParam,
  identityParamMap
} = require('@quickwire/moduledef/endpointBuilder')

const petListDTOSpec = require('../../dto/PetListDTO')
const petSearchDTOSpec = require('../../dto/PetSearchDTO')

module.exports = ({
  context,
  defineEndpoint
}) => {
  defineEndpoint(doGET('/pets/{profileType}', defineShape(
    acceptParams([
      fromUrlToDTOParam('profileType', 'profile_type')
    ]),
    acceptQuery([
      identityParamMap('id'),
      identityParamMap('pet_type'),
      identityParamMap('offset'),
      identityParamMap('page'),
      identityParamMap('limit'),
      identityParamMap('pet_state'),
      identityParamMap('user_uid'),
      identityParamMap('user_profile_id')
    ])
  )({
    inputDTO: petSearchDTOSpec,
    outputDTO: petListDTOSpec,
    info: {
      description: 'Endpoint to get a pet list',
      notes: ['Get a page of pets'],
      tags: ['api', 'pets']
    }
  }), (
    {
      inputDTO,
      responseBuilder
    }
  ) => {
    let petProvider = null

    try {
      petProvider = context.getDependency('PetsProvider')
    } catch (err) {
      console.error('Error al definir el endpoint /pets [GET]: ', err)
      return Promise.reject(responseBuilder.makeInternalError(err))
    }

    return new Promise((resolve, reject) => {
      petProvider.list(inputDTO).on(
        SERVICE_SUCCESS, petsPage => {
          if (petListDTOSpec.validate(petsPage)) {
            resolve(responseBuilder.makeSuccess(petsPage))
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
