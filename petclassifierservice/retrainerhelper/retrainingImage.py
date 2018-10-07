import os
from urllib import request

DOWNLOADED_IMAGE_PATH = 'imagestoretrain'

def markToRetrain(url, label):
    try:
        image = url[url.rfind('/') + 1:]
        path = os.path.join(
            os.getcwd(), DOWNLOADED_IMAGE_PATH, label)
        os.makedirs(path, exist_ok=True)
        request.urlretrieve(url, os.path.join(path, image))
    except:
        return False
    return True
