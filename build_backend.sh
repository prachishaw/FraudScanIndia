#!/usr/bin/env bash
# exit on error
set -o errexit

echo "Building Frontend..."
npm install
npm run build

echo "Moving dist to backend folder..."
# Since package.json is in the root, dist is created in root. 
# We move it into backend so main.py can see it.
mv dist backend/

echo "Installing Python dependencies..."
# Point to the requirements file inside the backend folder
pip install --upgrade pip
pip install -r backend/requirements.txt
