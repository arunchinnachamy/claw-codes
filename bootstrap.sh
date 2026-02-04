#!/bin/bash

# bootstrap.sh - Standard Project Initializer
# Usage: ./bootstrap.sh [python|node]

TYPE=$1

if [ -z "$TYPE" ]; then
  echo "Usage: ./bootstrap.sh [python|node]"
  exit 1
fi

echo "Initializing $TYPE project..."

# Common Git Setup
if [ ! -d ".git" ]; then
  git init
  echo "Initialized git repository."
fi

# Language Specifics
if [ "$TYPE" == "python" ]; then
  if [ ! -d "venv" ]; then
    python3 -m venv venv
    echo "Created Python virtual environment (venv)."
    echo "source venv/bin/activate" >> .envrc 2>/dev/null || true
  fi
  
  # Basic .gitignore for Python
  cat <<EOT >> .gitignore
__pycache__/
*.py[cod]
*$py.class
venv/
.env
.DS_Store
EOT
  echo "Created Python .gitignore"

elif [ "$TYPE" == "node" ]; then
  if [ ! -f "package.json" ]; then
    npm init -y
    echo "Initialized npm project."
  fi
  
  # Basic .gitignore for Node
  cat <<EOT >> .gitignore
node_modules/
dist/
.env
.DS_Store
EOT
  echo "Created Node .gitignore"
fi

echo "Setup complete. Don't forget to customize CLAUDE.md!"
