function h1(n, l) {
  for (var s = 0; s < l.length; s++) {
    const o = l[s];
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
function y1(n) {
  return n && n.__esModule && Object.prototype.hasOwnProperty.call(n, "default") ? n.default : n;
}
var Md = { exports: {} }, Er = {};
/**
 * @license React
 * react-jsx-runtime.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Dy;
function v1() {
  if (Dy) return Er;
  Dy = 1;
  var n = Symbol.for("react.transitional.element"), l = Symbol.for("react.fragment");
  function s(o, d, f) {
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
  return Er.Fragment = l, Er.jsx = s, Er.jsxs = s, Er;
}
var My;
function b1() {
  return My || (My = 1, Md.exports = v1()), Md.exports;
}
var c = b1(), Hd = { exports: {} }, wr = {}, kd = { exports: {} }, Ud = {};
/**
 * @license React
 * scheduler.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Hy;
function x1() {
  return Hy || (Hy = 1, (function(n) {
    function l(P, q) {
      var X = P.length;
      P.push(q);
      e: for (; 0 < X; ) {
        var se = X - 1 >>> 1, me = P[se];
        if (0 < d(me, q))
          P[se] = q, P[X] = me, X = se;
        else break e;
      }
    }
    function s(P) {
      return P.length === 0 ? null : P[0];
    }
    function o(P) {
      if (P.length === 0) return null;
      var q = P[0], X = P.pop();
      if (X !== q) {
        P[0] = X;
        e: for (var se = 0, me = P.length, Re = me >>> 1; se < Re; ) {
          var Le = 2 * (se + 1) - 1, bt = P[Le], S = Le + 1, L = P[S];
          if (0 > d(bt, X))
            S < me && 0 > d(L, bt) ? (P[se] = L, P[S] = X, se = S) : (P[se] = bt, P[Le] = X, se = Le);
          else if (S < me && 0 > d(L, X))
            P[se] = L, P[S] = X, se = S;
          else break e;
        }
      }
      return q;
    }
    function d(P, q) {
      var X = P.sortIndex - q.sortIndex;
      return X !== 0 ? X : P.id - q.id;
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
    var b = [], x = [], C = 1, y = null, E = 3, j = !1, D = !1, z = !1, U = !1, M = typeof setTimeout == "function" ? setTimeout : null, F = typeof clearTimeout == "function" ? clearTimeout : null, G = typeof setImmediate < "u" ? setImmediate : null;
    function te(P) {
      for (var q = s(x); q !== null; ) {
        if (q.callback === null) o(x);
        else if (q.startTime <= P)
          o(x), q.sortIndex = q.expirationTime, l(b, q);
        else break;
        q = s(x);
      }
    }
    function N(P) {
      if (z = !1, te(P), !D)
        if (s(b) !== null)
          D = !0, K || (K = !0, oe());
        else {
          var q = s(x);
          q !== null && Ne(N, q.startTime - P);
        }
    }
    var K = !1, I = -1, Y = 5, ue = -1;
    function fe() {
      return U ? !0 : !(n.unstable_now() - ue < Y);
    }
    function ve() {
      if (U = !1, K) {
        var P = n.unstable_now();
        ue = P;
        var q = !0;
        try {
          e: {
            D = !1, z && (z = !1, F(I), I = -1), j = !0;
            var X = E;
            try {
              t: {
                for (te(P), y = s(b); y !== null && !(y.expirationTime > P && fe()); ) {
                  var se = y.callback;
                  if (typeof se == "function") {
                    y.callback = null, E = y.priorityLevel;
                    var me = se(
                      y.expirationTime <= P
                    );
                    if (P = n.unstable_now(), typeof me == "function") {
                      y.callback = me, te(P), q = !0;
                      break t;
                    }
                    y === s(b) && o(b), te(P);
                  } else o(b);
                  y = s(b);
                }
                if (y !== null) q = !0;
                else {
                  var Re = s(x);
                  Re !== null && Ne(
                    N,
                    Re.startTime - P
                  ), q = !1;
                }
              }
              break e;
            } finally {
              y = null, E = X, j = !1;
            }
            q = void 0;
          }
        } finally {
          q ? oe() : K = !1;
        }
      }
    }
    var oe;
    if (typeof G == "function")
      oe = function() {
        G(ve);
      };
    else if (typeof MessageChannel < "u") {
      var ze = new MessageChannel(), ke = ze.port2;
      ze.port1.onmessage = ve, oe = function() {
        ke.postMessage(null);
      };
    } else
      oe = function() {
        M(ve, 0);
      };
    function Ne(P, q) {
      I = M(function() {
        P(n.unstable_now());
      }, q);
    }
    n.unstable_IdlePriority = 5, n.unstable_ImmediatePriority = 1, n.unstable_LowPriority = 4, n.unstable_NormalPriority = 3, n.unstable_Profiling = null, n.unstable_UserBlockingPriority = 2, n.unstable_cancelCallback = function(P) {
      P.callback = null;
    }, n.unstable_forceFrameRate = function(P) {
      0 > P || 125 < P ? console.error(
        "forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"
      ) : Y = 0 < P ? Math.floor(1e3 / P) : 5;
    }, n.unstable_getCurrentPriorityLevel = function() {
      return E;
    }, n.unstable_next = function(P) {
      switch (E) {
        case 1:
        case 2:
        case 3:
          var q = 3;
          break;
        default:
          q = E;
      }
      var X = E;
      E = q;
      try {
        return P();
      } finally {
        E = X;
      }
    }, n.unstable_requestPaint = function() {
      U = !0;
    }, n.unstable_runWithPriority = function(P, q) {
      switch (P) {
        case 1:
        case 2:
        case 3:
        case 4:
        case 5:
          break;
        default:
          P = 3;
      }
      var X = E;
      E = P;
      try {
        return q();
      } finally {
        E = X;
      }
    }, n.unstable_scheduleCallback = function(P, q, X) {
      var se = n.unstable_now();
      switch (typeof X == "object" && X !== null ? (X = X.delay, X = typeof X == "number" && 0 < X ? se + X : se) : X = se, P) {
        case 1:
          var me = -1;
          break;
        case 2:
          me = 250;
          break;
        case 5:
          me = 1073741823;
          break;
        case 4:
          me = 1e4;
          break;
        default:
          me = 5e3;
      }
      return me = X + me, P = {
        id: C++,
        callback: q,
        priorityLevel: P,
        startTime: X,
        expirationTime: me,
        sortIndex: -1
      }, X > se ? (P.sortIndex = X, l(x, P), s(b) === null && P === s(x) && (z ? (F(I), I = -1) : z = !0, Ne(N, X - se))) : (P.sortIndex = me, l(b, P), D || j || (D = !0, K || (K = !0, oe()))), P;
    }, n.unstable_shouldYield = fe, n.unstable_wrapCallback = function(P) {
      var q = E;
      return function() {
        var X = E;
        E = q;
        try {
          return P.apply(this, arguments);
        } finally {
          E = X;
        }
      };
    };
  })(Ud)), Ud;
}
var ky;
function S1() {
  return ky || (ky = 1, kd.exports = x1()), kd.exports;
}
var Ld = { exports: {} }, be = {};
/**
 * @license React
 * react.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Uy;
function _1() {
  if (Uy) return be;
  Uy = 1;
  var n = Symbol.for("react.transitional.element"), l = Symbol.for("react.portal"), s = Symbol.for("react.fragment"), o = Symbol.for("react.strict_mode"), d = Symbol.for("react.profiler"), f = Symbol.for("react.consumer"), g = Symbol.for("react.context"), h = Symbol.for("react.forward_ref"), b = Symbol.for("react.suspense"), x = Symbol.for("react.memo"), C = Symbol.for("react.lazy"), y = Symbol.for("react.activity"), E = Symbol.for("react.view_transition"), j = Symbol.iterator;
  function D(S) {
    return S === null || typeof S != "object" ? null : (S = j && S[j] || S["@@iterator"], typeof S == "function" ? S : null);
  }
  var z = {
    isMounted: function() {
      return !1;
    },
    enqueueForceUpdate: function() {
    },
    enqueueReplaceState: function() {
    },
    enqueueSetState: function() {
    }
  }, U = Object.assign, M = {};
  function F(S, L, Z) {
    this.props = S, this.context = L, this.refs = M, this.updater = Z || z;
  }
  F.prototype.isReactComponent = {}, F.prototype.setState = function(S, L) {
    if (typeof S != "object" && typeof S != "function" && S != null)
      throw Error(
        "takes an object of state variables to update or a function which returns an object of state variables."
      );
    this.updater.enqueueSetState(this, S, L, "setState");
  }, F.prototype.forceUpdate = function(S) {
    this.updater.enqueueForceUpdate(this, S, "forceUpdate");
  };
  function G() {
  }
  G.prototype = F.prototype;
  function te(S, L, Z) {
    this.props = S, this.context = L, this.refs = M, this.updater = Z || z;
  }
  var N = te.prototype = new G();
  N.constructor = te, U(N, F.prototype), N.isPureReactComponent = !0;
  var K = Array.isArray;
  function I() {
  }
  var Y = { H: null, A: null, T: null, S: null }, ue = Object.prototype.hasOwnProperty;
  function fe(S, L, Z) {
    var ee = Z.ref;
    return {
      $$typeof: n,
      type: S,
      key: L,
      ref: ee !== void 0 ? ee : null,
      props: Z
    };
  }
  function ve(S, L) {
    return fe(S.type, L, S.props);
  }
  function oe(S) {
    return typeof S == "object" && S !== null && S.$$typeof === n;
  }
  function ze(S) {
    var L = { "=": "=0", ":": "=2" };
    return "$" + S.replace(/[=:]/g, function(Z) {
      return L[Z];
    });
  }
  var ke = /\/+/g;
  function Ne(S, L) {
    return typeof S == "object" && S !== null && S.key != null ? ze("" + S.key) : L.toString(36);
  }
  function P(S) {
    switch (S.status) {
      case "fulfilled":
        return S.value;
      case "rejected":
        throw S.reason;
      default:
        switch (typeof S.status == "string" ? S.then(I, I) : (S.status = "pending", S.then(
          function(L) {
            S.status === "pending" && (S.status = "fulfilled", S.value = L);
          },
          function(L) {
            S.status === "pending" && (S.status = "rejected", S.reason = L);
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
  function q(S, L, Z, ee, pe) {
    var xe = typeof S;
    (xe === "undefined" || xe === "boolean") && (S = null);
    var Ee = !1;
    if (S === null) Ee = !0;
    else
      switch (xe) {
        case "bigint":
        case "string":
        case "number":
          Ee = !0;
          break;
        case "object":
          switch (S.$$typeof) {
            case n:
            case l:
              Ee = !0;
              break;
            case C:
              return Ee = S._init, q(
                Ee(S._payload),
                L,
                Z,
                ee,
                pe
              );
          }
      }
    if (Ee)
      return pe = pe(S), Ee = ee === "" ? "." + Ne(S, 0) : ee, K(pe) ? (Z = "", Ee != null && (Z = Ee.replace(ke, "$&/") + "/"), q(pe, L, Z, "", function(dt) {
        return dt;
      })) : pe != null && (oe(pe) && (pe = ve(
        pe,
        Z + (pe.key == null || S && S.key === pe.key ? "" : ("" + pe.key).replace(
          ke,
          "$&/"
        ) + "/") + Ee
      )), L.push(pe)), 1;
    Ee = 0;
    var ie = ee === "" ? "." : ee + ":";
    if (K(S))
      for (var de = 0; de < S.length; de++)
        ee = S[de], xe = ie + Ne(ee, de), Ee += q(
          ee,
          L,
          Z,
          xe,
          pe
        );
    else if (de = D(S), typeof de == "function")
      for (S = de.call(S), de = 0; !(ee = S.next()).done; )
        ee = ee.value, xe = ie + Ne(ee, de++), Ee += q(
          ee,
          L,
          Z,
          xe,
          pe
        );
    else if (xe === "object") {
      if (typeof S.then == "function")
        return q(
          P(S),
          L,
          Z,
          ee,
          pe
        );
      throw L = String(S), Error(
        "Objects are not valid as a React child (found: " + (L === "[object Object]" ? "object with keys {" + Object.keys(S).join(", ") + "}" : L) + "). If you meant to render a collection of children, use an array instead."
      );
    }
    return Ee;
  }
  function X(S, L, Z) {
    if (S == null) return S;
    var ee = [], pe = 0;
    return q(S, ee, "", "", function(xe) {
      return L.call(Z, xe, pe++);
    }), ee;
  }
  function se(S) {
    if (S._status === -1) {
      var L = S._result, Z = L();
      Z.then(
        function(ee) {
          (S._status === 0 || S._status === -1) && (S._status = 1, S._result = ee, Z.status === void 0 && (Z.status = "fulfilled", Z.value = ee));
        },
        function(ee) {
          (S._status === 0 || S._status === -1) && (S._status = 2, S._result = ee, Z.status === void 0 && (Z.status = "rejected", Z.reason = ee));
        }
      ), S._status === -1 && (S._status = 0, S._result = Z);
    }
    if (S._status === 1) return S._result.default;
    throw S._result;
  }
  var me = typeof reportError == "function" ? reportError : function(S) {
    if (typeof window == "object" && typeof window.ErrorEvent == "function") {
      var L = new window.ErrorEvent("error", {
        bubbles: !0,
        cancelable: !0,
        message: typeof S == "object" && S !== null && typeof S.message == "string" ? String(S.message) : String(S),
        error: S
      });
      if (!window.dispatchEvent(L)) return;
    } else if (typeof process == "object" && typeof process.emit == "function") {
      process.emit("uncaughtException", S);
      return;
    }
    console.error(S);
  };
  function Re(S) {
    var L = Y.T, Z = {};
    Z.types = L !== null ? L.types : null, Y.T = Z;
    try {
      var ee = S(), pe = Y.S;
      pe !== null && pe(Z, ee), typeof ee == "object" && ee !== null && typeof ee.then == "function" && ee.then(I, me);
    } catch (xe) {
      me(xe);
    } finally {
      L !== null && Z.types !== null && (L.types = Z.types), Y.T = L;
    }
  }
  function Le(S) {
    var L = Y.T;
    if (L !== null) {
      var Z = L.types;
      Z === null ? L.types = [S] : Z.indexOf(S) === -1 && Z.push(S);
    } else Re(Le.bind(null, S));
  }
  var bt = {
    map: X,
    forEach: function(S, L, Z) {
      X(
        S,
        function() {
          L.apply(this, arguments);
        },
        Z
      );
    },
    count: function(S) {
      var L = 0;
      return X(S, function() {
        L++;
      }), L;
    },
    toArray: function(S) {
      return X(S, function(L) {
        return L;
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
  return be.Activity = y, be.Children = bt, be.Component = F, be.Fragment = s, be.Profiler = d, be.PureComponent = te, be.StrictMode = o, be.Suspense = b, be.ViewTransition = E, be.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = Y, be.__COMPILER_RUNTIME = {
    __proto__: null,
    c: function(S) {
      return Y.H.useMemoCache(S);
    }
  }, be.addTransitionType = Le, be.cache = function(S) {
    return function() {
      return S.apply(null, arguments);
    };
  }, be.cacheSignal = function() {
    return null;
  }, be.cloneElement = function(S, L, Z) {
    if (S == null)
      throw Error(
        "The argument must be a React element, but you passed " + S + "."
      );
    var ee = U({}, S.props), pe = S.key;
    if (L != null)
      for (xe in L.key !== void 0 && (pe = "" + L.key), L)
        !ue.call(L, xe) || xe === "key" || xe === "__self" || xe === "__source" || xe === "ref" && L.ref === void 0 || (ee[xe] = L[xe]);
    var xe = arguments.length - 2;
    if (xe === 1) ee.children = Z;
    else if (1 < xe) {
      for (var Ee = Array(xe), ie = 0; ie < xe; ie++)
        Ee[ie] = arguments[ie + 2];
      ee.children = Ee;
    }
    return fe(S.type, pe, ee);
  }, be.createContext = function(S) {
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
  }, be.createElement = function(S, L, Z) {
    var ee, pe = {}, xe = null;
    if (L != null)
      for (ee in L.key !== void 0 && (xe = "" + L.key), L)
        ue.call(L, ee) && ee !== "key" && ee !== "__self" && ee !== "__source" && (pe[ee] = L[ee]);
    var Ee = arguments.length - 2;
    if (Ee === 1) pe.children = Z;
    else if (1 < Ee) {
      for (var ie = Array(Ee), de = 0; de < Ee; de++)
        ie[de] = arguments[de + 2];
      pe.children = ie;
    }
    if (S && S.defaultProps)
      for (ee in Ee = S.defaultProps, Ee)
        pe[ee] === void 0 && (pe[ee] = Ee[ee]);
    return fe(S, xe, pe);
  }, be.createRef = function() {
    return { current: null };
  }, be.forwardRef = function(S) {
    return { $$typeof: h, render: S };
  }, be.isValidElement = oe, be.lazy = function(S) {
    return {
      $$typeof: C,
      _payload: { _status: -1, _result: S },
      _init: se
    };
  }, be.memo = function(S, L) {
    return {
      $$typeof: x,
      type: S,
      compare: L === void 0 ? null : L
    };
  }, be.startTransition = Re, be.unstable_useCacheRefresh = function() {
    return Y.H.useCacheRefresh();
  }, be.use = function(S) {
    return Y.H.use(S);
  }, be.useActionState = function(S, L, Z) {
    return Y.H.useActionState(S, L, Z);
  }, be.useCallback = function(S, L) {
    return Y.H.useCallback(S, L);
  }, be.useContext = function(S) {
    return Y.H.useContext(S);
  }, be.useDebugValue = function() {
  }, be.useDeferredValue = function(S, L) {
    return Y.H.useDeferredValue(S, L);
  }, be.useEffect = function(S, L) {
    return Y.H.useEffect(S, L);
  }, be.useEffectEvent = function(S) {
    return Y.H.useEffectEvent(S);
  }, be.useId = function() {
    return Y.H.useId();
  }, be.useImperativeHandle = function(S, L, Z) {
    return Y.H.useImperativeHandle(S, L, Z);
  }, be.useInsertionEffect = function(S, L) {
    return Y.H.useInsertionEffect(S, L);
  }, be.useLayoutEffect = function(S, L) {
    return Y.H.useLayoutEffect(S, L);
  }, be.useMemo = function(S, L) {
    return Y.H.useMemo(S, L);
  }, be.useOptimistic = function(S, L) {
    return Y.H.useOptimistic(S, L);
  }, be.useReducer = function(S, L, Z) {
    return Y.H.useReducer(S, L, Z);
  }, be.useRef = function(S) {
    return Y.H.useRef(S);
  }, be.useState = function(S) {
    return Y.H.useState(S);
  }, be.useSyncExternalStore = function(S, L, Z) {
    return Y.H.useSyncExternalStore(
      S,
      L,
      Z
    );
  }, be.useTransition = function() {
    return Y.H.useTransition();
  }, be.version = "19.3.1", be;
}
var Ly;
function Mf() {
  return Ly || (Ly = 1, Ld.exports = _1()), Ld.exports;
}
var Bd = { exports: {} }, Rt = {};
/**
 * @license React
 * react-dom.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var By;
function C1() {
  if (By) return Rt;
  By = 1;
  var n = Mf();
  function l(C) {
    var y = "https://react.dev/errors/" + C;
    if (1 < arguments.length) {
      y += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var E = 2; E < arguments.length; E++)
        y += "&args[]=" + encodeURIComponent(arguments[E]);
    }
    return "Minified React error #" + C + "; visit " + y + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function s() {
  }
  var o = {
    d: {
      f: s,
      r: function() {
        throw Error(l(522));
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
  }, d = Symbol.for("react.portal"), f = Symbol.for("react.recoverable"), g = Symbol.for("react.optimistic_key");
  function h(C, y, E) {
    var j = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
    return {
      $$typeof: d,
      key: j == null ? null : j === g ? g : "" + j,
      children: C,
      containerInfo: y,
      implementation: E
    };
  }
  var b = n.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  function x(C, y) {
    if (C === "font") return "";
    if (typeof y == "string")
      return y === "use-credentials" ? y : "";
  }
  return Rt.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = o, Rt.browser = function(C) {
    return { $$typeof: f, _reason: C };
  }, Rt.createPortal = function(C, y) {
    var E = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
    if (!y || y.nodeType !== 1 && y.nodeType !== 9 && y.nodeType !== 11)
      throw Error(l(299));
    return h(C, y, null, E);
  }, Rt.flushSync = function(C) {
    var y = b.T, E = o.p;
    try {
      if (b.T = null, o.p = 2, C) return C();
    } finally {
      b.T = y, o.p = E, o.d.f();
    }
  }, Rt.preconnect = function(C, y) {
    typeof C == "string" && (y ? (y = y.crossOrigin, y = typeof y == "string" ? y === "use-credentials" ? y : "" : void 0) : y = null, o.d.C(C, y));
  }, Rt.prefetchDNS = function(C) {
    typeof C == "string" && o.d.D(C);
  }, Rt.preinit = function(C, y) {
    if (typeof C == "string" && y && typeof y.as == "string") {
      var E = y.as, j = x(E, y.crossOrigin), D = typeof y.integrity == "string" ? y.integrity : void 0, z = typeof y.fetchPriority == "string" ? y.fetchPriority : void 0;
      E === "style" ? o.d.S(
        C,
        typeof y.precedence == "string" ? y.precedence : void 0,
        {
          crossOrigin: j,
          integrity: D,
          fetchPriority: z
        }
      ) : E === "script" && o.d.X(C, {
        crossOrigin: j,
        integrity: D,
        fetchPriority: z,
        nonce: typeof y.nonce == "string" ? y.nonce : void 0
      });
    }
  }, Rt.preinitModule = function(C, y) {
    if (typeof C == "string")
      if (typeof y == "object" && y !== null) {
        if (y.as == null || y.as === "script") {
          var E = x(
            y.as,
            y.crossOrigin
          );
          o.d.M(C, {
            crossOrigin: E,
            integrity: typeof y.integrity == "string" ? y.integrity : void 0,
            nonce: typeof y.nonce == "string" ? y.nonce : void 0,
            fetchPriority: typeof y.fetchPriority == "string" ? y.fetchPriority : void 0
          });
        }
      } else y == null && o.d.M(C);
  }, Rt.preload = function(C, y) {
    if (typeof C == "string" && typeof y == "object" && y !== null && typeof y.as == "string") {
      var E = y.as, j = x(E, y.crossOrigin);
      o.d.L(C, E, {
        crossOrigin: j,
        integrity: typeof y.integrity == "string" ? y.integrity : void 0,
        nonce: typeof y.nonce == "string" ? y.nonce : void 0,
        type: typeof y.type == "string" ? y.type : void 0,
        fetchPriority: typeof y.fetchPriority == "string" ? y.fetchPriority : void 0,
        referrerPolicy: typeof y.referrerPolicy == "string" ? y.referrerPolicy : void 0,
        imageSrcSet: typeof y.imageSrcSet == "string" ? y.imageSrcSet : void 0,
        imageSizes: typeof y.imageSizes == "string" ? y.imageSizes : void 0,
        media: typeof y.media == "string" ? y.media : void 0
      });
    }
  }, Rt.preloadModule = function(C, y) {
    if (typeof C == "string")
      if (y) {
        var E = x(y.as, y.crossOrigin);
        o.d.m(C, {
          as: typeof y.as == "string" && y.as !== "script" ? y.as : void 0,
          crossOrigin: E,
          integrity: typeof y.integrity == "string" ? y.integrity : void 0,
          nonce: typeof y.nonce == "string" ? y.nonce : void 0,
          fetchPriority: typeof y.fetchPriority == "string" ? y.fetchPriority : void 0
        });
      } else o.d.m(C);
  }, Rt.requestFormReset = function(C) {
    o.d.r(C);
  }, Rt.unstable_batchedUpdates = function(C, y) {
    return C(y);
  }, Rt.useFormState = function(C, y, E) {
    return b.H.useFormState(C, y, E);
  }, Rt.useFormStatus = function() {
    return b.H.useHostTransitionStatus();
  }, Rt.version = "19.3.1", Rt;
}
var Vy;
function jv() {
  if (Vy) return Bd.exports;
  Vy = 1;
  function n() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n);
      } catch (l) {
        console.error(l);
      }
  }
  return n(), Bd.exports = C1(), Bd.exports;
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
var Iy;
function E1() {
  if (Iy) return wr;
  Iy = 1;
  var n = S1(), l = Mf(), s = jv();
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
  function b(e) {
    if (f(e) !== e)
      throw Error(o(188));
  }
  function x(e) {
    var t = e.alternate;
    if (!t) {
      if (t = f(e), t === null) throw Error(o(188));
      return t !== e ? null : e;
    }
    for (var i = e, a = t; ; ) {
      var r = i.return;
      if (r === null) break;
      var u = r.alternate;
      if (u === null) {
        if (a = r.return, a !== null) {
          i = a;
          continue;
        }
        break;
      }
      if (r.child === u.child) {
        for (u = r.child; u; ) {
          if (u === i) return b(r), e;
          if (u === a) return b(r), t;
          u = u.sibling;
        }
        throw Error(o(188));
      }
      if (i.return !== a.return) i = r, a = u;
      else {
        for (var p = !1, m = r.child; m; ) {
          if (m === i) {
            p = !0, i = r, a = u;
            break;
          }
          if (m === a) {
            p = !0, a = r, i = u;
            break;
          }
          m = m.sibling;
        }
        if (!p) {
          for (m = u.child; m; ) {
            if (m === i) {
              p = !0, i = u, a = r;
              break;
            }
            if (m === a) {
              p = !0, a = u, i = r;
              break;
            }
            m = m.sibling;
          }
          if (!p) throw Error(o(189));
        }
      }
      if (i.alternate !== a) throw Error(o(190));
    }
    if (i.tag !== 3) throw Error(o(188));
    return i.stateNode.current === i ? e : t;
  }
  function C(e) {
    var t = e.tag;
    if (t === 5 || t === 26 || t === 27 || t === 6) return e;
    for (e = e.child; e !== null; ) {
      if (t = C(e), t !== null) return t;
      e = e.sibling;
    }
    return null;
  }
  function y(e, t, i, a, r, u) {
    for (; e !== null; ) {
      if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && i(e, a, r, u) || (e.tag !== 22 || e.memoizedState === null) && (t || e.tag !== 5 && e.tag !== 27) && y(
        e.child,
        t,
        i,
        a,
        r,
        u
      ))
        return !0;
      e = e.sibling;
    }
    return !1;
  }
  function E(e) {
    for (e = e.return; e !== null; ) {
      if (e.tag === 3 || e.tag === 5 || e.tag === 27) return e;
      e = e.return;
    }
    return null;
  }
  function j(e) {
    var t = !1;
    for (e = e.return; e !== null && (e.tag === 4 && (t = !0), !(e.tag === 3 || e.tag === 5 || e.tag === 27)); )
      e = e.return;
    return t;
  }
  function D(e) {
    var t = [null, null], i = E(e);
    return i === null || z(
      t,
      e,
      i.child,
      { foundSelf: !1 }
    ), t;
  }
  function z(e, t, i, a) {
    for (; i !== null; ) {
      if (i === t) a.foundSelf = !0;
      else if (i.tag === 5 || i.tag === 27 || i.tag === 6) {
        if (a.foundSelf) return e[1] = i, !0;
        e[0] = i;
      } else if ((i.tag !== 22 || i.memoizedState === null) && z(
        e,
        t,
        i.child,
        a
      ))
        return !0;
      i = i.sibling;
    }
    return !1;
  }
  function U(e) {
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
  var M = null, F = null;
  function G(e, t, i) {
    return e === i ? !0 : e === t ? (M = e, !0) : !1;
  }
  function te(e, t, i) {
    return e === i ? (F = e, !1) : e === t ? (F !== null && (M = e), !0) : !1;
  }
  function N(e) {
    if (e === null) return null;
    do
      e = e === null ? null : e.return;
    while (e && e.tag !== 5 && e.tag !== 27 && e.tag !== 3);
    return e || null;
  }
  function K(e, t, i) {
    for (var a = 0, r = e; r; r = i(r)) a++;
    r = 0;
    for (var u = t; u; u = i(u)) r++;
    for (; 0 < a - r; ) e = i(e), a--;
    for (; 0 < r - a; ) t = i(t), r--;
    for (; a--; ) {
      if (e === t || t !== null && e === t.alternate)
        return e;
      e = i(e), t = i(t);
    }
    return null;
  }
  var I = Object.assign, Y = Symbol.for("react.element"), ue = Symbol.for("react.transitional.element"), fe = Symbol.for("react.portal"), ve = Symbol.for("react.fragment"), oe = Symbol.for("react.strict_mode"), ze = Symbol.for("react.profiler"), ke = Symbol.for("react.consumer"), Ne = Symbol.for("react.context"), P = Symbol.for("react.forward_ref"), q = Symbol.for("react.suspense"), X = Symbol.for("react.suspense_list"), se = Symbol.for("react.memo"), me = Symbol.for("react.lazy"), Re = Symbol.for("react.activity"), Le = Symbol.for("react.legacy_hidden"), bt = Symbol.for("react.memo_cache_sentinel"), S = Symbol.for("react.view_transition"), L = Symbol.for("react.recoverable"), Z = Symbol.iterator;
  function ee(e) {
    return e === null || typeof e != "object" ? null : (e = Z && e[Z] || e["@@iterator"], typeof e == "function" ? e : null);
  }
  var pe = Symbol.for("react.client.reference");
  function xe(e) {
    if (e == null) return null;
    if (typeof e == "function")
      return e.$$typeof === pe ? null : e.displayName || e.name || null;
    if (typeof e == "string") return e;
    switch (e) {
      case ve:
        return "Fragment";
      case ze:
        return "Profiler";
      case oe:
        return "StrictMode";
      case q:
        return "Suspense";
      case X:
        return "SuspenseList";
      case Re:
        return "Activity";
      case S:
        return "ViewTransition";
    }
    if (typeof e == "object")
      switch (e.$$typeof) {
        case fe:
          return "Portal";
        case Ne:
          return e.displayName || "Context";
        case ke:
          return (e._context.displayName || "Context") + ".Consumer";
        case P:
          var t = e.render;
          return e = e.displayName, e || (e = t.displayName || t.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
        case se:
          return t = e.displayName || null, t !== null ? t : xe(e.type) || "Memo";
        case me:
          t = e._payload, e = e._init;
          try {
            return xe(e(t));
          } catch {
          }
      }
    return null;
  }
  var Ee = Array.isArray, ie = l.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, de = s.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, dt = {
    pending: !1,
    data: null,
    method: null,
    action: null
  }, Kt = [], $ = -1;
  function Ce(e) {
    return { current: e };
  }
  function Q(e) {
    0 > $ || (e.current = Kt[$], Kt[$] = null, $--);
  }
  function re(e, t) {
    $++, Kt[$] = e.current, e.current = t;
  }
  var lt = Ce(null), ln = Ce(null), Tn = Ce(null), ja = Ce(null);
  function Ta(e, t) {
    switch (re(Tn, t), re(ln, e), re(lt, null), t.nodeType) {
      case 9:
      case 11:
        e = (e = t.documentElement) && (e = e.namespaceURI) ? qh(e) : 0;
        break;
      default:
        if (e = t.tagName, t = t.namespaceURI)
          t = qh(t), e = Gh(t, e);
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
    Q(lt), re(lt, e);
  }
  function J() {
    Q(lt), Q(ln), Q(Tn);
  }
  function je(e) {
    var t = e.memoizedState;
    t !== null && (hl._currentValue = t.memoizedState, re(ja, e)), t = lt.current;
    var i = Gh(t, e.type);
    t !== i && (re(ln, e), re(lt, i));
  }
  function xt(e) {
    ln.current === e && (Q(lt), Q(ln)), ja.current === e && (Q(ja), hl._currentValue = dt);
  }
  var yi, up;
  function vi(e) {
    if (yi === void 0)
      try {
        throw Error();
      } catch (i) {
        var t = i.stack.trim().match(/\n( *(at )?)/);
        yi = t && t[1] || "", up = -1 < i.stack.indexOf(`
    at`) ? " (<anonymous>)" : -1 < i.stack.indexOf("@") ? "@unknown:0:0" : "";
      }
    return `
` + yi + e + up;
  }
  var nu = !1;
  function iu(e, t) {
    if (!e || nu) return "";
    nu = !0;
    var i = Error.prepareStackTrace;
    Error.prepareStackTrace = void 0;
    try {
      var a = {
        DetermineComponentFrameRoot: function() {
          try {
            if (t) {
              var V = function() {
                throw Error();
              };
              if (Object.defineProperty(V.prototype, "props", {
                set: function() {
                  throw Error();
                }
              }), typeof Reflect == "object" && Reflect.construct) {
                try {
                  Reflect.construct(V, []);
                } catch (W) {
                  var R = W;
                }
                Reflect.construct(e, [], V);
              } else {
                try {
                  V.call();
                } catch (W) {
                  R = W;
                }
                V = !1;
                try {
                  var H = Object.getOwnPropertyDescriptor(
                    e.prototype,
                    "props"
                  );
                  Object.defineProperty(e.prototype, "props", {
                    configurable: !0,
                    set: function() {
                      throw Error();
                    }
                  }), V = !0, new e();
                } finally {
                  V && (H !== void 0 ? Object.defineProperty(e.prototype, "props", H) : delete e.prototype.props);
                }
              }
            } else {
              try {
                throw Error();
              } catch (W) {
                R = W;
              }
              (V = e()) && typeof V.catch == "function" && V.catch(function() {
              });
            }
          } catch (W) {
            if (W && R && typeof W.stack == "string")
              return [W.stack, R.stack];
          }
          return [null, null];
        }
      };
      a.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
      var r = Object.getOwnPropertyDescriptor(
        a.DetermineComponentFrameRoot,
        "name"
      );
      r && r.configurable && Object.defineProperty(
        a.DetermineComponentFrameRoot,
        "name",
        { value: "DetermineComponentFrameRoot" }
      );
      var u = a.DetermineComponentFrameRoot(), p = u[0], m = u[1];
      if (p && m) {
        var _ = p.split(`
`), O = m.split(`
`);
        for (r = a = 0; a < _.length && !_[a].includes("DetermineComponentFrameRoot"); )
          a++;
        for (; r < O.length && !O[r].includes(
          "DetermineComponentFrameRoot"
        ); )
          r++;
        if (a === _.length || r === O.length)
          for (a = _.length - 1, r = O.length - 1; 1 <= a && 0 <= r && _[a] !== O[r]; )
            r--;
        for (; 1 <= a && 0 <= r; a--, r--)
          if (_[a] !== O[r]) {
            if (a !== 1 || r !== 1)
              do
                if (a--, r--, 0 > r || _[a] !== O[r]) {
                  var k = `
` + _[a].replace(" at new ", " at ");
                  return e.displayName && k.includes("<anonymous>") && (k = k.replace("<anonymous>", e.displayName)), k;
                }
              while (1 <= a && 0 <= r);
            break;
          }
      }
    } finally {
      nu = !1, Error.prepareStackTrace = i;
    }
    return (i = e ? e.displayName || e.name : "") ? vi(i) : "";
  }
  function xb(e, t) {
    switch (e.tag) {
      case 26:
      case 27:
      case 5:
        return vi(e.type);
      case 16:
        return vi("Lazy");
      case 13:
        return e.child !== t && t !== null ? vi("Suspense Fallback") : vi("Suspense");
      case 19:
        return vi("SuspenseList");
      case 0:
      case 15:
        return iu(e.type, !1);
      case 11:
        return iu(e.type.render, !1);
      case 1:
        return iu(e.type, !0);
      case 31:
        return vi("Activity");
      case 30:
        return vi("ViewTransition");
      default:
        return "";
    }
  }
  function cp(e) {
    try {
      var t = "", i = null;
      do
        t += xb(e, i), i = e, e = e.return;
      while (e);
      return t;
    } catch (a) {
      return `
Error generating stack: ` + a.message + `
` + a.stack;
    }
  }
  var au = Object.prototype.hasOwnProperty, lu = n.unstable_scheduleCallback, ru = n.unstable_cancelCallback, Sb = n.unstable_shouldYield, _b = n.unstable_requestPaint, Ft = n.unstable_now, Cb = n.unstable_getCurrentPriorityLevel, dp = n.unstable_ImmediatePriority, fp = n.unstable_UserBlockingPriority, Gr = n.unstable_NormalPriority, Eb = n.unstable_LowPriority, pp = n.unstable_IdlePriority, wb = n.log, zb = n.unstable_setDisableYieldValue, Nl = null, Yt = null;
  function bi(e) {
    if (typeof wb == "function" && zb(e), Yt && typeof Yt.setStrictMode == "function")
      try {
        Yt.setStrictMode(Nl, e);
      } catch {
      }
  }
  var $t = Math.clz32 ? Math.clz32 : Tb, Rb = Math.log, jb = Math.LN2;
  function Tb(e) {
    return e >>>= 0, e === 0 ? 32 : 31 - (Rb(e) / jb | 0) | 0;
  }
  var Kr = 256, Fr = 262144, Yr = 4194304;
  function ta(e) {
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
  function $r(e, t, i) {
    var a = e.pendingLanes;
    if (a === 0) return 0;
    var r = 0, u = e.suspendedLanes, p = e.pingedLanes;
    e = e.warmLanes;
    var m = a & 134217727;
    return m !== 0 ? (a = m & ~u, a !== 0 ? r = ta(a) : (p &= m, p !== 0 ? r = ta(p) : i || (i = m & ~e, i !== 0 && (r = ta(i))))) : (m = a & ~u, m !== 0 ? r = ta(m) : p !== 0 ? r = ta(p) : i || (i = a & ~e, i !== 0 && (r = ta(i)))), r === 0 ? 0 : t !== 0 && t !== r && (t & u) === 0 && (u = r & -r, i = t & -t, u >= i || u === 32 && (i & 4194048) !== 0) ? t : r;
  }
  function Al(e, t) {
    return (e.pendingLanes & ~(e.suspendedLanes & ~e.pingedLanes) & t) === 0;
  }
  function gp(e, t) {
    (t & 8) !== 0 && (t |= t & 32);
    var i = e.entangledLanes;
    if (i !== 0)
      for (e = e.entanglements, i &= t; 0 < i; ) {
        var a = 31 - $t(i), r = 1 << a;
        t |= e[a], i &= ~r;
      }
    return t;
  }
  function Ob(e, t) {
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
  function mp() {
    var e = Yr;
    return Yr <<= 1, (Yr & 62914560) === 0 && (Yr = 4194304), e;
  }
  function ou(e) {
    for (var t = [], i = 0; 31 > i; i++) t.push(e);
    return t;
  }
  function Dl(e, t) {
    e.pendingLanes |= t, t !== 268435456 && (e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0);
  }
  function Nb(e, t, i, a, r, u) {
    var p = e.pendingLanes;
    e.pendingLanes = i, e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0, e.expiredLanes &= i, e.entangledLanes &= i, e.errorRecoveryDisabledLanes &= i, e.shellSuspendCounter = 0;
    var m = e.entanglements, _ = e.expirationTimes, O = e.hiddenUpdates;
    for (i = p & ~i; 0 < i; ) {
      var k = 31 - $t(i), V = 1 << k;
      m[k] = 0, _[k] = -1;
      var R = O[k];
      if (R !== null)
        for (O[k] = null, k = 0; k < R.length; k++) {
          var H = R[k];
          H !== null && (H.lane &= -536870913);
        }
      i &= ~V;
    }
    a !== 0 && hp(e, a, 0), u !== 0 && r === 0 && e.tag !== 0 && (e.suspendedLanes |= u & ~(p & ~t));
  }
  function hp(e, t, i) {
    e.pendingLanes |= t, e.suspendedLanes &= ~t;
    var a = 31 - $t(t);
    e.entangledLanes |= t, e.entanglements[a] = e.entanglements[a] | 1073741824 | i & 261930;
  }
  function yp(e, t) {
    var i = e.entangledLanes |= t;
    for (e = e.entanglements; i; ) {
      var a = 31 - $t(i), r = 1 << a;
      r & t | e[a] & t && (e[a] |= t), i &= ~r;
    }
  }
  function vp(e, t) {
    var i = t & -t;
    return i = (i & 42) !== 0 ? 1 : su(i), (i & (e.suspendedLanes | t)) !== 0 ? 0 : i;
  }
  function su(e) {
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
  function uu(e) {
    return e &= -e, 2 < e ? 8 < e ? (e & 134217727) !== 0 ? 32 : 268435456 : 8 : 2;
  }
  function bp() {
    var e = de.p;
    return e !== 0 ? e : (e = window.event, e === void 0 ? 32 : zy(e.type));
  }
  function xp(e, t) {
    var i = de.p;
    try {
      return de.p = e, t();
    } finally {
      de.p = i;
    }
  }
  var Yn = Math.random().toString(36).slice(2), St = "__reactFiber$" + Yn, kt = "__reactProps$" + Yn, Oa = "__reactContainer$" + Yn, Sp = "__reactEvents$" + Yn, Ab = "__reactListeners$" + Yn, Db = "__reactHandles$" + Yn, _p = "__reactResources$" + Yn, Ml = "__reactMarker$" + Yn, Xr = "__reactLoad$" + Yn;
  function Pr(e) {
    delete e[St], delete e[kt], delete e[Ab], delete e[Db];
  }
  function na(e) {
    var t;
    if (t = e[St]) return t;
    for (var i = e.parentNode; i; ) {
      if (t = i[Oa] || i[St]) {
        if (i = t.alternate, t.child !== null || i !== null && i.child !== null)
          for (e = ry(e); e !== null; ) {
            if (i = e[St]) return i;
            e = ry(e);
          }
        return t;
      }
      e = i, i = e.parentNode;
    }
    return null;
  }
  function Na(e) {
    if (e = e[St] || e[Oa]) {
      var t = e.tag;
      if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3)
        return e;
    }
    return null;
  }
  function Hl(e) {
    var t = e.tag;
    if (t === 5 || t === 26 || t === 27 || t === 6) return e.stateNode;
    throw Error(o(33));
  }
  function Aa(e) {
    var t = e[_p];
    return t || (t = e[_p] = { hoistableStyles: /* @__PURE__ */ new Map(), hoistableScripts: /* @__PURE__ */ new Map() }), t;
  }
  function gt(e) {
    e[Ml] = !0;
  }
  function Cp(e) {
    e[Xr] = void 0;
  }
  var Ep = /* @__PURE__ */ new Set(), wp = {};
  function ia(e, t) {
    Da(e, t), Da(e + "Capture", t);
  }
  function Da(e, t) {
    for (wp[e] = t, e = 0; e < t.length; e++)
      Ep.add(t[e]);
  }
  var Mb = RegExp(
    "^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"
  ), zp = {}, Rp = {};
  function Hb(e) {
    return au.call(Rp, e) ? !0 : au.call(zp, e) ? !1 : Mb.test(e) ? Rp[e] = !0 : (zp[e] = !0, !1);
  }
  var Ue = !1;
  function jp() {
    var e = Ue;
    return Ue = !1, e;
  }
  function Zr(e, t, i) {
    if (Hb(t))
      if (i === null) e.removeAttribute(t);
      else {
        switch (typeof i) {
          case "undefined":
          case "function":
          case "symbol":
            e.removeAttribute(t);
            return;
          case "boolean":
            var a = t.toLowerCase().slice(0, 5);
            if (a !== "data-" && a !== "aria-") {
              e.removeAttribute(t);
              return;
            }
        }
        e.setAttribute(t, i);
      }
  }
  function Qr(e, t, i) {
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
  function $n(e, t, i, a) {
    if (a === null) e.removeAttribute(i);
    else {
      switch (typeof a) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          e.removeAttribute(i);
          return;
      }
      e.setAttributeNS(t, i, a);
    }
  }
  function Xt(e) {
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
  function Tp(e) {
    var t = e.type;
    return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
  }
  function kb(e, t, i) {
    var a = Object.getOwnPropertyDescriptor(
      e.constructor.prototype,
      t
    );
    if (!e.hasOwnProperty(t) && typeof a < "u" && typeof a.get == "function" && typeof a.set == "function") {
      var r = a.get, u = a.set;
      return Object.defineProperty(e, t, {
        configurable: !0,
        get: function() {
          return r.call(this);
        },
        set: function(p) {
          i = "" + p, u.call(this, p);
        }
      }), Object.defineProperty(e, t, {
        enumerable: a.enumerable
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
  function cu(e) {
    if (!e._valueTracker) {
      var t = Tp(e) ? "checked" : "value";
      e._valueTracker = kb(
        e,
        t,
        "" + e[t]
      );
    }
  }
  function Op(e) {
    if (!e) return !1;
    var t = e._valueTracker;
    if (!t) return !0;
    var i = t.getValue(), a = "";
    return e && (a = Tp(e) ? e.checked ? "true" : "false" : e.value), e = a, e !== i ? (t.setValue(e), !0) : !1;
  }
  var Ub = /[\n"\\]/g;
  function rn(e) {
    return e.replace(
      Ub,
      function(t) {
        return "\\" + t.charCodeAt(0).toString(16) + " ";
      }
    );
  }
  function du(e, t, i, a, r, u, p, m) {
    e.name = "", p != null && typeof p != "function" && typeof p != "symbol" && typeof p != "boolean" ? e.type = p : e.removeAttribute("type"), t != null ? p === "number" ? (t === 0 && e.value === "" || e.value != t) && (e.value = "" + Xt(t)) : e.value !== "" + Xt(t) && (e.value = "" + Xt(t)) : p !== "submit" && p !== "reset" || e.removeAttribute("value"), t != null ? p === "number" && e.value == t ? fu(e, Xt(e.value)) : fu(e, Xt(t)) : i != null ? fu(e, Xt(i)) : a != null && e.removeAttribute("value"), r == null && u != null && (e.defaultChecked = !!u), r != null && (e.checked = r && typeof r != "function" && typeof r != "symbol"), m != null && typeof m != "function" && typeof m != "symbol" && typeof m != "boolean" ? e.name = "" + Xt(m) : e.removeAttribute("name");
  }
  function Np(e, t, i, a, r, u, p, m) {
    if (u != null && typeof u != "function" && typeof u != "symbol" && typeof u != "boolean" && (e.type = u), t != null || i != null) {
      if (!(u !== "submit" && u !== "reset" || t != null)) {
        cu(e);
        return;
      }
      i = i != null ? "" + Xt(i) : "", t = t != null ? "" + Xt(t) : i, m || t === e.value || (e.value = t), e.defaultValue = t;
    }
    a = a ?? r, a = typeof a != "function" && typeof a != "symbol" && !!a, e.checked = m ? e.checked : !!a, e.defaultChecked = !!a, p != null && typeof p != "function" && typeof p != "symbol" && typeof p != "boolean" && (e.name = p), cu(e);
  }
  function fu(e, t) {
    e.defaultValue !== "" + t && (e.defaultValue = "" + t);
  }
  function Ma(e, t, i, a) {
    if (e = e.options, t) {
      t = {};
      for (var r = 0; r < i.length; r++)
        t["$" + i[r]] = !0;
      for (i = 0; i < e.length; i++)
        r = t.hasOwnProperty("$" + e[i].value), e[i].selected !== r && (e[i].selected = r), r && a && (e[i].defaultSelected = !0);
    } else {
      for (i = "" + Xt(i), t = null, r = 0; r < e.length; r++) {
        if (e[r].value === i) {
          e[r].selected = !0, a && (e[r].defaultSelected = !0);
          return;
        }
        t !== null || e[r].disabled || (t = e[r]);
      }
      t !== null && (t.selected = !0);
    }
  }
  function Ap(e, t, i) {
    if (t != null && (t = "" + Xt(t), t !== e.value && (e.value = t), i == null)) {
      e.defaultValue !== t && (e.defaultValue = t);
      return;
    }
    e.defaultValue = i != null ? "" + Xt(i) : "";
  }
  function Dp(e, t, i, a) {
    if (t == null) {
      if (a != null) {
        if (i != null) throw Error(o(92));
        if (Ee(a)) {
          if (1 < a.length) throw Error(o(93));
          a = a[0];
        }
        i = a;
      }
      i == null && (i = ""), t = i;
    }
    i = Xt(t), e.defaultValue = i, a = e.textContent, a === i && a !== "" && a !== null && (e.value = a), cu(e);
  }
  function Ha(e, t) {
    if (t) {
      var i = e.firstChild;
      if (i && i === e.lastChild && i.nodeType === 3) {
        i.nodeValue = t;
        return;
      }
    }
    e.textContent = t;
  }
  var Lb = new Set(
    "animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(
      " "
    )
  );
  function Mp(e, t, i) {
    var a = t.indexOf("--") === 0;
    i == null || typeof i == "boolean" || i === "" ? a ? e.setProperty(t, "") : t === "float" ? e.cssFloat = "" : e[t] = "" : a ? e.setProperty(t, i) : typeof i != "number" || i === 0 || Lb.has(t) ? t === "float" ? e.cssFloat = i : e[t] = ("" + i).trim() : e[t] = i + "px";
  }
  function Hp(e, t, i) {
    if (t != null && typeof t != "object")
      throw Error(o(62));
    if (e = e.style, i != null) {
      for (var a in i)
        !i.hasOwnProperty(a) || t != null && t.hasOwnProperty(a) || (a.indexOf("--") === 0 ? e.setProperty(a, "") : a === "float" ? e.cssFloat = "" : e[a] = "", Ue = !0);
      for (var r in t)
        a = t[r], t.hasOwnProperty(r) && i[r] !== a && (Mp(e, r, a), Ue = !0);
    } else
      for (var u in t)
        t.hasOwnProperty(u) && Mp(e, u, t[u]);
  }
  function pu(e) {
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
  var Bb = /* @__PURE__ */ new Map([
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
  ]), Vb = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
  function Jr(e) {
    return Vb.test("" + e) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : e;
  }
  function On() {
  }
  var gu = null;
  function mu(e) {
    return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
  }
  var ka = null, Ua = null;
  function kp(e) {
    var t = Na(e);
    if (t && (e = t.stateNode)) {
      var i = e[kt] || null;
      e: switch (e = t.stateNode, t.type) {
        case "input":
          if (du(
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
              'input[name="' + rn(
                "" + t
              ) + '"][type="radio"]'
            ), t = 0; t < i.length; t++) {
              var a = i[t];
              if (a !== e && a.form === e.form) {
                var r = a[kt] || null;
                if (!r) throw Error(o(90));
                du(
                  a,
                  r.value,
                  r.defaultValue,
                  r.defaultValue,
                  r.checked,
                  r.defaultChecked,
                  r.type,
                  r.name
                );
              }
            }
            for (t = 0; t < i.length; t++)
              a = i[t], a.form === e.form && Op(a);
          }
          break e;
        case "textarea":
          Ap(e, i.value, i.defaultValue);
          break e;
        case "select":
          t = i.value, t != null && Ma(e, !!i.multiple, t, !1);
      }
    }
  }
  var hu = !1;
  function Up(e, t, i) {
    if (hu) return e(t, i);
    hu = !0;
    try {
      var a = e(t);
      return a;
    } finally {
      if (hu = !1, (ka !== null || Ua !== null) && (Wo(), ka && (t = ka, e = Ua, Ua = ka = null, kp(t), e)))
        for (t = 0; t < e.length; t++) kp(e[t]);
    }
  }
  function kl(e, t) {
    var i = e.stateNode;
    if (i === null) return null;
    var a = i[kt] || null;
    if (a === null) return null;
    i = a[t];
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
        (a = !a.disabled) || (e = e.type, a = !(e === "button" || e === "input" || e === "select" || e === "textarea")), e = !a;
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
  var Xn = !(typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u"), yu = !1;
  if (Xn)
    try {
      var Ul = {};
      Object.defineProperty(Ul, "passive", {
        get: function() {
          yu = !0;
        }
      }), window.addEventListener("test", Ul, Ul), window.removeEventListener("test", Ul, Ul);
    } catch {
      yu = !1;
    }
  var xi = null, vu = null, Wr = null;
  function Lp() {
    if (Wr) return Wr;
    var e, t = vu, i = t.length, a, r = "value" in xi ? xi.value : xi.textContent, u = r.length;
    for (e = 0; e < i && t[e] === r[e]; e++) ;
    var p = i - e;
    for (a = 1; a <= p && t[i - a] === r[u - a]; a++) ;
    return Wr = r.slice(e, 1 < a ? 1 - a : void 0);
  }
  function eo(e) {
    var t = e.keyCode;
    return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
  }
  function to() {
    return !0;
  }
  function Bp() {
    return !1;
  }
  function Ot(e) {
    function t(i, a, r, u, p) {
      this._reactName = i, this._targetInst = r, this.type = a, this.nativeEvent = u, this.target = p, this.currentTarget = null;
      for (var m in e)
        e.hasOwnProperty(m) && (i = e[m], this[m] = i ? i(u) : u[m]);
      return this.isDefaultPrevented = (u.defaultPrevented != null ? u.defaultPrevented : u.returnValue === !1) ? to : Bp, this.isPropagationStopped = Bp, this;
    }
    return I(t.prototype, {
      preventDefault: function() {
        this.defaultPrevented = !0;
        var i = this.nativeEvent;
        i && (i.preventDefault ? i.preventDefault() : typeof i.returnValue != "unknown" && (i.returnValue = !1), this.isDefaultPrevented = to);
      },
      stopPropagation: function() {
        var i = this.nativeEvent;
        i && (i.stopPropagation ? i.stopPropagation() : typeof i.cancelBubble != "unknown" && (i.cancelBubble = !0), this.isPropagationStopped = to);
      },
      persist: function() {
      },
      isPersistent: to
    }), t;
  }
  var Si = {
    eventPhase: 0,
    bubbles: 0,
    cancelable: 0,
    timeStamp: function(e) {
      return e.timeStamp || Date.now();
    },
    defaultPrevented: 0,
    isTrusted: 0
  }, no = Ot(Si), Ll = I({}, Si, { view: 0, detail: 0 }), Ib = Ot(Ll), bu, xu, Bl, io = I({}, Ll, {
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
    getModifierState: _u,
    button: 0,
    buttons: 0,
    relatedTarget: function(e) {
      return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
    },
    movementX: function(e) {
      return "movementX" in e ? e.movementX : (e !== Bl && (Bl && e.type === "mousemove" ? (bu = e.screenX - Bl.screenX, xu = e.screenY - Bl.screenY) : xu = bu = 0, Bl = e), bu);
    },
    movementY: function(e) {
      return "movementY" in e ? e.movementY : xu;
    }
  }), Vp = Ot(io), qb = I({}, io, { dataTransfer: 0 }), Gb = Ot(qb), Kb = I({}, Ll, { relatedTarget: 0 }), Su = Ot(Kb), Fb = I({}, Si, {
    animationName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), Yb = Ot(Fb), $b = I({}, Si, {
    clipboardData: function(e) {
      return "clipboardData" in e ? e.clipboardData : window.clipboardData;
    }
  }), Xb = Ot($b), Pb = I({}, Si, { data: 0 }), Ip = Ot(Pb), Zb = {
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
  }, Qb = {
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
  }, Jb = {
    Alt: "altKey",
    Control: "ctrlKey",
    Meta: "metaKey",
    Shift: "shiftKey"
  };
  function Wb(e) {
    var t = this.nativeEvent;
    return t.getModifierState ? t.getModifierState(e) : (e = Jb[e]) ? !!t[e] : !1;
  }
  function _u() {
    return Wb;
  }
  var ex = I({}, Ll, {
    key: function(e) {
      if (e.key) {
        var t = Zb[e.key] || e.key;
        if (t !== "Unidentified") return t;
      }
      return e.type === "keypress" ? (e = eo(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? Qb[e.keyCode] || "Unidentified" : "";
    },
    code: 0,
    location: 0,
    ctrlKey: 0,
    shiftKey: 0,
    altKey: 0,
    metaKey: 0,
    repeat: 0,
    locale: 0,
    getModifierState: _u,
    charCode: function(e) {
      return e.type === "keypress" ? eo(e) : 0;
    },
    keyCode: function(e) {
      return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
    },
    which: function(e) {
      return e.type === "keypress" ? eo(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
    }
  }), tx = Ot(ex), nx = I({}, io, {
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
  }), qp = Ot(nx), ix = I({}, Si, { submitter: 0 }), ax = Ot(ix), lx = I({}, Ll, {
    touches: 0,
    targetTouches: 0,
    changedTouches: 0,
    altKey: 0,
    metaKey: 0,
    ctrlKey: 0,
    shiftKey: 0,
    getModifierState: _u
  }), rx = Ot(lx), ox = I({}, Si, {
    propertyName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), sx = Ot(ox), ux = I({}, io, {
    deltaX: function(e) {
      return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
    },
    deltaY: function(e) {
      return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
    },
    deltaZ: 0,
    deltaMode: 0
  }), cx = Ot(ux), dx = I({}, Si, {
    newState: 0,
    oldState: 0,
    source: 0
  }), fx = Ot(dx), px = [9, 13, 27, 32], Cu = Xn && "CompositionEvent" in window, Vl = null;
  Xn && "documentMode" in document && (Vl = document.documentMode);
  var gx = Xn && "TextEvent" in window && !Vl, Gp = Xn && (!Cu || Vl && 8 < Vl && 11 >= Vl), Kp = " ", Fp = !1;
  function Yp(e, t) {
    switch (e) {
      case "keyup":
        return px.indexOf(t.keyCode) !== -1;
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
  function $p(e) {
    return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
  }
  var La = !1;
  function mx(e, t) {
    switch (e) {
      case "compositionend":
        return $p(t);
      case "keypress":
        return t.which !== 32 ? null : (Fp = !0, Kp);
      case "textInput":
        return e = t.data, e === Kp && Fp ? null : e;
      default:
        return null;
    }
  }
  function hx(e, t) {
    if (La)
      return e === "compositionend" || !Cu && Yp(e, t) ? (e = Lp(), Wr = vu = xi = null, La = !1, e) : null;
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
        return Gp && t.locale !== "ko" ? null : t.data;
      default:
        return null;
    }
  }
  var yx = {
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
  function Xp(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t === "input" ? !!yx[e.type] : t === "textarea";
  }
  function Pp(e, t, i, a) {
    ka ? Ua ? Ua.push(a) : Ua = [a] : ka = a, t = ls(t, "onChange"), 0 < t.length && (i = new no(
      "onChange",
      "change",
      null,
      i,
      a
    ), e.push({ event: i, listeners: t }));
  }
  var Il = null, ql = null;
  function vx(e) {
    kh(e, 0);
  }
  function ao(e) {
    var t = Hl(e);
    if (Op(t)) return e;
  }
  function Zp(e, t) {
    if (e === "change") return t;
  }
  var Qp = !1;
  if (Xn) {
    var Eu;
    if (Xn) {
      var wu = "oninput" in document;
      if (!wu) {
        var Jp = document.createElement("div");
        Jp.setAttribute("oninput", "return;"), wu = typeof Jp.oninput == "function";
      }
      Eu = wu;
    } else Eu = !1;
    Qp = Eu && (!document.documentMode || 9 < document.documentMode);
  }
  function Wp() {
    Il && (Il.detachEvent("onpropertychange", eg), ql = Il = null);
  }
  function eg(e) {
    if (e.propertyName === "value" && ao(ql)) {
      var t = [];
      Pp(
        t,
        ql,
        e,
        mu(e)
      ), Up(vx, t);
    }
  }
  function bx(e, t, i) {
    e === "focusin" ? (Wp(), Il = t, ql = i, Il.attachEvent("onpropertychange", eg)) : e === "focusout" && Wp();
  }
  function xx(e) {
    if (e === "selectionchange" || e === "keyup" || e === "keydown")
      return ao(ql);
  }
  function Sx(e, t) {
    if (e === "click") return ao(t);
  }
  function _x(e, t) {
    if (e === "input" || e === "change")
      return ao(t);
  }
  function Cx(e, t) {
    return e === t && (e !== 0 || 1 / e === 1 / t) || e !== e && t !== t;
  }
  var Pt = typeof Object.is == "function" ? Object.is : Cx;
  function Gl(e, t) {
    if (Pt(e, t)) return !0;
    if (typeof e != "object" || e === null || typeof t != "object" || t === null)
      return !1;
    var i = Object.keys(e), a = Object.keys(t);
    if (i.length !== a.length) return !1;
    for (a = 0; a < i.length; a++) {
      var r = i[a];
      if (!au.call(t, r) || !Pt(e[r], t[r]))
        return !1;
    }
    return !0;
  }
  function zu(e) {
    if (e = e || (typeof document < "u" ? document : void 0), typeof e > "u") return null;
    try {
      return e.activeElement || e.body;
    } catch {
      return e.body;
    }
  }
  function tg(e) {
    for (; e && e.firstChild; ) e = e.firstChild;
    return e;
  }
  function ng(e, t) {
    var i = tg(e);
    e = 0;
    for (var a; i; ) {
      if (i.nodeType === 3) {
        if (a = e + i.textContent.length, e <= t && a >= t)
          return { node: i, offset: t - e };
        e = a;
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
      i = tg(i);
    }
  }
  function ig(e, t) {
    return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? ig(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
  }
  function ag(e) {
    e = e != null && e.ownerDocument != null && e.ownerDocument.defaultView != null ? e.ownerDocument.defaultView : window;
    for (var t = zu(e.document); t instanceof e.HTMLIFrameElement; ) {
      try {
        var i = typeof t.contentWindow.location.href == "string";
      } catch {
        i = !1;
      }
      if (i) e = t.contentWindow;
      else break;
      t = zu(e.document);
    }
    return t;
  }
  function Ru(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
  }
  var Ex = Xn && "documentMode" in document && 11 >= document.documentMode, Ba = null, ju = null, Kl = null, Tu = !1;
  function lg(e, t, i) {
    var a = i.window === i ? i.document : i.nodeType === 9 ? i : i.ownerDocument;
    Tu || Ba == null || Ba !== zu(a) || (a = Ba, "selectionStart" in a && Ru(a) ? a = { start: a.selectionStart, end: a.selectionEnd } : (a = (a.ownerDocument && a.ownerDocument.defaultView || window).getSelection(), a = {
      anchorNode: a.anchorNode,
      anchorOffset: a.anchorOffset,
      focusNode: a.focusNode,
      focusOffset: a.focusOffset
    }), Kl && Gl(Kl, a) || (Kl = a, a = ls(ju, "onSelect"), 0 < a.length && (t = new no(
      "onSelect",
      "select",
      null,
      t,
      i
    ), e.push({ event: t, listeners: a }), t.target = Ba)));
  }
  function aa(e, t) {
    var i = {};
    return i[e.toLowerCase()] = t.toLowerCase(), i["Webkit" + e] = "webkit" + t, i["Moz" + e] = "moz" + t, i;
  }
  var Va = {
    animationend: aa("Animation", "AnimationEnd"),
    animationiteration: aa("Animation", "AnimationIteration"),
    animationstart: aa("Animation", "AnimationStart"),
    transitionrun: aa("Transition", "TransitionRun"),
    transitionstart: aa("Transition", "TransitionStart"),
    transitioncancel: aa("Transition", "TransitionCancel"),
    transitionend: aa("Transition", "TransitionEnd")
  }, Ou = {}, rg = {};
  Xn && (rg = document.createElement("div").style, "AnimationEvent" in window || (delete Va.animationend.animation, delete Va.animationiteration.animation, delete Va.animationstart.animation), "TransitionEvent" in window || delete Va.transitionend.transition);
  function la(e) {
    if (Ou[e]) return Ou[e];
    if (!Va[e]) return e;
    var t = Va[e], i;
    for (i in t)
      if (t.hasOwnProperty(i) && i in rg)
        return Ou[e] = t[i];
    return e;
  }
  var og = la("animationend"), sg = la("animationiteration"), ug = la("animationstart"), wx = la("transitionrun"), zx = la("transitionstart"), Rx = la("transitioncancel"), cg = la("transitionend"), dg = /* @__PURE__ */ new Map(), Nu = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(
    " "
  );
  Nu.push("scrollEnd");
  function yn(e, t) {
    dg.set(e, t), ia(t, [e]);
  }
  var jx = 0;
  function Pn(e, t) {
    if (e.name != null && e.name !== "auto") return e.name;
    if (t.autoName !== null) return t.autoName;
    e = Sn.identifierPrefix;
    var i = jx++;
    return e = "_" + e + "t_" + i.toString(32) + "_", t.autoName = e;
  }
  function fg(e) {
    if (e == null || typeof e == "string")
      return e;
    var t = null, i = rl;
    if (i !== null)
      for (var a = 0; a < i.length; a++) {
        var r = e[i[a]];
        if (r != null) {
          if (r === "none") return "none";
          t = t == null ? r : t + (" " + r);
        }
      }
    return t ?? e.default;
  }
  function Zn(e, t) {
    return e = fg(e), t = fg(t), t == null ? e === "auto" ? null : e : t === "auto" ? null : t;
  }
  var lo = typeof reportError == "function" ? reportError : function(e) {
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
  }, on = [], Ia = 0, Au = 0;
  function ro() {
    for (var e = Ia, t = Au = Ia = 0; t < e; ) {
      var i = on[t];
      on[t++] = null;
      var a = on[t];
      on[t++] = null;
      var r = on[t];
      on[t++] = null;
      var u = on[t];
      if (on[t++] = null, a !== null && r !== null) {
        var p = a.pending;
        p === null ? r.next = r : (r.next = p.next, p.next = r), a.pending = r;
      }
      u !== 0 && pg(i, r, u);
    }
  }
  function oo(e, t, i, a) {
    on[Ia++] = e, on[Ia++] = t, on[Ia++] = i, on[Ia++] = a, Au |= a, e.lanes |= a, e = e.alternate, e !== null && (e.lanes |= a);
  }
  function Du(e, t, i, a) {
    return oo(e, t, i, a), so(e);
  }
  function ra(e, t) {
    return oo(e, null, null, t), so(e);
  }
  function pg(e, t, i) {
    e.lanes |= i;
    var a = e.alternate;
    a !== null && (a.lanes |= i);
    for (var r = !1, u = e.return; u !== null; )
      u.childLanes |= i, a = u.alternate, a !== null && (a.childLanes |= i), u.tag === 22 && (e = u.stateNode, e === null || e._visibility & 1 || (r = !0)), e = u, u = u.return;
    return e.tag === 3 ? (u = e.stateNode, r && t !== null && (r = 31 - $t(i), e = u.hiddenUpdates, a = e[r], a === null ? e[r] = [t] : a.push(t), t.lane = i | 536870912), u) : null;
  }
  function so(e) {
    if (50 < fr)
      throw fr = 0, Jo = null, Error(o(185));
    for (var t = e.return; t !== null; )
      e = t, t = e.return;
    return e.tag === 3 ? e.stateNode : null;
  }
  var qa = {};
  function Tx(e, t, i, a) {
    this.tag = e, this.key = i, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = a, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
  }
  function Ut(e, t, i, a) {
    return new Tx(e, t, i, a);
  }
  function Mu(e) {
    return e = e.prototype, !(!e || !e.isReactComponent);
  }
  function Qn(e, t) {
    var i = e.alternate;
    return i === null ? (i = Ut(
      e.tag,
      t,
      e.key,
      e.mode
    ), i.elementType = e.elementType, i.type = e.type, i.stateNode = e.stateNode, i.alternate = e, e.alternate = i) : (i.pendingProps = t, i.type = e.type, i.flags = 0, i.subtreeFlags = 0, i.deletions = null), i.flags = e.flags & 1206910976, i.childLanes = e.childLanes, i.lanes = e.lanes, i.child = e.child, i.memoizedProps = e.memoizedProps, i.memoizedState = e.memoizedState, i.updateQueue = e.updateQueue, t = e.dependencies, i.dependencies = t === null ? null : { lanes: t.lanes, firstContext: t.firstContext }, i.sibling = e.sibling, i.index = e.index, i.ref = e.ref, i.refCleanup = e.refCleanup, i;
  }
  function gg(e, t) {
    e.flags &= 1206910978;
    var i = e.alternate;
    return i === null ? (e.childLanes = 0, e.lanes = t, e.child = null, e.subtreeFlags = 0, e.memoizedProps = null, e.memoizedState = null, e.updateQueue = null, e.dependencies = null, e.stateNode = null) : (e.childLanes = i.childLanes, e.lanes = i.lanes, e.child = i.child, e.subtreeFlags = 0, e.deletions = null, e.memoizedProps = i.memoizedProps, e.memoizedState = i.memoizedState, e.updateQueue = i.updateQueue, e.type = i.type, t = i.dependencies, e.dependencies = t === null ? null : {
      lanes: t.lanes,
      firstContext: t.firstContext
    }), e;
  }
  function uo(e, t, i, a, r, u) {
    var p = 0;
    if (a = e, typeof a == "function") Mu(a) && (p = 1);
    else if (typeof a == "string")
      p = i1(
        e,
        i,
        lt.current
      ) ? 26 : e === "html" || e === "head" || e === "body" ? 27 : 5;
    else
      e: switch (a) {
        case Re:
          return e = Ut(31, i, t, r), e.elementType = Re, e.lanes = u, e;
        case ve:
          return oa(i.children, r, u, t);
        case oe:
          p = 8, r |= 24;
          break;
        case ze:
          return e = Ut(12, i, t, r | 2), e.elementType = ze, e.lanes = u, e;
        case q:
          return e = Ut(13, i, t, r), e.elementType = q, e.lanes = u, e;
        case X:
          return e = Ut(19, i, t, r), e.elementType = X, e.lanes = u, e;
        case Le:
        case S:
          return e = r | 32, e = Ut(30, i, t, e), e.elementType = S, e.lanes = u, e.stateNode = {
            autoName: null,
            paired: null,
            clones: null,
            ref: null
          }, e;
        default:
          if (typeof a == "object" && a !== null)
            switch (a.$$typeof) {
              case Ne:
                p = 10;
                break e;
              case ke:
                p = 9;
                break e;
              case P:
                p = 11;
                break e;
              case se:
                p = 14;
                break e;
              case me:
                p = 16, a = null;
                break e;
            }
          p = 29, i = Error(
            o(130, e === null ? "null" : typeof e, "")
          ), a = null;
      }
    return t = Ut(p, i, t, r), t.elementType = e, t.type = a, t.lanes = u, t;
  }
  function oa(e, t, i, a) {
    return e = Ut(7, e, a, t), e.lanes = i, e;
  }
  function Hu(e, t, i) {
    return e = Ut(6, e, null, t), e.lanes = i, e;
  }
  function mg(e) {
    var t = Ut(18, null, null, 0);
    return t.stateNode = e, t;
  }
  function ku(e, t, i) {
    return t = Ut(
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
  var hg = /* @__PURE__ */ new WeakMap();
  function sn(e, t) {
    if (typeof e == "object" && e !== null) {
      var i = hg.get(e);
      return i !== void 0 ? i : (t = {
        value: e,
        source: t,
        stack: cp(t)
      }, hg.set(e, t), t);
    }
    return {
      value: e,
      source: t,
      stack: cp(t)
    };
  }
  var Ga = [], Ka = 0, co = null, Fl = 0, un = [], cn = 0, _i = null, Nn = 1, An = "";
  function Jn(e, t) {
    Ga[Ka++] = Fl, Ga[Ka++] = co, co = e, Fl = t;
  }
  function yg(e, t, i) {
    un[cn++] = Nn, un[cn++] = An, un[cn++] = _i, _i = e;
    var a = Nn;
    e = An;
    var r = 32 - $t(a) - 1;
    a &= ~(1 << r), i += 1;
    var u = 32 - $t(t) + r;
    if (30 < u) {
      var p = r - r % 5;
      u = (a & (1 << p) - 1).toString(32), a >>= p, r -= p, Nn = 1 << 32 - $t(t) + r | i << r | a, An = u + e;
    } else
      Nn = 1 << u | i << r | a, An = e;
  }
  function fo(e) {
    e.return !== null && (Jn(e, 1), yg(e, 1, 0));
  }
  function Uu(e) {
    for (; e === co; )
      co = Ga[--Ka], Ga[Ka] = null, Fl = Ga[--Ka], Ga[Ka] = null;
    for (; e === _i; )
      _i = un[--cn], un[cn] = null, An = un[--cn], un[cn] = null, Nn = un[--cn], un[cn] = null;
  }
  function vg(e, t) {
    un[cn++] = Nn, un[cn++] = An, un[cn++] = _i, Nn = t.id, An = t.overflow, _i = e;
  }
  var mt = null, Xe = null, we = !1, Ci = null, dn = !1, Lu = Error(o(519));
  function Ei(e) {
    var t = Error(
      o(
        418,
        1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML",
        ""
      )
    );
    throw Yl(sn(t, e)), Lu;
  }
  function bg(e) {
    var t = e.stateNode, i = e.type, a = e.memoizedProps;
    switch (t[St] = e, t[kt] = a, i) {
      case "dialog":
        Oe("cancel", t), Oe("close", t);
        break;
      case "iframe":
      case "object":
      case "embed":
        Oe("load", t);
        break;
      case "video":
      case "audio":
        for (i = 0; i < gr.length; i++)
          Oe(gr[i], t);
        break;
      case "source":
        Oe("error", t);
        break;
      case "img":
      case "image":
      case "link":
        Oe("error", t), Oe("load", t);
        break;
      case "details":
        Oe("toggle", t);
        break;
      case "input":
        Oe("invalid", t), Np(
          t,
          a.value,
          a.defaultValue,
          a.checked,
          a.defaultChecked,
          a.type,
          a.name,
          !0
        );
        break;
      case "select":
        Oe("invalid", t);
        break;
      case "textarea":
        Oe("invalid", t), Dp(t, a.value, a.defaultValue, a.children);
    }
    i = a.children, typeof i != "string" && typeof i != "number" && typeof i != "bigint" || t.textContent === "" + i || a.suppressHydrationWarning === !0 || Vh(t.textContent, i) ? (a.popover != null && (Oe("beforetoggle", t), Oe("toggle", t)), a.onScroll != null && Oe("scroll", t), a.onScrollEnd != null && Oe("scrollend", t), a.onClick != null && (t.onclick = On), t = !0) : t = !1, t || Ei(e, !0);
  }
  function po(e) {
    for (mt = e.return; mt; )
      switch (mt.tag) {
        case 5:
        case 31:
        case 13:
          dn = !1;
          return;
        case 27:
        case 3:
          dn = !0;
          return;
        default:
          mt = mt.return;
      }
  }
  function Fa(e) {
    if (e !== mt) return !1;
    if (!we) return po(e), we = !0, !1;
    var t = e.tag, i;
    if ((i = t !== 3 && t !== 27) && ((i = t === 5) && (i = e.type, i = !(i !== "form" && i !== "button") || gd(e.type, e.memoizedProps)), i = !i), i && Xe && Ei(e), po(e), t === 13) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(o(317));
      Xe = ly(e);
    } else if (t === 31) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(o(317));
      Xe = ly(e);
    } else
      t === 27 ? (t = Xe, Vi(e.type) ? (e = Cd, Cd = null, Xe = e) : Xe = t) : Xe = mt ? pn(e.stateNode.nextSibling) : null;
    return !0;
  }
  function sa() {
    Xe = mt = null, we = !1;
  }
  function Bu() {
    var e = Ci;
    return e !== null && (Vt === null ? Vt = e : Vt.push.apply(
      Vt,
      e
    ), Ci = null), e;
  }
  function Yl(e) {
    Ci === null ? Ci = [e] : Ci.push(e);
  }
  var Vu = Ce(null), ua = null, Wn = null;
  function wi(e, t, i) {
    re(Vu, t._currentValue), t._currentValue = i;
  }
  function ei(e) {
    e._currentValue = Vu.current, Q(Vu);
  }
  function go(e, t, i) {
    for (; e !== null; ) {
      var a = e.alternate;
      if ((e.childLanes & t) !== t ? (e.childLanes |= t, a !== null && (a.childLanes |= t)) : a !== null && (a.childLanes & t) !== t && (a.childLanes |= t), e === i) break;
      e = e.return;
    }
  }
  function Iu(e, t, i, a) {
    var r = e.child;
    for (r !== null && (r.return = e); r !== null; ) {
      var u = r.dependencies;
      if (u !== null) {
        var p = r.child;
        u = u.firstContext;
        e: for (; u !== null; ) {
          var m = u;
          u = r;
          for (var _ = 0; _ < t.length; _++)
            if (m.context === t[_]) {
              u.lanes |= i, m = u.alternate, m !== null && (m.lanes |= i), go(
                u.return,
                i,
                e
              ), a || (p = null);
              break e;
            }
          u = m.next;
        }
      } else if (r.tag === 18) {
        if (p = r.return, p === null) throw Error(o(341));
        p.lanes |= i, u = p.alternate, u !== null && (u.lanes |= i), go(p, i, e), p = null;
      } else
        r.tag === 13 && r.memoizedState !== null && r.memoizedState.dehydrated === null ? (r.lanes |= i, p = r.alternate, p !== null && (p.lanes |= i), go(
          r.return,
          i,
          e
        ), p = r.child, p = p !== null ? p.sibling : null) : p = r.child;
      if (p !== null) p.return = r;
      else
        for (p = r; p !== null; ) {
          if (p === e) {
            p = null;
            break;
          }
          if (r = p.sibling, r !== null) {
            r.return = p.return, p = r;
            break;
          }
          p = p.return;
        }
      r = p;
    }
  }
  function ca(e, t, i, a) {
    e = null;
    for (var r = t, u = !1; r !== null; ) {
      if (!u) {
        if ((r.flags & 524288) !== 0) u = !0;
        else if ((r.flags & 262144) !== 0) break;
      }
      if (r.tag === 10) {
        var p = r.alternate;
        if (p === null) throw Error(o(387));
        if (p = p.memoizedProps, p !== null) {
          var m = r.type;
          Pt(r.pendingProps.value, p.value) || (e !== null ? e.push(m) : e = [m]);
        }
      } else if (r === ja.current) {
        if (p = r.alternate, p === null) throw Error(o(387));
        p.memoizedState.memoizedState !== r.memoizedState.memoizedState && (e !== null ? e.push(hl) : e = [hl]);
      }
      r = r.return;
    }
    return e !== null && Iu(
      t,
      e,
      i,
      a
    ), t.flags |= 262144, e !== null;
  }
  function mo(e) {
    for (e = e.firstContext; e !== null; ) {
      if (!Pt(
        e.context._currentValue,
        e.memoizedValue
      ))
        return !0;
      e = e.next;
    }
    return !1;
  }
  function da(e) {
    ua = e, Wn = null, e = e.dependencies, e !== null && (e.firstContext = null);
  }
  function _t(e) {
    return xg(ua, e);
  }
  function ho(e, t) {
    return ua === null && da(e), xg(e, t);
  }
  function xg(e, t) {
    var i = t._currentValue;
    if (t = { context: t, memoizedValue: i, next: null }, Wn === null) {
      if (e === null) throw Error(o(308));
      Wn = t, e.dependencies = { lanes: 0, firstContext: t }, e.flags |= 524288;
    } else Wn = Wn.next = t;
    return i;
  }
  var Ox = typeof AbortController < "u" ? AbortController : function() {
    var e = [], t = this.signal = {
      aborted: !1,
      addEventListener: function(i, a) {
        e.push(a);
      }
    };
    this.abort = function() {
      t.aborted = !0, e.forEach(function(i) {
        return i();
      });
    };
  }, Nx = n.unstable_scheduleCallback, Ax = n.unstable_NormalPriority, rt = {
    $$typeof: Ne,
    Consumer: null,
    Provider: null,
    _currentValue: null,
    _currentValue2: null,
    _threadCount: 0
  };
  function qu() {
    return {
      controller: new Ox(),
      data: /* @__PURE__ */ new Map(),
      refCount: 0
    };
  }
  function $l(e) {
    e.refCount--, e.refCount === 0 && Nx(Ax, function() {
      e.controller.abort();
    });
  }
  function Sg(e, t) {
    if ((e.pendingLanes & 4194048) !== 0) {
      var i = e.transitionTypes;
      for (i === null && (i = e.transitionTypes = []), e = 0; e < t.length; e++) {
        var a = t[e];
        i.indexOf(a) === -1 && i.push(a);
      }
    }
  }
  var Xl = null;
  function Dx(e) {
    var t = e.transitionTypes;
    return e.transitionTypes = null, t;
  }
  var Pl = null, Gu = 0, fa = 0, Ya = null;
  function Mx(e, t) {
    if (Pl === null) {
      var i = Pl = [];
      Gu = 0, fa = ld(), Ya = {
        status: "pending",
        value: void 0,
        then: function(a) {
          i.push(a);
        }
      };
    }
    return Gu++, t.then(_g, _g), t;
  }
  function _g() {
    if (--Gu === 0 && (Xl = null, Pl !== null)) {
      Ya !== null && (Ya.status = "fulfilled");
      var e = Pl;
      Pl = null, fa = 0, Ya = null;
      for (var t = 0; t < e.length; t++) (0, e[t])();
    }
  }
  function Hx(e, t) {
    var i = [], a = {
      status: "pending",
      value: null,
      reason: null,
      then: function(r) {
        i.push(r);
      }
    };
    return e.then(
      function() {
        a.status = "fulfilled", a.value = t;
        for (var r = 0; r < i.length; r++) (0, i[r])(t);
      },
      function(r) {
        for (a.status = "rejected", a.reason = r, r = 0; r < i.length; r++)
          (0, i[r])(void 0);
      }
    ), a;
  }
  var Cg = ie.S;
  ie.S = function(e, t) {
    if (mh = Ft(), typeof t == "object" && t !== null && typeof t.then == "function" && Mx(e, t), Xl !== null)
      for (var i = cl; i !== null; )
        Sg(i, Xl), i = i.next;
    if (i = e.types, i !== null) {
      for (var a = cl; a !== null; )
        Sg(a, i), a = a.next;
      if (fa !== 0) {
        a = Xl, a === null && (a = Xl = []);
        for (var r = 0; r < i.length; r++) {
          var u = i[r];
          a.indexOf(u) === -1 && a.push(u);
        }
      }
    }
    Cg !== null && Cg(e, t);
  };
  var pa = Ce(null);
  function Ku() {
    var e = pa.current;
    return e !== null ? e : $e.pooledCache;
  }
  function yo(e, t) {
    t === null ? re(pa, pa.current) : re(pa, t.pool);
  }
  function Eg() {
    var e = Ku();
    return e === null ? null : { parent: rt._currentValue, pool: e };
  }
  var $a = Error(o(460)), Fu = Error(o(474)), vo = Error(o(542)), bo = { then: function() {
  } };
  function wg(e) {
    return e = e.status, e === "fulfilled" || e === "rejected";
  }
  function zg(e, t, i) {
    switch (i = e[i], i === void 0 ? e.push(t) : i !== t && (t.then(On, On), t = i), t.status) {
      case "fulfilled":
        return t.value;
      case "rejected":
        throw e = t.reason, jg(e), e === void 0 && !("reason" in t) ? Error(o(600)) : e;
      default:
        if (typeof t.status == "string") t.then(On, On);
        else {
          if (e = $e, e !== null && 100 < e.shellSuspendCounter)
            throw Error(o(482));
          e = t, e.status = "pending", e.then(
            function(a) {
              if (t.status === "pending") {
                var r = t;
                r.status = "fulfilled", r.value = a;
              }
            },
            function(a) {
              if (t.status === "pending") {
                var r = t;
                r.status = "rejected", r.reason = a;
              }
            }
          );
        }
        switch (t.status) {
          case "fulfilled":
            return t.value;
          case "rejected":
            throw e = t.reason, jg(e), e;
        }
        throw ma = t, $a;
    }
  }
  function ga(e) {
    try {
      var t = e._init;
      return t(e._payload);
    } catch (i) {
      throw i !== null && typeof i == "object" && typeof i.then == "function" ? (ma = i, $a) : i;
    }
  }
  var ma = null;
  function Rg() {
    if (ma === null) throw Error(o(459));
    var e = ma;
    return ma = null, e;
  }
  function jg(e) {
    if (e === $a || e === vo)
      throw Error(o(483));
  }
  var Xa = null, Zl = 0;
  function xo(e) {
    var t = Zl;
    return Zl += 1, Xa === null && (Xa = []), zg(Xa, e, t);
  }
  function zi(e, t) {
    t = t.props.ref, e.ref = t !== void 0 ? t : null;
  }
  function So(e, t) {
    throw t.$$typeof === Y ? Error(o(525)) : (e = Object.prototype.toString.call(t), Error(
      o(
        31,
        e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e
      )
    ));
  }
  function Tg(e) {
    function t(T, w) {
      if (e) {
        var A = T.deletions;
        A === null ? (T.deletions = [w], T.flags |= 16) : A.push(w);
      }
    }
    function i(T, w) {
      if (!e) return null;
      for (; w !== null; )
        t(T, w), w = w.sibling;
      return null;
    }
    function a(T) {
      for (var w = /* @__PURE__ */ new Map(); T !== null; )
        T.key === null ? w.set(T.index, T) : w.set(T.key, T), T = T.sibling;
      return w;
    }
    function r(T, w) {
      return T = Qn(T, w), T.index = 0, T.sibling = null, T;
    }
    function u(T, w, A) {
      return T.index = A, e ? (A = T.alternate, A !== null ? (A = A.index, A < w ? (T.flags |= 2, w) : A) : (T.flags |= 134217730, w)) : (T.flags |= 1048576, w);
    }
    function p(T) {
      return e && T.alternate === null && (T.flags |= 134217730), T;
    }
    function m(T, w, A, B) {
      return w === null || w.tag !== 6 ? (w = Hu(A, T.mode, B), w.return = T, w) : (w = r(w, A), w.return = T, w);
    }
    function _(T, w, A, B) {
      var ne = A.type;
      return ne === ve ? (T = k(
        T,
        w,
        A.props.children,
        B,
        A.key
      ), zi(T, A), T) : w !== null && (w.elementType === ne || typeof ne == "object" && ne !== null && ne.$$typeof === me && ga(ne) === w.type) ? (w = r(w, A.props), zi(w, A), w.return = T, w) : (w = uo(
        A.type,
        A.key,
        A.props,
        null,
        T.mode,
        B
      ), zi(w, A), w.return = T, w);
    }
    function O(T, w, A, B) {
      return w === null || w.tag !== 4 || w.stateNode.containerInfo !== A.containerInfo || w.stateNode.implementation !== A.implementation ? (w = ku(A, T.mode, B), w.return = T, w) : (w = r(w, A.children || []), w.return = T, w);
    }
    function k(T, w, A, B, ne) {
      return w === null || w.tag !== 7 ? (w = oa(
        A,
        T.mode,
        B,
        ne
      ), w.return = T, w) : (w = r(w, A), w.return = T, w);
    }
    function V(T, w, A) {
      if (typeof w == "string" && w !== "" || typeof w == "number" || typeof w == "bigint")
        return w = Hu(
          "" + w,
          T.mode,
          A
        ), w.return = T, w;
      if (typeof w == "object" && w !== null) {
        switch (w.$$typeof) {
          case ue:
            return A = uo(
              w.type,
              w.key,
              w.props,
              null,
              T.mode,
              A
            ), zi(A, w), A.return = T, A;
          case fe:
            return w = ku(
              w,
              T.mode,
              A
            ), w.return = T, w;
          case me:
            return w = ga(w), V(T, w, A);
        }
        if (Ee(w) || ee(w))
          return w = oa(
            w,
            T.mode,
            A,
            null
          ), w.return = T, w;
        if (typeof w.then == "function")
          return V(T, xo(w), A);
        if (w.$$typeof === Ne)
          return V(
            T,
            ho(T, w),
            A
          );
        So(T, w);
      }
      return null;
    }
    function R(T, w, A, B) {
      var ne = w !== null ? w.key : null;
      if (typeof A == "string" && A !== "" || typeof A == "number" || typeof A == "bigint")
        return ne !== null ? null : m(T, w, "" + A, B);
      if (typeof A == "object" && A !== null) {
        switch (A.$$typeof) {
          case ue:
            return A.key === ne ? _(T, w, A, B) : null;
          case fe:
            return A.key === ne ? O(T, w, A, B) : null;
          case me:
            return A = ga(A), R(T, w, A, B);
        }
        if (Ee(A) || ee(A))
          return ne !== null ? null : k(T, w, A, B, null);
        if (typeof A.then == "function")
          return R(
            T,
            w,
            xo(A),
            B
          );
        if (A.$$typeof === Ne)
          return R(
            T,
            w,
            ho(T, A),
            B
          );
        So(T, A);
      }
      return null;
    }
    function H(T, w, A, B, ne) {
      if (typeof B == "string" && B !== "" || typeof B == "number" || typeof B == "bigint")
        return T = T.get(A) || null, m(w, T, "" + B, ne);
      if (typeof B == "object" && B !== null) {
        switch (B.$$typeof) {
          case ue:
            return T = T.get(
              B.key === null ? A : B.key
            ) || null, _(w, T, B, ne);
          case fe:
            return T = T.get(
              B.key === null ? A : B.key
            ) || null, O(w, T, B, ne);
          case me:
            return B = ga(B), H(
              T,
              w,
              A,
              B,
              ne
            );
        }
        if (Ee(B) || ee(B))
          return T = T.get(A) || null, k(w, T, B, ne, null);
        if (typeof B.then == "function")
          return H(
            T,
            w,
            A,
            xo(B),
            ne
          );
        if (B.$$typeof === Ne)
          return H(
            T,
            w,
            A,
            ho(w, B),
            ne
          );
        So(w, B);
      }
      return null;
    }
    function W(T, w, A, B) {
      for (var ne = null, De = null, ce = w, ge = w = 0, ut = null; ce !== null && ge < A.length; ge++) {
        ce.index > ge ? (ut = ce, ce = null) : ut = ce.sibling;
        var Me = R(
          T,
          ce,
          A[ge],
          B
        );
        if (Me === null) {
          ce === null && (ce = ut);
          break;
        }
        e && ce && Me.alternate === null && t(T, ce), w = u(Me, w, ge), De === null ? ne = Me : De.sibling = Me, De = Me, ce = ut;
      }
      if (ge === A.length)
        return i(T, ce), we && Jn(T, ge), ne;
      if (ce === null) {
        for (; ge < A.length; ge++)
          ce = V(T, A[ge], B), ce !== null && (w = u(
            ce,
            w,
            ge
          ), De === null ? ne = ce : De.sibling = ce, De = ce);
        return we && Jn(T, ge), ne;
      }
      for (ce = a(ce); ge < A.length; ge++)
        ut = H(
          ce,
          T,
          ge,
          A[ge],
          B
        ), ut !== null && (e && (Me = ut.alternate, Me !== null && ce.delete(Me.key === null ? ge : Me.key)), w = u(
          ut,
          w,
          ge
        ), De === null ? ne = ut : De.sibling = ut, De = ut);
      return e && ce.forEach(function(Fi) {
        return t(T, Fi);
      }), we && Jn(T, ge), ne;
    }
    function ae(T, w, A, B) {
      if (A == null) throw Error(o(151));
      for (var ne = null, De = null, ce = w, ge = w = 0, ut = null, Me = A.next(); ce !== null && !Me.done; ge++, Me = A.next()) {
        ce.index > ge ? (ut = ce, ce = null) : ut = ce.sibling;
        var Fi = R(T, ce, Me.value, B);
        if (Fi === null) {
          ce === null && (ce = ut);
          break;
        }
        e && ce && Fi.alternate === null && t(T, ce), w = u(Fi, w, ge), De === null ? ne = Fi : De.sibling = Fi, De = Fi, ce = ut;
      }
      if (Me.done)
        return i(T, ce), we && Jn(T, ge), ne;
      if (ce === null) {
        for (; !Me.done; ge++, Me = A.next())
          Me = V(T, Me.value, B), Me !== null && (w = u(Me, w, ge), De === null ? ne = Me : De.sibling = Me, De = Me);
        return we && Jn(T, ge), ne;
      }
      for (ce = a(ce); !Me.done; ge++, Me = A.next())
        Me = H(ce, T, ge, Me.value, B), Me !== null && (e && (ut = Me.alternate, ut !== null && ce.delete(
          ut.key === null ? ge : ut.key
        )), w = u(Me, w, ge), De === null ? ne = Me : De.sibling = Me, De = Me);
      return e && ce.forEach(function(m1) {
        return t(T, m1);
      }), we && Jn(T, ge), ne;
    }
    function _e(T, w, A, B) {
      if (typeof A == "object" && A !== null && A.type === ve && A.key === null && A.props.ref === void 0 && (A = A.props.children), typeof A == "object" && A !== null) {
        switch (A.$$typeof) {
          case ue:
            e: {
              for (var ne = A.key; w !== null; ) {
                if (w.key === ne) {
                  if (ne = A.type, ne === ve) {
                    if (w.tag === 7) {
                      i(
                        T,
                        w.sibling
                      ), B = r(
                        w,
                        A.props.children
                      ), zi(B, A), B.return = T, T = B;
                      break e;
                    }
                  } else if (w.elementType === ne || typeof ne == "object" && ne !== null && ne.$$typeof === me && ga(ne) === w.type) {
                    i(
                      T,
                      w.sibling
                    ), B = r(w, A.props), zi(B, A), B.return = T, T = B;
                    break e;
                  }
                  i(T, w);
                  break;
                } else t(T, w);
                w = w.sibling;
              }
              A.type === ve ? (B = oa(
                A.props.children,
                T.mode,
                B,
                A.key
              ), zi(B, A), B.return = T, T = B) : (B = uo(
                A.type,
                A.key,
                A.props,
                null,
                T.mode,
                B
              ), zi(B, A), B.return = T, T = B);
            }
            return p(T);
          case fe:
            e: {
              for (ne = A.key; w !== null; ) {
                if (w.key === ne)
                  if (w.tag === 4 && w.stateNode.containerInfo === A.containerInfo && w.stateNode.implementation === A.implementation) {
                    i(
                      T,
                      w.sibling
                    ), B = r(w, A.children || []), B.return = T, T = B;
                    break e;
                  } else {
                    i(T, w);
                    break;
                  }
                else t(T, w);
                w = w.sibling;
              }
              B = ku(A, T.mode, B), B.return = T, T = B;
            }
            return p(T);
          case me:
            return A = ga(A), _e(
              T,
              w,
              A,
              B
            );
        }
        if (Ee(A))
          return W(
            T,
            w,
            A,
            B
          );
        if (ee(A)) {
          if (ne = ee(A), typeof ne != "function") throw Error(o(150));
          return A = ne.call(A), ae(
            T,
            w,
            A,
            B
          );
        }
        if (typeof A.then == "function")
          return _e(
            T,
            w,
            xo(A),
            B
          );
        if (A.$$typeof === Ne)
          return _e(
            T,
            w,
            ho(T, A),
            B
          );
        So(T, A);
      }
      return typeof A == "string" && A !== "" || typeof A == "number" || typeof A == "bigint" ? (A = "" + A, w !== null && w.tag === 6 ? (i(T, w.sibling), B = r(w, A), B.return = T, T = B) : (i(T, w), B = Hu(A, T.mode, B), B.return = T, T = B), p(T)) : i(T, w);
    }
    return function(T, w, A, B) {
      try {
        Zl = 0;
        var ne = _e(
          T,
          w,
          A,
          B
        );
        return Xa = null, ne;
      } catch (ce) {
        if (ce === $a || ce === vo) throw ce;
        var De = Ut(29, ce, null, T.mode);
        return De.lanes = B, De.return = T, De;
      } finally {
      }
    };
  }
  var ha = Tg(!0), Og = Tg(!1), Ri = !1;
  function Yu(e) {
    e.updateQueue = {
      baseState: e.memoizedState,
      firstBaseUpdate: null,
      lastBaseUpdate: null,
      shared: { pending: null, lanes: 0, hiddenCallbacks: null },
      callbacks: null
    };
  }
  function $u(e, t) {
    e = e.updateQueue, t.updateQueue === e && (t.updateQueue = {
      baseState: e.baseState,
      firstBaseUpdate: e.firstBaseUpdate,
      lastBaseUpdate: e.lastBaseUpdate,
      shared: e.shared,
      callbacks: null
    });
  }
  function ji(e) {
    return { lane: e, tag: 0, payload: null, callback: null, next: null };
  }
  function Ti(e, t, i) {
    var a = e.updateQueue;
    if (a === null) return null;
    if (a = a.shared, (Be & 2) !== 0) {
      var r = a.pending;
      return r === null ? t.next = t : (t.next = r.next, r.next = t), a.pending = t, t = so(e), pg(e, null, i), t;
    }
    return oo(e, a, t, i), so(e);
  }
  function Ql(e, t, i) {
    if (t = t.updateQueue, t !== null && (t = t.shared, (i & 4194048) !== 0)) {
      var a = t.lanes;
      a &= e.pendingLanes, i |= a, t.lanes = i, yp(e, i);
    }
  }
  function Xu(e, t) {
    var i = e.updateQueue, a = e.alternate;
    if (a !== null && (a = a.updateQueue, i === a)) {
      var r = null, u = null;
      if (i = i.firstBaseUpdate, i !== null) {
        do {
          var p = {
            lane: i.lane,
            tag: i.tag,
            payload: i.payload,
            callback: null,
            next: null
          };
          u === null ? r = u = p : u = u.next = p, i = i.next;
        } while (i !== null);
        u === null ? r = u = t : u = u.next = t;
      } else r = u = t;
      i = {
        baseState: a.baseState,
        firstBaseUpdate: r,
        lastBaseUpdate: u,
        shared: a.shared,
        callbacks: a.callbacks
      }, e.updateQueue = i;
      return;
    }
    e = i.lastBaseUpdate, e === null ? i.firstBaseUpdate = t : e.next = t, i.lastBaseUpdate = t;
  }
  var Pu = !1;
  function Jl() {
    if (Pu) {
      var e = Ya;
      if (e !== null) throw e;
    }
  }
  function Wl(e, t, i, a) {
    Pu = !1;
    var r = e.updateQueue;
    Ri = !1;
    var u = r.firstBaseUpdate, p = r.lastBaseUpdate, m = r.shared.pending;
    if (m !== null) {
      r.shared.pending = null;
      var _ = m, O = _.next;
      _.next = null, p === null ? u = O : p.next = O, p = _;
      var k = e.alternate;
      k !== null && (k = k.updateQueue, m = k.lastBaseUpdate, m !== p && (m === null ? k.firstBaseUpdate = O : m.next = O, k.lastBaseUpdate = _));
    }
    if (u !== null) {
      var V = r.baseState;
      p = 0, k = O = _ = null, m = u;
      do {
        var R = m.lane & -536870913, H = R !== m.lane;
        if (H ? (Ae & R) === R : (a & R) === R) {
          R !== 0 && R === fa && (Pu = !0), k !== null && (k = k.next = {
            lane: 0,
            tag: m.tag,
            payload: m.payload,
            callback: null,
            next: null
          });
          e: {
            var W = e, ae = m;
            R = t;
            var _e = i;
            switch (ae.tag) {
              case 1:
                if (W = ae.payload, typeof W == "function") {
                  V = W.call(_e, V, R);
                  break e;
                }
                V = W;
                break e;
              case 3:
                W.flags = W.flags & -65537 | 128;
              case 0:
                if (W = ae.payload, R = typeof W == "function" ? W.call(_e, V, R) : W, R == null) break e;
                V = I({}, V, R);
                break e;
              case 2:
                Ri = !0;
            }
          }
          R = m.callback, R !== null && (e.flags |= 64, H && (e.flags |= 8192), H = r.callbacks, H === null ? r.callbacks = [R] : H.push(R));
        } else
          H = {
            lane: R,
            tag: m.tag,
            payload: m.payload,
            callback: m.callback,
            next: null
          }, k === null ? (O = k = H, _ = V) : k = k.next = H, p |= R;
        if (m = m.next, m === null) {
          if (m = r.shared.pending, m === null)
            break;
          H = m, m = H.next, H.next = null, r.lastBaseUpdate = H, r.shared.pending = null;
        }
      } while (!0);
      k === null && (_ = V), r.baseState = _, r.firstBaseUpdate = O, r.lastBaseUpdate = k, u === null && (r.shared.lanes = 0), ki |= p, e.lanes = p, e.memoizedState = V;
    }
  }
  function Ng(e, t) {
    if (typeof e != "function")
      throw Error(o(191, e));
    e.call(t);
  }
  function Ag(e, t) {
    var i = e.callbacks;
    if (i !== null)
      for (e.callbacks = null, e = 0; e < i.length; e++)
        Ng(i[e], t);
  }
  var Oi = Ce(null), _o = Ce(0);
  function Dg(e, t) {
    e = li, re(_o, e), re(Oi, t), li = e | t.baseLanes;
  }
  function Zu() {
    re(_o, li), re(Oi, Oi.current);
  }
  function Qu() {
    li = _o.current, Q(Oi), Q(_o);
  }
  var Ct = Ce(null), jt = null;
  function Ni(e) {
    var t = e.alternate;
    re(Et, Et.current & 1), re(Ct, e), jt === null && (t === null || Oi.current !== null || t.memoizedState !== null) && (jt = e);
  }
  function Ju(e) {
    re(Et, Et.current), re(Ct, e), jt === null && (jt = e);
  }
  function Mg(e) {
    e.tag === 22 ? (re(Et, Et.current), re(Ct, e), jt === null && (jt = e)) : Ai();
  }
  function Ai() {
    re(Et, Et.current), re(Ct, Ct.current);
  }
  function Zt(e) {
    Q(Ct), jt === e && (jt = null), Q(Et);
  }
  var Et = Ce(0);
  function er(e, t) {
    re(Ct, Ct.current), re(Et, t);
  }
  function Wu(e) {
    Q(Et), Q(Ct), jt === e && (jt = null);
  }
  function Co(e) {
    for (var t = e; t !== null; ) {
      if (t.tag === 13) {
        var i = t.memoizedState;
        if (i !== null && (i = i.dehydrated, i === null || Sd(i) || _d(i)))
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
  var ti = 0, Se = null, Fe = null, ot = null, Eo = !1, Pa = !1, ya = !1, wo = 0, tr = 0, Za = null, kx = 0;
  function et() {
    throw Error(o(321));
  }
  function ec(e, t) {
    if (t === null) return !1;
    for (var i = 0; i < t.length && i < e.length; i++)
      if (!Pt(e[i], t[i])) return !1;
    return !0;
  }
  function tc(e, t, i, a, r, u) {
    return ti = u, Se = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, ie.H = e === null || e.memoizedState === null ? ym : vm, ya = !1, u = i(a, r), ya = !1, Pa && (u = kg(
      t,
      i,
      a,
      r
    )), Hg(e), u;
  }
  function Hg(e) {
    ie.H = Ao;
    var t = Fe !== null && Fe.next !== null;
    if (ti = 0, ot = Fe = Se = null, Eo = !1, tr = 0, Za = null, t) throw Error(o(300));
    e === null || st || (e = e.dependencies, e !== null && mo(e) && (st = !0));
  }
  function kg(e, t, i, a) {
    Se = e;
    var r = 0;
    do {
      if (Pa && (Za = null), tr = 0, Pa = !1, 25 <= r) throw Error(o(301));
      if (r += 1, ot = Fe = null, e.updateQueue != null) {
        var u = e.updateQueue;
        u.lastEffect = null, u.events = null, u.stores = null, u.memoCache != null && (u.memoCache.index = 0);
      }
      ie.H = Kx, u = t(i, a);
    } while (Pa);
    return u;
  }
  function Ux() {
    var e = ie.H, t = e.useState()[0];
    return t = typeof t.then == "function" ? nr(t) : t, e = e.useState()[0], (Fe !== null ? Fe.memoizedState : null) !== e && (Se.flags |= 1024), t;
  }
  function nc() {
    var e = wo !== 0;
    return wo = 0, e;
  }
  function ic(e, t, i) {
    t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~i;
  }
  function ac(e) {
    if (Eo) {
      for (e = e.memoizedState; e !== null; ) {
        var t = e.queue;
        t !== null && (t.pending = null), e = e.next;
      }
      Eo = !1;
    }
    ti = 0, ot = Fe = Se = null, Pa = !1, tr = wo = 0, Za = null;
  }
  function Nt() {
    var e = {
      memoizedState: null,
      baseState: null,
      baseQueue: null,
      queue: null,
      next: null
    };
    return ot === null ? Se.memoizedState = ot = e : ot = ot.next = e, ot;
  }
  function nt() {
    if (Fe === null) {
      var e = Se.alternate;
      e = e !== null ? e.memoizedState : null;
    } else e = Fe.next;
    var t = ot === null ? Se.memoizedState : ot.next;
    if (t !== null)
      ot = t, Fe = e;
    else {
      if (e === null)
        throw Se.alternate === null ? Error(o(467)) : Error(o(310));
      Fe = e, e = {
        memoizedState: Fe.memoizedState,
        baseState: Fe.baseState,
        baseQueue: Fe.baseQueue,
        queue: Fe.queue,
        next: null
      }, ot === null ? Se.memoizedState = ot = e : ot = ot.next = e;
    }
    return ot;
  }
  function zo() {
    return { lastEffect: null, events: null, stores: null, memoCache: null };
  }
  function nr(e) {
    var t = tr;
    return tr += 1, Za === null && (Za = []), e = zg(Za, e, t), t = Se, (ot === null ? t.memoizedState : ot.next) === null && (t = t.alternate, ie.H = t === null || t.memoizedState === null ? ym : vm), e;
  }
  function Ro(e) {
    if (e !== null && typeof e == "object") {
      if (typeof e.then == "function") return nr(e);
      if (e.$$typeof === L) return;
      if (e.$$typeof === Ne) return _t(e);
    }
    throw Error(o(438, String(e)));
  }
  function lc(e) {
    var t = null, i = Se.updateQueue;
    if (i !== null && (t = i.memoCache), t == null) {
      var a = Se.alternate;
      a !== null && (a = a.updateQueue, a !== null && (a = a.memoCache, a != null && (t = {
        data: a.data.map(function(r) {
          return r.slice();
        }),
        index: 0
      })));
    }
    if (t == null && (t = { data: [], index: 0 }), i === null && (i = zo(), Se.updateQueue = i), i.memoCache = t, i = t.data[t.index], i === void 0)
      for (i = t.data[t.index] = Array(e), a = 0; a < e; a++)
        i[a] = bt;
    return t.index++, i;
  }
  function ni(e, t) {
    return typeof t == "function" ? t(e) : t;
  }
  function jo(e) {
    var t = nt();
    return rc(t, Fe, e);
  }
  function rc(e, t, i) {
    var a = e.queue;
    if (a === null) throw Error(o(311));
    a.lastRenderedReducer = i;
    var r = e.baseQueue, u = a.pending;
    if (u !== null) {
      if (r !== null) {
        var p = r.next;
        r.next = u.next, u.next = p;
      }
      t.baseQueue = r = u, a.pending = null;
    }
    if (u = e.baseState, r === null) e.memoizedState = u;
    else {
      t = r.next;
      var m = p = null, _ = null, O = t, k = !1;
      do {
        var V = O.lane & -536870913;
        if (V !== O.lane ? (Ae & V) === V : (ti & V) === V) {
          var R = O.revertLane;
          if (R === 0)
            _ !== null && (_ = _.next = {
              lane: 0,
              revertLane: 0,
              gesture: null,
              action: O.action,
              hasEagerState: O.hasEagerState,
              eagerState: O.eagerState,
              next: null
            }), V === fa && (k = !0);
          else if ((ti & R) === R) {
            O = O.next, R === fa && (k = !0);
            continue;
          } else
            V = {
              lane: 0,
              revertLane: O.revertLane,
              gesture: null,
              action: O.action,
              hasEagerState: O.hasEagerState,
              eagerState: O.eagerState,
              next: null
            }, _ === null ? (m = _ = V, p = u) : _ = _.next = V, Se.lanes |= R, ki |= R;
          V = O.action, ya && i(u, V), u = O.hasEagerState ? O.eagerState : i(u, V);
        } else
          R = {
            lane: V,
            revertLane: O.revertLane,
            gesture: O.gesture,
            action: O.action,
            hasEagerState: O.hasEagerState,
            eagerState: O.eagerState,
            next: null
          }, _ === null ? (m = _ = R, p = u) : _ = _.next = R, Se.lanes |= V, ki |= V;
        O = O.next;
      } while (O !== null && O !== t);
      if (_ === null ? p = u : _.next = m, !Pt(u, e.memoizedState) && (st = !0, k && (i = Ya, i !== null)))
        throw i;
      e.memoizedState = u, e.baseState = p, e.baseQueue = _, a.lastRenderedState = u;
    }
    return r === null && (a.lanes = 0), [e.memoizedState, a.dispatch];
  }
  function oc(e) {
    var t = nt(), i = t.queue;
    if (i === null) throw Error(o(311));
    i.lastRenderedReducer = e;
    var a = i.dispatch, r = i.pending, u = t.memoizedState;
    if (r !== null) {
      i.pending = null;
      var p = r = r.next;
      do
        u = e(u, p.action), p = p.next;
      while (p !== r);
      Pt(u, t.memoizedState) || (st = !0), t.memoizedState = u, t.baseQueue === null && (t.baseState = u), i.lastRenderedState = u;
    }
    return [u, a];
  }
  function Ug(e, t, i) {
    var a = Se, r = nt(), u = we;
    if (u) {
      if (i === void 0) throw Error(o(407));
      i = i();
    } else i = t();
    var p = !Pt(
      (Fe || r).memoizedState,
      i
    );
    if (p && (r.memoizedState = i, st = !0), r = r.queue, cc(Vg.bind(null, a, r, e), [
      e
    ]), e = r.getSnapshot !== t || p || ot !== null && (ot.memoizedState.tag & 1) !== 0, Qa(
      e ? 9 : 8,
      { destroy: void 0 },
      Bg.bind(null, a, r, i, t),
      null
    ), e) {
      if (a.flags |= 2048, $e === null) throw Error(o(349));
      u || (ti & 127) !== 0 || Lg(a, t, i);
    }
    return i;
  }
  function Lg(e, t, i) {
    e.flags |= 16384, e = { getSnapshot: t, value: i }, t = Se.updateQueue, t === null ? (t = zo(), Se.updateQueue = t, t.stores = [e]) : (i = t.stores, i === null ? t.stores = [e] : i.push(e));
  }
  function Bg(e, t, i, a) {
    t.value = i, t.getSnapshot = a, Ig(t) && qg(e);
  }
  function Vg(e, t, i) {
    return i(function() {
      Ig(t) && qg(e);
    });
  }
  function Ig(e) {
    var t = e.getSnapshot;
    e = e.value;
    try {
      var i = t();
      return !Pt(e, i);
    } catch {
      return !0;
    }
  }
  function qg(e) {
    var t = ra(e, 2);
    t !== null && It(t, e, 2);
  }
  function sc(e) {
    var t = Nt();
    if (typeof e == "function") {
      var i = e;
      if (e = i(), ya) {
        bi(!0);
        try {
          i();
        } finally {
          bi(!1);
        }
      }
    }
    return t.memoizedState = t.baseState = e, t.queue = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: ni,
      lastRenderedState: e
    }, t;
  }
  function Gg(e, t, i, a) {
    return e.baseState = i, rc(
      e,
      Fe,
      typeof a == "function" ? a : ni
    );
  }
  function Lx(e, t, i, a, r) {
    if (No(e)) throw Error(o(485));
    if (e = t.action, e !== null) {
      var u = {
        payload: r,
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
      ie.T !== null ? i(!0) : u.isTransition = !1, a(u), i = t.pending, i === null ? (u.next = t.pending = u, Kg(t, u)) : (u.next = i.next, t.pending = i.next = u);
    }
  }
  function Kg(e, t) {
    var i = t.action, a = t.payload, r = e.state;
    if (t.isTransition) {
      var u = ie.T, p = {};
      p.types = u !== null ? u.types : null, ie.T = p;
      try {
        var m = i(r, a), _ = ie.S;
        _ !== null && _(p, m), Fg(e, t, m);
      } catch (O) {
        uc(e, t, O);
      } finally {
        u !== null && p.types !== null && (u.types = p.types), ie.T = u;
      }
    } else
      try {
        u = i(r, a), Fg(e, t, u);
      } catch (O) {
        uc(e, t, O);
      }
  }
  function Fg(e, t, i) {
    i !== null && typeof i == "object" && typeof i.then == "function" ? i.then(
      function(a) {
        Yg(e, t, a);
      },
      function(a) {
        return uc(e, t, a);
      }
    ) : Yg(e, t, i);
  }
  function Yg(e, t, i) {
    t.status = "fulfilled", t.value = i, $g(t), e.state = i, t = e.pending, t !== null && (i = t.next, i === t ? e.pending = null : (i = i.next, t.next = i, Kg(e, i)));
  }
  function uc(e, t, i) {
    var a = e.pending;
    if (e.pending = null, a !== null) {
      a = a.next;
      do
        t.status = "rejected", t.reason = i, $g(t), t = t.next;
      while (t !== a);
    }
    e.action = null;
  }
  function $g(e) {
    e = e.listeners;
    for (var t = 0; t < e.length; t++) (0, e[t])();
  }
  function Xg(e, t) {
    return t;
  }
  function Pg(e, t) {
    if (we) {
      var i = $e.formState;
      if (i !== null) {
        e: {
          var a = Se;
          if (we) {
            if (Xe) {
              t: {
                for (var r = Xe, u = dn; r.nodeType !== 8; ) {
                  if (!u) {
                    r = null;
                    break t;
                  }
                  if (r = pn(
                    r.nextSibling
                  ), r === null) {
                    r = null;
                    break t;
                  }
                }
                u = r.data, r = u === "F!" || u === "F" ? r : null;
              }
              if (r) {
                Xe = pn(
                  r.nextSibling
                ), a = r.data === "F!";
                break e;
              }
            }
            Ei(a);
          }
          a = !1;
        }
        a && (t = i[0]);
      }
    }
    return i = Nt(), i.memoizedState = i.baseState = t, a = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: Xg,
      lastRenderedState: t
    }, i.queue = a, i = gm.bind(
      null,
      Se,
      a
    ), a.dispatch = i, a = sc(!1), u = mc.bind(
      null,
      Se,
      !1,
      a.queue
    ), a = Nt(), r = {
      state: t,
      dispatch: null,
      action: e,
      pending: null
    }, a.queue = r, i = Lx.bind(
      null,
      Se,
      r,
      u,
      i
    ), r.dispatch = i, a.memoizedState = e, [t, i, !1];
  }
  function Zg(e) {
    var t = nt();
    return Qg(t, Fe, e);
  }
  function Qg(e, t, i) {
    if (t = rc(
      e,
      t,
      Xg
    )[0], e = jo(ni)[0], typeof t == "object" && t !== null && typeof t.then == "function")
      try {
        var a = nr(t);
      } catch (p) {
        throw p === $a ? vo : p;
      }
    else a = t;
    t = nt();
    var r = t.queue, u = r.dispatch;
    return i !== t.memoizedState && (Se.flags |= 2048, Qa(
      9,
      { destroy: void 0 },
      Bx.bind(null, r, i),
      null
    )), [a, u, e];
  }
  function Bx(e, t) {
    e.action = t;
  }
  function Jg(e) {
    var t = nt(), i = Fe;
    if (i !== null)
      return Qg(t, i, e);
    nt(), t = t.memoizedState, i = nt();
    var a = i.queue.dispatch;
    return i.memoizedState = e, [t, a, !1];
  }
  function Qa(e, t, i, a) {
    return e = { tag: e, create: i, deps: a, inst: t, next: null }, t = Se.updateQueue, t === null && (t = zo(), Se.updateQueue = t), i = t.lastEffect, i === null ? t.lastEffect = e.next = e : (a = i.next, i.next = e, e.next = a, t.lastEffect = e), e;
  }
  function Wg() {
    return nt().memoizedState;
  }
  function To(e, t, i, a) {
    var r = Nt();
    Se.flags |= e, r.memoizedState = Qa(
      1 | t,
      { destroy: void 0 },
      i,
      a === void 0 ? null : a
    );
  }
  function Oo(e, t, i, a) {
    var r = nt();
    a = a === void 0 ? null : a;
    var u = r.memoizedState.inst;
    Fe !== null && a !== null && ec(a, Fe.memoizedState.deps) ? r.memoizedState = Qa(t, u, i, a) : (Se.flags |= e, r.memoizedState = Qa(
      1 | t,
      u,
      i,
      a
    ));
  }
  function em(e, t) {
    To(8390656, 8, e, t);
  }
  function cc(e, t) {
    Oo(2048, 8, e, t);
  }
  function Vx(e) {
    Se.flags |= 4;
    var t = Se.updateQueue;
    if (t === null)
      t = zo(), Se.updateQueue = t, t.events = [e];
    else {
      var i = t.events;
      i === null ? t.events = [e] : i.push(e);
    }
  }
  function tm(e) {
    var t = nt().memoizedState;
    return Vx({ ref: t, nextImpl: e }), function() {
      if ((Be & 2) !== 0) throw Error(o(440));
      return t.impl.apply(void 0, arguments);
    };
  }
  function nm(e, t) {
    return Oo(4, 2, e, t);
  }
  function im(e, t) {
    return Oo(4, 4, e, t);
  }
  function am(e, t) {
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
  function lm(e, t, i) {
    i = i != null ? i.concat([e]) : null, Oo(4, 4, am.bind(null, t, e), i);
  }
  function dc() {
  }
  function rm(e, t) {
    var i = nt();
    t = t === void 0 ? null : t;
    var a = i.memoizedState;
    return t !== null && ec(t, a[1]) ? a[0] : (i.memoizedState = [e, t], e);
  }
  function om(e, t) {
    var i = nt();
    t = t === void 0 ? null : t;
    var a = i.memoizedState;
    if (t !== null && ec(t, a[1]))
      return a[0];
    if (a = e(), ya) {
      bi(!0);
      try {
        e();
      } finally {
        bi(!1);
      }
    }
    return i.memoizedState = [a, t], a;
  }
  function fc(e, t, i) {
    return i === void 0 || (ti & 1073741824) !== 0 && (Ae & 261930) === 0 ? e.memoizedState = t : (e.memoizedState = i, e = yh(), Se.lanes |= e, ki |= e, i);
  }
  function sm(e, t, i, a) {
    return Pt(i, t) ? i : Oi.current !== null ? (e = fc(e, i, a), Pt(e, t) || (st = !0), e) : (ti & 106) === 0 || (ti & 1073741824) !== 0 && (Ae & 261930) === 0 ? (st = !0, e.memoizedState = i) : (e = yh(), Se.lanes |= e, ki |= e, t);
  }
  function um(e, t, i, a, r) {
    var u = de.p;
    de.p = u !== 0 && 8 > u ? u : 8;
    var p = ie.T, m = {};
    m.types = p !== null ? p.types : null, ie.T = m, mc(e, !1, t, i);
    try {
      var _ = r(), O = ie.S;
      if (O !== null && O(m, _), _ !== null && typeof _ == "object" && typeof _.then == "function") {
        var k = Hx(
          _,
          a
        );
        ir(
          e,
          t,
          k,
          en(e)
        );
      } else
        ir(
          e,
          t,
          a,
          en(e)
        );
    } catch (V) {
      ir(
        e,
        t,
        { then: function() {
        }, status: "rejected", reason: V },
        en()
      );
    } finally {
      de.p = u, p !== null && m.types !== null && (p.types = m.types), ie.T = p;
    }
  }
  function Ix() {
  }
  function pc(e, t, i, a) {
    if (e.tag !== 5) throw Error(o(476));
    var r = cm(e).queue;
    um(
      e,
      r,
      t,
      dt,
      i === null ? Ix : function() {
        return dm(e), i(a);
      }
    );
  }
  function cm(e) {
    var t = e.memoizedState;
    if (t !== null) return t;
    t = {
      memoizedState: dt,
      baseState: dt,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: ni,
        lastRenderedState: dt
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
        lastRenderedReducer: ni,
        lastRenderedState: i
      },
      next: null
    }, e.memoizedState = t, e = e.alternate, e !== null && (e.memoizedState = t), t;
  }
  function dm(e) {
    var t = cm(e);
    t.next === null && (t = e.alternate.memoizedState), ir(
      e,
      t.next.queue,
      {},
      en()
    );
  }
  function gc() {
    return _t(hl);
  }
  function fm() {
    return nt().memoizedState;
  }
  function pm() {
    return nt().memoizedState;
  }
  function qx(e) {
    for (var t = e.return; t !== null; ) {
      switch (t.tag) {
        case 24:
        case 3:
          var i = en();
          e = ji(i);
          var a = Ti(t, e, i);
          a !== null && (It(a, t, i), Ql(a, t, i)), t = { cache: qu() }, e.payload = t;
          return;
      }
      t = t.return;
    }
  }
  function Gx(e, t, i) {
    var a = en();
    i = {
      lane: a,
      revertLane: 0,
      gesture: null,
      action: i,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, No(e) ? mm(t, i) : (i = Du(e, t, i, a), i !== null && (It(i, e, a), hm(i, t, a)));
  }
  function gm(e, t, i) {
    var a = en();
    ir(e, t, i, a);
  }
  function ir(e, t, i, a) {
    var r = {
      lane: a,
      revertLane: 0,
      gesture: null,
      action: i,
      hasEagerState: !1,
      eagerState: null,
      next: null
    };
    if (No(e)) mm(t, r);
    else {
      var u = e.alternate;
      if (e.lanes === 0 && (u === null || u.lanes === 0) && (u = t.lastRenderedReducer, u !== null))
        try {
          var p = t.lastRenderedState, m = u(p, i);
          if (r.hasEagerState = !0, r.eagerState = m, Pt(m, p))
            return oo(e, t, r, 0), $e === null && ro(), !1;
        } catch {
        } finally {
        }
      if (i = Du(e, t, r, a), i !== null)
        return It(i, e, a), hm(i, t, a), !0;
    }
    return !1;
  }
  function mc(e, t, i, a) {
    if (a = {
      lane: 2,
      revertLane: ld(),
      gesture: null,
      action: a,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, No(e)) {
      if (t) throw Error(o(479));
    } else
      t = Du(
        e,
        i,
        a,
        2
      ), t !== null && It(t, e, 2);
  }
  function No(e) {
    var t = e.alternate;
    return e === Se || t !== null && t === Se;
  }
  function mm(e, t) {
    Pa = Eo = !0;
    var i = e.pending;
    i === null ? t.next = t : (t.next = i.next, i.next = t), e.pending = t;
  }
  function hm(e, t, i) {
    if ((i & 4194048) !== 0) {
      var a = t.lanes;
      a &= e.pendingLanes, i |= a, t.lanes = i, yp(e, i);
    }
  }
  var Ao = {
    readContext: _t,
    use: Ro,
    useCallback: et,
    useContext: et,
    useEffect: et,
    useImperativeHandle: et,
    useLayoutEffect: et,
    useInsertionEffect: et,
    useMemo: et,
    useReducer: et,
    useRef: et,
    useState: et,
    useDebugValue: et,
    useDeferredValue: et,
    useTransition: et,
    useSyncExternalStore: et,
    useId: et,
    useHostTransitionStatus: et,
    useFormState: et,
    useActionState: et,
    useOptimistic: et,
    useMemoCache: et,
    useCacheRefresh: et,
    useEffectEvent: et
  }, ym = {
    readContext: _t,
    use: Ro,
    useCallback: function(e, t) {
      return Nt().memoizedState = [
        e,
        t === void 0 ? null : t
      ], e;
    },
    useContext: _t,
    useEffect: em,
    useImperativeHandle: function(e, t, i) {
      i = i != null ? i.concat([e]) : null, To(
        4194308,
        4,
        am.bind(null, t, e),
        i
      );
    },
    useLayoutEffect: function(e, t) {
      return To(4194308, 4, e, t);
    },
    useInsertionEffect: function(e, t) {
      To(4, 2, e, t);
    },
    useMemo: function(e, t) {
      var i = Nt();
      t = t === void 0 ? null : t;
      var a = e();
      if (ya) {
        bi(!0);
        try {
          e();
        } finally {
          bi(!1);
        }
      }
      return i.memoizedState = [a, t], a;
    },
    useReducer: function(e, t, i) {
      var a = Nt();
      if (i !== void 0) {
        var r = i(t);
        if (ya) {
          bi(!0);
          try {
            i(t);
          } finally {
            bi(!1);
          }
        }
      } else r = t;
      return a.memoizedState = a.baseState = r, e = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: e,
        lastRenderedState: r
      }, a.queue = e, e = e.dispatch = Gx.bind(
        null,
        Se,
        e
      ), [a.memoizedState, e];
    },
    useRef: function(e) {
      var t = Nt();
      return e = { current: e }, t.memoizedState = e;
    },
    useState: function(e) {
      e = sc(e);
      var t = e.queue, i = gm.bind(null, Se, t);
      return t.dispatch = i, [e.memoizedState, i];
    },
    useDebugValue: dc,
    useDeferredValue: function(e, t) {
      var i = Nt();
      return fc(i, e, t);
    },
    useTransition: function() {
      var e = sc(!1);
      return e = um.bind(
        null,
        Se,
        e.queue,
        !0,
        !1
      ), Nt().memoizedState = e, [!1, e];
    },
    useSyncExternalStore: function(e, t, i) {
      var a = Se, r = Nt();
      if (we) {
        if (i === void 0)
          throw Error(o(407));
        i = i();
      } else {
        if (i = t(), $e === null)
          throw Error(o(349));
        (Ae & 127) !== 0 || Lg(a, t, i);
      }
      r.memoizedState = i;
      var u = { value: i, getSnapshot: t };
      return r.queue = u, em(Vg.bind(null, a, u, e), [
        e
      ]), a.flags |= 2048, Qa(
        9,
        { destroy: void 0 },
        Bg.bind(
          null,
          a,
          u,
          i,
          t
        ),
        null
      ), i;
    },
    useId: function() {
      var e = Nt(), t = $e.identifierPrefix;
      if (we) {
        var i = An, a = Nn;
        i = (a & ~(1 << 32 - $t(a) - 1)).toString(32) + i, t = "_" + t + "R_" + i, i = wo++, 0 < i && (t += "H" + i.toString(32)), t += "_";
      } else
        i = kx++, t = "_" + t + "r_" + i.toString(32) + "_";
      return e.memoizedState = t;
    },
    useHostTransitionStatus: gc,
    useFormState: Pg,
    useActionState: Pg,
    useOptimistic: function(e) {
      var t = Nt();
      t.memoizedState = t.baseState = e;
      var i = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: null,
        lastRenderedState: null
      };
      return t.queue = i, t = mc.bind(
        null,
        Se,
        !0,
        i
      ), i.dispatch = t, [e, t];
    },
    useMemoCache: lc,
    useCacheRefresh: function() {
      return Nt().memoizedState = qx.bind(
        null,
        Se
      );
    },
    useEffectEvent: function(e) {
      var t = Nt(), i = { impl: e };
      return t.memoizedState = i, function() {
        if ((Be & 2) !== 0)
          throw Error(o(440));
        return i.impl.apply(void 0, arguments);
      };
    }
  }, vm = {
    readContext: _t,
    use: Ro,
    useCallback: rm,
    useContext: _t,
    useEffect: cc,
    useImperativeHandle: lm,
    useInsertionEffect: nm,
    useLayoutEffect: im,
    useMemo: om,
    useReducer: jo,
    useRef: Wg,
    useState: function() {
      return jo(ni);
    },
    useDebugValue: dc,
    useDeferredValue: function(e, t) {
      var i = nt();
      return sm(
        i,
        Fe.memoizedState,
        e,
        t
      );
    },
    useTransition: function() {
      var e = jo(ni)[0], t = nt().memoizedState;
      return [
        typeof e == "boolean" ? e : nr(e),
        t
      ];
    },
    useSyncExternalStore: Ug,
    useId: fm,
    useHostTransitionStatus: gc,
    useFormState: Zg,
    useActionState: Zg,
    useOptimistic: function(e, t) {
      var i = nt();
      return Gg(i, Fe, e, t);
    },
    useMemoCache: lc,
    useCacheRefresh: pm,
    useEffectEvent: tm
  }, Kx = {
    readContext: _t,
    use: Ro,
    useCallback: rm,
    useContext: _t,
    useEffect: cc,
    useImperativeHandle: lm,
    useInsertionEffect: nm,
    useLayoutEffect: im,
    useMemo: om,
    useReducer: oc,
    useRef: Wg,
    useState: function() {
      return oc(ni);
    },
    useDebugValue: dc,
    useDeferredValue: function(e, t) {
      var i = nt();
      return Fe === null ? fc(i, e, t) : sm(
        i,
        Fe.memoizedState,
        e,
        t
      );
    },
    useTransition: function() {
      var e = oc(ni)[0], t = nt().memoizedState;
      return [
        typeof e == "boolean" ? e : nr(e),
        t
      ];
    },
    useSyncExternalStore: Ug,
    useId: fm,
    useHostTransitionStatus: gc,
    useFormState: Jg,
    useActionState: Jg,
    useOptimistic: function(e, t) {
      var i = nt();
      return Fe !== null ? Gg(i, Fe, e, t) : (i.baseState = e, [e, i.queue.dispatch]);
    },
    useMemoCache: lc,
    useCacheRefresh: pm,
    useEffectEvent: tm
  };
  function hc(e, t, i, a) {
    t = e.memoizedState, i = i(a, t), i = i == null ? t : I({}, t, i), e.memoizedState = i, e.lanes === 0 && (e.updateQueue.baseState = i);
  }
  var yc = {
    enqueueSetState: function(e, t, i) {
      e = e._reactInternals;
      var a = en(), r = ji(a);
      r.payload = t, i != null && (r.callback = i), t = Ti(e, r, a), t !== null && (It(t, e, a), Ql(t, e, a));
    },
    enqueueReplaceState: function(e, t, i) {
      e = e._reactInternals;
      var a = en(), r = ji(a);
      r.tag = 1, r.payload = t, i != null && (r.callback = i), t = Ti(e, r, a), t !== null && (It(t, e, a), Ql(t, e, a));
    },
    enqueueForceUpdate: function(e, t) {
      e = e._reactInternals;
      var i = en(), a = ji(i);
      a.tag = 2, t != null && (a.callback = t), t = Ti(e, a, i), t !== null && (It(t, e, i), Ql(t, e, i));
    }
  };
  function bm(e, t, i, a, r, u, p) {
    return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(a, u, p) : t.prototype && t.prototype.isPureReactComponent ? !Gl(i, a) || !Gl(r, u) : !0;
  }
  function xm(e, t, i, a) {
    e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(i, a), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(i, a), t.state !== e && yc.enqueueReplaceState(t, t.state, null);
  }
  function va(e, t) {
    var i = t;
    if ("ref" in t) {
      i = {};
      for (var a in t)
        a !== "ref" && (i[a] = t[a]);
    }
    if (e = e.defaultProps) {
      i === t && (i = I({}, i));
      for (var r in e)
        i[r] === void 0 && (i[r] = e[r]);
    }
    return i;
  }
  function Sm(e) {
    lo(e);
  }
  function _m(e) {
    console.error(e);
  }
  function Cm(e) {
    lo(e);
  }
  function Do(e, t) {
    try {
      var i = e.onUncaughtError;
      i(t.value, { componentStack: t.stack });
    } catch (a) {
      setTimeout(function() {
        throw a;
      });
    }
  }
  function Em(e, t, i) {
    try {
      var a = e.onCaughtError;
      a(i.value, {
        componentStack: i.stack,
        errorBoundary: t.tag === 1 ? t.stateNode : null
      });
    } catch (r) {
      setTimeout(function() {
        throw r;
      });
    }
  }
  function vc(e, t, i) {
    return i = ji(i), i.tag = 3, i.payload = { element: null }, i.callback = function() {
      Do(e, t);
    }, i;
  }
  function wm(e) {
    return e = ji(e), e.tag = 3, e;
  }
  function zm(e, t, i, a) {
    var r = i.type.getDerivedStateFromError;
    if (typeof r == "function") {
      var u = a.value;
      e.payload = function() {
        return r(u);
      }, e.callback = function() {
        Em(t, i, a);
      };
    }
    var p = i.stateNode;
    p !== null && typeof p.componentDidCatch == "function" && (e.callback = function() {
      Em(t, i, a), typeof r != "function" && (Ui === null ? Ui = /* @__PURE__ */ new Set([this]) : Ui.add(this));
      var m = a.stack;
      this.componentDidCatch(a.value, {
        componentStack: m !== null ? m : ""
      });
    });
  }
  function Fx(e, t, i, a, r) {
    if (i.flags |= 32768, a !== null && typeof a == "object" && typeof a.then == "function") {
      if (t = i.alternate, t !== null && ca(
        t,
        i,
        r,
        !0
      ), i = Ct.current, i !== null) {
        switch (i.tag) {
          case 31:
          case 13:
          case 19:
            return jt === null ? es() : i.alternate === null && tt === 0 && (tt = 3), i.flags &= -257, i.flags |= 65536, i.lanes = r, a === bo ? i.flags |= 16384 : (t = i.updateQueue, t === null ? i.updateQueue = /* @__PURE__ */ new Set([a]) : t.add(a), nd(e, a, r)), !1;
          case 22:
            return i.flags |= 65536, a === bo ? i.flags |= 16384 : (t = i.updateQueue, t === null ? (t = {
              transitions: null,
              markerInstances: null,
              retryQueue: /* @__PURE__ */ new Set([a])
            }, i.updateQueue = t) : (i = t.retryQueue, i === null ? t.retryQueue = /* @__PURE__ */ new Set([a]) : i.add(a)), nd(e, a, r)), !1;
        }
        throw Error(o(435, i.tag));
      }
      return nd(e, a, r), es(), !1;
    }
    if (we)
      return t = Ct.current, t !== null ? ((t.flags & 65536) === 0 && (t.flags |= 256), t.flags |= 65536, t.lanes = r, a !== Lu && (e = Error(o(422), { cause: a }), Yl(sn(e, i)))) : (a !== Lu && (t = Error(o(423), {
        cause: a
      }), Yl(
        sn(t, i)
      )), e = e.current.alternate, e.flags |= 65536, r &= -r, e.lanes |= r, a = sn(a, i), r = vc(
        e.stateNode,
        a,
        r
      ), Xu(e, r), tt !== 4 && (tt = 2)), !1;
    var u = Error(o(520), { cause: a });
    if (u = sn(u, i), dr === null ? dr = [u] : dr.push(u), tt !== 4 && (tt = 2), t === null) return !0;
    a = sn(a, i), i = t;
    do {
      switch (i.tag) {
        case 3:
          return i.flags |= 65536, e = r & -r, i.lanes |= e, e = vc(i.stateNode, a, e), Xu(i, e), !1;
        case 1:
          if (t = i.type, u = i.stateNode, (i.flags & 128) === 0 && (typeof t.getDerivedStateFromError == "function" || u !== null && typeof u.componentDidCatch == "function" && (Ui === null || !Ui.has(u))))
            return i.flags |= 65536, r &= -r, i.lanes |= r, r = wm(r), zm(
              r,
              e,
              i,
              a
            ), Xu(i, r), !1;
          break;
        case 22:
          if (i.memoizedState !== null)
            return i.flags |= 65536, !1;
      }
      i = i.return;
    } while (i !== null);
    return !1;
  }
  var bc = Error(o(461)), st = !1;
  function ft(e, t, i, a) {
    t.child = e === null ? Og(t, null, i, a) : ha(
      t,
      e.child,
      i,
      a
    );
  }
  function Rm(e, t, i, a, r) {
    i = i.render;
    var u = t.ref;
    if ("ref" in a) {
      var p = {};
      for (var m in a)
        m !== "ref" && (p[m] = a[m]);
    } else p = a;
    return da(t), a = tc(
      e,
      t,
      i,
      p,
      u,
      r
    ), m = nc(), e !== null && !st ? (ic(e, t, r), ii(e, t, r)) : (we && m && fo(t), t.flags |= 1, ft(e, t, a, r), t.child);
  }
  function jm(e, t, i, a, r) {
    if (e === null) {
      var u = i.type;
      return typeof u == "function" && !Mu(u) && u.defaultProps === void 0 && i.compare === null ? (t.tag = 15, t.type = u, Tm(
        e,
        t,
        u,
        a,
        r
      )) : (e = uo(
        i.type,
        null,
        a,
        t,
        t.mode,
        r
      ), e.ref = t.ref, e.return = t, t.child = e);
    }
    if (u = e.child, !Rc(e, r)) {
      var p = u.memoizedProps;
      if (i = i.compare, i = i !== null ? i : Gl, i(p, a) && e.ref === t.ref)
        return ii(e, t, r);
    }
    return t.flags |= 1, e = Qn(u, a), e.ref = t.ref, e.return = t, t.child = e;
  }
  function Tm(e, t, i, a, r) {
    if (e !== null) {
      var u = e.memoizedProps;
      if (Gl(u, a) && e.ref === t.ref)
        if (st = !1, t.pendingProps = a = u, Rc(e, r))
          (e.flags & 131072) !== 0 && (st = !0);
        else
          return t.lanes = e.lanes, ii(e, t, r);
    }
    return xc(
      e,
      t,
      i,
      a,
      r
    );
  }
  function Om(e, t, i, a) {
    var r = a.children, u = e !== null ? e.memoizedState : null;
    if (e === null && t.stateNode === null && (t.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), a.mode === "hidden") {
      if ((t.flags & 128) !== 0) {
        if (u = u !== null ? u.baseLanes | i : i, e !== null) {
          for (a = t.child = e.child, r = 0; a !== null; )
            r = r | a.lanes | a.childLanes, a = a.sibling;
          a = r & ~u;
        } else a = 0, t.child = null;
        return Nm(
          e,
          t,
          u,
          i,
          a
        );
      }
      if ((i & 536870912) !== 0)
        t.memoizedState = { baseLanes: 0, cachePool: null }, e !== null && yo(
          t,
          u !== null ? u.cachePool : null
        ), u !== null ? Dg(t, u) : Zu(), Mg(t);
      else
        return a = t.lanes = 536870912, Nm(
          e,
          t,
          u !== null ? u.baseLanes | i : i,
          i,
          a
        );
    } else
      u !== null ? (yo(t, u.cachePool), Dg(t, u), Ai(), t.memoizedState = null) : (e !== null && yo(t, null), Zu(), Ai());
    return ft(e, t, r, i), t.child;
  }
  function ar(e, t) {
    return e !== null && e.tag === 22 || t.stateNode !== null || (t.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), t.sibling;
  }
  function Nm(e, t, i, a, r) {
    var u = Ku();
    return u = u === null ? null : { parent: rt._currentValue, pool: u }, t.memoizedState = {
      baseLanes: i,
      cachePool: u
    }, e !== null && yo(t, null), Zu(), Mg(t), e !== null && ca(e, t, a, !0), t.childLanes = r, null;
  }
  function Mo(e, t) {
    return t = Ho(
      { mode: t.mode, children: t.children },
      e.mode
    ), t.ref = e.ref, e.child = t, t.return = e, t;
  }
  function Am(e, t, i) {
    return ha(t, e.child, null, i), e = Mo(t, t.pendingProps), e.flags |= 2, Zt(t), t.memoizedState = null, e;
  }
  function Yx(e, t, i) {
    var a = t.pendingProps, r = (t.flags & 128) !== 0;
    if (t.flags &= -129, e === null) {
      if (we) {
        if (a.mode === "hidden")
          return e = Mo(t, a), t.lanes = 536870912, e.memoizedState = { baseLanes: 0, cachePool: null }, ar(null, e);
        if (Ju(t), (e = Xe) ? (e = ay(
          e,
          dn
        ), e = e !== null && e.data === "&" ? e : null, e !== null && (t.memoizedState = {
          dehydrated: e,
          treeContext: _i !== null ? { id: Nn, overflow: An } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, i = mg(e), i.return = t, t.child = i, mt = t, Xe = null)) : e = null, e === null) throw Ei(t);
        return t.lanes = 536870912, null;
      }
      return Mo(t, a);
    }
    var u = e.memoizedState;
    if (u !== null) {
      var p = u.dehydrated;
      if (Ju(t), r)
        if (t.flags & 256)
          t.flags &= -257, t = Am(
            e,
            t,
            i
          );
        else if (t.memoizedState !== null)
          t.child = e.child, t.flags |= 128, t = null;
        else throw Error(o(558));
      else if (st || ca(e, t, i, !1), r = (i & e.childLanes) !== 0, st || r) {
        if (Oi.current === null) {
          if (a = $e, a !== null && (p = vp(a, i), p !== 0 && p !== u.retryLane))
            throw u.retryLane = p, ra(e, p), It(a, e, p), bc;
          es();
        }
        t = Am(
          e,
          t,
          i
        );
      } else
        e = u.treeContext, Xe = pn(p.nextSibling), mt = t, we = !0, Ci = null, dn = !1, e !== null && vg(t, e), t = Mo(t, a), t.flags |= 134221824;
      return t;
    }
    return e = Qn(e.child, {
      mode: a.mode,
      children: a.children
    }), e.ref = t.ref, t.child = e, e.return = t, e;
  }
  function Ja(e, t) {
    var i = t.ref;
    if (i === null)
      e !== null && e.ref !== null && (t.flags |= 4194816);
    else {
      if (typeof i != "function" && typeof i != "object")
        throw Error(o(284));
      (e === null || e.ref !== i) && (t.flags |= 4194816);
    }
  }
  function xc(e, t, i, a, r) {
    return da(t), i = tc(
      e,
      t,
      i,
      a,
      void 0,
      r
    ), a = nc(), e !== null && !st ? (ic(e, t, r), ii(e, t, r)) : (we && a && fo(t), t.flags |= 1, ft(e, t, i, r), t.child);
  }
  function Dm(e, t, i, a, r, u) {
    return da(t), t.updateQueue = null, i = kg(
      t,
      a,
      i,
      r
    ), Hg(e), a = nc(), e !== null && !st ? (ic(e, t, u), ii(e, t, u)) : (we && a && fo(t), t.flags |= 1, ft(e, t, i, u), t.child);
  }
  function Mm(e, t, i, a, r) {
    if (da(t), t.stateNode === null) {
      var u = qa, p = i.contextType;
      typeof p == "object" && p !== null && (u = _t(p)), u = new i(a, u), t.memoizedState = u.state !== null && u.state !== void 0 ? u.state : null, u.updater = yc, t.stateNode = u, u._reactInternals = t, u = t.stateNode, u.props = a, u.state = t.memoizedState, u.refs = {}, Yu(t), p = i.contextType, u.context = typeof p == "object" && p !== null ? _t(p) : qa, u.state = t.memoizedState, p = i.getDerivedStateFromProps, typeof p == "function" && (hc(
        t,
        i,
        p,
        a
      ), u.state = t.memoizedState), typeof i.getDerivedStateFromProps == "function" || typeof u.getSnapshotBeforeUpdate == "function" || typeof u.UNSAFE_componentWillMount != "function" && typeof u.componentWillMount != "function" || (p = u.state, typeof u.componentWillMount == "function" && u.componentWillMount(), typeof u.UNSAFE_componentWillMount == "function" && u.UNSAFE_componentWillMount(), p !== u.state && yc.enqueueReplaceState(u, u.state, null), Wl(t, a, u, r), Jl(), u.state = t.memoizedState), typeof u.componentDidMount == "function" && (t.flags |= 4194308), a = !0;
    } else if (e === null) {
      u = t.stateNode;
      var m = t.memoizedProps, _ = va(i, m);
      u.props = _;
      var O = u.context, k = i.contextType;
      p = qa, typeof k == "object" && k !== null && (p = _t(k));
      var V = i.getDerivedStateFromProps;
      k = typeof V == "function" || typeof u.getSnapshotBeforeUpdate == "function", m = t.pendingProps !== m, k || typeof u.UNSAFE_componentWillReceiveProps != "function" && typeof u.componentWillReceiveProps != "function" || (m || O !== p) && xm(
        t,
        u,
        a,
        p
      ), Ri = !1;
      var R = t.memoizedState;
      u.state = R, Wl(t, a, u, r), Jl(), O = t.memoizedState, m || R !== O || Ri ? (typeof V == "function" && (hc(
        t,
        i,
        V,
        a
      ), O = t.memoizedState), (_ = Ri || bm(
        t,
        i,
        _,
        a,
        R,
        O,
        p
      )) ? (k || typeof u.UNSAFE_componentWillMount != "function" && typeof u.componentWillMount != "function" || (typeof u.componentWillMount == "function" && u.componentWillMount(), typeof u.UNSAFE_componentWillMount == "function" && u.UNSAFE_componentWillMount()), typeof u.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof u.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = a, t.memoizedState = O), u.props = a, u.state = O, u.context = p, a = _) : (typeof u.componentDidMount == "function" && (t.flags |= 4194308), a = !1);
    } else {
      u = t.stateNode, $u(e, t), p = t.memoizedProps, k = va(i, p), u.props = k, V = t.pendingProps, R = u.context, O = i.contextType, _ = qa, typeof O == "object" && O !== null && (_ = _t(O)), m = i.getDerivedStateFromProps, (O = typeof m == "function" || typeof u.getSnapshotBeforeUpdate == "function") || typeof u.UNSAFE_componentWillReceiveProps != "function" && typeof u.componentWillReceiveProps != "function" || (p !== V || R !== _) && xm(
        t,
        u,
        a,
        _
      ), Ri = !1, R = t.memoizedState, u.state = R, Wl(t, a, u, r), Jl();
      var H = t.memoizedState;
      p !== V || R !== H || Ri || e !== null && e.dependencies !== null && mo(e.dependencies) ? (typeof m == "function" && (hc(
        t,
        i,
        m,
        a
      ), H = t.memoizedState), (k = Ri || bm(
        t,
        i,
        k,
        a,
        R,
        H,
        _
      ) || e !== null && e.dependencies !== null && mo(e.dependencies)) ? (O || typeof u.UNSAFE_componentWillUpdate != "function" && typeof u.componentWillUpdate != "function" || (typeof u.componentWillUpdate == "function" && u.componentWillUpdate(a, H, _), typeof u.UNSAFE_componentWillUpdate == "function" && u.UNSAFE_componentWillUpdate(
        a,
        H,
        _
      )), typeof u.componentDidUpdate == "function" && (t.flags |= 4), typeof u.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof u.componentDidUpdate != "function" || p === e.memoizedProps && R === e.memoizedState || (t.flags |= 4), typeof u.getSnapshotBeforeUpdate != "function" || p === e.memoizedProps && R === e.memoizedState || (t.flags |= 1024), t.memoizedProps = a, t.memoizedState = H), u.props = a, u.state = H, u.context = _, a = k) : (typeof u.componentDidUpdate != "function" || p === e.memoizedProps && R === e.memoizedState || (t.flags |= 4), typeof u.getSnapshotBeforeUpdate != "function" || p === e.memoizedProps && R === e.memoizedState || (t.flags |= 1024), a = !1);
    }
    return u = a, Ja(e, t), a = (t.flags & 128) !== 0, u || a ? (u = t.stateNode, i = a && typeof i.getDerivedStateFromError != "function" ? null : u.render(), t.flags |= 1, e !== null && a ? (t.child = ha(
      t,
      e.child,
      null,
      r
    ), t.child = ha(
      t,
      null,
      i,
      r
    )) : ft(e, t, i, r), t.memoizedState = u.state, e = t.child) : e = ii(
      e,
      t,
      r
    ), e;
  }
  function Hm(e, t, i, a) {
    return sa(), t.flags |= 256, ft(e, t, i, a), t.child;
  }
  var Sc = {
    dehydrated: null,
    treeContext: null,
    retryLane: 0,
    hydrationErrors: null
  };
  function _c(e) {
    return { baseLanes: e, cachePool: Eg() };
  }
  function Cc(e, t, i) {
    return e = e !== null ? e.childLanes & ~i : 0, t && (e |= Wt), e;
  }
  function km(e, t, i) {
    var a = t.pendingProps, r = !1, u = (t.flags & 128) !== 0, p;
    if ((p = u) || (p = e !== null && e.memoizedState === null ? !1 : (Et.current & 2) !== 0), p && (r = !0, t.flags &= -129), p = (t.flags & 32) !== 0, t.flags &= -33, e === null) {
      if (we) {
        if (r ? Ni(t) : Ai(), (e = Xe) ? (e = ay(
          e,
          dn
        ), e = e !== null && e.data !== "&" ? e : null, e !== null && (t.memoizedState = {
          dehydrated: e,
          treeContext: _i !== null ? { id: Nn, overflow: An } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, i = mg(e), i.return = t, t.child = i, mt = t, Xe = null)) : e = null, e === null) throw Ei(t);
        return _d(e) ? t.lanes = 32 : t.lanes = 536870912, null;
      }
      return u = a.children, a = a.fallback, r ? (Ai(), r = t.mode, u = Ho(
        { mode: "hidden", children: u },
        r
      ), a = oa(
        a,
        r,
        i,
        null
      ), u.return = t, a.return = t, u.sibling = a, t.child = u, a = t.child, a.memoizedState = _c(i), a.childLanes = Cc(
        e,
        p,
        i
      ), t.memoizedState = Sc, ar(null, a)) : (Ni(t), Ec(t, u));
    }
    var m = e.memoizedState;
    if (m !== null) {
      var _ = m.dehydrated;
      if (_ !== null)
        return $x(
          e,
          t,
          u,
          p,
          a,
          _,
          m,
          i
        );
    }
    return r ? (Ai(), r = a.fallback, u = t.mode, m = e.child, _ = m.sibling, a = Qn(m, {
      mode: "hidden",
      children: a.children
    }), a.subtreeFlags = m.subtreeFlags & 1206910976, _ !== null ? r = Qn(_, r) : (r = oa(
      r,
      u,
      i,
      null
    ), r.flags |= 2), r.return = t, a.return = t, a.sibling = r, t.child = a, ar(null, a), a = t.child, r = e.child.memoizedState, r === null ? r = _c(i) : (u = r.cachePool, u !== null ? (m = rt._currentValue, u = u.parent !== m ? { parent: m, pool: m } : u) : u = Eg(), r = {
      baseLanes: r.baseLanes | i,
      cachePool: u
    }), a.memoizedState = r, a.childLanes = Cc(
      e,
      p,
      i
    ), t.memoizedState = Sc, ar(e.child, a)) : (Ni(t), i = e.child, e = i.sibling, i = Qn(i, {
      mode: "visible",
      children: a.children
    }), i.return = t, i.sibling = null, e !== null && (p = t.deletions, p === null ? (t.deletions = [e], t.flags |= 16) : p.push(e)), t.child = i, t.memoizedState = null, i);
  }
  function Ec(e, t) {
    return t = Ho(
      { mode: "visible", children: t },
      e.mode
    ), t.return = e, e.child = t;
  }
  function Ho(e, t) {
    return e = Ut(22, e, null, t), e.lanes = 0, e;
  }
  function ko(e, t, i) {
    return ha(t, e.child, null, i), e = Ec(
      t,
      t.pendingProps.children
    ), e.flags |= 2, t.memoizedState = null, e;
  }
  function $x(e, t, i, a, r, u, p, m) {
    if (i)
      return t.flags & 256 ? (Ni(t), t.flags &= -257, ko(
        e,
        t,
        m
      )) : t.memoizedState !== null ? (Ai(), t.child = e.child, t.flags |= 128, null) : (Ai(), u = r.fallback, p = t.mode, r = Ho(
        { mode: "visible", children: r.children },
        p
      ), u = oa(
        u,
        p,
        m,
        null
      ), u.flags |= 2, r.return = t, u.return = t, r.sibling = u, t.child = r, ha(t, e.child, null, m), r = t.child, r.memoizedState = _c(m), r.childLanes = Cc(
        e,
        a,
        m
      ), t.memoizedState = Sc, ar(null, r));
    if (Ni(t), _d(u)) {
      if (a = u.nextSibling && u.nextSibling.dataset, a) var _ = a.dgst;
      return a = _, a !== "" && (r = Error(o(419)), r.stack = "", r.digest = a, Yl({ value: r, source: null, stack: null })), ko(
        e,
        t,
        m
      );
    }
    if (st || ca(e, t, m, !1), a = (m & e.childLanes) !== 0, st || a) {
      if (Oi.current !== null)
        return ko(
          e,
          t,
          m
        );
      if (a = $e, a !== null && (r = vp(
        a,
        m
      ), r !== 0 && r !== p.retryLane))
        throw p.retryLane = r, ra(e, r), It(a, e, r), bc;
      return Sd(u) || es(), ko(
        e,
        t,
        m
      );
    }
    return Sd(u) ? (t.flags |= 192, t.child = e.child, null) : (e = p.treeContext, Xe = pn(u.nextSibling), mt = t, we = !0, Ci = null, dn = !1, e !== null && vg(t, e), t = Ec(
      t,
      r.children
    ), t.flags |= 134221824, t);
  }
  function Um(e, t, i) {
    e.lanes |= t;
    var a = e.alternate;
    a !== null && (a.lanes |= t), go(e.return, t, i);
  }
  function Lm(e) {
    for (var t = null; e !== null; ) {
      var i = e.alternate;
      i !== null && Co(i) === null && (t = e), e = e.sibling;
    }
    return t;
  }
  function Uo(e, t, i, a, r, u) {
    var p = e.memoizedState;
    p === null ? e.memoizedState = {
      isBackwards: t,
      rendering: null,
      renderingStartTime: 0,
      last: a,
      tail: i,
      tailMode: r,
      treeForkCount: u
    } : (p.isBackwards = t, p.rendering = null, p.renderingStartTime = 0, p.last = a, p.tail = i, p.tailMode = r, p.treeForkCount = u);
  }
  function wc(e) {
    var t = e.child;
    for (e.child = null; t !== null; ) {
      var i = t.sibling;
      t.sibling = e.child, e.child = t, t = i;
    }
  }
  function zc(e, t, i) {
    var a = t.pendingProps, r = a.revealOrder, u = a.tail;
    a = a.children;
    var p = Et.current;
    if (t.flags & 128)
      return er(t, p), null;
    var m = (p & 2) !== 0;
    if (m ? (p = p & 1 | 2, t.flags |= 128) : p &= 1, er(t, p), r === "backwards" && e !== null ? (wc(e), ft(e, t, a, i), wc(e)) : ft(e, t, a, i), a = we ? Fl : 0, !m && e !== null && (e.flags & 128) !== 0)
      e: for (e = t.child; e !== null; ) {
        if (e.tag === 13)
          e.memoizedState !== null && Um(e, i, t);
        else if (e.tag === 19)
          Um(e, i, t);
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
    switch (r) {
      case "backwards":
        i = Lm(t.child), i === null ? (r = t.child, t.child = null) : (r = i.sibling, i.sibling = null, wc(t)), Uo(
          t,
          !0,
          r,
          null,
          u,
          a
        );
        break;
      case "unstable_legacy-backwards":
        for (i = null, r = t.child, t.child = null; r !== null; ) {
          if (e = r.alternate, e !== null && Co(e) === null) {
            t.child = r;
            break;
          }
          e = r.sibling, r.sibling = i, i = r, r = e;
        }
        Uo(
          t,
          !0,
          i,
          null,
          u,
          a
        );
        break;
      case "together":
        Uo(
          t,
          !1,
          null,
          null,
          void 0,
          a
        );
        break;
      case "independent":
        t.memoizedState = null;
        break;
      default:
        i = Lm(t.child), i === null ? (r = t.child, t.child = null) : (r = i.sibling, i.sibling = null), Uo(
          t,
          !1,
          r,
          i,
          u,
          a
        );
    }
    return t.child;
  }
  function Bm(e, t, i) {
    var a = t.pendingProps;
    return wi(t, t.type, a.value), ft(e, t, a.children, i), t.child;
  }
  function ii(e, t, i) {
    if (e !== null && (t.dependencies = e.dependencies), ki |= t.lanes, (i & t.childLanes) === 0)
      if (e !== null) {
        if (ca(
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
      for (e = t.child, i = Qn(e, e.pendingProps), t.child = i, i.return = t; e.sibling !== null; )
        e = e.sibling, i = i.sibling = Qn(e, e.pendingProps), i.return = t;
      i.sibling = null;
    }
    return t.child;
  }
  function Rc(e, t) {
    return (e.lanes & t) !== 0 ? !0 : (e = e.dependencies, !!(e !== null && mo(e)));
  }
  function Xx(e, t, i) {
    switch (t.tag) {
      case 3:
        Ta(t, t.stateNode.containerInfo), wi(t, rt, e.memoizedState.cache), sa();
        break;
      case 27:
      case 5:
        je(t);
        break;
      case 4:
        Ta(t, t.stateNode.containerInfo);
        break;
      case 10:
        wi(
          t,
          t.type,
          t.memoizedProps.value
        );
        break;
      case 31:
        if (t.memoizedState !== null)
          return t.flags |= 128, Ju(t), null;
        break;
      case 13:
        var a = t.memoizedState;
        if (a !== null) {
          if (a.dehydrated !== null)
            return Ni(t), t.flags |= 128, null;
          a = ca(
            e,
            t,
            i,
            !1
          );
          var r = t.child.childLanes;
          return a || (i & r) !== 0 ? km(e, t, i) : (Ni(t), e = ii(
            e,
            t,
            i
          ), e !== null ? e.sibling : null);
        }
        Ni(t);
        break;
      case 19:
        if (t.flags & 128)
          return zc(
            e,
            t,
            i
          );
        if (r = (e.flags & 128) !== 0, a = (i & t.childLanes) !== 0, a || (ca(
          e,
          t,
          i,
          !1
        ), a = (i & t.childLanes) !== 0), r) {
          if (a)
            return zc(
              e,
              t,
              i
            );
          t.flags |= 128;
        }
        if (r = t.memoizedState, r !== null && (r.rendering = null, r.tail = null, r.lastEffect = null), er(t, Et.current), a) break;
        return null;
      case 22:
        return t.lanes = 0, Om(
          e,
          t,
          i,
          t.pendingProps
        );
      case 24:
        wi(t, rt, e.memoizedState.cache);
    }
    return ii(e, t, i);
  }
  function Vm(e, t, i) {
    if (e !== null)
      if (e.memoizedProps !== t.pendingProps)
        st = !0;
      else {
        if (!Rc(e, i) && (t.flags & 128) === 0)
          return st = !1, Xx(
            e,
            t,
            i
          );
        st = (e.flags & 131072) !== 0;
      }
    else
      st = !1, we && (t.flags & 1048576) !== 0 && yg(t, Fl, t.index);
    switch (t.lanes = 0, t.tag) {
      case 16:
        e: {
          var a = t.pendingProps;
          if (e = ga(t.elementType), t.type = e, typeof e == "function")
            Mu(e) ? (a = va(e, a), t.tag = 1, t = Mm(
              null,
              t,
              e,
              a,
              i
            )) : (t.tag = 0, t = xc(
              null,
              t,
              e,
              a,
              i
            ));
          else {
            if (e != null) {
              var r = e.$$typeof;
              if (r === P) {
                t.tag = 11, t = Rm(
                  null,
                  t,
                  e,
                  a,
                  i
                );
                break e;
              } else if (r === se) {
                t.tag = 14, t = jm(
                  null,
                  t,
                  e,
                  a,
                  i
                );
                break e;
              } else if (r === Ne) {
                t.tag = 10, t.type = e, t = Bm(
                  null,
                  t,
                  i
                );
                break e;
              }
            }
            throw t = xe(e) || e, Error(o(306, t, ""));
          }
        }
        return t;
      case 0:
        return xc(
          e,
          t,
          t.type,
          t.pendingProps,
          i
        );
      case 1:
        return a = t.type, r = va(
          a,
          t.pendingProps
        ), Mm(
          e,
          t,
          a,
          r,
          i
        );
      case 3:
        e: {
          if (Ta(
            t,
            t.stateNode.containerInfo
          ), e === null) throw Error(o(387));
          a = t.pendingProps;
          var u = t.memoizedState;
          r = u.element, $u(e, t), Wl(t, a, null, i);
          var p = t.memoizedState;
          if (a = p.cache, wi(t, rt, a), a !== u.cache && Iu(
            t,
            [rt],
            i,
            !0
          ), Jl(), a = p.element, u.isDehydrated)
            if (u = {
              element: a,
              isDehydrated: !1,
              cache: p.cache
            }, t.updateQueue.baseState = u, t.memoizedState = u, t.flags & 256) {
              t = Hm(
                e,
                t,
                a,
                i
              );
              break e;
            } else if (a !== r) {
              r = sn(
                Error(o(424)),
                t
              ), Yl(r), t = Hm(
                e,
                t,
                a,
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
              for (Xe = pn(e.firstChild), mt = t, we = !0, Ci = null, dn = !0, i = Og(
                t,
                null,
                a,
                i
              ), t.child = i; i; )
                i.flags = i.flags & -3 | 134221824, i = i.sibling;
            }
          else {
            if (sa(), a === r) {
              t = ii(
                e,
                t,
                i
              );
              break e;
            }
            ft(e, t, a, i);
          }
          t = t.child;
        }
        return t;
      case 26:
        return Ja(e, t), e === null ? (i = dy(
          t.type,
          null,
          t.pendingProps,
          null
        )) ? t.memoizedState = i : we || (t.stateNode = Kh(
          t.type,
          t.pendingProps,
          Tn.current,
          t
        )) : t.memoizedState = dy(
          t.type,
          e.memoizedProps,
          t.pendingProps,
          e.memoizedState
        ), null;
      case 27:
        return je(t), e === null && we && (a = t.stateNode = oy(
          t.type,
          t.pendingProps,
          Tn.current
        ), mt = t, dn = !0, r = Xe, Vi(t.type) ? (Cd = r, Xe = pn(a.firstChild)) : Xe = r), ft(
          e,
          t,
          t.pendingProps.children,
          i
        ), Ja(e, t), e === null && (t.flags |= 4194304), t.child;
      case 5:
        return e === null && we && ((r = a = Xe) && (a = qS(
          a,
          t.type,
          t.pendingProps,
          dn
        ), a !== null ? (t.stateNode = a, mt = t, Xe = pn(a.firstChild), dn = !1, r = !0) : r = !1), r || Ei(t)), je(t), r = t.type, u = t.pendingProps, p = e !== null ? e.memoizedProps : null, a = u.children, gd(r, u) ? a = null : p !== null && gd(r, p) && (t.flags |= 32), t.memoizedState !== null && (r = tc(
          e,
          t,
          Ux,
          null,
          null,
          i
        ), hl._currentValue = r), Ja(e, t), ft(e, t, a, i), t.child;
      case 6:
        return e === null && we && ((e = i = Xe) && (i = GS(
          i,
          t.pendingProps,
          dn
        ), i !== null ? (t.stateNode = i, mt = t, Xe = null, e = !0) : e = !1), e || Ei(t)), null;
      case 13:
        return km(e, t, i);
      case 4:
        return Ta(
          t,
          t.stateNode.containerInfo
        ), a = t.pendingProps, e === null ? t.child = ha(
          t,
          null,
          a,
          i
        ) : ft(e, t, a, i), t.child;
      case 11:
        return Rm(
          e,
          t,
          t.type,
          t.pendingProps,
          i
        );
      case 7:
        return a = t.pendingProps, Ja(e, t), ft(e, t, a, i), t.child;
      case 8:
        return ft(
          e,
          t,
          t.pendingProps.children,
          i
        ), t.child;
      case 12:
        return ft(
          e,
          t,
          t.pendingProps.children,
          i
        ), t.child;
      case 10:
        return Bm(e, t, i);
      case 9:
        return r = t.type._context, a = t.pendingProps.children, da(t), r = _t(r), a = a(r), t.flags |= 1, ft(e, t, a, i), t.child;
      case 14:
        return jm(
          e,
          t,
          t.type,
          t.pendingProps,
          i
        );
      case 15:
        return Tm(
          e,
          t,
          t.type,
          t.pendingProps,
          i
        );
      case 19:
        return zc(e, t, i);
      case 31:
        return Yx(e, t, i);
      case 22:
        return Om(
          e,
          t,
          i,
          t.pendingProps
        );
      case 24:
        return da(t), a = _t(rt), e === null ? (r = Ku(), r === null && (r = $e, u = qu(), r.pooledCache = u, u.refCount++, u !== null && (r.pooledCacheLanes |= i), r = u), t.memoizedState = { parent: a, cache: r }, Yu(t), wi(t, rt, r)) : ((e.lanes & i) !== 0 && ($u(e, t), Wl(t, null, null, i), Jl()), r = e.memoizedState, u = t.memoizedState, r.parent !== a ? (r = { parent: a, cache: a }, t.memoizedState = r, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = r), wi(t, rt, a)) : (a = u.cache, wi(t, rt, a), a !== r.cache && Iu(
          t,
          [rt],
          i,
          !0
        ))), ft(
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
        }), a = t.pendingProps, a.name != null && a.name !== "auto" ? t.flags |= e === null ? 18882560 : 18874368 : we && fo(t), e !== null && e.memoizedProps.name !== a.name ? t.flags |= 4194816 : Ja(e, t), ft(e, t, a.children, i), t.child;
      case 29:
        throw t.pendingProps;
    }
    throw Error(o(156, t.tag));
  }
  function ai(e) {
    e.flags |= 4;
  }
  function jc(e, t, i, a, r) {
    var u;
    if ((u = (e.mode & 32) !== 0) && (u = i === null ? my(t, a) : my(t, a) && (a.src !== i.src || a.srcSet !== i.srcSet)), u) {
      if (e.flags |= 16777216, (r & 335544128) === r)
        if (e.stateNode.complete) e.flags |= 8192;
        else if (Sh()) e.flags |= 8192;
        else
          throw ma = bo, Fu;
    } else e.flags &= -16777217;
  }
  function Im(e, t) {
    if (t.type !== "stylesheet" || (t.state.loading & 4) !== 0)
      e.flags &= -16777217;
    else if (e.flags |= 16777216, !hy(t))
      if (Sh()) e.flags |= 8192;
      else
        throw ma = bo, Fu;
  }
  function Lo(e, t) {
    t !== null && (e.flags |= 4), e.flags & 16384 && (t = e.tag !== 22 ? mp() : 536870912, e.lanes |= t, il |= t);
  }
  function lr(e, t) {
    if (!we)
      switch (e.tailMode) {
        case "visible":
          break;
        case "collapsed":
          for (var i = e.tail, a = null; i !== null; )
            i.alternate !== null && (a = i), i = i.sibling;
          a === null ? t || e.tail === null ? e.tail = null : e.tail.sibling = null : a.sibling = null;
          break;
        default:
          for (t = e.tail, i = null; t !== null; )
            t.alternate !== null && (i = t), t = t.sibling;
          i === null ? e.tail = null : i.sibling = null;
      }
  }
  function Pe(e) {
    var t = e.alternate !== null && e.alternate.child === e.child, i = 0, a = 0;
    if (t)
      for (var r = e.child; r !== null; )
        i |= r.lanes | r.childLanes, a |= r.subtreeFlags & 1206910976, a |= r.flags & 1206910976, r.return = e, r = r.sibling;
    else
      for (r = e.child; r !== null; )
        i |= r.lanes | r.childLanes, a |= r.subtreeFlags, a |= r.flags, r.return = e, r = r.sibling;
    return e.subtreeFlags |= a, e.childLanes = i, t;
  }
  function Px(e, t, i) {
    var a = t.pendingProps;
    switch (Uu(t), t.tag) {
      case 16:
      case 15:
      case 0:
      case 11:
      case 7:
      case 8:
      case 12:
      case 9:
      case 14:
        return Pe(t), null;
      case 1:
        return Pe(t), null;
      case 3:
        return i = t.stateNode, a = null, e !== null && (a = e.memoizedState.cache), t.memoizedState.cache !== a && (t.flags |= 2048), ei(rt), J(), i.pendingContext && (i.context = i.pendingContext, i.pendingContext = null), (e === null || e.child === null) && (Fa(t) ? ai(t) : e === null || e.memoizedState.isDehydrated && (t.flags & 256) === 0 || (t.flags |= 1024, Bu())), Pe(t), null;
      case 26:
        var r = t.type, u = t.memoizedState;
        return e === null ? (ai(t), u !== null ? (Pe(t), Im(t, u)) : (Pe(t), jc(
          t,
          r,
          null,
          a,
          i
        ))) : u ? u !== e.memoizedState ? (ai(t), Pe(t), Im(t, u)) : (Pe(t), t.flags &= -16777217) : (e = e.memoizedProps, e !== a && ai(t), Pe(t), jc(
          t,
          r,
          e,
          a,
          i
        )), null;
      case 27:
        if (xt(t), i = Tn.current, r = t.type, e !== null && t.stateNode != null)
          e.memoizedProps !== a && ai(t);
        else {
          if (!a) {
            if (t.stateNode === null)
              throw Error(o(166));
            return Pe(t), t.subtreeFlags &= -33554433, null;
          }
          e = lt.current, Fa(t) ? bg(t) : (e = oy(r, a, i), t.stateNode = e, ai(t));
        }
        return Pe(t), t.subtreeFlags &= -33554433, null;
      case 5:
        if (xt(t), r = t.type, e !== null && t.stateNode != null)
          e.memoizedProps !== a && ai(t);
        else {
          if (!a) {
            if (t.stateNode === null)
              throw Error(o(166));
            return Pe(t), t.subtreeFlags &= -33554433, null;
          }
          if (u = lt.current, Fa(t))
            bg(t);
          else {
            var p = hr(
              Tn.current
            );
            switch (u) {
              case 1:
                u = p.createElementNS(
                  "http://www.w3.org/2000/svg",
                  r
                );
                break;
              case 2:
                u = p.createElementNS(
                  "http://www.w3.org/1998/Math/MathML",
                  r
                );
                break;
              default:
                switch (r) {
                  case "svg":
                    u = p.createElementNS(
                      "http://www.w3.org/2000/svg",
                      r
                    );
                    break;
                  case "math":
                    u = p.createElementNS(
                      "http://www.w3.org/1998/Math/MathML",
                      r
                    );
                    break;
                  case "script":
                    u = p.createElement("div"), u.innerHTML = "<script><\/script>", u = u.removeChild(
                      u.firstChild
                    );
                    break;
                  case "select":
                    u = typeof a.is == "string" ? p.createElement("select", {
                      is: a.is
                    }) : p.createElement("select"), a.multiple ? u.multiple = !0 : a.size && (u.size = a.size);
                    break;
                  default:
                    u = typeof a.is == "string" ? p.createElement(r, { is: a.is }) : p.createElement(r);
                }
            }
            u[St] = t, u[kt] = a;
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
            e: switch (zt(u, r, a), r) {
              case "button":
              case "input":
              case "select":
              case "textarea":
                a = !!a.autoFocus;
                break e;
              case "img":
                a = !0;
                break e;
              default:
                a = !1;
            }
            a && ai(t);
          }
        }
        return Pe(t), t.subtreeFlags &= -33554433, jc(
          t,
          t.type,
          e === null ? null : e.memoizedProps,
          t.pendingProps,
          i
        ), null;
      case 6:
        if (e && t.stateNode != null)
          e.memoizedProps !== a && ai(t);
        else {
          if (typeof a != "string" && t.stateNode === null)
            throw Error(o(166));
          if (e = Tn.current, Fa(t)) {
            if (e = t.stateNode, i = t.memoizedProps, a = null, r = mt, r !== null)
              switch (r.tag) {
                case 27:
                case 5:
                  a = r.memoizedProps;
              }
            e[St] = t, e = !!(e.nodeValue === i || a !== null && a.suppressHydrationWarning === !0 || Vh(e.nodeValue, i)), e || Ei(t, !0);
          } else
            e = hr(e).createTextNode(
              a
            ), e[St] = t, t.stateNode = e;
        }
        return Pe(t), null;
      case 31:
        if (i = t.memoizedState, e === null || e.memoizedState !== null) {
          if (a = Fa(t), i !== null) {
            if (e === null) {
              if (!a) throw Error(o(318));
              if (e = t.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(o(557));
              e[St] = t;
            } else
              sa(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            Pe(t), e = !1;
          } else
            i = Bu(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = i), e = !0;
          if (!e)
            return t.flags & 256 ? (Zt(t), t) : (Zt(t), null);
          if ((t.flags & 128) !== 0)
            throw Error(o(558));
        }
        return Pe(t), null;
      case 13:
        if (a = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
          if (r = Fa(t), a !== null && a.dehydrated !== null) {
            if (e === null) {
              if (!r) throw Error(o(318));
              if (r = t.memoizedState, r = r !== null ? r.dehydrated : null, !r) throw Error(o(317));
              r[St] = t;
            } else
              sa(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            Pe(t), r = !1;
          } else
            r = Bu(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = r), r = !0;
          if (!r)
            return t.flags & 256 ? (Zt(t), t) : (Zt(t), null);
        }
        return Zt(t), (t.flags & 128) !== 0 ? (t.lanes = i, t) : (i = a !== null, e = e !== null && e.memoizedState !== null, i && (a = t.child, r = null, a.alternate !== null && a.alternate.memoizedState !== null && a.alternate.memoizedState.cachePool !== null && (r = a.alternate.memoizedState.cachePool.pool), u = null, a.memoizedState !== null && a.memoizedState.cachePool !== null && (u = a.memoizedState.cachePool.pool), u !== r && (a.flags |= 2048)), i !== e && i && (t.child.flags |= 8192), Lo(t, t.updateQueue), Pe(t), null);
      case 4:
        return J(), e === null && ud(t.stateNode.containerInfo), t.flags |= 67108864, Pe(t), null;
      case 10:
        return ei(t.type), Pe(t), null;
      case 19:
        if (Wu(t), a = t.memoizedState, a === null) return Pe(t), null;
        if (r = (t.flags & 128) !== 0, u = a.rendering, u === null)
          if (r) lr(a, !1);
          else {
            if (tt !== 0 || e !== null && (e.flags & 128) !== 0)
              for (e = t.child; e !== null; ) {
                if (u = Co(e), u !== null) {
                  for (t.flags |= 128, lr(a, !1), e = u.updateQueue, t.updateQueue = e, Lo(t, e), t.subtreeFlags = 0, e = i, i = t.child; i !== null; )
                    gg(i, e), i = i.sibling;
                  return er(
                    t,
                    Et.current & 1 | 2
                  ), we && Jn(t, a.treeForkCount), t.child;
                }
                e = e.sibling;
              }
            a.tail !== null && Ft() > Zo && (t.flags |= 128, r = !0, lr(a, !1), t.lanes = 4194304);
          }
        else {
          if (!r)
            if (e = Co(u), e !== null) {
              if (t.flags |= 128, r = !0, e = e.updateQueue, t.updateQueue = e, Lo(t, e), lr(a, !0), a.tail === null && a.tailMode !== "collapsed" && a.tailMode !== "visible" && !u.alternate && !we)
                return Pe(t), null;
            } else
              2 * Ft() - a.renderingStartTime > Zo && i !== 536870912 && (t.flags |= 128, r = !0, lr(a, !1), t.lanes = 4194304);
          a.isBackwards ? (u.sibling = t.child, t.child = u) : (e = a.last, e !== null ? e.sibling = u : t.child = u, a.last = u);
        }
        if (a.tail !== null) {
          e = a.tail;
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
          return a.rendering = e, a.tail = e.sibling, a.renderingStartTime = Ft(), e.sibling = null, u = Et.current, u = r ? u & 1 | 2 : u & 1, a.tailMode === "visible" || a.tailMode === "collapsed" || !i || we ? er(t, u) : (i = u, re(Ct, t), re(Et, i), jt === null && (jt = t)), we && Jn(t, a.treeForkCount), e;
        }
        return Pe(t), null;
      case 22:
      case 23:
        return Zt(t), Qu(), a = t.memoizedState !== null, e !== null ? e.memoizedState !== null !== a && (t.flags |= 8192) : a && (t.flags |= 8192), a ? (i & 536870912) !== 0 && (t.flags & 128) === 0 && (Pe(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : Pe(t), i = t.updateQueue, i !== null && Lo(t, i.retryQueue), i = null, e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (i = e.memoizedState.cachePool.pool), a = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (a = t.memoizedState.cachePool.pool), a !== i && (t.flags |= 2048), e !== null && Q(pa), null;
      case 24:
        return i = null, e !== null && (i = e.memoizedState.cache), t.memoizedState.cache !== i && (t.flags |= 2048), ei(rt), Pe(t), null;
      case 25:
        return null;
      case 30:
        return t.flags |= 33554432, Pe(t), null;
    }
    throw Error(o(156, t.tag));
  }
  function Zx(e, t) {
    switch (Uu(t), t.tag) {
      case 1:
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 3:
        return ei(rt), J(), e = t.flags, (e & 65536) !== 0 && (e & 128) === 0 ? (t.flags = e & -65537 | 128, t) : null;
      case 26:
      case 27:
      case 5:
        return xt(t), null;
      case 31:
        if (t.memoizedState !== null) {
          if (Zt(t), t.alternate === null)
            throw Error(o(340));
          sa();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 13:
        if (Zt(t), e = t.memoizedState, e !== null && e.dehydrated !== null) {
          if (t.alternate === null)
            throw Error(o(340));
          sa();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 19:
        return Wu(t), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, e = t.memoizedState, e !== null && (e.rendering = null, e.tail = null), t.flags |= 4, t) : null;
      case 4:
        return J(), null;
      case 10:
        return ei(t.type), null;
      case 22:
      case 23:
        return Zt(t), Qu(), e !== null && Q(pa), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 24:
        return ei(rt), null;
      case 25:
        return null;
      default:
        return null;
    }
  }
  function qm(e, t) {
    switch (Uu(t), t.tag) {
      case 3:
        ei(rt), J();
        break;
      case 26:
      case 27:
      case 5:
        xt(t);
        break;
      case 4:
        J();
        break;
      case 31:
        t.memoizedState !== null && Zt(t);
        break;
      case 13:
        Zt(t);
        break;
      case 19:
        Wu(t);
        break;
      case 10:
        ei(t.type);
        break;
      case 22:
      case 23:
        Zt(t), Qu(), e !== null && Q(pa);
        break;
      case 24:
        ei(rt);
    }
  }
  function rr(e, t) {
    try {
      var i = t.updateQueue, a = i !== null ? i.lastEffect : null;
      if (a !== null) {
        var r = a.next;
        i = r;
        do {
          if ((i.tag & e) === e) {
            a = void 0;
            var u = i.create, p = i.inst;
            a = u(), p.destroy = a;
          }
          i = i.next;
        } while (i !== r);
      }
    } catch (m) {
      Ge(t, t.return, m);
    }
  }
  function Di(e, t, i) {
    try {
      var a = t.updateQueue, r = a !== null ? a.lastEffect : null;
      if (r !== null) {
        var u = r.next;
        a = u;
        do {
          if ((a.tag & e) === e) {
            var p = a.inst, m = p.destroy;
            if (m !== void 0) {
              p.destroy = void 0, r = t;
              var _ = i, O = m;
              try {
                O();
              } catch (k) {
                Ge(
                  r,
                  _,
                  k
                );
              }
            }
          }
          a = a.next;
        } while (a !== u);
      }
    } catch (k) {
      Ge(t, t.return, k);
    }
  }
  function Gm(e) {
    var t = e.updateQueue;
    if (t !== null) {
      var i = e.stateNode;
      try {
        Ag(t, i);
      } catch (a) {
        Ge(e, e.return, a);
      }
    }
  }
  function Km(e, t, i) {
    i.props = va(
      e.type,
      e.memoizedProps
    ), i.state = e.memoizedState;
    try {
      i.componentWillUnmount();
    } catch (a) {
      Ge(e, t, a);
    }
  }
  function Dn(e, t) {
    try {
      var i = e.ref;
      if (i !== null) {
        switch (e.tag) {
          case 26:
          case 27:
          case 5:
            var a = e.stateNode;
            break;
          case 30:
            var r = e.stateNode, u = Pn(e.memoizedProps, r);
            (r.ref === null || r.ref.name !== u) && (r.ref = Qh(u)), a = r.ref;
            break;
          case 7:
            if (e.stateNode === null) {
              var p = new tn(e);
              y(
                e.child,
                !1,
                VS,
                p,
                void 0,
                void 0
              ), e.stateNode = p;
            }
            a = e.stateNode;
            break;
          default:
            a = e.stateNode;
        }
        typeof i == "function" ? e.refCleanup = i(a) : i.current = a;
      }
    } catch (m) {
      Ge(e, t, m);
    }
  }
  function wt(e, t) {
    var i = e.ref, a = e.refCleanup;
    if (i !== null)
      if (typeof a == "function")
        try {
          a();
        } catch (r) {
          Ge(e, t, r);
        } finally {
          e.refCleanup = null, e = e.alternate, e != null && (e.refCleanup = null);
        }
      else if (typeof i == "function")
        try {
          i(null);
        } catch (r) {
          Ge(e, t, r);
        }
      else i.current = null;
  }
  function Bo(e, t) {
    if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && e.alternate === null && t !== null)
      for (var i = 0; i < t.length; i++)
        iy(
          e.stateNode,
          t[i]
        );
  }
  function Fm(e) {
    for (var t = e.return; t !== null && (Oc(t) && iy(e.stateNode, t.stateNode), !Tc(t)); )
      t = t.return;
  }
  function or(e) {
    for (var t = e.return; t !== null && (Oc(t) && IS(e.stateNode, t.stateNode), !Tc(t)); )
      t = t.return;
  }
  function Tc(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 27;
  }
  function Oc(e) {
    return e && e.tag === 7 && e.stateNode !== null;
  }
  function Nc(e) {
    var t = e.type, i = e.memoizedProps, a = e.stateNode;
    try {
      e: switch (t) {
        case "button":
        case "input":
        case "select":
        case "textarea":
          i.autoFocus && a.focus();
          break e;
        case "img":
          i.src ? a.src = i.src : i.srcSet && (a.srcset = i.srcSet);
      }
    } catch (r) {
      Ge(e, e.return, r);
    }
  }
  function Ac(e, t, i) {
    try {
      var a = e.stateNode;
      _S(a, e.type, i, t), a[kt] = t;
    } catch (r) {
      Ge(e, e.return, r);
    }
  }
  function Ym(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 26 || e.tag === 27 && Vi(e.type) || e.tag === 4;
  }
  function Dc(e) {
    e: for (; ; ) {
      for (; e.sibling === null; ) {
        if (e.return === null || Ym(e.return)) return null;
        e = e.return;
      }
      for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18; ) {
        if (e.tag === 27 && Vi(e.type) || e.flags & 2 || e.child === null || e.tag === 4) continue e;
        e.child.return = e, e = e.child;
      }
      if (!(e.flags & 2)) return e.stateNode;
    }
  }
  function Mc(e, t, i, a) {
    var r = e.tag;
    if (r === 5 || r === 6)
      r = e.stateNode, t ? (i.nodeType === 9 ? i.body : i.nodeName === "HTML" ? i.ownerDocument.body : i).insertBefore(r, t) : (t = i.nodeType === 9 ? i.body : i.nodeName === "HTML" ? i.ownerDocument.body : i, t.appendChild(r), i = i._reactRootContainer, i != null || t.onclick !== null || (t.onclick = On)), Bo(e, a), Ue = !0;
    else if (r !== 4 && (r === 27 && (Bo(e, a), a = null, Vi(e.type) && (i = e.stateNode, t = null)), e = e.child, e !== null))
      for (Mc(
        e,
        t,
        i,
        a
      ), e = e.sibling; e !== null; )
        Mc(
          e,
          t,
          i,
          a
        ), e = e.sibling;
  }
  function Vo(e, t, i, a) {
    var r = e.tag;
    if (r === 5 || r === 6)
      r = e.stateNode, t ? i.insertBefore(r, t) : i.appendChild(r), Bo(e, a), Ue = !0;
    else if (r !== 4 && (r === 27 && (Bo(e, a), a = null, Vi(e.type) && (i = e.stateNode)), e = e.child, e !== null))
      for (Vo(
        e,
        t,
        i,
        a
      ), e = e.sibling; e !== null; )
        Vo(
          e,
          t,
          i,
          a
        ), e = e.sibling;
  }
  function $m(e) {
    var t = e.stateNode, i = e.memoizedProps;
    try {
      for (var a = e.type, r = t.attributes; r.length; )
        t.removeAttributeNode(r[0]);
      zt(t, a, i), t[St] = e, t[kt] = i;
    } catch (u) {
      Ge(e, e.return, u);
    }
  }
  var Io = !1, Qt = null;
  function Xm(e) {
    (e.tag === 30 || (e.subtreeFlags & 33554432) !== 0) && (Io = !0);
  }
  var Mn = null;
  function Pm() {
    var e = Mn;
    return Mn = null, e;
  }
  var Lt = 0;
  function Wa(e, t, i, a, r) {
    return Lt = 0, Zm(
      e.child,
      t,
      i,
      a,
      r
    );
  }
  function Zm(e, t, i, a, r) {
    for (var u = !1; e !== null; ) {
      if (e.tag === 5) {
        var p = e.stateNode;
        if (a !== null) {
          var m = yd(p);
          a.push(m), m.view && (u = !0);
        } else
          u || yd(p).view && (u = !0);
        Io = !0, Ph(
          p,
          Lt === 0 ? t : t + "_" + Lt,
          i
        ), Lt++;
      } else (e.tag !== 22 || e.memoizedState === null) && (e.tag === 30 && r || Zm(
        e.child,
        t,
        i,
        a,
        r
      ) && (u = !0));
      e = e.sibling;
    }
    return u;
  }
  function Hn(e, t) {
    for (; e !== null; )
      e.tag === 5 ? Zh(e.stateNode, e.memoizedProps) : (e.tag !== 22 || e.memoizedState === null) && (e.tag === 30 && t || Hn(
        e.child,
        t
      )), e = e.sibling;
  }
  function qo(e) {
    if ((e.subtreeFlags & 18874368) !== 0)
      for (e = e.child; e !== null; ) {
        if ((e.tag !== 22 || e.memoizedState === null) && (qo(e), e.tag === 30 && (e.flags & 18874368) !== 0 && e.stateNode.paired)) {
          var t = e.memoizedProps;
          if (t.name == null || t.name === "auto")
            throw Error(o(544));
          var i = t.name;
          t = Zn(t.default, t.share), t !== "none" && (Wa(
            e,
            i,
            t,
            null,
            !1
          ) || Hn(e.child, !1));
        }
        e = e.sibling;
      }
  }
  function Hc(e, t) {
    if (e.tag === 30) {
      var i = e.stateNode, a = e.memoizedProps, r = Pn(a, i), u = Zn(
        a.default,
        i.paired ? a.share : a.enter
      );
      u !== "none" ? Wa(e, r, u, null, !1) ? (qo(e), i.paired || t || ol(e, a.onEnter)) : Hn(e.child, !1) : qo(e);
    } else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        Hc(e, t), e = e.sibling;
    else qo(e);
  }
  function kc(e) {
    if (Qt !== null && Qt.size !== 0) {
      var t = Qt;
      if ((e.subtreeFlags & 18874368) !== 0)
        for (e = e.child; e !== null; ) {
          if (e.tag !== 22 || e.memoizedState === null) {
            if (e.tag === 30 && (e.flags & 18874368) !== 0) {
              var i = e.memoizedProps, a = i.name;
              if (a != null && a !== "auto") {
                var r = t.get(a);
                if (r !== void 0) {
                  var u = Zn(
                    i.default,
                    i.share
                  );
                  if (u !== "none" && (Wa(
                    e,
                    a,
                    u,
                    null,
                    !1
                  ) ? (u = e.stateNode, r.paired = u, u.paired = r, ol(e, i.onShare)) : Hn(e.child, !1)), t.delete(a), t.size === 0) break;
                }
              }
            }
            kc(e);
          }
          e = e.sibling;
        }
    }
  }
  function Uc(e) {
    if (e.tag === 30) {
      var t = e.memoizedProps, i = Pn(t, e.stateNode), a = Qt !== null ? Qt.get(i) : void 0, r = Zn(
        t.default,
        a !== void 0 ? t.share : t.exit
      );
      r !== "none" && (Wa(e, i, r, null, !1) ? a !== void 0 ? (r = e.stateNode, a.paired = r, r.paired = a, Qt.delete(i), ol(e, t.onShare)) : ol(e, t.onExit) : Hn(e.child, !1)), Qt !== null && kc(e);
    } else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        Uc(e), e = e.sibling;
    else
      Qt !== null && kc(e);
  }
  function Qm(e) {
    for (e = e.child; e !== null; ) {
      if (e.tag === 30) {
        var t = e.memoizedProps, i = Pn(t, e.stateNode);
        t = Zn(t.default, t.update), e.flags &= -5, t !== "none" && Wa(
          e,
          i,
          t,
          e.memoizedState = [],
          !1
        );
      } else
        (e.subtreeFlags & 33554432) !== 0 && Qm(e);
      e = e.sibling;
    }
  }
  function Lc(e) {
    if ((e.subtreeFlags & 18874368) !== 0)
      for (e = e.child; e !== null; ) {
        if (e.tag !== 22 || e.memoizedState === null) {
          if (e.tag === 30 && (e.flags & 18874368) !== 0) {
            var t = e.stateNode;
            t.paired !== null && (t.paired = null, Hn(e.child, !1));
          }
          Lc(e);
        }
        e = e.sibling;
      }
  }
  function Go(e) {
    if (e.tag === 30)
      e.stateNode.paired = null, Hn(e.child, !1), Lc(e);
    else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        Go(e), e = e.sibling;
    else Lc(e);
  }
  function Jm(e) {
    for (e = e.child; e !== null; )
      e.tag === 30 ? Hn(e.child, !1) : (e.subtreeFlags & 33554432) !== 0 && Jm(e), e = e.sibling;
  }
  function Bc(e, t, i, a, r, u, p) {
    for (var m = !1; t !== null; ) {
      if (t.tag === 5) {
        var _ = t.stateNode;
        if (u !== null && Lt < u.length) {
          var O = u[Lt], k = yd(_);
          (O.view || k.view) && (m = !0);
          var V;
          if (V = (e.flags & 4) === 0)
            if (k.clip) V = !0;
            else {
              V = O.rect;
              var R = k.rect;
              V = V.y !== R.y || V.x !== R.x || V.height !== R.height || V.width !== R.width;
            }
          V && (e.flags |= 4), k.abs ? k = !O.abs : (O = O.rect, k = k.rect, k = O.height !== k.height || O.width !== k.width), k && (e.flags |= 32);
        } else e.flags |= 32;
        (e.flags & 4) !== 0 && Ph(
          _,
          Lt === 0 ? i : i + "_" + Lt,
          r
        ), m && (e.flags & 4) !== 0 || (Mn === null && (Mn = []), Mn.push(
          _,
          Lt === 0 ? a : a + "_" + Lt,
          t.memoizedProps
        )), Lt++;
      } else (t.tag !== 22 || t.memoizedState === null) && (t.tag === 30 && p ? e.flags |= t.flags & 32 : Bc(
        e,
        t.child,
        i,
        a,
        r,
        u,
        p
      ) && (m = !0));
      t = t.sibling;
    }
    return m;
  }
  function Wm(e, t) {
    for (e = e.child; e !== null; ) {
      if (e.tag === 30) {
        var i = e.memoizedProps, a = e.stateNode, r = Pn(i, a), u = Zn(i.default, i.update), p;
        p = e.memoizedState, e.memoizedState = null, a = e;
        var m = e.child;
        Lt = 0, r = Bc(
          a,
          m,
          r,
          r,
          u,
          p,
          !1
        ), (e.flags & 4) !== 0 && r && ol(e, i.onUpdate);
      } else
        (e.subtreeFlags & 33554432) !== 0 && Wm(e);
      e = e.sibling;
    }
  }
  var ht = !1, Ie = !1, kn = !1, Vc = !1, eh = typeof WeakSet == "function" ? WeakSet : Set, yt = null, Un = !1, sr = !1, Ko = !1, Ic = !1;
  function Qx(e, t, i) {
    if (e = e.containerInfo, fd = yl, e = ag(e), Ru(e)) {
      if ("selectionStart" in e)
        var a = {
          start: e.selectionStart,
          end: e.selectionEnd
        };
      else
        e: {
          a = (a = e.ownerDocument) && a.defaultView || window;
          var r = a.getSelection && a.getSelection();
          if (r && r.rangeCount !== 0) {
            a = r.anchorNode;
            var u = r.anchorOffset, p = r.focusNode;
            r = r.focusOffset;
            try {
              a.nodeType, p.nodeType;
            } catch {
              a = null;
              break e;
            }
            var m = 0, _ = -1, O = -1, k = 0, V = 0, R = e, H = null;
            t: for (; ; ) {
              for (var W; R !== a || u !== 0 && R.nodeType !== 3 || (_ = m + u), R !== p || r !== 0 && R.nodeType !== 3 || (O = m + r), R.nodeType === 3 && (m += R.nodeValue.length), (W = R.firstChild) !== null; )
                H = R, R = W;
              for (; ; ) {
                if (R === e) break t;
                if (H === a && ++k === u && (_ = m), H === p && ++V === r && (O = m), (W = R.nextSibling) !== null) break;
                R = H, H = R.parentNode;
              }
              R = W;
            }
            a = _ === -1 || O === -1 ? null : { start: _, end: O };
          } else a = null;
        }
      a = a || { start: 0, end: 0 };
    } else a = null;
    for (pd = { focusedElem: e, selectionRange: a }, yl = !1, i = (i & 335544064) === i, yt = t, t = i ? 9270 : 1024; yt !== null; ) {
      if (e = yt, i && (a = e.deletions, a !== null))
        for (u = 0; u < a.length; u++)
          i && Uc(a[u]);
      if (e.alternate === null && (e.flags & 2) !== 0)
        i && Xm(e), Fo(i);
      else {
        if (e.tag === 22) {
          if (a = e.alternate, e.memoizedState !== null) {
            a !== null && a.memoizedState === null && i && Uc(a), Fo(i);
            continue;
          } else if (a !== null && a.memoizedState !== null) {
            i && Xm(e), Fo(i);
            continue;
          }
        }
        a = e.child, (e.subtreeFlags & t) !== 0 && a !== null ? (a.return = e, yt = a) : (i && Qm(e), Fo(i));
      }
    }
    Qt = null;
  }
  function Fo(e) {
    for (; yt !== null; ) {
      var t = yt, i = e, a = t.alternate, r = t.flags;
      switch (t.tag) {
        case 0:
        case 11:
        case 15:
          break;
        case 1:
          if ((r & 1024) !== 0 && a !== null) {
            i = void 0, r = a.memoizedProps, a = a.memoizedState;
            var u = t.stateNode;
            try {
              var p = va(
                t.type,
                r
              );
              i = u.getSnapshotBeforeUpdate(
                p,
                a
              ), u.__reactInternalSnapshotBeforeUpdate = i;
            } catch (m) {
              Ge(t, t.return, m);
            }
          }
          break;
        case 3:
          if ((r & 1024) !== 0) {
            if (a = t.stateNode.containerInfo, i = a.nodeType, i === 9)
              xd(a);
            else if (i === 1)
              switch (a.nodeName) {
                case "HEAD":
                case "HTML":
                case "BODY":
                  xd(a);
                  break;
                default:
                  a.textContent = "";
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
          i && a !== null && (i = Pn(
            a.memoizedProps,
            a.stateNode
          ), r = t.memoizedProps, r = Zn(r.default, r.update), r !== "none" && Wa(
            a,
            i,
            r,
            a.memoizedState = [],
            !0
          ));
          break;
        default:
          if ((r & 1024) !== 0) throw Error(o(163));
      }
      if (a = t.sibling, a !== null) {
        a.return = t.return, yt = a;
        break;
      }
      yt = t.return;
    }
  }
  function th(e, t, i) {
    var a = i.flags;
    switch (i.tag) {
      case 0:
      case 11:
      case 15:
        Ln(e, i), a & 4 && rr(5, i);
        break;
      case 1:
        if (Ln(e, i), a & 4)
          if (e = i.stateNode, t === null)
            try {
              e.componentDidMount();
            } catch (p) {
              Ge(i, i.return, p);
            }
          else {
            var r = va(
              i.type,
              t.memoizedProps
            );
            t = t.memoizedState;
            try {
              e.componentDidUpdate(
                r,
                t,
                e.__reactInternalSnapshotBeforeUpdate
              );
            } catch (p) {
              Ge(
                i,
                i.return,
                p
              );
            }
          }
        a & 64 && Gm(i), a & 512 && Dn(i, i.return);
        break;
      case 3:
        if (Ln(e, i), a & 64 && (e = i.updateQueue, e !== null)) {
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
            Ag(e, t);
          } catch (p) {
            Ge(i, i.return, p);
          }
        }
        break;
      case 27:
        t === null && a & 4 && $m(i);
      case 26:
      case 5:
        Ln(e, i), t === null && a & 4 && Nc(i), a & 512 && Dn(i, i.return);
        break;
      case 12:
        Ln(e, i);
        break;
      case 31:
        Ln(e, i), a & 4 && lh(e, i);
        break;
      case 13:
        Ln(e, i), a & 4 && rh(e, i), a & 64 && (e = i.memoizedState, e !== null && (e = e.dehydrated, e !== null && (i = uS.bind(
          null,
          i
        ), KS(e, i))));
        break;
      case 22:
        if (a = i.memoizedState !== null || ht, !a) {
          var u = t !== null && t.memoizedState !== null || Ie;
          t = ht, r = Ie, ht = a, (Ie = u) && !r ? (a = 2, (i.subtreeFlags & 8772) !== 0 && (a |= 1), xn(
            e,
            i,
            a
          )) : Ln(e, i), ht = t, Ie = r;
        }
        break;
      case 30:
        Ln(e, i), a & 512 && Dn(i, i.return);
        break;
      case 7:
        a & 512 && Dn(i, i.return);
      default:
        Ln(e, i);
    }
  }
  function qc(e, t) {
    for (e = e.child; e !== null; )
      nh(e, t), e = e.sibling;
  }
  function nh(e, t) {
    switch (e.tag) {
      case 5:
      case 26:
        try {
          var i = e.stateNode;
          if (t) {
            var a = i.style;
            typeof a.setProperty == "function" ? a.setProperty("display", "none", "important") : a.display = "none";
          } else {
            var r = e.stateNode, u = e.memoizedProps.style, p = u != null && u.hasOwnProperty("display") ? u.display : null;
            r.style.display = p == null || typeof p == "boolean" ? "" : ("" + p).trim();
          }
        } catch (_) {
          Ge(e, e.return, _);
        }
        Gc(e, t);
        break;
      case 6:
        try {
          e.stateNode.nodeValue = t ? "" : e.memoizedProps, Ue = !0;
        } catch (_) {
          Ge(e, e.return, _);
        }
        break;
      case 18:
        try {
          var m = e.stateNode;
          t ? Xh(m, !0) : Xh(e.stateNode, !1);
        } catch (_) {
          Ge(e, e.return, _);
        }
        break;
      case 22:
      case 23:
        e.memoizedState === null && qc(e, t);
        break;
      default:
        qc(e, t);
    }
  }
  function Gc(e, t) {
    if (e.subtreeFlags & 67108864)
      for (e = e.child; e !== null; ) {
        e: {
          var i = e, a = t;
          switch (i.tag) {
            case 4:
              nh(i, a);
              break e;
            case 22:
              i.memoizedState === null && Gc(i, a);
              break e;
            default:
              Gc(i, a);
          }
        }
        e = e.sibling;
      }
  }
  function ih(e) {
    var t = e.alternate;
    t !== null && (e.alternate = null, ih(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && Pr(t)), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
  }
  var Qe = null, Bt = !1;
  function vn(e, t, i) {
    for (i = i.child; i !== null; )
      ah(e, t, i), i = i.sibling;
  }
  function ah(e, t, i) {
    if (Yt && typeof Yt.onCommitFiberUnmount == "function")
      try {
        Yt.onCommitFiberUnmount(Nl, i);
      } catch {
      }
    switch (i.tag) {
      case 26:
        Ie || wt(i, t), vn(
          e,
          t,
          i
        ), i.memoizedState ? i.memoizedState.count-- : i.stateNode && !Ie && (i = i.stateNode, i.parentNode.removeChild(i));
        break;
      case 27:
        Ie || wt(i, t), or(i);
        var a = Qe, r = Bt;
        Vi(i.type) && (Qe = i.stateNode, Bt = !1), vn(
          e,
          t,
          i
        ), sy(
          i.stateNode,
          i.type,
          i.memoizedProps
        ), Qe = a, Bt = r;
        break;
      case 5:
        Ie || wt(i, t), or(i);
      case 6:
        if (i.tag === 6 && or(i), a = Qe, r = Bt, Qe = null, vn(
          e,
          t,
          i
        ), Qe = a, Bt = r, Qe !== null)
          if (Bt)
            try {
              (Qe.nodeType === 9 ? Qe.body : Qe.nodeName === "HTML" ? Qe.ownerDocument.body : Qe).removeChild(i.stateNode), Ue = !0;
            } catch (u) {
              Ge(
                i,
                t,
                u
              );
            }
          else
            try {
              Qe.removeChild(i.stateNode), Ue = !0;
            } catch (u) {
              Ge(
                i,
                t,
                u
              );
            }
        break;
      case 18:
        Qe !== null && (Bt ? (e = Qe, $h(
          e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e,
          i.stateNode
        ), vl(e)) : $h(Qe, i.stateNode));
        break;
      case 4:
        a = Qe, r = Bt, Qe = i.stateNode.containerInfo, Bt = !0, vn(
          e,
          t,
          i
        ), Qe = a, Bt = r;
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        Di(2, i, t), Ie || Di(4, i, t), vn(
          e,
          t,
          i
        );
        break;
      case 1:
        Ie || (wt(i, t), a = i.stateNode, typeof a.componentWillUnmount == "function" && Km(
          i,
          t,
          a
        )), vn(
          e,
          t,
          i
        );
        break;
      case 21:
        vn(
          e,
          t,
          i
        );
        break;
      case 22:
        Ie = (a = Ie) || i.memoizedState !== null, vn(
          e,
          t,
          i
        ), Ie = a;
        break;
      case 30:
        wt(i, t), vn(
          e,
          t,
          i
        );
        break;
      case 7:
        Ie || wt(i, t), vn(
          e,
          t,
          i
        );
        break;
      default:
        vn(
          e,
          t,
          i
        );
    }
  }
  function lh(e, t) {
    if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null))) {
      e = e.dehydrated;
      try {
        vl(e);
      } catch (i) {
        Ge(t, t.return, i);
      }
    }
  }
  function rh(e, t) {
    if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null && (e = e.dehydrated, e !== null))))
      try {
        vl(e);
      } catch (i) {
        Ge(t, t.return, i);
      }
  }
  function Jx(e) {
    switch (e.tag) {
      case 31:
      case 13:
      case 19:
        var t = e.stateNode;
        return t === null && (t = e.stateNode = new eh()), t;
      case 22:
        return e = e.stateNode, t = e._retryCache, t === null && (t = e._retryCache = new eh()), t;
      default:
        throw Error(o(435, e.tag));
    }
  }
  function Yo(e, t) {
    var i = Jx(e);
    t.forEach(function(a) {
      if (!i.has(a)) {
        i.add(a);
        var r = cS.bind(null, e, a);
        a.then(r, r);
      }
    });
  }
  function At(e, t, i) {
    var a = t.deletions;
    if (a !== null)
      for (var r = 0; r < a.length; r++) {
        var u = a[r], p = e, m = t, _ = m;
        e: for (; _ !== null; ) {
          switch (_.tag) {
            case 27:
              if (Vi(_.type)) {
                Qe = _.stateNode, Bt = !1;
                break e;
              }
              break;
            case 5:
              Qe = _.stateNode, Bt = !1;
              break e;
            case 3:
            case 4:
              Qe = _.stateNode.containerInfo, Bt = !0;
              break e;
          }
          _ = _.return;
        }
        if (Qe === null) throw Error(o(160));
        ah(p, m, u), Qe = null, Bt = !1, p = u.alternate, p !== null && (p.return = null), u.return = null;
      }
    if (t.subtreeFlags & 13886)
      for (t = t.child; t !== null; )
        oh(t, e, i), t = t.sibling;
  }
  var bn = null;
  function oh(e, t, i) {
    var a = e.alternate, r = e.flags;
    switch (e.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        if (r & 4 && (a = e.updateQueue, a = a !== null ? a.events : null, a !== null))
          for (var u = 0; u < a.length; u++) {
            var p = a[u];
            p.ref.impl = p.nextImpl;
          }
        At(t, e, i), Dt(e), r & 4 && (Di(3, e, e.return), rr(3, e), Di(5, e, e.return));
        break;
      case 1:
        At(t, e, i), Dt(e), r & 512 && (Ie || a === null || wt(a, a.return)), r & 64 && ht && (e = e.updateQueue, e !== null && (t = e.callbacks, t !== null && (i = e.shared.hiddenCallbacks, e.shared.hiddenCallbacks = i === null ? t : i.concat(t))));
        break;
      case 26:
        if (u = bn, At(t, e, i), Dt(e), r & 512 && (Ie || a === null || wt(a, a.return)), r & 4)
          if (r = a !== null ? a.memoizedState : null, i = e.memoizedState, a === null)
            if (i === null)
              if (e.stateNode === null)
                if (ht)
                  e.stateNode = Kh(
                    e.type,
                    e.memoizedProps,
                    t.containerInfo,
                    e
                  );
                else {
                  e: {
                    t = e.type, i = e.memoizedProps, r = u.ownerDocument || u;
                    t: switch (t) {
                      case "title":
                        a = r.getElementsByTagName("title")[0], (!a || a[Ml] || a[St] || a.namespaceURI === "http://www.w3.org/2000/svg" || a.hasAttribute("itemprop")) && (a = r.createElement(t), r.head.insertBefore(
                          a,
                          r.querySelector("head > title")
                        )), zt(a, t, i), a[St] = e, gt(a), t = a;
                        break e;
                      case "link":
                        if (u = gy(
                          "link",
                          "href",
                          r
                        ).get(t + (i.href || ""))) {
                          for (p = 0; p < u.length; p++)
                            if (a = u[p], a.getAttribute("href") === (i.href == null || i.href === "" ? null : i.href) && a.getAttribute("rel") === (i.rel == null ? null : i.rel) && a.getAttribute("title") === (i.title == null ? null : i.title) && a.getAttribute("crossorigin") === (i.crossOrigin == null ? null : i.crossOrigin)) {
                              u.splice(p, 1);
                              break t;
                            }
                        }
                        a = r.createElement(t), zt(a, t, i), r.head.appendChild(a);
                        break;
                      case "meta":
                        if (u = gy(
                          "meta",
                          "content",
                          r
                        ).get(t + (i.content || ""))) {
                          for (p = 0; p < u.length; p++)
                            if (a = u[p], a.getAttribute("content") === (i.content == null ? null : "" + i.content) && a.getAttribute("name") === (i.name == null ? null : i.name) && a.getAttribute("property") === (i.property == null ? null : i.property) && a.getAttribute("http-equiv") === (i.httpEquiv == null ? null : i.httpEquiv) && a.getAttribute("charset") === (i.charSet == null ? null : i.charSet)) {
                              u.splice(p, 1);
                              break t;
                            }
                        }
                        a = r.createElement(t), zt(a, t, i), r.head.appendChild(a);
                        break;
                      default:
                        throw Error(o(468, t));
                    }
                    a[St] = e, gt(a), t = a;
                  }
                  e.stateNode = t;
                }
              else
                ht || Rd(u, e.type, e.stateNode);
            else
              e.stateNode = py(
                u,
                i,
                e.memoizedProps
              );
          else
            r !== i ? (r === null ? (t = a.stateNode, t === null || Ie || t.parentNode.removeChild(t)) : r.count--, i === null ? ht || Rd(u, e.type, e.stateNode) : py(u, i, e.memoizedProps)) : i === null && e.stateNode !== null && Ac(
              e,
              e.memoizedProps,
              a.memoizedProps
            );
        break;
      case 27:
        At(t, e, i), Dt(e), r & 512 && (Ie || a === null || wt(a, a.return)), a !== null && r & 4 && Ac(
          e,
          e.memoizedProps,
          a.memoizedProps
        );
        break;
      case 5:
        if (u = kn, kn = !1, At(t, e, i), kn = u, Dt(e), r & 512 && (Ie || a === null || wt(a, a.return)), e.flags & 32) {
          t = e.stateNode;
          try {
            Ha(t, ""), Ue = !0;
          } catch (k) {
            Ge(e, e.return, k);
          }
        }
        r & 4 && e.stateNode != null && (t = e.memoizedProps, Ac(
          e,
          t,
          a !== null ? a.memoizedProps : t
        )), r & 1024 && (Vc = !0);
        break;
      case 6:
        if (At(t, e, i), Dt(e), r & 4) {
          if (e.stateNode === null)
            throw Error(o(162));
          t = e.memoizedProps, i = e.stateNode;
          try {
            i.nodeValue = t, Ue = !0;
          } catch (k) {
            Ge(e, e.return, k);
          }
        }
        break;
      case 3:
        if (Ue = !1, os = null, u = bn, bn = yr(t.containerInfo), At(t, e, i), bn = u, Dt(e), r & 4 && a !== null && a.memoizedState.isDehydrated)
          try {
            vl(t.containerInfo);
          } catch (k) {
            Ge(e, e.return, k);
          }
        Vc && (Vc = !1, sh(e)), Ue = !1;
        break;
      case 4:
        r = kn, kn = ht, a = jp(), u = bn, bn = yr(
          e.stateNode.containerInfo
        ), At(t, e, i), Dt(e), bn = u, Ue && sr && (Ko = !0), Ue = a, kn = r;
        break;
      case 12:
        At(t, e, i), Dt(e);
        break;
      case 31:
        At(t, e, i), Dt(e), r & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Yo(e, t)));
        break;
      case 13:
        At(t, e, i), Dt(e), e.child.flags & 8192 && e.memoizedState !== null != (a !== null && a.memoizedState !== null) && (Po = Ft()), r & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Yo(e, t)));
        break;
      case 22:
        u = e.memoizedState !== null, p = a !== null && a.memoizedState !== null;
        var m = ht, _ = Ie, O = kn;
        ht = m || u, kn = O || u, Ie = _ || p, At(t, e, i), Ie = _, kn = O, ht = m, Dt(e), r & 8192 && (t = e.stateNode, t._visibility = u ? t._visibility & -2 : t._visibility | 1, !u || a === null || p || ht || Ie || (t = p || Ie, i = ht, a = Ie, ht = u || ht, Ie = t, Mi(e, 2), ht = i, Ie = a), !u && kn || qc(e, u)), r & 4 && (t = e.updateQueue, t !== null && (i = t.retryQueue, i !== null && (t.retryQueue = null, Yo(e, i))));
        break;
      case 19:
        At(t, e, i), Dt(e), r & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Yo(e, t)));
        break;
      case 30:
        r & 512 && (Ie || a === null || wt(a, a.return)), r = jp(), u = sr, p = (i & 335544064) === i, m = e.memoizedProps, sr = p && Zn(
          m.default,
          m.update
        ) !== "none", At(t, e, i), Dt(e), p && a !== null && Ue && (e.flags |= 4), sr = u, Ue = r;
        break;
      case 21:
        break;
      case 7:
        r & 512 && (Ie || a === null || wt(a, a.return)), a && a.stateNode !== null && (a.stateNode._fragmentFiber = e);
      default:
        At(t, e, i), Dt(e);
    }
  }
  function Dt(e) {
    var t = e.flags;
    if (t & 2) {
      try {
        for (var i, a = e.return; a !== null; ) {
          if (Ym(a)) {
            i = a;
            break;
          }
          a = a.return;
        }
        a = null;
        for (var r = e.return; r !== null; ) {
          if (Oc(r)) {
            var u = r.stateNode;
            a === null ? a = [u] : a.push(u);
          }
          if (Tc(r)) break;
          r = r.return;
        }
        var p = a;
        if (i == null) throw Error(o(160));
        switch (i.tag) {
          case 27:
            var m = i.stateNode, _ = Dc(e);
            Vo(
              e,
              _,
              m,
              p
            );
            break;
          case 5:
            var O = i.stateNode;
            i.flags & 32 && (Ha(O, ""), i.flags &= -33);
            var k = Dc(e);
            Vo(
              e,
              k,
              O,
              p
            );
            break;
          case 3:
          case 4:
            var V = i.stateNode.containerInfo, R = Dc(e);
            Mc(
              e,
              R,
              V,
              p
            );
            break;
          default:
            throw Error(o(161));
        }
      } catch (H) {
        Ge(e, e.return, H);
      }
      e.flags &= -3;
    }
    t & 4096 && (e.flags &= -4097);
  }
  function sh(e) {
    if (e.subtreeFlags & 1024)
      for (e = e.child; e !== null; ) {
        var t = e;
        sh(t), t.tag === 5 && t.flags & 1024 && (t = t.stateNode, yl = !0, t.reset(), yl = !1), e = e.sibling;
      }
  }
  function el(e, t) {
    if (t.subtreeFlags & 9270)
      for (t = t.child; t !== null; )
        uh(t, e), t = t.sibling;
    else Wm(t);
  }
  function uh(e, t) {
    var i = e.alternate;
    if (i === null) Hc(e, !1);
    else
      switch (e.tag) {
        case 3:
          if (Ic = Un = !1, Pm(), el(t, e), !Un && !Ko) {
            if (e = Mn, e !== null)
              for (var a = 0; a < e.length; a += 3) {
                i = e[a];
                var r = e[a + 1];
                Zh(i, e[a + 2]), i = i.ownerDocument.documentElement, i !== null && i.animate(
                  { opacity: [0, 0], pointerEvents: ["none", "none"] },
                  {
                    duration: 0,
                    fill: "forwards",
                    pseudoElement: "::view-transition-group(" + r + ")"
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
            )), Ic = !0;
          }
          Mn = null;
          break;
        case 5:
          el(t, e);
          break;
        case 4:
          a = Un, Un = !1, el(t, e), Un && (Ko = !0), Un = a;
          break;
        case 22:
          e.memoizedState === null && (i.memoizedState !== null ? Hc(e, !1) : el(t, e));
          break;
        case 30:
          a = Un, r = Pm(), Un = !1, el(t, e), Un && (e.flags |= 4);
          var u = e.memoizedProps, p = e.stateNode;
          t = Pn(u, p), p = Pn(i.memoizedProps, p);
          var m = Zn(u.default, u.update);
          m === "none" ? t = !1 : (u = i.memoizedState, i.memoizedState = null, i = e.child, Lt = 0, t = Bc(
            e,
            i,
            t,
            p,
            m,
            u,
            !0
          ), Lt !== (u === null ? 0 : u.length) && (e.flags |= 32)), (e.flags & 4) !== 0 && t ? (ol(
            e,
            e.memoizedProps.onUpdate
          ), Mn = r) : r !== null && (r.push.apply(r, Mn), Mn = r), Un = (e.flags & 32) !== 0 ? !0 : a;
          break;
        default:
          el(t, e);
      }
  }
  function Ln(e, t) {
    if (t.subtreeFlags & 8772)
      for (t = t.child; t !== null; )
        th(e, t.alternate, t), t = t.sibling;
  }
  function Mi(e, t) {
    for (e = e.child; e !== null; ) {
      var i = e, a = t;
      switch (i.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          Di(4, i, i.return), Mi(
            i,
            a
          );
          break;
        case 1:
          wt(i, i.return);
          var r = i.stateNode;
          typeof r.componentWillUnmount == "function" && Km(
            i,
            i.return,
            r
          ), Mi(
            i,
            a
          );
          break;
        case 27:
          (a & 2) !== 0 && sy(
            i.stateNode,
            i.type,
            i.memoizedProps
          );
        case 5:
          wt(i, i.return), i.tag !== 5 && i.tag !== 27 || or(i), Mi(
            i,
            a
          );
          break;
        case 6:
          or(i);
          break;
        case 26:
          wt(i, i.return), r = i.stateNode, i.memoizedState !== null || r === null || Ie || r.parentNode.removeChild(r), Mi(
            i,
            a
          );
          break;
        case 22:
          i.memoizedState === null && Mi(
            i,
            a
          );
          break;
        case 30:
          wt(i, i.return), Mi(
            i,
            a
          );
          break;
        case 7:
          wt(i, i.return);
        default:
          Mi(
            i,
            a
          );
      }
      e = e.sibling;
    }
  }
  function xn(e, t, i) {
    for (i = (t.subtreeFlags & 8772) !== 0 ? i : i & -2, t = t.child; t !== null; ) {
      var a = t.alternate, r = e, u = t, p = u.flags, m = (i & 1) !== 0;
      switch (u.tag) {
        case 0:
        case 11:
        case 15:
          xn(
            r,
            u,
            i
          ), rr(4, u);
          break;
        case 1:
          if (xn(
            r,
            u,
            i
          ), a = u, r = a.stateNode, typeof r.componentDidMount == "function")
            try {
              r.componentDidMount();
            } catch (k) {
              Ge(a, a.return, k);
            }
          if (a = u, r = a.updateQueue, r !== null) {
            var _ = a.stateNode;
            try {
              var O = r.shared.hiddenCallbacks;
              if (O !== null)
                for (r.shared.hiddenCallbacks = null, r = 0; r < O.length; r++)
                  Ng(O[r], _);
            } catch (k) {
              Ge(a, a.return, k);
            }
          }
          m && p & 64 && Gm(u), Dn(u, u.return);
          break;
        case 27:
          (i & 2) !== 0 && $m(u);
        case 5:
          u.tag !== 5 && u.tag !== 27 || Fm(u), xn(
            r,
            u,
            i
          ), m && a === null && p & 4 && Nc(u), Dn(u, u.return);
          break;
        case 6:
          Fm(u);
          break;
        case 26:
          _ = u.stateNode, u.memoizedState !== null || _ === null || ht || Rd(
            yr(_.ownerDocument),
            u.type,
            _
          ), xn(
            r,
            u,
            i
          ), m && a === null && p & 4 && Nc(u), Dn(u, u.return);
          break;
        case 12:
          xn(
            r,
            u,
            i
          );
          break;
        case 31:
          xn(
            r,
            u,
            i
          ), m && p & 4 && lh(r, u);
          break;
        case 13:
          xn(
            r,
            u,
            i
          ), m && p & 4 && rh(r, u);
          break;
        case 22:
          u.memoizedState === null && xn(
            r,
            u,
            i
          ), Dn(u, u.return);
          break;
        case 30:
          xn(
            r,
            u,
            i
          ), Dn(u, u.return);
          break;
        case 7:
          Dn(u, u.return);
        default:
          xn(
            r,
            u,
            i
          );
      }
      t = t.sibling;
    }
  }
  function Kc(e, t) {
    var i = null;
    e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (i = e.memoizedState.cachePool.pool), e = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (e = t.memoizedState.cachePool.pool), e !== i && (e != null && e.refCount++, i != null && $l(i));
  }
  function Fc(e, t) {
    e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== e && (t.refCount++, e != null && $l(e));
  }
  function fn(e, t, i, a) {
    var r = (i & 335544064) === i;
    if (t.subtreeFlags & (r ? 10262 : 10256))
      for (t = t.child; t !== null; )
        ch(
          e,
          t,
          i,
          a
        ), t = t.sibling;
    else r && Jm(t);
  }
  function ch(e, t, i, a) {
    var r = (i & 335544064) === i;
    r && t.alternate === null && t.return !== null && t.return.alternate !== null && Go(t);
    var u = t.flags;
    switch (t.tag) {
      case 0:
      case 11:
      case 15:
        fn(
          e,
          t,
          i,
          a
        ), u & 2048 && rr(9, t);
        break;
      case 1:
        fn(
          e,
          t,
          i,
          a
        );
        break;
      case 3:
        fn(
          e,
          t,
          i,
          a
        ), r && Ic && (e = e.containerInfo, e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, e.style.viewTransitionName === "root" && (e.style.viewTransitionName = ""), e = e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "none" && (e.style.viewTransitionName = "")), u & 2048 && (u = null, t.alternate !== null && (u = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== u && (t.refCount++, u != null && $l(u)));
        break;
      case 12:
        if (u & 2048) {
          fn(
            e,
            t,
            i,
            a
          ), u = t.stateNode;
          try {
            var p = t.memoizedProps, m = p.id, _ = p.onPostCommit;
            typeof _ == "function" && _(
              m,
              t.alternate === null ? "mount" : "update",
              u.passiveEffectDuration,
              -0
            );
          } catch (O) {
            Ge(t, t.return, O);
          }
        } else
          fn(
            e,
            t,
            i,
            a
          );
        break;
      case 31:
        fn(
          e,
          t,
          i,
          a
        );
        break;
      case 13:
        fn(
          e,
          t,
          i,
          a
        );
        break;
      case 23:
        break;
      case 22:
        p = t.stateNode, m = t.alternate, t.memoizedState !== null ? (r && m !== null && m.memoizedState === null && Go(m), p._visibility & 2 ? fn(
          e,
          t,
          i,
          a
        ) : ur(
          e,
          t
        )) : (r && m !== null && m.memoizedState !== null && Go(t), p._visibility & 2 ? fn(
          e,
          t,
          i,
          a
        ) : (p._visibility |= 2, tl(
          e,
          t,
          i,
          a,
          (t.subtreeFlags & 10256) !== 0 || !1
        ))), u & 2048 && Kc(m, t);
        break;
      case 24:
        fn(
          e,
          t,
          i,
          a
        ), u & 2048 && Fc(t.alternate, t);
        break;
      case 30:
        r && (u = t.alternate, u !== null && (Hn(u.child, !0), Hn(t.child, !0))), fn(
          e,
          t,
          i,
          a
        );
        break;
      default:
        fn(
          e,
          t,
          i,
          a
        );
    }
  }
  function tl(e, t, i, a, r) {
    for (r = r && ((t.subtreeFlags & 10256) !== 0 || !1), t = t.child; t !== null; ) {
      var u = e, p = t, m = i, _ = a, O = p.flags;
      switch (p.tag) {
        case 0:
        case 11:
        case 15:
          tl(
            u,
            p,
            m,
            _,
            r
          ), rr(8, p);
          break;
        case 23:
          break;
        case 22:
          var k = p.stateNode;
          p.memoizedState !== null ? k._visibility & 2 ? tl(
            u,
            p,
            m,
            _,
            r
          ) : ur(
            u,
            p
          ) : (k._visibility |= 2, tl(
            u,
            p,
            m,
            _,
            r
          )), r && O & 2048 && Kc(
            p.alternate,
            p
          );
          break;
        case 24:
          tl(
            u,
            p,
            m,
            _,
            r
          ), r && O & 2048 && Fc(p.alternate, p);
          break;
        default:
          tl(
            u,
            p,
            m,
            _,
            r
          );
      }
      t = t.sibling;
    }
  }
  function ur(e, t) {
    if (t.subtreeFlags & 10256)
      for (t = t.child; t !== null; ) {
        var i = e, a = t, r = a.flags;
        switch (a.tag) {
          case 22:
            ur(i, a), r & 2048 && Kc(
              a.alternate,
              a
            );
            break;
          case 24:
            ur(i, a), r & 2048 && Fc(a.alternate, a);
            break;
          default:
            ur(i, a);
        }
        t = t.sibling;
      }
  }
  var ba = 8192;
  function xa(e, t, i) {
    if (e.subtreeFlags & ba)
      for (e = e.child; e !== null; )
        dh(
          e,
          t,
          i
        ), e = e.sibling;
  }
  function dh(e, t, i) {
    switch (e.tag) {
      case 26:
        xa(
          e,
          t,
          i
        ), e.flags & ba && (e.memoizedState !== null ? a1(
          i,
          bn,
          e.memoizedState,
          e.memoizedProps
        ) : (e = e.stateNode, (t & 335544128) === t && vy(i, e)));
        break;
      case 5:
        xa(
          e,
          t,
          i
        ), e.flags & ba && (e = e.stateNode, (t & 335544128) === t && vy(i, e));
        break;
      case 3:
      case 4:
        var a = bn;
        bn = yr(e.stateNode.containerInfo), xa(
          e,
          t,
          i
        ), bn = a;
        break;
      case 22:
        e.memoizedState === null && (a = e.alternate, a !== null && a.memoizedState !== null ? (a = ba, ba = 16777216, xa(
          e,
          t,
          i
        ), ba = a) : xa(
          e,
          t,
          i
        ));
        break;
      case 30:
        if ((e.flags & ba) !== 0 && (a = e.memoizedProps.name, a != null && a !== "auto")) {
          var r = e.stateNode;
          r.paired = null, Qt === null && (Qt = /* @__PURE__ */ new Map()), Qt.set(a, r);
        }
        xa(
          e,
          t,
          i
        );
        break;
      default:
        xa(
          e,
          t,
          i
        );
    }
  }
  function fh(e) {
    var t = e.alternate;
    if (t !== null && (e = t.child, e !== null)) {
      t.child = null;
      do
        t = e.sibling, e.sibling = null, e = t;
      while (e !== null);
    }
  }
  function cr(e) {
    var t = e.deletions;
    if ((e.flags & 16) !== 0) {
      if (t !== null)
        for (var i = 0; i < t.length; i++) {
          var a = t[i];
          yt = a, gh(
            a,
            e
          );
        }
      fh(e);
    }
    if (e.subtreeFlags & 10256)
      for (e = e.child; e !== null; )
        ph(e), e = e.sibling;
  }
  function ph(e) {
    switch (e.tag) {
      case 0:
      case 11:
      case 15:
        cr(e), e.flags & 2048 && Di(9, e, e.return);
        break;
      case 3:
        cr(e);
        break;
      case 12:
        cr(e);
        break;
      case 22:
        var t = e.stateNode;
        e.memoizedState !== null && t._visibility & 2 && (e.return === null || e.return.tag !== 13) ? (t._visibility &= -3, $o(e)) : cr(e);
        break;
      default:
        cr(e);
    }
  }
  function $o(e) {
    var t = e.deletions;
    if ((e.flags & 16) !== 0) {
      if (t !== null)
        for (var i = 0; i < t.length; i++) {
          var a = t[i];
          yt = a, gh(
            a,
            e
          );
        }
      fh(e);
    }
    for (e = e.child; e !== null; ) {
      switch (t = e, t.tag) {
        case 0:
        case 11:
        case 15:
          Di(8, t, t.return), $o(t);
          break;
        case 22:
          i = t.stateNode, i._visibility & 2 && (i._visibility &= -3, $o(t));
          break;
        default:
          $o(t);
      }
      e = e.sibling;
    }
  }
  function gh(e, t) {
    for (; yt !== null; ) {
      var i = yt;
      switch (i.tag) {
        case 0:
        case 11:
        case 15:
          Di(8, i, t);
          break;
        case 23:
        case 22:
          if (i.memoizedState !== null && i.memoizedState.cachePool !== null) {
            var a = i.memoizedState.cachePool.pool;
            a != null && a.refCount++;
          }
          break;
        case 24:
          $l(i.memoizedState.cache);
      }
      if (a = i.child, a !== null) a.return = i, yt = a;
      else
        e: for (i = e; yt !== null; ) {
          a = yt;
          var r = a.sibling, u = a.return;
          if (ih(a), a === i) {
            yt = null;
            break e;
          }
          if (r !== null) {
            r.return = u, yt = r;
            break e;
          }
          yt = u;
        }
    }
  }
  var Wx = {
    getCacheForType: function(e) {
      var t = _t(rt), i = t.data.get(e);
      return i === void 0 && (i = e(), t.data.set(e, i)), i;
    },
    cacheSignal: function() {
      return _t(rt).controller.signal;
    }
  }, eS = typeof WeakMap == "function" ? WeakMap : Map, Be = 0, $e = null, Te = null, Ae = 0, qe = 0, Jt = null, Hi = !1, nl = !1, Yc = !1, li = 0, tt = 0, ki = 0, Sa = 0, Xo = 0, Wt = 0, il = 0, dr = null, Vt = null, $c = !1, Po = 0, mh = 0, Zo = 1 / 0, Qo = null, Ui = null, Je = 0, Sn = null, _a = null, Bn = 0, Xc = 0, Pc = null, hh = null, al = null, ll = null, rl = null, fr = 0, Jo = null;
  function en() {
    return (Be & 2) !== 0 && Ae !== 0 ? Ae & -Ae : ie.T !== null ? ld() : bp();
  }
  function yh() {
    if (Wt === 0)
      if ((Ae & 536870912) === 0 || we) {
        var e = Fr;
        Fr <<= 1, (Fr & 3932160) === 0 && (Fr = 262144), Wt = e;
      } else Wt = 536870912;
    return e = Ct.current, e !== null && (e.flags |= 32), Wt;
  }
  function ol(e, t) {
    if (t != null) {
      var i = e.stateNode, a = i.ref;
      a === null && (a = i.ref = Qh(
        Pn(e.memoizedProps, i)
      )), ll === null && (ll = []), ll.push(t.bind(null, a));
    }
  }
  function It(e, t, i) {
    (e === $e && (qe === 2 || qe === 9) || e.cancelPendingCommit !== null) && (sl(e, 0), Li(
      e,
      Ae,
      Wt,
      !1
    )), Dl(e, i), ((Be & 2) === 0 || e !== $e) && (e === $e && ((Be & 2) === 0 && (Sa |= i), tt === 4 && Li(
      e,
      Ae,
      Wt,
      !1
    )), Vn(e));
  }
  function vh(e, t, i) {
    if ((Be & 6) !== 0) throw Error(o(327));
    var a = !i && (t & 127) === 0 && (t & e.expiredLanes) === 0 || Al(e, t), r = a ? iS(e, t) : Qc(e, t, !0), u = a;
    do {
      if (r === 0) {
        nl && !a && Li(e, t, 0, !1);
        break;
      } else {
        if (i = e.current.alternate, u && !tS(i)) {
          r = Qc(e, t, !1), u = !1;
          continue;
        }
        if (r === 2) {
          if (u = t, e.errorRecoveryDisabledLanes & u)
            var p = 0;
          else
            p = e.pendingLanes & -536870913, p = p !== 0 ? p : p & 536870912 ? 536870912 : 0;
          if (p !== 0) {
            t = p;
            e: {
              var m = e;
              r = dr;
              var _ = m.current.memoizedState.isDehydrated;
              if (_ && (sl(m, p).flags |= 256), p = Qc(
                m,
                p,
                !1
              ), p !== 2 && p !== 6) {
                if (Yc && !_) {
                  m.errorRecoveryDisabledLanes |= u, Sa |= u, r = 4;
                  break e;
                }
                u = Vt, Vt = r, u !== null && (Vt === null ? Vt = u : Vt.push.apply(
                  Vt,
                  u
                ));
              }
              r = p;
            }
            if (u = !1, r !== 2) continue;
          }
        }
        if (r === 1) {
          sl(e, 0), Li(e, t, 0, !0);
          break;
        }
        e: {
          switch (a = e, u = r, u) {
            case 0:
            case 1:
              throw Error(o(345));
            case 4:
              if ((t & 4194048) !== t && (t & 62914560) !== t)
                break;
            case 6:
              Li(
                a,
                t,
                Wt,
                !Hi
              );
              break e;
            case 2:
              Vt = null;
              break;
            case 3:
            case 5:
              break;
            default:
              throw Error(o(329));
          }
          if ((t & 62914560) === t && (r = Po + 300 - Ft(), 10 < r)) {
            if (Li(
              a,
              t,
              Wt,
              !Hi
            ), $r(a, 0, !0) !== 0) break e;
            Bn = t, a.timeoutHandle = hd(
              bh.bind(
                null,
                a,
                i,
                Vt,
                Qo,
                $c,
                t,
                Wt,
                Sa,
                il,
                Hi,
                u,
                "Throttled",
                -0,
                0
              ),
              r
            );
            break e;
          }
          bh(
            a,
            i,
            Vt,
            Qo,
            $c,
            t,
            Wt,
            Sa,
            il,
            Hi,
            u,
            null,
            -0,
            0
          );
        }
      }
      break;
    } while (!0);
    Vn(e);
  }
  function bh(e, t, i, a, r, u, p, m, _, O, k, V, R, H) {
    e.timeoutHandle = -1;
    var W = t.subtreeFlags, ae = (u & 335544064) === u;
    if (V = null, (ae || W & 8192 || (W & 16785408) === 16785408) && (V = {
      stylesheets: null,
      count: 0,
      imgCount: 0,
      imgBytes: 0,
      suspenseyImages: [],
      waitingForImages: !0,
      waitingForViewTransition: !1,
      unsuspend: On
    }, Qt = null, dh(
      t,
      u,
      V
    ), ae && (W = V, ae = e.containerInfo, ae = (ae.nodeType === 9 ? ae : ae.ownerDocument).__reactViewTransition, ae != null && (W.count++, W.waitingForViewTransition = !0, W = xr.bind(W), ae.finished.then(W, W))), W = (u & 62914560) === u ? Po - Ft() : (u & 4194048) === u ? mh - Ft() : 0, W = l1(
      V,
      W
    ), W !== null)) {
      Bn = u, e.cancelPendingCommit = W(
        Rh.bind(
          null,
          e,
          t,
          u,
          i,
          a,
          r,
          p,
          m,
          _,
          O,
          k,
          V,
          null,
          R,
          H
        )
      ), Li(e, u, p, !O);
      return;
    }
    Rh(
      e,
      t,
      u,
      i,
      a,
      r,
      p,
      m,
      _,
      O,
      k,
      V
    );
  }
  function tS(e) {
    for (var t = e; ; ) {
      var i = t.tag;
      if ((i === 0 || i === 11 || i === 15) && t.flags & 16384 && (i = t.updateQueue, i !== null && (i = i.stores, i !== null)))
        for (var a = 0; a < i.length; a++) {
          var r = i[a], u = r.getSnapshot;
          r = r.value;
          try {
            if (!Pt(u(), r)) return !1;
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
  function Li(e, t, i, a) {
    t = gp(e, t), t &= ~Xo, t &= ~Sa, e.suspendedLanes |= t, e.pingedLanes &= ~t, a && (e.warmLanes |= t), a = e.expirationTimes;
    for (var r = t; 0 < r; ) {
      var u = 31 - $t(r), p = 1 << u;
      a[u] = -1, r &= ~p;
    }
    i !== 0 && hp(e, i, t);
  }
  function Wo() {
    return (Be & 6) === 0 ? (pr(0), !1) : !0;
  }
  function Zc() {
    if (Te !== null) {
      if (qe === 0)
        var e = Te.return;
      else
        e = Te, Wn = ua = null, ac(e), Xa = null, Zl = 0, e = Te;
      for (; e !== null; )
        qm(e.alternate, e), e = e.return;
      Te = null;
    }
  }
  function sl(e, t) {
    var i = e.timeoutHandle;
    return i !== -1 && (e.timeoutHandle = -1, wS(i)), i = e.cancelPendingCommit, i !== null && (e.cancelPendingCommit = null, i()), Bn = 0, Zc(), $e = e, Te = i = Qn(e.current, null), Ae = t, qe = 0, Jt = null, Hi = !1, nl = Al(e, t), Yc = !1, il = Wt = Xo = Sa = ki = tt = 0, Vt = dr = null, $c = !1, li = gp(e, t), ro(), i;
  }
  function xh(e, t) {
    Se = null, ie.H = Ao, t === $a || t === vo ? (t = Rg(), qe = 3) : t === Fu ? (t = Rg(), qe = 4) : qe = t === bc ? 8 : t !== null && typeof t == "object" && typeof t.then == "function" ? 6 : 1, Jt = t, Te === null && (tt = 1, Do(
      e,
      sn(t, e.current)
    ));
  }
  function Sh() {
    var e = Ct.current;
    return e === null ? !0 : (Ae & 4194048) === Ae ? jt === null : (Ae & 62914560) === Ae || (Ae & 536870912) !== 0 ? e === jt : !1;
  }
  function _h() {
    var e = ie.H;
    return ie.H = Ao, e === null ? Ao : e;
  }
  function Ch() {
    var e = ie.A;
    return ie.A = Wx, e;
  }
  function es() {
    tt = 4, Hi || (Ae & 4194048) !== Ae && Ct.current !== null || (nl = !0), (ki & 134217727) === 0 && (Sa & 134217727) === 0 || $e === null || Li(
      $e,
      Ae,
      Wt,
      !1
    );
  }
  function Qc(e, t, i) {
    var a = Be;
    Be |= 2;
    var r = _h(), u = Ch();
    ($e !== e || Ae !== t) && (Qo = null, sl(e, t)), t = !1;
    var p = tt;
    e: do
      try {
        if (qe !== 0 && Te !== null) {
          var m = Te, _ = Jt;
          switch (qe) {
            case 8:
              Zc(), p = 6;
              break e;
            case 3:
            case 2:
            case 9:
            case 6:
              Ct.current === null && (t = !0);
              var O = qe;
              if (qe = 0, Jt = null, ul(e, m, _, O), i && nl) {
                p = 0;
                break e;
              }
              break;
            default:
              O = qe, qe = 0, Jt = null, ul(e, m, _, O);
          }
        }
        nS(), p = tt;
        break;
      } catch (k) {
        xh(e, k);
      }
    while (!0);
    return t && e.shellSuspendCounter++, Wn = ua = null, Be = a, ie.H = r, ie.A = u, Te === null && ($e = null, Ae = 0, ro()), p;
  }
  function nS() {
    for (; Te !== null; ) Eh(Te);
  }
  function iS(e, t) {
    var i = Be;
    Be |= 2;
    var a = _h(), r = Ch();
    $e !== e || Ae !== t ? (Qo = null, Zo = Ft() + 500, sl(e, t)) : nl = Al(
      e,
      t
    );
    e: do
      try {
        if (qe !== 0 && Te !== null) {
          t = Te;
          var u = Jt;
          t: switch (qe) {
            case 1:
              qe = 0, Jt = null, ul(e, t, u, 1);
              break;
            case 2:
            case 9:
              if (wg(u)) {
                qe = 0, Jt = null, wh(t);
                break;
              }
              t = function() {
                qe !== 2 && qe !== 9 || $e !== e || (qe = 7), Vn(e);
              }, u.then(t, t);
              break e;
            case 3:
              qe = 7;
              break e;
            case 4:
              qe = 5;
              break e;
            case 7:
              wg(u) ? (qe = 0, Jt = null, wh(t)) : (qe = 0, Jt = null, ul(e, t, u, 7));
              break;
            case 5:
              var p = null;
              switch (Te.tag) {
                case 26:
                  p = Te.memoizedState;
                case 5:
                case 27:
                  var m = Te;
                  if (p ? hy(p) : m.stateNode.complete) {
                    qe = 0, Jt = null;
                    var _ = m.sibling;
                    if (_ !== null) Te = _;
                    else {
                      var O = m.return;
                      O !== null ? (Te = O, ts(O)) : Te = null;
                    }
                    break t;
                  }
              }
              qe = 0, Jt = null, ul(e, t, u, 5);
              break;
            case 6:
              qe = 0, Jt = null, ul(e, t, u, 6);
              break;
            case 8:
              Zc(), tt = 6;
              break e;
            default:
              throw Error(o(462));
          }
        }
        aS();
        break;
      } catch (k) {
        xh(e, k);
      }
    while (!0);
    return Wn = ua = null, ie.H = a, ie.A = r, Be = i, Te !== null ? 0 : ($e = null, Ae = 0, ro(), tt);
  }
  function aS() {
    for (; Te !== null && !Sb(); )
      Eh(Te);
  }
  function Eh(e) {
    var t = Vm(e.alternate, e, li);
    e.memoizedProps = e.pendingProps, t === null ? ts(e) : Te = t;
  }
  function wh(e) {
    var t = e, i = t.alternate;
    switch (t.tag) {
      case 15:
      case 0:
        t = Dm(
          i,
          t,
          t.pendingProps,
          t.type,
          void 0,
          Ae
        );
        break;
      case 11:
        t = Dm(
          i,
          t,
          t.pendingProps,
          t.type.render,
          t.ref,
          Ae
        );
        break;
      case 5:
        ac(t);
        var a = t;
        a === mt && (we ? (po(a), a.tag === 5 && a.stateNode != null && (Xe = a.stateNode)) : (po(a), we = !0));
      default:
        qm(i, t), t = Te = gg(t, li), t = Vm(i, t, li);
    }
    e.memoizedProps = e.pendingProps, t === null ? ts(e) : Te = t;
  }
  function ul(e, t, i, a) {
    Wn = ua = null, ac(t), Xa = null, Zl = 0;
    var r = t.return;
    try {
      if (Fx(
        e,
        r,
        t,
        i,
        Ae
      )) {
        tt = 1, Do(
          e,
          sn(i, e.current)
        ), Te = null;
        return;
      }
    } catch (u) {
      if (r !== null) throw Te = r, u;
      tt = 1, Do(
        e,
        sn(i, e.current)
      ), Te = null;
      return;
    }
    t.flags & 32768 ? (we || a === 1 ? e = !0 : nl || (Ae & 536870912) !== 0 ? e = !1 : (Hi = e = !0, (a === 2 || a === 9 || a === 3 || a === 6) && (a = Ct.current, a !== null && a.tag === 13 && (a.flags |= 16384))), zh(t, e)) : ts(t);
  }
  function ts(e) {
    var t = e;
    do {
      if ((t.flags & 32768) !== 0) {
        zh(
          t,
          Hi
        );
        return;
      }
      e = t.return;
      var i = Px(
        t.alternate,
        t,
        li
      );
      if (i !== null) {
        Te = i;
        return;
      }
      if (t = t.sibling, t !== null) {
        Te = t;
        return;
      }
      Te = t = e;
    } while (t !== null);
    tt === 0 && (tt = 5);
  }
  function zh(e, t) {
    do {
      var i = Zx(e.alternate, e);
      if (i !== null) {
        i.flags &= 32767, Te = i;
        return;
      }
      if (i = e.return, i !== null && (i.flags |= 32768, i.subtreeFlags = 0, i.deletions = null), !t && (e = e.sibling, e !== null)) {
        Te = e;
        return;
      }
      Te = e = i;
    } while (e !== null);
    tt = 6, Te = null;
  }
  function Rh(e, t, i, a, r, u, p, m, _, O, k, V) {
    e.cancelPendingCommit = null;
    do
      ns();
    while (Je !== 0);
    if ((Be & 6) !== 0) throw Error(o(327));
    if (t !== null) {
      if (t === e.current) throw Error(o(177));
      e === $e && (Te = $e = null, Ae = 0), _a = t, Sn = e, Bn = i, Pc = r, hh = a, lS(
        e,
        t,
        i,
        p,
        m,
        _,
        V
      );
    }
  }
  function lS(e, t, i, a, r, u, p) {
    var m = t.lanes | t.childLanes;
    if (Xc = m, m |= Au, Nb(
      e,
      i,
      m,
      a,
      r,
      u
    ), ll = null, (i & 335544064) === i ? (rl = Dx(e), a = 10262) : (rl = null, a = 10256), (t.subtreeFlags & a) !== 0 || (t.flags & a) !== 0 ? (e.callbackNode = null, e.callbackPriority = 0, dS(Gr, function() {
      return td(), null;
    })) : (e.callbackNode = null, e.callbackPriority = 0), Io = !1, a = (t.flags & 13878) !== 0, (t.subtreeFlags & 13878) !== 0 || a) {
      a = ie.T, ie.T = null, r = de.p, de.p = 2, u = Be, Be |= 4;
      try {
        Qx(e, t, i);
      } finally {
        Be = u, de.p = r, ie.T = a;
      }
    }
    Je = 1, Io ? al = NS(
      p,
      e.containerInfo,
      rl,
      Jc,
      Wc,
      oS,
      ed,
      td,
      rS
    ) : (Jc(), Wc(), ed());
  }
  function rS(e) {
    if (Je !== 0) {
      var t = Sn.onRecoverableError;
      t(e, { componentStack: null });
    }
  }
  function oS() {
    Je === 3 && (Je = 0, uh(_a, Sn), Je = 4);
  }
  function Jc() {
    if (Je === 1) {
      Je = 0;
      var e = Sn, t = _a, i = Bn, a = (t.flags & 13878) !== 0;
      if ((t.subtreeFlags & 13878) !== 0 || a) {
        a = ie.T, ie.T = null;
        var r = de.p;
        de.p = 2;
        var u = Be;
        Be |= 4;
        try {
          sr = Ko = !1, oh(t, e, i), i = pd;
          var p = ag(e.containerInfo), m = i.focusedElem, _ = i.selectionRange;
          if (p !== m && m && m.ownerDocument && ig(
            m.ownerDocument.documentElement,
            m
          )) {
            if (_ !== null && Ru(m)) {
              var O = _.start, k = _.end;
              if (k === void 0 && (k = O), "selectionStart" in m)
                m.selectionStart = O, m.selectionEnd = Math.min(
                  k,
                  m.value.length
                );
              else {
                var V = m.ownerDocument || document, R = V && V.defaultView || window;
                if (R.getSelection) {
                  var H = R.getSelection(), W = m.textContent.length, ae = Math.min(_.start, W), _e = _.end === void 0 ? ae : Math.min(_.end, W);
                  !H.extend && ae > _e && (p = _e, _e = ae, ae = p);
                  var T = ng(
                    m,
                    ae
                  ), w = ng(
                    m,
                    _e
                  );
                  if (T && w && (H.rangeCount !== 1 || H.anchorNode !== T.node || H.anchorOffset !== T.offset || H.focusNode !== w.node || H.focusOffset !== w.offset)) {
                    var A = V.createRange();
                    A.setStart(T.node, T.offset), H.removeAllRanges(), ae > _e ? (H.addRange(A), H.extend(w.node, w.offset)) : (A.setEnd(w.node, w.offset), H.addRange(A));
                  }
                }
              }
            }
            for (V = [], H = m; H = H.parentNode; )
              H.nodeType === 1 && V.push({
                element: H,
                left: H.scrollLeft,
                top: H.scrollTop
              });
            for (typeof m.focus == "function" && m.focus(), m = 0; m < V.length; m++) {
              var B = V[m];
              B.element.scrollLeft = B.left, B.element.scrollTop = B.top;
            }
          }
          yl = !!fd, pd = fd = null;
        } finally {
          Be = u, de.p = r, ie.T = a;
        }
      }
      e.current = t, Je = 2;
    }
  }
  function Wc() {
    if (Je === 2) {
      Je = 0;
      var e = Sn, t = _a, i = (t.flags & 8772) !== 0;
      if ((t.subtreeFlags & 8772) !== 0 || i) {
        i = ie.T, ie.T = null;
        var a = de.p;
        de.p = 2;
        var r = Be;
        Be |= 4;
        try {
          th(e, t.alternate, t);
        } finally {
          Be = r, de.p = a, ie.T = i;
        }
      }
      Je = 3;
    }
  }
  function ed() {
    if (Je === 4 || Je === 3) {
      Je = 0;
      var e = al;
      al = null, _b();
      var t = Sn, i = _a, a = Bn, r = hh, u = (a & 335544064) === a ? 10262 : 10256;
      if ((i.subtreeFlags & u) !== 0 || (i.flags & u) !== 0 ? Je = 5 : (Je = 0, _a = Sn = null, jh(t, t.pendingLanes)), u = t.pendingLanes, u === 0 && (Ui = null), uu(a), i = i.stateNode, Yt && typeof Yt.onCommitFiberRoot == "function")
        try {
          Yt.onCommitFiberRoot(
            Nl,
            i,
            void 0,
            (i.current.flags & 128) === 128
          );
        } catch {
        }
      if (r !== null) {
        i = ie.T, u = de.p, de.p = 2, ie.T = null;
        try {
          for (var p = t.onRecoverableError, m = 0; m < r.length; m++) {
            var _ = r[m];
            p(_.value, {
              componentStack: _.stack
            });
          }
        } finally {
          ie.T = i, de.p = u;
        }
      }
      if (r = ll, p = rl, rl = null, r !== null && (ll = null, p === null && (p = []), e !== null))
        for (_ = 0; _ < r.length; _++)
          i = (0, r[_])(
            p
          ), i !== void 0 && e.finished.finally(i);
      (Bn & 3) !== 0 && ns(), Vn(t), u = t.pendingLanes, (a & 261930) !== 0 && (u & 42) !== 0 ? t === Jo ? fr++ : (fr = 0, Jo = t) : (fr = 0, Jo = null), pr(0);
    }
  }
  function jh(e, t) {
    (e.pooledCacheLanes &= t) === 0 && (t = e.pooledCache, t != null && (e.pooledCache = null, $l(t)));
  }
  function ns() {
    return al !== null && (al.skipTransition(), al = null), Jc(), Wc(), ed(), td();
  }
  function td() {
    if (Je !== 5) return !1;
    var e = Sn, t = Xc;
    Xc = 0;
    var i = uu(Bn), a = ie.T, r = de.p;
    try {
      de.p = 32 > i ? 32 : i, ie.T = null, i = Pc, Pc = null;
      var u = Sn, p = Bn;
      if (Je = 0, _a = Sn = null, Bn = 0, (Be & 6) !== 0) throw Error(o(331));
      var m = Be;
      if (Be |= 4, ph(u.current), ch(
        u,
        u.current,
        p,
        i
      ), Be = m, pr(0, !1), Yt && typeof Yt.onPostCommitFiberRoot == "function")
        try {
          Yt.onPostCommitFiberRoot(Nl, u);
        } catch {
        }
      return !0;
    } finally {
      de.p = r, ie.T = a, jh(e, t);
    }
  }
  function Th(e, t, i) {
    t = sn(i, t), t = vc(e.stateNode, t, 2), e = Ti(e, t, 2), e !== null && (Dl(e, 2), Vn(e));
  }
  function Ge(e, t, i) {
    if (e.tag === 3)
      Th(e, e, i);
    else
      for (; t !== null; ) {
        if (t.tag === 3) {
          Th(
            t,
            e,
            i
          );
          break;
        } else if (t.tag === 1) {
          var a = t.stateNode;
          if (typeof t.type.getDerivedStateFromError == "function" || typeof a.componentDidCatch == "function" && (Ui === null || !Ui.has(a))) {
            e = sn(i, e), i = wm(2), a = Ti(t, i, 2), a !== null && (zm(
              i,
              a,
              t,
              e
            ), Dl(a, 2), Vn(a));
            break;
          }
        }
        t = t.return;
      }
  }
  function nd(e, t, i) {
    var a = e.pingCache;
    if (a === null) {
      a = e.pingCache = new eS();
      var r = /* @__PURE__ */ new Set();
      a.set(t, r);
    } else
      r = a.get(t), r === void 0 && (r = /* @__PURE__ */ new Set(), a.set(t, r));
    r.has(i) || (Yc = !0, r.add(i), e = sS.bind(null, e, t, i), t.then(e, e));
  }
  function sS(e, t, i) {
    var a = e.pingCache;
    a !== null && a.delete(t), e.pingedLanes |= e.suspendedLanes & i, e.warmLanes &= ~i, $e === e && (Ae & i) === i && ((tt === 4 || tt === 3 && (Ae & 62914560) === Ae && 300 > Ft() - Po) && (Be & 2) === 0 ? sl(e, 0) : Xo |= i, il === Ae && (il = 0)), Vn(e);
  }
  function Oh(e, t) {
    t === 0 && (t = mp()), e = ra(e, t), e !== null && (Dl(e, t), Vn(e));
  }
  function uS(e) {
    var t = e.memoizedState, i = 0;
    t !== null && (i = t.retryLane), Oh(e, i);
  }
  function cS(e, t) {
    var i = 0;
    switch (e.tag) {
      case 31:
      case 13:
        var a = e.stateNode, r = e.memoizedState;
        r !== null && (i = r.retryLane);
        break;
      case 19:
        a = e.stateNode;
        break;
      case 22:
        a = e.stateNode._retryCache;
        break;
      default:
        throw Error(o(314));
    }
    a !== null && a.delete(t), Oh(e, i);
  }
  function dS(e, t) {
    return lu(e, t);
  }
  var cl = null, dl = null, id = !1, is = !1, ad = !1, Bi = 0;
  function Vn(e) {
    e !== dl && e.next === null && (dl === null ? cl = dl = e : dl = dl.next = e), is = !0, id || (id = !0, pS());
  }
  function pr(e, t) {
    if (!ad && is) {
      ad = !0;
      do
        for (var i = !1, a = cl; a !== null; ) {
          if (e !== 0) {
            var r = a.pendingLanes;
            if (r === 0) var u = 0;
            else {
              var p = a.suspendedLanes, m = a.pingedLanes;
              u = (1 << 31 - $t(42 | e) + 1) - 1, u &= r & ~(p & ~m), u = u & 201326741 ? u & 201326741 | 1 : u ? u | 2 : 0;
            }
            u !== 0 && (i = !0, Mh(a, u));
          } else
            u = Ae, u = $r(
              a,
              a === $e ? u : 0,
              a.cancelPendingCommit !== null || a.timeoutHandle !== -1
            ), (u & 3) === 0 || Al(a, u) || (i = !0, Mh(a, u));
          a = a.next;
        }
      while (i);
      ad = !1;
    }
  }
  function fS() {
    Nh();
  }
  function Nh() {
    is = id = !1;
    var e = 0;
    Bi !== 0 && ES() && (e = Bi);
    for (var t = Ft(), i = null, a = cl; a !== null; ) {
      var r = a.next, u = Ah(a, t);
      u === 0 ? (a.next = null, i === null ? cl = r : i.next = r, r === null && (dl = i)) : (i = a, (e !== 0 || (u & 3) !== 0) && (is = !0)), a = r;
    }
    Je !== 0 && Je !== 5 || pr(e), Bi !== 0 && (Bi = 0);
  }
  function Ah(e, t) {
    for (var i = e.suspendedLanes, a = e.pingedLanes, r = e.expirationTimes, u = e.pendingLanes & -62914561; 0 < u; ) {
      var p = 31 - $t(u), m = 1 << p, _ = r[p];
      _ === -1 ? ((m & i) === 0 || (m & a) !== 0) && (r[p] = Ob(m, t)) : _ <= t && (e.expiredLanes |= m), u &= ~m;
    }
    if (t = $e, i = Ae, i = $r(
      e,
      e === t ? i : 0,
      e.cancelPendingCommit !== null || e.timeoutHandle !== -1
    ), a = e.callbackNode, i === 0 || e === t && (qe === 2 || qe === 9) || e.cancelPendingCommit !== null)
      return a !== null && a !== null && ru(a), e.callbackNode = null, e.callbackPriority = 0;
    if ((i & 3) === 0 || Al(e, i)) {
      if (t = i & -i, t === e.callbackPriority) return t;
      switch (a !== null && ru(a), uu(i)) {
        case 2:
        case 8:
          i = fp;
          break;
        case 32:
          i = Gr;
          break;
        case 268435456:
          i = pp;
          break;
        default:
          i = Gr;
      }
      return a = Dh.bind(null, e), i = lu(i, a), e.callbackPriority = t, e.callbackNode = i, t;
    }
    return a !== null && a !== null && ru(a), e.callbackPriority = 2, e.callbackNode = null, 2;
  }
  function Dh(e, t) {
    if (Je !== 0 && Je !== 5)
      return e.callbackNode = null, e.callbackPriority = 0, null;
    var i = e.callbackNode;
    if (ns() && e.callbackNode !== i)
      return null;
    var a = Ae;
    return a = $r(
      e,
      e === $e ? a : 0,
      e.cancelPendingCommit !== null || e.timeoutHandle !== -1
    ), a === 0 ? null : (vh(e, a, t), Ah(e, Ft()), e.callbackNode != null && e.callbackNode === i ? Dh.bind(null, e) : null);
  }
  function Mh(e, t) {
    if (ns()) return null;
    vh(e, t, !0);
  }
  function pS() {
    zS(function() {
      (Be & 6) !== 0 ? lu(
        dp,
        fS
      ) : Nh();
    });
  }
  function ld() {
    if (Bi === 0) {
      var e = fa;
      e === 0 && (e = Kr, Kr <<= 1, (Kr & 261888) === 0 && (Kr = 256)), Bi = e;
    }
    return Bi;
  }
  function Hh(e) {
    return e == null || typeof e == "symbol" || typeof e == "boolean" ? null : typeof e == "function" ? e : Jr(e);
  }
  function gS(e, t, i, a, r) {
    if (t === "submit" && i && i.stateNode === r) {
      var u = Hh(
        (r[kt] || null).action
      ), p = a.submitter;
      p && (t = (t = p[kt] || null) ? Hh(t.formAction) : p.getAttribute("formAction"), t !== null && (u = t, p = null));
      var m = new no(
        "action",
        "action",
        null,
        a,
        r
      );
      e.push({
        event: m,
        listeners: [
          {
            instance: null,
            listener: function() {
              if (a.defaultPrevented) {
                if (Bi !== 0) {
                  var _ = new FormData(r, p);
                  pc(
                    i,
                    {
                      pending: !0,
                      data: _,
                      method: r.method,
                      action: u
                    },
                    null,
                    _
                  );
                }
              } else
                typeof u == "function" && (m.preventDefault(), _ = new FormData(r, p), pc(
                  i,
                  {
                    pending: !0,
                    data: _,
                    method: r.method,
                    action: u
                  },
                  u,
                  _
                ));
            },
            currentTarget: r
          }
        ]
      });
    }
  }
  for (var rd = 0; rd < Nu.length; rd++) {
    var od = Nu[rd], mS = od.toLowerCase(), hS = od[0].toUpperCase() + od.slice(1);
    yn(
      mS,
      "on" + hS
    );
  }
  yn(og, "onAnimationEnd"), yn(sg, "onAnimationIteration"), yn(ug, "onAnimationStart"), yn("dblclick", "onDoubleClick"), yn("focusin", "onFocus"), yn("focusout", "onBlur"), yn(wx, "onTransitionRun"), yn(zx, "onTransitionStart"), yn(Rx, "onTransitionCancel"), yn(cg, "onTransitionEnd"), Da("onMouseEnter", ["mouseout", "mouseover"]), Da("onMouseLeave", ["mouseout", "mouseover"]), Da("onPointerEnter", ["pointerout", "pointerover"]), Da("onPointerLeave", ["pointerout", "pointerover"]), ia(
    "onChange",
    "change click focusin focusout input keydown keyup selectionchange".split(" ")
  ), ia(
    "onSelect",
    "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(
      " "
    )
  ), ia("onBeforeInput", [
    "compositionend",
    "keypress",
    "textInput",
    "paste"
  ]), ia(
    "onCompositionEnd",
    "compositionend focusout keydown keypress keyup mousedown".split(" ")
  ), ia(
    "onCompositionStart",
    "compositionstart focusout keydown keypress keyup mousedown".split(" ")
  ), ia(
    "onCompositionUpdate",
    "compositionupdate focusout keydown keypress keyup mousedown".split(" ")
  );
  var gr = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(
    " "
  ), yS = new Set(
    "beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(gr)
  );
  function kh(e, t) {
    t = (t & 4) !== 0;
    for (var i = 0; i < e.length; i++) {
      var a = e[i], r = a.event;
      a = a.listeners;
      e: {
        var u = void 0;
        if (t)
          for (var p = a.length - 1; 0 <= p; p--) {
            var m = a[p], _ = m.instance, O = m.currentTarget;
            if (m = m.listener, _ !== u && r.isPropagationStopped())
              break e;
            u = m, r.currentTarget = O;
            try {
              u(r);
            } catch (k) {
              lo(k);
            }
            r.currentTarget = null, u = _;
          }
        else
          for (p = 0; p < a.length; p++) {
            if (m = a[p], _ = m.instance, O = m.currentTarget, m = m.listener, _ !== u && r.isPropagationStopped())
              break e;
            u = m, r.currentTarget = O;
            try {
              u(r);
            } catch (k) {
              lo(k);
            }
            r.currentTarget = null, u = _;
          }
      }
    }
  }
  function Oe(e, t) {
    var i = t[Sp];
    i === void 0 && (i = t[Sp] = /* @__PURE__ */ new Set());
    var a = e + "__bubble";
    i.has(a) || (Uh(t, e, 2, !1), i.add(a));
  }
  function sd(e, t, i) {
    var a = 0;
    t && (a |= 4), Uh(
      i,
      e,
      a,
      t
    );
  }
  var as = "_reactListening" + Math.random().toString(36).slice(2);
  function ud(e) {
    if (!e[as]) {
      e[as] = !0, Ep.forEach(function(i) {
        i !== "selectionchange" && (yS.has(i) || sd(i, !1, e), sd(i, !0, e));
      });
      var t = e.nodeType === 9 ? e : e.ownerDocument;
      t === null || t[as] || (t[as] = !0, sd("selectionchange", !1, t));
    }
  }
  function Uh(e, t, i, a) {
    switch (zy(t)) {
      case 2:
        var r = u1;
        break;
      case 8:
        r = c1;
        break;
      default:
        r = Td;
    }
    i = r.bind(
      null,
      t,
      i,
      e
    ), r = void 0, !yu || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (r = !0), a ? r !== void 0 ? e.addEventListener(t, i, {
      capture: !0,
      passive: r
    }) : e.addEventListener(t, i, !0) : r !== void 0 ? e.addEventListener(t, i, {
      passive: r
    }) : e.addEventListener(t, i, !1);
  }
  function cd(e, t, i, a, r) {
    var u = a;
    if ((t & 1) === 0 && (t & 2) === 0 && a !== null)
      e: for (; ; ) {
        if (a === null) return;
        var p = a.tag;
        if (p === 3 || p === 4) {
          var m = a.stateNode.containerInfo;
          if (m === r) break;
          if (p === 4)
            for (p = a.return; p !== null; ) {
              var _ = p.tag;
              if ((_ === 3 || _ === 4) && p.stateNode.containerInfo === r)
                return;
              p = p.return;
            }
          for (; m !== null; ) {
            if (p = na(m), p === null) return;
            if (_ = p.tag, _ === 5 || _ === 6 || _ === 26 || _ === 27) {
              a = u = p;
              continue e;
            }
            m = m.parentNode;
          }
        }
        a = a.return;
      }
    Up(function() {
      var O = u, k = mu(i), V = [];
      e: {
        var R = dg.get(e);
        if (R !== void 0) {
          var H = no, W = e;
          switch (e) {
            case "keypress":
              if (eo(i) === 0) break e;
            case "keydown":
            case "keyup":
              H = tx;
              break;
            case "focusin":
              W = "focus", H = Su;
              break;
            case "focusout":
              W = "blur", H = Su;
              break;
            case "beforeblur":
            case "afterblur":
              H = Su;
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
              H = Vp;
              break;
            case "drag":
            case "dragend":
            case "dragenter":
            case "dragexit":
            case "dragleave":
            case "dragover":
            case "dragstart":
            case "drop":
              H = Gb;
              break;
            case "touchcancel":
            case "touchend":
            case "touchmove":
            case "touchstart":
              H = rx;
              break;
            case og:
            case sg:
            case ug:
              H = Yb;
              break;
            case cg:
              H = sx;
              break;
            case "scroll":
            case "scrollend":
              H = Ib;
              break;
            case "wheel":
              H = cx;
              break;
            case "copy":
            case "cut":
            case "paste":
              H = Xb;
              break;
            case "gotpointercapture":
            case "lostpointercapture":
            case "pointercancel":
            case "pointerdown":
            case "pointermove":
            case "pointerout":
            case "pointerover":
            case "pointerup":
              H = qp;
              break;
            case "submit":
              H = ax;
              break;
            case "toggle":
            case "beforetoggle":
              H = fx;
          }
          var ae = (t & 4) !== 0, _e = !ae && (e === "scroll" || e === "scrollend"), T = ae ? R !== null ? R + "Capture" : null : R;
          ae = [];
          for (var w = O, A; w !== null; ) {
            var B = w;
            if (A = B.stateNode, B = B.tag, B !== 5 && B !== 26 && B !== 27 || A === null || T === null || (B = kl(w, T), B != null && ae.push(
              mr(w, B, A)
            )), _e) break;
            w = w.return;
          }
          0 < ae.length && (R = new H(
            R,
            W,
            null,
            i,
            k
          ), V.push({ event: R, listeners: ae }));
        }
      }
      if ((t & 7) === 0) {
        e: {
          if (H = e === "mouseover" || e === "pointerover", R = e === "mouseout" || e === "pointerout", H && i !== gu && (W = i.relatedTarget || i.fromElement) && (na(W) || W[Oa]))
            break e;
          (R || H) && (W = k.window === k ? k : (H = k.ownerDocument) ? H.defaultView || H.parentWindow : window, R ? (H = i.relatedTarget || i.toElement, R = O, H = H ? na(H) : null, H !== null && (_e = f(H), ae = H.tag, H !== _e || ae !== 5 && ae !== 27 && ae !== 6) && (H = null)) : (R = null, H = O), R !== H && (ae = Vp, B = "onMouseLeave", T = "onMouseEnter", w = "mouse", (e === "pointerout" || e === "pointerover") && (ae = qp, B = "onPointerLeave", T = "onPointerEnter", w = "pointer"), _e = R == null ? W : Hl(R), A = H == null ? W : Hl(H), W = new ae(
            B,
            w + "leave",
            R,
            i,
            k
          ), W.target = _e, W.relatedTarget = A, B = null, na(k) === O && (ae = new ae(
            T,
            w + "enter",
            H,
            i,
            k
          ), ae.target = A, ae.relatedTarget = _e, B = ae), _e = B, ae = R && H ? K(
            R,
            H,
            vS
          ) : null, R !== null && Lh(
            V,
            W,
            R,
            ae,
            !1
          ), H !== null && _e !== null && Lh(
            V,
            _e,
            H,
            ae,
            !0
          )));
        }
        e: {
          if (R = O ? Hl(O) : window, H = R.nodeName && R.nodeName.toLowerCase(), H === "select" || H === "input" && R.type === "file")
            var ne = Zp;
          else if (Xp(R))
            if (Qp)
              ne = _x;
            else {
              ne = xx;
              var De = bx;
            }
          else
            H = R.nodeName, !H || H.toLowerCase() !== "input" || R.type !== "checkbox" && R.type !== "radio" ? O && pu(O.elementType) && (ne = Zp) : ne = Sx;
          if (ne && (ne = ne(e, O))) {
            Pp(
              V,
              ne,
              i,
              k
            );
            break e;
          }
          De && De(e, R, O);
        }
        switch (De = O ? Hl(O) : window, e) {
          case "focusin":
            (Xp(De) || De.contentEditable === "true") && (Ba = De, ju = O, Kl = null);
            break;
          case "focusout":
            Kl = ju = Ba = null;
            break;
          case "mousedown":
            Tu = !0;
            break;
          case "contextmenu":
          case "mouseup":
          case "dragend":
            Tu = !1, lg(V, i, k);
            break;
          case "selectionchange":
            if (Ex) break;
          case "keydown":
          case "keyup":
            lg(V, i, k);
        }
        var ce;
        if (Cu)
          e: {
            switch (e) {
              case "compositionstart":
                var ge = "onCompositionStart";
                break e;
              case "compositionend":
                ge = "onCompositionEnd";
                break e;
              case "compositionupdate":
                ge = "onCompositionUpdate";
                break e;
            }
            ge = void 0;
          }
        else
          La ? Yp(e, i) && (ge = "onCompositionEnd") : e === "keydown" && i.keyCode === 229 && (ge = "onCompositionStart");
        ge && (Gp && i.locale !== "ko" && (La || ge !== "onCompositionStart" ? ge === "onCompositionEnd" && La && (ce = Lp()) : (xi = k, vu = "value" in xi ? xi.value : xi.textContent, La = !0)), De = ls(O, ge), 0 < De.length && (ge = new Ip(
          ge,
          e,
          null,
          i,
          k
        ), V.push({ event: ge, listeners: De }), ce ? ge.data = ce : (ce = $p(i), ce !== null && (ge.data = ce)))), (ce = gx ? mx(e, i) : hx(e, i)) && (ge = ls(O, "onBeforeInput"), 0 < ge.length && (De = new Ip(
          "onBeforeInput",
          "beforeinput",
          null,
          i,
          k
        ), V.push({
          event: De,
          listeners: ge
        }), De.data = ce)), gS(
          V,
          e,
          O,
          i,
          k
        );
      }
      kh(V, t);
    });
  }
  function mr(e, t, i) {
    return {
      instance: e,
      listener: t,
      currentTarget: i
    };
  }
  function ls(e, t) {
    for (var i = t + "Capture", a = []; e !== null; ) {
      var r = e, u = r.stateNode;
      if (r = r.tag, r !== 5 && r !== 26 && r !== 27 || u === null || (r = kl(e, i), r != null && a.unshift(
        mr(e, r, u)
      ), r = kl(e, t), r != null && a.push(
        mr(e, r, u)
      )), e.tag === 3) return a;
      e = e.return;
    }
    return [];
  }
  function vS(e) {
    if (e === null) return null;
    do
      e = e.return;
    while (e && e.tag !== 5 && e.tag !== 27);
    return e || null;
  }
  function Lh(e, t, i, a, r) {
    for (var u = t._reactName, p = []; i !== null && i !== a; ) {
      var m = i, _ = m.alternate, O = m.stateNode;
      if (m = m.tag, _ !== null && _ === a) break;
      m !== 5 && m !== 26 && m !== 27 || O === null || (_ = O, r ? (O = kl(i, u), O != null && p.unshift(
        mr(i, O, _)
      )) : r || (O = kl(i, u), O != null && p.push(
        mr(i, O, _)
      ))), i = i.return;
    }
    p.length !== 0 && e.push({ event: t, listeners: p });
  }
  var bS = /\r\n?/g, xS = /\u0000|\uFFFD/g;
  function Bh(e) {
    return (typeof e == "string" ? e : "" + e).replace(bS, `
`).replace(xS, "");
  }
  function Vh(e, t) {
    return t = Bh(t), Bh(e) === t;
  }
  function Ke(e, t, i, a, r, u) {
    switch (i) {
      case "children":
        if (typeof a == "string")
          t === "body" || t === "textarea" && a === "" || Ha(e, a);
        else if (typeof a == "number" || typeof a == "bigint")
          t !== "body" && Ha(e, "" + a);
        else return;
        break;
      case "className":
        Qr(e, "class", a);
        break;
      case "tabIndex":
        Qr(e, "tabindex", a);
        break;
      case "dir":
      case "role":
      case "viewBox":
      case "width":
      case "height":
        Qr(e, i, a);
        break;
      case "style":
        Hp(e, a, u);
        return;
      case "data":
        if (t !== "object") {
          Qr(e, "data", a);
          break;
        }
      case "src":
      case "href":
        if (a === "" && (t !== "a" || i !== "href")) {
          e.removeAttribute(i);
          break;
        }
        if (a == null || typeof a == "function" || typeof a == "symbol" || typeof a == "boolean") {
          e.removeAttribute(i);
          break;
        }
        a = Jr(a), e.setAttribute(i, a);
        break;
      case "action":
      case "formAction":
        if (typeof a == "function") {
          e.setAttribute(
            i,
            "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')"
          );
          break;
        } else
          typeof u == "function" && (i === "formAction" ? (t !== "input" && Ke(e, t, "name", r.name, r, null), Ke(
            e,
            t,
            "formEncType",
            r.formEncType,
            r,
            null
          ), Ke(
            e,
            t,
            "formMethod",
            r.formMethod,
            r,
            null
          ), Ke(
            e,
            t,
            "formTarget",
            r.formTarget,
            r,
            null
          )) : (Ke(e, t, "encType", r.encType, r, null), Ke(e, t, "method", r.method, r, null), Ke(e, t, "target", r.target, r, null)));
        if (a == null || typeof a == "symbol" || typeof a == "boolean") {
          e.removeAttribute(i);
          break;
        }
        a = Jr(a), e.setAttribute(i, a);
        break;
      case "onClick":
        a != null && (e.onclick = On);
        return;
      case "onScroll":
        a != null && Oe("scroll", e);
        return;
      case "onScrollEnd":
        a != null && Oe("scrollend", e);
        return;
      case "dangerouslySetInnerHTML":
        if (a != null) {
          if (typeof a != "object" || !("__html" in a))
            throw Error(o(61));
          if (i = a.__html, i != null) {
            if (r.children != null) throw Error(o(60));
            (u != null ? u.__html : void 0) !== i && (e.innerHTML = i);
          }
        }
        break;
      case "multiple":
        e.multiple = a && typeof a != "function" && typeof a != "symbol";
        break;
      case "muted":
        e.muted = a && typeof a != "function" && typeof a != "symbol";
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
        if (a == null || typeof a == "function" || typeof a == "boolean" || typeof a == "symbol") {
          e.removeAttribute("xlink:href");
          break;
        }
        i = Jr(a), e.setAttributeNS(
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
        a != null && typeof a != "function" && typeof a != "symbol" ? e.setAttribute(i, a) : e.removeAttribute(i);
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
        a && typeof a != "function" && typeof a != "symbol" ? e.setAttribute(i, "") : e.removeAttribute(i);
        break;
      case "capture":
      case "download":
        a === !0 ? e.setAttribute(i, "") : a !== !1 && a != null && typeof a != "function" && typeof a != "symbol" ? e.setAttribute(i, a) : e.removeAttribute(i);
        break;
      case "cols":
      case "rows":
      case "size":
      case "span":
        a != null && typeof a != "function" && typeof a != "symbol" && !isNaN(a) && 1 <= a ? e.setAttribute(i, a) : e.removeAttribute(i);
        break;
      case "rowSpan":
      case "start":
        a == null || typeof a == "function" || typeof a == "symbol" || isNaN(a) ? e.removeAttribute(i) : e.setAttribute(i, a);
        break;
      case "popover":
        Oe("beforetoggle", e), Oe("toggle", e), Zr(e, "popover", a);
        break;
      case "xlinkActuate":
        $n(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:actuate",
          a
        );
        break;
      case "xlinkArcrole":
        $n(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:arcrole",
          a
        );
        break;
      case "xlinkRole":
        $n(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:role",
          a
        );
        break;
      case "xlinkShow":
        $n(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:show",
          a
        );
        break;
      case "xlinkTitle":
        $n(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:title",
          a
        );
        break;
      case "xlinkType":
        $n(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:type",
          a
        );
        break;
      case "xmlBase":
        $n(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:base",
          a
        );
        break;
      case "xmlLang":
        $n(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:lang",
          a
        );
        break;
      case "xmlSpace":
        $n(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:space",
          a
        );
        break;
      case "is":
        Zr(e, "is", a);
        break;
      case "innerText":
      case "textContent":
        return;
      default:
        if (!(2 < i.length) || i[0] !== "o" && i[0] !== "O" || i[1] !== "n" && i[1] !== "N")
          i = Bb.get(i) || i, Zr(e, i, a);
        else return;
    }
    Ue = !0;
  }
  function dd(e, t, i, a, r, u) {
    switch (i) {
      case "style":
        Hp(e, a, u);
        return;
      case "dangerouslySetInnerHTML":
        if (a != null) {
          if (typeof a != "object" || !("__html" in a))
            throw Error(o(61));
          if (i = a.__html, i != null) {
            if (r.children != null) throw Error(o(60));
            (u != null ? u.__html : void 0) !== i && (e.innerHTML = i);
          }
        }
        break;
      case "children":
        if (typeof a == "string") Ha(e, a);
        else if (typeof a == "number" || typeof a == "bigint")
          Ha(e, "" + a);
        else return;
        break;
      case "onScroll":
        a != null && Oe("scroll", e);
        return;
      case "onScrollEnd":
        a != null && Oe("scrollend", e);
        return;
      case "onClick":
        a != null && (e.onclick = On);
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
        if (!wp.hasOwnProperty(i))
          e: {
            if (i[0] === "o" && i[1] === "n" && (r = i.endsWith("Capture"), u = i.slice(2, r ? i.length - 7 : void 0), t = e[kt] || null, t = t != null ? t[i] : null, typeof t == "function" && e.removeEventListener(u, t, r), typeof a == "function")) {
              typeof t != "function" && t !== null && (i in e ? e[i] = null : e.hasAttribute(i) && e.removeAttribute(i)), e.addEventListener(u, a, r);
              break e;
            }
            Ue = !0, i in e ? e[i] = a : a === !0 ? e.setAttribute(i, "") : Zr(e, i, a);
          }
        return;
    }
    Ue = !0;
  }
  function zt(e, t, i) {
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
        Oe("error", e), Oe("load", e);
        var a = !1, r = !1, u;
        for (u in i)
          if (i.hasOwnProperty(u)) {
            var p = i[u];
            if (p != null)
              switch (u) {
                case "src":
                  a = !0;
                  break;
                case "srcSet":
                  r = !0;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  throw Error(o(137, t));
                default:
                  Ke(e, t, u, p, i, null);
              }
          }
        r && Ke(e, t, "srcSet", i.srcSet, i, null), a && Ke(e, t, "src", i.src, i, null);
        return;
      case "input":
        Oe("invalid", e);
        var m = u = p = r = null, _ = null, O = null;
        for (a in i)
          if (i.hasOwnProperty(a)) {
            var k = i[a];
            if (k != null)
              switch (a) {
                case "name":
                  r = k;
                  break;
                case "type":
                  p = k;
                  break;
                case "checked":
                  _ = k;
                  break;
                case "defaultChecked":
                  O = k;
                  break;
                case "value":
                  u = k;
                  break;
                case "defaultValue":
                  m = k;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  if (k != null)
                    throw Error(o(137, t));
                  break;
                default:
                  Ke(e, t, a, k, i, null);
              }
          }
        Np(
          e,
          u,
          m,
          _,
          O,
          p,
          r,
          !1
        );
        return;
      case "select":
        Oe("invalid", e), a = p = u = null;
        for (r in i)
          if (i.hasOwnProperty(r) && (m = i[r], m != null))
            switch (r) {
              case "value":
                u = m;
                break;
              case "defaultValue":
                p = m;
                break;
              case "multiple":
                a = m;
              default:
                Ke(e, t, r, m, i, null);
            }
        t = u, i = p, e.multiple = !!a, t != null ? Ma(e, !!a, t, !1) : i != null && Ma(e, !!a, i, !0);
        return;
      case "textarea":
        Oe("invalid", e), u = r = a = null;
        for (p in i)
          if (i.hasOwnProperty(p) && (m = i[p], m != null))
            switch (p) {
              case "value":
                a = m;
                break;
              case "defaultValue":
                r = m;
                break;
              case "children":
                u = m;
                break;
              case "dangerouslySetInnerHTML":
                if (m != null) throw Error(o(91));
                break;
              default:
                Ke(e, t, p, m, i, null);
            }
        Dp(e, a, r, u);
        return;
      case "option":
        for (_ in i)
          if (i.hasOwnProperty(_) && (a = i[_], a != null))
            switch (_) {
              case "selected":
                e.selected = a && typeof a != "function" && typeof a != "symbol";
                break;
              default:
                Ke(e, t, _, a, i, null);
            }
        return;
      case "dialog":
        Oe("beforetoggle", e), Oe("toggle", e), Oe("cancel", e), Oe("close", e);
        break;
      case "iframe":
      case "object":
        Oe("load", e);
        break;
      case "video":
      case "audio":
        for (a = 0; a < gr.length; a++)
          Oe(gr[a], e);
        break;
      case "image":
        Oe("error", e), Oe("load", e);
        break;
      case "details":
        Oe("toggle", e);
        break;
      case "embed":
      case "source":
      case "link":
        Oe("error", e), Oe("load", e);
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
          if (i.hasOwnProperty(O) && (a = i[O], a != null))
            switch (O) {
              case "children":
              case "dangerouslySetInnerHTML":
                throw Error(o(137, t));
              default:
                Ke(e, t, O, a, i, null);
            }
        return;
      default:
        if (pu(t)) {
          for (k in i)
            i.hasOwnProperty(k) && (a = i[k], a !== void 0 && dd(
              e,
              t,
              k,
              a,
              i,
              void 0
            ));
          return;
        }
    }
    for (m in i)
      i.hasOwnProperty(m) && (a = i[m], a != null && Ke(e, t, m, a, i, null));
  }
  var SS = {};
  function _S(e, t, i, a) {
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
        var r = null, u = null, p = null, m = null, _ = null, O = null, k = null;
        for (H in i) {
          var V = i[H];
          if (i.hasOwnProperty(H) && V != null)
            switch (H) {
              case "checked":
                break;
              case "value":
                break;
              case "defaultValue":
                _ = V;
              default:
                a.hasOwnProperty(H) || Ke(e, t, H, null, a, V);
            }
        }
        for (var R in a) {
          var H = a[R];
          if (V = i[R], a.hasOwnProperty(R) && (H != null || V != null))
            switch (R) {
              case "type":
                H !== V && (Ue = !0), u = H;
                break;
              case "name":
                H !== V && (Ue = !0), r = H;
                break;
              case "checked":
                H !== V && (Ue = !0), O = H;
                break;
              case "defaultChecked":
                H !== V && (Ue = !0), k = H;
                break;
              case "value":
                H !== V && (Ue = !0), p = H;
                break;
              case "defaultValue":
                H !== V && (Ue = !0), m = H;
                break;
              case "children":
              case "dangerouslySetInnerHTML":
                if (H != null)
                  throw Error(o(137, t));
                break;
              default:
                H !== V && Ke(
                  e,
                  t,
                  R,
                  H,
                  a,
                  V
                );
            }
        }
        du(
          e,
          p,
          m,
          _,
          O,
          k,
          u,
          r
        );
        return;
      case "select":
        H = p = m = R = null;
        for (u in i)
          if (_ = i[u], i.hasOwnProperty(u) && _ != null)
            switch (u) {
              case "value":
                break;
              case "multiple":
                H = _;
              default:
                a.hasOwnProperty(u) || Ke(
                  e,
                  t,
                  u,
                  null,
                  a,
                  _
                );
            }
        for (r in a)
          if (u = a[r], _ = i[r], a.hasOwnProperty(r) && (u != null || _ != null))
            switch (r) {
              case "value":
                u !== _ && (Ue = !0), R = u;
                break;
              case "defaultValue":
                u !== _ && (Ue = !0), m = u;
                break;
              case "multiple":
                u !== _ && (Ue = !0), p = u;
              default:
                u !== _ && Ke(
                  e,
                  t,
                  r,
                  u,
                  a,
                  _
                );
            }
        t = m, i = p, a = H, R != null ? Ma(e, !!i, R, !1) : !!a != !!i && (t != null ? Ma(e, !!i, t, !0) : Ma(e, !!i, i ? [] : "", !1));
        return;
      case "textarea":
        H = R = null;
        for (m in i)
          if (r = i[m], i.hasOwnProperty(m) && r != null && !a.hasOwnProperty(m))
            switch (m) {
              case "value":
                break;
              case "children":
                break;
              default:
                Ke(e, t, m, null, a, r);
            }
        for (p in a)
          if (r = a[p], u = i[p], a.hasOwnProperty(p) && (r != null || u != null))
            switch (p) {
              case "value":
                r !== u && (Ue = !0), R = r;
                break;
              case "defaultValue":
                r !== u && (Ue = !0), H = r;
                break;
              case "children":
                break;
              case "dangerouslySetInnerHTML":
                if (r != null) throw Error(o(91));
                break;
              default:
                r !== u && Ke(e, t, p, r, a, u);
            }
        Ap(e, R, H);
        return;
      case "option":
        for (var W in i)
          if (R = i[W], i.hasOwnProperty(W) && R != null && !a.hasOwnProperty(W))
            switch (W) {
              case "selected":
                e.selected = !1;
                break;
              default:
                Ke(
                  e,
                  t,
                  W,
                  null,
                  a,
                  R
                );
            }
        for (_ in a)
          if (R = a[_], H = i[_], a.hasOwnProperty(_) && R !== H && (R != null || H != null))
            switch (_) {
              case "selected":
                R !== H && (Ue = !0), e.selected = R && typeof R != "function" && typeof R != "symbol";
                break;
              default:
                Ke(
                  e,
                  t,
                  _,
                  R,
                  a,
                  H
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
        for (var ae in i)
          R = i[ae], i.hasOwnProperty(ae) && R != null && !a.hasOwnProperty(ae) && Ke(e, t, ae, null, a, R);
        for (O in a)
          if (R = a[O], H = i[O], a.hasOwnProperty(O) && R !== H && (R != null || H != null))
            switch (O) {
              case "children":
              case "dangerouslySetInnerHTML":
                if (R != null)
                  throw Error(o(137, t));
                break;
              default:
                Ke(
                  e,
                  t,
                  O,
                  R,
                  a,
                  H
                );
            }
        return;
      default:
        if (pu(t)) {
          for (var _e in i)
            R = i[_e], i.hasOwnProperty(_e) && R !== void 0 && !a.hasOwnProperty(_e) && dd(
              e,
              t,
              _e,
              void 0,
              a,
              R
            );
          for (k in a)
            R = a[k], H = i[k], !a.hasOwnProperty(k) || R === H || R === void 0 && H === void 0 || dd(
              e,
              t,
              k,
              R,
              a,
              H
            );
          return;
        }
    }
    for (var T in i)
      R = i[T], i.hasOwnProperty(T) && R != null && !a.hasOwnProperty(T) && Ke(e, t, T, null, a, R);
    for (V in a)
      R = a[V], H = i[V], !a.hasOwnProperty(V) || R === H || R == null && H == null || Ke(e, t, V, R, a, H);
  }
  function Ih(e) {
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
  function CS() {
    if (typeof performance.getEntriesByType == "function") {
      for (var e = 0, t = 0, i = performance.getEntriesByType("resource"), a = 0; a < i.length; a++) {
        var r = i[a], u = r.transferSize, p = r.initiatorType, m = r.duration;
        if (u && m && Ih(p)) {
          for (p = 0, m = r.responseEnd, a += 1; a < i.length; a++) {
            var _ = i[a], O = _.startTime;
            if (O > m) break;
            var k = _.transferSize, V = _.initiatorType;
            k && Ih(V) && (_ = _.responseEnd, p += k * (_ < m ? 1 : (m - O) / (_ - O)));
          }
          if (--a, t += 8 * (u + p) / (r.duration / 1e3), e++, 10 < e) break;
        }
      }
      if (0 < e) return t / e / 1e6;
    }
    return navigator.connection && (e = navigator.connection.downlink, typeof e == "number") ? e : 5;
  }
  var fd = null, pd = null;
  function hr(e) {
    return e.nodeType === 9 ? e : e.ownerDocument;
  }
  function qh(e) {
    switch (e) {
      case "http://www.w3.org/2000/svg":
        return 1;
      case "http://www.w3.org/1998/Math/MathML":
        return 2;
      default:
        return 0;
    }
  }
  function Gh(e, t) {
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
  function Kh(e, t, i, a) {
    return i = hr(
      i
    ).createElement(e), i[St] = a, i[kt] = t, zt(i, e, t), gt(i), i;
  }
  function gd(e, t) {
    return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.children == "bigint" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
  }
  var md = null;
  function ES() {
    var e = window.event;
    return e && e.type === "popstate" ? e === md ? !1 : (md = e, !0) : (md = null, !1);
  }
  var hd = typeof setTimeout == "function" ? setTimeout : void 0, wS = typeof clearTimeout == "function" ? clearTimeout : void 0, Fh = typeof Promise == "function" ? Promise : void 0, Yh = typeof requestAnimationFrame == "function" ? requestAnimationFrame : hd, zS = typeof queueMicrotask == "function" ? queueMicrotask : typeof Fh < "u" ? function(e) {
    return Fh.resolve(null).then(e).catch(RS);
  } : hd;
  function RS(e) {
    setTimeout(function() {
      throw e;
    });
  }
  function Vi(e) {
    return e === "head";
  }
  function $h(e, t) {
    var i = t, a = 0;
    do {
      var r = i.nextSibling;
      if (e.removeChild(i), r && r.nodeType === 8)
        if (i = r.data, i === "/$" || i === "/&") {
          if (a === 0) {
            e.removeChild(r), vl(t);
            return;
          }
          a--;
        } else if (i === "$" || i === "$?" || i === "$~" || i === "$!" || i === "&")
          a++;
        else if (i === "html")
          Ed(
            e.ownerDocument.documentElement
          );
        else if (i === "head") {
          i = e.ownerDocument.head, Ed(i);
          for (var u = i.firstChild; u; ) {
            var p = u.nextSibling, m = u.nodeName;
            u[Ml] || m === "SCRIPT" || m === "STYLE" || m === "LINK" && u.rel.toLowerCase() === "stylesheet" || i.removeChild(u), u = p;
          }
        } else
          i === "body" && Ed(e.ownerDocument.body);
      i = r;
    } while (i);
    vl(t);
  }
  function Xh(e, t) {
    var i = e;
    e = 0;
    do {
      var a = i.nextSibling;
      if (i.nodeType === 1 ? t ? (i._stashedDisplay = i.style.display, i.style.display = "none") : (i.style.display = i._stashedDisplay || "", i.getAttribute("style") === "" && i.removeAttribute("style")) : i.nodeType === 3 && (t ? (i._stashedText = i.nodeValue, i.nodeValue = "") : i.nodeValue = i._stashedText || ""), a && a.nodeType === 8)
        if (i = a.data, i === "/$") {
          if (e === 0) break;
          e--;
        } else
          i !== "$" && i !== "$?" && i !== "$~" && i !== "$!" || e++;
      i = a;
    } while (i);
  }
  function Ph(e, t, i) {
    if (t = CSS.escape(t) !== t ? "r-" + btoa(t).replace(/=/g, "") : t, e.style.viewTransitionName = t, i != null && (e.style.viewTransitionClass = i), i = getComputedStyle(e), i.display === "inline") {
      if (t = e.getClientRects(), t.length === 1) var a = 1;
      else
        for (var r = a = 0; r < t.length; r++) {
          var u = t[r];
          0 < u.width && 0 < u.height && a++;
        }
      a === 1 && (e = e.style, e.display = t.length === 1 ? "inline-block" : "block", e.marginTop = "-" + i.paddingTop, e.marginBottom = "-" + i.paddingBottom);
    }
  }
  function Zh(e, t) {
    e = e.style, t = t.style;
    var i = t != null ? t.hasOwnProperty("viewTransitionName") ? t.viewTransitionName : t.hasOwnProperty("view-transition-name") ? t["view-transition-name"] : null : null;
    e.viewTransitionName = i == null || typeof i == "boolean" ? "" : ("" + i).trim(), i = t != null ? t.hasOwnProperty("viewTransitionClass") ? t.viewTransitionClass : t.hasOwnProperty("view-transition-class") ? t["view-transition-class"] : null : null, e.viewTransitionClass = i == null || typeof i == "boolean" ? "" : ("" + i).trim(), e.display === "inline-block" && (t == null ? e.display = e.margin = "" : (i = t.display, e.display = i == null || typeof i == "boolean" ? "" : i, i = t.margin, i != null ? e.margin = i : (i = t.hasOwnProperty("marginTop") ? t.marginTop : t["margin-top"], e.marginTop = i == null || typeof i == "boolean" ? "" : i, t = t.hasOwnProperty("marginBottom") ? t.marginBottom : t["margin-bottom"], e.marginBottom = t == null || typeof t == "boolean" ? "" : t)));
  }
  function jS(e, t, i) {
    return i = i.ownerDocument.defaultView, {
      rect: e,
      abs: t.position === "absolute" || t.position === "fixed",
      clip: t.clipPath !== "none" || t.overflow !== "visible" || t.filter !== "none" || t.mask !== "none" || t.mask !== "none" || t.borderRadius !== "0px",
      view: 0 <= e.bottom && 0 <= e.right && e.top <= i.innerHeight && e.left <= i.innerWidth
    };
  }
  function yd(e) {
    var t = e.getBoundingClientRect(), i = getComputedStyle(e);
    return jS(t, i, e);
  }
  function TS(e) {
    return e.documentElement.clientHeight;
  }
  function OS(e) {
    this.addEventListener("load", e), this.addEventListener("error", e);
  }
  function NS(e, t, i, a, r, u, p, m, _) {
    var O = t.nodeType === 9 ? t : t.ownerDocument;
    try {
      var k = O.startViewTransition({
        update: function() {
          var R = O.defaultView, H = R.navigation && R.navigation.transition, W = O.fonts.status;
          a();
          var ae = [];
          if (W === "loaded" && (TS(O), O.fonts.status === "loading" && ae.push(O.fonts.ready)), W = ae.length, e !== null)
            for (var _e = e.suspenseyImages, T = 0, w = 0; w < _e.length; w++) {
              var A = _e[w];
              if (!A.complete) {
                var B = A.getBoundingClientRect();
                if (0 < B.bottom && 0 < B.right && B.top < R.innerHeight && B.left < R.innerWidth) {
                  if (T += yy(A), T > ss) {
                    ae.length = W;
                    break;
                  }
                  A = new Promise(
                    OS.bind(A)
                  ), ae.push(A);
                }
              }
            }
          if (0 < ae.length)
            return R = Promise.race([
              Promise.all(ae),
              new Promise(function(ne) {
                return setTimeout(ne, 500);
              })
            ]).then(r, r), (H ? Promise.allSettled([H.finished, R]) : R).then(u, u);
          if (r(), H)
            return H.finished.then(
              u,
              u
            );
          u();
        },
        types: i
      });
      O.__reactViewTransition = k;
      var V = [];
      return k.ready.then(
        function() {
          for (var R = O.documentElement.getAnimations({
            subtree: !0
          }), H = 0; H < R.length; H++) {
            var W = R[H], ae = W.effect, _e = ae.pseudoElement;
            if (_e != null && _e.startsWith("::view-transition")) {
              V.push(W), W = ae.getKeyframes();
              for (var T = _e = void 0, w = !0, A = 0; A < W.length; A++) {
                var B = W[A], ne = B.width;
                if (_e === void 0) _e = ne;
                else if (_e !== ne) {
                  w = !1;
                  break;
                }
                if (ne = B.height, T === void 0) T = ne;
                else if (T !== ne) {
                  w = !1;
                  break;
                }
                delete B.width, delete B.height, B.transform === "none" && delete B.transform;
              }
              w && _e !== void 0 && T !== void 0 && (ae.setKeyframes(W), w = getComputedStyle(
                ae.target,
                ae.pseudoElement
              ), w.width !== _e || w.height !== T) && (w = W[0], w.width = _e, w.height = T, w = W[W.length - 1], w.width = _e, w.height = T, ae.setKeyframes(W));
            }
          }
          p();
        },
        function(R) {
          O.__reactViewTransition === k && (O.__reactViewTransition = null);
          try {
            if (typeof R == "object" && R !== null)
              switch (R.name) {
                case "InvalidStateError":
                  (R.message === "View transition was skipped because document visibility state is hidden." || R.message === "Skipping view transition because document visibility state has become hidden." || R.message === "Skipping view transition because viewport size changed." || R.message === "Transition was aborted because of invalid state") && (R = null);
              }
            R !== null && _(R);
          } finally {
            a(), r(), p();
          }
        }
      ), k.finished.finally(function() {
        for (var R = 0; R < V.length; R++)
          V[R].cancel();
        O.__reactViewTransition === k && (O.__reactViewTransition = null), m();
      }), k;
    } catch {
      return a(), r(), p(), null;
    }
  }
  function Ca(e, t) {
    this._scope = document.documentElement, this._selector = "::view-transition-" + e + "(" + t + ")";
  }
  Ca.prototype.animate = function(e, t) {
    return t = typeof t == "number" ? { duration: t } : I({}, t), t.pseudoElement = this._selector, this._scope.animate(e, t);
  }, Ca.prototype.getAnimations = function() {
    for (var e = this._scope, t = this._selector, i = e.getAnimations({ subtree: !0 }), a = [], r = 0; r < i.length; r++) {
      var u = i[r].effect;
      u !== null && u.target === e && u.pseudoElement === t && a.push(i[r]);
    }
    return a;
  }, Ca.prototype.getComputedStyle = function() {
    return getComputedStyle(this._scope, this._selector);
  };
  function Qh(e) {
    return {
      name: e,
      group: new Ca("group", e),
      imagePair: new Ca("image-pair", e),
      old: new Ca("old", e),
      new: new Ca("new", e)
    };
  }
  function tn(e) {
    this._fragmentFiber = e, this._observers = this._eventListeners = null;
  }
  tn.prototype.addEventListener = function(e, t, i) {
    var a = null, r = null;
    if (!(i != null && typeof i != "boolean" && (a = i.signal || null, a !== null && a.aborted))) {
      this._eventListeners === null && (this._eventListeners = []);
      var u = this._eventListeners;
      if (Wh(u, e, t, i) === -1) {
        var p = this, m = t;
        i != null && typeof i != "boolean" && i.once === !0 && (m = function(_) {
          p.removeEventListener(
            e,
            t,
            i
          ), typeof t == "function" ? t.call(this, _) : t.handleEvent(_);
        }), a !== null && (r = p.removeEventListener.bind(
          p,
          e,
          t,
          i
        ), a.addEventListener("abort", r, { once: !0 }), r = a.removeEventListener.bind(a, "abort", r)), a = fl(i), u.push({
          type: e,
          listener: t,
          optionsOrUseCapture: i,
          attachedListener: m,
          cleanup: r
        }), y(
          this._fragmentFiber.child,
          !1,
          AS,
          e,
          m,
          a
        );
      }
      this._eventListeners = u;
    }
  };
  function AS(e, t, i, a) {
    return U(e).addEventListener(
      t,
      i,
      a
    ), !1;
  }
  tn.prototype.removeEventListener = function(e, t, i) {
    var a = this._eventListeners;
    if (a !== null && (t = Wh(
      a,
      e,
      t,
      i
    ), t !== -1)) {
      var r = a[t];
      i = r.attachedListener;
      var u = r.cleanup;
      r = fl(r.optionsOrUseCapture), y(
        this._fragmentFiber.child,
        !1,
        DS,
        e,
        i,
        r
      ), a.splice(t, 1), u !== null && u();
    }
  };
  function DS(e, t, i, a) {
    return U(e).removeEventListener(
      t,
      i,
      a
    ), !1;
  }
  function fl(e) {
    return e != null && typeof e != "boolean" && (e.once === !0 || e.signal instanceof AbortSignal) ? { capture: e.capture, passive: e.passive } : e;
  }
  function Jh(e) {
    return e == null ? "c=0" : typeof e == "boolean" ? "c=" + (e ? "1" : "0") : "c=" + (e.capture ? "1" : "0");
  }
  function Wh(e, t, i, a) {
    if (e.length === 0) return -1;
    a = Jh(a);
    for (var r = 0; r < e.length; r++) {
      var u = e[r];
      if (u.type === t && u.listener === i && Jh(u.optionsOrUseCapture) === a)
        return r;
    }
    return -1;
  }
  tn.prototype.dispatchEvent = function(e) {
    var t = E(
      this._fragmentFiber
    );
    if (t === null) return !0;
    t = U(t);
    var i = this._eventListeners;
    if (i !== null && 0 < i.length || !e.bubbles) {
      var a = t.nodeType === 9 ? t.createComment("") : document.createTextNode("");
      if (i)
        for (var r = 0; r < i.length; r++) {
          var u = i[r];
          a.addEventListener(
            u.type,
            u.attachedListener,
            fl(u.optionsOrUseCapture)
          );
        }
      if (t.appendChild(a), e = a.dispatchEvent(e), i)
        for (r = 0; r < i.length; r++)
          u = i[r], a.removeEventListener(
            u.type,
            u.attachedListener,
            fl(u.optionsOrUseCapture)
          );
      return t.removeChild(a), e;
    }
    return t.dispatchEvent(e);
  }, tn.prototype.focus = function(e) {
    y(
      this._fragmentFiber.child,
      !0,
      ey,
      e,
      void 0,
      void 0
    );
  };
  function ey(e, t) {
    return e.tag === 6 ? !1 : (e = U(e), FS(e, t));
  }
  tn.prototype.focusLast = function(e) {
    var t = [];
    y(
      this._fragmentFiber.child,
      !0,
      vd,
      t,
      void 0,
      void 0
    );
    for (var i = t.length - 1; 0 <= i && !ey(t[i], e); i--) ;
  };
  function vd(e, t) {
    return t.push(e), !1;
  }
  tn.prototype.blur = function() {
    var e = E(
      this._fragmentFiber
    );
    e !== null && (e = U(e), e = hr(e).activeElement, e !== null && y(
      this._fragmentFiber.child,
      !1,
      MS,
      e,
      void 0,
      void 0
    ));
  };
  function MS(e, t) {
    return e.tag === 6 ? !1 : (e = U(e), e === t || e.contains(t) ? (t.blur(), !0) : !1);
  }
  tn.prototype.observeUsing = function(e) {
    this._observers === null && (this._observers = /* @__PURE__ */ new Set()), this._observers.add(e), y(
      this._fragmentFiber.child,
      !1,
      HS,
      e,
      void 0,
      void 0
    );
  };
  function HS(e, t) {
    return e.tag === 6 || (e = U(e), t.observe(e)), !1;
  }
  tn.prototype.unobserveUsing = function(e) {
    var t = this._observers;
    if (t !== null && t.has(e)) {
      t.delete(e), y(
        this._fragmentFiber.child,
        !1,
        kS,
        e,
        void 0,
        void 0
      );
      for (var i = t = 0; i < _n.length; i++) {
        var a = _n[i];
        a.fragmentInstance === this && a.observer === e ? e.unobserve(a.instance) : _n[t++] = a;
      }
      _n.length = t;
    }
  };
  function kS(e, t) {
    return e.tag === 6 || (e = U(e), t.unobserve(e)), !1;
  }
  var _n = [], bd = !1;
  function US(e, t, i) {
    _n.push({
      fragmentInstance: e,
      observer: t,
      instance: i
    }), bd || (bd = !0, YS(function() {
      bd = !1;
      var a = _n;
      _n = [];
      for (var r = 0; r < a.length; r++) {
        var u = a[r];
        u.observer.unobserve(u.instance);
      }
    }));
  }
  tn.prototype.getClientRects = function() {
    var e = [];
    return y(
      this._fragmentFiber.child,
      !1,
      LS,
      e,
      void 0,
      void 0
    ), e;
  };
  function LS(e, t) {
    if (e.tag === 6) {
      e = e.stateNode;
      var i = e.ownerDocument.createRange();
      i.selectNodeContents(e), t.push.apply(t, i.getClientRects());
    } else
      e = U(e), t.push.apply(t, e.getClientRects());
    return !1;
  }
  tn.prototype.getRootNode = function(e) {
    var t = E(
      this._fragmentFiber
    );
    return t === null ? this : U(t).getRootNode(e);
  }, tn.prototype.compareDocumentPosition = function(e) {
    var t = E(
      this._fragmentFiber
    );
    if (t === null) return Node.DOCUMENT_POSITION_DISCONNECTED;
    var i = [];
    y(
      this._fragmentFiber.child,
      !1,
      vd,
      i,
      void 0,
      void 0
    );
    var a = U(t);
    if (i.length === 0) {
      if (i = a, j(this._fragmentFiber)) {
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
      var r = a = i.compareDocumentPosition(e);
      return i === e ? r = Node.DOCUMENT_POSITION_CONTAINS : a & Node.DOCUMENT_POSITION_CONTAINED_BY && (i = D(t)[1], i === null ? r = Node.DOCUMENT_POSITION_PRECEDING : (e = U(i).compareDocumentPosition(
        e
      ), r = e === 0 || e & Node.DOCUMENT_POSITION_FOLLOWING ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING)), r |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
    }
    t = U(i[0]), r = U(i[i.length - 1]);
    var u = j(this._fragmentFiber) ? t.parentElement : a;
    if (u == null)
      return Node.DOCUMENT_POSITION_DISCONNECTED;
    a = u.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_CONTAINED_BY, u = u.compareDocumentPosition(r) & Node.DOCUMENT_POSITION_CONTAINED_BY;
    var p = t.compareDocumentPosition(e), m = r.compareDocumentPosition(e), _ = p & Node.DOCUMENT_POSITION_CONTAINED_BY || m & Node.DOCUMENT_POSITION_CONTAINED_BY;
    return m = a && u && p & Node.DOCUMENT_POSITION_FOLLOWING && m & Node.DOCUMENT_POSITION_PRECEDING, t = a && t === e || u && r === e || _ || m ? Node.DOCUMENT_POSITION_CONTAINED_BY : !a && t === e || !u && r === e ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : p, t & Node.DOCUMENT_POSITION_DISCONNECTED || t & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || BS(
      t,
      this._fragmentFiber,
      i[0],
      i[i.length - 1],
      e
    ) ? t : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
  };
  function BS(e, t, i, a, r) {
    var u = na(r);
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
        return u = r.ownerDocument, r === u || r === u.documentElement || r === u.body;
      e: {
        for (u = t, t = E(t); u !== null; ) {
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
    return e & Node.DOCUMENT_POSITION_PRECEDING ? ((t = !!u) && !(t = u === i) && (t = K(
      i,
      u,
      N
    ), t === null ? t = !1 : (y(
      t,
      !0,
      G,
      u,
      i
    ), u = M, M = null, t = u !== null)), t) : e & Node.DOCUMENT_POSITION_FOLLOWING ? ((t = !!u) && !(t = u === a) && (t = K(
      a,
      u,
      N
    ), t === null ? t = !1 : (y(
      t,
      !0,
      te,
      u,
      a
    ), u = M, F = M = null, t = u !== null)), t) : !1;
  }
  function ty(e, t) {
    var i = e.ownerDocument.createRange();
    i.selectNodeContents(e), e = i.getBoundingClientRect(), window.scrollTo(
      window.scrollX + e.left,
      t ? window.scrollY + e.top : window.scrollY + e.bottom - window.innerHeight
    );
  }
  tn.prototype.scrollIntoView = function(e) {
    if (typeof e == "object") throw Error(o(566));
    var t = [];
    y(
      this._fragmentFiber.child,
      !1,
      vd,
      t,
      void 0,
      void 0
    );
    var i = e !== !1;
    if (t.length === 0) {
      var a = D(
        this._fragmentFiber
      );
      if (a = i ? a[1] || a[0] || E(this._fragmentFiber) : a[0] || a[1], a === null) return;
      if (a.tag === 6) {
        e = U(a), ty(e, i);
        return;
      }
      if (a = U(a), a.nodeType !== 9) {
        if (a.nodeType === 11) {
          i = "host" in a ? a.host : null, i !== null && i.scrollIntoView(e);
          return;
        }
        a.scrollIntoView(e);
      }
    }
    for (a = i ? t.length - 1 : 0; a !== (i ? -1 : t.length); ) {
      var r = t[a];
      r.tag === 6 ? (r = U(r), ty(r, i)) : U(r).scrollIntoView(e), a += i ? -1 : 1;
    }
  };
  function VS(e, t) {
    return e = U(e), ny(e, t), !1;
  }
  function ny(e, t) {
    e.reactFragments == null && (e.reactFragments = /* @__PURE__ */ new Set()), e.reactFragments.add(t);
  }
  function iy(e, t) {
    var i = t._eventListeners;
    if (i !== null)
      for (var a = 0; a < i.length; a++) {
        var r = i[a];
        e.addEventListener(
          r.type,
          r.attachedListener,
          fl(r.optionsOrUseCapture)
        );
      }
    e.nodeType !== 3 && (i = t._observers, i !== null && i.forEach(function(u) {
      for (var p = 0, m = 0; m < _n.length; m++) {
        var _ = _n[m];
        (_.fragmentInstance !== t || _.observer !== u || _.instance !== e) && (_n[p++] = _);
      }
      _n.length = p, u.observe(e);
    }), ny(e, t));
  }
  function IS(e, t) {
    var i = t._eventListeners;
    if (i !== null)
      for (var a = 0; a < i.length; a++) {
        var r = i[a];
        e.removeEventListener(
          r.type,
          r.attachedListener,
          fl(r.optionsOrUseCapture)
        );
      }
    e.nodeType !== 3 && (i = t._observers, i !== null && i.forEach(function(u) {
      typeof u.rootMargin == "string" ? US(
        t,
        u,
        e
      ) : u.unobserve(e);
    }), e.reactFragments != null && e.reactFragments.delete(t));
  }
  function xd(e) {
    var t = e.firstChild;
    for (t && t.nodeType === 10 && (t = t.nextSibling); t; ) {
      var i = t;
      switch (t = t.nextSibling, i.nodeName) {
        case "HTML":
        case "HEAD":
        case "BODY":
          xd(i), Pr(i);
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
  function qS(e, t, i, a) {
    for (; e.nodeType === 1; ) {
      var r = i;
      if (e.nodeName.toLowerCase() !== t.toLowerCase()) {
        if (!a && (e.nodeName !== "INPUT" || e.type !== "hidden"))
          break;
      } else if (a) {
        if (!e[Ml])
          switch (t) {
            case "meta":
              if (!e.hasAttribute("itemprop")) break;
              return e;
            case "link":
              if (u = e.getAttribute("rel"), u === "stylesheet" && e.hasAttribute("data-precedence"))
                break;
              if (u !== r.rel || e.getAttribute("href") !== (r.href == null || r.href === "" ? null : r.href) || e.getAttribute("crossorigin") !== (r.crossOrigin == null ? null : r.crossOrigin) || e.getAttribute("title") !== (r.title == null ? null : r.title))
                break;
              return e;
            case "style":
              if (e.hasAttribute("data-precedence")) break;
              return e;
            case "script":
              if (u = e.getAttribute("src"), (u !== (r.src == null ? null : r.src) || e.getAttribute("type") !== (r.type == null ? null : r.type) || e.getAttribute("crossorigin") !== (r.crossOrigin == null ? null : r.crossOrigin)) && u && e.hasAttribute("async") && !e.hasAttribute("itemprop"))
                break;
              return e;
            default:
              return e;
          }
      } else if (t === "input" && e.type === "hidden") {
        var u = r.name == null ? null : "" + r.name;
        if (r.type === "hidden" && e.getAttribute("name") === u)
          return e;
      } else return e;
      if (e = pn(e.nextSibling), e === null) break;
    }
    return null;
  }
  function GS(e, t, i) {
    if (t === "") return null;
    for (; e.nodeType !== 3; )
      if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !i || (e = pn(e.nextSibling), e === null)) return null;
    return e;
  }
  function ay(e, t) {
    for (; e.nodeType !== 8; )
      if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !t || (e = pn(e.nextSibling), e === null)) return null;
    return e;
  }
  function Sd(e) {
    return e.data === "$?" || e.data === "$~";
  }
  function _d(e) {
    return e.data === "$!" || e.data === "$?" && e.ownerDocument.readyState !== "loading";
  }
  function KS(e, t) {
    var i = e.ownerDocument;
    if (e.data === "$~") e._reactRetry = t;
    else if (e.data !== "$?" || i.readyState !== "loading")
      t();
    else {
      var a = function() {
        t(), i.removeEventListener("DOMContentLoaded", a);
      };
      i.addEventListener("DOMContentLoaded", a), e._reactRetry = a;
    }
  }
  function pn(e) {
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
  var Cd = null;
  function ly(e) {
    e = e.nextSibling;
    for (var t = 0; e; ) {
      if (e.nodeType === 8) {
        var i = e.data;
        if (i === "/$" || i === "/&") {
          if (t === 0)
            return pn(e.nextSibling);
          t--;
        } else
          i !== "$" && i !== "$!" && i !== "$?" && i !== "$~" && i !== "&" || t++;
      }
      e = e.nextSibling;
    }
    return null;
  }
  function ry(e) {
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
  function FS(e, t) {
    function i() {
      a = !0;
    }
    if (e.ownerDocument.activeElement === e) return !0;
    var a = !1;
    try {
      e.ownerDocument.addEventListener("focus", i, !0), (e.focus || HTMLElement.prototype.focus).call(e, t);
    } finally {
      e.ownerDocument.removeEventListener("focus", i, !0);
    }
    return a;
  }
  function YS(e) {
    Yh(function() {
      Yh(function(t) {
        return e(t);
      });
    });
  }
  function oy(e, t, i) {
    switch (t = hr(i), e) {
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
  function sy(e, t, i) {
    for (var a in i) {
      var r = i[a];
      i.hasOwnProperty(a) && r != null && Ke(e, t, a, null, SS, r);
    }
    i.dangerouslySetInnerHTML != null && (e.textContent = ""), e.onclick === On && (e.onclick = null), Pr(e);
  }
  function Ed(e) {
    for (var t = e.attributes; t.length; )
      e.removeAttributeNode(t[0]);
    Pr(e);
  }
  var gn = /* @__PURE__ */ new Map(), uy = /* @__PURE__ */ new Set();
  function yr(e) {
    if (typeof e.getRootNode == "function") {
      var t = e.getRootNode();
      if (t.nodeType === 9 || t.nodeType === 11) return t;
    }
    return e.nodeType === 9 ? e : e.ownerDocument;
  }
  var ri = de.d;
  de.d = {
    f: $S,
    r: XS,
    D: PS,
    C: ZS,
    L: QS,
    m: JS,
    X: e1,
    S: WS,
    M: t1
  };
  function $S() {
    var e = ri.f(), t = Wo();
    return e || t;
  }
  function XS(e) {
    var t = Na(e);
    t !== null && t.tag === 5 && t.type === "form" ? dm(t) : ri.r(e);
  }
  var pl = typeof document > "u" ? null : document;
  function cy(e, t, i) {
    var a = pl;
    if (a && typeof t == "string" && t) {
      var r = rn(t);
      r = 'link[rel="' + e + '"][href="' + r + '"]', typeof i == "string" && (r += '[crossorigin="' + i + '"]'), uy.has(r) || (uy.add(r), e = { rel: e, crossOrigin: i, href: t }, a.querySelector(r) === null && (t = a.createElement("link"), zt(t, "link", e), gt(t), a.head.appendChild(t)));
    }
  }
  function PS(e) {
    ri.D(e), cy("dns-prefetch", e, null);
  }
  function ZS(e, t) {
    ri.C(e, t), cy("preconnect", e, t);
  }
  function QS(e, t, i) {
    ri.L(e, t, i);
    var a = pl;
    if (a && e && t) {
      var r = 'link[rel="preload"][as="' + rn(t) + '"]';
      t === "image" && i && i.imageSrcSet ? (r += '[imagesrcset="' + rn(
        i.imageSrcSet
      ) + '"]', typeof i.imageSizes == "string" && (r += '[imagesizes="' + rn(
        i.imageSizes
      ) + '"]')) : r += '[href="' + rn(e) + '"]';
      var u = r;
      switch (t) {
        case "style":
          u = gl(e);
          break;
        case "script":
          u = ml(e);
      }
      if (!(gn.has(u) || (e = I(
        {
          rel: "preload",
          href: t === "image" && i && i.imageSrcSet ? void 0 : e,
          as: t
        },
        i
      ), gn.set(u, e), a.querySelector(r) !== null || t === "style" && a.querySelector(vr(u)) || t === "script" && a.querySelector(br(u))))) {
        var p = a.createElement("link");
        zt(p, "link", e), t === "style" && (p[Xr] = !0, p.onload = p.onerror = function() {
          Cp(p);
        }), gt(p), a.head.appendChild(p);
      }
    }
  }
  function JS(e, t) {
    ri.m(e, t);
    var i = pl;
    if (i && e) {
      var a = t && typeof t.as == "string" ? t.as : "script", r = 'link[rel="modulepreload"][as="' + rn(a) + '"][href="' + rn(e) + '"]', u = r;
      switch (a) {
        case "audioworklet":
        case "paintworklet":
        case "serviceworker":
        case "sharedworker":
        case "worker":
        case "script":
          u = ml(e);
      }
      if (!gn.has(u) && (e = I({ rel: "modulepreload", href: e }, t), gn.set(u, e), i.querySelector(r) === null)) {
        switch (a) {
          case "audioworklet":
          case "paintworklet":
          case "serviceworker":
          case "sharedworker":
          case "worker":
          case "script":
            if (i.querySelector(br(u)))
              return;
        }
        a = i.createElement("link"), zt(a, "link", e), gt(a), i.head.appendChild(a);
      }
    }
  }
  function WS(e, t, i) {
    ri.S(e, t, i);
    var a = pl;
    if (a && e) {
      var r = Aa(a).hoistableStyles, u = gl(e);
      t = t || "default";
      var p = r.get(u);
      if (!p) {
        var m = { loading: 0, preload: null };
        if (p = a.querySelector(
          vr(u)
        ))
          m.loading = 5;
        else {
          e = I(
            { rel: "stylesheet", href: e, "data-precedence": t },
            i
          ), (i = gn.get(u)) && wd(e, i);
          var _ = p = a.createElement("link");
          gt(_), zt(_, "link", e), _._p = new Promise(function(O, k) {
            _.onload = O, _.onerror = k;
          }), _.addEventListener("load", function() {
            m.loading |= 1;
          }), _.addEventListener("error", function() {
            m.loading |= 2;
          }), m.loading |= 4, rs(p, t, a);
        }
        p = {
          type: "stylesheet",
          instance: p,
          count: 1,
          state: m
        }, r.set(u, p);
      }
    }
  }
  function e1(e, t) {
    ri.X(e, t);
    var i = pl;
    if (i && e) {
      var a = Aa(i).hoistableScripts, r = ml(e), u = a.get(r);
      u || (u = i.querySelector(br(r)), u || (e = I({ src: e, async: !0 }, t), (t = gn.get(r)) && zd(e, t), u = i.createElement("script"), gt(u), zt(u, "link", e), i.head.appendChild(u)), u = {
        type: "script",
        instance: u,
        count: 1,
        state: null
      }, a.set(r, u));
    }
  }
  function t1(e, t) {
    ri.M(e, t);
    var i = pl;
    if (i && e) {
      var a = Aa(i).hoistableScripts, r = ml(e), u = a.get(r);
      u || (u = i.querySelector(br(r)), u || (e = I({ src: e, async: !0, type: "module" }, t), (t = gn.get(r)) && zd(e, t), u = i.createElement("script"), gt(u), zt(u, "link", e), i.head.appendChild(u)), u = {
        type: "script",
        instance: u,
        count: 1,
        state: null
      }, a.set(r, u));
    }
  }
  function dy(e, t, i, a) {
    var r = (r = Tn.current) ? yr(r) : null;
    if (!r) throw Error(o(446));
    switch (e) {
      case "meta":
      case "title":
        return null;
      case "style":
        return typeof i.precedence == "string" && typeof i.href == "string" ? (i = gl(i.href), t = Aa(
          r
        ).hoistableStyles, a = t.get(i), a || (a = {
          type: "style",
          instance: null,
          count: 0,
          state: null
        }, t.set(i, a)), a) : { type: "void", instance: null, count: 0, state: null };
      case "link":
        if (i.rel === "stylesheet" && typeof i.href == "string" && typeof i.precedence == "string") {
          e = gl(i.href);
          var u = Aa(
            r
          ).hoistableStyles, p = u.get(e);
          if (p || (r = r.ownerDocument || r, p = {
            type: "stylesheet",
            instance: null,
            count: 0,
            state: { loading: 0, preload: null }
          }, u.set(e, p), (u = r.querySelector(
            vr(e)
          )) ? u._p || (p.instance = u, p.state.loading = 5) : (u = gn.get(e), u || (u = {
            rel: "preload",
            as: "style",
            href: i.href,
            crossOrigin: i.crossOrigin,
            integrity: i.integrity,
            media: i.media,
            hrefLang: i.hrefLang,
            referrerPolicy: i.referrerPolicy
          }, gn.set(e, u)), n1(
            r,
            e,
            u,
            p.state
          ))), t && a === null)
            throw Error(o(528, ""));
          return p;
        }
        if (t && a !== null)
          throw Error(o(529, ""));
        return null;
      case "script":
        return t = i.async, i = i.src, typeof i == "string" && t && typeof t != "function" && typeof t != "symbol" ? (i = ml(i), t = Aa(
          r
        ).hoistableScripts, a = t.get(i), a || (a = {
          type: "script",
          instance: null,
          count: 0,
          state: null
        }, t.set(i, a)), a) : { type: "void", instance: null, count: 0, state: null };
      default:
        throw Error(o(444, e));
    }
  }
  function gl(e) {
    return 'href="' + rn(e) + '"';
  }
  function vr(e) {
    return 'link[rel="stylesheet"][' + e + "]";
  }
  function fy(e) {
    return I({}, e, {
      "data-precedence": e.precedence,
      precedence: null
    });
  }
  function n1(e, t, i, a) {
    if (t = e.querySelector(
      'link[rel="preload"][as="style"][' + t + "]"
    )) {
      if (t[Xr] !== !0) {
        a.loading = 1;
        return;
      }
    } else
      t = e.createElement("link"), t[Xr] = !0, t.onload = t.onerror = Cp.bind(null, t), zt(t, "link", i), gt(t), e.head.appendChild(t);
    a.preload = t, t.addEventListener("load", function() {
      return a.loading |= 1;
    }), t.addEventListener("error", function() {
      return a.loading |= 2;
    });
  }
  function ml(e) {
    return '[src="' + rn(e) + '"]';
  }
  function br(e) {
    return "script[async]" + e;
  }
  function py(e, t, i) {
    if (t.count++, t.instance === null)
      switch (t.type) {
        case "style":
          var a = e.querySelector(
            'style[data-href~="' + rn(i.href) + '"]'
          );
          if (a)
            return t.instance = a, gt(a), a;
          var r = I({}, i, {
            "data-href": i.href,
            "data-precedence": i.precedence,
            href: null,
            precedence: null
          });
          return a = (e.ownerDocument || e).createElement(
            "style"
          ), gt(a), zt(a, "style", r), rs(a, i.precedence, e), t.instance = a;
        case "stylesheet":
          r = gl(i.href);
          var u = e.querySelector(
            vr(r)
          );
          if (u)
            return t.state.loading |= 4, t.instance = u, gt(u), u;
          a = fy(i), (r = gn.get(r)) && wd(a, r), u = (e.ownerDocument || e).createElement("link"), gt(u);
          var p = u;
          return p._p = new Promise(function(m, _) {
            p.onload = m, p.onerror = _;
          }), zt(u, "link", a), t.state.loading |= 4, rs(u, i.precedence, e), t.instance = u;
        case "script":
          return u = ml(i.src), (r = e.querySelector(
            br(u)
          )) ? (t.instance = r, gt(r), r) : (a = i, (r = gn.get(u)) && (a = I({}, i), zd(a, r)), e = e.ownerDocument || e, r = e.createElement("script"), gt(r), zt(r, "link", a), e.head.appendChild(r), t.instance = r);
        case "void":
          return null;
        default:
          throw Error(o(443, t.type));
      }
    else
      t.type === "stylesheet" && (t.state.loading & 4) === 0 && (a = t.instance, t.state.loading |= 4, rs(a, i.precedence, e));
    return t.instance;
  }
  function rs(e, t, i) {
    for (var a = i.querySelectorAll(
      'link[rel="stylesheet"][data-precedence],style[data-precedence]'
    ), r = a.length ? a[a.length - 1] : null, u = r, p = 0; p < a.length; p++) {
      var m = a[p];
      if (m.dataset.precedence === t) u = m;
      else if (u !== r) break;
    }
    u ? u.parentNode.insertBefore(e, u.nextSibling) : (t = i.nodeType === 9 ? i.head : i, t.insertBefore(e, t.firstChild));
  }
  function wd(e, t) {
    e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.title == null && (e.title = t.title);
  }
  function zd(e, t) {
    e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.integrity == null && (e.integrity = t.integrity);
  }
  var os = null;
  function gy(e, t, i) {
    if (os === null) {
      var a = /* @__PURE__ */ new Map(), r = os = /* @__PURE__ */ new Map();
      r.set(i, a);
    } else
      r = os, a = r.get(i), a || (a = /* @__PURE__ */ new Map(), r.set(i, a));
    if (a.has(e)) return a;
    for (a.set(e, null), i = i.getElementsByTagName(e), r = 0; r < i.length; r++) {
      var u = i[r];
      if (!(u[Ml] || u[St] || e === "link" && u.getAttribute("rel") === "stylesheet") && u.namespaceURI !== "http://www.w3.org/2000/svg") {
        var p = u.getAttribute(t) || "";
        p = e + p;
        var m = a.get(p);
        m ? m.push(u) : a.set(p, [u]);
      }
    }
    return a;
  }
  function Rd(e, t, i) {
    e = e.ownerDocument || e, e.head.insertBefore(
      i,
      t === "title" ? e.querySelector("head > title") : null
    );
  }
  function i1(e, t, i) {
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
  function my(e, t) {
    return e === "img" && t.src != null && t.src !== "" && t.onLoad == null && t.loading !== "lazy";
  }
  function hy(e) {
    return !(e.type === "stylesheet" && (e.state.loading & 3) === 0);
  }
  function yy(e) {
    return (e.width || 100) * (e.height || 100) * (typeof devicePixelRatio == "number" ? devicePixelRatio : 1) * 0.25;
  }
  function vy(e, t) {
    typeof t.decode == "function" && (e.imgCount++, t.complete || (e.imgBytes += yy(t), e.suspenseyImages.push(t)), e = r1.bind(e), t.decode().then(e, e));
  }
  function a1(e, t, i, a) {
    if (i.type === "stylesheet" && (typeof a.media != "string" || matchMedia(a.media).matches !== !1) && (i.state.loading & 4) === 0) {
      if (i.instance === null) {
        var r = gl(a.href), u = t.querySelector(
          vr(r)
        );
        if (u) {
          t = u._p, t !== null && typeof t == "object" && typeof t.then == "function" && (e.count++, e = xr.bind(e), t.then(e, e)), i.state.loading |= 4, i.instance = u, gt(u);
          return;
        }
        u = t.ownerDocument || t, a = fy(a), (r = gn.get(r)) && wd(a, r), u = u.createElement("link"), gt(u);
        var p = u;
        p._p = new Promise(function(m, _) {
          p.onload = m, p.onerror = _;
        }), zt(u, "link", a), i.instance = u;
      }
      e.stylesheets === null && (e.stylesheets = /* @__PURE__ */ new Map()), e.stylesheets.set(i, t), (t = i.state.preload) && (i.state.loading & 3) === 0 && (e.count++, i = xr.bind(e), t.addEventListener("load", i), t.addEventListener("error", i));
    }
  }
  var ss = 0;
  function l1(e, t) {
    return e.stylesheets && e.count === 0 && cs(e, e.stylesheets), 0 < e.count || 0 < e.imgCount ? function(i) {
      var a = setTimeout(function() {
        if (e.stylesheets && cs(e, e.stylesheets), e.unsuspend) {
          var u = e.unsuspend;
          e.unsuspend = null, u();
        }
      }, 6e4 + t);
      0 < e.imgBytes && ss === 0 && (ss = 62500 * CS());
      var r = setTimeout(
        function() {
          if (e.waitingForImages = !1, e.count === 0 && (e.stylesheets && cs(e, e.stylesheets), e.unsuspend)) {
            var u = e.unsuspend;
            e.unsuspend = null, u();
          }
        },
        (e.imgBytes > ss ? 50 : 800) + t
      );
      return e.unsuspend = i, function() {
        e.unsuspend = null, clearTimeout(a), clearTimeout(r);
      };
    } : null;
  }
  function by(e) {
    if (e.count === 0 && (e.imgCount === 0 || !e.waitingForImages)) {
      if (e.stylesheets) cs(e, e.stylesheets);
      else if (e.unsuspend) {
        var t = e.unsuspend;
        e.unsuspend = null, t();
      }
    }
  }
  function xr() {
    this.count--, by(this);
  }
  function r1() {
    this.imgCount--, by(this);
  }
  var us = null;
  function cs(e, t) {
    e.stylesheets = null, e.unsuspend !== null && (e.count++, us = /* @__PURE__ */ new Map(), t.forEach(o1, e), us = null, xr.call(e));
  }
  function o1(e, t) {
    if (!(t.state.loading & 4)) {
      var i = us.get(e);
      if (i) var a = i.get(null);
      else {
        i = /* @__PURE__ */ new Map(), us.set(e, i);
        for (var r = e.querySelectorAll(
          "link[data-precedence],style[data-precedence]"
        ), u = 0; u < r.length; u++) {
          var p = r[u];
          (p.nodeName === "LINK" || p.getAttribute("media") !== "not all") && (i.set(p.dataset.precedence, p), a = p);
        }
        a && i.set(null, a);
      }
      r = t.instance, p = r.getAttribute("data-precedence"), u = i.get(p) || a, u === a && i.set(null, r), i.set(p, r), this.count++, a = xr.bind(this), r.addEventListener("load", a), r.addEventListener("error", a), u ? u.parentNode.insertBefore(r, u.nextSibling) : (e = e.nodeType === 9 ? e.head : e, e.insertBefore(r, e.firstChild)), t.state.loading |= 4;
    }
  }
  var hl = {
    $$typeof: Ne,
    Provider: null,
    Consumer: null,
    _currentValue: dt,
    _currentValue2: dt,
    _threadCount: 0
  };
  function s1(e, t, i, a, r, u, p, m, _) {
    this.tag = 1, this.containerInfo = e, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = ou(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = ou(0), this.hiddenUpdates = ou(null), this.identifierPrefix = a, this.onUncaughtError = r, this.onCaughtError = u, this.onRecoverableError = p, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = _, this.transitionTypes = null, this.incompleteTransitions = /* @__PURE__ */ new Map();
  }
  function xy(e, t, i, a, r, u, p, m, _, O, k, V) {
    return e = new s1(
      e,
      t,
      i,
      p,
      _,
      O,
      k,
      V,
      m
    ), t = 1, u === !0 && (t |= 24), u = Ut(3, null, null, t), e.current = u, u.stateNode = e, t = qu(), t.refCount++, e.pooledCache = t, t.refCount++, u.memoizedState = {
      element: a,
      isDehydrated: i,
      cache: t
    }, Yu(u), e;
  }
  function Sy(e) {
    return e ? (e = qa, e) : qa;
  }
  function _y(e, t, i, a, r, u) {
    r = Sy(r), a.context === null ? a.context = r : a.pendingContext = r, a = ji(t), a.payload = { element: i }, u = u === void 0 ? null : u, u !== null && (a.callback = u), i = Ti(e, a, t), i !== null && (It(i, e, t), Ql(i, e, t));
  }
  function Cy(e, t) {
    if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
      var i = e.retryLane;
      e.retryLane = i !== 0 && i < t ? i : t;
    }
  }
  function jd(e, t) {
    Cy(e, t), (e = e.alternate) && Cy(e, t);
  }
  function Ey(e) {
    if (e.tag === 13 || e.tag === 31) {
      var t = ra(e, 67108864);
      t !== null && It(t, e, 67108864), jd(e, 67108864);
    }
  }
  function wy(e) {
    if (e.tag === 13 || e.tag === 31) {
      var t = en();
      t = su(t);
      var i = ra(e, t);
      i !== null && It(i, e, t), jd(e, t);
    }
  }
  var yl = !0;
  function u1(e, t, i, a) {
    var r = ie.T;
    ie.T = null;
    var u = de.p;
    try {
      de.p = 2, Td(e, t, i, a);
    } finally {
      de.p = u, ie.T = r;
    }
  }
  function c1(e, t, i, a) {
    var r = ie.T;
    ie.T = null;
    var u = de.p;
    try {
      de.p = 8, Td(e, t, i, a);
    } finally {
      de.p = u, ie.T = r;
    }
  }
  function Td(e, t, i, a) {
    if (yl) {
      var r = Od(a);
      if (r === null)
        cd(
          e,
          t,
          a,
          ds,
          i
        ), Ry(e, a);
      else if (f1(
        r,
        e,
        t,
        i,
        a
      ))
        a.stopPropagation();
      else if (Ry(e, a), t & 4 && -1 < d1.indexOf(e)) {
        for (; r !== null; ) {
          var u = Na(r);
          if (u !== null)
            switch (u.tag) {
              case 3:
                if (u = u.stateNode, u.current.memoizedState.isDehydrated) {
                  var p = ta(u.pendingLanes);
                  if (p !== 0) {
                    var m = u;
                    for (m.pendingLanes |= 2, m.entangledLanes |= 2; p; ) {
                      var _ = 1 << 31 - $t(p);
                      m.entanglements[1] |= _, p &= ~_;
                    }
                    Vn(u), (Be & 6) === 0 && (Zo = Ft() + 500, pr(0));
                  }
                }
                break;
              case 31:
              case 13:
                m = ra(u, 2), m !== null && It(m, u, 2), Wo(), jd(u, 2);
            }
          if (u = Od(a), u === null && cd(
            e,
            t,
            a,
            ds,
            i
          ), u === r) break;
          r = u;
        }
        r !== null && a.stopPropagation();
      } else
        cd(
          e,
          t,
          a,
          null,
          i
        );
    }
  }
  function Od(e) {
    return e = mu(e), Nd(e);
  }
  var ds = null;
  function Nd(e) {
    if (ds = null, e = na(e), e !== null) {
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
    return ds = e, null;
  }
  function zy(e) {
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
        switch (Cb()) {
          case dp:
            return 2;
          case fp:
            return 8;
          case Gr:
          case Eb:
            return 32;
          case pp:
            return 268435456;
          default:
            return 32;
        }
      default:
        return 32;
    }
  }
  var Ad = !1, Ii = null, qi = null, Gi = null, Sr = /* @__PURE__ */ new Map(), _r = /* @__PURE__ */ new Map(), Ki = [], d1 = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(
    " "
  );
  function Ry(e, t) {
    switch (e) {
      case "focusin":
      case "focusout":
        Ii = null;
        break;
      case "dragenter":
      case "dragleave":
        qi = null;
        break;
      case "mouseover":
      case "mouseout":
        Gi = null;
        break;
      case "pointerover":
      case "pointerout":
        Sr.delete(t.pointerId);
        break;
      case "gotpointercapture":
      case "lostpointercapture":
        _r.delete(t.pointerId);
    }
  }
  function Cr(e, t, i, a, r, u) {
    return e === null || e.nativeEvent !== u ? (e = {
      blockedOn: t,
      domEventName: i,
      eventSystemFlags: a,
      nativeEvent: u,
      targetContainers: [r]
    }, t !== null && (t = Na(t), t !== null && Ey(t)), e) : (e.eventSystemFlags |= a, t = e.targetContainers, r !== null && t.indexOf(r) === -1 && t.push(r), e);
  }
  function f1(e, t, i, a, r) {
    switch (t) {
      case "focusin":
        return Ii = Cr(
          Ii,
          e,
          t,
          i,
          a,
          r
        ), !0;
      case "dragenter":
        return qi = Cr(
          qi,
          e,
          t,
          i,
          a,
          r
        ), !0;
      case "mouseover":
        return Gi = Cr(
          Gi,
          e,
          t,
          i,
          a,
          r
        ), !0;
      case "pointerover":
        var u = r.pointerId;
        return Sr.set(
          u,
          Cr(
            Sr.get(u) || null,
            e,
            t,
            i,
            a,
            r
          )
        ), !0;
      case "gotpointercapture":
        return u = r.pointerId, _r.set(
          u,
          Cr(
            _r.get(u) || null,
            e,
            t,
            i,
            a,
            r
          )
        ), !0;
    }
    return !1;
  }
  function jy(e) {
    var t = na(e.target);
    if (t !== null) {
      var i = f(t);
      if (i !== null) {
        if (t = i.tag, t === 13) {
          if (t = g(i), t !== null) {
            e.blockedOn = t, xp(e.priority, function() {
              wy(i);
            });
            return;
          }
        } else if (t === 31) {
          if (t = h(i), t !== null) {
            e.blockedOn = t, xp(e.priority, function() {
              wy(i);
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
  function fs(e) {
    if (e.blockedOn !== null) return !1;
    for (var t = e.targetContainers; 0 < t.length; ) {
      var i = Od(e.nativeEvent);
      if (i === null) {
        i = e.nativeEvent;
        var a = new i.constructor(
          i.type,
          i
        );
        gu = a, i.target.dispatchEvent(a), gu = null;
      } else
        return t = Na(i), t !== null && Ey(t), e.blockedOn = i, !1;
      t.shift();
    }
    return !0;
  }
  function Ty(e, t, i) {
    fs(e) && i.delete(t);
  }
  function p1() {
    Ad = !1, Ii !== null && fs(Ii) && (Ii = null), qi !== null && fs(qi) && (qi = null), Gi !== null && fs(Gi) && (Gi = null), Sr.forEach(Ty), _r.forEach(Ty);
  }
  function ps(e, t) {
    e.blockedOn === t && (e.blockedOn = null, Ad || (Ad = !0, n.unstable_scheduleCallback(
      n.unstable_NormalPriority,
      p1
    )));
  }
  var gs = null;
  function Oy(e) {
    gs !== e && (gs = e, n.unstable_scheduleCallback(
      n.unstable_NormalPriority,
      function() {
        gs === e && (gs = null);
        for (var t = 0; t < e.length; t += 3) {
          var i = e[t], a = e[t + 1], r = e[t + 2];
          if (typeof a != "function") {
            if (Nd(a || i) === null)
              continue;
            break;
          }
          var u = Na(i);
          u !== null && (e.splice(t, 3), t -= 3, pc(
            u,
            {
              pending: !0,
              data: r,
              method: i.method,
              action: a
            },
            a,
            r
          ));
        }
      }
    ));
  }
  function vl(e) {
    function t(_) {
      return ps(_, e);
    }
    Ii !== null && ps(Ii, e), qi !== null && ps(qi, e), Gi !== null && ps(Gi, e), Sr.forEach(t), _r.forEach(t);
    for (var i = 0; i < Ki.length; i++) {
      var a = Ki[i];
      a.blockedOn === e && (a.blockedOn = null);
    }
    for (; 0 < Ki.length && (i = Ki[0], i.blockedOn === null); )
      jy(i), i.blockedOn === null && Ki.shift();
    if (i = (e.ownerDocument || e).$$reactFormReplay, i != null)
      for (a = 0; a < i.length; a += 3) {
        var r = i[a], u = i[a + 1], p = r[kt] || null;
        if (typeof u == "function")
          p || Oy(i);
        else if (p) {
          var m = null;
          if (u && u.hasAttribute("formAction")) {
            if (r = u, p = u[kt] || null)
              m = p.formAction;
            else if (Nd(r) !== null) continue;
          } else m = p.action;
          typeof m == "function" ? i[a + 1] = m : (i.splice(a, 3), a -= 3), Oy(i);
        }
      }
  }
  function Ny() {
    function e(u) {
      u.canIntercept && u.info === "react-transition" && u.intercept({
        handler: function() {
          return new Promise(function(p) {
            return r = p;
          });
        },
        focusReset: "manual",
        scroll: "manual"
      });
    }
    function t() {
      r !== null && (r(), r = null), a || setTimeout(i, 20);
    }
    function i() {
      if (!a && !navigation.transition) {
        var u = navigation.currentEntry;
        u && u.url != null && navigation.navigate(u.url, {
          state: u.getState(),
          info: "react-transition",
          history: "replace"
        });
      }
    }
    if (typeof navigation == "object") {
      var a = !1, r = null;
      return navigation.addEventListener("navigate", e), navigation.addEventListener("navigatesuccess", t), navigation.addEventListener("navigateerror", t), setTimeout(i, 100), function() {
        a = !0, navigation.removeEventListener("navigate", e), navigation.removeEventListener("navigatesuccess", t), navigation.removeEventListener("navigateerror", t), r !== null && (r(), r = null);
      };
    }
  }
  function Dd(e) {
    this._internalRoot = e;
  }
  ms.prototype.render = Dd.prototype.render = function(e) {
    var t = this._internalRoot;
    if (t === null) throw Error(o(409));
    var i = t.current, a = en();
    _y(i, a, e, t, null, null);
  }, ms.prototype.unmount = Dd.prototype.unmount = function() {
    var e = this._internalRoot;
    if (e !== null) {
      this._internalRoot = null;
      var t = e.containerInfo;
      _y(e.current, 2, null, e, null, null), Wo(), t[Oa] = null;
    }
  };
  function ms(e) {
    this._internalRoot = e;
  }
  ms.prototype.unstable_scheduleHydration = function(e) {
    if (e) {
      var t = bp();
      e = { blockedOn: null, target: e, priority: t };
      for (var i = 0; i < Ki.length && t !== 0 && t < Ki[i].priority; i++) ;
      Ki.splice(i, 0, e), i === 0 && jy(e);
    }
  };
  var Ay = l.version;
  if (Ay !== "19.3.1")
    throw Error(
      o(
        527,
        Ay,
        "19.3.1"
      )
    );
  de.findDOMNode = function(e) {
    var t = e._reactInternals;
    if (t === void 0)
      throw typeof e.render == "function" ? Error(o(188)) : (e = Object.keys(e).join(","), Error(o(268, e)));
    return e = x(t), e = e !== null ? C(e) : null, e = e === null ? null : e.stateNode, e;
  };
  var g1 = {
    bundleType: 0,
    version: "19.3.1",
    rendererPackageName: "react-dom",
    currentDispatcherRef: ie,
    reconcilerVersion: "19.3.1"
  };
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
    var hs = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!hs.isDisabled && hs.supportsFiber)
      try {
        Nl = hs.inject(
          g1
        ), Yt = hs;
      } catch {
      }
  }
  return wr.createRoot = function(e, t) {
    if (!d(e)) throw Error(o(299));
    var i = !1, a = "", r = Sm, u = _m, p = Cm;
    return t != null && (t.unstable_strictMode === !0 && (i = !0), t.identifierPrefix !== void 0 && (a = t.identifierPrefix), t.onUncaughtError !== void 0 && (r = t.onUncaughtError), t.onCaughtError !== void 0 && (u = t.onCaughtError), t.onRecoverableError !== void 0 && (p = t.onRecoverableError)), t = xy(
      e,
      1,
      !1,
      null,
      null,
      i,
      a,
      null,
      r,
      u,
      p,
      Ny
    ), e[Oa] = t.current, ud(e), new Dd(t);
  }, wr.hydrateRoot = function(e, t, i) {
    if (!d(e)) throw Error(o(299));
    var a = !1, r = "", u = Sm, p = _m, m = Cm, _ = null;
    return i != null && (i.unstable_strictMode === !0 && (a = !0), i.identifierPrefix !== void 0 && (r = i.identifierPrefix), i.onUncaughtError !== void 0 && (u = i.onUncaughtError), i.onCaughtError !== void 0 && (p = i.onCaughtError), i.onRecoverableError !== void 0 && (m = i.onRecoverableError), i.formState !== void 0 && (_ = i.formState)), t = xy(
      e,
      1,
      !0,
      t,
      i ?? null,
      a,
      r,
      _,
      u,
      p,
      m,
      Ny
    ), t.context = Sy(null), i = t.current, a = en(), a = su(a), r = ji(a), r.callback = null, Ti(i, r, a), i = a, t.current.lanes = i, Dl(t, i), Vn(t), e[Oa] = t.current, ud(e), new ms(t);
  }, wr.version = "19.3.1", wr;
}
var qy;
function w1() {
  if (qy) return Hd.exports;
  qy = 1;
  function n() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n);
      } catch (l) {
        console.error(l);
      }
  }
  return n(), Hd.exports = E1(), Hd.exports;
}
var z1 = w1();
const R1 = "/*! tailwindcss v4.3.5 | MIT License | https://tailwindcss.com */@layer utilities;:where(.pi-page,.pi-dialog,.pi-drawer,.pi-alert-dialog),:where(.pi-page,.pi-dialog,.pi-drawer,.pi-alert-dialog) *{box-sizing:border-box}:where(.pi-page,.pi-dialog,.pi-drawer,.pi-alert-dialog){--pi-canvas:#f5f6f8;--pi-surface:#fff;--pi-muted:#f8f9fb;--pi-text:#17191c;--pi-secondary:#60656f;--pi-tertiary:#8a9099;--pi-divider:#e2e5e9;--pi-divider-strong:#cbd0d7;--pi-action:#2457d6;--pi-action-hover:#1e49b5;--pi-selection:#eaf0ff;--pi-focus:#7ea2ff;--pi-success:#137a50;--pi-success-bg:#eaf7f1;--pi-warning:#a15c08;--pi-warning-bg:#fff5e5;--pi-danger:#b6362e;--pi-danger-bg:#fff0ef;color:var(--pi-text);font-family:Inter,-apple-system,BlinkMacSystemFont,SF Pro Text,PingFang SC,Hiragino Sans,Yu Gothic UI,Microsoft YaHei,sans-serif;font-size:14px;line-height:1.55}.pi-page{background:var(--pi-canvas);width:min(100%,1540px);min-height:100%;margin:0 auto;padding:28px}.pi-page-header{justify-content:space-between;align-items:flex-start;gap:24px;margin-bottom:20px;display:flex}.pi-page-header h1{letter-spacing:-.02em;margin:1px 0 2px;font-size:24px;font-weight:650;line-height:32px}.pi-eyebrow{color:var(--pi-action);letter-spacing:.09em;text-transform:uppercase;margin:0;font-size:11px;font-weight:700}.pi-page-description{color:var(--pi-secondary);margin:0}.pi-heading-actions{flex:none;align-items:center;gap:8px;display:flex}.pi-member-name{align-items:center;gap:9px;min-width:210px;display:inline-flex}.pi-member-name i{color:#355b9c;background:#edf2ff;border-radius:50%;justify-content:center;align-items:center;width:30px;height:30px;display:inline-flex}.pi-member-name span{min-width:0;display:grid}.pi-member-name strong,.pi-member-name small{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.pi-member-name small{color:var(--pi-secondary);font-size:12px}.pi-sensitive-note,.pi-page-error{color:var(--pi-danger);margin:0;font-size:12px}.pi-page-error{background:var(--pi-danger-bg);border-bottom:1px solid #f0c7c3;padding:9px 12px}.pi-secret-once{background:#fffaf0;border:1px solid #e6c783;border-radius:8px;gap:11px;padding:14px;display:grid}.pi-secret-once>span{color:var(--pi-warning);align-items:center;gap:7px;font-weight:650;display:inline-flex}.pi-secret-once code{overflow-wrap:anywhere;border:1px solid var(--pi-divider);background:var(--pi-surface);border-radius:6px;padding:11px;font-family:SFMono-Regular,Cascadia Code,ui-monospace,monospace}.pi-secret-once small{color:var(--pi-secondary)}.pi-authority{color:#234d9c;background:#f5f8ff;border:1px solid #dce5f9;border-radius:8px;grid-template-columns:auto 1fr auto;align-items:center;gap:12px;min-height:64px;margin-bottom:16px;padding:11px 14px;display:grid}.pi-authority h2,.pi-authority p{margin:0}.pi-authority h2{font-size:13px;font-weight:650}.pi-authority p{color:#4d638b;font-size:12px}.pi-read-only,.pi-current-page{white-space:nowrap;color:var(--pi-secondary);align-items:center;gap:5px;font-size:12px;display:inline-flex}.pi-read-only{color:#355b9c;background:#fff;border:1px solid #dce5f9;border-radius:999px;padding:4px 8px}.pi-workspace{border:1px solid var(--pi-divider);background:var(--pi-surface);border-radius:10px;overflow:visible}.pi-toolbar{border-bottom:1px solid var(--pi-divider);align-items:center;gap:10px;min-height:58px;padding-block:10px;padding-inline:12px;display:flex}.pi-search{border:1px solid var(--pi-divider-strong);max-width:460px;height:36px;color:var(--pi-tertiary);background:var(--pi-surface);border-radius:7px;flex:340px;align-items:center;gap:8px;padding:0 11px;display:flex}.pi-search:focus-within{border-color:var(--pi-action);box-shadow:0 0 0 3px #7ea2ff47}.pi-search input{width:100%;min-width:0;color:var(--pi-text);font:inherit;background:0 0;border:0;outline:0}.pi-search input::-moz-placeholder{color:var(--pi-tertiary)}.pi-search input::placeholder{color:var(--pi-tertiary)}.pi-filter{color:var(--pi-secondary);align-items:center;gap:7px;font-size:12px;display:flex}.pi-input,.pi-select,.pi-textarea{border:1px solid var(--pi-divider-strong);width:100%;color:var(--pi-text);background:var(--pi-surface);font:inherit;border-radius:7px;outline:0;transition:border-color .14s,box-shadow .14s}.pi-input,.pi-select{height:38px;padding:0 10px}.pi-filter .pi-select{width:142px;height:36px}.pi-textarea{resize:vertical;min-height:72px;padding:9px 10px}.pi-input:focus,.pi-select:focus,.pi-textarea:focus{border-color:var(--pi-action);box-shadow:0 0 0 3px #7ea2ff47}.pi-input[aria-invalid=true],.pi-select[aria-invalid=true],.pi-textarea[aria-invalid=true]{border-color:var(--pi-danger)}.pi-code-input,.pi-code{font-variant-numeric:tabular-nums;font-family:SFMono-Regular,Cascadia Code,ui-monospace,monospace}.pi-code-input{overflow-wrap:anywhere}.pi-button{cursor:pointer;white-space:nowrap;border:1px solid var(--pi-divider-strong);min-height:36px;color:var(--pi-text);background:var(--pi-surface);font:inherit;border-radius:7px;justify-content:center;align-items:center;gap:7px;padding-inline:12px;font-size:13px;font-weight:580;transition:background .14s,border-color .14s,color .14s;display:inline-flex}.pi-button:hover:not(:disabled){background:var(--pi-muted);border-color:#aeb5bf}.pi-button:focus-visible,.pi-icon-button:focus-visible,.pi-mobile-card:focus-visible,.pi-table tr:focus-visible,.pi-columns summary:focus-visible{outline-offset:2px;outline:3px solid #7ea2ffa3}.pi-button:disabled{opacity:.48;cursor:not-allowed}.pi-button--primary{border-color:var(--pi-action);color:#fff;background:var(--pi-action)}.pi-button--primary:hover:not(:disabled){border-color:var(--pi-action-hover);background:var(--pi-action-hover)}.pi-button--danger{border-color:var(--pi-danger);color:#fff;background:var(--pi-danger)}.pi-button--danger:hover:not(:disabled){background:#962a24;border-color:#962a24}.pi-button--ghost{color:var(--pi-secondary);background:0 0;border-color:#0000}.pi-columns{position:relative}.pi-columns summary{border:1px solid var(--pi-divider-strong);cursor:pointer;border-radius:7px;align-items:center;gap:7px;height:36px;padding:0 11px;font-size:13px;list-style:none;display:flex}.pi-columns summary::-webkit-details-marker{display:none}.pi-columns-menu{z-index:20;border:1px solid var(--pi-divider);background:var(--pi-surface);border-radius:8px;min-width:190px;padding:8px;display:grid;position:absolute;top:42px;right:0;box-shadow:0 12px 32px #141c2a24}.pi-columns-menu label{cursor:pointer;border-radius:5px;align-items:center;gap:8px;min-height:34px;padding:0 7px;display:flex}.pi-columns-menu label:hover{background:var(--pi-muted)}.pi-current-page{margin-left:auto}.pi-table-region{min-height:330px;overflow-x:auto}.pi-table{border-collapse:collapse;table-layout:auto;width:100%}.pi-table th{border-bottom:1px solid var(--pi-divider);height:40px;color:var(--pi-secondary);background:var(--pi-muted);text-align:left;white-space:nowrap;padding:0 14px;font-size:12px;font-weight:620}.pi-table td{vertical-align:middle;border-bottom:1px solid #edf0f3;height:52px;padding:7px 14px}.pi-table tbody tr{cursor:pointer;outline:0}.pi-table tbody tr:hover,.pi-table tbody tr:focus-visible{background:#f8faff}.pi-table tbody tr:last-child td{border-bottom:0}.pi-fingerprint{color:var(--pi-secondary);white-space:nowrap}.pi-organization-name{align-items:center;gap:9px;min-width:210px;display:inline-flex}.pi-organization-name>i{background:#fff;border:2px solid #8fa2c6;border-radius:50%;flex:none;width:8px;height:8px}.pi-organization-name strong,.pi-organization-name small{display:block}.pi-organization-name small{color:var(--pi-tertiary);margin-top:1px;font-family:SFMono-Regular,Cascadia Code,ui-monospace,monospace;font-size:11px}.pi-org-path{max-width:340px;color:var(--pi-secondary);text-overflow:ellipsis;white-space:nowrap;display:block;overflow:hidden}.pi-date{color:var(--pi-secondary);white-space:nowrap;font-variant-numeric:tabular-nums}.pi-row-action{width:34px;min-height:32px;padding:0}.pi-badge{white-space:nowrap;border-radius:999px;align-items:center;min-height:24px;padding:1px 8px;font-size:12px;font-weight:620;display:inline-flex}.pi-badge--success{color:var(--pi-success);background:var(--pi-success-bg)}.pi-badge--danger{color:var(--pi-danger);background:var(--pi-danger-bg)}.pi-badge--warning{color:var(--pi-warning);background:var(--pi-warning-bg)}.pi-badge--neutral{color:var(--pi-secondary);background:var(--pi-muted)}.pi-state{min-height:330px;color:var(--pi-secondary);text-align:center;flex-direction:column;justify-content:center;align-items:center;gap:9px;padding:48px 24px;display:flex}.pi-state strong{color:var(--pi-text);font-size:14px}.pi-state p{max-width:520px;margin:0 0 5px}.pi-state--error>svg{color:var(--pi-danger)}.pi-state--empty>svg{color:var(--pi-tertiary)}.pi-spinner{border:2px solid var(--pi-divider-strong);border-top-color:var(--pi-action);border-radius:50%;width:23px;height:23px;animation:.75s linear infinite pi-spin}@keyframes pi-spin{to{transform:rotate(360deg)}}.pi-pagination{border-top:1px solid var(--pi-divider);min-height:58px;color:var(--pi-secondary);justify-content:space-between;align-items:center;padding:10px 12px;font-size:12px;display:flex}.pi-pagination>div{align-items:center;gap:10px;display:flex}.pi-notice{color:var(--pi-success);background:var(--pi-success-bg);border:1px solid #cde9dc;border-radius:7px;grid-template-columns:auto 1fr auto;align-items:center;gap:8px;margin-bottom:12px;padding:9px 12px;display:grid}.pi-notice button{color:inherit;cursor:pointer;background:0 0;border:0;font-size:20px}.pi-overlay{z-index:1000;background:#14181f6b;animation:.15s ease-out pi-fade-in;position:fixed;top:0;right:0;bottom:0;left:0}.pi-dialog,.pi-alert-dialog{z-index:1001;border:1px solid var(--pi-divider);background:var(--pi-surface);border-radius:10px;outline:0;width:min(100vw - 32px,620px);max-height:min(820px,100vh - 40px);padding:22px;animation:.16s ease-out pi-dialog-in;position:fixed;top:50%;left:50%;overflow:auto;transform:translate(-50%,-50%);box-shadow:0 22px 70px #141b263d}.pi-alert-dialog{width:min(100vw - 32px,500px)}.pi-drawer{z-index:1001;border-left:1px solid var(--pi-divider);background:var(--pi-surface);outline:0;flex-direction:column;width:min(460px,100vw - 24px);height:100vh;animation:.18s ease-out pi-drawer-in;display:flex;position:fixed;top:0;right:0;box-shadow:-14px 0 44px #141b2626}.pi-dialog-heading{justify-content:space-between;align-items:flex-start;gap:16px;padding:0 0 16px;display:flex}.pi-drawer>.pi-dialog-heading{border-bottom:1px solid var(--pi-divider);padding:20px}.pi-dialog-title{color:var(--pi-text);margin:0;font-size:17px;font-weight:650;line-height:24px}.pi-dialog-description{color:var(--pi-secondary);margin:4px 0 0;font-size:13px;line-height:20px}.pi-icon-button{width:34px;height:34px;color:var(--pi-secondary);cursor:pointer;background:0 0;border:0;border-radius:6px;flex:none;justify-content:center;align-items:center;display:inline-flex}.pi-icon-button:hover{background:var(--pi-muted)}.pi-form{gap:16px;display:grid}.pi-form-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;display:grid}.pi-form-grid .pi-field:nth-child(4){grid-column:1/-1}.pi-field{gap:6px;display:grid}.pi-label{font-size:13px;font-weight:600}.pi-field-help,.pi-field-error{margin:0;font-size:12px;line-height:18px}.pi-field-help{color:var(--pi-secondary)}.pi-field-error{color:var(--pi-danger)}.pi-dialog-actions,.pi-drawer-actions{justify-content:flex-end;align-items:center;gap:9px;display:flex}.pi-dialog-actions{padding-top:4px}.pi-inline-error{color:var(--pi-danger);background:var(--pi-danger-bg);border:1px solid #f0cfcc;border-radius:7px;align-items:flex-start;gap:8px;padding:10px 11px;font-size:12px;display:flex}.pi-inline-error svg{flex:none;margin-top:1px}.pi-drawer-body{gap:0;padding:20px;display:grid;overflow:auto}.pi-drawer-body>.pi-badge{justify-self:start;margin-bottom:16px}.pi-definition{border-bottom:1px solid #edf0f3;grid-template-columns:138px minmax(0,1fr);gap:12px;padding:10px 0;display:grid}.pi-definition-label{color:var(--pi-secondary);font-size:12px}.pi-definition>span:last-child{overflow-wrap:anywhere;text-align:right}.pi-permissions{padding-top:20px}.pi-permissions h3{margin:0 0 9px;font-size:14px}.pi-permission{border:1px solid var(--pi-divider);background:var(--pi-muted);border-radius:7px;grid-template-columns:74px minmax(0,1fr);gap:4px 10px;margin-bottom:8px;padding:10px;font-size:12px;display:grid}.pi-permission span{color:var(--pi-secondary)}.pi-permission code{overflow-wrap:anywhere}.pi-drawer-actions{border-top:1px solid var(--pi-divider);margin-top:auto;padding:14px 20px}.pi-impact-key{background:var(--pi-danger-bg);overflow-wrap:anywhere;border:1px solid #f0cfcc;border-radius:7px;grid-template-columns:minmax(0,auto) auto minmax(0,1fr);gap:4px;margin:16px 0;padding:11px;display:grid}.pi-impact-key small{color:var(--pi-secondary);grid-column:1/-1}.pi-role-name{align-items:center;gap:9px;min-width:210px;display:inline-flex}.pi-role-name>i{color:#355b9c;background:#edf2ff;border-radius:7px;flex:none;justify-content:center;align-items:center;width:30px;height:30px;display:inline-flex}.pi-role-name>span{min-width:0;display:grid}.pi-role-name strong,.pi-role-name small{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.pi-role-name small{max-width:300px;color:var(--pi-secondary);font-size:12px}.pi-dialog--wide{width:min(100vw - 32px,1040px)}.pi-role-editor-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;display:grid}.pi-role-editor-grid .pi-field:nth-child(3),.pi-role-editor-grid .pi-field:last-child{grid-column:1/-1}.pi-role-facts{border:1px solid var(--pi-divider);background:var(--pi-divider);border-radius:8px;grid-template-columns:repeat(2,minmax(0,1fr));gap:1px;margin:20px;display:grid;overflow:hidden}.pi-role-facts>div,.pi-impact-grid>div{background:var(--pi-surface);gap:4px;min-height:72px;padding:12px;display:grid}.pi-role-facts span,.pi-impact-grid span{color:var(--pi-secondary);font-size:11px}.pi-role-facts code,.pi-role-facts strong{overflow-wrap:anywhere;font-size:13px}.pi-role-policy-summary{color:var(--pi-secondary);gap:8px;padding:0 20px 20px;font-size:12px;display:grid}.pi-role-policy-summary p,.pi-role-readonly{color:#355b9c;background:#f5f8ff;border:1px solid #dce5f9;border-radius:7px;margin:0;padding:10px}.pi-drawer>.pi-dialog-actions{border-top:1px solid var(--pi-divider);margin-top:auto;padding:14px 20px}.pi-busy-toast{z-index:1100;border:1px solid var(--pi-divider);background:var(--pi-surface);border-radius:7px;padding:10px 14px;position:fixed;bottom:20px;right:20px;box-shadow:0 8px 28px #141b2629}.pi-role-impact{background:var(--pi-danger-bg);border:1px solid #f0cfcc;border-radius:7px;gap:5px;margin:14px 0;padding:12px;display:grid}.pi-role-impact span{color:var(--pi-secondary);font-size:12px}.pi-role-policy{gap:16px;display:grid}.pi-role-readonly{align-items:center;gap:8px;display:flex}.pi-role-policy-meta{color:var(--pi-secondary);justify-content:space-between;align-items:center;gap:10px;font-size:12px;display:flex}.pi-role-policy-meta code{overflow-wrap:anywhere;color:var(--pi-text)}.pi-role-search{flex:none;max-width:none}.pi-policy-section{border:1px solid var(--pi-divider);border-radius:8px;overflow:hidden}.pi-policy-section>header,.pi-role-impact-preview>header{border-bottom:1px solid var(--pi-divider);background:var(--pi-muted);justify-content:space-between;align-items:center;gap:16px;padding:12px 14px;display:flex}.pi-policy-section h3,.pi-policy-section p{margin:0}.pi-policy-section h3{font-size:14px}.pi-policy-section p,.pi-policy-section header>span,.pi-role-impact-preview header span{color:var(--pi-secondary);font-size:12px}.pi-permission-list{max-height:320px;overflow:auto}.pi-permission-row{border-bottom:1px solid #edf0f3;grid-template-columns:minmax(0,1fr) 180px;align-items:center;gap:12px;padding:10px 14px;display:grid}.pi-permission-row:last-child{border-bottom:0}.pi-permission-row.is-selected{background:#f8faff}.pi-permission-row>label{cursor:pointer;align-items:flex-start;gap:10px;min-width:0;display:flex}.pi-permission-row>label>input{margin-top:4px}.pi-permission-row>label>span{min-width:0;display:grid}.pi-permission-row small,.pi-permission-row code{color:var(--pi-secondary);text-overflow:ellipsis;white-space:nowrap;font-size:11px;overflow:hidden}.pi-field-rule-list{display:grid}.pi-field-rule-list>div{border-bottom:1px solid #edf0f3;grid-template-columns:minmax(180px,1fr) minmax(180px,1fr) auto auto;align-items:center;gap:8px;padding:8px 14px;display:grid}.pi-field-rule-list>p{color:var(--pi-secondary);text-align:center;margin:0;padding:22px}.pi-field-rule-list span{color:var(--pi-secondary);font-size:12px}.pi-field-rule-list .pi-button{width:32px;min-height:30px;padding:0}.pi-role-impact-preview{border:1px solid #e6c783;border-radius:8px;overflow:hidden}.pi-role-impact-preview>header{background:#fffaf0;border-bottom-color:#e6c783}.pi-role-impact-preview header>div{display:grid}.pi-impact-grid{background:var(--pi-divider);grid-template-columns:repeat(4,minmax(0,1fr));gap:1px;display:grid}.pi-impact-grid>div{min-height:62px}.pi-field-toggles{flex-wrap:wrap;gap:14px;display:flex}.pi-field-toggles label{align-items:center;gap:7px;display:inline-flex}.pi-mobile-list{display:none}.pi-mobile-card{border:0;border-bottom:1px solid var(--pi-divider);width:100%;color:var(--pi-text);background:var(--pi-surface);text-align:left;padding:14px}.pi-mobile-card>span{justify-content:space-between;align-items:center;gap:12px;display:flex}.pi-mobile-card strong,.pi-mobile-card small{margin-top:5px;display:block}.pi-mobile-card small{color:var(--pi-secondary)}.pi-sr-only{clip:rect(0,0,0,0);white-space:nowrap;border:0;width:1px;height:1px;margin:-1px;padding:0;position:absolute;overflow:hidden}@keyframes pi-fade-in{0%{opacity:0}}@keyframes pi-dialog-in{0%{opacity:0;transform:translate(-50%,calc(8px - 50%))}}@keyframes pi-drawer-in{0%{opacity:0;transform:translate(18px)}}@media(max-width:1100px){.pi-toolbar{flex-wrap:wrap}.pi-search{max-width:none}.pi-current-page{order:4;margin-left:0;margin-right:auto}}@media(max-width:899px){.pi-page{padding:18px}.pi-page-header{align-items:stretch}.pi-page-header .pi-button{min-height:44px}.pi-authority{grid-template-columns:auto 1fr}.pi-read-only{grid-column:2;justify-self:start}.pi-toolbar{align-items:stretch}.pi-search{flex-basis:100%;height:44px}.pi-filter{flex:1}.pi-filter .pi-select{width:100%;height:44px}.pi-columns summary,.pi-toolbar>.pi-button{height:44px}.pi-current-page{flex-basis:100%}.pi-table{display:none}.pi-mobile-list{display:block}.pi-table-region,.pi-state{min-height:280px}.pi-pagination{flex-direction:column;align-items:flex-start;gap:9px}.pi-pagination>div{justify-content:space-between;width:100%}.pi-pagination .pi-button{min-height:44px}.pi-drawer{width:100vw;max-width:none}.pi-permission-row{grid-template-columns:minmax(0,1fr)}.pi-permission-row .pi-select{width:100%}.pi-field-rule-list>div{grid-template-columns:minmax(0,1fr) auto auto}.pi-field-rule-list>div>span{grid-area:2/1/auto/-1}.pi-impact-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:620px){.pi-heading-actions{flex-wrap:wrap;width:100%}.pi-heading-actions .pi-button{flex:auto}.pi-page{padding:14px}.pi-page-header{flex-direction:column}.pi-page-header .pi-button{width:100%}.pi-authority{align-items:start}.pi-dialog,.pi-alert-dialog{border-radius:12px 12px 0 0;width:100vw;max-height:calc(100vh - 16px);animation:.18s ease-out pi-sheet-in;top:auto;bottom:0;left:0;transform:none}.pi-definition{grid-template-columns:1fr;gap:3px}.pi-form-grid{grid-template-columns:1fr}.pi-form-grid .pi-field:nth-child(4){grid-column:auto}.pi-definition>span:last-child{text-align:left}.pi-drawer-actions{flex-direction:column}.pi-drawer-actions .pi-button{width:100%;min-height:44px}.pi-role-editor-grid,.pi-role-facts{grid-template-columns:1fr}.pi-role-editor-grid .pi-field:nth-child(3),.pi-role-editor-grid .pi-field:last-child{grid-column:auto}.pi-policy-section>header,.pi-role-impact-preview>header{flex-direction:column;align-items:stretch}.pi-policy-section>header .pi-button,.pi-role-impact-preview>header .pi-button{width:100%}}@keyframes pi-sheet-in{0%{opacity:0;transform:translateY(18px)}}@media(prefers-reduced-motion:reduce){.pi-overlay,.pi-dialog,.pi-alert-dialog,.pi-drawer,.pi-spinner{animation:none}.pi-button,.pi-input,.pi-select,.pi-textarea{transition:none}}";
var v = Mf();
const Tv = /* @__PURE__ */ y1(v), Ra = /* @__PURE__ */ h1({
  __proto__: null,
  default: Tv
}, [v]);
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
function Pi(n, l) {
  return typeof n == "function" ? n(l) : n;
}
function nn(n, l) {
  return (s) => {
    l.setState((o) => ({
      ...o,
      [n]: Pi(s, o[n])
    }));
  };
}
function Is(n) {
  return n instanceof Function;
}
function j1(n) {
  return Array.isArray(n) && n.every((l) => typeof l == "number");
}
function T1(n, l) {
  const s = [], o = (d) => {
    d.forEach((f) => {
      s.push(f);
      const g = l(f);
      g != null && g.length && o(g);
    });
  };
  return o(n), s;
}
function he(n, l, s) {
  let o = [], d;
  return (f) => {
    let g;
    s.key && s.debug && (g = Date.now());
    const h = n(f);
    if (!(h.length !== o.length || h.some((C, y) => o[y] !== C)))
      return d;
    o = h;
    let x;
    if (s.key && s.debug && (x = Date.now()), d = l(...h), s == null || s.onChange == null || s.onChange(d), s.key && s.debug && s != null && s.debug()) {
      const C = Math.round((Date.now() - g) * 100) / 100, y = Math.round((Date.now() - x) * 100) / 100, E = y / 16, j = (D, z) => {
        for (D = String(D); D.length < z; )
          D = " " + D;
        return D;
      };
      console.info(`%c⏱ ${j(y, 5)} /${j(C, 5)} ms`, `
            font-size: .6rem;
            font-weight: bold;
            color: hsl(${Math.max(0, Math.min(120 - 120 * E, 120))}deg 100% 31%);`, s == null ? void 0 : s.key);
    }
    return d;
  };
}
function ye(n, l, s, o) {
  return {
    debug: () => {
      var d;
      return (d = n == null ? void 0 : n.debugAll) != null ? d : n[l];
    },
    key: !1,
    onChange: o
  };
}
function O1(n, l, s, o) {
  const d = () => {
    var g;
    return (g = f.getValue()) != null ? g : n.options.renderFallbackValue;
  }, f = {
    id: `${l.id}_${s.id}`,
    row: l,
    column: s,
    getValue: () => l.getValue(o),
    renderValue: d,
    getContext: he(() => [n, s, l, f], (g, h, b, x) => ({
      table: g,
      column: h,
      row: b,
      cell: x,
      getValue: x.getValue,
      renderValue: x.renderValue
    }), ye(n.options, "debugCells"))
  };
  return n._features.forEach((g) => {
    g.createCell == null || g.createCell(f, s, l, n);
  }, {}), f;
}
function N1(n, l, s, o) {
  var d, f;
  const h = {
    ...n._getDefaultColumnDef(),
    ...l
  }, b = h.accessorKey;
  let x = (d = (f = h.id) != null ? f : b ? typeof String.prototype.replaceAll == "function" ? b.replaceAll(".", "_") : b.replace(/\./g, "_") : void 0) != null ? d : typeof h.header == "string" ? h.header : void 0, C;
  if (h.accessorFn ? C = h.accessorFn : b && (b.includes(".") ? C = (E) => {
    let j = E;
    for (const z of b.split(".")) {
      var D;
      j = (D = j) == null ? void 0 : D[z];
    }
    return j;
  } : C = (E) => E[h.accessorKey]), !x)
    throw new Error();
  let y = {
    id: `${String(x)}`,
    accessorFn: C,
    parent: o,
    depth: s,
    columnDef: h,
    columns: [],
    getFlatColumns: he(() => [!0], () => {
      var E;
      return [y, ...(E = y.columns) == null ? void 0 : E.flatMap((j) => j.getFlatColumns())];
    }, ye(n.options, "debugColumns")),
    getLeafColumns: he(() => [n._getOrderColumnsFn()], (E) => {
      var j;
      if ((j = y.columns) != null && j.length) {
        let D = y.columns.flatMap((z) => z.getLeafColumns());
        return E(D);
      }
      return [y];
    }, ye(n.options, "debugColumns"))
  };
  for (const E of n._features)
    E.createColumn == null || E.createColumn(y, n);
  return y;
}
const Tt = "debugHeaders";
function Gy(n, l, s) {
  var o;
  let f = {
    id: (o = s.id) != null ? o : l.id,
    column: l,
    index: s.index,
    isPlaceholder: !!s.isPlaceholder,
    placeholderId: s.placeholderId,
    depth: s.depth,
    subHeaders: [],
    colSpan: 0,
    rowSpan: 0,
    headerGroup: null,
    getLeafHeaders: () => {
      const g = [], h = (b) => {
        b.subHeaders && b.subHeaders.length && b.subHeaders.map(h), g.push(b);
      };
      return h(f), g;
    },
    getContext: () => ({
      table: n,
      header: f,
      column: l
    })
  };
  return n._features.forEach((g) => {
    g.createHeader == null || g.createHeader(f, n);
  }), f;
}
const A1 = {
  createTable: (n) => {
    n.getHeaderGroups = he(() => [n.getAllColumns(), n.getVisibleLeafColumns(), n.getState().columnPinning.left, n.getState().columnPinning.right], (l, s, o, d) => {
      var f, g;
      const h = (f = o == null ? void 0 : o.map((y) => s.find((E) => E.id === y)).filter(Boolean)) != null ? f : [], b = (g = d == null ? void 0 : d.map((y) => s.find((E) => E.id === y)).filter(Boolean)) != null ? g : [], x = s.filter((y) => !(o != null && o.includes(y.id)) && !(d != null && d.includes(y.id)));
      return ys(l, [...h, ...x, ...b], n);
    }, ye(n.options, Tt)), n.getCenterHeaderGroups = he(() => [n.getAllColumns(), n.getVisibleLeafColumns(), n.getState().columnPinning.left, n.getState().columnPinning.right], (l, s, o, d) => (s = s.filter((f) => !(o != null && o.includes(f.id)) && !(d != null && d.includes(f.id))), ys(l, s, n, "center")), ye(n.options, Tt)), n.getLeftHeaderGroups = he(() => [n.getAllColumns(), n.getVisibleLeafColumns(), n.getState().columnPinning.left], (l, s, o) => {
      var d;
      const f = (d = o == null ? void 0 : o.map((g) => s.find((h) => h.id === g)).filter(Boolean)) != null ? d : [];
      return ys(l, f, n, "left");
    }, ye(n.options, Tt)), n.getRightHeaderGroups = he(() => [n.getAllColumns(), n.getVisibleLeafColumns(), n.getState().columnPinning.right], (l, s, o) => {
      var d;
      const f = (d = o == null ? void 0 : o.map((g) => s.find((h) => h.id === g)).filter(Boolean)) != null ? d : [];
      return ys(l, f, n, "right");
    }, ye(n.options, Tt)), n.getFooterGroups = he(() => [n.getHeaderGroups()], (l) => [...l].reverse(), ye(n.options, Tt)), n.getLeftFooterGroups = he(() => [n.getLeftHeaderGroups()], (l) => [...l].reverse(), ye(n.options, Tt)), n.getCenterFooterGroups = he(() => [n.getCenterHeaderGroups()], (l) => [...l].reverse(), ye(n.options, Tt)), n.getRightFooterGroups = he(() => [n.getRightHeaderGroups()], (l) => [...l].reverse(), ye(n.options, Tt)), n.getFlatHeaders = he(() => [n.getHeaderGroups()], (l) => l.map((s) => s.headers).flat(), ye(n.options, Tt)), n.getLeftFlatHeaders = he(() => [n.getLeftHeaderGroups()], (l) => l.map((s) => s.headers).flat(), ye(n.options, Tt)), n.getCenterFlatHeaders = he(() => [n.getCenterHeaderGroups()], (l) => l.map((s) => s.headers).flat(), ye(n.options, Tt)), n.getRightFlatHeaders = he(() => [n.getRightHeaderGroups()], (l) => l.map((s) => s.headers).flat(), ye(n.options, Tt)), n.getCenterLeafHeaders = he(() => [n.getCenterFlatHeaders()], (l) => l.filter((s) => {
      var o;
      return !((o = s.subHeaders) != null && o.length);
    }), ye(n.options, Tt)), n.getLeftLeafHeaders = he(() => [n.getLeftFlatHeaders()], (l) => l.filter((s) => {
      var o;
      return !((o = s.subHeaders) != null && o.length);
    }), ye(n.options, Tt)), n.getRightLeafHeaders = he(() => [n.getRightFlatHeaders()], (l) => l.filter((s) => {
      var o;
      return !((o = s.subHeaders) != null && o.length);
    }), ye(n.options, Tt)), n.getLeafHeaders = he(() => [n.getLeftHeaderGroups(), n.getCenterHeaderGroups(), n.getRightHeaderGroups()], (l, s, o) => {
      var d, f, g, h, b, x;
      return [...(d = (f = l[0]) == null ? void 0 : f.headers) != null ? d : [], ...(g = (h = s[0]) == null ? void 0 : h.headers) != null ? g : [], ...(b = (x = o[0]) == null ? void 0 : x.headers) != null ? b : []].map((C) => C.getLeafHeaders()).flat();
    }, ye(n.options, Tt));
  }
};
function ys(n, l, s, o) {
  var d, f;
  let g = 0;
  const h = function(E, j) {
    j === void 0 && (j = 1), g = Math.max(g, j), E.filter((D) => D.getIsVisible()).forEach((D) => {
      var z;
      (z = D.columns) != null && z.length && h(D.columns, j + 1);
    }, 0);
  };
  h(n);
  let b = [];
  const x = (E, j) => {
    const D = {
      depth: j,
      id: [o, `${j}`].filter(Boolean).join("_"),
      headers: []
    }, z = [];
    E.forEach((U) => {
      const M = [...z].reverse()[0], F = U.column.depth === D.depth;
      let G, te = !1;
      if (F && U.column.parent ? G = U.column.parent : (G = U.column, te = !0), M && (M == null ? void 0 : M.column) === G)
        M.subHeaders.push(U);
      else {
        const N = Gy(s, G, {
          id: [o, j, G.id, U == null ? void 0 : U.id].filter(Boolean).join("_"),
          isPlaceholder: te,
          placeholderId: te ? `${z.filter((K) => K.column === G).length}` : void 0,
          depth: j,
          index: z.length
        });
        N.subHeaders.push(U), z.push(N);
      }
      D.headers.push(U), U.headerGroup = D;
    }), b.push(D), j > 0 && x(z, j - 1);
  }, C = l.map((E, j) => Gy(s, E, {
    depth: g,
    index: j
  }));
  x(C, g - 1), b.reverse();
  const y = (E) => E.filter((D) => D.column.getIsVisible()).map((D) => {
    let z = 0, U = 0, M = [0];
    D.subHeaders && D.subHeaders.length ? (M = [], y(D.subHeaders).forEach((G) => {
      let {
        colSpan: te,
        rowSpan: N
      } = G;
      z += te, M.push(N);
    })) : z = 1;
    const F = Math.min(...M);
    return U = U + F, D.colSpan = z, D.rowSpan = U, {
      colSpan: z,
      rowSpan: U
    };
  });
  return y((d = (f = b[0]) == null ? void 0 : f.headers) != null ? d : []), b;
}
const D1 = (n, l, s, o, d, f, g) => {
  let h = {
    id: l,
    index: o,
    original: s,
    depth: d,
    parentId: g,
    _valuesCache: {},
    _uniqueValuesCache: {},
    getValue: (b) => {
      if (h._valuesCache.hasOwnProperty(b))
        return h._valuesCache[b];
      const x = n.getColumn(b);
      if (x != null && x.accessorFn)
        return h._valuesCache[b] = x.accessorFn(h.original, o), h._valuesCache[b];
    },
    getUniqueValues: (b) => {
      if (h._uniqueValuesCache.hasOwnProperty(b))
        return h._uniqueValuesCache[b];
      const x = n.getColumn(b);
      if (x != null && x.accessorFn)
        return x.columnDef.getUniqueValues ? (h._uniqueValuesCache[b] = x.columnDef.getUniqueValues(h.original, o), h._uniqueValuesCache[b]) : (h._uniqueValuesCache[b] = [h.getValue(b)], h._uniqueValuesCache[b]);
    },
    renderValue: (b) => {
      var x;
      return (x = h.getValue(b)) != null ? x : n.options.renderFallbackValue;
    },
    subRows: [],
    getLeafRows: () => T1(h.subRows, (b) => b.subRows),
    getParentRow: () => h.parentId ? n.getRow(h.parentId, !0) : void 0,
    getParentRows: () => {
      let b = [], x = h;
      for (; ; ) {
        const C = x.getParentRow();
        if (!C) break;
        b.push(C), x = C;
      }
      return b.reverse();
    },
    getAllCells: he(() => [n.getAllLeafColumns()], (b) => b.map((x) => O1(n, h, x, x.id)), ye(n.options, "debugRows")),
    _getAllCellsByColumnId: he(() => [h.getAllCells()], (b) => b.reduce((x, C) => (x[C.column.id] = C, x), {}), ye(n.options, "debugRows"))
  };
  for (let b = 0; b < n._features.length; b++) {
    const x = n._features[b];
    x == null || x.createRow == null || x.createRow(h, n);
  }
  return h;
}, M1 = {
  createColumn: (n, l) => {
    n._getFacetedRowModel = l.options.getFacetedRowModel && l.options.getFacetedRowModel(l, n.id), n.getFacetedRowModel = () => n._getFacetedRowModel ? n._getFacetedRowModel() : l.getPreFilteredRowModel(), n._getFacetedUniqueValues = l.options.getFacetedUniqueValues && l.options.getFacetedUniqueValues(l, n.id), n.getFacetedUniqueValues = () => n._getFacetedUniqueValues ? n._getFacetedUniqueValues() : /* @__PURE__ */ new Map(), n._getFacetedMinMaxValues = l.options.getFacetedMinMaxValues && l.options.getFacetedMinMaxValues(l, n.id), n.getFacetedMinMaxValues = () => {
      if (n._getFacetedMinMaxValues)
        return n._getFacetedMinMaxValues();
    };
  }
}, Ov = (n, l, s) => {
  var o, d;
  const f = s == null || (o = s.toString()) == null ? void 0 : o.toLowerCase();
  return !!(!((d = n.getValue(l)) == null || (d = d.toString()) == null || (d = d.toLowerCase()) == null) && d.includes(f));
};
Ov.autoRemove = (n) => En(n);
const Nv = (n, l, s) => {
  var o;
  return !!(!((o = n.getValue(l)) == null || (o = o.toString()) == null) && o.includes(s));
};
Nv.autoRemove = (n) => En(n);
const Av = (n, l, s) => {
  var o;
  return ((o = n.getValue(l)) == null || (o = o.toString()) == null ? void 0 : o.toLowerCase()) === (s == null ? void 0 : s.toLowerCase());
};
Av.autoRemove = (n) => En(n);
const Dv = (n, l, s) => {
  var o;
  return (o = n.getValue(l)) == null ? void 0 : o.includes(s);
};
Dv.autoRemove = (n) => En(n);
const Mv = (n, l, s) => !s.some((o) => {
  var d;
  return !((d = n.getValue(l)) != null && d.includes(o));
});
Mv.autoRemove = (n) => En(n) || !(n != null && n.length);
const Hv = (n, l, s) => s.some((o) => {
  var d;
  return (d = n.getValue(l)) == null ? void 0 : d.includes(o);
});
Hv.autoRemove = (n) => En(n) || !(n != null && n.length);
const kv = (n, l, s) => n.getValue(l) === s;
kv.autoRemove = (n) => En(n);
const Uv = (n, l, s) => n.getValue(l) == s;
Uv.autoRemove = (n) => En(n);
const Hf = (n, l, s) => {
  let [o, d] = s;
  const f = n.getValue(l);
  return f >= o && f <= d;
};
Hf.resolveFilterValue = (n) => {
  let [l, s] = n, o = typeof l != "number" ? parseFloat(l) : l, d = typeof s != "number" ? parseFloat(s) : s, f = l === null || Number.isNaN(o) ? -1 / 0 : o, g = s === null || Number.isNaN(d) ? 1 / 0 : d;
  if (f > g) {
    const h = f;
    f = g, g = h;
  }
  return [f, g];
};
Hf.autoRemove = (n) => En(n) || En(n[0]) && En(n[1]);
const oi = {
  includesString: Ov,
  includesStringSensitive: Nv,
  equalsString: Av,
  arrIncludes: Dv,
  arrIncludesAll: Mv,
  arrIncludesSome: Hv,
  equals: kv,
  weakEquals: Uv,
  inNumberRange: Hf
};
function En(n) {
  return n == null || n === "";
}
const H1 = {
  getDefaultColumnDef: () => ({
    filterFn: "auto"
  }),
  getInitialState: (n) => ({
    columnFilters: [],
    ...n
  }),
  getDefaultOptions: (n) => ({
    onColumnFiltersChange: nn("columnFilters", n),
    filterFromLeafRows: !1,
    maxLeafRowFilterDepth: 100
  }),
  createColumn: (n, l) => {
    n.getAutoFilterFn = () => {
      const s = l.getCoreRowModel().flatRows[0], o = s == null ? void 0 : s.getValue(n.id);
      return typeof o == "string" ? oi.includesString : typeof o == "number" ? oi.inNumberRange : typeof o == "boolean" || o !== null && typeof o == "object" ? oi.equals : Array.isArray(o) ? oi.arrIncludes : oi.weakEquals;
    }, n.getFilterFn = () => {
      var s, o;
      return Is(n.columnDef.filterFn) ? n.columnDef.filterFn : n.columnDef.filterFn === "auto" ? n.getAutoFilterFn() : (
        // @ts-ignore
        (s = (o = l.options.filterFns) == null ? void 0 : o[n.columnDef.filterFn]) != null ? s : oi[n.columnDef.filterFn]
      );
    }, n.getCanFilter = () => {
      var s, o, d;
      return ((s = n.columnDef.enableColumnFilter) != null ? s : !0) && ((o = l.options.enableColumnFilters) != null ? o : !0) && ((d = l.options.enableFilters) != null ? d : !0) && !!n.accessorFn;
    }, n.getIsFiltered = () => n.getFilterIndex() > -1, n.getFilterValue = () => {
      var s;
      return (s = l.getState().columnFilters) == null || (s = s.find((o) => o.id === n.id)) == null ? void 0 : s.value;
    }, n.getFilterIndex = () => {
      var s, o;
      return (s = (o = l.getState().columnFilters) == null ? void 0 : o.findIndex((d) => d.id === n.id)) != null ? s : -1;
    }, n.setFilterValue = (s) => {
      l.setColumnFilters((o) => {
        const d = n.getFilterFn(), f = o == null ? void 0 : o.find((C) => C.id === n.id), g = Pi(s, f ? f.value : void 0);
        if (Ky(d, g, n)) {
          var h;
          return (h = o == null ? void 0 : o.filter((C) => C.id !== n.id)) != null ? h : [];
        }
        const b = {
          id: n.id,
          value: g
        };
        if (f) {
          var x;
          return (x = o == null ? void 0 : o.map((C) => C.id === n.id ? b : C)) != null ? x : [];
        }
        return o != null && o.length ? [...o, b] : [b];
      });
    };
  },
  createRow: (n, l) => {
    n.columnFilters = {}, n.columnFiltersMeta = {};
  },
  createTable: (n) => {
    n.setColumnFilters = (l) => {
      const s = n.getAllLeafColumns(), o = (d) => {
        var f;
        return (f = Pi(l, d)) == null ? void 0 : f.filter((g) => {
          const h = s.find((b) => b.id === g.id);
          if (h) {
            const b = h.getFilterFn();
            if (Ky(b, g.value, h))
              return !1;
          }
          return !0;
        });
      };
      n.options.onColumnFiltersChange == null || n.options.onColumnFiltersChange(o);
    }, n.resetColumnFilters = (l) => {
      var s, o;
      n.setColumnFilters(l ? [] : (s = (o = n.initialState) == null ? void 0 : o.columnFilters) != null ? s : []);
    }, n.getPreFilteredRowModel = () => n.getCoreRowModel(), n.getFilteredRowModel = () => (!n._getFilteredRowModel && n.options.getFilteredRowModel && (n._getFilteredRowModel = n.options.getFilteredRowModel(n)), n.options.manualFiltering || !n._getFilteredRowModel ? n.getPreFilteredRowModel() : n._getFilteredRowModel());
  }
};
function Ky(n, l, s) {
  return (n && n.autoRemove ? n.autoRemove(l, s) : !1) || typeof l > "u" || typeof l == "string" && !l;
}
const k1 = (n, l, s) => s.reduce((o, d) => {
  const f = d.getValue(n);
  return o + (typeof f == "number" ? f : 0);
}, 0), U1 = (n, l, s) => {
  let o;
  return s.forEach((d) => {
    const f = d.getValue(n);
    f != null && (o > f || o === void 0 && f >= f) && (o = f);
  }), o;
}, L1 = (n, l, s) => {
  let o;
  return s.forEach((d) => {
    const f = d.getValue(n);
    f != null && (o < f || o === void 0 && f >= f) && (o = f);
  }), o;
}, B1 = (n, l, s) => {
  let o, d;
  return s.forEach((f) => {
    const g = f.getValue(n);
    g != null && (o === void 0 ? g >= g && (o = d = g) : (o > g && (o = g), d < g && (d = g)));
  }), [o, d];
}, V1 = (n, l) => {
  let s = 0, o = 0;
  if (l.forEach((d) => {
    let f = d.getValue(n);
    f != null && (f = +f) >= f && (++s, o += f);
  }), s) return o / s;
}, I1 = (n, l) => {
  if (!l.length)
    return;
  const s = l.map((f) => f.getValue(n));
  if (!j1(s))
    return;
  if (s.length === 1)
    return s[0];
  const o = Math.floor(s.length / 2), d = s.sort((f, g) => f - g);
  return s.length % 2 !== 0 ? d[o] : (d[o - 1] + d[o]) / 2;
}, q1 = (n, l) => Array.from(new Set(l.map((s) => s.getValue(n))).values()), G1 = (n, l) => new Set(l.map((s) => s.getValue(n))).size, K1 = (n, l) => l.length, Vd = {
  sum: k1,
  min: U1,
  max: L1,
  extent: B1,
  mean: V1,
  median: I1,
  unique: q1,
  uniqueCount: G1,
  count: K1
}, F1 = {
  getDefaultColumnDef: () => ({
    aggregatedCell: (n) => {
      var l, s;
      return (l = (s = n.getValue()) == null || s.toString == null ? void 0 : s.toString()) != null ? l : null;
    },
    aggregationFn: "auto"
  }),
  getInitialState: (n) => ({
    grouping: [],
    ...n
  }),
  getDefaultOptions: (n) => ({
    onGroupingChange: nn("grouping", n),
    groupedColumnMode: "reorder"
  }),
  createColumn: (n, l) => {
    n.toggleGrouping = () => {
      l.setGrouping((s) => s != null && s.includes(n.id) ? s.filter((o) => o !== n.id) : [...s ?? [], n.id]);
    }, n.getCanGroup = () => {
      var s, o;
      return ((s = n.columnDef.enableGrouping) != null ? s : !0) && ((o = l.options.enableGrouping) != null ? o : !0) && (!!n.accessorFn || !!n.columnDef.getGroupingValue);
    }, n.getIsGrouped = () => {
      var s;
      return (s = l.getState().grouping) == null ? void 0 : s.includes(n.id);
    }, n.getGroupedIndex = () => {
      var s;
      return (s = l.getState().grouping) == null ? void 0 : s.indexOf(n.id);
    }, n.getToggleGroupingHandler = () => {
      const s = n.getCanGroup();
      return () => {
        s && n.toggleGrouping();
      };
    }, n.getAutoAggregationFn = () => {
      const s = l.getCoreRowModel().flatRows[0], o = s == null ? void 0 : s.getValue(n.id);
      if (typeof o == "number")
        return Vd.sum;
      if (Object.prototype.toString.call(o) === "[object Date]")
        return Vd.extent;
    }, n.getAggregationFn = () => {
      var s, o;
      if (!n)
        throw new Error();
      return Is(n.columnDef.aggregationFn) ? n.columnDef.aggregationFn : n.columnDef.aggregationFn === "auto" ? n.getAutoAggregationFn() : (s = (o = l.options.aggregationFns) == null ? void 0 : o[n.columnDef.aggregationFn]) != null ? s : Vd[n.columnDef.aggregationFn];
    };
  },
  createTable: (n) => {
    n.setGrouping = (l) => n.options.onGroupingChange == null ? void 0 : n.options.onGroupingChange(l), n.resetGrouping = (l) => {
      var s, o;
      n.setGrouping(l ? [] : (s = (o = n.initialState) == null ? void 0 : o.grouping) != null ? s : []);
    }, n.getPreGroupedRowModel = () => n.getFilteredRowModel(), n.getGroupedRowModel = () => (!n._getGroupedRowModel && n.options.getGroupedRowModel && (n._getGroupedRowModel = n.options.getGroupedRowModel(n)), n.options.manualGrouping || !n._getGroupedRowModel ? n.getPreGroupedRowModel() : n._getGroupedRowModel());
  },
  createRow: (n, l) => {
    n.getIsGrouped = () => !!n.groupingColumnId, n.getGroupingValue = (s) => {
      if (n._groupingValuesCache.hasOwnProperty(s))
        return n._groupingValuesCache[s];
      const o = l.getColumn(s);
      return o != null && o.columnDef.getGroupingValue ? (n._groupingValuesCache[s] = o.columnDef.getGroupingValue(n.original), n._groupingValuesCache[s]) : n.getValue(s);
    }, n._groupingValuesCache = {};
  },
  createCell: (n, l, s, o) => {
    n.getIsGrouped = () => l.getIsGrouped() && l.id === s.groupingColumnId, n.getIsPlaceholder = () => !n.getIsGrouped() && l.getIsGrouped(), n.getIsAggregated = () => {
      var d;
      return !n.getIsGrouped() && !n.getIsPlaceholder() && !!((d = s.subRows) != null && d.length);
    };
  }
};
function Y1(n, l, s) {
  if (!(l != null && l.length) || !s)
    return n;
  const o = n.filter((f) => !l.includes(f.id));
  return s === "remove" ? o : [...l.map((f) => n.find((g) => g.id === f)).filter(Boolean), ...o];
}
const $1 = {
  getInitialState: (n) => ({
    columnOrder: [],
    ...n
  }),
  getDefaultOptions: (n) => ({
    onColumnOrderChange: nn("columnOrder", n)
  }),
  createColumn: (n, l) => {
    n.getIndex = he((s) => [Mr(l, s)], (s) => s.findIndex((o) => o.id === n.id), ye(l.options, "debugColumns")), n.getIsFirstColumn = (s) => {
      var o;
      return ((o = Mr(l, s)[0]) == null ? void 0 : o.id) === n.id;
    }, n.getIsLastColumn = (s) => {
      var o;
      const d = Mr(l, s);
      return ((o = d[d.length - 1]) == null ? void 0 : o.id) === n.id;
    };
  },
  createTable: (n) => {
    n.setColumnOrder = (l) => n.options.onColumnOrderChange == null ? void 0 : n.options.onColumnOrderChange(l), n.resetColumnOrder = (l) => {
      var s;
      n.setColumnOrder(l ? [] : (s = n.initialState.columnOrder) != null ? s : []);
    }, n._getOrderColumnsFn = he(() => [n.getState().columnOrder, n.getState().grouping, n.options.groupedColumnMode], (l, s, o) => (d) => {
      let f = [];
      if (!(l != null && l.length))
        f = d;
      else {
        const g = [...l], h = [...d];
        for (; h.length && g.length; ) {
          const b = g.shift(), x = h.findIndex((C) => C.id === b);
          x > -1 && f.push(h.splice(x, 1)[0]);
        }
        f = [...f, ...h];
      }
      return Y1(f, s, o);
    }, ye(n.options, "debugTable"));
  }
}, Id = () => ({
  left: [],
  right: []
}), X1 = {
  getInitialState: (n) => ({
    columnPinning: Id(),
    ...n
  }),
  getDefaultOptions: (n) => ({
    onColumnPinningChange: nn("columnPinning", n)
  }),
  createColumn: (n, l) => {
    n.pin = (s) => {
      const o = n.getLeafColumns().map((d) => d.id).filter(Boolean);
      l.setColumnPinning((d) => {
        var f, g;
        if (s === "right") {
          var h, b;
          return {
            left: ((h = d == null ? void 0 : d.left) != null ? h : []).filter((y) => !(o != null && o.includes(y))),
            right: [...((b = d == null ? void 0 : d.right) != null ? b : []).filter((y) => !(o != null && o.includes(y))), ...o]
          };
        }
        if (s === "left") {
          var x, C;
          return {
            left: [...((x = d == null ? void 0 : d.left) != null ? x : []).filter((y) => !(o != null && o.includes(y))), ...o],
            right: ((C = d == null ? void 0 : d.right) != null ? C : []).filter((y) => !(o != null && o.includes(y)))
          };
        }
        return {
          left: ((f = d == null ? void 0 : d.left) != null ? f : []).filter((y) => !(o != null && o.includes(y))),
          right: ((g = d == null ? void 0 : d.right) != null ? g : []).filter((y) => !(o != null && o.includes(y)))
        };
      });
    }, n.getCanPin = () => n.getLeafColumns().some((o) => {
      var d, f, g;
      return ((d = o.columnDef.enablePinning) != null ? d : !0) && ((f = (g = l.options.enableColumnPinning) != null ? g : l.options.enablePinning) != null ? f : !0);
    }), n.getIsPinned = () => {
      const s = n.getLeafColumns().map((h) => h.id), {
        left: o,
        right: d
      } = l.getState().columnPinning, f = s.some((h) => o == null ? void 0 : o.includes(h)), g = s.some((h) => d == null ? void 0 : d.includes(h));
      return f ? "left" : g ? "right" : !1;
    }, n.getPinnedIndex = () => {
      var s, o;
      const d = n.getIsPinned();
      return d ? (s = (o = l.getState().columnPinning) == null || (o = o[d]) == null ? void 0 : o.indexOf(n.id)) != null ? s : -1 : 0;
    };
  },
  createRow: (n, l) => {
    n.getCenterVisibleCells = he(() => [n._getAllVisibleCells(), l.getState().columnPinning.left, l.getState().columnPinning.right], (s, o, d) => {
      const f = [...o ?? [], ...d ?? []];
      return s.filter((g) => !f.includes(g.column.id));
    }, ye(l.options, "debugRows")), n.getLeftVisibleCells = he(() => [n._getAllVisibleCells(), l.getState().columnPinning.left], (s, o) => (o ?? []).map((f) => s.find((g) => g.column.id === f)).filter(Boolean).map((f) => ({
      ...f,
      position: "left"
    })), ye(l.options, "debugRows")), n.getRightVisibleCells = he(() => [n._getAllVisibleCells(), l.getState().columnPinning.right], (s, o) => (o ?? []).map((f) => s.find((g) => g.column.id === f)).filter(Boolean).map((f) => ({
      ...f,
      position: "right"
    })), ye(l.options, "debugRows"));
  },
  createTable: (n) => {
    n.setColumnPinning = (l) => n.options.onColumnPinningChange == null ? void 0 : n.options.onColumnPinningChange(l), n.resetColumnPinning = (l) => {
      var s, o;
      return n.setColumnPinning(l ? Id() : (s = (o = n.initialState) == null ? void 0 : o.columnPinning) != null ? s : Id());
    }, n.getIsSomeColumnsPinned = (l) => {
      var s;
      const o = n.getState().columnPinning;
      if (!l) {
        var d, f;
        return !!((d = o.left) != null && d.length || (f = o.right) != null && f.length);
      }
      return !!((s = o[l]) != null && s.length);
    }, n.getLeftLeafColumns = he(() => [n.getAllLeafColumns(), n.getState().columnPinning.left], (l, s) => (s ?? []).map((o) => l.find((d) => d.id === o)).filter(Boolean), ye(n.options, "debugColumns")), n.getRightLeafColumns = he(() => [n.getAllLeafColumns(), n.getState().columnPinning.right], (l, s) => (s ?? []).map((o) => l.find((d) => d.id === o)).filter(Boolean), ye(n.options, "debugColumns")), n.getCenterLeafColumns = he(() => [n.getAllLeafColumns(), n.getState().columnPinning.left, n.getState().columnPinning.right], (l, s, o) => {
      const d = [...s ?? [], ...o ?? []];
      return l.filter((f) => !d.includes(f.id));
    }, ye(n.options, "debugColumns"));
  }
};
function P1(n) {
  return n || (typeof document < "u" ? document : null);
}
const vs = {
  size: 150,
  minSize: 20,
  maxSize: Number.MAX_SAFE_INTEGER
}, qd = () => ({
  startOffset: null,
  startSize: null,
  deltaOffset: null,
  deltaPercentage: null,
  isResizingColumn: !1,
  columnSizingStart: []
}), Z1 = {
  getDefaultColumnDef: () => vs,
  getInitialState: (n) => ({
    columnSizing: {},
    columnSizingInfo: qd(),
    ...n
  }),
  getDefaultOptions: (n) => ({
    columnResizeMode: "onEnd",
    columnResizeDirection: "ltr",
    onColumnSizingChange: nn("columnSizing", n),
    onColumnSizingInfoChange: nn("columnSizingInfo", n)
  }),
  createColumn: (n, l) => {
    n.getSize = () => {
      var s, o, d;
      const f = l.getState().columnSizing[n.id];
      return Math.min(Math.max((s = n.columnDef.minSize) != null ? s : vs.minSize, (o = f ?? n.columnDef.size) != null ? o : vs.size), (d = n.columnDef.maxSize) != null ? d : vs.maxSize);
    }, n.getStart = he((s) => [s, Mr(l, s), l.getState().columnSizing], (s, o) => o.slice(0, n.getIndex(s)).reduce((d, f) => d + f.getSize(), 0), ye(l.options, "debugColumns")), n.getAfter = he((s) => [s, Mr(l, s), l.getState().columnSizing], (s, o) => o.slice(n.getIndex(s) + 1).reduce((d, f) => d + f.getSize(), 0), ye(l.options, "debugColumns")), n.resetSize = () => {
      l.setColumnSizing((s) => {
        let {
          [n.id]: o,
          ...d
        } = s;
        return d;
      });
    }, n.getCanResize = () => {
      var s, o;
      return ((s = n.columnDef.enableResizing) != null ? s : !0) && ((o = l.options.enableColumnResizing) != null ? o : !0);
    }, n.getIsResizing = () => l.getState().columnSizingInfo.isResizingColumn === n.id;
  },
  createHeader: (n, l) => {
    n.getSize = () => {
      let s = 0;
      const o = (d) => {
        if (d.subHeaders.length)
          d.subHeaders.forEach(o);
        else {
          var f;
          s += (f = d.column.getSize()) != null ? f : 0;
        }
      };
      return o(n), s;
    }, n.getStart = () => {
      if (n.index > 0) {
        const s = n.headerGroup.headers[n.index - 1];
        return s.getStart() + s.getSize();
      }
      return 0;
    }, n.getResizeHandler = (s) => {
      const o = l.getColumn(n.column.id), d = o == null ? void 0 : o.getCanResize();
      return (f) => {
        if (!o || !d || (f.persist == null || f.persist(), Gd(f) && f.touches && f.touches.length > 1))
          return;
        const g = n.getSize(), h = n ? n.getLeafHeaders().map((M) => [M.column.id, M.column.getSize()]) : [[o.id, o.getSize()]], b = Gd(f) ? Math.round(f.touches[0].clientX) : f.clientX, x = {}, C = (M, F) => {
          typeof F == "number" && (l.setColumnSizingInfo((G) => {
            var te, N;
            const K = l.options.columnResizeDirection === "rtl" ? -1 : 1, I = (F - ((te = G == null ? void 0 : G.startOffset) != null ? te : 0)) * K, Y = Math.max(I / ((N = G == null ? void 0 : G.startSize) != null ? N : 0), -0.999999);
            return G.columnSizingStart.forEach((ue) => {
              let [fe, ve] = ue;
              x[fe] = Math.round(Math.max(ve + ve * Y, 0) * 100) / 100;
            }), {
              ...G,
              deltaOffset: I,
              deltaPercentage: Y
            };
          }), (l.options.columnResizeMode === "onChange" || M === "end") && l.setColumnSizing((G) => ({
            ...G,
            ...x
          })));
        }, y = (M) => C("move", M), E = (M) => {
          C("end", M), l.setColumnSizingInfo((F) => ({
            ...F,
            isResizingColumn: !1,
            startOffset: null,
            startSize: null,
            deltaOffset: null,
            deltaPercentage: null,
            columnSizingStart: []
          }));
        }, j = P1(s), D = {
          moveHandler: (M) => y(M.clientX),
          upHandler: (M) => {
            j == null || j.removeEventListener("mousemove", D.moveHandler), j == null || j.removeEventListener("mouseup", D.upHandler), E(M.clientX);
          }
        }, z = {
          moveHandler: (M) => (M.cancelable && (M.preventDefault(), M.stopPropagation()), y(M.touches[0].clientX), !1),
          upHandler: (M) => {
            var F;
            j == null || j.removeEventListener("touchmove", z.moveHandler), j == null || j.removeEventListener("touchend", z.upHandler), M.cancelable && (M.preventDefault(), M.stopPropagation()), E((F = M.touches[0]) == null ? void 0 : F.clientX);
          }
        }, U = Q1() ? {
          passive: !1
        } : !1;
        Gd(f) ? (j == null || j.addEventListener("touchmove", z.moveHandler, U), j == null || j.addEventListener("touchend", z.upHandler, U)) : (j == null || j.addEventListener("mousemove", D.moveHandler, U), j == null || j.addEventListener("mouseup", D.upHandler, U)), l.setColumnSizingInfo((M) => ({
          ...M,
          startOffset: b,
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
    n.setColumnSizing = (l) => n.options.onColumnSizingChange == null ? void 0 : n.options.onColumnSizingChange(l), n.setColumnSizingInfo = (l) => n.options.onColumnSizingInfoChange == null ? void 0 : n.options.onColumnSizingInfoChange(l), n.resetColumnSizing = (l) => {
      var s;
      n.setColumnSizing(l ? {} : (s = n.initialState.columnSizing) != null ? s : {});
    }, n.resetHeaderSizeInfo = (l) => {
      var s;
      n.setColumnSizingInfo(l ? qd() : (s = n.initialState.columnSizingInfo) != null ? s : qd());
    }, n.getTotalSize = () => {
      var l, s;
      return (l = (s = n.getHeaderGroups()[0]) == null ? void 0 : s.headers.reduce((o, d) => o + d.getSize(), 0)) != null ? l : 0;
    }, n.getLeftTotalSize = () => {
      var l, s;
      return (l = (s = n.getLeftHeaderGroups()[0]) == null ? void 0 : s.headers.reduce((o, d) => o + d.getSize(), 0)) != null ? l : 0;
    }, n.getCenterTotalSize = () => {
      var l, s;
      return (l = (s = n.getCenterHeaderGroups()[0]) == null ? void 0 : s.headers.reduce((o, d) => o + d.getSize(), 0)) != null ? l : 0;
    }, n.getRightTotalSize = () => {
      var l, s;
      return (l = (s = n.getRightHeaderGroups()[0]) == null ? void 0 : s.headers.reduce((o, d) => o + d.getSize(), 0)) != null ? l : 0;
    };
  }
};
let bs = null;
function Q1() {
  if (typeof bs == "boolean") return bs;
  let n = !1;
  try {
    const l = {
      get passive() {
        return n = !0, !1;
      }
    }, s = () => {
    };
    window.addEventListener("test", s, l), window.removeEventListener("test", s);
  } catch {
    n = !1;
  }
  return bs = n, bs;
}
function Gd(n) {
  return n.type === "touchstart";
}
const J1 = {
  getInitialState: (n) => ({
    columnVisibility: {},
    ...n
  }),
  getDefaultOptions: (n) => ({
    onColumnVisibilityChange: nn("columnVisibility", n)
  }),
  createColumn: (n, l) => {
    n.toggleVisibility = (s) => {
      n.getCanHide() && l.setColumnVisibility((o) => ({
        ...o,
        [n.id]: s ?? !n.getIsVisible()
      }));
    }, n.getIsVisible = () => {
      var s, o;
      const d = n.columns;
      return (s = d.length ? d.some((f) => f.getIsVisible()) : (o = l.getState().columnVisibility) == null ? void 0 : o[n.id]) != null ? s : !0;
    }, n.getCanHide = () => {
      var s, o;
      return ((s = n.columnDef.enableHiding) != null ? s : !0) && ((o = l.options.enableHiding) != null ? o : !0);
    }, n.getToggleVisibilityHandler = () => (s) => {
      n.toggleVisibility == null || n.toggleVisibility(s.target.checked);
    };
  },
  createRow: (n, l) => {
    n._getAllVisibleCells = he(() => [n.getAllCells(), l.getState().columnVisibility], (s) => s.filter((o) => o.column.getIsVisible()), ye(l.options, "debugRows")), n.getVisibleCells = he(() => [n.getLeftVisibleCells(), n.getCenterVisibleCells(), n.getRightVisibleCells()], (s, o, d) => [...s, ...o, ...d], ye(l.options, "debugRows"));
  },
  createTable: (n) => {
    const l = (s, o) => he(() => [o(), o().filter((d) => d.getIsVisible()).map((d) => d.id).join("_")], (d) => d.filter((f) => f.getIsVisible == null ? void 0 : f.getIsVisible()), ye(n.options, "debugColumns"));
    n.getVisibleFlatColumns = l("getVisibleFlatColumns", () => n.getAllFlatColumns()), n.getVisibleLeafColumns = l("getVisibleLeafColumns", () => n.getAllLeafColumns()), n.getLeftVisibleLeafColumns = l("getLeftVisibleLeafColumns", () => n.getLeftLeafColumns()), n.getRightVisibleLeafColumns = l("getRightVisibleLeafColumns", () => n.getRightLeafColumns()), n.getCenterVisibleLeafColumns = l("getCenterVisibleLeafColumns", () => n.getCenterLeafColumns()), n.setColumnVisibility = (s) => n.options.onColumnVisibilityChange == null ? void 0 : n.options.onColumnVisibilityChange(s), n.resetColumnVisibility = (s) => {
      var o;
      n.setColumnVisibility(s ? {} : (o = n.initialState.columnVisibility) != null ? o : {});
    }, n.toggleAllColumnsVisible = (s) => {
      var o;
      s = (o = s) != null ? o : !n.getIsAllColumnsVisible(), n.setColumnVisibility(n.getAllLeafColumns().reduce((d, f) => ({
        ...d,
        [f.id]: s || !(f.getCanHide != null && f.getCanHide())
      }), {}));
    }, n.getIsAllColumnsVisible = () => !n.getAllLeafColumns().some((s) => !(s.getIsVisible != null && s.getIsVisible())), n.getIsSomeColumnsVisible = () => n.getAllLeafColumns().some((s) => s.getIsVisible == null ? void 0 : s.getIsVisible()), n.getToggleAllColumnsVisibilityHandler = () => (s) => {
      var o;
      n.toggleAllColumnsVisible((o = s.target) == null ? void 0 : o.checked);
    };
  }
};
function Mr(n, l) {
  return l ? l === "center" ? n.getCenterVisibleLeafColumns() : l === "left" ? n.getLeftVisibleLeafColumns() : n.getRightVisibleLeafColumns() : n.getVisibleLeafColumns();
}
const W1 = {
  createTable: (n) => {
    n._getGlobalFacetedRowModel = n.options.getFacetedRowModel && n.options.getFacetedRowModel(n, "__global__"), n.getGlobalFacetedRowModel = () => n.options.manualFiltering || !n._getGlobalFacetedRowModel ? n.getPreFilteredRowModel() : n._getGlobalFacetedRowModel(), n._getGlobalFacetedUniqueValues = n.options.getFacetedUniqueValues && n.options.getFacetedUniqueValues(n, "__global__"), n.getGlobalFacetedUniqueValues = () => n._getGlobalFacetedUniqueValues ? n._getGlobalFacetedUniqueValues() : /* @__PURE__ */ new Map(), n._getGlobalFacetedMinMaxValues = n.options.getFacetedMinMaxValues && n.options.getFacetedMinMaxValues(n, "__global__"), n.getGlobalFacetedMinMaxValues = () => {
      if (n._getGlobalFacetedMinMaxValues)
        return n._getGlobalFacetedMinMaxValues();
    };
  }
}, e_ = {
  getInitialState: (n) => ({
    globalFilter: void 0,
    ...n
  }),
  getDefaultOptions: (n) => ({
    onGlobalFilterChange: nn("globalFilter", n),
    globalFilterFn: "auto",
    getColumnCanGlobalFilter: (l) => {
      var s;
      const o = (s = n.getCoreRowModel().flatRows[0]) == null || (s = s._getAllCellsByColumnId()[l.id]) == null ? void 0 : s.getValue();
      return typeof o == "string" || typeof o == "number";
    }
  }),
  createColumn: (n, l) => {
    n.getCanGlobalFilter = () => {
      var s, o, d, f;
      return ((s = n.columnDef.enableGlobalFilter) != null ? s : !0) && ((o = l.options.enableGlobalFilter) != null ? o : !0) && ((d = l.options.enableFilters) != null ? d : !0) && ((f = l.options.getColumnCanGlobalFilter == null ? void 0 : l.options.getColumnCanGlobalFilter(n)) != null ? f : !0) && !!n.accessorFn;
    };
  },
  createTable: (n) => {
    n.getGlobalAutoFilterFn = () => oi.includesString, n.getGlobalFilterFn = () => {
      var l, s;
      const {
        globalFilterFn: o
      } = n.options;
      return Is(o) ? o : o === "auto" ? n.getGlobalAutoFilterFn() : (l = (s = n.options.filterFns) == null ? void 0 : s[o]) != null ? l : oi[o];
    }, n.setGlobalFilter = (l) => {
      n.options.onGlobalFilterChange == null || n.options.onGlobalFilterChange(l);
    }, n.resetGlobalFilter = (l) => {
      n.setGlobalFilter(l ? void 0 : n.initialState.globalFilter);
    };
  }
}, t_ = {
  getInitialState: (n) => ({
    expanded: {},
    ...n
  }),
  getDefaultOptions: (n) => ({
    onExpandedChange: nn("expanded", n),
    paginateExpandedRows: !0
  }),
  createTable: (n) => {
    let l = !1, s = !1;
    n._autoResetExpanded = () => {
      var o, d;
      if (!l) {
        n._queue(() => {
          l = !0;
        });
        return;
      }
      if ((o = (d = n.options.autoResetAll) != null ? d : n.options.autoResetExpanded) != null ? o : !n.options.manualExpanding) {
        if (s) return;
        s = !0, n._queue(() => {
          n.resetExpanded(), s = !1;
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
  createRow: (n, l) => {
    n.toggleExpanded = (s) => {
      l.setExpanded((o) => {
        var d;
        const f = o === !0 ? !0 : !!(o != null && o[n.id]);
        let g = {};
        if (o === !0 ? Object.keys(l.getRowModel().rowsById).forEach((h) => {
          g[h] = !0;
        }) : g = o, s = (d = s) != null ? d : !f, !f && s)
          return {
            ...g,
            [n.id]: !0
          };
        if (f && !s) {
          const {
            [n.id]: h,
            ...b
          } = g;
          return b;
        }
        return o;
      });
    }, n.getIsExpanded = () => {
      var s;
      const o = l.getState().expanded;
      return !!((s = l.options.getIsRowExpanded == null ? void 0 : l.options.getIsRowExpanded(n)) != null ? s : o === !0 || o != null && o[n.id]);
    }, n.getCanExpand = () => {
      var s, o, d;
      return (s = l.options.getRowCanExpand == null ? void 0 : l.options.getRowCanExpand(n)) != null ? s : ((o = l.options.enableExpanding) != null ? o : !0) && !!((d = n.subRows) != null && d.length);
    }, n.getIsAllParentsExpanded = () => {
      let s = !0, o = n;
      for (; s && o.parentId; )
        o = l.getRow(o.parentId, !0), s = o.getIsExpanded();
      return s;
    }, n.getToggleExpandedHandler = () => {
      const s = n.getCanExpand();
      return () => {
        s && n.toggleExpanded();
      };
    };
  }
}, sf = 0, uf = 10, Kd = () => ({
  pageIndex: sf,
  pageSize: uf
}), n_ = {
  getInitialState: (n) => ({
    ...n,
    pagination: {
      ...Kd(),
      ...n == null ? void 0 : n.pagination
    }
  }),
  getDefaultOptions: (n) => ({
    onPaginationChange: nn("pagination", n)
  }),
  createTable: (n) => {
    let l = !1, s = !1;
    n._autoResetPageIndex = () => {
      var o, d;
      if (!l) {
        n._queue(() => {
          l = !0;
        });
        return;
      }
      if ((o = (d = n.options.autoResetAll) != null ? d : n.options.autoResetPageIndex) != null ? o : !n.options.manualPagination) {
        if (s) return;
        s = !0, n._queue(() => {
          n.resetPageIndex(), s = !1;
        });
      }
    }, n.setPagination = (o) => {
      const d = (f) => Pi(o, f);
      return n.options.onPaginationChange == null ? void 0 : n.options.onPaginationChange(d);
    }, n.resetPagination = (o) => {
      var d;
      n.setPagination(o ? Kd() : (d = n.initialState.pagination) != null ? d : Kd());
    }, n.setPageIndex = (o) => {
      n.setPagination((d) => {
        let f = Pi(o, d.pageIndex);
        const g = typeof n.options.pageCount > "u" || n.options.pageCount === -1 ? Number.MAX_SAFE_INTEGER : n.options.pageCount - 1;
        return f = Math.max(0, Math.min(f, g)), {
          ...d,
          pageIndex: f
        };
      });
    }, n.resetPageIndex = (o) => {
      var d, f;
      n.setPageIndex(o ? sf : (d = (f = n.initialState) == null || (f = f.pagination) == null ? void 0 : f.pageIndex) != null ? d : sf);
    }, n.resetPageSize = (o) => {
      var d, f;
      n.setPageSize(o ? uf : (d = (f = n.initialState) == null || (f = f.pagination) == null ? void 0 : f.pageSize) != null ? d : uf);
    }, n.setPageSize = (o) => {
      n.setPagination((d) => {
        const f = Math.max(1, Pi(o, d.pageSize)), g = d.pageSize * d.pageIndex, h = Math.floor(g / f);
        return {
          ...d,
          pageIndex: h,
          pageSize: f
        };
      });
    }, n.setPageCount = (o) => n.setPagination((d) => {
      var f;
      let g = Pi(o, (f = n.options.pageCount) != null ? f : -1);
      return typeof g == "number" && (g = Math.max(-1, g)), {
        ...d,
        pageCount: g
      };
    }), n.getPageOptions = he(() => [n.getPageCount()], (o) => {
      let d = [];
      return o && o > 0 && (d = [...new Array(o)].fill(null).map((f, g) => g)), d;
    }, ye(n.options, "debugTable")), n.getCanPreviousPage = () => n.getState().pagination.pageIndex > 0, n.getCanNextPage = () => {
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
}, Fd = () => ({
  top: [],
  bottom: []
}), i_ = {
  getInitialState: (n) => ({
    rowPinning: Fd(),
    ...n
  }),
  getDefaultOptions: (n) => ({
    onRowPinningChange: nn("rowPinning", n)
  }),
  createRow: (n, l) => {
    n.pin = (s, o, d) => {
      const f = o ? n.getLeafRows().map((b) => {
        let {
          id: x
        } = b;
        return x;
      }) : [], g = d ? n.getParentRows().map((b) => {
        let {
          id: x
        } = b;
        return x;
      }) : [], h = /* @__PURE__ */ new Set([...g, n.id, ...f]);
      l.setRowPinning((b) => {
        var x, C;
        if (s === "bottom") {
          var y, E;
          return {
            top: ((y = b == null ? void 0 : b.top) != null ? y : []).filter((z) => !(h != null && h.has(z))),
            bottom: [...((E = b == null ? void 0 : b.bottom) != null ? E : []).filter((z) => !(h != null && h.has(z))), ...Array.from(h)]
          };
        }
        if (s === "top") {
          var j, D;
          return {
            top: [...((j = b == null ? void 0 : b.top) != null ? j : []).filter((z) => !(h != null && h.has(z))), ...Array.from(h)],
            bottom: ((D = b == null ? void 0 : b.bottom) != null ? D : []).filter((z) => !(h != null && h.has(z)))
          };
        }
        return {
          top: ((x = b == null ? void 0 : b.top) != null ? x : []).filter((z) => !(h != null && h.has(z))),
          bottom: ((C = b == null ? void 0 : b.bottom) != null ? C : []).filter((z) => !(h != null && h.has(z)))
        };
      });
    }, n.getCanPin = () => {
      var s;
      const {
        enableRowPinning: o,
        enablePinning: d
      } = l.options;
      return typeof o == "function" ? o(n) : (s = o ?? d) != null ? s : !0;
    }, n.getIsPinned = () => {
      const s = [n.id], {
        top: o,
        bottom: d
      } = l.getState().rowPinning, f = s.some((h) => o == null ? void 0 : o.includes(h)), g = s.some((h) => d == null ? void 0 : d.includes(h));
      return f ? "top" : g ? "bottom" : !1;
    }, n.getPinnedIndex = () => {
      var s, o;
      const d = n.getIsPinned();
      if (!d) return -1;
      const f = (s = d === "top" ? l.getTopRows() : l.getBottomRows()) == null ? void 0 : s.map((g) => {
        let {
          id: h
        } = g;
        return h;
      });
      return (o = f == null ? void 0 : f.indexOf(n.id)) != null ? o : -1;
    };
  },
  createTable: (n) => {
    n.setRowPinning = (l) => n.options.onRowPinningChange == null ? void 0 : n.options.onRowPinningChange(l), n.resetRowPinning = (l) => {
      var s, o;
      return n.setRowPinning(l ? Fd() : (s = (o = n.initialState) == null ? void 0 : o.rowPinning) != null ? s : Fd());
    }, n.getIsSomeRowsPinned = (l) => {
      var s;
      const o = n.getState().rowPinning;
      if (!l) {
        var d, f;
        return !!((d = o.top) != null && d.length || (f = o.bottom) != null && f.length);
      }
      return !!((s = o[l]) != null && s.length);
    }, n._getPinnedRows = (l, s, o) => {
      var d;
      return ((d = n.options.keepPinnedRows) == null || d ? (
        //get all rows that are pinned even if they would not be otherwise visible
        //account for expanded parent rows, but not pagination or filtering
        (s ?? []).map((g) => {
          const h = n.getRow(g, !0);
          return h.getIsAllParentsExpanded() ? h : null;
        })
      ) : (
        //else get only visible rows that are pinned
        (s ?? []).map((g) => l.find((h) => h.id === g))
      )).filter(Boolean).map((g) => ({
        ...g,
        position: o
      }));
    }, n.getTopRows = he(() => [n.getRowModel().rows, n.getState().rowPinning.top], (l, s) => n._getPinnedRows(l, s, "top"), ye(n.options, "debugRows")), n.getBottomRows = he(() => [n.getRowModel().rows, n.getState().rowPinning.bottom], (l, s) => n._getPinnedRows(l, s, "bottom"), ye(n.options, "debugRows")), n.getCenterRows = he(() => [n.getRowModel().rows, n.getState().rowPinning.top, n.getState().rowPinning.bottom], (l, s, o) => {
      const d = /* @__PURE__ */ new Set([...s ?? [], ...o ?? []]);
      return l.filter((f) => !d.has(f.id));
    }, ye(n.options, "debugRows"));
  }
}, a_ = {
  getInitialState: (n) => ({
    rowSelection: {},
    ...n
  }),
  getDefaultOptions: (n) => ({
    onRowSelectionChange: nn("rowSelection", n),
    enableRowSelection: !0,
    enableMultiRowSelection: !0,
    enableSubRowSelection: !0
    // enableGroupingRowSelection: false,
    // isAdditiveSelectEvent: (e: unknown) => !!e.metaKey,
    // isInclusiveSelectEvent: (e: unknown) => !!e.shiftKey,
  }),
  createTable: (n) => {
    n.setRowSelection = (l) => n.options.onRowSelectionChange == null ? void 0 : n.options.onRowSelectionChange(l), n.resetRowSelection = (l) => {
      var s;
      return n.setRowSelection(l ? {} : (s = n.initialState.rowSelection) != null ? s : {});
    }, n.toggleAllRowsSelected = (l) => {
      n.setRowSelection((s) => {
        l = typeof l < "u" ? l : !n.getIsAllRowsSelected();
        const o = {
          ...s
        }, d = n.getPreGroupedRowModel().flatRows;
        return l ? d.forEach((f) => {
          f.getCanSelect() && (o[f.id] = !0);
        }) : d.forEach((f) => {
          delete o[f.id];
        }), o;
      });
    }, n.toggleAllPageRowsSelected = (l) => n.setRowSelection((s) => {
      const o = typeof l < "u" ? l : !n.getIsAllPageRowsSelected(), d = {
        ...s
      };
      return n.getRowModel().rows.forEach((f) => {
        cf(d, f.id, o, !0, n);
      }), d;
    }), n.getPreSelectedRowModel = () => n.getCoreRowModel(), n.getSelectedRowModel = he(() => [n.getState().rowSelection, n.getCoreRowModel()], (l, s) => Object.keys(l).length ? Yd(n, s) : {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, ye(n.options, "debugTable")), n.getFilteredSelectedRowModel = he(() => [n.getState().rowSelection, n.getFilteredRowModel()], (l, s) => Object.keys(l).length ? Yd(n, s) : {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, ye(n.options, "debugTable")), n.getGroupedSelectedRowModel = he(() => [n.getState().rowSelection, n.getSortedRowModel()], (l, s) => Object.keys(l).length ? Yd(n, s) : {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, ye(n.options, "debugTable")), n.getIsAllRowsSelected = () => {
      const l = n.getFilteredRowModel().flatRows, {
        rowSelection: s
      } = n.getState();
      let o = !!(l.length && Object.keys(s).length);
      return o && l.some((d) => d.getCanSelect() && !s[d.id]) && (o = !1), o;
    }, n.getIsAllPageRowsSelected = () => {
      const l = n.getPaginationRowModel().flatRows.filter((d) => d.getCanSelect()), {
        rowSelection: s
      } = n.getState();
      let o = !!l.length;
      return o && l.some((d) => !s[d.id]) && (o = !1), o;
    }, n.getIsSomeRowsSelected = () => {
      var l;
      const s = Object.keys((l = n.getState().rowSelection) != null ? l : {}).length;
      return s > 0 && s < n.getFilteredRowModel().flatRows.length;
    }, n.getIsSomePageRowsSelected = () => {
      const l = n.getPaginationRowModel().flatRows;
      return n.getIsAllPageRowsSelected() ? !1 : l.filter((s) => s.getCanSelect()).some((s) => s.getIsSelected() || s.getIsSomeSelected());
    }, n.getToggleAllRowsSelectedHandler = () => (l) => {
      n.toggleAllRowsSelected(l.target.checked);
    }, n.getToggleAllPageRowsSelectedHandler = () => (l) => {
      n.toggleAllPageRowsSelected(l.target.checked);
    };
  },
  createRow: (n, l) => {
    n.toggleSelected = (s, o) => {
      const d = n.getIsSelected();
      l.setRowSelection((f) => {
        var g;
        if (s = typeof s < "u" ? s : !d, n.getCanSelect() && d === s)
          return f;
        const h = {
          ...f
        };
        return cf(h, n.id, s, (g = o == null ? void 0 : o.selectChildren) != null ? g : !0, l), h;
      });
    }, n.getIsSelected = () => {
      const {
        rowSelection: s
      } = l.getState();
      return kf(n, s);
    }, n.getIsSomeSelected = () => {
      const {
        rowSelection: s
      } = l.getState();
      return df(n, s) === "some";
    }, n.getIsAllSubRowsSelected = () => {
      const {
        rowSelection: s
      } = l.getState();
      return df(n, s) === "all";
    }, n.getCanSelect = () => {
      var s;
      return typeof l.options.enableRowSelection == "function" ? l.options.enableRowSelection(n) : (s = l.options.enableRowSelection) != null ? s : !0;
    }, n.getCanSelectSubRows = () => {
      var s;
      return typeof l.options.enableSubRowSelection == "function" ? l.options.enableSubRowSelection(n) : (s = l.options.enableSubRowSelection) != null ? s : !0;
    }, n.getCanMultiSelect = () => {
      var s;
      return typeof l.options.enableMultiRowSelection == "function" ? l.options.enableMultiRowSelection(n) : (s = l.options.enableMultiRowSelection) != null ? s : !0;
    }, n.getToggleSelectedHandler = () => {
      const s = n.getCanSelect();
      return (o) => {
        var d;
        s && n.toggleSelected((d = o.target) == null ? void 0 : d.checked);
      };
    };
  }
}, cf = (n, l, s, o, d) => {
  var f;
  const g = d.getRow(l, !0);
  s ? (g.getCanMultiSelect() || Object.keys(n).forEach((h) => delete n[h]), g.getCanSelect() && (n[l] = !0)) : delete n[l], o && (f = g.subRows) != null && f.length && g.getCanSelectSubRows() && g.subRows.forEach((h) => cf(n, h.id, s, o, d));
};
function Yd(n, l) {
  const s = n.getState().rowSelection, o = [], d = {}, f = function(g, h) {
    return g.map((b) => {
      var x;
      const C = kf(b, s);
      if (C && (o.push(b), d[b.id] = b), (x = b.subRows) != null && x.length && (b = {
        ...b,
        subRows: f(b.subRows)
      }), C)
        return b;
    }).filter(Boolean);
  };
  return {
    rows: f(l.rows),
    flatRows: o,
    rowsById: d
  };
}
function kf(n, l) {
  var s;
  return (s = l[n.id]) != null ? s : !1;
}
function df(n, l, s) {
  var o;
  if (!((o = n.subRows) != null && o.length)) return !1;
  let d = !0, f = !1;
  return n.subRows.forEach((g) => {
    if (!(f && !d) && (g.getCanSelect() && (kf(g, l) ? f = !0 : d = !1), g.subRows && g.subRows.length)) {
      const h = df(g, l);
      h === "all" ? f = !0 : (h === "some" && (f = !0), d = !1);
    }
  }), d ? "all" : f ? "some" : !1;
}
const ff = /([0-9]+)/gm, l_ = (n, l, s) => Lv(Qi(n.getValue(s)).toLowerCase(), Qi(l.getValue(s)).toLowerCase()), r_ = (n, l, s) => Lv(Qi(n.getValue(s)), Qi(l.getValue(s))), o_ = (n, l, s) => Uf(Qi(n.getValue(s)).toLowerCase(), Qi(l.getValue(s)).toLowerCase()), s_ = (n, l, s) => Uf(Qi(n.getValue(s)), Qi(l.getValue(s))), u_ = (n, l, s) => {
  const o = n.getValue(s), d = l.getValue(s);
  return o > d ? 1 : o < d ? -1 : 0;
}, c_ = (n, l, s) => Uf(n.getValue(s), l.getValue(s));
function Uf(n, l) {
  return n === l ? 0 : n > l ? 1 : -1;
}
function Qi(n) {
  return typeof n == "number" ? isNaN(n) || n === 1 / 0 || n === -1 / 0 ? "" : String(n) : typeof n == "string" ? n : "";
}
function Lv(n, l) {
  const s = n.split(ff).filter(Boolean), o = l.split(ff).filter(Boolean);
  for (; s.length && o.length; ) {
    const d = s.shift(), f = o.shift(), g = parseInt(d, 10), h = parseInt(f, 10), b = [g, h].sort();
    if (isNaN(b[0])) {
      if (d > f)
        return 1;
      if (f > d)
        return -1;
      continue;
    }
    if (isNaN(b[1]))
      return isNaN(g) ? -1 : 1;
    if (g > h)
      return 1;
    if (h > g)
      return -1;
  }
  return s.length - o.length;
}
const zr = {
  alphanumeric: l_,
  alphanumericCaseSensitive: r_,
  text: o_,
  textCaseSensitive: s_,
  datetime: u_,
  basic: c_
}, d_ = {
  getInitialState: (n) => ({
    sorting: [],
    ...n
  }),
  getDefaultColumnDef: () => ({
    sortingFn: "auto",
    sortUndefined: 1
  }),
  getDefaultOptions: (n) => ({
    onSortingChange: nn("sorting", n),
    isMultiSortEvent: (l) => l.shiftKey
  }),
  createColumn: (n, l) => {
    n.getAutoSortingFn = () => {
      const s = l.getFilteredRowModel().flatRows.slice(10);
      let o = !1;
      for (const d of s) {
        const f = d == null ? void 0 : d.getValue(n.id);
        if (Object.prototype.toString.call(f) === "[object Date]")
          return zr.datetime;
        if (typeof f == "string" && (o = !0, f.split(ff).length > 1))
          return zr.alphanumeric;
      }
      return o ? zr.text : zr.basic;
    }, n.getAutoSortDir = () => {
      const s = l.getFilteredRowModel().flatRows[0];
      return typeof (s == null ? void 0 : s.getValue(n.id)) == "string" ? "asc" : "desc";
    }, n.getSortingFn = () => {
      var s, o;
      if (!n)
        throw new Error();
      return Is(n.columnDef.sortingFn) ? n.columnDef.sortingFn : n.columnDef.sortingFn === "auto" ? n.getAutoSortingFn() : (s = (o = l.options.sortingFns) == null ? void 0 : o[n.columnDef.sortingFn]) != null ? s : zr[n.columnDef.sortingFn];
    }, n.toggleSorting = (s, o) => {
      const d = n.getNextSortingOrder(), f = typeof s < "u" && s !== null;
      l.setSorting((g) => {
        const h = g == null ? void 0 : g.find((j) => j.id === n.id), b = g == null ? void 0 : g.findIndex((j) => j.id === n.id);
        let x = [], C, y = f ? s : d === "desc";
        if (g != null && g.length && n.getCanMultiSort() && o ? h ? C = "toggle" : C = "add" : g != null && g.length && b !== g.length - 1 ? C = "replace" : h ? C = "toggle" : C = "replace", C === "toggle" && (f || d || (C = "remove")), C === "add") {
          var E;
          x = [...g, {
            id: n.id,
            desc: y
          }], x.splice(0, x.length - ((E = l.options.maxMultiSortColCount) != null ? E : Number.MAX_SAFE_INTEGER));
        } else C === "toggle" ? x = g.map((j) => j.id === n.id ? {
          ...j,
          desc: y
        } : j) : C === "remove" ? x = g.filter((j) => j.id !== n.id) : x = [{
          id: n.id,
          desc: y
        }];
        return x;
      });
    }, n.getFirstSortDir = () => {
      var s, o;
      return ((s = (o = n.columnDef.sortDescFirst) != null ? o : l.options.sortDescFirst) != null ? s : n.getAutoSortDir() === "desc") ? "desc" : "asc";
    }, n.getNextSortingOrder = (s) => {
      var o, d;
      const f = n.getFirstSortDir(), g = n.getIsSorted();
      return g ? g !== f && ((o = l.options.enableSortingRemoval) == null || o) && // If enableSortRemove, enable in general
      (!(s && (d = l.options.enableMultiRemove) != null) || d) ? !1 : g === "desc" ? "asc" : "desc" : f;
    }, n.getCanSort = () => {
      var s, o;
      return ((s = n.columnDef.enableSorting) != null ? s : !0) && ((o = l.options.enableSorting) != null ? o : !0) && !!n.accessorFn;
    }, n.getCanMultiSort = () => {
      var s, o;
      return (s = (o = n.columnDef.enableMultiSort) != null ? o : l.options.enableMultiSort) != null ? s : !!n.accessorFn;
    }, n.getIsSorted = () => {
      var s;
      const o = (s = l.getState().sorting) == null ? void 0 : s.find((d) => d.id === n.id);
      return o ? o.desc ? "desc" : "asc" : !1;
    }, n.getSortIndex = () => {
      var s, o;
      return (s = (o = l.getState().sorting) == null ? void 0 : o.findIndex((d) => d.id === n.id)) != null ? s : -1;
    }, n.clearSorting = () => {
      l.setSorting((s) => s != null && s.length ? s.filter((o) => o.id !== n.id) : []);
    }, n.getToggleSortingHandler = () => {
      const s = n.getCanSort();
      return (o) => {
        s && (o.persist == null || o.persist(), n.toggleSorting == null || n.toggleSorting(void 0, n.getCanMultiSort() ? l.options.isMultiSortEvent == null ? void 0 : l.options.isMultiSortEvent(o) : !1));
      };
    };
  },
  createTable: (n) => {
    n.setSorting = (l) => n.options.onSortingChange == null ? void 0 : n.options.onSortingChange(l), n.resetSorting = (l) => {
      var s, o;
      n.setSorting(l ? [] : (s = (o = n.initialState) == null ? void 0 : o.sorting) != null ? s : []);
    }, n.getPreSortedRowModel = () => n.getGroupedRowModel(), n.getSortedRowModel = () => (!n._getSortedRowModel && n.options.getSortedRowModel && (n._getSortedRowModel = n.options.getSortedRowModel(n)), n.options.manualSorting || !n._getSortedRowModel ? n.getPreSortedRowModel() : n._getSortedRowModel());
  }
}, f_ = [
  A1,
  J1,
  $1,
  X1,
  M1,
  H1,
  W1,
  //depends on ColumnFaceting
  e_,
  //depends on ColumnFiltering
  d_,
  F1,
  //depends on RowSorting
  t_,
  n_,
  i_,
  a_,
  Z1
];
function p_(n) {
  var l, s;
  const o = [...f_, ...(l = n._features) != null ? l : []];
  let d = {
    _features: o
  };
  const f = d._features.reduce((E, j) => Object.assign(E, j.getDefaultOptions == null ? void 0 : j.getDefaultOptions(d)), {}), g = (E) => d.options.mergeOptions ? d.options.mergeOptions(f, E) : {
    ...f,
    ...E
  };
  let b = {
    ...{},
    ...(s = n.initialState) != null ? s : {}
  };
  d._features.forEach((E) => {
    var j;
    b = (j = E.getInitialState == null ? void 0 : E.getInitialState(b)) != null ? j : b;
  });
  const x = [];
  let C = !1;
  const y = {
    _features: o,
    options: {
      ...f,
      ...n
    },
    initialState: b,
    _queue: (E) => {
      x.push(E), C || (C = !0, Promise.resolve().then(() => {
        for (; x.length; )
          x.shift()();
        C = !1;
      }).catch((j) => setTimeout(() => {
        throw j;
      })));
    },
    reset: () => {
      d.setState(d.initialState);
    },
    setOptions: (E) => {
      const j = Pi(E, d.options);
      d.options = g(j);
    },
    getState: () => d.options.state,
    setState: (E) => {
      d.options.onStateChange == null || d.options.onStateChange(E);
    },
    _getRowId: (E, j, D) => {
      var z;
      return (z = d.options.getRowId == null ? void 0 : d.options.getRowId(E, j, D)) != null ? z : `${D ? [D.id, j].join(".") : j}`;
    },
    getCoreRowModel: () => (d._getCoreRowModel || (d._getCoreRowModel = d.options.getCoreRowModel(d)), d._getCoreRowModel()),
    // The final calls start at the bottom of the model,
    // expanded rows, which then work their way up
    getRowModel: () => d.getPaginationRowModel(),
    //in next version, we should just pass in the row model as the optional 2nd arg
    getRow: (E, j) => {
      let D = (j ? d.getPrePaginationRowModel() : d.getRowModel()).rowsById[E];
      if (!D && (D = d.getCoreRowModel().rowsById[E], !D))
        throw new Error();
      return D;
    },
    _getDefaultColumnDef: he(() => [d.options.defaultColumn], (E) => {
      var j;
      return E = (j = E) != null ? j : {}, {
        header: (D) => {
          const z = D.header.column.columnDef;
          return z.accessorKey ? z.accessorKey : z.accessorFn ? z.id : null;
        },
        // footer: props => props.header.column.id,
        cell: (D) => {
          var z, U;
          return (z = (U = D.renderValue()) == null || U.toString == null ? void 0 : U.toString()) != null ? z : null;
        },
        ...d._features.reduce((D, z) => Object.assign(D, z.getDefaultColumnDef == null ? void 0 : z.getDefaultColumnDef()), {}),
        ...E
      };
    }, ye(n, "debugColumns")),
    _getColumnDefs: () => d.options.columns,
    getAllColumns: he(() => [d._getColumnDefs()], (E) => {
      const j = function(D, z, U) {
        return U === void 0 && (U = 0), D.map((M) => {
          const F = N1(d, M, U, z), G = M;
          return F.columns = G.columns ? j(G.columns, F, U + 1) : [], F;
        });
      };
      return j(E);
    }, ye(n, "debugColumns")),
    getAllFlatColumns: he(() => [d.getAllColumns()], (E) => E.flatMap((j) => j.getFlatColumns()), ye(n, "debugColumns")),
    _getAllFlatColumnsById: he(() => [d.getAllFlatColumns()], (E) => E.reduce((j, D) => (j[D.id] = D, j), {}), ye(n, "debugColumns")),
    getAllLeafColumns: he(() => [d.getAllColumns(), d._getOrderColumnsFn()], (E, j) => {
      let D = E.flatMap((z) => z.getLeafColumns());
      return j(D);
    }, ye(n, "debugColumns")),
    getColumn: (E) => d._getAllFlatColumnsById()[E]
  };
  Object.assign(d, y);
  for (let E = 0; E < d._features.length; E++) {
    const j = d._features[E];
    j == null || j.createTable == null || j.createTable(d);
  }
  return d;
}
function qs() {
  return (n) => he(() => [n.options.data], (l) => {
    const s = {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, o = function(d, f, g) {
      f === void 0 && (f = 0);
      const h = [];
      for (let x = 0; x < d.length; x++) {
        const C = D1(n, n._getRowId(d[x], x, g), d[x], x, f, void 0, g == null ? void 0 : g.id);
        if (s.flatRows.push(C), s.rowsById[C.id] = C, h.push(C), n.options.getSubRows) {
          var b;
          C.originalSubRows = n.options.getSubRows(d[x], x), (b = C.originalSubRows) != null && b.length && (C.subRows = o(C.originalSubRows, f + 1, C));
        }
      }
      return h;
    };
    return s.rows = o(l), s;
  }, ye(n.options, "debugTable", "getRowModel", () => n._autoResetPageIndex()));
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
function Ji(n, l) {
  return n ? g_(n) ? /* @__PURE__ */ v.createElement(n, l) : n : null;
}
function g_(n) {
  return m_(n) || typeof n == "function" || h_(n);
}
function m_(n) {
  return typeof n == "function" && (() => {
    const l = Object.getPrototypeOf(n);
    return l.prototype && l.prototype.isReactComponent;
  })();
}
function h_(n) {
  return typeof n == "object" && typeof n.$$typeof == "symbol" && ["react.memo", "react.forward_ref"].includes(n.$$typeof.description);
}
function Gs(n) {
  const l = {
    state: {},
    // Dummy state
    onStateChange: () => {
    },
    // noop
    renderFallbackValue: null,
    ...n
  }, [s] = v.useState(() => ({
    current: p_(l)
  })), [o, d] = v.useState(() => s.current.initialState);
  return s.current.setOptions((f) => ({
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
  })), s.current;
}
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const y_ = (n) => n.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(), Bv = (...n) => n.filter((l, s, o) => !!l && l.trim() !== "" && o.indexOf(l) === s).join(" ").trim();
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
var v_ = {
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
const b_ = v.forwardRef(
  ({
    color: n = "currentColor",
    size: l = 24,
    strokeWidth: s = 2,
    absoluteStrokeWidth: o,
    className: d = "",
    children: f,
    iconNode: g,
    ...h
  }, b) => v.createElement(
    "svg",
    {
      ref: b,
      ...v_,
      width: l,
      height: l,
      stroke: n,
      strokeWidth: o ? Number(s) * 24 / Number(l) : s,
      className: Bv("lucide", d),
      ...h
    },
    [
      ...g.map(([x, C]) => v.createElement(x, C)),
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
const at = (n, l) => {
  const s = v.forwardRef(
    ({ className: o, ...d }, f) => v.createElement(b_, {
      ref: f,
      iconNode: l,
      className: Bv(`lucide-${y_(n)}`, o),
      ...d
    })
  );
  return s.displayName = `${n}`, s;
};
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Vv = at("Building2", [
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
const Lf = at("ChevronLeft", [
  ["path", { d: "m15 18-6-6 6-6", key: "1wnfg3" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Bf = at("ChevronRight", [
  ["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Vf = at("CircleCheck", [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["path", { d: "m9 12 2 2 4-4", key: "dzmm74" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const x_ = at("Columns3", [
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
const S_ = at("Copy", [
  ["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2", key: "17jyea" }],
  ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2", key: "zix9uf" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Ks = at("Ellipsis", [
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
const __ = at("Eye", [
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
const Fy = at("Info", [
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
const Fs = at("KeyRound", [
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
const If = at("MailPlus", [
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
const C_ = at("Network", [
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
const qf = at("Pencil", [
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
const Ys = at("Plus", [
  ["path", { d: "M5 12h14", key: "1ays0h" }],
  ["path", { d: "M12 5v14", key: "s699le" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const $s = at("RefreshCw", [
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
const Ur = at("Search", [
  ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }],
  ["path", { d: "m21 21-4.3-4.3", key: "1qie3q" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ci = at("ShieldCheck", [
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
const Gf = at("Trash2", [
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
const an = at("TriangleAlert", [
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
const ks = at("UserRound", [
  ["circle", { cx: "12", cy: "8", r: "5", key: "1hypcn" }],
  ["path", { d: "M20 21a8 8 0 0 0-16 0", key: "rfgkzh" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const E_ = at("X", [
  ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
  ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
]), Ze = "praxis-identity";
function w_(n) {
  if (!n || typeof n.locale != "string" || typeof n.hasCapability != "function" || typeof n.request != "function")
    throw new TypeError("Praxis Identity host contract is invalid");
}
const $d = {
  read: "praxis_service_workload_key.read",
  create: "praxis_service_workload_key.create",
  revoke: "praxis_service_workload_key.revoke"
};
class He extends Error {
  constructor(l, s) {
    super(s), this.status = l, this.code = s, this.name = "ApiFailure";
  }
}
const Xd = "/praxis/management/service-workload-keys", z_ = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/, R_ = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,255}$/, Yy = /^[a-z][a-z0-9_.:-]{0,127}$/, j_ = /^[A-Za-z0-9_-]{43}$/;
class T_ {
  constructor(l) {
    this.host = l;
  }
  async list(l) {
    const s = new URLSearchParams({ limit: "50" });
    l && s.set("after", l);
    const o = await this.host.request({
      audience: Ze,
      path: `${Xd}?${s.toString()}`,
      init: { method: "GET", headers: { Accept: "application/json" } }
    });
    return O_(await We(o));
  }
  async rotate(l) {
    const s = await this.host.request({
      audience: Ze,
      path: Xd,
      init: {
        method: "POST",
        headers: $y(l.idempotencyKey),
        body: JSON.stringify({
          application_key: l.applicationKey,
          source_key_id: l.sourceKeyId,
          key_id: l.keyId,
          public_key: l.publicKey,
          ...l.expiresAtMillis === void 0 ? {} : { expires_at_ms: l.expiresAtMillis },
          reason: l.reason,
          confirmation: "confirmed"
        })
      }
    }), o = await We(s), d = Xy(s), f = Gv(o);
    return f.revision !== d && di(), f;
  }
  async revoke(l) {
    const s = await this.host.request({
      audience: Ze,
      path: `${Xd}/${encodeURIComponent(l.applicationKey)}/${encodeURIComponent(l.keyId)}/revoke`,
      init: {
        method: "POST",
        headers: $y(l.idempotencyKey, l.expectedRevision),
        body: JSON.stringify({ reason: l.reason, confirmation: "confirmed" })
      }
    }), o = await We(s), d = Xy(s);
    (!jl(o) || !Rl(o, ["application_key", "key_id", "status", "revision", "updated_at_ms"]) || o.application_key !== l.applicationKey || o.key_id !== l.keyId || o.status !== "revoked" || !Xs(o.revision) || o.revision !== d || !Ts(o.updated_at_ms)) && di();
  }
}
function $y(n, l) {
  if (l !== void 0 && !Xs(l)) throw new He(400, "invalid_request");
  return {
    Accept: "application/json",
    "Content-Type": "application/json",
    "Idempotency-Key": n,
    ...l === void 0 ? {} : { "If-Match": `"${l}"` }
  };
}
function Xy(n) {
  const l = n.headers.get("ETag");
  (l === null || !/^"[1-9][0-9]*"$/.test(l)) && di();
  const s = l.slice(1, -1), o = Number(s);
  return (!Xs(o) || String(o) !== s) && di(), o;
}
async function We(n, l = 64 * 1024) {
  var d, f;
  if (!n.ok) throw await qv(n);
  if (((f = (d = n.headers.get("Content-Type")) == null ? void 0 : d.split(";", 1)[0]) == null ? void 0 : f.trim().toLowerCase()) !== "application/json") throw new He(502, "invalid_response");
  const o = await Kf(n, l);
  try {
    return JSON.parse(o);
  } catch {
    throw new He(502, "invalid_response");
  }
}
async function Iv(n) {
  if (!n.ok) throw await qv(n);
  if (n.status !== 204) throw new He(502, "invalid_response");
  if (await Kf(n, 1) !== "") throw new He(502, "invalid_response");
}
async function qv(n) {
  var s, o;
  let l = "request_failed";
  try {
    if (((o = (s = n.headers.get("Content-Type")) == null ? void 0 : s.split(";", 1)[0]) == null ? void 0 : o.trim().toLowerCase()) === "application/json") {
      const f = JSON.parse(await Kf(n, 8192));
      jl(f) && Kv(f.code, 1, 128) && (l = f.code);
    }
  } catch {
  }
  return new He(n.status, l);
}
async function Kf(n, l) {
  const s = Number(n.headers.get("Content-Length"));
  if (Number.isFinite(s) && s > l) throw new He(502, "response_too_large");
  if (!n.body) return "";
  const o = n.body.getReader(), d = new TextDecoder();
  let f = 0, g = "";
  for (; ; ) {
    const { done: h, value: b } = await o.read();
    if (h) break;
    if (f += b.byteLength, f > l)
      throw await o.cancel(), new He(502, "response_too_large");
    g += d.decode(b, { stream: !0 });
  }
  return g + d.decode();
}
function O_(n) {
  (!jl(n) || !(Rl(n, ["items"]) || Rl(n, ["items", "next_cursor"])) || !Array.isArray(n.items) || n.items.length > 50) && di();
  const l = n.next_cursor;
  return l !== void 0 && !Kv(l, 1, 512) && di(), { items: n.items.map(Gv), ...l === void 0 ? {} : { nextCursor: l } };
}
function Gv(n) {
  jl(n) || di();
  const l = n.status, s = n.permissions, o = ["application_key", "subject_id", "key_id", "public_key_thumbprint", "authorization_revision", "permissions", "status", "revision", "created_at_ms", "updated_at_ms", ...n.expires_at_ms === void 0 ? [] : ["expires_at_ms"]];
  return (!Rl(n, o) || !js(n.application_key) || !js(n.subject_id) || !js(n.key_id) || typeof n.public_key_thumbprint != "string" || !j_.test(n.public_key_thumbprint) || typeof n.authorization_revision != "string" || !R_.test(n.authorization_revision) || l !== "active" && l !== "revoked" || !Xs(n.revision) || !Array.isArray(s) || s.length > 128 || !Ts(n.created_at_ms) || !Ts(n.updated_at_ms) || n.updated_at_ms < n.created_at_ms || n.expires_at_ms !== void 0 && !Ts(n.expires_at_ms)) && di(), {
    applicationKey: n.application_key,
    subjectId: n.subject_id,
    keyId: n.key_id,
    publicKeyThumbprint: n.public_key_thumbprint,
    authorizationRevision: n.authorization_revision,
    permissions: s.map(N_),
    status: l,
    revision: n.revision,
    createdAtMillis: n.created_at_ms,
    updatedAtMillis: n.updated_at_ms,
    ...n.expires_at_ms === void 0 ? {} : { expiresAtMillis: n.expires_at_ms }
  };
}
function N_(n) {
  return (!jl(n) || !Rl(n, ["audience", "grant"]) || !js(n.audience) || !jl(n.grant) || !Rl(n.grant, ["resource", "action"]) || typeof n.grant.resource != "string" || !Yy.test(n.grant.resource) || typeof n.grant.action != "string" || !Yy.test(n.grant.action)) && di(), { audience: n.audience, grant: { resource: n.grant.resource, action: n.grant.action } };
}
function js(n) {
  return typeof n == "string" && z_.test(n);
}
function Kv(n, l, s) {
  return typeof n == "string" && n.length >= l && n.length <= s && !/[\u0000\r\n]/.test(n);
}
function Ts(n) {
  return typeof n == "number" && Number.isSafeInteger(n) && n > 0;
}
function Xs(n) {
  return typeof n == "number" && Number.isSafeInteger(n) && n > 0;
}
function Rl(n, l) {
  return Object.keys(n).length === l.length && l.every((o) => Object.prototype.hasOwnProperty.call(n, o));
}
function jl(n) {
  return typeof n == "object" && n !== null && !Array.isArray(n);
}
function di() {
  throw new He(502, "invalid_response");
}
var A_ = Object.defineProperty, hn = (n, l) => A_(n, "name", { value: l, configurable: !0 });
// @__NO_SIDE_EFFECTS__
function D_(n, l) {
  const s = v.createContext(l);
  s.displayName = n + "Context";
  const o = /* @__PURE__ */ hn((f) => {
    const { children: g, ...h } = f, b = v.useMemo(() => h, Object.values(h));
    return /* @__PURE__ */ c.jsx(s.Provider, { value: b, children: g });
  }, "Provider");
  o.displayName = n + "Provider";
  function d(f, g = {}) {
    const { optional: h = !1 } = g, b = v.useContext(s);
    if (b) return b;
    if (l !== void 0) return l;
    if (!h)
      throw new Error(`\`${f}\` must be used within \`${n}\``);
  }
  return hn(d, "useContext"), [o, d];
}
hn(D_, "createContext");
// @__NO_SIDE_EFFECTS__
function Ff(n, l = []) {
  let s = [];
  function o(f, g) {
    const h = v.createContext(g);
    h.displayName = f + "Context";
    const b = s.length;
    s = [...s, g];
    const x = /* @__PURE__ */ hn((y) => {
      var M;
      const { scope: E, children: j, ...D } = y, z = ((M = E == null ? void 0 : E[n]) == null ? void 0 : M[b]) || h, U = v.useMemo(() => D, Object.values(D));
      return /* @__PURE__ */ c.jsx(z.Provider, { value: U, children: j });
    }, "Provider");
    x.displayName = f + "Provider";
    function C(y, E, j = {}) {
      var M;
      const { optional: D = !1 } = j, z = ((M = E == null ? void 0 : E[n]) == null ? void 0 : M[b]) || h, U = v.useContext(z);
      if (U) return U;
      if (g !== void 0) return g;
      if (!D)
        throw new Error(`\`${y}\` must be used within \`${f}\``);
    }
    return hn(C, "useContext"), [x, C];
  }
  hn(o, "createContext");
  const d = /* @__PURE__ */ hn(() => {
    const f = s.map((g) => v.createContext(g));
    return /* @__PURE__ */ hn(function(h) {
      const b = (h == null ? void 0 : h[n]) || f;
      return v.useMemo(
        () => ({ [`__scope${n}`]: { ...h, [n]: b } }),
        [h, b]
      );
    }, "useScope");
  }, "createScope");
  return d.scopeName = n, [o, Fv(d, ...l)];
}
hn(Ff, "createContextScope");
function Fv(...n) {
  const l = n[0];
  if (n.length === 1) return l;
  const s = /* @__PURE__ */ hn(() => {
    const o = n.map((d) => ({
      useScope: d(),
      scopeName: d.scopeName
    }));
    return /* @__PURE__ */ hn(function(f) {
      const g = o.reduce((h, { useScope: b, scopeName: x }) => {
        const y = b(f)[`__scope${x}`];
        return { ...h, ...y };
      }, {});
      return v.useMemo(() => ({ [`__scope${l.scopeName}`]: g }), [g]);
    }, "useComposedScopes");
  }, "createScope");
  return s.scopeName = l.scopeName, s;
}
hn(Fv, "composeContextScopes");
var M_ = Object.defineProperty, Yf = (n, l) => M_(n, "name", { value: l, configurable: !0 });
function pf(n, l) {
  if (typeof n == "function")
    return n(l);
  n != null && (n.current = l);
}
Yf(pf, "setRef");
function Yv(...n) {
  return (l) => {
    let s = !1;
    const o = n.map((d) => {
      const f = pf(d, l);
      return !s && typeof f == "function" && (s = !0), f;
    });
    if (s)
      return () => {
        for (let d = 0; d < o.length; d++) {
          const f = o[d];
          typeof f == "function" ? f() : pf(n[d], null);
        }
      };
  };
}
Yf(Yv, "composeRefs");
function pi(...n) {
  return v.useCallback(Yv(...n), n);
}
Yf(pi, "useComposedRefs");
var $v = !!(typeof window < "u" && window.document && window.document.createElement), H_ = Object.defineProperty, Ol = (n, l) => H_(n, "name", { value: l, configurable: !0 });
function Kn(n, l, { checkForDefaultPrevented: s = !0 } = {}) {
  return /* @__PURE__ */ Ol(function(d) {
    if (n == null || n(d), s === !1 || !d || !d.defaultPrevented)
      return l == null ? void 0 : l(d);
  }, "handleEvent");
}
Ol(Kn, "composeEventHandlers");
function k_(n) {
  var l;
  if (!$v)
    throw new Error("Cannot access window outside of the DOM");
  return ((l = n == null ? void 0 : n.ownerDocument) == null ? void 0 : l.defaultView) ?? window;
}
Ol(k_, "getOwnerWindow");
function gf(n) {
  if (!$v)
    throw new Error("Cannot access document outside of the DOM");
  return (n == null ? void 0 : n.ownerDocument) ?? document;
}
Ol(gf, "getOwnerDocument");
function Xv(n, l = !1) {
  const { activeElement: s } = gf(n);
  if (!(s != null && s.nodeName))
    return null;
  if (Pv(s) && s.contentDocument)
    return Xv(s.contentDocument.body, l);
  if (l) {
    const o = s.getAttribute("aria-activedescendant");
    if (o) {
      const d = gf(s).getElementById(o);
      if (d)
        return d;
    }
  }
  return s;
}
Ol(Xv, "getActiveElement");
function Pv(n) {
  return n.tagName === "IFRAME";
}
Ol(Pv, "isFrame");
var Rn = globalThis != null && globalThis.document ? v.useLayoutEffect : () => {
}, U_ = Object.defineProperty, L_ = (n, l) => U_(n, "name", { value: l, configurable: !0 }), B_ = Ra[" useId ".trim().toString()] || (() => {
}), V_ = 0;
function Us(n) {
  const [l, s] = v.useState(B_());
  return Rn(() => {
    n || s((o) => o ?? String(V_++));
  }, [n]), n || (l ? `radix-${l}` : "");
}
L_(Us, "useId");
var I_ = Object.defineProperty, q_ = (n, l) => I_(n, "name", { value: l, configurable: !0 }), Py = Ra[" useEffectEvent ".trim().toString()], Zy = Ra[" useInsertionEffect ".trim().toString()];
function Zv(n) {
  if (typeof Py == "function")
    return Py(n);
  const l = v.useRef(() => {
    throw new Error("Cannot call an event handler while rendering.");
  });
  return typeof Zy == "function" ? Zy(() => {
    l.current = n;
  }) : Rn(() => {
    l.current = n;
  }), v.useMemo(() => ((...s) => {
    var o;
    return (o = l.current) == null ? void 0 : o.call(l, ...s);
  }), []);
}
q_(Zv, "useEffectEvent");
var G_ = Object.defineProperty, Lr = (n, l) => G_(n, "name", { value: l, configurable: !0 }), K_ = Ra[" useInsertionEffect ".trim().toString()] || Rn;
function Qv({
  prop: n,
  defaultProp: l,
  onChange: s = /* @__PURE__ */ Lr(() => {
  }, "onChange"),
  caller: o
}) {
  const [d, f, g] = Jv({
    defaultProp: l,
    onChange: s
  }), h = n !== void 0, b = h ? n : d, x = v.useCallback(
    (C) => {
      var y;
      if (h) {
        const E = Wv(C) ? C(n) : C;
        E !== n && ((y = g.current) == null || y.call(g, E));
      } else
        f(C);
    },
    [h, n, f, g]
  );
  return [b, x];
}
Lr(Qv, "useControllableState");
function Jv({
  defaultProp: n,
  onChange: l
}) {
  const [s, o] = v.useState(n), d = v.useRef(s), f = v.useRef(l);
  return K_(() => {
    f.current = l;
  }, [l]), v.useEffect(() => {
    var g;
    d.current !== s && ((g = f.current) == null || g.call(f, s), d.current = s);
  }, [s, d]), [s, o, f];
}
Lr(Jv, "useUncontrolledState");
function Wv(n) {
  return typeof n == "function";
}
Lr(Wv, "isFunction");
var Qy = Symbol("RADIX:SYNC_STATE");
function F_(n, l, s, o) {
  const { prop: d, defaultProp: f, onChange: g, caller: h } = l, b = d !== void 0, x = Zv(g), C = [{ ...s, state: f }];
  o && C.push(o);
  const [y, E] = v.useReducer(
    (U, M) => {
      if (M.type === Qy)
        return { ...U, state: M.state };
      const F = n(U, M);
      return b && !Object.is(F.state, U.state) && x(F.state), F;
    },
    ...C
  ), j = y.state, D = v.useRef(j);
  v.useEffect(() => {
    D.current !== j && (D.current = j, b || x(j));
  }, [j, D, b]);
  const z = v.useMemo(() => d !== void 0 ? { ...y, state: d } : y, [y, d]);
  return v.useEffect(() => {
    b && !Object.is(d, y.state) && E({ type: Qy, state: d });
  }, [d, y.state, b]), [z, E];
}
Lr(F_, "useControllableStateReducer");
var e0 = jv(), Y_ = Object.defineProperty, t0 = (n, l) => Y_(n, "name", { value: l, configurable: !0 });
function $_(n) {
  return !(!n || {}.toString.call(n) !== "[object Function]");
}
t0($_, "isFunction");
function n0(n) {
  return typeof n == "object" && n !== null && "then" in n;
}
t0(n0, "isPromiseLike");
var X_ = Object.defineProperty, i0 = (n, l) => X_(n, "name", { value: l, configurable: !0 }), Jy = Ra[" use ".trim().toString()], P_ = Symbol.for("react.lazy");
function $f(n) {
  return n != null && typeof n == "object" && "$$typeof" in n && n.$$typeof === P_ && "_payload" in n && n0(n._payload);
}
i0($f, "isLazyComponent");
function a0(n) {
  let l = n;
  for (; $f(l) && typeof Jy == "function"; )
    l = Jy(l._payload);
  return l;
}
i0(a0, "useUnwrappedLazy");
var Z_ = Object.defineProperty, Fn = (n, l) => Z_(n, "name", { value: l, configurable: !0 }), Wy = Ra[" use ".trim().toString()];
// @__NO_SIDE_EFFECTS__
function Xf(n) {
  const l = v.forwardRef((s, o) => {
    let { children: d, ...f } = s, g = null, h = !1;
    const b = [];
    d = a0(d), v.Children.forEach(d, (E) => {
      var j;
      if (s0(E)) {
        h = !0;
        const D = E;
        let z = "child" in D.props ? D.props.child : D.props.children;
        for (; $f(z) && typeof Wy == "function"; )
          z = Wy(z._payload);
        g = J_(D, z), b.push((j = g == null ? void 0 : g.props) == null ? void 0 : j.children);
      } else
        b.push(E);
    }), g ? g = v.cloneElement(g, void 0, b) : (
      // A `Slottable` was found but it didn't resolve to a single element (e.g.
      // it wrapped multiple elements, text, or a render-prop `child` that
      // wasn't an element). Don't fall back to treating the `Slottable` wrapper
      // itself as the slot target — throw a descriptive error below instead.
      !h && v.Children.count(d) === 1 && v.isValidElement(d) && (g = d)
    );
    const x = g ? o0(g) : void 0, C = pi(o, x);
    if (!g) {
      if (d || d === 0)
        throw new Error(
          h ? eC(n) : W_(n)
        );
      return d;
    }
    const y = r0(f, g.props ?? {});
    return g.type !== v.Fragment && (y.ref = o ? C : x), v.cloneElement(g, y);
  });
  return l.displayName = `${n}.Slot`, l;
}
Fn(Xf, "createSlot");
var l0 = Symbol.for("radix.slottable");
// @__NO_SIDE_EFFECTS__
function Q_(n) {
  const l = /* @__PURE__ */ Fn((s) => "child" in s ? s.children(s.child) : s.children, "Slottable");
  return l.displayName = `${n}.Slottable`, l.__radixId = l0, l;
}
Fn(Q_, "createSlottable");
var J_ = /* @__PURE__ */ Fn((n, l) => "child" in n.props ? v.isValidElement(l) ? v.cloneElement(l, void 0, n.props.children(l.props.children)) : null : v.isValidElement(l) ? l : null, "getSlottableElementFromSlottable");
function r0(n, l) {
  const s = { ...l };
  for (const o in l) {
    const d = n[o], f = l[o];
    /^on[A-Z]/.test(o) ? d && f ? s[o] = (...h) => {
      const b = f(...h);
      return d(...h), b;
    } : d && (s[o] = d) : o === "style" ? s[o] = { ...d, ...f } : o === "className" ? s[o] = [d, f].filter(Boolean).join(" ") : o === "aria-describedby" && (s[o] = u0(f, d));
  }
  return { ...n, ...s };
}
Fn(r0, "mergeProps");
function o0(n) {
  var o, d;
  let l = (o = Object.getOwnPropertyDescriptor(n.props, "ref")) == null ? void 0 : o.get, s = l && "isReactWarning" in l && l.isReactWarning;
  return s ? n.ref : (l = (d = Object.getOwnPropertyDescriptor(n, "ref")) == null ? void 0 : d.get, s = l && "isReactWarning" in l && l.isReactWarning, s ? n.props.ref : n.props.ref || n.ref);
}
Fn(o0, "getElementRef");
function s0(n) {
  return v.isValidElement(n) && typeof n.type == "function" && "__radixId" in n.type && n.type.__radixId === l0;
}
Fn(s0, "isSlottable");
function u0(...n) {
  const l = /* @__PURE__ */ new Set();
  for (const s of n)
    if (typeof s == "string")
      for (const o of String(s).trim().split(/\s+/))
        o && l.add(o);
  return l.size > 0 ? Array.from(l).join(" ") : void 0;
}
Fn(u0, "concatAriaDescribedby");
var W_ = /* @__PURE__ */ Fn((n) => `${n} failed to slot onto its children. Expected a single React element child or \`Slottable\`.`, "createSlotError"), eC = /* @__PURE__ */ Fn((n) => `${n} failed to slot onto its \`Slottable\`. Expected \`Slottable\` to receive a single React element child.`, "createSlottableError"), tC = Object.defineProperty, nC = (n, l) => tC(n, "name", { value: l, configurable: !0 }), iC = [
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
], ea = iC.reduce((n, l) => {
  const s = /* @__PURE__ */ Xf(`Primitive.${l}`), o = v.forwardRef((d, f) => {
    const { asChild: g, ...h } = d, b = g ? s : l;
    return typeof window < "u" && (window[Symbol.for("radix-ui")] = !0), /* @__PURE__ */ c.jsx(b, { ...h, ref: f });
  });
  return o.displayName = `Primitive.${l}`, { ...n, [l]: o };
}, {});
function c0(n, l) {
  n && e0.flushSync(() => n.dispatchEvent(l));
}
nC(c0, "dispatchDiscreteCustomEvent");
var aC = Object.defineProperty, lC = (n, l) => aC(n, "name", { value: l, configurable: !0 }), ev = Ra[" useInsertionEffect ".trim().toString()];
function Tl(n) {
  const l = v.useRef(n);
  return typeof ev == "function" ? ev(() => {
    l.current = n;
  }) : Rn(() => {
    l.current = n;
  }), v.useMemo(() => ((...s) => {
    var o;
    return (o = l.current) == null ? void 0 : o.call(l, ...s);
  }), []);
}
lC(Tl, "useCallbackRef");
var rC = Object.defineProperty, pt = (n, l) => rC(n, "name", { value: l, configurable: !0 }), mf = "dismissableLayer.update", oC = "dismissableLayer.pointerDownOutside", sC = "dismissableLayer.focusOutside", tv, d0 = v.createContext({
  layers: /* @__PURE__ */ new Set(),
  layersWithOutsidePointerEventsDisabled: /* @__PURE__ */ new Set(),
  branches: /* @__PURE__ */ new Set(),
  // Outside elements that belong to a layer's own dismiss affordance (eg, a
  // dialog overlay). Pressing them should dismiss the layer regardless of
  // whether or not they stop propagation.
  //
  // See https://github.com/radix-ui/primitives/issues/3346
  dismissableSurfaces: /* @__PURE__ */ new Set()
}), uC = /* @__PURE__ */ v.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ pt(function(l, s) {
    const {
      disableOutsidePointerEvents: o = !1,
      deferPointerDownOutside: d = !1,
      onEscapeKeyDown: f,
      onPointerDownOutside: g,
      onFocusOutside: h,
      onInteractOutside: b,
      onDismiss: x,
      ...C
    } = l, y = v.useContext(d0), [E, j] = v.useState(null), D = (E == null ? void 0 : E.ownerDocument) ?? (globalThis == null ? void 0 : globalThis.document), [, z] = v.useState({}), U = pi(s, j), M = Array.from(y.layers), [F] = [
      ...y.layersWithOutsidePointerEventsDisabled
    ].slice(-1), G = F ? M.indexOf(F) : -1, te = E ? M.indexOf(E) : -1, N = y.layersWithOutsidePointerEventsDisabled.size > 0 || o, K = te >= G, I = v.useRef(!1), Y = p0(
      (oe) => {
        g == null || g(oe), b == null || b(oe), oe.defaultPrevented || x == null || x();
      },
      {
        ownerDocument: D,
        deferPointerDownOutside: d,
        isDeferredPointerDownOutsideRef: I,
        dismissableSurfaces: y.dismissableSurfaces,
        shouldHandlePointerDownOutside: v.useCallback(
          (oe) => {
            if (!(oe instanceof Node))
              return !1;
            const ze = [...y.branches].some(
              (ke) => ke.contains(oe)
            );
            return K && !ze;
          },
          [y.branches, K]
        )
      }
    ), ue = g0((oe) => {
      if (d && I.current)
        return;
      const ze = oe.target;
      [...y.branches].some((Ne) => Ne.contains(ze)) || (h == null || h(oe), b == null || b(oe), oe.defaultPrevented || x == null || x());
    }, D), fe = E ? te === M.length - 1 : !1, ve = Tl((oe) => {
      oe.key === "Escape" && (oe.isComposing || oe.keyCode === 229 || (f == null || f(oe), !oe.defaultPrevented && x && (oe.preventDefault(), x())));
    });
    return v.useEffect(() => {
      if (fe)
        return D.addEventListener("keydown", ve, { capture: !0 }), () => D.removeEventListener("keydown", ve, { capture: !0 });
    }, [D, fe, ve]), v.useEffect(() => {
      if (E)
        return o && (y.layersWithOutsidePointerEventsDisabled.size === 0 && (tv = D.body.style.pointerEvents, D.body.style.pointerEvents = "none"), y.layersWithOutsidePointerEventsDisabled.add(E)), y.layers.add(E), hf(), () => {
          o && (y.layersWithOutsidePointerEventsDisabled.delete(E), y.layersWithOutsidePointerEventsDisabled.size === 0 && (D.body.style.pointerEvents = tv));
        };
    }, [E, D, o, y]), v.useEffect(() => () => {
      E && (y.layers.delete(E), y.layersWithOutsidePointerEventsDisabled.delete(E), hf());
    }, [E, y]), v.useEffect(() => {
      const oe = /* @__PURE__ */ pt(() => z({}), "handleUpdate");
      return document.addEventListener(mf, oe), () => document.removeEventListener(mf, oe);
    }, []), /* @__PURE__ */ c.jsx(
      ea.div,
      {
        ...C,
        ref: U,
        style: {
          pointerEvents: N ? K ? "auto" : "none" : void 0,
          ...l.style
        },
        onFocusCapture: Kn(l.onFocusCapture, ue.onFocusCapture),
        onBlurCapture: Kn(l.onBlurCapture, ue.onBlurCapture),
        onPointerDownCapture: Kn(
          l.onPointerDownCapture,
          Y.onPointerDownCapture
        )
      }
    );
  }, "DismissableLayer")
), nv = /* @__PURE__ */ pt(() => {
}, "NOOP_CLICK_LISTENER_FOR_IOS_SAFARI_TAPS");
function f0() {
  const n = v.useContext(d0), [l, s] = v.useState(null);
  return v.useEffect(() => {
    if (l)
      return n.dismissableSurfaces.add(l), l.addEventListener("click", nv), () => {
        n.dismissableSurfaces.delete(l), l.removeEventListener("click", nv);
      };
  }, [l, n.dismissableSurfaces]), s;
}
pt(f0, "useDismissableLayerSurface");
var cC = /* @__PURE__ */ pt(() => !0, "IS_TRUE");
function p0(n, l) {
  const {
    ownerDocument: s = globalThis == null ? void 0 : globalThis.document,
    deferPointerDownOutside: o = !1,
    isDeferredPointerDownOutsideRef: d,
    dismissableSurfaces: f,
    shouldHandlePointerDownOutside: g = cC
  } = l, h = Tl(n), b = v.useRef(!1), x = v.useRef(!1), C = v.useRef(/* @__PURE__ */ new Map()), y = v.useRef((E) => {
  });
  return v.useEffect(() => {
    let E = !0;
    const j = /* @__PURE__ */ new Set();
    function D() {
      x.current = !1, d.current = !1, C.current.clear();
    }
    pt(D, "resetOutsideInteraction");
    function z() {
      return Array.from(C.current.values()).some(Boolean);
    }
    pt(z, "isOutsideInteractionIntercepted");
    function U(N) {
      if (!x.current)
        return;
      const K = N.target;
      if (K instanceof Node && [...f].some((Y) => Y.contains(K)) || C.current.set(N.type, !0), N.type === "click") {
        const Y = window.setTimeout(() => {
          j.delete(Y), x.current && y.current(N);
        }, 0);
        j.add(Y);
      }
    }
    pt(U, "handleInteractionCapture");
    function M(N) {
      x.current && C.current.set(N.type, !1);
    }
    pt(M, "handleInteractionBubble");
    const F = /* @__PURE__ */ pt((N) => {
      if (N.target && !b.current) {
        let K = function() {
          s.removeEventListener("click", y.current);
          const Y = z();
          D(), Y || Pf(
            oC,
            h,
            I,
            { discrete: !0 }
          );
        };
        if (pt(K, "handleAndDispatchPointerDownOutsideEvent"), !g(N.target)) {
          s.removeEventListener("click", y.current), D(), b.current = !1;
          return;
        }
        const I = { originalEvent: N };
        x.current = !0, d.current = o && N.button === 0, C.current.clear(), !o || N.button !== 0 ? K() : (s.removeEventListener("click", y.current), y.current = (Y) => {
          if (Y.isTrusted) {
            K();
            return;
          }
          queueMicrotask(() => {
            E && x.current && K();
          });
        }, s.addEventListener("click", y.current, { once: !0 }));
      } else
        s.removeEventListener("click", y.current), D();
      b.current = !1;
    }, "handlePointerDown"), G = [
      "pointerup",
      "mousedown",
      "mouseup",
      "touchstart",
      "touchend",
      "click"
    ];
    for (const N of G)
      s.addEventListener(N, U, !0), s.addEventListener(N, M);
    const te = window.setTimeout(() => {
      j.delete(te), s.addEventListener("pointerdown", F);
    }, 0);
    return j.add(te), () => {
      E = !1, D();
      for (const N of j)
        window.clearTimeout(N);
      s.removeEventListener("pointerdown", F), s.removeEventListener("click", y.current);
      for (const N of G)
        s.removeEventListener(N, U, !0), s.removeEventListener(N, M);
    };
  }, [
    s,
    h,
    o,
    d,
    f,
    g
  ]), {
    // ensures we check React component tree (not just DOM tree)
    onPointerDownCapture: /* @__PURE__ */ pt(() => b.current = !0, "onPointerDownCapture")
  };
}
pt(p0, "usePointerDownOutside");
function g0(n, l = globalThis == null ? void 0 : globalThis.document) {
  const s = Tl(n), o = v.useRef(!1);
  return v.useEffect(() => {
    const d = /* @__PURE__ */ pt((f) => {
      f.target && !o.current && Pf(sC, s, { originalEvent: f }, {
        discrete: !1
      });
    }, "handleFocus");
    return l.addEventListener("focusin", d), () => l.removeEventListener("focusin", d);
  }, [l, s]), {
    onFocusCapture: /* @__PURE__ */ pt(() => o.current = !0, "onFocusCapture"),
    onBlurCapture: /* @__PURE__ */ pt(() => o.current = !1, "onBlurCapture")
  };
}
pt(g0, "useFocusOutside");
function hf() {
  const n = new CustomEvent(mf);
  document.dispatchEvent(n);
}
pt(hf, "dispatchUpdate");
function Pf(n, l, s, { discrete: o }) {
  const d = s.originalEvent.target, f = new CustomEvent(n, { bubbles: !1, cancelable: !0, detail: s });
  l && d.addEventListener(n, l, { once: !0 }), o ? c0(d, f) : d.dispatchEvent(f);
}
pt(Pf, "handleAndDispatchCustomEvent");
var dC = Object.defineProperty, ct = (n, l) => dC(n, "name", { value: l, configurable: !0 }), Pd = "focusScope.autoFocusOnMount", Zd = "focusScope.autoFocusOnUnmount", iv = { bubbles: !1, cancelable: !0 }, fC = /* @__PURE__ */ v.forwardRef(
  /* @__PURE__ */ ct(function(l, s) {
    const {
      loop: o = !1,
      trapped: d = !1,
      branches: f,
      onMountAutoFocus: g,
      onUnmountAutoFocus: h,
      ...b
    } = l, [x, C] = v.useState(null), y = Tl(g), E = Tl(h), j = v.useRef(null), D = pi(s, C), z = v.useRef(f);
    v.useEffect(() => {
      z.current = f;
    });
    const U = v.useCallback(
      (G) => {
        if (!G)
          return !1;
        if (x != null && x.contains(G))
          return !0;
        const te = z.current;
        return te ? te.some((N) => N.contains(G)) : !1;
      },
      [x]
    ), M = v.useRef({
      paused: !1,
      pause() {
        this.paused = !0;
      },
      resume() {
        this.paused = !1;
      }
    }).current;
    v.useEffect(() => {
      if (!d)
        return;
      function G(I) {
        if (M.paused || !x)
          return;
        const Y = I.target;
        U(Y) ? j.current = Y : si(j.current, { select: !0 });
      }
      ct(G, "handleFocusIn");
      function te(I) {
        if (M.paused || !x)
          return;
        const Y = I.relatedTarget;
        Y !== null && (U(Y) || si(j.current, { select: !0 }));
      }
      ct(te, "handleFocusOut");
      function N(I) {
        if (document.activeElement === document.body && !U(j.current)) {
          for (const ue of I)
            if (ue.removedNodes.length > 0) {
              si(x);
              return;
            }
        }
      }
      ct(N, "handleMutations"), document.addEventListener("focusin", G), document.addEventListener("focusout", te);
      const K = new MutationObserver(N);
      return x && K.observe(x, { childList: !0, subtree: !0 }), () => {
        document.removeEventListener("focusin", G), document.removeEventListener("focusout", te), K.disconnect();
      };
    }, [d, x, M.paused, U]), v.useEffect(() => {
      if (x) {
        av.add(M);
        const G = document.activeElement;
        if (!x.contains(G)) {
          const N = new CustomEvent(Pd, iv);
          x.addEventListener(Pd, y), x.dispatchEvent(N), N.defaultPrevented || (v0(C0(Zf(x)), { select: !0 }), document.activeElement === G && si(x));
        }
        return () => {
          x.removeEventListener(Pd, y);
          const N = x.ownerDocument, K = CustomEvent;
          setTimeout(() => {
            const I = new K(Zd, iv);
            x.addEventListener(Zd, E), x.dispatchEvent(I), I.defaultPrevented || si(G ?? N.body, { select: !0 }), x.removeEventListener(Zd, E), av.remove(M);
          }, 0);
        };
      }
    }, [x, y, E, M]);
    const F = v.useCallback(
      (G) => {
        if (!o && !d || M.paused || G.nativeEvent.isComposing || G.keyCode === 229)
          return;
        const te = G.key === "Tab" && !G.altKey && !G.ctrlKey && !G.metaKey, N = document.activeElement;
        if (te && N) {
          const K = G.currentTarget, [I, Y] = b0(K);
          I && Y ? !G.shiftKey && N === Y ? (G.preventDefault(), o && si(I, { select: !0 })) : G.shiftKey && N === I && (G.preventDefault(), o && si(Y, { select: !0 })) : N === K && G.preventDefault();
        }
      },
      [o, d, M.paused]
    );
    return /* @__PURE__ */ c.jsx(ea.div, { tabIndex: -1, ...b, ref: D, onKeyDown: F });
  }, "FocusScope")
), m0 = v.createContext(null);
function h0({ registry: n, children: l }) {
  return n ? /* @__PURE__ */ c.jsx(m0.Provider, { value: n, children: l }) : l;
}
ct(h0, "FocusScopeBranchProvider");
function y0() {
  const [n, l] = v.useState([]), s = v.useMemo(
    () => ({
      add: /* @__PURE__ */ ct((o) => l((d) => d.includes(o) ? d : [...d, o]), "add"),
      remove: /* @__PURE__ */ ct((o) => l((d) => d.filter((f) => f !== o)), "remove")
    }),
    []
  );
  return { nodes: n, registry: s };
}
ct(y0, "useFocusScopeBranchRegistry");
function pC(n) {
  const l = v.useContext(m0);
  v.useEffect(() => {
    if (!(!n || !l))
      return l.add(n), () => l.remove(n);
  }, [n, l]);
}
ct(pC, "useFocusScopeBranch");
function v0(n, { select: l = !1 } = {}) {
  const s = document.activeElement;
  for (const o of n)
    if (si(o, { select: l }), document.activeElement !== s) return;
}
ct(v0, "focusFirst");
function b0(n) {
  const l = Zf(n), s = yf(l, n), o = yf(l.reverse(), n);
  return [s, o];
}
ct(b0, "getTabbableEdges");
function Zf(n) {
  const l = [], o = n.ownerDocument.createTreeWalker(n, NodeFilter.SHOW_ELEMENT, {
    acceptNode: /* @__PURE__ */ ct((d) => {
      const f = d.tagName === "INPUT" && d.type === "hidden";
      return d.disabled || d.hidden || f ? NodeFilter.FILTER_SKIP : d.tabIndex >= 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
    }, "acceptNode")
  });
  for (; o.nextNode(); )
    l.push(o.currentNode);
  return l;
}
ct(Zf, "getTabbableCandidates");
function yf(n, l) {
  const s = typeof l.checkVisibility == "function" && l.checkVisibility({ checkVisibilityCSS: !0 });
  for (const o of n)
    if (!(s ? !o.checkVisibility({ checkVisibilityCSS: !0 }) : x0(o, { upTo: l })))
      return o;
}
ct(yf, "findVisible");
function x0(n, { upTo: l }) {
  if (getComputedStyle(n).visibility === "hidden") return !0;
  for (; n; ) {
    if (l !== void 0 && n === l) return !1;
    if (getComputedStyle(n).display === "none") return !0;
    n = n.parentElement;
  }
  return !1;
}
ct(x0, "isHidden");
function S0(n) {
  return n.tagName === "INPUT" && typeof n.select == "function";
}
ct(S0, "isSelectableInput");
function si(n, { select: l = !1 } = {}) {
  if (n && n.focus) {
    const o = (n.ownerDocument ?? document).activeElement;
    n.focus({ preventScroll: !0 }), n !== o && S0(n) && l && n.select();
  }
}
ct(si, "focus");
var av = _0();
function _0() {
  let n = [];
  return {
    add(l) {
      const s = n[0];
      l !== s && (s == null || s.pause()), n = vf(n, l), n.unshift(l);
    },
    remove(l) {
      var s;
      n = vf(n, l), (s = n[0]) == null || s.resume();
    }
  };
}
ct(_0, "createFocusScopesStack");
function vf(n, l) {
  const s = [...n], o = s.indexOf(l);
  return o !== -1 && s.splice(o, 1), s;
}
ct(vf, "arrayRemove");
function C0(n) {
  return n.filter((l) => l.tagName !== "A");
}
ct(C0, "removeLinks");
var gC = Object.defineProperty, mC = (n, l) => gC(n, "name", { value: l, configurable: !0 }), hC = /* @__PURE__ */ v.forwardRef(
  /* @__PURE__ */ mC(function(l, s) {
    var b;
    const { container: o, ...d } = l, [f, g] = v.useState(!1);
    Rn(() => g(!0), []);
    const h = o || f && ((b = globalThis == null ? void 0 : globalThis.document) == null ? void 0 : b.body);
    return h ? e0.createPortal(/* @__PURE__ */ c.jsx(ea.div, { ...d, ref: s }), h) : null;
  }, "Portal")
), yC = Object.defineProperty, fi = (n, l) => yC(n, "name", { value: l, configurable: !0 });
function E0(n, l) {
  return v.useReducer((s, o) => l[s][o] ?? s, n);
}
fi(E0, "useStateMachine");
var Qf = /* @__PURE__ */ fi((n) => {
  const { present: l, children: s } = n, o = w0(l), d = typeof s == "function" ? s({ present: o.isPresent }) : v.Children.only(s), f = z0(o.ref, R0(d));
  return typeof s == "function" || o.isPresent ? v.cloneElement(d, { ref: f }) : null;
}, "Presence");
function w0(n) {
  const [l, s] = v.useState(), o = v.useRef(null), d = v.useRef(n), f = v.useRef("none"), g = v.useRef(void 0), h = n ? "mounted" : "unmounted", [b, x] = E0(h, {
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
  return v.useEffect(() => {
    b === "mounted" ? (f.current = g.current ?? _l(o.current), g.current = void 0) : f.current = "none";
  }, [b]), Rn(() => {
    const C = o.current, y = d.current;
    if (y !== n) {
      const j = f.current, D = _l(C);
      n ? (g.current = D, x("MOUNT")) : D === "none" || (C == null ? void 0 : C.display) === "none" ? x("UNMOUNT") : x(y && j !== D ? "ANIMATION_OUT" : "UNMOUNT"), d.current = n;
    }
  }, [n, x]), Rn(() => {
    if (l) {
      let C;
      const y = l.ownerDocument.defaultView ?? window, E = /* @__PURE__ */ fi((D) => {
        const U = _l(o.current).includes(CSS.escape(D.animationName));
        if (D.target === l && U && (x("ANIMATION_END"), !d.current)) {
          const M = l.style.animationFillMode;
          l.style.animationFillMode = "forwards", C = y.setTimeout(() => {
            l.style.animationFillMode === "forwards" && (l.style.animationFillMode = M);
          });
        }
      }, "handleAnimationEnd"), j = /* @__PURE__ */ fi((D) => {
        D.target === l && (f.current = _l(o.current));
      }, "handleAnimationStart");
      return l.addEventListener("animationstart", j), l.addEventListener("animationcancel", E), l.addEventListener("animationend", E), () => {
        y.clearTimeout(C), l.removeEventListener("animationstart", j), l.removeEventListener("animationcancel", E), l.removeEventListener("animationend", E);
      };
    } else
      x("ANIMATION_END");
  }, [l, x]), {
    isPresent: ["mounted", "unmountSuspended"].includes(b),
    ref: v.useCallback((C) => {
      if (C) {
        const y = getComputedStyle(C);
        o.current = y, g.current = _l(y);
      } else
        o.current = null;
      s(C);
    }, [])
  };
}
fi(w0, "usePresence");
function bf(n, l) {
  if (typeof n == "function")
    return n(l);
  n != null && (n.current = l);
}
fi(bf, "setRef");
function z0(...n) {
  const l = v.useRef(n);
  return l.current = n, v.useCallback((s) => {
    const o = l.current;
    let d = !1;
    const f = o.map((g) => {
      const h = bf(g, s);
      return !d && typeof h == "function" && (d = !0), h;
    });
    if (d)
      return () => {
        for (let g = 0; g < f.length; g++) {
          const h = f[g];
          typeof h == "function" ? h() : bf(o[g], null);
        }
      };
  }, []);
}
fi(z0, "useStableComposedRefs");
function _l(n) {
  return (n == null ? void 0 : n.animationName) || "none";
}
fi(_l, "getAnimationName");
function R0(n) {
  var o, d;
  let l = (o = Object.getOwnPropertyDescriptor(n.props, "ref")) == null ? void 0 : o.get, s = l && "isReactWarning" in l && l.isReactWarning;
  return s ? n.ref : (l = (d = Object.getOwnPropertyDescriptor(n, "ref")) == null ? void 0 : d.get, s = l && "isReactWarning" in l && l.isReactWarning, s ? n.props.ref : n.props.ref || n.ref);
}
fi(R0, "getElementRef");
var vC = Object.defineProperty, Jf = (n, l) => vC(n, "name", { value: l, configurable: !0 }), xs = 0, In = null;
function bC(n) {
  return Wf(), n.children;
}
Jf(bC, "FocusGuards");
function Wf() {
  v.useEffect(() => {
    In || (In = { start: xf(), end: xf() });
    const { start: n, end: l } = In;
    return document.body.firstElementChild !== n && document.body.insertAdjacentElement("afterbegin", n), document.body.lastElementChild !== l && document.body.insertAdjacentElement("beforeend", l), xs++, () => {
      xs === 1 && (In == null || In.start.remove(), In == null || In.end.remove(), In = null), xs = Math.max(0, xs - 1);
    };
  }, []);
}
Jf(Wf, "useFocusGuards");
function xf() {
  const n = document.createElement("span");
  return n.setAttribute("data-radix-focus-guard", ""), n.tabIndex = 0, n.style.outline = "none", n.style.opacity = "0", n.style.position = "fixed", n.style.pointerEvents = "none", n;
}
Jf(xf, "createFocusGuard");
var Gn = function() {
  return Gn = Object.assign || function(l) {
    for (var s, o = 1, d = arguments.length; o < d; o++) {
      s = arguments[o];
      for (var f in s) Object.prototype.hasOwnProperty.call(s, f) && (l[f] = s[f]);
    }
    return l;
  }, Gn.apply(this, arguments);
};
function j0(n, l) {
  var s = {};
  for (var o in n) Object.prototype.hasOwnProperty.call(n, o) && l.indexOf(o) < 0 && (s[o] = n[o]);
  if (n != null && typeof Object.getOwnPropertySymbols == "function")
    for (var d = 0, o = Object.getOwnPropertySymbols(n); d < o.length; d++)
      l.indexOf(o[d]) < 0 && Object.prototype.propertyIsEnumerable.call(n, o[d]) && (s[o[d]] = n[o[d]]);
  return s;
}
function xC(n, l, s) {
  if (s || arguments.length === 2) for (var o = 0, d = l.length, f; o < d; o++)
    (f || !(o in l)) && (f || (f = Array.prototype.slice.call(l, 0, o)), f[o] = l[o]);
  return n.concat(f || Array.prototype.slice.call(l));
}
var Os = "right-scroll-bar-position", Ns = "width-before-scroll-bar", SC = "with-scroll-bars-hidden", _C = "--removed-body-scroll-bar-size";
function Qd(n, l) {
  return typeof n == "function" ? n(l) : n && (n.current = l), n;
}
function CC(n, l) {
  var s = v.useState(function() {
    return {
      // value
      value: n,
      // last callback
      callback: l,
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
  return s.callback = l, s.facade;
}
var EC = typeof window < "u" ? v.useLayoutEffect : v.useEffect, lv = /* @__PURE__ */ new WeakMap();
function wC(n, l) {
  var s = CC(null, function(o) {
    return n.forEach(function(d) {
      return Qd(d, o);
    });
  });
  return EC(function() {
    var o = lv.get(s);
    if (o) {
      var d = new Set(o), f = new Set(n), g = s.current;
      d.forEach(function(h) {
        f.has(h) || Qd(h, null);
      }), f.forEach(function(h) {
        d.has(h) || Qd(h, g);
      });
    }
    lv.set(s, n);
  }, [n]), s;
}
function zC(n) {
  return n;
}
function RC(n, l) {
  l === void 0 && (l = zC);
  var s = [], o = !1, d = {
    read: function() {
      if (o)
        throw new Error("Sidecar: could not `read` from an `assigned` medium. `read` could be used only with `useMedium`.");
      return s.length ? s[s.length - 1] : n;
    },
    useMedium: function(f) {
      var g = l(f, o);
      return s.push(g), function() {
        s = s.filter(function(h) {
          return h !== g;
        });
      };
    },
    assignSyncMedium: function(f) {
      for (o = !0; s.length; ) {
        var g = s;
        s = [], g.forEach(f);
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
      var g = [];
      if (s.length) {
        var h = s;
        s = [], h.forEach(f), g = s;
      }
      var b = function() {
        var C = g;
        g = [], C.forEach(f);
      }, x = function() {
        return Promise.resolve().then(b);
      };
      x(), s = {
        push: function(C) {
          g.push(C), x();
        },
        filter: function(C) {
          return g = g.filter(C), s;
        }
      };
    }
  };
  return d;
}
function jC(n) {
  n === void 0 && (n = {});
  var l = RC(null);
  return l.options = Gn({ async: !0, ssr: !1 }, n), l;
}
var T0 = function(n) {
  var l = n.sideCar, s = j0(n, ["sideCar"]);
  if (!l)
    throw new Error("Sidecar: please provide `sideCar` property to import the right car");
  var o = l.read();
  if (!o)
    throw new Error("Sidecar medium not found");
  return v.createElement(o, Gn({}, s));
};
T0.isSideCarExport = !0;
function TC(n, l) {
  return n.useMedium(l), T0;
}
var O0 = jC(), Jd = function() {
}, Ps = v.forwardRef(function(n, l) {
  var s = v.useRef(null), o = v.useState({
    onScrollCapture: Jd,
    onWheelCapture: Jd,
    onTouchMoveCapture: Jd
  }), d = o[0], f = o[1], g = n.forwardProps, h = n.children, b = n.className, x = n.removeScrollBar, C = n.enabled, y = n.shards, E = n.sideCar, j = n.noRelative, D = n.noIsolation, z = n.inert, U = n.allowPinchZoom, M = n.as, F = M === void 0 ? "div" : M, G = n.gapMode, te = j0(n, ["forwardProps", "children", "className", "removeScrollBar", "enabled", "shards", "sideCar", "noRelative", "noIsolation", "inert", "allowPinchZoom", "as", "gapMode"]), N = E, K = wC([s, l]), I = Gn(Gn({}, te), d);
  return v.createElement(
    v.Fragment,
    null,
    C && v.createElement(N, { sideCar: O0, removeScrollBar: x, shards: y, noRelative: j, noIsolation: D, inert: z, setCallbacks: f, allowPinchZoom: !!U, lockRef: s, gapMode: G }),
    g ? v.cloneElement(v.Children.only(h), Gn(Gn({}, I), { ref: K })) : v.createElement(F, Gn({}, I, { className: b, ref: K }), h)
  );
});
Ps.defaultProps = {
  enabled: !0,
  removeScrollBar: !0,
  inert: !1
};
Ps.classNames = {
  fullWidth: Ns,
  zeroRight: Os
};
var OC = function() {
  if (typeof __webpack_nonce__ < "u")
    return __webpack_nonce__;
};
function NC() {
  if (!document)
    return null;
  var n = document.createElement("style");
  n.type = "text/css";
  var l = OC();
  return l && n.setAttribute("nonce", l), n;
}
function AC(n, l) {
  n.styleSheet ? n.styleSheet.cssText = l : n.appendChild(document.createTextNode(l));
}
function DC(n) {
  var l = document.head || document.getElementsByTagName("head")[0];
  l.appendChild(n);
}
var MC = function() {
  var n = 0, l = null;
  return {
    add: function(s) {
      n == 0 && (l = NC()) && (AC(l, s), DC(l)), n++;
    },
    remove: function() {
      n--, !n && l && (l.parentNode && l.parentNode.removeChild(l), l = null);
    }
  };
}, HC = function() {
  var n = MC();
  return function(l, s) {
    v.useEffect(function() {
      return n.add(l), function() {
        n.remove();
      };
    }, [l && s]);
  };
}, N0 = function() {
  var n = HC(), l = function(s) {
    var o = s.styles, d = s.dynamic;
    return n(o, d), null;
  };
  return l;
}, kC = {
  left: 0,
  top: 0,
  right: 0,
  gap: 0
}, Wd = function(n) {
  return parseInt(n || "", 10) || 0;
}, UC = function(n) {
  var l = window.getComputedStyle(document.body), s = l[n === "padding" ? "paddingLeft" : "marginLeft"], o = l[n === "padding" ? "paddingTop" : "marginTop"], d = l[n === "padding" ? "paddingRight" : "marginRight"];
  return [Wd(s), Wd(o), Wd(d)];
}, LC = function(n) {
  if (n === void 0 && (n = "margin"), typeof window > "u")
    return kC;
  var l = UC(n), s = document.documentElement.clientWidth, o = window.innerWidth;
  return {
    left: l[0],
    top: l[1],
    right: l[2],
    gap: Math.max(0, o - s + l[2] - l[0])
  };
}, BC = N0(), wl = "data-scroll-locked", VC = function(n, l, s, o) {
  var d = n.left, f = n.top, g = n.right, h = n.gap;
  return s === void 0 && (s = "margin"), `
  .`.concat(SC, ` {
   overflow: hidden `).concat(o, `;
   padding-right: `).concat(h, "px ").concat(o, `;
  }
  body[`).concat(wl, `] {
    overflow: hidden `).concat(o, `;
    overscroll-behavior: contain;
    `).concat([
    l && "position: relative ".concat(o, ";"),
    s === "margin" && `
    padding-left: `.concat(d, `px;
    padding-top: `).concat(f, `px;
    padding-right: `).concat(g, `px;
    margin-left:0;
    margin-top:0;
    margin-right: `).concat(h, "px ").concat(o, `;
    `),
    s === "padding" && "padding-right: ".concat(h, "px ").concat(o, ";")
  ].filter(Boolean).join(""), `
  }

  .`).concat(Os, ` {
    right: `).concat(h, "px ").concat(o, `;
  }

  .`).concat(Ns, ` {
    margin-right: `).concat(h, "px ").concat(o, `;
  }

  .`).concat(Os, " .").concat(Os, ` {
    right: 0 `).concat(o, `;
  }

  .`).concat(Ns, " .").concat(Ns, ` {
    margin-right: 0 `).concat(o, `;
  }

  body[`).concat(wl, `] {
    `).concat(_C, ": ").concat(h, `px;
  }
`);
}, rv = function() {
  var n = parseInt(document.body.getAttribute(wl) || "0", 10);
  return isFinite(n) ? n : 0;
}, IC = function() {
  v.useEffect(function() {
    return document.body.setAttribute(wl, (rv() + 1).toString()), function() {
      var n = rv() - 1;
      n <= 0 ? document.body.removeAttribute(wl) : document.body.setAttribute(wl, n.toString());
    };
  }, []);
}, qC = function(n) {
  var l = n.noRelative, s = n.noImportant, o = n.gapMode, d = o === void 0 ? "margin" : o;
  IC();
  var f = v.useMemo(function() {
    return LC(d);
  }, [d]);
  return v.createElement(BC, { styles: VC(f, !l, d, s ? "" : "!important") });
}, Sf = !1;
if (typeof window < "u")
  try {
    var Ss = Object.defineProperty({}, "passive", {
      get: function() {
        return Sf = !0, !0;
      }
    });
    window.addEventListener("test", Ss, Ss), window.removeEventListener("test", Ss, Ss);
  } catch {
    Sf = !1;
  }
var bl = Sf ? { passive: !1 } : !1, GC = function(n) {
  return n.tagName === "TEXTAREA";
}, A0 = function(n, l) {
  if (!(n instanceof Element))
    return !1;
  var s = window.getComputedStyle(n);
  return (
    // not-not-scrollable
    s[l] !== "hidden" && // contains scroll inside self
    !(s.overflowY === s.overflowX && !GC(n) && s[l] === "visible")
  );
}, KC = function(n) {
  return A0(n, "overflowY");
}, FC = function(n) {
  return A0(n, "overflowX");
}, ov = function(n, l) {
  var s = l.ownerDocument, o = l;
  do {
    typeof ShadowRoot < "u" && o instanceof ShadowRoot && (o = o.host);
    var d = D0(n, o);
    if (d) {
      var f = M0(n, o), g = f[1], h = f[2];
      if (g > h)
        return !0;
    }
    o = o.parentNode;
  } while (o && o !== s.body);
  return !1;
}, YC = function(n) {
  var l = n.scrollTop, s = n.scrollHeight, o = n.clientHeight;
  return [
    l,
    s,
    o
  ];
}, $C = function(n) {
  var l = n.scrollLeft, s = n.scrollWidth, o = n.clientWidth;
  return [
    l,
    s,
    o
  ];
}, D0 = function(n, l) {
  return n === "v" ? KC(l) : FC(l);
}, M0 = function(n, l) {
  return n === "v" ? YC(l) : $C(l);
}, XC = function(n, l) {
  return n === "h" && l === "rtl" ? -1 : 1;
}, PC = function(n, l, s, o, d) {
  var f = XC(n, window.getComputedStyle(l).direction), g = f * o, h = s.target, b = l.contains(h), x = !1, C = g > 0, y = 0, E = 0;
  do {
    if (!h)
      break;
    var j = M0(n, h), D = j[0], z = j[1], U = j[2], M = z - U - f * D;
    (D || M) && D0(n, h) && (y += M, E += D);
    var F = h.parentNode;
    h = F && F.nodeType === Node.DOCUMENT_FRAGMENT_NODE ? F.host : F;
  } while (
    // portaled content
    !b && h !== document.body || // self content
    b && (l.contains(h) || l === h)
  );
  return (C && Math.abs(y) < 1 || !C && Math.abs(E) < 1) && (x = !0), x;
}, _s = function(n) {
  return "changedTouches" in n ? [n.changedTouches[0].clientX, n.changedTouches[0].clientY] : [0, 0];
}, sv = function(n) {
  return [n.deltaX, n.deltaY];
}, uv = function(n) {
  return n && "current" in n ? n.current : n;
}, ZC = function(n, l) {
  return n[0] === l[0] && n[1] === l[1];
}, QC = function(n) {
  return `
  .block-interactivity-`.concat(n, ` {pointer-events: none;}
  .allow-interactivity-`).concat(n, ` {pointer-events: all;}
`);
}, JC = 0, xl = [];
function WC(n) {
  var l = v.useRef([]), s = v.useRef([0, 0]), o = v.useRef(), d = v.useState(JC++)[0], f = v.useState(N0)[0], g = v.useRef(n);
  v.useEffect(function() {
    g.current = n;
  }, [n]), v.useEffect(function() {
    if (n.inert) {
      document.body.classList.add("block-interactivity-".concat(d));
      var z = xC([n.lockRef.current], (n.shards || []).map(uv), !0).filter(Boolean);
      return z.forEach(function(U) {
        return U.classList.add("allow-interactivity-".concat(d));
      }), function() {
        document.body.classList.remove("block-interactivity-".concat(d)), z.forEach(function(U) {
          return U.classList.remove("allow-interactivity-".concat(d));
        });
      };
    }
  }, [n.inert, n.lockRef.current, n.shards]);
  var h = v.useCallback(function(z, U) {
    if ("touches" in z && z.touches.length === 2 || z.type === "wheel" && z.ctrlKey)
      return !g.current.allowPinchZoom;
    var M = _s(z), F = s.current, G = "deltaX" in z ? z.deltaX : F[0] - M[0], te = "deltaY" in z ? z.deltaY : F[1] - M[1], N, K = z.target, I = Math.abs(G) > Math.abs(te) ? "h" : "v";
    if ("touches" in z && I === "h" && K.type === "range")
      return !1;
    var Y = window.getSelection(), ue = Y && Y.anchorNode, fe = ue ? ue === K || ue.contains(K) : !1;
    if (fe)
      return !1;
    var ve = ov(I, K);
    if (!ve)
      return !0;
    if (ve ? N = I : (N = I === "v" ? "h" : "v", ve = ov(I, K)), !ve)
      return !1;
    if (!o.current && "changedTouches" in z && (G || te) && (o.current = N), !N)
      return !0;
    var oe = o.current || N;
    return PC(oe, U, z, oe === "h" ? G : te);
  }, []), b = v.useCallback(function(z) {
    var U = z;
    if (!(!xl.length || xl[xl.length - 1] !== f)) {
      var M = "deltaY" in U ? sv(U) : _s(U), F = l.current.filter(function(N) {
        return N.name === U.type && (N.target === U.target || U.target === N.shadowParent) && ZC(N.delta, M);
      })[0];
      if (F && F.should) {
        U.cancelable && U.preventDefault();
        return;
      }
      if (!F) {
        var G = (g.current.shards || []).map(uv).filter(Boolean).filter(function(N) {
          return N.contains(U.target);
        }), te = G.length > 0 ? h(U, G[0]) : !g.current.noIsolation;
        te && U.cancelable && U.preventDefault();
      }
    }
  }, []), x = v.useCallback(function(z, U, M, F) {
    var G = { name: z, delta: U, target: M, should: F, shadowParent: e2(M) };
    l.current.push(G), setTimeout(function() {
      l.current = l.current.filter(function(te) {
        return te !== G;
      });
    }, 1);
  }, []), C = v.useCallback(function(z) {
    s.current = _s(z), o.current = void 0;
  }, []), y = v.useCallback(function(z) {
    x(z.type, sv(z), z.target, h(z, n.lockRef.current));
  }, []), E = v.useCallback(function(z) {
    x(z.type, _s(z), z.target, h(z, n.lockRef.current));
  }, []);
  v.useEffect(function() {
    return xl.push(f), n.setCallbacks({
      onScrollCapture: y,
      onWheelCapture: y,
      onTouchMoveCapture: E
    }), document.addEventListener("wheel", b, bl), document.addEventListener("touchmove", b, bl), document.addEventListener("touchstart", C, bl), function() {
      xl = xl.filter(function(z) {
        return z !== f;
      }), document.removeEventListener("wheel", b, bl), document.removeEventListener("touchmove", b, bl), document.removeEventListener("touchstart", C, bl);
    };
  }, []);
  var j = n.removeScrollBar, D = n.inert;
  return v.createElement(
    v.Fragment,
    null,
    D ? v.createElement(f, { styles: QC(d) }) : null,
    j ? v.createElement(qC, { noRelative: n.noRelative, gapMode: n.gapMode }) : null
  );
}
function e2(n) {
  for (var l = null; n !== null; )
    n instanceof ShadowRoot && (l = n.host, n = n.host), n = n.parentNode;
  return l;
}
const t2 = TC(O0, WC);
var H0 = v.forwardRef(function(n, l) {
  return v.createElement(Ps, Gn({}, n, { ref: l, sideCar: t2 }));
});
H0.classNames = Ps.classNames;
var n2 = Object.defineProperty, gi = (n, l) => n2(n, "name", { value: l, configurable: !0 }), Rr = /* @__PURE__ */ new WeakMap(), Cs = /* @__PURE__ */ new WeakMap(), ef = 0, tf = /* @__PURE__ */ new Map(), i2 = /* @__PURE__ */ new Set([
  //
  "link",
  "meta",
  "noscript",
  "script",
  "style",
  "template"
]), a2 = "[aria-live], [data-radix-aria-hidden-exclude]", _f = "radix-aria-hidden-exclude-mount", Cf = "radix-aria-hidden-exclude-unmount";
function l2(n) {
  n.dispatchEvent(new Event(_f, { bubbles: !0, composed: !0 }));
}
gi(l2, "notifyExcludedElementMounted");
function r2(n) {
  n.dispatchEvent(
    new Event(Cf, { bubbles: !0, composed: !0 })
  );
}
gi(r2, "notifyExcludedElementUnmounting");
function ep(n) {
  return n && (n.host || ep(n.parentNode));
}
gi(ep, "unwrapHost");
function k0(n, l) {
  const s = /* @__PURE__ */ new Set();
  for (const o of l)
    if (n.contains(o))
      s.add(o);
    else {
      const d = ep(o);
      d && n.contains(d) && s.add(d);
    }
  return s;
}
gi(k0, "correctTargets");
function tp(n, l, s, o) {
  const d = k0(l, n), f = tf.get(s) ?? /* @__PURE__ */ new WeakMap();
  tf.set(s, f);
  const g = /* @__PURE__ */ new Set(), h = /* @__PURE__ */ new WeakSet(), b = new Set(d);
  for (const N of l.querySelectorAll(a2))
    b.add(N);
  let x = /* @__PURE__ */ new Set(), C = /* @__PURE__ */ new Set(), y = !1;
  return E(l, b), ef++, l.addEventListener(_f, M), l.addEventListener(Cf, F), () => {
    y = !0, l.removeEventListener(_f, M), l.removeEventListener(Cf, F);
    for (const N of g)
      D(N);
    ef--, ef || (Rr = /* @__PURE__ */ new WeakMap(), Cs = /* @__PURE__ */ new WeakMap(), tf.clear());
  };
  function E(N, K) {
    x = /* @__PURE__ */ new Set(), C = new Set(b);
    for (const I of K)
      G(I);
    te(N), x.clear(), C.clear();
  }
  function j(N) {
    const K = N.getAttribute(o), I = o === "inert" ? K !== null : K !== null && K !== "false", Y = (Rr.get(N) || 0) + 1, ue = (f.get(N) || 0) + 1;
    Rr.set(N, Y), f.set(N, ue), g.add(N), Y === 1 && I && Cs.set(N, !0), ue === 1 && N.setAttribute(s, "true"), I || N.setAttribute(o, "true");
  }
  function D(N) {
    const K = Rr.get(N) - 1, I = f.get(N) - 1;
    Rr.set(N, K), f.set(N, I), g.delete(N), K || (Cs.has(N) || N.removeAttribute(o), Cs.delete(N)), I || N.removeAttribute(s);
  }
  function z(N) {
    for (const K of b)
      if (N.contains(K))
        return !0;
    return !1;
  }
  function U(N) {
    for (const K of b)
      if (K.contains(N))
        return !0;
    return !1;
  }
  function M(N) {
    const K = N.target;
    let I = null, Y = !1, ue = K;
    for (; ue && ue !== l; ) {
      if (g.has(ue)) {
        I = ue;
        break;
      }
      h.has(ue) && (Y = !0), ue = ue.parentElement;
    }
    I ? (b.add(K), D(I), E(I, [K])) : Y && b.add(K);
  }
  function F(N) {
    const K = N.target;
    if (!b.has(K))
      return;
    const I = [];
    let Y = K.parentElement;
    for (; Y && Y !== l; )
      I.push(Y), Y = Y.parentElement;
    queueMicrotask(() => {
      if (y || K.isConnected)
        return;
      b.delete(K);
      let ue = null;
      for (const fe of I)
        if (fe.isConnected) {
          if (z(fe) || U(fe))
            break;
          h.has(fe) && (ue = fe);
        }
      if (ue) {
        for (const fe of g)
          ue.contains(fe) && D(fe);
        j(ue);
      }
    });
  }
  function G(N) {
    !N || x.has(N) || (x.add(N), G(N.parentNode));
  }
  function te(N) {
    if (!(!N || C.has(N))) {
      h.add(N);
      for (const K of N.children)
        if (!i2.has(K.localName))
          if (x.has(K))
            te(K);
          else
            try {
              j(K);
            } catch {
            }
    }
  }
}
gi(tp, "applyAttributeToOthers");
function np(n, l, s = "data-aria-hidden") {
  return tp(n, l, s, "aria-hidden");
}
gi(np, "hideOthers");
function U0(n, l, s = "data-inert-ed") {
  return tp(n, l, s, "inert");
}
gi(U0, "inertOthers");
function L0() {
  return typeof HTMLElement < "u" && HTMLElement.prototype.hasOwnProperty("inert");
}
gi(L0, "supportsInert");
function o2(n, l, s = "data-suppressed") {
  return (L0() ? U0 : np)(n, l, s);
}
gi(o2, "suppressOthers");
var s2 = Object.defineProperty, Ht = (n, l) => s2(n, "name", { value: l, configurable: !0 }), ip = "Dialog", [B0, V0] = /* @__PURE__ */ Ff(ip), [u2, jn] = B0(ip), I0 = /* @__PURE__ */ Ht((n) => {
  const {
    __scopeDialog: l,
    children: s,
    open: o,
    defaultOpen: d,
    onOpenChange: f,
    modal: g = !0
  } = n, h = v.useRef(null), b = v.useRef(null), { nodes: x, registry: C } = y0(), [y, E] = Qv({
    prop: o,
    defaultProp: d ?? !1,
    onChange: f,
    caller: ip
  }), j = Us(), D = Us(), [z, U] = v.useState(j), [M, F] = v.useState(D), [G, te] = v.useState(() => /* @__PURE__ */ new Set()), [N, K] = v.useState(0);
  return /* @__PURE__ */ c.jsx(
    u2,
    {
      scope: l,
      triggerRef: h,
      contentRef: b,
      contentId: M || D,
      setContentId: F,
      titleId: z || j,
      setTitleId: U,
      descriptionIds: G,
      setDescriptionIds: te,
      titlePresent: N > 0,
      descriptionPresent: G.size > 0,
      setTitleCount: K,
      open: y,
      onOpenChange: E,
      onOpenToggle: v.useCallback(() => E((I) => !I), [E]),
      modal: g,
      branchNodes: x,
      branchRegistry: C,
      children: s
    }
  );
}, "Dialog"), c2 = "DialogTrigger", d2 = /* @__PURE__ */ v.forwardRef(
  /* @__PURE__ */ Ht(function(l, s) {
    const { __scopeDialog: o, ...d } = l, f = jn(c2, o), g = pi(s, f.triggerRef);
    return /* @__PURE__ */ c.jsx(
      ea.button,
      {
        type: "button",
        "aria-haspopup": "dialog",
        "aria-expanded": f.open,
        "aria-controls": f.open ? f.contentId : void 0,
        "data-state": Zs(f.open),
        ...d,
        ref: g,
        onClick: Kn(l.onClick, f.onOpenToggle)
      }
    );
  }, "DialogTrigger")
), q0 = "DialogPortal", [f2, G0] = B0(q0, {
  forceMount: void 0
}), K0 = /* @__PURE__ */ Ht((n) => {
  const { __scopeDialog: l, forceMount: s, children: o, container: d } = n, f = jn(q0, l);
  return /* @__PURE__ */ c.jsx(f2, { scope: l, forceMount: s, children: v.Children.map(o, (g) => /* @__PURE__ */ c.jsx(Qf, { present: s || f.open, children: /* @__PURE__ */ c.jsx(hC, { asChild: !0, container: d, children: g }) })) });
}, "DialogPortal"), Ef = "DialogOverlay", F0 = /* @__PURE__ */ v.forwardRef(
  /* @__PURE__ */ Ht(function(l, s) {
    const o = G0(Ef, l.__scopeDialog), { forceMount: d = o.forceMount, ...f } = l, g = jn(Ef, l.__scopeDialog);
    return g.modal ? /* @__PURE__ */ c.jsx(Qf, { present: d || g.open, children: /* @__PURE__ */ c.jsx(g2, { ...f, ref: s }) }) : null;
  }, "DialogOverlay")
), p2 = /* @__PURE__ */ Xf("DialogOverlay.RemoveScroll"), g2 = /* @__PURE__ */ v.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Ht(function(l, s) {
    const { __scopeDialog: o, ...d } = l, f = jn(Ef, o), g = f0(), h = pi(s, g);
    return (
      // Make sure `Content` is scrollable even when it doesn't live inside
      // `RemoveScroll` (eg. when `Overlay` and `Content` are siblings). Nested
      // layers are registered as branches and added as shards so they remain
      // scrollable too. See https://github.com/radix-ui/primitives/issues/3423
      /* @__PURE__ */ c.jsx(
        H0,
        {
          as: p2,
          allowPinchZoom: !0,
          shards: v.useMemo(
            () => [f.contentRef, ...f.branchNodes.map((b) => ({ current: b }))],
            [f.contentRef, f.branchNodes]
          ),
          children: /* @__PURE__ */ c.jsx(
            ea.div,
            {
              "data-state": Zs(f.open),
              ...d,
              ref: h,
              style: { pointerEvents: "auto", ...d.style }
            }
          )
        }
      )
    );
  }, "DialogOverlayImpl")
), Hr = "DialogContent", Y0 = /* @__PURE__ */ v.forwardRef(
  /* @__PURE__ */ Ht(function(l, s) {
    const o = G0(Hr, l.__scopeDialog), { forceMount: d = o.forceMount, ...f } = l, g = jn(Hr, l.__scopeDialog);
    return /* @__PURE__ */ c.jsx(Qf, { present: d || g.open, children: g.modal ? /* @__PURE__ */ c.jsx(m2, { ...f, ref: s }) : /* @__PURE__ */ c.jsx(h2, { ...f, ref: s }) });
  }, "DialogContent")
), m2 = /* @__PURE__ */ v.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Ht(function(l, s) {
    const o = jn(Hr, l.__scopeDialog), d = v.useRef(null), f = pi(s, o.contentRef, d);
    return v.useEffect(() => {
      const g = d.current;
      if (g) {
        const h = g.ownerDocument;
        return np(/* @__PURE__ */ new Set([g]), h.body);
      }
    }, []), /* @__PURE__ */ c.jsx(
      $0,
      {
        ...l,
        ref: f,
        trapFocus: o.open,
        disableOutsidePointerEvents: o.open,
        onCloseAutoFocus: Kn(l.onCloseAutoFocus, (g) => {
          var h;
          g.preventDefault(), (h = o.triggerRef.current) == null || h.focus();
        }),
        onPointerDownOutside: Kn(l.onPointerDownOutside, (g) => {
          const h = g.detail.originalEvent, b = h.button === 0 && h.ctrlKey === !0;
          (h.button === 2 || b) && g.preventDefault();
        }),
        onFocusOutside: Kn(
          l.onFocusOutside,
          (g) => g.preventDefault()
        )
      }
    );
  }, "DialogContentModal")
), h2 = /* @__PURE__ */ v.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Ht(function(l, s) {
    const o = jn(Hr, l.__scopeDialog), d = v.useRef(!1), f = v.useRef(!1);
    return /* @__PURE__ */ c.jsx(
      $0,
      {
        ...l,
        ref: s,
        trapFocus: !1,
        disableOutsidePointerEvents: !1,
        onCloseAutoFocus: (g) => {
          var h, b;
          (h = l.onCloseAutoFocus) == null || h.call(l, g), g.defaultPrevented || (d.current || (b = o.triggerRef.current) == null || b.focus(), g.preventDefault()), d.current = !1, f.current = !1;
        },
        onInteractOutside: (g) => {
          var x, C;
          (x = l.onInteractOutside) == null || x.call(l, g), g.defaultPrevented || (d.current = !0, g.detail.originalEvent.type === "pointerdown" && (f.current = !0));
          const h = g.target;
          ((C = o.triggerRef.current) == null ? void 0 : C.contains(h)) && g.preventDefault(), g.detail.originalEvent.type === "focusin" && f.current && g.preventDefault();
        }
      }
    );
  }, "DialogContentNonModal")
), $0 = /* @__PURE__ */ v.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Ht(function(l, s) {
    const {
      __scopeDialog: o,
      trapFocus: d,
      onOpenAutoFocus: f,
      onCloseAutoFocus: g,
      "aria-describedby": h,
      children: b,
      id: x,
      ...C
    } = l, y = jn(Hr, o);
    Wf();
    const { setContentId: E } = y;
    return Rn(() => (E(Qs(x) || void 0), () => E(void 0)), [x, E]), /* @__PURE__ */ c.jsx(h0, { registry: y.branchRegistry, children: /* @__PURE__ */ c.jsx(
      fC,
      {
        asChild: !0,
        loop: !0,
        trapped: d,
        branches: y.branchNodes,
        onMountAutoFocus: f,
        onUnmountAutoFocus: g,
        children: /* @__PURE__ */ c.jsx(
          uC,
          {
            role: "dialog",
            id: y.contentId,
            "aria-labelledby": y.titlePresent ? y.titleId : void 0,
            "aria-describedby": y.descriptionPresent ? Z0(h, ...y.descriptionIds) : h,
            "data-state": Zs(y.open),
            ...C,
            ref: s,
            deferPointerDownOutside: !0,
            onDismiss: () => y.onOpenChange(!1),
            children: b
          }
        )
      }
    ) });
  }, "DialogContentImpl")
), X0 = /* @__PURE__ */ v.forwardRef(
  /* @__PURE__ */ Ht(function(l, s) {
    const { __scopeDialog: o, id: d, ...f } = l, g = jn("DialogTitle", o), { setTitleCount: h, setTitleId: b } = g;
    return Rn(() => (h((x) => x + 1), () => h((x) => x - 1)), [h]), Rn(() => (b(Qs(d) || void 0), () => b(void 0)), [d, b]), /* @__PURE__ */ c.jsx(ea.h2, { id: g.titleId, ...f, ref: s });
  }, "DialogTitle")
), P0 = /* @__PURE__ */ v.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Ht(function(l, s) {
    const { __scopeDialog: o, id: d, ...f } = l, g = jn("DialogDescription", o), { setDescriptionIds: h } = g, b = Us(), x = Qs(d) || b;
    return Rn(() => (h((C) => {
      if (C.has(x))
        return C;
      const y = new Set(C);
      return y.add(x), y;
    }), () => {
      h((C) => {
        const y = new Set(C);
        return y.delete(x), y.size === C.size ? C : y;
      });
    }), [h, x]), /* @__PURE__ */ c.jsx(ea.p, { id: x, ...f, ref: s });
  }, "DialogDescription")
), y2 = "DialogClose", ap = /* @__PURE__ */ v.forwardRef(
  /* @__PURE__ */ Ht(function(l, s) {
    const { __scopeDialog: o, ...d } = l, f = jn(y2, o);
    return /* @__PURE__ */ c.jsx(
      ea.button,
      {
        type: "button",
        ...d,
        ref: s,
        onClick: Kn(l.onClick, () => f.onOpenChange(!1))
      }
    );
  }, "DialogClose")
);
function Z0(...n) {
  const l = /* @__PURE__ */ new Set();
  for (const s of n)
    if (typeof s == "string")
      for (const o of s.trim().split(/\s+/))
        o && l.add(o);
  return l.size > 0 ? Array.from(l).join(" ") : void 0;
}
Ht(Z0, "concatAriaDescribedby");
function Zs(n) {
  return n ? "open" : "closed";
}
Ht(Zs, "getState");
function Qs(n) {
  return typeof n == "number" ? String(n) : n;
}
Ht(Qs, "toValidId");
var v2 = Object.defineProperty, mi = (n, l) => v2(n, "name", { value: l, configurable: !0 }), b2 = "AlertDialog", [x2, JE] = /* @__PURE__ */ Ff(b2, [
  V0
]), hi = V0(), S2 = /* @__PURE__ */ mi((n) => {
  const { __scopeAlertDialog: l, ...s } = n, o = hi(l);
  return /* @__PURE__ */ c.jsx(I0, { ...o, ...s, modal: !0 });
}, "AlertDialog");
v.forwardRef(
  /* @__PURE__ */ mi(function(l, s) {
    const { __scopeAlertDialog: o, ...d } = l, f = hi(o);
    return /* @__PURE__ */ c.jsx(d2, { ...f, ...d, ref: s });
  }, "AlertDialogTrigger")
);
var _2 = /* @__PURE__ */ mi((n) => {
  const { __scopeAlertDialog: l, ...s } = n, o = hi(l);
  return /* @__PURE__ */ c.jsx(K0, { ...o, ...s });
}, "AlertDialogPortal"), C2 = v.forwardRef(
  /* @__PURE__ */ mi(function(l, s) {
    const { __scopeAlertDialog: o, ...d } = l, f = hi(o);
    return /* @__PURE__ */ c.jsx(F0, { ...f, ...d, ref: s });
  }, "AlertDialogOverlay")
), E2 = "AlertDialogContent", [w2, z2] = x2(E2), R2 = v.forwardRef(
  /* @__PURE__ */ mi(function(l, s) {
    const { __scopeAlertDialog: o, children: d, ...f } = l, g = hi(o), h = v.useRef(null), b = pi(s, h), x = v.useRef(null);
    return /* @__PURE__ */ c.jsx(w2, { scope: o, cancelRef: x, children: /* @__PURE__ */ c.jsx(
      Y0,
      {
        role: "alertdialog",
        ...g,
        ...f,
        ref: b,
        onOpenAutoFocus: Kn(f.onOpenAutoFocus, (C) => {
          var y;
          C.preventDefault(), (y = x.current) == null || y.focus({ preventScroll: !0 });
        }),
        onPointerDownOutside: (C) => C.preventDefault(),
        onInteractOutside: (C) => C.preventDefault(),
        children: d
      }
    ) });
  }, "AlertDialogContent")
), j2 = v.forwardRef(
  /* @__PURE__ */ mi(function(l, s) {
    const { __scopeAlertDialog: o, ...d } = l, f = hi(o);
    return /* @__PURE__ */ c.jsx(X0, { ...f, ...d, ref: s });
  }, "AlertDialogTitle")
), T2 = v.forwardRef(/* @__PURE__ */ mi(function(l, s) {
  const { __scopeAlertDialog: o, ...d } = l, f = hi(o);
  return /* @__PURE__ */ c.jsx(P0, { ...f, ...d, ref: s });
}, "AlertDialogDescription")), O2 = v.forwardRef(
  /* @__PURE__ */ mi(function(l, s) {
    const { __scopeAlertDialog: o, ...d } = l, f = hi(o);
    return /* @__PURE__ */ c.jsx(ap, { ...f, ...d, ref: s });
  }, "AlertDialogAction")
), N2 = "AlertDialogCancel", A2 = v.forwardRef(
  /* @__PURE__ */ mi(function(l, s) {
    const { __scopeAlertDialog: o, ...d } = l, { cancelRef: f } = z2(N2, o), g = hi(o), h = pi(s, f);
    return /* @__PURE__ */ c.jsx(ap, { ...g, ...d, ref: h });
  }, "AlertDialogCancel")
);
const le = Tv.forwardRef(
  function({ className: l = "", variant: s = "secondary", ...o }, d) {
    return /* @__PURE__ */ c.jsx("button", { ref: d, className: `pi-button pi-button--${s} ${l}`, ...o });
  }
);
function Mt({ className: n = "", ...l }) {
  return /* @__PURE__ */ c.jsx("input", { className: `pi-input ${n}`, ...l });
}
function qt({ className: n = "", ...l }) {
  return /* @__PURE__ */ c.jsx("select", { className: `pi-select ${n}`, ...l });
}
function Ls({ className: n = "", ...l }) {
  return /* @__PURE__ */ c.jsx("textarea", { className: `pi-textarea ${n}`, ...l });
}
function zl({ tone: n, children: l }) {
  return /* @__PURE__ */ c.jsx("span", { className: `pi-badge pi-badge--${n}`, children: l });
}
function Ye({ label: n, help: l, error: s, htmlFor: o, children: d }) {
  const f = `${o}-help`, g = `${o}-error`, h = s ? g : l ? f : void 0, b = v.isValidElement(d) ? v.cloneElement(d, {
    "aria-describedby": [d.props["aria-describedby"], h].filter(Boolean).join(" ") || void 0
  }) : d;
  return /* @__PURE__ */ c.jsxs("div", { className: "pi-field", children: [
    /* @__PURE__ */ c.jsx("label", { className: "pi-label", htmlFor: o, children: n }),
    b,
    s ? /* @__PURE__ */ c.jsx("p", { className: "pi-field-error", id: g, role: "alert", children: s }) : l ? /* @__PURE__ */ c.jsx("p", { className: "pi-field-help", id: f, children: l }) : null
  ] });
}
const wn = I0;
function zn({ title: n, description: l, closeLabel: s, children: o, kind: d = "dialog" }) {
  return /* @__PURE__ */ c.jsxs(K0, { children: [
    /* @__PURE__ */ c.jsx(F0, { className: "pi-overlay" }),
    /* @__PURE__ */ c.jsxs(Y0, { className: d === "drawer" ? "pi-drawer" : d === "wide" ? "pi-dialog pi-dialog--wide" : "pi-dialog", children: [
      /* @__PURE__ */ c.jsxs("div", { className: "pi-dialog-heading", children: [
        /* @__PURE__ */ c.jsxs("div", { children: [
          /* @__PURE__ */ c.jsx(X0, { className: "pi-dialog-title", children: n }),
          l ? /* @__PURE__ */ c.jsx(P0, { className: "pi-dialog-description", children: l }) : null
        ] }),
        /* @__PURE__ */ c.jsx(ap, { className: "pi-icon-button", "aria-label": s, children: /* @__PURE__ */ c.jsx(E_, { "aria-hidden": "true", size: 18 }) })
      ] }),
      o
    ] })
  ] });
}
const Br = S2, Vr = A2, Js = O2;
function Ir({ title: n, description: l, children: s }) {
  return /* @__PURE__ */ c.jsxs(_2, { children: [
    /* @__PURE__ */ c.jsx(C2, { className: "pi-overlay" }),
    /* @__PURE__ */ c.jsxs(R2, { className: "pi-alert-dialog", children: [
      /* @__PURE__ */ c.jsx(j2, { className: "pi-dialog-title", children: n }),
      /* @__PURE__ */ c.jsx(T2, { className: "pi-dialog-description", children: l }),
      s
    ] })
  ] });
}
const D2 = {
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
  scopeTargetOrg: "Selected organization"
}, M2 = {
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
  scopeTargetOrg: "指定した組織"
}, H2 = {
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
  scopeTargetOrg: "指定组织"
}, k2 = {
  "en-US": D2,
  "zh-CN": H2,
  "ja-JP": M2
};
function U2(n) {
  const l = n.trim().toLowerCase();
  return l === "zh" || l.startsWith("zh-") ? "zh-CN" : l === "ja" || l.startsWith("ja-") ? "ja-JP" : "en-US";
}
function Ws(n) {
  const l = U2(n), s = k2[l];
  return {
    locale: l,
    text(o, d = {}) {
      return Object.entries(d).reduce(
        (f, [g, h]) => f.replaceAll(`{${g}}`, String(h)),
        s[o]
      );
    },
    date(o) {
      return new Intl.DateTimeFormat(l, { dateStyle: "medium", timeStyle: "short" }).format(new Date(o));
    }
  };
}
const Ea = {
  search: "identity.users.search",
  create: "identity.users.create",
  invite: "identity.users.invite",
  resendInvitation: "identity.users.invitation_resend",
  disableImpact: "identity.users.disable_impact",
  disable: "identity.users.disable",
  enable: "identity.users.enable"
}, Q0 = ["employee", "contractor", "partner_staff", "temporary"], As = "/praxis/management/members", J0 = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/, cv = /^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/, dv = ["id", "user_id", "name", "email", "account_type", "reporting_path", "status", "version", "created_at", "updated_at"], L2 = ["given_name", "middle_name", "family_name", "name_prefix", "name_suffix", "native_name", "name_locale", "phone", "locale", "timezone", "org_id", "support_org_id", "manager_user_id", "worker_no", "worker_type", "work_status", "start_date", "end_date"];
class B2 {
  constructor(l) {
    this.host = l;
  }
  async list(l = {}, s) {
    var f;
    const o = new URLSearchParams({ limit: "50" });
    l.after && o.set("after", l.after), (f = l.search) != null && f.trim() && o.set("search", l.search.trim()), l.status && o.set("status", l.status);
    const d = await this.host.request({
      audience: Ze,
      path: `${As}?${o.toString()}`,
      init: { method: "GET", headers: { Accept: "application/json" }, signal: s }
    });
    return V2(await We(d, 512 * 1024));
  }
  async get(l, s) {
    const o = await this.host.request({
      audience: Ze,
      path: Es(l),
      init: { method: "GET", headers: { Accept: "application/json" }, signal: s }
    });
    return eu(await We(o, 64 * 1024));
  }
  async invite(l) {
    const s = await this.host.request({
      audience: Ze,
      path: `${As}/invitations`,
      init: { method: "POST", headers: pv(), body: JSON.stringify(fv(l)) }
    });
    return q2(await We(s, 96 * 1024));
  }
  async create(l) {
    const s = await this.host.request({
      audience: Ze,
      path: As,
      init: { method: "POST", headers: pv(), body: JSON.stringify(fv(l)) }
    });
    return I2(await We(s, 96 * 1024));
  }
  async resendInvitation(l) {
    const s = await this.host.request({
      audience: Ze,
      path: `${Es(l)}/invitation`,
      init: { method: "POST", headers: gv() }
    }), o = await We(s, 16 * 1024);
    return (!Wi(o) || !kr(o, ["status", "expires_at"]) || o.status !== "sent") && it(), { status: "sent", expiresAtMillis: Bs(o.expires_at) };
  }
  async disableImpact(l) {
    const s = await this.host.request({
      audience: Ze,
      path: `${Es(l)}/disable-impact`,
      init: { method: "GET", headers: { Accept: "application/json" } }
    }), o = await We(s, 128 * 1024);
    return (!Wi(o) || !kr(o, ["user_id", "profile_bindings", "active_entitlement_role_ids", "sessions_will_be_revoked", "business_facts_preserved"]) || o.user_id !== l || !$2(o.profile_bindings, 1e3) || !X2(o.active_entitlement_role_ids, 1e3) || typeof o.sessions_will_be_revoked != "boolean" || typeof o.business_facts_preserved != "boolean") && it(), {
      userId: l,
      profileBindingCount: o.profile_bindings.length,
      activeRoleCount: o.active_entitlement_role_ids.length,
      sessionsWillBeRevoked: o.sessions_will_be_revoked,
      businessFactsPreserved: o.business_facts_preserved
    };
  }
  async setStatus(l, s) {
    const o = await this.host.request({
      audience: Ze,
      path: `${Es(l)}/${s === "active" ? "enable" : "disable"}`,
      init: { method: "POST", headers: gv() }
    });
    await Iv(o);
  }
}
function Es(n) {
  if (!J0.test(n)) throw new He(400, "invalid_request");
  return `${As}/${encodeURIComponent(n)}`;
}
function fv(n) {
  var l;
  return {
    user_id: `user_${crypto.randomUUID().replaceAll("-", "")}`,
    name: n.name.trim(),
    email: n.email.trim().toLocaleLowerCase("en-US"),
    account_type: "human",
    locale: n.locale,
    org_id: n.organizationId,
    ...(l = n.workerNumber) != null && l.trim() ? { worker_no: n.workerNumber.trim() } : {},
    worker_type: n.workerType,
    status: "active"
  };
}
function pv() {
  return new Headers({
    Accept: "application/json",
    "Content-Type": "application/json",
    "Idempotency-Key": `praxis-identity_member_${crypto.randomUUID()}`
  });
}
function gv() {
  return new Headers({ Accept: "application/json", "Idempotency-Key": `praxis-identity_member_action_${crypto.randomUUID()}` });
}
function V2(n) {
  return (!Wi(n) || !(kr(n, ["items", "page_size", "total", "has_next"]) || kr(n, ["items", "page_size", "total", "has_next", "next_id"])) || !Array.isArray(n.items) || n.items.length > 100 || !Y2(n.page_size, 1, 100) || !F2(n.total) || n.total < n.items.length || typeof n.has_next != "boolean") && it(), (n.has_next && !qr(n.next_id) || !n.has_next && n.next_id !== void 0) && it(), {
    items: n.items.map(eu),
    total: n.total,
    hasNext: n.has_next,
    ...typeof n.next_id == "string" ? { nextCursor: n.next_id } : {}
  };
}
function eu(n) {
  return (!Wi(n) || !dv.every((l) => Object.prototype.hasOwnProperty.call(n, l)) || !Object.keys(n).every((l) => dv.includes(l) || L2.includes(l)) || !mv(n.id) || !qr(n.user_id) || !El(n.name, 1, 256) || !K2(n.email) || n.account_type !== "human" || !El(n.reporting_path, 1, 2048) || n.status !== "active" && n.status !== "disabled" || !mv(n.version)) && it(), G2(n), {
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
    createdAtMillis: Bs(n.created_at),
    updatedAtMillis: Bs(n.updated_at)
  };
}
function I2(n) {
  (!Wi(n) || !Object.prototype.hasOwnProperty.call(n, "initial_password") || !Object.prototype.hasOwnProperty.call(n, "must_change_password") || typeof n.initial_password != "string" || n.initial_password.length < 1 || n.initial_password.length > 1024 || n.initial_password.includes("\0") || n.must_change_password !== !0) && it();
  const l = W0(n, ["initial_password", "must_change_password"]);
  return { member: eu(l), initialPassword: n.initial_password, mustChangePassword: !0 };
}
function q2(n) {
  (!Wi(n) || !Object.prototype.hasOwnProperty.call(n, "invitation")) && it();
  const l = Object.prototype.hasOwnProperty.call(n, "delivery_error"), s = W0(n, ["invitation", ...l ? ["delivery_error"] : []]);
  (!Wi(n.invitation) || !kr(n.invitation, ["status", "expires_at"]) || n.invitation.status !== "sent" && n.invitation.status !== "failed" || l && !qr(n.delivery_error)) && it();
  const o = n.invitation.expires_at === "" ? void 0 : Bs(n.invitation.expires_at);
  return n.invitation.status === "sent" && o === void 0 && it(), {
    member: eu(s),
    deliveryStatus: n.invitation.status,
    ...o === void 0 ? {} : { expiresAtMillis: o },
    ...typeof n.delivery_error == "string" ? { deliveryError: n.delivery_error } : {}
  };
}
function G2(n) {
  for (const l of ["given_name", "middle_name", "family_name", "name_prefix", "name_suffix", "native_name"])
    n[l] !== void 0 && !El(n[l], 1, 256) && it();
  n.name_locale !== void 0 && (typeof n.name_locale != "string" || !cv.test(n.name_locale)) && it(), n.phone !== void 0 && !El(n.phone, 1, 64) && it(), n.locale !== void 0 && (typeof n.locale != "string" || !cv.test(n.locale)) && it(), n.timezone !== void 0 && !El(n.timezone, 1, 128) && it();
  for (const l of ["org_id", "support_org_id", "manager_user_id"])
    n[l] !== void 0 && !qr(n[l]) && it();
  n.worker_no !== void 0 && !El(n.worker_no, 1, 128) && it(), n.worker_type !== void 0 && !Q0.includes(n.worker_type) && it(), n.work_status !== void 0 && !["pending", "active", "suspended", "terminated"].includes(String(n.work_status)) && it();
  for (const l of ["start_date", "end_date"])
    n[l] !== void 0 && (typeof n[l] != "string" || !/^\d{4}-\d{2}-\d{2}$/.test(n[l])) && it();
}
function W0(n, l) {
  return Object.fromEntries(Object.entries(n).filter(([s]) => !l.includes(s)));
}
function Bs(n) {
  (typeof n != "string" || n.length < 1 || n.length > 64) && it();
  const l = Date.parse(n);
  return Number.isFinite(l) || it(), l;
}
function K2(n) {
  return typeof n == "string" && n.length >= 3 && n.length <= 320 && /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(n);
}
function qr(n) {
  return typeof n == "string" && J0.test(n);
}
function El(n, l, s) {
  return typeof n == "string" && n.length >= l && n.length <= s && !/[\u0000\r\n<>]/.test(n);
}
function mv(n) {
  return typeof n == "number" && Number.isSafeInteger(n) && n > 0;
}
function F2(n) {
  return typeof n == "number" && Number.isSafeInteger(n) && n >= 0;
}
function Y2(n, l, s) {
  return typeof n == "number" && Number.isSafeInteger(n) && n >= l && n <= s;
}
function $2(n, l) {
  return Array.isArray(n) && n.length <= l && n.every(Wi);
}
function X2(n, l) {
  return Array.isArray(n) && n.length <= l && n.every(qr);
}
function kr(n, l) {
  return Object.keys(n).length === l.length && l.every((o) => Object.prototype.hasOwnProperty.call(n, o));
}
function Wi(n) {
  return typeof n == "object" && n !== null && !Array.isArray(n);
}
function it() {
  throw new He(502, "invalid_response");
}
const Ar = {
  read: "identity.organization_units.list",
  get: "identity.organization_units.get",
  create: "identity.organization_units.create",
  update: "identity.organization_units.update"
}, eb = [
  "company",
  "division",
  "department",
  "team",
  "region",
  "store",
  "warehouse"
], nf = "/praxis/management/organization-units/", P2 = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/, tb = /^(?:empty|[a-f0-9]{64})$/;
class nb {
  constructor(l) {
    this.host = l;
  }
  async list(l) {
    const s = await this.host.request({
      audience: Ze,
      path: nf,
      init: { method: "GET", headers: { Accept: "application/json" }, signal: l }
    }), o = await We(s, 512 * 1024);
    return (!Array.isArray(o) || o.length > 2e3) && Zi(), o.map(vv);
  }
  async create(l) {
    const s = `orgunit_${crypto.randomUUID().replaceAll("-", "")}`, o = hv("organization-unit-create", "empty"), d = await this.host.request({
      audience: Ze,
      path: nf,
      init: {
        method: "POST",
        headers: o.headers,
        body: JSON.stringify(Q2(s, l, "active"))
      }
    });
    return yv(d, await We(d, 64 * 1024), s), s;
  }
  async update(l, s) {
    var x;
    const o = `${nf}${encodeURIComponent(l.organizationUnitId)}`, d = await this.host.request({
      audience: Ze,
      path: o,
      init: { method: "GET", headers: { Accept: "application/json" } }
    }), f = vv(await We(d, 64 * 1024));
    if (f.organizationUnitId !== l.organizationUnitId && Zi(), !Z2(l, f)) throw new He(409, "resource_conflict");
    const g = ((x = d.headers.get("X-Resource-Hash")) == null ? void 0 : x.trim()) ?? "";
    (!tb.test(g) || g === "empty") && Zi();
    const h = hv("organization-unit-update", g), b = await this.host.request({
      audience: Ze,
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
    return yv(b, await We(b, 64 * 1024), l.organizationUnitId), l.organizationUnitId;
  }
}
function Z2(n, l) {
  return n.databaseId === l.databaseId && n.organizationUnitId === l.organizationUnitId && n.code === l.code && n.name === l.name && n.nodeType === l.nodeType && n.parentId === l.parentId && n.path === l.path && n.depth === l.depth && n.sortOrder === l.sortOrder && n.status === l.status && n.ancestorIds.length === l.ancestorIds.length && n.ancestorIds.every((s, o) => s === l.ancestorIds[o]);
}
function hv(n, l) {
  const s = `praxis-identity_${n}_${crypto.randomUUID()}`;
  return {
    headers: new Headers({
      Accept: "application/json",
      "Content-Type": "application/json",
      "Builder-Task-ID": `${n}.${s}`,
      "Idempotency-Key": s,
      "Expected-Schema-Hash": l
    })
  };
}
function Q2(n, l, s) {
  return {
    organization_unit_id: n,
    code: l.code,
    name: l.name,
    node_type: l.nodeType,
    ...l.parentId ? { parent_id: l.parentId } : {},
    ancestor_ids: [],
    depth: 0,
    sort_order: l.sortOrder,
    status: s
  };
}
function yv(n, l, s) {
  var d;
  const o = ((d = n.headers.get("X-Resource-Hash")) == null ? void 0 : d.trim()) ?? "";
  if ((!tb.test(o) || o === "empty") && Zi(), Ds(l) && ib(l, ["resource", "resource_hash"])) {
    (l.resource_hash !== o || !Ds(l.resource) || l.resource.organization_unit_id !== s) && Zi();
    return;
  }
  (!Ds(l) || l.organization_unit_id !== s) && Zi();
}
function vv(n) {
  Ds(n) || Zi();
  const l = Object.prototype.hasOwnProperty.call(n, "parent_id"), s = ["id", "organization_unit_id", "code", "name", "node_type", ...l ? ["parent_id"] : [], "path", "ancestor_ids", "depth", "sort_order", "status"];
  return (!ib(n, s) || !bv(n.id) || !af(n.organization_unit_id) || !lf(n.code, 1, 128) || !lf(n.name, 1, 256) || !eb.includes(n.node_type) || l && n.parent_id !== null && !af(n.parent_id) || !lf(n.path, 1, 2048) || !Array.isArray(n.ancestor_ids) || n.ancestor_ids.length > 64 || !n.ancestor_ids.every(af) || !bv(n.depth) || n.depth > 64 || !J2(n.sort_order, -1e6, 1e6) || n.status !== "active" && n.status !== "disabled") && Zi(), {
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
function af(n) {
  return typeof n == "string" && P2.test(n);
}
function lf(n, l, s) {
  return typeof n == "string" && n.length >= l && n.length <= s && !/[\u0000\r\n<>]/.test(n);
}
function bv(n) {
  return typeof n == "number" && Number.isSafeInteger(n) && n >= 0;
}
function J2(n, l, s) {
  return typeof n == "number" && Number.isSafeInteger(n) && n >= l && n <= s;
}
function ib(n, l) {
  return Object.keys(n).length === l.length && l.every((o) => Object.prototype.hasOwnProperty.call(n, o));
}
function Ds(n) {
  return typeof n == "object" && n !== null && !Array.isArray(n);
}
function Zi() {
  throw new He(502, "invalid_response");
}
function W2({ host: n }) {
  const l = v.useMemo(() => Ws(n.locale), [n.locale]), s = v.useMemo(() => new B2(n), [n]), o = v.useMemo(() => new nb(n), [n]), d = n.hasCapability(Ea.search), f = n.hasCapability(Ar.read), g = n.hasCapability(Ea.invite) && f, h = n.hasCapability(Ea.create) && f, b = n.hasCapability(Ea.resendInvitation), x = n.hasCapability(Ea.disable) && n.hasCapability(Ea.disableImpact), C = n.hasCapability(Ea.enable), [y, E] = v.useState("loading"), [j, D] = v.useState(), [z, U] = v.useState(), [M, F] = v.useState({ items: [], total: 0, hasNext: !1 }), [G, te] = v.useState([]), [N, K] = v.useState(!1), [I, Y] = v.useState(""), [ue, fe] = v.useState(""), [ve, oe] = v.useState("all"), [ze, ke] = v.useState(), [Ne, P] = v.useState([]), [q, X] = v.useState(0), [se, me] = v.useState(), [Re, Le] = v.useState(), [bt, S] = v.useState(), [L, Z] = v.useState(), [ee, pe] = v.useState(), [xe, Ee] = v.useState(!1), [ie, de] = v.useState(), dt = v.useRef(0);
  v.useEffect(() => {
    const J = ++dt.current, je = new AbortController();
    return D(void 0), d ? (E("loading"), s.list({ after: ze, search: ue, ...ve === "all" ? {} : { status: ve } }, je.signal).then((xt) => {
      dt.current !== J || je.signal.aborted || (F(xt), E("ready"));
    }).catch((xt) => {
      if (dt.current !== J || je.signal.aborted) return;
      const yi = xt instanceof He ? xt : new He(0, "network_error");
      D(yi), E(yi.status === 403 ? "denied" : "error");
    }), () => je.abort()) : (F({ items: [], total: 0, hasNext: !1 }), E("denied"), () => je.abort());
  }, [s, ze, d, q, ue, ve]), v.useEffect(() => {
    if (!f) {
      te([]);
      return;
    }
    const J = new AbortController();
    return o.list(J.signal).then((je) => {
      te(je.filter((xt) => xt.status === "active").sort((xt, yi) => xt.path.localeCompare(yi.path))), K(!1);
    }).catch(() => {
      J.signal.aborted || K(!0);
    }), () => J.abort();
  }, [f, o]);
  const Kt = v.useMemo(() => new Map(G.map((J) => [J.organizationUnitId, J.name])), [G]), $ = (J) => me(J), Ce = v.useMemo(() => [
    {
      accessorKey: "name",
      header: l.text("member"),
      cell: ({ row: J }) => /* @__PURE__ */ c.jsxs("span", { className: "pi-member-name", children: [
        /* @__PURE__ */ c.jsx("i", { "aria-hidden": "true", children: /* @__PURE__ */ c.jsx(ks, { size: 15 }) }),
        /* @__PURE__ */ c.jsxs("span", { children: [
          /* @__PURE__ */ c.jsx("strong", { children: J.original.name }),
          /* @__PURE__ */ c.jsx("small", { children: J.original.email })
        ] })
      ] })
    },
    { id: "organization", header: l.text("memberOrganization"), cell: ({ row: J }) => /* @__PURE__ */ c.jsx("span", { children: J.original.organizationId ? Kt.get(J.original.organizationId) ?? J.original.organizationId : l.text("notAssigned") }) },
    { id: "worker", header: l.text("memberWorkerType"), cell: ({ row: J }) => l.text(lp(J.original.workerType)) },
    { id: "status", header: l.text("status"), cell: ({ row: J }) => /* @__PURE__ */ c.jsx(wf, { status: J.original.status, i18n: l }) },
    { accessorKey: "updatedAtMillis", header: l.text("updated"), cell: ({ getValue: J }) => /* @__PURE__ */ c.jsx("span", { className: "pi-date", children: l.date(Number(J())) }) },
    {
      id: "actions",
      header: () => /* @__PURE__ */ c.jsx("span", { className: "pi-sr-only", children: l.text("actions") }),
      cell: ({ row: J }) => /* @__PURE__ */ c.jsx(le, { variant: "ghost", className: "pi-row-action", "aria-label": `${l.text("memberDetails")}: ${J.original.name}`, onClick: (je) => {
        je.stopPropagation(), $(J.original);
      }, children: /* @__PURE__ */ c.jsx(Ks, { "aria-hidden": "true", size: 18 }) })
    }
  ], [l, Kt]), Q = Gs({ data: M.items, columns: Ce, getCoreRowModel: qs() }), re = () => {
    ke(void 0), P([]), X((J) => J + 1);
  }, lt = (J) => {
    J.preventDefault(), fe(I.trim()), ke(void 0), P([]);
  }, ln = async (J) => {
    if (U(void 0), Re === "invite") {
      const je = await s.invite(J);
      Le(void 0), me(je.member), de(je.deliveryStatus === "sent" && je.expiresAtMillis ? l.text("memberInvitationSent", { date: l.date(je.expiresAtMillis) }) : l.text("memberInvitationFailed", { code: je.deliveryError ?? "delivery_failed" }));
    } else {
      const je = await s.create(J);
      Le(void 0), me(void 0), S({ member: je.member, password: je.initialPassword });
    }
    re();
  }, Tn = async (J) => {
    const je = J.status === "active" ? "disabled" : "active";
    if (U(void 0), je === "active") {
      Z({ member: J, next: je });
      return;
    }
    Ee(!0);
    try {
      const xt = await s.disableImpact(J.userId);
      Z({ member: J, next: je, impact: xt });
    } catch (xt) {
      U(Ms(xt));
    } finally {
      Ee(!1);
    }
  }, ja = async () => {
    if (L)
      try {
        await s.setStatus(L.member.userId, L.next), de(l.text(L.next === "active" ? "memberEnabled" : "memberDisabled")), Z(void 0), me(void 0), re();
      } catch (J) {
        U(Ms(J)), Z(void 0);
      }
  }, Ta = async () => {
    if (ee)
      try {
        const J = await s.resendInvitation(ee.userId);
        de(l.text("memberInvitationSent", { date: l.date(J.expiresAtMillis) })), pe(void 0);
      } catch (J) {
        U(Ms(J)), pe(void 0);
      }
  };
  return /* @__PURE__ */ c.jsxs("main", { className: "pi-page", lang: l.locale, children: [
    /* @__PURE__ */ c.jsxs("header", { className: "pi-page-header", children: [
      /* @__PURE__ */ c.jsxs("div", { children: [
        /* @__PURE__ */ c.jsx("p", { className: "pi-eyebrow", children: "Praxis Identity" }),
        /* @__PURE__ */ c.jsx("h1", { children: l.text("membersTitle") }),
        /* @__PURE__ */ c.jsx("p", { className: "pi-page-description", children: l.text("membersDescription") })
      ] }),
      /* @__PURE__ */ c.jsxs("div", { className: "pi-heading-actions", children: [
        /* @__PURE__ */ c.jsxs(le, { disabled: !h || N || G.length === 0, onClick: () => Le("direct"), title: h ? void 0 : l.text("permissionDeniedAction"), children: [
          /* @__PURE__ */ c.jsx(Ys, { "aria-hidden": "true", size: 17 }),
          l.text("createMemberDirectly")
        ] }),
        /* @__PURE__ */ c.jsxs(le, { variant: "primary", disabled: !g || N || G.length === 0, onClick: () => Le("invite"), title: g ? void 0 : l.text("permissionDeniedAction"), children: [
          /* @__PURE__ */ c.jsx(If, { "aria-hidden": "true", size: 17 }),
          l.text("inviteMember")
        ] })
      ] })
    ] }),
    /* @__PURE__ */ c.jsxs("section", { className: "pi-authority", "aria-labelledby": "pi-member-authority-title", children: [
      /* @__PURE__ */ c.jsx(ci, { "aria-hidden": "true", size: 19 }),
      /* @__PURE__ */ c.jsxs("div", { children: [
        /* @__PURE__ */ c.jsx("h2", { id: "pi-member-authority-title", children: l.text("memberAuthorityTitle") }),
        /* @__PURE__ */ c.jsx("p", { children: l.text("memberAuthorityBody") })
      ] }),
      /* @__PURE__ */ c.jsxs("span", { className: "pi-read-only", children: [
        /* @__PURE__ */ c.jsx(ks, { "aria-hidden": "true", size: 14 }),
        l.text("humanAccountsOnly")
      ] })
    ] }),
    ie ? /* @__PURE__ */ c.jsxs("div", { className: "pi-notice pi-notice--success", role: "status", children: [
      /* @__PURE__ */ c.jsx(Vf, { "aria-hidden": "true", size: 18 }),
      /* @__PURE__ */ c.jsx("span", { children: ie }),
      /* @__PURE__ */ c.jsx("button", { onClick: () => de(void 0), "aria-label": l.text("close"), children: "×" })
    ] }) : null,
    z ? /* @__PURE__ */ c.jsxs("div", { className: "pi-inline-error pi-page-error", role: "alert", children: [
      /* @__PURE__ */ c.jsx(an, { "aria-hidden": "true", size: 17 }),
      zf(z, l)
    ] }) : null,
    N ? /* @__PURE__ */ c.jsxs("div", { className: "pi-inline-error pi-page-error", role: "alert", children: [
      /* @__PURE__ */ c.jsx(an, { "aria-hidden": "true", size: 17 }),
      l.text("memberOrganizationsUnavailable")
    ] }) : null,
    /* @__PURE__ */ c.jsxs("section", { className: "pi-workspace", "aria-label": l.text("membersTitle"), children: [
      /* @__PURE__ */ c.jsxs("div", { className: "pi-toolbar", children: [
        /* @__PURE__ */ c.jsxs("form", { className: "pi-search", onSubmit: lt, children: [
          /* @__PURE__ */ c.jsx("span", { className: "pi-sr-only", children: l.text("memberSearchLabel") }),
          /* @__PURE__ */ c.jsx(Ur, { "aria-hidden": "true", size: 16 }),
          /* @__PURE__ */ c.jsx("input", { value: I, maxLength: 256, onChange: (J) => Y(J.target.value), placeholder: l.text("memberSearchPlaceholder"), "aria-label": l.text("memberSearchLabel") })
        ] }),
        /* @__PURE__ */ c.jsxs("label", { className: "pi-filter", children: [
          /* @__PURE__ */ c.jsx("span", { children: l.text("memberStatusFilter") }),
          /* @__PURE__ */ c.jsxs(qt, { value: ve, onChange: (J) => {
            oe(J.target.value), ke(void 0), P([]);
          }, children: [
            /* @__PURE__ */ c.jsx("option", { value: "all", children: l.text("allMemberStatuses") }),
            /* @__PURE__ */ c.jsx("option", { value: "active", children: l.text("active") }),
            /* @__PURE__ */ c.jsx("option", { value: "disabled", children: l.text("memberDisabledStatus") })
          ] })
        ] }),
        /* @__PURE__ */ c.jsx("span", { className: "pi-current-page", children: l.text("memberCount", { visible: M.items.length, total: M.total }) }),
        /* @__PURE__ */ c.jsxs(le, { variant: "ghost", onClick: () => X((J) => J + 1), disabled: y === "loading", children: [
          /* @__PURE__ */ c.jsx($s, { "aria-hidden": "true", size: 16 }),
          l.text("refresh")
        ] })
      ] }),
      /* @__PURE__ */ c.jsxs("div", { className: "pi-table-region", "aria-live": "polite", "aria-busy": y === "loading", children: [
        y === "loading" ? /* @__PURE__ */ c.jsx(ws, { kind: "loading", title: l.text("membersLoading") }) : null,
        y === "denied" ? /* @__PURE__ */ c.jsx(ws, { kind: "error", title: l.text("membersForbidden") }) : null,
        y === "error" ? /* @__PURE__ */ c.jsx(ws, { kind: "error", title: zf(j, l), action: /* @__PURE__ */ c.jsx(le, { onClick: () => X((J) => J + 1), children: l.text("retry") }) }) : null,
        y === "ready" && M.items.length === 0 ? /* @__PURE__ */ c.jsx(ws, { kind: "empty", title: ue || ve !== "all" ? l.text("memberNoMatchesTitle") : l.text("memberEmptyTitle"), body: ue || ve !== "all" ? l.text("memberNoMatchesBody") : l.text("memberEmptyBody"), action: !ue && ve === "all" && g ? /* @__PURE__ */ c.jsx(le, { variant: "primary", onClick: () => Le("invite"), children: l.text("inviteMember") }) : void 0 }) : null,
        y === "ready" && M.items.length > 0 ? /* @__PURE__ */ c.jsxs(c.Fragment, { children: [
          /* @__PURE__ */ c.jsxs("table", { className: "pi-table", children: [
            /* @__PURE__ */ c.jsx("thead", { children: Q.getHeaderGroups().map((J) => /* @__PURE__ */ c.jsx("tr", { children: J.headers.map((je) => /* @__PURE__ */ c.jsx("th", { children: je.isPlaceholder ? null : Ji(je.column.columnDef.header, je.getContext()) }, je.id)) }, J.id)) }),
            /* @__PURE__ */ c.jsx("tbody", { children: Q.getRowModel().rows.map((J) => /* @__PURE__ */ c.jsx("tr", { tabIndex: 0, onClick: () => $(J.original), onKeyDown: (je) => {
              je.key === "Enter" && $(J.original);
            }, children: J.getVisibleCells().map((je) => /* @__PURE__ */ c.jsx("td", { children: Ji(je.column.columnDef.cell, je.getContext()) }, je.id)) }, J.original.userId)) })
          ] }),
          /* @__PURE__ */ c.jsx("div", { className: "pi-mobile-list", children: M.items.map((J) => /* @__PURE__ */ c.jsxs("button", { className: "pi-mobile-card", onClick: () => $(J), children: [
            /* @__PURE__ */ c.jsxs("span", { children: [
              /* @__PURE__ */ c.jsx("strong", { children: J.name }),
              /* @__PURE__ */ c.jsx(wf, { status: J.status, i18n: l })
            ] }),
            /* @__PURE__ */ c.jsx("small", { children: J.email }),
            /* @__PURE__ */ c.jsx("small", { children: J.organizationId ? Kt.get(J.organizationId) ?? J.organizationId : l.text("notAssigned") })
          ] }, J.userId)) })
        ] }) : null
      ] }),
      y === "ready" && (Ne.length > 0 || M.hasNext) ? /* @__PURE__ */ c.jsxs("div", { className: "pi-pagination", children: [
        /* @__PURE__ */ c.jsx("span", { children: l.text("pageNumber", { page: Ne.length + 1 }) }),
        /* @__PURE__ */ c.jsxs("div", { children: [
          /* @__PURE__ */ c.jsxs(le, { disabled: Ne.length === 0, onClick: () => {
            const J = [...Ne];
            ke(J.pop()), P(J);
          }, children: [
            /* @__PURE__ */ c.jsx(Lf, { "aria-hidden": "true", size: 16 }),
            l.text("previousPage")
          ] }),
          /* @__PURE__ */ c.jsxs(le, { disabled: !M.hasNext || !M.nextCursor, onClick: () => {
            P((J) => [...J, ze]), ke(M.nextCursor);
          }, children: [
            l.text("nextPage"),
            /* @__PURE__ */ c.jsx(Bf, { "aria-hidden": "true", size: 16 })
          ] })
        ] })
      ] }) : null
    ] }),
    /* @__PURE__ */ c.jsx(
      tE,
      {
        member: se,
        organizationName: se != null && se.organizationId ? Kt.get(se.organizationId) : void 0,
        i18n: l,
        canResend: b,
        canChangeStatus: (se == null ? void 0 : se.status) === "active" ? x : C,
        actionBusy: xe,
        onClose: () => me(void 0),
        onResend: (J) => pe(J),
        onStatus: (J) => void Tn(J)
      }
    ),
    /* @__PURE__ */ c.jsx(eE, { mode: Re, organizations: G, i18n: l, onClose: () => Le(void 0), onSave: ln }),
    /* @__PURE__ */ c.jsx(nE, { value: L, i18n: l, onClose: () => Z(void 0), onConfirm: () => void ja() }),
    /* @__PURE__ */ c.jsx(iE, { member: ee, i18n: l, onClose: () => pe(void 0), onConfirm: () => void Ta() }),
    /* @__PURE__ */ c.jsx(aE, { value: bt, i18n: l, onClose: () => S(void 0) })
  ] });
}
function eE({ mode: n, organizations: l, i18n: s, onClose: o, onSave: d }) {
  const [f, g] = v.useState(() => xv(s)), [h, b] = v.useState({}), [x, C] = v.useState(), [y, E] = v.useState(!1);
  v.useEffect(() => {
    n && (g(xv(s)), b({}), C(void 0), E(!1));
  }, [s, n]);
  const j = (z, U) => g((M) => ({ ...M, [z]: U })), D = async (z) => {
    var M;
    z.preventDefault();
    const U = lE(f, s);
    if (b(U), !(Object.keys(U).length > 0)) {
      E(!0), C(void 0);
      try {
        await d({ ...f, name: f.name.trim(), email: f.email.trim(), workerNumber: ((M = f.workerNumber) == null ? void 0 : M.trim()) || void 0 });
      } catch (F) {
        C(Ms(F)), E(!1);
      }
    }
  };
  return /* @__PURE__ */ c.jsx(wn, { open: !!n, onOpenChange: (z) => {
    !z && !y && o();
  }, children: n ? /* @__PURE__ */ c.jsx(zn, { title: s.text(n === "invite" ? "inviteMemberTitle" : "createMemberTitle"), description: s.text(n === "invite" ? "inviteMemberDescription" : "createMemberDescription"), closeLabel: s.text("close"), children: /* @__PURE__ */ c.jsxs("form", { className: "pi-form", onSubmit: D, children: [
    n === "direct" ? /* @__PURE__ */ c.jsxs("div", { className: "pi-sensitive-note", children: [
      /* @__PURE__ */ c.jsx(Fs, { "aria-hidden": "true", size: 18 }),
      /* @__PURE__ */ c.jsxs("span", { children: [
        /* @__PURE__ */ c.jsx("strong", { children: s.text("directCreateWarningTitle") }),
        /* @__PURE__ */ c.jsx("small", { children: s.text("directCreateWarningBody") })
      ] })
    ] }) : null,
    /* @__PURE__ */ c.jsxs("div", { className: "pi-form-grid", children: [
      /* @__PURE__ */ c.jsx(Ye, { label: s.text("memberName"), help: s.text("memberNameHelp"), error: h.name, htmlFor: "pi-member-name", children: /* @__PURE__ */ c.jsx(Mt, { id: "pi-member-name", autoFocus: !0, value: f.name, maxLength: 256, onChange: (z) => j("name", z.target.value) }) }),
      /* @__PURE__ */ c.jsx(Ye, { label: s.text("memberEmail"), help: s.text("memberEmailHelp"), error: h.email, htmlFor: "pi-member-email", children: /* @__PURE__ */ c.jsx(Mt, { id: "pi-member-email", type: "email", value: f.email, maxLength: 320, onChange: (z) => j("email", z.target.value) }) }),
      /* @__PURE__ */ c.jsx(Ye, { label: s.text("memberOrganization"), help: s.text("memberOrganizationHelp"), error: h.organizationId, htmlFor: "pi-member-org", children: /* @__PURE__ */ c.jsxs(qt, { id: "pi-member-org", value: f.organizationId, onChange: (z) => j("organizationId", z.target.value), children: [
        /* @__PURE__ */ c.jsx("option", { value: "", children: s.text("selectOrganization") }),
        l.map((z) => /* @__PURE__ */ c.jsxs("option", { value: z.organizationUnitId, children: [
          "—".repeat(Math.min(z.depth, 6)),
          " ",
          z.name,
          " · ",
          z.code
        ] }, z.organizationUnitId))
      ] }) }),
      /* @__PURE__ */ c.jsx(Ye, { label: s.text("memberWorkerType"), help: s.text("memberWorkerTypeHelp"), htmlFor: "pi-member-worker-type", children: /* @__PURE__ */ c.jsx(qt, { id: "pi-member-worker-type", value: f.workerType, onChange: (z) => j("workerType", z.target.value), children: Q0.map((z) => /* @__PURE__ */ c.jsx("option", { value: z, children: s.text(lp(z)) }, z)) }) }),
      /* @__PURE__ */ c.jsx(Ye, { label: s.text("memberWorkerNumber"), help: s.text("memberWorkerNumberHelp"), error: h.workerNumber, htmlFor: "pi-member-worker-number", children: /* @__PURE__ */ c.jsx(Mt, { id: "pi-member-worker-number", value: f.workerNumber ?? "", maxLength: 128, onChange: (z) => j("workerNumber", z.target.value || void 0) }) }),
      /* @__PURE__ */ c.jsx(Ye, { label: s.text("memberLocale"), help: s.text("memberLocaleHelp"), htmlFor: "pi-member-locale", children: /* @__PURE__ */ c.jsxs(qt, { id: "pi-member-locale", value: f.locale, onChange: (z) => j("locale", z.target.value), children: [
        /* @__PURE__ */ c.jsx("option", { value: "en-US", children: "English" }),
        /* @__PURE__ */ c.jsx("option", { value: "zh-CN", children: "简体中文" }),
        /* @__PURE__ */ c.jsx("option", { value: "ja-JP", children: "日本語" })
      ] }) })
    ] }),
    x ? /* @__PURE__ */ c.jsxs("div", { className: "pi-inline-error", role: "alert", children: [
      /* @__PURE__ */ c.jsx(an, { "aria-hidden": "true", size: 17 }),
      zf(x, s)
    ] }) : null,
    /* @__PURE__ */ c.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ c.jsx(le, { type: "button", onClick: o, disabled: y, children: s.text("cancel") }),
      /* @__PURE__ */ c.jsx(le, { type: "submit", variant: "primary", disabled: y, children: y ? s.text("savingMember") : s.text(n === "invite" ? "sendInvitation" : "createMemberDirectly") })
    ] })
  ] }) }) : null });
}
function tE({ member: n, organizationName: l, i18n: s, canResend: o, canChangeStatus: d, actionBusy: f, onClose: g, onResend: h, onStatus: b }) {
  return /* @__PURE__ */ c.jsx(wn, { open: !!n, onOpenChange: (x) => {
    x || g();
  }, children: n ? /* @__PURE__ */ c.jsxs(zn, { kind: "drawer", title: n.name, description: n.email, closeLabel: s.text("close"), children: [
    /* @__PURE__ */ c.jsxs("div", { className: "pi-drawer-body", children: [
      /* @__PURE__ */ c.jsx(wf, { status: n.status, i18n: s }),
      /* @__PURE__ */ c.jsx(Yi, { label: s.text("memberIdentifier"), value: n.userId, code: !0 }),
      /* @__PURE__ */ c.jsx(Yi, { label: s.text("memberOrganization"), value: l ?? n.organizationId ?? s.text("notAssigned") }),
      n.organizationId ? /* @__PURE__ */ c.jsx(Yi, { label: s.text("organizationIdentifier"), value: n.organizationId, code: !0 }) : null,
      /* @__PURE__ */ c.jsx(Yi, { label: s.text("memberWorkerType"), value: s.text(lp(n.workerType)) }),
      /* @__PURE__ */ c.jsx(Yi, { label: s.text("memberWorkerNumber"), value: n.workerNumber ?? s.text("notAssigned"), code: !!n.workerNumber }),
      /* @__PURE__ */ c.jsx(Yi, { label: s.text("memberLocale"), value: n.locale ?? s.text("notAssigned") }),
      /* @__PURE__ */ c.jsx(Yi, { label: s.text("created"), value: s.date(n.createdAtMillis) }),
      /* @__PURE__ */ c.jsx(Yi, { label: s.text("updated"), value: s.date(n.updatedAtMillis) })
    ] }),
    o || d ? /* @__PURE__ */ c.jsxs("div", { className: "pi-drawer-actions", children: [
      o ? /* @__PURE__ */ c.jsxs(le, { onClick: () => h(n), children: [
        /* @__PURE__ */ c.jsx(If, { "aria-hidden": "true", size: 16 }),
        s.text("resendInvitation")
      ] }) : null,
      d ? /* @__PURE__ */ c.jsx(le, { variant: n.status === "active" ? "danger" : "primary", disabled: f, onClick: () => b(n), children: n.status === "active" ? s.text("disableMember") : s.text("enableMember") }) : null
    ] }) : null
  ] }) : null });
}
function nE({ value: n, i18n: l, onClose: s, onConfirm: o }) {
  const d = (n == null ? void 0 : n.next) === "disabled";
  return /* @__PURE__ */ c.jsx(Br, { open: !!n, onOpenChange: (f) => {
    f || s();
  }, children: n ? /* @__PURE__ */ c.jsxs(Ir, { title: l.text(d ? "disableMemberTitle" : "enableMemberTitle"), description: l.text(d ? "disableMemberDescription" : "enableMemberDescription"), children: [
    /* @__PURE__ */ c.jsxs("div", { className: "pi-impact-key", children: [
      /* @__PURE__ */ c.jsx(ks, { "aria-hidden": "true", size: 17 }),
      /* @__PURE__ */ c.jsx("strong", { children: n.member.name }),
      /* @__PURE__ */ c.jsx("code", { children: n.member.email }),
      n.impact ? /* @__PURE__ */ c.jsx("small", { children: l.text("disableMemberImpact", { sessions: n.impact.sessionsWillBeRevoked ? 1 : 0, roles: n.impact.activeRoleCount, profiles: n.impact.profileBindingCount }) }) : null
    ] }),
    /* @__PURE__ */ c.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ c.jsx(Vr, { asChild: !0, children: /* @__PURE__ */ c.jsx(le, { children: l.text("cancel") }) }),
      /* @__PURE__ */ c.jsx(Js, { asChild: !0, children: /* @__PURE__ */ c.jsx(le, { variant: d ? "danger" : "primary", onClick: o, children: l.text(d ? "disableMember" : "enableMember") }) })
    ] })
  ] }) : null });
}
function iE({ member: n, i18n: l, onClose: s, onConfirm: o }) {
  return /* @__PURE__ */ c.jsx(Br, { open: !!n, onOpenChange: (d) => {
    d || s();
  }, children: n ? /* @__PURE__ */ c.jsxs(Ir, { title: l.text("resendInvitationTitle"), description: l.text("resendInvitationDescription"), children: [
    /* @__PURE__ */ c.jsxs("div", { className: "pi-impact-key", children: [
      /* @__PURE__ */ c.jsx(If, { "aria-hidden": "true", size: 17 }),
      /* @__PURE__ */ c.jsx("strong", { children: n.name }),
      /* @__PURE__ */ c.jsx("code", { children: n.email }),
      /* @__PURE__ */ c.jsx("small", { children: l.text("resendInvitationImpact") })
    ] }),
    /* @__PURE__ */ c.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ c.jsx(Vr, { asChild: !0, children: /* @__PURE__ */ c.jsx(le, { children: l.text("cancel") }) }),
      /* @__PURE__ */ c.jsx(Js, { asChild: !0, children: /* @__PURE__ */ c.jsx(le, { variant: "primary", onClick: o, children: l.text("resendInvitation") }) })
    ] })
  ] }) : null });
}
function aE({ value: n, i18n: l, onClose: s }) {
  const [o, d] = v.useState(!1);
  v.useEffect(() => d(!1), [n]);
  const f = async () => {
    if (n)
      try {
        await navigator.clipboard.writeText(n.password), d(!0);
      } catch {
        d(!1);
      }
  };
  return /* @__PURE__ */ c.jsx(wn, { open: !!n, onOpenChange: (g) => {
    g || s();
  }, children: n ? /* @__PURE__ */ c.jsxs(zn, { title: l.text("initialPasswordTitle"), description: l.text("initialPasswordDescription"), closeLabel: l.text("close"), children: [
    /* @__PURE__ */ c.jsxs("div", { className: "pi-secret-once", children: [
      /* @__PURE__ */ c.jsxs("span", { children: [
        /* @__PURE__ */ c.jsx(Fs, { "aria-hidden": "true", size: 18 }),
        l.text("shownOnce")
      ] }),
      /* @__PURE__ */ c.jsx("code", { children: n.password }),
      /* @__PURE__ */ c.jsxs(le, { type: "button", onClick: () => void f(), children: [
        /* @__PURE__ */ c.jsx(S_, { "aria-hidden": "true", size: 16 }),
        l.text(o ? "copied" : "copyPassword")
      ] }),
      /* @__PURE__ */ c.jsx("small", { children: l.text("initialPasswordMember", { name: n.member.name, email: n.member.email }) })
    ] }),
    /* @__PURE__ */ c.jsx("div", { className: "pi-dialog-actions", children: /* @__PURE__ */ c.jsx(le, { variant: "primary", onClick: s, children: l.text("passwordSavedClose") }) })
  ] }) : null });
}
function Yi({ label: n, value: l, code: s = !1 }) {
  return /* @__PURE__ */ c.jsxs("div", { className: "pi-definition", children: [
    /* @__PURE__ */ c.jsx("span", { className: "pi-definition-label", children: n }),
    s ? /* @__PURE__ */ c.jsx("code", { className: "pi-code", children: l }) : /* @__PURE__ */ c.jsx("span", { children: l })
  ] });
}
function wf({ status: n, i18n: l }) {
  return /* @__PURE__ */ c.jsx(zl, { tone: n === "active" ? "success" : "neutral", children: l.text(n === "active" ? "active" : "memberDisabledStatus") });
}
function ws({ kind: n, title: l, body: s, action: o }) {
  return /* @__PURE__ */ c.jsxs("div", { className: `pi-state pi-state--${n}`, role: n === "error" ? "alert" : "status", children: [
    n === "loading" ? /* @__PURE__ */ c.jsx("span", { className: "pi-spinner" }) : n === "error" ? /* @__PURE__ */ c.jsx(an, { "aria-hidden": "true", size: 24 }) : /* @__PURE__ */ c.jsx(ks, { "aria-hidden": "true", size: 26 }),
    /* @__PURE__ */ c.jsx("strong", { children: l }),
    s ? /* @__PURE__ */ c.jsx("p", { children: s }) : null,
    o
  ] });
}
function xv(n) {
  return { name: "", email: "", organizationId: "", workerType: "employee", locale: n.locale };
}
function lE(n, l) {
  const s = {};
  return Sv(n.name, 1, 256) || (s.name = l.text("invalidMemberName")), (!/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(n.email.trim()) || n.email.length > 320) && (s.email = l.text("invalidMemberEmail")), n.organizationId || (s.organizationId = l.text("memberOrganizationRequired")), n.workerNumber && !Sv(n.workerNumber, 1, 128) && (s.workerNumber = l.text("invalidWorkerNumber")), s;
}
function Sv(n, l, s) {
  const o = n.trim();
  return o.length >= l && o.length <= s && !/[\u0000\r\n<>]/.test(o);
}
function lp(n) {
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
function zf(n, l) {
  return n ? n.status === 401 ? l.text("memberSessionExpired") : n.status === 403 ? l.text("membersForbidden") : n.status === 404 ? l.text("memberNotFound") : n.status === 409 || n.status === 412 ? l.text("memberConflict") : l.text("genericMemberError") : l.text("genericMemberError");
}
function Ms(n) {
  return n instanceof He ? n : new He(0, "network_error");
}
function rE({ host: n }) {
  const l = v.useMemo(() => Ws(n.locale), [n.locale]), s = v.useMemo(() => new nb(n), [n]), o = n.hasCapability(Ar.read), d = n.hasCapability(Ar.create), f = n.hasCapability(Ar.get) && n.hasCapability(Ar.update), [g, h] = v.useState("loading"), [b, x] = v.useState(), [C, y] = v.useState([]), [E, j] = v.useState(""), [D, z] = v.useState("all"), [U, M] = v.useState(), [F, G] = v.useState(), [te, N] = v.useState(), [K, I] = v.useState(), Y = v.useRef(0), ue = v.useRef(null), fe = v.useCallback(async () => {
    const q = ++Y.current;
    if (h("loading"), x(void 0), !o) {
      y([]), h("denied");
      return;
    }
    try {
      const X = await s.list();
      if (Y.current !== q) return;
      const se = X.sort(lb);
      return y(se), h("ready"), se;
    } catch (X) {
      if (Y.current !== q) return;
      const se = X instanceof He ? X : new He(0, "network_error");
      x(se), h(se.status === 403 ? "denied" : "error");
      return;
    }
  }, [s, o]);
  v.useEffect(() => (fe(), () => {
    Y.current += 1;
  }), [fe]);
  const ve = v.useMemo(() => {
    const q = E.trim().toLocaleLowerCase(l.locale);
    return C.filter((X) => D !== "all" && X.status !== D ? !1 : q ? [X.name, X.code, X.nodeType, X.path].some((se) => se.toLocaleLowerCase(l.locale).includes(q)) : !0);
  }, [l.locale, C, E, D]), oe = v.useCallback((q) => M(q), []), ze = v.useMemo(() => [
    {
      accessorKey: "name",
      header: l.text("organization"),
      cell: ({ row: q }) => /* @__PURE__ */ c.jsxs("span", { className: "pi-organization-name", style: { paddingInlineStart: `${Math.min(q.original.depth, 8) * 14}px` }, children: [
        /* @__PURE__ */ c.jsx("i", { "aria-hidden": "true" }),
        /* @__PURE__ */ c.jsxs("span", { children: [
          /* @__PURE__ */ c.jsx("strong", { children: q.original.name }),
          /* @__PURE__ */ c.jsx("small", { children: q.original.organizationUnitId })
        ] })
      ] })
    },
    { accessorKey: "code", header: l.text("organizationCode"), cell: ({ getValue: q }) => /* @__PURE__ */ c.jsx("code", { className: "pi-code", children: String(q()) }) },
    { accessorKey: "nodeType", header: l.text("organizationType") },
    { accessorKey: "path", header: l.text("organizationPath"), cell: ({ getValue: q }) => /* @__PURE__ */ c.jsx("code", { className: "pi-code pi-org-path", children: String(q()) }) },
    { id: "status", header: l.text("status"), cell: ({ row: q }) => /* @__PURE__ */ c.jsx(Rf, { status: q.original.status, i18n: l }) },
    {
      id: "actions",
      header: () => /* @__PURE__ */ c.jsx("span", { className: "pi-sr-only", children: l.text("actions") }),
      cell: ({ row: q }) => /* @__PURE__ */ c.jsx(le, { variant: "ghost", className: "pi-row-action", "aria-label": `${l.text("organizationDetails")}: ${q.original.name}`, onClick: (X) => {
        X.stopPropagation(), oe(q.original);
      }, children: /* @__PURE__ */ c.jsx(Ks, { "aria-hidden": "true", size: 18 }) })
    }
  ], [l, oe]), ke = Gs({ data: ve, columns: ze, getCoreRowModel: qs() }), Ne = async (q) => {
    const X = F ? await s.update(F, q) : await s.create(q);
    G(void 0), I(l.text("organizationSaved"));
    const se = await fe();
    M(se == null ? void 0 : se.find((me) => me.organizationUnitId === X));
  }, P = async () => {
    if (!te) return;
    const q = te.status === "active" ? "disabled" : "active";
    try {
      await s.update(te, ab(te, q)), N(void 0), M(void 0), I(l.text("organizationStatusUpdated")), await fe();
    } catch (X) {
      x(X instanceof He ? X : new He(0, "network_error")), N(void 0);
    }
  };
  return /* @__PURE__ */ c.jsxs("main", { className: "pi-page", lang: l.locale, children: [
    /* @__PURE__ */ c.jsxs("header", { className: "pi-page-header", children: [
      /* @__PURE__ */ c.jsxs("div", { children: [
        /* @__PURE__ */ c.jsx("p", { className: "pi-eyebrow", children: "Praxis Identity" }),
        /* @__PURE__ */ c.jsx("h1", { children: l.text("organizationsTitle") }),
        /* @__PURE__ */ c.jsx("p", { className: "pi-page-description", children: l.text("organizationsDescription") })
      ] }),
      /* @__PURE__ */ c.jsxs(le, { ref: ue, variant: "primary", disabled: !d, onClick: () => G(null), title: d ? void 0 : l.text("permissionDeniedAction"), children: [
        /* @__PURE__ */ c.jsx(Ys, { "aria-hidden": "true", size: 17 }),
        l.text("createOrganization")
      ] })
    ] }),
    /* @__PURE__ */ c.jsxs("section", { className: "pi-authority", "aria-labelledby": "pi-organization-authority-title", children: [
      /* @__PURE__ */ c.jsx(ci, { "aria-hidden": "true", size: 19 }),
      /* @__PURE__ */ c.jsxs("div", { children: [
        /* @__PURE__ */ c.jsx("h2", { id: "pi-organization-authority-title", children: l.text("organizationAuthorityTitle") }),
        /* @__PURE__ */ c.jsx("p", { children: l.text("organizationAuthorityBody") })
      ] }),
      /* @__PURE__ */ c.jsxs("span", { className: "pi-read-only", children: [
        /* @__PURE__ */ c.jsx(C_, { "aria-hidden": "true", size: 14 }),
        l.text("tenantScoped")
      ] })
    ] }),
    K ? /* @__PURE__ */ c.jsxs("div", { className: "pi-notice pi-notice--success", role: "status", children: [
      /* @__PURE__ */ c.jsx(Vf, { "aria-hidden": "true", size: 18 }),
      /* @__PURE__ */ c.jsx("span", { children: K }),
      /* @__PURE__ */ c.jsx("button", { onClick: () => I(void 0), "aria-label": l.text("close"), children: "×" })
    ] }) : null,
    b && g === "ready" ? /* @__PURE__ */ c.jsxs("div", { className: "pi-inline-error", role: "alert", children: [
      /* @__PURE__ */ c.jsx(an, { "aria-hidden": "true", size: 17 }),
      jf(b, l)
    ] }) : null,
    /* @__PURE__ */ c.jsxs("section", { className: "pi-workspace", "aria-label": l.text("organizationsTitle"), children: [
      /* @__PURE__ */ c.jsxs("div", { className: "pi-toolbar", children: [
        /* @__PURE__ */ c.jsxs("label", { className: "pi-search", children: [
          /* @__PURE__ */ c.jsx("span", { className: "pi-sr-only", children: l.text("organizationSearchLabel") }),
          /* @__PURE__ */ c.jsx(Ur, { "aria-hidden": "true", size: 16 }),
          /* @__PURE__ */ c.jsx("input", { value: E, onChange: (q) => j(q.target.value), placeholder: l.text("organizationSearchPlaceholder") })
        ] }),
        /* @__PURE__ */ c.jsxs("label", { className: "pi-filter", children: [
          /* @__PURE__ */ c.jsx("span", { children: l.text("organizationStatusFilter") }),
          /* @__PURE__ */ c.jsxs(qt, { value: D, onChange: (q) => z(q.target.value), children: [
            /* @__PURE__ */ c.jsx("option", { value: "all", children: l.text("allOrganizationStatuses") }),
            /* @__PURE__ */ c.jsx("option", { value: "active", children: l.text("active") }),
            /* @__PURE__ */ c.jsx("option", { value: "disabled", children: l.text("organizationDisabled") })
          ] })
        ] }),
        /* @__PURE__ */ c.jsxs("span", { className: "pi-current-page", children: [
          ve.length,
          " / ",
          C.length
        ] }),
        /* @__PURE__ */ c.jsxs(le, { variant: "ghost", onClick: () => void fe(), disabled: g === "loading", children: [
          /* @__PURE__ */ c.jsx($s, { "aria-hidden": "true", size: 16 }),
          l.text("refresh")
        ] })
      ] }),
      /* @__PURE__ */ c.jsxs("div", { className: "pi-table-region", "aria-live": "polite", "aria-busy": g === "loading", children: [
        g === "loading" ? /* @__PURE__ */ c.jsx(jr, { kind: "loading", title: l.text("organizationLoading") }) : null,
        g === "denied" ? /* @__PURE__ */ c.jsx(jr, { kind: "error", title: l.text("organizationForbidden") }) : null,
        g === "error" ? /* @__PURE__ */ c.jsx(jr, { kind: "error", title: jf(b, l), action: /* @__PURE__ */ c.jsx(le, { onClick: () => void fe(), children: l.text("retry") }) }) : null,
        g === "ready" && C.length === 0 ? /* @__PURE__ */ c.jsx(jr, { kind: "empty", title: l.text("organizationEmptyTitle"), body: l.text("organizationEmptyBody"), action: d ? /* @__PURE__ */ c.jsx(le, { variant: "primary", onClick: () => G(null), children: l.text("createOrganization") }) : void 0 }) : null,
        g === "ready" && C.length > 0 && ve.length === 0 ? /* @__PURE__ */ c.jsx(jr, { kind: "empty", title: l.text("organizationNoMatchesTitle"), body: l.text("organizationNoMatchesBody") }) : null,
        g === "ready" && ve.length > 0 ? /* @__PURE__ */ c.jsxs(c.Fragment, { children: [
          /* @__PURE__ */ c.jsxs("table", { className: "pi-table", children: [
            /* @__PURE__ */ c.jsx("thead", { children: ke.getHeaderGroups().map((q) => /* @__PURE__ */ c.jsx("tr", { children: q.headers.map((X) => /* @__PURE__ */ c.jsx("th", { children: X.isPlaceholder ? null : Ji(X.column.columnDef.header, X.getContext()) }, X.id)) }, q.id)) }),
            /* @__PURE__ */ c.jsx("tbody", { children: ke.getRowModel().rows.map((q) => /* @__PURE__ */ c.jsx("tr", { tabIndex: 0, onClick: () => oe(q.original), onKeyDown: (X) => {
              X.key === "Enter" && oe(q.original);
            }, children: q.getVisibleCells().map((X) => /* @__PURE__ */ c.jsx("td", { children: Ji(X.column.columnDef.cell, X.getContext()) }, X.id)) }, q.original.organizationUnitId)) })
          ] }),
          /* @__PURE__ */ c.jsx("div", { className: "pi-mobile-list", children: ve.map((q) => /* @__PURE__ */ c.jsxs("button", { className: "pi-mobile-card", onClick: () => oe(q), children: [
            /* @__PURE__ */ c.jsxs("span", { children: [
              /* @__PURE__ */ c.jsx("strong", { children: q.name }),
              /* @__PURE__ */ c.jsx(Rf, { status: q.status, i18n: l })
            ] }),
            /* @__PURE__ */ c.jsxs("small", { children: [
              q.code,
              " · ",
              q.nodeType
            ] }),
            /* @__PURE__ */ c.jsx("small", { className: "pi-code", children: q.path })
          ] }, q.organizationUnitId)) })
        ] }) : null
      ] })
    ] }),
    /* @__PURE__ */ c.jsx(
      sE,
      {
        item: U,
        i18n: l,
        mayUpdate: f,
        onClose: () => M(void 0),
        onEdit: (q) => {
          M(void 0), G(q);
        },
        onChangeStatus: (q) => N(q)
      }
    ),
    /* @__PURE__ */ c.jsx(oE, { open: F !== void 0, record: F ?? null, organizations: C, i18n: l, onOpenChange: (q) => {
      q || G(void 0);
    }, onSave: Ne }),
    /* @__PURE__ */ c.jsx(uE, { target: te, i18n: l, onClose: () => N(void 0), onConfirm: () => void P() })
  ] });
}
function oE({ open: n, record: l, organizations: s, i18n: o, onOpenChange: d, onSave: f }) {
  const [g, h] = v.useState(_v()), [b, x] = v.useState({}), [C, y] = v.useState(), [E, j] = v.useState(!1);
  v.useEffect(() => {
    n && (h(l ? ab(l) : _v()), x({}), y(void 0), j(!1));
  }, [n, l]);
  const D = s.filter((M) => M.status === "active" && M.organizationUnitId !== (l == null ? void 0 : l.organizationUnitId) && !M.ancestorIds.includes((l == null ? void 0 : l.organizationUnitId) ?? "")), z = (M, F) => h((G) => ({ ...G, [M]: F })), U = async (M) => {
    M.preventDefault();
    const F = cE(g, o);
    if (x(F), !(Object.keys(F).length > 0)) {
      j(!0), y(void 0);
      try {
        await f({ ...g, name: g.name.trim(), code: g.code.trim(), parentId: g.parentId || void 0 });
      } catch (G) {
        y(G instanceof He ? G : new He(0, "network_error")), j(!1);
      }
    }
  };
  return /* @__PURE__ */ c.jsx(wn, { open: n, onOpenChange: (M) => {
    E || d(M);
  }, children: /* @__PURE__ */ c.jsx(zn, { title: l ? o.text("editOrganizationTitle") : o.text("createOrganizationTitle"), description: o.text("organizationEditorDescription"), closeLabel: o.text("close"), children: /* @__PURE__ */ c.jsxs("form", { className: "pi-form", onSubmit: U, children: [
    /* @__PURE__ */ c.jsxs("div", { className: "pi-form-grid", children: [
      /* @__PURE__ */ c.jsx(Ye, { label: o.text("organization"), help: o.text("organizationNameHelp"), error: b.name, htmlFor: "pi-org-name", children: /* @__PURE__ */ c.jsx(Mt, { id: "pi-org-name", autoFocus: !0, value: g.name, maxLength: 256, "aria-invalid": !!b.name, onChange: (M) => z("name", M.target.value) }) }),
      /* @__PURE__ */ c.jsx(Ye, { label: o.text("organizationCode"), help: o.text("organizationCodeHelp"), error: b.code, htmlFor: "pi-org-code", children: /* @__PURE__ */ c.jsx(Mt, { id: "pi-org-code", className: "pi-code-input", value: g.code, maxLength: 128, "aria-invalid": !!b.code, onChange: (M) => z("code", M.target.value) }) }),
      /* @__PURE__ */ c.jsx(Ye, { label: o.text("organizationType"), help: o.text("organizationTypeHelp"), htmlFor: "pi-org-type", children: /* @__PURE__ */ c.jsx(qt, { id: "pi-org-type", value: g.nodeType, onChange: (M) => z("nodeType", M.target.value), children: eb.map((M) => /* @__PURE__ */ c.jsx("option", { value: M, children: M }, M)) }) }),
      /* @__PURE__ */ c.jsx(Ye, { label: o.text("organizationParent"), help: o.text("organizationParentHelp"), htmlFor: "pi-org-parent", children: /* @__PURE__ */ c.jsxs(qt, { id: "pi-org-parent", value: g.parentId ?? "", onChange: (M) => z("parentId", M.target.value || void 0), children: [
        /* @__PURE__ */ c.jsx("option", { value: "", children: o.text("organizationRoot") }),
        D.sort(lb).map((M) => /* @__PURE__ */ c.jsxs("option", { value: M.organizationUnitId, children: [
          "—".repeat(Math.min(M.depth, 6)),
          " ",
          M.name,
          " · ",
          M.code
        ] }, M.organizationUnitId))
      ] }) }),
      /* @__PURE__ */ c.jsx(Ye, { label: o.text("organizationSortOrder"), help: o.text("organizationSortOrderHelp"), error: b.sortOrder, htmlFor: "pi-org-sort", children: /* @__PURE__ */ c.jsx(Mt, { id: "pi-org-sort", type: "number", min: -1e6, max: 1e6, step: 1, value: g.sortOrder, "aria-invalid": !!b.sortOrder, onChange: (M) => z("sortOrder", Number(M.target.value)) }) })
    ] }),
    C ? /* @__PURE__ */ c.jsxs("div", { className: "pi-inline-error", role: "alert", children: [
      /* @__PURE__ */ c.jsx(an, { "aria-hidden": "true", size: 17 }),
      jf(C, o)
    ] }) : null,
    /* @__PURE__ */ c.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ c.jsx(le, { type: "button", onClick: () => d(!1), disabled: E, children: o.text("cancel") }),
      /* @__PURE__ */ c.jsx(le, { type: "submit", variant: "primary", disabled: E, children: E ? o.text("savingOrganization") : o.text("saveOrganization") })
    ] })
  ] }) }) });
}
function sE({ item: n, i18n: l, mayUpdate: s, onClose: o, onEdit: d, onChangeStatus: f }) {
  return /* @__PURE__ */ c.jsx(wn, { open: !!n, onOpenChange: (g) => {
    g || o();
  }, children: n ? /* @__PURE__ */ c.jsxs(zn, { kind: "drawer", title: n.name, description: n.code, closeLabel: l.text("close"), children: [
    /* @__PURE__ */ c.jsxs("div", { className: "pi-drawer-body", children: [
      /* @__PURE__ */ c.jsx(Rf, { status: n.status, i18n: l }),
      /* @__PURE__ */ c.jsx(Sl, { label: l.text("organizationIdentifier"), value: n.organizationUnitId, code: !0 }),
      /* @__PURE__ */ c.jsx(Sl, { label: l.text("organizationType"), value: n.nodeType }),
      /* @__PURE__ */ c.jsx(Sl, { label: l.text("organizationPath"), value: n.path, code: !0 }),
      /* @__PURE__ */ c.jsx(Sl, { label: l.text("organizationParent"), value: n.parentId ?? l.text("organizationRoot"), code: !!n.parentId }),
      /* @__PURE__ */ c.jsx(Sl, { label: l.text("organizationDepth"), value: String(n.depth) }),
      /* @__PURE__ */ c.jsx(Sl, { label: l.text("organizationSortOrder"), value: String(n.sortOrder) })
    ] }),
    s ? /* @__PURE__ */ c.jsxs("div", { className: "pi-drawer-actions", children: [
      /* @__PURE__ */ c.jsx(le, { onClick: () => f(n), children: n.status === "active" ? l.text("disableOrganization") : l.text("enableOrganization") }),
      /* @__PURE__ */ c.jsxs(le, { variant: "primary", onClick: () => d(n), children: [
        /* @__PURE__ */ c.jsx(qf, { "aria-hidden": "true", size: 16 }),
        l.text("editOrganization")
      ] })
    ] }) : null
  ] }) : null });
}
function uE({ target: n, i18n: l, onClose: s, onConfirm: o }) {
  const d = (n == null ? void 0 : n.status) === "disabled";
  return /* @__PURE__ */ c.jsx(Br, { open: !!n, onOpenChange: (f) => {
    f || s();
  }, children: n ? /* @__PURE__ */ c.jsxs(Ir, { title: l.text(d ? "enableOrganizationTitle" : "disableOrganizationTitle"), description: l.text(d ? "enableOrganizationDescription" : "disableOrganizationDescription"), children: [
    /* @__PURE__ */ c.jsxs("div", { className: "pi-impact-key", children: [
      /* @__PURE__ */ c.jsx(Vv, { "aria-hidden": "true", size: 17 }),
      /* @__PURE__ */ c.jsx("strong", { children: n.name }),
      /* @__PURE__ */ c.jsx("code", { children: n.code }),
      /* @__PURE__ */ c.jsx("small", { children: n.path })
    ] }),
    /* @__PURE__ */ c.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ c.jsx(Vr, { asChild: !0, children: /* @__PURE__ */ c.jsx(le, { children: l.text("cancel") }) }),
      /* @__PURE__ */ c.jsx(Js, { asChild: !0, children: /* @__PURE__ */ c.jsx(le, { variant: d ? "primary" : "danger", onClick: o, children: l.text(d ? "enableOrganization" : "disableOrganization") }) })
    ] })
  ] }) : null });
}
function Sl({ label: n, value: l, code: s = !1 }) {
  return /* @__PURE__ */ c.jsxs("div", { className: "pi-definition", children: [
    /* @__PURE__ */ c.jsx("span", { className: "pi-definition-label", children: n }),
    s ? /* @__PURE__ */ c.jsx("code", { className: "pi-code", children: l }) : /* @__PURE__ */ c.jsx("span", { children: l })
  ] });
}
function Rf({ status: n, i18n: l }) {
  return /* @__PURE__ */ c.jsx(zl, { tone: n === "active" ? "success" : "neutral", children: n === "active" ? l.text("active") : l.text("organizationDisabled") });
}
function jr({ kind: n, title: l, body: s, action: o }) {
  return /* @__PURE__ */ c.jsxs("div", { className: `pi-state pi-state--${n}`, role: n === "error" ? "alert" : "status", children: [
    n === "loading" ? /* @__PURE__ */ c.jsx("span", { className: "pi-spinner" }) : n === "error" ? /* @__PURE__ */ c.jsx(an, { "aria-hidden": "true", size: 24 }) : /* @__PURE__ */ c.jsx(Vv, { "aria-hidden": "true", size: 26 }),
    /* @__PURE__ */ c.jsx("strong", { children: l }),
    s ? /* @__PURE__ */ c.jsx("p", { children: s }) : null,
    o
  ] });
}
function _v() {
  return { name: "", code: "", nodeType: "department", sortOrder: 100 };
}
function ab(n, l) {
  return { name: n.name, code: n.code, nodeType: n.nodeType, parentId: n.parentId, sortOrder: n.sortOrder, ...l ? { status: l } : {} };
}
function cE(n, l) {
  const s = {}, o = n.name.trim(), d = n.code.trim();
  return (o.length < 1 || o.length > 256 || /[\u0000\r\n<>]/.test(o)) && (s.name = l.text("invalidOrganizationName")), (d.length < 1 || d.length > 128 || /[\u0000\r\n<>]/.test(d)) && (s.code = l.text("invalidOrganizationCode")), (!Number.isSafeInteger(n.sortOrder) || n.sortOrder < -1e6 || n.sortOrder > 1e6) && (s.sortOrder = l.text("invalidSortOrder")), s;
}
function lb(n, l) {
  return n.path.localeCompare(l.path) || n.sortOrder - l.sortOrder || n.name.localeCompare(l.name);
}
function jf(n, l) {
  return n ? n.status === 401 ? l.text("organizationSessionExpired") : n.status === 403 ? l.text("organizationForbidden") : n.status === 404 ? l.text("organizationNotFound") : n.status === 409 || n.status === 412 ? l.text("organizationConflict") : l.text("genericOrganizationError") : l.text("genericOrganizationError");
}
const Cn = {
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
}, rb = ["user", "service", "business_profile", "any"], ob = ["manual", "request_only", "system_managed"], sb = ["normal", "elevated", "privileged"], ub = ["all", "owner", "org", "org_child", "target_org"], Hs = "/praxis/management/roles", dE = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/, Cl = /^[a-f0-9]{64}$/, fE = /* @__PURE__ */ new Set([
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
class pE {
  constructor(l) {
    this.host = l;
  }
  async list(l = {}, s) {
    var f;
    const o = new URLSearchParams({ limit: "50" });
    l.after && o.set("after", l.after), (f = l.search) != null && f.trim() && o.set("search", l.search.trim());
    const d = await this.host.request({ audience: Ze, path: `${Hs}?${o}`, init: { method: "GET", headers: { Accept: "application/json" }, signal: s } });
    return gE(await We(d, 512 * 1024));
  }
  async detail(l, s) {
    var f;
    const o = await this.host.request({ audience: Ze, path: $i(l), init: { method: "GET", headers: { Accept: "application/json" }, signal: s } }), d = (f = o.headers.get("X-Resource-Hash")) == null ? void 0 : f.trim();
    return (!d || !Cl.test(d)) && Ve(), mE(await We(o, 512 * 1024), d);
  }
  async catalog(l, s) {
    const o = await this.host.request({ audience: Ze, path: `${Hs}/permission-catalog?locale=${encodeURIComponent(l)}`, init: { method: "GET", headers: { Accept: "application/json" }, signal: s } }), d = await We(o, 2 * 1024 * 1024);
    return (!Array.isArray(d) || d.length > 5e3) && Ve(), d.map(vE);
  }
  async create(l) {
    const s = await this.host.request({
      audience: Ze,
      path: Hs,
      init: { method: "POST", headers: Tr(), body: JSON.stringify({ role: Cv({ ...l, permissions: [], fieldPermissions: [] }), business_reason: l.businessReason.trim() }) }
    });
    Ev(await We(s, 128 * 1024), l.key);
  }
  async update(l, s, o) {
    const d = await this.host.request({
      audience: Ze,
      path: $i(l),
      init: { method: "PATCH", headers: Tr(o), body: JSON.stringify({ name: s.name.trim(), description: s.description.trim(), business_reason: s.businessReason.trim() }) }
    });
    Ev(await We(d, 128 * 1024));
  }
  async remove(l, s, o) {
    const d = await this.host.request({
      audience: Ze,
      path: $i(l),
      init: { method: "DELETE", headers: Tr(o), body: JSON.stringify({ business_reason: s.trim() }) }
    });
    await Iv(d);
  }
  async grants(l, s) {
    var g;
    const o = await this.host.request({ audience: Ze, path: `${$i(l)}/permissions`, init: { method: "GET", headers: { Accept: "application/json" }, signal: s } }), d = (g = o.headers.get("X-Resource-Hash")) == null ? void 0 : g.trim();
    (!d || !Cl.test(d)) && Ve();
    const f = await We(o, 512 * 1024);
    return (!Array.isArray(f) || f.length > 2e3) && Ve(), { items: f.map(Vs), schemaHash: d };
  }
  async fields(l, s) {
    var g;
    const o = await this.host.request({ audience: Ze, path: `${$i(l)}/field-permissions`, init: { method: "GET", headers: { Accept: "application/json" }, signal: s } }), d = (g = o.headers.get("X-Resource-Hash")) == null ? void 0 : g.trim();
    (!d || !Cl.test(d)) && Ve();
    const f = await We(o, 512 * 1024);
    return (!Array.isArray(f) || f.length > 2e3) && Ve(), { items: f.map(Tf), schemaHash: d };
  }
  async impact(l, s) {
    const o = await this.host.request({ audience: Ze, path: `${$i(l)}/impact-preview`, init: { method: "POST", headers: _E(), body: JSON.stringify({ role: Cv(s) }) } });
    return bE(await We(o, 256 * 1024), s.key);
  }
  async publishGrants(l, s, o, d) {
    var b;
    const f = await this.host.request({
      audience: Ze,
      path: `${$i(l)}/permissions`,
      init: { method: "PUT", headers: Tr(d), body: JSON.stringify({ permissions: s.map(db), business_reason: o.trim() }) }
    }), g = (b = f.headers.get("X-Resource-Hash")) == null ? void 0 : b.trim();
    (!g || !Cl.test(g)) && Ve();
    const h = await We(f, 512 * 1024);
    return (!Array.isArray(h) || h.length > 2e3) && Ve(), h.map(Vs), g;
  }
  async publishFields(l, s, o, d) {
    var b;
    const f = await this.host.request({
      audience: Ze,
      path: `${$i(l)}/field-permissions`,
      init: { method: "PUT", headers: Tr(d), body: JSON.stringify({ field_permissions: s.map(SE), business_reason: o.trim() }) }
    }), g = (b = f.headers.get("X-Resource-Hash")) == null ? void 0 : b.trim();
    (!g || !Cl.test(g)) && Ve();
    const h = await We(f, 512 * 1024);
    return (!Array.isArray(h) || h.length > 2e3) && Ve(), h.map(Tf), g;
  }
}
function gE(n) {
  return (!Gt(n) || !(za(n, ["items", "page_size", "total", "has_next"]) || za(n, ["items", "page_size", "total", "has_next", "next_id"])) || !Array.isArray(n.items) || n.items.length > 100 || !zE(n.page_size, 1, 100) || !fb(n.total) || n.total < n.items.length || typeof n.has_next != "boolean") && Ve(), (n.has_next && !vt(n.next_id) || !n.has_next && n.next_id !== void 0) && Ve(), { items: n.items.map(cb), total: n.total, hasNext: n.has_next, ...typeof n.next_id == "string" ? { nextCursor: n.next_id } : {} };
}
function cb(n) {
  (!Gt(n) || !za(n, ["id", "role_id", "scope_type", "source_owner", "key", "label", "description", "definition", "status"]) || !wE(n.id) || !vt(n.role_id) || n.scope_type !== "global" && n.scope_type !== "tenant" || !vt(n.source_owner) || !vt(n.key) || !mn(n.label, 1, 256) || !mn(n.description, 0, 2048) || n.status !== "active" && n.status !== "disabled") && Ve();
  const l = rp(n.definition);
  return l.key !== n.key && Ve(), {
    databaseId: n.id,
    roleId: n.role_id,
    scopeType: n.scope_type,
    sourceOwner: n.source_owner,
    key: n.key,
    label: n.label,
    description: n.description,
    audience: l.audience,
    assignmentMode: l.assignmentMode,
    riskLevel: l.riskLevel,
    status: n.status
  };
}
function mE(n, l) {
  (!Gt(n) || !za(n, ["role", "definition", "permission_sets", "permission_set_groups", "guardrails", "permissions", "field_permissions", "export_rules", "menus", "members"]) || !Or(n.permission_sets, 1e3) || !Or(n.permission_set_groups, 1e3) || !Or(n.guardrails, 1e3) || !Array.isArray(n.permissions) || n.permissions.length > 2e3 || !Array.isArray(n.field_permissions) || n.field_permissions.length > 2e3 || !Or(n.export_rules, 2e3) || !Or(n.menus, 2e3) || !Array.isArray(n.members) || n.members.length > 1e4) && Ve();
  const s = cb(n.role), o = rp(n.definition), d = n.permissions.map(Vs), f = n.field_permissions.map(Tf);
  (o.key !== s.key || !CE(o.permissions, d) || !EE(o.fieldPermissions, f)) && Ve();
  const g = n.members.map(xE);
  return {
    role: s,
    definition: o,
    schemaHash: l,
    permissionSetCount: n.permission_sets.length,
    permissionSetGroupCount: n.permission_set_groups.length,
    guardrailCount: n.guardrails.length,
    menuCount: n.menus.length,
    memberCount: g.length,
    memberUserIds: g.slice(0, 20)
  };
}
function rp(n) {
  (!Gt(n) || !Object.keys(n).every((l) => fE.has(l)) || !vt(n.key) || !mn(n.name, 1, 256) || n.description !== void 0 && !mn(n.description, 0, 2048) || !Array.isArray(n.permissions) || n.permissions.length > 2e3 || n.field_permissions !== void 0 && (!Array.isArray(n.field_permissions) || n.field_permissions.length > 2e3) || !rb.includes(n.audience) || !ob.includes(n.assignment_mode) || !sb.includes(n.risk_level)) && Ve();
  for (const l of ["reference_permissions", "export_rules", "conflict_role_keys", "grantable_role_keys", "permission_set_keys", "permission_set_group_keys", "guardrail_keys", "guardrails"])
    n[l] !== void 0 && (!Array.isArray(n[l]) || n[l].length > 2e3) && Ve();
  return n.i18n !== void 0 && !Gt(n.i18n) && Ve(), n.required_binding_key !== void 0 && !vt(n.required_binding_key) && Ve(), n.project_field_permission_override !== void 0 && typeof n.project_field_permission_override != "boolean" && Ve(), n.project_permission_override !== void 0 && typeof n.project_permission_override != "boolean" && Ve(), {
    key: n.key,
    name: n.name,
    description: typeof n.description == "string" ? n.description : "",
    permissions: n.permissions.map(hE),
    fieldPermissions: Array.isArray(n.field_permissions) ? n.field_permissions.map(yE) : [],
    audience: n.audience,
    assignmentMode: n.assignment_mode,
    riskLevel: n.risk_level
  };
}
function hE(n) {
  return (!Gt(n) || !(za(n, ["permission_key", "data_scope"]) || za(n, ["permission_key", "data_scope", "audit_denial"])) || n.audit_denial !== void 0 && typeof n.audit_denial != "boolean") && Ve(), Vs({ role_id: "role_projection", ...n });
}
function yE(n) {
  return (!Gt(n) || !Object.keys(n).every((l) => ["object_key", "field_key", "read", "write", "export", "masked", "reason", "audit_denial", "policies"].includes(l)) || !vt(n.object_key) || !vt(n.field_key) || typeof n.read != "boolean" || typeof n.write != "boolean" || typeof n.export != "boolean" || n.masked !== void 0 && typeof n.masked != "boolean" || n.write && !n.read) && Ve(), { resource: n.object_key, field: n.field_key, visible: n.read, editable: n.write, masked: n.masked === !0 };
}
function Vs(n) {
  return (!Gt(n) || !Object.keys(n).every((l) => ["role_id", "permission_key", "data_scope", "audit_denial"].includes(l)) || !vt(n.role_id) || !vt(n.permission_key) || !ub.includes(n.data_scope) || n.audit_denial !== void 0 && typeof n.audit_denial != "boolean") && Ve(), { permissionKey: n.permission_key, dataScope: n.data_scope };
}
function Tf(n) {
  return (!Gt(n) || !Object.keys(n).every((l) => ["resource", "field", "visible", "editable", "masked", "policies"].includes(l)) || !vt(n.resource) || !vt(n.field) || typeof n.visible != "boolean" || typeof n.editable != "boolean" || n.editable && !n.visible || n.masked !== void 0 && typeof n.masked != "boolean" || n.policies !== void 0 && (!Array.isArray(n.policies) || n.policies.length > 100)) && Ve(), { resource: n.resource, field: n.field, visible: n.visible, editable: n.editable, masked: n.masked === !0 };
}
function vE(n) {
  const l = ["key", "module_key", "group_key", "label", "system", "resource", "resource_label", "action", "category", "description", "source_type", "source_action_key", "object_key", "scope_kind", "default_locale", "i18n", "action_label", "risk_level", "approval_required", "assurance_required", "lifecycle_status", "definition_status", "enabled", "source_kind", "source_owner", "definition_hash", "source_snapshot_hash", "action_usage_status", "grant_mode", "action_usages"];
  return (!Gt(n) || !Object.keys(n).every((s) => l.includes(s)) || !vt(n.key) || !vt(n.module_key) || !vt(n.group_key) || !mn(n.label, 1, 256) || !mn(n.resource_label, 1, 256) || !mn(n.action, 1, 128) || typeof n.enabled != "boolean" || n.enabled !== !0 || !mn(n.scope_kind, 1, 128) || !mn(n.grant_mode, 1, 128) || n.description !== void 0 && !mn(n.description, 0, 2048) || n.action_label !== void 0 && !mn(n.action_label, 0, 256) || n.action_usages !== void 0 && (!Array.isArray(n.action_usages) || n.action_usages.length > 100) || n.i18n !== void 0 && !Gt(n.i18n)) && Ve(), { key: n.key, moduleKey: n.module_key, groupKey: n.group_key, label: n.label, resourceLabel: n.resource_label, actionLabel: typeof n.action_label == "string" ? n.action_label : n.action, description: typeof n.description == "string" ? n.description : "", riskLevel: String(n.risk_level ?? "normal"), scopeKind: n.scope_kind };
}
function bE(n, l) {
  (!Gt(n) || !za(n, ["role_key", "affected_user_count", "profile_types", "added_permissions", "removed_permissions", "affected_objects", "affected_actions", "sensitive_fields", "high_risk_capabilities"]) || n.role_key !== l || !fb(n.affected_user_count)) && Ve();
  const s = ["profile_types", "added_permissions", "removed_permissions", "affected_objects", "affected_actions", "sensitive_fields", "high_risk_capabilities"];
  for (const o of s) RE(n[o], 2e3) || Ve();
  return { roleKey: l, affectedUserCount: n.affected_user_count, profileTypes: n.profile_types, addedPermissions: n.added_permissions, removedPermissions: n.removed_permissions, affectedObjects: n.affected_objects, affectedActions: n.affected_actions, sensitiveFields: n.sensitive_fields, highRiskCapabilities: n.high_risk_capabilities };
}
function xE(n) {
  return (!Gt(n) || !Object.keys(n).every((l) => ["user_id", "role_id", "binding_key", "profile_id", "source", "status", "valid_from", "valid_until", "grant_reason", "expires_at"].includes(l)) || !vt(n.user_id) || !vt(n.role_id)) && Ve(), n.user_id;
}
function Cv(n) {
  return { key: n.key.trim(), name: n.name.trim(), ...n.description.trim() ? { description: n.description.trim() } : {}, permissions: n.permissions.map(db), ...n.fieldPermissions.length ? { field_permissions: n.fieldPermissions.map((l) => ({ object_key: l.resource, field_key: l.field, read: l.visible, write: l.editable, export: l.visible, ...l.masked ? { masked: !0 } : {} })) } : {}, audience: n.audience, assignment_mode: n.assignmentMode, risk_level: n.riskLevel };
}
function db(n) {
  return { permission_key: n.permissionKey, data_scope: n.dataScope };
}
function SE(n) {
  return { resource: n.resource, field: n.field, visible: n.visible, editable: n.editable, ...n.masked ? { masked: !0 } : {} };
}
function Ev(n, l) {
  const s = rp(n);
  l && s.key !== l && Ve();
}
function $i(n) {
  if (!vt(n)) throw new He(400, "invalid_request");
  return `${Hs}/${encodeURIComponent(n)}`;
}
function Tr(n) {
  if (n !== void 0 && !Cl.test(n)) throw new He(400, "invalid_request");
  return new Headers({ Accept: "application/json", "Content-Type": "application/json", "Idempotency-Key": `praxis-identity_role_${crypto.randomUUID()}`, ...n ? { "Expected-Schema-Hash": n } : {} });
}
function _E() {
  return new Headers({ Accept: "application/json", "Content-Type": "application/json" });
}
function CE(n, l) {
  return JSON.stringify([...n].sort(wv)) === JSON.stringify([...l].sort(wv));
}
function EE(n, l) {
  return JSON.stringify([...n].sort(zv)) === JSON.stringify([...l].sort(zv));
}
function wv(n, l) {
  return n.permissionKey.localeCompare(l.permissionKey);
}
function zv(n, l) {
  return `${n.resource}.${n.field}`.localeCompare(`${l.resource}.${l.field}`);
}
function vt(n) {
  return typeof n == "string" && dE.test(n);
}
function mn(n, l, s) {
  return typeof n == "string" && n.length >= l && n.length <= s && !/[\u0000\r\n<>]/.test(n);
}
function wE(n) {
  return typeof n == "number" && Number.isSafeInteger(n) && n > 0;
}
function fb(n) {
  return typeof n == "number" && Number.isSafeInteger(n) && n >= 0;
}
function zE(n, l, s) {
  return typeof n == "number" && Number.isSafeInteger(n) && n >= l && n <= s;
}
function Or(n, l) {
  return Array.isArray(n) && n.length <= l && n.every(Gt);
}
function RE(n, l) {
  return Array.isArray(n) && n.length <= l && n.every((s) => mn(s, 1, 512));
}
function Gt(n) {
  return typeof n == "object" && n !== null && !Array.isArray(n);
}
function za(n, l) {
  return Object.keys(n).length === l.length && l.every((o) => Object.prototype.hasOwnProperty.call(n, o));
}
function Ve() {
  throw new He(502, "invalid_response");
}
function jE({ host: n }) {
  const l = v.useMemo(() => Ws(n.locale), [n.locale]), s = v.useMemo(() => new pE(n), [n]), o = n.hasCapability(Cn.search), d = n.hasCapability(Cn.detail), f = n.hasCapability(Cn.create), g = n.hasCapability(Cn.update), h = n.hasCapability(Cn.remove), b = n.hasCapability(Cn.catalog) && n.hasCapability(Cn.listPermissions) && n.hasCapability(Cn.listFields), [x, C] = v.useState("loading"), [y, E] = v.useState(), [j, D] = v.useState(), [z, U] = v.useState({ items: [], total: 0, hasNext: !1 }), [M, F] = v.useState(""), [G, te] = v.useState(""), [N, K] = v.useState("all"), [I, Y] = v.useState(), [ue, fe] = v.useState([]), [ve, oe] = v.useState(0), [ze, ke] = v.useState(), [Ne, P] = v.useState(!1), [q, X] = v.useState(), [se, me] = v.useState(), [Re, Le] = v.useState(), [bt, S] = v.useState(), L = v.useRef(0);
  v.useEffect(() => {
    const $ = ++L.current, Ce = new AbortController();
    return o ? (C("loading"), E(void 0), s.list({ after: I, search: G }, Ce.signal).then((Q) => {
      !Ce.signal.aborted && $ === L.current && (U(Q), C("ready"));
    }).catch((Q) => {
      if (Ce.signal.aborted || $ !== L.current) return;
      const re = ui(Q);
      E(re), C(re.status === 403 ? "denied" : "error");
    }), () => Ce.abort()) : (C("denied"), U({ items: [], total: 0, hasNext: !1 }), () => Ce.abort());
  }, [s, I, o, ve, G]);
  const Z = v.useMemo(() => N === "all" ? z.items : z.items.filter(($) => $.scopeType === N), [z.items, N]), ee = async ($) => {
    if (d) {
      P(!0), D(void 0);
      try {
        ke(await s.detail($.roleId));
      } catch (Ce) {
        D(ui(Ce));
      } finally {
        P(!1);
      }
    }
  }, pe = v.useMemo(() => [
    { id: "role", header: l.text("role"), cell: ({ row: $ }) => /* @__PURE__ */ c.jsxs("span", { className: "pi-role-name", children: [
      /* @__PURE__ */ c.jsx("i", { "aria-hidden": "true", children: /* @__PURE__ */ c.jsx(ci, { size: 15 }) }),
      /* @__PURE__ */ c.jsxs("span", { children: [
        /* @__PURE__ */ c.jsx("strong", { children: $.original.label }),
        /* @__PURE__ */ c.jsx("small", { children: $.original.description || $.original.key })
      ] })
    ] }) },
    { accessorKey: "key", header: l.text("roleKey"), cell: ({ getValue: $ }) => /* @__PURE__ */ c.jsx("code", { children: String($()) }) },
    { id: "scope", header: l.text("roleScope"), cell: ({ row: $ }) => l.text($.original.scopeType === "tenant" ? "roleScopeTenant" : "roleScopeGlobal") },
    { id: "audience", header: l.text("roleAudience"), cell: ({ row: $ }) => l.text(Nf($.original.audience)) },
    { id: "risk", header: l.text("roleRisk"), cell: ({ row: $ }) => /* @__PURE__ */ c.jsx(zl, { tone: $.original.riskLevel === "privileged" ? "danger" : $.original.riskLevel === "elevated" ? "warning" : "neutral", children: l.text(Af($.original.riskLevel)) }) },
    { id: "status", header: l.text("status"), cell: ({ row: $ }) => /* @__PURE__ */ c.jsx(zl, { tone: $.original.status === "active" ? "success" : "neutral", children: l.text($.original.status === "active" ? "active" : "roleDisabled") }) },
    { id: "actions", header: () => /* @__PURE__ */ c.jsx("span", { className: "pi-sr-only", children: l.text("actions") }), cell: ({ row: $ }) => /* @__PURE__ */ c.jsx(le, { variant: "ghost", className: "pi-row-action", disabled: !d, "aria-label": `${l.text("roleDetails")}: ${$.original.label}`, onClick: (Ce) => {
      Ce.stopPropagation(), ee($.original);
    }, children: /* @__PURE__ */ c.jsx(Ks, { "aria-hidden": "true", size: 18 }) }) }
  ], [l, d]), xe = Gs({ data: Z, columns: pe, getCoreRowModel: qs() }), Ee = () => {
    Y(void 0), fe([]), oe(($) => $ + 1);
  }, ie = ($) => {
    $.preventDefault(), te(M.trim()), Y(void 0), fe([]);
  }, de = async ($) => {
    try {
      q ? await s.update(q.role.roleId, $, q.schemaHash) : await s.create($), X(void 0), ke(void 0), S(l.text("roleSaved")), Ee();
    } catch (Ce) {
      throw D(ui(Ce)), Ce;
    }
  }, dt = async ($) => {
    try {
      const Ce = await s.impact($.role.roleId, $.definition);
      Le({ detail: $, impact: Ce, reason: "" });
    } catch (Ce) {
      D(ui(Ce));
    }
  }, Kt = async () => {
    if (!(!Re || !wa(Re.reason)))
      try {
        await s.remove(Re.detail.role.roleId, Re.reason, Re.detail.schemaHash), Le(void 0), ke(void 0), S(l.text("roleDisabledNotice")), Ee();
      } catch ($) {
        D(ui($)), Le(void 0);
      }
  };
  return /* @__PURE__ */ c.jsxs("main", { className: "pi-page", lang: l.locale, children: [
    /* @__PURE__ */ c.jsxs("header", { className: "pi-page-header", children: [
      /* @__PURE__ */ c.jsxs("div", { children: [
        /* @__PURE__ */ c.jsx("p", { className: "pi-eyebrow", children: "Praxis Identity" }),
        /* @__PURE__ */ c.jsx("h1", { children: l.text("rolesTitle") }),
        /* @__PURE__ */ c.jsx("p", { className: "pi-page-description", children: l.text("rolesDescription") })
      ] }),
      /* @__PURE__ */ c.jsxs(le, { variant: "primary", disabled: !f, onClick: () => X(null), title: f ? void 0 : l.text("permissionDeniedAction"), children: [
        /* @__PURE__ */ c.jsx(Ys, { size: 17 }),
        l.text("createRole")
      ] })
    ] }),
    /* @__PURE__ */ c.jsxs("section", { className: "pi-authority", children: [
      /* @__PURE__ */ c.jsx(ci, { size: 19 }),
      /* @__PURE__ */ c.jsxs("div", { children: [
        /* @__PURE__ */ c.jsx("h2", { children: l.text("roleAuthorityTitle") }),
        /* @__PURE__ */ c.jsx("p", { children: l.text("roleAuthorityBody") })
      ] }),
      /* @__PURE__ */ c.jsx("span", { className: "pi-read-only", children: l.text("leastPrivilege") })
    ] }),
    bt ? /* @__PURE__ */ c.jsxs("div", { className: "pi-notice pi-notice--success", role: "status", children: [
      /* @__PURE__ */ c.jsx(ci, { size: 18 }),
      /* @__PURE__ */ c.jsx("span", { children: bt }),
      /* @__PURE__ */ c.jsx("button", { onClick: () => S(void 0), "aria-label": l.text("close"), children: "×" })
    ] }) : null,
    j ? /* @__PURE__ */ c.jsxs("div", { className: "pi-inline-error pi-page-error", role: "alert", children: [
      /* @__PURE__ */ c.jsx(an, { size: 17 }),
      Of(j, l)
    ] }) : null,
    /* @__PURE__ */ c.jsxs("section", { className: "pi-workspace", children: [
      /* @__PURE__ */ c.jsxs("div", { className: "pi-toolbar", children: [
        /* @__PURE__ */ c.jsxs("form", { className: "pi-search", onSubmit: ie, children: [
          /* @__PURE__ */ c.jsx(Ur, { size: 16 }),
          /* @__PURE__ */ c.jsx("input", { value: M, maxLength: 256, onChange: ($) => F($.target.value), placeholder: l.text("roleSearchPlaceholder"), "aria-label": l.text("roleSearchLabel") })
        ] }),
        /* @__PURE__ */ c.jsxs("label", { className: "pi-filter", children: [
          /* @__PURE__ */ c.jsx("span", { children: l.text("roleScope") }),
          /* @__PURE__ */ c.jsxs(qt, { value: N, onChange: ($) => K($.target.value), children: [
            /* @__PURE__ */ c.jsx("option", { value: "all", children: l.text("allRoleScopes") }),
            /* @__PURE__ */ c.jsx("option", { value: "tenant", children: l.text("roleScopeTenant") }),
            /* @__PURE__ */ c.jsx("option", { value: "global", children: l.text("roleScopeGlobal") })
          ] })
        ] }),
        /* @__PURE__ */ c.jsx("span", { className: "pi-current-page", children: l.text("roleCount", { visible: Z.length, total: z.total }) }),
        /* @__PURE__ */ c.jsxs(le, { variant: "ghost", onClick: () => oe(($) => $ + 1), disabled: x === "loading", children: [
          /* @__PURE__ */ c.jsx($s, { size: 16 }),
          l.text("refresh")
        ] })
      ] }),
      /* @__PURE__ */ c.jsx("div", { className: "pi-table-region", "aria-busy": x === "loading", children: x === "loading" ? /* @__PURE__ */ c.jsx(Dr, { title: l.text("rolesLoading") }) : x === "denied" ? /* @__PURE__ */ c.jsx(Dr, { kind: "error", title: l.text("rolesForbidden") }) : x === "error" ? /* @__PURE__ */ c.jsx(Dr, { kind: "error", title: y ? Of(y, l) : l.text("genericRoleError"), action: /* @__PURE__ */ c.jsx(le, { onClick: () => oe(($) => $ + 1), children: l.text("retry") }) }) : Z.length === 0 ? /* @__PURE__ */ c.jsx(Dr, { title: G || N !== "all" ? l.text("roleNoMatchesTitle") : l.text("roleEmptyTitle"), body: G || N !== "all" ? l.text("roleNoMatchesBody") : l.text("roleEmptyBody") }) : /* @__PURE__ */ c.jsxs(c.Fragment, { children: [
        /* @__PURE__ */ c.jsxs("table", { className: "pi-table", children: [
          /* @__PURE__ */ c.jsx("thead", { children: xe.getHeaderGroups().map(($) => /* @__PURE__ */ c.jsx("tr", { children: $.headers.map((Ce) => /* @__PURE__ */ c.jsx("th", { children: Ji(Ce.column.columnDef.header, Ce.getContext()) }, Ce.id)) }, $.id)) }),
          /* @__PURE__ */ c.jsx("tbody", { children: xe.getRowModel().rows.map(($) => /* @__PURE__ */ c.jsx("tr", { tabIndex: d ? 0 : -1, onClick: () => void ee($.original), onKeyDown: (Ce) => {
            Ce.key === "Enter" && ee($.original);
          }, children: $.getVisibleCells().map((Ce) => /* @__PURE__ */ c.jsx("td", { children: Ji(Ce.column.columnDef.cell, Ce.getContext()) }, Ce.id)) }, $.id)) })
        ] }),
        /* @__PURE__ */ c.jsx("div", { className: "pi-mobile-list", children: Z.map(($) => /* @__PURE__ */ c.jsxs("button", { className: "pi-mobile-card", disabled: !d, onClick: () => void ee($), children: [
          /* @__PURE__ */ c.jsxs("span", { children: [
            /* @__PURE__ */ c.jsx("strong", { children: $.label }),
            /* @__PURE__ */ c.jsx(zl, { tone: $.riskLevel === "privileged" ? "danger" : $.riskLevel === "elevated" ? "warning" : "neutral", children: l.text(Af($.riskLevel)) })
          ] }),
          /* @__PURE__ */ c.jsx("code", { children: $.key }),
          /* @__PURE__ */ c.jsxs("small", { children: [
            l.text($.scopeType === "tenant" ? "roleScopeTenant" : "roleScopeGlobal"),
            " · ",
            l.text(Nf($.audience))
          ] })
        ] }, $.roleId)) })
      ] }) }),
      /* @__PURE__ */ c.jsxs("footer", { className: "pi-pagination", children: [
        /* @__PURE__ */ c.jsxs(le, { variant: "ghost", disabled: x === "loading" || ue.length === 0, onClick: () => {
          const $ = [...ue];
          Y($.pop()), fe($);
        }, children: [
          /* @__PURE__ */ c.jsx(Lf, { size: 16 }),
          l.text("previousPage")
        ] }),
        /* @__PURE__ */ c.jsxs(le, { variant: "ghost", disabled: x === "loading" || !z.hasNext || !z.nextCursor, onClick: () => {
          fe(($) => [...$, I]), Y(z.nextCursor);
        }, children: [
          l.text("nextPage"),
          /* @__PURE__ */ c.jsx(Bf, { size: 16 })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ c.jsx(wn, { open: !!ze, onOpenChange: ($) => {
      $ || ke(void 0);
    }, children: ze ? /* @__PURE__ */ c.jsx(zn, { kind: "drawer", title: ze.role.label, description: ze.role.description || ze.role.key, closeLabel: l.text("close"), children: /* @__PURE__ */ c.jsx(TE, { detail: ze, i18n: l, mutable: ze.role.scopeType === "tenant", mayUpdate: g, mayRemove: h, mayPolicy: b, onEdit: () => X(ze), onPolicy: () => me(ze), onRemove: () => void dt(ze) }) }) : null }),
    Ne ? /* @__PURE__ */ c.jsx("div", { className: "pi-busy-toast", role: "status", children: l.text("roleDetailsLoading") }) : null,
    /* @__PURE__ */ c.jsx(wn, { open: q !== void 0, onOpenChange: ($) => {
      $ || X(void 0);
    }, children: q !== void 0 ? /* @__PURE__ */ c.jsx(zn, { title: q ? l.text("editRole") : l.text("createRole"), description: l.text("roleEditorDescription"), closeLabel: l.text("close"), children: /* @__PURE__ */ c.jsx(OE, { detail: q, i18n: l, onCancel: () => X(void 0), onSave: de }) }) : null }),
    /* @__PURE__ */ c.jsx(wn, { open: !!se, onOpenChange: ($) => {
      $ || me(void 0);
    }, children: se ? /* @__PURE__ */ c.jsx(zn, { kind: "wide", title: `${se.role.label} · ${l.text("roleCapabilities")}`, description: l.text("rolePolicyDescription"), closeLabel: l.text("close"), children: /* @__PURE__ */ c.jsx(NE, { detail: se, client: s, host: n, i18n: l, mutable: se.role.scopeType === "tenant", onClose: () => me(void 0), onPublished: () => {
      me(void 0), ke(void 0), S(l.text("rolePolicySaved")), Ee();
    } }) }) : null }),
    /* @__PURE__ */ c.jsx(Br, { open: !!Re, onOpenChange: ($) => {
      $ || Le(void 0);
    }, children: Re ? /* @__PURE__ */ c.jsxs(Ir, { title: l.text("disableRoleTitle"), description: l.text("disableRoleDescription"), children: [
      /* @__PURE__ */ c.jsxs("div", { className: "pi-role-impact", children: [
        /* @__PURE__ */ c.jsx("strong", { children: Re.detail.role.label }),
        /* @__PURE__ */ c.jsx("span", { children: l.text("roleImpactUsers", { count: Re.impact.affectedUserCount }) }),
        /* @__PURE__ */ c.jsx("span", { children: l.text("roleImpactRisk", { count: Re.impact.highRiskCapabilities.length }) })
      ] }),
      /* @__PURE__ */ c.jsx(Ye, { label: l.text("businessReason"), htmlFor: "role-disable-reason", children: /* @__PURE__ */ c.jsx(Mt, { id: "role-disable-reason", maxLength: 512, value: Re.reason, onChange: ($) => Le({ ...Re, reason: $.target.value }) }) }),
      /* @__PURE__ */ c.jsxs("div", { className: "pi-dialog-actions", children: [
        /* @__PURE__ */ c.jsx(Vr, { asChild: !0, children: /* @__PURE__ */ c.jsx(le, { children: l.text("cancel") }) }),
        /* @__PURE__ */ c.jsx(Js, { asChild: !0, children: /* @__PURE__ */ c.jsxs(le, { variant: "danger", disabled: !wa(Re.reason), onClick: () => void Kt(), children: [
          /* @__PURE__ */ c.jsx(Gf, { size: 16 }),
          l.text("disableRole")
        ] }) })
      ] })
    ] }) : null })
  ] });
}
function TE({ detail: n, i18n: l, mutable: s, mayUpdate: o, mayRemove: d, mayPolicy: f, onEdit: g, onPolicy: h, onRemove: b }) {
  return /* @__PURE__ */ c.jsxs(c.Fragment, { children: [
    /* @__PURE__ */ c.jsxs("div", { className: "pi-role-facts", children: [
      /* @__PURE__ */ c.jsx(qn, { label: l.text("roleKey"), value: n.role.key, code: !0 }),
      /* @__PURE__ */ c.jsx(qn, { label: l.text("roleSource"), value: n.role.sourceOwner, code: !0 }),
      /* @__PURE__ */ c.jsx(qn, { label: l.text("roleScope"), value: l.text(n.role.scopeType === "tenant" ? "roleScopeTenant" : "roleScopeGlobal") }),
      /* @__PURE__ */ c.jsx(qn, { label: l.text("roleAssignmentMode"), value: l.text(pb(n.role.assignmentMode)) }),
      /* @__PURE__ */ c.jsx(qn, { label: l.text("roleMembers"), value: String(n.memberCount) }),
      /* @__PURE__ */ c.jsx(qn, { label: l.text("roleCapabilities"), value: String(n.definition.permissions.length) })
    ] }),
    /* @__PURE__ */ c.jsxs("div", { className: "pi-role-policy-summary", children: [
      /* @__PURE__ */ c.jsx("span", { children: l.text("roleFieldRules", { count: n.definition.fieldPermissions.length }) }),
      /* @__PURE__ */ c.jsx("span", { children: l.text("roleGovernanceLinks", { sets: n.permissionSetCount + n.permissionSetGroupCount, guardrails: n.guardrailCount, menus: n.menuCount }) }),
      s ? null : /* @__PURE__ */ c.jsx("p", { children: l.text("globalRoleReadOnly") })
    ] }),
    /* @__PURE__ */ c.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ c.jsxs(le, { disabled: !f, onClick: h, children: [
        /* @__PURE__ */ c.jsx(__, { size: 16 }),
        l.text("manageRolePolicy")
      ] }),
      /* @__PURE__ */ c.jsxs(le, { disabled: !s || !o, onClick: g, children: [
        /* @__PURE__ */ c.jsx(qf, { size: 16 }),
        l.text("editRole")
      ] }),
      /* @__PURE__ */ c.jsxs(le, { variant: "danger", disabled: !s || !d || n.role.status !== "active", onClick: b, children: [
        /* @__PURE__ */ c.jsx(Gf, { size: 16 }),
        l.text("disableRole")
      ] })
    ] })
  ] });
}
function OE({ detail: n, i18n: l, onCancel: s, onSave: o }) {
  const [d, f] = v.useState({ key: (n == null ? void 0 : n.definition.key) ?? "", name: (n == null ? void 0 : n.definition.name) ?? "", description: (n == null ? void 0 : n.definition.description) ?? "", audience: (n == null ? void 0 : n.definition.audience) ?? "user", assignmentMode: (n == null ? void 0 : n.definition.assignmentMode) ?? "manual", riskLevel: (n == null ? void 0 : n.definition.riskLevel) ?? "normal", businessReason: "" }), [g, h] = v.useState(!1), [b, x] = v.useState(), C = async (y) => {
    if (y.preventDefault(), !/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(d.key) || !d.name.trim() || !wa(d.businessReason)) {
      x(l.text("invalidRoleForm"));
      return;
    }
    h(!0), x(void 0);
    try {
      await o(d);
    } catch {
      x(l.text("genericRoleError"));
    } finally {
      h(!1);
    }
  };
  return /* @__PURE__ */ c.jsxs("form", { className: "pi-form", onSubmit: C, children: [
    /* @__PURE__ */ c.jsxs("div", { className: "pi-role-editor-grid", children: [
      /* @__PURE__ */ c.jsx(Ye, { label: l.text("roleKey"), help: l.text("roleKeyHelp"), htmlFor: "role-key", children: /* @__PURE__ */ c.jsx(Mt, { id: "role-key", className: "pi-code-input", disabled: !!n, maxLength: 128, value: d.key, onChange: (y) => f({ ...d, key: y.target.value }) }) }),
      /* @__PURE__ */ c.jsx(Ye, { label: l.text("roleName"), htmlFor: "role-name", children: /* @__PURE__ */ c.jsx(Mt, { id: "role-name", maxLength: 256, value: d.name, onChange: (y) => f({ ...d, name: y.target.value }) }) }),
      /* @__PURE__ */ c.jsx(Ye, { label: l.text("roleDescription"), htmlFor: "role-description", children: /* @__PURE__ */ c.jsx(Ls, { id: "role-description", maxLength: 2048, value: d.description, onChange: (y) => f({ ...d, description: y.target.value }) }) }),
      n ? null : /* @__PURE__ */ c.jsxs(c.Fragment, { children: [
        /* @__PURE__ */ c.jsx(Ye, { label: l.text("roleAudience"), htmlFor: "role-audience", children: /* @__PURE__ */ c.jsx(qt, { id: "role-audience", value: d.audience, onChange: (y) => f({ ...d, audience: y.target.value }), children: rb.map((y) => /* @__PURE__ */ c.jsx("option", { value: y, children: l.text(Nf(y)) }, y)) }) }),
        /* @__PURE__ */ c.jsx(Ye, { label: l.text("roleAssignmentMode"), htmlFor: "role-assignment", children: /* @__PURE__ */ c.jsx(qt, { id: "role-assignment", value: d.assignmentMode, onChange: (y) => f({ ...d, assignmentMode: y.target.value }), children: ob.map((y) => /* @__PURE__ */ c.jsx("option", { value: y, children: l.text(pb(y)) }, y)) }) }),
        /* @__PURE__ */ c.jsx(Ye, { label: l.text("roleRisk"), htmlFor: "role-risk", children: /* @__PURE__ */ c.jsx(qt, { id: "role-risk", value: d.riskLevel, onChange: (y) => f({ ...d, riskLevel: y.target.value }), children: sb.map((y) => /* @__PURE__ */ c.jsx("option", { value: y, children: l.text(Af(y)) }, y)) }) })
      ] }),
      /* @__PURE__ */ c.jsx(Ye, { label: l.text("businessReason"), htmlFor: "role-reason", children: /* @__PURE__ */ c.jsx(Mt, { id: "role-reason", maxLength: 512, value: d.businessReason, onChange: (y) => f({ ...d, businessReason: y.target.value }) }) })
    ] }),
    b ? /* @__PURE__ */ c.jsxs("div", { className: "pi-inline-error", role: "alert", children: [
      /* @__PURE__ */ c.jsx(an, { size: 16 }),
      b
    ] }) : null,
    /* @__PURE__ */ c.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ c.jsx(le, { type: "button", onClick: s, children: l.text("cancel") }),
      /* @__PURE__ */ c.jsx(le, { type: "submit", variant: "primary", disabled: g, children: g ? l.text("savingRole") : l.text("saveRole") })
    ] })
  ] });
}
function NE({ detail: n, client: l, host: s, i18n: o, mutable: d, onClose: f, onPublished: g }) {
  const [h, b] = v.useState([]), [x, C] = v.useState([]), [y, E] = v.useState([]), [j, D] = v.useState(n.schemaHash), [z, U] = v.useState(!0), [M, F] = v.useState(""), [G, te] = v.useState(""), [N, K] = v.useState(), [I, Y] = v.useState(), [ue, fe] = v.useState(!1), [ve, oe] = v.useState(), ze = d && s.hasCapability(Cn.publishPermissions), ke = d && s.hasCapability(Cn.publishFields), Ne = s.hasCapability(Cn.impact);
  v.useEffect(() => {
    const S = new AbortController();
    return Promise.all([l.catalog(o.locale, S.signal), l.grants(n.role.roleId, S.signal), l.fields(n.role.roleId, S.signal)]).then(([L, Z, ee]) => {
      b(L), C(Z.items), E(ee.items), D(Z.schemaHash);
    }).catch((L) => {
      S.signal.aborted || oe(ui(L));
    }).finally(() => {
      S.signal.aborted || U(!1);
    }), () => S.abort();
  }, [l, n.role.roleId, o.locale]);
  const P = v.useMemo(() => new Map(x.map((S) => [S.permissionKey, S.dataScope])), [x]), q = v.useMemo(() => {
    const S = M.trim().toLocaleLowerCase();
    return h.filter((L) => !S || `${L.label} ${L.description} ${L.key} ${L.moduleKey}`.toLocaleLowerCase().includes(S));
  }, [h, M]), X = () => ({ ...n.definition, permissions: x, fieldPermissions: y }), se = async () => {
    fe(!0), oe(void 0);
    try {
      K(await l.impact(n.role.roleId, X()));
    } catch (S) {
      oe(ui(S));
    } finally {
      fe(!1);
    }
  }, me = async () => {
    if (wa(G)) {
      fe(!0), oe(void 0);
      try {
        D(await l.publishGrants(n.role.roleId, x, G, j)), g();
      } catch (S) {
        oe(ui(S));
      } finally {
        fe(!1);
      }
    }
  }, Re = async () => {
    if (wa(G)) {
      fe(!0), oe(void 0);
      try {
        D(await l.publishFields(n.role.roleId, y, G, j)), g();
      } catch (S) {
        oe(ui(S));
      } finally {
        fe(!1);
      }
    }
  }, Le = (S, L, Z = "all") => {
    K(void 0), C((ee) => L ? [...ee.filter((pe) => pe.permissionKey !== S), { permissionKey: S, dataScope: Z }].sort((pe, xe) => pe.permissionKey.localeCompare(xe.permissionKey)) : ee.filter((pe) => pe.permissionKey !== S));
  }, bt = (S) => {
    E((L) => {
      const Z = [...L];
      return (I == null ? void 0 : I.index) === void 0 ? Z.push(S) : Z[I.index] = S, Z.sort((ee, pe) => `${ee.resource}.${ee.field}`.localeCompare(`${pe.resource}.${pe.field}`));
    }), Y(void 0), K(void 0);
  };
  return /* @__PURE__ */ c.jsxs("div", { className: "pi-role-policy", children: [
    d ? null : /* @__PURE__ */ c.jsxs("div", { className: "pi-role-readonly", children: [
      /* @__PURE__ */ c.jsx(ci, { size: 16 }),
      o.text("globalRoleReadOnly")
    ] }),
    /* @__PURE__ */ c.jsxs("div", { className: "pi-role-policy-meta", children: [
      /* @__PURE__ */ c.jsx("span", { children: "Schema Hash" }),
      /* @__PURE__ */ c.jsxs("code", { title: j, children: [
        j.slice(0, 16),
        "…"
      ] })
    ] }),
    z ? /* @__PURE__ */ c.jsx(Dr, { title: o.text("rolePolicyLoading") }) : /* @__PURE__ */ c.jsxs(c.Fragment, { children: [
      /* @__PURE__ */ c.jsxs("form", { className: "pi-search pi-role-search", onSubmit: (S) => S.preventDefault(), children: [
        /* @__PURE__ */ c.jsx(Ur, { size: 16 }),
        /* @__PURE__ */ c.jsx("input", { value: M, onChange: (S) => F(S.target.value), placeholder: o.text("capabilitySearchPlaceholder") })
      ] }),
      /* @__PURE__ */ c.jsxs("section", { className: "pi-policy-section", children: [
        /* @__PURE__ */ c.jsxs("header", { children: [
          /* @__PURE__ */ c.jsxs("div", { children: [
            /* @__PURE__ */ c.jsx("h3", { children: o.text("functionalPermissions") }),
            /* @__PURE__ */ c.jsx("p", { children: o.text("functionalPermissionsHelp") })
          ] }),
          /* @__PURE__ */ c.jsx("span", { children: o.text("selectedCapabilities", { count: x.length }) })
        ] }),
        /* @__PURE__ */ c.jsx("div", { className: "pi-permission-list", children: q.map((S) => {
          const L = P.get(S.key);
          return /* @__PURE__ */ c.jsxs("div", { className: L ? "pi-permission-row is-selected" : "pi-permission-row", children: [
            /* @__PURE__ */ c.jsxs("label", { children: [
              /* @__PURE__ */ c.jsx("input", { type: "checkbox", disabled: !ze, checked: !!L, onChange: (Z) => Le(S.key, Z.target.checked) }),
              /* @__PURE__ */ c.jsxs("span", { children: [
                /* @__PURE__ */ c.jsx("strong", { children: S.label }),
                /* @__PURE__ */ c.jsx("small", { children: S.description || `${S.resourceLabel} · ${S.actionLabel}` }),
                /* @__PURE__ */ c.jsx("code", { children: S.key })
              ] })
            ] }),
            /* @__PURE__ */ c.jsx(qt, { "aria-label": `${S.key} Data Scope`, disabled: !L || !ze, value: L ?? "all", onChange: (Z) => Le(S.key, !0, Z.target.value), children: ub.map((Z) => /* @__PURE__ */ c.jsx("option", { value: Z, children: o.text(DE(Z)) }, Z)) })
          ] }, S.key);
        }) })
      ] }),
      /* @__PURE__ */ c.jsxs("section", { className: "pi-policy-section", children: [
        /* @__PURE__ */ c.jsxs("header", { children: [
          /* @__PURE__ */ c.jsxs("div", { children: [
            /* @__PURE__ */ c.jsx("h3", { children: o.text("fieldPermissions") }),
            /* @__PURE__ */ c.jsx("p", { children: o.text("fieldPermissionsHelp") })
          ] }),
          /* @__PURE__ */ c.jsxs(le, { disabled: !ke, onClick: () => Y({ value: { resource: "", field: "", visible: !0, editable: !1, masked: !1 } }), children: [
            /* @__PURE__ */ c.jsx(Ys, { size: 15 }),
            o.text("addFieldRule")
          ] })
        ] }),
        /* @__PURE__ */ c.jsx("div", { className: "pi-field-rule-list", children: y.length ? y.map((S, L) => /* @__PURE__ */ c.jsxs("div", { children: [
          /* @__PURE__ */ c.jsxs("code", { children: [
            S.resource,
            ".",
            S.field
          ] }),
          /* @__PURE__ */ c.jsxs("span", { children: [
            S.visible ? o.text("fieldVisible") : o.text("fieldHidden"),
            " · ",
            S.editable ? o.text("fieldEditable") : o.text("fieldReadOnly"),
            S.masked ? ` · ${o.text("fieldMasked")}` : ""
          ] }),
          /* @__PURE__ */ c.jsx(le, { variant: "ghost", disabled: !ke, onClick: () => Y({ index: L, value: S }), children: /* @__PURE__ */ c.jsx(qf, { size: 14 }) }),
          /* @__PURE__ */ c.jsx(le, { variant: "ghost", disabled: !ke, onClick: () => {
            E((Z) => Z.filter((ee, pe) => pe !== L)), K(void 0);
          }, children: /* @__PURE__ */ c.jsx(Gf, { size: 14 }) })
        ] }, `${S.resource}.${S.field}`)) : /* @__PURE__ */ c.jsx("p", { children: o.text("noFieldRules") }) })
      ] })
    ] }),
    Ne ? /* @__PURE__ */ c.jsxs("section", { className: "pi-role-impact-preview", children: [
      /* @__PURE__ */ c.jsxs("header", { children: [
        /* @__PURE__ */ c.jsxs("div", { children: [
          /* @__PURE__ */ c.jsx("strong", { children: o.text("changeImpact") }),
          /* @__PURE__ */ c.jsx("span", { children: o.text("changeImpactHelp") })
        ] }),
        /* @__PURE__ */ c.jsxs(le, { disabled: z || ue, onClick: () => void se(), children: [
          /* @__PURE__ */ c.jsx(ci, { size: 16 }),
          o.text(N ? "refreshImpact" : "previewImpact")
        ] })
      ] }),
      N ? /* @__PURE__ */ c.jsxs("div", { className: "pi-impact-grid", children: [
        /* @__PURE__ */ c.jsx(qn, { label: o.text("affectedUsers"), value: String(N.affectedUserCount) }),
        /* @__PURE__ */ c.jsx(qn, { label: o.text("addedPermissions"), value: String(N.addedPermissions.length) }),
        /* @__PURE__ */ c.jsx(qn, { label: o.text("removedPermissions"), value: String(N.removedPermissions.length) }),
        /* @__PURE__ */ c.jsx(qn, { label: o.text("highRiskCapabilities"), value: String(N.highRiskCapabilities.length) })
      ] }) : null
    ] }) : null,
    /* @__PURE__ */ c.jsx(Ye, { label: o.text("businessReason"), htmlFor: "policy-reason", children: /* @__PURE__ */ c.jsx(Mt, { id: "policy-reason", maxLength: 512, value: G, onChange: (S) => te(S.target.value) }) }),
    ve ? /* @__PURE__ */ c.jsxs("div", { className: "pi-inline-error", role: "alert", children: [
      /* @__PURE__ */ c.jsx(an, { size: 16 }),
      Of(ve, o)
    ] }) : null,
    /* @__PURE__ */ c.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ c.jsx(le, { onClick: f, children: o.text("close") }),
      /* @__PURE__ */ c.jsx(le, { disabled: !ke || !wa(G) || ue, onClick: () => void Re(), children: o.text("publishFieldPermissions") }),
      /* @__PURE__ */ c.jsx(le, { variant: "primary", disabled: !ze || !wa(G) || ue, onClick: () => void me(), children: o.text("publishCapabilities") })
    ] }),
    /* @__PURE__ */ c.jsx(wn, { open: !!I, onOpenChange: (S) => {
      S || Y(void 0);
    }, children: I ? /* @__PURE__ */ c.jsx(zn, { title: I.index === void 0 ? o.text("addFieldRule") : o.text("editFieldRule"), closeLabel: o.text("close"), children: /* @__PURE__ */ c.jsx(AE, { initial: I.value, existing: y.filter((S, L) => L !== I.index), i18n: o, onCancel: () => Y(void 0), onSave: bt }) }) : null })
  ] });
}
function AE({ initial: n, existing: l, i18n: s, onCancel: o, onSave: d }) {
  const [f, g] = v.useState(n), h = l.some((x) => x.resource === f.resource.trim() && x.field === f.field.trim()), b = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(f.resource.trim()) && /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(f.field.trim()) && !h;
  return /* @__PURE__ */ c.jsxs("div", { className: "pi-form", children: [
    /* @__PURE__ */ c.jsx(Ye, { label: s.text("fieldResource"), htmlFor: "field-resource", children: /* @__PURE__ */ c.jsx(Mt, { id: "field-resource", className: "pi-code-input", maxLength: 128, value: f.resource, onChange: (x) => g({ ...f, resource: x.target.value }) }) }),
    /* @__PURE__ */ c.jsx(Ye, { label: s.text("fieldName"), htmlFor: "field-name", error: h ? s.text("duplicateFieldRule") : void 0, children: /* @__PURE__ */ c.jsx(Mt, { id: "field-name", className: "pi-code-input", maxLength: 128, value: f.field, onChange: (x) => g({ ...f, field: x.target.value }) }) }),
    /* @__PURE__ */ c.jsxs("div", { className: "pi-field-toggles", children: [
      /* @__PURE__ */ c.jsxs("label", { children: [
        /* @__PURE__ */ c.jsx("input", { type: "checkbox", checked: f.visible, onChange: (x) => g({ ...f, visible: x.target.checked, editable: x.target.checked ? f.editable : !1 }) }),
        s.text("fieldVisible")
      ] }),
      /* @__PURE__ */ c.jsxs("label", { children: [
        /* @__PURE__ */ c.jsx("input", { type: "checkbox", checked: f.editable, onChange: (x) => g({ ...f, editable: x.target.checked, visible: x.target.checked ? !0 : f.visible }) }),
        s.text("fieldEditable")
      ] }),
      /* @__PURE__ */ c.jsxs("label", { children: [
        /* @__PURE__ */ c.jsx("input", { type: "checkbox", checked: f.masked, onChange: (x) => g({ ...f, masked: x.target.checked }) }),
        s.text("fieldMasked")
      ] })
    ] }),
    /* @__PURE__ */ c.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ c.jsx(le, { onClick: o, children: s.text("cancel") }),
      /* @__PURE__ */ c.jsx(le, { variant: "primary", disabled: !b, onClick: () => d({ ...f, resource: f.resource.trim(), field: f.field.trim() }), children: s.text("saveFieldRule") })
    ] })
  ] });
}
function qn({ label: n, value: l, code: s = !1 }) {
  return /* @__PURE__ */ c.jsxs("div", { children: [
    /* @__PURE__ */ c.jsx("span", { children: n }),
    s ? /* @__PURE__ */ c.jsx("code", { children: l }) : /* @__PURE__ */ c.jsx("strong", { children: l })
  ] });
}
function Dr({ kind: n = "empty", title: l, body: s, action: o }) {
  return /* @__PURE__ */ c.jsxs("div", { className: `pi-state pi-state--${n}`, role: n === "error" ? "alert" : "status", children: [
    n === "error" ? /* @__PURE__ */ c.jsx(an, { size: 24 }) : /* @__PURE__ */ c.jsx(ci, { size: 26 }),
    /* @__PURE__ */ c.jsx("strong", { children: l }),
    s ? /* @__PURE__ */ c.jsx("p", { children: s }) : null,
    o
  ] });
}
function ui(n) {
  return n instanceof He ? n : new He(0, "network_error");
}
function wa(n) {
  const l = n.trim();
  return l.length >= 3 && l.length <= 512 && !/[<>\r\n]/.test(l);
}
function Of(n, l) {
  return n.status === 401 ? l.text("roleSessionExpired") : n.status === 403 ? l.text("rolesForbidden") : n.status === 404 ? l.text("roleNotFound") : n.status === 409 || n.status === 412 ? l.text("roleConflict") : l.text("genericRoleError");
}
function Nf(n) {
  return { user: "audienceUser", service: "audienceService", business_profile: "audienceBusiness", any: "audienceAny" }[n];
}
function pb(n) {
  return { manual: "assignmentManual", request_only: "assignmentRequest", system_managed: "assignmentSystem" }[n];
}
function Af(n) {
  return { normal: "riskNormal", elevated: "riskElevated", privileged: "riskPrivileged" }[n];
}
function DE(n) {
  return { all: "scopeAll", owner: "scopeOwner", org: "scopeOrg", org_child: "scopeOrgChild", target_org: "scopeTargetOrg" }[n];
}
const ME = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/, HE = /^[A-Za-z0-9_-]{43}$/, kE = /(?:PRIVATE[\s_-]*KEY|BEGIN[\s_-]|OPENSSH|PKCS\s*#?8)/i;
function UE(n) {
  return ME.test(n.trim());
}
function LE(n) {
  const l = n.trim();
  if (!l) return "required";
  if (kE.test(l) || l.includes("=") || /\s/.test(l)) return "private";
  if (!HE.test(l)) return "invalid";
  try {
    const s = l.replaceAll("-", "+").replaceAll("_", "/") + "=";
    if (atob(s).length !== 32) return "invalid";
  } catch {
    return "invalid";
  }
}
function gb(n) {
  const l = n.trim();
  return l.length >= 3 && l.length <= 512 && !/[\u0000\r\n<>&]/.test(l);
}
function BE(n, l = Date.now()) {
  if (!n) return;
  const s = new Date(n).getTime();
  return Number.isFinite(s) && s > l ? s : Number.NaN;
}
function mb(n) {
  return `${n}:${crypto.randomUUID()}`;
}
function VE({ host: n }) {
  const l = v.useMemo(() => Ws(n.locale), [n.locale]), s = v.useMemo(() => new T_(n), [n]), o = n.hasCapability($d.read), d = n.hasCapability($d.create), f = n.hasCapability($d.revoke), [g, h] = v.useState("loading"), [b, x] = v.useState(), [C, y] = v.useState([]), [E, j] = v.useState(), [D, z] = v.useState([void 0]), [U, M] = v.useState(0), [F, G] = v.useState(""), [te, N] = v.useState("all"), [K, I] = v.useState(), [Y, ue] = v.useState(!1), [fe, ve] = v.useState(), [oe, ze] = v.useState(), [ke, Ne] = v.useState(), P = v.useRef(0), q = v.useRef(null), X = v.useRef(null), se = v.useRef(null), me = v.useRef(null), Re = v.useCallback(async (Q) => {
    const re = ++P.current;
    if (h("loading"), x(void 0), y([]), j(void 0), !o) {
      h("denied");
      return;
    }
    try {
      const lt = await s.list(Q);
      if (P.current !== re) return;
      y(lt.items), j(lt.nextCursor), h("ready");
    } catch (lt) {
      if (P.current !== re) return;
      const ln = lt instanceof He ? lt : new He(0, "network_error");
      x(ln), h(ln.status === 403 ? "denied" : "error");
    }
  }, [s, o]);
  v.useEffect(() => {
    Re(D[U]);
  }, [D, Re, U]);
  const Le = v.useMemo(() => {
    const Q = F.trim().toLocaleLowerCase(l.locale);
    return C.filter((re) => {
      const lt = bb(re);
      return te !== "all" && lt !== te ? !1 : Q ? [re.applicationKey, re.keyId, re.subjectId, re.publicKeyThumbprint].some((ln) => ln.toLocaleLowerCase(l.locale).includes(Q)) : !0;
    });
  }, [l.locale, C, F, te]), bt = v.useCallback((Q) => {
    document.activeElement instanceof HTMLElement && (X.current = document.activeElement), ve(Q), ue(!0);
  }, []), S = (Q) => {
    ue(Q), Q || Rs(X.current, q.current);
  }, L = v.useCallback((Q, re) => {
    se.current = re, I(Q);
  }, []), Z = () => {
    I(void 0), Rs(se.current, q.current);
  }, ee = (Q) => {
    me.current = se.current, ze(Q), I(void 0);
  }, pe = () => {
    ze(void 0), Rs(me.current, q.current);
  }, xe = v.useCallback(() => {
    Ne(void 0), Re(D[U]);
  }, [D, Re, U]), Ee = v.useMemo(() => [
    rf("applicationKey", l.text("application")),
    rf("keyId", l.text("keyId")),
    rf("subjectId", l.text("subject")),
    {
      id: "status",
      header: l.text("status"),
      cell: ({ row: Q }) => /* @__PURE__ */ c.jsx(op, { item: Q.original, i18n: l })
    },
    {
      accessorKey: "publicKeyThumbprint",
      header: l.text("fingerprint"),
      cell: ({ getValue: Q }) => /* @__PURE__ */ c.jsx("code", { className: "pi-code pi-fingerprint", children: vb(String(Q())) })
    },
    {
      id: "expires",
      header: l.text("expires"),
      cell: ({ row: Q }) => /* @__PURE__ */ c.jsx("span", { className: "pi-date", children: Q.original.expiresAtMillis ? l.date(Q.original.expiresAtMillis) : l.text("never") })
    },
    {
      id: "actions",
      header: () => /* @__PURE__ */ c.jsx("span", { className: "pi-sr-only", children: l.text("actions") }),
      enableHiding: !1,
      cell: ({ row: Q }) => /* @__PURE__ */ c.jsx(
        le,
        {
          variant: "ghost",
          className: "pi-row-action",
          "aria-label": `${l.text("details")}: ${Q.original.keyId}`,
          onClick: (re) => {
            re.stopPropagation(), L(Q.original, re.currentTarget);
          },
          children: /* @__PURE__ */ c.jsx(Ks, { "aria-hidden": "true", size: 18 })
        }
      )
    }
  ], [l, L]), [ie, de] = v.useState({ subjectId: !1 }), dt = Gs({ data: Le, columns: Ee, state: { columnVisibility: ie }, onColumnVisibilityChange: de, getCoreRowModel: qs() }), Kt = C.filter(sp), $ = () => {
    E && (z((Q) => [...Q.slice(0, U + 1), E]), M((Q) => Q + 1), I(void 0));
  }, Ce = () => {
    U !== 0 && (M((Q) => Q - 1), I(void 0));
  };
  return /* @__PURE__ */ c.jsxs("main", { className: "pi-page", lang: l.locale, children: [
    /* @__PURE__ */ c.jsxs("header", { className: "pi-page-header", children: [
      /* @__PURE__ */ c.jsxs("div", { children: [
        /* @__PURE__ */ c.jsx("p", { className: "pi-eyebrow", children: "Praxis Identity" }),
        /* @__PURE__ */ c.jsx("h1", { children: l.text("pageTitle") }),
        /* @__PURE__ */ c.jsx("p", { className: "pi-page-description", children: l.text("pageDescription") })
      ] }),
      /* @__PURE__ */ c.jsxs(le, { ref: q, variant: "primary", disabled: !d || Kt.length === 0, onClick: () => bt(), title: d ? void 0 : l.text("permissionDeniedAction"), children: [
        /* @__PURE__ */ c.jsx(Fs, { "aria-hidden": "true", size: 17 }),
        l.text("rotateKey")
      ] })
    ] }),
    /* @__PURE__ */ c.jsxs("section", { className: "pi-authority", "aria-labelledby": "pi-authority-title", children: [
      /* @__PURE__ */ c.jsx(ci, { "aria-hidden": "true", size: 19 }),
      /* @__PURE__ */ c.jsxs("div", { children: [
        /* @__PURE__ */ c.jsx("h2", { id: "pi-authority-title", children: l.text("authorityTitle") }),
        /* @__PURE__ */ c.jsx("p", { children: l.text("authorityBody") })
      ] }),
      /* @__PURE__ */ c.jsxs("span", { className: "pi-read-only", children: [
        /* @__PURE__ */ c.jsx(Fy, { "aria-hidden": "true", size: 14 }),
        l.text("readOnly")
      ] })
    ] }),
    ke ? /* @__PURE__ */ c.jsxs("div", { className: "pi-notice pi-notice--success", role: "status", children: [
      /* @__PURE__ */ c.jsx(Vf, { "aria-hidden": "true", size: 18 }),
      /* @__PURE__ */ c.jsx("span", { children: ke }),
      /* @__PURE__ */ c.jsx("button", { onClick: () => Ne(void 0), "aria-label": l.text("close"), children: "×" })
    ] }) : null,
    /* @__PURE__ */ c.jsxs("section", { className: "pi-workspace", "aria-label": l.text("pageTitle"), children: [
      /* @__PURE__ */ c.jsxs("div", { className: "pi-toolbar", children: [
        /* @__PURE__ */ c.jsxs("label", { className: "pi-search", children: [
          /* @__PURE__ */ c.jsx("span", { className: "pi-sr-only", children: l.text("searchLabel") }),
          /* @__PURE__ */ c.jsx(Ur, { "aria-hidden": "true", size: 16 }),
          /* @__PURE__ */ c.jsx("input", { value: F, onChange: (Q) => G(Q.target.value), placeholder: l.text("searchPlaceholder") })
        ] }),
        /* @__PURE__ */ c.jsxs("label", { className: "pi-filter", children: [
          /* @__PURE__ */ c.jsx("span", { children: l.text("statusFilter") }),
          /* @__PURE__ */ c.jsxs(qt, { value: te, onChange: (Q) => N(Q.target.value), children: [
            /* @__PURE__ */ c.jsx("option", { value: "all", children: l.text("allStatuses") }),
            /* @__PURE__ */ c.jsx("option", { value: "active", children: l.text("active") }),
            /* @__PURE__ */ c.jsx("option", { value: "expired", children: l.text("expired") }),
            /* @__PURE__ */ c.jsx("option", { value: "revoked", children: l.text("revoked") })
          ] })
        ] }),
        /* @__PURE__ */ c.jsxs("details", { className: "pi-columns", children: [
          /* @__PURE__ */ c.jsxs("summary", { children: [
            /* @__PURE__ */ c.jsx(x_, { "aria-hidden": "true", size: 16 }),
            l.text("columns")
          ] }),
          /* @__PURE__ */ c.jsx("div", { className: "pi-columns-menu", children: dt.getAllLeafColumns().filter((Q) => Q.getCanHide()).map((Q) => /* @__PURE__ */ c.jsxs("label", { children: [
            /* @__PURE__ */ c.jsx("input", { type: "checkbox", checked: Q.getIsVisible(), onChange: Q.getToggleVisibilityHandler() }),
            FE(Q.id, l)
          ] }, Q.id)) })
        ] }),
        /* @__PURE__ */ c.jsxs("span", { className: "pi-current-page", children: [
          /* @__PURE__ */ c.jsx(Fy, { "aria-hidden": "true", size: 14 }),
          l.text("currentPageOnly")
        ] }),
        /* @__PURE__ */ c.jsxs(le, { variant: "ghost", onClick: xe, disabled: g === "loading", children: [
          /* @__PURE__ */ c.jsx($s, { "aria-hidden": "true", size: 16 }),
          l.text("refresh")
        ] })
      ] }),
      /* @__PURE__ */ c.jsxs("div", { className: "pi-table-region", "aria-live": "polite", "aria-busy": g === "loading", children: [
        g === "loading" ? /* @__PURE__ */ c.jsx(Nr, { kind: "loading", title: l.text("loading") }) : null,
        g === "denied" ? /* @__PURE__ */ c.jsx(Nr, { kind: "error", title: l.text("forbidden") }) : null,
        g === "error" ? /* @__PURE__ */ c.jsx(Nr, { kind: "error", title: yb(b, l), action: /* @__PURE__ */ c.jsx(le, { onClick: xe, children: l.text("retry") }) }) : null,
        g === "ready" && C.length === 0 ? /* @__PURE__ */ c.jsx(Nr, { kind: "empty", title: l.text("emptyTitle"), body: l.text("emptyBody") }) : null,
        g === "ready" && C.length > 0 && Le.length === 0 ? /* @__PURE__ */ c.jsx(Nr, { kind: "empty", title: l.text("noMatchesTitle"), body: l.text("noMatchesBody") }) : null,
        g === "ready" && Le.length > 0 ? /* @__PURE__ */ c.jsxs(c.Fragment, { children: [
          /* @__PURE__ */ c.jsxs("table", { className: "pi-table", children: [
            /* @__PURE__ */ c.jsx("thead", { children: dt.getHeaderGroups().map((Q) => /* @__PURE__ */ c.jsx("tr", { children: Q.headers.map((re) => /* @__PURE__ */ c.jsx("th", { children: re.isPlaceholder ? null : Ji(re.column.columnDef.header, re.getContext()) }, re.id)) }, Q.id)) }),
            /* @__PURE__ */ c.jsx("tbody", { children: dt.getRowModel().rows.map((Q) => /* @__PURE__ */ c.jsx("tr", { tabIndex: 0, onClick: (re) => L(Q.original, re.currentTarget), onKeyDown: (re) => {
              re.key === "Enter" && L(Q.original, re.currentTarget);
            }, children: Q.getVisibleCells().map((re) => /* @__PURE__ */ c.jsx("td", { children: Ji(re.column.columnDef.cell, re.getContext()) }, re.id)) }, `${Q.original.applicationKey}:${Q.original.keyId}`)) })
          ] }),
          /* @__PURE__ */ c.jsx("div", { className: "pi-mobile-list", children: Le.map((Q) => /* @__PURE__ */ c.jsx(KE, { item: Q, i18n: l, onOpen: (re) => L(Q, re) }, `${Q.applicationKey}:${Q.keyId}`)) })
        ] }) : null
      ] }),
      g === "ready" && C.length > 0 ? /* @__PURE__ */ c.jsxs("footer", { className: "pi-pagination", children: [
        /* @__PURE__ */ c.jsx("span", { children: l.text("visibleCount", { visible: Le.length, loaded: C.length }) }),
        /* @__PURE__ */ c.jsxs("div", { children: [
          /* @__PURE__ */ c.jsxs(le, { variant: "secondary", onClick: Ce, disabled: U === 0, children: [
            /* @__PURE__ */ c.jsx(Lf, { "aria-hidden": "true", size: 16 }),
            l.text("previousPage")
          ] }),
          /* @__PURE__ */ c.jsx("span", { children: l.text("pageNumber", { page: U + 1 }) }),
          /* @__PURE__ */ c.jsxs(le, { variant: "secondary", onClick: $, disabled: !E, children: [
            l.text("nextPage"),
            /* @__PURE__ */ c.jsx(Bf, { "aria-hidden": "true", size: 16 })
          ] })
        ] })
      ] }) : null
    ] }),
    /* @__PURE__ */ c.jsx(
      IE,
      {
        open: Y,
        onOpenChange: S,
        sources: Kt,
        preferred: fe,
        client: s,
        i18n: l,
        onCreated: (Q) => {
          ue(!1), ve(void 0), I(Q), Ne(l.text("rotateSuccess")), Re(D[U]);
        }
      }
    ),
    /* @__PURE__ */ c.jsx(
      qE,
      {
        item: K,
        open: !!K,
        onOpenChange: (Q) => {
          Q || Z();
        },
        onRotate: (Q) => {
          I(void 0), bt(Q);
        },
        onRevoke: ee,
        mayCreate: d,
        mayRevoke: f,
        i18n: l
      }
    ),
    /* @__PURE__ */ c.jsx(
      GE,
      {
        target: oe,
        onOpenChange: (Q) => {
          Q || pe();
        },
        client: s,
        i18n: l,
        onRevoked: () => {
          ze(void 0), Ne(l.text("revokeSuccess")), Rs(me.current, q.current), Re(D[U]);
        }
      }
    )
  ] });
}
function IE({ open: n, onOpenChange: l, sources: s, preferred: o, client: d, i18n: f, onCreated: g }) {
  const h = { sourceKeyId: "", newKeyId: "", publicKey: "", expiresAt: "", reason: "" }, [b, x] = v.useState(h), [C, y] = v.useState({}), [E, j] = v.useState(!1), [D, z] = v.useState(), [U, M] = v.useState("");
  v.useEffect(() => {
    if (!n) return;
    const N = o && s.some((K) => YE(K, o)) ? o : s[0];
    x({ ...h, sourceKeyId: N ? zs(N) : "" }), y({}), z(void 0), M(mb("rotate"));
  }, [n]);
  const F = s.find((N) => zs(N) === b.sourceKeyId), G = (N, K) => x((I) => ({ ...I, [N]: K })), te = async (N) => {
    N.preventDefault();
    const K = {};
    (!F || !sp(F)) && (K.sourceKeyId = f.text("sourceUnavailable")), b.newKeyId.trim() ? UE(b.newKeyId) ? F && b.newKeyId.trim() === F.keyId && (K.newKeyId = f.text("sameKeyId")) : K.newKeyId = f.text("invalidIdentifier") : K.newKeyId = f.text("fieldRequired");
    const I = LE(b.publicKey);
    I === "required" ? K.publicKey = f.text("fieldRequired") : I === "private" ? K.publicKey = f.text("privateKeyRejected") : I === "invalid" && (K.publicKey = f.text("invalidPublicKey"));
    const Y = BE(b.expiresAt);
    if (Number.isNaN(Y) && (K.expiresAt = f.text("invalidExpiry")), gb(b.reason) || (K.reason = f.text("invalidReason")), y(K), Object.keys(K).length || !F) return;
    j(!0), z(void 0);
    const ue = {
      applicationKey: F.applicationKey,
      sourceKeyId: F.keyId,
      keyId: b.newKeyId.trim(),
      publicKey: b.publicKey.trim(),
      reason: b.reason.trim(),
      idempotencyKey: U,
      ...Y === void 0 ? {} : { expiresAtMillis: Y }
    };
    try {
      g(await d.rotate(ue));
    } catch (fe) {
      z(fe instanceof He ? fe : new He(0, "network_error"));
    } finally {
      j(!1);
    }
  };
  return /* @__PURE__ */ c.jsx(wn, { open: n, onOpenChange: (N) => {
    E || l(N);
  }, children: /* @__PURE__ */ c.jsx(zn, { title: f.text("rotateTitle"), description: f.text("rotateDescription"), closeLabel: f.text("close"), children: /* @__PURE__ */ c.jsxs("form", { className: "pi-form", onSubmit: te, children: [
    D ? /* @__PURE__ */ c.jsx(hb, { failure: D, i18n: f }) : null,
    /* @__PURE__ */ c.jsx(Ye, { label: f.text("sourceKey"), help: f.text("sourceKeyHelp"), error: C.sourceKeyId, htmlFor: "pi-source-key", children: /* @__PURE__ */ c.jsx(qt, { id: "pi-source-key", value: b.sourceKeyId, onChange: (N) => G("sourceKeyId", N.target.value), "aria-invalid": !!C.sourceKeyId, children: s.map((N) => /* @__PURE__ */ c.jsxs("option", { value: zs(N), children: [
      N.applicationKey,
      " · ",
      N.keyId
    ] }, zs(N))) }) }),
    /* @__PURE__ */ c.jsx(Ye, { label: f.text("newKeyId"), help: f.text("newKeyIdHelp"), error: C.newKeyId, htmlFor: "pi-new-key-id", children: /* @__PURE__ */ c.jsx(Mt, { id: "pi-new-key-id", value: b.newKeyId, onChange: (N) => G("newKeyId", N.target.value), autoComplete: "off", spellCheck: !1, "aria-invalid": !!C.newKeyId }) }),
    /* @__PURE__ */ c.jsx(Ye, { label: f.text("publicKey"), help: f.text("publicKeyHelp"), error: C.publicKey, htmlFor: "pi-public-key", children: /* @__PURE__ */ c.jsx(Ls, { id: "pi-public-key", className: "pi-code-input", value: b.publicKey, onChange: (N) => G("publicKey", N.target.value), autoComplete: "off", spellCheck: !1, rows: 3, "aria-invalid": !!C.publicKey }) }),
    /* @__PURE__ */ c.jsx(Ye, { label: f.text("optionalExpiry"), error: C.expiresAt, htmlFor: "pi-expiry", children: /* @__PURE__ */ c.jsx(Mt, { id: "pi-expiry", type: "datetime-local", value: b.expiresAt, onChange: (N) => G("expiresAt", N.target.value), "aria-invalid": !!C.expiresAt }) }),
    /* @__PURE__ */ c.jsx(Ye, { label: f.text("operationReason"), error: C.reason, htmlFor: "pi-rotate-reason", children: /* @__PURE__ */ c.jsx(Ls, { id: "pi-rotate-reason", value: b.reason, onChange: (N) => G("reason", N.target.value), placeholder: f.text("rotateReasonPlaceholder"), rows: 3, maxLength: 512, "aria-invalid": !!C.reason }) }),
    /* @__PURE__ */ c.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ c.jsx(le, { type: "button", onClick: () => l(!1), disabled: E, children: f.text("cancel") }),
      /* @__PURE__ */ c.jsx(le, { type: "submit", variant: "primary", disabled: E, children: E ? f.text("registering") : f.text("registerKey") })
    ] })
  ] }) }) });
}
function qE({ item: n, open: l, onOpenChange: s, onRotate: o, onRevoke: d, mayCreate: f, mayRevoke: g, i18n: h }) {
  return n ? /* @__PURE__ */ c.jsx(wn, { open: l, onOpenChange: s, children: /* @__PURE__ */ c.jsxs(zn, { kind: "drawer", title: h.text("details"), description: `${n.applicationKey} · ${n.keyId}`, closeLabel: h.text("close"), children: [
    /* @__PURE__ */ c.jsxs("div", { className: "pi-drawer-body", children: [
      /* @__PURE__ */ c.jsx(op, { item: n, i18n: h }),
      /* @__PURE__ */ c.jsx(Xi, { label: h.text("application"), value: n.applicationKey, code: !0 }),
      /* @__PURE__ */ c.jsx(Xi, { label: h.text("keyId"), value: n.keyId, code: !0 }),
      /* @__PURE__ */ c.jsx(Xi, { label: h.text("subject"), value: n.subjectId, code: !0 }),
      /* @__PURE__ */ c.jsx(Xi, { label: h.text("fingerprint"), value: n.publicKeyThumbprint, code: !0 }),
      /* @__PURE__ */ c.jsx(Xi, { label: h.text("authorizationRevision"), value: n.authorizationRevision, code: !0 }),
      /* @__PURE__ */ c.jsx(Xi, { label: h.text("created"), value: h.date(n.createdAtMillis) }),
      /* @__PURE__ */ c.jsx(Xi, { label: h.text("updated"), value: h.date(n.updatedAtMillis) }),
      /* @__PURE__ */ c.jsx(Xi, { label: h.text("expires"), value: n.expiresAtMillis ? h.date(n.expiresAtMillis) : h.text("never") }),
      /* @__PURE__ */ c.jsxs("div", { className: "pi-permissions", children: [
        /* @__PURE__ */ c.jsx("h3", { children: h.text("permissions") }),
        n.permissions.map((b, x) => /* @__PURE__ */ c.jsxs("div", { className: "pi-permission", children: [
          /* @__PURE__ */ c.jsx("span", { children: h.text("permissionAudience") }),
          /* @__PURE__ */ c.jsx("code", { children: b.audience }),
          /* @__PURE__ */ c.jsx("span", { children: h.text("permissionGrant") }),
          /* @__PURE__ */ c.jsxs("code", { children: [
            b.grant.resource,
            ":",
            b.grant.action
          ] })
        ] }, `${b.audience}:${b.grant.resource}:${b.grant.action}:${x}`))
      ] })
    ] }),
    /* @__PURE__ */ c.jsxs("div", { className: "pi-drawer-actions", children: [
      /* @__PURE__ */ c.jsx(le, { disabled: !f || !sp(n), onClick: () => o(n), children: h.text("rotateFrom") }),
      /* @__PURE__ */ c.jsx(le, { variant: "danger", disabled: !g || n.status !== "active", onClick: () => d(n), children: h.text("revoke") })
    ] })
  ] }) }) : null;
}
function GE({ target: n, onOpenChange: l, client: s, i18n: o, onRevoked: d }) {
  const [f, g] = v.useState(""), [h, b] = v.useState(""), [x, C] = v.useState(), [y, E] = v.useState(!1), [j, D] = v.useState("");
  if (v.useEffect(() => {
    n && (g(""), b(""), C(void 0), D(mb("revoke")));
  }, [n]), !n) return null;
  const z = async (U) => {
    if (U.preventDefault(), !gb(f)) {
      b(o.text("invalidReason"));
      return;
    }
    b(""), C(void 0), E(!0);
    const M = {
      applicationKey: n.applicationKey,
      keyId: n.keyId,
      reason: f.trim(),
      idempotencyKey: j,
      expectedRevision: n.revision
    };
    try {
      await s.revoke(M), d();
    } catch (F) {
      C(F instanceof He ? F : new He(0, "network_error"));
    } finally {
      E(!1);
    }
  };
  return /* @__PURE__ */ c.jsx(Br, { open: !!n, onOpenChange: (U) => {
    y || l(U);
  }, children: /* @__PURE__ */ c.jsxs(Ir, { title: o.text("revokeTitle"), description: o.text("revokeDescription"), children: [
    /* @__PURE__ */ c.jsxs("div", { className: "pi-impact-key", children: [
      /* @__PURE__ */ c.jsx("code", { children: n.applicationKey }),
      /* @__PURE__ */ c.jsx("span", { children: "/" }),
      /* @__PURE__ */ c.jsx("code", { children: n.keyId }),
      /* @__PURE__ */ c.jsx("small", { children: n.publicKeyThumbprint })
    ] }),
    /* @__PURE__ */ c.jsxs("form", { className: "pi-form", onSubmit: z, children: [
      x ? /* @__PURE__ */ c.jsx(hb, { failure: x, i18n: o }) : null,
      /* @__PURE__ */ c.jsx(Ye, { label: o.text("operationReason"), error: h, htmlFor: "pi-revoke-reason", children: /* @__PURE__ */ c.jsx(Ls, { id: "pi-revoke-reason", value: f, onChange: (U) => g(U.target.value), placeholder: o.text("revokeReasonPlaceholder"), rows: 3, maxLength: 512, "aria-invalid": !!h }) }),
      /* @__PURE__ */ c.jsxs("div", { className: "pi-dialog-actions", children: [
        /* @__PURE__ */ c.jsx(Vr, { asChild: !0, children: /* @__PURE__ */ c.jsx(le, { type: "button", disabled: y, children: o.text("cancel") }) }),
        /* @__PURE__ */ c.jsx(le, { type: "submit", variant: "danger", disabled: y, children: y ? o.text("revoking") : o.text("confirmRevoke") })
      ] })
    ] })
  ] }) });
}
function hb({ failure: n, i18n: l }) {
  return /* @__PURE__ */ c.jsxs("div", { className: "pi-inline-error", role: "alert", children: [
    /* @__PURE__ */ c.jsx(an, { "aria-hidden": "true", size: 17 }),
    yb(n, l)
  ] });
}
function yb(n, l) {
  return n ? n.status === 401 ? l.text("sessionExpired") : n.status === 403 ? l.text("forbidden") : n.status === 404 ? l.text("notFound") : n.status === 409 ? l.text("conflict") : l.text("genericError") : l.text("genericError");
}
function Nr({ kind: n, title: l, body: s, action: o }) {
  return /* @__PURE__ */ c.jsxs("div", { className: `pi-state pi-state--${n}`, children: [
    n === "loading" ? /* @__PURE__ */ c.jsx("span", { className: "pi-spinner", "aria-hidden": "true" }) : n === "error" ? /* @__PURE__ */ c.jsx(an, { "aria-hidden": "true", size: 22 }) : /* @__PURE__ */ c.jsx(Fs, { "aria-hidden": "true", size: 22 }),
    /* @__PURE__ */ c.jsx("strong", { children: l }),
    s ? /* @__PURE__ */ c.jsx("p", { children: s }) : null,
    o
  ] });
}
function op({ item: n, i18n: l }) {
  const s = bb(n);
  return /* @__PURE__ */ c.jsx(zl, { tone: s === "active" ? "success" : s === "expired" ? "warning" : "danger", children: l.text(s) });
}
function Xi({ label: n, value: l, code: s = !1 }) {
  return /* @__PURE__ */ c.jsxs("div", { className: "pi-definition", children: [
    /* @__PURE__ */ c.jsx("span", { className: "pi-definition-label", children: n }),
    /* @__PURE__ */ c.jsx("span", { className: s ? "pi-code" : void 0, children: l })
  ] });
}
function KE({ item: n, i18n: l, onOpen: s }) {
  return /* @__PURE__ */ c.jsxs("button", { className: "pi-mobile-card", onClick: (o) => s(o.currentTarget), children: [
    /* @__PURE__ */ c.jsxs("span", { children: [
      /* @__PURE__ */ c.jsx("code", { children: n.applicationKey }),
      /* @__PURE__ */ c.jsx(op, { item: n, i18n: l })
    ] }),
    /* @__PURE__ */ c.jsx("strong", { children: n.keyId }),
    /* @__PURE__ */ c.jsxs("small", { children: [
      l.text("fingerprint"),
      ": ",
      vb(n.publicKeyThumbprint)
    ] })
  ] });
}
function rf(n, l) {
  return { accessorKey: n, header: l, cell: ({ getValue: s }) => /* @__PURE__ */ c.jsx("code", { className: "pi-code", children: String(s()) }) };
}
function FE(n, l) {
  const s = {
    applicationKey: "application",
    keyId: "keyId",
    subjectId: "subject",
    status: "status",
    publicKeyThumbprint: "fingerprint",
    expires: "expires"
  };
  return s[n] ? l.text(s[n]) : n;
}
function vb(n) {
  return n.length <= 18 ? n : `${n.slice(0, 9)}…${n.slice(-7)}`;
}
function bb(n) {
  return n.status === "revoked" ? "revoked" : n.expiresAtMillis !== void 0 && n.expiresAtMillis <= Date.now() ? "expired" : "active";
}
function sp(n) {
  return n.status === "active" && (n.expiresAtMillis === void 0 || n.expiresAtMillis > Date.now());
}
function zs(n) {
  return `${n.applicationKey}\0${n.keyId}`;
}
function YE(n, l) {
  return n.applicationKey === l.applicationKey && n.keyId === l.keyId;
}
function Rs(n, l) {
  setTimeout(() => {
    const s = n != null && n.isConnected ? n : l != null && l.isConnected ? l : void 0;
    s == null || s.focus();
  }, 0);
}
const Df = "praxis-identity-module-v0.5.0";
let of = 0;
function $E(n, l) {
  return tu(n, l, /* @__PURE__ */ c.jsx(VE, { host: l }));
}
function XE(n, l) {
  return tu(n, l, /* @__PURE__ */ c.jsx(rE, { host: l }));
}
function PE(n, l) {
  return tu(n, l, /* @__PURE__ */ c.jsx(W2, { host: l }));
}
function ZE(n, l) {
  return tu(n, l, /* @__PURE__ */ c.jsx(jE, { host: l }));
}
function tu(n, l, s) {
  if (!(n instanceof HTMLElement)) throw new TypeError("Praxis Identity mount container is invalid");
  w_(l), QE(), of += 1;
  const o = z1.createRoot(n);
  o.render(s);
  let d = !0;
  return {
    unmount() {
      var f;
      d && (d = !1, o.unmount(), of -= 1, of === 0 && ((f = document.querySelector(`style[data-praxis-module="${Df}"]`)) == null || f.remove()));
    }
  };
}
function QE() {
  if (document.querySelector(`style[data-praxis-module="${Df}"]`)) return;
  const n = document.createElement("style");
  n.dataset.praxisModule = Df, n.textContent = R1, document.head.append(n);
}
var Rv;
(Rv = window.__PRAXIS_CONSOLE_SOURCE_MODULE_REGISTRY_V1__) == null || Rv.register({
  moduleKey: "praxis-identity",
  ownerService: "praxis-identity",
  version: "0.5.0",
  exports: { mountPraxisIdentityModule: $E, mountPraxisIdentityOrganizationsModule: XE, mountPraxisIdentityMembersModule: PE, mountPraxisIdentityRolesModule: ZE }
});
export {
  PE as mountPraxisIdentityMembersModule,
  $E as mountPraxisIdentityModule,
  XE as mountPraxisIdentityOrganizationsModule,
  ZE as mountPraxisIdentityRolesModule
};
