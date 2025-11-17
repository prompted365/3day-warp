"""
Demo Link Generator

Creates shareable demo links for Blueprint analysis results.
Stores results in state management and generates public URLs.
"""

import json
import hashlib
import logging
from typing import Dict, Any
from datetime import datetime, timedelta

logger = logging.getLogger(__name__)


class DemoLinkGenerator:
    """Generate shareable demo links for blueprint results"""
    
    def __init__(self, base_url: str = "https://3dayagency.ai/demo"):
        self.base_url = base_url
    
    def generate_demo_link(
        self,
        blueprint_result: Dict[str, Any],
        expires_in_hours: int = 168  # 7 days default
    ) -> Dict[str, str]:
        """
        Generate a shareable demo link
        
        Args:
            blueprint_result: Full blueprint analysis output
            expires_in_hours: Link expiration time (default 7 days)
        
        Returns:
            Dict with demo_url, share_url, admin_url
        """
        # Generate unique ID from business URL and timestamp
        business_url = blueprint_result.get("data", {}).get("url", "unknown")
        timestamp = datetime.utcnow().isoformat()
        
        unique_string = f"{business_url}:{timestamp}"
        demo_id = hashlib.sha256(unique_string.encode()).hexdigest()[:16]
        
        # Calculate expiration
        expires_at = datetime.utcnow() + timedelta(hours=expires_in_hours)
        
        # Store in state management (would integrate with state/store.py)
        self._store_demo_result(demo_id, blueprint_result, expires_at)
        
        # Generate URLs
        demo_url = f"{self.base_url}/{demo_id}"
        share_url = f"{self.base_url}/{demo_id}/share"
        admin_url = f"{self.base_url}/{demo_id}/admin"
        
        return {
            "demo_id": demo_id,
            "demo_url": demo_url,
            "share_url": share_url,
            "admin_url": admin_url,
            "expires_at": expires_at.isoformat(),
            "qr_code_url": f"{self.base_url}/{demo_id}/qr"
        }
    
    def _store_demo_result(
        self,
        demo_id: str,
        blueprint_result: Dict[str, Any],
        expires_at: datetime
    ):
        """Store demo result in state management"""
        # TODO: Integrate with state/store.py
        logger.info(f"Demo result stored with ID: {demo_id}, expires: {expires_at}")
        
        # For now, just log. Will integrate with DB in Phase 5
        demo_metadata = {
            "demo_id": demo_id,
            "business_url": blueprint_result.get("data", {}).get("url"),
            "business_name": blueprint_result.get("data", {}).get("business_info", {}).get("name"),
            "created_at": datetime.utcnow().isoformat(),
            "expires_at": expires_at.isoformat(),
            "view_count": 0
        }
        
        logger.debug(f"Demo metadata: {json.dumps(demo_metadata, indent=2)}")


class DemoPresenter:
    """Format blueprint results for demo presentation"""
    
    @staticmethod
    def format_for_demo(blueprint_result: Dict[str, Any]) -> Dict[str, Any]:
        """
        Format blueprint for demo view
        
        Returns:
            Simplified, user-friendly version of results
        """
        data = blueprint_result.get("data", {})
        formatted = blueprint_result.get("formatted_outputs", {})
        
        business_info = data.get("business_info", {})
        ai_recommendations = data.get("ai_recommendations", {})
        
        return {
            "business": {
                "name": business_info.get("name", "Unknown Business"),
                "type": business_info.get("type", {}).get("industry", "Home Services"),
                "services": business_info.get("services", {}).get("main_services", [])[:5],
                "emergency_capable": data.get("emergency_data", {}).get("protocols", {}).get("has_emergency_services", False)
            },
            "automation_opportunities": {
                "campaigns": ai_recommendations.get("campaigns", []),
                "quick_wins": ai_recommendations.get("quick_wins", []),
                "estimated_roi": DemoPresenter._calculate_roi_estimate(ai_recommendations)
            },
            "voice_ai_preview": {
                "greeting": formatted.get("assistable", {}).get("greeting", ""),
                "tone": formatted.get("assistable", {}).get("tone", "professional"),
                "capabilities": [
                    "24/7 call handling",
                    "Appointment booking",
                    "Emergency detection",
                    "Lead qualification"
                ]
            },
            "workflows": {
                "count": len(formatted.get("ghl_workflows", [])),
                "highlights": [wf.get("name") for wf in formatted.get("ghl_workflows", [])[:3]]
            },
            "processing_time": blueprint_result.get("processing_time", 0),
            "confidence_score": data.get("metadata", {}).get("confidence_scores", {}).get("overall", 0.0)
        }
    
    @staticmethod
    def _calculate_roi_estimate(recommendations: Dict[str, Any]) -> str:
        """Calculate estimated ROI from campaigns"""
        campaigns = recommendations.get("campaigns", [])
        
        if not campaigns:
            return "3-5x"
        
        # Parse ROI from campaigns
        roi_values = []
        for campaign in campaigns:
            roi_str = campaign.get("estimated_roi", "")
            if "-" in roi_str:
                # Parse "3-5x" format
                try:
                    low = float(roi_str.split("-")[0].replace("x", ""))
                    roi_values.append(low)
                except ValueError:
                    pass
        
        if roi_values:
            avg_roi = sum(roi_values) / len(roi_values)
            return f"{avg_roi:.0f}-{avg_roi+2:.0f}x"
        
        return "3-5x"


class DemoAnalytics:
    """Track demo link analytics"""
    
    @staticmethod
    def track_view(demo_id: str, visitor_data: Dict[str, Any]):
        """Track demo view event"""
        event = {
            "demo_id": demo_id,
            "event_type": "view",
            "timestamp": datetime.utcnow().isoformat(),
            "visitor_data": visitor_data
        }
        logger.info(f"Demo view tracked: {demo_id}")
        # TODO: Store in analytics DB
    
    @staticmethod
    def track_interaction(demo_id: str, interaction_type: str, metadata: Dict[str, Any]):
        """Track user interaction with demo"""
        event = {
            "demo_id": demo_id,
            "event_type": interaction_type,
            "timestamp": datetime.utcnow().isoformat(),
            "metadata": metadata
        }
        logger.info(f"Demo interaction: {demo_id} - {interaction_type}")
        # TODO: Store in analytics DB
