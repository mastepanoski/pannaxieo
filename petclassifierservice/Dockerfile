FROM python:3.6-slim

WORKDIR /usr/src/app/

COPY Pipfile Pipfile.lock ./

RUN pip install --upgrade pip && \
    pip install pipenv --no-cache-dir && \
    pipenv lock -r > ./requirements.txt && \
    pip uninstall pipenv -y && \
    pip install --no-cache-dir -r requirements.txt

COPY . .

# Turn off python output buffering
# ref: https://serverfault.com/questions/940281/why-doesnt-my-docker-actually-log-anything
CMD ["stdbuf", "-oL", "python", "./run.py"]
