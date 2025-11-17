"""
Blueprint Analysis Tool Handlers

Wraps existing blueprint_engine with production-grade error handling
and Requesty.ai integration for AI-powered analysis.
"""

import asyncio
import logging
from typing import Dict, Any
from pydantic import BaseModel

from blueprint_builder.blueprint_engine import BlueprintEngine
from ai.requesty_client import get_client

logger = logging.getLogger(__name__)


def analyze_blueprint_handler(input_data: BaseModel) -> Dict[str, Any]:
    """
    Analyze website and generate CRM blueprint
    
    Args:
        input_data: Validated BlueprintAnalysisInput
    
    Returns:
        BlueprintAnalysisOutput dict
    """
    url = str(input_data.url)
    timeout = input_data.timeout_seconds
    
    logger.info(f"Starting blueprint analysis for {url}")
    
    try:
        # Initialize blueprint engine
        engine = BlueprintEngine(config={
            "max_analysis_time": timeout,
            "parallel_workers": 8,
            "enable_caching": True
        })
        
        # Run analysis (async)
        result = asyncio.run(engine.analyze_website(url))
        
        if not result or "error" in result:
            return {
                "url": url,
                "business_name": None,
                "industry": None,
                "services": [],
                "lead_magnets": [],
                "pain_points": [],
                "competitors": [],
                "recommended_campaigns": [],
                "blueprint": {},
                "success": False,
                "error": result.get("error", "Analysis failed")
            }
        
        # Extract key data
        business_info = result.get("business_info", {})
        automation_content = result.get("automation_content", {})
        metadata = result.get("metadata", {})
        
        # Use AI to enrich analysis with recommendations
        recommendations = _generate_ai_recommendations(result)
        
        return {
            "url": url,
            "business_name": business_info.get("name"),
            "industry": business_info.get("type", {}).get("industry"),
            "services": business_info.get("services", {}).get("main_services", []),
            "lead_magnets": _extract_lead_magnets(result),
            "pain_points": _extract_pain_points(result),
            "competitors": business_info.get("competitors", []),
            "recommended_campaigns": recommendations.get("campaigns", []),
            "blueprint": {
                "conversation_flows": automation_content.get("conversation_flows", {}),
                "workflows": automation_content.get("workflows", {}),
                "emergency_protocols": result.get("emergency_data", {}).get("protocols", {}),
                "pricing_scripts": automation_content.get("pricing_scripts", {}),
                "confidence_scores": metadata.get("confidence_scores", {}),
                "recommendations": recommendations
            },
            "success": True,
            "error": None
        }
        
    except Exception as e:
        logger.error(f"Blueprint analysis failed for {url}: {e}", exc_info=True)
        return {
            "url": url,
            "business_name": None,
            "industry": None,
            "services": [],
            "lead_magnets": [],
            "pain_points": [],
            "competitors": [],
            "recommended_campaigns": [],
            "blueprint": {},
            "success": False,
            "error": str(e)
        }


def _generate_ai_recommendations(analysis_result: Dict[str, Any]) -> Dict[str, Any]:
    """
    Use Requesty.ai to generate strategic recommendations
    
    Args:
        analysis_result: Raw blueprint analysis
    
    Returns:
        AI-generated recommendations
    """
    try:
        client = get_client()
        
        # Build context prompt
        business_info = analysis_result.get("business_info", {})
        services = business_info.get("services", {}).get("main_services", [])
        business_type = business_info.get("type", {})
        
        prompt = f"""Analyze this business and recommend marketing campaigns:

Business Type: {business_type.get('industry', 'Unknown')}
Services: {', '.join(services[:5])}

Emergency Services: {analysis_result.get('emergency_data', {}).get('protocols', {}).get('has_emergency_services', False)}

Generate 3-5 campaign recommendations as JSON:
{{
  "campaigns": [
    {{
      "name": "Campaign Name",
      "type": "lead_nurture|emergency_response|seasonal|review_collection",
      "description": "Brief description",
      "estimated_roi": "percentage or multiplier",
      "priority": 1-10,
      "required_integrations": ["ghl", "assistable", etc.]
    }}
  ],
  "quick_wins": ["Actionable item 1", "Actionable item 2"],
  "long_term_strategy": "Strategic recommendations"
}}

Return ONLY valid JSON, no markdown."""
        
        response = client.chat(
            messages=[
                {"role": "system", "content": "You are a CRM strategy expert. Return only valid JSON."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.3,
            max_tokens=1024
        )
        
        # Parse response
        content = response.choices[0].message.content.strip()
        
        # Remove markdown code blocks if present
        if content.startswith("```"):
            lines = content.split("\n")
            content = "\n".join(lines[1:-1]) if len(lines) > 2 else content
            if content.startswith("json"):
                content = content[4:].strip()
        
        import json
        recommendations = json.loads(content)
        
        return recommendations
        
    except Exception as e:
        logger.error(f"AI recommendation generation failed: {e}")
        return {
            "campaigns": [],
            "quick_wins": [],
            "long_term_strategy": "Manual analysis required"
        }


def _extract_lead_magnets(result: Dict[str, Any]) -> list:
    """Extract lead magnet opportunities from analysis"""
    lead_magnets = []
    
    # Look for common lead magnet patterns
    content_analysis = result.get("analysis", {}).get("content_analysis", {})
    
    # Emergency services = free inspection offer
    if result.get("emergency_data", {}).get("protocols", {}).get("has_emergency_services"):
        lead_magnets.append({
            "type": "emergency_inspection",
            "title": "24/7 Emergency Inspection",
            "description": "Free emergency service evaluation"
        })
    
    # Pricing data = quote calculator
    if result.get("business_info", {}).get("pricing"):
        lead_magnets.append({
            "type": "quote_calculator",
            "title": "Instant Quote Tool",
            "description": "Get pricing estimate in seconds"
        })
    
    # Services = consultation offer
    services = result.get("business_info", {}).get("services", {}).get("main_services", [])
    if services:
        lead_magnets.append({
            "type": "consultation",
            "title": "Free Consultation",
            "description": f"Expert advice on {services[0] if services else 'your project'}"
        })
    
    return lead_magnets[:3]  # Top 3


def _extract_pain_points(result: Dict[str, Any]) -> list:
    """Extract customer pain points from content"""
    pain_points = []
    
    # Emergency services = urgency pain point
    if result.get("emergency_data", {}).get("protocols", {}).get("has_emergency_services"):
        pain_points.append("Need immediate response to urgent issues")
        pain_points.append("Worried about service availability after hours")
    
    # Pricing visibility = cost transparency
    pricing = result.get("business_info", {}).get("pricing", {})
    if not pricing or pricing.get("transparency") == "low":
        pain_points.append("Uncertain about service costs and pricing")
    
    # Service complexity
    services = result.get("business_info", {}).get("services", {}).get("main_services", [])
    if len(services) > 3:
        pain_points.append("Overwhelmed by service options and choices")
    
    # Default pain points for lead-based businesses
    business_type = result.get("business_info", {}).get("type", {})
    if business_type.get("business_model") == "lead_based":
        pain_points.append("Difficulty finding reliable service providers")
        pain_points.append("Concerned about quality and trustworthiness")
    
    return pain_points[:5]  # Top 5
