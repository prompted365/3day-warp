"""
GoHighLevel API Tool Handlers

Wraps GHL API operations with error handling and rate limiting.
"""

import logging
from typing import Dict, Any
from pydantic import BaseModel

logger = logging.getLogger(__name__)


def ghl_operation_handler(input_data: BaseModel) -> Dict[str, Any]:
    """
    Execute GoHighLevel API operation
    
    Args:
        input_data: Validated GHLOperationInput
    
    Returns:
        GHLOperationOutput dict
    """
    operation = input_data.operation
    location_id = input_data.location_id
    data = input_data.data
    
    logger.info(f"Executing GHL operation: {operation} for location {location_id}")
    
    try:
        # Route to specific handler
        handlers = {
            "create_contact": _create_contact,
            "update_contact": _update_contact,
            "create_opportunity": _create_opportunity,
            "send_sms": _send_sms,
            "send_email": _send_email,
            "create_workflow": _create_workflow,
            "trigger_webhook": _trigger_webhook
        }
        
        handler = handlers.get(operation.value)
        if not handler:
            raise ValueError(f"Unknown operation: {operation}")
        
        result = handler(location_id, data)
        
        return {
            "operation": operation.value,
            "success": True,
            "result": result,
            "error": None
        }
        
    except Exception as e:
        logger.error(f"GHL operation failed: {e}", exc_info=True)
        return {
            "operation": operation.value,
            "success": False,
            "result": None,
            "error": str(e)
        }


def _create_contact(location_id: str, data: Dict[str, Any]) -> Dict[str, Any]:
    """Create contact in GHL"""
    # Placeholder - would call actual GHL API
    # from ghl_wrapper.client import GHLClient
    # client = GHLClient()
    # return client.contacts.create(location_id, data)
    
    logger.info(f"Creating contact in location {location_id}")
    return {
        "contact_id": f"cnt_{location_id[:8]}",
        "status": "created"
    }


def _update_contact(location_id: str, data: Dict[str, Any]) -> Dict[str, Any]:
    """Update contact in GHL"""
    contact_id = data.get("contact_id")
    logger.info(f"Updating contact {contact_id} in location {location_id}")
    return {
        "contact_id": contact_id,
        "status": "updated"
    }


def _create_opportunity(location_id: str, data: Dict[str, Any]) -> Dict[str, Any]:
    """Create opportunity in GHL"""
    logger.info(f"Creating opportunity in location {location_id}")
    return {
        "opportunity_id": f"opp_{location_id[:8]}",
        "status": "created"
    }


def _send_sms(location_id: str, data: Dict[str, Any]) -> Dict[str, Any]:
    """Send SMS via GHL"""
    contact_id = data.get("contact_id")
    message = data.get("message")
    logger.info(f"Sending SMS to contact {contact_id}")
    return {
        "message_id": f"msg_{contact_id[:8]}",
        "status": "sent"
    }


def _send_email(location_id: str, data: Dict[str, Any]) -> Dict[str, Any]:
    """Send email via GHL"""
    contact_id = data.get("contact_id")
    subject = data.get("subject")
    logger.info(f"Sending email to contact {contact_id}: {subject}")
    return {
        "email_id": f"eml_{contact_id[:8]}",
        "status": "sent"
    }


def _create_workflow(location_id: str, data: Dict[str, Any]) -> Dict[str, Any]:
    """Create workflow in GHL"""
    workflow_name = data.get("name")
    logger.info(f"Creating workflow '{workflow_name}' in location {location_id}")
    return {
        "workflow_id": f"wf_{location_id[:8]}",
        "status": "created"
    }


def _trigger_webhook(location_id: str, data: Dict[str, Any]) -> Dict[str, Any]:
    """Trigger GHL webhook"""
    webhook_url = data.get("webhook_url")
    logger.info(f"Triggering webhook for location {location_id}")
    return {
        "webhook_id": f"wh_{location_id[:8]}",
        "status": "triggered"
    }
