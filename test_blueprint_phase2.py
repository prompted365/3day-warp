#!/usr/bin/env python3
"""
Test Blueprint Builder Phase 2 Integration

Tests:
- 30-second website analysis
- Requesty.ai AI recommendations
- Assistable config generation
- GHL workflow generation
- Demo link generation
"""

import asyncio
import json
import sys
import time
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent.parent))

from blueprint_builder.blueprint_engine import BlueprintEngine


async def test_blueprint_analysis(url: str):
    """Test complete blueprint analysis"""
    
    print(f"🚀 Testing Blueprint Builder Phase 2")
    print(f"📍 Target URL: {url}")
    print(f"⏱️  Starting 30-second analysis...\n")
    
    start_time = time.time()
    
    # Initialize engine
    engine = BlueprintEngine()
    
    # Run analysis
    try:
        result = await engine.analyze_website(url)
        
        elapsed = time.time() - start_time
        
        # Display results
        print(f"\n✅ Analysis complete in {elapsed:.2f}s")
        print(f"📊 Success: {result.get('success', False)}")
        
        if result.get("success"):
            # Business info
            business = result.get("data", {}).get("business_info", {})
            print(f"\n🏢 Business: {business.get('name', 'Unknown')}")
            print(f"📋 Type: {business.get('type', {}).get('industry', 'N/A')}")
            print(f"🛠️  Services: {len(business.get('services', {}).get('main_services', []))}")
            
            # AI Recommendations
            recommendations = result.get("data", {}).get("ai_recommendations", {})
            campaigns = recommendations.get("campaigns", [])
            print(f"\n🤖 AI Recommendations Generated:")
            print(f"   - {len(campaigns)} campaigns")
            print(f"   - {len(recommendations.get('workflows', []))} workflows")
            print(f"   - {len(recommendations.get('quick_wins', []))} quick wins")
            
            # Assistable config
            assistable = result.get("formatted_outputs", {}).get("assistable", {})
            print(f"\n🎙️  Assistable Voice AI:")
            print(f"   - Tone: {assistable.get('tone', 'N/A')}")
            print(f"   - Emergency handling: {assistable.get('emergency_handling', {}).get('enabled', False)}")
            print(f"   - Appointment booking: {assistable.get('call_flows', {}).get('appointment_booking', False)}")
            
            # GHL workflows
            ghl_workflows = result.get("formatted_outputs", {}).get("ghl_workflows", [])
            print(f"\n📈 GHL Workflows: {len(ghl_workflows)}")
            for wf in ghl_workflows[:3]:
                print(f"   - {wf.get('name', 'Unnamed')}")
            
            # Demo link
            demo = result.get("demo", {})
            print(f"\n🔗 Demo Links Generated:")
            print(f"   - Demo URL: {demo.get('demo_url', 'N/A')}")
            print(f"   - Share URL: {demo.get('share_url', 'N/A')}")
            print(f"   - Expires: {demo.get('expires_at', 'N/A')}")
            
            # Demo preview
            preview = result.get("demo_preview", {})
            print(f"\n👁️  Demo Preview:")
            print(f"   - Confidence: {preview.get('confidence_score', 0)*100:.0f}%")
            print(f"   - ROI Estimate: {preview.get('automation_opportunities', {}).get('estimated_roi', 'N/A')}")
            
            # Save full output
            output_path = Path("blueprint_test_output.json")
            with open(output_path, "w") as f:
                json.dump(result, f, indent=2)
            
            print(f"\n💾 Full output saved to: {output_path}")
            
        else:
            print(f"\n❌ Analysis failed")
            print(f"Error: {result.get('error', 'Unknown error')}")
            
    except Exception as e:
        print(f"\n❌ Test failed: {e}")
        import traceback
        traceback.print_exc()


async def test_mock_analysis():
    """Test with mock data when URL is unavailable"""
    
    print(f"🧪 Running mock Blueprint Builder test\n")
    
    # Mock scrape data
    mock_scrape = {
        "url": "https://example-plumbing.com",
        "main_content": {
            "title": "Example Plumbing & Emergency Services",
            "description": "24/7 emergency plumbing services"
        },
        "contact_info": {
            "phone": "555-0123",
            "email": "info@example-plumbing.com"
        }
    }
    
    # Mock analysis data
    mock_analysis = {
        "business_type": {
            "industry": "Plumbing",
            "confidence": 0.95
        },
        "services": {
            "main_services": [
                "Emergency Plumbing",
                "Drain Cleaning",
                "Water Heater Repair",
                "Leak Detection"
            ],
            "service_areas": ["Dallas", "Fort Worth"]
        },
        "pricing": {
            "price_transparency": 0.7,
            "has_pricing_page": True
        },
        "emergency_protocols": {
            "has_emergency_services": True,
            "priority_score": 0.9,
            "emergency_keywords": ["emergency", "urgent", "24/7"]
        }
    }
    
    # Test AI Recommender
    from blueprint_builder.ai_recommender import AIRecommender, AssistableConfigGenerator, GHLWorkflowGenerator
    
    recommender = AIRecommender()
    recommendations = await recommender.generate_recommendations(mock_analysis)
    
    print(f"✅ AI Recommendations generated:")
    print(f"   - {len(recommendations.get('campaigns', []))} campaigns")
    print(f"   - {len(recommendations.get('workflows', []))} workflows")
    print(f"   - {len(recommendations.get('quick_wins', []))} quick wins")
    
    # Test Assistable config
    assistable_config = AssistableConfigGenerator.generate_config(
        business_name="Example Plumbing",
        recommendations=recommendations,
        services=mock_analysis["services"]["main_services"],
        emergency_protocols=mock_analysis["emergency_protocols"]
    )
    
    print(f"\n✅ Assistable config generated:")
    print(f"   - Assistant: {assistable_config.get('assistant_name')}")
    print(f"   - Tone: {assistable_config.get('tone')}")
    print(f"   - Emergency enabled: {assistable_config.get('emergency_handling', {}).get('enabled')}")
    
    # Test GHL workflows
    ghl_workflows = GHLWorkflowGenerator.generate_workflows(recommendations)
    
    print(f"\n✅ GHL workflows generated: {len(ghl_workflows)}")
    for wf in ghl_workflows[:3]:
        print(f"   - {wf.get('name')}")
    
    print(f"\n✅ All Phase 2 components working!\n")


if __name__ == "__main__":
    if len(sys.argv) > 1:
        url = sys.argv[1]
        asyncio.run(test_blueprint_analysis(url))
    else:
        print("Usage: python test_blueprint_phase2.py <url>")
        print("Running mock test instead...\n")
        asyncio.run(test_mock_analysis())
