#!/bin/bash
cd ..
cd .docker
sudo ./start.sh
cd ..
cd featuregenerator
./run.sh &
sleep 3s
cd ..
cd taskprocessor
yarn test
sleep 60s
kill `ps -elf | grep featuregenerator | grep -v grep | awk '{print $4}'`
cd ..
cd .docker
sudo ./destroy.sh
