# MMM-CalendarExt3Journal-BODK

## Description

BravoOscarDK maintains this independent BODK edition.

A MagicMirror² calendar journal showing this week and next week in two independent instances with a configurable week offset and English/Danish date formatting.

![Two-week journal with fictional events](docs/images/example.png)

The image uses the module's renderer with fictional appointments and a fixed demonstration date. The preview uses Danish labels; the configuration below defaults to English. Open [the browser preview](docs/preview.html) through a local HTTP server to explore it. For example, run `npx http-server . -a 127.0.0.1 -p 8088` in the module directory and visit `http://127.0.0.1:8088/docs/preview.html`.

## Requirements

- MagicMirror² 2.36.0 or newer.
- Node.js 22.14.0 or newer, supported by your MagicMirror² release.
- Git and npm. The calendar renderer and optional Iconify script are included in this repository.
- The standard calendar module, configured to broadcast events from your ICS calendars.

## Installation

Run on the device running MagicMirror²:

```sh
cd ~/MagicMirror/modules
git clone https://github.com/BravoOscarDK/MMM-CalendarExt3Journal-BODK.git
cd MMM-CalendarExt3Journal-BODK
npm install
```

Keep the directory name unchanged. Add the configuration below, then restart MagicMirror² using your usual method.

## Configuration

Paste these three entries into the `modules` array in `~/MagicMirror/config/config.js`. Replace the local demo ICS URL with your own calendar URL. The calendar source has no position and only supplies events to both journal instances.

```js
  {
    module: "calendar",
    config: {
      broadcastEvents: true,
      broadcastPastEvents: true,
      maximumEntries: 1000,
      maximumNumberOfDays: 21,
      calendars: [{
        name: "Demo",
        url: "http://localhost:8080/modules/MMM-CalendarExt3Journal-BODK/demo-calendar.ics",
        symbol: "calendar",
        color: "#68b5ff",
      }],
    },
  },
  {
    module: "MMM-CalendarExt3Journal-BODK",
    position: "bottom_bar",
    header: "This week",
    config: {
      instanceId: "this_week",
      language: "en",
      locale: "en-GB",
      firstDayOfWeek: 1,
      minimalDaysOfNewYear: 4,
      weekends: [6, 0],
      staticWeek: true,
      weekOffset: 0,
      staticTime: true,
      beginHour: 7,
      hourLength: 16,
      height: "400px",
      width: "100%",
      refreshInterval: 60 * 1000,
      calendarSet: [],
    },
  },
  {
    module: "MMM-CalendarExt3Journal-BODK",
    position: "bottom_bar",
    header: "Next week",
    config: {
      instanceId: "next_week",
      language: "en",
      locale: "en-GB",
      firstDayOfWeek: 1,
      minimalDaysOfNewYear: 4,
      weekends: [6, 0],
      staticWeek: true,
      weekOffset: 1,
      staticTime: true,
      beginHour: 7,
      hourLength: 16,
      height: "400px",
      width: "100%",
      refreshInterval: 60 * 1000,
      calendarSet: [],
    },
  },
```

The same configuration is available in [config.example.js](config.example.js). [demo.config.js](demo.config.js) is a complete localhost-only demo using the included recurring, fictional calendar.

### Week selection

| Option | Default | Description |
| --- | --- | --- |
| `showTitle` | `true` | Show the event title. |
| `showTime` | `true` | Show event times. Disable to hide both start and end times. |
| `showEndTime` | `true` | Include the end time when times are shown. |
| `showDescription` | `true` | Show the description in timed event blocks. |
| `showLocation` | `true` | Show the location in timed event blocks. |
| `useSymbol` | `true` | Show calendar symbols. |
| `staticWeek` | `false` | Show a whole calendar week when true; ignores `days` and `dayIndex`. |
| `weekOffset` | `0` | Whole weeks relative to the current week: 0 current, 1 next, -1 previous. Used only with `staticWeek: true`. |
| `instanceId` | automatic | Use a unique value for each journal instance. |
| `language` | `"en"` | English date formatting; use `"da"` for Danish. |
| `locale` | derived from language | Explicit locale overrides language; en uses en-GB, da uses da-DK. |
| `height` | `"800px"` | Height of each instance; the example uses 400px per week. |
| `width` | `"100%"` | Width of each instance. |
| `staticTime` | `true` | Fixed time range. |
| `beginHour` | `8` | Starting hour; the example uses 7. |
| `hourLength` | `4` | Hours shown; the example uses 16 (07:00–23:00). |
| `calendarSet` | `[]` | Calendar names to include; empty includes all broadcast calendars. |
| `refreshInterval` | `600000` | View refresh interval in milliseconds; the example uses 60000. |

Set `maximumNumberOfDays: 21` and a sufficiently large `maximumEntries` in the calendar source so both weeks are fetched. Dense calendars may need more than 1000 entries. `broadcastPastEvents: true` is needed for earlier days of this week. A journal refresh does not fetch calendar data; the calendar module controls fetching. Previous-week views also require historical events to be available from the source.

See [advanced configuration](docs/advanced.md) for all inherited display options, filtering, callbacks and CSS customization. The instances share the screen width and stack vertically in bottom_bar; allow space for two 400px grids plus headers.

### Title and time only

Set `showDescription: false`, `showLocation: false` and `useSymbol: false` in each journal config. Set `showEndTime: false` for the start time alone. These settings affect labels only. Event position and duration stay unchanged. All-day entries still omit times and the compact top row still omits descriptions and locations.

## Language

English is the default independently of the global MagicMirror² language. For the Danish setup, change both instances to:

```js
language: "da",
locale: "da-DK",
```

Use `header: "Denne uge"` and `header: "Næste uge"` respectively. Headers and calendar event titles are user content and are not translated automatically. Regional language codes such as da-DK are accepted; unsupported languages fall back to English. Invalid locales fall back to the selected language. Week start is Monday in the examples, with Saturday/Sunday as weekends.

## Updating

```sh
cd ~/MagicMirror/modules/MMM-CalendarExt3Journal-BODK
git pull --ff-only
npm install
```

Restart MagicMirror².

When migrating from the original module, change both configuration entries to `module: "MMM-CalendarExt3Journal-BODK"` and install this repository in its own matching directory. Existing event callbacks and calendar source configuration can be reused.

## Troubleshooting

The optional `useIconify` setting defaults to `false`. When enabled, the local script can request icon data from the Iconify API.

- Empty next week: verify future ICS events, calendar fetch limits and matching calendar names. `calendarSet: []` includes all sources.
- Both instances show this week: use the BODK module name in both entries and set `staticWeek: true`, with offsets 0 and 1.
- Module missing: directory, JavaScript filename and configured module name must all be MMM-CalendarExt3Journal-BODK.
- Missing morning/evening events: the example displays 07:00–23:00 only.
- The upstream calendar source may truncate the start of ongoing multi-day events to today; this module inherits that limitation.

## Validation

```sh
npm install
npm run check
npm test
```

Tests cover event layout, startup, instance routing, language fallback and week offsets. The browser preview uses the actual module JavaScript/CSS with synthetic events; it does not connect to an ICS provider. Raspberry Pi and live calendar integration require validation on your installation.

See [CHANGELOG.md](CHANGELOG.md) for upstream history and BODK changes.

## License

MIT. See [LICENSE.md](LICENSE.md).

Seongnoh Yi (MMRIZE) created [MMM-CalendarExt3Journal](https://github.com/MMRIZE/MMM-CalendarExt3Journal). The editable [calendar library](lib/calendar.mjs) is based on [CX3_Shared v1.2.3](https://github.com/MMRIZE/CX3_Shared/tree/v1.2.3) and retains its [MIT license](lib/LICENSE.md).

[Iconify Icon 3.0.3](lib/iconify/iconify-icon.js) by Vjacheslav Trushkin is bundled under the [MIT license](lib/iconify/license.txt).
