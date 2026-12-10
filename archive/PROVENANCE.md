# Provenance

All files were fetched on 2026-12-10 by `scripts/fetch.mjs` with the User-Agent `datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)`. Every request below answered HTTP 200. `archive/sources.json` lists the files of the latest fetch with sizes and SHA-256 hashes; each refresh may replace them. The table is the first release (ILOEST Nov. 2026 edition). ILOSTAT last update: participation 04/12/2026 22:24:10, women in managerial positions 06/12/2026 06:59:46, gender wage gap 29/11/2026 07:37:27.

| File | URL | sha256 |
|---|---|---|
| `EAP_2WAP_SEX_AGE_RT_A.csv.gz` | https://rplumber.ilo.org/data/indicator?id=EAP_2WAP_SEX_AGE_RT_A&format=.csv.gz | `308cc37756c3f3aa198869ba647795051348662e9f486324229d8c2b08efd088` |
| `SDG_T552_NOC_RT_A.csv.gz` | https://rplumber.ilo.org/data/indicator?id=SDG_T552_NOC_RT_A&format=.csv.gz | `b542912d6999dc361afcd8271687ccce1480f73b90b9ba540033026745ee8515` |
| `EAR_GGAP_OCU_RT_A.csv.gz` | https://rplumber.ilo.org/data/indicator?id=EAR_GGAP_OCU_RT_A&format=.csv.gz | `a4bc511d6b8058777f6480372316f3b7c4b0c88b40c0474ecc09ad355949148e` |
| `toc-indicator.csv` | https://rplumber.ilo.org/metadata/toc/indicator/?lang=en&format=.csv | `5b98ac21cec59b075d87034948cf775919f572068210bcf9aa03aa36697fbff2` |
| `dic-ref_area.csv` | https://rplumber.ilo.org/metadata/dic/?var=ref_area&lang=en&format=.csv | `44474c63f8fc0eefde762556a9615fb50c2036152319b66f0a2187cb6087626e` |
| `dic-classif1.csv` | https://rplumber.ilo.org/metadata/dic/?var=classif1&lang=en&format=.csv | `2104410ebb8119cf4f7f4e64949a1a73d948e5d045594758a93108602ca365a0` |
| `dic-obs_status.csv` | https://rplumber.ilo.org/metadata/dic/?var=obs_status&lang=en&format=.csv | `9035f5213171a0874919548bdb17e6e3d7bd1590527d8eb2df1a1ad267564249` |
| `dataflow-DF_EAP_2WAP_SEX_AGE_RT.xml` | https://sdmx.ilo.org/rest/dataflow/ILO/DF_EAP_2WAP_SEX_AGE_RT?detail=full | `102994493d57d6e83e480c5d9fc9942f2ef8b3dbd90708a1ce2faa5f5e82feed` |
| `dataflow-DF_SDG_T552_NOC_RT.xml` | https://sdmx.ilo.org/rest/dataflow/ILO/DF_SDG_T552_NOC_RT?detail=full | `6f9fc15e9193217f6a6b19a178db0d4d193e23a5663c9bbf2599d82406ea1fbe` |
| `dataflow-DF_EAR_GGAP_OCU_RT.xml` | https://sdmx.ilo.org/rest/dataflow/ILO/DF_EAR_GGAP_OCU_RT?detail=full | `c1f64a567e207e32b6c6d83761b878a53b80cff7597cdb7c2492d4a0cb685598` |
| `ilo-rights-and-permissions.html` | https://www.ilo.org/rights-and-permissions | `f298d910f74a06743b08118ffbb4495ce81c6dbf52087b35a6428e60aa980f50` |

Notes:

- Data come from ILOSTAT's keyless bulk download service (rplumber.ilo.org), the documented machine route (https://rplumber.ilo.org/files/website/bulk/indicator.html). No API key is needed. The fetch pattern is the one in https://github.com/datasets/unemployment-by-country. The same service answers from GitHub's runners (see the update workflow's runs).
- Three indicators, three ILOSTAT databases: `EAP_2WAP_SEX_AGE_RT_A` (Labour force participation rate by sex and age, ILO modelled estimates; database ILOEST), `SDG_T552_NOC_RT_A` (SDG indicator 5.5.2: Proportion of women in managerial positions; ILOSDG, 286 areas, 2000-2026; ILO's other series, `SDG_0552_NOC_RT_A`, covers senior and middle management only and is not used) and `EAR_GGAP_OCU_RT_A` (Gender wage gap by occupation; GEND, 124 countries). The gender income gap (`LAP_2FTM_NOC_RT_A`) and the survey-based participation series (`EAP_DWAP_SEX_AGE_RT_A`, with gaps) are different indicators and are not used.
- Source CSV columns, participation: ref_area, source, indicator, sex, classif1, time, obs_value, obs_status. Kept: sex `SEX_F` and `SEX_M`; classifications `AGE_AGGREGATE_YGE15` (15+) and `AGE_AGGREGATE_Y25-54` (25-54). These are the `AGE_AGGREGATE` series, the ones on which ILO sets the flag `R` ("Real value", `dic-obs_status.csv`); the values equal the `AGE_YTHADULT_YGE15` series for 15+. Left in the archived file: totals for both sexes and the other age bands. The flag is blank or `R`. `R` appears on years to 2025 (one country in 2026); later years carry no flag and are labelled `projection` (publisher inference).
- Source CSV columns, managers and wage gap: ref_area, source, indicator, [classif1], time, obs_value, obs_status, note_classif, note_indicator, note_source. Flags: blank, `B` (Break in series) and `U` (Unreliable). Rows flagged `U` with no value are dropped (ILO publishes no figure): managers 14 rows. The managerial series has one row per area and year; the wage gap has one row per country, year and classification, and we keep `OCU_SKILL_TOTAL` (all occupations), which exists for all 124 countries; the occupation (ISCO) and skill-level rows stay in the archive.
- Area codes follow ILO: ISO alpha-3 codes for countries and territories; codes X01-XA1 for aggregates (X01 = World). The participation and managers files carry aggregates; the wage gap has countries only.
- The ILOSTAT website (ilostat.ilo.org) answers HTTP 403 to the house User-Agent in earlier runs, so it is not archived. We did not work around the block. The licence is taken from the ILO's own Rights and permissions page on www.ilo.org (archived); definitions and caveats come from the SDMX dataflows (archived).
- `toc-indicator.csv` keeps only the header and the three indicators' rows of ILOSTAT's table of contents.
- Build-time checks (`scripts/build.mjs`, every build): known indicator ids and flags, rates between 0 and 100, no duplicate area-year rows, both sexes present for every area-year, every area's participation years one unbroken run, every area code has a name and a type.

## Licence

From the ILO's Rights and permissions page, https://www.ilo.org/rights-and-permissions (archived copy above, read 2026-12-10), quoted verbatim:

> Data
>
> Published as of 3 May 2023
>
> As of 3 May 2023, databases and datasets together with the accompanying referential metadata are covered by the Creative Commons CC BY 4.0 licence. This licence does not apply to microdata submitted by or obtained from constituents and partner institutions that is restricted solely to the ILO's use.

and, from the same page:

> All ILO knowledge products published on or after 3 May 2023 by the ILO or on its behalf will be available for use or reuse without needing to request permission – as long as the ILO is cited as the source of material. The policy also covers all materials published or made available by the ILO ranging from reports and publications to videos and datasets.
