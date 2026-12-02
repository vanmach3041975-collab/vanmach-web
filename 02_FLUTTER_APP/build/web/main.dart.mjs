// Compiles a dart2wasm-generated main module from `source` which can then
// be instantiated via the `instantiate` method.
//
// `source` needs to be a `Response` object (or promise thereof) e.g. created
// via the `fetch()` JS API.
export async function compileStreaming(source) {
  const builtins = {builtins: ['js-string']};
  return new CompiledApp(
      await WebAssembly.compileStreaming(source, builtins), builtins);
}

// Compiles a dart2wasm-generated wasm module from `bytes` which is then
// instantiable via the `instantiate` method.
export async function compile(bytes) {
  const builtins = {builtins: ['js-string']};
  return new CompiledApp(await WebAssembly.compile(bytes, builtins), builtins);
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
            AB: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      AC: Function.prototype.call.bind(DataView.prototype.setUint16),
      AD: x0 => x0.width,
      AE: x0 => new ResizeObserver(x0),
      AF: x0 => x0.key,
      AG: x0 => x0.value,
      AH: x0 => x0.selectionDirection,
      AI: x0 => x0.next(),
      AJ: (x0,x1) => x0.revokeObjectURL(x1),
      AK: x0 => x0.body,
      AL: x0 => x0.firstElementChild,
      AM: (x0,x1) => x0.createScriptURL(x1),
      AN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      AO: x0 => x0.code,
      AP: x0 => x0.message,
      AQ: (x0,x1) => new OffscreenCanvas(x0,x1),
      B: s => printToConsole(s),
      BB: b => !!b,
      BC: Function.prototype.call.bind(DataView.prototype.setUint8),
      BD: x0 => x0.screen,
      BE: (x0,x1) => x0.getPropertyValue(x1),
      BF: x0 => x0.identifier,
      BG: x0 => x0.done,
      BH: x0 => x0.selectionStart,
      BI: x0 => x0.current(),
      BJ: (x0,x1) => { x0.src = x1 },
      BK: (x0,x1) => { x0.display = x1 },
      BL: (x0,x1) => x0.getElementById(x1),
      BM: (x0,x1) => { x0.nonce = x1 },
      BN: (x0,x1) => ({createScript: x0,createScriptURL: x1}),
      BO: (x0,x1,x2) => globalThis.firebase_auth.signInWithEmailLink(x0,x1,x2),
      BP: x0 => x0.label,
      BQ: x0 => x0.assetBase,
      C: Function.prototype.call.bind(Number.prototype.toString),
      CB: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      CC: Function.prototype.call.bind(DataView.prototype.setInt8),
      CD: o => {
        if (o === null || o === undefined) return 0;
        if (typeof(o) === 'string') return 1;
        return 2;
      },
      CE: x0 => globalThis.parseFloat(x0),
      CF: x0 => x0.touches,
      CG: x0 => x0.cancel(),
      CH: x0 => x0.selectionEnd,
      CI: (x0,x1) => new Intl.v8BreakIterator(x0,x1),
      CJ: (x0,x1,x2,x3,x4) => globalThis.createImageBitmap(x0,x1,x2,x3,x4),
      CK: x0 => x0.style,
      CL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      CM: (x0,x1) => x0.querySelectorAll(x1),
      CN: (x0,x1) => x0.createScriptURL(x1),
      CO: (x0,x1,x2) => globalThis.firebase_auth.sendSignInLinkToEmail(x0,x1,x2),
      CP: x0 => x0.getSupportedConstraints(),
      CQ: x0 => x0.loader,
      D: Function.prototype.call.bind(BigInt.prototype.toString),
      DB: (x0,x1) => x0.focus(x1),
      DC: Function.prototype.call.bind(DataView.prototype.getInt8),
      DD: x0 => x0.tabIndex,
      DE: (x0,x1) => x0.getComputedStyle(x1),
      DF: x0 => x0.pressure,
      DG: x0 => x0.body,
      DH: x0 => x0.keyCode,
      DI: x0 => x0.v8BreakIterator,
      DJ: x0 => x0.naturalHeight,
      DK: (x0,x1) => { x0.download = x1 },
      DL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      DM: (x0,x1) => x0.item(x1),
      DN: (x0,x1,x2) => x0.createScript(x1,x2),
      DO: (x0,x1) => ({url: x0,handleCodeInApp: x1}),
      DP: x0 => x0.getSettings(),
      DQ: () => globalThis._flutter,
      E: (exn) => {
        let stackString = exn.toString();
        let frames = stackString.split('\n');
        let drop = 4;
        if (frames[0].startsWith('Error')) {
            drop += 1;
        }
        return frames.slice(drop).join('\n');
      },
      EB: () => ({}),
      EC: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int8Array) return 1;
        return 2;
      },
      ED: (x0,x1) => x0.contains(x1),
      EE: x0 => x0.documentElement,
      EF: x0 => x0.tiltY,
      EG: x0 => x0.headers,
      EH: (x0,x1) => x0.scrollIntoView(x1),
      EI: () => globalThis.Intl,
      EJ: x0 => x0.naturalWidth,
      EK: (x0,x1) => { x0.href = x1 },
      EL: (x0,x1) => x0.appendChild(x1),
      EM: x0 => x0.nonce,
      EN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      EO: (x0,x1,x2) => ({packageName: x0,minimumVersion: x1,installApp: x2}),
      EP: x0 => x0.getCapabilities(),
      F: () => new Error().stack,
      FB: (o, p, v) => o[p] = v,
      FC: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      FD: x0 => x0.activeElement,
      FE: x0 => x0.computedStyleMap(),
      FF: x0 => x0.tiltX,
      FG: x0 => x0.signal,
      FH: x0 => x0.multiViewEnabled,
      FI: (x0,x1) => x0.segment(x1),
      FJ: x0 => x0.decode(),
      FK: () => globalThis.document,
      FL: x0 => x0.head,
      FM: x0 => x0.length,
      FN: (o, p) => delete o[p],
      FO: x0 => ({bundleId: x0}),
      FP: x0 => x0.facingMode,
      G: s => JSON.stringify(s),
      GB: () => [],
      GC: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      GD: x0 => x0.parentNode,
      GE: (x0,x1) => x0.get(x1),
      GF: x0 => x0.pointerType,
      GG: () => {
        return typeof process != "undefined" &&
               Object.prototype.toString.call(process) == "[object process]" &&
               process.platform == "win32"
      },
      GH: (x0,x1) => x0.replaceWith(x1),
      GI: x0 => x0.index,
      GJ: (x0,x1) => { x0.decoding = x1 },
      GK: () => new FileReader(),
      GL: (x0,x1) => { x0.defer = x1 },
      GM: x0 => x0.document,
      GN: (x0,x1) => { x0.text = x1 },
      GO: (x0,x1) => { x0.iOS = x1 },
      GP: x0 => x0.facingMode,
      H: Function.prototype.call.bind(Number.prototype.toString),
      HB: (a, i) => a.push(i),
      HC: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      HD: x0 => x0.tagName,
      HE: (o, p) => p in o,
      HF: x0 => x0.pointerId,
      HG: () => {
        // On browsers return `globalThis.location.href`
        if (globalThis.location != null) {
          return globalThis.location.href;
        }
        return null;
      },
      HH: (x0,x1) => { x0.type = x1 },
      HI: x0 => x0.next(),
      HJ: (x0,x1) => { x0.crossOrigin = x1 },
      HK: (x0,x1) => x0.readAsArrayBuffer(x1),
      HL: (x0,x1) => { x0.async = x1 },
      HM: (x0,x1) => { x0.src = x1 },
      HN: (x0,x1) => { x0.text = x1 },
      HO: (x0,x1) => { x0.android = x1 },
      HP: x0 => x0.deviceId,
      I: Function.prototype.call.bind(String.prototype.indexOf),
      IB: x0 => new Int8Array(x0),
      IC: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      ID: x0 => x0.target,
      IE: (x0,x1) => { x0.textContent = x1 },
      IF: x0 => x0.getCoalescedEvents(),
      IG: (map, o, v) => map.set(o, v),
      IH: (x0,x1) => { x0.className = x1 },
      II: x0 => x0.value,
      IJ: (x0,x1) => x0.createObjectURL(x1),
      IK: x0 => x0.result,
      IL: (x0,x1) => { x0.src = x1 },
      IM: x0 => x0.trustedTypes,
      IN: x0 => x0.trustedTypes,
      IO: (x0,x1) => globalThis.firebase_auth.signInWithCredential(x0,x1),
      IP: x0 => x0.kind,
      J: (s, p, i) => s.lastIndexOf(p, i),
      JB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI8ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      JC: (o, start, length) => new Uint16Array(o.buffer, o.byteOffset + start, length),
      JD: x0 => x0.clientY,
      JE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      JF: (x0,x1) => x0.getModifierState(x1),
      JG: () => new WeakMap(),
      JH: (x0,x1) => { x0.tabIndex = x1 },
      JI: x0 => x0.done,
      JJ: x0 => x0.URL,
      JK: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      JL: (x0,x1) => { x0.id = x1 },
      JM: () => globalThis.console,
      JN: (x0,x1) => { x0.crossOrigin = x1 },
      JO: (x0,x1,x2) => ({accessToken: x0,idToken: x1,rawNonce: x2}),
      JP: (x0,x1) => x0.getUserMedia(x1),
      K: o => o,
      KB: x0 => new Uint8Array(x0),
      KC: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      KD: x0 => x0.clientX,
      KE: x0 => x0.matches,
      KF: s => s.trimLeft(),
      KG: Function.prototype.call.bind(DataView.prototype.getBigInt64),
      KH: (x0,x1) => { x0.name = x1 },
      KI: x0 => x0.iterator,
      KJ: x0 => new Blob(x0),
      KK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      KL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      KM: x0 => x0.trustedTypes,
      KN: (x0,x1) => { x0.type = x1 },
      KO: (x0,x1) => x0.credential(x1),
      KP: (x0,x1) => ({video: x0,audio: x1}),
      L: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'number') return 1;
        return 2;
      },
      LB: x0 => new Uint8ClampedArray(x0),
      LC: (o, start, length) => new Uint8ClampedArray(o.buffer, o.byteOffset + start, length),
      LD: (x0,x1,x2) => x0.setAttribute(x1,x2),
      LE: (x0,x1) => x0.matchMedia(x1),
      LF: s => s.toUpperCase(),
      LG: Function.prototype.call.bind(DataView.prototype.setBigInt64),
      LH: (x0,x1) => { x0.placeholder = x1 },
      LI: () => globalThis.Symbol,
      LJ: x0 => x0.close(),
      LK: (x0,x1,x2,x3) => x0.removeEventListener(x1,x2,x3),
      LL: (o, t) => typeof o === t,
      LM: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      LN: (x0,x1) => x0.getIdToken(x1),
      LO: x0 => new firebase_auth.OAuthProvider(x0),
      LP: x0 => x0.mediaDevices,
      M: x0 => x0.index,
      MB: x0 => new Int16Array(x0),
      MC: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      MD: x0 => x0.getBoundingClientRect(),
      ME: x0 => x0.matches,
      MF: x0 => x0.pop(),
      MG: (o, start, length) => new BigInt64Array(o.buffer, o.byteOffset + start, length),
      MH: (x0,x1) => { x0.autocomplete = x1 },
      MI: (x0,x1) => new Intl.Segmenter(x0,x1),
      MJ: (x0,x1) => ({frameIndex: x0,completeFramesOnly: x1}),
      MK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      ML: (o, p, v) => o[p] = v,
      MM: x0 => { globalThis.onGoogleLibraryLoad = x0 },
      MN: x0 => x0.providerId,
      MO: (x0,x1) => globalThis.firebase_auth.GoogleAuthProvider.credential(x0,x1),
      MP: x0 => x0.height,
      N: o => String(o),
      NB: x0 => new Uint16Array(x0),
      NC: (o, start, length) => new Int8Array(o.buffer, o.byteOffset + start, length),
      ND: (ms, c) =>
      setTimeout(() => dartInstance.exports.$invokeCallback(c),ms),
      NE: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      NF: x0 => x0.flags,
      NG: (x0,x1,x2) => x0.setItem(x1,x2),
      NH: (x0,x1) => { x0.name = x1 },
      NI: x0 => x0.Segmenter,
      NJ: (x0,x1) => x0.decode(x1),
      NK: () => new XMLHttpRequest(),
      NL: (x0,x1) => x0.matchMedia(x1),
      NM: x0 => x0.data,
      NN: x0 => x0.providerData,
      NO: (x0,x1) => globalThis.firebase_auth.signInWithPopup(x0,x1),
      NP: x0 => x0.width,
      O: o => o === undefined,
      OB: x0 => new Int32Array(x0),
      OC: (x0,x1) => x0.querySelector(x1),
      OD: s => new Date(s * 1000).getTimezoneOffset() * 60,
      OE: f => f.dartFunction,
      OF: (a, s) => a.join(s),
      OG: (map, o) => map.get(o),
      OH: (x0,x1) => { x0.placeholder = x1 },
      OI: x0 => x0.buffer,
      OJ: x0 => x0.displayHeight,
      OK: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      OL: x0 => x0.deviceMemory,
      OM: x0 => x0.origin,
      ON: x0 => x0.tenantId,
      OO: (x0,x1) => x0.setCustomParameters(x1),
      OP: x0 => x0.srcObject,
      P: (x0,x1) => x0.exec(x1),
      PB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      PC: (x0,x1) => x0.item(x1),
      PD: Date.now,
      PE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      PF: (x0,x1) => x0.error(x1),
      PG: (x0,x1,x2,x3) => x0.pushState(x1,x2,x3),
      PH: (x0,x1) => { x0.action = x1 },
      PI: x0 => x0.wasmMemory,
      PJ: x0 => x0.displayWidth,
      PK: x0 => x0.send(),
      PL: x0 => x0.hardwareConcurrency,
      PM: (x0,x1) => { x0.src = x1 },
      PN: x0 => x0.refreshToken,
      PO: (x0,x1) => x0.addScope(x1),
      PP: x0 => x0.play(),
      Q: (x0,x1) => { x0.lastIndex = x1 },
      QB: x0 => new Uint32Array(x0),
      QC: x0 => x0.length,
      QD: (handle) => clearTimeout(handle),
      QE: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      QF: () => globalThis.console,
      QG: x0 => x0.history,
      QH: (x0,x1) => { x0.method = x1 },
      QI: () => globalThis.window._flutter_skwasmInstance,
      QJ: x0 => x0.duration,
      QK: x0 => x0.type,
      QL: x0 => x0.matches,
      QM: x0 => x0.measurementId,
      QN: x0 => x0.photoURL,
      QO: () => new firebase_auth.GoogleAuthProvider(),
      QP: (x0,x1) => { x0.srcObject = x1 },
      R: o => o,
      RB: x0 => new Float32Array(x0),
      RC: (x0,x1) => x0.querySelectorAll(x1),
      RD: (x0,x1) => x0.closest(x1),
      RE: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      RF: s => s.trimRight(),
      RG: x0 => x0.search,
      RH: (x0,x1) => { x0.noValidate = x1 },
      RI: () => new TextDecoder(),
      RJ: x0 => x0.image,
      RK: x0 => x0.response,
      RL: x0 => x0.standalone,
      RM: x0 => x0.appId,
      RN: x0 => x0.phoneNumber,
      RO: (x0,x1) => x0.setCustomParameters(x1),
      RP: x0 => x0.message,
      S: (s, m) => {
        try {
          return new RegExp(s, m);
        } catch (e) {
          return String(e);
        }
      },
      SB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      SC: (x0,x1) => x0.getAttribute(x1),
      SD: x0 => x0.bottom,
      SE: (o, i) => o[i],
      SF: x0 => x0.blur(),
      SG: x0 => x0.location,
      SH: (x0,x1) => x0.removeAttribute(x1),
      SI: x0 => x0.debugSkipFontRetryDelay,
      SJ: (x0,x1,x2,x3,x4) => ({type: x0,data: x1,premultiplyAlpha: x2,colorSpaceConversion: x3,preferAnimation: x4}),
      SK: (x0,x1) => { x0.responseType = x1 },
      SL: x0 => x0.maxTouchPoints,
      SM: x0 => x0.messagingSenderId,
      SN: x0 => x0.lastSignInTime,
      SO: (x0,x1) => x0.addScope(x1),
      SP: x0 => x0.code,
      T: o => o instanceof RegExp,
      TB: x0 => new Float64Array(x0),
      TC: x0 => x0.remove(),
      TD: x0 => x0.top,
      TE: o => o.length,
      TF: x0 => x0.button,
      TG: x0 => x0.pathname,
      TH: x0 => x0.isConnected,
      TI: (x0,x1,x2) => x0.set(x1,x2),
      TJ: x0 => new window.ImageDecoder(x0),
      TK: x0 => x0.vendor,
      TL: x0 => x0.userAgent,
      TM: x0 => x0.storageBucket,
      TN: x0 => x0.creationTime,
      TO: (x0,x1) => globalThis.firebase_auth.signInWithRedirect(x0,x1),
      TP: x0 => x0.error,
      U: (string, times) => string.repeat(times),
      UB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF64ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      UC: (x0,x1) => x0.appendChild(x1),
      UD: x0 => x0.right,
      UE: o => {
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
      UF: x0 => x0.innerHeight,
      UG: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      UH: x0 => x0.click(),
      UI: x0 => x0.fontFallbackBaseUrl,
      UJ: x0 => x0.name,
      UK: x0 => x0.navigator,
      UL: (x0,x1) => x0.transferFromImageBitmap(x1),
      UM: x0 => x0.databaseURL,
      UN: x0 => x0.metadata,
      UO: x0 => globalThis.firebase_auth.getRedirectResult(x0),
      UP: (x0,x1) => { x0.objectFit = x1 },
      V: o => o,
      VB: x0 => new ArrayBuffer(x0),
      VC: (x0,x1) => x0.append(x1),
      VD: x0 => x0.left,
      VE: x0 => x0.language,
      VF: x0 => x0.innerWidth,
      VG: o => {
        const proto = Object.getPrototypeOf(o);
        return proto === Object.prototype || proto === null;
      },
      VH: (x0,x1) => x0.getElementsByClassName(x1),
      VI: (handle) => clearInterval(handle),
      VJ: x0 => x0.repetitionCount,
      VK: x0 => new Blob(x0),
      VL: (x0,x1) => x0.getContext(x1),
      VM: x0 => x0.authDomain,
      VN: x0 => x0.isAnonymous,
      VO: x0 => x0.currentUser,
      VP: (x0,x1) => { x0.pointerEvents = x1 },
      W: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'boolean') return 1;
        return 2;
      },
      WB: (x0,x1,x2) => new Uint8Array(x0,x1,x2),
      WC: (x0,x1,x2,x3) => x0.setProperty(x1,x2,x3),
      WD: x0 => x0.clientY,
      WE: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
      WF: x0 => x0.height,
      WG: o => Object.keys(o),
      WH: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      WI: (ms, c) =>
      setInterval(() => dartInstance.exports.$invokeCallback(c), ms),
      WJ: x0 => x0.frameCount,
      WK: x0 => globalThis.fetch(x0),
      WL: (x0,x1) => { x0.height = x1 },
      WM: x0 => x0.projectId,
      WN: x0 => x0.emailVerified,
      WO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      WP: (x0,x1) => { x0.transformOrigin = x1 },
      X: x0 => x0.dotAll,
      XB: (x0,x1,x2) => new DataView(x0,x1,x2),
      XC: x0 => x0.style,
      XD: x0 => x0.clientX,
      XE: () => globalThis.window.FinalizationRegistry,
      XF: x0 => x0.width,
      XG: x0 => x0.state,
      XH: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF64ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      XI: () => Date.now(),
      XJ: x0 => x0.selectedTrack,
      XK: x0 => x0.arrayBuffer(),
      XL: (x0,x1) => { x0.width = x1 },
      XM: x0 => x0.apiKey,
      XN: x0 => x0.email,
      XO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      XP: (x0,x1) => { x0.transform = x1 },
      Y: x0 => x0.unicode,
      YB: (o, p) => o[p],
      YC: x0 => x0.debugShowSemanticsNodes,
      YD: x0 => x0.changedTouches,
      YE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      YF: x0 => x0.clientHeight,
      YG: x0 => x0.hash,
      YH: (x0,x1) => x0.dispatchEvent(x1),
      YI: (a, i) => a.splice(i, 1),
      YJ: x0 => x0.completed,
      YK: x0 => x0.size,
      YL: x0 => x0.height,
      YM: x0 => x0.options,
      YN: x0 => x0.displayName,
      YO: (x0,x1,x2) => x0.onIdTokenChanged(x1,x2),
      YP: (x0,x1) => { x0.muted = x1 },
      Z: x0 => x0.ignoreCase,
      ZB: (o) => new DataView(o.buffer, o.byteOffset, o.byteLength),
      ZC: (x0,x1) => x0.warn(x1),
      ZD: x0 => x0.offsetY,
      ZE: x0 => new window.FinalizationRegistry(x0),
      ZF: x0 => x0.clientWidth,
      ZG: x0 => x0.state,
      ZH: (x0,x1) => x0.createEvent(x1),
      ZI: a => a.pop(),
      ZJ: x0 => x0.ready,
      ZK: (x0,x1,x2) => x0.addEventListener(x1,x2),
      ZL: x0 => x0.width,
      ZM: x0 => x0.name,
      ZN: x0 => globalThis.firebase_auth.multiFactor(x0),
      ZO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      ZP: (x0,x1) => { x0.autoplay = x1 },
      a: x0 => x0.multiline,
      aB: Function.prototype.call.bind(Object.getOwnPropertyDescriptor(DataView.prototype, 'byteLength').get),
      aC: x0 => x0.console,
      aD: x0 => x0.offsetX,
      aE: (x0,x1) => x0.unregister(x1),
      aF: (x0,x1) => { x0.content = x1 },
      aG: (x0,x1) => x0.go(x1),
      aH: (x0,x1,x2,x3) => x0.initEvent(x1,x2,x3),
      aI: (o, offsetInBytes, lengthInBytes) => {
        var dst = new ArrayBuffer(lengthInBytes);
        new Uint8Array(dst).set(new Uint8Array(o, offsetInBytes, lengthInBytes));
        return new DataView(dst);
      },
      aJ: x0 => x0.tracks,
      aK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      aL: x0 => x0.rasterEndMilliseconds,
      aM: () => globalThis.firebase_core.getApps(),
      aN: x0 => x0.user,
      aO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      aP: x0 => globalThis.MediaRecorder.isTypeSupported(x0),
      b: (exn) => {
        if (exn instanceof Error) {
          return exn.stack;
        } else {
          return null;
        }
      },
      bB: o => o.byteOffset,
      bC: () => globalThis.window,
      bD: x0 => x0.type,
      bE: (x0,x1) => x0.contains(x1),
      bF: (x0,x1) => { x0.name = x1 },
      bG: x0 => x0.parentElement,
      bH: x0 => x0.readText(),
      bI: (a, s, e) => a.slice(s, e),
      bJ: () => globalThis.window.ImageDecoder,
      bK: () => new Headers(),
      bL: x0 => x0.rasterStartMilliseconds,
      bM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      bN: x0 => x0.idToken,
      bO: x0 => x0.tenantId,
      bP: x0 => new Event(x0),
      c: (c) =>
      queueMicrotask(() => dartInstance.exports.$invokeCallback(c)),
      cB: o => o.buffer,
      cC: (o, c) => o instanceof c,
      cD: x0 => x0.maxTouchPoints,
      cE: (s) => +s,
      cF: x0 => x0.head,
      cG: (x0,x1) => x0.querySelectorAll(x1),
      cH: x0 => x0.clipboard,
      cI: x0 => new WeakRef(x0),
      cJ: x0 => x0.createOscillator(),
      cK: (x0,x1,x2) => x0.set(x1,x2),
      cL: x0 => x0.imageBitmaps,
      cM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      cN: x0 => x0.secret,
      cO: (x0,x1) => globalThis.firebase_auth.setPersistence(x0,x1),
      cP: x0 => x0.type,
      d: (x0,x1) => x0.didCreateEngineInitializer(x1),
      dB: Function.prototype.call.bind(DataView.prototype.getUint8),
      dC: (x0,x1) => x0[x1],
      dD: x0 => x0.platform,
      dE: s => {
        if (!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(s)) {
          return NaN;
        }
        return parseFloat(s);
      },
      dF: (x0,x1) => x0.removeChild(x1),
      dG: (x0,x1) => x0.requestAnimationFrame(x1),
      dH: (x0,x1) => x0.writeText(x1),
      dI: x0 => x0.deref(),
      dJ: x0 => x0.createGain(),
      dK: (x0,x1,x2,x3) => ({method: x0,headers: x1,body: x2,keepalive: x3}),
      dL: x0 => x0.canvasKitMaximumSurfaces,
      dM: (x0,x1,x2) => x0.onAuthStateChanged(x1,x2),
      dN: x0 => x0.accessToken,
      dO: () => globalThis.firebase_auth.inMemoryPersistence,
      dP: x0 => x0.orientation,
      e: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      eB: (b, o) => new DataView(b, o),
      eC: x0 => x0.length,
      eD: x0 => x0.body,
      eE: s => s.trim(),
      eF: x0 => x0.firstChild,
      eG: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      eH: x0 => x0.unlock(),
      eI: () => globalThis.WeakRef,
      eJ: (x0,x1,x2) => x0.setValueAtTime(x1,x2),
      eK: (x0,x1,x2) => x0.fetch(x1,x2),
      eL: x0 => x0.nextSibling,
      eM: x0 => x0.call(),
      eN: x0 => x0.signInMethod,
      eO: x0 => x0.signOut(),
      eP: x0 => x0.screen,
      f: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      fB: (b, o, l) => new DataView(b, o, l),
      fC: (string, token) => string.split(token),
      fD: () => globalThis.document,
      fE: x0 => x0.classList,
      fF: x0 => x0.viewConstraints,
      fG: x0 => x0.now(),
      fH: (x0,x1) => x0.lock(x1),
      fI: (o, p) => p in o,
      fJ: (x0,x1,x2) => x0.exponentialRampToValueAtTime(x1,x2),
      fK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      fL: (x0,x1) => x0.debug(x1),
      fM: x0 => x0.toJSON(),
      fN: x0 => x0.providerId,
      fO: (o, a) => o + a,
      fP: x0 => x0.load(),
      g: (x0,x1) => ({initializeEngine: x0,autoStart: x1}),
      gB: Function.prototype.call.bind(DataView.prototype.getFloat64),
      gC: o => o instanceof Array,
      gD: (x0,x1,x2) => x0.addEventListener(x1,x2),
      gE: x0 => x0.preventDefault(),
      gF: x0 => x0.hostElement,
      gG: x0 => x0.performance,
      gH: x0 => x0.orientation,
      gI: x0 => x0.groups,
      gJ: (x0,x1,x2) => x0.linearRampToValueAtTime(x1,x2),
      gK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      gL: x0 => x0.hostElement,
      gM: x0 => x0.uid,
      gN: x0 => globalThis.firebase_auth.OAuthProvider.credentialFromResult(x0),
      gO: x0 => x0.children,
      gP: x0 => x0.getTracks(),
      h: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      hB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float64Array) return 1;
        return 2;
      },
      hC: (a, i) => a[i],
      hD: x0 => x0.hasFocus(),
      hE: x0 => x0.parent,
      hF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      hG: (d, digits) => d.toFixed(digits),
      hH: (x0,x1) => x0.querySelector(x1),
      hI: (x0,x1,x2) => x0.insertBefore(x1,x2),
      hJ: (x0,x1) => x0.connect(x1),
      hK: x0 => x0.hidden,
      hL: x0 => x0.location,
      hM: (x0,x1) => globalThis.firebase_auth.connectAuthEmulator(x0,x1),
      hN: x0 => x0.username,
      hO: (x0,x1) => x0.removeChild(x1),
      hP: (x0,x1,x2) => x0.translate(x1,x2),
      i: x0 => new Promise(x0),
      iB: Function.prototype.call.bind(DataView.prototype.setFloat64),
      iC: a => a.length,
      iD: x0 => x0.relatedTarget,
      iE: x0 => x0.timeStamp,
      iF: x0 => ({runApp: x0}),
      iG: x0 => x0.maxHeight,
      iH: (x0,x1) => { x0.title = x1 },
      iI: x0 => x0.id,
      iJ: (x0,x1) => x0.start(x1),
      iK: x0 => x0.exitFullscreen(),
      iL: (x0,x1) => x0.getModifierState(x1),
      iM: x0 => x0.hostname,
      iN: x0 => x0.providerId,
      iO: x0 => x0.firstChild,
      iP: (x0,x1,x2) => x0.scale(x1,x2),
      j: (x0,x1,x2) => x0.call(x1,x2),
      jB: (t, s) => t.set(s),
      jC: (x0,x1) => x0.test(x1),
      jD: x0 => x0.shiftKey,
      jE: (x0,x1) => x0.hasAttribute(x1),
      jF: (x0,x1) => x0.getItem(x1),
      jG: x0 => x0.maxWidth,
      jH: (x0,x1) => x0.vibrate(x1),
      jI: x0 => x0.offsetHeight,
      jJ: (x0,x1) => x0.stop(x1),
      jK: x0 => x0.fullscreenElement,
      jL: x0 => x0.metaKey,
      jM: (x0,x1,x2) => ({errorMap: x0,persistence: x1,popupRedirectResolver: x2}),
      jN: x0 => x0.profile,
      jO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      jP: (x0,x1,x2,x3,x4,x5) => x0.drawImage(x1,x2,x3,x4,x5),
      k: (constructor, args) => {
        const factoryFunction = constructor.bind.apply(
            constructor, [null, ...args]);
        return new factoryFunction();
      },
      kB: Function.prototype.call.bind(DataView.prototype.setFloat32),
      kC: x0 => x0.userAgent,
      kD: (decoder, codeUnits) => decoder.decode(codeUnits),
      kE: x0 => x0.buttons,
      kF: x0 => x0.sessionStorage,
      kG: x0 => x0.minHeight,
      kH: x0 => x0.arrayBuffer(),
      kI: x0 => x0.offsetWidth,
      kJ: x0 => x0.destination,
      kK: x0 => x0.requestFullscreen(),
      kL: x0 => x0.altKey,
      kM: (x0,x1) => globalThis.firebase_auth.initializeAuth(x0,x1),
      kN: x0 => x0.isNewUser,
      kO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      kP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      l: x0 => new Array(x0),
      lB: Function.prototype.call.bind(DataView.prototype.getFloat32),
      lC: x0 => x0.navigator,
      lD: () => new TextDecoder("utf-8", {fatal: true}),
      lE: x0 => x0.ctrlKey,
      lF: () => globalThis.window,
      lG: x0 => x0.minWidth,
      lH: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof ArrayBuffer) return 1;
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
          return 2;
        }
        return 3;
      },
      lI: x0 => x0.stopPropagation(),
      lJ: x0 => x0.gain,
      lK: x0 => x0.documentElement,
      lL: x0 => x0.ctrlKey,
      lM: () => globalThis.firebase_auth.browserPopupRedirectResolver,
      lN: x0 => globalThis.firebase_auth.getAdditionalUserInfo(x0),
      lO: x0 => x0.length,
      lP: (x0,x1,x2) => x0.toBlob(x1,x2),
      m: o => [o],
      mB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float32Array) return 1;
        return 2;
      },
      mC: Function.prototype.call.bind(String.prototype.toLowerCase),
      mD: () => new TextDecoder("utf-8", {fatal: false}),
      mE: x0 => x0.y,
      mF: (x0,x1) => x0.removeItem(x1),
      mG: (x0,x1) => x0.removeProperty(x1),
      mH: x0 => x0.status,
      mI: x0 => x0.disabled,
      mJ: x0 => x0.frequency,
      mK: (x0,x1,x2) => x0.setAttribute(x1,x2),
      mL: x0 => x0.isComposing,
      mM: () => globalThis.firebase_auth.debugErrorMap,
      mN: x0 => globalThis.firebase_auth.OAuthProvider.credentialFromError(x0),
      mO: (x0,x1) => x0.item(x1),
      mP: (x0,x1) => x0.getContext(x1),
      n: (o0, o1) => [o0, o1],
      nB: Function.prototype.call.bind(DataView.prototype.getUint32),
      nC: Object.is,
      nD: (a, i, v) => a[i] = v,
      nE: x0 => x0.x,
      nF: x0 => x0.abort(),
      nG: (x0,x1) => x0.add(x1),
      nH: (x0,x1) => x0.fetch(x1),
      nI: (x0,x1) => { x0.min = x1 },
      nJ: (x0,x1) => { x0.type = x1 },
      nK: (x0,x1,x2) => x0.setProperty(x1,x2),
      nL: x0 => x0.code,
      nM: () => globalThis.firebase_auth.browserSessionPersistence,
      nN: x0 => x0.session,
      nO: x0 => x0.name,
      nP: (x0,x1) => { x0.height = x1 },
      o: (o0, o1, o2) => [o0, o1, o2],
      oB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint32Array) return 1;
        return 2;
      },
      oC: x0 => x0.vendor,
      oD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI8ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      oE: x0 => x0.scrollTop,
      oF: () => new AbortController(),
      oG: x0 => x0.data,
      oH: x0 => x0.content,
      oI: (x0,x1) => { x0.max = x1 },
      oJ: x0 => x0.currentTime,
      oK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      oL: x0 => x0.repeat,
      oM: () => globalThis.firebase_auth.browserLocalPersistence,
      oN: x0 => x0.phoneNumber,
      oO: x0 => x0.type,
      oP: (x0,x1) => { x0.width = x1 },
      p: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      pB: Function.prototype.call.bind(DataView.prototype.getInt32),
      pC: (x0,x1) => x0.createTextNode(x1),
      pD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      pE: x0 => x0.offsetTop,
      pF: (x0,x1,x2,x3,x4,x5) => ({method: x0,headers: x1,body: x2,credentials: x3,redirect: x4,signal: x5}),
      pG: (x0,x1) => { x0.scrollTop = x1 },
      pH: x0 => x0.document,
      pI: (x0,x1) => { x0.disabled = x1 },
      pJ: () => new AudioContext(),
      pK: x0 => x0.stopPropagation(),
      pL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      pM: () => globalThis.firebase_auth.indexedDBLocalPersistence,
      pN: x0 => x0.uid,
      pO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      pP: x0 => x0.videoHeight,
      q: (x0,x1,x2) => { x0[x1] = x2 },
      qB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int32Array) return 1;
        return 2;
      },
      qC: (x0,x1) => { x0.id = x1 },
      qD: x0 => x0.visibilityState,
      qE: x0 => x0.scrollLeft,
      qF: (x0,x1) => globalThis.fetch(x0,x1),
      qG: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      qH: (o, m, a) => o[m].apply(o, a),
      qI: (x0,x1) => { x0.scrollLeft = x1 },
      qJ: x0 => x0.resume(),
      qK: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      qL: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      qM: x0 => x0.message,
      qN: x0 => x0.enrollmentTime,
      qO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      qP: x0 => x0.videoWidth,
      r: (o, p) => o[p],
      rB: o => o instanceof Uint16Array,
      rC: (x0,x1) => { x0.nonce = x1 },
      rD: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      rE: x0 => x0.offsetLeft,
      rF: (x0,x1) => x0.get(x1),
      rG: (x0,x1) => { x0.value = x1 },
      rH: (o) => {
        const typeofValue = typeof o;
        return (typeofValue === 'object') ||
            typeofValue === 'function';
      },
      rI: (x0,x1) => { x0.spellcheck = x1 },
      rJ: x0 => x0.state,
      rK: (x0,x1) => { x0.outline = x1 },
      rL: x0 => x0.localStorage,
      rM: x0 => x0.code,
      rN: x0 => x0.factorId,
      rO: x0 => x0.files,
      rP: x0 => ({torch: x0}),
      s: () => globalThis,
      sB: Function.prototype.call.bind(DataView.prototype.getUint16),
      sC: x0 => x0.nonce,
      sD: x0 => x0.disconnect(),
      sE: x0 => x0.offsetParent,
      sF: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      sG: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      sH: () => typeof dartUseDateNowForTicks !== "undefined",
      sI: (x0,x1) => { x0.disabled = x1 },
      sJ: x0 => ({type: x0}),
      sK: (x0,x1) => { x0.cursor = x1 },
      sL: (x0,x1) => x0.key(x1),
      sM: x0 => x0.name,
      sN: x0 => x0.displayName,
      sO: x0 => x0.target,
      sP: (x0,x1) => x0.applyConstraints(x1),
      t: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      tB: o => o instanceof Int16Array,
      tC: () => globalThis.window.flutterConfiguration,
      tD: x0 => new Intl.Locale(x0),
      tE: (o, p, r) => o.replace(p, () => r),
      tF: (x0,x1) => x0.forEach(x1),
      tG: (x0,x1) => { x0.value = x1 },
      tH: () => Date.now(),
      tI: (x0,x1) => x0.getRandomValues(x1),
      tJ: (x0,x1) => new Blob(x0,x1),
      tK: (x0,x1) => { x0.margin = x1 },
      tL: x0 => x0.length,
      tM: (x0,x1,x2,x3,x4,x5,x6,x7) => ({apiKey: x0,authDomain: x1,databaseURL: x2,projectId: x3,storageBucket: x4,messagingSenderId: x5,measurementId: x6,appId: x7}),
      tN: x0 => x0.hints,
      tO: (x0,x1) => { x0.accept = x1 },
      tP: x0 => x0.torch,
      u: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uB: Function.prototype.call.bind(DataView.prototype.getInt16),
      uC: (x0,x1) => x0.attachShadow(x1),
      uD: x0 => x0.region,
      uE: (o, p, r) => o.replaceAll(p, () => r),
      uF: x0 => x0.name,
      uG: s => {
        if (/[[\]{}()*+?.\\^$|]/.test(s)) {
            s = s.replace(/[[\]{}()*+?.\\^$|]/g, '\\$&');
        }
        return s;
      },
      uH: () => 1000 * performance.now(),
      uI: () => globalThis.crypto,
      uJ: x0 => globalThis.URL.createObjectURL(x0),
      uK: (x0,x1) => { x0.padding = x1 },
      uL: (x0,x1) => x0.querySelector(x1),
      uM: (x0,x1) => globalThis.firebase_core.initializeApp(x0,x1),
      uN: x0 => x0.tenantId,
      uO: (x0,x1) => { x0.multiple = x1 },
      uP: x0 => x0.length,
      v: (x0,x1) => ({addView: x0,removeView: x1}),
      vB: o => o instanceof Uint8ClampedArray,
      vC: (x0,x1) => x0.createElement(x1),
      vD: x0 => x0.script,
      vE: x0 => x0.deltaMode,
      vF: x0 => x0.statusText,
      vG: x0 => x0.value,
      vH: x0 => new Uint8Array(x0),
      vI: l => new DataView(new ArrayBuffer(l)),
      vJ: (x0,x1) => x0.createElement(x1),
      vK: (x0,x1) => { x0.border = x1 },
      vL: (x0,x1) => x0.getAttribute(x1),
      vM: x0 => globalThis.firebase_core.getApp(x0),
      vN: x0 => x0.phoneNumber,
      vO: (x0,x1) => { x0.draggable = x1 },
      vP: x0 => x0.getReader(),
      w: (l, r) => l === r,
      wB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint8Array) return 1;
        return 2;
      },
      wC: x0 => x0.scale,
      wD: x0 => x0.language,
      wE: x0 => x0.deltaY,
      wF: x0 => x0.url,
      wG: x0 => x0.selectionDirection,
      wH: (x0,x1,x2) => x0.slice(x1,x2),
      wI: x0 => x0.href,
      wJ: (x0,x1) => x0.append(x1),
      wK: (x0,x1) => { x0.background = x1 },
      wL: (x0,x1) => x0.debug(x1),
      wM: () => globalThis.firebase_core.getApp(),
      wN: x0 => x0.email,
      wO: (x0,x1) => { x0.type = x1 },
      wP: x0 => x0.value,
      x: x0 => x0.random(),
      xB: Function.prototype.call.bind(DataView.prototype.setInt32),
      xC: x0 => x0.visualViewport,
      xD: x0 => x0.languages,
      xE: x0 => x0.deltaX,
      xF: x0 => x0.status,
      xG: x0 => x0.selectionStart,
      xH: (x0,x1) => x0.decode(x1),
      xI: x0 => x0.location,
      xJ: x0 => x0.click(),
      xK: (x0,x1) => { x0.height = x1 },
      xL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      xM: () => globalThis.firebase_core.SDK_VERSION,
      xN: (x0,x1) => globalThis.firebase_auth.getMultiFactorResolver(x0,x1),
      xO: x0 => x0.getVideoTracks(),
      xP: x0 => x0.done,
      y: () => globalThis.Math,
      yB: Function.prototype.call.bind(DataView.prototype.setUint32),
      yC: x0 => x0.devicePixelRatio,
      yD: (x0,x1) => x0.observe(x1),
      yE: x0 => x0.wheelDeltaY,
      yF: x0 => x0.getReader(),
      yG: x0 => x0.selectionEnd,
      yH: (x0,x1) => x0.adoptText(x1),
      yI: () => globalThis.__vanmachPromptInstallPwa(),
      yJ: x0 => x0.remove(),
      yK: (x0,x1) => { x0.width = x1 },
      yL: x0 => ({createScriptURL: x0}),
      yM: (x0,x1,x2) => globalThis.firebase_core.registerVersion(x0,x1,x2),
      yN: x0 => x0.customData,
      yO: x0 => x0.enumerateDevices(),
      yP: x0 => x0.read(),
      z: (x0,x1) => x0.prepend(x1),
      zB: Function.prototype.call.bind(DataView.prototype.setInt16),
      zC: x0 => x0.height,
      zD: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      zE: x0 => x0.wheelDeltaX,
      zF: x0 => x0.read(),
      zG: x0 => x0.value,
      zH: x0 => x0.first(),
      zI: () => globalThis.__vanmachCanInstallPwa(),
      zJ: x0 => globalThis.URL.revokeObjectURL(x0),
      zK: (x0,x1) => { x0.type = x1 },
      zL: (x0,x1,x2) => x0.createPolicy(x1,x2),
      zM: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      zN: x0 => x0.message,
      zO: x0 => x0.stop(),
      zP: x0 => x0.body,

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

    const jsStringPolyfill = {
      "charCodeAt": (s, i) => s.charCodeAt(i),
      "compare": (s1, s2) => {
        if (s1 < s2) return -1;
        if (s1 > s2) return 1;
        return 0;
      },
      "concat": (s1, s2) => s1 + s2,
      "equals": (s1, s2) => s1 === s2,
      "fromCharCode": (i) => String.fromCharCode(i),
      "length": (s) => s.length,
      "substring": (s, a, b) => s.substring(a, b),
      "fromCharCodeArray": (a, start, end) => {
        if (end <= start) return '';

        const read = dartInstance.exports.$wasmI16ArrayGet;
        let result = '';
        let index = start;
        const chunkLength = Math.min(end - index, 500);
        let array = new Array(chunkLength);
        while (index < end) {
          const newChunkLength = Math.min(end - index, 500);
          for (let i = 0; i < newChunkLength; i++) {
            array[i] = read(a, index++);
          }
          if (newChunkLength < chunkLength) {
            array = array.slice(0, newChunkLength);
          }
          result += String.fromCharCode(...array);
        }
        return result;
      },
      "intoCharCodeArray": (s, a, start) => {
        if (s === '') return 0;

        const write = dartInstance.exports.$wasmI16ArraySet;
        for (var i = 0; i < s.length; ++i) {
          write(a, start++, s.charCodeAt(i));
        }
        return s.length;
      },
      "test": (s) => typeof s == "string",
    };


    

    dartInstance = await WebAssembly.instantiate(this.module, {
      ...baseImports,
      ...additionalImports,
      
      "wasm:js-string": jsStringPolyfill,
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
