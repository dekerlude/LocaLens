import logging
from typing import List
from pydantic import BaseModel
import feedparser
from datetime import datetime

logger = logging.getLogger(__name__)

class NewsArticle(BaseModel):
    headline: str
    source: str
    published_time: str
    summary: str
    link: str

class NewsProvider:
    """Fetches local news for Chandigarh from RSS feeds."""
    
    def __init__(self):
        # Using Google News RSS for Chandigarh as a reliable fallback
        self.feed_url = "https://news.google.com/rss/search?q=Chandigarh&hl=en-IN&gl=IN&ceid=IN:en"
        
    def get_latest_news(self, limit: int = 5) -> List[NewsArticle]:
        try:
            feed = feedparser.parse(self.feed_url)
            articles = []
            for entry in feed.entries[:limit]:
                # Google News RSS has title like "Headline - Source"
                title_parts = entry.title.rsplit(" - ", 1)
                headline = title_parts[0] if len(title_parts) > 1 else entry.title
                source = title_parts[1] if len(title_parts) > 1 else "Local News"
                
                pub_time = entry.published if hasattr(entry, "published") else datetime.now().isoformat()
                
                articles.append(NewsArticle(
                    headline=headline,
                    source=source,
                    published_time=pub_time,
                    summary="", # Keep summary empty or parse HTML if needed
                    link=entry.link
                ))
            return articles
        except Exception as e:
            logger.error(f"Failed to fetch news: {e}")
            return []
