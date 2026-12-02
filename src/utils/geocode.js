// Mapbox geocoding is optional. If no token is configured, callers can pass coordinates.
exports.geocodeAddress = async (address) => {
  if (!process.env.MAPBOX_ACCESS_TOKEN) return null;
  const url = new URL(`https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(address)}.json`);
  url.searchParams.set("access_token", process.env.MAPBOX_ACCESS_TOKEN);
  url.searchParams.set("limit", "1");
  const response = await fetch(url);
  if (!response.ok) throw new Error("Location lookup failed");
  const data = await response.json();
  if (!data.features?.length) return null;
  const [longitude, latitude] = data.features[0].center;
  return { type: "Point", coordinates: [longitude, latitude] };
};
