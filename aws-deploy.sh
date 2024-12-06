#!/usr/bin/env bash

# https://stackoverflow.com/questions/4774054/reliable-way-for-a-bash-script-to-get-the-full-path-to-itself
cd "$(dirname "${BASH_SOURCE[0]}")"

ng build

cd dist/deep-talk-questions-app/browser

# https://us-east-1.console.aws.amazon.com/iam/home?region=eu-central-1#/users/details/cli-s3-access/create-access-key
# ➜  ~ aws configure
# AWS Access Key ID [None]: AKIAT...
# AWS Secret Access Key [None]: ARSly9Uc...
# Default region name [None]: eu-central-1
# Default output format [None]: 

aws s3 sync . s3://deep-talk-app-32834324098/
