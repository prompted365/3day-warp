"""Campaign Agent - Orchestrates campaign deployment"""

import logging
from typing import Dict, Any

from tools.registry import get_registry
from ai.requesty_client import chat

logger = logging.getLogger(__name__)


class CampaignAgent:
    """
    Campaign deployment agent
    
    Responsibilities:
    - Deploy campaigns to GHL
    - Monitor campaign performance
    - Optimize campaigns
    
    Model Selection:
    - Uses task_type="fast" (Gemini 2.5 Flash)
    - Reason: High volume, simple templating, cost-sensitive
    - Cost: ~$0.001-0.01 per campaign
    """
    
    def __init__(self):
        self.registry = get_registry()
    
    async def execute(self, input_data: Dict[str, Any], session_id: str) -> Dict[str, Any]:
        """Execute campaign deployment workflow"""
        logger.info(f"Campaign agent executing for session {session_id}")
        
        result = self.registry.execute(
            "deploy_campaign",
            input_data,
            session_id=session_id
        )
        
        return result
    
    async def generate_campaign_content(
        self,
        campaign_type: str,
        business_info: Dict[str, Any],
        template: str
    ) -> Dict[str, Any]:
        """Generate campaign messaging with fast, cost-optimized model"""
        prompt = f"""
Business: {business_info.get('name')}
Industry: {business_info.get('industry')}
Campaign Type: {campaign_type}

Generate:
1. Subject line (SMS: 160 chars, Email: 50 chars)
2. Body copy (SMS: 320 chars, Email: 200 words)
3. Call-to-action

Template: {template}
"""
        
        response = chat(
            messages=[
                {"role": "system", "content": "You are a direct-response copywriter for home services."},
                {"role": "user", "content": prompt}
            ],
            task_type="fast",  # Gemini 2.5 Flash for high-volume, low-cost
            temperature=0.7,
            max_tokens=512
        )
        
        return {"content": response.choices[0].message.content}
