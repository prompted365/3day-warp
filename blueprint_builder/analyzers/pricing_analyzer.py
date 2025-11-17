"""Pricing detection and analysis for service offerings"""

import re
import asyncio
from typing import Dict, List, Any, Optional, Tuple
import logging
from statistics import mean, median

logger = logging.getLogger(__name__)


class PricingAnalyzer:
    """Analyzes and structures pricing information from websites"""
    
    def __init__(self):
        self.price_patterns = self._initialize_price_patterns()
        self.pricing_models = self._initialize_pricing_models()
        self.currency_symbols = self._initialize_currency_symbols()
        
    def _initialize_price_patterns(self) -> List[Tuple[str, str]]:
        """Initialize regex patterns for price detection"""
        return [
            # Standard price formats
            (r'[$£€]\s*([0-9]{1,6}(?:[,.]\d{3})*(?:[.]\d{1,2})?)', 'standard'),
            (r'([0-9]{1,6}(?:[,.]\d{3})*(?:[.]\d{1,2})?)\s*[$£€]', 'suffix'),
            
            # Price ranges
            (r'[$£€]\s*([0-9]+)\s*[-–]\s*[$£€]?\s*([0-9]+)', 'range'),
            (r'([0-9]+)\s*[$£€]\s*[-–]\s*([0-9]+)\s*[$£€]', 'range_suffix'),
            
            # Starting/From prices
            (r'(?:from|starting at|as low as)\s*[$£€]\s*([0-9]+(?:[,.]\d{3})*(?:[.]\d{1,2})?)', 'starting'),
            
            # Per unit pricing
            (r'[$£€]\s*([0-9]+(?:[.]\d{1,2})?)\s*(?:per|/)\s*(hour|hr|day|week|month|year|visit|service|job)', 'per_unit'),
            
            # Monthly/Annual pricing
            (r'[$£€]\s*([0-9]+(?:[.]\d{1,2})?)\s*(?:/mo|/month|monthly|per month)', 'monthly'),
            (r'[$£€]\s*([0-9]+(?:[,.]\d{3})*(?:[.]\d{1,2})?)\s*(?:/yr|/year|yearly|annually|per year)', 'annual'),
            
            # Percentage discounts
            (r'([0-9]+)\s*%\s*(?:off|discount|savings)', 'discount_percentage'),
            (r'save\s*(?:up to)?\s*([0-9]+)\s*%', 'savings_percentage'),
            
            # Dollar discounts
            (r'[$£€]\s*([0-9]+)\s*(?:off|discount|savings)', 'discount_amount'),
            (r'save\s*[$£€]\s*([0-9]+)', 'savings_amount'),
            
            # Free offers
            (r'free\s+(?:consultation|estimate|quote|inspection|diagnosis|evaluation)', 'free_service'),
            
            # Package pricing
            (r'([0-9]+)\s*(?:services?|items?|sessions?)\s*for\s*[$£€]\s*([0-9]+(?:[,.]\d{3})*(?:[.]\d{1,2})?)', 'package'),
            
            # Written prices
            (r'(?:one|two|three|four|five|ten|twenty|fifty|hundred)\s+(?:dollars|pounds|euros)', 'written')
        ]
    
    def _initialize_pricing_models(self) -> Dict[str, Dict[str, Any]]:
        """Initialize common pricing model patterns"""
        return {
            "hourly": {
                "keywords": ["per hour", "/hr", "hourly rate", "hour minimum"],
                "typical_range": {"min": 50, "max": 500},
                "industries": ["legal", "plumbing", "electrical", "cleaning", "tutoring"]
            },
            "flat_rate": {
                "keywords": ["flat rate", "fixed price", "one-time fee", "project price"],
                "typical_range": {"min": 100, "max": 10000},
                "industries": ["roofing", "photography", "web_design"]
            },
            "subscription": {
                "keywords": ["monthly", "annual", "subscription", "membership", "/mo", "/month"],
                "typical_range": {"min": 10, "max": 500},
                "industries": ["fitness", "software", "maintenance", "pest_control"]
            },
            "tiered": {
                "keywords": ["basic", "standard", "premium", "bronze", "silver", "gold", "starter", "pro", "enterprise"],
                "typical_range": {"min": 0, "max": 1000},
                "industries": ["software", "marketing", "hosting"]
            },
            "per_visit": {
                "keywords": ["per visit", "per appointment", "per session", "each visit"],
                "typical_range": {"min": 50, "max": 500},
                "industries": ["medical", "dental", "beauty", "therapy"]
            },
            "custom_quote": {
                "keywords": ["quote", "estimate", "custom pricing", "contact for price", "varies", "depends"],
                "typical_range": {"min": 0, "max": 0},
                "industries": ["construction", "landscaping", "custom_work"]
            },
            "value_pricing": {
                "keywords": ["value", "results-based", "performance", "success fee"],
                "typical_range": {"min": 0, "max": 0},
                "industries": ["legal", "consulting", "real_estate"]
            }
        }
    
    def _initialize_currency_symbols(self) -> Dict[str, str]:
        """Initialize currency symbol mappings"""
        return {
            "$": "USD",
            "£": "GBP",
            "€": "EUR",
            "¥": "JPY",
            "C$": "CAD",
            "A$": "AUD",
            "R$": "BRL"
        }
    
    async def analyze(self, scraped_data: Dict[str, Any]) -> Dict[str, Any]:
        """Analyze scraped data for pricing information"""
        # Run parallel pricing analysis
        analysis_tasks = [
            self._extract_prices(scraped_data),
            self._identify_pricing_model(scraped_data),
            self._analyze_pricing_structure(scraped_data),
            self._extract_discounts_offers(scraped_data),
            self._analyze_value_propositions(scraped_data)
        ]
        
        results = await asyncio.gather(*analysis_tasks)
        
        # Combine and structure results
        pricing_data = {
            "prices": results[0]["prices"],
            "currency": results[0]["currency"],
            "pricing_model": results[1],
            "pricing_structure": results[2],
            "discounts_offers": results[3],
            "value_propositions": results[4],
            "price_transparency": self._calculate_transparency_score(results),
            "competitive_positioning": self._analyze_competitive_positioning(results),
            "recommendations": self._generate_pricing_recommendations(results)
        }
        
        return pricing_data
    
    async def _extract_prices(self, scraped_data: Dict[str, Any]) -> Dict[str, Any]:
        """Extract all price mentions from the website"""
        all_prices = []
        price_contexts = []
        
        # Combine all text sources
        text_sources = self._gather_text_sources(scraped_data)
        
        for source_name, text in text_sources.items():
            for pattern, price_type in self.price_patterns:
                matches = re.finditer(pattern, text, re.IGNORECASE)
                
                for match in matches:
                    # Extract context around the price
                    start = max(0, match.start() - 50)
                    end = min(len(text), match.end() + 50)
                    context = text[start:end].strip()
                    
                    price_info = {
                        "value": match.group(0),
                        "type": price_type,
                        "context": context,
                        "source": source_name,
                        "numeric_value": self._extract_numeric_value(match)
                    }
                    
                    all_prices.append(price_info)
                    price_contexts.append(context)
        
        # Deduplicate and sort prices
        unique_prices = self._deduplicate_prices(all_prices)
        
        # Detect currency
        currency = self._detect_currency(unique_prices)
        
        return {
            "prices": unique_prices,
            "currency": currency,
            "price_count": len(unique_prices),
            "contexts": price_contexts
        }
    
    async def _identify_pricing_model(self, scraped_data: Dict[str, Any]) -> Dict[str, Any]:
        """Identify the pricing model used by the business"""
        text_content = self._combine_text_content(scraped_data)
        
        detected_models = {}
        
        for model_name, model_info in self.pricing_models.items():
            score = 0
            found_keywords = []
            
            for keyword in model_info["keywords"]:
                if keyword.lower() in text_content.lower():
                    score += 1
                    found_keywords.append(keyword)
            
            if score > 0:
                detected_models[model_name] = {
                    "confidence": score / len(model_info["keywords"]),
                    "keywords_found": found_keywords,
                    "typical_range": model_info["typical_range"]
                }
        
        # Determine primary model
        if detected_models:
            primary_model = max(detected_models.items(), key=lambda x: x[1]["confidence"])
            return {
                "primary_model": primary_model[0],
                "confidence": primary_model[1]["confidence"],
                "all_models": detected_models,
                "hybrid": len(detected_models) > 1
            }
        else:
            return {
                "primary_model": "custom_quote",
                "confidence": 0.5,
                "all_models": {},
                "hybrid": False
            }
    
    async def _analyze_pricing_structure(self, scraped_data: Dict[str, Any]) -> Dict[str, Any]:
        """Analyze the structure and tiers of pricing"""
        pricing_data = scraped_data.get("pricing_data", {})
        
        # Look for pricing tables or plans
        plans = await self._extract_pricing_plans(scraped_data)
        
        # Analyze price points
        price_points = await self._extract_price_points(scraped_data)
        
        # Identify pricing tiers
        tiers = self._identify_pricing_tiers(plans, price_points)
        
        return {
            "plans": plans,
            "tiers": tiers,
            "price_points": price_points,
            "has_free_tier": self._has_free_tier(plans),
            "has_enterprise_tier": self._has_enterprise_tier(plans),
            "price_anchoring": self._analyze_price_anchoring(tiers)
        }
    
    async def _extract_discounts_offers(self, scraped_data: Dict[str, Any]) -> Dict[str, Any]:
        """Extract discounts and special offers"""
        text_content = self._combine_text_content(scraped_data)
        
        discounts = {
            "percentage_discounts": [],
            "amount_discounts": [],
            "free_offers": [],
            "limited_time_offers": [],
            "bundle_deals": [],
            "first_time_offers": []
        }
        
        # Extract percentage discounts
        percentage_pattern = r'([0-9]+)\s*%\s*(?:off|discount|savings)'
        for match in re.finditer(percentage_pattern, text_content, re.IGNORECASE):
            discounts["percentage_discounts"].append({
                "value": match.group(1) + "%",
                "context": self._extract_context(text_content, match)
            })
        
        # Extract free offers
        free_pattern = r'free\s+([a-z\s]+)(?:consultation|estimate|quote|inspection|evaluation|trial)'
        for match in re.finditer(free_pattern, text_content, re.IGNORECASE):
            discounts["free_offers"].append({
                "offer": match.group(0),
                "type": match.group(1).strip()
            })
        
        # Extract limited time offers
        limited_patterns = [
            r'limited\s*time\s*offer',
            r'expires?\s*(?:on|in|soon)',
            r'offer\s*ends',
            r'(?:today|this week|this month)\s*only'
        ]
        
        for pattern in limited_patterns:
            if re.search(pattern, text_content, re.IGNORECASE):
                discounts["limited_time_offers"].append({
                    "detected": True,
                    "pattern": pattern
                })
        
        # Extract bundle deals
        bundle_pattern = r'([0-9]+)\s*(?:services?|items?)\s*for\s*(?:the price of|only)?\s*[$£€]?\s*([0-9]+)'
        for match in re.finditer(bundle_pattern, text_content, re.IGNORECASE):
            discounts["bundle_deals"].append({
                "quantity": match.group(1),
                "price": match.group(2),
                "context": self._extract_context(text_content, match)
            })
        
        # Extract first-time customer offers
        first_time_patterns = [
            r'new\s*(?:customer|client)\s*(?:special|offer|discount)',
            r'first\s*(?:time|visit)\s*(?:special|offer|discount)',
            r'(?:special|offer|discount)\s*for\s*new\s*(?:customers?|clients?)'
        ]
        
        for pattern in first_time_patterns:
            matches = re.finditer(pattern, text_content, re.IGNORECASE)
            for match in matches:
                discounts["first_time_offers"].append({
                    "offer": match.group(0),
                    "context": self._extract_context(text_content, match)
                })
        
        # Calculate offer score
        total_offers = sum(len(v) if isinstance(v, list) else 0 for v in discounts.values())
        discounts["offer_score"] = min(total_offers / 10.0, 1.0)  # Normalize to 0-1
        
        return discounts
    
    async def _analyze_value_propositions(self, scraped_data: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Extract value propositions related to pricing"""
        text_content = self._combine_text_content(scraped_data)
        
        value_props = []
        
        # Value proposition patterns
        value_patterns = [
            (r'(?:best|lowest|competitive|affordable|fair)\s*(?:prices?|pricing|rates?)', 'price_competitiveness'),
            (r'price\s*match\s*guarantee', 'price_match'),
            (r'no\s*hidden\s*(?:fees|charges|costs)', 'transparency'),
            (r'(?:free|complimentary)\s*(?:shipping|delivery|installation)', 'free_addon'),
            (r'satisfaction\s*guaranteed?|money\s*back\s*guarantee', 'guarantee'),
            (r'(?:flexible|easy)\s*(?:payment|financing)\s*(?:options|plans|available)', 'payment_flexibility'),
            (r'(?:senior|military|student)\s*discount', 'special_discounts'),
            (r'(?:warranty|guarantee)\s*included', 'warranty'),
            (r'pay\s*(?:over\s*time|in\s*installments|monthly)', 'installments'),
            (r'(?:transparent|upfront|honest)\s*pricing', 'transparency')
        ]
        
        for pattern, prop_type in value_patterns:
            matches = re.finditer(pattern, text_content, re.IGNORECASE)
            for match in matches:
                value_props.append({
                    "type": prop_type,
                    "text": match.group(0),
                    "context": self._extract_context(text_content, match)
                })
        
        # Deduplicate by type
        unique_props = {}
        for prop in value_props:
            if prop["type"] not in unique_props:
                unique_props[prop["type"]] = prop
        
        return list(unique_props.values())
    
    def _gather_text_sources(self, scraped_data: Dict[str, Any]) -> Dict[str, str]:
        """Gather all text sources from scraped data"""
        sources = {}
        
        # Main content
        if "main_content" in scraped_data:
            sources["main_page"] = scraped_data["main_content"].get("text_content", "")
        
        # Pricing page
        if "pricing_data" in scraped_data:
            sources["pricing_page"] = str(scraped_data["pricing_data"])
        
        # Subpages
        for i, subpage in enumerate(scraped_data.get("subpages", [])):
            sources[f"subpage_{i}"] = subpage.get("text_content", "")
        
        return sources
    
    def _combine_text_content(self, scraped_data: Dict[str, Any]) -> str:
        """Combine all text content from scraped data"""
        sources = self._gather_text_sources(scraped_data)
        return " ".join(sources.values())
    
    def _extract_numeric_value(self, match) -> Optional[float]:
        """Extract numeric value from regex match"""
        try:
            # Get the numeric part of the match
            numeric_str = re.sub(r'[^0-9.,]', '', match.group(0))
            # Remove thousands separators and convert to float
            numeric_str = numeric_str.replace(',', '')
            return float(numeric_str)
        except:
            return None
    
    def _deduplicate_prices(self, prices: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Remove duplicate prices based on value and context"""
        seen = set()
        unique = []
        
        for price in prices:
            # Create a unique key based on value and partial context
            key = (price["value"], price["context"][:30] if price["context"] else "")
            if key not in seen:
                seen.add(key)
                unique.append(price)
        
        # Sort by numeric value if available
        unique.sort(key=lambda x: x.get("numeric_value", 0) or 0)
        
        return unique
    
    def _detect_currency(self, prices: List[Dict[str, Any]]) -> str:
        """Detect the primary currency used"""
        if not prices:
            return "USD"  # Default
        
        # Count currency symbols
        currency_counts = {}
        for price in prices:
            for symbol, currency in self.currency_symbols.items():
                if symbol in price["value"]:
                    currency_counts[currency] = currency_counts.get(currency, 0) + 1
        
        # Return most common currency
        if currency_counts:
            return max(currency_counts.items(), key=lambda x: x[1])[0]
        
        return "USD"  # Default
    
    async def _extract_pricing_plans(self, scraped_data: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Extract structured pricing plans"""
        plans = []
        
        # Look for common plan names
        plan_names = ["basic", "standard", "premium", "pro", "enterprise", 
                     "starter", "growth", "scale", "bronze", "silver", "gold"]
        
        text_content = self._combine_text_content(scraped_data)
        
        for plan_name in plan_names:
            # Look for plan name followed by price
            pattern = f'{plan_name}\\s*:?\\s*[$£€]\\s*([0-9]+(?:[,.]\\d{{3}})*(?:[.]\\d{{1,2}})?)'
            matches = re.finditer(pattern, text_content, re.IGNORECASE)
            
            for match in matches:
                plans.append({
                    "name": plan_name.title(),
                    "price": match.group(1),
                    "context": self._extract_context(text_content, match)
                })
        
        return plans
    
    async def _extract_price_points(self, scraped_data: Dict[str, Any]) -> List[float]:
        """Extract all numeric price points"""
        prices = await self._extract_prices(scraped_data)
        
        price_points = []
        for price in prices["prices"]:
            if price.get("numeric_value"):
                price_points.append(price["numeric_value"])
        
        return sorted(list(set(price_points)))
    
    def _identify_pricing_tiers(self, plans: List[Dict[str, Any]], 
                               price_points: List[float]) -> List[Dict[str, Any]]:
        """Identify pricing tier structure"""
        if not price_points:
            return []
        
        # Simple tier identification based on price clustering
        tiers = []
        
        if len(price_points) >= 3:
            # Assume 3-tier pricing
            tiers = [
                {"tier": "basic", "price_range": (min(price_points), price_points[len(price_points)//3])},
                {"tier": "standard", "price_range": (price_points[len(price_points)//3], price_points[2*len(price_points)//3])},
                {"tier": "premium", "price_range": (price_points[2*len(price_points)//3], max(price_points))}
            ]
        elif len(price_points) == 2:
            tiers = [
                {"tier": "basic", "price_range": (price_points[0], price_points[0])},
                {"tier": "premium", "price_range": (price_points[1], price_points[1])}
            ]
        elif len(price_points) == 1:
            tiers = [
                {"tier": "single", "price_range": (price_points[0], price_points[0])}
            ]
        
        return tiers
    
    def _has_free_tier(self, plans: List[Dict[str, Any]]) -> bool:
        """Check if there's a free tier or trial"""
        for plan in plans:
            if "free" in plan.get("name", "").lower() or plan.get("price") == "0":
                return True
        return False
    
    def _has_enterprise_tier(self, plans: List[Dict[str, Any]]) -> bool:
        """Check if there's an enterprise tier"""
        enterprise_keywords = ["enterprise", "custom", "contact us", "quote"]
        for plan in plans:
            plan_name = plan.get("name", "").lower()
            if any(keyword in plan_name for keyword in enterprise_keywords):
                return True
        return False
    
    def _analyze_price_anchoring(self, tiers: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Analyze price anchoring strategy"""
        if len(tiers) < 2:
            return {"strategy": "single_price", "anchor": None}
        
        if len(tiers) == 3:
            # Check if middle tier is positioned as best value
            prices = [t["price_range"][1] for t in tiers]
            if prices[1] < (prices[0] + prices[2]) / 2:
                return {"strategy": "goldilocks", "anchor": "middle_tier"}
            else:
                return {"strategy": "premium_push", "anchor": "high_tier"}
        
        return {"strategy": "standard", "anchor": "comparison"}
    
    def _extract_context(self, text: str, match, context_size: int = 100) -> str:
        """Extract context around a regex match"""
        start = max(0, match.start() - context_size)
        end = min(len(text), match.end() + context_size)
        return text[start:end].strip()
    
    def _calculate_transparency_score(self, analysis_results: List[Any]) -> float:
        """Calculate how transparent the pricing is"""
        score = 0.0
        
        # Check for actual prices found
        prices = analysis_results[0]
        if prices["price_count"] > 0:
            score += 0.4
        
        # Check for clear pricing model
        pricing_model = analysis_results[1]
        if pricing_model["confidence"] > 0.7:
            score += 0.2
        
        # Check for pricing structure
        structure = analysis_results[2]
        if structure["plans"] or structure["tiers"]:
            score += 0.2
        
        # Check for value propositions mentioning transparency
        value_props = analysis_results[4]
        if any(vp["type"] == "transparency" for vp in value_props):
            score += 0.2
        
        return round(score, 2)
    
    def _analyze_competitive_positioning(self, analysis_results: List[Any]) -> Dict[str, Any]:
        """Analyze how the business positions its pricing"""
        prices = analysis_results[0]
        discounts = analysis_results[3]
        value_props = analysis_results[4]
        
        positioning = {
            "strategy": "unknown",
            "indicators": []
        }
        
        # Check for value positioning
        value_keywords = [vp for vp in value_props if vp["type"] == "price_competitiveness"]
        if value_keywords:
            positioning["strategy"] = "value"
            positioning["indicators"].append("Emphasizes competitive pricing")
        
        # Check for premium positioning
        if prices["prices"]:
            avg_price = mean([p["numeric_value"] for p in prices["prices"] if p.get("numeric_value")])
            # This would need industry benchmarks for real comparison
            if avg_price > 200:  # Placeholder threshold
                positioning["strategy"] = "premium"
                positioning["indicators"].append("Higher price points")
        
        # Check for discount positioning
        if discounts["offer_score"] > 0.5:
            positioning["strategy"] = "discount"
            positioning["indicators"].append("Multiple discounts and offers")
        
        # Check for transparency positioning
        transparency_props = [vp for vp in value_props if vp["type"] == "transparency"]
        if transparency_props:
            positioning["indicators"].append("Emphasizes pricing transparency")
        
        return positioning
    
    def _generate_pricing_recommendations(self, analysis_results: List[Any]) -> List[Dict[str, str]]:
        """Generate recommendations for pricing optimization"""
        recommendations = []
        
        prices = analysis_results[0]
        pricing_model = analysis_results[1]
        structure = analysis_results[2]
        discounts = analysis_results[3]
        
        # Check if pricing is displayed
        if prices["price_count"] == 0:
            recommendations.append({
                "type": "transparency",
                "priority": "high",
                "recommendation": "Add clear pricing information to improve conversion",
                "reason": "No prices found on website"
            })
        
        # Check pricing model clarity
        if pricing_model["confidence"] < 0.5:
            recommendations.append({
                "type": "clarity",
                "priority": "medium",
                "recommendation": "Clarify pricing model (hourly, flat rate, subscription, etc.)",
                "reason": "Pricing model is unclear"
            })
        
        # Check for tiered pricing
        if not structure["tiers"] and pricing_model["primary_model"] not in ["hourly", "custom_quote"]:
            recommendations.append({
                "type": "structure",
                "priority": "medium",
                "recommendation": "Consider implementing tiered pricing to capture more value",
                "reason": "Single price point limits customer options"
            })
        
        # Check for free consultation/estimate
        if not any("free" in str(offer) for offer in discounts["free_offers"]):
            recommendations.append({
                "type": "lead_generation",
                "priority": "high",
                "recommendation": "Offer free consultation or estimate to reduce barriers",
                "reason": "No free initial offering found"
            })
        
        # Check for payment flexibility
        value_props = analysis_results[4]
        if not any(vp["type"] in ["payment_flexibility", "installments"] for vp in value_props):
            recommendations.append({
                "type": "payment_options",
                "priority": "low",
                "recommendation": "Consider offering payment plans or financing options",
                "reason": "No flexible payment options mentioned"
            })
        
        # Check for guarantees
        if not any(vp["type"] == "guarantee" for vp in value_props):
            recommendations.append({
                "type": "trust_building",
                "priority": "medium",
                "recommendation": "Add satisfaction guarantee or warranty to build trust",
                "reason": "No guarantees found"
            })
        
        return recommendations