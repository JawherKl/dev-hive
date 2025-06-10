#!/bin/bash
getent hosts sentry | awk '{ print $1 }'