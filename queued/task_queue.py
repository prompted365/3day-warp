"""
Redis-backed Task Queue with RQ

Production-ready queue system with:
- Priority queues
- Retry logic with exponential backoff
- Dead letter queue for failed tasks
- Job scheduling
- Status tracking
"""

import logging
from typing import Optional, Callable, Any, Dict
from datetime import datetime, timedelta
from functools import wraps

import redis
from rq import Queue, Worker, Retry
from rq.job import Job
from rq.registry import FailedJobRegistry, FinishedJobRegistry

from config.settings import get_settings

logger = logging.getLogger(__name__)


class TaskQueue:
    """
    Production task queue with priority support and self-healing
    
    Queues:
    - high: P0/P1 tasks (blueprint analysis, urgent GHL operations)
    - default: P2-P5 tasks (campaign execution, normal operations)
    - low: P6+ tasks (cleanup, analytics, optimization)
    """
    
    def __init__(self):
        settings = get_settings()
        
        # Redis connection
        self.redis_conn = redis.from_url(
            settings.redis.url,
            max_connections=settings.redis.max_connections,
            socket_timeout=settings.redis.socket_timeout,
            socket_connect_timeout=settings.redis.socket_connect_timeout,
            decode_responses=False
        )
        
        # Queue instances
        self.queues = {
            'high': Queue('high', connection=self.redis_conn),
            'default': Queue('default', connection=self.redis_conn),
            'low': Queue('low', connection=self.redis_conn)
        }
        
        # Dead letter queue
        self.dlq = Queue('dead_letter', connection=self.redis_conn)
        
        self.default_timeout = settings.queue.default_timeout
        self.result_ttl = settings.queue.result_ttl
        self.max_retries = settings.queue.max_retries
        
        logger.info("Task queue initialized with priority queues")
    
    def _get_queue(self, priority: int) -> Queue:
        """Get queue based on priority (0=highest)"""
        if priority <= 1:
            return self.queues['high']
        elif priority <= 5:
            return self.queues['default']
        else:
            return self.queues['low']
    
    def enqueue(
        self,
        func: Callable,
        *args,
        priority: int = 5,
        timeout: Optional[int] = None,
        retry: Optional[Retry] = None,
        job_id: Optional[str] = None,
        **kwargs
    ) -> Job:
        """
        Enqueue task for execution
        
        Args:
            func: Function to execute
            *args: Positional arguments for function
            priority: Task priority (0=highest)
            timeout: Execution timeout in seconds
            retry: Retry configuration
            job_id: Optional custom job ID
            **kwargs: Keyword arguments for function
        
        Returns:
            RQ Job instance
        """
        queue = self._get_queue(priority)
        timeout = timeout or self.default_timeout
        
        # Default retry with exponential backoff
        if retry is None:
            retry = Retry(max=self.max_retries, interval=[10, 30, 60])
        
        job = queue.enqueue(
            func,
            *args,
            job_timeout=timeout,
            result_ttl=self.result_ttl,
            retry=retry,
            job_id=job_id,
            **kwargs
        )
        
        logger.info(f"Enqueued task {job.id}: {func.__name__} (priority={priority})")
        return job
    
    def enqueue_at(
        self,
        scheduled_time: datetime,
        func: Callable,
        *args,
        priority: int = 5,
        **kwargs
    ) -> Job:
        """
        Schedule task for future execution
        
        Args:
            scheduled_time: When to execute the task
            func: Function to execute
            *args: Positional arguments
            priority: Task priority
            **kwargs: Keyword arguments
        
        Returns:
            RQ Job instance
        """
        queue = self._get_queue(priority)
        
        job = queue.enqueue_at(
            scheduled_time,
            func,
            *args,
            job_timeout=self.default_timeout,
            result_ttl=self.result_ttl,
            **kwargs
        )
        
        logger.info(f"Scheduled task {job.id}: {func.__name__} at {scheduled_time}")
        return job
    
    def enqueue_in(
        self,
        time_delta: timedelta,
        func: Callable,
        *args,
        priority: int = 5,
        **kwargs
    ) -> Job:
        """
        Schedule task for execution after time delta
        
        Args:
            time_delta: Delay before execution
            func: Function to execute
            *args: Positional arguments
            priority: Task priority
            **kwargs: Keyword arguments
        
        Returns:
            RQ Job instance
        """
        queue = self._get_queue(priority)
        
        job = queue.enqueue_in(
            time_delta,
            func,
            *args,
            job_timeout=self.default_timeout,
            result_ttl=self.result_ttl,
            **kwargs
        )
        
        logger.info(f"Scheduled task {job.id}: {func.__name__} in {time_delta}")
        return job
    
    def get_job(self, job_id: str) -> Optional[Job]:
        """Get job by ID"""
        try:
            return Job.fetch(job_id, connection=self.redis_conn)
        except Exception as e:
            logger.error(f"Failed to fetch job {job_id}: {e}")
            return None
    
    def cancel_job(self, job_id: str) -> bool:
        """Cancel pending job"""
        job = self.get_job(job_id)
        if job and job.get_status() in ['queued', 'scheduled']:
            job.cancel()
            logger.info(f"Cancelled job {job_id}")
            return True
        return False
    
    def get_queue_stats(self) -> Dict[str, Any]:
        """Get statistics for all queues"""
        stats = {}
        
        for name, queue in self.queues.items():
            failed_registry = FailedJobRegistry(queue=queue)
            finished_registry = FinishedJobRegistry(queue=queue)
            
            stats[name] = {
                'queued': len(queue),
                'failed': len(failed_registry),
                'finished': len(finished_registry),
                'workers': Worker.count(queue=queue)
            }
        
        # DLQ stats
        stats['dead_letter'] = {
            'count': len(self.dlq)
        }
        
        return stats
    
    def requeue_failed_jobs(self, queue_name: str = 'default') -> int:
        """
        Requeue failed jobs from failed registry
        
        Returns:
            Number of jobs requeued
        """
        queue = self.queues.get(queue_name)
        if not queue:
            return 0
        
        failed_registry = FailedJobRegistry(queue=queue)
        job_ids = failed_registry.get_job_ids()
        
        count = 0
        for job_id in job_ids:
            try:
                job = Job.fetch(job_id, connection=self.redis_conn)
                failed_registry.remove(job)
                job.set_status('queued')
                queue.push_job_id(job_id)
                count += 1
                logger.info(f"Requeued failed job {job_id}")
            except Exception as e:
                logger.error(f"Failed to requeue job {job_id}: {e}")
        
        return count
    
    def move_to_dlq(self, job_id: str, reason: str):
        """Move job to dead letter queue"""
        job = self.get_job(job_id)
        if job:
            job.meta['dlq_reason'] = reason
            job.meta['dlq_timestamp'] = datetime.utcnow().isoformat()
            job.save_meta()
            
            self.dlq.enqueue(
                lambda: None,  # Placeholder
                job_id=f"dlq_{job_id}",
                meta=job.meta
            )
            
            logger.warning(f"Moved job {job_id} to DLQ: {reason}")


# Task decorator for automatic queuing
def task(priority: int = 5, timeout: Optional[int] = None):
    """
    Decorator to make function queuable
    
    Usage:
        @task(priority=1, timeout=300)
        def analyze_blueprint(url: str) -> Dict:
            ...
        
        # Queue the task
        job = analyze_blueprint.delay(url="https://example.com")
    """
    def decorator(func: Callable) -> Callable:
        @wraps(func)
        def wrapper(*args, **kwargs):
            # Synchronous execution
            return func(*args, **kwargs)
        
        def delay(*args, **kwargs) -> Job:
            # Async execution via queue
            queue = get_queue()
            return queue.enqueue(func, *args, priority=priority, timeout=timeout, **kwargs)
        
        def schedule_at(scheduled_time: datetime, *args, **kwargs) -> Job:
            # Scheduled execution
            queue = get_queue()
            return queue.enqueue_at(scheduled_time, func, *args, priority=priority, **kwargs)
        
        def schedule_in(time_delta: timedelta, *args, **kwargs) -> Job:
            # Delayed execution
            queue = get_queue()
            return queue.enqueue_in(time_delta, func, *args, priority=priority, **kwargs)
        
        # Attach queue methods
        wrapper.delay = delay
        wrapper.schedule_at = schedule_at
        wrapper.schedule_in = schedule_in
        
        return wrapper
    
    return decorator


# Global singleton
_queue: Optional[TaskQueue] = None


def get_queue() -> TaskQueue:
    """Get global task queue instance"""
    global _queue
    if _queue is None:
        _queue = TaskQueue()
    return _queue


def start_worker(queue_names: list = None, burst: bool = False):
    """
    Start RQ worker
    
    Args:
        queue_names: List of queue names to process (default: ['high', 'default', 'low'])
        burst: Exit after processing all jobs (useful for testing)
    """
    if queue_names is None:
        queue_names = ['high', 'default', 'low']
    
    task_queue = get_queue()
    queues = [task_queue.queues[name] for name in queue_names if name in task_queue.queues]
    
    worker = Worker(queues, connection=task_queue.redis_conn)
    
    logger.info(f"Starting worker for queues: {queue_names}")
    worker.work(burst=burst)
