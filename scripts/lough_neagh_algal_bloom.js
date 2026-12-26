// Import Lough Neagh polygon 
var NI = ee.FeatureCollection("projects/my-gisprojects/assets/loughneagh").geometry();

// Compute bounding box (rectangle) from Lough Neagh polygon 
var bbox = NI.bounds();

// Import Sentinel-2 level-2A harmonised dataset 
var S2 = ee.ImageCollection("COPERNICUS/S2_SR_HARMONIZED");

var S2_NI = S2.filterBounds(bbox)

//Cloud cover filtering
.filterMetadata('CLOUDY_PIXEL_PERCENTAGE', 'less_than', 20) 

//These two functions only create sequences of integer numbers: in the first case from 2020 to 2024, and in the second case from 1 to 4.
var years = ee.List.sequence(2020, 2024); 
var quarters = ee.List.sequence(1, 4);

// Define a function to calculate median for a given time period 
var getQuarterlyMedian = function(startDate, endDate) 
{ var quarterlyImage = ee.Image(S2_NI.filterDate(startDate, endDate).median()).clip(NI); return quarterlyImage; };

// Define a function to calculate median NDVI for a given time period 
var getQuarterlyNDVI = function(image) { var ndvi = image.normalizedDifference(['B8', 'B4']); return ndvi.clip(NI); };

// Define a function to calculate median ABDI for a given time period 
var getQuarterlyABDI = function(image) { var abdi = image.normalizedDifference(['B8', 'B3']); return abdi.clip(NI); };

// Define constant values for wavelengths 
var l3 = 560; // Green wavelength (nm)
var l4 = 665; // Red wavelength (nm) 
var l8 = 842; // Near-infrared wavelength (nm)

// Lists to hold NDVI and ABDI stats
var ndviValues = [];
var abdiValues = [];

// Define the function to calculate CI
var calculateCI = function(image) {var CI = image.expression ('-B4-B3-(B3-B8)*(14-13)/(18-13)', {
'B3': image.select('B3'), // Green Band
'B4': image.select('B4'), // Red Band
'B8': image.select('B8'), // Near-infrared Band
'l3': l3,
'l4': l4,
'l8': l8});
return CI.rename('CI').clip(NI);
}; 

//Define the colour palettes
var paletteNDVI = ['red', 'white', 'green'];
var paletteABDI = ['blue', 'white', 'green'];
var visNDVI = {min: -1, max: 1, palette: paletteNDVI};
var visABDI = {min: -1000, max: 1000, palette: paletteABDI};

// Create two map instances
var map1 = ui.Map();
var map2 = ui.Map();

// Set center and zoom level
map1.centerObject(NI, 10);
map2.centerObject(NI, 10);

// Add the maps to the user interface
var panel1 = ui.Panel({
widgets: [map1],
style: {width: '50%', height: '100%'}
});
var panel2 = ui.Panel({
widgets: [map2],
style: {width: '50%', height: '100%'}
});

// Add the panels to a split panel
var splitPanel = ui.SplitPanel({
firstPanel: panel1,
secondPanel: panel2,
wipe: true
});

// Add the split panel to the user interface
ui.root.clear();
ui.root.add(splitPanel);

// Create a Map Linker instance
var mapLinker = ui.Map.Linker([map1, map2]);

//Create loop for quarterly calculations
years.evaluate(function(yearsList) { 
  quarters.evaluate(function(quartersList) { 
    yearsList.map(function(year) { 
      quartersList.map(function(quarter) { 
        var startDate = ee.Date.fromYMD(year, (quarter -1)*3 + 1, 1); 
        var endDate = startDate.advance(3, 'month').advance(-1, 'day'); 
        var label = 'Q' + quarter + '-' + year; 
        var image = getQuarterlyMedian(startDate, endDate); 
        var ndvi = getQuarterlyNDVI(image);
        var abdi = getQuarterlyABDI(image);
        map1.addLayer(ndvi, {min: -1, max: 1, palette: paletteNDVI}, label + '˙NDVI');
        map2.addLayer(abdi, {min: -1, max: 1, palette: paletteABDI}, label + '˙ABDI');
        var ndviStats = ndvi.reduceRegion({
          reducer: ee.Reducer.mean()
          .combine(ee.Reducer.percentile([5, 95]), '', true),
          geometry: NI,
          scale: 10
        });
        var abdiStats = abdi.reduceRegion({
          reducer: ee.Reducer.mean()
          .combine(ee.Reducer.percentile([5, 95]), '', true),
          geometry: NI,
          scale: 10
        });
        ndviValues.push(ee.Feature(null, {
          label: label,
          Mean: ndviStats.get('nd_mean'),
          p5: ndviStats.get('nd_p5'),
          p95: ndviStats.get('nd_p95')
        }));
         abdiValues.push(ee.Feature(null, {
          label: label,
          Mean: abdiStats.get('nd_mean'),
          p5: abdiStats.get('nd_p5'),
          p95: abdiStats.get('nd_p95')
        }));
      });
    });
    var ndviChart = ui.Chart.feature.byFeature(ee.FeatureCollection(ndviValues), 'label',
          ['Mean', 'p5', 'p95'])
          .setChartType('LineChart')
          .setOptions({
          title: 'NDVI over time',
          hAxis: {title: 'Quarter'},
          vAxis: {title: 'NDVI Value'},
          lineWidth: 1,
          pointSize: 4
        });
        var abdiChart = ui.Chart.feature.byFeature(ee.FeatureCollection(abdiValues), 'label',
          ['Mean', 'p5', 'p95'])
          .setChartType('LineChart')
          .setOptions({
          title: 'ABDI over time',
          hAxis: {title: 'Quarter'},
          vAxis: {title: 'ABDI Value'},
          lineWidth: 1,
          pointSize: 4
        });
    var ndviChartPanel = ui.Panel({
      widgets: [ndviChart],
      style: {width: '500px', height: '200px', position: 'bottom-left'}
    });
    var abdiChartPanel = ui.Panel({
      widgets: [abdiChart],
      style: {width: '500px', height: '200px', position: 'bottom-right'}
    });
    map1.add(ndviChartPanel);
    map2.add(abdiChartPanel);
  });
});

// Define the date range for Q3-2023 (1st July to 30th September 2023)
var startDate = ee.Date.fromYMD(2023, 7, 1);
var endDate = ee.Date.fromYMD(2023, 9, 30);

// Get the median image for Q3-2023
var image = getQuarterlyMedian(startDate, endDate);

// Calculate NDVI for the image
var ndvi = getQuarterlyNDVI(image);

// Calculate ABDI for the image
var abdi = getQuarterlyABDI(image);

// Export the NDVI image to Google Drive
Export.image.toDrive({
image: ndvi, // The NDVI image to export
description: 'NDVI_Q3_2023', // The name for the exported file
scale: 10, // The resolution (in m)
region: NI, // The region of interest (Lough Neagh)
fileFormat: 'GeoTIFF' // Export as GeoTIFF
});

// Export the ABDI image to Google Drive
Export.image.toDrive({
image: abdi, // The ABDI image to export
description: 'ABDI_Q3_2023', // The name for the exported file
scale: 10, // The resolution (in m)
region: NI, // The region of interest (Lough Neagh)
fileFormat: 'GeoTIFF' // Export as GeoTIFF
});