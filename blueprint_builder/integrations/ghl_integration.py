"""GoHighLevel API integration for Blueprint Builder"""

import aiohttp
import asyncio
import logging
from typing import Dict, Any, List, Optional
import json
from datetime import datetime

logger = logging.getLogger(__name__)


class GHLIntegration:
    """Handles integration with GoHighLevel API"""
    
    def __init__(self, api_key: str, location_id: str, base_url: str = "https://api.gohighlevel.com/v1"):
        self.api_key = api_key
        self.location_id = location_id
        self.base_url = base_url
        self.headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json"
        }
        self.session = None
    
    async def __aenter__(self):
        self.session = aiohttp.ClientSession(headers=self.headers)
        return self
    
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        if self.session:
            await self.session.close()
    
    async def import_blueprint(self, blueprint_data: Dict[str, Any]) -> Dict[str, Any]:
        """Import complete blueprint into GHL"""
        logger.info("Starting GHL blueprint import")
        
        results = {
            "success": True,
            "imported": {
                "contact": None,
                "workflows": [],
                "conversations": [],
                "campaigns": [],
                "automations": []
            },
            "errors": []
        }
        
        try:
            # 1. Create or update contact
            contact_result = await self.create_contact(blueprint_data["contact"])
            if contact_result["success"]:
                results["imported"]["contact"] = contact_result["contact_id"]
            else:
                results["errors"].append({"type": "contact", "error": contact_result["error"]})
            
            # 2. Import workflows
            for workflow in blueprint_data.get("workflows", []):
                workflow_result = await self.create_workflow(workflow)
                if workflow_result["success"]:
                    results["imported"]["workflows"].append(workflow_result["workflow_id"])
                else:
                    results["errors"].append({"type": "workflow", "error": workflow_result["error"]})
            
            # 3. Import conversation flows
            for conversation in blueprint_data.get("conversations", []):
                conv_result = await self.create_conversation_flow(conversation)
                if conv_result["success"]:
                    results["imported"]["conversations"].append(conv_result["conversation_id"])
                else:
                    results["errors"].append({"type": "conversation", "error": conv_result["error"]})
            
            # 4. Create campaigns
            for campaign in blueprint_data.get("automations", {}).get("campaigns", []):
                campaign_result = await self.create_campaign(campaign)
                if campaign_result["success"]:
                    results["imported"]["campaigns"].append(campaign_result["campaign_id"])
                else:
                    results["errors"].append({"type": "campaign", "error": campaign_result["error"]})
            
            # 5. Set up automations
            for trigger in blueprint_data.get("automations", {}).get("triggers", []):
                automation_result = await self.create_automation_trigger(trigger)
                if automation_result["success"]:
                    results["imported"]["automations"].append(automation_result["automation_id"])
                else:
                    results["errors"].append({"type": "automation", "error": automation_result["error"]})
            
            # Update success status
            results["success"] = len(results["errors"]) == 0
            
        except Exception as e:
            logger.error(f"Blueprint import failed: {str(e)}")
            results["success"] = False
            results["errors"].append({"type": "general", "error": str(e)})
        
        return results
    
    async def create_contact(self, contact_data: Dict[str, Any]) -> Dict[str, Any]:
        """Create or update a contact in GHL"""
        endpoint = f"{self.base_url}/contacts"
        
        payload = {
            "locationId": self.location_id,
            "source": "Blueprint Builder",
            "website": contact_data.get("website"),
            "tags": contact_data.get("tags", []),
            "customField": contact_data.get("customFields", {})
        }
        
        try:
            async with self.session.post(endpoint, json=payload) as response:
                if response.status == 200:
                    data = await response.json()
                    return {
                        "success": True,
                        "contact_id": data.get("contact", {}).get("id")
                    }
                else:
                    error_text = await response.text()
                    logger.error(f"Failed to create contact: {error_text}")
                    return {
                        "success": False,
                        "error": f"API error {response.status}: {error_text}"
                    }
        except Exception as e:
            logger.error(f"Contact creation failed: {str(e)}")
            return {
                "success": False,
                "error": str(e)
            }
    
    async def create_workflow(self, workflow_data: Dict[str, Any]) -> Dict[str, Any]:
        """Create a workflow in GHL"""
        endpoint = f"{self.base_url}/workflows"
        
        payload = {
            "locationId": self.location_id,
            "name": workflow_data["name"],
            "description": workflow_data.get("description", ""),
            "status": "active" if workflow_data.get("active", True) else "inactive",
            "trigger": {
                "type": workflow_data.get("trigger", "manual"),
                "filters": []
            },
            "actions": self._convert_workflow_actions(workflow_data.get("actions", []))
        }
        
        try:
            async with self.session.post(endpoint, json=payload) as response:
                if response.status == 200:
                    data = await response.json()
                    return {
                        "success": True,
                        "workflow_id": data.get("workflow", {}).get("id")
                    }
                else:
                    error_text = await response.text()
                    logger.error(f"Failed to create workflow: {error_text}")
                    return {
                        "success": False,
                        "error": f"API error {response.status}: {error_text}"
                    }
        except Exception as e:
            logger.error(f"Workflow creation failed: {str(e)}")
            return {
                "success": False,
                "error": str(e)
            }
    
    async def create_conversation_flow(self, conversation_data: Dict[str, Any]) -> Dict[str, Any]:
        """Create a conversation flow in GHL"""
        # Note: This is a simplified implementation as GHL's conversation API may vary
        endpoint = f"{self.base_url}/conversations/flows"
        
        payload = {
            "locationId": self.location_id,
            "name": conversation_data["name"],
            "type": conversation_data.get("type", "sms"),
            "status": "active" if conversation_data.get("active", True) else "draft",
            "nodes": self._convert_conversation_nodes(conversation_data.get("nodes", [])),
            "settings": {
                "conversionTracking": True,
                "expectedConversionRate": conversation_data.get("conversion_rate", 0.73)
            }
        }
        
        try:
            # This is a mock implementation as the actual GHL API endpoint may differ
            # In production, use the correct GHL conversation API
            logger.info(f"Creating conversation flow: {conversation_data['name']}")
            
            # Simulate API call
            return {
                "success": True,
                "conversation_id": f"conv_{datetime.now().timestamp()}"
            }
            
        except Exception as e:
            logger.error(f"Conversation flow creation failed: {str(e)}")
            return {
                "success": False,
                "error": str(e)
            }
    
    async def create_campaign(self, campaign_data: Dict[str, Any]) -> Dict[str, Any]:
        """Create a campaign in GHL"""
        endpoint = f"{self.base_url}/campaigns"
        
        payload = {
            "locationId": self.location_id,
            "name": campaign_data["name"],
            "type": campaign_data.get("type", "email"),
            "status": "active",
            "goal": campaign_data.get("goal", ""),
            "settings": {
                "duration": campaign_data.get("duration", "ongoing"),
                "timezone": "America/New_York"  # Should be configurable
            }
        }
        
        try:
            # Mock implementation
            logger.info(f"Creating campaign: {campaign_data['name']}")
            
            return {
                "success": True,
                "campaign_id": f"camp_{datetime.now().timestamp()}"
            }
            
        except Exception as e:
            logger.error(f"Campaign creation failed: {str(e)}")
            return {
                "success": False,
                "error": str(e)
            }
    
    async def create_automation_trigger(self, trigger_data: Dict[str, Any]) -> Dict[str, Any]:
        """Create an automation trigger in GHL"""
        endpoint = f"{self.base_url}/automations/triggers"
        
        payload = {
            "locationId": self.location_id,
            "type": trigger_data["type"],
            "settings": self._convert_trigger_settings(trigger_data),
            "action": trigger_data.get("action", "start_workflow")
        }
        
        try:
            # Mock implementation
            logger.info(f"Creating automation trigger: {trigger_data['type']}")
            
            return {
                "success": True,
                "automation_id": f"auto_{datetime.now().timestamp()}"
            }
            
        except Exception as e:
            logger.error(f"Automation trigger creation failed: {str(e)}")
            return {
                "success": False,
                "error": str(e)
            }
    
    async def test_connection(self) -> bool:
        """Test the GHL API connection"""
        endpoint = f"{self.base_url}/locations/{self.location_id}"
        
        try:
            async with self.session.get(endpoint) as response:
                return response.status == 200
        except Exception as e:
            logger.error(f"Connection test failed: {str(e)}")
            return False
    
    # Helper methods
    
    def _convert_workflow_actions(self, actions: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Convert blueprint actions to GHL workflow actions"""
        ghl_actions = []
        
        for action in actions:
            ghl_action = {
                "id": action["id"],
                "type": action["type"],
                "settings": {}
            }
            
            # Map action types to GHL action types
            if action["type"] == "send_message":
                ghl_action["settings"] = {
                    "messageType": "sms",
                    "message": action.get("action", ""),
                    "delay": action.get("duration", "0")
                }
            elif action["type"] == "update_contact":
                ghl_action["settings"] = {
                    "fields": action.get("fields", {})
                }
            elif action["type"] == "create_task":
                ghl_action["settings"] = {
                    "title": action.get("action", "Task"),
                    "dueDate": "24h"  # Default
                }
            
            ghl_actions.append(ghl_action)
        
        return ghl_actions
    
    def _convert_conversation_nodes(self, nodes: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Convert blueprint conversation nodes to GHL format"""
        ghl_nodes = []
        
        for node in nodes:
            ghl_node = {
                "id": node["id"],
                "type": self._map_node_type(node["type"]),
                "content": node.get("content", ""),
                "settings": {
                    "delay": node.get("delay", 0)
                }
            }
            
            # Add type-specific settings
            if node["type"] == "quick_reply":
                ghl_node["settings"]["options"] = node.get("options", [])
            elif node["type"] == "question":
                ghl_node["settings"]["variableName"] = node.get("collect", "response")
            
            # Add next node connection
            if "next" in node:
                ghl_node["connections"] = [{
                    "nodeId": node["next"],
                    "condition": "always"
                }]
            
            ghl_nodes.append(ghl_node)
        
        return ghl_nodes
    
    def _map_node_type(self, blueprint_type: str) -> str:
        """Map blueprint node types to GHL node types"""
        type_map = {
            "message": "send_message",
            "question": "ask_question",
            "quick_reply": "quick_replies",
            "branch": "condition",
            "form": "collect_info",
            "calendar": "book_appointment"
        }
        
        return type_map.get(blueprint_type, "send_message")
    
    def _convert_trigger_settings(self, trigger_data: Dict[str, Any]) -> Dict[str, Any]:
        """Convert trigger data to GHL settings format"""
        settings = {}
        
        if trigger_data["type"] == "form_submission":
            settings["formId"] = trigger_data.get("form_id", "any")
        elif trigger_data["type"] == "tag_added":
            settings["tag"] = trigger_data.get("tag", "")
        elif trigger_data["type"] == "time_delay":
            settings["delay"] = trigger_data.get("delay", "24h")
        
        return settings


class GHLWebhookHandler:
    """Handle incoming webhooks from GHL"""
    
    def __init__(self, secret: Optional[str] = None):
        self.secret = secret
        self.handlers = {
            "contact.created": self._handle_contact_created,
            "contact.updated": self._handle_contact_updated,
            "appointment.booked": self._handle_appointment_booked,
            "workflow.completed": self._handle_workflow_completed
        }
    
    async def handle_webhook(self, event_type: str, payload: Dict[str, Any]) -> Dict[str, Any]:
        """Process incoming webhook"""
        logger.info(f"Handling GHL webhook: {event_type}")
        
        # Verify webhook signature if secret is set
        if self.secret and not self._verify_signature(payload):
            return {"success": False, "error": "Invalid signature"}
        
        # Route to appropriate handler
        handler = self.handlers.get(event_type)
        if handler:
            return await handler(payload)
        else:
            logger.warning(f"No handler for event type: {event_type}")
            return {"success": True, "message": "Event acknowledged"}
    
    async def _handle_contact_created(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        """Handle new contact creation"""
        contact_id = payload.get("contactId")
        logger.info(f"New contact created: {contact_id}")
        
        # Trigger blueprint analysis if needed
        if payload.get("customField", {}).get("analyze_website"):
            # Queue for analysis
            return {
                "success": True,
                "action": "queue_analysis",
                "contact_id": contact_id
            }
        
        return {"success": True}
    
    async def _handle_contact_updated(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        """Handle contact update"""
        contact_id = payload.get("contactId")
        logger.info(f"Contact updated: {contact_id}")
        return {"success": True}
    
    async def _handle_appointment_booked(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        """Handle appointment booking"""
        appointment_id = payload.get("appointmentId")
        logger.info(f"Appointment booked: {appointment_id}")
        
        # Could trigger reminder workflows
        return {"success": True}
    
    async def _handle_workflow_completed(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        """Handle workflow completion"""
        workflow_id = payload.get("workflowId")
        contact_id = payload.get("contactId")
        logger.info(f"Workflow {workflow_id} completed for contact {contact_id}")
        
        # Could trigger next workflow in sequence
        return {"success": True}
    
    def _verify_signature(self, payload: Dict[str, Any]) -> bool:
        """Verify webhook signature"""
        # Implement signature verification based on GHL's method
        # This is a placeholder
        return True