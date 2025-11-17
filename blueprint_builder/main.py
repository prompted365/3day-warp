"""Main entry point for the AI Blueprint Builder"""

import asyncio
import logging
import sys
import json
from typing import Optional
import argparse
import time

from blueprint_engine import BlueprintEngine

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)

logger = logging.getLogger(__name__)


class BlueprintBuilderCLI:
    """Command-line interface for the Blueprint Builder"""
    
    def __init__(self):
        self.engine = BlueprintEngine()
        
    async def analyze_website(self, url: str, output_format: str = "universal") -> Dict[str, Any]:
        """Analyze a website and return results"""
        logger.info(f"Starting 30-second analysis for: {url}")
        
        start_time = time.time()
        
        try:
            # Run the analysis
            result = await self.engine.analyze_website(url)
            
            elapsed_time = time.time() - start_time
            logger.info(f"Analysis completed in {elapsed_time:.2f} seconds")
            
            if result["success"]:
                # Return the requested format
                if output_format in result["formatted_outputs"]:
                    return {
                        "success": True,
                        "format": output_format,
                        "data": result["formatted_outputs"][output_format],
                        "processing_time": elapsed_time,
                        "metadata": result["data"]["metadata"]
                    }
                else:
                    return {
                        "success": True,
                        "format": "universal",
                        "data": result["formatted_outputs"]["universal"],
                        "processing_time": elapsed_time,
                        "metadata": result["data"]["metadata"]
                    }
            else:
                return result
                
        except Exception as e:
            logger.error(f"Analysis failed: {str(e)}")
            return {
                "success": False,
                "error": str(e),
                "processing_time": time.time() - start_time
            }
    
    async def batch_analyze(self, urls: List[str], output_format: str = "universal") -> List[Dict[str, Any]]:
        """Analyze multiple websites concurrently"""
        logger.info(f"Starting batch analysis for {len(urls)} websites")
        
        tasks = [self.analyze_website(url, output_format) for url in urls]
        results = await asyncio.gather(*tasks, return_exceptions=True)
        
        # Process results
        processed_results = []
        for i, result in enumerate(results):
            if isinstance(result, Exception):
                processed_results.append({
                    "success": False,
                    "url": urls[i],
                    "error": str(result)
                })
            else:
                result["url"] = urls[i]
                processed_results.append(result)
        
        return processed_results


def main():
    """Main entry point"""
    parser = argparse.ArgumentParser(description="AI Blueprint Builder - 30-second website analysis")
    parser.add_argument("url", nargs="?", help="Website URL to analyze")
    parser.add_argument("-f", "--format", choices=["ghl", "assistable", "universal"], 
                       default="universal", help="Output format")
    parser.add_argument("-o", "--output", help="Output file path")
    parser.add_argument("-b", "--batch", help="Batch file with URLs (one per line)")
    parser.add_argument("-v", "--verbose", action="store_true", help="Verbose output")
    parser.add_argument("--api", action="store_true", help="Run as API server")
    parser.add_argument("--port", type=int, default=8080, help="API server port")
    
    args = parser.parse_args()
    
    if args.verbose:
        logging.getLogger().setLevel(logging.DEBUG)
    
    if args.api:
        # Run as API server
        from api_server import run_api_server
        asyncio.run(run_api_server(port=args.port))
    elif args.batch:
        # Batch mode
        with open(args.batch, 'r') as f:
            urls = [line.strip() for line in f if line.strip()]
        
        cli = BlueprintBuilderCLI()
        results = asyncio.run(cli.batch_analyze(urls, args.format))
        
        if args.output:
            with open(args.output, 'w') as f:
                json.dump(results, f, indent=2)
        else:
            print(json.dumps(results, indent=2))
    
    elif args.url:
        # Single URL mode
        cli = BlueprintBuilderCLI()
        result = asyncio.run(cli.analyze_website(args.url, args.format))
        
        if args.output:
            with open(args.output, 'w') as f:
                json.dump(result, f, indent=2)
        else:
            print(json.dumps(result, indent=2))
    
    else:
        # Interactive mode
        print("AI Blueprint Builder - 30-second website analysis")
        print("Enter 'quit' to exit\n")
        
        cli = BlueprintBuilderCLI()
        
        while True:
            url = input("Enter website URL: ").strip()
            
            if url.lower() == 'quit':
                break
            
            if not url.startswith(('http://', 'https://')):
                url = 'https://' + url
            
            print(f"\nAnalyzing {url}...")
            result = asyncio.run(cli.analyze_website(url, "universal"))
            
            if result["success"]:
                print(f"\n✓ Analysis completed in {result['processing_time']:.2f} seconds")
                print(f"\nKey findings:")
                
                # Display summary
                data = result["data"]
                if "business" in data:
                    print(f"- Business type: {data['business'].get('type', 'Unknown')}")
                    print(f"- Services found: {len(data['business'].get('services', []))}")
                    print(f"- Pricing transparency: {data['business'].get('pricing', {}).get('price_transparency', 0)*100:.0f}%")
                
                if "emergency_protocols" in data:
                    emergency_score = data["emergency_protocols"].get("priority_score", 0)
                    if emergency_score > 0:
                        print(f"- Emergency services: Yes (priority: {emergency_score:.2f})")
                
                if "automation" in data:
                    print(f"- Conversation flows generated: {len(data['automation'].get('conversation_flows', []))}")
                    print(f"- Workflows created: {len(data['automation'].get('workflows', []))}")
                
                print(f"\nRecommendations:")
                for rec in data.get("recommendations", [])[:3]:
                    print(f"- {rec}")
            else:
                print(f"\n✗ Analysis failed: {result.get('error', 'Unknown error')}")
            
            print("\n" + "="*50 + "\n")


if __name__ == "__main__":
    main()