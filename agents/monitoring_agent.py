"""Monitoring Agent - System health and performance monitoring"""

import logging
from typing import Dict, Any

from ai.requesty_client import chat

logger = logging.getLogger(__name__)


class MonitoringAgent:
    """
    System monitoring agent
    
    Responsibilities:
    - Health checks
    - Performance monitoring
    - Alert generation
    
    Model Selection:
    - Uses task_type="cost_optimized" (Groq OSS 120B)
    - Reason: High frequency checks, pattern matching, ultra-low-cost
    - Cost: ~$0.0002-0.001 per health check
    """
    
    async def execute(self, input_data: Dict[str, Any], session_id: str) -> Dict[str, Any]:
        """Execute monitoring checks"""
        logger.info(f"Monitoring agent executing for session {session_id}")
        
        # Placeholder - would check:
        # 1. Queue health
        # 2. Database performance
        # 3. LLM budget status
        # 4. Campaign metrics
        
        return {"status": "healthy"}
    
    async def analyze_system_logs(
        self,
        logs: str,
        metrics: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Analyze logs and metrics for anomalies with cost-optimized model"""
        prompt = f"""
System Metrics:
{metrics}

Recent Logs (last 100 lines):
{logs[:2000]}

Analyze for:
1. Anomalies or errors
2. Performance degradation
3. Resource bottlenecks
4. Security concerns

Return: {{"status": "healthy|warning|critical", "issues": [...], "recommendations": [...]}}
"""
        
        response = chat(
            messages=[
                {"role": "system", "content": "You are a systems reliability engineer analyzing logs."},
                {"role": "user", "content": prompt}
            ],
            task_type="cost_optimized",  # Groq OSS for ultra-cheap monitoring
            temperature=0.1,
            max_tokens=512
        )
        
        return {"analysis": response.choices[0].message.content}
