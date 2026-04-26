# Usar una imagen de Python ligera
FROM python:3.10-slim

# Instalar dependencias del sistema y FFmpeg
RUN apt-get update && apt-get install -y \
    ffmpeg \
    wget \
    && rm -rf /var/lib/apt/lists/*

# Crear directorio de trabajo
WORKDIR /app

# Copiar requerimientos e instalar
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copiar el resto del código
COPY . .

# Crear carpeta de descargas con permisos
RUN mkdir -p descargas && chmod 777 descargas

# Exponer el puerto (Hugging Face usa el 7860 por defecto)
EXPOSE 7860

# Comando para arrancar
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "7860"]
