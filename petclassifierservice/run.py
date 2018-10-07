#!/usr/bin/python3
import os
from dotenv import load_dotenv
from apiserver import app
import logging
logging.basicConfig(level=logging.DEBUG)

load_dotenv()

APP_DEBUG = True if os.getenv('APP_DEBUG') == 'true' else False
APP_HOST = os.getenv('APP_HOST') if os.getenv('APP_HOST') else '0.0.0.0'
APP_PORT = os.getenv('APP_PORT') if os.getenv('APP_PORT') else 5000

if __name__ == '__main__':
    app.run(debug=APP_DEBUG, host=APP_HOST, port=APP_PORT)
