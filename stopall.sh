#!/bin/bash
cd petservices
pm2 delete ecosystem.config.js
cd ../profilefeatureservice/taskprocessor
pm2 delete ecosystem.config.js
pm2 flush
pm2 save
pm2 startup
cd ../../profilefeatureservice/.docker
sudo ./destroy.sh
cd ../../petclassifierservice/.docker
sudo ./destroy.sh
cd ../../profilefeatureservice/featuregenerator/.docker
sudo ./destroy.sh
yes | sudo docker system prune


