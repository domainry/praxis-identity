function _C(n, a) {
  for (var r = 0; r < a.length; r++) {
    const o = a[r];
    if (typeof o != "string" && !Array.isArray(o)) {
      for (const d in o)
        if (d !== "default" && !(d in n)) {
          const f = Object.getOwnPropertyDescriptor(o, d);
          f && Object.defineProperty(n, d, f.get ? f : {
            enumerable: !0,
            get: () => o[d]
          });
        }
    }
  }
  return Object.freeze(Object.defineProperty(n, Symbol.toStringTag, { value: "Module" }));
}
function CC(n) {
  return n && n.__esModule && Object.prototype.hasOwnProperty.call(n, "default") ? n.default : n;
}
var Tf = { exports: {} }, xo = {};
/**
 * @license React
 * react-jsx-runtime.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Dv;
function jC() {
  if (Dv) return xo;
  Dv = 1;
  var n = Symbol.for("react.transitional.element"), a = Symbol.for("react.fragment");
  function r(o, d, f) {
    var g = null;
    if (f !== void 0 && (g = "" + f), d.key !== void 0 && (g = "" + d.key), "key" in d) {
      f = {};
      for (var h in d)
        h !== "key" && (f[h] = d[h]);
    } else f = d;
    return d = f.ref, {
      $$typeof: n,
      type: o,
      key: g,
      ref: d !== void 0 ? d : null,
      props: f
    };
  }
  return xo.Fragment = a, xo.jsx = r, xo.jsxs = r, xo;
}
var Nv;
function wC() {
  return Nv || (Nv = 1, Tf.exports = jC()), Tf.exports;
}
var s = wC(), zf = { exports: {} }, bo = {}, Df = { exports: {} }, Nf = {};
/**
 * @license React
 * scheduler.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Ov;
function RC() {
  return Ov || (Ov = 1, (function(n) {
    function a(J, q) {
      var ee = J.length;
      J.push(q);
      e: for (; 0 < ee; ) {
        var ce = ee - 1 >>> 1, pe = J[ce];
        if (0 < d(pe, q))
          J[ce] = q, J[ee] = pe, ee = ce;
        else break e;
      }
    }
    function r(J) {
      return J.length === 0 ? null : J[0];
    }
    function o(J) {
      if (J.length === 0) return null;
      var q = J[0], ee = J.pop();
      if (ee !== q) {
        J[0] = ee;
        e: for (var ce = 0, pe = J.length, Ne = pe >>> 1; ce < Ne; ) {
          var He = 2 * (ce + 1) - 1, et = J[He], S = He + 1, B = J[S];
          if (0 > d(et, ee))
            S < pe && 0 > d(B, et) ? (J[ce] = B, J[S] = ee, ce = S) : (J[ce] = et, J[He] = ee, ce = He);
          else if (S < pe && 0 > d(B, ee))
            J[ce] = B, J[S] = ee, ce = S;
          else break e;
        }
      }
      return q;
    }
    function d(J, q) {
      var ee = J.sortIndex - q.sortIndex;
      return ee !== 0 ? ee : J.id - q.id;
    }
    if (n.unstable_now = void 0, typeof performance == "object" && typeof performance.now == "function") {
      var f = performance;
      n.unstable_now = function() {
        return f.now();
      };
    } else {
      var g = Date, h = g.now();
      n.unstable_now = function() {
        return g.now() - h;
      };
    }
    var m = [], b = [], _ = 1, x = null, j = 3, E = !1, N = !1, w = !1, k = !1, T = typeof setTimeout == "function" ? setTimeout : null, I = typeof clearTimeout == "function" ? clearTimeout : null, M = typeof setImmediate < "u" ? setImmediate : null;
    function W(J) {
      for (var q = r(b); q !== null; ) {
        if (q.callback === null) o(b);
        else if (q.startTime <= J)
          o(b), q.sortIndex = q.expirationTime, a(m, q);
        else break;
        q = r(b);
      }
    }
    function A(J) {
      if (w = !1, W(J), !N)
        if (r(m) !== null)
          N = !0, V || (V = !0, se());
        else {
          var q = r(b);
          q !== null && Re(A, q.startTime - J);
        }
    }
    var V = !1, P = -1, K = 5, le = -1;
    function fe() {
      return k ? !0 : !(n.unstable_now() - le < K);
    }
    function he() {
      if (k = !1, V) {
        var J = n.unstable_now();
        le = J;
        var q = !0;
        try {
          e: {
            N = !1, w && (w = !1, I(P), P = -1), E = !0;
            var ee = j;
            try {
              t: {
                for (W(J), x = r(m); x !== null && !(x.expirationTime > J && fe()); ) {
                  var ce = x.callback;
                  if (typeof ce == "function") {
                    x.callback = null, j = x.priorityLevel;
                    var pe = ce(
                      x.expirationTime <= J
                    );
                    if (J = n.unstable_now(), typeof pe == "function") {
                      x.callback = pe, W(J), q = !0;
                      break t;
                    }
                    x === r(m) && o(m), W(J);
                  } else o(m);
                  x = r(m);
                }
                if (x !== null) q = !0;
                else {
                  var Ne = r(b);
                  Ne !== null && Re(
                    A,
                    Ne.startTime - J
                  ), q = !1;
                }
              }
              break e;
            } finally {
              x = null, j = ee, E = !1;
            }
            q = void 0;
          }
        } finally {
          q ? se() : V = !1;
        }
      }
    }
    var se;
    if (typeof M == "function")
      se = function() {
        M(he);
      };
    else if (typeof MessageChannel < "u") {
      var we = new MessageChannel(), De = we.port2;
      we.port1.onmessage = he, se = function() {
        De.postMessage(null);
      };
    } else
      se = function() {
        T(he, 0);
      };
    function Re(J, q) {
      P = T(function() {
        J(n.unstable_now());
      }, q);
    }
    n.unstable_IdlePriority = 5, n.unstable_ImmediatePriority = 1, n.unstable_LowPriority = 4, n.unstable_NormalPriority = 3, n.unstable_Profiling = null, n.unstable_UserBlockingPriority = 2, n.unstable_cancelCallback = function(J) {
      J.callback = null;
    }, n.unstable_forceFrameRate = function(J) {
      0 > J || 125 < J ? console.error(
        "forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"
      ) : K = 0 < J ? Math.floor(1e3 / J) : 5;
    }, n.unstable_getCurrentPriorityLevel = function() {
      return j;
    }, n.unstable_next = function(J) {
      switch (j) {
        case 1:
        case 2:
        case 3:
          var q = 3;
          break;
        default:
          q = j;
      }
      var ee = j;
      j = q;
      try {
        return J();
      } finally {
        j = ee;
      }
    }, n.unstable_requestPaint = function() {
      k = !0;
    }, n.unstable_runWithPriority = function(J, q) {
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
      var ee = j;
      j = J;
      try {
        return q();
      } finally {
        j = ee;
      }
    }, n.unstable_scheduleCallback = function(J, q, ee) {
      var ce = n.unstable_now();
      switch (typeof ee == "object" && ee !== null ? (ee = ee.delay, ee = typeof ee == "number" && 0 < ee ? ce + ee : ce) : ee = ce, J) {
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
      return pe = ee + pe, J = {
        id: _++,
        callback: q,
        priorityLevel: J,
        startTime: ee,
        expirationTime: pe,
        sortIndex: -1
      }, ee > ce ? (J.sortIndex = ee, a(b, J), r(m) === null && J === r(b) && (w ? (I(P), P = -1) : w = !0, Re(A, ee - ce))) : (J.sortIndex = pe, a(m, J), N || E || (N = !0, V || (V = !0, se()))), J;
    }, n.unstable_shouldYield = fe, n.unstable_wrapCallback = function(J) {
      var q = j;
      return function() {
        var ee = j;
        j = q;
        try {
          return J.apply(this, arguments);
        } finally {
          j = ee;
        }
      };
    };
  })(Nf)), Nf;
}
var Mv;
function EC() {
  return Mv || (Mv = 1, Df.exports = RC()), Df.exports;
}
var Of = { exports: {} }, je = {};
/**
 * @license React
 * react.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var kv;
function AC() {
  if (kv) return je;
  kv = 1;
  var n = Symbol.for("react.transitional.element"), a = Symbol.for("react.portal"), r = Symbol.for("react.fragment"), o = Symbol.for("react.strict_mode"), d = Symbol.for("react.profiler"), f = Symbol.for("react.consumer"), g = Symbol.for("react.context"), h = Symbol.for("react.forward_ref"), m = Symbol.for("react.suspense"), b = Symbol.for("react.memo"), _ = Symbol.for("react.lazy"), x = Symbol.for("react.activity"), j = Symbol.for("react.view_transition"), E = Symbol.iterator;
  function N(S) {
    return S === null || typeof S != "object" ? null : (S = E && S[E] || S["@@iterator"], typeof S == "function" ? S : null);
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
  }, k = Object.assign, T = {};
  function I(S, B, X) {
    this.props = S, this.context = B, this.refs = T, this.updater = X || w;
  }
  I.prototype.isReactComponent = {}, I.prototype.setState = function(S, B) {
    if (typeof S != "object" && typeof S != "function" && S != null)
      throw Error(
        "takes an object of state variables to update or a function which returns an object of state variables."
      );
    this.updater.enqueueSetState(this, S, B, "setState");
  }, I.prototype.forceUpdate = function(S) {
    this.updater.enqueueForceUpdate(this, S, "forceUpdate");
  };
  function M() {
  }
  M.prototype = I.prototype;
  function W(S, B, X) {
    this.props = S, this.context = B, this.refs = T, this.updater = X || w;
  }
  var A = W.prototype = new M();
  A.constructor = W, k(A, I.prototype), A.isPureReactComponent = !0;
  var V = Array.isArray;
  function P() {
  }
  var K = { H: null, A: null, T: null, S: null }, le = Object.prototype.hasOwnProperty;
  function fe(S, B, X) {
    var ae = X.ref;
    return {
      $$typeof: n,
      type: S,
      key: B,
      ref: ae !== void 0 ? ae : null,
      props: X
    };
  }
  function he(S, B) {
    return fe(S.type, B, S.props);
  }
  function se(S) {
    return typeof S == "object" && S !== null && S.$$typeof === n;
  }
  function we(S) {
    var B = { "=": "=0", ":": "=2" };
    return "$" + S.replace(/[=:]/g, function(X) {
      return B[X];
    });
  }
  var De = /\/+/g;
  function Re(S, B) {
    return typeof S == "object" && S !== null && S.key != null ? we("" + S.key) : B.toString(36);
  }
  function J(S) {
    switch (S.status) {
      case "fulfilled":
        return S.value;
      case "rejected":
        throw S.reason;
      default:
        switch (typeof S.status == "string" ? S.then(P, P) : (S.status = "pending", S.then(
          function(B) {
            S.status === "pending" && (S.status = "fulfilled", S.value = B);
          },
          function(B) {
            S.status === "pending" && (S.status = "rejected", S.reason = B);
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
  function q(S, B, X, ae, ge) {
    var Se = typeof S;
    (Se === "undefined" || Se === "boolean") && (S = null);
    var Ee = !1;
    if (S === null) Ee = !0;
    else
      switch (Se) {
        case "bigint":
        case "string":
        case "number":
          Ee = !0;
          break;
        case "object":
          switch (S.$$typeof) {
            case n:
            case a:
              Ee = !0;
              break;
            case _:
              return Ee = S._init, q(
                Ee(S._payload),
                B,
                X,
                ae,
                ge
              );
          }
      }
    if (Ee)
      return ge = ge(S), Ee = ae === "" ? "." + Re(S, 0) : ae, V(ge) ? (X = "", Ee != null && (X = Ee.replace(De, "$&/") + "/"), q(ge, B, X, "", function(Ze) {
        return Ze;
      })) : ge != null && (se(ge) && (ge = he(
        ge,
        X + (ge.key == null || S && S.key === ge.key ? "" : ("" + ge.key).replace(
          De,
          "$&/"
        ) + "/") + Ee
      )), B.push(ge)), 1;
    Ee = 0;
    var Q = ae === "" ? "." : ae + ":";
    if (V(S))
      for (var oe = 0; oe < S.length; oe++)
        ae = S[oe], Se = Q + Re(ae, oe), Ee += q(
          ae,
          B,
          X,
          Se,
          ge
        );
    else if (oe = N(S), typeof oe == "function")
      for (S = oe.call(S), oe = 0; !(ae = S.next()).done; )
        ae = ae.value, Se = Q + Re(ae, oe++), Ee += q(
          ae,
          B,
          X,
          Se,
          ge
        );
    else if (Se === "object") {
      if (typeof S.then == "function")
        return q(
          J(S),
          B,
          X,
          ae,
          ge
        );
      throw B = String(S), Error(
        "Objects are not valid as a React child (found: " + (B === "[object Object]" ? "object with keys {" + Object.keys(S).join(", ") + "}" : B) + "). If you meant to render a collection of children, use an array instead."
      );
    }
    return Ee;
  }
  function ee(S, B, X) {
    if (S == null) return S;
    var ae = [], ge = 0;
    return q(S, ae, "", "", function(Se) {
      return B.call(X, Se, ge++);
    }), ae;
  }
  function ce(S) {
    if (S._status === -1) {
      var B = S._result, X = B();
      X.then(
        function(ae) {
          (S._status === 0 || S._status === -1) && (S._status = 1, S._result = ae, X.status === void 0 && (X.status = "fulfilled", X.value = ae));
        },
        function(ae) {
          (S._status === 0 || S._status === -1) && (S._status = 2, S._result = ae, X.status === void 0 && (X.status = "rejected", X.reason = ae));
        }
      ), S._status === -1 && (S._status = 0, S._result = X);
    }
    if (S._status === 1) return S._result.default;
    throw S._result;
  }
  var pe = typeof reportError == "function" ? reportError : function(S) {
    if (typeof window == "object" && typeof window.ErrorEvent == "function") {
      var B = new window.ErrorEvent("error", {
        bubbles: !0,
        cancelable: !0,
        message: typeof S == "object" && S !== null && typeof S.message == "string" ? String(S.message) : String(S),
        error: S
      });
      if (!window.dispatchEvent(B)) return;
    } else if (typeof process == "object" && typeof process.emit == "function") {
      process.emit("uncaughtException", S);
      return;
    }
    console.error(S);
  };
  function Ne(S) {
    var B = K.T, X = {};
    X.types = B !== null ? B.types : null, K.T = X;
    try {
      var ae = S(), ge = K.S;
      ge !== null && ge(X, ae), typeof ae == "object" && ae !== null && typeof ae.then == "function" && ae.then(P, pe);
    } catch (Se) {
      pe(Se);
    } finally {
      B !== null && X.types !== null && (B.types = X.types), K.T = B;
    }
  }
  function He(S) {
    var B = K.T;
    if (B !== null) {
      var X = B.types;
      X === null ? B.types = [S] : X.indexOf(S) === -1 && X.push(S);
    } else Ne(He.bind(null, S));
  }
  var et = {
    map: ee,
    forEach: function(S, B, X) {
      ee(
        S,
        function() {
          B.apply(this, arguments);
        },
        X
      );
    },
    count: function(S) {
      var B = 0;
      return ee(S, function() {
        B++;
      }), B;
    },
    toArray: function(S) {
      return ee(S, function(B) {
        return B;
      }) || [];
    },
    only: function(S) {
      if (!se(S))
        throw Error(
          "React.Children.only expected to receive a single React element child."
        );
      return S;
    }
  };
  return je.Activity = x, je.Children = et, je.Component = I, je.Fragment = r, je.Profiler = d, je.PureComponent = W, je.StrictMode = o, je.Suspense = m, je.ViewTransition = j, je.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = K, je.__COMPILER_RUNTIME = {
    __proto__: null,
    c: function(S) {
      return K.H.useMemoCache(S);
    }
  }, je.addTransitionType = He, je.cache = function(S) {
    return function() {
      return S.apply(null, arguments);
    };
  }, je.cacheSignal = function() {
    return null;
  }, je.cloneElement = function(S, B, X) {
    if (S == null)
      throw Error(
        "The argument must be a React element, but you passed " + S + "."
      );
    var ae = k({}, S.props), ge = S.key;
    if (B != null)
      for (Se in B.key !== void 0 && (ge = "" + B.key), B)
        !le.call(B, Se) || Se === "key" || Se === "__self" || Se === "__source" || Se === "ref" && B.ref === void 0 || (ae[Se] = B[Se]);
    var Se = arguments.length - 2;
    if (Se === 1) ae.children = X;
    else if (1 < Se) {
      for (var Ee = Array(Se), Q = 0; Q < Se; Q++)
        Ee[Q] = arguments[Q + 2];
      ae.children = Ee;
    }
    return fe(S.type, ge, ae);
  }, je.createContext = function(S) {
    return S = {
      $$typeof: g,
      _currentValue: S,
      _currentValue2: S,
      _threadCount: 0,
      Provider: null,
      Consumer: null
    }, S.Provider = S, S.Consumer = {
      $$typeof: f,
      _context: S
    }, S;
  }, je.createElement = function(S, B, X) {
    var ae, ge = {}, Se = null;
    if (B != null)
      for (ae in B.key !== void 0 && (Se = "" + B.key), B)
        le.call(B, ae) && ae !== "key" && ae !== "__self" && ae !== "__source" && (ge[ae] = B[ae]);
    var Ee = arguments.length - 2;
    if (Ee === 1) ge.children = X;
    else if (1 < Ee) {
      for (var Q = Array(Ee), oe = 0; oe < Ee; oe++)
        Q[oe] = arguments[oe + 2];
      ge.children = Q;
    }
    if (S && S.defaultProps)
      for (ae in Ee = S.defaultProps, Ee)
        ge[ae] === void 0 && (ge[ae] = Ee[ae]);
    return fe(S, Se, ge);
  }, je.createRef = function() {
    return { current: null };
  }, je.forwardRef = function(S) {
    return { $$typeof: h, render: S };
  }, je.isValidElement = se, je.lazy = function(S) {
    return {
      $$typeof: _,
      _payload: { _status: -1, _result: S },
      _init: ce
    };
  }, je.memo = function(S, B) {
    return {
      $$typeof: b,
      type: S,
      compare: B === void 0 ? null : B
    };
  }, je.startTransition = Ne, je.unstable_useCacheRefresh = function() {
    return K.H.useCacheRefresh();
  }, je.use = function(S) {
    return K.H.use(S);
  }, je.useActionState = function(S, B, X) {
    return K.H.useActionState(S, B, X);
  }, je.useCallback = function(S, B) {
    return K.H.useCallback(S, B);
  }, je.useContext = function(S) {
    return K.H.useContext(S);
  }, je.useDebugValue = function() {
  }, je.useDeferredValue = function(S, B) {
    return K.H.useDeferredValue(S, B);
  }, je.useEffect = function(S, B) {
    return K.H.useEffect(S, B);
  }, je.useEffectEvent = function(S) {
    return K.H.useEffectEvent(S);
  }, je.useId = function() {
    return K.H.useId();
  }, je.useImperativeHandle = function(S, B, X) {
    return K.H.useImperativeHandle(S, B, X);
  }, je.useInsertionEffect = function(S, B) {
    return K.H.useInsertionEffect(S, B);
  }, je.useLayoutEffect = function(S, B) {
    return K.H.useLayoutEffect(S, B);
  }, je.useMemo = function(S, B) {
    return K.H.useMemo(S, B);
  }, je.useOptimistic = function(S, B) {
    return K.H.useOptimistic(S, B);
  }, je.useReducer = function(S, B, X) {
    return K.H.useReducer(S, B, X);
  }, je.useRef = function(S) {
    return K.H.useRef(S);
  }, je.useState = function(S) {
    return K.H.useState(S);
  }, je.useSyncExternalStore = function(S, B, X) {
    return K.H.useSyncExternalStore(
      S,
      B,
      X
    );
  }, je.useTransition = function() {
    return K.H.useTransition();
  }, je.version = "19.3.1", je;
}
var Hv;
function Up() {
  return Hv || (Hv = 1, Of.exports = AC()), Of.exports;
}
var Mf = { exports: {} }, Ht = {};
/**
 * @license React
 * react-dom.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Uv;
function TC() {
  if (Uv) return Ht;
  Uv = 1;
  var n = Up();
  function a(_) {
    var x = "https://react.dev/errors/" + _;
    if (1 < arguments.length) {
      x += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var j = 2; j < arguments.length; j++)
        x += "&args[]=" + encodeURIComponent(arguments[j]);
    }
    return "Minified React error #" + _ + "; visit " + x + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function r() {
  }
  var o = {
    d: {
      f: r,
      r: function() {
        throw Error(a(522));
      },
      D: r,
      C: r,
      L: r,
      m: r,
      X: r,
      S: r,
      M: r
    },
    p: 0,
    findDOMNode: null
  }, d = Symbol.for("react.portal"), f = Symbol.for("react.recoverable"), g = Symbol.for("react.optimistic_key");
  function h(_, x, j) {
    var E = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
    return {
      $$typeof: d,
      key: E == null ? null : E === g ? g : "" + E,
      children: _,
      containerInfo: x,
      implementation: j
    };
  }
  var m = n.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  function b(_, x) {
    if (_ === "font") return "";
    if (typeof x == "string")
      return x === "use-credentials" ? x : "";
  }
  return Ht.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = o, Ht.browser = function(_) {
    return { $$typeof: f, _reason: _ };
  }, Ht.createPortal = function(_, x) {
    var j = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
    if (!x || x.nodeType !== 1 && x.nodeType !== 9 && x.nodeType !== 11)
      throw Error(a(299));
    return h(_, x, null, j);
  }, Ht.flushSync = function(_) {
    var x = m.T, j = o.p;
    try {
      if (m.T = null, o.p = 2, _) return _();
    } finally {
      m.T = x, o.p = j, o.d.f();
    }
  }, Ht.preconnect = function(_, x) {
    typeof _ == "string" && (x ? (x = x.crossOrigin, x = typeof x == "string" ? x === "use-credentials" ? x : "" : void 0) : x = null, o.d.C(_, x));
  }, Ht.prefetchDNS = function(_) {
    typeof _ == "string" && o.d.D(_);
  }, Ht.preinit = function(_, x) {
    if (typeof _ == "string" && x && typeof x.as == "string") {
      var j = x.as, E = b(j, x.crossOrigin), N = typeof x.integrity == "string" ? x.integrity : void 0, w = typeof x.fetchPriority == "string" ? x.fetchPriority : void 0;
      j === "style" ? o.d.S(
        _,
        typeof x.precedence == "string" ? x.precedence : void 0,
        {
          crossOrigin: E,
          integrity: N,
          fetchPriority: w
        }
      ) : j === "script" && o.d.X(_, {
        crossOrigin: E,
        integrity: N,
        fetchPriority: w,
        nonce: typeof x.nonce == "string" ? x.nonce : void 0
      });
    }
  }, Ht.preinitModule = function(_, x) {
    if (typeof _ == "string")
      if (typeof x == "object" && x !== null) {
        if (x.as == null || x.as === "script") {
          var j = b(
            x.as,
            x.crossOrigin
          );
          o.d.M(_, {
            crossOrigin: j,
            integrity: typeof x.integrity == "string" ? x.integrity : void 0,
            nonce: typeof x.nonce == "string" ? x.nonce : void 0,
            fetchPriority: typeof x.fetchPriority == "string" ? x.fetchPriority : void 0
          });
        }
      } else x == null && o.d.M(_);
  }, Ht.preload = function(_, x) {
    if (typeof _ == "string" && typeof x == "object" && x !== null && typeof x.as == "string") {
      var j = x.as, E = b(j, x.crossOrigin);
      o.d.L(_, j, {
        crossOrigin: E,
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
  }, Ht.preloadModule = function(_, x) {
    if (typeof _ == "string")
      if (x) {
        var j = b(x.as, x.crossOrigin);
        o.d.m(_, {
          as: typeof x.as == "string" && x.as !== "script" ? x.as : void 0,
          crossOrigin: j,
          integrity: typeof x.integrity == "string" ? x.integrity : void 0,
          nonce: typeof x.nonce == "string" ? x.nonce : void 0,
          fetchPriority: typeof x.fetchPriority == "string" ? x.fetchPriority : void 0
        });
      } else o.d.m(_);
  }, Ht.requestFormReset = function(_) {
    o.d.r(_);
  }, Ht.unstable_batchedUpdates = function(_, x) {
    return _(x);
  }, Ht.useFormState = function(_, x, j) {
    return m.H.useFormState(_, x, j);
  }, Ht.useFormStatus = function() {
    return m.H.useHostTransitionStatus();
  }, Ht.version = "19.3.1", Ht;
}
var Lv;
function Ux() {
  if (Lv) return Mf.exports;
  Lv = 1;
  function n() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n);
      } catch (a) {
        console.error(a);
      }
  }
  return n(), Mf.exports = TC(), Mf.exports;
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
var Iv;
function zC() {
  if (Iv) return bo;
  Iv = 1;
  var n = EC(), a = Up(), r = Ux();
  function o(e) {
    var t = "https://react.dev/errors/" + e;
    if (1 < arguments.length) {
      t += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var i = 2; i < arguments.length; i++)
        t += "&args[]=" + encodeURIComponent(arguments[i]);
    }
    return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function d(e) {
    return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11);
  }
  function f(e) {
    for (var t = e, i = t; i && !i.alternate; )
      t = i, (t.flags & 4098) !== 0 && (e = t.return), i = t.return;
    for (; t.return; ) t = t.return;
    return t.tag === 3 ? e : null;
  }
  function g(e) {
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
  function m(e) {
    if (f(e) !== e)
      throw Error(o(188));
  }
  function b(e) {
    var t = e.alternate;
    if (!t) {
      if (t = f(e), t === null) throw Error(o(188));
      return t !== e ? null : e;
    }
    for (var i = e, l = t; ; ) {
      var c = i.return;
      if (c === null) break;
      var u = c.alternate;
      if (u === null) {
        if (l = c.return, l !== null) {
          i = l;
          continue;
        }
        break;
      }
      if (c.child === u.child) {
        for (u = c.child; u; ) {
          if (u === i) return m(c), e;
          if (u === l) return m(c), t;
          u = u.sibling;
        }
        throw Error(o(188));
      }
      if (i.return !== l.return) i = c, l = u;
      else {
        for (var p = !1, v = c.child; v; ) {
          if (v === i) {
            p = !0, i = c, l = u;
            break;
          }
          if (v === l) {
            p = !0, l = c, i = u;
            break;
          }
          v = v.sibling;
        }
        if (!p) {
          for (v = u.child; v; ) {
            if (v === i) {
              p = !0, i = u, l = c;
              break;
            }
            if (v === l) {
              p = !0, l = u, i = c;
              break;
            }
            v = v.sibling;
          }
          if (!p) throw Error(o(189));
        }
      }
      if (i.alternate !== l) throw Error(o(190));
    }
    if (i.tag !== 3) throw Error(o(188));
    return i.stateNode.current === i ? e : t;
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
  function x(e, t, i, l, c, u) {
    for (; e !== null; ) {
      if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && i(e, l, c, u) || (e.tag !== 22 || e.memoizedState === null) && (t || e.tag !== 5 && e.tag !== 27) && x(
        e.child,
        t,
        i,
        l,
        c,
        u
      ))
        return !0;
      e = e.sibling;
    }
    return !1;
  }
  function j(e) {
    for (e = e.return; e !== null; ) {
      if (e.tag === 3 || e.tag === 5 || e.tag === 27) return e;
      e = e.return;
    }
    return null;
  }
  function E(e) {
    var t = !1;
    for (e = e.return; e !== null && (e.tag === 4 && (t = !0), !(e.tag === 3 || e.tag === 5 || e.tag === 27)); )
      e = e.return;
    return t;
  }
  function N(e) {
    var t = [null, null], i = j(e);
    return i === null || w(
      t,
      e,
      i.child,
      { foundSelf: !1 }
    ), t;
  }
  function w(e, t, i, l) {
    for (; i !== null; ) {
      if (i === t) l.foundSelf = !0;
      else if (i.tag === 5 || i.tag === 27 || i.tag === 6) {
        if (l.foundSelf) return e[1] = i, !0;
        e[0] = i;
      } else if ((i.tag !== 22 || i.memoizedState === null) && w(
        e,
        t,
        i.child,
        l
      ))
        return !0;
      i = i.sibling;
    }
    return !1;
  }
  function k(e) {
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
  var T = null, I = null;
  function M(e, t, i) {
    return e === i ? !0 : e === t ? (T = e, !0) : !1;
  }
  function W(e, t, i) {
    return e === i ? (I = e, !1) : e === t ? (I !== null && (T = e), !0) : !1;
  }
  function A(e) {
    if (e === null) return null;
    do
      e = e === null ? null : e.return;
    while (e && e.tag !== 5 && e.tag !== 27 && e.tag !== 3);
    return e || null;
  }
  function V(e, t, i) {
    for (var l = 0, c = e; c; c = i(c)) l++;
    c = 0;
    for (var u = t; u; u = i(u)) c++;
    for (; 0 < l - c; ) e = i(e), l--;
    for (; 0 < c - l; ) t = i(t), c--;
    for (; l--; ) {
      if (e === t || t !== null && e === t.alternate)
        return e;
      e = i(e), t = i(t);
    }
    return null;
  }
  var P = Object.assign, K = Symbol.for("react.element"), le = Symbol.for("react.transitional.element"), fe = Symbol.for("react.portal"), he = Symbol.for("react.fragment"), se = Symbol.for("react.strict_mode"), we = Symbol.for("react.profiler"), De = Symbol.for("react.consumer"), Re = Symbol.for("react.context"), J = Symbol.for("react.forward_ref"), q = Symbol.for("react.suspense"), ee = Symbol.for("react.suspense_list"), ce = Symbol.for("react.memo"), pe = Symbol.for("react.lazy"), Ne = Symbol.for("react.activity"), He = Symbol.for("react.legacy_hidden"), et = Symbol.for("react.memo_cache_sentinel"), S = Symbol.for("react.view_transition"), B = Symbol.for("react.recoverable"), X = Symbol.iterator;
  function ae(e) {
    return e === null || typeof e != "object" ? null : (e = X && e[X] || e["@@iterator"], typeof e == "function" ? e : null);
  }
  var ge = Symbol.for("react.client.reference");
  function Se(e) {
    if (e == null) return null;
    if (typeof e == "function")
      return e.$$typeof === ge ? null : e.displayName || e.name || null;
    if (typeof e == "string") return e;
    switch (e) {
      case he:
        return "Fragment";
      case we:
        return "Profiler";
      case se:
        return "StrictMode";
      case q:
        return "Suspense";
      case ee:
        return "SuspenseList";
      case Ne:
        return "Activity";
      case S:
        return "ViewTransition";
    }
    if (typeof e == "object")
      switch (e.$$typeof) {
        case fe:
          return "Portal";
        case Re:
          return e.displayName || "Context";
        case De:
          return (e._context.displayName || "Context") + ".Consumer";
        case J:
          var t = e.render;
          return e = e.displayName, e || (e = t.displayName || t.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
        case ce:
          return t = e.displayName || null, t !== null ? t : Se(e.type) || "Memo";
        case pe:
          t = e._payload, e = e._init;
          try {
            return Se(e(t));
          } catch {
          }
      }
    return null;
  }
  var Ee = Array.isArray, Q = a.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, oe = r.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, Ze = {
    pending: !1,
    data: null,
    method: null,
    action: null
  }, Tt = [], Z = -1;
  function xe(e) {
    return { current: e };
  }
  function te(e) {
    0 > Z || (e.current = Tt[Z], Tt[Z] = null, Z--);
  }
  function ie(e, t) {
    Z++, Tt[Z] = e.current, e.current = t;
  }
  var tt = xe(null), Ut = xe(null), Bt = xe(null), Fn = xe(null);
  function On(e, t) {
    switch (ie(Bt, t), ie(Ut, e), ie(tt, null), t.nodeType) {
      case 9:
      case 11:
        e = (e = t.documentElement) && (e = e.namespaceURI) ? By(e) : 0;
        break;
      default:
        if (e = t.tagName, t = t.namespaceURI)
          t = By(t), e = Py(t, e);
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
    te(tt), ie(tt, e);
  }
  function ne() {
    te(tt), te(Ut), te(Bt);
  }
  function Oe(e) {
    var t = e.memoizedState;
    t !== null && (Yl._currentValue = t.memoizedState, ie(Fn, e)), t = tt.current;
    var i = Py(t, e.type);
    t !== i && (ie(Ut, e), ie(tt, i));
  }
  function pt(e) {
    Ut.current === e && (te(tt), te(Ut)), Fn.current === e && (te(Fn), Yl._currentValue = Ze);
  }
  var en, al;
  function gn(e) {
    if (en === void 0)
      try {
        throw Error();
      } catch (i) {
        var t = i.stack.trim().match(/\n( *(at )?)/);
        en = t && t[1] || "", al = -1 < i.stack.indexOf(`
    at`) ? " (<anonymous>)" : -1 < i.stack.indexOf("@") ? "@unknown:0:0" : "";
      }
    return `
` + en + e + al;
  }
  var xr = !1;
  function ll(e, t) {
    if (!e || xr) return "";
    xr = !0;
    var i = Error.prepareStackTrace;
    Error.prepareStackTrace = void 0;
    try {
      var l = {
        DetermineComponentFrameRoot: function() {
          try {
            if (t) {
              var G = function() {
                throw Error();
              };
              if (Object.defineProperty(G.prototype, "props", {
                set: function() {
                  throw Error();
                }
              }), typeof Reflect == "object" && Reflect.construct) {
                try {
                  Reflect.construct(G, []);
                } catch (re) {
                  var z = re;
                }
                Reflect.construct(e, [], G);
              } else {
                try {
                  G.call();
                } catch (re) {
                  z = re;
                }
                G = !1;
                try {
                  var U = Object.getOwnPropertyDescriptor(
                    e.prototype,
                    "props"
                  );
                  Object.defineProperty(e.prototype, "props", {
                    configurable: !0,
                    set: function() {
                      throw Error();
                    }
                  }), G = !0, new e();
                } finally {
                  G && (U !== void 0 ? Object.defineProperty(e.prototype, "props", U) : delete e.prototype.props);
                }
              }
            } else {
              try {
                throw Error();
              } catch (re) {
                z = re;
              }
              (G = e()) && typeof G.catch == "function" && G.catch(function() {
              });
            }
          } catch (re) {
            if (re && z && typeof re.stack == "string")
              return [re.stack, z.stack];
          }
          return [null, null];
        }
      };
      l.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
      var c = Object.getOwnPropertyDescriptor(
        l.DetermineComponentFrameRoot,
        "name"
      );
      c && c.configurable && Object.defineProperty(
        l.DetermineComponentFrameRoot,
        "name",
        { value: "DetermineComponentFrameRoot" }
      );
      var u = l.DetermineComponentFrameRoot(), p = u[0], v = u[1];
      if (p && v) {
        var C = p.split(`
`), O = v.split(`
`);
        for (c = l = 0; l < C.length && !C[l].includes("DetermineComponentFrameRoot"); )
          l++;
        for (; c < O.length && !O[c].includes(
          "DetermineComponentFrameRoot"
        ); )
          c++;
        if (l === C.length || c === O.length)
          for (l = C.length - 1, c = O.length - 1; 1 <= l && 0 <= c && C[l] !== O[c]; )
            c--;
        for (; 1 <= l && 0 <= c; l--, c--)
          if (C[l] !== O[c]) {
            if (l !== 1 || c !== 1)
              do
                if (l--, c--, 0 > c || C[l] !== O[c]) {
                  var L = `
` + C[l].replace(" at new ", " at ");
                  return e.displayName && L.includes("<anonymous>") && (L = L.replace("<anonymous>", e.displayName)), L;
                }
              while (1 <= l && 0 <= c);
            break;
          }
      }
    } finally {
      xr = !1, Error.prepareStackTrace = i;
    }
    return (i = e ? e.displayName || e.name : "") ? gn(i) : "";
  }
  function br(e, t) {
    switch (e.tag) {
      case 26:
      case 27:
      case 5:
        return gn(e.type);
      case 16:
        return gn("Lazy");
      case 13:
        return e.child !== t && t !== null ? gn("Suspense Fallback") : gn("Suspense");
      case 19:
        return gn("SuspenseList");
      case 0:
      case 15:
        return ll(e.type, !1);
      case 11:
        return ll(e.type.render, !1);
      case 1:
        return ll(e.type, !0);
      case 31:
        return gn("Activity");
      case 30:
        return gn("ViewTransition");
      default:
        return "";
    }
  }
  function Sr(e) {
    try {
      var t = "", i = null;
      do
        t += br(e, i), i = e, e = e.return;
      while (e);
      return t;
    } catch (l) {
      return `
Error generating stack: ` + l.message + `
` + l.stack;
    }
  }
  var _r = Object.prototype.hasOwnProperty, Ca = n.unstable_scheduleCallback, Cr = n.unstable_cancelCallback, Wc = n.unstable_shouldYield, ja = n.unstable_requestPaint, Y = n.unstable_now, Pe = n.unstable_getCurrentPriorityLevel, mn = n.unstable_ImmediatePriority, wa = n.unstable_UserBlockingPriority, rl = n.unstable_NormalPriority, jr = n.unstable_LowPriority, ol = n.unstable_IdlePriority, eu = n.log, Lo = n.unstable_setDisableYieldValue, wr = null, tn = null;
  function Mi(e) {
    if (typeof eu == "function" && Lo(e), tn && typeof tn.setStrictMode == "function")
      try {
        tn.setStrictMode(wr, e);
      } catch {
      }
  }
  var nn = Math.clz32 ? Math.clz32 : k0, O0 = Math.log, M0 = Math.LN2;
  function k0(e) {
    return e >>>= 0, e === 0 ? 32 : 31 - (O0(e) / M0 | 0) | 0;
  }
  var Io = 256, Bo = 262144, Po = 4194304;
  function Ra(e) {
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
  function Vo(e, t, i) {
    var l = e.pendingLanes;
    if (l === 0) return 0;
    var c = 0, u = e.suspendedLanes, p = e.pingedLanes;
    e = e.warmLanes;
    var v = l & 134217727;
    return v !== 0 ? (l = v & ~u, l !== 0 ? c = Ra(l) : (p &= v, p !== 0 ? c = Ra(p) : i || (i = v & ~e, i !== 0 && (c = Ra(i))))) : (v = l & ~u, v !== 0 ? c = Ra(v) : p !== 0 ? c = Ra(p) : i || (i = l & ~e, i !== 0 && (c = Ra(i)))), c === 0 ? 0 : t !== 0 && t !== c && (t & u) === 0 && (u = c & -c, i = t & -t, u >= i || u === 32 && (i & 4194048) !== 0) ? t : c;
  }
  function Rr(e, t) {
    return (e.pendingLanes & ~(e.suspendedLanes & ~e.pingedLanes) & t) === 0;
  }
  function fg(e, t) {
    (t & 8) !== 0 && (t |= t & 32);
    var i = e.entangledLanes;
    if (i !== 0)
      for (e = e.entanglements, i &= t; 0 < i; ) {
        var l = 31 - nn(i), c = 1 << l;
        t |= e[l], i &= ~c;
      }
    return t;
  }
  function H0(e, t) {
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
  function pg() {
    var e = Po;
    return Po <<= 1, (Po & 62914560) === 0 && (Po = 4194304), e;
  }
  function tu(e) {
    for (var t = [], i = 0; 31 > i; i++) t.push(e);
    return t;
  }
  function Er(e, t) {
    e.pendingLanes |= t, t !== 268435456 && (e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0);
  }
  function U0(e, t, i, l, c, u) {
    var p = e.pendingLanes;
    e.pendingLanes = i, e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0, e.expiredLanes &= i, e.entangledLanes &= i, e.errorRecoveryDisabledLanes &= i, e.shellSuspendCounter = 0;
    var v = e.entanglements, C = e.expirationTimes, O = e.hiddenUpdates;
    for (i = p & ~i; 0 < i; ) {
      var L = 31 - nn(i), G = 1 << L;
      v[L] = 0, C[L] = -1;
      var z = O[L];
      if (z !== null)
        for (O[L] = null, L = 0; L < z.length; L++) {
          var U = z[L];
          U !== null && (U.lane &= -536870913);
        }
      i &= ~G;
    }
    l !== 0 && gg(e, l, 0), u !== 0 && c === 0 && e.tag !== 0 && (e.suspendedLanes |= u & ~(p & ~t));
  }
  function gg(e, t, i) {
    e.pendingLanes |= t, e.suspendedLanes &= ~t;
    var l = 31 - nn(t);
    e.entangledLanes |= t, e.entanglements[l] = e.entanglements[l] | 1073741824 | i & 261930;
  }
  function mg(e, t) {
    var i = e.entangledLanes |= t;
    for (e = e.entanglements; i; ) {
      var l = 31 - nn(i), c = 1 << l;
      c & t | e[l] & t && (e[l] |= t), i &= ~c;
    }
  }
  function hg(e, t) {
    var i = t & -t;
    return i = (i & 42) !== 0 ? 1 : nu(i), (i & (e.suspendedLanes | t)) !== 0 ? 0 : i;
  }
  function nu(e) {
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
  function iu(e) {
    return e &= -e, 2 < e ? 8 < e ? (e & 134217727) !== 0 ? 32 : 268435456 : 8 : 2;
  }
  function yg() {
    var e = oe.p;
    return e !== 0 ? e : (e = window.event, e === void 0 ? 32 : jv(e.type));
  }
  function vg(e, t) {
    var i = oe.p;
    try {
      return oe.p = e, t();
    } finally {
      oe.p = i;
    }
  }
  var ui = Math.random().toString(36).slice(2), zt = "__reactFiber$" + ui, Kt = "__reactProps$" + ui, sl = "__reactContainer$" + ui, xg = "__reactEvents$" + ui, L0 = "__reactListeners$" + ui, I0 = "__reactHandles$" + ui, bg = "__reactResources$" + ui, Ar = "__reactMarker$" + ui, qo = "__reactLoad$" + ui;
  function Fo(e) {
    delete e[zt], delete e[Kt], delete e[L0], delete e[I0];
  }
  function Ea(e) {
    var t;
    if (t = e[zt]) return t;
    for (var i = e.parentNode; i; ) {
      if (t = i[sl] || i[zt]) {
        if (i = t.alternate, t.child !== null || i !== null && i.child !== null)
          for (e = av(e); e !== null; ) {
            if (i = e[zt]) return i;
            e = av(e);
          }
        return t;
      }
      e = i, i = e.parentNode;
    }
    return null;
  }
  function cl(e) {
    if (e = e[zt] || e[sl]) {
      var t = e.tag;
      if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3)
        return e;
    }
    return null;
  }
  function Tr(e) {
    var t = e.tag;
    if (t === 5 || t === 26 || t === 27 || t === 6) return e.stateNode;
    throw Error(o(33));
  }
  function ul(e) {
    var t = e[bg];
    return t || (t = e[bg] = { hoistableStyles: /* @__PURE__ */ new Map(), hoistableScripts: /* @__PURE__ */ new Map() }), t;
  }
  function jt(e) {
    e[Ar] = !0;
  }
  function Sg(e) {
    e[qo] = void 0;
  }
  var _g = /* @__PURE__ */ new Set(), Cg = {};
  function Aa(e, t) {
    dl(e, t), dl(e + "Capture", t);
  }
  function dl(e, t) {
    for (Cg[e] = t, e = 0; e < t.length; e++)
      _g.add(t[e]);
  }
  var B0 = RegExp(
    "^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"
  ), jg = {}, wg = {};
  function P0(e) {
    return _r.call(wg, e) ? !0 : _r.call(jg, e) ? !1 : B0.test(e) ? wg[e] = !0 : (jg[e] = !0, !1);
  }
  var qe = !1;
  function Rg() {
    var e = qe;
    return qe = !1, e;
  }
  function Go(e, t, i) {
    if (P0(t))
      if (i === null) e.removeAttribute(t);
      else {
        switch (typeof i) {
          case "undefined":
          case "function":
          case "symbol":
            e.removeAttribute(t);
            return;
          case "boolean":
            var l = t.toLowerCase().slice(0, 5);
            if (l !== "data-" && l !== "aria-") {
              e.removeAttribute(t);
              return;
            }
        }
        e.setAttribute(t, i);
      }
  }
  function Ko(e, t, i) {
    if (i === null) e.removeAttribute(t);
    else {
      switch (typeof i) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          e.removeAttribute(t);
          return;
      }
      e.setAttribute(t, i);
    }
  }
  function di(e, t, i, l) {
    if (l === null) e.removeAttribute(i);
    else {
      switch (typeof l) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          e.removeAttribute(i);
          return;
      }
      e.setAttributeNS(t, i, l);
    }
  }
  function an(e) {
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
  function Eg(e) {
    var t = e.type;
    return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
  }
  function V0(e, t, i) {
    var l = Object.getOwnPropertyDescriptor(
      e.constructor.prototype,
      t
    );
    if (!e.hasOwnProperty(t) && typeof l < "u" && typeof l.get == "function" && typeof l.set == "function") {
      var c = l.get, u = l.set;
      return Object.defineProperty(e, t, {
        configurable: !0,
        get: function() {
          return c.call(this);
        },
        set: function(p) {
          i = "" + p, u.call(this, p);
        }
      }), Object.defineProperty(e, t, {
        enumerable: l.enumerable
      }), {
        getValue: function() {
          return i;
        },
        setValue: function(p) {
          i = "" + p;
        },
        stopTracking: function() {
          e._valueTracker = null, delete e[t];
        }
      };
    }
  }
  function au(e) {
    if (!e._valueTracker) {
      var t = Eg(e) ? "checked" : "value";
      e._valueTracker = V0(
        e,
        t,
        "" + e[t]
      );
    }
  }
  function Ag(e) {
    if (!e) return !1;
    var t = e._valueTracker;
    if (!t) return !0;
    var i = t.getValue(), l = "";
    return e && (l = Eg(e) ? e.checked ? "true" : "false" : e.value), e = l, e !== i ? (t.setValue(e), !0) : !1;
  }
  var q0 = /[\n"\\]/g;
  function hn(e) {
    return e.replace(
      q0,
      function(t) {
        return "\\" + t.charCodeAt(0).toString(16) + " ";
      }
    );
  }
  function lu(e, t, i, l, c, u, p, v) {
    e.name = "", p != null && typeof p != "function" && typeof p != "symbol" && typeof p != "boolean" ? e.type = p : e.removeAttribute("type"), t != null ? p === "number" ? (t === 0 && e.value === "" || e.value != t) && (e.value = "" + an(t)) : e.value !== "" + an(t) && (e.value = "" + an(t)) : p !== "submit" && p !== "reset" || e.removeAttribute("value"), t != null ? p === "number" && e.value == t ? ru(e, an(e.value)) : ru(e, an(t)) : i != null ? ru(e, an(i)) : l != null && e.removeAttribute("value"), c == null && u != null && (e.defaultChecked = !!u), c != null && (e.checked = c && typeof c != "function" && typeof c != "symbol"), v != null && typeof v != "function" && typeof v != "symbol" && typeof v != "boolean" ? e.name = "" + an(v) : e.removeAttribute("name");
  }
  function Tg(e, t, i, l, c, u, p, v) {
    if (u != null && typeof u != "function" && typeof u != "symbol" && typeof u != "boolean" && (e.type = u), t != null || i != null) {
      if (!(u !== "submit" && u !== "reset" || t != null)) {
        au(e);
        return;
      }
      i = i != null ? "" + an(i) : "", t = t != null ? "" + an(t) : i, v || t === e.value || (e.value = t), e.defaultValue = t;
    }
    l = l ?? c, l = typeof l != "function" && typeof l != "symbol" && !!l, e.checked = v ? e.checked : !!l, e.defaultChecked = !!l, p != null && typeof p != "function" && typeof p != "symbol" && typeof p != "boolean" && (e.name = p), au(e);
  }
  function ru(e, t) {
    e.defaultValue !== "" + t && (e.defaultValue = "" + t);
  }
  function fl(e, t, i, l) {
    if (e = e.options, t) {
      t = {};
      for (var c = 0; c < i.length; c++)
        t["$" + i[c]] = !0;
      for (i = 0; i < e.length; i++)
        c = t.hasOwnProperty("$" + e[i].value), e[i].selected !== c && (e[i].selected = c), c && l && (e[i].defaultSelected = !0);
    } else {
      for (i = "" + an(i), t = null, c = 0; c < e.length; c++) {
        if (e[c].value === i) {
          e[c].selected = !0, l && (e[c].defaultSelected = !0);
          return;
        }
        t !== null || e[c].disabled || (t = e[c]);
      }
      t !== null && (t.selected = !0);
    }
  }
  function zg(e, t, i) {
    if (t != null && (t = "" + an(t), t !== e.value && (e.value = t), i == null)) {
      e.defaultValue !== t && (e.defaultValue = t);
      return;
    }
    e.defaultValue = i != null ? "" + an(i) : "";
  }
  function Dg(e, t, i, l) {
    if (t == null) {
      if (l != null) {
        if (i != null) throw Error(o(92));
        if (Ee(l)) {
          if (1 < l.length) throw Error(o(93));
          l = l[0];
        }
        i = l;
      }
      i == null && (i = ""), t = i;
    }
    i = an(t), e.defaultValue = i, l = e.textContent, l === i && l !== "" && l !== null && (e.value = l), au(e);
  }
  function pl(e, t) {
    if (t) {
      var i = e.firstChild;
      if (i && i === e.lastChild && i.nodeType === 3) {
        i.nodeValue = t;
        return;
      }
    }
    e.textContent = t;
  }
  var F0 = new Set(
    "animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(
      " "
    )
  );
  function Ng(e, t, i) {
    var l = t.indexOf("--") === 0;
    i == null || typeof i == "boolean" || i === "" ? l ? e.setProperty(t, "") : t === "float" ? e.cssFloat = "" : e[t] = "" : l ? e.setProperty(t, i) : typeof i != "number" || i === 0 || F0.has(t) ? t === "float" ? e.cssFloat = i : e[t] = ("" + i).trim() : e[t] = i + "px";
  }
  function Og(e, t, i) {
    if (t != null && typeof t != "object")
      throw Error(o(62));
    if (e = e.style, i != null) {
      for (var l in i)
        !i.hasOwnProperty(l) || t != null && t.hasOwnProperty(l) || (l.indexOf("--") === 0 ? e.setProperty(l, "") : l === "float" ? e.cssFloat = "" : e[l] = "", qe = !0);
      for (var c in t)
        l = t[c], t.hasOwnProperty(c) && i[c] !== l && (Ng(e, c, l), qe = !0);
    } else
      for (var u in t)
        t.hasOwnProperty(u) && Ng(e, u, t[u]);
  }
  function ou(e) {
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
  var G0 = /* @__PURE__ */ new Map([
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
  ]), K0 = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
  function $o(e) {
    return K0.test("" + e) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : e;
  }
  function Gn() {
  }
  var su = null;
  function cu(e) {
    return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
  }
  var gl = null, ml = null;
  function Mg(e) {
    var t = cl(e);
    if (t && (e = t.stateNode)) {
      var i = e[Kt] || null;
      e: switch (e = t.stateNode, t.type) {
        case "input":
          if (lu(
            e,
            i.value,
            i.defaultValue,
            i.defaultValue,
            i.checked,
            i.defaultChecked,
            i.type,
            i.name
          ), t = i.name, i.type === "radio" && t != null) {
            for (i = e; i.parentNode; ) i = i.parentNode;
            for (i = i.querySelectorAll(
              'input[name="' + hn(
                "" + t
              ) + '"][type="radio"]'
            ), t = 0; t < i.length; t++) {
              var l = i[t];
              if (l !== e && l.form === e.form) {
                var c = l[Kt] || null;
                if (!c) throw Error(o(90));
                lu(
                  l,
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
            for (t = 0; t < i.length; t++)
              l = i[t], l.form === e.form && Ag(l);
          }
          break e;
        case "textarea":
          zg(e, i.value, i.defaultValue);
          break e;
        case "select":
          t = i.value, t != null && fl(e, !!i.multiple, t, !1);
      }
    }
  }
  var uu = !1;
  function kg(e, t, i) {
    if (uu) return e(t, i);
    uu = !0;
    try {
      var l = e(t);
      return l;
    } finally {
      if (uu = !1, (gl !== null || ml !== null) && ($s(), gl && (t = gl, e = ml, ml = gl = null, Mg(t), e)))
        for (t = 0; t < e.length; t++) Mg(e[t]);
    }
  }
  function zr(e, t) {
    var i = e.stateNode;
    if (i === null) return null;
    var l = i[Kt] || null;
    if (l === null) return null;
    i = l[t];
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
        (l = !l.disabled) || (e = e.type, l = !(e === "button" || e === "input" || e === "select" || e === "textarea")), e = !l;
        break e;
      default:
        e = !1;
    }
    if (e) return null;
    if (i && typeof i != "function")
      throw Error(
        o(231, t, typeof i)
      );
    return i;
  }
  var fi = !(typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u"), du = !1;
  if (fi)
    try {
      var Dr = {};
      Object.defineProperty(Dr, "passive", {
        get: function() {
          du = !0;
        }
      }), window.addEventListener("test", Dr, Dr), window.removeEventListener("test", Dr, Dr);
    } catch {
      du = !1;
    }
  var ki = null, fu = null, Yo = null;
  function Hg() {
    if (Yo) return Yo;
    var e, t = fu, i = t.length, l, c = "value" in ki ? ki.value : ki.textContent, u = c.length;
    for (e = 0; e < i && t[e] === c[e]; e++) ;
    var p = i - e;
    for (l = 1; l <= p && t[i - l] === c[u - l]; l++) ;
    return Yo = c.slice(e, 1 < l ? 1 - l : void 0);
  }
  function Xo(e) {
    var t = e.keyCode;
    return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
  }
  function Zo() {
    return !0;
  }
  function Ug() {
    return !1;
  }
  function Pt(e) {
    function t(i, l, c, u, p) {
      this._reactName = i, this._targetInst = c, this.type = l, this.nativeEvent = u, this.target = p, this.currentTarget = null;
      for (var v in e)
        e.hasOwnProperty(v) && (i = e[v], this[v] = i ? i(u) : u[v]);
      return this.isDefaultPrevented = (u.defaultPrevented != null ? u.defaultPrevented : u.returnValue === !1) ? Zo : Ug, this.isPropagationStopped = Ug, this;
    }
    return P(t.prototype, {
      preventDefault: function() {
        this.defaultPrevented = !0;
        var i = this.nativeEvent;
        i && (i.preventDefault ? i.preventDefault() : typeof i.returnValue != "unknown" && (i.returnValue = !1), this.isDefaultPrevented = Zo);
      },
      stopPropagation: function() {
        var i = this.nativeEvent;
        i && (i.stopPropagation ? i.stopPropagation() : typeof i.cancelBubble != "unknown" && (i.cancelBubble = !0), this.isPropagationStopped = Zo);
      },
      persist: function() {
      },
      isPersistent: Zo
    }), t;
  }
  var Hi = {
    eventPhase: 0,
    bubbles: 0,
    cancelable: 0,
    timeStamp: function(e) {
      return e.timeStamp || Date.now();
    },
    defaultPrevented: 0,
    isTrusted: 0
  }, Qo = Pt(Hi), Nr = P({}, Hi, { view: 0, detail: 0 }), $0 = Pt(Nr), pu, gu, Or, Jo = P({}, Nr, {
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
    getModifierState: hu,
    button: 0,
    buttons: 0,
    relatedTarget: function(e) {
      return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
    },
    movementX: function(e) {
      return "movementX" in e ? e.movementX : (e !== Or && (Or && e.type === "mousemove" ? (pu = e.screenX - Or.screenX, gu = e.screenY - Or.screenY) : gu = pu = 0, Or = e), pu);
    },
    movementY: function(e) {
      return "movementY" in e ? e.movementY : gu;
    }
  }), Lg = Pt(Jo), Y0 = P({}, Jo, { dataTransfer: 0 }), X0 = Pt(Y0), Z0 = P({}, Nr, { relatedTarget: 0 }), mu = Pt(Z0), Q0 = P({}, Hi, {
    animationName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), J0 = Pt(Q0), W0 = P({}, Hi, {
    clipboardData: function(e) {
      return "clipboardData" in e ? e.clipboardData : window.clipboardData;
    }
  }), eS = Pt(W0), tS = P({}, Hi, { data: 0 }), Ig = Pt(tS), nS = {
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
  }, iS = {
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
  }, aS = {
    Alt: "altKey",
    Control: "ctrlKey",
    Meta: "metaKey",
    Shift: "shiftKey"
  };
  function lS(e) {
    var t = this.nativeEvent;
    return t.getModifierState ? t.getModifierState(e) : (e = aS[e]) ? !!t[e] : !1;
  }
  function hu() {
    return lS;
  }
  var rS = P({}, Nr, {
    key: function(e) {
      if (e.key) {
        var t = nS[e.key] || e.key;
        if (t !== "Unidentified") return t;
      }
      return e.type === "keypress" ? (e = Xo(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? iS[e.keyCode] || "Unidentified" : "";
    },
    code: 0,
    location: 0,
    ctrlKey: 0,
    shiftKey: 0,
    altKey: 0,
    metaKey: 0,
    repeat: 0,
    locale: 0,
    getModifierState: hu,
    charCode: function(e) {
      return e.type === "keypress" ? Xo(e) : 0;
    },
    keyCode: function(e) {
      return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
    },
    which: function(e) {
      return e.type === "keypress" ? Xo(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
    }
  }), oS = Pt(rS), sS = P({}, Jo, {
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
  }), Bg = Pt(sS), cS = P({}, Hi, { submitter: 0 }), uS = Pt(cS), dS = P({}, Nr, {
    touches: 0,
    targetTouches: 0,
    changedTouches: 0,
    altKey: 0,
    metaKey: 0,
    ctrlKey: 0,
    shiftKey: 0,
    getModifierState: hu
  }), fS = Pt(dS), pS = P({}, Hi, {
    propertyName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), gS = Pt(pS), mS = P({}, Jo, {
    deltaX: function(e) {
      return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
    },
    deltaY: function(e) {
      return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
    },
    deltaZ: 0,
    deltaMode: 0
  }), hS = Pt(mS), yS = P({}, Hi, {
    newState: 0,
    oldState: 0,
    source: 0
  }), vS = Pt(yS), xS = [9, 13, 27, 32], yu = fi && "CompositionEvent" in window, Mr = null;
  fi && "documentMode" in document && (Mr = document.documentMode);
  var bS = fi && "TextEvent" in window && !Mr, Pg = fi && (!yu || Mr && 8 < Mr && 11 >= Mr), Vg = " ", qg = !1;
  function Fg(e, t) {
    switch (e) {
      case "keyup":
        return xS.indexOf(t.keyCode) !== -1;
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
  function Gg(e) {
    return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
  }
  var hl = !1;
  function SS(e, t) {
    switch (e) {
      case "compositionend":
        return Gg(t);
      case "keypress":
        return t.which !== 32 ? null : (qg = !0, Vg);
      case "textInput":
        return e = t.data, e === Vg && qg ? null : e;
      default:
        return null;
    }
  }
  function _S(e, t) {
    if (hl)
      return e === "compositionend" || !yu && Fg(e, t) ? (e = Hg(), Yo = fu = ki = null, hl = !1, e) : null;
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
        return Pg && t.locale !== "ko" ? null : t.data;
      default:
        return null;
    }
  }
  var CS = {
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
  function Kg(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t === "input" ? !!CS[e.type] : t === "textarea";
  }
  function $g(e, t, i, l) {
    gl ? ml ? ml.push(l) : ml = [l] : gl = l, t = Ws(t, "onChange"), 0 < t.length && (i = new Qo(
      "onChange",
      "change",
      null,
      i,
      l
    ), e.push({ event: i, listeners: t }));
  }
  var kr = null, Hr = null;
  function jS(e) {
    My(e, 0);
  }
  function Wo(e) {
    var t = Tr(e);
    if (Ag(t)) return e;
  }
  function Yg(e, t) {
    if (e === "change") return t;
  }
  var Xg = !1;
  if (fi) {
    var vu;
    if (fi) {
      var xu = "oninput" in document;
      if (!xu) {
        var Zg = document.createElement("div");
        Zg.setAttribute("oninput", "return;"), xu = typeof Zg.oninput == "function";
      }
      vu = xu;
    } else vu = !1;
    Xg = vu && (!document.documentMode || 9 < document.documentMode);
  }
  function Qg() {
    kr && (kr.detachEvent("onpropertychange", Jg), Hr = kr = null);
  }
  function Jg(e) {
    if (e.propertyName === "value" && Wo(Hr)) {
      var t = [];
      $g(
        t,
        Hr,
        e,
        cu(e)
      ), kg(jS, t);
    }
  }
  function wS(e, t, i) {
    e === "focusin" ? (Qg(), kr = t, Hr = i, kr.attachEvent("onpropertychange", Jg)) : e === "focusout" && Qg();
  }
  function RS(e) {
    if (e === "selectionchange" || e === "keyup" || e === "keydown")
      return Wo(Hr);
  }
  function ES(e, t) {
    if (e === "click") return Wo(t);
  }
  function AS(e, t) {
    if (e === "input" || e === "change")
      return Wo(t);
  }
  function TS(e, t) {
    return e === t && (e !== 0 || 1 / e === 1 / t) || e !== e && t !== t;
  }
  var ln = typeof Object.is == "function" ? Object.is : TS;
  function Ur(e, t) {
    if (ln(e, t)) return !0;
    if (typeof e != "object" || e === null || typeof t != "object" || t === null)
      return !1;
    var i = Object.keys(e), l = Object.keys(t);
    if (i.length !== l.length) return !1;
    for (l = 0; l < i.length; l++) {
      var c = i[l];
      if (!_r.call(t, c) || !ln(e[c], t[c]))
        return !1;
    }
    return !0;
  }
  function bu(e) {
    if (e = e || (typeof document < "u" ? document : void 0), typeof e > "u") return null;
    try {
      return e.activeElement || e.body;
    } catch {
      return e.body;
    }
  }
  function Wg(e) {
    for (; e && e.firstChild; ) e = e.firstChild;
    return e;
  }
  function em(e, t) {
    var i = Wg(e);
    e = 0;
    for (var l; i; ) {
      if (i.nodeType === 3) {
        if (l = e + i.textContent.length, e <= t && l >= t)
          return { node: i, offset: t - e };
        e = l;
      }
      e: {
        for (; i; ) {
          if (i.nextSibling) {
            i = i.nextSibling;
            break e;
          }
          i = i.parentNode;
        }
        i = void 0;
      }
      i = Wg(i);
    }
  }
  function tm(e, t) {
    return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? tm(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
  }
  function nm(e) {
    e = e != null && e.ownerDocument != null && e.ownerDocument.defaultView != null ? e.ownerDocument.defaultView : window;
    for (var t = bu(e.document); t instanceof e.HTMLIFrameElement; ) {
      try {
        var i = typeof t.contentWindow.location.href == "string";
      } catch {
        i = !1;
      }
      if (i) e = t.contentWindow;
      else break;
      t = bu(e.document);
    }
    return t;
  }
  function Su(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
  }
  var zS = fi && "documentMode" in document && 11 >= document.documentMode, yl = null, _u = null, Lr = null, Cu = !1;
  function im(e, t, i) {
    var l = i.window === i ? i.document : i.nodeType === 9 ? i : i.ownerDocument;
    Cu || yl == null || yl !== bu(l) || (l = yl, "selectionStart" in l && Su(l) ? l = { start: l.selectionStart, end: l.selectionEnd } : (l = (l.ownerDocument && l.ownerDocument.defaultView || window).getSelection(), l = {
      anchorNode: l.anchorNode,
      anchorOffset: l.anchorOffset,
      focusNode: l.focusNode,
      focusOffset: l.focusOffset
    }), Lr && Ur(Lr, l) || (Lr = l, l = Ws(_u, "onSelect"), 0 < l.length && (t = new Qo(
      "onSelect",
      "select",
      null,
      t,
      i
    ), e.push({ event: t, listeners: l }), t.target = yl)));
  }
  function Ta(e, t) {
    var i = {};
    return i[e.toLowerCase()] = t.toLowerCase(), i["Webkit" + e] = "webkit" + t, i["Moz" + e] = "moz" + t, i;
  }
  var vl = {
    animationend: Ta("Animation", "AnimationEnd"),
    animationiteration: Ta("Animation", "AnimationIteration"),
    animationstart: Ta("Animation", "AnimationStart"),
    transitionrun: Ta("Transition", "TransitionRun"),
    transitionstart: Ta("Transition", "TransitionStart"),
    transitioncancel: Ta("Transition", "TransitionCancel"),
    transitionend: Ta("Transition", "TransitionEnd")
  }, ju = {}, am = {};
  fi && (am = document.createElement("div").style, "AnimationEvent" in window || (delete vl.animationend.animation, delete vl.animationiteration.animation, delete vl.animationstart.animation), "TransitionEvent" in window || delete vl.transitionend.transition);
  function za(e) {
    if (ju[e]) return ju[e];
    if (!vl[e]) return e;
    var t = vl[e], i;
    for (i in t)
      if (t.hasOwnProperty(i) && i in am)
        return ju[e] = t[i];
    return e;
  }
  var lm = za("animationend"), rm = za("animationiteration"), om = za("animationstart"), DS = za("transitionrun"), NS = za("transitionstart"), OS = za("transitioncancel"), sm = za("transitionend"), cm = /* @__PURE__ */ new Map(), wu = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(
    " "
  );
  wu.push("scrollEnd");
  function Mn(e, t) {
    cm.set(e, t), Aa(t, [e]);
  }
  var MS = 0;
  function pi(e, t) {
    if (e.name != null && e.name !== "auto") return e.name;
    if (t.autoName !== null) return t.autoName;
    e = Ln.identifierPrefix;
    var i = MS++;
    return e = "_" + e + "t_" + i.toString(32) + "_", t.autoName = e;
  }
  function um(e) {
    if (e == null || typeof e == "string")
      return e;
    var t = null, i = Ll;
    if (i !== null)
      for (var l = 0; l < i.length; l++) {
        var c = e[i[l]];
        if (c != null) {
          if (c === "none") return "none";
          t = t == null ? c : t + (" " + c);
        }
      }
    return t ?? e.default;
  }
  function gi(e, t) {
    return e = um(e), t = um(t), t == null ? e === "auto" ? null : e : t === "auto" ? null : t;
  }
  var es = typeof reportError == "function" ? reportError : function(e) {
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
  }, yn = [], xl = 0, Ru = 0;
  function ts() {
    for (var e = xl, t = Ru = xl = 0; t < e; ) {
      var i = yn[t];
      yn[t++] = null;
      var l = yn[t];
      yn[t++] = null;
      var c = yn[t];
      yn[t++] = null;
      var u = yn[t];
      if (yn[t++] = null, l !== null && c !== null) {
        var p = l.pending;
        p === null ? c.next = c : (c.next = p.next, p.next = c), l.pending = c;
      }
      u !== 0 && dm(i, c, u);
    }
  }
  function ns(e, t, i, l) {
    yn[xl++] = e, yn[xl++] = t, yn[xl++] = i, yn[xl++] = l, Ru |= l, e.lanes |= l, e = e.alternate, e !== null && (e.lanes |= l);
  }
  function Eu(e, t, i, l) {
    return ns(e, t, i, l), is(e);
  }
  function Da(e, t) {
    return ns(e, null, null, t), is(e);
  }
  function dm(e, t, i) {
    e.lanes |= i;
    var l = e.alternate;
    l !== null && (l.lanes |= i);
    for (var c = !1, u = e.return; u !== null; )
      u.childLanes |= i, l = u.alternate, l !== null && (l.childLanes |= i), u.tag === 22 && (e = u.stateNode, e === null || e._visibility & 1 || (c = !0)), e = u, u = u.return;
    return e.tag === 3 ? (u = e.stateNode, c && t !== null && (c = 31 - nn(i), e = u.hiddenUpdates, l = e[c], l === null ? e[c] = [t] : l.push(t), t.lane = i | 536870912), u) : null;
  }
  function is(e) {
    if (50 < ro)
      throw ro = 0, Ks = null, Error(o(185));
    for (var t = e.return; t !== null; )
      e = t, t = e.return;
    return e.tag === 3 ? e.stateNode : null;
  }
  var bl = {};
  function kS(e, t, i, l) {
    this.tag = e, this.key = i, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = l, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
  }
  function $t(e, t, i, l) {
    return new kS(e, t, i, l);
  }
  function Au(e) {
    return e = e.prototype, !(!e || !e.isReactComponent);
  }
  function mi(e, t) {
    var i = e.alternate;
    return i === null ? (i = $t(
      e.tag,
      t,
      e.key,
      e.mode
    ), i.elementType = e.elementType, i.type = e.type, i.stateNode = e.stateNode, i.alternate = e, e.alternate = i) : (i.pendingProps = t, i.type = e.type, i.flags = 0, i.subtreeFlags = 0, i.deletions = null), i.flags = e.flags & 1206910976, i.childLanes = e.childLanes, i.lanes = e.lanes, i.child = e.child, i.memoizedProps = e.memoizedProps, i.memoizedState = e.memoizedState, i.updateQueue = e.updateQueue, t = e.dependencies, i.dependencies = t === null ? null : { lanes: t.lanes, firstContext: t.firstContext }, i.sibling = e.sibling, i.index = e.index, i.ref = e.ref, i.refCleanup = e.refCleanup, i;
  }
  function fm(e, t) {
    e.flags &= 1206910978;
    var i = e.alternate;
    return i === null ? (e.childLanes = 0, e.lanes = t, e.child = null, e.subtreeFlags = 0, e.memoizedProps = null, e.memoizedState = null, e.updateQueue = null, e.dependencies = null, e.stateNode = null) : (e.childLanes = i.childLanes, e.lanes = i.lanes, e.child = i.child, e.subtreeFlags = 0, e.deletions = null, e.memoizedProps = i.memoizedProps, e.memoizedState = i.memoizedState, e.updateQueue = i.updateQueue, e.type = i.type, t = i.dependencies, e.dependencies = t === null ? null : {
      lanes: t.lanes,
      firstContext: t.firstContext
    }), e;
  }
  function as(e, t, i, l, c, u) {
    var p = 0;
    if (l = e, typeof l == "function") Au(l) && (p = 1);
    else if (typeof l == "string")
      p = cC(
        e,
        i,
        tt.current
      ) ? 26 : e === "html" || e === "head" || e === "body" ? 27 : 5;
    else
      e: switch (l) {
        case Ne:
          return e = $t(31, i, t, c), e.elementType = Ne, e.lanes = u, e;
        case he:
          return Na(i.children, c, u, t);
        case se:
          p = 8, c |= 24;
          break;
        case we:
          return e = $t(12, i, t, c | 2), e.elementType = we, e.lanes = u, e;
        case q:
          return e = $t(13, i, t, c), e.elementType = q, e.lanes = u, e;
        case ee:
          return e = $t(19, i, t, c), e.elementType = ee, e.lanes = u, e;
        case He:
        case S:
          return e = c | 32, e = $t(30, i, t, e), e.elementType = S, e.lanes = u, e.stateNode = {
            autoName: null,
            paired: null,
            clones: null,
            ref: null
          }, e;
        default:
          if (typeof l == "object" && l !== null)
            switch (l.$$typeof) {
              case Re:
                p = 10;
                break e;
              case De:
                p = 9;
                break e;
              case J:
                p = 11;
                break e;
              case ce:
                p = 14;
                break e;
              case pe:
                p = 16, l = null;
                break e;
            }
          p = 29, i = Error(
            o(130, e === null ? "null" : typeof e, "")
          ), l = null;
      }
    return t = $t(p, i, t, c), t.elementType = e, t.type = l, t.lanes = u, t;
  }
  function Na(e, t, i, l) {
    return e = $t(7, e, l, t), e.lanes = i, e;
  }
  function Tu(e, t, i) {
    return e = $t(6, e, null, t), e.lanes = i, e;
  }
  function pm(e) {
    var t = $t(18, null, null, 0);
    return t.stateNode = e, t;
  }
  function zu(e, t, i) {
    return t = $t(
      4,
      e.children !== null ? e.children : [],
      e.key,
      t
    ), t.lanes = i, t.stateNode = {
      containerInfo: e.containerInfo,
      pendingChildren: null,
      implementation: e.implementation
    }, t;
  }
  var gm = /* @__PURE__ */ new WeakMap();
  function vn(e, t) {
    if (typeof e == "object" && e !== null) {
      var i = gm.get(e);
      return i !== void 0 ? i : (t = {
        value: e,
        source: t,
        stack: Sr(t)
      }, gm.set(e, t), t);
    }
    return {
      value: e,
      source: t,
      stack: Sr(t)
    };
  }
  var Sl = [], _l = 0, ls = null, Ir = 0, xn = [], bn = 0, Ui = null, Kn = 1, $n = "";
  function hi(e, t) {
    Sl[_l++] = Ir, Sl[_l++] = ls, ls = e, Ir = t;
  }
  function mm(e, t, i) {
    xn[bn++] = Kn, xn[bn++] = $n, xn[bn++] = Ui, Ui = e;
    var l = Kn;
    e = $n;
    var c = 32 - nn(l) - 1;
    l &= ~(1 << c), i += 1;
    var u = 32 - nn(t) + c;
    if (30 < u) {
      var p = c - c % 5;
      u = (l & (1 << p) - 1).toString(32), l >>= p, c -= p, Kn = 1 << 32 - nn(t) + c | i << c | l, $n = u + e;
    } else
      Kn = 1 << u | i << c | l, $n = e;
  }
  function rs(e) {
    e.return !== null && (hi(e, 1), mm(e, 1, 0));
  }
  function Du(e) {
    for (; e === ls; )
      ls = Sl[--_l], Sl[_l] = null, Ir = Sl[--_l], Sl[_l] = null;
    for (; e === Ui; )
      Ui = xn[--bn], xn[bn] = null, $n = xn[--bn], xn[bn] = null, Kn = xn[--bn], xn[bn] = null;
  }
  function hm(e, t) {
    xn[bn++] = Kn, xn[bn++] = $n, xn[bn++] = Ui, Kn = t.id, $n = t.overflow, Ui = e;
  }
  var wt = null, nt = null, Me = !1, Li = null, Sn = !1, Nu = Error(o(519));
  function Ii(e) {
    var t = Error(
      o(
        418,
        1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML",
        ""
      )
    );
    throw Br(vn(t, e)), Nu;
  }
  function ym(e) {
    var t = e.stateNode, i = e.type, l = e.memoizedProps;
    switch (t[zt] = e, t[Kt] = l, i) {
      case "dialog":
        Le("cancel", t), Le("close", t);
        break;
      case "iframe":
      case "object":
      case "embed":
        Le("load", t);
        break;
      case "video":
      case "audio":
        for (i = 0; i < so.length; i++)
          Le(so[i], t);
        break;
      case "source":
        Le("error", t);
        break;
      case "img":
      case "image":
      case "link":
        Le("error", t), Le("load", t);
        break;
      case "details":
        Le("toggle", t);
        break;
      case "input":
        Le("invalid", t), Tg(
          t,
          l.value,
          l.defaultValue,
          l.checked,
          l.defaultChecked,
          l.type,
          l.name,
          !0
        );
        break;
      case "select":
        Le("invalid", t);
        break;
      case "textarea":
        Le("invalid", t), Dg(t, l.value, l.defaultValue, l.children);
    }
    i = l.children, typeof i != "string" && typeof i != "number" && typeof i != "bigint" || t.textContent === "" + i || l.suppressHydrationWarning === !0 || Ly(t.textContent, i) ? (l.popover != null && (Le("beforetoggle", t), Le("toggle", t)), l.onScroll != null && Le("scroll", t), l.onScrollEnd != null && Le("scrollend", t), l.onClick != null && (t.onclick = Gn), t = !0) : t = !1, t || Ii(e, !0);
  }
  function os(e) {
    for (wt = e.return; wt; )
      switch (wt.tag) {
        case 5:
        case 31:
        case 13:
          Sn = !1;
          return;
        case 27:
        case 3:
          Sn = !0;
          return;
        default:
          wt = wt.return;
      }
  }
  function Cl(e) {
    if (e !== wt) return !1;
    if (!Me) return os(e), Me = !0, !1;
    var t = e.tag, i;
    if ((i = t !== 3 && t !== 27) && ((i = t === 5) && (i = e.type, i = !(i !== "form" && i !== "button") || cf(e.type, e.memoizedProps)), i = !i), i && nt && Ii(e), os(e), t === 13) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(o(317));
      nt = iv(e);
    } else if (t === 31) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(o(317));
      nt = iv(e);
    } else
      t === 27 ? (t = nt, ta(e.type) ? (e = vf, vf = null, nt = e) : nt = t) : nt = wt ? Cn(e.stateNode.nextSibling) : null;
    return !0;
  }
  function Oa() {
    nt = wt = null, Me = !1;
  }
  function Ou() {
    var e = Li;
    return e !== null && (Zt === null ? Zt = e : Zt.push.apply(
      Zt,
      e
    ), Li = null), e;
  }
  function Br(e) {
    Li === null ? Li = [e] : Li.push(e);
  }
  var Mu = xe(null), Ma = null, yi = null;
  function Bi(e, t, i) {
    ie(Mu, t._currentValue), t._currentValue = i;
  }
  function vi(e) {
    e._currentValue = Mu.current, te(Mu);
  }
  function ss(e, t, i) {
    for (; e !== null; ) {
      var l = e.alternate;
      if ((e.childLanes & t) !== t ? (e.childLanes |= t, l !== null && (l.childLanes |= t)) : l !== null && (l.childLanes & t) !== t && (l.childLanes |= t), e === i) break;
      e = e.return;
    }
  }
  function ku(e, t, i, l) {
    var c = e.child;
    for (c !== null && (c.return = e); c !== null; ) {
      var u = c.dependencies;
      if (u !== null) {
        var p = c.child;
        u = u.firstContext;
        e: for (; u !== null; ) {
          var v = u;
          u = c;
          for (var C = 0; C < t.length; C++)
            if (v.context === t[C]) {
              u.lanes |= i, v = u.alternate, v !== null && (v.lanes |= i), ss(
                u.return,
                i,
                e
              ), l || (p = null);
              break e;
            }
          u = v.next;
        }
      } else if (c.tag === 18) {
        if (p = c.return, p === null) throw Error(o(341));
        p.lanes |= i, u = p.alternate, u !== null && (u.lanes |= i), ss(p, i, e), p = null;
      } else
        c.tag === 13 && c.memoizedState !== null && c.memoizedState.dehydrated === null ? (c.lanes |= i, p = c.alternate, p !== null && (p.lanes |= i), ss(
          c.return,
          i,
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
  function ka(e, t, i, l) {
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
          ln(c.pendingProps.value, p.value) || (e !== null ? e.push(v) : e = [v]);
        }
      } else if (c === Fn.current) {
        if (p = c.alternate, p === null) throw Error(o(387));
        p.memoizedState.memoizedState !== c.memoizedState.memoizedState && (e !== null ? e.push(Yl) : e = [Yl]);
      }
      c = c.return;
    }
    return e !== null && ku(
      t,
      e,
      i,
      l
    ), t.flags |= 262144, e !== null;
  }
  function cs(e) {
    for (e = e.firstContext; e !== null; ) {
      if (!ln(
        e.context._currentValue,
        e.memoizedValue
      ))
        return !0;
      e = e.next;
    }
    return !1;
  }
  function Ha(e) {
    Ma = e, yi = null, e = e.dependencies, e !== null && (e.firstContext = null);
  }
  function Dt(e) {
    return vm(Ma, e);
  }
  function us(e, t) {
    return Ma === null && Ha(e), vm(e, t);
  }
  function vm(e, t) {
    var i = t._currentValue;
    if (t = { context: t, memoizedValue: i, next: null }, yi === null) {
      if (e === null) throw Error(o(308));
      yi = t, e.dependencies = { lanes: 0, firstContext: t }, e.flags |= 524288;
    } else yi = yi.next = t;
    return i;
  }
  var HS = typeof AbortController < "u" ? AbortController : function() {
    var e = [], t = this.signal = {
      aborted: !1,
      addEventListener: function(i, l) {
        e.push(l);
      }
    };
    this.abort = function() {
      t.aborted = !0, e.forEach(function(i) {
        return i();
      });
    };
  }, US = n.unstable_scheduleCallback, LS = n.unstable_NormalPriority, gt = {
    $$typeof: Re,
    Consumer: null,
    Provider: null,
    _currentValue: null,
    _currentValue2: null,
    _threadCount: 0
  };
  function Hu() {
    return {
      controller: new HS(),
      data: /* @__PURE__ */ new Map(),
      refCount: 0
    };
  }
  function Pr(e) {
    e.refCount--, e.refCount === 0 && US(LS, function() {
      e.controller.abort();
    });
  }
  function xm(e, t) {
    if ((e.pendingLanes & 4194048) !== 0) {
      var i = e.transitionTypes;
      for (i === null && (i = e.transitionTypes = []), e = 0; e < t.length; e++) {
        var l = t[e];
        i.indexOf(l) === -1 && i.push(l);
      }
    }
  }
  var Vr = null;
  function IS(e) {
    var t = e.transitionTypes;
    return e.transitionTypes = null, t;
  }
  var qr = null, Uu = 0, Ua = 0, jl = null;
  function BS(e, t) {
    if (qr === null) {
      var i = qr = [];
      Uu = 0, Ua = Wd(), jl = {
        status: "pending",
        value: void 0,
        then: function(l) {
          i.push(l);
        }
      };
    }
    return Uu++, t.then(bm, bm), t;
  }
  function bm() {
    if (--Uu === 0 && (Vr = null, qr !== null)) {
      jl !== null && (jl.status = "fulfilled");
      var e = qr;
      qr = null, Ua = 0, jl = null;
      for (var t = 0; t < e.length; t++) (0, e[t])();
    }
  }
  function PS(e, t) {
    var i = [], l = {
      status: "pending",
      value: null,
      reason: null,
      then: function(c) {
        i.push(c);
      }
    };
    return e.then(
      function() {
        l.status = "fulfilled", l.value = t;
        for (var c = 0; c < i.length; c++) (0, i[c])(t);
      },
      function(c) {
        for (l.status = "rejected", l.reason = c, c = 0; c < i.length; c++)
          (0, i[c])(void 0);
      }
    ), l;
  }
  var Sm = Q.S;
  Q.S = function(e, t) {
    if (py = Y(), typeof t == "object" && t !== null && typeof t.then == "function" && BS(e, t), Vr !== null)
      for (var i = Vl; i !== null; )
        xm(i, Vr), i = i.next;
    if (i = e.types, i !== null) {
      for (var l = Vl; l !== null; )
        xm(l, i), l = l.next;
      if (Ua !== 0) {
        l = Vr, l === null && (l = Vr = []);
        for (var c = 0; c < i.length; c++) {
          var u = i[c];
          l.indexOf(u) === -1 && l.push(u);
        }
      }
    }
    Sm !== null && Sm(e, t);
  };
  var La = xe(null);
  function Lu() {
    var e = La.current;
    return e !== null ? e : Je.pooledCache;
  }
  function ds(e, t) {
    t === null ? ie(La, La.current) : ie(La, t.pool);
  }
  function _m() {
    var e = Lu();
    return e === null ? null : { parent: gt._currentValue, pool: e };
  }
  var wl = Error(o(460)), Iu = Error(o(474)), fs = Error(o(542)), ps = { then: function() {
  } };
  function Cm(e) {
    return e = e.status, e === "fulfilled" || e === "rejected";
  }
  function jm(e, t, i) {
    switch (i = e[i], i === void 0 ? e.push(t) : i !== t && (t.then(Gn, Gn), t = i), t.status) {
      case "fulfilled":
        return t.value;
      case "rejected":
        throw e = t.reason, Rm(e), e === void 0 && !("reason" in t) ? Error(o(600)) : e;
      default:
        if (typeof t.status == "string") t.then(Gn, Gn);
        else {
          if (e = Je, e !== null && 100 < e.shellSuspendCounter)
            throw Error(o(482));
          e = t, e.status = "pending", e.then(
            function(l) {
              if (t.status === "pending") {
                var c = t;
                c.status = "fulfilled", c.value = l;
              }
            },
            function(l) {
              if (t.status === "pending") {
                var c = t;
                c.status = "rejected", c.reason = l;
              }
            }
          );
        }
        switch (t.status) {
          case "fulfilled":
            return t.value;
          case "rejected":
            throw e = t.reason, Rm(e), e;
        }
        throw Ba = t, wl;
    }
  }
  function Ia(e) {
    try {
      var t = e._init;
      return t(e._payload);
    } catch (i) {
      throw i !== null && typeof i == "object" && typeof i.then == "function" ? (Ba = i, wl) : i;
    }
  }
  var Ba = null;
  function wm() {
    if (Ba === null) throw Error(o(459));
    var e = Ba;
    return Ba = null, e;
  }
  function Rm(e) {
    if (e === wl || e === fs)
      throw Error(o(483));
  }
  var Rl = null, Fr = 0;
  function gs(e) {
    var t = Fr;
    return Fr += 1, Rl === null && (Rl = []), jm(Rl, e, t);
  }
  function Pi(e, t) {
    t = t.props.ref, e.ref = t !== void 0 ? t : null;
  }
  function ms(e, t) {
    throw t.$$typeof === K ? Error(o(525)) : (e = Object.prototype.toString.call(t), Error(
      o(
        31,
        e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e
      )
    ));
  }
  function Em(e) {
    function t(D, R) {
      if (e) {
        var H = D.deletions;
        H === null ? (D.deletions = [R], D.flags |= 16) : H.push(R);
      }
    }
    function i(D, R) {
      if (!e) return null;
      for (; R !== null; )
        t(D, R), R = R.sibling;
      return null;
    }
    function l(D) {
      for (var R = /* @__PURE__ */ new Map(); D !== null; )
        D.key === null ? R.set(D.index, D) : R.set(D.key, D), D = D.sibling;
      return R;
    }
    function c(D, R) {
      return D = mi(D, R), D.index = 0, D.sibling = null, D;
    }
    function u(D, R, H) {
      return D.index = H, e ? (H = D.alternate, H !== null ? (H = H.index, H < R ? (D.flags |= 2, R) : H) : (D.flags |= 134217730, R)) : (D.flags |= 1048576, R);
    }
    function p(D) {
      return e && D.alternate === null && (D.flags |= 134217730), D;
    }
    function v(D, R, H, F) {
      return R === null || R.tag !== 6 ? (R = Tu(H, D.mode, F), R.return = D, R) : (R = c(R, H), R.return = D, R);
    }
    function C(D, R, H, F) {
      var ue = H.type;
      return ue === he ? (D = L(
        D,
        R,
        H.props.children,
        F,
        H.key
      ), Pi(D, H), D) : R !== null && (R.elementType === ue || typeof ue == "object" && ue !== null && ue.$$typeof === pe && Ia(ue) === R.type) ? (R = c(R, H.props), Pi(R, H), R.return = D, R) : (R = as(
        H.type,
        H.key,
        H.props,
        null,
        D.mode,
        F
      ), Pi(R, H), R.return = D, R);
    }
    function O(D, R, H, F) {
      return R === null || R.tag !== 4 || R.stateNode.containerInfo !== H.containerInfo || R.stateNode.implementation !== H.implementation ? (R = zu(H, D.mode, F), R.return = D, R) : (R = c(R, H.children || []), R.return = D, R);
    }
    function L(D, R, H, F, ue) {
      return R === null || R.tag !== 7 ? (R = Na(
        H,
        D.mode,
        F,
        ue
      ), R.return = D, R) : (R = c(R, H), R.return = D, R);
    }
    function G(D, R, H) {
      if (typeof R == "string" && R !== "" || typeof R == "number" || typeof R == "bigint")
        return R = Tu(
          "" + R,
          D.mode,
          H
        ), R.return = D, R;
      if (typeof R == "object" && R !== null) {
        switch (R.$$typeof) {
          case le:
            return H = as(
              R.type,
              R.key,
              R.props,
              null,
              D.mode,
              H
            ), Pi(H, R), H.return = D, H;
          case fe:
            return R = zu(
              R,
              D.mode,
              H
            ), R.return = D, R;
          case pe:
            return R = Ia(R), G(D, R, H);
        }
        if (Ee(R) || ae(R))
          return R = Na(
            R,
            D.mode,
            H,
            null
          ), R.return = D, R;
        if (typeof R.then == "function")
          return G(D, gs(R), H);
        if (R.$$typeof === Re)
          return G(
            D,
            us(D, R),
            H
          );
        ms(D, R);
      }
      return null;
    }
    function z(D, R, H, F) {
      var ue = R !== null ? R.key : null;
      if (typeof H == "string" && H !== "" || typeof H == "number" || typeof H == "bigint")
        return ue !== null ? null : v(D, R, "" + H, F);
      if (typeof H == "object" && H !== null) {
        switch (H.$$typeof) {
          case le:
            return H.key === ue ? C(D, R, H, F) : null;
          case fe:
            return H.key === ue ? O(D, R, H, F) : null;
          case pe:
            return H = Ia(H), z(D, R, H, F);
        }
        if (Ee(H) || ae(H))
          return ue !== null ? null : L(D, R, H, F, null);
        if (typeof H.then == "function")
          return z(
            D,
            R,
            gs(H),
            F
          );
        if (H.$$typeof === Re)
          return z(
            D,
            R,
            us(D, H),
            F
          );
        ms(D, H);
      }
      return null;
    }
    function U(D, R, H, F, ue) {
      if (typeof F == "string" && F !== "" || typeof F == "number" || typeof F == "bigint")
        return D = D.get(H) || null, v(R, D, "" + F, ue);
      if (typeof F == "object" && F !== null) {
        switch (F.$$typeof) {
          case le:
            return D = D.get(
              F.key === null ? H : F.key
            ) || null, C(R, D, F, ue);
          case fe:
            return D = D.get(
              F.key === null ? H : F.key
            ) || null, O(R, D, F, ue);
          case pe:
            return F = Ia(F), U(
              D,
              R,
              H,
              F,
              ue
            );
        }
        if (Ee(F) || ae(F))
          return D = D.get(H) || null, L(R, D, F, ue, null);
        if (typeof F.then == "function")
          return U(
            D,
            R,
            H,
            gs(F),
            ue
          );
        if (F.$$typeof === Re)
          return U(
            D,
            R,
            H,
            us(R, F),
            ue
          );
        ms(R, F);
      }
      return null;
    }
    function re(D, R, H, F) {
      for (var ue = null, Be = null, me = R, be = R = 0, yt = null; me !== null && be < H.length; be++) {
        me.index > be ? (yt = me, me = null) : yt = me.sibling;
        var Ve = z(
          D,
          me,
          H[be],
          F
        );
        if (Ve === null) {
          me === null && (me = yt);
          break;
        }
        e && me && Ve.alternate === null && t(D, me), R = u(Ve, R, be), Be === null ? ue = Ve : Be.sibling = Ve, Be = Ve, me = yt;
      }
      if (be === H.length)
        return i(D, me), Me && hi(D, be), ue;
      if (me === null) {
        for (; be < H.length; be++)
          me = G(D, H[be], F), me !== null && (R = u(
            me,
            R,
            be
          ), Be === null ? ue = me : Be.sibling = me, Be = me);
        return Me && hi(D, be), ue;
      }
      for (me = l(me); be < H.length; be++)
        yt = U(
          me,
          D,
          be,
          H[be],
          F
        ), yt !== null && (e && (Ve = yt.alternate, Ve !== null && me.delete(Ve.key === null ? be : Ve.key)), R = u(
          yt,
          R,
          be
        ), Be === null ? ue = yt : Be.sibling = yt, Be = yt);
      return e && me.forEach(function(ra) {
        return t(D, ra);
      }), Me && hi(D, be), ue;
    }
    function de(D, R, H, F) {
      if (H == null) throw Error(o(151));
      for (var ue = null, Be = null, me = R, be = R = 0, yt = null, Ve = H.next(); me !== null && !Ve.done; be++, Ve = H.next()) {
        me.index > be ? (yt = me, me = null) : yt = me.sibling;
        var ra = z(D, me, Ve.value, F);
        if (ra === null) {
          me === null && (me = yt);
          break;
        }
        e && me && ra.alternate === null && t(D, me), R = u(ra, R, be), Be === null ? ue = ra : Be.sibling = ra, Be = ra, me = yt;
      }
      if (Ve.done)
        return i(D, me), Me && hi(D, be), ue;
      if (me === null) {
        for (; !Ve.done; be++, Ve = H.next())
          Ve = G(D, Ve.value, F), Ve !== null && (R = u(Ve, R, be), Be === null ? ue = Ve : Be.sibling = Ve, Be = Ve);
        return Me && hi(D, be), ue;
      }
      for (me = l(me); !Ve.done; be++, Ve = H.next())
        Ve = U(me, D, be, Ve.value, F), Ve !== null && (e && (yt = Ve.alternate, yt !== null && me.delete(
          yt.key === null ? be : yt.key
        )), R = u(Ve, R, be), Be === null ? ue = Ve : Be.sibling = Ve, Be = Ve);
      return e && me.forEach(function(SC) {
        return t(D, SC);
      }), Me && hi(D, be), ue;
    }
    function Te(D, R, H, F) {
      if (typeof H == "object" && H !== null && H.type === he && H.key === null && H.props.ref === void 0 && (H = H.props.children), typeof H == "object" && H !== null) {
        switch (H.$$typeof) {
          case le:
            e: {
              for (var ue = H.key; R !== null; ) {
                if (R.key === ue) {
                  if (ue = H.type, ue === he) {
                    if (R.tag === 7) {
                      i(
                        D,
                        R.sibling
                      ), F = c(
                        R,
                        H.props.children
                      ), Pi(F, H), F.return = D, D = F;
                      break e;
                    }
                  } else if (R.elementType === ue || typeof ue == "object" && ue !== null && ue.$$typeof === pe && Ia(ue) === R.type) {
                    i(
                      D,
                      R.sibling
                    ), F = c(R, H.props), Pi(F, H), F.return = D, D = F;
                    break e;
                  }
                  i(D, R);
                  break;
                } else t(D, R);
                R = R.sibling;
              }
              H.type === he ? (F = Na(
                H.props.children,
                D.mode,
                F,
                H.key
              ), Pi(F, H), F.return = D, D = F) : (F = as(
                H.type,
                H.key,
                H.props,
                null,
                D.mode,
                F
              ), Pi(F, H), F.return = D, D = F);
            }
            return p(D);
          case fe:
            e: {
              for (ue = H.key; R !== null; ) {
                if (R.key === ue)
                  if (R.tag === 4 && R.stateNode.containerInfo === H.containerInfo && R.stateNode.implementation === H.implementation) {
                    i(
                      D,
                      R.sibling
                    ), F = c(R, H.children || []), F.return = D, D = F;
                    break e;
                  } else {
                    i(D, R);
                    break;
                  }
                else t(D, R);
                R = R.sibling;
              }
              F = zu(H, D.mode, F), F.return = D, D = F;
            }
            return p(D);
          case pe:
            return H = Ia(H), Te(
              D,
              R,
              H,
              F
            );
        }
        if (Ee(H))
          return re(
            D,
            R,
            H,
            F
          );
        if (ae(H)) {
          if (ue = ae(H), typeof ue != "function") throw Error(o(150));
          return H = ue.call(H), de(
            D,
            R,
            H,
            F
          );
        }
        if (typeof H.then == "function")
          return Te(
            D,
            R,
            gs(H),
            F
          );
        if (H.$$typeof === Re)
          return Te(
            D,
            R,
            us(D, H),
            F
          );
        ms(D, H);
      }
      return typeof H == "string" && H !== "" || typeof H == "number" || typeof H == "bigint" ? (H = "" + H, R !== null && R.tag === 6 ? (i(D, R.sibling), F = c(R, H), F.return = D, D = F) : (i(D, R), F = Tu(H, D.mode, F), F.return = D, D = F), p(D)) : i(D, R);
    }
    return function(D, R, H, F) {
      try {
        Fr = 0;
        var ue = Te(
          D,
          R,
          H,
          F
        );
        return Rl = null, ue;
      } catch (me) {
        if (me === wl || me === fs) throw me;
        var Be = $t(29, me, null, D.mode);
        return Be.lanes = F, Be.return = D, Be;
      } finally {
      }
    };
  }
  var Pa = Em(!0), Am = Em(!1), Vi = !1;
  function Bu(e) {
    e.updateQueue = {
      baseState: e.memoizedState,
      firstBaseUpdate: null,
      lastBaseUpdate: null,
      shared: { pending: null, lanes: 0, hiddenCallbacks: null },
      callbacks: null
    };
  }
  function Pu(e, t) {
    e = e.updateQueue, t.updateQueue === e && (t.updateQueue = {
      baseState: e.baseState,
      firstBaseUpdate: e.firstBaseUpdate,
      lastBaseUpdate: e.lastBaseUpdate,
      shared: e.shared,
      callbacks: null
    });
  }
  function qi(e) {
    return { lane: e, tag: 0, payload: null, callback: null, next: null };
  }
  function Fi(e, t, i) {
    var l = e.updateQueue;
    if (l === null) return null;
    if (l = l.shared, (Fe & 2) !== 0) {
      var c = l.pending;
      return c === null ? t.next = t : (t.next = c.next, c.next = t), l.pending = t, t = is(e), dm(e, null, i), t;
    }
    return ns(e, l, t, i), is(e);
  }
  function Gr(e, t, i) {
    if (t = t.updateQueue, t !== null && (t = t.shared, (i & 4194048) !== 0)) {
      var l = t.lanes;
      l &= e.pendingLanes, i |= l, t.lanes = i, mg(e, i);
    }
  }
  function Vu(e, t) {
    var i = e.updateQueue, l = e.alternate;
    if (l !== null && (l = l.updateQueue, i === l)) {
      var c = null, u = null;
      if (i = i.firstBaseUpdate, i !== null) {
        do {
          var p = {
            lane: i.lane,
            tag: i.tag,
            payload: i.payload,
            callback: null,
            next: null
          };
          u === null ? c = u = p : u = u.next = p, i = i.next;
        } while (i !== null);
        u === null ? c = u = t : u = u.next = t;
      } else c = u = t;
      i = {
        baseState: l.baseState,
        firstBaseUpdate: c,
        lastBaseUpdate: u,
        shared: l.shared,
        callbacks: l.callbacks
      }, e.updateQueue = i;
      return;
    }
    e = i.lastBaseUpdate, e === null ? i.firstBaseUpdate = t : e.next = t, i.lastBaseUpdate = t;
  }
  var qu = !1;
  function Kr() {
    if (qu) {
      var e = jl;
      if (e !== null) throw e;
    }
  }
  function $r(e, t, i, l) {
    qu = !1;
    var c = e.updateQueue;
    Vi = !1;
    var u = c.firstBaseUpdate, p = c.lastBaseUpdate, v = c.shared.pending;
    if (v !== null) {
      c.shared.pending = null;
      var C = v, O = C.next;
      C.next = null, p === null ? u = O : p.next = O, p = C;
      var L = e.alternate;
      L !== null && (L = L.updateQueue, v = L.lastBaseUpdate, v !== p && (v === null ? L.firstBaseUpdate = O : v.next = O, L.lastBaseUpdate = C));
    }
    if (u !== null) {
      var G = c.baseState;
      p = 0, L = O = C = null, v = u;
      do {
        var z = v.lane & -536870913, U = z !== v.lane;
        if (U ? (Ie & z) === z : (l & z) === z) {
          z !== 0 && z === Ua && (qu = !0), L !== null && (L = L.next = {
            lane: 0,
            tag: v.tag,
            payload: v.payload,
            callback: null,
            next: null
          });
          e: {
            var re = e, de = v;
            z = t;
            var Te = i;
            switch (de.tag) {
              case 1:
                if (re = de.payload, typeof re == "function") {
                  G = re.call(Te, G, z);
                  break e;
                }
                G = re;
                break e;
              case 3:
                re.flags = re.flags & -65537 | 128;
              case 0:
                if (re = de.payload, z = typeof re == "function" ? re.call(Te, G, z) : re, z == null) break e;
                G = P({}, G, z);
                break e;
              case 2:
                Vi = !0;
            }
          }
          z = v.callback, z !== null && (e.flags |= 64, U && (e.flags |= 8192), U = c.callbacks, U === null ? c.callbacks = [z] : U.push(z));
        } else
          U = {
            lane: z,
            tag: v.tag,
            payload: v.payload,
            callback: v.callback,
            next: null
          }, L === null ? (O = L = U, C = G) : L = L.next = U, p |= z;
        if (v = v.next, v === null) {
          if (v = c.shared.pending, v === null)
            break;
          U = v, v = U.next, U.next = null, c.lastBaseUpdate = U, c.shared.pending = null;
        }
      } while (!0);
      L === null && (C = G), c.baseState = C, c.firstBaseUpdate = O, c.lastBaseUpdate = L, u === null && (c.shared.lanes = 0), Qi |= p, e.lanes = p, e.memoizedState = G;
    }
  }
  function Tm(e, t) {
    if (typeof e != "function")
      throw Error(o(191, e));
    e.call(t);
  }
  function zm(e, t) {
    var i = e.callbacks;
    if (i !== null)
      for (e.callbacks = null, e = 0; e < i.length; e++)
        Tm(i[e], t);
  }
  var Gi = xe(null), hs = xe(0);
  function Dm(e, t) {
    e = Ci, ie(hs, e), ie(Gi, t), Ci = e | t.baseLanes;
  }
  function Fu() {
    ie(hs, Ci), ie(Gi, Gi.current);
  }
  function Gu() {
    Ci = hs.current, te(Gi), te(hs);
  }
  var Nt = xe(null), Lt = null;
  function Ki(e) {
    var t = e.alternate;
    ie(Ot, Ot.current & 1), ie(Nt, e), Lt === null && (t === null || Gi.current !== null || t.memoizedState !== null) && (Lt = e);
  }
  function Ku(e) {
    ie(Ot, Ot.current), ie(Nt, e), Lt === null && (Lt = e);
  }
  function Nm(e) {
    e.tag === 22 ? (ie(Ot, Ot.current), ie(Nt, e), Lt === null && (Lt = e)) : $i();
  }
  function $i() {
    ie(Ot, Ot.current), ie(Nt, Nt.current);
  }
  function rn(e) {
    te(Nt), Lt === e && (Lt = null), te(Ot);
  }
  var Ot = xe(0);
  function Yr(e, t) {
    ie(Nt, Nt.current), ie(Ot, t);
  }
  function $u(e) {
    te(Ot), te(Nt), Lt === e && (Lt = null);
  }
  function ys(e) {
    for (var t = e; t !== null; ) {
      if (t.tag === 13) {
        var i = t.memoizedState;
        if (i !== null && (i = i.dehydrated, i === null || hf(i) || yf(i)))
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
  var xi = 0, Ae = null, Qe = null, mt = null, vs = !1, El = !1, Va = !1, xs = 0, Xr = 0, Al = null, VS = 0;
  function ot() {
    throw Error(o(321));
  }
  function Yu(e, t) {
    if (t === null) return !1;
    for (var i = 0; i < t.length && i < e.length; i++)
      if (!ln(e[i], t[i])) return !1;
    return !0;
  }
  function Xu(e, t, i, l, c, u) {
    return xi = u, Ae = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, Q.H = e === null || e.memoizedState === null ? mh : hh, Va = !1, u = i(l, c), Va = !1, El && (u = Mm(
      t,
      i,
      l,
      c
    )), Om(e), u;
  }
  function Om(e) {
    Q.H = Rs;
    var t = Qe !== null && Qe.next !== null;
    if (xi = 0, mt = Qe = Ae = null, vs = !1, Xr = 0, Al = null, t) throw Error(o(300));
    e === null || ht || (e = e.dependencies, e !== null && cs(e) && (ht = !0));
  }
  function Mm(e, t, i, l) {
    Ae = e;
    var c = 0;
    do {
      if (El && (Al = null), Xr = 0, El = !1, 25 <= c) throw Error(o(301));
      if (c += 1, mt = Qe = null, e.updateQueue != null) {
        var u = e.updateQueue;
        u.lastEffect = null, u.events = null, u.stores = null, u.memoCache != null && (u.memoCache.index = 0);
      }
      Q.H = ZS, u = t(i, l);
    } while (El);
    return u;
  }
  function qS() {
    var e = Q.H, t = e.useState()[0];
    return t = typeof t.then == "function" ? Zr(t) : t, e = e.useState()[0], (Qe !== null ? Qe.memoizedState : null) !== e && (Ae.flags |= 1024), t;
  }
  function Zu() {
    var e = xs !== 0;
    return xs = 0, e;
  }
  function Qu(e, t, i) {
    t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~i;
  }
  function Ju(e) {
    if (vs) {
      for (e = e.memoizedState; e !== null; ) {
        var t = e.queue;
        t !== null && (t.pending = null), e = e.next;
      }
      vs = !1;
    }
    xi = 0, mt = Qe = Ae = null, El = !1, Xr = xs = 0, Al = null;
  }
  function Vt() {
    var e = {
      memoizedState: null,
      baseState: null,
      baseQueue: null,
      queue: null,
      next: null
    };
    return mt === null ? Ae.memoizedState = mt = e : mt = mt.next = e, mt;
  }
  function ut() {
    if (Qe === null) {
      var e = Ae.alternate;
      e = e !== null ? e.memoizedState : null;
    } else e = Qe.next;
    var t = mt === null ? Ae.memoizedState : mt.next;
    if (t !== null)
      mt = t, Qe = e;
    else {
      if (e === null)
        throw Ae.alternate === null ? Error(o(467)) : Error(o(310));
      Qe = e, e = {
        memoizedState: Qe.memoizedState,
        baseState: Qe.baseState,
        baseQueue: Qe.baseQueue,
        queue: Qe.queue,
        next: null
      }, mt === null ? Ae.memoizedState = mt = e : mt = mt.next = e;
    }
    return mt;
  }
  function bs() {
    return { lastEffect: null, events: null, stores: null, memoCache: null };
  }
  function Zr(e) {
    var t = Xr;
    return Xr += 1, Al === null && (Al = []), e = jm(Al, e, t), t = Ae, (mt === null ? t.memoizedState : mt.next) === null && (t = t.alternate, Q.H = t === null || t.memoizedState === null ? mh : hh), e;
  }
  function Ss(e) {
    if (e !== null && typeof e == "object") {
      if (typeof e.then == "function") return Zr(e);
      if (e.$$typeof === B) return;
      if (e.$$typeof === Re) return Dt(e);
    }
    throw Error(o(438, String(e)));
  }
  function Wu(e) {
    var t = null, i = Ae.updateQueue;
    if (i !== null && (t = i.memoCache), t == null) {
      var l = Ae.alternate;
      l !== null && (l = l.updateQueue, l !== null && (l = l.memoCache, l != null && (t = {
        data: l.data.map(function(c) {
          return c.slice();
        }),
        index: 0
      })));
    }
    if (t == null && (t = { data: [], index: 0 }), i === null && (i = bs(), Ae.updateQueue = i), i.memoCache = t, i = t.data[t.index], i === void 0)
      for (i = t.data[t.index] = Array(e), l = 0; l < e; l++)
        i[l] = et;
    return t.index++, i;
  }
  function bi(e, t) {
    return typeof t == "function" ? t(e) : t;
  }
  function _s(e) {
    var t = ut();
    return ed(t, Qe, e);
  }
  function ed(e, t, i) {
    var l = e.queue;
    if (l === null) throw Error(o(311));
    l.lastRenderedReducer = i;
    var c = e.baseQueue, u = l.pending;
    if (u !== null) {
      if (c !== null) {
        var p = c.next;
        c.next = u.next, u.next = p;
      }
      t.baseQueue = c = u, l.pending = null;
    }
    if (u = e.baseState, c === null) e.memoizedState = u;
    else {
      t = c.next;
      var v = p = null, C = null, O = t, L = !1;
      do {
        var G = O.lane & -536870913;
        if (G !== O.lane ? (Ie & G) === G : (xi & G) === G) {
          var z = O.revertLane;
          if (z === 0)
            C !== null && (C = C.next = {
              lane: 0,
              revertLane: 0,
              gesture: null,
              action: O.action,
              hasEagerState: O.hasEagerState,
              eagerState: O.eagerState,
              next: null
            }), G === Ua && (L = !0);
          else if ((xi & z) === z) {
            O = O.next, z === Ua && (L = !0);
            continue;
          } else
            G = {
              lane: 0,
              revertLane: O.revertLane,
              gesture: null,
              action: O.action,
              hasEagerState: O.hasEagerState,
              eagerState: O.eagerState,
              next: null
            }, C === null ? (v = C = G, p = u) : C = C.next = G, Ae.lanes |= z, Qi |= z;
          G = O.action, Va && i(u, G), u = O.hasEagerState ? O.eagerState : i(u, G);
        } else
          z = {
            lane: G,
            revertLane: O.revertLane,
            gesture: O.gesture,
            action: O.action,
            hasEagerState: O.hasEagerState,
            eagerState: O.eagerState,
            next: null
          }, C === null ? (v = C = z, p = u) : C = C.next = z, Ae.lanes |= G, Qi |= G;
        O = O.next;
      } while (O !== null && O !== t);
      if (C === null ? p = u : C.next = v, !ln(u, e.memoizedState) && (ht = !0, L && (i = jl, i !== null)))
        throw i;
      e.memoizedState = u, e.baseState = p, e.baseQueue = C, l.lastRenderedState = u;
    }
    return c === null && (l.lanes = 0), [e.memoizedState, l.dispatch];
  }
  function td(e) {
    var t = ut(), i = t.queue;
    if (i === null) throw Error(o(311));
    i.lastRenderedReducer = e;
    var l = i.dispatch, c = i.pending, u = t.memoizedState;
    if (c !== null) {
      i.pending = null;
      var p = c = c.next;
      do
        u = e(u, p.action), p = p.next;
      while (p !== c);
      ln(u, t.memoizedState) || (ht = !0), t.memoizedState = u, t.baseQueue === null && (t.baseState = u), i.lastRenderedState = u;
    }
    return [u, l];
  }
  function km(e, t, i) {
    var l = Ae, c = ut(), u = Me;
    if (u) {
      if (i === void 0) throw Error(o(407));
      i = i();
    } else i = t();
    var p = !ln(
      (Qe || c).memoizedState,
      i
    );
    if (p && (c.memoizedState = i, ht = !0), c = c.queue, ad(Lm.bind(null, l, c, e), [
      e
    ]), e = c.getSnapshot !== t || p || mt !== null && (mt.memoizedState.tag & 1) !== 0, Tl(
      e ? 9 : 8,
      { destroy: void 0 },
      Um.bind(null, l, c, i, t),
      null
    ), e) {
      if (l.flags |= 2048, Je === null) throw Error(o(349));
      u || (xi & 127) !== 0 || Hm(l, t, i);
    }
    return i;
  }
  function Hm(e, t, i) {
    e.flags |= 16384, e = { getSnapshot: t, value: i }, t = Ae.updateQueue, t === null ? (t = bs(), Ae.updateQueue = t, t.stores = [e]) : (i = t.stores, i === null ? t.stores = [e] : i.push(e));
  }
  function Um(e, t, i, l) {
    t.value = i, t.getSnapshot = l, Im(t) && Bm(e);
  }
  function Lm(e, t, i) {
    return i(function() {
      Im(t) && Bm(e);
    });
  }
  function Im(e) {
    var t = e.getSnapshot;
    e = e.value;
    try {
      var i = t();
      return !ln(e, i);
    } catch {
      return !0;
    }
  }
  function Bm(e) {
    var t = Da(e, 2);
    t !== null && Qt(t, e, 2);
  }
  function nd(e) {
    var t = Vt();
    if (typeof e == "function") {
      var i = e;
      if (e = i(), Va) {
        Mi(!0);
        try {
          i();
        } finally {
          Mi(!1);
        }
      }
    }
    return t.memoizedState = t.baseState = e, t.queue = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: bi,
      lastRenderedState: e
    }, t;
  }
  function Pm(e, t, i, l) {
    return e.baseState = i, ed(
      e,
      Qe,
      typeof l == "function" ? l : bi
    );
  }
  function FS(e, t, i, l, c) {
    if (ws(e)) throw Error(o(485));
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
      Q.T !== null ? i(!0) : u.isTransition = !1, l(u), i = t.pending, i === null ? (u.next = t.pending = u, Vm(t, u)) : (u.next = i.next, t.pending = i.next = u);
    }
  }
  function Vm(e, t) {
    var i = t.action, l = t.payload, c = e.state;
    if (t.isTransition) {
      var u = Q.T, p = {};
      p.types = u !== null ? u.types : null, Q.T = p;
      try {
        var v = i(c, l), C = Q.S;
        C !== null && C(p, v), qm(e, t, v);
      } catch (O) {
        id(e, t, O);
      } finally {
        u !== null && p.types !== null && (u.types = p.types), Q.T = u;
      }
    } else
      try {
        u = i(c, l), qm(e, t, u);
      } catch (O) {
        id(e, t, O);
      }
  }
  function qm(e, t, i) {
    i !== null && typeof i == "object" && typeof i.then == "function" ? i.then(
      function(l) {
        Fm(e, t, l);
      },
      function(l) {
        return id(e, t, l);
      }
    ) : Fm(e, t, i);
  }
  function Fm(e, t, i) {
    t.status = "fulfilled", t.value = i, Gm(t), e.state = i, t = e.pending, t !== null && (i = t.next, i === t ? e.pending = null : (i = i.next, t.next = i, Vm(e, i)));
  }
  function id(e, t, i) {
    var l = e.pending;
    if (e.pending = null, l !== null) {
      l = l.next;
      do
        t.status = "rejected", t.reason = i, Gm(t), t = t.next;
      while (t !== l);
    }
    e.action = null;
  }
  function Gm(e) {
    e = e.listeners;
    for (var t = 0; t < e.length; t++) (0, e[t])();
  }
  function Km(e, t) {
    return t;
  }
  function $m(e, t) {
    if (Me) {
      var i = Je.formState;
      if (i !== null) {
        e: {
          var l = Ae;
          if (Me) {
            if (nt) {
              t: {
                for (var c = nt, u = Sn; c.nodeType !== 8; ) {
                  if (!u) {
                    c = null;
                    break t;
                  }
                  if (c = Cn(
                    c.nextSibling
                  ), c === null) {
                    c = null;
                    break t;
                  }
                }
                u = c.data, c = u === "F!" || u === "F" ? c : null;
              }
              if (c) {
                nt = Cn(
                  c.nextSibling
                ), l = c.data === "F!";
                break e;
              }
            }
            Ii(l);
          }
          l = !1;
        }
        l && (t = i[0]);
      }
    }
    return i = Vt(), i.memoizedState = i.baseState = t, l = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: Km,
      lastRenderedState: t
    }, i.queue = l, i = fh.bind(
      null,
      Ae,
      l
    ), l.dispatch = i, l = nd(!1), u = cd.bind(
      null,
      Ae,
      !1,
      l.queue
    ), l = Vt(), c = {
      state: t,
      dispatch: null,
      action: e,
      pending: null
    }, l.queue = c, i = FS.bind(
      null,
      Ae,
      c,
      u,
      i
    ), c.dispatch = i, l.memoizedState = e, [t, i, !1];
  }
  function Ym(e) {
    var t = ut();
    return Xm(t, Qe, e);
  }
  function Xm(e, t, i) {
    if (t = ed(
      e,
      t,
      Km
    )[0], e = _s(bi)[0], typeof t == "object" && t !== null && typeof t.then == "function")
      try {
        var l = Zr(t);
      } catch (p) {
        throw p === wl ? fs : p;
      }
    else l = t;
    t = ut();
    var c = t.queue, u = c.dispatch;
    return i !== t.memoizedState && (Ae.flags |= 2048, Tl(
      9,
      { destroy: void 0 },
      GS.bind(null, c, i),
      null
    )), [l, u, e];
  }
  function GS(e, t) {
    e.action = t;
  }
  function Zm(e) {
    var t = ut(), i = Qe;
    if (i !== null)
      return Xm(t, i, e);
    ut(), t = t.memoizedState, i = ut();
    var l = i.queue.dispatch;
    return i.memoizedState = e, [t, l, !1];
  }
  function Tl(e, t, i, l) {
    return e = { tag: e, create: i, deps: l, inst: t, next: null }, t = Ae.updateQueue, t === null && (t = bs(), Ae.updateQueue = t), i = t.lastEffect, i === null ? t.lastEffect = e.next = e : (l = i.next, i.next = e, e.next = l, t.lastEffect = e), e;
  }
  function Qm() {
    return ut().memoizedState;
  }
  function Cs(e, t, i, l) {
    var c = Vt();
    Ae.flags |= e, c.memoizedState = Tl(
      1 | t,
      { destroy: void 0 },
      i,
      l === void 0 ? null : l
    );
  }
  function js(e, t, i, l) {
    var c = ut();
    l = l === void 0 ? null : l;
    var u = c.memoizedState.inst;
    Qe !== null && l !== null && Yu(l, Qe.memoizedState.deps) ? c.memoizedState = Tl(t, u, i, l) : (Ae.flags |= e, c.memoizedState = Tl(
      1 | t,
      u,
      i,
      l
    ));
  }
  function Jm(e, t) {
    Cs(8390656, 8, e, t);
  }
  function ad(e, t) {
    js(2048, 8, e, t);
  }
  function KS(e) {
    Ae.flags |= 4;
    var t = Ae.updateQueue;
    if (t === null)
      t = bs(), Ae.updateQueue = t, t.events = [e];
    else {
      var i = t.events;
      i === null ? t.events = [e] : i.push(e);
    }
  }
  function Wm(e) {
    var t = ut().memoizedState;
    return KS({ ref: t, nextImpl: e }), function() {
      if ((Fe & 2) !== 0) throw Error(o(440));
      return t.impl.apply(void 0, arguments);
    };
  }
  function eh(e, t) {
    return js(4, 2, e, t);
  }
  function th(e, t) {
    return js(4, 4, e, t);
  }
  function nh(e, t) {
    if (typeof t == "function") {
      e = e();
      var i = t(e);
      return function() {
        typeof i == "function" ? i() : t(null);
      };
    }
    if (t != null)
      return e = e(), t.current = e, function() {
        t.current = null;
      };
  }
  function ih(e, t, i) {
    i = i != null ? i.concat([e]) : null, js(4, 4, nh.bind(null, t, e), i);
  }
  function ld() {
  }
  function ah(e, t) {
    var i = ut();
    t = t === void 0 ? null : t;
    var l = i.memoizedState;
    return t !== null && Yu(t, l[1]) ? l[0] : (i.memoizedState = [e, t], e);
  }
  function lh(e, t) {
    var i = ut();
    t = t === void 0 ? null : t;
    var l = i.memoizedState;
    if (t !== null && Yu(t, l[1]))
      return l[0];
    if (l = e(), Va) {
      Mi(!0);
      try {
        e();
      } finally {
        Mi(!1);
      }
    }
    return i.memoizedState = [l, t], l;
  }
  function rd(e, t, i) {
    return i === void 0 || (xi & 1073741824) !== 0 && (Ie & 261930) === 0 ? e.memoizedState = t : (e.memoizedState = i, e = my(), Ae.lanes |= e, Qi |= e, i);
  }
  function rh(e, t, i, l) {
    return ln(i, t) ? i : Gi.current !== null ? (e = rd(e, i, l), ln(e, t) || (ht = !0), e) : (xi & 106) === 0 || (xi & 1073741824) !== 0 && (Ie & 261930) === 0 ? (ht = !0, e.memoizedState = i) : (e = my(), Ae.lanes |= e, Qi |= e, t);
  }
  function oh(e, t, i, l, c) {
    var u = oe.p;
    oe.p = u !== 0 && 8 > u ? u : 8;
    var p = Q.T, v = {};
    v.types = p !== null ? p.types : null, Q.T = v, cd(e, !1, t, i);
    try {
      var C = c(), O = Q.S;
      if (O !== null && O(v, C), C !== null && typeof C == "object" && typeof C.then == "function") {
        var L = PS(
          C,
          l
        );
        Qr(
          e,
          t,
          L,
          un(e)
        );
      } else
        Qr(
          e,
          t,
          l,
          un(e)
        );
    } catch (G) {
      Qr(
        e,
        t,
        { then: function() {
        }, status: "rejected", reason: G },
        un()
      );
    } finally {
      oe.p = u, p !== null && v.types !== null && (p.types = v.types), Q.T = p;
    }
  }
  function $S() {
  }
  function od(e, t, i, l) {
    if (e.tag !== 5) throw Error(o(476));
    var c = sh(e).queue;
    oh(
      e,
      c,
      t,
      Ze,
      i === null ? $S : function() {
        return ch(e), i(l);
      }
    );
  }
  function sh(e) {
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
        lastRenderedReducer: bi,
        lastRenderedState: Ze
      },
      next: null
    };
    var i = {};
    return t.next = {
      memoizedState: i,
      baseState: i,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: bi,
        lastRenderedState: i
      },
      next: null
    }, e.memoizedState = t, e = e.alternate, e !== null && (e.memoizedState = t), t;
  }
  function ch(e) {
    var t = sh(e);
    t.next === null && (t = e.alternate.memoizedState), Qr(
      e,
      t.next.queue,
      {},
      un()
    );
  }
  function sd() {
    return Dt(Yl);
  }
  function uh() {
    return ut().memoizedState;
  }
  function dh() {
    return ut().memoizedState;
  }
  function YS(e) {
    for (var t = e.return; t !== null; ) {
      switch (t.tag) {
        case 24:
        case 3:
          var i = un();
          e = qi(i);
          var l = Fi(t, e, i);
          l !== null && (Qt(l, t, i), Gr(l, t, i)), t = { cache: Hu() }, e.payload = t;
          return;
      }
      t = t.return;
    }
  }
  function XS(e, t, i) {
    var l = un();
    i = {
      lane: l,
      revertLane: 0,
      gesture: null,
      action: i,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, ws(e) ? ph(t, i) : (i = Eu(e, t, i, l), i !== null && (Qt(i, e, l), gh(i, t, l)));
  }
  function fh(e, t, i) {
    var l = un();
    Qr(e, t, i, l);
  }
  function Qr(e, t, i, l) {
    var c = {
      lane: l,
      revertLane: 0,
      gesture: null,
      action: i,
      hasEagerState: !1,
      eagerState: null,
      next: null
    };
    if (ws(e)) ph(t, c);
    else {
      var u = e.alternate;
      if (e.lanes === 0 && (u === null || u.lanes === 0) && (u = t.lastRenderedReducer, u !== null))
        try {
          var p = t.lastRenderedState, v = u(p, i);
          if (c.hasEagerState = !0, c.eagerState = v, ln(v, p))
            return ns(e, t, c, 0), Je === null && ts(), !1;
        } catch {
        } finally {
        }
      if (i = Eu(e, t, c, l), i !== null)
        return Qt(i, e, l), gh(i, t, l), !0;
    }
    return !1;
  }
  function cd(e, t, i, l) {
    if (l = {
      lane: 2,
      revertLane: Wd(),
      gesture: null,
      action: l,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, ws(e)) {
      if (t) throw Error(o(479));
    } else
      t = Eu(
        e,
        i,
        l,
        2
      ), t !== null && Qt(t, e, 2);
  }
  function ws(e) {
    var t = e.alternate;
    return e === Ae || t !== null && t === Ae;
  }
  function ph(e, t) {
    El = vs = !0;
    var i = e.pending;
    i === null ? t.next = t : (t.next = i.next, i.next = t), e.pending = t;
  }
  function gh(e, t, i) {
    if ((i & 4194048) !== 0) {
      var l = t.lanes;
      l &= e.pendingLanes, i |= l, t.lanes = i, mg(e, i);
    }
  }
  var Rs = {
    readContext: Dt,
    use: Ss,
    useCallback: ot,
    useContext: ot,
    useEffect: ot,
    useImperativeHandle: ot,
    useLayoutEffect: ot,
    useInsertionEffect: ot,
    useMemo: ot,
    useReducer: ot,
    useRef: ot,
    useState: ot,
    useDebugValue: ot,
    useDeferredValue: ot,
    useTransition: ot,
    useSyncExternalStore: ot,
    useId: ot,
    useHostTransitionStatus: ot,
    useFormState: ot,
    useActionState: ot,
    useOptimistic: ot,
    useMemoCache: ot,
    useCacheRefresh: ot,
    useEffectEvent: ot
  }, mh = {
    readContext: Dt,
    use: Ss,
    useCallback: function(e, t) {
      return Vt().memoizedState = [
        e,
        t === void 0 ? null : t
      ], e;
    },
    useContext: Dt,
    useEffect: Jm,
    useImperativeHandle: function(e, t, i) {
      i = i != null ? i.concat([e]) : null, Cs(
        4194308,
        4,
        nh.bind(null, t, e),
        i
      );
    },
    useLayoutEffect: function(e, t) {
      return Cs(4194308, 4, e, t);
    },
    useInsertionEffect: function(e, t) {
      Cs(4, 2, e, t);
    },
    useMemo: function(e, t) {
      var i = Vt();
      t = t === void 0 ? null : t;
      var l = e();
      if (Va) {
        Mi(!0);
        try {
          e();
        } finally {
          Mi(!1);
        }
      }
      return i.memoizedState = [l, t], l;
    },
    useReducer: function(e, t, i) {
      var l = Vt();
      if (i !== void 0) {
        var c = i(t);
        if (Va) {
          Mi(!0);
          try {
            i(t);
          } finally {
            Mi(!1);
          }
        }
      } else c = t;
      return l.memoizedState = l.baseState = c, e = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: e,
        lastRenderedState: c
      }, l.queue = e, e = e.dispatch = XS.bind(
        null,
        Ae,
        e
      ), [l.memoizedState, e];
    },
    useRef: function(e) {
      var t = Vt();
      return e = { current: e }, t.memoizedState = e;
    },
    useState: function(e) {
      e = nd(e);
      var t = e.queue, i = fh.bind(null, Ae, t);
      return t.dispatch = i, [e.memoizedState, i];
    },
    useDebugValue: ld,
    useDeferredValue: function(e, t) {
      var i = Vt();
      return rd(i, e, t);
    },
    useTransition: function() {
      var e = nd(!1);
      return e = oh.bind(
        null,
        Ae,
        e.queue,
        !0,
        !1
      ), Vt().memoizedState = e, [!1, e];
    },
    useSyncExternalStore: function(e, t, i) {
      var l = Ae, c = Vt();
      if (Me) {
        if (i === void 0)
          throw Error(o(407));
        i = i();
      } else {
        if (i = t(), Je === null)
          throw Error(o(349));
        (Ie & 127) !== 0 || Hm(l, t, i);
      }
      c.memoizedState = i;
      var u = { value: i, getSnapshot: t };
      return c.queue = u, Jm(Lm.bind(null, l, u, e), [
        e
      ]), l.flags |= 2048, Tl(
        9,
        { destroy: void 0 },
        Um.bind(
          null,
          l,
          u,
          i,
          t
        ),
        null
      ), i;
    },
    useId: function() {
      var e = Vt(), t = Je.identifierPrefix;
      if (Me) {
        var i = $n, l = Kn;
        i = (l & ~(1 << 32 - nn(l) - 1)).toString(32) + i, t = "_" + t + "R_" + i, i = xs++, 0 < i && (t += "H" + i.toString(32)), t += "_";
      } else
        i = VS++, t = "_" + t + "r_" + i.toString(32) + "_";
      return e.memoizedState = t;
    },
    useHostTransitionStatus: sd,
    useFormState: $m,
    useActionState: $m,
    useOptimistic: function(e) {
      var t = Vt();
      t.memoizedState = t.baseState = e;
      var i = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: null,
        lastRenderedState: null
      };
      return t.queue = i, t = cd.bind(
        null,
        Ae,
        !0,
        i
      ), i.dispatch = t, [e, t];
    },
    useMemoCache: Wu,
    useCacheRefresh: function() {
      return Vt().memoizedState = YS.bind(
        null,
        Ae
      );
    },
    useEffectEvent: function(e) {
      var t = Vt(), i = { impl: e };
      return t.memoizedState = i, function() {
        if ((Fe & 2) !== 0)
          throw Error(o(440));
        return i.impl.apply(void 0, arguments);
      };
    }
  }, hh = {
    readContext: Dt,
    use: Ss,
    useCallback: ah,
    useContext: Dt,
    useEffect: ad,
    useImperativeHandle: ih,
    useInsertionEffect: eh,
    useLayoutEffect: th,
    useMemo: lh,
    useReducer: _s,
    useRef: Qm,
    useState: function() {
      return _s(bi);
    },
    useDebugValue: ld,
    useDeferredValue: function(e, t) {
      var i = ut();
      return rh(
        i,
        Qe.memoizedState,
        e,
        t
      );
    },
    useTransition: function() {
      var e = _s(bi)[0], t = ut().memoizedState;
      return [
        typeof e == "boolean" ? e : Zr(e),
        t
      ];
    },
    useSyncExternalStore: km,
    useId: uh,
    useHostTransitionStatus: sd,
    useFormState: Ym,
    useActionState: Ym,
    useOptimistic: function(e, t) {
      var i = ut();
      return Pm(i, Qe, e, t);
    },
    useMemoCache: Wu,
    useCacheRefresh: dh,
    useEffectEvent: Wm
  }, ZS = {
    readContext: Dt,
    use: Ss,
    useCallback: ah,
    useContext: Dt,
    useEffect: ad,
    useImperativeHandle: ih,
    useInsertionEffect: eh,
    useLayoutEffect: th,
    useMemo: lh,
    useReducer: td,
    useRef: Qm,
    useState: function() {
      return td(bi);
    },
    useDebugValue: ld,
    useDeferredValue: function(e, t) {
      var i = ut();
      return Qe === null ? rd(i, e, t) : rh(
        i,
        Qe.memoizedState,
        e,
        t
      );
    },
    useTransition: function() {
      var e = td(bi)[0], t = ut().memoizedState;
      return [
        typeof e == "boolean" ? e : Zr(e),
        t
      ];
    },
    useSyncExternalStore: km,
    useId: uh,
    useHostTransitionStatus: sd,
    useFormState: Zm,
    useActionState: Zm,
    useOptimistic: function(e, t) {
      var i = ut();
      return Qe !== null ? Pm(i, Qe, e, t) : (i.baseState = e, [e, i.queue.dispatch]);
    },
    useMemoCache: Wu,
    useCacheRefresh: dh,
    useEffectEvent: Wm
  };
  function ud(e, t, i, l) {
    t = e.memoizedState, i = i(l, t), i = i == null ? t : P({}, t, i), e.memoizedState = i, e.lanes === 0 && (e.updateQueue.baseState = i);
  }
  var dd = {
    enqueueSetState: function(e, t, i) {
      e = e._reactInternals;
      var l = un(), c = qi(l);
      c.payload = t, i != null && (c.callback = i), t = Fi(e, c, l), t !== null && (Qt(t, e, l), Gr(t, e, l));
    },
    enqueueReplaceState: function(e, t, i) {
      e = e._reactInternals;
      var l = un(), c = qi(l);
      c.tag = 1, c.payload = t, i != null && (c.callback = i), t = Fi(e, c, l), t !== null && (Qt(t, e, l), Gr(t, e, l));
    },
    enqueueForceUpdate: function(e, t) {
      e = e._reactInternals;
      var i = un(), l = qi(i);
      l.tag = 2, t != null && (l.callback = t), t = Fi(e, l, i), t !== null && (Qt(t, e, i), Gr(t, e, i));
    }
  };
  function yh(e, t, i, l, c, u, p) {
    return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(l, u, p) : t.prototype && t.prototype.isPureReactComponent ? !Ur(i, l) || !Ur(c, u) : !0;
  }
  function vh(e, t, i, l) {
    e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(i, l), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(i, l), t.state !== e && dd.enqueueReplaceState(t, t.state, null);
  }
  function qa(e, t) {
    var i = t;
    if ("ref" in t) {
      i = {};
      for (var l in t)
        l !== "ref" && (i[l] = t[l]);
    }
    if (e = e.defaultProps) {
      i === t && (i = P({}, i));
      for (var c in e)
        i[c] === void 0 && (i[c] = e[c]);
    }
    return i;
  }
  function xh(e) {
    es(e);
  }
  function bh(e) {
    console.error(e);
  }
  function Sh(e) {
    es(e);
  }
  function Es(e, t) {
    try {
      var i = e.onUncaughtError;
      i(t.value, { componentStack: t.stack });
    } catch (l) {
      setTimeout(function() {
        throw l;
      });
    }
  }
  function _h(e, t, i) {
    try {
      var l = e.onCaughtError;
      l(i.value, {
        componentStack: i.stack,
        errorBoundary: t.tag === 1 ? t.stateNode : null
      });
    } catch (c) {
      setTimeout(function() {
        throw c;
      });
    }
  }
  function fd(e, t, i) {
    return i = qi(i), i.tag = 3, i.payload = { element: null }, i.callback = function() {
      Es(e, t);
    }, i;
  }
  function Ch(e) {
    return e = qi(e), e.tag = 3, e;
  }
  function jh(e, t, i, l) {
    var c = i.type.getDerivedStateFromError;
    if (typeof c == "function") {
      var u = l.value;
      e.payload = function() {
        return c(u);
      }, e.callback = function() {
        _h(t, i, l);
      };
    }
    var p = i.stateNode;
    p !== null && typeof p.componentDidCatch == "function" && (e.callback = function() {
      _h(t, i, l), typeof c != "function" && (Ji === null ? Ji = /* @__PURE__ */ new Set([this]) : Ji.add(this));
      var v = l.stack;
      this.componentDidCatch(l.value, {
        componentStack: v !== null ? v : ""
      });
    });
  }
  function QS(e, t, i, l, c) {
    if (i.flags |= 32768, l !== null && typeof l == "object" && typeof l.then == "function") {
      if (t = i.alternate, t !== null && ka(
        t,
        i,
        c,
        !0
      ), i = Nt.current, i !== null) {
        switch (i.tag) {
          case 31:
          case 13:
          case 19:
            return Lt === null ? Ys() : i.alternate === null && st === 0 && (st = 3), i.flags &= -257, i.flags |= 65536, i.lanes = c, l === ps ? i.flags |= 16384 : (t = i.updateQueue, t === null ? i.updateQueue = /* @__PURE__ */ new Set([l]) : t.add(l), Zd(e, l, c)), !1;
          case 22:
            return i.flags |= 65536, l === ps ? i.flags |= 16384 : (t = i.updateQueue, t === null ? (t = {
              transitions: null,
              markerInstances: null,
              retryQueue: /* @__PURE__ */ new Set([l])
            }, i.updateQueue = t) : (i = t.retryQueue, i === null ? t.retryQueue = /* @__PURE__ */ new Set([l]) : i.add(l)), Zd(e, l, c)), !1;
        }
        throw Error(o(435, i.tag));
      }
      return Zd(e, l, c), Ys(), !1;
    }
    if (Me)
      return t = Nt.current, t !== null ? ((t.flags & 65536) === 0 && (t.flags |= 256), t.flags |= 65536, t.lanes = c, l !== Nu && (e = Error(o(422), { cause: l }), Br(vn(e, i)))) : (l !== Nu && (t = Error(o(423), {
        cause: l
      }), Br(
        vn(t, i)
      )), e = e.current.alternate, e.flags |= 65536, c &= -c, e.lanes |= c, l = vn(l, i), c = fd(
        e.stateNode,
        l,
        c
      ), Vu(e, c), st !== 4 && (st = 2)), !1;
    var u = Error(o(520), { cause: l });
    if (u = vn(u, i), lo === null ? lo = [u] : lo.push(u), st !== 4 && (st = 2), t === null) return !0;
    l = vn(l, i), i = t;
    do {
      switch (i.tag) {
        case 3:
          return i.flags |= 65536, e = c & -c, i.lanes |= e, e = fd(i.stateNode, l, e), Vu(i, e), !1;
        case 1:
          if (t = i.type, u = i.stateNode, (i.flags & 128) === 0 && (typeof t.getDerivedStateFromError == "function" || u !== null && typeof u.componentDidCatch == "function" && (Ji === null || !Ji.has(u))))
            return i.flags |= 65536, c &= -c, i.lanes |= c, c = Ch(c), jh(
              c,
              e,
              i,
              l
            ), Vu(i, c), !1;
          break;
        case 22:
          if (i.memoizedState !== null)
            return i.flags |= 65536, !1;
      }
      i = i.return;
    } while (i !== null);
    return !1;
  }
  var pd = Error(o(461)), ht = !1;
  function St(e, t, i, l) {
    t.child = e === null ? Am(t, null, i, l) : Pa(
      t,
      e.child,
      i,
      l
    );
  }
  function wh(e, t, i, l, c) {
    i = i.render;
    var u = t.ref;
    if ("ref" in l) {
      var p = {};
      for (var v in l)
        v !== "ref" && (p[v] = l[v]);
    } else p = l;
    return Ha(t), l = Xu(
      e,
      t,
      i,
      p,
      u,
      c
    ), v = Zu(), e !== null && !ht ? (Qu(e, t, c), Si(e, t, c)) : (Me && v && rs(t), t.flags |= 1, St(e, t, l, c), t.child);
  }
  function Rh(e, t, i, l, c) {
    if (e === null) {
      var u = i.type;
      return typeof u == "function" && !Au(u) && u.defaultProps === void 0 && i.compare === null ? (t.tag = 15, t.type = u, Eh(
        e,
        t,
        u,
        l,
        c
      )) : (e = as(
        i.type,
        null,
        l,
        t,
        t.mode,
        c
      ), e.ref = t.ref, e.return = t, t.child = e);
    }
    if (u = e.child, !Sd(e, c)) {
      var p = u.memoizedProps;
      if (i = i.compare, i = i !== null ? i : Ur, i(p, l) && e.ref === t.ref)
        return Si(e, t, c);
    }
    return t.flags |= 1, e = mi(u, l), e.ref = t.ref, e.return = t, t.child = e;
  }
  function Eh(e, t, i, l, c) {
    if (e !== null) {
      var u = e.memoizedProps;
      if (Ur(u, l) && e.ref === t.ref)
        if (ht = !1, t.pendingProps = l = u, Sd(e, c))
          (e.flags & 131072) !== 0 && (ht = !0);
        else
          return t.lanes = e.lanes, Si(e, t, c);
    }
    return gd(
      e,
      t,
      i,
      l,
      c
    );
  }
  function Ah(e, t, i, l) {
    var c = l.children, u = e !== null ? e.memoizedState : null;
    if (e === null && t.stateNode === null && (t.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), l.mode === "hidden") {
      if ((t.flags & 128) !== 0) {
        if (u = u !== null ? u.baseLanes | i : i, e !== null) {
          for (l = t.child = e.child, c = 0; l !== null; )
            c = c | l.lanes | l.childLanes, l = l.sibling;
          l = c & ~u;
        } else l = 0, t.child = null;
        return Th(
          e,
          t,
          u,
          i,
          l
        );
      }
      if ((i & 536870912) !== 0)
        t.memoizedState = { baseLanes: 0, cachePool: null }, e !== null && ds(
          t,
          u !== null ? u.cachePool : null
        ), u !== null ? Dm(t, u) : Fu(), Nm(t);
      else
        return l = t.lanes = 536870912, Th(
          e,
          t,
          u !== null ? u.baseLanes | i : i,
          i,
          l
        );
    } else
      u !== null ? (ds(t, u.cachePool), Dm(t, u), $i(), t.memoizedState = null) : (e !== null && ds(t, null), Fu(), $i());
    return St(e, t, c, i), t.child;
  }
  function Jr(e, t) {
    return e !== null && e.tag === 22 || t.stateNode !== null || (t.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), t.sibling;
  }
  function Th(e, t, i, l, c) {
    var u = Lu();
    return u = u === null ? null : { parent: gt._currentValue, pool: u }, t.memoizedState = {
      baseLanes: i,
      cachePool: u
    }, e !== null && ds(t, null), Fu(), Nm(t), e !== null && ka(e, t, l, !0), t.childLanes = c, null;
  }
  function As(e, t) {
    return t = Ts(
      { mode: t.mode, children: t.children },
      e.mode
    ), t.ref = e.ref, e.child = t, t.return = e, t;
  }
  function zh(e, t, i) {
    return Pa(t, e.child, null, i), e = As(t, t.pendingProps), e.flags |= 2, rn(t), t.memoizedState = null, e;
  }
  function JS(e, t, i) {
    var l = t.pendingProps, c = (t.flags & 128) !== 0;
    if (t.flags &= -129, e === null) {
      if (Me) {
        if (l.mode === "hidden")
          return e = As(t, l), t.lanes = 536870912, e.memoizedState = { baseLanes: 0, cachePool: null }, Jr(null, e);
        if (Ku(t), (e = nt) ? (e = nv(
          e,
          Sn
        ), e = e !== null && e.data === "&" ? e : null, e !== null && (t.memoizedState = {
          dehydrated: e,
          treeContext: Ui !== null ? { id: Kn, overflow: $n } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, i = pm(e), i.return = t, t.child = i, wt = t, nt = null)) : e = null, e === null) throw Ii(t);
        return t.lanes = 536870912, null;
      }
      return As(t, l);
    }
    var u = e.memoizedState;
    if (u !== null) {
      var p = u.dehydrated;
      if (Ku(t), c)
        if (t.flags & 256)
          t.flags &= -257, t = zh(
            e,
            t,
            i
          );
        else if (t.memoizedState !== null)
          t.child = e.child, t.flags |= 128, t = null;
        else throw Error(o(558));
      else if (ht || ka(e, t, i, !1), c = (i & e.childLanes) !== 0, ht || c) {
        if (Gi.current === null) {
          if (l = Je, l !== null && (p = hg(l, i), p !== 0 && p !== u.retryLane))
            throw u.retryLane = p, Da(e, p), Qt(l, e, p), pd;
          Ys();
        }
        t = zh(
          e,
          t,
          i
        );
      } else
        e = u.treeContext, nt = Cn(p.nextSibling), wt = t, Me = !0, Li = null, Sn = !1, e !== null && hm(t, e), t = As(t, l), t.flags |= 134221824;
      return t;
    }
    return e = mi(e.child, {
      mode: l.mode,
      children: l.children
    }), e.ref = t.ref, t.child = e, e.return = t, e;
  }
  function zl(e, t) {
    var i = t.ref;
    if (i === null)
      e !== null && e.ref !== null && (t.flags |= 4194816);
    else {
      if (typeof i != "function" && typeof i != "object")
        throw Error(o(284));
      (e === null || e.ref !== i) && (t.flags |= 4194816);
    }
  }
  function gd(e, t, i, l, c) {
    return Ha(t), i = Xu(
      e,
      t,
      i,
      l,
      void 0,
      c
    ), l = Zu(), e !== null && !ht ? (Qu(e, t, c), Si(e, t, c)) : (Me && l && rs(t), t.flags |= 1, St(e, t, i, c), t.child);
  }
  function Dh(e, t, i, l, c, u) {
    return Ha(t), t.updateQueue = null, i = Mm(
      t,
      l,
      i,
      c
    ), Om(e), l = Zu(), e !== null && !ht ? (Qu(e, t, u), Si(e, t, u)) : (Me && l && rs(t), t.flags |= 1, St(e, t, i, u), t.child);
  }
  function Nh(e, t, i, l, c) {
    if (Ha(t), t.stateNode === null) {
      var u = bl, p = i.contextType;
      typeof p == "object" && p !== null && (u = Dt(p)), u = new i(l, u), t.memoizedState = u.state !== null && u.state !== void 0 ? u.state : null, u.updater = dd, t.stateNode = u, u._reactInternals = t, u = t.stateNode, u.props = l, u.state = t.memoizedState, u.refs = {}, Bu(t), p = i.contextType, u.context = typeof p == "object" && p !== null ? Dt(p) : bl, u.state = t.memoizedState, p = i.getDerivedStateFromProps, typeof p == "function" && (ud(
        t,
        i,
        p,
        l
      ), u.state = t.memoizedState), typeof i.getDerivedStateFromProps == "function" || typeof u.getSnapshotBeforeUpdate == "function" || typeof u.UNSAFE_componentWillMount != "function" && typeof u.componentWillMount != "function" || (p = u.state, typeof u.componentWillMount == "function" && u.componentWillMount(), typeof u.UNSAFE_componentWillMount == "function" && u.UNSAFE_componentWillMount(), p !== u.state && dd.enqueueReplaceState(u, u.state, null), $r(t, l, u, c), Kr(), u.state = t.memoizedState), typeof u.componentDidMount == "function" && (t.flags |= 4194308), l = !0;
    } else if (e === null) {
      u = t.stateNode;
      var v = t.memoizedProps, C = qa(i, v);
      u.props = C;
      var O = u.context, L = i.contextType;
      p = bl, typeof L == "object" && L !== null && (p = Dt(L));
      var G = i.getDerivedStateFromProps;
      L = typeof G == "function" || typeof u.getSnapshotBeforeUpdate == "function", v = t.pendingProps !== v, L || typeof u.UNSAFE_componentWillReceiveProps != "function" && typeof u.componentWillReceiveProps != "function" || (v || O !== p) && vh(
        t,
        u,
        l,
        p
      ), Vi = !1;
      var z = t.memoizedState;
      u.state = z, $r(t, l, u, c), Kr(), O = t.memoizedState, v || z !== O || Vi ? (typeof G == "function" && (ud(
        t,
        i,
        G,
        l
      ), O = t.memoizedState), (C = Vi || yh(
        t,
        i,
        C,
        l,
        z,
        O,
        p
      )) ? (L || typeof u.UNSAFE_componentWillMount != "function" && typeof u.componentWillMount != "function" || (typeof u.componentWillMount == "function" && u.componentWillMount(), typeof u.UNSAFE_componentWillMount == "function" && u.UNSAFE_componentWillMount()), typeof u.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof u.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = l, t.memoizedState = O), u.props = l, u.state = O, u.context = p, l = C) : (typeof u.componentDidMount == "function" && (t.flags |= 4194308), l = !1);
    } else {
      u = t.stateNode, Pu(e, t), p = t.memoizedProps, L = qa(i, p), u.props = L, G = t.pendingProps, z = u.context, O = i.contextType, C = bl, typeof O == "object" && O !== null && (C = Dt(O)), v = i.getDerivedStateFromProps, (O = typeof v == "function" || typeof u.getSnapshotBeforeUpdate == "function") || typeof u.UNSAFE_componentWillReceiveProps != "function" && typeof u.componentWillReceiveProps != "function" || (p !== G || z !== C) && vh(
        t,
        u,
        l,
        C
      ), Vi = !1, z = t.memoizedState, u.state = z, $r(t, l, u, c), Kr();
      var U = t.memoizedState;
      p !== G || z !== U || Vi || e !== null && e.dependencies !== null && cs(e.dependencies) ? (typeof v == "function" && (ud(
        t,
        i,
        v,
        l
      ), U = t.memoizedState), (L = Vi || yh(
        t,
        i,
        L,
        l,
        z,
        U,
        C
      ) || e !== null && e.dependencies !== null && cs(e.dependencies)) ? (O || typeof u.UNSAFE_componentWillUpdate != "function" && typeof u.componentWillUpdate != "function" || (typeof u.componentWillUpdate == "function" && u.componentWillUpdate(l, U, C), typeof u.UNSAFE_componentWillUpdate == "function" && u.UNSAFE_componentWillUpdate(
        l,
        U,
        C
      )), typeof u.componentDidUpdate == "function" && (t.flags |= 4), typeof u.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof u.componentDidUpdate != "function" || p === e.memoizedProps && z === e.memoizedState || (t.flags |= 4), typeof u.getSnapshotBeforeUpdate != "function" || p === e.memoizedProps && z === e.memoizedState || (t.flags |= 1024), t.memoizedProps = l, t.memoizedState = U), u.props = l, u.state = U, u.context = C, l = L) : (typeof u.componentDidUpdate != "function" || p === e.memoizedProps && z === e.memoizedState || (t.flags |= 4), typeof u.getSnapshotBeforeUpdate != "function" || p === e.memoizedProps && z === e.memoizedState || (t.flags |= 1024), l = !1);
    }
    return u = l, zl(e, t), l = (t.flags & 128) !== 0, u || l ? (u = t.stateNode, i = l && typeof i.getDerivedStateFromError != "function" ? null : u.render(), t.flags |= 1, e !== null && l ? (t.child = Pa(
      t,
      e.child,
      null,
      c
    ), t.child = Pa(
      t,
      null,
      i,
      c
    )) : St(e, t, i, c), t.memoizedState = u.state, e = t.child) : e = Si(
      e,
      t,
      c
    ), e;
  }
  function Oh(e, t, i, l) {
    return Oa(), t.flags |= 256, St(e, t, i, l), t.child;
  }
  var md = {
    dehydrated: null,
    treeContext: null,
    retryLane: 0,
    hydrationErrors: null
  };
  function hd(e) {
    return { baseLanes: e, cachePool: _m() };
  }
  function yd(e, t, i) {
    return e = e !== null ? e.childLanes & ~i : 0, t && (e |= cn), e;
  }
  function Mh(e, t, i) {
    var l = t.pendingProps, c = !1, u = (t.flags & 128) !== 0, p;
    if ((p = u) || (p = e !== null && e.memoizedState === null ? !1 : (Ot.current & 2) !== 0), p && (c = !0, t.flags &= -129), p = (t.flags & 32) !== 0, t.flags &= -33, e === null) {
      if (Me) {
        if (c ? Ki(t) : $i(), (e = nt) ? (e = nv(
          e,
          Sn
        ), e = e !== null && e.data !== "&" ? e : null, e !== null && (t.memoizedState = {
          dehydrated: e,
          treeContext: Ui !== null ? { id: Kn, overflow: $n } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, i = pm(e), i.return = t, t.child = i, wt = t, nt = null)) : e = null, e === null) throw Ii(t);
        return yf(e) ? t.lanes = 32 : t.lanes = 536870912, null;
      }
      return u = l.children, l = l.fallback, c ? ($i(), c = t.mode, u = Ts(
        { mode: "hidden", children: u },
        c
      ), l = Na(
        l,
        c,
        i,
        null
      ), u.return = t, l.return = t, u.sibling = l, t.child = u, l = t.child, l.memoizedState = hd(i), l.childLanes = yd(
        e,
        p,
        i
      ), t.memoizedState = md, Jr(null, l)) : (Ki(t), vd(t, u));
    }
    var v = e.memoizedState;
    if (v !== null) {
      var C = v.dehydrated;
      if (C !== null)
        return WS(
          e,
          t,
          u,
          p,
          l,
          C,
          v,
          i
        );
    }
    return c ? ($i(), c = l.fallback, u = t.mode, v = e.child, C = v.sibling, l = mi(v, {
      mode: "hidden",
      children: l.children
    }), l.subtreeFlags = v.subtreeFlags & 1206910976, C !== null ? c = mi(C, c) : (c = Na(
      c,
      u,
      i,
      null
    ), c.flags |= 2), c.return = t, l.return = t, l.sibling = c, t.child = l, Jr(null, l), l = t.child, c = e.child.memoizedState, c === null ? c = hd(i) : (u = c.cachePool, u !== null ? (v = gt._currentValue, u = u.parent !== v ? { parent: v, pool: v } : u) : u = _m(), c = {
      baseLanes: c.baseLanes | i,
      cachePool: u
    }), l.memoizedState = c, l.childLanes = yd(
      e,
      p,
      i
    ), t.memoizedState = md, Jr(e.child, l)) : (Ki(t), i = e.child, e = i.sibling, i = mi(i, {
      mode: "visible",
      children: l.children
    }), i.return = t, i.sibling = null, e !== null && (p = t.deletions, p === null ? (t.deletions = [e], t.flags |= 16) : p.push(e)), t.child = i, t.memoizedState = null, i);
  }
  function vd(e, t) {
    return t = Ts(
      { mode: "visible", children: t },
      e.mode
    ), t.return = e, e.child = t;
  }
  function Ts(e, t) {
    return e = $t(22, e, null, t), e.lanes = 0, e;
  }
  function zs(e, t, i) {
    return Pa(t, e.child, null, i), e = vd(
      t,
      t.pendingProps.children
    ), e.flags |= 2, t.memoizedState = null, e;
  }
  function WS(e, t, i, l, c, u, p, v) {
    if (i)
      return t.flags & 256 ? (Ki(t), t.flags &= -257, zs(
        e,
        t,
        v
      )) : t.memoizedState !== null ? ($i(), t.child = e.child, t.flags |= 128, null) : ($i(), u = c.fallback, p = t.mode, c = Ts(
        { mode: "visible", children: c.children },
        p
      ), u = Na(
        u,
        p,
        v,
        null
      ), u.flags |= 2, c.return = t, u.return = t, c.sibling = u, t.child = c, Pa(t, e.child, null, v), c = t.child, c.memoizedState = hd(v), c.childLanes = yd(
        e,
        l,
        v
      ), t.memoizedState = md, Jr(null, c));
    if (Ki(t), yf(u)) {
      if (l = u.nextSibling && u.nextSibling.dataset, l) var C = l.dgst;
      return l = C, l !== "" && (c = Error(o(419)), c.stack = "", c.digest = l, Br({ value: c, source: null, stack: null })), zs(
        e,
        t,
        v
      );
    }
    if (ht || ka(e, t, v, !1), l = (v & e.childLanes) !== 0, ht || l) {
      if (Gi.current !== null)
        return zs(
          e,
          t,
          v
        );
      if (l = Je, l !== null && (c = hg(
        l,
        v
      ), c !== 0 && c !== p.retryLane))
        throw p.retryLane = c, Da(e, c), Qt(l, e, c), pd;
      return hf(u) || Ys(), zs(
        e,
        t,
        v
      );
    }
    return hf(u) ? (t.flags |= 192, t.child = e.child, null) : (e = p.treeContext, nt = Cn(u.nextSibling), wt = t, Me = !0, Li = null, Sn = !1, e !== null && hm(t, e), t = vd(
      t,
      c.children
    ), t.flags |= 134221824, t);
  }
  function kh(e, t, i) {
    e.lanes |= t;
    var l = e.alternate;
    l !== null && (l.lanes |= t), ss(e.return, t, i);
  }
  function Hh(e) {
    for (var t = null; e !== null; ) {
      var i = e.alternate;
      i !== null && ys(i) === null && (t = e), e = e.sibling;
    }
    return t;
  }
  function Ds(e, t, i, l, c, u) {
    var p = e.memoizedState;
    p === null ? e.memoizedState = {
      isBackwards: t,
      rendering: null,
      renderingStartTime: 0,
      last: l,
      tail: i,
      tailMode: c,
      treeForkCount: u
    } : (p.isBackwards = t, p.rendering = null, p.renderingStartTime = 0, p.last = l, p.tail = i, p.tailMode = c, p.treeForkCount = u);
  }
  function xd(e) {
    var t = e.child;
    for (e.child = null; t !== null; ) {
      var i = t.sibling;
      t.sibling = e.child, e.child = t, t = i;
    }
  }
  function bd(e, t, i) {
    var l = t.pendingProps, c = l.revealOrder, u = l.tail;
    l = l.children;
    var p = Ot.current;
    if (t.flags & 128)
      return Yr(t, p), null;
    var v = (p & 2) !== 0;
    if (v ? (p = p & 1 | 2, t.flags |= 128) : p &= 1, Yr(t, p), c === "backwards" && e !== null ? (xd(e), St(e, t, l, i), xd(e)) : St(e, t, l, i), l = Me ? Ir : 0, !v && e !== null && (e.flags & 128) !== 0)
      e: for (e = t.child; e !== null; ) {
        if (e.tag === 13)
          e.memoizedState !== null && kh(e, i, t);
        else if (e.tag === 19)
          kh(e, i, t);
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
        i = Hh(t.child), i === null ? (c = t.child, t.child = null) : (c = i.sibling, i.sibling = null, xd(t)), Ds(
          t,
          !0,
          c,
          null,
          u,
          l
        );
        break;
      case "unstable_legacy-backwards":
        for (i = null, c = t.child, t.child = null; c !== null; ) {
          if (e = c.alternate, e !== null && ys(e) === null) {
            t.child = c;
            break;
          }
          e = c.sibling, c.sibling = i, i = c, c = e;
        }
        Ds(
          t,
          !0,
          i,
          null,
          u,
          l
        );
        break;
      case "together":
        Ds(
          t,
          !1,
          null,
          null,
          void 0,
          l
        );
        break;
      case "independent":
        t.memoizedState = null;
        break;
      default:
        i = Hh(t.child), i === null ? (c = t.child, t.child = null) : (c = i.sibling, i.sibling = null), Ds(
          t,
          !1,
          c,
          i,
          u,
          l
        );
    }
    return t.child;
  }
  function Uh(e, t, i) {
    var l = t.pendingProps;
    return Bi(t, t.type, l.value), St(e, t, l.children, i), t.child;
  }
  function Si(e, t, i) {
    if (e !== null && (t.dependencies = e.dependencies), Qi |= t.lanes, (i & t.childLanes) === 0)
      if (e !== null) {
        if (ka(
          e,
          t,
          i,
          !1
        ), (i & t.childLanes) === 0)
          return null;
      } else return null;
    if (e !== null && t.child !== e.child)
      throw Error(o(153));
    if (t.child !== null) {
      for (e = t.child, i = mi(e, e.pendingProps), t.child = i, i.return = t; e.sibling !== null; )
        e = e.sibling, i = i.sibling = mi(e, e.pendingProps), i.return = t;
      i.sibling = null;
    }
    return t.child;
  }
  function Sd(e, t) {
    return (e.lanes & t) !== 0 ? !0 : (e = e.dependencies, !!(e !== null && cs(e)));
  }
  function e_(e, t, i) {
    switch (t.tag) {
      case 3:
        On(t, t.stateNode.containerInfo), Bi(t, gt, e.memoizedState.cache), Oa();
        break;
      case 27:
      case 5:
        Oe(t);
        break;
      case 4:
        On(t, t.stateNode.containerInfo);
        break;
      case 10:
        Bi(
          t,
          t.type,
          t.memoizedProps.value
        );
        break;
      case 31:
        if (t.memoizedState !== null)
          return t.flags |= 128, Ku(t), null;
        break;
      case 13:
        var l = t.memoizedState;
        if (l !== null) {
          if (l.dehydrated !== null)
            return Ki(t), t.flags |= 128, null;
          l = ka(
            e,
            t,
            i,
            !1
          );
          var c = t.child.childLanes;
          return l || (i & c) !== 0 ? Mh(e, t, i) : (Ki(t), e = Si(
            e,
            t,
            i
          ), e !== null ? e.sibling : null);
        }
        Ki(t);
        break;
      case 19:
        if (t.flags & 128)
          return bd(
            e,
            t,
            i
          );
        if (c = (e.flags & 128) !== 0, l = (i & t.childLanes) !== 0, l || (ka(
          e,
          t,
          i,
          !1
        ), l = (i & t.childLanes) !== 0), c) {
          if (l)
            return bd(
              e,
              t,
              i
            );
          t.flags |= 128;
        }
        if (c = t.memoizedState, c !== null && (c.rendering = null, c.tail = null, c.lastEffect = null), Yr(t, Ot.current), l) break;
        return null;
      case 22:
        return t.lanes = 0, Ah(
          e,
          t,
          i,
          t.pendingProps
        );
      case 24:
        Bi(t, gt, e.memoizedState.cache);
    }
    return Si(e, t, i);
  }
  function Lh(e, t, i) {
    if (e !== null)
      if (e.memoizedProps !== t.pendingProps)
        ht = !0;
      else {
        if (!Sd(e, i) && (t.flags & 128) === 0)
          return ht = !1, e_(
            e,
            t,
            i
          );
        ht = (e.flags & 131072) !== 0;
      }
    else
      ht = !1, Me && (t.flags & 1048576) !== 0 && mm(t, Ir, t.index);
    switch (t.lanes = 0, t.tag) {
      case 16:
        e: {
          var l = t.pendingProps;
          if (e = Ia(t.elementType), t.type = e, typeof e == "function")
            Au(e) ? (l = qa(e, l), t.tag = 1, t = Nh(
              null,
              t,
              e,
              l,
              i
            )) : (t.tag = 0, t = gd(
              null,
              t,
              e,
              l,
              i
            ));
          else {
            if (e != null) {
              var c = e.$$typeof;
              if (c === J) {
                t.tag = 11, t = wh(
                  null,
                  t,
                  e,
                  l,
                  i
                );
                break e;
              } else if (c === ce) {
                t.tag = 14, t = Rh(
                  null,
                  t,
                  e,
                  l,
                  i
                );
                break e;
              } else if (c === Re) {
                t.tag = 10, t.type = e, t = Uh(
                  null,
                  t,
                  i
                );
                break e;
              }
            }
            throw t = Se(e) || e, Error(o(306, t, ""));
          }
        }
        return t;
      case 0:
        return gd(
          e,
          t,
          t.type,
          t.pendingProps,
          i
        );
      case 1:
        return l = t.type, c = qa(
          l,
          t.pendingProps
        ), Nh(
          e,
          t,
          l,
          c,
          i
        );
      case 3:
        e: {
          if (On(
            t,
            t.stateNode.containerInfo
          ), e === null) throw Error(o(387));
          l = t.pendingProps;
          var u = t.memoizedState;
          c = u.element, Pu(e, t), $r(t, l, null, i);
          var p = t.memoizedState;
          if (l = p.cache, Bi(t, gt, l), l !== u.cache && ku(
            t,
            [gt],
            i,
            !0
          ), Kr(), l = p.element, u.isDehydrated)
            if (u = {
              element: l,
              isDehydrated: !1,
              cache: p.cache
            }, t.updateQueue.baseState = u, t.memoizedState = u, t.flags & 256) {
              t = Oh(
                e,
                t,
                l,
                i
              );
              break e;
            } else if (l !== c) {
              c = vn(
                Error(o(424)),
                t
              ), Br(c), t = Oh(
                e,
                t,
                l,
                i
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
              for (nt = Cn(e.firstChild), wt = t, Me = !0, Li = null, Sn = !0, i = Am(
                t,
                null,
                l,
                i
              ), t.child = i; i; )
                i.flags = i.flags & -3 | 134221824, i = i.sibling;
            }
          else {
            if (Oa(), l === c) {
              t = Si(
                e,
                t,
                i
              );
              break e;
            }
            St(e, t, l, i);
          }
          t = t.child;
        }
        return t;
      case 26:
        return zl(e, t), e === null ? (i = cv(
          t.type,
          null,
          t.pendingProps,
          null
        )) ? t.memoizedState = i : Me || (t.stateNode = Vy(
          t.type,
          t.pendingProps,
          Bt.current,
          t
        )) : t.memoizedState = cv(
          t.type,
          e.memoizedProps,
          t.pendingProps,
          e.memoizedState
        ), null;
      case 27:
        return Oe(t), e === null && Me && (l = t.stateNode = lv(
          t.type,
          t.pendingProps,
          Bt.current
        ), wt = t, Sn = !0, c = nt, ta(t.type) ? (vf = c, nt = Cn(l.firstChild)) : nt = c), St(
          e,
          t,
          t.pendingProps.children,
          i
        ), zl(e, t), e === null && (t.flags |= 4194304), t.child;
      case 5:
        return e === null && Me && ((c = l = nt) && (l = Y_(
          l,
          t.type,
          t.pendingProps,
          Sn
        ), l !== null ? (t.stateNode = l, wt = t, nt = Cn(l.firstChild), Sn = !1, c = !0) : c = !1), c || Ii(t)), Oe(t), c = t.type, u = t.pendingProps, p = e !== null ? e.memoizedProps : null, l = u.children, cf(c, u) ? l = null : p !== null && cf(c, p) && (t.flags |= 32), t.memoizedState !== null && (c = Xu(
          e,
          t,
          qS,
          null,
          null,
          i
        ), Yl._currentValue = c), zl(e, t), St(e, t, l, i), t.child;
      case 6:
        return e === null && Me && ((e = i = nt) && (i = X_(
          i,
          t.pendingProps,
          Sn
        ), i !== null ? (t.stateNode = i, wt = t, nt = null, e = !0) : e = !1), e || Ii(t)), null;
      case 13:
        return Mh(e, t, i);
      case 4:
        return On(
          t,
          t.stateNode.containerInfo
        ), l = t.pendingProps, e === null ? t.child = Pa(
          t,
          null,
          l,
          i
        ) : St(e, t, l, i), t.child;
      case 11:
        return wh(
          e,
          t,
          t.type,
          t.pendingProps,
          i
        );
      case 7:
        return l = t.pendingProps, zl(e, t), St(e, t, l, i), t.child;
      case 8:
        return St(
          e,
          t,
          t.pendingProps.children,
          i
        ), t.child;
      case 12:
        return St(
          e,
          t,
          t.pendingProps.children,
          i
        ), t.child;
      case 10:
        return Uh(e, t, i);
      case 9:
        return c = t.type._context, l = t.pendingProps.children, Ha(t), c = Dt(c), l = l(c), t.flags |= 1, St(e, t, l, i), t.child;
      case 14:
        return Rh(
          e,
          t,
          t.type,
          t.pendingProps,
          i
        );
      case 15:
        return Eh(
          e,
          t,
          t.type,
          t.pendingProps,
          i
        );
      case 19:
        return bd(e, t, i);
      case 31:
        return JS(e, t, i);
      case 22:
        return Ah(
          e,
          t,
          i,
          t.pendingProps
        );
      case 24:
        return Ha(t), l = Dt(gt), e === null ? (c = Lu(), c === null && (c = Je, u = Hu(), c.pooledCache = u, u.refCount++, u !== null && (c.pooledCacheLanes |= i), c = u), t.memoizedState = { parent: l, cache: c }, Bu(t), Bi(t, gt, c)) : ((e.lanes & i) !== 0 && (Pu(e, t), $r(t, null, null, i), Kr()), c = e.memoizedState, u = t.memoizedState, c.parent !== l ? (c = { parent: l, cache: l }, t.memoizedState = c, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = c), Bi(t, gt, l)) : (l = u.cache, Bi(t, gt, l), l !== c.cache && ku(
          t,
          [gt],
          i,
          !0
        ))), St(
          e,
          t,
          t.pendingProps.children,
          i
        ), t.child;
      case 30:
        return t.stateNode === null && (t.stateNode = {
          autoName: null,
          paired: null,
          clones: null,
          ref: null
        }), l = t.pendingProps, l.name != null && l.name !== "auto" ? t.flags |= e === null ? 18882560 : 18874368 : Me && rs(t), e !== null && e.memoizedProps.name !== l.name ? t.flags |= 4194816 : zl(e, t), St(e, t, l.children, i), t.child;
      case 29:
        throw t.pendingProps;
    }
    throw Error(o(156, t.tag));
  }
  function _i(e) {
    e.flags |= 4;
  }
  function _d(e, t, i, l, c) {
    var u;
    if ((u = (e.mode & 32) !== 0) && (u = i === null ? pv(t, l) : pv(t, l) && (l.src !== i.src || l.srcSet !== i.srcSet)), u) {
      if (e.flags |= 16777216, (c & 335544128) === c)
        if (e.stateNode.complete) e.flags |= 8192;
        else if (xy()) e.flags |= 8192;
        else
          throw Ba = ps, Iu;
    } else e.flags &= -16777217;
  }
  function Ih(e, t) {
    if (t.type !== "stylesheet" || (t.state.loading & 4) !== 0)
      e.flags &= -16777217;
    else if (e.flags |= 16777216, !gv(t))
      if (xy()) e.flags |= 8192;
      else
        throw Ba = ps, Iu;
  }
  function Ns(e, t) {
    t !== null && (e.flags |= 4), e.flags & 16384 && (t = e.tag !== 22 ? pg() : 536870912, e.lanes |= t, kl |= t);
  }
  function Wr(e, t) {
    if (!Me)
      switch (e.tailMode) {
        case "visible":
          break;
        case "collapsed":
          for (var i = e.tail, l = null; i !== null; )
            i.alternate !== null && (l = i), i = i.sibling;
          l === null ? t || e.tail === null ? e.tail = null : e.tail.sibling = null : l.sibling = null;
          break;
        default:
          for (t = e.tail, i = null; t !== null; )
            t.alternate !== null && (i = t), t = t.sibling;
          i === null ? e.tail = null : i.sibling = null;
      }
  }
  function it(e) {
    var t = e.alternate !== null && e.alternate.child === e.child, i = 0, l = 0;
    if (t)
      for (var c = e.child; c !== null; )
        i |= c.lanes | c.childLanes, l |= c.subtreeFlags & 1206910976, l |= c.flags & 1206910976, c.return = e, c = c.sibling;
    else
      for (c = e.child; c !== null; )
        i |= c.lanes | c.childLanes, l |= c.subtreeFlags, l |= c.flags, c.return = e, c = c.sibling;
    return e.subtreeFlags |= l, e.childLanes = i, t;
  }
  function t_(e, t, i) {
    var l = t.pendingProps;
    switch (Du(t), t.tag) {
      case 16:
      case 15:
      case 0:
      case 11:
      case 7:
      case 8:
      case 12:
      case 9:
      case 14:
        return it(t), null;
      case 1:
        return it(t), null;
      case 3:
        return i = t.stateNode, l = null, e !== null && (l = e.memoizedState.cache), t.memoizedState.cache !== l && (t.flags |= 2048), vi(gt), ne(), i.pendingContext && (i.context = i.pendingContext, i.pendingContext = null), (e === null || e.child === null) && (Cl(t) ? _i(t) : e === null || e.memoizedState.isDehydrated && (t.flags & 256) === 0 || (t.flags |= 1024, Ou())), it(t), null;
      case 26:
        var c = t.type, u = t.memoizedState;
        return e === null ? (_i(t), u !== null ? (it(t), Ih(t, u)) : (it(t), _d(
          t,
          c,
          null,
          l,
          i
        ))) : u ? u !== e.memoizedState ? (_i(t), it(t), Ih(t, u)) : (it(t), t.flags &= -16777217) : (e = e.memoizedProps, e !== l && _i(t), it(t), _d(
          t,
          c,
          e,
          l,
          i
        )), null;
      case 27:
        if (pt(t), i = Bt.current, c = t.type, e !== null && t.stateNode != null)
          e.memoizedProps !== l && _i(t);
        else {
          if (!l) {
            if (t.stateNode === null)
              throw Error(o(166));
            return it(t), t.subtreeFlags &= -33554433, null;
          }
          e = tt.current, Cl(t) ? ym(t) : (e = lv(c, l, i), t.stateNode = e, _i(t));
        }
        return it(t), t.subtreeFlags &= -33554433, null;
      case 5:
        if (pt(t), c = t.type, e !== null && t.stateNode != null)
          e.memoizedProps !== l && _i(t);
        else {
          if (!l) {
            if (t.stateNode === null)
              throw Error(o(166));
            return it(t), t.subtreeFlags &= -33554433, null;
          }
          if (u = tt.current, Cl(t))
            ym(t);
          else {
            var p = uo(
              Bt.current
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
                    u = typeof l.is == "string" ? p.createElement("select", {
                      is: l.is
                    }) : p.createElement("select"), l.multiple ? u.multiple = !0 : l.size && (u.size = l.size);
                    break;
                  default:
                    u = typeof l.is == "string" ? p.createElement(c, { is: l.is }) : p.createElement(c);
                }
            }
            u[zt] = t, u[Kt] = l;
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
            e: switch (kt(u, c, l), c) {
              case "button":
              case "input":
              case "select":
              case "textarea":
                l = !!l.autoFocus;
                break e;
              case "img":
                l = !0;
                break e;
              default:
                l = !1;
            }
            l && _i(t);
          }
        }
        return it(t), t.subtreeFlags &= -33554433, _d(
          t,
          t.type,
          e === null ? null : e.memoizedProps,
          t.pendingProps,
          i
        ), null;
      case 6:
        if (e && t.stateNode != null)
          e.memoizedProps !== l && _i(t);
        else {
          if (typeof l != "string" && t.stateNode === null)
            throw Error(o(166));
          if (e = Bt.current, Cl(t)) {
            if (e = t.stateNode, i = t.memoizedProps, l = null, c = wt, c !== null)
              switch (c.tag) {
                case 27:
                case 5:
                  l = c.memoizedProps;
              }
            e[zt] = t, e = !!(e.nodeValue === i || l !== null && l.suppressHydrationWarning === !0 || Ly(e.nodeValue, i)), e || Ii(t, !0);
          } else
            e = uo(e).createTextNode(
              l
            ), e[zt] = t, t.stateNode = e;
        }
        return it(t), null;
      case 31:
        if (i = t.memoizedState, e === null || e.memoizedState !== null) {
          if (l = Cl(t), i !== null) {
            if (e === null) {
              if (!l) throw Error(o(318));
              if (e = t.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(o(557));
              e[zt] = t;
            } else
              Oa(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            it(t), e = !1;
          } else
            i = Ou(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = i), e = !0;
          if (!e)
            return t.flags & 256 ? (rn(t), t) : (rn(t), null);
          if ((t.flags & 128) !== 0)
            throw Error(o(558));
        }
        return it(t), null;
      case 13:
        if (l = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
          if (c = Cl(t), l !== null && l.dehydrated !== null) {
            if (e === null) {
              if (!c) throw Error(o(318));
              if (c = t.memoizedState, c = c !== null ? c.dehydrated : null, !c) throw Error(o(317));
              c[zt] = t;
            } else
              Oa(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            it(t), c = !1;
          } else
            c = Ou(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = c), c = !0;
          if (!c)
            return t.flags & 256 ? (rn(t), t) : (rn(t), null);
        }
        return rn(t), (t.flags & 128) !== 0 ? (t.lanes = i, t) : (i = l !== null, e = e !== null && e.memoizedState !== null, i && (l = t.child, c = null, l.alternate !== null && l.alternate.memoizedState !== null && l.alternate.memoizedState.cachePool !== null && (c = l.alternate.memoizedState.cachePool.pool), u = null, l.memoizedState !== null && l.memoizedState.cachePool !== null && (u = l.memoizedState.cachePool.pool), u !== c && (l.flags |= 2048)), i !== e && i && (t.child.flags |= 8192), Ns(t, t.updateQueue), it(t), null);
      case 4:
        return ne(), e === null && af(t.stateNode.containerInfo), t.flags |= 67108864, it(t), null;
      case 10:
        return vi(t.type), it(t), null;
      case 19:
        if ($u(t), l = t.memoizedState, l === null) return it(t), null;
        if (c = (t.flags & 128) !== 0, u = l.rendering, u === null)
          if (c) Wr(l, !1);
          else {
            if (st !== 0 || e !== null && (e.flags & 128) !== 0)
              for (e = t.child; e !== null; ) {
                if (u = ys(e), u !== null) {
                  for (t.flags |= 128, Wr(l, !1), e = u.updateQueue, t.updateQueue = e, Ns(t, e), t.subtreeFlags = 0, e = i, i = t.child; i !== null; )
                    fm(i, e), i = i.sibling;
                  return Yr(
                    t,
                    Ot.current & 1 | 2
                  ), Me && hi(t, l.treeForkCount), t.child;
                }
                e = e.sibling;
              }
            l.tail !== null && Y() > Fs && (t.flags |= 128, c = !0, Wr(l, !1), t.lanes = 4194304);
          }
        else {
          if (!c)
            if (e = ys(u), e !== null) {
              if (t.flags |= 128, c = !0, e = e.updateQueue, t.updateQueue = e, Ns(t, e), Wr(l, !0), l.tail === null && l.tailMode !== "collapsed" && l.tailMode !== "visible" && !u.alternate && !Me)
                return it(t), null;
            } else
              2 * Y() - l.renderingStartTime > Fs && i !== 536870912 && (t.flags |= 128, c = !0, Wr(l, !1), t.lanes = 4194304);
          l.isBackwards ? (u.sibling = t.child, t.child = u) : (e = l.last, e !== null ? e.sibling = u : t.child = u, l.last = u);
        }
        if (l.tail !== null) {
          e = l.tail;
          e: {
            for (i = e; i !== null; ) {
              if (i.alternate !== null) {
                i = !1;
                break e;
              }
              i = i.sibling;
            }
            i = !0;
          }
          return l.rendering = e, l.tail = e.sibling, l.renderingStartTime = Y(), e.sibling = null, u = Ot.current, u = c ? u & 1 | 2 : u & 1, l.tailMode === "visible" || l.tailMode === "collapsed" || !i || Me ? Yr(t, u) : (i = u, ie(Nt, t), ie(Ot, i), Lt === null && (Lt = t)), Me && hi(t, l.treeForkCount), e;
        }
        return it(t), null;
      case 22:
      case 23:
        return rn(t), Gu(), l = t.memoizedState !== null, e !== null ? e.memoizedState !== null !== l && (t.flags |= 8192) : l && (t.flags |= 8192), l ? (i & 536870912) !== 0 && (t.flags & 128) === 0 && (it(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : it(t), i = t.updateQueue, i !== null && Ns(t, i.retryQueue), i = null, e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (i = e.memoizedState.cachePool.pool), l = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (l = t.memoizedState.cachePool.pool), l !== i && (t.flags |= 2048), e !== null && te(La), null;
      case 24:
        return i = null, e !== null && (i = e.memoizedState.cache), t.memoizedState.cache !== i && (t.flags |= 2048), vi(gt), it(t), null;
      case 25:
        return null;
      case 30:
        return t.flags |= 33554432, it(t), null;
    }
    throw Error(o(156, t.tag));
  }
  function n_(e, t) {
    switch (Du(t), t.tag) {
      case 1:
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 3:
        return vi(gt), ne(), e = t.flags, (e & 65536) !== 0 && (e & 128) === 0 ? (t.flags = e & -65537 | 128, t) : null;
      case 26:
      case 27:
      case 5:
        return pt(t), null;
      case 31:
        if (t.memoizedState !== null) {
          if (rn(t), t.alternate === null)
            throw Error(o(340));
          Oa();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 13:
        if (rn(t), e = t.memoizedState, e !== null && e.dehydrated !== null) {
          if (t.alternate === null)
            throw Error(o(340));
          Oa();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 19:
        return $u(t), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, e = t.memoizedState, e !== null && (e.rendering = null, e.tail = null), t.flags |= 4, t) : null;
      case 4:
        return ne(), null;
      case 10:
        return vi(t.type), null;
      case 22:
      case 23:
        return rn(t), Gu(), e !== null && te(La), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 24:
        return vi(gt), null;
      case 25:
        return null;
      default:
        return null;
    }
  }
  function Bh(e, t) {
    switch (Du(t), t.tag) {
      case 3:
        vi(gt), ne();
        break;
      case 26:
      case 27:
      case 5:
        pt(t);
        break;
      case 4:
        ne();
        break;
      case 31:
        t.memoizedState !== null && rn(t);
        break;
      case 13:
        rn(t);
        break;
      case 19:
        $u(t);
        break;
      case 10:
        vi(t.type);
        break;
      case 22:
      case 23:
        rn(t), Gu(), e !== null && te(La);
        break;
      case 24:
        vi(gt);
    }
  }
  function eo(e, t) {
    try {
      var i = t.updateQueue, l = i !== null ? i.lastEffect : null;
      if (l !== null) {
        var c = l.next;
        i = c;
        do {
          if ((i.tag & e) === e) {
            l = void 0;
            var u = i.create, p = i.inst;
            l = u(), p.destroy = l;
          }
          i = i.next;
        } while (i !== c);
      }
    } catch (v) {
      Ye(t, t.return, v);
    }
  }
  function Yi(e, t, i) {
    try {
      var l = t.updateQueue, c = l !== null ? l.lastEffect : null;
      if (c !== null) {
        var u = c.next;
        l = u;
        do {
          if ((l.tag & e) === e) {
            var p = l.inst, v = p.destroy;
            if (v !== void 0) {
              p.destroy = void 0, c = t;
              var C = i, O = v;
              try {
                O();
              } catch (L) {
                Ye(
                  c,
                  C,
                  L
                );
              }
            }
          }
          l = l.next;
        } while (l !== u);
      }
    } catch (L) {
      Ye(t, t.return, L);
    }
  }
  function Ph(e) {
    var t = e.updateQueue;
    if (t !== null) {
      var i = e.stateNode;
      try {
        zm(t, i);
      } catch (l) {
        Ye(e, e.return, l);
      }
    }
  }
  function Vh(e, t, i) {
    i.props = qa(
      e.type,
      e.memoizedProps
    ), i.state = e.memoizedState;
    try {
      i.componentWillUnmount();
    } catch (l) {
      Ye(e, t, l);
    }
  }
  function Yn(e, t) {
    try {
      var i = e.ref;
      if (i !== null) {
        switch (e.tag) {
          case 26:
          case 27:
          case 5:
            var l = e.stateNode;
            break;
          case 30:
            var c = e.stateNode, u = pi(e.memoizedProps, c);
            (c.ref === null || c.ref.name !== u) && (c.ref = Xy(u)), l = c.ref;
            break;
          case 7:
            if (e.stateNode === null) {
              var p = new dn(e);
              x(
                e.child,
                !1,
                K_,
                p,
                void 0,
                void 0
              ), e.stateNode = p;
            }
            l = e.stateNode;
            break;
          default:
            l = e.stateNode;
        }
        typeof i == "function" ? e.refCleanup = i(l) : i.current = l;
      }
    } catch (v) {
      Ye(e, t, v);
    }
  }
  function Mt(e, t) {
    var i = e.ref, l = e.refCleanup;
    if (i !== null)
      if (typeof l == "function")
        try {
          l();
        } catch (c) {
          Ye(e, t, c);
        } finally {
          e.refCleanup = null, e = e.alternate, e != null && (e.refCleanup = null);
        }
      else if (typeof i == "function")
        try {
          i(null);
        } catch (c) {
          Ye(e, t, c);
        }
      else i.current = null;
  }
  function Os(e, t) {
    if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && e.alternate === null && t !== null)
      for (var i = 0; i < t.length; i++)
        tv(
          e.stateNode,
          t[i]
        );
  }
  function qh(e) {
    for (var t = e.return; t !== null && (jd(t) && tv(e.stateNode, t.stateNode), !Cd(t)); )
      t = t.return;
  }
  function to(e) {
    for (var t = e.return; t !== null && (jd(t) && $_(e.stateNode, t.stateNode), !Cd(t)); )
      t = t.return;
  }
  function Cd(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 27;
  }
  function jd(e) {
    return e && e.tag === 7 && e.stateNode !== null;
  }
  function wd(e) {
    var t = e.type, i = e.memoizedProps, l = e.stateNode;
    try {
      e: switch (t) {
        case "button":
        case "input":
        case "select":
        case "textarea":
          i.autoFocus && l.focus();
          break e;
        case "img":
          i.src ? l.src = i.src : i.srcSet && (l.srcset = i.srcSet);
      }
    } catch (c) {
      Ye(e, e.return, c);
    }
  }
  function Rd(e, t, i) {
    try {
      var l = e.stateNode;
      A_(l, e.type, i, t), l[Kt] = t;
    } catch (c) {
      Ye(e, e.return, c);
    }
  }
  function Fh(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 26 || e.tag === 27 && ta(e.type) || e.tag === 4;
  }
  function Ed(e) {
    e: for (; ; ) {
      for (; e.sibling === null; ) {
        if (e.return === null || Fh(e.return)) return null;
        e = e.return;
      }
      for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18; ) {
        if (e.tag === 27 && ta(e.type) || e.flags & 2 || e.child === null || e.tag === 4) continue e;
        e.child.return = e, e = e.child;
      }
      if (!(e.flags & 2)) return e.stateNode;
    }
  }
  function Ad(e, t, i, l) {
    var c = e.tag;
    if (c === 5 || c === 6)
      c = e.stateNode, t ? (i.nodeType === 9 ? i.body : i.nodeName === "HTML" ? i.ownerDocument.body : i).insertBefore(c, t) : (t = i.nodeType === 9 ? i.body : i.nodeName === "HTML" ? i.ownerDocument.body : i, t.appendChild(c), i = i._reactRootContainer, i != null || t.onclick !== null || (t.onclick = Gn)), Os(e, l), qe = !0;
    else if (c !== 4 && (c === 27 && (Os(e, l), l = null, ta(e.type) && (i = e.stateNode, t = null)), e = e.child, e !== null))
      for (Ad(
        e,
        t,
        i,
        l
      ), e = e.sibling; e !== null; )
        Ad(
          e,
          t,
          i,
          l
        ), e = e.sibling;
  }
  function Ms(e, t, i, l) {
    var c = e.tag;
    if (c === 5 || c === 6)
      c = e.stateNode, t ? i.insertBefore(c, t) : i.appendChild(c), Os(e, l), qe = !0;
    else if (c !== 4 && (c === 27 && (Os(e, l), l = null, ta(e.type) && (i = e.stateNode)), e = e.child, e !== null))
      for (Ms(
        e,
        t,
        i,
        l
      ), e = e.sibling; e !== null; )
        Ms(
          e,
          t,
          i,
          l
        ), e = e.sibling;
  }
  function Gh(e) {
    var t = e.stateNode, i = e.memoizedProps;
    try {
      for (var l = e.type, c = t.attributes; c.length; )
        t.removeAttributeNode(c[0]);
      kt(t, l, i), t[zt] = e, t[Kt] = i;
    } catch (u) {
      Ye(e, e.return, u);
    }
  }
  var ks = !1, on = null;
  function Kh(e) {
    (e.tag === 30 || (e.subtreeFlags & 33554432) !== 0) && (ks = !0);
  }
  var Xn = null;
  function $h() {
    var e = Xn;
    return Xn = null, e;
  }
  var Yt = 0;
  function Dl(e, t, i, l, c) {
    return Yt = 0, Yh(
      e.child,
      t,
      i,
      l,
      c
    );
  }
  function Yh(e, t, i, l, c) {
    for (var u = !1; e !== null; ) {
      if (e.tag === 5) {
        var p = e.stateNode;
        if (l !== null) {
          var v = ff(p);
          l.push(v), v.view && (u = !0);
        } else
          u || ff(p).view && (u = !0);
        ks = !0, $y(
          p,
          Yt === 0 ? t : t + "_" + Yt,
          i
        ), Yt++;
      } else (e.tag !== 22 || e.memoizedState === null) && (e.tag === 30 && c || Yh(
        e.child,
        t,
        i,
        l,
        c
      ) && (u = !0));
      e = e.sibling;
    }
    return u;
  }
  function Zn(e, t) {
    for (; e !== null; )
      e.tag === 5 ? Yy(e.stateNode, e.memoizedProps) : (e.tag !== 22 || e.memoizedState === null) && (e.tag === 30 && t || Zn(
        e.child,
        t
      )), e = e.sibling;
  }
  function Hs(e) {
    if ((e.subtreeFlags & 18874368) !== 0)
      for (e = e.child; e !== null; ) {
        if ((e.tag !== 22 || e.memoizedState === null) && (Hs(e), e.tag === 30 && (e.flags & 18874368) !== 0 && e.stateNode.paired)) {
          var t = e.memoizedProps;
          if (t.name == null || t.name === "auto")
            throw Error(o(544));
          var i = t.name;
          t = gi(t.default, t.share), t !== "none" && (Dl(
            e,
            i,
            t,
            null,
            !1
          ) || Zn(e.child, !1));
        }
        e = e.sibling;
      }
  }
  function Td(e, t) {
    if (e.tag === 30) {
      var i = e.stateNode, l = e.memoizedProps, c = pi(l, i), u = gi(
        l.default,
        i.paired ? l.share : l.enter
      );
      u !== "none" ? Dl(e, c, u, null, !1) ? (Hs(e), i.paired || t || Il(e, l.onEnter)) : Zn(e.child, !1) : Hs(e);
    } else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        Td(e, t), e = e.sibling;
    else Hs(e);
  }
  function zd(e) {
    if (on !== null && on.size !== 0) {
      var t = on;
      if ((e.subtreeFlags & 18874368) !== 0)
        for (e = e.child; e !== null; ) {
          if (e.tag !== 22 || e.memoizedState === null) {
            if (e.tag === 30 && (e.flags & 18874368) !== 0) {
              var i = e.memoizedProps, l = i.name;
              if (l != null && l !== "auto") {
                var c = t.get(l);
                if (c !== void 0) {
                  var u = gi(
                    i.default,
                    i.share
                  );
                  if (u !== "none" && (Dl(
                    e,
                    l,
                    u,
                    null,
                    !1
                  ) ? (u = e.stateNode, c.paired = u, u.paired = c, Il(e, i.onShare)) : Zn(e.child, !1)), t.delete(l), t.size === 0) break;
                }
              }
            }
            zd(e);
          }
          e = e.sibling;
        }
    }
  }
  function Dd(e) {
    if (e.tag === 30) {
      var t = e.memoizedProps, i = pi(t, e.stateNode), l = on !== null ? on.get(i) : void 0, c = gi(
        t.default,
        l !== void 0 ? t.share : t.exit
      );
      c !== "none" && (Dl(e, i, c, null, !1) ? l !== void 0 ? (c = e.stateNode, l.paired = c, c.paired = l, on.delete(i), Il(e, t.onShare)) : Il(e, t.onExit) : Zn(e.child, !1)), on !== null && zd(e);
    } else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        Dd(e), e = e.sibling;
    else
      on !== null && zd(e);
  }
  function Xh(e) {
    for (e = e.child; e !== null; ) {
      if (e.tag === 30) {
        var t = e.memoizedProps, i = pi(t, e.stateNode);
        t = gi(t.default, t.update), e.flags &= -5, t !== "none" && Dl(
          e,
          i,
          t,
          e.memoizedState = [],
          !1
        );
      } else
        (e.subtreeFlags & 33554432) !== 0 && Xh(e);
      e = e.sibling;
    }
  }
  function Nd(e) {
    if ((e.subtreeFlags & 18874368) !== 0)
      for (e = e.child; e !== null; ) {
        if (e.tag !== 22 || e.memoizedState === null) {
          if (e.tag === 30 && (e.flags & 18874368) !== 0) {
            var t = e.stateNode;
            t.paired !== null && (t.paired = null, Zn(e.child, !1));
          }
          Nd(e);
        }
        e = e.sibling;
      }
  }
  function Us(e) {
    if (e.tag === 30)
      e.stateNode.paired = null, Zn(e.child, !1), Nd(e);
    else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        Us(e), e = e.sibling;
    else Nd(e);
  }
  function Zh(e) {
    for (e = e.child; e !== null; )
      e.tag === 30 ? Zn(e.child, !1) : (e.subtreeFlags & 33554432) !== 0 && Zh(e), e = e.sibling;
  }
  function Od(e, t, i, l, c, u, p) {
    for (var v = !1; t !== null; ) {
      if (t.tag === 5) {
        var C = t.stateNode;
        if (u !== null && Yt < u.length) {
          var O = u[Yt], L = ff(C);
          (O.view || L.view) && (v = !0);
          var G;
          if (G = (e.flags & 4) === 0)
            if (L.clip) G = !0;
            else {
              G = O.rect;
              var z = L.rect;
              G = G.y !== z.y || G.x !== z.x || G.height !== z.height || G.width !== z.width;
            }
          G && (e.flags |= 4), L.abs ? L = !O.abs : (O = O.rect, L = L.rect, L = O.height !== L.height || O.width !== L.width), L && (e.flags |= 32);
        } else e.flags |= 32;
        (e.flags & 4) !== 0 && $y(
          C,
          Yt === 0 ? i : i + "_" + Yt,
          c
        ), v && (e.flags & 4) !== 0 || (Xn === null && (Xn = []), Xn.push(
          C,
          Yt === 0 ? l : l + "_" + Yt,
          t.memoizedProps
        )), Yt++;
      } else (t.tag !== 22 || t.memoizedState === null) && (t.tag === 30 && p ? e.flags |= t.flags & 32 : Od(
        e,
        t.child,
        i,
        l,
        c,
        u,
        p
      ) && (v = !0));
      t = t.sibling;
    }
    return v;
  }
  function Qh(e, t) {
    for (e = e.child; e !== null; ) {
      if (e.tag === 30) {
        var i = e.memoizedProps, l = e.stateNode, c = pi(i, l), u = gi(i.default, i.update), p;
        p = e.memoizedState, e.memoizedState = null, l = e;
        var v = e.child;
        Yt = 0, c = Od(
          l,
          v,
          c,
          c,
          u,
          p,
          !1
        ), (e.flags & 4) !== 0 && c && Il(e, i.onUpdate);
      } else
        (e.subtreeFlags & 33554432) !== 0 && Qh(e);
      e = e.sibling;
    }
  }
  var Rt = !1, Ke = !1, Qn = !1, Md = !1, Jh = typeof WeakSet == "function" ? WeakSet : Set, Et = null, Jn = !1, no = !1, Ls = !1, kd = !1;
  function i_(e, t, i) {
    if (e = e.containerInfo, of = Xl, e = nm(e), Su(e)) {
      if ("selectionStart" in e)
        var l = {
          start: e.selectionStart,
          end: e.selectionEnd
        };
      else
        e: {
          l = (l = e.ownerDocument) && l.defaultView || window;
          var c = l.getSelection && l.getSelection();
          if (c && c.rangeCount !== 0) {
            l = c.anchorNode;
            var u = c.anchorOffset, p = c.focusNode;
            c = c.focusOffset;
            try {
              l.nodeType, p.nodeType;
            } catch {
              l = null;
              break e;
            }
            var v = 0, C = -1, O = -1, L = 0, G = 0, z = e, U = null;
            t: for (; ; ) {
              for (var re; z !== l || u !== 0 && z.nodeType !== 3 || (C = v + u), z !== p || c !== 0 && z.nodeType !== 3 || (O = v + c), z.nodeType === 3 && (v += z.nodeValue.length), (re = z.firstChild) !== null; )
                U = z, z = re;
              for (; ; ) {
                if (z === e) break t;
                if (U === l && ++L === u && (C = v), U === p && ++G === c && (O = v), (re = z.nextSibling) !== null) break;
                z = U, U = z.parentNode;
              }
              z = re;
            }
            l = C === -1 || O === -1 ? null : { start: C, end: O };
          } else l = null;
        }
      l = l || { start: 0, end: 0 };
    } else l = null;
    for (sf = { focusedElem: e, selectionRange: l }, Xl = !1, i = (i & 335544064) === i, Et = t, t = i ? 9270 : 1024; Et !== null; ) {
      if (e = Et, i && (l = e.deletions, l !== null))
        for (u = 0; u < l.length; u++)
          i && Dd(l[u]);
      if (e.alternate === null && (e.flags & 2) !== 0)
        i && Kh(e), Is(i);
      else {
        if (e.tag === 22) {
          if (l = e.alternate, e.memoizedState !== null) {
            l !== null && l.memoizedState === null && i && Dd(l), Is(i);
            continue;
          } else if (l !== null && l.memoizedState !== null) {
            i && Kh(e), Is(i);
            continue;
          }
        }
        l = e.child, (e.subtreeFlags & t) !== 0 && l !== null ? (l.return = e, Et = l) : (i && Xh(e), Is(i));
      }
    }
    on = null;
  }
  function Is(e) {
    for (; Et !== null; ) {
      var t = Et, i = e, l = t.alternate, c = t.flags;
      switch (t.tag) {
        case 0:
        case 11:
        case 15:
          break;
        case 1:
          if ((c & 1024) !== 0 && l !== null) {
            i = void 0, c = l.memoizedProps, l = l.memoizedState;
            var u = t.stateNode;
            try {
              var p = qa(
                t.type,
                c
              );
              i = u.getSnapshotBeforeUpdate(
                p,
                l
              ), u.__reactInternalSnapshotBeforeUpdate = i;
            } catch (v) {
              Ye(t, t.return, v);
            }
          }
          break;
        case 3:
          if ((c & 1024) !== 0) {
            if (l = t.stateNode.containerInfo, i = l.nodeType, i === 9)
              mf(l);
            else if (i === 1)
              switch (l.nodeName) {
                case "HEAD":
                case "HTML":
                case "BODY":
                  mf(l);
                  break;
                default:
                  l.textContent = "";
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
          i && l !== null && (i = pi(
            l.memoizedProps,
            l.stateNode
          ), c = t.memoizedProps, c = gi(c.default, c.update), c !== "none" && Dl(
            l,
            i,
            c,
            l.memoizedState = [],
            !0
          ));
          break;
        default:
          if ((c & 1024) !== 0) throw Error(o(163));
      }
      if (l = t.sibling, l !== null) {
        l.return = t.return, Et = l;
        break;
      }
      Et = t.return;
    }
  }
  function Wh(e, t, i) {
    var l = i.flags;
    switch (i.tag) {
      case 0:
      case 11:
      case 15:
        Wn(e, i), l & 4 && eo(5, i);
        break;
      case 1:
        if (Wn(e, i), l & 4)
          if (e = i.stateNode, t === null)
            try {
              e.componentDidMount();
            } catch (p) {
              Ye(i, i.return, p);
            }
          else {
            var c = qa(
              i.type,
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
                i,
                i.return,
                p
              );
            }
          }
        l & 64 && Ph(i), l & 512 && Yn(i, i.return);
        break;
      case 3:
        if (Wn(e, i), l & 64 && (e = i.updateQueue, e !== null)) {
          if (t = null, i.child !== null)
            switch (i.child.tag) {
              case 27:
              case 5:
                t = i.child.stateNode;
                break;
              case 1:
                t = i.child.stateNode;
            }
          try {
            zm(e, t);
          } catch (p) {
            Ye(i, i.return, p);
          }
        }
        break;
      case 27:
        t === null && l & 4 && Gh(i);
      case 26:
      case 5:
        Wn(e, i), t === null && l & 4 && wd(i), l & 512 && Yn(i, i.return);
        break;
      case 12:
        Wn(e, i);
        break;
      case 31:
        Wn(e, i), l & 4 && iy(e, i);
        break;
      case 13:
        Wn(e, i), l & 4 && ay(e, i), l & 64 && (e = i.memoizedState, e !== null && (e = e.dehydrated, e !== null && (i = m_.bind(
          null,
          i
        ), Z_(e, i))));
        break;
      case 22:
        if (l = i.memoizedState !== null || Rt, !l) {
          var u = t !== null && t.memoizedState !== null || Ke;
          t = Rt, c = Ke, Rt = l, (Ke = u) && !c ? (l = 2, (i.subtreeFlags & 8772) !== 0 && (l |= 1), Un(
            e,
            i,
            l
          )) : Wn(e, i), Rt = t, Ke = c;
        }
        break;
      case 30:
        Wn(e, i), l & 512 && Yn(i, i.return);
        break;
      case 7:
        l & 512 && Yn(i, i.return);
      default:
        Wn(e, i);
    }
  }
  function Hd(e, t) {
    for (e = e.child; e !== null; )
      ey(e, t), e = e.sibling;
  }
  function ey(e, t) {
    switch (e.tag) {
      case 5:
      case 26:
        try {
          var i = e.stateNode;
          if (t) {
            var l = i.style;
            typeof l.setProperty == "function" ? l.setProperty("display", "none", "important") : l.display = "none";
          } else {
            var c = e.stateNode, u = e.memoizedProps.style, p = u != null && u.hasOwnProperty("display") ? u.display : null;
            c.style.display = p == null || typeof p == "boolean" ? "" : ("" + p).trim();
          }
        } catch (C) {
          Ye(e, e.return, C);
        }
        Ud(e, t);
        break;
      case 6:
        try {
          e.stateNode.nodeValue = t ? "" : e.memoizedProps, qe = !0;
        } catch (C) {
          Ye(e, e.return, C);
        }
        break;
      case 18:
        try {
          var v = e.stateNode;
          t ? Ky(v, !0) : Ky(e.stateNode, !1);
        } catch (C) {
          Ye(e, e.return, C);
        }
        break;
      case 22:
      case 23:
        e.memoizedState === null && Hd(e, t);
        break;
      default:
        Hd(e, t);
    }
  }
  function Ud(e, t) {
    if (e.subtreeFlags & 67108864)
      for (e = e.child; e !== null; ) {
        e: {
          var i = e, l = t;
          switch (i.tag) {
            case 4:
              ey(i, l);
              break e;
            case 22:
              i.memoizedState === null && Ud(i, l);
              break e;
            default:
              Ud(i, l);
          }
        }
        e = e.sibling;
      }
  }
  function ty(e) {
    var t = e.alternate;
    t !== null && (e.alternate = null, ty(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && Fo(t)), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
  }
  var at = null, Xt = !1;
  function kn(e, t, i) {
    for (i = i.child; i !== null; )
      ny(e, t, i), i = i.sibling;
  }
  function ny(e, t, i) {
    if (tn && typeof tn.onCommitFiberUnmount == "function")
      try {
        tn.onCommitFiberUnmount(wr, i);
      } catch {
      }
    switch (i.tag) {
      case 26:
        Ke || Mt(i, t), kn(
          e,
          t,
          i
        ), i.memoizedState ? i.memoizedState.count-- : i.stateNode && !Ke && (i = i.stateNode, i.parentNode.removeChild(i));
        break;
      case 27:
        Ke || Mt(i, t), to(i);
        var l = at, c = Xt;
        ta(i.type) && (at = i.stateNode, Xt = !1), kn(
          e,
          t,
          i
        ), rv(
          i.stateNode,
          i.type,
          i.memoizedProps
        ), at = l, Xt = c;
        break;
      case 5:
        Ke || Mt(i, t), to(i);
      case 6:
        if (i.tag === 6 && to(i), l = at, c = Xt, at = null, kn(
          e,
          t,
          i
        ), at = l, Xt = c, at !== null)
          if (Xt)
            try {
              (at.nodeType === 9 ? at.body : at.nodeName === "HTML" ? at.ownerDocument.body : at).removeChild(i.stateNode), qe = !0;
            } catch (u) {
              Ye(
                i,
                t,
                u
              );
            }
          else
            try {
              at.removeChild(i.stateNode), qe = !0;
            } catch (u) {
              Ye(
                i,
                t,
                u
              );
            }
        break;
      case 18:
        at !== null && (Xt ? (e = at, Gy(
          e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e,
          i.stateNode
        ), Zl(e)) : Gy(at, i.stateNode));
        break;
      case 4:
        l = at, c = Xt, at = i.stateNode.containerInfo, Xt = !0, kn(
          e,
          t,
          i
        ), at = l, Xt = c;
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        Yi(2, i, t), Ke || Yi(4, i, t), kn(
          e,
          t,
          i
        );
        break;
      case 1:
        Ke || (Mt(i, t), l = i.stateNode, typeof l.componentWillUnmount == "function" && Vh(
          i,
          t,
          l
        )), kn(
          e,
          t,
          i
        );
        break;
      case 21:
        kn(
          e,
          t,
          i
        );
        break;
      case 22:
        Ke = (l = Ke) || i.memoizedState !== null, kn(
          e,
          t,
          i
        ), Ke = l;
        break;
      case 30:
        Mt(i, t), kn(
          e,
          t,
          i
        );
        break;
      case 7:
        Ke || Mt(i, t), kn(
          e,
          t,
          i
        );
        break;
      default:
        kn(
          e,
          t,
          i
        );
    }
  }
  function iy(e, t) {
    if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null))) {
      e = e.dehydrated;
      try {
        Zl(e);
      } catch (i) {
        Ye(t, t.return, i);
      }
    }
  }
  function ay(e, t) {
    if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null && (e = e.dehydrated, e !== null))))
      try {
        Zl(e);
      } catch (i) {
        Ye(t, t.return, i);
      }
  }
  function a_(e) {
    switch (e.tag) {
      case 31:
      case 13:
      case 19:
        var t = e.stateNode;
        return t === null && (t = e.stateNode = new Jh()), t;
      case 22:
        return e = e.stateNode, t = e._retryCache, t === null && (t = e._retryCache = new Jh()), t;
      default:
        throw Error(o(435, e.tag));
    }
  }
  function Bs(e, t) {
    var i = a_(e);
    t.forEach(function(l) {
      if (!i.has(l)) {
        i.add(l);
        var c = h_.bind(null, e, l);
        l.then(c, c);
      }
    });
  }
  function qt(e, t, i) {
    var l = t.deletions;
    if (l !== null)
      for (var c = 0; c < l.length; c++) {
        var u = l[c], p = e, v = t, C = v;
        e: for (; C !== null; ) {
          switch (C.tag) {
            case 27:
              if (ta(C.type)) {
                at = C.stateNode, Xt = !1;
                break e;
              }
              break;
            case 5:
              at = C.stateNode, Xt = !1;
              break e;
            case 3:
            case 4:
              at = C.stateNode.containerInfo, Xt = !0;
              break e;
          }
          C = C.return;
        }
        if (at === null) throw Error(o(160));
        ny(p, v, u), at = null, Xt = !1, p = u.alternate, p !== null && (p.return = null), u.return = null;
      }
    if (t.subtreeFlags & 13886)
      for (t = t.child; t !== null; )
        ly(t, e, i), t = t.sibling;
  }
  var Hn = null;
  function ly(e, t, i) {
    var l = e.alternate, c = e.flags;
    switch (e.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        if (c & 4 && (l = e.updateQueue, l = l !== null ? l.events : null, l !== null))
          for (var u = 0; u < l.length; u++) {
            var p = l[u];
            p.ref.impl = p.nextImpl;
          }
        qt(t, e, i), Ft(e), c & 4 && (Yi(3, e, e.return), eo(3, e), Yi(5, e, e.return));
        break;
      case 1:
        qt(t, e, i), Ft(e), c & 512 && (Ke || l === null || Mt(l, l.return)), c & 64 && Rt && (e = e.updateQueue, e !== null && (t = e.callbacks, t !== null && (i = e.shared.hiddenCallbacks, e.shared.hiddenCallbacks = i === null ? t : i.concat(t))));
        break;
      case 26:
        if (u = Hn, qt(t, e, i), Ft(e), c & 512 && (Ke || l === null || Mt(l, l.return)), c & 4)
          if (c = l !== null ? l.memoizedState : null, i = e.memoizedState, l === null)
            if (i === null)
              if (e.stateNode === null)
                if (Rt)
                  e.stateNode = Vy(
                    e.type,
                    e.memoizedProps,
                    t.containerInfo,
                    e
                  );
                else {
                  e: {
                    t = e.type, i = e.memoizedProps, c = u.ownerDocument || u;
                    t: switch (t) {
                      case "title":
                        l = c.getElementsByTagName("title")[0], (!l || l[Ar] || l[zt] || l.namespaceURI === "http://www.w3.org/2000/svg" || l.hasAttribute("itemprop")) && (l = c.createElement(t), c.head.insertBefore(
                          l,
                          c.querySelector("head > title")
                        )), kt(l, t, i), l[zt] = e, jt(l), t = l;
                        break e;
                      case "link":
                        if (u = fv(
                          "link",
                          "href",
                          c
                        ).get(t + (i.href || ""))) {
                          for (p = 0; p < u.length; p++)
                            if (l = u[p], l.getAttribute("href") === (i.href == null || i.href === "" ? null : i.href) && l.getAttribute("rel") === (i.rel == null ? null : i.rel) && l.getAttribute("title") === (i.title == null ? null : i.title) && l.getAttribute("crossorigin") === (i.crossOrigin == null ? null : i.crossOrigin)) {
                              u.splice(p, 1);
                              break t;
                            }
                        }
                        l = c.createElement(t), kt(l, t, i), c.head.appendChild(l);
                        break;
                      case "meta":
                        if (u = fv(
                          "meta",
                          "content",
                          c
                        ).get(t + (i.content || ""))) {
                          for (p = 0; p < u.length; p++)
                            if (l = u[p], l.getAttribute("content") === (i.content == null ? null : "" + i.content) && l.getAttribute("name") === (i.name == null ? null : i.name) && l.getAttribute("property") === (i.property == null ? null : i.property) && l.getAttribute("http-equiv") === (i.httpEquiv == null ? null : i.httpEquiv) && l.getAttribute("charset") === (i.charSet == null ? null : i.charSet)) {
                              u.splice(p, 1);
                              break t;
                            }
                        }
                        l = c.createElement(t), kt(l, t, i), c.head.appendChild(l);
                        break;
                      default:
                        throw Error(o(468, t));
                    }
                    l[zt] = e, jt(l), t = l;
                  }
                  e.stateNode = t;
                }
              else
                Rt || _f(u, e.type, e.stateNode);
            else
              e.stateNode = dv(
                u,
                i,
                e.memoizedProps
              );
          else
            c !== i ? (c === null ? (t = l.stateNode, t === null || Ke || t.parentNode.removeChild(t)) : c.count--, i === null ? Rt || _f(u, e.type, e.stateNode) : dv(u, i, e.memoizedProps)) : i === null && e.stateNode !== null && Rd(
              e,
              e.memoizedProps,
              l.memoizedProps
            );
        break;
      case 27:
        qt(t, e, i), Ft(e), c & 512 && (Ke || l === null || Mt(l, l.return)), l !== null && c & 4 && Rd(
          e,
          e.memoizedProps,
          l.memoizedProps
        );
        break;
      case 5:
        if (u = Qn, Qn = !1, qt(t, e, i), Qn = u, Ft(e), c & 512 && (Ke || l === null || Mt(l, l.return)), e.flags & 32) {
          t = e.stateNode;
          try {
            pl(t, ""), qe = !0;
          } catch (L) {
            Ye(e, e.return, L);
          }
        }
        c & 4 && e.stateNode != null && (t = e.memoizedProps, Rd(
          e,
          t,
          l !== null ? l.memoizedProps : t
        )), c & 1024 && (Md = !0);
        break;
      case 6:
        if (qt(t, e, i), Ft(e), c & 4) {
          if (e.stateNode === null)
            throw Error(o(162));
          t = e.memoizedProps, i = e.stateNode;
          try {
            i.nodeValue = t, qe = !0;
          } catch (L) {
            Ye(e, e.return, L);
          }
        }
        break;
      case 3:
        if (qe = !1, tc = null, u = Hn, Hn = fo(t.containerInfo), qt(t, e, i), Hn = u, Ft(e), c & 4 && l !== null && l.memoizedState.isDehydrated)
          try {
            Zl(t.containerInfo);
          } catch (L) {
            Ye(e, e.return, L);
          }
        Md && (Md = !1, ry(e)), qe = !1;
        break;
      case 4:
        c = Qn, Qn = Rt, l = Rg(), u = Hn, Hn = fo(
          e.stateNode.containerInfo
        ), qt(t, e, i), Ft(e), Hn = u, qe && no && (Ls = !0), qe = l, Qn = c;
        break;
      case 12:
        qt(t, e, i), Ft(e);
        break;
      case 31:
        qt(t, e, i), Ft(e), c & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Bs(e, t)));
        break;
      case 13:
        qt(t, e, i), Ft(e), e.child.flags & 8192 && e.memoizedState !== null != (l !== null && l.memoizedState !== null) && (qs = Y()), c & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Bs(e, t)));
        break;
      case 22:
        u = e.memoizedState !== null, p = l !== null && l.memoizedState !== null;
        var v = Rt, C = Ke, O = Qn;
        Rt = v || u, Qn = O || u, Ke = C || p, qt(t, e, i), Ke = C, Qn = O, Rt = v, Ft(e), c & 8192 && (t = e.stateNode, t._visibility = u ? t._visibility & -2 : t._visibility | 1, !u || l === null || p || Rt || Ke || (t = p || Ke, i = Rt, l = Ke, Rt = u || Rt, Ke = t, Xi(e, 2), Rt = i, Ke = l), !u && Qn || Hd(e, u)), c & 4 && (t = e.updateQueue, t !== null && (i = t.retryQueue, i !== null && (t.retryQueue = null, Bs(e, i))));
        break;
      case 19:
        qt(t, e, i), Ft(e), c & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Bs(e, t)));
        break;
      case 30:
        c & 512 && (Ke || l === null || Mt(l, l.return)), c = Rg(), u = no, p = (i & 335544064) === i, v = e.memoizedProps, no = p && gi(
          v.default,
          v.update
        ) !== "none", qt(t, e, i), Ft(e), p && l !== null && qe && (e.flags |= 4), no = u, qe = c;
        break;
      case 21:
        break;
      case 7:
        c & 512 && (Ke || l === null || Mt(l, l.return)), l && l.stateNode !== null && (l.stateNode._fragmentFiber = e);
      default:
        qt(t, e, i), Ft(e);
    }
  }
  function Ft(e) {
    var t = e.flags;
    if (t & 2) {
      try {
        for (var i, l = e.return; l !== null; ) {
          if (Fh(l)) {
            i = l;
            break;
          }
          l = l.return;
        }
        l = null;
        for (var c = e.return; c !== null; ) {
          if (jd(c)) {
            var u = c.stateNode;
            l === null ? l = [u] : l.push(u);
          }
          if (Cd(c)) break;
          c = c.return;
        }
        var p = l;
        if (i == null) throw Error(o(160));
        switch (i.tag) {
          case 27:
            var v = i.stateNode, C = Ed(e);
            Ms(
              e,
              C,
              v,
              p
            );
            break;
          case 5:
            var O = i.stateNode;
            i.flags & 32 && (pl(O, ""), i.flags &= -33);
            var L = Ed(e);
            Ms(
              e,
              L,
              O,
              p
            );
            break;
          case 3:
          case 4:
            var G = i.stateNode.containerInfo, z = Ed(e);
            Ad(
              e,
              z,
              G,
              p
            );
            break;
          default:
            throw Error(o(161));
        }
      } catch (U) {
        Ye(e, e.return, U);
      }
      e.flags &= -3;
    }
    t & 4096 && (e.flags &= -4097);
  }
  function ry(e) {
    if (e.subtreeFlags & 1024)
      for (e = e.child; e !== null; ) {
        var t = e;
        ry(t), t.tag === 5 && t.flags & 1024 && (t = t.stateNode, Xl = !0, t.reset(), Xl = !1), e = e.sibling;
      }
  }
  function Nl(e, t) {
    if (t.subtreeFlags & 9270)
      for (t = t.child; t !== null; )
        oy(t, e), t = t.sibling;
    else Qh(t);
  }
  function oy(e, t) {
    var i = e.alternate;
    if (i === null) Td(e, !1);
    else
      switch (e.tag) {
        case 3:
          if (kd = Jn = !1, $h(), Nl(t, e), !Jn && !Ls) {
            if (e = Xn, e !== null)
              for (var l = 0; l < e.length; l += 3) {
                i = e[l];
                var c = e[l + 1];
                Yy(i, e[l + 2]), i = i.ownerDocument.documentElement, i !== null && i.animate(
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
            )), kd = !0;
          }
          Xn = null;
          break;
        case 5:
          Nl(t, e);
          break;
        case 4:
          l = Jn, Jn = !1, Nl(t, e), Jn && (Ls = !0), Jn = l;
          break;
        case 22:
          e.memoizedState === null && (i.memoizedState !== null ? Td(e, !1) : Nl(t, e));
          break;
        case 30:
          l = Jn, c = $h(), Jn = !1, Nl(t, e), Jn && (e.flags |= 4);
          var u = e.memoizedProps, p = e.stateNode;
          t = pi(u, p), p = pi(i.memoizedProps, p);
          var v = gi(u.default, u.update);
          v === "none" ? t = !1 : (u = i.memoizedState, i.memoizedState = null, i = e.child, Yt = 0, t = Od(
            e,
            i,
            t,
            p,
            v,
            u,
            !0
          ), Yt !== (u === null ? 0 : u.length) && (e.flags |= 32)), (e.flags & 4) !== 0 && t ? (Il(
            e,
            e.memoizedProps.onUpdate
          ), Xn = c) : c !== null && (c.push.apply(c, Xn), Xn = c), Jn = (e.flags & 32) !== 0 ? !0 : l;
          break;
        default:
          Nl(t, e);
      }
  }
  function Wn(e, t) {
    if (t.subtreeFlags & 8772)
      for (t = t.child; t !== null; )
        Wh(e, t.alternate, t), t = t.sibling;
  }
  function Xi(e, t) {
    for (e = e.child; e !== null; ) {
      var i = e, l = t;
      switch (i.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          Yi(4, i, i.return), Xi(
            i,
            l
          );
          break;
        case 1:
          Mt(i, i.return);
          var c = i.stateNode;
          typeof c.componentWillUnmount == "function" && Vh(
            i,
            i.return,
            c
          ), Xi(
            i,
            l
          );
          break;
        case 27:
          (l & 2) !== 0 && rv(
            i.stateNode,
            i.type,
            i.memoizedProps
          );
        case 5:
          Mt(i, i.return), i.tag !== 5 && i.tag !== 27 || to(i), Xi(
            i,
            l
          );
          break;
        case 6:
          to(i);
          break;
        case 26:
          Mt(i, i.return), c = i.stateNode, i.memoizedState !== null || c === null || Ke || c.parentNode.removeChild(c), Xi(
            i,
            l
          );
          break;
        case 22:
          i.memoizedState === null && Xi(
            i,
            l
          );
          break;
        case 30:
          Mt(i, i.return), Xi(
            i,
            l
          );
          break;
        case 7:
          Mt(i, i.return);
        default:
          Xi(
            i,
            l
          );
      }
      e = e.sibling;
    }
  }
  function Un(e, t, i) {
    for (i = (t.subtreeFlags & 8772) !== 0 ? i : i & -2, t = t.child; t !== null; ) {
      var l = t.alternate, c = e, u = t, p = u.flags, v = (i & 1) !== 0;
      switch (u.tag) {
        case 0:
        case 11:
        case 15:
          Un(
            c,
            u,
            i
          ), eo(4, u);
          break;
        case 1:
          if (Un(
            c,
            u,
            i
          ), l = u, c = l.stateNode, typeof c.componentDidMount == "function")
            try {
              c.componentDidMount();
            } catch (L) {
              Ye(l, l.return, L);
            }
          if (l = u, c = l.updateQueue, c !== null) {
            var C = l.stateNode;
            try {
              var O = c.shared.hiddenCallbacks;
              if (O !== null)
                for (c.shared.hiddenCallbacks = null, c = 0; c < O.length; c++)
                  Tm(O[c], C);
            } catch (L) {
              Ye(l, l.return, L);
            }
          }
          v && p & 64 && Ph(u), Yn(u, u.return);
          break;
        case 27:
          (i & 2) !== 0 && Gh(u);
        case 5:
          u.tag !== 5 && u.tag !== 27 || qh(u), Un(
            c,
            u,
            i
          ), v && l === null && p & 4 && wd(u), Yn(u, u.return);
          break;
        case 6:
          qh(u);
          break;
        case 26:
          C = u.stateNode, u.memoizedState !== null || C === null || Rt || _f(
            fo(C.ownerDocument),
            u.type,
            C
          ), Un(
            c,
            u,
            i
          ), v && l === null && p & 4 && wd(u), Yn(u, u.return);
          break;
        case 12:
          Un(
            c,
            u,
            i
          );
          break;
        case 31:
          Un(
            c,
            u,
            i
          ), v && p & 4 && iy(c, u);
          break;
        case 13:
          Un(
            c,
            u,
            i
          ), v && p & 4 && ay(c, u);
          break;
        case 22:
          u.memoizedState === null && Un(
            c,
            u,
            i
          ), Yn(u, u.return);
          break;
        case 30:
          Un(
            c,
            u,
            i
          ), Yn(u, u.return);
          break;
        case 7:
          Yn(u, u.return);
        default:
          Un(
            c,
            u,
            i
          );
      }
      t = t.sibling;
    }
  }
  function Ld(e, t) {
    var i = null;
    e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (i = e.memoizedState.cachePool.pool), e = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (e = t.memoizedState.cachePool.pool), e !== i && (e != null && e.refCount++, i != null && Pr(i));
  }
  function Id(e, t) {
    e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== e && (t.refCount++, e != null && Pr(e));
  }
  function _n(e, t, i, l) {
    var c = (i & 335544064) === i;
    if (t.subtreeFlags & (c ? 10262 : 10256))
      for (t = t.child; t !== null; )
        sy(
          e,
          t,
          i,
          l
        ), t = t.sibling;
    else c && Zh(t);
  }
  function sy(e, t, i, l) {
    var c = (i & 335544064) === i;
    c && t.alternate === null && t.return !== null && t.return.alternate !== null && Us(t);
    var u = t.flags;
    switch (t.tag) {
      case 0:
      case 11:
      case 15:
        _n(
          e,
          t,
          i,
          l
        ), u & 2048 && eo(9, t);
        break;
      case 1:
        _n(
          e,
          t,
          i,
          l
        );
        break;
      case 3:
        _n(
          e,
          t,
          i,
          l
        ), c && kd && (e = e.containerInfo, e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, e.style.viewTransitionName === "root" && (e.style.viewTransitionName = ""), e = e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "none" && (e.style.viewTransitionName = "")), u & 2048 && (u = null, t.alternate !== null && (u = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== u && (t.refCount++, u != null && Pr(u)));
        break;
      case 12:
        if (u & 2048) {
          _n(
            e,
            t,
            i,
            l
          ), u = t.stateNode;
          try {
            var p = t.memoizedProps, v = p.id, C = p.onPostCommit;
            typeof C == "function" && C(
              v,
              t.alternate === null ? "mount" : "update",
              u.passiveEffectDuration,
              -0
            );
          } catch (O) {
            Ye(t, t.return, O);
          }
        } else
          _n(
            e,
            t,
            i,
            l
          );
        break;
      case 31:
        _n(
          e,
          t,
          i,
          l
        );
        break;
      case 13:
        _n(
          e,
          t,
          i,
          l
        );
        break;
      case 23:
        break;
      case 22:
        p = t.stateNode, v = t.alternate, t.memoizedState !== null ? (c && v !== null && v.memoizedState === null && Us(v), p._visibility & 2 ? _n(
          e,
          t,
          i,
          l
        ) : io(
          e,
          t
        )) : (c && v !== null && v.memoizedState !== null && Us(t), p._visibility & 2 ? _n(
          e,
          t,
          i,
          l
        ) : (p._visibility |= 2, Ol(
          e,
          t,
          i,
          l,
          (t.subtreeFlags & 10256) !== 0 || !1
        ))), u & 2048 && Ld(v, t);
        break;
      case 24:
        _n(
          e,
          t,
          i,
          l
        ), u & 2048 && Id(t.alternate, t);
        break;
      case 30:
        c && (u = t.alternate, u !== null && (Zn(u.child, !0), Zn(t.child, !0))), _n(
          e,
          t,
          i,
          l
        );
        break;
      default:
        _n(
          e,
          t,
          i,
          l
        );
    }
  }
  function Ol(e, t, i, l, c) {
    for (c = c && ((t.subtreeFlags & 10256) !== 0 || !1), t = t.child; t !== null; ) {
      var u = e, p = t, v = i, C = l, O = p.flags;
      switch (p.tag) {
        case 0:
        case 11:
        case 15:
          Ol(
            u,
            p,
            v,
            C,
            c
          ), eo(8, p);
          break;
        case 23:
          break;
        case 22:
          var L = p.stateNode;
          p.memoizedState !== null ? L._visibility & 2 ? Ol(
            u,
            p,
            v,
            C,
            c
          ) : io(
            u,
            p
          ) : (L._visibility |= 2, Ol(
            u,
            p,
            v,
            C,
            c
          )), c && O & 2048 && Ld(
            p.alternate,
            p
          );
          break;
        case 24:
          Ol(
            u,
            p,
            v,
            C,
            c
          ), c && O & 2048 && Id(p.alternate, p);
          break;
        default:
          Ol(
            u,
            p,
            v,
            C,
            c
          );
      }
      t = t.sibling;
    }
  }
  function io(e, t) {
    if (t.subtreeFlags & 10256)
      for (t = t.child; t !== null; ) {
        var i = e, l = t, c = l.flags;
        switch (l.tag) {
          case 22:
            io(i, l), c & 2048 && Ld(
              l.alternate,
              l
            );
            break;
          case 24:
            io(i, l), c & 2048 && Id(l.alternate, l);
            break;
          default:
            io(i, l);
        }
        t = t.sibling;
      }
  }
  var Fa = 8192;
  function Ga(e, t, i) {
    if (e.subtreeFlags & Fa)
      for (e = e.child; e !== null; )
        cy(
          e,
          t,
          i
        ), e = e.sibling;
  }
  function cy(e, t, i) {
    switch (e.tag) {
      case 26:
        Ga(
          e,
          t,
          i
        ), e.flags & Fa && (e.memoizedState !== null ? uC(
          i,
          Hn,
          e.memoizedState,
          e.memoizedProps
        ) : (e = e.stateNode, (t & 335544128) === t && hv(i, e)));
        break;
      case 5:
        Ga(
          e,
          t,
          i
        ), e.flags & Fa && (e = e.stateNode, (t & 335544128) === t && hv(i, e));
        break;
      case 3:
      case 4:
        var l = Hn;
        Hn = fo(e.stateNode.containerInfo), Ga(
          e,
          t,
          i
        ), Hn = l;
        break;
      case 22:
        e.memoizedState === null && (l = e.alternate, l !== null && l.memoizedState !== null ? (l = Fa, Fa = 16777216, Ga(
          e,
          t,
          i
        ), Fa = l) : Ga(
          e,
          t,
          i
        ));
        break;
      case 30:
        if ((e.flags & Fa) !== 0 && (l = e.memoizedProps.name, l != null && l !== "auto")) {
          var c = e.stateNode;
          c.paired = null, on === null && (on = /* @__PURE__ */ new Map()), on.set(l, c);
        }
        Ga(
          e,
          t,
          i
        );
        break;
      default:
        Ga(
          e,
          t,
          i
        );
    }
  }
  function uy(e) {
    var t = e.alternate;
    if (t !== null && (e = t.child, e !== null)) {
      t.child = null;
      do
        t = e.sibling, e.sibling = null, e = t;
      while (e !== null);
    }
  }
  function ao(e) {
    var t = e.deletions;
    if ((e.flags & 16) !== 0) {
      if (t !== null)
        for (var i = 0; i < t.length; i++) {
          var l = t[i];
          Et = l, fy(
            l,
            e
          );
        }
      uy(e);
    }
    if (e.subtreeFlags & 10256)
      for (e = e.child; e !== null; )
        dy(e), e = e.sibling;
  }
  function dy(e) {
    switch (e.tag) {
      case 0:
      case 11:
      case 15:
        ao(e), e.flags & 2048 && Yi(9, e, e.return);
        break;
      case 3:
        ao(e);
        break;
      case 12:
        ao(e);
        break;
      case 22:
        var t = e.stateNode;
        e.memoizedState !== null && t._visibility & 2 && (e.return === null || e.return.tag !== 13) ? (t._visibility &= -3, Ps(e)) : ao(e);
        break;
      default:
        ao(e);
    }
  }
  function Ps(e) {
    var t = e.deletions;
    if ((e.flags & 16) !== 0) {
      if (t !== null)
        for (var i = 0; i < t.length; i++) {
          var l = t[i];
          Et = l, fy(
            l,
            e
          );
        }
      uy(e);
    }
    for (e = e.child; e !== null; ) {
      switch (t = e, t.tag) {
        case 0:
        case 11:
        case 15:
          Yi(8, t, t.return), Ps(t);
          break;
        case 22:
          i = t.stateNode, i._visibility & 2 && (i._visibility &= -3, Ps(t));
          break;
        default:
          Ps(t);
      }
      e = e.sibling;
    }
  }
  function fy(e, t) {
    for (; Et !== null; ) {
      var i = Et;
      switch (i.tag) {
        case 0:
        case 11:
        case 15:
          Yi(8, i, t);
          break;
        case 23:
        case 22:
          if (i.memoizedState !== null && i.memoizedState.cachePool !== null) {
            var l = i.memoizedState.cachePool.pool;
            l != null && l.refCount++;
          }
          break;
        case 24:
          Pr(i.memoizedState.cache);
      }
      if (l = i.child, l !== null) l.return = i, Et = l;
      else
        e: for (i = e; Et !== null; ) {
          l = Et;
          var c = l.sibling, u = l.return;
          if (ty(l), l === i) {
            Et = null;
            break e;
          }
          if (c !== null) {
            c.return = u, Et = c;
            break e;
          }
          Et = u;
        }
    }
  }
  var l_ = {
    getCacheForType: function(e) {
      var t = Dt(gt), i = t.data.get(e);
      return i === void 0 && (i = e(), t.data.set(e, i)), i;
    },
    cacheSignal: function() {
      return Dt(gt).controller.signal;
    }
  }, r_ = typeof WeakMap == "function" ? WeakMap : Map, Fe = 0, Je = null, Ue = null, Ie = 0, $e = 0, sn = null, Zi = !1, Ml = !1, Bd = !1, Ci = 0, st = 0, Qi = 0, Ka = 0, Vs = 0, cn = 0, kl = 0, lo = null, Zt = null, Pd = !1, qs = 0, py = 0, Fs = 1 / 0, Gs = null, Ji = null, rt = 0, Ln = null, $a = null, ei = 0, Vd = 0, qd = null, gy = null, Hl = null, Ul = null, Ll = null, ro = 0, Ks = null;
  function un() {
    return (Fe & 2) !== 0 && Ie !== 0 ? Ie & -Ie : Q.T !== null ? Wd() : yg();
  }
  function my() {
    if (cn === 0)
      if ((Ie & 536870912) === 0 || Me) {
        var e = Bo;
        Bo <<= 1, (Bo & 3932160) === 0 && (Bo = 262144), cn = e;
      } else cn = 536870912;
    return e = Nt.current, e !== null && (e.flags |= 32), cn;
  }
  function Il(e, t) {
    if (t != null) {
      var i = e.stateNode, l = i.ref;
      l === null && (l = i.ref = Xy(
        pi(e.memoizedProps, i)
      )), Ul === null && (Ul = []), Ul.push(t.bind(null, l));
    }
  }
  function Qt(e, t, i) {
    (e === Je && ($e === 2 || $e === 9) || e.cancelPendingCommit !== null) && (Bl(e, 0), Wi(
      e,
      Ie,
      cn,
      !1
    )), Er(e, i), ((Fe & 2) === 0 || e !== Je) && (e === Je && ((Fe & 2) === 0 && (Ka |= i), st === 4 && Wi(
      e,
      Ie,
      cn,
      !1
    )), ti(e));
  }
  function hy(e, t, i) {
    if ((Fe & 6) !== 0) throw Error(o(327));
    var l = !i && (t & 127) === 0 && (t & e.expiredLanes) === 0 || Rr(e, t), c = l ? c_(e, t) : Gd(e, t, !0), u = l;
    do {
      if (c === 0) {
        Ml && !l && Wi(e, t, 0, !1);
        break;
      } else {
        if (i = e.current.alternate, u && !o_(i)) {
          c = Gd(e, t, !1), u = !1;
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
              c = lo;
              var C = v.current.memoizedState.isDehydrated;
              if (C && (Bl(v, p).flags |= 256), p = Gd(
                v,
                p,
                !1
              ), p !== 2 && p !== 6) {
                if (Bd && !C) {
                  v.errorRecoveryDisabledLanes |= u, Ka |= u, c = 4;
                  break e;
                }
                u = Zt, Zt = c, u !== null && (Zt === null ? Zt = u : Zt.push.apply(
                  Zt,
                  u
                ));
              }
              c = p;
            }
            if (u = !1, c !== 2) continue;
          }
        }
        if (c === 1) {
          Bl(e, 0), Wi(e, t, 0, !0);
          break;
        }
        e: {
          switch (l = e, u = c, u) {
            case 0:
            case 1:
              throw Error(o(345));
            case 4:
              if ((t & 4194048) !== t && (t & 62914560) !== t)
                break;
            case 6:
              Wi(
                l,
                t,
                cn,
                !Zi
              );
              break e;
            case 2:
              Zt = null;
              break;
            case 3:
            case 5:
              break;
            default:
              throw Error(o(329));
          }
          if ((t & 62914560) === t && (c = qs + 300 - Y(), 10 < c)) {
            if (Wi(
              l,
              t,
              cn,
              !Zi
            ), Vo(l, 0, !0) !== 0) break e;
            ei = t, l.timeoutHandle = df(
              yy.bind(
                null,
                l,
                i,
                Zt,
                Gs,
                Pd,
                t,
                cn,
                Ka,
                kl,
                Zi,
                u,
                "Throttled",
                -0,
                0
              ),
              c
            );
            break e;
          }
          yy(
            l,
            i,
            Zt,
            Gs,
            Pd,
            t,
            cn,
            Ka,
            kl,
            Zi,
            u,
            null,
            -0,
            0
          );
        }
      }
      break;
    } while (!0);
    ti(e);
  }
  function yy(e, t, i, l, c, u, p, v, C, O, L, G, z, U) {
    e.timeoutHandle = -1;
    var re = t.subtreeFlags, de = (u & 335544064) === u;
    if (G = null, (de || re & 8192 || (re & 16785408) === 16785408) && (G = {
      stylesheets: null,
      count: 0,
      imgCount: 0,
      imgBytes: 0,
      suspenseyImages: [],
      waitingForImages: !0,
      waitingForViewTransition: !1,
      unsuspend: Gn
    }, on = null, cy(
      t,
      u,
      G
    ), de && (re = G, de = e.containerInfo, de = (de.nodeType === 9 ? de : de.ownerDocument).__reactViewTransition, de != null && (re.count++, re.waitingForViewTransition = !0, re = mo.bind(re), de.finished.then(re, re))), re = (u & 62914560) === u ? qs - Y() : (u & 4194048) === u ? py - Y() : 0, re = dC(
      G,
      re
    ), re !== null)) {
      ei = u, e.cancelPendingCommit = re(
        wy.bind(
          null,
          e,
          t,
          u,
          i,
          l,
          c,
          p,
          v,
          C,
          O,
          L,
          G,
          null,
          z,
          U
        )
      ), Wi(e, u, p, !O);
      return;
    }
    wy(
      e,
      t,
      u,
      i,
      l,
      c,
      p,
      v,
      C,
      O,
      L,
      G
    );
  }
  function o_(e) {
    for (var t = e; ; ) {
      var i = t.tag;
      if ((i === 0 || i === 11 || i === 15) && t.flags & 16384 && (i = t.updateQueue, i !== null && (i = i.stores, i !== null)))
        for (var l = 0; l < i.length; l++) {
          var c = i[l], u = c.getSnapshot;
          c = c.value;
          try {
            if (!ln(u(), c)) return !1;
          } catch {
            return !1;
          }
        }
      if (i = t.child, t.subtreeFlags & 16384 && i !== null)
        i.return = t, t = i;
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
  function Wi(e, t, i, l) {
    t = fg(e, t), t &= ~Vs, t &= ~Ka, e.suspendedLanes |= t, e.pingedLanes &= ~t, l && (e.warmLanes |= t), l = e.expirationTimes;
    for (var c = t; 0 < c; ) {
      var u = 31 - nn(c), p = 1 << u;
      l[u] = -1, c &= ~p;
    }
    i !== 0 && gg(e, i, t);
  }
  function $s() {
    return (Fe & 6) === 0 ? (oo(0), !1) : !0;
  }
  function Fd() {
    if (Ue !== null) {
      if ($e === 0)
        var e = Ue.return;
      else
        e = Ue, yi = Ma = null, Ju(e), Rl = null, Fr = 0, e = Ue;
      for (; e !== null; )
        Bh(e.alternate, e), e = e.return;
      Ue = null;
    }
  }
  function Bl(e, t) {
    var i = e.timeoutHandle;
    return i !== -1 && (e.timeoutHandle = -1, D_(i)), i = e.cancelPendingCommit, i !== null && (e.cancelPendingCommit = null, i()), ei = 0, Fd(), Je = e, Ue = i = mi(e.current, null), Ie = t, $e = 0, sn = null, Zi = !1, Ml = Rr(e, t), Bd = !1, kl = cn = Vs = Ka = Qi = st = 0, Zt = lo = null, Pd = !1, Ci = fg(e, t), ts(), i;
  }
  function vy(e, t) {
    Ae = null, Q.H = Rs, t === wl || t === fs ? (t = wm(), $e = 3) : t === Iu ? (t = wm(), $e = 4) : $e = t === pd ? 8 : t !== null && typeof t == "object" && typeof t.then == "function" ? 6 : 1, sn = t, Ue === null && (st = 1, Es(
      e,
      vn(t, e.current)
    ));
  }
  function xy() {
    var e = Nt.current;
    return e === null ? !0 : (Ie & 4194048) === Ie ? Lt === null : (Ie & 62914560) === Ie || (Ie & 536870912) !== 0 ? e === Lt : !1;
  }
  function by() {
    var e = Q.H;
    return Q.H = Rs, e === null ? Rs : e;
  }
  function Sy() {
    var e = Q.A;
    return Q.A = l_, e;
  }
  function Ys() {
    st = 4, Zi || (Ie & 4194048) !== Ie && Nt.current !== null || (Ml = !0), (Qi & 134217727) === 0 && (Ka & 134217727) === 0 || Je === null || Wi(
      Je,
      Ie,
      cn,
      !1
    );
  }
  function Gd(e, t, i) {
    var l = Fe;
    Fe |= 2;
    var c = by(), u = Sy();
    (Je !== e || Ie !== t) && (Gs = null, Bl(e, t)), t = !1;
    var p = st;
    e: do
      try {
        if ($e !== 0 && Ue !== null) {
          var v = Ue, C = sn;
          switch ($e) {
            case 8:
              Fd(), p = 6;
              break e;
            case 3:
            case 2:
            case 9:
            case 6:
              Nt.current === null && (t = !0);
              var O = $e;
              if ($e = 0, sn = null, Pl(e, v, C, O), i && Ml) {
                p = 0;
                break e;
              }
              break;
            default:
              O = $e, $e = 0, sn = null, Pl(e, v, C, O);
          }
        }
        s_(), p = st;
        break;
      } catch (L) {
        vy(e, L);
      }
    while (!0);
    return t && e.shellSuspendCounter++, yi = Ma = null, Fe = l, Q.H = c, Q.A = u, Ue === null && (Je = null, Ie = 0, ts()), p;
  }
  function s_() {
    for (; Ue !== null; ) _y(Ue);
  }
  function c_(e, t) {
    var i = Fe;
    Fe |= 2;
    var l = by(), c = Sy();
    Je !== e || Ie !== t ? (Gs = null, Fs = Y() + 500, Bl(e, t)) : Ml = Rr(
      e,
      t
    );
    e: do
      try {
        if ($e !== 0 && Ue !== null) {
          t = Ue;
          var u = sn;
          t: switch ($e) {
            case 1:
              $e = 0, sn = null, Pl(e, t, u, 1);
              break;
            case 2:
            case 9:
              if (Cm(u)) {
                $e = 0, sn = null, Cy(t);
                break;
              }
              t = function() {
                $e !== 2 && $e !== 9 || Je !== e || ($e = 7), ti(e);
              }, u.then(t, t);
              break e;
            case 3:
              $e = 7;
              break e;
            case 4:
              $e = 5;
              break e;
            case 7:
              Cm(u) ? ($e = 0, sn = null, Cy(t)) : ($e = 0, sn = null, Pl(e, t, u, 7));
              break;
            case 5:
              var p = null;
              switch (Ue.tag) {
                case 26:
                  p = Ue.memoizedState;
                case 5:
                case 27:
                  var v = Ue;
                  if (p ? gv(p) : v.stateNode.complete) {
                    $e = 0, sn = null;
                    var C = v.sibling;
                    if (C !== null) Ue = C;
                    else {
                      var O = v.return;
                      O !== null ? (Ue = O, Xs(O)) : Ue = null;
                    }
                    break t;
                  }
              }
              $e = 0, sn = null, Pl(e, t, u, 5);
              break;
            case 6:
              $e = 0, sn = null, Pl(e, t, u, 6);
              break;
            case 8:
              Fd(), st = 6;
              break e;
            default:
              throw Error(o(462));
          }
        }
        u_();
        break;
      } catch (L) {
        vy(e, L);
      }
    while (!0);
    return yi = Ma = null, Q.H = l, Q.A = c, Fe = i, Ue !== null ? 0 : (Je = null, Ie = 0, ts(), st);
  }
  function u_() {
    for (; Ue !== null && !Wc(); )
      _y(Ue);
  }
  function _y(e) {
    var t = Lh(e.alternate, e, Ci);
    e.memoizedProps = e.pendingProps, t === null ? Xs(e) : Ue = t;
  }
  function Cy(e) {
    var t = e, i = t.alternate;
    switch (t.tag) {
      case 15:
      case 0:
        t = Dh(
          i,
          t,
          t.pendingProps,
          t.type,
          void 0,
          Ie
        );
        break;
      case 11:
        t = Dh(
          i,
          t,
          t.pendingProps,
          t.type.render,
          t.ref,
          Ie
        );
        break;
      case 5:
        Ju(t);
        var l = t;
        l === wt && (Me ? (os(l), l.tag === 5 && l.stateNode != null && (nt = l.stateNode)) : (os(l), Me = !0));
      default:
        Bh(i, t), t = Ue = fm(t, Ci), t = Lh(i, t, Ci);
    }
    e.memoizedProps = e.pendingProps, t === null ? Xs(e) : Ue = t;
  }
  function Pl(e, t, i, l) {
    yi = Ma = null, Ju(t), Rl = null, Fr = 0;
    var c = t.return;
    try {
      if (QS(
        e,
        c,
        t,
        i,
        Ie
      )) {
        st = 1, Es(
          e,
          vn(i, e.current)
        ), Ue = null;
        return;
      }
    } catch (u) {
      if (c !== null) throw Ue = c, u;
      st = 1, Es(
        e,
        vn(i, e.current)
      ), Ue = null;
      return;
    }
    t.flags & 32768 ? (Me || l === 1 ? e = !0 : Ml || (Ie & 536870912) !== 0 ? e = !1 : (Zi = e = !0, (l === 2 || l === 9 || l === 3 || l === 6) && (l = Nt.current, l !== null && l.tag === 13 && (l.flags |= 16384))), jy(t, e)) : Xs(t);
  }
  function Xs(e) {
    var t = e;
    do {
      if ((t.flags & 32768) !== 0) {
        jy(
          t,
          Zi
        );
        return;
      }
      e = t.return;
      var i = t_(
        t.alternate,
        t,
        Ci
      );
      if (i !== null) {
        Ue = i;
        return;
      }
      if (t = t.sibling, t !== null) {
        Ue = t;
        return;
      }
      Ue = t = e;
    } while (t !== null);
    st === 0 && (st = 5);
  }
  function jy(e, t) {
    do {
      var i = n_(e.alternate, e);
      if (i !== null) {
        i.flags &= 32767, Ue = i;
        return;
      }
      if (i = e.return, i !== null && (i.flags |= 32768, i.subtreeFlags = 0, i.deletions = null), !t && (e = e.sibling, e !== null)) {
        Ue = e;
        return;
      }
      Ue = e = i;
    } while (e !== null);
    st = 6, Ue = null;
  }
  function wy(e, t, i, l, c, u, p, v, C, O, L, G) {
    e.cancelPendingCommit = null;
    do
      Zs();
    while (rt !== 0);
    if ((Fe & 6) !== 0) throw Error(o(327));
    if (t !== null) {
      if (t === e.current) throw Error(o(177));
      e === Je && (Ue = Je = null, Ie = 0), $a = t, Ln = e, ei = i, qd = c, gy = l, d_(
        e,
        t,
        i,
        p,
        v,
        C,
        G
      );
    }
  }
  function d_(e, t, i, l, c, u, p) {
    var v = t.lanes | t.childLanes;
    if (Vd = v, v |= Ru, U0(
      e,
      i,
      v,
      l,
      c,
      u
    ), Ul = null, (i & 335544064) === i ? (Ll = IS(e), l = 10262) : (Ll = null, l = 10256), (t.subtreeFlags & l) !== 0 || (t.flags & l) !== 0 ? (e.callbackNode = null, e.callbackPriority = 0, y_(rl, function() {
      return Xd(), null;
    })) : (e.callbackNode = null, e.callbackPriority = 0), ks = !1, l = (t.flags & 13878) !== 0, (t.subtreeFlags & 13878) !== 0 || l) {
      l = Q.T, Q.T = null, c = oe.p, oe.p = 2, u = Fe, Fe |= 4;
      try {
        i_(e, t, i);
      } finally {
        Fe = u, oe.p = c, Q.T = l;
      }
    }
    rt = 1, ks ? Hl = U_(
      p,
      e.containerInfo,
      Ll,
      Kd,
      $d,
      p_,
      Yd,
      Xd,
      f_
    ) : (Kd(), $d(), Yd());
  }
  function f_(e) {
    if (rt !== 0) {
      var t = Ln.onRecoverableError;
      t(e, { componentStack: null });
    }
  }
  function p_() {
    rt === 3 && (rt = 0, oy($a, Ln), rt = 4);
  }
  function Kd() {
    if (rt === 1) {
      rt = 0;
      var e = Ln, t = $a, i = ei, l = (t.flags & 13878) !== 0;
      if ((t.subtreeFlags & 13878) !== 0 || l) {
        l = Q.T, Q.T = null;
        var c = oe.p;
        oe.p = 2;
        var u = Fe;
        Fe |= 4;
        try {
          no = Ls = !1, ly(t, e, i), i = sf;
          var p = nm(e.containerInfo), v = i.focusedElem, C = i.selectionRange;
          if (p !== v && v && v.ownerDocument && tm(
            v.ownerDocument.documentElement,
            v
          )) {
            if (C !== null && Su(v)) {
              var O = C.start, L = C.end;
              if (L === void 0 && (L = O), "selectionStart" in v)
                v.selectionStart = O, v.selectionEnd = Math.min(
                  L,
                  v.value.length
                );
              else {
                var G = v.ownerDocument || document, z = G && G.defaultView || window;
                if (z.getSelection) {
                  var U = z.getSelection(), re = v.textContent.length, de = Math.min(C.start, re), Te = C.end === void 0 ? de : Math.min(C.end, re);
                  !U.extend && de > Te && (p = Te, Te = de, de = p);
                  var D = em(
                    v,
                    de
                  ), R = em(
                    v,
                    Te
                  );
                  if (D && R && (U.rangeCount !== 1 || U.anchorNode !== D.node || U.anchorOffset !== D.offset || U.focusNode !== R.node || U.focusOffset !== R.offset)) {
                    var H = G.createRange();
                    H.setStart(D.node, D.offset), U.removeAllRanges(), de > Te ? (U.addRange(H), U.extend(R.node, R.offset)) : (H.setEnd(R.node, R.offset), U.addRange(H));
                  }
                }
              }
            }
            for (G = [], U = v; U = U.parentNode; )
              U.nodeType === 1 && G.push({
                element: U,
                left: U.scrollLeft,
                top: U.scrollTop
              });
            for (typeof v.focus == "function" && v.focus(), v = 0; v < G.length; v++) {
              var F = G[v];
              F.element.scrollLeft = F.left, F.element.scrollTop = F.top;
            }
          }
          Xl = !!of, sf = of = null;
        } finally {
          Fe = u, oe.p = c, Q.T = l;
        }
      }
      e.current = t, rt = 2;
    }
  }
  function $d() {
    if (rt === 2) {
      rt = 0;
      var e = Ln, t = $a, i = (t.flags & 8772) !== 0;
      if ((t.subtreeFlags & 8772) !== 0 || i) {
        i = Q.T, Q.T = null;
        var l = oe.p;
        oe.p = 2;
        var c = Fe;
        Fe |= 4;
        try {
          Wh(e, t.alternate, t);
        } finally {
          Fe = c, oe.p = l, Q.T = i;
        }
      }
      rt = 3;
    }
  }
  function Yd() {
    if (rt === 4 || rt === 3) {
      rt = 0;
      var e = Hl;
      Hl = null, ja();
      var t = Ln, i = $a, l = ei, c = gy, u = (l & 335544064) === l ? 10262 : 10256;
      if ((i.subtreeFlags & u) !== 0 || (i.flags & u) !== 0 ? rt = 5 : (rt = 0, $a = Ln = null, Ry(t, t.pendingLanes)), u = t.pendingLanes, u === 0 && (Ji = null), iu(l), i = i.stateNode, tn && typeof tn.onCommitFiberRoot == "function")
        try {
          tn.onCommitFiberRoot(
            wr,
            i,
            void 0,
            (i.current.flags & 128) === 128
          );
        } catch {
        }
      if (c !== null) {
        i = Q.T, u = oe.p, oe.p = 2, Q.T = null;
        try {
          for (var p = t.onRecoverableError, v = 0; v < c.length; v++) {
            var C = c[v];
            p(C.value, {
              componentStack: C.stack
            });
          }
        } finally {
          Q.T = i, oe.p = u;
        }
      }
      if (c = Ul, p = Ll, Ll = null, c !== null && (Ul = null, p === null && (p = []), e !== null))
        for (C = 0; C < c.length; C++)
          i = (0, c[C])(
            p
          ), i !== void 0 && e.finished.finally(i);
      (ei & 3) !== 0 && Zs(), ti(t), u = t.pendingLanes, (l & 261930) !== 0 && (u & 42) !== 0 ? t === Ks ? ro++ : (ro = 0, Ks = t) : (ro = 0, Ks = null), oo(0);
    }
  }
  function Ry(e, t) {
    (e.pooledCacheLanes &= t) === 0 && (t = e.pooledCache, t != null && (e.pooledCache = null, Pr(t)));
  }
  function Zs() {
    return Hl !== null && (Hl.skipTransition(), Hl = null), Kd(), $d(), Yd(), Xd();
  }
  function Xd() {
    if (rt !== 5) return !1;
    var e = Ln, t = Vd;
    Vd = 0;
    var i = iu(ei), l = Q.T, c = oe.p;
    try {
      oe.p = 32 > i ? 32 : i, Q.T = null, i = qd, qd = null;
      var u = Ln, p = ei;
      if (rt = 0, $a = Ln = null, ei = 0, (Fe & 6) !== 0) throw Error(o(331));
      var v = Fe;
      if (Fe |= 4, dy(u.current), sy(
        u,
        u.current,
        p,
        i
      ), Fe = v, oo(0, !1), tn && typeof tn.onPostCommitFiberRoot == "function")
        try {
          tn.onPostCommitFiberRoot(wr, u);
        } catch {
        }
      return !0;
    } finally {
      oe.p = c, Q.T = l, Ry(e, t);
    }
  }
  function Ey(e, t, i) {
    t = vn(i, t), t = fd(e.stateNode, t, 2), e = Fi(e, t, 2), e !== null && (Er(e, 2), ti(e));
  }
  function Ye(e, t, i) {
    if (e.tag === 3)
      Ey(e, e, i);
    else
      for (; t !== null; ) {
        if (t.tag === 3) {
          Ey(
            t,
            e,
            i
          );
          break;
        } else if (t.tag === 1) {
          var l = t.stateNode;
          if (typeof t.type.getDerivedStateFromError == "function" || typeof l.componentDidCatch == "function" && (Ji === null || !Ji.has(l))) {
            e = vn(i, e), i = Ch(2), l = Fi(t, i, 2), l !== null && (jh(
              i,
              l,
              t,
              e
            ), Er(l, 2), ti(l));
            break;
          }
        }
        t = t.return;
      }
  }
  function Zd(e, t, i) {
    var l = e.pingCache;
    if (l === null) {
      l = e.pingCache = new r_();
      var c = /* @__PURE__ */ new Set();
      l.set(t, c);
    } else
      c = l.get(t), c === void 0 && (c = /* @__PURE__ */ new Set(), l.set(t, c));
    c.has(i) || (Bd = !0, c.add(i), e = g_.bind(null, e, t, i), t.then(e, e));
  }
  function g_(e, t, i) {
    var l = e.pingCache;
    l !== null && l.delete(t), e.pingedLanes |= e.suspendedLanes & i, e.warmLanes &= ~i, Je === e && (Ie & i) === i && ((st === 4 || st === 3 && (Ie & 62914560) === Ie && 300 > Y() - qs) && (Fe & 2) === 0 ? Bl(e, 0) : Vs |= i, kl === Ie && (kl = 0)), ti(e);
  }
  function Ay(e, t) {
    t === 0 && (t = pg()), e = Da(e, t), e !== null && (Er(e, t), ti(e));
  }
  function m_(e) {
    var t = e.memoizedState, i = 0;
    t !== null && (i = t.retryLane), Ay(e, i);
  }
  function h_(e, t) {
    var i = 0;
    switch (e.tag) {
      case 31:
      case 13:
        var l = e.stateNode, c = e.memoizedState;
        c !== null && (i = c.retryLane);
        break;
      case 19:
        l = e.stateNode;
        break;
      case 22:
        l = e.stateNode._retryCache;
        break;
      default:
        throw Error(o(314));
    }
    l !== null && l.delete(t), Ay(e, i);
  }
  function y_(e, t) {
    return Ca(e, t);
  }
  var Vl = null, ql = null, Qd = !1, Qs = !1, Jd = !1, ea = 0;
  function ti(e) {
    e !== ql && e.next === null && (ql === null ? Vl = ql = e : ql = ql.next = e), Qs = !0, Qd || (Qd = !0, x_());
  }
  function oo(e, t) {
    if (!Jd && Qs) {
      Jd = !0;
      do
        for (var i = !1, l = Vl; l !== null; ) {
          if (e !== 0) {
            var c = l.pendingLanes;
            if (c === 0) var u = 0;
            else {
              var p = l.suspendedLanes, v = l.pingedLanes;
              u = (1 << 31 - nn(42 | e) + 1) - 1, u &= c & ~(p & ~v), u = u & 201326741 ? u & 201326741 | 1 : u ? u | 2 : 0;
            }
            u !== 0 && (i = !0, Ny(l, u));
          } else
            u = Ie, u = Vo(
              l,
              l === Je ? u : 0,
              l.cancelPendingCommit !== null || l.timeoutHandle !== -1
            ), (u & 3) === 0 || Rr(l, u) || (i = !0, Ny(l, u));
          l = l.next;
        }
      while (i);
      Jd = !1;
    }
  }
  function v_() {
    Ty();
  }
  function Ty() {
    Qs = Qd = !1;
    var e = 0;
    ea !== 0 && z_() && (e = ea);
    for (var t = Y(), i = null, l = Vl; l !== null; ) {
      var c = l.next, u = zy(l, t);
      u === 0 ? (l.next = null, i === null ? Vl = c : i.next = c, c === null && (ql = i)) : (i = l, (e !== 0 || (u & 3) !== 0) && (Qs = !0)), l = c;
    }
    rt !== 0 && rt !== 5 || oo(e), ea !== 0 && (ea = 0);
  }
  function zy(e, t) {
    for (var i = e.suspendedLanes, l = e.pingedLanes, c = e.expirationTimes, u = e.pendingLanes & -62914561; 0 < u; ) {
      var p = 31 - nn(u), v = 1 << p, C = c[p];
      C === -1 ? ((v & i) === 0 || (v & l) !== 0) && (c[p] = H0(v, t)) : C <= t && (e.expiredLanes |= v), u &= ~v;
    }
    if (t = Je, i = Ie, i = Vo(
      e,
      e === t ? i : 0,
      e.cancelPendingCommit !== null || e.timeoutHandle !== -1
    ), l = e.callbackNode, i === 0 || e === t && ($e === 2 || $e === 9) || e.cancelPendingCommit !== null)
      return l !== null && l !== null && Cr(l), e.callbackNode = null, e.callbackPriority = 0;
    if ((i & 3) === 0 || Rr(e, i)) {
      if (t = i & -i, t === e.callbackPriority) return t;
      switch (l !== null && Cr(l), iu(i)) {
        case 2:
        case 8:
          i = wa;
          break;
        case 32:
          i = rl;
          break;
        case 268435456:
          i = ol;
          break;
        default:
          i = rl;
      }
      return l = Dy.bind(null, e), i = Ca(i, l), e.callbackPriority = t, e.callbackNode = i, t;
    }
    return l !== null && l !== null && Cr(l), e.callbackPriority = 2, e.callbackNode = null, 2;
  }
  function Dy(e, t) {
    if (rt !== 0 && rt !== 5)
      return e.callbackNode = null, e.callbackPriority = 0, null;
    var i = e.callbackNode;
    if (Zs() && e.callbackNode !== i)
      return null;
    var l = Ie;
    return l = Vo(
      e,
      e === Je ? l : 0,
      e.cancelPendingCommit !== null || e.timeoutHandle !== -1
    ), l === 0 ? null : (hy(e, l, t), zy(e, Y()), e.callbackNode != null && e.callbackNode === i ? Dy.bind(null, e) : null);
  }
  function Ny(e, t) {
    if (Zs()) return null;
    hy(e, t, !0);
  }
  function x_() {
    N_(function() {
      (Fe & 6) !== 0 ? Ca(
        mn,
        v_
      ) : Ty();
    });
  }
  function Wd() {
    if (ea === 0) {
      var e = Ua;
      e === 0 && (e = Io, Io <<= 1, (Io & 261888) === 0 && (Io = 256)), ea = e;
    }
    return ea;
  }
  function Oy(e) {
    return e == null || typeof e == "symbol" || typeof e == "boolean" ? null : typeof e == "function" ? e : $o(e);
  }
  function b_(e, t, i, l, c) {
    if (t === "submit" && i && i.stateNode === c) {
      var u = Oy(
        (c[Kt] || null).action
      ), p = l.submitter;
      p && (t = (t = p[Kt] || null) ? Oy(t.formAction) : p.getAttribute("formAction"), t !== null && (u = t, p = null));
      var v = new Qo(
        "action",
        "action",
        null,
        l,
        c
      );
      e.push({
        event: v,
        listeners: [
          {
            instance: null,
            listener: function() {
              if (l.defaultPrevented) {
                if (ea !== 0) {
                  var C = new FormData(c, p);
                  od(
                    i,
                    {
                      pending: !0,
                      data: C,
                      method: c.method,
                      action: u
                    },
                    null,
                    C
                  );
                }
              } else
                typeof u == "function" && (v.preventDefault(), C = new FormData(c, p), od(
                  i,
                  {
                    pending: !0,
                    data: C,
                    method: c.method,
                    action: u
                  },
                  u,
                  C
                ));
            },
            currentTarget: c
          }
        ]
      });
    }
  }
  for (var ef = 0; ef < wu.length; ef++) {
    var tf = wu[ef], S_ = tf.toLowerCase(), __ = tf[0].toUpperCase() + tf.slice(1);
    Mn(
      S_,
      "on" + __
    );
  }
  Mn(lm, "onAnimationEnd"), Mn(rm, "onAnimationIteration"), Mn(om, "onAnimationStart"), Mn("dblclick", "onDoubleClick"), Mn("focusin", "onFocus"), Mn("focusout", "onBlur"), Mn(DS, "onTransitionRun"), Mn(NS, "onTransitionStart"), Mn(OS, "onTransitionCancel"), Mn(sm, "onTransitionEnd"), dl("onMouseEnter", ["mouseout", "mouseover"]), dl("onMouseLeave", ["mouseout", "mouseover"]), dl("onPointerEnter", ["pointerout", "pointerover"]), dl("onPointerLeave", ["pointerout", "pointerover"]), Aa(
    "onChange",
    "change click focusin focusout input keydown keyup selectionchange".split(" ")
  ), Aa(
    "onSelect",
    "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(
      " "
    )
  ), Aa("onBeforeInput", [
    "compositionend",
    "keypress",
    "textInput",
    "paste"
  ]), Aa(
    "onCompositionEnd",
    "compositionend focusout keydown keypress keyup mousedown".split(" ")
  ), Aa(
    "onCompositionStart",
    "compositionstart focusout keydown keypress keyup mousedown".split(" ")
  ), Aa(
    "onCompositionUpdate",
    "compositionupdate focusout keydown keypress keyup mousedown".split(" ")
  );
  var so = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(
    " "
  ), C_ = new Set(
    "beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(so)
  );
  function My(e, t) {
    t = (t & 4) !== 0;
    for (var i = 0; i < e.length; i++) {
      var l = e[i], c = l.event;
      l = l.listeners;
      e: {
        var u = void 0;
        if (t)
          for (var p = l.length - 1; 0 <= p; p--) {
            var v = l[p], C = v.instance, O = v.currentTarget;
            if (v = v.listener, C !== u && c.isPropagationStopped())
              break e;
            u = v, c.currentTarget = O;
            try {
              u(c);
            } catch (L) {
              es(L);
            }
            c.currentTarget = null, u = C;
          }
        else
          for (p = 0; p < l.length; p++) {
            if (v = l[p], C = v.instance, O = v.currentTarget, v = v.listener, C !== u && c.isPropagationStopped())
              break e;
            u = v, c.currentTarget = O;
            try {
              u(c);
            } catch (L) {
              es(L);
            }
            c.currentTarget = null, u = C;
          }
      }
    }
  }
  function Le(e, t) {
    var i = t[xg];
    i === void 0 && (i = t[xg] = /* @__PURE__ */ new Set());
    var l = e + "__bubble";
    i.has(l) || (ky(t, e, 2, !1), i.add(l));
  }
  function nf(e, t, i) {
    var l = 0;
    t && (l |= 4), ky(
      i,
      e,
      l,
      t
    );
  }
  var Js = "_reactListening" + Math.random().toString(36).slice(2);
  function af(e) {
    if (!e[Js]) {
      e[Js] = !0, _g.forEach(function(i) {
        i !== "selectionchange" && (C_.has(i) || nf(i, !1, e), nf(i, !0, e));
      });
      var t = e.nodeType === 9 ? e : e.ownerDocument;
      t === null || t[Js] || (t[Js] = !0, nf("selectionchange", !1, t));
    }
  }
  function ky(e, t, i, l) {
    switch (jv(t)) {
      case 2:
        var c = mC;
        break;
      case 8:
        c = hC;
        break;
      default:
        c = jf;
    }
    i = c.bind(
      null,
      t,
      i,
      e
    ), c = void 0, !du || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (c = !0), l ? c !== void 0 ? e.addEventListener(t, i, {
      capture: !0,
      passive: c
    }) : e.addEventListener(t, i, !0) : c !== void 0 ? e.addEventListener(t, i, {
      passive: c
    }) : e.addEventListener(t, i, !1);
  }
  function lf(e, t, i, l, c) {
    var u = l;
    if ((t & 1) === 0 && (t & 2) === 0 && l !== null)
      e: for (; ; ) {
        if (l === null) return;
        var p = l.tag;
        if (p === 3 || p === 4) {
          var v = l.stateNode.containerInfo;
          if (v === c) break;
          if (p === 4)
            for (p = l.return; p !== null; ) {
              var C = p.tag;
              if ((C === 3 || C === 4) && p.stateNode.containerInfo === c)
                return;
              p = p.return;
            }
          for (; v !== null; ) {
            if (p = Ea(v), p === null) return;
            if (C = p.tag, C === 5 || C === 6 || C === 26 || C === 27) {
              l = u = p;
              continue e;
            }
            v = v.parentNode;
          }
        }
        l = l.return;
      }
    kg(function() {
      var O = u, L = cu(i), G = [];
      e: {
        var z = cm.get(e);
        if (z !== void 0) {
          var U = Qo, re = e;
          switch (e) {
            case "keypress":
              if (Xo(i) === 0) break e;
            case "keydown":
            case "keyup":
              U = oS;
              break;
            case "focusin":
              re = "focus", U = mu;
              break;
            case "focusout":
              re = "blur", U = mu;
              break;
            case "beforeblur":
            case "afterblur":
              U = mu;
              break;
            case "click":
              if (i.button === 2) break e;
            case "auxclick":
            case "dblclick":
            case "mousedown":
            case "mousemove":
            case "mouseup":
            case "mouseout":
            case "mouseover":
            case "contextmenu":
              U = Lg;
              break;
            case "drag":
            case "dragend":
            case "dragenter":
            case "dragexit":
            case "dragleave":
            case "dragover":
            case "dragstart":
            case "drop":
              U = X0;
              break;
            case "touchcancel":
            case "touchend":
            case "touchmove":
            case "touchstart":
              U = fS;
              break;
            case lm:
            case rm:
            case om:
              U = J0;
              break;
            case sm:
              U = gS;
              break;
            case "scroll":
            case "scrollend":
              U = $0;
              break;
            case "wheel":
              U = hS;
              break;
            case "copy":
            case "cut":
            case "paste":
              U = eS;
              break;
            case "gotpointercapture":
            case "lostpointercapture":
            case "pointercancel":
            case "pointerdown":
            case "pointermove":
            case "pointerout":
            case "pointerover":
            case "pointerup":
              U = Bg;
              break;
            case "submit":
              U = uS;
              break;
            case "toggle":
            case "beforetoggle":
              U = vS;
          }
          var de = (t & 4) !== 0, Te = !de && (e === "scroll" || e === "scrollend"), D = de ? z !== null ? z + "Capture" : null : z;
          de = [];
          for (var R = O, H; R !== null; ) {
            var F = R;
            if (H = F.stateNode, F = F.tag, F !== 5 && F !== 26 && F !== 27 || H === null || D === null || (F = zr(R, D), F != null && de.push(
              co(R, F, H)
            )), Te) break;
            R = R.return;
          }
          0 < de.length && (z = new U(
            z,
            re,
            null,
            i,
            L
          ), G.push({ event: z, listeners: de }));
        }
      }
      if ((t & 7) === 0) {
        e: {
          if (U = e === "mouseover" || e === "pointerover", z = e === "mouseout" || e === "pointerout", U && i !== su && (re = i.relatedTarget || i.fromElement) && (Ea(re) || re[sl]))
            break e;
          (z || U) && (re = L.window === L ? L : (U = L.ownerDocument) ? U.defaultView || U.parentWindow : window, z ? (U = i.relatedTarget || i.toElement, z = O, U = U ? Ea(U) : null, U !== null && (Te = f(U), de = U.tag, U !== Te || de !== 5 && de !== 27 && de !== 6) && (U = null)) : (z = null, U = O), z !== U && (de = Lg, F = "onMouseLeave", D = "onMouseEnter", R = "mouse", (e === "pointerout" || e === "pointerover") && (de = Bg, F = "onPointerLeave", D = "onPointerEnter", R = "pointer"), Te = z == null ? re : Tr(z), H = U == null ? re : Tr(U), re = new de(
            F,
            R + "leave",
            z,
            i,
            L
          ), re.target = Te, re.relatedTarget = H, F = null, Ea(L) === O && (de = new de(
            D,
            R + "enter",
            U,
            i,
            L
          ), de.target = H, de.relatedTarget = Te, F = de), Te = F, de = z && U ? V(
            z,
            U,
            j_
          ) : null, z !== null && Hy(
            G,
            re,
            z,
            de,
            !1
          ), U !== null && Te !== null && Hy(
            G,
            Te,
            U,
            de,
            !0
          )));
        }
        e: {
          if (z = O ? Tr(O) : window, U = z.nodeName && z.nodeName.toLowerCase(), U === "select" || U === "input" && z.type === "file")
            var ue = Yg;
          else if (Kg(z))
            if (Xg)
              ue = AS;
            else {
              ue = RS;
              var Be = wS;
            }
          else
            U = z.nodeName, !U || U.toLowerCase() !== "input" || z.type !== "checkbox" && z.type !== "radio" ? O && ou(O.elementType) && (ue = Yg) : ue = ES;
          if (ue && (ue = ue(e, O))) {
            $g(
              G,
              ue,
              i,
              L
            );
            break e;
          }
          Be && Be(e, z, O);
        }
        switch (Be = O ? Tr(O) : window, e) {
          case "focusin":
            (Kg(Be) || Be.contentEditable === "true") && (yl = Be, _u = O, Lr = null);
            break;
          case "focusout":
            Lr = _u = yl = null;
            break;
          case "mousedown":
            Cu = !0;
            break;
          case "contextmenu":
          case "mouseup":
          case "dragend":
            Cu = !1, im(G, i, L);
            break;
          case "selectionchange":
            if (zS) break;
          case "keydown":
          case "keyup":
            im(G, i, L);
        }
        var me;
        if (yu)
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
          hl ? Fg(e, i) && (be = "onCompositionEnd") : e === "keydown" && i.keyCode === 229 && (be = "onCompositionStart");
        be && (Pg && i.locale !== "ko" && (hl || be !== "onCompositionStart" ? be === "onCompositionEnd" && hl && (me = Hg()) : (ki = L, fu = "value" in ki ? ki.value : ki.textContent, hl = !0)), Be = Ws(O, be), 0 < Be.length && (be = new Ig(
          be,
          e,
          null,
          i,
          L
        ), G.push({ event: be, listeners: Be }), me ? be.data = me : (me = Gg(i), me !== null && (be.data = me)))), (me = bS ? SS(e, i) : _S(e, i)) && (be = Ws(O, "onBeforeInput"), 0 < be.length && (Be = new Ig(
          "onBeforeInput",
          "beforeinput",
          null,
          i,
          L
        ), G.push({
          event: Be,
          listeners: be
        }), Be.data = me)), b_(
          G,
          e,
          O,
          i,
          L
        );
      }
      My(G, t);
    });
  }
  function co(e, t, i) {
    return {
      instance: e,
      listener: t,
      currentTarget: i
    };
  }
  function Ws(e, t) {
    for (var i = t + "Capture", l = []; e !== null; ) {
      var c = e, u = c.stateNode;
      if (c = c.tag, c !== 5 && c !== 26 && c !== 27 || u === null || (c = zr(e, i), c != null && l.unshift(
        co(e, c, u)
      ), c = zr(e, t), c != null && l.push(
        co(e, c, u)
      )), e.tag === 3) return l;
      e = e.return;
    }
    return [];
  }
  function j_(e) {
    if (e === null) return null;
    do
      e = e.return;
    while (e && e.tag !== 5 && e.tag !== 27);
    return e || null;
  }
  function Hy(e, t, i, l, c) {
    for (var u = t._reactName, p = []; i !== null && i !== l; ) {
      var v = i, C = v.alternate, O = v.stateNode;
      if (v = v.tag, C !== null && C === l) break;
      v !== 5 && v !== 26 && v !== 27 || O === null || (C = O, c ? (O = zr(i, u), O != null && p.unshift(
        co(i, O, C)
      )) : c || (O = zr(i, u), O != null && p.push(
        co(i, O, C)
      ))), i = i.return;
    }
    p.length !== 0 && e.push({ event: t, listeners: p });
  }
  var w_ = /\r\n?/g, R_ = /\u0000|\uFFFD/g;
  function Uy(e) {
    return (typeof e == "string" ? e : "" + e).replace(w_, `
`).replace(R_, "");
  }
  function Ly(e, t) {
    return t = Uy(t), Uy(e) === t;
  }
  function Xe(e, t, i, l, c, u) {
    switch (i) {
      case "children":
        if (typeof l == "string")
          t === "body" || t === "textarea" && l === "" || pl(e, l);
        else if (typeof l == "number" || typeof l == "bigint")
          t !== "body" && pl(e, "" + l);
        else return;
        break;
      case "className":
        Ko(e, "class", l);
        break;
      case "tabIndex":
        Ko(e, "tabindex", l);
        break;
      case "dir":
      case "role":
      case "viewBox":
      case "width":
      case "height":
        Ko(e, i, l);
        break;
      case "style":
        Og(e, l, u);
        return;
      case "data":
        if (t !== "object") {
          Ko(e, "data", l);
          break;
        }
      case "src":
      case "href":
        if (l === "" && (t !== "a" || i !== "href")) {
          e.removeAttribute(i);
          break;
        }
        if (l == null || typeof l == "function" || typeof l == "symbol" || typeof l == "boolean") {
          e.removeAttribute(i);
          break;
        }
        l = $o(l), e.setAttribute(i, l);
        break;
      case "action":
      case "formAction":
        if (typeof l == "function") {
          e.setAttribute(
            i,
            "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')"
          );
          break;
        } else
          typeof u == "function" && (i === "formAction" ? (t !== "input" && Xe(e, t, "name", c.name, c, null), Xe(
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
        if (l == null || typeof l == "symbol" || typeof l == "boolean") {
          e.removeAttribute(i);
          break;
        }
        l = $o(l), e.setAttribute(i, l);
        break;
      case "onClick":
        l != null && (e.onclick = Gn);
        return;
      case "onScroll":
        l != null && Le("scroll", e);
        return;
      case "onScrollEnd":
        l != null && Le("scrollend", e);
        return;
      case "dangerouslySetInnerHTML":
        if (l != null) {
          if (typeof l != "object" || !("__html" in l))
            throw Error(o(61));
          if (i = l.__html, i != null) {
            if (c.children != null) throw Error(o(60));
            (u != null ? u.__html : void 0) !== i && (e.innerHTML = i);
          }
        }
        break;
      case "multiple":
        e.multiple = l && typeof l != "function" && typeof l != "symbol";
        break;
      case "muted":
        e.muted = l && typeof l != "function" && typeof l != "symbol";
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
        if (l == null || typeof l == "function" || typeof l == "boolean" || typeof l == "symbol") {
          e.removeAttribute("xlink:href");
          break;
        }
        i = $o(l), e.setAttributeNS(
          "http://www.w3.org/1999/xlink",
          "xlink:href",
          i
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
        l != null && typeof l != "function" && typeof l != "symbol" ? e.setAttribute(i, l) : e.removeAttribute(i);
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
        l && typeof l != "function" && typeof l != "symbol" ? e.setAttribute(i, "") : e.removeAttribute(i);
        break;
      case "capture":
      case "download":
        l === !0 ? e.setAttribute(i, "") : l !== !1 && l != null && typeof l != "function" && typeof l != "symbol" ? e.setAttribute(i, l) : e.removeAttribute(i);
        break;
      case "cols":
      case "rows":
      case "size":
      case "span":
        l != null && typeof l != "function" && typeof l != "symbol" && !isNaN(l) && 1 <= l ? e.setAttribute(i, l) : e.removeAttribute(i);
        break;
      case "rowSpan":
      case "start":
        l == null || typeof l == "function" || typeof l == "symbol" || isNaN(l) ? e.removeAttribute(i) : e.setAttribute(i, l);
        break;
      case "popover":
        Le("beforetoggle", e), Le("toggle", e), Go(e, "popover", l);
        break;
      case "xlinkActuate":
        di(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:actuate",
          l
        );
        break;
      case "xlinkArcrole":
        di(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:arcrole",
          l
        );
        break;
      case "xlinkRole":
        di(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:role",
          l
        );
        break;
      case "xlinkShow":
        di(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:show",
          l
        );
        break;
      case "xlinkTitle":
        di(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:title",
          l
        );
        break;
      case "xlinkType":
        di(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:type",
          l
        );
        break;
      case "xmlBase":
        di(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:base",
          l
        );
        break;
      case "xmlLang":
        di(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:lang",
          l
        );
        break;
      case "xmlSpace":
        di(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:space",
          l
        );
        break;
      case "is":
        Go(e, "is", l);
        break;
      case "innerText":
      case "textContent":
        return;
      default:
        if (!(2 < i.length) || i[0] !== "o" && i[0] !== "O" || i[1] !== "n" && i[1] !== "N")
          i = G0.get(i) || i, Go(e, i, l);
        else return;
    }
    qe = !0;
  }
  function rf(e, t, i, l, c, u) {
    switch (i) {
      case "style":
        Og(e, l, u);
        return;
      case "dangerouslySetInnerHTML":
        if (l != null) {
          if (typeof l != "object" || !("__html" in l))
            throw Error(o(61));
          if (i = l.__html, i != null) {
            if (c.children != null) throw Error(o(60));
            (u != null ? u.__html : void 0) !== i && (e.innerHTML = i);
          }
        }
        break;
      case "children":
        if (typeof l == "string") pl(e, l);
        else if (typeof l == "number" || typeof l == "bigint")
          pl(e, "" + l);
        else return;
        break;
      case "onScroll":
        l != null && Le("scroll", e);
        return;
      case "onScrollEnd":
        l != null && Le("scrollend", e);
        return;
      case "onClick":
        l != null && (e.onclick = Gn);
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
        if (!Cg.hasOwnProperty(i))
          e: {
            if (i[0] === "o" && i[1] === "n" && (c = i.endsWith("Capture"), u = i.slice(2, c ? i.length - 7 : void 0), t = e[Kt] || null, t = t != null ? t[i] : null, typeof t == "function" && e.removeEventListener(u, t, c), typeof l == "function")) {
              typeof t != "function" && t !== null && (i in e ? e[i] = null : e.hasAttribute(i) && e.removeAttribute(i)), e.addEventListener(u, l, c);
              break e;
            }
            qe = !0, i in e ? e[i] = l : l === !0 ? e.setAttribute(i, "") : Go(e, i, l);
          }
        return;
    }
    qe = !0;
  }
  function kt(e, t, i) {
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
        Le("error", e), Le("load", e);
        var l = !1, c = !1, u;
        for (u in i)
          if (i.hasOwnProperty(u)) {
            var p = i[u];
            if (p != null)
              switch (u) {
                case "src":
                  l = !0;
                  break;
                case "srcSet":
                  c = !0;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  throw Error(o(137, t));
                default:
                  Xe(e, t, u, p, i, null);
              }
          }
        c && Xe(e, t, "srcSet", i.srcSet, i, null), l && Xe(e, t, "src", i.src, i, null);
        return;
      case "input":
        Le("invalid", e);
        var v = u = p = c = null, C = null, O = null;
        for (l in i)
          if (i.hasOwnProperty(l)) {
            var L = i[l];
            if (L != null)
              switch (l) {
                case "name":
                  c = L;
                  break;
                case "type":
                  p = L;
                  break;
                case "checked":
                  C = L;
                  break;
                case "defaultChecked":
                  O = L;
                  break;
                case "value":
                  u = L;
                  break;
                case "defaultValue":
                  v = L;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  if (L != null)
                    throw Error(o(137, t));
                  break;
                default:
                  Xe(e, t, l, L, i, null);
              }
          }
        Tg(
          e,
          u,
          v,
          C,
          O,
          p,
          c,
          !1
        );
        return;
      case "select":
        Le("invalid", e), l = p = u = null;
        for (c in i)
          if (i.hasOwnProperty(c) && (v = i[c], v != null))
            switch (c) {
              case "value":
                u = v;
                break;
              case "defaultValue":
                p = v;
                break;
              case "multiple":
                l = v;
              default:
                Xe(e, t, c, v, i, null);
            }
        t = u, i = p, e.multiple = !!l, t != null ? fl(e, !!l, t, !1) : i != null && fl(e, !!l, i, !0);
        return;
      case "textarea":
        Le("invalid", e), u = c = l = null;
        for (p in i)
          if (i.hasOwnProperty(p) && (v = i[p], v != null))
            switch (p) {
              case "value":
                l = v;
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
                Xe(e, t, p, v, i, null);
            }
        Dg(e, l, c, u);
        return;
      case "option":
        for (C in i)
          if (i.hasOwnProperty(C) && (l = i[C], l != null))
            switch (C) {
              case "selected":
                e.selected = l && typeof l != "function" && typeof l != "symbol";
                break;
              default:
                Xe(e, t, C, l, i, null);
            }
        return;
      case "dialog":
        Le("beforetoggle", e), Le("toggle", e), Le("cancel", e), Le("close", e);
        break;
      case "iframe":
      case "object":
        Le("load", e);
        break;
      case "video":
      case "audio":
        for (l = 0; l < so.length; l++)
          Le(so[l], e);
        break;
      case "image":
        Le("error", e), Le("load", e);
        break;
      case "details":
        Le("toggle", e);
        break;
      case "embed":
      case "source":
      case "link":
        Le("error", e), Le("load", e);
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
        for (O in i)
          if (i.hasOwnProperty(O) && (l = i[O], l != null))
            switch (O) {
              case "children":
              case "dangerouslySetInnerHTML":
                throw Error(o(137, t));
              default:
                Xe(e, t, O, l, i, null);
            }
        return;
      default:
        if (ou(t)) {
          for (L in i)
            i.hasOwnProperty(L) && (l = i[L], l !== void 0 && rf(
              e,
              t,
              L,
              l,
              i,
              void 0
            ));
          return;
        }
    }
    for (v in i)
      i.hasOwnProperty(v) && (l = i[v], l != null && Xe(e, t, v, l, i, null));
  }
  var E_ = {};
  function A_(e, t, i, l) {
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
        var c = null, u = null, p = null, v = null, C = null, O = null, L = null;
        for (U in i) {
          var G = i[U];
          if (i.hasOwnProperty(U) && G != null)
            switch (U) {
              case "checked":
                break;
              case "value":
                break;
              case "defaultValue":
                C = G;
              default:
                l.hasOwnProperty(U) || Xe(e, t, U, null, l, G);
            }
        }
        for (var z in l) {
          var U = l[z];
          if (G = i[z], l.hasOwnProperty(z) && (U != null || G != null))
            switch (z) {
              case "type":
                U !== G && (qe = !0), u = U;
                break;
              case "name":
                U !== G && (qe = !0), c = U;
                break;
              case "checked":
                U !== G && (qe = !0), O = U;
                break;
              case "defaultChecked":
                U !== G && (qe = !0), L = U;
                break;
              case "value":
                U !== G && (qe = !0), p = U;
                break;
              case "defaultValue":
                U !== G && (qe = !0), v = U;
                break;
              case "children":
              case "dangerouslySetInnerHTML":
                if (U != null)
                  throw Error(o(137, t));
                break;
              default:
                U !== G && Xe(
                  e,
                  t,
                  z,
                  U,
                  l,
                  G
                );
            }
        }
        lu(
          e,
          p,
          v,
          C,
          O,
          L,
          u,
          c
        );
        return;
      case "select":
        U = p = v = z = null;
        for (u in i)
          if (C = i[u], i.hasOwnProperty(u) && C != null)
            switch (u) {
              case "value":
                break;
              case "multiple":
                U = C;
              default:
                l.hasOwnProperty(u) || Xe(
                  e,
                  t,
                  u,
                  null,
                  l,
                  C
                );
            }
        for (c in l)
          if (u = l[c], C = i[c], l.hasOwnProperty(c) && (u != null || C != null))
            switch (c) {
              case "value":
                u !== C && (qe = !0), z = u;
                break;
              case "defaultValue":
                u !== C && (qe = !0), v = u;
                break;
              case "multiple":
                u !== C && (qe = !0), p = u;
              default:
                u !== C && Xe(
                  e,
                  t,
                  c,
                  u,
                  l,
                  C
                );
            }
        t = v, i = p, l = U, z != null ? fl(e, !!i, z, !1) : !!l != !!i && (t != null ? fl(e, !!i, t, !0) : fl(e, !!i, i ? [] : "", !1));
        return;
      case "textarea":
        U = z = null;
        for (v in i)
          if (c = i[v], i.hasOwnProperty(v) && c != null && !l.hasOwnProperty(v))
            switch (v) {
              case "value":
                break;
              case "children":
                break;
              default:
                Xe(e, t, v, null, l, c);
            }
        for (p in l)
          if (c = l[p], u = i[p], l.hasOwnProperty(p) && (c != null || u != null))
            switch (p) {
              case "value":
                c !== u && (qe = !0), z = c;
                break;
              case "defaultValue":
                c !== u && (qe = !0), U = c;
                break;
              case "children":
                break;
              case "dangerouslySetInnerHTML":
                if (c != null) throw Error(o(91));
                break;
              default:
                c !== u && Xe(e, t, p, c, l, u);
            }
        zg(e, z, U);
        return;
      case "option":
        for (var re in i)
          if (z = i[re], i.hasOwnProperty(re) && z != null && !l.hasOwnProperty(re))
            switch (re) {
              case "selected":
                e.selected = !1;
                break;
              default:
                Xe(
                  e,
                  t,
                  re,
                  null,
                  l,
                  z
                );
            }
        for (C in l)
          if (z = l[C], U = i[C], l.hasOwnProperty(C) && z !== U && (z != null || U != null))
            switch (C) {
              case "selected":
                z !== U && (qe = !0), e.selected = z && typeof z != "function" && typeof z != "symbol";
                break;
              default:
                Xe(
                  e,
                  t,
                  C,
                  z,
                  l,
                  U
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
        for (var de in i)
          z = i[de], i.hasOwnProperty(de) && z != null && !l.hasOwnProperty(de) && Xe(e, t, de, null, l, z);
        for (O in l)
          if (z = l[O], U = i[O], l.hasOwnProperty(O) && z !== U && (z != null || U != null))
            switch (O) {
              case "children":
              case "dangerouslySetInnerHTML":
                if (z != null)
                  throw Error(o(137, t));
                break;
              default:
                Xe(
                  e,
                  t,
                  O,
                  z,
                  l,
                  U
                );
            }
        return;
      default:
        if (ou(t)) {
          for (var Te in i)
            z = i[Te], i.hasOwnProperty(Te) && z !== void 0 && !l.hasOwnProperty(Te) && rf(
              e,
              t,
              Te,
              void 0,
              l,
              z
            );
          for (L in l)
            z = l[L], U = i[L], !l.hasOwnProperty(L) || z === U || z === void 0 && U === void 0 || rf(
              e,
              t,
              L,
              z,
              l,
              U
            );
          return;
        }
    }
    for (var D in i)
      z = i[D], i.hasOwnProperty(D) && z != null && !l.hasOwnProperty(D) && Xe(e, t, D, null, l, z);
    for (G in l)
      z = l[G], U = i[G], !l.hasOwnProperty(G) || z === U || z == null && U == null || Xe(e, t, G, z, l, U);
  }
  function Iy(e) {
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
  function T_() {
    if (typeof performance.getEntriesByType == "function") {
      for (var e = 0, t = 0, i = performance.getEntriesByType("resource"), l = 0; l < i.length; l++) {
        var c = i[l], u = c.transferSize, p = c.initiatorType, v = c.duration;
        if (u && v && Iy(p)) {
          for (p = 0, v = c.responseEnd, l += 1; l < i.length; l++) {
            var C = i[l], O = C.startTime;
            if (O > v) break;
            var L = C.transferSize, G = C.initiatorType;
            L && Iy(G) && (C = C.responseEnd, p += L * (C < v ? 1 : (v - O) / (C - O)));
          }
          if (--l, t += 8 * (u + p) / (c.duration / 1e3), e++, 10 < e) break;
        }
      }
      if (0 < e) return t / e / 1e6;
    }
    return navigator.connection && (e = navigator.connection.downlink, typeof e == "number") ? e : 5;
  }
  var of = null, sf = null;
  function uo(e) {
    return e.nodeType === 9 ? e : e.ownerDocument;
  }
  function By(e) {
    switch (e) {
      case "http://www.w3.org/2000/svg":
        return 1;
      case "http://www.w3.org/1998/Math/MathML":
        return 2;
      default:
        return 0;
    }
  }
  function Py(e, t) {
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
  function Vy(e, t, i, l) {
    return i = uo(
      i
    ).createElement(e), i[zt] = l, i[Kt] = t, kt(i, e, t), jt(i), i;
  }
  function cf(e, t) {
    return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.children == "bigint" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
  }
  var uf = null;
  function z_() {
    var e = window.event;
    return e && e.type === "popstate" ? e === uf ? !1 : (uf = e, !0) : (uf = null, !1);
  }
  var df = typeof setTimeout == "function" ? setTimeout : void 0, D_ = typeof clearTimeout == "function" ? clearTimeout : void 0, qy = typeof Promise == "function" ? Promise : void 0, Fy = typeof requestAnimationFrame == "function" ? requestAnimationFrame : df, N_ = typeof queueMicrotask == "function" ? queueMicrotask : typeof qy < "u" ? function(e) {
    return qy.resolve(null).then(e).catch(O_);
  } : df;
  function O_(e) {
    setTimeout(function() {
      throw e;
    });
  }
  function ta(e) {
    return e === "head";
  }
  function Gy(e, t) {
    var i = t, l = 0;
    do {
      var c = i.nextSibling;
      if (e.removeChild(i), c && c.nodeType === 8)
        if (i = c.data, i === "/$" || i === "/&") {
          if (l === 0) {
            e.removeChild(c), Zl(t);
            return;
          }
          l--;
        } else if (i === "$" || i === "$?" || i === "$~" || i === "$!" || i === "&")
          l++;
        else if (i === "html")
          xf(
            e.ownerDocument.documentElement
          );
        else if (i === "head") {
          i = e.ownerDocument.head, xf(i);
          for (var u = i.firstChild; u; ) {
            var p = u.nextSibling, v = u.nodeName;
            u[Ar] || v === "SCRIPT" || v === "STYLE" || v === "LINK" && u.rel.toLowerCase() === "stylesheet" || i.removeChild(u), u = p;
          }
        } else
          i === "body" && xf(e.ownerDocument.body);
      i = c;
    } while (i);
    Zl(t);
  }
  function Ky(e, t) {
    var i = e;
    e = 0;
    do {
      var l = i.nextSibling;
      if (i.nodeType === 1 ? t ? (i._stashedDisplay = i.style.display, i.style.display = "none") : (i.style.display = i._stashedDisplay || "", i.getAttribute("style") === "" && i.removeAttribute("style")) : i.nodeType === 3 && (t ? (i._stashedText = i.nodeValue, i.nodeValue = "") : i.nodeValue = i._stashedText || ""), l && l.nodeType === 8)
        if (i = l.data, i === "/$") {
          if (e === 0) break;
          e--;
        } else
          i !== "$" && i !== "$?" && i !== "$~" && i !== "$!" || e++;
      i = l;
    } while (i);
  }
  function $y(e, t, i) {
    if (t = CSS.escape(t) !== t ? "r-" + btoa(t).replace(/=/g, "") : t, e.style.viewTransitionName = t, i != null && (e.style.viewTransitionClass = i), i = getComputedStyle(e), i.display === "inline") {
      if (t = e.getClientRects(), t.length === 1) var l = 1;
      else
        for (var c = l = 0; c < t.length; c++) {
          var u = t[c];
          0 < u.width && 0 < u.height && l++;
        }
      l === 1 && (e = e.style, e.display = t.length === 1 ? "inline-block" : "block", e.marginTop = "-" + i.paddingTop, e.marginBottom = "-" + i.paddingBottom);
    }
  }
  function Yy(e, t) {
    e = e.style, t = t.style;
    var i = t != null ? t.hasOwnProperty("viewTransitionName") ? t.viewTransitionName : t.hasOwnProperty("view-transition-name") ? t["view-transition-name"] : null : null;
    e.viewTransitionName = i == null || typeof i == "boolean" ? "" : ("" + i).trim(), i = t != null ? t.hasOwnProperty("viewTransitionClass") ? t.viewTransitionClass : t.hasOwnProperty("view-transition-class") ? t["view-transition-class"] : null : null, e.viewTransitionClass = i == null || typeof i == "boolean" ? "" : ("" + i).trim(), e.display === "inline-block" && (t == null ? e.display = e.margin = "" : (i = t.display, e.display = i == null || typeof i == "boolean" ? "" : i, i = t.margin, i != null ? e.margin = i : (i = t.hasOwnProperty("marginTop") ? t.marginTop : t["margin-top"], e.marginTop = i == null || typeof i == "boolean" ? "" : i, t = t.hasOwnProperty("marginBottom") ? t.marginBottom : t["margin-bottom"], e.marginBottom = t == null || typeof t == "boolean" ? "" : t)));
  }
  function M_(e, t, i) {
    return i = i.ownerDocument.defaultView, {
      rect: e,
      abs: t.position === "absolute" || t.position === "fixed",
      clip: t.clipPath !== "none" || t.overflow !== "visible" || t.filter !== "none" || t.mask !== "none" || t.mask !== "none" || t.borderRadius !== "0px",
      view: 0 <= e.bottom && 0 <= e.right && e.top <= i.innerHeight && e.left <= i.innerWidth
    };
  }
  function ff(e) {
    var t = e.getBoundingClientRect(), i = getComputedStyle(e);
    return M_(t, i, e);
  }
  function k_(e) {
    return e.documentElement.clientHeight;
  }
  function H_(e) {
    this.addEventListener("load", e), this.addEventListener("error", e);
  }
  function U_(e, t, i, l, c, u, p, v, C) {
    var O = t.nodeType === 9 ? t : t.ownerDocument;
    try {
      var L = O.startViewTransition({
        update: function() {
          var z = O.defaultView, U = z.navigation && z.navigation.transition, re = O.fonts.status;
          l();
          var de = [];
          if (re === "loaded" && (k_(O), O.fonts.status === "loading" && de.push(O.fonts.ready)), re = de.length, e !== null)
            for (var Te = e.suspenseyImages, D = 0, R = 0; R < Te.length; R++) {
              var H = Te[R];
              if (!H.complete) {
                var F = H.getBoundingClientRect();
                if (0 < F.bottom && 0 < F.right && F.top < z.innerHeight && F.left < z.innerWidth) {
                  if (D += mv(H), D > nc) {
                    de.length = re;
                    break;
                  }
                  H = new Promise(
                    H_.bind(H)
                  ), de.push(H);
                }
              }
            }
          if (0 < de.length)
            return z = Promise.race([
              Promise.all(de),
              new Promise(function(ue) {
                return setTimeout(ue, 500);
              })
            ]).then(c, c), (U ? Promise.allSettled([U.finished, z]) : z).then(u, u);
          if (c(), U)
            return U.finished.then(
              u,
              u
            );
          u();
        },
        types: i
      });
      O.__reactViewTransition = L;
      var G = [];
      return L.ready.then(
        function() {
          for (var z = O.documentElement.getAnimations({
            subtree: !0
          }), U = 0; U < z.length; U++) {
            var re = z[U], de = re.effect, Te = de.pseudoElement;
            if (Te != null && Te.startsWith("::view-transition")) {
              G.push(re), re = de.getKeyframes();
              for (var D = Te = void 0, R = !0, H = 0; H < re.length; H++) {
                var F = re[H], ue = F.width;
                if (Te === void 0) Te = ue;
                else if (Te !== ue) {
                  R = !1;
                  break;
                }
                if (ue = F.height, D === void 0) D = ue;
                else if (D !== ue) {
                  R = !1;
                  break;
                }
                delete F.width, delete F.height, F.transform === "none" && delete F.transform;
              }
              R && Te !== void 0 && D !== void 0 && (de.setKeyframes(re), R = getComputedStyle(
                de.target,
                de.pseudoElement
              ), R.width !== Te || R.height !== D) && (R = re[0], R.width = Te, R.height = D, R = re[re.length - 1], R.width = Te, R.height = D, de.setKeyframes(re));
            }
          }
          p();
        },
        function(z) {
          O.__reactViewTransition === L && (O.__reactViewTransition = null);
          try {
            if (typeof z == "object" && z !== null)
              switch (z.name) {
                case "InvalidStateError":
                  (z.message === "View transition was skipped because document visibility state is hidden." || z.message === "Skipping view transition because document visibility state has become hidden." || z.message === "Skipping view transition because viewport size changed." || z.message === "Transition was aborted because of invalid state") && (z = null);
              }
            z !== null && C(z);
          } finally {
            l(), c(), p();
          }
        }
      ), L.finished.finally(function() {
        for (var z = 0; z < G.length; z++)
          G[z].cancel();
        O.__reactViewTransition === L && (O.__reactViewTransition = null), v();
      }), L;
    } catch {
      return l(), c(), p(), null;
    }
  }
  function Ya(e, t) {
    this._scope = document.documentElement, this._selector = "::view-transition-" + e + "(" + t + ")";
  }
  Ya.prototype.animate = function(e, t) {
    return t = typeof t == "number" ? { duration: t } : P({}, t), t.pseudoElement = this._selector, this._scope.animate(e, t);
  }, Ya.prototype.getAnimations = function() {
    for (var e = this._scope, t = this._selector, i = e.getAnimations({ subtree: !0 }), l = [], c = 0; c < i.length; c++) {
      var u = i[c].effect;
      u !== null && u.target === e && u.pseudoElement === t && l.push(i[c]);
    }
    return l;
  }, Ya.prototype.getComputedStyle = function() {
    return getComputedStyle(this._scope, this._selector);
  };
  function Xy(e) {
    return {
      name: e,
      group: new Ya("group", e),
      imagePair: new Ya("image-pair", e),
      old: new Ya("old", e),
      new: new Ya("new", e)
    };
  }
  function dn(e) {
    this._fragmentFiber = e, this._observers = this._eventListeners = null;
  }
  dn.prototype.addEventListener = function(e, t, i) {
    var l = null, c = null;
    if (!(i != null && typeof i != "boolean" && (l = i.signal || null, l !== null && l.aborted))) {
      this._eventListeners === null && (this._eventListeners = []);
      var u = this._eventListeners;
      if (Qy(u, e, t, i) === -1) {
        var p = this, v = t;
        i != null && typeof i != "boolean" && i.once === !0 && (v = function(C) {
          p.removeEventListener(
            e,
            t,
            i
          ), typeof t == "function" ? t.call(this, C) : t.handleEvent(C);
        }), l !== null && (c = p.removeEventListener.bind(
          p,
          e,
          t,
          i
        ), l.addEventListener("abort", c, { once: !0 }), c = l.removeEventListener.bind(l, "abort", c)), l = Fl(i), u.push({
          type: e,
          listener: t,
          optionsOrUseCapture: i,
          attachedListener: v,
          cleanup: c
        }), x(
          this._fragmentFiber.child,
          !1,
          L_,
          e,
          v,
          l
        );
      }
      this._eventListeners = u;
    }
  };
  function L_(e, t, i, l) {
    return k(e).addEventListener(
      t,
      i,
      l
    ), !1;
  }
  dn.prototype.removeEventListener = function(e, t, i) {
    var l = this._eventListeners;
    if (l !== null && (t = Qy(
      l,
      e,
      t,
      i
    ), t !== -1)) {
      var c = l[t];
      i = c.attachedListener;
      var u = c.cleanup;
      c = Fl(c.optionsOrUseCapture), x(
        this._fragmentFiber.child,
        !1,
        I_,
        e,
        i,
        c
      ), l.splice(t, 1), u !== null && u();
    }
  };
  function I_(e, t, i, l) {
    return k(e).removeEventListener(
      t,
      i,
      l
    ), !1;
  }
  function Fl(e) {
    return e != null && typeof e != "boolean" && (e.once === !0 || e.signal instanceof AbortSignal) ? { capture: e.capture, passive: e.passive } : e;
  }
  function Zy(e) {
    return e == null ? "c=0" : typeof e == "boolean" ? "c=" + (e ? "1" : "0") : "c=" + (e.capture ? "1" : "0");
  }
  function Qy(e, t, i, l) {
    if (e.length === 0) return -1;
    l = Zy(l);
    for (var c = 0; c < e.length; c++) {
      var u = e[c];
      if (u.type === t && u.listener === i && Zy(u.optionsOrUseCapture) === l)
        return c;
    }
    return -1;
  }
  dn.prototype.dispatchEvent = function(e) {
    var t = j(
      this._fragmentFiber
    );
    if (t === null) return !0;
    t = k(t);
    var i = this._eventListeners;
    if (i !== null && 0 < i.length || !e.bubbles) {
      var l = t.nodeType === 9 ? t.createComment("") : document.createTextNode("");
      if (i)
        for (var c = 0; c < i.length; c++) {
          var u = i[c];
          l.addEventListener(
            u.type,
            u.attachedListener,
            Fl(u.optionsOrUseCapture)
          );
        }
      if (t.appendChild(l), e = l.dispatchEvent(e), i)
        for (c = 0; c < i.length; c++)
          u = i[c], l.removeEventListener(
            u.type,
            u.attachedListener,
            Fl(u.optionsOrUseCapture)
          );
      return t.removeChild(l), e;
    }
    return t.dispatchEvent(e);
  }, dn.prototype.focus = function(e) {
    x(
      this._fragmentFiber.child,
      !0,
      Jy,
      e,
      void 0,
      void 0
    );
  };
  function Jy(e, t) {
    return e.tag === 6 ? !1 : (e = k(e), Q_(e, t));
  }
  dn.prototype.focusLast = function(e) {
    var t = [];
    x(
      this._fragmentFiber.child,
      !0,
      pf,
      t,
      void 0,
      void 0
    );
    for (var i = t.length - 1; 0 <= i && !Jy(t[i], e); i--) ;
  };
  function pf(e, t) {
    return t.push(e), !1;
  }
  dn.prototype.blur = function() {
    var e = j(
      this._fragmentFiber
    );
    e !== null && (e = k(e), e = uo(e).activeElement, e !== null && x(
      this._fragmentFiber.child,
      !1,
      B_,
      e,
      void 0,
      void 0
    ));
  };
  function B_(e, t) {
    return e.tag === 6 ? !1 : (e = k(e), e === t || e.contains(t) ? (t.blur(), !0) : !1);
  }
  dn.prototype.observeUsing = function(e) {
    this._observers === null && (this._observers = /* @__PURE__ */ new Set()), this._observers.add(e), x(
      this._fragmentFiber.child,
      !1,
      P_,
      e,
      void 0,
      void 0
    );
  };
  function P_(e, t) {
    return e.tag === 6 || (e = k(e), t.observe(e)), !1;
  }
  dn.prototype.unobserveUsing = function(e) {
    var t = this._observers;
    if (t !== null && t.has(e)) {
      t.delete(e), x(
        this._fragmentFiber.child,
        !1,
        V_,
        e,
        void 0,
        void 0
      );
      for (var i = t = 0; i < In.length; i++) {
        var l = In[i];
        l.fragmentInstance === this && l.observer === e ? e.unobserve(l.instance) : In[t++] = l;
      }
      In.length = t;
    }
  };
  function V_(e, t) {
    return e.tag === 6 || (e = k(e), t.unobserve(e)), !1;
  }
  var In = [], gf = !1;
  function q_(e, t, i) {
    In.push({
      fragmentInstance: e,
      observer: t,
      instance: i
    }), gf || (gf = !0, J_(function() {
      gf = !1;
      var l = In;
      In = [];
      for (var c = 0; c < l.length; c++) {
        var u = l[c];
        u.observer.unobserve(u.instance);
      }
    }));
  }
  dn.prototype.getClientRects = function() {
    var e = [];
    return x(
      this._fragmentFiber.child,
      !1,
      F_,
      e,
      void 0,
      void 0
    ), e;
  };
  function F_(e, t) {
    if (e.tag === 6) {
      e = e.stateNode;
      var i = e.ownerDocument.createRange();
      i.selectNodeContents(e), t.push.apply(t, i.getClientRects());
    } else
      e = k(e), t.push.apply(t, e.getClientRects());
    return !1;
  }
  dn.prototype.getRootNode = function(e) {
    var t = j(
      this._fragmentFiber
    );
    return t === null ? this : k(t).getRootNode(e);
  }, dn.prototype.compareDocumentPosition = function(e) {
    var t = j(
      this._fragmentFiber
    );
    if (t === null) return Node.DOCUMENT_POSITION_DISCONNECTED;
    var i = [];
    x(
      this._fragmentFiber.child,
      !1,
      pf,
      i,
      void 0,
      void 0
    );
    var l = k(t);
    if (i.length === 0) {
      if (i = l, E(this._fragmentFiber)) {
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
        t != null && (i = t);
      }
      t = this._fragmentFiber;
      var c = l = i.compareDocumentPosition(e);
      return i === e ? c = Node.DOCUMENT_POSITION_CONTAINS : l & Node.DOCUMENT_POSITION_CONTAINED_BY && (i = N(t)[1], i === null ? c = Node.DOCUMENT_POSITION_PRECEDING : (e = k(i).compareDocumentPosition(
        e
      ), c = e === 0 || e & Node.DOCUMENT_POSITION_FOLLOWING ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING)), c |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
    }
    t = k(i[0]), c = k(i[i.length - 1]);
    var u = E(this._fragmentFiber) ? t.parentElement : l;
    if (u == null)
      return Node.DOCUMENT_POSITION_DISCONNECTED;
    l = u.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_CONTAINED_BY, u = u.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_CONTAINED_BY;
    var p = t.compareDocumentPosition(e), v = c.compareDocumentPosition(e), C = p & Node.DOCUMENT_POSITION_CONTAINED_BY || v & Node.DOCUMENT_POSITION_CONTAINED_BY;
    return v = l && u && p & Node.DOCUMENT_POSITION_FOLLOWING && v & Node.DOCUMENT_POSITION_PRECEDING, t = l && t === e || u && c === e || C || v ? Node.DOCUMENT_POSITION_CONTAINED_BY : !l && t === e || !u && c === e ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : p, t & Node.DOCUMENT_POSITION_DISCONNECTED || t & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || G_(
      t,
      this._fragmentFiber,
      i[0],
      i[i.length - 1],
      e
    ) ? t : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
  };
  function G_(e, t, i, l, c) {
    var u = Ea(c);
    if (e & Node.DOCUMENT_POSITION_CONTAINED_BY) {
      if (i = !!u)
        e: {
          for (; u !== null; ) {
            if (u.tag === 7 && (u === t || u.alternate === t)) {
              i = !0;
              break e;
            }
            u = u.return;
          }
          i = !1;
        }
      return i;
    }
    if (e & Node.DOCUMENT_POSITION_CONTAINS) {
      if (u === null)
        return u = c.ownerDocument, c === u || c === u.documentElement || c === u.body;
      e: {
        for (u = t, t = j(t); u !== null; ) {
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
    return e & Node.DOCUMENT_POSITION_PRECEDING ? ((t = !!u) && !(t = u === i) && (t = V(
      i,
      u,
      A
    ), t === null ? t = !1 : (x(
      t,
      !0,
      M,
      u,
      i
    ), u = T, T = null, t = u !== null)), t) : e & Node.DOCUMENT_POSITION_FOLLOWING ? ((t = !!u) && !(t = u === l) && (t = V(
      l,
      u,
      A
    ), t === null ? t = !1 : (x(
      t,
      !0,
      W,
      u,
      l
    ), u = T, I = T = null, t = u !== null)), t) : !1;
  }
  function Wy(e, t) {
    var i = e.ownerDocument.createRange();
    i.selectNodeContents(e), e = i.getBoundingClientRect(), window.scrollTo(
      window.scrollX + e.left,
      t ? window.scrollY + e.top : window.scrollY + e.bottom - window.innerHeight
    );
  }
  dn.prototype.scrollIntoView = function(e) {
    if (typeof e == "object") throw Error(o(566));
    var t = [];
    x(
      this._fragmentFiber.child,
      !1,
      pf,
      t,
      void 0,
      void 0
    );
    var i = e !== !1;
    if (t.length === 0) {
      var l = N(
        this._fragmentFiber
      );
      if (l = i ? l[1] || l[0] || j(this._fragmentFiber) : l[0] || l[1], l === null) return;
      if (l.tag === 6) {
        e = k(l), Wy(e, i);
        return;
      }
      if (l = k(l), l.nodeType !== 9) {
        if (l.nodeType === 11) {
          i = "host" in l ? l.host : null, i !== null && i.scrollIntoView(e);
          return;
        }
        l.scrollIntoView(e);
      }
    }
    for (l = i ? t.length - 1 : 0; l !== (i ? -1 : t.length); ) {
      var c = t[l];
      c.tag === 6 ? (c = k(c), Wy(c, i)) : k(c).scrollIntoView(e), l += i ? -1 : 1;
    }
  };
  function K_(e, t) {
    return e = k(e), ev(e, t), !1;
  }
  function ev(e, t) {
    e.reactFragments == null && (e.reactFragments = /* @__PURE__ */ new Set()), e.reactFragments.add(t);
  }
  function tv(e, t) {
    var i = t._eventListeners;
    if (i !== null)
      for (var l = 0; l < i.length; l++) {
        var c = i[l];
        e.addEventListener(
          c.type,
          c.attachedListener,
          Fl(c.optionsOrUseCapture)
        );
      }
    e.nodeType !== 3 && (i = t._observers, i !== null && i.forEach(function(u) {
      for (var p = 0, v = 0; v < In.length; v++) {
        var C = In[v];
        (C.fragmentInstance !== t || C.observer !== u || C.instance !== e) && (In[p++] = C);
      }
      In.length = p, u.observe(e);
    }), ev(e, t));
  }
  function $_(e, t) {
    var i = t._eventListeners;
    if (i !== null)
      for (var l = 0; l < i.length; l++) {
        var c = i[l];
        e.removeEventListener(
          c.type,
          c.attachedListener,
          Fl(c.optionsOrUseCapture)
        );
      }
    e.nodeType !== 3 && (i = t._observers, i !== null && i.forEach(function(u) {
      typeof u.rootMargin == "string" ? q_(
        t,
        u,
        e
      ) : u.unobserve(e);
    }), e.reactFragments != null && e.reactFragments.delete(t));
  }
  function mf(e) {
    var t = e.firstChild;
    for (t && t.nodeType === 10 && (t = t.nextSibling); t; ) {
      var i = t;
      switch (t = t.nextSibling, i.nodeName) {
        case "HTML":
        case "HEAD":
        case "BODY":
          mf(i), Fo(i);
          continue;
        case "SCRIPT":
        case "STYLE":
          continue;
        case "LINK":
          if (i.rel.toLowerCase() === "stylesheet") continue;
      }
      e.removeChild(i);
    }
  }
  function Y_(e, t, i, l) {
    for (; e.nodeType === 1; ) {
      var c = i;
      if (e.nodeName.toLowerCase() !== t.toLowerCase()) {
        if (!l && (e.nodeName !== "INPUT" || e.type !== "hidden"))
          break;
      } else if (l) {
        if (!e[Ar])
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
      if (e = Cn(e.nextSibling), e === null) break;
    }
    return null;
  }
  function X_(e, t, i) {
    if (t === "") return null;
    for (; e.nodeType !== 3; )
      if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !i || (e = Cn(e.nextSibling), e === null)) return null;
    return e;
  }
  function nv(e, t) {
    for (; e.nodeType !== 8; )
      if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !t || (e = Cn(e.nextSibling), e === null)) return null;
    return e;
  }
  function hf(e) {
    return e.data === "$?" || e.data === "$~";
  }
  function yf(e) {
    return e.data === "$!" || e.data === "$?" && e.ownerDocument.readyState !== "loading";
  }
  function Z_(e, t) {
    var i = e.ownerDocument;
    if (e.data === "$~") e._reactRetry = t;
    else if (e.data !== "$?" || i.readyState !== "loading")
      t();
    else {
      var l = function() {
        t(), i.removeEventListener("DOMContentLoaded", l);
      };
      i.addEventListener("DOMContentLoaded", l), e._reactRetry = l;
    }
  }
  function Cn(e) {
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
  var vf = null;
  function iv(e) {
    e = e.nextSibling;
    for (var t = 0; e; ) {
      if (e.nodeType === 8) {
        var i = e.data;
        if (i === "/$" || i === "/&") {
          if (t === 0)
            return Cn(e.nextSibling);
          t--;
        } else
          i !== "$" && i !== "$!" && i !== "$?" && i !== "$~" && i !== "&" || t++;
      }
      e = e.nextSibling;
    }
    return null;
  }
  function av(e) {
    e = e.previousSibling;
    for (var t = 0; e; ) {
      if (e.nodeType === 8) {
        var i = e.data;
        if (i === "$" || i === "$!" || i === "$?" || i === "$~" || i === "&") {
          if (t === 0) return e;
          t--;
        } else i !== "/$" && i !== "/&" || t++;
      }
      e = e.previousSibling;
    }
    return null;
  }
  function Q_(e, t) {
    function i() {
      l = !0;
    }
    if (e.ownerDocument.activeElement === e) return !0;
    var l = !1;
    try {
      e.ownerDocument.addEventListener("focus", i, !0), (e.focus || HTMLElement.prototype.focus).call(e, t);
    } finally {
      e.ownerDocument.removeEventListener("focus", i, !0);
    }
    return l;
  }
  function J_(e) {
    Fy(function() {
      Fy(function(t) {
        return e(t);
      });
    });
  }
  function lv(e, t, i) {
    switch (t = uo(i), e) {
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
  function rv(e, t, i) {
    for (var l in i) {
      var c = i[l];
      i.hasOwnProperty(l) && c != null && Xe(e, t, l, null, E_, c);
    }
    i.dangerouslySetInnerHTML != null && (e.textContent = ""), e.onclick === Gn && (e.onclick = null), Fo(e);
  }
  function xf(e) {
    for (var t = e.attributes; t.length; )
      e.removeAttributeNode(t[0]);
    Fo(e);
  }
  var jn = /* @__PURE__ */ new Map(), ov = /* @__PURE__ */ new Set();
  function fo(e) {
    if (typeof e.getRootNode == "function") {
      var t = e.getRootNode();
      if (t.nodeType === 9 || t.nodeType === 11) return t;
    }
    return e.nodeType === 9 ? e : e.ownerDocument;
  }
  var ji = oe.d;
  oe.d = {
    f: W_,
    r: eC,
    D: tC,
    C: nC,
    L: iC,
    m: aC,
    X: rC,
    S: lC,
    M: oC
  };
  function W_() {
    var e = ji.f(), t = $s();
    return e || t;
  }
  function eC(e) {
    var t = cl(e);
    t !== null && t.tag === 5 && t.type === "form" ? ch(t) : ji.r(e);
  }
  var Gl = typeof document > "u" ? null : document;
  function sv(e, t, i) {
    var l = Gl;
    if (l && typeof t == "string" && t) {
      var c = hn(t);
      c = 'link[rel="' + e + '"][href="' + c + '"]', typeof i == "string" && (c += '[crossorigin="' + i + '"]'), ov.has(c) || (ov.add(c), e = { rel: e, crossOrigin: i, href: t }, l.querySelector(c) === null && (t = l.createElement("link"), kt(t, "link", e), jt(t), l.head.appendChild(t)));
    }
  }
  function tC(e) {
    ji.D(e), sv("dns-prefetch", e, null);
  }
  function nC(e, t) {
    ji.C(e, t), sv("preconnect", e, t);
  }
  function iC(e, t, i) {
    ji.L(e, t, i);
    var l = Gl;
    if (l && e && t) {
      var c = 'link[rel="preload"][as="' + hn(t) + '"]';
      t === "image" && i && i.imageSrcSet ? (c += '[imagesrcset="' + hn(
        i.imageSrcSet
      ) + '"]', typeof i.imageSizes == "string" && (c += '[imagesizes="' + hn(
        i.imageSizes
      ) + '"]')) : c += '[href="' + hn(e) + '"]';
      var u = c;
      switch (t) {
        case "style":
          u = Kl(e);
          break;
        case "script":
          u = $l(e);
      }
      if (!(jn.has(u) || (e = P(
        {
          rel: "preload",
          href: t === "image" && i && i.imageSrcSet ? void 0 : e,
          as: t
        },
        i
      ), jn.set(u, e), l.querySelector(c) !== null || t === "style" && l.querySelector(po(u)) || t === "script" && l.querySelector(go(u))))) {
        var p = l.createElement("link");
        kt(p, "link", e), t === "style" && (p[qo] = !0, p.onload = p.onerror = function() {
          Sg(p);
        }), jt(p), l.head.appendChild(p);
      }
    }
  }
  function aC(e, t) {
    ji.m(e, t);
    var i = Gl;
    if (i && e) {
      var l = t && typeof t.as == "string" ? t.as : "script", c = 'link[rel="modulepreload"][as="' + hn(l) + '"][href="' + hn(e) + '"]', u = c;
      switch (l) {
        case "audioworklet":
        case "paintworklet":
        case "serviceworker":
        case "sharedworker":
        case "worker":
        case "script":
          u = $l(e);
      }
      if (!jn.has(u) && (e = P({ rel: "modulepreload", href: e }, t), jn.set(u, e), i.querySelector(c) === null)) {
        switch (l) {
          case "audioworklet":
          case "paintworklet":
          case "serviceworker":
          case "sharedworker":
          case "worker":
          case "script":
            if (i.querySelector(go(u)))
              return;
        }
        l = i.createElement("link"), kt(l, "link", e), jt(l), i.head.appendChild(l);
      }
    }
  }
  function lC(e, t, i) {
    ji.S(e, t, i);
    var l = Gl;
    if (l && e) {
      var c = ul(l).hoistableStyles, u = Kl(e);
      t = t || "default";
      var p = c.get(u);
      if (!p) {
        var v = { loading: 0, preload: null };
        if (p = l.querySelector(
          po(u)
        ))
          v.loading = 5;
        else {
          e = P(
            { rel: "stylesheet", href: e, "data-precedence": t },
            i
          ), (i = jn.get(u)) && bf(e, i);
          var C = p = l.createElement("link");
          jt(C), kt(C, "link", e), C._p = new Promise(function(O, L) {
            C.onload = O, C.onerror = L;
          }), C.addEventListener("load", function() {
            v.loading |= 1;
          }), C.addEventListener("error", function() {
            v.loading |= 2;
          }), v.loading |= 4, ec(p, t, l);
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
  function rC(e, t) {
    ji.X(e, t);
    var i = Gl;
    if (i && e) {
      var l = ul(i).hoistableScripts, c = $l(e), u = l.get(c);
      u || (u = i.querySelector(go(c)), u || (e = P({ src: e, async: !0 }, t), (t = jn.get(c)) && Sf(e, t), u = i.createElement("script"), jt(u), kt(u, "link", e), i.head.appendChild(u)), u = {
        type: "script",
        instance: u,
        count: 1,
        state: null
      }, l.set(c, u));
    }
  }
  function oC(e, t) {
    ji.M(e, t);
    var i = Gl;
    if (i && e) {
      var l = ul(i).hoistableScripts, c = $l(e), u = l.get(c);
      u || (u = i.querySelector(go(c)), u || (e = P({ src: e, async: !0, type: "module" }, t), (t = jn.get(c)) && Sf(e, t), u = i.createElement("script"), jt(u), kt(u, "link", e), i.head.appendChild(u)), u = {
        type: "script",
        instance: u,
        count: 1,
        state: null
      }, l.set(c, u));
    }
  }
  function cv(e, t, i, l) {
    var c = (c = Bt.current) ? fo(c) : null;
    if (!c) throw Error(o(446));
    switch (e) {
      case "meta":
      case "title":
        return null;
      case "style":
        return typeof i.precedence == "string" && typeof i.href == "string" ? (i = Kl(i.href), t = ul(
          c
        ).hoistableStyles, l = t.get(i), l || (l = {
          type: "style",
          instance: null,
          count: 0,
          state: null
        }, t.set(i, l)), l) : { type: "void", instance: null, count: 0, state: null };
      case "link":
        if (i.rel === "stylesheet" && typeof i.href == "string" && typeof i.precedence == "string") {
          e = Kl(i.href);
          var u = ul(
            c
          ).hoistableStyles, p = u.get(e);
          if (p || (c = c.ownerDocument || c, p = {
            type: "stylesheet",
            instance: null,
            count: 0,
            state: { loading: 0, preload: null }
          }, u.set(e, p), (u = c.querySelector(
            po(e)
          )) ? u._p || (p.instance = u, p.state.loading = 5) : (u = jn.get(e), u || (u = {
            rel: "preload",
            as: "style",
            href: i.href,
            crossOrigin: i.crossOrigin,
            integrity: i.integrity,
            media: i.media,
            hrefLang: i.hrefLang,
            referrerPolicy: i.referrerPolicy
          }, jn.set(e, u)), sC(
            c,
            e,
            u,
            p.state
          ))), t && l === null)
            throw Error(o(528, ""));
          return p;
        }
        if (t && l !== null)
          throw Error(o(529, ""));
        return null;
      case "script":
        return t = i.async, i = i.src, typeof i == "string" && t && typeof t != "function" && typeof t != "symbol" ? (i = $l(i), t = ul(
          c
        ).hoistableScripts, l = t.get(i), l || (l = {
          type: "script",
          instance: null,
          count: 0,
          state: null
        }, t.set(i, l)), l) : { type: "void", instance: null, count: 0, state: null };
      default:
        throw Error(o(444, e));
    }
  }
  function Kl(e) {
    return 'href="' + hn(e) + '"';
  }
  function po(e) {
    return 'link[rel="stylesheet"][' + e + "]";
  }
  function uv(e) {
    return P({}, e, {
      "data-precedence": e.precedence,
      precedence: null
    });
  }
  function sC(e, t, i, l) {
    if (t = e.querySelector(
      'link[rel="preload"][as="style"][' + t + "]"
    )) {
      if (t[qo] !== !0) {
        l.loading = 1;
        return;
      }
    } else
      t = e.createElement("link"), t[qo] = !0, t.onload = t.onerror = Sg.bind(null, t), kt(t, "link", i), jt(t), e.head.appendChild(t);
    l.preload = t, t.addEventListener("load", function() {
      return l.loading |= 1;
    }), t.addEventListener("error", function() {
      return l.loading |= 2;
    });
  }
  function $l(e) {
    return '[src="' + hn(e) + '"]';
  }
  function go(e) {
    return "script[async]" + e;
  }
  function dv(e, t, i) {
    if (t.count++, t.instance === null)
      switch (t.type) {
        case "style":
          var l = e.querySelector(
            'style[data-href~="' + hn(i.href) + '"]'
          );
          if (l)
            return t.instance = l, jt(l), l;
          var c = P({}, i, {
            "data-href": i.href,
            "data-precedence": i.precedence,
            href: null,
            precedence: null
          });
          return l = (e.ownerDocument || e).createElement(
            "style"
          ), jt(l), kt(l, "style", c), ec(l, i.precedence, e), t.instance = l;
        case "stylesheet":
          c = Kl(i.href);
          var u = e.querySelector(
            po(c)
          );
          if (u)
            return t.state.loading |= 4, t.instance = u, jt(u), u;
          l = uv(i), (c = jn.get(c)) && bf(l, c), u = (e.ownerDocument || e).createElement("link"), jt(u);
          var p = u;
          return p._p = new Promise(function(v, C) {
            p.onload = v, p.onerror = C;
          }), kt(u, "link", l), t.state.loading |= 4, ec(u, i.precedence, e), t.instance = u;
        case "script":
          return u = $l(i.src), (c = e.querySelector(
            go(u)
          )) ? (t.instance = c, jt(c), c) : (l = i, (c = jn.get(u)) && (l = P({}, i), Sf(l, c)), e = e.ownerDocument || e, c = e.createElement("script"), jt(c), kt(c, "link", l), e.head.appendChild(c), t.instance = c);
        case "void":
          return null;
        default:
          throw Error(o(443, t.type));
      }
    else
      t.type === "stylesheet" && (t.state.loading & 4) === 0 && (l = t.instance, t.state.loading |= 4, ec(l, i.precedence, e));
    return t.instance;
  }
  function ec(e, t, i) {
    for (var l = i.querySelectorAll(
      'link[rel="stylesheet"][data-precedence],style[data-precedence]'
    ), c = l.length ? l[l.length - 1] : null, u = c, p = 0; p < l.length; p++) {
      var v = l[p];
      if (v.dataset.precedence === t) u = v;
      else if (u !== c) break;
    }
    u ? u.parentNode.insertBefore(e, u.nextSibling) : (t = i.nodeType === 9 ? i.head : i, t.insertBefore(e, t.firstChild));
  }
  function bf(e, t) {
    e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.title == null && (e.title = t.title);
  }
  function Sf(e, t) {
    e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.integrity == null && (e.integrity = t.integrity);
  }
  var tc = null;
  function fv(e, t, i) {
    if (tc === null) {
      var l = /* @__PURE__ */ new Map(), c = tc = /* @__PURE__ */ new Map();
      c.set(i, l);
    } else
      c = tc, l = c.get(i), l || (l = /* @__PURE__ */ new Map(), c.set(i, l));
    if (l.has(e)) return l;
    for (l.set(e, null), i = i.getElementsByTagName(e), c = 0; c < i.length; c++) {
      var u = i[c];
      if (!(u[Ar] || u[zt] || e === "link" && u.getAttribute("rel") === "stylesheet") && u.namespaceURI !== "http://www.w3.org/2000/svg") {
        var p = u.getAttribute(t) || "";
        p = e + p;
        var v = l.get(p);
        v ? v.push(u) : l.set(p, [u]);
      }
    }
    return l;
  }
  function _f(e, t, i) {
    e = e.ownerDocument || e, e.head.insertBefore(
      i,
      t === "title" ? e.querySelector("head > title") : null
    );
  }
  function cC(e, t, i) {
    if (i === 1 || t.itemProp != null) return !1;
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
  function pv(e, t) {
    return e === "img" && t.src != null && t.src !== "" && t.onLoad == null && t.loading !== "lazy";
  }
  function gv(e) {
    return !(e.type === "stylesheet" && (e.state.loading & 3) === 0);
  }
  function mv(e) {
    return (e.width || 100) * (e.height || 100) * (typeof devicePixelRatio == "number" ? devicePixelRatio : 1) * 0.25;
  }
  function hv(e, t) {
    typeof t.decode == "function" && (e.imgCount++, t.complete || (e.imgBytes += mv(t), e.suspenseyImages.push(t)), e = fC.bind(e), t.decode().then(e, e));
  }
  function uC(e, t, i, l) {
    if (i.type === "stylesheet" && (typeof l.media != "string" || matchMedia(l.media).matches !== !1) && (i.state.loading & 4) === 0) {
      if (i.instance === null) {
        var c = Kl(l.href), u = t.querySelector(
          po(c)
        );
        if (u) {
          t = u._p, t !== null && typeof t == "object" && typeof t.then == "function" && (e.count++, e = mo.bind(e), t.then(e, e)), i.state.loading |= 4, i.instance = u, jt(u);
          return;
        }
        u = t.ownerDocument || t, l = uv(l), (c = jn.get(c)) && bf(l, c), u = u.createElement("link"), jt(u);
        var p = u;
        p._p = new Promise(function(v, C) {
          p.onload = v, p.onerror = C;
        }), kt(u, "link", l), i.instance = u;
      }
      e.stylesheets === null && (e.stylesheets = /* @__PURE__ */ new Map()), e.stylesheets.set(i, t), (t = i.state.preload) && (i.state.loading & 3) === 0 && (e.count++, i = mo.bind(e), t.addEventListener("load", i), t.addEventListener("error", i));
    }
  }
  var nc = 0;
  function dC(e, t) {
    return e.stylesheets && e.count === 0 && ac(e, e.stylesheets), 0 < e.count || 0 < e.imgCount ? function(i) {
      var l = setTimeout(function() {
        if (e.stylesheets && ac(e, e.stylesheets), e.unsuspend) {
          var u = e.unsuspend;
          e.unsuspend = null, u();
        }
      }, 6e4 + t);
      0 < e.imgBytes && nc === 0 && (nc = 62500 * T_());
      var c = setTimeout(
        function() {
          if (e.waitingForImages = !1, e.count === 0 && (e.stylesheets && ac(e, e.stylesheets), e.unsuspend)) {
            var u = e.unsuspend;
            e.unsuspend = null, u();
          }
        },
        (e.imgBytes > nc ? 50 : 800) + t
      );
      return e.unsuspend = i, function() {
        e.unsuspend = null, clearTimeout(l), clearTimeout(c);
      };
    } : null;
  }
  function yv(e) {
    if (e.count === 0 && (e.imgCount === 0 || !e.waitingForImages)) {
      if (e.stylesheets) ac(e, e.stylesheets);
      else if (e.unsuspend) {
        var t = e.unsuspend;
        e.unsuspend = null, t();
      }
    }
  }
  function mo() {
    this.count--, yv(this);
  }
  function fC() {
    this.imgCount--, yv(this);
  }
  var ic = null;
  function ac(e, t) {
    e.stylesheets = null, e.unsuspend !== null && (e.count++, ic = /* @__PURE__ */ new Map(), t.forEach(pC, e), ic = null, mo.call(e));
  }
  function pC(e, t) {
    if (!(t.state.loading & 4)) {
      var i = ic.get(e);
      if (i) var l = i.get(null);
      else {
        i = /* @__PURE__ */ new Map(), ic.set(e, i);
        for (var c = e.querySelectorAll(
          "link[data-precedence],style[data-precedence]"
        ), u = 0; u < c.length; u++) {
          var p = c[u];
          (p.nodeName === "LINK" || p.getAttribute("media") !== "not all") && (i.set(p.dataset.precedence, p), l = p);
        }
        l && i.set(null, l);
      }
      c = t.instance, p = c.getAttribute("data-precedence"), u = i.get(p) || l, u === l && i.set(null, c), i.set(p, c), this.count++, l = mo.bind(this), c.addEventListener("load", l), c.addEventListener("error", l), u ? u.parentNode.insertBefore(c, u.nextSibling) : (e = e.nodeType === 9 ? e.head : e, e.insertBefore(c, e.firstChild)), t.state.loading |= 4;
    }
  }
  var Yl = {
    $$typeof: Re,
    Provider: null,
    Consumer: null,
    _currentValue: Ze,
    _currentValue2: Ze,
    _threadCount: 0
  };
  function gC(e, t, i, l, c, u, p, v, C) {
    this.tag = 1, this.containerInfo = e, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = tu(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = tu(0), this.hiddenUpdates = tu(null), this.identifierPrefix = l, this.onUncaughtError = c, this.onCaughtError = u, this.onRecoverableError = p, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = C, this.transitionTypes = null, this.incompleteTransitions = /* @__PURE__ */ new Map();
  }
  function vv(e, t, i, l, c, u, p, v, C, O, L, G) {
    return e = new gC(
      e,
      t,
      i,
      p,
      C,
      O,
      L,
      G,
      v
    ), t = 1, u === !0 && (t |= 24), u = $t(3, null, null, t), e.current = u, u.stateNode = e, t = Hu(), t.refCount++, e.pooledCache = t, t.refCount++, u.memoizedState = {
      element: l,
      isDehydrated: i,
      cache: t
    }, Bu(u), e;
  }
  function xv(e) {
    return e ? (e = bl, e) : bl;
  }
  function bv(e, t, i, l, c, u) {
    c = xv(c), l.context === null ? l.context = c : l.pendingContext = c, l = qi(t), l.payload = { element: i }, u = u === void 0 ? null : u, u !== null && (l.callback = u), i = Fi(e, l, t), i !== null && (Qt(i, e, t), Gr(i, e, t));
  }
  function Sv(e, t) {
    if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
      var i = e.retryLane;
      e.retryLane = i !== 0 && i < t ? i : t;
    }
  }
  function Cf(e, t) {
    Sv(e, t), (e = e.alternate) && Sv(e, t);
  }
  function _v(e) {
    if (e.tag === 13 || e.tag === 31) {
      var t = Da(e, 67108864);
      t !== null && Qt(t, e, 67108864), Cf(e, 67108864);
    }
  }
  function Cv(e) {
    if (e.tag === 13 || e.tag === 31) {
      var t = un();
      t = nu(t);
      var i = Da(e, t);
      i !== null && Qt(i, e, t), Cf(e, t);
    }
  }
  var Xl = !0;
  function mC(e, t, i, l) {
    var c = Q.T;
    Q.T = null;
    var u = oe.p;
    try {
      oe.p = 2, jf(e, t, i, l);
    } finally {
      oe.p = u, Q.T = c;
    }
  }
  function hC(e, t, i, l) {
    var c = Q.T;
    Q.T = null;
    var u = oe.p;
    try {
      oe.p = 8, jf(e, t, i, l);
    } finally {
      oe.p = u, Q.T = c;
    }
  }
  function jf(e, t, i, l) {
    if (Xl) {
      var c = wf(l);
      if (c === null)
        lf(
          e,
          t,
          l,
          lc,
          i
        ), wv(e, l);
      else if (vC(
        c,
        e,
        t,
        i,
        l
      ))
        l.stopPropagation();
      else if (wv(e, l), t & 4 && -1 < yC.indexOf(e)) {
        for (; c !== null; ) {
          var u = cl(c);
          if (u !== null)
            switch (u.tag) {
              case 3:
                if (u = u.stateNode, u.current.memoizedState.isDehydrated) {
                  var p = Ra(u.pendingLanes);
                  if (p !== 0) {
                    var v = u;
                    for (v.pendingLanes |= 2, v.entangledLanes |= 2; p; ) {
                      var C = 1 << 31 - nn(p);
                      v.entanglements[1] |= C, p &= ~C;
                    }
                    ti(u), (Fe & 6) === 0 && (Fs = Y() + 500, oo(0));
                  }
                }
                break;
              case 31:
              case 13:
                v = Da(u, 2), v !== null && Qt(v, u, 2), $s(), Cf(u, 2);
            }
          if (u = wf(l), u === null && lf(
            e,
            t,
            l,
            lc,
            i
          ), u === c) break;
          c = u;
        }
        c !== null && l.stopPropagation();
      } else
        lf(
          e,
          t,
          l,
          null,
          i
        );
    }
  }
  function wf(e) {
    return e = cu(e), Rf(e);
  }
  var lc = null;
  function Rf(e) {
    if (lc = null, e = Ea(e), e !== null) {
      var t = f(e);
      if (t === null) e = null;
      else {
        var i = t.tag;
        if (i === 13) {
          if (e = g(t), e !== null) return e;
          e = null;
        } else if (i === 31) {
          if (e = h(t), e !== null) return e;
          e = null;
        } else if (i === 3) {
          if (t.stateNode.current.memoizedState.isDehydrated)
            return t.tag === 3 ? t.stateNode.containerInfo : null;
          e = null;
        } else t !== e && (e = null);
      }
    }
    return lc = e, null;
  }
  function jv(e) {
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
        switch (Pe()) {
          case mn:
            return 2;
          case wa:
            return 8;
          case rl:
          case jr:
            return 32;
          case ol:
            return 268435456;
          default:
            return 32;
        }
      default:
        return 32;
    }
  }
  var Ef = !1, na = null, ia = null, aa = null, ho = /* @__PURE__ */ new Map(), yo = /* @__PURE__ */ new Map(), la = [], yC = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(
    " "
  );
  function wv(e, t) {
    switch (e) {
      case "focusin":
      case "focusout":
        na = null;
        break;
      case "dragenter":
      case "dragleave":
        ia = null;
        break;
      case "mouseover":
      case "mouseout":
        aa = null;
        break;
      case "pointerover":
      case "pointerout":
        ho.delete(t.pointerId);
        break;
      case "gotpointercapture":
      case "lostpointercapture":
        yo.delete(t.pointerId);
    }
  }
  function vo(e, t, i, l, c, u) {
    return e === null || e.nativeEvent !== u ? (e = {
      blockedOn: t,
      domEventName: i,
      eventSystemFlags: l,
      nativeEvent: u,
      targetContainers: [c]
    }, t !== null && (t = cl(t), t !== null && _v(t)), e) : (e.eventSystemFlags |= l, t = e.targetContainers, c !== null && t.indexOf(c) === -1 && t.push(c), e);
  }
  function vC(e, t, i, l, c) {
    switch (t) {
      case "focusin":
        return na = vo(
          na,
          e,
          t,
          i,
          l,
          c
        ), !0;
      case "dragenter":
        return ia = vo(
          ia,
          e,
          t,
          i,
          l,
          c
        ), !0;
      case "mouseover":
        return aa = vo(
          aa,
          e,
          t,
          i,
          l,
          c
        ), !0;
      case "pointerover":
        var u = c.pointerId;
        return ho.set(
          u,
          vo(
            ho.get(u) || null,
            e,
            t,
            i,
            l,
            c
          )
        ), !0;
      case "gotpointercapture":
        return u = c.pointerId, yo.set(
          u,
          vo(
            yo.get(u) || null,
            e,
            t,
            i,
            l,
            c
          )
        ), !0;
    }
    return !1;
  }
  function Rv(e) {
    var t = Ea(e.target);
    if (t !== null) {
      var i = f(t);
      if (i !== null) {
        if (t = i.tag, t === 13) {
          if (t = g(i), t !== null) {
            e.blockedOn = t, vg(e.priority, function() {
              Cv(i);
            });
            return;
          }
        } else if (t === 31) {
          if (t = h(i), t !== null) {
            e.blockedOn = t, vg(e.priority, function() {
              Cv(i);
            });
            return;
          }
        } else if (t === 3 && i.stateNode.current.memoizedState.isDehydrated) {
          e.blockedOn = i.tag === 3 ? i.stateNode.containerInfo : null;
          return;
        }
      }
    }
    e.blockedOn = null;
  }
  function rc(e) {
    if (e.blockedOn !== null) return !1;
    for (var t = e.targetContainers; 0 < t.length; ) {
      var i = wf(e.nativeEvent);
      if (i === null) {
        i = e.nativeEvent;
        var l = new i.constructor(
          i.type,
          i
        );
        su = l, i.target.dispatchEvent(l), su = null;
      } else
        return t = cl(i), t !== null && _v(t), e.blockedOn = i, !1;
      t.shift();
    }
    return !0;
  }
  function Ev(e, t, i) {
    rc(e) && i.delete(t);
  }
  function xC() {
    Ef = !1, na !== null && rc(na) && (na = null), ia !== null && rc(ia) && (ia = null), aa !== null && rc(aa) && (aa = null), ho.forEach(Ev), yo.forEach(Ev);
  }
  function oc(e, t) {
    e.blockedOn === t && (e.blockedOn = null, Ef || (Ef = !0, n.unstable_scheduleCallback(
      n.unstable_NormalPriority,
      xC
    )));
  }
  var sc = null;
  function Av(e) {
    sc !== e && (sc = e, n.unstable_scheduleCallback(
      n.unstable_NormalPriority,
      function() {
        sc === e && (sc = null);
        for (var t = 0; t < e.length; t += 3) {
          var i = e[t], l = e[t + 1], c = e[t + 2];
          if (typeof l != "function") {
            if (Rf(l || i) === null)
              continue;
            break;
          }
          var u = cl(i);
          u !== null && (e.splice(t, 3), t -= 3, od(
            u,
            {
              pending: !0,
              data: c,
              method: i.method,
              action: l
            },
            l,
            c
          ));
        }
      }
    ));
  }
  function Zl(e) {
    function t(C) {
      return oc(C, e);
    }
    na !== null && oc(na, e), ia !== null && oc(ia, e), aa !== null && oc(aa, e), ho.forEach(t), yo.forEach(t);
    for (var i = 0; i < la.length; i++) {
      var l = la[i];
      l.blockedOn === e && (l.blockedOn = null);
    }
    for (; 0 < la.length && (i = la[0], i.blockedOn === null); )
      Rv(i), i.blockedOn === null && la.shift();
    if (i = (e.ownerDocument || e).$$reactFormReplay, i != null)
      for (l = 0; l < i.length; l += 3) {
        var c = i[l], u = i[l + 1], p = c[Kt] || null;
        if (typeof u == "function")
          p || Av(i);
        else if (p) {
          var v = null;
          if (u && u.hasAttribute("formAction")) {
            if (c = u, p = u[Kt] || null)
              v = p.formAction;
            else if (Rf(c) !== null) continue;
          } else v = p.action;
          typeof v == "function" ? i[l + 1] = v : (i.splice(l, 3), l -= 3), Av(i);
        }
      }
  }
  function Tv() {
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
      c !== null && (c(), c = null), l || setTimeout(i, 20);
    }
    function i() {
      if (!l && !navigation.transition) {
        var u = navigation.currentEntry;
        u && u.url != null && navigation.navigate(u.url, {
          state: u.getState(),
          info: "react-transition",
          history: "replace"
        });
      }
    }
    if (typeof navigation == "object") {
      var l = !1, c = null;
      return navigation.addEventListener("navigate", e), navigation.addEventListener("navigatesuccess", t), navigation.addEventListener("navigateerror", t), setTimeout(i, 100), function() {
        l = !0, navigation.removeEventListener("navigate", e), navigation.removeEventListener("navigatesuccess", t), navigation.removeEventListener("navigateerror", t), c !== null && (c(), c = null);
      };
    }
  }
  function Af(e) {
    this._internalRoot = e;
  }
  cc.prototype.render = Af.prototype.render = function(e) {
    var t = this._internalRoot;
    if (t === null) throw Error(o(409));
    var i = t.current, l = un();
    bv(i, l, e, t, null, null);
  }, cc.prototype.unmount = Af.prototype.unmount = function() {
    var e = this._internalRoot;
    if (e !== null) {
      this._internalRoot = null;
      var t = e.containerInfo;
      bv(e.current, 2, null, e, null, null), $s(), t[sl] = null;
    }
  };
  function cc(e) {
    this._internalRoot = e;
  }
  cc.prototype.unstable_scheduleHydration = function(e) {
    if (e) {
      var t = yg();
      e = { blockedOn: null, target: e, priority: t };
      for (var i = 0; i < la.length && t !== 0 && t < la[i].priority; i++) ;
      la.splice(i, 0, e), i === 0 && Rv(e);
    }
  };
  var zv = a.version;
  if (zv !== "19.3.1")
    throw Error(
      o(
        527,
        zv,
        "19.3.1"
      )
    );
  oe.findDOMNode = function(e) {
    var t = e._reactInternals;
    if (t === void 0)
      throw typeof e.render == "function" ? Error(o(188)) : (e = Object.keys(e).join(","), Error(o(268, e)));
    return e = b(t), e = e !== null ? _(e) : null, e = e === null ? null : e.stateNode, e;
  };
  var bC = {
    bundleType: 0,
    version: "19.3.1",
    rendererPackageName: "react-dom",
    currentDispatcherRef: Q,
    reconcilerVersion: "19.3.1"
  };
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
    var uc = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!uc.isDisabled && uc.supportsFiber)
      try {
        wr = uc.inject(
          bC
        ), tn = uc;
      } catch {
      }
  }
  return bo.createRoot = function(e, t) {
    if (!d(e)) throw Error(o(299));
    var i = !1, l = "", c = xh, u = bh, p = Sh;
    return t != null && (t.unstable_strictMode === !0 && (i = !0), t.identifierPrefix !== void 0 && (l = t.identifierPrefix), t.onUncaughtError !== void 0 && (c = t.onUncaughtError), t.onCaughtError !== void 0 && (u = t.onCaughtError), t.onRecoverableError !== void 0 && (p = t.onRecoverableError)), t = vv(
      e,
      1,
      !1,
      null,
      null,
      i,
      l,
      null,
      c,
      u,
      p,
      Tv
    ), e[sl] = t.current, af(e), new Af(t);
  }, bo.hydrateRoot = function(e, t, i) {
    if (!d(e)) throw Error(o(299));
    var l = !1, c = "", u = xh, p = bh, v = Sh, C = null;
    return i != null && (i.unstable_strictMode === !0 && (l = !0), i.identifierPrefix !== void 0 && (c = i.identifierPrefix), i.onUncaughtError !== void 0 && (u = i.onUncaughtError), i.onCaughtError !== void 0 && (p = i.onCaughtError), i.onRecoverableError !== void 0 && (v = i.onRecoverableError), i.formState !== void 0 && (C = i.formState)), t = vv(
      e,
      1,
      !0,
      t,
      i ?? null,
      l,
      c,
      C,
      u,
      p,
      v,
      Tv
    ), t.context = xv(null), i = t.current, l = un(), l = nu(l), c = qi(l), c.callback = null, Fi(i, c, l), i = l, t.current.lanes = i, Er(t, i), ti(t), e[sl] = t.current, af(e), new cc(t);
  }, bo.version = "19.3.1", bo;
}
var Bv;
function DC() {
  if (Bv) return zf.exports;
  Bv = 1;
  function n() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n);
      } catch (a) {
        console.error(a);
      }
  }
  return n(), zf.exports = zC(), zf.exports;
}
var NC = DC();
const OC = "/*! tailwindcss v4.3.5 | MIT License | https://tailwindcss.com */@layer utilities;:where(.pi-page,.pi-dialog,.pi-drawer,.pi-alert-dialog),:where(.pi-page,.pi-dialog,.pi-drawer,.pi-alert-dialog) *{box-sizing:border-box}.pi-account-tabs{border:1px solid var(--pi-divider);background:var(--pi-muted);border-radius:10px;gap:4px;margin:14px 16px 0;padding:4px;display:inline-flex}.pi-account-tabs button{min-height:32px;color:var(--pi-secondary);font:inherit;cursor:pointer;background:0 0;border:0;border-radius:7px;padding:0 14px;font-size:13px}.pi-account-tabs button[aria-selected=true]{background:var(--pi-surface);color:var(--pi-text);box-shadow:inset 0 0 0 1px var(--pi-divider-strong)}.pi-card-list{display:none}.pi-account-card{border:1px solid var(--pi-divider);background:var(--pi-surface);width:100%;color:var(--pi-text);text-align:left;border-radius:10px;justify-content:space-between;align-items:center;gap:16px;padding:14px;display:flex}.pi-account-card span:first-child{gap:3px;min-width:0;display:grid}.pi-account-card small{color:var(--pi-secondary);text-overflow:ellipsis;overflow:hidden}.pi-service-drawer{gap:18px;display:grid}.pi-detail-section{border:1px solid var(--pi-divider);background:var(--pi-surface);border-radius:10px;gap:12px;padding:16px;display:grid}.pi-section-heading{justify-content:space-between;align-items:flex-start;gap:16px;display:flex}.pi-section-heading h3,.pi-detail-section h3{margin:0;font-size:14px}.pi-section-heading p{color:var(--pi-secondary);margin:4px 0 0;font-size:12px;line-height:1.5}.pi-muted{color:var(--pi-secondary);margin:0;font-size:13px}.pi-credential-list{gap:8px;display:grid}.pi-credential-row{border-top:1px solid var(--pi-divider);grid-template-columns:minmax(120px,.8fr) minmax(170px,1.4fr) auto auto;align-items:center;gap:12px;padding:10px 0;display:grid}.pi-credential-row:first-child{border-top:0}.pi-credential-row>div{gap:3px;min-width:0;display:grid}.pi-credential-row small{color:var(--pi-secondary);overflow-wrap:anywhere}.pi-credential-scope span{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.pi-role-chip-list{flex-wrap:wrap;gap:8px;display:flex}.pi-role-chip{border:1px solid var(--pi-divider);border-radius:8px;align-items:center;gap:8px;padding:7px 9px;display:inline-flex}.pi-role-chip>span{gap:1px;display:grid}.pi-role-chip small{color:var(--pi-secondary)}.pi-role-chip button{color:var(--pi-danger);cursor:pointer;background:0 0;border:0;place-items:center;padding:3px;display:grid}.pi-effective-summary{flex-wrap:wrap;gap:8px;display:flex}.pi-effective-summary span,.pi-effective-summary code{background:var(--pi-muted);color:var(--pi-secondary);border-radius:7px;padding:6px 8px;font-size:12px}.pi-structured-list{border:1px solid var(--pi-divider);border-radius:9px;gap:8px;padding:12px;display:grid}.pi-structured-row{grid-template-columns:minmax(0,1fr) auto;gap:8px;display:grid}.pi-grant-row{grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto}.pi-secret-surface{border:1px solid var(--pi-divider-strong);background:var(--pi-muted);border-radius:9px;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:12px;padding:14px;display:grid}.pi-secret-surface code{overflow-wrap:anywhere;-webkit-user-select:all;-moz-user-select:all;user-select:all;min-width:0}@media(max-width:720px){.pi-table{display:none}.pi-card-list{gap:8px;padding:10px;display:grid}.pi-account-tabs{display:flex}.pi-account-tabs button{flex:1}.pi-credential-row{grid-template-columns:1fr auto}.pi-credential-scope,.pi-credential-row>div:last-child{grid-column:1/-1}.pi-grant-row{grid-template-columns:1fr auto}.pi-grant-row .pi-input:nth-child(2){grid-column:1}.pi-secret-surface{grid-template-columns:1fr}}:where(.pi-page,.pi-dialog,.pi-drawer,.pi-alert-dialog){--pi-canvas:#f5f6f8;--pi-surface:#fff;--pi-muted:#f8f9fb;--pi-text:#17191c;--pi-secondary:#60656f;--pi-tertiary:#8a9099;--pi-divider:#e2e5e9;--pi-divider-strong:#cbd0d7;--pi-action:#2457d6;--pi-action-hover:#1e49b5;--pi-selection:#eaf0ff;--pi-focus:#7ea2ff;--pi-success:#137a50;--pi-success-bg:#eaf7f1;--pi-warning:#a15c08;--pi-warning-bg:#fff5e5;--pi-danger:#b6362e;--pi-danger-bg:#fff0ef;color:var(--pi-text);font-family:Inter,-apple-system,BlinkMacSystemFont,SF Pro Text,PingFang SC,Hiragino Sans,Yu Gothic UI,Microsoft YaHei,sans-serif;font-size:14px;line-height:1.55}.pi-page{background:var(--pi-canvas);width:min(100%,1540px);min-height:100%;margin:0 auto;padding:28px}.pi-page-header{justify-content:space-between;align-items:flex-start;gap:24px;margin-bottom:20px;display:flex}.pi-page-header h1{letter-spacing:-.02em;margin:1px 0 2px;font-size:24px;font-weight:650;line-height:32px}.pi-eyebrow{color:var(--pi-action);letter-spacing:.09em;text-transform:uppercase;margin:0;font-size:11px;font-weight:700}.pi-page-description{color:var(--pi-secondary);margin:0}.pi-heading-actions{flex:none;align-items:center;gap:8px;display:flex}.pi-member-name{align-items:center;gap:9px;min-width:210px;display:inline-flex}.pi-member-name i{color:#355b9c;background:#edf2ff;border-radius:50%;justify-content:center;align-items:center;width:30px;height:30px;display:inline-flex}.pi-member-name span{min-width:0;display:grid}.pi-member-name strong,.pi-member-name small{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.pi-member-name small{color:var(--pi-secondary);font-size:12px}.pi-sensitive-note,.pi-page-error{color:var(--pi-danger);margin:0;font-size:12px}.pi-page-error{background:var(--pi-danger-bg);border-bottom:1px solid #f0c7c3;padding:9px 12px}.pi-secret-once{background:#fffaf0;border:1px solid #e6c783;border-radius:8px;gap:11px;padding:14px;display:grid}.pi-secret-once>span{color:var(--pi-warning);align-items:center;gap:7px;font-weight:650;display:inline-flex}.pi-secret-once code{overflow-wrap:anywhere;border:1px solid var(--pi-divider);background:var(--pi-surface);border-radius:6px;padding:11px;font-family:SFMono-Regular,Cascadia Code,ui-monospace,monospace}.pi-secret-once small{color:var(--pi-secondary)}.pi-authority{color:#234d9c;background:#f5f8ff;border:1px solid #dce5f9;border-radius:8px;grid-template-columns:auto 1fr auto;align-items:center;gap:12px;min-height:64px;margin-bottom:16px;padding:11px 14px;display:grid}.pi-authority h2,.pi-authority p{margin:0}.pi-authority h2{font-size:13px;font-weight:650}.pi-authority p{color:#4d638b;font-size:12px}.pi-read-only,.pi-current-page{white-space:nowrap;color:var(--pi-secondary);align-items:center;gap:5px;font-size:12px;display:inline-flex}.pi-read-only{color:#355b9c;background:#fff;border:1px solid #dce5f9;border-radius:999px;padding:4px 8px}.pi-workspace{border:1px solid var(--pi-divider);background:var(--pi-surface);border-radius:10px;overflow:visible}.pi-toolbar{border-bottom:1px solid var(--pi-divider);align-items:center;gap:10px;min-height:58px;padding-block:10px;padding-inline:12px;display:flex}.pi-search{border:1px solid var(--pi-divider-strong);max-width:460px;height:36px;color:var(--pi-tertiary);background:var(--pi-surface);border-radius:7px;flex:340px;align-items:center;gap:8px;padding:0 11px;display:flex}.pi-search:focus-within{border-color:var(--pi-action);box-shadow:0 0 0 3px #7ea2ff47}.pi-search input{width:100%;min-width:0;color:var(--pi-text);font:inherit;background:0 0;border:0;outline:0}.pi-search input::-moz-placeholder{color:var(--pi-tertiary)}.pi-search input::placeholder{color:var(--pi-tertiary)}.pi-filter{color:var(--pi-secondary);align-items:center;gap:7px;font-size:12px;display:flex}.pi-input,.pi-select,.pi-textarea{border:1px solid var(--pi-divider-strong);width:100%;color:var(--pi-text);background:var(--pi-surface);font:inherit;border-radius:7px;outline:0;transition:border-color .14s,box-shadow .14s}.pi-input,.pi-select{height:38px;padding:0 10px}.pi-filter .pi-select{width:142px;height:36px}.pi-textarea{resize:vertical;min-height:72px;padding:9px 10px}.pi-input:focus,.pi-select:focus,.pi-textarea:focus{border-color:var(--pi-action);box-shadow:0 0 0 3px #7ea2ff47}.pi-input[aria-invalid=true],.pi-select[aria-invalid=true],.pi-textarea[aria-invalid=true]{border-color:var(--pi-danger)}.pi-code-input,.pi-code{font-variant-numeric:tabular-nums;font-family:SFMono-Regular,Cascadia Code,ui-monospace,monospace}.pi-code-input{overflow-wrap:anywhere}.pi-button{cursor:pointer;white-space:nowrap;border:1px solid var(--pi-divider-strong);min-height:36px;color:var(--pi-text);background:var(--pi-surface);font:inherit;border-radius:7px;justify-content:center;align-items:center;gap:7px;padding-inline:12px;font-size:13px;font-weight:580;transition:background .14s,border-color .14s,color .14s;display:inline-flex}.pi-button:hover:not(:disabled){background:var(--pi-muted);border-color:#aeb5bf}.pi-button:focus-visible,.pi-icon-button:focus-visible,.pi-mobile-card:focus-visible,.pi-table tr:focus-visible,.pi-columns summary:focus-visible{outline-offset:2px;outline:3px solid #7ea2ffa3}.pi-button:disabled{opacity:.48;cursor:not-allowed}.pi-button--primary{border-color:var(--pi-action);color:#fff;background:var(--pi-action)}.pi-button--primary:hover:not(:disabled){border-color:var(--pi-action-hover);background:var(--pi-action-hover)}.pi-button--danger{border-color:var(--pi-danger);color:#fff;background:var(--pi-danger)}.pi-button--danger:hover:not(:disabled){background:#962a24;border-color:#962a24}.pi-button--ghost{color:var(--pi-secondary);background:0 0;border-color:#0000}.pi-columns{position:relative}.pi-columns summary{border:1px solid var(--pi-divider-strong);cursor:pointer;border-radius:7px;align-items:center;gap:7px;height:36px;padding:0 11px;font-size:13px;list-style:none;display:flex}.pi-columns summary::-webkit-details-marker{display:none}.pi-columns-menu{z-index:20;border:1px solid var(--pi-divider);background:var(--pi-surface);border-radius:8px;min-width:190px;padding:8px;display:grid;position:absolute;top:42px;right:0;box-shadow:0 12px 32px #141c2a24}.pi-columns-menu label{cursor:pointer;border-radius:5px;align-items:center;gap:8px;min-height:34px;padding:0 7px;display:flex}.pi-columns-menu label:hover{background:var(--pi-muted)}.pi-current-page{margin-left:auto}.pi-table-region{min-height:330px;overflow-x:auto}.pi-table{border-collapse:collapse;table-layout:auto;width:100%}.pi-table th{border-bottom:1px solid var(--pi-divider);height:40px;color:var(--pi-secondary);background:var(--pi-muted);text-align:left;white-space:nowrap;padding:0 14px;font-size:12px;font-weight:620}.pi-table td{vertical-align:middle;border-bottom:1px solid #edf0f3;height:52px;padding:7px 14px}.pi-table tbody tr{cursor:pointer;outline:0}.pi-table tbody tr:hover,.pi-table tbody tr:focus-visible{background:#f8faff}.pi-table tbody tr:last-child td{border-bottom:0}.pi-fingerprint{color:var(--pi-secondary);white-space:nowrap}.pi-organization-name{align-items:center;gap:9px;min-width:210px;display:inline-flex}.pi-organization-name>i{background:#fff;border:2px solid #8fa2c6;border-radius:50%;flex:none;width:8px;height:8px}.pi-organization-name strong,.pi-organization-name small{display:block}.pi-organization-name small{color:var(--pi-tertiary);margin-top:1px;font-family:SFMono-Regular,Cascadia Code,ui-monospace,monospace;font-size:11px}.pi-org-path{max-width:340px;color:var(--pi-secondary);text-overflow:ellipsis;white-space:nowrap;display:block;overflow:hidden}.pi-date{color:var(--pi-secondary);white-space:nowrap;font-variant-numeric:tabular-nums}.pi-row-action{width:34px;min-height:32px;padding:0}.pi-badge{white-space:nowrap;border-radius:999px;align-items:center;min-height:24px;padding:1px 8px;font-size:12px;font-weight:620;display:inline-flex}.pi-badge--success{color:var(--pi-success);background:var(--pi-success-bg)}.pi-badge--danger{color:var(--pi-danger);background:var(--pi-danger-bg)}.pi-badge--warning{color:var(--pi-warning);background:var(--pi-warning-bg)}.pi-badge--neutral{color:var(--pi-secondary);background:var(--pi-muted)}.pi-state{min-height:330px;color:var(--pi-secondary);text-align:center;flex-direction:column;justify-content:center;align-items:center;gap:9px;padding:48px 24px;display:flex}.pi-state strong{color:var(--pi-text);font-size:14px}.pi-state p{max-width:520px;margin:0 0 5px}.pi-state--error>svg{color:var(--pi-danger)}.pi-state--empty>svg{color:var(--pi-tertiary)}.pi-spinner{border:2px solid var(--pi-divider-strong);border-top-color:var(--pi-action);border-radius:50%;width:23px;height:23px;animation:.75s linear infinite pi-spin}@keyframes pi-spin{to{transform:rotate(360deg)}}.pi-pagination{border-top:1px solid var(--pi-divider);min-height:58px;color:var(--pi-secondary);justify-content:space-between;align-items:center;padding:10px 12px;font-size:12px;display:flex}.pi-pagination>div{align-items:center;gap:10px;display:flex}.pi-notice{color:var(--pi-success);background:var(--pi-success-bg);border:1px solid #cde9dc;border-radius:7px;grid-template-columns:auto 1fr auto;align-items:center;gap:8px;margin-bottom:12px;padding:9px 12px;display:grid}.pi-notice button{color:inherit;cursor:pointer;background:0 0;border:0;font-size:20px}.pi-overlay{z-index:1000;background:#14181f6b;animation:.15s ease-out pi-fade-in;position:fixed;top:0;right:0;bottom:0;left:0}.pi-dialog,.pi-alert-dialog{z-index:1001;border:1px solid var(--pi-divider);background:var(--pi-surface);border-radius:10px;outline:0;width:min(100vw - 32px,620px);max-height:min(820px,100vh - 40px);padding:22px;animation:.16s ease-out pi-dialog-in;position:fixed;top:50%;left:50%;overflow:auto;transform:translate(-50%,-50%);box-shadow:0 22px 70px #141b263d}.pi-alert-dialog{width:min(100vw - 32px,500px)}.pi-drawer{z-index:1001;border-left:1px solid var(--pi-divider);background:var(--pi-surface);outline:0;flex-direction:column;width:min(460px,100vw - 24px);height:100vh;animation:.18s ease-out pi-drawer-in;display:flex;position:fixed;top:0;right:0;box-shadow:-14px 0 44px #141b2626}.pi-dialog-heading{justify-content:space-between;align-items:flex-start;gap:16px;padding:0 0 16px;display:flex}.pi-drawer>.pi-dialog-heading{border-bottom:1px solid var(--pi-divider);padding:20px}.pi-dialog-title{color:var(--pi-text);margin:0;font-size:17px;font-weight:650;line-height:24px}.pi-dialog-description{color:var(--pi-secondary);margin:4px 0 0;font-size:13px;line-height:20px}.pi-icon-button{width:34px;height:34px;color:var(--pi-secondary);cursor:pointer;background:0 0;border:0;border-radius:6px;flex:none;justify-content:center;align-items:center;display:inline-flex}.pi-icon-button:hover{background:var(--pi-muted)}.pi-form{gap:16px;display:grid}.pi-form-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;display:grid}.pi-form-grid .pi-field:nth-child(4){grid-column:1/-1}.pi-field{gap:6px;display:grid}.pi-label{font-size:13px;font-weight:600}.pi-field-help,.pi-field-error{margin:0;font-size:12px;line-height:18px}.pi-field-help{color:var(--pi-secondary)}.pi-field-error{color:var(--pi-danger)}.pi-dialog-actions,.pi-drawer-actions{justify-content:flex-end;align-items:center;gap:9px;display:flex}.pi-dialog-actions{padding-top:4px}.pi-inline-error{color:var(--pi-danger);background:var(--pi-danger-bg);border:1px solid #f0cfcc;border-radius:7px;align-items:flex-start;gap:8px;padding:10px 11px;font-size:12px;display:flex}.pi-inline-error svg{flex:none;margin-top:1px}.pi-drawer-body{gap:0;padding:20px;display:grid;overflow:auto}.pi-drawer-body>.pi-badge{justify-self:start;margin-bottom:16px}.pi-definition{border-bottom:1px solid #edf0f3;grid-template-columns:138px minmax(0,1fr);gap:12px;padding:10px 0;display:grid}.pi-definition-label{color:var(--pi-secondary);font-size:12px}.pi-definition>span:last-child{overflow-wrap:anywhere;text-align:right}.pi-permissions{padding-top:20px}.pi-permissions h3{margin:0 0 9px;font-size:14px}.pi-permission{border:1px solid var(--pi-divider);background:var(--pi-muted);border-radius:7px;grid-template-columns:74px minmax(0,1fr);gap:4px 10px;margin-bottom:8px;padding:10px;font-size:12px;display:grid}.pi-permission span{color:var(--pi-secondary)}.pi-permission code{overflow-wrap:anywhere}.pi-drawer-actions{border-top:1px solid var(--pi-divider);margin-top:auto;padding:14px 20px}.pi-impact-key{background:var(--pi-danger-bg);overflow-wrap:anywhere;border:1px solid #f0cfcc;border-radius:7px;grid-template-columns:minmax(0,auto) auto minmax(0,1fr);gap:4px;margin:16px 0;padding:11px;display:grid}.pi-impact-key small{color:var(--pi-secondary);grid-column:1/-1}.pi-role-name{align-items:center;gap:9px;min-width:210px;display:inline-flex}.pi-role-name>i{color:#355b9c;background:#edf2ff;border-radius:7px;flex:none;justify-content:center;align-items:center;width:30px;height:30px;display:inline-flex}.pi-role-name>span{min-width:0;display:grid}.pi-role-name strong,.pi-role-name small{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.pi-role-name small{max-width:300px;color:var(--pi-secondary);font-size:12px}.pi-dialog--wide{width:min(100vw - 32px,1040px)}.pi-role-editor-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;display:grid}.pi-role-editor-grid .pi-field:nth-child(3),.pi-role-editor-grid .pi-field:last-child{grid-column:1/-1}.pi-role-facts{border:1px solid var(--pi-divider);background:var(--pi-divider);border-radius:8px;grid-template-columns:repeat(2,minmax(0,1fr));gap:1px;margin:20px;display:grid;overflow:hidden}.pi-role-facts>div,.pi-impact-grid>div{background:var(--pi-surface);gap:4px;min-height:72px;padding:12px;display:grid}.pi-role-facts span,.pi-impact-grid span{color:var(--pi-secondary);font-size:11px}.pi-role-facts code,.pi-role-facts strong{overflow-wrap:anywhere;font-size:13px}.pi-role-policy-summary{color:var(--pi-secondary);gap:8px;padding:0 20px 20px;font-size:12px;display:grid}.pi-role-policy-summary p,.pi-role-readonly{color:#355b9c;background:#f5f8ff;border:1px solid #dce5f9;border-radius:7px;margin:0;padding:10px}.pi-drawer>.pi-dialog-actions{border-top:1px solid var(--pi-divider);margin-top:auto;padding:14px 20px}.pi-busy-toast{z-index:1100;border:1px solid var(--pi-divider);background:var(--pi-surface);border-radius:7px;padding:10px 14px;position:fixed;bottom:20px;right:20px;box-shadow:0 8px 28px #141b2629}.pi-role-impact{background:var(--pi-danger-bg);border:1px solid #f0cfcc;border-radius:7px;gap:5px;margin:14px 0;padding:12px;display:grid}.pi-role-impact span{color:var(--pi-secondary);font-size:12px}.pi-role-policy{gap:16px;display:grid}.pi-role-readonly{align-items:center;gap:8px;display:flex}.pi-role-policy-meta{color:var(--pi-secondary);justify-content:space-between;align-items:center;gap:10px;font-size:12px;display:flex}.pi-role-policy-meta code{overflow-wrap:anywhere;color:var(--pi-text)}.pi-role-search{flex:none;max-width:none}.pi-policy-section{border:1px solid var(--pi-divider);border-radius:8px;overflow:hidden}.pi-policy-section>header,.pi-role-impact-preview>header{border-bottom:1px solid var(--pi-divider);background:var(--pi-muted);justify-content:space-between;align-items:center;gap:16px;padding:12px 14px;display:flex}.pi-policy-section h3,.pi-policy-section p{margin:0}.pi-policy-section h3{font-size:14px}.pi-policy-section p,.pi-policy-section header>span,.pi-role-impact-preview header span{color:var(--pi-secondary);font-size:12px}.pi-permission-list{max-height:320px;overflow:auto}.pi-permission-row{border-bottom:1px solid #edf0f3;grid-template-columns:minmax(0,1fr) 180px;align-items:center;gap:12px;padding:10px 14px;display:grid}.pi-permission-row:last-child{border-bottom:0}.pi-permission-row.is-selected{background:#f8faff}.pi-permission-row>label{cursor:pointer;align-items:flex-start;gap:10px;min-width:0;display:flex}.pi-permission-row>label>input{margin-top:4px}.pi-permission-row>label>span{min-width:0;display:grid}.pi-permission-row small,.pi-permission-row code{color:var(--pi-secondary);text-overflow:ellipsis;white-space:nowrap;font-size:11px;overflow:hidden}.pi-field-rule-list{display:grid}.pi-field-rule-list>div{border-bottom:1px solid #edf0f3;grid-template-columns:minmax(180px,1fr) minmax(180px,1fr) auto auto;align-items:center;gap:8px;padding:8px 14px;display:grid}.pi-field-rule-list>p{color:var(--pi-secondary);text-align:center;margin:0;padding:22px}.pi-field-rule-list span{color:var(--pi-secondary);font-size:12px}.pi-field-rule-list .pi-button{width:32px;min-height:30px;padding:0}.pi-role-impact-preview{border:1px solid #e6c783;border-radius:8px;overflow:hidden}.pi-role-impact-preview>header{background:#fffaf0;border-bottom-color:#e6c783}.pi-role-impact-preview header>div{display:grid}.pi-impact-grid{background:var(--pi-divider);grid-template-columns:repeat(4,minmax(0,1fr));gap:1px;display:grid}.pi-impact-grid>div{min-height:62px}.pi-field-toggles{flex-wrap:wrap;gap:14px;display:flex}.pi-field-toggles label{align-items:center;gap:7px;display:inline-flex}.pi-mobile-list{display:none}.pi-mobile-card{border:0;border-bottom:1px solid var(--pi-divider);width:100%;color:var(--pi-text);background:var(--pi-surface);text-align:left;padding:14px}.pi-mobile-card>span{justify-content:space-between;align-items:center;gap:12px;display:flex}.pi-mobile-card strong,.pi-mobile-card small{margin-top:5px;display:block}.pi-mobile-card small{color:var(--pi-secondary)}.pi-sso-page{max-width:1440px}.pi-sso-tabs{border-bottom:1px solid var(--pi-divider);gap:8px;margin:22px 0 0;display:flex}.pi-sso-tabs .pi-button{min-height:42px;color:var(--pi-secondary);border:0;border-bottom:2px solid #0000;border-radius:0;padding:0 14px}.pi-sso-tabs .pi-button[aria-selected=true]{border-bottom-color:var(--pi-text);color:var(--pi-text);background:0 0}.pi-sso-workspace{border-top:0;border-radius:0 0 10px 10px;min-height:420px}.pi-sso-section-heading{border-bottom:1px solid var(--pi-divider);justify-content:space-between;align-items:start;gap:24px;padding:20px 22px;display:flex}.pi-sso-section-heading h2,.pi-sso-section-heading p{margin:0}.pi-sso-section-heading h2{font-size:17px}.pi-sso-section-heading p{max-width:680px;color:var(--pi-secondary);margin-top:5px;font-size:13px}.pi-provider-name{align-items:center;gap:10px;display:flex}.pi-provider-name i{border:1px solid var(--pi-divider);background:var(--pi-muted);border-radius:8px;place-items:center;width:30px;height:30px;display:grid}.pi-provider-name strong,.pi-provider-name small{display:block}.pi-provider-name small{color:var(--pi-secondary);margin-top:2px}.pi-sso-url{text-overflow:ellipsis;white-space:nowrap;max-width:360px;display:block;overflow:hidden}.pi-domain-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;padding:20px 22px;display:grid}.pi-domain-card{border:1px solid var(--pi-divider);background:var(--pi-surface);border-radius:10px;padding:16px}.pi-domain-card header,.pi-domain-card header>span{align-items:center;gap:8px;display:flex}.pi-domain-card header{justify-content:space-between}.pi-domain-card dl{gap:10px;margin:16px 0;display:grid}.pi-domain-card dl>div,.pi-detail-grid>div{min-width:0}.pi-domain-card dt,.pi-detail-grid dt{color:var(--pi-secondary);margin-bottom:4px;font-size:12px}.pi-domain-card dd,.pi-detail-grid dd{overflow-wrap:anywhere;margin:0}.pi-policy-summary{grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;padding:20px 22px;display:grid}.pi-policy-summary article{border:1px solid var(--pi-divider);background:var(--pi-surface);border-radius:10px;align-items:start;gap:12px;min-height:132px;padding:18px;display:flex}.pi-policy-summary article>svg{box-sizing:content-box;background:var(--pi-muted);border-radius:9px;flex:none;padding:8px}.pi-policy-summary span,.pi-policy-summary strong,.pi-policy-summary small{display:block}.pi-policy-summary strong{margin:8px 0 5px;font-size:22px}.pi-policy-summary small{color:var(--pi-secondary);line-height:1.45}.pi-sso-drawer{gap:22px;display:grid}.pi-detail-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;display:grid}.pi-detail-section{border-top:1px solid var(--pi-divider);padding-top:18px}.pi-detail-section h3{margin:0 0 12px;font-size:14px}.pi-check-list,.pi-mapping-list{gap:8px;margin:12px 0 0;padding:0;list-style:none;display:grid}.pi-check-list li{color:var(--pi-danger);align-items:center;gap:8px;display:flex}.pi-check-list li[data-ok=true]{color:var(--pi-success)}.pi-mapping-list code{border:1px solid var(--pi-divider);background:var(--pi-muted);overflow-wrap:anywhere;border-radius:7px;padding:9px 10px}.pi-stepper{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:20px;display:grid}.pi-stepper span{border-bottom:2px solid var(--pi-divider);color:var(--pi-secondary);align-items:center;gap:8px;padding:10px;display:flex}.pi-stepper span[data-active=true],.pi-stepper span[data-complete=true]{border-bottom-color:var(--pi-text);color:var(--pi-text)}.pi-stepper i{border:1px solid var(--pi-divider);border-radius:50%;place-items:center;width:24px;height:24px;font-size:12px;font-style:normal;display:grid}.pi-sso-access-step{gap:16px;display:grid}.pi-toggle-card{border:1px solid var(--pi-divider);background:var(--pi-surface);cursor:pointer;border-radius:9px;align-items:start;gap:12px;padding:14px;display:flex}.pi-checkbox{width:18px;height:18px;accent-color:var(--pi-text);flex:none}.pi-toggle-card strong,.pi-toggle-card small{display:block}.pi-toggle-card small{color:var(--pi-secondary);margin-top:4px;line-height:1.45}.pi-structured-list{border:1px solid var(--pi-divider);border-radius:9px;padding:14px}.pi-sso-mapping-row{grid-template-columns:1fr 1fr 1fr auto;gap:10px;margin-top:10px;display:grid}.pi-warning{border:1px solid var(--pi-warning);gap:9px;margin:0;padding:12px;display:flex}@supports (color:color-mix(in lab,red,red)){.pi-warning{border:1px solid color-mix(in srgb,var(--pi-warning) 40%,var(--pi-divider))}}.pi-warning{color:var(--pi-secondary);background:var(--pi-warning);border-radius:8px}@supports (color:color-mix(in lab,red,red)){.pi-warning{background:color-mix(in srgb,var(--pi-warning) 8%,var(--pi-surface))}}.pi-muted{color:var(--pi-secondary)}.pi-sr-only{clip:rect(0,0,0,0);white-space:nowrap;border:0;width:1px;height:1px;margin:-1px;padding:0;position:absolute;overflow:hidden}@keyframes pi-fade-in{0%{opacity:0}}@keyframes pi-dialog-in{0%{opacity:0;transform:translate(-50%,calc(8px - 50%))}}@keyframes pi-drawer-in{0%{opacity:0;transform:translate(18px)}}@media(max-width:1100px){.pi-toolbar{flex-wrap:wrap}.pi-search{max-width:none}.pi-current-page{order:4;margin-left:0;margin-right:auto}}@media(max-width:899px){.pi-page{padding:18px}.pi-page-header{align-items:stretch}.pi-page-header .pi-button{min-height:44px}.pi-authority{grid-template-columns:auto 1fr}.pi-read-only{grid-column:2;justify-self:start}.pi-toolbar{align-items:stretch}.pi-search{flex-basis:100%;height:44px}.pi-filter{flex:1}.pi-filter .pi-select{width:100%;height:44px}.pi-columns summary,.pi-toolbar>.pi-button{height:44px}.pi-current-page{flex-basis:100%}.pi-table{display:none}.pi-mobile-list{display:block}.pi-table-region,.pi-state{min-height:280px}.pi-pagination{flex-direction:column;align-items:flex-start;gap:9px}.pi-pagination>div{justify-content:space-between;width:100%}.pi-pagination .pi-button{min-height:44px}.pi-drawer{width:100vw;max-width:none}.pi-permission-row{grid-template-columns:minmax(0,1fr)}.pi-permission-row .pi-select{width:100%}.pi-field-rule-list>div{grid-template-columns:minmax(0,1fr) auto auto}.pi-field-rule-list>div>span{grid-area:2/1/auto/-1}.pi-impact-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.pi-domain-grid,.pi-policy-summary{grid-template-columns:1fr}}@media(max-width:620px){.pi-heading-actions{flex-wrap:wrap;width:100%}.pi-heading-actions .pi-button{flex:auto}.pi-page{padding:14px}.pi-page-header{flex-direction:column}.pi-page-header .pi-button{width:100%}.pi-authority{align-items:start}.pi-dialog,.pi-alert-dialog{border-radius:12px 12px 0 0;width:100vw;max-height:calc(100vh - 16px);animation:.18s ease-out pi-sheet-in;top:auto;bottom:0;left:0;transform:none}.pi-definition{grid-template-columns:1fr;gap:3px}.pi-form-grid{grid-template-columns:1fr}.pi-form-grid .pi-field:nth-child(4){grid-column:auto}.pi-definition>span:last-child{text-align:left}.pi-drawer-actions{flex-direction:column}.pi-drawer-actions .pi-button{width:100%;min-height:44px}.pi-role-editor-grid,.pi-role-facts{grid-template-columns:1fr}.pi-role-editor-grid .pi-field:nth-child(3),.pi-role-editor-grid .pi-field:last-child{grid-column:auto}.pi-policy-section>header,.pi-role-impact-preview>header{flex-direction:column;align-items:stretch}.pi-policy-section>header .pi-button,.pi-role-impact-preview>header .pi-button{width:100%}.pi-sso-section-heading{flex-direction:column}.pi-sso-section-heading .pi-button{width:100%}.pi-sso-tabs{overflow-x:auto}.pi-sso-tabs .pi-button{flex:none;width:auto}.pi-detail-grid,.pi-sso-mapping-row{grid-template-columns:1fr}.pi-stepper span{flex-direction:column;align-items:start}}@keyframes pi-sheet-in{0%{opacity:0;transform:translateY(18px)}}@media(prefers-reduced-motion:reduce){.pi-overlay,.pi-dialog,.pi-alert-dialog,.pi-drawer,.pi-spinner{animation:none}.pi-button,.pi-input,.pi-select,.pi-textarea{transition:none}}";
var y = Up();
const Lx = /* @__PURE__ */ CC(y), tl = /* @__PURE__ */ _C({
  __proto__: null,
  default: Lx
}, [y]);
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
function pa(n, a) {
  return typeof n == "function" ? n(a) : n;
}
function pn(n, a) {
  return (r) => {
    a.setState((o) => ({
      ...o,
      [n]: pa(r, o[n])
    }));
  };
}
function Pc(n) {
  return n instanceof Function;
}
function MC(n) {
  return Array.isArray(n) && n.every((a) => typeof a == "number");
}
function kC(n, a) {
  const r = [], o = (d) => {
    d.forEach((f) => {
      r.push(f);
      const g = a(f);
      g != null && g.length && o(g);
    });
  };
  return o(n), r;
}
function _e(n, a, r) {
  let o = [], d;
  return (f) => {
    let g;
    r.key && r.debug && (g = Date.now());
    const h = n(f);
    if (!(h.length !== o.length || h.some((_, x) => o[x] !== _)))
      return d;
    o = h;
    let b;
    if (r.key && r.debug && (b = Date.now()), d = a(...h), r == null || r.onChange == null || r.onChange(d), r.key && r.debug && r != null && r.debug()) {
      const _ = Math.round((Date.now() - g) * 100) / 100, x = Math.round((Date.now() - b) * 100) / 100, j = x / 16, E = (N, w) => {
        for (N = String(N); N.length < w; )
          N = " " + N;
        return N;
      };
      console.info(`%c⏱ ${E(x, 5)} /${E(_, 5)} ms`, `
            font-size: .6rem;
            font-weight: bold;
            color: hsl(${Math.max(0, Math.min(120 - 120 * j, 120))}deg 100% 31%);`, r == null ? void 0 : r.key);
    }
    return d;
  };
}
function Ce(n, a, r, o) {
  return {
    debug: () => {
      var d;
      return (d = n == null ? void 0 : n.debugAll) != null ? d : n[a];
    },
    key: !1,
    onChange: o
  };
}
function HC(n, a, r, o) {
  const d = () => {
    var g;
    return (g = f.getValue()) != null ? g : n.options.renderFallbackValue;
  }, f = {
    id: `${a.id}_${r.id}`,
    row: a,
    column: r,
    getValue: () => a.getValue(o),
    renderValue: d,
    getContext: _e(() => [n, r, a, f], (g, h, m, b) => ({
      table: g,
      column: h,
      row: m,
      cell: b,
      getValue: b.getValue,
      renderValue: b.renderValue
    }), Ce(n.options, "debugCells"))
  };
  return n._features.forEach((g) => {
    g.createCell == null || g.createCell(f, r, a, n);
  }, {}), f;
}
function UC(n, a, r, o) {
  var d, f;
  const h = {
    ...n._getDefaultColumnDef(),
    ...a
  }, m = h.accessorKey;
  let b = (d = (f = h.id) != null ? f : m ? typeof String.prototype.replaceAll == "function" ? m.replaceAll(".", "_") : m.replace(/\./g, "_") : void 0) != null ? d : typeof h.header == "string" ? h.header : void 0, _;
  if (h.accessorFn ? _ = h.accessorFn : m && (m.includes(".") ? _ = (j) => {
    let E = j;
    for (const w of m.split(".")) {
      var N;
      E = (N = E) == null ? void 0 : N[w];
    }
    return E;
  } : _ = (j) => j[h.accessorKey]), !b)
    throw new Error();
  let x = {
    id: `${String(b)}`,
    accessorFn: _,
    parent: o,
    depth: r,
    columnDef: h,
    columns: [],
    getFlatColumns: _e(() => [!0], () => {
      var j;
      return [x, ...(j = x.columns) == null ? void 0 : j.flatMap((E) => E.getFlatColumns())];
    }, Ce(n.options, "debugColumns")),
    getLeafColumns: _e(() => [n._getOrderColumnsFn()], (j) => {
      var E;
      if ((E = x.columns) != null && E.length) {
        let N = x.columns.flatMap((w) => w.getLeafColumns());
        return j(N);
      }
      return [x];
    }, Ce(n.options, "debugColumns"))
  };
  for (const j of n._features)
    j.createColumn == null || j.createColumn(x, n);
  return x;
}
const It = "debugHeaders";
function Pv(n, a, r) {
  var o;
  let f = {
    id: (o = r.id) != null ? o : a.id,
    column: a,
    index: r.index,
    isPlaceholder: !!r.isPlaceholder,
    placeholderId: r.placeholderId,
    depth: r.depth,
    subHeaders: [],
    colSpan: 0,
    rowSpan: 0,
    headerGroup: null,
    getLeafHeaders: () => {
      const g = [], h = (m) => {
        m.subHeaders && m.subHeaders.length && m.subHeaders.map(h), g.push(m);
      };
      return h(f), g;
    },
    getContext: () => ({
      table: n,
      header: f,
      column: a
    })
  };
  return n._features.forEach((g) => {
    g.createHeader == null || g.createHeader(f, n);
  }), f;
}
const LC = {
  createTable: (n) => {
    n.getHeaderGroups = _e(() => [n.getAllColumns(), n.getVisibleLeafColumns(), n.getState().columnPinning.left, n.getState().columnPinning.right], (a, r, o, d) => {
      var f, g;
      const h = (f = o == null ? void 0 : o.map((x) => r.find((j) => j.id === x)).filter(Boolean)) != null ? f : [], m = (g = d == null ? void 0 : d.map((x) => r.find((j) => j.id === x)).filter(Boolean)) != null ? g : [], b = r.filter((x) => !(o != null && o.includes(x.id)) && !(d != null && d.includes(x.id)));
      return dc(a, [...h, ...b, ...m], n);
    }, Ce(n.options, It)), n.getCenterHeaderGroups = _e(() => [n.getAllColumns(), n.getVisibleLeafColumns(), n.getState().columnPinning.left, n.getState().columnPinning.right], (a, r, o, d) => (r = r.filter((f) => !(o != null && o.includes(f.id)) && !(d != null && d.includes(f.id))), dc(a, r, n, "center")), Ce(n.options, It)), n.getLeftHeaderGroups = _e(() => [n.getAllColumns(), n.getVisibleLeafColumns(), n.getState().columnPinning.left], (a, r, o) => {
      var d;
      const f = (d = o == null ? void 0 : o.map((g) => r.find((h) => h.id === g)).filter(Boolean)) != null ? d : [];
      return dc(a, f, n, "left");
    }, Ce(n.options, It)), n.getRightHeaderGroups = _e(() => [n.getAllColumns(), n.getVisibleLeafColumns(), n.getState().columnPinning.right], (a, r, o) => {
      var d;
      const f = (d = o == null ? void 0 : o.map((g) => r.find((h) => h.id === g)).filter(Boolean)) != null ? d : [];
      return dc(a, f, n, "right");
    }, Ce(n.options, It)), n.getFooterGroups = _e(() => [n.getHeaderGroups()], (a) => [...a].reverse(), Ce(n.options, It)), n.getLeftFooterGroups = _e(() => [n.getLeftHeaderGroups()], (a) => [...a].reverse(), Ce(n.options, It)), n.getCenterFooterGroups = _e(() => [n.getCenterHeaderGroups()], (a) => [...a].reverse(), Ce(n.options, It)), n.getRightFooterGroups = _e(() => [n.getRightHeaderGroups()], (a) => [...a].reverse(), Ce(n.options, It)), n.getFlatHeaders = _e(() => [n.getHeaderGroups()], (a) => a.map((r) => r.headers).flat(), Ce(n.options, It)), n.getLeftFlatHeaders = _e(() => [n.getLeftHeaderGroups()], (a) => a.map((r) => r.headers).flat(), Ce(n.options, It)), n.getCenterFlatHeaders = _e(() => [n.getCenterHeaderGroups()], (a) => a.map((r) => r.headers).flat(), Ce(n.options, It)), n.getRightFlatHeaders = _e(() => [n.getRightHeaderGroups()], (a) => a.map((r) => r.headers).flat(), Ce(n.options, It)), n.getCenterLeafHeaders = _e(() => [n.getCenterFlatHeaders()], (a) => a.filter((r) => {
      var o;
      return !((o = r.subHeaders) != null && o.length);
    }), Ce(n.options, It)), n.getLeftLeafHeaders = _e(() => [n.getLeftFlatHeaders()], (a) => a.filter((r) => {
      var o;
      return !((o = r.subHeaders) != null && o.length);
    }), Ce(n.options, It)), n.getRightLeafHeaders = _e(() => [n.getRightFlatHeaders()], (a) => a.filter((r) => {
      var o;
      return !((o = r.subHeaders) != null && o.length);
    }), Ce(n.options, It)), n.getLeafHeaders = _e(() => [n.getLeftHeaderGroups(), n.getCenterHeaderGroups(), n.getRightHeaderGroups()], (a, r, o) => {
      var d, f, g, h, m, b;
      return [...(d = (f = a[0]) == null ? void 0 : f.headers) != null ? d : [], ...(g = (h = r[0]) == null ? void 0 : h.headers) != null ? g : [], ...(m = (b = o[0]) == null ? void 0 : b.headers) != null ? m : []].map((_) => _.getLeafHeaders()).flat();
    }, Ce(n.options, It));
  }
};
function dc(n, a, r, o) {
  var d, f;
  let g = 0;
  const h = function(j, E) {
    E === void 0 && (E = 1), g = Math.max(g, E), j.filter((N) => N.getIsVisible()).forEach((N) => {
      var w;
      (w = N.columns) != null && w.length && h(N.columns, E + 1);
    }, 0);
  };
  h(n);
  let m = [];
  const b = (j, E) => {
    const N = {
      depth: E,
      id: [o, `${E}`].filter(Boolean).join("_"),
      headers: []
    }, w = [];
    j.forEach((k) => {
      const T = [...w].reverse()[0], I = k.column.depth === N.depth;
      let M, W = !1;
      if (I && k.column.parent ? M = k.column.parent : (M = k.column, W = !0), T && (T == null ? void 0 : T.column) === M)
        T.subHeaders.push(k);
      else {
        const A = Pv(r, M, {
          id: [o, E, M.id, k == null ? void 0 : k.id].filter(Boolean).join("_"),
          isPlaceholder: W,
          placeholderId: W ? `${w.filter((V) => V.column === M).length}` : void 0,
          depth: E,
          index: w.length
        });
        A.subHeaders.push(k), w.push(A);
      }
      N.headers.push(k), k.headerGroup = N;
    }), m.push(N), E > 0 && b(w, E - 1);
  }, _ = a.map((j, E) => Pv(r, j, {
    depth: g,
    index: E
  }));
  b(_, g - 1), m.reverse();
  const x = (j) => j.filter((N) => N.column.getIsVisible()).map((N) => {
    let w = 0, k = 0, T = [0];
    N.subHeaders && N.subHeaders.length ? (T = [], x(N.subHeaders).forEach((M) => {
      let {
        colSpan: W,
        rowSpan: A
      } = M;
      w += W, T.push(A);
    })) : w = 1;
    const I = Math.min(...T);
    return k = k + I, N.colSpan = w, N.rowSpan = k, {
      colSpan: w,
      rowSpan: k
    };
  });
  return x((d = (f = m[0]) == null ? void 0 : f.headers) != null ? d : []), m;
}
const IC = (n, a, r, o, d, f, g) => {
  let h = {
    id: a,
    index: o,
    original: r,
    depth: d,
    parentId: g,
    _valuesCache: {},
    _uniqueValuesCache: {},
    getValue: (m) => {
      if (h._valuesCache.hasOwnProperty(m))
        return h._valuesCache[m];
      const b = n.getColumn(m);
      if (b != null && b.accessorFn)
        return h._valuesCache[m] = b.accessorFn(h.original, o), h._valuesCache[m];
    },
    getUniqueValues: (m) => {
      if (h._uniqueValuesCache.hasOwnProperty(m))
        return h._uniqueValuesCache[m];
      const b = n.getColumn(m);
      if (b != null && b.accessorFn)
        return b.columnDef.getUniqueValues ? (h._uniqueValuesCache[m] = b.columnDef.getUniqueValues(h.original, o), h._uniqueValuesCache[m]) : (h._uniqueValuesCache[m] = [h.getValue(m)], h._uniqueValuesCache[m]);
    },
    renderValue: (m) => {
      var b;
      return (b = h.getValue(m)) != null ? b : n.options.renderFallbackValue;
    },
    subRows: [],
    getLeafRows: () => kC(h.subRows, (m) => m.subRows),
    getParentRow: () => h.parentId ? n.getRow(h.parentId, !0) : void 0,
    getParentRows: () => {
      let m = [], b = h;
      for (; ; ) {
        const _ = b.getParentRow();
        if (!_) break;
        m.push(_), b = _;
      }
      return m.reverse();
    },
    getAllCells: _e(() => [n.getAllLeafColumns()], (m) => m.map((b) => HC(n, h, b, b.id)), Ce(n.options, "debugRows")),
    _getAllCellsByColumnId: _e(() => [h.getAllCells()], (m) => m.reduce((b, _) => (b[_.column.id] = _, b), {}), Ce(n.options, "debugRows"))
  };
  for (let m = 0; m < n._features.length; m++) {
    const b = n._features[m];
    b == null || b.createRow == null || b.createRow(h, n);
  }
  return h;
}, BC = {
  createColumn: (n, a) => {
    n._getFacetedRowModel = a.options.getFacetedRowModel && a.options.getFacetedRowModel(a, n.id), n.getFacetedRowModel = () => n._getFacetedRowModel ? n._getFacetedRowModel() : a.getPreFilteredRowModel(), n._getFacetedUniqueValues = a.options.getFacetedUniqueValues && a.options.getFacetedUniqueValues(a, n.id), n.getFacetedUniqueValues = () => n._getFacetedUniqueValues ? n._getFacetedUniqueValues() : /* @__PURE__ */ new Map(), n._getFacetedMinMaxValues = a.options.getFacetedMinMaxValues && a.options.getFacetedMinMaxValues(a, n.id), n.getFacetedMinMaxValues = () => {
      if (n._getFacetedMinMaxValues)
        return n._getFacetedMinMaxValues();
    };
  }
}, Ix = (n, a, r) => {
  var o, d;
  const f = r == null || (o = r.toString()) == null ? void 0 : o.toLowerCase();
  return !!(!((d = n.getValue(a)) == null || (d = d.toString()) == null || (d = d.toLowerCase()) == null) && d.includes(f));
};
Ix.autoRemove = (n) => Bn(n);
const Bx = (n, a, r) => {
  var o;
  return !!(!((o = n.getValue(a)) == null || (o = o.toString()) == null) && o.includes(r));
};
Bx.autoRemove = (n) => Bn(n);
const Px = (n, a, r) => {
  var o;
  return ((o = n.getValue(a)) == null || (o = o.toString()) == null ? void 0 : o.toLowerCase()) === (r == null ? void 0 : r.toLowerCase());
};
Px.autoRemove = (n) => Bn(n);
const Vx = (n, a, r) => {
  var o;
  return (o = n.getValue(a)) == null ? void 0 : o.includes(r);
};
Vx.autoRemove = (n) => Bn(n);
const qx = (n, a, r) => !r.some((o) => {
  var d;
  return !((d = n.getValue(a)) != null && d.includes(o));
});
qx.autoRemove = (n) => Bn(n) || !(n != null && n.length);
const Fx = (n, a, r) => r.some((o) => {
  var d;
  return (d = n.getValue(a)) == null ? void 0 : d.includes(o);
});
Fx.autoRemove = (n) => Bn(n) || !(n != null && n.length);
const Gx = (n, a, r) => n.getValue(a) === r;
Gx.autoRemove = (n) => Bn(n);
const Kx = (n, a, r) => n.getValue(a) == r;
Kx.autoRemove = (n) => Bn(n);
const Lp = (n, a, r) => {
  let [o, d] = r;
  const f = n.getValue(a);
  return f >= o && f <= d;
};
Lp.resolveFilterValue = (n) => {
  let [a, r] = n, o = typeof a != "number" ? parseFloat(a) : a, d = typeof r != "number" ? parseFloat(r) : r, f = a === null || Number.isNaN(o) ? -1 / 0 : o, g = r === null || Number.isNaN(d) ? 1 / 0 : d;
  if (f > g) {
    const h = f;
    f = g, g = h;
  }
  return [f, g];
};
Lp.autoRemove = (n) => Bn(n) || Bn(n[0]) && Bn(n[1]);
const wi = {
  includesString: Ix,
  includesStringSensitive: Bx,
  equalsString: Px,
  arrIncludes: Vx,
  arrIncludesAll: qx,
  arrIncludesSome: Fx,
  equals: Gx,
  weakEquals: Kx,
  inNumberRange: Lp
};
function Bn(n) {
  return n == null || n === "";
}
const PC = {
  getDefaultColumnDef: () => ({
    filterFn: "auto"
  }),
  getInitialState: (n) => ({
    columnFilters: [],
    ...n
  }),
  getDefaultOptions: (n) => ({
    onColumnFiltersChange: pn("columnFilters", n),
    filterFromLeafRows: !1,
    maxLeafRowFilterDepth: 100
  }),
  createColumn: (n, a) => {
    n.getAutoFilterFn = () => {
      const r = a.getCoreRowModel().flatRows[0], o = r == null ? void 0 : r.getValue(n.id);
      return typeof o == "string" ? wi.includesString : typeof o == "number" ? wi.inNumberRange : typeof o == "boolean" || o !== null && typeof o == "object" ? wi.equals : Array.isArray(o) ? wi.arrIncludes : wi.weakEquals;
    }, n.getFilterFn = () => {
      var r, o;
      return Pc(n.columnDef.filterFn) ? n.columnDef.filterFn : n.columnDef.filterFn === "auto" ? n.getAutoFilterFn() : (
        // @ts-ignore
        (r = (o = a.options.filterFns) == null ? void 0 : o[n.columnDef.filterFn]) != null ? r : wi[n.columnDef.filterFn]
      );
    }, n.getCanFilter = () => {
      var r, o, d;
      return ((r = n.columnDef.enableColumnFilter) != null ? r : !0) && ((o = a.options.enableColumnFilters) != null ? o : !0) && ((d = a.options.enableFilters) != null ? d : !0) && !!n.accessorFn;
    }, n.getIsFiltered = () => n.getFilterIndex() > -1, n.getFilterValue = () => {
      var r;
      return (r = a.getState().columnFilters) == null || (r = r.find((o) => o.id === n.id)) == null ? void 0 : r.value;
    }, n.getFilterIndex = () => {
      var r, o;
      return (r = (o = a.getState().columnFilters) == null ? void 0 : o.findIndex((d) => d.id === n.id)) != null ? r : -1;
    }, n.setFilterValue = (r) => {
      a.setColumnFilters((o) => {
        const d = n.getFilterFn(), f = o == null ? void 0 : o.find((_) => _.id === n.id), g = pa(r, f ? f.value : void 0);
        if (Vv(d, g, n)) {
          var h;
          return (h = o == null ? void 0 : o.filter((_) => _.id !== n.id)) != null ? h : [];
        }
        const m = {
          id: n.id,
          value: g
        };
        if (f) {
          var b;
          return (b = o == null ? void 0 : o.map((_) => _.id === n.id ? m : _)) != null ? b : [];
        }
        return o != null && o.length ? [...o, m] : [m];
      });
    };
  },
  createRow: (n, a) => {
    n.columnFilters = {}, n.columnFiltersMeta = {};
  },
  createTable: (n) => {
    n.setColumnFilters = (a) => {
      const r = n.getAllLeafColumns(), o = (d) => {
        var f;
        return (f = pa(a, d)) == null ? void 0 : f.filter((g) => {
          const h = r.find((m) => m.id === g.id);
          if (h) {
            const m = h.getFilterFn();
            if (Vv(m, g.value, h))
              return !1;
          }
          return !0;
        });
      };
      n.options.onColumnFiltersChange == null || n.options.onColumnFiltersChange(o);
    }, n.resetColumnFilters = (a) => {
      var r, o;
      n.setColumnFilters(a ? [] : (r = (o = n.initialState) == null ? void 0 : o.columnFilters) != null ? r : []);
    }, n.getPreFilteredRowModel = () => n.getCoreRowModel(), n.getFilteredRowModel = () => (!n._getFilteredRowModel && n.options.getFilteredRowModel && (n._getFilteredRowModel = n.options.getFilteredRowModel(n)), n.options.manualFiltering || !n._getFilteredRowModel ? n.getPreFilteredRowModel() : n._getFilteredRowModel());
  }
};
function Vv(n, a, r) {
  return (n && n.autoRemove ? n.autoRemove(a, r) : !1) || typeof a > "u" || typeof a == "string" && !a;
}
const VC = (n, a, r) => r.reduce((o, d) => {
  const f = d.getValue(n);
  return o + (typeof f == "number" ? f : 0);
}, 0), qC = (n, a, r) => {
  let o;
  return r.forEach((d) => {
    const f = d.getValue(n);
    f != null && (o > f || o === void 0 && f >= f) && (o = f);
  }), o;
}, FC = (n, a, r) => {
  let o;
  return r.forEach((d) => {
    const f = d.getValue(n);
    f != null && (o < f || o === void 0 && f >= f) && (o = f);
  }), o;
}, GC = (n, a, r) => {
  let o, d;
  return r.forEach((f) => {
    const g = f.getValue(n);
    g != null && (o === void 0 ? g >= g && (o = d = g) : (o > g && (o = g), d < g && (d = g)));
  }), [o, d];
}, KC = (n, a) => {
  let r = 0, o = 0;
  if (a.forEach((d) => {
    let f = d.getValue(n);
    f != null && (f = +f) >= f && (++r, o += f);
  }), r) return o / r;
}, $C = (n, a) => {
  if (!a.length)
    return;
  const r = a.map((f) => f.getValue(n));
  if (!MC(r))
    return;
  if (r.length === 1)
    return r[0];
  const o = Math.floor(r.length / 2), d = r.sort((f, g) => f - g);
  return r.length % 2 !== 0 ? d[o] : (d[o - 1] + d[o]) / 2;
}, YC = (n, a) => Array.from(new Set(a.map((r) => r.getValue(n))).values()), XC = (n, a) => new Set(a.map((r) => r.getValue(n))).size, ZC = (n, a) => a.length, kf = {
  sum: VC,
  min: qC,
  max: FC,
  extent: GC,
  mean: KC,
  median: $C,
  unique: YC,
  uniqueCount: XC,
  count: ZC
}, QC = {
  getDefaultColumnDef: () => ({
    aggregatedCell: (n) => {
      var a, r;
      return (a = (r = n.getValue()) == null || r.toString == null ? void 0 : r.toString()) != null ? a : null;
    },
    aggregationFn: "auto"
  }),
  getInitialState: (n) => ({
    grouping: [],
    ...n
  }),
  getDefaultOptions: (n) => ({
    onGroupingChange: pn("grouping", n),
    groupedColumnMode: "reorder"
  }),
  createColumn: (n, a) => {
    n.toggleGrouping = () => {
      a.setGrouping((r) => r != null && r.includes(n.id) ? r.filter((o) => o !== n.id) : [...r ?? [], n.id]);
    }, n.getCanGroup = () => {
      var r, o;
      return ((r = n.columnDef.enableGrouping) != null ? r : !0) && ((o = a.options.enableGrouping) != null ? o : !0) && (!!n.accessorFn || !!n.columnDef.getGroupingValue);
    }, n.getIsGrouped = () => {
      var r;
      return (r = a.getState().grouping) == null ? void 0 : r.includes(n.id);
    }, n.getGroupedIndex = () => {
      var r;
      return (r = a.getState().grouping) == null ? void 0 : r.indexOf(n.id);
    }, n.getToggleGroupingHandler = () => {
      const r = n.getCanGroup();
      return () => {
        r && n.toggleGrouping();
      };
    }, n.getAutoAggregationFn = () => {
      const r = a.getCoreRowModel().flatRows[0], o = r == null ? void 0 : r.getValue(n.id);
      if (typeof o == "number")
        return kf.sum;
      if (Object.prototype.toString.call(o) === "[object Date]")
        return kf.extent;
    }, n.getAggregationFn = () => {
      var r, o;
      if (!n)
        throw new Error();
      return Pc(n.columnDef.aggregationFn) ? n.columnDef.aggregationFn : n.columnDef.aggregationFn === "auto" ? n.getAutoAggregationFn() : (r = (o = a.options.aggregationFns) == null ? void 0 : o[n.columnDef.aggregationFn]) != null ? r : kf[n.columnDef.aggregationFn];
    };
  },
  createTable: (n) => {
    n.setGrouping = (a) => n.options.onGroupingChange == null ? void 0 : n.options.onGroupingChange(a), n.resetGrouping = (a) => {
      var r, o;
      n.setGrouping(a ? [] : (r = (o = n.initialState) == null ? void 0 : o.grouping) != null ? r : []);
    }, n.getPreGroupedRowModel = () => n.getFilteredRowModel(), n.getGroupedRowModel = () => (!n._getGroupedRowModel && n.options.getGroupedRowModel && (n._getGroupedRowModel = n.options.getGroupedRowModel(n)), n.options.manualGrouping || !n._getGroupedRowModel ? n.getPreGroupedRowModel() : n._getGroupedRowModel());
  },
  createRow: (n, a) => {
    n.getIsGrouped = () => !!n.groupingColumnId, n.getGroupingValue = (r) => {
      if (n._groupingValuesCache.hasOwnProperty(r))
        return n._groupingValuesCache[r];
      const o = a.getColumn(r);
      return o != null && o.columnDef.getGroupingValue ? (n._groupingValuesCache[r] = o.columnDef.getGroupingValue(n.original), n._groupingValuesCache[r]) : n.getValue(r);
    }, n._groupingValuesCache = {};
  },
  createCell: (n, a, r, o) => {
    n.getIsGrouped = () => a.getIsGrouped() && a.id === r.groupingColumnId, n.getIsPlaceholder = () => !n.getIsGrouped() && a.getIsGrouped(), n.getIsAggregated = () => {
      var d;
      return !n.getIsGrouped() && !n.getIsPlaceholder() && !!((d = r.subRows) != null && d.length);
    };
  }
};
function JC(n, a, r) {
  if (!(a != null && a.length) || !r)
    return n;
  const o = n.filter((f) => !a.includes(f.id));
  return r === "remove" ? o : [...a.map((f) => n.find((g) => g.id === f)).filter(Boolean), ...o];
}
const WC = {
  getInitialState: (n) => ({
    columnOrder: [],
    ...n
  }),
  getDefaultOptions: (n) => ({
    onColumnOrderChange: pn("columnOrder", n)
  }),
  createColumn: (n, a) => {
    n.getIndex = _e((r) => [To(a, r)], (r) => r.findIndex((o) => o.id === n.id), Ce(a.options, "debugColumns")), n.getIsFirstColumn = (r) => {
      var o;
      return ((o = To(a, r)[0]) == null ? void 0 : o.id) === n.id;
    }, n.getIsLastColumn = (r) => {
      var o;
      const d = To(a, r);
      return ((o = d[d.length - 1]) == null ? void 0 : o.id) === n.id;
    };
  },
  createTable: (n) => {
    n.setColumnOrder = (a) => n.options.onColumnOrderChange == null ? void 0 : n.options.onColumnOrderChange(a), n.resetColumnOrder = (a) => {
      var r;
      n.setColumnOrder(a ? [] : (r = n.initialState.columnOrder) != null ? r : []);
    }, n._getOrderColumnsFn = _e(() => [n.getState().columnOrder, n.getState().grouping, n.options.groupedColumnMode], (a, r, o) => (d) => {
      let f = [];
      if (!(a != null && a.length))
        f = d;
      else {
        const g = [...a], h = [...d];
        for (; h.length && g.length; ) {
          const m = g.shift(), b = h.findIndex((_) => _.id === m);
          b > -1 && f.push(h.splice(b, 1)[0]);
        }
        f = [...f, ...h];
      }
      return JC(f, r, o);
    }, Ce(n.options, "debugTable"));
  }
}, Hf = () => ({
  left: [],
  right: []
}), e1 = {
  getInitialState: (n) => ({
    columnPinning: Hf(),
    ...n
  }),
  getDefaultOptions: (n) => ({
    onColumnPinningChange: pn("columnPinning", n)
  }),
  createColumn: (n, a) => {
    n.pin = (r) => {
      const o = n.getLeafColumns().map((d) => d.id).filter(Boolean);
      a.setColumnPinning((d) => {
        var f, g;
        if (r === "right") {
          var h, m;
          return {
            left: ((h = d == null ? void 0 : d.left) != null ? h : []).filter((x) => !(o != null && o.includes(x))),
            right: [...((m = d == null ? void 0 : d.right) != null ? m : []).filter((x) => !(o != null && o.includes(x))), ...o]
          };
        }
        if (r === "left") {
          var b, _;
          return {
            left: [...((b = d == null ? void 0 : d.left) != null ? b : []).filter((x) => !(o != null && o.includes(x))), ...o],
            right: ((_ = d == null ? void 0 : d.right) != null ? _ : []).filter((x) => !(o != null && o.includes(x)))
          };
        }
        return {
          left: ((f = d == null ? void 0 : d.left) != null ? f : []).filter((x) => !(o != null && o.includes(x))),
          right: ((g = d == null ? void 0 : d.right) != null ? g : []).filter((x) => !(o != null && o.includes(x)))
        };
      });
    }, n.getCanPin = () => n.getLeafColumns().some((o) => {
      var d, f, g;
      return ((d = o.columnDef.enablePinning) != null ? d : !0) && ((f = (g = a.options.enableColumnPinning) != null ? g : a.options.enablePinning) != null ? f : !0);
    }), n.getIsPinned = () => {
      const r = n.getLeafColumns().map((h) => h.id), {
        left: o,
        right: d
      } = a.getState().columnPinning, f = r.some((h) => o == null ? void 0 : o.includes(h)), g = r.some((h) => d == null ? void 0 : d.includes(h));
      return f ? "left" : g ? "right" : !1;
    }, n.getPinnedIndex = () => {
      var r, o;
      const d = n.getIsPinned();
      return d ? (r = (o = a.getState().columnPinning) == null || (o = o[d]) == null ? void 0 : o.indexOf(n.id)) != null ? r : -1 : 0;
    };
  },
  createRow: (n, a) => {
    n.getCenterVisibleCells = _e(() => [n._getAllVisibleCells(), a.getState().columnPinning.left, a.getState().columnPinning.right], (r, o, d) => {
      const f = [...o ?? [], ...d ?? []];
      return r.filter((g) => !f.includes(g.column.id));
    }, Ce(a.options, "debugRows")), n.getLeftVisibleCells = _e(() => [n._getAllVisibleCells(), a.getState().columnPinning.left], (r, o) => (o ?? []).map((f) => r.find((g) => g.column.id === f)).filter(Boolean).map((f) => ({
      ...f,
      position: "left"
    })), Ce(a.options, "debugRows")), n.getRightVisibleCells = _e(() => [n._getAllVisibleCells(), a.getState().columnPinning.right], (r, o) => (o ?? []).map((f) => r.find((g) => g.column.id === f)).filter(Boolean).map((f) => ({
      ...f,
      position: "right"
    })), Ce(a.options, "debugRows"));
  },
  createTable: (n) => {
    n.setColumnPinning = (a) => n.options.onColumnPinningChange == null ? void 0 : n.options.onColumnPinningChange(a), n.resetColumnPinning = (a) => {
      var r, o;
      return n.setColumnPinning(a ? Hf() : (r = (o = n.initialState) == null ? void 0 : o.columnPinning) != null ? r : Hf());
    }, n.getIsSomeColumnsPinned = (a) => {
      var r;
      const o = n.getState().columnPinning;
      if (!a) {
        var d, f;
        return !!((d = o.left) != null && d.length || (f = o.right) != null && f.length);
      }
      return !!((r = o[a]) != null && r.length);
    }, n.getLeftLeafColumns = _e(() => [n.getAllLeafColumns(), n.getState().columnPinning.left], (a, r) => (r ?? []).map((o) => a.find((d) => d.id === o)).filter(Boolean), Ce(n.options, "debugColumns")), n.getRightLeafColumns = _e(() => [n.getAllLeafColumns(), n.getState().columnPinning.right], (a, r) => (r ?? []).map((o) => a.find((d) => d.id === o)).filter(Boolean), Ce(n.options, "debugColumns")), n.getCenterLeafColumns = _e(() => [n.getAllLeafColumns(), n.getState().columnPinning.left, n.getState().columnPinning.right], (a, r, o) => {
      const d = [...r ?? [], ...o ?? []];
      return a.filter((f) => !d.includes(f.id));
    }, Ce(n.options, "debugColumns"));
  }
};
function t1(n) {
  return n || (typeof document < "u" ? document : null);
}
const fc = {
  size: 150,
  minSize: 20,
  maxSize: Number.MAX_SAFE_INTEGER
}, Uf = () => ({
  startOffset: null,
  startSize: null,
  deltaOffset: null,
  deltaPercentage: null,
  isResizingColumn: !1,
  columnSizingStart: []
}), n1 = {
  getDefaultColumnDef: () => fc,
  getInitialState: (n) => ({
    columnSizing: {},
    columnSizingInfo: Uf(),
    ...n
  }),
  getDefaultOptions: (n) => ({
    columnResizeMode: "onEnd",
    columnResizeDirection: "ltr",
    onColumnSizingChange: pn("columnSizing", n),
    onColumnSizingInfoChange: pn("columnSizingInfo", n)
  }),
  createColumn: (n, a) => {
    n.getSize = () => {
      var r, o, d;
      const f = a.getState().columnSizing[n.id];
      return Math.min(Math.max((r = n.columnDef.minSize) != null ? r : fc.minSize, (o = f ?? n.columnDef.size) != null ? o : fc.size), (d = n.columnDef.maxSize) != null ? d : fc.maxSize);
    }, n.getStart = _e((r) => [r, To(a, r), a.getState().columnSizing], (r, o) => o.slice(0, n.getIndex(r)).reduce((d, f) => d + f.getSize(), 0), Ce(a.options, "debugColumns")), n.getAfter = _e((r) => [r, To(a, r), a.getState().columnSizing], (r, o) => o.slice(n.getIndex(r) + 1).reduce((d, f) => d + f.getSize(), 0), Ce(a.options, "debugColumns")), n.resetSize = () => {
      a.setColumnSizing((r) => {
        let {
          [n.id]: o,
          ...d
        } = r;
        return d;
      });
    }, n.getCanResize = () => {
      var r, o;
      return ((r = n.columnDef.enableResizing) != null ? r : !0) && ((o = a.options.enableColumnResizing) != null ? o : !0);
    }, n.getIsResizing = () => a.getState().columnSizingInfo.isResizingColumn === n.id;
  },
  createHeader: (n, a) => {
    n.getSize = () => {
      let r = 0;
      const o = (d) => {
        if (d.subHeaders.length)
          d.subHeaders.forEach(o);
        else {
          var f;
          r += (f = d.column.getSize()) != null ? f : 0;
        }
      };
      return o(n), r;
    }, n.getStart = () => {
      if (n.index > 0) {
        const r = n.headerGroup.headers[n.index - 1];
        return r.getStart() + r.getSize();
      }
      return 0;
    }, n.getResizeHandler = (r) => {
      const o = a.getColumn(n.column.id), d = o == null ? void 0 : o.getCanResize();
      return (f) => {
        if (!o || !d || (f.persist == null || f.persist(), Lf(f) && f.touches && f.touches.length > 1))
          return;
        const g = n.getSize(), h = n ? n.getLeafHeaders().map((T) => [T.column.id, T.column.getSize()]) : [[o.id, o.getSize()]], m = Lf(f) ? Math.round(f.touches[0].clientX) : f.clientX, b = {}, _ = (T, I) => {
          typeof I == "number" && (a.setColumnSizingInfo((M) => {
            var W, A;
            const V = a.options.columnResizeDirection === "rtl" ? -1 : 1, P = (I - ((W = M == null ? void 0 : M.startOffset) != null ? W : 0)) * V, K = Math.max(P / ((A = M == null ? void 0 : M.startSize) != null ? A : 0), -0.999999);
            return M.columnSizingStart.forEach((le) => {
              let [fe, he] = le;
              b[fe] = Math.round(Math.max(he + he * K, 0) * 100) / 100;
            }), {
              ...M,
              deltaOffset: P,
              deltaPercentage: K
            };
          }), (a.options.columnResizeMode === "onChange" || T === "end") && a.setColumnSizing((M) => ({
            ...M,
            ...b
          })));
        }, x = (T) => _("move", T), j = (T) => {
          _("end", T), a.setColumnSizingInfo((I) => ({
            ...I,
            isResizingColumn: !1,
            startOffset: null,
            startSize: null,
            deltaOffset: null,
            deltaPercentage: null,
            columnSizingStart: []
          }));
        }, E = t1(r), N = {
          moveHandler: (T) => x(T.clientX),
          upHandler: (T) => {
            E == null || E.removeEventListener("mousemove", N.moveHandler), E == null || E.removeEventListener("mouseup", N.upHandler), j(T.clientX);
          }
        }, w = {
          moveHandler: (T) => (T.cancelable && (T.preventDefault(), T.stopPropagation()), x(T.touches[0].clientX), !1),
          upHandler: (T) => {
            var I;
            E == null || E.removeEventListener("touchmove", w.moveHandler), E == null || E.removeEventListener("touchend", w.upHandler), T.cancelable && (T.preventDefault(), T.stopPropagation()), j((I = T.touches[0]) == null ? void 0 : I.clientX);
          }
        }, k = i1() ? {
          passive: !1
        } : !1;
        Lf(f) ? (E == null || E.addEventListener("touchmove", w.moveHandler, k), E == null || E.addEventListener("touchend", w.upHandler, k)) : (E == null || E.addEventListener("mousemove", N.moveHandler, k), E == null || E.addEventListener("mouseup", N.upHandler, k)), a.setColumnSizingInfo((T) => ({
          ...T,
          startOffset: m,
          startSize: g,
          deltaOffset: 0,
          deltaPercentage: 0,
          columnSizingStart: h,
          isResizingColumn: o.id
        }));
      };
    };
  },
  createTable: (n) => {
    n.setColumnSizing = (a) => n.options.onColumnSizingChange == null ? void 0 : n.options.onColumnSizingChange(a), n.setColumnSizingInfo = (a) => n.options.onColumnSizingInfoChange == null ? void 0 : n.options.onColumnSizingInfoChange(a), n.resetColumnSizing = (a) => {
      var r;
      n.setColumnSizing(a ? {} : (r = n.initialState.columnSizing) != null ? r : {});
    }, n.resetHeaderSizeInfo = (a) => {
      var r;
      n.setColumnSizingInfo(a ? Uf() : (r = n.initialState.columnSizingInfo) != null ? r : Uf());
    }, n.getTotalSize = () => {
      var a, r;
      return (a = (r = n.getHeaderGroups()[0]) == null ? void 0 : r.headers.reduce((o, d) => o + d.getSize(), 0)) != null ? a : 0;
    }, n.getLeftTotalSize = () => {
      var a, r;
      return (a = (r = n.getLeftHeaderGroups()[0]) == null ? void 0 : r.headers.reduce((o, d) => o + d.getSize(), 0)) != null ? a : 0;
    }, n.getCenterTotalSize = () => {
      var a, r;
      return (a = (r = n.getCenterHeaderGroups()[0]) == null ? void 0 : r.headers.reduce((o, d) => o + d.getSize(), 0)) != null ? a : 0;
    }, n.getRightTotalSize = () => {
      var a, r;
      return (a = (r = n.getRightHeaderGroups()[0]) == null ? void 0 : r.headers.reduce((o, d) => o + d.getSize(), 0)) != null ? a : 0;
    };
  }
};
let pc = null;
function i1() {
  if (typeof pc == "boolean") return pc;
  let n = !1;
  try {
    const a = {
      get passive() {
        return n = !0, !1;
      }
    }, r = () => {
    };
    window.addEventListener("test", r, a), window.removeEventListener("test", r);
  } catch {
    n = !1;
  }
  return pc = n, pc;
}
function Lf(n) {
  return n.type === "touchstart";
}
const a1 = {
  getInitialState: (n) => ({
    columnVisibility: {},
    ...n
  }),
  getDefaultOptions: (n) => ({
    onColumnVisibilityChange: pn("columnVisibility", n)
  }),
  createColumn: (n, a) => {
    n.toggleVisibility = (r) => {
      n.getCanHide() && a.setColumnVisibility((o) => ({
        ...o,
        [n.id]: r ?? !n.getIsVisible()
      }));
    }, n.getIsVisible = () => {
      var r, o;
      const d = n.columns;
      return (r = d.length ? d.some((f) => f.getIsVisible()) : (o = a.getState().columnVisibility) == null ? void 0 : o[n.id]) != null ? r : !0;
    }, n.getCanHide = () => {
      var r, o;
      return ((r = n.columnDef.enableHiding) != null ? r : !0) && ((o = a.options.enableHiding) != null ? o : !0);
    }, n.getToggleVisibilityHandler = () => (r) => {
      n.toggleVisibility == null || n.toggleVisibility(r.target.checked);
    };
  },
  createRow: (n, a) => {
    n._getAllVisibleCells = _e(() => [n.getAllCells(), a.getState().columnVisibility], (r) => r.filter((o) => o.column.getIsVisible()), Ce(a.options, "debugRows")), n.getVisibleCells = _e(() => [n.getLeftVisibleCells(), n.getCenterVisibleCells(), n.getRightVisibleCells()], (r, o, d) => [...r, ...o, ...d], Ce(a.options, "debugRows"));
  },
  createTable: (n) => {
    const a = (r, o) => _e(() => [o(), o().filter((d) => d.getIsVisible()).map((d) => d.id).join("_")], (d) => d.filter((f) => f.getIsVisible == null ? void 0 : f.getIsVisible()), Ce(n.options, "debugColumns"));
    n.getVisibleFlatColumns = a("getVisibleFlatColumns", () => n.getAllFlatColumns()), n.getVisibleLeafColumns = a("getVisibleLeafColumns", () => n.getAllLeafColumns()), n.getLeftVisibleLeafColumns = a("getLeftVisibleLeafColumns", () => n.getLeftLeafColumns()), n.getRightVisibleLeafColumns = a("getRightVisibleLeafColumns", () => n.getRightLeafColumns()), n.getCenterVisibleLeafColumns = a("getCenterVisibleLeafColumns", () => n.getCenterLeafColumns()), n.setColumnVisibility = (r) => n.options.onColumnVisibilityChange == null ? void 0 : n.options.onColumnVisibilityChange(r), n.resetColumnVisibility = (r) => {
      var o;
      n.setColumnVisibility(r ? {} : (o = n.initialState.columnVisibility) != null ? o : {});
    }, n.toggleAllColumnsVisible = (r) => {
      var o;
      r = (o = r) != null ? o : !n.getIsAllColumnsVisible(), n.setColumnVisibility(n.getAllLeafColumns().reduce((d, f) => ({
        ...d,
        [f.id]: r || !(f.getCanHide != null && f.getCanHide())
      }), {}));
    }, n.getIsAllColumnsVisible = () => !n.getAllLeafColumns().some((r) => !(r.getIsVisible != null && r.getIsVisible())), n.getIsSomeColumnsVisible = () => n.getAllLeafColumns().some((r) => r.getIsVisible == null ? void 0 : r.getIsVisible()), n.getToggleAllColumnsVisibilityHandler = () => (r) => {
      var o;
      n.toggleAllColumnsVisible((o = r.target) == null ? void 0 : o.checked);
    };
  }
};
function To(n, a) {
  return a ? a === "center" ? n.getCenterVisibleLeafColumns() : a === "left" ? n.getLeftVisibleLeafColumns() : n.getRightVisibleLeafColumns() : n.getVisibleLeafColumns();
}
const l1 = {
  createTable: (n) => {
    n._getGlobalFacetedRowModel = n.options.getFacetedRowModel && n.options.getFacetedRowModel(n, "__global__"), n.getGlobalFacetedRowModel = () => n.options.manualFiltering || !n._getGlobalFacetedRowModel ? n.getPreFilteredRowModel() : n._getGlobalFacetedRowModel(), n._getGlobalFacetedUniqueValues = n.options.getFacetedUniqueValues && n.options.getFacetedUniqueValues(n, "__global__"), n.getGlobalFacetedUniqueValues = () => n._getGlobalFacetedUniqueValues ? n._getGlobalFacetedUniqueValues() : /* @__PURE__ */ new Map(), n._getGlobalFacetedMinMaxValues = n.options.getFacetedMinMaxValues && n.options.getFacetedMinMaxValues(n, "__global__"), n.getGlobalFacetedMinMaxValues = () => {
      if (n._getGlobalFacetedMinMaxValues)
        return n._getGlobalFacetedMinMaxValues();
    };
  }
}, r1 = {
  getInitialState: (n) => ({
    globalFilter: void 0,
    ...n
  }),
  getDefaultOptions: (n) => ({
    onGlobalFilterChange: pn("globalFilter", n),
    globalFilterFn: "auto",
    getColumnCanGlobalFilter: (a) => {
      var r;
      const o = (r = n.getCoreRowModel().flatRows[0]) == null || (r = r._getAllCellsByColumnId()[a.id]) == null ? void 0 : r.getValue();
      return typeof o == "string" || typeof o == "number";
    }
  }),
  createColumn: (n, a) => {
    n.getCanGlobalFilter = () => {
      var r, o, d, f;
      return ((r = n.columnDef.enableGlobalFilter) != null ? r : !0) && ((o = a.options.enableGlobalFilter) != null ? o : !0) && ((d = a.options.enableFilters) != null ? d : !0) && ((f = a.options.getColumnCanGlobalFilter == null ? void 0 : a.options.getColumnCanGlobalFilter(n)) != null ? f : !0) && !!n.accessorFn;
    };
  },
  createTable: (n) => {
    n.getGlobalAutoFilterFn = () => wi.includesString, n.getGlobalFilterFn = () => {
      var a, r;
      const {
        globalFilterFn: o
      } = n.options;
      return Pc(o) ? o : o === "auto" ? n.getGlobalAutoFilterFn() : (a = (r = n.options.filterFns) == null ? void 0 : r[o]) != null ? a : wi[o];
    }, n.setGlobalFilter = (a) => {
      n.options.onGlobalFilterChange == null || n.options.onGlobalFilterChange(a);
    }, n.resetGlobalFilter = (a) => {
      n.setGlobalFilter(a ? void 0 : n.initialState.globalFilter);
    };
  }
}, o1 = {
  getInitialState: (n) => ({
    expanded: {},
    ...n
  }),
  getDefaultOptions: (n) => ({
    onExpandedChange: pn("expanded", n),
    paginateExpandedRows: !0
  }),
  createTable: (n) => {
    let a = !1, r = !1;
    n._autoResetExpanded = () => {
      var o, d;
      if (!a) {
        n._queue(() => {
          a = !0;
        });
        return;
      }
      if ((o = (d = n.options.autoResetAll) != null ? d : n.options.autoResetExpanded) != null ? o : !n.options.manualExpanding) {
        if (r) return;
        r = !0, n._queue(() => {
          n.resetExpanded(), r = !1;
        });
      }
    }, n.setExpanded = (o) => n.options.onExpandedChange == null ? void 0 : n.options.onExpandedChange(o), n.toggleAllRowsExpanded = (o) => {
      o ?? !n.getIsAllRowsExpanded() ? n.setExpanded(!0) : n.setExpanded({});
    }, n.resetExpanded = (o) => {
      var d, f;
      n.setExpanded(o ? {} : (d = (f = n.initialState) == null ? void 0 : f.expanded) != null ? d : {});
    }, n.getCanSomeRowsExpand = () => n.getPrePaginationRowModel().flatRows.some((o) => o.getCanExpand()), n.getToggleAllRowsExpandedHandler = () => (o) => {
      o.persist == null || o.persist(), n.toggleAllRowsExpanded();
    }, n.getIsSomeRowsExpanded = () => {
      const o = n.getState().expanded;
      return o === !0 || Object.values(o).some(Boolean);
    }, n.getIsAllRowsExpanded = () => {
      const o = n.getState().expanded;
      return typeof o == "boolean" ? o === !0 : !(!Object.keys(o).length || n.getRowModel().flatRows.some((d) => !d.getIsExpanded()));
    }, n.getExpandedDepth = () => {
      let o = 0;
      return (n.getState().expanded === !0 ? Object.keys(n.getRowModel().rowsById) : Object.keys(n.getState().expanded)).forEach((f) => {
        const g = f.split(".");
        o = Math.max(o, g.length);
      }), o;
    }, n.getPreExpandedRowModel = () => n.getSortedRowModel(), n.getExpandedRowModel = () => (!n._getExpandedRowModel && n.options.getExpandedRowModel && (n._getExpandedRowModel = n.options.getExpandedRowModel(n)), n.options.manualExpanding || !n._getExpandedRowModel ? n.getPreExpandedRowModel() : n._getExpandedRowModel());
  },
  createRow: (n, a) => {
    n.toggleExpanded = (r) => {
      a.setExpanded((o) => {
        var d;
        const f = o === !0 ? !0 : !!(o != null && o[n.id]);
        let g = {};
        if (o === !0 ? Object.keys(a.getRowModel().rowsById).forEach((h) => {
          g[h] = !0;
        }) : g = o, r = (d = r) != null ? d : !f, !f && r)
          return {
            ...g,
            [n.id]: !0
          };
        if (f && !r) {
          const {
            [n.id]: h,
            ...m
          } = g;
          return m;
        }
        return o;
      });
    }, n.getIsExpanded = () => {
      var r;
      const o = a.getState().expanded;
      return !!((r = a.options.getIsRowExpanded == null ? void 0 : a.options.getIsRowExpanded(n)) != null ? r : o === !0 || o != null && o[n.id]);
    }, n.getCanExpand = () => {
      var r, o, d;
      return (r = a.options.getRowCanExpand == null ? void 0 : a.options.getRowCanExpand(n)) != null ? r : ((o = a.options.enableExpanding) != null ? o : !0) && !!((d = n.subRows) != null && d.length);
    }, n.getIsAllParentsExpanded = () => {
      let r = !0, o = n;
      for (; r && o.parentId; )
        o = a.getRow(o.parentId, !0), r = o.getIsExpanded();
      return r;
    }, n.getToggleExpandedHandler = () => {
      const r = n.getCanExpand();
      return () => {
        r && n.toggleExpanded();
      };
    };
  }
}, rp = 0, op = 10, If = () => ({
  pageIndex: rp,
  pageSize: op
}), s1 = {
  getInitialState: (n) => ({
    ...n,
    pagination: {
      ...If(),
      ...n == null ? void 0 : n.pagination
    }
  }),
  getDefaultOptions: (n) => ({
    onPaginationChange: pn("pagination", n)
  }),
  createTable: (n) => {
    let a = !1, r = !1;
    n._autoResetPageIndex = () => {
      var o, d;
      if (!a) {
        n._queue(() => {
          a = !0;
        });
        return;
      }
      if ((o = (d = n.options.autoResetAll) != null ? d : n.options.autoResetPageIndex) != null ? o : !n.options.manualPagination) {
        if (r) return;
        r = !0, n._queue(() => {
          n.resetPageIndex(), r = !1;
        });
      }
    }, n.setPagination = (o) => {
      const d = (f) => pa(o, f);
      return n.options.onPaginationChange == null ? void 0 : n.options.onPaginationChange(d);
    }, n.resetPagination = (o) => {
      var d;
      n.setPagination(o ? If() : (d = n.initialState.pagination) != null ? d : If());
    }, n.setPageIndex = (o) => {
      n.setPagination((d) => {
        let f = pa(o, d.pageIndex);
        const g = typeof n.options.pageCount > "u" || n.options.pageCount === -1 ? Number.MAX_SAFE_INTEGER : n.options.pageCount - 1;
        return f = Math.max(0, Math.min(f, g)), {
          ...d,
          pageIndex: f
        };
      });
    }, n.resetPageIndex = (o) => {
      var d, f;
      n.setPageIndex(o ? rp : (d = (f = n.initialState) == null || (f = f.pagination) == null ? void 0 : f.pageIndex) != null ? d : rp);
    }, n.resetPageSize = (o) => {
      var d, f;
      n.setPageSize(o ? op : (d = (f = n.initialState) == null || (f = f.pagination) == null ? void 0 : f.pageSize) != null ? d : op);
    }, n.setPageSize = (o) => {
      n.setPagination((d) => {
        const f = Math.max(1, pa(o, d.pageSize)), g = d.pageSize * d.pageIndex, h = Math.floor(g / f);
        return {
          ...d,
          pageIndex: h,
          pageSize: f
        };
      });
    }, n.setPageCount = (o) => n.setPagination((d) => {
      var f;
      let g = pa(o, (f = n.options.pageCount) != null ? f : -1);
      return typeof g == "number" && (g = Math.max(-1, g)), {
        ...d,
        pageCount: g
      };
    }), n.getPageOptions = _e(() => [n.getPageCount()], (o) => {
      let d = [];
      return o && o > 0 && (d = [...new Array(o)].fill(null).map((f, g) => g)), d;
    }, Ce(n.options, "debugTable")), n.getCanPreviousPage = () => n.getState().pagination.pageIndex > 0, n.getCanNextPage = () => {
      const {
        pageIndex: o
      } = n.getState().pagination, d = n.getPageCount();
      return d === -1 ? !0 : d === 0 ? !1 : o < d - 1;
    }, n.previousPage = () => n.setPageIndex((o) => o - 1), n.nextPage = () => n.setPageIndex((o) => o + 1), n.firstPage = () => n.setPageIndex(0), n.lastPage = () => n.setPageIndex(n.getPageCount() - 1), n.getPrePaginationRowModel = () => n.getExpandedRowModel(), n.getPaginationRowModel = () => (!n._getPaginationRowModel && n.options.getPaginationRowModel && (n._getPaginationRowModel = n.options.getPaginationRowModel(n)), n.options.manualPagination || !n._getPaginationRowModel ? n.getPrePaginationRowModel() : n._getPaginationRowModel()), n.getPageCount = () => {
      var o;
      return (o = n.options.pageCount) != null ? o : Math.ceil(n.getRowCount() / n.getState().pagination.pageSize);
    }, n.getRowCount = () => {
      var o;
      return (o = n.options.rowCount) != null ? o : n.getPrePaginationRowModel().rows.length;
    };
  }
}, Bf = () => ({
  top: [],
  bottom: []
}), c1 = {
  getInitialState: (n) => ({
    rowPinning: Bf(),
    ...n
  }),
  getDefaultOptions: (n) => ({
    onRowPinningChange: pn("rowPinning", n)
  }),
  createRow: (n, a) => {
    n.pin = (r, o, d) => {
      const f = o ? n.getLeafRows().map((m) => {
        let {
          id: b
        } = m;
        return b;
      }) : [], g = d ? n.getParentRows().map((m) => {
        let {
          id: b
        } = m;
        return b;
      }) : [], h = /* @__PURE__ */ new Set([...g, n.id, ...f]);
      a.setRowPinning((m) => {
        var b, _;
        if (r === "bottom") {
          var x, j;
          return {
            top: ((x = m == null ? void 0 : m.top) != null ? x : []).filter((w) => !(h != null && h.has(w))),
            bottom: [...((j = m == null ? void 0 : m.bottom) != null ? j : []).filter((w) => !(h != null && h.has(w))), ...Array.from(h)]
          };
        }
        if (r === "top") {
          var E, N;
          return {
            top: [...((E = m == null ? void 0 : m.top) != null ? E : []).filter((w) => !(h != null && h.has(w))), ...Array.from(h)],
            bottom: ((N = m == null ? void 0 : m.bottom) != null ? N : []).filter((w) => !(h != null && h.has(w)))
          };
        }
        return {
          top: ((b = m == null ? void 0 : m.top) != null ? b : []).filter((w) => !(h != null && h.has(w))),
          bottom: ((_ = m == null ? void 0 : m.bottom) != null ? _ : []).filter((w) => !(h != null && h.has(w)))
        };
      });
    }, n.getCanPin = () => {
      var r;
      const {
        enableRowPinning: o,
        enablePinning: d
      } = a.options;
      return typeof o == "function" ? o(n) : (r = o ?? d) != null ? r : !0;
    }, n.getIsPinned = () => {
      const r = [n.id], {
        top: o,
        bottom: d
      } = a.getState().rowPinning, f = r.some((h) => o == null ? void 0 : o.includes(h)), g = r.some((h) => d == null ? void 0 : d.includes(h));
      return f ? "top" : g ? "bottom" : !1;
    }, n.getPinnedIndex = () => {
      var r, o;
      const d = n.getIsPinned();
      if (!d) return -1;
      const f = (r = d === "top" ? a.getTopRows() : a.getBottomRows()) == null ? void 0 : r.map((g) => {
        let {
          id: h
        } = g;
        return h;
      });
      return (o = f == null ? void 0 : f.indexOf(n.id)) != null ? o : -1;
    };
  },
  createTable: (n) => {
    n.setRowPinning = (a) => n.options.onRowPinningChange == null ? void 0 : n.options.onRowPinningChange(a), n.resetRowPinning = (a) => {
      var r, o;
      return n.setRowPinning(a ? Bf() : (r = (o = n.initialState) == null ? void 0 : o.rowPinning) != null ? r : Bf());
    }, n.getIsSomeRowsPinned = (a) => {
      var r;
      const o = n.getState().rowPinning;
      if (!a) {
        var d, f;
        return !!((d = o.top) != null && d.length || (f = o.bottom) != null && f.length);
      }
      return !!((r = o[a]) != null && r.length);
    }, n._getPinnedRows = (a, r, o) => {
      var d;
      return ((d = n.options.keepPinnedRows) == null || d ? (
        //get all rows that are pinned even if they would not be otherwise visible
        //account for expanded parent rows, but not pagination or filtering
        (r ?? []).map((g) => {
          const h = n.getRow(g, !0);
          return h.getIsAllParentsExpanded() ? h : null;
        })
      ) : (
        //else get only visible rows that are pinned
        (r ?? []).map((g) => a.find((h) => h.id === g))
      )).filter(Boolean).map((g) => ({
        ...g,
        position: o
      }));
    }, n.getTopRows = _e(() => [n.getRowModel().rows, n.getState().rowPinning.top], (a, r) => n._getPinnedRows(a, r, "top"), Ce(n.options, "debugRows")), n.getBottomRows = _e(() => [n.getRowModel().rows, n.getState().rowPinning.bottom], (a, r) => n._getPinnedRows(a, r, "bottom"), Ce(n.options, "debugRows")), n.getCenterRows = _e(() => [n.getRowModel().rows, n.getState().rowPinning.top, n.getState().rowPinning.bottom], (a, r, o) => {
      const d = /* @__PURE__ */ new Set([...r ?? [], ...o ?? []]);
      return a.filter((f) => !d.has(f.id));
    }, Ce(n.options, "debugRows"));
  }
}, u1 = {
  getInitialState: (n) => ({
    rowSelection: {},
    ...n
  }),
  getDefaultOptions: (n) => ({
    onRowSelectionChange: pn("rowSelection", n),
    enableRowSelection: !0,
    enableMultiRowSelection: !0,
    enableSubRowSelection: !0
    // enableGroupingRowSelection: false,
    // isAdditiveSelectEvent: (e: unknown) => !!e.metaKey,
    // isInclusiveSelectEvent: (e: unknown) => !!e.shiftKey,
  }),
  createTable: (n) => {
    n.setRowSelection = (a) => n.options.onRowSelectionChange == null ? void 0 : n.options.onRowSelectionChange(a), n.resetRowSelection = (a) => {
      var r;
      return n.setRowSelection(a ? {} : (r = n.initialState.rowSelection) != null ? r : {});
    }, n.toggleAllRowsSelected = (a) => {
      n.setRowSelection((r) => {
        a = typeof a < "u" ? a : !n.getIsAllRowsSelected();
        const o = {
          ...r
        }, d = n.getPreGroupedRowModel().flatRows;
        return a ? d.forEach((f) => {
          f.getCanSelect() && (o[f.id] = !0);
        }) : d.forEach((f) => {
          delete o[f.id];
        }), o;
      });
    }, n.toggleAllPageRowsSelected = (a) => n.setRowSelection((r) => {
      const o = typeof a < "u" ? a : !n.getIsAllPageRowsSelected(), d = {
        ...r
      };
      return n.getRowModel().rows.forEach((f) => {
        sp(d, f.id, o, !0, n);
      }), d;
    }), n.getPreSelectedRowModel = () => n.getCoreRowModel(), n.getSelectedRowModel = _e(() => [n.getState().rowSelection, n.getCoreRowModel()], (a, r) => Object.keys(a).length ? Pf(n, r) : {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, Ce(n.options, "debugTable")), n.getFilteredSelectedRowModel = _e(() => [n.getState().rowSelection, n.getFilteredRowModel()], (a, r) => Object.keys(a).length ? Pf(n, r) : {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, Ce(n.options, "debugTable")), n.getGroupedSelectedRowModel = _e(() => [n.getState().rowSelection, n.getSortedRowModel()], (a, r) => Object.keys(a).length ? Pf(n, r) : {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, Ce(n.options, "debugTable")), n.getIsAllRowsSelected = () => {
      const a = n.getFilteredRowModel().flatRows, {
        rowSelection: r
      } = n.getState();
      let o = !!(a.length && Object.keys(r).length);
      return o && a.some((d) => d.getCanSelect() && !r[d.id]) && (o = !1), o;
    }, n.getIsAllPageRowsSelected = () => {
      const a = n.getPaginationRowModel().flatRows.filter((d) => d.getCanSelect()), {
        rowSelection: r
      } = n.getState();
      let o = !!a.length;
      return o && a.some((d) => !r[d.id]) && (o = !1), o;
    }, n.getIsSomeRowsSelected = () => {
      var a;
      const r = Object.keys((a = n.getState().rowSelection) != null ? a : {}).length;
      return r > 0 && r < n.getFilteredRowModel().flatRows.length;
    }, n.getIsSomePageRowsSelected = () => {
      const a = n.getPaginationRowModel().flatRows;
      return n.getIsAllPageRowsSelected() ? !1 : a.filter((r) => r.getCanSelect()).some((r) => r.getIsSelected() || r.getIsSomeSelected());
    }, n.getToggleAllRowsSelectedHandler = () => (a) => {
      n.toggleAllRowsSelected(a.target.checked);
    }, n.getToggleAllPageRowsSelectedHandler = () => (a) => {
      n.toggleAllPageRowsSelected(a.target.checked);
    };
  },
  createRow: (n, a) => {
    n.toggleSelected = (r, o) => {
      const d = n.getIsSelected();
      a.setRowSelection((f) => {
        var g;
        if (r = typeof r < "u" ? r : !d, n.getCanSelect() && d === r)
          return f;
        const h = {
          ...f
        };
        return sp(h, n.id, r, (g = o == null ? void 0 : o.selectChildren) != null ? g : !0, a), h;
      });
    }, n.getIsSelected = () => {
      const {
        rowSelection: r
      } = a.getState();
      return Ip(n, r);
    }, n.getIsSomeSelected = () => {
      const {
        rowSelection: r
      } = a.getState();
      return cp(n, r) === "some";
    }, n.getIsAllSubRowsSelected = () => {
      const {
        rowSelection: r
      } = a.getState();
      return cp(n, r) === "all";
    }, n.getCanSelect = () => {
      var r;
      return typeof a.options.enableRowSelection == "function" ? a.options.enableRowSelection(n) : (r = a.options.enableRowSelection) != null ? r : !0;
    }, n.getCanSelectSubRows = () => {
      var r;
      return typeof a.options.enableSubRowSelection == "function" ? a.options.enableSubRowSelection(n) : (r = a.options.enableSubRowSelection) != null ? r : !0;
    }, n.getCanMultiSelect = () => {
      var r;
      return typeof a.options.enableMultiRowSelection == "function" ? a.options.enableMultiRowSelection(n) : (r = a.options.enableMultiRowSelection) != null ? r : !0;
    }, n.getToggleSelectedHandler = () => {
      const r = n.getCanSelect();
      return (o) => {
        var d;
        r && n.toggleSelected((d = o.target) == null ? void 0 : d.checked);
      };
    };
  }
}, sp = (n, a, r, o, d) => {
  var f;
  const g = d.getRow(a, !0);
  r ? (g.getCanMultiSelect() || Object.keys(n).forEach((h) => delete n[h]), g.getCanSelect() && (n[a] = !0)) : delete n[a], o && (f = g.subRows) != null && f.length && g.getCanSelectSubRows() && g.subRows.forEach((h) => sp(n, h.id, r, o, d));
};
function Pf(n, a) {
  const r = n.getState().rowSelection, o = [], d = {}, f = function(g, h) {
    return g.map((m) => {
      var b;
      const _ = Ip(m, r);
      if (_ && (o.push(m), d[m.id] = m), (b = m.subRows) != null && b.length && (m = {
        ...m,
        subRows: f(m.subRows)
      }), _)
        return m;
    }).filter(Boolean);
  };
  return {
    rows: f(a.rows),
    flatRows: o,
    rowsById: d
  };
}
function Ip(n, a) {
  var r;
  return (r = a[n.id]) != null ? r : !1;
}
function cp(n, a, r) {
  var o;
  if (!((o = n.subRows) != null && o.length)) return !1;
  let d = !0, f = !1;
  return n.subRows.forEach((g) => {
    if (!(f && !d) && (g.getCanSelect() && (Ip(g, a) ? f = !0 : d = !1), g.subRows && g.subRows.length)) {
      const h = cp(g, a);
      h === "all" ? f = !0 : (h === "some" && (f = !0), d = !1);
    }
  }), d ? "all" : f ? "some" : !1;
}
const up = /([0-9]+)/gm, d1 = (n, a, r) => $x(ya(n.getValue(r)).toLowerCase(), ya(a.getValue(r)).toLowerCase()), f1 = (n, a, r) => $x(ya(n.getValue(r)), ya(a.getValue(r))), p1 = (n, a, r) => Bp(ya(n.getValue(r)).toLowerCase(), ya(a.getValue(r)).toLowerCase()), g1 = (n, a, r) => Bp(ya(n.getValue(r)), ya(a.getValue(r))), m1 = (n, a, r) => {
  const o = n.getValue(r), d = a.getValue(r);
  return o > d ? 1 : o < d ? -1 : 0;
}, h1 = (n, a, r) => Bp(n.getValue(r), a.getValue(r));
function Bp(n, a) {
  return n === a ? 0 : n > a ? 1 : -1;
}
function ya(n) {
  return typeof n == "number" ? isNaN(n) || n === 1 / 0 || n === -1 / 0 ? "" : String(n) : typeof n == "string" ? n : "";
}
function $x(n, a) {
  const r = n.split(up).filter(Boolean), o = a.split(up).filter(Boolean);
  for (; r.length && o.length; ) {
    const d = r.shift(), f = o.shift(), g = parseInt(d, 10), h = parseInt(f, 10), m = [g, h].sort();
    if (isNaN(m[0])) {
      if (d > f)
        return 1;
      if (f > d)
        return -1;
      continue;
    }
    if (isNaN(m[1]))
      return isNaN(g) ? -1 : 1;
    if (g > h)
      return 1;
    if (h > g)
      return -1;
  }
  return r.length - o.length;
}
const So = {
  alphanumeric: d1,
  alphanumericCaseSensitive: f1,
  text: p1,
  textCaseSensitive: g1,
  datetime: m1,
  basic: h1
}, y1 = {
  getInitialState: (n) => ({
    sorting: [],
    ...n
  }),
  getDefaultColumnDef: () => ({
    sortingFn: "auto",
    sortUndefined: 1
  }),
  getDefaultOptions: (n) => ({
    onSortingChange: pn("sorting", n),
    isMultiSortEvent: (a) => a.shiftKey
  }),
  createColumn: (n, a) => {
    n.getAutoSortingFn = () => {
      const r = a.getFilteredRowModel().flatRows.slice(10);
      let o = !1;
      for (const d of r) {
        const f = d == null ? void 0 : d.getValue(n.id);
        if (Object.prototype.toString.call(f) === "[object Date]")
          return So.datetime;
        if (typeof f == "string" && (o = !0, f.split(up).length > 1))
          return So.alphanumeric;
      }
      return o ? So.text : So.basic;
    }, n.getAutoSortDir = () => {
      const r = a.getFilteredRowModel().flatRows[0];
      return typeof (r == null ? void 0 : r.getValue(n.id)) == "string" ? "asc" : "desc";
    }, n.getSortingFn = () => {
      var r, o;
      if (!n)
        throw new Error();
      return Pc(n.columnDef.sortingFn) ? n.columnDef.sortingFn : n.columnDef.sortingFn === "auto" ? n.getAutoSortingFn() : (r = (o = a.options.sortingFns) == null ? void 0 : o[n.columnDef.sortingFn]) != null ? r : So[n.columnDef.sortingFn];
    }, n.toggleSorting = (r, o) => {
      const d = n.getNextSortingOrder(), f = typeof r < "u" && r !== null;
      a.setSorting((g) => {
        const h = g == null ? void 0 : g.find((E) => E.id === n.id), m = g == null ? void 0 : g.findIndex((E) => E.id === n.id);
        let b = [], _, x = f ? r : d === "desc";
        if (g != null && g.length && n.getCanMultiSort() && o ? h ? _ = "toggle" : _ = "add" : g != null && g.length && m !== g.length - 1 ? _ = "replace" : h ? _ = "toggle" : _ = "replace", _ === "toggle" && (f || d || (_ = "remove")), _ === "add") {
          var j;
          b = [...g, {
            id: n.id,
            desc: x
          }], b.splice(0, b.length - ((j = a.options.maxMultiSortColCount) != null ? j : Number.MAX_SAFE_INTEGER));
        } else _ === "toggle" ? b = g.map((E) => E.id === n.id ? {
          ...E,
          desc: x
        } : E) : _ === "remove" ? b = g.filter((E) => E.id !== n.id) : b = [{
          id: n.id,
          desc: x
        }];
        return b;
      });
    }, n.getFirstSortDir = () => {
      var r, o;
      return ((r = (o = n.columnDef.sortDescFirst) != null ? o : a.options.sortDescFirst) != null ? r : n.getAutoSortDir() === "desc") ? "desc" : "asc";
    }, n.getNextSortingOrder = (r) => {
      var o, d;
      const f = n.getFirstSortDir(), g = n.getIsSorted();
      return g ? g !== f && ((o = a.options.enableSortingRemoval) == null || o) && // If enableSortRemove, enable in general
      (!(r && (d = a.options.enableMultiRemove) != null) || d) ? !1 : g === "desc" ? "asc" : "desc" : f;
    }, n.getCanSort = () => {
      var r, o;
      return ((r = n.columnDef.enableSorting) != null ? r : !0) && ((o = a.options.enableSorting) != null ? o : !0) && !!n.accessorFn;
    }, n.getCanMultiSort = () => {
      var r, o;
      return (r = (o = n.columnDef.enableMultiSort) != null ? o : a.options.enableMultiSort) != null ? r : !!n.accessorFn;
    }, n.getIsSorted = () => {
      var r;
      const o = (r = a.getState().sorting) == null ? void 0 : r.find((d) => d.id === n.id);
      return o ? o.desc ? "desc" : "asc" : !1;
    }, n.getSortIndex = () => {
      var r, o;
      return (r = (o = a.getState().sorting) == null ? void 0 : o.findIndex((d) => d.id === n.id)) != null ? r : -1;
    }, n.clearSorting = () => {
      a.setSorting((r) => r != null && r.length ? r.filter((o) => o.id !== n.id) : []);
    }, n.getToggleSortingHandler = () => {
      const r = n.getCanSort();
      return (o) => {
        r && (o.persist == null || o.persist(), n.toggleSorting == null || n.toggleSorting(void 0, n.getCanMultiSort() ? a.options.isMultiSortEvent == null ? void 0 : a.options.isMultiSortEvent(o) : !1));
      };
    };
  },
  createTable: (n) => {
    n.setSorting = (a) => n.options.onSortingChange == null ? void 0 : n.options.onSortingChange(a), n.resetSorting = (a) => {
      var r, o;
      n.setSorting(a ? [] : (r = (o = n.initialState) == null ? void 0 : o.sorting) != null ? r : []);
    }, n.getPreSortedRowModel = () => n.getGroupedRowModel(), n.getSortedRowModel = () => (!n._getSortedRowModel && n.options.getSortedRowModel && (n._getSortedRowModel = n.options.getSortedRowModel(n)), n.options.manualSorting || !n._getSortedRowModel ? n.getPreSortedRowModel() : n._getSortedRowModel());
  }
}, v1 = [
  LC,
  a1,
  WC,
  e1,
  BC,
  PC,
  l1,
  //depends on ColumnFaceting
  r1,
  //depends on ColumnFiltering
  y1,
  QC,
  //depends on RowSorting
  o1,
  s1,
  c1,
  u1,
  n1
];
function x1(n) {
  var a, r;
  const o = [...v1, ...(a = n._features) != null ? a : []];
  let d = {
    _features: o
  };
  const f = d._features.reduce((j, E) => Object.assign(j, E.getDefaultOptions == null ? void 0 : E.getDefaultOptions(d)), {}), g = (j) => d.options.mergeOptions ? d.options.mergeOptions(f, j) : {
    ...f,
    ...j
  };
  let m = {
    ...{},
    ...(r = n.initialState) != null ? r : {}
  };
  d._features.forEach((j) => {
    var E;
    m = (E = j.getInitialState == null ? void 0 : j.getInitialState(m)) != null ? E : m;
  });
  const b = [];
  let _ = !1;
  const x = {
    _features: o,
    options: {
      ...f,
      ...n
    },
    initialState: m,
    _queue: (j) => {
      b.push(j), _ || (_ = !0, Promise.resolve().then(() => {
        for (; b.length; )
          b.shift()();
        _ = !1;
      }).catch((E) => setTimeout(() => {
        throw E;
      })));
    },
    reset: () => {
      d.setState(d.initialState);
    },
    setOptions: (j) => {
      const E = pa(j, d.options);
      d.options = g(E);
    },
    getState: () => d.options.state,
    setState: (j) => {
      d.options.onStateChange == null || d.options.onStateChange(j);
    },
    _getRowId: (j, E, N) => {
      var w;
      return (w = d.options.getRowId == null ? void 0 : d.options.getRowId(j, E, N)) != null ? w : `${N ? [N.id, E].join(".") : E}`;
    },
    getCoreRowModel: () => (d._getCoreRowModel || (d._getCoreRowModel = d.options.getCoreRowModel(d)), d._getCoreRowModel()),
    // The final calls start at the bottom of the model,
    // expanded rows, which then work their way up
    getRowModel: () => d.getPaginationRowModel(),
    //in next version, we should just pass in the row model as the optional 2nd arg
    getRow: (j, E) => {
      let N = (E ? d.getPrePaginationRowModel() : d.getRowModel()).rowsById[j];
      if (!N && (N = d.getCoreRowModel().rowsById[j], !N))
        throw new Error();
      return N;
    },
    _getDefaultColumnDef: _e(() => [d.options.defaultColumn], (j) => {
      var E;
      return j = (E = j) != null ? E : {}, {
        header: (N) => {
          const w = N.header.column.columnDef;
          return w.accessorKey ? w.accessorKey : w.accessorFn ? w.id : null;
        },
        // footer: props => props.header.column.id,
        cell: (N) => {
          var w, k;
          return (w = (k = N.renderValue()) == null || k.toString == null ? void 0 : k.toString()) != null ? w : null;
        },
        ...d._features.reduce((N, w) => Object.assign(N, w.getDefaultColumnDef == null ? void 0 : w.getDefaultColumnDef()), {}),
        ...j
      };
    }, Ce(n, "debugColumns")),
    _getColumnDefs: () => d.options.columns,
    getAllColumns: _e(() => [d._getColumnDefs()], (j) => {
      const E = function(N, w, k) {
        return k === void 0 && (k = 0), N.map((T) => {
          const I = UC(d, T, k, w), M = T;
          return I.columns = M.columns ? E(M.columns, I, k + 1) : [], I;
        });
      };
      return E(j);
    }, Ce(n, "debugColumns")),
    getAllFlatColumns: _e(() => [d.getAllColumns()], (j) => j.flatMap((E) => E.getFlatColumns()), Ce(n, "debugColumns")),
    _getAllFlatColumnsById: _e(() => [d.getAllFlatColumns()], (j) => j.reduce((E, N) => (E[N.id] = N, E), {}), Ce(n, "debugColumns")),
    getAllLeafColumns: _e(() => [d.getAllColumns(), d._getOrderColumnsFn()], (j, E) => {
      let N = j.flatMap((w) => w.getLeafColumns());
      return E(N);
    }, Ce(n, "debugColumns")),
    getColumn: (j) => d._getAllFlatColumnsById()[j]
  };
  Object.assign(d, x);
  for (let j = 0; j < d._features.length; j++) {
    const E = d._features[j];
    E == null || E.createTable == null || E.createTable(d);
  }
  return d;
}
function cr() {
  return (n) => _e(() => [n.options.data], (a) => {
    const r = {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, o = function(d, f, g) {
      f === void 0 && (f = 0);
      const h = [];
      for (let b = 0; b < d.length; b++) {
        const _ = IC(n, n._getRowId(d[b], b, g), d[b], b, f, void 0, g == null ? void 0 : g.id);
        if (r.flatRows.push(_), r.rowsById[_.id] = _, h.push(_), n.options.getSubRows) {
          var m;
          _.originalSubRows = n.options.getSubRows(d[b], b), (m = _.originalSubRows) != null && m.length && (_.subRows = o(_.originalSubRows, f + 1, _));
        }
      }
      return h;
    };
    return r.rows = o(a), r;
  }, Ce(n.options, "debugTable", "getRowModel", () => n._autoResetPageIndex()));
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
function Dn(n, a) {
  return n ? b1(n) ? /* @__PURE__ */ y.createElement(n, a) : n : null;
}
function b1(n) {
  return S1(n) || typeof n == "function" || _1(n);
}
function S1(n) {
  return typeof n == "function" && (() => {
    const a = Object.getPrototypeOf(n);
    return a.prototype && a.prototype.isReactComponent;
  })();
}
function _1(n) {
  return typeof n == "object" && typeof n.$$typeof == "symbol" && ["react.memo", "react.forward_ref"].includes(n.$$typeof.description);
}
function ur(n) {
  const a = {
    state: {},
    // Dummy state
    onStateChange: () => {
    },
    // noop
    renderFallbackValue: null,
    ...n
  }, [r] = y.useState(() => ({
    current: x1(a)
  })), [o, d] = y.useState(() => r.current.initialState);
  return r.current.setOptions((f) => ({
    ...f,
    ...n,
    state: {
      ...o,
      ...n.state
    },
    // Similarly, we'll maintain both our internal state and any user-provided
    // state.
    onStateChange: (g) => {
      d(g), n.onStateChange == null || n.onStateChange(g);
    }
  })), r.current;
}
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const C1 = (n) => n.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(), Yx = (...n) => n.filter((a, r, o) => !!a && a.trim() !== "" && o.indexOf(a) === r).join(" ").trim();
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
var j1 = {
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
const w1 = y.forwardRef(
  ({
    color: n = "currentColor",
    size: a = 24,
    strokeWidth: r = 2,
    absoluteStrokeWidth: o,
    className: d = "",
    children: f,
    iconNode: g,
    ...h
  }, m) => y.createElement(
    "svg",
    {
      ref: m,
      ...j1,
      width: a,
      height: a,
      stroke: n,
      strokeWidth: o ? Number(r) * 24 / Number(a) : r,
      className: Yx("lucide", d),
      ...h
    },
    [
      ...g.map(([b, _]) => y.createElement(b, _)),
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
const lt = (n, a) => {
  const r = y.forwardRef(
    ({ className: o, ...d }, f) => y.createElement(w1, {
      ref: f,
      iconNode: a,
      className: Yx(`lucide-${C1(n)}`, o),
      ...d
    })
  );
  return r.displayName = `${n}`, r;
};
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const R1 = lt("Bot", [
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
const Xx = lt("Building2", [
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
const Vc = lt("ChevronLeft", [
  ["path", { d: "m15 18-6-6 6-6", key: "1wnfg3" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const qc = lt("ChevronRight", [
  ["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const dr = lt("CircleCheck", [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["path", { d: "m9 12 2 2 4-4", key: "dzmm74" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const E1 = lt("Columns3", [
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
const Zx = lt("Copy", [
  ["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2", key: "17jyea" }],
  ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2", key: "zix9uf" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const A1 = lt("Earth", [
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
const fr = lt("Ellipsis", [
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
const T1 = lt("Eye", [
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
const Pp = lt("Fingerprint", [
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
const qv = lt("Info", [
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
const pr = lt("KeyRound", [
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
const Vp = lt("MailPlus", [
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
const z1 = lt("Network", [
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
const qp = lt("Pencil", [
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
const oi = lt("Plus", [
  ["path", { d: "M5 12h14", key: "1ays0h" }],
  ["path", { d: "M12 5v14", key: "s699le" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const gr = lt("RefreshCw", [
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
const mr = lt("Search", [
  ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }],
  ["path", { d: "m21 21-4.3-4.3", key: "1qie3q" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Tn = lt("ShieldCheck", [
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
const Fc = lt("Trash2", [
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
const ct = lt("TriangleAlert", [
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
const Uc = lt("UserRound", [
  ["circle", { cx: "12", cy: "8", r: "5", key: "1hypcn" }],
  ["path", { d: "M20 21a8 8 0 0 0-16 0", key: "rfgkzh" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const D1 = lt("X", [
  ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
  ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
]), We = "praxis-identity";
function N1(n) {
  if (!n || typeof n.locale != "string" || typeof n.hasCapability != "function" || typeof n.request != "function")
    throw new TypeError("Praxis Identity host contract is invalid");
}
const Vf = {
  read: "praxis_service_workload_key.read",
  create: "praxis_service_workload_key.create",
  revoke: "praxis_service_workload_key.revoke"
};
class ve extends Error {
  constructor(a, r) {
    super(r), this.status = a, this.code = r, this.name = "ApiFailure";
  }
}
const qf = "/praxis/management/service-workload-keys", O1 = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/, M1 = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,255}$/, Fv = /^[a-z][a-z0-9_.:-]{0,127}$/, k1 = /^[A-Za-z0-9_-]{43}$/;
class H1 {
  constructor(a) {
    this.host = a;
  }
  async list(a) {
    const r = new URLSearchParams({ limit: "50" });
    a && r.set("after", a);
    const o = await this.host.request({
      audience: We,
      path: `${qf}?${r.toString()}`,
      init: { method: "GET", headers: { Accept: "application/json" } }
    });
    return U1(await ze(o));
  }
  async rotate(a) {
    const r = await this.host.request({
      audience: We,
      path: qf,
      init: {
        method: "POST",
        headers: Gv(a.idempotencyKey),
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
    }), o = await ze(r), d = Kv(r), f = Jx(o);
    return f.revision !== d && Ai(), f;
  }
  async revoke(a) {
    const r = await this.host.request({
      audience: We,
      path: `${qf}/${encodeURIComponent(a.applicationKey)}/${encodeURIComponent(a.keyId)}/revoke`,
      init: {
        method: "POST",
        headers: Gv(a.idempotencyKey, a.expectedRevision),
        body: JSON.stringify({ reason: a.reason, confirmation: "confirmed" })
      }
    }), o = await ze(r), d = Kv(r);
    (!or(o) || !rr(o, ["application_key", "key_id", "status", "revision", "updated_at_ms"]) || o.application_key !== a.applicationKey || o.key_id !== a.keyId || o.status !== "revoked" || !Gc(o.revision) || o.revision !== d || !Ac(o.updated_at_ms)) && Ai();
  }
}
function Gv(n, a) {
  if (a !== void 0 && !Gc(a)) throw new ve(400, "invalid_request");
  return {
    Accept: "application/json",
    "Content-Type": "application/json",
    "Idempotency-Key": n,
    ...a === void 0 ? {} : { "If-Match": `"${a}"` }
  };
}
function Kv(n) {
  const a = n.headers.get("ETag");
  (a === null || !/^"[1-9][0-9]*"$/.test(a)) && Ai();
  const r = a.slice(1, -1), o = Number(r);
  return (!Gc(o) || String(o) !== r) && Ai(), o;
}
async function ze(n, a = 64 * 1024) {
  var d, f;
  if (!n.ok) throw await Qx(n);
  if (((f = (d = n.headers.get("Content-Type")) == null ? void 0 : d.split(";", 1)[0]) == null ? void 0 : f.trim().toLowerCase()) !== "application/json") throw new ve(502, "invalid_response");
  const o = await Fp(n, a);
  try {
    return JSON.parse(o);
  } catch {
    throw new ve(502, "invalid_response");
  }
}
async function zo(n) {
  if (!n.ok) throw await Qx(n);
  if (n.status !== 204) throw new ve(502, "invalid_response");
  if (await Fp(n, 1) !== "") throw new ve(502, "invalid_response");
}
async function Qx(n) {
  var r, o;
  let a = "request_failed";
  try {
    if (((o = (r = n.headers.get("Content-Type")) == null ? void 0 : r.split(";", 1)[0]) == null ? void 0 : o.trim().toLowerCase()) === "application/json") {
      const f = JSON.parse(await Fp(n, 8192));
      or(f) && Wx(f.code, 1, 128) && (a = f.code);
    }
  } catch {
  }
  return new ve(n.status, a);
}
async function Fp(n, a) {
  const r = Number(n.headers.get("Content-Length"));
  if (Number.isFinite(r) && r > a) throw new ve(502, "response_too_large");
  if (!n.body) return "";
  const o = n.body.getReader(), d = new TextDecoder();
  let f = 0, g = "";
  for (; ; ) {
    const { done: h, value: m } = await o.read();
    if (h) break;
    if (f += m.byteLength, f > a)
      throw await o.cancel(), new ve(502, "response_too_large");
    g += d.decode(m, { stream: !0 });
  }
  return g + d.decode();
}
function U1(n) {
  (!or(n) || !(rr(n, ["items"]) || rr(n, ["items", "next_cursor"])) || !Array.isArray(n.items) || n.items.length > 50) && Ai();
  const a = n.next_cursor;
  return a !== void 0 && !Wx(a, 1, 512) && Ai(), { items: n.items.map(Jx), ...a === void 0 ? {} : { nextCursor: a } };
}
function Jx(n) {
  or(n) || Ai();
  const a = n.status, r = n.permissions, o = ["application_key", "subject_id", "key_id", "public_key_thumbprint", "authorization_revision", "permissions", "status", "revision", "created_at_ms", "updated_at_ms", ...n.expires_at_ms === void 0 ? [] : ["expires_at_ms"]];
  return (!rr(n, o) || !Ec(n.application_key) || !Ec(n.subject_id) || !Ec(n.key_id) || typeof n.public_key_thumbprint != "string" || !k1.test(n.public_key_thumbprint) || typeof n.authorization_revision != "string" || !M1.test(n.authorization_revision) || a !== "active" && a !== "revoked" || !Gc(n.revision) || !Array.isArray(r) || r.length > 128 || !Ac(n.created_at_ms) || !Ac(n.updated_at_ms) || n.updated_at_ms < n.created_at_ms || n.expires_at_ms !== void 0 && !Ac(n.expires_at_ms)) && Ai(), {
    applicationKey: n.application_key,
    subjectId: n.subject_id,
    keyId: n.key_id,
    publicKeyThumbprint: n.public_key_thumbprint,
    authorizationRevision: n.authorization_revision,
    permissions: r.map(L1),
    status: a,
    revision: n.revision,
    createdAtMillis: n.created_at_ms,
    updatedAtMillis: n.updated_at_ms,
    ...n.expires_at_ms === void 0 ? {} : { expiresAtMillis: n.expires_at_ms }
  };
}
function L1(n) {
  return (!or(n) || !rr(n, ["audience", "grant"]) || !Ec(n.audience) || !or(n.grant) || !rr(n.grant, ["resource", "action"]) || typeof n.grant.resource != "string" || !Fv.test(n.grant.resource) || typeof n.grant.action != "string" || !Fv.test(n.grant.action)) && Ai(), { audience: n.audience, grant: { resource: n.grant.resource, action: n.grant.action } };
}
function Ec(n) {
  return typeof n == "string" && O1.test(n);
}
function Wx(n, a, r) {
  return typeof n == "string" && n.length >= a && n.length <= r && !/[\u0000\r\n]/.test(n);
}
function Ac(n) {
  return typeof n == "number" && Number.isSafeInteger(n) && n > 0;
}
function Gc(n) {
  return typeof n == "number" && Number.isSafeInteger(n) && n > 0;
}
function rr(n, a) {
  return Object.keys(n).length === a.length && a.every((o) => Object.prototype.hasOwnProperty.call(n, o));
}
function or(n) {
  return typeof n == "object" && n !== null && !Array.isArray(n);
}
function Ai() {
  throw new ve(502, "invalid_response");
}
var I1 = Object.defineProperty, An = (n, a) => I1(n, "name", { value: a, configurable: !0 });
// @__NO_SIDE_EFFECTS__
function B1(n, a) {
  const r = y.createContext(a);
  r.displayName = n + "Context";
  const o = /* @__PURE__ */ An((f) => {
    const { children: g, ...h } = f, m = y.useMemo(() => h, Object.values(h));
    return /* @__PURE__ */ s.jsx(r.Provider, { value: m, children: g });
  }, "Provider");
  o.displayName = n + "Provider";
  function d(f, g = {}) {
    const { optional: h = !1 } = g, m = y.useContext(r);
    if (m) return m;
    if (a !== void 0) return a;
    if (!h)
      throw new Error(`\`${f}\` must be used within \`${n}\``);
  }
  return An(d, "useContext"), [o, d];
}
An(B1, "createContext");
// @__NO_SIDE_EFFECTS__
function Gp(n, a = []) {
  let r = [];
  function o(f, g) {
    const h = y.createContext(g);
    h.displayName = f + "Context";
    const m = r.length;
    r = [...r, g];
    const b = /* @__PURE__ */ An((x) => {
      var T;
      const { scope: j, children: E, ...N } = x, w = ((T = j == null ? void 0 : j[n]) == null ? void 0 : T[m]) || h, k = y.useMemo(() => N, Object.values(N));
      return /* @__PURE__ */ s.jsx(w.Provider, { value: k, children: E });
    }, "Provider");
    b.displayName = f + "Provider";
    function _(x, j, E = {}) {
      var T;
      const { optional: N = !1 } = E, w = ((T = j == null ? void 0 : j[n]) == null ? void 0 : T[m]) || h, k = y.useContext(w);
      if (k) return k;
      if (g !== void 0) return g;
      if (!N)
        throw new Error(`\`${x}\` must be used within \`${f}\``);
    }
    return An(_, "useContext"), [b, _];
  }
  An(o, "createContext");
  const d = /* @__PURE__ */ An(() => {
    const f = r.map((g) => y.createContext(g));
    return /* @__PURE__ */ An(function(h) {
      const m = (h == null ? void 0 : h[n]) || f;
      return y.useMemo(
        () => ({ [`__scope${n}`]: { ...h, [n]: m } }),
        [h, m]
      );
    }, "useScope");
  }, "createScope");
  return d.scopeName = n, [o, eb(d, ...a)];
}
An(Gp, "createContextScope");
function eb(...n) {
  const a = n[0];
  if (n.length === 1) return a;
  const r = /* @__PURE__ */ An(() => {
    const o = n.map((d) => ({
      useScope: d(),
      scopeName: d.scopeName
    }));
    return /* @__PURE__ */ An(function(f) {
      const g = o.reduce((h, { useScope: m, scopeName: b }) => {
        const x = m(f)[`__scope${b}`];
        return { ...h, ...x };
      }, {});
      return y.useMemo(() => ({ [`__scope${a.scopeName}`]: g }), [g]);
    }, "useComposedScopes");
  }, "createScope");
  return r.scopeName = a.scopeName, r;
}
An(eb, "composeContextScopes");
var P1 = Object.defineProperty, Kp = (n, a) => P1(n, "name", { value: a, configurable: !0 });
function dp(n, a) {
  if (typeof n == "function")
    return n(a);
  n != null && (n.current = a);
}
Kp(dp, "setRef");
function tb(...n) {
  return (a) => {
    let r = !1;
    const o = n.map((d) => {
      const f = dp(d, a);
      return !r && typeof f == "function" && (r = !0), f;
    });
    if (r)
      return () => {
        for (let d = 0; d < o.length; d++) {
          const f = o[d];
          typeof f == "function" ? f() : dp(n[d], null);
        }
      };
  };
}
Kp(tb, "composeRefs");
function zi(...n) {
  return y.useCallback(tb(...n), n);
}
Kp(zi, "useComposedRefs");
var nb = !!(typeof window < "u" && window.document && window.document.createElement), V1 = Object.defineProperty, hr = (n, a) => V1(n, "name", { value: a, configurable: !0 });
function si(n, a, { checkForDefaultPrevented: r = !0 } = {}) {
  return /* @__PURE__ */ hr(function(d) {
    if (n == null || n(d), r === !1 || !d || !d.defaultPrevented)
      return a == null ? void 0 : a(d);
  }, "handleEvent");
}
hr(si, "composeEventHandlers");
function q1(n) {
  var a;
  if (!nb)
    throw new Error("Cannot access window outside of the DOM");
  return ((a = n == null ? void 0 : n.ownerDocument) == null ? void 0 : a.defaultView) ?? window;
}
hr(q1, "getOwnerWindow");
function fp(n) {
  if (!nb)
    throw new Error("Cannot access document outside of the DOM");
  return (n == null ? void 0 : n.ownerDocument) ?? document;
}
hr(fp, "getOwnerDocument");
function ib(n, a = !1) {
  const { activeElement: r } = fp(n);
  if (!(r != null && r.nodeName))
    return null;
  if (ab(r) && r.contentDocument)
    return ib(r.contentDocument.body, a);
  if (a) {
    const o = r.getAttribute("aria-activedescendant");
    if (o) {
      const d = fp(r).getElementById(o);
      if (d)
        return d;
    }
  }
  return r;
}
hr(ib, "getActiveElement");
function ab(n) {
  return n.tagName === "IFRAME";
}
hr(ab, "isFrame");
var Vn = globalThis != null && globalThis.document ? y.useLayoutEffect : () => {
}, F1 = Object.defineProperty, G1 = (n, a) => F1(n, "name", { value: a, configurable: !0 }), K1 = tl[" useId ".trim().toString()] || (() => {
}), $1 = 0;
function Lc(n) {
  const [a, r] = y.useState(K1());
  return Vn(() => {
    n || r((o) => o ?? String($1++));
  }, [n]), n || (a ? `radix-${a}` : "");
}
G1(Lc, "useId");
var Y1 = Object.defineProperty, X1 = (n, a) => Y1(n, "name", { value: a, configurable: !0 }), $v = tl[" useEffectEvent ".trim().toString()], Yv = tl[" useInsertionEffect ".trim().toString()];
function lb(n) {
  if (typeof $v == "function")
    return $v(n);
  const a = y.useRef(() => {
    throw new Error("Cannot call an event handler while rendering.");
  });
  return typeof Yv == "function" ? Yv(() => {
    a.current = n;
  }) : Vn(() => {
    a.current = n;
  }), y.useMemo(() => ((...r) => {
    var o;
    return (o = a.current) == null ? void 0 : o.call(a, ...r);
  }), []);
}
X1(lb, "useEffectEvent");
var Z1 = Object.defineProperty, Ho = (n, a) => Z1(n, "name", { value: a, configurable: !0 }), Q1 = tl[" useInsertionEffect ".trim().toString()] || Vn;
function rb({
  prop: n,
  defaultProp: a,
  onChange: r = /* @__PURE__ */ Ho(() => {
  }, "onChange"),
  caller: o
}) {
  const [d, f, g] = ob({
    defaultProp: a,
    onChange: r
  }), h = n !== void 0, m = h ? n : d, b = y.useCallback(
    (_) => {
      var x;
      if (h) {
        const j = sb(_) ? _(n) : _;
        j !== n && ((x = g.current) == null || x.call(g, j));
      } else
        f(_);
    },
    [h, n, f, g]
  );
  return [m, b];
}
Ho(rb, "useControllableState");
function ob({
  defaultProp: n,
  onChange: a
}) {
  const [r, o] = y.useState(n), d = y.useRef(r), f = y.useRef(a);
  return Q1(() => {
    f.current = a;
  }, [a]), y.useEffect(() => {
    var g;
    d.current !== r && ((g = f.current) == null || g.call(f, r), d.current = r);
  }, [r, d]), [r, o, f];
}
Ho(ob, "useUncontrolledState");
function sb(n) {
  return typeof n == "function";
}
Ho(sb, "isFunction");
var Xv = Symbol("RADIX:SYNC_STATE");
function J1(n, a, r, o) {
  const { prop: d, defaultProp: f, onChange: g, caller: h } = a, m = d !== void 0, b = lb(g), _ = [{ ...r, state: f }];
  o && _.push(o);
  const [x, j] = y.useReducer(
    (k, T) => {
      if (T.type === Xv)
        return { ...k, state: T.state };
      const I = n(k, T);
      return m && !Object.is(I.state, k.state) && b(I.state), I;
    },
    ..._
  ), E = x.state, N = y.useRef(E);
  y.useEffect(() => {
    N.current !== E && (N.current = E, m || b(E));
  }, [E, N, m]);
  const w = y.useMemo(() => d !== void 0 ? { ...x, state: d } : x, [x, d]);
  return y.useEffect(() => {
    m && !Object.is(d, x.state) && j({ type: Xv, state: d });
  }, [d, x.state, m]), [w, j];
}
Ho(J1, "useControllableStateReducer");
var cb = Ux(), W1 = Object.defineProperty, ub = (n, a) => W1(n, "name", { value: a, configurable: !0 });
function ej(n) {
  return !(!n || {}.toString.call(n) !== "[object Function]");
}
ub(ej, "isFunction");
function db(n) {
  return typeof n == "object" && n !== null && "then" in n;
}
ub(db, "isPromiseLike");
var tj = Object.defineProperty, fb = (n, a) => tj(n, "name", { value: a, configurable: !0 }), Zv = tl[" use ".trim().toString()], nj = Symbol.for("react.lazy");
function $p(n) {
  return n != null && typeof n == "object" && "$$typeof" in n && n.$$typeof === nj && "_payload" in n && db(n._payload);
}
fb($p, "isLazyComponent");
function pb(n) {
  let a = n;
  for (; $p(a) && typeof Zv == "function"; )
    a = Zv(a._payload);
  return a;
}
fb(pb, "useUnwrappedLazy");
var ij = Object.defineProperty, ci = (n, a) => ij(n, "name", { value: a, configurable: !0 }), Qv = tl[" use ".trim().toString()];
// @__NO_SIDE_EFFECTS__
function Yp(n) {
  const a = y.forwardRef((r, o) => {
    let { children: d, ...f } = r, g = null, h = !1;
    const m = [];
    d = pb(d), y.Children.forEach(d, (j) => {
      var E;
      if (yb(j)) {
        h = !0;
        const N = j;
        let w = "child" in N.props ? N.props.child : N.props.children;
        for (; $p(w) && typeof Qv == "function"; )
          w = Qv(w._payload);
        g = lj(N, w), m.push((E = g == null ? void 0 : g.props) == null ? void 0 : E.children);
      } else
        m.push(j);
    }), g ? g = y.cloneElement(g, void 0, m) : (
      // A `Slottable` was found but it didn't resolve to a single element (e.g.
      // it wrapped multiple elements, text, or a render-prop `child` that
      // wasn't an element). Don't fall back to treating the `Slottable` wrapper
      // itself as the slot target — throw a descriptive error below instead.
      !h && y.Children.count(d) === 1 && y.isValidElement(d) && (g = d)
    );
    const b = g ? hb(g) : void 0, _ = zi(o, b);
    if (!g) {
      if (d || d === 0)
        throw new Error(
          h ? oj(n) : rj(n)
        );
      return d;
    }
    const x = mb(f, g.props ?? {});
    return g.type !== y.Fragment && (x.ref = o ? _ : b), y.cloneElement(g, x);
  });
  return a.displayName = `${n}.Slot`, a;
}
ci(Yp, "createSlot");
var gb = Symbol.for("radix.slottable");
// @__NO_SIDE_EFFECTS__
function aj(n) {
  const a = /* @__PURE__ */ ci((r) => "child" in r ? r.children(r.child) : r.children, "Slottable");
  return a.displayName = `${n}.Slottable`, a.__radixId = gb, a;
}
ci(aj, "createSlottable");
var lj = /* @__PURE__ */ ci((n, a) => "child" in n.props ? y.isValidElement(a) ? y.cloneElement(a, void 0, n.props.children(a.props.children)) : null : y.isValidElement(a) ? a : null, "getSlottableElementFromSlottable");
function mb(n, a) {
  const r = { ...a };
  for (const o in a) {
    const d = n[o], f = a[o];
    /^on[A-Z]/.test(o) ? d && f ? r[o] = (...h) => {
      const m = f(...h);
      return d(...h), m;
    } : d && (r[o] = d) : o === "style" ? r[o] = { ...d, ...f } : o === "className" ? r[o] = [d, f].filter(Boolean).join(" ") : o === "aria-describedby" && (r[o] = vb(f, d));
  }
  return { ...n, ...r };
}
ci(mb, "mergeProps");
function hb(n) {
  var o, d;
  let a = (o = Object.getOwnPropertyDescriptor(n.props, "ref")) == null ? void 0 : o.get, r = a && "isReactWarning" in a && a.isReactWarning;
  return r ? n.ref : (a = (d = Object.getOwnPropertyDescriptor(n, "ref")) == null ? void 0 : d.get, r = a && "isReactWarning" in a && a.isReactWarning, r ? n.props.ref : n.props.ref || n.ref);
}
ci(hb, "getElementRef");
function yb(n) {
  return y.isValidElement(n) && typeof n.type == "function" && "__radixId" in n.type && n.type.__radixId === gb;
}
ci(yb, "isSlottable");
function vb(...n) {
  const a = /* @__PURE__ */ new Set();
  for (const r of n)
    if (typeof r == "string")
      for (const o of String(r).trim().split(/\s+/))
        o && a.add(o);
  return a.size > 0 ? Array.from(a).join(" ") : void 0;
}
ci(vb, "concatAriaDescribedby");
var rj = /* @__PURE__ */ ci((n) => `${n} failed to slot onto its children. Expected a single React element child or \`Slottable\`.`, "createSlotError"), oj = /* @__PURE__ */ ci((n) => `${n} failed to slot onto its \`Slottable\`. Expected \`Slottable\` to receive a single React element child.`, "createSlottableError"), sj = Object.defineProperty, cj = (n, a) => sj(n, "name", { value: a, configurable: !0 }), uj = [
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
], xa = uj.reduce((n, a) => {
  const r = /* @__PURE__ */ Yp(`Primitive.${a}`), o = y.forwardRef((d, f) => {
    const { asChild: g, ...h } = d, m = g ? r : a;
    return typeof window < "u" && (window[Symbol.for("radix-ui")] = !0), /* @__PURE__ */ s.jsx(m, { ...h, ref: f });
  });
  return o.displayName = `Primitive.${a}`, { ...n, [a]: o };
}, {});
function xb(n, a) {
  n && cb.flushSync(() => n.dispatchEvent(a));
}
cj(xb, "dispatchDiscreteCustomEvent");
var dj = Object.defineProperty, fj = (n, a) => dj(n, "name", { value: a, configurable: !0 }), Jv = tl[" useInsertionEffect ".trim().toString()];
function sr(n) {
  const a = y.useRef(n);
  return typeof Jv == "function" ? Jv(() => {
    a.current = n;
  }) : Vn(() => {
    a.current = n;
  }), y.useMemo(() => ((...r) => {
    var o;
    return (o = a.current) == null ? void 0 : o.call(a, ...r);
  }), []);
}
fj(sr, "useCallbackRef");
var pj = Object.defineProperty, _t = (n, a) => pj(n, "name", { value: a, configurable: !0 }), pp = "dismissableLayer.update", gj = "dismissableLayer.pointerDownOutside", mj = "dismissableLayer.focusOutside", Wv, bb = y.createContext({
  layers: /* @__PURE__ */ new Set(),
  layersWithOutsidePointerEventsDisabled: /* @__PURE__ */ new Set(),
  branches: /* @__PURE__ */ new Set(),
  // Outside elements that belong to a layer's own dismiss affordance (eg, a
  // dialog overlay). Pressing them should dismiss the layer regardless of
  // whether or not they stop propagation.
  //
  // See https://github.com/radix-ui/primitives/issues/3346
  dismissableSurfaces: /* @__PURE__ */ new Set()
}), hj = /* @__PURE__ */ y.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ _t(function(a, r) {
    const {
      disableOutsidePointerEvents: o = !1,
      deferPointerDownOutside: d = !1,
      onEscapeKeyDown: f,
      onPointerDownOutside: g,
      onFocusOutside: h,
      onInteractOutside: m,
      onDismiss: b,
      ..._
    } = a, x = y.useContext(bb), [j, E] = y.useState(null), N = (j == null ? void 0 : j.ownerDocument) ?? (globalThis == null ? void 0 : globalThis.document), [, w] = y.useState({}), k = zi(r, E), T = Array.from(x.layers), [I] = [
      ...x.layersWithOutsidePointerEventsDisabled
    ].slice(-1), M = I ? T.indexOf(I) : -1, W = j ? T.indexOf(j) : -1, A = x.layersWithOutsidePointerEventsDisabled.size > 0 || o, V = W >= M, P = y.useRef(!1), K = _b(
      (se) => {
        g == null || g(se), m == null || m(se), se.defaultPrevented || b == null || b();
      },
      {
        ownerDocument: N,
        deferPointerDownOutside: d,
        isDeferredPointerDownOutsideRef: P,
        dismissableSurfaces: x.dismissableSurfaces,
        shouldHandlePointerDownOutside: y.useCallback(
          (se) => {
            if (!(se instanceof Node))
              return !1;
            const we = [...x.branches].some(
              (De) => De.contains(se)
            );
            return V && !we;
          },
          [x.branches, V]
        )
      }
    ), le = Cb((se) => {
      if (d && P.current)
        return;
      const we = se.target;
      [...x.branches].some((Re) => Re.contains(we)) || (h == null || h(se), m == null || m(se), se.defaultPrevented || b == null || b());
    }, N), fe = j ? W === T.length - 1 : !1, he = sr((se) => {
      se.key === "Escape" && (se.isComposing || se.keyCode === 229 || (f == null || f(se), !se.defaultPrevented && b && (se.preventDefault(), b())));
    });
    return y.useEffect(() => {
      if (fe)
        return N.addEventListener("keydown", he, { capture: !0 }), () => N.removeEventListener("keydown", he, { capture: !0 });
    }, [N, fe, he]), y.useEffect(() => {
      if (j)
        return o && (x.layersWithOutsidePointerEventsDisabled.size === 0 && (Wv = N.body.style.pointerEvents, N.body.style.pointerEvents = "none"), x.layersWithOutsidePointerEventsDisabled.add(j)), x.layers.add(j), gp(), () => {
          o && (x.layersWithOutsidePointerEventsDisabled.delete(j), x.layersWithOutsidePointerEventsDisabled.size === 0 && (N.body.style.pointerEvents = Wv));
        };
    }, [j, N, o, x]), y.useEffect(() => () => {
      j && (x.layers.delete(j), x.layersWithOutsidePointerEventsDisabled.delete(j), gp());
    }, [j, x]), y.useEffect(() => {
      const se = /* @__PURE__ */ _t(() => w({}), "handleUpdate");
      return document.addEventListener(pp, se), () => document.removeEventListener(pp, se);
    }, []), /* @__PURE__ */ s.jsx(
      xa.div,
      {
        ..._,
        ref: k,
        style: {
          pointerEvents: A ? V ? "auto" : "none" : void 0,
          ...a.style
        },
        onFocusCapture: si(a.onFocusCapture, le.onFocusCapture),
        onBlurCapture: si(a.onBlurCapture, le.onBlurCapture),
        onPointerDownCapture: si(
          a.onPointerDownCapture,
          K.onPointerDownCapture
        )
      }
    );
  }, "DismissableLayer")
), ex = /* @__PURE__ */ _t(() => {
}, "NOOP_CLICK_LISTENER_FOR_IOS_SAFARI_TAPS");
function Sb() {
  const n = y.useContext(bb), [a, r] = y.useState(null);
  return y.useEffect(() => {
    if (a)
      return n.dismissableSurfaces.add(a), a.addEventListener("click", ex), () => {
        n.dismissableSurfaces.delete(a), a.removeEventListener("click", ex);
      };
  }, [a, n.dismissableSurfaces]), r;
}
_t(Sb, "useDismissableLayerSurface");
var yj = /* @__PURE__ */ _t(() => !0, "IS_TRUE");
function _b(n, a) {
  const {
    ownerDocument: r = globalThis == null ? void 0 : globalThis.document,
    deferPointerDownOutside: o = !1,
    isDeferredPointerDownOutsideRef: d,
    dismissableSurfaces: f,
    shouldHandlePointerDownOutside: g = yj
  } = a, h = sr(n), m = y.useRef(!1), b = y.useRef(!1), _ = y.useRef(/* @__PURE__ */ new Map()), x = y.useRef((j) => {
  });
  return y.useEffect(() => {
    let j = !0;
    const E = /* @__PURE__ */ new Set();
    function N() {
      b.current = !1, d.current = !1, _.current.clear();
    }
    _t(N, "resetOutsideInteraction");
    function w() {
      return Array.from(_.current.values()).some(Boolean);
    }
    _t(w, "isOutsideInteractionIntercepted");
    function k(A) {
      if (!b.current)
        return;
      const V = A.target;
      if (V instanceof Node && [...f].some((K) => K.contains(V)) || _.current.set(A.type, !0), A.type === "click") {
        const K = window.setTimeout(() => {
          E.delete(K), b.current && x.current(A);
        }, 0);
        E.add(K);
      }
    }
    _t(k, "handleInteractionCapture");
    function T(A) {
      b.current && _.current.set(A.type, !1);
    }
    _t(T, "handleInteractionBubble");
    const I = /* @__PURE__ */ _t((A) => {
      if (A.target && !m.current) {
        let V = function() {
          r.removeEventListener("click", x.current);
          const K = w();
          N(), K || Xp(
            gj,
            h,
            P,
            { discrete: !0 }
          );
        };
        if (_t(V, "handleAndDispatchPointerDownOutsideEvent"), !g(A.target)) {
          r.removeEventListener("click", x.current), N(), m.current = !1;
          return;
        }
        const P = { originalEvent: A };
        b.current = !0, d.current = o && A.button === 0, _.current.clear(), !o || A.button !== 0 ? V() : (r.removeEventListener("click", x.current), x.current = (K) => {
          if (K.isTrusted) {
            V();
            return;
          }
          queueMicrotask(() => {
            j && b.current && V();
          });
        }, r.addEventListener("click", x.current, { once: !0 }));
      } else
        r.removeEventListener("click", x.current), N();
      m.current = !1;
    }, "handlePointerDown"), M = [
      "pointerup",
      "mousedown",
      "mouseup",
      "touchstart",
      "touchend",
      "click"
    ];
    for (const A of M)
      r.addEventListener(A, k, !0), r.addEventListener(A, T);
    const W = window.setTimeout(() => {
      E.delete(W), r.addEventListener("pointerdown", I);
    }, 0);
    return E.add(W), () => {
      j = !1, N();
      for (const A of E)
        window.clearTimeout(A);
      r.removeEventListener("pointerdown", I), r.removeEventListener("click", x.current);
      for (const A of M)
        r.removeEventListener(A, k, !0), r.removeEventListener(A, T);
    };
  }, [
    r,
    h,
    o,
    d,
    f,
    g
  ]), {
    // ensures we check React component tree (not just DOM tree)
    onPointerDownCapture: /* @__PURE__ */ _t(() => m.current = !0, "onPointerDownCapture")
  };
}
_t(_b, "usePointerDownOutside");
function Cb(n, a = globalThis == null ? void 0 : globalThis.document) {
  const r = sr(n), o = y.useRef(!1);
  return y.useEffect(() => {
    const d = /* @__PURE__ */ _t((f) => {
      f.target && !o.current && Xp(mj, r, { originalEvent: f }, {
        discrete: !1
      });
    }, "handleFocus");
    return a.addEventListener("focusin", d), () => a.removeEventListener("focusin", d);
  }, [a, r]), {
    onFocusCapture: /* @__PURE__ */ _t(() => o.current = !0, "onFocusCapture"),
    onBlurCapture: /* @__PURE__ */ _t(() => o.current = !1, "onBlurCapture")
  };
}
_t(Cb, "useFocusOutside");
function gp() {
  const n = new CustomEvent(pp);
  document.dispatchEvent(n);
}
_t(gp, "dispatchUpdate");
function Xp(n, a, r, { discrete: o }) {
  const d = r.originalEvent.target, f = new CustomEvent(n, { bubbles: !1, cancelable: !0, detail: r });
  a && d.addEventListener(n, a, { once: !0 }), o ? xb(d, f) : d.dispatchEvent(f);
}
_t(Xp, "handleAndDispatchCustomEvent");
var vj = Object.defineProperty, vt = (n, a) => vj(n, "name", { value: a, configurable: !0 }), Ff = "focusScope.autoFocusOnMount", Gf = "focusScope.autoFocusOnUnmount", tx = { bubbles: !1, cancelable: !0 }, xj = /* @__PURE__ */ y.forwardRef(
  /* @__PURE__ */ vt(function(a, r) {
    const {
      loop: o = !1,
      trapped: d = !1,
      branches: f,
      onMountAutoFocus: g,
      onUnmountAutoFocus: h,
      ...m
    } = a, [b, _] = y.useState(null), x = sr(g), j = sr(h), E = y.useRef(null), N = zi(r, _), w = y.useRef(f);
    y.useEffect(() => {
      w.current = f;
    });
    const k = y.useCallback(
      (M) => {
        if (!M)
          return !1;
        if (b != null && b.contains(M))
          return !0;
        const W = w.current;
        return W ? W.some((A) => A.contains(M)) : !1;
      },
      [b]
    ), T = y.useRef({
      paused: !1,
      pause() {
        this.paused = !0;
      },
      resume() {
        this.paused = !1;
      }
    }).current;
    y.useEffect(() => {
      if (!d)
        return;
      function M(P) {
        if (T.paused || !b)
          return;
        const K = P.target;
        k(K) ? E.current = K : Ri(E.current, { select: !0 });
      }
      vt(M, "handleFocusIn");
      function W(P) {
        if (T.paused || !b)
          return;
        const K = P.relatedTarget;
        K !== null && (k(K) || Ri(E.current, { select: !0 }));
      }
      vt(W, "handleFocusOut");
      function A(P) {
        if (document.activeElement === document.body && !k(E.current)) {
          for (const le of P)
            if (le.removedNodes.length > 0) {
              Ri(b);
              return;
            }
        }
      }
      vt(A, "handleMutations"), document.addEventListener("focusin", M), document.addEventListener("focusout", W);
      const V = new MutationObserver(A);
      return b && V.observe(b, { childList: !0, subtree: !0 }), () => {
        document.removeEventListener("focusin", M), document.removeEventListener("focusout", W), V.disconnect();
      };
    }, [d, b, T.paused, k]), y.useEffect(() => {
      if (b) {
        nx.add(T);
        const M = document.activeElement;
        if (!b.contains(M)) {
          const A = new CustomEvent(Ff, tx);
          b.addEventListener(Ff, x), b.dispatchEvent(A), A.defaultPrevented || (Eb(Nb(Zp(b)), { select: !0 }), document.activeElement === M && Ri(b));
        }
        return () => {
          b.removeEventListener(Ff, x);
          const A = b.ownerDocument, V = CustomEvent;
          setTimeout(() => {
            const P = new V(Gf, tx);
            b.addEventListener(Gf, j), b.dispatchEvent(P), P.defaultPrevented || Ri(M ?? A.body, { select: !0 }), b.removeEventListener(Gf, j), nx.remove(T);
          }, 0);
        };
      }
    }, [b, x, j, T]);
    const I = y.useCallback(
      (M) => {
        if (!o && !d || T.paused || M.nativeEvent.isComposing || M.keyCode === 229)
          return;
        const W = M.key === "Tab" && !M.altKey && !M.ctrlKey && !M.metaKey, A = document.activeElement;
        if (W && A) {
          const V = M.currentTarget, [P, K] = Ab(V);
          P && K ? !M.shiftKey && A === K ? (M.preventDefault(), o && Ri(P, { select: !0 })) : M.shiftKey && A === P && (M.preventDefault(), o && Ri(K, { select: !0 })) : A === V && M.preventDefault();
        }
      },
      [o, d, T.paused]
    );
    return /* @__PURE__ */ s.jsx(xa.div, { tabIndex: -1, ...m, ref: N, onKeyDown: I });
  }, "FocusScope")
), jb = y.createContext(null);
function wb({ registry: n, children: a }) {
  return n ? /* @__PURE__ */ s.jsx(jb.Provider, { value: n, children: a }) : a;
}
vt(wb, "FocusScopeBranchProvider");
function Rb() {
  const [n, a] = y.useState([]), r = y.useMemo(
    () => ({
      add: /* @__PURE__ */ vt((o) => a((d) => d.includes(o) ? d : [...d, o]), "add"),
      remove: /* @__PURE__ */ vt((o) => a((d) => d.filter((f) => f !== o)), "remove")
    }),
    []
  );
  return { nodes: n, registry: r };
}
vt(Rb, "useFocusScopeBranchRegistry");
function bj(n) {
  const a = y.useContext(jb);
  y.useEffect(() => {
    if (!(!n || !a))
      return a.add(n), () => a.remove(n);
  }, [n, a]);
}
vt(bj, "useFocusScopeBranch");
function Eb(n, { select: a = !1 } = {}) {
  const r = document.activeElement;
  for (const o of n)
    if (Ri(o, { select: a }), document.activeElement !== r) return;
}
vt(Eb, "focusFirst");
function Ab(n) {
  const a = Zp(n), r = mp(a, n), o = mp(a.reverse(), n);
  return [r, o];
}
vt(Ab, "getTabbableEdges");
function Zp(n) {
  const a = [], o = n.ownerDocument.createTreeWalker(n, NodeFilter.SHOW_ELEMENT, {
    acceptNode: /* @__PURE__ */ vt((d) => {
      const f = d.tagName === "INPUT" && d.type === "hidden";
      return d.disabled || d.hidden || f ? NodeFilter.FILTER_SKIP : d.tabIndex >= 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
    }, "acceptNode")
  });
  for (; o.nextNode(); )
    a.push(o.currentNode);
  return a;
}
vt(Zp, "getTabbableCandidates");
function mp(n, a) {
  const r = typeof a.checkVisibility == "function" && a.checkVisibility({ checkVisibilityCSS: !0 });
  for (const o of n)
    if (!(r ? !o.checkVisibility({ checkVisibilityCSS: !0 }) : Tb(o, { upTo: a })))
      return o;
}
vt(mp, "findVisible");
function Tb(n, { upTo: a }) {
  if (getComputedStyle(n).visibility === "hidden") return !0;
  for (; n; ) {
    if (a !== void 0 && n === a) return !1;
    if (getComputedStyle(n).display === "none") return !0;
    n = n.parentElement;
  }
  return !1;
}
vt(Tb, "isHidden");
function zb(n) {
  return n.tagName === "INPUT" && typeof n.select == "function";
}
vt(zb, "isSelectableInput");
function Ri(n, { select: a = !1 } = {}) {
  if (n && n.focus) {
    const o = (n.ownerDocument ?? document).activeElement;
    n.focus({ preventScroll: !0 }), n !== o && zb(n) && a && n.select();
  }
}
vt(Ri, "focus");
var nx = Db();
function Db() {
  let n = [];
  return {
    add(a) {
      const r = n[0];
      a !== r && (r == null || r.pause()), n = hp(n, a), n.unshift(a);
    },
    remove(a) {
      var r;
      n = hp(n, a), (r = n[0]) == null || r.resume();
    }
  };
}
vt(Db, "createFocusScopesStack");
function hp(n, a) {
  const r = [...n], o = r.indexOf(a);
  return o !== -1 && r.splice(o, 1), r;
}
vt(hp, "arrayRemove");
function Nb(n) {
  return n.filter((a) => a.tagName !== "A");
}
vt(Nb, "removeLinks");
var Sj = Object.defineProperty, _j = (n, a) => Sj(n, "name", { value: a, configurable: !0 }), Cj = /* @__PURE__ */ y.forwardRef(
  /* @__PURE__ */ _j(function(a, r) {
    var m;
    const { container: o, ...d } = a, [f, g] = y.useState(!1);
    Vn(() => g(!0), []);
    const h = o || f && ((m = globalThis == null ? void 0 : globalThis.document) == null ? void 0 : m.body);
    return h ? cb.createPortal(/* @__PURE__ */ s.jsx(xa.div, { ...d, ref: r }), h) : null;
  }, "Portal")
), jj = Object.defineProperty, Ti = (n, a) => jj(n, "name", { value: a, configurable: !0 });
function Ob(n, a) {
  return y.useReducer((r, o) => a[r][o] ?? r, n);
}
Ti(Ob, "useStateMachine");
var Qp = /* @__PURE__ */ Ti((n) => {
  const { present: a, children: r } = n, o = Mb(a), d = typeof r == "function" ? r({ present: o.isPresent }) : y.Children.only(r), f = kb(o.ref, Hb(d));
  return typeof r == "function" || o.isPresent ? y.cloneElement(d, { ref: f }) : null;
}, "Presence");
function Mb(n) {
  const [a, r] = y.useState(), o = y.useRef(null), d = y.useRef(n), f = y.useRef("none"), g = y.useRef(void 0), h = n ? "mounted" : "unmounted", [m, b] = Ob(h, {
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
  return y.useEffect(() => {
    m === "mounted" ? (f.current = g.current ?? er(o.current), g.current = void 0) : f.current = "none";
  }, [m]), Vn(() => {
    const _ = o.current, x = d.current;
    if (x !== n) {
      const E = f.current, N = er(_);
      n ? (g.current = N, b("MOUNT")) : N === "none" || (_ == null ? void 0 : _.display) === "none" ? b("UNMOUNT") : b(x && E !== N ? "ANIMATION_OUT" : "UNMOUNT"), d.current = n;
    }
  }, [n, b]), Vn(() => {
    if (a) {
      let _;
      const x = a.ownerDocument.defaultView ?? window, j = /* @__PURE__ */ Ti((N) => {
        const k = er(o.current).includes(CSS.escape(N.animationName));
        if (N.target === a && k && (b("ANIMATION_END"), !d.current)) {
          const T = a.style.animationFillMode;
          a.style.animationFillMode = "forwards", _ = x.setTimeout(() => {
            a.style.animationFillMode === "forwards" && (a.style.animationFillMode = T);
          });
        }
      }, "handleAnimationEnd"), E = /* @__PURE__ */ Ti((N) => {
        N.target === a && (f.current = er(o.current));
      }, "handleAnimationStart");
      return a.addEventListener("animationstart", E), a.addEventListener("animationcancel", j), a.addEventListener("animationend", j), () => {
        x.clearTimeout(_), a.removeEventListener("animationstart", E), a.removeEventListener("animationcancel", j), a.removeEventListener("animationend", j);
      };
    } else
      b("ANIMATION_END");
  }, [a, b]), {
    isPresent: ["mounted", "unmountSuspended"].includes(m),
    ref: y.useCallback((_) => {
      if (_) {
        const x = getComputedStyle(_);
        o.current = x, g.current = er(x);
      } else
        o.current = null;
      r(_);
    }, [])
  };
}
Ti(Mb, "usePresence");
function yp(n, a) {
  if (typeof n == "function")
    return n(a);
  n != null && (n.current = a);
}
Ti(yp, "setRef");
function kb(...n) {
  const a = y.useRef(n);
  return a.current = n, y.useCallback((r) => {
    const o = a.current;
    let d = !1;
    const f = o.map((g) => {
      const h = yp(g, r);
      return !d && typeof h == "function" && (d = !0), h;
    });
    if (d)
      return () => {
        for (let g = 0; g < f.length; g++) {
          const h = f[g];
          typeof h == "function" ? h() : yp(o[g], null);
        }
      };
  }, []);
}
Ti(kb, "useStableComposedRefs");
function er(n) {
  return (n == null ? void 0 : n.animationName) || "none";
}
Ti(er, "getAnimationName");
function Hb(n) {
  var o, d;
  let a = (o = Object.getOwnPropertyDescriptor(n.props, "ref")) == null ? void 0 : o.get, r = a && "isReactWarning" in a && a.isReactWarning;
  return r ? n.ref : (a = (d = Object.getOwnPropertyDescriptor(n, "ref")) == null ? void 0 : d.get, r = a && "isReactWarning" in a && a.isReactWarning, r ? n.props.ref : n.props.ref || n.ref);
}
Ti(Hb, "getElementRef");
var wj = Object.defineProperty, Jp = (n, a) => wj(n, "name", { value: a, configurable: !0 }), gc = 0, ni = null;
function Rj(n) {
  return Wp(), n.children;
}
Jp(Rj, "FocusGuards");
function Wp() {
  y.useEffect(() => {
    ni || (ni = { start: vp(), end: vp() });
    const { start: n, end: a } = ni;
    return document.body.firstElementChild !== n && document.body.insertAdjacentElement("afterbegin", n), document.body.lastElementChild !== a && document.body.insertAdjacentElement("beforeend", a), gc++, () => {
      gc === 1 && (ni == null || ni.start.remove(), ni == null || ni.end.remove(), ni = null), gc = Math.max(0, gc - 1);
    };
  }, []);
}
Jp(Wp, "useFocusGuards");
function vp() {
  const n = document.createElement("span");
  return n.setAttribute("data-radix-focus-guard", ""), n.tabIndex = 0, n.style.outline = "none", n.style.opacity = "0", n.style.position = "fixed", n.style.pointerEvents = "none", n;
}
Jp(vp, "createFocusGuard");
var li = function() {
  return li = Object.assign || function(a) {
    for (var r, o = 1, d = arguments.length; o < d; o++) {
      r = arguments[o];
      for (var f in r) Object.prototype.hasOwnProperty.call(r, f) && (a[f] = r[f]);
    }
    return a;
  }, li.apply(this, arguments);
};
function Ub(n, a) {
  var r = {};
  for (var o in n) Object.prototype.hasOwnProperty.call(n, o) && a.indexOf(o) < 0 && (r[o] = n[o]);
  if (n != null && typeof Object.getOwnPropertySymbols == "function")
    for (var d = 0, o = Object.getOwnPropertySymbols(n); d < o.length; d++)
      a.indexOf(o[d]) < 0 && Object.prototype.propertyIsEnumerable.call(n, o[d]) && (r[o[d]] = n[o[d]]);
  return r;
}
function Ej(n, a, r) {
  if (r || arguments.length === 2) for (var o = 0, d = a.length, f; o < d; o++)
    (f || !(o in a)) && (f || (f = Array.prototype.slice.call(a, 0, o)), f[o] = a[o]);
  return n.concat(f || Array.prototype.slice.call(a));
}
var Tc = "right-scroll-bar-position", zc = "width-before-scroll-bar", Aj = "with-scroll-bars-hidden", Tj = "--removed-body-scroll-bar-size";
function Kf(n, a) {
  return typeof n == "function" ? n(a) : n && (n.current = a), n;
}
function zj(n, a) {
  var r = y.useState(function() {
    return {
      // value
      value: n,
      // last callback
      callback: a,
      // "memoized" public interface
      facade: {
        get current() {
          return r.value;
        },
        set current(o) {
          var d = r.value;
          d !== o && (r.value = o, r.callback(o, d));
        }
      }
    };
  })[0];
  return r.callback = a, r.facade;
}
var Dj = typeof window < "u" ? y.useLayoutEffect : y.useEffect, ix = /* @__PURE__ */ new WeakMap();
function Nj(n, a) {
  var r = zj(null, function(o) {
    return n.forEach(function(d) {
      return Kf(d, o);
    });
  });
  return Dj(function() {
    var o = ix.get(r);
    if (o) {
      var d = new Set(o), f = new Set(n), g = r.current;
      d.forEach(function(h) {
        f.has(h) || Kf(h, null);
      }), f.forEach(function(h) {
        d.has(h) || Kf(h, g);
      });
    }
    ix.set(r, n);
  }, [n]), r;
}
function Oj(n) {
  return n;
}
function Mj(n, a) {
  a === void 0 && (a = Oj);
  var r = [], o = !1, d = {
    read: function() {
      if (o)
        throw new Error("Sidecar: could not `read` from an `assigned` medium. `read` could be used only with `useMedium`.");
      return r.length ? r[r.length - 1] : n;
    },
    useMedium: function(f) {
      var g = a(f, o);
      return r.push(g), function() {
        r = r.filter(function(h) {
          return h !== g;
        });
      };
    },
    assignSyncMedium: function(f) {
      for (o = !0; r.length; ) {
        var g = r;
        r = [], g.forEach(f);
      }
      r = {
        push: function(h) {
          return f(h);
        },
        filter: function() {
          return r;
        }
      };
    },
    assignMedium: function(f) {
      o = !0;
      var g = [];
      if (r.length) {
        var h = r;
        r = [], h.forEach(f), g = r;
      }
      var m = function() {
        var _ = g;
        g = [], _.forEach(f);
      }, b = function() {
        return Promise.resolve().then(m);
      };
      b(), r = {
        push: function(_) {
          g.push(_), b();
        },
        filter: function(_) {
          return g = g.filter(_), r;
        }
      };
    }
  };
  return d;
}
function kj(n) {
  n === void 0 && (n = {});
  var a = Mj(null);
  return a.options = li({ async: !0, ssr: !1 }, n), a;
}
var Lb = function(n) {
  var a = n.sideCar, r = Ub(n, ["sideCar"]);
  if (!a)
    throw new Error("Sidecar: please provide `sideCar` property to import the right car");
  var o = a.read();
  if (!o)
    throw new Error("Sidecar medium not found");
  return y.createElement(o, li({}, r));
};
Lb.isSideCarExport = !0;
function Hj(n, a) {
  return n.useMedium(a), Lb;
}
var Ib = kj(), $f = function() {
}, Kc = y.forwardRef(function(n, a) {
  var r = y.useRef(null), o = y.useState({
    onScrollCapture: $f,
    onWheelCapture: $f,
    onTouchMoveCapture: $f
  }), d = o[0], f = o[1], g = n.forwardProps, h = n.children, m = n.className, b = n.removeScrollBar, _ = n.enabled, x = n.shards, j = n.sideCar, E = n.noRelative, N = n.noIsolation, w = n.inert, k = n.allowPinchZoom, T = n.as, I = T === void 0 ? "div" : T, M = n.gapMode, W = Ub(n, ["forwardProps", "children", "className", "removeScrollBar", "enabled", "shards", "sideCar", "noRelative", "noIsolation", "inert", "allowPinchZoom", "as", "gapMode"]), A = j, V = Nj([r, a]), P = li(li({}, W), d);
  return y.createElement(
    y.Fragment,
    null,
    _ && y.createElement(A, { sideCar: Ib, removeScrollBar: b, shards: x, noRelative: E, noIsolation: N, inert: w, setCallbacks: f, allowPinchZoom: !!k, lockRef: r, gapMode: M }),
    g ? y.cloneElement(y.Children.only(h), li(li({}, P), { ref: V })) : y.createElement(I, li({}, P, { className: m, ref: V }), h)
  );
});
Kc.defaultProps = {
  enabled: !0,
  removeScrollBar: !0,
  inert: !1
};
Kc.classNames = {
  fullWidth: zc,
  zeroRight: Tc
};
var Uj = function() {
  if (typeof __webpack_nonce__ < "u")
    return __webpack_nonce__;
};
function Lj() {
  if (!document)
    return null;
  var n = document.createElement("style");
  n.type = "text/css";
  var a = Uj();
  return a && n.setAttribute("nonce", a), n;
}
function Ij(n, a) {
  n.styleSheet ? n.styleSheet.cssText = a : n.appendChild(document.createTextNode(a));
}
function Bj(n) {
  var a = document.head || document.getElementsByTagName("head")[0];
  a.appendChild(n);
}
var Pj = function() {
  var n = 0, a = null;
  return {
    add: function(r) {
      n == 0 && (a = Lj()) && (Ij(a, r), Bj(a)), n++;
    },
    remove: function() {
      n--, !n && a && (a.parentNode && a.parentNode.removeChild(a), a = null);
    }
  };
}, Vj = function() {
  var n = Pj();
  return function(a, r) {
    y.useEffect(function() {
      return n.add(a), function() {
        n.remove();
      };
    }, [a && r]);
  };
}, Bb = function() {
  var n = Vj(), a = function(r) {
    var o = r.styles, d = r.dynamic;
    return n(o, d), null;
  };
  return a;
}, qj = {
  left: 0,
  top: 0,
  right: 0,
  gap: 0
}, Yf = function(n) {
  return parseInt(n || "", 10) || 0;
}, Fj = function(n) {
  var a = window.getComputedStyle(document.body), r = a[n === "padding" ? "paddingLeft" : "marginLeft"], o = a[n === "padding" ? "paddingTop" : "marginTop"], d = a[n === "padding" ? "paddingRight" : "marginRight"];
  return [Yf(r), Yf(o), Yf(d)];
}, Gj = function(n) {
  if (n === void 0 && (n = "margin"), typeof window > "u")
    return qj;
  var a = Fj(n), r = document.documentElement.clientWidth, o = window.innerWidth;
  return {
    left: a[0],
    top: a[1],
    right: a[2],
    gap: Math.max(0, o - r + a[2] - a[0])
  };
}, Kj = Bb(), lr = "data-scroll-locked", $j = function(n, a, r, o) {
  var d = n.left, f = n.top, g = n.right, h = n.gap;
  return r === void 0 && (r = "margin"), `
  .`.concat(Aj, ` {
   overflow: hidden `).concat(o, `;
   padding-right: `).concat(h, "px ").concat(o, `;
  }
  body[`).concat(lr, `] {
    overflow: hidden `).concat(o, `;
    overscroll-behavior: contain;
    `).concat([
    a && "position: relative ".concat(o, ";"),
    r === "margin" && `
    padding-left: `.concat(d, `px;
    padding-top: `).concat(f, `px;
    padding-right: `).concat(g, `px;
    margin-left:0;
    margin-top:0;
    margin-right: `).concat(h, "px ").concat(o, `;
    `),
    r === "padding" && "padding-right: ".concat(h, "px ").concat(o, ";")
  ].filter(Boolean).join(""), `
  }

  .`).concat(Tc, ` {
    right: `).concat(h, "px ").concat(o, `;
  }

  .`).concat(zc, ` {
    margin-right: `).concat(h, "px ").concat(o, `;
  }

  .`).concat(Tc, " .").concat(Tc, ` {
    right: 0 `).concat(o, `;
  }

  .`).concat(zc, " .").concat(zc, ` {
    margin-right: 0 `).concat(o, `;
  }

  body[`).concat(lr, `] {
    `).concat(Tj, ": ").concat(h, `px;
  }
`);
}, ax = function() {
  var n = parseInt(document.body.getAttribute(lr) || "0", 10);
  return isFinite(n) ? n : 0;
}, Yj = function() {
  y.useEffect(function() {
    return document.body.setAttribute(lr, (ax() + 1).toString()), function() {
      var n = ax() - 1;
      n <= 0 ? document.body.removeAttribute(lr) : document.body.setAttribute(lr, n.toString());
    };
  }, []);
}, Xj = function(n) {
  var a = n.noRelative, r = n.noImportant, o = n.gapMode, d = o === void 0 ? "margin" : o;
  Yj();
  var f = y.useMemo(function() {
    return Gj(d);
  }, [d]);
  return y.createElement(Kj, { styles: $j(f, !a, d, r ? "" : "!important") });
}, xp = !1;
if (typeof window < "u")
  try {
    var mc = Object.defineProperty({}, "passive", {
      get: function() {
        return xp = !0, !0;
      }
    });
    window.addEventListener("test", mc, mc), window.removeEventListener("test", mc, mc);
  } catch {
    xp = !1;
  }
var Ql = xp ? { passive: !1 } : !1, Zj = function(n) {
  return n.tagName === "TEXTAREA";
}, Pb = function(n, a) {
  if (!(n instanceof Element))
    return !1;
  var r = window.getComputedStyle(n);
  return (
    // not-not-scrollable
    r[a] !== "hidden" && // contains scroll inside self
    !(r.overflowY === r.overflowX && !Zj(n) && r[a] === "visible")
  );
}, Qj = function(n) {
  return Pb(n, "overflowY");
}, Jj = function(n) {
  return Pb(n, "overflowX");
}, lx = function(n, a) {
  var r = a.ownerDocument, o = a;
  do {
    typeof ShadowRoot < "u" && o instanceof ShadowRoot && (o = o.host);
    var d = Vb(n, o);
    if (d) {
      var f = qb(n, o), g = f[1], h = f[2];
      if (g > h)
        return !0;
    }
    o = o.parentNode;
  } while (o && o !== r.body);
  return !1;
}, Wj = function(n) {
  var a = n.scrollTop, r = n.scrollHeight, o = n.clientHeight;
  return [
    a,
    r,
    o
  ];
}, ew = function(n) {
  var a = n.scrollLeft, r = n.scrollWidth, o = n.clientWidth;
  return [
    a,
    r,
    o
  ];
}, Vb = function(n, a) {
  return n === "v" ? Qj(a) : Jj(a);
}, qb = function(n, a) {
  return n === "v" ? Wj(a) : ew(a);
}, tw = function(n, a) {
  return n === "h" && a === "rtl" ? -1 : 1;
}, nw = function(n, a, r, o, d) {
  var f = tw(n, window.getComputedStyle(a).direction), g = f * o, h = r.target, m = a.contains(h), b = !1, _ = g > 0, x = 0, j = 0;
  do {
    if (!h)
      break;
    var E = qb(n, h), N = E[0], w = E[1], k = E[2], T = w - k - f * N;
    (N || T) && Vb(n, h) && (x += T, j += N);
    var I = h.parentNode;
    h = I && I.nodeType === Node.DOCUMENT_FRAGMENT_NODE ? I.host : I;
  } while (
    // portaled content
    !m && h !== document.body || // self content
    m && (a.contains(h) || a === h)
  );
  return (_ && Math.abs(x) < 1 || !_ && Math.abs(j) < 1) && (b = !0), b;
}, hc = function(n) {
  return "changedTouches" in n ? [n.changedTouches[0].clientX, n.changedTouches[0].clientY] : [0, 0];
}, rx = function(n) {
  return [n.deltaX, n.deltaY];
}, ox = function(n) {
  return n && "current" in n ? n.current : n;
}, iw = function(n, a) {
  return n[0] === a[0] && n[1] === a[1];
}, aw = function(n) {
  return `
  .block-interactivity-`.concat(n, ` {pointer-events: none;}
  .allow-interactivity-`).concat(n, ` {pointer-events: all;}
`);
}, lw = 0, Jl = [];
function rw(n) {
  var a = y.useRef([]), r = y.useRef([0, 0]), o = y.useRef(), d = y.useState(lw++)[0], f = y.useState(Bb)[0], g = y.useRef(n);
  y.useEffect(function() {
    g.current = n;
  }, [n]), y.useEffect(function() {
    if (n.inert) {
      document.body.classList.add("block-interactivity-".concat(d));
      var w = Ej([n.lockRef.current], (n.shards || []).map(ox), !0).filter(Boolean);
      return w.forEach(function(k) {
        return k.classList.add("allow-interactivity-".concat(d));
      }), function() {
        document.body.classList.remove("block-interactivity-".concat(d)), w.forEach(function(k) {
          return k.classList.remove("allow-interactivity-".concat(d));
        });
      };
    }
  }, [n.inert, n.lockRef.current, n.shards]);
  var h = y.useCallback(function(w, k) {
    if ("touches" in w && w.touches.length === 2 || w.type === "wheel" && w.ctrlKey)
      return !g.current.allowPinchZoom;
    var T = hc(w), I = r.current, M = "deltaX" in w ? w.deltaX : I[0] - T[0], W = "deltaY" in w ? w.deltaY : I[1] - T[1], A, V = w.target, P = Math.abs(M) > Math.abs(W) ? "h" : "v";
    if ("touches" in w && P === "h" && V.type === "range")
      return !1;
    var K = window.getSelection(), le = K && K.anchorNode, fe = le ? le === V || le.contains(V) : !1;
    if (fe)
      return !1;
    var he = lx(P, V);
    if (!he)
      return !0;
    if (he ? A = P : (A = P === "v" ? "h" : "v", he = lx(P, V)), !he)
      return !1;
    if (!o.current && "changedTouches" in w && (M || W) && (o.current = A), !A)
      return !0;
    var se = o.current || A;
    return nw(se, k, w, se === "h" ? M : W);
  }, []), m = y.useCallback(function(w) {
    var k = w;
    if (!(!Jl.length || Jl[Jl.length - 1] !== f)) {
      var T = "deltaY" in k ? rx(k) : hc(k), I = a.current.filter(function(A) {
        return A.name === k.type && (A.target === k.target || k.target === A.shadowParent) && iw(A.delta, T);
      })[0];
      if (I && I.should) {
        k.cancelable && k.preventDefault();
        return;
      }
      if (!I) {
        var M = (g.current.shards || []).map(ox).filter(Boolean).filter(function(A) {
          return A.contains(k.target);
        }), W = M.length > 0 ? h(k, M[0]) : !g.current.noIsolation;
        W && k.cancelable && k.preventDefault();
      }
    }
  }, []), b = y.useCallback(function(w, k, T, I) {
    var M = { name: w, delta: k, target: T, should: I, shadowParent: ow(T) };
    a.current.push(M), setTimeout(function() {
      a.current = a.current.filter(function(W) {
        return W !== M;
      });
    }, 1);
  }, []), _ = y.useCallback(function(w) {
    r.current = hc(w), o.current = void 0;
  }, []), x = y.useCallback(function(w) {
    b(w.type, rx(w), w.target, h(w, n.lockRef.current));
  }, []), j = y.useCallback(function(w) {
    b(w.type, hc(w), w.target, h(w, n.lockRef.current));
  }, []);
  y.useEffect(function() {
    return Jl.push(f), n.setCallbacks({
      onScrollCapture: x,
      onWheelCapture: x,
      onTouchMoveCapture: j
    }), document.addEventListener("wheel", m, Ql), document.addEventListener("touchmove", m, Ql), document.addEventListener("touchstart", _, Ql), function() {
      Jl = Jl.filter(function(w) {
        return w !== f;
      }), document.removeEventListener("wheel", m, Ql), document.removeEventListener("touchmove", m, Ql), document.removeEventListener("touchstart", _, Ql);
    };
  }, []);
  var E = n.removeScrollBar, N = n.inert;
  return y.createElement(
    y.Fragment,
    null,
    N ? y.createElement(f, { styles: aw(d) }) : null,
    E ? y.createElement(Xj, { noRelative: n.noRelative, gapMode: n.gapMode }) : null
  );
}
function ow(n) {
  for (var a = null; n !== null; )
    n instanceof ShadowRoot && (a = n.host, n = n.host), n = n.parentNode;
  return a;
}
const sw = Hj(Ib, rw);
var Fb = y.forwardRef(function(n, a) {
  return y.createElement(Kc, li({}, n, { ref: a, sideCar: sw }));
});
Fb.classNames = Kc.classNames;
var cw = Object.defineProperty, Di = (n, a) => cw(n, "name", { value: a, configurable: !0 }), _o = /* @__PURE__ */ new WeakMap(), yc = /* @__PURE__ */ new WeakMap(), Xf = 0, Zf = /* @__PURE__ */ new Map(), uw = /* @__PURE__ */ new Set([
  //
  "link",
  "meta",
  "noscript",
  "script",
  "style",
  "template"
]), dw = "[aria-live], [data-radix-aria-hidden-exclude]", bp = "radix-aria-hidden-exclude-mount", Sp = "radix-aria-hidden-exclude-unmount";
function fw(n) {
  n.dispatchEvent(new Event(bp, { bubbles: !0, composed: !0 }));
}
Di(fw, "notifyExcludedElementMounted");
function pw(n) {
  n.dispatchEvent(
    new Event(Sp, { bubbles: !0, composed: !0 })
  );
}
Di(pw, "notifyExcludedElementUnmounting");
function eg(n) {
  return n && (n.host || eg(n.parentNode));
}
Di(eg, "unwrapHost");
function Gb(n, a) {
  const r = /* @__PURE__ */ new Set();
  for (const o of a)
    if (n.contains(o))
      r.add(o);
    else {
      const d = eg(o);
      d && n.contains(d) && r.add(d);
    }
  return r;
}
Di(Gb, "correctTargets");
function tg(n, a, r, o) {
  const d = Gb(a, n), f = Zf.get(r) ?? /* @__PURE__ */ new WeakMap();
  Zf.set(r, f);
  const g = /* @__PURE__ */ new Set(), h = /* @__PURE__ */ new WeakSet(), m = new Set(d);
  for (const A of a.querySelectorAll(dw))
    m.add(A);
  let b = /* @__PURE__ */ new Set(), _ = /* @__PURE__ */ new Set(), x = !1;
  return j(a, m), Xf++, a.addEventListener(bp, T), a.addEventListener(Sp, I), () => {
    x = !0, a.removeEventListener(bp, T), a.removeEventListener(Sp, I);
    for (const A of g)
      N(A);
    Xf--, Xf || (_o = /* @__PURE__ */ new WeakMap(), yc = /* @__PURE__ */ new WeakMap(), Zf.clear());
  };
  function j(A, V) {
    b = /* @__PURE__ */ new Set(), _ = new Set(m);
    for (const P of V)
      M(P);
    W(A), b.clear(), _.clear();
  }
  function E(A) {
    const V = A.getAttribute(o), P = o === "inert" ? V !== null : V !== null && V !== "false", K = (_o.get(A) || 0) + 1, le = (f.get(A) || 0) + 1;
    _o.set(A, K), f.set(A, le), g.add(A), K === 1 && P && yc.set(A, !0), le === 1 && A.setAttribute(r, "true"), P || A.setAttribute(o, "true");
  }
  function N(A) {
    const V = _o.get(A) - 1, P = f.get(A) - 1;
    _o.set(A, V), f.set(A, P), g.delete(A), V || (yc.has(A) || A.removeAttribute(o), yc.delete(A)), P || A.removeAttribute(r);
  }
  function w(A) {
    for (const V of m)
      if (A.contains(V))
        return !0;
    return !1;
  }
  function k(A) {
    for (const V of m)
      if (V.contains(A))
        return !0;
    return !1;
  }
  function T(A) {
    const V = A.target;
    let P = null, K = !1, le = V;
    for (; le && le !== a; ) {
      if (g.has(le)) {
        P = le;
        break;
      }
      h.has(le) && (K = !0), le = le.parentElement;
    }
    P ? (m.add(V), N(P), j(P, [V])) : K && m.add(V);
  }
  function I(A) {
    const V = A.target;
    if (!m.has(V))
      return;
    const P = [];
    let K = V.parentElement;
    for (; K && K !== a; )
      P.push(K), K = K.parentElement;
    queueMicrotask(() => {
      if (x || V.isConnected)
        return;
      m.delete(V);
      let le = null;
      for (const fe of P)
        if (fe.isConnected) {
          if (w(fe) || k(fe))
            break;
          h.has(fe) && (le = fe);
        }
      if (le) {
        for (const fe of g)
          le.contains(fe) && N(fe);
        E(le);
      }
    });
  }
  function M(A) {
    !A || b.has(A) || (b.add(A), M(A.parentNode));
  }
  function W(A) {
    if (!(!A || _.has(A))) {
      h.add(A);
      for (const V of A.children)
        if (!uw.has(V.localName))
          if (b.has(V))
            W(V);
          else
            try {
              E(V);
            } catch {
            }
    }
  }
}
Di(tg, "applyAttributeToOthers");
function ng(n, a, r = "data-aria-hidden") {
  return tg(n, a, r, "aria-hidden");
}
Di(ng, "hideOthers");
function Kb(n, a, r = "data-inert-ed") {
  return tg(n, a, r, "inert");
}
Di(Kb, "inertOthers");
function $b() {
  return typeof HTMLElement < "u" && HTMLElement.prototype.hasOwnProperty("inert");
}
Di($b, "supportsInert");
function gw(n, a, r = "data-suppressed") {
  return ($b() ? Kb : ng)(n, a, r);
}
Di(gw, "suppressOthers");
var mw = Object.defineProperty, Gt = (n, a) => mw(n, "name", { value: a, configurable: !0 }), ig = "Dialog", [Yb, Xb] = /* @__PURE__ */ Gp(ig), [hw, qn] = Yb(ig), Zb = /* @__PURE__ */ Gt((n) => {
  const {
    __scopeDialog: a,
    children: r,
    open: o,
    defaultOpen: d,
    onOpenChange: f,
    modal: g = !0
  } = n, h = y.useRef(null), m = y.useRef(null), { nodes: b, registry: _ } = Rb(), [x, j] = rb({
    prop: o,
    defaultProp: d ?? !1,
    onChange: f,
    caller: ig
  }), E = Lc(), N = Lc(), [w, k] = y.useState(E), [T, I] = y.useState(N), [M, W] = y.useState(() => /* @__PURE__ */ new Set()), [A, V] = y.useState(0);
  return /* @__PURE__ */ s.jsx(
    hw,
    {
      scope: a,
      triggerRef: h,
      contentRef: m,
      contentId: T || N,
      setContentId: I,
      titleId: w || E,
      setTitleId: k,
      descriptionIds: M,
      setDescriptionIds: W,
      titlePresent: A > 0,
      descriptionPresent: M.size > 0,
      setTitleCount: V,
      open: x,
      onOpenChange: j,
      onOpenToggle: y.useCallback(() => j((P) => !P), [j]),
      modal: g,
      branchNodes: b,
      branchRegistry: _,
      children: r
    }
  );
}, "Dialog"), yw = "DialogTrigger", vw = /* @__PURE__ */ y.forwardRef(
  /* @__PURE__ */ Gt(function(a, r) {
    const { __scopeDialog: o, ...d } = a, f = qn(yw, o), g = zi(r, f.triggerRef);
    return /* @__PURE__ */ s.jsx(
      xa.button,
      {
        type: "button",
        "aria-haspopup": "dialog",
        "aria-expanded": f.open,
        "aria-controls": f.open ? f.contentId : void 0,
        "data-state": $c(f.open),
        ...d,
        ref: g,
        onClick: si(a.onClick, f.onOpenToggle)
      }
    );
  }, "DialogTrigger")
), Qb = "DialogPortal", [xw, Jb] = Yb(Qb, {
  forceMount: void 0
}), Wb = /* @__PURE__ */ Gt((n) => {
  const { __scopeDialog: a, forceMount: r, children: o, container: d } = n, f = qn(Qb, a);
  return /* @__PURE__ */ s.jsx(xw, { scope: a, forceMount: r, children: y.Children.map(o, (g) => /* @__PURE__ */ s.jsx(Qp, { present: r || f.open, children: /* @__PURE__ */ s.jsx(Cj, { asChild: !0, container: d, children: g }) })) });
}, "DialogPortal"), _p = "DialogOverlay", e0 = /* @__PURE__ */ y.forwardRef(
  /* @__PURE__ */ Gt(function(a, r) {
    const o = Jb(_p, a.__scopeDialog), { forceMount: d = o.forceMount, ...f } = a, g = qn(_p, a.__scopeDialog);
    return g.modal ? /* @__PURE__ */ s.jsx(Qp, { present: d || g.open, children: /* @__PURE__ */ s.jsx(Sw, { ...f, ref: r }) }) : null;
  }, "DialogOverlay")
), bw = /* @__PURE__ */ Yp("DialogOverlay.RemoveScroll"), Sw = /* @__PURE__ */ y.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Gt(function(a, r) {
    const { __scopeDialog: o, ...d } = a, f = qn(_p, o), g = Sb(), h = zi(r, g);
    return (
      // Make sure `Content` is scrollable even when it doesn't live inside
      // `RemoveScroll` (eg. when `Overlay` and `Content` are siblings). Nested
      // layers are registered as branches and added as shards so they remain
      // scrollable too. See https://github.com/radix-ui/primitives/issues/3423
      /* @__PURE__ */ s.jsx(
        Fb,
        {
          as: bw,
          allowPinchZoom: !0,
          shards: y.useMemo(
            () => [f.contentRef, ...f.branchNodes.map((m) => ({ current: m }))],
            [f.contentRef, f.branchNodes]
          ),
          children: /* @__PURE__ */ s.jsx(
            xa.div,
            {
              "data-state": $c(f.open),
              ...d,
              ref: h,
              style: { pointerEvents: "auto", ...d.style }
            }
          )
        }
      )
    );
  }, "DialogOverlayImpl")
), Do = "DialogContent", t0 = /* @__PURE__ */ y.forwardRef(
  /* @__PURE__ */ Gt(function(a, r) {
    const o = Jb(Do, a.__scopeDialog), { forceMount: d = o.forceMount, ...f } = a, g = qn(Do, a.__scopeDialog);
    return /* @__PURE__ */ s.jsx(Qp, { present: d || g.open, children: g.modal ? /* @__PURE__ */ s.jsx(_w, { ...f, ref: r }) : /* @__PURE__ */ s.jsx(Cw, { ...f, ref: r }) });
  }, "DialogContent")
), _w = /* @__PURE__ */ y.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Gt(function(a, r) {
    const o = qn(Do, a.__scopeDialog), d = y.useRef(null), f = zi(r, o.contentRef, d);
    return y.useEffect(() => {
      const g = d.current;
      if (g) {
        const h = g.ownerDocument;
        return ng(/* @__PURE__ */ new Set([g]), h.body);
      }
    }, []), /* @__PURE__ */ s.jsx(
      n0,
      {
        ...a,
        ref: f,
        trapFocus: o.open,
        disableOutsidePointerEvents: o.open,
        onCloseAutoFocus: si(a.onCloseAutoFocus, (g) => {
          var h;
          g.preventDefault(), (h = o.triggerRef.current) == null || h.focus();
        }),
        onPointerDownOutside: si(a.onPointerDownOutside, (g) => {
          const h = g.detail.originalEvent, m = h.button === 0 && h.ctrlKey === !0;
          (h.button === 2 || m) && g.preventDefault();
        }),
        onFocusOutside: si(
          a.onFocusOutside,
          (g) => g.preventDefault()
        )
      }
    );
  }, "DialogContentModal")
), Cw = /* @__PURE__ */ y.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Gt(function(a, r) {
    const o = qn(Do, a.__scopeDialog), d = y.useRef(!1), f = y.useRef(!1);
    return /* @__PURE__ */ s.jsx(
      n0,
      {
        ...a,
        ref: r,
        trapFocus: !1,
        disableOutsidePointerEvents: !1,
        onCloseAutoFocus: (g) => {
          var h, m;
          (h = a.onCloseAutoFocus) == null || h.call(a, g), g.defaultPrevented || (d.current || (m = o.triggerRef.current) == null || m.focus(), g.preventDefault()), d.current = !1, f.current = !1;
        },
        onInteractOutside: (g) => {
          var b, _;
          (b = a.onInteractOutside) == null || b.call(a, g), g.defaultPrevented || (d.current = !0, g.detail.originalEvent.type === "pointerdown" && (f.current = !0));
          const h = g.target;
          ((_ = o.triggerRef.current) == null ? void 0 : _.contains(h)) && g.preventDefault(), g.detail.originalEvent.type === "focusin" && f.current && g.preventDefault();
        }
      }
    );
  }, "DialogContentNonModal")
), n0 = /* @__PURE__ */ y.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Gt(function(a, r) {
    const {
      __scopeDialog: o,
      trapFocus: d,
      onOpenAutoFocus: f,
      onCloseAutoFocus: g,
      "aria-describedby": h,
      children: m,
      id: b,
      ..._
    } = a, x = qn(Do, o);
    Wp();
    const { setContentId: j } = x;
    return Vn(() => (j(Yc(b) || void 0), () => j(void 0)), [b, j]), /* @__PURE__ */ s.jsx(wb, { registry: x.branchRegistry, children: /* @__PURE__ */ s.jsx(
      xj,
      {
        asChild: !0,
        loop: !0,
        trapped: d,
        branches: x.branchNodes,
        onMountAutoFocus: f,
        onUnmountAutoFocus: g,
        children: /* @__PURE__ */ s.jsx(
          hj,
          {
            role: "dialog",
            id: x.contentId,
            "aria-labelledby": x.titlePresent ? x.titleId : void 0,
            "aria-describedby": x.descriptionPresent ? l0(h, ...x.descriptionIds) : h,
            "data-state": $c(x.open),
            ..._,
            ref: r,
            deferPointerDownOutside: !0,
            onDismiss: () => x.onOpenChange(!1),
            children: m
          }
        )
      }
    ) });
  }, "DialogContentImpl")
), i0 = /* @__PURE__ */ y.forwardRef(
  /* @__PURE__ */ Gt(function(a, r) {
    const { __scopeDialog: o, id: d, ...f } = a, g = qn("DialogTitle", o), { setTitleCount: h, setTitleId: m } = g;
    return Vn(() => (h((b) => b + 1), () => h((b) => b - 1)), [h]), Vn(() => (m(Yc(d) || void 0), () => m(void 0)), [d, m]), /* @__PURE__ */ s.jsx(xa.h2, { id: g.titleId, ...f, ref: r });
  }, "DialogTitle")
), a0 = /* @__PURE__ */ y.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Gt(function(a, r) {
    const { __scopeDialog: o, id: d, ...f } = a, g = qn("DialogDescription", o), { setDescriptionIds: h } = g, m = Lc(), b = Yc(d) || m;
    return Vn(() => (h((_) => {
      if (_.has(b))
        return _;
      const x = new Set(_);
      return x.add(b), x;
    }), () => {
      h((_) => {
        const x = new Set(_);
        return x.delete(b), x.size === _.size ? _ : x;
      });
    }), [h, b]), /* @__PURE__ */ s.jsx(xa.p, { id: b, ...f, ref: r });
  }, "DialogDescription")
), jw = "DialogClose", ag = /* @__PURE__ */ y.forwardRef(
  /* @__PURE__ */ Gt(function(a, r) {
    const { __scopeDialog: o, ...d } = a, f = qn(jw, o);
    return /* @__PURE__ */ s.jsx(
      xa.button,
      {
        type: "button",
        ...d,
        ref: r,
        onClick: si(a.onClick, () => f.onOpenChange(!1))
      }
    );
  }, "DialogClose")
);
function l0(...n) {
  const a = /* @__PURE__ */ new Set();
  for (const r of n)
    if (typeof r == "string")
      for (const o of r.trim().split(/\s+/))
        o && a.add(o);
  return a.size > 0 ? Array.from(a).join(" ") : void 0;
}
Gt(l0, "concatAriaDescribedby");
function $c(n) {
  return n ? "open" : "closed";
}
Gt($c, "getState");
function Yc(n) {
  return typeof n == "number" ? String(n) : n;
}
Gt(Yc, "toValidId");
var ww = Object.defineProperty, Ni = (n, a) => ww(n, "name", { value: a, configurable: !0 }), Rw = "AlertDialog", [Ew, BR] = /* @__PURE__ */ Gp(Rw, [
  Xb
]), Oi = Xb(), Aw = /* @__PURE__ */ Ni((n) => {
  const { __scopeAlertDialog: a, ...r } = n, o = Oi(a);
  return /* @__PURE__ */ s.jsx(Zb, { ...o, ...r, modal: !0 });
}, "AlertDialog");
y.forwardRef(
  /* @__PURE__ */ Ni(function(a, r) {
    const { __scopeAlertDialog: o, ...d } = a, f = Oi(o);
    return /* @__PURE__ */ s.jsx(vw, { ...f, ...d, ref: r });
  }, "AlertDialogTrigger")
);
var Tw = /* @__PURE__ */ Ni((n) => {
  const { __scopeAlertDialog: a, ...r } = n, o = Oi(a);
  return /* @__PURE__ */ s.jsx(Wb, { ...o, ...r });
}, "AlertDialogPortal"), zw = y.forwardRef(
  /* @__PURE__ */ Ni(function(a, r) {
    const { __scopeAlertDialog: o, ...d } = a, f = Oi(o);
    return /* @__PURE__ */ s.jsx(e0, { ...f, ...d, ref: r });
  }, "AlertDialogOverlay")
), Dw = "AlertDialogContent", [Nw, Ow] = Ew(Dw), Mw = y.forwardRef(
  /* @__PURE__ */ Ni(function(a, r) {
    const { __scopeAlertDialog: o, children: d, ...f } = a, g = Oi(o), h = y.useRef(null), m = zi(r, h), b = y.useRef(null);
    return /* @__PURE__ */ s.jsx(Nw, { scope: o, cancelRef: b, children: /* @__PURE__ */ s.jsx(
      t0,
      {
        role: "alertdialog",
        ...g,
        ...f,
        ref: m,
        onOpenAutoFocus: si(f.onOpenAutoFocus, (_) => {
          var x;
          _.preventDefault(), (x = b.current) == null || x.focus({ preventScroll: !0 });
        }),
        onPointerDownOutside: (_) => _.preventDefault(),
        onInteractOutside: (_) => _.preventDefault(),
        children: d
      }
    ) });
  }, "AlertDialogContent")
), kw = y.forwardRef(
  /* @__PURE__ */ Ni(function(a, r) {
    const { __scopeAlertDialog: o, ...d } = a, f = Oi(o);
    return /* @__PURE__ */ s.jsx(i0, { ...f, ...d, ref: r });
  }, "AlertDialogTitle")
), Hw = y.forwardRef(/* @__PURE__ */ Ni(function(a, r) {
  const { __scopeAlertDialog: o, ...d } = a, f = Oi(o);
  return /* @__PURE__ */ s.jsx(a0, { ...f, ...d, ref: r });
}, "AlertDialogDescription")), Uw = y.forwardRef(
  /* @__PURE__ */ Ni(function(a, r) {
    const { __scopeAlertDialog: o, ...d } = a, f = Oi(o);
    return /* @__PURE__ */ s.jsx(ag, { ...f, ...d, ref: r });
  }, "AlertDialogAction")
), Lw = "AlertDialogCancel", Iw = y.forwardRef(
  /* @__PURE__ */ Ni(function(a, r) {
    const { __scopeAlertDialog: o, ...d } = a, { cancelRef: f } = Ow(Lw, o), g = Oi(o), h = zi(r, f);
    return /* @__PURE__ */ s.jsx(ag, { ...g, ...d, ref: h });
  }, "AlertDialogCancel")
);
const $ = Lx.forwardRef(
  function({ className: a = "", variant: r = "secondary", ...o }, d) {
    return /* @__PURE__ */ s.jsx("button", { ref: d, className: `pi-button pi-button--${r} ${a}`, ...o });
  }
);
function ke({ className: n = "", ...a }) {
  return /* @__PURE__ */ s.jsx("input", { className: `pi-input ${n}`, ...a });
}
function Cp({ className: n = "", ...a }) {
  return /* @__PURE__ */ s.jsx("input", { type: "checkbox", className: `pi-checkbox ${n}`, ...a });
}
function ft({ className: n = "", ...a }) {
  return /* @__PURE__ */ s.jsx("select", { className: `pi-select ${n}`, ...a });
}
function No({ className: n = "", ...a }) {
  return /* @__PURE__ */ s.jsx("textarea", { className: `pi-textarea ${n}`, ...a });
}
function fn({ tone: n, children: a }) {
  return /* @__PURE__ */ s.jsx("span", { className: `pi-badge pi-badge--${n}`, children: a });
}
function ye({ label: n, help: a, error: r, htmlFor: o, children: d }) {
  const f = `${o}-help`, g = `${o}-error`, h = r ? g : a ? f : void 0, m = y.isValidElement(d) ? y.cloneElement(d, {
    "aria-describedby": [d.props["aria-describedby"], h].filter(Boolean).join(" ") || void 0
  }) : d;
  return /* @__PURE__ */ s.jsxs("div", { className: "pi-field", children: [
    /* @__PURE__ */ s.jsx("label", { className: "pi-label", htmlFor: o, children: n }),
    m,
    r ? /* @__PURE__ */ s.jsx("p", { className: "pi-field-error", id: g, role: "alert", children: r }) : a ? /* @__PURE__ */ s.jsx("p", { className: "pi-field-help", id: f, children: a }) : null
  ] });
}
const xt = Zb;
function bt({ title: n, description: a, closeLabel: r, children: o, kind: d = "dialog" }) {
  return /* @__PURE__ */ s.jsxs(Wb, { children: [
    /* @__PURE__ */ s.jsx(e0, { className: "pi-overlay" }),
    /* @__PURE__ */ s.jsxs(t0, { className: d === "drawer" ? "pi-drawer" : d === "wide" ? "pi-dialog pi-dialog--wide" : "pi-dialog", children: [
      /* @__PURE__ */ s.jsxs("div", { className: "pi-dialog-heading", children: [
        /* @__PURE__ */ s.jsxs("div", { children: [
          /* @__PURE__ */ s.jsx(i0, { className: "pi-dialog-title", children: n }),
          a ? /* @__PURE__ */ s.jsx(a0, { className: "pi-dialog-description", children: a }) : null
        ] }),
        /* @__PURE__ */ s.jsx(ag, { className: "pi-icon-button", "aria-label": r, children: /* @__PURE__ */ s.jsx(D1, { "aria-hidden": "true", size: 18 }) })
      ] }),
      o
    ] })
  ] });
}
const ba = Aw, Sa = Iw, nl = Uw;
function _a({ title: n, description: a, children: r }) {
  return /* @__PURE__ */ s.jsxs(Tw, { children: [
    /* @__PURE__ */ s.jsx(zw, { className: "pi-overlay" }),
    /* @__PURE__ */ s.jsxs(Mw, { className: "pi-alert-dialog", children: [
      /* @__PURE__ */ s.jsx(kw, { className: "pi-dialog-title", children: n }),
      /* @__PURE__ */ s.jsx(Hw, { className: "pi-dialog-description", children: a }),
      r
    ] })
  ] });
}
const Bw = {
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
  ssoPolicySaved: "Login policy revision {revision} was published."
}, Pw = {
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
  ssoPolicySaved: "ログインポリシーのリビジョン {revision} を公開しました。"
}, Vw = {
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
  ssoPolicySaved: "已发布登录策略修订 {revision}。"
}, qw = {
  "en-US": Bw,
  "zh-CN": Vw,
  "ja-JP": Pw
};
function Fw(n) {
  const a = n.trim().toLowerCase();
  return a === "zh" || a.startsWith("zh-") ? "zh-CN" : a === "ja" || a.startsWith("ja-") ? "ja-JP" : "en-US";
}
function yr(n) {
  const a = Fw(n), r = qw[a];
  return {
    locale: a,
    text(o, d = {}) {
      return Object.entries(d).reduce(
        (f, [g, h]) => f.replaceAll(`{${g}}`, String(h)),
        r[o]
      );
    },
    date(o) {
      return new Intl.DateTimeFormat(a, { dateStyle: "medium", timeStyle: "short" }).format(new Date(o));
    }
  };
}
const Xa = {
  search: "identity.users.search",
  create: "identity.users.create",
  invite: "identity.users.invite",
  resendInvitation: "identity.users.invitation_resend",
  disableImpact: "identity.users.disable_impact",
  disable: "identity.users.disable",
  enable: "identity.users.enable"
}, r0 = ["employee", "contractor", "partner_staff", "temporary"], Dc = "/praxis/management/members", o0 = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/, sx = /^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/, cx = ["id", "user_id", "name", "email", "account_type", "reporting_path", "status", "version", "created_at", "updated_at"], Gw = ["given_name", "middle_name", "family_name", "name_prefix", "name_suffix", "native_name", "name_locale", "phone", "locale", "timezone", "org_id", "support_org_id", "manager_user_id", "worker_no", "worker_type", "work_status", "start_date", "end_date"];
class Kw {
  constructor(a) {
    this.host = a;
  }
  async list(a = {}, r) {
    var f;
    const o = new URLSearchParams({ limit: "50" });
    a.after && o.set("after", a.after), (f = a.search) != null && f.trim() && o.set("search", a.search.trim()), a.status && o.set("status", a.status);
    const d = await this.host.request({
      audience: We,
      path: `${Dc}?${o.toString()}`,
      init: { method: "GET", headers: { Accept: "application/json" }, signal: r }
    });
    return $w(await ze(d, 512 * 1024));
  }
  async get(a, r) {
    const o = await this.host.request({
      audience: We,
      path: vc(a),
      init: { method: "GET", headers: { Accept: "application/json" }, signal: r }
    });
    return Xc(await ze(o, 64 * 1024));
  }
  async invite(a) {
    const r = await this.host.request({
      audience: We,
      path: `${Dc}/invitations`,
      init: { method: "POST", headers: dx(), body: JSON.stringify(ux(a)) }
    });
    return Xw(await ze(r, 96 * 1024));
  }
  async create(a) {
    const r = await this.host.request({
      audience: We,
      path: Dc,
      init: { method: "POST", headers: dx(), body: JSON.stringify(ux(a)) }
    });
    return Yw(await ze(r, 96 * 1024));
  }
  async resendInvitation(a) {
    const r = await this.host.request({
      audience: We,
      path: `${vc(a)}/invitation`,
      init: { method: "POST", headers: fx() }
    }), o = await ze(r, 16 * 1024);
    return (!va(o) || !Oo(o, ["status", "expires_at"]) || o.status !== "sent") && dt(), { status: "sent", expiresAtMillis: Ic(o.expires_at) };
  }
  async disableImpact(a) {
    const r = await this.host.request({
      audience: We,
      path: `${vc(a)}/disable-impact`,
      init: { method: "GET", headers: { Accept: "application/json" } }
    }), o = await ze(r, 128 * 1024);
    return (!va(o) || !Oo(o, ["user_id", "profile_bindings", "active_entitlement_role_ids", "sessions_will_be_revoked", "business_facts_preserved"]) || o.user_id !== a || !e2(o.profile_bindings, 1e3) || !t2(o.active_entitlement_role_ids, 1e3) || typeof o.sessions_will_be_revoked != "boolean" || typeof o.business_facts_preserved != "boolean") && dt(), {
      userId: a,
      profileBindingCount: o.profile_bindings.length,
      activeRoleCount: o.active_entitlement_role_ids.length,
      sessionsWillBeRevoked: o.sessions_will_be_revoked,
      businessFactsPreserved: o.business_facts_preserved
    };
  }
  async setStatus(a, r) {
    const o = await this.host.request({
      audience: We,
      path: `${vc(a)}/${r === "active" ? "enable" : "disable"}`,
      init: { method: "POST", headers: fx() }
    });
    await zo(o);
  }
}
function vc(n) {
  if (!o0.test(n)) throw new ve(400, "invalid_request");
  return `${Dc}/${encodeURIComponent(n)}`;
}
function ux(n) {
  var a;
  return {
    user_id: `user_${crypto.randomUUID().replaceAll("-", "")}`,
    name: n.name.trim(),
    email: n.email.trim().toLocaleLowerCase("en-US"),
    account_type: "human",
    locale: n.locale,
    org_id: n.organizationId,
    ...(a = n.workerNumber) != null && a.trim() ? { worker_no: n.workerNumber.trim() } : {},
    worker_type: n.workerType,
    status: "active"
  };
}
function dx() {
  return new Headers({
    Accept: "application/json",
    "Content-Type": "application/json",
    "Idempotency-Key": `praxis-identity_member_${crypto.randomUUID()}`
  });
}
function fx() {
  return new Headers({ Accept: "application/json", "Idempotency-Key": `praxis-identity_member_action_${crypto.randomUUID()}` });
}
function $w(n) {
  return (!va(n) || !(Oo(n, ["items", "page_size", "total", "has_next"]) || Oo(n, ["items", "page_size", "total", "has_next", "next_id"])) || !Array.isArray(n.items) || n.items.length > 100 || !Ww(n.page_size, 1, 100) || !Jw(n.total) || n.total < n.items.length || typeof n.has_next != "boolean") && dt(), (n.has_next && !Uo(n.next_id) || !n.has_next && n.next_id !== void 0) && dt(), {
    items: n.items.map(Xc),
    total: n.total,
    hasNext: n.has_next,
    ...typeof n.next_id == "string" ? { nextCursor: n.next_id } : {}
  };
}
function Xc(n) {
  return (!va(n) || !cx.every((a) => Object.prototype.hasOwnProperty.call(n, a)) || !Object.keys(n).every((a) => cx.includes(a) || Gw.includes(a)) || !px(n.id) || !Uo(n.user_id) || !nr(n.name, 1, 256) || !Qw(n.email) || n.account_type !== "human" || !nr(n.reporting_path, 1, 2048) || n.status !== "active" && n.status !== "disabled" || !px(n.version)) && dt(), Zw(n), {
    databaseId: n.id,
    userId: n.user_id,
    name: n.name,
    email: n.email,
    ...typeof n.locale == "string" ? { locale: n.locale } : {},
    ...typeof n.org_id == "string" ? { organizationId: n.org_id } : {},
    ...typeof n.manager_user_id == "string" ? { managerUserId: n.manager_user_id } : {},
    reportingPath: n.reporting_path,
    ...typeof n.worker_no == "string" ? { workerNumber: n.worker_no } : {},
    ...typeof n.worker_type == "string" ? { workerType: n.worker_type } : {},
    ...typeof n.work_status == "string" ? { workStatus: n.work_status } : {},
    status: n.status,
    version: n.version,
    createdAtMillis: Ic(n.created_at),
    updatedAtMillis: Ic(n.updated_at)
  };
}
function Yw(n) {
  (!va(n) || !Object.prototype.hasOwnProperty.call(n, "initial_password") || !Object.prototype.hasOwnProperty.call(n, "must_change_password") || typeof n.initial_password != "string" || n.initial_password.length < 1 || n.initial_password.length > 1024 || n.initial_password.includes("\0") || n.must_change_password !== !0) && dt();
  const a = s0(n, ["initial_password", "must_change_password"]);
  return { member: Xc(a), initialPassword: n.initial_password, mustChangePassword: !0 };
}
function Xw(n) {
  (!va(n) || !Object.prototype.hasOwnProperty.call(n, "invitation")) && dt();
  const a = Object.prototype.hasOwnProperty.call(n, "delivery_error"), r = s0(n, ["invitation", ...a ? ["delivery_error"] : []]);
  (!va(n.invitation) || !Oo(n.invitation, ["status", "expires_at"]) || n.invitation.status !== "sent" && n.invitation.status !== "failed" || a && !Uo(n.delivery_error)) && dt();
  const o = n.invitation.expires_at === "" ? void 0 : Ic(n.invitation.expires_at);
  return n.invitation.status === "sent" && o === void 0 && dt(), {
    member: Xc(r),
    deliveryStatus: n.invitation.status,
    ...o === void 0 ? {} : { expiresAtMillis: o },
    ...typeof n.delivery_error == "string" ? { deliveryError: n.delivery_error } : {}
  };
}
function Zw(n) {
  for (const a of ["given_name", "middle_name", "family_name", "name_prefix", "name_suffix", "native_name"])
    n[a] !== void 0 && !nr(n[a], 1, 256) && dt();
  n.name_locale !== void 0 && (typeof n.name_locale != "string" || !sx.test(n.name_locale)) && dt(), n.phone !== void 0 && !nr(n.phone, 1, 64) && dt(), n.locale !== void 0 && (typeof n.locale != "string" || !sx.test(n.locale)) && dt(), n.timezone !== void 0 && !nr(n.timezone, 1, 128) && dt();
  for (const a of ["org_id", "support_org_id", "manager_user_id"])
    n[a] !== void 0 && !Uo(n[a]) && dt();
  n.worker_no !== void 0 && !nr(n.worker_no, 1, 128) && dt(), n.worker_type !== void 0 && !r0.includes(n.worker_type) && dt(), n.work_status !== void 0 && !["pending", "active", "suspended", "terminated"].includes(String(n.work_status)) && dt();
  for (const a of ["start_date", "end_date"])
    n[a] !== void 0 && (typeof n[a] != "string" || !/^\d{4}-\d{2}-\d{2}$/.test(n[a])) && dt();
}
function s0(n, a) {
  return Object.fromEntries(Object.entries(n).filter(([r]) => !a.includes(r)));
}
function Ic(n) {
  (typeof n != "string" || n.length < 1 || n.length > 64) && dt();
  const a = Date.parse(n);
  return Number.isFinite(a) || dt(), a;
}
function Qw(n) {
  return typeof n == "string" && n.length >= 3 && n.length <= 320 && /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(n);
}
function Uo(n) {
  return typeof n == "string" && o0.test(n);
}
function nr(n, a, r) {
  return typeof n == "string" && n.length >= a && n.length <= r && !/[\u0000\r\n<>]/.test(n);
}
function px(n) {
  return typeof n == "number" && Number.isSafeInteger(n) && n > 0;
}
function Jw(n) {
  return typeof n == "number" && Number.isSafeInteger(n) && n >= 0;
}
function Ww(n, a, r) {
  return typeof n == "number" && Number.isSafeInteger(n) && n >= a && n <= r;
}
function e2(n, a) {
  return Array.isArray(n) && n.length <= a && n.every(va);
}
function t2(n, a) {
  return Array.isArray(n) && n.length <= a && n.every(Uo);
}
function Oo(n, a) {
  return Object.keys(n).length === a.length && a.every((o) => Object.prototype.hasOwnProperty.call(n, o));
}
function va(n) {
  return typeof n == "object" && n !== null && !Array.isArray(n);
}
function dt() {
  throw new ve(502, "invalid_response");
}
const ir = {
  read: "identity.organization_units.list",
  get: "identity.organization_units.get",
  create: "identity.organization_units.create",
  update: "identity.organization_units.update"
}, c0 = [
  "company",
  "division",
  "department",
  "team",
  "region",
  "store",
  "warehouse"
], Qf = "/praxis/management/organization-units/", n2 = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/, u0 = /^(?:empty|[a-f0-9]{64})$/;
class lg {
  constructor(a) {
    this.host = a;
  }
  async list(a) {
    const r = await this.host.request({
      audience: We,
      path: Qf,
      init: { method: "GET", headers: { Accept: "application/json" }, signal: a }
    }), o = await ze(r, 512 * 1024);
    return (!Array.isArray(o) || o.length > 2e3) && ga(), o.map(hx);
  }
  async create(a) {
    const r = `orgunit_${crypto.randomUUID().replaceAll("-", "")}`, o = gx("organization-unit-create", "empty"), d = await this.host.request({
      audience: We,
      path: Qf,
      init: {
        method: "POST",
        headers: o.headers,
        body: JSON.stringify(a2(r, a, "active"))
      }
    });
    return mx(d, await ze(d, 64 * 1024), r), r;
  }
  async update(a, r) {
    var b;
    const o = `${Qf}${encodeURIComponent(a.organizationUnitId)}`, d = await this.host.request({
      audience: We,
      path: o,
      init: { method: "GET", headers: { Accept: "application/json" } }
    }), f = hx(await ze(d, 64 * 1024));
    if (f.organizationUnitId !== a.organizationUnitId && ga(), !i2(a, f)) throw new ve(409, "resource_conflict");
    const g = ((b = d.headers.get("X-Resource-Hash")) == null ? void 0 : b.trim()) ?? "";
    (!u0.test(g) || g === "empty") && ga();
    const h = gx("organization-unit-update", g), m = await this.host.request({
      audience: We,
      path: o,
      init: {
        method: "PATCH",
        headers: h.headers,
        body: JSON.stringify({
          id: f.databaseId,
          organization_unit_id: f.organizationUnitId,
          code: r.code,
          name: r.name,
          node_type: r.nodeType,
          ...r.parentId ? { parent_id: r.parentId } : {},
          path: f.path,
          ancestor_ids: f.ancestorIds,
          depth: f.depth,
          sort_order: r.sortOrder,
          status: r.status ?? f.status
        })
      }
    });
    return mx(m, await ze(m, 64 * 1024), a.organizationUnitId), a.organizationUnitId;
  }
}
function i2(n, a) {
  return n.databaseId === a.databaseId && n.organizationUnitId === a.organizationUnitId && n.code === a.code && n.name === a.name && n.nodeType === a.nodeType && n.parentId === a.parentId && n.path === a.path && n.depth === a.depth && n.sortOrder === a.sortOrder && n.status === a.status && n.ancestorIds.length === a.ancestorIds.length && n.ancestorIds.every((r, o) => r === a.ancestorIds[o]);
}
function gx(n, a) {
  const r = `praxis-identity_${n}_${crypto.randomUUID()}`;
  return {
    headers: new Headers({
      Accept: "application/json",
      "Content-Type": "application/json",
      "Builder-Task-ID": `${n}.${r}`,
      "Idempotency-Key": r,
      "Expected-Schema-Hash": a
    })
  };
}
function a2(n, a, r) {
  return {
    organization_unit_id: n,
    code: a.code,
    name: a.name,
    node_type: a.nodeType,
    ...a.parentId ? { parent_id: a.parentId } : {},
    ancestor_ids: [],
    depth: 0,
    sort_order: a.sortOrder,
    status: r
  };
}
function mx(n, a, r) {
  var d;
  const o = ((d = n.headers.get("X-Resource-Hash")) == null ? void 0 : d.trim()) ?? "";
  if ((!u0.test(o) || o === "empty") && ga(), Nc(a) && d0(a, ["resource", "resource_hash"])) {
    (a.resource_hash !== o || !Nc(a.resource) || a.resource.organization_unit_id !== r) && ga();
    return;
  }
  (!Nc(a) || a.organization_unit_id !== r) && ga();
}
function hx(n) {
  Nc(n) || ga();
  const a = Object.prototype.hasOwnProperty.call(n, "parent_id"), r = ["id", "organization_unit_id", "code", "name", "node_type", ...a ? ["parent_id"] : [], "path", "ancestor_ids", "depth", "sort_order", "status"];
  return (!d0(n, r) || !yx(n.id) || !Jf(n.organization_unit_id) || !Wf(n.code, 1, 128) || !Wf(n.name, 1, 256) || !c0.includes(n.node_type) || a && n.parent_id !== null && !Jf(n.parent_id) || !Wf(n.path, 1, 2048) || !Array.isArray(n.ancestor_ids) || n.ancestor_ids.length > 64 || !n.ancestor_ids.every(Jf) || !yx(n.depth) || n.depth > 64 || !l2(n.sort_order, -1e6, 1e6) || n.status !== "active" && n.status !== "disabled") && ga(), {
    databaseId: n.id,
    organizationUnitId: n.organization_unit_id,
    code: n.code,
    name: n.name,
    nodeType: n.node_type,
    ...typeof n.parent_id == "string" ? { parentId: n.parent_id } : {},
    path: n.path,
    ancestorIds: [...n.ancestor_ids],
    depth: n.depth,
    sortOrder: n.sort_order,
    status: n.status
  };
}
function Jf(n) {
  return typeof n == "string" && n2.test(n);
}
function Wf(n, a, r) {
  return typeof n == "string" && n.length >= a && n.length <= r && !/[\u0000\r\n<>]/.test(n);
}
function yx(n) {
  return typeof n == "number" && Number.isSafeInteger(n) && n >= 0;
}
function l2(n, a, r) {
  return typeof n == "number" && Number.isSafeInteger(n) && n >= a && n <= r;
}
function d0(n, a) {
  return Object.keys(n).length === a.length && a.every((o) => Object.prototype.hasOwnProperty.call(n, o));
}
function Nc(n) {
  return typeof n == "object" && n !== null && !Array.isArray(n);
}
function ga() {
  throw new ve(502, "invalid_response");
}
function r2({ host: n }) {
  const a = y.useMemo(() => yr(n.locale), [n.locale]), r = y.useMemo(() => new Kw(n), [n]), o = y.useMemo(() => new lg(n), [n]), d = n.hasCapability(Xa.search), f = n.hasCapability(ir.read), g = n.hasCapability(Xa.invite) && f, h = n.hasCapability(Xa.create) && f, m = n.hasCapability(Xa.resendInvitation), b = n.hasCapability(Xa.disable) && n.hasCapability(Xa.disableImpact), _ = n.hasCapability(Xa.enable), [x, j] = y.useState("loading"), [E, N] = y.useState(), [w, k] = y.useState(), [T, I] = y.useState({ items: [], total: 0, hasNext: !1 }), [M, W] = y.useState([]), [A, V] = y.useState(!1), [P, K] = y.useState(""), [le, fe] = y.useState(""), [he, se] = y.useState("all"), [we, De] = y.useState(), [Re, J] = y.useState([]), [q, ee] = y.useState(0), [ce, pe] = y.useState(), [Ne, He] = y.useState(), [et, S] = y.useState(), [B, X] = y.useState(), [ae, ge] = y.useState(), [Se, Ee] = y.useState(!1), [Q, oe] = y.useState(), Ze = y.useRef(0);
  y.useEffect(() => {
    const ne = ++Ze.current, Oe = new AbortController();
    return N(void 0), d ? (j("loading"), r.list({ after: we, search: le, ...he === "all" ? {} : { status: he } }, Oe.signal).then((pt) => {
      Ze.current !== ne || Oe.signal.aborted || (I(pt), j("ready"));
    }).catch((pt) => {
      if (Ze.current !== ne || Oe.signal.aborted) return;
      const en = pt instanceof ve ? pt : new ve(0, "network_error");
      N(en), j(en.status === 403 ? "denied" : "error");
    }), () => Oe.abort()) : (I({ items: [], total: 0, hasNext: !1 }), j("denied"), () => Oe.abort());
  }, [r, we, d, q, le, he]), y.useEffect(() => {
    if (!f) {
      W([]);
      return;
    }
    const ne = new AbortController();
    return o.list(ne.signal).then((Oe) => {
      W(Oe.filter((pt) => pt.status === "active").sort((pt, en) => pt.path.localeCompare(en.path))), V(!1);
    }).catch(() => {
      ne.signal.aborted || V(!0);
    }), () => ne.abort();
  }, [f, o]);
  const Tt = y.useMemo(() => new Map(M.map((ne) => [ne.organizationUnitId, ne.name])), [M]), Z = (ne) => pe(ne), xe = y.useMemo(() => [
    {
      accessorKey: "name",
      header: a.text("member"),
      cell: ({ row: ne }) => /* @__PURE__ */ s.jsxs("span", { className: "pi-member-name", children: [
        /* @__PURE__ */ s.jsx("i", { "aria-hidden": "true", children: /* @__PURE__ */ s.jsx(Uc, { size: 15 }) }),
        /* @__PURE__ */ s.jsxs("span", { children: [
          /* @__PURE__ */ s.jsx("strong", { children: ne.original.name }),
          /* @__PURE__ */ s.jsx("small", { children: ne.original.email })
        ] })
      ] })
    },
    { id: "organization", header: a.text("memberOrganization"), cell: ({ row: ne }) => /* @__PURE__ */ s.jsx("span", { children: ne.original.organizationId ? Tt.get(ne.original.organizationId) ?? ne.original.organizationId : a.text("notAssigned") }) },
    { id: "worker", header: a.text("memberWorkerType"), cell: ({ row: ne }) => a.text(rg(ne.original.workerType)) },
    { id: "status", header: a.text("status"), cell: ({ row: ne }) => /* @__PURE__ */ s.jsx(jp, { status: ne.original.status, i18n: a }) },
    { accessorKey: "updatedAtMillis", header: a.text("updated"), cell: ({ getValue: ne }) => /* @__PURE__ */ s.jsx("span", { className: "pi-date", children: a.date(Number(ne())) }) },
    {
      id: "actions",
      header: () => /* @__PURE__ */ s.jsx("span", { className: "pi-sr-only", children: a.text("actions") }),
      cell: ({ row: ne }) => /* @__PURE__ */ s.jsx($, { variant: "ghost", className: "pi-row-action", "aria-label": `${a.text("memberDetails")}: ${ne.original.name}`, onClick: (Oe) => {
        Oe.stopPropagation(), Z(ne.original);
      }, children: /* @__PURE__ */ s.jsx(fr, { "aria-hidden": "true", size: 18 }) })
    }
  ], [a, Tt]), te = ur({ data: T.items, columns: xe, getCoreRowModel: cr() }), ie = () => {
    De(void 0), J([]), ee((ne) => ne + 1);
  }, tt = (ne) => {
    ne.preventDefault(), fe(P.trim()), De(void 0), J([]);
  }, Ut = async (ne) => {
    if (k(void 0), Ne === "invite") {
      const Oe = await r.invite(ne);
      He(void 0), pe(Oe.member), oe(Oe.deliveryStatus === "sent" && Oe.expiresAtMillis ? a.text("memberInvitationSent", { date: a.date(Oe.expiresAtMillis) }) : a.text("memberInvitationFailed", { code: Oe.deliveryError ?? "delivery_failed" }));
    } else {
      const Oe = await r.create(ne);
      He(void 0), pe(void 0), S({ member: Oe.member, password: Oe.initialPassword });
    }
    ie();
  }, Bt = async (ne) => {
    const Oe = ne.status === "active" ? "disabled" : "active";
    if (k(void 0), Oe === "active") {
      X({ member: ne, next: Oe });
      return;
    }
    Ee(!0);
    try {
      const pt = await r.disableImpact(ne.userId);
      X({ member: ne, next: Oe, impact: pt });
    } catch (pt) {
      k(Oc(pt));
    } finally {
      Ee(!1);
    }
  }, Fn = async () => {
    if (B)
      try {
        await r.setStatus(B.member.userId, B.next), oe(a.text(B.next === "active" ? "memberEnabled" : "memberDisabled")), X(void 0), pe(void 0), ie();
      } catch (ne) {
        k(Oc(ne)), X(void 0);
      }
  }, On = async () => {
    if (ae)
      try {
        const ne = await r.resendInvitation(ae.userId);
        oe(a.text("memberInvitationSent", { date: a.date(ne.expiresAtMillis) })), ge(void 0);
      } catch (ne) {
        k(Oc(ne)), ge(void 0);
      }
  };
  return /* @__PURE__ */ s.jsxs("main", { className: "pi-page", lang: a.locale, children: [
    /* @__PURE__ */ s.jsxs("header", { className: "pi-page-header", children: [
      /* @__PURE__ */ s.jsxs("div", { children: [
        /* @__PURE__ */ s.jsx("p", { className: "pi-eyebrow", children: "Praxis Identity" }),
        /* @__PURE__ */ s.jsx("h1", { children: a.text("membersTitle") }),
        /* @__PURE__ */ s.jsx("p", { className: "pi-page-description", children: a.text("membersDescription") })
      ] }),
      /* @__PURE__ */ s.jsxs("div", { className: "pi-heading-actions", children: [
        /* @__PURE__ */ s.jsxs($, { disabled: !h || A || M.length === 0, onClick: () => He("direct"), title: h ? void 0 : a.text("permissionDeniedAction"), children: [
          /* @__PURE__ */ s.jsx(oi, { "aria-hidden": "true", size: 17 }),
          a.text("createMemberDirectly")
        ] }),
        /* @__PURE__ */ s.jsxs($, { variant: "primary", disabled: !g || A || M.length === 0, onClick: () => He("invite"), title: g ? void 0 : a.text("permissionDeniedAction"), children: [
          /* @__PURE__ */ s.jsx(Vp, { "aria-hidden": "true", size: 17 }),
          a.text("inviteMember")
        ] })
      ] })
    ] }),
    /* @__PURE__ */ s.jsxs("section", { className: "pi-authority", "aria-labelledby": "pi-member-authority-title", children: [
      /* @__PURE__ */ s.jsx(Tn, { "aria-hidden": "true", size: 19 }),
      /* @__PURE__ */ s.jsxs("div", { children: [
        /* @__PURE__ */ s.jsx("h2", { id: "pi-member-authority-title", children: a.text("memberAuthorityTitle") }),
        /* @__PURE__ */ s.jsx("p", { children: a.text("memberAuthorityBody") })
      ] }),
      /* @__PURE__ */ s.jsxs("span", { className: "pi-read-only", children: [
        /* @__PURE__ */ s.jsx(Uc, { "aria-hidden": "true", size: 14 }),
        a.text("humanAccountsOnly")
      ] })
    ] }),
    Q ? /* @__PURE__ */ s.jsxs("div", { className: "pi-notice pi-notice--success", role: "status", children: [
      /* @__PURE__ */ s.jsx(dr, { "aria-hidden": "true", size: 18 }),
      /* @__PURE__ */ s.jsx("span", { children: Q }),
      /* @__PURE__ */ s.jsx("button", { onClick: () => oe(void 0), "aria-label": a.text("close"), children: "×" })
    ] }) : null,
    w ? /* @__PURE__ */ s.jsxs("div", { className: "pi-inline-error pi-page-error", role: "alert", children: [
      /* @__PURE__ */ s.jsx(ct, { "aria-hidden": "true", size: 17 }),
      wp(w, a)
    ] }) : null,
    A ? /* @__PURE__ */ s.jsxs("div", { className: "pi-inline-error pi-page-error", role: "alert", children: [
      /* @__PURE__ */ s.jsx(ct, { "aria-hidden": "true", size: 17 }),
      a.text("memberOrganizationsUnavailable")
    ] }) : null,
    /* @__PURE__ */ s.jsxs("section", { className: "pi-workspace", "aria-label": a.text("membersTitle"), children: [
      /* @__PURE__ */ s.jsxs("div", { className: "pi-toolbar", children: [
        /* @__PURE__ */ s.jsxs("form", { className: "pi-search", onSubmit: tt, children: [
          /* @__PURE__ */ s.jsx("span", { className: "pi-sr-only", children: a.text("memberSearchLabel") }),
          /* @__PURE__ */ s.jsx(mr, { "aria-hidden": "true", size: 16 }),
          /* @__PURE__ */ s.jsx("input", { value: P, maxLength: 256, onChange: (ne) => K(ne.target.value), placeholder: a.text("memberSearchPlaceholder"), "aria-label": a.text("memberSearchLabel") })
        ] }),
        /* @__PURE__ */ s.jsxs("label", { className: "pi-filter", children: [
          /* @__PURE__ */ s.jsx("span", { children: a.text("memberStatusFilter") }),
          /* @__PURE__ */ s.jsxs(ft, { value: he, onChange: (ne) => {
            se(ne.target.value), De(void 0), J([]);
          }, children: [
            /* @__PURE__ */ s.jsx("option", { value: "all", children: a.text("allMemberStatuses") }),
            /* @__PURE__ */ s.jsx("option", { value: "active", children: a.text("active") }),
            /* @__PURE__ */ s.jsx("option", { value: "disabled", children: a.text("memberDisabledStatus") })
          ] })
        ] }),
        /* @__PURE__ */ s.jsx("span", { className: "pi-current-page", children: a.text("memberCount", { visible: T.items.length, total: T.total }) }),
        /* @__PURE__ */ s.jsxs($, { variant: "ghost", onClick: () => ee((ne) => ne + 1), disabled: x === "loading", children: [
          /* @__PURE__ */ s.jsx(gr, { "aria-hidden": "true", size: 16 }),
          a.text("refresh")
        ] })
      ] }),
      /* @__PURE__ */ s.jsxs("div", { className: "pi-table-region", "aria-live": "polite", "aria-busy": x === "loading", children: [
        x === "loading" ? /* @__PURE__ */ s.jsx(xc, { kind: "loading", title: a.text("membersLoading") }) : null,
        x === "denied" ? /* @__PURE__ */ s.jsx(xc, { kind: "error", title: a.text("membersForbidden") }) : null,
        x === "error" ? /* @__PURE__ */ s.jsx(xc, { kind: "error", title: wp(E, a), action: /* @__PURE__ */ s.jsx($, { onClick: () => ee((ne) => ne + 1), children: a.text("retry") }) }) : null,
        x === "ready" && T.items.length === 0 ? /* @__PURE__ */ s.jsx(xc, { kind: "empty", title: le || he !== "all" ? a.text("memberNoMatchesTitle") : a.text("memberEmptyTitle"), body: le || he !== "all" ? a.text("memberNoMatchesBody") : a.text("memberEmptyBody"), action: !le && he === "all" && g ? /* @__PURE__ */ s.jsx($, { variant: "primary", onClick: () => He("invite"), children: a.text("inviteMember") }) : void 0 }) : null,
        x === "ready" && T.items.length > 0 ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
          /* @__PURE__ */ s.jsxs("table", { className: "pi-table", children: [
            /* @__PURE__ */ s.jsx("thead", { children: te.getHeaderGroups().map((ne) => /* @__PURE__ */ s.jsx("tr", { children: ne.headers.map((Oe) => /* @__PURE__ */ s.jsx("th", { children: Oe.isPlaceholder ? null : Dn(Oe.column.columnDef.header, Oe.getContext()) }, Oe.id)) }, ne.id)) }),
            /* @__PURE__ */ s.jsx("tbody", { children: te.getRowModel().rows.map((ne) => /* @__PURE__ */ s.jsx("tr", { tabIndex: 0, onClick: () => Z(ne.original), onKeyDown: (Oe) => {
              Oe.key === "Enter" && Z(ne.original);
            }, children: ne.getVisibleCells().map((Oe) => /* @__PURE__ */ s.jsx("td", { children: Dn(Oe.column.columnDef.cell, Oe.getContext()) }, Oe.id)) }, ne.original.userId)) })
          ] }),
          /* @__PURE__ */ s.jsx("div", { className: "pi-mobile-list", children: T.items.map((ne) => /* @__PURE__ */ s.jsxs("button", { className: "pi-mobile-card", onClick: () => Z(ne), children: [
            /* @__PURE__ */ s.jsxs("span", { children: [
              /* @__PURE__ */ s.jsx("strong", { children: ne.name }),
              /* @__PURE__ */ s.jsx(jp, { status: ne.status, i18n: a })
            ] }),
            /* @__PURE__ */ s.jsx("small", { children: ne.email }),
            /* @__PURE__ */ s.jsx("small", { children: ne.organizationId ? Tt.get(ne.organizationId) ?? ne.organizationId : a.text("notAssigned") })
          ] }, ne.userId)) })
        ] }) : null
      ] }),
      x === "ready" && (Re.length > 0 || T.hasNext) ? /* @__PURE__ */ s.jsxs("div", { className: "pi-pagination", children: [
        /* @__PURE__ */ s.jsx("span", { children: a.text("pageNumber", { page: Re.length + 1 }) }),
        /* @__PURE__ */ s.jsxs("div", { children: [
          /* @__PURE__ */ s.jsxs($, { disabled: Re.length === 0, onClick: () => {
            const ne = [...Re];
            De(ne.pop()), J(ne);
          }, children: [
            /* @__PURE__ */ s.jsx(Vc, { "aria-hidden": "true", size: 16 }),
            a.text("previousPage")
          ] }),
          /* @__PURE__ */ s.jsxs($, { disabled: !T.hasNext || !T.nextCursor, onClick: () => {
            J((ne) => [...ne, we]), De(T.nextCursor);
          }, children: [
            a.text("nextPage"),
            /* @__PURE__ */ s.jsx(qc, { "aria-hidden": "true", size: 16 })
          ] })
        ] })
      ] }) : null
    ] }),
    /* @__PURE__ */ s.jsx(
      s2,
      {
        member: ce,
        organizationName: ce != null && ce.organizationId ? Tt.get(ce.organizationId) : void 0,
        i18n: a,
        canResend: m,
        canChangeStatus: (ce == null ? void 0 : ce.status) === "active" ? b : _,
        actionBusy: Se,
        onClose: () => pe(void 0),
        onResend: (ne) => ge(ne),
        onStatus: (ne) => void Bt(ne)
      }
    ),
    /* @__PURE__ */ s.jsx(o2, { mode: Ne, organizations: M, i18n: a, onClose: () => He(void 0), onSave: Ut }),
    /* @__PURE__ */ s.jsx(c2, { value: B, i18n: a, onClose: () => X(void 0), onConfirm: () => void Fn() }),
    /* @__PURE__ */ s.jsx(u2, { member: ae, i18n: a, onClose: () => ge(void 0), onConfirm: () => void On() }),
    /* @__PURE__ */ s.jsx(d2, { value: et, i18n: a, onClose: () => S(void 0) })
  ] });
}
function o2({ mode: n, organizations: a, i18n: r, onClose: o, onSave: d }) {
  const [f, g] = y.useState(() => vx(r)), [h, m] = y.useState({}), [b, _] = y.useState(), [x, j] = y.useState(!1);
  y.useEffect(() => {
    n && (g(vx(r)), m({}), _(void 0), j(!1));
  }, [r, n]);
  const E = (w, k) => g((T) => ({ ...T, [w]: k })), N = async (w) => {
    var T;
    w.preventDefault();
    const k = f2(f, r);
    if (m(k), !(Object.keys(k).length > 0)) {
      j(!0), _(void 0);
      try {
        await d({ ...f, name: f.name.trim(), email: f.email.trim(), workerNumber: ((T = f.workerNumber) == null ? void 0 : T.trim()) || void 0 });
      } catch (I) {
        _(Oc(I)), j(!1);
      }
    }
  };
  return /* @__PURE__ */ s.jsx(xt, { open: !!n, onOpenChange: (w) => {
    !w && !x && o();
  }, children: n ? /* @__PURE__ */ s.jsx(bt, { title: r.text(n === "invite" ? "inviteMemberTitle" : "createMemberTitle"), description: r.text(n === "invite" ? "inviteMemberDescription" : "createMemberDescription"), closeLabel: r.text("close"), children: /* @__PURE__ */ s.jsxs("form", { className: "pi-form", onSubmit: N, children: [
    n === "direct" ? /* @__PURE__ */ s.jsxs("div", { className: "pi-sensitive-note", children: [
      /* @__PURE__ */ s.jsx(pr, { "aria-hidden": "true", size: 18 }),
      /* @__PURE__ */ s.jsxs("span", { children: [
        /* @__PURE__ */ s.jsx("strong", { children: r.text("directCreateWarningTitle") }),
        /* @__PURE__ */ s.jsx("small", { children: r.text("directCreateWarningBody") })
      ] })
    ] }) : null,
    /* @__PURE__ */ s.jsxs("div", { className: "pi-form-grid", children: [
      /* @__PURE__ */ s.jsx(ye, { label: r.text("memberName"), help: r.text("memberNameHelp"), error: h.name, htmlFor: "pi-member-name", children: /* @__PURE__ */ s.jsx(ke, { id: "pi-member-name", autoFocus: !0, value: f.name, maxLength: 256, onChange: (w) => E("name", w.target.value) }) }),
      /* @__PURE__ */ s.jsx(ye, { label: r.text("memberEmail"), help: r.text("memberEmailHelp"), error: h.email, htmlFor: "pi-member-email", children: /* @__PURE__ */ s.jsx(ke, { id: "pi-member-email", type: "email", value: f.email, maxLength: 320, onChange: (w) => E("email", w.target.value) }) }),
      /* @__PURE__ */ s.jsx(ye, { label: r.text("memberOrganization"), help: r.text("memberOrganizationHelp"), error: h.organizationId, htmlFor: "pi-member-org", children: /* @__PURE__ */ s.jsxs(ft, { id: "pi-member-org", value: f.organizationId, onChange: (w) => E("organizationId", w.target.value), children: [
        /* @__PURE__ */ s.jsx("option", { value: "", children: r.text("selectOrganization") }),
        a.map((w) => /* @__PURE__ */ s.jsxs("option", { value: w.organizationUnitId, children: [
          "—".repeat(Math.min(w.depth, 6)),
          " ",
          w.name,
          " · ",
          w.code
        ] }, w.organizationUnitId))
      ] }) }),
      /* @__PURE__ */ s.jsx(ye, { label: r.text("memberWorkerType"), help: r.text("memberWorkerTypeHelp"), htmlFor: "pi-member-worker-type", children: /* @__PURE__ */ s.jsx(ft, { id: "pi-member-worker-type", value: f.workerType, onChange: (w) => E("workerType", w.target.value), children: r0.map((w) => /* @__PURE__ */ s.jsx("option", { value: w, children: r.text(rg(w)) }, w)) }) }),
      /* @__PURE__ */ s.jsx(ye, { label: r.text("memberWorkerNumber"), help: r.text("memberWorkerNumberHelp"), error: h.workerNumber, htmlFor: "pi-member-worker-number", children: /* @__PURE__ */ s.jsx(ke, { id: "pi-member-worker-number", value: f.workerNumber ?? "", maxLength: 128, onChange: (w) => E("workerNumber", w.target.value || void 0) }) }),
      /* @__PURE__ */ s.jsx(ye, { label: r.text("memberLocale"), help: r.text("memberLocaleHelp"), htmlFor: "pi-member-locale", children: /* @__PURE__ */ s.jsxs(ft, { id: "pi-member-locale", value: f.locale, onChange: (w) => E("locale", w.target.value), children: [
        /* @__PURE__ */ s.jsx("option", { value: "en-US", children: "English" }),
        /* @__PURE__ */ s.jsx("option", { value: "zh-CN", children: "简体中文" }),
        /* @__PURE__ */ s.jsx("option", { value: "ja-JP", children: "日本語" })
      ] }) })
    ] }),
    b ? /* @__PURE__ */ s.jsxs("div", { className: "pi-inline-error", role: "alert", children: [
      /* @__PURE__ */ s.jsx(ct, { "aria-hidden": "true", size: 17 }),
      wp(b, r)
    ] }) : null,
    /* @__PURE__ */ s.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ s.jsx($, { type: "button", onClick: o, disabled: x, children: r.text("cancel") }),
      /* @__PURE__ */ s.jsx($, { type: "submit", variant: "primary", disabled: x, children: x ? r.text("savingMember") : r.text(n === "invite" ? "sendInvitation" : "createMemberDirectly") })
    ] })
  ] }) }) : null });
}
function s2({ member: n, organizationName: a, i18n: r, canResend: o, canChangeStatus: d, actionBusy: f, onClose: g, onResend: h, onStatus: m }) {
  return /* @__PURE__ */ s.jsx(xt, { open: !!n, onOpenChange: (b) => {
    b || g();
  }, children: n ? /* @__PURE__ */ s.jsxs(bt, { kind: "drawer", title: n.name, description: n.email, closeLabel: r.text("close"), children: [
    /* @__PURE__ */ s.jsxs("div", { className: "pi-drawer-body", children: [
      /* @__PURE__ */ s.jsx(jp, { status: n.status, i18n: r }),
      /* @__PURE__ */ s.jsx(oa, { label: r.text("memberIdentifier"), value: n.userId, code: !0 }),
      /* @__PURE__ */ s.jsx(oa, { label: r.text("memberOrganization"), value: a ?? n.organizationId ?? r.text("notAssigned") }),
      n.organizationId ? /* @__PURE__ */ s.jsx(oa, { label: r.text("organizationIdentifier"), value: n.organizationId, code: !0 }) : null,
      /* @__PURE__ */ s.jsx(oa, { label: r.text("memberWorkerType"), value: r.text(rg(n.workerType)) }),
      /* @__PURE__ */ s.jsx(oa, { label: r.text("memberWorkerNumber"), value: n.workerNumber ?? r.text("notAssigned"), code: !!n.workerNumber }),
      /* @__PURE__ */ s.jsx(oa, { label: r.text("memberLocale"), value: n.locale ?? r.text("notAssigned") }),
      /* @__PURE__ */ s.jsx(oa, { label: r.text("created"), value: r.date(n.createdAtMillis) }),
      /* @__PURE__ */ s.jsx(oa, { label: r.text("updated"), value: r.date(n.updatedAtMillis) })
    ] }),
    o || d ? /* @__PURE__ */ s.jsxs("div", { className: "pi-drawer-actions", children: [
      o ? /* @__PURE__ */ s.jsxs($, { onClick: () => h(n), children: [
        /* @__PURE__ */ s.jsx(Vp, { "aria-hidden": "true", size: 16 }),
        r.text("resendInvitation")
      ] }) : null,
      d ? /* @__PURE__ */ s.jsx($, { variant: n.status === "active" ? "danger" : "primary", disabled: f, onClick: () => m(n), children: n.status === "active" ? r.text("disableMember") : r.text("enableMember") }) : null
    ] }) : null
  ] }) : null });
}
function c2({ value: n, i18n: a, onClose: r, onConfirm: o }) {
  const d = (n == null ? void 0 : n.next) === "disabled";
  return /* @__PURE__ */ s.jsx(ba, { open: !!n, onOpenChange: (f) => {
    f || r();
  }, children: n ? /* @__PURE__ */ s.jsxs(_a, { title: a.text(d ? "disableMemberTitle" : "enableMemberTitle"), description: a.text(d ? "disableMemberDescription" : "enableMemberDescription"), children: [
    /* @__PURE__ */ s.jsxs("div", { className: "pi-impact-key", children: [
      /* @__PURE__ */ s.jsx(Uc, { "aria-hidden": "true", size: 17 }),
      /* @__PURE__ */ s.jsx("strong", { children: n.member.name }),
      /* @__PURE__ */ s.jsx("code", { children: n.member.email }),
      n.impact ? /* @__PURE__ */ s.jsx("small", { children: a.text("disableMemberImpact", { sessions: n.impact.sessionsWillBeRevoked ? 1 : 0, roles: n.impact.activeRoleCount, profiles: n.impact.profileBindingCount }) }) : null
    ] }),
    /* @__PURE__ */ s.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ s.jsx(Sa, { asChild: !0, children: /* @__PURE__ */ s.jsx($, { children: a.text("cancel") }) }),
      /* @__PURE__ */ s.jsx(nl, { asChild: !0, children: /* @__PURE__ */ s.jsx($, { variant: d ? "danger" : "primary", onClick: o, children: a.text(d ? "disableMember" : "enableMember") }) })
    ] })
  ] }) : null });
}
function u2({ member: n, i18n: a, onClose: r, onConfirm: o }) {
  return /* @__PURE__ */ s.jsx(ba, { open: !!n, onOpenChange: (d) => {
    d || r();
  }, children: n ? /* @__PURE__ */ s.jsxs(_a, { title: a.text("resendInvitationTitle"), description: a.text("resendInvitationDescription"), children: [
    /* @__PURE__ */ s.jsxs("div", { className: "pi-impact-key", children: [
      /* @__PURE__ */ s.jsx(Vp, { "aria-hidden": "true", size: 17 }),
      /* @__PURE__ */ s.jsx("strong", { children: n.name }),
      /* @__PURE__ */ s.jsx("code", { children: n.email }),
      /* @__PURE__ */ s.jsx("small", { children: a.text("resendInvitationImpact") })
    ] }),
    /* @__PURE__ */ s.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ s.jsx(Sa, { asChild: !0, children: /* @__PURE__ */ s.jsx($, { children: a.text("cancel") }) }),
      /* @__PURE__ */ s.jsx(nl, { asChild: !0, children: /* @__PURE__ */ s.jsx($, { variant: "primary", onClick: o, children: a.text("resendInvitation") }) })
    ] })
  ] }) : null });
}
function d2({ value: n, i18n: a, onClose: r }) {
  const [o, d] = y.useState(!1);
  y.useEffect(() => d(!1), [n]);
  const f = async () => {
    if (n)
      try {
        await navigator.clipboard.writeText(n.password), d(!0);
      } catch {
        d(!1);
      }
  };
  return /* @__PURE__ */ s.jsx(xt, { open: !!n, onOpenChange: (g) => {
    g || r();
  }, children: n ? /* @__PURE__ */ s.jsxs(bt, { title: a.text("initialPasswordTitle"), description: a.text("initialPasswordDescription"), closeLabel: a.text("close"), children: [
    /* @__PURE__ */ s.jsxs("div", { className: "pi-secret-once", children: [
      /* @__PURE__ */ s.jsxs("span", { children: [
        /* @__PURE__ */ s.jsx(pr, { "aria-hidden": "true", size: 18 }),
        a.text("shownOnce")
      ] }),
      /* @__PURE__ */ s.jsx("code", { children: n.password }),
      /* @__PURE__ */ s.jsxs($, { type: "button", onClick: () => void f(), children: [
        /* @__PURE__ */ s.jsx(Zx, { "aria-hidden": "true", size: 16 }),
        a.text(o ? "copied" : "copyPassword")
      ] }),
      /* @__PURE__ */ s.jsx("small", { children: a.text("initialPasswordMember", { name: n.member.name, email: n.member.email }) })
    ] }),
    /* @__PURE__ */ s.jsx("div", { className: "pi-dialog-actions", children: /* @__PURE__ */ s.jsx($, { variant: "primary", onClick: r, children: a.text("passwordSavedClose") }) })
  ] }) : null });
}
function oa({ label: n, value: a, code: r = !1 }) {
  return /* @__PURE__ */ s.jsxs("div", { className: "pi-definition", children: [
    /* @__PURE__ */ s.jsx("span", { className: "pi-definition-label", children: n }),
    r ? /* @__PURE__ */ s.jsx("code", { className: "pi-code", children: a }) : /* @__PURE__ */ s.jsx("span", { children: a })
  ] });
}
function jp({ status: n, i18n: a }) {
  return /* @__PURE__ */ s.jsx(fn, { tone: n === "active" ? "success" : "neutral", children: a.text(n === "active" ? "active" : "memberDisabledStatus") });
}
function xc({ kind: n, title: a, body: r, action: o }) {
  return /* @__PURE__ */ s.jsxs("div", { className: `pi-state pi-state--${n}`, role: n === "error" ? "alert" : "status", children: [
    n === "loading" ? /* @__PURE__ */ s.jsx("span", { className: "pi-spinner" }) : n === "error" ? /* @__PURE__ */ s.jsx(ct, { "aria-hidden": "true", size: 24 }) : /* @__PURE__ */ s.jsx(Uc, { "aria-hidden": "true", size: 26 }),
    /* @__PURE__ */ s.jsx("strong", { children: a }),
    r ? /* @__PURE__ */ s.jsx("p", { children: r }) : null,
    o
  ] });
}
function vx(n) {
  return { name: "", email: "", organizationId: "", workerType: "employee", locale: n.locale };
}
function f2(n, a) {
  const r = {};
  return xx(n.name, 1, 256) || (r.name = a.text("invalidMemberName")), (!/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(n.email.trim()) || n.email.length > 320) && (r.email = a.text("invalidMemberEmail")), n.organizationId || (r.organizationId = a.text("memberOrganizationRequired")), n.workerNumber && !xx(n.workerNumber, 1, 128) && (r.workerNumber = a.text("invalidWorkerNumber")), r;
}
function xx(n, a, r) {
  const o = n.trim();
  return o.length >= a && o.length <= r && !/[\u0000\r\n<>]/.test(o);
}
function rg(n) {
  switch (n) {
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
function wp(n, a) {
  return n ? n.status === 401 ? a.text("memberSessionExpired") : n.status === 403 ? a.text("membersForbidden") : n.status === 404 ? a.text("memberNotFound") : n.status === 409 || n.status === 412 ? a.text("memberConflict") : a.text("genericMemberError") : a.text("genericMemberError");
}
function Oc(n) {
  return n instanceof ve ? n : new ve(0, "network_error");
}
function p2({ host: n }) {
  const a = y.useMemo(() => yr(n.locale), [n.locale]), r = y.useMemo(() => new lg(n), [n]), o = n.hasCapability(ir.read), d = n.hasCapability(ir.create), f = n.hasCapability(ir.get) && n.hasCapability(ir.update), [g, h] = y.useState("loading"), [m, b] = y.useState(), [_, x] = y.useState([]), [j, E] = y.useState(""), [N, w] = y.useState("all"), [k, T] = y.useState(), [I, M] = y.useState(), [W, A] = y.useState(), [V, P] = y.useState(), K = y.useRef(0), le = y.useRef(null), fe = y.useCallback(async () => {
    const q = ++K.current;
    if (h("loading"), b(void 0), !o) {
      x([]), h("denied");
      return;
    }
    try {
      const ee = await r.list();
      if (K.current !== q) return;
      const ce = ee.sort(p0);
      return x(ce), h("ready"), ce;
    } catch (ee) {
      if (K.current !== q) return;
      const ce = ee instanceof ve ? ee : new ve(0, "network_error");
      b(ce), h(ce.status === 403 ? "denied" : "error");
      return;
    }
  }, [r, o]);
  y.useEffect(() => (fe(), () => {
    K.current += 1;
  }), [fe]);
  const he = y.useMemo(() => {
    const q = j.trim().toLocaleLowerCase(a.locale);
    return _.filter((ee) => N !== "all" && ee.status !== N ? !1 : q ? [ee.name, ee.code, ee.nodeType, ee.path].some((ce) => ce.toLocaleLowerCase(a.locale).includes(q)) : !0);
  }, [a.locale, _, j, N]), se = y.useCallback((q) => T(q), []), we = y.useMemo(() => [
    {
      accessorKey: "name",
      header: a.text("organization"),
      cell: ({ row: q }) => /* @__PURE__ */ s.jsxs("span", { className: "pi-organization-name", style: { paddingInlineStart: `${Math.min(q.original.depth, 8) * 14}px` }, children: [
        /* @__PURE__ */ s.jsx("i", { "aria-hidden": "true" }),
        /* @__PURE__ */ s.jsxs("span", { children: [
          /* @__PURE__ */ s.jsx("strong", { children: q.original.name }),
          /* @__PURE__ */ s.jsx("small", { children: q.original.organizationUnitId })
        ] })
      ] })
    },
    { accessorKey: "code", header: a.text("organizationCode"), cell: ({ getValue: q }) => /* @__PURE__ */ s.jsx("code", { className: "pi-code", children: String(q()) }) },
    { accessorKey: "nodeType", header: a.text("organizationType") },
    { accessorKey: "path", header: a.text("organizationPath"), cell: ({ getValue: q }) => /* @__PURE__ */ s.jsx("code", { className: "pi-code pi-org-path", children: String(q()) }) },
    { id: "status", header: a.text("status"), cell: ({ row: q }) => /* @__PURE__ */ s.jsx(Rp, { status: q.original.status, i18n: a }) },
    {
      id: "actions",
      header: () => /* @__PURE__ */ s.jsx("span", { className: "pi-sr-only", children: a.text("actions") }),
      cell: ({ row: q }) => /* @__PURE__ */ s.jsx($, { variant: "ghost", className: "pi-row-action", "aria-label": `${a.text("organizationDetails")}: ${q.original.name}`, onClick: (ee) => {
        ee.stopPropagation(), se(q.original);
      }, children: /* @__PURE__ */ s.jsx(fr, { "aria-hidden": "true", size: 18 }) })
    }
  ], [a, se]), De = ur({ data: he, columns: we, getCoreRowModel: cr() }), Re = async (q) => {
    const ee = I ? await r.update(I, q) : await r.create(q);
    M(void 0), P(a.text("organizationSaved"));
    const ce = await fe();
    T(ce == null ? void 0 : ce.find((pe) => pe.organizationUnitId === ee));
  }, J = async () => {
    if (!W) return;
    const q = W.status === "active" ? "disabled" : "active";
    try {
      await r.update(W, f0(W, q)), A(void 0), T(void 0), P(a.text("organizationStatusUpdated")), await fe();
    } catch (ee) {
      b(ee instanceof ve ? ee : new ve(0, "network_error")), A(void 0);
    }
  };
  return /* @__PURE__ */ s.jsxs("main", { className: "pi-page", lang: a.locale, children: [
    /* @__PURE__ */ s.jsxs("header", { className: "pi-page-header", children: [
      /* @__PURE__ */ s.jsxs("div", { children: [
        /* @__PURE__ */ s.jsx("p", { className: "pi-eyebrow", children: "Praxis Identity" }),
        /* @__PURE__ */ s.jsx("h1", { children: a.text("organizationsTitle") }),
        /* @__PURE__ */ s.jsx("p", { className: "pi-page-description", children: a.text("organizationsDescription") })
      ] }),
      /* @__PURE__ */ s.jsxs($, { ref: le, variant: "primary", disabled: !d, onClick: () => M(null), title: d ? void 0 : a.text("permissionDeniedAction"), children: [
        /* @__PURE__ */ s.jsx(oi, { "aria-hidden": "true", size: 17 }),
        a.text("createOrganization")
      ] })
    ] }),
    /* @__PURE__ */ s.jsxs("section", { className: "pi-authority", "aria-labelledby": "pi-organization-authority-title", children: [
      /* @__PURE__ */ s.jsx(Tn, { "aria-hidden": "true", size: 19 }),
      /* @__PURE__ */ s.jsxs("div", { children: [
        /* @__PURE__ */ s.jsx("h2", { id: "pi-organization-authority-title", children: a.text("organizationAuthorityTitle") }),
        /* @__PURE__ */ s.jsx("p", { children: a.text("organizationAuthorityBody") })
      ] }),
      /* @__PURE__ */ s.jsxs("span", { className: "pi-read-only", children: [
        /* @__PURE__ */ s.jsx(z1, { "aria-hidden": "true", size: 14 }),
        a.text("tenantScoped")
      ] })
    ] }),
    V ? /* @__PURE__ */ s.jsxs("div", { className: "pi-notice pi-notice--success", role: "status", children: [
      /* @__PURE__ */ s.jsx(dr, { "aria-hidden": "true", size: 18 }),
      /* @__PURE__ */ s.jsx("span", { children: V }),
      /* @__PURE__ */ s.jsx("button", { onClick: () => P(void 0), "aria-label": a.text("close"), children: "×" })
    ] }) : null,
    m && g === "ready" ? /* @__PURE__ */ s.jsxs("div", { className: "pi-inline-error", role: "alert", children: [
      /* @__PURE__ */ s.jsx(ct, { "aria-hidden": "true", size: 17 }),
      Ep(m, a)
    ] }) : null,
    /* @__PURE__ */ s.jsxs("section", { className: "pi-workspace", "aria-label": a.text("organizationsTitle"), children: [
      /* @__PURE__ */ s.jsxs("div", { className: "pi-toolbar", children: [
        /* @__PURE__ */ s.jsxs("label", { className: "pi-search", children: [
          /* @__PURE__ */ s.jsx("span", { className: "pi-sr-only", children: a.text("organizationSearchLabel") }),
          /* @__PURE__ */ s.jsx(mr, { "aria-hidden": "true", size: 16 }),
          /* @__PURE__ */ s.jsx("input", { value: j, onChange: (q) => E(q.target.value), placeholder: a.text("organizationSearchPlaceholder") })
        ] }),
        /* @__PURE__ */ s.jsxs("label", { className: "pi-filter", children: [
          /* @__PURE__ */ s.jsx("span", { children: a.text("organizationStatusFilter") }),
          /* @__PURE__ */ s.jsxs(ft, { value: N, onChange: (q) => w(q.target.value), children: [
            /* @__PURE__ */ s.jsx("option", { value: "all", children: a.text("allOrganizationStatuses") }),
            /* @__PURE__ */ s.jsx("option", { value: "active", children: a.text("active") }),
            /* @__PURE__ */ s.jsx("option", { value: "disabled", children: a.text("organizationDisabled") })
          ] })
        ] }),
        /* @__PURE__ */ s.jsxs("span", { className: "pi-current-page", children: [
          he.length,
          " / ",
          _.length
        ] }),
        /* @__PURE__ */ s.jsxs($, { variant: "ghost", onClick: () => void fe(), disabled: g === "loading", children: [
          /* @__PURE__ */ s.jsx(gr, { "aria-hidden": "true", size: 16 }),
          a.text("refresh")
        ] })
      ] }),
      /* @__PURE__ */ s.jsxs("div", { className: "pi-table-region", "aria-live": "polite", "aria-busy": g === "loading", children: [
        g === "loading" ? /* @__PURE__ */ s.jsx(Co, { kind: "loading", title: a.text("organizationLoading") }) : null,
        g === "denied" ? /* @__PURE__ */ s.jsx(Co, { kind: "error", title: a.text("organizationForbidden") }) : null,
        g === "error" ? /* @__PURE__ */ s.jsx(Co, { kind: "error", title: Ep(m, a), action: /* @__PURE__ */ s.jsx($, { onClick: () => void fe(), children: a.text("retry") }) }) : null,
        g === "ready" && _.length === 0 ? /* @__PURE__ */ s.jsx(Co, { kind: "empty", title: a.text("organizationEmptyTitle"), body: a.text("organizationEmptyBody"), action: d ? /* @__PURE__ */ s.jsx($, { variant: "primary", onClick: () => M(null), children: a.text("createOrganization") }) : void 0 }) : null,
        g === "ready" && _.length > 0 && he.length === 0 ? /* @__PURE__ */ s.jsx(Co, { kind: "empty", title: a.text("organizationNoMatchesTitle"), body: a.text("organizationNoMatchesBody") }) : null,
        g === "ready" && he.length > 0 ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
          /* @__PURE__ */ s.jsxs("table", { className: "pi-table", children: [
            /* @__PURE__ */ s.jsx("thead", { children: De.getHeaderGroups().map((q) => /* @__PURE__ */ s.jsx("tr", { children: q.headers.map((ee) => /* @__PURE__ */ s.jsx("th", { children: ee.isPlaceholder ? null : Dn(ee.column.columnDef.header, ee.getContext()) }, ee.id)) }, q.id)) }),
            /* @__PURE__ */ s.jsx("tbody", { children: De.getRowModel().rows.map((q) => /* @__PURE__ */ s.jsx("tr", { tabIndex: 0, onClick: () => se(q.original), onKeyDown: (ee) => {
              ee.key === "Enter" && se(q.original);
            }, children: q.getVisibleCells().map((ee) => /* @__PURE__ */ s.jsx("td", { children: Dn(ee.column.columnDef.cell, ee.getContext()) }, ee.id)) }, q.original.organizationUnitId)) })
          ] }),
          /* @__PURE__ */ s.jsx("div", { className: "pi-mobile-list", children: he.map((q) => /* @__PURE__ */ s.jsxs("button", { className: "pi-mobile-card", onClick: () => se(q), children: [
            /* @__PURE__ */ s.jsxs("span", { children: [
              /* @__PURE__ */ s.jsx("strong", { children: q.name }),
              /* @__PURE__ */ s.jsx(Rp, { status: q.status, i18n: a })
            ] }),
            /* @__PURE__ */ s.jsxs("small", { children: [
              q.code,
              " · ",
              q.nodeType
            ] }),
            /* @__PURE__ */ s.jsx("small", { className: "pi-code", children: q.path })
          ] }, q.organizationUnitId)) })
        ] }) : null
      ] })
    ] }),
    /* @__PURE__ */ s.jsx(
      m2,
      {
        item: k,
        i18n: a,
        mayUpdate: f,
        onClose: () => T(void 0),
        onEdit: (q) => {
          T(void 0), M(q);
        },
        onChangeStatus: (q) => A(q)
      }
    ),
    /* @__PURE__ */ s.jsx(g2, { open: I !== void 0, record: I ?? null, organizations: _, i18n: a, onOpenChange: (q) => {
      q || M(void 0);
    }, onSave: Re }),
    /* @__PURE__ */ s.jsx(h2, { target: W, i18n: a, onClose: () => A(void 0), onConfirm: () => void J() })
  ] });
}
function g2({ open: n, record: a, organizations: r, i18n: o, onOpenChange: d, onSave: f }) {
  const [g, h] = y.useState(bx()), [m, b] = y.useState({}), [_, x] = y.useState(), [j, E] = y.useState(!1);
  y.useEffect(() => {
    n && (h(a ? f0(a) : bx()), b({}), x(void 0), E(!1));
  }, [n, a]);
  const N = r.filter((T) => T.status === "active" && T.organizationUnitId !== (a == null ? void 0 : a.organizationUnitId) && !T.ancestorIds.includes((a == null ? void 0 : a.organizationUnitId) ?? "")), w = (T, I) => h((M) => ({ ...M, [T]: I })), k = async (T) => {
    T.preventDefault();
    const I = y2(g, o);
    if (b(I), !(Object.keys(I).length > 0)) {
      E(!0), x(void 0);
      try {
        await f({ ...g, name: g.name.trim(), code: g.code.trim(), parentId: g.parentId || void 0 });
      } catch (M) {
        x(M instanceof ve ? M : new ve(0, "network_error")), E(!1);
      }
    }
  };
  return /* @__PURE__ */ s.jsx(xt, { open: n, onOpenChange: (T) => {
    j || d(T);
  }, children: /* @__PURE__ */ s.jsx(bt, { title: a ? o.text("editOrganizationTitle") : o.text("createOrganizationTitle"), description: o.text("organizationEditorDescription"), closeLabel: o.text("close"), children: /* @__PURE__ */ s.jsxs("form", { className: "pi-form", onSubmit: k, children: [
    /* @__PURE__ */ s.jsxs("div", { className: "pi-form-grid", children: [
      /* @__PURE__ */ s.jsx(ye, { label: o.text("organization"), help: o.text("organizationNameHelp"), error: m.name, htmlFor: "pi-org-name", children: /* @__PURE__ */ s.jsx(ke, { id: "pi-org-name", autoFocus: !0, value: g.name, maxLength: 256, "aria-invalid": !!m.name, onChange: (T) => w("name", T.target.value) }) }),
      /* @__PURE__ */ s.jsx(ye, { label: o.text("organizationCode"), help: o.text("organizationCodeHelp"), error: m.code, htmlFor: "pi-org-code", children: /* @__PURE__ */ s.jsx(ke, { id: "pi-org-code", className: "pi-code-input", value: g.code, maxLength: 128, "aria-invalid": !!m.code, onChange: (T) => w("code", T.target.value) }) }),
      /* @__PURE__ */ s.jsx(ye, { label: o.text("organizationType"), help: o.text("organizationTypeHelp"), htmlFor: "pi-org-type", children: /* @__PURE__ */ s.jsx(ft, { id: "pi-org-type", value: g.nodeType, onChange: (T) => w("nodeType", T.target.value), children: c0.map((T) => /* @__PURE__ */ s.jsx("option", { value: T, children: T }, T)) }) }),
      /* @__PURE__ */ s.jsx(ye, { label: o.text("organizationParent"), help: o.text("organizationParentHelp"), htmlFor: "pi-org-parent", children: /* @__PURE__ */ s.jsxs(ft, { id: "pi-org-parent", value: g.parentId ?? "", onChange: (T) => w("parentId", T.target.value || void 0), children: [
        /* @__PURE__ */ s.jsx("option", { value: "", children: o.text("organizationRoot") }),
        N.sort(p0).map((T) => /* @__PURE__ */ s.jsxs("option", { value: T.organizationUnitId, children: [
          "—".repeat(Math.min(T.depth, 6)),
          " ",
          T.name,
          " · ",
          T.code
        ] }, T.organizationUnitId))
      ] }) }),
      /* @__PURE__ */ s.jsx(ye, { label: o.text("organizationSortOrder"), help: o.text("organizationSortOrderHelp"), error: m.sortOrder, htmlFor: "pi-org-sort", children: /* @__PURE__ */ s.jsx(ke, { id: "pi-org-sort", type: "number", min: -1e6, max: 1e6, step: 1, value: g.sortOrder, "aria-invalid": !!m.sortOrder, onChange: (T) => w("sortOrder", Number(T.target.value)) }) })
    ] }),
    _ ? /* @__PURE__ */ s.jsxs("div", { className: "pi-inline-error", role: "alert", children: [
      /* @__PURE__ */ s.jsx(ct, { "aria-hidden": "true", size: 17 }),
      Ep(_, o)
    ] }) : null,
    /* @__PURE__ */ s.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ s.jsx($, { type: "button", onClick: () => d(!1), disabled: j, children: o.text("cancel") }),
      /* @__PURE__ */ s.jsx($, { type: "submit", variant: "primary", disabled: j, children: j ? o.text("savingOrganization") : o.text("saveOrganization") })
    ] })
  ] }) }) });
}
function m2({ item: n, i18n: a, mayUpdate: r, onClose: o, onEdit: d, onChangeStatus: f }) {
  return /* @__PURE__ */ s.jsx(xt, { open: !!n, onOpenChange: (g) => {
    g || o();
  }, children: n ? /* @__PURE__ */ s.jsxs(bt, { kind: "drawer", title: n.name, description: n.code, closeLabel: a.text("close"), children: [
    /* @__PURE__ */ s.jsxs("div", { className: "pi-drawer-body", children: [
      /* @__PURE__ */ s.jsx(Rp, { status: n.status, i18n: a }),
      /* @__PURE__ */ s.jsx(Wl, { label: a.text("organizationIdentifier"), value: n.organizationUnitId, code: !0 }),
      /* @__PURE__ */ s.jsx(Wl, { label: a.text("organizationType"), value: n.nodeType }),
      /* @__PURE__ */ s.jsx(Wl, { label: a.text("organizationPath"), value: n.path, code: !0 }),
      /* @__PURE__ */ s.jsx(Wl, { label: a.text("organizationParent"), value: n.parentId ?? a.text("organizationRoot"), code: !!n.parentId }),
      /* @__PURE__ */ s.jsx(Wl, { label: a.text("organizationDepth"), value: String(n.depth) }),
      /* @__PURE__ */ s.jsx(Wl, { label: a.text("organizationSortOrder"), value: String(n.sortOrder) })
    ] }),
    r ? /* @__PURE__ */ s.jsxs("div", { className: "pi-drawer-actions", children: [
      /* @__PURE__ */ s.jsx($, { onClick: () => f(n), children: n.status === "active" ? a.text("disableOrganization") : a.text("enableOrganization") }),
      /* @__PURE__ */ s.jsxs($, { variant: "primary", onClick: () => d(n), children: [
        /* @__PURE__ */ s.jsx(qp, { "aria-hidden": "true", size: 16 }),
        a.text("editOrganization")
      ] })
    ] }) : null
  ] }) : null });
}
function h2({ target: n, i18n: a, onClose: r, onConfirm: o }) {
  const d = (n == null ? void 0 : n.status) === "disabled";
  return /* @__PURE__ */ s.jsx(ba, { open: !!n, onOpenChange: (f) => {
    f || r();
  }, children: n ? /* @__PURE__ */ s.jsxs(_a, { title: a.text(d ? "enableOrganizationTitle" : "disableOrganizationTitle"), description: a.text(d ? "enableOrganizationDescription" : "disableOrganizationDescription"), children: [
    /* @__PURE__ */ s.jsxs("div", { className: "pi-impact-key", children: [
      /* @__PURE__ */ s.jsx(Xx, { "aria-hidden": "true", size: 17 }),
      /* @__PURE__ */ s.jsx("strong", { children: n.name }),
      /* @__PURE__ */ s.jsx("code", { children: n.code }),
      /* @__PURE__ */ s.jsx("small", { children: n.path })
    ] }),
    /* @__PURE__ */ s.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ s.jsx(Sa, { asChild: !0, children: /* @__PURE__ */ s.jsx($, { children: a.text("cancel") }) }),
      /* @__PURE__ */ s.jsx(nl, { asChild: !0, children: /* @__PURE__ */ s.jsx($, { variant: d ? "primary" : "danger", onClick: o, children: a.text(d ? "enableOrganization" : "disableOrganization") }) })
    ] })
  ] }) : null });
}
function Wl({ label: n, value: a, code: r = !1 }) {
  return /* @__PURE__ */ s.jsxs("div", { className: "pi-definition", children: [
    /* @__PURE__ */ s.jsx("span", { className: "pi-definition-label", children: n }),
    r ? /* @__PURE__ */ s.jsx("code", { className: "pi-code", children: a }) : /* @__PURE__ */ s.jsx("span", { children: a })
  ] });
}
function Rp({ status: n, i18n: a }) {
  return /* @__PURE__ */ s.jsx(fn, { tone: n === "active" ? "success" : "neutral", children: n === "active" ? a.text("active") : a.text("organizationDisabled") });
}
function Co({ kind: n, title: a, body: r, action: o }) {
  return /* @__PURE__ */ s.jsxs("div", { className: `pi-state pi-state--${n}`, role: n === "error" ? "alert" : "status", children: [
    n === "loading" ? /* @__PURE__ */ s.jsx("span", { className: "pi-spinner" }) : n === "error" ? /* @__PURE__ */ s.jsx(ct, { "aria-hidden": "true", size: 24 }) : /* @__PURE__ */ s.jsx(Xx, { "aria-hidden": "true", size: 26 }),
    /* @__PURE__ */ s.jsx("strong", { children: a }),
    r ? /* @__PURE__ */ s.jsx("p", { children: r }) : null,
    o
  ] });
}
function bx() {
  return { name: "", code: "", nodeType: "department", sortOrder: 100 };
}
function f0(n, a) {
  return { name: n.name, code: n.code, nodeType: n.nodeType, parentId: n.parentId, sortOrder: n.sortOrder, ...a ? { status: a } : {} };
}
function y2(n, a) {
  const r = {}, o = n.name.trim(), d = n.code.trim();
  return (o.length < 1 || o.length > 256 || /[\u0000\r\n<>]/.test(o)) && (r.name = a.text("invalidOrganizationName")), (d.length < 1 || d.length > 128 || /[\u0000\r\n<>]/.test(d)) && (r.code = a.text("invalidOrganizationCode")), (!Number.isSafeInteger(n.sortOrder) || n.sortOrder < -1e6 || n.sortOrder > 1e6) && (r.sortOrder = a.text("invalidSortOrder")), r;
}
function p0(n, a) {
  return n.path.localeCompare(a.path) || n.sortOrder - a.sortOrder || n.name.localeCompare(a.name);
}
function Ep(n, a) {
  return n ? n.status === 401 ? a.text("organizationSessionExpired") : n.status === 403 ? a.text("organizationForbidden") : n.status === 404 ? a.text("organizationNotFound") : n.status === 409 || n.status === 412 ? a.text("organizationConflict") : a.text("genericOrganizationError") : a.text("genericOrganizationError");
}
const Rn = {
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
}, g0 = ["user", "service", "business_profile", "any"], m0 = ["manual", "request_only", "system_managed"], h0 = ["normal", "elevated", "privileged"], y0 = ["all", "owner", "org", "org_child", "target_org"], Mc = "/praxis/management/roles", v2 = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/, tr = /^[a-f0-9]{64}$/, x2 = /* @__PURE__ */ new Set([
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
class v0 {
  constructor(a) {
    this.host = a;
  }
  async list(a = {}, r) {
    var f;
    const o = new URLSearchParams({ limit: "50" });
    a.after && o.set("after", a.after), (f = a.search) != null && f.trim() && o.set("search", a.search.trim());
    const d = await this.host.request({ audience: We, path: `${Mc}?${o}`, init: { method: "GET", headers: { Accept: "application/json" }, signal: r } });
    return b2(await ze(d, 512 * 1024));
  }
  async detail(a, r) {
    var f;
    const o = await this.host.request({ audience: We, path: sa(a), init: { method: "GET", headers: { Accept: "application/json" }, signal: r } }), d = (f = o.headers.get("X-Resource-Hash")) == null ? void 0 : f.trim();
    return (!d || !tr.test(d)) && Ge(), S2(await ze(o, 512 * 1024), d);
  }
  async catalog(a, r) {
    const o = await this.host.request({ audience: We, path: `${Mc}/permission-catalog?locale=${encodeURIComponent(a)}`, init: { method: "GET", headers: { Accept: "application/json" }, signal: r } }), d = await ze(o, 2 * 1024 * 1024);
    return (!Array.isArray(d) || d.length > 5e3) && Ge(), d.map(j2);
  }
  async create(a) {
    const r = await this.host.request({
      audience: We,
      path: Mc,
      init: { method: "POST", headers: jo(), body: JSON.stringify({ role: Sx({ ...a, permissions: [], fieldPermissions: [] }), business_reason: a.businessReason.trim() }) }
    });
    _x(await ze(r, 128 * 1024), a.key);
  }
  async update(a, r, o) {
    const d = await this.host.request({
      audience: We,
      path: sa(a),
      init: { method: "PATCH", headers: jo(o), body: JSON.stringify({ name: r.name.trim(), description: r.description.trim(), business_reason: r.businessReason.trim() }) }
    });
    _x(await ze(d, 128 * 1024));
  }
  async remove(a, r, o) {
    const d = await this.host.request({
      audience: We,
      path: sa(a),
      init: { method: "DELETE", headers: jo(o), body: JSON.stringify({ business_reason: r.trim() }) }
    });
    await zo(d);
  }
  async grants(a, r) {
    var g;
    const o = await this.host.request({ audience: We, path: `${sa(a)}/permissions`, init: { method: "GET", headers: { Accept: "application/json" }, signal: r } }), d = (g = o.headers.get("X-Resource-Hash")) == null ? void 0 : g.trim();
    (!d || !tr.test(d)) && Ge();
    const f = await ze(o, 512 * 1024);
    return (!Array.isArray(f) || f.length > 2e3) && Ge(), { items: f.map(Bc), schemaHash: d };
  }
  async fields(a, r) {
    var g;
    const o = await this.host.request({ audience: We, path: `${sa(a)}/field-permissions`, init: { method: "GET", headers: { Accept: "application/json" }, signal: r } }), d = (g = o.headers.get("X-Resource-Hash")) == null ? void 0 : g.trim();
    (!d || !tr.test(d)) && Ge();
    const f = await ze(o, 512 * 1024);
    return (!Array.isArray(f) || f.length > 2e3) && Ge(), { items: f.map(Ap), schemaHash: d };
  }
  async impact(a, r) {
    const o = await this.host.request({ audience: We, path: `${sa(a)}/impact-preview`, init: { method: "POST", headers: A2(), body: JSON.stringify({ role: Sx(r) }) } });
    return w2(await ze(o, 256 * 1024), r.key);
  }
  async publishGrants(a, r, o, d) {
    var m;
    const f = await this.host.request({
      audience: We,
      path: `${sa(a)}/permissions`,
      init: { method: "PUT", headers: jo(d), body: JSON.stringify({ permissions: r.map(b0), business_reason: o.trim() }) }
    }), g = (m = f.headers.get("X-Resource-Hash")) == null ? void 0 : m.trim();
    (!g || !tr.test(g)) && Ge();
    const h = await ze(f, 512 * 1024);
    return (!Array.isArray(h) || h.length > 2e3) && Ge(), h.map(Bc), g;
  }
  async publishFields(a, r, o, d) {
    var m;
    const f = await this.host.request({
      audience: We,
      path: `${sa(a)}/field-permissions`,
      init: { method: "PUT", headers: jo(d), body: JSON.stringify({ field_permissions: r.map(E2), business_reason: o.trim() }) }
    }), g = (m = f.headers.get("X-Resource-Hash")) == null ? void 0 : m.trim();
    (!g || !tr.test(g)) && Ge();
    const h = await ze(f, 512 * 1024);
    return (!Array.isArray(h) || h.length > 2e3) && Ge(), h.map(Ap), g;
  }
}
function b2(n) {
  return (!Wt(n) || !(Wa(n, ["items", "page_size", "total", "has_next"]) || Wa(n, ["items", "page_size", "total", "has_next", "next_id"])) || !Array.isArray(n.items) || n.items.length > 100 || !N2(n.page_size, 1, 100) || !S0(n.total) || n.total < n.items.length || typeof n.has_next != "boolean") && Ge(), (n.has_next && !At(n.next_id) || !n.has_next && n.next_id !== void 0) && Ge(), { items: n.items.map(x0), total: n.total, hasNext: n.has_next, ...typeof n.next_id == "string" ? { nextCursor: n.next_id } : {} };
}
function x0(n) {
  (!Wt(n) || !Wa(n, ["id", "role_id", "scope_type", "source_owner", "key", "label", "description", "definition", "status"]) || !D2(n.id) || !At(n.role_id) || n.scope_type !== "global" && n.scope_type !== "tenant" || !At(n.source_owner) || !At(n.key) || !En(n.label, 1, 256) || !En(n.description, 0, 2048) || n.status !== "active" && n.status !== "disabled") && Ge();
  const a = og(n.definition);
  return a.key !== n.key && Ge(), {
    databaseId: n.id,
    roleId: n.role_id,
    scopeType: n.scope_type,
    sourceOwner: n.source_owner,
    key: n.key,
    label: n.label,
    description: n.description,
    audience: a.audience,
    assignmentMode: a.assignmentMode,
    riskLevel: a.riskLevel,
    status: n.status
  };
}
function S2(n, a) {
  (!Wt(n) || !Wa(n, ["role", "definition", "permission_sets", "permission_set_groups", "guardrails", "permissions", "field_permissions", "export_rules", "menus", "members"]) || !wo(n.permission_sets, 1e3) || !wo(n.permission_set_groups, 1e3) || !wo(n.guardrails, 1e3) || !Array.isArray(n.permissions) || n.permissions.length > 2e3 || !Array.isArray(n.field_permissions) || n.field_permissions.length > 2e3 || !wo(n.export_rules, 2e3) || !wo(n.menus, 2e3) || !Array.isArray(n.members) || n.members.length > 1e4) && Ge();
  const r = x0(n.role), o = og(n.definition), d = n.permissions.map(Bc), f = n.field_permissions.map(Ap);
  (o.key !== r.key || !T2(o.permissions, d) || !z2(o.fieldPermissions, f)) && Ge();
  const g = n.members.map(R2);
  return {
    role: r,
    definition: o,
    schemaHash: a,
    permissionSetCount: n.permission_sets.length,
    permissionSetGroupCount: n.permission_set_groups.length,
    guardrailCount: n.guardrails.length,
    menuCount: n.menus.length,
    memberCount: g.length,
    memberUserIds: g.slice(0, 20)
  };
}
function og(n) {
  (!Wt(n) || !Object.keys(n).every((a) => x2.has(a)) || !At(n.key) || !En(n.name, 1, 256) || n.description !== void 0 && !En(n.description, 0, 2048) || !Array.isArray(n.permissions) || n.permissions.length > 2e3 || n.field_permissions !== void 0 && (!Array.isArray(n.field_permissions) || n.field_permissions.length > 2e3) || !g0.includes(n.audience) || !m0.includes(n.assignment_mode) || !h0.includes(n.risk_level)) && Ge();
  for (const a of ["reference_permissions", "export_rules", "conflict_role_keys", "grantable_role_keys", "permission_set_keys", "permission_set_group_keys", "guardrail_keys", "guardrails"])
    n[a] !== void 0 && (!Array.isArray(n[a]) || n[a].length > 2e3) && Ge();
  return n.i18n !== void 0 && !Wt(n.i18n) && Ge(), n.required_binding_key !== void 0 && !At(n.required_binding_key) && Ge(), n.project_field_permission_override !== void 0 && typeof n.project_field_permission_override != "boolean" && Ge(), n.project_permission_override !== void 0 && typeof n.project_permission_override != "boolean" && Ge(), {
    key: n.key,
    name: n.name,
    description: typeof n.description == "string" ? n.description : "",
    permissions: n.permissions.map(_2),
    fieldPermissions: Array.isArray(n.field_permissions) ? n.field_permissions.map(C2) : [],
    audience: n.audience,
    assignmentMode: n.assignment_mode,
    riskLevel: n.risk_level
  };
}
function _2(n) {
  return (!Wt(n) || !(Wa(n, ["permission_key", "data_scope"]) || Wa(n, ["permission_key", "data_scope", "audit_denial"])) || n.audit_denial !== void 0 && typeof n.audit_denial != "boolean") && Ge(), Bc({ role_id: "role_projection", ...n });
}
function C2(n) {
  return (!Wt(n) || !Object.keys(n).every((a) => ["object_key", "field_key", "read", "write", "export", "masked", "reason", "audit_denial", "policies"].includes(a)) || !At(n.object_key) || !At(n.field_key) || typeof n.read != "boolean" || typeof n.write != "boolean" || typeof n.export != "boolean" || n.masked !== void 0 && typeof n.masked != "boolean" || n.write && !n.read) && Ge(), { resource: n.object_key, field: n.field_key, visible: n.read, editable: n.write, masked: n.masked === !0 };
}
function Bc(n) {
  return (!Wt(n) || !Object.keys(n).every((a) => ["role_id", "permission_key", "data_scope", "audit_denial"].includes(a)) || !At(n.role_id) || !At(n.permission_key) || !y0.includes(n.data_scope) || n.audit_denial !== void 0 && typeof n.audit_denial != "boolean") && Ge(), { permissionKey: n.permission_key, dataScope: n.data_scope };
}
function Ap(n) {
  return (!Wt(n) || !Object.keys(n).every((a) => ["resource", "field", "visible", "editable", "masked", "policies"].includes(a)) || !At(n.resource) || !At(n.field) || typeof n.visible != "boolean" || typeof n.editable != "boolean" || n.editable && !n.visible || n.masked !== void 0 && typeof n.masked != "boolean" || n.policies !== void 0 && (!Array.isArray(n.policies) || n.policies.length > 100)) && Ge(), { resource: n.resource, field: n.field, visible: n.visible, editable: n.editable, masked: n.masked === !0 };
}
function j2(n) {
  const a = ["key", "module_key", "group_key", "label", "system", "resource", "resource_label", "action", "category", "description", "source_type", "source_action_key", "object_key", "scope_kind", "default_locale", "i18n", "action_label", "risk_level", "approval_required", "assurance_required", "lifecycle_status", "definition_status", "enabled", "source_kind", "source_owner", "definition_hash", "source_snapshot_hash", "action_usage_status", "grant_mode", "action_usages"];
  return (!Wt(n) || !Object.keys(n).every((r) => a.includes(r)) || !At(n.key) || !At(n.module_key) || !At(n.group_key) || !En(n.label, 1, 256) || !En(n.resource_label, 1, 256) || !En(n.action, 1, 128) || typeof n.enabled != "boolean" || n.enabled !== !0 || !En(n.scope_kind, 1, 128) || !En(n.grant_mode, 1, 128) || n.description !== void 0 && !En(n.description, 0, 2048) || n.action_label !== void 0 && !En(n.action_label, 0, 256) || n.action_usages !== void 0 && (!Array.isArray(n.action_usages) || n.action_usages.length > 100) || n.i18n !== void 0 && !Wt(n.i18n)) && Ge(), { key: n.key, moduleKey: n.module_key, groupKey: n.group_key, label: n.label, resourceLabel: n.resource_label, actionLabel: typeof n.action_label == "string" ? n.action_label : n.action, description: typeof n.description == "string" ? n.description : "", riskLevel: String(n.risk_level ?? "normal"), scopeKind: n.scope_kind };
}
function w2(n, a) {
  (!Wt(n) || !Wa(n, ["role_key", "affected_user_count", "profile_types", "added_permissions", "removed_permissions", "affected_objects", "affected_actions", "sensitive_fields", "high_risk_capabilities"]) || n.role_key !== a || !S0(n.affected_user_count)) && Ge();
  const r = ["profile_types", "added_permissions", "removed_permissions", "affected_objects", "affected_actions", "sensitive_fields", "high_risk_capabilities"];
  for (const o of r) O2(n[o], 2e3) || Ge();
  return { roleKey: a, affectedUserCount: n.affected_user_count, profileTypes: n.profile_types, addedPermissions: n.added_permissions, removedPermissions: n.removed_permissions, affectedObjects: n.affected_objects, affectedActions: n.affected_actions, sensitiveFields: n.sensitive_fields, highRiskCapabilities: n.high_risk_capabilities };
}
function R2(n) {
  return (!Wt(n) || !Object.keys(n).every((a) => ["user_id", "role_id", "binding_key", "profile_id", "source", "status", "valid_from", "valid_until", "grant_reason", "expires_at"].includes(a)) || !At(n.user_id) || !At(n.role_id)) && Ge(), n.user_id;
}
function Sx(n) {
  return { key: n.key.trim(), name: n.name.trim(), ...n.description.trim() ? { description: n.description.trim() } : {}, permissions: n.permissions.map(b0), ...n.fieldPermissions.length ? { field_permissions: n.fieldPermissions.map((a) => ({ object_key: a.resource, field_key: a.field, read: a.visible, write: a.editable, export: a.visible, ...a.masked ? { masked: !0 } : {} })) } : {}, audience: n.audience, assignment_mode: n.assignmentMode, risk_level: n.riskLevel };
}
function b0(n) {
  return { permission_key: n.permissionKey, data_scope: n.dataScope };
}
function E2(n) {
  return { resource: n.resource, field: n.field, visible: n.visible, editable: n.editable, ...n.masked ? { masked: !0 } : {} };
}
function _x(n, a) {
  const r = og(n);
  a && r.key !== a && Ge();
}
function sa(n) {
  if (!At(n)) throw new ve(400, "invalid_request");
  return `${Mc}/${encodeURIComponent(n)}`;
}
function jo(n) {
  if (n !== void 0 && !tr.test(n)) throw new ve(400, "invalid_request");
  return new Headers({ Accept: "application/json", "Content-Type": "application/json", "Idempotency-Key": `praxis-identity_role_${crypto.randomUUID()}`, ...n ? { "Expected-Schema-Hash": n } : {} });
}
function A2() {
  return new Headers({ Accept: "application/json", "Content-Type": "application/json" });
}
function T2(n, a) {
  return JSON.stringify([...n].sort(Cx)) === JSON.stringify([...a].sort(Cx));
}
function z2(n, a) {
  return JSON.stringify([...n].sort(jx)) === JSON.stringify([...a].sort(jx));
}
function Cx(n, a) {
  return n.permissionKey.localeCompare(a.permissionKey);
}
function jx(n, a) {
  return `${n.resource}.${n.field}`.localeCompare(`${a.resource}.${a.field}`);
}
function At(n) {
  return typeof n == "string" && v2.test(n);
}
function En(n, a, r) {
  return typeof n == "string" && n.length >= a && n.length <= r && !/[\u0000\r\n<>]/.test(n);
}
function D2(n) {
  return typeof n == "number" && Number.isSafeInteger(n) && n > 0;
}
function S0(n) {
  return typeof n == "number" && Number.isSafeInteger(n) && n >= 0;
}
function N2(n, a, r) {
  return typeof n == "number" && Number.isSafeInteger(n) && n >= a && n <= r;
}
function wo(n, a) {
  return Array.isArray(n) && n.length <= a && n.every(Wt);
}
function O2(n, a) {
  return Array.isArray(n) && n.length <= a && n.every((r) => En(r, 1, 512));
}
function Wt(n) {
  return typeof n == "object" && n !== null && !Array.isArray(n);
}
function Wa(n, a) {
  return Object.keys(n).length === a.length && a.every((o) => Object.prototype.hasOwnProperty.call(n, o));
}
function Ge() {
  throw new ve(502, "invalid_response");
}
function M2({ host: n }) {
  const a = y.useMemo(() => yr(n.locale), [n.locale]), r = y.useMemo(() => new v0(n), [n]), o = n.hasCapability(Rn.search), d = n.hasCapability(Rn.detail), f = n.hasCapability(Rn.create), g = n.hasCapability(Rn.update), h = n.hasCapability(Rn.remove), m = n.hasCapability(Rn.catalog) && n.hasCapability(Rn.listPermissions) && n.hasCapability(Rn.listFields), [b, _] = y.useState("loading"), [x, j] = y.useState(), [E, N] = y.useState(), [w, k] = y.useState({ items: [], total: 0, hasNext: !1 }), [T, I] = y.useState(""), [M, W] = y.useState(""), [A, V] = y.useState("all"), [P, K] = y.useState(), [le, fe] = y.useState([]), [he, se] = y.useState(0), [we, De] = y.useState(), [Re, J] = y.useState(!1), [q, ee] = y.useState(), [ce, pe] = y.useState(), [Ne, He] = y.useState(), [et, S] = y.useState(), B = y.useRef(0);
  y.useEffect(() => {
    const Z = ++B.current, xe = new AbortController();
    return o ? (_("loading"), j(void 0), r.list({ after: P, search: M }, xe.signal).then((te) => {
      !xe.signal.aborted && Z === B.current && (k(te), _("ready"));
    }).catch((te) => {
      if (xe.signal.aborted || Z !== B.current) return;
      const ie = Ei(te);
      j(ie), _(ie.status === 403 ? "denied" : "error");
    }), () => xe.abort()) : (_("denied"), k({ items: [], total: 0, hasNext: !1 }), () => xe.abort());
  }, [r, P, o, he, M]);
  const X = y.useMemo(() => A === "all" ? w.items : w.items.filter((Z) => Z.scopeType === A), [w.items, A]), ae = async (Z) => {
    if (d) {
      J(!0), N(void 0);
      try {
        De(await r.detail(Z.roleId));
      } catch (xe) {
        N(Ei(xe));
      } finally {
        J(!1);
      }
    }
  }, ge = y.useMemo(() => [
    { id: "role", header: a.text("role"), cell: ({ row: Z }) => /* @__PURE__ */ s.jsxs("span", { className: "pi-role-name", children: [
      /* @__PURE__ */ s.jsx("i", { "aria-hidden": "true", children: /* @__PURE__ */ s.jsx(Tn, { size: 15 }) }),
      /* @__PURE__ */ s.jsxs("span", { children: [
        /* @__PURE__ */ s.jsx("strong", { children: Z.original.label }),
        /* @__PURE__ */ s.jsx("small", { children: Z.original.description || Z.original.key })
      ] })
    ] }) },
    { accessorKey: "key", header: a.text("roleKey"), cell: ({ getValue: Z }) => /* @__PURE__ */ s.jsx("code", { children: String(Z()) }) },
    { id: "scope", header: a.text("roleScope"), cell: ({ row: Z }) => a.text(Z.original.scopeType === "tenant" ? "roleScopeTenant" : "roleScopeGlobal") },
    { id: "audience", header: a.text("roleAudience"), cell: ({ row: Z }) => a.text(zp(Z.original.audience)) },
    { id: "risk", header: a.text("roleRisk"), cell: ({ row: Z }) => /* @__PURE__ */ s.jsx(fn, { tone: Z.original.riskLevel === "privileged" ? "danger" : Z.original.riskLevel === "elevated" ? "warning" : "neutral", children: a.text(Dp(Z.original.riskLevel)) }) },
    { id: "status", header: a.text("status"), cell: ({ row: Z }) => /* @__PURE__ */ s.jsx(fn, { tone: Z.original.status === "active" ? "success" : "neutral", children: a.text(Z.original.status === "active" ? "active" : "roleDisabled") }) },
    { id: "actions", header: () => /* @__PURE__ */ s.jsx("span", { className: "pi-sr-only", children: a.text("actions") }), cell: ({ row: Z }) => /* @__PURE__ */ s.jsx($, { variant: "ghost", className: "pi-row-action", disabled: !d, "aria-label": `${a.text("roleDetails")}: ${Z.original.label}`, onClick: (xe) => {
      xe.stopPropagation(), ae(Z.original);
    }, children: /* @__PURE__ */ s.jsx(fr, { "aria-hidden": "true", size: 18 }) }) }
  ], [a, d]), Se = ur({ data: X, columns: ge, getCoreRowModel: cr() }), Ee = () => {
    K(void 0), fe([]), se((Z) => Z + 1);
  }, Q = (Z) => {
    Z.preventDefault(), W(T.trim()), K(void 0), fe([]);
  }, oe = async (Z) => {
    try {
      q ? await r.update(q.role.roleId, Z, q.schemaHash) : await r.create(Z), ee(void 0), De(void 0), S(a.text("roleSaved")), Ee();
    } catch (xe) {
      throw N(Ei(xe)), xe;
    }
  }, Ze = async (Z) => {
    try {
      const xe = await r.impact(Z.role.roleId, Z.definition);
      He({ detail: Z, impact: xe, reason: "" });
    } catch (xe) {
      N(Ei(xe));
    }
  }, Tt = async () => {
    if (!(!Ne || !Qa(Ne.reason)))
      try {
        await r.remove(Ne.detail.role.roleId, Ne.reason, Ne.detail.schemaHash), He(void 0), De(void 0), S(a.text("roleDisabledNotice")), Ee();
      } catch (Z) {
        N(Ei(Z)), He(void 0);
      }
  };
  return /* @__PURE__ */ s.jsxs("main", { className: "pi-page", lang: a.locale, children: [
    /* @__PURE__ */ s.jsxs("header", { className: "pi-page-header", children: [
      /* @__PURE__ */ s.jsxs("div", { children: [
        /* @__PURE__ */ s.jsx("p", { className: "pi-eyebrow", children: "Praxis Identity" }),
        /* @__PURE__ */ s.jsx("h1", { children: a.text("rolesTitle") }),
        /* @__PURE__ */ s.jsx("p", { className: "pi-page-description", children: a.text("rolesDescription") })
      ] }),
      /* @__PURE__ */ s.jsxs($, { variant: "primary", disabled: !f, onClick: () => ee(null), title: f ? void 0 : a.text("permissionDeniedAction"), children: [
        /* @__PURE__ */ s.jsx(oi, { size: 17 }),
        a.text("createRole")
      ] })
    ] }),
    /* @__PURE__ */ s.jsxs("section", { className: "pi-authority", children: [
      /* @__PURE__ */ s.jsx(Tn, { size: 19 }),
      /* @__PURE__ */ s.jsxs("div", { children: [
        /* @__PURE__ */ s.jsx("h2", { children: a.text("roleAuthorityTitle") }),
        /* @__PURE__ */ s.jsx("p", { children: a.text("roleAuthorityBody") })
      ] }),
      /* @__PURE__ */ s.jsx("span", { className: "pi-read-only", children: a.text("leastPrivilege") })
    ] }),
    et ? /* @__PURE__ */ s.jsxs("div", { className: "pi-notice pi-notice--success", role: "status", children: [
      /* @__PURE__ */ s.jsx(Tn, { size: 18 }),
      /* @__PURE__ */ s.jsx("span", { children: et }),
      /* @__PURE__ */ s.jsx("button", { onClick: () => S(void 0), "aria-label": a.text("close"), children: "×" })
    ] }) : null,
    E ? /* @__PURE__ */ s.jsxs("div", { className: "pi-inline-error pi-page-error", role: "alert", children: [
      /* @__PURE__ */ s.jsx(ct, { size: 17 }),
      Tp(E, a)
    ] }) : null,
    /* @__PURE__ */ s.jsxs("section", { className: "pi-workspace", children: [
      /* @__PURE__ */ s.jsxs("div", { className: "pi-toolbar", children: [
        /* @__PURE__ */ s.jsxs("form", { className: "pi-search", onSubmit: Q, children: [
          /* @__PURE__ */ s.jsx(mr, { size: 16 }),
          /* @__PURE__ */ s.jsx("input", { value: T, maxLength: 256, onChange: (Z) => I(Z.target.value), placeholder: a.text("roleSearchPlaceholder"), "aria-label": a.text("roleSearchLabel") })
        ] }),
        /* @__PURE__ */ s.jsxs("label", { className: "pi-filter", children: [
          /* @__PURE__ */ s.jsx("span", { children: a.text("roleScope") }),
          /* @__PURE__ */ s.jsxs(ft, { value: A, onChange: (Z) => V(Z.target.value), children: [
            /* @__PURE__ */ s.jsx("option", { value: "all", children: a.text("allRoleScopes") }),
            /* @__PURE__ */ s.jsx("option", { value: "tenant", children: a.text("roleScopeTenant") }),
            /* @__PURE__ */ s.jsx("option", { value: "global", children: a.text("roleScopeGlobal") })
          ] })
        ] }),
        /* @__PURE__ */ s.jsx("span", { className: "pi-current-page", children: a.text("roleCount", { visible: X.length, total: w.total }) }),
        /* @__PURE__ */ s.jsxs($, { variant: "ghost", onClick: () => se((Z) => Z + 1), disabled: b === "loading", children: [
          /* @__PURE__ */ s.jsx(gr, { size: 16 }),
          a.text("refresh")
        ] })
      ] }),
      /* @__PURE__ */ s.jsx("div", { className: "pi-table-region", "aria-busy": b === "loading", children: b === "loading" ? /* @__PURE__ */ s.jsx(Ao, { title: a.text("rolesLoading") }) : b === "denied" ? /* @__PURE__ */ s.jsx(Ao, { kind: "error", title: a.text("rolesForbidden") }) : b === "error" ? /* @__PURE__ */ s.jsx(Ao, { kind: "error", title: x ? Tp(x, a) : a.text("genericRoleError"), action: /* @__PURE__ */ s.jsx($, { onClick: () => se((Z) => Z + 1), children: a.text("retry") }) }) : X.length === 0 ? /* @__PURE__ */ s.jsx(Ao, { title: M || A !== "all" ? a.text("roleNoMatchesTitle") : a.text("roleEmptyTitle"), body: M || A !== "all" ? a.text("roleNoMatchesBody") : a.text("roleEmptyBody") }) : /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
        /* @__PURE__ */ s.jsxs("table", { className: "pi-table", children: [
          /* @__PURE__ */ s.jsx("thead", { children: Se.getHeaderGroups().map((Z) => /* @__PURE__ */ s.jsx("tr", { children: Z.headers.map((xe) => /* @__PURE__ */ s.jsx("th", { children: Dn(xe.column.columnDef.header, xe.getContext()) }, xe.id)) }, Z.id)) }),
          /* @__PURE__ */ s.jsx("tbody", { children: Se.getRowModel().rows.map((Z) => /* @__PURE__ */ s.jsx("tr", { tabIndex: d ? 0 : -1, onClick: () => void ae(Z.original), onKeyDown: (xe) => {
            xe.key === "Enter" && ae(Z.original);
          }, children: Z.getVisibleCells().map((xe) => /* @__PURE__ */ s.jsx("td", { children: Dn(xe.column.columnDef.cell, xe.getContext()) }, xe.id)) }, Z.id)) })
        ] }),
        /* @__PURE__ */ s.jsx("div", { className: "pi-mobile-list", children: X.map((Z) => /* @__PURE__ */ s.jsxs("button", { className: "pi-mobile-card", disabled: !d, onClick: () => void ae(Z), children: [
          /* @__PURE__ */ s.jsxs("span", { children: [
            /* @__PURE__ */ s.jsx("strong", { children: Z.label }),
            /* @__PURE__ */ s.jsx(fn, { tone: Z.riskLevel === "privileged" ? "danger" : Z.riskLevel === "elevated" ? "warning" : "neutral", children: a.text(Dp(Z.riskLevel)) })
          ] }),
          /* @__PURE__ */ s.jsx("code", { children: Z.key }),
          /* @__PURE__ */ s.jsxs("small", { children: [
            a.text(Z.scopeType === "tenant" ? "roleScopeTenant" : "roleScopeGlobal"),
            " · ",
            a.text(zp(Z.audience))
          ] })
        ] }, Z.roleId)) })
      ] }) }),
      /* @__PURE__ */ s.jsxs("footer", { className: "pi-pagination", children: [
        /* @__PURE__ */ s.jsxs($, { variant: "ghost", disabled: b === "loading" || le.length === 0, onClick: () => {
          const Z = [...le];
          K(Z.pop()), fe(Z);
        }, children: [
          /* @__PURE__ */ s.jsx(Vc, { size: 16 }),
          a.text("previousPage")
        ] }),
        /* @__PURE__ */ s.jsxs($, { variant: "ghost", disabled: b === "loading" || !w.hasNext || !w.nextCursor, onClick: () => {
          fe((Z) => [...Z, P]), K(w.nextCursor);
        }, children: [
          a.text("nextPage"),
          /* @__PURE__ */ s.jsx(qc, { size: 16 })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ s.jsx(xt, { open: !!we, onOpenChange: (Z) => {
      Z || De(void 0);
    }, children: we ? /* @__PURE__ */ s.jsx(bt, { kind: "drawer", title: we.role.label, description: we.role.description || we.role.key, closeLabel: a.text("close"), children: /* @__PURE__ */ s.jsx(k2, { detail: we, i18n: a, mutable: we.role.scopeType === "tenant", mayUpdate: g, mayRemove: h, mayPolicy: m, onEdit: () => ee(we), onPolicy: () => pe(we), onRemove: () => void Ze(we) }) }) : null }),
    Re ? /* @__PURE__ */ s.jsx("div", { className: "pi-busy-toast", role: "status", children: a.text("roleDetailsLoading") }) : null,
    /* @__PURE__ */ s.jsx(xt, { open: q !== void 0, onOpenChange: (Z) => {
      Z || ee(void 0);
    }, children: q !== void 0 ? /* @__PURE__ */ s.jsx(bt, { title: q ? a.text("editRole") : a.text("createRole"), description: a.text("roleEditorDescription"), closeLabel: a.text("close"), children: /* @__PURE__ */ s.jsx(H2, { detail: q, i18n: a, onCancel: () => ee(void 0), onSave: oe }) }) : null }),
    /* @__PURE__ */ s.jsx(xt, { open: !!ce, onOpenChange: (Z) => {
      Z || pe(void 0);
    }, children: ce ? /* @__PURE__ */ s.jsx(bt, { kind: "wide", title: `${ce.role.label} · ${a.text("roleCapabilities")}`, description: a.text("rolePolicyDescription"), closeLabel: a.text("close"), children: /* @__PURE__ */ s.jsx(U2, { detail: ce, client: r, host: n, i18n: a, mutable: ce.role.scopeType === "tenant", onClose: () => pe(void 0), onPublished: () => {
      pe(void 0), De(void 0), S(a.text("rolePolicySaved")), Ee();
    } }) }) : null }),
    /* @__PURE__ */ s.jsx(ba, { open: !!Ne, onOpenChange: (Z) => {
      Z || He(void 0);
    }, children: Ne ? /* @__PURE__ */ s.jsxs(_a, { title: a.text("disableRoleTitle"), description: a.text("disableRoleDescription"), children: [
      /* @__PURE__ */ s.jsxs("div", { className: "pi-role-impact", children: [
        /* @__PURE__ */ s.jsx("strong", { children: Ne.detail.role.label }),
        /* @__PURE__ */ s.jsx("span", { children: a.text("roleImpactUsers", { count: Ne.impact.affectedUserCount }) }),
        /* @__PURE__ */ s.jsx("span", { children: a.text("roleImpactRisk", { count: Ne.impact.highRiskCapabilities.length }) })
      ] }),
      /* @__PURE__ */ s.jsx(ye, { label: a.text("businessReason"), htmlFor: "role-disable-reason", children: /* @__PURE__ */ s.jsx(ke, { id: "role-disable-reason", maxLength: 512, value: Ne.reason, onChange: (Z) => He({ ...Ne, reason: Z.target.value }) }) }),
      /* @__PURE__ */ s.jsxs("div", { className: "pi-dialog-actions", children: [
        /* @__PURE__ */ s.jsx(Sa, { asChild: !0, children: /* @__PURE__ */ s.jsx($, { children: a.text("cancel") }) }),
        /* @__PURE__ */ s.jsx(nl, { asChild: !0, children: /* @__PURE__ */ s.jsxs($, { variant: "danger", disabled: !Qa(Ne.reason), onClick: () => void Tt(), children: [
          /* @__PURE__ */ s.jsx(Fc, { size: 16 }),
          a.text("disableRole")
        ] }) })
      ] })
    ] }) : null })
  ] });
}
function k2({ detail: n, i18n: a, mutable: r, mayUpdate: o, mayRemove: d, mayPolicy: f, onEdit: g, onPolicy: h, onRemove: m }) {
  return /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsxs("div", { className: "pi-role-facts", children: [
      /* @__PURE__ */ s.jsx(ii, { label: a.text("roleKey"), value: n.role.key, code: !0 }),
      /* @__PURE__ */ s.jsx(ii, { label: a.text("roleSource"), value: n.role.sourceOwner, code: !0 }),
      /* @__PURE__ */ s.jsx(ii, { label: a.text("roleScope"), value: a.text(n.role.scopeType === "tenant" ? "roleScopeTenant" : "roleScopeGlobal") }),
      /* @__PURE__ */ s.jsx(ii, { label: a.text("roleAssignmentMode"), value: a.text(_0(n.role.assignmentMode)) }),
      /* @__PURE__ */ s.jsx(ii, { label: a.text("roleMembers"), value: String(n.memberCount) }),
      /* @__PURE__ */ s.jsx(ii, { label: a.text("roleCapabilities"), value: String(n.definition.permissions.length) })
    ] }),
    /* @__PURE__ */ s.jsxs("div", { className: "pi-role-policy-summary", children: [
      /* @__PURE__ */ s.jsx("span", { children: a.text("roleFieldRules", { count: n.definition.fieldPermissions.length }) }),
      /* @__PURE__ */ s.jsx("span", { children: a.text("roleGovernanceLinks", { sets: n.permissionSetCount + n.permissionSetGroupCount, guardrails: n.guardrailCount, menus: n.menuCount }) }),
      r ? null : /* @__PURE__ */ s.jsx("p", { children: a.text("globalRoleReadOnly") })
    ] }),
    /* @__PURE__ */ s.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ s.jsxs($, { disabled: !f, onClick: h, children: [
        /* @__PURE__ */ s.jsx(T1, { size: 16 }),
        a.text("manageRolePolicy")
      ] }),
      /* @__PURE__ */ s.jsxs($, { disabled: !r || !o, onClick: g, children: [
        /* @__PURE__ */ s.jsx(qp, { size: 16 }),
        a.text("editRole")
      ] }),
      /* @__PURE__ */ s.jsxs($, { variant: "danger", disabled: !r || !d || n.role.status !== "active", onClick: m, children: [
        /* @__PURE__ */ s.jsx(Fc, { size: 16 }),
        a.text("disableRole")
      ] })
    ] })
  ] });
}
function H2({ detail: n, i18n: a, onCancel: r, onSave: o }) {
  const [d, f] = y.useState({ key: (n == null ? void 0 : n.definition.key) ?? "", name: (n == null ? void 0 : n.definition.name) ?? "", description: (n == null ? void 0 : n.definition.description) ?? "", audience: (n == null ? void 0 : n.definition.audience) ?? "user", assignmentMode: (n == null ? void 0 : n.definition.assignmentMode) ?? "manual", riskLevel: (n == null ? void 0 : n.definition.riskLevel) ?? "normal", businessReason: "" }), [g, h] = y.useState(!1), [m, b] = y.useState(), _ = async (x) => {
    if (x.preventDefault(), !/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(d.key) || !d.name.trim() || !Qa(d.businessReason)) {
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
  return /* @__PURE__ */ s.jsxs("form", { className: "pi-form", onSubmit: _, children: [
    /* @__PURE__ */ s.jsxs("div", { className: "pi-role-editor-grid", children: [
      /* @__PURE__ */ s.jsx(ye, { label: a.text("roleKey"), help: a.text("roleKeyHelp"), htmlFor: "role-key", children: /* @__PURE__ */ s.jsx(ke, { id: "role-key", className: "pi-code-input", disabled: !!n, maxLength: 128, value: d.key, onChange: (x) => f({ ...d, key: x.target.value }) }) }),
      /* @__PURE__ */ s.jsx(ye, { label: a.text("roleName"), htmlFor: "role-name", children: /* @__PURE__ */ s.jsx(ke, { id: "role-name", maxLength: 256, value: d.name, onChange: (x) => f({ ...d, name: x.target.value }) }) }),
      /* @__PURE__ */ s.jsx(ye, { label: a.text("roleDescription"), htmlFor: "role-description", children: /* @__PURE__ */ s.jsx(No, { id: "role-description", maxLength: 2048, value: d.description, onChange: (x) => f({ ...d, description: x.target.value }) }) }),
      n ? null : /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
        /* @__PURE__ */ s.jsx(ye, { label: a.text("roleAudience"), htmlFor: "role-audience", children: /* @__PURE__ */ s.jsx(ft, { id: "role-audience", value: d.audience, onChange: (x) => f({ ...d, audience: x.target.value }), children: g0.map((x) => /* @__PURE__ */ s.jsx("option", { value: x, children: a.text(zp(x)) }, x)) }) }),
        /* @__PURE__ */ s.jsx(ye, { label: a.text("roleAssignmentMode"), htmlFor: "role-assignment", children: /* @__PURE__ */ s.jsx(ft, { id: "role-assignment", value: d.assignmentMode, onChange: (x) => f({ ...d, assignmentMode: x.target.value }), children: m0.map((x) => /* @__PURE__ */ s.jsx("option", { value: x, children: a.text(_0(x)) }, x)) }) }),
        /* @__PURE__ */ s.jsx(ye, { label: a.text("roleRisk"), htmlFor: "role-risk", children: /* @__PURE__ */ s.jsx(ft, { id: "role-risk", value: d.riskLevel, onChange: (x) => f({ ...d, riskLevel: x.target.value }), children: h0.map((x) => /* @__PURE__ */ s.jsx("option", { value: x, children: a.text(Dp(x)) }, x)) }) })
      ] }),
      /* @__PURE__ */ s.jsx(ye, { label: a.text("businessReason"), htmlFor: "role-reason", children: /* @__PURE__ */ s.jsx(ke, { id: "role-reason", maxLength: 512, value: d.businessReason, onChange: (x) => f({ ...d, businessReason: x.target.value }) }) })
    ] }),
    m ? /* @__PURE__ */ s.jsxs("div", { className: "pi-inline-error", role: "alert", children: [
      /* @__PURE__ */ s.jsx(ct, { size: 16 }),
      m
    ] }) : null,
    /* @__PURE__ */ s.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ s.jsx($, { type: "button", onClick: r, children: a.text("cancel") }),
      /* @__PURE__ */ s.jsx($, { type: "submit", variant: "primary", disabled: g, children: g ? a.text("savingRole") : a.text("saveRole") })
    ] })
  ] });
}
function U2({ detail: n, client: a, host: r, i18n: o, mutable: d, onClose: f, onPublished: g }) {
  const [h, m] = y.useState([]), [b, _] = y.useState([]), [x, j] = y.useState([]), [E, N] = y.useState(n.schemaHash), [w, k] = y.useState(!0), [T, I] = y.useState(""), [M, W] = y.useState(""), [A, V] = y.useState(), [P, K] = y.useState(), [le, fe] = y.useState(!1), [he, se] = y.useState(), we = d && r.hasCapability(Rn.publishPermissions), De = d && r.hasCapability(Rn.publishFields), Re = r.hasCapability(Rn.impact);
  y.useEffect(() => {
    const S = new AbortController();
    return Promise.all([a.catalog(o.locale, S.signal), a.grants(n.role.roleId, S.signal), a.fields(n.role.roleId, S.signal)]).then(([B, X, ae]) => {
      m(B), _(X.items), j(ae.items), N(X.schemaHash);
    }).catch((B) => {
      S.signal.aborted || se(Ei(B));
    }).finally(() => {
      S.signal.aborted || k(!1);
    }), () => S.abort();
  }, [a, n.role.roleId, o.locale]);
  const J = y.useMemo(() => new Map(b.map((S) => [S.permissionKey, S.dataScope])), [b]), q = y.useMemo(() => {
    const S = T.trim().toLocaleLowerCase();
    return h.filter((B) => !S || `${B.label} ${B.description} ${B.key} ${B.moduleKey}`.toLocaleLowerCase().includes(S));
  }, [h, T]), ee = () => ({ ...n.definition, permissions: b, fieldPermissions: x }), ce = async () => {
    fe(!0), se(void 0);
    try {
      V(await a.impact(n.role.roleId, ee()));
    } catch (S) {
      se(Ei(S));
    } finally {
      fe(!1);
    }
  }, pe = async () => {
    if (Qa(M)) {
      fe(!0), se(void 0);
      try {
        N(await a.publishGrants(n.role.roleId, b, M, E)), g();
      } catch (S) {
        se(Ei(S));
      } finally {
        fe(!1);
      }
    }
  }, Ne = async () => {
    if (Qa(M)) {
      fe(!0), se(void 0);
      try {
        N(await a.publishFields(n.role.roleId, x, M, E)), g();
      } catch (S) {
        se(Ei(S));
      } finally {
        fe(!1);
      }
    }
  }, He = (S, B, X = "all") => {
    V(void 0), _((ae) => B ? [...ae.filter((ge) => ge.permissionKey !== S), { permissionKey: S, dataScope: X }].sort((ge, Se) => ge.permissionKey.localeCompare(Se.permissionKey)) : ae.filter((ge) => ge.permissionKey !== S));
  }, et = (S) => {
    j((B) => {
      const X = [...B];
      return (P == null ? void 0 : P.index) === void 0 ? X.push(S) : X[P.index] = S, X.sort((ae, ge) => `${ae.resource}.${ae.field}`.localeCompare(`${ge.resource}.${ge.field}`));
    }), K(void 0), V(void 0);
  };
  return /* @__PURE__ */ s.jsxs("div", { className: "pi-role-policy", children: [
    d ? null : /* @__PURE__ */ s.jsxs("div", { className: "pi-role-readonly", children: [
      /* @__PURE__ */ s.jsx(Tn, { size: 16 }),
      o.text("globalRoleReadOnly")
    ] }),
    /* @__PURE__ */ s.jsxs("div", { className: "pi-role-policy-meta", children: [
      /* @__PURE__ */ s.jsx("span", { children: "Schema Hash" }),
      /* @__PURE__ */ s.jsxs("code", { title: E, children: [
        E.slice(0, 16),
        "…"
      ] })
    ] }),
    w ? /* @__PURE__ */ s.jsx(Ao, { title: o.text("rolePolicyLoading") }) : /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
      /* @__PURE__ */ s.jsxs("form", { className: "pi-search pi-role-search", onSubmit: (S) => S.preventDefault(), children: [
        /* @__PURE__ */ s.jsx(mr, { size: 16 }),
        /* @__PURE__ */ s.jsx("input", { value: T, onChange: (S) => I(S.target.value), placeholder: o.text("capabilitySearchPlaceholder") })
      ] }),
      /* @__PURE__ */ s.jsxs("section", { className: "pi-policy-section", children: [
        /* @__PURE__ */ s.jsxs("header", { children: [
          /* @__PURE__ */ s.jsxs("div", { children: [
            /* @__PURE__ */ s.jsx("h3", { children: o.text("functionalPermissions") }),
            /* @__PURE__ */ s.jsx("p", { children: o.text("functionalPermissionsHelp") })
          ] }),
          /* @__PURE__ */ s.jsx("span", { children: o.text("selectedCapabilities", { count: b.length }) })
        ] }),
        /* @__PURE__ */ s.jsx("div", { className: "pi-permission-list", children: q.map((S) => {
          const B = J.get(S.key);
          return /* @__PURE__ */ s.jsxs("div", { className: B ? "pi-permission-row is-selected" : "pi-permission-row", children: [
            /* @__PURE__ */ s.jsxs("label", { children: [
              /* @__PURE__ */ s.jsx("input", { type: "checkbox", disabled: !we, checked: !!B, onChange: (X) => He(S.key, X.target.checked) }),
              /* @__PURE__ */ s.jsxs("span", { children: [
                /* @__PURE__ */ s.jsx("strong", { children: S.label }),
                /* @__PURE__ */ s.jsx("small", { children: S.description || `${S.resourceLabel} · ${S.actionLabel}` }),
                /* @__PURE__ */ s.jsx("code", { children: S.key })
              ] })
            ] }),
            /* @__PURE__ */ s.jsx(ft, { "aria-label": `${S.key} Data Scope`, disabled: !B || !we, value: B ?? "all", onChange: (X) => He(S.key, !0, X.target.value), children: y0.map((X) => /* @__PURE__ */ s.jsx("option", { value: X, children: o.text(I2(X)) }, X)) })
          ] }, S.key);
        }) })
      ] }),
      /* @__PURE__ */ s.jsxs("section", { className: "pi-policy-section", children: [
        /* @__PURE__ */ s.jsxs("header", { children: [
          /* @__PURE__ */ s.jsxs("div", { children: [
            /* @__PURE__ */ s.jsx("h3", { children: o.text("fieldPermissions") }),
            /* @__PURE__ */ s.jsx("p", { children: o.text("fieldPermissionsHelp") })
          ] }),
          /* @__PURE__ */ s.jsxs($, { disabled: !De, onClick: () => K({ value: { resource: "", field: "", visible: !0, editable: !1, masked: !1 } }), children: [
            /* @__PURE__ */ s.jsx(oi, { size: 15 }),
            o.text("addFieldRule")
          ] })
        ] }),
        /* @__PURE__ */ s.jsx("div", { className: "pi-field-rule-list", children: x.length ? x.map((S, B) => /* @__PURE__ */ s.jsxs("div", { children: [
          /* @__PURE__ */ s.jsxs("code", { children: [
            S.resource,
            ".",
            S.field
          ] }),
          /* @__PURE__ */ s.jsxs("span", { children: [
            S.visible ? o.text("fieldVisible") : o.text("fieldHidden"),
            " · ",
            S.editable ? o.text("fieldEditable") : o.text("fieldReadOnly"),
            S.masked ? ` · ${o.text("fieldMasked")}` : ""
          ] }),
          /* @__PURE__ */ s.jsx($, { variant: "ghost", disabled: !De, onClick: () => K({ index: B, value: S }), children: /* @__PURE__ */ s.jsx(qp, { size: 14 }) }),
          /* @__PURE__ */ s.jsx($, { variant: "ghost", disabled: !De, onClick: () => {
            j((X) => X.filter((ae, ge) => ge !== B)), V(void 0);
          }, children: /* @__PURE__ */ s.jsx(Fc, { size: 14 }) })
        ] }, `${S.resource}.${S.field}`)) : /* @__PURE__ */ s.jsx("p", { children: o.text("noFieldRules") }) })
      ] })
    ] }),
    Re ? /* @__PURE__ */ s.jsxs("section", { className: "pi-role-impact-preview", children: [
      /* @__PURE__ */ s.jsxs("header", { children: [
        /* @__PURE__ */ s.jsxs("div", { children: [
          /* @__PURE__ */ s.jsx("strong", { children: o.text("changeImpact") }),
          /* @__PURE__ */ s.jsx("span", { children: o.text("changeImpactHelp") })
        ] }),
        /* @__PURE__ */ s.jsxs($, { disabled: w || le, onClick: () => void ce(), children: [
          /* @__PURE__ */ s.jsx(Tn, { size: 16 }),
          o.text(A ? "refreshImpact" : "previewImpact")
        ] })
      ] }),
      A ? /* @__PURE__ */ s.jsxs("div", { className: "pi-impact-grid", children: [
        /* @__PURE__ */ s.jsx(ii, { label: o.text("affectedUsers"), value: String(A.affectedUserCount) }),
        /* @__PURE__ */ s.jsx(ii, { label: o.text("addedPermissions"), value: String(A.addedPermissions.length) }),
        /* @__PURE__ */ s.jsx(ii, { label: o.text("removedPermissions"), value: String(A.removedPermissions.length) }),
        /* @__PURE__ */ s.jsx(ii, { label: o.text("highRiskCapabilities"), value: String(A.highRiskCapabilities.length) })
      ] }) : null
    ] }) : null,
    /* @__PURE__ */ s.jsx(ye, { label: o.text("businessReason"), htmlFor: "policy-reason", children: /* @__PURE__ */ s.jsx(ke, { id: "policy-reason", maxLength: 512, value: M, onChange: (S) => W(S.target.value) }) }),
    he ? /* @__PURE__ */ s.jsxs("div", { className: "pi-inline-error", role: "alert", children: [
      /* @__PURE__ */ s.jsx(ct, { size: 16 }),
      Tp(he, o)
    ] }) : null,
    /* @__PURE__ */ s.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ s.jsx($, { onClick: f, children: o.text("close") }),
      /* @__PURE__ */ s.jsx($, { disabled: !De || !Qa(M) || le, onClick: () => void Ne(), children: o.text("publishFieldPermissions") }),
      /* @__PURE__ */ s.jsx($, { variant: "primary", disabled: !we || !Qa(M) || le, onClick: () => void pe(), children: o.text("publishCapabilities") })
    ] }),
    /* @__PURE__ */ s.jsx(xt, { open: !!P, onOpenChange: (S) => {
      S || K(void 0);
    }, children: P ? /* @__PURE__ */ s.jsx(bt, { title: P.index === void 0 ? o.text("addFieldRule") : o.text("editFieldRule"), closeLabel: o.text("close"), children: /* @__PURE__ */ s.jsx(L2, { initial: P.value, existing: x.filter((S, B) => B !== P.index), i18n: o, onCancel: () => K(void 0), onSave: et }) }) : null })
  ] });
}
function L2({ initial: n, existing: a, i18n: r, onCancel: o, onSave: d }) {
  const [f, g] = y.useState(n), h = a.some((b) => b.resource === f.resource.trim() && b.field === f.field.trim()), m = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(f.resource.trim()) && /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(f.field.trim()) && !h;
  return /* @__PURE__ */ s.jsxs("div", { className: "pi-form", children: [
    /* @__PURE__ */ s.jsx(ye, { label: r.text("fieldResource"), htmlFor: "field-resource", children: /* @__PURE__ */ s.jsx(ke, { id: "field-resource", className: "pi-code-input", maxLength: 128, value: f.resource, onChange: (b) => g({ ...f, resource: b.target.value }) }) }),
    /* @__PURE__ */ s.jsx(ye, { label: r.text("fieldName"), htmlFor: "field-name", error: h ? r.text("duplicateFieldRule") : void 0, children: /* @__PURE__ */ s.jsx(ke, { id: "field-name", className: "pi-code-input", maxLength: 128, value: f.field, onChange: (b) => g({ ...f, field: b.target.value }) }) }),
    /* @__PURE__ */ s.jsxs("div", { className: "pi-field-toggles", children: [
      /* @__PURE__ */ s.jsxs("label", { children: [
        /* @__PURE__ */ s.jsx("input", { type: "checkbox", checked: f.visible, onChange: (b) => g({ ...f, visible: b.target.checked, editable: b.target.checked ? f.editable : !1 }) }),
        r.text("fieldVisible")
      ] }),
      /* @__PURE__ */ s.jsxs("label", { children: [
        /* @__PURE__ */ s.jsx("input", { type: "checkbox", checked: f.editable, onChange: (b) => g({ ...f, editable: b.target.checked, visible: b.target.checked ? !0 : f.visible }) }),
        r.text("fieldEditable")
      ] }),
      /* @__PURE__ */ s.jsxs("label", { children: [
        /* @__PURE__ */ s.jsx("input", { type: "checkbox", checked: f.masked, onChange: (b) => g({ ...f, masked: b.target.checked }) }),
        r.text("fieldMasked")
      ] })
    ] }),
    /* @__PURE__ */ s.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ s.jsx($, { onClick: o, children: r.text("cancel") }),
      /* @__PURE__ */ s.jsx($, { variant: "primary", disabled: !m, onClick: () => d({ ...f, resource: f.resource.trim(), field: f.field.trim() }), children: r.text("saveFieldRule") })
    ] })
  ] });
}
function ii({ label: n, value: a, code: r = !1 }) {
  return /* @__PURE__ */ s.jsxs("div", { children: [
    /* @__PURE__ */ s.jsx("span", { children: n }),
    r ? /* @__PURE__ */ s.jsx("code", { children: a }) : /* @__PURE__ */ s.jsx("strong", { children: a })
  ] });
}
function Ao({ kind: n = "empty", title: a, body: r, action: o }) {
  return /* @__PURE__ */ s.jsxs("div", { className: `pi-state pi-state--${n}`, role: n === "error" ? "alert" : "status", children: [
    n === "error" ? /* @__PURE__ */ s.jsx(ct, { size: 24 }) : /* @__PURE__ */ s.jsx(Tn, { size: 26 }),
    /* @__PURE__ */ s.jsx("strong", { children: a }),
    r ? /* @__PURE__ */ s.jsx("p", { children: r }) : null,
    o
  ] });
}
function Ei(n) {
  return n instanceof ve ? n : new ve(0, "network_error");
}
function Qa(n) {
  const a = n.trim();
  return a.length >= 3 && a.length <= 512 && !/[<>\r\n]/.test(a);
}
function Tp(n, a) {
  return n.status === 401 ? a.text("roleSessionExpired") : n.status === 403 ? a.text("rolesForbidden") : n.status === 404 ? a.text("roleNotFound") : n.status === 409 || n.status === 412 ? a.text("roleConflict") : a.text("genericRoleError");
}
function zp(n) {
  return { user: "audienceUser", service: "audienceService", business_profile: "audienceBusiness", any: "audienceAny" }[n];
}
function _0(n) {
  return { manual: "assignmentManual", request_only: "assignmentRequest", system_managed: "assignmentSystem" }[n];
}
function Dp(n) {
  return { normal: "riskNormal", elevated: "riskElevated", privileged: "riskPrivileged" }[n];
}
function I2(n) {
  return { all: "scopeAll", owner: "scopeOwner", org: "scopeOrg", org_child: "scopeOrgChild", target_org: "scopeTargetOrg" }[n];
}
const Jt = {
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
}, Np = "/praxis/management/service-accounts", C0 = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/, j0 = /^[a-f0-9]{64}$/, wx = ["id", "user_id", "name", "email", "account_type", "reporting_path", "status", "version", "created_at", "updated_at"], B2 = ["given_name", "middle_name", "family_name", "name_prefix", "name_suffix", "native_name", "name_locale", "phone", "locale", "timezone", "org_id", "support_org_id", "manager_user_id", "worker_no", "worker_type", "work_status", "start_date", "end_date"];
class P2 {
  constructor(a) {
    this.host = a;
  }
  async list(a, r) {
    var d;
    const o = new URLSearchParams({ type: a.type, limit: "50" });
    return a.after && o.set("after", a.after), (d = a.search) != null && d.trim() && o.set("search", a.search.trim()), a.status && o.set("status", a.status), q2(await ze(await this.request(`${Np}?${o}`, { method: "GET", signal: r }), 512 * 1024));
  }
  async get(a, r) {
    return Op(await ze(await this.request(wn(a), { method: "GET", signal: r }), 64 * 1024));
  }
  async create(a) {
    const r = `${a.accountType === "service" ? "svc" : "auto"}_${crypto.randomUUID().replaceAll("-", "")}`, o = await ze(await this.request(Np, {
      method: "POST",
      headers: ep("service_account_create"),
      body: JSON.stringify({ user_id: r, name: a.name.trim(), email: a.email.trim().toLocaleLowerCase("en-US"), account_type: a.accountType, org_id: a.organizationId, status: "active" })
    }), 96 * 1024);
    return Op(o);
  }
  async disableImpact(a) {
    const r = await ze(await this.request(`${wn(a)}/disable-impact`, { method: "GET" }), 131072);
    return (!zn(r) || !Mo(r, ["user_id", "profile_bindings", "active_entitlement_role_ids", "sessions_will_be_revoked", "business_facts_preserved"]) || r.user_id !== a || !bc(r.profile_bindings, 1e3) || !kp(r.active_entitlement_role_ids, 1e3) || typeof r.sessions_will_be_revoked != "boolean" || typeof r.business_facts_preserved != "boolean") && Ct(), { profileBindingCount: r.profile_bindings.length, activeRoleCount: r.active_entitlement_role_ids.length, sessionsWillBeRevoked: r.sessions_will_be_revoked, businessFactsPreserved: r.business_facts_preserved };
  }
  async setStatus(a, r) {
    await zo(await this.request(`${wn(a)}/${r === "active" ? "enable" : "disable"}`, { method: "POST", headers: Hc("service_account_status") }));
  }
  async credentials(a) {
    const r = await ze(await this.request(`${wn(a)}/credentials`, { method: "GET" }), 524288);
    return (!Array.isArray(r) || r.length > 256) && Ct(), r.map(w0);
  }
  async createCredential(a, r) {
    const o = await ze(await this.request(`${wn(a)}/credentials`, {
      method: "POST",
      headers: ep("service_credential_create"),
      body: JSON.stringify({ application_key: a, label: r.label.trim(), audiences: r.audiences, grants: r.grants, expires_at: r.expiresAt })
    }), 131072);
    return Rx(o);
  }
  async rotateCredential(a, r) {
    const o = await ze(await this.request(`${wn(a)}/credentials/${kc(r)}/rotate`, { method: "POST", headers: Hc("service_credential_rotate") }), 131072);
    return Rx(o);
  }
  async revokeCredential(a, r) {
    await zo(await this.request(`${wn(a)}/credentials/${kc(r)}`, { method: "DELETE", headers: Hc("service_credential_revoke") }));
  }
  async roleAssignments(a) {
    const r = await this.request(`${wn(a)}/role-assignments`, { method: "GET" }), o = await ze(r, 512 * 1024), d = r.headers.get("X-Resource-Hash");
    return (!d || d !== "empty" && !j0.test(d) || !Array.isArray(o) || o.length > 1e3) && Ct(), { items: o.map((f) => G2(f, a)), schemaHash: d };
  }
  async assignableRoles(a) {
    const r = await ze(await this.request(`${wn(a)}/assignable-roles`, { method: "GET" }), 1048576);
    return (!Array.isArray(r) || r.length > 1e3) && Ct(), r.map(K2);
  }
  async assignRole(a, r) {
    const o = await this.request(`${wn(a)}/role-assignments`, {
      method: "POST",
      headers: V2(r.schemaHash),
      body: JSON.stringify({ role_id: r.roleId, grant_reason: r.reason.trim(), ...r.validUntil ? { valid_until: r.validUntil } : {} })
    });
    await ze(o, 128 * 1024);
  }
  async revokeRole(a, r, o) {
    await zo(await this.request(`${wn(a)}/role-assignments/${kc(r)}`, {
      method: "DELETE",
      headers: ep("service_role_revoke"),
      body: JSON.stringify({ reason: o.trim() })
    }));
  }
  async effectiveAccess(a) {
    const r = await ze(await this.request(`${wn(a)}/effective-access`, { method: "GET" }), 2097152);
    (!zn(r) || !Zc(r, ["user_id", "known", "authorization_revision", "org_id", "support_org_id", "support_org_scope_ids", "organization_path", "business_profiles", "role_assignments", "role_keys", "permission_set_keys", "permission_set_group_keys", "guardrail_keys", "permissions", "data_access", "field_access", "reference_permissions", "export_rules", "menus"]) || r.user_id !== a || r.known !== !0 || !kp(r.role_keys, 2e3) || !bc(r.permissions, 1e4) || !bc(r.data_access, 1e4) || !bc(r.field_access, 1e4)) && Ct();
    const o = r.permissions.map((d) => ((!zn(d) || !Nn(d.key)) && Ct(), d.key));
    return r.authorization_revision !== void 0 && !el(r.authorization_revision, 1, 256) && Ct(), { ...typeof r.authorization_revision == "string" ? { authorizationRevision: r.authorization_revision } : {}, roleKeys: r.role_keys, permissionKeys: o, dataAccessCount: r.data_access.length, fieldAccessCount: r.field_access.length };
  }
  request(a, r) {
    return this.host.request({ audience: We, path: a, init: { ...r, headers: r.headers ?? { Accept: "application/json" } } });
  }
}
function wn(n) {
  return `${Np}/${kc(n)}`;
}
function kc(n) {
  if (!C0.test(n)) throw new ve(400, "invalid_request");
  return encodeURIComponent(n);
}
function ep(n, a) {
  const r = Hc(n);
  return r.set("Content-Type", "application/json"), r;
}
function Hc(n) {
  return new Headers({ Accept: "application/json", "Idempotency-Key": `praxis-identity_${n}_${crypto.randomUUID()}` });
}
function V2(n) {
  if (n !== "empty" && !j0.test(n)) throw new ve(400, "invalid_request");
  const a = `service_role_${crypto.randomUUID()}`;
  return new Headers({ Accept: "application/json", "Content-Type": "application/json", "Builder-Task-ID": `praxis-identity.${a}`, "Idempotency-Key": a, "Expected-Schema-Hash": n });
}
function q2(n) {
  return (!zn(n) || !(Mo(n, ["items", "page_size", "total", "has_next"]) || Mo(n, ["items", "page_size", "total", "has_next", "next_id"])) || !Array.isArray(n.items) || n.items.length > 100 || !X2(n.page_size, 1, 100) || !Y2(n.total) || n.total < n.items.length || typeof n.has_next != "boolean") && Ct(), (n.has_next && !Nn(n.next_id) || !n.has_next && n.next_id !== void 0) && Ct(), { items: n.items.map(Op), total: n.total, hasNext: n.has_next, ...typeof n.next_id == "string" ? { nextCursor: n.next_id } : {} };
}
function Op(n) {
  return (!zn(n) || !wx.every((a) => Object.prototype.hasOwnProperty.call(n, a)) || !Zc(n, [...wx, ...B2]) || !Mp(n.id) || !Nn(n.user_id) || !el(n.name, 1, 256) || !$2(n.email) || n.account_type !== "service" && n.account_type !== "automation" || !el(n.reporting_path, 1, 2048) || n.status !== "active" && n.status !== "disabled" || !Mp(n.version)) && Ct(), n.org_id !== void 0 && !Nn(n.org_id) && Ct(), { databaseId: n.id, userId: n.user_id, name: n.name, email: n.email, accountType: n.account_type, ...typeof n.org_id == "string" ? { organizationId: n.org_id } : {}, status: n.status, version: n.version, createdAtMillis: ar(n.created_at), updatedAtMillis: ar(n.updated_at) };
}
function w0(n) {
  (!zn(n) || !Zc(n, ["credential_id", "user_id", "application_key", "label", "audiences", "grants", "expires_at", "status", "last_used_at", "created_at", "updated_at"]) || !Nn(n.credential_id) || !Nn(n.user_id) || n.application_key !== n.user_id || !el(n.label, 1, 120) || !kp(n.audiences, 16) || n.audiences.length < 1 || !Array.isArray(n.grants) || n.grants.length < 1 || n.grants.length > 64 || n.status !== "active" && n.status !== "revoked") && Ct();
  const a = n.grants.map(F2);
  return { credentialId: n.credential_id, userId: n.user_id, applicationKey: n.application_key, label: n.label, audiences: n.audiences, grants: a, expiresAtMillis: ar(n.expires_at), status: n.status, ...n.last_used_at === void 0 ? {} : { lastUsedAtMillis: ar(n.last_used_at) }, createdAtMillis: ar(n.created_at), updatedAtMillis: ar(n.updated_at) };
}
function Rx(n) {
  (!zn(n) || typeof n.token != "string" || n.token.length < 16 || n.token.length > 1024 || /[\u0000\r\n]/.test(n.token)) && Ct();
  const a = n.token;
  return { ...w0(Object.fromEntries(Object.entries(n).filter(([o]) => o !== "token"))), token: a };
}
function F2(n) {
  return (!zn(n) || !Mo(n, ["resource", "action"]) || !Nn(n.resource) || !Nn(n.action)) && Ct(), { resource: n.resource, action: n.action };
}
function G2(n, a) {
  const r = ["user_id", "role_id", "binding_key", "profile_id", "source", "status", "valid_from", "valid_until", "granted_by", "grant_reason", "revoked_by", "revoked_at", "revoke_reason", "created_at", "updated_at", "expires_at"];
  (!zn(n) || !Zc(n, r) || n.user_id !== a || !Nn(n.role_id)) && Ct();
  for (const o of r.filter((d) => d !== "user_id" && d !== "role_id")) n[o] !== void 0 && !el(n[o], 1, 2048) && Ct();
  return { userId: a, roleId: n.role_id, ...typeof n.status == "string" ? { status: n.status } : {}, ...typeof n.source == "string" ? { source: n.source } : {}, ...typeof n.valid_until == "string" ? { validUntil: n.valid_until } : {}, ...typeof n.expires_at == "string" ? { expiresAt: n.expires_at } : {}, ...typeof n.grant_reason == "string" ? { grantReason: n.grant_reason } : {} };
}
function K2(n) {
  return (!zn(n) || !Mo(n, ["id", "role_id", "scope_type", "source_owner", "key", "label", "description", "definition", "status"]) || !Mp(n.id) || !Nn(n.role_id) || !Nn(n.key) || !el(n.label, 1, 256) || typeof n.description != "string" || n.description.length > 2048 || !zn(n.definition) || !el(n.status, 1, 64)) && Ct(), { roleId: n.role_id, key: n.key, label: n.label, description: n.description, status: n.status };
}
function ar(n) {
  (typeof n != "string" || n.length < 1 || n.length > 64) && Ct();
  const a = Date.parse(n);
  return Number.isFinite(a) || Ct(), a;
}
function $2(n) {
  return typeof n == "string" && n.length >= 3 && n.length <= 320 && /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(n);
}
function Nn(n) {
  return typeof n == "string" && C0.test(n);
}
function el(n, a, r) {
  return typeof n == "string" && n.length >= a && n.length <= r && !/[\u0000\r\n<>]/.test(n);
}
function Mp(n) {
  return typeof n == "number" && Number.isSafeInteger(n) && n > 0;
}
function Y2(n) {
  return typeof n == "number" && Number.isSafeInteger(n) && n >= 0;
}
function X2(n, a, r) {
  return typeof n == "number" && Number.isSafeInteger(n) && n >= a && n <= r;
}
function bc(n, a) {
  return Array.isArray(n) && n.length <= a && n.every(zn);
}
function kp(n, a) {
  return Array.isArray(n) && n.length <= a && n.every(Nn);
}
function Mo(n, a) {
  return Object.keys(n).length === a.length && a.every((r) => Object.prototype.hasOwnProperty.call(n, r));
}
function Zc(n, a) {
  return Object.keys(n).every((r) => a.includes(r));
}
function zn(n) {
  return typeof n == "object" && n !== null && !Array.isArray(n);
}
function Ct() {
  throw new ve(502, "invalid_response");
}
const tp = { credentials: [], assignments: [], roles: [] };
function Z2({ host: n }) {
  const a = y.useMemo(() => yr(n.locale), [n.locale]), r = y.useMemo(() => new P2(n), [n]), o = y.useMemo(() => new lg(n), [n]), d = n.hasCapability(Jt.search), f = n.hasCapability(Jt.create) && n.hasCapability(ir.read), g = n.hasCapability(Jt.credentialList), h = n.hasCapability(Jt.credentialCreate), m = n.hasCapability(Jt.credentialRotate), b = n.hasCapability(Jt.credentialRevoke), _ = n.hasCapability(Jt.roleList), x = n.hasCapability(Jt.roleAssign) && n.hasCapability(Jt.roleAssignable), j = n.hasCapability(Jt.roleRevoke), E = n.hasCapability(Jt.effectiveAccess), N = n.hasCapability(Jt.disable) && n.hasCapability(Jt.disableImpact), w = n.hasCapability(Jt.enable), [k, T] = y.useState("loading"), [I, M] = y.useState(), [W, A] = y.useState(), [V, P] = y.useState({ items: [], total: 0, hasNext: !1 }), [K, le] = y.useState("service"), [fe, he] = y.useState("all"), [se, we] = y.useState(""), [De, Re] = y.useState(""), [J, q] = y.useState(), [ee, ce] = y.useState([]), [pe, Ne] = y.useState(0), [He, et] = y.useState([]), [S, B] = y.useState(), [X, ae] = y.useState(tp), [ge, Se] = y.useState(!1), [Ee, Q] = y.useState(!1), [oe, Ze] = y.useState(!1), [Tt, Z] = y.useState(!1), [xe, te] = y.useState(), [ie, tt] = y.useState(), [Ut, Bt] = y.useState(), [Fn, On] = y.useState(), [ne, Oe] = y.useState(), [pt, en] = y.useState(), al = y.useRef(0);
  y.useEffect(() => {
    const Y = ++al.current, Pe = new AbortController();
    return M(void 0), d ? (T("loading"), r.list({ type: K, after: J, search: De, ...fe === "all" ? {} : { status: fe } }, Pe.signal).then((mn) => {
      Y === al.current && !Pe.signal.aborted && (P(mn), T("ready"));
    }).catch((mn) => {
      if (Y !== al.current || Pe.signal.aborted) return;
      const wa = ai(mn);
      M(wa), T(wa.status === 403 ? "denied" : "error");
    }), () => Pe.abort()) : (T("denied"), P({ items: [], total: 0, hasNext: !1 }), () => Pe.abort());
  }, [K, r, J, d, pe, De, fe]), y.useEffect(() => {
    if (!f) {
      et([]);
      return;
    }
    const Y = new AbortController();
    return o.list(Y.signal).then((Pe) => et(Pe.filter((mn) => mn.status === "active"))).catch(() => {
      Y.signal.aborted || et([]);
    }), () => Y.abort();
  }, [f, o]), y.useEffect(() => {
    if (!S) {
      ae(tp);
      return;
    }
    let Y = !1;
    Se(!0);
    const Pe = g ? r.credentials(S.userId) : Promise.resolve([]), mn = _ ? r.roleAssignments(S.userId) : Promise.resolve({ items: [], schemaHash: void 0 }), wa = x ? r.assignableRoles(S.userId) : Promise.resolve([]), rl = E ? r.effectiveAccess(S.userId) : Promise.resolve(void 0);
    return Promise.all([Pe, mn, wa, rl]).then(([jr, ol, eu, Lo]) => {
      Y || ae({ credentials: jr, assignments: ol.items, roles: eu, ...ol.schemaHash ? { schemaHash: ol.schemaHash } : {}, ...Lo ? { effective: Lo } : {} });
    }).catch((jr) => {
      Y || ae({ ...tp, error: ai(jr) });
    }).finally(() => {
      Y || Se(!1);
    }), () => {
      Y = !0;
    };
  }, [r, x, g, E, _, pe, S]);
  const gn = y.useMemo(() => new Map(He.map((Y) => [Y.organizationUnitId, Y.name])), [He]), xr = y.useMemo(() => [
    { accessorKey: "name", header: a.text("serviceAccount"), cell: ({ row: Y }) => /* @__PURE__ */ s.jsxs("span", { className: "pi-member-name", children: [
      /* @__PURE__ */ s.jsx("i", { children: /* @__PURE__ */ s.jsx(R1, { size: 15 }) }),
      /* @__PURE__ */ s.jsxs("span", { children: [
        /* @__PURE__ */ s.jsx("strong", { children: Y.original.name }),
        /* @__PURE__ */ s.jsx("small", { children: Y.original.email })
      ] })
    ] }) },
    { accessorKey: "accountType", header: a.text("serviceAccountType"), cell: ({ row: Y }) => a.text(Y.original.accountType === "service" ? "serviceAccountTypeService" : "serviceAccountTypeAutomation") },
    { id: "organization", header: a.text("memberOrganization"), cell: ({ row: Y }) => Y.original.organizationId ? gn.get(Y.original.organizationId) ?? Y.original.organizationId : a.text("notAssigned") },
    { accessorKey: "status", header: a.text("status"), cell: ({ row: Y }) => /* @__PURE__ */ s.jsx(Ex, { status: Y.original.status, i18n: a }) },
    { accessorKey: "updatedAtMillis", header: a.text("updated"), cell: ({ getValue: Y }) => /* @__PURE__ */ s.jsx("span", { className: "pi-date", children: a.date(Number(Y())) }) },
    { id: "actions", header: () => /* @__PURE__ */ s.jsx("span", { className: "pi-sr-only", children: a.text("actions") }), cell: ({ row: Y }) => /* @__PURE__ */ s.jsx($, { variant: "ghost", className: "pi-row-action", "aria-label": a.text("serviceAccountDetails"), onClick: (Pe) => {
      Pe.stopPropagation(), B(Y.original);
    }, children: /* @__PURE__ */ s.jsx(fr, { size: 18 }) }) }
  ], [a, gn]), ll = ur({ data: V.items, columns: xr, getCoreRowModel: cr() }), br = () => Ne((Y) => Y + 1), Sr = () => {
    q(void 0), ce([]), br();
  }, _r = (Y) => {
    Y.preventDefault(), Re(se.trim()), q(void 0), ce([]);
  }, Ca = (Y) => {
    le(Y), q(void 0), ce([]), B(void 0);
  }, Cr = async () => {
    if (ie)
      try {
        await r.setStatus(ie.account.userId, ie.next), en(a.text(ie.next === "active" ? "serviceAccountEnabled" : "serviceAccountDisabled")), B(void 0), tt(void 0), Sr();
      } catch (Y) {
        A(ai(Y)), tt(void 0);
      }
  }, Wc = async (Y) => {
    const Pe = Y.status === "active" ? "disabled" : "active";
    if (Pe === "active") {
      tt({ account: Y, next: Pe });
      return;
    }
    try {
      tt({ account: Y, next: Pe, impact: await r.disableImpact(Y.userId) });
    } catch (mn) {
      A(ai(mn));
    }
  }, ja = () => {
    br(), en(a.text("serviceAccountUpdated"));
  };
  return /* @__PURE__ */ s.jsxs("main", { className: "pi-page", lang: a.locale, children: [
    /* @__PURE__ */ s.jsxs("header", { className: "pi-page-header", children: [
      /* @__PURE__ */ s.jsxs("div", { children: [
        /* @__PURE__ */ s.jsx("p", { className: "pi-eyebrow", children: "Praxis Identity" }),
        /* @__PURE__ */ s.jsx("h1", { children: a.text("serviceAccountsTitle") }),
        /* @__PURE__ */ s.jsx("p", { className: "pi-page-description", children: a.text("serviceAccountsDescription") })
      ] }),
      /* @__PURE__ */ s.jsxs($, { variant: "primary", disabled: !f || He.length === 0, onClick: () => Q(!0), children: [
        /* @__PURE__ */ s.jsx(oi, { size: 17 }),
        a.text("createServiceAccount")
      ] })
    ] }),
    /* @__PURE__ */ s.jsxs("section", { className: "pi-authority", children: [
      /* @__PURE__ */ s.jsx(Tn, { size: 19 }),
      /* @__PURE__ */ s.jsxs("div", { children: [
        /* @__PURE__ */ s.jsx("h2", { children: a.text("serviceAccountAuthorityTitle") }),
        /* @__PURE__ */ s.jsx("p", { children: a.text("serviceAccountAuthorityBody") })
      ] }),
      /* @__PURE__ */ s.jsxs("span", { className: "pi-read-only", children: [
        /* @__PURE__ */ s.jsx(pr, { size: 14 }),
        a.text("noHumanPassword")
      ] })
    ] }),
    pt ? /* @__PURE__ */ s.jsxs("div", { className: "pi-notice pi-notice--success", role: "status", children: [
      /* @__PURE__ */ s.jsx(dr, { size: 18 }),
      pt,
      /* @__PURE__ */ s.jsx("button", { onClick: () => en(void 0), "aria-label": a.text("close"), children: "×" })
    ] }) : null,
    W ? /* @__PURE__ */ s.jsxs("div", { className: "pi-inline-error pi-page-error", role: "alert", children: [
      /* @__PURE__ */ s.jsx(ct, { size: 17 }),
      Ja(W, a)
    ] }) : null,
    /* @__PURE__ */ s.jsxs("section", { className: "pi-workspace", children: [
      /* @__PURE__ */ s.jsxs("div", { className: "pi-account-tabs", role: "tablist", "aria-label": a.text("serviceAccountType"), children: [
        /* @__PURE__ */ s.jsx("button", { role: "tab", "aria-selected": K === "service", onClick: () => Ca("service"), children: a.text("serviceAccountTypeService") }),
        /* @__PURE__ */ s.jsx("button", { role: "tab", "aria-selected": K === "automation", onClick: () => Ca("automation"), children: a.text("serviceAccountTypeAutomation") })
      ] }),
      /* @__PURE__ */ s.jsxs("div", { className: "pi-toolbar", children: [
        /* @__PURE__ */ s.jsxs("form", { className: "pi-search", onSubmit: _r, children: [
          /* @__PURE__ */ s.jsx(mr, { size: 16 }),
          /* @__PURE__ */ s.jsx("input", { value: se, maxLength: 256, onChange: (Y) => we(Y.target.value), placeholder: a.text("serviceAccountSearchPlaceholder"), "aria-label": a.text("serviceAccountSearchLabel") })
        ] }),
        /* @__PURE__ */ s.jsxs("label", { className: "pi-filter", children: [
          /* @__PURE__ */ s.jsx("span", { children: a.text("status") }),
          /* @__PURE__ */ s.jsxs(ft, { value: fe, onChange: (Y) => {
            he(Y.target.value), q(void 0), ce([]);
          }, children: [
            /* @__PURE__ */ s.jsx("option", { value: "all", children: a.text("allStatuses") }),
            /* @__PURE__ */ s.jsx("option", { value: "active", children: a.text("active") }),
            /* @__PURE__ */ s.jsx("option", { value: "disabled", children: a.text("memberDisabledStatus") })
          ] })
        ] }),
        /* @__PURE__ */ s.jsx("span", { className: "pi-current-page", children: a.text("serviceAccountCount", { visible: V.items.length, total: V.total }) }),
        /* @__PURE__ */ s.jsxs($, { variant: "ghost", onClick: br, children: [
          /* @__PURE__ */ s.jsx(gr, { size: 16 }),
          a.text("refresh")
        ] })
      ] }),
      /* @__PURE__ */ s.jsxs("div", { className: "pi-table-region", "aria-busy": k === "loading", children: [
        k === "loading" ? /* @__PURE__ */ s.jsx(Ro, { title: a.text("serviceAccountsLoading") }) : null,
        k === "denied" ? /* @__PURE__ */ s.jsx(Ro, { title: a.text("serviceAccountsForbidden"), danger: !0 }) : null,
        k === "error" ? /* @__PURE__ */ s.jsx(Ro, { title: Ja(I, a), danger: !0 }) : null,
        k === "ready" && V.items.length === 0 ? /* @__PURE__ */ s.jsx(Ro, { title: De || fe !== "all" ? a.text("serviceAccountNoMatchesTitle") : a.text("serviceAccountEmptyTitle"), body: De || fe !== "all" ? a.text("serviceAccountNoMatchesBody") : a.text("serviceAccountEmptyBody") }) : null,
        k === "ready" && V.items.length > 0 ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
          /* @__PURE__ */ s.jsxs("table", { className: "pi-table", children: [
            /* @__PURE__ */ s.jsx("thead", { children: ll.getHeaderGroups().map((Y) => /* @__PURE__ */ s.jsx("tr", { children: Y.headers.map((Pe) => /* @__PURE__ */ s.jsx("th", { children: Dn(Pe.column.columnDef.header, Pe.getContext()) }, Pe.id)) }, Y.id)) }),
            /* @__PURE__ */ s.jsx("tbody", { children: ll.getRowModel().rows.map((Y) => /* @__PURE__ */ s.jsx("tr", { tabIndex: 0, onClick: () => B(Y.original), onKeyDown: (Pe) => {
              Pe.key === "Enter" && B(Y.original);
            }, children: Y.getVisibleCells().map((Pe) => /* @__PURE__ */ s.jsx("td", { children: Dn(Pe.column.columnDef.cell, Pe.getContext()) }, Pe.id)) }, Y.id)) })
          ] }),
          /* @__PURE__ */ s.jsx("div", { className: "pi-card-list", children: V.items.map((Y) => /* @__PURE__ */ s.jsxs("button", { className: "pi-account-card", onClick: () => B(Y), children: [
            /* @__PURE__ */ s.jsxs("span", { children: [
              /* @__PURE__ */ s.jsx("strong", { children: Y.name }),
              /* @__PURE__ */ s.jsx("small", { children: Y.email })
            ] }),
            /* @__PURE__ */ s.jsx(Ex, { status: Y.status, i18n: a })
          ] }, Y.userId)) })
        ] }) : null
      ] }),
      /* @__PURE__ */ s.jsxs("div", { className: "pi-pagination", children: [
        /* @__PURE__ */ s.jsxs($, { variant: "ghost", disabled: ee.length === 0, onClick: () => {
          const Y = [...ee];
          q(Y.pop()), ce(Y);
        }, children: [
          /* @__PURE__ */ s.jsx(Vc, { size: 16 }),
          a.text("previousPage")
        ] }),
        /* @__PURE__ */ s.jsxs($, { variant: "ghost", disabled: !V.hasNext || !V.nextCursor, onClick: () => {
          ce((Y) => [...Y, J]), q(V.nextCursor);
        }, children: [
          /* @__PURE__ */ s.jsx(qc, { size: 16 }),
          a.text("nextPage")
        ] })
      ] })
    ] }),
    /* @__PURE__ */ s.jsx(xt, { open: S !== void 0, onOpenChange: (Y) => {
      Y || B(void 0);
    }, children: /* @__PURE__ */ s.jsx(bt, { kind: "drawer", title: (S == null ? void 0 : S.name) ?? a.text("serviceAccountDetails"), description: S == null ? void 0 : S.email, closeLabel: a.text("close"), children: S ? /* @__PURE__ */ s.jsxs("div", { className: "pi-service-drawer", children: [
      /* @__PURE__ */ s.jsxs("section", { className: "pi-detail-section", children: [
        /* @__PURE__ */ s.jsxs("div", { className: "pi-detail-grid", children: [
          /* @__PURE__ */ s.jsx(Sc, { label: a.text("serviceAccountIdentifier"), value: S.userId }),
          /* @__PURE__ */ s.jsx(Sc, { label: a.text("serviceAccountType"), value: a.text(S.accountType === "service" ? "serviceAccountTypeService" : "serviceAccountTypeAutomation") }),
          /* @__PURE__ */ s.jsx(Sc, { label: a.text("memberOrganization"), value: S.organizationId ? gn.get(S.organizationId) ?? S.organizationId : a.text("notAssigned") }),
          /* @__PURE__ */ s.jsx(Sc, { label: a.text("status"), value: a.text(S.status === "active" ? "active" : "memberDisabledStatus") })
        ] }),
        /* @__PURE__ */ s.jsx("div", { className: "pi-dialog-actions", children: /* @__PURE__ */ s.jsx($, { variant: S.status === "active" ? "danger" : "secondary", disabled: S.status === "active" ? !N : !w, onClick: () => void Wc(S), children: a.text(S.status === "active" ? "disableServiceAccount" : "enableServiceAccount") }) })
      ] }),
      ge ? /* @__PURE__ */ s.jsx(Ro, { title: a.text("serviceAccountDetailsLoading") }) : X.error ? /* @__PURE__ */ s.jsxs("div", { className: "pi-inline-error", children: [
        /* @__PURE__ */ s.jsx(ct, { size: 16 }),
        Ja(X.error, a)
      ] }) : /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
        /* @__PURE__ */ s.jsxs("section", { className: "pi-detail-section", children: [
          /* @__PURE__ */ s.jsxs("div", { className: "pi-section-heading", children: [
            /* @__PURE__ */ s.jsxs("div", { children: [
              /* @__PURE__ */ s.jsx("h3", { children: a.text("serviceCredentials") }),
              /* @__PURE__ */ s.jsx("p", { children: a.text("serviceCredentialHelp") })
            ] }),
            /* @__PURE__ */ s.jsxs($, { disabled: !h || S.status !== "active", onClick: () => Ze(!0), children: [
              /* @__PURE__ */ s.jsx(oi, { size: 15 }),
              a.text("issueCredential")
            ] })
          ] }),
          X.credentials.length === 0 ? /* @__PURE__ */ s.jsx("p", { className: "pi-muted", children: a.text("noServiceCredentials") }) : /* @__PURE__ */ s.jsx("div", { className: "pi-credential-list", children: X.credentials.map((Y) => /* @__PURE__ */ s.jsx(nR, { value: Y, i18n: a, onRotate: m && Y.status === "active" ? () => Bt(Y) : void 0, onRevoke: b && Y.status === "active" ? () => On(Y) : void 0 }, Y.credentialId)) })
        ] }),
        /* @__PURE__ */ s.jsxs("section", { className: "pi-detail-section", children: [
          /* @__PURE__ */ s.jsxs("div", { className: "pi-section-heading", children: [
            /* @__PURE__ */ s.jsxs("div", { children: [
              /* @__PURE__ */ s.jsx("h3", { children: a.text("serviceRoles") }),
              /* @__PURE__ */ s.jsx("p", { children: a.text("serviceRolesHelp") })
            ] }),
            /* @__PURE__ */ s.jsxs($, { disabled: !x || !X.schemaHash || S.status !== "active", onClick: () => Z(!0), children: [
              /* @__PURE__ */ s.jsx(oi, { size: 15 }),
              a.text("assignRole")
            ] })
          ] }),
          X.assignments.length === 0 ? /* @__PURE__ */ s.jsx("p", { className: "pi-muted", children: a.text("noServiceRoles") }) : /* @__PURE__ */ s.jsx("div", { className: "pi-role-chip-list", children: X.assignments.map((Y) => /* @__PURE__ */ s.jsxs("span", { className: "pi-role-chip", children: [
            /* @__PURE__ */ s.jsxs("span", { children: [
              /* @__PURE__ */ s.jsx("strong", { children: Y.roleId }),
              /* @__PURE__ */ s.jsx("small", { children: Y.status ?? a.text("active") })
            ] }),
            j ? /* @__PURE__ */ s.jsx("button", { "aria-label": a.text("revokeRole"), onClick: () => Oe(Y), children: /* @__PURE__ */ s.jsx(Fc, { size: 14 }) }) : null
          ] }, Y.roleId)) })
        ] }),
        /* @__PURE__ */ s.jsxs("section", { className: "pi-detail-section", children: [
          /* @__PURE__ */ s.jsx("h3", { children: a.text("effectiveAccess") }),
          X.effective ? /* @__PURE__ */ s.jsxs("div", { className: "pi-effective-summary", children: [
            /* @__PURE__ */ s.jsx("span", { children: a.text("effectiveRoleCount", { count: X.effective.roleKeys.length }) }),
            /* @__PURE__ */ s.jsx("span", { children: a.text("effectivePermissionCount", { count: X.effective.permissionKeys.length }) }),
            /* @__PURE__ */ s.jsx("span", { children: a.text("effectiveFieldCount", { count: X.effective.fieldAccessCount }) }),
            X.effective.authorizationRevision ? /* @__PURE__ */ s.jsx("code", { children: X.effective.authorizationRevision }) : null
          ] }) : /* @__PURE__ */ s.jsx("p", { className: "pi-muted", children: a.text("effectiveAccessUnavailable") })
        ] })
      ] })
    ] }) : null }) }),
    /* @__PURE__ */ s.jsx(Q2, { open: Ee, onOpenChange: Q, i18n: a, organizations: He, type: K, onSave: async (Y) => {
      const Pe = await r.create(Y);
      Q(!1), Ca(Pe.accountType), en(a.text("serviceAccountCreated")), Sr(), B(Pe);
    } }),
    S ? /* @__PURE__ */ s.jsx(J2, { open: oe, onOpenChange: Ze, account: S, i18n: a, onSave: async (Y) => {
      const Pe = await r.createCredential(S.userId, Y);
      Ze(!1), te(Pe), ja();
    } }) : null,
    S ? /* @__PURE__ */ s.jsx(W2, { open: Tt, onOpenChange: Z, roles: X.roles.filter((Y) => !X.assignments.some((Pe) => Pe.roleId === Y.roleId)), schemaHash: X.schemaHash, i18n: a, onSave: async (Y) => {
      await r.assignRole(S.userId, Y), Z(!1), ja();
    } }) : null,
    /* @__PURE__ */ s.jsx(eR, { value: xe, open: xe !== void 0, onClose: () => te(void 0), i18n: a }),
    /* @__PURE__ */ s.jsx(np, { open: ie !== void 0, title: a.text((ie == null ? void 0 : ie.next) === "active" ? "enableServiceAccountTitle" : "disableServiceAccountTitle"), description: (ie == null ? void 0 : ie.next) === "active" ? a.text("enableServiceAccountDescription") : a.text("disableServiceAccountDescription"), detail: ie != null && ie.impact ? a.text("disableServiceAccountImpact", { sessions: iR(ie.impact.sessionsWillBeRevoked, a), roles: ie.impact.activeRoleCount, profiles: ie.impact.profileBindingCount }) : void 0, action: a.text((ie == null ? void 0 : ie.next) === "active" ? "enableServiceAccount" : "disableServiceAccount"), danger: (ie == null ? void 0 : ie.next) !== "active", onCancel: () => tt(void 0), onConfirm: () => void Cr(), i18n: a }),
    /* @__PURE__ */ s.jsx(np, { open: Ut !== void 0, title: a.text("rotateCredentialTitle"), description: a.text("rotateCredentialDescription"), action: a.text("rotateCredential"), danger: !0, onCancel: () => Bt(void 0), onConfirm: () => {
      !S || !Ut || r.rotateCredential(S.userId, Ut.credentialId).then((Y) => {
        Bt(void 0), te(Y), ja();
      }).catch((Y) => {
        Bt(void 0), A(ai(Y));
      });
    }, i18n: a }),
    /* @__PURE__ */ s.jsx(np, { open: Fn !== void 0, title: a.text("revokeCredentialTitle"), description: a.text("revokeCredentialDescription"), action: a.text("revokeCredential"), danger: !0, onCancel: () => On(void 0), onConfirm: () => {
      !S || !Fn || r.revokeCredential(S.userId, Fn.credentialId).then(() => {
        On(void 0), ja();
      }).catch((Y) => {
        On(void 0), A(ai(Y));
      });
    }, i18n: a }),
    S ? /* @__PURE__ */ s.jsx(tR, { value: ne, open: ne !== void 0, i18n: a, onCancel: () => Oe(void 0), onConfirm: async (Y) => {
      ne && (await r.revokeRole(S.userId, ne.roleId, Y), Oe(void 0), ja());
    } }) : null
  ] });
}
function Q2({ open: n, onOpenChange: a, organizations: r, type: o, i18n: d, onSave: f }) {
  const [g, h] = y.useState(""), [m, b] = y.useState(""), [_, x] = y.useState(o), [j, E] = y.useState(""), [N, w] = y.useState(!1), [k, T] = y.useState("");
  y.useEffect(() => {
    var M;
    n && (h(""), b(""), x(o), E(((M = r[0]) == null ? void 0 : M.organizationUnitId) ?? ""), T(""));
  }, [n, r, o]);
  const I = async (M) => {
    if (M.preventDefault(), !Qc(g, 1, 256) || !/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(m) || !j) {
      T(d.text("invalidServiceAccountForm"));
      return;
    }
    w(!0);
    try {
      await f({ name: g.trim(), email: m.trim(), accountType: _, organizationId: j });
    } catch (W) {
      T(Ja(ai(W), d));
    } finally {
      w(!1);
    }
  };
  return /* @__PURE__ */ s.jsx(xt, { open: n, onOpenChange: a, children: /* @__PURE__ */ s.jsx(bt, { title: d.text("createServiceAccountTitle"), description: d.text("createServiceAccountDescription"), closeLabel: d.text("close"), children: /* @__PURE__ */ s.jsxs("form", { className: "pi-form", onSubmit: (M) => void I(M), children: [
    /* @__PURE__ */ s.jsx(ye, { label: d.text("serviceAccountName"), htmlFor: "service-name", children: /* @__PURE__ */ s.jsx(ke, { id: "service-name", value: g, maxLength: 256, onChange: (M) => h(M.target.value) }) }),
    /* @__PURE__ */ s.jsx(ye, { label: d.text("serviceAccountEmail"), htmlFor: "service-email", children: /* @__PURE__ */ s.jsx(ke, { id: "service-email", type: "email", value: m, maxLength: 320, onChange: (M) => b(M.target.value) }) }),
    /* @__PURE__ */ s.jsx(ye, { label: d.text("serviceAccountType"), htmlFor: "service-type", children: /* @__PURE__ */ s.jsxs(ft, { id: "service-type", value: _, onChange: (M) => x(M.target.value), children: [
      /* @__PURE__ */ s.jsx("option", { value: "service", children: d.text("serviceAccountTypeService") }),
      /* @__PURE__ */ s.jsx("option", { value: "automation", children: d.text("serviceAccountTypeAutomation") })
    ] }) }),
    /* @__PURE__ */ s.jsx(ye, { label: d.text("memberOrganization"), htmlFor: "service-org", children: /* @__PURE__ */ s.jsx(ft, { id: "service-org", value: j, onChange: (M) => E(M.target.value), children: r.map((M) => /* @__PURE__ */ s.jsx("option", { value: M.organizationUnitId, children: M.name }, M.organizationUnitId)) }) }),
    /* @__PURE__ */ s.jsxs("div", { className: "pi-warning", children: [
      /* @__PURE__ */ s.jsx(ct, { size: 16 }),
      /* @__PURE__ */ s.jsx("span", { children: d.text("serviceAccountNoPasswordWarning") })
    ] }),
    k ? /* @__PURE__ */ s.jsx("div", { className: "pi-inline-error", children: k }) : null,
    /* @__PURE__ */ s.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ s.jsx($, { type: "button", onClick: () => a(!1), children: d.text("cancel") }),
      /* @__PURE__ */ s.jsx($, { type: "submit", variant: "primary", disabled: N, children: N ? d.text("savingMember") : d.text("createServiceAccount") })
    ] })
  ] }) }) });
}
function J2({ open: n, onOpenChange: a, account: r, i18n: o, onSave: d }) {
  const [f, g] = y.useState(""), [h, m] = y.useState([""]), [b, _] = y.useState([{ resource: "", action: "" }]), [x, j] = y.useState(""), [E, N] = y.useState(""), [w, k] = y.useState(!1), T = Ax(new Date(Date.now() + 366 * 24 * 60 * 60 * 1e3));
  y.useEffect(() => {
    if (n) {
      const M = new Date(Date.now() + 7776e6);
      g(""), m([""]), _([{ resource: "", action: "" }]), j(Ax(M)), N("");
    }
  }, [n]);
  const I = async (M) => {
    M.preventDefault();
    const W = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/, A = h.map((le) => le.trim()), V = b.map((le) => ({ resource: le.resource.trim(), action: le.action.trim() })), P = new Date(x), K = Date.now();
    if (!Qc(f, 1, 120) || A.length < 1 || A.length > 16 || A.some((le) => !W.test(le)) || new Set(A).size !== A.length || V.length < 1 || V.length > 64 || V.some((le) => !W.test(le.resource) || !W.test(le.action)) || new Set(V.map((le) => `${le.resource}\0${le.action}`)).size !== V.length || !Number.isFinite(P.getTime()) || P.getTime() < K + 300 * 1e3 || P.getTime() > K + 366 * 24 * 60 * 60 * 1e3) {
      N(o.text("invalidServiceCredentialForm"));
      return;
    }
    k(!0);
    try {
      await d({ label: f.trim(), audiences: A, grants: V, expiresAt: P.toISOString() });
    } catch (le) {
      N(Ja(ai(le), o));
    } finally {
      k(!1);
    }
  };
  return /* @__PURE__ */ s.jsx(xt, { open: n, onOpenChange: a, children: /* @__PURE__ */ s.jsx(bt, { kind: "wide", title: o.text("issueCredentialTitle"), description: o.text("issueCredentialDescription"), closeLabel: o.text("close"), children: /* @__PURE__ */ s.jsxs("form", { className: "pi-form", onSubmit: (M) => void I(M), children: [
    /* @__PURE__ */ s.jsx(ye, { label: o.text("credentialLabel"), htmlFor: "credential-label", children: /* @__PURE__ */ s.jsx(ke, { id: "credential-label", value: f, maxLength: 120, onChange: (M) => g(M.target.value) }) }),
    /* @__PURE__ */ s.jsx(ye, { label: o.text("credentialApplication"), help: o.text("credentialApplicationHelp"), htmlFor: "credential-app", children: /* @__PURE__ */ s.jsx(ke, { id: "credential-app", value: r.userId, readOnly: !0 }) }),
    /* @__PURE__ */ s.jsxs("div", { className: "pi-structured-list", children: [
      /* @__PURE__ */ s.jsxs("div", { className: "pi-section-heading", children: [
        /* @__PURE__ */ s.jsx("strong", { children: o.text("credentialAudiences") }),
        /* @__PURE__ */ s.jsx($, { type: "button", disabled: h.length >= 16, onClick: () => m((M) => [...M, ""]), children: o.text("addAudience") })
      ] }),
      h.map((M, W) => /* @__PURE__ */ s.jsxs("div", { className: "pi-structured-row", children: [
        /* @__PURE__ */ s.jsx(ke, { "aria-label": `${o.text("credentialAudiences")} ${W + 1}`, value: M, maxLength: 128, onChange: (A) => m((V) => V.map((P, K) => K === W ? A.target.value : P)) }),
        /* @__PURE__ */ s.jsx($, { type: "button", variant: "ghost", disabled: h.length === 1, onClick: () => m((A) => A.filter((V, P) => P !== W)), children: "×" })
      ] }, W))
    ] }),
    /* @__PURE__ */ s.jsxs("div", { className: "pi-structured-list", children: [
      /* @__PURE__ */ s.jsxs("div", { className: "pi-section-heading", children: [
        /* @__PURE__ */ s.jsx("strong", { children: o.text("credentialGrants") }),
        /* @__PURE__ */ s.jsx($, { type: "button", disabled: b.length >= 64, onClick: () => _((M) => [...M, { resource: "", action: "" }]), children: o.text("addGrant") })
      ] }),
      b.map((M, W) => /* @__PURE__ */ s.jsxs("div", { className: "pi-structured-row pi-grant-row", children: [
        /* @__PURE__ */ s.jsx(ke, { "aria-label": o.text("grantResource"), placeholder: o.text("grantResource"), value: M.resource, maxLength: 128, onChange: (A) => _((V) => V.map((P, K) => K === W ? { ...P, resource: A.target.value } : P)) }),
        /* @__PURE__ */ s.jsx(ke, { "aria-label": o.text("grantAction"), placeholder: o.text("grantAction"), value: M.action, maxLength: 128, onChange: (A) => _((V) => V.map((P, K) => K === W ? { ...P, action: A.target.value } : P)) }),
        /* @__PURE__ */ s.jsx($, { type: "button", variant: "ghost", disabled: b.length === 1, onClick: () => _((A) => A.filter((V, P) => P !== W)), children: "×" })
      ] }, W))
    ] }),
    /* @__PURE__ */ s.jsx(ye, { label: o.text("credentialExpiry"), help: o.text("credentialExpiryHelp"), htmlFor: "credential-expiry", children: /* @__PURE__ */ s.jsx(ke, { id: "credential-expiry", type: "datetime-local", value: x, max: T, onChange: (M) => j(M.target.value) }) }),
    /* @__PURE__ */ s.jsxs("div", { className: "pi-warning", children: [
      /* @__PURE__ */ s.jsx(ct, { size: 16 }),
      /* @__PURE__ */ s.jsx("span", { children: o.text("credentialExactScopeWarning") })
    ] }),
    E ? /* @__PURE__ */ s.jsx("div", { className: "pi-inline-error", children: E }) : null,
    /* @__PURE__ */ s.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ s.jsx($, { type: "button", onClick: () => a(!1), children: o.text("cancel") }),
      /* @__PURE__ */ s.jsx($, { type: "submit", variant: "primary", disabled: w, children: w ? o.text("savingMember") : o.text("issueCredential") })
    ] })
  ] }) }) });
}
function W2({ open: n, onOpenChange: a, roles: r, schemaHash: o, i18n: d, onSave: f }) {
  const [g, h] = y.useState(""), [m, b] = y.useState(""), [_, x] = y.useState(""), [j, E] = y.useState(""), [N, w] = y.useState(!1);
  y.useEffect(() => {
    var T;
    n && (h(((T = r[0]) == null ? void 0 : T.roleId) ?? ""), b(""), x(""), E(""));
  }, [n, r]);
  const k = async (T) => {
    if (T.preventDefault(), !g || !o || !Qc(m, 3, 512)) {
      E(d.text("invalidServiceRoleForm"));
      return;
    }
    w(!0);
    try {
      await f({ roleId: g, reason: m.trim(), schemaHash: o, ..._ ? { validUntil: new Date(_).toISOString() } : {} });
    } catch (I) {
      E(Ja(ai(I), d));
    } finally {
      w(!1);
    }
  };
  return /* @__PURE__ */ s.jsx(xt, { open: n, onOpenChange: a, children: /* @__PURE__ */ s.jsx(bt, { title: d.text("assignRoleTitle"), description: d.text("assignRoleDescription"), closeLabel: d.text("close"), children: /* @__PURE__ */ s.jsxs("form", { className: "pi-form", onSubmit: (T) => void k(T), children: [
    /* @__PURE__ */ s.jsx(ye, { label: d.text("role"), htmlFor: "service-role", children: /* @__PURE__ */ s.jsx(ft, { id: "service-role", value: g, onChange: (T) => h(T.target.value), children: r.map((T) => /* @__PURE__ */ s.jsxs("option", { value: T.roleId, children: [
      T.label,
      " (",
      T.key,
      ")"
    ] }, T.roleId)) }) }),
    /* @__PURE__ */ s.jsx(ye, { label: d.text("roleValidUntil"), help: d.text("roleValidUntilHelp"), htmlFor: "service-role-until", children: /* @__PURE__ */ s.jsx(ke, { id: "service-role-until", type: "datetime-local", value: _, onChange: (T) => x(T.target.value) }) }),
    /* @__PURE__ */ s.jsx(ye, { label: d.text("businessReason"), htmlFor: "service-role-reason", children: /* @__PURE__ */ s.jsx(ke, { id: "service-role-reason", value: m, maxLength: 512, onChange: (T) => b(T.target.value) }) }),
    j ? /* @__PURE__ */ s.jsx("div", { className: "pi-inline-error", children: j }) : null,
    /* @__PURE__ */ s.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ s.jsx($, { type: "button", onClick: () => a(!1), children: d.text("cancel") }),
      /* @__PURE__ */ s.jsx($, { type: "submit", variant: "primary", disabled: N || r.length === 0, children: d.text("assignRole") })
    ] })
  ] }) }) });
}
function eR({ value: n, open: a, onClose: r, i18n: o }) {
  const [d, f] = y.useState(!1);
  return y.useEffect(() => {
    a || f(!1);
  }, [a]), /* @__PURE__ */ s.jsx(xt, { open: a, onOpenChange: (g) => {
    g || r();
  }, children: /* @__PURE__ */ s.jsxs(bt, { title: o.text("credentialSecretTitle"), description: o.text("credentialSecretDescription"), closeLabel: o.text("close"), children: [
    /* @__PURE__ */ s.jsxs("div", { className: "pi-secret-surface", children: [
      /* @__PURE__ */ s.jsx("code", { children: n == null ? void 0 : n.token }),
      /* @__PURE__ */ s.jsxs($, { onClick: () => {
        n && navigator.clipboard.writeText(n.token).then(() => f(!0));
      }, children: [
        /* @__PURE__ */ s.jsx(Zx, { size: 16 }),
        d ? o.text("copied") : o.text("copyCredential")
      ] })
    ] }),
    /* @__PURE__ */ s.jsxs("p", { className: "pi-warning", children: [
      /* @__PURE__ */ s.jsx(ct, { size: 16 }),
      o.text("credentialSecretLostWarning")
    ] }),
    /* @__PURE__ */ s.jsx("div", { className: "pi-dialog-actions", children: /* @__PURE__ */ s.jsx($, { variant: "primary", onClick: r, children: o.text("credentialSavedClose") }) })
  ] }) });
}
function tR({ value: n, open: a, onCancel: r, onConfirm: o, i18n: d }) {
  const [f, g] = y.useState(""), [h, m] = y.useState("");
  return y.useEffect(() => {
    a && (g(""), m(""));
  }, [a]), /* @__PURE__ */ s.jsx(ba, { open: a, children: /* @__PURE__ */ s.jsxs(_a, { title: d.text("revokeRoleTitle"), description: d.text("revokeRoleDescription", { role: (n == null ? void 0 : n.roleId) ?? "" }), children: [
    /* @__PURE__ */ s.jsx(ye, { label: d.text("businessReason"), htmlFor: "role-revoke-reason", children: /* @__PURE__ */ s.jsx(ke, { id: "role-revoke-reason", value: f, maxLength: 512, onChange: (b) => g(b.target.value) }) }),
    h ? /* @__PURE__ */ s.jsx("div", { className: "pi-inline-error", children: h }) : null,
    /* @__PURE__ */ s.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ s.jsx(Sa, { asChild: !0, children: /* @__PURE__ */ s.jsx($, { onClick: r, children: d.text("cancel") }) }),
      /* @__PURE__ */ s.jsx(nl, { asChild: !0, children: /* @__PURE__ */ s.jsx($, { variant: "danger", onClick: (b) => {
        if (b.preventDefault(), !Qc(f, 3, 512)) {
          m(d.text("invalidServiceRoleForm"));
          return;
        }
        o(f).catch((_) => m(Ja(ai(_), d)));
      }, children: d.text("revokeRole") }) })
    ] })
  ] }) });
}
function np({ open: n, title: a, description: r, detail: o, action: d, danger: f, onCancel: g, onConfirm: h, i18n: m }) {
  return /* @__PURE__ */ s.jsx(ba, { open: n, children: /* @__PURE__ */ s.jsxs(_a, { title: a, description: r, children: [
    o ? /* @__PURE__ */ s.jsx("p", { className: "pi-impact-summary", children: o }) : null,
    /* @__PURE__ */ s.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ s.jsx(Sa, { asChild: !0, children: /* @__PURE__ */ s.jsx($, { onClick: g, children: m.text("cancel") }) }),
      /* @__PURE__ */ s.jsx(nl, { asChild: !0, children: /* @__PURE__ */ s.jsx($, { variant: f ? "danger" : "primary", onClick: h, children: d }) })
    ] })
  ] }) });
}
function nR({ value: n, i18n: a, onRotate: r, onRevoke: o }) {
  const d = n.expiresAtMillis <= Date.now();
  return /* @__PURE__ */ s.jsxs("article", { className: "pi-credential-row", children: [
    /* @__PURE__ */ s.jsxs("div", { children: [
      /* @__PURE__ */ s.jsx("strong", { children: n.label }),
      /* @__PURE__ */ s.jsx("small", { children: n.credentialId })
    ] }),
    /* @__PURE__ */ s.jsxs("div", { className: "pi-credential-scope", children: [
      /* @__PURE__ */ s.jsx("span", { children: n.audiences.join(", ") }),
      /* @__PURE__ */ s.jsx("small", { children: n.grants.map((f) => `${f.resource}.${f.action}`).join(", ") })
    ] }),
    /* @__PURE__ */ s.jsx(fn, { tone: n.status === "revoked" ? "danger" : d ? "warning" : "success", children: a.text(n.status === "revoked" ? "revoked" : d ? "expired" : "active") }),
    /* @__PURE__ */ s.jsxs("div", { children: [
      /* @__PURE__ */ s.jsx($, { variant: "ghost", disabled: !r, onClick: r, children: a.text("rotateCredential") }),
      /* @__PURE__ */ s.jsx($, { variant: "ghost", disabled: !o, onClick: o, children: a.text("revokeCredential") })
    ] })
  ] });
}
function Ex({ status: n, i18n: a }) {
  return /* @__PURE__ */ s.jsx(fn, { tone: n === "active" ? "success" : "danger", children: a.text(n === "active" ? "active" : "memberDisabledStatus") });
}
function Sc({ label: n, value: a }) {
  return /* @__PURE__ */ s.jsxs("div", { className: "pi-detail-item", children: [
    /* @__PURE__ */ s.jsx("span", { children: n }),
    /* @__PURE__ */ s.jsx("strong", { children: a })
  ] });
}
function Ro({ title: n, body: a, danger: r }) {
  return /* @__PURE__ */ s.jsxs("div", { className: `pi-state ${r ? "pi-state--error" : ""}`, children: [
    /* @__PURE__ */ s.jsx("h3", { children: n }),
    a ? /* @__PURE__ */ s.jsx("p", { children: a }) : null
  ] });
}
function ai(n) {
  return n instanceof ve ? n : new ve(0, "network_error");
}
function Ja(n, a) {
  return n ? n.status === 401 ? a.text("memberSessionExpired") : n.status === 403 ? a.text("serviceAccountsForbidden") : n.status === 404 ? a.text("serviceAccountNotFound") : n.status === 409 || n.status === 412 ? a.text("serviceAccountConflict") : a.text("genericServiceAccountError") : a.text("genericServiceAccountError");
}
function iR(n, a) {
  return a.text(n ? "yes" : "no");
}
function Ax(n) {
  return new Date(n.getTime() - n.getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
}
function Qc(n, a, r) {
  const o = n.trim();
  return o.length >= a && o.length <= r && !/[\u0000\r\n<>]/.test(o);
}
const ca = {
  providers: "auth.providers.manage_list",
  setup: "auth.providers.setup",
  setupCheck: "auth.providers.setup_check",
  policyRead: "identity.login_policy.get",
  policyWrite: "identity.login_policy.publish",
  domainsRead: "identity.enterprise_domains.list",
  domainsCreate: "identity.enterprise_domains.create",
  domainsVerify: "identity.enterprise_domains.verify"
}, ua = "/praxis/management/sso", Jc = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/, sg = /^[a-z][a-z0-9_-]{1,63}$/, aR = /* @__PURE__ */ new Set([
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
class lR {
  constructor(a) {
    this.host = a;
  }
  async providers(a) {
    const r = await this.request(`${ua}/providers`, { method: "GET", headers: { Accept: "application/json" }, signal: a }), o = await ze(r, 512 * 1024);
    return (!Array.isArray(o) || o.length > 100) && Pn(), o.map(Tx).filter((d) => d.type === "oidc" || d.type === "saml");
  }
  async providerCheck(a, r) {
    Nx(a);
    const o = await this.request(`${ua}/providers/${encodeURIComponent(a)}/setup-check`, { method: "GET", headers: { Accept: "application/json" }, signal: r });
    return zx(await ze(o, 128 * 1024));
  }
  async saveProvider(a) {
    var d, f, g, h;
    Nx(a.key);
    const r = await this.request(`${ua}/providers/${encodeURIComponent(a.key)}`, {
      method: "PUT",
      headers: _c(),
      body: JSON.stringify({
        label: a.label.trim(),
        type: a.type,
        issuer: a.issuer.trim(),
        auth_url: a.authorizationURL.trim(),
        ...a.type === "oidc" ? { token_url: ((d = a.tokenURL) == null ? void 0 : d.trim()) ?? "", userinfo_url: ((f = a.userInfoURL) == null ? void 0 : f.trim()) ?? "", scope: ((g = a.scope) == null ? void 0 : g.trim()) ?? "" } : {},
        client_id: a.clientID.trim(),
        ...a.secret ? { client_secret: a.secret } : {},
        redirect_url: a.redirectURL,
        auto_create_users: a.autoCreateUsers,
        default_role_key: ((h = a.defaultRoleKey) == null ? void 0 : h.trim()) ?? "",
        role_mappings: a.roleMappings.map((m) => ({ claim: m.claim.trim(), match: m.match.trim(), role_key: m.roleKey.trim() }))
      })
    }), o = await ze(r, 512 * 1024);
    return (!il(o) || !cg(o, ["provider", "setup_check", "effective"]) || o.effective !== !0) && Pn(), { provider: Tx(o.provider), check: zx(o.setup_check) };
  }
  async loginPolicy(a) {
    const r = await this.request(`${ua}/login-policy`, { method: "GET", headers: { Accept: "application/json" }, signal: a });
    return Dx(await ze(r, 64 * 1024));
  }
  async saveLoginPolicy(a) {
    const r = await this.request(`${ua}/login-policy`, {
      method: "PUT",
      headers: _c(),
      body: JSON.stringify({
        local_password_enabled: a.localPasswordEnabled,
        require_mfa_when_enrolled: a.requireMFAWhenEnrolled,
        expected_revision: a.revision
      })
    });
    return Dx(await ze(r, 64 * 1024));
  }
  async domains(a) {
    const r = await this.request(`${ua}/domains`, { method: "GET", headers: { Accept: "application/json" }, signal: a }), o = await ze(r, 256 * 1024);
    return (!Array.isArray(o) || o.length > 1e3) && Pn(), o.map(ip);
  }
  async createDomain(a) {
    const r = await this.request(`${ua}/domains`, { method: "POST", headers: _c(), body: JSON.stringify({ domain: a.trim() }) });
    return ip(await ze(r, 64 * 1024));
  }
  async verifyDomain(a) {
    if (!Jc.test(a)) throw new ve(400, "invalid_request");
    const r = await this.request(`${ua}/domains/${encodeURIComponent(a)}/verify`, { method: "POST", headers: _c() });
    return ip(await ze(r, 64 * 1024));
  }
  request(a, r) {
    return this.host.request({ audience: We, path: a, init: r });
  }
}
function Tx(n) {
  (!il(n) || !Object.keys(n).every((r) => aR.has(r)) || !sg.test(String(n.key ?? "")) || !ri(n.label, 1, 120) || n.type !== "oidc" && n.type !== "saml" || typeof n.enabled != "boolean" || n.client_secret_configured !== void 0 && typeof n.client_secret_configured != "boolean" || n.auto_create_users !== void 0 && typeof n.auto_create_users != "boolean" || n.role_mappings !== void 0 && (!Array.isArray(n.role_mappings) || n.role_mappings.length > 64)) && Pn();
  const a = Array.isArray(n.role_mappings) ? n.role_mappings.map(rR) : [];
  return {
    key: n.key,
    label: n.label,
    type: n.type,
    enabled: n.enabled,
    issuer: da(n.issuer, 2048),
    authorizationURL: da(n.auth_url, 2048),
    tokenURL: da(n.token_url, 2048),
    userInfoURL: da(n.userinfo_url, 2048),
    clientID: da(n.client_id, 512),
    secretConfigured: n.client_secret_configured === !0,
    redirectURL: da(n.redirect_url, 2048),
    scope: da(n.scope, 4096),
    autoCreateUsers: n.auto_create_users === !0,
    defaultRoleKey: sR(n.default_role_key),
    roleMappings: a,
    configuredFrom: da(n.configured_from, 64),
    ...typeof n.updated_at == "string" ? { updatedAt: ma(n.updated_at, 1, 128) } : {}
  };
}
function zx(n) {
  const a = /* @__PURE__ */ new Set(["provider", "label", "type", "enabled", "client_id", "client_secret_configured", "auto_create_users", "default_role_key", "configured_from", "updated_at", "checks", "can_auto_fetch", "next_steps", "redirect_url", "scope", "status", "remote_check", "ldap_url", "ldap_start_tls", "ldap_bind_dn", "ldap_bind_password_configured", "ldap_users_dn", "ldap_user_search_filter", "ldap_username_attribute", "ldap_uuid_attribute", "ldap_email_attribute", "ldap_first_name_attribute", "ldap_last_name_attribute", "ldap_ca_certificate_configured"]);
  return (!il(n) || !Object.keys(n).every((r) => a.has(r)) || !sg.test(String(n.provider ?? "")) || typeof n.enabled != "boolean" || !ri(n.status, 1, 128) || !Array.isArray(n.checks) || n.checks.length > 64 || !Array.isArray(n.next_steps) || n.next_steps.length > 64) && Pn(), { provider: n.provider, status: n.status, enabled: n.enabled, checks: n.checks.map(oR), nextSteps: n.next_steps.map((r) => ma(r, 1, 256)) };
}
function Dx(n) {
  return (!il(n) || !Object.keys(n).every((a) => ["local_password_enabled", "require_mfa_when_enrolled", "revision", "updated_by", "created_at", "updated_at"].includes(a)) || typeof n.local_password_enabled != "boolean" || typeof n.require_mfa_when_enrolled != "boolean" || !R0(n.revision)) && Pn(), {
    localPasswordEnabled: n.local_password_enabled,
    requireMFAWhenEnrolled: n.require_mfa_when_enrolled,
    revision: n.revision,
    ...typeof n.updated_by == "string" ? { updatedBy: ma(n.updated_by, 1, 128) } : {},
    ...typeof n.updated_at == "string" ? { updatedAt: ma(n.updated_at, 1, 128) } : {}
  };
}
function ip(n) {
  const a = ["domain_id", "domain", "status", "dns_record_name", "dns_record_value", "challenge_expires_at", "verified_at", "verified_until", "revision", "created_by", "updated_by", "created_at", "updated_at"];
  return (!il(n) || !Object.keys(n).every((r) => a.includes(r)) || !Jc.test(String(n.domain_id ?? "")) || !ri(n.domain, 3, 253) || !["pending", "verified", "expired"].includes(String(n.status)) || !ri(n.dns_record_name, 1, 512) || !ri(n.dns_record_value, 1, 2048) || !R0(n.revision) || !ri(n.updated_at, 1, 128)) && Pn(), {
    domainId: n.domain_id,
    domain: n.domain,
    status: n.status,
    dnsRecordName: n.dns_record_name,
    dnsRecordValue: n.dns_record_value,
    revision: n.revision,
    updatedAt: n.updated_at,
    ...typeof n.challenge_expires_at == "string" ? { challengeExpiresAt: ma(n.challenge_expires_at, 1, 128) } : {},
    ...typeof n.verified_at == "string" ? { verifiedAt: ma(n.verified_at, 1, 128) } : {},
    ...typeof n.verified_until == "string" ? { verifiedUntil: ma(n.verified_until, 1, 128) } : {}
  };
}
function rR(n) {
  return (!il(n) || !cg(n, ["claim", "match", "role_key"]) || !ri(n.claim, 1, 512) || !ri(n.match, 1, 512) || !Jc.test(String(n.role_key ?? ""))) && Pn(), { claim: n.claim, match: n.match, roleKey: n.role_key };
}
function oR(n) {
  return (!il(n) || !cg(n, ["key", "ok", "label"]) || !ri(n.key, 1, 128) || typeof n.ok != "boolean" || !ri(n.label, 1, 256)) && Pn(), { key: n.key, ok: n.ok, label: n.label };
}
function _c() {
  return new Headers({ Accept: "application/json", "Content-Type": "application/json", "Idempotency-Key": `praxis-identity_sso_${crypto.randomUUID()}` });
}
function Nx(n) {
  if (!sg.test(n)) throw new ve(400, "invalid_request");
}
function sR(n) {
  return n === void 0 ? "" : Jc.test(String(n)) ? String(n) : Pn();
}
function da(n, a) {
  return n === void 0 ? "" : ma(n, 0, a);
}
function ma(n, a, r) {
  return (typeof n != "string" || n.length < a || n.length > r || /[\u0000\r\n<>]/.test(n)) && Pn(), n;
}
function ri(n, a, r) {
  return typeof n == "string" && n.length >= a && n.length <= r && !/[\u0000\r\n<>]/.test(n);
}
function R0(n) {
  return typeof n == "number" && Number.isSafeInteger(n) && n >= 0;
}
function il(n) {
  return typeof n == "object" && n !== null && !Array.isArray(n);
}
function cg(n, a) {
  return Object.keys(n).length === a.length && a.every((o) => Object.prototype.hasOwnProperty.call(n, o));
}
function Pn() {
  throw new ve(502, "invalid_response");
}
function cR({ host: n }) {
  const a = y.useMemo(() => yr(n.locale), [n.locale]), r = y.useMemo(() => new lR(n), [n]), o = y.useMemo(() => new v0(n), [n]), [d, f] = y.useState("providers"), [g, h] = y.useState("loading"), [m, b] = y.useState(), [_, x] = y.useState([]), [j, E] = y.useState([]), [N, w] = y.useState(), [k, T] = y.useState([]), [I, M] = y.useState(), [W, A] = y.useState(), [V, P] = y.useState(), [K, le] = y.useState(!1), [fe, he] = y.useState(!1), [se, we] = y.useState(), [De, Re] = y.useState(), J = y.useRef(0), q = n.hasCapability(ca.providers), ee = n.hasCapability(ca.setup), ce = n.hasCapability(ca.setupCheck), pe = n.hasCapability(ca.domainsRead), Ne = n.hasCapability(ca.domainsCreate), He = n.hasCapability(ca.domainsVerify), et = n.hasCapability(ca.policyRead), S = n.hasCapability(ca.policyWrite), B = y.useCallback(async () => {
    const Q = ++J.current;
    if (h("loading"), b(void 0), !q && !pe && !et) {
      h("denied");
      return;
    }
    try {
      const [oe, Ze, Tt, Z] = await Promise.all([
        q ? r.providers() : Promise.resolve([]),
        pe ? r.domains() : Promise.resolve([]),
        et ? r.loginPolicy() : Promise.resolve(void 0),
        n.hasCapability(Rn.search) ? o.list().then((xe) => xe.items) : Promise.resolve([])
      ]);
      if (J.current !== Q) return;
      x(oe), E(Ze), w(Tt), T(Z.filter((xe) => xe.status === "active" && (xe.audience === "user" || xe.audience === "any"))), h("ready");
    } catch (oe) {
      if (J.current !== Q) return;
      const Ze = oe instanceof ve ? oe : new ve(0, "network_error");
      b(Ze), h(Ze.status === 403 ? "denied" : "error");
    }
  }, [r, n, pe, et, q, o]);
  y.useEffect(() => (B(), () => {
    J.current += 1;
  }), [B]), y.useEffect(() => {
    if (A(void 0), !I || !ce) return;
    const Q = new AbortController();
    return r.providerCheck(I.key, Q.signal).then(A).catch(() => {
    }), () => Q.abort();
  }, [r, ce, I]);
  const X = _.filter((Q) => Q.enabled).length, ae = async (Q) => {
    const oe = await r.saveProvider(Q);
    P(void 0), M(oe.provider), A(oe.check), Re(a.text("ssoProviderSaved", { provider: oe.provider.label })), await B();
  }, ge = async (Q) => {
    const oe = await r.createDomain(Q);
    le(!1), Re(a.text("ssoDomainCreated", { domain: oe.domain })), await B();
  }, Se = async () => {
    if (se)
      try {
        const Q = await r.verifyDomain(se.domainId);
        Re(a.text("ssoDomainVerified", { domain: Q.domain })), we(void 0), await B();
      } catch (Q) {
        b(Q instanceof ve ? Q : new ve(0, "network_error")), we(void 0);
      }
  }, Ee = async (Q) => {
    const oe = await r.saveLoginPolicy(Q);
    w(oe), he(!1), Re(a.text("ssoPolicySaved", { revision: oe.revision }));
  };
  return /* @__PURE__ */ s.jsxs("main", { className: "pi-page pi-sso-page", lang: a.locale, children: [
    /* @__PURE__ */ s.jsxs("header", { className: "pi-page-header", children: [
      /* @__PURE__ */ s.jsxs("div", { children: [
        /* @__PURE__ */ s.jsx("p", { className: "pi-eyebrow", children: "Praxis Identity" }),
        /* @__PURE__ */ s.jsx("h1", { children: a.text("ssoTitle") }),
        /* @__PURE__ */ s.jsx("p", { className: "pi-page-description", children: a.text("ssoDescription") })
      ] }),
      /* @__PURE__ */ s.jsxs($, { variant: "ghost", onClick: () => void B(), disabled: g === "loading", children: [
        /* @__PURE__ */ s.jsx(gr, { size: 16 }),
        a.text("refresh")
      ] })
    ] }),
    /* @__PURE__ */ s.jsxs("section", { className: "pi-authority", "aria-labelledby": "pi-sso-authority", children: [
      /* @__PURE__ */ s.jsx(Tn, { size: 19 }),
      /* @__PURE__ */ s.jsxs("div", { children: [
        /* @__PURE__ */ s.jsx("h2", { id: "pi-sso-authority", children: a.text("ssoAuthorityTitle") }),
        /* @__PURE__ */ s.jsx("p", { children: a.text("ssoAuthorityBody") })
      ] }),
      /* @__PURE__ */ s.jsxs("span", { className: "pi-read-only", children: [
        /* @__PURE__ */ s.jsx(Pp, { size: 14 }),
        a.text("ssoTenantOnly")
      ] })
    ] }),
    De ? /* @__PURE__ */ s.jsxs("div", { className: "pi-notice pi-notice--success", role: "status", children: [
      /* @__PURE__ */ s.jsx(dr, { size: 18 }),
      /* @__PURE__ */ s.jsx("span", { children: De }),
      /* @__PURE__ */ s.jsx($, { variant: "ghost", onClick: () => Re(void 0), "aria-label": a.text("close"), children: "×" })
    ] }) : null,
    m && g === "ready" ? /* @__PURE__ */ s.jsxs("div", { className: "pi-inline-error", role: "alert", children: [
      /* @__PURE__ */ s.jsx(ct, { size: 17 }),
      ko(m, a)
    ] }) : null,
    /* @__PURE__ */ s.jsx("nav", { className: "pi-sso-tabs", "aria-label": a.text("ssoTitle"), children: ["providers", "domains", "policy"].map((Q) => /* @__PURE__ */ s.jsx($, { variant: "ghost", "aria-selected": d === Q, onClick: () => f(Q), children: a.text(Q === "providers" ? "ssoTabProviders" : Q === "domains" ? "ssoTabDomains" : "ssoTabPolicy") }, Q)) }),
    /* @__PURE__ */ s.jsxs("section", { className: "pi-workspace pi-sso-workspace", "aria-busy": g === "loading", children: [
      g === "loading" ? /* @__PURE__ */ s.jsx(ha, { title: a.text("ssoLoading") }) : null,
      g === "denied" ? /* @__PURE__ */ s.jsx(ha, { title: a.text("ssoForbidden"), tone: "error" }) : null,
      g === "error" ? /* @__PURE__ */ s.jsx(ha, { title: ko(m, a), tone: "error", action: /* @__PURE__ */ s.jsx($, { onClick: () => void B(), children: a.text("retry") }) }) : null,
      g === "ready" && d === "providers" ? /* @__PURE__ */ s.jsx(uR, { items: _, i18n: a, mayRead: q, maySetup: ee, onAdd: () => P(null), onSelect: M }) : null,
      g === "ready" && d === "domains" ? /* @__PURE__ */ s.jsx(dR, { items: j, i18n: a, mayRead: pe, mayCreate: Ne, mayVerify: He, onCreate: () => le(!0), onVerify: we }) : null,
      g === "ready" && d === "policy" ? /* @__PURE__ */ s.jsx(fR, { value: N, i18n: a, mayRead: et, mayWrite: S, enabledProviders: X, onEdit: () => he(!0) }) : null
    ] }),
    /* @__PURE__ */ s.jsx(pR, { item: I, check: W, i18n: a, mayEdit: ee, onClose: () => M(void 0), onEdit: (Q) => {
      M(void 0), P(Q);
    } }),
    /* @__PURE__ */ s.jsx(gR, { open: V !== void 0, provider: V ?? null, roles: k, i18n: a, onOpenChange: (Q) => {
      Q || P(void 0);
    }, onSave: ae }),
    /* @__PURE__ */ s.jsx(hR, { open: K, i18n: a, onOpenChange: le, onSave: ge }),
    /* @__PURE__ */ s.jsx(yR, { open: fe, value: N, enabledProviders: X, i18n: a, onOpenChange: he, onSave: Ee }),
    /* @__PURE__ */ s.jsx(ba, { open: se !== void 0, children: /* @__PURE__ */ s.jsx(_a, { title: a.text("ssoVerifyDomainTitle"), description: a.text("ssoVerifyDomainDescription", { domain: (se == null ? void 0 : se.domain) ?? "" }), children: /* @__PURE__ */ s.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ s.jsx(Sa, { asChild: !0, children: /* @__PURE__ */ s.jsx($, { onClick: () => we(void 0), children: a.text("cancel") }) }),
      /* @__PURE__ */ s.jsx(nl, { asChild: !0, children: /* @__PURE__ */ s.jsx($, { variant: "primary", onClick: () => void Se(), children: a.text("ssoVerifyNow") }) })
    ] }) }) })
  ] });
}
function uR({ items: n, i18n: a, mayRead: r, maySetup: o, onAdd: d, onSelect: f }) {
  const g = y.useMemo(() => [
    { accessorKey: "label", header: a.text("ssoProvider"), cell: ({ row: m }) => /* @__PURE__ */ s.jsxs("span", { className: "pi-provider-name", children: [
      /* @__PURE__ */ s.jsx("i", { "aria-hidden": "true", children: /* @__PURE__ */ s.jsx(Pp, { size: 15 }) }),
      /* @__PURE__ */ s.jsxs("span", { children: [
        /* @__PURE__ */ s.jsx("strong", { children: m.original.label }),
        /* @__PURE__ */ s.jsx("small", { children: m.original.key })
      ] })
    ] }) },
    { accessorKey: "type", header: a.text("ssoProtocol"), cell: ({ row: m }) => /* @__PURE__ */ s.jsx(fn, { tone: "neutral", children: m.original.type.toUpperCase() }) },
    { accessorKey: "issuer", header: a.text("ssoIssuer"), cell: ({ getValue: m }) => /* @__PURE__ */ s.jsx("code", { className: "pi-code pi-sso-url", children: String(m()) }) },
    { id: "jit", header: a.text("ssoJIT"), cell: ({ row: m }) => m.original.autoCreateUsers ? a.text("yes") : a.text("no") },
    { id: "status", header: a.text("status"), cell: ({ row: m }) => /* @__PURE__ */ s.jsx(fn, { tone: m.original.enabled ? "success" : "warning", children: a.text(m.original.enabled ? "ssoEnabled" : "ssoNeedsAttention") }) },
    { id: "actions", header: () => /* @__PURE__ */ s.jsx("span", { className: "pi-sr-only", children: a.text("actions") }), cell: ({ row: m }) => /* @__PURE__ */ s.jsx($, { className: "pi-row-action", variant: "ghost", "aria-label": `${a.text("ssoProviderDetails")}: ${m.original.label}`, onClick: (b) => {
      b.stopPropagation(), f(m.original);
    }, children: /* @__PURE__ */ s.jsx(fr, { size: 18 }) }) }
  ], [a, f]), h = ur({ data: n, columns: g, getCoreRowModel: cr() });
  return r ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsxs("div", { className: "pi-sso-section-heading", children: [
      /* @__PURE__ */ s.jsxs("div", { children: [
        /* @__PURE__ */ s.jsx("h2", { children: a.text("ssoTabProviders") }),
        /* @__PURE__ */ s.jsx("p", { children: a.text("ssoProvidersHelp") })
      ] }),
      /* @__PURE__ */ s.jsxs($, { variant: "primary", disabled: !o, onClick: d, children: [
        /* @__PURE__ */ s.jsx(oi, { size: 17 }),
        a.text("ssoAddProvider")
      ] })
    ] }),
    n.length === 0 ? /* @__PURE__ */ s.jsx(ha, { title: a.text("ssoProvidersEmptyTitle"), body: a.text("ssoProvidersEmptyBody"), action: o ? /* @__PURE__ */ s.jsx($, { variant: "primary", onClick: d, children: a.text("ssoAddProvider") }) : void 0 }) : /* @__PURE__ */ s.jsxs("div", { className: "pi-table-region", children: [
      /* @__PURE__ */ s.jsxs("table", { className: "pi-table", children: [
        /* @__PURE__ */ s.jsx("thead", { children: h.getHeaderGroups().map((m) => /* @__PURE__ */ s.jsx("tr", { children: m.headers.map((b) => /* @__PURE__ */ s.jsx("th", { children: Dn(b.column.columnDef.header, b.getContext()) }, b.id)) }, m.id)) }),
        /* @__PURE__ */ s.jsx("tbody", { children: h.getRowModel().rows.map((m) => /* @__PURE__ */ s.jsx("tr", { tabIndex: 0, onClick: () => f(m.original), onKeyDown: (b) => {
          b.key === "Enter" && f(m.original);
        }, children: m.getVisibleCells().map((b) => /* @__PURE__ */ s.jsx("td", { children: Dn(b.column.columnDef.cell, b.getContext()) }, b.id)) }, m.original.key)) })
      ] }),
      /* @__PURE__ */ s.jsx("div", { className: "pi-mobile-list", children: n.map((m) => /* @__PURE__ */ s.jsxs($, { variant: "ghost", className: "pi-mobile-card", onClick: () => f(m), children: [
        /* @__PURE__ */ s.jsxs("span", { children: [
          /* @__PURE__ */ s.jsx("strong", { children: m.label }),
          /* @__PURE__ */ s.jsx(fn, { tone: m.enabled ? "success" : "warning", children: a.text(m.enabled ? "ssoEnabled" : "ssoNeedsAttention") })
        ] }),
        /* @__PURE__ */ s.jsxs("small", { children: [
          m.type.toUpperCase(),
          " · ",
          m.key
        ] }),
        /* @__PURE__ */ s.jsx("small", { children: m.issuer })
      ] }, m.key)) })
    ] })
  ] }) : /* @__PURE__ */ s.jsx(ha, { title: a.text("ssoProvidersForbidden"), tone: "error" });
}
function dR({ items: n, i18n: a, mayRead: r, mayCreate: o, mayVerify: d, onCreate: f, onVerify: g }) {
  return r ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsxs("div", { className: "pi-sso-section-heading", children: [
      /* @__PURE__ */ s.jsxs("div", { children: [
        /* @__PURE__ */ s.jsx("h2", { children: a.text("ssoTabDomains") }),
        /* @__PURE__ */ s.jsx("p", { children: a.text("ssoDomainsHelp") })
      ] }),
      /* @__PURE__ */ s.jsxs($, { variant: "primary", disabled: !o, onClick: f, children: [
        /* @__PURE__ */ s.jsx(oi, { size: 17 }),
        a.text("ssoAddDomain")
      ] })
    ] }),
    n.length === 0 ? /* @__PURE__ */ s.jsx(ha, { title: a.text("ssoDomainsEmptyTitle"), body: a.text("ssoDomainsEmptyBody") }) : /* @__PURE__ */ s.jsx("div", { className: "pi-domain-grid", children: n.map((h) => /* @__PURE__ */ s.jsxs("article", { className: "pi-domain-card", children: [
      /* @__PURE__ */ s.jsxs("header", { children: [
        /* @__PURE__ */ s.jsxs("span", { children: [
          /* @__PURE__ */ s.jsx(A1, { size: 17 }),
          /* @__PURE__ */ s.jsx("strong", { children: h.domain })
        ] }),
        /* @__PURE__ */ s.jsx(fn, { tone: h.status === "verified" ? "success" : h.status === "expired" ? "danger" : "warning", children: a.text(h.status === "verified" ? "ssoDomainVerifiedStatus" : h.status === "expired" ? "expired" : "ssoDomainPending") })
      ] }),
      /* @__PURE__ */ s.jsxs("dl", { children: [
        /* @__PURE__ */ s.jsxs("div", { children: [
          /* @__PURE__ */ s.jsx("dt", { children: a.text("ssoDNSName") }),
          /* @__PURE__ */ s.jsx("dd", { children: /* @__PURE__ */ s.jsx("code", { children: h.dnsRecordName }) })
        ] }),
        /* @__PURE__ */ s.jsxs("div", { children: [
          /* @__PURE__ */ s.jsx("dt", { children: a.text("ssoDNSValue") }),
          /* @__PURE__ */ s.jsx("dd", { children: /* @__PURE__ */ s.jsx("code", { children: h.dnsRecordValue }) })
        ] }),
        /* @__PURE__ */ s.jsxs("div", { children: [
          /* @__PURE__ */ s.jsx("dt", { children: a.text("updated") }),
          /* @__PURE__ */ s.jsx("dd", { children: xR(h.updatedAt, a) })
        ] })
      ] }),
      h.status !== "verified" && d ? /* @__PURE__ */ s.jsx($, { onClick: () => g(h), children: a.text("ssoVerifyNow") }) : null
    ] }, h.domainId)) })
  ] }) : /* @__PURE__ */ s.jsx(ha, { title: a.text("ssoDomainsForbidden"), tone: "error" });
}
function fR({ value: n, i18n: a, mayRead: r, mayWrite: o, enabledProviders: d, onEdit: f }) {
  return !r || !n ? /* @__PURE__ */ s.jsx(ha, { title: a.text("ssoPolicyForbidden"), tone: "error" }) : /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
    /* @__PURE__ */ s.jsxs("div", { className: "pi-sso-section-heading", children: [
      /* @__PURE__ */ s.jsxs("div", { children: [
        /* @__PURE__ */ s.jsx("h2", { children: a.text("ssoTabPolicy") }),
        /* @__PURE__ */ s.jsx("p", { children: a.text("ssoPolicyHelp") })
      ] }),
      /* @__PURE__ */ s.jsx($, { variant: "primary", disabled: !o, onClick: f, children: a.text("ssoEditPolicy") })
    ] }),
    /* @__PURE__ */ s.jsxs("div", { className: "pi-policy-summary", children: [
      /* @__PURE__ */ s.jsxs("article", { children: [
        /* @__PURE__ */ s.jsx(pr, { size: 19 }),
        /* @__PURE__ */ s.jsxs("div", { children: [
          /* @__PURE__ */ s.jsx("span", { children: a.text("ssoLocalPassword") }),
          /* @__PURE__ */ s.jsx("strong", { children: a.text(n.localPasswordEnabled ? "ssoAllowed" : "ssoBlocked") }),
          /* @__PURE__ */ s.jsx("small", { children: a.text("ssoLocalPasswordHelp") })
        ] })
      ] }),
      /* @__PURE__ */ s.jsxs("article", { children: [
        /* @__PURE__ */ s.jsx(Tn, { size: 19 }),
        /* @__PURE__ */ s.jsxs("div", { children: [
          /* @__PURE__ */ s.jsx("span", { children: a.text("ssoMFAWhenEnrolled") }),
          /* @__PURE__ */ s.jsx("strong", { children: a.text(n.requireMFAWhenEnrolled ? "ssoRequired" : "ssoOptional") }),
          /* @__PURE__ */ s.jsx("small", { children: a.text("ssoMFAHelp") })
        ] })
      ] }),
      /* @__PURE__ */ s.jsxs("article", { children: [
        /* @__PURE__ */ s.jsx(Pp, { size: 19 }),
        /* @__PURE__ */ s.jsxs("div", { children: [
          /* @__PURE__ */ s.jsx("span", { children: a.text("ssoEnabledProviders") }),
          /* @__PURE__ */ s.jsx("strong", { children: d }),
          /* @__PURE__ */ s.jsx("small", { children: a.text("ssoRevision", { revision: n.revision }) })
        ] })
      ] })
    ] })
  ] });
}
function pR({ item: n, check: a, i18n: r, mayEdit: o, onClose: d, onEdit: f }) {
  return /* @__PURE__ */ s.jsx(xt, { open: n !== void 0, onOpenChange: (g) => {
    g || d();
  }, children: /* @__PURE__ */ s.jsx(bt, { kind: "drawer", title: (n == null ? void 0 : n.label) ?? "", description: n == null ? void 0 : n.key, closeLabel: r.text("close"), children: /* @__PURE__ */ s.jsxs("div", { className: "pi-sso-drawer", children: [
    /* @__PURE__ */ s.jsxs("div", { className: "pi-detail-grid", children: [
      /* @__PURE__ */ s.jsx(Za, { label: r.text("ssoProtocol"), value: n == null ? void 0 : n.type.toUpperCase() }),
      /* @__PURE__ */ s.jsx(Za, { label: r.text("status"), value: r.text(n != null && n.enabled ? "ssoEnabled" : "ssoNeedsAttention") }),
      /* @__PURE__ */ s.jsx(Za, { label: r.text("ssoIssuer"), value: n == null ? void 0 : n.issuer, code: !0 }),
      /* @__PURE__ */ s.jsx(Za, { label: r.text("ssoClientID"), value: n == null ? void 0 : n.clientID, code: !0 }),
      /* @__PURE__ */ s.jsx(Za, { label: r.text("ssoClientSecret"), value: r.text(n != null && n.secretConfigured ? "ssoConfiguredSecret" : "ssoNoSecret") }),
      /* @__PURE__ */ s.jsx(Za, { label: r.text("ssoCallbackURL"), value: n == null ? void 0 : n.redirectURL, code: !0 }),
      /* @__PURE__ */ s.jsx(Za, { label: r.text("ssoDefaultRole"), value: (n == null ? void 0 : n.defaultRoleKey) || r.text("ssoNoDefaultRole") })
    ] }),
    /* @__PURE__ */ s.jsxs("section", { className: "pi-detail-section", children: [
      /* @__PURE__ */ s.jsx("h3", { children: r.text("ssoCheckStatus") }),
      a ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
        /* @__PURE__ */ s.jsx(fn, { tone: a.enabled ? "success" : "warning", children: vR(a.status, r) }),
        /* @__PURE__ */ s.jsx("ul", { className: "pi-check-list", children: a.checks.map((g) => /* @__PURE__ */ s.jsxs("li", { "data-ok": g.ok, children: [
          g.ok ? /* @__PURE__ */ s.jsx(dr, { size: 15 }) : /* @__PURE__ */ s.jsx(ct, { size: 15 }),
          g.label
        ] }, g.key)) })
      ] }) : /* @__PURE__ */ s.jsx("p", { className: "pi-muted", children: r.text("ssoCheckUnavailable") })
    ] }),
    /* @__PURE__ */ s.jsxs("section", { className: "pi-detail-section", children: [
      /* @__PURE__ */ s.jsx("h3", { children: r.text("ssoClaimMappings") }),
      n != null && n.roleMappings.length ? /* @__PURE__ */ s.jsx("div", { className: "pi-mapping-list", children: n.roleMappings.map((g, h) => /* @__PURE__ */ s.jsxs("code", { children: [
        g.claim,
        " = ",
        g.match,
        " → ",
        g.roleKey
      ] }, `${g.claim}-${h}`)) }) : /* @__PURE__ */ s.jsx("p", { className: "pi-muted", children: r.text("ssoNoMappings") })
    ] }),
    /* @__PURE__ */ s.jsx("div", { className: "pi-dialog-actions", children: /* @__PURE__ */ s.jsx($, { variant: "primary", disabled: !n || !o, onClick: () => n && f(n), children: r.text("ssoEditProvider") }) })
  ] }) }) });
}
function gR({ open: n, provider: a, roles: r, i18n: o, onOpenChange: d, onSave: f }) {
  const [g, h] = y.useState(0), [m, b] = y.useState(() => Ox(a)), [_, x] = y.useState(""), [j, E] = y.useState(!1), [N, w] = y.useState("");
  y.useEffect(() => {
    n ? (h(0), b(Ox(a)), x(""), w("")) : x("");
  }, [n, a]);
  const k = () => {
    const I = kx(m, _, a !== null, g);
    if (I) {
      w(o.text(I));
      return;
    }
    w(""), h((M) => Math.min(2, M + 1));
  }, T = async (I) => {
    I.preventDefault();
    const M = kx(m, _, a !== null, 2);
    if (M) {
      w(o.text(M));
      return;
    }
    E(!0), w("");
    try {
      await f({ ...m, ..._ ? { secret: _ } : {} }), x("");
    } catch (W) {
      w(ko(W instanceof ve ? W : new ve(0, "network_error"), o));
    } finally {
      E(!1);
    }
  };
  return /* @__PURE__ */ s.jsx(xt, { open: n, onOpenChange: d, children: /* @__PURE__ */ s.jsxs(bt, { kind: "wide", title: o.text(a ? "ssoEditProviderTitle" : "ssoAddProviderTitle"), description: o.text("ssoDialogDescription"), closeLabel: o.text("close"), children: [
    /* @__PURE__ */ s.jsx("div", { className: "pi-stepper", children: ["ssoStepIdentity", "ssoStepConnection", "ssoStepAccess"].map((I, M) => /* @__PURE__ */ s.jsxs("span", { "data-active": M === g, "data-complete": M < g, children: [
      /* @__PURE__ */ s.jsx("i", { children: M + 1 }),
      o.text(I)
    ] }, I)) }),
    /* @__PURE__ */ s.jsxs("form", { className: "pi-form", onSubmit: (I) => void T(I), children: [
      g === 0 ? /* @__PURE__ */ s.jsxs("div", { className: "pi-form-grid", children: [
        /* @__PURE__ */ s.jsx(ye, { label: o.text("ssoProviderKey"), help: o.text("ssoProviderKeyHelp"), htmlFor: "sso-key", children: /* @__PURE__ */ s.jsx(ke, { id: "sso-key", disabled: a !== null, value: m.key, onChange: (I) => b({ ...m, key: I.target.value.toLowerCase() }) }) }),
        /* @__PURE__ */ s.jsx(ye, { label: o.text("ssoProviderName"), htmlFor: "sso-label", children: /* @__PURE__ */ s.jsx(ke, { id: "sso-label", value: m.label, onChange: (I) => b({ ...m, label: I.target.value }) }) }),
        /* @__PURE__ */ s.jsx(ye, { label: o.text("ssoProtocol"), htmlFor: "sso-type", children: /* @__PURE__ */ s.jsxs(ft, { id: "sso-type", disabled: a !== null, value: m.type, onChange: (I) => b({ ...m, type: I.target.value }), children: [
          /* @__PURE__ */ s.jsx("option", { value: "oidc", children: "OIDC" }),
          /* @__PURE__ */ s.jsx("option", { value: "saml", children: "SAML 2.0" })
        ] }) })
      ] }) : null,
      g === 1 ? /* @__PURE__ */ s.jsxs("div", { className: "pi-form-grid", children: [
        /* @__PURE__ */ s.jsx(ye, { label: o.text("ssoIssuer"), htmlFor: "sso-issuer", children: /* @__PURE__ */ s.jsx(ke, { id: "sso-issuer", type: "url", value: m.issuer, onChange: (I) => b({ ...m, issuer: I.target.value }) }) }),
        /* @__PURE__ */ s.jsx(ye, { label: o.text("ssoAuthorizationURL"), htmlFor: "sso-auth", children: /* @__PURE__ */ s.jsx(ke, { id: "sso-auth", type: "url", value: m.authorizationURL, onChange: (I) => b({ ...m, authorizationURL: I.target.value }) }) }),
        m.type === "oidc" ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
          /* @__PURE__ */ s.jsx(ye, { label: o.text("ssoTokenURL"), htmlFor: "sso-token", children: /* @__PURE__ */ s.jsx(ke, { id: "sso-token", type: "url", value: m.tokenURL ?? "", onChange: (I) => b({ ...m, tokenURL: I.target.value }) }) }),
          /* @__PURE__ */ s.jsx(ye, { label: o.text("ssoUserInfoURL"), htmlFor: "sso-userinfo", children: /* @__PURE__ */ s.jsx(ke, { id: "sso-userinfo", type: "url", value: m.userInfoURL ?? "", onChange: (I) => b({ ...m, userInfoURL: I.target.value }) }) })
        ] }) : null,
        /* @__PURE__ */ s.jsx(ye, { label: o.text("ssoClientID"), htmlFor: "sso-client", children: /* @__PURE__ */ s.jsx(ke, { id: "sso-client", value: m.clientID, onChange: (I) => b({ ...m, clientID: I.target.value }) }) }),
        /* @__PURE__ */ s.jsx(ye, { label: o.text(m.type === "saml" ? "ssoCertificate" : "ssoClientSecret"), help: o.text(m.type === "saml" ? "ssoCertificateHelp" : "ssoSecretReplaceHelp"), htmlFor: "sso-secret", children: m.type === "saml" ? /* @__PURE__ */ s.jsx(No, { id: "sso-secret", value: _, onChange: (I) => x(I.target.value) }) : /* @__PURE__ */ s.jsx(ke, { id: "sso-secret", type: "password", autoComplete: "new-password", value: _, onChange: (I) => x(I.target.value) }) }),
        /* @__PURE__ */ s.jsx(ye, { label: o.text("ssoCallbackURL"), help: o.text("ssoCallbackFixedHelp"), htmlFor: "sso-callback", children: /* @__PURE__ */ s.jsx(ke, { id: "sso-callback", readOnly: !0, value: m.redirectURL }) }),
        m.type === "oidc" ? /* @__PURE__ */ s.jsx(ye, { label: o.text("ssoScope"), htmlFor: "sso-scope", children: /* @__PURE__ */ s.jsx(ke, { id: "sso-scope", value: m.scope ?? "", onChange: (I) => b({ ...m, scope: I.target.value }) }) }) : null
      ] }) : null,
      g === 2 ? /* @__PURE__ */ s.jsxs("div", { className: "pi-sso-access-step", children: [
        /* @__PURE__ */ s.jsxs("label", { className: "pi-toggle-card", children: [
          /* @__PURE__ */ s.jsx(Cp, { checked: m.autoCreateUsers, onChange: (I) => b({ ...m, autoCreateUsers: I.target.checked }) }),
          /* @__PURE__ */ s.jsxs("span", { children: [
            /* @__PURE__ */ s.jsx("strong", { children: o.text("ssoJITLabel") }),
            /* @__PURE__ */ s.jsx("small", { children: o.text("ssoJITHelp") })
          ] })
        ] }),
        /* @__PURE__ */ s.jsx(ye, { label: o.text("ssoDefaultRole"), htmlFor: "sso-role", children: /* @__PURE__ */ s.jsxs(ft, { id: "sso-role", value: m.defaultRoleKey ?? "", onChange: (I) => b({ ...m, defaultRoleKey: I.target.value }), children: [
          /* @__PURE__ */ s.jsx("option", { value: "", children: o.text("ssoNoDefaultRole") }),
          r.map((I) => /* @__PURE__ */ s.jsx("option", { value: I.key, children: I.label }, I.roleId))
        ] }) }),
        /* @__PURE__ */ s.jsxs("section", { className: "pi-structured-list", children: [
          /* @__PURE__ */ s.jsxs("div", { className: "pi-section-heading", children: [
            /* @__PURE__ */ s.jsxs("div", { children: [
              /* @__PURE__ */ s.jsx("strong", { children: o.text("ssoClaimMappings") }),
              /* @__PURE__ */ s.jsx("p", { children: o.text("ssoClaimMappingsHelp") })
            ] }),
            /* @__PURE__ */ s.jsxs($, { type: "button", disabled: m.roleMappings.length >= 64, onClick: () => b({ ...m, roleMappings: [...m.roleMappings, { claim: "", match: "", roleKey: "" }] }), children: [
              /* @__PURE__ */ s.jsx(oi, { size: 15 }),
              o.text("ssoAddMapping")
            ] })
          ] }),
          m.roleMappings.length === 0 ? /* @__PURE__ */ s.jsx("p", { className: "pi-muted", children: o.text("ssoNoMappings") }) : m.roleMappings.map((I, M) => /* @__PURE__ */ s.jsx(mR, { value: I, roles: r, i18n: o, onChange: (W) => b({ ...m, roleMappings: m.roleMappings.map((A, V) => V === M ? W : A) }), onRemove: () => b({ ...m, roleMappings: m.roleMappings.filter((W, A) => A !== M) }) }, M))
        ] })
      ] }) : null,
      N ? /* @__PURE__ */ s.jsxs("div", { className: "pi-inline-error", role: "alert", children: [
        /* @__PURE__ */ s.jsx(ct, { size: 16 }),
        N
      ] }) : null,
      /* @__PURE__ */ s.jsxs("div", { className: "pi-dialog-actions", children: [
        /* @__PURE__ */ s.jsx($, { type: "button", onClick: () => g === 0 ? d(!1) : h((I) => I - 1), children: o.text(g === 0 ? "cancel" : "ssoBack") }),
        g < 2 ? /* @__PURE__ */ s.jsx($, { type: "button", variant: "primary", onClick: k, children: o.text("ssoNext") }) : /* @__PURE__ */ s.jsx($, { type: "submit", variant: "primary", disabled: j, children: o.text(j ? "ssoSaving" : "ssoSave") })
      ] })
    ] })
  ] }) });
}
function mR({ value: n, roles: a, i18n: r, onChange: o, onRemove: d }) {
  return /* @__PURE__ */ s.jsxs("div", { className: "pi-sso-mapping-row", children: [
    /* @__PURE__ */ s.jsx(ke, { "aria-label": r.text("ssoClaim"), placeholder: r.text("ssoClaim"), value: n.claim, onChange: (f) => o({ ...n, claim: f.target.value }) }),
    /* @__PURE__ */ s.jsx(ke, { "aria-label": r.text("ssoMatch"), placeholder: r.text("ssoMatch"), value: n.match, onChange: (f) => o({ ...n, match: f.target.value }) }),
    /* @__PURE__ */ s.jsxs(ft, { "aria-label": r.text("ssoRole"), value: n.roleKey, onChange: (f) => o({ ...n, roleKey: f.target.value }), children: [
      /* @__PURE__ */ s.jsx("option", { value: "", children: r.text("ssoRole") }),
      a.map((f) => /* @__PURE__ */ s.jsx("option", { value: f.key, children: f.label }, f.roleId))
    ] }),
    /* @__PURE__ */ s.jsx($, { type: "button", variant: "ghost", "aria-label": r.text("ssoRemoveMapping"), onClick: d, children: "×" })
  ] });
}
function hR({ open: n, i18n: a, onOpenChange: r, onSave: o }) {
  const [d, f] = y.useState(""), [g, h] = y.useState(!1), [m, b] = y.useState("");
  y.useEffect(() => {
    n && (f(""), b(""));
  }, [n]);
  const _ = async (x) => {
    if (x.preventDefault(), !/^[^\s/@:*\[\]<>]+\.[^\s/@:*\[\]<>]+$/.test(d)) {
      b(a.text("ssoDomainInvalid"));
      return;
    }
    h(!0);
    try {
      await o(d);
    } catch (j) {
      b(ko(j instanceof ve ? j : new ve(0, "network_error"), a));
    } finally {
      h(!1);
    }
  };
  return /* @__PURE__ */ s.jsx(xt, { open: n, onOpenChange: r, children: /* @__PURE__ */ s.jsx(bt, { title: a.text("ssoAddDomainTitle"), description: a.text("ssoAddDomainDescription"), closeLabel: a.text("close"), children: /* @__PURE__ */ s.jsxs("form", { className: "pi-form", onSubmit: (x) => void _(x), children: [
    /* @__PURE__ */ s.jsx(ye, { label: a.text("ssoDomain"), help: a.text("ssoDomainHelp"), error: m || void 0, htmlFor: "sso-domain", children: /* @__PURE__ */ s.jsx(ke, { id: "sso-domain", autoComplete: "off", value: d, onChange: (x) => f(x.target.value.toLowerCase()) }) }),
    /* @__PURE__ */ s.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ s.jsx($, { type: "button", onClick: () => r(!1), children: a.text("cancel") }),
      /* @__PURE__ */ s.jsx($, { type: "submit", variant: "primary", disabled: g, children: a.text(g ? "ssoSaving" : "ssoCreateChallenge") })
    ] })
  ] }) }) });
}
function yR({ open: n, value: a, enabledProviders: r, i18n: o, onOpenChange: d, onSave: f }) {
  const [g, h] = y.useState(!0), [m, b] = y.useState(!1), [_, x] = y.useState(!1), [j, E] = y.useState("");
  y.useEffect(() => {
    n && a && (h(a.localPasswordEnabled), b(a.requireMFAWhenEnrolled), E(""));
  }, [n, a]);
  const N = async (w) => {
    if (w.preventDefault(), !!a) {
      if (!g && r === 0) {
        E(o.text("ssoPolicyLockout"));
        return;
      }
      x(!0);
      try {
        await f({ ...a, localPasswordEnabled: g, requireMFAWhenEnrolled: m });
      } catch (k) {
        E(ko(k instanceof ve ? k : new ve(0, "network_error"), o));
      } finally {
        x(!1);
      }
    }
  };
  return /* @__PURE__ */ s.jsx(xt, { open: n, onOpenChange: d, children: /* @__PURE__ */ s.jsx(bt, { title: o.text("ssoEditPolicyTitle"), description: o.text("ssoEditPolicyDescription"), closeLabel: o.text("close"), children: /* @__PURE__ */ s.jsxs("form", { className: "pi-form", onSubmit: (w) => void N(w), children: [
    /* @__PURE__ */ s.jsxs("label", { className: "pi-toggle-card", children: [
      /* @__PURE__ */ s.jsx(Cp, { checked: g, onChange: (w) => h(w.target.checked) }),
      /* @__PURE__ */ s.jsxs("span", { children: [
        /* @__PURE__ */ s.jsx("strong", { children: o.text("ssoLocalPassword") }),
        /* @__PURE__ */ s.jsx("small", { children: o.text("ssoLocalPasswordHelp") })
      ] })
    ] }),
    /* @__PURE__ */ s.jsxs("label", { className: "pi-toggle-card", children: [
      /* @__PURE__ */ s.jsx(Cp, { checked: m, onChange: (w) => b(w.target.checked) }),
      /* @__PURE__ */ s.jsxs("span", { children: [
        /* @__PURE__ */ s.jsx("strong", { children: o.text("ssoMFAWhenEnrolled") }),
        /* @__PURE__ */ s.jsx("small", { children: o.text("ssoMFAHelp") })
      ] })
    ] }),
    /* @__PURE__ */ s.jsxs("p", { className: "pi-warning", children: [
      /* @__PURE__ */ s.jsx(ct, { size: 16 }),
      o.text("ssoPolicyWarning")
    ] }),
    j ? /* @__PURE__ */ s.jsx("div", { className: "pi-inline-error", children: j }) : null,
    /* @__PURE__ */ s.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ s.jsx($, { type: "button", onClick: () => d(!1), children: o.text("cancel") }),
      /* @__PURE__ */ s.jsx($, { type: "submit", variant: "primary", disabled: _, children: o.text(_ ? "ssoSaving" : "ssoPublishPolicy") })
    ] })
  ] }) }) });
}
function Za({ label: n, value: a, code: r }) {
  return /* @__PURE__ */ s.jsxs("div", { children: [
    /* @__PURE__ */ s.jsx("dt", { children: n }),
    /* @__PURE__ */ s.jsx("dd", { children: r ? /* @__PURE__ */ s.jsx("code", { children: a || "—" }) : a || "—" })
  ] });
}
function ha({ title: n, body: a, tone: r = "empty", action: o }) {
  return /* @__PURE__ */ s.jsxs("div", { className: `pi-state pi-state--${r}`, children: [
    /* @__PURE__ */ s.jsx("strong", { children: n }),
    a ? /* @__PURE__ */ s.jsx("p", { children: a }) : null,
    o
  ] });
}
function vR(n, a) {
  const r = { configured: "ssoCheckConfigured", configured_manual_provider_review_required: "ssoCheckReview", blocked_missing_configuration: "ssoCheckBlocked", remote_check_failed: "ssoCheckFailed", provider_adapter_unavailable: "ssoCheckFailed" };
  return a.text(r[n] ?? "ssoNeedsAttention");
}
function Ox(n) {
  return n ? { key: n.key, label: n.label, type: n.type, issuer: n.issuer, authorizationURL: n.authorizationURL, tokenURL: n.tokenURL, userInfoURL: n.userInfoURL, clientID: n.clientID, redirectURL: Mx(), scope: n.scope || "openid profile email", autoCreateUsers: n.autoCreateUsers, defaultRoleKey: n.defaultRoleKey, roleMappings: n.roleMappings.map((a) => ({ ...a })) } : { key: "", label: "", type: "oidc", issuer: "", authorizationURL: "", tokenURL: "", userInfoURL: "", clientID: "", redirectURL: Mx(), scope: "openid profile email", autoCreateUsers: !1, defaultRoleKey: "", roleMappings: [] };
}
function Mx() {
  return `${window.location.origin}/auth/callback`;
}
function Cc(n) {
  try {
    const a = new URL(n);
    return a.protocol === "https:" && !!a.hostname && !a.username && !a.password && !a.hash;
  } catch {
    return !1;
  }
}
function kx(n, a, r, o) {
  if ((o === 0 || o === 2) && (!/^[a-z][a-z0-9_-]{1,63}$/.test(n.key) || !jc(n.label, 1, 120))) return "ssoProviderInvalid";
  if ((o === 1 || o === 2) && (!Cc(n.issuer) || !Cc(n.authorizationURL) || !jc(n.clientID, 1, 512) || !r && !a || n.type === "oidc" && (!Cc(n.tokenURL ?? "") || n.userInfoURL && !Cc(n.userInfoURL) || !/^[A-Za-z0-9._:/-]+(?: [A-Za-z0-9._:/-]+)*$/.test(n.scope ?? "")))) return "ssoConnectionInvalid";
  if (o === 2 && (n.roleMappings.some((d) => !jc(d.claim, 1, 512) || !jc(d.match, 1, 512) || !/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(d.roleKey)) || n.autoCreateUsers && !n.defaultRoleKey && n.roleMappings.length === 0)) return "ssoAccessInvalid";
}
function jc(n, a, r) {
  return n.trim().length >= a && n.length <= r && !/[\u0000\r\n<>]/.test(n);
}
function xR(n, a) {
  if (!n) return "—";
  const r = Date.parse(n);
  return Number.isFinite(r) ? a.date(r) : "—";
}
function ko(n, a) {
  return n ? n.status === 401 ? a.text("memberSessionExpired") : n.status === 403 ? a.text("ssoForbidden") : n.status === 409 || n.status === 412 ? a.text("ssoConflict") : a.text("ssoGenericError") : a.text("ssoGenericError");
}
const bR = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/, SR = /^[A-Za-z0-9_-]{43}$/, _R = /(?:PRIVATE[\s_-]*KEY|BEGIN[\s_-]|OPENSSH|PKCS\s*#?8)/i;
function CR(n) {
  return bR.test(n.trim());
}
function jR(n) {
  const a = n.trim();
  if (!a) return "required";
  if (_R.test(a) || a.includes("=") || /\s/.test(a)) return "private";
  if (!SR.test(a)) return "invalid";
  try {
    const r = a.replaceAll("-", "+").replaceAll("_", "/") + "=";
    if (atob(r).length !== 32) return "invalid";
  } catch {
    return "invalid";
  }
}
function E0(n) {
  const a = n.trim();
  return a.length >= 3 && a.length <= 512 && !/[\u0000\r\n<>&]/.test(a);
}
function wR(n, a = Date.now()) {
  if (!n) return;
  const r = new Date(n).getTime();
  return Number.isFinite(r) && r > a ? r : Number.NaN;
}
function A0(n) {
  return `${n}:${crypto.randomUUID()}`;
}
function RR({ host: n }) {
  const a = y.useMemo(() => yr(n.locale), [n.locale]), r = y.useMemo(() => new H1(n), [n]), o = n.hasCapability(Vf.read), d = n.hasCapability(Vf.create), f = n.hasCapability(Vf.revoke), [g, h] = y.useState("loading"), [m, b] = y.useState(), [_, x] = y.useState([]), [j, E] = y.useState(), [N, w] = y.useState([void 0]), [k, T] = y.useState(0), [I, M] = y.useState(""), [W, A] = y.useState("all"), [V, P] = y.useState(), [K, le] = y.useState(!1), [fe, he] = y.useState(), [se, we] = y.useState(), [De, Re] = y.useState(), J = y.useRef(0), q = y.useRef(null), ee = y.useRef(null), ce = y.useRef(null), pe = y.useRef(null), Ne = y.useCallback(async (te) => {
    const ie = ++J.current;
    if (h("loading"), b(void 0), x([]), E(void 0), !o) {
      h("denied");
      return;
    }
    try {
      const tt = await r.list(te);
      if (J.current !== ie) return;
      x(tt.items), E(tt.nextCursor), h("ready");
    } catch (tt) {
      if (J.current !== ie) return;
      const Ut = tt instanceof ve ? tt : new ve(0, "network_error");
      b(Ut), h(Ut.status === 403 ? "denied" : "error");
    }
  }, [r, o]);
  y.useEffect(() => {
    Ne(N[k]);
  }, [N, Ne, k]);
  const He = y.useMemo(() => {
    const te = I.trim().toLocaleLowerCase(a.locale);
    return _.filter((ie) => {
      const tt = N0(ie);
      return W !== "all" && tt !== W ? !1 : te ? [ie.applicationKey, ie.keyId, ie.subjectId, ie.publicKeyThumbprint].some((Ut) => Ut.toLocaleLowerCase(a.locale).includes(te)) : !0;
    });
  }, [a.locale, _, I, W]), et = y.useCallback((te) => {
    document.activeElement instanceof HTMLElement && (ee.current = document.activeElement), he(te), le(!0);
  }, []), S = (te) => {
    le(te), te || Rc(ee.current, q.current);
  }, B = y.useCallback((te, ie) => {
    ce.current = ie, P(te);
  }, []), X = () => {
    P(void 0), Rc(ce.current, q.current);
  }, ae = (te) => {
    pe.current = ce.current, we(te), P(void 0);
  }, ge = () => {
    we(void 0), Rc(pe.current, q.current);
  }, Se = y.useCallback(() => {
    Re(void 0), Ne(N[k]);
  }, [N, Ne, k]), Ee = y.useMemo(() => [
    ap("applicationKey", a.text("application")),
    ap("keyId", a.text("keyId")),
    ap("subjectId", a.text("subject")),
    {
      id: "status",
      header: a.text("status"),
      cell: ({ row: te }) => /* @__PURE__ */ s.jsx(ug, { item: te.original, i18n: a })
    },
    {
      accessorKey: "publicKeyThumbprint",
      header: a.text("fingerprint"),
      cell: ({ getValue: te }) => /* @__PURE__ */ s.jsx("code", { className: "pi-code pi-fingerprint", children: D0(String(te())) })
    },
    {
      id: "expires",
      header: a.text("expires"),
      cell: ({ row: te }) => /* @__PURE__ */ s.jsx("span", { className: "pi-date", children: te.original.expiresAtMillis ? a.date(te.original.expiresAtMillis) : a.text("never") })
    },
    {
      id: "actions",
      header: () => /* @__PURE__ */ s.jsx("span", { className: "pi-sr-only", children: a.text("actions") }),
      enableHiding: !1,
      cell: ({ row: te }) => /* @__PURE__ */ s.jsx(
        $,
        {
          variant: "ghost",
          className: "pi-row-action",
          "aria-label": `${a.text("details")}: ${te.original.keyId}`,
          onClick: (ie) => {
            ie.stopPropagation(), B(te.original, ie.currentTarget);
          },
          children: /* @__PURE__ */ s.jsx(fr, { "aria-hidden": "true", size: 18 })
        }
      )
    }
  ], [a, B]), [Q, oe] = y.useState({ subjectId: !1 }), Ze = ur({ data: He, columns: Ee, state: { columnVisibility: Q }, onColumnVisibilityChange: oe, getCoreRowModel: cr() }), Tt = _.filter(dg), Z = () => {
    j && (w((te) => [...te.slice(0, k + 1), j]), T((te) => te + 1), P(void 0));
  }, xe = () => {
    k !== 0 && (T((te) => te - 1), P(void 0));
  };
  return /* @__PURE__ */ s.jsxs("main", { className: "pi-page", lang: a.locale, children: [
    /* @__PURE__ */ s.jsxs("header", { className: "pi-page-header", children: [
      /* @__PURE__ */ s.jsxs("div", { children: [
        /* @__PURE__ */ s.jsx("p", { className: "pi-eyebrow", children: "Praxis Identity" }),
        /* @__PURE__ */ s.jsx("h1", { children: a.text("pageTitle") }),
        /* @__PURE__ */ s.jsx("p", { className: "pi-page-description", children: a.text("pageDescription") })
      ] }),
      /* @__PURE__ */ s.jsxs($, { ref: q, variant: "primary", disabled: !d || Tt.length === 0, onClick: () => et(), title: d ? void 0 : a.text("permissionDeniedAction"), children: [
        /* @__PURE__ */ s.jsx(pr, { "aria-hidden": "true", size: 17 }),
        a.text("rotateKey")
      ] })
    ] }),
    /* @__PURE__ */ s.jsxs("section", { className: "pi-authority", "aria-labelledby": "pi-authority-title", children: [
      /* @__PURE__ */ s.jsx(Tn, { "aria-hidden": "true", size: 19 }),
      /* @__PURE__ */ s.jsxs("div", { children: [
        /* @__PURE__ */ s.jsx("h2", { id: "pi-authority-title", children: a.text("authorityTitle") }),
        /* @__PURE__ */ s.jsx("p", { children: a.text("authorityBody") })
      ] }),
      /* @__PURE__ */ s.jsxs("span", { className: "pi-read-only", children: [
        /* @__PURE__ */ s.jsx(qv, { "aria-hidden": "true", size: 14 }),
        a.text("readOnly")
      ] })
    ] }),
    De ? /* @__PURE__ */ s.jsxs("div", { className: "pi-notice pi-notice--success", role: "status", children: [
      /* @__PURE__ */ s.jsx(dr, { "aria-hidden": "true", size: 18 }),
      /* @__PURE__ */ s.jsx("span", { children: De }),
      /* @__PURE__ */ s.jsx("button", { onClick: () => Re(void 0), "aria-label": a.text("close"), children: "×" })
    ] }) : null,
    /* @__PURE__ */ s.jsxs("section", { className: "pi-workspace", "aria-label": a.text("pageTitle"), children: [
      /* @__PURE__ */ s.jsxs("div", { className: "pi-toolbar", children: [
        /* @__PURE__ */ s.jsxs("label", { className: "pi-search", children: [
          /* @__PURE__ */ s.jsx("span", { className: "pi-sr-only", children: a.text("searchLabel") }),
          /* @__PURE__ */ s.jsx(mr, { "aria-hidden": "true", size: 16 }),
          /* @__PURE__ */ s.jsx("input", { value: I, onChange: (te) => M(te.target.value), placeholder: a.text("searchPlaceholder") })
        ] }),
        /* @__PURE__ */ s.jsxs("label", { className: "pi-filter", children: [
          /* @__PURE__ */ s.jsx("span", { children: a.text("statusFilter") }),
          /* @__PURE__ */ s.jsxs(ft, { value: W, onChange: (te) => A(te.target.value), children: [
            /* @__PURE__ */ s.jsx("option", { value: "all", children: a.text("allStatuses") }),
            /* @__PURE__ */ s.jsx("option", { value: "active", children: a.text("active") }),
            /* @__PURE__ */ s.jsx("option", { value: "expired", children: a.text("expired") }),
            /* @__PURE__ */ s.jsx("option", { value: "revoked", children: a.text("revoked") })
          ] })
        ] }),
        /* @__PURE__ */ s.jsxs("details", { className: "pi-columns", children: [
          /* @__PURE__ */ s.jsxs("summary", { children: [
            /* @__PURE__ */ s.jsx(E1, { "aria-hidden": "true", size: 16 }),
            a.text("columns")
          ] }),
          /* @__PURE__ */ s.jsx("div", { className: "pi-columns-menu", children: Ze.getAllLeafColumns().filter((te) => te.getCanHide()).map((te) => /* @__PURE__ */ s.jsxs("label", { children: [
            /* @__PURE__ */ s.jsx("input", { type: "checkbox", checked: te.getIsVisible(), onChange: te.getToggleVisibilityHandler() }),
            DR(te.id, a)
          ] }, te.id)) })
        ] }),
        /* @__PURE__ */ s.jsxs("span", { className: "pi-current-page", children: [
          /* @__PURE__ */ s.jsx(qv, { "aria-hidden": "true", size: 14 }),
          a.text("currentPageOnly")
        ] }),
        /* @__PURE__ */ s.jsxs($, { variant: "ghost", onClick: Se, disabled: g === "loading", children: [
          /* @__PURE__ */ s.jsx(gr, { "aria-hidden": "true", size: 16 }),
          a.text("refresh")
        ] })
      ] }),
      /* @__PURE__ */ s.jsxs("div", { className: "pi-table-region", "aria-live": "polite", "aria-busy": g === "loading", children: [
        g === "loading" ? /* @__PURE__ */ s.jsx(Eo, { kind: "loading", title: a.text("loading") }) : null,
        g === "denied" ? /* @__PURE__ */ s.jsx(Eo, { kind: "error", title: a.text("forbidden") }) : null,
        g === "error" ? /* @__PURE__ */ s.jsx(Eo, { kind: "error", title: z0(m, a), action: /* @__PURE__ */ s.jsx($, { onClick: Se, children: a.text("retry") }) }) : null,
        g === "ready" && _.length === 0 ? /* @__PURE__ */ s.jsx(Eo, { kind: "empty", title: a.text("emptyTitle"), body: a.text("emptyBody") }) : null,
        g === "ready" && _.length > 0 && He.length === 0 ? /* @__PURE__ */ s.jsx(Eo, { kind: "empty", title: a.text("noMatchesTitle"), body: a.text("noMatchesBody") }) : null,
        g === "ready" && He.length > 0 ? /* @__PURE__ */ s.jsxs(s.Fragment, { children: [
          /* @__PURE__ */ s.jsxs("table", { className: "pi-table", children: [
            /* @__PURE__ */ s.jsx("thead", { children: Ze.getHeaderGroups().map((te) => /* @__PURE__ */ s.jsx("tr", { children: te.headers.map((ie) => /* @__PURE__ */ s.jsx("th", { children: ie.isPlaceholder ? null : Dn(ie.column.columnDef.header, ie.getContext()) }, ie.id)) }, te.id)) }),
            /* @__PURE__ */ s.jsx("tbody", { children: Ze.getRowModel().rows.map((te) => /* @__PURE__ */ s.jsx("tr", { tabIndex: 0, onClick: (ie) => B(te.original, ie.currentTarget), onKeyDown: (ie) => {
              ie.key === "Enter" && B(te.original, ie.currentTarget);
            }, children: te.getVisibleCells().map((ie) => /* @__PURE__ */ s.jsx("td", { children: Dn(ie.column.columnDef.cell, ie.getContext()) }, ie.id)) }, `${te.original.applicationKey}:${te.original.keyId}`)) })
          ] }),
          /* @__PURE__ */ s.jsx("div", { className: "pi-mobile-list", children: He.map((te) => /* @__PURE__ */ s.jsx(zR, { item: te, i18n: a, onOpen: (ie) => B(te, ie) }, `${te.applicationKey}:${te.keyId}`)) })
        ] }) : null
      ] }),
      g === "ready" && _.length > 0 ? /* @__PURE__ */ s.jsxs("footer", { className: "pi-pagination", children: [
        /* @__PURE__ */ s.jsx("span", { children: a.text("visibleCount", { visible: He.length, loaded: _.length }) }),
        /* @__PURE__ */ s.jsxs("div", { children: [
          /* @__PURE__ */ s.jsxs($, { variant: "secondary", onClick: xe, disabled: k === 0, children: [
            /* @__PURE__ */ s.jsx(Vc, { "aria-hidden": "true", size: 16 }),
            a.text("previousPage")
          ] }),
          /* @__PURE__ */ s.jsx("span", { children: a.text("pageNumber", { page: k + 1 }) }),
          /* @__PURE__ */ s.jsxs($, { variant: "secondary", onClick: Z, disabled: !j, children: [
            a.text("nextPage"),
            /* @__PURE__ */ s.jsx(qc, { "aria-hidden": "true", size: 16 })
          ] })
        ] })
      ] }) : null
    ] }),
    /* @__PURE__ */ s.jsx(
      ER,
      {
        open: K,
        onOpenChange: S,
        sources: Tt,
        preferred: fe,
        client: r,
        i18n: a,
        onCreated: (te) => {
          le(!1), he(void 0), P(te), Re(a.text("rotateSuccess")), Ne(N[k]);
        }
      }
    ),
    /* @__PURE__ */ s.jsx(
      AR,
      {
        item: V,
        open: !!V,
        onOpenChange: (te) => {
          te || X();
        },
        onRotate: (te) => {
          P(void 0), et(te);
        },
        onRevoke: ae,
        mayCreate: d,
        mayRevoke: f,
        i18n: a
      }
    ),
    /* @__PURE__ */ s.jsx(
      TR,
      {
        target: se,
        onOpenChange: (te) => {
          te || ge();
        },
        client: r,
        i18n: a,
        onRevoked: () => {
          we(void 0), Re(a.text("revokeSuccess")), Rc(pe.current, q.current), Ne(N[k]);
        }
      }
    )
  ] });
}
function ER({ open: n, onOpenChange: a, sources: r, preferred: o, client: d, i18n: f, onCreated: g }) {
  const h = { sourceKeyId: "", newKeyId: "", publicKey: "", expiresAt: "", reason: "" }, [m, b] = y.useState(h), [_, x] = y.useState({}), [j, E] = y.useState(!1), [N, w] = y.useState(), [k, T] = y.useState("");
  y.useEffect(() => {
    if (!n) return;
    const A = o && r.some((V) => NR(V, o)) ? o : r[0];
    b({ ...h, sourceKeyId: A ? wc(A) : "" }), x({}), w(void 0), T(A0("rotate"));
  }, [n]);
  const I = r.find((A) => wc(A) === m.sourceKeyId), M = (A, V) => b((P) => ({ ...P, [A]: V })), W = async (A) => {
    A.preventDefault();
    const V = {};
    (!I || !dg(I)) && (V.sourceKeyId = f.text("sourceUnavailable")), m.newKeyId.trim() ? CR(m.newKeyId) ? I && m.newKeyId.trim() === I.keyId && (V.newKeyId = f.text("sameKeyId")) : V.newKeyId = f.text("invalidIdentifier") : V.newKeyId = f.text("fieldRequired");
    const P = jR(m.publicKey);
    P === "required" ? V.publicKey = f.text("fieldRequired") : P === "private" ? V.publicKey = f.text("privateKeyRejected") : P === "invalid" && (V.publicKey = f.text("invalidPublicKey"));
    const K = wR(m.expiresAt);
    if (Number.isNaN(K) && (V.expiresAt = f.text("invalidExpiry")), E0(m.reason) || (V.reason = f.text("invalidReason")), x(V), Object.keys(V).length || !I) return;
    E(!0), w(void 0);
    const le = {
      applicationKey: I.applicationKey,
      sourceKeyId: I.keyId,
      keyId: m.newKeyId.trim(),
      publicKey: m.publicKey.trim(),
      reason: m.reason.trim(),
      idempotencyKey: k,
      ...K === void 0 ? {} : { expiresAtMillis: K }
    };
    try {
      g(await d.rotate(le));
    } catch (fe) {
      w(fe instanceof ve ? fe : new ve(0, "network_error"));
    } finally {
      E(!1);
    }
  };
  return /* @__PURE__ */ s.jsx(xt, { open: n, onOpenChange: (A) => {
    j || a(A);
  }, children: /* @__PURE__ */ s.jsx(bt, { title: f.text("rotateTitle"), description: f.text("rotateDescription"), closeLabel: f.text("close"), children: /* @__PURE__ */ s.jsxs("form", { className: "pi-form", onSubmit: W, children: [
    N ? /* @__PURE__ */ s.jsx(T0, { failure: N, i18n: f }) : null,
    /* @__PURE__ */ s.jsx(ye, { label: f.text("sourceKey"), help: f.text("sourceKeyHelp"), error: _.sourceKeyId, htmlFor: "pi-source-key", children: /* @__PURE__ */ s.jsx(ft, { id: "pi-source-key", value: m.sourceKeyId, onChange: (A) => M("sourceKeyId", A.target.value), "aria-invalid": !!_.sourceKeyId, children: r.map((A) => /* @__PURE__ */ s.jsxs("option", { value: wc(A), children: [
      A.applicationKey,
      " · ",
      A.keyId
    ] }, wc(A))) }) }),
    /* @__PURE__ */ s.jsx(ye, { label: f.text("newKeyId"), help: f.text("newKeyIdHelp"), error: _.newKeyId, htmlFor: "pi-new-key-id", children: /* @__PURE__ */ s.jsx(ke, { id: "pi-new-key-id", value: m.newKeyId, onChange: (A) => M("newKeyId", A.target.value), autoComplete: "off", spellCheck: !1, "aria-invalid": !!_.newKeyId }) }),
    /* @__PURE__ */ s.jsx(ye, { label: f.text("publicKey"), help: f.text("publicKeyHelp"), error: _.publicKey, htmlFor: "pi-public-key", children: /* @__PURE__ */ s.jsx(No, { id: "pi-public-key", className: "pi-code-input", value: m.publicKey, onChange: (A) => M("publicKey", A.target.value), autoComplete: "off", spellCheck: !1, rows: 3, "aria-invalid": !!_.publicKey }) }),
    /* @__PURE__ */ s.jsx(ye, { label: f.text("optionalExpiry"), error: _.expiresAt, htmlFor: "pi-expiry", children: /* @__PURE__ */ s.jsx(ke, { id: "pi-expiry", type: "datetime-local", value: m.expiresAt, onChange: (A) => M("expiresAt", A.target.value), "aria-invalid": !!_.expiresAt }) }),
    /* @__PURE__ */ s.jsx(ye, { label: f.text("operationReason"), error: _.reason, htmlFor: "pi-rotate-reason", children: /* @__PURE__ */ s.jsx(No, { id: "pi-rotate-reason", value: m.reason, onChange: (A) => M("reason", A.target.value), placeholder: f.text("rotateReasonPlaceholder"), rows: 3, maxLength: 512, "aria-invalid": !!_.reason }) }),
    /* @__PURE__ */ s.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ s.jsx($, { type: "button", onClick: () => a(!1), disabled: j, children: f.text("cancel") }),
      /* @__PURE__ */ s.jsx($, { type: "submit", variant: "primary", disabled: j, children: j ? f.text("registering") : f.text("registerKey") })
    ] })
  ] }) }) });
}
function AR({ item: n, open: a, onOpenChange: r, onRotate: o, onRevoke: d, mayCreate: f, mayRevoke: g, i18n: h }) {
  return n ? /* @__PURE__ */ s.jsx(xt, { open: a, onOpenChange: r, children: /* @__PURE__ */ s.jsxs(bt, { kind: "drawer", title: h.text("details"), description: `${n.applicationKey} · ${n.keyId}`, closeLabel: h.text("close"), children: [
    /* @__PURE__ */ s.jsxs("div", { className: "pi-drawer-body", children: [
      /* @__PURE__ */ s.jsx(ug, { item: n, i18n: h }),
      /* @__PURE__ */ s.jsx(fa, { label: h.text("application"), value: n.applicationKey, code: !0 }),
      /* @__PURE__ */ s.jsx(fa, { label: h.text("keyId"), value: n.keyId, code: !0 }),
      /* @__PURE__ */ s.jsx(fa, { label: h.text("subject"), value: n.subjectId, code: !0 }),
      /* @__PURE__ */ s.jsx(fa, { label: h.text("fingerprint"), value: n.publicKeyThumbprint, code: !0 }),
      /* @__PURE__ */ s.jsx(fa, { label: h.text("authorizationRevision"), value: n.authorizationRevision, code: !0 }),
      /* @__PURE__ */ s.jsx(fa, { label: h.text("created"), value: h.date(n.createdAtMillis) }),
      /* @__PURE__ */ s.jsx(fa, { label: h.text("updated"), value: h.date(n.updatedAtMillis) }),
      /* @__PURE__ */ s.jsx(fa, { label: h.text("expires"), value: n.expiresAtMillis ? h.date(n.expiresAtMillis) : h.text("never") }),
      /* @__PURE__ */ s.jsxs("div", { className: "pi-permissions", children: [
        /* @__PURE__ */ s.jsx("h3", { children: h.text("permissions") }),
        n.permissions.map((m, b) => /* @__PURE__ */ s.jsxs("div", { className: "pi-permission", children: [
          /* @__PURE__ */ s.jsx("span", { children: h.text("permissionAudience") }),
          /* @__PURE__ */ s.jsx("code", { children: m.audience }),
          /* @__PURE__ */ s.jsx("span", { children: h.text("permissionGrant") }),
          /* @__PURE__ */ s.jsxs("code", { children: [
            m.grant.resource,
            ":",
            m.grant.action
          ] })
        ] }, `${m.audience}:${m.grant.resource}:${m.grant.action}:${b}`))
      ] })
    ] }),
    /* @__PURE__ */ s.jsxs("div", { className: "pi-drawer-actions", children: [
      /* @__PURE__ */ s.jsx($, { disabled: !f || !dg(n), onClick: () => o(n), children: h.text("rotateFrom") }),
      /* @__PURE__ */ s.jsx($, { variant: "danger", disabled: !g || n.status !== "active", onClick: () => d(n), children: h.text("revoke") })
    ] })
  ] }) }) : null;
}
function TR({ target: n, onOpenChange: a, client: r, i18n: o, onRevoked: d }) {
  const [f, g] = y.useState(""), [h, m] = y.useState(""), [b, _] = y.useState(), [x, j] = y.useState(!1), [E, N] = y.useState("");
  if (y.useEffect(() => {
    n && (g(""), m(""), _(void 0), N(A0("revoke")));
  }, [n]), !n) return null;
  const w = async (k) => {
    if (k.preventDefault(), !E0(f)) {
      m(o.text("invalidReason"));
      return;
    }
    m(""), _(void 0), j(!0);
    const T = {
      applicationKey: n.applicationKey,
      keyId: n.keyId,
      reason: f.trim(),
      idempotencyKey: E,
      expectedRevision: n.revision
    };
    try {
      await r.revoke(T), d();
    } catch (I) {
      _(I instanceof ve ? I : new ve(0, "network_error"));
    } finally {
      j(!1);
    }
  };
  return /* @__PURE__ */ s.jsx(ba, { open: !!n, onOpenChange: (k) => {
    x || a(k);
  }, children: /* @__PURE__ */ s.jsxs(_a, { title: o.text("revokeTitle"), description: o.text("revokeDescription"), children: [
    /* @__PURE__ */ s.jsxs("div", { className: "pi-impact-key", children: [
      /* @__PURE__ */ s.jsx("code", { children: n.applicationKey }),
      /* @__PURE__ */ s.jsx("span", { children: "/" }),
      /* @__PURE__ */ s.jsx("code", { children: n.keyId }),
      /* @__PURE__ */ s.jsx("small", { children: n.publicKeyThumbprint })
    ] }),
    /* @__PURE__ */ s.jsxs("form", { className: "pi-form", onSubmit: w, children: [
      b ? /* @__PURE__ */ s.jsx(T0, { failure: b, i18n: o }) : null,
      /* @__PURE__ */ s.jsx(ye, { label: o.text("operationReason"), error: h, htmlFor: "pi-revoke-reason", children: /* @__PURE__ */ s.jsx(No, { id: "pi-revoke-reason", value: f, onChange: (k) => g(k.target.value), placeholder: o.text("revokeReasonPlaceholder"), rows: 3, maxLength: 512, "aria-invalid": !!h }) }),
      /* @__PURE__ */ s.jsxs("div", { className: "pi-dialog-actions", children: [
        /* @__PURE__ */ s.jsx(Sa, { asChild: !0, children: /* @__PURE__ */ s.jsx($, { type: "button", disabled: x, children: o.text("cancel") }) }),
        /* @__PURE__ */ s.jsx($, { type: "submit", variant: "danger", disabled: x, children: x ? o.text("revoking") : o.text("confirmRevoke") })
      ] })
    ] })
  ] }) });
}
function T0({ failure: n, i18n: a }) {
  return /* @__PURE__ */ s.jsxs("div", { className: "pi-inline-error", role: "alert", children: [
    /* @__PURE__ */ s.jsx(ct, { "aria-hidden": "true", size: 17 }),
    z0(n, a)
  ] });
}
function z0(n, a) {
  return n ? n.status === 401 ? a.text("sessionExpired") : n.status === 403 ? a.text("forbidden") : n.status === 404 ? a.text("notFound") : n.status === 409 ? a.text("conflict") : a.text("genericError") : a.text("genericError");
}
function Eo({ kind: n, title: a, body: r, action: o }) {
  return /* @__PURE__ */ s.jsxs("div", { className: `pi-state pi-state--${n}`, children: [
    n === "loading" ? /* @__PURE__ */ s.jsx("span", { className: "pi-spinner", "aria-hidden": "true" }) : n === "error" ? /* @__PURE__ */ s.jsx(ct, { "aria-hidden": "true", size: 22 }) : /* @__PURE__ */ s.jsx(pr, { "aria-hidden": "true", size: 22 }),
    /* @__PURE__ */ s.jsx("strong", { children: a }),
    r ? /* @__PURE__ */ s.jsx("p", { children: r }) : null,
    o
  ] });
}
function ug({ item: n, i18n: a }) {
  const r = N0(n);
  return /* @__PURE__ */ s.jsx(fn, { tone: r === "active" ? "success" : r === "expired" ? "warning" : "danger", children: a.text(r) });
}
function fa({ label: n, value: a, code: r = !1 }) {
  return /* @__PURE__ */ s.jsxs("div", { className: "pi-definition", children: [
    /* @__PURE__ */ s.jsx("span", { className: "pi-definition-label", children: n }),
    /* @__PURE__ */ s.jsx("span", { className: r ? "pi-code" : void 0, children: a })
  ] });
}
function zR({ item: n, i18n: a, onOpen: r }) {
  return /* @__PURE__ */ s.jsxs("button", { className: "pi-mobile-card", onClick: (o) => r(o.currentTarget), children: [
    /* @__PURE__ */ s.jsxs("span", { children: [
      /* @__PURE__ */ s.jsx("code", { children: n.applicationKey }),
      /* @__PURE__ */ s.jsx(ug, { item: n, i18n: a })
    ] }),
    /* @__PURE__ */ s.jsx("strong", { children: n.keyId }),
    /* @__PURE__ */ s.jsxs("small", { children: [
      a.text("fingerprint"),
      ": ",
      D0(n.publicKeyThumbprint)
    ] })
  ] });
}
function ap(n, a) {
  return { accessorKey: n, header: a, cell: ({ getValue: r }) => /* @__PURE__ */ s.jsx("code", { className: "pi-code", children: String(r()) }) };
}
function DR(n, a) {
  const r = {
    applicationKey: "application",
    keyId: "keyId",
    subjectId: "subject",
    status: "status",
    publicKeyThumbprint: "fingerprint",
    expires: "expires"
  };
  return r[n] ? a.text(r[n]) : n;
}
function D0(n) {
  return n.length <= 18 ? n : `${n.slice(0, 9)}…${n.slice(-7)}`;
}
function N0(n) {
  return n.status === "revoked" ? "revoked" : n.expiresAtMillis !== void 0 && n.expiresAtMillis <= Date.now() ? "expired" : "active";
}
function dg(n) {
  return n.status === "active" && (n.expiresAtMillis === void 0 || n.expiresAtMillis > Date.now());
}
function wc(n) {
  return `${n.applicationKey}\0${n.keyId}`;
}
function NR(n, a) {
  return n.applicationKey === a.applicationKey && n.keyId === a.keyId;
}
function Rc(n, a) {
  setTimeout(() => {
    const r = n != null && n.isConnected ? n : a != null && a.isConnected ? a : void 0;
    r == null || r.focus();
  }, 0);
}
const Hp = "praxis-identity-module-v0.7.0";
let lp = 0;
function OR(n, a) {
  return vr(n, a, /* @__PURE__ */ s.jsx(RR, { host: a }));
}
function MR(n, a) {
  return vr(n, a, /* @__PURE__ */ s.jsx(p2, { host: a }));
}
function kR(n, a) {
  return vr(n, a, /* @__PURE__ */ s.jsx(r2, { host: a }));
}
function HR(n, a) {
  return vr(n, a, /* @__PURE__ */ s.jsx(M2, { host: a }));
}
function UR(n, a) {
  return vr(n, a, /* @__PURE__ */ s.jsx(Z2, { host: a }));
}
function LR(n, a) {
  return vr(n, a, /* @__PURE__ */ s.jsx(cR, { host: a }));
}
function vr(n, a, r) {
  if (!(n instanceof HTMLElement)) throw new TypeError("Praxis Identity mount container is invalid");
  N1(a), IR(), lp += 1;
  const o = NC.createRoot(n);
  o.render(r);
  let d = !0;
  return {
    unmount() {
      var f;
      d && (d = !1, o.unmount(), lp -= 1, lp === 0 && ((f = document.querySelector(`style[data-praxis-module="${Hp}"]`)) == null || f.remove()));
    }
  };
}
function IR() {
  if (document.querySelector(`style[data-praxis-module="${Hp}"]`)) return;
  const n = document.createElement("style");
  n.dataset.praxisModule = Hp, n.textContent = OC, document.head.append(n);
}
var Hx;
(Hx = window.__PRAXIS_CONSOLE_SOURCE_MODULE_REGISTRY_V1__) == null || Hx.register({
  moduleKey: "praxis-identity",
  ownerService: "praxis-identity",
  version: "0.7.0",
  exports: { mountPraxisIdentityModule: OR, mountPraxisIdentityOrganizationsModule: MR, mountPraxisIdentityMembersModule: kR, mountPraxisIdentityRolesModule: HR, mountPraxisIdentityServiceAccountsModule: UR, mountPraxisIdentitySSOModule: LR }
});
export {
  kR as mountPraxisIdentityMembersModule,
  OR as mountPraxisIdentityModule,
  MR as mountPraxisIdentityOrganizationsModule,
  HR as mountPraxisIdentityRolesModule,
  LR as mountPraxisIdentitySSOModule,
  UR as mountPraxisIdentityServiceAccountsModule
};
