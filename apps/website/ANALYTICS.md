# Website measurement

Only the published Cordantry GitHub Pages site uses Google Analytics. Static articles,
links and shell commands work without JavaScript, consent or tag availability.
The optional analytics choice is local to this browser. Declining or withdrawing
stops collection. Keep the workbench and user projects outside this integration.

## Acquisition

In Traffic acquisition, select the session channel group **Cordantry GEO** and
break it down by session source. Its first channel **AI Referrals** matches
medium `ai_referral` or GA4's default channel `AI Assistant`. The default group
remains unchanged. A known assistant source in `utm_source` or a recognized
referrer host supplies the normalized source. Explicit campaign tags take
precedence. Preserve ordinary Google search and unidentifiable direct visits.
Missing referrers, declined consent and blocked tags make these figures a lower bound.

## Measurement

Use a single manual `page_view` per loaded document and `view_install_guide`
on the installation page. Enhanced measurement is off. Compare sessions from
each source with each of the following key events, counted once per session
per event without monetary values.

| Event | When |
| --- | --- |
| `github_click` | Follow a link to the official repository or its documentation |
| `mah_download_click` | Follow a link to the MAH download page |
| `install_command_copy` | Copy from the install or start block, including a successful Copy button action |

Treat these actions as intent. They cannot establish a successful installation,
download or product activation. Never send clipboard text, project paths, full
referrer paths, arbitrary query strings or URL fragments. Keep advertising off.
Use the `cordantry_qa` source and `qa` medium for production smoke tests.
Exclude that source from acquisition comparisons.

## ProposalPilot case study

The homepage and installation guide link to the static article at
`case-studies/proposalpilot/`. Its screenshots and test materials are public
sample data. The poster is served locally. Loading the YouTube player requires
a separate visitor action and never enables analytics. A direct watch link
works without JavaScript. The article uses the existing page-view consent rules.
