'use strict'

/* Libraries */
const grpc = require('grpc')
const protoLoader = require('@grpc/proto-loader')

/* Protos */
const protoPath = require('path').join(__dirname, '..', '..', 'protos', 'feature_engine.proto')
const packageDefinition = protoLoader.loadSync(protoPath, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true
})
const FeatureEngine = grpc.loadPackageDefinition(packageDefinition).featuregenerator.FeatureEngine

module.exports = function (config) {
  const featureEngineURL = `${config.featureEngine.host}:${config.featureEngine.port}`
  const client = new FeatureEngine(featureEngineURL, grpc.credentials.createInsecure())

  return {
    publishFeature: ({
      imageUrl,
      profileId,
      profileType
    }) => {
      return new Promise((resolve, reject) => {
        client.publishFeature({
          image_url: imageUrl,
          profile_id: profileId,
          profile_type: profileType
        }, (err, featureResponse) => {
          if (err) {
            return reject(err)
          } else {
            return resolve(featureResponse)
          }
        })
      })
    },
    calculateFeatureGroupScore: ({
      mainProfileId,
      mainProfileType,
      links
    }) => {
      return new Promise((resolve, reject) => {
        client.calculateFeatureGroupScore({
          main_profile_id: mainProfileId,
          main_profile_type: mainProfileType,
          links
        }, (err, featureGroupScore) => {
          if (err) {
            console.error('Error featuring ' + err)
            return reject(err)
          } else {
            return resolve(featureGroupScore)
          }
        })
      })
    }
  }
}
