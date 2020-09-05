#!/bin/sh
cd petservices
NODE_ENV=production yarn restartdb
cd uploads
./cleanimages.sh
cd ../../profilefeatureservice/featuregenerator
./cleanallprofiles.sh
cd ../../
