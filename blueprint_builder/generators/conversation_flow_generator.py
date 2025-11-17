"""Generate conversation flows for 73% close rate optimization"""

import asyncio
from typing import Dict, List, Any, Optional
import logging
import json

logger = logging.getLogger(__name__)


class ConversationFlowGenerator:
    """Generates optimized conversation flows based on analyzed data"""
    
    def __init__(self):
        self.flow_templates = self._initialize_flow_templates()
        self.optimization_rules = self._initialize_optimization_rules()
        
    def _initialize_flow_templates(self) -> Dict[str, Dict[str, Any]]:
        """Initialize conversation flow templates for different scenarios"""
        return {
            "emergency_flow": {
                "name": "Emergency Response Flow",
                "description": "High-urgency conversation for emergency services",
                "nodes": [
                    {
                        "id": "greeting",
                        "type": "message",
                        "content": "I understand you have an emergency situation. Let me help you immediately.",
                        "delay": 0,
                        "next": "emergency_type"
                    },
                    {
                        "id": "emergency_type",
                        "type": "quick_reply",
                        "content": "What type of emergency are you experiencing?",
                        "options": [],  # Filled dynamically
                        "next": "gather_details"
                    },
                    {
                        "id": "gather_details",
                        "type": "message",
                        "content": "I'm dispatching help right away. Can you provide your location?",
                        "collect": "location",
                        "next": "confirm_dispatch"
                    },
                    {
                        "id": "confirm_dispatch",
                        "type": "message",
                        "content": "Emergency service dispatched to {location}. ETA: {eta}. A technician will call you shortly.",
                        "action": "create_emergency_ticket",
                        "next": "safety_check"
                    },
                    {
                        "id": "safety_check",
                        "type": "question",
                        "content": "While help is on the way, are you in a safe location?",
                        "next": "provide_instructions"
                    }
                ],
                "conversion_rate": 0.95
            },
            "service_inquiry_flow": {
                "name": "Service Inquiry Flow",
                "description": "Standard service inquiry with qualification",
                "nodes": [
                    {
                        "id": "greeting",
                        "type": "message",
                        "content": "Hi! Thanks for reaching out to {business_name}. I'm here to help you with our {service_category} services.",
                        "delay": 0,
                        "next": "identify_need"
                    },
                    {
                        "id": "identify_need",
                        "type": "question",
                        "content": "What brings you here today? Are you looking for a specific service?",
                        "collect": "service_need",
                        "next": "service_match"
                    },
                    {
                        "id": "service_match",
                        "type": "dynamic",
                        "content": "Based on what you've told me, our {matched_service} would be perfect for you.",
                        "action": "match_service",
                        "next": "timeline_check"
                    },
                    {
                        "id": "timeline_check",
                        "type": "question",
                        "content": "When would you ideally like to have this service completed?",
                        "collect": "timeline",
                        "next": "urgency_assessment"
                    },
                    {
                        "id": "urgency_assessment",
                        "type": "branch",
                        "condition": "timeline_urgency",
                        "branches": {
                            "urgent": "immediate_booking",
                            "standard": "quote_process"
                        }
                    }
                ],
                "conversion_rate": 0.73
            },
            "pricing_qualification_flow": {
                "name": "Pricing Qualification Flow",
                "description": "Qualify budget and provide pricing information",
                "nodes": [
                    {
                        "id": "intro",
                        "type": "message",
                        "content": "I'd be happy to provide pricing information for our services.",
                        "next": "service_selection"
                    },
                    {
                        "id": "service_selection",
                        "type": "quick_reply",
                        "content": "Which service are you interested in?",
                        "options": [],  # Filled dynamically
                        "next": "project_scope"
                    },
                    {
                        "id": "project_scope",
                        "type": "question",
                        "content": "Can you tell me a bit about the scope of your project?",
                        "collect": "project_details",
                        "next": "budget_range"
                    },
                    {
                        "id": "budget_range",
                        "type": "quick_reply",
                        "content": "To ensure I provide the best solution, what's your budget range?",
                        "options": [
                            "Under $500",
                            "$500 - $2,000",
                            "$2,000 - $5,000",
                            "$5,000+",
                            "Not sure yet"
                        ],
                        "next": "provide_quote"
                    },
                    {
                        "id": "provide_quote",
                        "type": "dynamic",
                        "content": "Based on your requirements, {pricing_message}. Would you like to schedule a consultation?",
                        "action": "generate_quote",
                        "next": "booking_offer"
                    }
                ],
                "conversion_rate": 0.68
            },
            "appointment_booking_flow": {
                "name": "Appointment Booking Flow",
                "description": "Streamlined appointment booking process",
                "nodes": [
                    {
                        "id": "intro",
                        "type": "message",
                        "content": "Let's get you scheduled for {service_name}.",
                        "next": "availability_check"
                    },
                    {
                        "id": "availability_check",
                        "type": "calendar",
                        "content": "Here are our available times this week:",
                        "action": "show_availability",
                        "next": "time_selection"
                    },
                    {
                        "id": "time_selection",
                        "type": "question",
                        "content": "Which time works best for you?",
                        "collect": "appointment_time",
                        "next": "contact_collection"
                    },
                    {
                        "id": "contact_collection",
                        "type": "form",
                        "content": "Great! I just need a few details to confirm your appointment:",
                        "fields": ["name", "phone", "email", "address"],
                        "next": "confirmation"
                    },
                    {
                        "id": "confirmation",
                        "type": "message",
                        "content": "Perfect! Your appointment is confirmed for {appointment_time}. We'll send a confirmation to {email}.",
                        "action": "create_appointment",
                        "next": "reminder_setup"
                    }
                ],
                "conversion_rate": 0.82
            },
            "followup_nurture_flow": {
                "name": "Follow-up Nurture Flow",
                "description": "Re-engage leads who didn't convert initially",
                "nodes": [
                    {
                        "id": "reengagement",
                        "type": "message",
                        "content": "Hi {name}, I noticed you were interested in our {service} services. I wanted to check if you had any questions I could help with?",
                        "delay": 86400,  # 24 hours
                        "next": "value_reminder"
                    },
                    {
                        "id": "value_reminder",
                        "type": "message",
                        "content": "Just so you know, we're currently offering {special_offer} for new customers.",
                        "next": "objection_handling"
                    },
                    {
                        "id": "objection_handling",
                        "type": "question",
                        "content": "Was there anything specific holding you back from moving forward?",
                        "collect": "objection",
                        "next": "address_concern"
                    },
                    {
                        "id": "address_concern",
                        "type": "dynamic",
                        "content": "{objection_response}",
                        "action": "handle_objection",
                        "next": "final_offer"
                    }
                ],
                "conversion_rate": 0.45
            }
        }
    
    def _initialize_optimization_rules(self) -> Dict[str, Any]:
        """Initialize rules for optimizing conversation flows"""
        return {
            "response_timing": {
                "immediate": 0,  # seconds
                "thinking": 2,
                "typing": 3,
                "delayed": 5
            },
            "message_length": {
                "max_chars": 280,
                "ideal_chars": 150,
                "min_chars": 20
            },
            "engagement_tactics": [
                "personalization",
                "urgency_creation",
                "social_proof",
                "value_highlighting",
                "objection_preemption"
            ],
            "conversion_triggers": [
                "limited_availability",
                "special_offer",
                "risk_reversal",
                "immediate_value",
                "expert_consultation"
            ]
        }
    
    async def generate(self, analysis_data: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Generate conversation flows based on analysis data"""
        # Extract relevant data
        services = analysis_data.get("services", [])
        emergency_data = analysis_data.get("emergency_protocols", {})
        business_type = analysis_data.get("business_type", {})
        pricing_info = analysis_data.get("pricing", {})
        
        # Generate flows in parallel
        flow_tasks = [
            self._generate_primary_flow(services, business_type),
            self._generate_emergency_flow(emergency_data, services),
            self._generate_pricing_flow(pricing_info, services),
            self._generate_booking_flow(services, business_type),
            self._generate_nurture_flow(services, business_type)
        ]
        
        flows = await asyncio.gather(*flow_tasks)
        
        # Filter out None results and optimize
        valid_flows = [f for f in flows if f is not None]
        optimized_flows = await self._optimize_flows(valid_flows, analysis_data)
        
        return optimized_flows
    
    async def _generate_primary_flow(self, services: List[Dict[str, Any]], 
                                   business_type: Dict[str, Any]) -> Dict[str, Any]:
        """Generate the primary conversation flow"""
        template = self.flow_templates["service_inquiry_flow"].copy()
        
        # Customize based on services
        if services:
            primary_service = services[0]
            template["nodes"][0]["content"] = template["nodes"][0]["content"].format(
                business_name="{business_name}",
                service_category=primary_service.get("name", "professional")
            )
            
            # Add service-specific options
            service_options = [s["name"] for s in services[:5]]  # Top 5 services
            for node in template["nodes"]:
                if node["id"] == "service_match":
                    node["options"] = service_options
        
        # Add urgency if emergency services detected
        if any(s.get("emergency_available") for s in services):
            template["nodes"].insert(1, {
                "id": "emergency_check",
                "type": "question",
                "content": "Is this an emergency situation that needs immediate attention?",
                "next": "branch_emergency"
            })
        
        return {
            "flow_id": "primary_service_flow",
            "flow_type": "service_inquiry",
            "flow_data": template,
            "priority": 1,
            "estimated_conversion": 0.73
        }
    
    async def _generate_emergency_flow(self, emergency_data: Dict[str, Any], 
                                     services: List[Dict[str, Any]]) -> Optional[Dict[str, Any]]:
        """Generate emergency response flow if applicable"""
        if not emergency_data.get("detected_emergencies"):
            return None
        
        template = self.flow_templates["emergency_flow"].copy()
        
        # Customize emergency types based on detected emergencies
        emergency_types = []
        for emergency in emergency_data["detected_emergencies"][:5]:
            emergency_types.append({
                "label": emergency["industry"].replace("_", " ").title() + " Emergency",
                "value": emergency["industry"]
            })
        
        # Update nodes with emergency types
        for node in template["nodes"]:
            if node["id"] == "emergency_type" and node["type"] == "quick_reply":
                node["options"] = emergency_types
        
        # Add response time expectations
        if emergency_data["detected_emergencies"]:
            response_time = emergency_data["detected_emergencies"][0].get("response_time", "immediate")
            for node in template["nodes"]:
                if node["id"] == "confirm_dispatch":
                    node["content"] = node["content"].replace(
                        "{eta}", response_time
                    )
        
        return {
            "flow_id": "emergency_response_flow",
            "flow_type": "emergency",
            "flow_data": template,
            "priority": 0,  # Highest priority
            "estimated_conversion": 0.95,
            "trigger_keywords": [kw for e in emergency_data["detected_emergencies"] 
                                for kw in e.get("keywords_found", [])]
        }
    
    async def _generate_pricing_flow(self, pricing_info: Dict[str, Any], 
                                   services: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Generate pricing qualification flow"""
        template = self.flow_templates["pricing_qualification_flow"].copy()
        
        # Add service options
        service_options = [s["name"] for s in services[:5]]
        for node in template["nodes"]:
            if node["id"] == "service_selection" and node["type"] == "quick_reply":
                node["options"] = service_options
        
        # Customize budget ranges if pricing detected
        if pricing_info.get("prices"):
            # Analyze price ranges and adjust options
            prices = [self._extract_price_value(p) for p in pricing_info["prices"]]
            prices = [p for p in prices if p is not None]
            
            if prices:
                min_price = min(prices)
                max_price = max(prices)
                avg_price = sum(prices) / len(prices)
                
                # Generate custom budget ranges
                budget_ranges = self._generate_budget_ranges(min_price, max_price, avg_price)
                
                for node in template["nodes"]:
                    if node["id"] == "budget_range":
                        node["options"] = budget_ranges
        
        return {
            "flow_id": "pricing_qualification_flow",
            "flow_type": "pricing",
            "flow_data": template,
            "priority": 2,
            "estimated_conversion": 0.68
        }
    
    async def _generate_booking_flow(self, services: List[Dict[str, Any]], 
                                   business_type: Dict[str, Any]) -> Dict[str, Any]:
        """Generate appointment booking flow"""
        template = self.flow_templates["appointment_booking_flow"].copy()
        
        # Customize fields based on service type
        contact_fields = ["name", "phone", "email"]
        
        # Add address for services that require on-site visit
        onsite_services = ["plumbing", "hvac", "electrical", "roofing", "pest_control", 
                          "cleaning", "landscaping", "home_security"]
        
        if any(s["type"] in onsite_services for s in services):
            contact_fields.append("address")
        
        # Add specific fields based on service
        for service in services:
            if service["type"] == "medical" or service["type"] == "dental":
                contact_fields.extend(["date_of_birth", "insurance_provider"])
                break
            elif service["type"] == "automotive":
                contact_fields.extend(["vehicle_make", "vehicle_model", "vehicle_year"])
                break
        
        # Update form fields
        for node in template["nodes"]:
            if node["id"] == "contact_collection" and node["type"] == "form":
                node["fields"] = contact_fields
        
        return {
            "flow_id": "appointment_booking_flow",
            "flow_type": "booking",
            "flow_data": template,
            "priority": 3,
            "estimated_conversion": 0.82
        }
    
    async def _generate_nurture_flow(self, services: List[Dict[str, Any]], 
                                   business_type: Dict[str, Any]) -> Dict[str, Any]:
        """Generate follow-up nurture flow"""
        template = self.flow_templates["followup_nurture_flow"].copy()
        
        # Customize based on service type
        if services:
            primary_service = services[0]
            
            # Add service-specific value propositions
            value_props = self._get_value_propositions(primary_service["type"])
            
            # Update flow with custom content
            for node in template["nodes"]:
                if node["id"] == "value_reminder":
                    node["content"] = node["content"].replace(
                        "{special_offer}", value_props.get("offer", "special pricing")
                    )
        
        return {
            "flow_id": "followup_nurture_flow",
            "flow_type": "nurture",
            "flow_data": template,
            "priority": 4,
            "estimated_conversion": 0.45,
            "trigger_delay": 86400  # 24 hours
        }
    
    async def _optimize_flows(self, flows: List[Dict[str, Any]], 
                            analysis_data: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Optimize flows for maximum conversion"""
        optimized_flows = []
        
        for flow in flows:
            # Apply optimization rules
            optimized_flow = flow.copy()
            flow_data = optimized_flow["flow_data"]
            
            # Optimize message timing
            self._optimize_timing(flow_data)
            
            # Add personalization tokens
            self._add_personalization(flow_data)
            
            # Add engagement tactics
            self._add_engagement_tactics(flow_data, analysis_data)
            
            # Add conversion triggers
            self._add_conversion_triggers(flow_data, flow["flow_type"])
            
            # Calculate final conversion estimate
            optimized_flow["estimated_conversion"] = self._calculate_conversion_rate(
                flow_data, analysis_data
            )
            
            optimized_flows.append(optimized_flow)
        
        # Sort by priority
        optimized_flows.sort(key=lambda x: x["priority"])
        
        return optimized_flows
    
    def _optimize_timing(self, flow_data: Dict[str, Any]):
        """Optimize message timing for natural conversation"""
        timing_rules = self.optimization_rules["response_timing"]
        
        for i, node in enumerate(flow_data.get("nodes", [])):
            if "delay" not in node:
                # Add natural delays based on node type
                if node["type"] == "message":
                    # Calculate delay based on message length
                    msg_length = len(node.get("content", ""))
                    if msg_length < 50:
                        node["delay"] = timing_rules["immediate"]
                    elif msg_length < 150:
                        node["delay"] = timing_rules["thinking"]
                    else:
                        node["delay"] = timing_rules["typing"]
                elif node["type"] == "question":
                    node["delay"] = timing_rules["thinking"]
                elif node["type"] == "quick_reply":
                    node["delay"] = timing_rules["immediate"]
    
    def _add_personalization(self, flow_data: Dict[str, Any]):
        """Add personalization tokens to messages"""
        personalization_tokens = [
            "{first_name}",
            "{business_name}",
            "{service_name}",
            "{location}",
            "{previous_interaction}"
        ]
        
        # Add personalization to appropriate messages
        for node in flow_data.get("nodes", []):
            if node["type"] in ["message", "question"]:
                content = node.get("content", "")
                
                # Add first name to reengagement messages
                if "reengagement" in node.get("id", ""):
                    if "{name}" not in content and "{first_name}" not in content:
                        node["content"] = "Hi {first_name}, " + content
    
    def _add_engagement_tactics(self, flow_data: Dict[str, Any], analysis_data: Dict[str, Any]):
        """Add engagement tactics to improve conversion"""
        tactics = self.optimization_rules["engagement_tactics"]
        
        # Add urgency for emergency services
        if analysis_data.get("emergency_protocols", {}).get("detected_emergencies"):
            for node in flow_data.get("nodes", []):
                if node.get("id") == "greeting":
                    node["urgency_indicator"] = True
                    node["content"] = "🚨 " + node["content"]
        
        # Add social proof
        flow_data["social_proof"] = {
            "enabled": True,
            "messages": [
                "Join thousands of satisfied customers",
                "Rated 4.9/5 stars by our clients",
                "Trusted by your neighbors since {founded_year}"
            ]
        }
        
        # Add value highlighting
        for node in flow_data.get("nodes", []):
            if "value" in node.get("id", "").lower():
                node["highlight"] = True
                node["emphasis"] = "strong"
    
    def _add_conversion_triggers(self, flow_data: Dict[str, Any], flow_type: str):
        """Add conversion triggers based on flow type"""
        triggers = self.optimization_rules["conversion_triggers"]
        
        if flow_type == "emergency":
            # Add immediate response trigger
            flow_data["conversion_triggers"] = [
                "immediate_response",
                "expert_on_the_way",
                "priority_dispatch"
            ]
        elif flow_type == "pricing":
            # Add value and scarcity triggers
            flow_data["conversion_triggers"] = [
                "limited_time_offer",
                "price_match_guarantee",
                "free_consultation_value"
            ]
        elif flow_type == "booking":
            # Add availability triggers
            flow_data["conversion_triggers"] = [
                "limited_slots_remaining",
                "popular_time_filling_fast",
                "book_now_save_later"
            ]
    
    def _calculate_conversion_rate(self, flow_data: Dict[str, Any], 
                                 analysis_data: Dict[str, Any]) -> float:
        """Calculate estimated conversion rate for optimized flow"""
        base_rate = 0.5  # Base conversion rate
        
        # Factors that increase conversion
        factors = {
            "has_emergency_response": 0.15,
            "has_social_proof": 0.08,
            "has_personalization": 0.10,
            "has_clear_value_prop": 0.12,
            "has_urgency": 0.08,
            "has_easy_booking": 0.10,
            "has_multiple_contact_options": 0.07
        }
        
        # Check which factors are present
        if analysis_data.get("emergency_protocols", {}).get("detected_emergencies"):
            base_rate += factors["has_emergency_response"]
        
        if flow_data.get("social_proof", {}).get("enabled"):
            base_rate += factors["has_social_proof"]
        
        if any("{" in node.get("content", "") for node in flow_data.get("nodes", [])):
            base_rate += factors["has_personalization"]
        
        if flow_data.get("conversion_triggers"):
            base_rate += factors["has_urgency"]
        
        # Cap at target rate
        return min(base_rate, 0.73)
    
    def _extract_price_value(self, price_string: str) -> Optional[float]:
        """Extract numeric value from price string"""
        import re
        
        # Remove currency symbols and extract number
        price_clean = re.sub(r'[$£€]', '', price_string)
        numbers = re.findall(r'\d+(?:[,.]\d+)?', price_clean)
        
        if numbers:
            # Convert to float, handling both comma and period as decimal
            try:
                return float(numbers[0].replace(',', ''))
            except:
                return None
        return None
    
    def _generate_budget_ranges(self, min_price: float, max_price: float, 
                              avg_price: float) -> List[str]:
        """Generate appropriate budget ranges based on detected prices"""
        # Create 5 ranges around the detected prices
        ranges = []
        
        if min_price < 100:
            ranges.append("Under $100")
            ranges.append("$100 - $500")
            ranges.append("$500 - $1,000")
            ranges.append("$1,000 - $2,500")
            ranges.append("$2,500+")
        elif min_price < 1000:
            ranges.append(f"Under ${int(min_price)}")
            ranges.append(f"${int(min_price)} - ${int(avg_price)}")
            ranges.append(f"${int(avg_price)} - ${int(max_price)}")
            ranges.append(f"${int(max_price)} - ${int(max_price * 1.5)}")
            ranges.append(f"${int(max_price * 1.5)}+")
        else:
            # For higher-value services
            ranges.append(f"Under ${int(min_price):,}")
            ranges.append(f"${int(min_price):,} - ${int(avg_price):,}")
            ranges.append(f"${int(avg_price):,} - ${int(max_price):,}")
            ranges.append(f"${int(max_price):,} - ${int(max_price * 2):,}")
            ranges.append(f"${int(max_price * 2):,}+")
        
        ranges.append("Need a custom quote")
        
        return ranges
    
    def _get_value_propositions(self, service_type: str) -> Dict[str, str]:
        """Get service-specific value propositions"""
        value_props = {
            "plumbing": {
                "offer": "free leak detection with any repair",
                "benefit": "prevent water damage and save money",
                "guarantee": "1-year warranty on all work"
            },
            "hvac": {
                "offer": "$50 off your first service",
                "benefit": "improve comfort and reduce energy bills",
                "guarantee": "100% satisfaction guarantee"
            },
            "electrical": {
                "offer": "free safety inspection",
                "benefit": "ensure your home's electrical safety",
                "guarantee": "licensed and insured professionals"
            },
            "roofing": {
                "offer": "free storm damage assessment",
                "benefit": "protect your home from the elements",
                "guarantee": "25-year warranty on materials"
            },
            "legal": {
                "offer": "free initial consultation",
                "benefit": "understand your legal options",
                "guarantee": "confidential and professional service"
            },
            "medical": {
                "offer": "same-day appointments available",
                "benefit": "get the care you need quickly",
                "guarantee": "board-certified physicians"
            },
            "default": {
                "offer": "special pricing for new customers",
                "benefit": "experience our quality service",
                "guarantee": "satisfaction guaranteed"
            }
        }
        
        return value_props.get(service_type, value_props["default"])