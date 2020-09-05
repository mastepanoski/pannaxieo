#!/bin/bash
yes | sudo docker system prune
cd profilefeatureservice/.docker
sudo ./start.sh
echo "Asegurarse de tener .env en petclassifier service"
cd ../../petclassifierservice/.docker
sudo ./start.sh
cd ../../profilefeatureservice/featuregenerator/.docker
sudo ./start.sh
echo "Asegurarse de tener configuardo .env en taskprocessor"
cd ../../../profilefeatureservice/taskprocessor
NODE_ENV=production pm2 start ecosystem.config.js --env production
echo "Asegurarse de tener configurado .env en petservices"
cd ../../petservices
NODE_ENV=production pm2 start ecosystem.config.js --env production
pm2 save
pm2 startup



