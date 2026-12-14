# check=skip=InvalidDefaultArgInFrom

# Версии базовых образов задаёт compose.yaml.

ARG GO_IMAGE
ARG NODE_IMAGE
FROM ${GO_IMAGE} AS golang
FROM ${NODE_IMAGE}

COPY --from=golang /usr/local/go /usr/local/go
ENV PATH="/usr/local/go/bin:${PATH}" \
    HOME=/tmp \
    GOPATH=/cache/go \
    GOCACHE=/cache/go/build \
    NPM_CONFIG_CACHE=/cache/npm

WORKDIR /app
RUN mkdir -p /cache/go /cache/npm
COPY --chmod=755 <<'EOF_SCRIPT' /usr/local/bin/run-as-owner
#!/bin/sh
set -eu
uid=$(stat -c %u /app)
gid=$(stat -c %g /app)
chown "$uid:$gid" /cache/go /cache/npm
exec setpriv --reuid="$uid" --regid="$gid" --clear-groups "$@"
EOF_SCRIPT

ENTRYPOINT ["/usr/local/bin/run-as-owner"]
CMD ["bash"]
