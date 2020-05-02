from __future__ import absolute_import
from __future__ import division
from __future__ import print_function

import os
import shutil
import sys
sys.path.insert(0, os.path.abspath(
    os.path.join(os.path.dirname(__file__), '..')))

import pytest

import grpc
from concurrent import futures
from feature_engine_pb2 import FeatureRequest, FeatureGroup
from feature_engine_pb2_grpc import FeatureEngineStub, add_FeatureEngineServicer_to_server
from server import FeatureEngineServicer
from featurer.feature_publisher import PUBLISHED_STATUS, FeaturePublisher, LOSTPET_FEATURETYPE, FOUNDPET_FEATURETYPE

CHANNEL_ADDR = 'localhost:50088'
LOSTPET_FEATURES_PATH = os.path.join(os.getcwd(), '..', 'lostpet')

SAMPLE_PROFILE_ID1 = 'test-1234'
SAMPLE_PROFILE_ID2 = 'test-1235'
SAMPLE_PROFILE_ID3 = 'test-1236'

@pytest.fixture(scope='session', autouse=True)
def server():
    server = grpc.server(futures.ThreadPoolExecutor(max_workers=1))
    add_FeatureEngineServicer_to_server(FeatureEngineServicer(), server)
    server.add_insecure_port('[::]:50088')
    
    # Will be executed before the first test
    server.start()
    yield server
    # Will be executed after the last test
    server.stop(0)
  
def test_publish_feature_lostpet(server):
    with grpc.insecure_channel(CHANNEL_ADDR) as channel:
        stub = FeatureEngineStub(channel)
        
        profile_id = SAMPLE_PROFILE_ID1
        profile_type = LOSTPET_FEATURETYPE

        response = stub.PublishFeature(FeatureRequest(
            image_url='https://images.dog.ceo/breeds/leonberg/n02111129_3595.jpg',
            profile_id=profile_id,
            profile_type=profile_type
        ))

        assert response.profile_id == profile_id
        assert response.op_status == PUBLISHED_STATUS
        assert os.path.exists(FeaturePublisher().buildFeatureVectorPath(
            profile_type, profile_id) + '.npz')


def test_publish_feature_foundpet(server):
    with grpc.insecure_channel(CHANNEL_ADDR) as channel:
        stub = FeatureEngineStub(channel)

        profile_id = SAMPLE_PROFILE_ID2
        profile_type = FOUNDPET_FEATURETYPE

        response = stub.PublishFeature(FeatureRequest(
            image_url='https://images.dog.ceo/breeds/hound-ibizan/n02091244_1252.jpg',
            profile_id=profile_id,
            profile_type=profile_type
        ))

        assert response.profile_id == profile_id
        assert response.op_status == PUBLISHED_STATUS
        assert os.path.exists(FeaturePublisher().buildFeatureVectorPath(
            profile_type, profile_id) + '.npz')


def test_calculate_feature_group_score(server):
    with grpc.insecure_channel(CHANNEL_ADDR) as channel:
        stub = FeatureEngineStub(channel)

        profile_id = SAMPLE_PROFILE_ID3
        profile_type = FOUNDPET_FEATURETYPE

        response = stub.PublishFeature(FeatureRequest(
            image_url='https://images.dog.ceo/breeds/dane-great/n02109047_12467.jpg',
            profile_id=profile_id,
            profile_type=profile_type
        ))

        assert response.profile_id == profile_id
        assert response.op_status == PUBLISHED_STATUS
        assert os.path.exists(FeaturePublisher().buildFeatureVectorPath(
            profile_type, profile_id) + '.npz')

        score_res = stub.CalculateFeatureGroupScore(FeatureGroup(
            main_profile_id=SAMPLE_PROFILE_ID1,
            main_profile_type=LOSTPET_FEATURETYPE,
            links=[
                SAMPLE_PROFILE_ID2,
                SAMPLE_PROFILE_ID3
            ]
        ))

        assert score_res.main_profile_id == SAMPLE_PROFILE_ID1
        assert len(score_res.linkScores) == 2
        assert any(
            item.profile_id == SAMPLE_PROFILE_ID2 and
            0 < item.score <= 1
            for item in score_res.linkScores
        )
        assert any(
            item.profile_id == SAMPLE_PROFILE_ID3 and
            0 < item.score <= 1
            for item in score_res.linkScores
        )

def teardown_module(module):
    """ teardown any state that was previously setup with a setup_module
     method."""
    if os.path.exists(LOSTPET_FEATURES_PATH):
        shutil.rmtree(LOSTPET_FEATURES_PATH)

    sample_profile_1 = FeaturePublisher().buildFeatureVectorPath(
        LOSTPET_FEATURETYPE, SAMPLE_PROFILE_ID1) + '.npz'
    if os.path.exists(sample_profile_1):
        os.remove(sample_profile_1)

    sample_profile_2 = FeaturePublisher().buildFeatureVectorPath(
        FOUNDPET_FEATURETYPE, SAMPLE_PROFILE_ID2) + '.npz'
    if os.path.exists(sample_profile_2):
        os.remove(sample_profile_2)

    sample_profile_3 = FeaturePublisher().buildFeatureVectorPath(
        FOUNDPET_FEATURETYPE, SAMPLE_PROFILE_ID3) + '.npz'
    if os.path.exists(sample_profile_3):
        os.remove(sample_profile_3)
