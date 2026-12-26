# Detecting harmful algal blooms in Lough Neagh

Quarterly Sentinel-2 time series (2020 to 2024) in Google Earth Engine, used to detect the 2023 harmful algal bloom in Lough Neagh, Northern Ireland.

## Background

Lough Neagh is the largest freshwater lake in the British Isles. In 2023 it suffered severe blooms of cyanobacteria (blue-green algae), which are driven by nutrient enrichment from agricultural runoff and sewage and make the water dangerous to human health. This study used satellite remote sensing to characterise the extent of these harmful algal blooms from 2020 to 2024.

## Data

- Sentinel-2 MSI Level-2A surface reflectance, harmonised (`COPERNICUS/S2_SR_HARMONIZED`). Source: Copernicus, via the Google Earth Engine Data Catalog.
- Lough Neagh outline. Source: Earth Engine asset `projects/my-gisprojects/assets/loughneagh`, readable by anyone.

## Method

1. Sentinel-2 scenes with less than 20 per cent cloud were selected for 2020 to 2024.
2. A median composite was made for each quarter and clipped to the lake.
3. Two indices were calculated for each quarter:
   - NDVI, from the near-infrared (B8) and red (B4) bands, to detect thick layers of algae floating at the surface.
   - ABDI (Algal Bloom Detection Index), from the near-infrared (B8) and green (B3) bands.
4. The mean, 5th percentile and 95th percentile of each index over the lake were charted by quarter.
5. The Q3 2023 NDVI and ABDI were exported as GeoTIFFs, and the final maps were designed in QGIS.

## Findings

From 2020 to early 2023, mean index values stayed low (typically below 0.1), indicating mostly clear water. Q3 2023 (July to September) stood out: the 95th percentile of NDVI rose to 0.62 and that of ABDI to 0.36. This matches the timing of the severe bloom of 2023 and supports the use of Sentinel-2 for monitoring cyanobacteria blooms. The report recommended real-time monitoring to predict and control future blooms.

## How to run

1. Sign in to the [Google Earth Engine Code Editor](https://code.earthengine.google.com) with an Earth Engine account.
2. Open the script directly with [this Earth Engine link](https://code.earthengine.google.com/a4e681833f2741cfe0b45d1e21037911), or paste the contents of `scripts/lough_neagh_algal_bloom.js` into a new script. Then click Run.
3. The NDVI map and chart appear on the left and the ABDI map and chart on the right, with a swipe divider between them.
4. To export the Q3 2023 GeoTIFFs to Google Drive, run the two tasks in the Tasks tab.

## Files

- `scripts/lough_neagh_algal_bloom.js`: the Google Earth Engine script (JavaScript).

## Licence

MIT. See `LICENSE`.
