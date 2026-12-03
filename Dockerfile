FROM python:3.12-slim-bookworm

WORKDIR /app
ENV PYTHONUNBUFFERED=1 TZ=America/Santiago UKIDD_COOKIE_SECURE=1

RUN apt-get update \
    && apt-get install -y --no-install-recommends tzdata \
    && rm -rf /var/lib/apt/lists/*
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app.py database.py ./
COPY static/ static/
COPY templates/ templates/

CMD ["sh", "-c", ": \"${DATABASE_URL:?Configura DATABASE_URL}\" \"${UKIDD_ADMIN_PASSWORD:?Configura UKIDD_ADMIN_PASSWORD}\" \"${UKIDD_SECRET_KEY:?Configura UKIDD_SECRET_KEY}\" && exec gunicorn --preload --workers 2 --bind 0.0.0.0:${PORT:-8080} --access-logfile - --access-logformat '%(m)s %(U)s %(s)s' app:app"]
