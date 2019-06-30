#!/bin/bash
../.docker/start.sh
../featuregenerator/run.sh &
# PID_FG=`ps -elf | grep featuregenerator | grep -v grep | awk '{print $4}'`
PID_FG=$!
sleep 3s
yarn test
kill $PID_FG
../.docker/stop.sh
