import test from 'node:test';
import assert from 'node:assert/strict';

import { setupImageReveal } from '../js/reveal.js';
import { installDom } from './helpers/dom.mjs';

function createObserverSpy() {
  const observed = [];
  const unobserved = [];
  let callback;
  let options;

  class ObserverSpy {
    constructor(handler, observerOptions) {
      callback = handler;
      options = observerOptions;
    }

    observe(element) {
      observed.push(element);
    }

    unobserve(element) {
      unobserved.push(element);
    }

    disconnect() {}
  }

  return {
    Observer: ObserverSpy,
    observed,
    unobserved,
    get options() {
      return options;
    },
    emit(entries) {
      callback(entries);
    }
  };
}

function createMotionQuery(matches = false) {
  const listeners = [];

  return {
    matches,
    addEventListener(type, listener) {
      if (type === 'change') {
        listeners.push(listener);
      }
    },
    emit(nextMatches) {
      listeners.forEach((listener) => listener({ matches: nextMatches }));
    }
  };
}

test('setupImageReveal observa las imágenes y las revela al intersectar', () => {
  const { document, container } = installDom(
    '<img src="a.png" alt="A"><img src="b.png" alt="B">'
  );
  const spy = createObserverSpy();
  const motionQuery = createMotionQuery(false);

  const observer = setupImageReveal({
    container,
    root: container,
    motionQuery,
    documentElement: document.documentElement,
    Observer: spy.Observer
  });

  assert.equal(observer instanceof spy.Observer, true);
  assert.equal(spy.observed.length, 2);
  assert.equal(spy.options.root, container);
  assert.equal(spy.options.threshold, 0.01);
  assert.equal(
    document.documentElement.classList.contains('reveal-ready'),
    true
  );

  spy.emit([
    { isIntersecting: true, target: spy.observed[0] },
    { isIntersecting: false, target: spy.observed[1] }
  ]);

  assert.equal(spy.observed[0].classList.contains('is-revealed'), true);
  assert.equal(spy.observed[1].classList.contains('is-revealed'), false);
  assert.deepEqual(spy.unobserved, [spy.observed[0]]);
});

test('setupImageReveal muestra todas las imágenes con movimiento reducido', () => {
  const { document, container } = installDom(
    '<img src="a.png"><img src="b.png">'
  );
  const spy = createObserverSpy();

  const observer = setupImageReveal({
    container,
    root: container,
    motionQuery: createMotionQuery(true),
    documentElement: document.documentElement,
    Observer: spy.Observer
  });

  assert.equal(observer, null);
  assert.equal(spy.observed.length, 0);
  assert.equal(container.querySelectorAll('img.is-revealed').length, 2);
  assert.equal(
    document.documentElement.classList.contains('reveal-ready'),
    false
  );
});

test('setupImageReveal revela todo si el movimiento reducido se activa después', () => {
  const { document, container } = installDom(
    '<img src="a.png"><img src="b.png">'
  );
  const spy = createObserverSpy();
  const motionQuery = createMotionQuery(false);

  setupImageReveal({
    container,
    root: container,
    motionQuery,
    documentElement: document.documentElement,
    Observer: spy.Observer
  });

  motionQuery.emit(true);

  assert.equal(container.querySelectorAll('img.is-revealed').length, 2);
  assert.equal(
    document.documentElement.classList.contains('reveal-ready'),
    false
  );
});

test('setupImageReveal no hace nada si no hay imágenes', () => {
  const { document, container } = installDom('<p>Sin imágenes</p>');
  const spy = createObserverSpy();

  const observer = setupImageReveal({
    container,
    root: container,
    motionQuery: createMotionQuery(false),
    documentElement: document.documentElement,
    Observer: spy.Observer
  });

  assert.equal(observer, null);
  assert.equal(spy.observed.length, 0);
});
