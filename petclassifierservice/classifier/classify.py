import tensorflow as tf
import os
from urllib import request
import numpy as np

# Disable tensorflow compilation warnings
os.environ['TF_CPP_MIN_LOG_LEVEL']='2'
import tensorflow as tf

def classifyImage(image_url):
    image = request.urlopen(image_url)
    image_data = image.read()

    base_path = os.path.dirname(os.path.abspath(__file__)) + '/tf_files/'
    label_lines = [line.rstrip() for line
                    in tf.gfile.GFile(base_path + "retrained_labels.txt")]

    with tf.gfile.FastGFile(base_path + "retrained_graph.pb", 'rb') as f:
        graph_def = tf.GraphDef()
        graph_def.ParseFromString(f.read())
        _ = tf.import_graph_def(graph_def, name='')

    with tf.Session() as sess:
        softmax_tensor = sess.graph.get_tensor_by_name('final_result:0')
        predictions = sess.run(softmax_tensor, {'DecodeJpeg/contents:0': image_data})
        top_k = predictions[0].argsort()[-len(predictions[0]):][::-1]

        label = label_lines[top_k[0]]
        score = predictions[0][top_k[0]]

        return label, np.float64(score)
