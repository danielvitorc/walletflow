FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    POETRY_VIRTUALENVS_CREATE=false \
    POETRY_NO_INTERACTION=1

WORKDIR /app

# Dependências do sistema (psycopg e build)
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    build-essential \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

# Instala o Poetry
RUN pip install --no-cache-dir poetry

# Copia apenas os arquivos de dependência primeiro (melhor cache de layers)
COPY pyproject.toml poetry.lock* ./

# Instala dependências (sem falhar caso o poetry.lock ainda não exista no 1º build)
RUN if [ -f pyproject.toml ]; then poetry install --no-root; fi

# Copia o restante do código
COPY . .

EXPOSE 8000

CMD ["poetry", "run", "python", "manage.py", "runserver", "0.0.0.0:8000"]
