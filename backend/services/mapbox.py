"""
Mapbox service for geocoding and location-based queries.
"""
import os
import httpx

MAPBOX_TOKEN = os.getenv("MAPBOX_API_KEY")
MAPBOX_API_URL = "https://api.mapbox.com"

async def search_neighborhoods(query: str) -> list[dict]:
    """
    Search for neighborhoods using Mapbox Geocoding API.
    """
    if not MAPBOX_TOKEN:
        return []

    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(
                f"{MAPBOX_API_URL}/geocoding/v5/mapbox.places/{query}.json",
                params={
                    "access_token": MAPBOX_TOKEN,
                    "limit": 5,
                    "country": "us",
                },
                timeout=5.0,
            )
            response.raise_for_status()
            data = response.json()

            results = []
            for feature in data.get("features", []):
                results.append({
                    "name": feature.get("text"),
                    "place_name": feature.get("place_name"),
                    "latitude": feature["geometry"]["coordinates"][1],
                    "longitude": feature["geometry"]["coordinates"][0],
                    "center": feature.get("geometry", {}).get("type") == "Point",
                })
            return results
        except Exception as e:
            print(f"Mapbox API error: {str(e)}")
            return []
