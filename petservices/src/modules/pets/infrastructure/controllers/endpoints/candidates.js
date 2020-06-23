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
const petSearchDTOSpec = require('../../dto/CandidateSearchDTO')

module.exports = ({
  context,
  defineEndpoint
}) => {
  defineEndpoint(doGET('/candidates/{lostPetId}', defineShape(
    acceptParams([
      fromUrlToDTOParam('lostPetId', 'lost_pet_id')
    ]),
    acceptQuery(Object.keys(petSearchDTOSpec.schema).filter(key => key !== 'lost_pet_id').map(identityParamMap))
  )({
    inputDTO: petSearchDTOSpec,
    outputDTO: petListDTOSpec,
    info: {
      description: 'Endpoint to get a candidates of found pets for a lost pet',
      notes: ['Get a page of candidates'],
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
      console.error('Error al definir el endpoint /candidates/{lostPetId} [GET]: ', err)
      return Promise.reject(responseBuilder.makeInternalError(err))
    }

    return new Promise((resolve, reject) => {
      petProvider.candidates.list(inputDTO).on(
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
