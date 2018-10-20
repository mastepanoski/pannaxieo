import Augmentor


def augmentate(source_path='./images/', total_samples=100):
  p = Augmentor.Pipeline(source_path)

  p.rotate(probability=0.7, max_left_rotation=25, max_right_rotation=25)
  p.flip_left_right(probability=0.8)
  p.flip_top_bottom(probability=0.3)
  p.zoom(probability=0.5, min_factor=1.1, max_factor=1.5)
  p.crop_random(probability=1, percentage_area=0.9)
  p.resize(probability=1.0, width=299, height=299)

  #p.sample(total_samples)
  g = p.keras_generator(batch_size=total_samples)
  images, _ = next(g)

  return images
