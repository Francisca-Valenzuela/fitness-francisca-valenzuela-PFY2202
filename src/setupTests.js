import '@testing-library/jest-dom';
import { TextEncoder, TextDecoder } from 'node:util';
import { TransformStream, ReadableStream, WritableStream } from 'node:stream/web';
import { MessagePort } from 'node:worker_threads';

Object.assign(globalThis, {
  TextEncoder,
  TextDecoder,
  TransformStream,
  ReadableStream,
  WritableStream,
  MessagePort,
});

// jsdom no incluye structuredClone. Esta versión basta para los datos mock (JSON simple).
if (typeof globalThis.structuredClone === 'undefined') {
  globalThis.structuredClone = (valor) => JSON.parse(JSON.stringify(valor));
}

const { fetch, Headers, Request, Response, FormData } = require('undici');

Object.assign(globalThis, {
  fetch,
  Headers,
  Request,
  Response,
  FormData,
});

if (typeof globalThis.BroadcastChannel === 'undefined') {
  globalThis.BroadcastChannel = class {
    postMessage() {}
    close() {}
    addEventListener() {}
    removeEventListener() {}
  };
}

const { server } = require('./mocks/server');
const { resetEntrenamientosMock } = require('./mocks/data/entrenamientosData');

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => {
  server.resetHandlers();
  resetEntrenamientosMock();
});
afterAll(() => server.close());