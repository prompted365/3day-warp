#!/usr/bin/env python3
"""
Standalone test for Blueprint Builder Phase 2 components

Tests AI recommendations, Assistable config, and GHL workflow generation
without importing the full blueprint_engine (to avoid queue import conflicts).
"""

import asyncio
import json
import sys
from pathlib import Path

# Test only the new Phase 2 components
sys.path.insert(0, str(Path(__file__).parent))


async def test_phase2_components():
    """Test Phase 2: AI recommendations and config generators"""
    
    print("🧪 Testing Blueprint Builder Phase 2 Components\n")
    
    # Mock analysis data (what would come from Phase 1 analysis)
    mock_analysis = {
        "business_type": {
            "industry": "Plumbing",
            "category": "Home Services",
            "confidence": 0.95
        },
        "services": {
            "main_services": [
                "Emergency Plumbing",
                "Drain Cleaning", 
                "Water Heater Repair",
                "Leak Detection",
                "Pipe Repair"
            ],
            "service_areas": ["Dallas", "Fort Worth", "Arlington"],
            "hours": "24/7"
        },
        "pricing": {
            "price_transparency": 0.7,
            "has_pricing_page": True,
            "emergency_rates": True
        },
        "emergency_protocols": {
            "has_emergency_services": True,
            "priority_score": 0.9,
            "emergency_keywords": ["emergency", "urgent", "24/7", "asap", "leak"],
            "response_time": "immediate"
        }
    }
    
    print("📊 Mock Analysis Data:")
    print(f"   - Industry: {mock_analysis['business_type']['industry']}")
    print(f"   - Services: {len(mock_analysis['services']['main_services'])}")
    print(f"   - Emergency capable: {mock_analysis['emergency_protocols']['has_emergency_services']}")
    print()
    
    # Test 1: AI Recommender
    print("🤖 Test 1: AI Recommendations via Requesty.ai")
    print("=" * 50)
    
    try:
        from blueprint_builder.ai_recommender import AIRecommender
        
        recommender = AIRecommender()
        recommendations = await recommender.generate_recommendations(mock_analysis)
        
        print(f"✅ AI Recommendations generated successfully!")
        print(f"\n📋 Results:")
        print(f"   - Campaigns: {len(recommendations.get('campaigns', []))}")
        for i, campaign in enumerate(recommendations.get('campaigns', [])[:3], 1):
            print(f"     {i}. {campaign.get('name')} (Priority: {campaign.get('priority')}/10)")
            print(f"        ROI: {campaign.get('estimated_roi')}")
        
        print(f"\n   - Workflows: {len(recommendations.get('workflows', []))}")
        for i, wf in enumerate(recommendations.get('workflows', [])[:3], 1):
            print(f"     {i}. {wf.get('name')} (Trigger: {wf.get('trigger')})")
        
        print(f"\n   - Quick Wins: {len(recommendations.get('quick_wins', []))}")
        for i, win in enumerate(recommendations.get('quick_wins', [])[:5], 1):
            print(f"     {i}. {win}")
        
        voice_config = recommendations.get('voice_config', {})
        print(f"\n   - Voice AI Config:")
        print(f"     - Tone: {voice_config.get('tone')}")
        print(f"     - Emergency keywords: {len(voice_config.get('emergency_keywords', []))}")
        print(f"     - Appointment booking: {voice_config.get('appointment_booking')}")
        
        print(f"\n   - Strategy: {recommendations.get('long_term_strategy', 'N/A')[:100]}...")
        
    except Exception as e:
        print(f"❌ AI Recommender test failed: {e}")
        import traceback
        traceback.print_exc()
        return
    
    print("\n")
    
    # Test 2: Assistable Config Generator
    print("🎙️  Test 2: Assistable Voice AI Configuration")
    print("=" * 50)
    
    try:
        from blueprint_builder.ai_recommender import AssistableConfigGenerator
        
        assistable_config = AssistableConfigGenerator.generate_config(
            business_name="Example Plumbing & Emergency Services",
            recommendations=recommendations,
            services=mock_analysis["services"]["main_services"],
            emergency_protocols=mock_analysis["emergency_protocols"]
        )
        
        print(f"✅ Assistable config generated successfully!")
        print(f"\n📋 Configuration:")
        print(f"   - Assistant Name: {assistable_config.get('assistant_name')}")
        print(f"   - Voice Provider: {assistable_config.get('voice', {}).get('provider')}")
        print(f"   - Tone: {assistable_config.get('tone')}")
        print(f"   - Greeting: \"{assistable_config.get('greeting')}\"")
        
        emergency = assistable_config.get('emergency_handling', {})
        print(f"\n   - Emergency Handling:")
        print(f"     - Enabled: {emergency.get('enabled')}")
        print(f"     - Priority Routing: {emergency.get('priority_routing')}")
        print(f"     - Keywords: {', '.join(emergency.get('keywords', [])[:5])}")
        
        flows = assistable_config.get('call_flows', {})
        print(f"\n   - Call Flows:")
        print(f"     - Appointment Booking: {flows.get('appointment_booking')}")
        print(f"     - Emergency Detection: {flows.get('emergency_detection')}")
        print(f"     - Lead Qualification: {flows.get('lead_qualification')}")
        
        print(f"\n   - Integrations:")
        for key, value in assistable_config.get('integrations', {}).items():
            print(f"     - {key.title()}: {value}")
        
        # Save config
        config_path = Path("assistable_config_test.json")
        with open(config_path, "w") as f:
            json.dump(assistable_config, f, indent=2)
        print(f"\n💾 Config saved to: {config_path}")
        
    except Exception as e:
        print(f"❌ Assistable config test failed: {e}")
        import traceback
        traceback.print_exc()
        return
    
    print("\n")
    
    # Test 3: GHL Workflow Generator
    print("📈 Test 3: GoHighLevel Workflow Generation")
    print("=" * 50)
    
    try:
        from blueprint_builder.ai_recommender import GHLWorkflowGenerator
        
        ghl_workflows = GHLWorkflowGenerator.generate_workflows(recommendations)
        
        print(f"✅ GHL workflows generated successfully!")
        print(f"\n📋 Generated {len(ghl_workflows)} workflows:")
        
        for i, workflow in enumerate(ghl_workflows[:5], 1):
            print(f"\n   {i}. {workflow.get('name')}")
            print(f"      - Trigger: {workflow.get('trigger', {}).get('type')}")
            print(f"      - Actions: {len(workflow.get('actions', []))}")
            
            # Show first 2 actions
            for j, action in enumerate(workflow.get('actions', [])[:2], 1):
                action_type = action.get('type', 'unknown')
                delay = action.get('delay', 0)
                if delay > 0:
                    print(f"        {j}. {action_type} (after {delay/3600:.1f}h)")
                else:
                    print(f"        {j}. {action_type}")
        
        # Save workflows
        workflows_path = Path("ghl_workflows_test.json")
        with open(workflows_path, "w") as f:
            json.dump(ghl_workflows, f, indent=2)
        print(f"\n💾 Workflows saved to: {workflows_path}")
        
    except Exception as e:
        print(f"❌ GHL workflow test failed: {e}")
        import traceback
        traceback.print_exc()
        return
    
    print("\n")
    
    # Test 4: Demo Link Generator
    print("🔗 Test 4: Demo Link Generation")
    print("=" * 50)
    
    try:
        from blueprint_builder.demo_generator import DemoLinkGenerator, DemoPresenter
        
        # Mock blueprint result
        mock_blueprint_result = {
            "success": True,
            "data": {
                "url": "https://example-plumbing.com",
                "business_info": {
                    "name": "Example Plumbing & Emergency Services",
                    "type": mock_analysis["business_type"],
                    "services": mock_analysis["services"],
                    "pricing": mock_analysis["pricing"]
                },
                "emergency_data": {
                    "protocols": mock_analysis["emergency_protocols"]
                },
                "ai_recommendations": recommendations,
                "metadata": {
                    "confidence_scores": {"overall": 0.73}
                }
            },
            "formatted_outputs": {
                "assistable": assistable_config,
                "ghl_workflows": ghl_workflows
            },
            "processing_time": 28.5
        }
        
        demo_gen = DemoLinkGenerator(base_url="https://3dayagency.ai/demo")
        demo_info = demo_gen.generate_demo_link(mock_blueprint_result, expires_in_hours=168)
        
        print(f"✅ Demo links generated successfully!")
        print(f"\n📋 Demo Information:")
        print(f"   - Demo ID: {demo_info.get('demo_id')}")
        print(f"   - Demo URL: {demo_info.get('demo_url')}")
        print(f"   - Share URL: {demo_info.get('share_url')}")
        print(f"   - Admin URL: {demo_info.get('admin_url')}")
        print(f"   - QR Code: {demo_info.get('qr_code_url')}")
        print(f"   - Expires: {demo_info.get('expires_at')}")
        
        # Test demo presenter
        demo_preview = DemoPresenter.format_for_demo(mock_blueprint_result)
        
        print(f"\n   - Demo Preview:")
        print(f"     - Business: {demo_preview['business']['name']}")
        print(f"     - Type: {demo_preview['business']['type']}")
        print(f"     - ROI Estimate: {demo_preview['automation_opportunities']['estimated_roi']}")
        print(f"     - Confidence: {demo_preview['confidence_score']*100:.0f}%")
        print(f"     - Processing Time: {demo_preview['processing_time']:.1f}s")
        
    except Exception as e:
        print(f"❌ Demo generator test failed: {e}")
        import traceback
        traceback.print_exc()
        return
    
    print("\n" + "=" * 50)
    print("✅ All Phase 2 components working correctly!")
    print("=" * 50)
    print()
    print("📦 Phase 2 Deliverables:")
    print("   ✓ AI-powered recommendations via Requesty.ai")
    print("   ✓ Assistable voice AI configuration generator")
    print("   ✓ GHL workflow configuration generator")
    print("   ✓ Demo link generation system")
    print("   ✓ 100% autonomous operation")
    print()
    print("🎯 Ready for Phase 3: GHL Integration Layer")
    print()


if __name__ == "__main__":
    asyncio.run(test_phase2_components())
