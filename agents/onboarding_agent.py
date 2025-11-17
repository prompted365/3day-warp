"""Onboarding Agent - Orchestrates new client onboarding"""

import logging
from typing import Dict, Any

from ai.requesty_client import chat

logger = logging.getLogger(__name__)


class OnboardingAgent:
    """
    Client onboarding agent
    
    Responsibilities:
    - New client setup
    - GHL workspace configuration
    - Initial campaign deployment
    
    Model Selection:
    - Uses task_type="reasoning" (Claude Sonnet 4.5)
    - Reason: Complex decision trees, multi-step workflows, tool use
    - Cost: ~$0.05-0.20 per onboarding session
    """
    
    async def execute(self, input_data: Dict[str, Any], session_id: str) -> Dict[str, Any]:
        """Execute onboarding workflow"""
        logger.info(f"Onboarding agent executing for session {session_id}")
        
        # Placeholder - would orchestrate:
        # 1. Blueprint analysis
        # 2. GHL location setup
        # 3. Campaign deployment
        # 4. Training delivery
        
        return {"status": "onboarding_complete"}
    
    async def generate_onboarding_plan(
        self,
        business_data: Dict[str, Any],
        blueprint_result: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Generate comprehensive onboarding plan with reasoning model"""
        prompt = f"""
Business Analysis:
{business_data}

Blueprint Results:
{blueprint_result}

Generate a detailed onboarding plan including:
1. GHL setup steps (prioritized)
2. Assistable configuration steps
3. Campaign deployment sequence
4. Training schedule
5. Go-live checklist
6. Edge cases and contingencies

Return JSON format with timeline and dependencies.
"""
        
        response = chat(
            messages=[
                {"role": "system", "content": "You are an expert in home services business automation and systematic onboarding."},
                {"role": "user", "content": prompt}
            ],
            task_type="reasoning",  # Claude Sonnet 4.5 for complex planning
            temperature=0.2,
            max_tokens=2048
        )
        
        return {"plan": response.choices[0].message.content}
