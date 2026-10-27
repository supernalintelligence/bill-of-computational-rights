# Signature API (planned, not built)

No signature API exists. This directory holds no code, no server, no database and no deployed endpoint.

The design for a future signature registry is in [../docs/SCALABLE_SIGNATURES.md](../docs/SCALABLE_SIGNATURES.md), and a draft OpenAPI description is in [../schemas/signature-api.yaml](../schemas/signature-api.yaml). Both are proposals. Nothing in them has been implemented, and the hosts named in them (for example `api.computationalrights.org`) are not live.

Signatures today are pull requests that edit [../SIGNATORIES.md](../SIGNATORIES.md) and [../signatories.json](../signatories.json). Each entry is tied to a git commit. There are no cryptographic signatures yet.
