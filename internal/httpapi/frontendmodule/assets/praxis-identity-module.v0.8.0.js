function XC(i, a) {
  for (var s = 0; s < a.length; s++) {
    const o = a[s];
    if (typeof o != "string" && !Array.isArray(o)) {
      for (const d in o)
        if (d !== "default" && !(d in i)) {
          const f = Object.getOwnPropertyDescriptor(o, d);
          f && Object.defineProperty(i, d, f.get ? f : {
            enumerable: !0,
            get: () => o[d]
          });
        }
    }
  }
  return Object.freeze(Object.defineProperty(i, Symbol.toStringTag, { value: "Module" }));
}
function ZC(i) {
  return i && i.__esModule && Object.prototype.hasOwnProperty.call(i, "default") ? i.default : i;
}
var qf = { exports: {} }, Cl = {};
/**
 * @license React
 * react-jsx-runtime.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Jv;
function QC() {
  if (Jv) return Cl;
  Jv = 1;
  var i = Symbol.for("react.transitional.element"), a = Symbol.for("react.fragment");
  function s(o, d, f) {
    var m = null;
    if (f !== void 0 && (m = "" + f), d.key !== void 0 && (m = "" + d.key), "key" in d) {
      f = {};
      for (var h in d)
        h !== "key" && (f[h] = d[h]);
    } else f = d;
    return d = f.ref, {
      $$typeof: i,
      type: o,
      key: m,
      ref: d !== void 0 ? d : null,
      props: f
    };
  }
  return Cl.Fragment = a, Cl.jsx = s, Cl.jsxs = s, Cl;
}
var Wv;
function JC() {
  return Wv || (Wv = 1, qf.exports = QC()), qf.exports;
}
var l = JC(), Gf = { exports: {} }, jl = {}, Kf = { exports: {} }, $f = {};
/**
 * @license React
 * scheduler.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var ex;
function WC() {
  return ex || (ex = 1, (function(i) {
    function a(J, D) {
      var Y = J.length;
      J.push(D);
      e: for (; 0 < Y; ) {
        var le = Y - 1 >>> 1, pe = J[le];
        if (0 < d(pe, D))
          J[le] = D, J[Y] = pe, Y = le;
        else break e;
      }
    }
    function s(J) {
      return J.length === 0 ? null : J[0];
    }
    function o(J) {
      if (J.length === 0) return null;
      var D = J[0], Y = J.pop();
      if (Y !== D) {
        J[0] = Y;
        e: for (var le = 0, pe = J.length, Oe = pe >>> 1; le < Oe; ) {
          var He = 2 * (le + 1) - 1, et = J[He], S = He + 1, V = J[S];
          if (0 > d(et, Y))
            S < pe && 0 > d(V, et) ? (J[le] = V, J[S] = Y, le = S) : (J[le] = et, J[He] = Y, le = He);
          else if (S < pe && 0 > d(V, Y))
            J[le] = V, J[S] = Y, le = S;
          else break e;
        }
      }
      return D;
    }
    function d(J, D) {
      var Y = J.sortIndex - D.sortIndex;
      return Y !== 0 ? Y : J.id - D.id;
    }
    if (i.unstable_now = void 0, typeof performance == "object" && typeof performance.now == "function") {
      var f = performance;
      i.unstable_now = function() {
        return f.now();
      };
    } else {
      var m = Date, h = m.now();
      i.unstable_now = function() {
        return m.now() - h;
      };
    }
    var y = [], b = [], _ = 1, x = null, C = 3, R = !1, z = !1, w = !1, H = !1, A = typeof setTimeout == "function" ? setTimeout : null, I = typeof clearTimeout == "function" ? clearTimeout : null, O = typeof setImmediate < "u" ? setImmediate : null;
    function X(J) {
      for (var D = s(b); D !== null; ) {
        if (D.callback === null) o(b);
        else if (D.startTime <= J)
          o(b), D.sortIndex = D.expirationTime, a(y, D);
        else break;
        D = s(b);
      }
    }
    function T(J) {
      if (w = !1, X(J), !z)
        if (s(y) !== null)
          z = !0, q || (q = !0, oe());
        else {
          var D = s(b);
          D !== null && we(T, D.startTime - J);
        }
    }
    var q = !1, P = -1, F = 5, ne = -1;
    function de() {
      return H ? !0 : !(i.unstable_now() - ne < F);
    }
    function ve() {
      if (H = !1, q) {
        var J = i.unstable_now();
        ne = J;
        var D = !0;
        try {
          e: {
            z = !1, w && (w = !1, I(P), P = -1), R = !0;
            var Y = C;
            try {
              t: {
                for (X(J), x = s(y); x !== null && !(x.expirationTime > J && de()); ) {
                  var le = x.callback;
                  if (typeof le == "function") {
                    x.callback = null, C = x.priorityLevel;
                    var pe = le(
                      x.expirationTime <= J
                    );
                    if (J = i.unstable_now(), typeof pe == "function") {
                      x.callback = pe, X(J), D = !0;
                      break t;
                    }
                    x === s(y) && o(y), X(J);
                  } else o(y);
                  x = s(y);
                }
                if (x !== null) D = !0;
                else {
                  var Oe = s(b);
                  Oe !== null && we(
                    T,
                    Oe.startTime - J
                  ), D = !1;
                }
              }
              break e;
            } finally {
              x = null, C = Y, R = !1;
            }
            D = void 0;
          }
        } finally {
          D ? oe() : q = !1;
        }
      }
    }
    var oe;
    if (typeof O == "function")
      oe = function() {
        O(ve);
      };
    else if (typeof MessageChannel < "u") {
      var Se = new MessageChannel(), Ee = Se.port2;
      Se.port1.onmessage = ve, oe = function() {
        Ee.postMessage(null);
      };
    } else
      oe = function() {
        A(ve, 0);
      };
    function we(J, D) {
      P = A(function() {
        J(i.unstable_now());
      }, D);
    }
    i.unstable_IdlePriority = 5, i.unstable_ImmediatePriority = 1, i.unstable_LowPriority = 4, i.unstable_NormalPriority = 3, i.unstable_Profiling = null, i.unstable_UserBlockingPriority = 2, i.unstable_cancelCallback = function(J) {
      J.callback = null;
    }, i.unstable_forceFrameRate = function(J) {
      0 > J || 125 < J ? console.error(
        "forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"
      ) : F = 0 < J ? Math.floor(1e3 / J) : 5;
    }, i.unstable_getCurrentPriorityLevel = function() {
      return C;
    }, i.unstable_next = function(J) {
      switch (C) {
        case 1:
        case 2:
        case 3:
          var D = 3;
          break;
        default:
          D = C;
      }
      var Y = C;
      C = D;
      try {
        return J();
      } finally {
        C = Y;
      }
    }, i.unstable_requestPaint = function() {
      H = !0;
    }, i.unstable_runWithPriority = function(J, D) {
      switch (J) {
        case 1:
        case 2:
        case 3:
        case 4:
        case 5:
          break;
        default:
          J = 3;
      }
      var Y = C;
      C = J;
      try {
        return D();
      } finally {
        C = Y;
      }
    }, i.unstable_scheduleCallback = function(J, D, Y) {
      var le = i.unstable_now();
      switch (typeof Y == "object" && Y !== null ? (Y = Y.delay, Y = typeof Y == "number" && 0 < Y ? le + Y : le) : Y = le, J) {
        case 1:
          var pe = -1;
          break;
        case 2:
          pe = 250;
          break;
        case 5:
          pe = 1073741823;
          break;
        case 4:
          pe = 1e4;
          break;
        default:
          pe = 5e3;
      }
      return pe = Y + pe, J = {
        id: _++,
        callback: D,
        priorityLevel: J,
        startTime: Y,
        expirationTime: pe,
        sortIndex: -1
      }, Y > le ? (J.sortIndex = Y, a(b, J), s(y) === null && J === s(b) && (w ? (I(P), P = -1) : w = !0, we(T, Y - le))) : (J.sortIndex = pe, a(y, J), z || R || (z = !0, q || (q = !0, oe()))), J;
    }, i.unstable_shouldYield = de, i.unstable_wrapCallback = function(J) {
      var D = C;
      return function() {
        var Y = C;
        C = D;
        try {
          return J.apply(this, arguments);
        } finally {
          C = Y;
        }
      };
    };
  })($f)), $f;
}
var tx;
function e1() {
  return tx || (tx = 1, Kf.exports = WC()), Kf.exports;
}
var Yf = { exports: {} }, Re = {};
/**
 * @license React
 * react.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var ix;
function t1() {
  if (ix) return Re;
  ix = 1;
  var i = Symbol.for("react.transitional.element"), a = Symbol.for("react.portal"), s = Symbol.for("react.fragment"), o = Symbol.for("react.strict_mode"), d = Symbol.for("react.profiler"), f = Symbol.for("react.consumer"), m = Symbol.for("react.context"), h = Symbol.for("react.forward_ref"), y = Symbol.for("react.suspense"), b = Symbol.for("react.memo"), _ = Symbol.for("react.lazy"), x = Symbol.for("react.activity"), C = Symbol.for("react.view_transition"), R = Symbol.iterator;
  function z(S) {
    return S === null || typeof S != "object" ? null : (S = R && S[R] || S["@@iterator"], typeof S == "function" ? S : null);
  }
  var w = {
    isMounted: function() {
      return !1;
    },
    enqueueForceUpdate: function() {
    },
    enqueueReplaceState: function() {
    },
    enqueueSetState: function() {
    }
  }, H = Object.assign, A = {};
  function I(S, V, Q) {
    this.props = S, this.context = V, this.refs = A, this.updater = Q || w;
  }
  I.prototype.isReactComponent = {}, I.prototype.setState = function(S, V) {
    if (typeof S != "object" && typeof S != "function" && S != null)
      throw Error(
        "takes an object of state variables to update or a function which returns an object of state variables."
      );
    this.updater.enqueueSetState(this, S, V, "setState");
  }, I.prototype.forceUpdate = function(S) {
    this.updater.enqueueForceUpdate(this, S, "forceUpdate");
  };
  function O() {
  }
  O.prototype = I.prototype;
  function X(S, V, Q) {
    this.props = S, this.context = V, this.refs = A, this.updater = Q || w;
  }
  var T = X.prototype = new O();
  T.constructor = X, H(T, I.prototype), T.isPureReactComponent = !0;
  var q = Array.isArray;
  function P() {
  }
  var F = { H: null, A: null, T: null, S: null }, ne = Object.prototype.hasOwnProperty;
  function de(S, V, Q) {
    var re = Q.ref;
    return {
      $$typeof: i,
      type: S,
      key: V,
      ref: re !== void 0 ? re : null,
      props: Q
    };
  }
  function ve(S, V) {
    return de(S.type, V, S.props);
  }
  function oe(S) {
    return typeof S == "object" && S !== null && S.$$typeof === i;
  }
  function Se(S) {
    var V = { "=": "=0", ":": "=2" };
    return "$" + S.replace(/[=:]/g, function(Q) {
      return V[Q];
    });
  }
  var Ee = /\/+/g;
  function we(S, V) {
    return typeof S == "object" && S !== null && S.key != null ? Se("" + S.key) : V.toString(36);
  }
  function J(S) {
    switch (S.status) {
      case "fulfilled":
        return S.value;
      case "rejected":
        throw S.reason;
      default:
        switch (typeof S.status == "string" ? S.then(P, P) : (S.status = "pending", S.then(
          function(V) {
            S.status === "pending" && (S.status = "fulfilled", S.value = V);
          },
          function(V) {
            S.status === "pending" && (S.status = "rejected", S.reason = V);
          }
        )), S.status) {
          case "fulfilled":
            return S.value;
          case "rejected":
            throw S.reason;
        }
    }
    throw S;
  }
  function D(S, V, Q, re, ge) {
    var _e = typeof S;
    (_e === "undefined" || _e === "boolean") && (S = null);
    var Te = !1;
    if (S === null) Te = !0;
    else
      switch (_e) {
        case "bigint":
        case "string":
        case "number":
          Te = !0;
          break;
        case "object":
          switch (S.$$typeof) {
            case i:
            case a:
              Te = !0;
              break;
            case _:
              return Te = S._init, D(
                Te(S._payload),
                V,
                Q,
                re,
                ge
              );
          }
      }
    if (Te)
      return ge = ge(S), Te = re === "" ? "." + we(S, 0) : re, q(ge) ? (Q = "", Te != null && (Q = Te.replace(Ee, "$&/") + "/"), D(ge, V, Q, "", function(Ze) {
        return Ze;
      })) : ge != null && (oe(ge) && (ge = ve(
        ge,
        Q + (ge.key == null || S && S.key === ge.key ? "" : ("" + ge.key).replace(
          Ee,
          "$&/"
        ) + "/") + Te
      )), V.push(ge)), 1;
    Te = 0;
    var ee = re === "" ? "." : re + ":";
    if (q(S))
      for (var ce = 0; ce < S.length; ce++)
        re = S[ce], _e = ee + we(re, ce), Te += D(
          re,
          V,
          Q,
          _e,
          ge
        );
    else if (ce = z(S), typeof ce == "function")
      for (S = ce.call(S), ce = 0; !(re = S.next()).done; )
        re = re.value, _e = ee + we(re, ce++), Te += D(
          re,
          V,
          Q,
          _e,
          ge
        );
    else if (_e === "object") {
      if (typeof S.then == "function")
        return D(
          J(S),
          V,
          Q,
          re,
          ge
        );
      throw V = String(S), Error(
        "Objects are not valid as a React child (found: " + (V === "[object Object]" ? "object with keys {" + Object.keys(S).join(", ") + "}" : V) + "). If you meant to render a collection of children, use an array instead."
      );
    }
    return Te;
  }
  function Y(S, V, Q) {
    if (S == null) return S;
    var re = [], ge = 0;
    return D(S, re, "", "", function(_e) {
      return V.call(Q, _e, ge++);
    }), re;
  }
  function le(S) {
    if (S._status === -1) {
      var V = S._result, Q = V();
      Q.then(
        function(re) {
          (S._status === 0 || S._status === -1) && (S._status = 1, S._result = re, Q.status === void 0 && (Q.status = "fulfilled", Q.value = re));
        },
        function(re) {
          (S._status === 0 || S._status === -1) && (S._status = 2, S._result = re, Q.status === void 0 && (Q.status = "rejected", Q.reason = re));
        }
      ), S._status === -1 && (S._status = 0, S._result = Q);
    }
    if (S._status === 1) return S._result.default;
    throw S._result;
  }
  var pe = typeof reportError == "function" ? reportError : function(S) {
    if (typeof window == "object" && typeof window.ErrorEvent == "function") {
      var V = new window.ErrorEvent("error", {
        bubbles: !0,
        cancelable: !0,
        message: typeof S == "object" && S !== null && typeof S.message == "string" ? String(S.message) : String(S),
        error: S
      });
      if (!window.dispatchEvent(V)) return;
    } else if (typeof process == "object" && typeof process.emit == "function") {
      process.emit("uncaughtException", S);
      return;
    }
    console.error(S);
  };
  function Oe(S) {
    var V = F.T, Q = {};
    Q.types = V !== null ? V.types : null, F.T = Q;
    try {
      var re = S(), ge = F.S;
      ge !== null && ge(Q, re), typeof re == "object" && re !== null && typeof re.then == "function" && re.then(P, pe);
    } catch (_e) {
      pe(_e);
    } finally {
      V !== null && Q.types !== null && (V.types = Q.types), F.T = V;
    }
  }
  function He(S) {
    var V = F.T;
    if (V !== null) {
      var Q = V.types;
      Q === null ? V.types = [S] : Q.indexOf(S) === -1 && Q.push(S);
    } else Oe(He.bind(null, S));
  }
  var et = {
    map: Y,
    forEach: function(S, V, Q) {
      Y(
        S,
        function() {
          V.apply(this, arguments);
        },
        Q
      );
    },
    count: function(S) {
      var V = 0;
      return Y(S, function() {
        V++;
      }), V;
    },
    toArray: function(S) {
      return Y(S, function(V) {
        return V;
      }) || [];
    },
    only: function(S) {
      if (!oe(S))
        throw Error(
          "React.Children.only expected to receive a single React element child."
        );
      return S;
    }
  };
  return Re.Activity = x, Re.Children = et, Re.Component = I, Re.Fragment = s, Re.Profiler = d, Re.PureComponent = X, Re.StrictMode = o, Re.Suspense = y, Re.ViewTransition = C, Re.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = F, Re.__COMPILER_RUNTIME = {
    __proto__: null,
    c: function(S) {
      return F.H.useMemoCache(S);
    }
  }, Re.addTransitionType = He, Re.cache = function(S) {
    return function() {
      return S.apply(null, arguments);
    };
  }, Re.cacheSignal = function() {
    return null;
  }, Re.cloneElement = function(S, V, Q) {
    if (S == null)
      throw Error(
        "The argument must be a React element, but you passed " + S + "."
      );
    var re = H({}, S.props), ge = S.key;
    if (V != null)
      for (_e in V.key !== void 0 && (ge = "" + V.key), V)
        !ne.call(V, _e) || _e === "key" || _e === "__self" || _e === "__source" || _e === "ref" && V.ref === void 0 || (re[_e] = V[_e]);
    var _e = arguments.length - 2;
    if (_e === 1) re.children = Q;
    else if (1 < _e) {
      for (var Te = Array(_e), ee = 0; ee < _e; ee++)
        Te[ee] = arguments[ee + 2];
      re.children = Te;
    }
    return de(S.type, ge, re);
  }, Re.createContext = function(S) {
    return S = {
      $$typeof: m,
      _currentValue: S,
      _currentValue2: S,
      _threadCount: 0,
      Provider: null,
      Consumer: null
    }, S.Provider = S, S.Consumer = {
      $$typeof: f,
      _context: S
    }, S;
  }, Re.createElement = function(S, V, Q) {
    var re, ge = {}, _e = null;
    if (V != null)
      for (re in V.key !== void 0 && (_e = "" + V.key), V)
        ne.call(V, re) && re !== "key" && re !== "__self" && re !== "__source" && (ge[re] = V[re]);
    var Te = arguments.length - 2;
    if (Te === 1) ge.children = Q;
    else if (1 < Te) {
      for (var ee = Array(Te), ce = 0; ce < Te; ce++)
        ee[ce] = arguments[ce + 2];
      ge.children = ee;
    }
    if (S && S.defaultProps)
      for (re in Te = S.defaultProps, Te)
        ge[re] === void 0 && (ge[re] = Te[re]);
    return de(S, _e, ge);
  }, Re.createRef = function() {
    return { current: null };
  }, Re.forwardRef = function(S) {
    return { $$typeof: h, render: S };
  }, Re.isValidElement = oe, Re.lazy = function(S) {
    return {
      $$typeof: _,
      _payload: { _status: -1, _result: S },
      _init: le
    };
  }, Re.memo = function(S, V) {
    return {
      $$typeof: b,
      type: S,
      compare: V === void 0 ? null : V
    };
  }, Re.startTransition = Oe, Re.unstable_useCacheRefresh = function() {
    return F.H.useCacheRefresh();
  }, Re.use = function(S) {
    return F.H.use(S);
  }, Re.useActionState = function(S, V, Q) {
    return F.H.useActionState(S, V, Q);
  }, Re.useCallback = function(S, V) {
    return F.H.useCallback(S, V);
  }, Re.useContext = function(S) {
    return F.H.useContext(S);
  }, Re.useDebugValue = function() {
  }, Re.useDeferredValue = function(S, V) {
    return F.H.useDeferredValue(S, V);
  }, Re.useEffect = function(S, V) {
    return F.H.useEffect(S, V);
  }, Re.useEffectEvent = function(S) {
    return F.H.useEffectEvent(S);
  }, Re.useId = function() {
    return F.H.useId();
  }, Re.useImperativeHandle = function(S, V, Q) {
    return F.H.useImperativeHandle(S, V, Q);
  }, Re.useInsertionEffect = function(S, V) {
    return F.H.useInsertionEffect(S, V);
  }, Re.useLayoutEffect = function(S, V) {
    return F.H.useLayoutEffect(S, V);
  }, Re.useMemo = function(S, V) {
    return F.H.useMemo(S, V);
  }, Re.useOptimistic = function(S, V) {
    return F.H.useOptimistic(S, V);
  }, Re.useReducer = function(S, V, Q) {
    return F.H.useReducer(S, V, Q);
  }, Re.useRef = function(S) {
    return F.H.useRef(S);
  }, Re.useState = function(S) {
    return F.H.useState(S);
  }, Re.useSyncExternalStore = function(S, V, Q) {
    return F.H.useSyncExternalStore(
      S,
      V,
      Q
    );
  }, Re.useTransition = function() {
    return F.H.useTransition();
  }, Re.version = "19.3.1", Re;
}
var nx;
function im() {
  return nx || (nx = 1, Yf.exports = t1()), Yf.exports;
}
var Xf = { exports: {} }, Ut = {};
/**
 * @license React
 * react-dom.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var ax;
function i1() {
  if (ax) return Ut;
  ax = 1;
  var i = im();
  function a(_) {
    var x = "https://react.dev/errors/" + _;
    if (1 < arguments.length) {
      x += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var C = 2; C < arguments.length; C++)
        x += "&args[]=" + encodeURIComponent(arguments[C]);
    }
    return "Minified React error #" + _ + "; visit " + x + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function s() {
  }
  var o = {
    d: {
      f: s,
      r: function() {
        throw Error(a(522));
      },
      D: s,
      C: s,
      L: s,
      m: s,
      X: s,
      S: s,
      M: s
    },
    p: 0,
    findDOMNode: null
  }, d = Symbol.for("react.portal"), f = Symbol.for("react.recoverable"), m = Symbol.for("react.optimistic_key");
  function h(_, x, C) {
    var R = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
    return {
      $$typeof: d,
      key: R == null ? null : R === m ? m : "" + R,
      children: _,
      containerInfo: x,
      implementation: C
    };
  }
  var y = i.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  function b(_, x) {
    if (_ === "font") return "";
    if (typeof x == "string")
      return x === "use-credentials" ? x : "";
  }
  return Ut.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = o, Ut.browser = function(_) {
    return { $$typeof: f, _reason: _ };
  }, Ut.createPortal = function(_, x) {
    var C = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
    if (!x || x.nodeType !== 1 && x.nodeType !== 9 && x.nodeType !== 11)
      throw Error(a(299));
    return h(_, x, null, C);
  }, Ut.flushSync = function(_) {
    var x = y.T, C = o.p;
    try {
      if (y.T = null, o.p = 2, _) return _();
    } finally {
      y.T = x, o.p = C, o.d.f();
    }
  }, Ut.preconnect = function(_, x) {
    typeof _ == "string" && (x ? (x = x.crossOrigin, x = typeof x == "string" ? x === "use-credentials" ? x : "" : void 0) : x = null, o.d.C(_, x));
  }, Ut.prefetchDNS = function(_) {
    typeof _ == "string" && o.d.D(_);
  }, Ut.preinit = function(_, x) {
    if (typeof _ == "string" && x && typeof x.as == "string") {
      var C = x.as, R = b(C, x.crossOrigin), z = typeof x.integrity == "string" ? x.integrity : void 0, w = typeof x.fetchPriority == "string" ? x.fetchPriority : void 0;
      C === "style" ? o.d.S(
        _,
        typeof x.precedence == "string" ? x.precedence : void 0,
        {
          crossOrigin: R,
          integrity: z,
          fetchPriority: w
        }
      ) : C === "script" && o.d.X(_, {
        crossOrigin: R,
        integrity: z,
        fetchPriority: w,
        nonce: typeof x.nonce == "string" ? x.nonce : void 0
      });
    }
  }, Ut.preinitModule = function(_, x) {
    if (typeof _ == "string")
      if (typeof x == "object" && x !== null) {
        if (x.as == null || x.as === "script") {
          var C = b(
            x.as,
            x.crossOrigin
          );
          o.d.M(_, {
            crossOrigin: C,
            integrity: typeof x.integrity == "string" ? x.integrity : void 0,
            nonce: typeof x.nonce == "string" ? x.nonce : void 0,
            fetchPriority: typeof x.fetchPriority == "string" ? x.fetchPriority : void 0
          });
        }
      } else x == null && o.d.M(_);
  }, Ut.preload = function(_, x) {
    if (typeof _ == "string" && typeof x == "object" && x !== null && typeof x.as == "string") {
      var C = x.as, R = b(C, x.crossOrigin);
      o.d.L(_, C, {
        crossOrigin: R,
        integrity: typeof x.integrity == "string" ? x.integrity : void 0,
        nonce: typeof x.nonce == "string" ? x.nonce : void 0,
        type: typeof x.type == "string" ? x.type : void 0,
        fetchPriority: typeof x.fetchPriority == "string" ? x.fetchPriority : void 0,
        referrerPolicy: typeof x.referrerPolicy == "string" ? x.referrerPolicy : void 0,
        imageSrcSet: typeof x.imageSrcSet == "string" ? x.imageSrcSet : void 0,
        imageSizes: typeof x.imageSizes == "string" ? x.imageSizes : void 0,
        media: typeof x.media == "string" ? x.media : void 0
      });
    }
  }, Ut.preloadModule = function(_, x) {
    if (typeof _ == "string")
      if (x) {
        var C = b(x.as, x.crossOrigin);
        o.d.m(_, {
          as: typeof x.as == "string" && x.as !== "script" ? x.as : void 0,
          crossOrigin: C,
          integrity: typeof x.integrity == "string" ? x.integrity : void 0,
          nonce: typeof x.nonce == "string" ? x.nonce : void 0,
          fetchPriority: typeof x.fetchPriority == "string" ? x.fetchPriority : void 0
        });
      } else o.d.m(_);
  }, Ut.requestFormReset = function(_) {
    o.d.r(_);
  }, Ut.unstable_batchedUpdates = function(_, x) {
    return _(x);
  }, Ut.useFormState = function(_, x, C) {
    return y.H.useFormState(_, x, C);
  }, Ut.useFormStatus = function() {
    return y.H.useHostTransitionStatus();
  }, Ut.version = "19.3.1", Ut;
}
var rx;
function cb() {
  if (rx) return Xf.exports;
  rx = 1;
  function i() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(i);
      } catch (a) {
        console.error(a);
      }
  }
  return i(), Xf.exports = i1(), Xf.exports;
}
/**
 * @license React
 * react-dom-client.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var sx;
function n1() {
  if (sx) return jl;
  sx = 1;
  var i = e1(), a = im(), s = cb();
  function o(e) {
    var t = "https://react.dev/errors/" + e;
    if (1 < arguments.length) {
      t += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var n = 2; n < arguments.length; n++)
        t += "&args[]=" + encodeURIComponent(arguments[n]);
    }
    return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function d(e) {
    return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11);
  }
  function f(e) {
    for (var t = e, n = t; n && !n.alternate; )
      t = n, (t.flags & 4098) !== 0 && (e = t.return), n = t.return;
    for (; t.return; ) t = t.return;
    return t.tag === 3 ? e : null;
  }
  function m(e) {
    if (e.tag === 13) {
      var t = e.memoizedState;
      if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
    }
    return null;
  }
  function h(e) {
    if (e.tag === 31) {
      var t = e.memoizedState;
      if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
    }
    return null;
  }
  function y(e) {
    if (f(e) !== e)
      throw Error(o(188));
  }
  function b(e) {
    var t = e.alternate;
    if (!t) {
      if (t = f(e), t === null) throw Error(o(188));
      return t !== e ? null : e;
    }
    for (var n = e, r = t; ; ) {
      var c = n.return;
      if (c === null) break;
      var u = c.alternate;
      if (u === null) {
        if (r = c.return, r !== null) {
          n = r;
          continue;
        }
        break;
      }
      if (c.child === u.child) {
        for (u = c.child; u; ) {
          if (u === n) return y(c), e;
          if (u === r) return y(c), t;
          u = u.sibling;
        }
        throw Error(o(188));
      }
      if (n.return !== r.return) n = c, r = u;
      else {
        for (var p = !1, v = c.child; v; ) {
          if (v === n) {
            p = !0, n = c, r = u;
            break;
          }
          if (v === r) {
            p = !0, r = c, n = u;
            break;
          }
          v = v.sibling;
        }
        if (!p) {
          for (v = u.child; v; ) {
            if (v === n) {
              p = !0, n = u, r = c;
              break;
            }
            if (v === r) {
              p = !0, r = u, n = c;
              break;
            }
            v = v.sibling;
          }
          if (!p) throw Error(o(189));
        }
      }
      if (n.alternate !== r) throw Error(o(190));
    }
    if (n.tag !== 3) throw Error(o(188));
    return n.stateNode.current === n ? e : t;
  }
  function _(e) {
    var t = e.tag;
    if (t === 5 || t === 26 || t === 27 || t === 6) return e;
    for (e = e.child; e !== null; ) {
      if (t = _(e), t !== null) return t;
      e = e.sibling;
    }
    return null;
  }
  function x(e, t, n, r, c, u) {
    for (; e !== null; ) {
      if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && n(e, r, c, u) || (e.tag !== 22 || e.memoizedState === null) && (t || e.tag !== 5 && e.tag !== 27) && x(
        e.child,
        t,
        n,
        r,
        c,
        u
      ))
        return !0;
      e = e.sibling;
    }
    return !1;
  }
  function C(e) {
    for (e = e.return; e !== null; ) {
      if (e.tag === 3 || e.tag === 5 || e.tag === 27) return e;
      e = e.return;
    }
    return null;
  }
  function R(e) {
    var t = !1;
    for (e = e.return; e !== null && (e.tag === 4 && (t = !0), !(e.tag === 3 || e.tag === 5 || e.tag === 27)); )
      e = e.return;
    return t;
  }
  function z(e) {
    var t = [null, null], n = C(e);
    return n === null || w(
      t,
      e,
      n.child,
      { foundSelf: !1 }
    ), t;
  }
  function w(e, t, n, r) {
    for (; n !== null; ) {
      if (n === t) r.foundSelf = !0;
      else if (n.tag === 5 || n.tag === 27 || n.tag === 6) {
        if (r.foundSelf) return e[1] = n, !0;
        e[0] = n;
      } else if ((n.tag !== 22 || n.memoizedState === null) && w(
        e,
        t,
        n.child,
        r
      ))
        return !0;
      n = n.sibling;
    }
    return !1;
  }
  function H(e) {
    switch (e.tag) {
      case 5:
      case 27:
      case 6:
        return e.stateNode;
      case 3:
        return e.stateNode.containerInfo;
      default:
        throw Error(o(559));
    }
  }
  var A = null, I = null;
  function O(e, t, n) {
    return e === n ? !0 : e === t ? (A = e, !0) : !1;
  }
  function X(e, t, n) {
    return e === n ? (I = e, !1) : e === t ? (I !== null && (A = e), !0) : !1;
  }
  function T(e) {
    if (e === null) return null;
    do
      e = e === null ? null : e.return;
    while (e && e.tag !== 5 && e.tag !== 27 && e.tag !== 3);
    return e || null;
  }
  function q(e, t, n) {
    for (var r = 0, c = e; c; c = n(c)) r++;
    c = 0;
    for (var u = t; u; u = n(u)) c++;
    for (; 0 < r - c; ) e = n(e), r--;
    for (; 0 < c - r; ) t = n(t), c--;
    for (; r--; ) {
      if (e === t || t !== null && e === t.alternate)
        return e;
      e = n(e), t = n(t);
    }
    return null;
  }
  var P = Object.assign, F = Symbol.for("react.element"), ne = Symbol.for("react.transitional.element"), de = Symbol.for("react.portal"), ve = Symbol.for("react.fragment"), oe = Symbol.for("react.strict_mode"), Se = Symbol.for("react.profiler"), Ee = Symbol.for("react.consumer"), we = Symbol.for("react.context"), J = Symbol.for("react.forward_ref"), D = Symbol.for("react.suspense"), Y = Symbol.for("react.suspense_list"), le = Symbol.for("react.memo"), pe = Symbol.for("react.lazy"), Oe = Symbol.for("react.activity"), He = Symbol.for("react.legacy_hidden"), et = Symbol.for("react.memo_cache_sentinel"), S = Symbol.for("react.view_transition"), V = Symbol.for("react.recoverable"), Q = Symbol.iterator;
  function re(e) {
    return e === null || typeof e != "object" ? null : (e = Q && e[Q] || e["@@iterator"], typeof e == "function" ? e : null);
  }
  var ge = Symbol.for("react.client.reference");
  function _e(e) {
    if (e == null) return null;
    if (typeof e == "function")
      return e.$$typeof === ge ? null : e.displayName || e.name || null;
    if (typeof e == "string") return e;
    switch (e) {
      case ve:
        return "Fragment";
      case Se:
        return "Profiler";
      case oe:
        return "StrictMode";
      case D:
        return "Suspense";
      case Y:
        return "SuspenseList";
      case Oe:
        return "Activity";
      case S:
        return "ViewTransition";
    }
    if (typeof e == "object")
      switch (e.$$typeof) {
        case de:
          return "Portal";
        case we:
          return e.displayName || "Context";
        case Ee:
          return (e._context.displayName || "Context") + ".Consumer";
        case J:
          var t = e.render;
          return e = e.displayName, e || (e = t.displayName || t.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
        case le:
          return t = e.displayName || null, t !== null ? t : _e(e.type) || "Memo";
        case pe:
          t = e._payload, e = e._init;
          try {
            return _e(e(t));
          } catch {
          }
      }
    return null;
  }
  var Te = Array.isArray, ee = a.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, ce = s.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, Ze = {
    pending: !1,
    data: null,
    method: null,
    action: null
  }, Dt = [], W = -1;
  function xe(e) {
    return { current: e };
  }
  function te(e) {
    0 > W || (e.current = Dt[W], Dt[W] = null, W--);
  }
  function ae(e, t) {
    W++, Dt[W] = e.current, e.current = t;
  }
  var tt = xe(null), Lt = xe(null), Vt = xe(null), Gi = xe(null);
  function Oi(e, t) {
    switch (ae(Vt, t), ae(Lt, e), ae(tt, null), t.nodeType) {
      case 9:
      case 11:
        e = (e = t.documentElement) && (e = e.namespaceURI) ? lv(e) : 0;
        break;
      default:
        if (e = t.tagName, t = t.namespaceURI)
          t = lv(t), e = ov(t, e);
        else
          switch (e) {
            case "svg":
              e = 1;
              break;
            case "math":
              e = 2;
              break;
            default:
              e = 0;
          }
    }
    te(tt), ae(tt, e);
  }
  function ie() {
    te(tt), te(Lt), te(Vt);
  }
  function Me(e) {
    var t = e.memoizedState;
    t !== null && (as._currentValue = t.memoizedState, ae(Gi, e)), t = tt.current;
    var n = ov(t, e.type);
    t !== n && (ae(Lt, e), ae(tt, n));
  }
  function gt(e) {
    Lt.current === e && (te(tt), te(Lt)), Gi.current === e && (te(Gi), as._currentValue = Ze);
  }
  var ai, mr;
  function hi(e) {
    if (ai === void 0)
      try {
        throw Error();
      } catch (n) {
        var t = n.stack.trim().match(/\n( *(at )?)/);
        ai = t && t[1] || "", mr = -1 < n.stack.indexOf(`
    at`) ? " (<anonymous>)" : -1 < n.stack.indexOf("@") ? "@unknown:0:0" : "";
      }
    return `
` + ai + e + mr;
  }
  var js = !1;
  function gr(e, t) {
    if (!e || js) return "";
    js = !0;
    var n = Error.prepareStackTrace;
    Error.prepareStackTrace = void 0;
    try {
      var r = {
        DetermineComponentFrameRoot: function() {
          try {
            if (t) {
              var $ = function() {
                throw Error();
              };
              if (Object.defineProperty($.prototype, "props", {
                set: function() {
                  throw Error();
                }
              }), typeof Reflect == "object" && Reflect.construct) {
                try {
                  Reflect.construct($, []);
                } catch (se) {
                  var N = se;
                }
                Reflect.construct(e, [], $);
              } else {
                try {
                  $.call();
                } catch (se) {
                  N = se;
                }
                $ = !1;
                try {
                  var L = Object.getOwnPropertyDescriptor(
                    e.prototype,
                    "props"
                  );
                  Object.defineProperty(e.prototype, "props", {
                    configurable: !0,
                    set: function() {
                      throw Error();
                    }
                  }), $ = !0, new e();
                } finally {
                  $ && (L !== void 0 ? Object.defineProperty(e.prototype, "props", L) : delete e.prototype.props);
                }
              }
            } else {
              try {
                throw Error();
              } catch (se) {
                N = se;
              }
              ($ = e()) && typeof $.catch == "function" && $.catch(function() {
              });
            }
          } catch (se) {
            if (se && N && typeof se.stack == "string")
              return [se.stack, N.stack];
          }
          return [null, null];
        }
      };
      r.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
      var c = Object.getOwnPropertyDescriptor(
        r.DetermineComponentFrameRoot,
        "name"
      );
      c && c.configurable && Object.defineProperty(
        r.DetermineComponentFrameRoot,
        "name",
        { value: "DetermineComponentFrameRoot" }
      );
      var u = r.DetermineComponentFrameRoot(), p = u[0], v = u[1];
      if (p && v) {
        var j = p.split(`
`), k = v.split(`
`);
        for (c = r = 0; r < j.length && !j[r].includes("DetermineComponentFrameRoot"); )
          r++;
        for (; c < k.length && !k[c].includes(
          "DetermineComponentFrameRoot"
        ); )
          c++;
        if (r === j.length || c === k.length)
          for (r = j.length - 1, c = k.length - 1; 1 <= r && 0 <= c && j[r] !== k[c]; )
            c--;
        for (; 1 <= r && 0 <= c; r--, c--)
          if (j[r] !== k[c]) {
            if (r !== 1 || c !== 1)
              do
                if (r--, c--, 0 > c || j[r] !== k[c]) {
                  var B = `
` + j[r].replace(" at new ", " at ");
                  return e.displayName && B.includes("<anonymous>") && (B = B.replace("<anonymous>", e.displayName)), B;
                }
              while (1 <= r && 0 <= c);
            break;
          }
      }
    } finally {
      js = !1, Error.prepareStackTrace = n;
    }
    return (n = e ? e.displayName || e.name : "") ? hi(n) : "";
  }
  function ws(e, t) {
    switch (e.tag) {
      case 26:
      case 27:
      case 5:
        return hi(e.type);
      case 16:
        return hi("Lazy");
      case 13:
        return e.child !== t && t !== null ? hi("Suspense Fallback") : hi("Suspense");
      case 19:
        return hi("SuspenseList");
      case 0:
      case 15:
        return gr(e.type, !1);
      case 11:
        return gr(e.type.render, !1);
      case 1:
        return gr(e.type, !0);
      case 31:
        return hi("Activity");
      case 30:
        return hi("ViewTransition");
      default:
        return "";
    }
  }
  function Rs(e) {
    try {
      var t = "", n = null;
      do
        t += ws(e, n), n = e, e = e.return;
      while (e);
      return t;
    } catch (r) {
      return `
Error generating stack: ` + r.message + `
` + r.stack;
    }
  }
  var As = Object.prototype.hasOwnProperty, Aa = i.unstable_scheduleCallback, Es = i.unstable_cancelCallback, mu = i.unstable_shouldYield, Ea = i.unstable_requestPaint, Z = i.unstable_now, Be = i.unstable_getCurrentPriorityLevel, yi = i.unstable_ImmediatePriority, Ta = i.unstable_UserBlockingPriority, hr = i.unstable_NormalPriority, Ts = i.unstable_LowPriority, yr = i.unstable_IdlePriority, gu = i.log, Fl = i.unstable_setDisableYieldValue, Ds = null, ri = null;
  function Pn(e) {
    if (typeof gu == "function" && Fl(e), ri && typeof ri.setStrictMode == "function")
      try {
        ri.setStrictMode(Ds, e);
      } catch {
      }
  }
  var si = Math.clz32 ? Math.clz32 : oS, sS = Math.log, lS = Math.LN2;
  function oS(e) {
    return e >>>= 0, e === 0 ? 32 : 31 - (sS(e) / lS | 0) | 0;
  }
  var ql = 256, Gl = 262144, Kl = 4194304;
  function Da(e) {
    var t = e & 42;
    if (t !== 0) return t;
    switch (e & -e) {
      case 1:
        return 1;
      case 2:
        return 2;
      case 4:
        return 4;
      case 8:
        return 8;
      case 16:
        return 16;
      case 32:
        return 32;
      case 64:
        return 64;
      case 128:
        return 128;
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
        return e & -e;
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return e & 3932160;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        return e & 62914560;
      case 67108864:
        return 67108864;
      case 134217728:
        return 134217728;
      case 268435456:
        return 268435456;
      case 536870912:
        return 536870912;
      case 1073741824:
        return 0;
      default:
        return e;
    }
  }
  function $l(e, t, n) {
    var r = e.pendingLanes;
    if (r === 0) return 0;
    var c = 0, u = e.suspendedLanes, p = e.pingedLanes;
    e = e.warmLanes;
    var v = r & 134217727;
    return v !== 0 ? (r = v & ~u, r !== 0 ? c = Da(r) : (p &= v, p !== 0 ? c = Da(p) : n || (n = v & ~e, n !== 0 && (c = Da(n))))) : (v = r & ~u, v !== 0 ? c = Da(v) : p !== 0 ? c = Da(p) : n || (n = r & ~e, n !== 0 && (c = Da(n)))), c === 0 ? 0 : t !== 0 && t !== c && (t & u) === 0 && (u = c & -c, n = t & -t, u >= n || u === 32 && (n & 4194048) !== 0) ? t : c;
  }
  function zs(e, t) {
    return (e.pendingLanes & ~(e.suspendedLanes & ~e.pingedLanes) & t) === 0;
  }
  function Om(e, t) {
    (t & 8) !== 0 && (t |= t & 32);
    var n = e.entangledLanes;
    if (n !== 0)
      for (e = e.entanglements, n &= t; 0 < n; ) {
        var r = 31 - si(n), c = 1 << r;
        t |= e[r], n &= ~c;
      }
    return t;
  }
  function cS(e, t) {
    switch (e) {
      case 1:
      case 2:
      case 4:
      case 8:
      case 64:
        return t + 250;
      case 16:
      case 32:
      case 128:
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return t + 5e3;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        return -1;
      case 67108864:
      case 134217728:
      case 268435456:
      case 536870912:
      case 1073741824:
        return -1;
      default:
        return -1;
    }
  }
  function Mm() {
    var e = Kl;
    return Kl <<= 1, (Kl & 62914560) === 0 && (Kl = 4194304), e;
  }
  function hu(e) {
    for (var t = [], n = 0; 31 > n; n++) t.push(e);
    return t;
  }
  function Ns(e, t) {
    e.pendingLanes |= t, t !== 268435456 && (e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0);
  }
  function uS(e, t, n, r, c, u) {
    var p = e.pendingLanes;
    e.pendingLanes = n, e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0, e.expiredLanes &= n, e.entangledLanes &= n, e.errorRecoveryDisabledLanes &= n, e.shellSuspendCounter = 0;
    var v = e.entanglements, j = e.expirationTimes, k = e.hiddenUpdates;
    for (n = p & ~n; 0 < n; ) {
      var B = 31 - si(n), $ = 1 << B;
      v[B] = 0, j[B] = -1;
      var N = k[B];
      if (N !== null)
        for (k[B] = null, B = 0; B < N.length; B++) {
          var L = N[B];
          L !== null && (L.lane &= -536870913);
        }
      n &= ~$;
    }
    r !== 0 && km(e, r, 0), u !== 0 && c === 0 && e.tag !== 0 && (e.suspendedLanes |= u & ~(p & ~t));
  }
  function km(e, t, n) {
    e.pendingLanes |= t, e.suspendedLanes &= ~t;
    var r = 31 - si(t);
    e.entangledLanes |= t, e.entanglements[r] = e.entanglements[r] | 1073741824 | n & 261930;
  }
  function Hm(e, t) {
    var n = e.entangledLanes |= t;
    for (e = e.entanglements; n; ) {
      var r = 31 - si(n), c = 1 << r;
      c & t | e[r] & t && (e[r] |= t), n &= ~c;
    }
  }
  function Um(e, t) {
    var n = t & -t;
    return n = (n & 42) !== 0 ? 1 : yu(n), (n & (e.suspendedLanes | t)) !== 0 ? 0 : n;
  }
  function yu(e) {
    switch (e) {
      case 2:
        e = 1;
        break;
      case 8:
        e = 4;
        break;
      case 32:
        e = 16;
        break;
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        e = 128;
        break;
      case 268435456:
        e = 134217728;
        break;
      default:
        e = 0;
    }
    return e;
  }
  function vu(e) {
    return e &= -e, 2 < e ? 8 < e ? (e & 134217727) !== 0 ? 32 : 268435456 : 8 : 2;
  }
  function Im() {
    var e = ce.p;
    return e !== 0 ? e : (e = window.event, e === void 0 ? 32 : Gv(e.type));
  }
  function Lm(e, t) {
    var n = ce.p;
    try {
      return ce.p = e, t();
    } finally {
      ce.p = n;
    }
  }
  var pn = Math.random().toString(36).slice(2), zt = "__reactFiber$" + pn, Xt = "__reactProps$" + pn, vr = "__reactContainer$" + pn, Pm = "__reactEvents$" + pn, dS = "__reactListeners$" + pn, fS = "__reactHandles$" + pn, Bm = "__reactResources$" + pn, Os = "__reactMarker$" + pn, Yl = "__reactLoad$" + pn;
  function Xl(e) {
    delete e[zt], delete e[Xt], delete e[dS], delete e[fS];
  }
  function za(e) {
    var t;
    if (t = e[zt]) return t;
    for (var n = e.parentNode; n; ) {
      if (t = n[vr] || n[zt]) {
        if (n = t.alternate, t.child !== null || n !== null && n.child !== null)
          for (e = wv(e); e !== null; ) {
            if (n = e[zt]) return n;
            e = wv(e);
          }
        return t;
      }
      e = n, n = e.parentNode;
    }
    return null;
  }
  function xr(e) {
    if (e = e[zt] || e[vr]) {
      var t = e.tag;
      if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3)
        return e;
    }
    return null;
  }
  function Ms(e) {
    var t = e.tag;
    if (t === 5 || t === 26 || t === 27 || t === 6) return e.stateNode;
    throw Error(o(33));
  }
  function br(e) {
    var t = e[Bm];
    return t || (t = e[Bm] = { hoistableStyles: /* @__PURE__ */ new Map(), hoistableScripts: /* @__PURE__ */ new Map() }), t;
  }
  function jt(e) {
    e[Os] = !0;
  }
  function Vm(e) {
    e[Yl] = void 0;
  }
  var Fm = /* @__PURE__ */ new Set(), qm = {};
  function Na(e, t) {
    Sr(e, t), Sr(e + "Capture", t);
  }
  function Sr(e, t) {
    for (qm[e] = t, e = 0; e < t.length; e++)
      Fm.add(t[e]);
  }
  var pS = RegExp(
    "^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"
  ), Gm = {}, Km = {};
  function mS(e) {
    return As.call(Km, e) ? !0 : As.call(Gm, e) ? !1 : pS.test(e) ? Km[e] = !0 : (Gm[e] = !0, !1);
  }
  var Fe = !1;
  function $m() {
    var e = Fe;
    return Fe = !1, e;
  }
  function Zl(e, t, n) {
    if (mS(t))
      if (n === null) e.removeAttribute(t);
      else {
        switch (typeof n) {
          case "undefined":
          case "function":
          case "symbol":
            e.removeAttribute(t);
            return;
          case "boolean":
            var r = t.toLowerCase().slice(0, 5);
            if (r !== "data-" && r !== "aria-") {
              e.removeAttribute(t);
              return;
            }
        }
        e.setAttribute(t, n);
      }
  }
  function Ql(e, t, n) {
    if (n === null) e.removeAttribute(t);
    else {
      switch (typeof n) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          e.removeAttribute(t);
          return;
      }
      e.setAttribute(t, n);
    }
  }
  function mn(e, t, n, r) {
    if (r === null) e.removeAttribute(n);
    else {
      switch (typeof r) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          e.removeAttribute(n);
          return;
      }
      e.setAttributeNS(t, n, r);
    }
  }
  function li(e) {
    switch (typeof e) {
      case "bigint":
      case "boolean":
      case "number":
      case "string":
      case "undefined":
        return e;
      case "object":
        return e;
      default:
        return "";
    }
  }
  function Ym(e) {
    var t = e.type;
    return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
  }
  function gS(e, t, n) {
    var r = Object.getOwnPropertyDescriptor(
      e.constructor.prototype,
      t
    );
    if (!e.hasOwnProperty(t) && typeof r < "u" && typeof r.get == "function" && typeof r.set == "function") {
      var c = r.get, u = r.set;
      return Object.defineProperty(e, t, {
        configurable: !0,
        get: function() {
          return c.call(this);
        },
        set: function(p) {
          n = "" + p, u.call(this, p);
        }
      }), Object.defineProperty(e, t, {
        enumerable: r.enumerable
      }), {
        getValue: function() {
          return n;
        },
        setValue: function(p) {
          n = "" + p;
        },
        stopTracking: function() {
          e._valueTracker = null, delete e[t];
        }
      };
    }
  }
  function xu(e) {
    if (!e._valueTracker) {
      var t = Ym(e) ? "checked" : "value";
      e._valueTracker = gS(
        e,
        t,
        "" + e[t]
      );
    }
  }
  function Xm(e) {
    if (!e) return !1;
    var t = e._valueTracker;
    if (!t) return !0;
    var n = t.getValue(), r = "";
    return e && (r = Ym(e) ? e.checked ? "true" : "false" : e.value), e = r, e !== n ? (t.setValue(e), !0) : !1;
  }
  var hS = /[\n"\\]/g;
  function vi(e) {
    return e.replace(
      hS,
      function(t) {
        return "\\" + t.charCodeAt(0).toString(16) + " ";
      }
    );
  }
  function bu(e, t, n, r, c, u, p, v) {
    e.name = "", p != null && typeof p != "function" && typeof p != "symbol" && typeof p != "boolean" ? e.type = p : e.removeAttribute("type"), t != null ? p === "number" ? (t === 0 && e.value === "" || e.value != t) && (e.value = "" + li(t)) : e.value !== "" + li(t) && (e.value = "" + li(t)) : p !== "submit" && p !== "reset" || e.removeAttribute("value"), t != null ? p === "number" && e.value == t ? Su(e, li(e.value)) : Su(e, li(t)) : n != null ? Su(e, li(n)) : r != null && e.removeAttribute("value"), c == null && u != null && (e.defaultChecked = !!u), c != null && (e.checked = c && typeof c != "function" && typeof c != "symbol"), v != null && typeof v != "function" && typeof v != "symbol" && typeof v != "boolean" ? e.name = "" + li(v) : e.removeAttribute("name");
  }
  function Zm(e, t, n, r, c, u, p, v) {
    if (u != null && typeof u != "function" && typeof u != "symbol" && typeof u != "boolean" && (e.type = u), t != null || n != null) {
      if (!(u !== "submit" && u !== "reset" || t != null)) {
        xu(e);
        return;
      }
      n = n != null ? "" + li(n) : "", t = t != null ? "" + li(t) : n, v || t === e.value || (e.value = t), e.defaultValue = t;
    }
    r = r ?? c, r = typeof r != "function" && typeof r != "symbol" && !!r, e.checked = v ? e.checked : !!r, e.defaultChecked = !!r, p != null && typeof p != "function" && typeof p != "symbol" && typeof p != "boolean" && (e.name = p), xu(e);
  }
  function Su(e, t) {
    e.defaultValue !== "" + t && (e.defaultValue = "" + t);
  }
  function _r(e, t, n, r) {
    if (e = e.options, t) {
      t = {};
      for (var c = 0; c < n.length; c++)
        t["$" + n[c]] = !0;
      for (n = 0; n < e.length; n++)
        c = t.hasOwnProperty("$" + e[n].value), e[n].selected !== c && (e[n].selected = c), c && r && (e[n].defaultSelected = !0);
    } else {
      for (n = "" + li(n), t = null, c = 0; c < e.length; c++) {
        if (e[c].value === n) {
          e[c].selected = !0, r && (e[c].defaultSelected = !0);
          return;
        }
        t !== null || e[c].disabled || (t = e[c]);
      }
      t !== null && (t.selected = !0);
    }
  }
  function Qm(e, t, n) {
    if (t != null && (t = "" + li(t), t !== e.value && (e.value = t), n == null)) {
      e.defaultValue !== t && (e.defaultValue = t);
      return;
    }
    e.defaultValue = n != null ? "" + li(n) : "";
  }
  function Jm(e, t, n, r) {
    if (t == null) {
      if (r != null) {
        if (n != null) throw Error(o(92));
        if (Te(r)) {
          if (1 < r.length) throw Error(o(93));
          r = r[0];
        }
        n = r;
      }
      n == null && (n = ""), t = n;
    }
    n = li(t), e.defaultValue = n, r = e.textContent, r === n && r !== "" && r !== null && (e.value = r), xu(e);
  }
  function Cr(e, t) {
    if (t) {
      var n = e.firstChild;
      if (n && n === e.lastChild && n.nodeType === 3) {
        n.nodeValue = t;
        return;
      }
    }
    e.textContent = t;
  }
  var yS = new Set(
    "animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(
      " "
    )
  );
  function Wm(e, t, n) {
    var r = t.indexOf("--") === 0;
    n == null || typeof n == "boolean" || n === "" ? r ? e.setProperty(t, "") : t === "float" ? e.cssFloat = "" : e[t] = "" : r ? e.setProperty(t, n) : typeof n != "number" || n === 0 || yS.has(t) ? t === "float" ? e.cssFloat = n : e[t] = ("" + n).trim() : e[t] = n + "px";
  }
  function eg(e, t, n) {
    if (t != null && typeof t != "object")
      throw Error(o(62));
    if (e = e.style, n != null) {
      for (var r in n)
        !n.hasOwnProperty(r) || t != null && t.hasOwnProperty(r) || (r.indexOf("--") === 0 ? e.setProperty(r, "") : r === "float" ? e.cssFloat = "" : e[r] = "", Fe = !0);
      for (var c in t)
        r = t[c], t.hasOwnProperty(c) && n[c] !== r && (Wm(e, c, r), Fe = !0);
    } else
      for (var u in t)
        t.hasOwnProperty(u) && Wm(e, u, t[u]);
  }
  function _u(e) {
    if (e.indexOf("-") === -1) return !1;
    switch (e) {
      case "annotation-xml":
      case "color-profile":
      case "font-face":
      case "font-face-src":
      case "font-face-uri":
      case "font-face-format":
      case "font-face-name":
      case "missing-glyph":
        return !1;
      default:
        return !0;
    }
  }
  var vS = /* @__PURE__ */ new Map([
    ["acceptCharset", "accept-charset"],
    ["htmlFor", "for"],
    ["httpEquiv", "http-equiv"],
    ["crossOrigin", "crossorigin"],
    ["accentHeight", "accent-height"],
    ["alignmentBaseline", "alignment-baseline"],
    ["arabicForm", "arabic-form"],
    ["baselineShift", "baseline-shift"],
    ["capHeight", "cap-height"],
    ["clipPath", "clip-path"],
    ["clipRule", "clip-rule"],
    ["colorInterpolation", "color-interpolation"],
    ["colorInterpolationFilters", "color-interpolation-filters"],
    ["colorProfile", "color-profile"],
    ["colorRendering", "color-rendering"],
    ["dominantBaseline", "dominant-baseline"],
    ["enableBackground", "enable-background"],
    ["fillOpacity", "fill-opacity"],
    ["fillRule", "fill-rule"],
    ["floodColor", "flood-color"],
    ["floodOpacity", "flood-opacity"],
    ["fontFamily", "font-family"],
    ["fontSize", "font-size"],
    ["fontSizeAdjust", "font-size-adjust"],
    ["fontStretch", "font-stretch"],
    ["fontStyle", "font-style"],
    ["fontVariant", "font-variant"],
    ["fontWeight", "font-weight"],
    ["glyphName", "glyph-name"],
    ["glyphOrientationHorizontal", "glyph-orientation-horizontal"],
    ["glyphOrientationVertical", "glyph-orientation-vertical"],
    ["horizAdvX", "horiz-adv-x"],
    ["horizOriginX", "horiz-origin-x"],
    ["imageRendering", "image-rendering"],
    ["letterSpacing", "letter-spacing"],
    ["lightingColor", "lighting-color"],
    ["markerEnd", "marker-end"],
    ["markerMid", "marker-mid"],
    ["markerStart", "marker-start"],
    ["maskType", "mask-type"],
    ["overlinePosition", "overline-position"],
    ["overlineThickness", "overline-thickness"],
    ["paintOrder", "paint-order"],
    ["panose-1", "panose-1"],
    ["pointerEvents", "pointer-events"],
    ["renderingIntent", "rendering-intent"],
    ["shapeRendering", "shape-rendering"],
    ["stopColor", "stop-color"],
    ["stopOpacity", "stop-opacity"],
    ["strikethroughPosition", "strikethrough-position"],
    ["strikethroughThickness", "strikethrough-thickness"],
    ["strokeDasharray", "stroke-dasharray"],
    ["strokeDashoffset", "stroke-dashoffset"],
    ["strokeLinecap", "stroke-linecap"],
    ["strokeLinejoin", "stroke-linejoin"],
    ["strokeMiterlimit", "stroke-miterlimit"],
    ["strokeOpacity", "stroke-opacity"],
    ["strokeWidth", "stroke-width"],
    ["textAnchor", "text-anchor"],
    ["textDecoration", "text-decoration"],
    ["textRendering", "text-rendering"],
    ["transformOrigin", "transform-origin"],
    ["underlinePosition", "underline-position"],
    ["underlineThickness", "underline-thickness"],
    ["unicodeBidi", "unicode-bidi"],
    ["unicodeRange", "unicode-range"],
    ["unitsPerEm", "units-per-em"],
    ["vAlphabetic", "v-alphabetic"],
    ["vHanging", "v-hanging"],
    ["vIdeographic", "v-ideographic"],
    ["vMathematical", "v-mathematical"],
    ["vectorEffect", "vector-effect"],
    ["vertAdvY", "vert-adv-y"],
    ["vertOriginX", "vert-origin-x"],
    ["vertOriginY", "vert-origin-y"],
    ["wordSpacing", "word-spacing"],
    ["writingMode", "writing-mode"],
    ["xmlnsXlink", "xmlns:xlink"],
    ["xHeight", "x-height"]
  ]), xS = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
  function Jl(e) {
    return xS.test("" + e) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : e;
  }
  function Ki() {
  }
  var Cu = null;
  function ju(e) {
    return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
  }
  var jr = null, wr = null;
  function tg(e) {
    var t = xr(e);
    if (t && (e = t.stateNode)) {
      var n = e[Xt] || null;
      e: switch (e = t.stateNode, t.type) {
        case "input":
          if (bu(
            e,
            n.value,
            n.defaultValue,
            n.defaultValue,
            n.checked,
            n.defaultChecked,
            n.type,
            n.name
          ), t = n.name, n.type === "radio" && t != null) {
            for (n = e; n.parentNode; ) n = n.parentNode;
            for (n = n.querySelectorAll(
              'input[name="' + vi(
                "" + t
              ) + '"][type="radio"]'
            ), t = 0; t < n.length; t++) {
              var r = n[t];
              if (r !== e && r.form === e.form) {
                var c = r[Xt] || null;
                if (!c) throw Error(o(90));
                bu(
                  r,
                  c.value,
                  c.defaultValue,
                  c.defaultValue,
                  c.checked,
                  c.defaultChecked,
                  c.type,
                  c.name
                );
              }
            }
            for (t = 0; t < n.length; t++)
              r = n[t], r.form === e.form && Xm(r);
          }
          break e;
        case "textarea":
          Qm(e, n.value, n.defaultValue);
          break e;
        case "select":
          t = n.value, t != null && _r(e, !!n.multiple, t, !1);
      }
    }
  }
  var wu = !1;
  function ig(e, t, n) {
    if (wu) return e(t, n);
    wu = !0;
    try {
      var r = e(t);
      return r;
    } finally {
      if (wu = !1, (jr !== null || wr !== null) && (Wo(), jr && (t = jr, e = wr, wr = jr = null, tg(t), e)))
        for (t = 0; t < e.length; t++) tg(e[t]);
    }
  }
  function ks(e, t) {
    var n = e.stateNode;
    if (n === null) return null;
    var r = n[Xt] || null;
    if (r === null) return null;
    n = r[t];
    e: switch (t) {
      case "onClick":
      case "onClickCapture":
      case "onDoubleClick":
      case "onDoubleClickCapture":
      case "onMouseDown":
      case "onMouseDownCapture":
      case "onMouseMove":
      case "onMouseMoveCapture":
      case "onMouseUp":
      case "onMouseUpCapture":
      case "onMouseEnter":
        (r = !r.disabled) || (e = e.type, r = !(e === "button" || e === "input" || e === "select" || e === "textarea")), e = !r;
        break e;
      default:
        e = !1;
    }
    if (e) return null;
    if (n && typeof n != "function")
      throw Error(
        o(231, t, typeof n)
      );
    return n;
  }
  var gn = !(typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u"), Ru = !1;
  if (gn)
    try {
      var Hs = {};
      Object.defineProperty(Hs, "passive", {
        get: function() {
          Ru = !0;
        }
      }), window.addEventListener("test", Hs, Hs), window.removeEventListener("test", Hs, Hs);
    } catch {
      Ru = !1;
    }
  var Bn = null, Au = null, Wl = null;
  function ng() {
    if (Wl) return Wl;
    var e, t = Au, n = t.length, r, c = "value" in Bn ? Bn.value : Bn.textContent, u = c.length;
    for (e = 0; e < n && t[e] === c[e]; e++) ;
    var p = n - e;
    for (r = 1; r <= p && t[n - r] === c[u - r]; r++) ;
    return Wl = c.slice(e, 1 < r ? 1 - r : void 0);
  }
  function eo(e) {
    var t = e.keyCode;
    return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
  }
  function to() {
    return !0;
  }
  function ag() {
    return !1;
  }
  function Ft(e) {
    function t(n, r, c, u, p) {
      this._reactName = n, this._targetInst = c, this.type = r, this.nativeEvent = u, this.target = p, this.currentTarget = null;
      for (var v in e)
        e.hasOwnProperty(v) && (n = e[v], this[v] = n ? n(u) : u[v]);
      return this.isDefaultPrevented = (u.defaultPrevented != null ? u.defaultPrevented : u.returnValue === !1) ? to : ag, this.isPropagationStopped = ag, this;
    }
    return P(t.prototype, {
      preventDefault: function() {
        this.defaultPrevented = !0;
        var n = this.nativeEvent;
        n && (n.preventDefault ? n.preventDefault() : typeof n.returnValue != "unknown" && (n.returnValue = !1), this.isDefaultPrevented = to);
      },
      stopPropagation: function() {
        var n = this.nativeEvent;
        n && (n.stopPropagation ? n.stopPropagation() : typeof n.cancelBubble != "unknown" && (n.cancelBubble = !0), this.isPropagationStopped = to);
      },
      persist: function() {
      },
      isPersistent: to
    }), t;
  }
  var Vn = {
    eventPhase: 0,
    bubbles: 0,
    cancelable: 0,
    timeStamp: function(e) {
      return e.timeStamp || Date.now();
    },
    defaultPrevented: 0,
    isTrusted: 0
  }, io = Ft(Vn), Us = P({}, Vn, { view: 0, detail: 0 }), bS = Ft(Us), Eu, Tu, Is, no = P({}, Us, {
    screenX: 0,
    screenY: 0,
    clientX: 0,
    clientY: 0,
    pageX: 0,
    pageY: 0,
    ctrlKey: 0,
    shiftKey: 0,
    altKey: 0,
    metaKey: 0,
    getModifierState: zu,
    button: 0,
    buttons: 0,
    relatedTarget: function(e) {
      return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
    },
    movementX: function(e) {
      return "movementX" in e ? e.movementX : (e !== Is && (Is && e.type === "mousemove" ? (Eu = e.screenX - Is.screenX, Tu = e.screenY - Is.screenY) : Tu = Eu = 0, Is = e), Eu);
    },
    movementY: function(e) {
      return "movementY" in e ? e.movementY : Tu;
    }
  }), rg = Ft(no), SS = P({}, no, { dataTransfer: 0 }), _S = Ft(SS), CS = P({}, Us, { relatedTarget: 0 }), Du = Ft(CS), jS = P({}, Vn, {
    animationName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), wS = Ft(jS), RS = P({}, Vn, {
    clipboardData: function(e) {
      return "clipboardData" in e ? e.clipboardData : window.clipboardData;
    }
  }), AS = Ft(RS), ES = P({}, Vn, { data: 0 }), sg = Ft(ES), TS = {
    Esc: "Escape",
    Spacebar: " ",
    Left: "ArrowLeft",
    Up: "ArrowUp",
    Right: "ArrowRight",
    Down: "ArrowDown",
    Del: "Delete",
    Win: "OS",
    Menu: "ContextMenu",
    Apps: "ContextMenu",
    Scroll: "ScrollLock",
    MozPrintableKey: "Unidentified"
  }, DS = {
    8: "Backspace",
    9: "Tab",
    12: "Clear",
    13: "Enter",
    16: "Shift",
    17: "Control",
    18: "Alt",
    19: "Pause",
    20: "CapsLock",
    27: "Escape",
    32: " ",
    33: "PageUp",
    34: "PageDown",
    35: "End",
    36: "Home",
    37: "ArrowLeft",
    38: "ArrowUp",
    39: "ArrowRight",
    40: "ArrowDown",
    45: "Insert",
    46: "Delete",
    112: "F1",
    113: "F2",
    114: "F3",
    115: "F4",
    116: "F5",
    117: "F6",
    118: "F7",
    119: "F8",
    120: "F9",
    121: "F10",
    122: "F11",
    123: "F12",
    144: "NumLock",
    145: "ScrollLock",
    224: "Meta"
  }, zS = {
    Alt: "altKey",
    Control: "ctrlKey",
    Meta: "metaKey",
    Shift: "shiftKey"
  };
  function NS(e) {
    var t = this.nativeEvent;
    return t.getModifierState ? t.getModifierState(e) : (e = zS[e]) ? !!t[e] : !1;
  }
  function zu() {
    return NS;
  }
  var OS = P({}, Us, {
    key: function(e) {
      if (e.key) {
        var t = TS[e.key] || e.key;
        if (t !== "Unidentified") return t;
      }
      return e.type === "keypress" ? (e = eo(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? DS[e.keyCode] || "Unidentified" : "";
    },
    code: 0,
    location: 0,
    ctrlKey: 0,
    shiftKey: 0,
    altKey: 0,
    metaKey: 0,
    repeat: 0,
    locale: 0,
    getModifierState: zu,
    charCode: function(e) {
      return e.type === "keypress" ? eo(e) : 0;
    },
    keyCode: function(e) {
      return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
    },
    which: function(e) {
      return e.type === "keypress" ? eo(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
    }
  }), MS = Ft(OS), kS = P({}, no, {
    pointerId: 0,
    width: 0,
    height: 0,
    pressure: 0,
    tangentialPressure: 0,
    tiltX: 0,
    tiltY: 0,
    twist: 0,
    pointerType: 0,
    isPrimary: 0
  }), lg = Ft(kS), HS = P({}, Vn, { submitter: 0 }), US = Ft(HS), IS = P({}, Us, {
    touches: 0,
    targetTouches: 0,
    changedTouches: 0,
    altKey: 0,
    metaKey: 0,
    ctrlKey: 0,
    shiftKey: 0,
    getModifierState: zu
  }), LS = Ft(IS), PS = P({}, Vn, {
    propertyName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), BS = Ft(PS), VS = P({}, no, {
    deltaX: function(e) {
      return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
    },
    deltaY: function(e) {
      return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
    },
    deltaZ: 0,
    deltaMode: 0
  }), FS = Ft(VS), qS = P({}, Vn, {
    newState: 0,
    oldState: 0,
    source: 0
  }), GS = Ft(qS), KS = [9, 13, 27, 32], Nu = gn && "CompositionEvent" in window, Ls = null;
  gn && "documentMode" in document && (Ls = document.documentMode);
  var $S = gn && "TextEvent" in window && !Ls, og = gn && (!Nu || Ls && 8 < Ls && 11 >= Ls), cg = " ", ug = !1;
  function dg(e, t) {
    switch (e) {
      case "keyup":
        return KS.indexOf(t.keyCode) !== -1;
      case "keydown":
        return t.keyCode !== 229;
      case "keypress":
      case "mousedown":
      case "focusout":
        return !0;
      default:
        return !1;
    }
  }
  function fg(e) {
    return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
  }
  var Rr = !1;
  function YS(e, t) {
    switch (e) {
      case "compositionend":
        return fg(t);
      case "keypress":
        return t.which !== 32 ? null : (ug = !0, cg);
      case "textInput":
        return e = t.data, e === cg && ug ? null : e;
      default:
        return null;
    }
  }
  function XS(e, t) {
    if (Rr)
      return e === "compositionend" || !Nu && dg(e, t) ? (e = ng(), Wl = Au = Bn = null, Rr = !1, e) : null;
    switch (e) {
      case "paste":
        return null;
      case "keypress":
        if (!(t.ctrlKey || t.altKey || t.metaKey) || t.ctrlKey && t.altKey) {
          if (t.char && 1 < t.char.length)
            return t.char;
          if (t.which) return String.fromCharCode(t.which);
        }
        return null;
      case "compositionend":
        return og && t.locale !== "ko" ? null : t.data;
      default:
        return null;
    }
  }
  var ZS = {
    color: !0,
    date: !0,
    datetime: !0,
    "datetime-local": !0,
    email: !0,
    month: !0,
    number: !0,
    password: !0,
    range: !0,
    search: !0,
    tel: !0,
    text: !0,
    time: !0,
    url: !0,
    week: !0
  };
  function pg(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t === "input" ? !!ZS[e.type] : t === "textarea";
  }
  function mg(e, t, n, r) {
    jr ? wr ? wr.push(r) : wr = [r] : jr = r, t = rc(t, "onChange"), 0 < t.length && (n = new io(
      "onChange",
      "change",
      null,
      n,
      r
    ), e.push({ event: n, listeners: t }));
  }
  var Ps = null, Bs = null;
  function QS(e) {
    tv(e, 0);
  }
  function ao(e) {
    var t = Ms(e);
    if (Xm(t)) return e;
  }
  function gg(e, t) {
    if (e === "change") return t;
  }
  var hg = !1;
  if (gn) {
    var Ou;
    if (gn) {
      var Mu = "oninput" in document;
      if (!Mu) {
        var yg = document.createElement("div");
        yg.setAttribute("oninput", "return;"), Mu = typeof yg.oninput == "function";
      }
      Ou = Mu;
    } else Ou = !1;
    hg = Ou && (!document.documentMode || 9 < document.documentMode);
  }
  function vg() {
    Ps && (Ps.detachEvent("onpropertychange", xg), Bs = Ps = null);
  }
  function xg(e) {
    if (e.propertyName === "value" && ao(Bs)) {
      var t = [];
      mg(
        t,
        Bs,
        e,
        ju(e)
      ), ig(QS, t);
    }
  }
  function JS(e, t, n) {
    e === "focusin" ? (vg(), Ps = t, Bs = n, Ps.attachEvent("onpropertychange", xg)) : e === "focusout" && vg();
  }
  function WS(e) {
    if (e === "selectionchange" || e === "keyup" || e === "keydown")
      return ao(Bs);
  }
  function e_(e, t) {
    if (e === "click") return ao(t);
  }
  function t_(e, t) {
    if (e === "input" || e === "change")
      return ao(t);
  }
  function i_(e, t) {
    return e === t && (e !== 0 || 1 / e === 1 / t) || e !== e && t !== t;
  }
  var oi = typeof Object.is == "function" ? Object.is : i_;
  function Vs(e, t) {
    if (oi(e, t)) return !0;
    if (typeof e != "object" || e === null || typeof t != "object" || t === null)
      return !1;
    var n = Object.keys(e), r = Object.keys(t);
    if (n.length !== r.length) return !1;
    for (r = 0; r < n.length; r++) {
      var c = n[r];
      if (!As.call(t, c) || !oi(e[c], t[c]))
        return !1;
    }
    return !0;
  }
  function ku(e) {
    if (e = e || (typeof document < "u" ? document : void 0), typeof e > "u") return null;
    try {
      return e.activeElement || e.body;
    } catch {
      return e.body;
    }
  }
  function bg(e) {
    for (; e && e.firstChild; ) e = e.firstChild;
    return e;
  }
  function Sg(e, t) {
    var n = bg(e);
    e = 0;
    for (var r; n; ) {
      if (n.nodeType === 3) {
        if (r = e + n.textContent.length, e <= t && r >= t)
          return { node: n, offset: t - e };
        e = r;
      }
      e: {
        for (; n; ) {
          if (n.nextSibling) {
            n = n.nextSibling;
            break e;
          }
          n = n.parentNode;
        }
        n = void 0;
      }
      n = bg(n);
    }
  }
  function _g(e, t) {
    return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? _g(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
  }
  function Cg(e) {
    e = e != null && e.ownerDocument != null && e.ownerDocument.defaultView != null ? e.ownerDocument.defaultView : window;
    for (var t = ku(e.document); t instanceof e.HTMLIFrameElement; ) {
      try {
        var n = typeof t.contentWindow.location.href == "string";
      } catch {
        n = !1;
      }
      if (n) e = t.contentWindow;
      else break;
      t = ku(e.document);
    }
    return t;
  }
  function Hu(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
  }
  var n_ = gn && "documentMode" in document && 11 >= document.documentMode, Ar = null, Uu = null, Fs = null, Iu = !1;
  function jg(e, t, n) {
    var r = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
    Iu || Ar == null || Ar !== ku(r) || (r = Ar, "selectionStart" in r && Hu(r) ? r = { start: r.selectionStart, end: r.selectionEnd } : (r = (r.ownerDocument && r.ownerDocument.defaultView || window).getSelection(), r = {
      anchorNode: r.anchorNode,
      anchorOffset: r.anchorOffset,
      focusNode: r.focusNode,
      focusOffset: r.focusOffset
    }), Fs && Vs(Fs, r) || (Fs = r, r = rc(Uu, "onSelect"), 0 < r.length && (t = new io(
      "onSelect",
      "select",
      null,
      t,
      n
    ), e.push({ event: t, listeners: r }), t.target = Ar)));
  }
  function Oa(e, t) {
    var n = {};
    return n[e.toLowerCase()] = t.toLowerCase(), n["Webkit" + e] = "webkit" + t, n["Moz" + e] = "moz" + t, n;
  }
  var Er = {
    animationend: Oa("Animation", "AnimationEnd"),
    animationiteration: Oa("Animation", "AnimationIteration"),
    animationstart: Oa("Animation", "AnimationStart"),
    transitionrun: Oa("Transition", "TransitionRun"),
    transitionstart: Oa("Transition", "TransitionStart"),
    transitioncancel: Oa("Transition", "TransitionCancel"),
    transitionend: Oa("Transition", "TransitionEnd")
  }, Lu = {}, wg = {};
  gn && (wg = document.createElement("div").style, "AnimationEvent" in window || (delete Er.animationend.animation, delete Er.animationiteration.animation, delete Er.animationstart.animation), "TransitionEvent" in window || delete Er.transitionend.transition);
  function Ma(e) {
    if (Lu[e]) return Lu[e];
    if (!Er[e]) return e;
    var t = Er[e], n;
    for (n in t)
      if (t.hasOwnProperty(n) && n in wg)
        return Lu[e] = t[n];
    return e;
  }
  var Rg = Ma("animationend"), Ag = Ma("animationiteration"), Eg = Ma("animationstart"), a_ = Ma("transitionrun"), r_ = Ma("transitionstart"), s_ = Ma("transitioncancel"), Tg = Ma("transitionend"), Dg = /* @__PURE__ */ new Map(), Pu = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(
    " "
  );
  Pu.push("scrollEnd");
  function Mi(e, t) {
    Dg.set(e, t), Na(t, [e]);
  }
  var l_ = 0;
  function hn(e, t) {
    if (e.name != null && e.name !== "auto") return e.name;
    if (t.autoName !== null) return t.autoName;
    e = Ii.identifierPrefix;
    var n = l_++;
    return e = "_" + e + "t_" + n.toString(32) + "_", t.autoName = e;
  }
  function zg(e) {
    if (e == null || typeof e == "string")
      return e;
    var t = null, n = Yr;
    if (n !== null)
      for (var r = 0; r < n.length; r++) {
        var c = e[n[r]];
        if (c != null) {
          if (c === "none") return "none";
          t = t == null ? c : t + (" " + c);
        }
      }
    return t ?? e.default;
  }
  function yn(e, t) {
    return e = zg(e), t = zg(t), t == null ? e === "auto" ? null : e : t === "auto" ? null : t;
  }
  var ro = typeof reportError == "function" ? reportError : function(e) {
    if (typeof window == "object" && typeof window.ErrorEvent == "function") {
      var t = new window.ErrorEvent("error", {
        bubbles: !0,
        cancelable: !0,
        message: typeof e == "object" && e !== null && typeof e.message == "string" ? String(e.message) : String(e),
        error: e
      });
      if (!window.dispatchEvent(t)) return;
    } else if (typeof process == "object" && typeof process.emit == "function") {
      process.emit("uncaughtException", e);
      return;
    }
    console.error(e);
  }, xi = [], Tr = 0, Bu = 0;
  function so() {
    for (var e = Tr, t = Bu = Tr = 0; t < e; ) {
      var n = xi[t];
      xi[t++] = null;
      var r = xi[t];
      xi[t++] = null;
      var c = xi[t];
      xi[t++] = null;
      var u = xi[t];
      if (xi[t++] = null, r !== null && c !== null) {
        var p = r.pending;
        p === null ? c.next = c : (c.next = p.next, p.next = c), r.pending = c;
      }
      u !== 0 && Ng(n, c, u);
    }
  }
  function lo(e, t, n, r) {
    xi[Tr++] = e, xi[Tr++] = t, xi[Tr++] = n, xi[Tr++] = r, Bu |= r, e.lanes |= r, e = e.alternate, e !== null && (e.lanes |= r);
  }
  function Vu(e, t, n, r) {
    return lo(e, t, n, r), oo(e);
  }
  function ka(e, t) {
    return lo(e, null, null, t), oo(e);
  }
  function Ng(e, t, n) {
    e.lanes |= n;
    var r = e.alternate;
    r !== null && (r.lanes |= n);
    for (var c = !1, u = e.return; u !== null; )
      u.childLanes |= n, r = u.alternate, r !== null && (r.childLanes |= n), u.tag === 22 && (e = u.stateNode, e === null || e._visibility & 1 || (c = !0)), e = u, u = u.return;
    return e.tag === 3 ? (u = e.stateNode, c && t !== null && (c = 31 - si(n), e = u.hiddenUpdates, r = e[c], r === null ? e[c] = [t] : r.push(t), t.lane = n | 536870912), u) : null;
  }
  function oo(e) {
    if (50 < dl)
      throw dl = 0, Jo = null, Error(o(185));
    for (var t = e.return; t !== null; )
      e = t, t = e.return;
    return e.tag === 3 ? e.stateNode : null;
  }
  var Dr = {};
  function o_(e, t, n, r) {
    this.tag = e, this.key = n, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = r, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
  }
  function Zt(e, t, n, r) {
    return new o_(e, t, n, r);
  }
  function Fu(e) {
    return e = e.prototype, !(!e || !e.isReactComponent);
  }
  function vn(e, t) {
    var n = e.alternate;
    return n === null ? (n = Zt(
      e.tag,
      t,
      e.key,
      e.mode
    ), n.elementType = e.elementType, n.type = e.type, n.stateNode = e.stateNode, n.alternate = e, e.alternate = n) : (n.pendingProps = t, n.type = e.type, n.flags = 0, n.subtreeFlags = 0, n.deletions = null), n.flags = e.flags & 1206910976, n.childLanes = e.childLanes, n.lanes = e.lanes, n.child = e.child, n.memoizedProps = e.memoizedProps, n.memoizedState = e.memoizedState, n.updateQueue = e.updateQueue, t = e.dependencies, n.dependencies = t === null ? null : { lanes: t.lanes, firstContext: t.firstContext }, n.sibling = e.sibling, n.index = e.index, n.ref = e.ref, n.refCleanup = e.refCleanup, n;
  }
  function Og(e, t) {
    e.flags &= 1206910978;
    var n = e.alternate;
    return n === null ? (e.childLanes = 0, e.lanes = t, e.child = null, e.subtreeFlags = 0, e.memoizedProps = null, e.memoizedState = null, e.updateQueue = null, e.dependencies = null, e.stateNode = null) : (e.childLanes = n.childLanes, e.lanes = n.lanes, e.child = n.child, e.subtreeFlags = 0, e.deletions = null, e.memoizedProps = n.memoizedProps, e.memoizedState = n.memoizedState, e.updateQueue = n.updateQueue, e.type = n.type, t = n.dependencies, e.dependencies = t === null ? null : {
      lanes: t.lanes,
      firstContext: t.firstContext
    }), e;
  }
  function co(e, t, n, r, c, u) {
    var p = 0;
    if (r = e, typeof r == "function") Fu(r) && (p = 1);
    else if (typeof r == "string")
      p = HC(
        e,
        n,
        tt.current
      ) ? 26 : e === "html" || e === "head" || e === "body" ? 27 : 5;
    else
      e: switch (r) {
        case Oe:
          return e = Zt(31, n, t, c), e.elementType = Oe, e.lanes = u, e;
        case ve:
          return Ha(n.children, c, u, t);
        case oe:
          p = 8, c |= 24;
          break;
        case Se:
          return e = Zt(12, n, t, c | 2), e.elementType = Se, e.lanes = u, e;
        case D:
          return e = Zt(13, n, t, c), e.elementType = D, e.lanes = u, e;
        case Y:
          return e = Zt(19, n, t, c), e.elementType = Y, e.lanes = u, e;
        case He:
        case S:
          return e = c | 32, e = Zt(30, n, t, e), e.elementType = S, e.lanes = u, e.stateNode = {
            autoName: null,
            paired: null,
            clones: null,
            ref: null
          }, e;
        default:
          if (typeof r == "object" && r !== null)
            switch (r.$$typeof) {
              case we:
                p = 10;
                break e;
              case Ee:
                p = 9;
                break e;
              case J:
                p = 11;
                break e;
              case le:
                p = 14;
                break e;
              case pe:
                p = 16, r = null;
                break e;
            }
          p = 29, n = Error(
            o(130, e === null ? "null" : typeof e, "")
          ), r = null;
      }
    return t = Zt(p, n, t, c), t.elementType = e, t.type = r, t.lanes = u, t;
  }
  function Ha(e, t, n, r) {
    return e = Zt(7, e, r, t), e.lanes = n, e;
  }
  function qu(e, t, n) {
    return e = Zt(6, e, null, t), e.lanes = n, e;
  }
  function Mg(e) {
    var t = Zt(18, null, null, 0);
    return t.stateNode = e, t;
  }
  function Gu(e, t, n) {
    return t = Zt(
      4,
      e.children !== null ? e.children : [],
      e.key,
      t
    ), t.lanes = n, t.stateNode = {
      containerInfo: e.containerInfo,
      pendingChildren: null,
      implementation: e.implementation
    }, t;
  }
  var kg = /* @__PURE__ */ new WeakMap();
  function bi(e, t) {
    if (typeof e == "object" && e !== null) {
      var n = kg.get(e);
      return n !== void 0 ? n : (t = {
        value: e,
        source: t,
        stack: Rs(t)
      }, kg.set(e, t), t);
    }
    return {
      value: e,
      source: t,
      stack: Rs(t)
    };
  }
  var zr = [], Nr = 0, uo = null, qs = 0, Si = [], _i = 0, Fn = null, $i = 1, Yi = "";
  function xn(e, t) {
    zr[Nr++] = qs, zr[Nr++] = uo, uo = e, qs = t;
  }
  function Hg(e, t, n) {
    Si[_i++] = $i, Si[_i++] = Yi, Si[_i++] = Fn, Fn = e;
    var r = $i;
    e = Yi;
    var c = 32 - si(r) - 1;
    r &= ~(1 << c), n += 1;
    var u = 32 - si(t) + c;
    if (30 < u) {
      var p = c - c % 5;
      u = (r & (1 << p) - 1).toString(32), r >>= p, c -= p, $i = 1 << 32 - si(t) + c | n << c | r, Yi = u + e;
    } else
      $i = 1 << u | n << c | r, Yi = e;
  }
  function fo(e) {
    e.return !== null && (xn(e, 1), Hg(e, 1, 0));
  }
  function Ku(e) {
    for (; e === uo; )
      uo = zr[--Nr], zr[Nr] = null, qs = zr[--Nr], zr[Nr] = null;
    for (; e === Fn; )
      Fn = Si[--_i], Si[_i] = null, Yi = Si[--_i], Si[_i] = null, $i = Si[--_i], Si[_i] = null;
  }
  function Ug(e, t) {
    Si[_i++] = $i, Si[_i++] = Yi, Si[_i++] = Fn, $i = t.id, Yi = t.overflow, Fn = e;
  }
  var wt = null, it = null, ke = !1, qn = null, Ci = !1, $u = Error(o(519));
  function Gn(e) {
    var t = Error(
      o(
        418,
        1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML",
        ""
      )
    );
    throw Gs(bi(t, e)), $u;
  }
  function Ig(e) {
    var t = e.stateNode, n = e.type, r = e.memoizedProps;
    switch (t[zt] = e, t[Xt] = r, n) {
      case "dialog":
        Ie("cancel", t), Ie("close", t);
        break;
      case "iframe":
      case "object":
      case "embed":
        Ie("load", t);
        break;
      case "video":
      case "audio":
        for (n = 0; n < pl.length; n++)
          Ie(pl[n], t);
        break;
      case "source":
        Ie("error", t);
        break;
      case "img":
      case "image":
      case "link":
        Ie("error", t), Ie("load", t);
        break;
      case "details":
        Ie("toggle", t);
        break;
      case "input":
        Ie("invalid", t), Zm(
          t,
          r.value,
          r.defaultValue,
          r.checked,
          r.defaultChecked,
          r.type,
          r.name,
          !0
        );
        break;
      case "select":
        Ie("invalid", t);
        break;
      case "textarea":
        Ie("invalid", t), Jm(t, r.value, r.defaultValue, r.children);
    }
    n = r.children, typeof n != "string" && typeof n != "number" && typeof n != "bigint" || t.textContent === "" + n || r.suppressHydrationWarning === !0 || rv(t.textContent, n) ? (r.popover != null && (Ie("beforetoggle", t), Ie("toggle", t)), r.onScroll != null && Ie("scroll", t), r.onScrollEnd != null && Ie("scrollend", t), r.onClick != null && (t.onclick = Ki), t = !0) : t = !1, t || Gn(e, !0);
  }
  function po(e) {
    for (wt = e.return; wt; )
      switch (wt.tag) {
        case 5:
        case 31:
        case 13:
          Ci = !1;
          return;
        case 27:
        case 3:
          Ci = !0;
          return;
        default:
          wt = wt.return;
      }
  }
  function Or(e) {
    if (e !== wt) return !1;
    if (!ke) return po(e), ke = !0, !1;
    var t = e.tag, n;
    if ((n = t !== 3 && t !== 27) && ((n = t === 5) && (n = e.type, n = !(n !== "form" && n !== "button") || jf(e.type, e.memoizedProps)), n = !n), n && it && Gn(e), po(e), t === 13) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(o(317));
      it = jv(e);
    } else if (t === 31) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(o(317));
      it = jv(e);
    } else
      t === 27 ? (t = it, la(e.type) ? (e = Of, Of = null, it = e) : it = t) : it = wt ? wi(e.stateNode.nextSibling) : null;
    return !0;
  }
  function Ua() {
    it = wt = null, ke = !1;
  }
  function Yu() {
    var e = qn;
    return e !== null && (Wt === null ? Wt = e : Wt.push.apply(
      Wt,
      e
    ), qn = null), e;
  }
  function Gs(e) {
    qn === null ? qn = [e] : qn.push(e);
  }
  var Xu = xe(null), Ia = null, bn = null;
  function Kn(e, t, n) {
    ae(Xu, t._currentValue), t._currentValue = n;
  }
  function Sn(e) {
    e._currentValue = Xu.current, te(Xu);
  }
  function mo(e, t, n) {
    for (; e !== null; ) {
      var r = e.alternate;
      if ((e.childLanes & t) !== t ? (e.childLanes |= t, r !== null && (r.childLanes |= t)) : r !== null && (r.childLanes & t) !== t && (r.childLanes |= t), e === n) break;
      e = e.return;
    }
  }
  function Zu(e, t, n, r) {
    var c = e.child;
    for (c !== null && (c.return = e); c !== null; ) {
      var u = c.dependencies;
      if (u !== null) {
        var p = c.child;
        u = u.firstContext;
        e: for (; u !== null; ) {
          var v = u;
          u = c;
          for (var j = 0; j < t.length; j++)
            if (v.context === t[j]) {
              u.lanes |= n, v = u.alternate, v !== null && (v.lanes |= n), mo(
                u.return,
                n,
                e
              ), r || (p = null);
              break e;
            }
          u = v.next;
        }
      } else if (c.tag === 18) {
        if (p = c.return, p === null) throw Error(o(341));
        p.lanes |= n, u = p.alternate, u !== null && (u.lanes |= n), mo(p, n, e), p = null;
      } else
        c.tag === 13 && c.memoizedState !== null && c.memoizedState.dehydrated === null ? (c.lanes |= n, p = c.alternate, p !== null && (p.lanes |= n), mo(
          c.return,
          n,
          e
        ), p = c.child, p = p !== null ? p.sibling : null) : p = c.child;
      if (p !== null) p.return = c;
      else
        for (p = c; p !== null; ) {
          if (p === e) {
            p = null;
            break;
          }
          if (c = p.sibling, c !== null) {
            c.return = p.return, p = c;
            break;
          }
          p = p.return;
        }
      c = p;
    }
  }
  function La(e, t, n, r) {
    e = null;
    for (var c = t, u = !1; c !== null; ) {
      if (!u) {
        if ((c.flags & 524288) !== 0) u = !0;
        else if ((c.flags & 262144) !== 0) break;
      }
      if (c.tag === 10) {
        var p = c.alternate;
        if (p === null) throw Error(o(387));
        if (p = p.memoizedProps, p !== null) {
          var v = c.type;
          oi(c.pendingProps.value, p.value) || (e !== null ? e.push(v) : e = [v]);
        }
      } else if (c === Gi.current) {
        if (p = c.alternate, p === null) throw Error(o(387));
        p.memoizedState.memoizedState !== c.memoizedState.memoizedState && (e !== null ? e.push(as) : e = [as]);
      }
      c = c.return;
    }
    return e !== null && Zu(
      t,
      e,
      n,
      r
    ), t.flags |= 262144, e !== null;
  }
  function go(e) {
    for (e = e.firstContext; e !== null; ) {
      if (!oi(
        e.context._currentValue,
        e.memoizedValue
      ))
        return !0;
      e = e.next;
    }
    return !1;
  }
  function Pa(e) {
    Ia = e, bn = null, e = e.dependencies, e !== null && (e.firstContext = null);
  }
  function Nt(e) {
    return Lg(Ia, e);
  }
  function ho(e, t) {
    return Ia === null && Pa(e), Lg(e, t);
  }
  function Lg(e, t) {
    var n = t._currentValue;
    if (t = { context: t, memoizedValue: n, next: null }, bn === null) {
      if (e === null) throw Error(o(308));
      bn = t, e.dependencies = { lanes: 0, firstContext: t }, e.flags |= 524288;
    } else bn = bn.next = t;
    return n;
  }
  var c_ = typeof AbortController < "u" ? AbortController : function() {
    var e = [], t = this.signal = {
      aborted: !1,
      addEventListener: function(n, r) {
        e.push(r);
      }
    };
    this.abort = function() {
      t.aborted = !0, e.forEach(function(n) {
        return n();
      });
    };
  }, u_ = i.unstable_scheduleCallback, d_ = i.unstable_NormalPriority, ht = {
    $$typeof: we,
    Consumer: null,
    Provider: null,
    _currentValue: null,
    _currentValue2: null,
    _threadCount: 0
  };
  function Qu() {
    return {
      controller: new c_(),
      data: /* @__PURE__ */ new Map(),
      refCount: 0
    };
  }
  function Ks(e) {
    e.refCount--, e.refCount === 0 && u_(d_, function() {
      e.controller.abort();
    });
  }
  function Pg(e, t) {
    if ((e.pendingLanes & 4194048) !== 0) {
      var n = e.transitionTypes;
      for (n === null && (n = e.transitionTypes = []), e = 0; e < t.length; e++) {
        var r = t[e];
        n.indexOf(r) === -1 && n.push(r);
      }
    }
  }
  var $s = null;
  function f_(e) {
    var t = e.transitionTypes;
    return e.transitionTypes = null, t;
  }
  var Ys = null, Ju = 0, Ba = 0, Mr = null;
  function p_(e, t) {
    if (Ys === null) {
      var n = Ys = [];
      Ju = 0, Ba = gf(), Mr = {
        status: "pending",
        value: void 0,
        then: function(r) {
          n.push(r);
        }
      };
    }
    return Ju++, t.then(Bg, Bg), t;
  }
  function Bg() {
    if (--Ju === 0 && ($s = null, Ys !== null)) {
      Mr !== null && (Mr.status = "fulfilled");
      var e = Ys;
      Ys = null, Ba = 0, Mr = null;
      for (var t = 0; t < e.length; t++) (0, e[t])();
    }
  }
  function m_(e, t) {
    var n = [], r = {
      status: "pending",
      value: null,
      reason: null,
      then: function(c) {
        n.push(c);
      }
    };
    return e.then(
      function() {
        r.status = "fulfilled", r.value = t;
        for (var c = 0; c < n.length; c++) (0, n[c])(t);
      },
      function(c) {
        for (r.status = "rejected", r.reason = c, c = 0; c < n.length; c++)
          (0, n[c])(void 0);
      }
    ), r;
  }
  var Vg = ee.S;
  ee.S = function(e, t) {
    if (My = Z(), typeof t == "object" && t !== null && typeof t.then == "function" && p_(e, t), $s !== null)
      for (var n = Jr; n !== null; )
        Pg(n, $s), n = n.next;
    if (n = e.types, n !== null) {
      for (var r = Jr; r !== null; )
        Pg(r, n), r = r.next;
      if (Ba !== 0) {
        r = $s, r === null && (r = $s = []);
        for (var c = 0; c < n.length; c++) {
          var u = n[c];
          r.indexOf(u) === -1 && r.push(u);
        }
      }
    }
    Vg !== null && Vg(e, t);
  };
  var Va = xe(null);
  function Wu() {
    var e = Va.current;
    return e !== null ? e : We.pooledCache;
  }
  function yo(e, t) {
    t === null ? ae(Va, Va.current) : ae(Va, t.pool);
  }
  function Fg() {
    var e = Wu();
    return e === null ? null : { parent: ht._currentValue, pool: e };
  }
  var kr = Error(o(460)), ed = Error(o(474)), vo = Error(o(542)), xo = { then: function() {
  } };
  function qg(e) {
    return e = e.status, e === "fulfilled" || e === "rejected";
  }
  function Gg(e, t, n) {
    switch (n = e[n], n === void 0 ? e.push(t) : n !== t && (t.then(Ki, Ki), t = n), t.status) {
      case "fulfilled":
        return t.value;
      case "rejected":
        throw e = t.reason, $g(e), e === void 0 && !("reason" in t) ? Error(o(600)) : e;
      default:
        if (typeof t.status == "string") t.then(Ki, Ki);
        else {
          if (e = We, e !== null && 100 < e.shellSuspendCounter)
            throw Error(o(482));
          e = t, e.status = "pending", e.then(
            function(r) {
              if (t.status === "pending") {
                var c = t;
                c.status = "fulfilled", c.value = r;
              }
            },
            function(r) {
              if (t.status === "pending") {
                var c = t;
                c.status = "rejected", c.reason = r;
              }
            }
          );
        }
        switch (t.status) {
          case "fulfilled":
            return t.value;
          case "rejected":
            throw e = t.reason, $g(e), e;
        }
        throw qa = t, kr;
    }
  }
  function Fa(e) {
    try {
      var t = e._init;
      return t(e._payload);
    } catch (n) {
      throw n !== null && typeof n == "object" && typeof n.then == "function" ? (qa = n, kr) : n;
    }
  }
  var qa = null;
  function Kg() {
    if (qa === null) throw Error(o(459));
    var e = qa;
    return qa = null, e;
  }
  function $g(e) {
    if (e === kr || e === vo)
      throw Error(o(483));
  }
  var Hr = null, Xs = 0;
  function bo(e) {
    var t = Xs;
    return Xs += 1, Hr === null && (Hr = []), Gg(Hr, e, t);
  }
  function $n(e, t) {
    t = t.props.ref, e.ref = t !== void 0 ? t : null;
  }
  function So(e, t) {
    throw t.$$typeof === F ? Error(o(525)) : (e = Object.prototype.toString.call(t), Error(
      o(
        31,
        e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e
      )
    ));
  }
  function Yg(e) {
    function t(M, E) {
      if (e) {
        var U = M.deletions;
        U === null ? (M.deletions = [E], M.flags |= 16) : U.push(E);
      }
    }
    function n(M, E) {
      if (!e) return null;
      for (; E !== null; )
        t(M, E), E = E.sibling;
      return null;
    }
    function r(M) {
      for (var E = /* @__PURE__ */ new Map(); M !== null; )
        M.key === null ? E.set(M.index, M) : E.set(M.key, M), M = M.sibling;
      return E;
    }
    function c(M, E) {
      return M = vn(M, E), M.index = 0, M.sibling = null, M;
    }
    function u(M, E, U) {
      return M.index = U, e ? (U = M.alternate, U !== null ? (U = U.index, U < E ? (M.flags |= 2, E) : U) : (M.flags |= 134217730, E)) : (M.flags |= 1048576, E);
    }
    function p(M) {
      return e && M.alternate === null && (M.flags |= 134217730), M;
    }
    function v(M, E, U, K) {
      return E === null || E.tag !== 6 ? (E = qu(U, M.mode, K), E.return = M, E) : (E = c(E, U), E.return = M, E);
    }
    function j(M, E, U, K) {
      var ue = U.type;
      return ue === ve ? (M = B(
        M,
        E,
        U.props.children,
        K,
        U.key
      ), $n(M, U), M) : E !== null && (E.elementType === ue || typeof ue == "object" && ue !== null && ue.$$typeof === pe && Fa(ue) === E.type) ? (E = c(E, U.props), $n(E, U), E.return = M, E) : (E = co(
        U.type,
        U.key,
        U.props,
        null,
        M.mode,
        K
      ), $n(E, U), E.return = M, E);
    }
    function k(M, E, U, K) {
      return E === null || E.tag !== 4 || E.stateNode.containerInfo !== U.containerInfo || E.stateNode.implementation !== U.implementation ? (E = Gu(U, M.mode, K), E.return = M, E) : (E = c(E, U.children || []), E.return = M, E);
    }
    function B(M, E, U, K, ue) {
      return E === null || E.tag !== 7 ? (E = Ha(
        U,
        M.mode,
        K,
        ue
      ), E.return = M, E) : (E = c(E, U), E.return = M, E);
    }
    function $(M, E, U) {
      if (typeof E == "string" && E !== "" || typeof E == "number" || typeof E == "bigint")
        return E = qu(
          "" + E,
          M.mode,
          U
        ), E.return = M, E;
      if (typeof E == "object" && E !== null) {
        switch (E.$$typeof) {
          case ne:
            return U = co(
              E.type,
              E.key,
              E.props,
              null,
              M.mode,
              U
            ), $n(U, E), U.return = M, U;
          case de:
            return E = Gu(
              E,
              M.mode,
              U
            ), E.return = M, E;
          case pe:
            return E = Fa(E), $(M, E, U);
        }
        if (Te(E) || re(E))
          return E = Ha(
            E,
            M.mode,
            U,
            null
          ), E.return = M, E;
        if (typeof E.then == "function")
          return $(M, bo(E), U);
        if (E.$$typeof === we)
          return $(
            M,
            ho(M, E),
            U
          );
        So(M, E);
      }
      return null;
    }
    function N(M, E, U, K) {
      var ue = E !== null ? E.key : null;
      if (typeof U == "string" && U !== "" || typeof U == "number" || typeof U == "bigint")
        return ue !== null ? null : v(M, E, "" + U, K);
      if (typeof U == "object" && U !== null) {
        switch (U.$$typeof) {
          case ne:
            return U.key === ue ? j(M, E, U, K) : null;
          case de:
            return U.key === ue ? k(M, E, U, K) : null;
          case pe:
            return U = Fa(U), N(M, E, U, K);
        }
        if (Te(U) || re(U))
          return ue !== null ? null : B(M, E, U, K, null);
        if (typeof U.then == "function")
          return N(
            M,
            E,
            bo(U),
            K
          );
        if (U.$$typeof === we)
          return N(
            M,
            E,
            ho(M, U),
            K
          );
        So(M, U);
      }
      return null;
    }
    function L(M, E, U, K, ue) {
      if (typeof K == "string" && K !== "" || typeof K == "number" || typeof K == "bigint")
        return M = M.get(U) || null, v(E, M, "" + K, ue);
      if (typeof K == "object" && K !== null) {
        switch (K.$$typeof) {
          case ne:
            return M = M.get(
              K.key === null ? U : K.key
            ) || null, j(E, M, K, ue);
          case de:
            return M = M.get(
              K.key === null ? U : K.key
            ) || null, k(E, M, K, ue);
          case pe:
            return K = Fa(K), L(
              M,
              E,
              U,
              K,
              ue
            );
        }
        if (Te(K) || re(K))
          return M = M.get(U) || null, B(E, M, K, ue, null);
        if (typeof K.then == "function")
          return L(
            M,
            E,
            U,
            bo(K),
            ue
          );
        if (K.$$typeof === we)
          return L(
            M,
            E,
            U,
            ho(E, K),
            ue
          );
        So(E, K);
      }
      return null;
    }
    function se(M, E, U, K) {
      for (var ue = null, Pe = null, he = E, be = E = 0, xt = null; he !== null && be < U.length; be++) {
        he.index > be ? (xt = he, he = null) : xt = he.sibling;
        var Ve = N(
          M,
          he,
          U[be],
          K
        );
        if (Ve === null) {
          he === null && (he = xt);
          break;
        }
        e && he && Ve.alternate === null && t(M, he), E = u(Ve, E, be), Pe === null ? ue = Ve : Pe.sibling = Ve, Pe = Ve, he = xt;
      }
      if (be === U.length)
        return n(M, he), ke && xn(M, be), ue;
      if (he === null) {
        for (; be < U.length; be++)
          he = $(M, U[be], K), he !== null && (E = u(
            he,
            E,
            be
          ), Pe === null ? ue = he : Pe.sibling = he, Pe = he);
        return ke && xn(M, be), ue;
      }
      for (he = r(he); be < U.length; be++)
        xt = L(
          he,
          M,
          be,
          U[be],
          K
        ), xt !== null && (e && (Ve = xt.alternate, Ve !== null && he.delete(Ve.key === null ? be : Ve.key)), E = u(
          xt,
          E,
          be
        ), Pe === null ? ue = xt : Pe.sibling = xt, Pe = xt);
      return e && he.forEach(function(fa) {
        return t(M, fa);
      }), ke && xn(M, be), ue;
    }
    function fe(M, E, U, K) {
      if (U == null) throw Error(o(151));
      for (var ue = null, Pe = null, he = E, be = E = 0, xt = null, Ve = U.next(); he !== null && !Ve.done; be++, Ve = U.next()) {
        he.index > be ? (xt = he, he = null) : xt = he.sibling;
        var fa = N(M, he, Ve.value, K);
        if (fa === null) {
          he === null && (he = xt);
          break;
        }
        e && he && fa.alternate === null && t(M, he), E = u(fa, E, be), Pe === null ? ue = fa : Pe.sibling = fa, Pe = fa, he = xt;
      }
      if (Ve.done)
        return n(M, he), ke && xn(M, be), ue;
      if (he === null) {
        for (; !Ve.done; be++, Ve = U.next())
          Ve = $(M, Ve.value, K), Ve !== null && (E = u(Ve, E, be), Pe === null ? ue = Ve : Pe.sibling = Ve, Pe = Ve);
        return ke && xn(M, be), ue;
      }
      for (he = r(he); !Ve.done; be++, Ve = U.next())
        Ve = L(he, M, be, Ve.value, K), Ve !== null && (e && (xt = Ve.alternate, xt !== null && he.delete(
          xt.key === null ? be : xt.key
        )), E = u(Ve, E, be), Pe === null ? ue = Ve : Pe.sibling = Ve, Pe = Ve);
      return e && he.forEach(function(YC) {
        return t(M, YC);
      }), ke && xn(M, be), ue;
    }
    function Ne(M, E, U, K) {
      if (typeof U == "object" && U !== null && U.type === ve && U.key === null && U.props.ref === void 0 && (U = U.props.children), typeof U == "object" && U !== null) {
        switch (U.$$typeof) {
          case ne:
            e: {
              for (var ue = U.key; E !== null; ) {
                if (E.key === ue) {
                  if (ue = U.type, ue === ve) {
                    if (E.tag === 7) {
                      n(
                        M,
                        E.sibling
                      ), K = c(
                        E,
                        U.props.children
                      ), $n(K, U), K.return = M, M = K;
                      break e;
                    }
                  } else if (E.elementType === ue || typeof ue == "object" && ue !== null && ue.$$typeof === pe && Fa(ue) === E.type) {
                    n(
                      M,
                      E.sibling
                    ), K = c(E, U.props), $n(K, U), K.return = M, M = K;
                    break e;
                  }
                  n(M, E);
                  break;
                } else t(M, E);
                E = E.sibling;
              }
              U.type === ve ? (K = Ha(
                U.props.children,
                M.mode,
                K,
                U.key
              ), $n(K, U), K.return = M, M = K) : (K = co(
                U.type,
                U.key,
                U.props,
                null,
                M.mode,
                K
              ), $n(K, U), K.return = M, M = K);
            }
            return p(M);
          case de:
            e: {
              for (ue = U.key; E !== null; ) {
                if (E.key === ue)
                  if (E.tag === 4 && E.stateNode.containerInfo === U.containerInfo && E.stateNode.implementation === U.implementation) {
                    n(
                      M,
                      E.sibling
                    ), K = c(E, U.children || []), K.return = M, M = K;
                    break e;
                  } else {
                    n(M, E);
                    break;
                  }
                else t(M, E);
                E = E.sibling;
              }
              K = Gu(U, M.mode, K), K.return = M, M = K;
            }
            return p(M);
          case pe:
            return U = Fa(U), Ne(
              M,
              E,
              U,
              K
            );
        }
        if (Te(U))
          return se(
            M,
            E,
            U,
            K
          );
        if (re(U)) {
          if (ue = re(U), typeof ue != "function") throw Error(o(150));
          return U = ue.call(U), fe(
            M,
            E,
            U,
            K
          );
        }
        if (typeof U.then == "function")
          return Ne(
            M,
            E,
            bo(U),
            K
          );
        if (U.$$typeof === we)
          return Ne(
            M,
            E,
            ho(M, U),
            K
          );
        So(M, U);
      }
      return typeof U == "string" && U !== "" || typeof U == "number" || typeof U == "bigint" ? (U = "" + U, E !== null && E.tag === 6 ? (n(M, E.sibling), K = c(E, U), K.return = M, M = K) : (n(M, E), K = qu(U, M.mode, K), K.return = M, M = K), p(M)) : n(M, E);
    }
    return function(M, E, U, K) {
      try {
        Xs = 0;
        var ue = Ne(
          M,
          E,
          U,
          K
        );
        return Hr = null, ue;
      } catch (he) {
        if (he === kr || he === vo) throw he;
        var Pe = Zt(29, he, null, M.mode);
        return Pe.lanes = K, Pe.return = M, Pe;
      } finally {
      }
    };
  }
  var Ga = Yg(!0), Xg = Yg(!1), Yn = !1;
  function td(e) {
    e.updateQueue = {
      baseState: e.memoizedState,
      firstBaseUpdate: null,
      lastBaseUpdate: null,
      shared: { pending: null, lanes: 0, hiddenCallbacks: null },
      callbacks: null
    };
  }
  function id(e, t) {
    e = e.updateQueue, t.updateQueue === e && (t.updateQueue = {
      baseState: e.baseState,
      firstBaseUpdate: e.firstBaseUpdate,
      lastBaseUpdate: e.lastBaseUpdate,
      shared: e.shared,
      callbacks: null
    });
  }
  function Xn(e) {
    return { lane: e, tag: 0, payload: null, callback: null, next: null };
  }
  function Zn(e, t, n) {
    var r = e.updateQueue;
    if (r === null) return null;
    if (r = r.shared, (qe & 2) !== 0) {
      var c = r.pending;
      return c === null ? t.next = t : (t.next = c.next, c.next = t), r.pending = t, t = oo(e), Ng(e, null, n), t;
    }
    return lo(e, r, t, n), oo(e);
  }
  function Zs(e, t, n) {
    if (t = t.updateQueue, t !== null && (t = t.shared, (n & 4194048) !== 0)) {
      var r = t.lanes;
      r &= e.pendingLanes, n |= r, t.lanes = n, Hm(e, n);
    }
  }
  function nd(e, t) {
    var n = e.updateQueue, r = e.alternate;
    if (r !== null && (r = r.updateQueue, n === r)) {
      var c = null, u = null;
      if (n = n.firstBaseUpdate, n !== null) {
        do {
          var p = {
            lane: n.lane,
            tag: n.tag,
            payload: n.payload,
            callback: null,
            next: null
          };
          u === null ? c = u = p : u = u.next = p, n = n.next;
        } while (n !== null);
        u === null ? c = u = t : u = u.next = t;
      } else c = u = t;
      n = {
        baseState: r.baseState,
        firstBaseUpdate: c,
        lastBaseUpdate: u,
        shared: r.shared,
        callbacks: r.callbacks
      }, e.updateQueue = n;
      return;
    }
    e = n.lastBaseUpdate, e === null ? n.firstBaseUpdate = t : e.next = t, n.lastBaseUpdate = t;
  }
  var ad = !1;
  function Qs() {
    if (ad) {
      var e = Mr;
      if (e !== null) throw e;
    }
  }
  function Js(e, t, n, r) {
    ad = !1;
    var c = e.updateQueue;
    Yn = !1;
    var u = c.firstBaseUpdate, p = c.lastBaseUpdate, v = c.shared.pending;
    if (v !== null) {
      c.shared.pending = null;
      var j = v, k = j.next;
      j.next = null, p === null ? u = k : p.next = k, p = j;
      var B = e.alternate;
      B !== null && (B = B.updateQueue, v = B.lastBaseUpdate, v !== p && (v === null ? B.firstBaseUpdate = k : v.next = k, B.lastBaseUpdate = j));
    }
    if (u !== null) {
      var $ = c.baseState;
      p = 0, B = k = j = null, v = u;
      do {
        var N = v.lane & -536870913, L = N !== v.lane;
        if (L ? (Le & N) === N : (r & N) === N) {
          N !== 0 && N === Ba && (ad = !0), B !== null && (B = B.next = {
            lane: 0,
            tag: v.tag,
            payload: v.payload,
            callback: null,
            next: null
          });
          e: {
            var se = e, fe = v;
            N = t;
            var Ne = n;
            switch (fe.tag) {
              case 1:
                if (se = fe.payload, typeof se == "function") {
                  $ = se.call(Ne, $, N);
                  break e;
                }
                $ = se;
                break e;
              case 3:
                se.flags = se.flags & -65537 | 128;
              case 0:
                if (se = fe.payload, N = typeof se == "function" ? se.call(Ne, $, N) : se, N == null) break e;
                $ = P({}, $, N);
                break e;
              case 2:
                Yn = !0;
            }
          }
          N = v.callback, N !== null && (e.flags |= 64, L && (e.flags |= 8192), L = c.callbacks, L === null ? c.callbacks = [N] : L.push(N));
        } else
          L = {
            lane: N,
            tag: v.tag,
            payload: v.payload,
            callback: v.callback,
            next: null
          }, B === null ? (k = B = L, j = $) : B = B.next = L, p |= N;
        if (v = v.next, v === null) {
          if (v = c.shared.pending, v === null)
            break;
          L = v, v = L.next, L.next = null, c.lastBaseUpdate = L, c.shared.pending = null;
        }
      } while (!0);
      B === null && (j = $), c.baseState = j, c.firstBaseUpdate = k, c.lastBaseUpdate = B, u === null && (c.shared.lanes = 0), na |= p, e.lanes = p, e.memoizedState = $;
    }
  }
  function Zg(e, t) {
    if (typeof e != "function")
      throw Error(o(191, e));
    e.call(t);
  }
  function Qg(e, t) {
    var n = e.callbacks;
    if (n !== null)
      for (e.callbacks = null, e = 0; e < n.length; e++)
        Zg(n[e], t);
  }
  var Qn = xe(null), _o = xe(0);
  function Jg(e, t) {
    e = Rn, ae(_o, e), ae(Qn, t), Rn = e | t.baseLanes;
  }
  function rd() {
    ae(_o, Rn), ae(Qn, Qn.current);
  }
  function sd() {
    Rn = _o.current, te(Qn), te(_o);
  }
  var Ot = xe(null), Pt = null;
  function Jn(e) {
    var t = e.alternate;
    ae(Mt, Mt.current & 1), ae(Ot, e), Pt === null && (t === null || Qn.current !== null || t.memoizedState !== null) && (Pt = e);
  }
  function ld(e) {
    ae(Mt, Mt.current), ae(Ot, e), Pt === null && (Pt = e);
  }
  function Wg(e) {
    e.tag === 22 ? (ae(Mt, Mt.current), ae(Ot, e), Pt === null && (Pt = e)) : Wn();
  }
  function Wn() {
    ae(Mt, Mt.current), ae(Ot, Ot.current);
  }
  function ci(e) {
    te(Ot), Pt === e && (Pt = null), te(Mt);
  }
  var Mt = xe(0);
  function Ws(e, t) {
    ae(Ot, Ot.current), ae(Mt, t);
  }
  function od(e) {
    te(Mt), te(Ot), Pt === e && (Pt = null);
  }
  function Co(e) {
    for (var t = e; t !== null; ) {
      if (t.tag === 13) {
        var n = t.memoizedState;
        if (n !== null && (n = n.dehydrated, n === null || zf(n) || Nf(n)))
          return t;
      } else if (t.tag === 19 && t.memoizedProps.revealOrder !== "independent") {
        if ((t.flags & 128) !== 0) return t;
      } else if (t.child !== null) {
        t.child.return = t, t = t.child;
        continue;
      }
      if (t === e) break;
      for (; t.sibling === null; ) {
        if (t.return === null || t.return === e) return null;
        t = t.return;
      }
      t.sibling.return = t.return, t = t.sibling;
    }
    return null;
  }
  var _n = 0, ze = null, Qe = null, yt = null, jo = !1, Ur = !1, Ka = !1, wo = 0, el = 0, Ir = null, g_ = 0;
  function ct() {
    throw Error(o(321));
  }
  function cd(e, t) {
    if (t === null) return !1;
    for (var n = 0; n < t.length && n < e.length; n++)
      if (!oi(e[n], t[n])) return !1;
    return !0;
  }
  function ud(e, t, n, r, c, u) {
    return _n = u, ze = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, ee.H = e === null || e.memoizedState === null ? Hh : Uh, Ka = !1, u = n(r, c), Ka = !1, Ur && (u = th(
      t,
      n,
      r,
      c
    )), eh(e), u;
  }
  function eh(e) {
    ee.H = No;
    var t = Qe !== null && Qe.next !== null;
    if (_n = 0, yt = Qe = ze = null, jo = !1, el = 0, Ir = null, t) throw Error(o(300));
    e === null || vt || (e = e.dependencies, e !== null && go(e) && (vt = !0));
  }
  function th(e, t, n, r) {
    ze = e;
    var c = 0;
    do {
      if (Ur && (Ir = null), el = 0, Ur = !1, 25 <= c) throw Error(o(301));
      if (c += 1, yt = Qe = null, e.updateQueue != null) {
        var u = e.updateQueue;
        u.lastEffect = null, u.events = null, u.stores = null, u.memoCache != null && (u.memoCache.index = 0);
      }
      ee.H = C_, u = t(n, r);
    } while (Ur);
    return u;
  }
  function h_() {
    var e = ee.H, t = e.useState()[0];
    return t = typeof t.then == "function" ? tl(t) : t, e = e.useState()[0], (Qe !== null ? Qe.memoizedState : null) !== e && (ze.flags |= 1024), t;
  }
  function dd() {
    var e = wo !== 0;
    return wo = 0, e;
  }
  function fd(e, t, n) {
    t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~n;
  }
  function pd(e) {
    if (jo) {
      for (e = e.memoizedState; e !== null; ) {
        var t = e.queue;
        t !== null && (t.pending = null), e = e.next;
      }
      jo = !1;
    }
    _n = 0, yt = Qe = ze = null, Ur = !1, el = wo = 0, Ir = null;
  }
  function qt() {
    var e = {
      memoizedState: null,
      baseState: null,
      baseQueue: null,
      queue: null,
      next: null
    };
    return yt === null ? ze.memoizedState = yt = e : yt = yt.next = e, yt;
  }
  function pt() {
    if (Qe === null) {
      var e = ze.alternate;
      e = e !== null ? e.memoizedState : null;
    } else e = Qe.next;
    var t = yt === null ? ze.memoizedState : yt.next;
    if (t !== null)
      yt = t, Qe = e;
    else {
      if (e === null)
        throw ze.alternate === null ? Error(o(467)) : Error(o(310));
      Qe = e, e = {
        memoizedState: Qe.memoizedState,
        baseState: Qe.baseState,
        baseQueue: Qe.baseQueue,
        queue: Qe.queue,
        next: null
      }, yt === null ? ze.memoizedState = yt = e : yt = yt.next = e;
    }
    return yt;
  }
  function Ro() {
    return { lastEffect: null, events: null, stores: null, memoCache: null };
  }
  function tl(e) {
    var t = el;
    return el += 1, Ir === null && (Ir = []), e = Gg(Ir, e, t), t = ze, (yt === null ? t.memoizedState : yt.next) === null && (t = t.alternate, ee.H = t === null || t.memoizedState === null ? Hh : Uh), e;
  }
  function Ao(e) {
    if (e !== null && typeof e == "object") {
      if (typeof e.then == "function") return tl(e);
      if (e.$$typeof === V) return;
      if (e.$$typeof === we) return Nt(e);
    }
    throw Error(o(438, String(e)));
  }
  function md(e) {
    var t = null, n = ze.updateQueue;
    if (n !== null && (t = n.memoCache), t == null) {
      var r = ze.alternate;
      r !== null && (r = r.updateQueue, r !== null && (r = r.memoCache, r != null && (t = {
        data: r.data.map(function(c) {
          return c.slice();
        }),
        index: 0
      })));
    }
    if (t == null && (t = { data: [], index: 0 }), n === null && (n = Ro(), ze.updateQueue = n), n.memoCache = t, n = t.data[t.index], n === void 0)
      for (n = t.data[t.index] = Array(e), r = 0; r < e; r++)
        n[r] = et;
    return t.index++, n;
  }
  function Cn(e, t) {
    return typeof t == "function" ? t(e) : t;
  }
  function Eo(e) {
    var t = pt();
    return gd(t, Qe, e);
  }
  function gd(e, t, n) {
    var r = e.queue;
    if (r === null) throw Error(o(311));
    r.lastRenderedReducer = n;
    var c = e.baseQueue, u = r.pending;
    if (u !== null) {
      if (c !== null) {
        var p = c.next;
        c.next = u.next, u.next = p;
      }
      t.baseQueue = c = u, r.pending = null;
    }
    if (u = e.baseState, c === null) e.memoizedState = u;
    else {
      t = c.next;
      var v = p = null, j = null, k = t, B = !1;
      do {
        var $ = k.lane & -536870913;
        if ($ !== k.lane ? (Le & $) === $ : (_n & $) === $) {
          var N = k.revertLane;
          if (N === 0)
            j !== null && (j = j.next = {
              lane: 0,
              revertLane: 0,
              gesture: null,
              action: k.action,
              hasEagerState: k.hasEagerState,
              eagerState: k.eagerState,
              next: null
            }), $ === Ba && (B = !0);
          else if ((_n & N) === N) {
            k = k.next, N === Ba && (B = !0);
            continue;
          } else
            $ = {
              lane: 0,
              revertLane: k.revertLane,
              gesture: null,
              action: k.action,
              hasEagerState: k.hasEagerState,
              eagerState: k.eagerState,
              next: null
            }, j === null ? (v = j = $, p = u) : j = j.next = $, ze.lanes |= N, na |= N;
          $ = k.action, Ka && n(u, $), u = k.hasEagerState ? k.eagerState : n(u, $);
        } else
          N = {
            lane: $,
            revertLane: k.revertLane,
            gesture: k.gesture,
            action: k.action,
            hasEagerState: k.hasEagerState,
            eagerState: k.eagerState,
            next: null
          }, j === null ? (v = j = N, p = u) : j = j.next = N, ze.lanes |= $, na |= $;
        k = k.next;
      } while (k !== null && k !== t);
      if (j === null ? p = u : j.next = v, !oi(u, e.memoizedState) && (vt = !0, B && (n = Mr, n !== null)))
        throw n;
      e.memoizedState = u, e.baseState = p, e.baseQueue = j, r.lastRenderedState = u;
    }
    return c === null && (r.lanes = 0), [e.memoizedState, r.dispatch];
  }
  function hd(e) {
    var t = pt(), n = t.queue;
    if (n === null) throw Error(o(311));
    n.lastRenderedReducer = e;
    var r = n.dispatch, c = n.pending, u = t.memoizedState;
    if (c !== null) {
      n.pending = null;
      var p = c = c.next;
      do
        u = e(u, p.action), p = p.next;
      while (p !== c);
      oi(u, t.memoizedState) || (vt = !0), t.memoizedState = u, t.baseQueue === null && (t.baseState = u), n.lastRenderedState = u;
    }
    return [u, r];
  }
  function ih(e, t, n) {
    var r = ze, c = pt(), u = ke;
    if (u) {
      if (n === void 0) throw Error(o(407));
      n = n();
    } else n = t();
    var p = !oi(
      (Qe || c).memoizedState,
      n
    );
    if (p && (c.memoizedState = n, vt = !0), c = c.queue, xd(rh.bind(null, r, c, e), [
      e
    ]), e = c.getSnapshot !== t || p || yt !== null && (yt.memoizedState.tag & 1) !== 0, Lr(
      e ? 9 : 8,
      { destroy: void 0 },
      ah.bind(null, r, c, n, t),
      null
    ), e) {
      if (r.flags |= 2048, We === null) throw Error(o(349));
      u || (_n & 127) !== 0 || nh(r, t, n);
    }
    return n;
  }
  function nh(e, t, n) {
    e.flags |= 16384, e = { getSnapshot: t, value: n }, t = ze.updateQueue, t === null ? (t = Ro(), ze.updateQueue = t, t.stores = [e]) : (n = t.stores, n === null ? t.stores = [e] : n.push(e));
  }
  function ah(e, t, n, r) {
    t.value = n, t.getSnapshot = r, sh(t) && lh(e);
  }
  function rh(e, t, n) {
    return n(function() {
      sh(t) && lh(e);
    });
  }
  function sh(e) {
    var t = e.getSnapshot;
    e = e.value;
    try {
      var n = t();
      return !oi(e, n);
    } catch {
      return !0;
    }
  }
  function lh(e) {
    var t = ka(e, 2);
    t !== null && ei(t, e, 2);
  }
  function yd(e) {
    var t = qt();
    if (typeof e == "function") {
      var n = e;
      if (e = n(), Ka) {
        Pn(!0);
        try {
          n();
        } finally {
          Pn(!1);
        }
      }
    }
    return t.memoizedState = t.baseState = e, t.queue = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: Cn,
      lastRenderedState: e
    }, t;
  }
  function oh(e, t, n, r) {
    return e.baseState = n, gd(
      e,
      Qe,
      typeof r == "function" ? r : Cn
    );
  }
  function y_(e, t, n, r, c) {
    if (zo(e)) throw Error(o(485));
    if (e = t.action, e !== null) {
      var u = {
        payload: c,
        action: e,
        next: null,
        isTransition: !0,
        status: "pending",
        value: null,
        reason: null,
        listeners: [],
        then: function(p) {
          u.listeners.push(p);
        }
      };
      ee.T !== null ? n(!0) : u.isTransition = !1, r(u), n = t.pending, n === null ? (u.next = t.pending = u, ch(t, u)) : (u.next = n.next, t.pending = n.next = u);
    }
  }
  function ch(e, t) {
    var n = t.action, r = t.payload, c = e.state;
    if (t.isTransition) {
      var u = ee.T, p = {};
      p.types = u !== null ? u.types : null, ee.T = p;
      try {
        var v = n(c, r), j = ee.S;
        j !== null && j(p, v), uh(e, t, v);
      } catch (k) {
        vd(e, t, k);
      } finally {
        u !== null && p.types !== null && (u.types = p.types), ee.T = u;
      }
    } else
      try {
        u = n(c, r), uh(e, t, u);
      } catch (k) {
        vd(e, t, k);
      }
  }
  function uh(e, t, n) {
    n !== null && typeof n == "object" && typeof n.then == "function" ? n.then(
      function(r) {
        dh(e, t, r);
      },
      function(r) {
        return vd(e, t, r);
      }
    ) : dh(e, t, n);
  }
  function dh(e, t, n) {
    t.status = "fulfilled", t.value = n, fh(t), e.state = n, t = e.pending, t !== null && (n = t.next, n === t ? e.pending = null : (n = n.next, t.next = n, ch(e, n)));
  }
  function vd(e, t, n) {
    var r = e.pending;
    if (e.pending = null, r !== null) {
      r = r.next;
      do
        t.status = "rejected", t.reason = n, fh(t), t = t.next;
      while (t !== r);
    }
    e.action = null;
  }
  function fh(e) {
    e = e.listeners;
    for (var t = 0; t < e.length; t++) (0, e[t])();
  }
  function ph(e, t) {
    return t;
  }
  function mh(e, t) {
    if (ke) {
      var n = We.formState;
      if (n !== null) {
        e: {
          var r = ze;
          if (ke) {
            if (it) {
              t: {
                for (var c = it, u = Ci; c.nodeType !== 8; ) {
                  if (!u) {
                    c = null;
                    break t;
                  }
                  if (c = wi(
                    c.nextSibling
                  ), c === null) {
                    c = null;
                    break t;
                  }
                }
                u = c.data, c = u === "F!" || u === "F" ? c : null;
              }
              if (c) {
                it = wi(
                  c.nextSibling
                ), r = c.data === "F!";
                break e;
              }
            }
            Gn(r);
          }
          r = !1;
        }
        r && (t = n[0]);
      }
    }
    return n = qt(), n.memoizedState = n.baseState = t, r = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: ph,
      lastRenderedState: t
    }, n.queue = r, n = Oh.bind(
      null,
      ze,
      r
    ), r.dispatch = n, r = yd(!1), u = jd.bind(
      null,
      ze,
      !1,
      r.queue
    ), r = qt(), c = {
      state: t,
      dispatch: null,
      action: e,
      pending: null
    }, r.queue = c, n = y_.bind(
      null,
      ze,
      c,
      u,
      n
    ), c.dispatch = n, r.memoizedState = e, [t, n, !1];
  }
  function gh(e) {
    var t = pt();
    return hh(t, Qe, e);
  }
  function hh(e, t, n) {
    if (t = gd(
      e,
      t,
      ph
    )[0], e = Eo(Cn)[0], typeof t == "object" && t !== null && typeof t.then == "function")
      try {
        var r = tl(t);
      } catch (p) {
        throw p === kr ? vo : p;
      }
    else r = t;
    t = pt();
    var c = t.queue, u = c.dispatch;
    return n !== t.memoizedState && (ze.flags |= 2048, Lr(
      9,
      { destroy: void 0 },
      v_.bind(null, c, n),
      null
    )), [r, u, e];
  }
  function v_(e, t) {
    e.action = t;
  }
  function yh(e) {
    var t = pt(), n = Qe;
    if (n !== null)
      return hh(t, n, e);
    pt(), t = t.memoizedState, n = pt();
    var r = n.queue.dispatch;
    return n.memoizedState = e, [t, r, !1];
  }
  function Lr(e, t, n, r) {
    return e = { tag: e, create: n, deps: r, inst: t, next: null }, t = ze.updateQueue, t === null && (t = Ro(), ze.updateQueue = t), n = t.lastEffect, n === null ? t.lastEffect = e.next = e : (r = n.next, n.next = e, e.next = r, t.lastEffect = e), e;
  }
  function vh() {
    return pt().memoizedState;
  }
  function To(e, t, n, r) {
    var c = qt();
    ze.flags |= e, c.memoizedState = Lr(
      1 | t,
      { destroy: void 0 },
      n,
      r === void 0 ? null : r
    );
  }
  function Do(e, t, n, r) {
    var c = pt();
    r = r === void 0 ? null : r;
    var u = c.memoizedState.inst;
    Qe !== null && r !== null && cd(r, Qe.memoizedState.deps) ? c.memoizedState = Lr(t, u, n, r) : (ze.flags |= e, c.memoizedState = Lr(
      1 | t,
      u,
      n,
      r
    ));
  }
  function xh(e, t) {
    To(8390656, 8, e, t);
  }
  function xd(e, t) {
    Do(2048, 8, e, t);
  }
  function x_(e) {
    ze.flags |= 4;
    var t = ze.updateQueue;
    if (t === null)
      t = Ro(), ze.updateQueue = t, t.events = [e];
    else {
      var n = t.events;
      n === null ? t.events = [e] : n.push(e);
    }
  }
  function bh(e) {
    var t = pt().memoizedState;
    return x_({ ref: t, nextImpl: e }), function() {
      if ((qe & 2) !== 0) throw Error(o(440));
      return t.impl.apply(void 0, arguments);
    };
  }
  function Sh(e, t) {
    return Do(4, 2, e, t);
  }
  function _h(e, t) {
    return Do(4, 4, e, t);
  }
  function Ch(e, t) {
    if (typeof t == "function") {
      e = e();
      var n = t(e);
      return function() {
        typeof n == "function" ? n() : t(null);
      };
    }
    if (t != null)
      return e = e(), t.current = e, function() {
        t.current = null;
      };
  }
  function jh(e, t, n) {
    n = n != null ? n.concat([e]) : null, Do(4, 4, Ch.bind(null, t, e), n);
  }
  function bd() {
  }
  function wh(e, t) {
    var n = pt();
    t = t === void 0 ? null : t;
    var r = n.memoizedState;
    return t !== null && cd(t, r[1]) ? r[0] : (n.memoizedState = [e, t], e);
  }
  function Rh(e, t) {
    var n = pt();
    t = t === void 0 ? null : t;
    var r = n.memoizedState;
    if (t !== null && cd(t, r[1]))
      return r[0];
    if (r = e(), Ka) {
      Pn(!0);
      try {
        e();
      } finally {
        Pn(!1);
      }
    }
    return n.memoizedState = [r, t], r;
  }
  function Sd(e, t, n) {
    return n === void 0 || (_n & 1073741824) !== 0 && (Le & 261930) === 0 ? e.memoizedState = t : (e.memoizedState = n, e = Hy(), ze.lanes |= e, na |= e, n);
  }
  function Ah(e, t, n, r) {
    return oi(n, t) ? n : Qn.current !== null ? (e = Sd(e, n, r), oi(e, t) || (vt = !0), e) : (_n & 106) === 0 || (_n & 1073741824) !== 0 && (Le & 261930) === 0 ? (vt = !0, e.memoizedState = n) : (e = Hy(), ze.lanes |= e, na |= e, t);
  }
  function Eh(e, t, n, r, c) {
    var u = ce.p;
    ce.p = u !== 0 && 8 > u ? u : 8;
    var p = ee.T, v = {};
    v.types = p !== null ? p.types : null, ee.T = v, jd(e, !1, t, n);
    try {
      var j = c(), k = ee.S;
      if (k !== null && k(v, j), j !== null && typeof j == "object" && typeof j.then == "function") {
        var B = m_(
          j,
          r
        );
        il(
          e,
          t,
          B,
          pi(e)
        );
      } else
        il(
          e,
          t,
          r,
          pi(e)
        );
    } catch ($) {
      il(
        e,
        t,
        { then: function() {
        }, status: "rejected", reason: $ },
        pi()
      );
    } finally {
      ce.p = u, p !== null && v.types !== null && (p.types = v.types), ee.T = p;
    }
  }
  function b_() {
  }
  function _d(e, t, n, r) {
    if (e.tag !== 5) throw Error(o(476));
    var c = Th(e).queue;
    Eh(
      e,
      c,
      t,
      Ze,
      n === null ? b_ : function() {
        return Dh(e), n(r);
      }
    );
  }
  function Th(e) {
    var t = e.memoizedState;
    if (t !== null) return t;
    t = {
      memoizedState: Ze,
      baseState: Ze,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: Cn,
        lastRenderedState: Ze
      },
      next: null
    };
    var n = {};
    return t.next = {
      memoizedState: n,
      baseState: n,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: Cn,
        lastRenderedState: n
      },
      next: null
    }, e.memoizedState = t, e = e.alternate, e !== null && (e.memoizedState = t), t;
  }
  function Dh(e) {
    var t = Th(e);
    t.next === null && (t = e.alternate.memoizedState), il(
      e,
      t.next.queue,
      {},
      pi()
    );
  }
  function Cd() {
    return Nt(as);
  }
  function zh() {
    return pt().memoizedState;
  }
  function Nh() {
    return pt().memoizedState;
  }
  function S_(e) {
    for (var t = e.return; t !== null; ) {
      switch (t.tag) {
        case 24:
        case 3:
          var n = pi();
          e = Xn(n);
          var r = Zn(t, e, n);
          r !== null && (ei(r, t, n), Zs(r, t, n)), t = { cache: Qu() }, e.payload = t;
          return;
      }
      t = t.return;
    }
  }
  function __(e, t, n) {
    var r = pi();
    n = {
      lane: r,
      revertLane: 0,
      gesture: null,
      action: n,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, zo(e) ? Mh(t, n) : (n = Vu(e, t, n, r), n !== null && (ei(n, e, r), kh(n, t, r)));
  }
  function Oh(e, t, n) {
    var r = pi();
    il(e, t, n, r);
  }
  function il(e, t, n, r) {
    var c = {
      lane: r,
      revertLane: 0,
      gesture: null,
      action: n,
      hasEagerState: !1,
      eagerState: null,
      next: null
    };
    if (zo(e)) Mh(t, c);
    else {
      var u = e.alternate;
      if (e.lanes === 0 && (u === null || u.lanes === 0) && (u = t.lastRenderedReducer, u !== null))
        try {
          var p = t.lastRenderedState, v = u(p, n);
          if (c.hasEagerState = !0, c.eagerState = v, oi(v, p))
            return lo(e, t, c, 0), We === null && so(), !1;
        } catch {
        } finally {
        }
      if (n = Vu(e, t, c, r), n !== null)
        return ei(n, e, r), kh(n, t, r), !0;
    }
    return !1;
  }
  function jd(e, t, n, r) {
    if (r = {
      lane: 2,
      revertLane: gf(),
      gesture: null,
      action: r,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, zo(e)) {
      if (t) throw Error(o(479));
    } else
      t = Vu(
        e,
        n,
        r,
        2
      ), t !== null && ei(t, e, 2);
  }
  function zo(e) {
    var t = e.alternate;
    return e === ze || t !== null && t === ze;
  }
  function Mh(e, t) {
    Ur = jo = !0;
    var n = e.pending;
    n === null ? t.next = t : (t.next = n.next, n.next = t), e.pending = t;
  }
  function kh(e, t, n) {
    if ((n & 4194048) !== 0) {
      var r = t.lanes;
      r &= e.pendingLanes, n |= r, t.lanes = n, Hm(e, n);
    }
  }
  var No = {
    readContext: Nt,
    use: Ao,
    useCallback: ct,
    useContext: ct,
    useEffect: ct,
    useImperativeHandle: ct,
    useLayoutEffect: ct,
    useInsertionEffect: ct,
    useMemo: ct,
    useReducer: ct,
    useRef: ct,
    useState: ct,
    useDebugValue: ct,
    useDeferredValue: ct,
    useTransition: ct,
    useSyncExternalStore: ct,
    useId: ct,
    useHostTransitionStatus: ct,
    useFormState: ct,
    useActionState: ct,
    useOptimistic: ct,
    useMemoCache: ct,
    useCacheRefresh: ct,
    useEffectEvent: ct
  }, Hh = {
    readContext: Nt,
    use: Ao,
    useCallback: function(e, t) {
      return qt().memoizedState = [
        e,
        t === void 0 ? null : t
      ], e;
    },
    useContext: Nt,
    useEffect: xh,
    useImperativeHandle: function(e, t, n) {
      n = n != null ? n.concat([e]) : null, To(
        4194308,
        4,
        Ch.bind(null, t, e),
        n
      );
    },
    useLayoutEffect: function(e, t) {
      return To(4194308, 4, e, t);
    },
    useInsertionEffect: function(e, t) {
      To(4, 2, e, t);
    },
    useMemo: function(e, t) {
      var n = qt();
      t = t === void 0 ? null : t;
      var r = e();
      if (Ka) {
        Pn(!0);
        try {
          e();
        } finally {
          Pn(!1);
        }
      }
      return n.memoizedState = [r, t], r;
    },
    useReducer: function(e, t, n) {
      var r = qt();
      if (n !== void 0) {
        var c = n(t);
        if (Ka) {
          Pn(!0);
          try {
            n(t);
          } finally {
            Pn(!1);
          }
        }
      } else c = t;
      return r.memoizedState = r.baseState = c, e = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: e,
        lastRenderedState: c
      }, r.queue = e, e = e.dispatch = __.bind(
        null,
        ze,
        e
      ), [r.memoizedState, e];
    },
    useRef: function(e) {
      var t = qt();
      return e = { current: e }, t.memoizedState = e;
    },
    useState: function(e) {
      e = yd(e);
      var t = e.queue, n = Oh.bind(null, ze, t);
      return t.dispatch = n, [e.memoizedState, n];
    },
    useDebugValue: bd,
    useDeferredValue: function(e, t) {
      var n = qt();
      return Sd(n, e, t);
    },
    useTransition: function() {
      var e = yd(!1);
      return e = Eh.bind(
        null,
        ze,
        e.queue,
        !0,
        !1
      ), qt().memoizedState = e, [!1, e];
    },
    useSyncExternalStore: function(e, t, n) {
      var r = ze, c = qt();
      if (ke) {
        if (n === void 0)
          throw Error(o(407));
        n = n();
      } else {
        if (n = t(), We === null)
          throw Error(o(349));
        (Le & 127) !== 0 || nh(r, t, n);
      }
      c.memoizedState = n;
      var u = { value: n, getSnapshot: t };
      return c.queue = u, xh(rh.bind(null, r, u, e), [
        e
      ]), r.flags |= 2048, Lr(
        9,
        { destroy: void 0 },
        ah.bind(
          null,
          r,
          u,
          n,
          t
        ),
        null
      ), n;
    },
    useId: function() {
      var e = qt(), t = We.identifierPrefix;
      if (ke) {
        var n = Yi, r = $i;
        n = (r & ~(1 << 32 - si(r) - 1)).toString(32) + n, t = "_" + t + "R_" + n, n = wo++, 0 < n && (t += "H" + n.toString(32)), t += "_";
      } else
        n = g_++, t = "_" + t + "r_" + n.toString(32) + "_";
      return e.memoizedState = t;
    },
    useHostTransitionStatus: Cd,
    useFormState: mh,
    useActionState: mh,
    useOptimistic: function(e) {
      var t = qt();
      t.memoizedState = t.baseState = e;
      var n = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: null,
        lastRenderedState: null
      };
      return t.queue = n, t = jd.bind(
        null,
        ze,
        !0,
        n
      ), n.dispatch = t, [e, t];
    },
    useMemoCache: md,
    useCacheRefresh: function() {
      return qt().memoizedState = S_.bind(
        null,
        ze
      );
    },
    useEffectEvent: function(e) {
      var t = qt(), n = { impl: e };
      return t.memoizedState = n, function() {
        if ((qe & 2) !== 0)
          throw Error(o(440));
        return n.impl.apply(void 0, arguments);
      };
    }
  }, Uh = {
    readContext: Nt,
    use: Ao,
    useCallback: wh,
    useContext: Nt,
    useEffect: xd,
    useImperativeHandle: jh,
    useInsertionEffect: Sh,
    useLayoutEffect: _h,
    useMemo: Rh,
    useReducer: Eo,
    useRef: vh,
    useState: function() {
      return Eo(Cn);
    },
    useDebugValue: bd,
    useDeferredValue: function(e, t) {
      var n = pt();
      return Ah(
        n,
        Qe.memoizedState,
        e,
        t
      );
    },
    useTransition: function() {
      var e = Eo(Cn)[0], t = pt().memoizedState;
      return [
        typeof e == "boolean" ? e : tl(e),
        t
      ];
    },
    useSyncExternalStore: ih,
    useId: zh,
    useHostTransitionStatus: Cd,
    useFormState: gh,
    useActionState: gh,
    useOptimistic: function(e, t) {
      var n = pt();
      return oh(n, Qe, e, t);
    },
    useMemoCache: md,
    useCacheRefresh: Nh,
    useEffectEvent: bh
  }, C_ = {
    readContext: Nt,
    use: Ao,
    useCallback: wh,
    useContext: Nt,
    useEffect: xd,
    useImperativeHandle: jh,
    useInsertionEffect: Sh,
    useLayoutEffect: _h,
    useMemo: Rh,
    useReducer: hd,
    useRef: vh,
    useState: function() {
      return hd(Cn);
    },
    useDebugValue: bd,
    useDeferredValue: function(e, t) {
      var n = pt();
      return Qe === null ? Sd(n, e, t) : Ah(
        n,
        Qe.memoizedState,
        e,
        t
      );
    },
    useTransition: function() {
      var e = hd(Cn)[0], t = pt().memoizedState;
      return [
        typeof e == "boolean" ? e : tl(e),
        t
      ];
    },
    useSyncExternalStore: ih,
    useId: zh,
    useHostTransitionStatus: Cd,
    useFormState: yh,
    useActionState: yh,
    useOptimistic: function(e, t) {
      var n = pt();
      return Qe !== null ? oh(n, Qe, e, t) : (n.baseState = e, [e, n.queue.dispatch]);
    },
    useMemoCache: md,
    useCacheRefresh: Nh,
    useEffectEvent: bh
  };
  function wd(e, t, n, r) {
    t = e.memoizedState, n = n(r, t), n = n == null ? t : P({}, t, n), e.memoizedState = n, e.lanes === 0 && (e.updateQueue.baseState = n);
  }
  var Rd = {
    enqueueSetState: function(e, t, n) {
      e = e._reactInternals;
      var r = pi(), c = Xn(r);
      c.payload = t, n != null && (c.callback = n), t = Zn(e, c, r), t !== null && (ei(t, e, r), Zs(t, e, r));
    },
    enqueueReplaceState: function(e, t, n) {
      e = e._reactInternals;
      var r = pi(), c = Xn(r);
      c.tag = 1, c.payload = t, n != null && (c.callback = n), t = Zn(e, c, r), t !== null && (ei(t, e, r), Zs(t, e, r));
    },
    enqueueForceUpdate: function(e, t) {
      e = e._reactInternals;
      var n = pi(), r = Xn(n);
      r.tag = 2, t != null && (r.callback = t), t = Zn(e, r, n), t !== null && (ei(t, e, n), Zs(t, e, n));
    }
  };
  function Ih(e, t, n, r, c, u, p) {
    return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(r, u, p) : t.prototype && t.prototype.isPureReactComponent ? !Vs(n, r) || !Vs(c, u) : !0;
  }
  function Lh(e, t, n, r) {
    e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(n, r), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(n, r), t.state !== e && Rd.enqueueReplaceState(t, t.state, null);
  }
  function $a(e, t) {
    var n = t;
    if ("ref" in t) {
      n = {};
      for (var r in t)
        r !== "ref" && (n[r] = t[r]);
    }
    if (e = e.defaultProps) {
      n === t && (n = P({}, n));
      for (var c in e)
        n[c] === void 0 && (n[c] = e[c]);
    }
    return n;
  }
  function Ph(e) {
    ro(e);
  }
  function Bh(e) {
    console.error(e);
  }
  function Vh(e) {
    ro(e);
  }
  function Oo(e, t) {
    try {
      var n = e.onUncaughtError;
      n(t.value, { componentStack: t.stack });
    } catch (r) {
      setTimeout(function() {
        throw r;
      });
    }
  }
  function Fh(e, t, n) {
    try {
      var r = e.onCaughtError;
      r(n.value, {
        componentStack: n.stack,
        errorBoundary: t.tag === 1 ? t.stateNode : null
      });
    } catch (c) {
      setTimeout(function() {
        throw c;
      });
    }
  }
  function Ad(e, t, n) {
    return n = Xn(n), n.tag = 3, n.payload = { element: null }, n.callback = function() {
      Oo(e, t);
    }, n;
  }
  function qh(e) {
    return e = Xn(e), e.tag = 3, e;
  }
  function Gh(e, t, n, r) {
    var c = n.type.getDerivedStateFromError;
    if (typeof c == "function") {
      var u = r.value;
      e.payload = function() {
        return c(u);
      }, e.callback = function() {
        Fh(t, n, r);
      };
    }
    var p = n.stateNode;
    p !== null && typeof p.componentDidCatch == "function" && (e.callback = function() {
      Fh(t, n, r), typeof c != "function" && (aa === null ? aa = /* @__PURE__ */ new Set([this]) : aa.add(this));
      var v = r.stack;
      this.componentDidCatch(r.value, {
        componentStack: v !== null ? v : ""
      });
    });
  }
  function j_(e, t, n, r, c) {
    if (n.flags |= 32768, r !== null && typeof r == "object" && typeof r.then == "function") {
      if (t = n.alternate, t !== null && La(
        t,
        n,
        c,
        !0
      ), n = Ot.current, n !== null) {
        switch (n.tag) {
          case 31:
          case 13:
          case 19:
            return Pt === null ? ec() : n.alternate === null && ut === 0 && (ut = 3), n.flags &= -257, n.flags |= 65536, n.lanes = c, r === xo ? n.flags |= 16384 : (t = n.updateQueue, t === null ? n.updateQueue = /* @__PURE__ */ new Set([r]) : t.add(r), ff(e, r, c)), !1;
          case 22:
            return n.flags |= 65536, r === xo ? n.flags |= 16384 : (t = n.updateQueue, t === null ? (t = {
              transitions: null,
              markerInstances: null,
              retryQueue: /* @__PURE__ */ new Set([r])
            }, n.updateQueue = t) : (n = t.retryQueue, n === null ? t.retryQueue = /* @__PURE__ */ new Set([r]) : n.add(r)), ff(e, r, c)), !1;
        }
        throw Error(o(435, n.tag));
      }
      return ff(e, r, c), ec(), !1;
    }
    if (ke)
      return t = Ot.current, t !== null ? ((t.flags & 65536) === 0 && (t.flags |= 256), t.flags |= 65536, t.lanes = c, r !== $u && (e = Error(o(422), { cause: r }), Gs(bi(e, n)))) : (r !== $u && (t = Error(o(423), {
        cause: r
      }), Gs(
        bi(t, n)
      )), e = e.current.alternate, e.flags |= 65536, c &= -c, e.lanes |= c, r = bi(r, n), c = Ad(
        e.stateNode,
        r,
        c
      ), nd(e, c), ut !== 4 && (ut = 2)), !1;
    var u = Error(o(520), { cause: r });
    if (u = bi(u, n), ul === null ? ul = [u] : ul.push(u), ut !== 4 && (ut = 2), t === null) return !0;
    r = bi(r, n), n = t;
    do {
      switch (n.tag) {
        case 3:
          return n.flags |= 65536, e = c & -c, n.lanes |= e, e = Ad(n.stateNode, r, e), nd(n, e), !1;
        case 1:
          if (t = n.type, u = n.stateNode, (n.flags & 128) === 0 && (typeof t.getDerivedStateFromError == "function" || u !== null && typeof u.componentDidCatch == "function" && (aa === null || !aa.has(u))))
            return n.flags |= 65536, c &= -c, n.lanes |= c, c = qh(c), Gh(
              c,
              e,
              n,
              r
            ), nd(n, c), !1;
          break;
        case 22:
          if (n.memoizedState !== null)
            return n.flags |= 65536, !1;
      }
      n = n.return;
    } while (n !== null);
    return !1;
  }
  var Ed = Error(o(461)), vt = !1;
  function St(e, t, n, r) {
    t.child = e === null ? Xg(t, null, n, r) : Ga(
      t,
      e.child,
      n,
      r
    );
  }
  function Kh(e, t, n, r, c) {
    n = n.render;
    var u = t.ref;
    if ("ref" in r) {
      var p = {};
      for (var v in r)
        v !== "ref" && (p[v] = r[v]);
    } else p = r;
    return Pa(t), r = ud(
      e,
      t,
      n,
      p,
      u,
      c
    ), v = dd(), e !== null && !vt ? (fd(e, t, c), jn(e, t, c)) : (ke && v && fo(t), t.flags |= 1, St(e, t, r, c), t.child);
  }
  function $h(e, t, n, r, c) {
    if (e === null) {
      var u = n.type;
      return typeof u == "function" && !Fu(u) && u.defaultProps === void 0 && n.compare === null ? (t.tag = 15, t.type = u, Yh(
        e,
        t,
        u,
        r,
        c
      )) : (e = co(
        n.type,
        null,
        r,
        t,
        t.mode,
        c
      ), e.ref = t.ref, e.return = t, t.child = e);
    }
    if (u = e.child, !Hd(e, c)) {
      var p = u.memoizedProps;
      if (n = n.compare, n = n !== null ? n : Vs, n(p, r) && e.ref === t.ref)
        return jn(e, t, c);
    }
    return t.flags |= 1, e = vn(u, r), e.ref = t.ref, e.return = t, t.child = e;
  }
  function Yh(e, t, n, r, c) {
    if (e !== null) {
      var u = e.memoizedProps;
      if (Vs(u, r) && e.ref === t.ref)
        if (vt = !1, t.pendingProps = r = u, Hd(e, c))
          (e.flags & 131072) !== 0 && (vt = !0);
        else
          return t.lanes = e.lanes, jn(e, t, c);
    }
    return Td(
      e,
      t,
      n,
      r,
      c
    );
  }
  function Xh(e, t, n, r) {
    var c = r.children, u = e !== null ? e.memoizedState : null;
    if (e === null && t.stateNode === null && (t.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), r.mode === "hidden") {
      if ((t.flags & 128) !== 0) {
        if (u = u !== null ? u.baseLanes | n : n, e !== null) {
          for (r = t.child = e.child, c = 0; r !== null; )
            c = c | r.lanes | r.childLanes, r = r.sibling;
          r = c & ~u;
        } else r = 0, t.child = null;
        return Zh(
          e,
          t,
          u,
          n,
          r
        );
      }
      if ((n & 536870912) !== 0)
        t.memoizedState = { baseLanes: 0, cachePool: null }, e !== null && yo(
          t,
          u !== null ? u.cachePool : null
        ), u !== null ? Jg(t, u) : rd(), Wg(t);
      else
        return r = t.lanes = 536870912, Zh(
          e,
          t,
          u !== null ? u.baseLanes | n : n,
          n,
          r
        );
    } else
      u !== null ? (yo(t, u.cachePool), Jg(t, u), Wn(), t.memoizedState = null) : (e !== null && yo(t, null), rd(), Wn());
    return St(e, t, c, n), t.child;
  }
  function nl(e, t) {
    return e !== null && e.tag === 22 || t.stateNode !== null || (t.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), t.sibling;
  }
  function Zh(e, t, n, r, c) {
    var u = Wu();
    return u = u === null ? null : { parent: ht._currentValue, pool: u }, t.memoizedState = {
      baseLanes: n,
      cachePool: u
    }, e !== null && yo(t, null), rd(), Wg(t), e !== null && La(e, t, r, !0), t.childLanes = c, null;
  }
  function Mo(e, t) {
    return t = ko(
      { mode: t.mode, children: t.children },
      e.mode
    ), t.ref = e.ref, e.child = t, t.return = e, t;
  }
  function Qh(e, t, n) {
    return Ga(t, e.child, null, n), e = Mo(t, t.pendingProps), e.flags |= 2, ci(t), t.memoizedState = null, e;
  }
  function w_(e, t, n) {
    var r = t.pendingProps, c = (t.flags & 128) !== 0;
    if (t.flags &= -129, e === null) {
      if (ke) {
        if (r.mode === "hidden")
          return e = Mo(t, r), t.lanes = 536870912, e.memoizedState = { baseLanes: 0, cachePool: null }, nl(null, e);
        if (ld(t), (e = it) ? (e = Cv(
          e,
          Ci
        ), e = e !== null && e.data === "&" ? e : null, e !== null && (t.memoizedState = {
          dehydrated: e,
          treeContext: Fn !== null ? { id: $i, overflow: Yi } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, n = Mg(e), n.return = t, t.child = n, wt = t, it = null)) : e = null, e === null) throw Gn(t);
        return t.lanes = 536870912, null;
      }
      return Mo(t, r);
    }
    var u = e.memoizedState;
    if (u !== null) {
      var p = u.dehydrated;
      if (ld(t), c)
        if (t.flags & 256)
          t.flags &= -257, t = Qh(
            e,
            t,
            n
          );
        else if (t.memoizedState !== null)
          t.child = e.child, t.flags |= 128, t = null;
        else throw Error(o(558));
      else if (vt || La(e, t, n, !1), c = (n & e.childLanes) !== 0, vt || c) {
        if (Qn.current === null) {
          if (r = We, r !== null && (p = Um(r, n), p !== 0 && p !== u.retryLane))
            throw u.retryLane = p, ka(e, p), ei(r, e, p), Ed;
          ec();
        }
        t = Qh(
          e,
          t,
          n
        );
      } else
        e = u.treeContext, it = wi(p.nextSibling), wt = t, ke = !0, qn = null, Ci = !1, e !== null && Ug(t, e), t = Mo(t, r), t.flags |= 134221824;
      return t;
    }
    return e = vn(e.child, {
      mode: r.mode,
      children: r.children
    }), e.ref = t.ref, t.child = e, e.return = t, e;
  }
  function Pr(e, t) {
    var n = t.ref;
    if (n === null)
      e !== null && e.ref !== null && (t.flags |= 4194816);
    else {
      if (typeof n != "function" && typeof n != "object")
        throw Error(o(284));
      (e === null || e.ref !== n) && (t.flags |= 4194816);
    }
  }
  function Td(e, t, n, r, c) {
    return Pa(t), n = ud(
      e,
      t,
      n,
      r,
      void 0,
      c
    ), r = dd(), e !== null && !vt ? (fd(e, t, c), jn(e, t, c)) : (ke && r && fo(t), t.flags |= 1, St(e, t, n, c), t.child);
  }
  function Jh(e, t, n, r, c, u) {
    return Pa(t), t.updateQueue = null, n = th(
      t,
      r,
      n,
      c
    ), eh(e), r = dd(), e !== null && !vt ? (fd(e, t, u), jn(e, t, u)) : (ke && r && fo(t), t.flags |= 1, St(e, t, n, u), t.child);
  }
  function Wh(e, t, n, r, c) {
    if (Pa(t), t.stateNode === null) {
      var u = Dr, p = n.contextType;
      typeof p == "object" && p !== null && (u = Nt(p)), u = new n(r, u), t.memoizedState = u.state !== null && u.state !== void 0 ? u.state : null, u.updater = Rd, t.stateNode = u, u._reactInternals = t, u = t.stateNode, u.props = r, u.state = t.memoizedState, u.refs = {}, td(t), p = n.contextType, u.context = typeof p == "object" && p !== null ? Nt(p) : Dr, u.state = t.memoizedState, p = n.getDerivedStateFromProps, typeof p == "function" && (wd(
        t,
        n,
        p,
        r
      ), u.state = t.memoizedState), typeof n.getDerivedStateFromProps == "function" || typeof u.getSnapshotBeforeUpdate == "function" || typeof u.UNSAFE_componentWillMount != "function" && typeof u.componentWillMount != "function" || (p = u.state, typeof u.componentWillMount == "function" && u.componentWillMount(), typeof u.UNSAFE_componentWillMount == "function" && u.UNSAFE_componentWillMount(), p !== u.state && Rd.enqueueReplaceState(u, u.state, null), Js(t, r, u, c), Qs(), u.state = t.memoizedState), typeof u.componentDidMount == "function" && (t.flags |= 4194308), r = !0;
    } else if (e === null) {
      u = t.stateNode;
      var v = t.memoizedProps, j = $a(n, v);
      u.props = j;
      var k = u.context, B = n.contextType;
      p = Dr, typeof B == "object" && B !== null && (p = Nt(B));
      var $ = n.getDerivedStateFromProps;
      B = typeof $ == "function" || typeof u.getSnapshotBeforeUpdate == "function", v = t.pendingProps !== v, B || typeof u.UNSAFE_componentWillReceiveProps != "function" && typeof u.componentWillReceiveProps != "function" || (v || k !== p) && Lh(
        t,
        u,
        r,
        p
      ), Yn = !1;
      var N = t.memoizedState;
      u.state = N, Js(t, r, u, c), Qs(), k = t.memoizedState, v || N !== k || Yn ? (typeof $ == "function" && (wd(
        t,
        n,
        $,
        r
      ), k = t.memoizedState), (j = Yn || Ih(
        t,
        n,
        j,
        r,
        N,
        k,
        p
      )) ? (B || typeof u.UNSAFE_componentWillMount != "function" && typeof u.componentWillMount != "function" || (typeof u.componentWillMount == "function" && u.componentWillMount(), typeof u.UNSAFE_componentWillMount == "function" && u.UNSAFE_componentWillMount()), typeof u.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof u.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = r, t.memoizedState = k), u.props = r, u.state = k, u.context = p, r = j) : (typeof u.componentDidMount == "function" && (t.flags |= 4194308), r = !1);
    } else {
      u = t.stateNode, id(e, t), p = t.memoizedProps, B = $a(n, p), u.props = B, $ = t.pendingProps, N = u.context, k = n.contextType, j = Dr, typeof k == "object" && k !== null && (j = Nt(k)), v = n.getDerivedStateFromProps, (k = typeof v == "function" || typeof u.getSnapshotBeforeUpdate == "function") || typeof u.UNSAFE_componentWillReceiveProps != "function" && typeof u.componentWillReceiveProps != "function" || (p !== $ || N !== j) && Lh(
        t,
        u,
        r,
        j
      ), Yn = !1, N = t.memoizedState, u.state = N, Js(t, r, u, c), Qs();
      var L = t.memoizedState;
      p !== $ || N !== L || Yn || e !== null && e.dependencies !== null && go(e.dependencies) ? (typeof v == "function" && (wd(
        t,
        n,
        v,
        r
      ), L = t.memoizedState), (B = Yn || Ih(
        t,
        n,
        B,
        r,
        N,
        L,
        j
      ) || e !== null && e.dependencies !== null && go(e.dependencies)) ? (k || typeof u.UNSAFE_componentWillUpdate != "function" && typeof u.componentWillUpdate != "function" || (typeof u.componentWillUpdate == "function" && u.componentWillUpdate(r, L, j), typeof u.UNSAFE_componentWillUpdate == "function" && u.UNSAFE_componentWillUpdate(
        r,
        L,
        j
      )), typeof u.componentDidUpdate == "function" && (t.flags |= 4), typeof u.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof u.componentDidUpdate != "function" || p === e.memoizedProps && N === e.memoizedState || (t.flags |= 4), typeof u.getSnapshotBeforeUpdate != "function" || p === e.memoizedProps && N === e.memoizedState || (t.flags |= 1024), t.memoizedProps = r, t.memoizedState = L), u.props = r, u.state = L, u.context = j, r = B) : (typeof u.componentDidUpdate != "function" || p === e.memoizedProps && N === e.memoizedState || (t.flags |= 4), typeof u.getSnapshotBeforeUpdate != "function" || p === e.memoizedProps && N === e.memoizedState || (t.flags |= 1024), r = !1);
    }
    return u = r, Pr(e, t), r = (t.flags & 128) !== 0, u || r ? (u = t.stateNode, n = r && typeof n.getDerivedStateFromError != "function" ? null : u.render(), t.flags |= 1, e !== null && r ? (t.child = Ga(
      t,
      e.child,
      null,
      c
    ), t.child = Ga(
      t,
      null,
      n,
      c
    )) : St(e, t, n, c), t.memoizedState = u.state, e = t.child) : e = jn(
      e,
      t,
      c
    ), e;
  }
  function ey(e, t, n, r) {
    return Ua(), t.flags |= 256, St(e, t, n, r), t.child;
  }
  var Dd = {
    dehydrated: null,
    treeContext: null,
    retryLane: 0,
    hydrationErrors: null
  };
  function zd(e) {
    return { baseLanes: e, cachePool: Fg() };
  }
  function Nd(e, t, n) {
    return e = e !== null ? e.childLanes & ~n : 0, t && (e |= fi), e;
  }
  function ty(e, t, n) {
    var r = t.pendingProps, c = !1, u = (t.flags & 128) !== 0, p;
    if ((p = u) || (p = e !== null && e.memoizedState === null ? !1 : (Mt.current & 2) !== 0), p && (c = !0, t.flags &= -129), p = (t.flags & 32) !== 0, t.flags &= -33, e === null) {
      if (ke) {
        if (c ? Jn(t) : Wn(), (e = it) ? (e = Cv(
          e,
          Ci
        ), e = e !== null && e.data !== "&" ? e : null, e !== null && (t.memoizedState = {
          dehydrated: e,
          treeContext: Fn !== null ? { id: $i, overflow: Yi } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, n = Mg(e), n.return = t, t.child = n, wt = t, it = null)) : e = null, e === null) throw Gn(t);
        return Nf(e) ? t.lanes = 32 : t.lanes = 536870912, null;
      }
      return u = r.children, r = r.fallback, c ? (Wn(), c = t.mode, u = ko(
        { mode: "hidden", children: u },
        c
      ), r = Ha(
        r,
        c,
        n,
        null
      ), u.return = t, r.return = t, u.sibling = r, t.child = u, r = t.child, r.memoizedState = zd(n), r.childLanes = Nd(
        e,
        p,
        n
      ), t.memoizedState = Dd, nl(null, r)) : (Jn(t), Od(t, u));
    }
    var v = e.memoizedState;
    if (v !== null) {
      var j = v.dehydrated;
      if (j !== null)
        return R_(
          e,
          t,
          u,
          p,
          r,
          j,
          v,
          n
        );
    }
    return c ? (Wn(), c = r.fallback, u = t.mode, v = e.child, j = v.sibling, r = vn(v, {
      mode: "hidden",
      children: r.children
    }), r.subtreeFlags = v.subtreeFlags & 1206910976, j !== null ? c = vn(j, c) : (c = Ha(
      c,
      u,
      n,
      null
    ), c.flags |= 2), c.return = t, r.return = t, r.sibling = c, t.child = r, nl(null, r), r = t.child, c = e.child.memoizedState, c === null ? c = zd(n) : (u = c.cachePool, u !== null ? (v = ht._currentValue, u = u.parent !== v ? { parent: v, pool: v } : u) : u = Fg(), c = {
      baseLanes: c.baseLanes | n,
      cachePool: u
    }), r.memoizedState = c, r.childLanes = Nd(
      e,
      p,
      n
    ), t.memoizedState = Dd, nl(e.child, r)) : (Jn(t), n = e.child, e = n.sibling, n = vn(n, {
      mode: "visible",
      children: r.children
    }), n.return = t, n.sibling = null, e !== null && (p = t.deletions, p === null ? (t.deletions = [e], t.flags |= 16) : p.push(e)), t.child = n, t.memoizedState = null, n);
  }
  function Od(e, t) {
    return t = ko(
      { mode: "visible", children: t },
      e.mode
    ), t.return = e, e.child = t;
  }
  function ko(e, t) {
    return e = Zt(22, e, null, t), e.lanes = 0, e;
  }
  function Ho(e, t, n) {
    return Ga(t, e.child, null, n), e = Od(
      t,
      t.pendingProps.children
    ), e.flags |= 2, t.memoizedState = null, e;
  }
  function R_(e, t, n, r, c, u, p, v) {
    if (n)
      return t.flags & 256 ? (Jn(t), t.flags &= -257, Ho(
        e,
        t,
        v
      )) : t.memoizedState !== null ? (Wn(), t.child = e.child, t.flags |= 128, null) : (Wn(), u = c.fallback, p = t.mode, c = ko(
        { mode: "visible", children: c.children },
        p
      ), u = Ha(
        u,
        p,
        v,
        null
      ), u.flags |= 2, c.return = t, u.return = t, c.sibling = u, t.child = c, Ga(t, e.child, null, v), c = t.child, c.memoizedState = zd(v), c.childLanes = Nd(
        e,
        r,
        v
      ), t.memoizedState = Dd, nl(null, c));
    if (Jn(t), Nf(u)) {
      if (r = u.nextSibling && u.nextSibling.dataset, r) var j = r.dgst;
      return r = j, r !== "" && (c = Error(o(419)), c.stack = "", c.digest = r, Gs({ value: c, source: null, stack: null })), Ho(
        e,
        t,
        v
      );
    }
    if (vt || La(e, t, v, !1), r = (v & e.childLanes) !== 0, vt || r) {
      if (Qn.current !== null)
        return Ho(
          e,
          t,
          v
        );
      if (r = We, r !== null && (c = Um(
        r,
        v
      ), c !== 0 && c !== p.retryLane))
        throw p.retryLane = c, ka(e, c), ei(r, e, c), Ed;
      return zf(u) || ec(), Ho(
        e,
        t,
        v
      );
    }
    return zf(u) ? (t.flags |= 192, t.child = e.child, null) : (e = p.treeContext, it = wi(u.nextSibling), wt = t, ke = !0, qn = null, Ci = !1, e !== null && Ug(t, e), t = Od(
      t,
      c.children
    ), t.flags |= 134221824, t);
  }
  function iy(e, t, n) {
    e.lanes |= t;
    var r = e.alternate;
    r !== null && (r.lanes |= t), mo(e.return, t, n);
  }
  function ny(e) {
    for (var t = null; e !== null; ) {
      var n = e.alternate;
      n !== null && Co(n) === null && (t = e), e = e.sibling;
    }
    return t;
  }
  function Uo(e, t, n, r, c, u) {
    var p = e.memoizedState;
    p === null ? e.memoizedState = {
      isBackwards: t,
      rendering: null,
      renderingStartTime: 0,
      last: r,
      tail: n,
      tailMode: c,
      treeForkCount: u
    } : (p.isBackwards = t, p.rendering = null, p.renderingStartTime = 0, p.last = r, p.tail = n, p.tailMode = c, p.treeForkCount = u);
  }
  function Md(e) {
    var t = e.child;
    for (e.child = null; t !== null; ) {
      var n = t.sibling;
      t.sibling = e.child, e.child = t, t = n;
    }
  }
  function kd(e, t, n) {
    var r = t.pendingProps, c = r.revealOrder, u = r.tail;
    r = r.children;
    var p = Mt.current;
    if (t.flags & 128)
      return Ws(t, p), null;
    var v = (p & 2) !== 0;
    if (v ? (p = p & 1 | 2, t.flags |= 128) : p &= 1, Ws(t, p), c === "backwards" && e !== null ? (Md(e), St(e, t, r, n), Md(e)) : St(e, t, r, n), r = ke ? qs : 0, !v && e !== null && (e.flags & 128) !== 0)
      e: for (e = t.child; e !== null; ) {
        if (e.tag === 13)
          e.memoizedState !== null && iy(e, n, t);
        else if (e.tag === 19)
          iy(e, n, t);
        else if (e.child !== null) {
          e.child.return = e, e = e.child;
          continue;
        }
        if (e === t) break e;
        for (; e.sibling === null; ) {
          if (e.return === null || e.return === t)
            break e;
          e = e.return;
        }
        e.sibling.return = e.return, e = e.sibling;
      }
    switch (c) {
      case "backwards":
        n = ny(t.child), n === null ? (c = t.child, t.child = null) : (c = n.sibling, n.sibling = null, Md(t)), Uo(
          t,
          !0,
          c,
          null,
          u,
          r
        );
        break;
      case "unstable_legacy-backwards":
        for (n = null, c = t.child, t.child = null; c !== null; ) {
          if (e = c.alternate, e !== null && Co(e) === null) {
            t.child = c;
            break;
          }
          e = c.sibling, c.sibling = n, n = c, c = e;
        }
        Uo(
          t,
          !0,
          n,
          null,
          u,
          r
        );
        break;
      case "together":
        Uo(
          t,
          !1,
          null,
          null,
          void 0,
          r
        );
        break;
      case "independent":
        t.memoizedState = null;
        break;
      default:
        n = ny(t.child), n === null ? (c = t.child, t.child = null) : (c = n.sibling, n.sibling = null), Uo(
          t,
          !1,
          c,
          n,
          u,
          r
        );
    }
    return t.child;
  }
  function ay(e, t, n) {
    var r = t.pendingProps;
    return Kn(t, t.type, r.value), St(e, t, r.children, n), t.child;
  }
  function jn(e, t, n) {
    if (e !== null && (t.dependencies = e.dependencies), na |= t.lanes, (n & t.childLanes) === 0)
      if (e !== null) {
        if (La(
          e,
          t,
          n,
          !1
        ), (n & t.childLanes) === 0)
          return null;
      } else return null;
    if (e !== null && t.child !== e.child)
      throw Error(o(153));
    if (t.child !== null) {
      for (e = t.child, n = vn(e, e.pendingProps), t.child = n, n.return = t; e.sibling !== null; )
        e = e.sibling, n = n.sibling = vn(e, e.pendingProps), n.return = t;
      n.sibling = null;
    }
    return t.child;
  }
  function Hd(e, t) {
    return (e.lanes & t) !== 0 ? !0 : (e = e.dependencies, !!(e !== null && go(e)));
  }
  function A_(e, t, n) {
    switch (t.tag) {
      case 3:
        Oi(t, t.stateNode.containerInfo), Kn(t, ht, e.memoizedState.cache), Ua();
        break;
      case 27:
      case 5:
        Me(t);
        break;
      case 4:
        Oi(t, t.stateNode.containerInfo);
        break;
      case 10:
        Kn(
          t,
          t.type,
          t.memoizedProps.value
        );
        break;
      case 31:
        if (t.memoizedState !== null)
          return t.flags |= 128, ld(t), null;
        break;
      case 13:
        var r = t.memoizedState;
        if (r !== null) {
          if (r.dehydrated !== null)
            return Jn(t), t.flags |= 128, null;
          r = La(
            e,
            t,
            n,
            !1
          );
          var c = t.child.childLanes;
          return r || (n & c) !== 0 ? ty(e, t, n) : (Jn(t), e = jn(
            e,
            t,
            n
          ), e !== null ? e.sibling : null);
        }
        Jn(t);
        break;
      case 19:
        if (t.flags & 128)
          return kd(
            e,
            t,
            n
          );
        if (c = (e.flags & 128) !== 0, r = (n & t.childLanes) !== 0, r || (La(
          e,
          t,
          n,
          !1
        ), r = (n & t.childLanes) !== 0), c) {
          if (r)
            return kd(
              e,
              t,
              n
            );
          t.flags |= 128;
        }
        if (c = t.memoizedState, c !== null && (c.rendering = null, c.tail = null, c.lastEffect = null), Ws(t, Mt.current), r) break;
        return null;
      case 22:
        return t.lanes = 0, Xh(
          e,
          t,
          n,
          t.pendingProps
        );
      case 24:
        Kn(t, ht, e.memoizedState.cache);
    }
    return jn(e, t, n);
  }
  function ry(e, t, n) {
    if (e !== null)
      if (e.memoizedProps !== t.pendingProps)
        vt = !0;
      else {
        if (!Hd(e, n) && (t.flags & 128) === 0)
          return vt = !1, A_(
            e,
            t,
            n
          );
        vt = (e.flags & 131072) !== 0;
      }
    else
      vt = !1, ke && (t.flags & 1048576) !== 0 && Hg(t, qs, t.index);
    switch (t.lanes = 0, t.tag) {
      case 16:
        e: {
          var r = t.pendingProps;
          if (e = Fa(t.elementType), t.type = e, typeof e == "function")
            Fu(e) ? (r = $a(e, r), t.tag = 1, t = Wh(
              null,
              t,
              e,
              r,
              n
            )) : (t.tag = 0, t = Td(
              null,
              t,
              e,
              r,
              n
            ));
          else {
            if (e != null) {
              var c = e.$$typeof;
              if (c === J) {
                t.tag = 11, t = Kh(
                  null,
                  t,
                  e,
                  r,
                  n
                );
                break e;
              } else if (c === le) {
                t.tag = 14, t = $h(
                  null,
                  t,
                  e,
                  r,
                  n
                );
                break e;
              } else if (c === we) {
                t.tag = 10, t.type = e, t = ay(
                  null,
                  t,
                  n
                );
                break e;
              }
            }
            throw t = _e(e) || e, Error(o(306, t, ""));
          }
        }
        return t;
      case 0:
        return Td(
          e,
          t,
          t.type,
          t.pendingProps,
          n
        );
      case 1:
        return r = t.type, c = $a(
          r,
          t.pendingProps
        ), Wh(
          e,
          t,
          r,
          c,
          n
        );
      case 3:
        e: {
          if (Oi(
            t,
            t.stateNode.containerInfo
          ), e === null) throw Error(o(387));
          r = t.pendingProps;
          var u = t.memoizedState;
          c = u.element, id(e, t), Js(t, r, null, n);
          var p = t.memoizedState;
          if (r = p.cache, Kn(t, ht, r), r !== u.cache && Zu(
            t,
            [ht],
            n,
            !0
          ), Qs(), r = p.element, u.isDehydrated)
            if (u = {
              element: r,
              isDehydrated: !1,
              cache: p.cache
            }, t.updateQueue.baseState = u, t.memoizedState = u, t.flags & 256) {
              t = ey(
                e,
                t,
                r,
                n
              );
              break e;
            } else if (r !== c) {
              c = bi(
                Error(o(424)),
                t
              ), Gs(c), t = ey(
                e,
                t,
                r,
                n
              );
              break e;
            } else {
              switch (e = t.stateNode.containerInfo, e.nodeType) {
                case 9:
                  e = e.body;
                  break;
                default:
                  e = e.nodeName === "HTML" ? e.ownerDocument.body : e;
              }
              for (it = wi(e.firstChild), wt = t, ke = !0, qn = null, Ci = !0, n = Xg(
                t,
                null,
                r,
                n
              ), t.child = n; n; )
                n.flags = n.flags & -3 | 134221824, n = n.sibling;
            }
          else {
            if (Ua(), r === c) {
              t = jn(
                e,
                t,
                n
              );
              break e;
            }
            St(e, t, r, n);
          }
          t = t.child;
        }
        return t;
      case 26:
        return Pr(e, t), e === null ? (n = Dv(
          t.type,
          null,
          t.pendingProps,
          null
        )) ? t.memoizedState = n : ke || (t.stateNode = cv(
          t.type,
          t.pendingProps,
          Vt.current,
          t
        )) : t.memoizedState = Dv(
          t.type,
          e.memoizedProps,
          t.pendingProps,
          e.memoizedState
        ), null;
      case 27:
        return Me(t), e === null && ke && (r = t.stateNode = Rv(
          t.type,
          t.pendingProps,
          Vt.current
        ), wt = t, Ci = !0, c = it, la(t.type) ? (Of = c, it = wi(r.firstChild)) : it = c), St(
          e,
          t,
          t.pendingProps.children,
          n
        ), Pr(e, t), e === null && (t.flags |= 4194304), t.child;
      case 5:
        return e === null && ke && ((c = r = it) && (r = SC(
          r,
          t.type,
          t.pendingProps,
          Ci
        ), r !== null ? (t.stateNode = r, wt = t, it = wi(r.firstChild), Ci = !1, c = !0) : c = !1), c || Gn(t)), Me(t), c = t.type, u = t.pendingProps, p = e !== null ? e.memoizedProps : null, r = u.children, jf(c, u) ? r = null : p !== null && jf(c, p) && (t.flags |= 32), t.memoizedState !== null && (c = ud(
          e,
          t,
          h_,
          null,
          null,
          n
        ), as._currentValue = c), Pr(e, t), St(e, t, r, n), t.child;
      case 6:
        return e === null && ke && ((e = n = it) && (n = _C(
          n,
          t.pendingProps,
          Ci
        ), n !== null ? (t.stateNode = n, wt = t, it = null, e = !0) : e = !1), e || Gn(t)), null;
      case 13:
        return ty(e, t, n);
      case 4:
        return Oi(
          t,
          t.stateNode.containerInfo
        ), r = t.pendingProps, e === null ? t.child = Ga(
          t,
          null,
          r,
          n
        ) : St(e, t, r, n), t.child;
      case 11:
        return Kh(
          e,
          t,
          t.type,
          t.pendingProps,
          n
        );
      case 7:
        return r = t.pendingProps, Pr(e, t), St(e, t, r, n), t.child;
      case 8:
        return St(
          e,
          t,
          t.pendingProps.children,
          n
        ), t.child;
      case 12:
        return St(
          e,
          t,
          t.pendingProps.children,
          n
        ), t.child;
      case 10:
        return ay(e, t, n);
      case 9:
        return c = t.type._context, r = t.pendingProps.children, Pa(t), c = Nt(c), r = r(c), t.flags |= 1, St(e, t, r, n), t.child;
      case 14:
        return $h(
          e,
          t,
          t.type,
          t.pendingProps,
          n
        );
      case 15:
        return Yh(
          e,
          t,
          t.type,
          t.pendingProps,
          n
        );
      case 19:
        return kd(e, t, n);
      case 31:
        return w_(e, t, n);
      case 22:
        return Xh(
          e,
          t,
          n,
          t.pendingProps
        );
      case 24:
        return Pa(t), r = Nt(ht), e === null ? (c = Wu(), c === null && (c = We, u = Qu(), c.pooledCache = u, u.refCount++, u !== null && (c.pooledCacheLanes |= n), c = u), t.memoizedState = { parent: r, cache: c }, td(t), Kn(t, ht, c)) : ((e.lanes & n) !== 0 && (id(e, t), Js(t, null, null, n), Qs()), c = e.memoizedState, u = t.memoizedState, c.parent !== r ? (c = { parent: r, cache: r }, t.memoizedState = c, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = c), Kn(t, ht, r)) : (r = u.cache, Kn(t, ht, r), r !== c.cache && Zu(
          t,
          [ht],
          n,
          !0
        ))), St(
          e,
          t,
          t.pendingProps.children,
          n
        ), t.child;
      case 30:
        return t.stateNode === null && (t.stateNode = {
          autoName: null,
          paired: null,
          clones: null,
          ref: null
        }), r = t.pendingProps, r.name != null && r.name !== "auto" ? t.flags |= e === null ? 18882560 : 18874368 : ke && fo(t), e !== null && e.memoizedProps.name !== r.name ? t.flags |= 4194816 : Pr(e, t), St(e, t, r.children, n), t.child;
      case 29:
        throw t.pendingProps;
    }
    throw Error(o(156, t.tag));
  }
  function wn(e) {
    e.flags |= 4;
  }
  function Ud(e, t, n, r, c) {
    var u;
    if ((u = (e.mode & 32) !== 0) && (u = n === null ? Mv(t, r) : Mv(t, r) && (r.src !== n.src || r.srcSet !== n.srcSet)), u) {
      if (e.flags |= 16777216, (c & 335544128) === c)
        if (e.stateNode.complete) e.flags |= 8192;
        else if (Py()) e.flags |= 8192;
        else
          throw qa = xo, ed;
    } else e.flags &= -16777217;
  }
  function sy(e, t) {
    if (t.type !== "stylesheet" || (t.state.loading & 4) !== 0)
      e.flags &= -16777217;
    else if (e.flags |= 16777216, !kv(t))
      if (Py()) e.flags |= 8192;
      else
        throw qa = xo, ed;
  }
  function Io(e, t) {
    t !== null && (e.flags |= 4), e.flags & 16384 && (t = e.tag !== 22 ? Mm() : 536870912, e.lanes |= t, Gr |= t);
  }
  function al(e, t) {
    if (!ke)
      switch (e.tailMode) {
        case "visible":
          break;
        case "collapsed":
          for (var n = e.tail, r = null; n !== null; )
            n.alternate !== null && (r = n), n = n.sibling;
          r === null ? t || e.tail === null ? e.tail = null : e.tail.sibling = null : r.sibling = null;
          break;
        default:
          for (t = e.tail, n = null; t !== null; )
            t.alternate !== null && (n = t), t = t.sibling;
          n === null ? e.tail = null : n.sibling = null;
      }
  }
  function nt(e) {
    var t = e.alternate !== null && e.alternate.child === e.child, n = 0, r = 0;
    if (t)
      for (var c = e.child; c !== null; )
        n |= c.lanes | c.childLanes, r |= c.subtreeFlags & 1206910976, r |= c.flags & 1206910976, c.return = e, c = c.sibling;
    else
      for (c = e.child; c !== null; )
        n |= c.lanes | c.childLanes, r |= c.subtreeFlags, r |= c.flags, c.return = e, c = c.sibling;
    return e.subtreeFlags |= r, e.childLanes = n, t;
  }
  function E_(e, t, n) {
    var r = t.pendingProps;
    switch (Ku(t), t.tag) {
      case 16:
      case 15:
      case 0:
      case 11:
      case 7:
      case 8:
      case 12:
      case 9:
      case 14:
        return nt(t), null;
      case 1:
        return nt(t), null;
      case 3:
        return n = t.stateNode, r = null, e !== null && (r = e.memoizedState.cache), t.memoizedState.cache !== r && (t.flags |= 2048), Sn(ht), ie(), n.pendingContext && (n.context = n.pendingContext, n.pendingContext = null), (e === null || e.child === null) && (Or(t) ? wn(t) : e === null || e.memoizedState.isDehydrated && (t.flags & 256) === 0 || (t.flags |= 1024, Yu())), nt(t), null;
      case 26:
        var c = t.type, u = t.memoizedState;
        return e === null ? (wn(t), u !== null ? (nt(t), sy(t, u)) : (nt(t), Ud(
          t,
          c,
          null,
          r,
          n
        ))) : u ? u !== e.memoizedState ? (wn(t), nt(t), sy(t, u)) : (nt(t), t.flags &= -16777217) : (e = e.memoizedProps, e !== r && wn(t), nt(t), Ud(
          t,
          c,
          e,
          r,
          n
        )), null;
      case 27:
        if (gt(t), n = Vt.current, c = t.type, e !== null && t.stateNode != null)
          e.memoizedProps !== r && wn(t);
        else {
          if (!r) {
            if (t.stateNode === null)
              throw Error(o(166));
            return nt(t), t.subtreeFlags &= -33554433, null;
          }
          e = tt.current, Or(t) ? Ig(t) : (e = Rv(c, r, n), t.stateNode = e, wn(t));
        }
        return nt(t), t.subtreeFlags &= -33554433, null;
      case 5:
        if (gt(t), c = t.type, e !== null && t.stateNode != null)
          e.memoizedProps !== r && wn(t);
        else {
          if (!r) {
            if (t.stateNode === null)
              throw Error(o(166));
            return nt(t), t.subtreeFlags &= -33554433, null;
          }
          if (u = tt.current, Or(t))
            Ig(t);
          else {
            var p = gl(
              Vt.current
            );
            switch (u) {
              case 1:
                u = p.createElementNS(
                  "http://www.w3.org/2000/svg",
                  c
                );
                break;
              case 2:
                u = p.createElementNS(
                  "http://www.w3.org/1998/Math/MathML",
                  c
                );
                break;
              default:
                switch (c) {
                  case "svg":
                    u = p.createElementNS(
                      "http://www.w3.org/2000/svg",
                      c
                    );
                    break;
                  case "math":
                    u = p.createElementNS(
                      "http://www.w3.org/1998/Math/MathML",
                      c
                    );
                    break;
                  case "script":
                    u = p.createElement("div"), u.innerHTML = "<script><\/script>", u = u.removeChild(
                      u.firstChild
                    );
                    break;
                  case "select":
                    u = typeof r.is == "string" ? p.createElement("select", {
                      is: r.is
                    }) : p.createElement("select"), r.multiple ? u.multiple = !0 : r.size && (u.size = r.size);
                    break;
                  default:
                    u = typeof r.is == "string" ? p.createElement(c, { is: r.is }) : p.createElement(c);
                }
            }
            u[zt] = t, u[Xt] = r;
            e: for (p = t.child; p !== null; ) {
              if (p.tag === 5 || p.tag === 6)
                u.appendChild(p.stateNode);
              else if (p.tag !== 4 && p.tag !== 27 && p.child !== null) {
                p.child.return = p, p = p.child;
                continue;
              }
              if (p === t) break e;
              for (; p.sibling === null; ) {
                if (p.return === null || p.return === t)
                  break e;
                p = p.return;
              }
              p.sibling.return = p.return, p = p.sibling;
            }
            t.stateNode = u;
            e: switch (Ht(u, c, r), c) {
              case "button":
              case "input":
              case "select":
              case "textarea":
                r = !!r.autoFocus;
                break e;
              case "img":
                r = !0;
                break e;
              default:
                r = !1;
            }
            r && wn(t);
          }
        }
        return nt(t), t.subtreeFlags &= -33554433, Ud(
          t,
          t.type,
          e === null ? null : e.memoizedProps,
          t.pendingProps,
          n
        ), null;
      case 6:
        if (e && t.stateNode != null)
          e.memoizedProps !== r && wn(t);
        else {
          if (typeof r != "string" && t.stateNode === null)
            throw Error(o(166));
          if (e = Vt.current, Or(t)) {
            if (e = t.stateNode, n = t.memoizedProps, r = null, c = wt, c !== null)
              switch (c.tag) {
                case 27:
                case 5:
                  r = c.memoizedProps;
              }
            e[zt] = t, e = !!(e.nodeValue === n || r !== null && r.suppressHydrationWarning === !0 || rv(e.nodeValue, n)), e || Gn(t, !0);
          } else
            e = gl(e).createTextNode(
              r
            ), e[zt] = t, t.stateNode = e;
        }
        return nt(t), null;
      case 31:
        if (n = t.memoizedState, e === null || e.memoizedState !== null) {
          if (r = Or(t), n !== null) {
            if (e === null) {
              if (!r) throw Error(o(318));
              if (e = t.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(o(557));
              e[zt] = t;
            } else
              Ua(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            nt(t), e = !1;
          } else
            n = Yu(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = n), e = !0;
          if (!e)
            return t.flags & 256 ? (ci(t), t) : (ci(t), null);
          if ((t.flags & 128) !== 0)
            throw Error(o(558));
        }
        return nt(t), null;
      case 13:
        if (r = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
          if (c = Or(t), r !== null && r.dehydrated !== null) {
            if (e === null) {
              if (!c) throw Error(o(318));
              if (c = t.memoizedState, c = c !== null ? c.dehydrated : null, !c) throw Error(o(317));
              c[zt] = t;
            } else
              Ua(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            nt(t), c = !1;
          } else
            c = Yu(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = c), c = !0;
          if (!c)
            return t.flags & 256 ? (ci(t), t) : (ci(t), null);
        }
        return ci(t), (t.flags & 128) !== 0 ? (t.lanes = n, t) : (n = r !== null, e = e !== null && e.memoizedState !== null, n && (r = t.child, c = null, r.alternate !== null && r.alternate.memoizedState !== null && r.alternate.memoizedState.cachePool !== null && (c = r.alternate.memoizedState.cachePool.pool), u = null, r.memoizedState !== null && r.memoizedState.cachePool !== null && (u = r.memoizedState.cachePool.pool), u !== c && (r.flags |= 2048)), n !== e && n && (t.child.flags |= 8192), Io(t, t.updateQueue), nt(t), null);
      case 4:
        return ie(), e === null && xf(t.stateNode.containerInfo), t.flags |= 67108864, nt(t), null;
      case 10:
        return Sn(t.type), nt(t), null;
      case 19:
        if (od(t), r = t.memoizedState, r === null) return nt(t), null;
        if (c = (t.flags & 128) !== 0, u = r.rendering, u === null)
          if (c) al(r, !1);
          else {
            if (ut !== 0 || e !== null && (e.flags & 128) !== 0)
              for (e = t.child; e !== null; ) {
                if (u = Co(e), u !== null) {
                  for (t.flags |= 128, al(r, !1), e = u.updateQueue, t.updateQueue = e, Io(t, e), t.subtreeFlags = 0, e = n, n = t.child; n !== null; )
                    Og(n, e), n = n.sibling;
                  return Ws(
                    t,
                    Mt.current & 1 | 2
                  ), ke && xn(t, r.treeForkCount), t.child;
                }
                e = e.sibling;
              }
            r.tail !== null && Z() > Zo && (t.flags |= 128, c = !0, al(r, !1), t.lanes = 4194304);
          }
        else {
          if (!c)
            if (e = Co(u), e !== null) {
              if (t.flags |= 128, c = !0, e = e.updateQueue, t.updateQueue = e, Io(t, e), al(r, !0), r.tail === null && r.tailMode !== "collapsed" && r.tailMode !== "visible" && !u.alternate && !ke)
                return nt(t), null;
            } else
              2 * Z() - r.renderingStartTime > Zo && n !== 536870912 && (t.flags |= 128, c = !0, al(r, !1), t.lanes = 4194304);
          r.isBackwards ? (u.sibling = t.child, t.child = u) : (e = r.last, e !== null ? e.sibling = u : t.child = u, r.last = u);
        }
        if (r.tail !== null) {
          e = r.tail;
          e: {
            for (n = e; n !== null; ) {
              if (n.alternate !== null) {
                n = !1;
                break e;
              }
              n = n.sibling;
            }
            n = !0;
          }
          return r.rendering = e, r.tail = e.sibling, r.renderingStartTime = Z(), e.sibling = null, u = Mt.current, u = c ? u & 1 | 2 : u & 1, r.tailMode === "visible" || r.tailMode === "collapsed" || !n || ke ? Ws(t, u) : (n = u, ae(Ot, t), ae(Mt, n), Pt === null && (Pt = t)), ke && xn(t, r.treeForkCount), e;
        }
        return nt(t), null;
      case 22:
      case 23:
        return ci(t), sd(), r = t.memoizedState !== null, e !== null ? e.memoizedState !== null !== r && (t.flags |= 8192) : r && (t.flags |= 8192), r ? (n & 536870912) !== 0 && (t.flags & 128) === 0 && (nt(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : nt(t), n = t.updateQueue, n !== null && Io(t, n.retryQueue), n = null, e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), r = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (r = t.memoizedState.cachePool.pool), r !== n && (t.flags |= 2048), e !== null && te(Va), null;
      case 24:
        return n = null, e !== null && (n = e.memoizedState.cache), t.memoizedState.cache !== n && (t.flags |= 2048), Sn(ht), nt(t), null;
      case 25:
        return null;
      case 30:
        return t.flags |= 33554432, nt(t), null;
    }
    throw Error(o(156, t.tag));
  }
  function T_(e, t) {
    switch (Ku(t), t.tag) {
      case 1:
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 3:
        return Sn(ht), ie(), e = t.flags, (e & 65536) !== 0 && (e & 128) === 0 ? (t.flags = e & -65537 | 128, t) : null;
      case 26:
      case 27:
      case 5:
        return gt(t), null;
      case 31:
        if (t.memoizedState !== null) {
          if (ci(t), t.alternate === null)
            throw Error(o(340));
          Ua();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 13:
        if (ci(t), e = t.memoizedState, e !== null && e.dehydrated !== null) {
          if (t.alternate === null)
            throw Error(o(340));
          Ua();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 19:
        return od(t), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, e = t.memoizedState, e !== null && (e.rendering = null, e.tail = null), t.flags |= 4, t) : null;
      case 4:
        return ie(), null;
      case 10:
        return Sn(t.type), null;
      case 22:
      case 23:
        return ci(t), sd(), e !== null && te(Va), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 24:
        return Sn(ht), null;
      case 25:
        return null;
      default:
        return null;
    }
  }
  function ly(e, t) {
    switch (Ku(t), t.tag) {
      case 3:
        Sn(ht), ie();
        break;
      case 26:
      case 27:
      case 5:
        gt(t);
        break;
      case 4:
        ie();
        break;
      case 31:
        t.memoizedState !== null && ci(t);
        break;
      case 13:
        ci(t);
        break;
      case 19:
        od(t);
        break;
      case 10:
        Sn(t.type);
        break;
      case 22:
      case 23:
        ci(t), sd(), e !== null && te(Va);
        break;
      case 24:
        Sn(ht);
    }
  }
  function rl(e, t) {
    try {
      var n = t.updateQueue, r = n !== null ? n.lastEffect : null;
      if (r !== null) {
        var c = r.next;
        n = c;
        do {
          if ((n.tag & e) === e) {
            r = void 0;
            var u = n.create, p = n.inst;
            r = u(), p.destroy = r;
          }
          n = n.next;
        } while (n !== c);
      }
    } catch (v) {
      Ye(t, t.return, v);
    }
  }
  function ea(e, t, n) {
    try {
      var r = t.updateQueue, c = r !== null ? r.lastEffect : null;
      if (c !== null) {
        var u = c.next;
        r = u;
        do {
          if ((r.tag & e) === e) {
            var p = r.inst, v = p.destroy;
            if (v !== void 0) {
              p.destroy = void 0, c = t;
              var j = n, k = v;
              try {
                k();
              } catch (B) {
                Ye(
                  c,
                  j,
                  B
                );
              }
            }
          }
          r = r.next;
        } while (r !== u);
      }
    } catch (B) {
      Ye(t, t.return, B);
    }
  }
  function oy(e) {
    var t = e.updateQueue;
    if (t !== null) {
      var n = e.stateNode;
      try {
        Qg(t, n);
      } catch (r) {
        Ye(e, e.return, r);
      }
    }
  }
  function cy(e, t, n) {
    n.props = $a(
      e.type,
      e.memoizedProps
    ), n.state = e.memoizedState;
    try {
      n.componentWillUnmount();
    } catch (r) {
      Ye(e, t, r);
    }
  }
  function Xi(e, t) {
    try {
      var n = e.ref;
      if (n !== null) {
        switch (e.tag) {
          case 26:
          case 27:
          case 5:
            var r = e.stateNode;
            break;
          case 30:
            var c = e.stateNode, u = hn(e.memoizedProps, c);
            (c.ref === null || c.ref.name !== u) && (c.ref = hv(u)), r = c.ref;
            break;
          case 7:
            if (e.stateNode === null) {
              var p = new mi(e);
              x(
                e.child,
                !1,
                xC,
                p,
                void 0,
                void 0
              ), e.stateNode = p;
            }
            r = e.stateNode;
            break;
          default:
            r = e.stateNode;
        }
        typeof n == "function" ? e.refCleanup = n(r) : n.current = r;
      }
    } catch (v) {
      Ye(e, t, v);
    }
  }
  function kt(e, t) {
    var n = e.ref, r = e.refCleanup;
    if (n !== null)
      if (typeof r == "function")
        try {
          r();
        } catch (c) {
          Ye(e, t, c);
        } finally {
          e.refCleanup = null, e = e.alternate, e != null && (e.refCleanup = null);
        }
      else if (typeof n == "function")
        try {
          n(null);
        } catch (c) {
          Ye(e, t, c);
        }
      else n.current = null;
  }
  function Lo(e, t) {
    if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && e.alternate === null && t !== null)
      for (var n = 0; n < t.length; n++)
        _v(
          e.stateNode,
          t[n]
        );
  }
  function uy(e) {
    for (var t = e.return; t !== null && (Ld(t) && _v(e.stateNode, t.stateNode), !Id(t)); )
      t = t.return;
  }
  function sl(e) {
    for (var t = e.return; t !== null && (Ld(t) && bC(e.stateNode, t.stateNode), !Id(t)); )
      t = t.return;
  }
  function Id(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 27;
  }
  function Ld(e) {
    return e && e.tag === 7 && e.stateNode !== null;
  }
  function Pd(e) {
    var t = e.type, n = e.memoizedProps, r = e.stateNode;
    try {
      e: switch (t) {
        case "button":
        case "input":
        case "select":
        case "textarea":
          n.autoFocus && r.focus();
          break e;
        case "img":
          n.src ? r.src = n.src : n.srcSet && (r.srcset = n.srcSet);
      }
    } catch (c) {
      Ye(e, e.return, c);
    }
  }
  function Bd(e, t, n) {
    try {
      var r = e.stateNode;
      tC(r, e.type, n, t), r[Xt] = t;
    } catch (c) {
      Ye(e, e.return, c);
    }
  }
  function dy(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 26 || e.tag === 27 && la(e.type) || e.tag === 4;
  }
  function Vd(e) {
    e: for (; ; ) {
      for (; e.sibling === null; ) {
        if (e.return === null || dy(e.return)) return null;
        e = e.return;
      }
      for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18; ) {
        if (e.tag === 27 && la(e.type) || e.flags & 2 || e.child === null || e.tag === 4) continue e;
        e.child.return = e, e = e.child;
      }
      if (!(e.flags & 2)) return e.stateNode;
    }
  }
  function Fd(e, t, n, r) {
    var c = e.tag;
    if (c === 5 || c === 6)
      c = e.stateNode, t ? (n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n).insertBefore(c, t) : (t = n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n, t.appendChild(c), n = n._reactRootContainer, n != null || t.onclick !== null || (t.onclick = Ki)), Lo(e, r), Fe = !0;
    else if (c !== 4 && (c === 27 && (Lo(e, r), r = null, la(e.type) && (n = e.stateNode, t = null)), e = e.child, e !== null))
      for (Fd(
        e,
        t,
        n,
        r
      ), e = e.sibling; e !== null; )
        Fd(
          e,
          t,
          n,
          r
        ), e = e.sibling;
  }
  function Po(e, t, n, r) {
    var c = e.tag;
    if (c === 5 || c === 6)
      c = e.stateNode, t ? n.insertBefore(c, t) : n.appendChild(c), Lo(e, r), Fe = !0;
    else if (c !== 4 && (c === 27 && (Lo(e, r), r = null, la(e.type) && (n = e.stateNode)), e = e.child, e !== null))
      for (Po(
        e,
        t,
        n,
        r
      ), e = e.sibling; e !== null; )
        Po(
          e,
          t,
          n,
          r
        ), e = e.sibling;
  }
  function fy(e) {
    var t = e.stateNode, n = e.memoizedProps;
    try {
      for (var r = e.type, c = t.attributes; c.length; )
        t.removeAttributeNode(c[0]);
      Ht(t, r, n), t[zt] = e, t[Xt] = n;
    } catch (u) {
      Ye(e, e.return, u);
    }
  }
  var Bo = !1, ui = null;
  function py(e) {
    (e.tag === 30 || (e.subtreeFlags & 33554432) !== 0) && (Bo = !0);
  }
  var Zi = null;
  function my() {
    var e = Zi;
    return Zi = null, e;
  }
  var Qt = 0;
  function Br(e, t, n, r, c) {
    return Qt = 0, gy(
      e.child,
      t,
      n,
      r,
      c
    );
  }
  function gy(e, t, n, r, c) {
    for (var u = !1; e !== null; ) {
      if (e.tag === 5) {
        var p = e.stateNode;
        if (r !== null) {
          var v = Af(p);
          r.push(v), v.view && (u = !0);
        } else
          u || Af(p).view && (u = !0);
        Bo = !0, mv(
          p,
          Qt === 0 ? t : t + "_" + Qt,
          n
        ), Qt++;
      } else (e.tag !== 22 || e.memoizedState === null) && (e.tag === 30 && c || gy(
        e.child,
        t,
        n,
        r,
        c
      ) && (u = !0));
      e = e.sibling;
    }
    return u;
  }
  function Qi(e, t) {
    for (; e !== null; )
      e.tag === 5 ? gv(e.stateNode, e.memoizedProps) : (e.tag !== 22 || e.memoizedState === null) && (e.tag === 30 && t || Qi(
        e.child,
        t
      )), e = e.sibling;
  }
  function Vo(e) {
    if ((e.subtreeFlags & 18874368) !== 0)
      for (e = e.child; e !== null; ) {
        if ((e.tag !== 22 || e.memoizedState === null) && (Vo(e), e.tag === 30 && (e.flags & 18874368) !== 0 && e.stateNode.paired)) {
          var t = e.memoizedProps;
          if (t.name == null || t.name === "auto")
            throw Error(o(544));
          var n = t.name;
          t = yn(t.default, t.share), t !== "none" && (Br(
            e,
            n,
            t,
            null,
            !1
          ) || Qi(e.child, !1));
        }
        e = e.sibling;
      }
  }
  function qd(e, t) {
    if (e.tag === 30) {
      var n = e.stateNode, r = e.memoizedProps, c = hn(r, n), u = yn(
        r.default,
        n.paired ? r.share : r.enter
      );
      u !== "none" ? Br(e, c, u, null, !1) ? (Vo(e), n.paired || t || Xr(e, r.onEnter)) : Qi(e.child, !1) : Vo(e);
    } else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        qd(e, t), e = e.sibling;
    else Vo(e);
  }
  function Gd(e) {
    if (ui !== null && ui.size !== 0) {
      var t = ui;
      if ((e.subtreeFlags & 18874368) !== 0)
        for (e = e.child; e !== null; ) {
          if (e.tag !== 22 || e.memoizedState === null) {
            if (e.tag === 30 && (e.flags & 18874368) !== 0) {
              var n = e.memoizedProps, r = n.name;
              if (r != null && r !== "auto") {
                var c = t.get(r);
                if (c !== void 0) {
                  var u = yn(
                    n.default,
                    n.share
                  );
                  if (u !== "none" && (Br(
                    e,
                    r,
                    u,
                    null,
                    !1
                  ) ? (u = e.stateNode, c.paired = u, u.paired = c, Xr(e, n.onShare)) : Qi(e.child, !1)), t.delete(r), t.size === 0) break;
                }
              }
            }
            Gd(e);
          }
          e = e.sibling;
        }
    }
  }
  function Kd(e) {
    if (e.tag === 30) {
      var t = e.memoizedProps, n = hn(t, e.stateNode), r = ui !== null ? ui.get(n) : void 0, c = yn(
        t.default,
        r !== void 0 ? t.share : t.exit
      );
      c !== "none" && (Br(e, n, c, null, !1) ? r !== void 0 ? (c = e.stateNode, r.paired = c, c.paired = r, ui.delete(n), Xr(e, t.onShare)) : Xr(e, t.onExit) : Qi(e.child, !1)), ui !== null && Gd(e);
    } else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        Kd(e), e = e.sibling;
    else
      ui !== null && Gd(e);
  }
  function hy(e) {
    for (e = e.child; e !== null; ) {
      if (e.tag === 30) {
        var t = e.memoizedProps, n = hn(t, e.stateNode);
        t = yn(t.default, t.update), e.flags &= -5, t !== "none" && Br(
          e,
          n,
          t,
          e.memoizedState = [],
          !1
        );
      } else
        (e.subtreeFlags & 33554432) !== 0 && hy(e);
      e = e.sibling;
    }
  }
  function $d(e) {
    if ((e.subtreeFlags & 18874368) !== 0)
      for (e = e.child; e !== null; ) {
        if (e.tag !== 22 || e.memoizedState === null) {
          if (e.tag === 30 && (e.flags & 18874368) !== 0) {
            var t = e.stateNode;
            t.paired !== null && (t.paired = null, Qi(e.child, !1));
          }
          $d(e);
        }
        e = e.sibling;
      }
  }
  function Fo(e) {
    if (e.tag === 30)
      e.stateNode.paired = null, Qi(e.child, !1), $d(e);
    else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        Fo(e), e = e.sibling;
    else $d(e);
  }
  function yy(e) {
    for (e = e.child; e !== null; )
      e.tag === 30 ? Qi(e.child, !1) : (e.subtreeFlags & 33554432) !== 0 && yy(e), e = e.sibling;
  }
  function Yd(e, t, n, r, c, u, p) {
    for (var v = !1; t !== null; ) {
      if (t.tag === 5) {
        var j = t.stateNode;
        if (u !== null && Qt < u.length) {
          var k = u[Qt], B = Af(j);
          (k.view || B.view) && (v = !0);
          var $;
          if ($ = (e.flags & 4) === 0)
            if (B.clip) $ = !0;
            else {
              $ = k.rect;
              var N = B.rect;
              $ = $.y !== N.y || $.x !== N.x || $.height !== N.height || $.width !== N.width;
            }
          $ && (e.flags |= 4), B.abs ? B = !k.abs : (k = k.rect, B = B.rect, B = k.height !== B.height || k.width !== B.width), B && (e.flags |= 32);
        } else e.flags |= 32;
        (e.flags & 4) !== 0 && mv(
          j,
          Qt === 0 ? n : n + "_" + Qt,
          c
        ), v && (e.flags & 4) !== 0 || (Zi === null && (Zi = []), Zi.push(
          j,
          Qt === 0 ? r : r + "_" + Qt,
          t.memoizedProps
        )), Qt++;
      } else (t.tag !== 22 || t.memoizedState === null) && (t.tag === 30 && p ? e.flags |= t.flags & 32 : Yd(
        e,
        t.child,
        n,
        r,
        c,
        u,
        p
      ) && (v = !0));
      t = t.sibling;
    }
    return v;
  }
  function vy(e, t) {
    for (e = e.child; e !== null; ) {
      if (e.tag === 30) {
        var n = e.memoizedProps, r = e.stateNode, c = hn(n, r), u = yn(n.default, n.update), p;
        p = e.memoizedState, e.memoizedState = null, r = e;
        var v = e.child;
        Qt = 0, c = Yd(
          r,
          v,
          c,
          c,
          u,
          p,
          !1
        ), (e.flags & 4) !== 0 && c && Xr(e, n.onUpdate);
      } else
        (e.subtreeFlags & 33554432) !== 0 && vy(e);
      e = e.sibling;
    }
  }
  var Rt = !1, Ke = !1, Ji = !1, Xd = !1, xy = typeof WeakSet == "function" ? WeakSet : Set, At = null, Wi = !1, ll = !1, qo = !1, Zd = !1;
  function D_(e, t, n) {
    if (e = e.containerInfo, _f = rs, e = Cg(e), Hu(e)) {
      if ("selectionStart" in e)
        var r = {
          start: e.selectionStart,
          end: e.selectionEnd
        };
      else
        e: {
          r = (r = e.ownerDocument) && r.defaultView || window;
          var c = r.getSelection && r.getSelection();
          if (c && c.rangeCount !== 0) {
            r = c.anchorNode;
            var u = c.anchorOffset, p = c.focusNode;
            c = c.focusOffset;
            try {
              r.nodeType, p.nodeType;
            } catch {
              r = null;
              break e;
            }
            var v = 0, j = -1, k = -1, B = 0, $ = 0, N = e, L = null;
            t: for (; ; ) {
              for (var se; N !== r || u !== 0 && N.nodeType !== 3 || (j = v + u), N !== p || c !== 0 && N.nodeType !== 3 || (k = v + c), N.nodeType === 3 && (v += N.nodeValue.length), (se = N.firstChild) !== null; )
                L = N, N = se;
              for (; ; ) {
                if (N === e) break t;
                if (L === r && ++B === u && (j = v), L === p && ++$ === c && (k = v), (se = N.nextSibling) !== null) break;
                N = L, L = N.parentNode;
              }
              N = se;
            }
            r = j === -1 || k === -1 ? null : { start: j, end: k };
          } else r = null;
        }
      r = r || { start: 0, end: 0 };
    } else r = null;
    for (Cf = { focusedElem: e, selectionRange: r }, rs = !1, n = (n & 335544064) === n, At = t, t = n ? 9270 : 1024; At !== null; ) {
      if (e = At, n && (r = e.deletions, r !== null))
        for (u = 0; u < r.length; u++)
          n && Kd(r[u]);
      if (e.alternate === null && (e.flags & 2) !== 0)
        n && py(e), Go(n);
      else {
        if (e.tag === 22) {
          if (r = e.alternate, e.memoizedState !== null) {
            r !== null && r.memoizedState === null && n && Kd(r), Go(n);
            continue;
          } else if (r !== null && r.memoizedState !== null) {
            n && py(e), Go(n);
            continue;
          }
        }
        r = e.child, (e.subtreeFlags & t) !== 0 && r !== null ? (r.return = e, At = r) : (n && hy(e), Go(n));
      }
    }
    ui = null;
  }
  function Go(e) {
    for (; At !== null; ) {
      var t = At, n = e, r = t.alternate, c = t.flags;
      switch (t.tag) {
        case 0:
        case 11:
        case 15:
          break;
        case 1:
          if ((c & 1024) !== 0 && r !== null) {
            n = void 0, c = r.memoizedProps, r = r.memoizedState;
            var u = t.stateNode;
            try {
              var p = $a(
                t.type,
                c
              );
              n = u.getSnapshotBeforeUpdate(
                p,
                r
              ), u.__reactInternalSnapshotBeforeUpdate = n;
            } catch (v) {
              Ye(t, t.return, v);
            }
          }
          break;
        case 3:
          if ((c & 1024) !== 0) {
            if (r = t.stateNode.containerInfo, n = r.nodeType, n === 9)
              Df(r);
            else if (n === 1)
              switch (r.nodeName) {
                case "HEAD":
                case "HTML":
                case "BODY":
                  Df(r);
                  break;
                default:
                  r.textContent = "";
              }
          }
          break;
        case 5:
        case 26:
        case 27:
        case 6:
        case 4:
        case 17:
          break;
        case 30:
          n && r !== null && (n = hn(
            r.memoizedProps,
            r.stateNode
          ), c = t.memoizedProps, c = yn(c.default, c.update), c !== "none" && Br(
            r,
            n,
            c,
            r.memoizedState = [],
            !0
          ));
          break;
        default:
          if ((c & 1024) !== 0) throw Error(o(163));
      }
      if (r = t.sibling, r !== null) {
        r.return = t.return, At = r;
        break;
      }
      At = t.return;
    }
  }
  function by(e, t, n) {
    var r = n.flags;
    switch (n.tag) {
      case 0:
      case 11:
      case 15:
        en(e, n), r & 4 && rl(5, n);
        break;
      case 1:
        if (en(e, n), r & 4)
          if (e = n.stateNode, t === null)
            try {
              e.componentDidMount();
            } catch (p) {
              Ye(n, n.return, p);
            }
          else {
            var c = $a(
              n.type,
              t.memoizedProps
            );
            t = t.memoizedState;
            try {
              e.componentDidUpdate(
                c,
                t,
                e.__reactInternalSnapshotBeforeUpdate
              );
            } catch (p) {
              Ye(
                n,
                n.return,
                p
              );
            }
          }
        r & 64 && oy(n), r & 512 && Xi(n, n.return);
        break;
      case 3:
        if (en(e, n), r & 64 && (e = n.updateQueue, e !== null)) {
          if (t = null, n.child !== null)
            switch (n.child.tag) {
              case 27:
              case 5:
                t = n.child.stateNode;
                break;
              case 1:
                t = n.child.stateNode;
            }
          try {
            Qg(e, t);
          } catch (p) {
            Ye(n, n.return, p);
          }
        }
        break;
      case 27:
        t === null && r & 4 && fy(n);
      case 26:
      case 5:
        en(e, n), t === null && r & 4 && Pd(n), r & 512 && Xi(n, n.return);
        break;
      case 12:
        en(e, n);
        break;
      case 31:
        en(e, n), r & 4 && jy(e, n);
        break;
      case 13:
        en(e, n), r & 4 && wy(e, n), r & 64 && (e = n.memoizedState, e !== null && (e = e.dehydrated, e !== null && (n = V_.bind(
          null,
          n
        ), CC(e, n))));
        break;
      case 22:
        if (r = n.memoizedState !== null || Rt, !r) {
          var u = t !== null && t.memoizedState !== null || Ke;
          t = Rt, c = Ke, Rt = r, (Ke = u) && !c ? (r = 2, (n.subtreeFlags & 8772) !== 0 && (r |= 1), Ui(
            e,
            n,
            r
          )) : en(e, n), Rt = t, Ke = c;
        }
        break;
      case 30:
        en(e, n), r & 512 && Xi(n, n.return);
        break;
      case 7:
        r & 512 && Xi(n, n.return);
      default:
        en(e, n);
    }
  }
  function Qd(e, t) {
    for (e = e.child; e !== null; )
      Sy(e, t), e = e.sibling;
  }
  function Sy(e, t) {
    switch (e.tag) {
      case 5:
      case 26:
        try {
          var n = e.stateNode;
          if (t) {
            var r = n.style;
            typeof r.setProperty == "function" ? r.setProperty("display", "none", "important") : r.display = "none";
          } else {
            var c = e.stateNode, u = e.memoizedProps.style, p = u != null && u.hasOwnProperty("display") ? u.display : null;
            c.style.display = p == null || typeof p == "boolean" ? "" : ("" + p).trim();
          }
        } catch (j) {
          Ye(e, e.return, j);
        }
        Jd(e, t);
        break;
      case 6:
        try {
          e.stateNode.nodeValue = t ? "" : e.memoizedProps, Fe = !0;
        } catch (j) {
          Ye(e, e.return, j);
        }
        break;
      case 18:
        try {
          var v = e.stateNode;
          t ? pv(v, !0) : pv(e.stateNode, !1);
        } catch (j) {
          Ye(e, e.return, j);
        }
        break;
      case 22:
      case 23:
        e.memoizedState === null && Qd(e, t);
        break;
      default:
        Qd(e, t);
    }
  }
  function Jd(e, t) {
    if (e.subtreeFlags & 67108864)
      for (e = e.child; e !== null; ) {
        e: {
          var n = e, r = t;
          switch (n.tag) {
            case 4:
              Sy(n, r);
              break e;
            case 22:
              n.memoizedState === null && Jd(n, r);
              break e;
            default:
              Jd(n, r);
          }
        }
        e = e.sibling;
      }
  }
  function _y(e) {
    var t = e.alternate;
    t !== null && (e.alternate = null, _y(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && Xl(t)), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
  }
  var rt = null, Jt = !1;
  function ki(e, t, n) {
    for (n = n.child; n !== null; )
      Cy(e, t, n), n = n.sibling;
  }
  function Cy(e, t, n) {
    if (ri && typeof ri.onCommitFiberUnmount == "function")
      try {
        ri.onCommitFiberUnmount(Ds, n);
      } catch {
      }
    switch (n.tag) {
      case 26:
        Ke || kt(n, t), ki(
          e,
          t,
          n
        ), n.memoizedState ? n.memoizedState.count-- : n.stateNode && !Ke && (n = n.stateNode, n.parentNode.removeChild(n));
        break;
      case 27:
        Ke || kt(n, t), sl(n);
        var r = rt, c = Jt;
        la(n.type) && (rt = n.stateNode, Jt = !1), ki(
          e,
          t,
          n
        ), Av(
          n.stateNode,
          n.type,
          n.memoizedProps
        ), rt = r, Jt = c;
        break;
      case 5:
        Ke || kt(n, t), sl(n);
      case 6:
        if (n.tag === 6 && sl(n), r = rt, c = Jt, rt = null, ki(
          e,
          t,
          n
        ), rt = r, Jt = c, rt !== null)
          if (Jt)
            try {
              (rt.nodeType === 9 ? rt.body : rt.nodeName === "HTML" ? rt.ownerDocument.body : rt).removeChild(n.stateNode), Fe = !0;
            } catch (u) {
              Ye(
                n,
                t,
                u
              );
            }
          else
            try {
              rt.removeChild(n.stateNode), Fe = !0;
            } catch (u) {
              Ye(
                n,
                t,
                u
              );
            }
        break;
      case 18:
        rt !== null && (Jt ? (e = rt, fv(
          e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e,
          n.stateNode
        ), ss(e)) : fv(rt, n.stateNode));
        break;
      case 4:
        r = rt, c = Jt, rt = n.stateNode.containerInfo, Jt = !0, ki(
          e,
          t,
          n
        ), rt = r, Jt = c;
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        ea(2, n, t), Ke || ea(4, n, t), ki(
          e,
          t,
          n
        );
        break;
      case 1:
        Ke || (kt(n, t), r = n.stateNode, typeof r.componentWillUnmount == "function" && cy(
          n,
          t,
          r
        )), ki(
          e,
          t,
          n
        );
        break;
      case 21:
        ki(
          e,
          t,
          n
        );
        break;
      case 22:
        Ke = (r = Ke) || n.memoizedState !== null, ki(
          e,
          t,
          n
        ), Ke = r;
        break;
      case 30:
        kt(n, t), ki(
          e,
          t,
          n
        );
        break;
      case 7:
        Ke || kt(n, t), ki(
          e,
          t,
          n
        );
        break;
      default:
        ki(
          e,
          t,
          n
        );
    }
  }
  function jy(e, t) {
    if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null))) {
      e = e.dehydrated;
      try {
        ss(e);
      } catch (n) {
        Ye(t, t.return, n);
      }
    }
  }
  function wy(e, t) {
    if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null && (e = e.dehydrated, e !== null))))
      try {
        ss(e);
      } catch (n) {
        Ye(t, t.return, n);
      }
  }
  function z_(e) {
    switch (e.tag) {
      case 31:
      case 13:
      case 19:
        var t = e.stateNode;
        return t === null && (t = e.stateNode = new xy()), t;
      case 22:
        return e = e.stateNode, t = e._retryCache, t === null && (t = e._retryCache = new xy()), t;
      default:
        throw Error(o(435, e.tag));
    }
  }
  function Ko(e, t) {
    var n = z_(e);
    t.forEach(function(r) {
      if (!n.has(r)) {
        n.add(r);
        var c = F_.bind(null, e, r);
        r.then(c, c);
      }
    });
  }
  function Gt(e, t, n) {
    var r = t.deletions;
    if (r !== null)
      for (var c = 0; c < r.length; c++) {
        var u = r[c], p = e, v = t, j = v;
        e: for (; j !== null; ) {
          switch (j.tag) {
            case 27:
              if (la(j.type)) {
                rt = j.stateNode, Jt = !1;
                break e;
              }
              break;
            case 5:
              rt = j.stateNode, Jt = !1;
              break e;
            case 3:
            case 4:
              rt = j.stateNode.containerInfo, Jt = !0;
              break e;
          }
          j = j.return;
        }
        if (rt === null) throw Error(o(160));
        Cy(p, v, u), rt = null, Jt = !1, p = u.alternate, p !== null && (p.return = null), u.return = null;
      }
    if (t.subtreeFlags & 13886)
      for (t = t.child; t !== null; )
        Ry(t, e, n), t = t.sibling;
  }
  var Hi = null;
  function Ry(e, t, n) {
    var r = e.alternate, c = e.flags;
    switch (e.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        if (c & 4 && (r = e.updateQueue, r = r !== null ? r.events : null, r !== null))
          for (var u = 0; u < r.length; u++) {
            var p = r[u];
            p.ref.impl = p.nextImpl;
          }
        Gt(t, e, n), Kt(e), c & 4 && (ea(3, e, e.return), rl(3, e), ea(5, e, e.return));
        break;
      case 1:
        Gt(t, e, n), Kt(e), c & 512 && (Ke || r === null || kt(r, r.return)), c & 64 && Rt && (e = e.updateQueue, e !== null && (t = e.callbacks, t !== null && (n = e.shared.hiddenCallbacks, e.shared.hiddenCallbacks = n === null ? t : n.concat(t))));
        break;
      case 26:
        if (u = Hi, Gt(t, e, n), Kt(e), c & 512 && (Ke || r === null || kt(r, r.return)), c & 4)
          if (c = r !== null ? r.memoizedState : null, n = e.memoizedState, r === null)
            if (n === null)
              if (e.stateNode === null)
                if (Rt)
                  e.stateNode = cv(
                    e.type,
                    e.memoizedProps,
                    t.containerInfo,
                    e
                  );
                else {
                  e: {
                    t = e.type, n = e.memoizedProps, c = u.ownerDocument || u;
                    t: switch (t) {
                      case "title":
                        r = c.getElementsByTagName("title")[0], (!r || r[Os] || r[zt] || r.namespaceURI === "http://www.w3.org/2000/svg" || r.hasAttribute("itemprop")) && (r = c.createElement(t), c.head.insertBefore(
                          r,
                          c.querySelector("head > title")
                        )), Ht(r, t, n), r[zt] = e, jt(r), t = r;
                        break e;
                      case "link":
                        if (u = Ov(
                          "link",
                          "href",
                          c
                        ).get(t + (n.href || ""))) {
                          for (p = 0; p < u.length; p++)
                            if (r = u[p], r.getAttribute("href") === (n.href == null || n.href === "" ? null : n.href) && r.getAttribute("rel") === (n.rel == null ? null : n.rel) && r.getAttribute("title") === (n.title == null ? null : n.title) && r.getAttribute("crossorigin") === (n.crossOrigin == null ? null : n.crossOrigin)) {
                              u.splice(p, 1);
                              break t;
                            }
                        }
                        r = c.createElement(t), Ht(r, t, n), c.head.appendChild(r);
                        break;
                      case "meta":
                        if (u = Ov(
                          "meta",
                          "content",
                          c
                        ).get(t + (n.content || ""))) {
                          for (p = 0; p < u.length; p++)
                            if (r = u[p], r.getAttribute("content") === (n.content == null ? null : "" + n.content) && r.getAttribute("name") === (n.name == null ? null : n.name) && r.getAttribute("property") === (n.property == null ? null : n.property) && r.getAttribute("http-equiv") === (n.httpEquiv == null ? null : n.httpEquiv) && r.getAttribute("charset") === (n.charSet == null ? null : n.charSet)) {
                              u.splice(p, 1);
                              break t;
                            }
                        }
                        r = c.createElement(t), Ht(r, t, n), c.head.appendChild(r);
                        break;
                      default:
                        throw Error(o(468, t));
                    }
                    r[zt] = e, jt(r), t = r;
                  }
                  e.stateNode = t;
                }
              else
                Rt || Uf(u, e.type, e.stateNode);
            else
              e.stateNode = Nv(
                u,
                n,
                e.memoizedProps
              );
          else
            c !== n ? (c === null ? (t = r.stateNode, t === null || Ke || t.parentNode.removeChild(t)) : c.count--, n === null ? Rt || Uf(u, e.type, e.stateNode) : Nv(u, n, e.memoizedProps)) : n === null && e.stateNode !== null && Bd(
              e,
              e.memoizedProps,
              r.memoizedProps
            );
        break;
      case 27:
        Gt(t, e, n), Kt(e), c & 512 && (Ke || r === null || kt(r, r.return)), r !== null && c & 4 && Bd(
          e,
          e.memoizedProps,
          r.memoizedProps
        );
        break;
      case 5:
        if (u = Ji, Ji = !1, Gt(t, e, n), Ji = u, Kt(e), c & 512 && (Ke || r === null || kt(r, r.return)), e.flags & 32) {
          t = e.stateNode;
          try {
            Cr(t, ""), Fe = !0;
          } catch (B) {
            Ye(e, e.return, B);
          }
        }
        c & 4 && e.stateNode != null && (t = e.memoizedProps, Bd(
          e,
          t,
          r !== null ? r.memoizedProps : t
        )), c & 1024 && (Xd = !0);
        break;
      case 6:
        if (Gt(t, e, n), Kt(e), c & 4) {
          if (e.stateNode === null)
            throw Error(o(162));
          t = e.memoizedProps, n = e.stateNode;
          try {
            n.nodeValue = t, Fe = !0;
          } catch (B) {
            Ye(e, e.return, B);
          }
        }
        break;
      case 3:
        if (Fe = !1, lc = null, u = Hi, Hi = hl(t.containerInfo), Gt(t, e, n), Hi = u, Kt(e), c & 4 && r !== null && r.memoizedState.isDehydrated)
          try {
            ss(t.containerInfo);
          } catch (B) {
            Ye(e, e.return, B);
          }
        Xd && (Xd = !1, Ay(e)), Fe = !1;
        break;
      case 4:
        c = Ji, Ji = Rt, r = $m(), u = Hi, Hi = hl(
          e.stateNode.containerInfo
        ), Gt(t, e, n), Kt(e), Hi = u, Fe && ll && (qo = !0), Fe = r, Ji = c;
        break;
      case 12:
        Gt(t, e, n), Kt(e);
        break;
      case 31:
        Gt(t, e, n), Kt(e), c & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Ko(e, t)));
        break;
      case 13:
        Gt(t, e, n), Kt(e), e.child.flags & 8192 && e.memoizedState !== null != (r !== null && r.memoizedState !== null) && (Xo = Z()), c & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Ko(e, t)));
        break;
      case 22:
        u = e.memoizedState !== null, p = r !== null && r.memoizedState !== null;
        var v = Rt, j = Ke, k = Ji;
        Rt = v || u, Ji = k || u, Ke = j || p, Gt(t, e, n), Ke = j, Ji = k, Rt = v, Kt(e), c & 8192 && (t = e.stateNode, t._visibility = u ? t._visibility & -2 : t._visibility | 1, !u || r === null || p || Rt || Ke || (t = p || Ke, n = Rt, r = Ke, Rt = u || Rt, Ke = t, ta(e, 2), Rt = n, Ke = r), !u && Ji || Qd(e, u)), c & 4 && (t = e.updateQueue, t !== null && (n = t.retryQueue, n !== null && (t.retryQueue = null, Ko(e, n))));
        break;
      case 19:
        Gt(t, e, n), Kt(e), c & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Ko(e, t)));
        break;
      case 30:
        c & 512 && (Ke || r === null || kt(r, r.return)), c = $m(), u = ll, p = (n & 335544064) === n, v = e.memoizedProps, ll = p && yn(
          v.default,
          v.update
        ) !== "none", Gt(t, e, n), Kt(e), p && r !== null && Fe && (e.flags |= 4), ll = u, Fe = c;
        break;
      case 21:
        break;
      case 7:
        c & 512 && (Ke || r === null || kt(r, r.return)), r && r.stateNode !== null && (r.stateNode._fragmentFiber = e);
      default:
        Gt(t, e, n), Kt(e);
    }
  }
  function Kt(e) {
    var t = e.flags;
    if (t & 2) {
      try {
        for (var n, r = e.return; r !== null; ) {
          if (dy(r)) {
            n = r;
            break;
          }
          r = r.return;
        }
        r = null;
        for (var c = e.return; c !== null; ) {
          if (Ld(c)) {
            var u = c.stateNode;
            r === null ? r = [u] : r.push(u);
          }
          if (Id(c)) break;
          c = c.return;
        }
        var p = r;
        if (n == null) throw Error(o(160));
        switch (n.tag) {
          case 27:
            var v = n.stateNode, j = Vd(e);
            Po(
              e,
              j,
              v,
              p
            );
            break;
          case 5:
            var k = n.stateNode;
            n.flags & 32 && (Cr(k, ""), n.flags &= -33);
            var B = Vd(e);
            Po(
              e,
              B,
              k,
              p
            );
            break;
          case 3:
          case 4:
            var $ = n.stateNode.containerInfo, N = Vd(e);
            Fd(
              e,
              N,
              $,
              p
            );
            break;
          default:
            throw Error(o(161));
        }
      } catch (L) {
        Ye(e, e.return, L);
      }
      e.flags &= -3;
    }
    t & 4096 && (e.flags &= -4097);
  }
  function Ay(e) {
    if (e.subtreeFlags & 1024)
      for (e = e.child; e !== null; ) {
        var t = e;
        Ay(t), t.tag === 5 && t.flags & 1024 && (t = t.stateNode, rs = !0, t.reset(), rs = !1), e = e.sibling;
      }
  }
  function Vr(e, t) {
    if (t.subtreeFlags & 9270)
      for (t = t.child; t !== null; )
        Ey(t, e), t = t.sibling;
    else vy(t);
  }
  function Ey(e, t) {
    var n = e.alternate;
    if (n === null) qd(e, !1);
    else
      switch (e.tag) {
        case 3:
          if (Zd = Wi = !1, my(), Vr(t, e), !Wi && !qo) {
            if (e = Zi, e !== null)
              for (var r = 0; r < e.length; r += 3) {
                n = e[r];
                var c = e[r + 1];
                gv(n, e[r + 2]), n = n.ownerDocument.documentElement, n !== null && n.animate(
                  { opacity: [0, 0], pointerEvents: ["none", "none"] },
                  {
                    duration: 0,
                    fill: "forwards",
                    pseudoElement: "::view-transition-group(" + c + ")"
                  }
                );
              }
            e = t.containerInfo, e = e.nodeType === 9 ? e.documentElement : e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "" && (e.style.viewTransitionName = "none", e.animate(
              { opacity: [0, 0], pointerEvents: ["none", "none"] },
              {
                duration: 0,
                fill: "forwards",
                pseudoElement: "::view-transition-group(root)"
              }
            ), e.animate(
              { width: [0, 0], height: [0, 0] },
              {
                duration: 0,
                fill: "forwards",
                pseudoElement: "::view-transition"
              }
            )), Zd = !0;
          }
          Zi = null;
          break;
        case 5:
          Vr(t, e);
          break;
        case 4:
          r = Wi, Wi = !1, Vr(t, e), Wi && (qo = !0), Wi = r;
          break;
        case 22:
          e.memoizedState === null && (n.memoizedState !== null ? qd(e, !1) : Vr(t, e));
          break;
        case 30:
          r = Wi, c = my(), Wi = !1, Vr(t, e), Wi && (e.flags |= 4);
          var u = e.memoizedProps, p = e.stateNode;
          t = hn(u, p), p = hn(n.memoizedProps, p);
          var v = yn(u.default, u.update);
          v === "none" ? t = !1 : (u = n.memoizedState, n.memoizedState = null, n = e.child, Qt = 0, t = Yd(
            e,
            n,
            t,
            p,
            v,
            u,
            !0
          ), Qt !== (u === null ? 0 : u.length) && (e.flags |= 32)), (e.flags & 4) !== 0 && t ? (Xr(
            e,
            e.memoizedProps.onUpdate
          ), Zi = c) : c !== null && (c.push.apply(c, Zi), Zi = c), Wi = (e.flags & 32) !== 0 ? !0 : r;
          break;
        default:
          Vr(t, e);
      }
  }
  function en(e, t) {
    if (t.subtreeFlags & 8772)
      for (t = t.child; t !== null; )
        by(e, t.alternate, t), t = t.sibling;
  }
  function ta(e, t) {
    for (e = e.child; e !== null; ) {
      var n = e, r = t;
      switch (n.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          ea(4, n, n.return), ta(
            n,
            r
          );
          break;
        case 1:
          kt(n, n.return);
          var c = n.stateNode;
          typeof c.componentWillUnmount == "function" && cy(
            n,
            n.return,
            c
          ), ta(
            n,
            r
          );
          break;
        case 27:
          (r & 2) !== 0 && Av(
            n.stateNode,
            n.type,
            n.memoizedProps
          );
        case 5:
          kt(n, n.return), n.tag !== 5 && n.tag !== 27 || sl(n), ta(
            n,
            r
          );
          break;
        case 6:
          sl(n);
          break;
        case 26:
          kt(n, n.return), c = n.stateNode, n.memoizedState !== null || c === null || Ke || c.parentNode.removeChild(c), ta(
            n,
            r
          );
          break;
        case 22:
          n.memoizedState === null && ta(
            n,
            r
          );
          break;
        case 30:
          kt(n, n.return), ta(
            n,
            r
          );
          break;
        case 7:
          kt(n, n.return);
        default:
          ta(
            n,
            r
          );
      }
      e = e.sibling;
    }
  }
  function Ui(e, t, n) {
    for (n = (t.subtreeFlags & 8772) !== 0 ? n : n & -2, t = t.child; t !== null; ) {
      var r = t.alternate, c = e, u = t, p = u.flags, v = (n & 1) !== 0;
      switch (u.tag) {
        case 0:
        case 11:
        case 15:
          Ui(
            c,
            u,
            n
          ), rl(4, u);
          break;
        case 1:
          if (Ui(
            c,
            u,
            n
          ), r = u, c = r.stateNode, typeof c.componentDidMount == "function")
            try {
              c.componentDidMount();
            } catch (B) {
              Ye(r, r.return, B);
            }
          if (r = u, c = r.updateQueue, c !== null) {
            var j = r.stateNode;
            try {
              var k = c.shared.hiddenCallbacks;
              if (k !== null)
                for (c.shared.hiddenCallbacks = null, c = 0; c < k.length; c++)
                  Zg(k[c], j);
            } catch (B) {
              Ye(r, r.return, B);
            }
          }
          v && p & 64 && oy(u), Xi(u, u.return);
          break;
        case 27:
          (n & 2) !== 0 && fy(u);
        case 5:
          u.tag !== 5 && u.tag !== 27 || uy(u), Ui(
            c,
            u,
            n
          ), v && r === null && p & 4 && Pd(u), Xi(u, u.return);
          break;
        case 6:
          uy(u);
          break;
        case 26:
          j = u.stateNode, u.memoizedState !== null || j === null || Rt || Uf(
            hl(j.ownerDocument),
            u.type,
            j
          ), Ui(
            c,
            u,
            n
          ), v && r === null && p & 4 && Pd(u), Xi(u, u.return);
          break;
        case 12:
          Ui(
            c,
            u,
            n
          );
          break;
        case 31:
          Ui(
            c,
            u,
            n
          ), v && p & 4 && jy(c, u);
          break;
        case 13:
          Ui(
            c,
            u,
            n
          ), v && p & 4 && wy(c, u);
          break;
        case 22:
          u.memoizedState === null && Ui(
            c,
            u,
            n
          ), Xi(u, u.return);
          break;
        case 30:
          Ui(
            c,
            u,
            n
          ), Xi(u, u.return);
          break;
        case 7:
          Xi(u, u.return);
        default:
          Ui(
            c,
            u,
            n
          );
      }
      t = t.sibling;
    }
  }
  function Wd(e, t) {
    var n = null;
    e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), e = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (e = t.memoizedState.cachePool.pool), e !== n && (e != null && e.refCount++, n != null && Ks(n));
  }
  function ef(e, t) {
    e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== e && (t.refCount++, e != null && Ks(e));
  }
  function ji(e, t, n, r) {
    var c = (n & 335544064) === n;
    if (t.subtreeFlags & (c ? 10262 : 10256))
      for (t = t.child; t !== null; )
        Ty(
          e,
          t,
          n,
          r
        ), t = t.sibling;
    else c && yy(t);
  }
  function Ty(e, t, n, r) {
    var c = (n & 335544064) === n;
    c && t.alternate === null && t.return !== null && t.return.alternate !== null && Fo(t);
    var u = t.flags;
    switch (t.tag) {
      case 0:
      case 11:
      case 15:
        ji(
          e,
          t,
          n,
          r
        ), u & 2048 && rl(9, t);
        break;
      case 1:
        ji(
          e,
          t,
          n,
          r
        );
        break;
      case 3:
        ji(
          e,
          t,
          n,
          r
        ), c && Zd && (e = e.containerInfo, e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, e.style.viewTransitionName === "root" && (e.style.viewTransitionName = ""), e = e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "none" && (e.style.viewTransitionName = "")), u & 2048 && (u = null, t.alternate !== null && (u = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== u && (t.refCount++, u != null && Ks(u)));
        break;
      case 12:
        if (u & 2048) {
          ji(
            e,
            t,
            n,
            r
          ), u = t.stateNode;
          try {
            var p = t.memoizedProps, v = p.id, j = p.onPostCommit;
            typeof j == "function" && j(
              v,
              t.alternate === null ? "mount" : "update",
              u.passiveEffectDuration,
              -0
            );
          } catch (k) {
            Ye(t, t.return, k);
          }
        } else
          ji(
            e,
            t,
            n,
            r
          );
        break;
      case 31:
        ji(
          e,
          t,
          n,
          r
        );
        break;
      case 13:
        ji(
          e,
          t,
          n,
          r
        );
        break;
      case 23:
        break;
      case 22:
        p = t.stateNode, v = t.alternate, t.memoizedState !== null ? (c && v !== null && v.memoizedState === null && Fo(v), p._visibility & 2 ? ji(
          e,
          t,
          n,
          r
        ) : ol(
          e,
          t
        )) : (c && v !== null && v.memoizedState !== null && Fo(t), p._visibility & 2 ? ji(
          e,
          t,
          n,
          r
        ) : (p._visibility |= 2, Fr(
          e,
          t,
          n,
          r,
          (t.subtreeFlags & 10256) !== 0 || !1
        ))), u & 2048 && Wd(v, t);
        break;
      case 24:
        ji(
          e,
          t,
          n,
          r
        ), u & 2048 && ef(t.alternate, t);
        break;
      case 30:
        c && (u = t.alternate, u !== null && (Qi(u.child, !0), Qi(t.child, !0))), ji(
          e,
          t,
          n,
          r
        );
        break;
      default:
        ji(
          e,
          t,
          n,
          r
        );
    }
  }
  function Fr(e, t, n, r, c) {
    for (c = c && ((t.subtreeFlags & 10256) !== 0 || !1), t = t.child; t !== null; ) {
      var u = e, p = t, v = n, j = r, k = p.flags;
      switch (p.tag) {
        case 0:
        case 11:
        case 15:
          Fr(
            u,
            p,
            v,
            j,
            c
          ), rl(8, p);
          break;
        case 23:
          break;
        case 22:
          var B = p.stateNode;
          p.memoizedState !== null ? B._visibility & 2 ? Fr(
            u,
            p,
            v,
            j,
            c
          ) : ol(
            u,
            p
          ) : (B._visibility |= 2, Fr(
            u,
            p,
            v,
            j,
            c
          )), c && k & 2048 && Wd(
            p.alternate,
            p
          );
          break;
        case 24:
          Fr(
            u,
            p,
            v,
            j,
            c
          ), c && k & 2048 && ef(p.alternate, p);
          break;
        default:
          Fr(
            u,
            p,
            v,
            j,
            c
          );
      }
      t = t.sibling;
    }
  }
  function ol(e, t) {
    if (t.subtreeFlags & 10256)
      for (t = t.child; t !== null; ) {
        var n = e, r = t, c = r.flags;
        switch (r.tag) {
          case 22:
            ol(n, r), c & 2048 && Wd(
              r.alternate,
              r
            );
            break;
          case 24:
            ol(n, r), c & 2048 && ef(r.alternate, r);
            break;
          default:
            ol(n, r);
        }
        t = t.sibling;
      }
  }
  var Ya = 8192;
  function Xa(e, t, n) {
    if (e.subtreeFlags & Ya)
      for (e = e.child; e !== null; )
        Dy(
          e,
          t,
          n
        ), e = e.sibling;
  }
  function Dy(e, t, n) {
    switch (e.tag) {
      case 26:
        Xa(
          e,
          t,
          n
        ), e.flags & Ya && (e.memoizedState !== null ? UC(
          n,
          Hi,
          e.memoizedState,
          e.memoizedProps
        ) : (e = e.stateNode, (t & 335544128) === t && Uv(n, e)));
        break;
      case 5:
        Xa(
          e,
          t,
          n
        ), e.flags & Ya && (e = e.stateNode, (t & 335544128) === t && Uv(n, e));
        break;
      case 3:
      case 4:
        var r = Hi;
        Hi = hl(e.stateNode.containerInfo), Xa(
          e,
          t,
          n
        ), Hi = r;
        break;
      case 22:
        e.memoizedState === null && (r = e.alternate, r !== null && r.memoizedState !== null ? (r = Ya, Ya = 16777216, Xa(
          e,
          t,
          n
        ), Ya = r) : Xa(
          e,
          t,
          n
        ));
        break;
      case 30:
        if ((e.flags & Ya) !== 0 && (r = e.memoizedProps.name, r != null && r !== "auto")) {
          var c = e.stateNode;
          c.paired = null, ui === null && (ui = /* @__PURE__ */ new Map()), ui.set(r, c);
        }
        Xa(
          e,
          t,
          n
        );
        break;
      default:
        Xa(
          e,
          t,
          n
        );
    }
  }
  function zy(e) {
    var t = e.alternate;
    if (t !== null && (e = t.child, e !== null)) {
      t.child = null;
      do
        t = e.sibling, e.sibling = null, e = t;
      while (e !== null);
    }
  }
  function cl(e) {
    var t = e.deletions;
    if ((e.flags & 16) !== 0) {
      if (t !== null)
        for (var n = 0; n < t.length; n++) {
          var r = t[n];
          At = r, Oy(
            r,
            e
          );
        }
      zy(e);
    }
    if (e.subtreeFlags & 10256)
      for (e = e.child; e !== null; )
        Ny(e), e = e.sibling;
  }
  function Ny(e) {
    switch (e.tag) {
      case 0:
      case 11:
      case 15:
        cl(e), e.flags & 2048 && ea(9, e, e.return);
        break;
      case 3:
        cl(e);
        break;
      case 12:
        cl(e);
        break;
      case 22:
        var t = e.stateNode;
        e.memoizedState !== null && t._visibility & 2 && (e.return === null || e.return.tag !== 13) ? (t._visibility &= -3, $o(e)) : cl(e);
        break;
      default:
        cl(e);
    }
  }
  function $o(e) {
    var t = e.deletions;
    if ((e.flags & 16) !== 0) {
      if (t !== null)
        for (var n = 0; n < t.length; n++) {
          var r = t[n];
          At = r, Oy(
            r,
            e
          );
        }
      zy(e);
    }
    for (e = e.child; e !== null; ) {
      switch (t = e, t.tag) {
        case 0:
        case 11:
        case 15:
          ea(8, t, t.return), $o(t);
          break;
        case 22:
          n = t.stateNode, n._visibility & 2 && (n._visibility &= -3, $o(t));
          break;
        default:
          $o(t);
      }
      e = e.sibling;
    }
  }
  function Oy(e, t) {
    for (; At !== null; ) {
      var n = At;
      switch (n.tag) {
        case 0:
        case 11:
        case 15:
          ea(8, n, t);
          break;
        case 23:
        case 22:
          if (n.memoizedState !== null && n.memoizedState.cachePool !== null) {
            var r = n.memoizedState.cachePool.pool;
            r != null && r.refCount++;
          }
          break;
        case 24:
          Ks(n.memoizedState.cache);
      }
      if (r = n.child, r !== null) r.return = n, At = r;
      else
        e: for (n = e; At !== null; ) {
          r = At;
          var c = r.sibling, u = r.return;
          if (_y(r), r === n) {
            At = null;
            break e;
          }
          if (c !== null) {
            c.return = u, At = c;
            break e;
          }
          At = u;
        }
    }
  }
  var N_ = {
    getCacheForType: function(e) {
      var t = Nt(ht), n = t.data.get(e);
      return n === void 0 && (n = e(), t.data.set(e, n)), n;
    },
    cacheSignal: function() {
      return Nt(ht).controller.signal;
    }
  }, O_ = typeof WeakMap == "function" ? WeakMap : Map, qe = 0, We = null, Ue = null, Le = 0, $e = 0, di = null, ia = !1, qr = !1, tf = !1, Rn = 0, ut = 0, na = 0, Za = 0, Yo = 0, fi = 0, Gr = 0, ul = null, Wt = null, nf = !1, Xo = 0, My = 0, Zo = 1 / 0, Qo = null, aa = null, lt = 0, Ii = null, Qa = null, tn = 0, af = 0, rf = null, ky = null, Kr = null, $r = null, Yr = null, dl = 0, Jo = null;
  function pi() {
    return (qe & 2) !== 0 && Le !== 0 ? Le & -Le : ee.T !== null ? gf() : Im();
  }
  function Hy() {
    if (fi === 0)
      if ((Le & 536870912) === 0 || ke) {
        var e = Gl;
        Gl <<= 1, (Gl & 3932160) === 0 && (Gl = 262144), fi = e;
      } else fi = 536870912;
    return e = Ot.current, e !== null && (e.flags |= 32), fi;
  }
  function Xr(e, t) {
    if (t != null) {
      var n = e.stateNode, r = n.ref;
      r === null && (r = n.ref = hv(
        hn(e.memoizedProps, n)
      )), $r === null && ($r = []), $r.push(t.bind(null, r));
    }
  }
  function ei(e, t, n) {
    (e === We && ($e === 2 || $e === 9) || e.cancelPendingCommit !== null) && (Zr(e, 0), ra(
      e,
      Le,
      fi,
      !1
    )), Ns(e, n), ((qe & 2) === 0 || e !== We) && (e === We && ((qe & 2) === 0 && (Za |= n), ut === 4 && ra(
      e,
      Le,
      fi,
      !1
    )), nn(e));
  }
  function Uy(e, t, n) {
    if ((qe & 6) !== 0) throw Error(o(327));
    var r = !n && (t & 127) === 0 && (t & e.expiredLanes) === 0 || zs(e, t), c = r ? H_(e, t) : lf(e, t, !0), u = r;
    do {
      if (c === 0) {
        qr && !r && ra(e, t, 0, !1);
        break;
      } else {
        if (n = e.current.alternate, u && !M_(n)) {
          c = lf(e, t, !1), u = !1;
          continue;
        }
        if (c === 2) {
          if (u = t, e.errorRecoveryDisabledLanes & u)
            var p = 0;
          else
            p = e.pendingLanes & -536870913, p = p !== 0 ? p : p & 536870912 ? 536870912 : 0;
          if (p !== 0) {
            t = p;
            e: {
              var v = e;
              c = ul;
              var j = v.current.memoizedState.isDehydrated;
              if (j && (Zr(v, p).flags |= 256), p = lf(
                v,
                p,
                !1
              ), p !== 2 && p !== 6) {
                if (tf && !j) {
                  v.errorRecoveryDisabledLanes |= u, Za |= u, c = 4;
                  break e;
                }
                u = Wt, Wt = c, u !== null && (Wt === null ? Wt = u : Wt.push.apply(
                  Wt,
                  u
                ));
              }
              c = p;
            }
            if (u = !1, c !== 2) continue;
          }
        }
        if (c === 1) {
          Zr(e, 0), ra(e, t, 0, !0);
          break;
        }
        e: {
          switch (r = e, u = c, u) {
            case 0:
            case 1:
              throw Error(o(345));
            case 4:
              if ((t & 4194048) !== t && (t & 62914560) !== t)
                break;
            case 6:
              ra(
                r,
                t,
                fi,
                !ia
              );
              break e;
            case 2:
              Wt = null;
              break;
            case 3:
            case 5:
              break;
            default:
              throw Error(o(329));
          }
          if ((t & 62914560) === t && (c = Xo + 300 - Z(), 10 < c)) {
            if (ra(
              r,
              t,
              fi,
              !ia
            ), $l(r, 0, !0) !== 0) break e;
            tn = t, r.timeoutHandle = Rf(
              Iy.bind(
                null,
                r,
                n,
                Wt,
                Qo,
                nf,
                t,
                fi,
                Za,
                Gr,
                ia,
                u,
                "Throttled",
                -0,
                0
              ),
              c
            );
            break e;
          }
          Iy(
            r,
            n,
            Wt,
            Qo,
            nf,
            t,
            fi,
            Za,
            Gr,
            ia,
            u,
            null,
            -0,
            0
          );
        }
      }
      break;
    } while (!0);
    nn(e);
  }
  function Iy(e, t, n, r, c, u, p, v, j, k, B, $, N, L) {
    e.timeoutHandle = -1;
    var se = t.subtreeFlags, fe = (u & 335544064) === u;
    if ($ = null, (fe || se & 8192 || (se & 16785408) === 16785408) && ($ = {
      stylesheets: null,
      count: 0,
      imgCount: 0,
      imgBytes: 0,
      suspenseyImages: [],
      waitingForImages: !0,
      waitingForViewTransition: !1,
      unsuspend: Ki
    }, ui = null, Dy(
      t,
      u,
      $
    ), fe && (se = $, fe = e.containerInfo, fe = (fe.nodeType === 9 ? fe : fe.ownerDocument).__reactViewTransition, fe != null && (se.count++, se.waitingForViewTransition = !0, se = xl.bind(se), fe.finished.then(se, se))), se = (u & 62914560) === u ? Xo - Z() : (u & 4194048) === u ? My - Z() : 0, se = IC(
      $,
      se
    ), se !== null)) {
      tn = u, e.cancelPendingCommit = se(
        Ky.bind(
          null,
          e,
          t,
          u,
          n,
          r,
          c,
          p,
          v,
          j,
          k,
          B,
          $,
          null,
          N,
          L
        )
      ), ra(e, u, p, !k);
      return;
    }
    Ky(
      e,
      t,
      u,
      n,
      r,
      c,
      p,
      v,
      j,
      k,
      B,
      $
    );
  }
  function M_(e) {
    for (var t = e; ; ) {
      var n = t.tag;
      if ((n === 0 || n === 11 || n === 15) && t.flags & 16384 && (n = t.updateQueue, n !== null && (n = n.stores, n !== null)))
        for (var r = 0; r < n.length; r++) {
          var c = n[r], u = c.getSnapshot;
          c = c.value;
          try {
            if (!oi(u(), c)) return !1;
          } catch {
            return !1;
          }
        }
      if (n = t.child, t.subtreeFlags & 16384 && n !== null)
        n.return = t, t = n;
      else {
        if (t === e) break;
        for (; t.sibling === null; ) {
          if (t.return === null || t.return === e) return !0;
          t = t.return;
        }
        t.sibling.return = t.return, t = t.sibling;
      }
    }
    return !0;
  }
  function ra(e, t, n, r) {
    t = Om(e, t), t &= ~Yo, t &= ~Za, e.suspendedLanes |= t, e.pingedLanes &= ~t, r && (e.warmLanes |= t), r = e.expirationTimes;
    for (var c = t; 0 < c; ) {
      var u = 31 - si(c), p = 1 << u;
      r[u] = -1, c &= ~p;
    }
    n !== 0 && km(e, n, t);
  }
  function Wo() {
    return (qe & 6) === 0 ? (fl(0), !1) : !0;
  }
  function sf() {
    if (Ue !== null) {
      if ($e === 0)
        var e = Ue.return;
      else
        e = Ue, bn = Ia = null, pd(e), Hr = null, Xs = 0, e = Ue;
      for (; e !== null; )
        ly(e.alternate, e), e = e.return;
      Ue = null;
    }
  }
  function Zr(e, t) {
    var n = e.timeoutHandle;
    return n !== -1 && (e.timeoutHandle = -1, aC(n)), n = e.cancelPendingCommit, n !== null && (e.cancelPendingCommit = null, n()), tn = 0, sf(), We = e, Ue = n = vn(e.current, null), Le = t, $e = 0, di = null, ia = !1, qr = zs(e, t), tf = !1, Gr = fi = Yo = Za = na = ut = 0, Wt = ul = null, nf = !1, Rn = Om(e, t), so(), n;
  }
  function Ly(e, t) {
    ze = null, ee.H = No, t === kr || t === vo ? (t = Kg(), $e = 3) : t === ed ? (t = Kg(), $e = 4) : $e = t === Ed ? 8 : t !== null && typeof t == "object" && typeof t.then == "function" ? 6 : 1, di = t, Ue === null && (ut = 1, Oo(
      e,
      bi(t, e.current)
    ));
  }
  function Py() {
    var e = Ot.current;
    return e === null ? !0 : (Le & 4194048) === Le ? Pt === null : (Le & 62914560) === Le || (Le & 536870912) !== 0 ? e === Pt : !1;
  }
  function By() {
    var e = ee.H;
    return ee.H = No, e === null ? No : e;
  }
  function Vy() {
    var e = ee.A;
    return ee.A = N_, e;
  }
  function ec() {
    ut = 4, ia || (Le & 4194048) !== Le && Ot.current !== null || (qr = !0), (na & 134217727) === 0 && (Za & 134217727) === 0 || We === null || ra(
      We,
      Le,
      fi,
      !1
    );
  }
  function lf(e, t, n) {
    var r = qe;
    qe |= 2;
    var c = By(), u = Vy();
    (We !== e || Le !== t) && (Qo = null, Zr(e, t)), t = !1;
    var p = ut;
    e: do
      try {
        if ($e !== 0 && Ue !== null) {
          var v = Ue, j = di;
          switch ($e) {
            case 8:
              sf(), p = 6;
              break e;
            case 3:
            case 2:
            case 9:
            case 6:
              Ot.current === null && (t = !0);
              var k = $e;
              if ($e = 0, di = null, Qr(e, v, j, k), n && qr) {
                p = 0;
                break e;
              }
              break;
            default:
              k = $e, $e = 0, di = null, Qr(e, v, j, k);
          }
        }
        k_(), p = ut;
        break;
      } catch (B) {
        Ly(e, B);
      }
    while (!0);
    return t && e.shellSuspendCounter++, bn = Ia = null, qe = r, ee.H = c, ee.A = u, Ue === null && (We = null, Le = 0, so()), p;
  }
  function k_() {
    for (; Ue !== null; ) Fy(Ue);
  }
  function H_(e, t) {
    var n = qe;
    qe |= 2;
    var r = By(), c = Vy();
    We !== e || Le !== t ? (Qo = null, Zo = Z() + 500, Zr(e, t)) : qr = zs(
      e,
      t
    );
    e: do
      try {
        if ($e !== 0 && Ue !== null) {
          t = Ue;
          var u = di;
          t: switch ($e) {
            case 1:
              $e = 0, di = null, Qr(e, t, u, 1);
              break;
            case 2:
            case 9:
              if (qg(u)) {
                $e = 0, di = null, qy(t);
                break;
              }
              t = function() {
                $e !== 2 && $e !== 9 || We !== e || ($e = 7), nn(e);
              }, u.then(t, t);
              break e;
            case 3:
              $e = 7;
              break e;
            case 4:
              $e = 5;
              break e;
            case 7:
              qg(u) ? ($e = 0, di = null, qy(t)) : ($e = 0, di = null, Qr(e, t, u, 7));
              break;
            case 5:
              var p = null;
              switch (Ue.tag) {
                case 26:
                  p = Ue.memoizedState;
                case 5:
                case 27:
                  var v = Ue;
                  if (p ? kv(p) : v.stateNode.complete) {
                    $e = 0, di = null;
                    var j = v.sibling;
                    if (j !== null) Ue = j;
                    else {
                      var k = v.return;
                      k !== null ? (Ue = k, tc(k)) : Ue = null;
                    }
                    break t;
                  }
              }
              $e = 0, di = null, Qr(e, t, u, 5);
              break;
            case 6:
              $e = 0, di = null, Qr(e, t, u, 6);
              break;
            case 8:
              sf(), ut = 6;
              break e;
            default:
              throw Error(o(462));
          }
        }
        U_();
        break;
      } catch (B) {
        Ly(e, B);
      }
    while (!0);
    return bn = Ia = null, ee.H = r, ee.A = c, qe = n, Ue !== null ? 0 : (We = null, Le = 0, so(), ut);
  }
  function U_() {
    for (; Ue !== null && !mu(); )
      Fy(Ue);
  }
  function Fy(e) {
    var t = ry(e.alternate, e, Rn);
    e.memoizedProps = e.pendingProps, t === null ? tc(e) : Ue = t;
  }
  function qy(e) {
    var t = e, n = t.alternate;
    switch (t.tag) {
      case 15:
      case 0:
        t = Jh(
          n,
          t,
          t.pendingProps,
          t.type,
          void 0,
          Le
        );
        break;
      case 11:
        t = Jh(
          n,
          t,
          t.pendingProps,
          t.type.render,
          t.ref,
          Le
        );
        break;
      case 5:
        pd(t);
        var r = t;
        r === wt && (ke ? (po(r), r.tag === 5 && r.stateNode != null && (it = r.stateNode)) : (po(r), ke = !0));
      default:
        ly(n, t), t = Ue = Og(t, Rn), t = ry(n, t, Rn);
    }
    e.memoizedProps = e.pendingProps, t === null ? tc(e) : Ue = t;
  }
  function Qr(e, t, n, r) {
    bn = Ia = null, pd(t), Hr = null, Xs = 0;
    var c = t.return;
    try {
      if (j_(
        e,
        c,
        t,
        n,
        Le
      )) {
        ut = 1, Oo(
          e,
          bi(n, e.current)
        ), Ue = null;
        return;
      }
    } catch (u) {
      if (c !== null) throw Ue = c, u;
      ut = 1, Oo(
        e,
        bi(n, e.current)
      ), Ue = null;
      return;
    }
    t.flags & 32768 ? (ke || r === 1 ? e = !0 : qr || (Le & 536870912) !== 0 ? e = !1 : (ia = e = !0, (r === 2 || r === 9 || r === 3 || r === 6) && (r = Ot.current, r !== null && r.tag === 13 && (r.flags |= 16384))), Gy(t, e)) : tc(t);
  }
  function tc(e) {
    var t = e;
    do {
      if ((t.flags & 32768) !== 0) {
        Gy(
          t,
          ia
        );
        return;
      }
      e = t.return;
      var n = E_(
        t.alternate,
        t,
        Rn
      );
      if (n !== null) {
        Ue = n;
        return;
      }
      if (t = t.sibling, t !== null) {
        Ue = t;
        return;
      }
      Ue = t = e;
    } while (t !== null);
    ut === 0 && (ut = 5);
  }
  function Gy(e, t) {
    do {
      var n = T_(e.alternate, e);
      if (n !== null) {
        n.flags &= 32767, Ue = n;
        return;
      }
      if (n = e.return, n !== null && (n.flags |= 32768, n.subtreeFlags = 0, n.deletions = null), !t && (e = e.sibling, e !== null)) {
        Ue = e;
        return;
      }
      Ue = e = n;
    } while (e !== null);
    ut = 6, Ue = null;
  }
  function Ky(e, t, n, r, c, u, p, v, j, k, B, $) {
    e.cancelPendingCommit = null;
    do
      ic();
    while (lt !== 0);
    if ((qe & 6) !== 0) throw Error(o(327));
    if (t !== null) {
      if (t === e.current) throw Error(o(177));
      e === We && (Ue = We = null, Le = 0), Qa = t, Ii = e, tn = n, rf = c, ky = r, I_(
        e,
        t,
        n,
        p,
        v,
        j,
        $
      );
    }
  }
  function I_(e, t, n, r, c, u, p) {
    var v = t.lanes | t.childLanes;
    if (af = v, v |= Bu, uS(
      e,
      n,
      v,
      r,
      c,
      u
    ), $r = null, (n & 335544064) === n ? (Yr = f_(e), r = 10262) : (Yr = null, r = 10256), (t.subtreeFlags & r) !== 0 || (t.flags & r) !== 0 ? (e.callbackNode = null, e.callbackPriority = 0, q_(hr, function() {
      return df(), null;
    })) : (e.callbackNode = null, e.callbackPriority = 0), Bo = !1, r = (t.flags & 13878) !== 0, (t.subtreeFlags & 13878) !== 0 || r) {
      r = ee.T, ee.T = null, c = ce.p, ce.p = 2, u = qe, qe |= 4;
      try {
        D_(e, t, n);
      } finally {
        qe = u, ce.p = c, ee.T = r;
      }
    }
    lt = 1, Bo ? Kr = uC(
      p,
      e.containerInfo,
      Yr,
      of,
      cf,
      P_,
      uf,
      df,
      L_
    ) : (of(), cf(), uf());
  }
  function L_(e) {
    if (lt !== 0) {
      var t = Ii.onRecoverableError;
      t(e, { componentStack: null });
    }
  }
  function P_() {
    lt === 3 && (lt = 0, Ey(Qa, Ii), lt = 4);
  }
  function of() {
    if (lt === 1) {
      lt = 0;
      var e = Ii, t = Qa, n = tn, r = (t.flags & 13878) !== 0;
      if ((t.subtreeFlags & 13878) !== 0 || r) {
        r = ee.T, ee.T = null;
        var c = ce.p;
        ce.p = 2;
        var u = qe;
        qe |= 4;
        try {
          ll = qo = !1, Ry(t, e, n), n = Cf;
          var p = Cg(e.containerInfo), v = n.focusedElem, j = n.selectionRange;
          if (p !== v && v && v.ownerDocument && _g(
            v.ownerDocument.documentElement,
            v
          )) {
            if (j !== null && Hu(v)) {
              var k = j.start, B = j.end;
              if (B === void 0 && (B = k), "selectionStart" in v)
                v.selectionStart = k, v.selectionEnd = Math.min(
                  B,
                  v.value.length
                );
              else {
                var $ = v.ownerDocument || document, N = $ && $.defaultView || window;
                if (N.getSelection) {
                  var L = N.getSelection(), se = v.textContent.length, fe = Math.min(j.start, se), Ne = j.end === void 0 ? fe : Math.min(j.end, se);
                  !L.extend && fe > Ne && (p = Ne, Ne = fe, fe = p);
                  var M = Sg(
                    v,
                    fe
                  ), E = Sg(
                    v,
                    Ne
                  );
                  if (M && E && (L.rangeCount !== 1 || L.anchorNode !== M.node || L.anchorOffset !== M.offset || L.focusNode !== E.node || L.focusOffset !== E.offset)) {
                    var U = $.createRange();
                    U.setStart(M.node, M.offset), L.removeAllRanges(), fe > Ne ? (L.addRange(U), L.extend(E.node, E.offset)) : (U.setEnd(E.node, E.offset), L.addRange(U));
                  }
                }
              }
            }
            for ($ = [], L = v; L = L.parentNode; )
              L.nodeType === 1 && $.push({
                element: L,
                left: L.scrollLeft,
                top: L.scrollTop
              });
            for (typeof v.focus == "function" && v.focus(), v = 0; v < $.length; v++) {
              var K = $[v];
              K.element.scrollLeft = K.left, K.element.scrollTop = K.top;
            }
          }
          rs = !!_f, Cf = _f = null;
        } finally {
          qe = u, ce.p = c, ee.T = r;
        }
      }
      e.current = t, lt = 2;
    }
  }
  function cf() {
    if (lt === 2) {
      lt = 0;
      var e = Ii, t = Qa, n = (t.flags & 8772) !== 0;
      if ((t.subtreeFlags & 8772) !== 0 || n) {
        n = ee.T, ee.T = null;
        var r = ce.p;
        ce.p = 2;
        var c = qe;
        qe |= 4;
        try {
          by(e, t.alternate, t);
        } finally {
          qe = c, ce.p = r, ee.T = n;
        }
      }
      lt = 3;
    }
  }
  function uf() {
    if (lt === 4 || lt === 3) {
      lt = 0;
      var e = Kr;
      Kr = null, Ea();
      var t = Ii, n = Qa, r = tn, c = ky, u = (r & 335544064) === r ? 10262 : 10256;
      if ((n.subtreeFlags & u) !== 0 || (n.flags & u) !== 0 ? lt = 5 : (lt = 0, Qa = Ii = null, $y(t, t.pendingLanes)), u = t.pendingLanes, u === 0 && (aa = null), vu(r), n = n.stateNode, ri && typeof ri.onCommitFiberRoot == "function")
        try {
          ri.onCommitFiberRoot(
            Ds,
            n,
            void 0,
            (n.current.flags & 128) === 128
          );
        } catch {
        }
      if (c !== null) {
        n = ee.T, u = ce.p, ce.p = 2, ee.T = null;
        try {
          for (var p = t.onRecoverableError, v = 0; v < c.length; v++) {
            var j = c[v];
            p(j.value, {
              componentStack: j.stack
            });
          }
        } finally {
          ee.T = n, ce.p = u;
        }
      }
      if (c = $r, p = Yr, Yr = null, c !== null && ($r = null, p === null && (p = []), e !== null))
        for (j = 0; j < c.length; j++)
          n = (0, c[j])(
            p
          ), n !== void 0 && e.finished.finally(n);
      (tn & 3) !== 0 && ic(), nn(t), u = t.pendingLanes, (r & 261930) !== 0 && (u & 42) !== 0 ? t === Jo ? dl++ : (dl = 0, Jo = t) : (dl = 0, Jo = null), fl(0);
    }
  }
  function $y(e, t) {
    (e.pooledCacheLanes &= t) === 0 && (t = e.pooledCache, t != null && (e.pooledCache = null, Ks(t)));
  }
  function ic() {
    return Kr !== null && (Kr.skipTransition(), Kr = null), of(), cf(), uf(), df();
  }
  function df() {
    if (lt !== 5) return !1;
    var e = Ii, t = af;
    af = 0;
    var n = vu(tn), r = ee.T, c = ce.p;
    try {
      ce.p = 32 > n ? 32 : n, ee.T = null, n = rf, rf = null;
      var u = Ii, p = tn;
      if (lt = 0, Qa = Ii = null, tn = 0, (qe & 6) !== 0) throw Error(o(331));
      var v = qe;
      if (qe |= 4, Ny(u.current), Ty(
        u,
        u.current,
        p,
        n
      ), qe = v, fl(0, !1), ri && typeof ri.onPostCommitFiberRoot == "function")
        try {
          ri.onPostCommitFiberRoot(Ds, u);
        } catch {
        }
      return !0;
    } finally {
      ce.p = c, ee.T = r, $y(e, t);
    }
  }
  function Yy(e, t, n) {
    t = bi(n, t), t = Ad(e.stateNode, t, 2), e = Zn(e, t, 2), e !== null && (Ns(e, 2), nn(e));
  }
  function Ye(e, t, n) {
    if (e.tag === 3)
      Yy(e, e, n);
    else
      for (; t !== null; ) {
        if (t.tag === 3) {
          Yy(
            t,
            e,
            n
          );
          break;
        } else if (t.tag === 1) {
          var r = t.stateNode;
          if (typeof t.type.getDerivedStateFromError == "function" || typeof r.componentDidCatch == "function" && (aa === null || !aa.has(r))) {
            e = bi(n, e), n = qh(2), r = Zn(t, n, 2), r !== null && (Gh(
              n,
              r,
              t,
              e
            ), Ns(r, 2), nn(r));
            break;
          }
        }
        t = t.return;
      }
  }
  function ff(e, t, n) {
    var r = e.pingCache;
    if (r === null) {
      r = e.pingCache = new O_();
      var c = /* @__PURE__ */ new Set();
      r.set(t, c);
    } else
      c = r.get(t), c === void 0 && (c = /* @__PURE__ */ new Set(), r.set(t, c));
    c.has(n) || (tf = !0, c.add(n), e = B_.bind(null, e, t, n), t.then(e, e));
  }
  function B_(e, t, n) {
    var r = e.pingCache;
    r !== null && r.delete(t), e.pingedLanes |= e.suspendedLanes & n, e.warmLanes &= ~n, We === e && (Le & n) === n && ((ut === 4 || ut === 3 && (Le & 62914560) === Le && 300 > Z() - Xo) && (qe & 2) === 0 ? Zr(e, 0) : Yo |= n, Gr === Le && (Gr = 0)), nn(e);
  }
  function Xy(e, t) {
    t === 0 && (t = Mm()), e = ka(e, t), e !== null && (Ns(e, t), nn(e));
  }
  function V_(e) {
    var t = e.memoizedState, n = 0;
    t !== null && (n = t.retryLane), Xy(e, n);
  }
  function F_(e, t) {
    var n = 0;
    switch (e.tag) {
      case 31:
      case 13:
        var r = e.stateNode, c = e.memoizedState;
        c !== null && (n = c.retryLane);
        break;
      case 19:
        r = e.stateNode;
        break;
      case 22:
        r = e.stateNode._retryCache;
        break;
      default:
        throw Error(o(314));
    }
    r !== null && r.delete(t), Xy(e, n);
  }
  function q_(e, t) {
    return Aa(e, t);
  }
  var Jr = null, Wr = null, pf = !1, nc = !1, mf = !1, sa = 0;
  function nn(e) {
    e !== Wr && e.next === null && (Wr === null ? Jr = Wr = e : Wr = Wr.next = e), nc = !0, pf || (pf = !0, K_());
  }
  function fl(e, t) {
    if (!mf && nc) {
      mf = !0;
      do
        for (var n = !1, r = Jr; r !== null; ) {
          if (e !== 0) {
            var c = r.pendingLanes;
            if (c === 0) var u = 0;
            else {
              var p = r.suspendedLanes, v = r.pingedLanes;
              u = (1 << 31 - si(42 | e) + 1) - 1, u &= c & ~(p & ~v), u = u & 201326741 ? u & 201326741 | 1 : u ? u | 2 : 0;
            }
            u !== 0 && (n = !0, Wy(r, u));
          } else
            u = Le, u = $l(
              r,
              r === We ? u : 0,
              r.cancelPendingCommit !== null || r.timeoutHandle !== -1
            ), (u & 3) === 0 || zs(r, u) || (n = !0, Wy(r, u));
          r = r.next;
        }
      while (n);
      mf = !1;
    }
  }
  function G_() {
    Zy();
  }
  function Zy() {
    nc = pf = !1;
    var e = 0;
    sa !== 0 && nC() && (e = sa);
    for (var t = Z(), n = null, r = Jr; r !== null; ) {
      var c = r.next, u = Qy(r, t);
      u === 0 ? (r.next = null, n === null ? Jr = c : n.next = c, c === null && (Wr = n)) : (n = r, (e !== 0 || (u & 3) !== 0) && (nc = !0)), r = c;
    }
    lt !== 0 && lt !== 5 || fl(e), sa !== 0 && (sa = 0);
  }
  function Qy(e, t) {
    for (var n = e.suspendedLanes, r = e.pingedLanes, c = e.expirationTimes, u = e.pendingLanes & -62914561; 0 < u; ) {
      var p = 31 - si(u), v = 1 << p, j = c[p];
      j === -1 ? ((v & n) === 0 || (v & r) !== 0) && (c[p] = cS(v, t)) : j <= t && (e.expiredLanes |= v), u &= ~v;
    }
    if (t = We, n = Le, n = $l(
      e,
      e === t ? n : 0,
      e.cancelPendingCommit !== null || e.timeoutHandle !== -1
    ), r = e.callbackNode, n === 0 || e === t && ($e === 2 || $e === 9) || e.cancelPendingCommit !== null)
      return r !== null && r !== null && Es(r), e.callbackNode = null, e.callbackPriority = 0;
    if ((n & 3) === 0 || zs(e, n)) {
      if (t = n & -n, t === e.callbackPriority) return t;
      switch (r !== null && Es(r), vu(n)) {
        case 2:
        case 8:
          n = Ta;
          break;
        case 32:
          n = hr;
          break;
        case 268435456:
          n = yr;
          break;
        default:
          n = hr;
      }
      return r = Jy.bind(null, e), n = Aa(n, r), e.callbackPriority = t, e.callbackNode = n, t;
    }
    return r !== null && r !== null && Es(r), e.callbackPriority = 2, e.callbackNode = null, 2;
  }
  function Jy(e, t) {
    if (lt !== 0 && lt !== 5)
      return e.callbackNode = null, e.callbackPriority = 0, null;
    var n = e.callbackNode;
    if (ic() && e.callbackNode !== n)
      return null;
    var r = Le;
    return r = $l(
      e,
      e === We ? r : 0,
      e.cancelPendingCommit !== null || e.timeoutHandle !== -1
    ), r === 0 ? null : (Uy(e, r, t), Qy(e, Z()), e.callbackNode != null && e.callbackNode === n ? Jy.bind(null, e) : null);
  }
  function Wy(e, t) {
    if (ic()) return null;
    Uy(e, t, !0);
  }
  function K_() {
    rC(function() {
      (qe & 6) !== 0 ? Aa(
        yi,
        G_
      ) : Zy();
    });
  }
  function gf() {
    if (sa === 0) {
      var e = Ba;
      e === 0 && (e = ql, ql <<= 1, (ql & 261888) === 0 && (ql = 256)), sa = e;
    }
    return sa;
  }
  function ev(e) {
    return e == null || typeof e == "symbol" || typeof e == "boolean" ? null : typeof e == "function" ? e : Jl(e);
  }
  function $_(e, t, n, r, c) {
    if (t === "submit" && n && n.stateNode === c) {
      var u = ev(
        (c[Xt] || null).action
      ), p = r.submitter;
      p && (t = (t = p[Xt] || null) ? ev(t.formAction) : p.getAttribute("formAction"), t !== null && (u = t, p = null));
      var v = new io(
        "action",
        "action",
        null,
        r,
        c
      );
      e.push({
        event: v,
        listeners: [
          {
            instance: null,
            listener: function() {
              if (r.defaultPrevented) {
                if (sa !== 0) {
                  var j = new FormData(c, p);
                  _d(
                    n,
                    {
                      pending: !0,
                      data: j,
                      method: c.method,
                      action: u
                    },
                    null,
                    j
                  );
                }
              } else
                typeof u == "function" && (v.preventDefault(), j = new FormData(c, p), _d(
                  n,
                  {
                    pending: !0,
                    data: j,
                    method: c.method,
                    action: u
                  },
                  u,
                  j
                ));
            },
            currentTarget: c
          }
        ]
      });
    }
  }
  for (var hf = 0; hf < Pu.length; hf++) {
    var yf = Pu[hf], Y_ = yf.toLowerCase(), X_ = yf[0].toUpperCase() + yf.slice(1);
    Mi(
      Y_,
      "on" + X_
    );
  }
  Mi(Rg, "onAnimationEnd"), Mi(Ag, "onAnimationIteration"), Mi(Eg, "onAnimationStart"), Mi("dblclick", "onDoubleClick"), Mi("focusin", "onFocus"), Mi("focusout", "onBlur"), Mi(a_, "onTransitionRun"), Mi(r_, "onTransitionStart"), Mi(s_, "onTransitionCancel"), Mi(Tg, "onTransitionEnd"), Sr("onMouseEnter", ["mouseout", "mouseover"]), Sr("onMouseLeave", ["mouseout", "mouseover"]), Sr("onPointerEnter", ["pointerout", "pointerover"]), Sr("onPointerLeave", ["pointerout", "pointerover"]), Na(
    "onChange",
    "change click focusin focusout input keydown keyup selectionchange".split(" ")
  ), Na(
    "onSelect",
    "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(
      " "
    )
  ), Na("onBeforeInput", [
    "compositionend",
    "keypress",
    "textInput",
    "paste"
  ]), Na(
    "onCompositionEnd",
    "compositionend focusout keydown keypress keyup mousedown".split(" ")
  ), Na(
    "onCompositionStart",
    "compositionstart focusout keydown keypress keyup mousedown".split(" ")
  ), Na(
    "onCompositionUpdate",
    "compositionupdate focusout keydown keypress keyup mousedown".split(" ")
  );
  var pl = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(
    " "
  ), Z_ = new Set(
    "beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(pl)
  );
  function tv(e, t) {
    t = (t & 4) !== 0;
    for (var n = 0; n < e.length; n++) {
      var r = e[n], c = r.event;
      r = r.listeners;
      e: {
        var u = void 0;
        if (t)
          for (var p = r.length - 1; 0 <= p; p--) {
            var v = r[p], j = v.instance, k = v.currentTarget;
            if (v = v.listener, j !== u && c.isPropagationStopped())
              break e;
            u = v, c.currentTarget = k;
            try {
              u(c);
            } catch (B) {
              ro(B);
            }
            c.currentTarget = null, u = j;
          }
        else
          for (p = 0; p < r.length; p++) {
            if (v = r[p], j = v.instance, k = v.currentTarget, v = v.listener, j !== u && c.isPropagationStopped())
              break e;
            u = v, c.currentTarget = k;
            try {
              u(c);
            } catch (B) {
              ro(B);
            }
            c.currentTarget = null, u = j;
          }
      }
    }
  }
  function Ie(e, t) {
    var n = t[Pm];
    n === void 0 && (n = t[Pm] = /* @__PURE__ */ new Set());
    var r = e + "__bubble";
    n.has(r) || (iv(t, e, 2, !1), n.add(r));
  }
  function vf(e, t, n) {
    var r = 0;
    t && (r |= 4), iv(
      n,
      e,
      r,
      t
    );
  }
  var ac = "_reactListening" + Math.random().toString(36).slice(2);
  function xf(e) {
    if (!e[ac]) {
      e[ac] = !0, Fm.forEach(function(n) {
        n !== "selectionchange" && (Z_.has(n) || vf(n, !1, e), vf(n, !0, e));
      });
      var t = e.nodeType === 9 ? e : e.ownerDocument;
      t === null || t[ac] || (t[ac] = !0, vf("selectionchange", !1, t));
    }
  }
  function iv(e, t, n, r) {
    switch (Gv(t)) {
      case 2:
        var c = VC;
        break;
      case 8:
        c = FC;
        break;
      default:
        c = Lf;
    }
    n = c.bind(
      null,
      t,
      n,
      e
    ), c = void 0, !Ru || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (c = !0), r ? c !== void 0 ? e.addEventListener(t, n, {
      capture: !0,
      passive: c
    }) : e.addEventListener(t, n, !0) : c !== void 0 ? e.addEventListener(t, n, {
      passive: c
    }) : e.addEventListener(t, n, !1);
  }
  function bf(e, t, n, r, c) {
    var u = r;
    if ((t & 1) === 0 && (t & 2) === 0 && r !== null)
      e: for (; ; ) {
        if (r === null) return;
        var p = r.tag;
        if (p === 3 || p === 4) {
          var v = r.stateNode.containerInfo;
          if (v === c) break;
          if (p === 4)
            for (p = r.return; p !== null; ) {
              var j = p.tag;
              if ((j === 3 || j === 4) && p.stateNode.containerInfo === c)
                return;
              p = p.return;
            }
          for (; v !== null; ) {
            if (p = za(v), p === null) return;
            if (j = p.tag, j === 5 || j === 6 || j === 26 || j === 27) {
              r = u = p;
              continue e;
            }
            v = v.parentNode;
          }
        }
        r = r.return;
      }
    ig(function() {
      var k = u, B = ju(n), $ = [];
      e: {
        var N = Dg.get(e);
        if (N !== void 0) {
          var L = io, se = e;
          switch (e) {
            case "keypress":
              if (eo(n) === 0) break e;
            case "keydown":
            case "keyup":
              L = MS;
              break;
            case "focusin":
              se = "focus", L = Du;
              break;
            case "focusout":
              se = "blur", L = Du;
              break;
            case "beforeblur":
            case "afterblur":
              L = Du;
              break;
            case "click":
              if (n.button === 2) break e;
            case "auxclick":
            case "dblclick":
            case "mousedown":
            case "mousemove":
            case "mouseup":
            case "mouseout":
            case "mouseover":
            case "contextmenu":
              L = rg;
              break;
            case "drag":
            case "dragend":
            case "dragenter":
            case "dragexit":
            case "dragleave":
            case "dragover":
            case "dragstart":
            case "drop":
              L = _S;
              break;
            case "touchcancel":
            case "touchend":
            case "touchmove":
            case "touchstart":
              L = LS;
              break;
            case Rg:
            case Ag:
            case Eg:
              L = wS;
              break;
            case Tg:
              L = BS;
              break;
            case "scroll":
            case "scrollend":
              L = bS;
              break;
            case "wheel":
              L = FS;
              break;
            case "copy":
            case "cut":
            case "paste":
              L = AS;
              break;
            case "gotpointercapture":
            case "lostpointercapture":
            case "pointercancel":
            case "pointerdown":
            case "pointermove":
            case "pointerout":
            case "pointerover":
            case "pointerup":
              L = lg;
              break;
            case "submit":
              L = US;
              break;
            case "toggle":
            case "beforetoggle":
              L = GS;
          }
          var fe = (t & 4) !== 0, Ne = !fe && (e === "scroll" || e === "scrollend"), M = fe ? N !== null ? N + "Capture" : null : N;
          fe = [];
          for (var E = k, U; E !== null; ) {
            var K = E;
            if (U = K.stateNode, K = K.tag, K !== 5 && K !== 26 && K !== 27 || U === null || M === null || (K = ks(E, M), K != null && fe.push(
              ml(E, K, U)
            )), Ne) break;
            E = E.return;
          }
          0 < fe.length && (N = new L(
            N,
            se,
            null,
            n,
            B
          ), $.push({ event: N, listeners: fe }));
        }
      }
      if ((t & 7) === 0) {
        e: {
          if (L = e === "mouseover" || e === "pointerover", N = e === "mouseout" || e === "pointerout", L && n !== Cu && (se = n.relatedTarget || n.fromElement) && (za(se) || se[vr]))
            break e;
          (N || L) && (se = B.window === B ? B : (L = B.ownerDocument) ? L.defaultView || L.parentWindow : window, N ? (L = n.relatedTarget || n.toElement, N = k, L = L ? za(L) : null, L !== null && (Ne = f(L), fe = L.tag, L !== Ne || fe !== 5 && fe !== 27 && fe !== 6) && (L = null)) : (N = null, L = k), N !== L && (fe = rg, K = "onMouseLeave", M = "onMouseEnter", E = "mouse", (e === "pointerout" || e === "pointerover") && (fe = lg, K = "onPointerLeave", M = "onPointerEnter", E = "pointer"), Ne = N == null ? se : Ms(N), U = L == null ? se : Ms(L), se = new fe(
            K,
            E + "leave",
            N,
            n,
            B
          ), se.target = Ne, se.relatedTarget = U, K = null, za(B) === k && (fe = new fe(
            M,
            E + "enter",
            L,
            n,
            B
          ), fe.target = U, fe.relatedTarget = Ne, K = fe), Ne = K, fe = N && L ? q(
            N,
            L,
            Q_
          ) : null, N !== null && nv(
            $,
            se,
            N,
            fe,
            !1
          ), L !== null && Ne !== null && nv(
            $,
            Ne,
            L,
            fe,
            !0
          )));
        }
        e: {
          if (N = k ? Ms(k) : window, L = N.nodeName && N.nodeName.toLowerCase(), L === "select" || L === "input" && N.type === "file")
            var ue = gg;
          else if (pg(N))
            if (hg)
              ue = t_;
            else {
              ue = WS;
              var Pe = JS;
            }
          else
            L = N.nodeName, !L || L.toLowerCase() !== "input" || N.type !== "checkbox" && N.type !== "radio" ? k && _u(k.elementType) && (ue = gg) : ue = e_;
          if (ue && (ue = ue(e, k))) {
            mg(
              $,
              ue,
              n,
              B
            );
            break e;
          }
          Pe && Pe(e, N, k);
        }
        switch (Pe = k ? Ms(k) : window, e) {
          case "focusin":
            (pg(Pe) || Pe.contentEditable === "true") && (Ar = Pe, Uu = k, Fs = null);
            break;
          case "focusout":
            Fs = Uu = Ar = null;
            break;
          case "mousedown":
            Iu = !0;
            break;
          case "contextmenu":
          case "mouseup":
          case "dragend":
            Iu = !1, jg($, n, B);
            break;
          case "selectionchange":
            if (n_) break;
          case "keydown":
          case "keyup":
            jg($, n, B);
        }
        var he;
        if (Nu)
          e: {
            switch (e) {
              case "compositionstart":
                var be = "onCompositionStart";
                break e;
              case "compositionend":
                be = "onCompositionEnd";
                break e;
              case "compositionupdate":
                be = "onCompositionUpdate";
                break e;
            }
            be = void 0;
          }
        else
          Rr ? dg(e, n) && (be = "onCompositionEnd") : e === "keydown" && n.keyCode === 229 && (be = "onCompositionStart");
        be && (og && n.locale !== "ko" && (Rr || be !== "onCompositionStart" ? be === "onCompositionEnd" && Rr && (he = ng()) : (Bn = B, Au = "value" in Bn ? Bn.value : Bn.textContent, Rr = !0)), Pe = rc(k, be), 0 < Pe.length && (be = new sg(
          be,
          e,
          null,
          n,
          B
        ), $.push({ event: be, listeners: Pe }), he ? be.data = he : (he = fg(n), he !== null && (be.data = he)))), (he = $S ? YS(e, n) : XS(e, n)) && (be = rc(k, "onBeforeInput"), 0 < be.length && (Pe = new sg(
          "onBeforeInput",
          "beforeinput",
          null,
          n,
          B
        ), $.push({
          event: Pe,
          listeners: be
        }), Pe.data = he)), $_(
          $,
          e,
          k,
          n,
          B
        );
      }
      tv($, t);
    });
  }
  function ml(e, t, n) {
    return {
      instance: e,
      listener: t,
      currentTarget: n
    };
  }
  function rc(e, t) {
    for (var n = t + "Capture", r = []; e !== null; ) {
      var c = e, u = c.stateNode;
      if (c = c.tag, c !== 5 && c !== 26 && c !== 27 || u === null || (c = ks(e, n), c != null && r.unshift(
        ml(e, c, u)
      ), c = ks(e, t), c != null && r.push(
        ml(e, c, u)
      )), e.tag === 3) return r;
      e = e.return;
    }
    return [];
  }
  function Q_(e) {
    if (e === null) return null;
    do
      e = e.return;
    while (e && e.tag !== 5 && e.tag !== 27);
    return e || null;
  }
  function nv(e, t, n, r, c) {
    for (var u = t._reactName, p = []; n !== null && n !== r; ) {
      var v = n, j = v.alternate, k = v.stateNode;
      if (v = v.tag, j !== null && j === r) break;
      v !== 5 && v !== 26 && v !== 27 || k === null || (j = k, c ? (k = ks(n, u), k != null && p.unshift(
        ml(n, k, j)
      )) : c || (k = ks(n, u), k != null && p.push(
        ml(n, k, j)
      ))), n = n.return;
    }
    p.length !== 0 && e.push({ event: t, listeners: p });
  }
  var J_ = /\r\n?/g, W_ = /\u0000|\uFFFD/g;
  function av(e) {
    return (typeof e == "string" ? e : "" + e).replace(J_, `
`).replace(W_, "");
  }
  function rv(e, t) {
    return t = av(t), av(e) === t;
  }
  function Xe(e, t, n, r, c, u) {
    switch (n) {
      case "children":
        if (typeof r == "string")
          t === "body" || t === "textarea" && r === "" || Cr(e, r);
        else if (typeof r == "number" || typeof r == "bigint")
          t !== "body" && Cr(e, "" + r);
        else return;
        break;
      case "className":
        Ql(e, "class", r);
        break;
      case "tabIndex":
        Ql(e, "tabindex", r);
        break;
      case "dir":
      case "role":
      case "viewBox":
      case "width":
      case "height":
        Ql(e, n, r);
        break;
      case "style":
        eg(e, r, u);
        return;
      case "data":
        if (t !== "object") {
          Ql(e, "data", r);
          break;
        }
      case "src":
      case "href":
        if (r === "" && (t !== "a" || n !== "href")) {
          e.removeAttribute(n);
          break;
        }
        if (r == null || typeof r == "function" || typeof r == "symbol" || typeof r == "boolean") {
          e.removeAttribute(n);
          break;
        }
        r = Jl(r), e.setAttribute(n, r);
        break;
      case "action":
      case "formAction":
        if (typeof r == "function") {
          e.setAttribute(
            n,
            "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')"
          );
          break;
        } else
          typeof u == "function" && (n === "formAction" ? (t !== "input" && Xe(e, t, "name", c.name, c, null), Xe(
            e,
            t,
            "formEncType",
            c.formEncType,
            c,
            null
          ), Xe(
            e,
            t,
            "formMethod",
            c.formMethod,
            c,
            null
          ), Xe(
            e,
            t,
            "formTarget",
            c.formTarget,
            c,
            null
          )) : (Xe(e, t, "encType", c.encType, c, null), Xe(e, t, "method", c.method, c, null), Xe(e, t, "target", c.target, c, null)));
        if (r == null || typeof r == "symbol" || typeof r == "boolean") {
          e.removeAttribute(n);
          break;
        }
        r = Jl(r), e.setAttribute(n, r);
        break;
      case "onClick":
        r != null && (e.onclick = Ki);
        return;
      case "onScroll":
        r != null && Ie("scroll", e);
        return;
      case "onScrollEnd":
        r != null && Ie("scrollend", e);
        return;
      case "dangerouslySetInnerHTML":
        if (r != null) {
          if (typeof r != "object" || !("__html" in r))
            throw Error(o(61));
          if (n = r.__html, n != null) {
            if (c.children != null) throw Error(o(60));
            (u != null ? u.__html : void 0) !== n && (e.innerHTML = n);
          }
        }
        break;
      case "multiple":
        e.multiple = r && typeof r != "function" && typeof r != "symbol";
        break;
      case "muted":
        e.muted = r && typeof r != "function" && typeof r != "symbol";
        break;
      case "suppressContentEditableWarning":
      case "suppressHydrationWarning":
      case "defaultValue":
      case "defaultChecked":
      case "innerHTML":
      case "ref":
        break;
      case "autoFocus":
        break;
      case "xlinkHref":
        if (r == null || typeof r == "function" || typeof r == "boolean" || typeof r == "symbol") {
          e.removeAttribute("xlink:href");
          break;
        }
        n = Jl(r), e.setAttributeNS(
          "http://www.w3.org/1999/xlink",
          "xlink:href",
          n
        );
        break;
      case "contentEditable":
      case "spellCheck":
      case "draggable":
      case "value":
      case "autoReverse":
      case "externalResourcesRequired":
      case "focusable":
      case "preserveAlpha":
        r != null && typeof r != "function" && typeof r != "symbol" ? e.setAttribute(n, r) : e.removeAttribute(n);
        break;
      case "inert":
      case "allowFullScreen":
      case "async":
      case "autoPlay":
      case "controls":
      case "credentialless":
      case "default":
      case "defer":
      case "disabled":
      case "disablePictureInPicture":
      case "disableRemotePlayback":
      case "formNoValidate":
      case "hidden":
      case "loop":
      case "noModule":
      case "noValidate":
      case "open":
      case "playsInline":
      case "readOnly":
      case "required":
      case "reversed":
      case "scoped":
      case "seamless":
      case "itemScope":
        r && typeof r != "function" && typeof r != "symbol" ? e.setAttribute(n, "") : e.removeAttribute(n);
        break;
      case "capture":
      case "download":
        r === !0 ? e.setAttribute(n, "") : r !== !1 && r != null && typeof r != "function" && typeof r != "symbol" ? e.setAttribute(n, r) : e.removeAttribute(n);
        break;
      case "cols":
      case "rows":
      case "size":
      case "span":
        r != null && typeof r != "function" && typeof r != "symbol" && !isNaN(r) && 1 <= r ? e.setAttribute(n, r) : e.removeAttribute(n);
        break;
      case "rowSpan":
      case "start":
        r == null || typeof r == "function" || typeof r == "symbol" || isNaN(r) ? e.removeAttribute(n) : e.setAttribute(n, r);
        break;
      case "popover":
        Ie("beforetoggle", e), Ie("toggle", e), Zl(e, "popover", r);
        break;
      case "xlinkActuate":
        mn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:actuate",
          r
        );
        break;
      case "xlinkArcrole":
        mn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:arcrole",
          r
        );
        break;
      case "xlinkRole":
        mn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:role",
          r
        );
        break;
      case "xlinkShow":
        mn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:show",
          r
        );
        break;
      case "xlinkTitle":
        mn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:title",
          r
        );
        break;
      case "xlinkType":
        mn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:type",
          r
        );
        break;
      case "xmlBase":
        mn(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:base",
          r
        );
        break;
      case "xmlLang":
        mn(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:lang",
          r
        );
        break;
      case "xmlSpace":
        mn(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:space",
          r
        );
        break;
      case "is":
        Zl(e, "is", r);
        break;
      case "innerText":
      case "textContent":
        return;
      default:
        if (!(2 < n.length) || n[0] !== "o" && n[0] !== "O" || n[1] !== "n" && n[1] !== "N")
          n = vS.get(n) || n, Zl(e, n, r);
        else return;
    }
    Fe = !0;
  }
  function Sf(e, t, n, r, c, u) {
    switch (n) {
      case "style":
        eg(e, r, u);
        return;
      case "dangerouslySetInnerHTML":
        if (r != null) {
          if (typeof r != "object" || !("__html" in r))
            throw Error(o(61));
          if (n = r.__html, n != null) {
            if (c.children != null) throw Error(o(60));
            (u != null ? u.__html : void 0) !== n && (e.innerHTML = n);
          }
        }
        break;
      case "children":
        if (typeof r == "string") Cr(e, r);
        else if (typeof r == "number" || typeof r == "bigint")
          Cr(e, "" + r);
        else return;
        break;
      case "onScroll":
        r != null && Ie("scroll", e);
        return;
      case "onScrollEnd":
        r != null && Ie("scrollend", e);
        return;
      case "onClick":
        r != null && (e.onclick = Ki);
        return;
      case "suppressContentEditableWarning":
      case "suppressHydrationWarning":
      case "innerHTML":
      case "ref":
        return;
      case "innerText":
      case "textContent":
        return;
      default:
        if (!qm.hasOwnProperty(n))
          e: {
            if (n[0] === "o" && n[1] === "n" && (c = n.endsWith("Capture"), u = n.slice(2, c ? n.length - 7 : void 0), t = e[Xt] || null, t = t != null ? t[n] : null, typeof t == "function" && e.removeEventListener(u, t, c), typeof r == "function")) {
              typeof t != "function" && t !== null && (n in e ? e[n] = null : e.hasAttribute(n) && e.removeAttribute(n)), e.addEventListener(u, r, c);
              break e;
            }
            Fe = !0, n in e ? e[n] = r : r === !0 ? e.setAttribute(n, "") : Zl(e, n, r);
          }
        return;
    }
    Fe = !0;
  }
  function Ht(e, t, n) {
    switch (t) {
      case "div":
      case "span":
      case "svg":
      case "path":
      case "a":
      case "g":
      case "p":
      case "li":
        break;
      case "img":
        Ie("error", e), Ie("load", e);
        var r = !1, c = !1, u;
        for (u in n)
          if (n.hasOwnProperty(u)) {
            var p = n[u];
            if (p != null)
              switch (u) {
                case "src":
                  r = !0;
                  break;
                case "srcSet":
                  c = !0;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  throw Error(o(137, t));
                default:
                  Xe(e, t, u, p, n, null);
              }
          }
        c && Xe(e, t, "srcSet", n.srcSet, n, null), r && Xe(e, t, "src", n.src, n, null);
        return;
      case "input":
        Ie("invalid", e);
        var v = u = p = c = null, j = null, k = null;
        for (r in n)
          if (n.hasOwnProperty(r)) {
            var B = n[r];
            if (B != null)
              switch (r) {
                case "name":
                  c = B;
                  break;
                case "type":
                  p = B;
                  break;
                case "checked":
                  j = B;
                  break;
                case "defaultChecked":
                  k = B;
                  break;
                case "value":
                  u = B;
                  break;
                case "defaultValue":
                  v = B;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  if (B != null)
                    throw Error(o(137, t));
                  break;
                default:
                  Xe(e, t, r, B, n, null);
              }
          }
        Zm(
          e,
          u,
          v,
          j,
          k,
          p,
          c,
          !1
        );
        return;
      case "select":
        Ie("invalid", e), r = p = u = null;
        for (c in n)
          if (n.hasOwnProperty(c) && (v = n[c], v != null))
            switch (c) {
              case "value":
                u = v;
                break;
              case "defaultValue":
                p = v;
                break;
              case "multiple":
                r = v;
              default:
                Xe(e, t, c, v, n, null);
            }
        t = u, n = p, e.multiple = !!r, t != null ? _r(e, !!r, t, !1) : n != null && _r(e, !!r, n, !0);
        return;
      case "textarea":
        Ie("invalid", e), u = c = r = null;
        for (p in n)
          if (n.hasOwnProperty(p) && (v = n[p], v != null))
            switch (p) {
              case "value":
                r = v;
                break;
              case "defaultValue":
                c = v;
                break;
              case "children":
                u = v;
                break;
              case "dangerouslySetInnerHTML":
                if (v != null) throw Error(o(91));
                break;
              default:
                Xe(e, t, p, v, n, null);
            }
        Jm(e, r, c, u);
        return;
      case "option":
        for (j in n)
          if (n.hasOwnProperty(j) && (r = n[j], r != null))
            switch (j) {
              case "selected":
                e.selected = r && typeof r != "function" && typeof r != "symbol";
                break;
              default:
                Xe(e, t, j, r, n, null);
            }
        return;
      case "dialog":
        Ie("beforetoggle", e), Ie("toggle", e), Ie("cancel", e), Ie("close", e);
        break;
      case "iframe":
      case "object":
        Ie("load", e);
        break;
      case "video":
      case "audio":
        for (r = 0; r < pl.length; r++)
          Ie(pl[r], e);
        break;
      case "image":
        Ie("error", e), Ie("load", e);
        break;
      case "details":
        Ie("toggle", e);
        break;
      case "embed":
      case "source":
      case "link":
        Ie("error", e), Ie("load", e);
      case "area":
      case "base":
      case "br":
      case "col":
      case "hr":
      case "keygen":
      case "meta":
      case "param":
      case "track":
      case "wbr":
      case "menuitem":
        for (k in n)
          if (n.hasOwnProperty(k) && (r = n[k], r != null))
            switch (k) {
              case "children":
              case "dangerouslySetInnerHTML":
                throw Error(o(137, t));
              default:
                Xe(e, t, k, r, n, null);
            }
        return;
      default:
        if (_u(t)) {
          for (B in n)
            n.hasOwnProperty(B) && (r = n[B], r !== void 0 && Sf(
              e,
              t,
              B,
              r,
              n,
              void 0
            ));
          return;
        }
    }
    for (v in n)
      n.hasOwnProperty(v) && (r = n[v], r != null && Xe(e, t, v, r, n, null));
  }
  var eC = {};
  function tC(e, t, n, r) {
    switch (t) {
      case "div":
      case "span":
      case "svg":
      case "path":
      case "a":
      case "g":
      case "p":
      case "li":
        break;
      case "input":
        var c = null, u = null, p = null, v = null, j = null, k = null, B = null;
        for (L in n) {
          var $ = n[L];
          if (n.hasOwnProperty(L) && $ != null)
            switch (L) {
              case "checked":
                break;
              case "value":
                break;
              case "defaultValue":
                j = $;
              default:
                r.hasOwnProperty(L) || Xe(e, t, L, null, r, $);
            }
        }
        for (var N in r) {
          var L = r[N];
          if ($ = n[N], r.hasOwnProperty(N) && (L != null || $ != null))
            switch (N) {
              case "type":
                L !== $ && (Fe = !0), u = L;
                break;
              case "name":
                L !== $ && (Fe = !0), c = L;
                break;
              case "checked":
                L !== $ && (Fe = !0), k = L;
                break;
              case "defaultChecked":
                L !== $ && (Fe = !0), B = L;
                break;
              case "value":
                L !== $ && (Fe = !0), p = L;
                break;
              case "defaultValue":
                L !== $ && (Fe = !0), v = L;
                break;
              case "children":
              case "dangerouslySetInnerHTML":
                if (L != null)
                  throw Error(o(137, t));
                break;
              default:
                L !== $ && Xe(
                  e,
                  t,
                  N,
                  L,
                  r,
                  $
                );
            }
        }
        bu(
          e,
          p,
          v,
          j,
          k,
          B,
          u,
          c
        );
        return;
      case "select":
        L = p = v = N = null;
        for (u in n)
          if (j = n[u], n.hasOwnProperty(u) && j != null)
            switch (u) {
              case "value":
                break;
              case "multiple":
                L = j;
              default:
                r.hasOwnProperty(u) || Xe(
                  e,
                  t,
                  u,
                  null,
                  r,
                  j
                );
            }
        for (c in r)
          if (u = r[c], j = n[c], r.hasOwnProperty(c) && (u != null || j != null))
            switch (c) {
              case "value":
                u !== j && (Fe = !0), N = u;
                break;
              case "defaultValue":
                u !== j && (Fe = !0), v = u;
                break;
              case "multiple":
                u !== j && (Fe = !0), p = u;
              default:
                u !== j && Xe(
                  e,
                  t,
                  c,
                  u,
                  r,
                  j
                );
            }
        t = v, n = p, r = L, N != null ? _r(e, !!n, N, !1) : !!r != !!n && (t != null ? _r(e, !!n, t, !0) : _r(e, !!n, n ? [] : "", !1));
        return;
      case "textarea":
        L = N = null;
        for (v in n)
          if (c = n[v], n.hasOwnProperty(v) && c != null && !r.hasOwnProperty(v))
            switch (v) {
              case "value":
                break;
              case "children":
                break;
              default:
                Xe(e, t, v, null, r, c);
            }
        for (p in r)
          if (c = r[p], u = n[p], r.hasOwnProperty(p) && (c != null || u != null))
            switch (p) {
              case "value":
                c !== u && (Fe = !0), N = c;
                break;
              case "defaultValue":
                c !== u && (Fe = !0), L = c;
                break;
              case "children":
                break;
              case "dangerouslySetInnerHTML":
                if (c != null) throw Error(o(91));
                break;
              default:
                c !== u && Xe(e, t, p, c, r, u);
            }
        Qm(e, N, L);
        return;
      case "option":
        for (var se in n)
          if (N = n[se], n.hasOwnProperty(se) && N != null && !r.hasOwnProperty(se))
            switch (se) {
              case "selected":
                e.selected = !1;
                break;
              default:
                Xe(
                  e,
                  t,
                  se,
                  null,
                  r,
                  N
                );
            }
        for (j in r)
          if (N = r[j], L = n[j], r.hasOwnProperty(j) && N !== L && (N != null || L != null))
            switch (j) {
              case "selected":
                N !== L && (Fe = !0), e.selected = N && typeof N != "function" && typeof N != "symbol";
                break;
              default:
                Xe(
                  e,
                  t,
                  j,
                  N,
                  r,
                  L
                );
            }
        return;
      case "img":
      case "link":
      case "area":
      case "base":
      case "br":
      case "col":
      case "embed":
      case "hr":
      case "keygen":
      case "meta":
      case "param":
      case "source":
      case "track":
      case "wbr":
      case "menuitem":
        for (var fe in n)
          N = n[fe], n.hasOwnProperty(fe) && N != null && !r.hasOwnProperty(fe) && Xe(e, t, fe, null, r, N);
        for (k in r)
          if (N = r[k], L = n[k], r.hasOwnProperty(k) && N !== L && (N != null || L != null))
            switch (k) {
              case "children":
              case "dangerouslySetInnerHTML":
                if (N != null)
                  throw Error(o(137, t));
                break;
              default:
                Xe(
                  e,
                  t,
                  k,
                  N,
                  r,
                  L
                );
            }
        return;
      default:
        if (_u(t)) {
          for (var Ne in n)
            N = n[Ne], n.hasOwnProperty(Ne) && N !== void 0 && !r.hasOwnProperty(Ne) && Sf(
              e,
              t,
              Ne,
              void 0,
              r,
              N
            );
          for (B in r)
            N = r[B], L = n[B], !r.hasOwnProperty(B) || N === L || N === void 0 && L === void 0 || Sf(
              e,
              t,
              B,
              N,
              r,
              L
            );
          return;
        }
    }
    for (var M in n)
      N = n[M], n.hasOwnProperty(M) && N != null && !r.hasOwnProperty(M) && Xe(e, t, M, null, r, N);
    for ($ in r)
      N = r[$], L = n[$], !r.hasOwnProperty($) || N === L || N == null && L == null || Xe(e, t, $, N, r, L);
  }
  function sv(e) {
    switch (e) {
      case "css":
      case "script":
      case "font":
      case "img":
      case "image":
      case "input":
      case "link":
        return !0;
      default:
        return !1;
    }
  }
  function iC() {
    if (typeof performance.getEntriesByType == "function") {
      for (var e = 0, t = 0, n = performance.getEntriesByType("resource"), r = 0; r < n.length; r++) {
        var c = n[r], u = c.transferSize, p = c.initiatorType, v = c.duration;
        if (u && v && sv(p)) {
          for (p = 0, v = c.responseEnd, r += 1; r < n.length; r++) {
            var j = n[r], k = j.startTime;
            if (k > v) break;
            var B = j.transferSize, $ = j.initiatorType;
            B && sv($) && (j = j.responseEnd, p += B * (j < v ? 1 : (v - k) / (j - k)));
          }
          if (--r, t += 8 * (u + p) / (c.duration / 1e3), e++, 10 < e) break;
        }
      }
      if (0 < e) return t / e / 1e6;
    }
    return navigator.connection && (e = navigator.connection.downlink, typeof e == "number") ? e : 5;
  }
  var _f = null, Cf = null;
  function gl(e) {
    return e.nodeType === 9 ? e : e.ownerDocument;
  }
  function lv(e) {
    switch (e) {
      case "http://www.w3.org/2000/svg":
        return 1;
      case "http://www.w3.org/1998/Math/MathML":
        return 2;
      default:
        return 0;
    }
  }
  function ov(e, t) {
    if (e === 0)
      switch (t) {
        case "svg":
          return 1;
        case "math":
          return 2;
        default:
          return 0;
      }
    return e === 1 && t === "foreignObject" ? 0 : e;
  }
  function cv(e, t, n, r) {
    return n = gl(
      n
    ).createElement(e), n[zt] = r, n[Xt] = t, Ht(n, e, t), jt(n), n;
  }
  function jf(e, t) {
    return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.children == "bigint" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
  }
  var wf = null;
  function nC() {
    var e = window.event;
    return e && e.type === "popstate" ? e === wf ? !1 : (wf = e, !0) : (wf = null, !1);
  }
  var Rf = typeof setTimeout == "function" ? setTimeout : void 0, aC = typeof clearTimeout == "function" ? clearTimeout : void 0, uv = typeof Promise == "function" ? Promise : void 0, dv = typeof requestAnimationFrame == "function" ? requestAnimationFrame : Rf, rC = typeof queueMicrotask == "function" ? queueMicrotask : typeof uv < "u" ? function(e) {
    return uv.resolve(null).then(e).catch(sC);
  } : Rf;
  function sC(e) {
    setTimeout(function() {
      throw e;
    });
  }
  function la(e) {
    return e === "head";
  }
  function fv(e, t) {
    var n = t, r = 0;
    do {
      var c = n.nextSibling;
      if (e.removeChild(n), c && c.nodeType === 8)
        if (n = c.data, n === "/$" || n === "/&") {
          if (r === 0) {
            e.removeChild(c), ss(t);
            return;
          }
          r--;
        } else if (n === "$" || n === "$?" || n === "$~" || n === "$!" || n === "&")
          r++;
        else if (n === "html")
          Mf(
            e.ownerDocument.documentElement
          );
        else if (n === "head") {
          n = e.ownerDocument.head, Mf(n);
          for (var u = n.firstChild; u; ) {
            var p = u.nextSibling, v = u.nodeName;
            u[Os] || v === "SCRIPT" || v === "STYLE" || v === "LINK" && u.rel.toLowerCase() === "stylesheet" || n.removeChild(u), u = p;
          }
        } else
          n === "body" && Mf(e.ownerDocument.body);
      n = c;
    } while (n);
    ss(t);
  }
  function pv(e, t) {
    var n = e;
    e = 0;
    do {
      var r = n.nextSibling;
      if (n.nodeType === 1 ? t ? (n._stashedDisplay = n.style.display, n.style.display = "none") : (n.style.display = n._stashedDisplay || "", n.getAttribute("style") === "" && n.removeAttribute("style")) : n.nodeType === 3 && (t ? (n._stashedText = n.nodeValue, n.nodeValue = "") : n.nodeValue = n._stashedText || ""), r && r.nodeType === 8)
        if (n = r.data, n === "/$") {
          if (e === 0) break;
          e--;
        } else
          n !== "$" && n !== "$?" && n !== "$~" && n !== "$!" || e++;
      n = r;
    } while (n);
  }
  function mv(e, t, n) {
    if (t = CSS.escape(t) !== t ? "r-" + btoa(t).replace(/=/g, "") : t, e.style.viewTransitionName = t, n != null && (e.style.viewTransitionClass = n), n = getComputedStyle(e), n.display === "inline") {
      if (t = e.getClientRects(), t.length === 1) var r = 1;
      else
        for (var c = r = 0; c < t.length; c++) {
          var u = t[c];
          0 < u.width && 0 < u.height && r++;
        }
      r === 1 && (e = e.style, e.display = t.length === 1 ? "inline-block" : "block", e.marginTop = "-" + n.paddingTop, e.marginBottom = "-" + n.paddingBottom);
    }
  }
  function gv(e, t) {
    e = e.style, t = t.style;
    var n = t != null ? t.hasOwnProperty("viewTransitionName") ? t.viewTransitionName : t.hasOwnProperty("view-transition-name") ? t["view-transition-name"] : null : null;
    e.viewTransitionName = n == null || typeof n == "boolean" ? "" : ("" + n).trim(), n = t != null ? t.hasOwnProperty("viewTransitionClass") ? t.viewTransitionClass : t.hasOwnProperty("view-transition-class") ? t["view-transition-class"] : null : null, e.viewTransitionClass = n == null || typeof n == "boolean" ? "" : ("" + n).trim(), e.display === "inline-block" && (t == null ? e.display = e.margin = "" : (n = t.display, e.display = n == null || typeof n == "boolean" ? "" : n, n = t.margin, n != null ? e.margin = n : (n = t.hasOwnProperty("marginTop") ? t.marginTop : t["margin-top"], e.marginTop = n == null || typeof n == "boolean" ? "" : n, t = t.hasOwnProperty("marginBottom") ? t.marginBottom : t["margin-bottom"], e.marginBottom = t == null || typeof t == "boolean" ? "" : t)));
  }
  function lC(e, t, n) {
    return n = n.ownerDocument.defaultView, {
      rect: e,
      abs: t.position === "absolute" || t.position === "fixed",
      clip: t.clipPath !== "none" || t.overflow !== "visible" || t.filter !== "none" || t.mask !== "none" || t.mask !== "none" || t.borderRadius !== "0px",
      view: 0 <= e.bottom && 0 <= e.right && e.top <= n.innerHeight && e.left <= n.innerWidth
    };
  }
  function Af(e) {
    var t = e.getBoundingClientRect(), n = getComputedStyle(e);
    return lC(t, n, e);
  }
  function oC(e) {
    return e.documentElement.clientHeight;
  }
  function cC(e) {
    this.addEventListener("load", e), this.addEventListener("error", e);
  }
  function uC(e, t, n, r, c, u, p, v, j) {
    var k = t.nodeType === 9 ? t : t.ownerDocument;
    try {
      var B = k.startViewTransition({
        update: function() {
          var N = k.defaultView, L = N.navigation && N.navigation.transition, se = k.fonts.status;
          r();
          var fe = [];
          if (se === "loaded" && (oC(k), k.fonts.status === "loading" && fe.push(k.fonts.ready)), se = fe.length, e !== null)
            for (var Ne = e.suspenseyImages, M = 0, E = 0; E < Ne.length; E++) {
              var U = Ne[E];
              if (!U.complete) {
                var K = U.getBoundingClientRect();
                if (0 < K.bottom && 0 < K.right && K.top < N.innerHeight && K.left < N.innerWidth) {
                  if (M += Hv(U), M > oc) {
                    fe.length = se;
                    break;
                  }
                  U = new Promise(
                    cC.bind(U)
                  ), fe.push(U);
                }
              }
            }
          if (0 < fe.length)
            return N = Promise.race([
              Promise.all(fe),
              new Promise(function(ue) {
                return setTimeout(ue, 500);
              })
            ]).then(c, c), (L ? Promise.allSettled([L.finished, N]) : N).then(u, u);
          if (c(), L)
            return L.finished.then(
              u,
              u
            );
          u();
        },
        types: n
      });
      k.__reactViewTransition = B;
      var $ = [];
      return B.ready.then(
        function() {
          for (var N = k.documentElement.getAnimations({
            subtree: !0
          }), L = 0; L < N.length; L++) {
            var se = N[L], fe = se.effect, Ne = fe.pseudoElement;
            if (Ne != null && Ne.startsWith("::view-transition")) {
              $.push(se), se = fe.getKeyframes();
              for (var M = Ne = void 0, E = !0, U = 0; U < se.length; U++) {
                var K = se[U], ue = K.width;
                if (Ne === void 0) Ne = ue;
                else if (Ne !== ue) {
                  E = !1;
                  break;
                }
                if (ue = K.height, M === void 0) M = ue;
                else if (M !== ue) {
                  E = !1;
                  break;
                }
                delete K.width, delete K.height, K.transform === "none" && delete K.transform;
              }
              E && Ne !== void 0 && M !== void 0 && (fe.setKeyframes(se), E = getComputedStyle(
                fe.target,
                fe.pseudoElement
              ), E.width !== Ne || E.height !== M) && (E = se[0], E.width = Ne, E.height = M, E = se[se.length - 1], E.width = Ne, E.height = M, fe.setKeyframes(se));
            }
          }
          p();
        },
        function(N) {
          k.__reactViewTransition === B && (k.__reactViewTransition = null);
          try {
            if (typeof N == "object" && N !== null)
              switch (N.name) {
                case "InvalidStateError":
                  (N.message === "View transition was skipped because document visibility state is hidden." || N.message === "Skipping view transition because document visibility state has become hidden." || N.message === "Skipping view transition because viewport size changed." || N.message === "Transition was aborted because of invalid state") && (N = null);
              }
            N !== null && j(N);
          } finally {
            r(), c(), p();
          }
        }
      ), B.finished.finally(function() {
        for (var N = 0; N < $.length; N++)
          $[N].cancel();
        k.__reactViewTransition === B && (k.__reactViewTransition = null), v();
      }), B;
    } catch {
      return r(), c(), p(), null;
    }
  }
  function Ja(e, t) {
    this._scope = document.documentElement, this._selector = "::view-transition-" + e + "(" + t + ")";
  }
  Ja.prototype.animate = function(e, t) {
    return t = typeof t == "number" ? { duration: t } : P({}, t), t.pseudoElement = this._selector, this._scope.animate(e, t);
  }, Ja.prototype.getAnimations = function() {
    for (var e = this._scope, t = this._selector, n = e.getAnimations({ subtree: !0 }), r = [], c = 0; c < n.length; c++) {
      var u = n[c].effect;
      u !== null && u.target === e && u.pseudoElement === t && r.push(n[c]);
    }
    return r;
  }, Ja.prototype.getComputedStyle = function() {
    return getComputedStyle(this._scope, this._selector);
  };
  function hv(e) {
    return {
      name: e,
      group: new Ja("group", e),
      imagePair: new Ja("image-pair", e),
      old: new Ja("old", e),
      new: new Ja("new", e)
    };
  }
  function mi(e) {
    this._fragmentFiber = e, this._observers = this._eventListeners = null;
  }
  mi.prototype.addEventListener = function(e, t, n) {
    var r = null, c = null;
    if (!(n != null && typeof n != "boolean" && (r = n.signal || null, r !== null && r.aborted))) {
      this._eventListeners === null && (this._eventListeners = []);
      var u = this._eventListeners;
      if (vv(u, e, t, n) === -1) {
        var p = this, v = t;
        n != null && typeof n != "boolean" && n.once === !0 && (v = function(j) {
          p.removeEventListener(
            e,
            t,
            n
          ), typeof t == "function" ? t.call(this, j) : t.handleEvent(j);
        }), r !== null && (c = p.removeEventListener.bind(
          p,
          e,
          t,
          n
        ), r.addEventListener("abort", c, { once: !0 }), c = r.removeEventListener.bind(r, "abort", c)), r = es(n), u.push({
          type: e,
          listener: t,
          optionsOrUseCapture: n,
          attachedListener: v,
          cleanup: c
        }), x(
          this._fragmentFiber.child,
          !1,
          dC,
          e,
          v,
          r
        );
      }
      this._eventListeners = u;
    }
  };
  function dC(e, t, n, r) {
    return H(e).addEventListener(
      t,
      n,
      r
    ), !1;
  }
  mi.prototype.removeEventListener = function(e, t, n) {
    var r = this._eventListeners;
    if (r !== null && (t = vv(
      r,
      e,
      t,
      n
    ), t !== -1)) {
      var c = r[t];
      n = c.attachedListener;
      var u = c.cleanup;
      c = es(c.optionsOrUseCapture), x(
        this._fragmentFiber.child,
        !1,
        fC,
        e,
        n,
        c
      ), r.splice(t, 1), u !== null && u();
    }
  };
  function fC(e, t, n, r) {
    return H(e).removeEventListener(
      t,
      n,
      r
    ), !1;
  }
  function es(e) {
    return e != null && typeof e != "boolean" && (e.once === !0 || e.signal instanceof AbortSignal) ? { capture: e.capture, passive: e.passive } : e;
  }
  function yv(e) {
    return e == null ? "c=0" : typeof e == "boolean" ? "c=" + (e ? "1" : "0") : "c=" + (e.capture ? "1" : "0");
  }
  function vv(e, t, n, r) {
    if (e.length === 0) return -1;
    r = yv(r);
    for (var c = 0; c < e.length; c++) {
      var u = e[c];
      if (u.type === t && u.listener === n && yv(u.optionsOrUseCapture) === r)
        return c;
    }
    return -1;
  }
  mi.prototype.dispatchEvent = function(e) {
    var t = C(
      this._fragmentFiber
    );
    if (t === null) return !0;
    t = H(t);
    var n = this._eventListeners;
    if (n !== null && 0 < n.length || !e.bubbles) {
      var r = t.nodeType === 9 ? t.createComment("") : document.createTextNode("");
      if (n)
        for (var c = 0; c < n.length; c++) {
          var u = n[c];
          r.addEventListener(
            u.type,
            u.attachedListener,
            es(u.optionsOrUseCapture)
          );
        }
      if (t.appendChild(r), e = r.dispatchEvent(e), n)
        for (c = 0; c < n.length; c++)
          u = n[c], r.removeEventListener(
            u.type,
            u.attachedListener,
            es(u.optionsOrUseCapture)
          );
      return t.removeChild(r), e;
    }
    return t.dispatchEvent(e);
  }, mi.prototype.focus = function(e) {
    x(
      this._fragmentFiber.child,
      !0,
      xv,
      e,
      void 0,
      void 0
    );
  };
  function xv(e, t) {
    return e.tag === 6 ? !1 : (e = H(e), jC(e, t));
  }
  mi.prototype.focusLast = function(e) {
    var t = [];
    x(
      this._fragmentFiber.child,
      !0,
      Ef,
      t,
      void 0,
      void 0
    );
    for (var n = t.length - 1; 0 <= n && !xv(t[n], e); n--) ;
  };
  function Ef(e, t) {
    return t.push(e), !1;
  }
  mi.prototype.blur = function() {
    var e = C(
      this._fragmentFiber
    );
    e !== null && (e = H(e), e = gl(e).activeElement, e !== null && x(
      this._fragmentFiber.child,
      !1,
      pC,
      e,
      void 0,
      void 0
    ));
  };
  function pC(e, t) {
    return e.tag === 6 ? !1 : (e = H(e), e === t || e.contains(t) ? (t.blur(), !0) : !1);
  }
  mi.prototype.observeUsing = function(e) {
    this._observers === null && (this._observers = /* @__PURE__ */ new Set()), this._observers.add(e), x(
      this._fragmentFiber.child,
      !1,
      mC,
      e,
      void 0,
      void 0
    );
  };
  function mC(e, t) {
    return e.tag === 6 || (e = H(e), t.observe(e)), !1;
  }
  mi.prototype.unobserveUsing = function(e) {
    var t = this._observers;
    if (t !== null && t.has(e)) {
      t.delete(e), x(
        this._fragmentFiber.child,
        !1,
        gC,
        e,
        void 0,
        void 0
      );
      for (var n = t = 0; n < Li.length; n++) {
        var r = Li[n];
        r.fragmentInstance === this && r.observer === e ? e.unobserve(r.instance) : Li[t++] = r;
      }
      Li.length = t;
    }
  };
  function gC(e, t) {
    return e.tag === 6 || (e = H(e), t.unobserve(e)), !1;
  }
  var Li = [], Tf = !1;
  function hC(e, t, n) {
    Li.push({
      fragmentInstance: e,
      observer: t,
      instance: n
    }), Tf || (Tf = !0, wC(function() {
      Tf = !1;
      var r = Li;
      Li = [];
      for (var c = 0; c < r.length; c++) {
        var u = r[c];
        u.observer.unobserve(u.instance);
      }
    }));
  }
  mi.prototype.getClientRects = function() {
    var e = [];
    return x(
      this._fragmentFiber.child,
      !1,
      yC,
      e,
      void 0,
      void 0
    ), e;
  };
  function yC(e, t) {
    if (e.tag === 6) {
      e = e.stateNode;
      var n = e.ownerDocument.createRange();
      n.selectNodeContents(e), t.push.apply(t, n.getClientRects());
    } else
      e = H(e), t.push.apply(t, e.getClientRects());
    return !1;
  }
  mi.prototype.getRootNode = function(e) {
    var t = C(
      this._fragmentFiber
    );
    return t === null ? this : H(t).getRootNode(e);
  }, mi.prototype.compareDocumentPosition = function(e) {
    var t = C(
      this._fragmentFiber
    );
    if (t === null) return Node.DOCUMENT_POSITION_DISCONNECTED;
    var n = [];
    x(
      this._fragmentFiber.child,
      !1,
      Ef,
      n,
      void 0,
      void 0
    );
    var r = H(t);
    if (n.length === 0) {
      if (n = r, R(this._fragmentFiber)) {
        e: {
          for (t = this._fragmentFiber.return; t !== null; ) {
            if (t.tag === 4) {
              t = t.stateNode.containerInfo;
              break e;
            }
            if (t.tag === 3 || t.tag === 5 || t.tag === 27)
              break;
            t = t.return;
          }
          t = null;
        }
        t != null && (n = t);
      }
      t = this._fragmentFiber;
      var c = r = n.compareDocumentPosition(e);
      return n === e ? c = Node.DOCUMENT_POSITION_CONTAINS : r & Node.DOCUMENT_POSITION_CONTAINED_BY && (n = z(t)[1], n === null ? c = Node.DOCUMENT_POSITION_PRECEDING : (e = H(n).compareDocumentPosition(
        e
      ), c = e === 0 || e & Node.DOCUMENT_POSITION_FOLLOWING ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING)), c |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
    }
    t = H(n[0]), c = H(n[n.length - 1]);
    var u = R(this._fragmentFiber) ? t.parentElement : r;
    if (u == null)
      return Node.DOCUMENT_POSITION_DISCONNECTED;
    r = u.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_CONTAINED_BY, u = u.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_CONTAINED_BY;
    var p = t.compareDocumentPosition(e), v = c.compareDocumentPosition(e), j = p & Node.DOCUMENT_POSITION_CONTAINED_BY || v & Node.DOCUMENT_POSITION_CONTAINED_BY;
    return v = r && u && p & Node.DOCUMENT_POSITION_FOLLOWING && v & Node.DOCUMENT_POSITION_PRECEDING, t = r && t === e || u && c === e || j || v ? Node.DOCUMENT_POSITION_CONTAINED_BY : !r && t === e || !u && c === e ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : p, t & Node.DOCUMENT_POSITION_DISCONNECTED || t & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || vC(
      t,
      this._fragmentFiber,
      n[0],
      n[n.length - 1],
      e
    ) ? t : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
  };
  function vC(e, t, n, r, c) {
    var u = za(c);
    if (e & Node.DOCUMENT_POSITION_CONTAINED_BY) {
      if (n = !!u)
        e: {
          for (; u !== null; ) {
            if (u.tag === 7 && (u === t || u.alternate === t)) {
              n = !0;
              break e;
            }
            u = u.return;
          }
          n = !1;
        }
      return n;
    }
    if (e & Node.DOCUMENT_POSITION_CONTAINS) {
      if (u === null)
        return u = c.ownerDocument, c === u || c === u.documentElement || c === u.body;
      e: {
        for (u = t, t = C(t); u !== null; ) {
          if (!(u.tag !== 5 && u.tag !== 3 && u.tag !== 27 || u !== t && u.alternate !== t)) {
            u = !0;
            break e;
          }
          u = u.return;
        }
        u = !1;
      }
      return u;
    }
    return e & Node.DOCUMENT_POSITION_PRECEDING ? ((t = !!u) && !(t = u === n) && (t = q(
      n,
      u,
      T
    ), t === null ? t = !1 : (x(
      t,
      !0,
      O,
      u,
      n
    ), u = A, A = null, t = u !== null)), t) : e & Node.DOCUMENT_POSITION_FOLLOWING ? ((t = !!u) && !(t = u === r) && (t = q(
      r,
      u,
      T
    ), t === null ? t = !1 : (x(
      t,
      !0,
      X,
      u,
      r
    ), u = A, I = A = null, t = u !== null)), t) : !1;
  }
  function bv(e, t) {
    var n = e.ownerDocument.createRange();
    n.selectNodeContents(e), e = n.getBoundingClientRect(), window.scrollTo(
      window.scrollX + e.left,
      t ? window.scrollY + e.top : window.scrollY + e.bottom - window.innerHeight
    );
  }
  mi.prototype.scrollIntoView = function(e) {
    if (typeof e == "object") throw Error(o(566));
    var t = [];
    x(
      this._fragmentFiber.child,
      !1,
      Ef,
      t,
      void 0,
      void 0
    );
    var n = e !== !1;
    if (t.length === 0) {
      var r = z(
        this._fragmentFiber
      );
      if (r = n ? r[1] || r[0] || C(this._fragmentFiber) : r[0] || r[1], r === null) return;
      if (r.tag === 6) {
        e = H(r), bv(e, n);
        return;
      }
      if (r = H(r), r.nodeType !== 9) {
        if (r.nodeType === 11) {
          n = "host" in r ? r.host : null, n !== null && n.scrollIntoView(e);
          return;
        }
        r.scrollIntoView(e);
      }
    }
    for (r = n ? t.length - 1 : 0; r !== (n ? -1 : t.length); ) {
      var c = t[r];
      c.tag === 6 ? (c = H(c), bv(c, n)) : H(c).scrollIntoView(e), r += n ? -1 : 1;
    }
  };
  function xC(e, t) {
    return e = H(e), Sv(e, t), !1;
  }
  function Sv(e, t) {
    e.reactFragments == null && (e.reactFragments = /* @__PURE__ */ new Set()), e.reactFragments.add(t);
  }
  function _v(e, t) {
    var n = t._eventListeners;
    if (n !== null)
      for (var r = 0; r < n.length; r++) {
        var c = n[r];
        e.addEventListener(
          c.type,
          c.attachedListener,
          es(c.optionsOrUseCapture)
        );
      }
    e.nodeType !== 3 && (n = t._observers, n !== null && n.forEach(function(u) {
      for (var p = 0, v = 0; v < Li.length; v++) {
        var j = Li[v];
        (j.fragmentInstance !== t || j.observer !== u || j.instance !== e) && (Li[p++] = j);
      }
      Li.length = p, u.observe(e);
    }), Sv(e, t));
  }
  function bC(e, t) {
    var n = t._eventListeners;
    if (n !== null)
      for (var r = 0; r < n.length; r++) {
        var c = n[r];
        e.removeEventListener(
          c.type,
          c.attachedListener,
          es(c.optionsOrUseCapture)
        );
      }
    e.nodeType !== 3 && (n = t._observers, n !== null && n.forEach(function(u) {
      typeof u.rootMargin == "string" ? hC(
        t,
        u,
        e
      ) : u.unobserve(e);
    }), e.reactFragments != null && e.reactFragments.delete(t));
  }
  function Df(e) {
    var t = e.firstChild;
    for (t && t.nodeType === 10 && (t = t.nextSibling); t; ) {
      var n = t;
      switch (t = t.nextSibling, n.nodeName) {
        case "HTML":
        case "HEAD":
        case "BODY":
          Df(n), Xl(n);
          continue;
        case "SCRIPT":
        case "STYLE":
          continue;
        case "LINK":
          if (n.rel.toLowerCase() === "stylesheet") continue;
      }
      e.removeChild(n);
    }
  }
  function SC(e, t, n, r) {
    for (; e.nodeType === 1; ) {
      var c = n;
      if (e.nodeName.toLowerCase() !== t.toLowerCase()) {
        if (!r && (e.nodeName !== "INPUT" || e.type !== "hidden"))
          break;
      } else if (r) {
        if (!e[Os])
          switch (t) {
            case "meta":
              if (!e.hasAttribute("itemprop")) break;
              return e;
            case "link":
              if (u = e.getAttribute("rel"), u === "stylesheet" && e.hasAttribute("data-precedence"))
                break;
              if (u !== c.rel || e.getAttribute("href") !== (c.href == null || c.href === "" ? null : c.href) || e.getAttribute("crossorigin") !== (c.crossOrigin == null ? null : c.crossOrigin) || e.getAttribute("title") !== (c.title == null ? null : c.title))
                break;
              return e;
            case "style":
              if (e.hasAttribute("data-precedence")) break;
              return e;
            case "script":
              if (u = e.getAttribute("src"), (u !== (c.src == null ? null : c.src) || e.getAttribute("type") !== (c.type == null ? null : c.type) || e.getAttribute("crossorigin") !== (c.crossOrigin == null ? null : c.crossOrigin)) && u && e.hasAttribute("async") && !e.hasAttribute("itemprop"))
                break;
              return e;
            default:
              return e;
          }
      } else if (t === "input" && e.type === "hidden") {
        var u = c.name == null ? null : "" + c.name;
        if (c.type === "hidden" && e.getAttribute("name") === u)
          return e;
      } else return e;
      if (e = wi(e.nextSibling), e === null) break;
    }
    return null;
  }
  function _C(e, t, n) {
    if (t === "") return null;
    for (; e.nodeType !== 3; )
      if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !n || (e = wi(e.nextSibling), e === null)) return null;
    return e;
  }
  function Cv(e, t) {
    for (; e.nodeType !== 8; )
      if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !t || (e = wi(e.nextSibling), e === null)) return null;
    return e;
  }
  function zf(e) {
    return e.data === "$?" || e.data === "$~";
  }
  function Nf(e) {
    return e.data === "$!" || e.data === "$?" && e.ownerDocument.readyState !== "loading";
  }
  function CC(e, t) {
    var n = e.ownerDocument;
    if (e.data === "$~") e._reactRetry = t;
    else if (e.data !== "$?" || n.readyState !== "loading")
      t();
    else {
      var r = function() {
        t(), n.removeEventListener("DOMContentLoaded", r);
      };
      n.addEventListener("DOMContentLoaded", r), e._reactRetry = r;
    }
  }
  function wi(e) {
    for (; e != null; e = e.nextSibling) {
      var t = e.nodeType;
      if (t === 1 || t === 3) break;
      if (t === 8) {
        if (t = e.data, t === "$" || t === "$!" || t === "$?" || t === "$~" || t === "&" || t === "F!" || t === "F")
          break;
        if (t === "/$" || t === "/&") return null;
      }
    }
    return e;
  }
  var Of = null;
  function jv(e) {
    e = e.nextSibling;
    for (var t = 0; e; ) {
      if (e.nodeType === 8) {
        var n = e.data;
        if (n === "/$" || n === "/&") {
          if (t === 0)
            return wi(e.nextSibling);
          t--;
        } else
          n !== "$" && n !== "$!" && n !== "$?" && n !== "$~" && n !== "&" || t++;
      }
      e = e.nextSibling;
    }
    return null;
  }
  function wv(e) {
    e = e.previousSibling;
    for (var t = 0; e; ) {
      if (e.nodeType === 8) {
        var n = e.data;
        if (n === "$" || n === "$!" || n === "$?" || n === "$~" || n === "&") {
          if (t === 0) return e;
          t--;
        } else n !== "/$" && n !== "/&" || t++;
      }
      e = e.previousSibling;
    }
    return null;
  }
  function jC(e, t) {
    function n() {
      r = !0;
    }
    if (e.ownerDocument.activeElement === e) return !0;
    var r = !1;
    try {
      e.ownerDocument.addEventListener("focus", n, !0), (e.focus || HTMLElement.prototype.focus).call(e, t);
    } finally {
      e.ownerDocument.removeEventListener("focus", n, !0);
    }
    return r;
  }
  function wC(e) {
    dv(function() {
      dv(function(t) {
        return e(t);
      });
    });
  }
  function Rv(e, t, n) {
    switch (t = gl(n), e) {
      case "html":
        if (e = t.documentElement, !e) throw Error(o(452));
        return e;
      case "head":
        if (e = t.head, !e) throw Error(o(453));
        return e;
      case "body":
        if (e = t.body, !e) throw Error(o(454));
        return e;
      default:
        throw Error(o(451));
    }
  }
  function Av(e, t, n) {
    for (var r in n) {
      var c = n[r];
      n.hasOwnProperty(r) && c != null && Xe(e, t, r, null, eC, c);
    }
    n.dangerouslySetInnerHTML != null && (e.textContent = ""), e.onclick === Ki && (e.onclick = null), Xl(e);
  }
  function Mf(e) {
    for (var t = e.attributes; t.length; )
      e.removeAttributeNode(t[0]);
    Xl(e);
  }
  var Ri = /* @__PURE__ */ new Map(), Ev = /* @__PURE__ */ new Set();
  function hl(e) {
    if (typeof e.getRootNode == "function") {
      var t = e.getRootNode();
      if (t.nodeType === 9 || t.nodeType === 11) return t;
    }
    return e.nodeType === 9 ? e : e.ownerDocument;
  }
  var An = ce.d;
  ce.d = {
    f: RC,
    r: AC,
    D: EC,
    C: TC,
    L: DC,
    m: zC,
    X: OC,
    S: NC,
    M: MC
  };
  function RC() {
    var e = An.f(), t = Wo();
    return e || t;
  }
  function AC(e) {
    var t = xr(e);
    t !== null && t.tag === 5 && t.type === "form" ? Dh(t) : An.r(e);
  }
  var ts = typeof document > "u" ? null : document;
  function Tv(e, t, n) {
    var r = ts;
    if (r && typeof t == "string" && t) {
      var c = vi(t);
      c = 'link[rel="' + e + '"][href="' + c + '"]', typeof n == "string" && (c += '[crossorigin="' + n + '"]'), Ev.has(c) || (Ev.add(c), e = { rel: e, crossOrigin: n, href: t }, r.querySelector(c) === null && (t = r.createElement("link"), Ht(t, "link", e), jt(t), r.head.appendChild(t)));
    }
  }
  function EC(e) {
    An.D(e), Tv("dns-prefetch", e, null);
  }
  function TC(e, t) {
    An.C(e, t), Tv("preconnect", e, t);
  }
  function DC(e, t, n) {
    An.L(e, t, n);
    var r = ts;
    if (r && e && t) {
      var c = 'link[rel="preload"][as="' + vi(t) + '"]';
      t === "image" && n && n.imageSrcSet ? (c += '[imagesrcset="' + vi(
        n.imageSrcSet
      ) + '"]', typeof n.imageSizes == "string" && (c += '[imagesizes="' + vi(
        n.imageSizes
      ) + '"]')) : c += '[href="' + vi(e) + '"]';
      var u = c;
      switch (t) {
        case "style":
          u = is(e);
          break;
        case "script":
          u = ns(e);
      }
      if (!(Ri.has(u) || (e = P(
        {
          rel: "preload",
          href: t === "image" && n && n.imageSrcSet ? void 0 : e,
          as: t
        },
        n
      ), Ri.set(u, e), r.querySelector(c) !== null || t === "style" && r.querySelector(yl(u)) || t === "script" && r.querySelector(vl(u))))) {
        var p = r.createElement("link");
        Ht(p, "link", e), t === "style" && (p[Yl] = !0, p.onload = p.onerror = function() {
          Vm(p);
        }), jt(p), r.head.appendChild(p);
      }
    }
  }
  function zC(e, t) {
    An.m(e, t);
    var n = ts;
    if (n && e) {
      var r = t && typeof t.as == "string" ? t.as : "script", c = 'link[rel="modulepreload"][as="' + vi(r) + '"][href="' + vi(e) + '"]', u = c;
      switch (r) {
        case "audioworklet":
        case "paintworklet":
        case "serviceworker":
        case "sharedworker":
        case "worker":
        case "script":
          u = ns(e);
      }
      if (!Ri.has(u) && (e = P({ rel: "modulepreload", href: e }, t), Ri.set(u, e), n.querySelector(c) === null)) {
        switch (r) {
          case "audioworklet":
          case "paintworklet":
          case "serviceworker":
          case "sharedworker":
          case "worker":
          case "script":
            if (n.querySelector(vl(u)))
              return;
        }
        r = n.createElement("link"), Ht(r, "link", e), jt(r), n.head.appendChild(r);
      }
    }
  }
  function NC(e, t, n) {
    An.S(e, t, n);
    var r = ts;
    if (r && e) {
      var c = br(r).hoistableStyles, u = is(e);
      t = t || "default";
      var p = c.get(u);
      if (!p) {
        var v = { loading: 0, preload: null };
        if (p = r.querySelector(
          yl(u)
        ))
          v.loading = 5;
        else {
          e = P(
            { rel: "stylesheet", href: e, "data-precedence": t },
            n
          ), (n = Ri.get(u)) && kf(e, n);
          var j = p = r.createElement("link");
          jt(j), Ht(j, "link", e), j._p = new Promise(function(k, B) {
            j.onload = k, j.onerror = B;
          }), j.addEventListener("load", function() {
            v.loading |= 1;
          }), j.addEventListener("error", function() {
            v.loading |= 2;
          }), v.loading |= 4, sc(p, t, r);
        }
        p = {
          type: "stylesheet",
          instance: p,
          count: 1,
          state: v
        }, c.set(u, p);
      }
    }
  }
  function OC(e, t) {
    An.X(e, t);
    var n = ts;
    if (n && e) {
      var r = br(n).hoistableScripts, c = ns(e), u = r.get(c);
      u || (u = n.querySelector(vl(c)), u || (e = P({ src: e, async: !0 }, t), (t = Ri.get(c)) && Hf(e, t), u = n.createElement("script"), jt(u), Ht(u, "link", e), n.head.appendChild(u)), u = {
        type: "script",
        instance: u,
        count: 1,
        state: null
      }, r.set(c, u));
    }
  }
  function MC(e, t) {
    An.M(e, t);
    var n = ts;
    if (n && e) {
      var r = br(n).hoistableScripts, c = ns(e), u = r.get(c);
      u || (u = n.querySelector(vl(c)), u || (e = P({ src: e, async: !0, type: "module" }, t), (t = Ri.get(c)) && Hf(e, t), u = n.createElement("script"), jt(u), Ht(u, "link", e), n.head.appendChild(u)), u = {
        type: "script",
        instance: u,
        count: 1,
        state: null
      }, r.set(c, u));
    }
  }
  function Dv(e, t, n, r) {
    var c = (c = Vt.current) ? hl(c) : null;
    if (!c) throw Error(o(446));
    switch (e) {
      case "meta":
      case "title":
        return null;
      case "style":
        return typeof n.precedence == "string" && typeof n.href == "string" ? (n = is(n.href), t = br(
          c
        ).hoistableStyles, r = t.get(n), r || (r = {
          type: "style",
          instance: null,
          count: 0,
          state: null
        }, t.set(n, r)), r) : { type: "void", instance: null, count: 0, state: null };
      case "link":
        if (n.rel === "stylesheet" && typeof n.href == "string" && typeof n.precedence == "string") {
          e = is(n.href);
          var u = br(
            c
          ).hoistableStyles, p = u.get(e);
          if (p || (c = c.ownerDocument || c, p = {
            type: "stylesheet",
            instance: null,
            count: 0,
            state: { loading: 0, preload: null }
          }, u.set(e, p), (u = c.querySelector(
            yl(e)
          )) ? u._p || (p.instance = u, p.state.loading = 5) : (u = Ri.get(e), u || (u = {
            rel: "preload",
            as: "style",
            href: n.href,
            crossOrigin: n.crossOrigin,
            integrity: n.integrity,
            media: n.media,
            hrefLang: n.hrefLang,
            referrerPolicy: n.referrerPolicy
          }, Ri.set(e, u)), kC(
            c,
            e,
            u,
            p.state
          ))), t && r === null)
            throw Error(o(528, ""));
          return p;
        }
        if (t && r !== null)
          throw Error(o(529, ""));
        return null;
      case "script":
        return t = n.async, n = n.src, typeof n == "string" && t && typeof t != "function" && typeof t != "symbol" ? (n = ns(n), t = br(
          c
        ).hoistableScripts, r = t.get(n), r || (r = {
          type: "script",
          instance: null,
          count: 0,
          state: null
        }, t.set(n, r)), r) : { type: "void", instance: null, count: 0, state: null };
      default:
        throw Error(o(444, e));
    }
  }
  function is(e) {
    return 'href="' + vi(e) + '"';
  }
  function yl(e) {
    return 'link[rel="stylesheet"][' + e + "]";
  }
  function zv(e) {
    return P({}, e, {
      "data-precedence": e.precedence,
      precedence: null
    });
  }
  function kC(e, t, n, r) {
    if (t = e.querySelector(
      'link[rel="preload"][as="style"][' + t + "]"
    )) {
      if (t[Yl] !== !0) {
        r.loading = 1;
        return;
      }
    } else
      t = e.createElement("link"), t[Yl] = !0, t.onload = t.onerror = Vm.bind(null, t), Ht(t, "link", n), jt(t), e.head.appendChild(t);
    r.preload = t, t.addEventListener("load", function() {
      return r.loading |= 1;
    }), t.addEventListener("error", function() {
      return r.loading |= 2;
    });
  }
  function ns(e) {
    return '[src="' + vi(e) + '"]';
  }
  function vl(e) {
    return "script[async]" + e;
  }
  function Nv(e, t, n) {
    if (t.count++, t.instance === null)
      switch (t.type) {
        case "style":
          var r = e.querySelector(
            'style[data-href~="' + vi(n.href) + '"]'
          );
          if (r)
            return t.instance = r, jt(r), r;
          var c = P({}, n, {
            "data-href": n.href,
            "data-precedence": n.precedence,
            href: null,
            precedence: null
          });
          return r = (e.ownerDocument || e).createElement(
            "style"
          ), jt(r), Ht(r, "style", c), sc(r, n.precedence, e), t.instance = r;
        case "stylesheet":
          c = is(n.href);
          var u = e.querySelector(
            yl(c)
          );
          if (u)
            return t.state.loading |= 4, t.instance = u, jt(u), u;
          r = zv(n), (c = Ri.get(c)) && kf(r, c), u = (e.ownerDocument || e).createElement("link"), jt(u);
          var p = u;
          return p._p = new Promise(function(v, j) {
            p.onload = v, p.onerror = j;
          }), Ht(u, "link", r), t.state.loading |= 4, sc(u, n.precedence, e), t.instance = u;
        case "script":
          return u = ns(n.src), (c = e.querySelector(
            vl(u)
          )) ? (t.instance = c, jt(c), c) : (r = n, (c = Ri.get(u)) && (r = P({}, n), Hf(r, c)), e = e.ownerDocument || e, c = e.createElement("script"), jt(c), Ht(c, "link", r), e.head.appendChild(c), t.instance = c);
        case "void":
          return null;
        default:
          throw Error(o(443, t.type));
      }
    else
      t.type === "stylesheet" && (t.state.loading & 4) === 0 && (r = t.instance, t.state.loading |= 4, sc(r, n.precedence, e));
    return t.instance;
  }
  function sc(e, t, n) {
    for (var r = n.querySelectorAll(
      'link[rel="stylesheet"][data-precedence],style[data-precedence]'
    ), c = r.length ? r[r.length - 1] : null, u = c, p = 0; p < r.length; p++) {
      var v = r[p];
      if (v.dataset.precedence === t) u = v;
      else if (u !== c) break;
    }
    u ? u.parentNode.insertBefore(e, u.nextSibling) : (t = n.nodeType === 9 ? n.head : n, t.insertBefore(e, t.firstChild));
  }
  function kf(e, t) {
    e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.title == null && (e.title = t.title);
  }
  function Hf(e, t) {
    e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.integrity == null && (e.integrity = t.integrity);
  }
  var lc = null;
  function Ov(e, t, n) {
    if (lc === null) {
      var r = /* @__PURE__ */ new Map(), c = lc = /* @__PURE__ */ new Map();
      c.set(n, r);
    } else
      c = lc, r = c.get(n), r || (r = /* @__PURE__ */ new Map(), c.set(n, r));
    if (r.has(e)) return r;
    for (r.set(e, null), n = n.getElementsByTagName(e), c = 0; c < n.length; c++) {
      var u = n[c];
      if (!(u[Os] || u[zt] || e === "link" && u.getAttribute("rel") === "stylesheet") && u.namespaceURI !== "http://www.w3.org/2000/svg") {
        var p = u.getAttribute(t) || "";
        p = e + p;
        var v = r.get(p);
        v ? v.push(u) : r.set(p, [u]);
      }
    }
    return r;
  }
  function Uf(e, t, n) {
    e = e.ownerDocument || e, e.head.insertBefore(
      n,
      t === "title" ? e.querySelector("head > title") : null
    );
  }
  function HC(e, t, n) {
    if (n === 1 || t.itemProp != null) return !1;
    switch (e) {
      case "meta":
      case "title":
        return !0;
      case "style":
        if (typeof t.precedence != "string" || typeof t.href != "string" || t.href === "")
          break;
        return !0;
      case "link":
        if (typeof t.rel != "string" || typeof t.href != "string" || t.href === "" || t.onLoad || t.onError)
          break;
        switch (t.rel) {
          case "stylesheet":
            return e = t.disabled, typeof t.precedence == "string" && e == null;
          default:
            return !0;
        }
      case "script":
        if (t.async && typeof t.async != "function" && typeof t.async != "symbol" && !t.onLoad && !t.onError && t.src && typeof t.src == "string")
          return !0;
    }
    return !1;
  }
  function Mv(e, t) {
    return e === "img" && t.src != null && t.src !== "" && t.onLoad == null && t.loading !== "lazy";
  }
  function kv(e) {
    return !(e.type === "stylesheet" && (e.state.loading & 3) === 0);
  }
  function Hv(e) {
    return (e.width || 100) * (e.height || 100) * (typeof devicePixelRatio == "number" ? devicePixelRatio : 1) * 0.25;
  }
  function Uv(e, t) {
    typeof t.decode == "function" && (e.imgCount++, t.complete || (e.imgBytes += Hv(t), e.suspenseyImages.push(t)), e = LC.bind(e), t.decode().then(e, e));
  }
  function UC(e, t, n, r) {
    if (n.type === "stylesheet" && (typeof r.media != "string" || matchMedia(r.media).matches !== !1) && (n.state.loading & 4) === 0) {
      if (n.instance === null) {
        var c = is(r.href), u = t.querySelector(
          yl(c)
        );
        if (u) {
          t = u._p, t !== null && typeof t == "object" && typeof t.then == "function" && (e.count++, e = xl.bind(e), t.then(e, e)), n.state.loading |= 4, n.instance = u, jt(u);
          return;
        }
        u = t.ownerDocument || t, r = zv(r), (c = Ri.get(c)) && kf(r, c), u = u.createElement("link"), jt(u);
        var p = u;
        p._p = new Promise(function(v, j) {
          p.onload = v, p.onerror = j;
        }), Ht(u, "link", r), n.instance = u;
      }
      e.stylesheets === null && (e.stylesheets = /* @__PURE__ */ new Map()), e.stylesheets.set(n, t), (t = n.state.preload) && (n.state.loading & 3) === 0 && (e.count++, n = xl.bind(e), t.addEventListener("load", n), t.addEventListener("error", n));
    }
  }
  var oc = 0;
  function IC(e, t) {
    return e.stylesheets && e.count === 0 && uc(e, e.stylesheets), 0 < e.count || 0 < e.imgCount ? function(n) {
      var r = setTimeout(function() {
        if (e.stylesheets && uc(e, e.stylesheets), e.unsuspend) {
          var u = e.unsuspend;
          e.unsuspend = null, u();
        }
      }, 6e4 + t);
      0 < e.imgBytes && oc === 0 && (oc = 62500 * iC());
      var c = setTimeout(
        function() {
          if (e.waitingForImages = !1, e.count === 0 && (e.stylesheets && uc(e, e.stylesheets), e.unsuspend)) {
            var u = e.unsuspend;
            e.unsuspend = null, u();
          }
        },
        (e.imgBytes > oc ? 50 : 800) + t
      );
      return e.unsuspend = n, function() {
        e.unsuspend = null, clearTimeout(r), clearTimeout(c);
      };
    } : null;
  }
  function Iv(e) {
    if (e.count === 0 && (e.imgCount === 0 || !e.waitingForImages)) {
      if (e.stylesheets) uc(e, e.stylesheets);
      else if (e.unsuspend) {
        var t = e.unsuspend;
        e.unsuspend = null, t();
      }
    }
  }
  function xl() {
    this.count--, Iv(this);
  }
  function LC() {
    this.imgCount--, Iv(this);
  }
  var cc = null;
  function uc(e, t) {
    e.stylesheets = null, e.unsuspend !== null && (e.count++, cc = /* @__PURE__ */ new Map(), t.forEach(PC, e), cc = null, xl.call(e));
  }
  function PC(e, t) {
    if (!(t.state.loading & 4)) {
      var n = cc.get(e);
      if (n) var r = n.get(null);
      else {
        n = /* @__PURE__ */ new Map(), cc.set(e, n);
        for (var c = e.querySelectorAll(
          "link[data-precedence],style[data-precedence]"
        ), u = 0; u < c.length; u++) {
          var p = c[u];
          (p.nodeName === "LINK" || p.getAttribute("media") !== "not all") && (n.set(p.dataset.precedence, p), r = p);
        }
        r && n.set(null, r);
      }
      c = t.instance, p = c.getAttribute("data-precedence"), u = n.get(p) || r, u === r && n.set(null, c), n.set(p, c), this.count++, r = xl.bind(this), c.addEventListener("load", r), c.addEventListener("error", r), u ? u.parentNode.insertBefore(c, u.nextSibling) : (e = e.nodeType === 9 ? e.head : e, e.insertBefore(c, e.firstChild)), t.state.loading |= 4;
    }
  }
  var as = {
    $$typeof: we,
    Provider: null,
    Consumer: null,
    _currentValue: Ze,
    _currentValue2: Ze,
    _threadCount: 0
  };
  function BC(e, t, n, r, c, u, p, v, j) {
    this.tag = 1, this.containerInfo = e, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = hu(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = hu(0), this.hiddenUpdates = hu(null), this.identifierPrefix = r, this.onUncaughtError = c, this.onCaughtError = u, this.onRecoverableError = p, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = j, this.transitionTypes = null, this.incompleteTransitions = /* @__PURE__ */ new Map();
  }
  function Lv(e, t, n, r, c, u, p, v, j, k, B, $) {
    return e = new BC(
      e,
      t,
      n,
      p,
      j,
      k,
      B,
      $,
      v
    ), t = 1, u === !0 && (t |= 24), u = Zt(3, null, null, t), e.current = u, u.stateNode = e, t = Qu(), t.refCount++, e.pooledCache = t, t.refCount++, u.memoizedState = {
      element: r,
      isDehydrated: n,
      cache: t
    }, td(u), e;
  }
  function Pv(e) {
    return e ? (e = Dr, e) : Dr;
  }
  function Bv(e, t, n, r, c, u) {
    c = Pv(c), r.context === null ? r.context = c : r.pendingContext = c, r = Xn(t), r.payload = { element: n }, u = u === void 0 ? null : u, u !== null && (r.callback = u), n = Zn(e, r, t), n !== null && (ei(n, e, t), Zs(n, e, t));
  }
  function Vv(e, t) {
    if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
      var n = e.retryLane;
      e.retryLane = n !== 0 && n < t ? n : t;
    }
  }
  function If(e, t) {
    Vv(e, t), (e = e.alternate) && Vv(e, t);
  }
  function Fv(e) {
    if (e.tag === 13 || e.tag === 31) {
      var t = ka(e, 67108864);
      t !== null && ei(t, e, 67108864), If(e, 67108864);
    }
  }
  function qv(e) {
    if (e.tag === 13 || e.tag === 31) {
      var t = pi();
      t = yu(t);
      var n = ka(e, t);
      n !== null && ei(n, e, t), If(e, t);
    }
  }
  var rs = !0;
  function VC(e, t, n, r) {
    var c = ee.T;
    ee.T = null;
    var u = ce.p;
    try {
      ce.p = 2, Lf(e, t, n, r);
    } finally {
      ce.p = u, ee.T = c;
    }
  }
  function FC(e, t, n, r) {
    var c = ee.T;
    ee.T = null;
    var u = ce.p;
    try {
      ce.p = 8, Lf(e, t, n, r);
    } finally {
      ce.p = u, ee.T = c;
    }
  }
  function Lf(e, t, n, r) {
    if (rs) {
      var c = Pf(r);
      if (c === null)
        bf(
          e,
          t,
          r,
          dc,
          n
        ), Kv(e, r);
      else if (GC(
        c,
        e,
        t,
        n,
        r
      ))
        r.stopPropagation();
      else if (Kv(e, r), t & 4 && -1 < qC.indexOf(e)) {
        for (; c !== null; ) {
          var u = xr(c);
          if (u !== null)
            switch (u.tag) {
              case 3:
                if (u = u.stateNode, u.current.memoizedState.isDehydrated) {
                  var p = Da(u.pendingLanes);
                  if (p !== 0) {
                    var v = u;
                    for (v.pendingLanes |= 2, v.entangledLanes |= 2; p; ) {
                      var j = 1 << 31 - si(p);
                      v.entanglements[1] |= j, p &= ~j;
                    }
                    nn(u), (qe & 6) === 0 && (Zo = Z() + 500, fl(0));
                  }
                }
                break;
              case 31:
              case 13:
                v = ka(u, 2), v !== null && ei(v, u, 2), Wo(), If(u, 2);
            }
          if (u = Pf(r), u === null && bf(
            e,
            t,
            r,
            dc,
            n
          ), u === c) break;
          c = u;
        }
        c !== null && r.stopPropagation();
      } else
        bf(
          e,
          t,
          r,
          null,
          n
        );
    }
  }
  function Pf(e) {
    return e = ju(e), Bf(e);
  }
  var dc = null;
  function Bf(e) {
    if (dc = null, e = za(e), e !== null) {
      var t = f(e);
      if (t === null) e = null;
      else {
        var n = t.tag;
        if (n === 13) {
          if (e = m(t), e !== null) return e;
          e = null;
        } else if (n === 31) {
          if (e = h(t), e !== null) return e;
          e = null;
        } else if (n === 3) {
          if (t.stateNode.current.memoizedState.isDehydrated)
            return t.tag === 3 ? t.stateNode.containerInfo : null;
          e = null;
        } else t !== e && (e = null);
      }
    }
    return dc = e, null;
  }
  function Gv(e) {
    switch (e) {
      case "beforetoggle":
      case "cancel":
      case "click":
      case "close":
      case "contextmenu":
      case "copy":
      case "cut":
      case "auxclick":
      case "dblclick":
      case "dragend":
      case "dragstart":
      case "drop":
      case "focusin":
      case "focusout":
      case "input":
      case "invalid":
      case "keydown":
      case "keypress":
      case "keyup":
      case "mousedown":
      case "mouseup":
      case "paste":
      case "pause":
      case "play":
      case "pointercancel":
      case "pointerdown":
      case "pointerup":
      case "ratechange":
      case "reset":
      case "seeked":
      case "submit":
      case "toggle":
      case "touchcancel":
      case "touchend":
      case "touchstart":
      case "volumechange":
      case "change":
      case "selectionchange":
      case "textInput":
      case "compositionstart":
      case "compositionend":
      case "compositionupdate":
      case "beforeblur":
      case "afterblur":
      case "beforeinput":
      case "blur":
      case "fullscreenchange":
      case "fullscreenerror":
      case "focus":
      case "hashchange":
      case "popstate":
      case "select":
      case "selectstart":
        return 2;
      case "drag":
      case "dragenter":
      case "dragexit":
      case "dragleave":
      case "dragover":
      case "mousemove":
      case "mouseout":
      case "mouseover":
      case "pointermove":
      case "pointerout":
      case "pointerover":
      case "resize":
      case "scroll":
      case "touchmove":
      case "wheel":
      case "mouseenter":
      case "mouseleave":
      case "pointerenter":
      case "pointerleave":
        return 8;
      case "message":
        switch (Be()) {
          case yi:
            return 2;
          case Ta:
            return 8;
          case hr:
          case Ts:
            return 32;
          case yr:
            return 268435456;
          default:
            return 32;
        }
      default:
        return 32;
    }
  }
  var Vf = !1, oa = null, ca = null, ua = null, bl = /* @__PURE__ */ new Map(), Sl = /* @__PURE__ */ new Map(), da = [], qC = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(
    " "
  );
  function Kv(e, t) {
    switch (e) {
      case "focusin":
      case "focusout":
        oa = null;
        break;
      case "dragenter":
      case "dragleave":
        ca = null;
        break;
      case "mouseover":
      case "mouseout":
        ua = null;
        break;
      case "pointerover":
      case "pointerout":
        bl.delete(t.pointerId);
        break;
      case "gotpointercapture":
      case "lostpointercapture":
        Sl.delete(t.pointerId);
    }
  }
  function _l(e, t, n, r, c, u) {
    return e === null || e.nativeEvent !== u ? (e = {
      blockedOn: t,
      domEventName: n,
      eventSystemFlags: r,
      nativeEvent: u,
      targetContainers: [c]
    }, t !== null && (t = xr(t), t !== null && Fv(t)), e) : (e.eventSystemFlags |= r, t = e.targetContainers, c !== null && t.indexOf(c) === -1 && t.push(c), e);
  }
  function GC(e, t, n, r, c) {
    switch (t) {
      case "focusin":
        return oa = _l(
          oa,
          e,
          t,
          n,
          r,
          c
        ), !0;
      case "dragenter":
        return ca = _l(
          ca,
          e,
          t,
          n,
          r,
          c
        ), !0;
      case "mouseover":
        return ua = _l(
          ua,
          e,
          t,
          n,
          r,
          c
        ), !0;
      case "pointerover":
        var u = c.pointerId;
        return bl.set(
          u,
          _l(
            bl.get(u) || null,
            e,
            t,
            n,
            r,
            c
          )
        ), !0;
      case "gotpointercapture":
        return u = c.pointerId, Sl.set(
          u,
          _l(
            Sl.get(u) || null,
            e,
            t,
            n,
            r,
            c
          )
        ), !0;
    }
    return !1;
  }
  function $v(e) {
    var t = za(e.target);
    if (t !== null) {
      var n = f(t);
      if (n !== null) {
        if (t = n.tag, t === 13) {
          if (t = m(n), t !== null) {
            e.blockedOn = t, Lm(e.priority, function() {
              qv(n);
            });
            return;
          }
        } else if (t === 31) {
          if (t = h(n), t !== null) {
            e.blockedOn = t, Lm(e.priority, function() {
              qv(n);
            });
            return;
          }
        } else if (t === 3 && n.stateNode.current.memoizedState.isDehydrated) {
          e.blockedOn = n.tag === 3 ? n.stateNode.containerInfo : null;
          return;
        }
      }
    }
    e.blockedOn = null;
  }
  function fc(e) {
    if (e.blockedOn !== null) return !1;
    for (var t = e.targetContainers; 0 < t.length; ) {
      var n = Pf(e.nativeEvent);
      if (n === null) {
        n = e.nativeEvent;
        var r = new n.constructor(
          n.type,
          n
        );
        Cu = r, n.target.dispatchEvent(r), Cu = null;
      } else
        return t = xr(n), t !== null && Fv(t), e.blockedOn = n, !1;
      t.shift();
    }
    return !0;
  }
  function Yv(e, t, n) {
    fc(e) && n.delete(t);
  }
  function KC() {
    Vf = !1, oa !== null && fc(oa) && (oa = null), ca !== null && fc(ca) && (ca = null), ua !== null && fc(ua) && (ua = null), bl.forEach(Yv), Sl.forEach(Yv);
  }
  function pc(e, t) {
    e.blockedOn === t && (e.blockedOn = null, Vf || (Vf = !0, i.unstable_scheduleCallback(
      i.unstable_NormalPriority,
      KC
    )));
  }
  var mc = null;
  function Xv(e) {
    mc !== e && (mc = e, i.unstable_scheduleCallback(
      i.unstable_NormalPriority,
      function() {
        mc === e && (mc = null);
        for (var t = 0; t < e.length; t += 3) {
          var n = e[t], r = e[t + 1], c = e[t + 2];
          if (typeof r != "function") {
            if (Bf(r || n) === null)
              continue;
            break;
          }
          var u = xr(n);
          u !== null && (e.splice(t, 3), t -= 3, _d(
            u,
            {
              pending: !0,
              data: c,
              method: n.method,
              action: r
            },
            r,
            c
          ));
        }
      }
    ));
  }
  function ss(e) {
    function t(j) {
      return pc(j, e);
    }
    oa !== null && pc(oa, e), ca !== null && pc(ca, e), ua !== null && pc(ua, e), bl.forEach(t), Sl.forEach(t);
    for (var n = 0; n < da.length; n++) {
      var r = da[n];
      r.blockedOn === e && (r.blockedOn = null);
    }
    for (; 0 < da.length && (n = da[0], n.blockedOn === null); )
      $v(n), n.blockedOn === null && da.shift();
    if (n = (e.ownerDocument || e).$$reactFormReplay, n != null)
      for (r = 0; r < n.length; r += 3) {
        var c = n[r], u = n[r + 1], p = c[Xt] || null;
        if (typeof u == "function")
          p || Xv(n);
        else if (p) {
          var v = null;
          if (u && u.hasAttribute("formAction")) {
            if (c = u, p = u[Xt] || null)
              v = p.formAction;
            else if (Bf(c) !== null) continue;
          } else v = p.action;
          typeof v == "function" ? n[r + 1] = v : (n.splice(r, 3), r -= 3), Xv(n);
        }
      }
  }
  function Zv() {
    function e(u) {
      u.canIntercept && u.info === "react-transition" && u.intercept({
        handler: function() {
          return new Promise(function(p) {
            return c = p;
          });
        },
        focusReset: "manual",
        scroll: "manual"
      });
    }
    function t() {
      c !== null && (c(), c = null), r || setTimeout(n, 20);
    }
    function n() {
      if (!r && !navigation.transition) {
        var u = navigation.currentEntry;
        u && u.url != null && navigation.navigate(u.url, {
          state: u.getState(),
          info: "react-transition",
          history: "replace"
        });
      }
    }
    if (typeof navigation == "object") {
      var r = !1, c = null;
      return navigation.addEventListener("navigate", e), navigation.addEventListener("navigatesuccess", t), navigation.addEventListener("navigateerror", t), setTimeout(n, 100), function() {
        r = !0, navigation.removeEventListener("navigate", e), navigation.removeEventListener("navigatesuccess", t), navigation.removeEventListener("navigateerror", t), c !== null && (c(), c = null);
      };
    }
  }
  function Ff(e) {
    this._internalRoot = e;
  }
  gc.prototype.render = Ff.prototype.render = function(e) {
    var t = this._internalRoot;
    if (t === null) throw Error(o(409));
    var n = t.current, r = pi();
    Bv(n, r, e, t, null, null);
  }, gc.prototype.unmount = Ff.prototype.unmount = function() {
    var e = this._internalRoot;
    if (e !== null) {
      this._internalRoot = null;
      var t = e.containerInfo;
      Bv(e.current, 2, null, e, null, null), Wo(), t[vr] = null;
    }
  };
  function gc(e) {
    this._internalRoot = e;
  }
  gc.prototype.unstable_scheduleHydration = function(e) {
    if (e) {
      var t = Im();
      e = { blockedOn: null, target: e, priority: t };
      for (var n = 0; n < da.length && t !== 0 && t < da[n].priority; n++) ;
      da.splice(n, 0, e), n === 0 && $v(e);
    }
  };
  var Qv = a.version;
  if (Qv !== "19.3.1")
    throw Error(
      o(
        527,
        Qv,
        "19.3.1"
      )
    );
  ce.findDOMNode = function(e) {
    var t = e._reactInternals;
    if (t === void 0)
      throw typeof e.render == "function" ? Error(o(188)) : (e = Object.keys(e).join(","), Error(o(268, e)));
    return e = b(t), e = e !== null ? _(e) : null, e = e === null ? null : e.stateNode, e;
  };
  var $C = {
    bundleType: 0,
    version: "19.3.1",
    rendererPackageName: "react-dom",
    currentDispatcherRef: ee,
    reconcilerVersion: "19.3.1"
  };
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
    var hc = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!hc.isDisabled && hc.supportsFiber)
      try {
        Ds = hc.inject(
          $C
        ), ri = hc;
      } catch {
      }
  }
  return jl.createRoot = function(e, t) {
    if (!d(e)) throw Error(o(299));
    var n = !1, r = "", c = Ph, u = Bh, p = Vh;
    return t != null && (t.unstable_strictMode === !0 && (n = !0), t.identifierPrefix !== void 0 && (r = t.identifierPrefix), t.onUncaughtError !== void 0 && (c = t.onUncaughtError), t.onCaughtError !== void 0 && (u = t.onCaughtError), t.onRecoverableError !== void 0 && (p = t.onRecoverableError)), t = Lv(
      e,
      1,
      !1,
      null,
      null,
      n,
      r,
      null,
      c,
      u,
      p,
      Zv
    ), e[vr] = t.current, xf(e), new Ff(t);
  }, jl.hydrateRoot = function(e, t, n) {
    if (!d(e)) throw Error(o(299));
    var r = !1, c = "", u = Ph, p = Bh, v = Vh, j = null;
    return n != null && (n.unstable_strictMode === !0 && (r = !0), n.identifierPrefix !== void 0 && (c = n.identifierPrefix), n.onUncaughtError !== void 0 && (u = n.onUncaughtError), n.onCaughtError !== void 0 && (p = n.onCaughtError), n.onRecoverableError !== void 0 && (v = n.onRecoverableError), n.formState !== void 0 && (j = n.formState)), t = Lv(
      e,
      1,
      !0,
      t,
      n ?? null,
      r,
      c,
      j,
      u,
      p,
      v,
      Zv
    ), t.context = Pv(null), n = t.current, r = pi(), r = yu(r), c = Xn(r), c.callback = null, Zn(n, c, r), n = r, t.current.lanes = n, Ns(t, n), nn(t), e[vr] = t.current, xf(e), new gc(t);
  }, jl.version = "19.3.1", jl;
}
var lx;
function a1() {
  if (lx) return Gf.exports;
  lx = 1;
  function i() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(i);
      } catch (a) {
        console.error(a);
      }
  }
  return i(), Gf.exports = n1(), Gf.exports;
}
var r1 = a1();
const s1 = "/*! tailwindcss v4.3.5 | MIT License | https://tailwindcss.com */@layer utilities;:where(.pi-page,.pi-dialog,.pi-drawer,.pi-alert-dialog),:where(.pi-page,.pi-dialog,.pi-drawer,.pi-alert-dialog) *{box-sizing:border-box}.pi-account-tabs{border:1px solid var(--pi-divider);background:var(--pi-muted);border-radius:10px;gap:4px;margin:14px 16px 0;padding:4px;display:inline-flex}.pi-account-tabs button{min-height:32px;color:var(--pi-secondary);font:inherit;cursor:pointer;background:0 0;border:0;border-radius:7px;padding:0 14px;font-size:13px}.pi-account-tabs button[aria-selected=true]{background:var(--pi-surface);color:var(--pi-text);box-shadow:inset 0 0 0 1px var(--pi-divider-strong)}.pi-card-list{display:none}.pi-account-card{border:1px solid var(--pi-divider);background:var(--pi-surface);width:100%;color:var(--pi-text);text-align:left;border-radius:10px;justify-content:space-between;align-items:center;gap:16px;padding:14px;display:flex}.pi-account-card span:first-child{gap:3px;min-width:0;display:grid}.pi-account-card small{color:var(--pi-secondary);text-overflow:ellipsis;overflow:hidden}.pi-service-drawer{gap:18px;display:grid}.pi-detail-section{border:1px solid var(--pi-divider);background:var(--pi-surface);border-radius:10px;gap:12px;padding:16px;display:grid}.pi-section-heading{justify-content:space-between;align-items:flex-start;gap:16px;display:flex}.pi-section-heading h3,.pi-detail-section h3{margin:0;font-size:14px}.pi-section-heading p{color:var(--pi-secondary);margin:4px 0 0;font-size:12px;line-height:1.5}.pi-muted{color:var(--pi-secondary);margin:0;font-size:13px}.pi-credential-list{gap:8px;display:grid}.pi-credential-row{border-top:1px solid var(--pi-divider);grid-template-columns:minmax(120px,.8fr) minmax(170px,1.4fr) auto auto;align-items:center;gap:12px;padding:10px 0;display:grid}.pi-credential-row:first-child{border-top:0}.pi-credential-row>div{gap:3px;min-width:0;display:grid}.pi-credential-row small{color:var(--pi-secondary);overflow-wrap:anywhere}.pi-credential-scope span{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.pi-role-chip-list{flex-wrap:wrap;gap:8px;display:flex}.pi-role-chip{border:1px solid var(--pi-divider);border-radius:8px;align-items:center;gap:8px;padding:7px 9px;display:inline-flex}.pi-role-chip>span{gap:1px;display:grid}.pi-role-chip small{color:var(--pi-secondary)}.pi-role-chip button{color:var(--pi-danger);cursor:pointer;background:0 0;border:0;place-items:center;padding:3px;display:grid}.pi-effective-summary{flex-wrap:wrap;gap:8px;display:flex}.pi-effective-summary span,.pi-effective-summary code{background:var(--pi-muted);color:var(--pi-secondary);border-radius:7px;padding:6px 8px;font-size:12px}.pi-structured-list{border:1px solid var(--pi-divider);border-radius:9px;gap:8px;padding:12px;display:grid}.pi-structured-row{grid-template-columns:minmax(0,1fr) auto;gap:8px;display:grid}.pi-grant-row{grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto}.pi-secret-surface{border:1px solid var(--pi-divider-strong);background:var(--pi-muted);border-radius:9px;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:12px;padding:14px;display:grid}.pi-secret-surface code{overflow-wrap:anywhere;-webkit-user-select:all;-moz-user-select:all;user-select:all;min-width:0}@media(max-width:720px){.pi-table{display:none}.pi-card-list{gap:8px;padding:10px;display:grid}.pi-account-tabs{display:flex}.pi-account-tabs button{flex:1}.pi-credential-row{grid-template-columns:1fr auto}.pi-credential-scope,.pi-credential-row>div:last-child{grid-column:1/-1}.pi-grant-row{grid-template-columns:1fr auto}.pi-grant-row .pi-input:nth-child(2){grid-column:1}.pi-secret-surface{grid-template-columns:1fr}}:where(.pi-page,.pi-dialog,.pi-drawer,.pi-alert-dialog){--pi-canvas:#f5f6f8;--pi-surface:#fff;--pi-muted:#f8f9fb;--pi-text:#17191c;--pi-secondary:#60656f;--pi-tertiary:#8a9099;--pi-divider:#e2e5e9;--pi-divider-strong:#cbd0d7;--pi-action:#2457d6;--pi-action-hover:#1e49b5;--pi-selection:#eaf0ff;--pi-focus:#7ea2ff;--pi-success:#137a50;--pi-success-bg:#eaf7f1;--pi-warning:#a15c08;--pi-warning-bg:#fff5e5;--pi-danger:#b6362e;--pi-danger-bg:#fff0ef;color:var(--pi-text);font-family:Inter,-apple-system,BlinkMacSystemFont,SF Pro Text,PingFang SC,Hiragino Sans,Yu Gothic UI,Microsoft YaHei,sans-serif;font-size:14px;line-height:1.55}.pi-page{background:var(--pi-canvas);width:min(100%,1540px);min-height:100%;margin:0 auto;padding:28px}.pi-page-header{justify-content:space-between;align-items:flex-start;gap:24px;margin-bottom:20px;display:flex}.pi-page-header h1{letter-spacing:-.02em;margin:1px 0 2px;font-size:24px;font-weight:650;line-height:32px}.pi-eyebrow{color:var(--pi-action);letter-spacing:.09em;text-transform:uppercase;margin:0;font-size:11px;font-weight:700}.pi-page-description{color:var(--pi-secondary);margin:0}.pi-heading-actions{flex:none;align-items:center;gap:8px;display:flex}.pi-member-name{align-items:center;gap:9px;min-width:210px;display:inline-flex}.pi-member-name i{color:#355b9c;background:#edf2ff;border-radius:50%;justify-content:center;align-items:center;width:30px;height:30px;display:inline-flex}.pi-member-name span{min-width:0;display:grid}.pi-member-name strong,.pi-member-name small{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.pi-member-name small{color:var(--pi-secondary);font-size:12px}.pi-sensitive-note,.pi-page-error{color:var(--pi-danger);margin:0;font-size:12px}.pi-page-error{background:var(--pi-danger-bg);border-bottom:1px solid #f0c7c3;padding:9px 12px}.pi-secret-once{background:#fffaf0;border:1px solid #e6c783;border-radius:8px;gap:11px;padding:14px;display:grid}.pi-secret-once>span{color:var(--pi-warning);align-items:center;gap:7px;font-weight:650;display:inline-flex}.pi-secret-once code{overflow-wrap:anywhere;border:1px solid var(--pi-divider);background:var(--pi-surface);border-radius:6px;padding:11px;font-family:SFMono-Regular,Cascadia Code,ui-monospace,monospace}.pi-secret-once small{color:var(--pi-secondary)}.pi-authority{color:#234d9c;background:#f5f8ff;border:1px solid #dce5f9;border-radius:8px;grid-template-columns:auto 1fr auto;align-items:center;gap:12px;min-height:64px;margin-bottom:16px;padding:11px 14px;display:grid}.pi-authority h2,.pi-authority p{margin:0}.pi-authority h2{font-size:13px;font-weight:650}.pi-authority p{color:#4d638b;font-size:12px}.pi-read-only,.pi-current-page{white-space:nowrap;color:var(--pi-secondary);align-items:center;gap:5px;font-size:12px;display:inline-flex}.pi-read-only{color:#355b9c;background:#fff;border:1px solid #dce5f9;border-radius:999px;padding:4px 8px}.pi-workspace{border:1px solid var(--pi-divider);background:var(--pi-surface);border-radius:10px;overflow:visible}.pi-toolbar{border-bottom:1px solid var(--pi-divider);align-items:center;gap:10px;min-height:58px;padding-block:10px;padding-inline:12px;display:flex}.pi-search{border:1px solid var(--pi-divider-strong);max-width:460px;height:36px;color:var(--pi-tertiary);background:var(--pi-surface);border-radius:7px;flex:340px;align-items:center;gap:8px;padding:0 11px;display:flex}.pi-search:focus-within{border-color:var(--pi-action);box-shadow:0 0 0 3px #7ea2ff47}.pi-search input{width:100%;min-width:0;color:var(--pi-text);font:inherit;background:0 0;border:0;outline:0}.pi-search input::-moz-placeholder{color:var(--pi-tertiary)}.pi-search input::placeholder{color:var(--pi-tertiary)}.pi-filter{color:var(--pi-secondary);align-items:center;gap:7px;font-size:12px;display:flex}.pi-input,.pi-select,.pi-textarea{border:1px solid var(--pi-divider-strong);width:100%;color:var(--pi-text);background:var(--pi-surface);font:inherit;border-radius:7px;outline:0;transition:border-color .14s,box-shadow .14s}.pi-input,.pi-select{height:38px;padding:0 10px}.pi-filter .pi-select{width:142px;height:36px}.pi-textarea{resize:vertical;min-height:72px;padding:9px 10px}.pi-input:focus,.pi-select:focus,.pi-textarea:focus{border-color:var(--pi-action);box-shadow:0 0 0 3px #7ea2ff47}.pi-input[aria-invalid=true],.pi-select[aria-invalid=true],.pi-textarea[aria-invalid=true]{border-color:var(--pi-danger)}.pi-code-input,.pi-code{font-variant-numeric:tabular-nums;font-family:SFMono-Regular,Cascadia Code,ui-monospace,monospace}.pi-code-input{overflow-wrap:anywhere}.pi-button{cursor:pointer;white-space:nowrap;border:1px solid var(--pi-divider-strong);min-height:36px;color:var(--pi-text);background:var(--pi-surface);font:inherit;border-radius:7px;justify-content:center;align-items:center;gap:7px;padding-inline:12px;font-size:13px;font-weight:580;transition:background .14s,border-color .14s,color .14s;display:inline-flex}.pi-button:hover:not(:disabled){background:var(--pi-muted);border-color:#aeb5bf}.pi-button:focus-visible,.pi-icon-button:focus-visible,.pi-mobile-card:focus-visible,.pi-table tr:focus-visible,.pi-columns summary:focus-visible{outline-offset:2px;outline:3px solid #7ea2ffa3}.pi-button:disabled{opacity:.48;cursor:not-allowed}.pi-button--primary{border-color:var(--pi-action);color:#fff;background:var(--pi-action)}.pi-button--primary:hover:not(:disabled){border-color:var(--pi-action-hover);background:var(--pi-action-hover)}.pi-button--danger{border-color:var(--pi-danger);color:#fff;background:var(--pi-danger)}.pi-button--danger:hover:not(:disabled){background:#962a24;border-color:#962a24}.pi-button--ghost{color:var(--pi-secondary);background:0 0;border-color:#0000}.pi-columns{position:relative}.pi-columns summary{border:1px solid var(--pi-divider-strong);cursor:pointer;border-radius:7px;align-items:center;gap:7px;height:36px;padding:0 11px;font-size:13px;list-style:none;display:flex}.pi-columns summary::-webkit-details-marker{display:none}.pi-columns-menu{z-index:20;border:1px solid var(--pi-divider);background:var(--pi-surface);border-radius:8px;min-width:190px;padding:8px;display:grid;position:absolute;top:42px;right:0;box-shadow:0 12px 32px #141c2a24}.pi-columns-menu label{cursor:pointer;border-radius:5px;align-items:center;gap:8px;min-height:34px;padding:0 7px;display:flex}.pi-columns-menu label:hover{background:var(--pi-muted)}.pi-current-page{margin-left:auto}.pi-table-region{min-height:330px;overflow-x:auto}.pi-table{border-collapse:collapse;table-layout:auto;width:100%}.pi-table th{border-bottom:1px solid var(--pi-divider);height:40px;color:var(--pi-secondary);background:var(--pi-muted);text-align:left;white-space:nowrap;padding:0 14px;font-size:12px;font-weight:620}.pi-table td{vertical-align:middle;border-bottom:1px solid #edf0f3;height:52px;padding:7px 14px}.pi-table tbody tr{cursor:pointer;outline:0}.pi-table tbody tr:hover,.pi-table tbody tr:focus-visible{background:#f8faff}.pi-table tbody tr:last-child td{border-bottom:0}.pi-fingerprint{color:var(--pi-secondary);white-space:nowrap}.pi-organization-name{align-items:center;gap:9px;min-width:210px;display:inline-flex}.pi-organization-name>i{background:#fff;border:2px solid #8fa2c6;border-radius:50%;flex:none;width:8px;height:8px}.pi-organization-name strong,.pi-organization-name small{display:block}.pi-organization-name small{color:var(--pi-tertiary);margin-top:1px;font-family:SFMono-Regular,Cascadia Code,ui-monospace,monospace;font-size:11px}.pi-org-path{max-width:340px;color:var(--pi-secondary);text-overflow:ellipsis;white-space:nowrap;display:block;overflow:hidden}.pi-date{color:var(--pi-secondary);white-space:nowrap;font-variant-numeric:tabular-nums}.pi-row-action{width:34px;min-height:32px;padding:0}.pi-badge{white-space:nowrap;border-radius:999px;align-items:center;min-height:24px;padding:1px 8px;font-size:12px;font-weight:620;display:inline-flex}.pi-badge--success{color:var(--pi-success);background:var(--pi-success-bg)}.pi-badge--danger{color:var(--pi-danger);background:var(--pi-danger-bg)}.pi-badge--warning{color:var(--pi-warning);background:var(--pi-warning-bg)}.pi-badge--neutral{color:var(--pi-secondary);background:var(--pi-muted)}.pi-state{min-height:330px;color:var(--pi-secondary);text-align:center;flex-direction:column;justify-content:center;align-items:center;gap:9px;padding:48px 24px;display:flex}.pi-state strong{color:var(--pi-text);font-size:14px}.pi-state p{max-width:520px;margin:0 0 5px}.pi-state--error>svg{color:var(--pi-danger)}.pi-state--empty>svg{color:var(--pi-tertiary)}.pi-spinner{border:2px solid var(--pi-divider-strong);border-top-color:var(--pi-action);border-radius:50%;width:23px;height:23px;animation:.75s linear infinite pi-spin}@keyframes pi-spin{to{transform:rotate(360deg)}}.pi-pagination{border-top:1px solid var(--pi-divider);min-height:58px;color:var(--pi-secondary);justify-content:space-between;align-items:center;padding:10px 12px;font-size:12px;display:flex}.pi-pagination>div{align-items:center;gap:10px;display:flex}.pi-notice{color:var(--pi-success);background:var(--pi-success-bg);border:1px solid #cde9dc;border-radius:7px;grid-template-columns:auto 1fr auto;align-items:center;gap:8px;margin-bottom:12px;padding:9px 12px;display:grid}.pi-notice button{color:inherit;cursor:pointer;background:0 0;border:0;font-size:20px}.pi-overlay{z-index:1000;background:#14181f6b;animation:.15s ease-out pi-fade-in;position:fixed;top:0;right:0;bottom:0;left:0}.pi-dialog,.pi-alert-dialog{z-index:1001;border:1px solid var(--pi-divider);background:var(--pi-surface);border-radius:10px;outline:0;width:min(100vw - 32px,620px);max-height:min(820px,100vh - 40px);padding:22px;animation:.16s ease-out pi-dialog-in;position:fixed;top:50%;left:50%;overflow:auto;transform:translate(-50%,-50%);box-shadow:0 22px 70px #141b263d}.pi-alert-dialog{width:min(100vw - 32px,500px)}.pi-drawer{z-index:1001;border-left:1px solid var(--pi-divider);background:var(--pi-surface);outline:0;flex-direction:column;width:min(460px,100vw - 24px);height:100vh;animation:.18s ease-out pi-drawer-in;display:flex;position:fixed;top:0;right:0;box-shadow:-14px 0 44px #141b2626}.pi-dialog-heading{justify-content:space-between;align-items:flex-start;gap:16px;padding:0 0 16px;display:flex}.pi-drawer>.pi-dialog-heading{border-bottom:1px solid var(--pi-divider);padding:20px}.pi-dialog-title{color:var(--pi-text);margin:0;font-size:17px;font-weight:650;line-height:24px}.pi-dialog-description{color:var(--pi-secondary);margin:4px 0 0;font-size:13px;line-height:20px}.pi-icon-button{width:34px;height:34px;color:var(--pi-secondary);cursor:pointer;background:0 0;border:0;border-radius:6px;flex:none;justify-content:center;align-items:center;display:inline-flex}.pi-icon-button:hover{background:var(--pi-muted)}.pi-form{gap:16px;display:grid}.pi-form-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;display:grid}.pi-form-grid .pi-field:nth-child(4){grid-column:1/-1}.pi-field{gap:6px;display:grid}.pi-label{font-size:13px;font-weight:600}.pi-field-help,.pi-field-error{margin:0;font-size:12px;line-height:18px}.pi-field-help{color:var(--pi-secondary)}.pi-field-error{color:var(--pi-danger)}.pi-dialog-actions,.pi-drawer-actions{justify-content:flex-end;align-items:center;gap:9px;display:flex}.pi-dialog-actions{padding-top:4px}.pi-inline-error{color:var(--pi-danger);background:var(--pi-danger-bg);border:1px solid #f0cfcc;border-radius:7px;align-items:flex-start;gap:8px;padding:10px 11px;font-size:12px;display:flex}.pi-inline-error svg{flex:none;margin-top:1px}.pi-drawer-body{gap:0;padding:20px;display:grid;overflow:auto}.pi-drawer-body>.pi-badge{justify-self:start;margin-bottom:16px}.pi-definition{border-bottom:1px solid #edf0f3;grid-template-columns:138px minmax(0,1fr);gap:12px;padding:10px 0;display:grid}.pi-definition-label{color:var(--pi-secondary);font-size:12px}.pi-definition>span:last-child{overflow-wrap:anywhere;text-align:right}.pi-permissions{padding-top:20px}.pi-permissions h3{margin:0 0 9px;font-size:14px}.pi-permission{border:1px solid var(--pi-divider);background:var(--pi-muted);border-radius:7px;grid-template-columns:74px minmax(0,1fr);gap:4px 10px;margin-bottom:8px;padding:10px;font-size:12px;display:grid}.pi-permission span{color:var(--pi-secondary)}.pi-permission code{overflow-wrap:anywhere}.pi-drawer-actions{border-top:1px solid var(--pi-divider);margin-top:auto;padding:14px 20px}.pi-impact-key{background:var(--pi-danger-bg);overflow-wrap:anywhere;border:1px solid #f0cfcc;border-radius:7px;grid-template-columns:minmax(0,auto) auto minmax(0,1fr);gap:4px;margin:16px 0;padding:11px;display:grid}.pi-impact-key small{color:var(--pi-secondary);grid-column:1/-1}.pi-role-name{align-items:center;gap:9px;min-width:210px;display:inline-flex}.pi-role-name>i{color:#355b9c;background:#edf2ff;border-radius:7px;flex:none;justify-content:center;align-items:center;width:30px;height:30px;display:inline-flex}.pi-role-name>span{min-width:0;display:grid}.pi-role-name strong,.pi-role-name small{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.pi-role-name small{max-width:300px;color:var(--pi-secondary);font-size:12px}.pi-dialog--wide{width:min(100vw - 32px,1040px)}.pi-role-editor-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;display:grid}.pi-role-editor-grid .pi-field:nth-child(3),.pi-role-editor-grid .pi-field:last-child{grid-column:1/-1}.pi-role-facts{border:1px solid var(--pi-divider);background:var(--pi-divider);border-radius:8px;grid-template-columns:repeat(2,minmax(0,1fr));gap:1px;margin:20px;display:grid;overflow:hidden}.pi-role-facts>div,.pi-impact-grid>div{background:var(--pi-surface);gap:4px;min-height:72px;padding:12px;display:grid}.pi-role-facts span,.pi-impact-grid span{color:var(--pi-secondary);font-size:11px}.pi-role-facts code,.pi-role-facts strong{overflow-wrap:anywhere;font-size:13px}.pi-role-policy-summary{color:var(--pi-secondary);gap:8px;padding:0 20px 20px;font-size:12px;display:grid}.pi-role-policy-summary p,.pi-role-readonly{color:#355b9c;background:#f5f8ff;border:1px solid #dce5f9;border-radius:7px;margin:0;padding:10px}.pi-drawer>.pi-dialog-actions{border-top:1px solid var(--pi-divider);margin-top:auto;padding:14px 20px}.pi-busy-toast{z-index:1100;border:1px solid var(--pi-divider);background:var(--pi-surface);border-radius:7px;padding:10px 14px;position:fixed;bottom:20px;right:20px;box-shadow:0 8px 28px #141b2629}.pi-role-impact{background:var(--pi-danger-bg);border:1px solid #f0cfcc;border-radius:7px;gap:5px;margin:14px 0;padding:12px;display:grid}.pi-role-impact span{color:var(--pi-secondary);font-size:12px}.pi-role-policy{gap:16px;display:grid}.pi-role-readonly{align-items:center;gap:8px;display:flex}.pi-role-policy-meta{color:var(--pi-secondary);justify-content:space-between;align-items:center;gap:10px;font-size:12px;display:flex}.pi-role-policy-meta code{overflow-wrap:anywhere;color:var(--pi-text)}.pi-role-search{flex:none;max-width:none}.pi-policy-section{border:1px solid var(--pi-divider);border-radius:8px;overflow:hidden}.pi-policy-section>header,.pi-role-impact-preview>header{border-bottom:1px solid var(--pi-divider);background:var(--pi-muted);justify-content:space-between;align-items:center;gap:16px;padding:12px 14px;display:flex}.pi-policy-section h3,.pi-policy-section p{margin:0}.pi-policy-section h3{font-size:14px}.pi-policy-section p,.pi-policy-section header>span,.pi-role-impact-preview header span{color:var(--pi-secondary);font-size:12px}.pi-permission-list{max-height:320px;overflow:auto}.pi-permission-row{border-bottom:1px solid #edf0f3;grid-template-columns:minmax(0,1fr) 180px;align-items:center;gap:12px;padding:10px 14px;display:grid}.pi-permission-row:last-child{border-bottom:0}.pi-permission-row.is-selected{background:#f8faff}.pi-permission-row>label{cursor:pointer;align-items:flex-start;gap:10px;min-width:0;display:flex}.pi-permission-row>label>input{margin-top:4px}.pi-permission-row>label>span{min-width:0;display:grid}.pi-permission-row small,.pi-permission-row code{color:var(--pi-secondary);text-overflow:ellipsis;white-space:nowrap;font-size:11px;overflow:hidden}.pi-field-rule-list{display:grid}.pi-field-rule-list>div{border-bottom:1px solid #edf0f3;grid-template-columns:minmax(180px,1fr) minmax(180px,1fr) auto auto;align-items:center;gap:8px;padding:8px 14px;display:grid}.pi-field-rule-list>p{color:var(--pi-secondary);text-align:center;margin:0;padding:22px}.pi-field-rule-list span{color:var(--pi-secondary);font-size:12px}.pi-field-rule-list .pi-button{width:32px;min-height:30px;padding:0}.pi-role-impact-preview{border:1px solid #e6c783;border-radius:8px;overflow:hidden}.pi-role-impact-preview>header{background:#fffaf0;border-bottom-color:#e6c783}.pi-role-impact-preview header>div{display:grid}.pi-impact-grid{background:var(--pi-divider);grid-template-columns:repeat(4,minmax(0,1fr));gap:1px;display:grid}.pi-impact-grid>div{min-height:62px}.pi-field-toggles{flex-wrap:wrap;gap:14px;display:flex}.pi-field-toggles label{align-items:center;gap:7px;display:inline-flex}.pi-mobile-list{display:none}.pi-mobile-card{border:0;border-bottom:1px solid var(--pi-divider);width:100%;color:var(--pi-text);background:var(--pi-surface);text-align:left;padding:14px}.pi-mobile-card>span{justify-content:space-between;align-items:center;gap:12px;display:flex}.pi-mobile-card strong,.pi-mobile-card small{margin-top:5px;display:block}.pi-mobile-card small{color:var(--pi-secondary)}.pi-sso-page{max-width:1440px}.pi-sso-tabs{border-bottom:1px solid var(--pi-divider);gap:8px;margin:22px 0 0;display:flex}.pi-sso-tabs .pi-button{min-height:42px;color:var(--pi-secondary);border:0;border-bottom:2px solid #0000;border-radius:0;padding:0 14px}.pi-sso-tabs .pi-button[aria-selected=true]{border-bottom-color:var(--pi-text);color:var(--pi-text);background:0 0}.pi-sso-workspace{border-top:0;border-radius:0 0 10px 10px;min-height:420px}.pi-sso-section-heading{border-bottom:1px solid var(--pi-divider);justify-content:space-between;align-items:start;gap:24px;padding:20px 22px;display:flex}.pi-sso-section-heading h2,.pi-sso-section-heading p{margin:0}.pi-sso-section-heading h2{font-size:17px}.pi-sso-section-heading p{max-width:680px;color:var(--pi-secondary);margin-top:5px;font-size:13px}.pi-provider-name{align-items:center;gap:10px;display:flex}.pi-provider-name i{border:1px solid var(--pi-divider);background:var(--pi-muted);border-radius:8px;place-items:center;width:30px;height:30px;display:grid}.pi-provider-name strong,.pi-provider-name small{display:block}.pi-provider-name small{color:var(--pi-secondary);margin-top:2px}.pi-sso-url{text-overflow:ellipsis;white-space:nowrap;max-width:360px;display:block;overflow:hidden}.pi-domain-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;padding:20px 22px;display:grid}.pi-domain-card{border:1px solid var(--pi-divider);background:var(--pi-surface);border-radius:10px;padding:16px}.pi-domain-card header,.pi-domain-card header>span{align-items:center;gap:8px;display:flex}.pi-domain-card header{justify-content:space-between}.pi-domain-card dl{gap:10px;margin:16px 0;display:grid}.pi-domain-card dl>div,.pi-detail-grid>div{min-width:0}.pi-domain-card dt,.pi-detail-grid dt{color:var(--pi-secondary);margin-bottom:4px;font-size:12px}.pi-domain-card dd,.pi-detail-grid dd{overflow-wrap:anywhere;margin:0}.pi-policy-summary{grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;padding:20px 22px;display:grid}.pi-policy-summary article{border:1px solid var(--pi-divider);background:var(--pi-surface);border-radius:10px;align-items:start;gap:12px;min-height:132px;padding:18px;display:flex}.pi-policy-summary article>svg{box-sizing:content-box;background:var(--pi-muted);border-radius:9px;flex:none;padding:8px}.pi-policy-summary span,.pi-policy-summary strong,.pi-policy-summary small{display:block}.pi-policy-summary strong{margin:8px 0 5px;font-size:22px}.pi-policy-summary small{color:var(--pi-secondary);line-height:1.45}.pi-sso-drawer{gap:22px;display:grid}.pi-detail-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;display:grid}.pi-detail-section{border-top:1px solid var(--pi-divider);padding-top:18px}.pi-detail-section h3{margin:0 0 12px;font-size:14px}.pi-check-list,.pi-mapping-list{gap:8px;margin:12px 0 0;padding:0;list-style:none;display:grid}.pi-check-list li{color:var(--pi-danger);align-items:center;gap:8px;display:flex}.pi-check-list li[data-ok=true]{color:var(--pi-success)}.pi-mapping-list code{border:1px solid var(--pi-divider);background:var(--pi-muted);overflow-wrap:anywhere;border-radius:7px;padding:9px 10px}.pi-stepper{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:20px;display:grid}.pi-stepper span{border-bottom:2px solid var(--pi-divider);color:var(--pi-secondary);align-items:center;gap:8px;padding:10px;display:flex}.pi-stepper span[data-active=true],.pi-stepper span[data-complete=true]{border-bottom-color:var(--pi-text);color:var(--pi-text)}.pi-stepper i{border:1px solid var(--pi-divider);border-radius:50%;place-items:center;width:24px;height:24px;font-size:12px;font-style:normal;display:grid}.pi-sso-access-step{gap:16px;display:grid}.pi-toggle-card{border:1px solid var(--pi-divider);background:var(--pi-surface);cursor:pointer;border-radius:9px;align-items:start;gap:12px;padding:14px;display:flex}.pi-checkbox{width:18px;height:18px;accent-color:var(--pi-text);flex:none}.pi-toggle-card strong,.pi-toggle-card small{display:block}.pi-toggle-card small{color:var(--pi-secondary);margin-top:4px;line-height:1.45}.pi-structured-list{border:1px solid var(--pi-divider);border-radius:9px;padding:14px}.pi-sso-mapping-row{grid-template-columns:1fr 1fr 1fr auto;gap:10px;margin-top:10px;display:grid}.pi-warning{border:1px solid var(--pi-warning);gap:9px;margin:0;padding:12px;display:flex}@supports (color:color-mix(in lab,red,red)){.pi-warning{border:1px solid color-mix(in srgb,var(--pi-warning) 40%,var(--pi-divider))}}.pi-warning{color:var(--pi-secondary);background:var(--pi-warning);border-radius:8px}@supports (color:color-mix(in lab,red,red)){.pi-warning{background:color-mix(in srgb,var(--pi-warning) 8%,var(--pi-surface))}}.pi-muted{color:var(--pi-secondary)}.pi-access-health{border:1px solid var(--pi-divider);background:var(--pi-surface);border-radius:10px;grid-template-columns:minmax(220px,.75fr) minmax(0,2.25fr);gap:20px;margin-top:20px;padding:18px 20px;display:grid}.pi-access-health-heading{border-right:1px solid var(--pi-divider);align-content:center;gap:7px;padding-right:18px;display:grid}.pi-access-health-heading>div{justify-content:space-between;align-items:baseline;gap:16px;display:flex}.pi-access-health-heading span{color:var(--pi-secondary);font-size:13px;font-weight:600}.pi-access-health-heading strong{font-variant-numeric:tabular-nums;font-size:28px}.pi-access-health-heading p{color:var(--pi-secondary);margin:0;font-size:12px}.pi-access-metrics{grid-template-columns:repeat(5,minmax(0,1fr));align-items:center;display:grid}.pi-access-metrics>div{border-left:1px solid var(--pi-divider);gap:5px;min-width:0;padding:4px 16px;display:grid}.pi-access-metrics>div:first-child{border-left:0}.pi-access-metrics span{color:var(--pi-secondary);text-overflow:ellipsis;white-space:nowrap;font-size:12px;overflow:hidden}.pi-access-metrics strong{font-variant-numeric:tabular-nums;font-size:20px}.pi-access-toolbar{justify-content:space-between}.pi-tabs{align-items:center;gap:8px;display:inline-flex}.pi-tabs .pi-button{min-height:34px}.pi-access-subject{gap:2px;min-width:0;display:grid}.pi-access-subject strong,.pi-access-subject small{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.pi-access-subject small{color:var(--pi-secondary);font-family:SFMono-Regular,Cascadia Code,ui-monospace,monospace;font-size:12px}.pi-access-facts{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;display:grid}.pi-access-facts>div{border:1px solid var(--pi-divider);background:var(--pi-muted);border-radius:8px;gap:4px;padding:12px;display:grid}.pi-access-facts span{color:var(--pi-secondary);font-size:12px}.pi-access-facts strong{overflow-wrap:anywhere;font-size:14px}.pi-access-evidence{border-block:1px solid var(--pi-divider);gap:12px;padding-block:16px;display:grid}.pi-access-evidence h3,.pi-access-evidence p{margin:0}.pi-access-evidence h3{font-size:15px}.pi-access-evidence p,.pi-access-evidence li{color:var(--pi-secondary);font-size:13px}.pi-access-evidence ul{gap:5px;margin:0;padding-left:19px;display:grid}.pi-access-permissions{gap:6px;display:grid}.pi-access-permissions>span{color:var(--pi-secondary);font-size:12px}.pi-access-permissions code{border:1px solid var(--pi-divider);background:var(--pi-muted);overflow-wrap:anywhere;border-radius:7px;padding:7px 9px;font-size:12px}.pi-access-readonly{border:1px solid var(--pi-divider);color:var(--pi-secondary);background:var(--pi-muted);border-radius:8px;align-items:center;gap:9px;padding:12px;display:flex}.pi-access-confirm{border:1px solid var(--pi-divider);background:var(--pi-muted);border-radius:8px;gap:8px;margin-top:16px;padding:12px;display:grid}.pi-access-confirm span,.pi-access-confirm p{color:var(--pi-secondary);margin:0}.pi-access-mobile-card{flex-direction:column;align-items:stretch;height:auto;min-height:92px}.pi-access-mobile-card>span{justify-content:space-between;align-items:center;gap:12px;display:flex}.pi-sr-only{clip:rect(0,0,0,0);white-space:nowrap;border:0;width:1px;height:1px;margin:-1px;padding:0;position:absolute;overflow:hidden}@keyframes pi-fade-in{0%{opacity:0}}@keyframes pi-dialog-in{0%{opacity:0;transform:translate(-50%,calc(8px - 50%))}}@keyframes pi-drawer-in{0%{opacity:0;transform:translate(18px)}}@media(max-width:1100px){.pi-toolbar{flex-wrap:wrap}.pi-search{max-width:none}.pi-current-page{order:4;margin-left:0;margin-right:auto}}@media(max-width:899px){.pi-page{padding:18px}.pi-page-header{align-items:stretch}.pi-page-header .pi-button{min-height:44px}.pi-authority{grid-template-columns:auto 1fr}.pi-read-only{grid-column:2;justify-self:start}.pi-toolbar{align-items:stretch}.pi-search{flex-basis:100%;height:44px}.pi-filter{flex:1}.pi-filter .pi-select{width:100%;height:44px}.pi-columns summary,.pi-toolbar>.pi-button{height:44px}.pi-current-page{flex-basis:100%}.pi-table{display:none}.pi-mobile-list{display:block}.pi-table-region,.pi-state{min-height:280px}.pi-pagination{flex-direction:column;align-items:flex-start;gap:9px}.pi-pagination>div{justify-content:space-between;width:100%}.pi-pagination .pi-button{min-height:44px}.pi-drawer{width:100vw;max-width:none}.pi-permission-row{grid-template-columns:minmax(0,1fr)}.pi-permission-row .pi-select{width:100%}.pi-field-rule-list>div{grid-template-columns:minmax(0,1fr) auto auto}.pi-field-rule-list>div>span{grid-area:2/1/auto/-1}.pi-impact-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.pi-domain-grid,.pi-policy-summary,.pi-access-health{grid-template-columns:1fr}.pi-access-health-heading{border-right:0;border-bottom:1px solid var(--pi-divider);padding-bottom:14px;padding-right:0}.pi-access-metrics{grid-template-columns:repeat(3,minmax(0,1fr));gap:12px 0}.pi-access-metrics>div:nth-child(4){border-left:0}.pi-access-toolbar{align-items:stretch}.pi-tabs{width:100%;overflow-x:auto}.pi-tabs .pi-button{flex:1 0 auto;min-height:44px}}@media(max-width:620px){.pi-heading-actions{flex-wrap:wrap;width:100%}.pi-heading-actions .pi-button{flex:auto}.pi-page{padding:14px}.pi-page-header{flex-direction:column}.pi-page-header .pi-button{width:100%}.pi-authority{align-items:start}.pi-dialog,.pi-alert-dialog{border-radius:12px 12px 0 0;width:100vw;max-height:calc(100vh - 16px);animation:.18s ease-out pi-sheet-in;top:auto;bottom:0;left:0;transform:none}.pi-definition{grid-template-columns:1fr;gap:3px}.pi-form-grid{grid-template-columns:1fr}.pi-form-grid .pi-field:nth-child(4){grid-column:auto}.pi-definition>span:last-child{text-align:left}.pi-drawer-actions{flex-direction:column}.pi-drawer-actions .pi-button{width:100%;min-height:44px}.pi-role-editor-grid,.pi-role-facts{grid-template-columns:1fr}.pi-role-editor-grid .pi-field:nth-child(3),.pi-role-editor-grid .pi-field:last-child{grid-column:auto}.pi-policy-section>header,.pi-role-impact-preview>header{flex-direction:column;align-items:stretch}.pi-policy-section>header .pi-button,.pi-role-impact-preview>header .pi-button{width:100%}.pi-sso-section-heading{flex-direction:column}.pi-sso-section-heading .pi-button{width:100%}.pi-sso-tabs{overflow-x:auto}.pi-sso-tabs .pi-button{flex:none;width:auto}.pi-detail-grid,.pi-sso-mapping-row{grid-template-columns:1fr}.pi-stepper span{flex-direction:column;align-items:start}.pi-access-metrics{grid-template-columns:repeat(2,minmax(0,1fr))}.pi-access-metrics>div:nth-child(3),.pi-access-metrics>div:nth-child(5){border-left:0}.pi-access-facts{grid-template-columns:1fr}}@keyframes pi-sheet-in{0%{opacity:0;transform:translateY(18px)}}@media(prefers-reduced-motion:reduce){.pi-overlay,.pi-dialog,.pi-alert-dialog,.pi-drawer,.pi-spinner{animation:none}.pi-button,.pi-input,.pi-select,.pi-textarea{transition:none}}";
var g = im();
const ub = /* @__PURE__ */ ZC(g), sr = /* @__PURE__ */ XC({
  __proto__: null,
  default: ub
}, [g]);
/**
   * table-core
   *
   * Copyright (c) TanStack
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE.md file in the root directory of this source tree.
   *
   * @license MIT
   */
function xa(i, a) {
  return typeof i == "function" ? i(a) : i;
}
function gi(i, a) {
  return (s) => {
    a.setState((o) => ({
      ...o,
      [i]: xa(s, o[i])
    }));
  };
}
function iu(i) {
  return i instanceof Function;
}
function l1(i) {
  return Array.isArray(i) && i.every((a) => typeof a == "number");
}
function o1(i, a) {
  const s = [], o = (d) => {
    d.forEach((f) => {
      s.push(f);
      const m = a(f);
      m != null && m.length && o(m);
    });
  };
  return o(i), s;
}
function Ce(i, a, s) {
  let o = [], d;
  return (f) => {
    let m;
    s.key && s.debug && (m = Date.now());
    const h = i(f);
    if (!(h.length !== o.length || h.some((_, x) => o[x] !== _)))
      return d;
    o = h;
    let b;
    if (s.key && s.debug && (b = Date.now()), d = a(...h), s == null || s.onChange == null || s.onChange(d), s.key && s.debug && s != null && s.debug()) {
      const _ = Math.round((Date.now() - m) * 100) / 100, x = Math.round((Date.now() - b) * 100) / 100, C = x / 16, R = (z, w) => {
        for (z = String(z); z.length < w; )
          z = " " + z;
        return z;
      };
      console.info(`%c⏱ ${R(x, 5)} /${R(_, 5)} ms`, `
            font-size: .6rem;
            font-weight: bold;
            color: hsl(${Math.max(0, Math.min(120 - 120 * C, 120))}deg 100% 31%);`, s == null ? void 0 : s.key);
    }
    return d;
  };
}
function je(i, a, s, o) {
  return {
    debug: () => {
      var d;
      return (d = i == null ? void 0 : i.debugAll) != null ? d : i[a];
    },
    key: !1,
    onChange: o
  };
}
function c1(i, a, s, o) {
  const d = () => {
    var m;
    return (m = f.getValue()) != null ? m : i.options.renderFallbackValue;
  }, f = {
    id: `${a.id}_${s.id}`,
    row: a,
    column: s,
    getValue: () => a.getValue(o),
    renderValue: d,
    getContext: Ce(() => [i, s, a, f], (m, h, y, b) => ({
      table: m,
      column: h,
      row: y,
      cell: b,
      getValue: b.getValue,
      renderValue: b.renderValue
    }), je(i.options, "debugCells"))
  };
  return i._features.forEach((m) => {
    m.createCell == null || m.createCell(f, s, a, i);
  }, {}), f;
}
function u1(i, a, s, o) {
  var d, f;
  const h = {
    ...i._getDefaultColumnDef(),
    ...a
  }, y = h.accessorKey;
  let b = (d = (f = h.id) != null ? f : y ? typeof String.prototype.replaceAll == "function" ? y.replaceAll(".", "_") : y.replace(/\./g, "_") : void 0) != null ? d : typeof h.header == "string" ? h.header : void 0, _;
  if (h.accessorFn ? _ = h.accessorFn : y && (y.includes(".") ? _ = (C) => {
    let R = C;
    for (const w of y.split(".")) {
      var z;
      R = (z = R) == null ? void 0 : z[w];
    }
    return R;
  } : _ = (C) => C[h.accessorKey]), !b)
    throw new Error();
  let x = {
    id: `${String(b)}`,
    accessorFn: _,
    parent: o,
    depth: s,
    columnDef: h,
    columns: [],
    getFlatColumns: Ce(() => [!0], () => {
      var C;
      return [x, ...(C = x.columns) == null ? void 0 : C.flatMap((R) => R.getFlatColumns())];
    }, je(i.options, "debugColumns")),
    getLeafColumns: Ce(() => [i._getOrderColumnsFn()], (C) => {
      var R;
      if ((R = x.columns) != null && R.length) {
        let z = x.columns.flatMap((w) => w.getLeafColumns());
        return C(z);
      }
      return [x];
    }, je(i.options, "debugColumns"))
  };
  for (const C of i._features)
    C.createColumn == null || C.createColumn(x, i);
  return x;
}
const Bt = "debugHeaders";
function ox(i, a, s) {
  var o;
  let f = {
    id: (o = s.id) != null ? o : a.id,
    column: a,
    index: s.index,
    isPlaceholder: !!s.isPlaceholder,
    placeholderId: s.placeholderId,
    depth: s.depth,
    subHeaders: [],
    colSpan: 0,
    rowSpan: 0,
    headerGroup: null,
    getLeafHeaders: () => {
      const m = [], h = (y) => {
        y.subHeaders && y.subHeaders.length && y.subHeaders.map(h), m.push(y);
      };
      return h(f), m;
    },
    getContext: () => ({
      table: i,
      header: f,
      column: a
    })
  };
  return i._features.forEach((m) => {
    m.createHeader == null || m.createHeader(f, i);
  }), f;
}
const d1 = {
  createTable: (i) => {
    i.getHeaderGroups = Ce(() => [i.getAllColumns(), i.getVisibleLeafColumns(), i.getState().columnPinning.left, i.getState().columnPinning.right], (a, s, o, d) => {
      var f, m;
      const h = (f = o == null ? void 0 : o.map((x) => s.find((C) => C.id === x)).filter(Boolean)) != null ? f : [], y = (m = d == null ? void 0 : d.map((x) => s.find((C) => C.id === x)).filter(Boolean)) != null ? m : [], b = s.filter((x) => !(o != null && o.includes(x.id)) && !(d != null && d.includes(x.id)));
      return yc(a, [...h, ...b, ...y], i);
    }, je(i.options, Bt)), i.getCenterHeaderGroups = Ce(() => [i.getAllColumns(), i.getVisibleLeafColumns(), i.getState().columnPinning.left, i.getState().columnPinning.right], (a, s, o, d) => (s = s.filter((f) => !(o != null && o.includes(f.id)) && !(d != null && d.includes(f.id))), yc(a, s, i, "center")), je(i.options, Bt)), i.getLeftHeaderGroups = Ce(() => [i.getAllColumns(), i.getVisibleLeafColumns(), i.getState().columnPinning.left], (a, s, o) => {
      var d;
      const f = (d = o == null ? void 0 : o.map((m) => s.find((h) => h.id === m)).filter(Boolean)) != null ? d : [];
      return yc(a, f, i, "left");
    }, je(i.options, Bt)), i.getRightHeaderGroups = Ce(() => [i.getAllColumns(), i.getVisibleLeafColumns(), i.getState().columnPinning.right], (a, s, o) => {
      var d;
      const f = (d = o == null ? void 0 : o.map((m) => s.find((h) => h.id === m)).filter(Boolean)) != null ? d : [];
      return yc(a, f, i, "right");
    }, je(i.options, Bt)), i.getFooterGroups = Ce(() => [i.getHeaderGroups()], (a) => [...a].reverse(), je(i.options, Bt)), i.getLeftFooterGroups = Ce(() => [i.getLeftHeaderGroups()], (a) => [...a].reverse(), je(i.options, Bt)), i.getCenterFooterGroups = Ce(() => [i.getCenterHeaderGroups()], (a) => [...a].reverse(), je(i.options, Bt)), i.getRightFooterGroups = Ce(() => [i.getRightHeaderGroups()], (a) => [...a].reverse(), je(i.options, Bt)), i.getFlatHeaders = Ce(() => [i.getHeaderGroups()], (a) => a.map((s) => s.headers).flat(), je(i.options, Bt)), i.getLeftFlatHeaders = Ce(() => [i.getLeftHeaderGroups()], (a) => a.map((s) => s.headers).flat(), je(i.options, Bt)), i.getCenterFlatHeaders = Ce(() => [i.getCenterHeaderGroups()], (a) => a.map((s) => s.headers).flat(), je(i.options, Bt)), i.getRightFlatHeaders = Ce(() => [i.getRightHeaderGroups()], (a) => a.map((s) => s.headers).flat(), je(i.options, Bt)), i.getCenterLeafHeaders = Ce(() => [i.getCenterFlatHeaders()], (a) => a.filter((s) => {
      var o;
      return !((o = s.subHeaders) != null && o.length);
    }), je(i.options, Bt)), i.getLeftLeafHeaders = Ce(() => [i.getLeftFlatHeaders()], (a) => a.filter((s) => {
      var o;
      return !((o = s.subHeaders) != null && o.length);
    }), je(i.options, Bt)), i.getRightLeafHeaders = Ce(() => [i.getRightFlatHeaders()], (a) => a.filter((s) => {
      var o;
      return !((o = s.subHeaders) != null && o.length);
    }), je(i.options, Bt)), i.getLeafHeaders = Ce(() => [i.getLeftHeaderGroups(), i.getCenterHeaderGroups(), i.getRightHeaderGroups()], (a, s, o) => {
      var d, f, m, h, y, b;
      return [...(d = (f = a[0]) == null ? void 0 : f.headers) != null ? d : [], ...(m = (h = s[0]) == null ? void 0 : h.headers) != null ? m : [], ...(y = (b = o[0]) == null ? void 0 : b.headers) != null ? y : []].map((_) => _.getLeafHeaders()).flat();
    }, je(i.options, Bt));
  }
};
function yc(i, a, s, o) {
  var d, f;
  let m = 0;
  const h = function(C, R) {
    R === void 0 && (R = 1), m = Math.max(m, R), C.filter((z) => z.getIsVisible()).forEach((z) => {
      var w;
      (w = z.columns) != null && w.length && h(z.columns, R + 1);
    }, 0);
  };
  h(i);
  let y = [];
  const b = (C, R) => {
    const z = {
      depth: R,
      id: [o, `${R}`].filter(Boolean).join("_"),
      headers: []
    }, w = [];
    C.forEach((H) => {
      const A = [...w].reverse()[0], I = H.column.depth === z.depth;
      let O, X = !1;
      if (I && H.column.parent ? O = H.column.parent : (O = H.column, X = !0), A && (A == null ? void 0 : A.column) === O)
        A.subHeaders.push(H);
      else {
        const T = ox(s, O, {
          id: [o, R, O.id, H == null ? void 0 : H.id].filter(Boolean).join("_"),
          isPlaceholder: X,
          placeholderId: X ? `${w.filter((q) => q.column === O).length}` : void 0,
          depth: R,
          index: w.length
        });
        T.subHeaders.push(H), w.push(T);
      }
      z.headers.push(H), H.headerGroup = z;
    }), y.push(z), R > 0 && b(w, R - 1);
  }, _ = a.map((C, R) => ox(s, C, {
    depth: m,
    index: R
  }));
  b(_, m - 1), y.reverse();
  const x = (C) => C.filter((z) => z.column.getIsVisible()).map((z) => {
    let w = 0, H = 0, A = [0];
    z.subHeaders && z.subHeaders.length ? (A = [], x(z.subHeaders).forEach((O) => {
      let {
        colSpan: X,
        rowSpan: T
      } = O;
      w += X, A.push(T);
    })) : w = 1;
    const I = Math.min(...A);
    return H = H + I, z.colSpan = w, z.rowSpan = H, {
      colSpan: w,
      rowSpan: H
    };
  });
  return x((d = (f = y[0]) == null ? void 0 : f.headers) != null ? d : []), y;
}
const f1 = (i, a, s, o, d, f, m) => {
  let h = {
    id: a,
    index: o,
    original: s,
    depth: d,
    parentId: m,
    _valuesCache: {},
    _uniqueValuesCache: {},
    getValue: (y) => {
      if (h._valuesCache.hasOwnProperty(y))
        return h._valuesCache[y];
      const b = i.getColumn(y);
      if (b != null && b.accessorFn)
        return h._valuesCache[y] = b.accessorFn(h.original, o), h._valuesCache[y];
    },
    getUniqueValues: (y) => {
      if (h._uniqueValuesCache.hasOwnProperty(y))
        return h._uniqueValuesCache[y];
      const b = i.getColumn(y);
      if (b != null && b.accessorFn)
        return b.columnDef.getUniqueValues ? (h._uniqueValuesCache[y] = b.columnDef.getUniqueValues(h.original, o), h._uniqueValuesCache[y]) : (h._uniqueValuesCache[y] = [h.getValue(y)], h._uniqueValuesCache[y]);
    },
    renderValue: (y) => {
      var b;
      return (b = h.getValue(y)) != null ? b : i.options.renderFallbackValue;
    },
    subRows: [],
    getLeafRows: () => o1(h.subRows, (y) => y.subRows),
    getParentRow: () => h.parentId ? i.getRow(h.parentId, !0) : void 0,
    getParentRows: () => {
      let y = [], b = h;
      for (; ; ) {
        const _ = b.getParentRow();
        if (!_) break;
        y.push(_), b = _;
      }
      return y.reverse();
    },
    getAllCells: Ce(() => [i.getAllLeafColumns()], (y) => y.map((b) => c1(i, h, b, b.id)), je(i.options, "debugRows")),
    _getAllCellsByColumnId: Ce(() => [h.getAllCells()], (y) => y.reduce((b, _) => (b[_.column.id] = _, b), {}), je(i.options, "debugRows"))
  };
  for (let y = 0; y < i._features.length; y++) {
    const b = i._features[y];
    b == null || b.createRow == null || b.createRow(h, i);
  }
  return h;
}, p1 = {
  createColumn: (i, a) => {
    i._getFacetedRowModel = a.options.getFacetedRowModel && a.options.getFacetedRowModel(a, i.id), i.getFacetedRowModel = () => i._getFacetedRowModel ? i._getFacetedRowModel() : a.getPreFilteredRowModel(), i._getFacetedUniqueValues = a.options.getFacetedUniqueValues && a.options.getFacetedUniqueValues(a, i.id), i.getFacetedUniqueValues = () => i._getFacetedUniqueValues ? i._getFacetedUniqueValues() : /* @__PURE__ */ new Map(), i._getFacetedMinMaxValues = a.options.getFacetedMinMaxValues && a.options.getFacetedMinMaxValues(a, i.id), i.getFacetedMinMaxValues = () => {
      if (i._getFacetedMinMaxValues)
        return i._getFacetedMinMaxValues();
    };
  }
}, db = (i, a, s) => {
  var o, d;
  const f = s == null || (o = s.toString()) == null ? void 0 : o.toLowerCase();
  return !!(!((d = i.getValue(a)) == null || (d = d.toString()) == null || (d = d.toLowerCase()) == null) && d.includes(f));
};
db.autoRemove = (i) => Pi(i);
const fb = (i, a, s) => {
  var o;
  return !!(!((o = i.getValue(a)) == null || (o = o.toString()) == null) && o.includes(s));
};
fb.autoRemove = (i) => Pi(i);
const pb = (i, a, s) => {
  var o;
  return ((o = i.getValue(a)) == null || (o = o.toString()) == null ? void 0 : o.toLowerCase()) === (s == null ? void 0 : s.toLowerCase());
};
pb.autoRemove = (i) => Pi(i);
const mb = (i, a, s) => {
  var o;
  return (o = i.getValue(a)) == null ? void 0 : o.includes(s);
};
mb.autoRemove = (i) => Pi(i);
const gb = (i, a, s) => !s.some((o) => {
  var d;
  return !((d = i.getValue(a)) != null && d.includes(o));
});
gb.autoRemove = (i) => Pi(i) || !(i != null && i.length);
const hb = (i, a, s) => s.some((o) => {
  var d;
  return (d = i.getValue(a)) == null ? void 0 : d.includes(o);
});
hb.autoRemove = (i) => Pi(i) || !(i != null && i.length);
const yb = (i, a, s) => i.getValue(a) === s;
yb.autoRemove = (i) => Pi(i);
const vb = (i, a, s) => i.getValue(a) == s;
vb.autoRemove = (i) => Pi(i);
const nm = (i, a, s) => {
  let [o, d] = s;
  const f = i.getValue(a);
  return f >= o && f <= d;
};
nm.resolveFilterValue = (i) => {
  let [a, s] = i, o = typeof a != "number" ? parseFloat(a) : a, d = typeof s != "number" ? parseFloat(s) : s, f = a === null || Number.isNaN(o) ? -1 / 0 : o, m = s === null || Number.isNaN(d) ? 1 / 0 : d;
  if (f > m) {
    const h = f;
    f = m, m = h;
  }
  return [f, m];
};
nm.autoRemove = (i) => Pi(i) || Pi(i[0]) && Pi(i[1]);
const En = {
  includesString: db,
  includesStringSensitive: fb,
  equalsString: pb,
  arrIncludes: mb,
  arrIncludesAll: gb,
  arrIncludesSome: hb,
  equals: yb,
  weakEquals: vb,
  inNumberRange: nm
};
function Pi(i) {
  return i == null || i === "";
}
const m1 = {
  getDefaultColumnDef: () => ({
    filterFn: "auto"
  }),
  getInitialState: (i) => ({
    columnFilters: [],
    ...i
  }),
  getDefaultOptions: (i) => ({
    onColumnFiltersChange: gi("columnFilters", i),
    filterFromLeafRows: !1,
    maxLeafRowFilterDepth: 100
  }),
  createColumn: (i, a) => {
    i.getAutoFilterFn = () => {
      const s = a.getCoreRowModel().flatRows[0], o = s == null ? void 0 : s.getValue(i.id);
      return typeof o == "string" ? En.includesString : typeof o == "number" ? En.inNumberRange : typeof o == "boolean" || o !== null && typeof o == "object" ? En.equals : Array.isArray(o) ? En.arrIncludes : En.weakEquals;
    }, i.getFilterFn = () => {
      var s, o;
      return iu(i.columnDef.filterFn) ? i.columnDef.filterFn : i.columnDef.filterFn === "auto" ? i.getAutoFilterFn() : (
        // @ts-ignore
        (s = (o = a.options.filterFns) == null ? void 0 : o[i.columnDef.filterFn]) != null ? s : En[i.columnDef.filterFn]
      );
    }, i.getCanFilter = () => {
      var s, o, d;
      return ((s = i.columnDef.enableColumnFilter) != null ? s : !0) && ((o = a.options.enableColumnFilters) != null ? o : !0) && ((d = a.options.enableFilters) != null ? d : !0) && !!i.accessorFn;
    }, i.getIsFiltered = () => i.getFilterIndex() > -1, i.getFilterValue = () => {
      var s;
      return (s = a.getState().columnFilters) == null || (s = s.find((o) => o.id === i.id)) == null ? void 0 : s.value;
    }, i.getFilterIndex = () => {
      var s, o;
      return (s = (o = a.getState().columnFilters) == null ? void 0 : o.findIndex((d) => d.id === i.id)) != null ? s : -1;
    }, i.setFilterValue = (s) => {
      a.setColumnFilters((o) => {
        const d = i.getFilterFn(), f = o == null ? void 0 : o.find((_) => _.id === i.id), m = xa(s, f ? f.value : void 0);
        if (cx(d, m, i)) {
          var h;
          return (h = o == null ? void 0 : o.filter((_) => _.id !== i.id)) != null ? h : [];
        }
        const y = {
          id: i.id,
          value: m
        };
        if (f) {
          var b;
          return (b = o == null ? void 0 : o.map((_) => _.id === i.id ? y : _)) != null ? b : [];
        }
        return o != null && o.length ? [...o, y] : [y];
      });
    };
  },
  createRow: (i, a) => {
    i.columnFilters = {}, i.columnFiltersMeta = {};
  },
  createTable: (i) => {
    i.setColumnFilters = (a) => {
      const s = i.getAllLeafColumns(), o = (d) => {
        var f;
        return (f = xa(a, d)) == null ? void 0 : f.filter((m) => {
          const h = s.find((y) => y.id === m.id);
          if (h) {
            const y = h.getFilterFn();
            if (cx(y, m.value, h))
              return !1;
          }
          return !0;
        });
      };
      i.options.onColumnFiltersChange == null || i.options.onColumnFiltersChange(o);
    }, i.resetColumnFilters = (a) => {
      var s, o;
      i.setColumnFilters(a ? [] : (s = (o = i.initialState) == null ? void 0 : o.columnFilters) != null ? s : []);
    }, i.getPreFilteredRowModel = () => i.getCoreRowModel(), i.getFilteredRowModel = () => (!i._getFilteredRowModel && i.options.getFilteredRowModel && (i._getFilteredRowModel = i.options.getFilteredRowModel(i)), i.options.manualFiltering || !i._getFilteredRowModel ? i.getPreFilteredRowModel() : i._getFilteredRowModel());
  }
};
function cx(i, a, s) {
  return (i && i.autoRemove ? i.autoRemove(a, s) : !1) || typeof a > "u" || typeof a == "string" && !a;
}
const g1 = (i, a, s) => s.reduce((o, d) => {
  const f = d.getValue(i);
  return o + (typeof f == "number" ? f : 0);
}, 0), h1 = (i, a, s) => {
  let o;
  return s.forEach((d) => {
    const f = d.getValue(i);
    f != null && (o > f || o === void 0 && f >= f) && (o = f);
  }), o;
}, y1 = (i, a, s) => {
  let o;
  return s.forEach((d) => {
    const f = d.getValue(i);
    f != null && (o < f || o === void 0 && f >= f) && (o = f);
  }), o;
}, v1 = (i, a, s) => {
  let o, d;
  return s.forEach((f) => {
    const m = f.getValue(i);
    m != null && (o === void 0 ? m >= m && (o = d = m) : (o > m && (o = m), d < m && (d = m)));
  }), [o, d];
}, x1 = (i, a) => {
  let s = 0, o = 0;
  if (a.forEach((d) => {
    let f = d.getValue(i);
    f != null && (f = +f) >= f && (++s, o += f);
  }), s) return o / s;
}, b1 = (i, a) => {
  if (!a.length)
    return;
  const s = a.map((f) => f.getValue(i));
  if (!l1(s))
    return;
  if (s.length === 1)
    return s[0];
  const o = Math.floor(s.length / 2), d = s.sort((f, m) => f - m);
  return s.length % 2 !== 0 ? d[o] : (d[o - 1] + d[o]) / 2;
}, S1 = (i, a) => Array.from(new Set(a.map((s) => s.getValue(i))).values()), _1 = (i, a) => new Set(a.map((s) => s.getValue(i))).size, C1 = (i, a) => a.length, Zf = {
  sum: g1,
  min: h1,
  max: y1,
  extent: v1,
  mean: x1,
  median: b1,
  unique: S1,
  uniqueCount: _1,
  count: C1
}, j1 = {
  getDefaultColumnDef: () => ({
    aggregatedCell: (i) => {
      var a, s;
      return (a = (s = i.getValue()) == null || s.toString == null ? void 0 : s.toString()) != null ? a : null;
    },
    aggregationFn: "auto"
  }),
  getInitialState: (i) => ({
    grouping: [],
    ...i
  }),
  getDefaultOptions: (i) => ({
    onGroupingChange: gi("grouping", i),
    groupedColumnMode: "reorder"
  }),
  createColumn: (i, a) => {
    i.toggleGrouping = () => {
      a.setGrouping((s) => s != null && s.includes(i.id) ? s.filter((o) => o !== i.id) : [...s ?? [], i.id]);
    }, i.getCanGroup = () => {
      var s, o;
      return ((s = i.columnDef.enableGrouping) != null ? s : !0) && ((o = a.options.enableGrouping) != null ? o : !0) && (!!i.accessorFn || !!i.columnDef.getGroupingValue);
    }, i.getIsGrouped = () => {
      var s;
      return (s = a.getState().grouping) == null ? void 0 : s.includes(i.id);
    }, i.getGroupedIndex = () => {
      var s;
      return (s = a.getState().grouping) == null ? void 0 : s.indexOf(i.id);
    }, i.getToggleGroupingHandler = () => {
      const s = i.getCanGroup();
      return () => {
        s && i.toggleGrouping();
      };
    }, i.getAutoAggregationFn = () => {
      const s = a.getCoreRowModel().flatRows[0], o = s == null ? void 0 : s.getValue(i.id);
      if (typeof o == "number")
        return Zf.sum;
      if (Object.prototype.toString.call(o) === "[object Date]")
        return Zf.extent;
    }, i.getAggregationFn = () => {
      var s, o;
      if (!i)
        throw new Error();
      return iu(i.columnDef.aggregationFn) ? i.columnDef.aggregationFn : i.columnDef.aggregationFn === "auto" ? i.getAutoAggregationFn() : (s = (o = a.options.aggregationFns) == null ? void 0 : o[i.columnDef.aggregationFn]) != null ? s : Zf[i.columnDef.aggregationFn];
    };
  },
  createTable: (i) => {
    i.setGrouping = (a) => i.options.onGroupingChange == null ? void 0 : i.options.onGroupingChange(a), i.resetGrouping = (a) => {
      var s, o;
      i.setGrouping(a ? [] : (s = (o = i.initialState) == null ? void 0 : o.grouping) != null ? s : []);
    }, i.getPreGroupedRowModel = () => i.getFilteredRowModel(), i.getGroupedRowModel = () => (!i._getGroupedRowModel && i.options.getGroupedRowModel && (i._getGroupedRowModel = i.options.getGroupedRowModel(i)), i.options.manualGrouping || !i._getGroupedRowModel ? i.getPreGroupedRowModel() : i._getGroupedRowModel());
  },
  createRow: (i, a) => {
    i.getIsGrouped = () => !!i.groupingColumnId, i.getGroupingValue = (s) => {
      if (i._groupingValuesCache.hasOwnProperty(s))
        return i._groupingValuesCache[s];
      const o = a.getColumn(s);
      return o != null && o.columnDef.getGroupingValue ? (i._groupingValuesCache[s] = o.columnDef.getGroupingValue(i.original), i._groupingValuesCache[s]) : i.getValue(s);
    }, i._groupingValuesCache = {};
  },
  createCell: (i, a, s, o) => {
    i.getIsGrouped = () => a.getIsGrouped() && a.id === s.groupingColumnId, i.getIsPlaceholder = () => !i.getIsGrouped() && a.getIsGrouped(), i.getIsAggregated = () => {
      var d;
      return !i.getIsGrouped() && !i.getIsPlaceholder() && !!((d = s.subRows) != null && d.length);
    };
  }
};
function w1(i, a, s) {
  if (!(a != null && a.length) || !s)
    return i;
  const o = i.filter((f) => !a.includes(f.id));
  return s === "remove" ? o : [...a.map((f) => i.find((m) => m.id === f)).filter(Boolean), ...o];
}
const R1 = {
  getInitialState: (i) => ({
    columnOrder: [],
    ...i
  }),
  getDefaultOptions: (i) => ({
    onColumnOrderChange: gi("columnOrder", i)
  }),
  createColumn: (i, a) => {
    i.getIndex = Ce((s) => [Ol(a, s)], (s) => s.findIndex((o) => o.id === i.id), je(a.options, "debugColumns")), i.getIsFirstColumn = (s) => {
      var o;
      return ((o = Ol(a, s)[0]) == null ? void 0 : o.id) === i.id;
    }, i.getIsLastColumn = (s) => {
      var o;
      const d = Ol(a, s);
      return ((o = d[d.length - 1]) == null ? void 0 : o.id) === i.id;
    };
  },
  createTable: (i) => {
    i.setColumnOrder = (a) => i.options.onColumnOrderChange == null ? void 0 : i.options.onColumnOrderChange(a), i.resetColumnOrder = (a) => {
      var s;
      i.setColumnOrder(a ? [] : (s = i.initialState.columnOrder) != null ? s : []);
    }, i._getOrderColumnsFn = Ce(() => [i.getState().columnOrder, i.getState().grouping, i.options.groupedColumnMode], (a, s, o) => (d) => {
      let f = [];
      if (!(a != null && a.length))
        f = d;
      else {
        const m = [...a], h = [...d];
        for (; h.length && m.length; ) {
          const y = m.shift(), b = h.findIndex((_) => _.id === y);
          b > -1 && f.push(h.splice(b, 1)[0]);
        }
        f = [...f, ...h];
      }
      return w1(f, s, o);
    }, je(i.options, "debugTable"));
  }
}, Qf = () => ({
  left: [],
  right: []
}), A1 = {
  getInitialState: (i) => ({
    columnPinning: Qf(),
    ...i
  }),
  getDefaultOptions: (i) => ({
    onColumnPinningChange: gi("columnPinning", i)
  }),
  createColumn: (i, a) => {
    i.pin = (s) => {
      const o = i.getLeafColumns().map((d) => d.id).filter(Boolean);
      a.setColumnPinning((d) => {
        var f, m;
        if (s === "right") {
          var h, y;
          return {
            left: ((h = d == null ? void 0 : d.left) != null ? h : []).filter((x) => !(o != null && o.includes(x))),
            right: [...((y = d == null ? void 0 : d.right) != null ? y : []).filter((x) => !(o != null && o.includes(x))), ...o]
          };
        }
        if (s === "left") {
          var b, _;
          return {
            left: [...((b = d == null ? void 0 : d.left) != null ? b : []).filter((x) => !(o != null && o.includes(x))), ...o],
            right: ((_ = d == null ? void 0 : d.right) != null ? _ : []).filter((x) => !(o != null && o.includes(x)))
          };
        }
        return {
          left: ((f = d == null ? void 0 : d.left) != null ? f : []).filter((x) => !(o != null && o.includes(x))),
          right: ((m = d == null ? void 0 : d.right) != null ? m : []).filter((x) => !(o != null && o.includes(x)))
        };
      });
    }, i.getCanPin = () => i.getLeafColumns().some((o) => {
      var d, f, m;
      return ((d = o.columnDef.enablePinning) != null ? d : !0) && ((f = (m = a.options.enableColumnPinning) != null ? m : a.options.enablePinning) != null ? f : !0);
    }), i.getIsPinned = () => {
      const s = i.getLeafColumns().map((h) => h.id), {
        left: o,
        right: d
      } = a.getState().columnPinning, f = s.some((h) => o == null ? void 0 : o.includes(h)), m = s.some((h) => d == null ? void 0 : d.includes(h));
      return f ? "left" : m ? "right" : !1;
    }, i.getPinnedIndex = () => {
      var s, o;
      const d = i.getIsPinned();
      return d ? (s = (o = a.getState().columnPinning) == null || (o = o[d]) == null ? void 0 : o.indexOf(i.id)) != null ? s : -1 : 0;
    };
  },
  createRow: (i, a) => {
    i.getCenterVisibleCells = Ce(() => [i._getAllVisibleCells(), a.getState().columnPinning.left, a.getState().columnPinning.right], (s, o, d) => {
      const f = [...o ?? [], ...d ?? []];
      return s.filter((m) => !f.includes(m.column.id));
    }, je(a.options, "debugRows")), i.getLeftVisibleCells = Ce(() => [i._getAllVisibleCells(), a.getState().columnPinning.left], (s, o) => (o ?? []).map((f) => s.find((m) => m.column.id === f)).filter(Boolean).map((f) => ({
      ...f,
      position: "left"
    })), je(a.options, "debugRows")), i.getRightVisibleCells = Ce(() => [i._getAllVisibleCells(), a.getState().columnPinning.right], (s, o) => (o ?? []).map((f) => s.find((m) => m.column.id === f)).filter(Boolean).map((f) => ({
      ...f,
      position: "right"
    })), je(a.options, "debugRows"));
  },
  createTable: (i) => {
    i.setColumnPinning = (a) => i.options.onColumnPinningChange == null ? void 0 : i.options.onColumnPinningChange(a), i.resetColumnPinning = (a) => {
      var s, o;
      return i.setColumnPinning(a ? Qf() : (s = (o = i.initialState) == null ? void 0 : o.columnPinning) != null ? s : Qf());
    }, i.getIsSomeColumnsPinned = (a) => {
      var s;
      const o = i.getState().columnPinning;
      if (!a) {
        var d, f;
        return !!((d = o.left) != null && d.length || (f = o.right) != null && f.length);
      }
      return !!((s = o[a]) != null && s.length);
    }, i.getLeftLeafColumns = Ce(() => [i.getAllLeafColumns(), i.getState().columnPinning.left], (a, s) => (s ?? []).map((o) => a.find((d) => d.id === o)).filter(Boolean), je(i.options, "debugColumns")), i.getRightLeafColumns = Ce(() => [i.getAllLeafColumns(), i.getState().columnPinning.right], (a, s) => (s ?? []).map((o) => a.find((d) => d.id === o)).filter(Boolean), je(i.options, "debugColumns")), i.getCenterLeafColumns = Ce(() => [i.getAllLeafColumns(), i.getState().columnPinning.left, i.getState().columnPinning.right], (a, s, o) => {
      const d = [...s ?? [], ...o ?? []];
      return a.filter((f) => !d.includes(f.id));
    }, je(i.options, "debugColumns"));
  }
};
function E1(i) {
  return i || (typeof document < "u" ? document : null);
}
const vc = {
  size: 150,
  minSize: 20,
  maxSize: Number.MAX_SAFE_INTEGER
}, Jf = () => ({
  startOffset: null,
  startSize: null,
  deltaOffset: null,
  deltaPercentage: null,
  isResizingColumn: !1,
  columnSizingStart: []
}), T1 = {
  getDefaultColumnDef: () => vc,
  getInitialState: (i) => ({
    columnSizing: {},
    columnSizingInfo: Jf(),
    ...i
  }),
  getDefaultOptions: (i) => ({
    columnResizeMode: "onEnd",
    columnResizeDirection: "ltr",
    onColumnSizingChange: gi("columnSizing", i),
    onColumnSizingInfoChange: gi("columnSizingInfo", i)
  }),
  createColumn: (i, a) => {
    i.getSize = () => {
      var s, o, d;
      const f = a.getState().columnSizing[i.id];
      return Math.min(Math.max((s = i.columnDef.minSize) != null ? s : vc.minSize, (o = f ?? i.columnDef.size) != null ? o : vc.size), (d = i.columnDef.maxSize) != null ? d : vc.maxSize);
    }, i.getStart = Ce((s) => [s, Ol(a, s), a.getState().columnSizing], (s, o) => o.slice(0, i.getIndex(s)).reduce((d, f) => d + f.getSize(), 0), je(a.options, "debugColumns")), i.getAfter = Ce((s) => [s, Ol(a, s), a.getState().columnSizing], (s, o) => o.slice(i.getIndex(s) + 1).reduce((d, f) => d + f.getSize(), 0), je(a.options, "debugColumns")), i.resetSize = () => {
      a.setColumnSizing((s) => {
        let {
          [i.id]: o,
          ...d
        } = s;
        return d;
      });
    }, i.getCanResize = () => {
      var s, o;
      return ((s = i.columnDef.enableResizing) != null ? s : !0) && ((o = a.options.enableColumnResizing) != null ? o : !0);
    }, i.getIsResizing = () => a.getState().columnSizingInfo.isResizingColumn === i.id;
  },
  createHeader: (i, a) => {
    i.getSize = () => {
      let s = 0;
      const o = (d) => {
        if (d.subHeaders.length)
          d.subHeaders.forEach(o);
        else {
          var f;
          s += (f = d.column.getSize()) != null ? f : 0;
        }
      };
      return o(i), s;
    }, i.getStart = () => {
      if (i.index > 0) {
        const s = i.headerGroup.headers[i.index - 1];
        return s.getStart() + s.getSize();
      }
      return 0;
    }, i.getResizeHandler = (s) => {
      const o = a.getColumn(i.column.id), d = o == null ? void 0 : o.getCanResize();
      return (f) => {
        if (!o || !d || (f.persist == null || f.persist(), Wf(f) && f.touches && f.touches.length > 1))
          return;
        const m = i.getSize(), h = i ? i.getLeafHeaders().map((A) => [A.column.id, A.column.getSize()]) : [[o.id, o.getSize()]], y = Wf(f) ? Math.round(f.touches[0].clientX) : f.clientX, b = {}, _ = (A, I) => {
          typeof I == "number" && (a.setColumnSizingInfo((O) => {
            var X, T;
            const q = a.options.columnResizeDirection === "rtl" ? -1 : 1, P = (I - ((X = O == null ? void 0 : O.startOffset) != null ? X : 0)) * q, F = Math.max(P / ((T = O == null ? void 0 : O.startSize) != null ? T : 0), -0.999999);
            return O.columnSizingStart.forEach((ne) => {
              let [de, ve] = ne;
              b[de] = Math.round(Math.max(ve + ve * F, 0) * 100) / 100;
            }), {
              ...O,
              deltaOffset: P,
              deltaPercentage: F
            };
          }), (a.options.columnResizeMode === "onChange" || A === "end") && a.setColumnSizing((O) => ({
            ...O,
            ...b
          })));
        }, x = (A) => _("move", A), C = (A) => {
          _("end", A), a.setColumnSizingInfo((I) => ({
            ...I,
            isResizingColumn: !1,
            startOffset: null,
            startSize: null,
            deltaOffset: null,
            deltaPercentage: null,
            columnSizingStart: []
          }));
        }, R = E1(s), z = {
          moveHandler: (A) => x(A.clientX),
          upHandler: (A) => {
            R == null || R.removeEventListener("mousemove", z.moveHandler), R == null || R.removeEventListener("mouseup", z.upHandler), C(A.clientX);
          }
        }, w = {
          moveHandler: (A) => (A.cancelable && (A.preventDefault(), A.stopPropagation()), x(A.touches[0].clientX), !1),
          upHandler: (A) => {
            var I;
            R == null || R.removeEventListener("touchmove", w.moveHandler), R == null || R.removeEventListener("touchend", w.upHandler), A.cancelable && (A.preventDefault(), A.stopPropagation()), C((I = A.touches[0]) == null ? void 0 : I.clientX);
          }
        }, H = D1() ? {
          passive: !1
        } : !1;
        Wf(f) ? (R == null || R.addEventListener("touchmove", w.moveHandler, H), R == null || R.addEventListener("touchend", w.upHandler, H)) : (R == null || R.addEventListener("mousemove", z.moveHandler, H), R == null || R.addEventListener("mouseup", z.upHandler, H)), a.setColumnSizingInfo((A) => ({
          ...A,
          startOffset: y,
          startSize: m,
          deltaOffset: 0,
          deltaPercentage: 0,
          columnSizingStart: h,
          isResizingColumn: o.id
        }));
      };
    };
  },
  createTable: (i) => {
    i.setColumnSizing = (a) => i.options.onColumnSizingChange == null ? void 0 : i.options.onColumnSizingChange(a), i.setColumnSizingInfo = (a) => i.options.onColumnSizingInfoChange == null ? void 0 : i.options.onColumnSizingInfoChange(a), i.resetColumnSizing = (a) => {
      var s;
      i.setColumnSizing(a ? {} : (s = i.initialState.columnSizing) != null ? s : {});
    }, i.resetHeaderSizeInfo = (a) => {
      var s;
      i.setColumnSizingInfo(a ? Jf() : (s = i.initialState.columnSizingInfo) != null ? s : Jf());
    }, i.getTotalSize = () => {
      var a, s;
      return (a = (s = i.getHeaderGroups()[0]) == null ? void 0 : s.headers.reduce((o, d) => o + d.getSize(), 0)) != null ? a : 0;
    }, i.getLeftTotalSize = () => {
      var a, s;
      return (a = (s = i.getLeftHeaderGroups()[0]) == null ? void 0 : s.headers.reduce((o, d) => o + d.getSize(), 0)) != null ? a : 0;
    }, i.getCenterTotalSize = () => {
      var a, s;
      return (a = (s = i.getCenterHeaderGroups()[0]) == null ? void 0 : s.headers.reduce((o, d) => o + d.getSize(), 0)) != null ? a : 0;
    }, i.getRightTotalSize = () => {
      var a, s;
      return (a = (s = i.getRightHeaderGroups()[0]) == null ? void 0 : s.headers.reduce((o, d) => o + d.getSize(), 0)) != null ? a : 0;
    };
  }
};
let xc = null;
function D1() {
  if (typeof xc == "boolean") return xc;
  let i = !1;
  try {
    const a = {
      get passive() {
        return i = !0, !1;
      }
    }, s = () => {
    };
    window.addEventListener("test", s, a), window.removeEventListener("test", s);
  } catch {
    i = !1;
  }
  return xc = i, xc;
}
function Wf(i) {
  return i.type === "touchstart";
}
const z1 = {
  getInitialState: (i) => ({
    columnVisibility: {},
    ...i
  }),
  getDefaultOptions: (i) => ({
    onColumnVisibilityChange: gi("columnVisibility", i)
  }),
  createColumn: (i, a) => {
    i.toggleVisibility = (s) => {
      i.getCanHide() && a.setColumnVisibility((o) => ({
        ...o,
        [i.id]: s ?? !i.getIsVisible()
      }));
    }, i.getIsVisible = () => {
      var s, o;
      const d = i.columns;
      return (s = d.length ? d.some((f) => f.getIsVisible()) : (o = a.getState().columnVisibility) == null ? void 0 : o[i.id]) != null ? s : !0;
    }, i.getCanHide = () => {
      var s, o;
      return ((s = i.columnDef.enableHiding) != null ? s : !0) && ((o = a.options.enableHiding) != null ? o : !0);
    }, i.getToggleVisibilityHandler = () => (s) => {
      i.toggleVisibility == null || i.toggleVisibility(s.target.checked);
    };
  },
  createRow: (i, a) => {
    i._getAllVisibleCells = Ce(() => [i.getAllCells(), a.getState().columnVisibility], (s) => s.filter((o) => o.column.getIsVisible()), je(a.options, "debugRows")), i.getVisibleCells = Ce(() => [i.getLeftVisibleCells(), i.getCenterVisibleCells(), i.getRightVisibleCells()], (s, o, d) => [...s, ...o, ...d], je(a.options, "debugRows"));
  },
  createTable: (i) => {
    const a = (s, o) => Ce(() => [o(), o().filter((d) => d.getIsVisible()).map((d) => d.id).join("_")], (d) => d.filter((f) => f.getIsVisible == null ? void 0 : f.getIsVisible()), je(i.options, "debugColumns"));
    i.getVisibleFlatColumns = a("getVisibleFlatColumns", () => i.getAllFlatColumns()), i.getVisibleLeafColumns = a("getVisibleLeafColumns", () => i.getAllLeafColumns()), i.getLeftVisibleLeafColumns = a("getLeftVisibleLeafColumns", () => i.getLeftLeafColumns()), i.getRightVisibleLeafColumns = a("getRightVisibleLeafColumns", () => i.getRightLeafColumns()), i.getCenterVisibleLeafColumns = a("getCenterVisibleLeafColumns", () => i.getCenterLeafColumns()), i.setColumnVisibility = (s) => i.options.onColumnVisibilityChange == null ? void 0 : i.options.onColumnVisibilityChange(s), i.resetColumnVisibility = (s) => {
      var o;
      i.setColumnVisibility(s ? {} : (o = i.initialState.columnVisibility) != null ? o : {});
    }, i.toggleAllColumnsVisible = (s) => {
      var o;
      s = (o = s) != null ? o : !i.getIsAllColumnsVisible(), i.setColumnVisibility(i.getAllLeafColumns().reduce((d, f) => ({
        ...d,
        [f.id]: s || !(f.getCanHide != null && f.getCanHide())
      }), {}));
    }, i.getIsAllColumnsVisible = () => !i.getAllLeafColumns().some((s) => !(s.getIsVisible != null && s.getIsVisible())), i.getIsSomeColumnsVisible = () => i.getAllLeafColumns().some((s) => s.getIsVisible == null ? void 0 : s.getIsVisible()), i.getToggleAllColumnsVisibilityHandler = () => (s) => {
      var o;
      i.toggleAllColumnsVisible((o = s.target) == null ? void 0 : o.checked);
    };
  }
};
function Ol(i, a) {
  return a ? a === "center" ? i.getCenterVisibleLeafColumns() : a === "left" ? i.getLeftVisibleLeafColumns() : i.getRightVisibleLeafColumns() : i.getVisibleLeafColumns();
}
const N1 = {
  createTable: (i) => {
    i._getGlobalFacetedRowModel = i.options.getFacetedRowModel && i.options.getFacetedRowModel(i, "__global__"), i.getGlobalFacetedRowModel = () => i.options.manualFiltering || !i._getGlobalFacetedRowModel ? i.getPreFilteredRowModel() : i._getGlobalFacetedRowModel(), i._getGlobalFacetedUniqueValues = i.options.getFacetedUniqueValues && i.options.getFacetedUniqueValues(i, "__global__"), i.getGlobalFacetedUniqueValues = () => i._getGlobalFacetedUniqueValues ? i._getGlobalFacetedUniqueValues() : /* @__PURE__ */ new Map(), i._getGlobalFacetedMinMaxValues = i.options.getFacetedMinMaxValues && i.options.getFacetedMinMaxValues(i, "__global__"), i.getGlobalFacetedMinMaxValues = () => {
      if (i._getGlobalFacetedMinMaxValues)
        return i._getGlobalFacetedMinMaxValues();
    };
  }
}, O1 = {
  getInitialState: (i) => ({
    globalFilter: void 0,
    ...i
  }),
  getDefaultOptions: (i) => ({
    onGlobalFilterChange: gi("globalFilter", i),
    globalFilterFn: "auto",
    getColumnCanGlobalFilter: (a) => {
      var s;
      const o = (s = i.getCoreRowModel().flatRows[0]) == null || (s = s._getAllCellsByColumnId()[a.id]) == null ? void 0 : s.getValue();
      return typeof o == "string" || typeof o == "number";
    }
  }),
  createColumn: (i, a) => {
    i.getCanGlobalFilter = () => {
      var s, o, d, f;
      return ((s = i.columnDef.enableGlobalFilter) != null ? s : !0) && ((o = a.options.enableGlobalFilter) != null ? o : !0) && ((d = a.options.enableFilters) != null ? d : !0) && ((f = a.options.getColumnCanGlobalFilter == null ? void 0 : a.options.getColumnCanGlobalFilter(i)) != null ? f : !0) && !!i.accessorFn;
    };
  },
  createTable: (i) => {
    i.getGlobalAutoFilterFn = () => En.includesString, i.getGlobalFilterFn = () => {
      var a, s;
      const {
        globalFilterFn: o
      } = i.options;
      return iu(o) ? o : o === "auto" ? i.getGlobalAutoFilterFn() : (a = (s = i.options.filterFns) == null ? void 0 : s[o]) != null ? a : En[o];
    }, i.setGlobalFilter = (a) => {
      i.options.onGlobalFilterChange == null || i.options.onGlobalFilterChange(a);
    }, i.resetGlobalFilter = (a) => {
      i.setGlobalFilter(a ? void 0 : i.initialState.globalFilter);
    };
  }
}, M1 = {
  getInitialState: (i) => ({
    expanded: {},
    ...i
  }),
  getDefaultOptions: (i) => ({
    onExpandedChange: gi("expanded", i),
    paginateExpandedRows: !0
  }),
  createTable: (i) => {
    let a = !1, s = !1;
    i._autoResetExpanded = () => {
      var o, d;
      if (!a) {
        i._queue(() => {
          a = !0;
        });
        return;
      }
      if ((o = (d = i.options.autoResetAll) != null ? d : i.options.autoResetExpanded) != null ? o : !i.options.manualExpanding) {
        if (s) return;
        s = !0, i._queue(() => {
          i.resetExpanded(), s = !1;
        });
      }
    }, i.setExpanded = (o) => i.options.onExpandedChange == null ? void 0 : i.options.onExpandedChange(o), i.toggleAllRowsExpanded = (o) => {
      o ?? !i.getIsAllRowsExpanded() ? i.setExpanded(!0) : i.setExpanded({});
    }, i.resetExpanded = (o) => {
      var d, f;
      i.setExpanded(o ? {} : (d = (f = i.initialState) == null ? void 0 : f.expanded) != null ? d : {});
    }, i.getCanSomeRowsExpand = () => i.getPrePaginationRowModel().flatRows.some((o) => o.getCanExpand()), i.getToggleAllRowsExpandedHandler = () => (o) => {
      o.persist == null || o.persist(), i.toggleAllRowsExpanded();
    }, i.getIsSomeRowsExpanded = () => {
      const o = i.getState().expanded;
      return o === !0 || Object.values(o).some(Boolean);
    }, i.getIsAllRowsExpanded = () => {
      const o = i.getState().expanded;
      return typeof o == "boolean" ? o === !0 : !(!Object.keys(o).length || i.getRowModel().flatRows.some((d) => !d.getIsExpanded()));
    }, i.getExpandedDepth = () => {
      let o = 0;
      return (i.getState().expanded === !0 ? Object.keys(i.getRowModel().rowsById) : Object.keys(i.getState().expanded)).forEach((f) => {
        const m = f.split(".");
        o = Math.max(o, m.length);
      }), o;
    }, i.getPreExpandedRowModel = () => i.getSortedRowModel(), i.getExpandedRowModel = () => (!i._getExpandedRowModel && i.options.getExpandedRowModel && (i._getExpandedRowModel = i.options.getExpandedRowModel(i)), i.options.manualExpanding || !i._getExpandedRowModel ? i.getPreExpandedRowModel() : i._getExpandedRowModel());
  },
  createRow: (i, a) => {
    i.toggleExpanded = (s) => {
      a.setExpanded((o) => {
        var d;
        const f = o === !0 ? !0 : !!(o != null && o[i.id]);
        let m = {};
        if (o === !0 ? Object.keys(a.getRowModel().rowsById).forEach((h) => {
          m[h] = !0;
        }) : m = o, s = (d = s) != null ? d : !f, !f && s)
          return {
            ...m,
            [i.id]: !0
          };
        if (f && !s) {
          const {
            [i.id]: h,
            ...y
          } = m;
          return y;
        }
        return o;
      });
    }, i.getIsExpanded = () => {
      var s;
      const o = a.getState().expanded;
      return !!((s = a.options.getIsRowExpanded == null ? void 0 : a.options.getIsRowExpanded(i)) != null ? s : o === !0 || o != null && o[i.id]);
    }, i.getCanExpand = () => {
      var s, o, d;
      return (s = a.options.getRowCanExpand == null ? void 0 : a.options.getRowCanExpand(i)) != null ? s : ((o = a.options.enableExpanding) != null ? o : !0) && !!((d = i.subRows) != null && d.length);
    }, i.getIsAllParentsExpanded = () => {
      let s = !0, o = i;
      for (; s && o.parentId; )
        o = a.getRow(o.parentId, !0), s = o.getIsExpanded();
      return s;
    }, i.getToggleExpandedHandler = () => {
      const s = i.getCanExpand();
      return () => {
        s && i.toggleExpanded();
      };
    };
  }
}, _p = 0, Cp = 10, ep = () => ({
  pageIndex: _p,
  pageSize: Cp
}), k1 = {
  getInitialState: (i) => ({
    ...i,
    pagination: {
      ...ep(),
      ...i == null ? void 0 : i.pagination
    }
  }),
  getDefaultOptions: (i) => ({
    onPaginationChange: gi("pagination", i)
  }),
  createTable: (i) => {
    let a = !1, s = !1;
    i._autoResetPageIndex = () => {
      var o, d;
      if (!a) {
        i._queue(() => {
          a = !0;
        });
        return;
      }
      if ((o = (d = i.options.autoResetAll) != null ? d : i.options.autoResetPageIndex) != null ? o : !i.options.manualPagination) {
        if (s) return;
        s = !0, i._queue(() => {
          i.resetPageIndex(), s = !1;
        });
      }
    }, i.setPagination = (o) => {
      const d = (f) => xa(o, f);
      return i.options.onPaginationChange == null ? void 0 : i.options.onPaginationChange(d);
    }, i.resetPagination = (o) => {
      var d;
      i.setPagination(o ? ep() : (d = i.initialState.pagination) != null ? d : ep());
    }, i.setPageIndex = (o) => {
      i.setPagination((d) => {
        let f = xa(o, d.pageIndex);
        const m = typeof i.options.pageCount > "u" || i.options.pageCount === -1 ? Number.MAX_SAFE_INTEGER : i.options.pageCount - 1;
        return f = Math.max(0, Math.min(f, m)), {
          ...d,
          pageIndex: f
        };
      });
    }, i.resetPageIndex = (o) => {
      var d, f;
      i.setPageIndex(o ? _p : (d = (f = i.initialState) == null || (f = f.pagination) == null ? void 0 : f.pageIndex) != null ? d : _p);
    }, i.resetPageSize = (o) => {
      var d, f;
      i.setPageSize(o ? Cp : (d = (f = i.initialState) == null || (f = f.pagination) == null ? void 0 : f.pageSize) != null ? d : Cp);
    }, i.setPageSize = (o) => {
      i.setPagination((d) => {
        const f = Math.max(1, xa(o, d.pageSize)), m = d.pageSize * d.pageIndex, h = Math.floor(m / f);
        return {
          ...d,
          pageIndex: h,
          pageSize: f
        };
      });
    }, i.setPageCount = (o) => i.setPagination((d) => {
      var f;
      let m = xa(o, (f = i.options.pageCount) != null ? f : -1);
      return typeof m == "number" && (m = Math.max(-1, m)), {
        ...d,
        pageCount: m
      };
    }), i.getPageOptions = Ce(() => [i.getPageCount()], (o) => {
      let d = [];
      return o && o > 0 && (d = [...new Array(o)].fill(null).map((f, m) => m)), d;
    }, je(i.options, "debugTable")), i.getCanPreviousPage = () => i.getState().pagination.pageIndex > 0, i.getCanNextPage = () => {
      const {
        pageIndex: o
      } = i.getState().pagination, d = i.getPageCount();
      return d === -1 ? !0 : d === 0 ? !1 : o < d - 1;
    }, i.previousPage = () => i.setPageIndex((o) => o - 1), i.nextPage = () => i.setPageIndex((o) => o + 1), i.firstPage = () => i.setPageIndex(0), i.lastPage = () => i.setPageIndex(i.getPageCount() - 1), i.getPrePaginationRowModel = () => i.getExpandedRowModel(), i.getPaginationRowModel = () => (!i._getPaginationRowModel && i.options.getPaginationRowModel && (i._getPaginationRowModel = i.options.getPaginationRowModel(i)), i.options.manualPagination || !i._getPaginationRowModel ? i.getPrePaginationRowModel() : i._getPaginationRowModel()), i.getPageCount = () => {
      var o;
      return (o = i.options.pageCount) != null ? o : Math.ceil(i.getRowCount() / i.getState().pagination.pageSize);
    }, i.getRowCount = () => {
      var o;
      return (o = i.options.rowCount) != null ? o : i.getPrePaginationRowModel().rows.length;
    };
  }
}, tp = () => ({
  top: [],
  bottom: []
}), H1 = {
  getInitialState: (i) => ({
    rowPinning: tp(),
    ...i
  }),
  getDefaultOptions: (i) => ({
    onRowPinningChange: gi("rowPinning", i)
  }),
  createRow: (i, a) => {
    i.pin = (s, o, d) => {
      const f = o ? i.getLeafRows().map((y) => {
        let {
          id: b
        } = y;
        return b;
      }) : [], m = d ? i.getParentRows().map((y) => {
        let {
          id: b
        } = y;
        return b;
      }) : [], h = /* @__PURE__ */ new Set([...m, i.id, ...f]);
      a.setRowPinning((y) => {
        var b, _;
        if (s === "bottom") {
          var x, C;
          return {
            top: ((x = y == null ? void 0 : y.top) != null ? x : []).filter((w) => !(h != null && h.has(w))),
            bottom: [...((C = y == null ? void 0 : y.bottom) != null ? C : []).filter((w) => !(h != null && h.has(w))), ...Array.from(h)]
          };
        }
        if (s === "top") {
          var R, z;
          return {
            top: [...((R = y == null ? void 0 : y.top) != null ? R : []).filter((w) => !(h != null && h.has(w))), ...Array.from(h)],
            bottom: ((z = y == null ? void 0 : y.bottom) != null ? z : []).filter((w) => !(h != null && h.has(w)))
          };
        }
        return {
          top: ((b = y == null ? void 0 : y.top) != null ? b : []).filter((w) => !(h != null && h.has(w))),
          bottom: ((_ = y == null ? void 0 : y.bottom) != null ? _ : []).filter((w) => !(h != null && h.has(w)))
        };
      });
    }, i.getCanPin = () => {
      var s;
      const {
        enableRowPinning: o,
        enablePinning: d
      } = a.options;
      return typeof o == "function" ? o(i) : (s = o ?? d) != null ? s : !0;
    }, i.getIsPinned = () => {
      const s = [i.id], {
        top: o,
        bottom: d
      } = a.getState().rowPinning, f = s.some((h) => o == null ? void 0 : o.includes(h)), m = s.some((h) => d == null ? void 0 : d.includes(h));
      return f ? "top" : m ? "bottom" : !1;
    }, i.getPinnedIndex = () => {
      var s, o;
      const d = i.getIsPinned();
      if (!d) return -1;
      const f = (s = d === "top" ? a.getTopRows() : a.getBottomRows()) == null ? void 0 : s.map((m) => {
        let {
          id: h
        } = m;
        return h;
      });
      return (o = f == null ? void 0 : f.indexOf(i.id)) != null ? o : -1;
    };
  },
  createTable: (i) => {
    i.setRowPinning = (a) => i.options.onRowPinningChange == null ? void 0 : i.options.onRowPinningChange(a), i.resetRowPinning = (a) => {
      var s, o;
      return i.setRowPinning(a ? tp() : (s = (o = i.initialState) == null ? void 0 : o.rowPinning) != null ? s : tp());
    }, i.getIsSomeRowsPinned = (a) => {
      var s;
      const o = i.getState().rowPinning;
      if (!a) {
        var d, f;
        return !!((d = o.top) != null && d.length || (f = o.bottom) != null && f.length);
      }
      return !!((s = o[a]) != null && s.length);
    }, i._getPinnedRows = (a, s, o) => {
      var d;
      return ((d = i.options.keepPinnedRows) == null || d ? (
        //get all rows that are pinned even if they would not be otherwise visible
        //account for expanded parent rows, but not pagination or filtering
        (s ?? []).map((m) => {
          const h = i.getRow(m, !0);
          return h.getIsAllParentsExpanded() ? h : null;
        })
      ) : (
        //else get only visible rows that are pinned
        (s ?? []).map((m) => a.find((h) => h.id === m))
      )).filter(Boolean).map((m) => ({
        ...m,
        position: o
      }));
    }, i.getTopRows = Ce(() => [i.getRowModel().rows, i.getState().rowPinning.top], (a, s) => i._getPinnedRows(a, s, "top"), je(i.options, "debugRows")), i.getBottomRows = Ce(() => [i.getRowModel().rows, i.getState().rowPinning.bottom], (a, s) => i._getPinnedRows(a, s, "bottom"), je(i.options, "debugRows")), i.getCenterRows = Ce(() => [i.getRowModel().rows, i.getState().rowPinning.top, i.getState().rowPinning.bottom], (a, s, o) => {
      const d = /* @__PURE__ */ new Set([...s ?? [], ...o ?? []]);
      return a.filter((f) => !d.has(f.id));
    }, je(i.options, "debugRows"));
  }
}, U1 = {
  getInitialState: (i) => ({
    rowSelection: {},
    ...i
  }),
  getDefaultOptions: (i) => ({
    onRowSelectionChange: gi("rowSelection", i),
    enableRowSelection: !0,
    enableMultiRowSelection: !0,
    enableSubRowSelection: !0
    // enableGroupingRowSelection: false,
    // isAdditiveSelectEvent: (e: unknown) => !!e.metaKey,
    // isInclusiveSelectEvent: (e: unknown) => !!e.shiftKey,
  }),
  createTable: (i) => {
    i.setRowSelection = (a) => i.options.onRowSelectionChange == null ? void 0 : i.options.onRowSelectionChange(a), i.resetRowSelection = (a) => {
      var s;
      return i.setRowSelection(a ? {} : (s = i.initialState.rowSelection) != null ? s : {});
    }, i.toggleAllRowsSelected = (a) => {
      i.setRowSelection((s) => {
        a = typeof a < "u" ? a : !i.getIsAllRowsSelected();
        const o = {
          ...s
        }, d = i.getPreGroupedRowModel().flatRows;
        return a ? d.forEach((f) => {
          f.getCanSelect() && (o[f.id] = !0);
        }) : d.forEach((f) => {
          delete o[f.id];
        }), o;
      });
    }, i.toggleAllPageRowsSelected = (a) => i.setRowSelection((s) => {
      const o = typeof a < "u" ? a : !i.getIsAllPageRowsSelected(), d = {
        ...s
      };
      return i.getRowModel().rows.forEach((f) => {
        jp(d, f.id, o, !0, i);
      }), d;
    }), i.getPreSelectedRowModel = () => i.getCoreRowModel(), i.getSelectedRowModel = Ce(() => [i.getState().rowSelection, i.getCoreRowModel()], (a, s) => Object.keys(a).length ? ip(i, s) : {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, je(i.options, "debugTable")), i.getFilteredSelectedRowModel = Ce(() => [i.getState().rowSelection, i.getFilteredRowModel()], (a, s) => Object.keys(a).length ? ip(i, s) : {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, je(i.options, "debugTable")), i.getGroupedSelectedRowModel = Ce(() => [i.getState().rowSelection, i.getSortedRowModel()], (a, s) => Object.keys(a).length ? ip(i, s) : {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, je(i.options, "debugTable")), i.getIsAllRowsSelected = () => {
      const a = i.getFilteredRowModel().flatRows, {
        rowSelection: s
      } = i.getState();
      let o = !!(a.length && Object.keys(s).length);
      return o && a.some((d) => d.getCanSelect() && !s[d.id]) && (o = !1), o;
    }, i.getIsAllPageRowsSelected = () => {
      const a = i.getPaginationRowModel().flatRows.filter((d) => d.getCanSelect()), {
        rowSelection: s
      } = i.getState();
      let o = !!a.length;
      return o && a.some((d) => !s[d.id]) && (o = !1), o;
    }, i.getIsSomeRowsSelected = () => {
      var a;
      const s = Object.keys((a = i.getState().rowSelection) != null ? a : {}).length;
      return s > 0 && s < i.getFilteredRowModel().flatRows.length;
    }, i.getIsSomePageRowsSelected = () => {
      const a = i.getPaginationRowModel().flatRows;
      return i.getIsAllPageRowsSelected() ? !1 : a.filter((s) => s.getCanSelect()).some((s) => s.getIsSelected() || s.getIsSomeSelected());
    }, i.getToggleAllRowsSelectedHandler = () => (a) => {
      i.toggleAllRowsSelected(a.target.checked);
    }, i.getToggleAllPageRowsSelectedHandler = () => (a) => {
      i.toggleAllPageRowsSelected(a.target.checked);
    };
  },
  createRow: (i, a) => {
    i.toggleSelected = (s, o) => {
      const d = i.getIsSelected();
      a.setRowSelection((f) => {
        var m;
        if (s = typeof s < "u" ? s : !d, i.getCanSelect() && d === s)
          return f;
        const h = {
          ...f
        };
        return jp(h, i.id, s, (m = o == null ? void 0 : o.selectChildren) != null ? m : !0, a), h;
      });
    }, i.getIsSelected = () => {
      const {
        rowSelection: s
      } = a.getState();
      return am(i, s);
    }, i.getIsSomeSelected = () => {
      const {
        rowSelection: s
      } = a.getState();
      return wp(i, s) === "some";
    }, i.getIsAllSubRowsSelected = () => {
      const {
        rowSelection: s
      } = a.getState();
      return wp(i, s) === "all";
    }, i.getCanSelect = () => {
      var s;
      return typeof a.options.enableRowSelection == "function" ? a.options.enableRowSelection(i) : (s = a.options.enableRowSelection) != null ? s : !0;
    }, i.getCanSelectSubRows = () => {
      var s;
      return typeof a.options.enableSubRowSelection == "function" ? a.options.enableSubRowSelection(i) : (s = a.options.enableSubRowSelection) != null ? s : !0;
    }, i.getCanMultiSelect = () => {
      var s;
      return typeof a.options.enableMultiRowSelection == "function" ? a.options.enableMultiRowSelection(i) : (s = a.options.enableMultiRowSelection) != null ? s : !0;
    }, i.getToggleSelectedHandler = () => {
      const s = i.getCanSelect();
      return (o) => {
        var d;
        s && i.toggleSelected((d = o.target) == null ? void 0 : d.checked);
      };
    };
  }
}, jp = (i, a, s, o, d) => {
  var f;
  const m = d.getRow(a, !0);
  s ? (m.getCanMultiSelect() || Object.keys(i).forEach((h) => delete i[h]), m.getCanSelect() && (i[a] = !0)) : delete i[a], o && (f = m.subRows) != null && f.length && m.getCanSelectSubRows() && m.subRows.forEach((h) => jp(i, h.id, s, o, d));
};
function ip(i, a) {
  const s = i.getState().rowSelection, o = [], d = {}, f = function(m, h) {
    return m.map((y) => {
      var b;
      const _ = am(y, s);
      if (_ && (o.push(y), d[y.id] = y), (b = y.subRows) != null && b.length && (y = {
        ...y,
        subRows: f(y.subRows)
      }), _)
        return y;
    }).filter(Boolean);
  };
  return {
    rows: f(a.rows),
    flatRows: o,
    rowsById: d
  };
}
function am(i, a) {
  var s;
  return (s = a[i.id]) != null ? s : !1;
}
function wp(i, a, s) {
  var o;
  if (!((o = i.subRows) != null && o.length)) return !1;
  let d = !0, f = !1;
  return i.subRows.forEach((m) => {
    if (!(f && !d) && (m.getCanSelect() && (am(m, a) ? f = !0 : d = !1), m.subRows && m.subRows.length)) {
      const h = wp(m, a);
      h === "all" ? f = !0 : (h === "some" && (f = !0), d = !1);
    }
  }), d ? "all" : f ? "some" : !1;
}
const Rp = /([0-9]+)/gm, I1 = (i, a, s) => xb(Ca(i.getValue(s)).toLowerCase(), Ca(a.getValue(s)).toLowerCase()), L1 = (i, a, s) => xb(Ca(i.getValue(s)), Ca(a.getValue(s))), P1 = (i, a, s) => rm(Ca(i.getValue(s)).toLowerCase(), Ca(a.getValue(s)).toLowerCase()), B1 = (i, a, s) => rm(Ca(i.getValue(s)), Ca(a.getValue(s))), V1 = (i, a, s) => {
  const o = i.getValue(s), d = a.getValue(s);
  return o > d ? 1 : o < d ? -1 : 0;
}, F1 = (i, a, s) => rm(i.getValue(s), a.getValue(s));
function rm(i, a) {
  return i === a ? 0 : i > a ? 1 : -1;
}
function Ca(i) {
  return typeof i == "number" ? isNaN(i) || i === 1 / 0 || i === -1 / 0 ? "" : String(i) : typeof i == "string" ? i : "";
}
function xb(i, a) {
  const s = i.split(Rp).filter(Boolean), o = a.split(Rp).filter(Boolean);
  for (; s.length && o.length; ) {
    const d = s.shift(), f = o.shift(), m = parseInt(d, 10), h = parseInt(f, 10), y = [m, h].sort();
    if (isNaN(y[0])) {
      if (d > f)
        return 1;
      if (f > d)
        return -1;
      continue;
    }
    if (isNaN(y[1]))
      return isNaN(m) ? -1 : 1;
    if (m > h)
      return 1;
    if (h > m)
      return -1;
  }
  return s.length - o.length;
}
const wl = {
  alphanumeric: I1,
  alphanumericCaseSensitive: L1,
  text: P1,
  textCaseSensitive: B1,
  datetime: V1,
  basic: F1
}, q1 = {
  getInitialState: (i) => ({
    sorting: [],
    ...i
  }),
  getDefaultColumnDef: () => ({
    sortingFn: "auto",
    sortUndefined: 1
  }),
  getDefaultOptions: (i) => ({
    onSortingChange: gi("sorting", i),
    isMultiSortEvent: (a) => a.shiftKey
  }),
  createColumn: (i, a) => {
    i.getAutoSortingFn = () => {
      const s = a.getFilteredRowModel().flatRows.slice(10);
      let o = !1;
      for (const d of s) {
        const f = d == null ? void 0 : d.getValue(i.id);
        if (Object.prototype.toString.call(f) === "[object Date]")
          return wl.datetime;
        if (typeof f == "string" && (o = !0, f.split(Rp).length > 1))
          return wl.alphanumeric;
      }
      return o ? wl.text : wl.basic;
    }, i.getAutoSortDir = () => {
      const s = a.getFilteredRowModel().flatRows[0];
      return typeof (s == null ? void 0 : s.getValue(i.id)) == "string" ? "asc" : "desc";
    }, i.getSortingFn = () => {
      var s, o;
      if (!i)
        throw new Error();
      return iu(i.columnDef.sortingFn) ? i.columnDef.sortingFn : i.columnDef.sortingFn === "auto" ? i.getAutoSortingFn() : (s = (o = a.options.sortingFns) == null ? void 0 : o[i.columnDef.sortingFn]) != null ? s : wl[i.columnDef.sortingFn];
    }, i.toggleSorting = (s, o) => {
      const d = i.getNextSortingOrder(), f = typeof s < "u" && s !== null;
      a.setSorting((m) => {
        const h = m == null ? void 0 : m.find((R) => R.id === i.id), y = m == null ? void 0 : m.findIndex((R) => R.id === i.id);
        let b = [], _, x = f ? s : d === "desc";
        if (m != null && m.length && i.getCanMultiSort() && o ? h ? _ = "toggle" : _ = "add" : m != null && m.length && y !== m.length - 1 ? _ = "replace" : h ? _ = "toggle" : _ = "replace", _ === "toggle" && (f || d || (_ = "remove")), _ === "add") {
          var C;
          b = [...m, {
            id: i.id,
            desc: x
          }], b.splice(0, b.length - ((C = a.options.maxMultiSortColCount) != null ? C : Number.MAX_SAFE_INTEGER));
        } else _ === "toggle" ? b = m.map((R) => R.id === i.id ? {
          ...R,
          desc: x
        } : R) : _ === "remove" ? b = m.filter((R) => R.id !== i.id) : b = [{
          id: i.id,
          desc: x
        }];
        return b;
      });
    }, i.getFirstSortDir = () => {
      var s, o;
      return ((s = (o = i.columnDef.sortDescFirst) != null ? o : a.options.sortDescFirst) != null ? s : i.getAutoSortDir() === "desc") ? "desc" : "asc";
    }, i.getNextSortingOrder = (s) => {
      var o, d;
      const f = i.getFirstSortDir(), m = i.getIsSorted();
      return m ? m !== f && ((o = a.options.enableSortingRemoval) == null || o) && // If enableSortRemove, enable in general
      (!(s && (d = a.options.enableMultiRemove) != null) || d) ? !1 : m === "desc" ? "asc" : "desc" : f;
    }, i.getCanSort = () => {
      var s, o;
      return ((s = i.columnDef.enableSorting) != null ? s : !0) && ((o = a.options.enableSorting) != null ? o : !0) && !!i.accessorFn;
    }, i.getCanMultiSort = () => {
      var s, o;
      return (s = (o = i.columnDef.enableMultiSort) != null ? o : a.options.enableMultiSort) != null ? s : !!i.accessorFn;
    }, i.getIsSorted = () => {
      var s;
      const o = (s = a.getState().sorting) == null ? void 0 : s.find((d) => d.id === i.id);
      return o ? o.desc ? "desc" : "asc" : !1;
    }, i.getSortIndex = () => {
      var s, o;
      return (s = (o = a.getState().sorting) == null ? void 0 : o.findIndex((d) => d.id === i.id)) != null ? s : -1;
    }, i.clearSorting = () => {
      a.setSorting((s) => s != null && s.length ? s.filter((o) => o.id !== i.id) : []);
    }, i.getToggleSortingHandler = () => {
      const s = i.getCanSort();
      return (o) => {
        s && (o.persist == null || o.persist(), i.toggleSorting == null || i.toggleSorting(void 0, i.getCanMultiSort() ? a.options.isMultiSortEvent == null ? void 0 : a.options.isMultiSortEvent(o) : !1));
      };
    };
  },
  createTable: (i) => {
    i.setSorting = (a) => i.options.onSortingChange == null ? void 0 : i.options.onSortingChange(a), i.resetSorting = (a) => {
      var s, o;
      i.setSorting(a ? [] : (s = (o = i.initialState) == null ? void 0 : o.sorting) != null ? s : []);
    }, i.getPreSortedRowModel = () => i.getGroupedRowModel(), i.getSortedRowModel = () => (!i._getSortedRowModel && i.options.getSortedRowModel && (i._getSortedRowModel = i.options.getSortedRowModel(i)), i.options.manualSorting || !i._getSortedRowModel ? i.getPreSortedRowModel() : i._getSortedRowModel());
  }
}, G1 = [
  d1,
  z1,
  R1,
  A1,
  p1,
  m1,
  N1,
  //depends on ColumnFaceting
  O1,
  //depends on ColumnFiltering
  q1,
  j1,
  //depends on RowSorting
  M1,
  k1,
  H1,
  U1,
  T1
];
function K1(i) {
  var a, s;
  const o = [...G1, ...(a = i._features) != null ? a : []];
  let d = {
    _features: o
  };
  const f = d._features.reduce((C, R) => Object.assign(C, R.getDefaultOptions == null ? void 0 : R.getDefaultOptions(d)), {}), m = (C) => d.options.mergeOptions ? d.options.mergeOptions(f, C) : {
    ...f,
    ...C
  };
  let y = {
    ...{},
    ...(s = i.initialState) != null ? s : {}
  };
  d._features.forEach((C) => {
    var R;
    y = (R = C.getInitialState == null ? void 0 : C.getInitialState(y)) != null ? R : y;
  });
  const b = [];
  let _ = !1;
  const x = {
    _features: o,
    options: {
      ...f,
      ...i
    },
    initialState: y,
    _queue: (C) => {
      b.push(C), _ || (_ = !0, Promise.resolve().then(() => {
        for (; b.length; )
          b.shift()();
        _ = !1;
      }).catch((R) => setTimeout(() => {
        throw R;
      })));
    },
    reset: () => {
      d.setState(d.initialState);
    },
    setOptions: (C) => {
      const R = xa(C, d.options);
      d.options = m(R);
    },
    getState: () => d.options.state,
    setState: (C) => {
      d.options.onStateChange == null || d.options.onStateChange(C);
    },
    _getRowId: (C, R, z) => {
      var w;
      return (w = d.options.getRowId == null ? void 0 : d.options.getRowId(C, R, z)) != null ? w : `${z ? [z.id, R].join(".") : R}`;
    },
    getCoreRowModel: () => (d._getCoreRowModel || (d._getCoreRowModel = d.options.getCoreRowModel(d)), d._getCoreRowModel()),
    // The final calls start at the bottom of the model,
    // expanded rows, which then work their way up
    getRowModel: () => d.getPaginationRowModel(),
    //in next version, we should just pass in the row model as the optional 2nd arg
    getRow: (C, R) => {
      let z = (R ? d.getPrePaginationRowModel() : d.getRowModel()).rowsById[C];
      if (!z && (z = d.getCoreRowModel().rowsById[C], !z))
        throw new Error();
      return z;
    },
    _getDefaultColumnDef: Ce(() => [d.options.defaultColumn], (C) => {
      var R;
      return C = (R = C) != null ? R : {}, {
        header: (z) => {
          const w = z.header.column.columnDef;
          return w.accessorKey ? w.accessorKey : w.accessorFn ? w.id : null;
        },
        // footer: props => props.header.column.id,
        cell: (z) => {
          var w, H;
          return (w = (H = z.renderValue()) == null || H.toString == null ? void 0 : H.toString()) != null ? w : null;
        },
        ...d._features.reduce((z, w) => Object.assign(z, w.getDefaultColumnDef == null ? void 0 : w.getDefaultColumnDef()), {}),
        ...C
      };
    }, je(i, "debugColumns")),
    _getColumnDefs: () => d.options.columns,
    getAllColumns: Ce(() => [d._getColumnDefs()], (C) => {
      const R = function(z, w, H) {
        return H === void 0 && (H = 0), z.map((A) => {
          const I = u1(d, A, H, w), O = A;
          return I.columns = O.columns ? R(O.columns, I, H + 1) : [], I;
        });
      };
      return R(C);
    }, je(i, "debugColumns")),
    getAllFlatColumns: Ce(() => [d.getAllColumns()], (C) => C.flatMap((R) => R.getFlatColumns()), je(i, "debugColumns")),
    _getAllFlatColumnsById: Ce(() => [d.getAllFlatColumns()], (C) => C.reduce((R, z) => (R[z.id] = z, R), {}), je(i, "debugColumns")),
    getAllLeafColumns: Ce(() => [d.getAllColumns(), d._getOrderColumnsFn()], (C, R) => {
      let z = C.flatMap((w) => w.getLeafColumns());
      return R(z);
    }, je(i, "debugColumns")),
    getColumn: (C) => d._getAllFlatColumnsById()[C]
  };
  Object.assign(d, x);
  for (let C = 0; C < d._features.length; C++) {
    const R = d._features[C];
    R == null || R.createTable == null || R.createTable(d);
  }
  return d;
}
function lr() {
  return (i) => Ce(() => [i.options.data], (a) => {
    const s = {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, o = function(d, f, m) {
      f === void 0 && (f = 0);
      const h = [];
      for (let b = 0; b < d.length; b++) {
        const _ = f1(i, i._getRowId(d[b], b, m), d[b], b, f, void 0, m == null ? void 0 : m.id);
        if (s.flatRows.push(_), s.rowsById[_.id] = _, h.push(_), i.options.getSubRows) {
          var y;
          _.originalSubRows = i.options.getSubRows(d[b], b), (y = _.originalSubRows) != null && y.length && (_.subRows = o(_.originalSubRows, f + 1, _));
        }
      }
      return h;
    };
    return s.rows = o(a), s;
  }, je(i.options, "debugTable", "getRowModel", () => i._autoResetPageIndex()));
}
/**
   * react-table
   *
   * Copyright (c) TanStack
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE.md file in the root directory of this source tree.
   *
   * @license MIT
   */
function ii(i, a) {
  return i ? $1(i) ? /* @__PURE__ */ g.createElement(i, a) : i : null;
}
function $1(i) {
  return Y1(i) || typeof i == "function" || X1(i);
}
function Y1(i) {
  return typeof i == "function" && (() => {
    const a = Object.getPrototypeOf(i);
    return a.prototype && a.prototype.isReactComponent;
  })();
}
function X1(i) {
  return typeof i == "object" && typeof i.$$typeof == "symbol" && ["react.memo", "react.forward_ref"].includes(i.$$typeof.description);
}
function or(i) {
  const a = {
    state: {},
    // Dummy state
    onStateChange: () => {
    },
    // noop
    renderFallbackValue: null,
    ...i
  }, [s] = g.useState(() => ({
    current: K1(a)
  })), [o, d] = g.useState(() => s.current.initialState);
  return s.current.setOptions((f) => ({
    ...f,
    ...i,
    state: {
      ...o,
      ...i.state
    },
    // Similarly, we'll maintain both our internal state and any user-provided
    // state.
    onStateChange: (m) => {
      d(m), i.onStateChange == null || i.onStateChange(m);
    }
  })), s.current;
}
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Z1 = (i) => i.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(), bb = (...i) => i.filter((a, s, o) => !!a && a.trim() !== "" && o.indexOf(a) === s).join(" ").trim();
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
var Q1 = {
  xmlns: "http://www.w3.org/2000/svg",
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round"
};
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const J1 = g.forwardRef(
  ({
    color: i = "currentColor",
    size: a = 24,
    strokeWidth: s = 2,
    absoluteStrokeWidth: o,
    className: d = "",
    children: f,
    iconNode: m,
    ...h
  }, y) => g.createElement(
    "svg",
    {
      ref: y,
      ...Q1,
      width: a,
      height: a,
      stroke: i,
      strokeWidth: o ? Number(s) * 24 / Number(a) : s,
      className: bb("lucide", d),
      ...h
    },
    [
      ...m.map(([b, _]) => g.createElement(b, _)),
      ...Array.isArray(f) ? f : [f]
    ]
  )
);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const at = (i, a) => {
  const s = g.forwardRef(
    ({ className: o, ...d }, f) => g.createElement(J1, {
      ref: f,
      iconNode: a,
      className: bb(`lucide-${Z1(i)}`, o),
      ...d
    })
  );
  return s.displayName = `${i}`, s;
};
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const W1 = at("Bot", [
  ["path", { d: "M12 8V4H8", key: "hb8ula" }],
  ["rect", { width: "16", height: "12", x: "4", y: "8", rx: "2", key: "enze0r" }],
  ["path", { d: "M2 14h2", key: "vft8re" }],
  ["path", { d: "M20 14h2", key: "4cs60a" }],
  ["path", { d: "M15 13v2", key: "1xurst" }],
  ["path", { d: "M9 13v2", key: "rq6x2g" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Sb = at("Building2", [
  ["path", { d: "M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z", key: "1b4qmf" }],
  ["path", { d: "M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2", key: "i71pzd" }],
  ["path", { d: "M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2", key: "10jefs" }],
  ["path", { d: "M10 6h4", key: "1itunk" }],
  ["path", { d: "M10 10h4", key: "tcdvrf" }],
  ["path", { d: "M10 14h4", key: "kelpxr" }],
  ["path", { d: "M10 18h4", key: "1ulq68" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const nu = at("ChevronLeft", [
  ["path", { d: "m15 18-6-6 6-6", key: "1wnfg3" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const au = at("ChevronRight", [
  ["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const cr = at("CircleCheck", [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["path", { d: "m9 12 2 2 4-4", key: "dzmm74" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ej = at("ClipboardCheck", [
  ["rect", { width: "8", height: "4", x: "8", y: "2", rx: "1", ry: "1", key: "tgr4d6" }],
  [
    "path",
    {
      d: "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2",
      key: "116196"
    }
  ],
  ["path", { d: "m9 14 2 2 4-4", key: "df797q" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const tj = at("Columns3", [
  ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }],
  ["path", { d: "M9 3v18", key: "fh3hqa" }],
  ["path", { d: "M15 3v18", key: "14nvp0" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const _b = at("Copy", [
  ["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2", key: "17jyea" }],
  ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2", key: "zix9uf" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ij = at("Earth", [
  ["path", { d: "M21.54 15H17a2 2 0 0 0-2 2v4.54", key: "1djwo0" }],
  [
    "path",
    {
      d: "M7 3.34V5a3 3 0 0 0 3 3a2 2 0 0 1 2 2c0 1.1.9 2 2 2a2 2 0 0 0 2-2c0-1.1.9-2 2-2h3.17",
      key: "1tzkfa"
    }
  ],
  ["path", { d: "M11 21.95V18a2 2 0 0 0-2-2a2 2 0 0 1-2-2v-1a2 2 0 0 0-2-2H2.05", key: "14pb5j" }],
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const bs = at("Ellipsis", [
  ["circle", { cx: "12", cy: "12", r: "1", key: "41hilf" }],
  ["circle", { cx: "19", cy: "12", r: "1", key: "1wjl8i" }],
  ["circle", { cx: "5", cy: "12", r: "1", key: "1pcz8c" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const nj = at("Eye", [
  [
    "path",
    {
      d: "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",
      key: "1nclc0"
    }
  ],
  ["circle", { cx: "12", cy: "12", r: "3", key: "1v7zrd" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const sm = at("Fingerprint", [
  ["path", { d: "M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4", key: "1nerag" }],
  ["path", { d: "M14 13.12c0 2.38 0 6.38-1 8.88", key: "o46ks0" }],
  ["path", { d: "M17.29 21.02c.12-.6.43-2.3.5-3.02", key: "ptglia" }],
  ["path", { d: "M2 12a10 10 0 0 1 18-6", key: "ydlgp0" }],
  ["path", { d: "M2 16h.01", key: "1gqxmh" }],
  ["path", { d: "M21.8 16c.2-2 .131-5.354 0-6", key: "drycrb" }],
  ["path", { d: "M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2", key: "1tidbn" }],
  ["path", { d: "M8.65 22c.21-.66.45-1.32.57-2", key: "13wd9y" }],
  ["path", { d: "M9 6.8a6 6 0 0 1 9 5.2v2", key: "1fr1j5" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ux = at("Info", [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["path", { d: "M12 16v-4", key: "1dtifu" }],
  ["path", { d: "M12 8h.01", key: "e9boi3" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Ss = at("KeyRound", [
  [
    "path",
    {
      d: "M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z",
      key: "1s6t7t"
    }
  ],
  ["circle", { cx: "16.5", cy: "7.5", r: ".5", fill: "currentColor", key: "w0ekpg" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const lm = at("MailPlus", [
  ["path", { d: "M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h8", key: "12jkf8" }],
  ["path", { d: "m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7", key: "1ocrg3" }],
  ["path", { d: "M19 16v6", key: "tddt3s" }],
  ["path", { d: "M16 19h6", key: "xwg31i" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const aj = at("Network", [
  ["rect", { x: "16", y: "16", width: "6", height: "6", rx: "1", key: "4q2zg0" }],
  ["rect", { x: "2", y: "16", width: "6", height: "6", rx: "1", key: "8cvhb9" }],
  ["rect", { x: "9", y: "2", width: "6", height: "6", rx: "1", key: "1egb70" }],
  ["path", { d: "M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3", key: "1jsf9p" }],
  ["path", { d: "M12 12V8", key: "2874zd" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const om = at("Pencil", [
  [
    "path",
    {
      d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z",
      key: "1a8usu"
    }
  ],
  ["path", { d: "m15 5 4 4", key: "1mk7zo" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Bi = at("Plus", [
  ["path", { d: "M5 12h14", key: "1ays0h" }],
  ["path", { d: "M12 5v14", key: "s699le" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ur = at("RefreshCw", [
  ["path", { d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8", key: "v9h5vc" }],
  ["path", { d: "M21 3v5h-5", key: "1q7to0" }],
  ["path", { d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16", key: "3uifl3" }],
  ["path", { d: "M8 16H3v5", key: "1cv678" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const _s = at("Search", [
  ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }],
  ["path", { d: "m21 21-4.3-4.3", key: "1qie3q" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const rj = at("ShieldAlert", [
  [
    "path",
    {
      d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
      key: "oel41y"
    }
  ],
  ["path", { d: "M12 8v4", key: "1got3b" }],
  ["path", { d: "M12 16h.01", key: "1drbdi" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const $t = at("ShieldCheck", [
  [
    "path",
    {
      d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
      key: "oel41y"
    }
  ],
  ["path", { d: "m9 12 2 2 4-4", key: "dzmm74" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ru = at("Trash2", [
  ["path", { d: "M3 6h18", key: "d0wm0j" }],
  ["path", { d: "M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6", key: "4alrt4" }],
  ["path", { d: "M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2", key: "v07s0e" }],
  ["line", { x1: "10", x2: "10", y1: "11", y2: "17", key: "1uufr5" }],
  ["line", { x1: "14", x2: "14", y1: "11", y2: "17", key: "xtxkd" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const st = at("TriangleAlert", [
  [
    "path",
    {
      d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",
      key: "wmoenq"
    }
  ],
  ["path", { d: "M12 9v4", key: "juzpu7" }],
  ["path", { d: "M12 17h.01", key: "p32p05" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Qc = at("UserRound", [
  ["circle", { cx: "12", cy: "8", r: "5", key: "1hypcn" }],
  ["path", { d: "M20 21a8 8 0 0 0-16 0", key: "rfgkzh" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const sj = at("X", [
  ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
  ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
]), Je = "praxis-identity";
function lj(i) {
  if (!i || typeof i.locale != "string" || typeof i.hasCapability != "function" || typeof i.request != "function")
    throw new TypeError("Praxis Identity host contract is invalid");
}
const np = {
  read: "praxis_service_workload_key.read",
  create: "praxis_service_workload_key.create",
  revoke: "praxis_service_workload_key.revoke"
};
class ye extends Error {
  constructor(a, s) {
    super(s), this.status = a, this.code = s, this.name = "ApiFailure";
  }
}
const ap = "/praxis/management/service-workload-keys", oj = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/, cj = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,255}$/, dx = /^[a-z][a-z0-9_.:-]{0,127}$/, uj = /^[A-Za-z0-9_-]{43}$/;
class dj {
  constructor(a) {
    this.host = a;
  }
  async list(a) {
    const s = new URLSearchParams({ limit: "50" });
    a && s.set("after", a);
    const o = await this.host.request({
      audience: Je,
      path: `${ap}?${s.toString()}`,
      init: { method: "GET", headers: { Accept: "application/json" } }
    });
    return fj(await Ae(o));
  }
  async rotate(a) {
    const s = await this.host.request({
      audience: Je,
      path: ap,
      init: {
        method: "POST",
        headers: fx(a.idempotencyKey),
        body: JSON.stringify({
          application_key: a.applicationKey,
          source_key_id: a.sourceKeyId,
          key_id: a.keyId,
          public_key: a.publicKey,
          ...a.expiresAtMillis === void 0 ? {} : { expires_at_ms: a.expiresAtMillis },
          reason: a.reason,
          confirmation: "confirmed"
        })
      }
    }), o = await Ae(s), d = px(s), f = jb(o);
    return f.revision !== d && zn(), f;
  }
  async revoke(a) {
    const s = await this.host.request({
      audience: Je,
      path: `${ap}/${encodeURIComponent(a.applicationKey)}/${encodeURIComponent(a.keyId)}/revoke`,
      init: {
        method: "POST",
        headers: fx(a.idempotencyKey, a.expectedRevision),
        body: JSON.stringify({ reason: a.reason, confirmation: "confirmed" })
      }
    }), o = await Ae(s), d = px(s);
    (!ys(o) || !hs(o, ["application_key", "key_id", "status", "revision", "updated_at_ms"]) || o.application_key !== a.applicationKey || o.key_id !== a.keyId || o.status !== "revoked" || !su(o.revision) || o.revision !== d || !Pc(o.updated_at_ms)) && zn();
  }
}
function fx(i, a) {
  if (a !== void 0 && !su(a)) throw new ye(400, "invalid_request");
  return {
    Accept: "application/json",
    "Content-Type": "application/json",
    "Idempotency-Key": i,
    ...a === void 0 ? {} : { "If-Match": `"${a}"` }
  };
}
function px(i) {
  const a = i.headers.get("ETag");
  (a === null || !/^"[1-9][0-9]*"$/.test(a)) && zn();
  const s = a.slice(1, -1), o = Number(s);
  return (!su(o) || String(o) !== s) && zn(), o;
}
async function Ae(i, a = 64 * 1024) {
  var d, f;
  if (!i.ok) throw await Cb(i);
  if (((f = (d = i.headers.get("Content-Type")) == null ? void 0 : d.split(";", 1)[0]) == null ? void 0 : f.trim().toLowerCase()) !== "application/json") throw new ye(502, "invalid_response");
  const o = await cm(i, a);
  try {
    return JSON.parse(o);
  } catch {
    throw new ye(502, "invalid_response");
  }
}
async function Ml(i) {
  if (!i.ok) throw await Cb(i);
  if (i.status !== 204) throw new ye(502, "invalid_response");
  if (await cm(i, 1) !== "") throw new ye(502, "invalid_response");
}
async function Cb(i) {
  var s, o;
  let a = "request_failed";
  try {
    if (((o = (s = i.headers.get("Content-Type")) == null ? void 0 : s.split(";", 1)[0]) == null ? void 0 : o.trim().toLowerCase()) === "application/json") {
      const f = JSON.parse(await cm(i, 8192));
      ys(f) && wb(f.code, 1, 128) && (a = f.code);
    }
  } catch {
  }
  return new ye(i.status, a);
}
async function cm(i, a) {
  const s = Number(i.headers.get("Content-Length"));
  if (Number.isFinite(s) && s > a) throw new ye(502, "response_too_large");
  if (!i.body) return "";
  const o = i.body.getReader(), d = new TextDecoder();
  let f = 0, m = "";
  for (; ; ) {
    const { done: h, value: y } = await o.read();
    if (h) break;
    if (f += y.byteLength, f > a)
      throw await o.cancel(), new ye(502, "response_too_large");
    m += d.decode(y, { stream: !0 });
  }
  return m + d.decode();
}
function fj(i) {
  (!ys(i) || !(hs(i, ["items"]) || hs(i, ["items", "next_cursor"])) || !Array.isArray(i.items) || i.items.length > 50) && zn();
  const a = i.next_cursor;
  return a !== void 0 && !wb(a, 1, 512) && zn(), { items: i.items.map(jb), ...a === void 0 ? {} : { nextCursor: a } };
}
function jb(i) {
  ys(i) || zn();
  const a = i.status, s = i.permissions, o = ["application_key", "subject_id", "key_id", "public_key_thumbprint", "authorization_revision", "permissions", "status", "revision", "created_at_ms", "updated_at_ms", ...i.expires_at_ms === void 0 ? [] : ["expires_at_ms"]];
  return (!hs(i, o) || !Lc(i.application_key) || !Lc(i.subject_id) || !Lc(i.key_id) || typeof i.public_key_thumbprint != "string" || !uj.test(i.public_key_thumbprint) || typeof i.authorization_revision != "string" || !cj.test(i.authorization_revision) || a !== "active" && a !== "revoked" || !su(i.revision) || !Array.isArray(s) || s.length > 128 || !Pc(i.created_at_ms) || !Pc(i.updated_at_ms) || i.updated_at_ms < i.created_at_ms || i.expires_at_ms !== void 0 && !Pc(i.expires_at_ms)) && zn(), {
    applicationKey: i.application_key,
    subjectId: i.subject_id,
    keyId: i.key_id,
    publicKeyThumbprint: i.public_key_thumbprint,
    authorizationRevision: i.authorization_revision,
    permissions: s.map(pj),
    status: a,
    revision: i.revision,
    createdAtMillis: i.created_at_ms,
    updatedAtMillis: i.updated_at_ms,
    ...i.expires_at_ms === void 0 ? {} : { expiresAtMillis: i.expires_at_ms }
  };
}
function pj(i) {
  return (!ys(i) || !hs(i, ["audience", "grant"]) || !Lc(i.audience) || !ys(i.grant) || !hs(i.grant, ["resource", "action"]) || typeof i.grant.resource != "string" || !dx.test(i.grant.resource) || typeof i.grant.action != "string" || !dx.test(i.grant.action)) && zn(), { audience: i.audience, grant: { resource: i.grant.resource, action: i.grant.action } };
}
function Lc(i) {
  return typeof i == "string" && oj.test(i);
}
function wb(i, a, s) {
  return typeof i == "string" && i.length >= a && i.length <= s && !/[\u0000\r\n]/.test(i);
}
function Pc(i) {
  return typeof i == "number" && Number.isSafeInteger(i) && i > 0;
}
function su(i) {
  return typeof i == "number" && Number.isSafeInteger(i) && i > 0;
}
function hs(i, a) {
  return Object.keys(i).length === a.length && a.every((o) => Object.prototype.hasOwnProperty.call(i, o));
}
function ys(i) {
  return typeof i == "object" && i !== null && !Array.isArray(i);
}
function zn() {
  throw new ye(502, "invalid_response");
}
const bc = {
  reports: "identity.access.reports",
  reviews: "identity.access_reviews.list",
  create: "identity.access_reviews.create",
  decide: "identity.access_review_items.decide"
}, Sc = "/praxis/management/access-policy", ln = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
function mj(i) {
  const a = (s, o) => i.request({ audience: Je, path: s, init: o });
  return {
    async report(s) {
      const o = await a(`${Sc}/report`, { method: "GET", headers: { Accept: "application/json" }, signal: s });
      return gj(await Ae(o, 2 * 1024 * 1024));
    },
    async reviews(s, o) {
      const d = s === "all" ? "" : `?${new URLSearchParams({ status: s }).toString()}`, f = await a(`${Sc}/reviews${d}`, { method: "GET", headers: { Accept: "application/json" }, signal: o }), m = await Ae(f, 2 * 1024 * 1024);
      return (!nr(m) || !Jc(m, ["items", "total"]) || !Array.isArray(m.items) || m.items.length > 1e3 || m.total !== m.items.length) && Et(), { items: m.items.map(gx), total: m.total };
    },
    async create(s) {
      if (!Bc(s.periodStart) || !Bc(s.periodEnd) || !Bc(s.dueAt) || s.periodStart >= s.periodEnd || s.dueAt < s.periodEnd) throw new ye(400, "invalid_request");
      const o = await a(`${Sc}/reviews`, {
        method: "POST",
        headers: mx(),
        body: JSON.stringify({ period_start: _c(s.periodStart), period_end: _c(s.periodEnd), due_at: _c(s.dueAt) })
      });
      return gx(await Ae(o, 2 * 1024 * 1024));
    },
    async decide(s, o) {
      var h;
      if (!ln.test(s) || !vj(o)) throw new ye(400, "invalid_request");
      const d = o.decision !== "keep", f = await a(`${Sc}/review-items/${encodeURIComponent(s)}/decision`, {
        method: "POST",
        headers: mx(o.reason.trim(), d),
        body: JSON.stringify({
          decision: o.decision,
          reason: o.reason.trim(),
          expected_version: o.expectedVersion,
          ...o.decision === "reduce_scope" ? { replacement_role_id: ((h = o.replacementRoleId) == null ? void 0 : h.trim()) ?? "" } : {},
          ...o.decision === "set_expiry" && o.expiresAt !== void 0 ? { expires_at: _c(o.expiresAt) } : {}
        })
      }), m = await Ae(f, 512 * 1024);
      return (!nr(m) || !Jc(m, ["item", "replayed"]) || typeof m.replayed != "boolean") && Et(), { item: Rb(m.item), replayed: m.replayed };
    }
  };
}
function mx(i, a = !1) {
  return new Headers({
    Accept: "application/json",
    "Content-Type": "application/json",
    "Idempotency-Key": `praxis-identity_access-review_${crypto.randomUUID()}`,
    ...i ? { "X-Operation-Reason": i } : {},
    ...a ? { "X-Operation-Confirmation": "confirmed" } : {}
  });
}
function gj(i) {
  return (!nr(i) || !Jc(i, ["orphan_permissions", "roles_without_members", "expired_entitlements", "unbound_assignments", "authorization_drift"]) || !Vc(i.orphan_permissions, 1e4) || !Vc(i.roles_without_members, 1e4) || !Vc(i.authorization_drift, 1e4) || !Array.isArray(i.expired_entitlements) || i.expired_entitlements.length > 1e4 || !Array.isArray(i.unbound_assignments) || i.unbound_assignments.length > 1e4) && Et(), {
    orphanPermissions: i.orphan_permissions,
    rolesWithoutMembers: i.roles_without_members,
    expiredEntitlements: i.expired_entitlements.map(hx),
    unboundAssignments: i.unbound_assignments.map(hx),
    authorizationDrift: i.authorization_drift
  };
}
function gx(i) {
  const a = ["review_id", "period_start", "period_end", "due_at", "status", "created_at", "updated_at", "items"];
  (!nr(i) || !Jc(i, a) || !ln.test(String(i.review_id ?? "")) || i.status !== "open" && i.status !== "completed" || !Array.isArray(i.items) || i.items.length > 5e4) && Et();
  const s = on(i.period_start), o = on(i.period_end), d = on(i.due_at);
  return (s >= o || d < o) && Et(), {
    reviewId: i.review_id,
    periodStart: s,
    periodEnd: o,
    dueAt: d,
    status: i.status,
    createdAt: on(i.created_at),
    updatedAt: on(i.updated_at),
    items: i.items.map(Rb)
  };
}
function Rb(i) {
  const a = ["review_item_id", "review_id", "user_id", "role_id", "role_key", "risk_level", "priority", "status", "version"], s = ["priority_reasons", "permission_states", "last_used_at", "decision", "replacement_role_id", "expires_at", "reason", "decided_at"];
  return (!nr(i) || !a.every((o) => Object.prototype.hasOwnProperty.call(i, o)) || !Object.keys(i).every((o) => a.includes(o) || s.includes(o)) || !ln.test(String(i.review_item_id ?? "")) || !ln.test(String(i.review_id ?? "")) || !ln.test(String(i.user_id ?? "")) || !ln.test(String(i.role_id ?? "")) || !ln.test(String(i.role_key ?? "")) || !["normal", "elevated", "privileged"].includes(String(i.risk_level)) || !["low", "medium", "high", "critical"].includes(String(i.priority)) || !["pending", "completed"].includes(String(i.status)) || !Number.isSafeInteger(i.version) || Number(i.version) < 1 || i.priority_reasons !== void 0 && !Vc(i.priority_reasons, 64) || i.permission_states !== void 0 && (!Array.isArray(i.permission_states) || i.permission_states.length > 5e3)) && Et(), i.decision !== void 0 && !["keep", "revoke", "reduce_scope", "set_expiry"].includes(String(i.decision)) && Et(), i.status === "pending" ? ["decision", "replacement_role_id", "expires_at", "reason", "decided_at"].some((o) => Object.prototype.hasOwnProperty.call(i, o)) && Et() : ((i.decision === void 0 || i.reason === void 0 || i.decided_at === void 0) && Et(), (i.decision === "keep" || i.decision === "revoke") && (i.replacement_role_id !== void 0 || i.expires_at !== void 0) && Et(), i.decision === "reduce_scope" && (i.replacement_role_id === void 0 || i.expires_at !== void 0) && Et(), i.decision === "set_expiry" && (i.replacement_role_id !== void 0 || i.expires_at === void 0) && Et()), {
    reviewItemId: i.review_item_id,
    reviewId: i.review_id,
    userId: i.user_id,
    roleId: i.role_id,
    roleKey: i.role_key,
    riskLevel: i.risk_level,
    priority: i.priority,
    priorityReasons: i.priority_reasons === void 0 ? [] : i.priority_reasons,
    permissionStates: i.permission_states === void 0 ? [] : i.permission_states.map(hj),
    status: i.status,
    version: i.version,
    ...i.last_used_at === void 0 ? {} : { lastUsedAt: on(i.last_used_at) },
    ...i.decision === void 0 ? {} : { decision: i.decision },
    ...i.replacement_role_id === void 0 ? {} : { replacementRoleId: Ap(i.replacement_role_id) },
    ...i.expires_at === void 0 ? {} : { expiresAt: on(i.expires_at) },
    ...i.reason === void 0 ? {} : { reason: kl(i.reason, 1, 2e3) },
    ...i.decided_at === void 0 ? {} : { decidedAt: on(i.decided_at) }
  };
}
function hj(i) {
  const a = ["permission_key", "state", "enabled"], s = ["definition_status", "source_owner"];
  return (!nr(i) || !a.every((o) => Object.prototype.hasOwnProperty.call(i, o)) || !Object.keys(i).every((o) => a.includes(o) || s.includes(o)) || !ln.test(String(i.permission_key ?? "")) || typeof i.enabled != "boolean") && Et(), {
    permissionKey: i.permission_key,
    state: kl(i.state, 1, 64),
    enabled: i.enabled,
    ...i.definition_status === void 0 ? {} : { definitionStatus: kl(i.definition_status, 1, 64) },
    ...i.source_owner === void 0 ? {} : { sourceOwner: kl(i.source_owner, 1, 128) }
  };
}
function hx(i) {
  const a = ["user_id", "role_id"], s = ["status", "valid_until", "expires_at"];
  return (!nr(i) || !a.every((o) => Object.prototype.hasOwnProperty.call(i, o)) || !Object.keys(i).every((o) => a.includes(o) || s.includes(o))) && Et(), {
    userId: Ap(i.user_id),
    roleId: Ap(i.role_id),
    ...i.status === void 0 ? {} : { status: kl(i.status, 1, 64) },
    ...i.valid_until === void 0 ? {} : { validUntil: on(i.valid_until) },
    ...i.expires_at === void 0 ? {} : { expiresAt: on(i.expires_at) }
  };
}
function _c(i) {
  return new Date(i).toISOString();
}
function on(i) {
  typeof i != "string" && Et();
  const a = Date.parse(i);
  return Number.isFinite(a) || Et(), a;
}
function Bc(i) {
  return Number.isSafeInteger(i) && i >= 0;
}
function yj(i) {
  const a = i.trim();
  return a.length >= 3 && a.length <= 2e3 && !/[\u0000\r\n<>]/.test(a);
}
function vj(i) {
  var a;
  if (!yj(i.reason) || !Number.isSafeInteger(i.expectedVersion) || i.expectedVersion < 1) return !1;
  switch (i.decision) {
    case "keep":
    case "revoke":
      return i.replacementRoleId === void 0 && i.expiresAt === void 0;
    case "reduce_scope":
      return i.expiresAt === void 0 && ln.test(((a = i.replacementRoleId) == null ? void 0 : a.trim()) ?? "");
    case "set_expiry":
      return i.replacementRoleId === void 0 && i.expiresAt !== void 0 && Bc(i.expiresAt) && i.expiresAt > Date.now();
    default:
      return !1;
  }
}
function Ap(i) {
  return ln.test(String(i ?? "")) || Et(), i;
}
function kl(i, a, s) {
  return (typeof i != "string" || i.length < a || i.length > s || /[\u0000\r\n<>]/.test(i)) && Et(), i;
}
function Vc(i, a) {
  return Array.isArray(i) && i.length <= a && i.every((s) => typeof s == "string" && s.length >= 1 && s.length <= 512 && !/[\u0000\r\n<>]/.test(s));
}
function nr(i) {
  return typeof i == "object" && i !== null && !Array.isArray(i);
}
function Jc(i, a) {
  return Object.keys(i).length === a.length && a.every((o) => Object.prototype.hasOwnProperty.call(i, o));
}
function Et() {
  throw new ye(502, "invalid_response");
}
var xj = Object.defineProperty, Di = (i, a) => xj(i, "name", { value: a, configurable: !0 });
// @__NO_SIDE_EFFECTS__
function bj(i, a) {
  const s = g.createContext(a);
  s.displayName = i + "Context";
  const o = /* @__PURE__ */ Di((f) => {
    const { children: m, ...h } = f, y = g.useMemo(() => h, Object.values(h));
    return /* @__PURE__ */ l.jsx(s.Provider, { value: y, children: m });
  }, "Provider");
  o.displayName = i + "Provider";
  function d(f, m = {}) {
    const { optional: h = !1 } = m, y = g.useContext(s);
    if (y) return y;
    if (a !== void 0) return a;
    if (!h)
      throw new Error(`\`${f}\` must be used within \`${i}\``);
  }
  return Di(d, "useContext"), [o, d];
}
Di(bj, "createContext");
// @__NO_SIDE_EFFECTS__
function um(i, a = []) {
  let s = [];
  function o(f, m) {
    const h = g.createContext(m);
    h.displayName = f + "Context";
    const y = s.length;
    s = [...s, m];
    const b = /* @__PURE__ */ Di((x) => {
      var A;
      const { scope: C, children: R, ...z } = x, w = ((A = C == null ? void 0 : C[i]) == null ? void 0 : A[y]) || h, H = g.useMemo(() => z, Object.values(z));
      return /* @__PURE__ */ l.jsx(w.Provider, { value: H, children: R });
    }, "Provider");
    b.displayName = f + "Provider";
    function _(x, C, R = {}) {
      var A;
      const { optional: z = !1 } = R, w = ((A = C == null ? void 0 : C[i]) == null ? void 0 : A[y]) || h, H = g.useContext(w);
      if (H) return H;
      if (m !== void 0) return m;
      if (!z)
        throw new Error(`\`${x}\` must be used within \`${f}\``);
    }
    return Di(_, "useContext"), [b, _];
  }
  Di(o, "createContext");
  const d = /* @__PURE__ */ Di(() => {
    const f = s.map((m) => g.createContext(m));
    return /* @__PURE__ */ Di(function(h) {
      const y = (h == null ? void 0 : h[i]) || f;
      return g.useMemo(
        () => ({ [`__scope${i}`]: { ...h, [i]: y } }),
        [h, y]
      );
    }, "useScope");
  }, "createScope");
  return d.scopeName = i, [o, Ab(d, ...a)];
}
Di(um, "createContextScope");
function Ab(...i) {
  const a = i[0];
  if (i.length === 1) return a;
  const s = /* @__PURE__ */ Di(() => {
    const o = i.map((d) => ({
      useScope: d(),
      scopeName: d.scopeName
    }));
    return /* @__PURE__ */ Di(function(f) {
      const m = o.reduce((h, { useScope: y, scopeName: b }) => {
        const x = y(f)[`__scope${b}`];
        return { ...h, ...x };
      }, {});
      return g.useMemo(() => ({ [`__scope${a.scopeName}`]: m }), [m]);
    }, "useComposedScopes");
  }, "createScope");
  return s.scopeName = a.scopeName, s;
}
Di(Ab, "composeContextScopes");
var Sj = Object.defineProperty, dm = (i, a) => Sj(i, "name", { value: a, configurable: !0 });
function Ep(i, a) {
  if (typeof i == "function")
    return i(a);
  i != null && (i.current = a);
}
dm(Ep, "setRef");
function Eb(...i) {
  return (a) => {
    let s = !1;
    const o = i.map((d) => {
      const f = Ep(d, a);
      return !s && typeof f == "function" && (s = !0), f;
    });
    if (s)
      return () => {
        for (let d = 0; d < o.length; d++) {
          const f = o[d];
          typeof f == "function" ? f() : Ep(i[d], null);
        }
      };
  };
}
dm(Eb, "composeRefs");
function On(...i) {
  return g.useCallback(Eb(...i), i);
}
dm(On, "useComposedRefs");
var Tb = !!(typeof window < "u" && window.document && window.document.createElement), _j = Object.defineProperty, Cs = (i, a) => _j(i, "name", { value: a, configurable: !0 });
function dn(i, a, { checkForDefaultPrevented: s = !0 } = {}) {
  return /* @__PURE__ */ Cs(function(d) {
    if (i == null || i(d), s === !1 || !d || !d.defaultPrevented)
      return a == null ? void 0 : a(d);
  }, "handleEvent");
}
Cs(dn, "composeEventHandlers");
function Cj(i) {
  var a;
  if (!Tb)
    throw new Error("Cannot access window outside of the DOM");
  return ((a = i == null ? void 0 : i.ownerDocument) == null ? void 0 : a.defaultView) ?? window;
}
Cs(Cj, "getOwnerWindow");
function Tp(i) {
  if (!Tb)
    throw new Error("Cannot access document outside of the DOM");
  return (i == null ? void 0 : i.ownerDocument) ?? document;
}
Cs(Tp, "getOwnerDocument");
function Db(i, a = !1) {
  const { activeElement: s } = Tp(i);
  if (!(s != null && s.nodeName))
    return null;
  if (zb(s) && s.contentDocument)
    return Db(s.contentDocument.body, a);
  if (a) {
    const o = s.getAttribute("aria-activedescendant");
    if (o) {
      const d = Tp(s).getElementById(o);
      if (d)
        return d;
    }
  }
  return s;
}
Cs(Db, "getActiveElement");
function zb(i) {
  return i.tagName === "IFRAME";
}
Cs(zb, "isFrame");
var Fi = globalThis != null && globalThis.document ? g.useLayoutEffect : () => {
}, jj = Object.defineProperty, wj = (i, a) => jj(i, "name", { value: a, configurable: !0 }), Rj = sr[" useId ".trim().toString()] || (() => {
}), Aj = 0;
function Wc(i) {
  const [a, s] = g.useState(Rj());
  return Fi(() => {
    i || s((o) => o ?? String(Aj++));
  }, [i]), i || (a ? `radix-${a}` : "");
}
wj(Wc, "useId");
var Ej = Object.defineProperty, Tj = (i, a) => Ej(i, "name", { value: a, configurable: !0 }), yx = sr[" useEffectEvent ".trim().toString()], vx = sr[" useInsertionEffect ".trim().toString()];
function Nb(i) {
  if (typeof yx == "function")
    return yx(i);
  const a = g.useRef(() => {
    throw new Error("Cannot call an event handler while rendering.");
  });
  return typeof vx == "function" ? vx(() => {
    a.current = i;
  }) : Fi(() => {
    a.current = i;
  }), g.useMemo(() => ((...s) => {
    var o;
    return (o = a.current) == null ? void 0 : o.call(a, ...s);
  }), []);
}
Tj(Nb, "useEffectEvent");
var Dj = Object.defineProperty, Bl = (i, a) => Dj(i, "name", { value: a, configurable: !0 }), zj = sr[" useInsertionEffect ".trim().toString()] || Fi;
function Ob({
  prop: i,
  defaultProp: a,
  onChange: s = /* @__PURE__ */ Bl(() => {
  }, "onChange"),
  caller: o
}) {
  const [d, f, m] = Mb({
    defaultProp: a,
    onChange: s
  }), h = i !== void 0, y = h ? i : d, b = g.useCallback(
    (_) => {
      var x;
      if (h) {
        const C = kb(_) ? _(i) : _;
        C !== i && ((x = m.current) == null || x.call(m, C));
      } else
        f(_);
    },
    [h, i, f, m]
  );
  return [y, b];
}
Bl(Ob, "useControllableState");
function Mb({
  defaultProp: i,
  onChange: a
}) {
  const [s, o] = g.useState(i), d = g.useRef(s), f = g.useRef(a);
  return zj(() => {
    f.current = a;
  }, [a]), g.useEffect(() => {
    var m;
    d.current !== s && ((m = f.current) == null || m.call(f, s), d.current = s);
  }, [s, d]), [s, o, f];
}
Bl(Mb, "useUncontrolledState");
function kb(i) {
  return typeof i == "function";
}
Bl(kb, "isFunction");
var xx = Symbol("RADIX:SYNC_STATE");
function Nj(i, a, s, o) {
  const { prop: d, defaultProp: f, onChange: m, caller: h } = a, y = d !== void 0, b = Nb(m), _ = [{ ...s, state: f }];
  o && _.push(o);
  const [x, C] = g.useReducer(
    (H, A) => {
      if (A.type === xx)
        return { ...H, state: A.state };
      const I = i(H, A);
      return y && !Object.is(I.state, H.state) && b(I.state), I;
    },
    ..._
  ), R = x.state, z = g.useRef(R);
  g.useEffect(() => {
    z.current !== R && (z.current = R, y || b(R));
  }, [R, z, y]);
  const w = g.useMemo(() => d !== void 0 ? { ...x, state: d } : x, [x, d]);
  return g.useEffect(() => {
    y && !Object.is(d, x.state) && C({ type: xx, state: d });
  }, [d, x.state, y]), [w, C];
}
Bl(Nj, "useControllableStateReducer");
var Hb = cb(), Oj = Object.defineProperty, Ub = (i, a) => Oj(i, "name", { value: a, configurable: !0 });
function Mj(i) {
  return !(!i || {}.toString.call(i) !== "[object Function]");
}
Ub(Mj, "isFunction");
function Ib(i) {
  return typeof i == "object" && i !== null && "then" in i;
}
Ub(Ib, "isPromiseLike");
var kj = Object.defineProperty, Lb = (i, a) => kj(i, "name", { value: a, configurable: !0 }), bx = sr[" use ".trim().toString()], Hj = Symbol.for("react.lazy");
function fm(i) {
  return i != null && typeof i == "object" && "$$typeof" in i && i.$$typeof === Hj && "_payload" in i && Ib(i._payload);
}
Lb(fm, "isLazyComponent");
function Pb(i) {
  let a = i;
  for (; fm(a) && typeof bx == "function"; )
    a = bx(a._payload);
  return a;
}
Lb(Pb, "useUnwrappedLazy");
var Uj = Object.defineProperty, fn = (i, a) => Uj(i, "name", { value: a, configurable: !0 }), Sx = sr[" use ".trim().toString()];
// @__NO_SIDE_EFFECTS__
function pm(i) {
  const a = g.forwardRef((s, o) => {
    let { children: d, ...f } = s, m = null, h = !1;
    const y = [];
    d = Pb(d), g.Children.forEach(d, (C) => {
      var R;
      if (qb(C)) {
        h = !0;
        const z = C;
        let w = "child" in z.props ? z.props.child : z.props.children;
        for (; fm(w) && typeof Sx == "function"; )
          w = Sx(w._payload);
        m = Lj(z, w), y.push((R = m == null ? void 0 : m.props) == null ? void 0 : R.children);
      } else
        y.push(C);
    }), m ? m = g.cloneElement(m, void 0, y) : (
      // A `Slottable` was found but it didn't resolve to a single element (e.g.
      // it wrapped multiple elements, text, or a render-prop `child` that
      // wasn't an element). Don't fall back to treating the `Slottable` wrapper
      // itself as the slot target — throw a descriptive error below instead.
      !h && g.Children.count(d) === 1 && g.isValidElement(d) && (m = d)
    );
    const b = m ? Fb(m) : void 0, _ = On(o, b);
    if (!m) {
      if (d || d === 0)
        throw new Error(
          h ? Bj(i) : Pj(i)
        );
      return d;
    }
    const x = Vb(f, m.props ?? {});
    return m.type !== g.Fragment && (x.ref = o ? _ : b), g.cloneElement(m, x);
  });
  return a.displayName = `${i}.Slot`, a;
}
fn(pm, "createSlot");
var Bb = Symbol.for("radix.slottable");
// @__NO_SIDE_EFFECTS__
function Ij(i) {
  const a = /* @__PURE__ */ fn((s) => "child" in s ? s.children(s.child) : s.children, "Slottable");
  return a.displayName = `${i}.Slottable`, a.__radixId = Bb, a;
}
fn(Ij, "createSlottable");
var Lj = /* @__PURE__ */ fn((i, a) => "child" in i.props ? g.isValidElement(a) ? g.cloneElement(a, void 0, i.props.children(a.props.children)) : null : g.isValidElement(a) ? a : null, "getSlottableElementFromSlottable");
function Vb(i, a) {
  const s = { ...a };
  for (const o in a) {
    const d = i[o], f = a[o];
    /^on[A-Z]/.test(o) ? d && f ? s[o] = (...h) => {
      const y = f(...h);
      return d(...h), y;
    } : d && (s[o] = d) : o === "style" ? s[o] = { ...d, ...f } : o === "className" ? s[o] = [d, f].filter(Boolean).join(" ") : o === "aria-describedby" && (s[o] = Gb(f, d));
  }
  return { ...i, ...s };
}
fn(Vb, "mergeProps");
function Fb(i) {
  var o, d;
  let a = (o = Object.getOwnPropertyDescriptor(i.props, "ref")) == null ? void 0 : o.get, s = a && "isReactWarning" in a && a.isReactWarning;
  return s ? i.ref : (a = (d = Object.getOwnPropertyDescriptor(i, "ref")) == null ? void 0 : d.get, s = a && "isReactWarning" in a && a.isReactWarning, s ? i.props.ref : i.props.ref || i.ref);
}
fn(Fb, "getElementRef");
function qb(i) {
  return g.isValidElement(i) && typeof i.type == "function" && "__radixId" in i.type && i.type.__radixId === Bb;
}
fn(qb, "isSlottable");
function Gb(...i) {
  const a = /* @__PURE__ */ new Set();
  for (const s of i)
    if (typeof s == "string")
      for (const o of String(s).trim().split(/\s+/))
        o && a.add(o);
  return a.size > 0 ? Array.from(a).join(" ") : void 0;
}
fn(Gb, "concatAriaDescribedby");
var Pj = /* @__PURE__ */ fn((i) => `${i} failed to slot onto its children. Expected a single React element child or \`Slottable\`.`, "createSlotError"), Bj = /* @__PURE__ */ fn((i) => `${i} failed to slot onto its \`Slottable\`. Expected \`Slottable\` to receive a single React element child.`, "createSlottableError"), Vj = Object.defineProperty, Fj = (i, a) => Vj(i, "name", { value: a, configurable: !0 }), qj = [
  "a",
  "button",
  "div",
  "form",
  "h2",
  "h3",
  "img",
  "input",
  "label",
  "li",
  "nav",
  "ol",
  "p",
  "select",
  "span",
  "svg",
  "ul"
], wa = qj.reduce((i, a) => {
  const s = /* @__PURE__ */ pm(`Primitive.${a}`), o = g.forwardRef((d, f) => {
    const { asChild: m, ...h } = d, y = m ? s : a;
    return typeof window < "u" && (window[Symbol.for("radix-ui")] = !0), /* @__PURE__ */ l.jsx(y, { ...h, ref: f });
  });
  return o.displayName = `Primitive.${a}`, { ...i, [a]: o };
}, {});
function Kb(i, a) {
  i && Hb.flushSync(() => i.dispatchEvent(a));
}
Fj(Kb, "dispatchDiscreteCustomEvent");
var Gj = Object.defineProperty, Kj = (i, a) => Gj(i, "name", { value: a, configurable: !0 }), _x = sr[" useInsertionEffect ".trim().toString()];
function vs(i) {
  const a = g.useRef(i);
  return typeof _x == "function" ? _x(() => {
    a.current = i;
  }) : Fi(() => {
    a.current = i;
  }), g.useMemo(() => ((...s) => {
    var o;
    return (o = a.current) == null ? void 0 : o.call(a, ...s);
  }), []);
}
Kj(vs, "useCallbackRef");
var $j = Object.defineProperty, _t = (i, a) => $j(i, "name", { value: a, configurable: !0 }), Dp = "dismissableLayer.update", Yj = "dismissableLayer.pointerDownOutside", Xj = "dismissableLayer.focusOutside", Cx, $b = g.createContext({
  layers: /* @__PURE__ */ new Set(),
  layersWithOutsidePointerEventsDisabled: /* @__PURE__ */ new Set(),
  branches: /* @__PURE__ */ new Set(),
  // Outside elements that belong to a layer's own dismiss affordance (eg, a
  // dialog overlay). Pressing them should dismiss the layer regardless of
  // whether or not they stop propagation.
  //
  // See https://github.com/radix-ui/primitives/issues/3346
  dismissableSurfaces: /* @__PURE__ */ new Set()
}), Zj = /* @__PURE__ */ g.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ _t(function(a, s) {
    const {
      disableOutsidePointerEvents: o = !1,
      deferPointerDownOutside: d = !1,
      onEscapeKeyDown: f,
      onPointerDownOutside: m,
      onFocusOutside: h,
      onInteractOutside: y,
      onDismiss: b,
      ..._
    } = a, x = g.useContext($b), [C, R] = g.useState(null), z = (C == null ? void 0 : C.ownerDocument) ?? (globalThis == null ? void 0 : globalThis.document), [, w] = g.useState({}), H = On(s, R), A = Array.from(x.layers), [I] = [
      ...x.layersWithOutsidePointerEventsDisabled
    ].slice(-1), O = I ? A.indexOf(I) : -1, X = C ? A.indexOf(C) : -1, T = x.layersWithOutsidePointerEventsDisabled.size > 0 || o, q = X >= O, P = g.useRef(!1), F = Xb(
      (oe) => {
        m == null || m(oe), y == null || y(oe), oe.defaultPrevented || b == null || b();
      },
      {
        ownerDocument: z,
        deferPointerDownOutside: d,
        isDeferredPointerDownOutsideRef: P,
        dismissableSurfaces: x.dismissableSurfaces,
        shouldHandlePointerDownOutside: g.useCallback(
          (oe) => {
            if (!(oe instanceof Node))
              return !1;
            const Se = [...x.branches].some(
              (Ee) => Ee.contains(oe)
            );
            return q && !Se;
          },
          [x.branches, q]
        )
      }
    ), ne = Zb((oe) => {
      if (d && P.current)
        return;
      const Se = oe.target;
      [...x.branches].some((we) => we.contains(Se)) || (h == null || h(oe), y == null || y(oe), oe.defaultPrevented || b == null || b());
    }, z), de = C ? X === A.length - 1 : !1, ve = vs((oe) => {
      oe.key === "Escape" && (oe.isComposing || oe.keyCode === 229 || (f == null || f(oe), !oe.defaultPrevented && b && (oe.preventDefault(), b())));
    });
    return g.useEffect(() => {
      if (de)
        return z.addEventListener("keydown", ve, { capture: !0 }), () => z.removeEventListener("keydown", ve, { capture: !0 });
    }, [z, de, ve]), g.useEffect(() => {
      if (C)
        return o && (x.layersWithOutsidePointerEventsDisabled.size === 0 && (Cx = z.body.style.pointerEvents, z.body.style.pointerEvents = "none"), x.layersWithOutsidePointerEventsDisabled.add(C)), x.layers.add(C), zp(), () => {
          o && (x.layersWithOutsidePointerEventsDisabled.delete(C), x.layersWithOutsidePointerEventsDisabled.size === 0 && (z.body.style.pointerEvents = Cx));
        };
    }, [C, z, o, x]), g.useEffect(() => () => {
      C && (x.layers.delete(C), x.layersWithOutsidePointerEventsDisabled.delete(C), zp());
    }, [C, x]), g.useEffect(() => {
      const oe = /* @__PURE__ */ _t(() => w({}), "handleUpdate");
      return document.addEventListener(Dp, oe), () => document.removeEventListener(Dp, oe);
    }, []), /* @__PURE__ */ l.jsx(
      wa.div,
      {
        ..._,
        ref: H,
        style: {
          pointerEvents: T ? q ? "auto" : "none" : void 0,
          ...a.style
        },
        onFocusCapture: dn(a.onFocusCapture, ne.onFocusCapture),
        onBlurCapture: dn(a.onBlurCapture, ne.onBlurCapture),
        onPointerDownCapture: dn(
          a.onPointerDownCapture,
          F.onPointerDownCapture
        )
      }
    );
  }, "DismissableLayer")
), jx = /* @__PURE__ */ _t(() => {
}, "NOOP_CLICK_LISTENER_FOR_IOS_SAFARI_TAPS");
function Yb() {
  const i = g.useContext($b), [a, s] = g.useState(null);
  return g.useEffect(() => {
    if (a)
      return i.dismissableSurfaces.add(a), a.addEventListener("click", jx), () => {
        i.dismissableSurfaces.delete(a), a.removeEventListener("click", jx);
      };
  }, [a, i.dismissableSurfaces]), s;
}
_t(Yb, "useDismissableLayerSurface");
var Qj = /* @__PURE__ */ _t(() => !0, "IS_TRUE");
function Xb(i, a) {
  const {
    ownerDocument: s = globalThis == null ? void 0 : globalThis.document,
    deferPointerDownOutside: o = !1,
    isDeferredPointerDownOutsideRef: d,
    dismissableSurfaces: f,
    shouldHandlePointerDownOutside: m = Qj
  } = a, h = vs(i), y = g.useRef(!1), b = g.useRef(!1), _ = g.useRef(/* @__PURE__ */ new Map()), x = g.useRef((C) => {
  });
  return g.useEffect(() => {
    let C = !0;
    const R = /* @__PURE__ */ new Set();
    function z() {
      b.current = !1, d.current = !1, _.current.clear();
    }
    _t(z, "resetOutsideInteraction");
    function w() {
      return Array.from(_.current.values()).some(Boolean);
    }
    _t(w, "isOutsideInteractionIntercepted");
    function H(T) {
      if (!b.current)
        return;
      const q = T.target;
      if (q instanceof Node && [...f].some((F) => F.contains(q)) || _.current.set(T.type, !0), T.type === "click") {
        const F = window.setTimeout(() => {
          R.delete(F), b.current && x.current(T);
        }, 0);
        R.add(F);
      }
    }
    _t(H, "handleInteractionCapture");
    function A(T) {
      b.current && _.current.set(T.type, !1);
    }
    _t(A, "handleInteractionBubble");
    const I = /* @__PURE__ */ _t((T) => {
      if (T.target && !y.current) {
        let q = function() {
          s.removeEventListener("click", x.current);
          const F = w();
          z(), F || mm(
            Yj,
            h,
            P,
            { discrete: !0 }
          );
        };
        if (_t(q, "handleAndDispatchPointerDownOutsideEvent"), !m(T.target)) {
          s.removeEventListener("click", x.current), z(), y.current = !1;
          return;
        }
        const P = { originalEvent: T };
        b.current = !0, d.current = o && T.button === 0, _.current.clear(), !o || T.button !== 0 ? q() : (s.removeEventListener("click", x.current), x.current = (F) => {
          if (F.isTrusted) {
            q();
            return;
          }
          queueMicrotask(() => {
            C && b.current && q();
          });
        }, s.addEventListener("click", x.current, { once: !0 }));
      } else
        s.removeEventListener("click", x.current), z();
      y.current = !1;
    }, "handlePointerDown"), O = [
      "pointerup",
      "mousedown",
      "mouseup",
      "touchstart",
      "touchend",
      "click"
    ];
    for (const T of O)
      s.addEventListener(T, H, !0), s.addEventListener(T, A);
    const X = window.setTimeout(() => {
      R.delete(X), s.addEventListener("pointerdown", I);
    }, 0);
    return R.add(X), () => {
      C = !1, z();
      for (const T of R)
        window.clearTimeout(T);
      s.removeEventListener("pointerdown", I), s.removeEventListener("click", x.current);
      for (const T of O)
        s.removeEventListener(T, H, !0), s.removeEventListener(T, A);
    };
  }, [
    s,
    h,
    o,
    d,
    f,
    m
  ]), {
    // ensures we check React component tree (not just DOM tree)
    onPointerDownCapture: /* @__PURE__ */ _t(() => y.current = !0, "onPointerDownCapture")
  };
}
_t(Xb, "usePointerDownOutside");
function Zb(i, a = globalThis == null ? void 0 : globalThis.document) {
  const s = vs(i), o = g.useRef(!1);
  return g.useEffect(() => {
    const d = /* @__PURE__ */ _t((f) => {
      f.target && !o.current && mm(Xj, s, { originalEvent: f }, {
        discrete: !1
      });
    }, "handleFocus");
    return a.addEventListener("focusin", d), () => a.removeEventListener("focusin", d);
  }, [a, s]), {
    onFocusCapture: /* @__PURE__ */ _t(() => o.current = !0, "onFocusCapture"),
    onBlurCapture: /* @__PURE__ */ _t(() => o.current = !1, "onBlurCapture")
  };
}
_t(Zb, "useFocusOutside");
function zp() {
  const i = new CustomEvent(Dp);
  document.dispatchEvent(i);
}
_t(zp, "dispatchUpdate");
function mm(i, a, s, { discrete: o }) {
  const d = s.originalEvent.target, f = new CustomEvent(i, { bubbles: !1, cancelable: !0, detail: s });
  a && d.addEventListener(i, a, { once: !0 }), o ? Kb(d, f) : d.dispatchEvent(f);
}
_t(mm, "handleAndDispatchCustomEvent");
var Jj = Object.defineProperty, bt = (i, a) => Jj(i, "name", { value: a, configurable: !0 }), rp = "focusScope.autoFocusOnMount", sp = "focusScope.autoFocusOnUnmount", wx = { bubbles: !1, cancelable: !0 }, Wj = /* @__PURE__ */ g.forwardRef(
  /* @__PURE__ */ bt(function(a, s) {
    const {
      loop: o = !1,
      trapped: d = !1,
      branches: f,
      onMountAutoFocus: m,
      onUnmountAutoFocus: h,
      ...y
    } = a, [b, _] = g.useState(null), x = vs(m), C = vs(h), R = g.useRef(null), z = On(s, _), w = g.useRef(f);
    g.useEffect(() => {
      w.current = f;
    });
    const H = g.useCallback(
      (O) => {
        if (!O)
          return !1;
        if (b != null && b.contains(O))
          return !0;
        const X = w.current;
        return X ? X.some((T) => T.contains(O)) : !1;
      },
      [b]
    ), A = g.useRef({
      paused: !1,
      pause() {
        this.paused = !0;
      },
      resume() {
        this.paused = !1;
      }
    }).current;
    g.useEffect(() => {
      if (!d)
        return;
      function O(P) {
        if (A.paused || !b)
          return;
        const F = P.target;
        H(F) ? R.current = F : Tn(R.current, { select: !0 });
      }
      bt(O, "handleFocusIn");
      function X(P) {
        if (A.paused || !b)
          return;
        const F = P.relatedTarget;
        F !== null && (H(F) || Tn(R.current, { select: !0 }));
      }
      bt(X, "handleFocusOut");
      function T(P) {
        if (document.activeElement === document.body && !H(R.current)) {
          for (const ne of P)
            if (ne.removedNodes.length > 0) {
              Tn(b);
              return;
            }
        }
      }
      bt(T, "handleMutations"), document.addEventListener("focusin", O), document.addEventListener("focusout", X);
      const q = new MutationObserver(T);
      return b && q.observe(b, { childList: !0, subtree: !0 }), () => {
        document.removeEventListener("focusin", O), document.removeEventListener("focusout", X), q.disconnect();
      };
    }, [d, b, A.paused, H]), g.useEffect(() => {
      if (b) {
        Rx.add(A);
        const O = document.activeElement;
        if (!b.contains(O)) {
          const T = new CustomEvent(rp, wx);
          b.addEventListener(rp, x), b.dispatchEvent(T), T.defaultPrevented || (e0(r0(gm(b)), { select: !0 }), document.activeElement === O && Tn(b));
        }
        return () => {
          b.removeEventListener(rp, x);
          const T = b.ownerDocument, q = CustomEvent;
          setTimeout(() => {
            const P = new q(sp, wx);
            b.addEventListener(sp, C), b.dispatchEvent(P), P.defaultPrevented || Tn(O ?? T.body, { select: !0 }), b.removeEventListener(sp, C), Rx.remove(A);
          }, 0);
        };
      }
    }, [b, x, C, A]);
    const I = g.useCallback(
      (O) => {
        if (!o && !d || A.paused || O.nativeEvent.isComposing || O.keyCode === 229)
          return;
        const X = O.key === "Tab" && !O.altKey && !O.ctrlKey && !O.metaKey, T = document.activeElement;
        if (X && T) {
          const q = O.currentTarget, [P, F] = t0(q);
          P && F ? !O.shiftKey && T === F ? (O.preventDefault(), o && Tn(P, { select: !0 })) : O.shiftKey && T === P && (O.preventDefault(), o && Tn(F, { select: !0 })) : T === q && O.preventDefault();
        }
      },
      [o, d, A.paused]
    );
    return /* @__PURE__ */ l.jsx(wa.div, { tabIndex: -1, ...y, ref: z, onKeyDown: I });
  }, "FocusScope")
), Qb = g.createContext(null);
function Jb({ registry: i, children: a }) {
  return i ? /* @__PURE__ */ l.jsx(Qb.Provider, { value: i, children: a }) : a;
}
bt(Jb, "FocusScopeBranchProvider");
function Wb() {
  const [i, a] = g.useState([]), s = g.useMemo(
    () => ({
      add: /* @__PURE__ */ bt((o) => a((d) => d.includes(o) ? d : [...d, o]), "add"),
      remove: /* @__PURE__ */ bt((o) => a((d) => d.filter((f) => f !== o)), "remove")
    }),
    []
  );
  return { nodes: i, registry: s };
}
bt(Wb, "useFocusScopeBranchRegistry");
function ew(i) {
  const a = g.useContext(Qb);
  g.useEffect(() => {
    if (!(!i || !a))
      return a.add(i), () => a.remove(i);
  }, [i, a]);
}
bt(ew, "useFocusScopeBranch");
function e0(i, { select: a = !1 } = {}) {
  const s = document.activeElement;
  for (const o of i)
    if (Tn(o, { select: a }), document.activeElement !== s) return;
}
bt(e0, "focusFirst");
function t0(i) {
  const a = gm(i), s = Np(a, i), o = Np(a.reverse(), i);
  return [s, o];
}
bt(t0, "getTabbableEdges");
function gm(i) {
  const a = [], o = i.ownerDocument.createTreeWalker(i, NodeFilter.SHOW_ELEMENT, {
    acceptNode: /* @__PURE__ */ bt((d) => {
      const f = d.tagName === "INPUT" && d.type === "hidden";
      return d.disabled || d.hidden || f ? NodeFilter.FILTER_SKIP : d.tabIndex >= 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
    }, "acceptNode")
  });
  for (; o.nextNode(); )
    a.push(o.currentNode);
  return a;
}
bt(gm, "getTabbableCandidates");
function Np(i, a) {
  const s = typeof a.checkVisibility == "function" && a.checkVisibility({ checkVisibilityCSS: !0 });
  for (const o of i)
    if (!(s ? !o.checkVisibility({ checkVisibilityCSS: !0 }) : i0(o, { upTo: a })))
      return o;
}
bt(Np, "findVisible");
function i0(i, { upTo: a }) {
  if (getComputedStyle(i).visibility === "hidden") return !0;
  for (; i; ) {
    if (a !== void 0 && i === a) return !1;
    if (getComputedStyle(i).display === "none") return !0;
    i = i.parentElement;
  }
  return !1;
}
bt(i0, "isHidden");
function n0(i) {
  return i.tagName === "INPUT" && typeof i.select == "function";
}
bt(n0, "isSelectableInput");
function Tn(i, { select: a = !1 } = {}) {
  if (i && i.focus) {
    const o = (i.ownerDocument ?? document).activeElement;
    i.focus({ preventScroll: !0 }), i !== o && n0(i) && a && i.select();
  }
}
bt(Tn, "focus");
var Rx = a0();
function a0() {
  let i = [];
  return {
    add(a) {
      const s = i[0];
      a !== s && (s == null || s.pause()), i = Op(i, a), i.unshift(a);
    },
    remove(a) {
      var s;
      i = Op(i, a), (s = i[0]) == null || s.resume();
    }
  };
}
bt(a0, "createFocusScopesStack");
function Op(i, a) {
  const s = [...i], o = s.indexOf(a);
  return o !== -1 && s.splice(o, 1), s;
}
bt(Op, "arrayRemove");
function r0(i) {
  return i.filter((a) => a.tagName !== "A");
}
bt(r0, "removeLinks");
var tw = Object.defineProperty, iw = (i, a) => tw(i, "name", { value: a, configurable: !0 }), nw = /* @__PURE__ */ g.forwardRef(
  /* @__PURE__ */ iw(function(a, s) {
    var y;
    const { container: o, ...d } = a, [f, m] = g.useState(!1);
    Fi(() => m(!0), []);
    const h = o || f && ((y = globalThis == null ? void 0 : globalThis.document) == null ? void 0 : y.body);
    return h ? Hb.createPortal(/* @__PURE__ */ l.jsx(wa.div, { ...d, ref: s }), h) : null;
  }, "Portal")
), aw = Object.defineProperty, Nn = (i, a) => aw(i, "name", { value: a, configurable: !0 });
function s0(i, a) {
  return g.useReducer((s, o) => a[s][o] ?? s, i);
}
Nn(s0, "useStateMachine");
var hm = /* @__PURE__ */ Nn((i) => {
  const { present: a, children: s } = i, o = l0(a), d = typeof s == "function" ? s({ present: o.isPresent }) : g.Children.only(s), f = o0(o.ref, c0(d));
  return typeof s == "function" || o.isPresent ? g.cloneElement(d, { ref: f }) : null;
}, "Presence");
function l0(i) {
  const [a, s] = g.useState(), o = g.useRef(null), d = g.useRef(i), f = g.useRef("none"), m = g.useRef(void 0), h = i ? "mounted" : "unmounted", [y, b] = s0(h, {
    mounted: {
      UNMOUNT: "unmounted",
      ANIMATION_OUT: "unmountSuspended"
    },
    unmountSuspended: {
      MOUNT: "mounted",
      ANIMATION_END: "unmounted"
    },
    unmounted: {
      MOUNT: "mounted"
    }
  });
  return g.useEffect(() => {
    y === "mounted" ? (f.current = m.current ?? us(o.current), m.current = void 0) : f.current = "none";
  }, [y]), Fi(() => {
    const _ = o.current, x = d.current;
    if (x !== i) {
      const R = f.current, z = us(_);
      i ? (m.current = z, b("MOUNT")) : z === "none" || (_ == null ? void 0 : _.display) === "none" ? b("UNMOUNT") : b(x && R !== z ? "ANIMATION_OUT" : "UNMOUNT"), d.current = i;
    }
  }, [i, b]), Fi(() => {
    if (a) {
      let _;
      const x = a.ownerDocument.defaultView ?? window, C = /* @__PURE__ */ Nn((z) => {
        const H = us(o.current).includes(CSS.escape(z.animationName));
        if (z.target === a && H && (b("ANIMATION_END"), !d.current)) {
          const A = a.style.animationFillMode;
          a.style.animationFillMode = "forwards", _ = x.setTimeout(() => {
            a.style.animationFillMode === "forwards" && (a.style.animationFillMode = A);
          });
        }
      }, "handleAnimationEnd"), R = /* @__PURE__ */ Nn((z) => {
        z.target === a && (f.current = us(o.current));
      }, "handleAnimationStart");
      return a.addEventListener("animationstart", R), a.addEventListener("animationcancel", C), a.addEventListener("animationend", C), () => {
        x.clearTimeout(_), a.removeEventListener("animationstart", R), a.removeEventListener("animationcancel", C), a.removeEventListener("animationend", C);
      };
    } else
      b("ANIMATION_END");
  }, [a, b]), {
    isPresent: ["mounted", "unmountSuspended"].includes(y),
    ref: g.useCallback((_) => {
      if (_) {
        const x = getComputedStyle(_);
        o.current = x, m.current = us(x);
      } else
        o.current = null;
      s(_);
    }, [])
  };
}
Nn(l0, "usePresence");
function Mp(i, a) {
  if (typeof i == "function")
    return i(a);
  i != null && (i.current = a);
}
Nn(Mp, "setRef");
function o0(...i) {
  const a = g.useRef(i);
  return a.current = i, g.useCallback((s) => {
    const o = a.current;
    let d = !1;
    const f = o.map((m) => {
      const h = Mp(m, s);
      return !d && typeof h == "function" && (d = !0), h;
    });
    if (d)
      return () => {
        for (let m = 0; m < f.length; m++) {
          const h = f[m];
          typeof h == "function" ? h() : Mp(o[m], null);
        }
      };
  }, []);
}
Nn(o0, "useStableComposedRefs");
function us(i) {
  return (i == null ? void 0 : i.animationName) || "none";
}
Nn(us, "getAnimationName");
function c0(i) {
  var o, d;
  let a = (o = Object.getOwnPropertyDescriptor(i.props, "ref")) == null ? void 0 : o.get, s = a && "isReactWarning" in a && a.isReactWarning;
  return s ? i.ref : (a = (d = Object.getOwnPropertyDescriptor(i, "ref")) == null ? void 0 : d.get, s = a && "isReactWarning" in a && a.isReactWarning, s ? i.props.ref : i.props.ref || i.ref);
}
Nn(c0, "getElementRef");
var rw = Object.defineProperty, ym = (i, a) => rw(i, "name", { value: a, configurable: !0 }), Cc = 0, an = null;
function sw(i) {
  return vm(), i.children;
}
ym(sw, "FocusGuards");
function vm() {
  g.useEffect(() => {
    an || (an = { start: kp(), end: kp() });
    const { start: i, end: a } = an;
    return document.body.firstElementChild !== i && document.body.insertAdjacentElement("afterbegin", i), document.body.lastElementChild !== a && document.body.insertAdjacentElement("beforeend", a), Cc++, () => {
      Cc === 1 && (an == null || an.start.remove(), an == null || an.end.remove(), an = null), Cc = Math.max(0, Cc - 1);
    };
  }, []);
}
ym(vm, "useFocusGuards");
function kp() {
  const i = document.createElement("span");
  return i.setAttribute("data-radix-focus-guard", ""), i.tabIndex = 0, i.style.outline = "none", i.style.opacity = "0", i.style.position = "fixed", i.style.pointerEvents = "none", i;
}
ym(kp, "createFocusGuard");
var cn = function() {
  return cn = Object.assign || function(a) {
    for (var s, o = 1, d = arguments.length; o < d; o++) {
      s = arguments[o];
      for (var f in s) Object.prototype.hasOwnProperty.call(s, f) && (a[f] = s[f]);
    }
    return a;
  }, cn.apply(this, arguments);
};
function u0(i, a) {
  var s = {};
  for (var o in i) Object.prototype.hasOwnProperty.call(i, o) && a.indexOf(o) < 0 && (s[o] = i[o]);
  if (i != null && typeof Object.getOwnPropertySymbols == "function")
    for (var d = 0, o = Object.getOwnPropertySymbols(i); d < o.length; d++)
      a.indexOf(o[d]) < 0 && Object.prototype.propertyIsEnumerable.call(i, o[d]) && (s[o[d]] = i[o[d]]);
  return s;
}
function lw(i, a, s) {
  if (s || arguments.length === 2) for (var o = 0, d = a.length, f; o < d; o++)
    (f || !(o in a)) && (f || (f = Array.prototype.slice.call(a, 0, o)), f[o] = a[o]);
  return i.concat(f || Array.prototype.slice.call(a));
}
var Fc = "right-scroll-bar-position", qc = "width-before-scroll-bar", ow = "with-scroll-bars-hidden", cw = "--removed-body-scroll-bar-size";
function lp(i, a) {
  return typeof i == "function" ? i(a) : i && (i.current = a), i;
}
function uw(i, a) {
  var s = g.useState(function() {
    return {
      // value
      value: i,
      // last callback
      callback: a,
      // "memoized" public interface
      facade: {
        get current() {
          return s.value;
        },
        set current(o) {
          var d = s.value;
          d !== o && (s.value = o, s.callback(o, d));
        }
      }
    };
  })[0];
  return s.callback = a, s.facade;
}
var dw = typeof window < "u" ? g.useLayoutEffect : g.useEffect, Ax = /* @__PURE__ */ new WeakMap();
function fw(i, a) {
  var s = uw(null, function(o) {
    return i.forEach(function(d) {
      return lp(d, o);
    });
  });
  return dw(function() {
    var o = Ax.get(s);
    if (o) {
      var d = new Set(o), f = new Set(i), m = s.current;
      d.forEach(function(h) {
        f.has(h) || lp(h, null);
      }), f.forEach(function(h) {
        d.has(h) || lp(h, m);
      });
    }
    Ax.set(s, i);
  }, [i]), s;
}
function pw(i) {
  return i;
}
function mw(i, a) {
  a === void 0 && (a = pw);
  var s = [], o = !1, d = {
    read: function() {
      if (o)
        throw new Error("Sidecar: could not `read` from an `assigned` medium. `read` could be used only with `useMedium`.");
      return s.length ? s[s.length - 1] : i;
    },
    useMedium: function(f) {
      var m = a(f, o);
      return s.push(m), function() {
        s = s.filter(function(h) {
          return h !== m;
        });
      };
    },
    assignSyncMedium: function(f) {
      for (o = !0; s.length; ) {
        var m = s;
        s = [], m.forEach(f);
      }
      s = {
        push: function(h) {
          return f(h);
        },
        filter: function() {
          return s;
        }
      };
    },
    assignMedium: function(f) {
      o = !0;
      var m = [];
      if (s.length) {
        var h = s;
        s = [], h.forEach(f), m = s;
      }
      var y = function() {
        var _ = m;
        m = [], _.forEach(f);
      }, b = function() {
        return Promise.resolve().then(y);
      };
      b(), s = {
        push: function(_) {
          m.push(_), b();
        },
        filter: function(_) {
          return m = m.filter(_), s;
        }
      };
    }
  };
  return d;
}
function gw(i) {
  i === void 0 && (i = {});
  var a = mw(null);
  return a.options = cn({ async: !0, ssr: !1 }, i), a;
}
var d0 = function(i) {
  var a = i.sideCar, s = u0(i, ["sideCar"]);
  if (!a)
    throw new Error("Sidecar: please provide `sideCar` property to import the right car");
  var o = a.read();
  if (!o)
    throw new Error("Sidecar medium not found");
  return g.createElement(o, cn({}, s));
};
d0.isSideCarExport = !0;
function hw(i, a) {
  return i.useMedium(a), d0;
}
var f0 = gw(), op = function() {
}, lu = g.forwardRef(function(i, a) {
  var s = g.useRef(null), o = g.useState({
    onScrollCapture: op,
    onWheelCapture: op,
    onTouchMoveCapture: op
  }), d = o[0], f = o[1], m = i.forwardProps, h = i.children, y = i.className, b = i.removeScrollBar, _ = i.enabled, x = i.shards, C = i.sideCar, R = i.noRelative, z = i.noIsolation, w = i.inert, H = i.allowPinchZoom, A = i.as, I = A === void 0 ? "div" : A, O = i.gapMode, X = u0(i, ["forwardProps", "children", "className", "removeScrollBar", "enabled", "shards", "sideCar", "noRelative", "noIsolation", "inert", "allowPinchZoom", "as", "gapMode"]), T = C, q = fw([s, a]), P = cn(cn({}, X), d);
  return g.createElement(
    g.Fragment,
    null,
    _ && g.createElement(T, { sideCar: f0, removeScrollBar: b, shards: x, noRelative: R, noIsolation: z, inert: w, setCallbacks: f, allowPinchZoom: !!H, lockRef: s, gapMode: O }),
    m ? g.cloneElement(g.Children.only(h), cn(cn({}, P), { ref: q })) : g.createElement(I, cn({}, P, { className: y, ref: q }), h)
  );
});
lu.defaultProps = {
  enabled: !0,
  removeScrollBar: !0,
  inert: !1
};
lu.classNames = {
  fullWidth: qc,
  zeroRight: Fc
};
var yw = function() {
  if (typeof __webpack_nonce__ < "u")
    return __webpack_nonce__;
};
function vw() {
  if (!document)
    return null;
  var i = document.createElement("style");
  i.type = "text/css";
  var a = yw();
  return a && i.setAttribute("nonce", a), i;
}
function xw(i, a) {
  i.styleSheet ? i.styleSheet.cssText = a : i.appendChild(document.createTextNode(a));
}
function bw(i) {
  var a = document.head || document.getElementsByTagName("head")[0];
  a.appendChild(i);
}
var Sw = function() {
  var i = 0, a = null;
  return {
    add: function(s) {
      i == 0 && (a = vw()) && (xw(a, s), bw(a)), i++;
    },
    remove: function() {
      i--, !i && a && (a.parentNode && a.parentNode.removeChild(a), a = null);
    }
  };
}, _w = function() {
  var i = Sw();
  return function(a, s) {
    g.useEffect(function() {
      return i.add(a), function() {
        i.remove();
      };
    }, [a && s]);
  };
}, p0 = function() {
  var i = _w(), a = function(s) {
    var o = s.styles, d = s.dynamic;
    return i(o, d), null;
  };
  return a;
}, Cw = {
  left: 0,
  top: 0,
  right: 0,
  gap: 0
}, cp = function(i) {
  return parseInt(i || "", 10) || 0;
}, jw = function(i) {
  var a = window.getComputedStyle(document.body), s = a[i === "padding" ? "paddingLeft" : "marginLeft"], o = a[i === "padding" ? "paddingTop" : "marginTop"], d = a[i === "padding" ? "paddingRight" : "marginRight"];
  return [cp(s), cp(o), cp(d)];
}, ww = function(i) {
  if (i === void 0 && (i = "margin"), typeof window > "u")
    return Cw;
  var a = jw(i), s = document.documentElement.clientWidth, o = window.innerWidth;
  return {
    left: a[0],
    top: a[1],
    right: a[2],
    gap: Math.max(0, o - s + a[2] - a[0])
  };
}, Rw = p0(), gs = "data-scroll-locked", Aw = function(i, a, s, o) {
  var d = i.left, f = i.top, m = i.right, h = i.gap;
  return s === void 0 && (s = "margin"), `
  .`.concat(ow, ` {
   overflow: hidden `).concat(o, `;
   padding-right: `).concat(h, "px ").concat(o, `;
  }
  body[`).concat(gs, `] {
    overflow: hidden `).concat(o, `;
    overscroll-behavior: contain;
    `).concat([
    a && "position: relative ".concat(o, ";"),
    s === "margin" && `
    padding-left: `.concat(d, `px;
    padding-top: `).concat(f, `px;
    padding-right: `).concat(m, `px;
    margin-left:0;
    margin-top:0;
    margin-right: `).concat(h, "px ").concat(o, `;
    `),
    s === "padding" && "padding-right: ".concat(h, "px ").concat(o, ";")
  ].filter(Boolean).join(""), `
  }

  .`).concat(Fc, ` {
    right: `).concat(h, "px ").concat(o, `;
  }

  .`).concat(qc, ` {
    margin-right: `).concat(h, "px ").concat(o, `;
  }

  .`).concat(Fc, " .").concat(Fc, ` {
    right: 0 `).concat(o, `;
  }

  .`).concat(qc, " .").concat(qc, ` {
    margin-right: 0 `).concat(o, `;
  }

  body[`).concat(gs, `] {
    `).concat(cw, ": ").concat(h, `px;
  }
`);
}, Ex = function() {
  var i = parseInt(document.body.getAttribute(gs) || "0", 10);
  return isFinite(i) ? i : 0;
}, Ew = function() {
  g.useEffect(function() {
    return document.body.setAttribute(gs, (Ex() + 1).toString()), function() {
      var i = Ex() - 1;
      i <= 0 ? document.body.removeAttribute(gs) : document.body.setAttribute(gs, i.toString());
    };
  }, []);
}, Tw = function(i) {
  var a = i.noRelative, s = i.noImportant, o = i.gapMode, d = o === void 0 ? "margin" : o;
  Ew();
  var f = g.useMemo(function() {
    return ww(d);
  }, [d]);
  return g.createElement(Rw, { styles: Aw(f, !a, d, s ? "" : "!important") });
}, Hp = !1;
if (typeof window < "u")
  try {
    var jc = Object.defineProperty({}, "passive", {
      get: function() {
        return Hp = !0, !0;
      }
    });
    window.addEventListener("test", jc, jc), window.removeEventListener("test", jc, jc);
  } catch {
    Hp = !1;
  }
var ls = Hp ? { passive: !1 } : !1, Dw = function(i) {
  return i.tagName === "TEXTAREA";
}, m0 = function(i, a) {
  if (!(i instanceof Element))
    return !1;
  var s = window.getComputedStyle(i);
  return (
    // not-not-scrollable
    s[a] !== "hidden" && // contains scroll inside self
    !(s.overflowY === s.overflowX && !Dw(i) && s[a] === "visible")
  );
}, zw = function(i) {
  return m0(i, "overflowY");
}, Nw = function(i) {
  return m0(i, "overflowX");
}, Tx = function(i, a) {
  var s = a.ownerDocument, o = a;
  do {
    typeof ShadowRoot < "u" && o instanceof ShadowRoot && (o = o.host);
    var d = g0(i, o);
    if (d) {
      var f = h0(i, o), m = f[1], h = f[2];
      if (m > h)
        return !0;
    }
    o = o.parentNode;
  } while (o && o !== s.body);
  return !1;
}, Ow = function(i) {
  var a = i.scrollTop, s = i.scrollHeight, o = i.clientHeight;
  return [
    a,
    s,
    o
  ];
}, Mw = function(i) {
  var a = i.scrollLeft, s = i.scrollWidth, o = i.clientWidth;
  return [
    a,
    s,
    o
  ];
}, g0 = function(i, a) {
  return i === "v" ? zw(a) : Nw(a);
}, h0 = function(i, a) {
  return i === "v" ? Ow(a) : Mw(a);
}, kw = function(i, a) {
  return i === "h" && a === "rtl" ? -1 : 1;
}, Hw = function(i, a, s, o, d) {
  var f = kw(i, window.getComputedStyle(a).direction), m = f * o, h = s.target, y = a.contains(h), b = !1, _ = m > 0, x = 0, C = 0;
  do {
    if (!h)
      break;
    var R = h0(i, h), z = R[0], w = R[1], H = R[2], A = w - H - f * z;
    (z || A) && g0(i, h) && (x += A, C += z);
    var I = h.parentNode;
    h = I && I.nodeType === Node.DOCUMENT_FRAGMENT_NODE ? I.host : I;
  } while (
    // portaled content
    !y && h !== document.body || // self content
    y && (a.contains(h) || a === h)
  );
  return (_ && Math.abs(x) < 1 || !_ && Math.abs(C) < 1) && (b = !0), b;
}, wc = function(i) {
  return "changedTouches" in i ? [i.changedTouches[0].clientX, i.changedTouches[0].clientY] : [0, 0];
}, Dx = function(i) {
  return [i.deltaX, i.deltaY];
}, zx = function(i) {
  return i && "current" in i ? i.current : i;
}, Uw = function(i, a) {
  return i[0] === a[0] && i[1] === a[1];
}, Iw = function(i) {
  return `
  .block-interactivity-`.concat(i, ` {pointer-events: none;}
  .allow-interactivity-`).concat(i, ` {pointer-events: all;}
`);
}, Lw = 0, os = [];
function Pw(i) {
  var a = g.useRef([]), s = g.useRef([0, 0]), o = g.useRef(), d = g.useState(Lw++)[0], f = g.useState(p0)[0], m = g.useRef(i);
  g.useEffect(function() {
    m.current = i;
  }, [i]), g.useEffect(function() {
    if (i.inert) {
      document.body.classList.add("block-interactivity-".concat(d));
      var w = lw([i.lockRef.current], (i.shards || []).map(zx), !0).filter(Boolean);
      return w.forEach(function(H) {
        return H.classList.add("allow-interactivity-".concat(d));
      }), function() {
        document.body.classList.remove("block-interactivity-".concat(d)), w.forEach(function(H) {
          return H.classList.remove("allow-interactivity-".concat(d));
        });
      };
    }
  }, [i.inert, i.lockRef.current, i.shards]);
  var h = g.useCallback(function(w, H) {
    if ("touches" in w && w.touches.length === 2 || w.type === "wheel" && w.ctrlKey)
      return !m.current.allowPinchZoom;
    var A = wc(w), I = s.current, O = "deltaX" in w ? w.deltaX : I[0] - A[0], X = "deltaY" in w ? w.deltaY : I[1] - A[1], T, q = w.target, P = Math.abs(O) > Math.abs(X) ? "h" : "v";
    if ("touches" in w && P === "h" && q.type === "range")
      return !1;
    var F = window.getSelection(), ne = F && F.anchorNode, de = ne ? ne === q || ne.contains(q) : !1;
    if (de)
      return !1;
    var ve = Tx(P, q);
    if (!ve)
      return !0;
    if (ve ? T = P : (T = P === "v" ? "h" : "v", ve = Tx(P, q)), !ve)
      return !1;
    if (!o.current && "changedTouches" in w && (O || X) && (o.current = T), !T)
      return !0;
    var oe = o.current || T;
    return Hw(oe, H, w, oe === "h" ? O : X);
  }, []), y = g.useCallback(function(w) {
    var H = w;
    if (!(!os.length || os[os.length - 1] !== f)) {
      var A = "deltaY" in H ? Dx(H) : wc(H), I = a.current.filter(function(T) {
        return T.name === H.type && (T.target === H.target || H.target === T.shadowParent) && Uw(T.delta, A);
      })[0];
      if (I && I.should) {
        H.cancelable && H.preventDefault();
        return;
      }
      if (!I) {
        var O = (m.current.shards || []).map(zx).filter(Boolean).filter(function(T) {
          return T.contains(H.target);
        }), X = O.length > 0 ? h(H, O[0]) : !m.current.noIsolation;
        X && H.cancelable && H.preventDefault();
      }
    }
  }, []), b = g.useCallback(function(w, H, A, I) {
    var O = { name: w, delta: H, target: A, should: I, shadowParent: Bw(A) };
    a.current.push(O), setTimeout(function() {
      a.current = a.current.filter(function(X) {
        return X !== O;
      });
    }, 1);
  }, []), _ = g.useCallback(function(w) {
    s.current = wc(w), o.current = void 0;
  }, []), x = g.useCallback(function(w) {
    b(w.type, Dx(w), w.target, h(w, i.lockRef.current));
  }, []), C = g.useCallback(function(w) {
    b(w.type, wc(w), w.target, h(w, i.lockRef.current));
  }, []);
  g.useEffect(function() {
    return os.push(f), i.setCallbacks({
      onScrollCapture: x,
      onWheelCapture: x,
      onTouchMoveCapture: C
    }), document.addEventListener("wheel", y, ls), document.addEventListener("touchmove", y, ls), document.addEventListener("touchstart", _, ls), function() {
      os = os.filter(function(w) {
        return w !== f;
      }), document.removeEventListener("wheel", y, ls), document.removeEventListener("touchmove", y, ls), document.removeEventListener("touchstart", _, ls);
    };
  }, []);
  var R = i.removeScrollBar, z = i.inert;
  return g.createElement(
    g.Fragment,
    null,
    z ? g.createElement(f, { styles: Iw(d) }) : null,
    R ? g.createElement(Tw, { noRelative: i.noRelative, gapMode: i.gapMode }) : null
  );
}
function Bw(i) {
  for (var a = null; i !== null; )
    i instanceof ShadowRoot && (a = i.host, i = i.host), i = i.parentNode;
  return a;
}
const Vw = hw(f0, Pw);
var y0 = g.forwardRef(function(i, a) {
  return g.createElement(lu, cn({}, i, { ref: a, sideCar: Vw }));
});
y0.classNames = lu.classNames;
var Fw = Object.defineProperty, Mn = (i, a) => Fw(i, "name", { value: a, configurable: !0 }), Rl = /* @__PURE__ */ new WeakMap(), Rc = /* @__PURE__ */ new WeakMap(), up = 0, dp = /* @__PURE__ */ new Map(), qw = /* @__PURE__ */ new Set([
  //
  "link",
  "meta",
  "noscript",
  "script",
  "style",
  "template"
]), Gw = "[aria-live], [data-radix-aria-hidden-exclude]", Up = "radix-aria-hidden-exclude-mount", Ip = "radix-aria-hidden-exclude-unmount";
function Kw(i) {
  i.dispatchEvent(new Event(Up, { bubbles: !0, composed: !0 }));
}
Mn(Kw, "notifyExcludedElementMounted");
function $w(i) {
  i.dispatchEvent(
    new Event(Ip, { bubbles: !0, composed: !0 })
  );
}
Mn($w, "notifyExcludedElementUnmounting");
function xm(i) {
  return i && (i.host || xm(i.parentNode));
}
Mn(xm, "unwrapHost");
function v0(i, a) {
  const s = /* @__PURE__ */ new Set();
  for (const o of a)
    if (i.contains(o))
      s.add(o);
    else {
      const d = xm(o);
      d && i.contains(d) && s.add(d);
    }
  return s;
}
Mn(v0, "correctTargets");
function bm(i, a, s, o) {
  const d = v0(a, i), f = dp.get(s) ?? /* @__PURE__ */ new WeakMap();
  dp.set(s, f);
  const m = /* @__PURE__ */ new Set(), h = /* @__PURE__ */ new WeakSet(), y = new Set(d);
  for (const T of a.querySelectorAll(Gw))
    y.add(T);
  let b = /* @__PURE__ */ new Set(), _ = /* @__PURE__ */ new Set(), x = !1;
  return C(a, y), up++, a.addEventListener(Up, A), a.addEventListener(Ip, I), () => {
    x = !0, a.removeEventListener(Up, A), a.removeEventListener(Ip, I);
    for (const T of m)
      z(T);
    up--, up || (Rl = /* @__PURE__ */ new WeakMap(), Rc = /* @__PURE__ */ new WeakMap(), dp.clear());
  };
  function C(T, q) {
    b = /* @__PURE__ */ new Set(), _ = new Set(y);
    for (const P of q)
      O(P);
    X(T), b.clear(), _.clear();
  }
  function R(T) {
    const q = T.getAttribute(o), P = o === "inert" ? q !== null : q !== null && q !== "false", F = (Rl.get(T) || 0) + 1, ne = (f.get(T) || 0) + 1;
    Rl.set(T, F), f.set(T, ne), m.add(T), F === 1 && P && Rc.set(T, !0), ne === 1 && T.setAttribute(s, "true"), P || T.setAttribute(o, "true");
  }
  function z(T) {
    const q = Rl.get(T) - 1, P = f.get(T) - 1;
    Rl.set(T, q), f.set(T, P), m.delete(T), q || (Rc.has(T) || T.removeAttribute(o), Rc.delete(T)), P || T.removeAttribute(s);
  }
  function w(T) {
    for (const q of y)
      if (T.contains(q))
        return !0;
    return !1;
  }
  function H(T) {
    for (const q of y)
      if (q.contains(T))
        return !0;
    return !1;
  }
  function A(T) {
    const q = T.target;
    let P = null, F = !1, ne = q;
    for (; ne && ne !== a; ) {
      if (m.has(ne)) {
        P = ne;
        break;
      }
      h.has(ne) && (F = !0), ne = ne.parentElement;
    }
    P ? (y.add(q), z(P), C(P, [q])) : F && y.add(q);
  }
  function I(T) {
    const q = T.target;
    if (!y.has(q))
      return;
    const P = [];
    let F = q.parentElement;
    for (; F && F !== a; )
      P.push(F), F = F.parentElement;
    queueMicrotask(() => {
      if (x || q.isConnected)
        return;
      y.delete(q);
      let ne = null;
      for (const de of P)
        if (de.isConnected) {
          if (w(de) || H(de))
            break;
          h.has(de) && (ne = de);
        }
      if (ne) {
        for (const de of m)
          ne.contains(de) && z(de);
        R(ne);
      }
    });
  }
  function O(T) {
    !T || b.has(T) || (b.add(T), O(T.parentNode));
  }
  function X(T) {
    if (!(!T || _.has(T))) {
      h.add(T);
      for (const q of T.children)
        if (!qw.has(q.localName))
          if (b.has(q))
            X(q);
          else
            try {
              R(q);
            } catch {
            }
    }
  }
}
Mn(bm, "applyAttributeToOthers");
function Sm(i, a, s = "data-aria-hidden") {
  return bm(i, a, s, "aria-hidden");
}
Mn(Sm, "hideOthers");
function x0(i, a, s = "data-inert-ed") {
  return bm(i, a, s, "inert");
}
Mn(x0, "inertOthers");
function b0() {
  return typeof HTMLElement < "u" && HTMLElement.prototype.hasOwnProperty("inert");
}
Mn(b0, "supportsInert");
function Yw(i, a, s = "data-suppressed") {
  return (b0() ? x0 : Sm)(i, a, s);
}
Mn(Yw, "suppressOthers");
var Xw = Object.defineProperty, Yt = (i, a) => Xw(i, "name", { value: a, configurable: !0 }), _m = "Dialog", [S0, _0] = /* @__PURE__ */ um(_m), [Zw, qi] = S0(_m), C0 = /* @__PURE__ */ Yt((i) => {
  const {
    __scopeDialog: a,
    children: s,
    open: o,
    defaultOpen: d,
    onOpenChange: f,
    modal: m = !0
  } = i, h = g.useRef(null), y = g.useRef(null), { nodes: b, registry: _ } = Wb(), [x, C] = Ob({
    prop: o,
    defaultProp: d ?? !1,
    onChange: f,
    caller: _m
  }), R = Wc(), z = Wc(), [w, H] = g.useState(R), [A, I] = g.useState(z), [O, X] = g.useState(() => /* @__PURE__ */ new Set()), [T, q] = g.useState(0);
  return /* @__PURE__ */ l.jsx(
    Zw,
    {
      scope: a,
      triggerRef: h,
      contentRef: y,
      contentId: A || z,
      setContentId: I,
      titleId: w || R,
      setTitleId: H,
      descriptionIds: O,
      setDescriptionIds: X,
      titlePresent: T > 0,
      descriptionPresent: O.size > 0,
      setTitleCount: q,
      open: x,
      onOpenChange: C,
      onOpenToggle: g.useCallback(() => C((P) => !P), [C]),
      modal: m,
      branchNodes: b,
      branchRegistry: _,
      children: s
    }
  );
}, "Dialog"), Qw = "DialogTrigger", Jw = /* @__PURE__ */ g.forwardRef(
  /* @__PURE__ */ Yt(function(a, s) {
    const { __scopeDialog: o, ...d } = a, f = qi(Qw, o), m = On(s, f.triggerRef);
    return /* @__PURE__ */ l.jsx(
      wa.button,
      {
        type: "button",
        "aria-haspopup": "dialog",
        "aria-expanded": f.open,
        "aria-controls": f.open ? f.contentId : void 0,
        "data-state": ou(f.open),
        ...d,
        ref: m,
        onClick: dn(a.onClick, f.onOpenToggle)
      }
    );
  }, "DialogTrigger")
), j0 = "DialogPortal", [Ww, w0] = S0(j0, {
  forceMount: void 0
}), R0 = /* @__PURE__ */ Yt((i) => {
  const { __scopeDialog: a, forceMount: s, children: o, container: d } = i, f = qi(j0, a);
  return /* @__PURE__ */ l.jsx(Ww, { scope: a, forceMount: s, children: g.Children.map(o, (m) => /* @__PURE__ */ l.jsx(hm, { present: s || f.open, children: /* @__PURE__ */ l.jsx(nw, { asChild: !0, container: d, children: m }) })) });
}, "DialogPortal"), Lp = "DialogOverlay", A0 = /* @__PURE__ */ g.forwardRef(
  /* @__PURE__ */ Yt(function(a, s) {
    const o = w0(Lp, a.__scopeDialog), { forceMount: d = o.forceMount, ...f } = a, m = qi(Lp, a.__scopeDialog);
    return m.modal ? /* @__PURE__ */ l.jsx(hm, { present: d || m.open, children: /* @__PURE__ */ l.jsx(t2, { ...f, ref: s }) }) : null;
  }, "DialogOverlay")
), e2 = /* @__PURE__ */ pm("DialogOverlay.RemoveScroll"), t2 = /* @__PURE__ */ g.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Yt(function(a, s) {
    const { __scopeDialog: o, ...d } = a, f = qi(Lp, o), m = Yb(), h = On(s, m);
    return (
      // Make sure `Content` is scrollable even when it doesn't live inside
      // `RemoveScroll` (eg. when `Overlay` and `Content` are siblings). Nested
      // layers are registered as branches and added as shards so they remain
      // scrollable too. See https://github.com/radix-ui/primitives/issues/3423
      /* @__PURE__ */ l.jsx(
        y0,
        {
          as: e2,
          allowPinchZoom: !0,
          shards: g.useMemo(
            () => [f.contentRef, ...f.branchNodes.map((y) => ({ current: y }))],
            [f.contentRef, f.branchNodes]
          ),
          children: /* @__PURE__ */ l.jsx(
            wa.div,
            {
              "data-state": ou(f.open),
              ...d,
              ref: h,
              style: { pointerEvents: "auto", ...d.style }
            }
          )
        }
      )
    );
  }, "DialogOverlayImpl")
), Ul = "DialogContent", E0 = /* @__PURE__ */ g.forwardRef(
  /* @__PURE__ */ Yt(function(a, s) {
    const o = w0(Ul, a.__scopeDialog), { forceMount: d = o.forceMount, ...f } = a, m = qi(Ul, a.__scopeDialog);
    return /* @__PURE__ */ l.jsx(hm, { present: d || m.open, children: m.modal ? /* @__PURE__ */ l.jsx(i2, { ...f, ref: s }) : /* @__PURE__ */ l.jsx(n2, { ...f, ref: s }) });
  }, "DialogContent")
), i2 = /* @__PURE__ */ g.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Yt(function(a, s) {
    const o = qi(Ul, a.__scopeDialog), d = g.useRef(null), f = On(s, o.contentRef, d);
    return g.useEffect(() => {
      const m = d.current;
      if (m) {
        const h = m.ownerDocument;
        return Sm(/* @__PURE__ */ new Set([m]), h.body);
      }
    }, []), /* @__PURE__ */ l.jsx(
      T0,
      {
        ...a,
        ref: f,
        trapFocus: o.open,
        disableOutsidePointerEvents: o.open,
        onCloseAutoFocus: dn(a.onCloseAutoFocus, (m) => {
          var h;
          m.preventDefault(), (h = o.triggerRef.current) == null || h.focus();
        }),
        onPointerDownOutside: dn(a.onPointerDownOutside, (m) => {
          const h = m.detail.originalEvent, y = h.button === 0 && h.ctrlKey === !0;
          (h.button === 2 || y) && m.preventDefault();
        }),
        onFocusOutside: dn(
          a.onFocusOutside,
          (m) => m.preventDefault()
        )
      }
    );
  }, "DialogContentModal")
), n2 = /* @__PURE__ */ g.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Yt(function(a, s) {
    const o = qi(Ul, a.__scopeDialog), d = g.useRef(!1), f = g.useRef(!1);
    return /* @__PURE__ */ l.jsx(
      T0,
      {
        ...a,
        ref: s,
        trapFocus: !1,
        disableOutsidePointerEvents: !1,
        onCloseAutoFocus: (m) => {
          var h, y;
          (h = a.onCloseAutoFocus) == null || h.call(a, m), m.defaultPrevented || (d.current || (y = o.triggerRef.current) == null || y.focus(), m.preventDefault()), d.current = !1, f.current = !1;
        },
        onInteractOutside: (m) => {
          var b, _;
          (b = a.onInteractOutside) == null || b.call(a, m), m.defaultPrevented || (d.current = !0, m.detail.originalEvent.type === "pointerdown" && (f.current = !0));
          const h = m.target;
          ((_ = o.triggerRef.current) == null ? void 0 : _.contains(h)) && m.preventDefault(), m.detail.originalEvent.type === "focusin" && f.current && m.preventDefault();
        }
      }
    );
  }, "DialogContentNonModal")
), T0 = /* @__PURE__ */ g.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Yt(function(a, s) {
    const {
      __scopeDialog: o,
      trapFocus: d,
      onOpenAutoFocus: f,
      onCloseAutoFocus: m,
      "aria-describedby": h,
      children: y,
      id: b,
      ..._
    } = a, x = qi(Ul, o);
    vm();
    const { setContentId: C } = x;
    return Fi(() => (C(cu(b) || void 0), () => C(void 0)), [b, C]), /* @__PURE__ */ l.jsx(Jb, { registry: x.branchRegistry, children: /* @__PURE__ */ l.jsx(
      Wj,
      {
        asChild: !0,
        loop: !0,
        trapped: d,
        branches: x.branchNodes,
        onMountAutoFocus: f,
        onUnmountAutoFocus: m,
        children: /* @__PURE__ */ l.jsx(
          Zj,
          {
            role: "dialog",
            id: x.contentId,
            "aria-labelledby": x.titlePresent ? x.titleId : void 0,
            "aria-describedby": x.descriptionPresent ? N0(h, ...x.descriptionIds) : h,
            "data-state": ou(x.open),
            ..._,
            ref: s,
            deferPointerDownOutside: !0,
            onDismiss: () => x.onOpenChange(!1),
            children: y
          }
        )
      }
    ) });
  }, "DialogContentImpl")
), D0 = /* @__PURE__ */ g.forwardRef(
  /* @__PURE__ */ Yt(function(a, s) {
    const { __scopeDialog: o, id: d, ...f } = a, m = qi("DialogTitle", o), { setTitleCount: h, setTitleId: y } = m;
    return Fi(() => (h((b) => b + 1), () => h((b) => b - 1)), [h]), Fi(() => (y(cu(d) || void 0), () => y(void 0)), [d, y]), /* @__PURE__ */ l.jsx(wa.h2, { id: m.titleId, ...f, ref: s });
  }, "DialogTitle")
), z0 = /* @__PURE__ */ g.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Yt(function(a, s) {
    const { __scopeDialog: o, id: d, ...f } = a, m = qi("DialogDescription", o), { setDescriptionIds: h } = m, y = Wc(), b = cu(d) || y;
    return Fi(() => (h((_) => {
      if (_.has(b))
        return _;
      const x = new Set(_);
      return x.add(b), x;
    }), () => {
      h((_) => {
        const x = new Set(_);
        return x.delete(b), x.size === _.size ? _ : x;
      });
    }), [h, b]), /* @__PURE__ */ l.jsx(wa.p, { id: b, ...f, ref: s });
  }, "DialogDescription")
), a2 = "DialogClose", Cm = /* @__PURE__ */ g.forwardRef(
  /* @__PURE__ */ Yt(function(a, s) {
    const { __scopeDialog: o, ...d } = a, f = qi(a2, o);
    return /* @__PURE__ */ l.jsx(
      wa.button,
      {
        type: "button",
        ...d,
        ref: s,
        onClick: dn(a.onClick, () => f.onOpenChange(!1))
      }
    );
  }, "DialogClose")
);
function N0(...i) {
  const a = /* @__PURE__ */ new Set();
  for (const s of i)
    if (typeof s == "string")
      for (const o of s.trim().split(/\s+/))
        o && a.add(o);
  return a.size > 0 ? Array.from(a).join(" ") : void 0;
}
Yt(N0, "concatAriaDescribedby");
function ou(i) {
  return i ? "open" : "closed";
}
Yt(ou, "getState");
function cu(i) {
  return typeof i == "number" ? String(i) : i;
}
Yt(cu, "toValidId");
var r2 = Object.defineProperty, kn = (i, a) => r2(i, "name", { value: a, configurable: !0 }), s2 = "AlertDialog", [l2, RA] = /* @__PURE__ */ um(s2, [
  _0
]), Hn = _0(), o2 = /* @__PURE__ */ kn((i) => {
  const { __scopeAlertDialog: a, ...s } = i, o = Hn(a);
  return /* @__PURE__ */ l.jsx(C0, { ...o, ...s, modal: !0 });
}, "AlertDialog");
g.forwardRef(
  /* @__PURE__ */ kn(function(a, s) {
    const { __scopeAlertDialog: o, ...d } = a, f = Hn(o);
    return /* @__PURE__ */ l.jsx(Jw, { ...f, ...d, ref: s });
  }, "AlertDialogTrigger")
);
var c2 = /* @__PURE__ */ kn((i) => {
  const { __scopeAlertDialog: a, ...s } = i, o = Hn(a);
  return /* @__PURE__ */ l.jsx(R0, { ...o, ...s });
}, "AlertDialogPortal"), u2 = g.forwardRef(
  /* @__PURE__ */ kn(function(a, s) {
    const { __scopeAlertDialog: o, ...d } = a, f = Hn(o);
    return /* @__PURE__ */ l.jsx(A0, { ...f, ...d, ref: s });
  }, "AlertDialogOverlay")
), d2 = "AlertDialogContent", [f2, p2] = l2(d2), m2 = g.forwardRef(
  /* @__PURE__ */ kn(function(a, s) {
    const { __scopeAlertDialog: o, children: d, ...f } = a, m = Hn(o), h = g.useRef(null), y = On(s, h), b = g.useRef(null);
    return /* @__PURE__ */ l.jsx(f2, { scope: o, cancelRef: b, children: /* @__PURE__ */ l.jsx(
      E0,
      {
        role: "alertdialog",
        ...m,
        ...f,
        ref: y,
        onOpenAutoFocus: dn(f.onOpenAutoFocus, (_) => {
          var x;
          _.preventDefault(), (x = b.current) == null || x.focus({ preventScroll: !0 });
        }),
        onPointerDownOutside: (_) => _.preventDefault(),
        onInteractOutside: (_) => _.preventDefault(),
        children: d
      }
    ) });
  }, "AlertDialogContent")
), g2 = g.forwardRef(
  /* @__PURE__ */ kn(function(a, s) {
    const { __scopeAlertDialog: o, ...d } = a, f = Hn(o);
    return /* @__PURE__ */ l.jsx(D0, { ...f, ...d, ref: s });
  }, "AlertDialogTitle")
), h2 = g.forwardRef(/* @__PURE__ */ kn(function(a, s) {
  const { __scopeAlertDialog: o, ...d } = a, f = Hn(o);
  return /* @__PURE__ */ l.jsx(z0, { ...f, ...d, ref: s });
}, "AlertDialogDescription")), y2 = g.forwardRef(
  /* @__PURE__ */ kn(function(a, s) {
    const { __scopeAlertDialog: o, ...d } = a, f = Hn(o);
    return /* @__PURE__ */ l.jsx(Cm, { ...f, ...d, ref: s });
  }, "AlertDialogAction")
), v2 = "AlertDialogCancel", x2 = g.forwardRef(
  /* @__PURE__ */ kn(function(a, s) {
    const { __scopeAlertDialog: o, ...d } = a, { cancelRef: f } = p2(v2, o), m = Hn(o), h = On(s, f);
    return /* @__PURE__ */ l.jsx(Cm, { ...m, ...d, ref: h });
  }, "AlertDialogCancel")
);
const G = ub.forwardRef(
  function({ className: a = "", variant: s = "secondary", ...o }, d) {
    return /* @__PURE__ */ l.jsx("button", { ref: d, className: `pi-button pi-button--${s} ${a}`, ...o });
  }
);
function De({ className: i = "", ...a }) {
  return /* @__PURE__ */ l.jsx("input", { className: `pi-input ${i}`, ...a });
}
function Pp({ className: i = "", ...a }) {
  return /* @__PURE__ */ l.jsx("input", { type: "checkbox", className: `pi-checkbox ${i}`, ...a });
}
function dt({ className: i = "", ...a }) {
  return /* @__PURE__ */ l.jsx("select", { className: `pi-select ${i}`, ...a });
}
function xs({ className: i = "", ...a }) {
  return /* @__PURE__ */ l.jsx("textarea", { className: `pi-textarea ${i}`, ...a });
}
function It({ tone: i, children: a }) {
  return /* @__PURE__ */ l.jsx("span", { className: `pi-badge pi-badge--${i}`, children: a });
}
function me({ label: i, help: a, error: s, htmlFor: o, children: d }) {
  const f = `${o}-help`, m = `${o}-error`, h = s ? m : a ? f : void 0, y = g.isValidElement(d) ? g.cloneElement(d, {
    "aria-describedby": [d.props["aria-describedby"], h].filter(Boolean).join(" ") || void 0
  }) : d;
  return /* @__PURE__ */ l.jsxs("div", { className: "pi-field", children: [
    /* @__PURE__ */ l.jsx("label", { className: "pi-label", htmlFor: o, children: i }),
    y,
    s ? /* @__PURE__ */ l.jsx("p", { className: "pi-field-error", id: m, role: "alert", children: s }) : a ? /* @__PURE__ */ l.jsx("p", { className: "pi-field-help", id: f, children: a }) : null
  ] });
}
const ot = C0;
function ft({ title: i, description: a, closeLabel: s, children: o, kind: d = "dialog" }) {
  return /* @__PURE__ */ l.jsxs(R0, { children: [
    /* @__PURE__ */ l.jsx(A0, { className: "pi-overlay" }),
    /* @__PURE__ */ l.jsxs(E0, { className: d === "drawer" ? "pi-drawer" : d === "wide" ? "pi-dialog pi-dialog--wide" : "pi-dialog", children: [
      /* @__PURE__ */ l.jsxs("div", { className: "pi-dialog-heading", children: [
        /* @__PURE__ */ l.jsxs("div", { children: [
          /* @__PURE__ */ l.jsx(D0, { className: "pi-dialog-title", children: i }),
          a ? /* @__PURE__ */ l.jsx(z0, { className: "pi-dialog-description", children: a }) : null
        ] }),
        /* @__PURE__ */ l.jsx(Cm, { className: "pi-icon-button", "aria-label": s, children: /* @__PURE__ */ l.jsx(sj, { "aria-hidden": "true", size: 18 }) })
      ] }),
      o
    ] })
  ] });
}
const Un = o2, In = x2, Ra = y2;
function Ln({ title: i, description: a, children: s }) {
  return /* @__PURE__ */ l.jsxs(c2, { children: [
    /* @__PURE__ */ l.jsx(u2, { className: "pi-overlay" }),
    /* @__PURE__ */ l.jsxs(m2, { className: "pi-alert-dialog", children: [
      /* @__PURE__ */ l.jsx(g2, { className: "pi-dialog-title", children: i }),
      /* @__PURE__ */ l.jsx(h2, { className: "pi-dialog-description", children: a }),
      s
    ] })
  ] });
}
function Ac(i) {
  return /* @__PURE__ */ l.jsx("option", { ...i });
}
const b2 = {
  pageTitle: "Workload keys",
  pageDescription: "Rotate and revoke public keys used by platform workloads.",
  authorityTitle: "Identity authority",
  authorityBody: "This view contains public metadata for the current tenant only. Private keys and tokens never enter this page.",
  rotateKey: "Rotate key",
  rotateFrom: "Rotate from this key",
  searchLabel: "Search current page",
  searchPlaceholder: "Application, key ID, subject, or fingerprint",
  statusFilter: "Status",
  allStatuses: "All statuses",
  active: "Active",
  revoked: "Revoked",
  expired: "Expired",
  columns: "Columns",
  application: "Application",
  keyId: "Key ID",
  subject: "Subject",
  status: "Status",
  fingerprint: "Fingerprint",
  expires: "Expires",
  actions: "Actions",
  details: "Key details",
  authorizationRevision: "Authorization revision",
  permissions: "Permissions",
  created: "Created",
  updated: "Updated",
  never: "Never",
  close: "Close",
  revoke: "Revoke key",
  previousPage: "Previous",
  nextPage: "Next",
  pageNumber: "Page {page}",
  visibleCount: "{visible} of {loaded} records on this page",
  loading: "Loading workload keys…",
  emptyTitle: "No workload keys",
  emptyBody: "Initial workload authorization is created through reviewed deployment bootstrap, not this management page.",
  noMatchesTitle: "No matching keys",
  noMatchesBody: "Change the search or status filter. Filters apply to the current server page only.",
  retry: "Retry",
  refresh: "Refresh",
  sessionExpired: "Your session has expired. Sign in again before viewing workload keys.",
  forbidden: "You do not have permission to manage workload keys.",
  notFound: "The key was not found in the current tenant.",
  conflict: "The key changed or this operation conflicts with its current state. Refresh before continuing.",
  genericError: "Workload keys could not be loaded. Retry without changing the operation.",
  rotateTitle: "Register rotated public key",
  rotateDescription: "Create the replacement key first. Deploy it to the workload and verify it before revoking the old key.",
  sourceKey: "Source key",
  sourceKeyHelp: "Authorization is copied from this active key. It cannot be edited here.",
  newKeyId: "New key ID",
  newKeyIdHelp: "Use the identifier configured in the workload signer.",
  publicKey: "Ed25519 public key",
  publicKeyHelp: "Base64URL without padding; exactly 32 bytes after decoding. Never paste a private key or PEM file.",
  optionalExpiry: "Expiry (optional)",
  operationReason: "Operation reason",
  rotateReasonPlaceholder: "Why is this key being rotated?",
  cancel: "Cancel",
  registerKey: "Register public key",
  registering: "Registering…",
  fieldRequired: "This field is required.",
  invalidIdentifier: "Use 1–128 letters, numbers, dot, underscore, colon, or hyphen; start with a letter or number.",
  sameKeyId: "The replacement must use a different key ID.",
  invalidPublicKey: "Enter a raw 32-byte Ed25519 public key encoded as unpadded Base64URL.",
  privateKeyRejected: "PEM/OpenSSH private-key documents are not allowed. A raw 32-byte value cannot be classified in the browser; export and paste the public key from the workload boundary.",
  invalidExpiry: "Expiry must be in the future.",
  invalidReason: "Enter 3–512 plain-text characters without markup.",
  rotateSuccess: "The new public key is active. Deploy it and verify the workload before revoking the source key.",
  revokeTitle: "Revoke workload key?",
  revokeDescription: "The workload can no longer exchange this key for a service principal. This action does not delete its audit history.",
  revokeReasonPlaceholder: "Why must this key be revoked?",
  confirmRevoke: "Revoke key",
  revoking: "Revoking…",
  revokeSuccess: "The workload key was revoked.",
  permissionAudience: "Audience",
  permissionGrant: "Grant",
  readOnly: "Public metadata only",
  currentPageOnly: "Filters apply to the current page",
  permissionDeniedAction: "Your current role does not allow this action.",
  sourceUnavailable: "Select an active, unexpired source key.",
  organizationsTitle: "Organizations",
  organizationsDescription: "Manage tenant-scoped organization hierarchy and lifecycle in Identity.",
  organizationAuthorityTitle: "Organization authority",
  organizationAuthorityBody: "Identity owns this hierarchy and applies the current administrator's data scope to every request.",
  tenantScoped: "Current tenant only",
  createOrganization: "New organization",
  organizationSearchLabel: "Search organizations",
  organizationSearchPlaceholder: "Name, code, type, or path",
  organizationStatusFilter: "Status",
  allOrganizationStatuses: "All statuses",
  organizationDisabled: "Disabled",
  organization: "Organization",
  organizationCode: "Code",
  organizationType: "Type",
  organizationPath: "Hierarchy path",
  organizationParent: "Parent organization",
  organizationSortOrder: "Sort order",
  organizationDetails: "Organization details",
  organizationIdentifier: "Organization ID",
  organizationDepth: "Depth",
  organizationLoading: "Loading organizations…",
  organizationEmptyTitle: "No organizations",
  organizationEmptyBody: "Create the company root, then add divisions, departments, and teams.",
  organizationNoMatchesTitle: "No matching organizations",
  organizationNoMatchesBody: "Change the search or status filter.",
  organizationSaved: "The organization was saved.",
  organizationStatusUpdated: "The organization status was updated.",
  editOrganization: "Edit organization",
  createOrganizationTitle: "Create organization",
  editOrganizationTitle: "Edit organization",
  organizationEditorDescription: "Hierarchy changes are written directly to Identity with optimistic concurrency protection.",
  organizationRoot: "Company root",
  saveOrganization: "Save organization",
  savingOrganization: "Saving…",
  organizationNameHelp: "Use the official team or department name.",
  organizationCodeHelp: "A stable 1–128 character business code.",
  organizationTypeHelp: "Choose the node type that best describes this level.",
  organizationParentHelp: "A node cannot be its own parent.",
  organizationSortOrderHelp: "Lower values appear first among sibling nodes.",
  invalidOrganizationName: "Enter 1–256 plain-text characters.",
  invalidOrganizationCode: "Enter 1–128 plain-text characters.",
  invalidSortOrder: "Enter a whole number from -1,000,000 to 1,000,000.",
  disableOrganizationTitle: "Disable this organization?",
  disableOrganizationDescription: "The hierarchy record remains available for audit, but the node can no longer be selected as active.",
  disableOrganization: "Disable organization",
  enableOrganizationTitle: "Enable this organization?",
  enableOrganizationDescription: "The node becomes active again inside the existing tenant hierarchy.",
  enableOrganization: "Enable organization",
  genericOrganizationError: "Organizations could not be loaded or changed. Refresh and retry.",
  organizationSessionExpired: "Your session has expired. Sign in again before managing organizations.",
  organizationForbidden: "You do not have permission to manage organizations.",
  organizationNotFound: "The organization was not found in the current tenant.",
  organizationConflict: "The organization changed or this update conflicts with its current hierarchy. Refresh before continuing.",
  membersTitle: "Members",
  membersDescription: "Invite and manage human accounts inside the current tenant.",
  memberAuthorityTitle: "Member authority",
  memberAuthorityBody: "Identity applies the current administrator's tenant and data scope. Service and automation accounts are managed separately.",
  humanAccountsOnly: "Human accounts only",
  member: "Member",
  memberName: "Name",
  memberNameHelp: "Use the person's display name.",
  memberEmail: "Sign-in email",
  memberEmailHelp: "Invitation and account recovery messages are sent to this address.",
  memberOrganization: "Organization",
  memberOrganizationHelp: "Choose an active organization visible in your current data scope.",
  selectOrganization: "Select an organization",
  memberWorkerType: "Worker type",
  memberWorkerTypeHelp: "This describes the person's relationship to the organization, not their permissions.",
  memberWorkerNumber: "Worker number",
  memberWorkerNumberHelp: "Optional HR or contractor identifier.",
  memberLocale: "Invitation language",
  memberLocaleHelp: "The preferred language saved on the Identity account.",
  memberIdentifier: "Member ID",
  memberDetails: "Member details",
  memberSearchLabel: "Search members",
  memberSearchPlaceholder: "Name, email, or worker number",
  memberStatusFilter: "Status",
  allMemberStatuses: "All statuses",
  memberDisabledStatus: "Disabled",
  memberCount: "{visible} shown · {total} total",
  membersLoading: "Loading members…",
  membersForbidden: "You do not have permission to view members.",
  memberEmptyTitle: "No members",
  memberEmptyBody: "Invite the first person to create their account securely.",
  memberNoMatchesTitle: "No matching members",
  memberNoMatchesBody: "Change the search or status filter.",
  memberOrganizationsUnavailable: "Organizations could not be loaded. Member creation and invitations are disabled until they are available.",
  inviteMember: "Invite member",
  inviteMemberTitle: "Invite a member",
  inviteMemberDescription: "Identity creates the account and sends a time-limited password setup link. No password is shown to the administrator.",
  sendInvitation: "Send invitation",
  createMemberDirectly: "Create directly",
  createMemberTitle: "Create member directly",
  createMemberDescription: "Create a local account and receive a one-time initial password.",
  directCreateWarningTitle: "Use invitations when possible",
  directCreateWarningBody: "Direct creation reveals one initial password to this browser. It must be delivered through a separate secure channel.",
  savingMember: "Saving…",
  memberInvitationSent: "The invitation was sent and expires {date}.",
  memberInvitationFailed: "The member was created, but delivery failed ({code}). Resend after fixing email delivery.",
  resendInvitation: "Resend invitation",
  resendInvitationTitle: "Send a replacement invitation?",
  resendInvitationDescription: "Identity sends a new time-limited password setup link.",
  resendInvitationImpact: "Do not retry automatically if the network result is unclear; the recipient may otherwise receive multiple messages.",
  disableMember: "Disable member",
  enableMember: "Enable member",
  disableMemberTitle: "Disable this member?",
  disableMemberDescription: "Sign-in is blocked and active sessions are revoked. Business records and audit history remain.",
  enableMemberTitle: "Enable this member?",
  enableMemberDescription: "The member can sign in again, but prior roles or business entitlements are not silently restored.",
  disableMemberImpact: "Sessions revoked: {sessions}; active roles: {roles}; retained profile bindings: {profiles}.",
  memberDisabled: "The member was disabled.",
  memberEnabled: "The member was enabled.",
  initialPasswordTitle: "Save the initial password now",
  initialPasswordDescription: "Identity returns this secret once. Closing this dialog permanently clears it from the module.",
  shownOnce: "Shown once",
  copyPassword: "Copy password",
  copied: "Copied",
  initialPasswordMember: "Account: {name} · {email}",
  passwordSavedClose: "I saved it securely",
  workerEmployee: "Employee",
  workerContractor: "Contractor",
  workerPartner: "Partner staff",
  workerTemporary: "Temporary worker",
  notAssigned: "Not assigned",
  invalidMemberName: "Enter 1–256 plain-text characters.",
  invalidMemberEmail: "Enter a valid email address.",
  memberOrganizationRequired: "Select an organization.",
  invalidWorkerNumber: "Enter at most 128 plain-text characters.",
  genericMemberError: "Members could not be loaded or changed. Refresh and retry.",
  memberSessionExpired: "Your session has expired. Sign in again before managing members.",
  memberNotFound: "The member was not found in the current tenant.",
  memberConflict: "The member changed or this operation conflicts with its current state. Refresh before continuing.",
  rolesTitle: "Roles",
  rolesDescription: "Define tenant roles, capabilities, data scope, and field access from one Identity authority.",
  roleAuthorityTitle: "Authorization authority",
  roleAuthorityBody: "Identity owns the versioned role policy. Global and service-owned roles are inspectable but cannot be changed here.",
  leastPrivilege: "Least privilege",
  createRole: "New role",
  role: "Role",
  roleKey: "Role key",
  roleKeyHelp: "Stable 1–128 character identifier used by policy and audit records.",
  roleName: "Role name",
  roleDescription: "Description",
  roleScope: "Scope",
  allRoleScopes: "All scopes",
  roleScopeTenant: "Tenant",
  roleScopeGlobal: "Global",
  roleAudience: "Audience",
  roleRisk: "Risk",
  roleDisabled: "Disabled",
  roleDetails: "Role details",
  roleSearchLabel: "Search roles",
  roleSearchPlaceholder: "Name, key, or description",
  roleCount: "{visible} shown · {total} total",
  rolesLoading: "Loading roles…",
  rolesForbidden: "You do not have permission to view or manage roles.",
  roleEmptyTitle: "No tenant roles",
  roleEmptyBody: "Create a tenant role, then grant only the capabilities it needs.",
  roleNoMatchesTitle: "No matching roles",
  roleNoMatchesBody: "Change the search or scope filter.",
  roleSaved: "The role definition was published.",
  rolePolicySaved: "The role policy was published.",
  roleDisabledNotice: "The role was disabled.",
  roleDetailsLoading: "Loading role governance…",
  roleSource: "Source owner",
  roleAssignmentMode: "Assignment",
  roleMembers: "Assigned members",
  roleCapabilities: "Capabilities",
  roleFieldRules: "{count} field rules",
  roleGovernanceLinks: "{sets} policy sets · {guardrails} guardrails · {menus} menus",
  globalRoleReadOnly: "This role is owned outside the current tenant. Its policy is read-only here.",
  manageRolePolicy: "Capabilities",
  editRole: "Edit role",
  roleEditorDescription: "Role changes are versioned and require a business reason.",
  businessReason: "Business reason",
  invalidRoleForm: "Complete every required field with plain text and a valid role key.",
  savingRole: "Publishing…",
  saveRole: "Publish role",
  rolePolicyDescription: "Review effective grants, preview impact, then publish one policy section at a time.",
  rolePolicyLoading: "Loading the permission catalog and current grants…",
  capabilitySearchPlaceholder: "Search capability, operation, or permission key",
  functionalPermissions: "Functional permissions and data scope",
  functionalPermissionsHelp: "Each action is granted independently. Data scope constrains which records the role can reach.",
  selectedCapabilities: "{count} selected",
  fieldPermissions: "Field permissions",
  fieldPermissionsHelp: "Use structured rules. Raw policy JSON is never accepted by this management page.",
  addFieldRule: "Add field rule",
  editFieldRule: "Edit field rule",
  noFieldRules: "No field-level overrides.",
  fieldVisible: "Visible",
  fieldHidden: "Hidden",
  fieldEditable: "Editable",
  fieldReadOnly: "Read-only",
  fieldMasked: "Masked",
  fieldResource: "Resource key",
  fieldName: "Field key",
  duplicateFieldRule: "This resource and field already have a rule.",
  saveFieldRule: "Save rule",
  changeImpact: "Change impact",
  changeImpactHelp: "Calculated by Identity from current assignments and catalog risk; the browser does not estimate it.",
  previewImpact: "Preview impact",
  refreshImpact: "Refresh impact",
  affectedUsers: "Affected users",
  addedPermissions: "Added permissions",
  removedPermissions: "Removed permissions",
  highRiskCapabilities: "High-risk capabilities",
  publishFieldPermissions: "Publish fields",
  publishCapabilities: "Publish capabilities",
  disableRoleTitle: "Disable this role?",
  disableRoleDescription: "Identity will preserve audit history. Assigned members or menus can block this operation.",
  disableRole: "Disable role",
  roleImpactUsers: "{count} currently affected users",
  roleImpactRisk: "{count} high-risk capabilities",
  roleSessionExpired: "Your session has expired. Sign in again before managing roles.",
  roleNotFound: "The role was not found in the current tenant.",
  roleConflict: "The role changed or still has assignments. Refresh and review the impact before retrying.",
  genericRoleError: "Roles could not be loaded or changed. Refresh and retry.",
  audienceUser: "Human users",
  audienceService: "Service accounts",
  audienceBusiness: "Business profiles",
  audienceAny: "Any principal",
  assignmentManual: "Administrator assigned",
  assignmentRequest: "Request only",
  assignmentSystem: "System managed",
  riskNormal: "Normal",
  riskElevated: "Elevated",
  riskPrivileged: "Privileged",
  scopeAll: "All records",
  scopeOwner: "Owned records",
  scopeOrg: "Current organization",
  scopeOrgChild: "Organization and children",
  scopeTargetOrg: "Selected organization",
  serviceAccountsTitle: "Service accounts",
  serviceAccountsDescription: "Manage tenant non-human identities, credentials, roles, and effective access.",
  serviceAccountAuthorityTitle: "Non-human identity boundary",
  serviceAccountAuthorityBody: "Identity derives the current tenant and data scope. Platform workload keys remain a separate trust boundary.",
  noHumanPassword: "No human password",
  createServiceAccount: "Create account",
  createServiceAccountTitle: "Create a service account",
  createServiceAccountDescription: "Create one non-human identity for one explicit workload purpose.",
  serviceAccount: "Account",
  serviceAccountName: "Display name",
  serviceAccountEmail: "Identifier email",
  serviceAccountType: "Account type",
  serviceAccountTypeService: "Service",
  serviceAccountTypeAutomation: "Automation",
  serviceAccountIdentifier: "Account ID",
  serviceAccountDetails: "Service account details",
  serviceAccountDetailsLoading: "Loading credentials and access…",
  serviceAccountSearchLabel: "Search service accounts",
  serviceAccountSearchPlaceholder: "Name or identifier email",
  serviceAccountCount: "{visible} shown · {total} total",
  serviceAccountsLoading: "Loading service accounts…",
  serviceAccountsForbidden: "You do not have permission to view service accounts.",
  serviceAccountEmptyTitle: "No accounts of this type",
  serviceAccountEmptyBody: "Create a single-purpose non-human identity when a workload cannot use managed identity.",
  serviceAccountNoMatchesTitle: "No matching service accounts",
  serviceAccountNoMatchesBody: "Change the search or status filter.",
  serviceAccountNoPasswordWarning: "This account cannot sign in as a person and Identity will not issue an initial password.",
  invalidServiceAccountForm: "Enter a plain-text name, valid email, account type, and active organization.",
  serviceAccountCreated: "The service account was created without a human password.",
  serviceAccountUpdated: "The service account access details were updated.",
  disableServiceAccount: "Disable account",
  enableServiceAccount: "Enable account",
  disableServiceAccountTitle: "Disable this service account?",
  disableServiceAccountDescription: "Identity will block the account and revoke active access while preserving business and audit facts.",
  enableServiceAccountTitle: "Enable this service account?",
  enableServiceAccountDescription: "The identity becomes active again. Prior credentials and entitlements are not silently recreated.",
  disableServiceAccountImpact: "Sessions revoked: {sessions}; active roles: {roles}; retained profile bindings: {profiles}.",
  serviceAccountDisabled: "The service account was disabled.",
  serviceAccountEnabled: "The service account was enabled.",
  serviceCredentials: "Credentials",
  serviceCredentialHelp: "Compatibility credentials are exact-scope secrets. Prefer workload identity where available.",
  noServiceCredentials: "No credentials have been issued.",
  issueCredential: "Issue credential",
  issueCredentialTitle: "Issue a scoped credential",
  issueCredentialDescription: "The token is returned once. Define every audience and grant explicitly.",
  credentialLabel: "Credential label",
  credentialApplication: "Application key",
  credentialApplicationHelp: "Fixed to this account ID; it cannot be changed.",
  credentialAudiences: "Exact audiences",
  credentialGrants: "Exact grants",
  addAudience: "Add audience",
  addGrant: "Add grant",
  grantResource: "Resource",
  grantAction: "Action",
  credentialExpiry: "Expiry",
  credentialExpiryHelp: "Defaults to 90 days and cannot exceed one year.",
  credentialExactScopeWarning: "These identifiers are exact. Identity has no browser grant catalog, so verify them against the consuming service before issuing.",
  invalidServiceCredentialForm: "Use unique exact identifiers, at least one audience and grant, and a valid future expiry.",
  credentialSecretTitle: "Copy this credential now",
  credentialSecretDescription: "Identity stores only a digest. This token cannot be shown again.",
  credentialSecretLostWarning: "Closing this dialog removes the token from memory. If it is lost, rotate the credential.",
  copyCredential: "Copy credential",
  credentialSavedClose: "I saved it securely",
  rotateCredential: "Rotate",
  rotateCredentialTitle: "Rotate this credential?",
  rotateCredentialDescription: "Identity creates a replacement token and atomically revokes the selected credential.",
  revokeCredential: "Revoke",
  revokeCredentialTitle: "Revoke this credential?",
  revokeCredentialDescription: "The token stops authorizing new requests. Audit metadata remains.",
  serviceRoles: "Role assignments",
  serviceRolesHelp: "Roles are selected from Identity; permissions are never inferred from a role name.",
  noServiceRoles: "No roles are assigned.",
  assignRole: "Assign role",
  assignRoleTitle: "Assign a service role",
  assignRoleDescription: "Choose an assignable role and record the business reason.",
  roleValidUntil: "Valid until (optional)",
  roleValidUntilHelp: "Use a short assignment window when permanent access is unnecessary.",
  invalidServiceRoleForm: "Select a role and enter a 3–512 character plain-text reason.",
  revokeRole: "Revoke role",
  revokeRoleTitle: "Revoke this role assignment?",
  revokeRoleDescription: "Role {role} will stop contributing access. Record why it is being revoked.",
  effectiveAccess: "Effective access",
  effectiveRoleCount: "{count} effective roles",
  effectivePermissionCount: "{count} permissions",
  effectiveFieldCount: "{count} field rules",
  effectiveAccessUnavailable: "Effective access is unavailable to the current administrator.",
  serviceAccountNotFound: "The service account was not found in the current tenant.",
  serviceAccountConflict: "The account or authorization changed. Refresh before retrying.",
  genericServiceAccountError: "Service accounts could not be loaded or changed. Refresh and retry.",
  yes: "Yes",
  no: "No",
  ssoTitle: "Single sign-on",
  ssoDescription: "Configure tenant-owned identity providers, verified domains, and login policy.",
  ssoAuthorityTitle: "Tenant authentication boundary",
  ssoAuthorityBody: "Identity resolves credentials inside the current tenant for each request. Provider secrets are never returned to the browser.",
  ssoTenantOnly: "Current tenant only",
  ssoTabProviders: "Identity providers",
  ssoTabDomains: "Verified domains",
  ssoTabPolicy: "Login policy",
  ssoLoading: "Loading single sign-on settings…",
  ssoForbidden: "You do not have permission to manage single sign-on.",
  ssoGenericError: "Single sign-on settings could not be loaded or changed. Refresh and try again.",
  ssoConflict: "The configuration changed. Refresh before publishing again.",
  ssoProvidersHelp: "Connect OIDC or SAML providers and review their readiness before enabling them.",
  ssoProvidersForbidden: "You do not have permission to view identity providers.",
  ssoProvidersEmptyTitle: "No identity providers",
  ssoProvidersEmptyBody: "Add the first provider without disabling local password sign-in.",
  ssoAddProvider: "Add provider",
  ssoProvider: "Provider",
  ssoProviderDetails: "Provider details",
  ssoProviderSaved: "{provider} was saved.",
  ssoProtocol: "Protocol",
  ssoIssuer: "Issuer",
  ssoJIT: "Just-in-time users",
  ssoEnabled: "Enabled",
  ssoNeedsAttention: "Needs attention",
  ssoEditProvider: "Edit provider",
  ssoAddProviderTitle: "Add identity provider",
  ssoEditProviderTitle: "Edit identity provider",
  ssoDialogDescription: "Secrets stay in this dialog only and are replaced only when a new value is submitted.",
  ssoStepIdentity: "Identity",
  ssoStepConnection: "Connection",
  ssoStepAccess: "Access",
  ssoProviderKey: "Provider key",
  ssoProviderKeyHelp: "Stable lowercase key used by policy and audit records.",
  ssoProviderName: "Display name",
  ssoAuthorizationURL: "Authorization URL",
  ssoTokenURL: "Token URL",
  ssoUserInfoURL: "UserInfo URL",
  ssoClientID: "Client ID / Entity ID",
  ssoClientSecret: "Client secret",
  ssoCertificate: "Signing certificate bundle",
  ssoCertificateHelp: "Paste up to four PEM certificates for controlled certificate rollover. Private keys are rejected.",
  ssoSecretReplaceHelp: "Leave blank while editing to keep the existing secret. The current value is never returned.",
  ssoCallbackURL: "Callback URL",
  ssoCallbackFixedHelp: "Fixed to this console origin and validated by the server.",
  ssoScope: "OIDC scopes",
  ssoJITLabel: "Create users after successful sign-in",
  ssoJITHelp: "Assign only the selected default role or an exact claim mapping.",
  ssoDefaultRole: "Default role",
  ssoNoDefaultRole: "No default role",
  ssoClaimMappings: "Claim-to-role mappings",
  ssoClaimMappingsHelp: "Use structured exact-match rules; raw policy JSON is not accepted.",
  ssoAddMapping: "Add mapping",
  ssoNoMappings: "No claim mappings",
  ssoClaim: "Claim",
  ssoMatch: "Exact value",
  ssoRole: "Role",
  ssoRemoveMapping: "Remove mapping",
  ssoBack: "Back",
  ssoNext: "Next",
  ssoSave: "Save provider",
  ssoSaving: "Saving…",
  ssoProviderInvalid: "Enter a valid provider key, name, and protocol.",
  ssoConnectionInvalid: "Enter public HTTPS endpoints, a client identifier, and the required secret or certificate.",
  ssoAccessInvalid: "Complete every structured mapping and choose a role when just-in-time creation is enabled.",
  ssoCheckStatus: "Readiness",
  ssoCheckUnavailable: "Readiness details are unavailable for your current permission.",
  ssoCheckConfigured: "Configured",
  ssoCheckReview: "Manual provider review required",
  ssoCheckBlocked: "Missing configuration",
  ssoCheckFailed: "Provider check failed",
  ssoConfiguredSecret: "Configured · hidden",
  ssoNoSecret: "Not configured",
  ssoDomainsHelp: "Prove ownership before a domain can participate in tenant discovery or policy.",
  ssoDomainsForbidden: "You do not have permission to view verified domains.",
  ssoDomainsEmptyTitle: "No enterprise domains",
  ssoDomainsEmptyBody: "Add a domain to create a DNS ownership challenge.",
  ssoAddDomain: "Add domain",
  ssoAddDomainTitle: "Add enterprise domain",
  ssoAddDomainDescription: "Identity generates a tenant-scoped DNS challenge. It does not accept wildcard domains.",
  ssoDomain: "Domain",
  ssoDomainHelp: "Enter the registrable domain without a scheme, path, or wildcard.",
  ssoDomainInvalid: "Enter a valid domain name.",
  ssoCreateChallenge: "Create DNS challenge",
  ssoDomainCreated: "DNS challenge created for {domain}.",
  ssoDomainVerified: "{domain} is verified.",
  ssoDomainPending: "Pending verification",
  ssoDomainVerifiedStatus: "Verified",
  ssoDNSName: "DNS record name",
  ssoDNSValue: "DNS record value",
  ssoVerifyNow: "Verify now",
  ssoVerifyDomainTitle: "Verify domain ownership?",
  ssoVerifyDomainDescription: "Identity will resolve the current DNS record for {domain}. Verification fails closed when the challenge is missing or expired.",
  ssoPolicyHelp: "Control local password and enrolled MFA behavior without creating an administrator lockout.",
  ssoPolicyForbidden: "You do not have permission to view the login policy.",
  ssoEditPolicy: "Edit policy",
  ssoEditPolicyTitle: "Edit login policy",
  ssoEditPolicyDescription: "Publish one revision after reviewing the lockout impact.",
  ssoLocalPassword: "Local password sign-in",
  ssoLocalPasswordHelp: "Keep enabled until at least one provider has been validated in production.",
  ssoMFAWhenEnrolled: "MFA for enrolled users",
  ssoMFAHelp: "Require the enrolled factor after primary authentication.",
  ssoEnabledProviders: "Enabled providers",
  ssoRevision: "Policy revision {revision}",
  ssoAllowed: "Allowed",
  ssoBlocked: "Blocked",
  ssoRequired: "Required",
  ssoOptional: "Optional",
  ssoPolicyWarning: "Disabling the last viable sign-in path can lock every tenant administrator out.",
  ssoPolicyLockout: "Enable and validate an identity provider before disabling local password sign-in.",
  ssoPublishPolicy: "Publish policy",
  ssoPolicySaved: "Login policy revision {revision} was published.",
  all: "All",
  confirm: "Confirm",
  accessTitle: "Access governance",
  accessDescription: "Find stale or drifting authorization and review each active role assignment with current Identity evidence.",
  accessAuthorityTitle: "Identity authorization boundary",
  accessAuthorityBody: "Identity scopes every governance fact to the authenticated tenant and applies each decision atomically with audit evidence.",
  accessHealth: "Authorization health",
  accessHealthHelp: "Rule-derived findings are evidence, not automated recommendations.",
  accessOrphanPermissions: "Orphan permissions",
  accessRolesWithoutMembers: "Roles without members",
  accessExpiredEntitlements: "Expired access",
  accessUnboundAssignments: "Unbound assignments",
  accessAuthorizationDrift: "Authorization drift",
  accessReviews: "Access reviews",
  accessReviewStatus: "Access review status",
  accessOpen: "Open",
  accessCompleted: "Completed",
  accessPending: "Pending",
  accessPendingCount: "{count} pending · {total} total",
  accessLoading: "Loading access governance…",
  accessForbidden: "Access governance is unavailable",
  accessForbiddenBody: "The current principal has no report or review-list capability.",
  accessGenericError: "Access governance could not be loaded or changed. Refresh and retry.",
  accessConflict: "This review item changed. Refresh before submitting a new decision.",
  accessTooLarge: "The review exceeds the safe browser projection limit. Narrow the review at the Identity owner.",
  accessEmptyTitle: "No review items",
  accessEmptyBody: "Start a bounded review to inspect current active role assignments.",
  accessStartReview: "Start access review",
  accessStartReviewHelp: "Choose the evidence window and a deadline. Identity generates items from current active assignments.",
  accessPeriodStart: "Evidence period starts",
  accessPeriodEnd: "Evidence period ends",
  accessPeriodInvalid: "Use a start before the end and a due time on or after the period end.",
  accessCreate: "Create review",
  accessCreating: "Creating…",
  accessReviewCreated: "The access review was created and audited.",
  accessUser: "User",
  accessRole: "Role",
  accessRisk: "Risk",
  accessPriority: "Priority",
  accessLastUsed: "Last used",
  accessDue: "Due",
  accessReview: "Review",
  accessDetails: "Details",
  accessReviewItem: "Access review item",
  accessPriorityLow: "Low",
  accessPriorityMedium: "Medium",
  accessPriorityHigh: "High",
  accessPriorityCritical: "Critical",
  accessEvidence: "Decision evidence",
  accessNoPriorityReasons: "No elevated priority reason was recorded.",
  accessPermissionSummary: "{total} permissions · {abnormal} unavailable or changed",
  accessDecision: "Decision",
  accessKeep: "Keep access",
  accessRevoke: "Revoke access",
  accessReduceScope: "Replace with lower access",
  accessSetExpiry: "Set an expiry",
  accessReplacementRole: "Replacement role ID",
  accessExpiry: "Access expires",
  accessReasonHelp: "Required plain-text evidence. It is written to the audit record.",
  accessSubmitDecision: "Submit decision",
  accessSubmitting: "Submitting…",
  accessDecisionSaved: "The decision was applied and audited.",
  accessDecisionReplayed: "The existing idempotent decision was returned.",
  accessAlreadyDecided: "This item has already been decided.",
  accessDecisionForbidden: "You may inspect this item but cannot decide it.",
  accessConfirmDecision: "Apply this access change?",
  accessConfirmRevoke: "Identity will revoke the current role assignment immediately.",
  accessConfirmReduce: "Identity will revoke the current role and grant only the validated lower-access role in one transaction.",
  accessConfirmExpiry: "Identity will add the selected future expiry to this assignment."
}, S2 = {
  pageTitle: "ワークロードキー",
  pageDescription: "プラットフォームのワークロードが使用する公開鍵をローテーションおよび失効します。",
  authorityTitle: "Identity の権限境界",
  authorityBody: "この画面には現在のテナントの公開メタデータのみ表示されます。秘密鍵やトークンは一切扱いません。",
  rotateKey: "キーをローテーション",
  rotateFrom: "このキーからローテーション",
  searchLabel: "現在のページを検索",
  searchPlaceholder: "アプリ、Key ID、サブジェクト、指紋",
  statusFilter: "ステータス",
  allStatuses: "すべてのステータス",
  active: "有効",
  revoked: "失効済み",
  expired: "期限切れ",
  columns: "列",
  application: "アプリケーション",
  keyId: "Key ID",
  subject: "サブジェクト",
  status: "ステータス",
  fingerprint: "指紋",
  expires: "有効期限",
  actions: "操作",
  details: "キーの詳細",
  authorizationRevision: "認可リビジョン",
  permissions: "権限",
  created: "作成日時",
  updated: "更新日時",
  never: "無期限",
  close: "閉じる",
  revoke: "キーを失効",
  previousPage: "前へ",
  nextPage: "次へ",
  pageNumber: "{page} ページ",
  visibleCount: "このページの {loaded} 件中 {visible} 件を表示",
  loading: "ワークロードキーを読み込んでいます…",
  emptyTitle: "ワークロードキーがありません",
  emptyBody: "最初のワークロード認可は、任意の管理操作ではなく、レビュー済みのデプロイブートストラップで作成します。",
  noMatchesTitle: "一致するキーがありません",
  noMatchesBody: "検索またはステータスを変更してください。フィルターは現在のサーバーページにのみ適用されます。",
  retry: "再試行",
  refresh: "更新",
  sessionExpired: "セッションの有効期限が切れました。再度サインインしてください。",
  forbidden: "ワークロードキーを管理する権限がありません。",
  notFound: "現在のテナントにこのキーはありません。",
  conflict: "キーの状態が変更されたか、操作が競合しています。更新してから続行してください。",
  genericError: "ワークロードキーを読み込めませんでした。操作を変えずに再試行してください。",
  rotateTitle: "ローテーション後の公開鍵を登録",
  rotateDescription: "先に代替キーを作成し、ワークロードへ配備して確認してから、古いキーを失効してください。",
  sourceKey: "元のキー",
  sourceKeyHelp: "認可はこの有効なキーからコピーされ、ここでは編集できません。",
  newKeyId: "新しい Key ID",
  newKeyIdHelp: "ワークロードの署名処理に設定した識別子を入力します。",
  publicKey: "Ed25519 公開鍵",
  publicKeyHelp: "パディングなし Base64URL で、デコード後は 32 バイトです。秘密鍵や PEM は貼り付けないでください。",
  optionalExpiry: "有効期限（任意）",
  operationReason: "操作理由",
  rotateReasonPlaceholder: "このキーをローテーションする理由",
  cancel: "キャンセル",
  registerKey: "公開鍵を登録",
  registering: "登録中…",
  fieldRequired: "必須項目です。",
  invalidIdentifier: "1～128 文字の英数字、ピリオド、アンダースコア、コロン、ハイフンを使用し、英数字で始めてください。",
  sameKeyId: "代替キーには別の Key ID が必要です。",
  invalidPublicKey: "32 バイトの Ed25519 生公開鍵をパディングなし Base64URL で入力してください。",
  privateKeyRejected: "PEM/OpenSSH の秘密鍵文書は登録できません。ブラウザーでは 32 バイトの公開鍵と秘密 Seed を判別できないため、ワークロード境界から公開鍵をエクスポートして貼り付けてください。",
  invalidExpiry: "有効期限は未来の日時にしてください。",
  invalidReason: "マークアップを含まない 3～512 文字のプレーンテキストを入力してください。",
  rotateSuccess: "新しい公開鍵が有効になりました。元のキーを失効する前に配備して確認してください。",
  revokeTitle: "ワークロードキーを失効しますか？",
  revokeDescription: "ワークロードはこのキーでサービスプリンシパルを取得できなくなります。監査履歴は削除されません。",
  revokeReasonPlaceholder: "このキーを失効する理由",
  confirmRevoke: "キーを失効",
  revoking: "失効中…",
  revokeSuccess: "ワークロードキーを失効しました。",
  permissionAudience: "Audience",
  permissionGrant: "Grant",
  readOnly: "公開メタデータのみ",
  currentPageOnly: "フィルターは現在のページのみ",
  permissionDeniedAction: "現在のロールではこの操作を実行できません。",
  sourceUnavailable: "有効で期限切れでない元のキーを選択してください。",
  organizationsTitle: "組織管理",
  organizationsDescription: "Identity で現在のテナントの組織階層とライフサイクルを管理します。",
  organizationAuthorityTitle: "組織情報の権威",
  organizationAuthorityBody: "組織階層は Identity が一元管理し、すべてのリクエストに管理者のデータスコープを適用します。",
  tenantScoped: "現在のテナントのみ",
  createOrganization: "組織を作成",
  organizationSearchLabel: "組織を検索",
  organizationSearchPlaceholder: "名前、コード、種類、階層パス",
  organizationStatusFilter: "ステータス",
  allOrganizationStatuses: "すべてのステータス",
  organizationDisabled: "無効",
  organization: "組織",
  organizationCode: "コード",
  organizationType: "種類",
  organizationPath: "階層パス",
  organizationParent: "親組織",
  organizationSortOrder: "表示順",
  organizationDetails: "組織の詳細",
  organizationIdentifier: "組織 ID",
  organizationDepth: "階層の深さ",
  organizationLoading: "組織を読み込み中…",
  organizationEmptyTitle: "組織がありません",
  organizationEmptyBody: "会社のルートを作成してから、事業部、部門、チームを追加してください。",
  organizationNoMatchesTitle: "一致する組織がありません",
  organizationNoMatchesBody: "検索語またはステータスを変更してください。",
  organizationSaved: "組織を保存しました。",
  organizationStatusUpdated: "組織のステータスを更新しました。",
  editOrganization: "組織を編集",
  createOrganizationTitle: "組織を作成",
  editOrganizationTitle: "組織を編集",
  organizationEditorDescription: "階層の変更は、楽観的並行性制御を使用して Identity に直接保存されます。",
  organizationRoot: "会社ルート",
  saveOrganization: "組織を保存",
  savingOrganization: "保存中…",
  organizationNameHelp: "正式なチーム名または部門名を使用してください。",
  organizationCodeHelp: "1～128 文字の安定した業務コードを入力します。",
  organizationTypeHelp: "この階層を最も適切に表す種類を選択します。",
  organizationParentHelp: "自分自身を親組織に指定することはできません。",
  organizationSortOrderHelp: "同じ親の中では小さい値が先に表示されます。",
  invalidOrganizationName: "1～256 文字のプレーンテキストを入力してください。",
  invalidOrganizationCode: "1～128 文字のプレーンテキストを入力してください。",
  invalidSortOrder: "-1,000,000 から 1,000,000 の整数を入力してください。",
  disableOrganizationTitle: "この組織を無効にしますか？",
  disableOrganizationDescription: "監査用の階層記録は保持されますが、有効な組織ノードとして選択できなくなります。",
  disableOrganization: "組織を無効化",
  enableOrganizationTitle: "この組織を有効にしますか？",
  enableOrganizationDescription: "現在のテナントの既存階層内でノードが再び有効になります。",
  enableOrganization: "組織を有効化",
  genericOrganizationError: "組織を読み込みまたは変更できませんでした。更新して再試行してください。",
  organizationSessionExpired: "セッションの有効期限が切れました。再度サインインして組織を管理してください。",
  organizationForbidden: "組織を管理する権限がありません。",
  organizationNotFound: "現在のテナントにこの組織はありません。",
  organizationConflict: "組織が変更されたか、階層の更新が競合しています。更新してから続行してください。",
  membersTitle: "メンバー管理",
  membersDescription: "現在のテナントの人間ユーザーを招待して管理します。",
  memberAuthorityTitle: "メンバー権限境界",
  memberAuthorityBody: "Identity は現在の管理者のテナントとデータスコープを適用します。サービスおよび自動化アカウントは別に管理します。",
  humanAccountsOnly: "人間ユーザーのみ",
  member: "メンバー",
  memberName: "名前",
  memberNameHelp: "正式な表示名を入力してください。",
  memberEmail: "サインイン用メール",
  memberEmailHelp: "招待とアカウント復旧メールはこのアドレスに送信されます。",
  memberOrganization: "所属組織",
  memberOrganizationHelp: "現在のデータスコープで表示できる有効な組織を選択します。",
  selectOrganization: "組織を選択",
  memberWorkerType: "就業区分",
  memberWorkerTypeHelp: "組織との関係を示すもので、権限は付与しません。",
  memberWorkerNumber: "従業員番号",
  memberWorkerNumberHelp: "任意の人事または契約者識別子です。",
  memberLocale: "招待言語",
  memberLocaleHelp: "Identity アカウントの優先言語としても保存されます。",
  memberIdentifier: "メンバー ID",
  memberDetails: "メンバー詳細",
  memberSearchLabel: "メンバーを検索",
  memberSearchPlaceholder: "名前、メール、従業員番号",
  memberStatusFilter: "ステータス",
  allMemberStatuses: "すべてのステータス",
  memberDisabledStatus: "無効",
  memberCount: "{visible} 件表示 · 全 {total} 件",
  membersLoading: "メンバーを読み込み中…",
  membersForbidden: "メンバーを表示する権限がありません。",
  memberEmptyTitle: "メンバーがいません",
  memberEmptyBody: "最初のメンバーを招待して安全にアカウントを作成します。",
  memberNoMatchesTitle: "一致するメンバーがいません",
  memberNoMatchesBody: "検索条件またはステータスを変更してください。",
  memberOrganizationsUnavailable: "組織を読み込めませんでした。利用可能になるまでメンバーの作成と招待は無効です。",
  inviteMember: "メンバーを招待",
  inviteMemberTitle: "メンバーを招待",
  inviteMemberDescription: "Identity がアカウントを作成し、期限付きのパスワード設定リンクを送信します。管理者にはパスワードを表示しません。",
  sendInvitation: "招待を送信",
  createMemberDirectly: "直接作成",
  createMemberTitle: "メンバーを直接作成",
  createMemberDescription: "ローカルアカウントを作成し、初期パスワードを一度だけ表示します。",
  directCreateWarningTitle: "可能な限り招待を使用してください",
  directCreateWarningBody: "直接作成では、このブラウザーに初期パスワードが一度表示されます。別の安全な経路で渡してください。",
  savingMember: "保存中…",
  memberInvitationSent: "招待を送信しました。有効期限は {date} です。",
  memberInvitationFailed: "メンバーは作成されましたが、配信に失敗しました（{code}）。メール配信を修正して再送してください。",
  resendInvitation: "招待を再送",
  resendInvitationTitle: "新しい招待リンクを送信しますか？",
  resendInvitationDescription: "Identity が新しい期限付きパスワード設定リンクを送信します。",
  resendInvitationImpact: "ネットワーク結果が不明な場合は自動再試行しないでください。複数のメールが届く可能性があります。",
  disableMember: "メンバーを無効化",
  enableMember: "メンバーを有効化",
  disableMemberTitle: "このメンバーを無効にしますか？",
  disableMemberDescription: "サインインを禁止し、アクティブなセッションを失効させます。業務記録と監査履歴は保持されます。",
  enableMemberTitle: "このメンバーを有効にしますか？",
  enableMemberDescription: "再度サインインできますが、以前のロールや業務権限は自動的に復元されません。",
  disableMemberImpact: "失効セッション: {sessions}、有効ロール: {roles}、保持されるプロファイル連携: {profiles}。",
  memberDisabled: "メンバーを無効にしました。",
  memberEnabled: "メンバーを有効にしました。",
  initialPasswordTitle: "初期パスワードを今すぐ保存",
  initialPasswordDescription: "Identity が平文を返すのは今回だけです。このダイアログを閉じるとモジュールから完全に消去されます。",
  shownOnce: "一度だけ表示",
  copyPassword: "パスワードをコピー",
  copied: "コピー済み",
  initialPasswordMember: "アカウント: {name} · {email}",
  passwordSavedClose: "安全に保存しました",
  workerEmployee: "従業員",
  workerContractor: "契約者",
  workerPartner: "パートナー要員",
  workerTemporary: "一時スタッフ",
  notAssigned: "未設定",
  invalidMemberName: "1～256 文字のプレーンテキストを入力してください。",
  invalidMemberEmail: "有効なメールアドレスを入力してください。",
  memberOrganizationRequired: "所属組織を選択してください。",
  invalidWorkerNumber: "128 文字以内のプレーンテキストを入力してください。",
  genericMemberError: "メンバーを読み込みまたは変更できませんでした。更新して再試行してください。",
  memberSessionExpired: "セッションの有効期限が切れました。再度サインインしてメンバーを管理してください。",
  memberNotFound: "現在のテナントにこのメンバーはありません。",
  memberConflict: "メンバーが変更されたか、現在の状態と操作が競合しています。更新してから続行してください。",
  rolesTitle: "ロールと権限",
  rolesDescription: "単一の Identity 権威からテナントロール、機能権限、データ範囲、フィールドアクセスを定義します。",
  roleAuthorityTitle: "認可の権威",
  roleAuthorityBody: "Identity がバージョン管理されたロールポリシーを保持します。グローバルまたはサービス所有ロールは参照のみです。",
  leastPrivilege: "最小権限",
  createRole: "ロールを作成",
  role: "ロール",
  roleKey: "ロールキー",
  roleKeyHelp: "ポリシーと監査で安定して参照する 1～128 文字の識別子です。",
  roleName: "ロール名",
  roleDescription: "説明",
  roleScope: "スコープ",
  allRoleScopes: "すべてのスコープ",
  roleScopeTenant: "テナント",
  roleScopeGlobal: "グローバル",
  roleAudience: "対象",
  roleRisk: "リスク",
  roleDisabled: "無効",
  roleDetails: "ロール詳細",
  roleSearchLabel: "ロールを検索",
  roleSearchPlaceholder: "名前、キー、説明",
  roleCount: "{visible} 件表示 · 合計 {total} 件",
  rolesLoading: "ロールを読み込み中…",
  rolesForbidden: "ロールを表示または管理する権限がありません。",
  roleEmptyTitle: "テナントロールがありません",
  roleEmptyBody: "テナントロールを作成し、必要な機能だけを付与してください。",
  roleNoMatchesTitle: "一致するロールがありません",
  roleNoMatchesBody: "検索またはスコープを変更してください。",
  roleSaved: "ロール定義を公開しました。",
  rolePolicySaved: "ロールポリシーを公開しました。",
  roleDisabledNotice: "ロールを無効にしました。",
  roleDetailsLoading: "ロールガバナンスを読み込み中…",
  roleSource: "ソース所有者",
  roleAssignmentMode: "割り当て",
  roleMembers: "割り当て済みメンバー",
  roleCapabilities: "機能権限",
  roleFieldRules: "フィールドルール {count} 件",
  roleGovernanceLinks: "ポリシーセット {sets} · ガードレール {guardrails} · メニュー {menus}",
  globalRoleReadOnly: "このロールは現在のテナント外で所有されています。ここでは参照のみ可能です。",
  manageRolePolicy: "権限ポリシー",
  editRole: "ロールを編集",
  roleEditorDescription: "ロール変更はバージョン管理され、業務上の理由が必要です。",
  businessReason: "業務上の理由",
  invalidRoleForm: "有効なロールキーとプレーンテキストで必須項目を入力してください。",
  savingRole: "公開中…",
  saveRole: "ロールを公開",
  rolePolicyDescription: "現在の権限を確認し、影響をプレビューしてから各ポリシーを公開します。",
  rolePolicyLoading: "権限カタログと現在の付与を読み込み中…",
  capabilitySearchPlaceholder: "機能、操作、権限キーを検索",
  functionalPermissions: "機能権限とデータスコープ",
  functionalPermissionsHelp: "各操作を個別に付与し、データスコープでアクセス可能なレコードを制限します。",
  selectedCapabilities: "{count} 件選択",
  fieldPermissions: "フィールド権限",
  fieldPermissionsHelp: "構造化ルールのみ使用します。この管理画面は生のポリシー JSON を受け付けません。",
  addFieldRule: "フィールドルールを追加",
  editFieldRule: "フィールドルールを編集",
  noFieldRules: "フィールド上書きはありません。",
  fieldVisible: "表示",
  fieldHidden: "非表示",
  fieldEditable: "編集可",
  fieldReadOnly: "読み取り専用",
  fieldMasked: "マスク",
  fieldResource: "リソースキー",
  fieldName: "フィールドキー",
  duplicateFieldRule: "同じリソースとフィールドのルールが既にあります。",
  saveFieldRule: "ルールを保存",
  changeImpact: "変更の影響",
  changeImpactHelp: "現在の割り当てとカタログのリスクから Identity が計算します。ブラウザーでは推定しません。",
  previewImpact: "影響をプレビュー",
  refreshImpact: "影響を再計算",
  affectedUsers: "影響ユーザー",
  addedPermissions: "追加権限",
  removedPermissions: "削除権限",
  highRiskCapabilities: "高リスク機能",
  publishFieldPermissions: "フィールド権限を公開",
  publishCapabilities: "機能権限を公開",
  disableRoleTitle: "このロールを無効にしますか？",
  disableRoleDescription: "監査履歴は保持されます。メンバーまたはメニューの割り当てがある場合は拒否されます。",
  disableRole: "ロールを無効化",
  roleImpactUsers: "現在 {count} ユーザーに影響",
  roleImpactRisk: "高リスク機能 {count} 件",
  roleSessionExpired: "セッションの有効期限が切れました。再度サインインしてロールを管理してください。",
  roleNotFound: "現在のテナントにこのロールはありません。",
  roleConflict: "ロールが変更されたか割り当てが残っています。更新して影響を再確認してください。",
  genericRoleError: "ロールを読み込みまたは変更できませんでした。更新して再試行してください。",
  audienceUser: "人間ユーザー",
  audienceService: "サービスアカウント",
  audienceBusiness: "業務プロファイル",
  audienceAny: "すべてのプリンシパル",
  assignmentManual: "管理者による割り当て",
  assignmentRequest: "申請のみ",
  assignmentSystem: "システム管理",
  riskNormal: "通常",
  riskElevated: "高め",
  riskPrivileged: "特権",
  scopeAll: "すべてのレコード",
  scopeOwner: "所有レコード",
  scopeOrg: "現在の組織",
  scopeOrgChild: "組織と配下",
  scopeTargetOrg: "指定した組織",
  serviceAccountsTitle: "サービスアカウント",
  serviceAccountsDescription: "テナントの非人間 ID、資格情報、ロール、有効なアクセスを管理します。",
  serviceAccountAuthorityTitle: "非人間 ID の境界",
  serviceAccountAuthorityBody: "Identity は現在の管理者からテナントとデータ範囲を導出します。プラットフォームのワークロードキーは別の信頼境界です。",
  noHumanPassword: "人間用パスワードなし",
  createServiceAccount: "アカウントを作成",
  createServiceAccountTitle: "サービスアカウントを作成",
  createServiceAccountDescription: "明確な 1 つのワークロード用途に対して非人間 ID を 1 つ作成します。",
  serviceAccount: "アカウント",
  serviceAccountName: "表示名",
  serviceAccountEmail: "識別メール",
  serviceAccountType: "アカウント種別",
  serviceAccountTypeService: "サービス",
  serviceAccountTypeAutomation: "自動化",
  serviceAccountIdentifier: "アカウント ID",
  serviceAccountDetails: "サービスアカウントの詳細",
  serviceAccountDetailsLoading: "資格情報とアクセスを読み込み中…",
  serviceAccountSearchLabel: "サービスアカウントを検索",
  serviceAccountSearchPlaceholder: "名前または識別メール",
  serviceAccountCount: "{visible} 件表示 · 合計 {total} 件",
  serviceAccountsLoading: "サービスアカウントを読み込み中…",
  serviceAccountsForbidden: "サービスアカウントを表示する権限がありません。",
  serviceAccountEmptyTitle: "この種別のアカウントはありません",
  serviceAccountEmptyBody: "マネージド ID を利用できない場合にのみ、単一用途の非人間 ID を作成してください。",
  serviceAccountNoMatchesTitle: "一致するサービスアカウントがありません",
  serviceAccountNoMatchesBody: "検索またはステータスの条件を変更してください。",
  serviceAccountNoPasswordWarning: "このアカウントは人としてサインインできず、Identity は初期パスワードを発行しません。",
  invalidServiceAccountForm: "プレーンテキストの名前、有効なメール、種別、有効な組織を入力してください。",
  serviceAccountCreated: "人間用パスワードを発行せずにサービスアカウントを作成しました。",
  serviceAccountUpdated: "サービスアカウントのアクセス詳細を更新しました。",
  disableServiceAccount: "アカウントを無効化",
  enableServiceAccount: "アカウントを有効化",
  disableServiceAccountTitle: "このサービスアカウントを無効にしますか？",
  disableServiceAccountDescription: "Identity はアクセスを停止して有効なアクセスを取り消し、業務および監査の事実は保持します。",
  enableServiceAccountTitle: "このサービスアカウントを有効にしますか？",
  enableServiceAccountDescription: "ID は再び有効になります。以前の資格情報や権限は自動復元されません。",
  disableServiceAccountImpact: "セッション取消: {sessions}、有効ロール: {roles}、保持するプロファイル紐付け: {profiles}。",
  serviceAccountDisabled: "サービスアカウントを無効にしました。",
  serviceAccountEnabled: "サービスアカウントを有効にしました。",
  serviceCredentials: "資格情報",
  serviceCredentialHelp: "互換資格情報は厳密な範囲のシークレットです。利用可能ならワークロード ID を優先してください。",
  noServiceCredentials: "資格情報は発行されていません。",
  issueCredential: "資格情報を発行",
  issueCredentialTitle: "範囲を限定した資格情報を発行",
  issueCredentialDescription: "Token は一度だけ返されます。Audience と Grant を明示してください。",
  credentialLabel: "資格情報ラベル",
  credentialApplication: "アプリケーションキー",
  credentialApplicationHelp: "このアカウント ID に固定され、変更できません。",
  credentialAudiences: "厳密な Audience",
  credentialGrants: "厳密な Grant",
  addAudience: "Audience を追加",
  addGrant: "Grant を追加",
  grantResource: "リソース",
  grantAction: "アクション",
  credentialExpiry: "有効期限",
  credentialExpiryHelp: "既定は 90 日、最長 1 年です。",
  credentialExactScopeWarning: "これらは厳密に一致する識別子です。Identity にブラウザ用 Grant カタログはないため、発行前に利用サービスと照合してください。",
  invalidServiceCredentialForm: "一意で厳密な識別子、1 つ以上の Audience と Grant、将来の有効期限を入力してください。",
  credentialSecretTitle: "今すぐ資格情報をコピー",
  credentialSecretDescription: "Identity はダイジェストのみ保存します。この Token は再表示できません。",
  credentialSecretLostWarning: "閉じると Token はメモリから削除されます。紛失した場合はローテーションしてください。",
  copyCredential: "資格情報をコピー",
  credentialSavedClose: "安全に保存しました",
  rotateCredential: "ローテーション",
  rotateCredentialTitle: "この資格情報をローテーションしますか？",
  rotateCredentialDescription: "Identity は置換 Token を作成し、選択した資格情報をアトミックに取り消します。",
  revokeCredential: "取り消し",
  revokeCredentialTitle: "この資格情報を取り消しますか？",
  revokeCredentialDescription: "Token は新しい要求を認可できなくなり、監査メタデータは保持されます。",
  serviceRoles: "ロール割り当て",
  serviceRolesHelp: "ロールは Identity から選択し、ロール名から権限を推測しません。",
  noServiceRoles: "ロールは割り当てられていません。",
  assignRole: "ロールを割り当て",
  assignRoleTitle: "サービスロールを割り当て",
  assignRoleDescription: "割り当て可能なロールを選択し、業務上の理由を記録します。",
  roleValidUntil: "有効期限（任意）",
  roleValidUntilHelp: "恒久アクセスが不要な場合は短い期間を指定してください。",
  invalidServiceRoleForm: "ロールを選択し、3～512 文字のプレーンテキスト理由を入力してください。",
  revokeRole: "ロールを取り消し",
  revokeRoleTitle: "このロール割り当てを取り消しますか？",
  revokeRoleDescription: "ロール {role} はアクセスに寄与しなくなります。取り消す理由を記録してください。",
  effectiveAccess: "有効なアクセス",
  effectiveRoleCount: "有効ロール {count} 件",
  effectivePermissionCount: "権限 {count} 件",
  effectiveFieldCount: "フィールドルール {count} 件",
  effectiveAccessUnavailable: "現在の管理者は有効なアクセスを表示できません。",
  serviceAccountNotFound: "現在のテナントにサービスアカウントが見つかりません。",
  serviceAccountConflict: "アカウントまたは認可が変更されました。更新して再試行してください。",
  genericServiceAccountError: "サービスアカウントを読み込みまたは変更できませんでした。更新して再試行してください。",
  yes: "はい",
  no: "いいえ",
  ssoTitle: "シングルサインオン",
  ssoDescription: "テナント所有の ID プロバイダー、検証済みドメイン、ログインポリシーを設定します。",
  ssoAuthorityTitle: "テナント認証境界",
  ssoAuthorityBody: "Identity はリクエストごとに現在のテナント内で資格情報を解決します。プロバイダーのシークレットはブラウザーへ返しません。",
  ssoTenantOnly: "現在のテナントのみ",
  ssoTabProviders: "ID プロバイダー",
  ssoTabDomains: "検証済みドメイン",
  ssoTabPolicy: "ログインポリシー",
  ssoLoading: "シングルサインオン設定を読み込み中…",
  ssoForbidden: "シングルサインオンを管理する権限がありません。",
  ssoGenericError: "シングルサインオン設定を読み込みまたは変更できませんでした。更新して再試行してください。",
  ssoConflict: "設定が変更されています。更新してから再公開してください。",
  ssoProvidersHelp: "OIDC または SAML プロバイダーを接続し、有効化前に準備状況を確認します。",
  ssoProvidersForbidden: "ID プロバイダーを表示する権限がありません。",
  ssoProvidersEmptyTitle: "ID プロバイダーがありません",
  ssoProvidersEmptyBody: "最初のプロバイダーを追加するときはローカルパスワードログインを維持してください。",
  ssoAddProvider: "プロバイダーを追加",
  ssoProvider: "プロバイダー",
  ssoProviderDetails: "プロバイダー詳細",
  ssoProviderSaved: "{provider} を保存しました。",
  ssoProtocol: "プロトコル",
  ssoIssuer: "発行者",
  ssoJIT: "JIT ユーザー",
  ssoEnabled: "有効",
  ssoNeedsAttention: "要対応",
  ssoEditProvider: "プロバイダーを編集",
  ssoAddProviderTitle: "ID プロバイダーを追加",
  ssoEditProviderTitle: "ID プロバイダーを編集",
  ssoDialogDescription: "シークレットはこのダイアログのみに保持され、新しい値を送信した場合だけ置換されます。現在値は表示しません。",
  ssoStepIdentity: "識別",
  ssoStepConnection: "接続",
  ssoStepAccess: "アクセス",
  ssoProviderKey: "プロバイダーキー",
  ssoProviderKeyHelp: "ポリシーと監査で安定参照する小文字キーです。",
  ssoProviderName: "表示名",
  ssoAuthorizationURL: "認可 URL",
  ssoTokenURL: "Token URL",
  ssoUserInfoURL: "UserInfo URL",
  ssoClientID: "Client ID / Entity ID",
  ssoClientSecret: "クライアントシークレット",
  ssoCertificate: "署名証明書バンドル",
  ssoCertificateHelp: "制御されたロールオーバー用に PEM 証明書を最大 4 枚貼り付けます。秘密鍵は拒否されます。",
  ssoSecretReplaceHelp: "編集時に空欄のままにすると既存シークレットを保持します。現在値は返しません。",
  ssoCallbackURL: "コールバック URL",
  ssoCallbackFixedHelp: "現在のコンソールオリジンに固定し、サーバーが検証します。",
  ssoScope: "OIDC スコープ",
  ssoJITLabel: "サインイン成功後にユーザーを作成",
  ssoJITHelp: "選択した既定ロールまたは完全一致したクレームマッピングだけを割り当てます。",
  ssoDefaultRole: "既定ロール",
  ssoNoDefaultRole: "既定ロールなし",
  ssoClaimMappings: "クレームからロールへのマッピング",
  ssoClaimMappingsHelp: "構造化された完全一致ルールを使用します。生のポリシー JSON は受け付けません。",
  ssoAddMapping: "マッピングを追加",
  ssoNoMappings: "クレームマッピングなし",
  ssoClaim: "クレーム",
  ssoMatch: "完全一致値",
  ssoRole: "ロール",
  ssoRemoveMapping: "マッピングを削除",
  ssoBack: "戻る",
  ssoNext: "次へ",
  ssoSave: "プロバイダーを保存",
  ssoSaving: "保存中…",
  ssoProviderInvalid: "有効なプロバイダーキー、名前、プロトコルを入力してください。",
  ssoConnectionInvalid: "公開 HTTPS エンドポイント、クライアント識別子、必要なシークレットまたは証明書を入力してください。",
  ssoAccessInvalid: "すべての構造化マッピングを完成し、JIT 作成を有効にする場合はロールを選択してください。",
  ssoCheckStatus: "準備状況",
  ssoCheckUnavailable: "現在の権限では準備状況の詳細を表示できません。",
  ssoCheckConfigured: "設定済み",
  ssoCheckReview: "プロバイダーの手動確認が必要",
  ssoCheckBlocked: "必須設定が不足",
  ssoCheckFailed: "プロバイダーチェック失敗",
  ssoConfiguredSecret: "設定済み・非表示",
  ssoNoSecret: "未設定",
  ssoDomainsHelp: "テナント検出やポリシーに参加する前にドメイン所有権を証明します。",
  ssoDomainsForbidden: "検証済みドメインを表示する権限がありません。",
  ssoDomainsEmptyTitle: "エンタープライズドメインがありません",
  ssoDomainsEmptyBody: "ドメインを追加して DNS 所有権チャレンジを作成します。",
  ssoAddDomain: "ドメインを追加",
  ssoAddDomainTitle: "エンタープライズドメインを追加",
  ssoAddDomainDescription: "Identity がテナント単位の DNS チャレンジを生成します。ワイルドカードは受け付けません。",
  ssoDomain: "ドメイン",
  ssoDomainHelp: "スキーム、パス、ワイルドカードを含めず登録可能ドメインを入力してください。",
  ssoDomainInvalid: "有効なドメイン名を入力してください。",
  ssoCreateChallenge: "DNS チャレンジを作成",
  ssoDomainCreated: "{domain} の DNS チャレンジを作成しました。",
  ssoDomainVerified: "{domain} を検証しました。",
  ssoDomainPending: "検証待ち",
  ssoDomainVerifiedStatus: "検証済み",
  ssoDNSName: "DNS レコード名",
  ssoDNSValue: "DNS レコード値",
  ssoVerifyNow: "今すぐ検証",
  ssoVerifyDomainTitle: "ドメイン所有権を検証しますか？",
  ssoVerifyDomainDescription: "Identity は {domain} の現在の DNS レコードを解決します。チャレンジがないか期限切れの場合は失敗します。",
  ssoPolicyHelp: "管理者ロックアウトを避けながらローカルパスワードと登録済み MFA を制御します。",
  ssoPolicyForbidden: "ログインポリシーを表示する権限がありません。",
  ssoEditPolicy: "ポリシーを編集",
  ssoEditPolicyTitle: "ログインポリシーを編集",
  ssoEditPolicyDescription: "ロックアウト影響を確認してから新しいリビジョンを公開します。",
  ssoLocalPassword: "ローカルパスワードログイン",
  ssoLocalPasswordHelp: "少なくとも 1 つのプロバイダーを本番で検証するまで有効にしてください。",
  ssoMFAWhenEnrolled: "登録済みユーザーの MFA",
  ssoMFAHelp: "一次認証後に登録済み要素を要求します。",
  ssoEnabledProviders: "有効なプロバイダー",
  ssoRevision: "ポリシーリビジョン {revision}",
  ssoAllowed: "許可",
  ssoBlocked: "禁止",
  ssoRequired: "必須",
  ssoOptional: "任意",
  ssoPolicyWarning: "最後の有効なサインイン経路を無効にすると、テナント管理者全員がロックアウトされる可能性があります。",
  ssoPolicyLockout: "ローカルパスワードを無効にする前に ID プロバイダーを有効化して検証してください。",
  ssoPublishPolicy: "ポリシーを公開",
  ssoPolicySaved: "ログインポリシーのリビジョン {revision} を公開しました。",
  all: "すべて",
  confirm: "確認",
  accessTitle: "アクセスガバナンス",
  accessDescription: "失効・ドリフトした認可を検出し、Identity の現在の証拠で有効なロール割り当てを審査します。",
  accessAuthorityTitle: "Identity 認可境界",
  accessAuthorityBody: "Identity はガバナンス事実を認証済みテナントに限定し、各判断を監査証拠とともにアトミックに適用します。",
  accessHealth: "認可の健全性",
  accessHealthHelp: "ルール由来の所見は証拠であり、自動推奨ではありません。",
  accessOrphanPermissions: "孤立した権限",
  accessRolesWithoutMembers: "メンバーなしロール",
  accessExpiredEntitlements: "期限切れアクセス",
  accessUnboundAssignments: "未紐付け割り当て",
  accessAuthorizationDrift: "認可ドリフト",
  accessReviews: "アクセスレビュー",
  accessReviewStatus: "レビュー状態",
  accessOpen: "進行中",
  accessCompleted: "完了",
  accessPending: "未処理",
  accessPendingCount: "未処理 {count} 件 · 合計 {total} 件",
  accessLoading: "アクセスガバナンスを読み込み中…",
  accessForbidden: "アクセスガバナンスを利用できません",
  accessForbiddenBody: "現在の主体にはレポートまたはレビュー一覧の Capability がありません。",
  accessGenericError: "アクセスガバナンスを読み込みまたは変更できませんでした。更新して再試行してください。",
  accessConflict: "レビュー項目が変更されました。更新してから再送信してください。",
  accessTooLarge: "レビューが安全なブラウザー投影上限を超えています。Identity 側で範囲を縮小してください。",
  accessEmptyTitle: "レビュー項目がありません",
  accessEmptyBody: "範囲を限定したレビューを開始し、現在の有効なロール割り当てを確認します。",
  accessStartReview: "アクセスレビューを開始",
  accessStartReviewHelp: "証拠期間と期限を選択します。Identity が現在の有効な割り当てから項目を生成します。",
  accessPeriodStart: "証拠期間の開始",
  accessPeriodEnd: "証拠期間の終了",
  accessPeriodInvalid: "開始を終了より前にし、期限を期間終了以降に設定してください。",
  accessCreate: "レビューを作成",
  accessCreating: "作成中…",
  accessReviewCreated: "アクセスレビューを作成し、監査に記録しました。",
  accessUser: "ユーザー",
  accessRole: "ロール",
  accessRisk: "リスク",
  accessPriority: "優先度",
  accessLastUsed: "最終使用",
  accessDue: "期限",
  accessReview: "レビュー",
  accessDetails: "詳細",
  accessReviewItem: "アクセスレビュー項目",
  accessPriorityLow: "低",
  accessPriorityMedium: "中",
  accessPriorityHigh: "高",
  accessPriorityCritical: "緊急",
  accessEvidence: "判断の証拠",
  accessNoPriorityReasons: "高い優先度の理由は記録されていません。",
  accessPermissionSummary: "権限 {total} 件 · 利用不可または変更 {abnormal} 件",
  accessDecision: "判断",
  accessKeep: "アクセスを維持",
  accessRevoke: "アクセスを取り消す",
  accessReduceScope: "低権限ロールへ置換",
  accessSetExpiry: "有効期限を設定",
  accessReplacementRole: "置換ロール ID",
  accessExpiry: "アクセス有効期限",
  accessReasonHelp: "監査記録に保存するプレーンテキストの証拠が必須です。",
  accessSubmitDecision: "判断を送信",
  accessSubmitting: "送信中…",
  accessDecisionSaved: "判断を適用し、監査に記録しました。",
  accessDecisionReplayed: "既存の冪等な判断を返しました。",
  accessAlreadyDecided: "この項目はすでに判断済みです。",
  accessDecisionForbidden: "この項目を表示できますが、判断は送信できません。",
  accessConfirmDecision: "このアクセス変更を適用しますか？",
  accessConfirmRevoke: "Identity は現在のロール割り当てを直ちに取り消します。",
  accessConfirmReduce: "Identity は 1 トランザクションで現在のロールを取り消し、検証済みの低権限ロールだけを付与します。",
  accessConfirmExpiry: "Identity はこの割り当てに選択した将来の有効期限を設定します。"
}, _2 = {
  pageTitle: "工作负载密钥",
  pageDescription: "轮换和吊销平台工作负载使用的公钥。",
  authorityTitle: "Identity 权威边界",
  authorityBody: "这里只显示当前租户的公开元数据，私钥和 Token 永远不会进入此页面。",
  rotateKey: "轮换密钥",
  rotateFrom: "从此密钥轮换",
  searchLabel: "搜索当前页",
  searchPlaceholder: "应用、Key ID、主体或指纹",
  statusFilter: "状态",
  allStatuses: "全部状态",
  active: "有效",
  revoked: "已吊销",
  expired: "已过期",
  columns: "列",
  application: "应用",
  keyId: "Key ID",
  subject: "主体",
  status: "状态",
  fingerprint: "公钥指纹",
  expires: "过期时间",
  actions: "操作",
  details: "密钥详情",
  authorizationRevision: "授权修订版本",
  permissions: "权限",
  created: "创建时间",
  updated: "更新时间",
  never: "永不过期",
  close: "关闭",
  revoke: "吊销密钥",
  previousPage: "上一页",
  nextPage: "下一页",
  pageNumber: "第 {page} 页",
  visibleCount: "当前页显示 {visible}/{loaded} 条",
  loading: "正在加载工作负载密钥…",
  emptyTitle: "暂无工作负载密钥",
  emptyBody: "首次工作负载授权由经过审查的部署引导创建，不在此管理页面任意建立。",
  noMatchesTitle: "没有匹配的密钥",
  noMatchesBody: "请调整搜索或状态筛选；筛选只作用于当前服务端分页。",
  retry: "重试",
  refresh: "刷新",
  sessionExpired: "会话已失效，请重新登录后查看工作负载密钥。",
  forbidden: "当前账号没有管理工作负载密钥的权限。",
  notFound: "当前租户内没有找到该密钥。",
  conflict: "密钥状态已经变化或操作发生冲突，请刷新后继续。",
  genericError: "工作负载密钥加载失败，请保持当前操作不变后重试。",
  rotateTitle: "登记轮换后的公钥",
  rotateDescription: "先创建替代密钥，部署到工作负载并验证成功后，再吊销旧密钥。",
  sourceKey: "来源密钥",
  sourceKeyHelp: "授权只会从这把有效密钥复制，不能在此编辑。",
  newKeyId: "新 Key ID",
  newKeyIdHelp: "填写工作负载签名器中配置的标识。",
  publicKey: "Ed25519 公钥",
  publicKeyHelp: "无填充 Base64URL，解码后必须为 32 字节。禁止粘贴私钥或 PEM 文件。",
  optionalExpiry: "过期时间（可选）",
  operationReason: "操作原因",
  rotateReasonPlaceholder: "为什么要轮换这把密钥？",
  cancel: "取消",
  registerKey: "登记公钥",
  registering: "正在登记…",
  fieldRequired: "此项为必填项。",
  invalidIdentifier: "长度 1–128，只能使用字母、数字、点、下划线、冒号或连字符，并以字母或数字开头。",
  sameKeyId: "替代密钥必须使用不同的 Key ID。",
  invalidPublicKey: "请输入无填充 Base64URL 编码的 32 字节 Ed25519 原始公钥。",
  privateKeyRejected: "禁止提交 PEM/OpenSSH 私钥文档。浏览器无法区分原始 32 字节公钥和私钥 Seed；请在工作负载安全边界内导出并粘贴公钥。",
  invalidExpiry: "过期时间必须晚于当前时间。",
  invalidReason: "请输入 3–512 个不含标记的纯文本字符。",
  rotateSuccess: "新公钥已经生效。请先部署并验证工作负载，再吊销来源密钥。",
  revokeTitle: "确认吊销工作负载密钥？",
  revokeDescription: "工作负载将不能再使用这把密钥兑换服务身份，历史审计记录不会删除。",
  revokeReasonPlaceholder: "为什么必须吊销这把密钥？",
  confirmRevoke: "确认吊销",
  revoking: "正在吊销…",
  revokeSuccess: "工作负载密钥已吊销。",
  permissionAudience: "Audience",
  permissionGrant: "Grant",
  readOnly: "仅公开元数据",
  currentPageOnly: "筛选只作用于当前页",
  permissionDeniedAction: "当前角色不允许执行此操作。",
  sourceUnavailable: "请选择有效且未过期的来源密钥。",
  organizationsTitle: "组织管理",
  organizationsDescription: "在 Identity 中维护当前租户的组织层级与生命周期。",
  organizationAuthorityTitle: "组织事实权威",
  organizationAuthorityBody: "组织层级由 Identity 唯一持有，每次请求都会执行当前管理员的数据范围权限。",
  tenantScoped: "仅当前租户",
  createOrganization: "新建组织",
  organizationSearchLabel: "搜索组织",
  organizationSearchPlaceholder: "名称、代码、类型或层级路径",
  organizationStatusFilter: "状态",
  allOrganizationStatuses: "全部状态",
  organizationDisabled: "已停用",
  organization: "组织",
  organizationCode: "代码",
  organizationType: "类型",
  organizationPath: "层级路径",
  organizationParent: "上级组织",
  organizationSortOrder: "排序值",
  organizationDetails: "组织详情",
  organizationIdentifier: "组织 ID",
  organizationDepth: "层级深度",
  organizationLoading: "正在加载组织…",
  organizationEmptyTitle: "还没有组织",
  organizationEmptyBody: "先创建企业根节点，再建立事业部、部门和团队。",
  organizationNoMatchesTitle: "没有匹配的组织",
  organizationNoMatchesBody: "请调整搜索词或状态筛选。",
  organizationSaved: "组织已保存。",
  organizationStatusUpdated: "组织状态已更新。",
  editOrganization: "编辑组织",
  createOrganizationTitle: "新建组织",
  editOrganizationTitle: "编辑组织",
  organizationEditorDescription: "层级变更直接写入 Identity，并使用资源哈希防止并发覆盖。",
  organizationRoot: "企业根节点",
  saveOrganization: "保存组织",
  savingOrganization: "正在保存…",
  organizationNameHelp: "使用正式的团队或部门名称。",
  organizationCodeHelp: "填写稳定的 1–128 位业务代码。",
  organizationTypeHelp: "选择最符合当前层级含义的节点类型。",
  organizationParentHelp: "组织不能选择自己作为上级。",
  organizationSortOrderHelp: "同级节点按数值从小到大排列。",
  invalidOrganizationName: "请输入 1–256 个不含标记的纯文本字符。",
  invalidOrganizationCode: "请输入 1–128 个不含标记的纯文本字符。",
  invalidSortOrder: "请输入 -1,000,000 到 1,000,000 之间的整数。",
  disableOrganizationTitle: "确认停用该组织？",
  disableOrganizationDescription: "层级记录会保留用于审计，但不能再作为有效组织节点选择。",
  disableOrganization: "停用组织",
  enableOrganizationTitle: "确认启用该组织？",
  enableOrganizationDescription: "该节点会在当前租户的既有层级中重新生效。",
  enableOrganization: "启用组织",
  genericOrganizationError: "组织数据加载或变更失败，请刷新后重试。",
  organizationSessionExpired: "会话已失效，请重新登录后管理组织。",
  organizationForbidden: "当前账号没有管理组织的权限。",
  organizationNotFound: "当前租户内没有找到该组织。",
  organizationConflict: "组织已发生变化或层级更新冲突，请刷新后继续。",
  membersTitle: "成员管理",
  membersDescription: "邀请并管理当前租户内的人类账号。",
  memberAuthorityTitle: "成员权限边界",
  memberAuthorityBody: "Identity 对每次请求执行当前管理员的租户和数据域限制；服务账号与自动化账号在独立页面管理。",
  humanAccountsOnly: "仅人类账号",
  member: "成员",
  memberName: "姓名",
  memberNameHelp: "填写成员的正式显示名称。",
  memberEmail: "登录邮箱",
  memberEmailHelp: "邀请和账号恢复邮件会发送到此地址。",
  memberOrganization: "所属组织",
  memberOrganizationHelp: "只能选择当前数据域内可见的有效组织。",
  selectOrganization: "选择组织",
  memberWorkerType: "人员类型",
  memberWorkerTypeHelp: "只描述成员与企业的关系，不代表任何权限。",
  memberWorkerNumber: "工号",
  memberWorkerNumberHelp: "可选的人事或承包人员编号。",
  memberLocale: "邀请语言",
  memberLocaleHelp: "同时保存为 Identity 账号的首选语言。",
  memberIdentifier: "成员 ID",
  memberDetails: "成员详情",
  memberSearchLabel: "搜索成员",
  memberSearchPlaceholder: "姓名、邮箱或工号",
  memberStatusFilter: "状态",
  allMemberStatuses: "全部状态",
  memberDisabledStatus: "已停用",
  memberCount: "当前显示 {visible} 条 · 共 {total} 条",
  membersLoading: "正在加载成员…",
  membersForbidden: "当前账号没有查看成员的权限。",
  memberEmptyTitle: "还没有成员",
  memberEmptyBody: "邀请第一位成员安全地建立账号。",
  memberNoMatchesTitle: "没有匹配的成员",
  memberNoMatchesBody: "请调整搜索条件或状态筛选。",
  memberOrganizationsUnavailable: "组织数据加载失败，在组织恢复可用前已禁用成员创建和邀请。",
  inviteMember: "邀请成员",
  inviteMemberTitle: "邀请成员",
  inviteMemberDescription: "Identity 创建账号并发送限时设密链接，管理员不会接触用户密码。",
  sendInvitation: "发送邀请",
  createMemberDirectly: "直接创建",
  createMemberTitle: "直接创建成员",
  createMemberDescription: "创建本地账号，并仅本次显示初始密码。",
  directCreateWarningTitle: "应优先使用邀请",
  directCreateWarningBody: "直接创建会向当前浏览器显示一次初始密码，必须通过独立安全渠道交付。",
  savingMember: "正在保存…",
  memberInvitationSent: "邀请已发送，有效期至 {date}。",
  memberInvitationFailed: "成员已创建，但邮件投递失败（{code}）。修复邮件服务后请重新发送。",
  resendInvitation: "重新发送邀请",
  resendInvitationTitle: "发送新的邀请链接？",
  resendInvitationDescription: "Identity 会发送新的限时设密链接。",
  resendInvitationImpact: "如果网络结果不明确，请勿自动重试，否则收件人可能收到多封邮件。",
  disableMember: "停用成员",
  enableMember: "启用成员",
  disableMemberTitle: "确认停用该成员？",
  disableMemberDescription: "登录会被禁止，活动会话会被撤销；业务记录和审计历史继续保留。",
  enableMemberTitle: "确认启用该成员？",
  enableMemberDescription: "成员可以重新登录，但不会静默恢复以前的角色或业务权益。",
  disableMemberImpact: "将撤销会话：{sessions}；当前角色：{roles}；保留身份绑定：{profiles}。",
  memberDisabled: "成员已停用。",
  memberEnabled: "成员已启用。",
  initialPasswordTitle: "现在保存初始密码",
  initialPasswordDescription: "Identity 只返回本次明文；关闭弹框后模块会永久清除它。",
  shownOnce: "仅显示一次",
  copyPassword: "复制密码",
  copied: "已复制",
  initialPasswordMember: "账号：{name} · {email}",
  passwordSavedClose: "我已安全保存",
  workerEmployee: "员工",
  workerContractor: "承包人员",
  workerPartner: "合作方人员",
  workerTemporary: "临时人员",
  notAssigned: "未设置",
  invalidMemberName: "请输入 1–256 个不含标记的纯文本字符。",
  invalidMemberEmail: "请输入有效的邮箱地址。",
  memberOrganizationRequired: "请选择所属组织。",
  invalidWorkerNumber: "请输入不超过 128 个纯文本字符。",
  genericMemberError: "成员数据加载或变更失败，请刷新后重试。",
  memberSessionExpired: "会话已失效，请重新登录后管理成员。",
  memberNotFound: "当前租户内没有找到该成员。",
  memberConflict: "成员已发生变化或操作与当前状态冲突，请刷新后继续。",
  rolesTitle: "角色权限",
  rolesDescription: "由唯一的 Identity 权威定义租户角色、功能权限、数据范围和字段访问。",
  roleAuthorityTitle: "授权权威",
  roleAuthorityBody: "Identity 持有版本化角色策略。全局角色和服务来源角色只能查看，不能在此修改。",
  leastPrivilege: "最小权限",
  createRole: "新建角色",
  role: "角色",
  roleKey: "角色 Key",
  roleKeyHelp: "供策略与审计稳定引用的 1–128 字符标识。",
  roleName: "角色名称",
  roleDescription: "描述",
  roleScope: "作用域",
  allRoleScopes: "全部作用域",
  roleScopeTenant: "当前租户",
  roleScopeGlobal: "全局",
  roleAudience: "适用主体",
  roleRisk: "风险",
  roleDisabled: "已停用",
  roleDetails: "角色详情",
  roleSearchLabel: "搜索角色",
  roleSearchPlaceholder: "名称、Key 或描述",
  roleCount: "显示 {visible} 条 · 共 {total} 条",
  rolesLoading: "正在读取角色…",
  rolesForbidden: "你没有查看或管理角色的权限。",
  roleEmptyTitle: "尚无租户角色",
  roleEmptyBody: "先创建租户角色，再只授予工作所需的能力。",
  roleNoMatchesTitle: "没有匹配的角色",
  roleNoMatchesBody: "请调整搜索词或作用域筛选。",
  roleSaved: "角色定义已发布。",
  rolePolicySaved: "角色策略已发布。",
  roleDisabledNotice: "角色已停用。",
  roleDetailsLoading: "正在读取角色治理信息…",
  roleSource: "来源服务",
  roleAssignmentMode: "分配方式",
  roleMembers: "已分配成员",
  roleCapabilities: "功能权限",
  roleFieldRules: "{count} 条字段规则",
  roleGovernanceLinks: "{sets} 个策略集 · {guardrails} 个护栏 · {menus} 个菜单",
  globalRoleReadOnly: "该角色不归当前租户所有，在这里仅可查看策略。",
  manageRolePolicy: "权限策略",
  editRole: "编辑角色",
  roleEditorDescription: "角色变更会版本化保存，并且必须填写业务原因。",
  businessReason: "业务原因",
  invalidRoleForm: "请使用合法 Role Key 和纯文本完整填写必填项。",
  savingRole: "正在发布…",
  saveRole: "发布角色",
  rolePolicyDescription: "检查当前授权、预览影响，再分别发布每一类策略。",
  rolePolicyLoading: "正在读取权限目录和当前授权…",
  capabilitySearchPlaceholder: "搜索能力、操作或 Permission Key",
  functionalPermissions: "功能权限与数据范围",
  functionalPermissionsHelp: "每个操作独立授权；数据范围限制该角色可访问的记录。",
  selectedCapabilities: "已选择 {count} 项",
  fieldPermissions: "字段权限",
  fieldPermissionsHelp: "只使用结构化规则；该管理页面不接受原始策略 JSON。",
  addFieldRule: "新增字段规则",
  editFieldRule: "编辑字段规则",
  noFieldRules: "没有字段级覆盖规则。",
  fieldVisible: "可见",
  fieldHidden: "不可见",
  fieldEditable: "可编辑",
  fieldReadOnly: "只读",
  fieldMasked: "脱敏",
  fieldResource: "资源 Key",
  fieldName: "字段 Key",
  duplicateFieldRule: "该资源与字段已经存在规则。",
  saveFieldRule: "保存规则",
  changeImpact: "变更影响",
  changeImpactHelp: "由 Identity 根据当前分配和目录风险计算，浏览器不自行估算。",
  previewImpact: "预览影响",
  refreshImpact: "重新预览",
  affectedUsers: "受影响用户",
  addedPermissions: "新增权限",
  removedPermissions: "移除权限",
  highRiskCapabilities: "高风险能力",
  publishFieldPermissions: "发布字段权限",
  publishCapabilities: "发布功能权限",
  disableRoleTitle: "停用这个角色？",
  disableRoleDescription: "Identity 会保留审计历史；仍有关联成员或菜单时会拒绝停用。",
  disableRole: "停用角色",
  roleImpactUsers: "当前影响 {count} 名用户",
  roleImpactRisk: "包含 {count} 项高风险能力",
  roleSessionExpired: "会话已过期，请重新登录后管理角色。",
  roleNotFound: "当前租户中没有找到该角色。",
  roleConflict: "角色已变化或仍有关联授权。请刷新并重新检查影响。",
  genericRoleError: "角色无法读取或变更，请刷新后重试。",
  audienceUser: "人类用户",
  audienceService: "服务账号",
  audienceBusiness: "业务身份",
  audienceAny: "任意主体",
  assignmentManual: "管理员分配",
  assignmentRequest: "仅可申请",
  assignmentSystem: "系统管理",
  riskNormal: "普通",
  riskElevated: "较高",
  riskPrivileged: "特权",
  scopeAll: "全部记录",
  scopeOwner: "本人记录",
  scopeOrg: "当前组织",
  scopeOrgChild: "当前组织及下级",
  scopeTargetOrg: "指定组织",
  serviceAccountsTitle: "服务账号",
  serviceAccountsDescription: "管理租户内非人类身份、凭据、角色与有效权限。",
  serviceAccountAuthorityTitle: "非人类身份边界",
  serviceAccountAuthorityBody: "Identity 从当前管理员身份派生租户和数据范围；平台工作负载密钥仍是独立信任边界。",
  noHumanPassword: "无人类登录密码",
  createServiceAccount: "新建账号",
  createServiceAccountTitle: "创建服务账号",
  createServiceAccountDescription: "为一个明确的工作负载用途创建一个非人类身份。",
  serviceAccount: "账号",
  serviceAccountName: "显示名称",
  serviceAccountEmail: "标识邮箱",
  serviceAccountType: "账号类型",
  serviceAccountTypeService: "服务账号",
  serviceAccountTypeAutomation: "自动化账号",
  serviceAccountIdentifier: "账号 ID",
  serviceAccountDetails: "服务账号详情",
  serviceAccountDetailsLoading: "正在加载凭据与权限…",
  serviceAccountSearchLabel: "搜索服务账号",
  serviceAccountSearchPlaceholder: "名称或标识邮箱",
  serviceAccountCount: "显示 {visible} 条 · 共 {total} 条",
  serviceAccountsLoading: "正在加载服务账号…",
  serviceAccountsForbidden: "你没有查看服务账号的权限。",
  serviceAccountEmptyTitle: "没有此类型账号",
  serviceAccountEmptyBody: "仅在工作负载无法使用托管身份时创建单一用途的非人类身份。",
  serviceAccountNoMatchesTitle: "没有匹配的服务账号",
  serviceAccountNoMatchesBody: "请调整搜索或状态筛选。",
  serviceAccountNoPasswordWarning: "此账号不能作为人类登录，Identity 不会签发初始密码。",
  invalidServiceAccountForm: "请输入纯文本名称、有效邮箱、账号类型和有效组织。",
  serviceAccountCreated: "服务账号已创建，未生成任何人类登录密码。",
  serviceAccountUpdated: "服务账号的访问详情已更新。",
  disableServiceAccount: "停用账号",
  enableServiceAccount: "启用账号",
  disableServiceAccountTitle: "停用此服务账号？",
  disableServiceAccountDescription: "Identity 将阻止此账号并撤销有效访问，同时保留业务与审计事实。",
  enableServiceAccountTitle: "启用此服务账号？",
  enableServiceAccountDescription: "身份将重新生效；旧凭据和权限不会被静默恢复。",
  disableServiceAccountImpact: "撤销会话：{sessions}；有效角色：{roles}；保留档案绑定：{profiles}。",
  serviceAccountDisabled: "服务账号已停用。",
  serviceAccountEnabled: "服务账号已启用。",
  serviceCredentials: "凭据",
  serviceCredentialHelp: "兼容凭据是精确范围的秘密；如条件允许，请优先使用工作负载身份。",
  noServiceCredentials: "尚未签发凭据。",
  issueCredential: "签发凭据",
  issueCredentialTitle: "签发范围受限的凭据",
  issueCredentialDescription: "Token 只返回一次，请明确填写每个 Audience 与 Grant。",
  credentialLabel: "凭据名称",
  credentialApplication: "应用标识",
  credentialApplicationHelp: "固定为当前账号 ID，不能修改。",
  credentialAudiences: "精确 Audience",
  credentialGrants: "精确 Grant",
  addAudience: "添加 Audience",
  addGrant: "添加 Grant",
  grantResource: "资源",
  grantAction: "动作",
  credentialExpiry: "过期时间",
  credentialExpiryHelp: "默认 90 天，最长不超过一年。",
  credentialExactScopeWarning: "这些标识均为精确匹配。Identity 当前没有浏览器授权目录，签发前必须与消费服务核对。",
  invalidServiceCredentialForm: "请填写唯一的精确标识、至少一个 Audience 和 Grant，以及有效的未来过期时间。",
  credentialSecretTitle: "立即复制此凭据",
  credentialSecretDescription: "Identity 只保存摘要，此 Token 无法再次显示。",
  credentialSecretLostWarning: "关闭弹框会从内存清除 Token；如丢失，只能轮换凭据。",
  copyCredential: "复制凭据",
  credentialSavedClose: "我已安全保存",
  rotateCredential: "轮换",
  rotateCredentialTitle: "轮换此凭据？",
  rotateCredentialDescription: "Identity 会创建替代 Token，并原子撤销所选凭据。",
  revokeCredential: "吊销",
  revokeCredentialTitle: "吊销此凭据？",
  revokeCredentialDescription: "该 Token 将不能再授权新请求，审计元数据会保留。",
  serviceRoles: "角色分配",
  serviceRolesHelp: "角色来自 Identity；绝不根据角色名称推导权限。",
  noServiceRoles: "尚未分配角色。",
  assignRole: "分配角色",
  assignRoleTitle: "分配服务角色",
  assignRoleDescription: "选择可分配角色并记录业务原因。",
  roleValidUntil: "有效期至（可选）",
  roleValidUntilHelp: "不需要永久访问时，请使用较短授权窗口。",
  invalidServiceRoleForm: "请选择角色并输入 3–512 个纯文本字符的原因。",
  revokeRole: "撤销角色",
  revokeRoleTitle: "撤销此角色分配？",
  revokeRoleDescription: "角色 {role} 将不再贡献权限，请记录撤销原因。",
  effectiveAccess: "有效权限",
  effectiveRoleCount: "{count} 个有效角色",
  effectivePermissionCount: "{count} 项权限",
  effectiveFieldCount: "{count} 条字段规则",
  effectiveAccessUnavailable: "当前管理员无权查看有效权限。",
  serviceAccountNotFound: "当前租户中不存在此服务账号。",
  serviceAccountConflict: "账号或授权已变化，请刷新后重试。",
  genericServiceAccountError: "无法加载或修改服务账号，请刷新后重试。",
  yes: "是",
  no: "否",
  ssoTitle: "单点登录",
  ssoDescription: "配置当前租户自有的身份提供方、已验证域名与登录策略。",
  ssoAuthorityTitle: "租户认证边界",
  ssoAuthorityBody: "Identity 每次请求都在当前租户内解析凭据；提供方密钥绝不会返回浏览器。",
  ssoTenantOnly: "仅当前租户",
  ssoTabProviders: "身份提供方",
  ssoTabDomains: "已验证域名",
  ssoTabPolicy: "登录策略",
  ssoLoading: "正在加载单点登录设置…",
  ssoForbidden: "你没有管理单点登录的权限。",
  ssoGenericError: "无法加载或修改单点登录设置，请刷新后重试。",
  ssoConflict: "配置已发生变化，请刷新后重新发布。",
  ssoProvidersHelp: "接入 OIDC 或 SAML 提供方，并在启用前检查就绪状态。",
  ssoProvidersForbidden: "你没有查看身份提供方的权限。",
  ssoProvidersEmptyTitle: "暂无身份提供方",
  ssoProvidersEmptyBody: "添加第一个提供方时请保留本地密码登录。",
  ssoAddProvider: "添加提供方",
  ssoProvider: "提供方",
  ssoProviderDetails: "提供方详情",
  ssoProviderSaved: "已保存 {provider}。",
  ssoProtocol: "协议",
  ssoIssuer: "签发方",
  ssoJIT: "即时创建用户",
  ssoEnabled: "已启用",
  ssoNeedsAttention: "需要处理",
  ssoEditProvider: "编辑提供方",
  ssoAddProviderTitle: "添加身份提供方",
  ssoEditProviderTitle: "编辑身份提供方",
  ssoDialogDescription: "密钥只暂存在本弹框中；只有提交新值时才会替换，现有值永不回显。",
  ssoStepIdentity: "身份",
  ssoStepConnection: "连接",
  ssoStepAccess: "访问控制",
  ssoProviderKey: "提供方标识",
  ssoProviderKeyHelp: "供策略和审计稳定引用的小写标识。",
  ssoProviderName: "显示名称",
  ssoAuthorizationURL: "授权地址",
  ssoTokenURL: "Token 地址",
  ssoUserInfoURL: "UserInfo 地址",
  ssoClientID: "Client ID / Entity ID",
  ssoClientSecret: "客户端密钥",
  ssoCertificate: "签名证书链",
  ssoCertificateHelp: "最多粘贴四张 PEM 证书用于受控轮换；私钥会被拒绝。",
  ssoSecretReplaceHelp: "编辑时留空将保留原密钥；系统不会返回当前值。",
  ssoCallbackURL: "回调地址",
  ssoCallbackFixedHelp: "固定为当前控制台来源，并由服务端校验。",
  ssoScope: "OIDC Scope",
  ssoJITLabel: "登录成功后创建用户",
  ssoJITHelp: "只分配所选默认角色或精确命中的声明映射。",
  ssoDefaultRole: "默认角色",
  ssoNoDefaultRole: "不设置默认角色",
  ssoClaimMappings: "声明到角色映射",
  ssoClaimMappingsHelp: "使用结构化精确匹配规则，不接受原始策略 JSON。",
  ssoAddMapping: "添加映射",
  ssoNoMappings: "暂无声明映射",
  ssoClaim: "声明",
  ssoMatch: "精确值",
  ssoRole: "角色",
  ssoRemoveMapping: "移除映射",
  ssoBack: "上一步",
  ssoNext: "下一步",
  ssoSave: "保存提供方",
  ssoSaving: "保存中…",
  ssoProviderInvalid: "请输入有效的提供方标识、名称和协议。",
  ssoConnectionInvalid: "请输入公网 HTTPS 地址、客户端标识及所需密钥或证书。",
  ssoAccessInvalid: "请补全每条结构化映射；启用即时创建时还需选择可分配角色。",
  ssoCheckStatus: "就绪检查",
  ssoCheckUnavailable: "当前权限无法查看就绪详情。",
  ssoCheckConfigured: "配置完成",
  ssoCheckReview: "需要人工核验提供方",
  ssoCheckBlocked: "缺少必要配置",
  ssoCheckFailed: "提供方检查失败",
  ssoConfiguredSecret: "已配置 · 不可回显",
  ssoNoSecret: "未配置",
  ssoDomainsHelp: "域名完成所有权证明后才能参与租户发现或策略。",
  ssoDomainsForbidden: "你没有查看已验证域名的权限。",
  ssoDomainsEmptyTitle: "暂无企业域名",
  ssoDomainsEmptyBody: "添加域名以创建 DNS 所有权挑战。",
  ssoAddDomain: "添加域名",
  ssoAddDomainTitle: "添加企业域名",
  ssoAddDomainDescription: "Identity 会生成租户级 DNS 挑战，不接受通配符域名。",
  ssoDomain: "域名",
  ssoDomainHelp: "请输入不带协议、路径和通配符的可注册域名。",
  ssoDomainInvalid: "请输入有效域名。",
  ssoCreateChallenge: "创建 DNS 挑战",
  ssoDomainCreated: "已为 {domain} 创建 DNS 挑战。",
  ssoDomainVerified: "{domain} 已验证。",
  ssoDomainPending: "等待验证",
  ssoDomainVerifiedStatus: "已验证",
  ssoDNSName: "DNS 记录名称",
  ssoDNSValue: "DNS 记录值",
  ssoVerifyNow: "立即验证",
  ssoVerifyDomainTitle: "验证域名所有权？",
  ssoVerifyDomainDescription: "Identity 将解析 {domain} 当前的 DNS 记录；挑战不存在或过期时会拒绝验证。",
  ssoPolicyHelp: "控制本地密码与已登记 MFA，避免形成管理员锁死。",
  ssoPolicyForbidden: "你没有查看登录策略的权限。",
  ssoEditPolicy: "编辑策略",
  ssoEditPolicyTitle: "编辑登录策略",
  ssoEditPolicyDescription: "核对锁死风险后发布一个新修订。",
  ssoLocalPassword: "本地密码登录",
  ssoLocalPasswordHelp: "至少一个提供方在生产环境验证成功前请保持启用。",
  ssoMFAWhenEnrolled: "已登记用户强制 MFA",
  ssoMFAHelp: "完成主认证后要求使用已登记的附加因子。",
  ssoEnabledProviders: "已启用提供方",
  ssoRevision: "策略修订 {revision}",
  ssoAllowed: "允许",
  ssoBlocked: "禁止",
  ssoRequired: "必需",
  ssoOptional: "可选",
  ssoPolicyWarning: "关闭最后一个可用登录通道可能锁死当前租户所有管理员。",
  ssoPolicyLockout: "请先启用并验证一个身份提供方，再关闭本地密码登录。",
  ssoPublishPolicy: "发布策略",
  ssoPolicySaved: "已发布登录策略修订 {revision}。",
  all: "全部",
  confirm: "确认",
  accessTitle: "访问治理",
  accessDescription: "发现失效或漂移授权，并依据 Identity 当前证据逐项评审有效角色分配。",
  accessAuthorityTitle: "Identity 授权边界",
  accessAuthorityBody: "Identity 把每项治理事实限制在已认证租户内，并原子执行决定、写入审计证据。",
  accessHealth: "授权健康",
  accessHealthHelp: "规则产生的问题只作为证据，不冒充自动推荐。",
  accessOrphanPermissions: "孤立权限",
  accessRolesWithoutMembers: "无成员角色",
  accessExpiredEntitlements: "过期授权",
  accessUnboundAssignments: "失联授权",
  accessAuthorizationDrift: "授权漂移",
  accessReviews: "访问评审",
  accessReviewStatus: "访问评审状态",
  accessOpen: "进行中",
  accessCompleted: "已完成",
  accessPending: "待处理",
  accessPendingCount: "{count} 项待处理 · 共 {total} 项",
  accessLoading: "正在加载访问治理…",
  accessForbidden: "无法访问访问治理",
  accessForbiddenBody: "当前主体没有治理报告或评审列表 Capability。",
  accessGenericError: "无法加载或修改访问治理，请刷新后重试。",
  accessConflict: "该评审项已变化，请刷新后再提交新决定。",
  accessTooLarge: "评审超过安全浏览器投影上限，请在 Identity 侧缩小评审范围。",
  accessEmptyTitle: "没有评审项",
  accessEmptyBody: "发起一个有界评审以检查当前有效角色分配。",
  accessStartReview: "发起访问评审",
  accessStartReviewHelp: "选择证据周期和截止时间；Identity 根据当前有效分配生成评审项。",
  accessPeriodStart: "证据周期开始",
  accessPeriodEnd: "证据周期结束",
  accessPeriodInvalid: "开始时间必须早于结束时间，截止时间不得早于周期结束。",
  accessCreate: "创建评审",
  accessCreating: "正在创建…",
  accessReviewCreated: "访问评审已创建并写入审计。",
  accessUser: "用户",
  accessRole: "角色",
  accessRisk: "风险",
  accessPriority: "优先级",
  accessLastUsed: "最后使用",
  accessDue: "截止时间",
  accessReview: "评审",
  accessDetails: "详情",
  accessReviewItem: "访问评审项",
  accessPriorityLow: "低",
  accessPriorityMedium: "中",
  accessPriorityHigh: "高",
  accessPriorityCritical: "紧急",
  accessEvidence: "决定证据",
  accessNoPriorityReasons: "没有记录更高优先级原因。",
  accessPermissionSummary: "共 {total} 项权限 · {abnormal} 项不可用或已变化",
  accessDecision: "评审决定",
  accessKeep: "保留访问",
  accessRevoke: "撤销访问",
  accessReduceScope: "替换为低权限角色",
  accessSetExpiry: "设置到期时间",
  accessReplacementRole: "替代角色 ID",
  accessExpiry: "访问到期时间",
  accessReasonHelp: "必填纯文本证据，将写入审计记录。",
  accessSubmitDecision: "提交决定",
  accessSubmitting: "正在提交…",
  accessDecisionSaved: "决定已执行并写入审计。",
  accessDecisionReplayed: "已返回既有的幂等决定。",
  accessAlreadyDecided: "该评审项已经完成决定。",
  accessDecisionForbidden: "你可以查看此项，但无权提交决定。",
  accessConfirmDecision: "执行这项访问变更？",
  accessConfirmRevoke: "Identity 将立即撤销当前角色分配。",
  accessConfirmReduce: "Identity 会在一个事务中撤销当前角色，并仅授予已验证的低权限角色。",
  accessConfirmExpiry: "Identity 将为该授权设置所选未来到期时间。"
}, C2 = {
  "en-US": b2,
  "zh-CN": _2,
  "ja-JP": S2
};
function j2(i) {
  const a = i.trim().toLowerCase();
  return a === "zh" || a.startsWith("zh-") ? "zh-CN" : a === "ja" || a.startsWith("ja-") ? "ja-JP" : "en-US";
}
function dr(i) {
  const a = j2(i), s = C2[a];
  return {
    locale: a,
    text(o, d = {}) {
      return Object.entries(d).reduce(
        (f, [m, h]) => f.replaceAll(`{${m}}`, String(h)),
        s[o]
      );
    },
    date(o) {
      return new Intl.DateTimeFormat(a, { dateStyle: "medium", timeStyle: "short" }).format(new Date(o));
    }
  };
}
const Nx = {
  orphanPermissions: [],
  rolesWithoutMembers: [],
  expiredEntitlements: [],
  unboundAssignments: [],
  authorizationDrift: []
};
function w2({ host: i }) {
  const a = g.useMemo(() => dr(i.locale), [i.locale]), s = g.useMemo(() => mj(i), [i]), o = i.hasCapability(bc.reports), d = i.hasCapability(bc.reviews), f = i.hasCapability(bc.create), m = i.hasCapability(bc.decide), [h, y] = g.useState("loading"), [b, _] = g.useState(), [x, C] = g.useState(Nx), [R, z] = g.useState([]), [w, H] = g.useState("open"), [A, I] = g.useState(!1), [O, X] = g.useState(), [T, q] = g.useState(), P = g.useRef(0), F = g.useCallback(async (D) => {
    const Y = ++P.current;
    if (!o && !d) {
      y("denied");
      return;
    }
    y("loading"), _(void 0);
    try {
      const [le, pe] = await Promise.all([
        o ? s.report(D) : Promise.resolve(Nx),
        d ? s.reviews(w, D) : Promise.resolve({ items: [], total: 0 })
      ]);
      if (D != null && D.aborted || Y !== P.current) return;
      C(le), z(pe.items), y("ready");
    } catch (le) {
      if (D != null && D.aborted || Y !== P.current) return;
      const pe = jm(le);
      _(pe), y(pe.status === 403 ? "denied" : "error");
    }
  }, [s, o, d, w]);
  g.useEffect(() => {
    const D = new AbortController();
    return F(D.signal), () => {
      D.abort(), P.current += 1;
    };
  }, [F]);
  const ne = g.useMemo(() => R.flatMap((D) => D.items.map((Y) => ({ review: D, item: Y }))), [R]), de = ne.filter(({ item: D }) => D.status === "pending").length, ve = g.useCallback((D) => X(D), []), oe = g.useMemo(() => [
    { id: "identity", header: a.text("accessUser"), cell: ({ row: D }) => /* @__PURE__ */ l.jsxs("span", { className: "pi-access-subject", children: [
      /* @__PURE__ */ l.jsx("strong", { children: D.original.item.userId }),
      /* @__PURE__ */ l.jsx("small", { children: D.original.item.reviewId })
    ] }) },
    { id: "role", header: a.text("accessRole"), cell: ({ row: D }) => /* @__PURE__ */ l.jsxs("span", { className: "pi-access-subject", children: [
      /* @__PURE__ */ l.jsx("strong", { children: D.original.item.roleKey }),
      /* @__PURE__ */ l.jsx("small", { children: D.original.item.roleId })
    ] }) },
    { id: "risk", header: a.text("accessRisk"), cell: ({ row: D }) => /* @__PURE__ */ l.jsx(It, { tone: T2(D.original.item.riskLevel), children: a.text(Bp(D.original.item.riskLevel)) }) },
    { id: "priority", header: a.text("accessPriority"), cell: ({ row: D }) => /* @__PURE__ */ l.jsx(It, { tone: Ox(D.original.item.priority), children: a.text(Vp(D.original.item.priority)) }) },
    { id: "lastUsed", header: a.text("accessLastUsed"), cell: ({ row: D }) => Hl(D.original.item.lastUsedAt, a) },
    { id: "due", header: a.text("accessDue"), cell: ({ row: D }) => Hl(D.original.review.dueAt, a) },
    { id: "status", header: a.text("status"), cell: ({ row: D }) => /* @__PURE__ */ l.jsx(It, { tone: D.original.item.status === "pending" ? "warning" : "success", children: a.text(D.original.item.status === "pending" ? "accessPending" : "accessCompleted") }) },
    { id: "actions", header: () => /* @__PURE__ */ l.jsx("span", { className: "pi-sr-only", children: a.text("actions") }), cell: ({ row: D }) => /* @__PURE__ */ l.jsxs(G, { variant: "ghost", "aria-label": `${a.text("accessReviewItem")}: ${D.original.item.userId}`, onClick: () => ve(D.original), children: [
      /* @__PURE__ */ l.jsx(ej, { "aria-hidden": "true", size: 16 }),
      a.text(D.original.item.status === "pending" ? "accessReview" : "accessDetails")
    ] }) }
  ], [a, ve]), Se = or({ data: ne, columns: oe, getCoreRowModel: lr() }), Ee = [
    { key: "orphan", label: a.text("accessOrphanPermissions"), count: x.orphanPermissions.length },
    { key: "roles", label: a.text("accessRolesWithoutMembers"), count: x.rolesWithoutMembers.length },
    { key: "expired", label: a.text("accessExpiredEntitlements"), count: x.expiredEntitlements.length },
    { key: "unbound", label: a.text("accessUnboundAssignments"), count: x.unboundAssignments.length },
    { key: "drift", label: a.text("accessAuthorizationDrift"), count: x.authorizationDrift.length }
  ], we = async () => {
    I(!1), H("open"), q(a.text("accessReviewCreated")), w === "open" && await F();
  }, J = async (D) => {
    X(void 0), q(a.text(D ? "accessDecisionReplayed" : "accessDecisionSaved")), await F();
  };
  return /* @__PURE__ */ l.jsxs("main", { className: "pi-page", lang: a.locale, children: [
    /* @__PURE__ */ l.jsxs("header", { className: "pi-page-header", children: [
      /* @__PURE__ */ l.jsxs("div", { children: [
        /* @__PURE__ */ l.jsx("p", { className: "pi-eyebrow", children: "Praxis Identity" }),
        /* @__PURE__ */ l.jsx("h1", { children: a.text("accessTitle") }),
        /* @__PURE__ */ l.jsx("p", { className: "pi-page-description", children: a.text("accessDescription") })
      ] }),
      /* @__PURE__ */ l.jsxs(G, { variant: "primary", disabled: !f, onClick: () => I(!0), title: f ? void 0 : a.text("permissionDeniedAction"), children: [
        /* @__PURE__ */ l.jsx(Bi, { "aria-hidden": "true", size: 17 }),
        a.text("accessStartReview")
      ] })
    ] }),
    /* @__PURE__ */ l.jsxs("section", { className: "pi-authority", "aria-labelledby": "pi-access-authority-title", children: [
      /* @__PURE__ */ l.jsx($t, { "aria-hidden": "true", size: 19 }),
      /* @__PURE__ */ l.jsxs("div", { children: [
        /* @__PURE__ */ l.jsx("h2", { id: "pi-access-authority-title", children: a.text("accessAuthorityTitle") }),
        /* @__PURE__ */ l.jsx("p", { children: a.text("accessAuthorityBody") })
      ] }),
      /* @__PURE__ */ l.jsx("span", { className: "pi-read-only", children: a.text("tenantScoped") })
    ] }),
    T ? /* @__PURE__ */ l.jsxs("div", { className: "pi-notice pi-notice--success", role: "status", children: [
      /* @__PURE__ */ l.jsx(cr, { "aria-hidden": "true", size: 18 }),
      /* @__PURE__ */ l.jsx("span", { children: T }),
      /* @__PURE__ */ l.jsx(G, { variant: "ghost", "aria-label": a.text("close"), onClick: () => q(void 0), children: "×" })
    ] }) : null,
    o ? /* @__PURE__ */ l.jsxs("section", { className: "pi-access-health", "aria-label": a.text("accessHealth"), children: [
      /* @__PURE__ */ l.jsxs("div", { className: "pi-access-health-heading", children: [
        /* @__PURE__ */ l.jsxs("div", { children: [
          /* @__PURE__ */ l.jsx("span", { children: a.text("accessHealth") }),
          /* @__PURE__ */ l.jsx("strong", { children: Ee.reduce((D, Y) => D + Y.count, 0) })
        ] }),
        /* @__PURE__ */ l.jsx("p", { children: a.text("accessHealthHelp") })
      ] }),
      /* @__PURE__ */ l.jsx("div", { className: "pi-access-metrics", children: Ee.map((D) => /* @__PURE__ */ l.jsxs("div", { children: [
        /* @__PURE__ */ l.jsx("span", { children: D.label }),
        /* @__PURE__ */ l.jsx("strong", { children: h === "loading" ? "—" : D.count })
      ] }, D.key)) })
    ] }) : null,
    /* @__PURE__ */ l.jsxs("section", { className: "pi-workspace", "aria-label": a.text("accessReviews"), children: [
      /* @__PURE__ */ l.jsxs("div", { className: "pi-toolbar pi-access-toolbar", children: [
        /* @__PURE__ */ l.jsx("div", { className: "pi-tabs", role: "tablist", "aria-label": a.text("accessReviewStatus"), children: ["all", "open", "completed"].map((D) => /* @__PURE__ */ l.jsx(G, { variant: w === D ? "primary" : "ghost", role: "tab", "aria-selected": w === D, onClick: () => H(D), children: a.text(D === "all" ? "all" : D === "open" ? "accessOpen" : "accessCompleted") }, D)) }),
        /* @__PURE__ */ l.jsx("span", { className: "pi-current-page", children: a.text("accessPendingCount", { count: de, total: ne.length }) }),
        /* @__PURE__ */ l.jsxs(G, { variant: "ghost", onClick: () => void F(), disabled: h === "loading", children: [
          /* @__PURE__ */ l.jsx(ur, { "aria-hidden": "true", size: 16 }),
          a.text("refresh")
        ] })
      ] }),
      /* @__PURE__ */ l.jsxs("div", { className: "pi-table-region", "aria-live": "polite", "aria-busy": h === "loading", children: [
        h === "loading" ? /* @__PURE__ */ l.jsx(Ec, { title: a.text("accessLoading") }) : null,
        h === "denied" ? /* @__PURE__ */ l.jsx(Ec, { kind: "error", title: a.text("accessForbidden"), body: a.text("accessForbiddenBody") }) : null,
        h === "error" ? /* @__PURE__ */ l.jsx(Ec, { kind: "error", title: wm(b, a), action: /* @__PURE__ */ l.jsx(G, { onClick: () => void F(), children: a.text("retry") }) }) : null,
        h === "ready" && ne.length === 0 ? /* @__PURE__ */ l.jsx(Ec, { title: a.text("accessEmptyTitle"), body: a.text("accessEmptyBody"), action: f ? /* @__PURE__ */ l.jsx(G, { variant: "primary", onClick: () => I(!0), children: a.text("accessStartReview") }) : void 0 }) : null,
        h === "ready" && ne.length > 0 ? /* @__PURE__ */ l.jsxs(l.Fragment, { children: [
          /* @__PURE__ */ l.jsxs("table", { className: "pi-table pi-access-table", children: [
            /* @__PURE__ */ l.jsx("thead", { children: Se.getHeaderGroups().map((D) => /* @__PURE__ */ l.jsx("tr", { children: D.headers.map((Y) => /* @__PURE__ */ l.jsx("th", { children: Y.isPlaceholder ? null : ii(Y.column.columnDef.header, Y.getContext()) }, Y.id)) }, D.id)) }),
            /* @__PURE__ */ l.jsx("tbody", { children: Se.getRowModel().rows.map((D) => /* @__PURE__ */ l.jsx("tr", { children: D.getVisibleCells().map((Y) => /* @__PURE__ */ l.jsx("td", { children: ii(Y.column.columnDef.cell, Y.getContext()) }, Y.id)) }, D.original.item.reviewItemId)) })
          ] }),
          /* @__PURE__ */ l.jsx("div", { className: "pi-mobile-list", children: ne.map((D) => /* @__PURE__ */ l.jsxs(G, { className: "pi-mobile-card pi-access-mobile-card", onClick: () => ve(D), children: [
            /* @__PURE__ */ l.jsxs("span", { children: [
              /* @__PURE__ */ l.jsx("strong", { children: D.item.userId }),
              /* @__PURE__ */ l.jsx(It, { tone: Ox(D.item.priority), children: a.text(Vp(D.item.priority)) })
            ] }),
            /* @__PURE__ */ l.jsxs("small", { children: [
              D.item.roleKey,
              " · ",
              a.text(Bp(D.item.riskLevel))
            ] }),
            /* @__PURE__ */ l.jsxs("small", { children: [
              a.text("accessDue"),
              ": ",
              Hl(D.review.dueAt, a)
            ] })
          ] }, D.item.reviewItemId)) })
        ] }) : null
      ] })
    ] }),
    /* @__PURE__ */ l.jsx(R2, { open: A, client: s, i18n: a, onClose: () => I(!1), onCreated: we }),
    /* @__PURE__ */ l.jsx(A2, { row: O, client: s, i18n: a, mayDecide: m, onClose: () => X(void 0), onDecided: J })
  ] });
}
function R2({ open: i, client: a, i18n: s, onClose: o, onCreated: d }) {
  const f = Date.now(), [m, h] = g.useState(fp(f - 30 * 864e5)), [y, b] = g.useState(fp(f)), [_, x] = g.useState(fp(f + 7 * 864e5)), [C, R] = g.useState(!1), [z, w] = g.useState(), H = async (A) => {
    A.preventDefault();
    const I = new Date(m).getTime(), O = new Date(y).getTime(), X = new Date(_).getTime();
    if (![I, O, X].every(Number.isFinite) || I >= O || X < O) {
      w(s.text("accessPeriodInvalid"));
      return;
    }
    R(!0), w(void 0);
    try {
      await a.create({ periodStart: I, periodEnd: O, dueAt: X }), await d();
    } catch (T) {
      w(wm(jm(T), s));
    } finally {
      R(!1);
    }
  };
  return /* @__PURE__ */ l.jsx(ot, { open: i, onOpenChange: (A) => {
    A || o();
  }, children: i ? /* @__PURE__ */ l.jsx(ft, { title: s.text("accessStartReview"), description: s.text("accessStartReviewHelp"), closeLabel: s.text("close"), children: /* @__PURE__ */ l.jsxs("form", { className: "pi-form", onSubmit: H, children: [
    /* @__PURE__ */ l.jsx(me, { label: s.text("accessPeriodStart"), htmlFor: "access-period-start", children: /* @__PURE__ */ l.jsx(De, { id: "access-period-start", type: "datetime-local", required: !0, value: m, onChange: (A) => h(A.target.value) }) }),
    /* @__PURE__ */ l.jsx(me, { label: s.text("accessPeriodEnd"), htmlFor: "access-period-end", children: /* @__PURE__ */ l.jsx(De, { id: "access-period-end", type: "datetime-local", required: !0, value: y, onChange: (A) => b(A.target.value) }) }),
    /* @__PURE__ */ l.jsx(me, { label: s.text("accessDue"), htmlFor: "access-due", children: /* @__PURE__ */ l.jsx(De, { id: "access-due", type: "datetime-local", required: !0, value: _, onChange: (A) => x(A.target.value) }) }),
    z ? /* @__PURE__ */ l.jsxs("div", { className: "pi-inline-error", role: "alert", children: [
      /* @__PURE__ */ l.jsx(st, { "aria-hidden": "true", size: 16 }),
      z
    ] }) : null,
    /* @__PURE__ */ l.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ l.jsx(G, { type: "button", onClick: o, children: s.text("cancel") }),
      /* @__PURE__ */ l.jsx(G, { type: "submit", variant: "primary", disabled: C, children: C ? s.text("accessCreating") : s.text("accessCreate") })
    ] })
  ] }) }) : null });
}
function A2({ row: i, client: a, i18n: s, mayDecide: o, onClose: d, onDecided: f }) {
  const [m, h] = g.useState("keep"), [y, b] = g.useState(""), [_, x] = g.useState(""), [C, R] = g.useState(""), [z, w] = g.useState(!1), [H, A] = g.useState(!1), [I, O] = g.useState();
  if (g.useEffect(() => {
    h("keep"), b(""), x(""), R(""), w(!1), O(void 0);
  }, [i == null ? void 0 : i.item.reviewItemId]), !i) return /* @__PURE__ */ l.jsx(ot, { open: !1, children: /* @__PURE__ */ l.jsx(l.Fragment, {}) });
  const X = !E2(y) || m === "reduce_scope" && !/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(_.trim()) || m === "set_expiry" && (!C || new Date(C).getTime() <= Date.now()), T = async () => {
    if (!X) {
      A(!0), O(void 0);
      try {
        const F = await a.decide(i.item.reviewItemId, { decision: m, reason: y, expectedVersion: i.item.version, ...m === "reduce_scope" ? { replacementRoleId: _ } : {}, ...m === "set_expiry" ? { expiresAt: new Date(C).getTime() } : {} });
        w(!1), await f(F.replayed);
      } catch (F) {
        w(!1), O(wm(jm(F), s));
      } finally {
        A(!1);
      }
    }
  }, q = (F) => {
    F.preventDefault(), !X && (m === "keep" ? T() : w(!0));
  }, P = i.item.permissionStates.filter((F) => F.state !== "active" || !F.enabled);
  return /* @__PURE__ */ l.jsx(ot, { open: !0, onOpenChange: (F) => {
    F || d();
  }, children: /* @__PURE__ */ l.jsxs(ft, { kind: "drawer", title: s.text("accessReviewItem"), description: `${i.item.userId} · ${i.item.roleKey}`, closeLabel: s.text("close"), children: [
    /* @__PURE__ */ l.jsxs("div", { className: "pi-access-facts", children: [
      /* @__PURE__ */ l.jsx(Tc, { label: s.text("accessRisk"), value: s.text(Bp(i.item.riskLevel)) }),
      /* @__PURE__ */ l.jsx(Tc, { label: s.text("accessPriority"), value: s.text(Vp(i.item.priority)) }),
      /* @__PURE__ */ l.jsx(Tc, { label: s.text("accessLastUsed"), value: Hl(i.item.lastUsedAt, s) }),
      /* @__PURE__ */ l.jsx(Tc, { label: s.text("accessDue"), value: Hl(i.review.dueAt, s) })
    ] }),
    /* @__PURE__ */ l.jsxs("section", { className: "pi-access-evidence", children: [
      /* @__PURE__ */ l.jsx("h3", { children: s.text("accessEvidence") }),
      i.item.priorityReasons.length ? /* @__PURE__ */ l.jsx("ul", { children: i.item.priorityReasons.map((F) => /* @__PURE__ */ l.jsx("li", { children: F }, F)) }) : /* @__PURE__ */ l.jsx("p", { children: s.text("accessNoPriorityReasons") }),
      /* @__PURE__ */ l.jsxs("div", { className: "pi-access-permissions", children: [
        /* @__PURE__ */ l.jsx("span", { children: s.text("accessPermissionSummary", { total: i.item.permissionStates.length, abnormal: P.length }) }),
        P.slice(0, 12).map((F) => /* @__PURE__ */ l.jsxs("code", { children: [
          F.permissionKey,
          " · ",
          F.state
        ] }, F.permissionKey))
      ] })
    ] }),
    i.item.status === "pending" && o ? /* @__PURE__ */ l.jsxs("form", { className: "pi-form", onSubmit: q, children: [
      /* @__PURE__ */ l.jsx(me, { label: s.text("accessDecision"), htmlFor: "access-decision", children: /* @__PURE__ */ l.jsxs(dt, { id: "access-decision", value: m, onChange: (F) => h(F.target.value), children: [
        /* @__PURE__ */ l.jsx(Ac, { value: "keep", children: s.text("accessKeep") }),
        /* @__PURE__ */ l.jsx(Ac, { value: "revoke", children: s.text("accessRevoke") }),
        /* @__PURE__ */ l.jsx(Ac, { value: "reduce_scope", children: s.text("accessReduceScope") }),
        /* @__PURE__ */ l.jsx(Ac, { value: "set_expiry", children: s.text("accessSetExpiry") })
      ] }) }),
      m === "reduce_scope" ? /* @__PURE__ */ l.jsx(me, { label: s.text("accessReplacementRole"), htmlFor: "access-replacement-role", children: /* @__PURE__ */ l.jsx(De, { id: "access-replacement-role", maxLength: 128, value: _, onChange: (F) => x(F.target.value) }) }) : null,
      m === "set_expiry" ? /* @__PURE__ */ l.jsx(me, { label: s.text("accessExpiry"), htmlFor: "access-expiry", children: /* @__PURE__ */ l.jsx(De, { id: "access-expiry", type: "datetime-local", value: C, onChange: (F) => R(F.target.value) }) }) : null,
      /* @__PURE__ */ l.jsx(me, { label: s.text("businessReason"), help: s.text("accessReasonHelp"), htmlFor: "access-reason", children: /* @__PURE__ */ l.jsx(xs, { id: "access-reason", maxLength: 2e3, value: y, onChange: (F) => b(F.target.value) }) }),
      I ? /* @__PURE__ */ l.jsxs("div", { className: "pi-inline-error", role: "alert", children: [
        /* @__PURE__ */ l.jsx(st, { "aria-hidden": "true", size: 16 }),
        I
      ] }) : null,
      /* @__PURE__ */ l.jsxs("div", { className: "pi-dialog-actions", children: [
        /* @__PURE__ */ l.jsx(G, { type: "button", onClick: d, children: s.text("cancel") }),
        /* @__PURE__ */ l.jsx(G, { type: "submit", variant: m === "keep" ? "primary" : "danger", disabled: X || H, children: H ? s.text("accessSubmitting") : s.text("accessSubmitDecision") })
      ] })
    ] }) : /* @__PURE__ */ l.jsxs("div", { className: "pi-access-readonly", children: [
      /* @__PURE__ */ l.jsx($t, { "aria-hidden": "true", size: 17 }),
      s.text(i.item.status === "completed" ? "accessAlreadyDecided" : "accessDecisionForbidden")
    ] }),
    /* @__PURE__ */ l.jsx(Un, { open: z, onOpenChange: w, children: z ? /* @__PURE__ */ l.jsxs(Ln, { title: s.text("accessConfirmDecision"), description: s.text(m === "revoke" ? "accessConfirmRevoke" : m === "reduce_scope" ? "accessConfirmReduce" : "accessConfirmExpiry"), children: [
      /* @__PURE__ */ l.jsxs("div", { className: "pi-access-confirm", children: [
        /* @__PURE__ */ l.jsx("strong", { children: i.item.userId }),
        /* @__PURE__ */ l.jsx("span", { children: i.item.roleKey }),
        /* @__PURE__ */ l.jsx("p", { children: y.trim() })
      ] }),
      /* @__PURE__ */ l.jsxs("div", { className: "pi-dialog-actions", children: [
        /* @__PURE__ */ l.jsx(In, { asChild: !0, children: /* @__PURE__ */ l.jsx(G, { children: s.text("cancel") }) }),
        /* @__PURE__ */ l.jsx(Ra, { asChild: !0, children: /* @__PURE__ */ l.jsx(G, { variant: "danger", disabled: H, onClick: () => void T(), children: s.text("confirm") }) })
      ] })
    ] }) : null })
  ] }) });
}
function Ec({ kind: i = "empty", title: a, body: s, action: o }) {
  return /* @__PURE__ */ l.jsxs("div", { className: `pi-state pi-state--${i}`, role: i === "error" ? "alert" : "status", children: [
    i === "error" ? /* @__PURE__ */ l.jsx(rj, { "aria-hidden": "true", size: 26 }) : /* @__PURE__ */ l.jsx($t, { "aria-hidden": "true", size: 26 }),
    /* @__PURE__ */ l.jsx("strong", { children: a }),
    s ? /* @__PURE__ */ l.jsx("p", { children: s }) : null,
    o
  ] });
}
function Tc({ label: i, value: a }) {
  return /* @__PURE__ */ l.jsxs("div", { children: [
    /* @__PURE__ */ l.jsx("span", { children: i }),
    /* @__PURE__ */ l.jsx("strong", { children: a })
  ] });
}
function jm(i) {
  return i instanceof ye ? i : new ye(0, "network_error");
}
function E2(i) {
  const a = i.trim();
  return a.length >= 3 && a.length <= 2e3 && !/[<>\r\n]/.test(a);
}
function fp(i) {
  const a = new Date(i);
  return new Date(i - a.getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
}
function Hl(i, a) {
  return i === void 0 ? "—" : a.date(i);
}
function T2(i) {
  return i === "privileged" ? "danger" : i === "elevated" ? "warning" : "neutral";
}
function Ox(i) {
  return i === "critical" ? "danger" : i === "high" ? "warning" : "neutral";
}
function Bp(i) {
  return { normal: "riskNormal", elevated: "riskElevated", privileged: "riskPrivileged" }[i];
}
function Vp(i) {
  return { low: "accessPriorityLow", medium: "accessPriorityMedium", high: "accessPriorityHigh", critical: "accessPriorityCritical" }[i];
}
function wm(i, a) {
  return i ? i.status === 401 ? a.text("memberSessionExpired") : i.status === 403 ? a.text("accessForbidden") : i.status === 409 || i.status === 412 ? a.text("accessConflict") : i.status === 413 ? a.text("accessTooLarge") : a.text("accessGenericError") : a.text("accessGenericError");
}
const Wa = {
  search: "identity.users.search",
  create: "identity.users.create",
  invite: "identity.users.invite",
  resendInvitation: "identity.users.invitation_resend",
  disableImpact: "identity.users.disable_impact",
  disable: "identity.users.disable",
  enable: "identity.users.enable"
}, O0 = ["employee", "contractor", "partner_staff", "temporary"], Gc = "/praxis/management/members", M0 = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/, Mx = /^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/, kx = ["id", "user_id", "name", "email", "account_type", "reporting_path", "status", "version", "created_at", "updated_at"], D2 = ["given_name", "middle_name", "family_name", "name_prefix", "name_suffix", "native_name", "name_locale", "phone", "locale", "timezone", "org_id", "support_org_id", "manager_user_id", "worker_no", "worker_type", "work_status", "start_date", "end_date"];
class z2 {
  constructor(a) {
    this.host = a;
  }
  async list(a = {}, s) {
    var f;
    const o = new URLSearchParams({ limit: "50" });
    a.after && o.set("after", a.after), (f = a.search) != null && f.trim() && o.set("search", a.search.trim()), a.status && o.set("status", a.status);
    const d = await this.host.request({
      audience: Je,
      path: `${Gc}?${o.toString()}`,
      init: { method: "GET", headers: { Accept: "application/json" }, signal: s }
    });
    return N2(await Ae(d, 512 * 1024));
  }
  async get(a, s) {
    const o = await this.host.request({
      audience: Je,
      path: Dc(a),
      init: { method: "GET", headers: { Accept: "application/json" }, signal: s }
    });
    return uu(await Ae(o, 64 * 1024));
  }
  async invite(a) {
    const s = await this.host.request({
      audience: Je,
      path: `${Gc}/invitations`,
      init: { method: "POST", headers: Ux(), body: JSON.stringify(Hx(a)) }
    });
    return M2(await Ae(s, 96 * 1024));
  }
  async create(a) {
    const s = await this.host.request({
      audience: Je,
      path: Gc,
      init: { method: "POST", headers: Ux(), body: JSON.stringify(Hx(a)) }
    });
    return O2(await Ae(s, 96 * 1024));
  }
  async resendInvitation(a) {
    const s = await this.host.request({
      audience: Je,
      path: `${Dc(a)}/invitation`,
      init: { method: "POST", headers: Ix() }
    }), o = await Ae(s, 16 * 1024);
    return (!ja(o) || !Il(o, ["status", "expires_at"]) || o.status !== "sent") && mt(), { status: "sent", expiresAtMillis: eu(o.expires_at) };
  }
  async disableImpact(a) {
    const s = await this.host.request({
      audience: Je,
      path: `${Dc(a)}/disable-impact`,
      init: { method: "GET", headers: { Accept: "application/json" } }
    }), o = await Ae(s, 128 * 1024);
    return (!ja(o) || !Il(o, ["user_id", "profile_bindings", "active_entitlement_role_ids", "sessions_will_be_revoked", "business_facts_preserved"]) || o.user_id !== a || !L2(o.profile_bindings, 1e3) || !P2(o.active_entitlement_role_ids, 1e3) || typeof o.sessions_will_be_revoked != "boolean" || typeof o.business_facts_preserved != "boolean") && mt(), {
      userId: a,
      profileBindingCount: o.profile_bindings.length,
      activeRoleCount: o.active_entitlement_role_ids.length,
      sessionsWillBeRevoked: o.sessions_will_be_revoked,
      businessFactsPreserved: o.business_facts_preserved
    };
  }
  async setStatus(a, s) {
    const o = await this.host.request({
      audience: Je,
      path: `${Dc(a)}/${s === "active" ? "enable" : "disable"}`,
      init: { method: "POST", headers: Ix() }
    });
    await Ml(o);
  }
}
function Dc(i) {
  if (!M0.test(i)) throw new ye(400, "invalid_request");
  return `${Gc}/${encodeURIComponent(i)}`;
}
function Hx(i) {
  var a;
  return {
    user_id: `user_${crypto.randomUUID().replaceAll("-", "")}`,
    name: i.name.trim(),
    email: i.email.trim().toLocaleLowerCase("en-US"),
    account_type: "human",
    locale: i.locale,
    org_id: i.organizationId,
    ...(a = i.workerNumber) != null && a.trim() ? { worker_no: i.workerNumber.trim() } : {},
    worker_type: i.workerType,
    status: "active"
  };
}
function Ux() {
  return new Headers({
    Accept: "application/json",
    "Content-Type": "application/json",
    "Idempotency-Key": `praxis-identity_member_${crypto.randomUUID()}`
  });
}
function Ix() {
  return new Headers({ Accept: "application/json", "Idempotency-Key": `praxis-identity_member_action_${crypto.randomUUID()}` });
}
function N2(i) {
  return (!ja(i) || !(Il(i, ["items", "page_size", "total", "has_next"]) || Il(i, ["items", "page_size", "total", "has_next", "next_id"])) || !Array.isArray(i.items) || i.items.length > 100 || !I2(i.page_size, 1, 100) || !U2(i.total) || i.total < i.items.length || typeof i.has_next != "boolean") && mt(), (i.has_next && !Vl(i.next_id) || !i.has_next && i.next_id !== void 0) && mt(), {
    items: i.items.map(uu),
    total: i.total,
    hasNext: i.has_next,
    ...typeof i.next_id == "string" ? { nextCursor: i.next_id } : {}
  };
}
function uu(i) {
  return (!ja(i) || !kx.every((a) => Object.prototype.hasOwnProperty.call(i, a)) || !Object.keys(i).every((a) => kx.includes(a) || D2.includes(a)) || !Lx(i.id) || !Vl(i.user_id) || !fs(i.name, 1, 256) || !H2(i.email) || i.account_type !== "human" || !fs(i.reporting_path, 1, 2048) || i.status !== "active" && i.status !== "disabled" || !Lx(i.version)) && mt(), k2(i), {
    databaseId: i.id,
    userId: i.user_id,
    name: i.name,
    email: i.email,
    ...typeof i.locale == "string" ? { locale: i.locale } : {},
    ...typeof i.org_id == "string" ? { organizationId: i.org_id } : {},
    ...typeof i.manager_user_id == "string" ? { managerUserId: i.manager_user_id } : {},
    reportingPath: i.reporting_path,
    ...typeof i.worker_no == "string" ? { workerNumber: i.worker_no } : {},
    ...typeof i.worker_type == "string" ? { workerType: i.worker_type } : {},
    ...typeof i.work_status == "string" ? { workStatus: i.work_status } : {},
    status: i.status,
    version: i.version,
    createdAtMillis: eu(i.created_at),
    updatedAtMillis: eu(i.updated_at)
  };
}
function O2(i) {
  (!ja(i) || !Object.prototype.hasOwnProperty.call(i, "initial_password") || !Object.prototype.hasOwnProperty.call(i, "must_change_password") || typeof i.initial_password != "string" || i.initial_password.length < 1 || i.initial_password.length > 1024 || i.initial_password.includes("\0") || i.must_change_password !== !0) && mt();
  const a = k0(i, ["initial_password", "must_change_password"]);
  return { member: uu(a), initialPassword: i.initial_password, mustChangePassword: !0 };
}
function M2(i) {
  (!ja(i) || !Object.prototype.hasOwnProperty.call(i, "invitation")) && mt();
  const a = Object.prototype.hasOwnProperty.call(i, "delivery_error"), s = k0(i, ["invitation", ...a ? ["delivery_error"] : []]);
  (!ja(i.invitation) || !Il(i.invitation, ["status", "expires_at"]) || i.invitation.status !== "sent" && i.invitation.status !== "failed" || a && !Vl(i.delivery_error)) && mt();
  const o = i.invitation.expires_at === "" ? void 0 : eu(i.invitation.expires_at);
  return i.invitation.status === "sent" && o === void 0 && mt(), {
    member: uu(s),
    deliveryStatus: i.invitation.status,
    ...o === void 0 ? {} : { expiresAtMillis: o },
    ...typeof i.delivery_error == "string" ? { deliveryError: i.delivery_error } : {}
  };
}
function k2(i) {
  for (const a of ["given_name", "middle_name", "family_name", "name_prefix", "name_suffix", "native_name"])
    i[a] !== void 0 && !fs(i[a], 1, 256) && mt();
  i.name_locale !== void 0 && (typeof i.name_locale != "string" || !Mx.test(i.name_locale)) && mt(), i.phone !== void 0 && !fs(i.phone, 1, 64) && mt(), i.locale !== void 0 && (typeof i.locale != "string" || !Mx.test(i.locale)) && mt(), i.timezone !== void 0 && !fs(i.timezone, 1, 128) && mt();
  for (const a of ["org_id", "support_org_id", "manager_user_id"])
    i[a] !== void 0 && !Vl(i[a]) && mt();
  i.worker_no !== void 0 && !fs(i.worker_no, 1, 128) && mt(), i.worker_type !== void 0 && !O0.includes(i.worker_type) && mt(), i.work_status !== void 0 && !["pending", "active", "suspended", "terminated"].includes(String(i.work_status)) && mt();
  for (const a of ["start_date", "end_date"])
    i[a] !== void 0 && (typeof i[a] != "string" || !/^\d{4}-\d{2}-\d{2}$/.test(i[a])) && mt();
}
function k0(i, a) {
  return Object.fromEntries(Object.entries(i).filter(([s]) => !a.includes(s)));
}
function eu(i) {
  (typeof i != "string" || i.length < 1 || i.length > 64) && mt();
  const a = Date.parse(i);
  return Number.isFinite(a) || mt(), a;
}
function H2(i) {
  return typeof i == "string" && i.length >= 3 && i.length <= 320 && /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(i);
}
function Vl(i) {
  return typeof i == "string" && M0.test(i);
}
function fs(i, a, s) {
  return typeof i == "string" && i.length >= a && i.length <= s && !/[\u0000\r\n<>]/.test(i);
}
function Lx(i) {
  return typeof i == "number" && Number.isSafeInteger(i) && i > 0;
}
function U2(i) {
  return typeof i == "number" && Number.isSafeInteger(i) && i >= 0;
}
function I2(i, a, s) {
  return typeof i == "number" && Number.isSafeInteger(i) && i >= a && i <= s;
}
function L2(i, a) {
  return Array.isArray(i) && i.length <= a && i.every(ja);
}
function P2(i, a) {
  return Array.isArray(i) && i.length <= a && i.every(Vl);
}
function Il(i, a) {
  return Object.keys(i).length === a.length && a.every((o) => Object.prototype.hasOwnProperty.call(i, o));
}
function ja(i) {
  return typeof i == "object" && i !== null && !Array.isArray(i);
}
function mt() {
  throw new ye(502, "invalid_response");
}
const ps = {
  read: "identity.organization_units.list",
  get: "identity.organization_units.get",
  create: "identity.organization_units.create",
  update: "identity.organization_units.update"
}, H0 = [
  "company",
  "division",
  "department",
  "team",
  "region",
  "store",
  "warehouse"
], pp = "/praxis/management/organization-units/", B2 = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/, U0 = /^(?:empty|[a-f0-9]{64})$/;
class Rm {
  constructor(a) {
    this.host = a;
  }
  async list(a) {
    const s = await this.host.request({
      audience: Je,
      path: pp,
      init: { method: "GET", headers: { Accept: "application/json" }, signal: a }
    }), o = await Ae(s, 512 * 1024);
    return (!Array.isArray(o) || o.length > 2e3) && ba(), o.map(Vx);
  }
  async create(a) {
    const s = `orgunit_${crypto.randomUUID().replaceAll("-", "")}`, o = Px("organization-unit-create", "empty"), d = await this.host.request({
      audience: Je,
      path: pp,
      init: {
        method: "POST",
        headers: o.headers,
        body: JSON.stringify(F2(s, a, "active"))
      }
    });
    return Bx(d, await Ae(d, 64 * 1024), s), s;
  }
  async update(a, s) {
    var b;
    const o = `${pp}${encodeURIComponent(a.organizationUnitId)}`, d = await this.host.request({
      audience: Je,
      path: o,
      init: { method: "GET", headers: { Accept: "application/json" } }
    }), f = Vx(await Ae(d, 64 * 1024));
    if (f.organizationUnitId !== a.organizationUnitId && ba(), !V2(a, f)) throw new ye(409, "resource_conflict");
    const m = ((b = d.headers.get("X-Resource-Hash")) == null ? void 0 : b.trim()) ?? "";
    (!U0.test(m) || m === "empty") && ba();
    const h = Px("organization-unit-update", m), y = await this.host.request({
      audience: Je,
      path: o,
      init: {
        method: "PATCH",
        headers: h.headers,
        body: JSON.stringify({
          id: f.databaseId,
          organization_unit_id: f.organizationUnitId,
          code: s.code,
          name: s.name,
          node_type: s.nodeType,
          ...s.parentId ? { parent_id: s.parentId } : {},
          path: f.path,
          ancestor_ids: f.ancestorIds,
          depth: f.depth,
          sort_order: s.sortOrder,
          status: s.status ?? f.status
        })
      }
    });
    return Bx(y, await Ae(y, 64 * 1024), a.organizationUnitId), a.organizationUnitId;
  }
}
function V2(i, a) {
  return i.databaseId === a.databaseId && i.organizationUnitId === a.organizationUnitId && i.code === a.code && i.name === a.name && i.nodeType === a.nodeType && i.parentId === a.parentId && i.path === a.path && i.depth === a.depth && i.sortOrder === a.sortOrder && i.status === a.status && i.ancestorIds.length === a.ancestorIds.length && i.ancestorIds.every((s, o) => s === a.ancestorIds[o]);
}
function Px(i, a) {
  const s = `praxis-identity_${i}_${crypto.randomUUID()}`;
  return {
    headers: new Headers({
      Accept: "application/json",
      "Content-Type": "application/json",
      "Builder-Task-ID": `${i}.${s}`,
      "Idempotency-Key": s,
      "Expected-Schema-Hash": a
    })
  };
}
function F2(i, a, s) {
  return {
    organization_unit_id: i,
    code: a.code,
    name: a.name,
    node_type: a.nodeType,
    ...a.parentId ? { parent_id: a.parentId } : {},
    ancestor_ids: [],
    depth: 0,
    sort_order: a.sortOrder,
    status: s
  };
}
function Bx(i, a, s) {
  var d;
  const o = ((d = i.headers.get("X-Resource-Hash")) == null ? void 0 : d.trim()) ?? "";
  if ((!U0.test(o) || o === "empty") && ba(), Kc(a) && I0(a, ["resource", "resource_hash"])) {
    (a.resource_hash !== o || !Kc(a.resource) || a.resource.organization_unit_id !== s) && ba();
    return;
  }
  (!Kc(a) || a.organization_unit_id !== s) && ba();
}
function Vx(i) {
  Kc(i) || ba();
  const a = Object.prototype.hasOwnProperty.call(i, "parent_id"), s = ["id", "organization_unit_id", "code", "name", "node_type", ...a ? ["parent_id"] : [], "path", "ancestor_ids", "depth", "sort_order", "status"];
  return (!I0(i, s) || !Fx(i.id) || !mp(i.organization_unit_id) || !gp(i.code, 1, 128) || !gp(i.name, 1, 256) || !H0.includes(i.node_type) || a && i.parent_id !== null && !mp(i.parent_id) || !gp(i.path, 1, 2048) || !Array.isArray(i.ancestor_ids) || i.ancestor_ids.length > 64 || !i.ancestor_ids.every(mp) || !Fx(i.depth) || i.depth > 64 || !q2(i.sort_order, -1e6, 1e6) || i.status !== "active" && i.status !== "disabled") && ba(), {
    databaseId: i.id,
    organizationUnitId: i.organization_unit_id,
    code: i.code,
    name: i.name,
    nodeType: i.node_type,
    ...typeof i.parent_id == "string" ? { parentId: i.parent_id } : {},
    path: i.path,
    ancestorIds: [...i.ancestor_ids],
    depth: i.depth,
    sortOrder: i.sort_order,
    status: i.status
  };
}
function mp(i) {
  return typeof i == "string" && B2.test(i);
}
function gp(i, a, s) {
  return typeof i == "string" && i.length >= a && i.length <= s && !/[\u0000\r\n<>]/.test(i);
}
function Fx(i) {
  return typeof i == "number" && Number.isSafeInteger(i) && i >= 0;
}
function q2(i, a, s) {
  return typeof i == "number" && Number.isSafeInteger(i) && i >= a && i <= s;
}
function I0(i, a) {
  return Object.keys(i).length === a.length && a.every((o) => Object.prototype.hasOwnProperty.call(i, o));
}
function Kc(i) {
  return typeof i == "object" && i !== null && !Array.isArray(i);
}
function ba() {
  throw new ye(502, "invalid_response");
}
function G2({ host: i }) {
  const a = g.useMemo(() => dr(i.locale), [i.locale]), s = g.useMemo(() => new z2(i), [i]), o = g.useMemo(() => new Rm(i), [i]), d = i.hasCapability(Wa.search), f = i.hasCapability(ps.read), m = i.hasCapability(Wa.invite) && f, h = i.hasCapability(Wa.create) && f, y = i.hasCapability(Wa.resendInvitation), b = i.hasCapability(Wa.disable) && i.hasCapability(Wa.disableImpact), _ = i.hasCapability(Wa.enable), [x, C] = g.useState("loading"), [R, z] = g.useState(), [w, H] = g.useState(), [A, I] = g.useState({ items: [], total: 0, hasNext: !1 }), [O, X] = g.useState([]), [T, q] = g.useState(!1), [P, F] = g.useState(""), [ne, de] = g.useState(""), [ve, oe] = g.useState("all"), [Se, Ee] = g.useState(), [we, J] = g.useState([]), [D, Y] = g.useState(0), [le, pe] = g.useState(), [Oe, He] = g.useState(), [et, S] = g.useState(), [V, Q] = g.useState(), [re, ge] = g.useState(), [_e, Te] = g.useState(!1), [ee, ce] = g.useState(), Ze = g.useRef(0);
  g.useEffect(() => {
    const ie = ++Ze.current, Me = new AbortController();
    return z(void 0), d ? (C("loading"), s.list({ after: Se, search: ne, ...ve === "all" ? {} : { status: ve } }, Me.signal).then((gt) => {
      Ze.current !== ie || Me.signal.aborted || (I(gt), C("ready"));
    }).catch((gt) => {
      if (Ze.current !== ie || Me.signal.aborted) return;
      const ai = gt instanceof ye ? gt : new ye(0, "network_error");
      z(ai), C(ai.status === 403 ? "denied" : "error");
    }), () => Me.abort()) : (I({ items: [], total: 0, hasNext: !1 }), C("denied"), () => Me.abort());
  }, [s, Se, d, D, ne, ve]), g.useEffect(() => {
    if (!f) {
      X([]);
      return;
    }
    const ie = new AbortController();
    return o.list(ie.signal).then((Me) => {
      X(Me.filter((gt) => gt.status === "active").sort((gt, ai) => gt.path.localeCompare(ai.path))), q(!1);
    }).catch(() => {
      ie.signal.aborted || q(!0);
    }), () => ie.abort();
  }, [f, o]);
  const Dt = g.useMemo(() => new Map(O.map((ie) => [ie.organizationUnitId, ie.name])), [O]), W = (ie) => pe(ie), xe = g.useMemo(() => [
    {
      accessorKey: "name",
      header: a.text("member"),
      cell: ({ row: ie }) => /* @__PURE__ */ l.jsxs("span", { className: "pi-member-name", children: [
        /* @__PURE__ */ l.jsx("i", { "aria-hidden": "true", children: /* @__PURE__ */ l.jsx(Qc, { size: 15 }) }),
        /* @__PURE__ */ l.jsxs("span", { children: [
          /* @__PURE__ */ l.jsx("strong", { children: ie.original.name }),
          /* @__PURE__ */ l.jsx("small", { children: ie.original.email })
        ] })
      ] })
    },
    { id: "organization", header: a.text("memberOrganization"), cell: ({ row: ie }) => /* @__PURE__ */ l.jsx("span", { children: ie.original.organizationId ? Dt.get(ie.original.organizationId) ?? ie.original.organizationId : a.text("notAssigned") }) },
    { id: "worker", header: a.text("memberWorkerType"), cell: ({ row: ie }) => a.text(Am(ie.original.workerType)) },
    { id: "status", header: a.text("status"), cell: ({ row: ie }) => /* @__PURE__ */ l.jsx(Fp, { status: ie.original.status, i18n: a }) },
    { accessorKey: "updatedAtMillis", header: a.text("updated"), cell: ({ getValue: ie }) => /* @__PURE__ */ l.jsx("span", { className: "pi-date", children: a.date(Number(ie())) }) },
    {
      id: "actions",
      header: () => /* @__PURE__ */ l.jsx("span", { className: "pi-sr-only", children: a.text("actions") }),
      cell: ({ row: ie }) => /* @__PURE__ */ l.jsx(G, { variant: "ghost", className: "pi-row-action", "aria-label": `${a.text("memberDetails")}: ${ie.original.name}`, onClick: (Me) => {
        Me.stopPropagation(), W(ie.original);
      }, children: /* @__PURE__ */ l.jsx(bs, { "aria-hidden": "true", size: 18 }) })
    }
  ], [a, Dt]), te = or({ data: A.items, columns: xe, getCoreRowModel: lr() }), ae = () => {
    Ee(void 0), J([]), Y((ie) => ie + 1);
  }, tt = (ie) => {
    ie.preventDefault(), de(P.trim()), Ee(void 0), J([]);
  }, Lt = async (ie) => {
    if (H(void 0), Oe === "invite") {
      const Me = await s.invite(ie);
      He(void 0), pe(Me.member), ce(Me.deliveryStatus === "sent" && Me.expiresAtMillis ? a.text("memberInvitationSent", { date: a.date(Me.expiresAtMillis) }) : a.text("memberInvitationFailed", { code: Me.deliveryError ?? "delivery_failed" }));
    } else {
      const Me = await s.create(ie);
      He(void 0), pe(void 0), S({ member: Me.member, password: Me.initialPassword });
    }
    ae();
  }, Vt = async (ie) => {
    const Me = ie.status === "active" ? "disabled" : "active";
    if (H(void 0), Me === "active") {
      Q({ member: ie, next: Me });
      return;
    }
    Te(!0);
    try {
      const gt = await s.disableImpact(ie.userId);
      Q({ member: ie, next: Me, impact: gt });
    } catch (gt) {
      H($c(gt));
    } finally {
      Te(!1);
    }
  }, Gi = async () => {
    if (V)
      try {
        await s.setStatus(V.member.userId, V.next), ce(a.text(V.next === "active" ? "memberEnabled" : "memberDisabled")), Q(void 0), pe(void 0), ae();
      } catch (ie) {
        H($c(ie)), Q(void 0);
      }
  }, Oi = async () => {
    if (re)
      try {
        const ie = await s.resendInvitation(re.userId);
        ce(a.text("memberInvitationSent", { date: a.date(ie.expiresAtMillis) })), ge(void 0);
      } catch (ie) {
        H($c(ie)), ge(void 0);
      }
  };
  return /* @__PURE__ */ l.jsxs("main", { className: "pi-page", lang: a.locale, children: [
    /* @__PURE__ */ l.jsxs("header", { className: "pi-page-header", children: [
      /* @__PURE__ */ l.jsxs("div", { children: [
        /* @__PURE__ */ l.jsx("p", { className: "pi-eyebrow", children: "Praxis Identity" }),
        /* @__PURE__ */ l.jsx("h1", { children: a.text("membersTitle") }),
        /* @__PURE__ */ l.jsx("p", { className: "pi-page-description", children: a.text("membersDescription") })
      ] }),
      /* @__PURE__ */ l.jsxs("div", { className: "pi-heading-actions", children: [
        /* @__PURE__ */ l.jsxs(G, { disabled: !h || T || O.length === 0, onClick: () => He("direct"), title: h ? void 0 : a.text("permissionDeniedAction"), children: [
          /* @__PURE__ */ l.jsx(Bi, { "aria-hidden": "true", size: 17 }),
          a.text("createMemberDirectly")
        ] }),
        /* @__PURE__ */ l.jsxs(G, { variant: "primary", disabled: !m || T || O.length === 0, onClick: () => He("invite"), title: m ? void 0 : a.text("permissionDeniedAction"), children: [
          /* @__PURE__ */ l.jsx(lm, { "aria-hidden": "true", size: 17 }),
          a.text("inviteMember")
        ] })
      ] })
    ] }),
    /* @__PURE__ */ l.jsxs("section", { className: "pi-authority", "aria-labelledby": "pi-member-authority-title", children: [
      /* @__PURE__ */ l.jsx($t, { "aria-hidden": "true", size: 19 }),
      /* @__PURE__ */ l.jsxs("div", { children: [
        /* @__PURE__ */ l.jsx("h2", { id: "pi-member-authority-title", children: a.text("memberAuthorityTitle") }),
        /* @__PURE__ */ l.jsx("p", { children: a.text("memberAuthorityBody") })
      ] }),
      /* @__PURE__ */ l.jsxs("span", { className: "pi-read-only", children: [
        /* @__PURE__ */ l.jsx(Qc, { "aria-hidden": "true", size: 14 }),
        a.text("humanAccountsOnly")
      ] })
    ] }),
    ee ? /* @__PURE__ */ l.jsxs("div", { className: "pi-notice pi-notice--success", role: "status", children: [
      /* @__PURE__ */ l.jsx(cr, { "aria-hidden": "true", size: 18 }),
      /* @__PURE__ */ l.jsx("span", { children: ee }),
      /* @__PURE__ */ l.jsx("button", { onClick: () => ce(void 0), "aria-label": a.text("close"), children: "×" })
    ] }) : null,
    w ? /* @__PURE__ */ l.jsxs("div", { className: "pi-inline-error pi-page-error", role: "alert", children: [
      /* @__PURE__ */ l.jsx(st, { "aria-hidden": "true", size: 17 }),
      qp(w, a)
    ] }) : null,
    T ? /* @__PURE__ */ l.jsxs("div", { className: "pi-inline-error pi-page-error", role: "alert", children: [
      /* @__PURE__ */ l.jsx(st, { "aria-hidden": "true", size: 17 }),
      a.text("memberOrganizationsUnavailable")
    ] }) : null,
    /* @__PURE__ */ l.jsxs("section", { className: "pi-workspace", "aria-label": a.text("membersTitle"), children: [
      /* @__PURE__ */ l.jsxs("div", { className: "pi-toolbar", children: [
        /* @__PURE__ */ l.jsxs("form", { className: "pi-search", onSubmit: tt, children: [
          /* @__PURE__ */ l.jsx("span", { className: "pi-sr-only", children: a.text("memberSearchLabel") }),
          /* @__PURE__ */ l.jsx(_s, { "aria-hidden": "true", size: 16 }),
          /* @__PURE__ */ l.jsx("input", { value: P, maxLength: 256, onChange: (ie) => F(ie.target.value), placeholder: a.text("memberSearchPlaceholder"), "aria-label": a.text("memberSearchLabel") })
        ] }),
        /* @__PURE__ */ l.jsxs("label", { className: "pi-filter", children: [
          /* @__PURE__ */ l.jsx("span", { children: a.text("memberStatusFilter") }),
          /* @__PURE__ */ l.jsxs(dt, { value: ve, onChange: (ie) => {
            oe(ie.target.value), Ee(void 0), J([]);
          }, children: [
            /* @__PURE__ */ l.jsx("option", { value: "all", children: a.text("allMemberStatuses") }),
            /* @__PURE__ */ l.jsx("option", { value: "active", children: a.text("active") }),
            /* @__PURE__ */ l.jsx("option", { value: "disabled", children: a.text("memberDisabledStatus") })
          ] })
        ] }),
        /* @__PURE__ */ l.jsx("span", { className: "pi-current-page", children: a.text("memberCount", { visible: A.items.length, total: A.total }) }),
        /* @__PURE__ */ l.jsxs(G, { variant: "ghost", onClick: () => Y((ie) => ie + 1), disabled: x === "loading", children: [
          /* @__PURE__ */ l.jsx(ur, { "aria-hidden": "true", size: 16 }),
          a.text("refresh")
        ] })
      ] }),
      /* @__PURE__ */ l.jsxs("div", { className: "pi-table-region", "aria-live": "polite", "aria-busy": x === "loading", children: [
        x === "loading" ? /* @__PURE__ */ l.jsx(zc, { kind: "loading", title: a.text("membersLoading") }) : null,
        x === "denied" ? /* @__PURE__ */ l.jsx(zc, { kind: "error", title: a.text("membersForbidden") }) : null,
        x === "error" ? /* @__PURE__ */ l.jsx(zc, { kind: "error", title: qp(R, a), action: /* @__PURE__ */ l.jsx(G, { onClick: () => Y((ie) => ie + 1), children: a.text("retry") }) }) : null,
        x === "ready" && A.items.length === 0 ? /* @__PURE__ */ l.jsx(zc, { kind: "empty", title: ne || ve !== "all" ? a.text("memberNoMatchesTitle") : a.text("memberEmptyTitle"), body: ne || ve !== "all" ? a.text("memberNoMatchesBody") : a.text("memberEmptyBody"), action: !ne && ve === "all" && m ? /* @__PURE__ */ l.jsx(G, { variant: "primary", onClick: () => He("invite"), children: a.text("inviteMember") }) : void 0 }) : null,
        x === "ready" && A.items.length > 0 ? /* @__PURE__ */ l.jsxs(l.Fragment, { children: [
          /* @__PURE__ */ l.jsxs("table", { className: "pi-table", children: [
            /* @__PURE__ */ l.jsx("thead", { children: te.getHeaderGroups().map((ie) => /* @__PURE__ */ l.jsx("tr", { children: ie.headers.map((Me) => /* @__PURE__ */ l.jsx("th", { children: Me.isPlaceholder ? null : ii(Me.column.columnDef.header, Me.getContext()) }, Me.id)) }, ie.id)) }),
            /* @__PURE__ */ l.jsx("tbody", { children: te.getRowModel().rows.map((ie) => /* @__PURE__ */ l.jsx("tr", { tabIndex: 0, onClick: () => W(ie.original), onKeyDown: (Me) => {
              Me.key === "Enter" && W(ie.original);
            }, children: ie.getVisibleCells().map((Me) => /* @__PURE__ */ l.jsx("td", { children: ii(Me.column.columnDef.cell, Me.getContext()) }, Me.id)) }, ie.original.userId)) })
          ] }),
          /* @__PURE__ */ l.jsx("div", { className: "pi-mobile-list", children: A.items.map((ie) => /* @__PURE__ */ l.jsxs("button", { className: "pi-mobile-card", onClick: () => W(ie), children: [
            /* @__PURE__ */ l.jsxs("span", { children: [
              /* @__PURE__ */ l.jsx("strong", { children: ie.name }),
              /* @__PURE__ */ l.jsx(Fp, { status: ie.status, i18n: a })
            ] }),
            /* @__PURE__ */ l.jsx("small", { children: ie.email }),
            /* @__PURE__ */ l.jsx("small", { children: ie.organizationId ? Dt.get(ie.organizationId) ?? ie.organizationId : a.text("notAssigned") })
          ] }, ie.userId)) })
        ] }) : null
      ] }),
      x === "ready" && (we.length > 0 || A.hasNext) ? /* @__PURE__ */ l.jsxs("div", { className: "pi-pagination", children: [
        /* @__PURE__ */ l.jsx("span", { children: a.text("pageNumber", { page: we.length + 1 }) }),
        /* @__PURE__ */ l.jsxs("div", { children: [
          /* @__PURE__ */ l.jsxs(G, { disabled: we.length === 0, onClick: () => {
            const ie = [...we];
            Ee(ie.pop()), J(ie);
          }, children: [
            /* @__PURE__ */ l.jsx(nu, { "aria-hidden": "true", size: 16 }),
            a.text("previousPage")
          ] }),
          /* @__PURE__ */ l.jsxs(G, { disabled: !A.hasNext || !A.nextCursor, onClick: () => {
            J((ie) => [...ie, Se]), Ee(A.nextCursor);
          }, children: [
            a.text("nextPage"),
            /* @__PURE__ */ l.jsx(au, { "aria-hidden": "true", size: 16 })
          ] })
        ] })
      ] }) : null
    ] }),
    /* @__PURE__ */ l.jsx(
      $2,
      {
        member: le,
        organizationName: le != null && le.organizationId ? Dt.get(le.organizationId) : void 0,
        i18n: a,
        canResend: y,
        canChangeStatus: (le == null ? void 0 : le.status) === "active" ? b : _,
        actionBusy: _e,
        onClose: () => pe(void 0),
        onResend: (ie) => ge(ie),
        onStatus: (ie) => void Vt(ie)
      }
    ),
    /* @__PURE__ */ l.jsx(K2, { mode: Oe, organizations: O, i18n: a, onClose: () => He(void 0), onSave: Lt }),
    /* @__PURE__ */ l.jsx(Y2, { value: V, i18n: a, onClose: () => Q(void 0), onConfirm: () => void Gi() }),
    /* @__PURE__ */ l.jsx(X2, { member: re, i18n: a, onClose: () => ge(void 0), onConfirm: () => void Oi() }),
    /* @__PURE__ */ l.jsx(Z2, { value: et, i18n: a, onClose: () => S(void 0) })
  ] });
}
function K2({ mode: i, organizations: a, i18n: s, onClose: o, onSave: d }) {
  const [f, m] = g.useState(() => qx(s)), [h, y] = g.useState({}), [b, _] = g.useState(), [x, C] = g.useState(!1);
  g.useEffect(() => {
    i && (m(qx(s)), y({}), _(void 0), C(!1));
  }, [s, i]);
  const R = (w, H) => m((A) => ({ ...A, [w]: H })), z = async (w) => {
    var A;
    w.preventDefault();
    const H = Q2(f, s);
    if (y(H), !(Object.keys(H).length > 0)) {
      C(!0), _(void 0);
      try {
        await d({ ...f, name: f.name.trim(), email: f.email.trim(), workerNumber: ((A = f.workerNumber) == null ? void 0 : A.trim()) || void 0 });
      } catch (I) {
        _($c(I)), C(!1);
      }
    }
  };
  return /* @__PURE__ */ l.jsx(ot, { open: !!i, onOpenChange: (w) => {
    !w && !x && o();
  }, children: i ? /* @__PURE__ */ l.jsx(ft, { title: s.text(i === "invite" ? "inviteMemberTitle" : "createMemberTitle"), description: s.text(i === "invite" ? "inviteMemberDescription" : "createMemberDescription"), closeLabel: s.text("close"), children: /* @__PURE__ */ l.jsxs("form", { className: "pi-form", onSubmit: z, children: [
    i === "direct" ? /* @__PURE__ */ l.jsxs("div", { className: "pi-sensitive-note", children: [
      /* @__PURE__ */ l.jsx(Ss, { "aria-hidden": "true", size: 18 }),
      /* @__PURE__ */ l.jsxs("span", { children: [
        /* @__PURE__ */ l.jsx("strong", { children: s.text("directCreateWarningTitle") }),
        /* @__PURE__ */ l.jsx("small", { children: s.text("directCreateWarningBody") })
      ] })
    ] }) : null,
    /* @__PURE__ */ l.jsxs("div", { className: "pi-form-grid", children: [
      /* @__PURE__ */ l.jsx(me, { label: s.text("memberName"), help: s.text("memberNameHelp"), error: h.name, htmlFor: "pi-member-name", children: /* @__PURE__ */ l.jsx(De, { id: "pi-member-name", autoFocus: !0, value: f.name, maxLength: 256, onChange: (w) => R("name", w.target.value) }) }),
      /* @__PURE__ */ l.jsx(me, { label: s.text("memberEmail"), help: s.text("memberEmailHelp"), error: h.email, htmlFor: "pi-member-email", children: /* @__PURE__ */ l.jsx(De, { id: "pi-member-email", type: "email", value: f.email, maxLength: 320, onChange: (w) => R("email", w.target.value) }) }),
      /* @__PURE__ */ l.jsx(me, { label: s.text("memberOrganization"), help: s.text("memberOrganizationHelp"), error: h.organizationId, htmlFor: "pi-member-org", children: /* @__PURE__ */ l.jsxs(dt, { id: "pi-member-org", value: f.organizationId, onChange: (w) => R("organizationId", w.target.value), children: [
        /* @__PURE__ */ l.jsx("option", { value: "", children: s.text("selectOrganization") }),
        a.map((w) => /* @__PURE__ */ l.jsxs("option", { value: w.organizationUnitId, children: [
          "—".repeat(Math.min(w.depth, 6)),
          " ",
          w.name,
          " · ",
          w.code
        ] }, w.organizationUnitId))
      ] }) }),
      /* @__PURE__ */ l.jsx(me, { label: s.text("memberWorkerType"), help: s.text("memberWorkerTypeHelp"), htmlFor: "pi-member-worker-type", children: /* @__PURE__ */ l.jsx(dt, { id: "pi-member-worker-type", value: f.workerType, onChange: (w) => R("workerType", w.target.value), children: O0.map((w) => /* @__PURE__ */ l.jsx("option", { value: w, children: s.text(Am(w)) }, w)) }) }),
      /* @__PURE__ */ l.jsx(me, { label: s.text("memberWorkerNumber"), help: s.text("memberWorkerNumberHelp"), error: h.workerNumber, htmlFor: "pi-member-worker-number", children: /* @__PURE__ */ l.jsx(De, { id: "pi-member-worker-number", value: f.workerNumber ?? "", maxLength: 128, onChange: (w) => R("workerNumber", w.target.value || void 0) }) }),
      /* @__PURE__ */ l.jsx(me, { label: s.text("memberLocale"), help: s.text("memberLocaleHelp"), htmlFor: "pi-member-locale", children: /* @__PURE__ */ l.jsxs(dt, { id: "pi-member-locale", value: f.locale, onChange: (w) => R("locale", w.target.value), children: [
        /* @__PURE__ */ l.jsx("option", { value: "en-US", children: "English" }),
        /* @__PURE__ */ l.jsx("option", { value: "zh-CN", children: "简体中文" }),
        /* @__PURE__ */ l.jsx("option", { value: "ja-JP", children: "日本語" })
      ] }) })
    ] }),
    b ? /* @__PURE__ */ l.jsxs("div", { className: "pi-inline-error", role: "alert", children: [
      /* @__PURE__ */ l.jsx(st, { "aria-hidden": "true", size: 17 }),
      qp(b, s)
    ] }) : null,
    /* @__PURE__ */ l.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ l.jsx(G, { type: "button", onClick: o, disabled: x, children: s.text("cancel") }),
      /* @__PURE__ */ l.jsx(G, { type: "submit", variant: "primary", disabled: x, children: x ? s.text("savingMember") : s.text(i === "invite" ? "sendInvitation" : "createMemberDirectly") })
    ] })
  ] }) }) : null });
}
function $2({ member: i, organizationName: a, i18n: s, canResend: o, canChangeStatus: d, actionBusy: f, onClose: m, onResend: h, onStatus: y }) {
  return /* @__PURE__ */ l.jsx(ot, { open: !!i, onOpenChange: (b) => {
    b || m();
  }, children: i ? /* @__PURE__ */ l.jsxs(ft, { kind: "drawer", title: i.name, description: i.email, closeLabel: s.text("close"), children: [
    /* @__PURE__ */ l.jsxs("div", { className: "pi-drawer-body", children: [
      /* @__PURE__ */ l.jsx(Fp, { status: i.status, i18n: s }),
      /* @__PURE__ */ l.jsx(pa, { label: s.text("memberIdentifier"), value: i.userId, code: !0 }),
      /* @__PURE__ */ l.jsx(pa, { label: s.text("memberOrganization"), value: a ?? i.organizationId ?? s.text("notAssigned") }),
      i.organizationId ? /* @__PURE__ */ l.jsx(pa, { label: s.text("organizationIdentifier"), value: i.organizationId, code: !0 }) : null,
      /* @__PURE__ */ l.jsx(pa, { label: s.text("memberWorkerType"), value: s.text(Am(i.workerType)) }),
      /* @__PURE__ */ l.jsx(pa, { label: s.text("memberWorkerNumber"), value: i.workerNumber ?? s.text("notAssigned"), code: !!i.workerNumber }),
      /* @__PURE__ */ l.jsx(pa, { label: s.text("memberLocale"), value: i.locale ?? s.text("notAssigned") }),
      /* @__PURE__ */ l.jsx(pa, { label: s.text("created"), value: s.date(i.createdAtMillis) }),
      /* @__PURE__ */ l.jsx(pa, { label: s.text("updated"), value: s.date(i.updatedAtMillis) })
    ] }),
    o || d ? /* @__PURE__ */ l.jsxs("div", { className: "pi-drawer-actions", children: [
      o ? /* @__PURE__ */ l.jsxs(G, { onClick: () => h(i), children: [
        /* @__PURE__ */ l.jsx(lm, { "aria-hidden": "true", size: 16 }),
        s.text("resendInvitation")
      ] }) : null,
      d ? /* @__PURE__ */ l.jsx(G, { variant: i.status === "active" ? "danger" : "primary", disabled: f, onClick: () => y(i), children: i.status === "active" ? s.text("disableMember") : s.text("enableMember") }) : null
    ] }) : null
  ] }) : null });
}
function Y2({ value: i, i18n: a, onClose: s, onConfirm: o }) {
  const d = (i == null ? void 0 : i.next) === "disabled";
  return /* @__PURE__ */ l.jsx(Un, { open: !!i, onOpenChange: (f) => {
    f || s();
  }, children: i ? /* @__PURE__ */ l.jsxs(Ln, { title: a.text(d ? "disableMemberTitle" : "enableMemberTitle"), description: a.text(d ? "disableMemberDescription" : "enableMemberDescription"), children: [
    /* @__PURE__ */ l.jsxs("div", { className: "pi-impact-key", children: [
      /* @__PURE__ */ l.jsx(Qc, { "aria-hidden": "true", size: 17 }),
      /* @__PURE__ */ l.jsx("strong", { children: i.member.name }),
      /* @__PURE__ */ l.jsx("code", { children: i.member.email }),
      i.impact ? /* @__PURE__ */ l.jsx("small", { children: a.text("disableMemberImpact", { sessions: i.impact.sessionsWillBeRevoked ? 1 : 0, roles: i.impact.activeRoleCount, profiles: i.impact.profileBindingCount }) }) : null
    ] }),
    /* @__PURE__ */ l.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ l.jsx(In, { asChild: !0, children: /* @__PURE__ */ l.jsx(G, { children: a.text("cancel") }) }),
      /* @__PURE__ */ l.jsx(Ra, { asChild: !0, children: /* @__PURE__ */ l.jsx(G, { variant: d ? "danger" : "primary", onClick: o, children: a.text(d ? "disableMember" : "enableMember") }) })
    ] })
  ] }) : null });
}
function X2({ member: i, i18n: a, onClose: s, onConfirm: o }) {
  return /* @__PURE__ */ l.jsx(Un, { open: !!i, onOpenChange: (d) => {
    d || s();
  }, children: i ? /* @__PURE__ */ l.jsxs(Ln, { title: a.text("resendInvitationTitle"), description: a.text("resendInvitationDescription"), children: [
    /* @__PURE__ */ l.jsxs("div", { className: "pi-impact-key", children: [
      /* @__PURE__ */ l.jsx(lm, { "aria-hidden": "true", size: 17 }),
      /* @__PURE__ */ l.jsx("strong", { children: i.name }),
      /* @__PURE__ */ l.jsx("code", { children: i.email }),
      /* @__PURE__ */ l.jsx("small", { children: a.text("resendInvitationImpact") })
    ] }),
    /* @__PURE__ */ l.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ l.jsx(In, { asChild: !0, children: /* @__PURE__ */ l.jsx(G, { children: a.text("cancel") }) }),
      /* @__PURE__ */ l.jsx(Ra, { asChild: !0, children: /* @__PURE__ */ l.jsx(G, { variant: "primary", onClick: o, children: a.text("resendInvitation") }) })
    ] })
  ] }) : null });
}
function Z2({ value: i, i18n: a, onClose: s }) {
  const [o, d] = g.useState(!1);
  g.useEffect(() => d(!1), [i]);
  const f = async () => {
    if (i)
      try {
        await navigator.clipboard.writeText(i.password), d(!0);
      } catch {
        d(!1);
      }
  };
  return /* @__PURE__ */ l.jsx(ot, { open: !!i, onOpenChange: (m) => {
    m || s();
  }, children: i ? /* @__PURE__ */ l.jsxs(ft, { title: a.text("initialPasswordTitle"), description: a.text("initialPasswordDescription"), closeLabel: a.text("close"), children: [
    /* @__PURE__ */ l.jsxs("div", { className: "pi-secret-once", children: [
      /* @__PURE__ */ l.jsxs("span", { children: [
        /* @__PURE__ */ l.jsx(Ss, { "aria-hidden": "true", size: 18 }),
        a.text("shownOnce")
      ] }),
      /* @__PURE__ */ l.jsx("code", { children: i.password }),
      /* @__PURE__ */ l.jsxs(G, { type: "button", onClick: () => void f(), children: [
        /* @__PURE__ */ l.jsx(_b, { "aria-hidden": "true", size: 16 }),
        a.text(o ? "copied" : "copyPassword")
      ] }),
      /* @__PURE__ */ l.jsx("small", { children: a.text("initialPasswordMember", { name: i.member.name, email: i.member.email }) })
    ] }),
    /* @__PURE__ */ l.jsx("div", { className: "pi-dialog-actions", children: /* @__PURE__ */ l.jsx(G, { variant: "primary", onClick: s, children: a.text("passwordSavedClose") }) })
  ] }) : null });
}
function pa({ label: i, value: a, code: s = !1 }) {
  return /* @__PURE__ */ l.jsxs("div", { className: "pi-definition", children: [
    /* @__PURE__ */ l.jsx("span", { className: "pi-definition-label", children: i }),
    s ? /* @__PURE__ */ l.jsx("code", { className: "pi-code", children: a }) : /* @__PURE__ */ l.jsx("span", { children: a })
  ] });
}
function Fp({ status: i, i18n: a }) {
  return /* @__PURE__ */ l.jsx(It, { tone: i === "active" ? "success" : "neutral", children: a.text(i === "active" ? "active" : "memberDisabledStatus") });
}
function zc({ kind: i, title: a, body: s, action: o }) {
  return /* @__PURE__ */ l.jsxs("div", { className: `pi-state pi-state--${i}`, role: i === "error" ? "alert" : "status", children: [
    i === "loading" ? /* @__PURE__ */ l.jsx("span", { className: "pi-spinner" }) : i === "error" ? /* @__PURE__ */ l.jsx(st, { "aria-hidden": "true", size: 24 }) : /* @__PURE__ */ l.jsx(Qc, { "aria-hidden": "true", size: 26 }),
    /* @__PURE__ */ l.jsx("strong", { children: a }),
    s ? /* @__PURE__ */ l.jsx("p", { children: s }) : null,
    o
  ] });
}
function qx(i) {
  return { name: "", email: "", organizationId: "", workerType: "employee", locale: i.locale };
}
function Q2(i, a) {
  const s = {};
  return Gx(i.name, 1, 256) || (s.name = a.text("invalidMemberName")), (!/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(i.email.trim()) || i.email.length > 320) && (s.email = a.text("invalidMemberEmail")), i.organizationId || (s.organizationId = a.text("memberOrganizationRequired")), i.workerNumber && !Gx(i.workerNumber, 1, 128) && (s.workerNumber = a.text("invalidWorkerNumber")), s;
}
function Gx(i, a, s) {
  const o = i.trim();
  return o.length >= a && o.length <= s && !/[\u0000\r\n<>]/.test(o);
}
function Am(i) {
  switch (i) {
    case "employee":
      return "workerEmployee";
    case "contractor":
      return "workerContractor";
    case "partner_staff":
      return "workerPartner";
    case "temporary":
      return "workerTemporary";
    default:
      return "notAssigned";
  }
}
function qp(i, a) {
  return i ? i.status === 401 ? a.text("memberSessionExpired") : i.status === 403 ? a.text("membersForbidden") : i.status === 404 ? a.text("memberNotFound") : i.status === 409 || i.status === 412 ? a.text("memberConflict") : a.text("genericMemberError") : a.text("genericMemberError");
}
function $c(i) {
  return i instanceof ye ? i : new ye(0, "network_error");
}
function J2({ host: i }) {
  const a = g.useMemo(() => dr(i.locale), [i.locale]), s = g.useMemo(() => new Rm(i), [i]), o = i.hasCapability(ps.read), d = i.hasCapability(ps.create), f = i.hasCapability(ps.get) && i.hasCapability(ps.update), [m, h] = g.useState("loading"), [y, b] = g.useState(), [_, x] = g.useState([]), [C, R] = g.useState(""), [z, w] = g.useState("all"), [H, A] = g.useState(), [I, O] = g.useState(), [X, T] = g.useState(), [q, P] = g.useState(), F = g.useRef(0), ne = g.useRef(null), de = g.useCallback(async () => {
    const D = ++F.current;
    if (h("loading"), b(void 0), !o) {
      x([]), h("denied");
      return;
    }
    try {
      const Y = await s.list();
      if (F.current !== D) return;
      const le = Y.sort(P0);
      return x(le), h("ready"), le;
    } catch (Y) {
      if (F.current !== D) return;
      const le = Y instanceof ye ? Y : new ye(0, "network_error");
      b(le), h(le.status === 403 ? "denied" : "error");
      return;
    }
  }, [s, o]);
  g.useEffect(() => (de(), () => {
    F.current += 1;
  }), [de]);
  const ve = g.useMemo(() => {
    const D = C.trim().toLocaleLowerCase(a.locale);
    return _.filter((Y) => z !== "all" && Y.status !== z ? !1 : D ? [Y.name, Y.code, Y.nodeType, Y.path].some((le) => le.toLocaleLowerCase(a.locale).includes(D)) : !0);
  }, [a.locale, _, C, z]), oe = g.useCallback((D) => A(D), []), Se = g.useMemo(() => [
    {
      accessorKey: "name",
      header: a.text("organization"),
      cell: ({ row: D }) => /* @__PURE__ */ l.jsxs("span", { className: "pi-organization-name", style: { paddingInlineStart: `${Math.min(D.original.depth, 8) * 14}px` }, children: [
        /* @__PURE__ */ l.jsx("i", { "aria-hidden": "true" }),
        /* @__PURE__ */ l.jsxs("span", { children: [
          /* @__PURE__ */ l.jsx("strong", { children: D.original.name }),
          /* @__PURE__ */ l.jsx("small", { children: D.original.organizationUnitId })
        ] })
      ] })
    },
    { accessorKey: "code", header: a.text("organizationCode"), cell: ({ getValue: D }) => /* @__PURE__ */ l.jsx("code", { className: "pi-code", children: String(D()) }) },
    { accessorKey: "nodeType", header: a.text("organizationType") },
    { accessorKey: "path", header: a.text("organizationPath"), cell: ({ getValue: D }) => /* @__PURE__ */ l.jsx("code", { className: "pi-code pi-org-path", children: String(D()) }) },
    { id: "status", header: a.text("status"), cell: ({ row: D }) => /* @__PURE__ */ l.jsx(Gp, { status: D.original.status, i18n: a }) },
    {
      id: "actions",
      header: () => /* @__PURE__ */ l.jsx("span", { className: "pi-sr-only", children: a.text("actions") }),
      cell: ({ row: D }) => /* @__PURE__ */ l.jsx(G, { variant: "ghost", className: "pi-row-action", "aria-label": `${a.text("organizationDetails")}: ${D.original.name}`, onClick: (Y) => {
        Y.stopPropagation(), oe(D.original);
      }, children: /* @__PURE__ */ l.jsx(bs, { "aria-hidden": "true", size: 18 }) })
    }
  ], [a, oe]), Ee = or({ data: ve, columns: Se, getCoreRowModel: lr() }), we = async (D) => {
    const Y = I ? await s.update(I, D) : await s.create(D);
    O(void 0), P(a.text("organizationSaved"));
    const le = await de();
    A(le == null ? void 0 : le.find((pe) => pe.organizationUnitId === Y));
  }, J = async () => {
    if (!X) return;
    const D = X.status === "active" ? "disabled" : "active";
    try {
      await s.update(X, L0(X, D)), T(void 0), A(void 0), P(a.text("organizationStatusUpdated")), await de();
    } catch (Y) {
      b(Y instanceof ye ? Y : new ye(0, "network_error")), T(void 0);
    }
  };
  return /* @__PURE__ */ l.jsxs("main", { className: "pi-page", lang: a.locale, children: [
    /* @__PURE__ */ l.jsxs("header", { className: "pi-page-header", children: [
      /* @__PURE__ */ l.jsxs("div", { children: [
        /* @__PURE__ */ l.jsx("p", { className: "pi-eyebrow", children: "Praxis Identity" }),
        /* @__PURE__ */ l.jsx("h1", { children: a.text("organizationsTitle") }),
        /* @__PURE__ */ l.jsx("p", { className: "pi-page-description", children: a.text("organizationsDescription") })
      ] }),
      /* @__PURE__ */ l.jsxs(G, { ref: ne, variant: "primary", disabled: !d, onClick: () => O(null), title: d ? void 0 : a.text("permissionDeniedAction"), children: [
        /* @__PURE__ */ l.jsx(Bi, { "aria-hidden": "true", size: 17 }),
        a.text("createOrganization")
      ] })
    ] }),
    /* @__PURE__ */ l.jsxs("section", { className: "pi-authority", "aria-labelledby": "pi-organization-authority-title", children: [
      /* @__PURE__ */ l.jsx($t, { "aria-hidden": "true", size: 19 }),
      /* @__PURE__ */ l.jsxs("div", { children: [
        /* @__PURE__ */ l.jsx("h2", { id: "pi-organization-authority-title", children: a.text("organizationAuthorityTitle") }),
        /* @__PURE__ */ l.jsx("p", { children: a.text("organizationAuthorityBody") })
      ] }),
      /* @__PURE__ */ l.jsxs("span", { className: "pi-read-only", children: [
        /* @__PURE__ */ l.jsx(aj, { "aria-hidden": "true", size: 14 }),
        a.text("tenantScoped")
      ] })
    ] }),
    q ? /* @__PURE__ */ l.jsxs("div", { className: "pi-notice pi-notice--success", role: "status", children: [
      /* @__PURE__ */ l.jsx(cr, { "aria-hidden": "true", size: 18 }),
      /* @__PURE__ */ l.jsx("span", { children: q }),
      /* @__PURE__ */ l.jsx("button", { onClick: () => P(void 0), "aria-label": a.text("close"), children: "×" })
    ] }) : null,
    y && m === "ready" ? /* @__PURE__ */ l.jsxs("div", { className: "pi-inline-error", role: "alert", children: [
      /* @__PURE__ */ l.jsx(st, { "aria-hidden": "true", size: 17 }),
      Kp(y, a)
    ] }) : null,
    /* @__PURE__ */ l.jsxs("section", { className: "pi-workspace", "aria-label": a.text("organizationsTitle"), children: [
      /* @__PURE__ */ l.jsxs("div", { className: "pi-toolbar", children: [
        /* @__PURE__ */ l.jsxs("label", { className: "pi-search", children: [
          /* @__PURE__ */ l.jsx("span", { className: "pi-sr-only", children: a.text("organizationSearchLabel") }),
          /* @__PURE__ */ l.jsx(_s, { "aria-hidden": "true", size: 16 }),
          /* @__PURE__ */ l.jsx("input", { value: C, onChange: (D) => R(D.target.value), placeholder: a.text("organizationSearchPlaceholder") })
        ] }),
        /* @__PURE__ */ l.jsxs("label", { className: "pi-filter", children: [
          /* @__PURE__ */ l.jsx("span", { children: a.text("organizationStatusFilter") }),
          /* @__PURE__ */ l.jsxs(dt, { value: z, onChange: (D) => w(D.target.value), children: [
            /* @__PURE__ */ l.jsx("option", { value: "all", children: a.text("allOrganizationStatuses") }),
            /* @__PURE__ */ l.jsx("option", { value: "active", children: a.text("active") }),
            /* @__PURE__ */ l.jsx("option", { value: "disabled", children: a.text("organizationDisabled") })
          ] })
        ] }),
        /* @__PURE__ */ l.jsxs("span", { className: "pi-current-page", children: [
          ve.length,
          " / ",
          _.length
        ] }),
        /* @__PURE__ */ l.jsxs(G, { variant: "ghost", onClick: () => void de(), disabled: m === "loading", children: [
          /* @__PURE__ */ l.jsx(ur, { "aria-hidden": "true", size: 16 }),
          a.text("refresh")
        ] })
      ] }),
      /* @__PURE__ */ l.jsxs("div", { className: "pi-table-region", "aria-live": "polite", "aria-busy": m === "loading", children: [
        m === "loading" ? /* @__PURE__ */ l.jsx(Al, { kind: "loading", title: a.text("organizationLoading") }) : null,
        m === "denied" ? /* @__PURE__ */ l.jsx(Al, { kind: "error", title: a.text("organizationForbidden") }) : null,
        m === "error" ? /* @__PURE__ */ l.jsx(Al, { kind: "error", title: Kp(y, a), action: /* @__PURE__ */ l.jsx(G, { onClick: () => void de(), children: a.text("retry") }) }) : null,
        m === "ready" && _.length === 0 ? /* @__PURE__ */ l.jsx(Al, { kind: "empty", title: a.text("organizationEmptyTitle"), body: a.text("organizationEmptyBody"), action: d ? /* @__PURE__ */ l.jsx(G, { variant: "primary", onClick: () => O(null), children: a.text("createOrganization") }) : void 0 }) : null,
        m === "ready" && _.length > 0 && ve.length === 0 ? /* @__PURE__ */ l.jsx(Al, { kind: "empty", title: a.text("organizationNoMatchesTitle"), body: a.text("organizationNoMatchesBody") }) : null,
        m === "ready" && ve.length > 0 ? /* @__PURE__ */ l.jsxs(l.Fragment, { children: [
          /* @__PURE__ */ l.jsxs("table", { className: "pi-table", children: [
            /* @__PURE__ */ l.jsx("thead", { children: Ee.getHeaderGroups().map((D) => /* @__PURE__ */ l.jsx("tr", { children: D.headers.map((Y) => /* @__PURE__ */ l.jsx("th", { children: Y.isPlaceholder ? null : ii(Y.column.columnDef.header, Y.getContext()) }, Y.id)) }, D.id)) }),
            /* @__PURE__ */ l.jsx("tbody", { children: Ee.getRowModel().rows.map((D) => /* @__PURE__ */ l.jsx("tr", { tabIndex: 0, onClick: () => oe(D.original), onKeyDown: (Y) => {
              Y.key === "Enter" && oe(D.original);
            }, children: D.getVisibleCells().map((Y) => /* @__PURE__ */ l.jsx("td", { children: ii(Y.column.columnDef.cell, Y.getContext()) }, Y.id)) }, D.original.organizationUnitId)) })
          ] }),
          /* @__PURE__ */ l.jsx("div", { className: "pi-mobile-list", children: ve.map((D) => /* @__PURE__ */ l.jsxs("button", { className: "pi-mobile-card", onClick: () => oe(D), children: [
            /* @__PURE__ */ l.jsxs("span", { children: [
              /* @__PURE__ */ l.jsx("strong", { children: D.name }),
              /* @__PURE__ */ l.jsx(Gp, { status: D.status, i18n: a })
            ] }),
            /* @__PURE__ */ l.jsxs("small", { children: [
              D.code,
              " · ",
              D.nodeType
            ] }),
            /* @__PURE__ */ l.jsx("small", { className: "pi-code", children: D.path })
          ] }, D.organizationUnitId)) })
        ] }) : null
      ] })
    ] }),
    /* @__PURE__ */ l.jsx(
      eR,
      {
        item: H,
        i18n: a,
        mayUpdate: f,
        onClose: () => A(void 0),
        onEdit: (D) => {
          A(void 0), O(D);
        },
        onChangeStatus: (D) => T(D)
      }
    ),
    /* @__PURE__ */ l.jsx(W2, { open: I !== void 0, record: I ?? null, organizations: _, i18n: a, onOpenChange: (D) => {
      D || O(void 0);
    }, onSave: we }),
    /* @__PURE__ */ l.jsx(tR, { target: X, i18n: a, onClose: () => T(void 0), onConfirm: () => void J() })
  ] });
}
function W2({ open: i, record: a, organizations: s, i18n: o, onOpenChange: d, onSave: f }) {
  const [m, h] = g.useState(Kx()), [y, b] = g.useState({}), [_, x] = g.useState(), [C, R] = g.useState(!1);
  g.useEffect(() => {
    i && (h(a ? L0(a) : Kx()), b({}), x(void 0), R(!1));
  }, [i, a]);
  const z = s.filter((A) => A.status === "active" && A.organizationUnitId !== (a == null ? void 0 : a.organizationUnitId) && !A.ancestorIds.includes((a == null ? void 0 : a.organizationUnitId) ?? "")), w = (A, I) => h((O) => ({ ...O, [A]: I })), H = async (A) => {
    A.preventDefault();
    const I = iR(m, o);
    if (b(I), !(Object.keys(I).length > 0)) {
      R(!0), x(void 0);
      try {
        await f({ ...m, name: m.name.trim(), code: m.code.trim(), parentId: m.parentId || void 0 });
      } catch (O) {
        x(O instanceof ye ? O : new ye(0, "network_error")), R(!1);
      }
    }
  };
  return /* @__PURE__ */ l.jsx(ot, { open: i, onOpenChange: (A) => {
    C || d(A);
  }, children: /* @__PURE__ */ l.jsx(ft, { title: a ? o.text("editOrganizationTitle") : o.text("createOrganizationTitle"), description: o.text("organizationEditorDescription"), closeLabel: o.text("close"), children: /* @__PURE__ */ l.jsxs("form", { className: "pi-form", onSubmit: H, children: [
    /* @__PURE__ */ l.jsxs("div", { className: "pi-form-grid", children: [
      /* @__PURE__ */ l.jsx(me, { label: o.text("organization"), help: o.text("organizationNameHelp"), error: y.name, htmlFor: "pi-org-name", children: /* @__PURE__ */ l.jsx(De, { id: "pi-org-name", autoFocus: !0, value: m.name, maxLength: 256, "aria-invalid": !!y.name, onChange: (A) => w("name", A.target.value) }) }),
      /* @__PURE__ */ l.jsx(me, { label: o.text("organizationCode"), help: o.text("organizationCodeHelp"), error: y.code, htmlFor: "pi-org-code", children: /* @__PURE__ */ l.jsx(De, { id: "pi-org-code", className: "pi-code-input", value: m.code, maxLength: 128, "aria-invalid": !!y.code, onChange: (A) => w("code", A.target.value) }) }),
      /* @__PURE__ */ l.jsx(me, { label: o.text("organizationType"), help: o.text("organizationTypeHelp"), htmlFor: "pi-org-type", children: /* @__PURE__ */ l.jsx(dt, { id: "pi-org-type", value: m.nodeType, onChange: (A) => w("nodeType", A.target.value), children: H0.map((A) => /* @__PURE__ */ l.jsx("option", { value: A, children: A }, A)) }) }),
      /* @__PURE__ */ l.jsx(me, { label: o.text("organizationParent"), help: o.text("organizationParentHelp"), htmlFor: "pi-org-parent", children: /* @__PURE__ */ l.jsxs(dt, { id: "pi-org-parent", value: m.parentId ?? "", onChange: (A) => w("parentId", A.target.value || void 0), children: [
        /* @__PURE__ */ l.jsx("option", { value: "", children: o.text("organizationRoot") }),
        z.sort(P0).map((A) => /* @__PURE__ */ l.jsxs("option", { value: A.organizationUnitId, children: [
          "—".repeat(Math.min(A.depth, 6)),
          " ",
          A.name,
          " · ",
          A.code
        ] }, A.organizationUnitId))
      ] }) }),
      /* @__PURE__ */ l.jsx(me, { label: o.text("organizationSortOrder"), help: o.text("organizationSortOrderHelp"), error: y.sortOrder, htmlFor: "pi-org-sort", children: /* @__PURE__ */ l.jsx(De, { id: "pi-org-sort", type: "number", min: -1e6, max: 1e6, step: 1, value: m.sortOrder, "aria-invalid": !!y.sortOrder, onChange: (A) => w("sortOrder", Number(A.target.value)) }) })
    ] }),
    _ ? /* @__PURE__ */ l.jsxs("div", { className: "pi-inline-error", role: "alert", children: [
      /* @__PURE__ */ l.jsx(st, { "aria-hidden": "true", size: 17 }),
      Kp(_, o)
    ] }) : null,
    /* @__PURE__ */ l.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ l.jsx(G, { type: "button", onClick: () => d(!1), disabled: C, children: o.text("cancel") }),
      /* @__PURE__ */ l.jsx(G, { type: "submit", variant: "primary", disabled: C, children: C ? o.text("savingOrganization") : o.text("saveOrganization") })
    ] })
  ] }) }) });
}
function eR({ item: i, i18n: a, mayUpdate: s, onClose: o, onEdit: d, onChangeStatus: f }) {
  return /* @__PURE__ */ l.jsx(ot, { open: !!i, onOpenChange: (m) => {
    m || o();
  }, children: i ? /* @__PURE__ */ l.jsxs(ft, { kind: "drawer", title: i.name, description: i.code, closeLabel: a.text("close"), children: [
    /* @__PURE__ */ l.jsxs("div", { className: "pi-drawer-body", children: [
      /* @__PURE__ */ l.jsx(Gp, { status: i.status, i18n: a }),
      /* @__PURE__ */ l.jsx(cs, { label: a.text("organizationIdentifier"), value: i.organizationUnitId, code: !0 }),
      /* @__PURE__ */ l.jsx(cs, { label: a.text("organizationType"), value: i.nodeType }),
      /* @__PURE__ */ l.jsx(cs, { label: a.text("organizationPath"), value: i.path, code: !0 }),
      /* @__PURE__ */ l.jsx(cs, { label: a.text("organizationParent"), value: i.parentId ?? a.text("organizationRoot"), code: !!i.parentId }),
      /* @__PURE__ */ l.jsx(cs, { label: a.text("organizationDepth"), value: String(i.depth) }),
      /* @__PURE__ */ l.jsx(cs, { label: a.text("organizationSortOrder"), value: String(i.sortOrder) })
    ] }),
    s ? /* @__PURE__ */ l.jsxs("div", { className: "pi-drawer-actions", children: [
      /* @__PURE__ */ l.jsx(G, { onClick: () => f(i), children: i.status === "active" ? a.text("disableOrganization") : a.text("enableOrganization") }),
      /* @__PURE__ */ l.jsxs(G, { variant: "primary", onClick: () => d(i), children: [
        /* @__PURE__ */ l.jsx(om, { "aria-hidden": "true", size: 16 }),
        a.text("editOrganization")
      ] })
    ] }) : null
  ] }) : null });
}
function tR({ target: i, i18n: a, onClose: s, onConfirm: o }) {
  const d = (i == null ? void 0 : i.status) === "disabled";
  return /* @__PURE__ */ l.jsx(Un, { open: !!i, onOpenChange: (f) => {
    f || s();
  }, children: i ? /* @__PURE__ */ l.jsxs(Ln, { title: a.text(d ? "enableOrganizationTitle" : "disableOrganizationTitle"), description: a.text(d ? "enableOrganizationDescription" : "disableOrganizationDescription"), children: [
    /* @__PURE__ */ l.jsxs("div", { className: "pi-impact-key", children: [
      /* @__PURE__ */ l.jsx(Sb, { "aria-hidden": "true", size: 17 }),
      /* @__PURE__ */ l.jsx("strong", { children: i.name }),
      /* @__PURE__ */ l.jsx("code", { children: i.code }),
      /* @__PURE__ */ l.jsx("small", { children: i.path })
    ] }),
    /* @__PURE__ */ l.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ l.jsx(In, { asChild: !0, children: /* @__PURE__ */ l.jsx(G, { children: a.text("cancel") }) }),
      /* @__PURE__ */ l.jsx(Ra, { asChild: !0, children: /* @__PURE__ */ l.jsx(G, { variant: d ? "primary" : "danger", onClick: o, children: a.text(d ? "enableOrganization" : "disableOrganization") }) })
    ] })
  ] }) : null });
}
function cs({ label: i, value: a, code: s = !1 }) {
  return /* @__PURE__ */ l.jsxs("div", { className: "pi-definition", children: [
    /* @__PURE__ */ l.jsx("span", { className: "pi-definition-label", children: i }),
    s ? /* @__PURE__ */ l.jsx("code", { className: "pi-code", children: a }) : /* @__PURE__ */ l.jsx("span", { children: a })
  ] });
}
function Gp({ status: i, i18n: a }) {
  return /* @__PURE__ */ l.jsx(It, { tone: i === "active" ? "success" : "neutral", children: i === "active" ? a.text("active") : a.text("organizationDisabled") });
}
function Al({ kind: i, title: a, body: s, action: o }) {
  return /* @__PURE__ */ l.jsxs("div", { className: `pi-state pi-state--${i}`, role: i === "error" ? "alert" : "status", children: [
    i === "loading" ? /* @__PURE__ */ l.jsx("span", { className: "pi-spinner" }) : i === "error" ? /* @__PURE__ */ l.jsx(st, { "aria-hidden": "true", size: 24 }) : /* @__PURE__ */ l.jsx(Sb, { "aria-hidden": "true", size: 26 }),
    /* @__PURE__ */ l.jsx("strong", { children: a }),
    s ? /* @__PURE__ */ l.jsx("p", { children: s }) : null,
    o
  ] });
}
function Kx() {
  return { name: "", code: "", nodeType: "department", sortOrder: 100 };
}
function L0(i, a) {
  return { name: i.name, code: i.code, nodeType: i.nodeType, parentId: i.parentId, sortOrder: i.sortOrder, ...a ? { status: a } : {} };
}
function iR(i, a) {
  const s = {}, o = i.name.trim(), d = i.code.trim();
  return (o.length < 1 || o.length > 256 || /[\u0000\r\n<>]/.test(o)) && (s.name = a.text("invalidOrganizationName")), (d.length < 1 || d.length > 128 || /[\u0000\r\n<>]/.test(d)) && (s.code = a.text("invalidOrganizationCode")), (!Number.isSafeInteger(i.sortOrder) || i.sortOrder < -1e6 || i.sortOrder > 1e6) && (s.sortOrder = a.text("invalidSortOrder")), s;
}
function P0(i, a) {
  return i.path.localeCompare(a.path) || i.sortOrder - a.sortOrder || i.name.localeCompare(a.name);
}
function Kp(i, a) {
  return i ? i.status === 401 ? a.text("organizationSessionExpired") : i.status === 403 ? a.text("organizationForbidden") : i.status === 404 ? a.text("organizationNotFound") : i.status === 409 || i.status === 412 ? a.text("organizationConflict") : a.text("genericOrganizationError") : a.text("genericOrganizationError");
}
const Ei = {
  search: "identity.roles.search",
  detail: "identity.roles.governance_detail",
  create: "identity.roles.create",
  update: "identity.roles.update",
  remove: "identity.roles.delete",
  catalog: "identity.permissions.list",
  listPermissions: "identity.role_permissions.list",
  publishPermissions: "identity.role_permissions.publish",
  listFields: "identity.role_field_permissions.list",
  publishFields: "identity.role_field_permissions.publish",
  impact: "identity.roles.impact_preview"
}, B0 = ["user", "service", "business_profile", "any"], V0 = ["manual", "request_only", "system_managed"], F0 = ["normal", "elevated", "privileged"], q0 = ["all", "owner", "org", "org_child", "target_org"], Yc = "/praxis/management/roles", nR = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/, ds = /^[a-f0-9]{64}$/, aR = /* @__PURE__ */ new Set([
  "key",
  "name",
  "description",
  "i18n",
  "permissions",
  "field_permissions",
  "reference_permissions",
  "export_rules",
  "audience",
  "required_binding_key",
  "assignment_mode",
  "risk_level",
  "conflict_role_keys",
  "grantable_role_keys",
  "permission_set_keys",
  "permission_set_group_keys",
  "guardrail_keys",
  "guardrails",
  "project_field_permission_override",
  "project_permission_override"
]);
class G0 {
  constructor(a) {
    this.host = a;
  }
  async list(a = {}, s) {
    var f;
    const o = new URLSearchParams({ limit: "50" });
    a.after && o.set("after", a.after), (f = a.search) != null && f.trim() && o.set("search", a.search.trim());
    const d = await this.host.request({ audience: Je, path: `${Yc}?${o}`, init: { method: "GET", headers: { Accept: "application/json" }, signal: s } });
    return rR(await Ae(d, 512 * 1024));
  }
  async detail(a, s) {
    var f;
    const o = await this.host.request({ audience: Je, path: ma(a), init: { method: "GET", headers: { Accept: "application/json" }, signal: s } }), d = (f = o.headers.get("X-Resource-Hash")) == null ? void 0 : f.trim();
    return (!d || !ds.test(d)) && Ge(), sR(await Ae(o, 512 * 1024), d);
  }
  async catalog(a, s) {
    const o = await this.host.request({ audience: Je, path: `${Yc}/permission-catalog?locale=${encodeURIComponent(a)}`, init: { method: "GET", headers: { Accept: "application/json" }, signal: s } }), d = await Ae(o, 2 * 1024 * 1024);
    return (!Array.isArray(d) || d.length > 5e3) && Ge(), d.map(cR);
  }
  async create(a) {
    const s = await this.host.request({
      audience: Je,
      path: Yc,
      init: { method: "POST", headers: El(), body: JSON.stringify({ role: $x({ ...a, permissions: [], fieldPermissions: [] }), business_reason: a.businessReason.trim() }) }
    });
    Yx(await Ae(s, 128 * 1024), a.key);
  }
  async update(a, s, o) {
    const d = await this.host.request({
      audience: Je,
      path: ma(a),
      init: { method: "PATCH", headers: El(o), body: JSON.stringify({ name: s.name.trim(), description: s.description.trim(), business_reason: s.businessReason.trim() }) }
    });
    Yx(await Ae(d, 128 * 1024));
  }
  async remove(a, s, o) {
    const d = await this.host.request({
      audience: Je,
      path: ma(a),
      init: { method: "DELETE", headers: El(o), body: JSON.stringify({ business_reason: s.trim() }) }
    });
    await Ml(d);
  }
  async grants(a, s) {
    var m;
    const o = await this.host.request({ audience: Je, path: `${ma(a)}/permissions`, init: { method: "GET", headers: { Accept: "application/json" }, signal: s } }), d = (m = o.headers.get("X-Resource-Hash")) == null ? void 0 : m.trim();
    (!d || !ds.test(d)) && Ge();
    const f = await Ae(o, 512 * 1024);
    return (!Array.isArray(f) || f.length > 2e3) && Ge(), { items: f.map(tu), schemaHash: d };
  }
  async fields(a, s) {
    var m;
    const o = await this.host.request({ audience: Je, path: `${ma(a)}/field-permissions`, init: { method: "GET", headers: { Accept: "application/json" }, signal: s } }), d = (m = o.headers.get("X-Resource-Hash")) == null ? void 0 : m.trim();
    (!d || !ds.test(d)) && Ge();
    const f = await Ae(o, 512 * 1024);
    return (!Array.isArray(f) || f.length > 2e3) && Ge(), { items: f.map($p), schemaHash: d };
  }
  async impact(a, s) {
    const o = await this.host.request({ audience: Je, path: `${ma(a)}/impact-preview`, init: { method: "POST", headers: pR(), body: JSON.stringify({ role: $x(s) }) } });
    return uR(await Ae(o, 256 * 1024), s.key);
  }
  async publishGrants(a, s, o, d) {
    var y;
    const f = await this.host.request({
      audience: Je,
      path: `${ma(a)}/permissions`,
      init: { method: "PUT", headers: El(d), body: JSON.stringify({ permissions: s.map($0), business_reason: o.trim() }) }
    }), m = (y = f.headers.get("X-Resource-Hash")) == null ? void 0 : y.trim();
    (!m || !ds.test(m)) && Ge();
    const h = await Ae(f, 512 * 1024);
    return (!Array.isArray(h) || h.length > 2e3) && Ge(), h.map(tu), m;
  }
  async publishFields(a, s, o, d) {
    var y;
    const f = await this.host.request({
      audience: Je,
      path: `${ma(a)}/field-permissions`,
      init: { method: "PUT", headers: El(d), body: JSON.stringify({ field_permissions: s.map(fR), business_reason: o.trim() }) }
    }), m = (y = f.headers.get("X-Resource-Hash")) == null ? void 0 : y.trim();
    (!m || !ds.test(m)) && Ge();
    const h = await Ae(f, 512 * 1024);
    return (!Array.isArray(h) || h.length > 2e3) && Ge(), h.map($p), m;
  }
}
function rR(i) {
  return (!ni(i) || !(ar(i, ["items", "page_size", "total", "has_next"]) || ar(i, ["items", "page_size", "total", "has_next", "next_id"])) || !Array.isArray(i.items) || i.items.length > 100 || !yR(i.page_size, 1, 100) || !Y0(i.total) || i.total < i.items.length || typeof i.has_next != "boolean") && Ge(), (i.has_next && !Tt(i.next_id) || !i.has_next && i.next_id !== void 0) && Ge(), { items: i.items.map(K0), total: i.total, hasNext: i.has_next, ...typeof i.next_id == "string" ? { nextCursor: i.next_id } : {} };
}
function K0(i) {
  (!ni(i) || !ar(i, ["id", "role_id", "scope_type", "source_owner", "key", "label", "description", "definition", "status"]) || !hR(i.id) || !Tt(i.role_id) || i.scope_type !== "global" && i.scope_type !== "tenant" || !Tt(i.source_owner) || !Tt(i.key) || !Ti(i.label, 1, 256) || !Ti(i.description, 0, 2048) || i.status !== "active" && i.status !== "disabled") && Ge();
  const a = Em(i.definition);
  return a.key !== i.key && Ge(), {
    databaseId: i.id,
    roleId: i.role_id,
    scopeType: i.scope_type,
    sourceOwner: i.source_owner,
    key: i.key,
    label: i.label,
    description: i.description,
    audience: a.audience,
    assignmentMode: a.assignmentMode,
    riskLevel: a.riskLevel,
    status: i.status
  };
}
function sR(i, a) {
  (!ni(i) || !ar(i, ["role", "definition", "permission_sets", "permission_set_groups", "guardrails", "permissions", "field_permissions", "export_rules", "menus", "members"]) || !Tl(i.permission_sets, 1e3) || !Tl(i.permission_set_groups, 1e3) || !Tl(i.guardrails, 1e3) || !Array.isArray(i.permissions) || i.permissions.length > 2e3 || !Array.isArray(i.field_permissions) || i.field_permissions.length > 2e3 || !Tl(i.export_rules, 2e3) || !Tl(i.menus, 2e3) || !Array.isArray(i.members) || i.members.length > 1e4) && Ge();
  const s = K0(i.role), o = Em(i.definition), d = i.permissions.map(tu), f = i.field_permissions.map($p);
  (o.key !== s.key || !mR(o.permissions, d) || !gR(o.fieldPermissions, f)) && Ge();
  const m = i.members.map(dR);
  return {
    role: s,
    definition: o,
    schemaHash: a,
    permissionSetCount: i.permission_sets.length,
    permissionSetGroupCount: i.permission_set_groups.length,
    guardrailCount: i.guardrails.length,
    menuCount: i.menus.length,
    memberCount: m.length,
    memberUserIds: m.slice(0, 20)
  };
}
function Em(i) {
  (!ni(i) || !Object.keys(i).every((a) => aR.has(a)) || !Tt(i.key) || !Ti(i.name, 1, 256) || i.description !== void 0 && !Ti(i.description, 0, 2048) || !Array.isArray(i.permissions) || i.permissions.length > 2e3 || i.field_permissions !== void 0 && (!Array.isArray(i.field_permissions) || i.field_permissions.length > 2e3) || !B0.includes(i.audience) || !V0.includes(i.assignment_mode) || !F0.includes(i.risk_level)) && Ge();
  for (const a of ["reference_permissions", "export_rules", "conflict_role_keys", "grantable_role_keys", "permission_set_keys", "permission_set_group_keys", "guardrail_keys", "guardrails"])
    i[a] !== void 0 && (!Array.isArray(i[a]) || i[a].length > 2e3) && Ge();
  return i.i18n !== void 0 && !ni(i.i18n) && Ge(), i.required_binding_key !== void 0 && !Tt(i.required_binding_key) && Ge(), i.project_field_permission_override !== void 0 && typeof i.project_field_permission_override != "boolean" && Ge(), i.project_permission_override !== void 0 && typeof i.project_permission_override != "boolean" && Ge(), {
    key: i.key,
    name: i.name,
    description: typeof i.description == "string" ? i.description : "",
    permissions: i.permissions.map(lR),
    fieldPermissions: Array.isArray(i.field_permissions) ? i.field_permissions.map(oR) : [],
    audience: i.audience,
    assignmentMode: i.assignment_mode,
    riskLevel: i.risk_level
  };
}
function lR(i) {
  return (!ni(i) || !(ar(i, ["permission_key", "data_scope"]) || ar(i, ["permission_key", "data_scope", "audit_denial"])) || i.audit_denial !== void 0 && typeof i.audit_denial != "boolean") && Ge(), tu({ role_id: "role_projection", ...i });
}
function oR(i) {
  return (!ni(i) || !Object.keys(i).every((a) => ["object_key", "field_key", "read", "write", "export", "masked", "reason", "audit_denial", "policies"].includes(a)) || !Tt(i.object_key) || !Tt(i.field_key) || typeof i.read != "boolean" || typeof i.write != "boolean" || typeof i.export != "boolean" || i.masked !== void 0 && typeof i.masked != "boolean" || i.write && !i.read) && Ge(), { resource: i.object_key, field: i.field_key, visible: i.read, editable: i.write, masked: i.masked === !0 };
}
function tu(i) {
  return (!ni(i) || !Object.keys(i).every((a) => ["role_id", "permission_key", "data_scope", "audit_denial"].includes(a)) || !Tt(i.role_id) || !Tt(i.permission_key) || !q0.includes(i.data_scope) || i.audit_denial !== void 0 && typeof i.audit_denial != "boolean") && Ge(), { permissionKey: i.permission_key, dataScope: i.data_scope };
}
function $p(i) {
  return (!ni(i) || !Object.keys(i).every((a) => ["resource", "field", "visible", "editable", "masked", "policies"].includes(a)) || !Tt(i.resource) || !Tt(i.field) || typeof i.visible != "boolean" || typeof i.editable != "boolean" || i.editable && !i.visible || i.masked !== void 0 && typeof i.masked != "boolean" || i.policies !== void 0 && (!Array.isArray(i.policies) || i.policies.length > 100)) && Ge(), { resource: i.resource, field: i.field, visible: i.visible, editable: i.editable, masked: i.masked === !0 };
}
function cR(i) {
  const a = ["key", "module_key", "group_key", "label", "system", "resource", "resource_label", "action", "category", "description", "source_type", "source_action_key", "object_key", "scope_kind", "default_locale", "i18n", "action_label", "risk_level", "approval_required", "assurance_required", "lifecycle_status", "definition_status", "enabled", "source_kind", "source_owner", "definition_hash", "source_snapshot_hash", "action_usage_status", "grant_mode", "action_usages"];
  return (!ni(i) || !Object.keys(i).every((s) => a.includes(s)) || !Tt(i.key) || !Tt(i.module_key) || !Tt(i.group_key) || !Ti(i.label, 1, 256) || !Ti(i.resource_label, 1, 256) || !Ti(i.action, 1, 128) || typeof i.enabled != "boolean" || i.enabled !== !0 || !Ti(i.scope_kind, 1, 128) || !Ti(i.grant_mode, 1, 128) || i.description !== void 0 && !Ti(i.description, 0, 2048) || i.action_label !== void 0 && !Ti(i.action_label, 0, 256) || i.action_usages !== void 0 && (!Array.isArray(i.action_usages) || i.action_usages.length > 100) || i.i18n !== void 0 && !ni(i.i18n)) && Ge(), { key: i.key, moduleKey: i.module_key, groupKey: i.group_key, label: i.label, resourceLabel: i.resource_label, actionLabel: typeof i.action_label == "string" ? i.action_label : i.action, description: typeof i.description == "string" ? i.description : "", riskLevel: String(i.risk_level ?? "normal"), scopeKind: i.scope_kind };
}
function uR(i, a) {
  (!ni(i) || !ar(i, ["role_key", "affected_user_count", "profile_types", "added_permissions", "removed_permissions", "affected_objects", "affected_actions", "sensitive_fields", "high_risk_capabilities"]) || i.role_key !== a || !Y0(i.affected_user_count)) && Ge();
  const s = ["profile_types", "added_permissions", "removed_permissions", "affected_objects", "affected_actions", "sensitive_fields", "high_risk_capabilities"];
  for (const o of s) vR(i[o], 2e3) || Ge();
  return { roleKey: a, affectedUserCount: i.affected_user_count, profileTypes: i.profile_types, addedPermissions: i.added_permissions, removedPermissions: i.removed_permissions, affectedObjects: i.affected_objects, affectedActions: i.affected_actions, sensitiveFields: i.sensitive_fields, highRiskCapabilities: i.high_risk_capabilities };
}
function dR(i) {
  return (!ni(i) || !Object.keys(i).every((a) => ["user_id", "role_id", "binding_key", "profile_id", "source", "status", "valid_from", "valid_until", "grant_reason", "expires_at"].includes(a)) || !Tt(i.user_id) || !Tt(i.role_id)) && Ge(), i.user_id;
}
function $x(i) {
  return { key: i.key.trim(), name: i.name.trim(), ...i.description.trim() ? { description: i.description.trim() } : {}, permissions: i.permissions.map($0), ...i.fieldPermissions.length ? { field_permissions: i.fieldPermissions.map((a) => ({ object_key: a.resource, field_key: a.field, read: a.visible, write: a.editable, export: a.visible, ...a.masked ? { masked: !0 } : {} })) } : {}, audience: i.audience, assignment_mode: i.assignmentMode, risk_level: i.riskLevel };
}
function $0(i) {
  return { permission_key: i.permissionKey, data_scope: i.dataScope };
}
function fR(i) {
  return { resource: i.resource, field: i.field, visible: i.visible, editable: i.editable, ...i.masked ? { masked: !0 } : {} };
}
function Yx(i, a) {
  const s = Em(i);
  a && s.key !== a && Ge();
}
function ma(i) {
  if (!Tt(i)) throw new ye(400, "invalid_request");
  return `${Yc}/${encodeURIComponent(i)}`;
}
function El(i) {
  if (i !== void 0 && !ds.test(i)) throw new ye(400, "invalid_request");
  return new Headers({ Accept: "application/json", "Content-Type": "application/json", "Idempotency-Key": `praxis-identity_role_${crypto.randomUUID()}`, ...i ? { "Expected-Schema-Hash": i } : {} });
}
function pR() {
  return new Headers({ Accept: "application/json", "Content-Type": "application/json" });
}
function mR(i, a) {
  return JSON.stringify([...i].sort(Xx)) === JSON.stringify([...a].sort(Xx));
}
function gR(i, a) {
  return JSON.stringify([...i].sort(Zx)) === JSON.stringify([...a].sort(Zx));
}
function Xx(i, a) {
  return i.permissionKey.localeCompare(a.permissionKey);
}
function Zx(i, a) {
  return `${i.resource}.${i.field}`.localeCompare(`${a.resource}.${a.field}`);
}
function Tt(i) {
  return typeof i == "string" && nR.test(i);
}
function Ti(i, a, s) {
  return typeof i == "string" && i.length >= a && i.length <= s && !/[\u0000\r\n<>]/.test(i);
}
function hR(i) {
  return typeof i == "number" && Number.isSafeInteger(i) && i > 0;
}
function Y0(i) {
  return typeof i == "number" && Number.isSafeInteger(i) && i >= 0;
}
function yR(i, a, s) {
  return typeof i == "number" && Number.isSafeInteger(i) && i >= a && i <= s;
}
function Tl(i, a) {
  return Array.isArray(i) && i.length <= a && i.every(ni);
}
function vR(i, a) {
  return Array.isArray(i) && i.length <= a && i.every((s) => Ti(s, 1, 512));
}
function ni(i) {
  return typeof i == "object" && i !== null && !Array.isArray(i);
}
function ar(i, a) {
  return Object.keys(i).length === a.length && a.every((o) => Object.prototype.hasOwnProperty.call(i, o));
}
function Ge() {
  throw new ye(502, "invalid_response");
}
function xR({ host: i }) {
  const a = g.useMemo(() => dr(i.locale), [i.locale]), s = g.useMemo(() => new G0(i), [i]), o = i.hasCapability(Ei.search), d = i.hasCapability(Ei.detail), f = i.hasCapability(Ei.create), m = i.hasCapability(Ei.update), h = i.hasCapability(Ei.remove), y = i.hasCapability(Ei.catalog) && i.hasCapability(Ei.listPermissions) && i.hasCapability(Ei.listFields), [b, _] = g.useState("loading"), [x, C] = g.useState(), [R, z] = g.useState(), [w, H] = g.useState({ items: [], total: 0, hasNext: !1 }), [A, I] = g.useState(""), [O, X] = g.useState(""), [T, q] = g.useState("all"), [P, F] = g.useState(), [ne, de] = g.useState([]), [ve, oe] = g.useState(0), [Se, Ee] = g.useState(), [we, J] = g.useState(!1), [D, Y] = g.useState(), [le, pe] = g.useState(), [Oe, He] = g.useState(), [et, S] = g.useState(), V = g.useRef(0);
  g.useEffect(() => {
    const W = ++V.current, xe = new AbortController();
    return o ? (_("loading"), C(void 0), s.list({ after: P, search: O }, xe.signal).then((te) => {
      !xe.signal.aborted && W === V.current && (H(te), _("ready"));
    }).catch((te) => {
      if (xe.signal.aborted || W !== V.current) return;
      const ae = Dn(te);
      C(ae), _(ae.status === 403 ? "denied" : "error");
    }), () => xe.abort()) : (_("denied"), H({ items: [], total: 0, hasNext: !1 }), () => xe.abort());
  }, [s, P, o, ve, O]);
  const Q = g.useMemo(() => T === "all" ? w.items : w.items.filter((W) => W.scopeType === T), [w.items, T]), re = async (W) => {
    if (d) {
      J(!0), z(void 0);
      try {
        Ee(await s.detail(W.roleId));
      } catch (xe) {
        z(Dn(xe));
      } finally {
        J(!1);
      }
    }
  }, ge = g.useMemo(() => [
    { id: "role", header: a.text("role"), cell: ({ row: W }) => /* @__PURE__ */ l.jsxs("span", { className: "pi-role-name", children: [
      /* @__PURE__ */ l.jsx("i", { "aria-hidden": "true", children: /* @__PURE__ */ l.jsx($t, { size: 15 }) }),
      /* @__PURE__ */ l.jsxs("span", { children: [
        /* @__PURE__ */ l.jsx("strong", { children: W.original.label }),
        /* @__PURE__ */ l.jsx("small", { children: W.original.description || W.original.key })
      ] })
    ] }) },
    { accessorKey: "key", header: a.text("roleKey"), cell: ({ getValue: W }) => /* @__PURE__ */ l.jsx("code", { children: String(W()) }) },
    { id: "scope", header: a.text("roleScope"), cell: ({ row: W }) => a.text(W.original.scopeType === "tenant" ? "roleScopeTenant" : "roleScopeGlobal") },
    { id: "audience", header: a.text("roleAudience"), cell: ({ row: W }) => a.text(Xp(W.original.audience)) },
    { id: "risk", header: a.text("roleRisk"), cell: ({ row: W }) => /* @__PURE__ */ l.jsx(It, { tone: W.original.riskLevel === "privileged" ? "danger" : W.original.riskLevel === "elevated" ? "warning" : "neutral", children: a.text(Zp(W.original.riskLevel)) }) },
    { id: "status", header: a.text("status"), cell: ({ row: W }) => /* @__PURE__ */ l.jsx(It, { tone: W.original.status === "active" ? "success" : "neutral", children: a.text(W.original.status === "active" ? "active" : "roleDisabled") }) },
    { id: "actions", header: () => /* @__PURE__ */ l.jsx("span", { className: "pi-sr-only", children: a.text("actions") }), cell: ({ row: W }) => /* @__PURE__ */ l.jsx(G, { variant: "ghost", className: "pi-row-action", disabled: !d, "aria-label": `${a.text("roleDetails")}: ${W.original.label}`, onClick: (xe) => {
      xe.stopPropagation(), re(W.original);
    }, children: /* @__PURE__ */ l.jsx(bs, { "aria-hidden": "true", size: 18 }) }) }
  ], [a, d]), _e = or({ data: Q, columns: ge, getCoreRowModel: lr() }), Te = () => {
    F(void 0), de([]), oe((W) => W + 1);
  }, ee = (W) => {
    W.preventDefault(), X(A.trim()), F(void 0), de([]);
  }, ce = async (W) => {
    try {
      D ? await s.update(D.role.roleId, W, D.schemaHash) : await s.create(W), Y(void 0), Ee(void 0), S(a.text("roleSaved")), Te();
    } catch (xe) {
      throw z(Dn(xe)), xe;
    }
  }, Ze = async (W) => {
    try {
      const xe = await s.impact(W.role.roleId, W.definition);
      He({ detail: W, impact: xe, reason: "" });
    } catch (xe) {
      z(Dn(xe));
    }
  }, Dt = async () => {
    if (!(!Oe || !tr(Oe.reason)))
      try {
        await s.remove(Oe.detail.role.roleId, Oe.reason, Oe.detail.schemaHash), He(void 0), Ee(void 0), S(a.text("roleDisabledNotice")), Te();
      } catch (W) {
        z(Dn(W)), He(void 0);
      }
  };
  return /* @__PURE__ */ l.jsxs("main", { className: "pi-page", lang: a.locale, children: [
    /* @__PURE__ */ l.jsxs("header", { className: "pi-page-header", children: [
      /* @__PURE__ */ l.jsxs("div", { children: [
        /* @__PURE__ */ l.jsx("p", { className: "pi-eyebrow", children: "Praxis Identity" }),
        /* @__PURE__ */ l.jsx("h1", { children: a.text("rolesTitle") }),
        /* @__PURE__ */ l.jsx("p", { className: "pi-page-description", children: a.text("rolesDescription") })
      ] }),
      /* @__PURE__ */ l.jsxs(G, { variant: "primary", disabled: !f, onClick: () => Y(null), title: f ? void 0 : a.text("permissionDeniedAction"), children: [
        /* @__PURE__ */ l.jsx(Bi, { size: 17 }),
        a.text("createRole")
      ] })
    ] }),
    /* @__PURE__ */ l.jsxs("section", { className: "pi-authority", children: [
      /* @__PURE__ */ l.jsx($t, { size: 19 }),
      /* @__PURE__ */ l.jsxs("div", { children: [
        /* @__PURE__ */ l.jsx("h2", { children: a.text("roleAuthorityTitle") }),
        /* @__PURE__ */ l.jsx("p", { children: a.text("roleAuthorityBody") })
      ] }),
      /* @__PURE__ */ l.jsx("span", { className: "pi-read-only", children: a.text("leastPrivilege") })
    ] }),
    et ? /* @__PURE__ */ l.jsxs("div", { className: "pi-notice pi-notice--success", role: "status", children: [
      /* @__PURE__ */ l.jsx($t, { size: 18 }),
      /* @__PURE__ */ l.jsx("span", { children: et }),
      /* @__PURE__ */ l.jsx("button", { onClick: () => S(void 0), "aria-label": a.text("close"), children: "×" })
    ] }) : null,
    R ? /* @__PURE__ */ l.jsxs("div", { className: "pi-inline-error pi-page-error", role: "alert", children: [
      /* @__PURE__ */ l.jsx(st, { size: 17 }),
      Yp(R, a)
    ] }) : null,
    /* @__PURE__ */ l.jsxs("section", { className: "pi-workspace", children: [
      /* @__PURE__ */ l.jsxs("div", { className: "pi-toolbar", children: [
        /* @__PURE__ */ l.jsxs("form", { className: "pi-search", onSubmit: ee, children: [
          /* @__PURE__ */ l.jsx(_s, { size: 16 }),
          /* @__PURE__ */ l.jsx("input", { value: A, maxLength: 256, onChange: (W) => I(W.target.value), placeholder: a.text("roleSearchPlaceholder"), "aria-label": a.text("roleSearchLabel") })
        ] }),
        /* @__PURE__ */ l.jsxs("label", { className: "pi-filter", children: [
          /* @__PURE__ */ l.jsx("span", { children: a.text("roleScope") }),
          /* @__PURE__ */ l.jsxs(dt, { value: T, onChange: (W) => q(W.target.value), children: [
            /* @__PURE__ */ l.jsx("option", { value: "all", children: a.text("allRoleScopes") }),
            /* @__PURE__ */ l.jsx("option", { value: "tenant", children: a.text("roleScopeTenant") }),
            /* @__PURE__ */ l.jsx("option", { value: "global", children: a.text("roleScopeGlobal") })
          ] })
        ] }),
        /* @__PURE__ */ l.jsx("span", { className: "pi-current-page", children: a.text("roleCount", { visible: Q.length, total: w.total }) }),
        /* @__PURE__ */ l.jsxs(G, { variant: "ghost", onClick: () => oe((W) => W + 1), disabled: b === "loading", children: [
          /* @__PURE__ */ l.jsx(ur, { size: 16 }),
          a.text("refresh")
        ] })
      ] }),
      /* @__PURE__ */ l.jsx("div", { className: "pi-table-region", "aria-busy": b === "loading", children: b === "loading" ? /* @__PURE__ */ l.jsx(Nl, { title: a.text("rolesLoading") }) : b === "denied" ? /* @__PURE__ */ l.jsx(Nl, { kind: "error", title: a.text("rolesForbidden") }) : b === "error" ? /* @__PURE__ */ l.jsx(Nl, { kind: "error", title: x ? Yp(x, a) : a.text("genericRoleError"), action: /* @__PURE__ */ l.jsx(G, { onClick: () => oe((W) => W + 1), children: a.text("retry") }) }) : Q.length === 0 ? /* @__PURE__ */ l.jsx(Nl, { title: O || T !== "all" ? a.text("roleNoMatchesTitle") : a.text("roleEmptyTitle"), body: O || T !== "all" ? a.text("roleNoMatchesBody") : a.text("roleEmptyBody") }) : /* @__PURE__ */ l.jsxs(l.Fragment, { children: [
        /* @__PURE__ */ l.jsxs("table", { className: "pi-table", children: [
          /* @__PURE__ */ l.jsx("thead", { children: _e.getHeaderGroups().map((W) => /* @__PURE__ */ l.jsx("tr", { children: W.headers.map((xe) => /* @__PURE__ */ l.jsx("th", { children: ii(xe.column.columnDef.header, xe.getContext()) }, xe.id)) }, W.id)) }),
          /* @__PURE__ */ l.jsx("tbody", { children: _e.getRowModel().rows.map((W) => /* @__PURE__ */ l.jsx("tr", { tabIndex: d ? 0 : -1, onClick: () => void re(W.original), onKeyDown: (xe) => {
            xe.key === "Enter" && re(W.original);
          }, children: W.getVisibleCells().map((xe) => /* @__PURE__ */ l.jsx("td", { children: ii(xe.column.columnDef.cell, xe.getContext()) }, xe.id)) }, W.id)) })
        ] }),
        /* @__PURE__ */ l.jsx("div", { className: "pi-mobile-list", children: Q.map((W) => /* @__PURE__ */ l.jsxs("button", { className: "pi-mobile-card", disabled: !d, onClick: () => void re(W), children: [
          /* @__PURE__ */ l.jsxs("span", { children: [
            /* @__PURE__ */ l.jsx("strong", { children: W.label }),
            /* @__PURE__ */ l.jsx(It, { tone: W.riskLevel === "privileged" ? "danger" : W.riskLevel === "elevated" ? "warning" : "neutral", children: a.text(Zp(W.riskLevel)) })
          ] }),
          /* @__PURE__ */ l.jsx("code", { children: W.key }),
          /* @__PURE__ */ l.jsxs("small", { children: [
            a.text(W.scopeType === "tenant" ? "roleScopeTenant" : "roleScopeGlobal"),
            " · ",
            a.text(Xp(W.audience))
          ] })
        ] }, W.roleId)) })
      ] }) }),
      /* @__PURE__ */ l.jsxs("footer", { className: "pi-pagination", children: [
        /* @__PURE__ */ l.jsxs(G, { variant: "ghost", disabled: b === "loading" || ne.length === 0, onClick: () => {
          const W = [...ne];
          F(W.pop()), de(W);
        }, children: [
          /* @__PURE__ */ l.jsx(nu, { size: 16 }),
          a.text("previousPage")
        ] }),
        /* @__PURE__ */ l.jsxs(G, { variant: "ghost", disabled: b === "loading" || !w.hasNext || !w.nextCursor, onClick: () => {
          de((W) => [...W, P]), F(w.nextCursor);
        }, children: [
          a.text("nextPage"),
          /* @__PURE__ */ l.jsx(au, { size: 16 })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ l.jsx(ot, { open: !!Se, onOpenChange: (W) => {
      W || Ee(void 0);
    }, children: Se ? /* @__PURE__ */ l.jsx(ft, { kind: "drawer", title: Se.role.label, description: Se.role.description || Se.role.key, closeLabel: a.text("close"), children: /* @__PURE__ */ l.jsx(bR, { detail: Se, i18n: a, mutable: Se.role.scopeType === "tenant", mayUpdate: m, mayRemove: h, mayPolicy: y, onEdit: () => Y(Se), onPolicy: () => pe(Se), onRemove: () => void Ze(Se) }) }) : null }),
    we ? /* @__PURE__ */ l.jsx("div", { className: "pi-busy-toast", role: "status", children: a.text("roleDetailsLoading") }) : null,
    /* @__PURE__ */ l.jsx(ot, { open: D !== void 0, onOpenChange: (W) => {
      W || Y(void 0);
    }, children: D !== void 0 ? /* @__PURE__ */ l.jsx(ft, { title: D ? a.text("editRole") : a.text("createRole"), description: a.text("roleEditorDescription"), closeLabel: a.text("close"), children: /* @__PURE__ */ l.jsx(SR, { detail: D, i18n: a, onCancel: () => Y(void 0), onSave: ce }) }) : null }),
    /* @__PURE__ */ l.jsx(ot, { open: !!le, onOpenChange: (W) => {
      W || pe(void 0);
    }, children: le ? /* @__PURE__ */ l.jsx(ft, { kind: "wide", title: `${le.role.label} · ${a.text("roleCapabilities")}`, description: a.text("rolePolicyDescription"), closeLabel: a.text("close"), children: /* @__PURE__ */ l.jsx(_R, { detail: le, client: s, host: i, i18n: a, mutable: le.role.scopeType === "tenant", onClose: () => pe(void 0), onPublished: () => {
      pe(void 0), Ee(void 0), S(a.text("rolePolicySaved")), Te();
    } }) }) : null }),
    /* @__PURE__ */ l.jsx(Un, { open: !!Oe, onOpenChange: (W) => {
      W || He(void 0);
    }, children: Oe ? /* @__PURE__ */ l.jsxs(Ln, { title: a.text("disableRoleTitle"), description: a.text("disableRoleDescription"), children: [
      /* @__PURE__ */ l.jsxs("div", { className: "pi-role-impact", children: [
        /* @__PURE__ */ l.jsx("strong", { children: Oe.detail.role.label }),
        /* @__PURE__ */ l.jsx("span", { children: a.text("roleImpactUsers", { count: Oe.impact.affectedUserCount }) }),
        /* @__PURE__ */ l.jsx("span", { children: a.text("roleImpactRisk", { count: Oe.impact.highRiskCapabilities.length }) })
      ] }),
      /* @__PURE__ */ l.jsx(me, { label: a.text("businessReason"), htmlFor: "role-disable-reason", children: /* @__PURE__ */ l.jsx(De, { id: "role-disable-reason", maxLength: 512, value: Oe.reason, onChange: (W) => He({ ...Oe, reason: W.target.value }) }) }),
      /* @__PURE__ */ l.jsxs("div", { className: "pi-dialog-actions", children: [
        /* @__PURE__ */ l.jsx(In, { asChild: !0, children: /* @__PURE__ */ l.jsx(G, { children: a.text("cancel") }) }),
        /* @__PURE__ */ l.jsx(Ra, { asChild: !0, children: /* @__PURE__ */ l.jsxs(G, { variant: "danger", disabled: !tr(Oe.reason), onClick: () => void Dt(), children: [
          /* @__PURE__ */ l.jsx(ru, { size: 16 }),
          a.text("disableRole")
        ] }) })
      ] })
    ] }) : null })
  ] });
}
function bR({ detail: i, i18n: a, mutable: s, mayUpdate: o, mayRemove: d, mayPolicy: f, onEdit: m, onPolicy: h, onRemove: y }) {
  return /* @__PURE__ */ l.jsxs(l.Fragment, { children: [
    /* @__PURE__ */ l.jsxs("div", { className: "pi-role-facts", children: [
      /* @__PURE__ */ l.jsx(rn, { label: a.text("roleKey"), value: i.role.key, code: !0 }),
      /* @__PURE__ */ l.jsx(rn, { label: a.text("roleSource"), value: i.role.sourceOwner, code: !0 }),
      /* @__PURE__ */ l.jsx(rn, { label: a.text("roleScope"), value: a.text(i.role.scopeType === "tenant" ? "roleScopeTenant" : "roleScopeGlobal") }),
      /* @__PURE__ */ l.jsx(rn, { label: a.text("roleAssignmentMode"), value: a.text(X0(i.role.assignmentMode)) }),
      /* @__PURE__ */ l.jsx(rn, { label: a.text("roleMembers"), value: String(i.memberCount) }),
      /* @__PURE__ */ l.jsx(rn, { label: a.text("roleCapabilities"), value: String(i.definition.permissions.length) })
    ] }),
    /* @__PURE__ */ l.jsxs("div", { className: "pi-role-policy-summary", children: [
      /* @__PURE__ */ l.jsx("span", { children: a.text("roleFieldRules", { count: i.definition.fieldPermissions.length }) }),
      /* @__PURE__ */ l.jsx("span", { children: a.text("roleGovernanceLinks", { sets: i.permissionSetCount + i.permissionSetGroupCount, guardrails: i.guardrailCount, menus: i.menuCount }) }),
      s ? null : /* @__PURE__ */ l.jsx("p", { children: a.text("globalRoleReadOnly") })
    ] }),
    /* @__PURE__ */ l.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ l.jsxs(G, { disabled: !f, onClick: h, children: [
        /* @__PURE__ */ l.jsx(nj, { size: 16 }),
        a.text("manageRolePolicy")
      ] }),
      /* @__PURE__ */ l.jsxs(G, { disabled: !s || !o, onClick: m, children: [
        /* @__PURE__ */ l.jsx(om, { size: 16 }),
        a.text("editRole")
      ] }),
      /* @__PURE__ */ l.jsxs(G, { variant: "danger", disabled: !s || !d || i.role.status !== "active", onClick: y, children: [
        /* @__PURE__ */ l.jsx(ru, { size: 16 }),
        a.text("disableRole")
      ] })
    ] })
  ] });
}
function SR({ detail: i, i18n: a, onCancel: s, onSave: o }) {
  const [d, f] = g.useState({ key: (i == null ? void 0 : i.definition.key) ?? "", name: (i == null ? void 0 : i.definition.name) ?? "", description: (i == null ? void 0 : i.definition.description) ?? "", audience: (i == null ? void 0 : i.definition.audience) ?? "user", assignmentMode: (i == null ? void 0 : i.definition.assignmentMode) ?? "manual", riskLevel: (i == null ? void 0 : i.definition.riskLevel) ?? "normal", businessReason: "" }), [m, h] = g.useState(!1), [y, b] = g.useState(), _ = async (x) => {
    if (x.preventDefault(), !/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(d.key) || !d.name.trim() || !tr(d.businessReason)) {
      b(a.text("invalidRoleForm"));
      return;
    }
    h(!0), b(void 0);
    try {
      await o(d);
    } catch {
      b(a.text("genericRoleError"));
    } finally {
      h(!1);
    }
  };
  return /* @__PURE__ */ l.jsxs("form", { className: "pi-form", onSubmit: _, children: [
    /* @__PURE__ */ l.jsxs("div", { className: "pi-role-editor-grid", children: [
      /* @__PURE__ */ l.jsx(me, { label: a.text("roleKey"), help: a.text("roleKeyHelp"), htmlFor: "role-key", children: /* @__PURE__ */ l.jsx(De, { id: "role-key", className: "pi-code-input", disabled: !!i, maxLength: 128, value: d.key, onChange: (x) => f({ ...d, key: x.target.value }) }) }),
      /* @__PURE__ */ l.jsx(me, { label: a.text("roleName"), htmlFor: "role-name", children: /* @__PURE__ */ l.jsx(De, { id: "role-name", maxLength: 256, value: d.name, onChange: (x) => f({ ...d, name: x.target.value }) }) }),
      /* @__PURE__ */ l.jsx(me, { label: a.text("roleDescription"), htmlFor: "role-description", children: /* @__PURE__ */ l.jsx(xs, { id: "role-description", maxLength: 2048, value: d.description, onChange: (x) => f({ ...d, description: x.target.value }) }) }),
      i ? null : /* @__PURE__ */ l.jsxs(l.Fragment, { children: [
        /* @__PURE__ */ l.jsx(me, { label: a.text("roleAudience"), htmlFor: "role-audience", children: /* @__PURE__ */ l.jsx(dt, { id: "role-audience", value: d.audience, onChange: (x) => f({ ...d, audience: x.target.value }), children: B0.map((x) => /* @__PURE__ */ l.jsx("option", { value: x, children: a.text(Xp(x)) }, x)) }) }),
        /* @__PURE__ */ l.jsx(me, { label: a.text("roleAssignmentMode"), htmlFor: "role-assignment", children: /* @__PURE__ */ l.jsx(dt, { id: "role-assignment", value: d.assignmentMode, onChange: (x) => f({ ...d, assignmentMode: x.target.value }), children: V0.map((x) => /* @__PURE__ */ l.jsx("option", { value: x, children: a.text(X0(x)) }, x)) }) }),
        /* @__PURE__ */ l.jsx(me, { label: a.text("roleRisk"), htmlFor: "role-risk", children: /* @__PURE__ */ l.jsx(dt, { id: "role-risk", value: d.riskLevel, onChange: (x) => f({ ...d, riskLevel: x.target.value }), children: F0.map((x) => /* @__PURE__ */ l.jsx("option", { value: x, children: a.text(Zp(x)) }, x)) }) })
      ] }),
      /* @__PURE__ */ l.jsx(me, { label: a.text("businessReason"), htmlFor: "role-reason", children: /* @__PURE__ */ l.jsx(De, { id: "role-reason", maxLength: 512, value: d.businessReason, onChange: (x) => f({ ...d, businessReason: x.target.value }) }) })
    ] }),
    y ? /* @__PURE__ */ l.jsxs("div", { className: "pi-inline-error", role: "alert", children: [
      /* @__PURE__ */ l.jsx(st, { size: 16 }),
      y
    ] }) : null,
    /* @__PURE__ */ l.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ l.jsx(G, { type: "button", onClick: s, children: a.text("cancel") }),
      /* @__PURE__ */ l.jsx(G, { type: "submit", variant: "primary", disabled: m, children: m ? a.text("savingRole") : a.text("saveRole") })
    ] })
  ] });
}
function _R({ detail: i, client: a, host: s, i18n: o, mutable: d, onClose: f, onPublished: m }) {
  const [h, y] = g.useState([]), [b, _] = g.useState([]), [x, C] = g.useState([]), [R, z] = g.useState(i.schemaHash), [w, H] = g.useState(!0), [A, I] = g.useState(""), [O, X] = g.useState(""), [T, q] = g.useState(), [P, F] = g.useState(), [ne, de] = g.useState(!1), [ve, oe] = g.useState(), Se = d && s.hasCapability(Ei.publishPermissions), Ee = d && s.hasCapability(Ei.publishFields), we = s.hasCapability(Ei.impact);
  g.useEffect(() => {
    const S = new AbortController();
    return Promise.all([a.catalog(o.locale, S.signal), a.grants(i.role.roleId, S.signal), a.fields(i.role.roleId, S.signal)]).then(([V, Q, re]) => {
      y(V), _(Q.items), C(re.items), z(Q.schemaHash);
    }).catch((V) => {
      S.signal.aborted || oe(Dn(V));
    }).finally(() => {
      S.signal.aborted || H(!1);
    }), () => S.abort();
  }, [a, i.role.roleId, o.locale]);
  const J = g.useMemo(() => new Map(b.map((S) => [S.permissionKey, S.dataScope])), [b]), D = g.useMemo(() => {
    const S = A.trim().toLocaleLowerCase();
    return h.filter((V) => !S || `${V.label} ${V.description} ${V.key} ${V.moduleKey}`.toLocaleLowerCase().includes(S));
  }, [h, A]), Y = () => ({ ...i.definition, permissions: b, fieldPermissions: x }), le = async () => {
    de(!0), oe(void 0);
    try {
      q(await a.impact(i.role.roleId, Y()));
    } catch (S) {
      oe(Dn(S));
    } finally {
      de(!1);
    }
  }, pe = async () => {
    if (tr(O)) {
      de(!0), oe(void 0);
      try {
        z(await a.publishGrants(i.role.roleId, b, O, R)), m();
      } catch (S) {
        oe(Dn(S));
      } finally {
        de(!1);
      }
    }
  }, Oe = async () => {
    if (tr(O)) {
      de(!0), oe(void 0);
      try {
        z(await a.publishFields(i.role.roleId, x, O, R)), m();
      } catch (S) {
        oe(Dn(S));
      } finally {
        de(!1);
      }
    }
  }, He = (S, V, Q = "all") => {
    q(void 0), _((re) => V ? [...re.filter((ge) => ge.permissionKey !== S), { permissionKey: S, dataScope: Q }].sort((ge, _e) => ge.permissionKey.localeCompare(_e.permissionKey)) : re.filter((ge) => ge.permissionKey !== S));
  }, et = (S) => {
    C((V) => {
      const Q = [...V];
      return (P == null ? void 0 : P.index) === void 0 ? Q.push(S) : Q[P.index] = S, Q.sort((re, ge) => `${re.resource}.${re.field}`.localeCompare(`${ge.resource}.${ge.field}`));
    }), F(void 0), q(void 0);
  };
  return /* @__PURE__ */ l.jsxs("div", { className: "pi-role-policy", children: [
    d ? null : /* @__PURE__ */ l.jsxs("div", { className: "pi-role-readonly", children: [
      /* @__PURE__ */ l.jsx($t, { size: 16 }),
      o.text("globalRoleReadOnly")
    ] }),
    /* @__PURE__ */ l.jsxs("div", { className: "pi-role-policy-meta", children: [
      /* @__PURE__ */ l.jsx("span", { children: "Schema Hash" }),
      /* @__PURE__ */ l.jsxs("code", { title: R, children: [
        R.slice(0, 16),
        "…"
      ] })
    ] }),
    w ? /* @__PURE__ */ l.jsx(Nl, { title: o.text("rolePolicyLoading") }) : /* @__PURE__ */ l.jsxs(l.Fragment, { children: [
      /* @__PURE__ */ l.jsxs("form", { className: "pi-search pi-role-search", onSubmit: (S) => S.preventDefault(), children: [
        /* @__PURE__ */ l.jsx(_s, { size: 16 }),
        /* @__PURE__ */ l.jsx("input", { value: A, onChange: (S) => I(S.target.value), placeholder: o.text("capabilitySearchPlaceholder") })
      ] }),
      /* @__PURE__ */ l.jsxs("section", { className: "pi-policy-section", children: [
        /* @__PURE__ */ l.jsxs("header", { children: [
          /* @__PURE__ */ l.jsxs("div", { children: [
            /* @__PURE__ */ l.jsx("h3", { children: o.text("functionalPermissions") }),
            /* @__PURE__ */ l.jsx("p", { children: o.text("functionalPermissionsHelp") })
          ] }),
          /* @__PURE__ */ l.jsx("span", { children: o.text("selectedCapabilities", { count: b.length }) })
        ] }),
        /* @__PURE__ */ l.jsx("div", { className: "pi-permission-list", children: D.map((S) => {
          const V = J.get(S.key);
          return /* @__PURE__ */ l.jsxs("div", { className: V ? "pi-permission-row is-selected" : "pi-permission-row", children: [
            /* @__PURE__ */ l.jsxs("label", { children: [
              /* @__PURE__ */ l.jsx("input", { type: "checkbox", disabled: !Se, checked: !!V, onChange: (Q) => He(S.key, Q.target.checked) }),
              /* @__PURE__ */ l.jsxs("span", { children: [
                /* @__PURE__ */ l.jsx("strong", { children: S.label }),
                /* @__PURE__ */ l.jsx("small", { children: S.description || `${S.resourceLabel} · ${S.actionLabel}` }),
                /* @__PURE__ */ l.jsx("code", { children: S.key })
              ] })
            ] }),
            /* @__PURE__ */ l.jsx(dt, { "aria-label": `${S.key} Data Scope`, disabled: !V || !Se, value: V ?? "all", onChange: (Q) => He(S.key, !0, Q.target.value), children: q0.map((Q) => /* @__PURE__ */ l.jsx("option", { value: Q, children: o.text(jR(Q)) }, Q)) })
          ] }, S.key);
        }) })
      ] }),
      /* @__PURE__ */ l.jsxs("section", { className: "pi-policy-section", children: [
        /* @__PURE__ */ l.jsxs("header", { children: [
          /* @__PURE__ */ l.jsxs("div", { children: [
            /* @__PURE__ */ l.jsx("h3", { children: o.text("fieldPermissions") }),
            /* @__PURE__ */ l.jsx("p", { children: o.text("fieldPermissionsHelp") })
          ] }),
          /* @__PURE__ */ l.jsxs(G, { disabled: !Ee, onClick: () => F({ value: { resource: "", field: "", visible: !0, editable: !1, masked: !1 } }), children: [
            /* @__PURE__ */ l.jsx(Bi, { size: 15 }),
            o.text("addFieldRule")
          ] })
        ] }),
        /* @__PURE__ */ l.jsx("div", { className: "pi-field-rule-list", children: x.length ? x.map((S, V) => /* @__PURE__ */ l.jsxs("div", { children: [
          /* @__PURE__ */ l.jsxs("code", { children: [
            S.resource,
            ".",
            S.field
          ] }),
          /* @__PURE__ */ l.jsxs("span", { children: [
            S.visible ? o.text("fieldVisible") : o.text("fieldHidden"),
            " · ",
            S.editable ? o.text("fieldEditable") : o.text("fieldReadOnly"),
            S.masked ? ` · ${o.text("fieldMasked")}` : ""
          ] }),
          /* @__PURE__ */ l.jsx(G, { variant: "ghost", disabled: !Ee, onClick: () => F({ index: V, value: S }), children: /* @__PURE__ */ l.jsx(om, { size: 14 }) }),
          /* @__PURE__ */ l.jsx(G, { variant: "ghost", disabled: !Ee, onClick: () => {
            C((Q) => Q.filter((re, ge) => ge !== V)), q(void 0);
          }, children: /* @__PURE__ */ l.jsx(ru, { size: 14 }) })
        ] }, `${S.resource}.${S.field}`)) : /* @__PURE__ */ l.jsx("p", { children: o.text("noFieldRules") }) })
      ] })
    ] }),
    we ? /* @__PURE__ */ l.jsxs("section", { className: "pi-role-impact-preview", children: [
      /* @__PURE__ */ l.jsxs("header", { children: [
        /* @__PURE__ */ l.jsxs("div", { children: [
          /* @__PURE__ */ l.jsx("strong", { children: o.text("changeImpact") }),
          /* @__PURE__ */ l.jsx("span", { children: o.text("changeImpactHelp") })
        ] }),
        /* @__PURE__ */ l.jsxs(G, { disabled: w || ne, onClick: () => void le(), children: [
          /* @__PURE__ */ l.jsx($t, { size: 16 }),
          o.text(T ? "refreshImpact" : "previewImpact")
        ] })
      ] }),
      T ? /* @__PURE__ */ l.jsxs("div", { className: "pi-impact-grid", children: [
        /* @__PURE__ */ l.jsx(rn, { label: o.text("affectedUsers"), value: String(T.affectedUserCount) }),
        /* @__PURE__ */ l.jsx(rn, { label: o.text("addedPermissions"), value: String(T.addedPermissions.length) }),
        /* @__PURE__ */ l.jsx(rn, { label: o.text("removedPermissions"), value: String(T.removedPermissions.length) }),
        /* @__PURE__ */ l.jsx(rn, { label: o.text("highRiskCapabilities"), value: String(T.highRiskCapabilities.length) })
      ] }) : null
    ] }) : null,
    /* @__PURE__ */ l.jsx(me, { label: o.text("businessReason"), htmlFor: "policy-reason", children: /* @__PURE__ */ l.jsx(De, { id: "policy-reason", maxLength: 512, value: O, onChange: (S) => X(S.target.value) }) }),
    ve ? /* @__PURE__ */ l.jsxs("div", { className: "pi-inline-error", role: "alert", children: [
      /* @__PURE__ */ l.jsx(st, { size: 16 }),
      Yp(ve, o)
    ] }) : null,
    /* @__PURE__ */ l.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ l.jsx(G, { onClick: f, children: o.text("close") }),
      /* @__PURE__ */ l.jsx(G, { disabled: !Ee || !tr(O) || ne, onClick: () => void Oe(), children: o.text("publishFieldPermissions") }),
      /* @__PURE__ */ l.jsx(G, { variant: "primary", disabled: !Se || !tr(O) || ne, onClick: () => void pe(), children: o.text("publishCapabilities") })
    ] }),
    /* @__PURE__ */ l.jsx(ot, { open: !!P, onOpenChange: (S) => {
      S || F(void 0);
    }, children: P ? /* @__PURE__ */ l.jsx(ft, { title: P.index === void 0 ? o.text("addFieldRule") : o.text("editFieldRule"), closeLabel: o.text("close"), children: /* @__PURE__ */ l.jsx(CR, { initial: P.value, existing: x.filter((S, V) => V !== P.index), i18n: o, onCancel: () => F(void 0), onSave: et }) }) : null })
  ] });
}
function CR({ initial: i, existing: a, i18n: s, onCancel: o, onSave: d }) {
  const [f, m] = g.useState(i), h = a.some((b) => b.resource === f.resource.trim() && b.field === f.field.trim()), y = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(f.resource.trim()) && /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(f.field.trim()) && !h;
  return /* @__PURE__ */ l.jsxs("div", { className: "pi-form", children: [
    /* @__PURE__ */ l.jsx(me, { label: s.text("fieldResource"), htmlFor: "field-resource", children: /* @__PURE__ */ l.jsx(De, { id: "field-resource", className: "pi-code-input", maxLength: 128, value: f.resource, onChange: (b) => m({ ...f, resource: b.target.value }) }) }),
    /* @__PURE__ */ l.jsx(me, { label: s.text("fieldName"), htmlFor: "field-name", error: h ? s.text("duplicateFieldRule") : void 0, children: /* @__PURE__ */ l.jsx(De, { id: "field-name", className: "pi-code-input", maxLength: 128, value: f.field, onChange: (b) => m({ ...f, field: b.target.value }) }) }),
    /* @__PURE__ */ l.jsxs("div", { className: "pi-field-toggles", children: [
      /* @__PURE__ */ l.jsxs("label", { children: [
        /* @__PURE__ */ l.jsx("input", { type: "checkbox", checked: f.visible, onChange: (b) => m({ ...f, visible: b.target.checked, editable: b.target.checked ? f.editable : !1 }) }),
        s.text("fieldVisible")
      ] }),
      /* @__PURE__ */ l.jsxs("label", { children: [
        /* @__PURE__ */ l.jsx("input", { type: "checkbox", checked: f.editable, onChange: (b) => m({ ...f, editable: b.target.checked, visible: b.target.checked ? !0 : f.visible }) }),
        s.text("fieldEditable")
      ] }),
      /* @__PURE__ */ l.jsxs("label", { children: [
        /* @__PURE__ */ l.jsx("input", { type: "checkbox", checked: f.masked, onChange: (b) => m({ ...f, masked: b.target.checked }) }),
        s.text("fieldMasked")
      ] })
    ] }),
    /* @__PURE__ */ l.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ l.jsx(G, { onClick: o, children: s.text("cancel") }),
      /* @__PURE__ */ l.jsx(G, { variant: "primary", disabled: !y, onClick: () => d({ ...f, resource: f.resource.trim(), field: f.field.trim() }), children: s.text("saveFieldRule") })
    ] })
  ] });
}
function rn({ label: i, value: a, code: s = !1 }) {
  return /* @__PURE__ */ l.jsxs("div", { children: [
    /* @__PURE__ */ l.jsx("span", { children: i }),
    s ? /* @__PURE__ */ l.jsx("code", { children: a }) : /* @__PURE__ */ l.jsx("strong", { children: a })
  ] });
}
function Nl({ kind: i = "empty", title: a, body: s, action: o }) {
  return /* @__PURE__ */ l.jsxs("div", { className: `pi-state pi-state--${i}`, role: i === "error" ? "alert" : "status", children: [
    i === "error" ? /* @__PURE__ */ l.jsx(st, { size: 24 }) : /* @__PURE__ */ l.jsx($t, { size: 26 }),
    /* @__PURE__ */ l.jsx("strong", { children: a }),
    s ? /* @__PURE__ */ l.jsx("p", { children: s }) : null,
    o
  ] });
}
function Dn(i) {
  return i instanceof ye ? i : new ye(0, "network_error");
}
function tr(i) {
  const a = i.trim();
  return a.length >= 3 && a.length <= 512 && !/[<>\r\n]/.test(a);
}
function Yp(i, a) {
  return i.status === 401 ? a.text("roleSessionExpired") : i.status === 403 ? a.text("rolesForbidden") : i.status === 404 ? a.text("roleNotFound") : i.status === 409 || i.status === 412 ? a.text("roleConflict") : a.text("genericRoleError");
}
function Xp(i) {
  return { user: "audienceUser", service: "audienceService", business_profile: "audienceBusiness", any: "audienceAny" }[i];
}
function X0(i) {
  return { manual: "assignmentManual", request_only: "assignmentRequest", system_managed: "assignmentSystem" }[i];
}
function Zp(i) {
  return { normal: "riskNormal", elevated: "riskElevated", privileged: "riskPrivileged" }[i];
}
function jR(i) {
  return { all: "scopeAll", owner: "scopeOwner", org: "scopeOrg", org_child: "scopeOrgChild", target_org: "scopeTargetOrg" }[i];
}
const ti = {
  search: "identity.users.search",
  create: "identity.users.create",
  disableImpact: "identity.users.disable_impact",
  disable: "identity.users.disable",
  enable: "identity.users.enable",
  credentialList: "identity.service_credentials.list",
  credentialCreate: "identity.service_credentials.create",
  credentialRotate: "identity.service_credentials.rotate",
  credentialRevoke: "identity.service_credentials.revoke",
  roleList: "identity.user_role_assignments.list",
  roleAssignable: "identity.user_role_assignments.assignable_roles",
  roleAssign: "identity.user_role_assignments.assign",
  roleRevoke: "identity.user_role_assignments.revoke",
  effectiveAccess: "identity.users.effective_access"
}, Qp = "/praxis/management/service-accounts", Z0 = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/, Q0 = /^[a-f0-9]{64}$/, Qx = ["id", "user_id", "name", "email", "account_type", "reporting_path", "status", "version", "created_at", "updated_at"], wR = ["given_name", "middle_name", "family_name", "name_prefix", "name_suffix", "native_name", "name_locale", "phone", "locale", "timezone", "org_id", "support_org_id", "manager_user_id", "worker_no", "worker_type", "work_status", "start_date", "end_date"];
class RR {
  constructor(a) {
    this.host = a;
  }
  async list(a, s) {
    var d;
    const o = new URLSearchParams({ type: a.type, limit: "50" });
    return a.after && o.set("after", a.after), (d = a.search) != null && d.trim() && o.set("search", a.search.trim()), a.status && o.set("status", a.status), ER(await Ae(await this.request(`${Qp}?${o}`, { method: "GET", signal: s }), 512 * 1024));
  }
  async get(a, s) {
    return Jp(await Ae(await this.request(Ai(a), { method: "GET", signal: s }), 64 * 1024));
  }
  async create(a) {
    const s = `${a.accountType === "service" ? "svc" : "auto"}_${crypto.randomUUID().replaceAll("-", "")}`, o = await Ae(await this.request(Qp, {
      method: "POST",
      headers: hp("service_account_create"),
      body: JSON.stringify({ user_id: s, name: a.name.trim(), email: a.email.trim().toLocaleLowerCase("en-US"), account_type: a.accountType, org_id: a.organizationId, status: "active" })
    }), 96 * 1024);
    return Jp(o);
  }
  async disableImpact(a) {
    const s = await Ae(await this.request(`${Ai(a)}/disable-impact`, { method: "GET" }), 131072);
    return (!zi(s) || !Ll(s, ["user_id", "profile_bindings", "active_entitlement_role_ids", "sessions_will_be_revoked", "business_facts_preserved"]) || s.user_id !== a || !Nc(s.profile_bindings, 1e3) || !em(s.active_entitlement_role_ids, 1e3) || typeof s.sessions_will_be_revoked != "boolean" || typeof s.business_facts_preserved != "boolean") && Ct(), { profileBindingCount: s.profile_bindings.length, activeRoleCount: s.active_entitlement_role_ids.length, sessionsWillBeRevoked: s.sessions_will_be_revoked, businessFactsPreserved: s.business_facts_preserved };
  }
  async setStatus(a, s) {
    await Ml(await this.request(`${Ai(a)}/${s === "active" ? "enable" : "disable"}`, { method: "POST", headers: Zc("service_account_status") }));
  }
  async credentials(a) {
    const s = await Ae(await this.request(`${Ai(a)}/credentials`, { method: "GET" }), 524288);
    return (!Array.isArray(s) || s.length > 256) && Ct(), s.map(J0);
  }
  async createCredential(a, s) {
    const o = await Ae(await this.request(`${Ai(a)}/credentials`, {
      method: "POST",
      headers: hp("service_credential_create"),
      body: JSON.stringify({ application_key: a, label: s.label.trim(), audiences: s.audiences, grants: s.grants, expires_at: s.expiresAt })
    }), 131072);
    return Jx(o);
  }
  async rotateCredential(a, s) {
    const o = await Ae(await this.request(`${Ai(a)}/credentials/${Xc(s)}/rotate`, { method: "POST", headers: Zc("service_credential_rotate") }), 131072);
    return Jx(o);
  }
  async revokeCredential(a, s) {
    await Ml(await this.request(`${Ai(a)}/credentials/${Xc(s)}`, { method: "DELETE", headers: Zc("service_credential_revoke") }));
  }
  async roleAssignments(a) {
    const s = await this.request(`${Ai(a)}/role-assignments`, { method: "GET" }), o = await Ae(s, 512 * 1024), d = s.headers.get("X-Resource-Hash");
    return (!d || d !== "empty" && !Q0.test(d) || !Array.isArray(o) || o.length > 1e3) && Ct(), { items: o.map((f) => DR(f, a)), schemaHash: d };
  }
  async assignableRoles(a) {
    const s = await Ae(await this.request(`${Ai(a)}/assignable-roles`, { method: "GET" }), 1048576);
    return (!Array.isArray(s) || s.length > 1e3) && Ct(), s.map(zR);
  }
  async assignRole(a, s) {
    const o = await this.request(`${Ai(a)}/role-assignments`, {
      method: "POST",
      headers: AR(s.schemaHash),
      body: JSON.stringify({ role_id: s.roleId, grant_reason: s.reason.trim(), ...s.validUntil ? { valid_until: s.validUntil } : {} })
    });
    await Ae(o, 128 * 1024);
  }
  async revokeRole(a, s, o) {
    await Ml(await this.request(`${Ai(a)}/role-assignments/${Xc(s)}`, {
      method: "DELETE",
      headers: hp("service_role_revoke"),
      body: JSON.stringify({ reason: o.trim() })
    }));
  }
  async effectiveAccess(a) {
    const s = await Ae(await this.request(`${Ai(a)}/effective-access`, { method: "GET" }), 2097152);
    (!zi(s) || !du(s, ["user_id", "known", "authorization_revision", "org_id", "support_org_id", "support_org_scope_ids", "organization_path", "business_profiles", "role_assignments", "role_keys", "permission_set_keys", "permission_set_group_keys", "guardrail_keys", "permissions", "data_access", "field_access", "reference_permissions", "export_rules", "menus"]) || s.user_id !== a || s.known !== !0 || !em(s.role_keys, 2e3) || !Nc(s.permissions, 1e4) || !Nc(s.data_access, 1e4) || !Nc(s.field_access, 1e4)) && Ct();
    const o = s.permissions.map((d) => ((!zi(d) || !Ni(d.key)) && Ct(), d.key));
    return s.authorization_revision !== void 0 && !rr(s.authorization_revision, 1, 256) && Ct(), { ...typeof s.authorization_revision == "string" ? { authorizationRevision: s.authorization_revision } : {}, roleKeys: s.role_keys, permissionKeys: o, dataAccessCount: s.data_access.length, fieldAccessCount: s.field_access.length };
  }
  request(a, s) {
    return this.host.request({ audience: Je, path: a, init: { ...s, headers: s.headers ?? { Accept: "application/json" } } });
  }
}
function Ai(i) {
  return `${Qp}/${Xc(i)}`;
}
function Xc(i) {
  if (!Z0.test(i)) throw new ye(400, "invalid_request");
  return encodeURIComponent(i);
}
function hp(i, a) {
  const s = Zc(i);
  return s.set("Content-Type", "application/json"), s;
}
function Zc(i) {
  return new Headers({ Accept: "application/json", "Idempotency-Key": `praxis-identity_${i}_${crypto.randomUUID()}` });
}
function AR(i) {
  if (i !== "empty" && !Q0.test(i)) throw new ye(400, "invalid_request");
  const a = `service_role_${crypto.randomUUID()}`;
  return new Headers({ Accept: "application/json", "Content-Type": "application/json", "Builder-Task-ID": `praxis-identity.${a}`, "Idempotency-Key": a, "Expected-Schema-Hash": i });
}
function ER(i) {
  return (!zi(i) || !(Ll(i, ["items", "page_size", "total", "has_next"]) || Ll(i, ["items", "page_size", "total", "has_next", "next_id"])) || !Array.isArray(i.items) || i.items.length > 100 || !MR(i.page_size, 1, 100) || !OR(i.total) || i.total < i.items.length || typeof i.has_next != "boolean") && Ct(), (i.has_next && !Ni(i.next_id) || !i.has_next && i.next_id !== void 0) && Ct(), { items: i.items.map(Jp), total: i.total, hasNext: i.has_next, ...typeof i.next_id == "string" ? { nextCursor: i.next_id } : {} };
}
function Jp(i) {
  return (!zi(i) || !Qx.every((a) => Object.prototype.hasOwnProperty.call(i, a)) || !du(i, [...Qx, ...wR]) || !Wp(i.id) || !Ni(i.user_id) || !rr(i.name, 1, 256) || !NR(i.email) || i.account_type !== "service" && i.account_type !== "automation" || !rr(i.reporting_path, 1, 2048) || i.status !== "active" && i.status !== "disabled" || !Wp(i.version)) && Ct(), i.org_id !== void 0 && !Ni(i.org_id) && Ct(), { databaseId: i.id, userId: i.user_id, name: i.name, email: i.email, accountType: i.account_type, ...typeof i.org_id == "string" ? { organizationId: i.org_id } : {}, status: i.status, version: i.version, createdAtMillis: ms(i.created_at), updatedAtMillis: ms(i.updated_at) };
}
function J0(i) {
  (!zi(i) || !du(i, ["credential_id", "user_id", "application_key", "label", "audiences", "grants", "expires_at", "status", "last_used_at", "created_at", "updated_at"]) || !Ni(i.credential_id) || !Ni(i.user_id) || i.application_key !== i.user_id || !rr(i.label, 1, 120) || !em(i.audiences, 16) || i.audiences.length < 1 || !Array.isArray(i.grants) || i.grants.length < 1 || i.grants.length > 64 || i.status !== "active" && i.status !== "revoked") && Ct();
  const a = i.grants.map(TR);
  return { credentialId: i.credential_id, userId: i.user_id, applicationKey: i.application_key, label: i.label, audiences: i.audiences, grants: a, expiresAtMillis: ms(i.expires_at), status: i.status, ...i.last_used_at === void 0 ? {} : { lastUsedAtMillis: ms(i.last_used_at) }, createdAtMillis: ms(i.created_at), updatedAtMillis: ms(i.updated_at) };
}
function Jx(i) {
  (!zi(i) || typeof i.token != "string" || i.token.length < 16 || i.token.length > 1024 || /[\u0000\r\n]/.test(i.token)) && Ct();
  const a = i.token;
  return { ...J0(Object.fromEntries(Object.entries(i).filter(([o]) => o !== "token"))), token: a };
}
function TR(i) {
  return (!zi(i) || !Ll(i, ["resource", "action"]) || !Ni(i.resource) || !Ni(i.action)) && Ct(), { resource: i.resource, action: i.action };
}
function DR(i, a) {
  const s = ["user_id", "role_id", "binding_key", "profile_id", "source", "status", "valid_from", "valid_until", "granted_by", "grant_reason", "revoked_by", "revoked_at", "revoke_reason", "created_at", "updated_at", "expires_at"];
  (!zi(i) || !du(i, s) || i.user_id !== a || !Ni(i.role_id)) && Ct();
  for (const o of s.filter((d) => d !== "user_id" && d !== "role_id")) i[o] !== void 0 && !rr(i[o], 1, 2048) && Ct();
  return { userId: a, roleId: i.role_id, ...typeof i.status == "string" ? { status: i.status } : {}, ...typeof i.source == "string" ? { source: i.source } : {}, ...typeof i.valid_until == "string" ? { validUntil: i.valid_until } : {}, ...typeof i.expires_at == "string" ? { expiresAt: i.expires_at } : {}, ...typeof i.grant_reason == "string" ? { grantReason: i.grant_reason } : {} };
}
function zR(i) {
  return (!zi(i) || !Ll(i, ["id", "role_id", "scope_type", "source_owner", "key", "label", "description", "definition", "status"]) || !Wp(i.id) || !Ni(i.role_id) || !Ni(i.key) || !rr(i.label, 1, 256) || typeof i.description != "string" || i.description.length > 2048 || !zi(i.definition) || !rr(i.status, 1, 64)) && Ct(), { roleId: i.role_id, key: i.key, label: i.label, description: i.description, status: i.status };
}
function ms(i) {
  (typeof i != "string" || i.length < 1 || i.length > 64) && Ct();
  const a = Date.parse(i);
  return Number.isFinite(a) || Ct(), a;
}
function NR(i) {
  return typeof i == "string" && i.length >= 3 && i.length <= 320 && /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(i);
}
function Ni(i) {
  return typeof i == "string" && Z0.test(i);
}
function rr(i, a, s) {
  return typeof i == "string" && i.length >= a && i.length <= s && !/[\u0000\r\n<>]/.test(i);
}
function Wp(i) {
  return typeof i == "number" && Number.isSafeInteger(i) && i > 0;
}
function OR(i) {
  return typeof i == "number" && Number.isSafeInteger(i) && i >= 0;
}
function MR(i, a, s) {
  return typeof i == "number" && Number.isSafeInteger(i) && i >= a && i <= s;
}
function Nc(i, a) {
  return Array.isArray(i) && i.length <= a && i.every(zi);
}
function em(i, a) {
  return Array.isArray(i) && i.length <= a && i.every(Ni);
}
function Ll(i, a) {
  return Object.keys(i).length === a.length && a.every((s) => Object.prototype.hasOwnProperty.call(i, s));
}
function du(i, a) {
  return Object.keys(i).every((s) => a.includes(s));
}
function zi(i) {
  return typeof i == "object" && i !== null && !Array.isArray(i);
}
function Ct() {
  throw new ye(502, "invalid_response");
}
const yp = { credentials: [], assignments: [], roles: [] };
function kR({ host: i }) {
  const a = g.useMemo(() => dr(i.locale), [i.locale]), s = g.useMemo(() => new RR(i), [i]), o = g.useMemo(() => new Rm(i), [i]), d = i.hasCapability(ti.search), f = i.hasCapability(ti.create) && i.hasCapability(ps.read), m = i.hasCapability(ti.credentialList), h = i.hasCapability(ti.credentialCreate), y = i.hasCapability(ti.credentialRotate), b = i.hasCapability(ti.credentialRevoke), _ = i.hasCapability(ti.roleList), x = i.hasCapability(ti.roleAssign) && i.hasCapability(ti.roleAssignable), C = i.hasCapability(ti.roleRevoke), R = i.hasCapability(ti.effectiveAccess), z = i.hasCapability(ti.disable) && i.hasCapability(ti.disableImpact), w = i.hasCapability(ti.enable), [H, A] = g.useState("loading"), [I, O] = g.useState(), [X, T] = g.useState(), [q, P] = g.useState({ items: [], total: 0, hasNext: !1 }), [F, ne] = g.useState("service"), [de, ve] = g.useState("all"), [oe, Se] = g.useState(""), [Ee, we] = g.useState(""), [J, D] = g.useState(), [Y, le] = g.useState([]), [pe, Oe] = g.useState(0), [He, et] = g.useState([]), [S, V] = g.useState(), [Q, re] = g.useState(yp), [ge, _e] = g.useState(!1), [Te, ee] = g.useState(!1), [ce, Ze] = g.useState(!1), [Dt, W] = g.useState(!1), [xe, te] = g.useState(), [ae, tt] = g.useState(), [Lt, Vt] = g.useState(), [Gi, Oi] = g.useState(), [ie, Me] = g.useState(), [gt, ai] = g.useState(), mr = g.useRef(0);
  g.useEffect(() => {
    const Z = ++mr.current, Be = new AbortController();
    return O(void 0), d ? (A("loading"), s.list({ type: F, after: J, search: Ee, ...de === "all" ? {} : { status: de } }, Be.signal).then((yi) => {
      Z === mr.current && !Be.signal.aborted && (P(yi), A("ready"));
    }).catch((yi) => {
      if (Z !== mr.current || Be.signal.aborted) return;
      const Ta = sn(yi);
      O(Ta), A(Ta.status === 403 ? "denied" : "error");
    }), () => Be.abort()) : (A("denied"), P({ items: [], total: 0, hasNext: !1 }), () => Be.abort());
  }, [F, s, J, d, pe, Ee, de]), g.useEffect(() => {
    if (!f) {
      et([]);
      return;
    }
    const Z = new AbortController();
    return o.list(Z.signal).then((Be) => et(Be.filter((yi) => yi.status === "active"))).catch(() => {
      Z.signal.aborted || et([]);
    }), () => Z.abort();
  }, [f, o]), g.useEffect(() => {
    if (!S) {
      re(yp);
      return;
    }
    let Z = !1;
    _e(!0);
    const Be = m ? s.credentials(S.userId) : Promise.resolve([]), yi = _ ? s.roleAssignments(S.userId) : Promise.resolve({ items: [], schemaHash: void 0 }), Ta = x ? s.assignableRoles(S.userId) : Promise.resolve([]), hr = R ? s.effectiveAccess(S.userId) : Promise.resolve(void 0);
    return Promise.all([Be, yi, Ta, hr]).then(([Ts, yr, gu, Fl]) => {
      Z || re({ credentials: Ts, assignments: yr.items, roles: gu, ...yr.schemaHash ? { schemaHash: yr.schemaHash } : {}, ...Fl ? { effective: Fl } : {} });
    }).catch((Ts) => {
      Z || re({ ...yp, error: sn(Ts) });
    }).finally(() => {
      Z || _e(!1);
    }), () => {
      Z = !0;
    };
  }, [s, x, m, R, _, pe, S]);
  const hi = g.useMemo(() => new Map(He.map((Z) => [Z.organizationUnitId, Z.name])), [He]), js = g.useMemo(() => [
    { accessorKey: "name", header: a.text("serviceAccount"), cell: ({ row: Z }) => /* @__PURE__ */ l.jsxs("span", { className: "pi-member-name", children: [
      /* @__PURE__ */ l.jsx("i", { children: /* @__PURE__ */ l.jsx(W1, { size: 15 }) }),
      /* @__PURE__ */ l.jsxs("span", { children: [
        /* @__PURE__ */ l.jsx("strong", { children: Z.original.name }),
        /* @__PURE__ */ l.jsx("small", { children: Z.original.email })
      ] })
    ] }) },
    { accessorKey: "accountType", header: a.text("serviceAccountType"), cell: ({ row: Z }) => a.text(Z.original.accountType === "service" ? "serviceAccountTypeService" : "serviceAccountTypeAutomation") },
    { id: "organization", header: a.text("memberOrganization"), cell: ({ row: Z }) => Z.original.organizationId ? hi.get(Z.original.organizationId) ?? Z.original.organizationId : a.text("notAssigned") },
    { accessorKey: "status", header: a.text("status"), cell: ({ row: Z }) => /* @__PURE__ */ l.jsx(Wx, { status: Z.original.status, i18n: a }) },
    { accessorKey: "updatedAtMillis", header: a.text("updated"), cell: ({ getValue: Z }) => /* @__PURE__ */ l.jsx("span", { className: "pi-date", children: a.date(Number(Z())) }) },
    { id: "actions", header: () => /* @__PURE__ */ l.jsx("span", { className: "pi-sr-only", children: a.text("actions") }), cell: ({ row: Z }) => /* @__PURE__ */ l.jsx(G, { variant: "ghost", className: "pi-row-action", "aria-label": a.text("serviceAccountDetails"), onClick: (Be) => {
      Be.stopPropagation(), V(Z.original);
    }, children: /* @__PURE__ */ l.jsx(bs, { size: 18 }) }) }
  ], [a, hi]), gr = or({ data: q.items, columns: js, getCoreRowModel: lr() }), ws = () => Oe((Z) => Z + 1), Rs = () => {
    D(void 0), le([]), ws();
  }, As = (Z) => {
    Z.preventDefault(), we(oe.trim()), D(void 0), le([]);
  }, Aa = (Z) => {
    ne(Z), D(void 0), le([]), V(void 0);
  }, Es = async () => {
    if (ae)
      try {
        await s.setStatus(ae.account.userId, ae.next), ai(a.text(ae.next === "active" ? "serviceAccountEnabled" : "serviceAccountDisabled")), V(void 0), tt(void 0), Rs();
      } catch (Z) {
        T(sn(Z)), tt(void 0);
      }
  }, mu = async (Z) => {
    const Be = Z.status === "active" ? "disabled" : "active";
    if (Be === "active") {
      tt({ account: Z, next: Be });
      return;
    }
    try {
      tt({ account: Z, next: Be, impact: await s.disableImpact(Z.userId) });
    } catch (yi) {
      T(sn(yi));
    }
  }, Ea = () => {
    ws(), ai(a.text("serviceAccountUpdated"));
  };
  return /* @__PURE__ */ l.jsxs("main", { className: "pi-page", lang: a.locale, children: [
    /* @__PURE__ */ l.jsxs("header", { className: "pi-page-header", children: [
      /* @__PURE__ */ l.jsxs("div", { children: [
        /* @__PURE__ */ l.jsx("p", { className: "pi-eyebrow", children: "Praxis Identity" }),
        /* @__PURE__ */ l.jsx("h1", { children: a.text("serviceAccountsTitle") }),
        /* @__PURE__ */ l.jsx("p", { className: "pi-page-description", children: a.text("serviceAccountsDescription") })
      ] }),
      /* @__PURE__ */ l.jsxs(G, { variant: "primary", disabled: !f || He.length === 0, onClick: () => ee(!0), children: [
        /* @__PURE__ */ l.jsx(Bi, { size: 17 }),
        a.text("createServiceAccount")
      ] })
    ] }),
    /* @__PURE__ */ l.jsxs("section", { className: "pi-authority", children: [
      /* @__PURE__ */ l.jsx($t, { size: 19 }),
      /* @__PURE__ */ l.jsxs("div", { children: [
        /* @__PURE__ */ l.jsx("h2", { children: a.text("serviceAccountAuthorityTitle") }),
        /* @__PURE__ */ l.jsx("p", { children: a.text("serviceAccountAuthorityBody") })
      ] }),
      /* @__PURE__ */ l.jsxs("span", { className: "pi-read-only", children: [
        /* @__PURE__ */ l.jsx(Ss, { size: 14 }),
        a.text("noHumanPassword")
      ] })
    ] }),
    gt ? /* @__PURE__ */ l.jsxs("div", { className: "pi-notice pi-notice--success", role: "status", children: [
      /* @__PURE__ */ l.jsx(cr, { size: 18 }),
      gt,
      /* @__PURE__ */ l.jsx("button", { onClick: () => ai(void 0), "aria-label": a.text("close"), children: "×" })
    ] }) : null,
    X ? /* @__PURE__ */ l.jsxs("div", { className: "pi-inline-error pi-page-error", role: "alert", children: [
      /* @__PURE__ */ l.jsx(st, { size: 17 }),
      ir(X, a)
    ] }) : null,
    /* @__PURE__ */ l.jsxs("section", { className: "pi-workspace", children: [
      /* @__PURE__ */ l.jsxs("div", { className: "pi-account-tabs", role: "tablist", "aria-label": a.text("serviceAccountType"), children: [
        /* @__PURE__ */ l.jsx("button", { role: "tab", "aria-selected": F === "service", onClick: () => Aa("service"), children: a.text("serviceAccountTypeService") }),
        /* @__PURE__ */ l.jsx("button", { role: "tab", "aria-selected": F === "automation", onClick: () => Aa("automation"), children: a.text("serviceAccountTypeAutomation") })
      ] }),
      /* @__PURE__ */ l.jsxs("div", { className: "pi-toolbar", children: [
        /* @__PURE__ */ l.jsxs("form", { className: "pi-search", onSubmit: As, children: [
          /* @__PURE__ */ l.jsx(_s, { size: 16 }),
          /* @__PURE__ */ l.jsx("input", { value: oe, maxLength: 256, onChange: (Z) => Se(Z.target.value), placeholder: a.text("serviceAccountSearchPlaceholder"), "aria-label": a.text("serviceAccountSearchLabel") })
        ] }),
        /* @__PURE__ */ l.jsxs("label", { className: "pi-filter", children: [
          /* @__PURE__ */ l.jsx("span", { children: a.text("status") }),
          /* @__PURE__ */ l.jsxs(dt, { value: de, onChange: (Z) => {
            ve(Z.target.value), D(void 0), le([]);
          }, children: [
            /* @__PURE__ */ l.jsx("option", { value: "all", children: a.text("allStatuses") }),
            /* @__PURE__ */ l.jsx("option", { value: "active", children: a.text("active") }),
            /* @__PURE__ */ l.jsx("option", { value: "disabled", children: a.text("memberDisabledStatus") })
          ] })
        ] }),
        /* @__PURE__ */ l.jsx("span", { className: "pi-current-page", children: a.text("serviceAccountCount", { visible: q.items.length, total: q.total }) }),
        /* @__PURE__ */ l.jsxs(G, { variant: "ghost", onClick: ws, children: [
          /* @__PURE__ */ l.jsx(ur, { size: 16 }),
          a.text("refresh")
        ] })
      ] }),
      /* @__PURE__ */ l.jsxs("div", { className: "pi-table-region", "aria-busy": H === "loading", children: [
        H === "loading" ? /* @__PURE__ */ l.jsx(Dl, { title: a.text("serviceAccountsLoading") }) : null,
        H === "denied" ? /* @__PURE__ */ l.jsx(Dl, { title: a.text("serviceAccountsForbidden"), danger: !0 }) : null,
        H === "error" ? /* @__PURE__ */ l.jsx(Dl, { title: ir(I, a), danger: !0 }) : null,
        H === "ready" && q.items.length === 0 ? /* @__PURE__ */ l.jsx(Dl, { title: Ee || de !== "all" ? a.text("serviceAccountNoMatchesTitle") : a.text("serviceAccountEmptyTitle"), body: Ee || de !== "all" ? a.text("serviceAccountNoMatchesBody") : a.text("serviceAccountEmptyBody") }) : null,
        H === "ready" && q.items.length > 0 ? /* @__PURE__ */ l.jsxs(l.Fragment, { children: [
          /* @__PURE__ */ l.jsxs("table", { className: "pi-table", children: [
            /* @__PURE__ */ l.jsx("thead", { children: gr.getHeaderGroups().map((Z) => /* @__PURE__ */ l.jsx("tr", { children: Z.headers.map((Be) => /* @__PURE__ */ l.jsx("th", { children: ii(Be.column.columnDef.header, Be.getContext()) }, Be.id)) }, Z.id)) }),
            /* @__PURE__ */ l.jsx("tbody", { children: gr.getRowModel().rows.map((Z) => /* @__PURE__ */ l.jsx("tr", { tabIndex: 0, onClick: () => V(Z.original), onKeyDown: (Be) => {
              Be.key === "Enter" && V(Z.original);
            }, children: Z.getVisibleCells().map((Be) => /* @__PURE__ */ l.jsx("td", { children: ii(Be.column.columnDef.cell, Be.getContext()) }, Be.id)) }, Z.id)) })
          ] }),
          /* @__PURE__ */ l.jsx("div", { className: "pi-card-list", children: q.items.map((Z) => /* @__PURE__ */ l.jsxs("button", { className: "pi-account-card", onClick: () => V(Z), children: [
            /* @__PURE__ */ l.jsxs("span", { children: [
              /* @__PURE__ */ l.jsx("strong", { children: Z.name }),
              /* @__PURE__ */ l.jsx("small", { children: Z.email })
            ] }),
            /* @__PURE__ */ l.jsx(Wx, { status: Z.status, i18n: a })
          ] }, Z.userId)) })
        ] }) : null
      ] }),
      /* @__PURE__ */ l.jsxs("div", { className: "pi-pagination", children: [
        /* @__PURE__ */ l.jsxs(G, { variant: "ghost", disabled: Y.length === 0, onClick: () => {
          const Z = [...Y];
          D(Z.pop()), le(Z);
        }, children: [
          /* @__PURE__ */ l.jsx(nu, { size: 16 }),
          a.text("previousPage")
        ] }),
        /* @__PURE__ */ l.jsxs(G, { variant: "ghost", disabled: !q.hasNext || !q.nextCursor, onClick: () => {
          le((Z) => [...Z, J]), D(q.nextCursor);
        }, children: [
          /* @__PURE__ */ l.jsx(au, { size: 16 }),
          a.text("nextPage")
        ] })
      ] })
    ] }),
    /* @__PURE__ */ l.jsx(ot, { open: S !== void 0, onOpenChange: (Z) => {
      Z || V(void 0);
    }, children: /* @__PURE__ */ l.jsx(ft, { kind: "drawer", title: (S == null ? void 0 : S.name) ?? a.text("serviceAccountDetails"), description: S == null ? void 0 : S.email, closeLabel: a.text("close"), children: S ? /* @__PURE__ */ l.jsxs("div", { className: "pi-service-drawer", children: [
      /* @__PURE__ */ l.jsxs("section", { className: "pi-detail-section", children: [
        /* @__PURE__ */ l.jsxs("div", { className: "pi-detail-grid", children: [
          /* @__PURE__ */ l.jsx(Oc, { label: a.text("serviceAccountIdentifier"), value: S.userId }),
          /* @__PURE__ */ l.jsx(Oc, { label: a.text("serviceAccountType"), value: a.text(S.accountType === "service" ? "serviceAccountTypeService" : "serviceAccountTypeAutomation") }),
          /* @__PURE__ */ l.jsx(Oc, { label: a.text("memberOrganization"), value: S.organizationId ? hi.get(S.organizationId) ?? S.organizationId : a.text("notAssigned") }),
          /* @__PURE__ */ l.jsx(Oc, { label: a.text("status"), value: a.text(S.status === "active" ? "active" : "memberDisabledStatus") })
        ] }),
        /* @__PURE__ */ l.jsx("div", { className: "pi-dialog-actions", children: /* @__PURE__ */ l.jsx(G, { variant: S.status === "active" ? "danger" : "secondary", disabled: S.status === "active" ? !z : !w, onClick: () => void mu(S), children: a.text(S.status === "active" ? "disableServiceAccount" : "enableServiceAccount") }) })
      ] }),
      ge ? /* @__PURE__ */ l.jsx(Dl, { title: a.text("serviceAccountDetailsLoading") }) : Q.error ? /* @__PURE__ */ l.jsxs("div", { className: "pi-inline-error", children: [
        /* @__PURE__ */ l.jsx(st, { size: 16 }),
        ir(Q.error, a)
      ] }) : /* @__PURE__ */ l.jsxs(l.Fragment, { children: [
        /* @__PURE__ */ l.jsxs("section", { className: "pi-detail-section", children: [
          /* @__PURE__ */ l.jsxs("div", { className: "pi-section-heading", children: [
            /* @__PURE__ */ l.jsxs("div", { children: [
              /* @__PURE__ */ l.jsx("h3", { children: a.text("serviceCredentials") }),
              /* @__PURE__ */ l.jsx("p", { children: a.text("serviceCredentialHelp") })
            ] }),
            /* @__PURE__ */ l.jsxs(G, { disabled: !h || S.status !== "active", onClick: () => Ze(!0), children: [
              /* @__PURE__ */ l.jsx(Bi, { size: 15 }),
              a.text("issueCredential")
            ] })
          ] }),
          Q.credentials.length === 0 ? /* @__PURE__ */ l.jsx("p", { className: "pi-muted", children: a.text("noServiceCredentials") }) : /* @__PURE__ */ l.jsx("div", { className: "pi-credential-list", children: Q.credentials.map((Z) => /* @__PURE__ */ l.jsx(BR, { value: Z, i18n: a, onRotate: y && Z.status === "active" ? () => Vt(Z) : void 0, onRevoke: b && Z.status === "active" ? () => Oi(Z) : void 0 }, Z.credentialId)) })
        ] }),
        /* @__PURE__ */ l.jsxs("section", { className: "pi-detail-section", children: [
          /* @__PURE__ */ l.jsxs("div", { className: "pi-section-heading", children: [
            /* @__PURE__ */ l.jsxs("div", { children: [
              /* @__PURE__ */ l.jsx("h3", { children: a.text("serviceRoles") }),
              /* @__PURE__ */ l.jsx("p", { children: a.text("serviceRolesHelp") })
            ] }),
            /* @__PURE__ */ l.jsxs(G, { disabled: !x || !Q.schemaHash || S.status !== "active", onClick: () => W(!0), children: [
              /* @__PURE__ */ l.jsx(Bi, { size: 15 }),
              a.text("assignRole")
            ] })
          ] }),
          Q.assignments.length === 0 ? /* @__PURE__ */ l.jsx("p", { className: "pi-muted", children: a.text("noServiceRoles") }) : /* @__PURE__ */ l.jsx("div", { className: "pi-role-chip-list", children: Q.assignments.map((Z) => /* @__PURE__ */ l.jsxs("span", { className: "pi-role-chip", children: [
            /* @__PURE__ */ l.jsxs("span", { children: [
              /* @__PURE__ */ l.jsx("strong", { children: Z.roleId }),
              /* @__PURE__ */ l.jsx("small", { children: Z.status ?? a.text("active") })
            ] }),
            C ? /* @__PURE__ */ l.jsx("button", { "aria-label": a.text("revokeRole"), onClick: () => Me(Z), children: /* @__PURE__ */ l.jsx(ru, { size: 14 }) }) : null
          ] }, Z.roleId)) })
        ] }),
        /* @__PURE__ */ l.jsxs("section", { className: "pi-detail-section", children: [
          /* @__PURE__ */ l.jsx("h3", { children: a.text("effectiveAccess") }),
          Q.effective ? /* @__PURE__ */ l.jsxs("div", { className: "pi-effective-summary", children: [
            /* @__PURE__ */ l.jsx("span", { children: a.text("effectiveRoleCount", { count: Q.effective.roleKeys.length }) }),
            /* @__PURE__ */ l.jsx("span", { children: a.text("effectivePermissionCount", { count: Q.effective.permissionKeys.length }) }),
            /* @__PURE__ */ l.jsx("span", { children: a.text("effectiveFieldCount", { count: Q.effective.fieldAccessCount }) }),
            Q.effective.authorizationRevision ? /* @__PURE__ */ l.jsx("code", { children: Q.effective.authorizationRevision }) : null
          ] }) : /* @__PURE__ */ l.jsx("p", { className: "pi-muted", children: a.text("effectiveAccessUnavailable") })
        ] })
      ] })
    ] }) : null }) }),
    /* @__PURE__ */ l.jsx(HR, { open: Te, onOpenChange: ee, i18n: a, organizations: He, type: F, onSave: async (Z) => {
      const Be = await s.create(Z);
      ee(!1), Aa(Be.accountType), ai(a.text("serviceAccountCreated")), Rs(), V(Be);
    } }),
    S ? /* @__PURE__ */ l.jsx(UR, { open: ce, onOpenChange: Ze, account: S, i18n: a, onSave: async (Z) => {
      const Be = await s.createCredential(S.userId, Z);
      Ze(!1), te(Be), Ea();
    } }) : null,
    S ? /* @__PURE__ */ l.jsx(IR, { open: Dt, onOpenChange: W, roles: Q.roles.filter((Z) => !Q.assignments.some((Be) => Be.roleId === Z.roleId)), schemaHash: Q.schemaHash, i18n: a, onSave: async (Z) => {
      await s.assignRole(S.userId, Z), W(!1), Ea();
    } }) : null,
    /* @__PURE__ */ l.jsx(LR, { value: xe, open: xe !== void 0, onClose: () => te(void 0), i18n: a }),
    /* @__PURE__ */ l.jsx(vp, { open: ae !== void 0, title: a.text((ae == null ? void 0 : ae.next) === "active" ? "enableServiceAccountTitle" : "disableServiceAccountTitle"), description: (ae == null ? void 0 : ae.next) === "active" ? a.text("enableServiceAccountDescription") : a.text("disableServiceAccountDescription"), detail: ae != null && ae.impact ? a.text("disableServiceAccountImpact", { sessions: VR(ae.impact.sessionsWillBeRevoked, a), roles: ae.impact.activeRoleCount, profiles: ae.impact.profileBindingCount }) : void 0, action: a.text((ae == null ? void 0 : ae.next) === "active" ? "enableServiceAccount" : "disableServiceAccount"), danger: (ae == null ? void 0 : ae.next) !== "active", onCancel: () => tt(void 0), onConfirm: () => void Es(), i18n: a }),
    /* @__PURE__ */ l.jsx(vp, { open: Lt !== void 0, title: a.text("rotateCredentialTitle"), description: a.text("rotateCredentialDescription"), action: a.text("rotateCredential"), danger: !0, onCancel: () => Vt(void 0), onConfirm: () => {
      !S || !Lt || s.rotateCredential(S.userId, Lt.credentialId).then((Z) => {
        Vt(void 0), te(Z), Ea();
      }).catch((Z) => {
        Vt(void 0), T(sn(Z));
      });
    }, i18n: a }),
    /* @__PURE__ */ l.jsx(vp, { open: Gi !== void 0, title: a.text("revokeCredentialTitle"), description: a.text("revokeCredentialDescription"), action: a.text("revokeCredential"), danger: !0, onCancel: () => Oi(void 0), onConfirm: () => {
      !S || !Gi || s.revokeCredential(S.userId, Gi.credentialId).then(() => {
        Oi(void 0), Ea();
      }).catch((Z) => {
        Oi(void 0), T(sn(Z));
      });
    }, i18n: a }),
    S ? /* @__PURE__ */ l.jsx(PR, { value: ie, open: ie !== void 0, i18n: a, onCancel: () => Me(void 0), onConfirm: async (Z) => {
      ie && (await s.revokeRole(S.userId, ie.roleId, Z), Me(void 0), Ea());
    } }) : null
  ] });
}
function HR({ open: i, onOpenChange: a, organizations: s, type: o, i18n: d, onSave: f }) {
  const [m, h] = g.useState(""), [y, b] = g.useState(""), [_, x] = g.useState(o), [C, R] = g.useState(""), [z, w] = g.useState(!1), [H, A] = g.useState("");
  g.useEffect(() => {
    var O;
    i && (h(""), b(""), x(o), R(((O = s[0]) == null ? void 0 : O.organizationUnitId) ?? ""), A(""));
  }, [i, s, o]);
  const I = async (O) => {
    if (O.preventDefault(), !fu(m, 1, 256) || !/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(y) || !C) {
      A(d.text("invalidServiceAccountForm"));
      return;
    }
    w(!0);
    try {
      await f({ name: m.trim(), email: y.trim(), accountType: _, organizationId: C });
    } catch (X) {
      A(ir(sn(X), d));
    } finally {
      w(!1);
    }
  };
  return /* @__PURE__ */ l.jsx(ot, { open: i, onOpenChange: a, children: /* @__PURE__ */ l.jsx(ft, { title: d.text("createServiceAccountTitle"), description: d.text("createServiceAccountDescription"), closeLabel: d.text("close"), children: /* @__PURE__ */ l.jsxs("form", { className: "pi-form", onSubmit: (O) => void I(O), children: [
    /* @__PURE__ */ l.jsx(me, { label: d.text("serviceAccountName"), htmlFor: "service-name", children: /* @__PURE__ */ l.jsx(De, { id: "service-name", value: m, maxLength: 256, onChange: (O) => h(O.target.value) }) }),
    /* @__PURE__ */ l.jsx(me, { label: d.text("serviceAccountEmail"), htmlFor: "service-email", children: /* @__PURE__ */ l.jsx(De, { id: "service-email", type: "email", value: y, maxLength: 320, onChange: (O) => b(O.target.value) }) }),
    /* @__PURE__ */ l.jsx(me, { label: d.text("serviceAccountType"), htmlFor: "service-type", children: /* @__PURE__ */ l.jsxs(dt, { id: "service-type", value: _, onChange: (O) => x(O.target.value), children: [
      /* @__PURE__ */ l.jsx("option", { value: "service", children: d.text("serviceAccountTypeService") }),
      /* @__PURE__ */ l.jsx("option", { value: "automation", children: d.text("serviceAccountTypeAutomation") })
    ] }) }),
    /* @__PURE__ */ l.jsx(me, { label: d.text("memberOrganization"), htmlFor: "service-org", children: /* @__PURE__ */ l.jsx(dt, { id: "service-org", value: C, onChange: (O) => R(O.target.value), children: s.map((O) => /* @__PURE__ */ l.jsx("option", { value: O.organizationUnitId, children: O.name }, O.organizationUnitId)) }) }),
    /* @__PURE__ */ l.jsxs("div", { className: "pi-warning", children: [
      /* @__PURE__ */ l.jsx(st, { size: 16 }),
      /* @__PURE__ */ l.jsx("span", { children: d.text("serviceAccountNoPasswordWarning") })
    ] }),
    H ? /* @__PURE__ */ l.jsx("div", { className: "pi-inline-error", children: H }) : null,
    /* @__PURE__ */ l.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ l.jsx(G, { type: "button", onClick: () => a(!1), children: d.text("cancel") }),
      /* @__PURE__ */ l.jsx(G, { type: "submit", variant: "primary", disabled: z, children: z ? d.text("savingMember") : d.text("createServiceAccount") })
    ] })
  ] }) }) });
}
function UR({ open: i, onOpenChange: a, account: s, i18n: o, onSave: d }) {
  const [f, m] = g.useState(""), [h, y] = g.useState([""]), [b, _] = g.useState([{ resource: "", action: "" }]), [x, C] = g.useState(""), [R, z] = g.useState(""), [w, H] = g.useState(!1), A = eb(new Date(Date.now() + 366 * 24 * 60 * 60 * 1e3));
  g.useEffect(() => {
    if (i) {
      const O = new Date(Date.now() + 7776e6);
      m(""), y([""]), _([{ resource: "", action: "" }]), C(eb(O)), z("");
    }
  }, [i]);
  const I = async (O) => {
    O.preventDefault();
    const X = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/, T = h.map((ne) => ne.trim()), q = b.map((ne) => ({ resource: ne.resource.trim(), action: ne.action.trim() })), P = new Date(x), F = Date.now();
    if (!fu(f, 1, 120) || T.length < 1 || T.length > 16 || T.some((ne) => !X.test(ne)) || new Set(T).size !== T.length || q.length < 1 || q.length > 64 || q.some((ne) => !X.test(ne.resource) || !X.test(ne.action)) || new Set(q.map((ne) => `${ne.resource}\0${ne.action}`)).size !== q.length || !Number.isFinite(P.getTime()) || P.getTime() < F + 300 * 1e3 || P.getTime() > F + 366 * 24 * 60 * 60 * 1e3) {
      z(o.text("invalidServiceCredentialForm"));
      return;
    }
    H(!0);
    try {
      await d({ label: f.trim(), audiences: T, grants: q, expiresAt: P.toISOString() });
    } catch (ne) {
      z(ir(sn(ne), o));
    } finally {
      H(!1);
    }
  };
  return /* @__PURE__ */ l.jsx(ot, { open: i, onOpenChange: a, children: /* @__PURE__ */ l.jsx(ft, { kind: "wide", title: o.text("issueCredentialTitle"), description: o.text("issueCredentialDescription"), closeLabel: o.text("close"), children: /* @__PURE__ */ l.jsxs("form", { className: "pi-form", onSubmit: (O) => void I(O), children: [
    /* @__PURE__ */ l.jsx(me, { label: o.text("credentialLabel"), htmlFor: "credential-label", children: /* @__PURE__ */ l.jsx(De, { id: "credential-label", value: f, maxLength: 120, onChange: (O) => m(O.target.value) }) }),
    /* @__PURE__ */ l.jsx(me, { label: o.text("credentialApplication"), help: o.text("credentialApplicationHelp"), htmlFor: "credential-app", children: /* @__PURE__ */ l.jsx(De, { id: "credential-app", value: s.userId, readOnly: !0 }) }),
    /* @__PURE__ */ l.jsxs("div", { className: "pi-structured-list", children: [
      /* @__PURE__ */ l.jsxs("div", { className: "pi-section-heading", children: [
        /* @__PURE__ */ l.jsx("strong", { children: o.text("credentialAudiences") }),
        /* @__PURE__ */ l.jsx(G, { type: "button", disabled: h.length >= 16, onClick: () => y((O) => [...O, ""]), children: o.text("addAudience") })
      ] }),
      h.map((O, X) => /* @__PURE__ */ l.jsxs("div", { className: "pi-structured-row", children: [
        /* @__PURE__ */ l.jsx(De, { "aria-label": `${o.text("credentialAudiences")} ${X + 1}`, value: O, maxLength: 128, onChange: (T) => y((q) => q.map((P, F) => F === X ? T.target.value : P)) }),
        /* @__PURE__ */ l.jsx(G, { type: "button", variant: "ghost", disabled: h.length === 1, onClick: () => y((T) => T.filter((q, P) => P !== X)), children: "×" })
      ] }, X))
    ] }),
    /* @__PURE__ */ l.jsxs("div", { className: "pi-structured-list", children: [
      /* @__PURE__ */ l.jsxs("div", { className: "pi-section-heading", children: [
        /* @__PURE__ */ l.jsx("strong", { children: o.text("credentialGrants") }),
        /* @__PURE__ */ l.jsx(G, { type: "button", disabled: b.length >= 64, onClick: () => _((O) => [...O, { resource: "", action: "" }]), children: o.text("addGrant") })
      ] }),
      b.map((O, X) => /* @__PURE__ */ l.jsxs("div", { className: "pi-structured-row pi-grant-row", children: [
        /* @__PURE__ */ l.jsx(De, { "aria-label": o.text("grantResource"), placeholder: o.text("grantResource"), value: O.resource, maxLength: 128, onChange: (T) => _((q) => q.map((P, F) => F === X ? { ...P, resource: T.target.value } : P)) }),
        /* @__PURE__ */ l.jsx(De, { "aria-label": o.text("grantAction"), placeholder: o.text("grantAction"), value: O.action, maxLength: 128, onChange: (T) => _((q) => q.map((P, F) => F === X ? { ...P, action: T.target.value } : P)) }),
        /* @__PURE__ */ l.jsx(G, { type: "button", variant: "ghost", disabled: b.length === 1, onClick: () => _((T) => T.filter((q, P) => P !== X)), children: "×" })
      ] }, X))
    ] }),
    /* @__PURE__ */ l.jsx(me, { label: o.text("credentialExpiry"), help: o.text("credentialExpiryHelp"), htmlFor: "credential-expiry", children: /* @__PURE__ */ l.jsx(De, { id: "credential-expiry", type: "datetime-local", value: x, max: A, onChange: (O) => C(O.target.value) }) }),
    /* @__PURE__ */ l.jsxs("div", { className: "pi-warning", children: [
      /* @__PURE__ */ l.jsx(st, { size: 16 }),
      /* @__PURE__ */ l.jsx("span", { children: o.text("credentialExactScopeWarning") })
    ] }),
    R ? /* @__PURE__ */ l.jsx("div", { className: "pi-inline-error", children: R }) : null,
    /* @__PURE__ */ l.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ l.jsx(G, { type: "button", onClick: () => a(!1), children: o.text("cancel") }),
      /* @__PURE__ */ l.jsx(G, { type: "submit", variant: "primary", disabled: w, children: w ? o.text("savingMember") : o.text("issueCredential") })
    ] })
  ] }) }) });
}
function IR({ open: i, onOpenChange: a, roles: s, schemaHash: o, i18n: d, onSave: f }) {
  const [m, h] = g.useState(""), [y, b] = g.useState(""), [_, x] = g.useState(""), [C, R] = g.useState(""), [z, w] = g.useState(!1);
  g.useEffect(() => {
    var A;
    i && (h(((A = s[0]) == null ? void 0 : A.roleId) ?? ""), b(""), x(""), R(""));
  }, [i, s]);
  const H = async (A) => {
    if (A.preventDefault(), !m || !o || !fu(y, 3, 512)) {
      R(d.text("invalidServiceRoleForm"));
      return;
    }
    w(!0);
    try {
      await f({ roleId: m, reason: y.trim(), schemaHash: o, ..._ ? { validUntil: new Date(_).toISOString() } : {} });
    } catch (I) {
      R(ir(sn(I), d));
    } finally {
      w(!1);
    }
  };
  return /* @__PURE__ */ l.jsx(ot, { open: i, onOpenChange: a, children: /* @__PURE__ */ l.jsx(ft, { title: d.text("assignRoleTitle"), description: d.text("assignRoleDescription"), closeLabel: d.text("close"), children: /* @__PURE__ */ l.jsxs("form", { className: "pi-form", onSubmit: (A) => void H(A), children: [
    /* @__PURE__ */ l.jsx(me, { label: d.text("role"), htmlFor: "service-role", children: /* @__PURE__ */ l.jsx(dt, { id: "service-role", value: m, onChange: (A) => h(A.target.value), children: s.map((A) => /* @__PURE__ */ l.jsxs("option", { value: A.roleId, children: [
      A.label,
      " (",
      A.key,
      ")"
    ] }, A.roleId)) }) }),
    /* @__PURE__ */ l.jsx(me, { label: d.text("roleValidUntil"), help: d.text("roleValidUntilHelp"), htmlFor: "service-role-until", children: /* @__PURE__ */ l.jsx(De, { id: "service-role-until", type: "datetime-local", value: _, onChange: (A) => x(A.target.value) }) }),
    /* @__PURE__ */ l.jsx(me, { label: d.text("businessReason"), htmlFor: "service-role-reason", children: /* @__PURE__ */ l.jsx(De, { id: "service-role-reason", value: y, maxLength: 512, onChange: (A) => b(A.target.value) }) }),
    C ? /* @__PURE__ */ l.jsx("div", { className: "pi-inline-error", children: C }) : null,
    /* @__PURE__ */ l.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ l.jsx(G, { type: "button", onClick: () => a(!1), children: d.text("cancel") }),
      /* @__PURE__ */ l.jsx(G, { type: "submit", variant: "primary", disabled: z || s.length === 0, children: d.text("assignRole") })
    ] })
  ] }) }) });
}
function LR({ value: i, open: a, onClose: s, i18n: o }) {
  const [d, f] = g.useState(!1);
  return g.useEffect(() => {
    a || f(!1);
  }, [a]), /* @__PURE__ */ l.jsx(ot, { open: a, onOpenChange: (m) => {
    m || s();
  }, children: /* @__PURE__ */ l.jsxs(ft, { title: o.text("credentialSecretTitle"), description: o.text("credentialSecretDescription"), closeLabel: o.text("close"), children: [
    /* @__PURE__ */ l.jsxs("div", { className: "pi-secret-surface", children: [
      /* @__PURE__ */ l.jsx("code", { children: i == null ? void 0 : i.token }),
      /* @__PURE__ */ l.jsxs(G, { onClick: () => {
        i && navigator.clipboard.writeText(i.token).then(() => f(!0));
      }, children: [
        /* @__PURE__ */ l.jsx(_b, { size: 16 }),
        d ? o.text("copied") : o.text("copyCredential")
      ] })
    ] }),
    /* @__PURE__ */ l.jsxs("p", { className: "pi-warning", children: [
      /* @__PURE__ */ l.jsx(st, { size: 16 }),
      o.text("credentialSecretLostWarning")
    ] }),
    /* @__PURE__ */ l.jsx("div", { className: "pi-dialog-actions", children: /* @__PURE__ */ l.jsx(G, { variant: "primary", onClick: s, children: o.text("credentialSavedClose") }) })
  ] }) });
}
function PR({ value: i, open: a, onCancel: s, onConfirm: o, i18n: d }) {
  const [f, m] = g.useState(""), [h, y] = g.useState("");
  return g.useEffect(() => {
    a && (m(""), y(""));
  }, [a]), /* @__PURE__ */ l.jsx(Un, { open: a, children: /* @__PURE__ */ l.jsxs(Ln, { title: d.text("revokeRoleTitle"), description: d.text("revokeRoleDescription", { role: (i == null ? void 0 : i.roleId) ?? "" }), children: [
    /* @__PURE__ */ l.jsx(me, { label: d.text("businessReason"), htmlFor: "role-revoke-reason", children: /* @__PURE__ */ l.jsx(De, { id: "role-revoke-reason", value: f, maxLength: 512, onChange: (b) => m(b.target.value) }) }),
    h ? /* @__PURE__ */ l.jsx("div", { className: "pi-inline-error", children: h }) : null,
    /* @__PURE__ */ l.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ l.jsx(In, { asChild: !0, children: /* @__PURE__ */ l.jsx(G, { onClick: s, children: d.text("cancel") }) }),
      /* @__PURE__ */ l.jsx(Ra, { asChild: !0, children: /* @__PURE__ */ l.jsx(G, { variant: "danger", onClick: (b) => {
        if (b.preventDefault(), !fu(f, 3, 512)) {
          y(d.text("invalidServiceRoleForm"));
          return;
        }
        o(f).catch((_) => y(ir(sn(_), d)));
      }, children: d.text("revokeRole") }) })
    ] })
  ] }) });
}
function vp({ open: i, title: a, description: s, detail: o, action: d, danger: f, onCancel: m, onConfirm: h, i18n: y }) {
  return /* @__PURE__ */ l.jsx(Un, { open: i, children: /* @__PURE__ */ l.jsxs(Ln, { title: a, description: s, children: [
    o ? /* @__PURE__ */ l.jsx("p", { className: "pi-impact-summary", children: o }) : null,
    /* @__PURE__ */ l.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ l.jsx(In, { asChild: !0, children: /* @__PURE__ */ l.jsx(G, { onClick: m, children: y.text("cancel") }) }),
      /* @__PURE__ */ l.jsx(Ra, { asChild: !0, children: /* @__PURE__ */ l.jsx(G, { variant: f ? "danger" : "primary", onClick: h, children: d }) })
    ] })
  ] }) });
}
function BR({ value: i, i18n: a, onRotate: s, onRevoke: o }) {
  const d = i.expiresAtMillis <= Date.now();
  return /* @__PURE__ */ l.jsxs("article", { className: "pi-credential-row", children: [
    /* @__PURE__ */ l.jsxs("div", { children: [
      /* @__PURE__ */ l.jsx("strong", { children: i.label }),
      /* @__PURE__ */ l.jsx("small", { children: i.credentialId })
    ] }),
    /* @__PURE__ */ l.jsxs("div", { className: "pi-credential-scope", children: [
      /* @__PURE__ */ l.jsx("span", { children: i.audiences.join(", ") }),
      /* @__PURE__ */ l.jsx("small", { children: i.grants.map((f) => `${f.resource}.${f.action}`).join(", ") })
    ] }),
    /* @__PURE__ */ l.jsx(It, { tone: i.status === "revoked" ? "danger" : d ? "warning" : "success", children: a.text(i.status === "revoked" ? "revoked" : d ? "expired" : "active") }),
    /* @__PURE__ */ l.jsxs("div", { children: [
      /* @__PURE__ */ l.jsx(G, { variant: "ghost", disabled: !s, onClick: s, children: a.text("rotateCredential") }),
      /* @__PURE__ */ l.jsx(G, { variant: "ghost", disabled: !o, onClick: o, children: a.text("revokeCredential") })
    ] })
  ] });
}
function Wx({ status: i, i18n: a }) {
  return /* @__PURE__ */ l.jsx(It, { tone: i === "active" ? "success" : "danger", children: a.text(i === "active" ? "active" : "memberDisabledStatus") });
}
function Oc({ label: i, value: a }) {
  return /* @__PURE__ */ l.jsxs("div", { className: "pi-detail-item", children: [
    /* @__PURE__ */ l.jsx("span", { children: i }),
    /* @__PURE__ */ l.jsx("strong", { children: a })
  ] });
}
function Dl({ title: i, body: a, danger: s }) {
  return /* @__PURE__ */ l.jsxs("div", { className: `pi-state ${s ? "pi-state--error" : ""}`, children: [
    /* @__PURE__ */ l.jsx("h3", { children: i }),
    a ? /* @__PURE__ */ l.jsx("p", { children: a }) : null
  ] });
}
function sn(i) {
  return i instanceof ye ? i : new ye(0, "network_error");
}
function ir(i, a) {
  return i ? i.status === 401 ? a.text("memberSessionExpired") : i.status === 403 ? a.text("serviceAccountsForbidden") : i.status === 404 ? a.text("serviceAccountNotFound") : i.status === 409 || i.status === 412 ? a.text("serviceAccountConflict") : a.text("genericServiceAccountError") : a.text("genericServiceAccountError");
}
function VR(i, a) {
  return a.text(i ? "yes" : "no");
}
function eb(i) {
  return new Date(i.getTime() - i.getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
}
function fu(i, a, s) {
  const o = i.trim();
  return o.length >= a && o.length <= s && !/[\u0000\r\n<>]/.test(o);
}
const ga = {
  providers: "auth.providers.manage_list",
  setup: "auth.providers.setup",
  setupCheck: "auth.providers.setup_check",
  policyRead: "identity.login_policy.get",
  policyWrite: "identity.login_policy.publish",
  domainsRead: "identity.enterprise_domains.list",
  domainsCreate: "identity.enterprise_domains.create",
  domainsVerify: "identity.enterprise_domains.verify"
}, ha = "/praxis/management/sso", pu = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/, Tm = /^[a-z][a-z0-9_-]{1,63}$/, FR = /* @__PURE__ */ new Set([
  "key",
  "label",
  "type",
  "adapter",
  "enabled",
  "issuer",
  "auth_url",
  "token_url",
  "userinfo_url",
  "client_id",
  "redirect_url",
  "scope",
  "auto_create_users",
  "default_role_key",
  "role_mappings",
  "client_secret_configured",
  "verification_key_configured",
  "configured_from",
  "updated_at",
  "priority",
  "market",
  "markets",
  "channels",
  "selected_market",
  "allowed_purposes",
  "otp_provider",
  "connection_key",
  "ldap_url",
  "ldap_start_tls",
  "ldap_bind_dn",
  "ldap_users_dn",
  "ldap_user_search_filter",
  "ldap_username_attribute",
  "ldap_uuid_attribute",
  "ldap_email_attribute",
  "ldap_first_name_attribute",
  "ldap_last_name_attribute",
  "ldap_bind_password_configured",
  "ldap_ca_certificate_configured"
]);
class qR {
  constructor(a) {
    this.host = a;
  }
  async providers(a) {
    const s = await this.request(`${ha}/providers`, { method: "GET", headers: { Accept: "application/json" }, signal: a }), o = await Ae(s, 512 * 1024);
    return (!Array.isArray(o) || o.length > 100) && Vi(), o.map(tb).filter((d) => d.type === "oidc" || d.type === "saml");
  }
  async providerCheck(a, s) {
    ab(a);
    const o = await this.request(`${ha}/providers/${encodeURIComponent(a)}/setup-check`, { method: "GET", headers: { Accept: "application/json" }, signal: s });
    return ib(await Ae(o, 128 * 1024));
  }
  async saveProvider(a) {
    var d, f, m, h;
    ab(a.key);
    const s = await this.request(`${ha}/providers/${encodeURIComponent(a.key)}`, {
      method: "PUT",
      headers: Mc(),
      body: JSON.stringify({
        label: a.label.trim(),
        type: a.type,
        issuer: a.issuer.trim(),
        auth_url: a.authorizationURL.trim(),
        ...a.type === "oidc" ? { token_url: ((d = a.tokenURL) == null ? void 0 : d.trim()) ?? "", userinfo_url: ((f = a.userInfoURL) == null ? void 0 : f.trim()) ?? "", scope: ((m = a.scope) == null ? void 0 : m.trim()) ?? "" } : {},
        client_id: a.clientID.trim(),
        ...a.secret ? { client_secret: a.secret } : {},
        redirect_url: a.redirectURL,
        auto_create_users: a.autoCreateUsers,
        default_role_key: ((h = a.defaultRoleKey) == null ? void 0 : h.trim()) ?? "",
        role_mappings: a.roleMappings.map((y) => ({ claim: y.claim.trim(), match: y.match.trim(), role_key: y.roleKey.trim() }))
      })
    }), o = await Ae(s, 512 * 1024);
    return (!fr(o) || !Dm(o, ["provider", "setup_check", "effective"]) || o.effective !== !0) && Vi(), { provider: tb(o.provider), check: ib(o.setup_check) };
  }
  async loginPolicy(a) {
    const s = await this.request(`${ha}/login-policy`, { method: "GET", headers: { Accept: "application/json" }, signal: a });
    return nb(await Ae(s, 64 * 1024));
  }
  async saveLoginPolicy(a) {
    const s = await this.request(`${ha}/login-policy`, {
      method: "PUT",
      headers: Mc(),
      body: JSON.stringify({
        local_password_enabled: a.localPasswordEnabled,
        require_mfa_when_enrolled: a.requireMFAWhenEnrolled,
        expected_revision: a.revision
      })
    });
    return nb(await Ae(s, 64 * 1024));
  }
  async domains(a) {
    const s = await this.request(`${ha}/domains`, { method: "GET", headers: { Accept: "application/json" }, signal: a }), o = await Ae(s, 256 * 1024);
    return (!Array.isArray(o) || o.length > 1e3) && Vi(), o.map(xp);
  }
  async createDomain(a) {
    const s = await this.request(`${ha}/domains`, { method: "POST", headers: Mc(), body: JSON.stringify({ domain: a.trim() }) });
    return xp(await Ae(s, 64 * 1024));
  }
  async verifyDomain(a) {
    if (!pu.test(a)) throw new ye(400, "invalid_request");
    const s = await this.request(`${ha}/domains/${encodeURIComponent(a)}/verify`, { method: "POST", headers: Mc() });
    return xp(await Ae(s, 64 * 1024));
  }
  request(a, s) {
    return this.host.request({ audience: Je, path: a, init: s });
  }
}
function tb(i) {
  (!fr(i) || !Object.keys(i).every((s) => FR.has(s)) || !Tm.test(String(i.key ?? "")) || !un(i.label, 1, 120) || i.type !== "oidc" && i.type !== "saml" || typeof i.enabled != "boolean" || i.client_secret_configured !== void 0 && typeof i.client_secret_configured != "boolean" || i.auto_create_users !== void 0 && typeof i.auto_create_users != "boolean" || i.role_mappings !== void 0 && (!Array.isArray(i.role_mappings) || i.role_mappings.length > 64)) && Vi();
  const a = Array.isArray(i.role_mappings) ? i.role_mappings.map(GR) : [];
  return {
    key: i.key,
    label: i.label,
    type: i.type,
    enabled: i.enabled,
    issuer: ya(i.issuer, 2048),
    authorizationURL: ya(i.auth_url, 2048),
    tokenURL: ya(i.token_url, 2048),
    userInfoURL: ya(i.userinfo_url, 2048),
    clientID: ya(i.client_id, 512),
    secretConfigured: i.client_secret_configured === !0,
    redirectURL: ya(i.redirect_url, 2048),
    scope: ya(i.scope, 4096),
    autoCreateUsers: i.auto_create_users === !0,
    defaultRoleKey: $R(i.default_role_key),
    roleMappings: a,
    configuredFrom: ya(i.configured_from, 64),
    ...typeof i.updated_at == "string" ? { updatedAt: Sa(i.updated_at, 1, 128) } : {}
  };
}
function ib(i) {
  const a = /* @__PURE__ */ new Set(["provider", "label", "type", "enabled", "client_id", "client_secret_configured", "auto_create_users", "default_role_key", "configured_from", "updated_at", "checks", "can_auto_fetch", "next_steps", "redirect_url", "scope", "status", "remote_check", "ldap_url", "ldap_start_tls", "ldap_bind_dn", "ldap_bind_password_configured", "ldap_users_dn", "ldap_user_search_filter", "ldap_username_attribute", "ldap_uuid_attribute", "ldap_email_attribute", "ldap_first_name_attribute", "ldap_last_name_attribute", "ldap_ca_certificate_configured"]);
  return (!fr(i) || !Object.keys(i).every((s) => a.has(s)) || !Tm.test(String(i.provider ?? "")) || typeof i.enabled != "boolean" || !un(i.status, 1, 128) || !Array.isArray(i.checks) || i.checks.length > 64 || !Array.isArray(i.next_steps) || i.next_steps.length > 64) && Vi(), { provider: i.provider, status: i.status, enabled: i.enabled, checks: i.checks.map(KR), nextSteps: i.next_steps.map((s) => Sa(s, 1, 256)) };
}
function nb(i) {
  return (!fr(i) || !Object.keys(i).every((a) => ["local_password_enabled", "require_mfa_when_enrolled", "revision", "updated_by", "created_at", "updated_at"].includes(a)) || typeof i.local_password_enabled != "boolean" || typeof i.require_mfa_when_enrolled != "boolean" || !W0(i.revision)) && Vi(), {
    localPasswordEnabled: i.local_password_enabled,
    requireMFAWhenEnrolled: i.require_mfa_when_enrolled,
    revision: i.revision,
    ...typeof i.updated_by == "string" ? { updatedBy: Sa(i.updated_by, 1, 128) } : {},
    ...typeof i.updated_at == "string" ? { updatedAt: Sa(i.updated_at, 1, 128) } : {}
  };
}
function xp(i) {
  const a = ["domain_id", "domain", "status", "dns_record_name", "dns_record_value", "challenge_expires_at", "verified_at", "verified_until", "revision", "created_by", "updated_by", "created_at", "updated_at"];
  return (!fr(i) || !Object.keys(i).every((s) => a.includes(s)) || !pu.test(String(i.domain_id ?? "")) || !un(i.domain, 3, 253) || !["pending", "verified", "expired"].includes(String(i.status)) || !un(i.dns_record_name, 1, 512) || !un(i.dns_record_value, 1, 2048) || !W0(i.revision) || !un(i.updated_at, 1, 128)) && Vi(), {
    domainId: i.domain_id,
    domain: i.domain,
    status: i.status,
    dnsRecordName: i.dns_record_name,
    dnsRecordValue: i.dns_record_value,
    revision: i.revision,
    updatedAt: i.updated_at,
    ...typeof i.challenge_expires_at == "string" ? { challengeExpiresAt: Sa(i.challenge_expires_at, 1, 128) } : {},
    ...typeof i.verified_at == "string" ? { verifiedAt: Sa(i.verified_at, 1, 128) } : {},
    ...typeof i.verified_until == "string" ? { verifiedUntil: Sa(i.verified_until, 1, 128) } : {}
  };
}
function GR(i) {
  return (!fr(i) || !Dm(i, ["claim", "match", "role_key"]) || !un(i.claim, 1, 512) || !un(i.match, 1, 512) || !pu.test(String(i.role_key ?? ""))) && Vi(), { claim: i.claim, match: i.match, roleKey: i.role_key };
}
function KR(i) {
  return (!fr(i) || !Dm(i, ["key", "ok", "label"]) || !un(i.key, 1, 128) || typeof i.ok != "boolean" || !un(i.label, 1, 256)) && Vi(), { key: i.key, ok: i.ok, label: i.label };
}
function Mc() {
  return new Headers({ Accept: "application/json", "Content-Type": "application/json", "Idempotency-Key": `praxis-identity_sso_${crypto.randomUUID()}` });
}
function ab(i) {
  if (!Tm.test(i)) throw new ye(400, "invalid_request");
}
function $R(i) {
  return i === void 0 ? "" : pu.test(String(i)) ? String(i) : Vi();
}
function ya(i, a) {
  return i === void 0 ? "" : Sa(i, 0, a);
}
function Sa(i, a, s) {
  return (typeof i != "string" || i.length < a || i.length > s || /[\u0000\r\n<>]/.test(i)) && Vi(), i;
}
function un(i, a, s) {
  return typeof i == "string" && i.length >= a && i.length <= s && !/[\u0000\r\n<>]/.test(i);
}
function W0(i) {
  return typeof i == "number" && Number.isSafeInteger(i) && i >= 0;
}
function fr(i) {
  return typeof i == "object" && i !== null && !Array.isArray(i);
}
function Dm(i, a) {
  return Object.keys(i).length === a.length && a.every((o) => Object.prototype.hasOwnProperty.call(i, o));
}
function Vi() {
  throw new ye(502, "invalid_response");
}
function YR({ host: i }) {
  const a = g.useMemo(() => dr(i.locale), [i.locale]), s = g.useMemo(() => new qR(i), [i]), o = g.useMemo(() => new G0(i), [i]), [d, f] = g.useState("providers"), [m, h] = g.useState("loading"), [y, b] = g.useState(), [_, x] = g.useState([]), [C, R] = g.useState([]), [z, w] = g.useState(), [H, A] = g.useState([]), [I, O] = g.useState(), [X, T] = g.useState(), [q, P] = g.useState(), [F, ne] = g.useState(!1), [de, ve] = g.useState(!1), [oe, Se] = g.useState(), [Ee, we] = g.useState(), J = g.useRef(0), D = i.hasCapability(ga.providers), Y = i.hasCapability(ga.setup), le = i.hasCapability(ga.setupCheck), pe = i.hasCapability(ga.domainsRead), Oe = i.hasCapability(ga.domainsCreate), He = i.hasCapability(ga.domainsVerify), et = i.hasCapability(ga.policyRead), S = i.hasCapability(ga.policyWrite), V = g.useCallback(async () => {
    const ee = ++J.current;
    if (h("loading"), b(void 0), !D && !pe && !et) {
      h("denied");
      return;
    }
    try {
      const [ce, Ze, Dt, W] = await Promise.all([
        D ? s.providers() : Promise.resolve([]),
        pe ? s.domains() : Promise.resolve([]),
        et ? s.loginPolicy() : Promise.resolve(void 0),
        i.hasCapability(Ei.search) ? o.list().then((xe) => xe.items) : Promise.resolve([])
      ]);
      if (J.current !== ee) return;
      x(ce), R(Ze), w(Dt), A(W.filter((xe) => xe.status === "active" && (xe.audience === "user" || xe.audience === "any"))), h("ready");
    } catch (ce) {
      if (J.current !== ee) return;
      const Ze = ce instanceof ye ? ce : new ye(0, "network_error");
      b(Ze), h(Ze.status === 403 ? "denied" : "error");
    }
  }, [s, i, pe, et, D, o]);
  g.useEffect(() => (V(), () => {
    J.current += 1;
  }), [V]), g.useEffect(() => {
    if (T(void 0), !I || !le) return;
    const ee = new AbortController();
    return s.providerCheck(I.key, ee.signal).then(T).catch(() => {
    }), () => ee.abort();
  }, [s, le, I]);
  const Q = _.filter((ee) => ee.enabled).length, re = async (ee) => {
    const ce = await s.saveProvider(ee);
    P(void 0), O(ce.provider), T(ce.check), we(a.text("ssoProviderSaved", { provider: ce.provider.label })), await V();
  }, ge = async (ee) => {
    const ce = await s.createDomain(ee);
    ne(!1), we(a.text("ssoDomainCreated", { domain: ce.domain })), await V();
  }, _e = async () => {
    if (oe)
      try {
        const ee = await s.verifyDomain(oe.domainId);
        we(a.text("ssoDomainVerified", { domain: ee.domain })), Se(void 0), await V();
      } catch (ee) {
        b(ee instanceof ye ? ee : new ye(0, "network_error")), Se(void 0);
      }
  }, Te = async (ee) => {
    const ce = await s.saveLoginPolicy(ee);
    w(ce), ve(!1), we(a.text("ssoPolicySaved", { revision: ce.revision }));
  };
  return /* @__PURE__ */ l.jsxs("main", { className: "pi-page pi-sso-page", lang: a.locale, children: [
    /* @__PURE__ */ l.jsxs("header", { className: "pi-page-header", children: [
      /* @__PURE__ */ l.jsxs("div", { children: [
        /* @__PURE__ */ l.jsx("p", { className: "pi-eyebrow", children: "Praxis Identity" }),
        /* @__PURE__ */ l.jsx("h1", { children: a.text("ssoTitle") }),
        /* @__PURE__ */ l.jsx("p", { className: "pi-page-description", children: a.text("ssoDescription") })
      ] }),
      /* @__PURE__ */ l.jsxs(G, { variant: "ghost", onClick: () => void V(), disabled: m === "loading", children: [
        /* @__PURE__ */ l.jsx(ur, { size: 16 }),
        a.text("refresh")
      ] })
    ] }),
    /* @__PURE__ */ l.jsxs("section", { className: "pi-authority", "aria-labelledby": "pi-sso-authority", children: [
      /* @__PURE__ */ l.jsx($t, { size: 19 }),
      /* @__PURE__ */ l.jsxs("div", { children: [
        /* @__PURE__ */ l.jsx("h2", { id: "pi-sso-authority", children: a.text("ssoAuthorityTitle") }),
        /* @__PURE__ */ l.jsx("p", { children: a.text("ssoAuthorityBody") })
      ] }),
      /* @__PURE__ */ l.jsxs("span", { className: "pi-read-only", children: [
        /* @__PURE__ */ l.jsx(sm, { size: 14 }),
        a.text("ssoTenantOnly")
      ] })
    ] }),
    Ee ? /* @__PURE__ */ l.jsxs("div", { className: "pi-notice pi-notice--success", role: "status", children: [
      /* @__PURE__ */ l.jsx(cr, { size: 18 }),
      /* @__PURE__ */ l.jsx("span", { children: Ee }),
      /* @__PURE__ */ l.jsx(G, { variant: "ghost", onClick: () => we(void 0), "aria-label": a.text("close"), children: "×" })
    ] }) : null,
    y && m === "ready" ? /* @__PURE__ */ l.jsxs("div", { className: "pi-inline-error", role: "alert", children: [
      /* @__PURE__ */ l.jsx(st, { size: 17 }),
      Pl(y, a)
    ] }) : null,
    /* @__PURE__ */ l.jsx("nav", { className: "pi-sso-tabs", "aria-label": a.text("ssoTitle"), children: ["providers", "domains", "policy"].map((ee) => /* @__PURE__ */ l.jsx(G, { variant: "ghost", "aria-selected": d === ee, onClick: () => f(ee), children: a.text(ee === "providers" ? "ssoTabProviders" : ee === "domains" ? "ssoTabDomains" : "ssoTabPolicy") }, ee)) }),
    /* @__PURE__ */ l.jsxs("section", { className: "pi-workspace pi-sso-workspace", "aria-busy": m === "loading", children: [
      m === "loading" ? /* @__PURE__ */ l.jsx(_a, { title: a.text("ssoLoading") }) : null,
      m === "denied" ? /* @__PURE__ */ l.jsx(_a, { title: a.text("ssoForbidden"), tone: "error" }) : null,
      m === "error" ? /* @__PURE__ */ l.jsx(_a, { title: Pl(y, a), tone: "error", action: /* @__PURE__ */ l.jsx(G, { onClick: () => void V(), children: a.text("retry") }) }) : null,
      m === "ready" && d === "providers" ? /* @__PURE__ */ l.jsx(XR, { items: _, i18n: a, mayRead: D, maySetup: Y, onAdd: () => P(null), onSelect: O }) : null,
      m === "ready" && d === "domains" ? /* @__PURE__ */ l.jsx(ZR, { items: C, i18n: a, mayRead: pe, mayCreate: Oe, mayVerify: He, onCreate: () => ne(!0), onVerify: Se }) : null,
      m === "ready" && d === "policy" ? /* @__PURE__ */ l.jsx(QR, { value: z, i18n: a, mayRead: et, mayWrite: S, enabledProviders: Q, onEdit: () => ve(!0) }) : null
    ] }),
    /* @__PURE__ */ l.jsx(JR, { item: I, check: X, i18n: a, mayEdit: Y, onClose: () => O(void 0), onEdit: (ee) => {
      O(void 0), P(ee);
    } }),
    /* @__PURE__ */ l.jsx(WR, { open: q !== void 0, provider: q ?? null, roles: H, i18n: a, onOpenChange: (ee) => {
      ee || P(void 0);
    }, onSave: re }),
    /* @__PURE__ */ l.jsx(tA, { open: F, i18n: a, onOpenChange: ne, onSave: ge }),
    /* @__PURE__ */ l.jsx(iA, { open: de, value: z, enabledProviders: Q, i18n: a, onOpenChange: ve, onSave: Te }),
    /* @__PURE__ */ l.jsx(Un, { open: oe !== void 0, children: /* @__PURE__ */ l.jsx(Ln, { title: a.text("ssoVerifyDomainTitle"), description: a.text("ssoVerifyDomainDescription", { domain: (oe == null ? void 0 : oe.domain) ?? "" }), children: /* @__PURE__ */ l.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ l.jsx(In, { asChild: !0, children: /* @__PURE__ */ l.jsx(G, { onClick: () => Se(void 0), children: a.text("cancel") }) }),
      /* @__PURE__ */ l.jsx(Ra, { asChild: !0, children: /* @__PURE__ */ l.jsx(G, { variant: "primary", onClick: () => void _e(), children: a.text("ssoVerifyNow") }) })
    ] }) }) })
  ] });
}
function XR({ items: i, i18n: a, mayRead: s, maySetup: o, onAdd: d, onSelect: f }) {
  const m = g.useMemo(() => [
    { accessorKey: "label", header: a.text("ssoProvider"), cell: ({ row: y }) => /* @__PURE__ */ l.jsxs("span", { className: "pi-provider-name", children: [
      /* @__PURE__ */ l.jsx("i", { "aria-hidden": "true", children: /* @__PURE__ */ l.jsx(sm, { size: 15 }) }),
      /* @__PURE__ */ l.jsxs("span", { children: [
        /* @__PURE__ */ l.jsx("strong", { children: y.original.label }),
        /* @__PURE__ */ l.jsx("small", { children: y.original.key })
      ] })
    ] }) },
    { accessorKey: "type", header: a.text("ssoProtocol"), cell: ({ row: y }) => /* @__PURE__ */ l.jsx(It, { tone: "neutral", children: y.original.type.toUpperCase() }) },
    { accessorKey: "issuer", header: a.text("ssoIssuer"), cell: ({ getValue: y }) => /* @__PURE__ */ l.jsx("code", { className: "pi-code pi-sso-url", children: String(y()) }) },
    { id: "jit", header: a.text("ssoJIT"), cell: ({ row: y }) => y.original.autoCreateUsers ? a.text("yes") : a.text("no") },
    { id: "status", header: a.text("status"), cell: ({ row: y }) => /* @__PURE__ */ l.jsx(It, { tone: y.original.enabled ? "success" : "warning", children: a.text(y.original.enabled ? "ssoEnabled" : "ssoNeedsAttention") }) },
    { id: "actions", header: () => /* @__PURE__ */ l.jsx("span", { className: "pi-sr-only", children: a.text("actions") }), cell: ({ row: y }) => /* @__PURE__ */ l.jsx(G, { className: "pi-row-action", variant: "ghost", "aria-label": `${a.text("ssoProviderDetails")}: ${y.original.label}`, onClick: (b) => {
      b.stopPropagation(), f(y.original);
    }, children: /* @__PURE__ */ l.jsx(bs, { size: 18 }) }) }
  ], [a, f]), h = or({ data: i, columns: m, getCoreRowModel: lr() });
  return s ? /* @__PURE__ */ l.jsxs(l.Fragment, { children: [
    /* @__PURE__ */ l.jsxs("div", { className: "pi-sso-section-heading", children: [
      /* @__PURE__ */ l.jsxs("div", { children: [
        /* @__PURE__ */ l.jsx("h2", { children: a.text("ssoTabProviders") }),
        /* @__PURE__ */ l.jsx("p", { children: a.text("ssoProvidersHelp") })
      ] }),
      /* @__PURE__ */ l.jsxs(G, { variant: "primary", disabled: !o, onClick: d, children: [
        /* @__PURE__ */ l.jsx(Bi, { size: 17 }),
        a.text("ssoAddProvider")
      ] })
    ] }),
    i.length === 0 ? /* @__PURE__ */ l.jsx(_a, { title: a.text("ssoProvidersEmptyTitle"), body: a.text("ssoProvidersEmptyBody"), action: o ? /* @__PURE__ */ l.jsx(G, { variant: "primary", onClick: d, children: a.text("ssoAddProvider") }) : void 0 }) : /* @__PURE__ */ l.jsxs("div", { className: "pi-table-region", children: [
      /* @__PURE__ */ l.jsxs("table", { className: "pi-table", children: [
        /* @__PURE__ */ l.jsx("thead", { children: h.getHeaderGroups().map((y) => /* @__PURE__ */ l.jsx("tr", { children: y.headers.map((b) => /* @__PURE__ */ l.jsx("th", { children: ii(b.column.columnDef.header, b.getContext()) }, b.id)) }, y.id)) }),
        /* @__PURE__ */ l.jsx("tbody", { children: h.getRowModel().rows.map((y) => /* @__PURE__ */ l.jsx("tr", { tabIndex: 0, onClick: () => f(y.original), onKeyDown: (b) => {
          b.key === "Enter" && f(y.original);
        }, children: y.getVisibleCells().map((b) => /* @__PURE__ */ l.jsx("td", { children: ii(b.column.columnDef.cell, b.getContext()) }, b.id)) }, y.original.key)) })
      ] }),
      /* @__PURE__ */ l.jsx("div", { className: "pi-mobile-list", children: i.map((y) => /* @__PURE__ */ l.jsxs(G, { variant: "ghost", className: "pi-mobile-card", onClick: () => f(y), children: [
        /* @__PURE__ */ l.jsxs("span", { children: [
          /* @__PURE__ */ l.jsx("strong", { children: y.label }),
          /* @__PURE__ */ l.jsx(It, { tone: y.enabled ? "success" : "warning", children: a.text(y.enabled ? "ssoEnabled" : "ssoNeedsAttention") })
        ] }),
        /* @__PURE__ */ l.jsxs("small", { children: [
          y.type.toUpperCase(),
          " · ",
          y.key
        ] }),
        /* @__PURE__ */ l.jsx("small", { children: y.issuer })
      ] }, y.key)) })
    ] })
  ] }) : /* @__PURE__ */ l.jsx(_a, { title: a.text("ssoProvidersForbidden"), tone: "error" });
}
function ZR({ items: i, i18n: a, mayRead: s, mayCreate: o, mayVerify: d, onCreate: f, onVerify: m }) {
  return s ? /* @__PURE__ */ l.jsxs(l.Fragment, { children: [
    /* @__PURE__ */ l.jsxs("div", { className: "pi-sso-section-heading", children: [
      /* @__PURE__ */ l.jsxs("div", { children: [
        /* @__PURE__ */ l.jsx("h2", { children: a.text("ssoTabDomains") }),
        /* @__PURE__ */ l.jsx("p", { children: a.text("ssoDomainsHelp") })
      ] }),
      /* @__PURE__ */ l.jsxs(G, { variant: "primary", disabled: !o, onClick: f, children: [
        /* @__PURE__ */ l.jsx(Bi, { size: 17 }),
        a.text("ssoAddDomain")
      ] })
    ] }),
    i.length === 0 ? /* @__PURE__ */ l.jsx(_a, { title: a.text("ssoDomainsEmptyTitle"), body: a.text("ssoDomainsEmptyBody") }) : /* @__PURE__ */ l.jsx("div", { className: "pi-domain-grid", children: i.map((h) => /* @__PURE__ */ l.jsxs("article", { className: "pi-domain-card", children: [
      /* @__PURE__ */ l.jsxs("header", { children: [
        /* @__PURE__ */ l.jsxs("span", { children: [
          /* @__PURE__ */ l.jsx(ij, { size: 17 }),
          /* @__PURE__ */ l.jsx("strong", { children: h.domain })
        ] }),
        /* @__PURE__ */ l.jsx(It, { tone: h.status === "verified" ? "success" : h.status === "expired" ? "danger" : "warning", children: a.text(h.status === "verified" ? "ssoDomainVerifiedStatus" : h.status === "expired" ? "expired" : "ssoDomainPending") })
      ] }),
      /* @__PURE__ */ l.jsxs("dl", { children: [
        /* @__PURE__ */ l.jsxs("div", { children: [
          /* @__PURE__ */ l.jsx("dt", { children: a.text("ssoDNSName") }),
          /* @__PURE__ */ l.jsx("dd", { children: /* @__PURE__ */ l.jsx("code", { children: h.dnsRecordName }) })
        ] }),
        /* @__PURE__ */ l.jsxs("div", { children: [
          /* @__PURE__ */ l.jsx("dt", { children: a.text("ssoDNSValue") }),
          /* @__PURE__ */ l.jsx("dd", { children: /* @__PURE__ */ l.jsx("code", { children: h.dnsRecordValue }) })
        ] }),
        /* @__PURE__ */ l.jsxs("div", { children: [
          /* @__PURE__ */ l.jsx("dt", { children: a.text("updated") }),
          /* @__PURE__ */ l.jsx("dd", { children: aA(h.updatedAt, a) })
        ] })
      ] }),
      h.status !== "verified" && d ? /* @__PURE__ */ l.jsx(G, { onClick: () => m(h), children: a.text("ssoVerifyNow") }) : null
    ] }, h.domainId)) })
  ] }) : /* @__PURE__ */ l.jsx(_a, { title: a.text("ssoDomainsForbidden"), tone: "error" });
}
function QR({ value: i, i18n: a, mayRead: s, mayWrite: o, enabledProviders: d, onEdit: f }) {
  return !s || !i ? /* @__PURE__ */ l.jsx(_a, { title: a.text("ssoPolicyForbidden"), tone: "error" }) : /* @__PURE__ */ l.jsxs(l.Fragment, { children: [
    /* @__PURE__ */ l.jsxs("div", { className: "pi-sso-section-heading", children: [
      /* @__PURE__ */ l.jsxs("div", { children: [
        /* @__PURE__ */ l.jsx("h2", { children: a.text("ssoTabPolicy") }),
        /* @__PURE__ */ l.jsx("p", { children: a.text("ssoPolicyHelp") })
      ] }),
      /* @__PURE__ */ l.jsx(G, { variant: "primary", disabled: !o, onClick: f, children: a.text("ssoEditPolicy") })
    ] }),
    /* @__PURE__ */ l.jsxs("div", { className: "pi-policy-summary", children: [
      /* @__PURE__ */ l.jsxs("article", { children: [
        /* @__PURE__ */ l.jsx(Ss, { size: 19 }),
        /* @__PURE__ */ l.jsxs("div", { children: [
          /* @__PURE__ */ l.jsx("span", { children: a.text("ssoLocalPassword") }),
          /* @__PURE__ */ l.jsx("strong", { children: a.text(i.localPasswordEnabled ? "ssoAllowed" : "ssoBlocked") }),
          /* @__PURE__ */ l.jsx("small", { children: a.text("ssoLocalPasswordHelp") })
        ] })
      ] }),
      /* @__PURE__ */ l.jsxs("article", { children: [
        /* @__PURE__ */ l.jsx($t, { size: 19 }),
        /* @__PURE__ */ l.jsxs("div", { children: [
          /* @__PURE__ */ l.jsx("span", { children: a.text("ssoMFAWhenEnrolled") }),
          /* @__PURE__ */ l.jsx("strong", { children: a.text(i.requireMFAWhenEnrolled ? "ssoRequired" : "ssoOptional") }),
          /* @__PURE__ */ l.jsx("small", { children: a.text("ssoMFAHelp") })
        ] })
      ] }),
      /* @__PURE__ */ l.jsxs("article", { children: [
        /* @__PURE__ */ l.jsx(sm, { size: 19 }),
        /* @__PURE__ */ l.jsxs("div", { children: [
          /* @__PURE__ */ l.jsx("span", { children: a.text("ssoEnabledProviders") }),
          /* @__PURE__ */ l.jsx("strong", { children: d }),
          /* @__PURE__ */ l.jsx("small", { children: a.text("ssoRevision", { revision: i.revision }) })
        ] })
      ] })
    ] })
  ] });
}
function JR({ item: i, check: a, i18n: s, mayEdit: o, onClose: d, onEdit: f }) {
  return /* @__PURE__ */ l.jsx(ot, { open: i !== void 0, onOpenChange: (m) => {
    m || d();
  }, children: /* @__PURE__ */ l.jsx(ft, { kind: "drawer", title: (i == null ? void 0 : i.label) ?? "", description: i == null ? void 0 : i.key, closeLabel: s.text("close"), children: /* @__PURE__ */ l.jsxs("div", { className: "pi-sso-drawer", children: [
    /* @__PURE__ */ l.jsxs("div", { className: "pi-detail-grid", children: [
      /* @__PURE__ */ l.jsx(er, { label: s.text("ssoProtocol"), value: i == null ? void 0 : i.type.toUpperCase() }),
      /* @__PURE__ */ l.jsx(er, { label: s.text("status"), value: s.text(i != null && i.enabled ? "ssoEnabled" : "ssoNeedsAttention") }),
      /* @__PURE__ */ l.jsx(er, { label: s.text("ssoIssuer"), value: i == null ? void 0 : i.issuer, code: !0 }),
      /* @__PURE__ */ l.jsx(er, { label: s.text("ssoClientID"), value: i == null ? void 0 : i.clientID, code: !0 }),
      /* @__PURE__ */ l.jsx(er, { label: s.text("ssoClientSecret"), value: s.text(i != null && i.secretConfigured ? "ssoConfiguredSecret" : "ssoNoSecret") }),
      /* @__PURE__ */ l.jsx(er, { label: s.text("ssoCallbackURL"), value: i == null ? void 0 : i.redirectURL, code: !0 }),
      /* @__PURE__ */ l.jsx(er, { label: s.text("ssoDefaultRole"), value: (i == null ? void 0 : i.defaultRoleKey) || s.text("ssoNoDefaultRole") })
    ] }),
    /* @__PURE__ */ l.jsxs("section", { className: "pi-detail-section", children: [
      /* @__PURE__ */ l.jsx("h3", { children: s.text("ssoCheckStatus") }),
      a ? /* @__PURE__ */ l.jsxs(l.Fragment, { children: [
        /* @__PURE__ */ l.jsx(It, { tone: a.enabled ? "success" : "warning", children: nA(a.status, s) }),
        /* @__PURE__ */ l.jsx("ul", { className: "pi-check-list", children: a.checks.map((m) => /* @__PURE__ */ l.jsxs("li", { "data-ok": m.ok, children: [
          m.ok ? /* @__PURE__ */ l.jsx(cr, { size: 15 }) : /* @__PURE__ */ l.jsx(st, { size: 15 }),
          m.label
        ] }, m.key)) })
      ] }) : /* @__PURE__ */ l.jsx("p", { className: "pi-muted", children: s.text("ssoCheckUnavailable") })
    ] }),
    /* @__PURE__ */ l.jsxs("section", { className: "pi-detail-section", children: [
      /* @__PURE__ */ l.jsx("h3", { children: s.text("ssoClaimMappings") }),
      i != null && i.roleMappings.length ? /* @__PURE__ */ l.jsx("div", { className: "pi-mapping-list", children: i.roleMappings.map((m, h) => /* @__PURE__ */ l.jsxs("code", { children: [
        m.claim,
        " = ",
        m.match,
        " → ",
        m.roleKey
      ] }, `${m.claim}-${h}`)) }) : /* @__PURE__ */ l.jsx("p", { className: "pi-muted", children: s.text("ssoNoMappings") })
    ] }),
    /* @__PURE__ */ l.jsx("div", { className: "pi-dialog-actions", children: /* @__PURE__ */ l.jsx(G, { variant: "primary", disabled: !i || !o, onClick: () => i && f(i), children: s.text("ssoEditProvider") }) })
  ] }) }) });
}
function WR({ open: i, provider: a, roles: s, i18n: o, onOpenChange: d, onSave: f }) {
  const [m, h] = g.useState(0), [y, b] = g.useState(() => rb(a)), [_, x] = g.useState(""), [C, R] = g.useState(!1), [z, w] = g.useState("");
  g.useEffect(() => {
    i ? (h(0), b(rb(a)), x(""), w("")) : x("");
  }, [i, a]);
  const H = () => {
    const I = lb(y, _, a !== null, m);
    if (I) {
      w(o.text(I));
      return;
    }
    w(""), h((O) => Math.min(2, O + 1));
  }, A = async (I) => {
    I.preventDefault();
    const O = lb(y, _, a !== null, 2);
    if (O) {
      w(o.text(O));
      return;
    }
    R(!0), w("");
    try {
      await f({ ...y, ..._ ? { secret: _ } : {} }), x("");
    } catch (X) {
      w(Pl(X instanceof ye ? X : new ye(0, "network_error"), o));
    } finally {
      R(!1);
    }
  };
  return /* @__PURE__ */ l.jsx(ot, { open: i, onOpenChange: d, children: /* @__PURE__ */ l.jsxs(ft, { kind: "wide", title: o.text(a ? "ssoEditProviderTitle" : "ssoAddProviderTitle"), description: o.text("ssoDialogDescription"), closeLabel: o.text("close"), children: [
    /* @__PURE__ */ l.jsx("div", { className: "pi-stepper", children: ["ssoStepIdentity", "ssoStepConnection", "ssoStepAccess"].map((I, O) => /* @__PURE__ */ l.jsxs("span", { "data-active": O === m, "data-complete": O < m, children: [
      /* @__PURE__ */ l.jsx("i", { children: O + 1 }),
      o.text(I)
    ] }, I)) }),
    /* @__PURE__ */ l.jsxs("form", { className: "pi-form", onSubmit: (I) => void A(I), children: [
      m === 0 ? /* @__PURE__ */ l.jsxs("div", { className: "pi-form-grid", children: [
        /* @__PURE__ */ l.jsx(me, { label: o.text("ssoProviderKey"), help: o.text("ssoProviderKeyHelp"), htmlFor: "sso-key", children: /* @__PURE__ */ l.jsx(De, { id: "sso-key", disabled: a !== null, value: y.key, onChange: (I) => b({ ...y, key: I.target.value.toLowerCase() }) }) }),
        /* @__PURE__ */ l.jsx(me, { label: o.text("ssoProviderName"), htmlFor: "sso-label", children: /* @__PURE__ */ l.jsx(De, { id: "sso-label", value: y.label, onChange: (I) => b({ ...y, label: I.target.value }) }) }),
        /* @__PURE__ */ l.jsx(me, { label: o.text("ssoProtocol"), htmlFor: "sso-type", children: /* @__PURE__ */ l.jsxs(dt, { id: "sso-type", disabled: a !== null, value: y.type, onChange: (I) => b({ ...y, type: I.target.value }), children: [
          /* @__PURE__ */ l.jsx("option", { value: "oidc", children: "OIDC" }),
          /* @__PURE__ */ l.jsx("option", { value: "saml", children: "SAML 2.0" })
        ] }) })
      ] }) : null,
      m === 1 ? /* @__PURE__ */ l.jsxs("div", { className: "pi-form-grid", children: [
        /* @__PURE__ */ l.jsx(me, { label: o.text("ssoIssuer"), htmlFor: "sso-issuer", children: /* @__PURE__ */ l.jsx(De, { id: "sso-issuer", type: "url", value: y.issuer, onChange: (I) => b({ ...y, issuer: I.target.value }) }) }),
        /* @__PURE__ */ l.jsx(me, { label: o.text("ssoAuthorizationURL"), htmlFor: "sso-auth", children: /* @__PURE__ */ l.jsx(De, { id: "sso-auth", type: "url", value: y.authorizationURL, onChange: (I) => b({ ...y, authorizationURL: I.target.value }) }) }),
        y.type === "oidc" ? /* @__PURE__ */ l.jsxs(l.Fragment, { children: [
          /* @__PURE__ */ l.jsx(me, { label: o.text("ssoTokenURL"), htmlFor: "sso-token", children: /* @__PURE__ */ l.jsx(De, { id: "sso-token", type: "url", value: y.tokenURL ?? "", onChange: (I) => b({ ...y, tokenURL: I.target.value }) }) }),
          /* @__PURE__ */ l.jsx(me, { label: o.text("ssoUserInfoURL"), htmlFor: "sso-userinfo", children: /* @__PURE__ */ l.jsx(De, { id: "sso-userinfo", type: "url", value: y.userInfoURL ?? "", onChange: (I) => b({ ...y, userInfoURL: I.target.value }) }) })
        ] }) : null,
        /* @__PURE__ */ l.jsx(me, { label: o.text("ssoClientID"), htmlFor: "sso-client", children: /* @__PURE__ */ l.jsx(De, { id: "sso-client", value: y.clientID, onChange: (I) => b({ ...y, clientID: I.target.value }) }) }),
        /* @__PURE__ */ l.jsx(me, { label: o.text(y.type === "saml" ? "ssoCertificate" : "ssoClientSecret"), help: o.text(y.type === "saml" ? "ssoCertificateHelp" : "ssoSecretReplaceHelp"), htmlFor: "sso-secret", children: y.type === "saml" ? /* @__PURE__ */ l.jsx(xs, { id: "sso-secret", value: _, onChange: (I) => x(I.target.value) }) : /* @__PURE__ */ l.jsx(De, { id: "sso-secret", type: "password", autoComplete: "new-password", value: _, onChange: (I) => x(I.target.value) }) }),
        /* @__PURE__ */ l.jsx(me, { label: o.text("ssoCallbackURL"), help: o.text("ssoCallbackFixedHelp"), htmlFor: "sso-callback", children: /* @__PURE__ */ l.jsx(De, { id: "sso-callback", readOnly: !0, value: y.redirectURL }) }),
        y.type === "oidc" ? /* @__PURE__ */ l.jsx(me, { label: o.text("ssoScope"), htmlFor: "sso-scope", children: /* @__PURE__ */ l.jsx(De, { id: "sso-scope", value: y.scope ?? "", onChange: (I) => b({ ...y, scope: I.target.value }) }) }) : null
      ] }) : null,
      m === 2 ? /* @__PURE__ */ l.jsxs("div", { className: "pi-sso-access-step", children: [
        /* @__PURE__ */ l.jsxs("label", { className: "pi-toggle-card", children: [
          /* @__PURE__ */ l.jsx(Pp, { checked: y.autoCreateUsers, onChange: (I) => b({ ...y, autoCreateUsers: I.target.checked }) }),
          /* @__PURE__ */ l.jsxs("span", { children: [
            /* @__PURE__ */ l.jsx("strong", { children: o.text("ssoJITLabel") }),
            /* @__PURE__ */ l.jsx("small", { children: o.text("ssoJITHelp") })
          ] })
        ] }),
        /* @__PURE__ */ l.jsx(me, { label: o.text("ssoDefaultRole"), htmlFor: "sso-role", children: /* @__PURE__ */ l.jsxs(dt, { id: "sso-role", value: y.defaultRoleKey ?? "", onChange: (I) => b({ ...y, defaultRoleKey: I.target.value }), children: [
          /* @__PURE__ */ l.jsx("option", { value: "", children: o.text("ssoNoDefaultRole") }),
          s.map((I) => /* @__PURE__ */ l.jsx("option", { value: I.key, children: I.label }, I.roleId))
        ] }) }),
        /* @__PURE__ */ l.jsxs("section", { className: "pi-structured-list", children: [
          /* @__PURE__ */ l.jsxs("div", { className: "pi-section-heading", children: [
            /* @__PURE__ */ l.jsxs("div", { children: [
              /* @__PURE__ */ l.jsx("strong", { children: o.text("ssoClaimMappings") }),
              /* @__PURE__ */ l.jsx("p", { children: o.text("ssoClaimMappingsHelp") })
            ] }),
            /* @__PURE__ */ l.jsxs(G, { type: "button", disabled: y.roleMappings.length >= 64, onClick: () => b({ ...y, roleMappings: [...y.roleMappings, { claim: "", match: "", roleKey: "" }] }), children: [
              /* @__PURE__ */ l.jsx(Bi, { size: 15 }),
              o.text("ssoAddMapping")
            ] })
          ] }),
          y.roleMappings.length === 0 ? /* @__PURE__ */ l.jsx("p", { className: "pi-muted", children: o.text("ssoNoMappings") }) : y.roleMappings.map((I, O) => /* @__PURE__ */ l.jsx(eA, { value: I, roles: s, i18n: o, onChange: (X) => b({ ...y, roleMappings: y.roleMappings.map((T, q) => q === O ? X : T) }), onRemove: () => b({ ...y, roleMappings: y.roleMappings.filter((X, T) => T !== O) }) }, O))
        ] })
      ] }) : null,
      z ? /* @__PURE__ */ l.jsxs("div", { className: "pi-inline-error", role: "alert", children: [
        /* @__PURE__ */ l.jsx(st, { size: 16 }),
        z
      ] }) : null,
      /* @__PURE__ */ l.jsxs("div", { className: "pi-dialog-actions", children: [
        /* @__PURE__ */ l.jsx(G, { type: "button", onClick: () => m === 0 ? d(!1) : h((I) => I - 1), children: o.text(m === 0 ? "cancel" : "ssoBack") }),
        m < 2 ? /* @__PURE__ */ l.jsx(G, { type: "button", variant: "primary", onClick: H, children: o.text("ssoNext") }) : /* @__PURE__ */ l.jsx(G, { type: "submit", variant: "primary", disabled: C, children: o.text(C ? "ssoSaving" : "ssoSave") })
      ] })
    ] })
  ] }) });
}
function eA({ value: i, roles: a, i18n: s, onChange: o, onRemove: d }) {
  return /* @__PURE__ */ l.jsxs("div", { className: "pi-sso-mapping-row", children: [
    /* @__PURE__ */ l.jsx(De, { "aria-label": s.text("ssoClaim"), placeholder: s.text("ssoClaim"), value: i.claim, onChange: (f) => o({ ...i, claim: f.target.value }) }),
    /* @__PURE__ */ l.jsx(De, { "aria-label": s.text("ssoMatch"), placeholder: s.text("ssoMatch"), value: i.match, onChange: (f) => o({ ...i, match: f.target.value }) }),
    /* @__PURE__ */ l.jsxs(dt, { "aria-label": s.text("ssoRole"), value: i.roleKey, onChange: (f) => o({ ...i, roleKey: f.target.value }), children: [
      /* @__PURE__ */ l.jsx("option", { value: "", children: s.text("ssoRole") }),
      a.map((f) => /* @__PURE__ */ l.jsx("option", { value: f.key, children: f.label }, f.roleId))
    ] }),
    /* @__PURE__ */ l.jsx(G, { type: "button", variant: "ghost", "aria-label": s.text("ssoRemoveMapping"), onClick: d, children: "×" })
  ] });
}
function tA({ open: i, i18n: a, onOpenChange: s, onSave: o }) {
  const [d, f] = g.useState(""), [m, h] = g.useState(!1), [y, b] = g.useState("");
  g.useEffect(() => {
    i && (f(""), b(""));
  }, [i]);
  const _ = async (x) => {
    if (x.preventDefault(), !/^[^\s/@:*\[\]<>]+\.[^\s/@:*\[\]<>]+$/.test(d)) {
      b(a.text("ssoDomainInvalid"));
      return;
    }
    h(!0);
    try {
      await o(d);
    } catch (C) {
      b(Pl(C instanceof ye ? C : new ye(0, "network_error"), a));
    } finally {
      h(!1);
    }
  };
  return /* @__PURE__ */ l.jsx(ot, { open: i, onOpenChange: s, children: /* @__PURE__ */ l.jsx(ft, { title: a.text("ssoAddDomainTitle"), description: a.text("ssoAddDomainDescription"), closeLabel: a.text("close"), children: /* @__PURE__ */ l.jsxs("form", { className: "pi-form", onSubmit: (x) => void _(x), children: [
    /* @__PURE__ */ l.jsx(me, { label: a.text("ssoDomain"), help: a.text("ssoDomainHelp"), error: y || void 0, htmlFor: "sso-domain", children: /* @__PURE__ */ l.jsx(De, { id: "sso-domain", autoComplete: "off", value: d, onChange: (x) => f(x.target.value.toLowerCase()) }) }),
    /* @__PURE__ */ l.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ l.jsx(G, { type: "button", onClick: () => s(!1), children: a.text("cancel") }),
      /* @__PURE__ */ l.jsx(G, { type: "submit", variant: "primary", disabled: m, children: a.text(m ? "ssoSaving" : "ssoCreateChallenge") })
    ] })
  ] }) }) });
}
function iA({ open: i, value: a, enabledProviders: s, i18n: o, onOpenChange: d, onSave: f }) {
  const [m, h] = g.useState(!0), [y, b] = g.useState(!1), [_, x] = g.useState(!1), [C, R] = g.useState("");
  g.useEffect(() => {
    i && a && (h(a.localPasswordEnabled), b(a.requireMFAWhenEnrolled), R(""));
  }, [i, a]);
  const z = async (w) => {
    if (w.preventDefault(), !!a) {
      if (!m && s === 0) {
        R(o.text("ssoPolicyLockout"));
        return;
      }
      x(!0);
      try {
        await f({ ...a, localPasswordEnabled: m, requireMFAWhenEnrolled: y });
      } catch (H) {
        R(Pl(H instanceof ye ? H : new ye(0, "network_error"), o));
      } finally {
        x(!1);
      }
    }
  };
  return /* @__PURE__ */ l.jsx(ot, { open: i, onOpenChange: d, children: /* @__PURE__ */ l.jsx(ft, { title: o.text("ssoEditPolicyTitle"), description: o.text("ssoEditPolicyDescription"), closeLabel: o.text("close"), children: /* @__PURE__ */ l.jsxs("form", { className: "pi-form", onSubmit: (w) => void z(w), children: [
    /* @__PURE__ */ l.jsxs("label", { className: "pi-toggle-card", children: [
      /* @__PURE__ */ l.jsx(Pp, { checked: m, onChange: (w) => h(w.target.checked) }),
      /* @__PURE__ */ l.jsxs("span", { children: [
        /* @__PURE__ */ l.jsx("strong", { children: o.text("ssoLocalPassword") }),
        /* @__PURE__ */ l.jsx("small", { children: o.text("ssoLocalPasswordHelp") })
      ] })
    ] }),
    /* @__PURE__ */ l.jsxs("label", { className: "pi-toggle-card", children: [
      /* @__PURE__ */ l.jsx(Pp, { checked: y, onChange: (w) => b(w.target.checked) }),
      /* @__PURE__ */ l.jsxs("span", { children: [
        /* @__PURE__ */ l.jsx("strong", { children: o.text("ssoMFAWhenEnrolled") }),
        /* @__PURE__ */ l.jsx("small", { children: o.text("ssoMFAHelp") })
      ] })
    ] }),
    /* @__PURE__ */ l.jsxs("p", { className: "pi-warning", children: [
      /* @__PURE__ */ l.jsx(st, { size: 16 }),
      o.text("ssoPolicyWarning")
    ] }),
    C ? /* @__PURE__ */ l.jsx("div", { className: "pi-inline-error", children: C }) : null,
    /* @__PURE__ */ l.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ l.jsx(G, { type: "button", onClick: () => d(!1), children: o.text("cancel") }),
      /* @__PURE__ */ l.jsx(G, { type: "submit", variant: "primary", disabled: _, children: o.text(_ ? "ssoSaving" : "ssoPublishPolicy") })
    ] })
  ] }) }) });
}
function er({ label: i, value: a, code: s }) {
  return /* @__PURE__ */ l.jsxs("div", { children: [
    /* @__PURE__ */ l.jsx("dt", { children: i }),
    /* @__PURE__ */ l.jsx("dd", { children: s ? /* @__PURE__ */ l.jsx("code", { children: a || "—" }) : a || "—" })
  ] });
}
function _a({ title: i, body: a, tone: s = "empty", action: o }) {
  return /* @__PURE__ */ l.jsxs("div", { className: `pi-state pi-state--${s}`, children: [
    /* @__PURE__ */ l.jsx("strong", { children: i }),
    a ? /* @__PURE__ */ l.jsx("p", { children: a }) : null,
    o
  ] });
}
function nA(i, a) {
  const s = { configured: "ssoCheckConfigured", configured_manual_provider_review_required: "ssoCheckReview", blocked_missing_configuration: "ssoCheckBlocked", remote_check_failed: "ssoCheckFailed", provider_adapter_unavailable: "ssoCheckFailed" };
  return a.text(s[i] ?? "ssoNeedsAttention");
}
function rb(i) {
  return i ? { key: i.key, label: i.label, type: i.type, issuer: i.issuer, authorizationURL: i.authorizationURL, tokenURL: i.tokenURL, userInfoURL: i.userInfoURL, clientID: i.clientID, redirectURL: sb(), scope: i.scope || "openid profile email", autoCreateUsers: i.autoCreateUsers, defaultRoleKey: i.defaultRoleKey, roleMappings: i.roleMappings.map((a) => ({ ...a })) } : { key: "", label: "", type: "oidc", issuer: "", authorizationURL: "", tokenURL: "", userInfoURL: "", clientID: "", redirectURL: sb(), scope: "openid profile email", autoCreateUsers: !1, defaultRoleKey: "", roleMappings: [] };
}
function sb() {
  return `${window.location.origin}/auth/callback`;
}
function kc(i) {
  try {
    const a = new URL(i);
    return a.protocol === "https:" && !!a.hostname && !a.username && !a.password && !a.hash;
  } catch {
    return !1;
  }
}
function lb(i, a, s, o) {
  if ((o === 0 || o === 2) && (!/^[a-z][a-z0-9_-]{1,63}$/.test(i.key) || !Hc(i.label, 1, 120))) return "ssoProviderInvalid";
  if ((o === 1 || o === 2) && (!kc(i.issuer) || !kc(i.authorizationURL) || !Hc(i.clientID, 1, 512) || !s && !a || i.type === "oidc" && (!kc(i.tokenURL ?? "") || i.userInfoURL && !kc(i.userInfoURL) || !/^[A-Za-z0-9._:/-]+(?: [A-Za-z0-9._:/-]+)*$/.test(i.scope ?? "")))) return "ssoConnectionInvalid";
  if (o === 2 && (i.roleMappings.some((d) => !Hc(d.claim, 1, 512) || !Hc(d.match, 1, 512) || !/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(d.roleKey)) || i.autoCreateUsers && !i.defaultRoleKey && i.roleMappings.length === 0)) return "ssoAccessInvalid";
}
function Hc(i, a, s) {
  return i.trim().length >= a && i.length <= s && !/[\u0000\r\n<>]/.test(i);
}
function aA(i, a) {
  if (!i) return "—";
  const s = Date.parse(i);
  return Number.isFinite(s) ? a.date(s) : "—";
}
function Pl(i, a) {
  return i ? i.status === 401 ? a.text("memberSessionExpired") : i.status === 403 ? a.text("ssoForbidden") : i.status === 409 || i.status === 412 ? a.text("ssoConflict") : a.text("ssoGenericError") : a.text("ssoGenericError");
}
const rA = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/, sA = /^[A-Za-z0-9_-]{43}$/, lA = /(?:PRIVATE[\s_-]*KEY|BEGIN[\s_-]|OPENSSH|PKCS\s*#?8)/i;
function oA(i) {
  return rA.test(i.trim());
}
function cA(i) {
  const a = i.trim();
  if (!a) return "required";
  if (lA.test(a) || a.includes("=") || /\s/.test(a)) return "private";
  if (!sA.test(a)) return "invalid";
  try {
    const s = a.replaceAll("-", "+").replaceAll("_", "/") + "=";
    if (atob(s).length !== 32) return "invalid";
  } catch {
    return "invalid";
  }
}
function eS(i) {
  const a = i.trim();
  return a.length >= 3 && a.length <= 512 && !/[\u0000\r\n<>&]/.test(a);
}
function uA(i, a = Date.now()) {
  if (!i) return;
  const s = new Date(i).getTime();
  return Number.isFinite(s) && s > a ? s : Number.NaN;
}
function tS(i) {
  return `${i}:${crypto.randomUUID()}`;
}
function dA({ host: i }) {
  const a = g.useMemo(() => dr(i.locale), [i.locale]), s = g.useMemo(() => new dj(i), [i]), o = i.hasCapability(np.read), d = i.hasCapability(np.create), f = i.hasCapability(np.revoke), [m, h] = g.useState("loading"), [y, b] = g.useState(), [_, x] = g.useState([]), [C, R] = g.useState(), [z, w] = g.useState([void 0]), [H, A] = g.useState(0), [I, O] = g.useState(""), [X, T] = g.useState("all"), [q, P] = g.useState(), [F, ne] = g.useState(!1), [de, ve] = g.useState(), [oe, Se] = g.useState(), [Ee, we] = g.useState(), J = g.useRef(0), D = g.useRef(null), Y = g.useRef(null), le = g.useRef(null), pe = g.useRef(null), Oe = g.useCallback(async (te) => {
    const ae = ++J.current;
    if (h("loading"), b(void 0), x([]), R(void 0), !o) {
      h("denied");
      return;
    }
    try {
      const tt = await s.list(te);
      if (J.current !== ae) return;
      x(tt.items), R(tt.nextCursor), h("ready");
    } catch (tt) {
      if (J.current !== ae) return;
      const Lt = tt instanceof ye ? tt : new ye(0, "network_error");
      b(Lt), h(Lt.status === 403 ? "denied" : "error");
    }
  }, [s, o]);
  g.useEffect(() => {
    Oe(z[H]);
  }, [z, Oe, H]);
  const He = g.useMemo(() => {
    const te = I.trim().toLocaleLowerCase(a.locale);
    return _.filter((ae) => {
      const tt = rS(ae);
      return X !== "all" && tt !== X ? !1 : te ? [ae.applicationKey, ae.keyId, ae.subjectId, ae.publicKeyThumbprint].some((Lt) => Lt.toLocaleLowerCase(a.locale).includes(te)) : !0;
    });
  }, [a.locale, _, I, X]), et = g.useCallback((te) => {
    document.activeElement instanceof HTMLElement && (Y.current = document.activeElement), ve(te), ne(!0);
  }, []), S = (te) => {
    ne(te), te || Ic(Y.current, D.current);
  }, V = g.useCallback((te, ae) => {
    le.current = ae, P(te);
  }, []), Q = () => {
    P(void 0), Ic(le.current, D.current);
  }, re = (te) => {
    pe.current = le.current, Se(te), P(void 0);
  }, ge = () => {
    Se(void 0), Ic(pe.current, D.current);
  }, _e = g.useCallback(() => {
    we(void 0), Oe(z[H]);
  }, [z, Oe, H]), Te = g.useMemo(() => [
    bp("applicationKey", a.text("application")),
    bp("keyId", a.text("keyId")),
    bp("subjectId", a.text("subject")),
    {
      id: "status",
      header: a.text("status"),
      cell: ({ row: te }) => /* @__PURE__ */ l.jsx(zm, { item: te.original, i18n: a })
    },
    {
      accessorKey: "publicKeyThumbprint",
      header: a.text("fingerprint"),
      cell: ({ getValue: te }) => /* @__PURE__ */ l.jsx("code", { className: "pi-code pi-fingerprint", children: aS(String(te())) })
    },
    {
      id: "expires",
      header: a.text("expires"),
      cell: ({ row: te }) => /* @__PURE__ */ l.jsx("span", { className: "pi-date", children: te.original.expiresAtMillis ? a.date(te.original.expiresAtMillis) : a.text("never") })
    },
    {
      id: "actions",
      header: () => /* @__PURE__ */ l.jsx("span", { className: "pi-sr-only", children: a.text("actions") }),
      enableHiding: !1,
      cell: ({ row: te }) => /* @__PURE__ */ l.jsx(
        G,
        {
          variant: "ghost",
          className: "pi-row-action",
          "aria-label": `${a.text("details")}: ${te.original.keyId}`,
          onClick: (ae) => {
            ae.stopPropagation(), V(te.original, ae.currentTarget);
          },
          children: /* @__PURE__ */ l.jsx(bs, { "aria-hidden": "true", size: 18 })
        }
      )
    }
  ], [a, V]), [ee, ce] = g.useState({ subjectId: !1 }), Ze = or({ data: He, columns: Te, state: { columnVisibility: ee }, onColumnVisibilityChange: ce, getCoreRowModel: lr() }), Dt = _.filter(Nm), W = () => {
    C && (w((te) => [...te.slice(0, H + 1), C]), A((te) => te + 1), P(void 0));
  }, xe = () => {
    H !== 0 && (A((te) => te - 1), P(void 0));
  };
  return /* @__PURE__ */ l.jsxs("main", { className: "pi-page", lang: a.locale, children: [
    /* @__PURE__ */ l.jsxs("header", { className: "pi-page-header", children: [
      /* @__PURE__ */ l.jsxs("div", { children: [
        /* @__PURE__ */ l.jsx("p", { className: "pi-eyebrow", children: "Praxis Identity" }),
        /* @__PURE__ */ l.jsx("h1", { children: a.text("pageTitle") }),
        /* @__PURE__ */ l.jsx("p", { className: "pi-page-description", children: a.text("pageDescription") })
      ] }),
      /* @__PURE__ */ l.jsxs(G, { ref: D, variant: "primary", disabled: !d || Dt.length === 0, onClick: () => et(), title: d ? void 0 : a.text("permissionDeniedAction"), children: [
        /* @__PURE__ */ l.jsx(Ss, { "aria-hidden": "true", size: 17 }),
        a.text("rotateKey")
      ] })
    ] }),
    /* @__PURE__ */ l.jsxs("section", { className: "pi-authority", "aria-labelledby": "pi-authority-title", children: [
      /* @__PURE__ */ l.jsx($t, { "aria-hidden": "true", size: 19 }),
      /* @__PURE__ */ l.jsxs("div", { children: [
        /* @__PURE__ */ l.jsx("h2", { id: "pi-authority-title", children: a.text("authorityTitle") }),
        /* @__PURE__ */ l.jsx("p", { children: a.text("authorityBody") })
      ] }),
      /* @__PURE__ */ l.jsxs("span", { className: "pi-read-only", children: [
        /* @__PURE__ */ l.jsx(ux, { "aria-hidden": "true", size: 14 }),
        a.text("readOnly")
      ] })
    ] }),
    Ee ? /* @__PURE__ */ l.jsxs("div", { className: "pi-notice pi-notice--success", role: "status", children: [
      /* @__PURE__ */ l.jsx(cr, { "aria-hidden": "true", size: 18 }),
      /* @__PURE__ */ l.jsx("span", { children: Ee }),
      /* @__PURE__ */ l.jsx("button", { onClick: () => we(void 0), "aria-label": a.text("close"), children: "×" })
    ] }) : null,
    /* @__PURE__ */ l.jsxs("section", { className: "pi-workspace", "aria-label": a.text("pageTitle"), children: [
      /* @__PURE__ */ l.jsxs("div", { className: "pi-toolbar", children: [
        /* @__PURE__ */ l.jsxs("label", { className: "pi-search", children: [
          /* @__PURE__ */ l.jsx("span", { className: "pi-sr-only", children: a.text("searchLabel") }),
          /* @__PURE__ */ l.jsx(_s, { "aria-hidden": "true", size: 16 }),
          /* @__PURE__ */ l.jsx("input", { value: I, onChange: (te) => O(te.target.value), placeholder: a.text("searchPlaceholder") })
        ] }),
        /* @__PURE__ */ l.jsxs("label", { className: "pi-filter", children: [
          /* @__PURE__ */ l.jsx("span", { children: a.text("statusFilter") }),
          /* @__PURE__ */ l.jsxs(dt, { value: X, onChange: (te) => T(te.target.value), children: [
            /* @__PURE__ */ l.jsx("option", { value: "all", children: a.text("allStatuses") }),
            /* @__PURE__ */ l.jsx("option", { value: "active", children: a.text("active") }),
            /* @__PURE__ */ l.jsx("option", { value: "expired", children: a.text("expired") }),
            /* @__PURE__ */ l.jsx("option", { value: "revoked", children: a.text("revoked") })
          ] })
        ] }),
        /* @__PURE__ */ l.jsxs("details", { className: "pi-columns", children: [
          /* @__PURE__ */ l.jsxs("summary", { children: [
            /* @__PURE__ */ l.jsx(tj, { "aria-hidden": "true", size: 16 }),
            a.text("columns")
          ] }),
          /* @__PURE__ */ l.jsx("div", { className: "pi-columns-menu", children: Ze.getAllLeafColumns().filter((te) => te.getCanHide()).map((te) => /* @__PURE__ */ l.jsxs("label", { children: [
            /* @__PURE__ */ l.jsx("input", { type: "checkbox", checked: te.getIsVisible(), onChange: te.getToggleVisibilityHandler() }),
            hA(te.id, a)
          ] }, te.id)) })
        ] }),
        /* @__PURE__ */ l.jsxs("span", { className: "pi-current-page", children: [
          /* @__PURE__ */ l.jsx(ux, { "aria-hidden": "true", size: 14 }),
          a.text("currentPageOnly")
        ] }),
        /* @__PURE__ */ l.jsxs(G, { variant: "ghost", onClick: _e, disabled: m === "loading", children: [
          /* @__PURE__ */ l.jsx(ur, { "aria-hidden": "true", size: 16 }),
          a.text("refresh")
        ] })
      ] }),
      /* @__PURE__ */ l.jsxs("div", { className: "pi-table-region", "aria-live": "polite", "aria-busy": m === "loading", children: [
        m === "loading" ? /* @__PURE__ */ l.jsx(zl, { kind: "loading", title: a.text("loading") }) : null,
        m === "denied" ? /* @__PURE__ */ l.jsx(zl, { kind: "error", title: a.text("forbidden") }) : null,
        m === "error" ? /* @__PURE__ */ l.jsx(zl, { kind: "error", title: nS(y, a), action: /* @__PURE__ */ l.jsx(G, { onClick: _e, children: a.text("retry") }) }) : null,
        m === "ready" && _.length === 0 ? /* @__PURE__ */ l.jsx(zl, { kind: "empty", title: a.text("emptyTitle"), body: a.text("emptyBody") }) : null,
        m === "ready" && _.length > 0 && He.length === 0 ? /* @__PURE__ */ l.jsx(zl, { kind: "empty", title: a.text("noMatchesTitle"), body: a.text("noMatchesBody") }) : null,
        m === "ready" && He.length > 0 ? /* @__PURE__ */ l.jsxs(l.Fragment, { children: [
          /* @__PURE__ */ l.jsxs("table", { className: "pi-table", children: [
            /* @__PURE__ */ l.jsx("thead", { children: Ze.getHeaderGroups().map((te) => /* @__PURE__ */ l.jsx("tr", { children: te.headers.map((ae) => /* @__PURE__ */ l.jsx("th", { children: ae.isPlaceholder ? null : ii(ae.column.columnDef.header, ae.getContext()) }, ae.id)) }, te.id)) }),
            /* @__PURE__ */ l.jsx("tbody", { children: Ze.getRowModel().rows.map((te) => /* @__PURE__ */ l.jsx("tr", { tabIndex: 0, onClick: (ae) => V(te.original, ae.currentTarget), onKeyDown: (ae) => {
              ae.key === "Enter" && V(te.original, ae.currentTarget);
            }, children: te.getVisibleCells().map((ae) => /* @__PURE__ */ l.jsx("td", { children: ii(ae.column.columnDef.cell, ae.getContext()) }, ae.id)) }, `${te.original.applicationKey}:${te.original.keyId}`)) })
          ] }),
          /* @__PURE__ */ l.jsx("div", { className: "pi-mobile-list", children: He.map((te) => /* @__PURE__ */ l.jsx(gA, { item: te, i18n: a, onOpen: (ae) => V(te, ae) }, `${te.applicationKey}:${te.keyId}`)) })
        ] }) : null
      ] }),
      m === "ready" && _.length > 0 ? /* @__PURE__ */ l.jsxs("footer", { className: "pi-pagination", children: [
        /* @__PURE__ */ l.jsx("span", { children: a.text("visibleCount", { visible: He.length, loaded: _.length }) }),
        /* @__PURE__ */ l.jsxs("div", { children: [
          /* @__PURE__ */ l.jsxs(G, { variant: "secondary", onClick: xe, disabled: H === 0, children: [
            /* @__PURE__ */ l.jsx(nu, { "aria-hidden": "true", size: 16 }),
            a.text("previousPage")
          ] }),
          /* @__PURE__ */ l.jsx("span", { children: a.text("pageNumber", { page: H + 1 }) }),
          /* @__PURE__ */ l.jsxs(G, { variant: "secondary", onClick: W, disabled: !C, children: [
            a.text("nextPage"),
            /* @__PURE__ */ l.jsx(au, { "aria-hidden": "true", size: 16 })
          ] })
        ] })
      ] }) : null
    ] }),
    /* @__PURE__ */ l.jsx(
      fA,
      {
        open: F,
        onOpenChange: S,
        sources: Dt,
        preferred: de,
        client: s,
        i18n: a,
        onCreated: (te) => {
          ne(!1), ve(void 0), P(te), we(a.text("rotateSuccess")), Oe(z[H]);
        }
      }
    ),
    /* @__PURE__ */ l.jsx(
      pA,
      {
        item: q,
        open: !!q,
        onOpenChange: (te) => {
          te || Q();
        },
        onRotate: (te) => {
          P(void 0), et(te);
        },
        onRevoke: re,
        mayCreate: d,
        mayRevoke: f,
        i18n: a
      }
    ),
    /* @__PURE__ */ l.jsx(
      mA,
      {
        target: oe,
        onOpenChange: (te) => {
          te || ge();
        },
        client: s,
        i18n: a,
        onRevoked: () => {
          Se(void 0), we(a.text("revokeSuccess")), Ic(pe.current, D.current), Oe(z[H]);
        }
      }
    )
  ] });
}
function fA({ open: i, onOpenChange: a, sources: s, preferred: o, client: d, i18n: f, onCreated: m }) {
  const h = { sourceKeyId: "", newKeyId: "", publicKey: "", expiresAt: "", reason: "" }, [y, b] = g.useState(h), [_, x] = g.useState({}), [C, R] = g.useState(!1), [z, w] = g.useState(), [H, A] = g.useState("");
  g.useEffect(() => {
    if (!i) return;
    const T = o && s.some((q) => yA(q, o)) ? o : s[0];
    b({ ...h, sourceKeyId: T ? Uc(T) : "" }), x({}), w(void 0), A(tS("rotate"));
  }, [i]);
  const I = s.find((T) => Uc(T) === y.sourceKeyId), O = (T, q) => b((P) => ({ ...P, [T]: q })), X = async (T) => {
    T.preventDefault();
    const q = {};
    (!I || !Nm(I)) && (q.sourceKeyId = f.text("sourceUnavailable")), y.newKeyId.trim() ? oA(y.newKeyId) ? I && y.newKeyId.trim() === I.keyId && (q.newKeyId = f.text("sameKeyId")) : q.newKeyId = f.text("invalidIdentifier") : q.newKeyId = f.text("fieldRequired");
    const P = cA(y.publicKey);
    P === "required" ? q.publicKey = f.text("fieldRequired") : P === "private" ? q.publicKey = f.text("privateKeyRejected") : P === "invalid" && (q.publicKey = f.text("invalidPublicKey"));
    const F = uA(y.expiresAt);
    if (Number.isNaN(F) && (q.expiresAt = f.text("invalidExpiry")), eS(y.reason) || (q.reason = f.text("invalidReason")), x(q), Object.keys(q).length || !I) return;
    R(!0), w(void 0);
    const ne = {
      applicationKey: I.applicationKey,
      sourceKeyId: I.keyId,
      keyId: y.newKeyId.trim(),
      publicKey: y.publicKey.trim(),
      reason: y.reason.trim(),
      idempotencyKey: H,
      ...F === void 0 ? {} : { expiresAtMillis: F }
    };
    try {
      m(await d.rotate(ne));
    } catch (de) {
      w(de instanceof ye ? de : new ye(0, "network_error"));
    } finally {
      R(!1);
    }
  };
  return /* @__PURE__ */ l.jsx(ot, { open: i, onOpenChange: (T) => {
    C || a(T);
  }, children: /* @__PURE__ */ l.jsx(ft, { title: f.text("rotateTitle"), description: f.text("rotateDescription"), closeLabel: f.text("close"), children: /* @__PURE__ */ l.jsxs("form", { className: "pi-form", onSubmit: X, children: [
    z ? /* @__PURE__ */ l.jsx(iS, { failure: z, i18n: f }) : null,
    /* @__PURE__ */ l.jsx(me, { label: f.text("sourceKey"), help: f.text("sourceKeyHelp"), error: _.sourceKeyId, htmlFor: "pi-source-key", children: /* @__PURE__ */ l.jsx(dt, { id: "pi-source-key", value: y.sourceKeyId, onChange: (T) => O("sourceKeyId", T.target.value), "aria-invalid": !!_.sourceKeyId, children: s.map((T) => /* @__PURE__ */ l.jsxs("option", { value: Uc(T), children: [
      T.applicationKey,
      " · ",
      T.keyId
    ] }, Uc(T))) }) }),
    /* @__PURE__ */ l.jsx(me, { label: f.text("newKeyId"), help: f.text("newKeyIdHelp"), error: _.newKeyId, htmlFor: "pi-new-key-id", children: /* @__PURE__ */ l.jsx(De, { id: "pi-new-key-id", value: y.newKeyId, onChange: (T) => O("newKeyId", T.target.value), autoComplete: "off", spellCheck: !1, "aria-invalid": !!_.newKeyId }) }),
    /* @__PURE__ */ l.jsx(me, { label: f.text("publicKey"), help: f.text("publicKeyHelp"), error: _.publicKey, htmlFor: "pi-public-key", children: /* @__PURE__ */ l.jsx(xs, { id: "pi-public-key", className: "pi-code-input", value: y.publicKey, onChange: (T) => O("publicKey", T.target.value), autoComplete: "off", spellCheck: !1, rows: 3, "aria-invalid": !!_.publicKey }) }),
    /* @__PURE__ */ l.jsx(me, { label: f.text("optionalExpiry"), error: _.expiresAt, htmlFor: "pi-expiry", children: /* @__PURE__ */ l.jsx(De, { id: "pi-expiry", type: "datetime-local", value: y.expiresAt, onChange: (T) => O("expiresAt", T.target.value), "aria-invalid": !!_.expiresAt }) }),
    /* @__PURE__ */ l.jsx(me, { label: f.text("operationReason"), error: _.reason, htmlFor: "pi-rotate-reason", children: /* @__PURE__ */ l.jsx(xs, { id: "pi-rotate-reason", value: y.reason, onChange: (T) => O("reason", T.target.value), placeholder: f.text("rotateReasonPlaceholder"), rows: 3, maxLength: 512, "aria-invalid": !!_.reason }) }),
    /* @__PURE__ */ l.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ l.jsx(G, { type: "button", onClick: () => a(!1), disabled: C, children: f.text("cancel") }),
      /* @__PURE__ */ l.jsx(G, { type: "submit", variant: "primary", disabled: C, children: C ? f.text("registering") : f.text("registerKey") })
    ] })
  ] }) }) });
}
function pA({ item: i, open: a, onOpenChange: s, onRotate: o, onRevoke: d, mayCreate: f, mayRevoke: m, i18n: h }) {
  return i ? /* @__PURE__ */ l.jsx(ot, { open: a, onOpenChange: s, children: /* @__PURE__ */ l.jsxs(ft, { kind: "drawer", title: h.text("details"), description: `${i.applicationKey} · ${i.keyId}`, closeLabel: h.text("close"), children: [
    /* @__PURE__ */ l.jsxs("div", { className: "pi-drawer-body", children: [
      /* @__PURE__ */ l.jsx(zm, { item: i, i18n: h }),
      /* @__PURE__ */ l.jsx(va, { label: h.text("application"), value: i.applicationKey, code: !0 }),
      /* @__PURE__ */ l.jsx(va, { label: h.text("keyId"), value: i.keyId, code: !0 }),
      /* @__PURE__ */ l.jsx(va, { label: h.text("subject"), value: i.subjectId, code: !0 }),
      /* @__PURE__ */ l.jsx(va, { label: h.text("fingerprint"), value: i.publicKeyThumbprint, code: !0 }),
      /* @__PURE__ */ l.jsx(va, { label: h.text("authorizationRevision"), value: i.authorizationRevision, code: !0 }),
      /* @__PURE__ */ l.jsx(va, { label: h.text("created"), value: h.date(i.createdAtMillis) }),
      /* @__PURE__ */ l.jsx(va, { label: h.text("updated"), value: h.date(i.updatedAtMillis) }),
      /* @__PURE__ */ l.jsx(va, { label: h.text("expires"), value: i.expiresAtMillis ? h.date(i.expiresAtMillis) : h.text("never") }),
      /* @__PURE__ */ l.jsxs("div", { className: "pi-permissions", children: [
        /* @__PURE__ */ l.jsx("h3", { children: h.text("permissions") }),
        i.permissions.map((y, b) => /* @__PURE__ */ l.jsxs("div", { className: "pi-permission", children: [
          /* @__PURE__ */ l.jsx("span", { children: h.text("permissionAudience") }),
          /* @__PURE__ */ l.jsx("code", { children: y.audience }),
          /* @__PURE__ */ l.jsx("span", { children: h.text("permissionGrant") }),
          /* @__PURE__ */ l.jsxs("code", { children: [
            y.grant.resource,
            ":",
            y.grant.action
          ] })
        ] }, `${y.audience}:${y.grant.resource}:${y.grant.action}:${b}`))
      ] })
    ] }),
    /* @__PURE__ */ l.jsxs("div", { className: "pi-drawer-actions", children: [
      /* @__PURE__ */ l.jsx(G, { disabled: !f || !Nm(i), onClick: () => o(i), children: h.text("rotateFrom") }),
      /* @__PURE__ */ l.jsx(G, { variant: "danger", disabled: !m || i.status !== "active", onClick: () => d(i), children: h.text("revoke") })
    ] })
  ] }) }) : null;
}
function mA({ target: i, onOpenChange: a, client: s, i18n: o, onRevoked: d }) {
  const [f, m] = g.useState(""), [h, y] = g.useState(""), [b, _] = g.useState(), [x, C] = g.useState(!1), [R, z] = g.useState("");
  if (g.useEffect(() => {
    i && (m(""), y(""), _(void 0), z(tS("revoke")));
  }, [i]), !i) return null;
  const w = async (H) => {
    if (H.preventDefault(), !eS(f)) {
      y(o.text("invalidReason"));
      return;
    }
    y(""), _(void 0), C(!0);
    const A = {
      applicationKey: i.applicationKey,
      keyId: i.keyId,
      reason: f.trim(),
      idempotencyKey: R,
      expectedRevision: i.revision
    };
    try {
      await s.revoke(A), d();
    } catch (I) {
      _(I instanceof ye ? I : new ye(0, "network_error"));
    } finally {
      C(!1);
    }
  };
  return /* @__PURE__ */ l.jsx(Un, { open: !!i, onOpenChange: (H) => {
    x || a(H);
  }, children: /* @__PURE__ */ l.jsxs(Ln, { title: o.text("revokeTitle"), description: o.text("revokeDescription"), children: [
    /* @__PURE__ */ l.jsxs("div", { className: "pi-impact-key", children: [
      /* @__PURE__ */ l.jsx("code", { children: i.applicationKey }),
      /* @__PURE__ */ l.jsx("span", { children: "/" }),
      /* @__PURE__ */ l.jsx("code", { children: i.keyId }),
      /* @__PURE__ */ l.jsx("small", { children: i.publicKeyThumbprint })
    ] }),
    /* @__PURE__ */ l.jsxs("form", { className: "pi-form", onSubmit: w, children: [
      b ? /* @__PURE__ */ l.jsx(iS, { failure: b, i18n: o }) : null,
      /* @__PURE__ */ l.jsx(me, { label: o.text("operationReason"), error: h, htmlFor: "pi-revoke-reason", children: /* @__PURE__ */ l.jsx(xs, { id: "pi-revoke-reason", value: f, onChange: (H) => m(H.target.value), placeholder: o.text("revokeReasonPlaceholder"), rows: 3, maxLength: 512, "aria-invalid": !!h }) }),
      /* @__PURE__ */ l.jsxs("div", { className: "pi-dialog-actions", children: [
        /* @__PURE__ */ l.jsx(In, { asChild: !0, children: /* @__PURE__ */ l.jsx(G, { type: "button", disabled: x, children: o.text("cancel") }) }),
        /* @__PURE__ */ l.jsx(G, { type: "submit", variant: "danger", disabled: x, children: x ? o.text("revoking") : o.text("confirmRevoke") })
      ] })
    ] })
  ] }) });
}
function iS({ failure: i, i18n: a }) {
  return /* @__PURE__ */ l.jsxs("div", { className: "pi-inline-error", role: "alert", children: [
    /* @__PURE__ */ l.jsx(st, { "aria-hidden": "true", size: 17 }),
    nS(i, a)
  ] });
}
function nS(i, a) {
  return i ? i.status === 401 ? a.text("sessionExpired") : i.status === 403 ? a.text("forbidden") : i.status === 404 ? a.text("notFound") : i.status === 409 ? a.text("conflict") : a.text("genericError") : a.text("genericError");
}
function zl({ kind: i, title: a, body: s, action: o }) {
  return /* @__PURE__ */ l.jsxs("div", { className: `pi-state pi-state--${i}`, children: [
    i === "loading" ? /* @__PURE__ */ l.jsx("span", { className: "pi-spinner", "aria-hidden": "true" }) : i === "error" ? /* @__PURE__ */ l.jsx(st, { "aria-hidden": "true", size: 22 }) : /* @__PURE__ */ l.jsx(Ss, { "aria-hidden": "true", size: 22 }),
    /* @__PURE__ */ l.jsx("strong", { children: a }),
    s ? /* @__PURE__ */ l.jsx("p", { children: s }) : null,
    o
  ] });
}
function zm({ item: i, i18n: a }) {
  const s = rS(i);
  return /* @__PURE__ */ l.jsx(It, { tone: s === "active" ? "success" : s === "expired" ? "warning" : "danger", children: a.text(s) });
}
function va({ label: i, value: a, code: s = !1 }) {
  return /* @__PURE__ */ l.jsxs("div", { className: "pi-definition", children: [
    /* @__PURE__ */ l.jsx("span", { className: "pi-definition-label", children: i }),
    /* @__PURE__ */ l.jsx("span", { className: s ? "pi-code" : void 0, children: a })
  ] });
}
function gA({ item: i, i18n: a, onOpen: s }) {
  return /* @__PURE__ */ l.jsxs("button", { className: "pi-mobile-card", onClick: (o) => s(o.currentTarget), children: [
    /* @__PURE__ */ l.jsxs("span", { children: [
      /* @__PURE__ */ l.jsx("code", { children: i.applicationKey }),
      /* @__PURE__ */ l.jsx(zm, { item: i, i18n: a })
    ] }),
    /* @__PURE__ */ l.jsx("strong", { children: i.keyId }),
    /* @__PURE__ */ l.jsxs("small", { children: [
      a.text("fingerprint"),
      ": ",
      aS(i.publicKeyThumbprint)
    ] })
  ] });
}
function bp(i, a) {
  return { accessorKey: i, header: a, cell: ({ getValue: s }) => /* @__PURE__ */ l.jsx("code", { className: "pi-code", children: String(s()) }) };
}
function hA(i, a) {
  const s = {
    applicationKey: "application",
    keyId: "keyId",
    subjectId: "subject",
    status: "status",
    publicKeyThumbprint: "fingerprint",
    expires: "expires"
  };
  return s[i] ? a.text(s[i]) : i;
}
function aS(i) {
  return i.length <= 18 ? i : `${i.slice(0, 9)}…${i.slice(-7)}`;
}
function rS(i) {
  return i.status === "revoked" ? "revoked" : i.expiresAtMillis !== void 0 && i.expiresAtMillis <= Date.now() ? "expired" : "active";
}
function Nm(i) {
  return i.status === "active" && (i.expiresAtMillis === void 0 || i.expiresAtMillis > Date.now());
}
function Uc(i) {
  return `${i.applicationKey}\0${i.keyId}`;
}
function yA(i, a) {
  return i.applicationKey === a.applicationKey && i.keyId === a.keyId;
}
function Ic(i, a) {
  setTimeout(() => {
    const s = i != null && i.isConnected ? i : a != null && a.isConnected ? a : void 0;
    s == null || s.focus();
  }, 0);
}
const tm = "praxis-identity-module-v0.8.0";
let Sp = 0;
function vA(i, a) {
  return pr(i, a, /* @__PURE__ */ l.jsx(dA, { host: a }));
}
function xA(i, a) {
  return pr(i, a, /* @__PURE__ */ l.jsx(J2, { host: a }));
}
function bA(i, a) {
  return pr(i, a, /* @__PURE__ */ l.jsx(G2, { host: a }));
}
function SA(i, a) {
  return pr(i, a, /* @__PURE__ */ l.jsx(xR, { host: a }));
}
function _A(i, a) {
  return pr(i, a, /* @__PURE__ */ l.jsx(kR, { host: a }));
}
function CA(i, a) {
  return pr(i, a, /* @__PURE__ */ l.jsx(YR, { host: a }));
}
function jA(i, a) {
  return pr(i, a, /* @__PURE__ */ l.jsx(w2, { host: a }));
}
function pr(i, a, s) {
  if (!(i instanceof HTMLElement)) throw new TypeError("Praxis Identity mount container is invalid");
  lj(a), wA(), Sp += 1;
  const o = r1.createRoot(i);
  o.render(s);
  let d = !0;
  return {
    unmount() {
      var f;
      d && (d = !1, o.unmount(), Sp -= 1, Sp === 0 && ((f = document.querySelector(`style[data-praxis-module="${tm}"]`)) == null || f.remove()));
    }
  };
}
function wA() {
  if (document.querySelector(`style[data-praxis-module="${tm}"]`)) return;
  const i = document.createElement("style");
  i.dataset.praxisModule = tm, i.textContent = s1, document.head.append(i);
}
var ob;
(ob = window.__PRAXIS_CONSOLE_SOURCE_MODULE_REGISTRY_V1__) == null || ob.register({
  moduleKey: "praxis-identity",
  ownerService: "praxis-identity",
  version: "0.8.0",
  exports: { mountPraxisIdentityModule: vA, mountPraxisIdentityOrganizationsModule: xA, mountPraxisIdentityMembersModule: bA, mountPraxisIdentityRolesModule: SA, mountPraxisIdentityServiceAccountsModule: _A, mountPraxisIdentitySSOModule: CA, mountPraxisIdentityAccessPoliciesModule: jA }
});
export {
  jA as mountPraxisIdentityAccessPoliciesModule,
  bA as mountPraxisIdentityMembersModule,
  vA as mountPraxisIdentityModule,
  xA as mountPraxisIdentityOrganizationsModule,
  SA as mountPraxisIdentityRolesModule,
  CA as mountPraxisIdentitySSOModule,
  _A as mountPraxisIdentityServiceAccountsModule
};
