const active = (job) => job?.status === 'running' || job?.status === 'paused';

export function initializeImportJob(job, signature = '') {
  if (!job._importState) Object.defineProperty(job, '_importState', { value: {
    signature, sources: new Map(), documents: new Map(), phase: '',
  }, enumerable: false });
  return job._importState;
}

export function findResumableImportJob(jobs, controllers, signature, requestedId = '') {
  let requested = requestedId ? jobs.get(String(requestedId)) : null;
  if (requested && requested._importState?.signature !== signature) {
    if (active(requested)) throw new Error('原任务仍在处理，请先完成或取消后再更改选项');
    requested = null;
  }
  if (requested?.status === 'done') return requested;
  const candidates = requested ? [requested] : [...jobs.values()].reverse();
  return candidates.find((job) => active(job) && job._importState?.signature === signature
    && controllers.get(job.id) && !controllers.get(job.id).signal.aborted) || null;
}

function metadata(source) {
  const messages = source.messages || [];
  return { id: source.windowId || source.id || source.conversationId,
    title: source.title || '聊天记录', conversationId: source.conversationId || source.id || '',
    segmentIndex: source.segmentIndex || null, totalSegments: source.totalSegments || null,
    parentWindowId: source.parentWindowId || '', splitPath: source.splitPath || '',
    startTime: source.startTime || source.createdAt || '', endTime: source.endTime || source.updatedAt || '',
    messageCount: messages.length, totalChars: messages.length ? messages.reduce((n, m) => n + (m.text || '').length, 0) : (source.text || '').length };
}

export function updateImportJobProgress(job, progress) {
  const state = initializeImportJob(job);
  const phase = progress.phase || (progress.stage && progress.stage !== job.stage ? progress.stage : state.phase || progress.stage || job.stage);
  const parallelWindowStage = ['extracting', 'auditing'].includes(progress.stage) && ['extracting', 'auditing'].includes(job.stage);
  if ((!parallelWindowStage && ((progress.stage && progress.stage !== job.stage) || (progress.phase && progress.phase !== state.phase))) || progress.replaceDocuments) {
    for (const document of state.documents.values()) document.state = 'complete';
  }
  if (progress.stage) job.stage = progress.stage;
  if (phase !== state.phase) {
    delete job.phaseCurrent; delete job.phaseTotal; delete job.activity;
    delete job.extraction;
    delete job.audit;
    delete job.identity;
    delete job.windowReview;
    delete job.documentReview;
    state.phase = phase;
  }
  for (const field of ['current', 'total', 'archivedSegments', 'phaseCurrent', 'phaseTotal', 'sourceConversationCount', 'sourceWindowCount']) {
    if (Number.isFinite(progress[field])) job[field] = progress[field];
  }
  if (progress.archiveDir) job.archiveDir = progress.archiveDir;
  if (progress.importRunId) job.importRunId = progress.importRunId;
  if (progress.sourceName) job.sourceName = progress.sourceName;
  if (progress.message && job.status !== 'paused') job.message = progress.message;
  if (progress.activity) job.activity = progress.activity;
  if (Object.hasOwn(progress, 'extraction')) job.extraction = progress.extraction;
  if (Object.hasOwn(progress, 'audit')) job.audit = progress.audit;
  if (Object.hasOwn(progress, 'identity')) job.identity = progress.identity;
  for (const field of ['windowReview', 'documentReview']) if (Object.hasOwn(progress, field)) job[field] = progress[field];
  for (const source of progress.sourceDocuments || []) {
    const document = metadata(source);
    if (!document.id) continue;
    state.sources.delete(document.id); state.sources.set(document.id, source);
    state.documents.set(document.id, { ...document, state: progress.documentState || 'reading' });
    const ancestors = new Set();
    let parentId = source.parentWindowId;
    while (parentId && !ancestors.has(parentId)) {
      ancestors.add(parentId);
      const parent = state.documents.get(parentId);
      if (parent?.state === 'reading') parent.state = 'waiting';
      parentId = state.sources.get(parentId)?.parentWindowId;
    }
  }
  while (state.sources.size > 32) {
    const id = state.sources.keys().next().value;
    state.sources.delete(id); state.documents.delete(id);
  }
  const documents = [...state.documents.values()];
  const reading = documents.filter((d) => d.state === 'reading');
  job.previewDocuments = documents;
  job.currentDocuments = (reading.length ? reading : documents.slice(-1)).slice(0, 8);
  const preferred = !progress.activity && (progress.sourceDocuments || []).at(-1);
  const preferredId = preferred?.windowId || preferred?.id || preferred?.conversationId;
  if (preferredId && state.documents.get(preferredId)?.state === 'reading') job.currentDocumentId = preferredId;
  if (!job.currentDocuments.some((d) => d.id === job.currentDocumentId)) job.currentDocumentId = job.currentDocuments[0]?.id || '';
  job.updatedAt = Date.now();
  job.lastProgressAt = job.updatedAt;
  job.stalled = false;
  delete job.stalledAt;
}

export function getImportJobPreview(job, { documentId = '', offset = 0, limit = 6000 } = {}) {
  const id = documentId || job.currentDocumentId;
  const source = job._importState?.sources.get(id);
  if (!source) {
    const error = new Error('当前阶段尚未提供原文，开始读取后会自动显示');
    error.code = 'IMPORT_PREVIEW_UNAVAILABLE'; throw error;
  }
  const info = metadata(source);
  const start = Math.max(0, Math.min(info.totalChars, Math.floor(Number(offset) || 0)));
  const size = Math.max(256, Math.min(6000, Math.floor(Number(limit) || 6000)));
  const end = Math.min(info.totalChars, start + size);
  const messages = source.messages?.length ? source.messages : [{ role: 'source', text: source.text || '' }];
  const sample = [];
  let cursor = 0;
  for (const message of messages) {
    const text = message.text || '';
    const from = Math.max(0, start - cursor), to = Math.min(text.length, end - cursor);
    if (to > from) sample.push({ role: message.role || 'source', timestamp: message.timestamp || '',
      ownership: message.ownership || 'primary', messageId: message.messageId || message.id || '',
      rangeStart: (message.rangeStart || 0) + from, rangeEnd: (message.rangeStart || 0) + to, text: text.slice(from, to) });
    cursor += text.length;
    if (cursor >= end) break;
  }
  return { ...info, offset: start, end, previousOffset: Math.max(0, start - size), nextOffset: end < info.totalChars ? end : null, sample };
}

// 后半段的模型调用共享暂停门，最后一个调用结束后才确认暂停。
export function createImportPhaseGate(pauseController, signal) {
  let activeCalls = 0;
  const checkCancelled = () => { if (signal?.aborted) throw new Error('整理任务已取消'); };
  const checkpoint = async () => {
    checkCancelled();
    while (pauseController?.isPaused?.()) {
      if (activeCalls === 0) pauseController.onFullyPaused?.();
      await pauseController.waitUntilResumed(signal);
      checkCancelled();
    }
  };
  return { checkpoint, async run(work, { deferPause = false } = {}) {
    await checkpoint();
    checkCancelled();
    activeCalls += 1;
    try { return await work(); }
    finally {
      activeCalls -= 1;
      if (!deferPause && activeCalls === 0 && pauseController?.isPaused?.() && !signal?.aborted) pauseController.onFullyPaused?.();
    }
  } };
}
