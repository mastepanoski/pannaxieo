'use strict'

const axios = require('axios')
const util = require('util')

const I_MIN_SCORE = 1
const I_MAX_SCORE = 5
const MIN_SCORE = 0.44

const API_POST_HEADERS = {
  Accept: 'application/json',
  'Content-Type': 'application/json',
  'X-Requested-With': 'XMLHttpRequest'
}

module.exports = function ({ apiBaseURL }) {
  const calculateScore = (currentClassScore) => {
    let res = 0

    if (currentClassScore !== 0) {
      res = ((I_MAX_SCORE - I_MIN_SCORE) / (1.0 - MIN_SCORE)) * (currentClassScore - MIN_SCORE) + 1
    }

    return res
  }

  return {
    classify: async imageUrl => {
      try {
        const { data } = await axios({
          url: `${apiBaseURL}/classifications`,
          method: 'POST',
          headers: API_POST_HEADERS,
          data: {
            profile_image_url: imageUrl
          },
          withCredentials: false
        })

        return {
          label: data.label,
          score: calculateScore(data.score)
        }
      } catch (err) {
        console.error(`Error classifying pet: ${util.inspect(err)}`)

        return {
          label: 'nopet',
          score: 0
        }
      }
    },
    markToRetrain: async ({ imageUrl, petType }) => {
      const { message } = await axios({
        url: `${apiBaseURL}/retraining-images`,
        method: 'POST',
        headers: API_POST_HEADERS,
        data: {
          profile_image_url: imageUrl,
          label: petType
        },
        withCredentials: false
      })

      return { message }
    }
  }
}
