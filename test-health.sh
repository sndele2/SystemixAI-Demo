#!/usr/bin/env bash
set -e
SITE="https://systemixai-demopage.netlify.app"
echo "GET -> $SITE/.netlify/functions/health"
curl -i "$SITE/.netlify/functions/health"