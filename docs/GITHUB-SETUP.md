# Mo Games on GitHub: repo `mogames` at babymo.id/mogames

## How the address works

babymo.id is the GitHub Pages site of **`roisa/babymo-web`** (custom domain `babymo.id`, served from its `gh-pages`
branch). That repo's deploy copies this repo in at `/mogames/`, the same way BabyMo Craft is copied in at
`/island-craft/`:

- `babymo-web/.github/workflows/deploy.yml` → step "Add Mo Games at /mogames/" (every deploy of babymo-web)
- `babymo-web/.github/workflows/sync-mogames.yml` → hourly at minute 47, or Actions → Sync Mo Games → Run workflow

So a push to `main` here is live on https://babymo.id/mogames/ within the hour. **Never add a CNAME file to this
repo**: babymo.id belongs to babymo-web, and a second claim would break it.

Left out of babymo.id (to stay under GitHub Pages' 1 GB limit; babymo.id is about 825 MB before Mo Games):
`ios/`, `docs/`, `tools/`, `store/`, `store-kit/`, `NurConnect/store/`, `NurConnect/store-kit/`, `NurConnect/tools/`,
`NurConnect/voice/compare/`, `MoFashionShow/`, `MoOceanExplorer/`. When a new folder should stay off the website,
add it to the exclude list in **both** babymo-web workflows.

The App Store kit (it needs `store/`) is read on this repo's own Pages address instead:
https://roisa.github.io/mogames/store-kit/ (Settings → Pages → Deploy from a branch → `main` / root; no custom domain).

## Checklist

- [x] `roisa/mogames` created (public) and pushed
- [ ] This repo: Settings → Pages → Deploy from a branch → `main` / `(root)` (for the App Store kit preview)
- [ ] babymo-web: merge the `claude/mogames-route` change into `main` (deploys babymo.id with /mogames/)
- [ ] Open https://babymo.id/mogames/, /privacy/ and /support/ on a phone
- [ ] Keep `roisa/app-ayah` live until the app is approved, then turn its old pages into redirects to babymo.id/mogames

## App Store Connect URLs

| Field | URL |
|---|---|
| Marketing URL | https://babymo.id/mogames/ |
| Support URL | https://babymo.id/mogames/support/ |
| Privacy Policy URL | https://babymo.id/mogames/privacy/ |
| Terms of Use (EULA) | Apple's standard EULA: https://www.apple.com/legal/internet-services/itunes/dev/stdeula/ |

## Voice clips (Google Cloud Shell)

`tools/voice/cloudshell.sh` now works from this repo and starts from `main`:
`git clone https://github.com/roisa/mogames.git && cd mogames && bash tools/voice/cloudshell.sh all`
