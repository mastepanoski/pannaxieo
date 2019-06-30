from __future__ import absolute_import
from __future__ import division
from __future__ import print_function

import os
import numpy as np
import tensorflow as tf


def load_graph(model_file):
  graph = tf.Graph()
  graph_def = tf.compat.v1.GraphDef()
    
  with open(model_file, 'rb') as f:
    graph_def.ParseFromString(f.read())
  with graph.as_default():
    tf.import_graph_def(graph_def)

  return graph


def generate(img_vector):
    # Disable tensorflow compilation warnings
    os.environ['TF_CPP_MIN_LOG_LEVEL'] = '2'

    float_caster = img_vector.astype(float)
    normalized = np.expand_dims(float_caster, 0)

    base_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tf_files')
    graph = load_graph(os.path.join(base_path, 'retrained_graph.pb'))

    with tf.compat.v1.Session(graph=graph) as sess:
        output_operation = graph.get_operation_by_name(
            'import/input/BottleneckInputPlaceholder'
        )
        input_operation = graph.get_operation_by_name(
            'import/Placeholder'
        )
        transfer_preds = sess.run(
            output_operation.outputs[0], {input_operation.outputs[0]: normalized})
        tpreds = transfer_preds.reshape(1, -1)
        sess.close()
        return tpreds
