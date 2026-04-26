#!/usr/bin/env bash
# exit on error
set -o errexit

# Instalar dependencias de Python
pip install -r requirements.txt

# Descargar e instalar FFmpeg (Binario estático para Linux)
# Render usa Linux, así que bajamos una versión que no necesite instalación de root
if [ ! -f "ffmpeg" ]; then
    echo "Descargando FFmpeg..."
    wget https://johnvansickle.com/ffmpeg/releases/ffmpeg-release-amd64-static.tar.xz
    tar xvf ffmpeg-release-amd64-static.tar.xz
    mv ffmpeg-*-amd64-static/ffmpeg .
    mv ffmpeg-*-amd64-static/ffprobe .
    rm -rf ffmpeg-*-amd64-static*
fi

chmod +x ffmpeg ffprobe
export PATH=$PATH:$(pwd)
