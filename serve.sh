#!/usr/bin/env bash

# https://stackoverflow.com/questions/4774054/reliable-way-for-a-bash-script-to-get-the-full-path-to-itself
cd "$(dirname "${BASH_SOURCE[0]}")"

#pip install httpserver

python3 -m http.server 8000