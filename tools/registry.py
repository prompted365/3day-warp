"""
Tool Registry with Typed Contracts

Exposes all CLI capabilities as production-grade tools with:
- Pydantic schemas for validation
- Automatic error handling
- Result caching
- Execution logging
"""

import logging
from typing import Dict, Any, Optional, List, Callable
from dataclasses import dataclass
from enum import Enum
from pydantic import BaseModel, Field, HttpUrl

from state.store import get_store

logger = logging.getLogger(__name__)


# Tool schemas
class BlueprintAnalysisInput(BaseModel):
    """Input schema for blueprint analysis"""
    url: HttpUrl = Field(..., description="Target website URL to analyze")
    timeout_seconds: int = Field(default=30, ge=10, le=300, description="Scraper timeout")
    include_screenshots: bool = Field(default=False, description="Capture page screenshots")
    
    class Config:
        json_schema_extra = {
            "example": {
                "url": "https://example.com",
                "timeout_seconds": 30,
                "include_screenshots": False
            }
        }


class BlueprintAnalysisOutput(BaseModel):
    """Output schema for blueprint analysis"""
    url: str
    business_name: Optional[str]
    industry: Optional[str]
    services: List[str]
    lead_magnets: List[Dict[str, str]]
    pain_points: List[str]
    competitors: List[str]
    recommended_campaigns: List[Dict[str, Any]]
    blueprint: Dict[str, Any]
    success: bool
    error: Optional[str] = None


class CampaignDeploymentInput(BaseModel):
    """Input schema for campaign deployment"""
    campaign_type: str = Field(..., description="Type of campaign to deploy")
    client_id: str = Field(..., description="Client ID in state store")
    ghl_location_id: str = Field(..., description="GoHighLevel location ID")
    config: Dict[str, Any] = Field(..., description="Campaign configuration")


class CampaignDeploymentOutput(BaseModel):
    """Output schema for campaign deployment"""
    campaign_id: str
    status: str
    ghl_workflow_id: Optional[str]
    error: Optional[str] = None


class GHLOperationType(str, Enum):
    """GHL operation types"""
    CREATE_CONTACT = "create_contact"
    UPDATE_CONTACT = "update_contact"
    CREATE_OPPORTUNITY = "create_opportunity"
    SEND_SMS = "send_sms"
    SEND_EMAIL = "send_email"
    CREATE_WORKFLOW = "create_workflow"
    TRIGGER_WEBHOOK = "trigger_webhook"


class GHLOperationInput(BaseModel):
    """Input schema for GHL operations"""
    operation: GHLOperationType
    location_id: str
    data: Dict[str, Any]


class GHLOperationOutput(BaseModel):
    """Output schema for GHL operations"""
    operation: str
    success: bool
    result: Optional[Dict[str, Any]]
    error: Optional[str] = None


# Tool definitions
@dataclass
class Tool:
    """Tool definition with metadata"""
    name: str
    description: str
    input_schema: type[BaseModel]
    output_schema: type[BaseModel]
    handler: Callable
    priority: int = 5
    timeout: int = 300
    retryable: bool = True


class ToolRegistry:
    """
    Central registry for all tools
    
    Tools are callable operations with typed inputs/outputs that
    can be invoked by agents or queued for async execution.
    """
    
    def __init__(self):
        self.tools: Dict[str, Tool] = {}
        self._register_builtin_tools()
        logger.info(f"Tool registry initialized with {len(self.tools)} tools")
    
    def _register_builtin_tools(self):
        """Register built-in tools"""
        # Import tool handlers
        from tools.blueprint_tools import analyze_blueprint_handler
        from tools.campaign_tools import deploy_campaign_handler
        from tools.ghl_tools import ghl_operation_handler
        
        self.register(
            Tool(
                name="analyze_blueprint",
                description="Analyze website and generate CRM blueprint with AI recommendations",
                input_schema=BlueprintAnalysisInput,
                output_schema=BlueprintAnalysisOutput,
                handler=analyze_blueprint_handler,
                priority=1,
                timeout=300
            )
        )
        
        self.register(
            Tool(
                name="deploy_campaign",
                description="Deploy marketing campaign to GoHighLevel",
                input_schema=CampaignDeploymentInput,
                output_schema=CampaignDeploymentOutput,
                handler=deploy_campaign_handler,
                priority=2,
                timeout=180
            )
        )
        
        self.register(
            Tool(
                name="ghl_operation",
                description="Execute GoHighLevel API operation",
                input_schema=GHLOperationInput,
                output_schema=GHLOperationOutput,
                handler=ghl_operation_handler,
                priority=3,
                timeout=60
            )
        )
    
    def register(self, tool: Tool):
        """Register a tool"""
        if tool.name in self.tools:
            raise ValueError(f"Tool '{tool.name}' already registered")
        self.tools[tool.name] = tool
        logger.info(f"Registered tool: {tool.name}")
    
    def get(self, name: str) -> Optional[Tool]:
        """Get tool by name"""
        return self.tools.get(name)
    
    def list(self) -> List[Tool]:
        """List all tools"""
        return list(self.tools.values())
    
    def execute(
        self,
        tool_name: str,
        input_data: Dict[str, Any],
        session_id: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Execute tool synchronously
        
        Args:
            tool_name: Name of tool to execute
            input_data: Input data matching tool's schema
            session_id: Optional session ID for logging
        
        Returns:
            Output data matching tool's schema
        """
        tool = self.get(tool_name)
        if not tool:
            raise ValueError(f"Tool '{tool_name}' not found")
        
        # Validate input
        try:
            validated_input = tool.input_schema(**input_data)
        except Exception as e:
            logger.error(f"Input validation failed for {tool_name}: {e}")
            raise ValueError(f"Invalid input: {e}")
        
        # Log execution start
        store = get_store()
        store.log_execution(
            action=f"tool.{tool_name}.start",
            status="started",
            session_id=session_id,
            metadata={"input": input_data}
        )
        
        # Execute handler
        try:
            result = tool.handler(validated_input)
            
            # Validate output
            validated_output = tool.output_schema(**result)
            
            # Log success
            store.log_execution(
                action=f"tool.{tool_name}.complete",
                status="success",
                session_id=session_id,
                metadata={"output": result}
            )
            
            return validated_output.model_dump()
            
        except Exception as e:
            logger.error(f"Tool execution failed for {tool_name}: {e}")
            
            # Log failure
            store.log_execution(
                action=f"tool.{tool_name}.complete",
                status="failed",
                session_id=session_id,
                error=str(e)
            )
            
            raise
    
    def get_schema(self, tool_name: str) -> Optional[Dict[str, Any]]:
        """Get JSON schema for tool"""
        tool = self.get(tool_name)
        if not tool:
            return None
        
        return {
            "name": tool.name,
            "description": tool.description,
            "input_schema": tool.input_schema.model_json_schema(),
            "output_schema": tool.output_schema.model_json_schema(),
            "metadata": {
                "priority": tool.priority,
                "timeout": tool.timeout,
                "retryable": tool.retryable
            }
        }
    
    def get_all_schemas(self) -> List[Dict[str, Any]]:
        """Get schemas for all tools"""
        return [self.get_schema(name) for name in self.tools.keys()]


# Global singleton
_registry: Optional[ToolRegistry] = None


def get_registry() -> ToolRegistry:
    """Get global tool registry"""
    global _registry
    if _registry is None:
        _registry = ToolRegistry()
    return _registry
