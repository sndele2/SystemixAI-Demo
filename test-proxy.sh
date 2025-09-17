#!/usr/bin/env bash
set -e
SITE="https://systemixai-demopage.netlify.app"
echo "POST -> $SITE/.netlify/functions/proxy-n8n"
curl -i -X POST "$SITE/.netlify/functions/proxy-n8n" \
  -H "Content-Type: application/json" \
  -d '{"message": "test from script"}'