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

const candidateListDTOSpec = require('../../dto/CandidateListDTO')
const matchedPetSearchDTOSpec = require('../../dto/MatchedPetSearchDTO')

module.exports = ({
  context,
  defineEndpoint
}) => {
  defineEndpoint(doGET('/matchedpets/{profileType}/{id}', defineShape(
    acceptParams([
      fromUrlToDTOParam('profileType', 'profile_type'),
      identityParamMap('id')
    ]),
    acceptQuery(Object.keys(matchedPetSearchDTOSpec.schema).filter(key => ['id', 'profile_type'].indexOf(key) < 0).map(identityParamMap))
  )({
    inputDTO: matchedPetSearchDTOSpec,
    outputDTO: candidateListDTOSpec,
    info: {
      description: 'Endpoint to get a matched pet list',
      notes: ['Get a page of matched pets (resolved or confirmed matching)'],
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
      console.error('Error al definir el endpoint /matchedpets/{profileType}/{id} [GET]: ', err)
      return Promise.reject(responseBuilder.makeInternalError(err))
    }

    return new Promise((resolve, reject) => {
      petProvider.candidates.matchedList(inputDTO).on(
        SERVICE_SUCCESS, petConnsPage => {
          if (candidateListDTOSpec.validate(petConnsPage)) {
            resolve(responseBuilder.makeSuccess(petConnsPage))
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
