"""Parallel website scraper for 30-second analysis"""

import asyncio
import aiohttp
from bs4 import BeautifulSoup
from typing import Dict, List, Any, Optional, Set
import re
from urllib.parse import urljoin, urlparse
import logging
from playwright.async_api import async_playwright
import time

logger = logging.getLogger(__name__)


class ParallelScraper:
    """High-performance parallel website scraper"""
    
    def __init__(self, config: Optional[Dict[str, Any]] = None):
        self.config = config or self._default_config()
        self.session = None
        self.playwright = None
        self.browser = None
        
    def _default_config(self) -> Dict[str, Any]:
        return {
            "max_concurrent_requests": 10,
            "timeout": 5,  # seconds per request
            "user_agent": "Mozilla/5.0 (AI Blueprint Builder) Chrome/120.0.0.0",
            "use_playwright_for_js": True,
            "cache_enabled": True
        }
    
    async def __aenter__(self):
        self.session = aiohttp.ClientSession(
            headers={"User-Agent": self.config["user_agent"]}
        )
        if self.config["use_playwright_for_js"]:
            self.playwright = await async_playwright().start()
            self.browser = await self.playwright.chromium.launch(headless=True)
        return self
    
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        if self.session:
            await self.session.close()
        if self.browser:
            await self.browser.close()
        if self.playwright:
            await self.playwright.stop()
    
    async def scrape_main_page(self, url: str) -> Dict[str, Any]:
        """Scrape main page with JS rendering support"""
        try:
            if self.config["use_playwright_for_js"]:
                return await self._scrape_with_playwright(url)
            else:
                return await self._scrape_with_aiohttp(url)
        except Exception as e:
            logger.error(f"Failed to scrape main page {url}: {e}")
            return {"error": str(e), "url": url}
    
    async def _scrape_with_playwright(self, url: str) -> Dict[str, Any]:
        """Use Playwright for JavaScript-heavy sites"""
        page = await self.browser.new_page()
        try:
            await page.goto(url, wait_until="networkidle", timeout=5000)
            
            # Extract all relevant data in parallel
            content = await asyncio.gather(
                page.content(),
                page.title(),
                page.evaluate("() => document.querySelector('meta[name=description]')?.content || ''"),
                page.evaluate("() => Array.from(document.querySelectorAll('h1, h2, h3')).map(h => h.textContent.trim())"),
                page.evaluate("() => Array.from(document.querySelectorAll('a')).map(a => ({text: a.textContent.trim(), href: a.href}))"),
                page.evaluate("() => Array.from(document.querySelectorAll('img')).map(img => ({src: img.src, alt: img.alt}))"),
                return_exceptions=True
            )
            
            soup = BeautifulSoup(content[0], 'html.parser')
            
            return {
                "url": url,
                "title": content[1],
                "description": content[2],
                "headings": content[3] if not isinstance(content[3], Exception) else [],
                "links": content[4] if not isinstance(content[4], Exception) else [],
                "images": content[5] if not isinstance(content[5], Exception) else [],
                "text_content": self._extract_text_content(soup),
                "structured_data": self._extract_structured_data(soup)
            }
        finally:
            await page.close()
    
    async def _scrape_with_aiohttp(self, url: str) -> Dict[str, Any]:
        """Fast scraping for static sites"""
        async with self.session.get(url, timeout=self.config["timeout"]) as response:
            html = await response.text()
            soup = BeautifulSoup(html, 'html.parser')
            
            return {
                "url": url,
                "title": soup.title.string if soup.title else "",
                "description": self._get_meta_description(soup),
                "headings": [h.text.strip() for h in soup.find_all(['h1', 'h2', 'h3'])],
                "links": self._extract_links(soup, url),
                "images": self._extract_images(soup, url),
                "text_content": self._extract_text_content(soup),
                "structured_data": self._extract_structured_data(soup)
            }
    
    async def scrape_subpages(self, url: str, limit: int = 5) -> List[Dict[str, Any]]:
        """Scrape multiple subpages in parallel"""
        # First get links from main page
        main_page = await self.scrape_main_page(url)
        if "error" in main_page:
            return []
        
        # Extract relevant subpage URLs
        base_domain = urlparse(url).netloc
        subpage_urls = []
        
        for link in main_page.get("links", []):
            href = link.get("href", "") if isinstance(link, dict) else ""
            if href and urlparse(href).netloc == base_domain:
                if any(keyword in href.lower() for keyword in ['service', 'product', 'about', 'contact', 'pricing']):
                    subpage_urls.append(href)
        
        # Limit and scrape in parallel
        subpage_urls = list(set(subpage_urls))[:limit]
        
        tasks = [self._scrape_with_aiohttp(url) for url in subpage_urls]
        results = await asyncio.gather(*tasks, return_exceptions=True)
        
        return [r for r in results if not isinstance(r, Exception) and "error" not in r]
    
    async def scrape_contact_info(self, url: str) -> Dict[str, Any]:
        """Extract contact information from website"""
        contact_patterns = {
            "email": r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}',
            "phone": r'[\+]?[(]?[0-9]{1,3}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,4}[-\s\.]?[0-9]{1,9}',
            "address": r'\d+\s+[\w\s]+(?:street|st|avenue|ave|road|rd|boulevard|blvd|lane|ln|drive|dr)',
        }
        
        # Try to find contact page
        contact_urls = await self._find_contact_pages(url)
        
        all_contact_info = {
            "emails": set(),
            "phones": set(),
            "addresses": set(),
            "social_media": {},
            "contact_forms": []
        }
        
        # Scrape contact pages in parallel
        tasks = [self._extract_contact_from_page(cu, contact_patterns) for cu in contact_urls[:3]]
        results = await asyncio.gather(*tasks, return_exceptions=True)
        
        for result in results:
            if isinstance(result, dict) and "error" not in result:
                all_contact_info["emails"].update(result.get("emails", []))
                all_contact_info["phones"].update(result.get("phones", []))
                all_contact_info["addresses"].update(result.get("addresses", []))
                all_contact_info["social_media"].update(result.get("social_media", {}))
                all_contact_info["contact_forms"].extend(result.get("contact_forms", []))
        
        # Convert sets to lists for JSON serialization
        return {
            "emails": list(all_contact_info["emails"]),
            "phones": list(all_contact_info["phones"]),
            "addresses": list(all_contact_info["addresses"]),
            "social_media": all_contact_info["social_media"],
            "contact_forms": all_contact_info["contact_forms"]
        }
    
    async def scrape_pricing_page(self, url: str) -> Dict[str, Any]:
        """Extract pricing information"""
        pricing_urls = await self._find_pricing_pages(url)
        
        all_pricing_data = {
            "plans": [],
            "prices": [],
            "features": {},
            "currency": None
        }
        
        for pricing_url in pricing_urls[:2]:  # Check top 2 pricing pages
            try:
                if self.config["use_playwright_for_js"]:
                    pricing_data = await self._extract_pricing_with_js(pricing_url)
                else:
                    pricing_data = await self._extract_pricing_static(pricing_url)
                
                all_pricing_data["plans"].extend(pricing_data.get("plans", []))
                all_pricing_data["prices"].extend(pricing_data.get("prices", []))
                all_pricing_data["features"].update(pricing_data.get("features", {}))
                if pricing_data.get("currency"):
                    all_pricing_data["currency"] = pricing_data["currency"]
                    
            except Exception as e:
                logger.error(f"Failed to extract pricing from {pricing_url}: {e}")
        
        return all_pricing_data
    
    async def scrape_about_page(self, url: str) -> Dict[str, Any]:
        """Extract business information from about page"""
        about_urls = await self._find_about_pages(url)
        
        business_info = {
            "company_name": None,
            "mission": None,
            "values": [],
            "team_size": None,
            "founded": None,
            "location": None,
            "industry": None
        }
        
        for about_url in about_urls[:2]:
            try:
                page_data = await self._scrape_with_aiohttp(about_url)
                extracted_info = self._extract_business_info(page_data)
                
                # Merge extracted info
                for key, value in extracted_info.items():
                    if value and not business_info.get(key):
                        business_info[key] = value
                        
            except Exception as e:
                logger.error(f"Failed to extract about info from {about_url}: {e}")
        
        return business_info
    
    # Helper methods
    
    def _extract_text_content(self, soup: BeautifulSoup) -> str:
        """Extract clean text content from HTML"""
        # Remove script and style elements
        for script in soup(["script", "style"]):
            script.decompose()
        
        text = soup.get_text(separator=' ', strip=True)
        # Clean up whitespace
        text = ' '.join(text.split())
        return text[:5000]  # Limit text length
    
    def _extract_structured_data(self, soup: BeautifulSoup) -> Dict[str, Any]:
        """Extract JSON-LD and other structured data"""
        structured_data = {}
        
        # Look for JSON-LD
        json_ld_scripts = soup.find_all('script', type='application/ld+json')
        for script in json_ld_scripts:
            try:
                import json
                data = json.loads(script.string)
                if isinstance(data, dict):
                    structured_data.update(data)
            except:
                pass
        
        return structured_data
    
    def _get_meta_description(self, soup: BeautifulSoup) -> str:
        """Extract meta description"""
        meta = soup.find('meta', attrs={'name': 'description'})
        return meta.get('content', '') if meta else ''
    
    def _extract_links(self, soup: BeautifulSoup, base_url: str) -> List[Dict[str, str]]:
        """Extract all links with absolute URLs"""
        links = []
        for link in soup.find_all('a', href=True):
            href = urljoin(base_url, link['href'])
            text = link.get_text(strip=True)
            if text and href:
                links.append({"text": text, "href": href})
        return links
    
    def _extract_images(self, soup: BeautifulSoup, base_url: str) -> List[Dict[str, str]]:
        """Extract image information"""
        images = []
        for img in soup.find_all('img'):
            src = img.get('src')
            if src:
                src = urljoin(base_url, src)
                images.append({
                    "src": src,
                    "alt": img.get('alt', ''),
                    "title": img.get('title', '')
                })
        return images
    
    async def _find_contact_pages(self, url: str) -> List[str]:
        """Find potential contact pages"""
        base_url = url.rstrip('/')
        common_paths = ['/contact', '/contact-us', '/get-in-touch', '/reach-us']
        
        potential_urls = [base_url + path for path in common_paths]
        potential_urls.append(url)  # Include main page
        
        return potential_urls
    
    async def _find_pricing_pages(self, url: str) -> List[str]:
        """Find potential pricing pages"""
        base_url = url.rstrip('/')
        common_paths = ['/pricing', '/plans', '/price', '/cost', '/rates', '/packages']
        
        potential_urls = [base_url + path for path in common_paths]
        potential_urls.append(url)  # Include main page
        
        return potential_urls
    
    async def _find_about_pages(self, url: str) -> List[str]:
        """Find potential about pages"""
        base_url = url.rstrip('/')
        common_paths = ['/about', '/about-us', '/company', '/who-we-are', '/our-story']
        
        potential_urls = [base_url + path for path in common_paths]
        
        return potential_urls
    
    async def _extract_contact_from_page(self, url: str, patterns: Dict[str, str]) -> Dict[str, Any]:
        """Extract contact information from a specific page"""
        try:
            page_data = await self._scrape_with_aiohttp(url)
            text_content = page_data.get("text_content", "")
            
            contact_info = {
                "emails": set(re.findall(patterns["email"], text_content)),
                "phones": set(re.findall(patterns["phone"], text_content)),
                "addresses": set(re.findall(patterns["address"], text_content, re.IGNORECASE)),
                "social_media": self._extract_social_media(page_data.get("links", [])),
                "contact_forms": self._find_contact_forms(page_data)
            }
            
            return contact_info
        except Exception as e:
            logger.error(f"Failed to extract contact from {url}: {e}")
            return {"error": str(e)}
    
    def _extract_social_media(self, links: List[Dict[str, str]]) -> Dict[str, str]:
        """Extract social media links"""
        social_patterns = {
            "facebook": r'facebook\.com',
            "twitter": r'twitter\.com|x\.com',
            "linkedin": r'linkedin\.com',
            "instagram": r'instagram\.com',
            "youtube": r'youtube\.com'
        }
        
        social_links = {}
        for link in links:
            href = link.get("href", "")
            for platform, pattern in social_patterns.items():
                if re.search(pattern, href, re.IGNORECASE):
                    social_links[platform] = href
                    break
        
        return social_links
    
    def _find_contact_forms(self, page_data: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Detect contact forms on page"""
        # This would need more sophisticated form detection
        # For now, just check if common form elements exist
        forms = []
        text = page_data.get("text_content", "").lower()
        
        if any(term in text for term in ['contact form', 'get in touch', 'send message', 'submit']):
            forms.append({
                "type": "contact_form",
                "url": page_data.get("url"),
                "detected": True
            })
        
        return forms
    
    async def _extract_pricing_with_js(self, url: str) -> Dict[str, Any]:
        """Extract pricing using Playwright for dynamic content"""
        page = await self.browser.new_page()
        try:
            await page.goto(url, wait_until="networkidle", timeout=5000)
            
            # Extract pricing data using JavaScript
            pricing_data = await page.evaluate("""
                () => {
                    const priceRegex = /[$£€]\s*\d+(?:[,.]\d{1,2})?/g;
                    const allText = document.body.innerText;
                    const prices = allText.match(priceRegex) || [];
                    
                    // Look for pricing cards or tables
                    const pricingElements = document.querySelectorAll(
                        '.pricing-card, .price-box, .plan, [class*="pricing"], [class*="price"]'
                    );
                    
                    const plans = [];
                    pricingElements.forEach(el => {
                        const planName = el.querySelector('h2, h3, .plan-name, .title')?.textContent?.trim();
                        const price = el.textContent.match(priceRegex)?.[0];
                        const features = Array.from(el.querySelectorAll('li, .feature'))
                            .map(f => f.textContent.trim());
                        
                        if (planName || price) {
                            plans.push({ name: planName, price, features });
                        }
                    });
                    
                    return { prices, plans };
                }
            """)
            
            # Detect currency
            currency = "USD"  # Default
            if pricing_data["prices"]:
                first_price = pricing_data["prices"][0]
                if "£" in first_price:
                    currency = "GBP"
                elif "€" in first_price:
                    currency = "EUR"
            
            pricing_data["currency"] = currency
            return pricing_data
            
        finally:
            await page.close()
    
    async def _extract_pricing_static(self, url: str) -> Dict[str, Any]:
        """Extract pricing from static HTML"""
        page_data = await self._scrape_with_aiohttp(url)
        text = page_data.get("text_content", "")
        
        # Extract prices
        price_regex = r'[$£€]\s*\d+(?:[,.]\d{1,2})?'
        prices = re.findall(price_regex, text)
        
        # Try to extract plan names and features
        # This is a simplified version
        plans = []
        
        return {
            "prices": prices,
            "plans": plans,
            "currency": self._detect_currency(prices)
        }
    
    def _detect_currency(self, prices: List[str]) -> str:
        """Detect currency from price strings"""
        if not prices:
            return "USD"
        
        first_price = prices[0]
        if "£" in first_price:
            return "GBP"
        elif "€" in first_price:
            return "EUR"
        else:
            return "USD"
    
    def _extract_business_info(self, page_data: Dict[str, Any]) -> Dict[str, Any]:
        """Extract business information from about page"""
        text = page_data.get("text_content", "")
        
        info = {
            "company_name": page_data.get("title", "").split("|")[0].strip(),
            "mission": self._find_mission_statement(text),
            "values": self._extract_values(text),
            "founded": self._extract_founded_year(text),
            "location": self._extract_headquarters(text)
        }
        
        return info
    
    def _find_mission_statement(self, text: str) -> Optional[str]:
        """Extract mission statement"""
        mission_patterns = [
            r'[Oo]ur mission[:\s]+([^.]+\.[^.]+\.)',
            r'[Mm]ission[:\s]+([^.]+\.[^.]+\.)',
            r'[Ww]e believe[:\s]+([^.]+\.[^.]+\.)'
        ]
        
        for pattern in mission_patterns:
            match = re.search(pattern, text)
            if match:
                return match.group(1).strip()
        
        return None
    
    def _extract_values(self, text: str) -> List[str]:
        """Extract company values"""
        values = []
        
        # Look for values section
        values_match = re.search(r'[Oo]ur [Vv]alues[:\s]+([^.]+)', text)
        if values_match:
            values_text = values_match.group(1)
            # Simple extraction - could be improved
            values = [v.strip() for v in values_text.split(',')]
        
        return values[:5]  # Limit to 5 values
    
    def _extract_founded_year(self, text: str) -> Optional[int]:
        """Extract founding year"""
        year_patterns = [
            r'[Ff]ounded in (\d{4})',
            r'[Ee]stablished in (\d{4})',
            r'[Ss]ince (\d{4})'
        ]
        
        for pattern in year_patterns:
            match = re.search(pattern, text)
            if match:
                return int(match.group(1))
        
        return None
    
    def _extract_headquarters(self, text: str) -> Optional[str]:
        """Extract headquarters location"""
        hq_patterns = [
            r'[Hh]eadquartered in ([^,.]+(?:,\s*[^,.]+)?)',
            r'[Bb]ased in ([^,.]+(?:,\s*[^,.]+)?)',
            r'[Ll]ocated in ([^,.]+(?:,\s*[^,.]+)?)'
        ]
        
        for pattern in hq_patterns:
            match = re.search(pattern, text)
            if match:
                return match.group(1).strip()
        
        return None