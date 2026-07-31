import logging
import feedparser
import re
import html
from typing import List
from pydantic import BaseModel
from datetime import datetime
from backend.cache.cache_service import get_cached_data, set_cached_data

logger = logging.getLogger(__name__)

class NewsArticle(BaseModel):
    headline: str
    source: str
    published_time: str
    summary: str
    link: str

class NewsProvider:
    """Provides local news for Chandigarh with API response caching."""

    def __init__(self):
        # Reliable Chandigarh-focused Google News search RSS
        self.feed_url = "https://news.google.com/rss/search?q=Chandigarh&hl=en-IN&gl=IN&ceid=IN:en"
        self.cache_key = "chandigarh_news_articles"
        self.cache_ttl = 900  # Refresh news every 15 minutes (900 seconds)

    def get_latest_news(self, limit: int = 5) -> List[NewsArticle]:
        """Fetch latest news for Chandigarh. Returns cached results if valid."""
        # Try database cache first
        cached_news = get_cached_data(self.cache_key)
        if cached_news:
            logger.info("Returning cached Chandigarh news articles")
            return [NewsArticle(**art) for art in cached_news[:limit]]

        # Fallback to fetching live feed
        try:
            logger.info(f"Fetching live news feed from {self.feed_url}")
            feed = feedparser.parse(self.feed_url)
            articles = []
            
            for entry in feed.entries[:10]:
                title_parts = entry.title.rsplit(" - ", 1)
                headline = title_parts[0] if len(title_parts) > 1 else entry.title
                source = title_parts[1] if len(title_parts) > 1 else "Chandigarh Local News"
                
                pub_time = entry.published if hasattr(entry, "published") else datetime.utcnow().isoformat()
                
                # Fetch summary or default to headline snippet
                summary_text = entry.summary if hasattr(entry, "summary") else ""
                
                # Strip HTML tags and unescape entities
                summary_text = html.unescape(re.sub(r'<[^>]+>', '', summary_text)).strip()
                
                if len(summary_text) > 150:
                    summary_text = summary_text[:147] + "..."
                
                articles.append(NewsArticle(
                    headline=headline,
                    source=source,
                    published_time=pub_time,
                    summary=summary_text,
                    link=entry.link
                ))
            
            if articles:
                # Write to database cache
                set_cached_data(
                    provider="chandigarh_news",
                    cache_key=self.cache_key,
                    data=[art.dict() for art in articles],
                    ttl_seconds=self.cache_ttl
                )
                logger.info(f"Successfully cached {len(articles)} news articles")
            
            return articles[:limit]
            
        except Exception as e:
            logger.error(f"Failed to fetch local news: {e}")
            return []
