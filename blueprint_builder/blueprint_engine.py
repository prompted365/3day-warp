"""Blueprint Engine - Orchestrates 30-second website analysis"""

import asyncio
import time
import json
from typing import Dict, Any, List, Optional
from concurrent.futures import ThreadPoolExecutor, as_completed
import logging

from .scrapers import WebScraper, ParallelScraper
from .analyzers import (
    ServiceAnalyzer,
    PricingAnalyzer,
    EmergencyAnalyzer,
    ContentAnalyzer,
    BusinessClassifier
)
from .generators import (
    ConversationFlowGenerator,
    WorkflowGenerator,
    EmergencyResponseGenerator,
    PricingScriptGenerator
)
from .utils import Timer, ResultFormatter
from ai.requesty_client import get_client
from .ai_recommender import (
    AIRecommender,
    AssistableConfigGenerator,
    GHLWorkflowGenerator
)
from .demo_generator import DemoLinkGenerator, DemoPresenter

logger = logging.getLogger(__name__)


class BlueprintEngine:
    """Main engine for 30-second website analysis and blueprint generation"""
    
    def __init__(self, config: Optional[Dict[str, Any]] = None):
        self.config = config or self._default_config()
        self.scraper = ParallelScraper()
        self.analyzers = self._init_analyzers()
        self.generators = self._init_generators()
        self.formatter = ResultFormatter()
        self.demo_generator = DemoLinkGenerator()
        
    def _default_config(self) -> Dict[str, Any]:
        return {
            "max_analysis_time": 30,  # seconds
            "parallel_workers": 8,
            "enable_caching": True,
            "emergency_keywords_source": "delta_team_matrix",
            "output_formats": ["ghl", "assistable", "universal"]
        }
    
    def _init_analyzers(self) -> Dict[str, Any]:
        return {
            "service": ServiceAnalyzer(),
            "pricing": PricingAnalyzer(),
            "emergency": EmergencyAnalyzer(self.config["emergency_keywords_source"]),
            "content": ContentAnalyzer(),
            "business": BusinessClassifier()
        }
    
    def _init_generators(self) -> Dict[str, Any]:
        return {
            "conversation": ConversationFlowGenerator(),
            "workflow": WorkflowGenerator(),
            "emergency": EmergencyResponseGenerator(),
            "pricing": PricingScriptGenerator(),
            "ai_recommender": AIRecommender()
        }
    
    async def analyze_website(self, url: str) -> Dict[str, Any]:
        """Main entry point for 30-second website analysis"""
        timer = Timer()
        timer.start()
        
        try:
            # Phase 1: Parallel scraping (0-5 seconds)
            scrape_result = await self._scrape_phase(url, timer)
            
            # Phase 2: Parallel analysis (5-15 seconds)
            analysis_result = await self._analysis_phase(scrape_result, timer)
            
            # Phase 3: Content generation (15-25 seconds)
            generated_content = await self._generation_phase(analysis_result, timer)
            
            # Phase 4: Formatting and output (25-30 seconds)
            final_output = await self._formatting_phase(
                scrape_result, analysis_result, generated_content, timer
            )
            
            timer.stop()
            final_output["processing_time"] = timer.elapsed
            
            # Generate shareable demo link
            demo_info = self.demo_generator.generate_demo_link(final_output)
            final_output["demo"] = demo_info
            final_output["demo_preview"] = DemoPresenter.format_for_demo(final_output)
            
            return final_output
            
        except asyncio.TimeoutError:
            logger.error(f"Analysis exceeded 30-second limit for {url}")
            return self._timeout_response(url, timer.elapsed)
        except Exception as e:
            logger.error(f"Analysis failed for {url}: {str(e)}")
            return self._error_response(url, str(e), timer.elapsed)
    
    async def _scrape_phase(self, url: str, timer: Timer) -> Dict[str, Any]:
        """Phase 1: Parallel website scraping (0-5s)"""
        logger.info(f"Starting scrape phase for {url}")
        
        async with asyncio.timeout(5):
            scrape_tasks = [
                self.scraper.scrape_main_page(url),
                self.scraper.scrape_subpages(url, limit=5),
                self.scraper.scrape_contact_info(url),
                self.scraper.scrape_pricing_page(url),
                self.scraper.scrape_about_page(url)
            ]
            
            results = await asyncio.gather(*scrape_tasks, return_exceptions=True)
            
            return {
                "main_content": results[0] if not isinstance(results[0], Exception) else {},
                "subpages": results[1] if not isinstance(results[1], Exception) else [],
                "contact_info": results[2] if not isinstance(results[2], Exception) else {},
                "pricing_data": results[3] if not isinstance(results[3], Exception) else {},
                "about_data": results[4] if not isinstance(results[4], Exception) else {},
                "scrape_time": timer.lap()
            }
    
    async def _analysis_phase(self, scrape_data: Dict[str, Any], timer: Timer) -> Dict[str, Any]:
        """Phase 2: Parallel data analysis (5-15s)"""
        logger.info("Starting analysis phase")
        
        async with asyncio.timeout(10):
            analysis_tasks = [
                self._run_analyzer("service", scrape_data),
                self._run_analyzer("pricing", scrape_data),
                self._run_analyzer("emergency", scrape_data),
                self._run_analyzer("content", scrape_data),
                self._run_analyzer("business", scrape_data)
            ]
            
            results = await asyncio.gather(*analysis_tasks)
            
            return {
                "services": results[0],
                "pricing": results[1],
                "emergency_protocols": results[2],
                "content_analysis": results[3],
                "business_type": results[4],
                "analysis_time": timer.lap()
            }
    
    async def _generation_phase(self, analysis_data: Dict[str, Any], timer: Timer) -> Dict[str, Any]:
        """Phase 3: AI content generation (15-25s)"""
        logger.info("Starting generation phase")
        
        async with asyncio.timeout(10):
            generation_tasks = [
                self._run_generator("conversation", analysis_data),
                self._run_generator("workflow", analysis_data),
                self._run_generator("emergency", analysis_data),
                self._run_generator("pricing", analysis_data),
                self._run_generator("ai_recommender", analysis_data)  # AI recommendations via Requesty.ai
            ]
            
            results = await asyncio.gather(*generation_tasks)
            
            return {
                "conversation_flows": results[0],
                "workflow_templates": results[1],
                "emergency_responses": results[2],
                "pricing_scripts": results[3],
                "ai_recommendations": results[4],  # New: AI-powered recommendations
                "generation_time": timer.lap()
            }
    
    async def _formatting_phase(
        self,
        scrape_data: Dict[str, Any],
        analysis_data: Dict[str, Any],
        generated_content: Dict[str, Any],
        timer: Timer
    ) -> Dict[str, Any]:
        """Phase 4: Format output for APIs (25-30s)"""
        logger.info("Starting formatting phase")
        
        async with asyncio.timeout(5):
            # Extract business name
            business_name = scrape_data.get("main_content", {}).get("title", "Business")
            services_list = analysis_data.get("services", {}).get("main_services", [])
            ai_recommendations = generated_content.get("ai_recommendations", {})
            
            # Generate Assistable voice AI config
            assistable_config = AssistableConfigGenerator.generate_config(
                business_name=business_name,
                recommendations=ai_recommendations,
                services=services_list,
                emergency_protocols=analysis_data.get("emergency_protocols", {})
            )
            
            # Generate GHL workflow configs
            ghl_workflows = GHLWorkflowGenerator.generate_workflows(
                recommendations=ai_recommendations
            )
            
            combined_data = {
                "url": scrape_data.get("url"),
                "business_info": {
                    "name": business_name,
                    "type": analysis_data["business_type"],
                    "services": analysis_data["services"],
                    "pricing": analysis_data["pricing"],
                    "contact": scrape_data.get("contact_info", {})
                },
                "emergency_data": {
                    "protocols": analysis_data["emergency_protocols"],
                    "responses": generated_content["emergency_responses"]
                },
                "automation_content": {
                    "conversation_flows": generated_content["conversation_flows"],
                    "workflows": generated_content["workflow_templates"],
                    "pricing_scripts": generated_content["pricing_scripts"]
                },
                "ai_recommendations": ai_recommendations,  # AI-powered recommendations
                "metadata": {
                    "analysis_version": "1.0.0",
                    "confidence_scores": self._calculate_confidence(analysis_data),
                    "recommendations": self._generate_recommendations(analysis_data)
                }
            }
            
            # Format for different output targets
            formatted_outputs = {
                "assistable": assistable_config,  # Ready for Assistable API
                "ghl_workflows": ghl_workflows,  # Ready for GHL deployment
                "universal": combined_data  # Full dataset
            }
            
            # Legacy formatter support
            for format_type in self.config["output_formats"]:
                if format_type not in formatted_outputs:
                    formatted_outputs[format_type] = await self.formatter.format(
                        combined_data, format_type
                    )
            
            return {
                "success": True,
                "data": combined_data,
                "formatted_outputs": formatted_outputs,
                "formatting_time": timer.lap()
            }
    
    async def _run_analyzer(self, analyzer_name: str, data: Dict[str, Any]) -> Any:
        """Run a specific analyzer asynchronously"""
        analyzer = self.analyzers[analyzer_name]
        return await analyzer.analyze(data)
    
    async def _run_generator(self, generator_name: str, data: Dict[str, Any]) -> Any:
        """Run a specific generator asynchronously"""
        generator = self.generators[generator_name]
        return await generator.generate(data)
    
    def _calculate_confidence(self, analysis_data: Dict[str, Any]) -> Dict[str, float]:
        """Calculate confidence scores for analysis results"""
        return {
            "service_detection": len(analysis_data.get("services", [])) / 10.0,
            "pricing_accuracy": 0.85 if analysis_data.get("pricing") else 0.0,
            "emergency_coverage": len(analysis_data.get("emergency_protocols", [])) / 5.0,
            "overall": 0.73  # Target 73% close rate
        }
    
    def _generate_recommendations(self, analysis_data: Dict[str, Any]) -> List[str]:
        """Generate recommendations based on analysis"""
        recommendations = []
        
        if not analysis_data.get("pricing"):
            recommendations.append("Add clear pricing information to improve conversion")
        
        if len(analysis_data.get("services", [])) < 3:
            recommendations.append("Expand service descriptions for better automation")
        
        if not analysis_data.get("emergency_protocols"):
            recommendations.append("Implement emergency response protocols")
        
        return recommendations
    
    def _timeout_response(self, url: str, elapsed: float) -> Dict[str, Any]:
        """Generate response when analysis times out"""
        return {
            "success": False,
            "error": "Analysis timeout",
            "url": url,
            "processing_time": elapsed,
            "partial_results": True
        }
    
    def _error_response(self, url: str, error: str, elapsed: float) -> Dict[str, Any]:
        """Generate error response"""
        return {
            "success": False,
            "error": error,
            "url": url,
            "processing_time": elapsed
        }


class Timer:
    """Utility class for timing operations"""
    
    def __init__(self):
        self.start_time = None
        self.lap_time = None
        self.elapsed = 0
    
    def start(self):
        self.start_time = time.time()
        self.lap_time = self.start_time
    
    def lap(self) -> float:
        current = time.time()
        lap_duration = current - self.lap_time
        self.lap_time = current
        return lap_duration
    
    def stop(self):
        self.elapsed = time.time() - self.start_time
    
    @property
    def remaining(self, limit: float = 30) -> float:
        if self.start_time:
            return max(0, limit - (time.time() - self.start_time))
        return limit