FROM python:3.6-slim

WORKDIR /usr/src/app/

COPY Pipfile Pipfile.lock ./

RUN pip install pipenv --no-cache-dir && \
    pipenv lock -r > ./requirements.txt && \
    pip uninstall pipenv -y && \
    pip install --no-cache-dir -r requirements.txt

COPY . .

CMD ["python", "./server.py"]
