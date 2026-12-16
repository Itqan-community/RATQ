# Changelog

All notable changes to this project will be documented in this file.

The format is based on Keep a Changelog.

## [Unreleased]

### Fixed - Arabic text for 19 resources
- Tanzil and 18 other resources (quran.com, eQuran, Alfanous, QuranEnc and others) had English-only text, so the Arabic site showed English. They now have Arabic names and descriptions; the English site keeps the original English. Content change in the database, no code change.
- The German translation page (Frank Bubenheim) also had English-only short and long descriptions; the Arabic site now shows an Arabic description.
- 107 resources had Arabic titles mixing Arabic and Latin letters (for example "تفسير Bayan ul Quran (الأردية)"). Their Arabic titles are now fully Arabic ("تفسير بيان القرآن (الأردية)"); English titles are unchanged. Brand names written only in Latin letters (quran.com, eQuran and similar) are left as they are. The Itqan CMS titles were checked and need no change.
- 98 Quran.com translation and tafsir descriptions named their translators and authors in Latin letters inside the Arabic text (for example "Bayan ul Quran ... (Dr. Israr Ahmad)"). The Arabic descriptions now name them in Arabic; product and technical terms such as Quran.com stay in Latin, and the English descriptions are unchanged. The sources sheet was updated with the new titles and descriptions, so a re-import keeps them.
- Review follow-up: six translation descriptions named the wrong translator or publisher (the book name instead of the author) and now match the English; English translators known only by initials now show their full Arabic names; the two Kazakh translations by Khalifah Altai have distinct titles (with their Quran.com resource numbers); the German translator is spelled consistently; the Divehi language name, the user API and Dorar API titles, and a few name spellings were corrected; IslamHouse and islam4ro are written in Arabic in descriptions.

### Changed - home page wording
- The sixth step card on the English home page is titled "License & Accreditation" instead of "License & Itqan Standard", so the production site makes no Itqan Standard claim there.

### Fixed - markdown in resource descriptions
- Descriptions written in markdown (headings, tables, code blocks, bold, links) now render as formatted text instead of raw syntax. Affects cms-145, cms-186 and cms-6 (Arabic). Plain descriptions, including bare bullet lists, are unchanged. Images in descriptions are not shown.

### Fixed - quran.tech content review (English pages)
- English pages show the English publisher name and license note.
- A blank or Arabic-only CMS long description no longer replaces a usable short one.
- The unverified "Apps using this resource" list is hidden on production; the publisher card no longer says "Verified".
- Public resources no longer ask for approved access, and data formats alone no longer open an "Access & API" tab.

### Fixed
The riwayah filter now lists each riwayah once, so a resource that covers several shows up under every one of them. Older filter links keep working. While a riwayah is selected, resources that only offer mushaf images for it are tagged.

### Changed
Production no longer shows Itqan badges, access levels or the Itqan Standard pages (header, footer, Home, catalog filters, detail page); /standards returns a real 404 and leaves the sitemap. Beta keeps all of them while the badge and access rules are being decided.

The resource page only shows controls that do something: Download opens the provider's file and is hidden when there is none, the empty Install tab became an Access & API tab that appears only for resources with API details (endpoint, authentication, formats, rate limits, key and playground links, a copyable sample request), and the placeholder Versions tab is gone. The technical details card shows six essentials with the rest grouped behind Show more, and empty values are left out instead of reading Not stated. License & Source always shows the license, attribution, provider and a link to the original resource. CMS snapshots (screenshots of the asset's JSON) are no longer shown as resource images; a reciter's thumbnail is used when there is no other image.

Resources imported from third-party sources no longer offer "Request Approved Access", since no account on the other side can approve it. Resources submitted by users keep the button.

The site and its API moved to quran.tech and api.quran.tech. Sign-in now stays on quran.tech with the session cookie on .quran.tech (everyone signed in before the move signs in once more), and ratq.itqan.dev redirects to quran.tech. api.ratq.itqan.dev keeps answering as an alias for API keys.

Rebranded to Quran Tech Directory / دليل التقنيات القرآنية with a new logo, favicon, app icons and default share image; pages that only run on sample data are hidden on production and return a real 404, beta keeps them (#370)

Internal names renamed: `qtd` color tokens, `qtd_` storage keys with a one-time migration of saved settings (#372)

Beta moved to https://beta.quran.tech; beta.ratq.itqan.dev redirects there. The backend deploy script now deploys `main` only, so unpromoted beta work can no longer ship with a production push.

### Added
Resources imported from the quran.tech sources sheet now show their sheet fields: the catalog filters by content domain, riwayah, language and whether an API exists, and the detail page lists API links, authentication, data formats, rate limits, download, repository, license, scholarly review, attribution and verification date (missing values read Not stated, English falls back to Arabic)

Beta now has its own API and database (a scrubbed copy of production data), deployed from the `beta` branch, so beta work and imports no longer touch production

Public GitHub Discussions link and this CHANGELOG, linked from README (#168)

Separate beta site built from the `beta` branch: shows the Demo pages, stays noindex; contributor PRs target `beta` (#369)
