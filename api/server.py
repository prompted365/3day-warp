"""
API Server - Webhook receiver and admin interface

Exposes HTTP endpoints for:
- GHL webhooks
- Weather API webhooks
- Health checks
- Admin operations
"""

import logging
from datetime import datetime
from fastapi import FastAPI, Request, BackgroundTasks
from fastapi.responses import JSONResponse

from state.store import get_store
from queued.task_queue import get_queue
from config.settings import get_settings

logger = logging.getLogger(__name__)

app = FastAPI(
    title="CRM Blueprint API",
    description="Webhook receiver and admin interface",
    version="1.0.0"
)


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    try:
        store = get_store()
        sessions = store.list_active_sessions()
        
        queue = get_queue()
        stats = queue.get_queue_stats()
        
        return {
            "status": "healthy",
            "timestamp": datetime.utcnow().isoformat(),
            "active_sessions": len(sessions),
            "queue_stats": stats
        }
    except Exception as e:
        logger.error(f"Health check failed: {e}")
        return JSONResponse(
            status_code=503,
            content={"status": "unhealthy", "error": str(e)}
        )


@app.post("/webhooks/ghl/{event_type}")
async def handle_ghl_webhook(event_type: str, request: Request, background_tasks: BackgroundTasks):
    """Handle GoHighLevel webhooks"""
    payload = await request.json()
    
    logger.info(f"Received GHL webhook: {event_type}")
    
    # Queue webhook processing
    store = get_store()
    session = store.create_session("webhook_handler", context={"event_type": event_type})
    
    task = store.create_task(
        session_id=session.id,
        task_type="webhook",
        input_data={
            "type": f"ghl.{event_type}",
            "payload": payload
        },
        priority=2
    )
    
    return {
        "status": "accepted",
        "task_id": task.id,
        "session_id": session.id
    }


@app.post("/webhooks/weather")
async def handle_weather_webhook(request: Request):
    """Handle weather alert webhooks"""
    payload = await request.json()
    
    logger.info(f"Received weather webhook")
    
    store = get_store()
    session = store.create_session("webhook_handler", context={"event_type": "weather_alert"})
    
    task = store.create_task(
        session_id=session.id,
        task_type="webhook",
        input_data={
            "type": "weather.alert",
            "payload": payload
        },
        priority=1
    )
    
    return {
        "status": "accepted",
        "task_id": task.id
    }


@app.post("/admin/analyze")
async def trigger_analysis(url: str):
    """Manually trigger blueprint analysis"""
    store = get_store()
    session = store.create_session("blueprint", context={"manual_trigger": True})
    
    task = store.create_task(
        session_id=session.id,
        task_type="tool.analyze_blueprint",
        input_data={"url": url, "timeout_seconds": 30},
        priority=1
    )
    
    return {
        "status": "queued",
        "task_id": task.id,
        "session_id": session.id
    }


@app.get("/admin/sessions")
async def list_sessions(limit: int = 10):
    """List recent sessions"""
    store = get_store()
    sessions = store.list_active_sessions()
    
    return {
        "sessions": [s.to_dict() for s in sessions[:limit]]
    }


@app.get("/admin/queue/stats")
async def queue_stats():
    """Get queue statistics"""
    queue = get_queue()
    stats = queue.get_queue_stats()
    
    return stats


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8080)
