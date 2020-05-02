from __future__ import absolute_import
from __future__ import division
from __future__ import print_function

import os
import shutil
from urllib import request

from PIL import Image

import numpy as np
from scipy.spatial import distance

import featurer.augmentor as augmentor
import featurer.vector_generator as vgen

PUBLISHED_FEATURES_PATH = os.path.join(
    os.getcwd(), os.getcwd(), os.getcwd(), os.getcwd(), 'published_features'
)

PUBLISHED_STATUS = 'FEATURED'
FAILED_AT_PUBLISHING_STATUS = 'FAILED'
INVALIDTYPE_PUBLISHING_STATUS = 'INVALID_PROFILE_TYPE'

IMG_WIDTH = 299
IMG_HEIGHT = 299

LOSTPET_FEATURETYPE = 'lostpet'
FOUNDPET_FEATURETYPE = 'foundpet'

class FeaturePublisher(object):
    def __init__(self):
        """Constructor."""

    def calculateSimilarityScore(self, main_profile_id, main_profile_type, linked_profile_ids):
        vector_profile = self.buildFeatureVectorPath(main_profile_type, main_profile_id) + '.npz'
        linked_profiles = list(map(lambda profile_id: {
            'path': self.buildFeatureVectorPath(FOUNDPET_FEATURETYPE if main_profile_type == LOSTPET_FEATURETYPE else LOSTPET_FEATURETYPE, profile_id) + '.npz',
            'profile_id': profile_id
        }, linked_profile_ids))

        scores = []

        with np.load(vector_profile) as gp:
            for linked_profile in linked_profiles:
                with np.load(linked_profile.get('path')) as vp:
                    if main_profile_type == LOSTPET_FEATURETYPE:
                        scores.append({
                            'profile_id': linked_profile.get('profile_id'),
                            'score': distance.cdist(gp['arr_0'], np.array([vp['arr_0'].squeeze()]), 'cosine').min()
                        })
                    else:
                        scores.append({
                            'profile_id': linked_profile.get('profile_id'),
                            'score': distance.cdist(vp['arr_0'], np.array([gp['arr_0'].squeeze()]), 'cosine').min()
                        })

        return scores

    def publish(self, image_url, profile_type, profile_id):
        if profile_type == LOSTPET_FEATURETYPE:
            if self.__download_image(image_url, profile_type, profile_id):
                imgPath = self.__buildFeatureImgPath(profile_type, profile_id)
                
                images = augmentor.augmentate(imgPath, 50)
                
                lost_group = np.asarray([])

                for img in images:
                    generated = vgen.generate(img)
                    generated = np.asarray(generated.squeeze())

                    if (lost_group.shape[0] != 0):
                        lost_group = np.vstack((lost_group, generated))
                    else:
                        lost_group = np.array(generated)

                np.savez(self.buildFeatureVectorPath(profile_type, profile_id), lost_group)
                
                shutil.rmtree(imgPath)

                return PUBLISHED_STATUS
            else:
                return FAILED_AT_PUBLISHING_STATUS
        elif profile_type == FOUNDPET_FEATURETYPE:
            if not image_url:
                return INVALIDTYPE_PUBLISHING_STATUS
            else:
                im = Image.open(request.urlopen(image_url))
                
                resized = im.resize((IMG_WIDTH, IMG_HEIGHT), Image.BICUBIC)
                
                normalized = np.asarray(resized)
                normalized = normalized.astype('float32')
                normalized /= 255
                
                generated = vgen.generate(normalized)
                generated = np.asarray(generated.squeeze())

                os.makedirs(os.path.join(PUBLISHED_FEATURES_PATH, profile_type), exist_ok=True)

                np.savez(self.buildFeatureVectorPath(profile_type, profile_id), generated)

                return PUBLISHED_STATUS
        else:
            return INVALIDTYPE_PUBLISHING_STATUS    

    def __buildFeatureImgPath(self, profile_type, profile_id):
        return os.path.join(PUBLISHED_FEATURES_PATH, profile_type, profile_id)

    def buildFeatureVectorPath(self, profile_type, profile_id):
        return os.path.join(PUBLISHED_FEATURES_PATH, profile_type, profile_id + '.npf')

    def __download_image(self, image_url, profile_type, profile_id):
        try:
            image = image_url[image_url.rfind('/') + 1:]
            path = self.__buildFeatureImgPath(profile_type, profile_id)
            os.makedirs(path, exist_ok=True)
            request.urlretrieve(image_url, os.path.join(path, image))
        except:
            return False
        return True    
