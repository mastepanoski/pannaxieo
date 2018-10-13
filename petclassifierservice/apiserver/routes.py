from flask import request
from flask_restful import Resource
from classifier.classify import classifyImage
from retrainerhelper.retrainingImage import markToRetrain

IMAGE_URL_FIELD = 'profile_image_url'

class Classification(Resource):
    def post(self):
      data = request.get_json(force=True)
      if not data:
          return { 'message': 'No input data provided' }, 400

      label, score = classifyImage(data[IMAGE_URL_FIELD])
      print ('label ', label, ' score  ', score)
      return {
        'label': label,
        'score': score
      }, 201

class RetrainingImage(Resource):
    def post(self):
      data = request.get_json(force=True)
      if not data:
          return { 'message': 'No input data provided' }, 400

      markToRetrain(data[IMAGE_URL_FIELD], data['label'])

      return {
        'message': 'Image enqueued'
      }, 201
