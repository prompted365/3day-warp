"""Web scraping modules for fast website analysis"""

from .web_scraper import WebScraper
from .parallel_scraper import ParallelScraper
from .content_extractor import ContentExtractor

__all__ = ["WebScraper", "ParallelScraper", "ContentExtractor"]