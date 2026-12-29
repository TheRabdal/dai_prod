// Compiles a dart2wasm-generated main module from `source` which can then
// be instantiated via the `instantiate` method.
//
// `source` needs to be a `Response` object (or promise thereof) e.g. created
// via the `fetch()` JS API.
export async function compileStreaming(source) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(
      await _compileStreaming(source, builtins), builtins);
}

// Compiles a dart2wasm-generated wasm module from `bytes` which is then
// instantiable via the `instantiate` method.
export async function compile(bytes) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(await WebAssembly.compile(bytes, builtins), builtins);
}

let _isCompileStreamingSupported;
async function _compileStreaming(source, builtins) {
  _isCompileStreamingSupported ??= WebAssembly.compileStreaming(
    new Response(
      new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,2,23,1,14,119,97,115,109,58,106,115,45,115,116,114,105,110,103,4,99,97,115,116,0,0]),
      {headers: {'Content-Type': 'application/wasm'}},
    ),
    builtins,
  ).then(() => false, (e) => e instanceof WebAssembly.CompileError);
  if (await _isCompileStreamingSupported) {
    return WebAssembly.compileStreaming(source, builtins);
  }
  return WebAssembly.compile(await (await source).arrayBuffer(), builtins);
}

class CompiledApp {
  constructor(module, builtins) {
    this.module = module;
    this.builtins = builtins;
  }

  // The second argument is an options object containing:
  // `loadDeferredModules` is a JS function that takes an array of module names
  //   matching wasm files produced by the dart2wasm compiler. It also takes a
  //   callback that should be invoked for each loaded module with 2 arguments:
  //   (1) the module name, (2) the loaded module in a format supported by
  //   `WebAssembly.compile` or `WebAssembly.compileStreaming`. The callback
  //   returns a Promise that resolves when the module is instantiated.
  //   loadDeferredModules should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  // `loadDeferredId` is a JS function that takes load ID produced by the
  //   compiler when the `use-load-ids` option is passed. Each load ID maps to
  //   one or more wasm files as specified in the emitted JSON file. It also
  //   takes a callback that should be invoked for each loaded module with 2
  //   arguments: (1) the module name, (2) the loaded module in a format
  //   supported by `WebAssembly.compile` or `WebAssembly.compileStreaming`.
  //   The callback returns a Promise that resolves when the module is
  //   instantiated.
  //   loadDeferredId should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  async instantiate(additionalImports, {loadDeferredModules, loadDeferredId} = {}) {
    let dartInstance;

    // Prints to the console
    function printToConsole(value) {
      if (typeof dartPrint == "function") {
        dartPrint(value);
        return;
      }
      if (typeof console == "object" && typeof console.log != "undefined") {
        console.log(value);
        return;
      }
      if (typeof print == "function") {
        print(value);
        return;
      }

      throw "Unable to print message: " + value;
    }

    // A special symbol attached to functions that wrap Dart functions.
    const jsWrappedDartFunctionSymbol = Symbol("JSWrappedDartFunction");

    function finalizeWrapper(dartFunction, wrapped) {
      wrapped.dartFunction = dartFunction;
      wrapped[jsWrappedDartFunctionSymbol] = true;
      return wrapped;
    }

    // Imports
    const dart2wasm = {
            AB: x0 => new Int16Array(x0),
      AC: (o, start, length) => new Uint8ClampedArray(o.buffer, o.byteOffset + start, length),
      AD: x0 => x0.screen,
      AE: (o, p) => p in o,
      AF: x0 => x0.key,
      AG: (x0,x1) => new Intl.v8BreakIterator(x0,x1),
      AH: (x0,x1) => { x0.value = x1 },
      AI: a => a.pop(),
      AJ: (x0,x1) => x0.decode(x1),
      AK: x0 => x0.type,
      AL: (x0,x1,x2) => x0.insertBefore(x1,x2),
      AM: (x0,x1) => { x0.autoplay = x1 },
      AN: x0 => x0.click(),
      AO: x0 => x0.done,
      B: s => printToConsole(s),
      BB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI16ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      BC: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      BD: o => {
        if (o === null || o === undefined) return 0;
        if (typeof(o) === 'string') return 1;
        return 2;
      },
      BE: (x0,x1) => { x0.textContent = x1 },
      BF: x0 => x0.identifier,
      BG: x0 => x0.v8BreakIterator,
      BH: (x0,x1) => { x0.value = x1 },
      BI: x0 => new WeakRef(x0),
      BJ: x0 => x0.image,
      BK: x0 => x0.response,
      BL: x0 => x0.id,
      BM: (x0,x1) => { x0.width = x1 },
      BN: x0 => x0.remove(),
      BO: x0 => x0.read(),
      C: Function.prototype.call.bind(Number.prototype.toString),
      CB: x0 => new Uint16Array(x0),
      CC: (o, start, length) => new Int8Array(o.buffer, o.byteOffset + start, length),
      CD: x0 => x0.tabIndex,
      CE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      CF: x0 => x0.touches,
      CG: () => globalThis.Intl,
      CH: x0 => x0.value,
      CI: x0 => x0.deref(),
      CJ: x0 => x0.close(),
      CK: (x0,x1) => { x0.responseType = x1 },
      CL: x0 => x0.offsetHeight,
      CM: (x0,x1) => { x0.height = x1 },
      CN: x0 => x0.body,
      CO: x0 => x0.body,
      D: Function.prototype.call.bind(BigInt.prototype.toString),
      DB: x0 => new Int32Array(x0),
      DC: (x0,x1) => x0.querySelector(x1),
      DD: (x0,x1) => x0.contains(x1),
      DE: x0 => x0.matches,
      DF: x0 => x0.pressure,
      DG: (x0,x1) => x0.segment(x1),
      DH: x0 => x0.selectionDirection,
      DI: () => globalThis.WeakRef,
      DJ: (x0,x1,x2,x3,x4) => ({type: x0,data: x1,premultiplyAlpha: x2,colorSpaceConversion: x3,preferAnimation: x4}),
      DK: x0 => x0.vendor,
      DL: x0 => x0.offsetWidth,
      DM: (x0,x1) => { x0.border = x1 },
      DN: (x0,x1) => { x0.download = x1 },
      DO: x0 => x0.assetBase,
      E: (exn) => {
        let stackString = exn.toString();
        let frames = stackString.split('\n');
        let drop = 4;
        if (frames[0].startsWith('Error')) {
            drop += 1;
        }
        return frames.slice(drop).join('\n');
      },
      EB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      EC: (x0,x1) => x0.item(x1),
      ED: x0 => x0.activeElement,
      EE: (x0,x1) => x0.matchMedia(x1),
      EF: x0 => x0.tiltY,
      EG: x0 => x0.index,
      EH: x0 => x0.selectionStart,
      EI: () => {
        return typeof process != "undefined" &&
               Object.prototype.toString.call(process) == "[object process]" &&
               process.platform == "win32"
      },
      EJ: x0 => new window.ImageDecoder(x0),
      EK: x0 => x0.navigator,
      EL: x0 => x0.stopPropagation(),
      EM: x0 => x0.style,
      EN: (x0,x1) => { x0.href = x1 },
      EO: x0 => x0.loader,
      F: () => new Error().stack,
      FB: x0 => new Uint32Array(x0),
      FC: x0 => x0.length,
      FD: x0 => x0.parentNode,
      FE: x0 => x0.matches,
      FF: x0 => x0.tiltX,
      FG: x0 => x0.next(),
      FH: x0 => x0.selectionEnd,
      FI: () => {
        // On browsers return `globalThis.location.href`
        if (globalThis.location != null) {
          return globalThis.location.href;
        }
        return null;
      },
      FJ: x0 => x0.name,
      FK: () => globalThis.window,
      FL: x0 => x0.disabled,
      FM: (x0,x1) => { x0.id = x1 },
      FN: x0 => ({name: x0}),
      FO: () => globalThis._flutter,
      G: s => JSON.stringify(s),
      GB: x0 => new Float32Array(x0),
      GC: (x0,x1) => x0.querySelectorAll(x1),
      GD: x0 => x0.tagName,
      GE: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      GF: x0 => x0.pointerType,
      GG: x0 => x0.value,
      GH: x0 => x0.value,
      GI: x0 => x0.pop(),
      GJ: x0 => x0.repetitionCount,
      GK: x0 => new Blob(x0),
      GL: (x0,x1) => { x0.min = x1 },
      GM: (x0,x1) => x0.createElement(x1),
      GN: (x0,x1) => x0.query(x1),
      H: Function.prototype.call.bind(Number.prototype.toString),
      HB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      HC: (x0,x1) => x0.getAttribute(x1),
      HD: x0 => x0.target,
      HE: f => f.dartFunction,
      HF: x0 => x0.pointerId,
      HG: x0 => x0.done,
      HH: x0 => x0.selectionDirection,
      HI: () => new AbortController(),
      HJ: x0 => x0.frameCount,
      HK: x0 => globalThis.fetch(x0),
      HL: (x0,x1) => { x0.max = x1 },
      HM: () => globalThis.document,
      HN: x0 => x0.state,
      I: Function.prototype.call.bind(String.prototype.indexOf),
      IB: x0 => new Float64Array(x0),
      IC: x0 => x0.remove(),
      ID: x0 => x0.clientY,
      IE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      IF: x0 => x0.getCoalescedEvents(),
      IG: (o, m, a) => o[m].apply(o, a),
      IH: x0 => x0.selectionStart,
      II: (x0,x1,x2,x3,x4,x5) => ({method: x0,headers: x1,body: x2,credentials: x3,redirect: x4,signal: x5}),
      IJ: x0 => x0.selectedTrack,
      IK: x0 => x0.arrayBuffer(),
      IL: (x0,x1) => { x0.disabled = x1 },
      IM: (x0,x1) => { x0.loop = x1 },
      IN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      J: (s, p, i) => s.lastIndexOf(p, i),
      JB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF64ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      JC: (x0,x1) => x0.appendChild(x1),
      JD: x0 => x0.clientX,
      JE: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      JF: s => s.trimLeft(),
      JG: x0 => x0.iterator,
      JH: x0 => x0.selectionEnd,
      JI: (x0,x1) => globalThis.fetch(x0,x1),
      JJ: x0 => x0.completed,
      JK: Function.prototype.call.bind(DataView.prototype.getBigUint64),
      JL: (x0,x1) => { x0.scrollLeft = x1 },
      JM: (x0,x1) => { x0.volume = x1 },
      JN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      K: (exn) => {
        if (exn instanceof Error) {
          return exn.stack;
        } else {
          return null;
        }
      },
      KB: x0 => new ArrayBuffer(x0),
      KC: (x0,x1) => x0.append(x1),
      KD: (x0,x1,x2) => x0.addEventListener(x1,x2),
      KE: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      KF: (x0,x1) => x0[x1],
      KG: () => globalThis.Symbol,
      KH: (x0,x1) => { x0.name = x1 },
      KI: (x0,x1) => x0.get(x1),
      KJ: x0 => x0.ready,
      KK: o => o.byteLength,
      KL: (x0,x1) => { x0.spellcheck = x1 },
      KM: (x0,x1) => { x0.muted = x1 },
      KN: (x0,x1,x2) => x0.getCurrentPosition(x1,x2),
      L: o => o === undefined,
      LB: (x0,x1,x2) => new Uint8Array(x0,x1,x2),
      LC: (x0,x1,x2,x3) => x0.setProperty(x1,x2,x3),
      LD: (x0,x1,x2) => x0.setAttribute(x1,x2),
      LE: (o, i) => o[i],
      LF: x0 => x0.index,
      LG: (x0,x1) => new Intl.Segmenter(x0,x1),
      LH: (x0,x1) => { x0.placeholder = x1 },
      LI: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      LJ: x0 => x0.tracks,
      LK: (x0,x1,x2,x3) => x0.putImageData(x1,x2,x3),
      LL: (x0,x1) => { x0.disabled = x1 },
      LM: (x0,x1) => { x0.currentTime = x1 },
      LN: () => globalThis.Notification.requestPermission(),
      M: o => String(o),
      MB: (x0,x1,x2) => new DataView(x0,x1,x2),
      MC: x0 => x0.style,
      MD: (x0,x1) => x0.closest(x1),
      ME: o => o.length,
      MF: s => s.toUpperCase(),
      MG: x0 => x0.Segmenter,
      MH: (x0,x1) => { x0.autocomplete = x1 },
      MI: (x0,x1) => x0.forEach(x1),
      MJ: () => globalThis.window.ImageDecoder,
      MK: x0 => x0.arrayBuffer(),
      ML: (x0,x1) => x0.getItem(x1),
      MM: x0 => x0.currentTime,
      MN: x0 => ({video: x0}),
      N: (c) =>
      queueMicrotask(() => dartInstance.exports.$invokeCallback(c)),
      NB: (o, p) => o[p],
      NC: x0 => x0.debugShowSemanticsNodes,
      ND: (ms, c) =>
      setTimeout(() => dartInstance.exports.$invokeCallback(c),ms),
      NE: o => {
        if (o === undefined) return 1;
        var type = typeof o;
        if (type === 'boolean') return 2;
        if (type === 'number') return 3;
        if (type === 'string') return 4;
        if (o instanceof Array) return 5;
        if (ArrayBuffer.isView(o)) {
          if (o instanceof Int8Array) return 6;
          if (o instanceof Uint8Array) return 7;
          if (o instanceof Uint8ClampedArray) return 8;
          if (o instanceof Int16Array) return 9;
          if (o instanceof Uint16Array) return 10;
          if (o instanceof Int32Array) return 11;
          if (o instanceof Uint32Array) return 12;
          if (o instanceof Float32Array) return 13;
          if (o instanceof Float64Array) return 14;
          if (o instanceof DataView) return 15;
        }
        if (o instanceof ArrayBuffer) return 16;
        // Feature check for `SharedArrayBuffer` before doing a type-check.
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
            return 17;
        }
        if (o instanceof Promise) return 18;
        return 19;
      },
      NF: x0 => x0.flags,
      NG: x0 => x0.buffer,
      NH: (x0,x1) => { x0.type = x1 },
      NI: x0 => x0.name,
      NJ: (o, offsetInBytes, lengthInBytes) => {
        var dst = new ArrayBuffer(lengthInBytes);
        new Uint8Array(dst).set(new Uint8Array(o, offsetInBytes, lengthInBytes));
        return new DataView(dst);
      },
      NK: (x0,x1) => x0.transferFromImageBitmap(x1),
      NL: x0 => x0.localStorage,
      NM: (x0,x1) => { x0.playbackRate = x1 },
      NN: (x0,x1) => x0.getUserMedia(x1),
      O: (x0,x1) => x0.didCreateEngineInitializer(x1),
      OB: (o) => new DataView(o.buffer, o.byteOffset, o.byteLength),
      OC: o => o,
      OD: (handle) => clearTimeout(handle),
      OE: x0 => x0.language,
      OF: (a, s) => a.join(s),
      OG: x0 => x0.wasmMemory,
      OH: (x0,x1) => { x0.name = x1 },
      OI: x0 => x0.statusText,
      OJ: (a, s, e) => a.slice(s, e),
      OK: x0 => x0.rasterEndMilliseconds,
      OL: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      OM: x0 => x0.pause(),
      ON: x0 => x0.getVideoTracks(),
      P: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      PB: Function.prototype.call.bind(Object.getOwnPropertyDescriptor(DataView.prototype, 'byteLength').get),
      PC: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'boolean') return 1;
        return 2;
      },
      PD: x0 => x0.maxTouchPoints,
      PE: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
      PF: (x0,x1) => x0.error(x1),
      PG: () => globalThis.window._flutter_skwasmInstance,
      PH: (x0,x1) => { x0.placeholder = x1 },
      PI: x0 => x0.url,
      PJ: () => new Array(),
      PK: x0 => x0.rasterStartMilliseconds,
      PL: x0 => x0.history,
      PM: x0 => x0.play(),
      PN: x0 => x0.stop(),
      Q: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      QB: o => o.byteOffset,
      QC: (x0,x1) => x0.warn(x1),
      QD: x0 => x0.platform,
      QE: () => globalThis.window.FinalizationRegistry,
      QF: () => globalThis.console,
      QG: () => new TextDecoder(),
      QH: (x0,x1) => { x0.scrollTop = x1 },
      QI: x0 => x0.status,
      QJ: (x0,x1) => new WebSocket(x0,x1),
      QK: x0 => x0.imageBitmaps,
      QL: x0 => x0.href,
      QM: x0 => x0.message,
      QN: x0 => x0.active,
      R: (x0,x1) => ({initializeEngine: x0,autoStart: x1}),
      RB: o => o.buffer,
      RC: x0 => x0.console,
      RD: s => new Date(s * 1000).getTimezoneOffset() * 60,
      RE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      RF: s => s.trimRight(),
      RG: (map, o, v) => map.set(o, v),
      RH: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      RI: x0 => x0.getReader(),
      RJ: x0 => x0.reason,
      RK: (x0,x1) => { x0.height = x1 },
      RL: x0 => x0.location,
      RM: (x0,x1) => x0.removeAttribute(x1),
      RN: x0 => ({audio: x0}),
      S: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      SB: Function.prototype.call.bind(DataView.prototype.getUint8),
      SC: () => globalThis.window,
      SD: Date.now,
      SE: x0 => new window.FinalizationRegistry(x0),
      SF: x0 => x0.blur(),
      SG: (map, o) => map.get(o),
      SH: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      SI: x0 => x0.read(),
      SJ: x0 => x0.code,
      SK: (x0,x1) => { x0.width = x1 },
      SL: (x0,x1) => x0.removeItem(x1),
      SM: x0 => x0.userAgent,
      SN: x0 => x0.getAudioTracks(),
      T: x0 => new Promise(x0),
      TB: (b, o) => new DataView(b, o),
      TC: (o, c) => o instanceof c,
      TD: (x0,x1) => x0.contains(x1),
      TE: (x0,x1) => x0.unregister(x1),
      TF: x0 => x0.button,
      TG: () => new WeakMap(),
      TH: s => {
        if (/[[\]{}()*+?.\\^$|]/.test(s)) {
            s = s.replace(/[[\]{}()*+?.\\^$|]/g, '\\$&');
        }
        return s;
      },
      TI: x0 => x0.value,
      TJ: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      TK: x0 => x0.convertToBlob(),
      TL: (x0,x1,x2) => x0.setItem(x1,x2),
      TM: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      TN: x0 => x0.permissions,
      U: (x0,x1,x2) => x0.call(x1,x2),
      UB: (b, o, l) => new DataView(b, o, l),
      UC: (x0,x1) => x0.exec(x1),
      UD: (decoder, codeUnits) => decoder.decode(codeUnits),
      UE: x0 => x0.preventDefault(),
      UF: (x0,x1) => x0.prepend(x1),
      UG: (a, l) => a.length = l,
      UH: x0 => x0.keyCode,
      UI: x0 => x0.done,
      UJ: (x0,x1,x2,x3) => x0.removeEventListener(x1,x2,x3),
      UK: (x0,x1,x2) => new ImageData(x0,x1,x2),
      UL: x0 => new BroadcastChannel(x0),
      UM: (x0,x1) => x0.key(x1),
      UN: x0 => x0.geolocation,
      V: (constructor, args) => {
        const factoryFunction = constructor.bind.apply(
            constructor, [null, ...args]);
        return new factoryFunction();
      },
      VB: Function.prototype.call.bind(DataView.prototype.getFloat64),
      VC: x0 => x0.length,
      VD: () => new TextDecoder("utf-8", {fatal: true}),
      VE: x0 => x0.parent,
      VF: x0 => x0.parentElement,
      VG: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      VH: (x0,x1) => x0.scrollIntoView(x1),
      VI: x0 => x0.cancel(),
      VJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      VK: (x0,x1) => x0.getContext(x1),
      VL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      VM: x0 => x0.length,
      VN: x0 => x0.mediaDevices,
      W: x0 => new Array(x0),
      WB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float64Array) return 1;
        return 2;
      },
      WC: (x0,x1) => { x0.lastIndex = x1 },
      WD: () => new TextDecoder("utf-8", {fatal: false}),
      WE: x0 => x0.timeStamp,
      WF: x0 => x0.innerHeight,
      WG: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF64ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      WH: x0 => x0.multiViewEnabled,
      WI: x0 => x0.body,
      WJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      WK: (x0,x1) => new OffscreenCanvas(x0,x1),
      WL: x0 => x0.close(),
      WM: () => ({}),
      WN: x0 => x0.baseURI,
      X: o => [o],
      XB: Function.prototype.call.bind(DataView.prototype.setFloat64),
      XC: (s, m) => {
        try {
          return new RegExp(s, m);
        } catch (e) {
          return String(e);
        }
      },
      XD: (a, i, v) => a[i] = v,
      XE: (x0,x1) => x0.hasAttribute(x1),
      XF: x0 => x0.innerWidth,
      XG: x0 => x0.debugSkipFontRetryDelay,
      XH: (x0,x1) => x0.replaceWith(x1),
      XI: x0 => x0.headers,
      XJ: (o, t) => typeof o === t,
      XK: x0 => x0.allocationSize(),
      XL: (x0,x1) => x0.postMessage(x1),
      XM: x0 => globalThis.pdfjsLib.getDocument(x0),
      XN: (x0,x1) => x0.querySelector(x1),
      Y: (o0, o1) => [o0, o1],
      YB: (t, s) => t.set(s),
      YC: o => o instanceof RegExp,
      YD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI8ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      YE: x0 => x0.type,
      YF: x0 => x0.height,
      YG: x0 => x0.status,
      YH: (x0,x1) => { x0.className = x1 },
      YI: x0 => x0.signal,
      YJ: x0 => x0.data,
      YK: (x0,x1) => x0.copyTo(x1),
      YL: (x0,x1) => { x0.onmessage = x1 },
      YM: (x0,x1) => x0.getContext(x1),
      YN: (x0,x1) => x0.appendChild(x1),
      Z: (o0, o1, o2) => [o0, o1, o2],
      ZB: Function.prototype.call.bind(DataView.prototype.setFloat32),
      ZC: (string, times) => string.repeat(times),
      ZD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI16ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      ZE: (x0,x1) => x0.getModifierState(x1),
      ZF: x0 => x0.width,
      ZG: (x0,x1,x2) => x0.set(x1,x2),
      ZH: (x0,x1) => { x0.tabIndex = x1 },
      ZI: x0 => x0.abort(),
      ZJ: (x0,x1,x2) => x0.close(x1,x2),
      ZK: (x0,x1) => { x0.height = x1 },
      ZL: x0 => x0.canvasKitMaximumSurfaces,
      ZM: (x0,x1) => x0.getPage(x1),
      ZN: (x0,x1,x2) => x0.addEventListener(x1,x2),
      a: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      aB: Function.prototype.call.bind(DataView.prototype.getFloat32),
      aC: x0 => x0.dotAll,
      aD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      aE: x0 => x0.buttons,
      aF: x0 => x0.clientHeight,
      aG: x0 => x0.arrayBuffer(),
      aH: (x0,x1) => { x0.action = x1 },
      aI: x0 => x0.naturalHeight,
      aJ: (x0,x1) => x0.close(x1),
      aK: (x0,x1) => { x0.width = x1 },
      aL: x0 => x0.nextSibling,
      aM: (x0,x1) => x0.getViewport(x1),
      aN: (x0,x1) => x0.removeChild(x1),
      b: (x0,x1,x2) => { x0[x1] = x2 },
      bB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float32Array) return 1;
        return 2;
      },
      bC: x0 => x0.unicode,
      bD: (s) => +s,
      bE: x0 => x0.ctrlKey,
      bF: x0 => x0.clientWidth,
      bG: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof ArrayBuffer) return 1;
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
          return 2;
        }
        return 3;
      },
      bH: (x0,x1) => { x0.method = x1 },
      bI: x0 => x0.naturalWidth,
      bJ: x0 => x0.close(),
      bK: (x0,x1) => x0.toDataURL(x1),
      bL: (x0,x1) => x0.debug(x1),
      bM: (x0,x1) => x0.render(x1),
      bN: x0 => x0.firstChild,
      c: o => o,
      cB: Function.prototype.call.bind(DataView.prototype.getUint32),
      cC: x0 => x0.ignoreCase,
      cD: s => {
        if (!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(s)) {
          return NaN;
        }
        return parseFloat(s);
      },
      cE: x0 => x0.getBoundingClientRect(),
      cF: x0 => x0.isConnected,
      cG: (x0,x1) => x0.fetch(x1),
      cH: (x0,x1) => { x0.noValidate = x1 },
      cI: (x0,x1) => x0.createElement(x1),
      cJ: (x0,x1) => x0.send(x1),
      cK: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      cL: x0 => x0.hostElement,
      cM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      cN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      d: (o, p) => o[p],
      dB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint32Array) return 1;
        return 2;
      },
      dC: x0 => x0.multiline,
      dD: s => s.trim(),
      dE: x0 => x0.y,
      dF: x0 => x0.head,
      dG: x0 => x0.fontFallbackBaseUrl,
      dH: x0 => x0.click(),
      dI: (x0,x1) => { x0.pointerEvents = x1 },
      dJ: x0 => x0.readyState,
      dK: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9) => x0.drawImage(x1,x2,x3,x4,x5,x6,x7,x8,x9),
      dL: x0 => x0.location,
      dM: (x0,x1) => x0.toBlob(x1),
      dN: x0 => x0.parentNode,
      e: () => globalThis,
      eB: Function.prototype.call.bind(DataView.prototype.getInt32),
      eC: (string, token) => string.split(token),
      eD: x0 => x0.classList,
      eE: x0 => x0.x,
      eF: (x0,x1) => { x0.content = x1 },
      eG: (x0,x1,x2,x3) => x0.pushState(x1,x2,x3),
      eH: (x0,x1) => x0.getElementsByClassName(x1),
      eI: (x0,x1) => { x0.height = x1 },
      eJ: (x0,x1) => { x0.binaryType = x1 },
      eK: (x0,x1) => x0.getContext(x1),
      eL: (x0,x1) => x0.getModifierState(x1),
      eM: x0 => x0.cleanup(),
      eN: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      f: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      fB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int32Array) return 1;
        return 2;
      },
      fC: o => o instanceof Array,
      fD: x0 => x0.relatedTarget,
      fE: x0 => x0.top,
      fF: (x0,x1) => { x0.name = x1 },
      fG: x0 => x0.history,
      fH: (x0,x1) => x0.dispatchEvent(x1),
      fI: (x0,x1) => { x0.width = x1 },
      fJ: (a, l) => a.length = l,
      fK: x0 => x0.format,
      fL: x0 => x0.metaKey,
      fM: x0 => x0.destroy(),
      fN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      g: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      gB: o => o instanceof Uint16Array,
      gC: (a, i) => a[i],
      gD: x0 => x0.hasFocus(),
      gE: x0 => x0.left,
      gF: (x0,x1) => x0.removeChild(x1),
      gG: x0 => x0.search,
      gH: (x0,x1) => x0.createEvent(x1),
      gI: x0 => x0.style,
      gJ: x0 => x0.decode(),
      gK: (x0,x1,x2,x3,x4) => x0.getImageData(x1,x2,x3,x4),
      gL: x0 => x0.altKey,
      gM: x0 => x0.height,
      gN: x0 => x0.length,
      h: (x0,x1) => ({addView: x0,removeView: x1}),
      hB: Function.prototype.call.bind(DataView.prototype.getUint16),
      hC: a => a.length,
      hD: x0 => x0.shiftKey,
      hE: x0 => x0.scrollTop,
      hF: x0 => x0.firstChild,
      hG: x0 => x0.location,
      hH: (x0,x1,x2,x3) => x0.initEvent(x1,x2,x3),
      hI: (x0,x1) => { x0.src = x1 },
      hJ: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      hK: x0 => x0.data,
      hL: x0 => x0.ctrlKey,
      hM: x0 => x0.width,
      hN: (x0,x1) => x0.item(x1),
      i: (l, r) => l === r,
      iB: o => o instanceof Int16Array,
      iC: (x0,x1) => x0.test(x1),
      iD: x0 => x0.body,
      iE: x0 => x0.offsetTop,
      iF: x0 => x0.viewConstraints,
      iG: x0 => x0.pathname,
      iH: x0 => x0.readText(),
      iI: () => globalThis.document,
      iJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      iK: (x0,x1) => x0.append(x1),
      iL: x0 => x0.isComposing,
      iM: x0 => x0.promise,
      iN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      j: x0 => x0.random(),
      jB: Function.prototype.call.bind(DataView.prototype.getInt16),
      jC: x0 => x0.userAgent,
      jD: x0 => x0.visibilityState,
      jE: x0 => x0.scrollLeft,
      jF: x0 => x0.hostElement,
      jG: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      jH: x0 => x0.clipboard,
      jI: x0 => x0.src,
      jJ: (x0,x1,x2) => x0.addEventListener(x1,x2),
      jK: (x0,x1,x2) => x0.insertRule(x1,x2),
      jL: x0 => x0.code,
      jM: (x0,x1) => { x0.viewport = x1 },
      jN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      k: o => o,
      kB: o => o instanceof Uint8ClampedArray,
      kC: x0 => x0.navigator,
      kD: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      kE: x0 => x0.offsetLeft,
      kF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      kG: o => {
        const proto = Object.getPrototypeOf(o);
        return proto === Object.prototype || proto === null;
      },
      kH: (x0,x1) => x0.writeText(x1),
      kI: x0 => x0.close(),
      kJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      kK: (x0,x1) => x0.add(x1),
      kL: x0 => x0.repeat,
      kM: (x0,x1) => { x0.canvasContext = x1 },
      kN: x0 => x0.name,
      l: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'number') return 1;
        return 2;
      },
      lB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint8Array) return 1;
        return 2;
      },
      lC: Function.prototype.call.bind(String.prototype.toLowerCase),
      lD: x0 => x0.disconnect(),
      lE: x0 => x0.offsetParent,
      lF: x0 => ({runApp: x0}),
      lG: o => Object.keys(o),
      lH: x0 => x0.unlock(),
      lI: (o, p, v) => o[p] = v,
      lJ: x0 => x0.send(),
      lK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      lL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      lM: (x0,x1) => { x0.width = x1 },
      lN: x0 => x0.size,
      m: () => globalThis.Math,
      mB: Function.prototype.call.bind(DataView.prototype.setInt32),
      mC: Object.is,
      mD: x0 => new Intl.Locale(x0),
      mE: x0 => x0.offsetY,
      mF: () => typeof dartUseDateNowForTicks !== "undefined",
      mG: x0 => x0.state,
      mH: (x0,x1) => x0.lock(x1),
      mI: x0 => x0.height,
      mJ: x0 => x0.status,
      mK: x0 => x0.preventDefault(),
      mL: x0 => x0.load(),
      mM: x0 => x0.width,
      mN: x0 => x0.files,
      n: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      nB: Function.prototype.call.bind(DataView.prototype.setUint32),
      nC: x0 => x0.vendor,
      nD: x0 => x0.region,
      nE: x0 => x0.offsetX,
      nF: () => Date.now(),
      nG: x0 => x0.hash,
      nH: x0 => x0.orientation,
      nI: x0 => x0.width,
      nJ: x0 => x0.response,
      nK: x0 => x0.createRange(),
      nL: (x0,x1) => { x0.src = x1 },
      nM: (x0,x1) => { x0.height = x1 },
      nN: x0 => x0.target,
      o: b => !!b,
      oB: Function.prototype.call.bind(DataView.prototype.setInt16),
      oC: (x0,x1) => x0.createTextNode(x1),
      oD: x0 => x0.script,
      oE: (o, p, r) => o.replace(p, () => r),
      oF: () => 1000 * performance.now(),
      oG: x0 => x0.state,
      oH: (x0,x1) => x0.querySelector(x1),
      oI: (x0,x1,x2,x3,x4,x5) => x0.createImageBitmap(x1,x2,x3,x4,x5),
      oJ: (x0,x1,x2) => x0.setRequestHeader(x1,x2),
      oK: (x0,x1) => x0.selectNode(x1),
      oL: x0 => x0.message,
      oM: x0 => x0.height,
      oN: (x0,x1) => { x0.display = x1 },
      p: () => globalThis.document,
      pB: Function.prototype.call.bind(DataView.prototype.setUint16),
      pC: (x0,x1) => { x0.id = x1 },
      pD: x0 => x0.language,
      pE: (o, p, r) => o.replaceAll(p, () => r),
      pF: (x0,x1) => x0.requestAnimationFrame(x1),
      pG: (x0,x1) => x0.go(x1),
      pH: (x0,x1) => { x0.title = x1 },
      pI: (x0,x1,x2) => x0.createImageBitmap(x1,x2),
      pJ: (x0,x1) => { x0.responseType = x1 },
      pK: x0 => x0.getSelection(),
      pL: x0 => x0.code,
      pM: (x0,x1) => { x0.scale = x1 },
      pN: (x0,x1) => { x0.accept = x1 },
      q: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      qB: Function.prototype.call.bind(DataView.prototype.setUint8),
      qC: (x0,x1) => { x0.nonce = x1 },
      qD: x0 => x0.languages,
      qE: x0 => x0.deltaMode,
      qF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      qG: (x0,x1) => x0.querySelectorAll(x1),
      qH: (x0,x1) => x0.vibrate(x1),
      qI: (x0,x1) => x0.createImageBitmap(x1),
      qJ: () => new XMLHttpRequest(),
      qK: x0 => x0.removeAllRanges(),
      qL: x0 => x0.error,
      qM: x0 => x0.document,
      qN: (x0,x1) => { x0.multiple = x1 },
      r: (x0,x1) => x0.focus(x1),
      rB: Function.prototype.call.bind(DataView.prototype.setInt8),
      rC: x0 => x0.nonce,
      rD: (x0,x1) => x0.observe(x1),
      rE: x0 => x0.deltaY,
      rF: x0 => x0.now(),
      rG: (d, digits) => d.toFixed(digits),
      rH: x0 => x0.content,
      rI: x0 => new Blob(x0),
      rJ: (x0,x1) => x0.getRandomValues(x1),
      rK: (x0,x1) => x0.addRange(x1),
      rL: (x0,x1) => x0.start(x1),
      rM: x0 => x0.numPages,
      rN: (x0,x1) => { x0.draggable = x1 },
      s: () => ({}),
      sB: Function.prototype.call.bind(DataView.prototype.getInt8),
      sC: () => globalThis.window.flutterConfiguration,
      sD: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      sE: x0 => x0.deltaX,
      sF: x0 => x0.performance,
      sG: x0 => x0.maxHeight,
      sH: x0 => x0.document,
      sI: x0 => x0.close(),
      sJ: () => globalThis.crypto,
      sK: () => globalThis.window,
      sL: (x0,x1) => x0.end(x1),
      sM: x0 => x0.promise,
      sN: (x0,x1) => { x0.type = x1 },
      t: (o, p, v) => o[p] = v,
      tB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int8Array) return 1;
        return 2;
      },
      tC: (x0,x1) => x0.attachShadow(x1),
      tD: x0 => new ResizeObserver(x0),
      tE: x0 => x0.wheelDeltaY,
      tF: x0 => new Uint8Array(x0),
      tG: x0 => x0.maxWidth,
      tH: (handle) => clearInterval(handle),
      tI: x0 => x0.naturalHeight,
      tJ: l => new DataView(new ArrayBuffer(l)),
      tK: (x0,x1) => { x0.innerText = x1 },
      tL: x0 => x0.length,
      tM: (x0,x1) => { x0.cMapPacked = x1 },
      tN: x0 => x0.extraAssets,
      u: () => [],
      uB: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      uC: (x0,x1) => x0.createElement(x1),
      uD: (x0,x1) => x0.getPropertyValue(x1),
      uE: x0 => x0.wheelDeltaX,
      uF: (x0,x1,x2) => x0.slice(x1,x2),
      uG: x0 => x0.minHeight,
      uH: (ms, c) =>
      setInterval(() => dartInstance.exports.$invokeCallback(c), ms),
      uI: x0 => x0.naturalWidth,
      uJ: () => new FileReader(),
      uK: x0 => x0.offsetY,
      uL: x0 => x0.buffered,
      uM: (x0,x1) => { x0.cMapUrl = x1 },
      uN: x0 => x0.fontManifest,
      v: (a, i) => a.push(i),
      vB: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      vC: x0 => x0.scale,
      vD: x0 => globalThis.parseFloat(x0),
      vE: x0 => x0.bottom,
      vF: (x0,x1) => x0.decode(x1),
      vG: x0 => x0.minWidth,
      vH: () => Date.now(),
      vI: (x0,x1) => { x0.src = x1 },
      vJ: (x0,x1) => x0.readAsArrayBuffer(x1),
      vK: x0 => x0.offsetX,
      vL: x0 => x0.videoWidth,
      vM: (x0,x1) => { x0.data = x1 },
      vN: x0 => x0.assetManifest,
      w: x0 => new Int8Array(x0),
      wB: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      wC: x0 => x0.visualViewport,
      wD: (x0,x1) => x0.getComputedStyle(x1),
      wE: x0 => x0.right,
      wF: (x0,x1) => x0.adoptText(x1),
      wG: (x0,x1) => x0.removeProperty(x1),
      wH: Function.prototype.call.bind(DataView.prototype.getBigInt64),
      wI: x0 => x0.displayHeight,
      wJ: x0 => x0.result,
      wK: x0 => x0.button,
      wL: x0 => x0.videoHeight,
      wM: x0 => ({type: x0}),
      wN: x0 => x0.buildConfig,
      x: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI8ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      xB: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      xC: x0 => x0.devicePixelRatio,
      xD: x0 => x0.documentElement,
      xE: x0 => x0.clientY,
      xF: x0 => x0.first(),
      xG: (x0,x1) => x0.add(x1),
      xH: Function.prototype.call.bind(DataView.prototype.setBigInt64),
      xI: x0 => x0.displayWidth,
      xJ: () => new XMLHttpRequest(),
      xK: x0 => x0.classList,
      xL: x0 => x0.duration,
      xM: (x0,x1) => new Blob(x0,x1),
      xN: x0 => x0.length,
      y: x0 => new Uint8Array(x0),
      yB: (o, start, length) => new Uint16Array(o.buffer, o.byteOffset + start, length),
      yC: x0 => x0.height,
      yD: x0 => x0.computedStyleMap(),
      yE: x0 => x0.clientX,
      yF: x0 => x0.next(),
      yG: x0 => x0.data,
      yH: (o, start, length) => new BigInt64Array(o.buffer, o.byteOffset + start, length),
      yI: x0 => x0.duration,
      yJ: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      yK: x0 => x0.sheet,
      yL: (x0,x1) => { x0.playsInline = x1 },
      yM: x0 => globalThis.URL.createObjectURL(x0),
      yN: x0 => x0.getReader(),
      z: x0 => new Uint8ClampedArray(x0),
      zB: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      zC: x0 => x0.width,
      zD: (x0,x1) => x0.get(x1),
      zE: x0 => x0.changedTouches,
      zF: x0 => x0.current(),
      zG: (x0,x1) => x0.removeAttribute(x1),
      zH: (a, i) => a.splice(i, 1),
      zI: (x0,x1) => ({frameIndex: x0,completeFramesOnly: x1}),
      zJ: x0 => x0.send(),
      zK: x0 => x0.head,
      zL: (x0,x1) => { x0.controls = x1 },
      zM: (x0,x1) => x0.append(x1),
      zN: x0 => x0.value,

    };

    const baseImports = {
      _: dart2wasm,
      Math: Math,
      Date: Date,
      Object: Object,
      Array: Array,
      Reflect: Reflect,
      WebAssembly: {
        JSTag: WebAssembly.JSTag,
      },
      "": new Proxy({}, { get(_, prop) { return prop; } }),

    };

    

    dartInstance = await WebAssembly.instantiate(this.module, {
      ...baseImports,
      ...additionalImports,
      
    });

    return new InstantiatedApp(this, dartInstance);
  }
}

class InstantiatedApp {
  constructor(compiledApp, instantiatedModule) {
    this.compiledApp = compiledApp;
    this.instantiatedModule = instantiatedModule;
  }

  // Call the main function with the given arguments.
  invokeMain(...args) {
    this.instantiatedModule.exports.$invokeMain(args);
  }
}
