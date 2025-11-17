"""Service extraction and analysis using pattern recognition"""

import re
import asyncio
from typing import Dict, List, Any, Tuple
import logging
from collections import Counter

logger = logging.getLogger(__name__)


class ServiceAnalyzer:
    """Analyzes website content to extract services and offerings"""
    
    def __init__(self):
        self.service_patterns = self._initialize_patterns()
        self.industry_keywords = self._initialize_industry_keywords()
        
    def _initialize_patterns(self) -> Dict[str, List[str]]:
        """Initialize service detection patterns"""
        return {
            "plumbing": [
                r'\b(drain|pipe|leak|faucet|toilet|water heater|sewer|plumb)\w*\b',
                r'\b(emergency plumbing|24.?7 plumb|burst pipe)\b',
                r'\b(fixture|installation|repair|maintenance)\b'
            ],
            "hvac": [
                r'\b(heating|cooling|air condition|AC|HVAC|furnace|thermostat)\w*\b',
                r'\b(duct|ventilation|indoor air|temperature control)\b',
                r'\b(maintenance|repair|installation|service)\b'
            ],
            "electrical": [
                r'\b(electrician|electrical|wiring|circuit|outlet|panel|breaker)\w*\b',
                r'\b(lighting|generator|surge protect|electrical repair)\b',
                r'\b(emergency electric|24.?7 electric)\b'
            ],
            "roofing": [
                r'\b(roof|shingle|gutter|flashing|skylight|chimney)\w*\b',
                r'\b(roof repair|roof replacement|roof inspection)\b',
                r'\b(leak|storm damage|hail damage)\b'
            ],
            "legal": [
                r'\b(attorney|lawyer|legal|law firm|counsel)\w*\b',
                r'\b(litigation|contract|estate|divorce|criminal|corporate)\b',
                r'\b(consultation|representation|legal advice)\b'
            ],
            "medical": [
                r'\b(doctor|physician|medical|clinic|hospital|health)\w*\b',
                r'\b(treatment|diagnosis|surgery|emergency|urgent care)\b',
                r'\b(patient|appointment|consultation|medical service)\b'
            ],
            "dental": [
                r'\b(dentist|dental|tooth|teeth|oral)\w*\b',
                r'\b(cleaning|filling|crown|implant|orthodont|braces)\w*\b',
                r'\b(emergency dental|tooth pain|dental care)\b'
            ],
            "automotive": [
                r'\b(auto|car|vehicle|mechanic|automotive)\w*\b',
                r'\b(repair|maintenance|oil change|brake|tire|engine)\w*\b',
                r'\b(diagnostic|inspection|tune.?up)\b'
            ],
            "cleaning": [
                r'\b(clean|maid|janitor|housekeep|sanitiz)\w*\b',
                r'\b(commercial clean|residential clean|deep clean)\b',
                r'\b(carpet|window|pressure wash)\w*\b'
            ],
            "landscaping": [
                r'\b(landscap|lawn|garden|tree|yard)\w*\b',
                r'\b(mowing|trimming|pruning|mulch|irrigation)\w*\b',
                r'\b(landscape design|hardscape|outdoor)\b'
            ],
            "pest_control": [
                r'\b(pest|exterminator|termite|rodent|insect)\w*\b',
                r'\b(pest control|fumigation|inspection|treatment)\b',
                r'\b(ant|roach|bed bug|mosquito|wildlife)\w*\b'
            ],
            "home_security": [
                r'\b(security|alarm|surveillance|camera|monitor)\w*\b',
                r'\b(home security|business security|access control)\b',
                r'\b(installation|monitoring|emergency response)\b'
            ],
            "financial": [
                r'\b(accountant|tax|financial|bookkeep|CPA)\w*\b',
                r'\b(tax preparation|audit|payroll|consulting)\b',
                r'\b(financial planning|investment|retirement)\b'
            ],
            "insurance": [
                r'\b(insurance|policy|coverage|claim|premium)\w*\b',
                r'\b(auto insurance|home insurance|life insurance|health insurance)\b',
                r'\b(quote|agent|broker|liability)\w*\b'
            ],
            "real_estate": [
                r'\b(real estate|realtor|property|home|house)\w*\b',
                r'\b(buy|sell|rent|lease|listing|mortgage)\w*\b',
                r'\b(residential|commercial|investment property)\b'
            ],
            "fitness": [
                r'\b(gym|fitness|trainer|workout|exercise)\w*\b',
                r'\b(personal train|group class|yoga|pilates|crossfit)\w*\b',
                r'\b(membership|nutrition|wellness)\b'
            ],
            "beauty": [
                r'\b(salon|spa|beauty|hair|nail|makeup)\w*\b',
                r'\b(haircut|color|style|manicure|pedicure|facial)\w*\b',
                r'\b(appointment|treatment|service)\b'
            ],
            "education": [
                r'\b(tutor|teacher|education|learn|train)\w*\b',
                r'\b(course|class|lesson|workshop|seminar)\w*\b',
                r'\b(online|certification|skill|development)\b'
            ],
            "catering": [
                r'\b(cater|food service|event|party|wedding)\w*\b',
                r'\b(menu|buffet|plated|cocktail|corporate)\w*\b',
                r'\b(delivery|setup|service|staff)\w*\b'
            ],
            "photography": [
                r'\b(photo|photographer|picture|portrait|shoot)\w*\b',
                r'\b(wedding|event|headshot|commercial|real estate)\s+photo\w*\b',
                r'\b(session|package|editing|print)\w*\b'
            ]
        }
    
    def _initialize_industry_keywords(self) -> Dict[str, List[str]]:
        """Initialize industry-specific keywords for better classification"""
        return {
            "emergency_services": ["24/7", "emergency", "urgent", "immediate", "on-call", "after hours"],
            "professional_services": ["consultation", "assessment", "evaluation", "analysis", "review"],
            "maintenance_services": ["preventive", "routine", "scheduled", "annual", "inspection"],
            "installation_services": ["install", "setup", "configure", "deploy", "implement"],
            "repair_services": ["fix", "repair", "restore", "troubleshoot", "diagnose"]
        }
    
    async def analyze(self, scraped_data: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Analyze scraped data to extract services"""
        # Combine all text content
        all_text = self._combine_text_content(scraped_data)
        
        # Run parallel analysis
        analysis_tasks = [
            self._detect_primary_services(all_text),
            self._extract_service_descriptions(scraped_data),
            self._analyze_service_categories(all_text),
            self._extract_service_features(scraped_data)
        ]
        
        results = await asyncio.gather(*analysis_tasks)
        
        # Combine and structure results
        services = self._structure_services(
            primary_services=results[0],
            descriptions=results[1],
            categories=results[2],
            features=results[3]
        )
        
        return services
    
    def _combine_text_content(self, scraped_data: Dict[str, Any]) -> str:
        """Combine all text content from scraped data"""
        text_parts = []
        
        # Main page content
        if "main_content" in scraped_data:
            text_parts.append(scraped_data["main_content"].get("text_content", ""))
            text_parts.extend(scraped_data["main_content"].get("headings", []))
        
        # Subpages content
        for subpage in scraped_data.get("subpages", []):
            text_parts.append(subpage.get("text_content", ""))
            text_parts.extend(subpage.get("headings", []))
        
        # About page content
        if "about_data" in scraped_data:
            text_parts.append(str(scraped_data["about_data"]))
        
        return " ".join(text_parts).lower()
    
    async def _detect_primary_services(self, text: str) -> List[Tuple[str, float]]:
        """Detect primary service categories using pattern matching"""
        service_scores = {}
        
        for service_type, patterns in self.service_patterns.items():
            score = 0
            matches = 0
            
            for pattern in patterns:
                found = re.findall(pattern, text, re.IGNORECASE)
                matches += len(found)
                score += len(found) * (2 if service_type in text else 1)
            
            if matches > 0:
                service_scores[service_type] = score / max(1, len(patterns))
        
        # Sort by score and return top services
        sorted_services = sorted(service_scores.items(), key=lambda x: x[1], reverse=True)
        return sorted_services[:5]  # Top 5 services
    
    async def _extract_service_descriptions(self, scraped_data: Dict[str, Any]) -> List[Dict[str, str]]:
        """Extract service descriptions from headings and content"""
        descriptions = []
        
        # Look for service-related headings
        service_keywords = ["service", "offer", "provide", "specialize", "expert", "solution"]
        
        # Check main content
        if "main_content" in scraped_data:
            headings = scraped_data["main_content"].get("headings", [])
            for i, heading in enumerate(headings):
                if any(keyword in heading.lower() for keyword in service_keywords):
                    descriptions.append({
                        "heading": heading,
                        "type": "primary",
                        "source": "main_page"
                    })
        
        # Check subpages
        for subpage in scraped_data.get("subpages", []):
            headings = subpage.get("headings", [])
            for heading in headings:
                if any(keyword in heading.lower() for keyword in service_keywords):
                    descriptions.append({
                        "heading": heading,
                        "type": "secondary",
                        "source": subpage.get("url", "subpage")
                    })
        
        return descriptions[:10]  # Limit to 10 descriptions
    
    async def _analyze_service_categories(self, text: str) -> Dict[str, List[str]]:
        """Categorize services by type (emergency, maintenance, etc.)"""
        categories = {}
        
        for category, keywords in self.industry_keywords.items():
            found_keywords = []
            for keyword in keywords:
                if keyword.lower() in text:
                    found_keywords.append(keyword)
            
            if found_keywords:
                categories[category] = found_keywords
        
        return categories
    
    async def _extract_service_features(self, scraped_data: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Extract specific service features and offerings"""
        features = []
        
        # Common service feature patterns
        feature_patterns = [
            (r'free (estimate|consultation|quote)', 'free_consultation'),
            (r'(same day|next day) service', 'fast_service'),
            (r'licensed and insured', 'licensed_insured'),
            (r'\d+\s*years?\s*(experience|in business)', 'experienced'),
            (r'(warranty|guarantee)', 'warranty'),
            (r'(certified|qualified|trained) (technician|professional)', 'certified_staff'),
            (r'(locally owned|family owned)', 'local_business'),
            (r'(competitive|affordable|best) pric', 'competitive_pricing'),
            (r'24/7|24 hours|emergency', 'emergency_available'),
            (r'(satisfaction guaranteed|100% satisfaction)', 'satisfaction_guarantee')
        ]
        
        all_text = self._combine_text_content(scraped_data)
        
        for pattern, feature_type in feature_patterns:
            if re.search(pattern, all_text, re.IGNORECASE):
                features.append({
                    "type": feature_type,
                    "detected": True,
                    "pattern_matched": pattern
                })
        
        return features
    
    def _structure_services(self, primary_services: List[Tuple[str, float]], 
                          descriptions: List[Dict[str, str]],
                          categories: Dict[str, List[str]],
                          features: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Structure all service data into a comprehensive format"""
        structured_services = []
        
        # Create service entries for each detected primary service
        for service_type, confidence in primary_services:
            service_data = {
                "type": service_type,
                "confidence": confidence,
                "name": self._generate_service_name(service_type),
                "category": self._determine_category(service_type, categories),
                "descriptions": [d for d in descriptions if service_type in d.get("heading", "").lower()],
                "features": features,
                "emergency_available": self._has_emergency_service(categories, features),
                "pricing_model": self._infer_pricing_model(service_type, features),
                "target_audience": self._determine_target_audience(service_type),
                "service_areas": self._extract_service_areas(service_type)
            }
            
            structured_services.append(service_data)
        
        # Add any additional services found in descriptions but not in primary
        additional_services = self._find_additional_services(descriptions, primary_services)
        structured_services.extend(additional_services)
        
        return structured_services
    
    def _generate_service_name(self, service_type: str) -> str:
        """Generate a readable service name from type"""
        name_map = {
            "plumbing": "Plumbing Services",
            "hvac": "Heating & Air Conditioning",
            "electrical": "Electrical Services",
            "roofing": "Roofing Services",
            "legal": "Legal Services",
            "medical": "Medical Services",
            "dental": "Dental Care",
            "automotive": "Auto Repair Services",
            "cleaning": "Cleaning Services",
            "landscaping": "Landscaping & Lawn Care",
            "pest_control": "Pest Control Services",
            "home_security": "Security Systems",
            "financial": "Financial Services",
            "insurance": "Insurance Services",
            "real_estate": "Real Estate Services",
            "fitness": "Fitness & Training",
            "beauty": "Beauty & Spa Services",
            "education": "Education & Tutoring",
            "catering": "Catering Services",
            "photography": "Photography Services"
        }
        
        return name_map.get(service_type, service_type.replace("_", " ").title())
    
    def _determine_category(self, service_type: str, categories: Dict[str, List[str]]) -> str:
        """Determine the main category for a service"""
        # Check if it's an emergency service
        if "emergency_services" in categories:
            if service_type in ["plumbing", "electrical", "hvac", "roofing", "pest_control"]:
                return "emergency"
        
        # Check other categories
        if "professional_services" in categories:
            if service_type in ["legal", "financial", "insurance", "real_estate"]:
                return "professional"
        
        if "maintenance_services" in categories:
            if service_type in ["hvac", "plumbing", "electrical", "landscaping"]:
                return "maintenance"
        
        # Default categories by type
        category_defaults = {
            "medical": "healthcare",
            "dental": "healthcare",
            "fitness": "wellness",
            "beauty": "wellness",
            "education": "professional",
            "automotive": "maintenance",
            "cleaning": "maintenance",
            "catering": "event",
            "photography": "creative"
        }
        
        return category_defaults.get(service_type, "general")
    
    def _has_emergency_service(self, categories: Dict[str, List[str]], 
                              features: List[Dict[str, Any]]) -> bool:
        """Check if emergency services are available"""
        if "emergency_services" in categories:
            return True
        
        for feature in features:
            if feature.get("type") == "emergency_available":
                return True
        
        return False
    
    def _infer_pricing_model(self, service_type: str, features: List[Dict[str, Any]]) -> str:
        """Infer the pricing model for the service"""
        # Check for free consultation
        has_free_consultation = any(f.get("type") == "free_consultation" for f in features)
        
        # Service-specific pricing models
        hourly_services = ["legal", "plumbing", "electrical", "automotive", "cleaning"]
        project_services = ["roofing", "landscaping", "photography", "catering"]
        subscription_services = ["fitness", "home_security", "pest_control"]
        visit_services = ["medical", "dental", "beauty"]
        
        if service_type in hourly_services:
            return "hourly_with_consultation" if has_free_consultation else "hourly"
        elif service_type in project_services:
            return "project_based"
        elif service_type in subscription_services:
            return "subscription"
        elif service_type in visit_services:
            return "per_visit"
        else:
            return "custom_quote"
    
    def _determine_target_audience(self, service_type: str) -> List[str]:
        """Determine target audience for the service"""
        audience_map = {
            "plumbing": ["homeowners", "businesses", "property_managers"],
            "hvac": ["homeowners", "businesses", "property_managers"],
            "electrical": ["homeowners", "businesses", "contractors"],
            "roofing": ["homeowners", "businesses", "insurance_companies"],
            "legal": ["individuals", "businesses", "organizations"],
            "medical": ["patients", "families", "insurance_holders"],
            "dental": ["adults", "children", "families"],
            "automotive": ["car_owners", "fleet_managers", "dealerships"],
            "cleaning": ["homeowners", "businesses", "property_managers"],
            "landscaping": ["homeowners", "businesses", "hoa"],
            "pest_control": ["homeowners", "businesses", "property_managers"],
            "home_security": ["homeowners", "businesses", "renters"],
            "financial": ["individuals", "small_businesses", "corporations"],
            "insurance": ["individuals", "families", "businesses"],
            "real_estate": ["buyers", "sellers", "investors"],
            "fitness": ["individuals", "athletes", "seniors"],
            "beauty": ["women", "men", "wedding_parties"],
            "education": ["students", "professionals", "children"],
            "catering": ["event_planners", "corporations", "individuals"],
            "photography": ["couples", "businesses", "families"]
        }
        
        return audience_map.get(service_type, ["general_public"])
    
    def _extract_service_areas(self, service_type: str) -> List[str]:
        """Extract service areas based on service type"""
        # This would ideally extract from the actual content
        # For now, return common service areas
        local_services = [
            "plumbing", "hvac", "electrical", "roofing", "automotive",
            "cleaning", "landscaping", "pest_control", "home_security"
        ]
        
        if service_type in local_services:
            return ["local_area", "surrounding_counties", "metro_area"]
        else:
            return ["nationwide", "online", "remote"]
    
    def _find_additional_services(self, descriptions: List[Dict[str, str]], 
                                 primary_services: List[Tuple[str, float]]) -> List[Dict[str, Any]]:
        """Find additional services mentioned but not in primary list"""
        additional = []
        primary_types = [s[0] for s in primary_services]
        
        # Look for service mentions in descriptions
        for desc in descriptions:
            heading = desc.get("heading", "").lower()
            
            # Check each service pattern
            for service_type, patterns in self.service_patterns.items():
                if service_type not in primary_types:
                    for pattern in patterns:
                        if re.search(pattern, heading, re.IGNORECASE):
                            additional.append({
                                "type": service_type,
                                "confidence": 0.5,  # Lower confidence for non-primary
                                "name": self._generate_service_name(service_type),
                                "category": "additional",
                                "descriptions": [desc],
                                "features": [],
                                "source": "description_analysis"
                            })
                            break
        
        # Remove duplicates
        seen = set()
        unique_additional = []
        for service in additional:
            if service["type"] not in seen:
                seen.add(service["type"])
                unique_additional.append(service)
        
        return unique_additional