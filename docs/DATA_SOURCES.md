# Data Sources

Public sources for Goa, Camarines Sur data, for volunteers contributing to the portal.

**All sources and figures below were checked on 2026-12-07.** Sites change, so check again before you use a figure.

## Licence and attribution

- Licence and attribution for data portal datasets come from `https://data.bettergov.ph/api/v1/datasets/<id>` (fields `license` and `attribution`). Open that record for the full attribution before you publish anything from a dataset.
- **Not stated** means no licence was recorded for the source in this check. It does not mean the data is free to reuse. Check the publisher's terms first.
- ODbL data requires attribution. This includes the layers derived from OpenStreetMap.

## BetterGov (use first)

### Audited finances, COA opinions and findings

- Source: https://audits.bettergov.ph/api/v1/lgus/mun-goa-camarines-sur
- Goa result: 24 years (2002-2025); FY2025 opinion Qualified; findings 2017-2025; barangay aggregates.
- Licence: not stated.

### National budget lines naming Goa

- Source: `https://budget.bettergov.ph/api/v1/gaa/search?q=...`
- Goa result: returns Goa projects (GAA 2020-2026).
- Licence: CC0 1.0 ([dataset 27](https://data.bettergov.ph/api/v1/datasets/27)).
- Attribution: General Appropriations Act documents published by the Department of Budget and Management; BetterGov.ph, Philippine GAA FY2000-FY2026.

### Procurement and DPWH projects

- Source: https://search2.bettergov.ph (indexes `philgeps` and `dpwh`)
- Goa result: already wired into the portal.
- Licence: CC0 1.0 for PhilGEPS ([dataset 5](https://data.bettergov.ph/api/v1/datasets/5)) and DPWH ([dataset 19](https://data.bettergov.ph/api/v1/datasets/19)).
- Attribution: PhilGEPS notices from the Philippine Government Electronic Procurement System, exports normalized by csiiiv and published by BetterGov.ph. DPWH data from https://transparency.dpwh.gov.ph/, collected with the scraper by csiiiv.

### LGU fiscal files (SRE, ARI, debt)

- Source: https://data.bettergov.ph/api/v1/datasets/9, files at https://data.bettergov.ph/api/v1/resources?dataset_id=9
- Goa result: an index of BLGF files. BLGF blocks scripted download (403), so download in a browser.
- Licence: Public Domain.
- Attribution: Bureau of Local Government Finance, Department of Finance (https://blgf.gov.ph/lgu-fiscal-data/).

### Election results 2004-2025

- Source: OpenHalalan, https://data.bettergov.ph/api/v1/datasets/25
- Goa result: 2025 Goa winners present.
- Licence: ODbL 1.0.
- Attribution: Leung, R., Alejandro, A., Acuna, R., Buot, J., Go, C., & Nable, J. (2026). OpenHalalan: The Philippine National and Local Election Dataset (Version 2.0) [Data set]. Zenodo. https://doi.org/10.5281/zenodo.17783099

### Barangay boundaries

- Source: https://data.bettergov.ph/api/v1/datasets/23
- Goa result: national GeoJSON. Filter to PSGC `0501715000`.
- Licence: MIT.
- Attribution: PSGC data © Philippine Statistics Authority; boundaries © NAMRIA (shapefile version 2023-11-06); code and curation © Manuel Balmeo.

### Hazard maps

- Source: Project NOAH, https://data.bettergov.ph/api/v1/datasets/22
- Goa result: national PMTiles, 5.5 GB. Needs clipping.
- Licence: ODbL.
- Attribution: Project NOAH, Department of Science and Technology. The dataset record also credits PAGASA and the National Institute of Geological Sciences, UP, for individual map types.

### Schools, health and police facilities

- Goa result: points found around Goa. They are unverified and include neighbouring towns.

| Dataset                    | Source                                       | Licence    | Attribution                                                                                                                                                                                                   |
| -------------------------- | -------------------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Philippine Critical Facilities | https://data.bettergov.ph/api/v1/datasets/26 | Not stated | Consolidated by BetterGov.PH from UP WebGIS (https://webgis-static.up.edu.ph). Preserve upstream attribution and consult the publisher's terms. Records derived from OpenStreetMap may carry its obligations. |
| Health Facilities          | https://data.bettergov.ph/api/v1/datasets/35 | ODbL 1.0   | © OpenStreetMap contributors, exported by the Humanitarian OpenStreetMap Team and published on HDX. Not exhaustive.                                                                                           |
| DepEd School Master List 2020 | https://data.bettergov.ph/api/v1/datasets/41 | CC BY 4.0  | Department of Education masterlist (SY 2020-2021), compiled and shared by bendlikeabamboo.                                                                                                                    |

## Beyond BetterGov

### Population by barangay, 2024

- Source: PSA OpenSTAT API, https://openstat.psa.gov.ph/PXWeb/api/v1/en/DB/1A/PO_2024/0051A6DTPH4.px
- Note: Goa 71,651. Authoritative.
- Licence: not stated.

### PSGC codes

- Source: https://psgc.cloud/api/municipalities/0501715000/barangays
- Note: 34 barangays. Its `status` field holds population that sums to the **2020** count (71,368), not the 2024 count.
- Licence: not stated.

### Officials

- Source: DILG Region V masterlist 2025-2028, https://region5.dilg.gov.ph/wp-content/uploads/2026/05/Masterlist-of-Local-Officials-2025-2028.pdf
- Note: authoritative. Election data uses different name forms.
- Licence: not stated.

### Competitiveness and LGU contacts

- Source: https://cmci.dti.gov.ph/lgu-profile.php?lgu=Goa
- Note: gives the address, (054) 884-1319 and lgugoa.camsur@gmail.com. **Confirm with the LGU** before publishing.
- Licence: not stated.

### Poverty

- Source: PSA OpenSTAT, https://openstat.psa.gov.ph/PXWeb/api/v1/en/DB/1F
- Note: province level seen. Municipal estimates still to be located.
- Licence: not stated.

### Weather

- Source: Open-Meteo, https://open-meteo.com
- Note: responds for Goa coordinates; fallback to PAGASA.
- Licence: not stated.

## Not found online: request from the LGU

- Citizens' Charter
- Department heads and contacts
- Ordinances, resolutions and executive orders
- Annual budget and investment plan
- Barangay officials
- History

`goa.gov.ph` and `goa.camarinessur.gov.ph` do not resolve. Channels to try:

- Municipal Hall
- Sangguniang Bayan secretary
- The LGU Facebook page
