"""The Python implementation of the gRPC route guide server."""

from concurrent import futures
import time
import math

import grpc

import feature_engine_pb2
import feature_engine_pb2_grpc

_ONE_DAY_IN_SECONDS = 60 * 60 * 24


class FeatureEngineServicer(feature_engine_pb2_grpc.FeatureEngineServicer):
    """Provides methods that implement functionality of feature engine server."""

  def PublishFeature(self, request, context):
    return feature_engine_pb2.FeatureResponse(profile_id="", op_status= 'ok')

  def CalculateFeatureGroupScore(self, request, context):
    # missing associated documentation comment in .proto file
    pass
    context.set_code(grpc.StatusCode.UNIMPLEMENTED)
    context.set_details('Method not implemented!')
    raise NotImplementedError('Method not implemented!')

def serve():
    server = grpc.server(futures.ThreadPoolExecutor(max_workers=10))
    feature_engine_pb2_grpc.add_FeatureEngineServicer_to_server(
        FeatureEngineServicer(), server)
    server.add_insecure_port('[::]:50051')
    server.start()
    try:
        while True:
            time.sleep(_ONE_DAY_IN_SECONDS)
    except KeyboardInterrupt:
        server.stop(0)


if __name__ == '__main__':
    serve()
