"""
AI Recommendation Generator using Requesty.ai

Generates intelligent recommendations for:
- Campaign strategies
- Assistable voice configuration
- GHL workflow setup
- Emergency handling protocols
"""

import json
import logging
from typing import Dict, Any, List

from ai.requesty_client import get_client

logger = logging.getLogger(__name__)


class AIRecommender:
    """Generate AI-powered recommendations for business automation"""
    
    def __init__(self):
        self.llm_client = get_client()
    
    async def generate(self, analysis_data: Dict[str, Any]) -> Dict[str, Any]:
        """Generate recommendations - matches generator interface"""
        return await self.generate_recommendations(analysis_data)
    
    async def generate_recommendations(
        self,
        analysis_data: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Generate comprehensive AI recommendations
        
        Args:
            analysis_data: Output from blueprint analysis
        
        Returns:
            Dict with campaigns, voice config, workflows
        """
        try:
            # Extract key business data
            business_type = analysis_data.get("business_type", {})
            services = analysis_data.get("services", {})
            emergency_protocols = analysis_data.get("emergency_protocols", {})
            pricing = analysis_data.get("pricing", {})
            
            # Build context prompt
            prompt = self._build_recommendation_prompt(
                business_type,
                services,
                emergency_protocols,
                pricing
            )
            
            # Use reasoning model for business analysis and recommendations
            response = self.llm_client.chat(
                messages=[
                    {"role": "system", "content": self._get_system_prompt()},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.3,
                max_tokens=2048,
                task_type="analysis"  # Uses anthropic/claude-sonnet-4-5 for deep analysis
            )
            
            # Parse AI response
            content = response.choices[0].message.content.strip()
            recommendations = self._parse_ai_response(content)
            
            return recommendations
            
        except Exception as e:
            logger.error(f"AI recommendation generation failed: {e}")
            return self._fallback_recommendations()
    
    def _get_system_prompt(self) -> str:
        """System prompt for AI recommendations"""
        return """You are an expert in home services business automation and AI deployment.

Your role is to analyze business data and generate:
1. Campaign strategies (lead nurture, emergency response, seasonal, review collection)
2. Voice AI configuration (tone, emergency handling, appointment booking)
3. GHL workflow recommendations
4. Quick wins and long-term strategy

Return ONLY valid JSON with this structure:
{
  "campaigns": [
    {
      "name": "Campaign Name",
      "type": "lead_nurture|emergency_response|seasonal|review_collection",
      "description": "Brief description",
      "estimated_roi": "percentage or multiplier",
      "priority": 1-10,
      "triggers": ["trigger_1", "trigger_2"],
      "sequence": [
        {"delay_hours": 0, "action": "send_sms", "template": "template_name"}
      ]
    }
  ],
  "voice_config": {
    "tone": "professional|friendly|urgent",
    "emergency_keywords": ["keyword1", "keyword2"],
    "greeting_script": "AI greeting text",
    "appointment_booking": true|false,
    "transfer_conditions": ["condition1", "condition2"]
  },
  "workflows": [
    {
      "name": "Workflow Name",
      "trigger": "form_submit|call_completed|etc",
      "actions": [
        {"type": "send_sms", "template": "template_name"},
        {"type": "create_opportunity", "pipeline": "pipeline_name"}
      ]
    }
  ],
  "quick_wins": ["Action 1", "Action 2", "Action 3"],
  "long_term_strategy": "Strategic recommendations paragraph"
}

Be specific and actionable. Base recommendations on the business type and services."""
    
    def _build_recommendation_prompt(
        self,
        business_type: Dict,
        services: Dict,
        emergency_protocols: Dict,
        pricing: Dict
    ) -> str:
        """Build detailed prompt from analysis data"""
        service_list = services.get("main_services", [])
        has_emergency = emergency_protocols.get("has_emergency_services", False)
        industry = business_type.get("industry", "home services")
        
        prompt = f"""Analyze this home services business and generate comprehensive automation recommendations:

**Business Type:** {industry}

**Services Offered:**
{self._format_list(service_list[:10])}

**Emergency Services:** {'Yes' if has_emergency else 'No'}
{f"Emergency Priority Score: {emergency_protocols.get('priority_score', 0):.2f}" if has_emergency else ""}

**Pricing Transparency:** {pricing.get('price_transparency', 0)*100:.0f}%

**Coverage Areas:** {', '.join(services.get('service_areas', ['Local'])[:5])}

Generate recommendations for:
1. **Campaigns**: 3-5 specific campaigns with triggers and sequences
2. **Voice AI Config**: Tone, emergency handling, greeting script
3. **GHL Workflows**: 3-5 workflows with specific triggers and actions
4. **Quick Wins**: 5 immediate actions to implement
5. **Long-term Strategy**: 2-3 paragraph strategic vision

Focus on revenue generation and emergency handling if applicable."""
        
        return prompt
    
    def _format_list(self, items: List[str]) -> str:
        """Format list for prompt"""
        if not items:
            return "- None specified"
        return "\n".join([f"- {item}" for item in items])
    
    def _parse_ai_response(self, content: str) -> Dict[str, Any]:
        """Parse AI JSON response"""
        # Remove markdown code blocks if present
        if content.startswith("```"):
            lines = content.split("\n")
            content = "\n".join(lines[1:-1]) if len(lines) > 2 else content
            if content.startswith("json"):
                content = content[4:].strip()
        
        try:
            return json.loads(content)
        except json.JSONDecodeError as e:
            logger.error(f"Failed to parse AI response: {e}")
            logger.debug(f"Content: {content}")
            return self._fallback_recommendations()
    
    def _fallback_recommendations(self) -> Dict[str, Any]:
        """Fallback recommendations if AI fails"""
        return {
            "campaigns": [
                {
                    "name": "Lead Nurture Campaign",
                    "type": "lead_nurture",
                    "description": "Automated follow-up sequence for new leads",
                    "estimated_roi": "3-5x",
                    "priority": 8,
                    "triggers": ["form_submit", "website_visit"],
                    "sequence": [
                        {"delay_hours": 0, "action": "send_sms", "template": "welcome"},
                        {"delay_hours": 24, "action": "send_email", "template": "value_prop"},
                        {"delay_hours": 72, "action": "send_sms", "template": "offer"}
                    ]
                }
            ],
            "voice_config": {
                "tone": "professional",
                "emergency_keywords": ["emergency", "urgent", "help", "asap"],
                "greeting_script": "Thank you for calling. How can I help you today?",
                "appointment_booking": True,
                "transfer_conditions": ["complex_issue", "pricing_over_threshold"]
            },
            "workflows": [
                {
                    "name": "Review Request Automation",
                    "trigger": "job_completed",
                    "actions": [
                        {"type": "wait", "duration": "24 hours"},
                        {"type": "send_sms", "template": "review_request"}
                    ]
                }
            ],
            "quick_wins": [
                "Set up 24/7 AI receptionist for after-hours calls",
                "Create automated review request system",
                "Implement emergency keyword detection",
                "Set up lead scoring and qualification",
                "Create seasonal campaign calendar"
            ],
            "long_term_strategy": "Focus on building a comprehensive database reactivation system with seasonal campaigns. Implement advanced lead scoring to prioritize high-value opportunities. Develop multi-channel nurture sequences to maximize conversion rates."
        }


class AssistableConfigGenerator:
    """Generate Assistable voice AI configuration JSON"""
    
    @staticmethod
    def generate_config(
        business_name: str,
        recommendations: Dict[str, Any],
        services: List[str],
        emergency_protocols: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Generate complete Assistable configuration
        
        Returns:
            JSON config ready for Assistable API
        """
        voice_config = recommendations.get("voice_config", {})
        
        return {
            "assistant_name": f"{business_name} AI Receptionist",
            "voice": {
                "provider": "elevenlabs",
                "voice_id": "professional_male",  # Configurable
                "stability": 0.5,
                "similarity_boost": 0.75
            },
            "greeting": voice_config.get(
                "greeting_script",
                f"Thank you for calling {business_name}. How can I help you today?"
            ),
            "tone": voice_config.get("tone", "professional"),
            "knowledge_base": {
                "services": services,
                "emergency_keywords": voice_config.get("emergency_keywords", []),
                "appointment_booking_enabled": voice_config.get("appointment_booking", True)
            },
            "emergency_handling": {
                "enabled": emergency_protocols.get("has_emergency_services", False),
                "keywords": voice_config.get("emergency_keywords", []),
                "priority_routing": True,
                "escalation_sms": True
            },
            "integrations": {
                "calendar": "gohighlevel",
                "crm": "gohighlevel",
                "sms": "gohighlevel"
            },
            "call_flows": {
                "appointment_booking": True,
                "emergency_detection": True,
                "lead_qualification": True,
                "transfer_enabled": True
            }
        }


class GHLWorkflowGenerator:
    """Generate GoHighLevel workflow JSON"""
    
    @staticmethod
    def generate_workflows(
        recommendations: Dict[str, Any]
    ) -> List[Dict[str, Any]]:
        """
        Generate GHL workflow configurations
        
        Returns:
            List of workflow JSON configs
        """
        workflows = recommendations.get("workflows", [])
        campaigns = recommendations.get("campaigns", [])
        
        ghl_workflows = []
        
        # Convert recommendation workflows to GHL format
        for workflow in workflows:
            ghl_workflows.append({
                "name": workflow.get("name"),
                "trigger": {
                    "type": workflow.get("trigger"),
                    "conditions": []
                },
                "actions": [
                    {
                        "type": action.get("type"),
                        "config": action
                    }
                    for action in workflow.get("actions", [])
                ]
            })
        
        # Convert campaigns to workflows
        for campaign in campaigns:
            ghl_workflows.append({
                "name": campaign.get("name"),
                "trigger": {
                    "type": campaign.get("triggers", ["manual"])[0],
                    "conditions": []
                },
                "actions": [
                    {
                        "type": step.get("action"),
                        "delay": step.get("delay_hours", 0) * 3600,  # Convert to seconds
                        "config": {
                            "template": step.get("template")
                        }
                    }
                    for step in campaign.get("sequence", [])
                ]
            })
        
        return ghl_workflows
