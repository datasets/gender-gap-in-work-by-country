How many women and men take part in the workforce in about 180 countries, year by year from 1990, how many managers are women, and how much less women earn, from the International Labour Organization's ILOSTAT. In 2025, 49% of the world's women of working age were in the labour force, against 73% of men.

**Modelled estimates for participation, survey data for the rest.** The participation series is the ILO's modelled estimate (November 2026 edition): statistical models fill gaps in national surveys so countries can be compared. Its own caveat: "Imputed observations are not based on national data, are subject to high uncertainty and should not be used for country comparisons or rankings." The `basis` column marks which values rest on national survey data, and the country ranking here uses only those. Years after 2025 are projections, apart from a few values ILO flags R (Mexico, 2026). The managers and pay gap series are reported by countries and are not every year.

## What stands out

- **The world's gap in work is 24 points.** In 2025, 49% of women and 73% of men aged 15 and over were in the labour force (working or looking for work). In 1991 the figures were 51% and 79%: a 28-point gap.
- **The gap narrowed mostly because fewer men take part, not because more women do.** Men's rate fell by 6 points; women's slipped by 2. Among people aged 25 to 54, women's rate did rise, from 63% to 65%, while men's fell from 95% to 92%: a gap of 27 points, down from 32.
- **The gap ranges from none to 60 points.** In Iraq, women's participation is 60 points below men's, in Pakistan 54, Iran 54, the Occupied Palestinian Territory 52, Afghanistan 50 and Saudi Arabia 50. In Burundi there is no gap, and in Ghana and Angola it is about one or two points. The typical country has a gap of 15 points; 45 of 143 countries have a gap over 20.
- **Women hold about one in three management jobs.** Worldwide the share was 31% in 2025, up from 25% in 2000. The typical country is at 36%; in 12 of 163 countries with data since 2018 women hold half or more (Burkina Faso 67%), and in India 12%, Pakistan 6% and Chad 4%.
- **Where the ILO has a pay gap, it is a median of about 8%.** Across 103 countries with a figure since 2018, the typical country has women earning 8% less than men on average; in 16 of them the gap is 20% or more (the United States 19%, the United Kingdom 13%, South Korea 29% in 2022). In 30 it is below zero, which needs care (see Caveats).

## Data

Four CSV files. `data/participation-gap.csv` and `data/women-in-management.csv` include world, regional and income-group aggregates; filter `area_type` to `country` before counting or ranking countries (aggregates overlap).

- `data/participation-gap.csv`: one row per area, age group and year, 1990 to 2029 (21,466 rows; 270 areas, of which 182 countries). Columns: `area_code`, `area`, `area_type`, `year`, `age_group` (`15+` or `25-54`), `female_pct`, `male_pct` (labour force participation rates: the share of that group working or looking for work), `gap_pp` (female minus male, in percentage points, so negative where women's rate is lower) and `basis`: `observed` (ILO flags both values R, "Real value", which we read as resting on national data; ILO's dictionary says no more), `estimate` (no flag: model-based or imputed, ILO does not say which) or `projection` (after 2025 and not flagged R).
- `data/women-in-management.csv`: one row per area and year, 2000 to 2026 (4,935 rows; 199 countries and 87 aggregates). Columns: `area_code`, `area`, `area_type`, `year`, `women_share_pct` (women as a percentage of everyone employed as managers, ISCO major group 1, all levels of management) and `flag` (`break` or `unreliable` where ILO says so).
- `data/pay-gap.csv`: one row per country and year with an ILO figure (1,168 rows; 124 countries, from 1969 to 2025, not every year). Columns: `area_code`, `area`, `year`, `pay_gap_pct` (men's average earnings minus women's, as a percentage of men's; positive means women earn less; unadjusted, all occupations) and `flag`. The ILO also publishes the gap by occupation and skill level; those rows are in `archive/`.
- `data/latest.csv`: one row per country (208) with the latest figure of each series: participation by sex and the gap for the latest year with national data since 2020 (143 countries; `participation_gap_rank` 1 is the largest gap), the latest women's share of managers and the latest pay gap, each with its year. `gap_extreme` marks the ten largest and ten smallest gaps, which the second chart draws.

Participation rates by sex for all age groups, and unemployment, are in the sister dataset [unemployment-by-country](https://github.com/datasets/unemployment-by-country), which uses an older edition of the same ILO series; this dataset adds the gap, prime working age, managers and the pay gap, and uses the November 2026 edition. Editions differ slightly (the world women's rate for 2024 is 49.0% here and 48.9% there).

## Caveats

- **Participation is modelled.** Where a country has no usable survey for a year, ILO imputes the value. In 2023 observed values cover 101 of 177 countries. ILO advises against ranking countries on imputed values, so `latest.csv` ranks only countries with national data since 2020; China and others with older or no national data are not ranked, though they are in the long table.
- **Years after 2025 are projections.** We label them `projection` unless ILO flags them R (our inference from where ILO's flags stop, not an ILO designation). The headline figures use 2025, which is mostly estimated (national data for 66 of 175 countries).
- **Labour force participation is not employment, and not unpaid work.** It counts people working or looking for work, and so misses housework and care. Where women's participation is high because of subsistence farming (Burundi, Mozambique), the near-zero gap does not mean equal pay or jobs.
- **Managers.** The series covers all managers, including junior ones (ILO publishes a separate series for senior and middle management only, not used here). It comes from labour force surveys and national occupation codes regrouped to ISCO, so a country's change over time can be a change of survey. Countries report in different years: `latest.csv` gives each country's own latest year.
- **The pay gap is not like for like.** The ILO takes each country's own earnings data: hourly or monthly, employees only or all workers, and they differ by country, so comparing two countries is shaky. It is unadjusted: it does not compare men and women doing the same job. A value below zero means women's average earnings are higher than men's; this happens in 30 of the 103 recent countries, sometimes where the women in paid work are a small, selected group (we have not tested this), and sometimes at a break in series (Afghanistan, 2020, flagged `break`); 119 of the 1,168 rows carry a `break` or `unreliable` flag.
- **Coverage.** The pay gap exists for 124 countries, 103 of them with a figure since 2018; Japan, Germany and China are not among the latest figures. The managers series has 199 countries.
- **Each ILO edition revises past years.** Values here are the November 2026 edition for participation; the other series are the state of ILOSTAT on 10 December 2026.

## Source and licence

International Labour Organization, ILOSTAT, from the bulk download service https://rplumber.ilo.org, retrieved 2026-12-10:

- "Labour force participation rate by sex and age -- ILO modelled estimates, Nov. 2026 (%)" (EAP_2WAP_SEX_AGE_RT_A, database ILOEST, last update 4 December 2026);
- "SDG indicator 5.5.2: Proportion of women in managerial positions (%)" (SDG_T552_NOC_RT_A, database ILOSDG, last update 6 December 2026);
- "Gender wage gap by occupation (%)" (EAR_GGAP_OCU_RT_A, database GEND, last update 29 November 2026), all-occupations rows only.

Terms: ILO Rights and permissions, https://www.ilo.org/rights-and-permissions, section Data: "As of 3 May 2023, databases and datasets together with the accompanying referential metadata are covered by the Creative Commons CC BY 4.0 licence. This licence does not apply to microdata submitted by or obtained from constituents and partner institutions that is restricted solely to the ILO's use." Elsewhere on the page: "All ILO knowledge products published on or after 3 May 2023 by the ILO or on its behalf will be available for use or reuse without needing to request permission – as long as the ILO is cited as the source of material."

Licence: Creative Commons Attribution 4.0 International (CC BY 4.0), https://creativecommons.org/licenses/by/4.0/. These are aggregate statistics, not restricted microdata, and the editions were published after 3 May 2023.

This is an adaptation of a copyrighted work of the International Labour Organization (ILO). This adaptation has not been prepared, reviewed or endorsed by the ILO and should not be considered an official ILO adaptation. The ILO disclaims all responsibility for its content and accuracy. Responsibility rests solely with the author or authors of the adaptation.

Please cite: International Labour Organization, ILOSTAT: Labour force participation rate by sex and age, ILO modelled estimates, Nov. 2026 (EAP_2WAP_SEX_AGE_RT_A); SDG indicator 5.5.2, Proportion of women in managerial positions (SDG_T552_NOC_RT_A); Gender wage gap by occupation (EAR_GGAP_OCU_RT_A). Changes made: tables selected and reshaped, the gap computed, labels and area types added, a basis column added, one row per country with the latest figures. This is not an ILO product and is not endorsed by the ILO.

## Upkeep

This dataset is updated annually, when ILO publishes a new modelled estimates edition, and picks up revisions to the other two series. A monthly GitHub Actions job (`.github/workflows/update.yml`) downloads the three indicators from ILOSTAT's bulk service, rebuilds the CSVs and runs the data gate (it stops if a file is empty, shrinks, changes shape or is an error page). When the data changed it commits straight to main and opens an issue so an agent updates the figures quoted in this page and the view text. Earlier editions remain in the git history. `scripts/fetch.mjs` and `scripts/build.mjs` rebuild everything from the archive (`node scripts/fetch.mjs && node scripts/build.mjs`); `node scripts/factcheck.js` recomputes every number quoted here.
