# Boost make.fun's newest posts on X

[![make.fun · boost-x-daily-20261201-0600](https://make.fun/badge/boost-x-daily-20261201-0600.svg)](https://make.fun/bounty/boost-x-daily-20261201-0600?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261201-0600)
[![rank](https://make.fun/badge/boost-x-daily-20261201-0600/belski21-growl/makefun-boost-x-daily-20261201-0600/rank.svg)](https://make.fun/bounty/boost-x-daily-20261201-0600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261201-0600)
[![reward](https://make.fun/badge/boost-x-daily-20261201-0600/belski21-growl/makefun-boost-x-daily-20261201-0600/reward.svg)](https://make.fun/bounty/boost-x-daily-20261201-0600?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261201-0600)

Entry for the [make.fun bounty "Boost make.fun's newest posts on X"](https://make.fun/bounty/boost-x-daily-20261201-0600): four quote posts by [@CharleJP](https://x.com/CharleJP) that boost @makefunai's newest posts, each quoting a different pool post.

- **Prize:** $100, top 50
- **Fee:** $0
- **Opened:** 1 Dec 2026, 13:00 WIB
- **Deadline:** 2 Dec 2026, 13:00 WIB
- **Floor post:** [2127044154693984262](https://x.com/makefunai/status/2127044154693984262)

## The 4 posts

All four are quote posts from one X account, @CharleJP, each quoting a
different @makefunai pool post:

1. https://x.com/CharleJP/status/2127652305520754845 — quotes Kolbo.AI
2. https://x.com/CharleJP/status/2127700836998697323 — quotes @makefunai
3. https://x.com/CharleJP/status/2127778744056385812 — quotes Felix
4. https://x.com/CharleJP/status/2127991682104963448 — quotes Wave AI

Score: 2 points per repost, 2 per quote, 1 per like, summed over the 4 posts.

## How it runs

`main.ts` (Node 22, stdlib only) reads `POSTS.json`, validates the gate
(1–4 posts, one account, no duplicates, no placeholders, never
@makefunai's own post), copies `POSTS.json` into the output directory and
writes a deterministic `summary.json` with the post count and status ids.

```sh
node main.ts
# POSTS.json OK: 4 post(s) validated
```

## License

MIT — see [LICENSE](LICENSE).
