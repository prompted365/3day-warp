"""Emergency protocol detection using DELTA team's keyword matrix"""

import re
import asyncio
from typing import Dict, List, Any, Tuple
import logging

logger = logging.getLogger(__name__)


class EmergencyAnalyzer:
    """Detects emergency protocols and keywords from DELTA team's matrix"""
    
    def __init__(self, keyword_source: str = "delta_team_matrix"):
        self.keyword_source = keyword_source
        self.emergency_matrix = self._load_delta_team_matrix()
        self.urgency_indicators = self._initialize_urgency_indicators()
        
    def _load_delta_team_matrix(self) -> Dict[str, Dict[str, Any]]:
        """Load DELTA team's emergency keyword matrix"""
        # This represents the emergency keywords from DELTA team
        return {
            "plumbing": {
                "critical_keywords": [
                    "burst pipe", "flooding", "water damage", "sewer backup",
                    "gas leak", "no water", "main break", "emergency plumbing"
                ],
                "urgency_phrases": [
                    "water everywhere", "can't shut off", "flooding basement",
                    "sewage overflow", "pipe burst", "major leak"
                ],
                "response_time": "immediate",
                "priority_level": 10
            },
            "hvac": {
                "critical_keywords": [
                    "no heat", "no cooling", "gas smell", "carbon monoxide",
                    "furnace failure", "AC breakdown", "extreme temperature"
                ],
                "urgency_phrases": [
                    "freezing inside", "heat stroke risk", "elderly resident",
                    "medical condition", "infant in home", "system failure"
                ],
                "response_time": "1-2 hours",
                "priority_level": 9
            },
            "electrical": {
                "critical_keywords": [
                    "sparks", "burning smell", "power outage", "electrical fire",
                    "exposed wire", "shock hazard", "breaker trip", "smoke"
                ],
                "urgency_phrases": [
                    "lights flickering", "outlet sparking", "burning odor",
                    "electrical emergency", "power loss", "fire risk"
                ],
                "response_time": "immediate",
                "priority_level": 10
            },
            "roofing": {
                "critical_keywords": [
                    "roof collapse", "major leak", "storm damage", "tree damage",
                    "structural damage", "emergency tarp", "water intrusion"
                ],
                "urgency_phrases": [
                    "roof caved in", "heavy leaking", "storm emergency",
                    "immediate repair", "water pouring in", "ceiling damage"
                ],
                "response_time": "same day",
                "priority_level": 8
            },
            "medical": {
                "critical_keywords": [
                    "chest pain", "difficulty breathing", "stroke", "heart attack",
                    "severe bleeding", "unconscious", "emergency", "trauma"
                ],
                "urgency_phrases": [
                    "call 911", "life threatening", "immediate care",
                    "emergency room", "urgent symptoms", "critical condition"
                ],
                "response_time": "immediate - call 911",
                "priority_level": 10
            },
            "dental": {
                "critical_keywords": [
                    "severe pain", "tooth knocked out", "abscess", "swelling",
                    "bleeding", "broken tooth", "dental emergency", "infection"
                ],
                "urgency_phrases": [
                    "unbearable pain", "face swollen", "can't eat",
                    "emergency dental", "tooth injury", "mouth trauma"
                ],
                "response_time": "same day",
                "priority_level": 7
            },
            "automotive": {
                "critical_keywords": [
                    "brake failure", "engine fire", "accident", "won't start",
                    "stranded", "tow needed", "steering problem", "fuel leak"
                ],
                "urgency_phrases": [
                    "car won't move", "stuck on highway", "brake pedal soft",
                    "smoke from engine", "emergency tow", "safety issue"
                ],
                "response_time": "1 hour",
                "priority_level": 8
            },
            "pest_control": {
                "critical_keywords": [
                    "infestation", "bed bugs", "termites", "rats", "wasps",
                    "dangerous spider", "snake", "wildlife", "health hazard"
                ],
                "urgency_phrases": [
                    "swarming", "bites everywhere", "structural damage",
                    "immediate treatment", "health risk", "aggressive pests"
                ],
                "response_time": "24-48 hours",
                "priority_level": 6
            },
            "locksmith": {
                "critical_keywords": [
                    "locked out", "break in", "lost keys", "broken lock",
                    "security breach", "emergency locksmith", "can't enter"
                ],
                "urgency_phrases": [
                    "locked outside", "child inside", "pet inside",
                    "medication needed", "security compromised", "urgent access"
                ],
                "response_time": "30 minutes",
                "priority_level": 8
            },
            "legal": {
                "critical_keywords": [
                    "arrest", "warrant", "court deadline", "eviction",
                    "restraining order", "emergency injunction", "detained"
                ],
                "urgency_phrases": [
                    "immediate representation", "time sensitive", "court today",
                    "legal emergency", "rights violation", "urgent matter"
                ],
                "response_time": "immediate consultation",
                "priority_level": 9
            }
        }
    
    def _initialize_urgency_indicators(self) -> Dict[str, List[str]]:
        """Initialize general urgency indicators"""
        return {
            "time_critical": [
                "right now", "immediately", "urgent", "emergency", "asap",
                "right away", "can't wait", "time sensitive", "critical"
            ],
            "danger_indicators": [
                "dangerous", "hazard", "risk", "unsafe", "threat",
                "harm", "injury", "damage", "serious", "severe"
            ],
            "escalation_words": [
                "getting worse", "spreading", "increasing", "escalating",
                "deteriorating", "worsening", "growing", "expanding"
            ],
            "help_requests": [
                "help", "need help", "please help", "emergency help",
                "urgent help", "immediate assistance", "sos", "911"
            ]
        }
    
    async def analyze(self, scraped_data: Dict[str, Any]) -> Dict[str, Any]:
        """Analyze scraped data for emergency protocols"""
        # Combine all text content
        all_text = self._combine_text_content(scraped_data)
        
        # Run parallel emergency detection
        detection_tasks = [
            self._detect_emergency_keywords(all_text),
            self._analyze_urgency_level(all_text),
            self._extract_response_protocols(scraped_data),
            self._identify_emergency_services(scraped_data)
        ]
        
        results = await asyncio.gather(*detection_tasks)
        
        # Structure emergency protocol data
        emergency_data = {
            "detected_emergencies": results[0],
            "urgency_analysis": results[1],
            "response_protocols": results[2],
            "emergency_services": results[3],
            "recommendations": self._generate_emergency_recommendations(results),
            "priority_score": self._calculate_priority_score(results)
        }
        
        return emergency_data
    
    def _combine_text_content(self, scraped_data: Dict[str, Any]) -> str:
        """Combine all text content from scraped data"""
        text_parts = []
        
        # Main page content
        if "main_content" in scraped_data:
            text_parts.append(scraped_data["main_content"].get("text_content", ""))
        
        # Subpages
        for subpage in scraped_data.get("subpages", []):
            text_parts.append(subpage.get("text_content", ""))
        
        # Contact info (might contain emergency numbers)
        if "contact_info" in scraped_data:
            text_parts.append(str(scraped_data["contact_info"]))
        
        return " ".join(text_parts).lower()
    
    async def _detect_emergency_keywords(self, text: str) -> List[Dict[str, Any]]:
        """Detect emergency keywords from DELTA matrix"""
        detected_emergencies = []
        
        for industry, keywords_data in self.emergency_matrix.items():
            # Check critical keywords
            found_keywords = []
            for keyword in keywords_data["critical_keywords"]:
                if keyword.lower() in text:
                    found_keywords.append(keyword)
            
            # Check urgency phrases
            found_phrases = []
            for phrase in keywords_data["urgency_phrases"]:
                if phrase.lower() in text:
                    found_phrases.append(phrase)
            
            if found_keywords or found_phrases:
                detected_emergencies.append({
                    "industry": industry,
                    "keywords_found": found_keywords,
                    "urgency_phrases_found": found_phrases,
                    "response_time": keywords_data["response_time"],
                    "priority_level": keywords_data["priority_level"],
                    "match_strength": len(found_keywords) + len(found_phrases)
                })
        
        # Sort by priority level
        detected_emergencies.sort(key=lambda x: x["priority_level"], reverse=True)
        
        return detected_emergencies
    
    async def _analyze_urgency_level(self, text: str) -> Dict[str, Any]:
        """Analyze overall urgency level of content"""
        urgency_scores = {}
        
        for indicator_type, indicators in self.urgency_indicators.items():
            count = 0
            found_indicators = []
            
            for indicator in indicators:
                if indicator.lower() in text:
                    count += 1
                    found_indicators.append(indicator)
            
            urgency_scores[indicator_type] = {
                "count": count,
                "indicators": found_indicators,
                "score": min(count / len(indicators), 1.0)  # Normalize to 0-1
            }
        
        # Calculate overall urgency
        total_score = sum(data["score"] for data in urgency_scores.values())
        urgency_level = self._determine_urgency_level(total_score)
        
        return {
            "urgency_scores": urgency_scores,
            "overall_score": total_score / len(urgency_scores),
            "urgency_level": urgency_level,
            "requires_immediate_response": urgency_level in ["critical", "high"]
        }
    
    async def _extract_response_protocols(self, scraped_data: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Extract emergency response protocols from website"""
        protocols = []
        
        # Look for emergency-related content patterns
        protocol_patterns = [
            (r'emergency\s*(?:service|response|call|contact)', 'emergency_contact'),
            (r'24/?7\s*(?:service|support|availability|emergency)', '24_7_availability'),
            (r'(?:call|contact)\s*(?:us|now)\s*(?:at|on)\s*([\d\s\-\(\)]+)', 'emergency_number'),
            (r'after\s*hours\s*(?:service|support|emergency)', 'after_hours'),
            (r'immediate\s*(?:response|assistance|help|service)', 'immediate_response'),
            (r'same\s*day\s*(?:service|response|repair)', 'same_day_service'),
            (r'(?:emergency|urgent)\s*(?:repair|service|response)\s*available', 'emergency_available')
        ]
        
        all_text = self._combine_text_content(scraped_data)
        
        for pattern, protocol_type in protocol_patterns:
            matches = re.findall(pattern, all_text, re.IGNORECASE)
            if matches:
                protocols.append({
                    "type": protocol_type,
                    "found": True,
                    "matches": matches[:3],  # Limit to 3 matches
                    "confidence": 0.9 if len(matches) > 1 else 0.7
                })
        
        # Extract specific phone numbers for emergencies
        phone_pattern = r'[\+]?[(]?[0-9]{1,3}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,4}[-\s\.]?[0-9]{1,9}'
        emergency_context = r'emergency[\s\S]{0,50}(' + phone_pattern + ')'
        
        emergency_numbers = re.findall(emergency_context, all_text, re.IGNORECASE)
        if emergency_numbers:
            protocols.append({
                "type": "emergency_phone",
                "numbers": list(set(emergency_numbers)),
                "confidence": 0.95
            })
        
        return protocols
    
    async def _identify_emergency_services(self, scraped_data: Dict[str, Any]) -> Dict[str, Any]:
        """Identify specific emergency services offered"""
        services = {
            "24_7_available": False,
            "same_day_service": False,
            "emergency_response": False,
            "after_hours": False,
            "immediate_dispatch": False,
            "priority_scheduling": False,
            "emergency_rates": False
        }
        
        all_text = self._combine_text_content(scraped_data)
        
        # Check for each service type
        service_patterns = {
            "24_7_available": r'24/?7|twenty.?four.?seven|round.?the.?clock|always.?available',
            "same_day_service": r'same.?day|today|immediate.?availability',
            "emergency_response": r'emergency.?(?:response|service|team|crew)',
            "after_hours": r'after.?hours|night.?service|weekend.?emergency',
            "immediate_dispatch": r'immediate.?dispatch|rapid.?response|quick.?arrival',
            "priority_scheduling": r'priority.?(?:scheduling|service|appointment)',
            "emergency_rates": r'emergency.?(?:pricing|rates|fees|charges)'
        }
        
        for service_type, pattern in service_patterns.items():
            if re.search(pattern, all_text, re.IGNORECASE):
                services[service_type] = True
        
        # Calculate service completeness
        services["completeness_score"] = sum(1 for v in services.values() if v is True) / len(service_patterns)
        
        return services
    
    def _generate_emergency_recommendations(self, analysis_results: List[Any]) -> List[Dict[str, str]]:
        """Generate recommendations for emergency response improvements"""
        recommendations = []
        
        detected_emergencies = analysis_results[0]
        urgency_analysis = analysis_results[1]
        response_protocols = analysis_results[2]
        emergency_services = analysis_results[3]
        
        # Check if emergency keywords are present but services are lacking
        if detected_emergencies and not emergency_services.get("24_7_available"):
            recommendations.append({
                "type": "service_gap",
                "priority": "high",
                "recommendation": "Add 24/7 emergency service availability",
                "reason": "Emergency keywords detected but no 24/7 service mentioned"
            })
        
        # Check for missing emergency contact
        has_emergency_phone = any(p["type"] == "emergency_phone" for p in response_protocols)
        if not has_emergency_phone and detected_emergencies:
            recommendations.append({
                "type": "contact_missing",
                "priority": "critical",
                "recommendation": "Add clear emergency contact number",
                "reason": "No emergency phone number found despite emergency services"
            })
        
        # Check urgency level vs response time
        if urgency_analysis["urgency_level"] in ["critical", "high"]:
            if not emergency_services.get("immediate_dispatch"):
                recommendations.append({
                    "type": "response_time",
                    "priority": "high",
                    "recommendation": "Emphasize immediate dispatch capabilities",
                    "reason": "High urgency detected but immediate response not clear"
                })
        
        # Check for after-hours coverage
        if detected_emergencies and not emergency_services.get("after_hours"):
            recommendations.append({
                "type": "coverage_gap",
                "priority": "medium",
                "recommendation": "Clarify after-hours emergency coverage",
                "reason": "Emergency services should include after-hours availability"
            })
        
        # Industry-specific recommendations
        for emergency in detected_emergencies[:3]:  # Top 3 emergencies
            industry = emergency["industry"]
            if industry == "plumbing" and emergency["priority_level"] >= 9:
                recommendations.append({
                    "type": "industry_specific",
                    "priority": "high",
                    "recommendation": f"Highlight water damage mitigation services",
                    "reason": f"Critical {industry} emergencies detected"
                })
            elif industry == "electrical" and emergency["priority_level"] >= 9:
                recommendations.append({
                    "type": "industry_specific",
                    "priority": "high",
                    "recommendation": f"Emphasize electrical safety certifications",
                    "reason": f"Electrical emergencies require certified response"
                })
        
        return recommendations
    
    def _calculate_priority_score(self, analysis_results: List[Any]) -> float:
        """Calculate overall emergency priority score"""
        detected_emergencies = analysis_results[0]
        urgency_analysis = analysis_results[1]
        response_protocols = analysis_results[2]
        emergency_services = analysis_results[3]
        
        # Base score from detected emergencies
        if detected_emergencies:
            max_priority = max(e["priority_level"] for e in detected_emergencies)
            emergency_score = max_priority / 10.0
        else:
            emergency_score = 0.0
        
        # Urgency score
        urgency_score = urgency_analysis["overall_score"]
        
        # Protocol score
        protocol_score = len(response_protocols) / 7.0  # 7 possible protocol types
        
        # Service score
        service_score = emergency_services["completeness_score"]
        
        # Weighted average
        weights = {
            "emergency": 0.4,
            "urgency": 0.3,
            "protocol": 0.2,
            "service": 0.1
        }
        
        final_score = (
            emergency_score * weights["emergency"] +
            urgency_score * weights["urgency"] +
            protocol_score * weights["protocol"] +
            service_score * weights["service"]
        )
        
        return round(final_score, 2)
    
    def _determine_urgency_level(self, score: float) -> str:
        """Determine urgency level based on score"""
        if score >= 0.8:
            return "critical"
        elif score >= 0.6:
            return "high"
        elif score >= 0.4:
            return "medium"
        elif score >= 0.2:
            return "low"
        else:
            return "minimal"