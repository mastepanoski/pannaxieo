from __future__ import absolute_import

import os
import shutil
import sys
sys.path.insert(0, os.path.abspath(
    os.path.join(os.path.dirname(__file__), '..')))

import pytest
from flask import json
from apiserver import app
from retrainerhelper.retrainingImage import DOWNLOADED_IMAGE_PATH

SAMPLE_PATH = os.path.join(os.getcwd(), DOWNLOADED_IMAGE_PATH, 'sample')

@pytest.fixture
def client():
    app.config['TESTING'] = True
    client = app.test_client()

    yield client

def test_mark_to_retrain(client):
    rv = client.post('/retraining-images', json={
        'profile_image_url': 'https://via.placeholder.com/350x150',
        'label': 'sample'

    })

    data = json.loads(rv.data)
    assert 'Image enqueued' == data['message']
    assert os.path.isfile(os.path.join(SAMPLE_PATH, '350x150'))

def test_classify_image(client):
    rv = client.post('/classifications', json={
        'profile_image_url': 'https://images.dog.ceo/breeds/bluetick/n02088632_1541.jpg'
    })

    data = json.loads(rv.data)
    assert 'dog' == data['label']
    assert data['score'] > 0

def teardown_module(module):
    """ teardown any state that was previously setup with a setup_module
     method."""
    if os.path.exists(SAMPLE_PATH):
        shutil.rmtree(SAMPLE_PATH)
