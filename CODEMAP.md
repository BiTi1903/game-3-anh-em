# Bản đồ mã nguồn

Tìm module theo việc cần làm rồi mở trang của module đó. Tên tệp không ghi thư mục là nằm trong `public/`. Số sau dấu `~` là số dòng, chỉ ghi cho tệp dài: tìm tên hàm rồi đọc đúng đoạn.

| Muốn sửa | Mở |
| --- | --- |
| Giá, thưởng, thời gian, mốc mở | `git grep "numbers('\|table('" public`, rồi trang admin |
| Lưu bị từ chối, mất tiến độ, trộn bản lưu | account |
| Mục chơi mới, nút ở sảnh, cửa sổ | lobby |
| CSS đè nhau, icon, cỡ chữ | interface |
| Giật, nặng máy, tải chậm | performance |
| API, phòng, WebSocket, D1 | multiplayer, release |

- Trang module ghi từng tệp làm gì và xuất ra hàm nào.
- `npm run docs -- uses public/tệp.js`: tệp đó nạp gì, ai dùng và bài test gần nhất.
- `npm run docs -- outline public/tệp.js`: mọi hàm trong tệp kèm số dòng, để đọc đúng đoạn.
- Biết tên hàm mà chưa biết tệp: `git grep -n "function tênHàm"`.

<!-- bản đồ -->
### [Tài khoản, lưu và đồng bộ](docs/modules/account.md)
Phiên đăng nhập, tự lưu lên máy chủ, trộn khi hai máy cùng chơi và kiểm tra gian lận.
`functions/api/profile.js`, `account-settings.js`, `activity.js`, `clock.js`, `known-friends.js`, `one-tab.js`, `recovery.js`, `remember.js`, `save-merge.js`, `worker/access.js`, `worker/economy.js`, `worker/names.js`, `worker/profiles.js`, `worker/world.js`

### [Quản trị, Con số và nạp tiền](docs/modules/admin.md)
Trang admin, số chỉnh được, cấu hình công khai, sửa hồ sơ người chơi, tặng quà và gói nạp.
`admin/app.js` ~1200, `admin/brand.js`, `admin/index.html`, `admin/messages.js`, `admin/reports.js`, `admin/style.css` ~500, `look.js`, `numbers.js`, `site.js`, `topup-packs.js`, `topup-shop.js`, `topup.css`, `vietqr.js`, `scripts/admin-device.mjs`, `scripts/build-topup-art.mjs`, `scripts/pack-admin.mjs`, `worker/admin-shell.js`, `worker/admin.js`, `worker/mail.js`, `worker/numbers.js`, `worker/player-edit.js`, `worker/settings.js`, `worker/stats.js`, `worker/topup.js`

### [Nhân vật, cấp và nhiệm vụ](docs/modules/character.md)
Mẫu nhân vật 3D, tạo nhân vật, đăng nhập, EXP, nhiệm vụ và thứ tự mở tính năng.
`avatar-detail.js`, `avatar-stage.js` ~700, `battle-rewards.js`, `chef-clothes.js`, `chef-costumes.js`, `chef-eyes.js`, `chef-face.js`, `chef-hats.js`, `chef-head.js`, `chef-limbs.js`, `chef-look.js`, `chef-poses.js`, `chef-rig.js`, `chef.js`, `creator.js`, `experience.js`, `figure.js`, `growth.js`, `hands.js`, `journey.css`, `journey.js`, `locomotion.js`, `mission-panel.js`, `model-colors.js`, `model-pets.js`, `model-props.js`, `model-shapes.js`, `model-surfaces.js`, `models.js`, `player.js`, `profile.js` ~600, `rounded.js`, `sculpt-data.js`, `sculpt.js`, `shop-numbers.js`, `skin.js`, `scripts/blender_mesh.py`, `scripts/sculpt.py`

### [Chat, bạn bè và thoại](docs/modules/chat.md)
Chat sảnh, chat Tổ Ấm, chat phòng, sticker, danh sách bạn, lời mời và nói chuyện trong phòng.
`chat-panel.js`, `chat.js`, `game-chat.css` ~400, `game-chat.js`, `plaza.js` ~600, `room-invites.js`, `safety-reasons.js`, `safety.js`, `sticker-art.js`, `sticker-book.js`, `stickers.js`, `voice-processor.js`, `voice.js`, `worker/lobby-chat.js`, `worker/safety.js`, `worker/social.js` ~400, `worker/stickers.js`, `worker/voice.js`

### [Sảnh Danh Vọng](docs/modules/fame.md)
Bốn bảng độc lập của Đảo Mây, Đảo Pet, Đảo San Hô và Tổ Ấm. Mỗi sảnh 3D có ba bục vinh danh và danh sách Top 10.
`fame-fx.js`, `fame-rules.js`, `fame-scene.js`, `fame-sets.js`, `fame-themes.js`, `fame-tips.js`, `fame.css`, `fame.js`, `tiny-shapes.js`, `scripts/build-fame-art.mjs`, `worker/fame.js`

### [Đảo Mây (nông trại)](docs/modules/farm.md)
Vườn, Xưởng, Giao hàng, Tàu mây, nhiệm vụ vườn và ghé thăm bạn.
`door-needs.js`, `farm-actions.js`, `farm-art.js`, `farm-catalog.js`, `farm-clock.js`, `farm-controls.js`, `farm-garden.js`, `farm-goals.js`, `farm-guide.js`, `farm-numbers.js`, `farm-pages.js`, `farm-rules-day.js`, `farm-rules-garden.js`, `farm-rules-hatch.js`, `farm-rules-isles.js`, `farm-rules-pets.js`, `farm-rules-store.js`, `farm-save.js`, `farm-screen.js`, `farm-seeds.js`, `farm-shared.js`, `farm-sheets.js`, `farm-status.js`, `farm-step-garden.js`, `farm-step-isles.js`, `farm-step-pets.js`, `farm-step-shared.js`, `farm-step-store.js`, `farm-step.js`, `farm-taps.js`, `farm-visits.js`, `farm-workshop.js`, `farm.css` ~900, `farm.js`, `garden-guide.js`, `garden-plots.js`, `garden-view.js`, `legend.js`, `life-status.js`, `orchard.js`, `pet-farm.js`, `planters.js`, `play-guide.css`, `play-guide.js`, `versus.js`, `scripts/garden-atlas.mjs`, `scripts/measure-map.mjs`, `scripts/planters.py`

### [Thời trang](docs/modules/fashion.md)
Tủ đồ, gương thử, cửa hàng quần áo, bộ sưu tập và cách dựng từng bộ trên nhân vật.
`atelier.js`, `closet.js`, `collection.js`, `couture.js`, `doll.js` ~600, `fabric.js`, `fashion-scenes.js`, `festival.js` ~500, `finery.js` ~500, `fitting.css`, `gala.js`, `garment-colors.js`, `gem-cut.js`, `hall-looks.js`, `hall-stage.js`, `hall-view.js` ~300, `hall-worker.js`, `legends.js`, `moon-fashion.js`, `outfit-sets.js`, `purchase.js`, `refresh.css`, `runway.js`, `skyline.css`, `slot-rail.js`, `sparkle.js`, `swimwear.js` ~500, `tailoring.js`, `unlocks.js`, `voyage.js`, `wardrobe-thumbs.js`, `wardrobe.js`, `wedding.js`, `scripts/hall-stills.mjs`, `scripts/kit/halls_kit.py` ~700, `scripts/kit/halls.py` ~1200, `scripts/pack-fabrics.py`, `scripts/wardrobe-atlas.mjs`

### [Đảo San Hô (nuôi cá)](docs/modules/fish.md)
Bể cá 3D: mua, cho ăn, lai, tiến hóa, lặn, trang trí, ngọc và sổ cá.
`aquarium.js` ~500, `fish-book.js`, `fish-breed.js`, `fish-food.js`, `fish-frame.js`, `fish-guide.js`, `fish-hud.js`, `fish-pantry.js`, `fish-powers.js`, `fish-school.js`, `fish-shop.js`, `fish-status.js`, `fish-tank.js`, `fish-taps.js`, `fish-words.js`, `fish.js`, `lagoon.css` ~600, `reef-care.js`, `reef-data.js`, `reef-decor.js`, `reef-models.js` ~600, `reef-numbers.js`, `reef-prism.js` ~400, `reef-spells.js`, `reef-swim.js`, `reef-water.js`, `reef.js` ~600, `school-cache.js`, `sea-giants.js`, `tank-view.js`, `world.js`, `scripts/fish-atlas.mjs`, `scripts/reef.py`

### [Vườn Hộ Vệ](docs/modules/guard.md)
Game thủ vườn 80 màn: trồng cây chặn quái, trùm, thử thách ngày, Viễn chinh và vườn vô tận.
`admin/guard-bot.js`, `admin/guard-page.js`, `guard-art.js` ~800, `guard-data.js` ~400, `guard-door.js`, `guard-map.js`, `guard-pay.js`, `guard-pets.js`, `guard-progress.js`, `guard-react.js` ~300, `guard-rules.js` ~800, `guard-scene.js`, `guard.css` ~400, `guard.js` ~800, `scripts/measure-guard.mjs`

### [Giao diện chung](docs/modules/interface.md)
Màu, chữ, nút, icon, cửa sổ và thứ tự các tệp CSS.
`arrival.css`, `art.js`, `desktop.css`, `fanfare.css`, `fanfare.js`, `format.js`, `grade-name.js`, `island-theme.css`, `island.css`, `island3d.css` ~400, `islands.css` ~500, `layout.css` ~500, `mobile.css`, `panels.css` ~400, `polish.css` ~400, `privacy.html`, `resources.js`, `scene-ui.js`, `spell-shapes.js`, `storybook.css`, `studio.css`, `style.css`, `symbols.js`, `theme.css`, `touch.css` ~800, `scripts/titan_vietnamese.py`

### [Bếp](docs/modules/kitchen.md)
Quán bếp 3D: lấy nguyên liệu, làm món, phục vụ khách, xếp quán, bếp chung và đồ tay.
`cafe-net.js`, `dish-reward.js`, `food-art.js`, `hand-fashion.js`, `hand-room.js`, `kitchen-actions.js`, `kitchen-camera.js`, `kitchen-geometry.js`, `kitchen-hands.js`, `kitchen-link.js`, `kitchen-preview.js`, `kitchen.css`, `kitchen.js` ~500, `meal-model.js`, `pantry-art.js` ~600, `pantry.js`, `recipes.js`, `restaurant-furniture.js`, `restaurant.js` ~500, `worker/kitchen-live.js`, `worker/pantry.js`

### [Sảnh](docs/modules/lobby.md)
Điểm vào của game, màn sảnh, cửa sổ chung, Cài đặt, phim mở đầu và cài lên điện thoại.
`discoveries.css`, `discoveries.js`, `dismiss.js`, `doc.html`, `door-map.js`, `door-marks.js`, `film-asset.js`, `game-menu.js`, `index.html`, `island.js`, `isles.css`, `isles.js`, `lobby-actions.js`, `lobby-arms.js`, `lobby-front.js`, `lobby-games.js`, `lobby-hero.js`, `lobby-home.css` ~300, `lobby-invites.js`, `lobby-isles.js`, `lobby-match.js`, `lobby-maze.js`, `lobby-panels.js`, `lobby-pictures.js`, `lobby-progress.js`, `lobby-room.js`, `lobby-window.js`, `lobby.css`, `mailbox.css`, `mailbox.js`, `main.js`, `mobile.js`, `paper-rain.js`, `places.js`, `preferences.js`, `tour.js`, `welcome-film.js`, `welcome.css`, `scripts/kit/doors.py` ~900, `scripts/kit/lobby.py` ~400, `scripts/kit/studio.py`, `scripts/loading_island.py`, `scripts/lobby_isles.py` ~1200, `scripts/lobby_sky.py`, `scripts/lobby-stills.mjs`, `scripts/welcome-art.mjs`

### [Trò chơi nhỏ](docs/modules/minigames.md)
Đấu súng, Bom Hoa, Mê cung, Caro, Tiến lên, Bida và Tìm màu.
`arcade-art.js` ~300, `arcade.js`, `arena-config.js`, `bloom-items.js`, `bloom-rules.js`, `bloom-scenery.js`, `bloom.js` ~400, `card-table.js`, `caro.js`, `color-game.js`, `garden.js`, `maze-actions.js`, `maze-scenery.js`, `maze.css`, `maze.js` ~600, `play.js` ~600, `pool-physics.js`, `pool.js` ~300, `tables.css`, `tien-len.js`

### [Chơi nhiều người](docs/modules/multiplayer.md)
Phòng, đồng bộ trận đấu, bàn Caro, bài, bida, xếp hạng và máy chủ phía sau.
`functions/api/duel.js`, `functions/api/room.js`, `duels.css`, `duels.js` ~400, `kick.js`, `live.js`, `room-sync.js`, `turn-clock.js`, `worker/battle-payout.js`, `worker/boards.js`, `worker/card-room.js`, `worker/index.js` ~400, `worker/kick.js`, `worker/live.js`, `worker/pool-room.js`, `worker/ranked.js`, `worker/responses.js`, `worker/tables.js`

### [Tổ Ấm](docs/modules/nest.md)
Xây nhà, bày đồ, sơn, đơn khách, Kho báu, xe, thời tiết và thăm nhà bạn.
`beast-pack.js`, `jubilee.js`, `nest-acts.js`, `nest-angels.js`, `nest-aurora.js`, `nest-basins.js`, `nest-batch.js`, `nest-beasts.js`, `nest-beat.js`, `nest-beauty.js`, `nest-birds.js`, `nest-body.js`, `nest-build.js` ~800, `nest-camera.js` ~300, `nest-cars.js`, `nest-chores.js`, `nest-clouds.js`, `nest-companions.js`, `nest-company.js` ~300, `nest-cosmos.js`, `nest-cosy.js`, `nest-cuts.js`, `nest-dance.js`, `nest-data.js` ~700, `nest-dolphins.js`, `nest-draft.js`, `nest-dragon.js`, `nest-drawer.js`, `nest-drifters.js`, `nest-drums.js`, `nest-dusk.js`, `nest-emblem.js`, `nest-ensemble.js`, `nest-falls.js`, `nest-fest.js`, `nest-finds.js`, `nest-fit.js`, `nest-flesh.js`, `nest-flyway.js`, `nest-fronts.js`, `nest-galas.js`, `nest-gardens.js`, `nest-gaze.js`, `nest-grades.js`, `nest-grand.js`, `nest-guide-art.js`, `nest-guide.js`, `nest-hands.js` ~400, `nest-hearts.js`, `nest-held.js`, `nest-herd.js`, `nest-instruments.js`, `nest-jewels.js`, `nest-joins.js`, `nest-keep.js`, `nest-kit.js`, `nest-ladder.js`, `nest-lanes.js`, `nest-lessons.js`, `nest-lift.js`, `nest-lights.js`, `nest-linking.js`, `nest-links.js`, `nest-livery.js`, `nest-loading.js`, `nest-magic.js`, `nest-manor-skins.js`, `nest-manors.js`, `nest-marvels.js`, `nest-meadow.js`, `nest-meet.js`, `nest-models.js` ~500, `nest-modes.js`, `nest-motion.js`, `nest-moving.js`, `nest-music.js`, `nest-nebula.js`, `nest-neighbours.js`, `nest-new.js`, `nest-note.js`, `nest-open.js`, `nest-orbs.js`, `nest-orders.js`, `nest-outdoor.js` ~300, `nest-outing.js`, `nest-page.js`, `nest-paint.js`, `nest-palaces.js`, `nest-panorama.js`, `nest-party.js`, `nest-path-art.js`, `nest-paths.js`, `nest-pathway.js`, `nest-patterns.js` ~400, `nest-pay.js`, `nest-plan.js`, `nest-play.js` ~600, `nest-pools.js`, `nest-portals-grand.js` ~300, `nest-portals-kit.js`, `nest-portals-myth.js`, `nest-portals.js`, `nest-price.js`, `nest-props.js`, `nest-recital.js`, `nest-regal-rooms.js`, `nest-regal.js`, `nest-renewal.js`, `nest-review.js`, `nest-rift.js`, `nest-rim.js`, `nest-rise.js`, `nest-river.js`, `nest-rooms.js`, `nest-rows.js`, `nest-rules.js` ~500, `nest-scene.js` ~1300, `nest-scenery.js`, `nest-sculpt.js`, `nest-season.js`, `nest-seats.js`, `nest-shade.js`, `nest-share.js`, `nest-sheets.js`, `nest-shift.js`, `nest-ships.js`, `nest-signs.js`, `nest-skins.js`, `nest-sky.js` ~400, `nest-songs.js`, `nest-special.js`, `nest-spells.js`, `nest-stage.js`, `nest-stars.js`, `nest-starway.js`, `nest-street.js`, `nest-supers.js` ~400, `nest-taps.js`, `nest-terrace.js`, `nest-terraces.js`, `nest-tops.js`, `nest-touch.js`, `nest-tower-parts.js`, `nest-towers.js`, `nest-treasure.js`, `nest-treats.js`, `nest-trial.js`, `nest-use.js`, `nest-veil.js`, `nest-view.js` ~700, `nest-vip.js`, `nest-visits.js` ~300, `nest-walk.js`, `nest-warp.js`, `nest-ways.js`, `nest-weather.js`, `nest-whale.js`, `nest-whirl.js`, `nest-wonders.js` ~400, `nest-work.js`, `nest-yard.js`, `nest-yards.js`, `nest-zodiac.js`, `nest.css` ~900, `nest.js`, `scripts/build-nest-art.mjs`, `scripts/kit/bake.py`, `scripts/kit/beast.py` ~500, `scripts/kit/dragon.py`, `scripts/kit/herd.py` ~500, `scripts/kit/sea.py`, `scripts/kit/shapes.py` ~300, `scripts/nest_clouds.py`, `scripts/nest_sculpt.py`, `scripts/nest-nebula.mjs`, `scripts/nest-signs.mjs`, `scripts/nest-space.mjs`, `scripts/nest-worlds.mjs`, `scripts/pack-beasts.mjs`, `worker/nest-hearts.js`, `worker/nest-links.js`, `worker/nest-live.js` ~300
`beast-pack.js`, `jubilee.js`, `nest-acts.js`, `nest-angels.js`, `nest-aurora.js`, `nest-basins.js`, `nest-batch.js`, `nest-beasts.js`, `nest-beat.js`, `nest-beauty.js`, `nest-birds.js`, `nest-body.js`, `nest-build.js` ~800, `nest-camera.js` ~300, `nest-cars.js`, `nest-chores.js`, `nest-clouds.js`, `nest-companions.js`, `nest-company.js` ~300, `nest-cosmos.js`, `nest-cosy.js`, `nest-cuts.js`, `nest-dance.js`, `nest-data.js` ~600, `nest-dolphins.js`, `nest-draft.js`, `nest-dragon.js`, `nest-drawer.js`, `nest-drifters.js`, `nest-drums.js`, `nest-dusk.js`, `nest-emblem.js`, `nest-ensemble.js`, `nest-falls.js`, `nest-fest.js`, `nest-finds.js`, `nest-fit.js`, `nest-flesh.js`, `nest-flyway.js`, `nest-fronts.js`, `nest-galas.js`, `nest-gardens.js`, `nest-gaze.js`, `nest-grades.js`, `nest-grand.js`, `nest-guide-art.js`, `nest-guide.js`, `nest-hands.js` ~400, `nest-hearts.js`, `nest-held.js`, `nest-herd.js`, `nest-instruments.js`, `nest-jewels.js`, `nest-joins.js`, `nest-keep.js`, `nest-kit.js`, `nest-ladder.js`, `nest-lanes.js`, `nest-lessons.js`, `nest-lift.js`, `nest-lights.js`, `nest-linking.js`, `nest-links.js`, `nest-livery.js`, `nest-loading.js`, `nest-magic.js`, `nest-manor-skins.js`, `nest-manors.js`, `nest-marvels.js`, `nest-meadow.js`, `nest-meet.js`, `nest-models.js` ~500, `nest-modes.js`, `nest-motion.js`, `nest-moving.js`, `nest-music.js`, `nest-nebula.js`, `nest-neighbours.js`, `nest-new.js`, `nest-note.js`, `nest-open.js`, `nest-orbs.js`, `nest-orders.js`, `nest-outdoor.js` ~300, `nest-outing.js`, `nest-page.js`, `nest-paint.js`, `nest-palaces.js`, `nest-panorama.js`, `nest-party.js`, `nest-path-art.js`, `nest-paths.js`, `nest-pathway.js`, `nest-patterns.js` ~400, `nest-pay.js`, `nest-plan.js`, `nest-play.js` ~600, `nest-pools.js`, `nest-portals-grand.js` ~300, `nest-portals-kit.js`, `nest-portals-myth.js`, `nest-portals.js`, `nest-price.js`, `nest-props.js`, `nest-recital.js`, `nest-regal-rooms.js`, `nest-regal.js`, `nest-renewal.js`, `nest-review.js`, `nest-rift.js`, `nest-rim.js`, `nest-rise.js`, `nest-river.js`, `nest-rooms.js`, `nest-rows.js`, `nest-rules.js` ~500, `nest-scene.js` ~1300, `nest-scenery.js`, `nest-sculpt.js`, `nest-season.js`, `nest-seats.js`, `nest-shade.js`, `nest-share.js`, `nest-sheets.js`, `nest-shift.js`, `nest-signs.js`, `nest-skins.js`, `nest-sky.js` ~400, `nest-songs.js`, `nest-special.js`, `nest-spells.js`, `nest-stage.js`, `nest-stars.js`, `nest-starway.js`, `nest-street.js`, `nest-supers.js` ~400, `nest-taps.js`, `nest-terrace.js`, `nest-terraces.js`, `nest-tops.js`, `nest-touch.js`, `nest-tower-parts.js`, `nest-towers.js`, `nest-treasure.js`, `nest-treats.js`, `nest-trial.js`, `nest-use.js`, `nest-veil.js`, `nest-view.js` ~700, `nest-vip.js`, `nest-visits.js` ~300, `nest-walk.js`, `nest-warm.js`, `nest-warp.js`, `nest-ways.js`, `nest-weather.js`, `nest-whale.js`, `nest-whirl.js`, `nest-wonders.js` ~400, `nest-work.js`, `nest-yard.js`, `nest-yards.js`, `nest-zodiac.js`, `nest.css` ~900, `nest.js`, `scripts/build-nest-art.mjs`, `scripts/kit/bake.py`, `scripts/kit/beast.py` ~500, `scripts/kit/dragon.py`, `scripts/kit/herd.py` ~500, `scripts/kit/sea.py`, `scripts/kit/shapes.py` ~300, `scripts/nest_clouds.py`, `scripts/nest_sculpt.py`, `scripts/nest-nebula.mjs`, `scripts/nest-signs.mjs`, `scripts/nest-space.mjs`, `scripts/nest-worlds.mjs`, `scripts/pack-beasts.mjs`, `worker/nest-hearts.js`, `worker/nest-links.js`, `worker/nest-live.js`

### [Hiệu suất và tài nguyên](docs/modules/performance.md)
Vẽ 3D trên máy yếu, giữ nhịp khung hình, dựng cảnh không đứng hình, tải và giữ tài nguyên.
`after-paint.js`, `asset-list.js`, `asset-panel.js`, `asset-release.js`, `asset-store.js`, `assets.css`, `calm.js`, `frame-budget.js`, `frame-meter.js`, `mesh-batch.js`, `mesh-lod.js`, `model-pack.js`, `model-store.js`, `picture.js`, `preview-queue.js`, `preview-worker.js`, `render-idle.js`, `render.js` ~500, `scene-surface.js`, `steps.js`, `sw.js`, `unity-page.js`, `unity-view.js` ~300, `unity.css`, `scripts/pack-assets.mjs`, `scripts/pack-models.mjs`

### [Đảo Pet](docs/modules/pet.md)
42 loài Pet trên bốn đảo 3D: ấp trứng, chăm sóc, ca làm, thám hiểm, xây đảo và mọi mẫu Pet.
`clay-looks.js`, `clay.js`, `cloud-map.js`, `companion.js`, `dragon.js`, `farm-build.js`, `farm-isles.js` ~300, `farm-nursery.js`, `farm-pet.js`, `guardians.js`, `hatch-egg.js`, `home-goal.js`, `island-companion.js`, `island-dragon.js`, `island-fx.js`, `island-games.js`, `island-grand.js`, `island-ground.js`, `island-map.css`, `island-paint.js`, `island-pets.js`, `island-picture.js`, `island-ranks.js`, `island-realm.js`, `island-residents.js`, `island-rigs.js`, `island-touch.js`, `island-travel.js`, `meal-plan.js`, `mystery-egg.js`, `mystery-panel.js`, `mystery.css`, `outing-scene.js`, `park.js`, `pet-aura.js`, `pet-care.js`, `pet-evolution.js`, `pet-gallery.js`, `pet-glossary.js`, `pet-habitat.js`, `pet-islands.js` ~500, `pet-look.js`, `pet-motion.js`, `pet-names.js`, `pet-prism.js` ~500, `pet-rest.js`, `pet-titans.js` ~400, `pet-traits.js`, `pet-trials.js`, `pets.js` ~500, `resident-rail.js`, `terrain-preview.js`, `terrain-view.js`, `scripts/archipelago.py`, `scripts/island-atlas.mjs`, `scripts/portrait-atlas.mjs`, `scripts/sky_studio.py`

### [Chụp ảnh](docs/modules/photo.md)
Chụp một mình trong Thời trang và phòng ảnh nhóm.
`booth-art.js`, `booth.css`, `booth.js`, `photo-export.js`, `photo-hold.js`, `photo.js`, `picture-choices.js`

### [Build, máy chủ cục bộ và phát hành](docs/modules/release.md)
Lệnh chạy, bản build, cơ sở dữ liệu, GitHub Actions, script vẽ ảnh và bản đồ mã nguồn.
`drizzle/0000_rooms.sql`, `drizzle/0001_profiles.sql`, `drizzle/0002_game_codes.sql`, `drizzle/0003_maze.sql`, `drizzle/0004_password.sql`, `drizzle/0005_ranked.sql`, `drizzle/0006_resilience.sql`, `drizzle/0007_scores.sql`, `drizzle/0008_administration.sql`, `drizzle/0009_topup.sql`, `drizzle/0010_lobby_chat.sql`, `drizzle/0011_game_mail.sql`, `drizzle/0012_fame.sql`, `drizzle/0013_nest_chat.sql`, `drizzle/0014_nest_hearts.sql`, `drizzle/0015_nest_links.sql`, `drizzle/0016_player_safety.sql`, `scripts/atlas-page.mjs`, `scripts/build-github.mjs`, `scripts/build.mjs`, `scripts/codemap.mjs`, `scripts/deploy-cloudflare.mjs`, `scripts/dev.mjs`, `scripts/local-pages.mjs`, `scripts/local-server.mjs`, `scripts/pack-pages.mjs`, `scripts/test-core.mjs`, `scripts/validate-artifact.mjs`, `server.mjs`, `worker/bootstrap.js`, `worker/cloudflare.js`

### [Âm thanh](docs/modules/sound.md)
Tiếng nút, tương tác, giọng Pet, tiếng nền và nhạc.
`score.js`, `sound-bank.js`, `sound-chance.js`, `sound-cues.js`, `sound-keys-list.js`, `sound-keys.js`, `sound-list.js`, `sound-scene.js`, `sound.js`, `scripts/sound/air.py`, `scripts/sound/cars.py`, `scripts/sound/fetch.py`, `scripts/sound/fx.py`, `scripts/sound/guard.py`, `scripts/sound/horns.py`, `scripts/sound/keys.py`, `scripts/sound/more.py`, `scripts/sound/pack.py`, `scripts/sound/pets.py`, `scripts/sound/sfx.py`, `scripts/sound/song.py`, `scripts/sound/tune.py`, `scripts/sound/wild.py`
<!-- hết bản đồ -->
