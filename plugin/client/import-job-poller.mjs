export function createImportJobPoller({ jobId, request, onUpdate, onConnectionChange = () => {}, onMissing = () => {},
  intervalMs = 800, maxRetryMs = 5000, schedule = setTimeout, unschedule = clearTimeout }) {
  let stopped = false, inFlight = false, timer = null, controller = null, failures = 0, refreshPending = false;
  const poll = async () => {
    if (stopped) return;
    if (inFlight) { refreshPending = true; return; }
    inFlight = true;
    controller = new AbortController();
    let terminal = false;
    try {
      const job = await request(jobId, controller.signal);
      if (stopped) return;
      failures = 0;
      onConnectionChange({ connected: true });
      onUpdate(job);
      terminal = !['running', 'paused'].includes(job.status);
    } catch (error) {
      if (stopped) return;
      if (error?.code === 'IMPORT_JOB_NOT_FOUND' || /未找到对应的导入任务/.test(error?.message || '')) {
        terminal = true;
        onMissing(error);
      } else {
        failures += 1;
        onConnectionChange({ connected: false, failures, error });
      }
    } finally {
      inFlight = false;
      if (terminal) stopped = true;
      if (!stopped && !terminal) {
        const delay = refreshPending ? 0 : failures ? Math.min(maxRetryMs, intervalMs * 2 ** Math.min(failures, 3)) : intervalMs;
        refreshPending = false;
        timer = schedule(poll, delay);
      }
    }
  };
  timer = schedule(poll, 0);
  return {
    refresh() {
      if (stopped) return;
      if (timer !== null) unschedule(timer);
      timer = null;
      if (inFlight) { refreshPending = true; return; }
      void poll();
    },
    stop() {
      stopped = true;
      if (timer !== null) unschedule(timer);
      controller?.abort();
    },
  };
}
