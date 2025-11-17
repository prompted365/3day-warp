#!/usr/bin/env python
"""
System Validation Script

Validates the autonomous system is properly configured and operational.
Run this before deploying to production.
"""

import sys
import os
import logging
from typing import Dict, List, Tuple

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

logging.basicConfig(level=logging.INFO, format='%(levelname)s: %(message)s')
logger = logging.getLogger(__name__)


def check_environment() -> Tuple[bool, List[str]]:
    """Check required environment variables"""
    logger.info("Checking environment variables...")
    
    issues = []
    required_vars = ['REQUESTY_API_KEY']
    
    for var in required_vars:
        if not os.getenv(var):
            issues.append(f"Missing required env var: {var}")
    
    # Optional but recommended
    if not os.getenv('DATABASE_URL'):
        logger.warning("DATABASE_URL not set, will use SQLite")
    
    if not os.getenv('REDIS_URL'):
        logger.warning("REDIS_URL not set, will use default: redis://localhost:6379/0")
    
    return len(issues) == 0, issues


def check_dependencies() -> Tuple[bool, List[str]]:
    """Check Python dependencies"""
    logger.info("Checking Python dependencies...")
    
    issues = []
    required_modules = [
        'openai',
        'tenacity',
        'fastapi',
        'uvicorn',
        'sqlalchemy',
        'redis',
        'rq',
        'pydantic',
        'requests',
        'beautifulsoup4'
    ]
    
    for module in required_modules:
        try:
            __import__(module)
        except ImportError:
            issues.append(f"Missing Python module: {module}")
    
    return len(issues) == 0, issues


def check_database() -> Tuple[bool, List[str]]:
    """Check database connectivity"""
    logger.info("Checking database...")
    
    issues = []
    
    try:
        from config.settings import get_settings
        settings = get_settings()
        
        from state.store import get_store
        store = get_store()
        
        # Try to initialize schema
        store.init_schema()
        
        # Test query
        sessions = store.list_active_sessions()
        logger.info(f"Database OK - found {len(sessions)} active sessions")
        
    except Exception as e:
        issues.append(f"Database error: {e}")
    
    return len(issues) == 0, issues


def check_redis() -> Tuple[bool, List[str]]:
    """Check Redis connectivity"""
    logger.info("Checking Redis...")
    
    issues = []
    
    try:
        import redis
        from config.settings import get_settings
        settings = get_settings()
        
        r = redis.from_url(settings.redis.url)
        r.ping()
        logger.info("Redis OK")
        
    except Exception as e:
        issues.append(f"Redis error: {e}")
    
    return len(issues) == 0, issues


def check_llm_client() -> Tuple[bool, List[str]]:
    """Check LLM client"""
    logger.info("Checking LLM client...")
    
    issues = []
    
    try:
        from ai.requesty_client import get_client
        client = get_client()
        
        budget = client.get_budget_status()
        logger.info(f"LLM client OK - Budget: ${budget['daily_remaining']:.2f} remaining")
        
    except Exception as e:
        issues.append(f"LLM client error: {e}")
    
    return len(issues) == 0, issues


def check_tools() -> Tuple[bool, List[str]]:
    """Check tool registry"""
    logger.info("Checking tool registry...")
    
    issues = []
    
    try:
        from tools.registry import get_registry
        registry = get_registry()
        
        tools = registry.list()
        logger.info(f"Tool registry OK - {len(tools)} tools registered")
        
        # Check required tools
        required_tools = ['analyze_blueprint', 'deploy_campaign', 'ghl_operation']
        for tool_name in required_tools:
            tool = registry.get(tool_name)
            if not tool:
                issues.append(f"Missing required tool: {tool_name}")
        
    except Exception as e:
        issues.append(f"Tool registry error: {e}")
    
    return len(issues) == 0, issues


def check_queue() -> Tuple[bool, List[str]]:
    """Check task queue"""
    logger.info("Checking task queue...")
    
    issues = []
    
    try:
        from queued.task_queue import get_queue
        queue = get_queue()
        
        stats = queue.get_queue_stats()
        logger.info(f"Task queue OK - Queues: {list(stats.keys())}")
        
    except Exception as e:
        issues.append(f"Task queue error: {e}")
    
    return len(issues) == 0, issues


def check_file_structure() -> Tuple[bool, List[str]]:
    """Check required files exist"""
    logger.info("Checking file structure...")
    
    issues = []
    required_files = [
        'agents/orchestrator.py',
        'agents/blueprint_agent.py',
        'tools/registry.py',
        'tools/blueprint_tools.py',
        'state/store.py',
        'state/models.sql',
        'queued/task_queue.py',
        'ai/requesty_client.py',
        'config/settings.py',
        'requirements.txt',
        'docker-compose.yml',
        'Dockerfile'
    ]
    
    for file in required_files:
        if not os.path.exists(file):
            issues.append(f"Missing file: {file}")
    
    return len(issues) == 0, issues


def run_validation() -> bool:
    """Run all validation checks"""
    print("=" * 60)
    print("CRM BLUEPRINT SYSTEM VALIDATION")
    print("=" * 60)
    print()
    
    checks = [
        ("Environment Variables", check_environment),
        ("Python Dependencies", check_dependencies),
        ("File Structure", check_file_structure),
        ("Database", check_database),
        ("Redis", check_redis),
        ("LLM Client", check_llm_client),
        ("Tool Registry", check_tools),
        ("Task Queue", check_queue)
    ]
    
    all_passed = True
    results = []
    
    for check_name, check_func in checks:
        try:
            passed, issues = check_func()
            results.append((check_name, passed, issues))
            
            if not passed:
                all_passed = False
        except Exception as e:
            logger.error(f"{check_name} check crashed: {e}")
            results.append((check_name, False, [str(e)]))
            all_passed = False
        
        print()
    
    # Print summary
    print("=" * 60)
    print("VALIDATION SUMMARY")
    print("=" * 60)
    
    for check_name, passed, issues in results:
        status = "✓ PASS" if passed else "✗ FAIL"
        print(f"{status:10} {check_name}")
        
        if issues:
            for issue in issues:
                print(f"           - {issue}")
    
    print()
    print("=" * 60)
    
    if all_passed:
        print("✓ ALL CHECKS PASSED")
        print("System is ready for deployment!")
        return True
    else:
        print("✗ SOME CHECKS FAILED")
        print("Fix the issues above before deploying.")
        return False


if __name__ == "__main__":
    success = run_validation()
    sys.exit(0 if success else 1)
