# Pet Classifier Services
This module implements all the services to classify images of pets.
It has to services:
* /classification [POST]: It receives a profile image url and returns a label (dog or cat) and a score (a measure that tells how good the prediction is).
* /markToRetrain [POST]: It receives a profile image url + a label and returns a message indicating that the operation was scheduled.

# Requirements

* This project uses pipenv to install the required python modules.
