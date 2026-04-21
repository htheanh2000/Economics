# Economics

Slide-deck bài giảng Kinh tế học — editorial print aesthetic, animation diagrammatic.

- **Live:** https://economics.huynhtheanh.com
- **URL pattern:** `/<subject>/lesson/<n>/` (ví dụ `/micro/lesson/1/`)
- **Landing:** danh sách toàn bộ lessons

## Cấu trúc

```
/
├── index.html                      # Landing — danh sách lessons
├── assets/
│   ├── deck-stage.js               # <deck-stage> web component — nav + scaling
│   ├── animations.jsx              # Timeline primitives: Stage, Sprite, Easing, useTime
│   └── slide-engine.jsx            # SlideStage + DeckApp: bridge giữa deck-stage và scenes, step-advance
├── micro/lesson/1/
│   ├── index.html                  # The Firm & Market Structures — slide deck
│   └── scenes.jsx                  # Scenes cho lesson này
├── deploy/
│   ├── nginx.conf                  # Pretty URLs, cache headers, JSX revalidate
│   └── traefik-economics.yml       # Host routing + Let's Encrypt
├── docker-compose.yml              # nginx:alpine + external proxy network
├── .github/workflows/deploy.yml    # GH Actions → SSH VPS → git pull + docker compose up
└── design-dna.json                 # Design DNA — tái sử dụng cho lessons khác
```

## Deploy pipeline

Giống hệt Ielts. Push to `main` triggers GitHub Actions:

1. SSH to VPS (31.97.109.177) using deploy key (secret `VPS_SSH_KEY`)
2. `cd /srv/economics && git fetch + reset --hard origin/main`
3. Copy Traefik config → `/srv/traefik/data/dynamic/economics.yml` (idempotent)
4. `docker compose up -d` — nginx picks up volume-mounted files live
5. Smoke test: curl `/`, `/micro/lesson/1/` expect 200

## Điều hướng deck

- **Space / →** — chuyển beat trong slide (step-advance). Hết beat → sang slide kế.
- **← / PgUp** — lùi lại một beat hoặc slide.
- **Số 1-9, 0** — nhảy tới slide theo số.
- **Home / End** — slide đầu / cuối.
- **R** — reset về slide đầu.
- **Cmd+P** — xuất PDF (1 slide = 1 page 1920×1080).

Các slide title/outro `autoplay: true` → không cần bấm beat, tự chạy hết rồi Space sang slide kế.

## Thêm lesson mới

1. Copy một lesson hiện có làm template: `cp -r micro/lesson/1 macro/lesson/1`
2. Edit `scenes.jsx` — định nghĩa scenes của lesson mới, expose via `Object.assign(window, {...})`
3. Edit `index.html` — update `SLIDES` array với tên component + `duration` + `steps` hoặc `autoplay`
4. Reference shared assets bằng absolute path: `/assets/deck-stage.js`, `/assets/animations.jsx`, `/assets/slide-engine.jsx`
5. Update root `index.html` (landing) thêm link
6. Update `.github/workflows/deploy.yml` smoke test (optional)
7. `git push origin main` → auto deploy

Xem `design-dna.json` để hiểu tokens + design principles + motion system — sticking to DNA để lessons feel consistent.

## Infra links

- **VPS:** Hostinger 31.97.109.177 · `/srv/economics/` git-clone · shared `proxy` Docker network
- **Traefik:** SSL auto via Let's Encrypt, file provider `/srv/traefik/data/dynamic/`
- **DNS:** wildcard `*.huynhtheanh.com → VPS` (không cần CNAME riêng cho subdomain mới)

## Local dev

```bash
cd ~/Desktop/Code/Economics
python3 -m http.server 8000
open http://localhost:8000/micro/lesson/1/
```

Babel standalone biên dịch JSX ngay trong trình duyệt — không cần build step. Edit `scenes.jsx` rồi refresh là thấy ngay.
