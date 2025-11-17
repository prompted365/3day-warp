"""Format analysis results for different API outputs"""

import json
from typing import Dict, Any, List
import logging
from datetime import datetime

logger = logging.getLogger(__name__)


class ResultFormatter:
    """Formats blueprint analysis results for various API integrations"""
    
    def __init__(self):
        self.formatters = {
            "ghl": self._format_for_ghl,
            "assistable": self._format_for_assistable,
            "universal": self._format_universal
        }
    
    async def format(self, data: Dict[str, Any], format_type: str) -> Dict[str, Any]:
        """Format data according to specified type"""
        if format_type not in self.formatters:
            logger.warning(f"Unknown format type: {format_type}, using universal")
            format_type = "universal"
        
        formatter = self.formatters[format_type]
        return await formatter(data)
    
    async def _format_for_ghl(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """Format data for GoHighLevel API"""
        return {
            "contact": {
                "website": data.get("url"),
                "businessType": data["business_info"]["type"].get("primary_industry", "general"),
                "tags": self._extract_ghl_tags(data),
                "customFields": {
                    "services": json.dumps([s["name"] for s in data["business_info"]["services"][:5]]),
                    "emergencyAvailable": str(any(s.get("emergency_available") for s in data["business_info"]["services"])),
                    "pricingModel": data["business_info"]["pricing"].get("pricing_model", {}).get("primary_model", "custom"),
                    "priceRange": self._format_price_range(data["business_info"]["pricing"]),
                    "urgencyScore": str(data["emergency_data"]["protocols"].get("priority_score", 0))
                }
            },
            "workflows": self._format_ghl_workflows(data["automation_content"]["workflows"]),
            "conversations": self._format_ghl_conversations(data["automation_content"]["conversation_flows"]),
            "opportunities": {
                "pipeline": "sales",
                "stage": "new",
                "value": self._estimate_opportunity_value(data),
                "probability": data["metadata"]["confidence_scores"].get("overall", 0.73)
            },
            "automations": {
                "campaigns": self._format_ghl_campaigns(data),
                "triggers": self._extract_ghl_triggers(data)
            }
        }
    
    async def _format_for_assistable(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """Format data for Assistable.ai API"""
        return {
            "business": {
                "url": data.get("url"),
                "industry": data["business_info"]["type"].get("primary_industry"),
                "services": [{
                    "name": s["name"],
                    "category": s.get("category", "general"),
                    "urgency": s.get("emergency_available", False),
                    "pricing": s.get("pricing_model", "custom")
                } for s in data["business_info"]["services"]]
            },
            "assistants": self._format_assistable_assistants(data),
            "knowledgeBase": {
                "services": self._format_service_knowledge(data["business_info"]["services"]),
                "pricing": self._format_pricing_knowledge(data["business_info"]["pricing"]),
                "policies": self._extract_policies(data),
                "faqs": self._generate_faqs(data)
            },
            "conversationFlows": data["automation_content"]["conversation_flows"],
            "integrations": {
                "required": self._identify_required_integrations(data),
                "webhooks": self._generate_webhook_endpoints(data)
            },
            "aiSettings": {
                "temperature": 0.7,
                "model": "gpt-4",
                "responseStyle": self._determine_response_style(data),
                "escalationRules": self._generate_escalation_rules(data)
            }
        }
    
    async def _format_universal(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """Format data in universal JSON structure"""
        return {
            "metadata": {
                "version": "1.0",
                "generated_at": datetime.utcnow().isoformat(),
                "analysis_time": data.get("processing_time", 0),
                "confidence": data["metadata"]["confidence_scores"]
            },
            "business": {
                "url": data.get("url"),
                "type": data["business_info"]["type"],
                "services": data["business_info"]["services"],
                "pricing": data["business_info"]["pricing"],
                "contact": data["business_info"]["contact"]
            },
            "emergency_protocols": data["emergency_data"],
            "automation": {
                "conversation_flows": data["automation_content"]["conversation_flows"],
                "workflows": data["automation_content"]["workflows"],
                "pricing_scripts": data["automation_content"]["pricing_scripts"]
            },
            "recommendations": data["metadata"]["recommendations"],
            "implementation": {
                "priority_order": self._generate_implementation_order(data),
                "estimated_setup_time": self._estimate_setup_time(data),
                "required_resources": self._identify_required_resources(data)
            }
        }
    
    def _extract_ghl_tags(self, data: Dict[str, Any]) -> List[str]:
        """Extract relevant tags for GHL contact"""
        tags = []
        
        # Service-based tags
        for service in data["business_info"]["services"][:3]:
            tags.append(service["type"].replace("_", "-"))
        
        # Emergency tag
        if data["emergency_data"]["protocols"].get("detected_emergencies"):
            tags.append("emergency-service")
        
        # Pricing model tag
        pricing_model = data["business_info"]["pricing"].get("pricing_model", {})
        if pricing_model.get("primary_model"):
            tags.append(f"pricing-{pricing_model['primary_model']}")
        
        # Add general tags
        tags.extend(["blueprint-analyzed", "auto-imported"])
        
        return tags
    
    def _format_price_range(self, pricing_data: Dict[str, Any]) -> str:
        """Format price range for display"""
        if not pricing_data.get("prices"):
            return "Contact for pricing"
        
        prices = [p.get("numeric_value", 0) for p in pricing_data["prices"] if p.get("numeric_value")]
        if not prices:
            return "Variable pricing"
        
        min_price = min(prices)
        max_price = max(prices)
        currency = pricing_data.get("currency", "USD")
        
        if min_price == max_price:
            return f"{currency} {min_price:,.0f}"
        else:
            return f"{currency} {min_price:,.0f} - {max_price:,.0f}"
    
    def _format_ghl_workflows(self, workflows: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Format workflows for GHL import"""
        ghl_workflows = []
        
        for workflow in workflows[:5]:  # Limit to top 5
            ghl_workflows.append({
                "name": workflow["name"],
                "description": workflow["description"],
                "trigger": workflow["triggers"][0] if workflow.get("triggers") else "manual",
                "actions": self._convert_workflow_steps_to_ghl(workflow["steps"]),
                "active": True,
                "priority": workflow.get("priority", 99)
            })
        
        return ghl_workflows
    
    def _format_ghl_conversations(self, flows: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Format conversation flows for GHL"""
        ghl_conversations = []
        
        for flow in flows:
            ghl_conversations.append({
                "name": flow["flow_data"]["name"],
                "type": flow["flow_type"],
                "nodes": self._convert_flow_nodes_to_ghl(flow["flow_data"]["nodes"]),
                "active": True,
                "conversion_rate": flow.get("estimated_conversion", 0.73)
            })
        
        return ghl_conversations
    
    def _estimate_opportunity_value(self, data: Dict[str, Any]) -> float:
        """Estimate opportunity value based on pricing data"""
        pricing = data["business_info"]["pricing"]
        
        if pricing.get("prices"):
            prices = [p.get("numeric_value", 0) for p in pricing["prices"] if p.get("numeric_value")]
            if prices:
                avg_price = sum(prices) / len(prices)
                # Assume 12-month customer lifetime for services
                if pricing.get("pricing_model", {}).get("primary_model") == "subscription":
                    return avg_price * 12
                else:
                    return avg_price * 3  # Assume 3 transactions
        
        # Default opportunity value
        return 1000.0
    
    def _format_ghl_campaigns(self, data: Dict[str, Any]) -> List[Dict[str, str]]:
        """Format campaigns for GHL"""
        campaigns = []
        
        # Lead nurture campaign
        if data["automation_content"]["conversation_flows"]:
            campaigns.append({
                "name": "Lead Nurture Campaign",
                "type": "email_sms",
                "goal": "Convert leads to customers",
                "duration": "14 days"
            })
        
        # Review campaign
        campaigns.append({
            "name": "Review Generation Campaign",
            "type": "sms",
            "goal": "Generate 5-star reviews",
            "duration": "ongoing"
        })
        
        # Reengagement campaign
        campaigns.append({
            "name": "Customer Win-Back Campaign",
            "type": "email_sms",
            "goal": "Reactivate past customers",
            "duration": "30 days"
        })
        
        return campaigns
    
    def _extract_ghl_triggers(self, data: Dict[str, Any]) -> List[Dict[str, str]]:
        """Extract automation triggers for GHL"""
        triggers = []
        
        # Form submission trigger
        triggers.append({
            "type": "form_submission",
            "action": "start_lead_qualification"
        })
        
        # Tag-based triggers
        if data["emergency_data"]["protocols"].get("detected_emergencies"):
            triggers.append({
                "type": "tag_added",
                "tag": "emergency",
                "action": "start_emergency_flow"
            })
        
        # Time-based triggers
        triggers.append({
            "type": "time_delay",
            "delay": "24_hours_no_response",
            "action": "send_followup"
        })
        
        return triggers
    
    def _convert_workflow_steps_to_ghl(self, steps: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Convert workflow steps to GHL format"""
        ghl_steps = []
        
        for step in steps:
            ghl_step = {
                "id": step["id"],
                "type": self._map_step_type_to_ghl(step["type"]),
                "action": step["action"],
                "duration": step.get("duration", "immediate")
            }
            
            # Add type-specific properties
            if step["type"] == "communication":
                ghl_step["template"] = "dynamic"
                ghl_step["channels"] = step.get("channels", ["email"])
            elif step["type"] == "decision":
                ghl_step["branches"] = step.get("branches", {})
            
            ghl_steps.append(ghl_step)
        
        return ghl_steps
    
    def _map_step_type_to_ghl(self, step_type: str) -> str:
        """Map workflow step types to GHL action types"""
        type_map = {
            "communication": "send_message",
            "data_collection": "update_contact",
            "automation": "internal_notification",
            "decision": "if_else",
            "assignment": "assign_user",
            "task": "create_task",
            "scheduling": "book_appointment",
            "alert": "send_notification"
        }
        
        return type_map.get(step_type, "wait")
    
    def _convert_flow_nodes_to_ghl(self, nodes: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Convert conversation flow nodes to GHL format"""
        ghl_nodes = []
        
        for node in nodes:
            ghl_node = {
                "id": node["id"],
                "type": node["type"],
                "content": node.get("content", ""),
                "next": node.get("next"),
                "delay": node.get("delay", 0)
            }
            
            # Add type-specific properties
            if node["type"] == "quick_reply":
                ghl_node["options"] = node.get("options", [])
            elif node["type"] == "question":
                ghl_node["collect"] = node.get("collect", "response")
            
            ghl_nodes.append(ghl_node)
        
        return ghl_nodes
    
    def _format_assistable_assistants(self, data: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Format AI assistants for Assistable"""
        assistants = []
        
        # Main service assistant
        assistants.append({
            "name": "Service Specialist",
            "role": "primary",
            "capabilities": [
                "answer_service_questions",
                "provide_pricing",
                "book_appointments",
                "qualify_leads"
            ],
            "knowledge_domains": [s["type"] for s in data["business_info"]["services"][:5]],
            "personality": "professional_friendly"
        })
        
        # Emergency assistant if applicable
        if data["emergency_data"]["protocols"].get("detected_emergencies"):
            assistants.append({
                "name": "Emergency Response",
                "role": "specialized",
                "capabilities": [
                    "handle_emergencies",
                    "dispatch_immediate_help",
                    "provide_safety_instructions"
                ],
                "trigger_keywords": [kw for e in data["emergency_data"]["protocols"]["detected_emergencies"] 
                                    for kw in e.get("keywords_found", [])],
                "personality": "calm_authoritative"
            })
        
        # Sales assistant
        assistants.append({
            "name": "Sales Consultant",
            "role": "sales",
            "capabilities": [
                "handle_objections",
                "provide_quotes",
                "close_deals",
                "upsell_services"
            ],
            "conversion_target": 0.73,
            "personality": "persuasive_consultative"
        })
        
        return assistants
    
    def _format_service_knowledge(self, services: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Format service information for knowledge base"""
        knowledge = []
        
        for service in services:
            knowledge.append({
                "service_name": service["name"],
                "category": service.get("category", "general"),
                "key_features": service.get("features", []),
                "pricing_model": service.get("pricing_model", "custom"),
                "target_audience": service.get("target_audience", []),
                "emergency_available": service.get("emergency_available", False),
                "typical_duration": self._estimate_service_duration(service["type"]),
                "common_questions": self._generate_service_faqs(service)
            })
        
        return knowledge
    
    def _format_pricing_knowledge(self, pricing_data: Dict[str, Any]) -> Dict[str, Any]:
        """Format pricing information for knowledge base"""
        return {
            "pricing_model": pricing_data.get("pricing_model", {}),
            "price_ranges": self._extract_price_ranges(pricing_data),
            "discounts": pricing_data.get("discounts_offers", {}),
            "payment_options": self._extract_payment_options(pricing_data),
            "value_propositions": pricing_data.get("value_propositions", []),
            "transparency_level": pricing_data.get("price_transparency", 0)
        }
    
    def _extract_policies(self, data: Dict[str, Any]) -> List[Dict[str, str]]:
        """Extract business policies from data"""
        policies = []
        
        # Standard policies
        policies.append({
            "type": "cancellation",
            "policy": "24-hour cancellation notice required"
        })
        
        # Emergency policy if applicable
        if data["emergency_data"]["protocols"].get("emergency_services", {}).get("24_7_available"):
            policies.append({
                "type": "emergency",
                "policy": "24/7 emergency service available with priority response"
            })
        
        # Pricing policy
        if data["business_info"]["pricing"].get("value_propositions"):
            for vp in data["business_info"]["pricing"]["value_propositions"]:
                if vp["type"] == "guarantee":
                    policies.append({
                        "type": "satisfaction",
                        "policy": vp["text"]
                    })
        
        return policies
    
    def _generate_faqs(self, data: Dict[str, Any]) -> List[Dict[str, str]]:
        """Generate FAQs based on business data"""
        faqs = []
        
        # Service FAQs
        if data["business_info"]["services"]:
            primary_service = data["business_info"]["services"][0]
            faqs.append({
                "question": f"What {primary_service['name'].lower()} do you offer?",
                "answer": f"We provide comprehensive {primary_service['name'].lower()} including {', '.join([f['type'] for f in primary_service.get('features', [])[:3]])}"
            })
        
        # Pricing FAQ
        pricing = data["business_info"]["pricing"]
        if pricing.get("pricing_model", {}).get("primary_model"):
            model = pricing["pricing_model"]["primary_model"]
            faqs.append({
                "question": "How much do your services cost?",
                "answer": f"We offer {model} pricing. {self._format_price_range(pricing)}. Contact us for a detailed quote."
            })
        
        # Emergency FAQ
        if data["emergency_data"]["protocols"].get("emergency_services", {}).get("24_7_available"):
            faqs.append({
                "question": "Do you offer emergency services?",
                "answer": "Yes, we provide 24/7 emergency services with rapid response times."
            })
        
        # Booking FAQ
        faqs.append({
            "question": "How do I book your services?",
            "answer": "You can book our services through this chat, by calling us, or using our online booking system."
        })
        
        return faqs
    
    def _identify_required_integrations(self, data: Dict[str, Any]) -> List[str]:
        """Identify required integrations based on workflows"""
        integrations = set()
        
        # Basic integrations
        integrations.update(["calendar", "email", "sms"])
        
        # Workflow-specific integrations
        for workflow in data["automation_content"]["workflows"]:
            integrations.update(workflow.get("integrations_required", []))
        
        # Payment integration if pricing exists
        if data["business_info"]["pricing"].get("prices"):
            integrations.add("payment_processor")
        
        # Emergency dispatch if applicable
        if data["emergency_data"]["protocols"].get("detected_emergencies"):
            integrations.add("dispatch_system")
        
        return list(integrations)
    
    def _generate_webhook_endpoints(self, data: Dict[str, Any]) -> List[Dict[str, str]]:
        """Generate webhook endpoints for integrations"""
        endpoints = [
            {
                "event": "lead_created",
                "endpoint": "/webhooks/lead/created",
                "method": "POST"
            },
            {
                "event": "appointment_booked",
                "endpoint": "/webhooks/appointment/booked",
                "method": "POST"
            },
            {
                "event": "conversation_completed",
                "endpoint": "/webhooks/conversation/completed",
                "method": "POST"
            }
        ]
        
        # Emergency webhook if applicable
        if data["emergency_data"]["protocols"].get("detected_emergencies"):
            endpoints.append({
                "event": "emergency_triggered",
                "endpoint": "/webhooks/emergency/triggered",
                "method": "POST"
            })
        
        return endpoints
    
    def _determine_response_style(self, data: Dict[str, Any]) -> str:
        """Determine AI response style based on business type"""
        services = data["business_info"]["services"]
        if not services:
            return "professional_friendly"
        
        primary_service = services[0]["type"]
        
        style_map = {
            "legal": "formal_professional",
            "medical": "caring_professional",
            "dental": "friendly_reassuring",
            "financial": "trustworthy_expert",
            "emergency": "calm_authoritative",
            "beauty": "warm_enthusiastic",
            "fitness": "motivational_energetic"
        }
        
        return style_map.get(primary_service, "professional_friendly")
    
    def _generate_escalation_rules(self, data: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Generate escalation rules for AI assistants"""
        rules = [
            {
                "trigger": "customer_frustrated",
                "action": "transfer_to_human",
                "priority": "high"
            },
            {
                "trigger": "complex_technical_question",
                "action": "escalate_to_specialist",
                "priority": "medium"
            },
            {
                "trigger": "payment_issue",
                "action": "transfer_to_billing",
                "priority": "high"
            }
        ]
        
        # Emergency escalation
        if data["emergency_data"]["protocols"].get("detected_emergencies"):
            rules.insert(0, {
                "trigger": "emergency_keyword",
                "action": "immediate_human_transfer",
                "priority": "critical"
            })
        
        return rules
    
    def _generate_implementation_order(self, data: Dict[str, Any]) -> List[str]:
        """Generate recommended implementation order"""
        order = []
        
        # Emergency flows first if applicable
        if data["emergency_data"]["protocols"].get("detected_emergencies"):
            order.append("emergency_response_flow")
        
        # Core flows
        order.extend([
            "lead_qualification_workflow",
            "primary_conversation_flow",
            "appointment_booking_flow",
            "pricing_qualification_flow"
        ])
        
        # Additional workflows
        for workflow in data["automation_content"]["workflows"][:5]:
            if workflow["workflow_id"] not in order:
                order.append(workflow["workflow_id"])
        
        return order
    
    def _estimate_setup_time(self, data: Dict[str, Any]) -> Dict[str, int]:
        """Estimate setup time for implementation"""
        base_time = {
            "conversation_flows": len(data["automation_content"]["conversation_flows"]) * 2,
            "workflows": len(data["automation_content"]["workflows"]) * 3,
            "integrations": 5,
            "testing": 3
        }
        
        total_hours = sum(base_time.values())
        
        return {
            "total_hours": total_hours,
            "breakdown": base_time,
            "recommended_timeline": f"{(total_hours // 8) + 1} days"
        }
    
    def _identify_required_resources(self, data: Dict[str, Any]) -> List[str]:
        """Identify required resources for implementation"""
        resources = [
            "API credentials for integrations",
            "Business hours and timezone",
            "Staff contact information",
            "Service area/coverage details"
        ]
        
        # Pricing-specific resources
        if data["business_info"]["pricing"].get("prices"):
            resources.append("Payment processor account")
            resources.append("Detailed pricing structure")
        
        # Emergency-specific resources
        if data["emergency_data"]["protocols"].get("detected_emergencies"):
            resources.append("Emergency contact list")
            resources.append("On-call schedule")
            resources.append("Dispatch procedures")
        
        return resources
    
    def _estimate_service_duration(self, service_type: str) -> str:
        """Estimate typical service duration"""
        duration_map = {
            "plumbing": "1-3 hours",
            "hvac": "1-2 hours",
            "electrical": "1-4 hours",
            "roofing": "1-3 days",
            "legal": "30-60 minutes",
            "medical": "15-30 minutes",
            "dental": "30-90 minutes",
            "automotive": "1-4 hours",
            "cleaning": "2-4 hours",
            "landscaping": "2-8 hours",
            "pest_control": "30-60 minutes",
            "fitness": "30-60 minutes",
            "beauty": "30-120 minutes"
        }
        
        return duration_map.get(service_type, "varies")
    
    def _generate_service_faqs(self, service: Dict[str, Any]) -> List[str]:
        """Generate common questions for a service"""
        service_type = service["type"]
        
        common_questions = {
            "plumbing": [
                "Do you handle emergency leaks?",
                "Are you licensed and insured?",
                "Do you offer warranties on repairs?"
            ],
            "hvac": [
                "Do you service all brands?",
                "How often should I get maintenance?",
                "Do you offer emergency service?"
            ],
            "electrical": [
                "Are your electricians certified?",
                "Do you handle emergencies?",
                "Can you upgrade electrical panels?"
            ],
            "default": [
                "What areas do you serve?",
                "What are your hours?",
                "Do you offer free estimates?"
            ]
        }
        
        return common_questions.get(service_type, common_questions["default"])
    
    def _extract_price_ranges(self, pricing_data: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Extract structured price ranges"""
        ranges = []
        
        if pricing_data.get("pricing_structure", {}).get("tiers"):
            for tier in pricing_data["pricing_structure"]["tiers"]:
                ranges.append({
                    "tier": tier["tier"],
                    "min": tier["price_range"][0],
                    "max": tier["price_range"][1],
                    "currency": pricing_data.get("currency", "USD")
                })
        
        return ranges
    
    def _extract_payment_options(self, pricing_data: Dict[str, Any]) -> List[str]:
        """Extract available payment options"""
        options = ["Credit Card", "Debit Card"]  # Default options
        
        # Check for payment flexibility in value props
        for vp in pricing_data.get("value_propositions", []):
            if vp["type"] == "payment_flexibility":
                options.append("Payment Plans")
            elif vp["type"] == "installments":
                options.append("Installments")
        
        return options