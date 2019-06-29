# Pet Classifier Services
This module implements all the services to classify images of pets.

It has to services:

* /classification [POST]: It receives a profile image url and returns a label (dog or cat) and a score (a measure that tells how good the prediction is).
* /markToRetrain [POST]: It receives a profile image url + a label and returns a message indicating that the operation was scheduled.

# Requirements

* This project uses pipenv to install the required python modules.

# Testing

To test, configure the *.env* file and put APP_DEBUG=true, then you shoud run the following command:

    pipenv run pytest

# Running the server

Configure the *.env* file and put APP_DEBUG=false, then you should run the following command:

    pipenv run python3 run.py