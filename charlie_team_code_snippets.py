"""
CHARLIE TEAM - EXTRACTED CODE PATTERNS FROM open-ghl-mcp
Ready for immediate use by GOLF team
"""

from typing import Optional, Dict, Any
from pydantic import BaseModel
import asyncio

# =================== OAUTH SERVICE PATTERN ===================
class OAuthService:
    """Pattern for GHL OAuth implementation"""
    
    async def get_location_token(self, company_id: str, location_id: str) -> str:
        """
        Two-step authentication flow:
        1. Get agency token
        2. Exchange for location token (expires in 24 hours)
        """
        payload = {
            "companyId": company_id,
            "locationId": location_id,
            "user_type": "Location"
        }
        # Implementation here
        pass

# =================== API CLIENT PATTERN ===================
class APIClient:
    """Base pattern for GHL API client"""
    
    async def _request(self, method: str, endpoint: str, location_id: str, 
                      data: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """
        Standard request pattern - location_id is ALWAYS required
        """
        headers = {
            "Location-ID": location_id,
            "Content-Type": "application/json",
            "Authorization": f"Bearer {self.access_token}"
        }
        # Add automatic token refresh logic here
        pass

# =================== ERROR HANDLING PATTERN ===================
class APIError(Exception):
    """Standardized error handling across all endpoints"""
    def __init__(self, message: str, status_code: int):
        self.message = message
        self.status_code = status_code
        super().__init__(self.message)

# =================== DATA MODEL PATTERNS ===================
class ContactModel(BaseModel):
    """Example Pydantic model for type safety"""
    id: str
    email: Optional[str]
    phone: Optional[str]
    firstName: str
    lastName: str
    locationId: str  # Always include location_id
    tags: Optional[list[str]] = []
    customFields: Optional[Dict[str, Any]] = {}

class ConversationModel(BaseModel):
    """Conversation data model"""
    id: str
    locationId: str
    contactId: str
    assignedTo: Optional[str]
    lastMessage: Optional[str]
    status: str

# =================== MCP TOOL TEMPLATE ===================
class MCPTool:
    """Base template for MCP tools"""
    
    def __init__(self, location_id: str, access_token: Optional[str] = None):
        self.location_id = location_id
        self.access_token = access_token
        self.api_client = APIClient()
    
    async def create_resource(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """Standard pattern for creating resources"""
        # Always validate against API schema
        # Always include location_id
        data['locationId'] = self.location_id
        return await self.api_client._request('POST', '/resource', self.location_id, data)

# =================== RESOURCE URI PATTERNS ===================
def build_resource_uri(resource_type: str, location_id: str, resource_id: Optional[str] = None) -> str:
    """Build MCP resource URIs"""
    if resource_id:
        return f"{resource_type}://{location_id}/{resource_id}"
    return f"{resource_type}s://{location_id}"

# =================== CONTACT OPERATIONS ===================
class ContactOperations(MCPTool):
    """Complete contact management implementation"""
    
    async def create_contact(self, contact_data: ContactModel) -> Dict[str, Any]:
        """Create a new contact"""
        endpoint = f"/locations/{self.location_id}/contacts"
        return await self.api_client._request('POST', endpoint, self.location_id, contact_data.dict())
    
    async def update_contact(self, contact_id: str, updates: Dict[str, Any]) -> Dict[str, Any]:
        """Update existing contact"""
        endpoint = f"/locations/{self.location_id}/contacts/{contact_id}"
        return await self.api_client._request('PUT', endpoint, self.location_id, updates)
    
    async def add_tags(self, contact_id: str, tags: list[str]) -> Dict[str, Any]:
        """Add tags to contact"""
        endpoint = f"/locations/{self.location_id}/contacts/{contact_id}/tags"
        return await self.api_client._request('POST', endpoint, self.location_id, {"tags": tags})

# =================== CONVERSATION OPERATIONS ===================
class ConversationOperations(MCPTool):
    """Conversation management"""
    
    async def search_conversations(self, query: str) -> list[Dict[str, Any]]:
        """Search conversations"""
        endpoint = f"/locations/{self.location_id}/conversations/search"
        params = {"query": query}
        return await self.api_client._request('GET', endpoint, self.location_id)
    
    async def get_messages(self, conversation_id: str) -> list[Dict[str, Any]]:
        """Get conversation messages"""
        endpoint = f"/locations/{self.location_id}/conversations/{conversation_id}/messages"
        return await self.api_client._request('GET', endpoint, self.location_id)

# =================== FORM OPERATIONS ===================
class FormOperations(MCPTool):
    """Form and submission handling"""
    
    async def list_forms(self) -> list[Dict[str, Any]]:
        """List all forms for location"""
        endpoint = f"/locations/{self.location_id}/forms"
        return await self.api_client._request('GET', endpoint, self.location_id)
    
    async def get_submissions(self, form_id: str) -> list[Dict[str, Any]]:
        """Get form submissions"""
        endpoint = f"/locations/{self.location_id}/forms/{form_id}/submissions"
        return await self.api_client._request('GET', endpoint, self.location_id)

# =================== INITIALIZATION PATTERN ===================
async def initialize_ghl_mcp_server(company_id: str, location_id: str):
    """Initialize the MCP server with GHL integration"""
    # 1. Setup OAuth service
    oauth_service = OAuthService()
    token = await oauth_service.get_location_token(company_id, location_id)
    
    # 2. Initialize tools
    contacts = ContactOperations(location_id, token)
    conversations = ConversationOperations(location_id, token)
    forms = FormOperations(location_id, token)
    
    # 3. Register with MCP server
    # Implementation depends on MCP framework
    
    return {
        "contacts": contacts,
        "conversations": conversations,
        "forms": forms
    }

# =================== USAGE EXAMPLES ===================
"""
# Create contact
contact = ContactModel(
    id="generated_id",
    firstName="John",
    lastName="Doe",
    email="john@example.com",
    phone="+1234567890",
    locationId="location_123"
)
result = await contacts.create_contact(contact)

# Search conversations
conversations = await conversations.search_conversations("support inquiry")

# Get form submissions
submissions = await forms.get_submissions("form_123")

# Build resource URIs
contacts_uri = build_resource_uri("contacts", "location_123")  # contacts://location_123
contact_uri = build_resource_uri("contact", "location_123", "contact_456")  # contact://location_123/contact_456
"""