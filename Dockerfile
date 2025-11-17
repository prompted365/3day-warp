FROM python:3.11-slim

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    g++ \
    postgresql-client \
    && rm -rf /var/lib/apt/lists/*

# Create app user
RUN useradd -m -u 1000 crm && \
    mkdir -p /app/logs /app/data && \
    chown -R crm:crm /app

WORKDIR /app

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Install Playwright for web scraping
RUN pip install playwright && \
    playwright install --with-deps chromium

# Copy application code
COPY --chown=crm:crm . .

# Switch to non-root user
USER crm

# Set Python path
ENV PYTHONPATH=/app
ENV PYTHONUNBUFFERED=1

# Default command (overridden by docker-compose)
CMD ["python", "-m", "agents.orchestrator"]
