[![make.fun · news-image-20261128](https://make.fun/badge/news-image-20261128.svg)](https://make.fun/bounty/news-image-20261128?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261128)
[![rank](https://make.fun/badge/news-image-20261128/gemblongjos3-cmyk/news-image-20261128/rank.svg)](https://make.fun/bounty/news-image-20261128/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261128)
[![reward](https://make.fun/badge/news-image-20261128/gemblongjos3-cmyk/news-image-20261128/reward.svg)](https://make.fun/bounty/news-image-20261128?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261128)
# 28 November 2026 in one image

This is my entry for the make.fun bounty at https://make.fun/bounty/news-image-20261128: sum up 28 November's world news in a single image.

The image is a dense broadsheet front page — masthead THE DAILY LEDGER, dated Saturday 28 November 2026 — led by the overnight interception of a Houthi missile aimed at Riyadh, with a photo of the interception lighting up the night sky over the Saudi capital. Below the lead, a six-column grid packs in about thirty briefs from the day: a school airstrike in Myanmar that killed 30, a school blast in Afghanistan that killed 10 and wounded 110, EU budget talks collapsing with 24 of 27 states backing a 45 billion euro loan for Ukraine, Macy's 100th parade marching at last, and a Thanksgiving storm that left 850,000 homes without power.

## Run it

`main.ts` (Node standard library only, no build step, no network) checks that `entry.png` is a well-formed 1024x1024 JPEG and copies it unchanged into the output directory:

```sh
MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
```

On success it prints the frame size, byte count and SHA-256 of the image and exits 0; on any validation failure it prints an error to stderr and exits 1.
