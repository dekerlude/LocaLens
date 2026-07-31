import unittest
from backend.providers.chandigarh_provider import ChandigarhProvider, normalize_chandigarh_query
from backend.providers.chandigarh.population_provider import PopulationProvider
from backend.providers.chandigarh.news_provider import NewsProvider
from backend.providers.chandigarh.maps_provider import MapsProvider
from backend.providers.chandigarh.amenities_provider import AmenitiesProvider
from backend.providers.chandigarh.education_provider import EducationProvider
from backend.providers.chandigarh.healthcare_provider import HealthcareProvider
from backend.providers.chandigarh.transport_provider import TransportProvider

class TestChandigarhProviders(unittest.TestCase):

    def test_normalize_query(self):
        self.assertEqual(normalize_chandigarh_query("sec 17"), "Sector 17")
        self.assertEqual(normalize_chandigarh_query("S17"), "Sector 17")
        self.assertEqual(normalize_chandigarh_query("sector17"), "Sector 17")
        self.assertEqual(normalize_chandigarh_query("sector 17"), "Sector 17")
        self.assertEqual(normalize_chandigarh_query("manimajra"), "manimajra")

    def test_chandigarh_provider_search(self):
        provider = ChandigarhProvider()
        
        # Test variations for Sector 17
        for q in ["Sector 17", "sec 17", "S17", "sector17"]:
            results = provider.search(q)
            self.assertTrue(len(results) > 0)
            self.assertEqual(results[0].name, "Sector 17")
            self.assertEqual(results[0].city, "Chandigarh")
            self.assertEqual(results[0].location_id, "chd_Sector_17")
            
        # Test major locality
        results = provider.search("manimajra")
        self.assertTrue(len(results) > 0)
        self.assertEqual(results[0].name, "Manimajra")

    def test_population_provider(self):
        prov = PopulationProvider()
        
        # Sector 17
        details = prov.get_population_details("Sector 17")
        self.assertIsNotNone(details)
        self.assertEqual(details.population, 1500)
        self.assertEqual(details.population_status, "exact")
        self.assertEqual(details.ward, "5")
        self.assertEqual(details.admin_region, "North")

        # Non-existent
        details_null = prov.get_population_details("NonExistentSector999")
        self.assertIsNone(details_null)

    def test_news_provider(self):
        prov = NewsProvider()
        articles = prov.get_latest_news(limit=2)
        self.assertIsInstance(articles, list)

    def test_maps_provider(self):
        prov = MapsProvider()
        # With no API key in test environment, should fallback to openstreetmap
        details = prov.get_map_details(30.7408, 76.7827, "Sector 17")
        self.assertIn("embed_url", details)
        self.assertTrue("openstreetmap" in details["embed_url"] or "google" in details["embed_url"])

    def test_amenities_provider(self):
        prov = AmenitiesProvider()
        details = prov.get_amenities("Sector 17")
        self.assertIn("parking", details)
        self.assertIn("hospitals", details)
        self.assertIn("schools", details)
        self.assertTrue(len(details["hospitals"]) > 0)

    def test_education_healthcare_transport(self):
        edu = EducationProvider()
        hc = HealthcareProvider()
        trans = TransportProvider()
        
        e_det = edu.get_education_details("Sector 17")
        h_det = hc.get_healthcare_details("Sector 17")
        t_det = trans.get_transport_details("Sector 17")
        
        self.assertIn("schools", e_det)
        self.assertIn("hospitals", h_det)
        self.assertIn("transit_stops", t_det)

if __name__ == '__main__':
    unittest.main()
