#!/usr/bin/python3

import os
import signal
from termcolor import colored
import gevent
from gevent.pywsgi import WSGIServer
from dotenv import load_dotenv
from apiserver import app
import logging
logging.basicConfig(level=logging.DEBUG)

load_dotenv()

APP_DEBUG = True if os.getenv('APP_DEBUG') == 'true' else False
APP_HOST = os.getenv('APP_HOST') if os.getenv('APP_HOST') else '0.0.0.0'
APP_PORT = os.getenv('APP_PORT') if os.getenv('APP_PORT') else 5000

if __name__ == '__main__':
    if not APP_DEBUG:
        http_server = WSGIServer((APP_HOST, int(APP_PORT)), app)

        def stop():
            if http_server.started:
                print(colored('⏹ Caught Ctrl-C, shutting down...', 'yellow'))
                http_server.stop()

        gevent.signal(signal.SIGTERM, stop)

        try:    
            start_msg = '✓ Server running at: ' + APP_HOST + ':' + APP_PORT + '. Press Ctrl+C to Stop.'

            print(colored(start_msg, 'green'))
            http_server.serve_forever()
        except KeyboardInterrupt:
            stop()
        finally:
            print('Server stopped.')
    else:
        app.run(debug=True, host=APP_HOST, port=APP_PORT)
