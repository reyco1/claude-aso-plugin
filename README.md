<p align="center"><img src="media/banner.svg" width="100%" alt="160 characters to get your app found. A made-up app listing uses 61 of 160 characters, with repeated and wasted words in red. The letters flip, and the new listing uses 159 of 160 with 21 different words instead of 8."></p>

<h3 align="center">Apple gives your app 160 searchable characters.<br>How many are you wasting?</h3>

<p align="center">This plugin turns Claude into your App Store agent. It finds the words people search for, fits them into your listing, and changes nothing until you say yes.</p>

<p align="center"><b>30</b> for the name &nbsp;+&nbsp; <b>30</b> for the subtitle &nbsp;+&nbsp; <b>100</b> for the hidden keywords</p>

## Try it now

In [Claude Code](https://claude.com/claude-code):

```
/plugin marketplace add reyco1/claude-aso-plugin
/plugin install aso@reyco1
```

Then tell Claude about your app:

```
/aso:draft a plant watering app called Thirstle
```

You get two or three listings, already checked against Apple's limits. **No Apple account needed for this part.** You need Node 18 or newer.

## What the red letters mean

The picture at the top is a made-up app, scored by the real checker. Here is what it said about the first version:

```
✗ Keyword field has spaces around commas. Use 'a,b,c'.
✗ Duplicate words in keyword field: plant.
✗ Keyword field repeats words already in name/subtitle: plant, app.
✗ Primary keyword "plant care" is not in the app name.
```

| | Before | After |
|---|---|---|
| **Name** | Thirstle | Plant Care Reminder - Thirstle |
| **Subtitle** | The best plant app | Watering Schedule & Identifier |
| **Characters used** | 61 of 160 | **159 of 160** |
| **Different words** | 8 | **21** |

## Ask for what you need

| Type this | And it will |
|---|---|
| `/aso:audit` | Read your live listing and name the three fixes that matter most |
| `/aso:keywords` | Find and score words people type, and say where each one goes |
| `/aso:draft` | Write new names, subtitles and keywords that fit the limits |
| `/aso:apply` | Show you the exact change, wait for your yes, then update App Store Connect |
| `/aso:reviews` | Draft replies to reviews and count what people keep asking for |
| `/aso:report` | Line up your search positions with the changes you made |

You can also just ask: *"why isn't my app showing up in search?"*

## It asks first

<p align="center"><img src="media/asks-first.svg" width="100%" alt="The agent shows the old and new name, subtitle and keywords, says nothing has changed yet, and waits for a yes."></p>

- **You see the exact change before it happens.** The agent is told to get your yes for each one, and the server turns down any change that isn't marked as confirmed.
- **It can't submit your app for review.** There is no button for that in here. You press it.
- **There is a full lock.** Set `ASO_READ_ONLY=true` and the server refuses every change to your listing.
- **Everything is written down.** Each change goes into a log on your computer, so later you can see what worked.
- **Your keys stay with you.** They live in your own settings file, never in this repo or the chat.

## Connect your app

You only need this to read or update a real listing.

1. In App Store Connect, open **Users and Access > Integrations > App Store Connect API** and create a key with the **App Manager** role. Download the `.p8` file. Apple only lets you download it once.
2. Put these in a `.env` file in the folder where you run Claude:

```bash
ASC_KEY_ID=XXXXXXXXXX
ASC_ISSUER_ID=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
ASC_PRIVATE_KEY_PATH=/Users/you/keys/AuthKey_XXXXXXXXXX.p8
ASO_READ_ONLY=true
```

3. Run `/aso:audit` and pick your app. When you want it to make changes, remove the `ASO_READ_ONLY` line and restart Claude Code.

## Bring better keyword data

Apple doesn't share how often a word is searched. The plugin gives you rough search positions for free, and gets sharper if you add a tool you already use.

| Source | Setup |
|---|---|
| iTunes Search | Nothing to do. Free, and the positions are approximate |
| Astro, Apple Search Ads, Sensor Tower, any spreadsheet | Export a CSV into `.aso/data/` |
| AppTweak | `APPTWEAK_API_KEY=...` |
| Appfigures | Add its own MCP server next to this one |

<details>
<summary>Appfigures snippet, CSV columns and choosing sources</summary>

```json
{ "mcpServers": { "appfigures": { "command": "npx", "args": ["-y", "@appfigures/cli", "mcp"], "env": { "APPFIGURES_API_KEY": "${APPFIGURES_API_KEY}" } } } }
```

CSV headers are matched loosely: `keyword`, `country`, `popularity` or `volume`, `difficulty`, `rank` or `position`, `date`.

Limit which sources run with `ASO_PROVIDERS=apptweak,csv,itunes`. More in [data-providers.md](skills/aso/references/data-providers.md).

</details>

## What it can't do

- **It can't promise a position.** Downloads, ratings, how long people keep your app and plain time all count too.
- **It isn't fast.** Give each change two to four weeks before you judge it.
- **It only does the App Store.** Google Play is on the list below.

## For developers

<details>
<summary>Check a listing without Claude</summary>

```bash
git clone https://github.com/reyco1/claude-aso-plugin && cd claude-aso-plugin
node skills/aso/scripts/validate-cli.mjs '{"name":"Thirstle","subtitle":"The best plant app","keywords":"plant, plants, plant care, free app","primaryKeyword":"plant care"}'
```

It exits with an error code when the listing has errors, so you can use it in a build.

</details>

<details>
<summary>All 17 tools</summary>

| Tool | What it does |
|---|---|
| `aso_status` | Shows what's configured |
| `aso_validate_metadata` | Lengths, duplicates, plurals, wasted characters, competitor names, main keyword placement |
| `aso_keyword_metrics`, `aso_keyword_ranks` | Data from your sources. Positions are saved each time |
| `aso_history`, `aso_log_note` | The change log and position history |
| `asc_list_apps`, `asc_get_listing` | Reads your apps, listing and what can be edited right now |
| `asc_list_reviews`, `asc_list_screenshots` | Reads reviews and screenshots |
| `asc_get` | Reads any other App Store Connect page. It can't write |
| `asc_update_name_subtitle`, `asc_update_version_text` | Changes the listing. Needs your yes |
| `asc_add_locale`, `asc_create_version` | Adds a language or a new version. Needs your yes |
| `asc_respond_review`, `asc_upload_screenshot` | Posts a reply or uploads a screenshot. Needs your yes |

</details>

<details>
<summary>What's in the folder, and how to build it</summary>

```
commands/       the six /aso commands
skills/aso/     the playbook, Apple's rules and the checker
server/         the App Store Connect and keyword server, already built in server/dist
```

```bash
cd server
npm install
npm run build   # commit what it writes to server/dist
npm test
```

</details>

**Next up:** screenshot tests from the API, App Store analytics, captioned screenshots from the simulator, custom product pages, Google Play, more keyword sources.

Pull requests are welcome. Adding a keyword source is a good first one, and [CONTRIBUTING.md](CONTRIBUTING.md) shows how. If the checker gets your app's name wrong, open an issue with the name.

## Credits

The playbook draws on Sebastian Röhl's walkthrough on Starter Story Build, [My App Makes $50K/Month: This Is My ASO Playbook](https://www.youtube.com/watch?v=I2GG0lyb_RI). Not affiliated with Apple, AppTweak, Appfigures or Starter Story. Licenses for bundled code are in [THIRD_PARTY_LICENSES.txt](server/dist/THIRD_PARTY_LICENSES.txt).

MIT
