# Fallen Flora

A React application for discovering and sharing locations of wild plants in your area, with a focus on foraging.

## Features

- Interactive map showing locations of plants in Lahore
- Search functionality for finding specific plant types
- Ability to submit new foraging spots
- Beautiful, nature-inspired UI

## Prerequisites

- Node.js and npm
- A Google Maps API key

## Setup Instructions

1. Clone the repository
2. Install dependencies:
   ```
   npm install
   ```
3. Set up your Google Maps API key:
   - Go to the [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select an existing one
   - Enable the Google Maps JavaScript API
   - Create an API key with appropriate restrictions
   - Create a `.env` file in the root of your project and add:
     ```
     VITE_GOOGLE_MAPS_API_KEY=your_api_key_here
     ```
   - Alternatively, replace the empty string in `googleMapsApiKey` in `src/pages/Map.jsx` with your actual API key

4. Start the development server:
   ```
   npm start
   ```

## API Key Setup

For the Google Maps component to work properly, you need to:

1. Get a Google Maps API key from the [Google Cloud Console](https://console.cloud.google.com/)
2. Enable the following APIs in your Google Cloud Project:
   - Maps JavaScript API
   - Places API (if you want to use places search)
   - Geocoding API (if you want to use geocoding)

## Map Functionality

The app includes:
- Interactive Google Maps with custom plant markers
- Popup information windows when clicking on a plant marker
- Zoom in/out controls
- Map centering button

## Sample Plant Data

The application comes with 20 sample plant entries around Lahore, Pakistan, including:
- Plant name and scientific name
- Description
- Image
- Location coordinates
- Nearby landmark

## Contributing

Feel free to submit issues and enhancement requests.

## License

This project is licensed under the MIT License.

## Troubleshooting Map Markers

If you're experiencing issues with map markers not displaying:

1. Check your Google Maps API key:
   - Make sure it's correctly added to the `.env` file as `VITE_GOOGLE_MAPS_API_KEY=your_key_here`
   - Verify that the API key has the Maps JavaScript API enabled
   - Ensure your API key doesn't have domain restrictions that would block localhost

2. Check the browser console for errors:
   - Open your browser's developer tools (F12 or right-click → Inspect)
   - Look for any errors related to Google Maps

3. Try a direct API key:
   - As a test, you can directly add your API key in the `Map.jsx` file:
   ```javascript
   const GOOGLE_MAPS_API_KEY = "your_actual_api_key_here";
   ```

4. Ensure images are loading:
   - The app has fallback mechanisms, but if specific image URLs are failing, you may see missing images
   - Check the Network tab in developer tools to see if any image requests are failing

5. Clear cache and hard reload:
   - Try clearing your browser cache
   - Do a hard reload (Ctrl+Shift+R or Cmd+Shift+R)
