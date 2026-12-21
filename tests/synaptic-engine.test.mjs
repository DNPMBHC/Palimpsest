import test from 'node:test';
import assert from 'node:assert/strict';
import { createSynapticEngine } from '../plugin/client/synaptic-engine.mjs';

test('beam arrival callback fires once at the receiver, not at launch', () => {
  const restore = new Map();
  const setGlobal = (key, value) => {
    restore.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
    Object.defineProperty(globalThis, key, { configurable: true, writable: true, value });
  };

  let now = 1000;
  let nextFrameId = 1;
  const frames = new Map();
  const context = {
    clearRect() {}, save() {}, scale() {}, beginPath() {}, moveTo() {}, lineTo() {},
    stroke() {}, restore() {},
  };
  setGlobal('performance', { now: () => now });
  setGlobal('requestAnimationFrame', (callback) => {
    const id = nextFrameId++;
    frames.set(id, callback);
    return id;
  });
  setGlobal('cancelAnimationFrame', (id) => frames.delete(id));
  setGlobal('window', { devicePixelRatio: 1 });
  setGlobal('document', { body: { hasAttribute: () => true }, documentElement: { getAttribute: () => null } });

  try {
    const canvas = {
      width: 100,
      height: 100,
      getContext(type) { return type === '2d' ? context : null; },
    };
    const engine = createSynapticEngine(canvas);
    let arrivals = 0;
    engine.spawnCascade({
      srcId: 'source',
      dstId: 'receiver',
      resolveNode: (id) => ({ x: id === 'source' ? 0 : 80, y: 40, k: 1, r: 6 }),
      maxHops: 0,
      onArrive: (nodeId) => {
        assert.equal(nodeId, 'receiver');
        arrivals += 1;
      },
    });

    assert.equal(arrivals, 0);
    now += 500;
    const firstFrame = [...frames.entries()][0];
    frames.delete(firstFrame[0]);
    firstFrame[1](now);
    assert.equal(arrivals, 1);

    now += 500;
    const nextFrame = [...frames.entries()][0];
    frames.delete(nextFrame[0]);
    nextFrame[1](now);
    assert.equal(arrivals, 1);
    engine.dispose();
  } finally {
    for (const [key, descriptor] of restore) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
});
