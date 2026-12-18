# Jian Zhong

Personal academic website: [zhongwishing.github.io](https://zhongwishing.github.io/).

- Profile and site settings: `_config.yml`
- About section: `index.html`
- Education, internships, publications and contact links: `_data/`
- Typography and layout: `_sass/` and `css/`
- Photos, paper figures and logos: `assets/`

## Publication ordering

When adding a conference or journal paper to [`_data/publications.yml`](_data/publications.yml), check the publication year, venue, track, [CCF grade](https://www.ccf.org.cn/Academic_Evaluation/By_category/), author order and equal-contribution statement. Keep the published byline in `authors` and list shared credit in `equal_contribution`.

The archive groups papers by `year`, newest first. Each year has a subdued heading and a fine rule. Filters hide years with no matches. The homepage keeps one link per venue across all years.

Within each year, apply these rules in order.

1. **Annual selection.** Use `pin_in_year: true` only for a specifically chosen lead paper. TutorForge leads 2027 because Jian Zhong is the first listed author. This leaves the ranking of other papers and years unchanged.
2. **Venue.** Use the display priorities below. Set `venue_tier` only to override the priority of an individual paper, for example when a journal uses a different ranking system.
3. **Authorship.** First and co-first authors share rank 1 when the equal-contribution statement includes the first author. Other authors use their position in the byline. Break ties by actual byline position, then by order in the data file.

| Priority | Conference or journal |
| --- | --- |
| 1 | NeurIPS (NIPS), ICML, ICLR |
| 2 | Other CCF A venues |
| 3 | CCF B venues |
| 4 | CCF C venues |
| 5 | Other venues and separate tracks such as Findings and workshops |

Set `ccf_grade` to A, B or C only after verifying that the grade applies to the paper. This field controls the badge, and only `ccf_grade: A` qualifies for the CCF A filter. The [venue list](_data/publication_venues.yml) supplies a sorting fallback for regular conference papers. A workshop or Findings paper does not inherit the main conference's priority. The [sorting template](_includes/publication-sort-key.html) applies the rules each time the site builds.

After adding a paper, check its year and its neighbors in the full list. The filter buttons count all papers in each category, including papers that qualify for both. Search for a year and select both filters to check the matching count beside the heading. Select **All** to clear the search and filters.

## Development

Run locally with `bundle exec jekyll serve --baseurl '' --disable-disk-cache`.

Pushes to `main` build and publish the site through GitHub Actions. In repository settings, Pages must use **GitHub Actions** as its source.

Based on Tufte-Jekyll. Theme and font licenses are included in `LICENSE` and `fonts/et-book/LICENSE`.
