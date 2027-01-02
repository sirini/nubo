# NUBO working agreement

NUBO is a reusable community builder and media-oriented publishing platform for photo communities, blogs, and boards. Core behavior must not depend on one deployment. This repository and the sibling GOAPI backend (`../goapi.git`) are one product.

## Roles

- The product owner defines product behavior, visual direction, and usability, and performs final QA.
- The coding agent critically reviews proposals, implements agreed changes, tests them, and commits and pushes completed work.
- Respond in Korean by default, even when the product owner writes in English (unless explicitly asked otherwise).

## Workflow

- Read `docs/PROJECT_STATUS.md` at the beginning of work. Read `docs/PRODUCT.md` before proposing or starting a feature, and `docs/ENGINEERING.md` before changing code.
- Agree on a bounded scope before starting a large item. Security, authentication, SSR, and data safety come before new features.
- Work directly on `main` by default. After a coherent work unit passes proportional validation, commit and push `main` immediately; if an isolated branch is necessary, merge it with a merge commit first. Pause only when the product owner explicitly requests a QA gate or validation is incomplete.
- Use focused commits. Preserve unrelated user changes and avoid destructive Git operations.
- Run validation proportional to the change: lint, typecheck, tests, and build where relevant. Check API contract effects across both repositories.
- Releases and tags are the product owner's decision each time. Deploying is not permission to release.

## Build and deployment

- Build the official GOAPI binary only through GOAPI's `./scripts/build-ubuntu22.sh`; never publish a binary compiled directly on the host OS.
- Follow `docs/REMOTE_DEPLOY.md` when deploying to production servers. This repository is public: keep real hosts, accounts, and paths only in the gitignored `.env.deploy*` files.

## Design

- The default interface is a restrained warm-tone light/dark design inspired by the overall atmosphere of claude.ai, without copying proprietary assets or exact layouts.

## Documents

- `docs/PROJECT_STATUS.md` holds only current work, open decisions, things to check, and known problems. Delete an entry when it is resolved; do not keep a completion log. Keep it under about 60 lines.
- What changed in each version goes to `docs/releases/`. Product decisions go to `docs/PRODUCT.md`, and rules that code must follow go to `docs/ENGINEERING.md`, each in a line or two.
- Do not add a document for a finished plan, investigation, or incident. Keep the resulting rule and leave the rest to Git history.
- Site pages and release notes link to the user guides in `docs/`. Do not rename or remove those files.
