# Visitor statistics and analytics

## Provider decision

As checked on 5 December 2026, Umami Cloud Hobby costs $0 per month for one website, up to 100,000 events per month and six months of analytics retention. It includes custom events and country reports. Each page view or custom event counts towards usage. Paid Cloud reporting API access starts with Pro, listed at $20 per month. That API requires a private key. [Pricing](https://umami.is/pricing) · [Cloud FAQ](https://docs.umami.is/docs/cloud/faq) · [Reporting API](https://docs.umami.is/docs/api)

The website uses the documented Cloud collection endpoint for asynchronous, unauthenticated HTTPS event submission. The website ID is designed for public use. The owner uses a private Cloud dashboard. The public counter reads a static, owner-reviewed aggregate snapshot served by GitHub Pages, so it remains separate from the private account. Umami share URLs expose selected dashboards and require share credentials for corresponding API requests. [Collection API](https://docs.umami.is/docs/api/sending-stats) · [Dashboard sharing](https://docs.umami.is/docs/enable-share-url) · [API share authentication](https://docs.umami.is/docs/api-reference/get-website-breakdown)

GoatCounter offers an optional public site-total endpoint, with a different visit definition based on an eight-hour session. Its public counter returns a count and the authenticated reports provide the additional breakdowns. The Umami dashboard and reviewed snapshots cover the requested metrics without hosting additional infrastructure. [GoatCounter counter](https://www.goatcounter.com/help/visitor-counter) · [Visit definition](https://www.goatcounter.com/help/sessions) · [Reporting API](https://www.goatcounter.com/help/api)

## Owner setup

1. Sign in to the [private Umami Cloud dashboard](https://cloud.umami.is/login) and select **PylonTrack** (`kajakmannen.github.io`). The owner confirmed the EU storage region for this Hobby account. Keep Share URLs disabled.
2. The public website ID and approved controller details are configured in [`src/content/analytics.ts`](../src/content/analytics.ts). Keep account credentials, report exports and private API keys outside the repository. The website sends consented events to the Umami collection endpoint directly.
3. After the approved deployment, record the UTC date on which collection becomes operational. Use **Overview** with the appropriate date range to see visitors, page views, trends, pages and countries. Use **Events** for the engagement signals. Keep any raw exports private. [Metrics](https://docs.umami.is/docs/metric-definitions) · [Events](https://docs.umami.is/docs/track-events)

## Publish a visitor snapshot

Select a range within one UTC calendar month in the private dashboard, starting on or after the collection start date. Use the **Visitors** total for the whole selected range. Summing daily figures would count returning visitors multiple times. Umami counts distinct session IDs calculated from the website ID, IP address, user agent and a rotating salt. Matching inputs normally deduplicate reloads in the same salt period. Changes in IP or browser and salt rotation can count a returning person separately, and shared inputs can group people together. The count estimates visitors who consented, and the reported period is displayed next to it. [Metric definitions](https://docs.umami.is/docs/metric-definitions)

Replace `null` in [`public/visitor-statistics.json`](../public/visitor-statistics.json) with an object containing `collectionStarted`, `periodStart`, `periodEnd` and `snapshotDate` in UTC `YYYY-MM-DD` format, plus a numeric `estimatedVisitors` total. The reporting dates are inclusive. Use the date the figures were prepared for `snapshotDate`. Add numeric `countriesReached` only when a complete country breakdown for the same period is available. Count distinct known countries and exclude unknown locations. Show only these aggregates and dates. The public site displays the last approved snapshot and fetches it once per page load. Refresh it through the normal owner-approved publication process. Leave `null` while figures are unavailable.

## Consent and signals

Collection is inactive by default. The footer explains the purpose and the data processed, and offers opt-in and withdrawal controls on the live site when analytics is available. Open the notice directly with `#/?section=analytics-privacy`. The controls can store a first-party setting. The collector call omits cookies, referrer, query strings, entered values and custom identifiers. It sends a normalised site section and an optional predefined event name. Umami processes the network IP and browser user agent, with separate operational logging described in its privacy information. [Umami privacy](https://umami.is/privacy) · [Data processing terms](https://umami.is/umami-dpa.pdf)

Collection is restricted to the production build at `https://kajakmannen.github.io/PylonTrack-Public/` and skips automated browsers and browsers with Do Not Track enabled. Umami also checks bot user agents. Page views follow recognised hash routes, so section anchors and query changes within the same route generate no extra view. [Umami bot filtering](https://docs.umami.is/docs/environment-variables#disable-bot-check)

| Event                           | When it is recorded                              |
| ------------------------------- | ------------------------------------------------ |
| `simulator_opened`              | A visit to the simulator route                   |
| `training_started`              | Single-aircraft training enters the racing phase |
| `heat_started`                  | A three-aircraft heat enters the racing phase    |
| `heat_completed`                | A three-aircraft heat reaches its finished phase |
| `accuracy_explorer_opened`      | A visit to the Accuracy Explorer route           |
| `accuracy_explorer_interaction` | The first changed setting or scenario per visit  |
| `fundraising_clicked`           | A visitor follows a ViBackar link                |
| `youtube_clicked`               | A visitor follows a YouTube link                 |
