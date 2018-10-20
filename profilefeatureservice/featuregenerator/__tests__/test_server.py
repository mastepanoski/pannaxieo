from __future__ import absolute_import

import os
import shutil
import sys
sys.path.insert(0, os.path.abspath(
    os.path.join(os.path.dirname(__file__), '..')))

import pytest

import grpc
from concurrent import futures
from feature_engine_pb2 import FeatureRequest
from feature_engine_pb2_grpc import FeatureEngineServicer, add_FeatureEngineServicer_to_server

CHANNEL_ADDR = 'localhost:50088'
LOSTPET_FEATURES_PATH = os.path.join(os.getcwd(), '..', 'lostpet')


@pytest.fixture(scope='session', autouse=True)
def server():
    server = grpc.server(futures.ThreadPoolExecutor(max_workers=1))
    add_FeatureEngineServicer_to_server(FeatureEngineServicer(), server)
    server.add_insecure_port('[::]:50088')
    
    # Will be executed before the first test
    server.start()
    yield server

    # Will be executed after the last test
    server.stop()

def test_publish_feature(server):
    with grpc.insecure_channel(CHANNEL_ADDR) as channel:
        stub = FeatureEngineServicer(channel)
        
        profile_id = 'test-1234'
        profile_type = 'lostpet'

        response = stub.PublishFeature(FeatureRequest(
            image_url='https://images.dog.ceo/breeds/leonberg/n02111129_3595.jpg',
            profile_id=profile_id,
            profile_type=profile_type
        ))

        assert response.profile_id == profile_id
        assert response.op_status == 'FEATURED'

def teardown_module(module):
    """ teardown any state that was previously setup with a setup_module
     method."""
    if os.path.exists(LOSTPET_FEATURES_PATH):
        shutil.rmtree(LOSTPET_FEATURES_PATH)
