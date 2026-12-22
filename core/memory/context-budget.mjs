/** Conservative estimates until the host exposes a tokenizer. */
export function estimateTextTokens(text = '') {
  let tokens = 0;
  for (const ch of String(text)) tokens += ch.codePointAt(0) <= 0x7f ? 0.34 : 1.5;
  return Math.ceil(tokens);
}

export function getWorkBudget(model = null, requestedOutput = 8192, inputText = '') {
  const contextTokens = Number(model?.contextWindow || model?.contextLength || model?.maxInputTokens || 32768);
  const outputLimit = Number(model?.maxOutputTokens || model?.maxTokens || 16384);
  const safetyTokens = Math.max(1024, Math.ceil(contextTokens * 0.05));
  const outputTokens = Math.min(Math.max(256, requestedOutput), outputLimit);
  const inputTokens = estimateTextTokens(inputText) + 128;
  const availableOutput = Math.floor(contextTokens - safetyTokens - inputTokens);
  return {
    contextTokens, safetyTokens, inputTokens,
    outputTokens: Math.max(0, Math.min(outputTokens, availableOutput)),
    inputBudget: Math.max(0, contextTokens - safetyTokens - outputTokens),
  };
}

export function getSegmentBudget(model = null) {
  const context = Number(model?.contextWindow || model?.contextLength || model?.maxInputTokens || 32768);
  const budget = getWorkBudget(model, Math.min(16384, Math.floor(context * 0.16)));
  // Include instructions, source labels and overlap; output also contains reasoning.
  const usable = Math.max(1200, budget.inputBudget - 3500);
  const hardMaxChars = Math.min(80000, Math.floor(usable / 1.5));
  const outputBound = Math.max(1600, budget.outputTokens * 4);
  return {
    targetChars: Math.floor(Math.min(hardMaxChars, outputBound) * 0.8),
    hardMaxChars: Math.min(hardMaxChars, outputBound),
    overlapMessages: 2,
  };
}
