# ACTIVE MEDIA GHANA — SRS streaming fallback

SRS is an optional, isolated streaming engine for authorised production tests and future broadcast workloads. It does not replace Owncast, does not publish any station automatically, and is not connected to the public player until a stream is tested and a rights-cleared catalogue record is approved.

## Why SRS

The official SRS project supports RTMP ingest and HLS delivery, with WebRTC and SRT available in other configurations. This package deliberately starts with RTMP-to-HLS because it fits the existing browser HLS player and is easier to validate before adding low-latency protocols.

## Secure-by-default ports

- RTMP ingest: host TCP 1936, bound to 127.0.0.1 by default.
- HLS origin: host TCP 8081, bound to 127.0.0.1 only.
- HTTP API: host TCP 1986, bound to 127.0.0.1 only.
- HLS files persist in the named Docker volume `srs-hls`.
- The service is behind the Compose `fallback` profile and does not start with a normal `docker compose up -d`.

The default loopback binding prevents public unauthenticated ingest and prevents the HLS origin/API being exposed directly. Do not change these bindings until a firewall allow-list, secure HTTPS reverse proxy and operational monitoring are in place. Never expose the SRS HTTP API publicly.

## Start on a Linux Docker host

From this directory:

```sh
docker compose --profile fallback config
docker compose --profile fallback pull
docker compose --profile fallback up -d
docker compose --profile fallback ps
docker compose --profile fallback logs --tail=100 srs
```

The image is pinned to SRS v6.0-r3, the upstream stable 6.0-r3 release. For production change control, resolve and pin the tested platform-specific image digest as well.

## Local smoke test

On the host, inspect the API:

```sh
curl --fail http://127.0.0.1:1986/api/v1/versions
```

Publish a rights-cleared test pattern or authorised test video from the same host:

```sh
ffmpeg -re -f lavfi -i testsrc=size=1280x720:rate=25 -f lavfi -i sine=frequency=1000:sample_rate=44100 -t 30 -c:v libx264 -preset veryfast -pix_fmt yuv420p -c:a aac -f flv rtmp://127.0.0.1:1936/live/test
```

During the test, request the HLS manifest locally:

```sh
curl --fail http://127.0.0.1:8081/live/test.m3u8
```

A successful manifest request is not proof that a viewer can play the stream. Test the HLS manifest and segments in a real browser, on mobile data, and through the intended HTTPS reverse proxy before production approval.

## External broadcast access

The default RTMP listener is intentionally local-only. If external OBS encoders must publish, first configure a host firewall to allow only the approved encoder source IP addresses, then set `SRS_RTMP_BIND=0.0.0.0` in a private, uncommitted environment file and expose TCP 1936. Do not open the SRS API or HLS origin to the internet. Use a secure HTTPS reverse proxy for viewer delivery and verify HLS CORS and caching settings.

SRS does not add a broadcaster login or stream-key gate in this minimal configuration. Network allow-listing is mandatory before any non-loopback RTMP exposure.

## Operations and data

- Keep the `srs-hls` Docker volume; do not delete it during routine upgrades.
- Back up configuration and any retained recordings separately.
- Monitor CPU, memory, disk space, bandwidth and stream errors on the host.
- Stop the fallback with `docker compose --profile fallback down`; this preserves named volumes.
- Do not connect SRS to the public MEDIA GHANA catalogue until stream playback, rights and editorial approval are independently verified.

## Current status

**Configuration committed only.** No SRS container has been installed or started because the project has no confirmed persistent Linux/Docker host. No live stream or public endpoint is claimed.
