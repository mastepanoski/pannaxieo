#!/bin/bash
docker exec -it redis-server redis-cli FLUSHDB
docker exec -it redis-server redis-cli FLUSHALL
docker-compose down
