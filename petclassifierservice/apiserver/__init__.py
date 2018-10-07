from flask import Flask
from flask_restful import Api
from apiserver.routes import Classification, RetrainingImage

app = Flask(__name__)
api = Api(app)

api.add_resource(Classification, '/classifications')
api.add_resource(RetrainingImage, '/retraining-images')
