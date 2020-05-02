from __future__ import absolute_import
from __future__ import division
from __future__ import print_function

from concurrent import futures
import time
import math

import grpc

import feature_engine_pb2
import feature_engine_pb2_grpc

from featurer.feature_publisher import FeaturePublisher

_ONE_DAY_IN_SECONDS = 60 * 60 * 24


class FeatureEngineServicer(feature_engine_pb2_grpc.FeatureEngineServicer):
    """Provides methods that implement functionality of feature engine server."""

    def PublishFeature(self, request, context):
        op_status = FeaturePublisher().publish(
            image_url=request.image_url,
            profile_id=request.profile_id,
            profile_type=request.profile_type
        )
        
        return feature_engine_pb2.FeatureResponse(profile_id=request.profile_id, op_status=op_status)

    def CalculateFeatureGroupScore(self, request, context):
        scores = FeaturePublisher().calculateSimilarityScore(
            main_profile_id=request.main_profile_id,
            main_profile_type=request.main_profile_type,
            linked_profile_ids=request.links
        )
        
        return feature_engine_pb2.FeatureGroupScore(
            main_profile_id=request.main_profile_id,
            linkScores=scores
        )

def serve():
    server = grpc.server(futures.ThreadPoolExecutor(max_workers=10))
    feature_engine_pb2_grpc.add_FeatureEngineServicer_to_server(
        FeatureEngineServicer(), server)
    server.add_insecure_port('[::]:50051')
    
    print("@naxieo/panfeaturegenerator started.")
    server.start()
    
    try:
        while True:
            time.sleep(_ONE_DAY_IN_SECONDS)
    except KeyboardInterrupt:
        server.stop(0)


if __name__ == '__main__':
    serve()
