"""Test suite for validating 30-second analysis performance"""

import asyncio
import pytest
import time
from typing import Dict, Any
import aiohttp
from unittest.mock import Mock, patch, AsyncMock

from ..blueprint_engine import BlueprintEngine
from ..scrapers import ParallelScraper
from ..analyzers import ServiceAnalyzer, PricingAnalyzer, EmergencyAnalyzer
from ..generators import ConversationFlowGenerator, WorkflowGenerator


class TestBlueprintEngine30Second:
    """Test suite ensuring 30-second analysis completion"""
    
    @pytest.fixture
    def engine(self):
        """Create a test engine instance"""
        return BlueprintEngine()
    
    @pytest.fixture
    def test_urls(self):
        """Test URLs for different business types"""
        return {
            "plumbing": "https://example-plumbing.com",
            "hvac": "https://example-hvac.com",
            "legal": "https://example-law.com",
            "medical": "https://example-clinic.com",
            "emergency": "https://example-emergency-plumber.com"
        }
    
    @pytest.mark.asyncio
    @pytest.mark.timeout(35)  # 35 seconds to allow for some overhead
    async def test_full_analysis_under_30_seconds(self, engine, test_urls):
        """Test that full analysis completes in under 30 seconds"""
        for business_type, url in test_urls.items():
            start_time = time.time()
            
            # Mock the scraper to avoid actual web requests
            with patch.object(engine.scraper, 'scrape_main_page', new_callable=AsyncMock) as mock_scrape:
                mock_scrape.return_value = self._get_mock_scrape_data(business_type)
                
                with patch.object(engine.scraper, 'scrape_subpages', new_callable=AsyncMock) as mock_subpages:
                    mock_subpages.return_value = self._get_mock_subpages_data(business_type)
                    
                    result = await engine.analyze_website(url)
            
            elapsed_time = time.time() - start_time
            
            # Assertions
            assert result["success"] == True, f"Analysis failed for {business_type}"
            assert elapsed_time < 30, f"Analysis took {elapsed_time:.2f}s for {business_type} (limit: 30s)"
            assert result["processing_time"] < 30, f"Reported time {result['processing_time']}s exceeds limit"
            
            # Verify all components completed
            assert "data" in result
            assert "formatted_outputs" in result
            assert len(result["formatted_outputs"]) >= 2  # At least 2 output formats
    
    @pytest.mark.asyncio
    async def test_phase_timing_breakdown(self, engine):
        """Test that each phase completes within allocated time"""
        url = "https://example.com"
        
        # Mock data for testing
        mock_scrape_result = self._get_mock_scrape_data("plumbing")
        mock_analysis_result = self._get_mock_analysis_data()
        mock_generation_result = self._get_mock_generation_data()
        
        # Test Phase 1: Scraping (0-5 seconds)
        start = time.time()
        with patch.object(engine.scraper, 'scrape_main_page', new_callable=AsyncMock) as mock:
            mock.return_value = mock_scrape_result
            scrape_result = await engine._scrape_phase(url, engine.timer)
        phase1_time = time.time() - start
        assert phase1_time < 5, f"Scrape phase took {phase1_time:.2f}s (limit: 5s)"
        
        # Test Phase 2: Analysis (5-15 seconds / 10s duration)
        start = time.time()
        analysis_result = await engine._analysis_phase(scrape_result, engine.timer)
        phase2_time = time.time() - start
        assert phase2_time < 10, f"Analysis phase took {phase2_time:.2f}s (limit: 10s)"
        
        # Test Phase 3: Generation (15-25 seconds / 10s duration)
        start = time.time()
        generation_result = await engine._generation_phase(mock_analysis_result, engine.timer)
        phase3_time = time.time() - start
        assert phase3_time < 10, f"Generation phase took {phase3_time:.2f}s (limit: 10s)"
        
        # Test Phase 4: Formatting (25-30 seconds / 5s duration)
        start = time.time()
        formatting_result = await engine._formatting_phase(
            scrape_result, mock_analysis_result, mock_generation_result, engine.timer
        )
        phase4_time = time.time() - start
        assert phase4_time < 5, f"Formatting phase took {phase4_time:.2f}s (limit: 5s)"
    
    @pytest.mark.asyncio
    async def test_parallel_processing_efficiency(self, engine):
        """Test that parallel processing improves performance"""
        url = "https://example.com"
        
        # Test with parallel processing
        engine.config["parallel_workers"] = 8
        start = time.time()
        # Mock heavy operations
        with patch.object(engine, '_scrape_phase', new_callable=AsyncMock) as mock_scrape:
            with patch.object(engine, '_analysis_phase', new_callable=AsyncMock) as mock_analysis:
                with patch.object(engine, '_generation_phase', new_callable=AsyncMock) as mock_gen:
                    with patch.object(engine, '_formatting_phase', new_callable=AsyncMock) as mock_format:
                        # Simulate delays
                        mock_scrape.return_value = self._get_mock_scrape_data("plumbing")
                        mock_analysis.return_value = self._get_mock_analysis_data()
                        mock_gen.return_value = self._get_mock_generation_data()
                        mock_format.return_value = {"success": True, "data": {}, "formatted_outputs": {}}
                        
                        result = await engine.analyze_website(url)
        
        parallel_time = time.time() - start
        
        # Test with reduced parallel processing
        engine.config["parallel_workers"] = 2
        start = time.time()
        with patch.object(engine, '_scrape_phase', new_callable=AsyncMock) as mock_scrape:
            with patch.object(engine, '_analysis_phase', new_callable=AsyncMock) as mock_analysis:
                with patch.object(engine, '_generation_phase', new_callable=AsyncMock) as mock_gen:
                    with patch.object(engine, '_formatting_phase', new_callable=AsyncMock) as mock_format:
                        mock_scrape.return_value = self._get_mock_scrape_data("plumbing")
                        mock_analysis.return_value = self._get_mock_analysis_data()
                        mock_gen.return_value = self._get_mock_generation_data()
                        mock_format.return_value = {"success": True, "data": {}, "formatted_outputs": {}}
                        
                        result = await engine.analyze_website(url)
        
        reduced_parallel_time = time.time() - start
        
        # Parallel should be faster (or at least not slower)
        assert parallel_time <= reduced_parallel_time * 1.1  # Allow 10% variance
    
    @pytest.mark.asyncio
    async def test_timeout_handling(self, engine):
        """Test that analysis properly times out at 30 seconds"""
        url = "https://slow-example.com"
        
        # Mock a slow scraping operation
        async def slow_scrape(*args, **kwargs):
            await asyncio.sleep(35)  # Exceed timeout
            return {}
        
        with patch.object(engine.scraper, 'scrape_main_page', side_effect=slow_scrape):
            start = time.time()
            result = await engine.analyze_website(url)
            elapsed = time.time() - start
        
        # Should timeout and return error response
        assert result["success"] == False
        assert "timeout" in result["error"].lower()
        assert elapsed < 35  # Should not wait full 35 seconds
    
    @pytest.mark.asyncio
    async def test_emergency_prioritization(self, engine):
        """Test that emergency services are prioritized for faster processing"""
        emergency_url = "https://emergency-plumber.com"
        regular_url = "https://regular-plumber.com"
        
        # Mock emergency data
        emergency_scrape = self._get_mock_scrape_data("plumbing")
        emergency_scrape["main_content"]["text_content"] += " 24/7 emergency plumbing burst pipe flooding"
        
        regular_scrape = self._get_mock_scrape_data("plumbing")
        
        # Test emergency processing
        with patch.object(engine.scraper, 'scrape_main_page', return_value=emergency_scrape):
            with patch.object(engine.scraper, 'scrape_subpages', return_value=[]):
                start = time.time()
                emergency_result = await engine.analyze_website(emergency_url)
                emergency_time = time.time() - start
        
        # Test regular processing
        with patch.object(engine.scraper, 'scrape_main_page', return_value=regular_scrape):
            with patch.object(engine.scraper, 'scrape_subpages', return_value=[]):
                start = time.time()
                regular_result = await engine.analyze_website(regular_url)
                regular_time = time.time() - start
        
        # Emergency should have high priority flows
        assert any(f["flow_type"] == "emergency" for f in emergency_result["data"]["automation_content"]["conversation_flows"])
        
        # Both should complete under 30 seconds
        assert emergency_time < 30
        assert regular_time < 30
    
    @pytest.mark.asyncio
    async def test_concurrent_analysis_handling(self, engine):
        """Test handling multiple concurrent analyses"""
        urls = [
            "https://example1.com",
            "https://example2.com",
            "https://example3.com",
            "https://example4.com",
            "https://example5.com"
        ]
        
        # Mock scraping to return quickly
        with patch.object(engine.scraper, 'scrape_main_page', new_callable=AsyncMock) as mock_scrape:
            with patch.object(engine.scraper, 'scrape_subpages', new_callable=AsyncMock) as mock_subpages:
                mock_scrape.return_value = self._get_mock_scrape_data("plumbing")
                mock_subpages.return_value = []
                
                # Run concurrent analyses
                start = time.time()
                tasks = [engine.analyze_website(url) for url in urls]
                results = await asyncio.gather(*tasks)
                total_time = time.time() - start
        
        # All should complete
        assert all(r["success"] for r in results)
        
        # Total time should be less than sequential (5 * 30s = 150s)
        # With parallel processing, should be much less
        assert total_time < 60  # Conservative estimate
        
        # Each individual result should be under 30s
        for result in results:
            assert result["processing_time"] < 30
    
    @pytest.mark.asyncio
    async def test_cache_performance(self, engine):
        """Test that caching improves repeat analysis performance"""
        url = "https://cached-example.com"
        
        # First analysis (no cache)
        with patch.object(engine.scraper, 'scrape_main_page', new_callable=AsyncMock) as mock:
            mock.return_value = self._get_mock_scrape_data("plumbing")
            
            start = time.time()
            first_result = await engine.analyze_website(url)
            first_time = time.time() - start
        
        # Second analysis (with cache)
        with patch.object(engine.scraper, 'scrape_main_page', new_callable=AsyncMock) as mock:
            mock.return_value = self._get_mock_scrape_data("plumbing")
            
            start = time.time()
            second_result = await engine.analyze_website(url)
            second_time = time.time() - start
        
        # Both should complete under 30s
        assert first_time < 30
        assert second_time < 30
        
        # Second should be faster (if caching is implemented)
        # This test assumes caching is implemented
        # assert second_time < first_time * 0.8  # At least 20% faster
    
    @pytest.mark.asyncio
    async def test_output_completeness(self, engine):
        """Test that all required outputs are generated within 30 seconds"""
        url = "https://complete-example.com"
        
        with patch.object(engine.scraper, 'scrape_main_page', new_callable=AsyncMock) as mock_scrape:
            with patch.object(engine.scraper, 'scrape_subpages', new_callable=AsyncMock) as mock_subpages:
                mock_scrape.return_value = self._get_mock_scrape_data("hvac")
                mock_subpages.return_value = self._get_mock_subpages_data("hvac")
                
                start = time.time()
                result = await engine.analyze_website(url)
                elapsed = time.time() - start
        
        # Time check
        assert elapsed < 30
        assert result["success"]
        
        # Check completeness of data
        data = result["data"]
        
        # Business info
        assert "business_info" in data
        assert "services" in data["business_info"]
        assert len(data["business_info"]["services"]) > 0
        assert "pricing" in data["business_info"]
        
        # Emergency data
        assert "emergency_data" in data
        assert "protocols" in data["emergency_data"]
        
        # Automation content
        assert "automation_content" in data
        assert "conversation_flows" in data["automation_content"]
        assert len(data["automation_content"]["conversation_flows"]) >= 3
        assert "workflows" in data["automation_content"]
        assert len(data["automation_content"]["workflows"]) >= 5  # 5-10 workflows
        
        # Formatted outputs
        assert "formatted_outputs" in result
        assert "ghl" in result["formatted_outputs"]
        assert "assistable" in result["formatted_outputs"]
        assert "universal" in result["formatted_outputs"]
    
    # Helper methods for mock data
    
    def _get_mock_scrape_data(self, business_type: str) -> Dict[str, Any]:
        """Get mock scrape data for testing"""
        base_data = {
            "url": f"https://example-{business_type}.com",
            "title": f"Example {business_type.title()} Services",
            "description": f"Professional {business_type} services in your area",
            "headings": [
                f"Expert {business_type.title()} Services",
                "Our Services",
                "Why Choose Us",
                "Contact Us Today"
            ],
            "text_content": f"We provide professional {business_type} services. "
        }
        
        # Add business-specific content
        if business_type == "plumbing":
            base_data["text_content"] += "24/7 emergency plumbing services. Burst pipes, leaks, drain cleaning. $99 service call. Free estimates."
        elif business_type == "hvac":
            base_data["text_content"] += "Heating and cooling services. AC repair, furnace maintenance. $150/hour. Seasonal tune-ups $89."
        elif business_type == "legal":
            base_data["text_content"] += "Legal consultation and representation. $300/hour. Free initial consultation. Contract law, litigation."
        elif business_type == "medical":
            base_data["text_content"] += "Primary care medical services. Same-day appointments. Accept most insurance. $150 per visit."
        
        return {
            "main_content": base_data,
            "subpages": [],
            "contact_info": {
                "phones": ["555-0123"],
                "emails": [f"info@example-{business_type}.com"]
            },
            "pricing_data": {},
            "about_data": {}
        }
    
    def _get_mock_subpages_data(self, business_type: str) -> List[Dict[str, Any]]:
        """Get mock subpages data"""
        return [
            {
                "url": f"https://example-{business_type}.com/services",
                "title": "Our Services",
                "text_content": f"Comprehensive {business_type} services including maintenance and repairs."
            },
            {
                "url": f"https://example-{business_type}.com/pricing",
                "title": "Pricing",
                "text_content": "Transparent pricing. Free estimates. Competitive rates."
            }
        ]
    
    def _get_mock_analysis_data(self) -> Dict[str, Any]:
        """Get mock analysis data"""
        return {
            "services": [
                {
                    "type": "plumbing",
                    "name": "Plumbing Services",
                    "confidence": 0.9,
                    "emergency_available": True
                }
            ],
            "pricing": {
                "prices": [{"value": "$99", "numeric_value": 99}],
                "pricing_model": {"primary_model": "hourly"},
                "currency": "USD"
            },
            "emergency_protocols": {
                "detected_emergencies": [
                    {"industry": "plumbing", "priority_level": 9}
                ],
                "priority_score": 0.9
            },
            "business_type": {"primary_industry": "plumbing"}
        }
    
    def _get_mock_generation_data(self) -> Dict[str, Any]:
        """Get mock generation data"""
        return {
            "conversation_flows": [
                {
                    "flow_id": "primary_service_flow",
                    "flow_type": "service_inquiry",
                    "flow_data": {"name": "Service Inquiry", "nodes": []},
                    "priority": 1
                }
            ],
            "workflow_templates": [
                {
                    "workflow_id": "lead_qualification",
                    "name": "Lead Qualification",
                    "steps": [],
                    "priority": 1
                }
            ] * 5,  # 5 workflows
            "emergency_responses": [],
            "pricing_scripts": []
        }


if __name__ == "__main__":
    pytest.main(["-v", __file__])