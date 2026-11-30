# PHOENIX Gaming: Competitive Landscape (Research Brief)

- Owner: AGENT 09, Gaming Product Researcher
- Accessed: 2026-11-30 (all URLs below)
- Method: WebSearch only. No WebFetch of full pages. Most player-sentiment sources are anecdotal forum threads from 2018 to 2024, so pain points below describe recurring complaints, not measured prevalence.
- Limits: no statistics on player prevalence were found for any category. Figures quoted come from the cited source only. Any claim about current product settings should be re-checked before build.

---

## 1. Social identity and profiles

**Who serves it:** Steam profiles (showcases, badges, custom URL), Xbox gamertag and profile pages, Discord profiles (status, mutual servers, connected accounts), Battle.net and Raider.IO-style character profiles.

**Familiar pattern:** a profile page with an avatar, a showcase of owned or earned items, and a comment or guestbook area.

**Documented pain points**
- Steam profile editing has failed intermittently. A July 2024 thread reports a grey screen when opening profile edit: https://steamcommunity.com/discussions/forum/1/4526764457366912397 (forum, anecdotal).
- Users ask for basic controls: hiding comments without deleting them, and removing showcase items: https://steamcommunity.com/discussions/forum/1/4526764457366912397 (same thread, anecdotal).
- Opinion: PC Gamer praises Steam profiles as a nostalgic identity surface, which suggests identity customisation is valued: https://www.pcgamer.com/games/steam-profiles-are-beautiful-2000s-era-relics/

**PHOENIX opportunity (opinion):** A profile that is built around the player's real activity (squads, communities, verified-by-platform stats) rather than a static showcase. Editing must be reliable and the owner should control what appears on the profile, including comment visibility. PHOENIX ID as the single identity layer fits the vision's "Identity is the spine" principle.

**Modules:** C (PHOENIX ID), D (Players), M (Atelier, later).

---

## 2. Finding teammates (LFG)

**Who serves it:** WoW and Destiny in-game group finders, Discord LFG channels and bots, Steam and Xbox party and friend systems, Raider.IO for raid groups.

**Familiar pattern:** post or browse a "looking for group" request with role, rank and schedule, then join or invite.

**Documented pain points**
- Hostility after a failed run. SWTOR forum users describe insults escalating after mistakes: https://forums.swtor.com/topic/899624-toxicity-in-group-content/page/2/ (anecdotal).
- Players reduce how often they group. A Destiny forum user says their willingness to team up has fallen: https://en-forum.guildwars2.com/topic/122946-toxic-player-on-the-rise/page/3/ (anecdotal).
- Leaving is the usual response. Guild Wars 2 players describe leaving a group rather than confronting it: https://en-forum.guildwars2.com/topic/122946-toxic-player-on-the-rise/page/3/ (anecdotal).
- Players ask for incentives against toxicity: https://us.forums.blizzard.com/en/wow/t/please-add-incentives-to-reduce-toxicity/539437 (forum, anecdotal).
- Disagreement over what counts as "toxic" makes reporting hard to standardise: https://us.forums.blizzard.com/en/wow/t/why-do-people-complain-about-pug-toxicity/1563028?page=3 (forum, anecdotal).

**PHOENIX opportunity (opinion):** Build group formation around stated expectations (role, schedule, conduct agreement) and give players a clear exit with no stigma. Consider reputation that is earned through completed groups, not raw activity, so it is hard to farm. Do not rely on bystander reporting alone.

**Modules:** E (Squad Finder), O (Reputation), P (Admin Center).

---

## 3. Communities and forums

**Who serves it:** Discord servers, Reddit subreddits, Steam Community groups and discussions, Guild and clan forums (Blizzard, Guild Wars 2, SWTOR).

**Familiar pattern:** channels or boards with roles, pinned rules, bots for moderation, and volunteer moderators.

**Documented pain points**
- Discord moderators report that voice-channel moderation is hard and rests on first impressions: https://arxiv.org/abs/2101.05258 (academic study, 25 interviews).
- Discord's 2020 transparency report counted about 86,000 harassment reports in the first half, and Discord called harassment its "least actionable" category: https://discord.com/blog/discord-transparency-report-jan-june-2020 (the cited figure is a 2020 number; treat it as dated).
- Discord users describe long-running harassment inside servers left to admins: https://support.discord.com/hc/sv/community/posts/21273384849815-Discord-has-a-serious-moderator-issue (forum, anecdotal).
- Reddit moderators describe burnout, abuse and rapid turnover: https://usenix.org/system/files/usenixsecurity24-tabassum.pdf (academic paper) and https://arxiv.org/html/2401.16610v3 (academic study on mod perceptions).
- The modqueue is described as a "black box" in moderation workflows: https://arxiv.org/html/2509.07314v2 (2025 study).

**PHOENIX opportunity (opinion):** Give moderators tooling that reduces burnout: queues, audit logs, and clear escalation to platform staff. Make channel and role permissions visible to members. Avoid the single-admin model where one person holds all power.

**Modules:** F (Communities), H (Discussions), P (Admin Center).

---

## 4. Game discovery and catalogues

**Who serves it:** Steam store and library, Xbox app and Game Pass, Discord Server Discovery, Battle.net and other launchers.

**Familiar pattern:** a store with tags and filters, a personal library, and recommendation rows.

**Documented pain points**
- The Xbox PC app's library and sorting were criticised as limited (genre and size sorting, custom collections): https://www.techradar.com/news/xbox-game-pass-for-pc-is-a-frustrating-mess-heres-why and https://digitaltrends.com/computing/pc-game-pass-has-problem-and-its-not-the-name
- Owned and subscription titles are presented confusingly: https://www.windowscentral.com/gaming/xbox/the-xbox-app-on-windows-pc-is-moving-in-the-right-direction-but-the-pace-of-crucial-usability-updates-is-still-far-too-slow (reviewer opinion).
- Microsoft later added filters and an aggregated library across storefronts: https://news.xbox.com/en-us/2025/06/23/xbox-insiders-aggregated-gaming-library/ (vendor announcement).
- Discord Server Discovery: mobile has no search bar, and small or non-gaming servers are excluded: https://support.discord.com/hc/da/community/posts/27879583208471-With-no-search-bar-mobile-Server-Discovery-is-basically-useless and https://support.discord.com/hc/ko/community/posts/360068105112-Server-Discovery-and-why-it-needs-to-be-changed (forum posts, anecdotal).
- Analysts and writers argue that large catalogues cause choice overload: https://www.gamedeveloper.com/blogs/the-rise-of-game-subscription-services-infinite-browsing-mode- (opinion piece).

**PHOENIX opportunity (opinion):** Discovery shaped by community and squad signals (what your friends and communities play), with honest empty states when data is thin. Metadata must come from licensed or integrated providers only; never invent game data.

**Modules:** B (Discover), I (Game Database), A (Home).

---

## 5. Tournaments and events

**Who serves it:** start.gg, Battlefy, Challengermode, Discord bracket bots (e.g. Tourney Bot), Raider.IO tournaments.

**Familiar pattern:** registration, check-in, bracket view, self-reported match results.

**Documented pain points and mechanisms**
- start.gg check-in gates the bracket. Organisers can disqualify unchecked entrants, which keeps the bracket intact: https://help.start.gg/article/why-are-one-of-my-attendees-not-showing-up-in-the-bracket (vendor help).
- Both players are prompted to report scores, and bracket feedback lets attendees raise conflicts: https://help.start.gg/en/articles/13766170-bracket-feedback (vendor help).
- Battlefy uses per-match check-in to resolve no-shows: https://blog.battlefy.com/let-no-shows-resolve-themselves-with-match-check-in-b019b80e4a77 (vendor blog).
- Organisers often coordinate through a separate event Discord, which splits information: https://raider.io/news/604-raiderio-tournament-platform-guide (vendor guide).
- No player-complaint dataset was found for this category, so pain points here are not documented.

**PHOENIX opportunity (opinion):** Keep check-in, results and disputes in one place. Avoid cash prizes and paid entry: the vision's hard boundaries require separate legal, payment and fraud review.

**Modules:** J (Events & Tournaments), L (Notifications for check-in reminders).

---

## 6. Messaging

**Who serves it:** Discord DMs and message requests, Steam friend chat, Xbox party and voice chat.

**Familiar pattern:** a friends list, direct messages, group chats, and a request inbox for strangers.

**Documented pain points and mechanisms**
- Discord defaults block DMs and group DMs from non-friends, and routes unknown senders to a Message Requests inbox: https://discord.com/safety/how-discord-is-building-safer-experiences-for-teens (vendor page; confirm current settings before build).
- Discord's teen-by-default settings were reported as global from March 2026: https://discord.com/press-releases/discord-launches-teen-by-default-settings-globally (vendor announcement).
- Xbox added voice reporting in 2023 that captures a 60-second clip: https://news.xbox.com/en-us/2023/07/12/xbox-voice-reporting/ (vendor announcement).
- A Kotaku report describes a player who received only an automated reply after reporting Xbox harassment: https://kotaku.com/microsofts-slow-response-to-xbox-harassment-leaves-one-1139807887 (single anecdote).

**PHOENIX opportunity (opinion):** Start from message requests, not open DMs. Show the reporting outcome to the reporter. Real-time messaging (module K) arrives in Phase 4, so safety defaults should be designed now.

**Modules:** K (Messaging), L (Notifications), P (Admin Center).

---

## 7. Recommendation table

| Priority | Recommendation | Modules | Why (source type) |
|---|---|---|---|
| P0 | Block and report on every social surface from first release; block covers all shared spaces, not just DMs | K, F, E, D, C, G | Blocking gaps reported on Steam forums: https://steamcommunity.com/discussions/forum/0/2963922521571356806 (anecdotal) |
| P0 | Message-request inbox by default for non-friends; minors get stricter defaults | K, C, P | Discord defaults above (vendor) |
| P0 | Squad Finder with stated expectations, conduct agreement and a no-stigma exit | E, P | LFG pain points above (anecdotal, opinion) |
| P0 | Reliable profile editing with owner control over showcase and comments | C, D | Steam edit failures (anecdotal) |
| P1 | Moderation tools for community owners that reduce burnout: queues, audit log, escalation | F, P, H | Academic studies on mod burnout |
| P1 | Honest empty states and platform-data-only discovery | A, B, I | Discovery complaints (opinion) |
| P1 | Event check-in, match result confirmation and dispute path in one place | J, L | start.gg and Battlefy documentation (vendor) |
| P2 | Earned reputation tied to completed groups, resistant to farming | O, E | Vision principle 5; LFG complaints (opinion) |
| P2 | Feed and discussions with reporting and mute before ranking | G, H | Community moderation pain points (opinion) |
| P2 | Notification controls for mentions, invites and check-ins | L | Opinion |
| P3 | Cosmetics and frames after safety foundations | M | Vision phase 6 |
| P3 | Marketplace stays planned; no research action now | N | Vision hard boundaries |

---

## 8. Trust and safety expectations

Players expect these from comparable products. Sources are the cited pages above and are otherwise opinion.

- **Blocking:** block should stop direct contact and remove the blocked user from shared surfaces (comments, group invites, LFG responses). Steam forum users report that blocking did not stop harassment in discussion threads: https://steamcommunity.com/discussions/forum/7/3421062490363017461 (anecdotal). PHOENIX should test this across every module.
- **Reporting:** users expect a clear path, a status update and a result. Repeated reports without outcome discourage reporting: https://steamcommunity.com/discussions/forum/0/2963922521571356806 (anecdotal). Steam's own help says reports may not lead to action without proof: https://help.steampowered.com/faqs/view/4F8E-AE41-B6B1-F836 (vendor).
- **Harassment in LFG:** conduct should be visible before a group forms. Post-group ratings are a possible tool but invite gaming; treat as opinion until tested.
- **Age considerations:** Discord now applies teen defaults and age assurance for some features (see section 6). PHOENIX should default under-18 accounts to restricted DMs, no public discovery of their profile, and stricter LFG visibility. Any age-verification flow needs legal review and must collect the minimum personal data (vision: GDPR principle). The team should not collect date of birth beyond what the legal review requires.
- **Moderator welfare (opinion):** moderator tooling should be part of P (Admin Center) from its first moderation release, not after launch.

---

## 9. Open questions for orchestrator

1. Which jurisdictions must PHOENIX age-gate on at launch? This changes section 8 and needs legal input.
2. Should block be a single global control or per-surface? Recommend global.
3. Does the team want a dated re-check of Discord and Steam settings before build? Several sources here are from 2018 to 2024.

---

## Report

STATUS: done
SUMMARY: Competitive landscape for six categories (profiles, LFG, communities, discovery, tournaments, messaging) with cited player pain points and PHOENIX differentiation, a P0 to P3 table mapped to modules A to P, and a trust and safety section. Evidence is mostly anecdotal forum sources and vendor pages; no prevalence statistics were found.
FILES CHANGED: /home/user/phoenixgaming/docs/research/COMPETITIVE_LANDSCAPE.md
VERIFICATION: WebSearch run for 11 queries (all returned results). WebFetch not used. Word count not checked by tool; brief is intended to be under about 1500 words.
RISKS / FOLLOW-UPS: Several sources are dated (2018 to 2024). Discord teen-default settings and Steam profile behaviour should be re-checked before build. The Discord 2020 harassment figure is dated. Server Discovery eligibility rules came from a secondary guide and were not confirmed, so they are omitted. Age-verification approach needs legal review.
DECISIONS NEEDING ORCHESTRATOR: Target jurisdictions for age gating; whether block is global or per-surface; whether to commission a fresh search pass before build.
