function P1(n, l) {
  for (var r = 0; r < l.length; r++) {
    const s = l[r];
    if (typeof s != "string" && !Array.isArray(s)) {
      for (const d in s)
        if (d !== "default" && !(d in n)) {
          const f = Object.getOwnPropertyDescriptor(s, d);
          f && Object.defineProperty(n, d, f.get ? f : {
            enumerable: !0,
            get: () => s[d]
          });
        }
    }
  }
  return Object.freeze(Object.defineProperty(n, Symbol.toStringTag, { value: "Module" }));
}
function X1(n) {
  return n && n.__esModule && Object.prototype.hasOwnProperty.call(n, "default") ? n.default : n;
}
var mf = { exports: {} }, to = {};
/**
 * @license React
 * react-jsx-runtime.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var fv;
function Z1() {
  if (fv) return to;
  fv = 1;
  var n = Symbol.for("react.transitional.element"), l = Symbol.for("react.fragment");
  function r(s, d, f) {
    var g = null;
    if (f !== void 0 && (g = "" + f), d.key !== void 0 && (g = "" + d.key), "key" in d) {
      f = {};
      for (var h in d)
        h !== "key" && (f[h] = d[h]);
    } else f = d;
    return d = f.ref, {
      $$typeof: n,
      type: s,
      key: g,
      ref: d !== void 0 ? d : null,
      props: f
    };
  }
  return to.Fragment = l, to.jsx = r, to.jsxs = r, to;
}
var pv;
function Q1() {
  return pv || (pv = 1, mf.exports = Z1()), mf.exports;
}
var u = Q1(), hf = { exports: {} }, no = {}, yf = { exports: {} }, vf = {};
/**
 * @license React
 * scheduler.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var gv;
function J1() {
  return gv || (gv = 1, (function(n) {
    function l(Q, q) {
      var Z = Q.length;
      Q.push(q);
      e: for (; 0 < Z; ) {
        var se = Z - 1 >>> 1, me = Q[se];
        if (0 < d(me, q))
          Q[se] = q, Q[Z] = me, Z = se;
        else break e;
      }
    }
    function r(Q) {
      return Q.length === 0 ? null : Q[0];
    }
    function s(Q) {
      if (Q.length === 0) return null;
      var q = Q[0], Z = Q.pop();
      if (Z !== q) {
        Q[0] = Z;
        e: for (var se = 0, me = Q.length, Ae = me >>> 1; se < Ae; ) {
          var He = 2 * (se + 1) - 1, st = Q[He], b = He + 1, I = Q[b];
          if (0 > d(st, Z))
            b < me && 0 > d(I, st) ? (Q[se] = I, Q[b] = Z, se = b) : (Q[se] = st, Q[He] = Z, se = He);
          else if (b < me && 0 > d(I, Z))
            Q[se] = I, Q[b] = Z, se = b;
          else break e;
        }
      }
      return q;
    }
    function d(Q, q) {
      var Z = Q.sortIndex - q.sortIndex;
      return Z !== 0 ? Z : Q.id - q.id;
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
    var x = [], S = [], _ = 1, v = null, j = 3, E = !1, O = !1, R = !1, k = !1, A = typeof setTimeout == "function" ? setTimeout : null, Y = typeof clearTimeout == "function" ? clearTimeout : null, U = typeof setImmediate < "u" ? setImmediate : null;
    function ee(Q) {
      for (var q = r(S); q !== null; ) {
        if (q.callback === null) s(S);
        else if (q.startTime <= Q)
          s(S), q.sortIndex = q.expirationTime, l(x, q);
        else break;
        q = r(S);
      }
    }
    function z(Q) {
      if (R = !1, ee(Q), !O)
        if (r(x) !== null)
          O = !0, V || (V = !0, ue());
        else {
          var q = r(S);
          q !== null && Oe(z, q.startTime - Q);
        }
    }
    var V = !1, B = -1, K = 5, le = -1;
    function de() {
      return k ? !0 : !(n.unstable_now() - le < K);
    }
    function ye() {
      if (k = !1, V) {
        var Q = n.unstable_now();
        le = Q;
        var q = !0;
        try {
          e: {
            O = !1, R && (R = !1, Y(B), B = -1), E = !0;
            var Z = j;
            try {
              t: {
                for (ee(Q), v = r(x); v !== null && !(v.expirationTime > Q && de()); ) {
                  var se = v.callback;
                  if (typeof se == "function") {
                    v.callback = null, j = v.priorityLevel;
                    var me = se(
                      v.expirationTime <= Q
                    );
                    if (Q = n.unstable_now(), typeof me == "function") {
                      v.callback = me, ee(Q), q = !0;
                      break t;
                    }
                    v === r(x) && s(x), ee(Q);
                  } else s(x);
                  v = r(x);
                }
                if (v !== null) q = !0;
                else {
                  var Ae = r(S);
                  Ae !== null && Oe(
                    z,
                    Ae.startTime - Q
                  ), q = !1;
                }
              }
              break e;
            } finally {
              v = null, j = Z, E = !1;
            }
            q = void 0;
          }
        } finally {
          q ? ue() : V = !1;
        }
      }
    }
    var ue;
    if (typeof U == "function")
      ue = function() {
        U(ye);
      };
    else if (typeof MessageChannel < "u") {
      var Ee = new MessageChannel(), De = Ee.port2;
      Ee.port1.onmessage = ye, ue = function() {
        De.postMessage(null);
      };
    } else
      ue = function() {
        A(ye, 0);
      };
    function Oe(Q, q) {
      B = A(function() {
        Q(n.unstable_now());
      }, q);
    }
    n.unstable_IdlePriority = 5, n.unstable_ImmediatePriority = 1, n.unstable_LowPriority = 4, n.unstable_NormalPriority = 3, n.unstable_Profiling = null, n.unstable_UserBlockingPriority = 2, n.unstable_cancelCallback = function(Q) {
      Q.callback = null;
    }, n.unstable_forceFrameRate = function(Q) {
      0 > Q || 125 < Q ? console.error(
        "forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"
      ) : K = 0 < Q ? Math.floor(1e3 / Q) : 5;
    }, n.unstable_getCurrentPriorityLevel = function() {
      return j;
    }, n.unstable_next = function(Q) {
      switch (j) {
        case 1:
        case 2:
        case 3:
          var q = 3;
          break;
        default:
          q = j;
      }
      var Z = j;
      j = q;
      try {
        return Q();
      } finally {
        j = Z;
      }
    }, n.unstable_requestPaint = function() {
      k = !0;
    }, n.unstable_runWithPriority = function(Q, q) {
      switch (Q) {
        case 1:
        case 2:
        case 3:
        case 4:
        case 5:
          break;
        default:
          Q = 3;
      }
      var Z = j;
      j = Q;
      try {
        return q();
      } finally {
        j = Z;
      }
    }, n.unstable_scheduleCallback = function(Q, q, Z) {
      var se = n.unstable_now();
      switch (typeof Z == "object" && Z !== null ? (Z = Z.delay, Z = typeof Z == "number" && 0 < Z ? se + Z : se) : Z = se, Q) {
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
      return me = Z + me, Q = {
        id: _++,
        callback: q,
        priorityLevel: Q,
        startTime: Z,
        expirationTime: me,
        sortIndex: -1
      }, Z > se ? (Q.sortIndex = Z, l(S, Q), r(x) === null && Q === r(S) && (R ? (Y(B), B = -1) : R = !0, Oe(z, Z - se))) : (Q.sortIndex = me, l(x, Q), O || E || (O = !0, V || (V = !0, ue()))), Q;
    }, n.unstable_shouldYield = de, n.unstable_wrapCallback = function(Q) {
      var q = j;
      return function() {
        var Z = j;
        j = q;
        try {
          return Q.apply(this, arguments);
        } finally {
          j = Z;
        }
      };
    };
  })(vf)), vf;
}
var mv;
function W1() {
  return mv || (mv = 1, yf.exports = J1()), yf.exports;
}
var xf = { exports: {} }, be = {};
/**
 * @license React
 * react.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var hv;
function e_() {
  if (hv) return be;
  hv = 1;
  var n = Symbol.for("react.transitional.element"), l = Symbol.for("react.portal"), r = Symbol.for("react.fragment"), s = Symbol.for("react.strict_mode"), d = Symbol.for("react.profiler"), f = Symbol.for("react.consumer"), g = Symbol.for("react.context"), h = Symbol.for("react.forward_ref"), x = Symbol.for("react.suspense"), S = Symbol.for("react.memo"), _ = Symbol.for("react.lazy"), v = Symbol.for("react.activity"), j = Symbol.for("react.view_transition"), E = Symbol.iterator;
  function O(b) {
    return b === null || typeof b != "object" ? null : (b = E && b[E] || b["@@iterator"], typeof b == "function" ? b : null);
  }
  var R = {
    isMounted: function() {
      return !1;
    },
    enqueueForceUpdate: function() {
    },
    enqueueReplaceState: function() {
    },
    enqueueSetState: function() {
    }
  }, k = Object.assign, A = {};
  function Y(b, I, P) {
    this.props = b, this.context = I, this.refs = A, this.updater = P || R;
  }
  Y.prototype.isReactComponent = {}, Y.prototype.setState = function(b, I) {
    if (typeof b != "object" && typeof b != "function" && b != null)
      throw Error(
        "takes an object of state variables to update or a function which returns an object of state variables."
      );
    this.updater.enqueueSetState(this, b, I, "setState");
  }, Y.prototype.forceUpdate = function(b) {
    this.updater.enqueueForceUpdate(this, b, "forceUpdate");
  };
  function U() {
  }
  U.prototype = Y.prototype;
  function ee(b, I, P) {
    this.props = b, this.context = I, this.refs = A, this.updater = P || R;
  }
  var z = ee.prototype = new U();
  z.constructor = ee, k(z, Y.prototype), z.isPureReactComponent = !0;
  var V = Array.isArray;
  function B() {
  }
  var K = { H: null, A: null, T: null, S: null }, le = Object.prototype.hasOwnProperty;
  function de(b, I, P) {
    var ae = P.ref;
    return {
      $$typeof: n,
      type: b,
      key: I,
      ref: ae !== void 0 ? ae : null,
      props: P
    };
  }
  function ye(b, I) {
    return de(b.type, I, b.props);
  }
  function ue(b) {
    return typeof b == "object" && b !== null && b.$$typeof === n;
  }
  function Ee(b) {
    var I = { "=": "=0", ":": "=2" };
    return "$" + b.replace(/[=:]/g, function(P) {
      return I[P];
    });
  }
  var De = /\/+/g;
  function Oe(b, I) {
    return typeof b == "object" && b !== null && b.key != null ? Ee("" + b.key) : I.toString(36);
  }
  function Q(b) {
    switch (b.status) {
      case "fulfilled":
        return b.value;
      case "rejected":
        throw b.reason;
      default:
        switch (typeof b.status == "string" ? b.then(B, B) : (b.status = "pending", b.then(
          function(I) {
            b.status === "pending" && (b.status = "fulfilled", b.value = I);
          },
          function(I) {
            b.status === "pending" && (b.status = "rejected", b.reason = I);
          }
        )), b.status) {
          case "fulfilled":
            return b.value;
          case "rejected":
            throw b.reason;
        }
    }
    throw b;
  }
  function q(b, I, P, ae, ge) {
    var Se = typeof b;
    (Se === "undefined" || Se === "boolean") && (b = null);
    var Ce = !1;
    if (b === null) Ce = !0;
    else
      switch (Se) {
        case "bigint":
        case "string":
        case "number":
          Ce = !0;
          break;
        case "object":
          switch (b.$$typeof) {
            case n:
            case l:
              Ce = !0;
              break;
            case _:
              return Ce = b._init, q(
                Ce(b._payload),
                I,
                P,
                ae,
                ge
              );
          }
      }
    if (Ce)
      return ge = ge(b), Ce = ae === "" ? "." + Oe(b, 0) : ae, V(ge) ? (P = "", Ce != null && (P = Ce.replace(De, "$&/") + "/"), q(ge, I, P, "", function(it) {
        return it;
      })) : ge != null && (ue(ge) && (ge = ye(
        ge,
        P + (ge.key == null || b && b.key === ge.key ? "" : ("" + ge.key).replace(
          De,
          "$&/"
        ) + "/") + Ce
      )), I.push(ge)), 1;
    Ce = 0;
    var re = ae === "" ? "." : ae + ":";
    if (V(b))
      for (var fe = 0; fe < b.length; fe++)
        ae = b[fe], Se = re + Oe(ae, fe), Ce += q(
          ae,
          I,
          P,
          Se,
          ge
        );
    else if (fe = O(b), typeof fe == "function")
      for (b = fe.call(b), fe = 0; !(ae = b.next()).done; )
        ae = ae.value, Se = re + Oe(ae, fe++), Ce += q(
          ae,
          I,
          P,
          Se,
          ge
        );
    else if (Se === "object") {
      if (typeof b.then == "function")
        return q(
          Q(b),
          I,
          P,
          ae,
          ge
        );
      throw I = String(b), Error(
        "Objects are not valid as a React child (found: " + (I === "[object Object]" ? "object with keys {" + Object.keys(b).join(", ") + "}" : I) + "). If you meant to render a collection of children, use an array instead."
      );
    }
    return Ce;
  }
  function Z(b, I, P) {
    if (b == null) return b;
    var ae = [], ge = 0;
    return q(b, ae, "", "", function(Se) {
      return I.call(P, Se, ge++);
    }), ae;
  }
  function se(b) {
    if (b._status === -1) {
      var I = b._result, P = I();
      P.then(
        function(ae) {
          (b._status === 0 || b._status === -1) && (b._status = 1, b._result = ae, P.status === void 0 && (P.status = "fulfilled", P.value = ae));
        },
        function(ae) {
          (b._status === 0 || b._status === -1) && (b._status = 2, b._result = ae, P.status === void 0 && (P.status = "rejected", P.reason = ae));
        }
      ), b._status === -1 && (b._status = 0, b._result = P);
    }
    if (b._status === 1) return b._result.default;
    throw b._result;
  }
  var me = typeof reportError == "function" ? reportError : function(b) {
    if (typeof window == "object" && typeof window.ErrorEvent == "function") {
      var I = new window.ErrorEvent("error", {
        bubbles: !0,
        cancelable: !0,
        message: typeof b == "object" && b !== null && typeof b.message == "string" ? String(b.message) : String(b),
        error: b
      });
      if (!window.dispatchEvent(I)) return;
    } else if (typeof process == "object" && typeof process.emit == "function") {
      process.emit("uncaughtException", b);
      return;
    }
    console.error(b);
  };
  function Ae(b) {
    var I = K.T, P = {};
    P.types = I !== null ? I.types : null, K.T = P;
    try {
      var ae = b(), ge = K.S;
      ge !== null && ge(P, ae), typeof ae == "object" && ae !== null && typeof ae.then == "function" && ae.then(B, me);
    } catch (Se) {
      me(Se);
    } finally {
      I !== null && P.types !== null && (I.types = P.types), K.T = I;
    }
  }
  function He(b) {
    var I = K.T;
    if (I !== null) {
      var P = I.types;
      P === null ? I.types = [b] : P.indexOf(b) === -1 && P.push(b);
    } else Ae(He.bind(null, b));
  }
  var st = {
    map: Z,
    forEach: function(b, I, P) {
      Z(
        b,
        function() {
          I.apply(this, arguments);
        },
        P
      );
    },
    count: function(b) {
      var I = 0;
      return Z(b, function() {
        I++;
      }), I;
    },
    toArray: function(b) {
      return Z(b, function(I) {
        return I;
      }) || [];
    },
    only: function(b) {
      if (!ue(b))
        throw Error(
          "React.Children.only expected to receive a single React element child."
        );
      return b;
    }
  };
  return be.Activity = v, be.Children = st, be.Component = Y, be.Fragment = r, be.Profiler = d, be.PureComponent = ee, be.StrictMode = s, be.Suspense = x, be.ViewTransition = j, be.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = K, be.__COMPILER_RUNTIME = {
    __proto__: null,
    c: function(b) {
      return K.H.useMemoCache(b);
    }
  }, be.addTransitionType = He, be.cache = function(b) {
    return function() {
      return b.apply(null, arguments);
    };
  }, be.cacheSignal = function() {
    return null;
  }, be.cloneElement = function(b, I, P) {
    if (b == null)
      throw Error(
        "The argument must be a React element, but you passed " + b + "."
      );
    var ae = k({}, b.props), ge = b.key;
    if (I != null)
      for (Se in I.key !== void 0 && (ge = "" + I.key), I)
        !le.call(I, Se) || Se === "key" || Se === "__self" || Se === "__source" || Se === "ref" && I.ref === void 0 || (ae[Se] = I[Se]);
    var Se = arguments.length - 2;
    if (Se === 1) ae.children = P;
    else if (1 < Se) {
      for (var Ce = Array(Se), re = 0; re < Se; re++)
        Ce[re] = arguments[re + 2];
      ae.children = Ce;
    }
    return de(b.type, ge, ae);
  }, be.createContext = function(b) {
    return b = {
      $$typeof: g,
      _currentValue: b,
      _currentValue2: b,
      _threadCount: 0,
      Provider: null,
      Consumer: null
    }, b.Provider = b, b.Consumer = {
      $$typeof: f,
      _context: b
    }, b;
  }, be.createElement = function(b, I, P) {
    var ae, ge = {}, Se = null;
    if (I != null)
      for (ae in I.key !== void 0 && (Se = "" + I.key), I)
        le.call(I, ae) && ae !== "key" && ae !== "__self" && ae !== "__source" && (ge[ae] = I[ae]);
    var Ce = arguments.length - 2;
    if (Ce === 1) ge.children = P;
    else if (1 < Ce) {
      for (var re = Array(Ce), fe = 0; fe < Ce; fe++)
        re[fe] = arguments[fe + 2];
      ge.children = re;
    }
    if (b && b.defaultProps)
      for (ae in Ce = b.defaultProps, Ce)
        ge[ae] === void 0 && (ge[ae] = Ce[ae]);
    return de(b, Se, ge);
  }, be.createRef = function() {
    return { current: null };
  }, be.forwardRef = function(b) {
    return { $$typeof: h, render: b };
  }, be.isValidElement = ue, be.lazy = function(b) {
    return {
      $$typeof: _,
      _payload: { _status: -1, _result: b },
      _init: se
    };
  }, be.memo = function(b, I) {
    return {
      $$typeof: S,
      type: b,
      compare: I === void 0 ? null : I
    };
  }, be.startTransition = Ae, be.unstable_useCacheRefresh = function() {
    return K.H.useCacheRefresh();
  }, be.use = function(b) {
    return K.H.use(b);
  }, be.useActionState = function(b, I, P) {
    return K.H.useActionState(b, I, P);
  }, be.useCallback = function(b, I) {
    return K.H.useCallback(b, I);
  }, be.useContext = function(b) {
    return K.H.useContext(b);
  }, be.useDebugValue = function() {
  }, be.useDeferredValue = function(b, I) {
    return K.H.useDeferredValue(b, I);
  }, be.useEffect = function(b, I) {
    return K.H.useEffect(b, I);
  }, be.useEffectEvent = function(b) {
    return K.H.useEffectEvent(b);
  }, be.useId = function() {
    return K.H.useId();
  }, be.useImperativeHandle = function(b, I, P) {
    return K.H.useImperativeHandle(b, I, P);
  }, be.useInsertionEffect = function(b, I) {
    return K.H.useInsertionEffect(b, I);
  }, be.useLayoutEffect = function(b, I) {
    return K.H.useLayoutEffect(b, I);
  }, be.useMemo = function(b, I) {
    return K.H.useMemo(b, I);
  }, be.useOptimistic = function(b, I) {
    return K.H.useOptimistic(b, I);
  }, be.useReducer = function(b, I, P) {
    return K.H.useReducer(b, I, P);
  }, be.useRef = function(b) {
    return K.H.useRef(b);
  }, be.useState = function(b) {
    return K.H.useState(b);
  }, be.useSyncExternalStore = function(b, I, P) {
    return K.H.useSyncExternalStore(
      b,
      I,
      P
    );
  }, be.useTransition = function() {
    return K.H.useTransition();
  }, be.version = "19.3.1", be;
}
var yv;
function Sp() {
  return yv || (yv = 1, xf.exports = e_()), xf.exports;
}
var bf = { exports: {} }, Ot = {};
/**
 * @license React
 * react-dom.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var vv;
function t_() {
  if (vv) return Ot;
  vv = 1;
  var n = Sp();
  function l(_) {
    var v = "https://react.dev/errors/" + _;
    if (1 < arguments.length) {
      v += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var j = 2; j < arguments.length; j++)
        v += "&args[]=" + encodeURIComponent(arguments[j]);
    }
    return "Minified React error #" + _ + "; visit " + v + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function r() {
  }
  var s = {
    d: {
      f: r,
      r: function() {
        throw Error(l(522));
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
  function h(_, v, j) {
    var E = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
    return {
      $$typeof: d,
      key: E == null ? null : E === g ? g : "" + E,
      children: _,
      containerInfo: v,
      implementation: j
    };
  }
  var x = n.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  function S(_, v) {
    if (_ === "font") return "";
    if (typeof v == "string")
      return v === "use-credentials" ? v : "";
  }
  return Ot.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = s, Ot.browser = function(_) {
    return { $$typeof: f, _reason: _ };
  }, Ot.createPortal = function(_, v) {
    var j = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
    if (!v || v.nodeType !== 1 && v.nodeType !== 9 && v.nodeType !== 11)
      throw Error(l(299));
    return h(_, v, null, j);
  }, Ot.flushSync = function(_) {
    var v = x.T, j = s.p;
    try {
      if (x.T = null, s.p = 2, _) return _();
    } finally {
      x.T = v, s.p = j, s.d.f();
    }
  }, Ot.preconnect = function(_, v) {
    typeof _ == "string" && (v ? (v = v.crossOrigin, v = typeof v == "string" ? v === "use-credentials" ? v : "" : void 0) : v = null, s.d.C(_, v));
  }, Ot.prefetchDNS = function(_) {
    typeof _ == "string" && s.d.D(_);
  }, Ot.preinit = function(_, v) {
    if (typeof _ == "string" && v && typeof v.as == "string") {
      var j = v.as, E = S(j, v.crossOrigin), O = typeof v.integrity == "string" ? v.integrity : void 0, R = typeof v.fetchPriority == "string" ? v.fetchPriority : void 0;
      j === "style" ? s.d.S(
        _,
        typeof v.precedence == "string" ? v.precedence : void 0,
        {
          crossOrigin: E,
          integrity: O,
          fetchPriority: R
        }
      ) : j === "script" && s.d.X(_, {
        crossOrigin: E,
        integrity: O,
        fetchPriority: R,
        nonce: typeof v.nonce == "string" ? v.nonce : void 0
      });
    }
  }, Ot.preinitModule = function(_, v) {
    if (typeof _ == "string")
      if (typeof v == "object" && v !== null) {
        if (v.as == null || v.as === "script") {
          var j = S(
            v.as,
            v.crossOrigin
          );
          s.d.M(_, {
            crossOrigin: j,
            integrity: typeof v.integrity == "string" ? v.integrity : void 0,
            nonce: typeof v.nonce == "string" ? v.nonce : void 0,
            fetchPriority: typeof v.fetchPriority == "string" ? v.fetchPriority : void 0
          });
        }
      } else v == null && s.d.M(_);
  }, Ot.preload = function(_, v) {
    if (typeof _ == "string" && typeof v == "object" && v !== null && typeof v.as == "string") {
      var j = v.as, E = S(j, v.crossOrigin);
      s.d.L(_, j, {
        crossOrigin: E,
        integrity: typeof v.integrity == "string" ? v.integrity : void 0,
        nonce: typeof v.nonce == "string" ? v.nonce : void 0,
        type: typeof v.type == "string" ? v.type : void 0,
        fetchPriority: typeof v.fetchPriority == "string" ? v.fetchPriority : void 0,
        referrerPolicy: typeof v.referrerPolicy == "string" ? v.referrerPolicy : void 0,
        imageSrcSet: typeof v.imageSrcSet == "string" ? v.imageSrcSet : void 0,
        imageSizes: typeof v.imageSizes == "string" ? v.imageSizes : void 0,
        media: typeof v.media == "string" ? v.media : void 0
      });
    }
  }, Ot.preloadModule = function(_, v) {
    if (typeof _ == "string")
      if (v) {
        var j = S(v.as, v.crossOrigin);
        s.d.m(_, {
          as: typeof v.as == "string" && v.as !== "script" ? v.as : void 0,
          crossOrigin: j,
          integrity: typeof v.integrity == "string" ? v.integrity : void 0,
          nonce: typeof v.nonce == "string" ? v.nonce : void 0,
          fetchPriority: typeof v.fetchPriority == "string" ? v.fetchPriority : void 0
        });
      } else s.d.m(_);
  }, Ot.requestFormReset = function(_) {
    s.d.r(_);
  }, Ot.unstable_batchedUpdates = function(_, v) {
    return _(v);
  }, Ot.useFormState = function(_, v, j) {
    return x.H.useFormState(_, v, j);
  }, Ot.useFormStatus = function() {
    return x.H.useHostTransitionStatus();
  }, Ot.version = "19.3.1", Ot;
}
var xv;
function dx() {
  if (xv) return bf.exports;
  xv = 1;
  function n() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n);
      } catch (l) {
        console.error(l);
      }
  }
  return n(), bf.exports = t_(), bf.exports;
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
var bv;
function n_() {
  if (bv) return no;
  bv = 1;
  var n = W1(), l = Sp(), r = dx();
  function s(e) {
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
  function x(e) {
    if (f(e) !== e)
      throw Error(s(188));
  }
  function S(e) {
    var t = e.alternate;
    if (!t) {
      if (t = f(e), t === null) throw Error(s(188));
      return t !== e ? null : e;
    }
    for (var i = e, a = t; ; ) {
      var o = i.return;
      if (o === null) break;
      var c = o.alternate;
      if (c === null) {
        if (a = o.return, a !== null) {
          i = a;
          continue;
        }
        break;
      }
      if (o.child === c.child) {
        for (c = o.child; c; ) {
          if (c === i) return x(o), e;
          if (c === a) return x(o), t;
          c = c.sibling;
        }
        throw Error(s(188));
      }
      if (i.return !== a.return) i = o, a = c;
      else {
        for (var p = !1, m = o.child; m; ) {
          if (m === i) {
            p = !0, i = o, a = c;
            break;
          }
          if (m === a) {
            p = !0, a = o, i = c;
            break;
          }
          m = m.sibling;
        }
        if (!p) {
          for (m = c.child; m; ) {
            if (m === i) {
              p = !0, i = c, a = o;
              break;
            }
            if (m === a) {
              p = !0, a = c, i = o;
              break;
            }
            m = m.sibling;
          }
          if (!p) throw Error(s(189));
        }
      }
      if (i.alternate !== a) throw Error(s(190));
    }
    if (i.tag !== 3) throw Error(s(188));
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
  function v(e, t, i, a, o, c) {
    for (; e !== null; ) {
      if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && i(e, a, o, c) || (e.tag !== 22 || e.memoizedState === null) && (t || e.tag !== 5 && e.tag !== 27) && v(
        e.child,
        t,
        i,
        a,
        o,
        c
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
  function O(e) {
    var t = [null, null], i = j(e);
    return i === null || R(
      t,
      e,
      i.child,
      { foundSelf: !1 }
    ), t;
  }
  function R(e, t, i, a) {
    for (; i !== null; ) {
      if (i === t) a.foundSelf = !0;
      else if (i.tag === 5 || i.tag === 27 || i.tag === 6) {
        if (a.foundSelf) return e[1] = i, !0;
        e[0] = i;
      } else if ((i.tag !== 22 || i.memoizedState === null) && R(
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
  function k(e) {
    switch (e.tag) {
      case 5:
      case 27:
      case 6:
        return e.stateNode;
      case 3:
        return e.stateNode.containerInfo;
      default:
        throw Error(s(559));
    }
  }
  var A = null, Y = null;
  function U(e, t, i) {
    return e === i ? !0 : e === t ? (A = e, !0) : !1;
  }
  function ee(e, t, i) {
    return e === i ? (Y = e, !1) : e === t ? (Y !== null && (A = e), !0) : !1;
  }
  function z(e) {
    if (e === null) return null;
    do
      e = e === null ? null : e.return;
    while (e && e.tag !== 5 && e.tag !== 27 && e.tag !== 3);
    return e || null;
  }
  function V(e, t, i) {
    for (var a = 0, o = e; o; o = i(o)) a++;
    o = 0;
    for (var c = t; c; c = i(c)) o++;
    for (; 0 < a - o; ) e = i(e), a--;
    for (; 0 < o - a; ) t = i(t), o--;
    for (; a--; ) {
      if (e === t || t !== null && e === t.alternate)
        return e;
      e = i(e), t = i(t);
    }
    return null;
  }
  var B = Object.assign, K = Symbol.for("react.element"), le = Symbol.for("react.transitional.element"), de = Symbol.for("react.portal"), ye = Symbol.for("react.fragment"), ue = Symbol.for("react.strict_mode"), Ee = Symbol.for("react.profiler"), De = Symbol.for("react.consumer"), Oe = Symbol.for("react.context"), Q = Symbol.for("react.forward_ref"), q = Symbol.for("react.suspense"), Z = Symbol.for("react.suspense_list"), se = Symbol.for("react.memo"), me = Symbol.for("react.lazy"), Ae = Symbol.for("react.activity"), He = Symbol.for("react.legacy_hidden"), st = Symbol.for("react.memo_cache_sentinel"), b = Symbol.for("react.view_transition"), I = Symbol.for("react.recoverable"), P = Symbol.iterator;
  function ae(e) {
    return e === null || typeof e != "object" ? null : (e = P && e[P] || e["@@iterator"], typeof e == "function" ? e : null);
  }
  var ge = Symbol.for("react.client.reference");
  function Se(e) {
    if (e == null) return null;
    if (typeof e == "function")
      return e.$$typeof === ge ? null : e.displayName || e.name || null;
    if (typeof e == "string") return e;
    switch (e) {
      case ye:
        return "Fragment";
      case Ee:
        return "Profiler";
      case ue:
        return "StrictMode";
      case q:
        return "Suspense";
      case Z:
        return "SuspenseList";
      case Ae:
        return "Activity";
      case b:
        return "ViewTransition";
    }
    if (typeof e == "object")
      switch (e.$$typeof) {
        case de:
          return "Portal";
        case Oe:
          return e.displayName || "Context";
        case De:
          return (e._context.displayName || "Context") + ".Consumer";
        case Q:
          var t = e.render;
          return e = e.displayName, e || (e = t.displayName || t.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
        case se:
          return t = e.displayName || null, t !== null ? t : Se(e.type) || "Memo";
        case me:
          t = e._payload, e = e._init;
          try {
            return Se(e(t));
          } catch {
          }
      }
    return null;
  }
  var Ce = Array.isArray, re = l.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, fe = r.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, it = {
    pending: !1,
    data: null,
    method: null,
    action: null
  }, It = [], X = -1;
  function _e(e) {
    return { current: e };
  }
  function J(e) {
    0 > X || (e.current = It[X], It[X] = null, X--);
  }
  function ne(e, t) {
    X++, It[X] = e.current, e.current = t;
  }
  var Qe = _e(null), Mt = _e(null), Bt = _e(null), Bn = _e(null);
  function zn(e, t) {
    switch (ne(Bt, t), ne(Mt, e), ne(Qe, null), t.nodeType) {
      case 9:
      case 11:
        e = (e = t.documentElement) && (e = e.namespaceURI) ? Sy(e) : 0;
        break;
      default:
        if (e = t.tagName, t = t.namespaceURI)
          t = Sy(t), e = _y(t, e);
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
    J(Qe), ne(Qe, e);
  }
  function W() {
    J(Qe), J(Mt), J(Bt);
  }
  function Re(e) {
    var t = e.memoizedState;
    t !== null && (Ll._currentValue = t.memoizedState, ne(Bn, e)), t = Qe.current;
    var i = _y(t, e.type);
    t !== i && (ne(Mt, e), ne(Qe, i));
  }
  function dt(e) {
    Mt.current === e && (J(Qe), J(Mt)), Bn.current === e && (J(Bn), Ll._currentValue = it);
  }
  var en, Pa;
  function pn(e) {
    if (en === void 0)
      try {
        throw Error();
      } catch (i) {
        var t = i.stack.trim().match(/\n( *(at )?)/);
        en = t && t[1] || "", Pa = -1 < i.stack.indexOf(`
    at`) ? " (<anonymous>)" : -1 < i.stack.indexOf("@") ? "@unknown:0:0" : "";
      }
    return `
` + en + e + Pa;
  }
  var nr = !1;
  function Xa(e, t) {
    if (!e || nr) return "";
    nr = !0;
    var i = Error.prepareStackTrace;
    Error.prepareStackTrace = void 0;
    try {
      var a = {
        DetermineComponentFrameRoot: function() {
          try {
            if (t) {
              var F = function() {
                throw Error();
              };
              if (Object.defineProperty(F.prototype, "props", {
                set: function() {
                  throw Error();
                }
              }), typeof Reflect == "object" && Reflect.construct) {
                try {
                  Reflect.construct(F, []);
                } catch (ie) {
                  var T = ie;
                }
                Reflect.construct(e, [], F);
              } else {
                try {
                  F.call();
                } catch (ie) {
                  T = ie;
                }
                F = !1;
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
                  }), F = !0, new e();
                } finally {
                  F && (H !== void 0 ? Object.defineProperty(e.prototype, "props", H) : delete e.prototype.props);
                }
              }
            } else {
              try {
                throw Error();
              } catch (ie) {
                T = ie;
              }
              (F = e()) && typeof F.catch == "function" && F.catch(function() {
              });
            }
          } catch (ie) {
            if (ie && T && typeof ie.stack == "string")
              return [ie.stack, T.stack];
          }
          return [null, null];
        }
      };
      a.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
      var o = Object.getOwnPropertyDescriptor(
        a.DetermineComponentFrameRoot,
        "name"
      );
      o && o.configurable && Object.defineProperty(
        a.DetermineComponentFrameRoot,
        "name",
        { value: "DetermineComponentFrameRoot" }
      );
      var c = a.DetermineComponentFrameRoot(), p = c[0], m = c[1];
      if (p && m) {
        var C = p.split(`
`), D = m.split(`
`);
        for (o = a = 0; a < C.length && !C[a].includes("DetermineComponentFrameRoot"); )
          a++;
        for (; o < D.length && !D[o].includes(
          "DetermineComponentFrameRoot"
        ); )
          o++;
        if (a === C.length || o === D.length)
          for (a = C.length - 1, o = D.length - 1; 1 <= a && 0 <= o && C[a] !== D[o]; )
            o--;
        for (; 1 <= a && 0 <= o; a--, o--)
          if (C[a] !== D[o]) {
            if (a !== 1 || o !== 1)
              do
                if (a--, o--, 0 > o || C[a] !== D[o]) {
                  var L = `
` + C[a].replace(" at new ", " at ");
                  return e.displayName && L.includes("<anonymous>") && (L = L.replace("<anonymous>", e.displayName)), L;
                }
              while (1 <= a && 0 <= o);
            break;
          }
      }
    } finally {
      nr = !1, Error.prepareStackTrace = i;
    }
    return (i = e ? e.displayName || e.name : "") ? pn(i) : "";
  }
  function ir(e, t) {
    switch (e.tag) {
      case 26:
      case 27:
      case 5:
        return pn(e.type);
      case 16:
        return pn("Lazy");
      case 13:
        return e.child !== t && t !== null ? pn("Suspense Fallback") : pn("Suspense");
      case 19:
        return pn("SuspenseList");
      case 0:
      case 15:
        return Xa(e.type, !1);
      case 11:
        return Xa(e.type.render, !1);
      case 1:
        return Xa(e.type, !0);
      case 31:
        return pn("Activity");
      case 30:
        return pn("ViewTransition");
      default:
        return "";
    }
  }
  function ar(e) {
    try {
      var t = "", i = null;
      do
        t += ir(e, i), i = e, e = e.return;
      while (e);
      return t;
    } catch (a) {
      return `
Error generating stack: ` + a.message + `
` + a.stack;
    }
  }
  var lr = Object.prototype.hasOwnProperty, fa = n.unstable_scheduleCallback, rr = n.unstable_cancelCallback, Ic = n.unstable_shouldYield, pa = n.unstable_requestPaint, $ = n.unstable_now, Ie = n.unstable_getCurrentPriorityLevel, gn = n.unstable_ImmediatePriority, ga = n.unstable_UserBlockingPriority, Za = n.unstable_NormalPriority, or = n.unstable_LowPriority, Qa = n.unstable_IdlePriority, Bc = n.log, Ro = n.unstable_setDisableYieldValue, sr = null, tn = null;
  function Ti(e) {
    if (typeof Bc == "function" && Ro(e), tn && typeof tn.setStrictMode == "function")
      try {
        tn.setStrictMode(sr, e);
      } catch {
      }
  }
  var nn = Math.clz32 ? Math.clz32 : o0, l0 = Math.log, r0 = Math.LN2;
  function o0(e) {
    return e >>>= 0, e === 0 ? 32 : 31 - (l0(e) / r0 | 0) | 0;
  }
  var Eo = 256, Ao = 262144, zo = 4194304;
  function ma(e) {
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
  function To(e, t, i) {
    var a = e.pendingLanes;
    if (a === 0) return 0;
    var o = 0, c = e.suspendedLanes, p = e.pingedLanes;
    e = e.warmLanes;
    var m = a & 134217727;
    return m !== 0 ? (a = m & ~c, a !== 0 ? o = ma(a) : (p &= m, p !== 0 ? o = ma(p) : i || (i = m & ~e, i !== 0 && (o = ma(i))))) : (m = a & ~c, m !== 0 ? o = ma(m) : p !== 0 ? o = ma(p) : i || (i = a & ~e, i !== 0 && (o = ma(i)))), o === 0 ? 0 : t !== 0 && t !== o && (t & c) === 0 && (c = o & -o, i = t & -t, c >= i || c === 32 && (i & 4194048) !== 0) ? t : o;
  }
  function cr(e, t) {
    return (e.pendingLanes & ~(e.suspendedLanes & ~e.pingedLanes) & t) === 0;
  }
  function Yp(e, t) {
    (t & 8) !== 0 && (t |= t & 32);
    var i = e.entangledLanes;
    if (i !== 0)
      for (e = e.entanglements, i &= t; 0 < i; ) {
        var a = 31 - nn(i), o = 1 << a;
        t |= e[a], i &= ~o;
      }
    return t;
  }
  function s0(e, t) {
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
  function Pp() {
    var e = zo;
    return zo <<= 1, (zo & 62914560) === 0 && (zo = 4194304), e;
  }
  function Vc(e) {
    for (var t = [], i = 0; 31 > i; i++) t.push(e);
    return t;
  }
  function ur(e, t) {
    e.pendingLanes |= t, t !== 268435456 && (e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0);
  }
  function c0(e, t, i, a, o, c) {
    var p = e.pendingLanes;
    e.pendingLanes = i, e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0, e.expiredLanes &= i, e.entangledLanes &= i, e.errorRecoveryDisabledLanes &= i, e.shellSuspendCounter = 0;
    var m = e.entanglements, C = e.expirationTimes, D = e.hiddenUpdates;
    for (i = p & ~i; 0 < i; ) {
      var L = 31 - nn(i), F = 1 << L;
      m[L] = 0, C[L] = -1;
      var T = D[L];
      if (T !== null)
        for (D[L] = null, L = 0; L < T.length; L++) {
          var H = T[L];
          H !== null && (H.lane &= -536870913);
        }
      i &= ~F;
    }
    a !== 0 && Xp(e, a, 0), c !== 0 && o === 0 && e.tag !== 0 && (e.suspendedLanes |= c & ~(p & ~t));
  }
  function Xp(e, t, i) {
    e.pendingLanes |= t, e.suspendedLanes &= ~t;
    var a = 31 - nn(t);
    e.entangledLanes |= t, e.entanglements[a] = e.entanglements[a] | 1073741824 | i & 261930;
  }
  function Zp(e, t) {
    var i = e.entangledLanes |= t;
    for (e = e.entanglements; i; ) {
      var a = 31 - nn(i), o = 1 << a;
      o & t | e[a] & t && (e[a] |= t), i &= ~o;
    }
  }
  function Qp(e, t) {
    var i = t & -t;
    return i = (i & 42) !== 0 ? 1 : qc(i), (i & (e.suspendedLanes | t)) !== 0 ? 0 : i;
  }
  function qc(e) {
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
  function Gc(e) {
    return e &= -e, 2 < e ? 8 < e ? (e & 134217727) !== 0 ? 32 : 268435456 : 8 : 2;
  }
  function Jp() {
    var e = fe.p;
    return e !== 0 ? e : (e = window.event, e === void 0 ? 32 : lv(e.type));
  }
  function Wp(e, t) {
    var i = fe.p;
    try {
      return fe.p = e, t();
    } finally {
      fe.p = i;
    }
  }
  var ri = Math.random().toString(36).slice(2), Et = "__reactFiber$" + ri, $t = "__reactProps$" + ri, Ja = "__reactContainer$" + ri, eg = "__reactEvents$" + ri, u0 = "__reactListeners$" + ri, d0 = "__reactHandles$" + ri, tg = "__reactResources$" + ri, dr = "__reactMarker$" + ri, No = "__reactLoad$" + ri;
  function Do(e) {
    delete e[Et], delete e[$t], delete e[u0], delete e[d0];
  }
  function ha(e) {
    var t;
    if (t = e[Et]) return t;
    for (var i = e.parentNode; i; ) {
      if (t = i[Ja] || i[Et]) {
        if (i = t.alternate, t.child !== null || i !== null && i.child !== null)
          for (e = Iy(e); e !== null; ) {
            if (i = e[Et]) return i;
            e = Iy(e);
          }
        return t;
      }
      e = i, i = e.parentNode;
    }
    return null;
  }
  function Wa(e) {
    if (e = e[Et] || e[Ja]) {
      var t = e.tag;
      if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3)
        return e;
    }
    return null;
  }
  function fr(e) {
    var t = e.tag;
    if (t === 5 || t === 26 || t === 27 || t === 6) return e.stateNode;
    throw Error(s(33));
  }
  function el(e) {
    var t = e[tg];
    return t || (t = e[tg] = { hoistableStyles: /* @__PURE__ */ new Map(), hoistableScripts: /* @__PURE__ */ new Map() }), t;
  }
  function bt(e) {
    e[dr] = !0;
  }
  function ng(e) {
    e[No] = void 0;
  }
  var ig = /* @__PURE__ */ new Set(), ag = {};
  function ya(e, t) {
    tl(e, t), tl(e + "Capture", t);
  }
  function tl(e, t) {
    for (ag[e] = t, e = 0; e < t.length; e++)
      ig.add(t[e]);
  }
  var f0 = RegExp(
    "^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"
  ), lg = {}, rg = {};
  function p0(e) {
    return lr.call(rg, e) ? !0 : lr.call(lg, e) ? !1 : f0.test(e) ? rg[e] = !0 : (lg[e] = !0, !1);
  }
  var qe = !1;
  function og() {
    var e = qe;
    return qe = !1, e;
  }
  function Oo(e, t, i) {
    if (p0(t))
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
  function Mo(e, t, i) {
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
  function oi(e, t, i, a) {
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
  function sg(e) {
    var t = e.type;
    return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
  }
  function g0(e, t, i) {
    var a = Object.getOwnPropertyDescriptor(
      e.constructor.prototype,
      t
    );
    if (!e.hasOwnProperty(t) && typeof a < "u" && typeof a.get == "function" && typeof a.set == "function") {
      var o = a.get, c = a.set;
      return Object.defineProperty(e, t, {
        configurable: !0,
        get: function() {
          return o.call(this);
        },
        set: function(p) {
          i = "" + p, c.call(this, p);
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
  function Fc(e) {
    if (!e._valueTracker) {
      var t = sg(e) ? "checked" : "value";
      e._valueTracker = g0(
        e,
        t,
        "" + e[t]
      );
    }
  }
  function cg(e) {
    if (!e) return !1;
    var t = e._valueTracker;
    if (!t) return !0;
    var i = t.getValue(), a = "";
    return e && (a = sg(e) ? e.checked ? "true" : "false" : e.value), e = a, e !== i ? (t.setValue(e), !0) : !1;
  }
  var m0 = /[\n"\\]/g;
  function mn(e) {
    return e.replace(
      m0,
      function(t) {
        return "\\" + t.charCodeAt(0).toString(16) + " ";
      }
    );
  }
  function Kc(e, t, i, a, o, c, p, m) {
    e.name = "", p != null && typeof p != "function" && typeof p != "symbol" && typeof p != "boolean" ? e.type = p : e.removeAttribute("type"), t != null ? p === "number" ? (t === 0 && e.value === "" || e.value != t) && (e.value = "" + an(t)) : e.value !== "" + an(t) && (e.value = "" + an(t)) : p !== "submit" && p !== "reset" || e.removeAttribute("value"), t != null ? p === "number" && e.value == t ? $c(e, an(e.value)) : $c(e, an(t)) : i != null ? $c(e, an(i)) : a != null && e.removeAttribute("value"), o == null && c != null && (e.defaultChecked = !!c), o != null && (e.checked = o && typeof o != "function" && typeof o != "symbol"), m != null && typeof m != "function" && typeof m != "symbol" && typeof m != "boolean" ? e.name = "" + an(m) : e.removeAttribute("name");
  }
  function ug(e, t, i, a, o, c, p, m) {
    if (c != null && typeof c != "function" && typeof c != "symbol" && typeof c != "boolean" && (e.type = c), t != null || i != null) {
      if (!(c !== "submit" && c !== "reset" || t != null)) {
        Fc(e);
        return;
      }
      i = i != null ? "" + an(i) : "", t = t != null ? "" + an(t) : i, m || t === e.value || (e.value = t), e.defaultValue = t;
    }
    a = a ?? o, a = typeof a != "function" && typeof a != "symbol" && !!a, e.checked = m ? e.checked : !!a, e.defaultChecked = !!a, p != null && typeof p != "function" && typeof p != "symbol" && typeof p != "boolean" && (e.name = p), Fc(e);
  }
  function $c(e, t) {
    e.defaultValue !== "" + t && (e.defaultValue = "" + t);
  }
  function nl(e, t, i, a) {
    if (e = e.options, t) {
      t = {};
      for (var o = 0; o < i.length; o++)
        t["$" + i[o]] = !0;
      for (i = 0; i < e.length; i++)
        o = t.hasOwnProperty("$" + e[i].value), e[i].selected !== o && (e[i].selected = o), o && a && (e[i].defaultSelected = !0);
    } else {
      for (i = "" + an(i), t = null, o = 0; o < e.length; o++) {
        if (e[o].value === i) {
          e[o].selected = !0, a && (e[o].defaultSelected = !0);
          return;
        }
        t !== null || e[o].disabled || (t = e[o]);
      }
      t !== null && (t.selected = !0);
    }
  }
  function dg(e, t, i) {
    if (t != null && (t = "" + an(t), t !== e.value && (e.value = t), i == null)) {
      e.defaultValue !== t && (e.defaultValue = t);
      return;
    }
    e.defaultValue = i != null ? "" + an(i) : "";
  }
  function fg(e, t, i, a) {
    if (t == null) {
      if (a != null) {
        if (i != null) throw Error(s(92));
        if (Ce(a)) {
          if (1 < a.length) throw Error(s(93));
          a = a[0];
        }
        i = a;
      }
      i == null && (i = ""), t = i;
    }
    i = an(t), e.defaultValue = i, a = e.textContent, a === i && a !== "" && a !== null && (e.value = a), Fc(e);
  }
  function il(e, t) {
    if (t) {
      var i = e.firstChild;
      if (i && i === e.lastChild && i.nodeType === 3) {
        i.nodeValue = t;
        return;
      }
    }
    e.textContent = t;
  }
  var h0 = new Set(
    "animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(
      " "
    )
  );
  function pg(e, t, i) {
    var a = t.indexOf("--") === 0;
    i == null || typeof i == "boolean" || i === "" ? a ? e.setProperty(t, "") : t === "float" ? e.cssFloat = "" : e[t] = "" : a ? e.setProperty(t, i) : typeof i != "number" || i === 0 || h0.has(t) ? t === "float" ? e.cssFloat = i : e[t] = ("" + i).trim() : e[t] = i + "px";
  }
  function gg(e, t, i) {
    if (t != null && typeof t != "object")
      throw Error(s(62));
    if (e = e.style, i != null) {
      for (var a in i)
        !i.hasOwnProperty(a) || t != null && t.hasOwnProperty(a) || (a.indexOf("--") === 0 ? e.setProperty(a, "") : a === "float" ? e.cssFloat = "" : e[a] = "", qe = !0);
      for (var o in t)
        a = t[o], t.hasOwnProperty(o) && i[o] !== a && (pg(e, o, a), qe = !0);
    } else
      for (var c in t)
        t.hasOwnProperty(c) && pg(e, c, t[c]);
  }
  function Yc(e) {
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
  var y0 = /* @__PURE__ */ new Map([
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
  ]), v0 = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
  function ko(e) {
    return v0.test("" + e) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : e;
  }
  function Vn() {
  }
  var Pc = null;
  function Xc(e) {
    return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
  }
  var al = null, ll = null;
  function mg(e) {
    var t = Wa(e);
    if (t && (e = t.stateNode)) {
      var i = e[$t] || null;
      e: switch (e = t.stateNode, t.type) {
        case "input":
          if (Kc(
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
              'input[name="' + mn(
                "" + t
              ) + '"][type="radio"]'
            ), t = 0; t < i.length; t++) {
              var a = i[t];
              if (a !== e && a.form === e.form) {
                var o = a[$t] || null;
                if (!o) throw Error(s(90));
                Kc(
                  a,
                  o.value,
                  o.defaultValue,
                  o.defaultValue,
                  o.checked,
                  o.defaultChecked,
                  o.type,
                  o.name
                );
              }
            }
            for (t = 0; t < i.length; t++)
              a = i[t], a.form === e.form && cg(a);
          }
          break e;
        case "textarea":
          dg(e, i.value, i.defaultValue);
          break e;
        case "select":
          t = i.value, t != null && nl(e, !!i.multiple, t, !1);
      }
    }
  }
  var Zc = !1;
  function hg(e, t, i) {
    if (Zc) return e(t, i);
    Zc = !0;
    try {
      var a = e(t);
      return a;
    } finally {
      if (Zc = !1, (al !== null || ll !== null) && (ks(), al && (t = al, e = ll, ll = al = null, mg(t), e)))
        for (t = 0; t < e.length; t++) mg(e[t]);
    }
  }
  function pr(e, t) {
    var i = e.stateNode;
    if (i === null) return null;
    var a = i[$t] || null;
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
        s(231, t, typeof i)
      );
    return i;
  }
  var si = !(typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u"), Qc = !1;
  if (si)
    try {
      var gr = {};
      Object.defineProperty(gr, "passive", {
        get: function() {
          Qc = !0;
        }
      }), window.addEventListener("test", gr, gr), window.removeEventListener("test", gr, gr);
    } catch {
      Qc = !1;
    }
  var Ni = null, Jc = null, Ho = null;
  function yg() {
    if (Ho) return Ho;
    var e, t = Jc, i = t.length, a, o = "value" in Ni ? Ni.value : Ni.textContent, c = o.length;
    for (e = 0; e < i && t[e] === o[e]; e++) ;
    var p = i - e;
    for (a = 1; a <= p && t[i - a] === o[c - a]; a++) ;
    return Ho = o.slice(e, 1 < a ? 1 - a : void 0);
  }
  function Uo(e) {
    var t = e.keyCode;
    return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
  }
  function Lo() {
    return !0;
  }
  function vg() {
    return !1;
  }
  function Vt(e) {
    function t(i, a, o, c, p) {
      this._reactName = i, this._targetInst = o, this.type = a, this.nativeEvent = c, this.target = p, this.currentTarget = null;
      for (var m in e)
        e.hasOwnProperty(m) && (i = e[m], this[m] = i ? i(c) : c[m]);
      return this.isDefaultPrevented = (c.defaultPrevented != null ? c.defaultPrevented : c.returnValue === !1) ? Lo : vg, this.isPropagationStopped = vg, this;
    }
    return B(t.prototype, {
      preventDefault: function() {
        this.defaultPrevented = !0;
        var i = this.nativeEvent;
        i && (i.preventDefault ? i.preventDefault() : typeof i.returnValue != "unknown" && (i.returnValue = !1), this.isDefaultPrevented = Lo);
      },
      stopPropagation: function() {
        var i = this.nativeEvent;
        i && (i.stopPropagation ? i.stopPropagation() : typeof i.cancelBubble != "unknown" && (i.cancelBubble = !0), this.isPropagationStopped = Lo);
      },
      persist: function() {
      },
      isPersistent: Lo
    }), t;
  }
  var Di = {
    eventPhase: 0,
    bubbles: 0,
    cancelable: 0,
    timeStamp: function(e) {
      return e.timeStamp || Date.now();
    },
    defaultPrevented: 0,
    isTrusted: 0
  }, Io = Vt(Di), mr = B({}, Di, { view: 0, detail: 0 }), x0 = Vt(mr), Wc, eu, hr, Bo = B({}, mr, {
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
    getModifierState: nu,
    button: 0,
    buttons: 0,
    relatedTarget: function(e) {
      return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
    },
    movementX: function(e) {
      return "movementX" in e ? e.movementX : (e !== hr && (hr && e.type === "mousemove" ? (Wc = e.screenX - hr.screenX, eu = e.screenY - hr.screenY) : eu = Wc = 0, hr = e), Wc);
    },
    movementY: function(e) {
      return "movementY" in e ? e.movementY : eu;
    }
  }), xg = Vt(Bo), b0 = B({}, Bo, { dataTransfer: 0 }), S0 = Vt(b0), _0 = B({}, mr, { relatedTarget: 0 }), tu = Vt(_0), C0 = B({}, Di, {
    animationName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), j0 = Vt(C0), w0 = B({}, Di, {
    clipboardData: function(e) {
      return "clipboardData" in e ? e.clipboardData : window.clipboardData;
    }
  }), R0 = Vt(w0), E0 = B({}, Di, { data: 0 }), bg = Vt(E0), A0 = {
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
  }, z0 = {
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
  }, T0 = {
    Alt: "altKey",
    Control: "ctrlKey",
    Meta: "metaKey",
    Shift: "shiftKey"
  };
  function N0(e) {
    var t = this.nativeEvent;
    return t.getModifierState ? t.getModifierState(e) : (e = T0[e]) ? !!t[e] : !1;
  }
  function nu() {
    return N0;
  }
  var D0 = B({}, mr, {
    key: function(e) {
      if (e.key) {
        var t = A0[e.key] || e.key;
        if (t !== "Unidentified") return t;
      }
      return e.type === "keypress" ? (e = Uo(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? z0[e.keyCode] || "Unidentified" : "";
    },
    code: 0,
    location: 0,
    ctrlKey: 0,
    shiftKey: 0,
    altKey: 0,
    metaKey: 0,
    repeat: 0,
    locale: 0,
    getModifierState: nu,
    charCode: function(e) {
      return e.type === "keypress" ? Uo(e) : 0;
    },
    keyCode: function(e) {
      return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
    },
    which: function(e) {
      return e.type === "keypress" ? Uo(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
    }
  }), O0 = Vt(D0), M0 = B({}, Bo, {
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
  }), Sg = Vt(M0), k0 = B({}, Di, { submitter: 0 }), H0 = Vt(k0), U0 = B({}, mr, {
    touches: 0,
    targetTouches: 0,
    changedTouches: 0,
    altKey: 0,
    metaKey: 0,
    ctrlKey: 0,
    shiftKey: 0,
    getModifierState: nu
  }), L0 = Vt(U0), I0 = B({}, Di, {
    propertyName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), B0 = Vt(I0), V0 = B({}, Bo, {
    deltaX: function(e) {
      return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
    },
    deltaY: function(e) {
      return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
    },
    deltaZ: 0,
    deltaMode: 0
  }), q0 = Vt(V0), G0 = B({}, Di, {
    newState: 0,
    oldState: 0,
    source: 0
  }), F0 = Vt(G0), K0 = [9, 13, 27, 32], iu = si && "CompositionEvent" in window, yr = null;
  si && "documentMode" in document && (yr = document.documentMode);
  var $0 = si && "TextEvent" in window && !yr, _g = si && (!iu || yr && 8 < yr && 11 >= yr), Cg = " ", jg = !1;
  function wg(e, t) {
    switch (e) {
      case "keyup":
        return K0.indexOf(t.keyCode) !== -1;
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
  function Rg(e) {
    return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
  }
  var rl = !1;
  function Y0(e, t) {
    switch (e) {
      case "compositionend":
        return Rg(t);
      case "keypress":
        return t.which !== 32 ? null : (jg = !0, Cg);
      case "textInput":
        return e = t.data, e === Cg && jg ? null : e;
      default:
        return null;
    }
  }
  function P0(e, t) {
    if (rl)
      return e === "compositionend" || !iu && wg(e, t) ? (e = yg(), Ho = Jc = Ni = null, rl = !1, e) : null;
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
        return _g && t.locale !== "ko" ? null : t.data;
      default:
        return null;
    }
  }
  var X0 = {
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
  function Eg(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t === "input" ? !!X0[e.type] : t === "textarea";
  }
  function Ag(e, t, i, a) {
    al ? ll ? ll.push(a) : ll = [a] : al = a, t = Vs(t, "onChange"), 0 < t.length && (i = new Io(
      "onChange",
      "change",
      null,
      i,
      a
    ), e.push({ event: i, listeners: t }));
  }
  var vr = null, xr = null;
  function Z0(e) {
    my(e, 0);
  }
  function Vo(e) {
    var t = fr(e);
    if (cg(t)) return e;
  }
  function zg(e, t) {
    if (e === "change") return t;
  }
  var Tg = !1;
  if (si) {
    var au;
    if (si) {
      var lu = "oninput" in document;
      if (!lu) {
        var Ng = document.createElement("div");
        Ng.setAttribute("oninput", "return;"), lu = typeof Ng.oninput == "function";
      }
      au = lu;
    } else au = !1;
    Tg = au && (!document.documentMode || 9 < document.documentMode);
  }
  function Dg() {
    vr && (vr.detachEvent("onpropertychange", Og), xr = vr = null);
  }
  function Og(e) {
    if (e.propertyName === "value" && Vo(xr)) {
      var t = [];
      Ag(
        t,
        xr,
        e,
        Xc(e)
      ), hg(Z0, t);
    }
  }
  function Q0(e, t, i) {
    e === "focusin" ? (Dg(), vr = t, xr = i, vr.attachEvent("onpropertychange", Og)) : e === "focusout" && Dg();
  }
  function J0(e) {
    if (e === "selectionchange" || e === "keyup" || e === "keydown")
      return Vo(xr);
  }
  function W0(e, t) {
    if (e === "click") return Vo(t);
  }
  function eS(e, t) {
    if (e === "input" || e === "change")
      return Vo(t);
  }
  function tS(e, t) {
    return e === t && (e !== 0 || 1 / e === 1 / t) || e !== e && t !== t;
  }
  var ln = typeof Object.is == "function" ? Object.is : tS;
  function br(e, t) {
    if (ln(e, t)) return !0;
    if (typeof e != "object" || e === null || typeof t != "object" || t === null)
      return !1;
    var i = Object.keys(e), a = Object.keys(t);
    if (i.length !== a.length) return !1;
    for (a = 0; a < i.length; a++) {
      var o = i[a];
      if (!lr.call(t, o) || !ln(e[o], t[o]))
        return !1;
    }
    return !0;
  }
  function ru(e) {
    if (e = e || (typeof document < "u" ? document : void 0), typeof e > "u") return null;
    try {
      return e.activeElement || e.body;
    } catch {
      return e.body;
    }
  }
  function Mg(e) {
    for (; e && e.firstChild; ) e = e.firstChild;
    return e;
  }
  function kg(e, t) {
    var i = Mg(e);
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
      i = Mg(i);
    }
  }
  function Hg(e, t) {
    return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? Hg(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
  }
  function Ug(e) {
    e = e != null && e.ownerDocument != null && e.ownerDocument.defaultView != null ? e.ownerDocument.defaultView : window;
    for (var t = ru(e.document); t instanceof e.HTMLIFrameElement; ) {
      try {
        var i = typeof t.contentWindow.location.href == "string";
      } catch {
        i = !1;
      }
      if (i) e = t.contentWindow;
      else break;
      t = ru(e.document);
    }
    return t;
  }
  function ou(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
  }
  var nS = si && "documentMode" in document && 11 >= document.documentMode, ol = null, su = null, Sr = null, cu = !1;
  function Lg(e, t, i) {
    var a = i.window === i ? i.document : i.nodeType === 9 ? i : i.ownerDocument;
    cu || ol == null || ol !== ru(a) || (a = ol, "selectionStart" in a && ou(a) ? a = { start: a.selectionStart, end: a.selectionEnd } : (a = (a.ownerDocument && a.ownerDocument.defaultView || window).getSelection(), a = {
      anchorNode: a.anchorNode,
      anchorOffset: a.anchorOffset,
      focusNode: a.focusNode,
      focusOffset: a.focusOffset
    }), Sr && br(Sr, a) || (Sr = a, a = Vs(su, "onSelect"), 0 < a.length && (t = new Io(
      "onSelect",
      "select",
      null,
      t,
      i
    ), e.push({ event: t, listeners: a }), t.target = ol)));
  }
  function va(e, t) {
    var i = {};
    return i[e.toLowerCase()] = t.toLowerCase(), i["Webkit" + e] = "webkit" + t, i["Moz" + e] = "moz" + t, i;
  }
  var sl = {
    animationend: va("Animation", "AnimationEnd"),
    animationiteration: va("Animation", "AnimationIteration"),
    animationstart: va("Animation", "AnimationStart"),
    transitionrun: va("Transition", "TransitionRun"),
    transitionstart: va("Transition", "TransitionStart"),
    transitioncancel: va("Transition", "TransitionCancel"),
    transitionend: va("Transition", "TransitionEnd")
  }, uu = {}, Ig = {};
  si && (Ig = document.createElement("div").style, "AnimationEvent" in window || (delete sl.animationend.animation, delete sl.animationiteration.animation, delete sl.animationstart.animation), "TransitionEvent" in window || delete sl.transitionend.transition);
  function xa(e) {
    if (uu[e]) return uu[e];
    if (!sl[e]) return e;
    var t = sl[e], i;
    for (i in t)
      if (t.hasOwnProperty(i) && i in Ig)
        return uu[e] = t[i];
    return e;
  }
  var Bg = xa("animationend"), Vg = xa("animationiteration"), qg = xa("animationstart"), iS = xa("transitionrun"), aS = xa("transitionstart"), lS = xa("transitioncancel"), Gg = xa("transitionend"), Fg = /* @__PURE__ */ new Map(), du = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(
    " "
  );
  du.push("scrollEnd");
  function Tn(e, t) {
    Fg.set(e, t), ya(t, [e]);
  }
  var rS = 0;
  function ci(e, t) {
    if (e.name != null && e.name !== "auto") return e.name;
    if (t.autoName !== null) return t.autoName;
    e = Mn.identifierPrefix;
    var i = rS++;
    return e = "_" + e + "t_" + i.toString(32) + "_", t.autoName = e;
  }
  function Kg(e) {
    if (e == null || typeof e == "string")
      return e;
    var t = null, i = Al;
    if (i !== null)
      for (var a = 0; a < i.length; a++) {
        var o = e[i[a]];
        if (o != null) {
          if (o === "none") return "none";
          t = t == null ? o : t + (" " + o);
        }
      }
    return t ?? e.default;
  }
  function ui(e, t) {
    return e = Kg(e), t = Kg(t), t == null ? e === "auto" ? null : e : t === "auto" ? null : t;
  }
  var qo = typeof reportError == "function" ? reportError : function(e) {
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
  }, hn = [], cl = 0, fu = 0;
  function Go() {
    for (var e = cl, t = fu = cl = 0; t < e; ) {
      var i = hn[t];
      hn[t++] = null;
      var a = hn[t];
      hn[t++] = null;
      var o = hn[t];
      hn[t++] = null;
      var c = hn[t];
      if (hn[t++] = null, a !== null && o !== null) {
        var p = a.pending;
        p === null ? o.next = o : (o.next = p.next, p.next = o), a.pending = o;
      }
      c !== 0 && $g(i, o, c);
    }
  }
  function Fo(e, t, i, a) {
    hn[cl++] = e, hn[cl++] = t, hn[cl++] = i, hn[cl++] = a, fu |= a, e.lanes |= a, e = e.alternate, e !== null && (e.lanes |= a);
  }
  function pu(e, t, i, a) {
    return Fo(e, t, i, a), Ko(e);
  }
  function ba(e, t) {
    return Fo(e, null, null, t), Ko(e);
  }
  function $g(e, t, i) {
    e.lanes |= i;
    var a = e.alternate;
    a !== null && (a.lanes |= i);
    for (var o = !1, c = e.return; c !== null; )
      c.childLanes |= i, a = c.alternate, a !== null && (a.childLanes |= i), c.tag === 22 && (e = c.stateNode, e === null || e._visibility & 1 || (o = !0)), e = c, c = c.return;
    return e.tag === 3 ? (c = e.stateNode, o && t !== null && (o = 31 - nn(i), e = c.hiddenUpdates, a = e[o], a === null ? e[o] = [t] : a.push(t), t.lane = i | 536870912), c) : null;
  }
  function Ko(e) {
    if (50 < Gr)
      throw Gr = 0, Ms = null, Error(s(185));
    for (var t = e.return; t !== null; )
      e = t, t = e.return;
    return e.tag === 3 ? e.stateNode : null;
  }
  var ul = {};
  function oS(e, t, i, a) {
    this.tag = e, this.key = i, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = a, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
  }
  function Yt(e, t, i, a) {
    return new oS(e, t, i, a);
  }
  function gu(e) {
    return e = e.prototype, !(!e || !e.isReactComponent);
  }
  function di(e, t) {
    var i = e.alternate;
    return i === null ? (i = Yt(
      e.tag,
      t,
      e.key,
      e.mode
    ), i.elementType = e.elementType, i.type = e.type, i.stateNode = e.stateNode, i.alternate = e, e.alternate = i) : (i.pendingProps = t, i.type = e.type, i.flags = 0, i.subtreeFlags = 0, i.deletions = null), i.flags = e.flags & 1206910976, i.childLanes = e.childLanes, i.lanes = e.lanes, i.child = e.child, i.memoizedProps = e.memoizedProps, i.memoizedState = e.memoizedState, i.updateQueue = e.updateQueue, t = e.dependencies, i.dependencies = t === null ? null : { lanes: t.lanes, firstContext: t.firstContext }, i.sibling = e.sibling, i.index = e.index, i.ref = e.ref, i.refCleanup = e.refCleanup, i;
  }
  function Yg(e, t) {
    e.flags &= 1206910978;
    var i = e.alternate;
    return i === null ? (e.childLanes = 0, e.lanes = t, e.child = null, e.subtreeFlags = 0, e.memoizedProps = null, e.memoizedState = null, e.updateQueue = null, e.dependencies = null, e.stateNode = null) : (e.childLanes = i.childLanes, e.lanes = i.lanes, e.child = i.child, e.subtreeFlags = 0, e.deletions = null, e.memoizedProps = i.memoizedProps, e.memoizedState = i.memoizedState, e.updateQueue = i.updateQueue, e.type = i.type, t = i.dependencies, e.dependencies = t === null ? null : {
      lanes: t.lanes,
      firstContext: t.firstContext
    }), e;
  }
  function $o(e, t, i, a, o, c) {
    var p = 0;
    if (a = e, typeof a == "function") gu(a) && (p = 1);
    else if (typeof a == "string")
      p = k1(
        e,
        i,
        Qe.current
      ) ? 26 : e === "html" || e === "head" || e === "body" ? 27 : 5;
    else
      e: switch (a) {
        case Ae:
          return e = Yt(31, i, t, o), e.elementType = Ae, e.lanes = c, e;
        case ye:
          return Sa(i.children, o, c, t);
        case ue:
          p = 8, o |= 24;
          break;
        case Ee:
          return e = Yt(12, i, t, o | 2), e.elementType = Ee, e.lanes = c, e;
        case q:
          return e = Yt(13, i, t, o), e.elementType = q, e.lanes = c, e;
        case Z:
          return e = Yt(19, i, t, o), e.elementType = Z, e.lanes = c, e;
        case He:
        case b:
          return e = o | 32, e = Yt(30, i, t, e), e.elementType = b, e.lanes = c, e.stateNode = {
            autoName: null,
            paired: null,
            clones: null,
            ref: null
          }, e;
        default:
          if (typeof a == "object" && a !== null)
            switch (a.$$typeof) {
              case Oe:
                p = 10;
                break e;
              case De:
                p = 9;
                break e;
              case Q:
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
            s(130, e === null ? "null" : typeof e, "")
          ), a = null;
      }
    return t = Yt(p, i, t, o), t.elementType = e, t.type = a, t.lanes = c, t;
  }
  function Sa(e, t, i, a) {
    return e = Yt(7, e, a, t), e.lanes = i, e;
  }
  function mu(e, t, i) {
    return e = Yt(6, e, null, t), e.lanes = i, e;
  }
  function Pg(e) {
    var t = Yt(18, null, null, 0);
    return t.stateNode = e, t;
  }
  function hu(e, t, i) {
    return t = Yt(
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
  var Xg = /* @__PURE__ */ new WeakMap();
  function yn(e, t) {
    if (typeof e == "object" && e !== null) {
      var i = Xg.get(e);
      return i !== void 0 ? i : (t = {
        value: e,
        source: t,
        stack: ar(t)
      }, Xg.set(e, t), t);
    }
    return {
      value: e,
      source: t,
      stack: ar(t)
    };
  }
  var dl = [], fl = 0, Yo = null, _r = 0, vn = [], xn = 0, Oi = null, qn = 1, Gn = "";
  function fi(e, t) {
    dl[fl++] = _r, dl[fl++] = Yo, Yo = e, _r = t;
  }
  function Zg(e, t, i) {
    vn[xn++] = qn, vn[xn++] = Gn, vn[xn++] = Oi, Oi = e;
    var a = qn;
    e = Gn;
    var o = 32 - nn(a) - 1;
    a &= ~(1 << o), i += 1;
    var c = 32 - nn(t) + o;
    if (30 < c) {
      var p = o - o % 5;
      c = (a & (1 << p) - 1).toString(32), a >>= p, o -= p, qn = 1 << 32 - nn(t) + o | i << o | a, Gn = c + e;
    } else
      qn = 1 << c | i << o | a, Gn = e;
  }
  function Po(e) {
    e.return !== null && (fi(e, 1), Zg(e, 1, 0));
  }
  function yu(e) {
    for (; e === Yo; )
      Yo = dl[--fl], dl[fl] = null, _r = dl[--fl], dl[fl] = null;
    for (; e === Oi; )
      Oi = vn[--xn], vn[xn] = null, Gn = vn[--xn], vn[xn] = null, qn = vn[--xn], vn[xn] = null;
  }
  function Qg(e, t) {
    vn[xn++] = qn, vn[xn++] = Gn, vn[xn++] = Oi, qn = t.id, Gn = t.overflow, Oi = e;
  }
  var St = null, Je = null, ze = !1, Mi = null, bn = !1, vu = Error(s(519));
  function ki(e) {
    var t = Error(
      s(
        418,
        1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML",
        ""
      )
    );
    throw Cr(yn(t, e)), vu;
  }
  function Jg(e) {
    var t = e.stateNode, i = e.type, a = e.memoizedProps;
    switch (t[Et] = e, t[$t] = a, i) {
      case "dialog":
        ke("cancel", t), ke("close", t);
        break;
      case "iframe":
      case "object":
      case "embed":
        ke("load", t);
        break;
      case "video":
      case "audio":
        for (i = 0; i < Kr.length; i++)
          ke(Kr[i], t);
        break;
      case "source":
        ke("error", t);
        break;
      case "img":
      case "image":
      case "link":
        ke("error", t), ke("load", t);
        break;
      case "details":
        ke("toggle", t);
        break;
      case "input":
        ke("invalid", t), ug(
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
        ke("invalid", t);
        break;
      case "textarea":
        ke("invalid", t), fg(t, a.value, a.defaultValue, a.children);
    }
    i = a.children, typeof i != "string" && typeof i != "number" && typeof i != "bigint" || t.textContent === "" + i || a.suppressHydrationWarning === !0 || xy(t.textContent, i) ? (a.popover != null && (ke("beforetoggle", t), ke("toggle", t)), a.onScroll != null && ke("scroll", t), a.onScrollEnd != null && ke("scrollend", t), a.onClick != null && (t.onclick = Vn), t = !0) : t = !1, t || ki(e, !0);
  }
  function Xo(e) {
    for (St = e.return; St; )
      switch (St.tag) {
        case 5:
        case 31:
        case 13:
          bn = !1;
          return;
        case 27:
        case 3:
          bn = !0;
          return;
        default:
          St = St.return;
      }
  }
  function pl(e) {
    if (e !== St) return !1;
    if (!ze) return Xo(e), ze = !0, !1;
    var t = e.tag, i;
    if ((i = t !== 3 && t !== 27) && ((i = t === 5) && (i = e.type, i = !(i !== "form" && i !== "button") || Pd(e.type, e.memoizedProps)), i = !i), i && Je && ki(e), Xo(e), t === 13) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(s(317));
      Je = Ly(e);
    } else if (t === 31) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(s(317));
      Je = Ly(e);
    } else
      t === 27 ? (t = Je, Qi(e.type) ? (e = af, af = null, Je = e) : Je = t) : Je = St ? _n(e.stateNode.nextSibling) : null;
    return !0;
  }
  function _a() {
    Je = St = null, ze = !1;
  }
  function xu() {
    var e = Mi;
    return e !== null && (Zt === null ? Zt = e : Zt.push.apply(
      Zt,
      e
    ), Mi = null), e;
  }
  function Cr(e) {
    Mi === null ? Mi = [e] : Mi.push(e);
  }
  var bu = _e(null), Ca = null, pi = null;
  function Hi(e, t, i) {
    ne(bu, t._currentValue), t._currentValue = i;
  }
  function gi(e) {
    e._currentValue = bu.current, J(bu);
  }
  function Zo(e, t, i) {
    for (; e !== null; ) {
      var a = e.alternate;
      if ((e.childLanes & t) !== t ? (e.childLanes |= t, a !== null && (a.childLanes |= t)) : a !== null && (a.childLanes & t) !== t && (a.childLanes |= t), e === i) break;
      e = e.return;
    }
  }
  function Su(e, t, i, a) {
    var o = e.child;
    for (o !== null && (o.return = e); o !== null; ) {
      var c = o.dependencies;
      if (c !== null) {
        var p = o.child;
        c = c.firstContext;
        e: for (; c !== null; ) {
          var m = c;
          c = o;
          for (var C = 0; C < t.length; C++)
            if (m.context === t[C]) {
              c.lanes |= i, m = c.alternate, m !== null && (m.lanes |= i), Zo(
                c.return,
                i,
                e
              ), a || (p = null);
              break e;
            }
          c = m.next;
        }
      } else if (o.tag === 18) {
        if (p = o.return, p === null) throw Error(s(341));
        p.lanes |= i, c = p.alternate, c !== null && (c.lanes |= i), Zo(p, i, e), p = null;
      } else
        o.tag === 13 && o.memoizedState !== null && o.memoizedState.dehydrated === null ? (o.lanes |= i, p = o.alternate, p !== null && (p.lanes |= i), Zo(
          o.return,
          i,
          e
        ), p = o.child, p = p !== null ? p.sibling : null) : p = o.child;
      if (p !== null) p.return = o;
      else
        for (p = o; p !== null; ) {
          if (p === e) {
            p = null;
            break;
          }
          if (o = p.sibling, o !== null) {
            o.return = p.return, p = o;
            break;
          }
          p = p.return;
        }
      o = p;
    }
  }
  function ja(e, t, i, a) {
    e = null;
    for (var o = t, c = !1; o !== null; ) {
      if (!c) {
        if ((o.flags & 524288) !== 0) c = !0;
        else if ((o.flags & 262144) !== 0) break;
      }
      if (o.tag === 10) {
        var p = o.alternate;
        if (p === null) throw Error(s(387));
        if (p = p.memoizedProps, p !== null) {
          var m = o.type;
          ln(o.pendingProps.value, p.value) || (e !== null ? e.push(m) : e = [m]);
        }
      } else if (o === Bn.current) {
        if (p = o.alternate, p === null) throw Error(s(387));
        p.memoizedState.memoizedState !== o.memoizedState.memoizedState && (e !== null ? e.push(Ll) : e = [Ll]);
      }
      o = o.return;
    }
    return e !== null && Su(
      t,
      e,
      i,
      a
    ), t.flags |= 262144, e !== null;
  }
  function Qo(e) {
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
  function wa(e) {
    Ca = e, pi = null, e = e.dependencies, e !== null && (e.firstContext = null);
  }
  function At(e) {
    return Wg(Ca, e);
  }
  function Jo(e, t) {
    return Ca === null && wa(e), Wg(e, t);
  }
  function Wg(e, t) {
    var i = t._currentValue;
    if (t = { context: t, memoizedValue: i, next: null }, pi === null) {
      if (e === null) throw Error(s(308));
      pi = t, e.dependencies = { lanes: 0, firstContext: t }, e.flags |= 524288;
    } else pi = pi.next = t;
    return i;
  }
  var sS = typeof AbortController < "u" ? AbortController : function() {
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
  }, cS = n.unstable_scheduleCallback, uS = n.unstable_NormalPriority, ft = {
    $$typeof: Oe,
    Consumer: null,
    Provider: null,
    _currentValue: null,
    _currentValue2: null,
    _threadCount: 0
  };
  function _u() {
    return {
      controller: new sS(),
      data: /* @__PURE__ */ new Map(),
      refCount: 0
    };
  }
  function jr(e) {
    e.refCount--, e.refCount === 0 && cS(uS, function() {
      e.controller.abort();
    });
  }
  function em(e, t) {
    if ((e.pendingLanes & 4194048) !== 0) {
      var i = e.transitionTypes;
      for (i === null && (i = e.transitionTypes = []), e = 0; e < t.length; e++) {
        var a = t[e];
        i.indexOf(a) === -1 && i.push(a);
      }
    }
  }
  var wr = null;
  function dS(e) {
    var t = e.transitionTypes;
    return e.transitionTypes = null, t;
  }
  var Rr = null, Cu = 0, Ra = 0, gl = null;
  function fS(e, t) {
    if (Rr === null) {
      var i = Rr = [];
      Cu = 0, Ra = Id(), gl = {
        status: "pending",
        value: void 0,
        then: function(a) {
          i.push(a);
        }
      };
    }
    return Cu++, t.then(tm, tm), t;
  }
  function tm() {
    if (--Cu === 0 && (wr = null, Rr !== null)) {
      gl !== null && (gl.status = "fulfilled");
      var e = Rr;
      Rr = null, Ra = 0, gl = null;
      for (var t = 0; t < e.length; t++) (0, e[t])();
    }
  }
  function pS(e, t) {
    var i = [], a = {
      status: "pending",
      value: null,
      reason: null,
      then: function(o) {
        i.push(o);
      }
    };
    return e.then(
      function() {
        a.status = "fulfilled", a.value = t;
        for (var o = 0; o < i.length; o++) (0, i[o])(t);
      },
      function(o) {
        for (a.status = "rejected", a.reason = o, o = 0; o < i.length; o++)
          (0, i[o])(void 0);
      }
    ), a;
  }
  var nm = re.S;
  re.S = function(e, t) {
    if (Ph = $(), typeof t == "object" && t !== null && typeof t.then == "function" && fS(e, t), wr !== null)
      for (var i = Dl; i !== null; )
        em(i, wr), i = i.next;
    if (i = e.types, i !== null) {
      for (var a = Dl; a !== null; )
        em(a, i), a = a.next;
      if (Ra !== 0) {
        a = wr, a === null && (a = wr = []);
        for (var o = 0; o < i.length; o++) {
          var c = i[o];
          a.indexOf(c) === -1 && a.push(c);
        }
      }
    }
    nm !== null && nm(e, t);
  };
  var Ea = _e(null);
  function ju() {
    var e = Ea.current;
    return e !== null ? e : Ze.pooledCache;
  }
  function Wo(e, t) {
    t === null ? ne(Ea, Ea.current) : ne(Ea, t.pool);
  }
  function im() {
    var e = ju();
    return e === null ? null : { parent: ft._currentValue, pool: e };
  }
  var ml = Error(s(460)), wu = Error(s(474)), es = Error(s(542)), ts = { then: function() {
  } };
  function am(e) {
    return e = e.status, e === "fulfilled" || e === "rejected";
  }
  function lm(e, t, i) {
    switch (i = e[i], i === void 0 ? e.push(t) : i !== t && (t.then(Vn, Vn), t = i), t.status) {
      case "fulfilled":
        return t.value;
      case "rejected":
        throw e = t.reason, om(e), e === void 0 && !("reason" in t) ? Error(s(600)) : e;
      default:
        if (typeof t.status == "string") t.then(Vn, Vn);
        else {
          if (e = Ze, e !== null && 100 < e.shellSuspendCounter)
            throw Error(s(482));
          e = t, e.status = "pending", e.then(
            function(a) {
              if (t.status === "pending") {
                var o = t;
                o.status = "fulfilled", o.value = a;
              }
            },
            function(a) {
              if (t.status === "pending") {
                var o = t;
                o.status = "rejected", o.reason = a;
              }
            }
          );
        }
        switch (t.status) {
          case "fulfilled":
            return t.value;
          case "rejected":
            throw e = t.reason, om(e), e;
        }
        throw za = t, ml;
    }
  }
  function Aa(e) {
    try {
      var t = e._init;
      return t(e._payload);
    } catch (i) {
      throw i !== null && typeof i == "object" && typeof i.then == "function" ? (za = i, ml) : i;
    }
  }
  var za = null;
  function rm() {
    if (za === null) throw Error(s(459));
    var e = za;
    return za = null, e;
  }
  function om(e) {
    if (e === ml || e === es)
      throw Error(s(483));
  }
  var hl = null, Er = 0;
  function ns(e) {
    var t = Er;
    return Er += 1, hl === null && (hl = []), lm(hl, e, t);
  }
  function Ui(e, t) {
    t = t.props.ref, e.ref = t !== void 0 ? t : null;
  }
  function is(e, t) {
    throw t.$$typeof === K ? Error(s(525)) : (e = Object.prototype.toString.call(t), Error(
      s(
        31,
        e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e
      )
    ));
  }
  function sm(e) {
    function t(N, w) {
      if (e) {
        var M = N.deletions;
        M === null ? (N.deletions = [w], N.flags |= 16) : M.push(w);
      }
    }
    function i(N, w) {
      if (!e) return null;
      for (; w !== null; )
        t(N, w), w = w.sibling;
      return null;
    }
    function a(N) {
      for (var w = /* @__PURE__ */ new Map(); N !== null; )
        N.key === null ? w.set(N.index, N) : w.set(N.key, N), N = N.sibling;
      return w;
    }
    function o(N, w) {
      return N = di(N, w), N.index = 0, N.sibling = null, N;
    }
    function c(N, w, M) {
      return N.index = M, e ? (M = N.alternate, M !== null ? (M = M.index, M < w ? (N.flags |= 2, w) : M) : (N.flags |= 134217730, w)) : (N.flags |= 1048576, w);
    }
    function p(N) {
      return e && N.alternate === null && (N.flags |= 134217730), N;
    }
    function m(N, w, M, G) {
      return w === null || w.tag !== 6 ? (w = mu(M, N.mode, G), w.return = N, w) : (w = o(w, M), w.return = N, w);
    }
    function C(N, w, M, G) {
      var oe = M.type;
      return oe === ye ? (N = L(
        N,
        w,
        M.props.children,
        G,
        M.key
      ), Ui(N, M), N) : w !== null && (w.elementType === oe || typeof oe == "object" && oe !== null && oe.$$typeof === me && Aa(oe) === w.type) ? (w = o(w, M.props), Ui(w, M), w.return = N, w) : (w = $o(
        M.type,
        M.key,
        M.props,
        null,
        N.mode,
        G
      ), Ui(w, M), w.return = N, w);
    }
    function D(N, w, M, G) {
      return w === null || w.tag !== 4 || w.stateNode.containerInfo !== M.containerInfo || w.stateNode.implementation !== M.implementation ? (w = hu(M, N.mode, G), w.return = N, w) : (w = o(w, M.children || []), w.return = N, w);
    }
    function L(N, w, M, G, oe) {
      return w === null || w.tag !== 7 ? (w = Sa(
        M,
        N.mode,
        G,
        oe
      ), w.return = N, w) : (w = o(w, M), w.return = N, w);
    }
    function F(N, w, M) {
      if (typeof w == "string" && w !== "" || typeof w == "number" || typeof w == "bigint")
        return w = mu(
          "" + w,
          N.mode,
          M
        ), w.return = N, w;
      if (typeof w == "object" && w !== null) {
        switch (w.$$typeof) {
          case le:
            return M = $o(
              w.type,
              w.key,
              w.props,
              null,
              N.mode,
              M
            ), Ui(M, w), M.return = N, M;
          case de:
            return w = hu(
              w,
              N.mode,
              M
            ), w.return = N, w;
          case me:
            return w = Aa(w), F(N, w, M);
        }
        if (Ce(w) || ae(w))
          return w = Sa(
            w,
            N.mode,
            M,
            null
          ), w.return = N, w;
        if (typeof w.then == "function")
          return F(N, ns(w), M);
        if (w.$$typeof === Oe)
          return F(
            N,
            Jo(N, w),
            M
          );
        is(N, w);
      }
      return null;
    }
    function T(N, w, M, G) {
      var oe = w !== null ? w.key : null;
      if (typeof M == "string" && M !== "" || typeof M == "number" || typeof M == "bigint")
        return oe !== null ? null : m(N, w, "" + M, G);
      if (typeof M == "object" && M !== null) {
        switch (M.$$typeof) {
          case le:
            return M.key === oe ? C(N, w, M, G) : null;
          case de:
            return M.key === oe ? D(N, w, M, G) : null;
          case me:
            return M = Aa(M), T(N, w, M, G);
        }
        if (Ce(M) || ae(M))
          return oe !== null ? null : L(N, w, M, G, null);
        if (typeof M.then == "function")
          return T(
            N,
            w,
            ns(M),
            G
          );
        if (M.$$typeof === Oe)
          return T(
            N,
            w,
            Jo(N, M),
            G
          );
        is(N, M);
      }
      return null;
    }
    function H(N, w, M, G, oe) {
      if (typeof G == "string" && G !== "" || typeof G == "number" || typeof G == "bigint")
        return N = N.get(M) || null, m(w, N, "" + G, oe);
      if (typeof G == "object" && G !== null) {
        switch (G.$$typeof) {
          case le:
            return N = N.get(
              G.key === null ? M : G.key
            ) || null, C(w, N, G, oe);
          case de:
            return N = N.get(
              G.key === null ? M : G.key
            ) || null, D(w, N, G, oe);
          case me:
            return G = Aa(G), H(
              N,
              w,
              M,
              G,
              oe
            );
        }
        if (Ce(G) || ae(G))
          return N = N.get(M) || null, L(w, N, G, oe, null);
        if (typeof G.then == "function")
          return H(
            N,
            w,
            M,
            ns(G),
            oe
          );
        if (G.$$typeof === Oe)
          return H(
            N,
            w,
            M,
            Jo(w, G),
            oe
          );
        is(w, G);
      }
      return null;
    }
    function ie(N, w, M, G) {
      for (var oe = null, Le = null, pe = w, he = w = 0, mt = null; pe !== null && he < M.length; he++) {
        pe.index > he ? (mt = pe, pe = null) : mt = pe.sibling;
        var Be = T(
          N,
          pe,
          M[he],
          G
        );
        if (Be === null) {
          pe === null && (pe = mt);
          break;
        }
        e && pe && Be.alternate === null && t(N, pe), w = c(Be, w, he), Le === null ? oe = Be : Le.sibling = Be, Le = Be, pe = mt;
      }
      if (he === M.length)
        return i(N, pe), ze && fi(N, he), oe;
      if (pe === null) {
        for (; he < M.length; he++)
          pe = F(N, M[he], G), pe !== null && (w = c(
            pe,
            w,
            he
          ), Le === null ? oe = pe : Le.sibling = pe, Le = pe);
        return ze && fi(N, he), oe;
      }
      for (pe = a(pe); he < M.length; he++)
        mt = H(
          pe,
          N,
          he,
          M[he],
          G
        ), mt !== null && (e && (Be = mt.alternate, Be !== null && pe.delete(Be.key === null ? he : Be.key)), w = c(
          mt,
          w,
          he
        ), Le === null ? oe = mt : Le.sibling = mt, Le = mt);
      return e && pe.forEach(function(na) {
        return t(N, na);
      }), ze && fi(N, he), oe;
    }
    function ce(N, w, M, G) {
      if (M == null) throw Error(s(151));
      for (var oe = null, Le = null, pe = w, he = w = 0, mt = null, Be = M.next(); pe !== null && !Be.done; he++, Be = M.next()) {
        pe.index > he ? (mt = pe, pe = null) : mt = pe.sibling;
        var na = T(N, pe, Be.value, G);
        if (na === null) {
          pe === null && (pe = mt);
          break;
        }
        e && pe && na.alternate === null && t(N, pe), w = c(na, w, he), Le === null ? oe = na : Le.sibling = na, Le = na, pe = mt;
      }
      if (Be.done)
        return i(N, pe), ze && fi(N, he), oe;
      if (pe === null) {
        for (; !Be.done; he++, Be = M.next())
          Be = F(N, Be.value, G), Be !== null && (w = c(Be, w, he), Le === null ? oe = Be : Le.sibling = Be, Le = Be);
        return ze && fi(N, he), oe;
      }
      for (pe = a(pe); !Be.done; he++, Be = M.next())
        Be = H(pe, N, he, Be.value, G), Be !== null && (e && (mt = Be.alternate, mt !== null && pe.delete(
          mt.key === null ? he : mt.key
        )), w = c(Be, w, he), Le === null ? oe = Be : Le.sibling = Be, Le = Be);
      return e && pe.forEach(function(Y1) {
        return t(N, Y1);
      }), ze && fi(N, he), oe;
    }
    function we(N, w, M, G) {
      if (typeof M == "object" && M !== null && M.type === ye && M.key === null && M.props.ref === void 0 && (M = M.props.children), typeof M == "object" && M !== null) {
        switch (M.$$typeof) {
          case le:
            e: {
              for (var oe = M.key; w !== null; ) {
                if (w.key === oe) {
                  if (oe = M.type, oe === ye) {
                    if (w.tag === 7) {
                      i(
                        N,
                        w.sibling
                      ), G = o(
                        w,
                        M.props.children
                      ), Ui(G, M), G.return = N, N = G;
                      break e;
                    }
                  } else if (w.elementType === oe || typeof oe == "object" && oe !== null && oe.$$typeof === me && Aa(oe) === w.type) {
                    i(
                      N,
                      w.sibling
                    ), G = o(w, M.props), Ui(G, M), G.return = N, N = G;
                    break e;
                  }
                  i(N, w);
                  break;
                } else t(N, w);
                w = w.sibling;
              }
              M.type === ye ? (G = Sa(
                M.props.children,
                N.mode,
                G,
                M.key
              ), Ui(G, M), G.return = N, N = G) : (G = $o(
                M.type,
                M.key,
                M.props,
                null,
                N.mode,
                G
              ), Ui(G, M), G.return = N, N = G);
            }
            return p(N);
          case de:
            e: {
              for (oe = M.key; w !== null; ) {
                if (w.key === oe)
                  if (w.tag === 4 && w.stateNode.containerInfo === M.containerInfo && w.stateNode.implementation === M.implementation) {
                    i(
                      N,
                      w.sibling
                    ), G = o(w, M.children || []), G.return = N, N = G;
                    break e;
                  } else {
                    i(N, w);
                    break;
                  }
                else t(N, w);
                w = w.sibling;
              }
              G = hu(M, N.mode, G), G.return = N, N = G;
            }
            return p(N);
          case me:
            return M = Aa(M), we(
              N,
              w,
              M,
              G
            );
        }
        if (Ce(M))
          return ie(
            N,
            w,
            M,
            G
          );
        if (ae(M)) {
          if (oe = ae(M), typeof oe != "function") throw Error(s(150));
          return M = oe.call(M), ce(
            N,
            w,
            M,
            G
          );
        }
        if (typeof M.then == "function")
          return we(
            N,
            w,
            ns(M),
            G
          );
        if (M.$$typeof === Oe)
          return we(
            N,
            w,
            Jo(N, M),
            G
          );
        is(N, M);
      }
      return typeof M == "string" && M !== "" || typeof M == "number" || typeof M == "bigint" ? (M = "" + M, w !== null && w.tag === 6 ? (i(N, w.sibling), G = o(w, M), G.return = N, N = G) : (i(N, w), G = mu(M, N.mode, G), G.return = N, N = G), p(N)) : i(N, w);
    }
    return function(N, w, M, G) {
      try {
        Er = 0;
        var oe = we(
          N,
          w,
          M,
          G
        );
        return hl = null, oe;
      } catch (pe) {
        if (pe === ml || pe === es) throw pe;
        var Le = Yt(29, pe, null, N.mode);
        return Le.lanes = G, Le.return = N, Le;
      } finally {
      }
    };
  }
  var Ta = sm(!0), cm = sm(!1), Li = !1;
  function Ru(e) {
    e.updateQueue = {
      baseState: e.memoizedState,
      firstBaseUpdate: null,
      lastBaseUpdate: null,
      shared: { pending: null, lanes: 0, hiddenCallbacks: null },
      callbacks: null
    };
  }
  function Eu(e, t) {
    e = e.updateQueue, t.updateQueue === e && (t.updateQueue = {
      baseState: e.baseState,
      firstBaseUpdate: e.firstBaseUpdate,
      lastBaseUpdate: e.lastBaseUpdate,
      shared: e.shared,
      callbacks: null
    });
  }
  function Ii(e) {
    return { lane: e, tag: 0, payload: null, callback: null, next: null };
  }
  function Bi(e, t, i) {
    var a = e.updateQueue;
    if (a === null) return null;
    if (a = a.shared, (Ge & 2) !== 0) {
      var o = a.pending;
      return o === null ? t.next = t : (t.next = o.next, o.next = t), a.pending = t, t = Ko(e), $g(e, null, i), t;
    }
    return Fo(e, a, t, i), Ko(e);
  }
  function Ar(e, t, i) {
    if (t = t.updateQueue, t !== null && (t = t.shared, (i & 4194048) !== 0)) {
      var a = t.lanes;
      a &= e.pendingLanes, i |= a, t.lanes = i, Zp(e, i);
    }
  }
  function Au(e, t) {
    var i = e.updateQueue, a = e.alternate;
    if (a !== null && (a = a.updateQueue, i === a)) {
      var o = null, c = null;
      if (i = i.firstBaseUpdate, i !== null) {
        do {
          var p = {
            lane: i.lane,
            tag: i.tag,
            payload: i.payload,
            callback: null,
            next: null
          };
          c === null ? o = c = p : c = c.next = p, i = i.next;
        } while (i !== null);
        c === null ? o = c = t : c = c.next = t;
      } else o = c = t;
      i = {
        baseState: a.baseState,
        firstBaseUpdate: o,
        lastBaseUpdate: c,
        shared: a.shared,
        callbacks: a.callbacks
      }, e.updateQueue = i;
      return;
    }
    e = i.lastBaseUpdate, e === null ? i.firstBaseUpdate = t : e.next = t, i.lastBaseUpdate = t;
  }
  var zu = !1;
  function zr() {
    if (zu) {
      var e = gl;
      if (e !== null) throw e;
    }
  }
  function Tr(e, t, i, a) {
    zu = !1;
    var o = e.updateQueue;
    Li = !1;
    var c = o.firstBaseUpdate, p = o.lastBaseUpdate, m = o.shared.pending;
    if (m !== null) {
      o.shared.pending = null;
      var C = m, D = C.next;
      C.next = null, p === null ? c = D : p.next = D, p = C;
      var L = e.alternate;
      L !== null && (L = L.updateQueue, m = L.lastBaseUpdate, m !== p && (m === null ? L.firstBaseUpdate = D : m.next = D, L.lastBaseUpdate = C));
    }
    if (c !== null) {
      var F = o.baseState;
      p = 0, L = D = C = null, m = c;
      do {
        var T = m.lane & -536870913, H = T !== m.lane;
        if (H ? (Ue & T) === T : (a & T) === T) {
          T !== 0 && T === Ra && (zu = !0), L !== null && (L = L.next = {
            lane: 0,
            tag: m.tag,
            payload: m.payload,
            callback: null,
            next: null
          });
          e: {
            var ie = e, ce = m;
            T = t;
            var we = i;
            switch (ce.tag) {
              case 1:
                if (ie = ce.payload, typeof ie == "function") {
                  F = ie.call(we, F, T);
                  break e;
                }
                F = ie;
                break e;
              case 3:
                ie.flags = ie.flags & -65537 | 128;
              case 0:
                if (ie = ce.payload, T = typeof ie == "function" ? ie.call(we, F, T) : ie, T == null) break e;
                F = B({}, F, T);
                break e;
              case 2:
                Li = !0;
            }
          }
          T = m.callback, T !== null && (e.flags |= 64, H && (e.flags |= 8192), H = o.callbacks, H === null ? o.callbacks = [T] : H.push(T));
        } else
          H = {
            lane: T,
            tag: m.tag,
            payload: m.payload,
            callback: m.callback,
            next: null
          }, L === null ? (D = L = H, C = F) : L = L.next = H, p |= T;
        if (m = m.next, m === null) {
          if (m = o.shared.pending, m === null)
            break;
          H = m, m = H.next, H.next = null, o.lastBaseUpdate = H, o.shared.pending = null;
        }
      } while (!0);
      L === null && (C = F), o.baseState = C, o.firstBaseUpdate = D, o.lastBaseUpdate = L, c === null && (o.shared.lanes = 0), Yi |= p, e.lanes = p, e.memoizedState = F;
    }
  }
  function um(e, t) {
    if (typeof e != "function")
      throw Error(s(191, e));
    e.call(t);
  }
  function dm(e, t) {
    var i = e.callbacks;
    if (i !== null)
      for (e.callbacks = null, e = 0; e < i.length; e++)
        um(i[e], t);
  }
  var Vi = _e(null), as = _e(0);
  function fm(e, t) {
    e = xi, ne(as, e), ne(Vi, t), xi = e | t.baseLanes;
  }
  function Tu() {
    ne(as, xi), ne(Vi, Vi.current);
  }
  function Nu() {
    xi = as.current, J(Vi), J(as);
  }
  var zt = _e(null), kt = null;
  function qi(e) {
    var t = e.alternate;
    ne(Tt, Tt.current & 1), ne(zt, e), kt === null && (t === null || Vi.current !== null || t.memoizedState !== null) && (kt = e);
  }
  function Du(e) {
    ne(Tt, Tt.current), ne(zt, e), kt === null && (kt = e);
  }
  function pm(e) {
    e.tag === 22 ? (ne(Tt, Tt.current), ne(zt, e), kt === null && (kt = e)) : Gi();
  }
  function Gi() {
    ne(Tt, Tt.current), ne(zt, zt.current);
  }
  function rn(e) {
    J(zt), kt === e && (kt = null), J(Tt);
  }
  var Tt = _e(0);
  function Nr(e, t) {
    ne(zt, zt.current), ne(Tt, t);
  }
  function Ou(e) {
    J(Tt), J(zt), kt === e && (kt = null);
  }
  function ls(e) {
    for (var t = e; t !== null; ) {
      if (t.tag === 13) {
        var i = t.memoizedState;
        if (i !== null && (i = i.dehydrated, i === null || tf(i) || nf(i)))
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
  var mi = 0, je = null, Xe = null, pt = null, rs = !1, yl = !1, Na = !1, os = 0, Dr = 0, vl = null, gS = 0;
  function lt() {
    throw Error(s(321));
  }
  function Mu(e, t) {
    if (t === null) return !1;
    for (var i = 0; i < t.length && i < e.length; i++)
      if (!ln(e[i], t[i])) return !1;
    return !0;
  }
  function ku(e, t, i, a, o, c) {
    return mi = c, je = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, re.H = e === null || e.memoizedState === null ? Zm : Qm, Na = !1, c = i(a, o), Na = !1, yl && (c = mm(
      t,
      i,
      a,
      o
    )), gm(e), c;
  }
  function gm(e) {
    re.H = gs;
    var t = Xe !== null && Xe.next !== null;
    if (mi = 0, pt = Xe = je = null, rs = !1, Dr = 0, vl = null, t) throw Error(s(300));
    e === null || gt || (e = e.dependencies, e !== null && Qo(e) && (gt = !0));
  }
  function mm(e, t, i, a) {
    je = e;
    var o = 0;
    do {
      if (yl && (vl = null), Dr = 0, yl = !1, 25 <= o) throw Error(s(301));
      if (o += 1, pt = Xe = null, e.updateQueue != null) {
        var c = e.updateQueue;
        c.lastEffect = null, c.events = null, c.stores = null, c.memoCache != null && (c.memoCache.index = 0);
      }
      re.H = _S, c = t(i, a);
    } while (yl);
    return c;
  }
  function mS() {
    var e = re.H, t = e.useState()[0];
    return t = typeof t.then == "function" ? Or(t) : t, e = e.useState()[0], (Xe !== null ? Xe.memoizedState : null) !== e && (je.flags |= 1024), t;
  }
  function Hu() {
    var e = os !== 0;
    return os = 0, e;
  }
  function Uu(e, t, i) {
    t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~i;
  }
  function Lu(e) {
    if (rs) {
      for (e = e.memoizedState; e !== null; ) {
        var t = e.queue;
        t !== null && (t.pending = null), e = e.next;
      }
      rs = !1;
    }
    mi = 0, pt = Xe = je = null, yl = !1, Dr = os = 0, vl = null;
  }
  function qt() {
    var e = {
      memoizedState: null,
      baseState: null,
      baseQueue: null,
      queue: null,
      next: null
    };
    return pt === null ? je.memoizedState = pt = e : pt = pt.next = e, pt;
  }
  function ct() {
    if (Xe === null) {
      var e = je.alternate;
      e = e !== null ? e.memoizedState : null;
    } else e = Xe.next;
    var t = pt === null ? je.memoizedState : pt.next;
    if (t !== null)
      pt = t, Xe = e;
    else {
      if (e === null)
        throw je.alternate === null ? Error(s(467)) : Error(s(310));
      Xe = e, e = {
        memoizedState: Xe.memoizedState,
        baseState: Xe.baseState,
        baseQueue: Xe.baseQueue,
        queue: Xe.queue,
        next: null
      }, pt === null ? je.memoizedState = pt = e : pt = pt.next = e;
    }
    return pt;
  }
  function ss() {
    return { lastEffect: null, events: null, stores: null, memoCache: null };
  }
  function Or(e) {
    var t = Dr;
    return Dr += 1, vl === null && (vl = []), e = lm(vl, e, t), t = je, (pt === null ? t.memoizedState : pt.next) === null && (t = t.alternate, re.H = t === null || t.memoizedState === null ? Zm : Qm), e;
  }
  function cs(e) {
    if (e !== null && typeof e == "object") {
      if (typeof e.then == "function") return Or(e);
      if (e.$$typeof === I) return;
      if (e.$$typeof === Oe) return At(e);
    }
    throw Error(s(438, String(e)));
  }
  function Iu(e) {
    var t = null, i = je.updateQueue;
    if (i !== null && (t = i.memoCache), t == null) {
      var a = je.alternate;
      a !== null && (a = a.updateQueue, a !== null && (a = a.memoCache, a != null && (t = {
        data: a.data.map(function(o) {
          return o.slice();
        }),
        index: 0
      })));
    }
    if (t == null && (t = { data: [], index: 0 }), i === null && (i = ss(), je.updateQueue = i), i.memoCache = t, i = t.data[t.index], i === void 0)
      for (i = t.data[t.index] = Array(e), a = 0; a < e; a++)
        i[a] = st;
    return t.index++, i;
  }
  function hi(e, t) {
    return typeof t == "function" ? t(e) : t;
  }
  function us(e) {
    var t = ct();
    return Bu(t, Xe, e);
  }
  function Bu(e, t, i) {
    var a = e.queue;
    if (a === null) throw Error(s(311));
    a.lastRenderedReducer = i;
    var o = e.baseQueue, c = a.pending;
    if (c !== null) {
      if (o !== null) {
        var p = o.next;
        o.next = c.next, c.next = p;
      }
      t.baseQueue = o = c, a.pending = null;
    }
    if (c = e.baseState, o === null) e.memoizedState = c;
    else {
      t = o.next;
      var m = p = null, C = null, D = t, L = !1;
      do {
        var F = D.lane & -536870913;
        if (F !== D.lane ? (Ue & F) === F : (mi & F) === F) {
          var T = D.revertLane;
          if (T === 0)
            C !== null && (C = C.next = {
              lane: 0,
              revertLane: 0,
              gesture: null,
              action: D.action,
              hasEagerState: D.hasEagerState,
              eagerState: D.eagerState,
              next: null
            }), F === Ra && (L = !0);
          else if ((mi & T) === T) {
            D = D.next, T === Ra && (L = !0);
            continue;
          } else
            F = {
              lane: 0,
              revertLane: D.revertLane,
              gesture: null,
              action: D.action,
              hasEagerState: D.hasEagerState,
              eagerState: D.eagerState,
              next: null
            }, C === null ? (m = C = F, p = c) : C = C.next = F, je.lanes |= T, Yi |= T;
          F = D.action, Na && i(c, F), c = D.hasEagerState ? D.eagerState : i(c, F);
        } else
          T = {
            lane: F,
            revertLane: D.revertLane,
            gesture: D.gesture,
            action: D.action,
            hasEagerState: D.hasEagerState,
            eagerState: D.eagerState,
            next: null
          }, C === null ? (m = C = T, p = c) : C = C.next = T, je.lanes |= F, Yi |= F;
        D = D.next;
      } while (D !== null && D !== t);
      if (C === null ? p = c : C.next = m, !ln(c, e.memoizedState) && (gt = !0, L && (i = gl, i !== null)))
        throw i;
      e.memoizedState = c, e.baseState = p, e.baseQueue = C, a.lastRenderedState = c;
    }
    return o === null && (a.lanes = 0), [e.memoizedState, a.dispatch];
  }
  function Vu(e) {
    var t = ct(), i = t.queue;
    if (i === null) throw Error(s(311));
    i.lastRenderedReducer = e;
    var a = i.dispatch, o = i.pending, c = t.memoizedState;
    if (o !== null) {
      i.pending = null;
      var p = o = o.next;
      do
        c = e(c, p.action), p = p.next;
      while (p !== o);
      ln(c, t.memoizedState) || (gt = !0), t.memoizedState = c, t.baseQueue === null && (t.baseState = c), i.lastRenderedState = c;
    }
    return [c, a];
  }
  function hm(e, t, i) {
    var a = je, o = ct(), c = ze;
    if (c) {
      if (i === void 0) throw Error(s(407));
      i = i();
    } else i = t();
    var p = !ln(
      (Xe || o).memoizedState,
      i
    );
    if (p && (o.memoizedState = i, gt = !0), o = o.queue, Fu(xm.bind(null, a, o, e), [
      e
    ]), e = o.getSnapshot !== t || p || pt !== null && (pt.memoizedState.tag & 1) !== 0, xl(
      e ? 9 : 8,
      { destroy: void 0 },
      vm.bind(null, a, o, i, t),
      null
    ), e) {
      if (a.flags |= 2048, Ze === null) throw Error(s(349));
      c || (mi & 127) !== 0 || ym(a, t, i);
    }
    return i;
  }
  function ym(e, t, i) {
    e.flags |= 16384, e = { getSnapshot: t, value: i }, t = je.updateQueue, t === null ? (t = ss(), je.updateQueue = t, t.stores = [e]) : (i = t.stores, i === null ? t.stores = [e] : i.push(e));
  }
  function vm(e, t, i, a) {
    t.value = i, t.getSnapshot = a, bm(t) && Sm(e);
  }
  function xm(e, t, i) {
    return i(function() {
      bm(t) && Sm(e);
    });
  }
  function bm(e) {
    var t = e.getSnapshot;
    e = e.value;
    try {
      var i = t();
      return !ln(e, i);
    } catch {
      return !0;
    }
  }
  function Sm(e) {
    var t = ba(e, 2);
    t !== null && Qt(t, e, 2);
  }
  function qu(e) {
    var t = qt();
    if (typeof e == "function") {
      var i = e;
      if (e = i(), Na) {
        Ti(!0);
        try {
          i();
        } finally {
          Ti(!1);
        }
      }
    }
    return t.memoizedState = t.baseState = e, t.queue = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: hi,
      lastRenderedState: e
    }, t;
  }
  function _m(e, t, i, a) {
    return e.baseState = i, Bu(
      e,
      Xe,
      typeof a == "function" ? a : hi
    );
  }
  function hS(e, t, i, a, o) {
    if (ps(e)) throw Error(s(485));
    if (e = t.action, e !== null) {
      var c = {
        payload: o,
        action: e,
        next: null,
        isTransition: !0,
        status: "pending",
        value: null,
        reason: null,
        listeners: [],
        then: function(p) {
          c.listeners.push(p);
        }
      };
      re.T !== null ? i(!0) : c.isTransition = !1, a(c), i = t.pending, i === null ? (c.next = t.pending = c, Cm(t, c)) : (c.next = i.next, t.pending = i.next = c);
    }
  }
  function Cm(e, t) {
    var i = t.action, a = t.payload, o = e.state;
    if (t.isTransition) {
      var c = re.T, p = {};
      p.types = c !== null ? c.types : null, re.T = p;
      try {
        var m = i(o, a), C = re.S;
        C !== null && C(p, m), jm(e, t, m);
      } catch (D) {
        Gu(e, t, D);
      } finally {
        c !== null && p.types !== null && (c.types = p.types), re.T = c;
      }
    } else
      try {
        c = i(o, a), jm(e, t, c);
      } catch (D) {
        Gu(e, t, D);
      }
  }
  function jm(e, t, i) {
    i !== null && typeof i == "object" && typeof i.then == "function" ? i.then(
      function(a) {
        wm(e, t, a);
      },
      function(a) {
        return Gu(e, t, a);
      }
    ) : wm(e, t, i);
  }
  function wm(e, t, i) {
    t.status = "fulfilled", t.value = i, Rm(t), e.state = i, t = e.pending, t !== null && (i = t.next, i === t ? e.pending = null : (i = i.next, t.next = i, Cm(e, i)));
  }
  function Gu(e, t, i) {
    var a = e.pending;
    if (e.pending = null, a !== null) {
      a = a.next;
      do
        t.status = "rejected", t.reason = i, Rm(t), t = t.next;
      while (t !== a);
    }
    e.action = null;
  }
  function Rm(e) {
    e = e.listeners;
    for (var t = 0; t < e.length; t++) (0, e[t])();
  }
  function Em(e, t) {
    return t;
  }
  function Am(e, t) {
    if (ze) {
      var i = Ze.formState;
      if (i !== null) {
        e: {
          var a = je;
          if (ze) {
            if (Je) {
              t: {
                for (var o = Je, c = bn; o.nodeType !== 8; ) {
                  if (!c) {
                    o = null;
                    break t;
                  }
                  if (o = _n(
                    o.nextSibling
                  ), o === null) {
                    o = null;
                    break t;
                  }
                }
                c = o.data, o = c === "F!" || c === "F" ? o : null;
              }
              if (o) {
                Je = _n(
                  o.nextSibling
                ), a = o.data === "F!";
                break e;
              }
            }
            ki(a);
          }
          a = !1;
        }
        a && (t = i[0]);
      }
    }
    return i = qt(), i.memoizedState = i.baseState = t, a = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: Em,
      lastRenderedState: t
    }, i.queue = a, i = Ym.bind(
      null,
      je,
      a
    ), a.dispatch = i, a = qu(!1), c = Xu.bind(
      null,
      je,
      !1,
      a.queue
    ), a = qt(), o = {
      state: t,
      dispatch: null,
      action: e,
      pending: null
    }, a.queue = o, i = hS.bind(
      null,
      je,
      o,
      c,
      i
    ), o.dispatch = i, a.memoizedState = e, [t, i, !1];
  }
  function zm(e) {
    var t = ct();
    return Tm(t, Xe, e);
  }
  function Tm(e, t, i) {
    if (t = Bu(
      e,
      t,
      Em
    )[0], e = us(hi)[0], typeof t == "object" && t !== null && typeof t.then == "function")
      try {
        var a = Or(t);
      } catch (p) {
        throw p === ml ? es : p;
      }
    else a = t;
    t = ct();
    var o = t.queue, c = o.dispatch;
    return i !== t.memoizedState && (je.flags |= 2048, xl(
      9,
      { destroy: void 0 },
      yS.bind(null, o, i),
      null
    )), [a, c, e];
  }
  function yS(e, t) {
    e.action = t;
  }
  function Nm(e) {
    var t = ct(), i = Xe;
    if (i !== null)
      return Tm(t, i, e);
    ct(), t = t.memoizedState, i = ct();
    var a = i.queue.dispatch;
    return i.memoizedState = e, [t, a, !1];
  }
  function xl(e, t, i, a) {
    return e = { tag: e, create: i, deps: a, inst: t, next: null }, t = je.updateQueue, t === null && (t = ss(), je.updateQueue = t), i = t.lastEffect, i === null ? t.lastEffect = e.next = e : (a = i.next, i.next = e, e.next = a, t.lastEffect = e), e;
  }
  function Dm() {
    return ct().memoizedState;
  }
  function ds(e, t, i, a) {
    var o = qt();
    je.flags |= e, o.memoizedState = xl(
      1 | t,
      { destroy: void 0 },
      i,
      a === void 0 ? null : a
    );
  }
  function fs(e, t, i, a) {
    var o = ct();
    a = a === void 0 ? null : a;
    var c = o.memoizedState.inst;
    Xe !== null && a !== null && Mu(a, Xe.memoizedState.deps) ? o.memoizedState = xl(t, c, i, a) : (je.flags |= e, o.memoizedState = xl(
      1 | t,
      c,
      i,
      a
    ));
  }
  function Om(e, t) {
    ds(8390656, 8, e, t);
  }
  function Fu(e, t) {
    fs(2048, 8, e, t);
  }
  function vS(e) {
    je.flags |= 4;
    var t = je.updateQueue;
    if (t === null)
      t = ss(), je.updateQueue = t, t.events = [e];
    else {
      var i = t.events;
      i === null ? t.events = [e] : i.push(e);
    }
  }
  function Mm(e) {
    var t = ct().memoizedState;
    return vS({ ref: t, nextImpl: e }), function() {
      if ((Ge & 2) !== 0) throw Error(s(440));
      return t.impl.apply(void 0, arguments);
    };
  }
  function km(e, t) {
    return fs(4, 2, e, t);
  }
  function Hm(e, t) {
    return fs(4, 4, e, t);
  }
  function Um(e, t) {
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
  function Lm(e, t, i) {
    i = i != null ? i.concat([e]) : null, fs(4, 4, Um.bind(null, t, e), i);
  }
  function Ku() {
  }
  function Im(e, t) {
    var i = ct();
    t = t === void 0 ? null : t;
    var a = i.memoizedState;
    return t !== null && Mu(t, a[1]) ? a[0] : (i.memoizedState = [e, t], e);
  }
  function Bm(e, t) {
    var i = ct();
    t = t === void 0 ? null : t;
    var a = i.memoizedState;
    if (t !== null && Mu(t, a[1]))
      return a[0];
    if (a = e(), Na) {
      Ti(!0);
      try {
        e();
      } finally {
        Ti(!1);
      }
    }
    return i.memoizedState = [a, t], a;
  }
  function $u(e, t, i) {
    return i === void 0 || (mi & 1073741824) !== 0 && (Ue & 261930) === 0 ? e.memoizedState = t : (e.memoizedState = i, e = Zh(), je.lanes |= e, Yi |= e, i);
  }
  function Vm(e, t, i, a) {
    return ln(i, t) ? i : Vi.current !== null ? (e = $u(e, i, a), ln(e, t) || (gt = !0), e) : (mi & 106) === 0 || (mi & 1073741824) !== 0 && (Ue & 261930) === 0 ? (gt = !0, e.memoizedState = i) : (e = Zh(), je.lanes |= e, Yi |= e, t);
  }
  function qm(e, t, i, a, o) {
    var c = fe.p;
    fe.p = c !== 0 && 8 > c ? c : 8;
    var p = re.T, m = {};
    m.types = p !== null ? p.types : null, re.T = m, Xu(e, !1, t, i);
    try {
      var C = o(), D = re.S;
      if (D !== null && D(m, C), C !== null && typeof C == "object" && typeof C.then == "function") {
        var L = pS(
          C,
          a
        );
        Mr(
          e,
          t,
          L,
          un(e)
        );
      } else
        Mr(
          e,
          t,
          a,
          un(e)
        );
    } catch (F) {
      Mr(
        e,
        t,
        { then: function() {
        }, status: "rejected", reason: F },
        un()
      );
    } finally {
      fe.p = c, p !== null && m.types !== null && (p.types = m.types), re.T = p;
    }
  }
  function xS() {
  }
  function Yu(e, t, i, a) {
    if (e.tag !== 5) throw Error(s(476));
    var o = Gm(e).queue;
    qm(
      e,
      o,
      t,
      it,
      i === null ? xS : function() {
        return Fm(e), i(a);
      }
    );
  }
  function Gm(e) {
    var t = e.memoizedState;
    if (t !== null) return t;
    t = {
      memoizedState: it,
      baseState: it,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: hi,
        lastRenderedState: it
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
        lastRenderedReducer: hi,
        lastRenderedState: i
      },
      next: null
    }, e.memoizedState = t, e = e.alternate, e !== null && (e.memoizedState = t), t;
  }
  function Fm(e) {
    var t = Gm(e);
    t.next === null && (t = e.alternate.memoizedState), Mr(
      e,
      t.next.queue,
      {},
      un()
    );
  }
  function Pu() {
    return At(Ll);
  }
  function Km() {
    return ct().memoizedState;
  }
  function $m() {
    return ct().memoizedState;
  }
  function bS(e) {
    for (var t = e.return; t !== null; ) {
      switch (t.tag) {
        case 24:
        case 3:
          var i = un();
          e = Ii(i);
          var a = Bi(t, e, i);
          a !== null && (Qt(a, t, i), Ar(a, t, i)), t = { cache: _u() }, e.payload = t;
          return;
      }
      t = t.return;
    }
  }
  function SS(e, t, i) {
    var a = un();
    i = {
      lane: a,
      revertLane: 0,
      gesture: null,
      action: i,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, ps(e) ? Pm(t, i) : (i = pu(e, t, i, a), i !== null && (Qt(i, e, a), Xm(i, t, a)));
  }
  function Ym(e, t, i) {
    var a = un();
    Mr(e, t, i, a);
  }
  function Mr(e, t, i, a) {
    var o = {
      lane: a,
      revertLane: 0,
      gesture: null,
      action: i,
      hasEagerState: !1,
      eagerState: null,
      next: null
    };
    if (ps(e)) Pm(t, o);
    else {
      var c = e.alternate;
      if (e.lanes === 0 && (c === null || c.lanes === 0) && (c = t.lastRenderedReducer, c !== null))
        try {
          var p = t.lastRenderedState, m = c(p, i);
          if (o.hasEagerState = !0, o.eagerState = m, ln(m, p))
            return Fo(e, t, o, 0), Ze === null && Go(), !1;
        } catch {
        } finally {
        }
      if (i = pu(e, t, o, a), i !== null)
        return Qt(i, e, a), Xm(i, t, a), !0;
    }
    return !1;
  }
  function Xu(e, t, i, a) {
    if (a = {
      lane: 2,
      revertLane: Id(),
      gesture: null,
      action: a,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, ps(e)) {
      if (t) throw Error(s(479));
    } else
      t = pu(
        e,
        i,
        a,
        2
      ), t !== null && Qt(t, e, 2);
  }
  function ps(e) {
    var t = e.alternate;
    return e === je || t !== null && t === je;
  }
  function Pm(e, t) {
    yl = rs = !0;
    var i = e.pending;
    i === null ? t.next = t : (t.next = i.next, i.next = t), e.pending = t;
  }
  function Xm(e, t, i) {
    if ((i & 4194048) !== 0) {
      var a = t.lanes;
      a &= e.pendingLanes, i |= a, t.lanes = i, Zp(e, i);
    }
  }
  var gs = {
    readContext: At,
    use: cs,
    useCallback: lt,
    useContext: lt,
    useEffect: lt,
    useImperativeHandle: lt,
    useLayoutEffect: lt,
    useInsertionEffect: lt,
    useMemo: lt,
    useReducer: lt,
    useRef: lt,
    useState: lt,
    useDebugValue: lt,
    useDeferredValue: lt,
    useTransition: lt,
    useSyncExternalStore: lt,
    useId: lt,
    useHostTransitionStatus: lt,
    useFormState: lt,
    useActionState: lt,
    useOptimistic: lt,
    useMemoCache: lt,
    useCacheRefresh: lt,
    useEffectEvent: lt
  }, Zm = {
    readContext: At,
    use: cs,
    useCallback: function(e, t) {
      return qt().memoizedState = [
        e,
        t === void 0 ? null : t
      ], e;
    },
    useContext: At,
    useEffect: Om,
    useImperativeHandle: function(e, t, i) {
      i = i != null ? i.concat([e]) : null, ds(
        4194308,
        4,
        Um.bind(null, t, e),
        i
      );
    },
    useLayoutEffect: function(e, t) {
      return ds(4194308, 4, e, t);
    },
    useInsertionEffect: function(e, t) {
      ds(4, 2, e, t);
    },
    useMemo: function(e, t) {
      var i = qt();
      t = t === void 0 ? null : t;
      var a = e();
      if (Na) {
        Ti(!0);
        try {
          e();
        } finally {
          Ti(!1);
        }
      }
      return i.memoizedState = [a, t], a;
    },
    useReducer: function(e, t, i) {
      var a = qt();
      if (i !== void 0) {
        var o = i(t);
        if (Na) {
          Ti(!0);
          try {
            i(t);
          } finally {
            Ti(!1);
          }
        }
      } else o = t;
      return a.memoizedState = a.baseState = o, e = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: e,
        lastRenderedState: o
      }, a.queue = e, e = e.dispatch = SS.bind(
        null,
        je,
        e
      ), [a.memoizedState, e];
    },
    useRef: function(e) {
      var t = qt();
      return e = { current: e }, t.memoizedState = e;
    },
    useState: function(e) {
      e = qu(e);
      var t = e.queue, i = Ym.bind(null, je, t);
      return t.dispatch = i, [e.memoizedState, i];
    },
    useDebugValue: Ku,
    useDeferredValue: function(e, t) {
      var i = qt();
      return $u(i, e, t);
    },
    useTransition: function() {
      var e = qu(!1);
      return e = qm.bind(
        null,
        je,
        e.queue,
        !0,
        !1
      ), qt().memoizedState = e, [!1, e];
    },
    useSyncExternalStore: function(e, t, i) {
      var a = je, o = qt();
      if (ze) {
        if (i === void 0)
          throw Error(s(407));
        i = i();
      } else {
        if (i = t(), Ze === null)
          throw Error(s(349));
        (Ue & 127) !== 0 || ym(a, t, i);
      }
      o.memoizedState = i;
      var c = { value: i, getSnapshot: t };
      return o.queue = c, Om(xm.bind(null, a, c, e), [
        e
      ]), a.flags |= 2048, xl(
        9,
        { destroy: void 0 },
        vm.bind(
          null,
          a,
          c,
          i,
          t
        ),
        null
      ), i;
    },
    useId: function() {
      var e = qt(), t = Ze.identifierPrefix;
      if (ze) {
        var i = Gn, a = qn;
        i = (a & ~(1 << 32 - nn(a) - 1)).toString(32) + i, t = "_" + t + "R_" + i, i = os++, 0 < i && (t += "H" + i.toString(32)), t += "_";
      } else
        i = gS++, t = "_" + t + "r_" + i.toString(32) + "_";
      return e.memoizedState = t;
    },
    useHostTransitionStatus: Pu,
    useFormState: Am,
    useActionState: Am,
    useOptimistic: function(e) {
      var t = qt();
      t.memoizedState = t.baseState = e;
      var i = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: null,
        lastRenderedState: null
      };
      return t.queue = i, t = Xu.bind(
        null,
        je,
        !0,
        i
      ), i.dispatch = t, [e, t];
    },
    useMemoCache: Iu,
    useCacheRefresh: function() {
      return qt().memoizedState = bS.bind(
        null,
        je
      );
    },
    useEffectEvent: function(e) {
      var t = qt(), i = { impl: e };
      return t.memoizedState = i, function() {
        if ((Ge & 2) !== 0)
          throw Error(s(440));
        return i.impl.apply(void 0, arguments);
      };
    }
  }, Qm = {
    readContext: At,
    use: cs,
    useCallback: Im,
    useContext: At,
    useEffect: Fu,
    useImperativeHandle: Lm,
    useInsertionEffect: km,
    useLayoutEffect: Hm,
    useMemo: Bm,
    useReducer: us,
    useRef: Dm,
    useState: function() {
      return us(hi);
    },
    useDebugValue: Ku,
    useDeferredValue: function(e, t) {
      var i = ct();
      return Vm(
        i,
        Xe.memoizedState,
        e,
        t
      );
    },
    useTransition: function() {
      var e = us(hi)[0], t = ct().memoizedState;
      return [
        typeof e == "boolean" ? e : Or(e),
        t
      ];
    },
    useSyncExternalStore: hm,
    useId: Km,
    useHostTransitionStatus: Pu,
    useFormState: zm,
    useActionState: zm,
    useOptimistic: function(e, t) {
      var i = ct();
      return _m(i, Xe, e, t);
    },
    useMemoCache: Iu,
    useCacheRefresh: $m,
    useEffectEvent: Mm
  }, _S = {
    readContext: At,
    use: cs,
    useCallback: Im,
    useContext: At,
    useEffect: Fu,
    useImperativeHandle: Lm,
    useInsertionEffect: km,
    useLayoutEffect: Hm,
    useMemo: Bm,
    useReducer: Vu,
    useRef: Dm,
    useState: function() {
      return Vu(hi);
    },
    useDebugValue: Ku,
    useDeferredValue: function(e, t) {
      var i = ct();
      return Xe === null ? $u(i, e, t) : Vm(
        i,
        Xe.memoizedState,
        e,
        t
      );
    },
    useTransition: function() {
      var e = Vu(hi)[0], t = ct().memoizedState;
      return [
        typeof e == "boolean" ? e : Or(e),
        t
      ];
    },
    useSyncExternalStore: hm,
    useId: Km,
    useHostTransitionStatus: Pu,
    useFormState: Nm,
    useActionState: Nm,
    useOptimistic: function(e, t) {
      var i = ct();
      return Xe !== null ? _m(i, Xe, e, t) : (i.baseState = e, [e, i.queue.dispatch]);
    },
    useMemoCache: Iu,
    useCacheRefresh: $m,
    useEffectEvent: Mm
  };
  function Zu(e, t, i, a) {
    t = e.memoizedState, i = i(a, t), i = i == null ? t : B({}, t, i), e.memoizedState = i, e.lanes === 0 && (e.updateQueue.baseState = i);
  }
  var Qu = {
    enqueueSetState: function(e, t, i) {
      e = e._reactInternals;
      var a = un(), o = Ii(a);
      o.payload = t, i != null && (o.callback = i), t = Bi(e, o, a), t !== null && (Qt(t, e, a), Ar(t, e, a));
    },
    enqueueReplaceState: function(e, t, i) {
      e = e._reactInternals;
      var a = un(), o = Ii(a);
      o.tag = 1, o.payload = t, i != null && (o.callback = i), t = Bi(e, o, a), t !== null && (Qt(t, e, a), Ar(t, e, a));
    },
    enqueueForceUpdate: function(e, t) {
      e = e._reactInternals;
      var i = un(), a = Ii(i);
      a.tag = 2, t != null && (a.callback = t), t = Bi(e, a, i), t !== null && (Qt(t, e, i), Ar(t, e, i));
    }
  };
  function Jm(e, t, i, a, o, c, p) {
    return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(a, c, p) : t.prototype && t.prototype.isPureReactComponent ? !br(i, a) || !br(o, c) : !0;
  }
  function Wm(e, t, i, a) {
    e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(i, a), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(i, a), t.state !== e && Qu.enqueueReplaceState(t, t.state, null);
  }
  function Da(e, t) {
    var i = t;
    if ("ref" in t) {
      i = {};
      for (var a in t)
        a !== "ref" && (i[a] = t[a]);
    }
    if (e = e.defaultProps) {
      i === t && (i = B({}, i));
      for (var o in e)
        i[o] === void 0 && (i[o] = e[o]);
    }
    return i;
  }
  function eh(e) {
    qo(e);
  }
  function th(e) {
    console.error(e);
  }
  function nh(e) {
    qo(e);
  }
  function ms(e, t) {
    try {
      var i = e.onUncaughtError;
      i(t.value, { componentStack: t.stack });
    } catch (a) {
      setTimeout(function() {
        throw a;
      });
    }
  }
  function ih(e, t, i) {
    try {
      var a = e.onCaughtError;
      a(i.value, {
        componentStack: i.stack,
        errorBoundary: t.tag === 1 ? t.stateNode : null
      });
    } catch (o) {
      setTimeout(function() {
        throw o;
      });
    }
  }
  function Ju(e, t, i) {
    return i = Ii(i), i.tag = 3, i.payload = { element: null }, i.callback = function() {
      ms(e, t);
    }, i;
  }
  function ah(e) {
    return e = Ii(e), e.tag = 3, e;
  }
  function lh(e, t, i, a) {
    var o = i.type.getDerivedStateFromError;
    if (typeof o == "function") {
      var c = a.value;
      e.payload = function() {
        return o(c);
      }, e.callback = function() {
        ih(t, i, a);
      };
    }
    var p = i.stateNode;
    p !== null && typeof p.componentDidCatch == "function" && (e.callback = function() {
      ih(t, i, a), typeof o != "function" && (Pi === null ? Pi = /* @__PURE__ */ new Set([this]) : Pi.add(this));
      var m = a.stack;
      this.componentDidCatch(a.value, {
        componentStack: m !== null ? m : ""
      });
    });
  }
  function CS(e, t, i, a, o) {
    if (i.flags |= 32768, a !== null && typeof a == "object" && typeof a.then == "function") {
      if (t = i.alternate, t !== null && ja(
        t,
        i,
        o,
        !0
      ), i = zt.current, i !== null) {
        switch (i.tag) {
          case 31:
          case 13:
          case 19:
            return kt === null ? Hs() : i.alternate === null && rt === 0 && (rt = 3), i.flags &= -257, i.flags |= 65536, i.lanes = o, a === ts ? i.flags |= 16384 : (t = i.updateQueue, t === null ? i.updateQueue = /* @__PURE__ */ new Set([a]) : t.add(a), Hd(e, a, o)), !1;
          case 22:
            return i.flags |= 65536, a === ts ? i.flags |= 16384 : (t = i.updateQueue, t === null ? (t = {
              transitions: null,
              markerInstances: null,
              retryQueue: /* @__PURE__ */ new Set([a])
            }, i.updateQueue = t) : (i = t.retryQueue, i === null ? t.retryQueue = /* @__PURE__ */ new Set([a]) : i.add(a)), Hd(e, a, o)), !1;
        }
        throw Error(s(435, i.tag));
      }
      return Hd(e, a, o), Hs(), !1;
    }
    if (ze)
      return t = zt.current, t !== null ? ((t.flags & 65536) === 0 && (t.flags |= 256), t.flags |= 65536, t.lanes = o, a !== vu && (e = Error(s(422), { cause: a }), Cr(yn(e, i)))) : (a !== vu && (t = Error(s(423), {
        cause: a
      }), Cr(
        yn(t, i)
      )), e = e.current.alternate, e.flags |= 65536, o &= -o, e.lanes |= o, a = yn(a, i), o = Ju(
        e.stateNode,
        a,
        o
      ), Au(e, o), rt !== 4 && (rt = 2)), !1;
    var c = Error(s(520), { cause: a });
    if (c = yn(c, i), qr === null ? qr = [c] : qr.push(c), rt !== 4 && (rt = 2), t === null) return !0;
    a = yn(a, i), i = t;
    do {
      switch (i.tag) {
        case 3:
          return i.flags |= 65536, e = o & -o, i.lanes |= e, e = Ju(i.stateNode, a, e), Au(i, e), !1;
        case 1:
          if (t = i.type, c = i.stateNode, (i.flags & 128) === 0 && (typeof t.getDerivedStateFromError == "function" || c !== null && typeof c.componentDidCatch == "function" && (Pi === null || !Pi.has(c))))
            return i.flags |= 65536, o &= -o, i.lanes |= o, o = ah(o), lh(
              o,
              e,
              i,
              a
            ), Au(i, o), !1;
          break;
        case 22:
          if (i.memoizedState !== null)
            return i.flags |= 65536, !1;
      }
      i = i.return;
    } while (i !== null);
    return !1;
  }
  var Wu = Error(s(461)), gt = !1;
  function yt(e, t, i, a) {
    t.child = e === null ? cm(t, null, i, a) : Ta(
      t,
      e.child,
      i,
      a
    );
  }
  function rh(e, t, i, a, o) {
    i = i.render;
    var c = t.ref;
    if ("ref" in a) {
      var p = {};
      for (var m in a)
        m !== "ref" && (p[m] = a[m]);
    } else p = a;
    return wa(t), a = ku(
      e,
      t,
      i,
      p,
      c,
      o
    ), m = Hu(), e !== null && !gt ? (Uu(e, t, o), yi(e, t, o)) : (ze && m && Po(t), t.flags |= 1, yt(e, t, a, o), t.child);
  }
  function oh(e, t, i, a, o) {
    if (e === null) {
      var c = i.type;
      return typeof c == "function" && !gu(c) && c.defaultProps === void 0 && i.compare === null ? (t.tag = 15, t.type = c, sh(
        e,
        t,
        c,
        a,
        o
      )) : (e = $o(
        i.type,
        null,
        a,
        t,
        t.mode,
        o
      ), e.ref = t.ref, e.return = t, t.child = e);
    }
    if (c = e.child, !od(e, o)) {
      var p = c.memoizedProps;
      if (i = i.compare, i = i !== null ? i : br, i(p, a) && e.ref === t.ref)
        return yi(e, t, o);
    }
    return t.flags |= 1, e = di(c, a), e.ref = t.ref, e.return = t, t.child = e;
  }
  function sh(e, t, i, a, o) {
    if (e !== null) {
      var c = e.memoizedProps;
      if (br(c, a) && e.ref === t.ref)
        if (gt = !1, t.pendingProps = a = c, od(e, o))
          (e.flags & 131072) !== 0 && (gt = !0);
        else
          return t.lanes = e.lanes, yi(e, t, o);
    }
    return ed(
      e,
      t,
      i,
      a,
      o
    );
  }
  function ch(e, t, i, a) {
    var o = a.children, c = e !== null ? e.memoizedState : null;
    if (e === null && t.stateNode === null && (t.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), a.mode === "hidden") {
      if ((t.flags & 128) !== 0) {
        if (c = c !== null ? c.baseLanes | i : i, e !== null) {
          for (a = t.child = e.child, o = 0; a !== null; )
            o = o | a.lanes | a.childLanes, a = a.sibling;
          a = o & ~c;
        } else a = 0, t.child = null;
        return uh(
          e,
          t,
          c,
          i,
          a
        );
      }
      if ((i & 536870912) !== 0)
        t.memoizedState = { baseLanes: 0, cachePool: null }, e !== null && Wo(
          t,
          c !== null ? c.cachePool : null
        ), c !== null ? fm(t, c) : Tu(), pm(t);
      else
        return a = t.lanes = 536870912, uh(
          e,
          t,
          c !== null ? c.baseLanes | i : i,
          i,
          a
        );
    } else
      c !== null ? (Wo(t, c.cachePool), fm(t, c), Gi(), t.memoizedState = null) : (e !== null && Wo(t, null), Tu(), Gi());
    return yt(e, t, o, i), t.child;
  }
  function kr(e, t) {
    return e !== null && e.tag === 22 || t.stateNode !== null || (t.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), t.sibling;
  }
  function uh(e, t, i, a, o) {
    var c = ju();
    return c = c === null ? null : { parent: ft._currentValue, pool: c }, t.memoizedState = {
      baseLanes: i,
      cachePool: c
    }, e !== null && Wo(t, null), Tu(), pm(t), e !== null && ja(e, t, a, !0), t.childLanes = o, null;
  }
  function hs(e, t) {
    return t = ys(
      { mode: t.mode, children: t.children },
      e.mode
    ), t.ref = e.ref, e.child = t, t.return = e, t;
  }
  function dh(e, t, i) {
    return Ta(t, e.child, null, i), e = hs(t, t.pendingProps), e.flags |= 2, rn(t), t.memoizedState = null, e;
  }
  function jS(e, t, i) {
    var a = t.pendingProps, o = (t.flags & 128) !== 0;
    if (t.flags &= -129, e === null) {
      if (ze) {
        if (a.mode === "hidden")
          return e = hs(t, a), t.lanes = 536870912, e.memoizedState = { baseLanes: 0, cachePool: null }, kr(null, e);
        if (Du(t), (e = Je) ? (e = Uy(
          e,
          bn
        ), e = e !== null && e.data === "&" ? e : null, e !== null && (t.memoizedState = {
          dehydrated: e,
          treeContext: Oi !== null ? { id: qn, overflow: Gn } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, i = Pg(e), i.return = t, t.child = i, St = t, Je = null)) : e = null, e === null) throw ki(t);
        return t.lanes = 536870912, null;
      }
      return hs(t, a);
    }
    var c = e.memoizedState;
    if (c !== null) {
      var p = c.dehydrated;
      if (Du(t), o)
        if (t.flags & 256)
          t.flags &= -257, t = dh(
            e,
            t,
            i
          );
        else if (t.memoizedState !== null)
          t.child = e.child, t.flags |= 128, t = null;
        else throw Error(s(558));
      else if (gt || ja(e, t, i, !1), o = (i & e.childLanes) !== 0, gt || o) {
        if (Vi.current === null) {
          if (a = Ze, a !== null && (p = Qp(a, i), p !== 0 && p !== c.retryLane))
            throw c.retryLane = p, ba(e, p), Qt(a, e, p), Wu;
          Hs();
        }
        t = dh(
          e,
          t,
          i
        );
      } else
        e = c.treeContext, Je = _n(p.nextSibling), St = t, ze = !0, Mi = null, bn = !1, e !== null && Qg(t, e), t = hs(t, a), t.flags |= 134221824;
      return t;
    }
    return e = di(e.child, {
      mode: a.mode,
      children: a.children
    }), e.ref = t.ref, t.child = e, e.return = t, e;
  }
  function bl(e, t) {
    var i = t.ref;
    if (i === null)
      e !== null && e.ref !== null && (t.flags |= 4194816);
    else {
      if (typeof i != "function" && typeof i != "object")
        throw Error(s(284));
      (e === null || e.ref !== i) && (t.flags |= 4194816);
    }
  }
  function ed(e, t, i, a, o) {
    return wa(t), i = ku(
      e,
      t,
      i,
      a,
      void 0,
      o
    ), a = Hu(), e !== null && !gt ? (Uu(e, t, o), yi(e, t, o)) : (ze && a && Po(t), t.flags |= 1, yt(e, t, i, o), t.child);
  }
  function fh(e, t, i, a, o, c) {
    return wa(t), t.updateQueue = null, i = mm(
      t,
      a,
      i,
      o
    ), gm(e), a = Hu(), e !== null && !gt ? (Uu(e, t, c), yi(e, t, c)) : (ze && a && Po(t), t.flags |= 1, yt(e, t, i, c), t.child);
  }
  function ph(e, t, i, a, o) {
    if (wa(t), t.stateNode === null) {
      var c = ul, p = i.contextType;
      typeof p == "object" && p !== null && (c = At(p)), c = new i(a, c), t.memoizedState = c.state !== null && c.state !== void 0 ? c.state : null, c.updater = Qu, t.stateNode = c, c._reactInternals = t, c = t.stateNode, c.props = a, c.state = t.memoizedState, c.refs = {}, Ru(t), p = i.contextType, c.context = typeof p == "object" && p !== null ? At(p) : ul, c.state = t.memoizedState, p = i.getDerivedStateFromProps, typeof p == "function" && (Zu(
        t,
        i,
        p,
        a
      ), c.state = t.memoizedState), typeof i.getDerivedStateFromProps == "function" || typeof c.getSnapshotBeforeUpdate == "function" || typeof c.UNSAFE_componentWillMount != "function" && typeof c.componentWillMount != "function" || (p = c.state, typeof c.componentWillMount == "function" && c.componentWillMount(), typeof c.UNSAFE_componentWillMount == "function" && c.UNSAFE_componentWillMount(), p !== c.state && Qu.enqueueReplaceState(c, c.state, null), Tr(t, a, c, o), zr(), c.state = t.memoizedState), typeof c.componentDidMount == "function" && (t.flags |= 4194308), a = !0;
    } else if (e === null) {
      c = t.stateNode;
      var m = t.memoizedProps, C = Da(i, m);
      c.props = C;
      var D = c.context, L = i.contextType;
      p = ul, typeof L == "object" && L !== null && (p = At(L));
      var F = i.getDerivedStateFromProps;
      L = typeof F == "function" || typeof c.getSnapshotBeforeUpdate == "function", m = t.pendingProps !== m, L || typeof c.UNSAFE_componentWillReceiveProps != "function" && typeof c.componentWillReceiveProps != "function" || (m || D !== p) && Wm(
        t,
        c,
        a,
        p
      ), Li = !1;
      var T = t.memoizedState;
      c.state = T, Tr(t, a, c, o), zr(), D = t.memoizedState, m || T !== D || Li ? (typeof F == "function" && (Zu(
        t,
        i,
        F,
        a
      ), D = t.memoizedState), (C = Li || Jm(
        t,
        i,
        C,
        a,
        T,
        D,
        p
      )) ? (L || typeof c.UNSAFE_componentWillMount != "function" && typeof c.componentWillMount != "function" || (typeof c.componentWillMount == "function" && c.componentWillMount(), typeof c.UNSAFE_componentWillMount == "function" && c.UNSAFE_componentWillMount()), typeof c.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof c.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = a, t.memoizedState = D), c.props = a, c.state = D, c.context = p, a = C) : (typeof c.componentDidMount == "function" && (t.flags |= 4194308), a = !1);
    } else {
      c = t.stateNode, Eu(e, t), p = t.memoizedProps, L = Da(i, p), c.props = L, F = t.pendingProps, T = c.context, D = i.contextType, C = ul, typeof D == "object" && D !== null && (C = At(D)), m = i.getDerivedStateFromProps, (D = typeof m == "function" || typeof c.getSnapshotBeforeUpdate == "function") || typeof c.UNSAFE_componentWillReceiveProps != "function" && typeof c.componentWillReceiveProps != "function" || (p !== F || T !== C) && Wm(
        t,
        c,
        a,
        C
      ), Li = !1, T = t.memoizedState, c.state = T, Tr(t, a, c, o), zr();
      var H = t.memoizedState;
      p !== F || T !== H || Li || e !== null && e.dependencies !== null && Qo(e.dependencies) ? (typeof m == "function" && (Zu(
        t,
        i,
        m,
        a
      ), H = t.memoizedState), (L = Li || Jm(
        t,
        i,
        L,
        a,
        T,
        H,
        C
      ) || e !== null && e.dependencies !== null && Qo(e.dependencies)) ? (D || typeof c.UNSAFE_componentWillUpdate != "function" && typeof c.componentWillUpdate != "function" || (typeof c.componentWillUpdate == "function" && c.componentWillUpdate(a, H, C), typeof c.UNSAFE_componentWillUpdate == "function" && c.UNSAFE_componentWillUpdate(
        a,
        H,
        C
      )), typeof c.componentDidUpdate == "function" && (t.flags |= 4), typeof c.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof c.componentDidUpdate != "function" || p === e.memoizedProps && T === e.memoizedState || (t.flags |= 4), typeof c.getSnapshotBeforeUpdate != "function" || p === e.memoizedProps && T === e.memoizedState || (t.flags |= 1024), t.memoizedProps = a, t.memoizedState = H), c.props = a, c.state = H, c.context = C, a = L) : (typeof c.componentDidUpdate != "function" || p === e.memoizedProps && T === e.memoizedState || (t.flags |= 4), typeof c.getSnapshotBeforeUpdate != "function" || p === e.memoizedProps && T === e.memoizedState || (t.flags |= 1024), a = !1);
    }
    return c = a, bl(e, t), a = (t.flags & 128) !== 0, c || a ? (c = t.stateNode, i = a && typeof i.getDerivedStateFromError != "function" ? null : c.render(), t.flags |= 1, e !== null && a ? (t.child = Ta(
      t,
      e.child,
      null,
      o
    ), t.child = Ta(
      t,
      null,
      i,
      o
    )) : yt(e, t, i, o), t.memoizedState = c.state, e = t.child) : e = yi(
      e,
      t,
      o
    ), e;
  }
  function gh(e, t, i, a) {
    return _a(), t.flags |= 256, yt(e, t, i, a), t.child;
  }
  var td = {
    dehydrated: null,
    treeContext: null,
    retryLane: 0,
    hydrationErrors: null
  };
  function nd(e) {
    return { baseLanes: e, cachePool: im() };
  }
  function id(e, t, i) {
    return e = e !== null ? e.childLanes & ~i : 0, t && (e |= cn), e;
  }
  function mh(e, t, i) {
    var a = t.pendingProps, o = !1, c = (t.flags & 128) !== 0, p;
    if ((p = c) || (p = e !== null && e.memoizedState === null ? !1 : (Tt.current & 2) !== 0), p && (o = !0, t.flags &= -129), p = (t.flags & 32) !== 0, t.flags &= -33, e === null) {
      if (ze) {
        if (o ? qi(t) : Gi(), (e = Je) ? (e = Uy(
          e,
          bn
        ), e = e !== null && e.data !== "&" ? e : null, e !== null && (t.memoizedState = {
          dehydrated: e,
          treeContext: Oi !== null ? { id: qn, overflow: Gn } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, i = Pg(e), i.return = t, t.child = i, St = t, Je = null)) : e = null, e === null) throw ki(t);
        return nf(e) ? t.lanes = 32 : t.lanes = 536870912, null;
      }
      return c = a.children, a = a.fallback, o ? (Gi(), o = t.mode, c = ys(
        { mode: "hidden", children: c },
        o
      ), a = Sa(
        a,
        o,
        i,
        null
      ), c.return = t, a.return = t, c.sibling = a, t.child = c, a = t.child, a.memoizedState = nd(i), a.childLanes = id(
        e,
        p,
        i
      ), t.memoizedState = td, kr(null, a)) : (qi(t), ad(t, c));
    }
    var m = e.memoizedState;
    if (m !== null) {
      var C = m.dehydrated;
      if (C !== null)
        return wS(
          e,
          t,
          c,
          p,
          a,
          C,
          m,
          i
        );
    }
    return o ? (Gi(), o = a.fallback, c = t.mode, m = e.child, C = m.sibling, a = di(m, {
      mode: "hidden",
      children: a.children
    }), a.subtreeFlags = m.subtreeFlags & 1206910976, C !== null ? o = di(C, o) : (o = Sa(
      o,
      c,
      i,
      null
    ), o.flags |= 2), o.return = t, a.return = t, a.sibling = o, t.child = a, kr(null, a), a = t.child, o = e.child.memoizedState, o === null ? o = nd(i) : (c = o.cachePool, c !== null ? (m = ft._currentValue, c = c.parent !== m ? { parent: m, pool: m } : c) : c = im(), o = {
      baseLanes: o.baseLanes | i,
      cachePool: c
    }), a.memoizedState = o, a.childLanes = id(
      e,
      p,
      i
    ), t.memoizedState = td, kr(e.child, a)) : (qi(t), i = e.child, e = i.sibling, i = di(i, {
      mode: "visible",
      children: a.children
    }), i.return = t, i.sibling = null, e !== null && (p = t.deletions, p === null ? (t.deletions = [e], t.flags |= 16) : p.push(e)), t.child = i, t.memoizedState = null, i);
  }
  function ad(e, t) {
    return t = ys(
      { mode: "visible", children: t },
      e.mode
    ), t.return = e, e.child = t;
  }
  function ys(e, t) {
    return e = Yt(22, e, null, t), e.lanes = 0, e;
  }
  function vs(e, t, i) {
    return Ta(t, e.child, null, i), e = ad(
      t,
      t.pendingProps.children
    ), e.flags |= 2, t.memoizedState = null, e;
  }
  function wS(e, t, i, a, o, c, p, m) {
    if (i)
      return t.flags & 256 ? (qi(t), t.flags &= -257, vs(
        e,
        t,
        m
      )) : t.memoizedState !== null ? (Gi(), t.child = e.child, t.flags |= 128, null) : (Gi(), c = o.fallback, p = t.mode, o = ys(
        { mode: "visible", children: o.children },
        p
      ), c = Sa(
        c,
        p,
        m,
        null
      ), c.flags |= 2, o.return = t, c.return = t, o.sibling = c, t.child = o, Ta(t, e.child, null, m), o = t.child, o.memoizedState = nd(m), o.childLanes = id(
        e,
        a,
        m
      ), t.memoizedState = td, kr(null, o));
    if (qi(t), nf(c)) {
      if (a = c.nextSibling && c.nextSibling.dataset, a) var C = a.dgst;
      return a = C, a !== "" && (o = Error(s(419)), o.stack = "", o.digest = a, Cr({ value: o, source: null, stack: null })), vs(
        e,
        t,
        m
      );
    }
    if (gt || ja(e, t, m, !1), a = (m & e.childLanes) !== 0, gt || a) {
      if (Vi.current !== null)
        return vs(
          e,
          t,
          m
        );
      if (a = Ze, a !== null && (o = Qp(
        a,
        m
      ), o !== 0 && o !== p.retryLane))
        throw p.retryLane = o, ba(e, o), Qt(a, e, o), Wu;
      return tf(c) || Hs(), vs(
        e,
        t,
        m
      );
    }
    return tf(c) ? (t.flags |= 192, t.child = e.child, null) : (e = p.treeContext, Je = _n(c.nextSibling), St = t, ze = !0, Mi = null, bn = !1, e !== null && Qg(t, e), t = ad(
      t,
      o.children
    ), t.flags |= 134221824, t);
  }
  function hh(e, t, i) {
    e.lanes |= t;
    var a = e.alternate;
    a !== null && (a.lanes |= t), Zo(e.return, t, i);
  }
  function yh(e) {
    for (var t = null; e !== null; ) {
      var i = e.alternate;
      i !== null && ls(i) === null && (t = e), e = e.sibling;
    }
    return t;
  }
  function xs(e, t, i, a, o, c) {
    var p = e.memoizedState;
    p === null ? e.memoizedState = {
      isBackwards: t,
      rendering: null,
      renderingStartTime: 0,
      last: a,
      tail: i,
      tailMode: o,
      treeForkCount: c
    } : (p.isBackwards = t, p.rendering = null, p.renderingStartTime = 0, p.last = a, p.tail = i, p.tailMode = o, p.treeForkCount = c);
  }
  function ld(e) {
    var t = e.child;
    for (e.child = null; t !== null; ) {
      var i = t.sibling;
      t.sibling = e.child, e.child = t, t = i;
    }
  }
  function rd(e, t, i) {
    var a = t.pendingProps, o = a.revealOrder, c = a.tail;
    a = a.children;
    var p = Tt.current;
    if (t.flags & 128)
      return Nr(t, p), null;
    var m = (p & 2) !== 0;
    if (m ? (p = p & 1 | 2, t.flags |= 128) : p &= 1, Nr(t, p), o === "backwards" && e !== null ? (ld(e), yt(e, t, a, i), ld(e)) : yt(e, t, a, i), a = ze ? _r : 0, !m && e !== null && (e.flags & 128) !== 0)
      e: for (e = t.child; e !== null; ) {
        if (e.tag === 13)
          e.memoizedState !== null && hh(e, i, t);
        else if (e.tag === 19)
          hh(e, i, t);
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
    switch (o) {
      case "backwards":
        i = yh(t.child), i === null ? (o = t.child, t.child = null) : (o = i.sibling, i.sibling = null, ld(t)), xs(
          t,
          !0,
          o,
          null,
          c,
          a
        );
        break;
      case "unstable_legacy-backwards":
        for (i = null, o = t.child, t.child = null; o !== null; ) {
          if (e = o.alternate, e !== null && ls(e) === null) {
            t.child = o;
            break;
          }
          e = o.sibling, o.sibling = i, i = o, o = e;
        }
        xs(
          t,
          !0,
          i,
          null,
          c,
          a
        );
        break;
      case "together":
        xs(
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
        i = yh(t.child), i === null ? (o = t.child, t.child = null) : (o = i.sibling, i.sibling = null), xs(
          t,
          !1,
          o,
          i,
          c,
          a
        );
    }
    return t.child;
  }
  function vh(e, t, i) {
    var a = t.pendingProps;
    return Hi(t, t.type, a.value), yt(e, t, a.children, i), t.child;
  }
  function yi(e, t, i) {
    if (e !== null && (t.dependencies = e.dependencies), Yi |= t.lanes, (i & t.childLanes) === 0)
      if (e !== null) {
        if (ja(
          e,
          t,
          i,
          !1
        ), (i & t.childLanes) === 0)
          return null;
      } else return null;
    if (e !== null && t.child !== e.child)
      throw Error(s(153));
    if (t.child !== null) {
      for (e = t.child, i = di(e, e.pendingProps), t.child = i, i.return = t; e.sibling !== null; )
        e = e.sibling, i = i.sibling = di(e, e.pendingProps), i.return = t;
      i.sibling = null;
    }
    return t.child;
  }
  function od(e, t) {
    return (e.lanes & t) !== 0 ? !0 : (e = e.dependencies, !!(e !== null && Qo(e)));
  }
  function RS(e, t, i) {
    switch (t.tag) {
      case 3:
        zn(t, t.stateNode.containerInfo), Hi(t, ft, e.memoizedState.cache), _a();
        break;
      case 27:
      case 5:
        Re(t);
        break;
      case 4:
        zn(t, t.stateNode.containerInfo);
        break;
      case 10:
        Hi(
          t,
          t.type,
          t.memoizedProps.value
        );
        break;
      case 31:
        if (t.memoizedState !== null)
          return t.flags |= 128, Du(t), null;
        break;
      case 13:
        var a = t.memoizedState;
        if (a !== null) {
          if (a.dehydrated !== null)
            return qi(t), t.flags |= 128, null;
          a = ja(
            e,
            t,
            i,
            !1
          );
          var o = t.child.childLanes;
          return a || (i & o) !== 0 ? mh(e, t, i) : (qi(t), e = yi(
            e,
            t,
            i
          ), e !== null ? e.sibling : null);
        }
        qi(t);
        break;
      case 19:
        if (t.flags & 128)
          return rd(
            e,
            t,
            i
          );
        if (o = (e.flags & 128) !== 0, a = (i & t.childLanes) !== 0, a || (ja(
          e,
          t,
          i,
          !1
        ), a = (i & t.childLanes) !== 0), o) {
          if (a)
            return rd(
              e,
              t,
              i
            );
          t.flags |= 128;
        }
        if (o = t.memoizedState, o !== null && (o.rendering = null, o.tail = null, o.lastEffect = null), Nr(t, Tt.current), a) break;
        return null;
      case 22:
        return t.lanes = 0, ch(
          e,
          t,
          i,
          t.pendingProps
        );
      case 24:
        Hi(t, ft, e.memoizedState.cache);
    }
    return yi(e, t, i);
  }
  function xh(e, t, i) {
    if (e !== null)
      if (e.memoizedProps !== t.pendingProps)
        gt = !0;
      else {
        if (!od(e, i) && (t.flags & 128) === 0)
          return gt = !1, RS(
            e,
            t,
            i
          );
        gt = (e.flags & 131072) !== 0;
      }
    else
      gt = !1, ze && (t.flags & 1048576) !== 0 && Zg(t, _r, t.index);
    switch (t.lanes = 0, t.tag) {
      case 16:
        e: {
          var a = t.pendingProps;
          if (e = Aa(t.elementType), t.type = e, typeof e == "function")
            gu(e) ? (a = Da(e, a), t.tag = 1, t = ph(
              null,
              t,
              e,
              a,
              i
            )) : (t.tag = 0, t = ed(
              null,
              t,
              e,
              a,
              i
            ));
          else {
            if (e != null) {
              var o = e.$$typeof;
              if (o === Q) {
                t.tag = 11, t = rh(
                  null,
                  t,
                  e,
                  a,
                  i
                );
                break e;
              } else if (o === se) {
                t.tag = 14, t = oh(
                  null,
                  t,
                  e,
                  a,
                  i
                );
                break e;
              } else if (o === Oe) {
                t.tag = 10, t.type = e, t = vh(
                  null,
                  t,
                  i
                );
                break e;
              }
            }
            throw t = Se(e) || e, Error(s(306, t, ""));
          }
        }
        return t;
      case 0:
        return ed(
          e,
          t,
          t.type,
          t.pendingProps,
          i
        );
      case 1:
        return a = t.type, o = Da(
          a,
          t.pendingProps
        ), ph(
          e,
          t,
          a,
          o,
          i
        );
      case 3:
        e: {
          if (zn(
            t,
            t.stateNode.containerInfo
          ), e === null) throw Error(s(387));
          a = t.pendingProps;
          var c = t.memoizedState;
          o = c.element, Eu(e, t), Tr(t, a, null, i);
          var p = t.memoizedState;
          if (a = p.cache, Hi(t, ft, a), a !== c.cache && Su(
            t,
            [ft],
            i,
            !0
          ), zr(), a = p.element, c.isDehydrated)
            if (c = {
              element: a,
              isDehydrated: !1,
              cache: p.cache
            }, t.updateQueue.baseState = c, t.memoizedState = c, t.flags & 256) {
              t = gh(
                e,
                t,
                a,
                i
              );
              break e;
            } else if (a !== o) {
              o = yn(
                Error(s(424)),
                t
              ), Cr(o), t = gh(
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
              for (Je = _n(e.firstChild), St = t, ze = !0, Mi = null, bn = !0, i = cm(
                t,
                null,
                a,
                i
              ), t.child = i; i; )
                i.flags = i.flags & -3 | 134221824, i = i.sibling;
            }
          else {
            if (_a(), a === o) {
              t = yi(
                e,
                t,
                i
              );
              break e;
            }
            yt(e, t, a, i);
          }
          t = t.child;
        }
        return t;
      case 26:
        return bl(e, t), e === null ? (i = Fy(
          t.type,
          null,
          t.pendingProps,
          null
        )) ? t.memoizedState = i : ze || (t.stateNode = Cy(
          t.type,
          t.pendingProps,
          Bt.current,
          t
        )) : t.memoizedState = Fy(
          t.type,
          e.memoizedProps,
          t.pendingProps,
          e.memoizedState
        ), null;
      case 27:
        return Re(t), e === null && ze && (a = t.stateNode = By(
          t.type,
          t.pendingProps,
          Bt.current
        ), St = t, bn = !0, o = Je, Qi(t.type) ? (af = o, Je = _n(a.firstChild)) : Je = o), yt(
          e,
          t,
          t.pendingProps.children,
          i
        ), bl(e, t), e === null && (t.flags |= 4194304), t.child;
      case 5:
        return e === null && ze && ((o = a = Je) && (a = b1(
          a,
          t.type,
          t.pendingProps,
          bn
        ), a !== null ? (t.stateNode = a, St = t, Je = _n(a.firstChild), bn = !1, o = !0) : o = !1), o || ki(t)), Re(t), o = t.type, c = t.pendingProps, p = e !== null ? e.memoizedProps : null, a = c.children, Pd(o, c) ? a = null : p !== null && Pd(o, p) && (t.flags |= 32), t.memoizedState !== null && (o = ku(
          e,
          t,
          mS,
          null,
          null,
          i
        ), Ll._currentValue = o), bl(e, t), yt(e, t, a, i), t.child;
      case 6:
        return e === null && ze && ((e = i = Je) && (i = S1(
          i,
          t.pendingProps,
          bn
        ), i !== null ? (t.stateNode = i, St = t, Je = null, e = !0) : e = !1), e || ki(t)), null;
      case 13:
        return mh(e, t, i);
      case 4:
        return zn(
          t,
          t.stateNode.containerInfo
        ), a = t.pendingProps, e === null ? t.child = Ta(
          t,
          null,
          a,
          i
        ) : yt(e, t, a, i), t.child;
      case 11:
        return rh(
          e,
          t,
          t.type,
          t.pendingProps,
          i
        );
      case 7:
        return a = t.pendingProps, bl(e, t), yt(e, t, a, i), t.child;
      case 8:
        return yt(
          e,
          t,
          t.pendingProps.children,
          i
        ), t.child;
      case 12:
        return yt(
          e,
          t,
          t.pendingProps.children,
          i
        ), t.child;
      case 10:
        return vh(e, t, i);
      case 9:
        return o = t.type._context, a = t.pendingProps.children, wa(t), o = At(o), a = a(o), t.flags |= 1, yt(e, t, a, i), t.child;
      case 14:
        return oh(
          e,
          t,
          t.type,
          t.pendingProps,
          i
        );
      case 15:
        return sh(
          e,
          t,
          t.type,
          t.pendingProps,
          i
        );
      case 19:
        return rd(e, t, i);
      case 31:
        return jS(e, t, i);
      case 22:
        return ch(
          e,
          t,
          i,
          t.pendingProps
        );
      case 24:
        return wa(t), a = At(ft), e === null ? (o = ju(), o === null && (o = Ze, c = _u(), o.pooledCache = c, c.refCount++, c !== null && (o.pooledCacheLanes |= i), o = c), t.memoizedState = { parent: a, cache: o }, Ru(t), Hi(t, ft, o)) : ((e.lanes & i) !== 0 && (Eu(e, t), Tr(t, null, null, i), zr()), o = e.memoizedState, c = t.memoizedState, o.parent !== a ? (o = { parent: a, cache: a }, t.memoizedState = o, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = o), Hi(t, ft, a)) : (a = c.cache, Hi(t, ft, a), a !== o.cache && Su(
          t,
          [ft],
          i,
          !0
        ))), yt(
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
        }), a = t.pendingProps, a.name != null && a.name !== "auto" ? t.flags |= e === null ? 18882560 : 18874368 : ze && Po(t), e !== null && e.memoizedProps.name !== a.name ? t.flags |= 4194816 : bl(e, t), yt(e, t, a.children, i), t.child;
      case 29:
        throw t.pendingProps;
    }
    throw Error(s(156, t.tag));
  }
  function vi(e) {
    e.flags |= 4;
  }
  function sd(e, t, i, a, o) {
    var c;
    if ((c = (e.mode & 32) !== 0) && (c = i === null ? Py(t, a) : Py(t, a) && (a.src !== i.src || a.srcSet !== i.srcSet)), c) {
      if (e.flags |= 16777216, (o & 335544128) === o)
        if (e.stateNode.complete) e.flags |= 8192;
        else if (ey()) e.flags |= 8192;
        else
          throw za = ts, wu;
    } else e.flags &= -16777217;
  }
  function bh(e, t) {
    if (t.type !== "stylesheet" || (t.state.loading & 4) !== 0)
      e.flags &= -16777217;
    else if (e.flags |= 16777216, !Xy(t))
      if (ey()) e.flags |= 8192;
      else
        throw za = ts, wu;
  }
  function bs(e, t) {
    t !== null && (e.flags |= 4), e.flags & 16384 && (t = e.tag !== 22 ? Pp() : 536870912, e.lanes |= t, wl |= t);
  }
  function Hr(e, t) {
    if (!ze)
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
  function We(e) {
    var t = e.alternate !== null && e.alternate.child === e.child, i = 0, a = 0;
    if (t)
      for (var o = e.child; o !== null; )
        i |= o.lanes | o.childLanes, a |= o.subtreeFlags & 1206910976, a |= o.flags & 1206910976, o.return = e, o = o.sibling;
    else
      for (o = e.child; o !== null; )
        i |= o.lanes | o.childLanes, a |= o.subtreeFlags, a |= o.flags, o.return = e, o = o.sibling;
    return e.subtreeFlags |= a, e.childLanes = i, t;
  }
  function ES(e, t, i) {
    var a = t.pendingProps;
    switch (yu(t), t.tag) {
      case 16:
      case 15:
      case 0:
      case 11:
      case 7:
      case 8:
      case 12:
      case 9:
      case 14:
        return We(t), null;
      case 1:
        return We(t), null;
      case 3:
        return i = t.stateNode, a = null, e !== null && (a = e.memoizedState.cache), t.memoizedState.cache !== a && (t.flags |= 2048), gi(ft), W(), i.pendingContext && (i.context = i.pendingContext, i.pendingContext = null), (e === null || e.child === null) && (pl(t) ? vi(t) : e === null || e.memoizedState.isDehydrated && (t.flags & 256) === 0 || (t.flags |= 1024, xu())), We(t), null;
      case 26:
        var o = t.type, c = t.memoizedState;
        return e === null ? (vi(t), c !== null ? (We(t), bh(t, c)) : (We(t), sd(
          t,
          o,
          null,
          a,
          i
        ))) : c ? c !== e.memoizedState ? (vi(t), We(t), bh(t, c)) : (We(t), t.flags &= -16777217) : (e = e.memoizedProps, e !== a && vi(t), We(t), sd(
          t,
          o,
          e,
          a,
          i
        )), null;
      case 27:
        if (dt(t), i = Bt.current, o = t.type, e !== null && t.stateNode != null)
          e.memoizedProps !== a && vi(t);
        else {
          if (!a) {
            if (t.stateNode === null)
              throw Error(s(166));
            return We(t), t.subtreeFlags &= -33554433, null;
          }
          e = Qe.current, pl(t) ? Jg(t) : (e = By(o, a, i), t.stateNode = e, vi(t));
        }
        return We(t), t.subtreeFlags &= -33554433, null;
      case 5:
        if (dt(t), o = t.type, e !== null && t.stateNode != null)
          e.memoizedProps !== a && vi(t);
        else {
          if (!a) {
            if (t.stateNode === null)
              throw Error(s(166));
            return We(t), t.subtreeFlags &= -33554433, null;
          }
          if (c = Qe.current, pl(t))
            Jg(t);
          else {
            var p = Yr(
              Bt.current
            );
            switch (c) {
              case 1:
                c = p.createElementNS(
                  "http://www.w3.org/2000/svg",
                  o
                );
                break;
              case 2:
                c = p.createElementNS(
                  "http://www.w3.org/1998/Math/MathML",
                  o
                );
                break;
              default:
                switch (o) {
                  case "svg":
                    c = p.createElementNS(
                      "http://www.w3.org/2000/svg",
                      o
                    );
                    break;
                  case "math":
                    c = p.createElementNS(
                      "http://www.w3.org/1998/Math/MathML",
                      o
                    );
                    break;
                  case "script":
                    c = p.createElement("div"), c.innerHTML = "<script><\/script>", c = c.removeChild(
                      c.firstChild
                    );
                    break;
                  case "select":
                    c = typeof a.is == "string" ? p.createElement("select", {
                      is: a.is
                    }) : p.createElement("select"), a.multiple ? c.multiple = !0 : a.size && (c.size = a.size);
                    break;
                  default:
                    c = typeof a.is == "string" ? p.createElement(o, { is: a.is }) : p.createElement(o);
                }
            }
            c[Et] = t, c[$t] = a;
            e: for (p = t.child; p !== null; ) {
              if (p.tag === 5 || p.tag === 6)
                c.appendChild(p.stateNode);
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
            t.stateNode = c;
            e: switch (Dt(c, o, a), o) {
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
            a && vi(t);
          }
        }
        return We(t), t.subtreeFlags &= -33554433, sd(
          t,
          t.type,
          e === null ? null : e.memoizedProps,
          t.pendingProps,
          i
        ), null;
      case 6:
        if (e && t.stateNode != null)
          e.memoizedProps !== a && vi(t);
        else {
          if (typeof a != "string" && t.stateNode === null)
            throw Error(s(166));
          if (e = Bt.current, pl(t)) {
            if (e = t.stateNode, i = t.memoizedProps, a = null, o = St, o !== null)
              switch (o.tag) {
                case 27:
                case 5:
                  a = o.memoizedProps;
              }
            e[Et] = t, e = !!(e.nodeValue === i || a !== null && a.suppressHydrationWarning === !0 || xy(e.nodeValue, i)), e || ki(t, !0);
          } else
            e = Yr(e).createTextNode(
              a
            ), e[Et] = t, t.stateNode = e;
        }
        return We(t), null;
      case 31:
        if (i = t.memoizedState, e === null || e.memoizedState !== null) {
          if (a = pl(t), i !== null) {
            if (e === null) {
              if (!a) throw Error(s(318));
              if (e = t.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(s(557));
              e[Et] = t;
            } else
              _a(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            We(t), e = !1;
          } else
            i = xu(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = i), e = !0;
          if (!e)
            return t.flags & 256 ? (rn(t), t) : (rn(t), null);
          if ((t.flags & 128) !== 0)
            throw Error(s(558));
        }
        return We(t), null;
      case 13:
        if (a = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
          if (o = pl(t), a !== null && a.dehydrated !== null) {
            if (e === null) {
              if (!o) throw Error(s(318));
              if (o = t.memoizedState, o = o !== null ? o.dehydrated : null, !o) throw Error(s(317));
              o[Et] = t;
            } else
              _a(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            We(t), o = !1;
          } else
            o = xu(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = o), o = !0;
          if (!o)
            return t.flags & 256 ? (rn(t), t) : (rn(t), null);
        }
        return rn(t), (t.flags & 128) !== 0 ? (t.lanes = i, t) : (i = a !== null, e = e !== null && e.memoizedState !== null, i && (a = t.child, o = null, a.alternate !== null && a.alternate.memoizedState !== null && a.alternate.memoizedState.cachePool !== null && (o = a.alternate.memoizedState.cachePool.pool), c = null, a.memoizedState !== null && a.memoizedState.cachePool !== null && (c = a.memoizedState.cachePool.pool), c !== o && (a.flags |= 2048)), i !== e && i && (t.child.flags |= 8192), bs(t, t.updateQueue), We(t), null);
      case 4:
        return W(), e === null && Gd(t.stateNode.containerInfo), t.flags |= 67108864, We(t), null;
      case 10:
        return gi(t.type), We(t), null;
      case 19:
        if (Ou(t), a = t.memoizedState, a === null) return We(t), null;
        if (o = (t.flags & 128) !== 0, c = a.rendering, c === null)
          if (o) Hr(a, !1);
          else {
            if (rt !== 0 || e !== null && (e.flags & 128) !== 0)
              for (e = t.child; e !== null; ) {
                if (c = ls(e), c !== null) {
                  for (t.flags |= 128, Hr(a, !1), e = c.updateQueue, t.updateQueue = e, bs(t, e), t.subtreeFlags = 0, e = i, i = t.child; i !== null; )
                    Yg(i, e), i = i.sibling;
                  return Nr(
                    t,
                    Tt.current & 1 | 2
                  ), ze && fi(t, a.treeForkCount), t.child;
                }
                e = e.sibling;
              }
            a.tail !== null && $() > Ds && (t.flags |= 128, o = !0, Hr(a, !1), t.lanes = 4194304);
          }
        else {
          if (!o)
            if (e = ls(c), e !== null) {
              if (t.flags |= 128, o = !0, e = e.updateQueue, t.updateQueue = e, bs(t, e), Hr(a, !0), a.tail === null && a.tailMode !== "collapsed" && a.tailMode !== "visible" && !c.alternate && !ze)
                return We(t), null;
            } else
              2 * $() - a.renderingStartTime > Ds && i !== 536870912 && (t.flags |= 128, o = !0, Hr(a, !1), t.lanes = 4194304);
          a.isBackwards ? (c.sibling = t.child, t.child = c) : (e = a.last, e !== null ? e.sibling = c : t.child = c, a.last = c);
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
          return a.rendering = e, a.tail = e.sibling, a.renderingStartTime = $(), e.sibling = null, c = Tt.current, c = o ? c & 1 | 2 : c & 1, a.tailMode === "visible" || a.tailMode === "collapsed" || !i || ze ? Nr(t, c) : (i = c, ne(zt, t), ne(Tt, i), kt === null && (kt = t)), ze && fi(t, a.treeForkCount), e;
        }
        return We(t), null;
      case 22:
      case 23:
        return rn(t), Nu(), a = t.memoizedState !== null, e !== null ? e.memoizedState !== null !== a && (t.flags |= 8192) : a && (t.flags |= 8192), a ? (i & 536870912) !== 0 && (t.flags & 128) === 0 && (We(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : We(t), i = t.updateQueue, i !== null && bs(t, i.retryQueue), i = null, e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (i = e.memoizedState.cachePool.pool), a = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (a = t.memoizedState.cachePool.pool), a !== i && (t.flags |= 2048), e !== null && J(Ea), null;
      case 24:
        return i = null, e !== null && (i = e.memoizedState.cache), t.memoizedState.cache !== i && (t.flags |= 2048), gi(ft), We(t), null;
      case 25:
        return null;
      case 30:
        return t.flags |= 33554432, We(t), null;
    }
    throw Error(s(156, t.tag));
  }
  function AS(e, t) {
    switch (yu(t), t.tag) {
      case 1:
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 3:
        return gi(ft), W(), e = t.flags, (e & 65536) !== 0 && (e & 128) === 0 ? (t.flags = e & -65537 | 128, t) : null;
      case 26:
      case 27:
      case 5:
        return dt(t), null;
      case 31:
        if (t.memoizedState !== null) {
          if (rn(t), t.alternate === null)
            throw Error(s(340));
          _a();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 13:
        if (rn(t), e = t.memoizedState, e !== null && e.dehydrated !== null) {
          if (t.alternate === null)
            throw Error(s(340));
          _a();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 19:
        return Ou(t), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, e = t.memoizedState, e !== null && (e.rendering = null, e.tail = null), t.flags |= 4, t) : null;
      case 4:
        return W(), null;
      case 10:
        return gi(t.type), null;
      case 22:
      case 23:
        return rn(t), Nu(), e !== null && J(Ea), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 24:
        return gi(ft), null;
      case 25:
        return null;
      default:
        return null;
    }
  }
  function Sh(e, t) {
    switch (yu(t), t.tag) {
      case 3:
        gi(ft), W();
        break;
      case 26:
      case 27:
      case 5:
        dt(t);
        break;
      case 4:
        W();
        break;
      case 31:
        t.memoizedState !== null && rn(t);
        break;
      case 13:
        rn(t);
        break;
      case 19:
        Ou(t);
        break;
      case 10:
        gi(t.type);
        break;
      case 22:
      case 23:
        rn(t), Nu(), e !== null && J(Ea);
        break;
      case 24:
        gi(ft);
    }
  }
  function Ur(e, t) {
    try {
      var i = t.updateQueue, a = i !== null ? i.lastEffect : null;
      if (a !== null) {
        var o = a.next;
        i = o;
        do {
          if ((i.tag & e) === e) {
            a = void 0;
            var c = i.create, p = i.inst;
            a = c(), p.destroy = a;
          }
          i = i.next;
        } while (i !== o);
      }
    } catch (m) {
      Ye(t, t.return, m);
    }
  }
  function Fi(e, t, i) {
    try {
      var a = t.updateQueue, o = a !== null ? a.lastEffect : null;
      if (o !== null) {
        var c = o.next;
        a = c;
        do {
          if ((a.tag & e) === e) {
            var p = a.inst, m = p.destroy;
            if (m !== void 0) {
              p.destroy = void 0, o = t;
              var C = i, D = m;
              try {
                D();
              } catch (L) {
                Ye(
                  o,
                  C,
                  L
                );
              }
            }
          }
          a = a.next;
        } while (a !== c);
      }
    } catch (L) {
      Ye(t, t.return, L);
    }
  }
  function _h(e) {
    var t = e.updateQueue;
    if (t !== null) {
      var i = e.stateNode;
      try {
        dm(t, i);
      } catch (a) {
        Ye(e, e.return, a);
      }
    }
  }
  function Ch(e, t, i) {
    i.props = Da(
      e.type,
      e.memoizedProps
    ), i.state = e.memoizedState;
    try {
      i.componentWillUnmount();
    } catch (a) {
      Ye(e, t, a);
    }
  }
  function Fn(e, t) {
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
            var o = e.stateNode, c = ci(e.memoizedProps, o);
            (o.ref === null || o.ref.name !== c) && (o.ref = Ty(c)), a = o.ref;
            break;
          case 7:
            if (e.stateNode === null) {
              var p = new dn(e);
              v(
                e.child,
                !1,
                v1,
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
      Ye(e, t, m);
    }
  }
  function Nt(e, t) {
    var i = e.ref, a = e.refCleanup;
    if (i !== null)
      if (typeof a == "function")
        try {
          a();
        } catch (o) {
          Ye(e, t, o);
        } finally {
          e.refCleanup = null, e = e.alternate, e != null && (e.refCleanup = null);
        }
      else if (typeof i == "function")
        try {
          i(null);
        } catch (o) {
          Ye(e, t, o);
        }
      else i.current = null;
  }
  function Ss(e, t) {
    if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && e.alternate === null && t !== null)
      for (var i = 0; i < t.length; i++)
        Hy(
          e.stateNode,
          t[i]
        );
  }
  function jh(e) {
    for (var t = e.return; t !== null && (ud(t) && Hy(e.stateNode, t.stateNode), !cd(t)); )
      t = t.return;
  }
  function Lr(e) {
    for (var t = e.return; t !== null && (ud(t) && x1(e.stateNode, t.stateNode), !cd(t)); )
      t = t.return;
  }
  function cd(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 27;
  }
  function ud(e) {
    return e && e.tag === 7 && e.stateNode !== null;
  }
  function dd(e) {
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
    } catch (o) {
      Ye(e, e.return, o);
    }
  }
  function fd(e, t, i) {
    try {
      var a = e.stateNode;
      e1(a, e.type, i, t), a[$t] = t;
    } catch (o) {
      Ye(e, e.return, o);
    }
  }
  function wh(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 26 || e.tag === 27 && Qi(e.type) || e.tag === 4;
  }
  function pd(e) {
    e: for (; ; ) {
      for (; e.sibling === null; ) {
        if (e.return === null || wh(e.return)) return null;
        e = e.return;
      }
      for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18; ) {
        if (e.tag === 27 && Qi(e.type) || e.flags & 2 || e.child === null || e.tag === 4) continue e;
        e.child.return = e, e = e.child;
      }
      if (!(e.flags & 2)) return e.stateNode;
    }
  }
  function gd(e, t, i, a) {
    var o = e.tag;
    if (o === 5 || o === 6)
      o = e.stateNode, t ? (i.nodeType === 9 ? i.body : i.nodeName === "HTML" ? i.ownerDocument.body : i).insertBefore(o, t) : (t = i.nodeType === 9 ? i.body : i.nodeName === "HTML" ? i.ownerDocument.body : i, t.appendChild(o), i = i._reactRootContainer, i != null || t.onclick !== null || (t.onclick = Vn)), Ss(e, a), qe = !0;
    else if (o !== 4 && (o === 27 && (Ss(e, a), a = null, Qi(e.type) && (i = e.stateNode, t = null)), e = e.child, e !== null))
      for (gd(
        e,
        t,
        i,
        a
      ), e = e.sibling; e !== null; )
        gd(
          e,
          t,
          i,
          a
        ), e = e.sibling;
  }
  function _s(e, t, i, a) {
    var o = e.tag;
    if (o === 5 || o === 6)
      o = e.stateNode, t ? i.insertBefore(o, t) : i.appendChild(o), Ss(e, a), qe = !0;
    else if (o !== 4 && (o === 27 && (Ss(e, a), a = null, Qi(e.type) && (i = e.stateNode)), e = e.child, e !== null))
      for (_s(
        e,
        t,
        i,
        a
      ), e = e.sibling; e !== null; )
        _s(
          e,
          t,
          i,
          a
        ), e = e.sibling;
  }
  function Rh(e) {
    var t = e.stateNode, i = e.memoizedProps;
    try {
      for (var a = e.type, o = t.attributes; o.length; )
        t.removeAttributeNode(o[0]);
      Dt(t, a, i), t[Et] = e, t[$t] = i;
    } catch (c) {
      Ye(e, e.return, c);
    }
  }
  var Cs = !1, on = null;
  function Eh(e) {
    (e.tag === 30 || (e.subtreeFlags & 33554432) !== 0) && (Cs = !0);
  }
  var Kn = null;
  function Ah() {
    var e = Kn;
    return Kn = null, e;
  }
  var Pt = 0;
  function Sl(e, t, i, a, o) {
    return Pt = 0, zh(
      e.child,
      t,
      i,
      a,
      o
    );
  }
  function zh(e, t, i, a, o) {
    for (var c = !1; e !== null; ) {
      if (e.tag === 5) {
        var p = e.stateNode;
        if (a !== null) {
          var m = Qd(p);
          a.push(m), m.view && (c = !0);
        } else
          c || Qd(p).view && (c = !0);
        Cs = !0, Ay(
          p,
          Pt === 0 ? t : t + "_" + Pt,
          i
        ), Pt++;
      } else (e.tag !== 22 || e.memoizedState === null) && (e.tag === 30 && o || zh(
        e.child,
        t,
        i,
        a,
        o
      ) && (c = !0));
      e = e.sibling;
    }
    return c;
  }
  function $n(e, t) {
    for (; e !== null; )
      e.tag === 5 ? zy(e.stateNode, e.memoizedProps) : (e.tag !== 22 || e.memoizedState === null) && (e.tag === 30 && t || $n(
        e.child,
        t
      )), e = e.sibling;
  }
  function js(e) {
    if ((e.subtreeFlags & 18874368) !== 0)
      for (e = e.child; e !== null; ) {
        if ((e.tag !== 22 || e.memoizedState === null) && (js(e), e.tag === 30 && (e.flags & 18874368) !== 0 && e.stateNode.paired)) {
          var t = e.memoizedProps;
          if (t.name == null || t.name === "auto")
            throw Error(s(544));
          var i = t.name;
          t = ui(t.default, t.share), t !== "none" && (Sl(
            e,
            i,
            t,
            null,
            !1
          ) || $n(e.child, !1));
        }
        e = e.sibling;
      }
  }
  function md(e, t) {
    if (e.tag === 30) {
      var i = e.stateNode, a = e.memoizedProps, o = ci(a, i), c = ui(
        a.default,
        i.paired ? a.share : a.enter
      );
      c !== "none" ? Sl(e, o, c, null, !1) ? (js(e), i.paired || t || zl(e, a.onEnter)) : $n(e.child, !1) : js(e);
    } else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        md(e, t), e = e.sibling;
    else js(e);
  }
  function hd(e) {
    if (on !== null && on.size !== 0) {
      var t = on;
      if ((e.subtreeFlags & 18874368) !== 0)
        for (e = e.child; e !== null; ) {
          if (e.tag !== 22 || e.memoizedState === null) {
            if (e.tag === 30 && (e.flags & 18874368) !== 0) {
              var i = e.memoizedProps, a = i.name;
              if (a != null && a !== "auto") {
                var o = t.get(a);
                if (o !== void 0) {
                  var c = ui(
                    i.default,
                    i.share
                  );
                  if (c !== "none" && (Sl(
                    e,
                    a,
                    c,
                    null,
                    !1
                  ) ? (c = e.stateNode, o.paired = c, c.paired = o, zl(e, i.onShare)) : $n(e.child, !1)), t.delete(a), t.size === 0) break;
                }
              }
            }
            hd(e);
          }
          e = e.sibling;
        }
    }
  }
  function yd(e) {
    if (e.tag === 30) {
      var t = e.memoizedProps, i = ci(t, e.stateNode), a = on !== null ? on.get(i) : void 0, o = ui(
        t.default,
        a !== void 0 ? t.share : t.exit
      );
      o !== "none" && (Sl(e, i, o, null, !1) ? a !== void 0 ? (o = e.stateNode, a.paired = o, o.paired = a, on.delete(i), zl(e, t.onShare)) : zl(e, t.onExit) : $n(e.child, !1)), on !== null && hd(e);
    } else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        yd(e), e = e.sibling;
    else
      on !== null && hd(e);
  }
  function Th(e) {
    for (e = e.child; e !== null; ) {
      if (e.tag === 30) {
        var t = e.memoizedProps, i = ci(t, e.stateNode);
        t = ui(t.default, t.update), e.flags &= -5, t !== "none" && Sl(
          e,
          i,
          t,
          e.memoizedState = [],
          !1
        );
      } else
        (e.subtreeFlags & 33554432) !== 0 && Th(e);
      e = e.sibling;
    }
  }
  function vd(e) {
    if ((e.subtreeFlags & 18874368) !== 0)
      for (e = e.child; e !== null; ) {
        if (e.tag !== 22 || e.memoizedState === null) {
          if (e.tag === 30 && (e.flags & 18874368) !== 0) {
            var t = e.stateNode;
            t.paired !== null && (t.paired = null, $n(e.child, !1));
          }
          vd(e);
        }
        e = e.sibling;
      }
  }
  function ws(e) {
    if (e.tag === 30)
      e.stateNode.paired = null, $n(e.child, !1), vd(e);
    else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        ws(e), e = e.sibling;
    else vd(e);
  }
  function Nh(e) {
    for (e = e.child; e !== null; )
      e.tag === 30 ? $n(e.child, !1) : (e.subtreeFlags & 33554432) !== 0 && Nh(e), e = e.sibling;
  }
  function xd(e, t, i, a, o, c, p) {
    for (var m = !1; t !== null; ) {
      if (t.tag === 5) {
        var C = t.stateNode;
        if (c !== null && Pt < c.length) {
          var D = c[Pt], L = Qd(C);
          (D.view || L.view) && (m = !0);
          var F;
          if (F = (e.flags & 4) === 0)
            if (L.clip) F = !0;
            else {
              F = D.rect;
              var T = L.rect;
              F = F.y !== T.y || F.x !== T.x || F.height !== T.height || F.width !== T.width;
            }
          F && (e.flags |= 4), L.abs ? L = !D.abs : (D = D.rect, L = L.rect, L = D.height !== L.height || D.width !== L.width), L && (e.flags |= 32);
        } else e.flags |= 32;
        (e.flags & 4) !== 0 && Ay(
          C,
          Pt === 0 ? i : i + "_" + Pt,
          o
        ), m && (e.flags & 4) !== 0 || (Kn === null && (Kn = []), Kn.push(
          C,
          Pt === 0 ? a : a + "_" + Pt,
          t.memoizedProps
        )), Pt++;
      } else (t.tag !== 22 || t.memoizedState === null) && (t.tag === 30 && p ? e.flags |= t.flags & 32 : xd(
        e,
        t.child,
        i,
        a,
        o,
        c,
        p
      ) && (m = !0));
      t = t.sibling;
    }
    return m;
  }
  function Dh(e, t) {
    for (e = e.child; e !== null; ) {
      if (e.tag === 30) {
        var i = e.memoizedProps, a = e.stateNode, o = ci(i, a), c = ui(i.default, i.update), p;
        p = e.memoizedState, e.memoizedState = null, a = e;
        var m = e.child;
        Pt = 0, o = xd(
          a,
          m,
          o,
          o,
          c,
          p,
          !1
        ), (e.flags & 4) !== 0 && o && zl(e, i.onUpdate);
      } else
        (e.subtreeFlags & 33554432) !== 0 && Dh(e);
      e = e.sibling;
    }
  }
  var _t = !1, Ke = !1, Yn = !1, bd = !1, Oh = typeof WeakSet == "function" ? WeakSet : Set, Ct = null, Pn = !1, Ir = !1, Rs = !1, Sd = !1;
  function zS(e, t, i) {
    if (e = e.containerInfo, $d = Il, e = Ug(e), ou(e)) {
      if ("selectionStart" in e)
        var a = {
          start: e.selectionStart,
          end: e.selectionEnd
        };
      else
        e: {
          a = (a = e.ownerDocument) && a.defaultView || window;
          var o = a.getSelection && a.getSelection();
          if (o && o.rangeCount !== 0) {
            a = o.anchorNode;
            var c = o.anchorOffset, p = o.focusNode;
            o = o.focusOffset;
            try {
              a.nodeType, p.nodeType;
            } catch {
              a = null;
              break e;
            }
            var m = 0, C = -1, D = -1, L = 0, F = 0, T = e, H = null;
            t: for (; ; ) {
              for (var ie; T !== a || c !== 0 && T.nodeType !== 3 || (C = m + c), T !== p || o !== 0 && T.nodeType !== 3 || (D = m + o), T.nodeType === 3 && (m += T.nodeValue.length), (ie = T.firstChild) !== null; )
                H = T, T = ie;
              for (; ; ) {
                if (T === e) break t;
                if (H === a && ++L === c && (C = m), H === p && ++F === o && (D = m), (ie = T.nextSibling) !== null) break;
                T = H, H = T.parentNode;
              }
              T = ie;
            }
            a = C === -1 || D === -1 ? null : { start: C, end: D };
          } else a = null;
        }
      a = a || { start: 0, end: 0 };
    } else a = null;
    for (Yd = { focusedElem: e, selectionRange: a }, Il = !1, i = (i & 335544064) === i, Ct = t, t = i ? 9270 : 1024; Ct !== null; ) {
      if (e = Ct, i && (a = e.deletions, a !== null))
        for (c = 0; c < a.length; c++)
          i && yd(a[c]);
      if (e.alternate === null && (e.flags & 2) !== 0)
        i && Eh(e), Es(i);
      else {
        if (e.tag === 22) {
          if (a = e.alternate, e.memoizedState !== null) {
            a !== null && a.memoizedState === null && i && yd(a), Es(i);
            continue;
          } else if (a !== null && a.memoizedState !== null) {
            i && Eh(e), Es(i);
            continue;
          }
        }
        a = e.child, (e.subtreeFlags & t) !== 0 && a !== null ? (a.return = e, Ct = a) : (i && Th(e), Es(i));
      }
    }
    on = null;
  }
  function Es(e) {
    for (; Ct !== null; ) {
      var t = Ct, i = e, a = t.alternate, o = t.flags;
      switch (t.tag) {
        case 0:
        case 11:
        case 15:
          break;
        case 1:
          if ((o & 1024) !== 0 && a !== null) {
            i = void 0, o = a.memoizedProps, a = a.memoizedState;
            var c = t.stateNode;
            try {
              var p = Da(
                t.type,
                o
              );
              i = c.getSnapshotBeforeUpdate(
                p,
                a
              ), c.__reactInternalSnapshotBeforeUpdate = i;
            } catch (m) {
              Ye(t, t.return, m);
            }
          }
          break;
        case 3:
          if ((o & 1024) !== 0) {
            if (a = t.stateNode.containerInfo, i = a.nodeType, i === 9)
              ef(a);
            else if (i === 1)
              switch (a.nodeName) {
                case "HEAD":
                case "HTML":
                case "BODY":
                  ef(a);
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
          i && a !== null && (i = ci(
            a.memoizedProps,
            a.stateNode
          ), o = t.memoizedProps, o = ui(o.default, o.update), o !== "none" && Sl(
            a,
            i,
            o,
            a.memoizedState = [],
            !0
          ));
          break;
        default:
          if ((o & 1024) !== 0) throw Error(s(163));
      }
      if (a = t.sibling, a !== null) {
        a.return = t.return, Ct = a;
        break;
      }
      Ct = t.return;
    }
  }
  function Mh(e, t, i) {
    var a = i.flags;
    switch (i.tag) {
      case 0:
      case 11:
      case 15:
        Xn(e, i), a & 4 && Ur(5, i);
        break;
      case 1:
        if (Xn(e, i), a & 4)
          if (e = i.stateNode, t === null)
            try {
              e.componentDidMount();
            } catch (p) {
              Ye(i, i.return, p);
            }
          else {
            var o = Da(
              i.type,
              t.memoizedProps
            );
            t = t.memoizedState;
            try {
              e.componentDidUpdate(
                o,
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
        a & 64 && _h(i), a & 512 && Fn(i, i.return);
        break;
      case 3:
        if (Xn(e, i), a & 64 && (e = i.updateQueue, e !== null)) {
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
            dm(e, t);
          } catch (p) {
            Ye(i, i.return, p);
          }
        }
        break;
      case 27:
        t === null && a & 4 && Rh(i);
      case 26:
      case 5:
        Xn(e, i), t === null && a & 4 && dd(i), a & 512 && Fn(i, i.return);
        break;
      case 12:
        Xn(e, i);
        break;
      case 31:
        Xn(e, i), a & 4 && Lh(e, i);
        break;
      case 13:
        Xn(e, i), a & 4 && Ih(e, i), a & 64 && (e = i.memoizedState, e !== null && (e = e.dehydrated, e !== null && (i = VS.bind(
          null,
          i
        ), _1(e, i))));
        break;
      case 22:
        if (a = i.memoizedState !== null || _t, !a) {
          var c = t !== null && t.memoizedState !== null || Ke;
          t = _t, o = Ke, _t = a, (Ke = c) && !o ? (a = 2, (i.subtreeFlags & 8772) !== 0 && (a |= 1), On(
            e,
            i,
            a
          )) : Xn(e, i), _t = t, Ke = o;
        }
        break;
      case 30:
        Xn(e, i), a & 512 && Fn(i, i.return);
        break;
      case 7:
        a & 512 && Fn(i, i.return);
      default:
        Xn(e, i);
    }
  }
  function _d(e, t) {
    for (e = e.child; e !== null; )
      kh(e, t), e = e.sibling;
  }
  function kh(e, t) {
    switch (e.tag) {
      case 5:
      case 26:
        try {
          var i = e.stateNode;
          if (t) {
            var a = i.style;
            typeof a.setProperty == "function" ? a.setProperty("display", "none", "important") : a.display = "none";
          } else {
            var o = e.stateNode, c = e.memoizedProps.style, p = c != null && c.hasOwnProperty("display") ? c.display : null;
            o.style.display = p == null || typeof p == "boolean" ? "" : ("" + p).trim();
          }
        } catch (C) {
          Ye(e, e.return, C);
        }
        Cd(e, t);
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
          var m = e.stateNode;
          t ? Ey(m, !0) : Ey(e.stateNode, !1);
        } catch (C) {
          Ye(e, e.return, C);
        }
        break;
      case 22:
      case 23:
        e.memoizedState === null && _d(e, t);
        break;
      default:
        _d(e, t);
    }
  }
  function Cd(e, t) {
    if (e.subtreeFlags & 67108864)
      for (e = e.child; e !== null; ) {
        e: {
          var i = e, a = t;
          switch (i.tag) {
            case 4:
              kh(i, a);
              break e;
            case 22:
              i.memoizedState === null && Cd(i, a);
              break e;
            default:
              Cd(i, a);
          }
        }
        e = e.sibling;
      }
  }
  function Hh(e) {
    var t = e.alternate;
    t !== null && (e.alternate = null, Hh(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && Do(t)), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
  }
  var nt = null, Xt = !1;
  function Nn(e, t, i) {
    for (i = i.child; i !== null; )
      Uh(e, t, i), i = i.sibling;
  }
  function Uh(e, t, i) {
    if (tn && typeof tn.onCommitFiberUnmount == "function")
      try {
        tn.onCommitFiberUnmount(sr, i);
      } catch {
      }
    switch (i.tag) {
      case 26:
        Ke || Nt(i, t), Nn(
          e,
          t,
          i
        ), i.memoizedState ? i.memoizedState.count-- : i.stateNode && !Ke && (i = i.stateNode, i.parentNode.removeChild(i));
        break;
      case 27:
        Ke || Nt(i, t), Lr(i);
        var a = nt, o = Xt;
        Qi(i.type) && (nt = i.stateNode, Xt = !1), Nn(
          e,
          t,
          i
        ), Vy(
          i.stateNode,
          i.type,
          i.memoizedProps
        ), nt = a, Xt = o;
        break;
      case 5:
        Ke || Nt(i, t), Lr(i);
      case 6:
        if (i.tag === 6 && Lr(i), a = nt, o = Xt, nt = null, Nn(
          e,
          t,
          i
        ), nt = a, Xt = o, nt !== null)
          if (Xt)
            try {
              (nt.nodeType === 9 ? nt.body : nt.nodeName === "HTML" ? nt.ownerDocument.body : nt).removeChild(i.stateNode), qe = !0;
            } catch (c) {
              Ye(
                i,
                t,
                c
              );
            }
          else
            try {
              nt.removeChild(i.stateNode), qe = !0;
            } catch (c) {
              Ye(
                i,
                t,
                c
              );
            }
        break;
      case 18:
        nt !== null && (Xt ? (e = nt, Ry(
          e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e,
          i.stateNode
        ), Bl(e)) : Ry(nt, i.stateNode));
        break;
      case 4:
        a = nt, o = Xt, nt = i.stateNode.containerInfo, Xt = !0, Nn(
          e,
          t,
          i
        ), nt = a, Xt = o;
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        Fi(2, i, t), Ke || Fi(4, i, t), Nn(
          e,
          t,
          i
        );
        break;
      case 1:
        Ke || (Nt(i, t), a = i.stateNode, typeof a.componentWillUnmount == "function" && Ch(
          i,
          t,
          a
        )), Nn(
          e,
          t,
          i
        );
        break;
      case 21:
        Nn(
          e,
          t,
          i
        );
        break;
      case 22:
        Ke = (a = Ke) || i.memoizedState !== null, Nn(
          e,
          t,
          i
        ), Ke = a;
        break;
      case 30:
        Nt(i, t), Nn(
          e,
          t,
          i
        );
        break;
      case 7:
        Ke || Nt(i, t), Nn(
          e,
          t,
          i
        );
        break;
      default:
        Nn(
          e,
          t,
          i
        );
    }
  }
  function Lh(e, t) {
    if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null))) {
      e = e.dehydrated;
      try {
        Bl(e);
      } catch (i) {
        Ye(t, t.return, i);
      }
    }
  }
  function Ih(e, t) {
    if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null && (e = e.dehydrated, e !== null))))
      try {
        Bl(e);
      } catch (i) {
        Ye(t, t.return, i);
      }
  }
  function TS(e) {
    switch (e.tag) {
      case 31:
      case 13:
      case 19:
        var t = e.stateNode;
        return t === null && (t = e.stateNode = new Oh()), t;
      case 22:
        return e = e.stateNode, t = e._retryCache, t === null && (t = e._retryCache = new Oh()), t;
      default:
        throw Error(s(435, e.tag));
    }
  }
  function As(e, t) {
    var i = TS(e);
    t.forEach(function(a) {
      if (!i.has(a)) {
        i.add(a);
        var o = qS.bind(null, e, a);
        a.then(o, o);
      }
    });
  }
  function Gt(e, t, i) {
    var a = t.deletions;
    if (a !== null)
      for (var o = 0; o < a.length; o++) {
        var c = a[o], p = e, m = t, C = m;
        e: for (; C !== null; ) {
          switch (C.tag) {
            case 27:
              if (Qi(C.type)) {
                nt = C.stateNode, Xt = !1;
                break e;
              }
              break;
            case 5:
              nt = C.stateNode, Xt = !1;
              break e;
            case 3:
            case 4:
              nt = C.stateNode.containerInfo, Xt = !0;
              break e;
          }
          C = C.return;
        }
        if (nt === null) throw Error(s(160));
        Uh(p, m, c), nt = null, Xt = !1, p = c.alternate, p !== null && (p.return = null), c.return = null;
      }
    if (t.subtreeFlags & 13886)
      for (t = t.child; t !== null; )
        Bh(t, e, i), t = t.sibling;
  }
  var Dn = null;
  function Bh(e, t, i) {
    var a = e.alternate, o = e.flags;
    switch (e.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        if (o & 4 && (a = e.updateQueue, a = a !== null ? a.events : null, a !== null))
          for (var c = 0; c < a.length; c++) {
            var p = a[c];
            p.ref.impl = p.nextImpl;
          }
        Gt(t, e, i), Ft(e), o & 4 && (Fi(3, e, e.return), Ur(3, e), Fi(5, e, e.return));
        break;
      case 1:
        Gt(t, e, i), Ft(e), o & 512 && (Ke || a === null || Nt(a, a.return)), o & 64 && _t && (e = e.updateQueue, e !== null && (t = e.callbacks, t !== null && (i = e.shared.hiddenCallbacks, e.shared.hiddenCallbacks = i === null ? t : i.concat(t))));
        break;
      case 26:
        if (c = Dn, Gt(t, e, i), Ft(e), o & 512 && (Ke || a === null || Nt(a, a.return)), o & 4)
          if (o = a !== null ? a.memoizedState : null, i = e.memoizedState, a === null)
            if (i === null)
              if (e.stateNode === null)
                if (_t)
                  e.stateNode = Cy(
                    e.type,
                    e.memoizedProps,
                    t.containerInfo,
                    e
                  );
                else {
                  e: {
                    t = e.type, i = e.memoizedProps, o = c.ownerDocument || c;
                    t: switch (t) {
                      case "title":
                        a = o.getElementsByTagName("title")[0], (!a || a[dr] || a[Et] || a.namespaceURI === "http://www.w3.org/2000/svg" || a.hasAttribute("itemprop")) && (a = o.createElement(t), o.head.insertBefore(
                          a,
                          o.querySelector("head > title")
                        )), Dt(a, t, i), a[Et] = e, bt(a), t = a;
                        break e;
                      case "link":
                        if (c = Yy(
                          "link",
                          "href",
                          o
                        ).get(t + (i.href || ""))) {
                          for (p = 0; p < c.length; p++)
                            if (a = c[p], a.getAttribute("href") === (i.href == null || i.href === "" ? null : i.href) && a.getAttribute("rel") === (i.rel == null ? null : i.rel) && a.getAttribute("title") === (i.title == null ? null : i.title) && a.getAttribute("crossorigin") === (i.crossOrigin == null ? null : i.crossOrigin)) {
                              c.splice(p, 1);
                              break t;
                            }
                        }
                        a = o.createElement(t), Dt(a, t, i), o.head.appendChild(a);
                        break;
                      case "meta":
                        if (c = Yy(
                          "meta",
                          "content",
                          o
                        ).get(t + (i.content || ""))) {
                          for (p = 0; p < c.length; p++)
                            if (a = c[p], a.getAttribute("content") === (i.content == null ? null : "" + i.content) && a.getAttribute("name") === (i.name == null ? null : i.name) && a.getAttribute("property") === (i.property == null ? null : i.property) && a.getAttribute("http-equiv") === (i.httpEquiv == null ? null : i.httpEquiv) && a.getAttribute("charset") === (i.charSet == null ? null : i.charSet)) {
                              c.splice(p, 1);
                              break t;
                            }
                        }
                        a = o.createElement(t), Dt(a, t, i), o.head.appendChild(a);
                        break;
                      default:
                        throw Error(s(468, t));
                    }
                    a[Et] = e, bt(a), t = a;
                  }
                  e.stateNode = t;
                }
              else
                _t || sf(c, e.type, e.stateNode);
            else
              e.stateNode = $y(
                c,
                i,
                e.memoizedProps
              );
          else
            o !== i ? (o === null ? (t = a.stateNode, t === null || Ke || t.parentNode.removeChild(t)) : o.count--, i === null ? _t || sf(c, e.type, e.stateNode) : $y(c, i, e.memoizedProps)) : i === null && e.stateNode !== null && fd(
              e,
              e.memoizedProps,
              a.memoizedProps
            );
        break;
      case 27:
        Gt(t, e, i), Ft(e), o & 512 && (Ke || a === null || Nt(a, a.return)), a !== null && o & 4 && fd(
          e,
          e.memoizedProps,
          a.memoizedProps
        );
        break;
      case 5:
        if (c = Yn, Yn = !1, Gt(t, e, i), Yn = c, Ft(e), o & 512 && (Ke || a === null || Nt(a, a.return)), e.flags & 32) {
          t = e.stateNode;
          try {
            il(t, ""), qe = !0;
          } catch (L) {
            Ye(e, e.return, L);
          }
        }
        o & 4 && e.stateNode != null && (t = e.memoizedProps, fd(
          e,
          t,
          a !== null ? a.memoizedProps : t
        )), o & 1024 && (bd = !0);
        break;
      case 6:
        if (Gt(t, e, i), Ft(e), o & 4) {
          if (e.stateNode === null)
            throw Error(s(162));
          t = e.memoizedProps, i = e.stateNode;
          try {
            i.nodeValue = t, qe = !0;
          } catch (L) {
            Ye(e, e.return, L);
          }
        }
        break;
      case 3:
        if (qe = !1, Gs = null, c = Dn, Dn = Pr(t.containerInfo), Gt(t, e, i), Dn = c, Ft(e), o & 4 && a !== null && a.memoizedState.isDehydrated)
          try {
            Bl(t.containerInfo);
          } catch (L) {
            Ye(e, e.return, L);
          }
        bd && (bd = !1, Vh(e)), qe = !1;
        break;
      case 4:
        o = Yn, Yn = _t, a = og(), c = Dn, Dn = Pr(
          e.stateNode.containerInfo
        ), Gt(t, e, i), Ft(e), Dn = c, qe && Ir && (Rs = !0), qe = a, Yn = o;
        break;
      case 12:
        Gt(t, e, i), Ft(e);
        break;
      case 31:
        Gt(t, e, i), Ft(e), o & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, As(e, t)));
        break;
      case 13:
        Gt(t, e, i), Ft(e), e.child.flags & 8192 && e.memoizedState !== null != (a !== null && a.memoizedState !== null) && (Ns = $()), o & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, As(e, t)));
        break;
      case 22:
        c = e.memoizedState !== null, p = a !== null && a.memoizedState !== null;
        var m = _t, C = Ke, D = Yn;
        _t = m || c, Yn = D || c, Ke = C || p, Gt(t, e, i), Ke = C, Yn = D, _t = m, Ft(e), o & 8192 && (t = e.stateNode, t._visibility = c ? t._visibility & -2 : t._visibility | 1, !c || a === null || p || _t || Ke || (t = p || Ke, i = _t, a = Ke, _t = c || _t, Ke = t, Ki(e, 2), _t = i, Ke = a), !c && Yn || _d(e, c)), o & 4 && (t = e.updateQueue, t !== null && (i = t.retryQueue, i !== null && (t.retryQueue = null, As(e, i))));
        break;
      case 19:
        Gt(t, e, i), Ft(e), o & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, As(e, t)));
        break;
      case 30:
        o & 512 && (Ke || a === null || Nt(a, a.return)), o = og(), c = Ir, p = (i & 335544064) === i, m = e.memoizedProps, Ir = p && ui(
          m.default,
          m.update
        ) !== "none", Gt(t, e, i), Ft(e), p && a !== null && qe && (e.flags |= 4), Ir = c, qe = o;
        break;
      case 21:
        break;
      case 7:
        o & 512 && (Ke || a === null || Nt(a, a.return)), a && a.stateNode !== null && (a.stateNode._fragmentFiber = e);
      default:
        Gt(t, e, i), Ft(e);
    }
  }
  function Ft(e) {
    var t = e.flags;
    if (t & 2) {
      try {
        for (var i, a = e.return; a !== null; ) {
          if (wh(a)) {
            i = a;
            break;
          }
          a = a.return;
        }
        a = null;
        for (var o = e.return; o !== null; ) {
          if (ud(o)) {
            var c = o.stateNode;
            a === null ? a = [c] : a.push(c);
          }
          if (cd(o)) break;
          o = o.return;
        }
        var p = a;
        if (i == null) throw Error(s(160));
        switch (i.tag) {
          case 27:
            var m = i.stateNode, C = pd(e);
            _s(
              e,
              C,
              m,
              p
            );
            break;
          case 5:
            var D = i.stateNode;
            i.flags & 32 && (il(D, ""), i.flags &= -33);
            var L = pd(e);
            _s(
              e,
              L,
              D,
              p
            );
            break;
          case 3:
          case 4:
            var F = i.stateNode.containerInfo, T = pd(e);
            gd(
              e,
              T,
              F,
              p
            );
            break;
          default:
            throw Error(s(161));
        }
      } catch (H) {
        Ye(e, e.return, H);
      }
      e.flags &= -3;
    }
    t & 4096 && (e.flags &= -4097);
  }
  function Vh(e) {
    if (e.subtreeFlags & 1024)
      for (e = e.child; e !== null; ) {
        var t = e;
        Vh(t), t.tag === 5 && t.flags & 1024 && (t = t.stateNode, Il = !0, t.reset(), Il = !1), e = e.sibling;
      }
  }
  function _l(e, t) {
    if (t.subtreeFlags & 9270)
      for (t = t.child; t !== null; )
        qh(t, e), t = t.sibling;
    else Dh(t);
  }
  function qh(e, t) {
    var i = e.alternate;
    if (i === null) md(e, !1);
    else
      switch (e.tag) {
        case 3:
          if (Sd = Pn = !1, Ah(), _l(t, e), !Pn && !Rs) {
            if (e = Kn, e !== null)
              for (var a = 0; a < e.length; a += 3) {
                i = e[a];
                var o = e[a + 1];
                zy(i, e[a + 2]), i = i.ownerDocument.documentElement, i !== null && i.animate(
                  { opacity: [0, 0], pointerEvents: ["none", "none"] },
                  {
                    duration: 0,
                    fill: "forwards",
                    pseudoElement: "::view-transition-group(" + o + ")"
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
            )), Sd = !0;
          }
          Kn = null;
          break;
        case 5:
          _l(t, e);
          break;
        case 4:
          a = Pn, Pn = !1, _l(t, e), Pn && (Rs = !0), Pn = a;
          break;
        case 22:
          e.memoizedState === null && (i.memoizedState !== null ? md(e, !1) : _l(t, e));
          break;
        case 30:
          a = Pn, o = Ah(), Pn = !1, _l(t, e), Pn && (e.flags |= 4);
          var c = e.memoizedProps, p = e.stateNode;
          t = ci(c, p), p = ci(i.memoizedProps, p);
          var m = ui(c.default, c.update);
          m === "none" ? t = !1 : (c = i.memoizedState, i.memoizedState = null, i = e.child, Pt = 0, t = xd(
            e,
            i,
            t,
            p,
            m,
            c,
            !0
          ), Pt !== (c === null ? 0 : c.length) && (e.flags |= 32)), (e.flags & 4) !== 0 && t ? (zl(
            e,
            e.memoizedProps.onUpdate
          ), Kn = o) : o !== null && (o.push.apply(o, Kn), Kn = o), Pn = (e.flags & 32) !== 0 ? !0 : a;
          break;
        default:
          _l(t, e);
      }
  }
  function Xn(e, t) {
    if (t.subtreeFlags & 8772)
      for (t = t.child; t !== null; )
        Mh(e, t.alternate, t), t = t.sibling;
  }
  function Ki(e, t) {
    for (e = e.child; e !== null; ) {
      var i = e, a = t;
      switch (i.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          Fi(4, i, i.return), Ki(
            i,
            a
          );
          break;
        case 1:
          Nt(i, i.return);
          var o = i.stateNode;
          typeof o.componentWillUnmount == "function" && Ch(
            i,
            i.return,
            o
          ), Ki(
            i,
            a
          );
          break;
        case 27:
          (a & 2) !== 0 && Vy(
            i.stateNode,
            i.type,
            i.memoizedProps
          );
        case 5:
          Nt(i, i.return), i.tag !== 5 && i.tag !== 27 || Lr(i), Ki(
            i,
            a
          );
          break;
        case 6:
          Lr(i);
          break;
        case 26:
          Nt(i, i.return), o = i.stateNode, i.memoizedState !== null || o === null || Ke || o.parentNode.removeChild(o), Ki(
            i,
            a
          );
          break;
        case 22:
          i.memoizedState === null && Ki(
            i,
            a
          );
          break;
        case 30:
          Nt(i, i.return), Ki(
            i,
            a
          );
          break;
        case 7:
          Nt(i, i.return);
        default:
          Ki(
            i,
            a
          );
      }
      e = e.sibling;
    }
  }
  function On(e, t, i) {
    for (i = (t.subtreeFlags & 8772) !== 0 ? i : i & -2, t = t.child; t !== null; ) {
      var a = t.alternate, o = e, c = t, p = c.flags, m = (i & 1) !== 0;
      switch (c.tag) {
        case 0:
        case 11:
        case 15:
          On(
            o,
            c,
            i
          ), Ur(4, c);
          break;
        case 1:
          if (On(
            o,
            c,
            i
          ), a = c, o = a.stateNode, typeof o.componentDidMount == "function")
            try {
              o.componentDidMount();
            } catch (L) {
              Ye(a, a.return, L);
            }
          if (a = c, o = a.updateQueue, o !== null) {
            var C = a.stateNode;
            try {
              var D = o.shared.hiddenCallbacks;
              if (D !== null)
                for (o.shared.hiddenCallbacks = null, o = 0; o < D.length; o++)
                  um(D[o], C);
            } catch (L) {
              Ye(a, a.return, L);
            }
          }
          m && p & 64 && _h(c), Fn(c, c.return);
          break;
        case 27:
          (i & 2) !== 0 && Rh(c);
        case 5:
          c.tag !== 5 && c.tag !== 27 || jh(c), On(
            o,
            c,
            i
          ), m && a === null && p & 4 && dd(c), Fn(c, c.return);
          break;
        case 6:
          jh(c);
          break;
        case 26:
          C = c.stateNode, c.memoizedState !== null || C === null || _t || sf(
            Pr(C.ownerDocument),
            c.type,
            C
          ), On(
            o,
            c,
            i
          ), m && a === null && p & 4 && dd(c), Fn(c, c.return);
          break;
        case 12:
          On(
            o,
            c,
            i
          );
          break;
        case 31:
          On(
            o,
            c,
            i
          ), m && p & 4 && Lh(o, c);
          break;
        case 13:
          On(
            o,
            c,
            i
          ), m && p & 4 && Ih(o, c);
          break;
        case 22:
          c.memoizedState === null && On(
            o,
            c,
            i
          ), Fn(c, c.return);
          break;
        case 30:
          On(
            o,
            c,
            i
          ), Fn(c, c.return);
          break;
        case 7:
          Fn(c, c.return);
        default:
          On(
            o,
            c,
            i
          );
      }
      t = t.sibling;
    }
  }
  function jd(e, t) {
    var i = null;
    e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (i = e.memoizedState.cachePool.pool), e = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (e = t.memoizedState.cachePool.pool), e !== i && (e != null && e.refCount++, i != null && jr(i));
  }
  function wd(e, t) {
    e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== e && (t.refCount++, e != null && jr(e));
  }
  function Sn(e, t, i, a) {
    var o = (i & 335544064) === i;
    if (t.subtreeFlags & (o ? 10262 : 10256))
      for (t = t.child; t !== null; )
        Gh(
          e,
          t,
          i,
          a
        ), t = t.sibling;
    else o && Nh(t);
  }
  function Gh(e, t, i, a) {
    var o = (i & 335544064) === i;
    o && t.alternate === null && t.return !== null && t.return.alternate !== null && ws(t);
    var c = t.flags;
    switch (t.tag) {
      case 0:
      case 11:
      case 15:
        Sn(
          e,
          t,
          i,
          a
        ), c & 2048 && Ur(9, t);
        break;
      case 1:
        Sn(
          e,
          t,
          i,
          a
        );
        break;
      case 3:
        Sn(
          e,
          t,
          i,
          a
        ), o && Sd && (e = e.containerInfo, e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, e.style.viewTransitionName === "root" && (e.style.viewTransitionName = ""), e = e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "none" && (e.style.viewTransitionName = "")), c & 2048 && (c = null, t.alternate !== null && (c = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== c && (t.refCount++, c != null && jr(c)));
        break;
      case 12:
        if (c & 2048) {
          Sn(
            e,
            t,
            i,
            a
          ), c = t.stateNode;
          try {
            var p = t.memoizedProps, m = p.id, C = p.onPostCommit;
            typeof C == "function" && C(
              m,
              t.alternate === null ? "mount" : "update",
              c.passiveEffectDuration,
              -0
            );
          } catch (D) {
            Ye(t, t.return, D);
          }
        } else
          Sn(
            e,
            t,
            i,
            a
          );
        break;
      case 31:
        Sn(
          e,
          t,
          i,
          a
        );
        break;
      case 13:
        Sn(
          e,
          t,
          i,
          a
        );
        break;
      case 23:
        break;
      case 22:
        p = t.stateNode, m = t.alternate, t.memoizedState !== null ? (o && m !== null && m.memoizedState === null && ws(m), p._visibility & 2 ? Sn(
          e,
          t,
          i,
          a
        ) : Br(
          e,
          t
        )) : (o && m !== null && m.memoizedState !== null && ws(t), p._visibility & 2 ? Sn(
          e,
          t,
          i,
          a
        ) : (p._visibility |= 2, Cl(
          e,
          t,
          i,
          a,
          (t.subtreeFlags & 10256) !== 0 || !1
        ))), c & 2048 && jd(m, t);
        break;
      case 24:
        Sn(
          e,
          t,
          i,
          a
        ), c & 2048 && wd(t.alternate, t);
        break;
      case 30:
        o && (c = t.alternate, c !== null && ($n(c.child, !0), $n(t.child, !0))), Sn(
          e,
          t,
          i,
          a
        );
        break;
      default:
        Sn(
          e,
          t,
          i,
          a
        );
    }
  }
  function Cl(e, t, i, a, o) {
    for (o = o && ((t.subtreeFlags & 10256) !== 0 || !1), t = t.child; t !== null; ) {
      var c = e, p = t, m = i, C = a, D = p.flags;
      switch (p.tag) {
        case 0:
        case 11:
        case 15:
          Cl(
            c,
            p,
            m,
            C,
            o
          ), Ur(8, p);
          break;
        case 23:
          break;
        case 22:
          var L = p.stateNode;
          p.memoizedState !== null ? L._visibility & 2 ? Cl(
            c,
            p,
            m,
            C,
            o
          ) : Br(
            c,
            p
          ) : (L._visibility |= 2, Cl(
            c,
            p,
            m,
            C,
            o
          )), o && D & 2048 && jd(
            p.alternate,
            p
          );
          break;
        case 24:
          Cl(
            c,
            p,
            m,
            C,
            o
          ), o && D & 2048 && wd(p.alternate, p);
          break;
        default:
          Cl(
            c,
            p,
            m,
            C,
            o
          );
      }
      t = t.sibling;
    }
  }
  function Br(e, t) {
    if (t.subtreeFlags & 10256)
      for (t = t.child; t !== null; ) {
        var i = e, a = t, o = a.flags;
        switch (a.tag) {
          case 22:
            Br(i, a), o & 2048 && jd(
              a.alternate,
              a
            );
            break;
          case 24:
            Br(i, a), o & 2048 && wd(a.alternate, a);
            break;
          default:
            Br(i, a);
        }
        t = t.sibling;
      }
  }
  var Oa = 8192;
  function Ma(e, t, i) {
    if (e.subtreeFlags & Oa)
      for (e = e.child; e !== null; )
        Fh(
          e,
          t,
          i
        ), e = e.sibling;
  }
  function Fh(e, t, i) {
    switch (e.tag) {
      case 26:
        Ma(
          e,
          t,
          i
        ), e.flags & Oa && (e.memoizedState !== null ? H1(
          i,
          Dn,
          e.memoizedState,
          e.memoizedProps
        ) : (e = e.stateNode, (t & 335544128) === t && Qy(i, e)));
        break;
      case 5:
        Ma(
          e,
          t,
          i
        ), e.flags & Oa && (e = e.stateNode, (t & 335544128) === t && Qy(i, e));
        break;
      case 3:
      case 4:
        var a = Dn;
        Dn = Pr(e.stateNode.containerInfo), Ma(
          e,
          t,
          i
        ), Dn = a;
        break;
      case 22:
        e.memoizedState === null && (a = e.alternate, a !== null && a.memoizedState !== null ? (a = Oa, Oa = 16777216, Ma(
          e,
          t,
          i
        ), Oa = a) : Ma(
          e,
          t,
          i
        ));
        break;
      case 30:
        if ((e.flags & Oa) !== 0 && (a = e.memoizedProps.name, a != null && a !== "auto")) {
          var o = e.stateNode;
          o.paired = null, on === null && (on = /* @__PURE__ */ new Map()), on.set(a, o);
        }
        Ma(
          e,
          t,
          i
        );
        break;
      default:
        Ma(
          e,
          t,
          i
        );
    }
  }
  function Kh(e) {
    var t = e.alternate;
    if (t !== null && (e = t.child, e !== null)) {
      t.child = null;
      do
        t = e.sibling, e.sibling = null, e = t;
      while (e !== null);
    }
  }
  function Vr(e) {
    var t = e.deletions;
    if ((e.flags & 16) !== 0) {
      if (t !== null)
        for (var i = 0; i < t.length; i++) {
          var a = t[i];
          Ct = a, Yh(
            a,
            e
          );
        }
      Kh(e);
    }
    if (e.subtreeFlags & 10256)
      for (e = e.child; e !== null; )
        $h(e), e = e.sibling;
  }
  function $h(e) {
    switch (e.tag) {
      case 0:
      case 11:
      case 15:
        Vr(e), e.flags & 2048 && Fi(9, e, e.return);
        break;
      case 3:
        Vr(e);
        break;
      case 12:
        Vr(e);
        break;
      case 22:
        var t = e.stateNode;
        e.memoizedState !== null && t._visibility & 2 && (e.return === null || e.return.tag !== 13) ? (t._visibility &= -3, zs(e)) : Vr(e);
        break;
      default:
        Vr(e);
    }
  }
  function zs(e) {
    var t = e.deletions;
    if ((e.flags & 16) !== 0) {
      if (t !== null)
        for (var i = 0; i < t.length; i++) {
          var a = t[i];
          Ct = a, Yh(
            a,
            e
          );
        }
      Kh(e);
    }
    for (e = e.child; e !== null; ) {
      switch (t = e, t.tag) {
        case 0:
        case 11:
        case 15:
          Fi(8, t, t.return), zs(t);
          break;
        case 22:
          i = t.stateNode, i._visibility & 2 && (i._visibility &= -3, zs(t));
          break;
        default:
          zs(t);
      }
      e = e.sibling;
    }
  }
  function Yh(e, t) {
    for (; Ct !== null; ) {
      var i = Ct;
      switch (i.tag) {
        case 0:
        case 11:
        case 15:
          Fi(8, i, t);
          break;
        case 23:
        case 22:
          if (i.memoizedState !== null && i.memoizedState.cachePool !== null) {
            var a = i.memoizedState.cachePool.pool;
            a != null && a.refCount++;
          }
          break;
        case 24:
          jr(i.memoizedState.cache);
      }
      if (a = i.child, a !== null) a.return = i, Ct = a;
      else
        e: for (i = e; Ct !== null; ) {
          a = Ct;
          var o = a.sibling, c = a.return;
          if (Hh(a), a === i) {
            Ct = null;
            break e;
          }
          if (o !== null) {
            o.return = c, Ct = o;
            break e;
          }
          Ct = c;
        }
    }
  }
  var NS = {
    getCacheForType: function(e) {
      var t = At(ft), i = t.data.get(e);
      return i === void 0 && (i = e(), t.data.set(e, i)), i;
    },
    cacheSignal: function() {
      return At(ft).controller.signal;
    }
  }, DS = typeof WeakMap == "function" ? WeakMap : Map, Ge = 0, Ze = null, Me = null, Ue = 0, $e = 0, sn = null, $i = !1, jl = !1, Rd = !1, xi = 0, rt = 0, Yi = 0, ka = 0, Ts = 0, cn = 0, wl = 0, qr = null, Zt = null, Ed = !1, Ns = 0, Ph = 0, Ds = 1 / 0, Os = null, Pi = null, at = 0, Mn = null, Ha = null, Zn = 0, Ad = 0, zd = null, Xh = null, Rl = null, El = null, Al = null, Gr = 0, Ms = null;
  function un() {
    return (Ge & 2) !== 0 && Ue !== 0 ? Ue & -Ue : re.T !== null ? Id() : Jp();
  }
  function Zh() {
    if (cn === 0)
      if ((Ue & 536870912) === 0 || ze) {
        var e = Ao;
        Ao <<= 1, (Ao & 3932160) === 0 && (Ao = 262144), cn = e;
      } else cn = 536870912;
    return e = zt.current, e !== null && (e.flags |= 32), cn;
  }
  function zl(e, t) {
    if (t != null) {
      var i = e.stateNode, a = i.ref;
      a === null && (a = i.ref = Ty(
        ci(e.memoizedProps, i)
      )), El === null && (El = []), El.push(t.bind(null, a));
    }
  }
  function Qt(e, t, i) {
    (e === Ze && ($e === 2 || $e === 9) || e.cancelPendingCommit !== null) && (Tl(e, 0), Xi(
      e,
      Ue,
      cn,
      !1
    )), ur(e, i), ((Ge & 2) === 0 || e !== Ze) && (e === Ze && ((Ge & 2) === 0 && (ka |= i), rt === 4 && Xi(
      e,
      Ue,
      cn,
      !1
    )), Qn(e));
  }
  function Qh(e, t, i) {
    if ((Ge & 6) !== 0) throw Error(s(327));
    var a = !i && (t & 127) === 0 && (t & e.expiredLanes) === 0 || cr(e, t), o = a ? kS(e, t) : Nd(e, t, !0), c = a;
    do {
      if (o === 0) {
        jl && !a && Xi(e, t, 0, !1);
        break;
      } else {
        if (i = e.current.alternate, c && !OS(i)) {
          o = Nd(e, t, !1), c = !1;
          continue;
        }
        if (o === 2) {
          if (c = t, e.errorRecoveryDisabledLanes & c)
            var p = 0;
          else
            p = e.pendingLanes & -536870913, p = p !== 0 ? p : p & 536870912 ? 536870912 : 0;
          if (p !== 0) {
            t = p;
            e: {
              var m = e;
              o = qr;
              var C = m.current.memoizedState.isDehydrated;
              if (C && (Tl(m, p).flags |= 256), p = Nd(
                m,
                p,
                !1
              ), p !== 2 && p !== 6) {
                if (Rd && !C) {
                  m.errorRecoveryDisabledLanes |= c, ka |= c, o = 4;
                  break e;
                }
                c = Zt, Zt = o, c !== null && (Zt === null ? Zt = c : Zt.push.apply(
                  Zt,
                  c
                ));
              }
              o = p;
            }
            if (c = !1, o !== 2) continue;
          }
        }
        if (o === 1) {
          Tl(e, 0), Xi(e, t, 0, !0);
          break;
        }
        e: {
          switch (a = e, c = o, c) {
            case 0:
            case 1:
              throw Error(s(345));
            case 4:
              if ((t & 4194048) !== t && (t & 62914560) !== t)
                break;
            case 6:
              Xi(
                a,
                t,
                cn,
                !$i
              );
              break e;
            case 2:
              Zt = null;
              break;
            case 3:
            case 5:
              break;
            default:
              throw Error(s(329));
          }
          if ((t & 62914560) === t && (o = Ns + 300 - $(), 10 < o)) {
            if (Xi(
              a,
              t,
              cn,
              !$i
            ), To(a, 0, !0) !== 0) break e;
            Zn = t, a.timeoutHandle = Zd(
              Jh.bind(
                null,
                a,
                i,
                Zt,
                Os,
                Ed,
                t,
                cn,
                ka,
                wl,
                $i,
                c,
                "Throttled",
                -0,
                0
              ),
              o
            );
            break e;
          }
          Jh(
            a,
            i,
            Zt,
            Os,
            Ed,
            t,
            cn,
            ka,
            wl,
            $i,
            c,
            null,
            -0,
            0
          );
        }
      }
      break;
    } while (!0);
    Qn(e);
  }
  function Jh(e, t, i, a, o, c, p, m, C, D, L, F, T, H) {
    e.timeoutHandle = -1;
    var ie = t.subtreeFlags, ce = (c & 335544064) === c;
    if (F = null, (ce || ie & 8192 || (ie & 16785408) === 16785408) && (F = {
      stylesheets: null,
      count: 0,
      imgCount: 0,
      imgBytes: 0,
      suspenseyImages: [],
      waitingForImages: !0,
      waitingForViewTransition: !1,
      unsuspend: Vn
    }, on = null, Fh(
      t,
      c,
      F
    ), ce && (ie = F, ce = e.containerInfo, ce = (ce.nodeType === 9 ? ce : ce.ownerDocument).__reactViewTransition, ce != null && (ie.count++, ie.waitingForViewTransition = !0, ie = Qr.bind(ie), ce.finished.then(ie, ie))), ie = (c & 62914560) === c ? Ns - $() : (c & 4194048) === c ? Ph - $() : 0, ie = U1(
      F,
      ie
    ), ie !== null)) {
      Zn = c, e.cancelPendingCommit = ie(
        ry.bind(
          null,
          e,
          t,
          c,
          i,
          a,
          o,
          p,
          m,
          C,
          D,
          L,
          F,
          null,
          T,
          H
        )
      ), Xi(e, c, p, !D);
      return;
    }
    ry(
      e,
      t,
      c,
      i,
      a,
      o,
      p,
      m,
      C,
      D,
      L,
      F
    );
  }
  function OS(e) {
    for (var t = e; ; ) {
      var i = t.tag;
      if ((i === 0 || i === 11 || i === 15) && t.flags & 16384 && (i = t.updateQueue, i !== null && (i = i.stores, i !== null)))
        for (var a = 0; a < i.length; a++) {
          var o = i[a], c = o.getSnapshot;
          o = o.value;
          try {
            if (!ln(c(), o)) return !1;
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
  function Xi(e, t, i, a) {
    t = Yp(e, t), t &= ~Ts, t &= ~ka, e.suspendedLanes |= t, e.pingedLanes &= ~t, a && (e.warmLanes |= t), a = e.expirationTimes;
    for (var o = t; 0 < o; ) {
      var c = 31 - nn(o), p = 1 << c;
      a[c] = -1, o &= ~p;
    }
    i !== 0 && Xp(e, i, t);
  }
  function ks() {
    return (Ge & 6) === 0 ? (Fr(0), !1) : !0;
  }
  function Td() {
    if (Me !== null) {
      if ($e === 0)
        var e = Me.return;
      else
        e = Me, pi = Ca = null, Lu(e), hl = null, Er = 0, e = Me;
      for (; e !== null; )
        Sh(e.alternate, e), e = e.return;
      Me = null;
    }
  }
  function Tl(e, t) {
    var i = e.timeoutHandle;
    return i !== -1 && (e.timeoutHandle = -1, i1(i)), i = e.cancelPendingCommit, i !== null && (e.cancelPendingCommit = null, i()), Zn = 0, Td(), Ze = e, Me = i = di(e.current, null), Ue = t, $e = 0, sn = null, $i = !1, jl = cr(e, t), Rd = !1, wl = cn = Ts = ka = Yi = rt = 0, Zt = qr = null, Ed = !1, xi = Yp(e, t), Go(), i;
  }
  function Wh(e, t) {
    je = null, re.H = gs, t === ml || t === es ? (t = rm(), $e = 3) : t === wu ? (t = rm(), $e = 4) : $e = t === Wu ? 8 : t !== null && typeof t == "object" && typeof t.then == "function" ? 6 : 1, sn = t, Me === null && (rt = 1, ms(
      e,
      yn(t, e.current)
    ));
  }
  function ey() {
    var e = zt.current;
    return e === null ? !0 : (Ue & 4194048) === Ue ? kt === null : (Ue & 62914560) === Ue || (Ue & 536870912) !== 0 ? e === kt : !1;
  }
  function ty() {
    var e = re.H;
    return re.H = gs, e === null ? gs : e;
  }
  function ny() {
    var e = re.A;
    return re.A = NS, e;
  }
  function Hs() {
    rt = 4, $i || (Ue & 4194048) !== Ue && zt.current !== null || (jl = !0), (Yi & 134217727) === 0 && (ka & 134217727) === 0 || Ze === null || Xi(
      Ze,
      Ue,
      cn,
      !1
    );
  }
  function Nd(e, t, i) {
    var a = Ge;
    Ge |= 2;
    var o = ty(), c = ny();
    (Ze !== e || Ue !== t) && (Os = null, Tl(e, t)), t = !1;
    var p = rt;
    e: do
      try {
        if ($e !== 0 && Me !== null) {
          var m = Me, C = sn;
          switch ($e) {
            case 8:
              Td(), p = 6;
              break e;
            case 3:
            case 2:
            case 9:
            case 6:
              zt.current === null && (t = !0);
              var D = $e;
              if ($e = 0, sn = null, Nl(e, m, C, D), i && jl) {
                p = 0;
                break e;
              }
              break;
            default:
              D = $e, $e = 0, sn = null, Nl(e, m, C, D);
          }
        }
        MS(), p = rt;
        break;
      } catch (L) {
        Wh(e, L);
      }
    while (!0);
    return t && e.shellSuspendCounter++, pi = Ca = null, Ge = a, re.H = o, re.A = c, Me === null && (Ze = null, Ue = 0, Go()), p;
  }
  function MS() {
    for (; Me !== null; ) iy(Me);
  }
  function kS(e, t) {
    var i = Ge;
    Ge |= 2;
    var a = ty(), o = ny();
    Ze !== e || Ue !== t ? (Os = null, Ds = $() + 500, Tl(e, t)) : jl = cr(
      e,
      t
    );
    e: do
      try {
        if ($e !== 0 && Me !== null) {
          t = Me;
          var c = sn;
          t: switch ($e) {
            case 1:
              $e = 0, sn = null, Nl(e, t, c, 1);
              break;
            case 2:
            case 9:
              if (am(c)) {
                $e = 0, sn = null, ay(t);
                break;
              }
              t = function() {
                $e !== 2 && $e !== 9 || Ze !== e || ($e = 7), Qn(e);
              }, c.then(t, t);
              break e;
            case 3:
              $e = 7;
              break e;
            case 4:
              $e = 5;
              break e;
            case 7:
              am(c) ? ($e = 0, sn = null, ay(t)) : ($e = 0, sn = null, Nl(e, t, c, 7));
              break;
            case 5:
              var p = null;
              switch (Me.tag) {
                case 26:
                  p = Me.memoizedState;
                case 5:
                case 27:
                  var m = Me;
                  if (p ? Xy(p) : m.stateNode.complete) {
                    $e = 0, sn = null;
                    var C = m.sibling;
                    if (C !== null) Me = C;
                    else {
                      var D = m.return;
                      D !== null ? (Me = D, Us(D)) : Me = null;
                    }
                    break t;
                  }
              }
              $e = 0, sn = null, Nl(e, t, c, 5);
              break;
            case 6:
              $e = 0, sn = null, Nl(e, t, c, 6);
              break;
            case 8:
              Td(), rt = 6;
              break e;
            default:
              throw Error(s(462));
          }
        }
        HS();
        break;
      } catch (L) {
        Wh(e, L);
      }
    while (!0);
    return pi = Ca = null, re.H = a, re.A = o, Ge = i, Me !== null ? 0 : (Ze = null, Ue = 0, Go(), rt);
  }
  function HS() {
    for (; Me !== null && !Ic(); )
      iy(Me);
  }
  function iy(e) {
    var t = xh(e.alternate, e, xi);
    e.memoizedProps = e.pendingProps, t === null ? Us(e) : Me = t;
  }
  function ay(e) {
    var t = e, i = t.alternate;
    switch (t.tag) {
      case 15:
      case 0:
        t = fh(
          i,
          t,
          t.pendingProps,
          t.type,
          void 0,
          Ue
        );
        break;
      case 11:
        t = fh(
          i,
          t,
          t.pendingProps,
          t.type.render,
          t.ref,
          Ue
        );
        break;
      case 5:
        Lu(t);
        var a = t;
        a === St && (ze ? (Xo(a), a.tag === 5 && a.stateNode != null && (Je = a.stateNode)) : (Xo(a), ze = !0));
      default:
        Sh(i, t), t = Me = Yg(t, xi), t = xh(i, t, xi);
    }
    e.memoizedProps = e.pendingProps, t === null ? Us(e) : Me = t;
  }
  function Nl(e, t, i, a) {
    pi = Ca = null, Lu(t), hl = null, Er = 0;
    var o = t.return;
    try {
      if (CS(
        e,
        o,
        t,
        i,
        Ue
      )) {
        rt = 1, ms(
          e,
          yn(i, e.current)
        ), Me = null;
        return;
      }
    } catch (c) {
      if (o !== null) throw Me = o, c;
      rt = 1, ms(
        e,
        yn(i, e.current)
      ), Me = null;
      return;
    }
    t.flags & 32768 ? (ze || a === 1 ? e = !0 : jl || (Ue & 536870912) !== 0 ? e = !1 : ($i = e = !0, (a === 2 || a === 9 || a === 3 || a === 6) && (a = zt.current, a !== null && a.tag === 13 && (a.flags |= 16384))), ly(t, e)) : Us(t);
  }
  function Us(e) {
    var t = e;
    do {
      if ((t.flags & 32768) !== 0) {
        ly(
          t,
          $i
        );
        return;
      }
      e = t.return;
      var i = ES(
        t.alternate,
        t,
        xi
      );
      if (i !== null) {
        Me = i;
        return;
      }
      if (t = t.sibling, t !== null) {
        Me = t;
        return;
      }
      Me = t = e;
    } while (t !== null);
    rt === 0 && (rt = 5);
  }
  function ly(e, t) {
    do {
      var i = AS(e.alternate, e);
      if (i !== null) {
        i.flags &= 32767, Me = i;
        return;
      }
      if (i = e.return, i !== null && (i.flags |= 32768, i.subtreeFlags = 0, i.deletions = null), !t && (e = e.sibling, e !== null)) {
        Me = e;
        return;
      }
      Me = e = i;
    } while (e !== null);
    rt = 6, Me = null;
  }
  function ry(e, t, i, a, o, c, p, m, C, D, L, F) {
    e.cancelPendingCommit = null;
    do
      Ls();
    while (at !== 0);
    if ((Ge & 6) !== 0) throw Error(s(327));
    if (t !== null) {
      if (t === e.current) throw Error(s(177));
      e === Ze && (Me = Ze = null, Ue = 0), Ha = t, Mn = e, Zn = i, zd = o, Xh = a, US(
        e,
        t,
        i,
        p,
        m,
        C,
        F
      );
    }
  }
  function US(e, t, i, a, o, c, p) {
    var m = t.lanes | t.childLanes;
    if (Ad = m, m |= fu, c0(
      e,
      i,
      m,
      a,
      o,
      c
    ), El = null, (i & 335544064) === i ? (Al = dS(e), a = 10262) : (Al = null, a = 10256), (t.subtreeFlags & a) !== 0 || (t.flags & a) !== 0 ? (e.callbackNode = null, e.callbackPriority = 0, GS(Za, function() {
      return kd(), null;
    })) : (e.callbackNode = null, e.callbackPriority = 0), Cs = !1, a = (t.flags & 13878) !== 0, (t.subtreeFlags & 13878) !== 0 || a) {
      a = re.T, re.T = null, o = fe.p, fe.p = 2, c = Ge, Ge |= 4;
      try {
        zS(e, t, i);
      } finally {
        Ge = c, fe.p = o, re.T = a;
      }
    }
    at = 1, Cs ? Rl = c1(
      p,
      e.containerInfo,
      Al,
      Dd,
      Od,
      IS,
      Md,
      kd,
      LS
    ) : (Dd(), Od(), Md());
  }
  function LS(e) {
    if (at !== 0) {
      var t = Mn.onRecoverableError;
      t(e, { componentStack: null });
    }
  }
  function IS() {
    at === 3 && (at = 0, qh(Ha, Mn), at = 4);
  }
  function Dd() {
    if (at === 1) {
      at = 0;
      var e = Mn, t = Ha, i = Zn, a = (t.flags & 13878) !== 0;
      if ((t.subtreeFlags & 13878) !== 0 || a) {
        a = re.T, re.T = null;
        var o = fe.p;
        fe.p = 2;
        var c = Ge;
        Ge |= 4;
        try {
          Ir = Rs = !1, Bh(t, e, i), i = Yd;
          var p = Ug(e.containerInfo), m = i.focusedElem, C = i.selectionRange;
          if (p !== m && m && m.ownerDocument && Hg(
            m.ownerDocument.documentElement,
            m
          )) {
            if (C !== null && ou(m)) {
              var D = C.start, L = C.end;
              if (L === void 0 && (L = D), "selectionStart" in m)
                m.selectionStart = D, m.selectionEnd = Math.min(
                  L,
                  m.value.length
                );
              else {
                var F = m.ownerDocument || document, T = F && F.defaultView || window;
                if (T.getSelection) {
                  var H = T.getSelection(), ie = m.textContent.length, ce = Math.min(C.start, ie), we = C.end === void 0 ? ce : Math.min(C.end, ie);
                  !H.extend && ce > we && (p = we, we = ce, ce = p);
                  var N = kg(
                    m,
                    ce
                  ), w = kg(
                    m,
                    we
                  );
                  if (N && w && (H.rangeCount !== 1 || H.anchorNode !== N.node || H.anchorOffset !== N.offset || H.focusNode !== w.node || H.focusOffset !== w.offset)) {
                    var M = F.createRange();
                    M.setStart(N.node, N.offset), H.removeAllRanges(), ce > we ? (H.addRange(M), H.extend(w.node, w.offset)) : (M.setEnd(w.node, w.offset), H.addRange(M));
                  }
                }
              }
            }
            for (F = [], H = m; H = H.parentNode; )
              H.nodeType === 1 && F.push({
                element: H,
                left: H.scrollLeft,
                top: H.scrollTop
              });
            for (typeof m.focus == "function" && m.focus(), m = 0; m < F.length; m++) {
              var G = F[m];
              G.element.scrollLeft = G.left, G.element.scrollTop = G.top;
            }
          }
          Il = !!$d, Yd = $d = null;
        } finally {
          Ge = c, fe.p = o, re.T = a;
        }
      }
      e.current = t, at = 2;
    }
  }
  function Od() {
    if (at === 2) {
      at = 0;
      var e = Mn, t = Ha, i = (t.flags & 8772) !== 0;
      if ((t.subtreeFlags & 8772) !== 0 || i) {
        i = re.T, re.T = null;
        var a = fe.p;
        fe.p = 2;
        var o = Ge;
        Ge |= 4;
        try {
          Mh(e, t.alternate, t);
        } finally {
          Ge = o, fe.p = a, re.T = i;
        }
      }
      at = 3;
    }
  }
  function Md() {
    if (at === 4 || at === 3) {
      at = 0;
      var e = Rl;
      Rl = null, pa();
      var t = Mn, i = Ha, a = Zn, o = Xh, c = (a & 335544064) === a ? 10262 : 10256;
      if ((i.subtreeFlags & c) !== 0 || (i.flags & c) !== 0 ? at = 5 : (at = 0, Ha = Mn = null, oy(t, t.pendingLanes)), c = t.pendingLanes, c === 0 && (Pi = null), Gc(a), i = i.stateNode, tn && typeof tn.onCommitFiberRoot == "function")
        try {
          tn.onCommitFiberRoot(
            sr,
            i,
            void 0,
            (i.current.flags & 128) === 128
          );
        } catch {
        }
      if (o !== null) {
        i = re.T, c = fe.p, fe.p = 2, re.T = null;
        try {
          for (var p = t.onRecoverableError, m = 0; m < o.length; m++) {
            var C = o[m];
            p(C.value, {
              componentStack: C.stack
            });
          }
        } finally {
          re.T = i, fe.p = c;
        }
      }
      if (o = El, p = Al, Al = null, o !== null && (El = null, p === null && (p = []), e !== null))
        for (C = 0; C < o.length; C++)
          i = (0, o[C])(
            p
          ), i !== void 0 && e.finished.finally(i);
      (Zn & 3) !== 0 && Ls(), Qn(t), c = t.pendingLanes, (a & 261930) !== 0 && (c & 42) !== 0 ? t === Ms ? Gr++ : (Gr = 0, Ms = t) : (Gr = 0, Ms = null), Fr(0);
    }
  }
  function oy(e, t) {
    (e.pooledCacheLanes &= t) === 0 && (t = e.pooledCache, t != null && (e.pooledCache = null, jr(t)));
  }
  function Ls() {
    return Rl !== null && (Rl.skipTransition(), Rl = null), Dd(), Od(), Md(), kd();
  }
  function kd() {
    if (at !== 5) return !1;
    var e = Mn, t = Ad;
    Ad = 0;
    var i = Gc(Zn), a = re.T, o = fe.p;
    try {
      fe.p = 32 > i ? 32 : i, re.T = null, i = zd, zd = null;
      var c = Mn, p = Zn;
      if (at = 0, Ha = Mn = null, Zn = 0, (Ge & 6) !== 0) throw Error(s(331));
      var m = Ge;
      if (Ge |= 4, $h(c.current), Gh(
        c,
        c.current,
        p,
        i
      ), Ge = m, Fr(0, !1), tn && typeof tn.onPostCommitFiberRoot == "function")
        try {
          tn.onPostCommitFiberRoot(sr, c);
        } catch {
        }
      return !0;
    } finally {
      fe.p = o, re.T = a, oy(e, t);
    }
  }
  function sy(e, t, i) {
    t = yn(i, t), t = Ju(e.stateNode, t, 2), e = Bi(e, t, 2), e !== null && (ur(e, 2), Qn(e));
  }
  function Ye(e, t, i) {
    if (e.tag === 3)
      sy(e, e, i);
    else
      for (; t !== null; ) {
        if (t.tag === 3) {
          sy(
            t,
            e,
            i
          );
          break;
        } else if (t.tag === 1) {
          var a = t.stateNode;
          if (typeof t.type.getDerivedStateFromError == "function" || typeof a.componentDidCatch == "function" && (Pi === null || !Pi.has(a))) {
            e = yn(i, e), i = ah(2), a = Bi(t, i, 2), a !== null && (lh(
              i,
              a,
              t,
              e
            ), ur(a, 2), Qn(a));
            break;
          }
        }
        t = t.return;
      }
  }
  function Hd(e, t, i) {
    var a = e.pingCache;
    if (a === null) {
      a = e.pingCache = new DS();
      var o = /* @__PURE__ */ new Set();
      a.set(t, o);
    } else
      o = a.get(t), o === void 0 && (o = /* @__PURE__ */ new Set(), a.set(t, o));
    o.has(i) || (Rd = !0, o.add(i), e = BS.bind(null, e, t, i), t.then(e, e));
  }
  function BS(e, t, i) {
    var a = e.pingCache;
    a !== null && a.delete(t), e.pingedLanes |= e.suspendedLanes & i, e.warmLanes &= ~i, Ze === e && (Ue & i) === i && ((rt === 4 || rt === 3 && (Ue & 62914560) === Ue && 300 > $() - Ns) && (Ge & 2) === 0 ? Tl(e, 0) : Ts |= i, wl === Ue && (wl = 0)), Qn(e);
  }
  function cy(e, t) {
    t === 0 && (t = Pp()), e = ba(e, t), e !== null && (ur(e, t), Qn(e));
  }
  function VS(e) {
    var t = e.memoizedState, i = 0;
    t !== null && (i = t.retryLane), cy(e, i);
  }
  function qS(e, t) {
    var i = 0;
    switch (e.tag) {
      case 31:
      case 13:
        var a = e.stateNode, o = e.memoizedState;
        o !== null && (i = o.retryLane);
        break;
      case 19:
        a = e.stateNode;
        break;
      case 22:
        a = e.stateNode._retryCache;
        break;
      default:
        throw Error(s(314));
    }
    a !== null && a.delete(t), cy(e, i);
  }
  function GS(e, t) {
    return fa(e, t);
  }
  var Dl = null, Ol = null, Ud = !1, Is = !1, Ld = !1, Zi = 0;
  function Qn(e) {
    e !== Ol && e.next === null && (Ol === null ? Dl = Ol = e : Ol = Ol.next = e), Is = !0, Ud || (Ud = !0, KS());
  }
  function Fr(e, t) {
    if (!Ld && Is) {
      Ld = !0;
      do
        for (var i = !1, a = Dl; a !== null; ) {
          if (e !== 0) {
            var o = a.pendingLanes;
            if (o === 0) var c = 0;
            else {
              var p = a.suspendedLanes, m = a.pingedLanes;
              c = (1 << 31 - nn(42 | e) + 1) - 1, c &= o & ~(p & ~m), c = c & 201326741 ? c & 201326741 | 1 : c ? c | 2 : 0;
            }
            c !== 0 && (i = !0, py(a, c));
          } else
            c = Ue, c = To(
              a,
              a === Ze ? c : 0,
              a.cancelPendingCommit !== null || a.timeoutHandle !== -1
            ), (c & 3) === 0 || cr(a, c) || (i = !0, py(a, c));
          a = a.next;
        }
      while (i);
      Ld = !1;
    }
  }
  function FS() {
    uy();
  }
  function uy() {
    Is = Ud = !1;
    var e = 0;
    Zi !== 0 && n1() && (e = Zi);
    for (var t = $(), i = null, a = Dl; a !== null; ) {
      var o = a.next, c = dy(a, t);
      c === 0 ? (a.next = null, i === null ? Dl = o : i.next = o, o === null && (Ol = i)) : (i = a, (e !== 0 || (c & 3) !== 0) && (Is = !0)), a = o;
    }
    at !== 0 && at !== 5 || Fr(e), Zi !== 0 && (Zi = 0);
  }
  function dy(e, t) {
    for (var i = e.suspendedLanes, a = e.pingedLanes, o = e.expirationTimes, c = e.pendingLanes & -62914561; 0 < c; ) {
      var p = 31 - nn(c), m = 1 << p, C = o[p];
      C === -1 ? ((m & i) === 0 || (m & a) !== 0) && (o[p] = s0(m, t)) : C <= t && (e.expiredLanes |= m), c &= ~m;
    }
    if (t = Ze, i = Ue, i = To(
      e,
      e === t ? i : 0,
      e.cancelPendingCommit !== null || e.timeoutHandle !== -1
    ), a = e.callbackNode, i === 0 || e === t && ($e === 2 || $e === 9) || e.cancelPendingCommit !== null)
      return a !== null && a !== null && rr(a), e.callbackNode = null, e.callbackPriority = 0;
    if ((i & 3) === 0 || cr(e, i)) {
      if (t = i & -i, t === e.callbackPriority) return t;
      switch (a !== null && rr(a), Gc(i)) {
        case 2:
        case 8:
          i = ga;
          break;
        case 32:
          i = Za;
          break;
        case 268435456:
          i = Qa;
          break;
        default:
          i = Za;
      }
      return a = fy.bind(null, e), i = fa(i, a), e.callbackPriority = t, e.callbackNode = i, t;
    }
    return a !== null && a !== null && rr(a), e.callbackPriority = 2, e.callbackNode = null, 2;
  }
  function fy(e, t) {
    if (at !== 0 && at !== 5)
      return e.callbackNode = null, e.callbackPriority = 0, null;
    var i = e.callbackNode;
    if (Ls() && e.callbackNode !== i)
      return null;
    var a = Ue;
    return a = To(
      e,
      e === Ze ? a : 0,
      e.cancelPendingCommit !== null || e.timeoutHandle !== -1
    ), a === 0 ? null : (Qh(e, a, t), dy(e, $()), e.callbackNode != null && e.callbackNode === i ? fy.bind(null, e) : null);
  }
  function py(e, t) {
    if (Ls()) return null;
    Qh(e, t, !0);
  }
  function KS() {
    a1(function() {
      (Ge & 6) !== 0 ? fa(
        gn,
        FS
      ) : uy();
    });
  }
  function Id() {
    if (Zi === 0) {
      var e = Ra;
      e === 0 && (e = Eo, Eo <<= 1, (Eo & 261888) === 0 && (Eo = 256)), Zi = e;
    }
    return Zi;
  }
  function gy(e) {
    return e == null || typeof e == "symbol" || typeof e == "boolean" ? null : typeof e == "function" ? e : ko(e);
  }
  function $S(e, t, i, a, o) {
    if (t === "submit" && i && i.stateNode === o) {
      var c = gy(
        (o[$t] || null).action
      ), p = a.submitter;
      p && (t = (t = p[$t] || null) ? gy(t.formAction) : p.getAttribute("formAction"), t !== null && (c = t, p = null));
      var m = new Io(
        "action",
        "action",
        null,
        a,
        o
      );
      e.push({
        event: m,
        listeners: [
          {
            instance: null,
            listener: function() {
              if (a.defaultPrevented) {
                if (Zi !== 0) {
                  var C = new FormData(o, p);
                  Yu(
                    i,
                    {
                      pending: !0,
                      data: C,
                      method: o.method,
                      action: c
                    },
                    null,
                    C
                  );
                }
              } else
                typeof c == "function" && (m.preventDefault(), C = new FormData(o, p), Yu(
                  i,
                  {
                    pending: !0,
                    data: C,
                    method: o.method,
                    action: c
                  },
                  c,
                  C
                ));
            },
            currentTarget: o
          }
        ]
      });
    }
  }
  for (var Bd = 0; Bd < du.length; Bd++) {
    var Vd = du[Bd], YS = Vd.toLowerCase(), PS = Vd[0].toUpperCase() + Vd.slice(1);
    Tn(
      YS,
      "on" + PS
    );
  }
  Tn(Bg, "onAnimationEnd"), Tn(Vg, "onAnimationIteration"), Tn(qg, "onAnimationStart"), Tn("dblclick", "onDoubleClick"), Tn("focusin", "onFocus"), Tn("focusout", "onBlur"), Tn(iS, "onTransitionRun"), Tn(aS, "onTransitionStart"), Tn(lS, "onTransitionCancel"), Tn(Gg, "onTransitionEnd"), tl("onMouseEnter", ["mouseout", "mouseover"]), tl("onMouseLeave", ["mouseout", "mouseover"]), tl("onPointerEnter", ["pointerout", "pointerover"]), tl("onPointerLeave", ["pointerout", "pointerover"]), ya(
    "onChange",
    "change click focusin focusout input keydown keyup selectionchange".split(" ")
  ), ya(
    "onSelect",
    "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(
      " "
    )
  ), ya("onBeforeInput", [
    "compositionend",
    "keypress",
    "textInput",
    "paste"
  ]), ya(
    "onCompositionEnd",
    "compositionend focusout keydown keypress keyup mousedown".split(" ")
  ), ya(
    "onCompositionStart",
    "compositionstart focusout keydown keypress keyup mousedown".split(" ")
  ), ya(
    "onCompositionUpdate",
    "compositionupdate focusout keydown keypress keyup mousedown".split(" ")
  );
  var Kr = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(
    " "
  ), XS = new Set(
    "beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(Kr)
  );
  function my(e, t) {
    t = (t & 4) !== 0;
    for (var i = 0; i < e.length; i++) {
      var a = e[i], o = a.event;
      a = a.listeners;
      e: {
        var c = void 0;
        if (t)
          for (var p = a.length - 1; 0 <= p; p--) {
            var m = a[p], C = m.instance, D = m.currentTarget;
            if (m = m.listener, C !== c && o.isPropagationStopped())
              break e;
            c = m, o.currentTarget = D;
            try {
              c(o);
            } catch (L) {
              qo(L);
            }
            o.currentTarget = null, c = C;
          }
        else
          for (p = 0; p < a.length; p++) {
            if (m = a[p], C = m.instance, D = m.currentTarget, m = m.listener, C !== c && o.isPropagationStopped())
              break e;
            c = m, o.currentTarget = D;
            try {
              c(o);
            } catch (L) {
              qo(L);
            }
            o.currentTarget = null, c = C;
          }
      }
    }
  }
  function ke(e, t) {
    var i = t[eg];
    i === void 0 && (i = t[eg] = /* @__PURE__ */ new Set());
    var a = e + "__bubble";
    i.has(a) || (hy(t, e, 2, !1), i.add(a));
  }
  function qd(e, t, i) {
    var a = 0;
    t && (a |= 4), hy(
      i,
      e,
      a,
      t
    );
  }
  var Bs = "_reactListening" + Math.random().toString(36).slice(2);
  function Gd(e) {
    if (!e[Bs]) {
      e[Bs] = !0, ig.forEach(function(i) {
        i !== "selectionchange" && (XS.has(i) || qd(i, !1, e), qd(i, !0, e));
      });
      var t = e.nodeType === 9 ? e : e.ownerDocument;
      t === null || t[Bs] || (t[Bs] = !0, qd("selectionchange", !1, t));
    }
  }
  function hy(e, t, i, a) {
    switch (lv(t)) {
      case 2:
        var o = V1;
        break;
      case 8:
        o = q1;
        break;
      default:
        o = uf;
    }
    i = o.bind(
      null,
      t,
      i,
      e
    ), o = void 0, !Qc || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (o = !0), a ? o !== void 0 ? e.addEventListener(t, i, {
      capture: !0,
      passive: o
    }) : e.addEventListener(t, i, !0) : o !== void 0 ? e.addEventListener(t, i, {
      passive: o
    }) : e.addEventListener(t, i, !1);
  }
  function Fd(e, t, i, a, o) {
    var c = a;
    if ((t & 1) === 0 && (t & 2) === 0 && a !== null)
      e: for (; ; ) {
        if (a === null) return;
        var p = a.tag;
        if (p === 3 || p === 4) {
          var m = a.stateNode.containerInfo;
          if (m === o) break;
          if (p === 4)
            for (p = a.return; p !== null; ) {
              var C = p.tag;
              if ((C === 3 || C === 4) && p.stateNode.containerInfo === o)
                return;
              p = p.return;
            }
          for (; m !== null; ) {
            if (p = ha(m), p === null) return;
            if (C = p.tag, C === 5 || C === 6 || C === 26 || C === 27) {
              a = c = p;
              continue e;
            }
            m = m.parentNode;
          }
        }
        a = a.return;
      }
    hg(function() {
      var D = c, L = Xc(i), F = [];
      e: {
        var T = Fg.get(e);
        if (T !== void 0) {
          var H = Io, ie = e;
          switch (e) {
            case "keypress":
              if (Uo(i) === 0) break e;
            case "keydown":
            case "keyup":
              H = O0;
              break;
            case "focusin":
              ie = "focus", H = tu;
              break;
            case "focusout":
              ie = "blur", H = tu;
              break;
            case "beforeblur":
            case "afterblur":
              H = tu;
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
              H = xg;
              break;
            case "drag":
            case "dragend":
            case "dragenter":
            case "dragexit":
            case "dragleave":
            case "dragover":
            case "dragstart":
            case "drop":
              H = S0;
              break;
            case "touchcancel":
            case "touchend":
            case "touchmove":
            case "touchstart":
              H = L0;
              break;
            case Bg:
            case Vg:
            case qg:
              H = j0;
              break;
            case Gg:
              H = B0;
              break;
            case "scroll":
            case "scrollend":
              H = x0;
              break;
            case "wheel":
              H = q0;
              break;
            case "copy":
            case "cut":
            case "paste":
              H = R0;
              break;
            case "gotpointercapture":
            case "lostpointercapture":
            case "pointercancel":
            case "pointerdown":
            case "pointermove":
            case "pointerout":
            case "pointerover":
            case "pointerup":
              H = Sg;
              break;
            case "submit":
              H = H0;
              break;
            case "toggle":
            case "beforetoggle":
              H = F0;
          }
          var ce = (t & 4) !== 0, we = !ce && (e === "scroll" || e === "scrollend"), N = ce ? T !== null ? T + "Capture" : null : T;
          ce = [];
          for (var w = D, M; w !== null; ) {
            var G = w;
            if (M = G.stateNode, G = G.tag, G !== 5 && G !== 26 && G !== 27 || M === null || N === null || (G = pr(w, N), G != null && ce.push(
              $r(w, G, M)
            )), we) break;
            w = w.return;
          }
          0 < ce.length && (T = new H(
            T,
            ie,
            null,
            i,
            L
          ), F.push({ event: T, listeners: ce }));
        }
      }
      if ((t & 7) === 0) {
        e: {
          if (H = e === "mouseover" || e === "pointerover", T = e === "mouseout" || e === "pointerout", H && i !== Pc && (ie = i.relatedTarget || i.fromElement) && (ha(ie) || ie[Ja]))
            break e;
          (T || H) && (ie = L.window === L ? L : (H = L.ownerDocument) ? H.defaultView || H.parentWindow : window, T ? (H = i.relatedTarget || i.toElement, T = D, H = H ? ha(H) : null, H !== null && (we = f(H), ce = H.tag, H !== we || ce !== 5 && ce !== 27 && ce !== 6) && (H = null)) : (T = null, H = D), T !== H && (ce = xg, G = "onMouseLeave", N = "onMouseEnter", w = "mouse", (e === "pointerout" || e === "pointerover") && (ce = Sg, G = "onPointerLeave", N = "onPointerEnter", w = "pointer"), we = T == null ? ie : fr(T), M = H == null ? ie : fr(H), ie = new ce(
            G,
            w + "leave",
            T,
            i,
            L
          ), ie.target = we, ie.relatedTarget = M, G = null, ha(L) === D && (ce = new ce(
            N,
            w + "enter",
            H,
            i,
            L
          ), ce.target = M, ce.relatedTarget = we, G = ce), we = G, ce = T && H ? V(
            T,
            H,
            ZS
          ) : null, T !== null && yy(
            F,
            ie,
            T,
            ce,
            !1
          ), H !== null && we !== null && yy(
            F,
            we,
            H,
            ce,
            !0
          )));
        }
        e: {
          if (T = D ? fr(D) : window, H = T.nodeName && T.nodeName.toLowerCase(), H === "select" || H === "input" && T.type === "file")
            var oe = zg;
          else if (Eg(T))
            if (Tg)
              oe = eS;
            else {
              oe = J0;
              var Le = Q0;
            }
          else
            H = T.nodeName, !H || H.toLowerCase() !== "input" || T.type !== "checkbox" && T.type !== "radio" ? D && Yc(D.elementType) && (oe = zg) : oe = W0;
          if (oe && (oe = oe(e, D))) {
            Ag(
              F,
              oe,
              i,
              L
            );
            break e;
          }
          Le && Le(e, T, D);
        }
        switch (Le = D ? fr(D) : window, e) {
          case "focusin":
            (Eg(Le) || Le.contentEditable === "true") && (ol = Le, su = D, Sr = null);
            break;
          case "focusout":
            Sr = su = ol = null;
            break;
          case "mousedown":
            cu = !0;
            break;
          case "contextmenu":
          case "mouseup":
          case "dragend":
            cu = !1, Lg(F, i, L);
            break;
          case "selectionchange":
            if (nS) break;
          case "keydown":
          case "keyup":
            Lg(F, i, L);
        }
        var pe;
        if (iu)
          e: {
            switch (e) {
              case "compositionstart":
                var he = "onCompositionStart";
                break e;
              case "compositionend":
                he = "onCompositionEnd";
                break e;
              case "compositionupdate":
                he = "onCompositionUpdate";
                break e;
            }
            he = void 0;
          }
        else
          rl ? wg(e, i) && (he = "onCompositionEnd") : e === "keydown" && i.keyCode === 229 && (he = "onCompositionStart");
        he && (_g && i.locale !== "ko" && (rl || he !== "onCompositionStart" ? he === "onCompositionEnd" && rl && (pe = yg()) : (Ni = L, Jc = "value" in Ni ? Ni.value : Ni.textContent, rl = !0)), Le = Vs(D, he), 0 < Le.length && (he = new bg(
          he,
          e,
          null,
          i,
          L
        ), F.push({ event: he, listeners: Le }), pe ? he.data = pe : (pe = Rg(i), pe !== null && (he.data = pe)))), (pe = $0 ? Y0(e, i) : P0(e, i)) && (he = Vs(D, "onBeforeInput"), 0 < he.length && (Le = new bg(
          "onBeforeInput",
          "beforeinput",
          null,
          i,
          L
        ), F.push({
          event: Le,
          listeners: he
        }), Le.data = pe)), $S(
          F,
          e,
          D,
          i,
          L
        );
      }
      my(F, t);
    });
  }
  function $r(e, t, i) {
    return {
      instance: e,
      listener: t,
      currentTarget: i
    };
  }
  function Vs(e, t) {
    for (var i = t + "Capture", a = []; e !== null; ) {
      var o = e, c = o.stateNode;
      if (o = o.tag, o !== 5 && o !== 26 && o !== 27 || c === null || (o = pr(e, i), o != null && a.unshift(
        $r(e, o, c)
      ), o = pr(e, t), o != null && a.push(
        $r(e, o, c)
      )), e.tag === 3) return a;
      e = e.return;
    }
    return [];
  }
  function ZS(e) {
    if (e === null) return null;
    do
      e = e.return;
    while (e && e.tag !== 5 && e.tag !== 27);
    return e || null;
  }
  function yy(e, t, i, a, o) {
    for (var c = t._reactName, p = []; i !== null && i !== a; ) {
      var m = i, C = m.alternate, D = m.stateNode;
      if (m = m.tag, C !== null && C === a) break;
      m !== 5 && m !== 26 && m !== 27 || D === null || (C = D, o ? (D = pr(i, c), D != null && p.unshift(
        $r(i, D, C)
      )) : o || (D = pr(i, c), D != null && p.push(
        $r(i, D, C)
      ))), i = i.return;
    }
    p.length !== 0 && e.push({ event: t, listeners: p });
  }
  var QS = /\r\n?/g, JS = /\u0000|\uFFFD/g;
  function vy(e) {
    return (typeof e == "string" ? e : "" + e).replace(QS, `
`).replace(JS, "");
  }
  function xy(e, t) {
    return t = vy(t), vy(e) === t;
  }
  function Pe(e, t, i, a, o, c) {
    switch (i) {
      case "children":
        if (typeof a == "string")
          t === "body" || t === "textarea" && a === "" || il(e, a);
        else if (typeof a == "number" || typeof a == "bigint")
          t !== "body" && il(e, "" + a);
        else return;
        break;
      case "className":
        Mo(e, "class", a);
        break;
      case "tabIndex":
        Mo(e, "tabindex", a);
        break;
      case "dir":
      case "role":
      case "viewBox":
      case "width":
      case "height":
        Mo(e, i, a);
        break;
      case "style":
        gg(e, a, c);
        return;
      case "data":
        if (t !== "object") {
          Mo(e, "data", a);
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
        a = ko(a), e.setAttribute(i, a);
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
          typeof c == "function" && (i === "formAction" ? (t !== "input" && Pe(e, t, "name", o.name, o, null), Pe(
            e,
            t,
            "formEncType",
            o.formEncType,
            o,
            null
          ), Pe(
            e,
            t,
            "formMethod",
            o.formMethod,
            o,
            null
          ), Pe(
            e,
            t,
            "formTarget",
            o.formTarget,
            o,
            null
          )) : (Pe(e, t, "encType", o.encType, o, null), Pe(e, t, "method", o.method, o, null), Pe(e, t, "target", o.target, o, null)));
        if (a == null || typeof a == "symbol" || typeof a == "boolean") {
          e.removeAttribute(i);
          break;
        }
        a = ko(a), e.setAttribute(i, a);
        break;
      case "onClick":
        a != null && (e.onclick = Vn);
        return;
      case "onScroll":
        a != null && ke("scroll", e);
        return;
      case "onScrollEnd":
        a != null && ke("scrollend", e);
        return;
      case "dangerouslySetInnerHTML":
        if (a != null) {
          if (typeof a != "object" || !("__html" in a))
            throw Error(s(61));
          if (i = a.__html, i != null) {
            if (o.children != null) throw Error(s(60));
            (c != null ? c.__html : void 0) !== i && (e.innerHTML = i);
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
        i = ko(a), e.setAttributeNS(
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
        ke("beforetoggle", e), ke("toggle", e), Oo(e, "popover", a);
        break;
      case "xlinkActuate":
        oi(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:actuate",
          a
        );
        break;
      case "xlinkArcrole":
        oi(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:arcrole",
          a
        );
        break;
      case "xlinkRole":
        oi(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:role",
          a
        );
        break;
      case "xlinkShow":
        oi(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:show",
          a
        );
        break;
      case "xlinkTitle":
        oi(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:title",
          a
        );
        break;
      case "xlinkType":
        oi(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:type",
          a
        );
        break;
      case "xmlBase":
        oi(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:base",
          a
        );
        break;
      case "xmlLang":
        oi(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:lang",
          a
        );
        break;
      case "xmlSpace":
        oi(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:space",
          a
        );
        break;
      case "is":
        Oo(e, "is", a);
        break;
      case "innerText":
      case "textContent":
        return;
      default:
        if (!(2 < i.length) || i[0] !== "o" && i[0] !== "O" || i[1] !== "n" && i[1] !== "N")
          i = y0.get(i) || i, Oo(e, i, a);
        else return;
    }
    qe = !0;
  }
  function Kd(e, t, i, a, o, c) {
    switch (i) {
      case "style":
        gg(e, a, c);
        return;
      case "dangerouslySetInnerHTML":
        if (a != null) {
          if (typeof a != "object" || !("__html" in a))
            throw Error(s(61));
          if (i = a.__html, i != null) {
            if (o.children != null) throw Error(s(60));
            (c != null ? c.__html : void 0) !== i && (e.innerHTML = i);
          }
        }
        break;
      case "children":
        if (typeof a == "string") il(e, a);
        else if (typeof a == "number" || typeof a == "bigint")
          il(e, "" + a);
        else return;
        break;
      case "onScroll":
        a != null && ke("scroll", e);
        return;
      case "onScrollEnd":
        a != null && ke("scrollend", e);
        return;
      case "onClick":
        a != null && (e.onclick = Vn);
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
        if (!ag.hasOwnProperty(i))
          e: {
            if (i[0] === "o" && i[1] === "n" && (o = i.endsWith("Capture"), c = i.slice(2, o ? i.length - 7 : void 0), t = e[$t] || null, t = t != null ? t[i] : null, typeof t == "function" && e.removeEventListener(c, t, o), typeof a == "function")) {
              typeof t != "function" && t !== null && (i in e ? e[i] = null : e.hasAttribute(i) && e.removeAttribute(i)), e.addEventListener(c, a, o);
              break e;
            }
            qe = !0, i in e ? e[i] = a : a === !0 ? e.setAttribute(i, "") : Oo(e, i, a);
          }
        return;
    }
    qe = !0;
  }
  function Dt(e, t, i) {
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
        ke("error", e), ke("load", e);
        var a = !1, o = !1, c;
        for (c in i)
          if (i.hasOwnProperty(c)) {
            var p = i[c];
            if (p != null)
              switch (c) {
                case "src":
                  a = !0;
                  break;
                case "srcSet":
                  o = !0;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  throw Error(s(137, t));
                default:
                  Pe(e, t, c, p, i, null);
              }
          }
        o && Pe(e, t, "srcSet", i.srcSet, i, null), a && Pe(e, t, "src", i.src, i, null);
        return;
      case "input":
        ke("invalid", e);
        var m = c = p = o = null, C = null, D = null;
        for (a in i)
          if (i.hasOwnProperty(a)) {
            var L = i[a];
            if (L != null)
              switch (a) {
                case "name":
                  o = L;
                  break;
                case "type":
                  p = L;
                  break;
                case "checked":
                  C = L;
                  break;
                case "defaultChecked":
                  D = L;
                  break;
                case "value":
                  c = L;
                  break;
                case "defaultValue":
                  m = L;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  if (L != null)
                    throw Error(s(137, t));
                  break;
                default:
                  Pe(e, t, a, L, i, null);
              }
          }
        ug(
          e,
          c,
          m,
          C,
          D,
          p,
          o,
          !1
        );
        return;
      case "select":
        ke("invalid", e), a = p = c = null;
        for (o in i)
          if (i.hasOwnProperty(o) && (m = i[o], m != null))
            switch (o) {
              case "value":
                c = m;
                break;
              case "defaultValue":
                p = m;
                break;
              case "multiple":
                a = m;
              default:
                Pe(e, t, o, m, i, null);
            }
        t = c, i = p, e.multiple = !!a, t != null ? nl(e, !!a, t, !1) : i != null && nl(e, !!a, i, !0);
        return;
      case "textarea":
        ke("invalid", e), c = o = a = null;
        for (p in i)
          if (i.hasOwnProperty(p) && (m = i[p], m != null))
            switch (p) {
              case "value":
                a = m;
                break;
              case "defaultValue":
                o = m;
                break;
              case "children":
                c = m;
                break;
              case "dangerouslySetInnerHTML":
                if (m != null) throw Error(s(91));
                break;
              default:
                Pe(e, t, p, m, i, null);
            }
        fg(e, a, o, c);
        return;
      case "option":
        for (C in i)
          if (i.hasOwnProperty(C) && (a = i[C], a != null))
            switch (C) {
              case "selected":
                e.selected = a && typeof a != "function" && typeof a != "symbol";
                break;
              default:
                Pe(e, t, C, a, i, null);
            }
        return;
      case "dialog":
        ke("beforetoggle", e), ke("toggle", e), ke("cancel", e), ke("close", e);
        break;
      case "iframe":
      case "object":
        ke("load", e);
        break;
      case "video":
      case "audio":
        for (a = 0; a < Kr.length; a++)
          ke(Kr[a], e);
        break;
      case "image":
        ke("error", e), ke("load", e);
        break;
      case "details":
        ke("toggle", e);
        break;
      case "embed":
      case "source":
      case "link":
        ke("error", e), ke("load", e);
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
        for (D in i)
          if (i.hasOwnProperty(D) && (a = i[D], a != null))
            switch (D) {
              case "children":
              case "dangerouslySetInnerHTML":
                throw Error(s(137, t));
              default:
                Pe(e, t, D, a, i, null);
            }
        return;
      default:
        if (Yc(t)) {
          for (L in i)
            i.hasOwnProperty(L) && (a = i[L], a !== void 0 && Kd(
              e,
              t,
              L,
              a,
              i,
              void 0
            ));
          return;
        }
    }
    for (m in i)
      i.hasOwnProperty(m) && (a = i[m], a != null && Pe(e, t, m, a, i, null));
  }
  var WS = {};
  function e1(e, t, i, a) {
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
        var o = null, c = null, p = null, m = null, C = null, D = null, L = null;
        for (H in i) {
          var F = i[H];
          if (i.hasOwnProperty(H) && F != null)
            switch (H) {
              case "checked":
                break;
              case "value":
                break;
              case "defaultValue":
                C = F;
              default:
                a.hasOwnProperty(H) || Pe(e, t, H, null, a, F);
            }
        }
        for (var T in a) {
          var H = a[T];
          if (F = i[T], a.hasOwnProperty(T) && (H != null || F != null))
            switch (T) {
              case "type":
                H !== F && (qe = !0), c = H;
                break;
              case "name":
                H !== F && (qe = !0), o = H;
                break;
              case "checked":
                H !== F && (qe = !0), D = H;
                break;
              case "defaultChecked":
                H !== F && (qe = !0), L = H;
                break;
              case "value":
                H !== F && (qe = !0), p = H;
                break;
              case "defaultValue":
                H !== F && (qe = !0), m = H;
                break;
              case "children":
              case "dangerouslySetInnerHTML":
                if (H != null)
                  throw Error(s(137, t));
                break;
              default:
                H !== F && Pe(
                  e,
                  t,
                  T,
                  H,
                  a,
                  F
                );
            }
        }
        Kc(
          e,
          p,
          m,
          C,
          D,
          L,
          c,
          o
        );
        return;
      case "select":
        H = p = m = T = null;
        for (c in i)
          if (C = i[c], i.hasOwnProperty(c) && C != null)
            switch (c) {
              case "value":
                break;
              case "multiple":
                H = C;
              default:
                a.hasOwnProperty(c) || Pe(
                  e,
                  t,
                  c,
                  null,
                  a,
                  C
                );
            }
        for (o in a)
          if (c = a[o], C = i[o], a.hasOwnProperty(o) && (c != null || C != null))
            switch (o) {
              case "value":
                c !== C && (qe = !0), T = c;
                break;
              case "defaultValue":
                c !== C && (qe = !0), m = c;
                break;
              case "multiple":
                c !== C && (qe = !0), p = c;
              default:
                c !== C && Pe(
                  e,
                  t,
                  o,
                  c,
                  a,
                  C
                );
            }
        t = m, i = p, a = H, T != null ? nl(e, !!i, T, !1) : !!a != !!i && (t != null ? nl(e, !!i, t, !0) : nl(e, !!i, i ? [] : "", !1));
        return;
      case "textarea":
        H = T = null;
        for (m in i)
          if (o = i[m], i.hasOwnProperty(m) && o != null && !a.hasOwnProperty(m))
            switch (m) {
              case "value":
                break;
              case "children":
                break;
              default:
                Pe(e, t, m, null, a, o);
            }
        for (p in a)
          if (o = a[p], c = i[p], a.hasOwnProperty(p) && (o != null || c != null))
            switch (p) {
              case "value":
                o !== c && (qe = !0), T = o;
                break;
              case "defaultValue":
                o !== c && (qe = !0), H = o;
                break;
              case "children":
                break;
              case "dangerouslySetInnerHTML":
                if (o != null) throw Error(s(91));
                break;
              default:
                o !== c && Pe(e, t, p, o, a, c);
            }
        dg(e, T, H);
        return;
      case "option":
        for (var ie in i)
          if (T = i[ie], i.hasOwnProperty(ie) && T != null && !a.hasOwnProperty(ie))
            switch (ie) {
              case "selected":
                e.selected = !1;
                break;
              default:
                Pe(
                  e,
                  t,
                  ie,
                  null,
                  a,
                  T
                );
            }
        for (C in a)
          if (T = a[C], H = i[C], a.hasOwnProperty(C) && T !== H && (T != null || H != null))
            switch (C) {
              case "selected":
                T !== H && (qe = !0), e.selected = T && typeof T != "function" && typeof T != "symbol";
                break;
              default:
                Pe(
                  e,
                  t,
                  C,
                  T,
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
        for (var ce in i)
          T = i[ce], i.hasOwnProperty(ce) && T != null && !a.hasOwnProperty(ce) && Pe(e, t, ce, null, a, T);
        for (D in a)
          if (T = a[D], H = i[D], a.hasOwnProperty(D) && T !== H && (T != null || H != null))
            switch (D) {
              case "children":
              case "dangerouslySetInnerHTML":
                if (T != null)
                  throw Error(s(137, t));
                break;
              default:
                Pe(
                  e,
                  t,
                  D,
                  T,
                  a,
                  H
                );
            }
        return;
      default:
        if (Yc(t)) {
          for (var we in i)
            T = i[we], i.hasOwnProperty(we) && T !== void 0 && !a.hasOwnProperty(we) && Kd(
              e,
              t,
              we,
              void 0,
              a,
              T
            );
          for (L in a)
            T = a[L], H = i[L], !a.hasOwnProperty(L) || T === H || T === void 0 && H === void 0 || Kd(
              e,
              t,
              L,
              T,
              a,
              H
            );
          return;
        }
    }
    for (var N in i)
      T = i[N], i.hasOwnProperty(N) && T != null && !a.hasOwnProperty(N) && Pe(e, t, N, null, a, T);
    for (F in a)
      T = a[F], H = i[F], !a.hasOwnProperty(F) || T === H || T == null && H == null || Pe(e, t, F, T, a, H);
  }
  function by(e) {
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
  function t1() {
    if (typeof performance.getEntriesByType == "function") {
      for (var e = 0, t = 0, i = performance.getEntriesByType("resource"), a = 0; a < i.length; a++) {
        var o = i[a], c = o.transferSize, p = o.initiatorType, m = o.duration;
        if (c && m && by(p)) {
          for (p = 0, m = o.responseEnd, a += 1; a < i.length; a++) {
            var C = i[a], D = C.startTime;
            if (D > m) break;
            var L = C.transferSize, F = C.initiatorType;
            L && by(F) && (C = C.responseEnd, p += L * (C < m ? 1 : (m - D) / (C - D)));
          }
          if (--a, t += 8 * (c + p) / (o.duration / 1e3), e++, 10 < e) break;
        }
      }
      if (0 < e) return t / e / 1e6;
    }
    return navigator.connection && (e = navigator.connection.downlink, typeof e == "number") ? e : 5;
  }
  var $d = null, Yd = null;
  function Yr(e) {
    return e.nodeType === 9 ? e : e.ownerDocument;
  }
  function Sy(e) {
    switch (e) {
      case "http://www.w3.org/2000/svg":
        return 1;
      case "http://www.w3.org/1998/Math/MathML":
        return 2;
      default:
        return 0;
    }
  }
  function _y(e, t) {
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
  function Cy(e, t, i, a) {
    return i = Yr(
      i
    ).createElement(e), i[Et] = a, i[$t] = t, Dt(i, e, t), bt(i), i;
  }
  function Pd(e, t) {
    return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.children == "bigint" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
  }
  var Xd = null;
  function n1() {
    var e = window.event;
    return e && e.type === "popstate" ? e === Xd ? !1 : (Xd = e, !0) : (Xd = null, !1);
  }
  var Zd = typeof setTimeout == "function" ? setTimeout : void 0, i1 = typeof clearTimeout == "function" ? clearTimeout : void 0, jy = typeof Promise == "function" ? Promise : void 0, wy = typeof requestAnimationFrame == "function" ? requestAnimationFrame : Zd, a1 = typeof queueMicrotask == "function" ? queueMicrotask : typeof jy < "u" ? function(e) {
    return jy.resolve(null).then(e).catch(l1);
  } : Zd;
  function l1(e) {
    setTimeout(function() {
      throw e;
    });
  }
  function Qi(e) {
    return e === "head";
  }
  function Ry(e, t) {
    var i = t, a = 0;
    do {
      var o = i.nextSibling;
      if (e.removeChild(i), o && o.nodeType === 8)
        if (i = o.data, i === "/$" || i === "/&") {
          if (a === 0) {
            e.removeChild(o), Bl(t);
            return;
          }
          a--;
        } else if (i === "$" || i === "$?" || i === "$~" || i === "$!" || i === "&")
          a++;
        else if (i === "html")
          lf(
            e.ownerDocument.documentElement
          );
        else if (i === "head") {
          i = e.ownerDocument.head, lf(i);
          for (var c = i.firstChild; c; ) {
            var p = c.nextSibling, m = c.nodeName;
            c[dr] || m === "SCRIPT" || m === "STYLE" || m === "LINK" && c.rel.toLowerCase() === "stylesheet" || i.removeChild(c), c = p;
          }
        } else
          i === "body" && lf(e.ownerDocument.body);
      i = o;
    } while (i);
    Bl(t);
  }
  function Ey(e, t) {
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
  function Ay(e, t, i) {
    if (t = CSS.escape(t) !== t ? "r-" + btoa(t).replace(/=/g, "") : t, e.style.viewTransitionName = t, i != null && (e.style.viewTransitionClass = i), i = getComputedStyle(e), i.display === "inline") {
      if (t = e.getClientRects(), t.length === 1) var a = 1;
      else
        for (var o = a = 0; o < t.length; o++) {
          var c = t[o];
          0 < c.width && 0 < c.height && a++;
        }
      a === 1 && (e = e.style, e.display = t.length === 1 ? "inline-block" : "block", e.marginTop = "-" + i.paddingTop, e.marginBottom = "-" + i.paddingBottom);
    }
  }
  function zy(e, t) {
    e = e.style, t = t.style;
    var i = t != null ? t.hasOwnProperty("viewTransitionName") ? t.viewTransitionName : t.hasOwnProperty("view-transition-name") ? t["view-transition-name"] : null : null;
    e.viewTransitionName = i == null || typeof i == "boolean" ? "" : ("" + i).trim(), i = t != null ? t.hasOwnProperty("viewTransitionClass") ? t.viewTransitionClass : t.hasOwnProperty("view-transition-class") ? t["view-transition-class"] : null : null, e.viewTransitionClass = i == null || typeof i == "boolean" ? "" : ("" + i).trim(), e.display === "inline-block" && (t == null ? e.display = e.margin = "" : (i = t.display, e.display = i == null || typeof i == "boolean" ? "" : i, i = t.margin, i != null ? e.margin = i : (i = t.hasOwnProperty("marginTop") ? t.marginTop : t["margin-top"], e.marginTop = i == null || typeof i == "boolean" ? "" : i, t = t.hasOwnProperty("marginBottom") ? t.marginBottom : t["margin-bottom"], e.marginBottom = t == null || typeof t == "boolean" ? "" : t)));
  }
  function r1(e, t, i) {
    return i = i.ownerDocument.defaultView, {
      rect: e,
      abs: t.position === "absolute" || t.position === "fixed",
      clip: t.clipPath !== "none" || t.overflow !== "visible" || t.filter !== "none" || t.mask !== "none" || t.mask !== "none" || t.borderRadius !== "0px",
      view: 0 <= e.bottom && 0 <= e.right && e.top <= i.innerHeight && e.left <= i.innerWidth
    };
  }
  function Qd(e) {
    var t = e.getBoundingClientRect(), i = getComputedStyle(e);
    return r1(t, i, e);
  }
  function o1(e) {
    return e.documentElement.clientHeight;
  }
  function s1(e) {
    this.addEventListener("load", e), this.addEventListener("error", e);
  }
  function c1(e, t, i, a, o, c, p, m, C) {
    var D = t.nodeType === 9 ? t : t.ownerDocument;
    try {
      var L = D.startViewTransition({
        update: function() {
          var T = D.defaultView, H = T.navigation && T.navigation.transition, ie = D.fonts.status;
          a();
          var ce = [];
          if (ie === "loaded" && (o1(D), D.fonts.status === "loading" && ce.push(D.fonts.ready)), ie = ce.length, e !== null)
            for (var we = e.suspenseyImages, N = 0, w = 0; w < we.length; w++) {
              var M = we[w];
              if (!M.complete) {
                var G = M.getBoundingClientRect();
                if (0 < G.bottom && 0 < G.right && G.top < T.innerHeight && G.left < T.innerWidth) {
                  if (N += Zy(M), N > Fs) {
                    ce.length = ie;
                    break;
                  }
                  M = new Promise(
                    s1.bind(M)
                  ), ce.push(M);
                }
              }
            }
          if (0 < ce.length)
            return T = Promise.race([
              Promise.all(ce),
              new Promise(function(oe) {
                return setTimeout(oe, 500);
              })
            ]).then(o, o), (H ? Promise.allSettled([H.finished, T]) : T).then(c, c);
          if (o(), H)
            return H.finished.then(
              c,
              c
            );
          c();
        },
        types: i
      });
      D.__reactViewTransition = L;
      var F = [];
      return L.ready.then(
        function() {
          for (var T = D.documentElement.getAnimations({
            subtree: !0
          }), H = 0; H < T.length; H++) {
            var ie = T[H], ce = ie.effect, we = ce.pseudoElement;
            if (we != null && we.startsWith("::view-transition")) {
              F.push(ie), ie = ce.getKeyframes();
              for (var N = we = void 0, w = !0, M = 0; M < ie.length; M++) {
                var G = ie[M], oe = G.width;
                if (we === void 0) we = oe;
                else if (we !== oe) {
                  w = !1;
                  break;
                }
                if (oe = G.height, N === void 0) N = oe;
                else if (N !== oe) {
                  w = !1;
                  break;
                }
                delete G.width, delete G.height, G.transform === "none" && delete G.transform;
              }
              w && we !== void 0 && N !== void 0 && (ce.setKeyframes(ie), w = getComputedStyle(
                ce.target,
                ce.pseudoElement
              ), w.width !== we || w.height !== N) && (w = ie[0], w.width = we, w.height = N, w = ie[ie.length - 1], w.width = we, w.height = N, ce.setKeyframes(ie));
            }
          }
          p();
        },
        function(T) {
          D.__reactViewTransition === L && (D.__reactViewTransition = null);
          try {
            if (typeof T == "object" && T !== null)
              switch (T.name) {
                case "InvalidStateError":
                  (T.message === "View transition was skipped because document visibility state is hidden." || T.message === "Skipping view transition because document visibility state has become hidden." || T.message === "Skipping view transition because viewport size changed." || T.message === "Transition was aborted because of invalid state") && (T = null);
              }
            T !== null && C(T);
          } finally {
            a(), o(), p();
          }
        }
      ), L.finished.finally(function() {
        for (var T = 0; T < F.length; T++)
          F[T].cancel();
        D.__reactViewTransition === L && (D.__reactViewTransition = null), m();
      }), L;
    } catch {
      return a(), o(), p(), null;
    }
  }
  function Ua(e, t) {
    this._scope = document.documentElement, this._selector = "::view-transition-" + e + "(" + t + ")";
  }
  Ua.prototype.animate = function(e, t) {
    return t = typeof t == "number" ? { duration: t } : B({}, t), t.pseudoElement = this._selector, this._scope.animate(e, t);
  }, Ua.prototype.getAnimations = function() {
    for (var e = this._scope, t = this._selector, i = e.getAnimations({ subtree: !0 }), a = [], o = 0; o < i.length; o++) {
      var c = i[o].effect;
      c !== null && c.target === e && c.pseudoElement === t && a.push(i[o]);
    }
    return a;
  }, Ua.prototype.getComputedStyle = function() {
    return getComputedStyle(this._scope, this._selector);
  };
  function Ty(e) {
    return {
      name: e,
      group: new Ua("group", e),
      imagePair: new Ua("image-pair", e),
      old: new Ua("old", e),
      new: new Ua("new", e)
    };
  }
  function dn(e) {
    this._fragmentFiber = e, this._observers = this._eventListeners = null;
  }
  dn.prototype.addEventListener = function(e, t, i) {
    var a = null, o = null;
    if (!(i != null && typeof i != "boolean" && (a = i.signal || null, a !== null && a.aborted))) {
      this._eventListeners === null && (this._eventListeners = []);
      var c = this._eventListeners;
      if (Dy(c, e, t, i) === -1) {
        var p = this, m = t;
        i != null && typeof i != "boolean" && i.once === !0 && (m = function(C) {
          p.removeEventListener(
            e,
            t,
            i
          ), typeof t == "function" ? t.call(this, C) : t.handleEvent(C);
        }), a !== null && (o = p.removeEventListener.bind(
          p,
          e,
          t,
          i
        ), a.addEventListener("abort", o, { once: !0 }), o = a.removeEventListener.bind(a, "abort", o)), a = Ml(i), c.push({
          type: e,
          listener: t,
          optionsOrUseCapture: i,
          attachedListener: m,
          cleanup: o
        }), v(
          this._fragmentFiber.child,
          !1,
          u1,
          e,
          m,
          a
        );
      }
      this._eventListeners = c;
    }
  };
  function u1(e, t, i, a) {
    return k(e).addEventListener(
      t,
      i,
      a
    ), !1;
  }
  dn.prototype.removeEventListener = function(e, t, i) {
    var a = this._eventListeners;
    if (a !== null && (t = Dy(
      a,
      e,
      t,
      i
    ), t !== -1)) {
      var o = a[t];
      i = o.attachedListener;
      var c = o.cleanup;
      o = Ml(o.optionsOrUseCapture), v(
        this._fragmentFiber.child,
        !1,
        d1,
        e,
        i,
        o
      ), a.splice(t, 1), c !== null && c();
    }
  };
  function d1(e, t, i, a) {
    return k(e).removeEventListener(
      t,
      i,
      a
    ), !1;
  }
  function Ml(e) {
    return e != null && typeof e != "boolean" && (e.once === !0 || e.signal instanceof AbortSignal) ? { capture: e.capture, passive: e.passive } : e;
  }
  function Ny(e) {
    return e == null ? "c=0" : typeof e == "boolean" ? "c=" + (e ? "1" : "0") : "c=" + (e.capture ? "1" : "0");
  }
  function Dy(e, t, i, a) {
    if (e.length === 0) return -1;
    a = Ny(a);
    for (var o = 0; o < e.length; o++) {
      var c = e[o];
      if (c.type === t && c.listener === i && Ny(c.optionsOrUseCapture) === a)
        return o;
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
      var a = t.nodeType === 9 ? t.createComment("") : document.createTextNode("");
      if (i)
        for (var o = 0; o < i.length; o++) {
          var c = i[o];
          a.addEventListener(
            c.type,
            c.attachedListener,
            Ml(c.optionsOrUseCapture)
          );
        }
      if (t.appendChild(a), e = a.dispatchEvent(e), i)
        for (o = 0; o < i.length; o++)
          c = i[o], a.removeEventListener(
            c.type,
            c.attachedListener,
            Ml(c.optionsOrUseCapture)
          );
      return t.removeChild(a), e;
    }
    return t.dispatchEvent(e);
  }, dn.prototype.focus = function(e) {
    v(
      this._fragmentFiber.child,
      !0,
      Oy,
      e,
      void 0,
      void 0
    );
  };
  function Oy(e, t) {
    return e.tag === 6 ? !1 : (e = k(e), C1(e, t));
  }
  dn.prototype.focusLast = function(e) {
    var t = [];
    v(
      this._fragmentFiber.child,
      !0,
      Jd,
      t,
      void 0,
      void 0
    );
    for (var i = t.length - 1; 0 <= i && !Oy(t[i], e); i--) ;
  };
  function Jd(e, t) {
    return t.push(e), !1;
  }
  dn.prototype.blur = function() {
    var e = j(
      this._fragmentFiber
    );
    e !== null && (e = k(e), e = Yr(e).activeElement, e !== null && v(
      this._fragmentFiber.child,
      !1,
      f1,
      e,
      void 0,
      void 0
    ));
  };
  function f1(e, t) {
    return e.tag === 6 ? !1 : (e = k(e), e === t || e.contains(t) ? (t.blur(), !0) : !1);
  }
  dn.prototype.observeUsing = function(e) {
    this._observers === null && (this._observers = /* @__PURE__ */ new Set()), this._observers.add(e), v(
      this._fragmentFiber.child,
      !1,
      p1,
      e,
      void 0,
      void 0
    );
  };
  function p1(e, t) {
    return e.tag === 6 || (e = k(e), t.observe(e)), !1;
  }
  dn.prototype.unobserveUsing = function(e) {
    var t = this._observers;
    if (t !== null && t.has(e)) {
      t.delete(e), v(
        this._fragmentFiber.child,
        !1,
        g1,
        e,
        void 0,
        void 0
      );
      for (var i = t = 0; i < kn.length; i++) {
        var a = kn[i];
        a.fragmentInstance === this && a.observer === e ? e.unobserve(a.instance) : kn[t++] = a;
      }
      kn.length = t;
    }
  };
  function g1(e, t) {
    return e.tag === 6 || (e = k(e), t.unobserve(e)), !1;
  }
  var kn = [], Wd = !1;
  function m1(e, t, i) {
    kn.push({
      fragmentInstance: e,
      observer: t,
      instance: i
    }), Wd || (Wd = !0, j1(function() {
      Wd = !1;
      var a = kn;
      kn = [];
      for (var o = 0; o < a.length; o++) {
        var c = a[o];
        c.observer.unobserve(c.instance);
      }
    }));
  }
  dn.prototype.getClientRects = function() {
    var e = [];
    return v(
      this._fragmentFiber.child,
      !1,
      h1,
      e,
      void 0,
      void 0
    ), e;
  };
  function h1(e, t) {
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
    v(
      this._fragmentFiber.child,
      !1,
      Jd,
      i,
      void 0,
      void 0
    );
    var a = k(t);
    if (i.length === 0) {
      if (i = a, E(this._fragmentFiber)) {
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
      var o = a = i.compareDocumentPosition(e);
      return i === e ? o = Node.DOCUMENT_POSITION_CONTAINS : a & Node.DOCUMENT_POSITION_CONTAINED_BY && (i = O(t)[1], i === null ? o = Node.DOCUMENT_POSITION_PRECEDING : (e = k(i).compareDocumentPosition(
        e
      ), o = e === 0 || e & Node.DOCUMENT_POSITION_FOLLOWING ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING)), o |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
    }
    t = k(i[0]), o = k(i[i.length - 1]);
    var c = E(this._fragmentFiber) ? t.parentElement : a;
    if (c == null)
      return Node.DOCUMENT_POSITION_DISCONNECTED;
    a = c.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_CONTAINED_BY, c = c.compareDocumentPosition(o) & Node.DOCUMENT_POSITION_CONTAINED_BY;
    var p = t.compareDocumentPosition(e), m = o.compareDocumentPosition(e), C = p & Node.DOCUMENT_POSITION_CONTAINED_BY || m & Node.DOCUMENT_POSITION_CONTAINED_BY;
    return m = a && c && p & Node.DOCUMENT_POSITION_FOLLOWING && m & Node.DOCUMENT_POSITION_PRECEDING, t = a && t === e || c && o === e || C || m ? Node.DOCUMENT_POSITION_CONTAINED_BY : !a && t === e || !c && o === e ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : p, t & Node.DOCUMENT_POSITION_DISCONNECTED || t & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || y1(
      t,
      this._fragmentFiber,
      i[0],
      i[i.length - 1],
      e
    ) ? t : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
  };
  function y1(e, t, i, a, o) {
    var c = ha(o);
    if (e & Node.DOCUMENT_POSITION_CONTAINED_BY) {
      if (i = !!c)
        e: {
          for (; c !== null; ) {
            if (c.tag === 7 && (c === t || c.alternate === t)) {
              i = !0;
              break e;
            }
            c = c.return;
          }
          i = !1;
        }
      return i;
    }
    if (e & Node.DOCUMENT_POSITION_CONTAINS) {
      if (c === null)
        return c = o.ownerDocument, o === c || o === c.documentElement || o === c.body;
      e: {
        for (c = t, t = j(t); c !== null; ) {
          if (!(c.tag !== 5 && c.tag !== 3 && c.tag !== 27 || c !== t && c.alternate !== t)) {
            c = !0;
            break e;
          }
          c = c.return;
        }
        c = !1;
      }
      return c;
    }
    return e & Node.DOCUMENT_POSITION_PRECEDING ? ((t = !!c) && !(t = c === i) && (t = V(
      i,
      c,
      z
    ), t === null ? t = !1 : (v(
      t,
      !0,
      U,
      c,
      i
    ), c = A, A = null, t = c !== null)), t) : e & Node.DOCUMENT_POSITION_FOLLOWING ? ((t = !!c) && !(t = c === a) && (t = V(
      a,
      c,
      z
    ), t === null ? t = !1 : (v(
      t,
      !0,
      ee,
      c,
      a
    ), c = A, Y = A = null, t = c !== null)), t) : !1;
  }
  function My(e, t) {
    var i = e.ownerDocument.createRange();
    i.selectNodeContents(e), e = i.getBoundingClientRect(), window.scrollTo(
      window.scrollX + e.left,
      t ? window.scrollY + e.top : window.scrollY + e.bottom - window.innerHeight
    );
  }
  dn.prototype.scrollIntoView = function(e) {
    if (typeof e == "object") throw Error(s(566));
    var t = [];
    v(
      this._fragmentFiber.child,
      !1,
      Jd,
      t,
      void 0,
      void 0
    );
    var i = e !== !1;
    if (t.length === 0) {
      var a = O(
        this._fragmentFiber
      );
      if (a = i ? a[1] || a[0] || j(this._fragmentFiber) : a[0] || a[1], a === null) return;
      if (a.tag === 6) {
        e = k(a), My(e, i);
        return;
      }
      if (a = k(a), a.nodeType !== 9) {
        if (a.nodeType === 11) {
          i = "host" in a ? a.host : null, i !== null && i.scrollIntoView(e);
          return;
        }
        a.scrollIntoView(e);
      }
    }
    for (a = i ? t.length - 1 : 0; a !== (i ? -1 : t.length); ) {
      var o = t[a];
      o.tag === 6 ? (o = k(o), My(o, i)) : k(o).scrollIntoView(e), a += i ? -1 : 1;
    }
  };
  function v1(e, t) {
    return e = k(e), ky(e, t), !1;
  }
  function ky(e, t) {
    e.reactFragments == null && (e.reactFragments = /* @__PURE__ */ new Set()), e.reactFragments.add(t);
  }
  function Hy(e, t) {
    var i = t._eventListeners;
    if (i !== null)
      for (var a = 0; a < i.length; a++) {
        var o = i[a];
        e.addEventListener(
          o.type,
          o.attachedListener,
          Ml(o.optionsOrUseCapture)
        );
      }
    e.nodeType !== 3 && (i = t._observers, i !== null && i.forEach(function(c) {
      for (var p = 0, m = 0; m < kn.length; m++) {
        var C = kn[m];
        (C.fragmentInstance !== t || C.observer !== c || C.instance !== e) && (kn[p++] = C);
      }
      kn.length = p, c.observe(e);
    }), ky(e, t));
  }
  function x1(e, t) {
    var i = t._eventListeners;
    if (i !== null)
      for (var a = 0; a < i.length; a++) {
        var o = i[a];
        e.removeEventListener(
          o.type,
          o.attachedListener,
          Ml(o.optionsOrUseCapture)
        );
      }
    e.nodeType !== 3 && (i = t._observers, i !== null && i.forEach(function(c) {
      typeof c.rootMargin == "string" ? m1(
        t,
        c,
        e
      ) : c.unobserve(e);
    }), e.reactFragments != null && e.reactFragments.delete(t));
  }
  function ef(e) {
    var t = e.firstChild;
    for (t && t.nodeType === 10 && (t = t.nextSibling); t; ) {
      var i = t;
      switch (t = t.nextSibling, i.nodeName) {
        case "HTML":
        case "HEAD":
        case "BODY":
          ef(i), Do(i);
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
  function b1(e, t, i, a) {
    for (; e.nodeType === 1; ) {
      var o = i;
      if (e.nodeName.toLowerCase() !== t.toLowerCase()) {
        if (!a && (e.nodeName !== "INPUT" || e.type !== "hidden"))
          break;
      } else if (a) {
        if (!e[dr])
          switch (t) {
            case "meta":
              if (!e.hasAttribute("itemprop")) break;
              return e;
            case "link":
              if (c = e.getAttribute("rel"), c === "stylesheet" && e.hasAttribute("data-precedence"))
                break;
              if (c !== o.rel || e.getAttribute("href") !== (o.href == null || o.href === "" ? null : o.href) || e.getAttribute("crossorigin") !== (o.crossOrigin == null ? null : o.crossOrigin) || e.getAttribute("title") !== (o.title == null ? null : o.title))
                break;
              return e;
            case "style":
              if (e.hasAttribute("data-precedence")) break;
              return e;
            case "script":
              if (c = e.getAttribute("src"), (c !== (o.src == null ? null : o.src) || e.getAttribute("type") !== (o.type == null ? null : o.type) || e.getAttribute("crossorigin") !== (o.crossOrigin == null ? null : o.crossOrigin)) && c && e.hasAttribute("async") && !e.hasAttribute("itemprop"))
                break;
              return e;
            default:
              return e;
          }
      } else if (t === "input" && e.type === "hidden") {
        var c = o.name == null ? null : "" + o.name;
        if (o.type === "hidden" && e.getAttribute("name") === c)
          return e;
      } else return e;
      if (e = _n(e.nextSibling), e === null) break;
    }
    return null;
  }
  function S1(e, t, i) {
    if (t === "") return null;
    for (; e.nodeType !== 3; )
      if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !i || (e = _n(e.nextSibling), e === null)) return null;
    return e;
  }
  function Uy(e, t) {
    for (; e.nodeType !== 8; )
      if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !t || (e = _n(e.nextSibling), e === null)) return null;
    return e;
  }
  function tf(e) {
    return e.data === "$?" || e.data === "$~";
  }
  function nf(e) {
    return e.data === "$!" || e.data === "$?" && e.ownerDocument.readyState !== "loading";
  }
  function _1(e, t) {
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
  function _n(e) {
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
  var af = null;
  function Ly(e) {
    e = e.nextSibling;
    for (var t = 0; e; ) {
      if (e.nodeType === 8) {
        var i = e.data;
        if (i === "/$" || i === "/&") {
          if (t === 0)
            return _n(e.nextSibling);
          t--;
        } else
          i !== "$" && i !== "$!" && i !== "$?" && i !== "$~" && i !== "&" || t++;
      }
      e = e.nextSibling;
    }
    return null;
  }
  function Iy(e) {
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
  function C1(e, t) {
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
  function j1(e) {
    wy(function() {
      wy(function(t) {
        return e(t);
      });
    });
  }
  function By(e, t, i) {
    switch (t = Yr(i), e) {
      case "html":
        if (e = t.documentElement, !e) throw Error(s(452));
        return e;
      case "head":
        if (e = t.head, !e) throw Error(s(453));
        return e;
      case "body":
        if (e = t.body, !e) throw Error(s(454));
        return e;
      default:
        throw Error(s(451));
    }
  }
  function Vy(e, t, i) {
    for (var a in i) {
      var o = i[a];
      i.hasOwnProperty(a) && o != null && Pe(e, t, a, null, WS, o);
    }
    i.dangerouslySetInnerHTML != null && (e.textContent = ""), e.onclick === Vn && (e.onclick = null), Do(e);
  }
  function lf(e) {
    for (var t = e.attributes; t.length; )
      e.removeAttributeNode(t[0]);
    Do(e);
  }
  var Cn = /* @__PURE__ */ new Map(), qy = /* @__PURE__ */ new Set();
  function Pr(e) {
    if (typeof e.getRootNode == "function") {
      var t = e.getRootNode();
      if (t.nodeType === 9 || t.nodeType === 11) return t;
    }
    return e.nodeType === 9 ? e : e.ownerDocument;
  }
  var bi = fe.d;
  fe.d = {
    f: w1,
    r: R1,
    D: E1,
    C: A1,
    L: z1,
    m: T1,
    X: D1,
    S: N1,
    M: O1
  };
  function w1() {
    var e = bi.f(), t = ks();
    return e || t;
  }
  function R1(e) {
    var t = Wa(e);
    t !== null && t.tag === 5 && t.type === "form" ? Fm(t) : bi.r(e);
  }
  var kl = typeof document > "u" ? null : document;
  function Gy(e, t, i) {
    var a = kl;
    if (a && typeof t == "string" && t) {
      var o = mn(t);
      o = 'link[rel="' + e + '"][href="' + o + '"]', typeof i == "string" && (o += '[crossorigin="' + i + '"]'), qy.has(o) || (qy.add(o), e = { rel: e, crossOrigin: i, href: t }, a.querySelector(o) === null && (t = a.createElement("link"), Dt(t, "link", e), bt(t), a.head.appendChild(t)));
    }
  }
  function E1(e) {
    bi.D(e), Gy("dns-prefetch", e, null);
  }
  function A1(e, t) {
    bi.C(e, t), Gy("preconnect", e, t);
  }
  function z1(e, t, i) {
    bi.L(e, t, i);
    var a = kl;
    if (a && e && t) {
      var o = 'link[rel="preload"][as="' + mn(t) + '"]';
      t === "image" && i && i.imageSrcSet ? (o += '[imagesrcset="' + mn(
        i.imageSrcSet
      ) + '"]', typeof i.imageSizes == "string" && (o += '[imagesizes="' + mn(
        i.imageSizes
      ) + '"]')) : o += '[href="' + mn(e) + '"]';
      var c = o;
      switch (t) {
        case "style":
          c = Hl(e);
          break;
        case "script":
          c = Ul(e);
      }
      if (!(Cn.has(c) || (e = B(
        {
          rel: "preload",
          href: t === "image" && i && i.imageSrcSet ? void 0 : e,
          as: t
        },
        i
      ), Cn.set(c, e), a.querySelector(o) !== null || t === "style" && a.querySelector(Xr(c)) || t === "script" && a.querySelector(Zr(c))))) {
        var p = a.createElement("link");
        Dt(p, "link", e), t === "style" && (p[No] = !0, p.onload = p.onerror = function() {
          ng(p);
        }), bt(p), a.head.appendChild(p);
      }
    }
  }
  function T1(e, t) {
    bi.m(e, t);
    var i = kl;
    if (i && e) {
      var a = t && typeof t.as == "string" ? t.as : "script", o = 'link[rel="modulepreload"][as="' + mn(a) + '"][href="' + mn(e) + '"]', c = o;
      switch (a) {
        case "audioworklet":
        case "paintworklet":
        case "serviceworker":
        case "sharedworker":
        case "worker":
        case "script":
          c = Ul(e);
      }
      if (!Cn.has(c) && (e = B({ rel: "modulepreload", href: e }, t), Cn.set(c, e), i.querySelector(o) === null)) {
        switch (a) {
          case "audioworklet":
          case "paintworklet":
          case "serviceworker":
          case "sharedworker":
          case "worker":
          case "script":
            if (i.querySelector(Zr(c)))
              return;
        }
        a = i.createElement("link"), Dt(a, "link", e), bt(a), i.head.appendChild(a);
      }
    }
  }
  function N1(e, t, i) {
    bi.S(e, t, i);
    var a = kl;
    if (a && e) {
      var o = el(a).hoistableStyles, c = Hl(e);
      t = t || "default";
      var p = o.get(c);
      if (!p) {
        var m = { loading: 0, preload: null };
        if (p = a.querySelector(
          Xr(c)
        ))
          m.loading = 5;
        else {
          e = B(
            { rel: "stylesheet", href: e, "data-precedence": t },
            i
          ), (i = Cn.get(c)) && rf(e, i);
          var C = p = a.createElement("link");
          bt(C), Dt(C, "link", e), C._p = new Promise(function(D, L) {
            C.onload = D, C.onerror = L;
          }), C.addEventListener("load", function() {
            m.loading |= 1;
          }), C.addEventListener("error", function() {
            m.loading |= 2;
          }), m.loading |= 4, qs(p, t, a);
        }
        p = {
          type: "stylesheet",
          instance: p,
          count: 1,
          state: m
        }, o.set(c, p);
      }
    }
  }
  function D1(e, t) {
    bi.X(e, t);
    var i = kl;
    if (i && e) {
      var a = el(i).hoistableScripts, o = Ul(e), c = a.get(o);
      c || (c = i.querySelector(Zr(o)), c || (e = B({ src: e, async: !0 }, t), (t = Cn.get(o)) && of(e, t), c = i.createElement("script"), bt(c), Dt(c, "link", e), i.head.appendChild(c)), c = {
        type: "script",
        instance: c,
        count: 1,
        state: null
      }, a.set(o, c));
    }
  }
  function O1(e, t) {
    bi.M(e, t);
    var i = kl;
    if (i && e) {
      var a = el(i).hoistableScripts, o = Ul(e), c = a.get(o);
      c || (c = i.querySelector(Zr(o)), c || (e = B({ src: e, async: !0, type: "module" }, t), (t = Cn.get(o)) && of(e, t), c = i.createElement("script"), bt(c), Dt(c, "link", e), i.head.appendChild(c)), c = {
        type: "script",
        instance: c,
        count: 1,
        state: null
      }, a.set(o, c));
    }
  }
  function Fy(e, t, i, a) {
    var o = (o = Bt.current) ? Pr(o) : null;
    if (!o) throw Error(s(446));
    switch (e) {
      case "meta":
      case "title":
        return null;
      case "style":
        return typeof i.precedence == "string" && typeof i.href == "string" ? (i = Hl(i.href), t = el(
          o
        ).hoistableStyles, a = t.get(i), a || (a = {
          type: "style",
          instance: null,
          count: 0,
          state: null
        }, t.set(i, a)), a) : { type: "void", instance: null, count: 0, state: null };
      case "link":
        if (i.rel === "stylesheet" && typeof i.href == "string" && typeof i.precedence == "string") {
          e = Hl(i.href);
          var c = el(
            o
          ).hoistableStyles, p = c.get(e);
          if (p || (o = o.ownerDocument || o, p = {
            type: "stylesheet",
            instance: null,
            count: 0,
            state: { loading: 0, preload: null }
          }, c.set(e, p), (c = o.querySelector(
            Xr(e)
          )) ? c._p || (p.instance = c, p.state.loading = 5) : (c = Cn.get(e), c || (c = {
            rel: "preload",
            as: "style",
            href: i.href,
            crossOrigin: i.crossOrigin,
            integrity: i.integrity,
            media: i.media,
            hrefLang: i.hrefLang,
            referrerPolicy: i.referrerPolicy
          }, Cn.set(e, c)), M1(
            o,
            e,
            c,
            p.state
          ))), t && a === null)
            throw Error(s(528, ""));
          return p;
        }
        if (t && a !== null)
          throw Error(s(529, ""));
        return null;
      case "script":
        return t = i.async, i = i.src, typeof i == "string" && t && typeof t != "function" && typeof t != "symbol" ? (i = Ul(i), t = el(
          o
        ).hoistableScripts, a = t.get(i), a || (a = {
          type: "script",
          instance: null,
          count: 0,
          state: null
        }, t.set(i, a)), a) : { type: "void", instance: null, count: 0, state: null };
      default:
        throw Error(s(444, e));
    }
  }
  function Hl(e) {
    return 'href="' + mn(e) + '"';
  }
  function Xr(e) {
    return 'link[rel="stylesheet"][' + e + "]";
  }
  function Ky(e) {
    return B({}, e, {
      "data-precedence": e.precedence,
      precedence: null
    });
  }
  function M1(e, t, i, a) {
    if (t = e.querySelector(
      'link[rel="preload"][as="style"][' + t + "]"
    )) {
      if (t[No] !== !0) {
        a.loading = 1;
        return;
      }
    } else
      t = e.createElement("link"), t[No] = !0, t.onload = t.onerror = ng.bind(null, t), Dt(t, "link", i), bt(t), e.head.appendChild(t);
    a.preload = t, t.addEventListener("load", function() {
      return a.loading |= 1;
    }), t.addEventListener("error", function() {
      return a.loading |= 2;
    });
  }
  function Ul(e) {
    return '[src="' + mn(e) + '"]';
  }
  function Zr(e) {
    return "script[async]" + e;
  }
  function $y(e, t, i) {
    if (t.count++, t.instance === null)
      switch (t.type) {
        case "style":
          var a = e.querySelector(
            'style[data-href~="' + mn(i.href) + '"]'
          );
          if (a)
            return t.instance = a, bt(a), a;
          var o = B({}, i, {
            "data-href": i.href,
            "data-precedence": i.precedence,
            href: null,
            precedence: null
          });
          return a = (e.ownerDocument || e).createElement(
            "style"
          ), bt(a), Dt(a, "style", o), qs(a, i.precedence, e), t.instance = a;
        case "stylesheet":
          o = Hl(i.href);
          var c = e.querySelector(
            Xr(o)
          );
          if (c)
            return t.state.loading |= 4, t.instance = c, bt(c), c;
          a = Ky(i), (o = Cn.get(o)) && rf(a, o), c = (e.ownerDocument || e).createElement("link"), bt(c);
          var p = c;
          return p._p = new Promise(function(m, C) {
            p.onload = m, p.onerror = C;
          }), Dt(c, "link", a), t.state.loading |= 4, qs(c, i.precedence, e), t.instance = c;
        case "script":
          return c = Ul(i.src), (o = e.querySelector(
            Zr(c)
          )) ? (t.instance = o, bt(o), o) : (a = i, (o = Cn.get(c)) && (a = B({}, i), of(a, o)), e = e.ownerDocument || e, o = e.createElement("script"), bt(o), Dt(o, "link", a), e.head.appendChild(o), t.instance = o);
        case "void":
          return null;
        default:
          throw Error(s(443, t.type));
      }
    else
      t.type === "stylesheet" && (t.state.loading & 4) === 0 && (a = t.instance, t.state.loading |= 4, qs(a, i.precedence, e));
    return t.instance;
  }
  function qs(e, t, i) {
    for (var a = i.querySelectorAll(
      'link[rel="stylesheet"][data-precedence],style[data-precedence]'
    ), o = a.length ? a[a.length - 1] : null, c = o, p = 0; p < a.length; p++) {
      var m = a[p];
      if (m.dataset.precedence === t) c = m;
      else if (c !== o) break;
    }
    c ? c.parentNode.insertBefore(e, c.nextSibling) : (t = i.nodeType === 9 ? i.head : i, t.insertBefore(e, t.firstChild));
  }
  function rf(e, t) {
    e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.title == null && (e.title = t.title);
  }
  function of(e, t) {
    e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.integrity == null && (e.integrity = t.integrity);
  }
  var Gs = null;
  function Yy(e, t, i) {
    if (Gs === null) {
      var a = /* @__PURE__ */ new Map(), o = Gs = /* @__PURE__ */ new Map();
      o.set(i, a);
    } else
      o = Gs, a = o.get(i), a || (a = /* @__PURE__ */ new Map(), o.set(i, a));
    if (a.has(e)) return a;
    for (a.set(e, null), i = i.getElementsByTagName(e), o = 0; o < i.length; o++) {
      var c = i[o];
      if (!(c[dr] || c[Et] || e === "link" && c.getAttribute("rel") === "stylesheet") && c.namespaceURI !== "http://www.w3.org/2000/svg") {
        var p = c.getAttribute(t) || "";
        p = e + p;
        var m = a.get(p);
        m ? m.push(c) : a.set(p, [c]);
      }
    }
    return a;
  }
  function sf(e, t, i) {
    e = e.ownerDocument || e, e.head.insertBefore(
      i,
      t === "title" ? e.querySelector("head > title") : null
    );
  }
  function k1(e, t, i) {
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
  function Py(e, t) {
    return e === "img" && t.src != null && t.src !== "" && t.onLoad == null && t.loading !== "lazy";
  }
  function Xy(e) {
    return !(e.type === "stylesheet" && (e.state.loading & 3) === 0);
  }
  function Zy(e) {
    return (e.width || 100) * (e.height || 100) * (typeof devicePixelRatio == "number" ? devicePixelRatio : 1) * 0.25;
  }
  function Qy(e, t) {
    typeof t.decode == "function" && (e.imgCount++, t.complete || (e.imgBytes += Zy(t), e.suspenseyImages.push(t)), e = L1.bind(e), t.decode().then(e, e));
  }
  function H1(e, t, i, a) {
    if (i.type === "stylesheet" && (typeof a.media != "string" || matchMedia(a.media).matches !== !1) && (i.state.loading & 4) === 0) {
      if (i.instance === null) {
        var o = Hl(a.href), c = t.querySelector(
          Xr(o)
        );
        if (c) {
          t = c._p, t !== null && typeof t == "object" && typeof t.then == "function" && (e.count++, e = Qr.bind(e), t.then(e, e)), i.state.loading |= 4, i.instance = c, bt(c);
          return;
        }
        c = t.ownerDocument || t, a = Ky(a), (o = Cn.get(o)) && rf(a, o), c = c.createElement("link"), bt(c);
        var p = c;
        p._p = new Promise(function(m, C) {
          p.onload = m, p.onerror = C;
        }), Dt(c, "link", a), i.instance = c;
      }
      e.stylesheets === null && (e.stylesheets = /* @__PURE__ */ new Map()), e.stylesheets.set(i, t), (t = i.state.preload) && (i.state.loading & 3) === 0 && (e.count++, i = Qr.bind(e), t.addEventListener("load", i), t.addEventListener("error", i));
    }
  }
  var Fs = 0;
  function U1(e, t) {
    return e.stylesheets && e.count === 0 && $s(e, e.stylesheets), 0 < e.count || 0 < e.imgCount ? function(i) {
      var a = setTimeout(function() {
        if (e.stylesheets && $s(e, e.stylesheets), e.unsuspend) {
          var c = e.unsuspend;
          e.unsuspend = null, c();
        }
      }, 6e4 + t);
      0 < e.imgBytes && Fs === 0 && (Fs = 62500 * t1());
      var o = setTimeout(
        function() {
          if (e.waitingForImages = !1, e.count === 0 && (e.stylesheets && $s(e, e.stylesheets), e.unsuspend)) {
            var c = e.unsuspend;
            e.unsuspend = null, c();
          }
        },
        (e.imgBytes > Fs ? 50 : 800) + t
      );
      return e.unsuspend = i, function() {
        e.unsuspend = null, clearTimeout(a), clearTimeout(o);
      };
    } : null;
  }
  function Jy(e) {
    if (e.count === 0 && (e.imgCount === 0 || !e.waitingForImages)) {
      if (e.stylesheets) $s(e, e.stylesheets);
      else if (e.unsuspend) {
        var t = e.unsuspend;
        e.unsuspend = null, t();
      }
    }
  }
  function Qr() {
    this.count--, Jy(this);
  }
  function L1() {
    this.imgCount--, Jy(this);
  }
  var Ks = null;
  function $s(e, t) {
    e.stylesheets = null, e.unsuspend !== null && (e.count++, Ks = /* @__PURE__ */ new Map(), t.forEach(I1, e), Ks = null, Qr.call(e));
  }
  function I1(e, t) {
    if (!(t.state.loading & 4)) {
      var i = Ks.get(e);
      if (i) var a = i.get(null);
      else {
        i = /* @__PURE__ */ new Map(), Ks.set(e, i);
        for (var o = e.querySelectorAll(
          "link[data-precedence],style[data-precedence]"
        ), c = 0; c < o.length; c++) {
          var p = o[c];
          (p.nodeName === "LINK" || p.getAttribute("media") !== "not all") && (i.set(p.dataset.precedence, p), a = p);
        }
        a && i.set(null, a);
      }
      o = t.instance, p = o.getAttribute("data-precedence"), c = i.get(p) || a, c === a && i.set(null, o), i.set(p, o), this.count++, a = Qr.bind(this), o.addEventListener("load", a), o.addEventListener("error", a), c ? c.parentNode.insertBefore(o, c.nextSibling) : (e = e.nodeType === 9 ? e.head : e, e.insertBefore(o, e.firstChild)), t.state.loading |= 4;
    }
  }
  var Ll = {
    $$typeof: Oe,
    Provider: null,
    Consumer: null,
    _currentValue: it,
    _currentValue2: it,
    _threadCount: 0
  };
  function B1(e, t, i, a, o, c, p, m, C) {
    this.tag = 1, this.containerInfo = e, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = Vc(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = Vc(0), this.hiddenUpdates = Vc(null), this.identifierPrefix = a, this.onUncaughtError = o, this.onCaughtError = c, this.onRecoverableError = p, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = C, this.transitionTypes = null, this.incompleteTransitions = /* @__PURE__ */ new Map();
  }
  function Wy(e, t, i, a, o, c, p, m, C, D, L, F) {
    return e = new B1(
      e,
      t,
      i,
      p,
      C,
      D,
      L,
      F,
      m
    ), t = 1, c === !0 && (t |= 24), c = Yt(3, null, null, t), e.current = c, c.stateNode = e, t = _u(), t.refCount++, e.pooledCache = t, t.refCount++, c.memoizedState = {
      element: a,
      isDehydrated: i,
      cache: t
    }, Ru(c), e;
  }
  function ev(e) {
    return e ? (e = ul, e) : ul;
  }
  function tv(e, t, i, a, o, c) {
    o = ev(o), a.context === null ? a.context = o : a.pendingContext = o, a = Ii(t), a.payload = { element: i }, c = c === void 0 ? null : c, c !== null && (a.callback = c), i = Bi(e, a, t), i !== null && (Qt(i, e, t), Ar(i, e, t));
  }
  function nv(e, t) {
    if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
      var i = e.retryLane;
      e.retryLane = i !== 0 && i < t ? i : t;
    }
  }
  function cf(e, t) {
    nv(e, t), (e = e.alternate) && nv(e, t);
  }
  function iv(e) {
    if (e.tag === 13 || e.tag === 31) {
      var t = ba(e, 67108864);
      t !== null && Qt(t, e, 67108864), cf(e, 67108864);
    }
  }
  function av(e) {
    if (e.tag === 13 || e.tag === 31) {
      var t = un();
      t = qc(t);
      var i = ba(e, t);
      i !== null && Qt(i, e, t), cf(e, t);
    }
  }
  var Il = !0;
  function V1(e, t, i, a) {
    var o = re.T;
    re.T = null;
    var c = fe.p;
    try {
      fe.p = 2, uf(e, t, i, a);
    } finally {
      fe.p = c, re.T = o;
    }
  }
  function q1(e, t, i, a) {
    var o = re.T;
    re.T = null;
    var c = fe.p;
    try {
      fe.p = 8, uf(e, t, i, a);
    } finally {
      fe.p = c, re.T = o;
    }
  }
  function uf(e, t, i, a) {
    if (Il) {
      var o = df(a);
      if (o === null)
        Fd(
          e,
          t,
          a,
          Ys,
          i
        ), rv(e, a);
      else if (F1(
        o,
        e,
        t,
        i,
        a
      ))
        a.stopPropagation();
      else if (rv(e, a), t & 4 && -1 < G1.indexOf(e)) {
        for (; o !== null; ) {
          var c = Wa(o);
          if (c !== null)
            switch (c.tag) {
              case 3:
                if (c = c.stateNode, c.current.memoizedState.isDehydrated) {
                  var p = ma(c.pendingLanes);
                  if (p !== 0) {
                    var m = c;
                    for (m.pendingLanes |= 2, m.entangledLanes |= 2; p; ) {
                      var C = 1 << 31 - nn(p);
                      m.entanglements[1] |= C, p &= ~C;
                    }
                    Qn(c), (Ge & 6) === 0 && (Ds = $() + 500, Fr(0));
                  }
                }
                break;
              case 31:
              case 13:
                m = ba(c, 2), m !== null && Qt(m, c, 2), ks(), cf(c, 2);
            }
          if (c = df(a), c === null && Fd(
            e,
            t,
            a,
            Ys,
            i
          ), c === o) break;
          o = c;
        }
        o !== null && a.stopPropagation();
      } else
        Fd(
          e,
          t,
          a,
          null,
          i
        );
    }
  }
  function df(e) {
    return e = Xc(e), ff(e);
  }
  var Ys = null;
  function ff(e) {
    if (Ys = null, e = ha(e), e !== null) {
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
    return Ys = e, null;
  }
  function lv(e) {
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
        switch (Ie()) {
          case gn:
            return 2;
          case ga:
            return 8;
          case Za:
          case or:
            return 32;
          case Qa:
            return 268435456;
          default:
            return 32;
        }
      default:
        return 32;
    }
  }
  var pf = !1, Ji = null, Wi = null, ea = null, Jr = /* @__PURE__ */ new Map(), Wr = /* @__PURE__ */ new Map(), ta = [], G1 = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(
    " "
  );
  function rv(e, t) {
    switch (e) {
      case "focusin":
      case "focusout":
        Ji = null;
        break;
      case "dragenter":
      case "dragleave":
        Wi = null;
        break;
      case "mouseover":
      case "mouseout":
        ea = null;
        break;
      case "pointerover":
      case "pointerout":
        Jr.delete(t.pointerId);
        break;
      case "gotpointercapture":
      case "lostpointercapture":
        Wr.delete(t.pointerId);
    }
  }
  function eo(e, t, i, a, o, c) {
    return e === null || e.nativeEvent !== c ? (e = {
      blockedOn: t,
      domEventName: i,
      eventSystemFlags: a,
      nativeEvent: c,
      targetContainers: [o]
    }, t !== null && (t = Wa(t), t !== null && iv(t)), e) : (e.eventSystemFlags |= a, t = e.targetContainers, o !== null && t.indexOf(o) === -1 && t.push(o), e);
  }
  function F1(e, t, i, a, o) {
    switch (t) {
      case "focusin":
        return Ji = eo(
          Ji,
          e,
          t,
          i,
          a,
          o
        ), !0;
      case "dragenter":
        return Wi = eo(
          Wi,
          e,
          t,
          i,
          a,
          o
        ), !0;
      case "mouseover":
        return ea = eo(
          ea,
          e,
          t,
          i,
          a,
          o
        ), !0;
      case "pointerover":
        var c = o.pointerId;
        return Jr.set(
          c,
          eo(
            Jr.get(c) || null,
            e,
            t,
            i,
            a,
            o
          )
        ), !0;
      case "gotpointercapture":
        return c = o.pointerId, Wr.set(
          c,
          eo(
            Wr.get(c) || null,
            e,
            t,
            i,
            a,
            o
          )
        ), !0;
    }
    return !1;
  }
  function ov(e) {
    var t = ha(e.target);
    if (t !== null) {
      var i = f(t);
      if (i !== null) {
        if (t = i.tag, t === 13) {
          if (t = g(i), t !== null) {
            e.blockedOn = t, Wp(e.priority, function() {
              av(i);
            });
            return;
          }
        } else if (t === 31) {
          if (t = h(i), t !== null) {
            e.blockedOn = t, Wp(e.priority, function() {
              av(i);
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
  function Ps(e) {
    if (e.blockedOn !== null) return !1;
    for (var t = e.targetContainers; 0 < t.length; ) {
      var i = df(e.nativeEvent);
      if (i === null) {
        i = e.nativeEvent;
        var a = new i.constructor(
          i.type,
          i
        );
        Pc = a, i.target.dispatchEvent(a), Pc = null;
      } else
        return t = Wa(i), t !== null && iv(t), e.blockedOn = i, !1;
      t.shift();
    }
    return !0;
  }
  function sv(e, t, i) {
    Ps(e) && i.delete(t);
  }
  function K1() {
    pf = !1, Ji !== null && Ps(Ji) && (Ji = null), Wi !== null && Ps(Wi) && (Wi = null), ea !== null && Ps(ea) && (ea = null), Jr.forEach(sv), Wr.forEach(sv);
  }
  function Xs(e, t) {
    e.blockedOn === t && (e.blockedOn = null, pf || (pf = !0, n.unstable_scheduleCallback(
      n.unstable_NormalPriority,
      K1
    )));
  }
  var Zs = null;
  function cv(e) {
    Zs !== e && (Zs = e, n.unstable_scheduleCallback(
      n.unstable_NormalPriority,
      function() {
        Zs === e && (Zs = null);
        for (var t = 0; t < e.length; t += 3) {
          var i = e[t], a = e[t + 1], o = e[t + 2];
          if (typeof a != "function") {
            if (ff(a || i) === null)
              continue;
            break;
          }
          var c = Wa(i);
          c !== null && (e.splice(t, 3), t -= 3, Yu(
            c,
            {
              pending: !0,
              data: o,
              method: i.method,
              action: a
            },
            a,
            o
          ));
        }
      }
    ));
  }
  function Bl(e) {
    function t(C) {
      return Xs(C, e);
    }
    Ji !== null && Xs(Ji, e), Wi !== null && Xs(Wi, e), ea !== null && Xs(ea, e), Jr.forEach(t), Wr.forEach(t);
    for (var i = 0; i < ta.length; i++) {
      var a = ta[i];
      a.blockedOn === e && (a.blockedOn = null);
    }
    for (; 0 < ta.length && (i = ta[0], i.blockedOn === null); )
      ov(i), i.blockedOn === null && ta.shift();
    if (i = (e.ownerDocument || e).$$reactFormReplay, i != null)
      for (a = 0; a < i.length; a += 3) {
        var o = i[a], c = i[a + 1], p = o[$t] || null;
        if (typeof c == "function")
          p || cv(i);
        else if (p) {
          var m = null;
          if (c && c.hasAttribute("formAction")) {
            if (o = c, p = c[$t] || null)
              m = p.formAction;
            else if (ff(o) !== null) continue;
          } else m = p.action;
          typeof m == "function" ? i[a + 1] = m : (i.splice(a, 3), a -= 3), cv(i);
        }
      }
  }
  function uv() {
    function e(c) {
      c.canIntercept && c.info === "react-transition" && c.intercept({
        handler: function() {
          return new Promise(function(p) {
            return o = p;
          });
        },
        focusReset: "manual",
        scroll: "manual"
      });
    }
    function t() {
      o !== null && (o(), o = null), a || setTimeout(i, 20);
    }
    function i() {
      if (!a && !navigation.transition) {
        var c = navigation.currentEntry;
        c && c.url != null && navigation.navigate(c.url, {
          state: c.getState(),
          info: "react-transition",
          history: "replace"
        });
      }
    }
    if (typeof navigation == "object") {
      var a = !1, o = null;
      return navigation.addEventListener("navigate", e), navigation.addEventListener("navigatesuccess", t), navigation.addEventListener("navigateerror", t), setTimeout(i, 100), function() {
        a = !0, navigation.removeEventListener("navigate", e), navigation.removeEventListener("navigatesuccess", t), navigation.removeEventListener("navigateerror", t), o !== null && (o(), o = null);
      };
    }
  }
  function gf(e) {
    this._internalRoot = e;
  }
  Qs.prototype.render = gf.prototype.render = function(e) {
    var t = this._internalRoot;
    if (t === null) throw Error(s(409));
    var i = t.current, a = un();
    tv(i, a, e, t, null, null);
  }, Qs.prototype.unmount = gf.prototype.unmount = function() {
    var e = this._internalRoot;
    if (e !== null) {
      this._internalRoot = null;
      var t = e.containerInfo;
      tv(e.current, 2, null, e, null, null), ks(), t[Ja] = null;
    }
  };
  function Qs(e) {
    this._internalRoot = e;
  }
  Qs.prototype.unstable_scheduleHydration = function(e) {
    if (e) {
      var t = Jp();
      e = { blockedOn: null, target: e, priority: t };
      for (var i = 0; i < ta.length && t !== 0 && t < ta[i].priority; i++) ;
      ta.splice(i, 0, e), i === 0 && ov(e);
    }
  };
  var dv = l.version;
  if (dv !== "19.3.1")
    throw Error(
      s(
        527,
        dv,
        "19.3.1"
      )
    );
  fe.findDOMNode = function(e) {
    var t = e._reactInternals;
    if (t === void 0)
      throw typeof e.render == "function" ? Error(s(188)) : (e = Object.keys(e).join(","), Error(s(268, e)));
    return e = S(t), e = e !== null ? _(e) : null, e = e === null ? null : e.stateNode, e;
  };
  var $1 = {
    bundleType: 0,
    version: "19.3.1",
    rendererPackageName: "react-dom",
    currentDispatcherRef: re,
    reconcilerVersion: "19.3.1"
  };
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
    var Js = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!Js.isDisabled && Js.supportsFiber)
      try {
        sr = Js.inject(
          $1
        ), tn = Js;
      } catch {
      }
  }
  return no.createRoot = function(e, t) {
    if (!d(e)) throw Error(s(299));
    var i = !1, a = "", o = eh, c = th, p = nh;
    return t != null && (t.unstable_strictMode === !0 && (i = !0), t.identifierPrefix !== void 0 && (a = t.identifierPrefix), t.onUncaughtError !== void 0 && (o = t.onUncaughtError), t.onCaughtError !== void 0 && (c = t.onCaughtError), t.onRecoverableError !== void 0 && (p = t.onRecoverableError)), t = Wy(
      e,
      1,
      !1,
      null,
      null,
      i,
      a,
      null,
      o,
      c,
      p,
      uv
    ), e[Ja] = t.current, Gd(e), new gf(t);
  }, no.hydrateRoot = function(e, t, i) {
    if (!d(e)) throw Error(s(299));
    var a = !1, o = "", c = eh, p = th, m = nh, C = null;
    return i != null && (i.unstable_strictMode === !0 && (a = !0), i.identifierPrefix !== void 0 && (o = i.identifierPrefix), i.onUncaughtError !== void 0 && (c = i.onUncaughtError), i.onCaughtError !== void 0 && (p = i.onCaughtError), i.onRecoverableError !== void 0 && (m = i.onRecoverableError), i.formState !== void 0 && (C = i.formState)), t = Wy(
      e,
      1,
      !0,
      t,
      i ?? null,
      a,
      o,
      C,
      c,
      p,
      m,
      uv
    ), t.context = ev(null), i = t.current, a = un(), a = qc(a), o = Ii(a), o.callback = null, Bi(i, o, a), i = a, t.current.lanes = i, ur(t, i), Qn(t), e[Ja] = t.current, Gd(e), new Qs(t);
  }, no.version = "19.3.1", no;
}
var Sv;
function i_() {
  if (Sv) return hf.exports;
  Sv = 1;
  function n() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n);
      } catch (l) {
        console.error(l);
      }
  }
  return n(), hf.exports = n_(), hf.exports;
}
var a_ = i_();
const l_ = "/*! tailwindcss v4.3.5 | MIT License | https://tailwindcss.com */@layer utilities;:where(.pi-page,.pi-dialog,.pi-drawer,.pi-alert-dialog),:where(.pi-page,.pi-dialog,.pi-drawer,.pi-alert-dialog) *{box-sizing:border-box}.pi-account-tabs{border:1px solid var(--pi-divider);background:var(--pi-muted);border-radius:10px;gap:4px;margin:14px 16px 0;padding:4px;display:inline-flex}.pi-account-tabs button{min-height:32px;color:var(--pi-secondary);font:inherit;cursor:pointer;background:0 0;border:0;border-radius:7px;padding:0 14px;font-size:13px}.pi-account-tabs button[aria-selected=true]{background:var(--pi-surface);color:var(--pi-text);box-shadow:inset 0 0 0 1px var(--pi-divider-strong)}.pi-card-list{display:none}.pi-account-card{border:1px solid var(--pi-divider);background:var(--pi-surface);width:100%;color:var(--pi-text);text-align:left;border-radius:10px;justify-content:space-between;align-items:center;gap:16px;padding:14px;display:flex}.pi-account-card span:first-child{gap:3px;min-width:0;display:grid}.pi-account-card small{color:var(--pi-secondary);text-overflow:ellipsis;overflow:hidden}.pi-service-drawer{gap:18px;display:grid}.pi-detail-section{border:1px solid var(--pi-divider);background:var(--pi-surface);border-radius:10px;gap:12px;padding:16px;display:grid}.pi-section-heading{justify-content:space-between;align-items:flex-start;gap:16px;display:flex}.pi-section-heading h3,.pi-detail-section h3{margin:0;font-size:14px}.pi-section-heading p{color:var(--pi-secondary);margin:4px 0 0;font-size:12px;line-height:1.5}.pi-muted{color:var(--pi-secondary);margin:0;font-size:13px}.pi-credential-list{gap:8px;display:grid}.pi-credential-row{border-top:1px solid var(--pi-divider);grid-template-columns:minmax(120px,.8fr) minmax(170px,1.4fr) auto auto;align-items:center;gap:12px;padding:10px 0;display:grid}.pi-credential-row:first-child{border-top:0}.pi-credential-row>div{gap:3px;min-width:0;display:grid}.pi-credential-row small{color:var(--pi-secondary);overflow-wrap:anywhere}.pi-credential-scope span{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.pi-role-chip-list{flex-wrap:wrap;gap:8px;display:flex}.pi-role-chip{border:1px solid var(--pi-divider);border-radius:8px;align-items:center;gap:8px;padding:7px 9px;display:inline-flex}.pi-role-chip>span{gap:1px;display:grid}.pi-role-chip small{color:var(--pi-secondary)}.pi-role-chip button{color:var(--pi-danger);cursor:pointer;background:0 0;border:0;place-items:center;padding:3px;display:grid}.pi-effective-summary{flex-wrap:wrap;gap:8px;display:flex}.pi-effective-summary span,.pi-effective-summary code{background:var(--pi-muted);color:var(--pi-secondary);border-radius:7px;padding:6px 8px;font-size:12px}.pi-structured-list{border:1px solid var(--pi-divider);border-radius:9px;gap:8px;padding:12px;display:grid}.pi-structured-row{grid-template-columns:minmax(0,1fr) auto;gap:8px;display:grid}.pi-grant-row{grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto}.pi-secret-surface{border:1px solid var(--pi-divider-strong);background:var(--pi-muted);border-radius:9px;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:12px;padding:14px;display:grid}.pi-secret-surface code{overflow-wrap:anywhere;-webkit-user-select:all;-moz-user-select:all;user-select:all;min-width:0}@media(max-width:720px){.pi-table{display:none}.pi-card-list{gap:8px;padding:10px;display:grid}.pi-account-tabs{display:flex}.pi-account-tabs button{flex:1}.pi-credential-row{grid-template-columns:1fr auto}.pi-credential-scope,.pi-credential-row>div:last-child{grid-column:1/-1}.pi-grant-row{grid-template-columns:1fr auto}.pi-grant-row .pi-input:nth-child(2){grid-column:1}.pi-secret-surface{grid-template-columns:1fr}}:where(.pi-page,.pi-dialog,.pi-drawer,.pi-alert-dialog){--pi-canvas:#f5f6f8;--pi-surface:#fff;--pi-muted:#f8f9fb;--pi-text:#17191c;--pi-secondary:#60656f;--pi-tertiary:#8a9099;--pi-divider:#e2e5e9;--pi-divider-strong:#cbd0d7;--pi-action:#2457d6;--pi-action-hover:#1e49b5;--pi-selection:#eaf0ff;--pi-focus:#7ea2ff;--pi-success:#137a50;--pi-success-bg:#eaf7f1;--pi-warning:#a15c08;--pi-warning-bg:#fff5e5;--pi-danger:#b6362e;--pi-danger-bg:#fff0ef;color:var(--pi-text);font-family:Inter,-apple-system,BlinkMacSystemFont,SF Pro Text,PingFang SC,Hiragino Sans,Yu Gothic UI,Microsoft YaHei,sans-serif;font-size:14px;line-height:1.55}.pi-page{background:var(--pi-canvas);width:min(100%,1540px);min-height:100%;margin:0 auto;padding:28px}.pi-page-header{justify-content:space-between;align-items:flex-start;gap:24px;margin-bottom:20px;display:flex}.pi-page-header h1{letter-spacing:-.02em;margin:1px 0 2px;font-size:24px;font-weight:650;line-height:32px}.pi-eyebrow{color:var(--pi-action);letter-spacing:.09em;text-transform:uppercase;margin:0;font-size:11px;font-weight:700}.pi-page-description{color:var(--pi-secondary);margin:0}.pi-heading-actions{flex:none;align-items:center;gap:8px;display:flex}.pi-member-name{align-items:center;gap:9px;min-width:210px;display:inline-flex}.pi-member-name i{color:#355b9c;background:#edf2ff;border-radius:50%;justify-content:center;align-items:center;width:30px;height:30px;display:inline-flex}.pi-member-name span{min-width:0;display:grid}.pi-member-name strong,.pi-member-name small{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.pi-member-name small{color:var(--pi-secondary);font-size:12px}.pi-sensitive-note,.pi-page-error{color:var(--pi-danger);margin:0;font-size:12px}.pi-page-error{background:var(--pi-danger-bg);border-bottom:1px solid #f0c7c3;padding:9px 12px}.pi-secret-once{background:#fffaf0;border:1px solid #e6c783;border-radius:8px;gap:11px;padding:14px;display:grid}.pi-secret-once>span{color:var(--pi-warning);align-items:center;gap:7px;font-weight:650;display:inline-flex}.pi-secret-once code{overflow-wrap:anywhere;border:1px solid var(--pi-divider);background:var(--pi-surface);border-radius:6px;padding:11px;font-family:SFMono-Regular,Cascadia Code,ui-monospace,monospace}.pi-secret-once small{color:var(--pi-secondary)}.pi-authority{color:#234d9c;background:#f5f8ff;border:1px solid #dce5f9;border-radius:8px;grid-template-columns:auto 1fr auto;align-items:center;gap:12px;min-height:64px;margin-bottom:16px;padding:11px 14px;display:grid}.pi-authority h2,.pi-authority p{margin:0}.pi-authority h2{font-size:13px;font-weight:650}.pi-authority p{color:#4d638b;font-size:12px}.pi-read-only,.pi-current-page{white-space:nowrap;color:var(--pi-secondary);align-items:center;gap:5px;font-size:12px;display:inline-flex}.pi-read-only{color:#355b9c;background:#fff;border:1px solid #dce5f9;border-radius:999px;padding:4px 8px}.pi-workspace{border:1px solid var(--pi-divider);background:var(--pi-surface);border-radius:10px;overflow:visible}.pi-toolbar{border-bottom:1px solid var(--pi-divider);align-items:center;gap:10px;min-height:58px;padding-block:10px;padding-inline:12px;display:flex}.pi-search{border:1px solid var(--pi-divider-strong);max-width:460px;height:36px;color:var(--pi-tertiary);background:var(--pi-surface);border-radius:7px;flex:340px;align-items:center;gap:8px;padding:0 11px;display:flex}.pi-search:focus-within{border-color:var(--pi-action);box-shadow:0 0 0 3px #7ea2ff47}.pi-search input{width:100%;min-width:0;color:var(--pi-text);font:inherit;background:0 0;border:0;outline:0}.pi-search input::-moz-placeholder{color:var(--pi-tertiary)}.pi-search input::placeholder{color:var(--pi-tertiary)}.pi-filter{color:var(--pi-secondary);align-items:center;gap:7px;font-size:12px;display:flex}.pi-input,.pi-select,.pi-textarea{border:1px solid var(--pi-divider-strong);width:100%;color:var(--pi-text);background:var(--pi-surface);font:inherit;border-radius:7px;outline:0;transition:border-color .14s,box-shadow .14s}.pi-input,.pi-select{height:38px;padding:0 10px}.pi-filter .pi-select{width:142px;height:36px}.pi-textarea{resize:vertical;min-height:72px;padding:9px 10px}.pi-input:focus,.pi-select:focus,.pi-textarea:focus{border-color:var(--pi-action);box-shadow:0 0 0 3px #7ea2ff47}.pi-input[aria-invalid=true],.pi-select[aria-invalid=true],.pi-textarea[aria-invalid=true]{border-color:var(--pi-danger)}.pi-code-input,.pi-code{font-variant-numeric:tabular-nums;font-family:SFMono-Regular,Cascadia Code,ui-monospace,monospace}.pi-code-input{overflow-wrap:anywhere}.pi-button{cursor:pointer;white-space:nowrap;border:1px solid var(--pi-divider-strong);min-height:36px;color:var(--pi-text);background:var(--pi-surface);font:inherit;border-radius:7px;justify-content:center;align-items:center;gap:7px;padding-inline:12px;font-size:13px;font-weight:580;transition:background .14s,border-color .14s,color .14s;display:inline-flex}.pi-button:hover:not(:disabled){background:var(--pi-muted);border-color:#aeb5bf}.pi-button:focus-visible,.pi-icon-button:focus-visible,.pi-mobile-card:focus-visible,.pi-table tr:focus-visible,.pi-columns summary:focus-visible{outline-offset:2px;outline:3px solid #7ea2ffa3}.pi-button:disabled{opacity:.48;cursor:not-allowed}.pi-button--primary{border-color:var(--pi-action);color:#fff;background:var(--pi-action)}.pi-button--primary:hover:not(:disabled){border-color:var(--pi-action-hover);background:var(--pi-action-hover)}.pi-button--danger{border-color:var(--pi-danger);color:#fff;background:var(--pi-danger)}.pi-button--danger:hover:not(:disabled){background:#962a24;border-color:#962a24}.pi-button--ghost{color:var(--pi-secondary);background:0 0;border-color:#0000}.pi-columns{position:relative}.pi-columns summary{border:1px solid var(--pi-divider-strong);cursor:pointer;border-radius:7px;align-items:center;gap:7px;height:36px;padding:0 11px;font-size:13px;list-style:none;display:flex}.pi-columns summary::-webkit-details-marker{display:none}.pi-columns-menu{z-index:20;border:1px solid var(--pi-divider);background:var(--pi-surface);border-radius:8px;min-width:190px;padding:8px;display:grid;position:absolute;top:42px;right:0;box-shadow:0 12px 32px #141c2a24}.pi-columns-menu label{cursor:pointer;border-radius:5px;align-items:center;gap:8px;min-height:34px;padding:0 7px;display:flex}.pi-columns-menu label:hover{background:var(--pi-muted)}.pi-current-page{margin-left:auto}.pi-table-region{min-height:330px;overflow-x:auto}.pi-table{border-collapse:collapse;table-layout:auto;width:100%}.pi-table th{border-bottom:1px solid var(--pi-divider);height:40px;color:var(--pi-secondary);background:var(--pi-muted);text-align:left;white-space:nowrap;padding:0 14px;font-size:12px;font-weight:620}.pi-table td{vertical-align:middle;border-bottom:1px solid #edf0f3;height:52px;padding:7px 14px}.pi-table tbody tr{cursor:pointer;outline:0}.pi-table tbody tr:hover,.pi-table tbody tr:focus-visible{background:#f8faff}.pi-table tbody tr:last-child td{border-bottom:0}.pi-fingerprint{color:var(--pi-secondary);white-space:nowrap}.pi-organization-name{align-items:center;gap:9px;min-width:210px;display:inline-flex}.pi-organization-name>i{background:#fff;border:2px solid #8fa2c6;border-radius:50%;flex:none;width:8px;height:8px}.pi-organization-name strong,.pi-organization-name small{display:block}.pi-organization-name small{color:var(--pi-tertiary);margin-top:1px;font-family:SFMono-Regular,Cascadia Code,ui-monospace,monospace;font-size:11px}.pi-org-path{max-width:340px;color:var(--pi-secondary);text-overflow:ellipsis;white-space:nowrap;display:block;overflow:hidden}.pi-date{color:var(--pi-secondary);white-space:nowrap;font-variant-numeric:tabular-nums}.pi-row-action{width:34px;min-height:32px;padding:0}.pi-badge{white-space:nowrap;border-radius:999px;align-items:center;min-height:24px;padding:1px 8px;font-size:12px;font-weight:620;display:inline-flex}.pi-badge--success{color:var(--pi-success);background:var(--pi-success-bg)}.pi-badge--danger{color:var(--pi-danger);background:var(--pi-danger-bg)}.pi-badge--warning{color:var(--pi-warning);background:var(--pi-warning-bg)}.pi-badge--neutral{color:var(--pi-secondary);background:var(--pi-muted)}.pi-state{min-height:330px;color:var(--pi-secondary);text-align:center;flex-direction:column;justify-content:center;align-items:center;gap:9px;padding:48px 24px;display:flex}.pi-state strong{color:var(--pi-text);font-size:14px}.pi-state p{max-width:520px;margin:0 0 5px}.pi-state--error>svg{color:var(--pi-danger)}.pi-state--empty>svg{color:var(--pi-tertiary)}.pi-spinner{border:2px solid var(--pi-divider-strong);border-top-color:var(--pi-action);border-radius:50%;width:23px;height:23px;animation:.75s linear infinite pi-spin}@keyframes pi-spin{to{transform:rotate(360deg)}}.pi-pagination{border-top:1px solid var(--pi-divider);min-height:58px;color:var(--pi-secondary);justify-content:space-between;align-items:center;padding:10px 12px;font-size:12px;display:flex}.pi-pagination>div{align-items:center;gap:10px;display:flex}.pi-notice{color:var(--pi-success);background:var(--pi-success-bg);border:1px solid #cde9dc;border-radius:7px;grid-template-columns:auto 1fr auto;align-items:center;gap:8px;margin-bottom:12px;padding:9px 12px;display:grid}.pi-notice button{color:inherit;cursor:pointer;background:0 0;border:0;font-size:20px}.pi-overlay{z-index:1000;background:#14181f6b;animation:.15s ease-out pi-fade-in;position:fixed;top:0;right:0;bottom:0;left:0}.pi-dialog,.pi-alert-dialog{z-index:1001;border:1px solid var(--pi-divider);background:var(--pi-surface);border-radius:10px;outline:0;width:min(100vw - 32px,620px);max-height:min(820px,100vh - 40px);padding:22px;animation:.16s ease-out pi-dialog-in;position:fixed;top:50%;left:50%;overflow:auto;transform:translate(-50%,-50%);box-shadow:0 22px 70px #141b263d}.pi-alert-dialog{width:min(100vw - 32px,500px)}.pi-drawer{z-index:1001;border-left:1px solid var(--pi-divider);background:var(--pi-surface);outline:0;flex-direction:column;width:min(460px,100vw - 24px);height:100vh;animation:.18s ease-out pi-drawer-in;display:flex;position:fixed;top:0;right:0;box-shadow:-14px 0 44px #141b2626}.pi-dialog-heading{justify-content:space-between;align-items:flex-start;gap:16px;padding:0 0 16px;display:flex}.pi-drawer>.pi-dialog-heading{border-bottom:1px solid var(--pi-divider);padding:20px}.pi-dialog-title{color:var(--pi-text);margin:0;font-size:17px;font-weight:650;line-height:24px}.pi-dialog-description{color:var(--pi-secondary);margin:4px 0 0;font-size:13px;line-height:20px}.pi-icon-button{width:34px;height:34px;color:var(--pi-secondary);cursor:pointer;background:0 0;border:0;border-radius:6px;flex:none;justify-content:center;align-items:center;display:inline-flex}.pi-icon-button:hover{background:var(--pi-muted)}.pi-form{gap:16px;display:grid}.pi-form-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;display:grid}.pi-form-grid .pi-field:nth-child(4){grid-column:1/-1}.pi-field{gap:6px;display:grid}.pi-label{font-size:13px;font-weight:600}.pi-field-help,.pi-field-error{margin:0;font-size:12px;line-height:18px}.pi-field-help{color:var(--pi-secondary)}.pi-field-error{color:var(--pi-danger)}.pi-dialog-actions,.pi-drawer-actions{justify-content:flex-end;align-items:center;gap:9px;display:flex}.pi-dialog-actions{padding-top:4px}.pi-inline-error{color:var(--pi-danger);background:var(--pi-danger-bg);border:1px solid #f0cfcc;border-radius:7px;align-items:flex-start;gap:8px;padding:10px 11px;font-size:12px;display:flex}.pi-inline-error svg{flex:none;margin-top:1px}.pi-drawer-body{gap:0;padding:20px;display:grid;overflow:auto}.pi-drawer-body>.pi-badge{justify-self:start;margin-bottom:16px}.pi-definition{border-bottom:1px solid #edf0f3;grid-template-columns:138px minmax(0,1fr);gap:12px;padding:10px 0;display:grid}.pi-definition-label{color:var(--pi-secondary);font-size:12px}.pi-definition>span:last-child{overflow-wrap:anywhere;text-align:right}.pi-permissions{padding-top:20px}.pi-permissions h3{margin:0 0 9px;font-size:14px}.pi-permission{border:1px solid var(--pi-divider);background:var(--pi-muted);border-radius:7px;grid-template-columns:74px minmax(0,1fr);gap:4px 10px;margin-bottom:8px;padding:10px;font-size:12px;display:grid}.pi-permission span{color:var(--pi-secondary)}.pi-permission code{overflow-wrap:anywhere}.pi-drawer-actions{border-top:1px solid var(--pi-divider);margin-top:auto;padding:14px 20px}.pi-impact-key{background:var(--pi-danger-bg);overflow-wrap:anywhere;border:1px solid #f0cfcc;border-radius:7px;grid-template-columns:minmax(0,auto) auto minmax(0,1fr);gap:4px;margin:16px 0;padding:11px;display:grid}.pi-impact-key small{color:var(--pi-secondary);grid-column:1/-1}.pi-role-name{align-items:center;gap:9px;min-width:210px;display:inline-flex}.pi-role-name>i{color:#355b9c;background:#edf2ff;border-radius:7px;flex:none;justify-content:center;align-items:center;width:30px;height:30px;display:inline-flex}.pi-role-name>span{min-width:0;display:grid}.pi-role-name strong,.pi-role-name small{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.pi-role-name small{max-width:300px;color:var(--pi-secondary);font-size:12px}.pi-dialog--wide{width:min(100vw - 32px,1040px)}.pi-role-editor-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;display:grid}.pi-role-editor-grid .pi-field:nth-child(3),.pi-role-editor-grid .pi-field:last-child{grid-column:1/-1}.pi-role-facts{border:1px solid var(--pi-divider);background:var(--pi-divider);border-radius:8px;grid-template-columns:repeat(2,minmax(0,1fr));gap:1px;margin:20px;display:grid;overflow:hidden}.pi-role-facts>div,.pi-impact-grid>div{background:var(--pi-surface);gap:4px;min-height:72px;padding:12px;display:grid}.pi-role-facts span,.pi-impact-grid span{color:var(--pi-secondary);font-size:11px}.pi-role-facts code,.pi-role-facts strong{overflow-wrap:anywhere;font-size:13px}.pi-role-policy-summary{color:var(--pi-secondary);gap:8px;padding:0 20px 20px;font-size:12px;display:grid}.pi-role-policy-summary p,.pi-role-readonly{color:#355b9c;background:#f5f8ff;border:1px solid #dce5f9;border-radius:7px;margin:0;padding:10px}.pi-drawer>.pi-dialog-actions{border-top:1px solid var(--pi-divider);margin-top:auto;padding:14px 20px}.pi-busy-toast{z-index:1100;border:1px solid var(--pi-divider);background:var(--pi-surface);border-radius:7px;padding:10px 14px;position:fixed;bottom:20px;right:20px;box-shadow:0 8px 28px #141b2629}.pi-role-impact{background:var(--pi-danger-bg);border:1px solid #f0cfcc;border-radius:7px;gap:5px;margin:14px 0;padding:12px;display:grid}.pi-role-impact span{color:var(--pi-secondary);font-size:12px}.pi-role-policy{gap:16px;display:grid}.pi-role-readonly{align-items:center;gap:8px;display:flex}.pi-role-policy-meta{color:var(--pi-secondary);justify-content:space-between;align-items:center;gap:10px;font-size:12px;display:flex}.pi-role-policy-meta code{overflow-wrap:anywhere;color:var(--pi-text)}.pi-role-search{flex:none;max-width:none}.pi-policy-section{border:1px solid var(--pi-divider);border-radius:8px;overflow:hidden}.pi-policy-section>header,.pi-role-impact-preview>header{border-bottom:1px solid var(--pi-divider);background:var(--pi-muted);justify-content:space-between;align-items:center;gap:16px;padding:12px 14px;display:flex}.pi-policy-section h3,.pi-policy-section p{margin:0}.pi-policy-section h3{font-size:14px}.pi-policy-section p,.pi-policy-section header>span,.pi-role-impact-preview header span{color:var(--pi-secondary);font-size:12px}.pi-permission-list{max-height:320px;overflow:auto}.pi-permission-row{border-bottom:1px solid #edf0f3;grid-template-columns:minmax(0,1fr) 180px;align-items:center;gap:12px;padding:10px 14px;display:grid}.pi-permission-row:last-child{border-bottom:0}.pi-permission-row.is-selected{background:#f8faff}.pi-permission-row>label{cursor:pointer;align-items:flex-start;gap:10px;min-width:0;display:flex}.pi-permission-row>label>input{margin-top:4px}.pi-permission-row>label>span{min-width:0;display:grid}.pi-permission-row small,.pi-permission-row code{color:var(--pi-secondary);text-overflow:ellipsis;white-space:nowrap;font-size:11px;overflow:hidden}.pi-field-rule-list{display:grid}.pi-field-rule-list>div{border-bottom:1px solid #edf0f3;grid-template-columns:minmax(180px,1fr) minmax(180px,1fr) auto auto;align-items:center;gap:8px;padding:8px 14px;display:grid}.pi-field-rule-list>p{color:var(--pi-secondary);text-align:center;margin:0;padding:22px}.pi-field-rule-list span{color:var(--pi-secondary);font-size:12px}.pi-field-rule-list .pi-button{width:32px;min-height:30px;padding:0}.pi-role-impact-preview{border:1px solid #e6c783;border-radius:8px;overflow:hidden}.pi-role-impact-preview>header{background:#fffaf0;border-bottom-color:#e6c783}.pi-role-impact-preview header>div{display:grid}.pi-impact-grid{background:var(--pi-divider);grid-template-columns:repeat(4,minmax(0,1fr));gap:1px;display:grid}.pi-impact-grid>div{min-height:62px}.pi-field-toggles{flex-wrap:wrap;gap:14px;display:flex}.pi-field-toggles label{align-items:center;gap:7px;display:inline-flex}.pi-mobile-list{display:none}.pi-mobile-card{border:0;border-bottom:1px solid var(--pi-divider);width:100%;color:var(--pi-text);background:var(--pi-surface);text-align:left;padding:14px}.pi-mobile-card>span{justify-content:space-between;align-items:center;gap:12px;display:flex}.pi-mobile-card strong,.pi-mobile-card small{margin-top:5px;display:block}.pi-mobile-card small{color:var(--pi-secondary)}.pi-sr-only{clip:rect(0,0,0,0);white-space:nowrap;border:0;width:1px;height:1px;margin:-1px;padding:0;position:absolute;overflow:hidden}@keyframes pi-fade-in{0%{opacity:0}}@keyframes pi-dialog-in{0%{opacity:0;transform:translate(-50%,calc(8px - 50%))}}@keyframes pi-drawer-in{0%{opacity:0;transform:translate(18px)}}@media(max-width:1100px){.pi-toolbar{flex-wrap:wrap}.pi-search{max-width:none}.pi-current-page{order:4;margin-left:0;margin-right:auto}}@media(max-width:899px){.pi-page{padding:18px}.pi-page-header{align-items:stretch}.pi-page-header .pi-button{min-height:44px}.pi-authority{grid-template-columns:auto 1fr}.pi-read-only{grid-column:2;justify-self:start}.pi-toolbar{align-items:stretch}.pi-search{flex-basis:100%;height:44px}.pi-filter{flex:1}.pi-filter .pi-select{width:100%;height:44px}.pi-columns summary,.pi-toolbar>.pi-button{height:44px}.pi-current-page{flex-basis:100%}.pi-table{display:none}.pi-mobile-list{display:block}.pi-table-region,.pi-state{min-height:280px}.pi-pagination{flex-direction:column;align-items:flex-start;gap:9px}.pi-pagination>div{justify-content:space-between;width:100%}.pi-pagination .pi-button{min-height:44px}.pi-drawer{width:100vw;max-width:none}.pi-permission-row{grid-template-columns:minmax(0,1fr)}.pi-permission-row .pi-select{width:100%}.pi-field-rule-list>div{grid-template-columns:minmax(0,1fr) auto auto}.pi-field-rule-list>div>span{grid-area:2/1/auto/-1}.pi-impact-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:620px){.pi-heading-actions{flex-wrap:wrap;width:100%}.pi-heading-actions .pi-button{flex:auto}.pi-page{padding:14px}.pi-page-header{flex-direction:column}.pi-page-header .pi-button{width:100%}.pi-authority{align-items:start}.pi-dialog,.pi-alert-dialog{border-radius:12px 12px 0 0;width:100vw;max-height:calc(100vh - 16px);animation:.18s ease-out pi-sheet-in;top:auto;bottom:0;left:0;transform:none}.pi-definition{grid-template-columns:1fr;gap:3px}.pi-form-grid{grid-template-columns:1fr}.pi-form-grid .pi-field:nth-child(4){grid-column:auto}.pi-definition>span:last-child{text-align:left}.pi-drawer-actions{flex-direction:column}.pi-drawer-actions .pi-button{width:100%;min-height:44px}.pi-role-editor-grid,.pi-role-facts{grid-template-columns:1fr}.pi-role-editor-grid .pi-field:nth-child(3),.pi-role-editor-grid .pi-field:last-child{grid-column:auto}.pi-policy-section>header,.pi-role-impact-preview>header{flex-direction:column;align-items:stretch}.pi-policy-section>header .pi-button,.pi-role-impact-preview>header .pi-button{width:100%}}@keyframes pi-sheet-in{0%{opacity:0;transform:translateY(18px)}}@media(prefers-reduced-motion:reduce){.pi-overlay,.pi-dialog,.pi-alert-dialog,.pi-drawer,.pi-spinner{animation:none}.pi-button,.pi-input,.pi-select,.pi-textarea{transition:none}}";
var y = Sp();
const fx = /* @__PURE__ */ X1(y), Fa = /* @__PURE__ */ P1({
  __proto__: null,
  default: fx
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
function ra(n, l) {
  return typeof n == "function" ? n(l) : n;
}
function fn(n, l) {
  return (r) => {
    l.setState((s) => ({
      ...s,
      [n]: ra(r, s[n])
    }));
  };
}
function Ec(n) {
  return n instanceof Function;
}
function r_(n) {
  return Array.isArray(n) && n.every((l) => typeof l == "number");
}
function o_(n, l) {
  const r = [], s = (d) => {
    d.forEach((f) => {
      r.push(f);
      const g = l(f);
      g != null && g.length && s(g);
    });
  };
  return s(n), r;
}
function ve(n, l, r) {
  let s = [], d;
  return (f) => {
    let g;
    r.key && r.debug && (g = Date.now());
    const h = n(f);
    if (!(h.length !== s.length || h.some((_, v) => s[v] !== _)))
      return d;
    s = h;
    let S;
    if (r.key && r.debug && (S = Date.now()), d = l(...h), r == null || r.onChange == null || r.onChange(d), r.key && r.debug && r != null && r.debug()) {
      const _ = Math.round((Date.now() - g) * 100) / 100, v = Math.round((Date.now() - S) * 100) / 100, j = v / 16, E = (O, R) => {
        for (O = String(O); O.length < R; )
          O = " " + O;
        return O;
      };
      console.info(`%c⏱ ${E(v, 5)} /${E(_, 5)} ms`, `
            font-size: .6rem;
            font-weight: bold;
            color: hsl(${Math.max(0, Math.min(120 - 120 * j, 120))}deg 100% 31%);`, r == null ? void 0 : r.key);
    }
    return d;
  };
}
function xe(n, l, r, s) {
  return {
    debug: () => {
      var d;
      return (d = n == null ? void 0 : n.debugAll) != null ? d : n[l];
    },
    key: !1,
    onChange: s
  };
}
function s_(n, l, r, s) {
  const d = () => {
    var g;
    return (g = f.getValue()) != null ? g : n.options.renderFallbackValue;
  }, f = {
    id: `${l.id}_${r.id}`,
    row: l,
    column: r,
    getValue: () => l.getValue(s),
    renderValue: d,
    getContext: ve(() => [n, r, l, f], (g, h, x, S) => ({
      table: g,
      column: h,
      row: x,
      cell: S,
      getValue: S.getValue,
      renderValue: S.renderValue
    }), xe(n.options, "debugCells"))
  };
  return n._features.forEach((g) => {
    g.createCell == null || g.createCell(f, r, l, n);
  }, {}), f;
}
function c_(n, l, r, s) {
  var d, f;
  const h = {
    ...n._getDefaultColumnDef(),
    ...l
  }, x = h.accessorKey;
  let S = (d = (f = h.id) != null ? f : x ? typeof String.prototype.replaceAll == "function" ? x.replaceAll(".", "_") : x.replace(/\./g, "_") : void 0) != null ? d : typeof h.header == "string" ? h.header : void 0, _;
  if (h.accessorFn ? _ = h.accessorFn : x && (x.includes(".") ? _ = (j) => {
    let E = j;
    for (const R of x.split(".")) {
      var O;
      E = (O = E) == null ? void 0 : O[R];
    }
    return E;
  } : _ = (j) => j[h.accessorKey]), !S)
    throw new Error();
  let v = {
    id: `${String(S)}`,
    accessorFn: _,
    parent: s,
    depth: r,
    columnDef: h,
    columns: [],
    getFlatColumns: ve(() => [!0], () => {
      var j;
      return [v, ...(j = v.columns) == null ? void 0 : j.flatMap((E) => E.getFlatColumns())];
    }, xe(n.options, "debugColumns")),
    getLeafColumns: ve(() => [n._getOrderColumnsFn()], (j) => {
      var E;
      if ((E = v.columns) != null && E.length) {
        let O = v.columns.flatMap((R) => R.getLeafColumns());
        return j(O);
      }
      return [v];
    }, xe(n.options, "debugColumns"))
  };
  for (const j of n._features)
    j.createColumn == null || j.createColumn(v, n);
  return v;
}
const Ht = "debugHeaders";
function _v(n, l, r) {
  var s;
  let f = {
    id: (s = r.id) != null ? s : l.id,
    column: l,
    index: r.index,
    isPlaceholder: !!r.isPlaceholder,
    placeholderId: r.placeholderId,
    depth: r.depth,
    subHeaders: [],
    colSpan: 0,
    rowSpan: 0,
    headerGroup: null,
    getLeafHeaders: () => {
      const g = [], h = (x) => {
        x.subHeaders && x.subHeaders.length && x.subHeaders.map(h), g.push(x);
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
const u_ = {
  createTable: (n) => {
    n.getHeaderGroups = ve(() => [n.getAllColumns(), n.getVisibleLeafColumns(), n.getState().columnPinning.left, n.getState().columnPinning.right], (l, r, s, d) => {
      var f, g;
      const h = (f = s == null ? void 0 : s.map((v) => r.find((j) => j.id === v)).filter(Boolean)) != null ? f : [], x = (g = d == null ? void 0 : d.map((v) => r.find((j) => j.id === v)).filter(Boolean)) != null ? g : [], S = r.filter((v) => !(s != null && s.includes(v.id)) && !(d != null && d.includes(v.id)));
      return Ws(l, [...h, ...S, ...x], n);
    }, xe(n.options, Ht)), n.getCenterHeaderGroups = ve(() => [n.getAllColumns(), n.getVisibleLeafColumns(), n.getState().columnPinning.left, n.getState().columnPinning.right], (l, r, s, d) => (r = r.filter((f) => !(s != null && s.includes(f.id)) && !(d != null && d.includes(f.id))), Ws(l, r, n, "center")), xe(n.options, Ht)), n.getLeftHeaderGroups = ve(() => [n.getAllColumns(), n.getVisibleLeafColumns(), n.getState().columnPinning.left], (l, r, s) => {
      var d;
      const f = (d = s == null ? void 0 : s.map((g) => r.find((h) => h.id === g)).filter(Boolean)) != null ? d : [];
      return Ws(l, f, n, "left");
    }, xe(n.options, Ht)), n.getRightHeaderGroups = ve(() => [n.getAllColumns(), n.getVisibleLeafColumns(), n.getState().columnPinning.right], (l, r, s) => {
      var d;
      const f = (d = s == null ? void 0 : s.map((g) => r.find((h) => h.id === g)).filter(Boolean)) != null ? d : [];
      return Ws(l, f, n, "right");
    }, xe(n.options, Ht)), n.getFooterGroups = ve(() => [n.getHeaderGroups()], (l) => [...l].reverse(), xe(n.options, Ht)), n.getLeftFooterGroups = ve(() => [n.getLeftHeaderGroups()], (l) => [...l].reverse(), xe(n.options, Ht)), n.getCenterFooterGroups = ve(() => [n.getCenterHeaderGroups()], (l) => [...l].reverse(), xe(n.options, Ht)), n.getRightFooterGroups = ve(() => [n.getRightHeaderGroups()], (l) => [...l].reverse(), xe(n.options, Ht)), n.getFlatHeaders = ve(() => [n.getHeaderGroups()], (l) => l.map((r) => r.headers).flat(), xe(n.options, Ht)), n.getLeftFlatHeaders = ve(() => [n.getLeftHeaderGroups()], (l) => l.map((r) => r.headers).flat(), xe(n.options, Ht)), n.getCenterFlatHeaders = ve(() => [n.getCenterHeaderGroups()], (l) => l.map((r) => r.headers).flat(), xe(n.options, Ht)), n.getRightFlatHeaders = ve(() => [n.getRightHeaderGroups()], (l) => l.map((r) => r.headers).flat(), xe(n.options, Ht)), n.getCenterLeafHeaders = ve(() => [n.getCenterFlatHeaders()], (l) => l.filter((r) => {
      var s;
      return !((s = r.subHeaders) != null && s.length);
    }), xe(n.options, Ht)), n.getLeftLeafHeaders = ve(() => [n.getLeftFlatHeaders()], (l) => l.filter((r) => {
      var s;
      return !((s = r.subHeaders) != null && s.length);
    }), xe(n.options, Ht)), n.getRightLeafHeaders = ve(() => [n.getRightFlatHeaders()], (l) => l.filter((r) => {
      var s;
      return !((s = r.subHeaders) != null && s.length);
    }), xe(n.options, Ht)), n.getLeafHeaders = ve(() => [n.getLeftHeaderGroups(), n.getCenterHeaderGroups(), n.getRightHeaderGroups()], (l, r, s) => {
      var d, f, g, h, x, S;
      return [...(d = (f = l[0]) == null ? void 0 : f.headers) != null ? d : [], ...(g = (h = r[0]) == null ? void 0 : h.headers) != null ? g : [], ...(x = (S = s[0]) == null ? void 0 : S.headers) != null ? x : []].map((_) => _.getLeafHeaders()).flat();
    }, xe(n.options, Ht));
  }
};
function Ws(n, l, r, s) {
  var d, f;
  let g = 0;
  const h = function(j, E) {
    E === void 0 && (E = 1), g = Math.max(g, E), j.filter((O) => O.getIsVisible()).forEach((O) => {
      var R;
      (R = O.columns) != null && R.length && h(O.columns, E + 1);
    }, 0);
  };
  h(n);
  let x = [];
  const S = (j, E) => {
    const O = {
      depth: E,
      id: [s, `${E}`].filter(Boolean).join("_"),
      headers: []
    }, R = [];
    j.forEach((k) => {
      const A = [...R].reverse()[0], Y = k.column.depth === O.depth;
      let U, ee = !1;
      if (Y && k.column.parent ? U = k.column.parent : (U = k.column, ee = !0), A && (A == null ? void 0 : A.column) === U)
        A.subHeaders.push(k);
      else {
        const z = _v(r, U, {
          id: [s, E, U.id, k == null ? void 0 : k.id].filter(Boolean).join("_"),
          isPlaceholder: ee,
          placeholderId: ee ? `${R.filter((V) => V.column === U).length}` : void 0,
          depth: E,
          index: R.length
        });
        z.subHeaders.push(k), R.push(z);
      }
      O.headers.push(k), k.headerGroup = O;
    }), x.push(O), E > 0 && S(R, E - 1);
  }, _ = l.map((j, E) => _v(r, j, {
    depth: g,
    index: E
  }));
  S(_, g - 1), x.reverse();
  const v = (j) => j.filter((O) => O.column.getIsVisible()).map((O) => {
    let R = 0, k = 0, A = [0];
    O.subHeaders && O.subHeaders.length ? (A = [], v(O.subHeaders).forEach((U) => {
      let {
        colSpan: ee,
        rowSpan: z
      } = U;
      R += ee, A.push(z);
    })) : R = 1;
    const Y = Math.min(...A);
    return k = k + Y, O.colSpan = R, O.rowSpan = k, {
      colSpan: R,
      rowSpan: k
    };
  });
  return v((d = (f = x[0]) == null ? void 0 : f.headers) != null ? d : []), x;
}
const d_ = (n, l, r, s, d, f, g) => {
  let h = {
    id: l,
    index: s,
    original: r,
    depth: d,
    parentId: g,
    _valuesCache: {},
    _uniqueValuesCache: {},
    getValue: (x) => {
      if (h._valuesCache.hasOwnProperty(x))
        return h._valuesCache[x];
      const S = n.getColumn(x);
      if (S != null && S.accessorFn)
        return h._valuesCache[x] = S.accessorFn(h.original, s), h._valuesCache[x];
    },
    getUniqueValues: (x) => {
      if (h._uniqueValuesCache.hasOwnProperty(x))
        return h._uniqueValuesCache[x];
      const S = n.getColumn(x);
      if (S != null && S.accessorFn)
        return S.columnDef.getUniqueValues ? (h._uniqueValuesCache[x] = S.columnDef.getUniqueValues(h.original, s), h._uniqueValuesCache[x]) : (h._uniqueValuesCache[x] = [h.getValue(x)], h._uniqueValuesCache[x]);
    },
    renderValue: (x) => {
      var S;
      return (S = h.getValue(x)) != null ? S : n.options.renderFallbackValue;
    },
    subRows: [],
    getLeafRows: () => o_(h.subRows, (x) => x.subRows),
    getParentRow: () => h.parentId ? n.getRow(h.parentId, !0) : void 0,
    getParentRows: () => {
      let x = [], S = h;
      for (; ; ) {
        const _ = S.getParentRow();
        if (!_) break;
        x.push(_), S = _;
      }
      return x.reverse();
    },
    getAllCells: ve(() => [n.getAllLeafColumns()], (x) => x.map((S) => s_(n, h, S, S.id)), xe(n.options, "debugRows")),
    _getAllCellsByColumnId: ve(() => [h.getAllCells()], (x) => x.reduce((S, _) => (S[_.column.id] = _, S), {}), xe(n.options, "debugRows"))
  };
  for (let x = 0; x < n._features.length; x++) {
    const S = n._features[x];
    S == null || S.createRow == null || S.createRow(h, n);
  }
  return h;
}, f_ = {
  createColumn: (n, l) => {
    n._getFacetedRowModel = l.options.getFacetedRowModel && l.options.getFacetedRowModel(l, n.id), n.getFacetedRowModel = () => n._getFacetedRowModel ? n._getFacetedRowModel() : l.getPreFilteredRowModel(), n._getFacetedUniqueValues = l.options.getFacetedUniqueValues && l.options.getFacetedUniqueValues(l, n.id), n.getFacetedUniqueValues = () => n._getFacetedUniqueValues ? n._getFacetedUniqueValues() : /* @__PURE__ */ new Map(), n._getFacetedMinMaxValues = l.options.getFacetedMinMaxValues && l.options.getFacetedMinMaxValues(l, n.id), n.getFacetedMinMaxValues = () => {
      if (n._getFacetedMinMaxValues)
        return n._getFacetedMinMaxValues();
    };
  }
}, px = (n, l, r) => {
  var s, d;
  const f = r == null || (s = r.toString()) == null ? void 0 : s.toLowerCase();
  return !!(!((d = n.getValue(l)) == null || (d = d.toString()) == null || (d = d.toLowerCase()) == null) && d.includes(f));
};
px.autoRemove = (n) => Un(n);
const gx = (n, l, r) => {
  var s;
  return !!(!((s = n.getValue(l)) == null || (s = s.toString()) == null) && s.includes(r));
};
gx.autoRemove = (n) => Un(n);
const mx = (n, l, r) => {
  var s;
  return ((s = n.getValue(l)) == null || (s = s.toString()) == null ? void 0 : s.toLowerCase()) === (r == null ? void 0 : r.toLowerCase());
};
mx.autoRemove = (n) => Un(n);
const hx = (n, l, r) => {
  var s;
  return (s = n.getValue(l)) == null ? void 0 : s.includes(r);
};
hx.autoRemove = (n) => Un(n);
const yx = (n, l, r) => !r.some((s) => {
  var d;
  return !((d = n.getValue(l)) != null && d.includes(s));
});
yx.autoRemove = (n) => Un(n) || !(n != null && n.length);
const vx = (n, l, r) => r.some((s) => {
  var d;
  return (d = n.getValue(l)) == null ? void 0 : d.includes(s);
});
vx.autoRemove = (n) => Un(n) || !(n != null && n.length);
const xx = (n, l, r) => n.getValue(l) === r;
xx.autoRemove = (n) => Un(n);
const bx = (n, l, r) => n.getValue(l) == r;
bx.autoRemove = (n) => Un(n);
const _p = (n, l, r) => {
  let [s, d] = r;
  const f = n.getValue(l);
  return f >= s && f <= d;
};
_p.resolveFilterValue = (n) => {
  let [l, r] = n, s = typeof l != "number" ? parseFloat(l) : l, d = typeof r != "number" ? parseFloat(r) : r, f = l === null || Number.isNaN(s) ? -1 / 0 : s, g = r === null || Number.isNaN(d) ? 1 / 0 : d;
  if (f > g) {
    const h = f;
    f = g, g = h;
  }
  return [f, g];
};
_p.autoRemove = (n) => Un(n) || Un(n[0]) && Un(n[1]);
const Si = {
  includesString: px,
  includesStringSensitive: gx,
  equalsString: mx,
  arrIncludes: hx,
  arrIncludesAll: yx,
  arrIncludesSome: vx,
  equals: xx,
  weakEquals: bx,
  inNumberRange: _p
};
function Un(n) {
  return n == null || n === "";
}
const p_ = {
  getDefaultColumnDef: () => ({
    filterFn: "auto"
  }),
  getInitialState: (n) => ({
    columnFilters: [],
    ...n
  }),
  getDefaultOptions: (n) => ({
    onColumnFiltersChange: fn("columnFilters", n),
    filterFromLeafRows: !1,
    maxLeafRowFilterDepth: 100
  }),
  createColumn: (n, l) => {
    n.getAutoFilterFn = () => {
      const r = l.getCoreRowModel().flatRows[0], s = r == null ? void 0 : r.getValue(n.id);
      return typeof s == "string" ? Si.includesString : typeof s == "number" ? Si.inNumberRange : typeof s == "boolean" || s !== null && typeof s == "object" ? Si.equals : Array.isArray(s) ? Si.arrIncludes : Si.weakEquals;
    }, n.getFilterFn = () => {
      var r, s;
      return Ec(n.columnDef.filterFn) ? n.columnDef.filterFn : n.columnDef.filterFn === "auto" ? n.getAutoFilterFn() : (
        // @ts-ignore
        (r = (s = l.options.filterFns) == null ? void 0 : s[n.columnDef.filterFn]) != null ? r : Si[n.columnDef.filterFn]
      );
    }, n.getCanFilter = () => {
      var r, s, d;
      return ((r = n.columnDef.enableColumnFilter) != null ? r : !0) && ((s = l.options.enableColumnFilters) != null ? s : !0) && ((d = l.options.enableFilters) != null ? d : !0) && !!n.accessorFn;
    }, n.getIsFiltered = () => n.getFilterIndex() > -1, n.getFilterValue = () => {
      var r;
      return (r = l.getState().columnFilters) == null || (r = r.find((s) => s.id === n.id)) == null ? void 0 : r.value;
    }, n.getFilterIndex = () => {
      var r, s;
      return (r = (s = l.getState().columnFilters) == null ? void 0 : s.findIndex((d) => d.id === n.id)) != null ? r : -1;
    }, n.setFilterValue = (r) => {
      l.setColumnFilters((s) => {
        const d = n.getFilterFn(), f = s == null ? void 0 : s.find((_) => _.id === n.id), g = ra(r, f ? f.value : void 0);
        if (Cv(d, g, n)) {
          var h;
          return (h = s == null ? void 0 : s.filter((_) => _.id !== n.id)) != null ? h : [];
        }
        const x = {
          id: n.id,
          value: g
        };
        if (f) {
          var S;
          return (S = s == null ? void 0 : s.map((_) => _.id === n.id ? x : _)) != null ? S : [];
        }
        return s != null && s.length ? [...s, x] : [x];
      });
    };
  },
  createRow: (n, l) => {
    n.columnFilters = {}, n.columnFiltersMeta = {};
  },
  createTable: (n) => {
    n.setColumnFilters = (l) => {
      const r = n.getAllLeafColumns(), s = (d) => {
        var f;
        return (f = ra(l, d)) == null ? void 0 : f.filter((g) => {
          const h = r.find((x) => x.id === g.id);
          if (h) {
            const x = h.getFilterFn();
            if (Cv(x, g.value, h))
              return !1;
          }
          return !0;
        });
      };
      n.options.onColumnFiltersChange == null || n.options.onColumnFiltersChange(s);
    }, n.resetColumnFilters = (l) => {
      var r, s;
      n.setColumnFilters(l ? [] : (r = (s = n.initialState) == null ? void 0 : s.columnFilters) != null ? r : []);
    }, n.getPreFilteredRowModel = () => n.getCoreRowModel(), n.getFilteredRowModel = () => (!n._getFilteredRowModel && n.options.getFilteredRowModel && (n._getFilteredRowModel = n.options.getFilteredRowModel(n)), n.options.manualFiltering || !n._getFilteredRowModel ? n.getPreFilteredRowModel() : n._getFilteredRowModel());
  }
};
function Cv(n, l, r) {
  return (n && n.autoRemove ? n.autoRemove(l, r) : !1) || typeof l > "u" || typeof l == "string" && !l;
}
const g_ = (n, l, r) => r.reduce((s, d) => {
  const f = d.getValue(n);
  return s + (typeof f == "number" ? f : 0);
}, 0), m_ = (n, l, r) => {
  let s;
  return r.forEach((d) => {
    const f = d.getValue(n);
    f != null && (s > f || s === void 0 && f >= f) && (s = f);
  }), s;
}, h_ = (n, l, r) => {
  let s;
  return r.forEach((d) => {
    const f = d.getValue(n);
    f != null && (s < f || s === void 0 && f >= f) && (s = f);
  }), s;
}, y_ = (n, l, r) => {
  let s, d;
  return r.forEach((f) => {
    const g = f.getValue(n);
    g != null && (s === void 0 ? g >= g && (s = d = g) : (s > g && (s = g), d < g && (d = g)));
  }), [s, d];
}, v_ = (n, l) => {
  let r = 0, s = 0;
  if (l.forEach((d) => {
    let f = d.getValue(n);
    f != null && (f = +f) >= f && (++r, s += f);
  }), r) return s / r;
}, x_ = (n, l) => {
  if (!l.length)
    return;
  const r = l.map((f) => f.getValue(n));
  if (!r_(r))
    return;
  if (r.length === 1)
    return r[0];
  const s = Math.floor(r.length / 2), d = r.sort((f, g) => f - g);
  return r.length % 2 !== 0 ? d[s] : (d[s - 1] + d[s]) / 2;
}, b_ = (n, l) => Array.from(new Set(l.map((r) => r.getValue(n))).values()), S_ = (n, l) => new Set(l.map((r) => r.getValue(n))).size, __ = (n, l) => l.length, Sf = {
  sum: g_,
  min: m_,
  max: h_,
  extent: y_,
  mean: v_,
  median: x_,
  unique: b_,
  uniqueCount: S_,
  count: __
}, C_ = {
  getDefaultColumnDef: () => ({
    aggregatedCell: (n) => {
      var l, r;
      return (l = (r = n.getValue()) == null || r.toString == null ? void 0 : r.toString()) != null ? l : null;
    },
    aggregationFn: "auto"
  }),
  getInitialState: (n) => ({
    grouping: [],
    ...n
  }),
  getDefaultOptions: (n) => ({
    onGroupingChange: fn("grouping", n),
    groupedColumnMode: "reorder"
  }),
  createColumn: (n, l) => {
    n.toggleGrouping = () => {
      l.setGrouping((r) => r != null && r.includes(n.id) ? r.filter((s) => s !== n.id) : [...r ?? [], n.id]);
    }, n.getCanGroup = () => {
      var r, s;
      return ((r = n.columnDef.enableGrouping) != null ? r : !0) && ((s = l.options.enableGrouping) != null ? s : !0) && (!!n.accessorFn || !!n.columnDef.getGroupingValue);
    }, n.getIsGrouped = () => {
      var r;
      return (r = l.getState().grouping) == null ? void 0 : r.includes(n.id);
    }, n.getGroupedIndex = () => {
      var r;
      return (r = l.getState().grouping) == null ? void 0 : r.indexOf(n.id);
    }, n.getToggleGroupingHandler = () => {
      const r = n.getCanGroup();
      return () => {
        r && n.toggleGrouping();
      };
    }, n.getAutoAggregationFn = () => {
      const r = l.getCoreRowModel().flatRows[0], s = r == null ? void 0 : r.getValue(n.id);
      if (typeof s == "number")
        return Sf.sum;
      if (Object.prototype.toString.call(s) === "[object Date]")
        return Sf.extent;
    }, n.getAggregationFn = () => {
      var r, s;
      if (!n)
        throw new Error();
      return Ec(n.columnDef.aggregationFn) ? n.columnDef.aggregationFn : n.columnDef.aggregationFn === "auto" ? n.getAutoAggregationFn() : (r = (s = l.options.aggregationFns) == null ? void 0 : s[n.columnDef.aggregationFn]) != null ? r : Sf[n.columnDef.aggregationFn];
    };
  },
  createTable: (n) => {
    n.setGrouping = (l) => n.options.onGroupingChange == null ? void 0 : n.options.onGroupingChange(l), n.resetGrouping = (l) => {
      var r, s;
      n.setGrouping(l ? [] : (r = (s = n.initialState) == null ? void 0 : s.grouping) != null ? r : []);
    }, n.getPreGroupedRowModel = () => n.getFilteredRowModel(), n.getGroupedRowModel = () => (!n._getGroupedRowModel && n.options.getGroupedRowModel && (n._getGroupedRowModel = n.options.getGroupedRowModel(n)), n.options.manualGrouping || !n._getGroupedRowModel ? n.getPreGroupedRowModel() : n._getGroupedRowModel());
  },
  createRow: (n, l) => {
    n.getIsGrouped = () => !!n.groupingColumnId, n.getGroupingValue = (r) => {
      if (n._groupingValuesCache.hasOwnProperty(r))
        return n._groupingValuesCache[r];
      const s = l.getColumn(r);
      return s != null && s.columnDef.getGroupingValue ? (n._groupingValuesCache[r] = s.columnDef.getGroupingValue(n.original), n._groupingValuesCache[r]) : n.getValue(r);
    }, n._groupingValuesCache = {};
  },
  createCell: (n, l, r, s) => {
    n.getIsGrouped = () => l.getIsGrouped() && l.id === r.groupingColumnId, n.getIsPlaceholder = () => !n.getIsGrouped() && l.getIsGrouped(), n.getIsAggregated = () => {
      var d;
      return !n.getIsGrouped() && !n.getIsPlaceholder() && !!((d = r.subRows) != null && d.length);
    };
  }
};
function j_(n, l, r) {
  if (!(l != null && l.length) || !r)
    return n;
  const s = n.filter((f) => !l.includes(f.id));
  return r === "remove" ? s : [...l.map((f) => n.find((g) => g.id === f)).filter(Boolean), ...s];
}
const w_ = {
  getInitialState: (n) => ({
    columnOrder: [],
    ...n
  }),
  getDefaultOptions: (n) => ({
    onColumnOrderChange: fn("columnOrder", n)
  }),
  createColumn: (n, l) => {
    n.getIndex = ve((r) => [fo(l, r)], (r) => r.findIndex((s) => s.id === n.id), xe(l.options, "debugColumns")), n.getIsFirstColumn = (r) => {
      var s;
      return ((s = fo(l, r)[0]) == null ? void 0 : s.id) === n.id;
    }, n.getIsLastColumn = (r) => {
      var s;
      const d = fo(l, r);
      return ((s = d[d.length - 1]) == null ? void 0 : s.id) === n.id;
    };
  },
  createTable: (n) => {
    n.setColumnOrder = (l) => n.options.onColumnOrderChange == null ? void 0 : n.options.onColumnOrderChange(l), n.resetColumnOrder = (l) => {
      var r;
      n.setColumnOrder(l ? [] : (r = n.initialState.columnOrder) != null ? r : []);
    }, n._getOrderColumnsFn = ve(() => [n.getState().columnOrder, n.getState().grouping, n.options.groupedColumnMode], (l, r, s) => (d) => {
      let f = [];
      if (!(l != null && l.length))
        f = d;
      else {
        const g = [...l], h = [...d];
        for (; h.length && g.length; ) {
          const x = g.shift(), S = h.findIndex((_) => _.id === x);
          S > -1 && f.push(h.splice(S, 1)[0]);
        }
        f = [...f, ...h];
      }
      return j_(f, r, s);
    }, xe(n.options, "debugTable"));
  }
}, _f = () => ({
  left: [],
  right: []
}), R_ = {
  getInitialState: (n) => ({
    columnPinning: _f(),
    ...n
  }),
  getDefaultOptions: (n) => ({
    onColumnPinningChange: fn("columnPinning", n)
  }),
  createColumn: (n, l) => {
    n.pin = (r) => {
      const s = n.getLeafColumns().map((d) => d.id).filter(Boolean);
      l.setColumnPinning((d) => {
        var f, g;
        if (r === "right") {
          var h, x;
          return {
            left: ((h = d == null ? void 0 : d.left) != null ? h : []).filter((v) => !(s != null && s.includes(v))),
            right: [...((x = d == null ? void 0 : d.right) != null ? x : []).filter((v) => !(s != null && s.includes(v))), ...s]
          };
        }
        if (r === "left") {
          var S, _;
          return {
            left: [...((S = d == null ? void 0 : d.left) != null ? S : []).filter((v) => !(s != null && s.includes(v))), ...s],
            right: ((_ = d == null ? void 0 : d.right) != null ? _ : []).filter((v) => !(s != null && s.includes(v)))
          };
        }
        return {
          left: ((f = d == null ? void 0 : d.left) != null ? f : []).filter((v) => !(s != null && s.includes(v))),
          right: ((g = d == null ? void 0 : d.right) != null ? g : []).filter((v) => !(s != null && s.includes(v)))
        };
      });
    }, n.getCanPin = () => n.getLeafColumns().some((s) => {
      var d, f, g;
      return ((d = s.columnDef.enablePinning) != null ? d : !0) && ((f = (g = l.options.enableColumnPinning) != null ? g : l.options.enablePinning) != null ? f : !0);
    }), n.getIsPinned = () => {
      const r = n.getLeafColumns().map((h) => h.id), {
        left: s,
        right: d
      } = l.getState().columnPinning, f = r.some((h) => s == null ? void 0 : s.includes(h)), g = r.some((h) => d == null ? void 0 : d.includes(h));
      return f ? "left" : g ? "right" : !1;
    }, n.getPinnedIndex = () => {
      var r, s;
      const d = n.getIsPinned();
      return d ? (r = (s = l.getState().columnPinning) == null || (s = s[d]) == null ? void 0 : s.indexOf(n.id)) != null ? r : -1 : 0;
    };
  },
  createRow: (n, l) => {
    n.getCenterVisibleCells = ve(() => [n._getAllVisibleCells(), l.getState().columnPinning.left, l.getState().columnPinning.right], (r, s, d) => {
      const f = [...s ?? [], ...d ?? []];
      return r.filter((g) => !f.includes(g.column.id));
    }, xe(l.options, "debugRows")), n.getLeftVisibleCells = ve(() => [n._getAllVisibleCells(), l.getState().columnPinning.left], (r, s) => (s ?? []).map((f) => r.find((g) => g.column.id === f)).filter(Boolean).map((f) => ({
      ...f,
      position: "left"
    })), xe(l.options, "debugRows")), n.getRightVisibleCells = ve(() => [n._getAllVisibleCells(), l.getState().columnPinning.right], (r, s) => (s ?? []).map((f) => r.find((g) => g.column.id === f)).filter(Boolean).map((f) => ({
      ...f,
      position: "right"
    })), xe(l.options, "debugRows"));
  },
  createTable: (n) => {
    n.setColumnPinning = (l) => n.options.onColumnPinningChange == null ? void 0 : n.options.onColumnPinningChange(l), n.resetColumnPinning = (l) => {
      var r, s;
      return n.setColumnPinning(l ? _f() : (r = (s = n.initialState) == null ? void 0 : s.columnPinning) != null ? r : _f());
    }, n.getIsSomeColumnsPinned = (l) => {
      var r;
      const s = n.getState().columnPinning;
      if (!l) {
        var d, f;
        return !!((d = s.left) != null && d.length || (f = s.right) != null && f.length);
      }
      return !!((r = s[l]) != null && r.length);
    }, n.getLeftLeafColumns = ve(() => [n.getAllLeafColumns(), n.getState().columnPinning.left], (l, r) => (r ?? []).map((s) => l.find((d) => d.id === s)).filter(Boolean), xe(n.options, "debugColumns")), n.getRightLeafColumns = ve(() => [n.getAllLeafColumns(), n.getState().columnPinning.right], (l, r) => (r ?? []).map((s) => l.find((d) => d.id === s)).filter(Boolean), xe(n.options, "debugColumns")), n.getCenterLeafColumns = ve(() => [n.getAllLeafColumns(), n.getState().columnPinning.left, n.getState().columnPinning.right], (l, r, s) => {
      const d = [...r ?? [], ...s ?? []];
      return l.filter((f) => !d.includes(f.id));
    }, xe(n.options, "debugColumns"));
  }
};
function E_(n) {
  return n || (typeof document < "u" ? document : null);
}
const ec = {
  size: 150,
  minSize: 20,
  maxSize: Number.MAX_SAFE_INTEGER
}, Cf = () => ({
  startOffset: null,
  startSize: null,
  deltaOffset: null,
  deltaPercentage: null,
  isResizingColumn: !1,
  columnSizingStart: []
}), A_ = {
  getDefaultColumnDef: () => ec,
  getInitialState: (n) => ({
    columnSizing: {},
    columnSizingInfo: Cf(),
    ...n
  }),
  getDefaultOptions: (n) => ({
    columnResizeMode: "onEnd",
    columnResizeDirection: "ltr",
    onColumnSizingChange: fn("columnSizing", n),
    onColumnSizingInfoChange: fn("columnSizingInfo", n)
  }),
  createColumn: (n, l) => {
    n.getSize = () => {
      var r, s, d;
      const f = l.getState().columnSizing[n.id];
      return Math.min(Math.max((r = n.columnDef.minSize) != null ? r : ec.minSize, (s = f ?? n.columnDef.size) != null ? s : ec.size), (d = n.columnDef.maxSize) != null ? d : ec.maxSize);
    }, n.getStart = ve((r) => [r, fo(l, r), l.getState().columnSizing], (r, s) => s.slice(0, n.getIndex(r)).reduce((d, f) => d + f.getSize(), 0), xe(l.options, "debugColumns")), n.getAfter = ve((r) => [r, fo(l, r), l.getState().columnSizing], (r, s) => s.slice(n.getIndex(r) + 1).reduce((d, f) => d + f.getSize(), 0), xe(l.options, "debugColumns")), n.resetSize = () => {
      l.setColumnSizing((r) => {
        let {
          [n.id]: s,
          ...d
        } = r;
        return d;
      });
    }, n.getCanResize = () => {
      var r, s;
      return ((r = n.columnDef.enableResizing) != null ? r : !0) && ((s = l.options.enableColumnResizing) != null ? s : !0);
    }, n.getIsResizing = () => l.getState().columnSizingInfo.isResizingColumn === n.id;
  },
  createHeader: (n, l) => {
    n.getSize = () => {
      let r = 0;
      const s = (d) => {
        if (d.subHeaders.length)
          d.subHeaders.forEach(s);
        else {
          var f;
          r += (f = d.column.getSize()) != null ? f : 0;
        }
      };
      return s(n), r;
    }, n.getStart = () => {
      if (n.index > 0) {
        const r = n.headerGroup.headers[n.index - 1];
        return r.getStart() + r.getSize();
      }
      return 0;
    }, n.getResizeHandler = (r) => {
      const s = l.getColumn(n.column.id), d = s == null ? void 0 : s.getCanResize();
      return (f) => {
        if (!s || !d || (f.persist == null || f.persist(), jf(f) && f.touches && f.touches.length > 1))
          return;
        const g = n.getSize(), h = n ? n.getLeafHeaders().map((A) => [A.column.id, A.column.getSize()]) : [[s.id, s.getSize()]], x = jf(f) ? Math.round(f.touches[0].clientX) : f.clientX, S = {}, _ = (A, Y) => {
          typeof Y == "number" && (l.setColumnSizingInfo((U) => {
            var ee, z;
            const V = l.options.columnResizeDirection === "rtl" ? -1 : 1, B = (Y - ((ee = U == null ? void 0 : U.startOffset) != null ? ee : 0)) * V, K = Math.max(B / ((z = U == null ? void 0 : U.startSize) != null ? z : 0), -0.999999);
            return U.columnSizingStart.forEach((le) => {
              let [de, ye] = le;
              S[de] = Math.round(Math.max(ye + ye * K, 0) * 100) / 100;
            }), {
              ...U,
              deltaOffset: B,
              deltaPercentage: K
            };
          }), (l.options.columnResizeMode === "onChange" || A === "end") && l.setColumnSizing((U) => ({
            ...U,
            ...S
          })));
        }, v = (A) => _("move", A), j = (A) => {
          _("end", A), l.setColumnSizingInfo((Y) => ({
            ...Y,
            isResizingColumn: !1,
            startOffset: null,
            startSize: null,
            deltaOffset: null,
            deltaPercentage: null,
            columnSizingStart: []
          }));
        }, E = E_(r), O = {
          moveHandler: (A) => v(A.clientX),
          upHandler: (A) => {
            E == null || E.removeEventListener("mousemove", O.moveHandler), E == null || E.removeEventListener("mouseup", O.upHandler), j(A.clientX);
          }
        }, R = {
          moveHandler: (A) => (A.cancelable && (A.preventDefault(), A.stopPropagation()), v(A.touches[0].clientX), !1),
          upHandler: (A) => {
            var Y;
            E == null || E.removeEventListener("touchmove", R.moveHandler), E == null || E.removeEventListener("touchend", R.upHandler), A.cancelable && (A.preventDefault(), A.stopPropagation()), j((Y = A.touches[0]) == null ? void 0 : Y.clientX);
          }
        }, k = z_() ? {
          passive: !1
        } : !1;
        jf(f) ? (E == null || E.addEventListener("touchmove", R.moveHandler, k), E == null || E.addEventListener("touchend", R.upHandler, k)) : (E == null || E.addEventListener("mousemove", O.moveHandler, k), E == null || E.addEventListener("mouseup", O.upHandler, k)), l.setColumnSizingInfo((A) => ({
          ...A,
          startOffset: x,
          startSize: g,
          deltaOffset: 0,
          deltaPercentage: 0,
          columnSizingStart: h,
          isResizingColumn: s.id
        }));
      };
    };
  },
  createTable: (n) => {
    n.setColumnSizing = (l) => n.options.onColumnSizingChange == null ? void 0 : n.options.onColumnSizingChange(l), n.setColumnSizingInfo = (l) => n.options.onColumnSizingInfoChange == null ? void 0 : n.options.onColumnSizingInfoChange(l), n.resetColumnSizing = (l) => {
      var r;
      n.setColumnSizing(l ? {} : (r = n.initialState.columnSizing) != null ? r : {});
    }, n.resetHeaderSizeInfo = (l) => {
      var r;
      n.setColumnSizingInfo(l ? Cf() : (r = n.initialState.columnSizingInfo) != null ? r : Cf());
    }, n.getTotalSize = () => {
      var l, r;
      return (l = (r = n.getHeaderGroups()[0]) == null ? void 0 : r.headers.reduce((s, d) => s + d.getSize(), 0)) != null ? l : 0;
    }, n.getLeftTotalSize = () => {
      var l, r;
      return (l = (r = n.getLeftHeaderGroups()[0]) == null ? void 0 : r.headers.reduce((s, d) => s + d.getSize(), 0)) != null ? l : 0;
    }, n.getCenterTotalSize = () => {
      var l, r;
      return (l = (r = n.getCenterHeaderGroups()[0]) == null ? void 0 : r.headers.reduce((s, d) => s + d.getSize(), 0)) != null ? l : 0;
    }, n.getRightTotalSize = () => {
      var l, r;
      return (l = (r = n.getRightHeaderGroups()[0]) == null ? void 0 : r.headers.reduce((s, d) => s + d.getSize(), 0)) != null ? l : 0;
    };
  }
};
let tc = null;
function z_() {
  if (typeof tc == "boolean") return tc;
  let n = !1;
  try {
    const l = {
      get passive() {
        return n = !0, !1;
      }
    }, r = () => {
    };
    window.addEventListener("test", r, l), window.removeEventListener("test", r);
  } catch {
    n = !1;
  }
  return tc = n, tc;
}
function jf(n) {
  return n.type === "touchstart";
}
const T_ = {
  getInitialState: (n) => ({
    columnVisibility: {},
    ...n
  }),
  getDefaultOptions: (n) => ({
    onColumnVisibilityChange: fn("columnVisibility", n)
  }),
  createColumn: (n, l) => {
    n.toggleVisibility = (r) => {
      n.getCanHide() && l.setColumnVisibility((s) => ({
        ...s,
        [n.id]: r ?? !n.getIsVisible()
      }));
    }, n.getIsVisible = () => {
      var r, s;
      const d = n.columns;
      return (r = d.length ? d.some((f) => f.getIsVisible()) : (s = l.getState().columnVisibility) == null ? void 0 : s[n.id]) != null ? r : !0;
    }, n.getCanHide = () => {
      var r, s;
      return ((r = n.columnDef.enableHiding) != null ? r : !0) && ((s = l.options.enableHiding) != null ? s : !0);
    }, n.getToggleVisibilityHandler = () => (r) => {
      n.toggleVisibility == null || n.toggleVisibility(r.target.checked);
    };
  },
  createRow: (n, l) => {
    n._getAllVisibleCells = ve(() => [n.getAllCells(), l.getState().columnVisibility], (r) => r.filter((s) => s.column.getIsVisible()), xe(l.options, "debugRows")), n.getVisibleCells = ve(() => [n.getLeftVisibleCells(), n.getCenterVisibleCells(), n.getRightVisibleCells()], (r, s, d) => [...r, ...s, ...d], xe(l.options, "debugRows"));
  },
  createTable: (n) => {
    const l = (r, s) => ve(() => [s(), s().filter((d) => d.getIsVisible()).map((d) => d.id).join("_")], (d) => d.filter((f) => f.getIsVisible == null ? void 0 : f.getIsVisible()), xe(n.options, "debugColumns"));
    n.getVisibleFlatColumns = l("getVisibleFlatColumns", () => n.getAllFlatColumns()), n.getVisibleLeafColumns = l("getVisibleLeafColumns", () => n.getAllLeafColumns()), n.getLeftVisibleLeafColumns = l("getLeftVisibleLeafColumns", () => n.getLeftLeafColumns()), n.getRightVisibleLeafColumns = l("getRightVisibleLeafColumns", () => n.getRightLeafColumns()), n.getCenterVisibleLeafColumns = l("getCenterVisibleLeafColumns", () => n.getCenterLeafColumns()), n.setColumnVisibility = (r) => n.options.onColumnVisibilityChange == null ? void 0 : n.options.onColumnVisibilityChange(r), n.resetColumnVisibility = (r) => {
      var s;
      n.setColumnVisibility(r ? {} : (s = n.initialState.columnVisibility) != null ? s : {});
    }, n.toggleAllColumnsVisible = (r) => {
      var s;
      r = (s = r) != null ? s : !n.getIsAllColumnsVisible(), n.setColumnVisibility(n.getAllLeafColumns().reduce((d, f) => ({
        ...d,
        [f.id]: r || !(f.getCanHide != null && f.getCanHide())
      }), {}));
    }, n.getIsAllColumnsVisible = () => !n.getAllLeafColumns().some((r) => !(r.getIsVisible != null && r.getIsVisible())), n.getIsSomeColumnsVisible = () => n.getAllLeafColumns().some((r) => r.getIsVisible == null ? void 0 : r.getIsVisible()), n.getToggleAllColumnsVisibilityHandler = () => (r) => {
      var s;
      n.toggleAllColumnsVisible((s = r.target) == null ? void 0 : s.checked);
    };
  }
};
function fo(n, l) {
  return l ? l === "center" ? n.getCenterVisibleLeafColumns() : l === "left" ? n.getLeftVisibleLeafColumns() : n.getRightVisibleLeafColumns() : n.getVisibleLeafColumns();
}
const N_ = {
  createTable: (n) => {
    n._getGlobalFacetedRowModel = n.options.getFacetedRowModel && n.options.getFacetedRowModel(n, "__global__"), n.getGlobalFacetedRowModel = () => n.options.manualFiltering || !n._getGlobalFacetedRowModel ? n.getPreFilteredRowModel() : n._getGlobalFacetedRowModel(), n._getGlobalFacetedUniqueValues = n.options.getFacetedUniqueValues && n.options.getFacetedUniqueValues(n, "__global__"), n.getGlobalFacetedUniqueValues = () => n._getGlobalFacetedUniqueValues ? n._getGlobalFacetedUniqueValues() : /* @__PURE__ */ new Map(), n._getGlobalFacetedMinMaxValues = n.options.getFacetedMinMaxValues && n.options.getFacetedMinMaxValues(n, "__global__"), n.getGlobalFacetedMinMaxValues = () => {
      if (n._getGlobalFacetedMinMaxValues)
        return n._getGlobalFacetedMinMaxValues();
    };
  }
}, D_ = {
  getInitialState: (n) => ({
    globalFilter: void 0,
    ...n
  }),
  getDefaultOptions: (n) => ({
    onGlobalFilterChange: fn("globalFilter", n),
    globalFilterFn: "auto",
    getColumnCanGlobalFilter: (l) => {
      var r;
      const s = (r = n.getCoreRowModel().flatRows[0]) == null || (r = r._getAllCellsByColumnId()[l.id]) == null ? void 0 : r.getValue();
      return typeof s == "string" || typeof s == "number";
    }
  }),
  createColumn: (n, l) => {
    n.getCanGlobalFilter = () => {
      var r, s, d, f;
      return ((r = n.columnDef.enableGlobalFilter) != null ? r : !0) && ((s = l.options.enableGlobalFilter) != null ? s : !0) && ((d = l.options.enableFilters) != null ? d : !0) && ((f = l.options.getColumnCanGlobalFilter == null ? void 0 : l.options.getColumnCanGlobalFilter(n)) != null ? f : !0) && !!n.accessorFn;
    };
  },
  createTable: (n) => {
    n.getGlobalAutoFilterFn = () => Si.includesString, n.getGlobalFilterFn = () => {
      var l, r;
      const {
        globalFilterFn: s
      } = n.options;
      return Ec(s) ? s : s === "auto" ? n.getGlobalAutoFilterFn() : (l = (r = n.options.filterFns) == null ? void 0 : r[s]) != null ? l : Si[s];
    }, n.setGlobalFilter = (l) => {
      n.options.onGlobalFilterChange == null || n.options.onGlobalFilterChange(l);
    }, n.resetGlobalFilter = (l) => {
      n.setGlobalFilter(l ? void 0 : n.initialState.globalFilter);
    };
  }
}, O_ = {
  getInitialState: (n) => ({
    expanded: {},
    ...n
  }),
  getDefaultOptions: (n) => ({
    onExpandedChange: fn("expanded", n),
    paginateExpandedRows: !0
  }),
  createTable: (n) => {
    let l = !1, r = !1;
    n._autoResetExpanded = () => {
      var s, d;
      if (!l) {
        n._queue(() => {
          l = !0;
        });
        return;
      }
      if ((s = (d = n.options.autoResetAll) != null ? d : n.options.autoResetExpanded) != null ? s : !n.options.manualExpanding) {
        if (r) return;
        r = !0, n._queue(() => {
          n.resetExpanded(), r = !1;
        });
      }
    }, n.setExpanded = (s) => n.options.onExpandedChange == null ? void 0 : n.options.onExpandedChange(s), n.toggleAllRowsExpanded = (s) => {
      s ?? !n.getIsAllRowsExpanded() ? n.setExpanded(!0) : n.setExpanded({});
    }, n.resetExpanded = (s) => {
      var d, f;
      n.setExpanded(s ? {} : (d = (f = n.initialState) == null ? void 0 : f.expanded) != null ? d : {});
    }, n.getCanSomeRowsExpand = () => n.getPrePaginationRowModel().flatRows.some((s) => s.getCanExpand()), n.getToggleAllRowsExpandedHandler = () => (s) => {
      s.persist == null || s.persist(), n.toggleAllRowsExpanded();
    }, n.getIsSomeRowsExpanded = () => {
      const s = n.getState().expanded;
      return s === !0 || Object.values(s).some(Boolean);
    }, n.getIsAllRowsExpanded = () => {
      const s = n.getState().expanded;
      return typeof s == "boolean" ? s === !0 : !(!Object.keys(s).length || n.getRowModel().flatRows.some((d) => !d.getIsExpanded()));
    }, n.getExpandedDepth = () => {
      let s = 0;
      return (n.getState().expanded === !0 ? Object.keys(n.getRowModel().rowsById) : Object.keys(n.getState().expanded)).forEach((f) => {
        const g = f.split(".");
        s = Math.max(s, g.length);
      }), s;
    }, n.getPreExpandedRowModel = () => n.getSortedRowModel(), n.getExpandedRowModel = () => (!n._getExpandedRowModel && n.options.getExpandedRowModel && (n._getExpandedRowModel = n.options.getExpandedRowModel(n)), n.options.manualExpanding || !n._getExpandedRowModel ? n.getPreExpandedRowModel() : n._getExpandedRowModel());
  },
  createRow: (n, l) => {
    n.toggleExpanded = (r) => {
      l.setExpanded((s) => {
        var d;
        const f = s === !0 ? !0 : !!(s != null && s[n.id]);
        let g = {};
        if (s === !0 ? Object.keys(l.getRowModel().rowsById).forEach((h) => {
          g[h] = !0;
        }) : g = s, r = (d = r) != null ? d : !f, !f && r)
          return {
            ...g,
            [n.id]: !0
          };
        if (f && !r) {
          const {
            [n.id]: h,
            ...x
          } = g;
          return x;
        }
        return s;
      });
    }, n.getIsExpanded = () => {
      var r;
      const s = l.getState().expanded;
      return !!((r = l.options.getIsRowExpanded == null ? void 0 : l.options.getIsRowExpanded(n)) != null ? r : s === !0 || s != null && s[n.id]);
    }, n.getCanExpand = () => {
      var r, s, d;
      return (r = l.options.getRowCanExpand == null ? void 0 : l.options.getRowCanExpand(n)) != null ? r : ((s = l.options.enableExpanding) != null ? s : !0) && !!((d = n.subRows) != null && d.length);
    }, n.getIsAllParentsExpanded = () => {
      let r = !0, s = n;
      for (; r && s.parentId; )
        s = l.getRow(s.parentId, !0), r = s.getIsExpanded();
      return r;
    }, n.getToggleExpandedHandler = () => {
      const r = n.getCanExpand();
      return () => {
        r && n.toggleExpanded();
      };
    };
  }
}, Kf = 0, $f = 10, wf = () => ({
  pageIndex: Kf,
  pageSize: $f
}), M_ = {
  getInitialState: (n) => ({
    ...n,
    pagination: {
      ...wf(),
      ...n == null ? void 0 : n.pagination
    }
  }),
  getDefaultOptions: (n) => ({
    onPaginationChange: fn("pagination", n)
  }),
  createTable: (n) => {
    let l = !1, r = !1;
    n._autoResetPageIndex = () => {
      var s, d;
      if (!l) {
        n._queue(() => {
          l = !0;
        });
        return;
      }
      if ((s = (d = n.options.autoResetAll) != null ? d : n.options.autoResetPageIndex) != null ? s : !n.options.manualPagination) {
        if (r) return;
        r = !0, n._queue(() => {
          n.resetPageIndex(), r = !1;
        });
      }
    }, n.setPagination = (s) => {
      const d = (f) => ra(s, f);
      return n.options.onPaginationChange == null ? void 0 : n.options.onPaginationChange(d);
    }, n.resetPagination = (s) => {
      var d;
      n.setPagination(s ? wf() : (d = n.initialState.pagination) != null ? d : wf());
    }, n.setPageIndex = (s) => {
      n.setPagination((d) => {
        let f = ra(s, d.pageIndex);
        const g = typeof n.options.pageCount > "u" || n.options.pageCount === -1 ? Number.MAX_SAFE_INTEGER : n.options.pageCount - 1;
        return f = Math.max(0, Math.min(f, g)), {
          ...d,
          pageIndex: f
        };
      });
    }, n.resetPageIndex = (s) => {
      var d, f;
      n.setPageIndex(s ? Kf : (d = (f = n.initialState) == null || (f = f.pagination) == null ? void 0 : f.pageIndex) != null ? d : Kf);
    }, n.resetPageSize = (s) => {
      var d, f;
      n.setPageSize(s ? $f : (d = (f = n.initialState) == null || (f = f.pagination) == null ? void 0 : f.pageSize) != null ? d : $f);
    }, n.setPageSize = (s) => {
      n.setPagination((d) => {
        const f = Math.max(1, ra(s, d.pageSize)), g = d.pageSize * d.pageIndex, h = Math.floor(g / f);
        return {
          ...d,
          pageIndex: h,
          pageSize: f
        };
      });
    }, n.setPageCount = (s) => n.setPagination((d) => {
      var f;
      let g = ra(s, (f = n.options.pageCount) != null ? f : -1);
      return typeof g == "number" && (g = Math.max(-1, g)), {
        ...d,
        pageCount: g
      };
    }), n.getPageOptions = ve(() => [n.getPageCount()], (s) => {
      let d = [];
      return s && s > 0 && (d = [...new Array(s)].fill(null).map((f, g) => g)), d;
    }, xe(n.options, "debugTable")), n.getCanPreviousPage = () => n.getState().pagination.pageIndex > 0, n.getCanNextPage = () => {
      const {
        pageIndex: s
      } = n.getState().pagination, d = n.getPageCount();
      return d === -1 ? !0 : d === 0 ? !1 : s < d - 1;
    }, n.previousPage = () => n.setPageIndex((s) => s - 1), n.nextPage = () => n.setPageIndex((s) => s + 1), n.firstPage = () => n.setPageIndex(0), n.lastPage = () => n.setPageIndex(n.getPageCount() - 1), n.getPrePaginationRowModel = () => n.getExpandedRowModel(), n.getPaginationRowModel = () => (!n._getPaginationRowModel && n.options.getPaginationRowModel && (n._getPaginationRowModel = n.options.getPaginationRowModel(n)), n.options.manualPagination || !n._getPaginationRowModel ? n.getPrePaginationRowModel() : n._getPaginationRowModel()), n.getPageCount = () => {
      var s;
      return (s = n.options.pageCount) != null ? s : Math.ceil(n.getRowCount() / n.getState().pagination.pageSize);
    }, n.getRowCount = () => {
      var s;
      return (s = n.options.rowCount) != null ? s : n.getPrePaginationRowModel().rows.length;
    };
  }
}, Rf = () => ({
  top: [],
  bottom: []
}), k_ = {
  getInitialState: (n) => ({
    rowPinning: Rf(),
    ...n
  }),
  getDefaultOptions: (n) => ({
    onRowPinningChange: fn("rowPinning", n)
  }),
  createRow: (n, l) => {
    n.pin = (r, s, d) => {
      const f = s ? n.getLeafRows().map((x) => {
        let {
          id: S
        } = x;
        return S;
      }) : [], g = d ? n.getParentRows().map((x) => {
        let {
          id: S
        } = x;
        return S;
      }) : [], h = /* @__PURE__ */ new Set([...g, n.id, ...f]);
      l.setRowPinning((x) => {
        var S, _;
        if (r === "bottom") {
          var v, j;
          return {
            top: ((v = x == null ? void 0 : x.top) != null ? v : []).filter((R) => !(h != null && h.has(R))),
            bottom: [...((j = x == null ? void 0 : x.bottom) != null ? j : []).filter((R) => !(h != null && h.has(R))), ...Array.from(h)]
          };
        }
        if (r === "top") {
          var E, O;
          return {
            top: [...((E = x == null ? void 0 : x.top) != null ? E : []).filter((R) => !(h != null && h.has(R))), ...Array.from(h)],
            bottom: ((O = x == null ? void 0 : x.bottom) != null ? O : []).filter((R) => !(h != null && h.has(R)))
          };
        }
        return {
          top: ((S = x == null ? void 0 : x.top) != null ? S : []).filter((R) => !(h != null && h.has(R))),
          bottom: ((_ = x == null ? void 0 : x.bottom) != null ? _ : []).filter((R) => !(h != null && h.has(R)))
        };
      });
    }, n.getCanPin = () => {
      var r;
      const {
        enableRowPinning: s,
        enablePinning: d
      } = l.options;
      return typeof s == "function" ? s(n) : (r = s ?? d) != null ? r : !0;
    }, n.getIsPinned = () => {
      const r = [n.id], {
        top: s,
        bottom: d
      } = l.getState().rowPinning, f = r.some((h) => s == null ? void 0 : s.includes(h)), g = r.some((h) => d == null ? void 0 : d.includes(h));
      return f ? "top" : g ? "bottom" : !1;
    }, n.getPinnedIndex = () => {
      var r, s;
      const d = n.getIsPinned();
      if (!d) return -1;
      const f = (r = d === "top" ? l.getTopRows() : l.getBottomRows()) == null ? void 0 : r.map((g) => {
        let {
          id: h
        } = g;
        return h;
      });
      return (s = f == null ? void 0 : f.indexOf(n.id)) != null ? s : -1;
    };
  },
  createTable: (n) => {
    n.setRowPinning = (l) => n.options.onRowPinningChange == null ? void 0 : n.options.onRowPinningChange(l), n.resetRowPinning = (l) => {
      var r, s;
      return n.setRowPinning(l ? Rf() : (r = (s = n.initialState) == null ? void 0 : s.rowPinning) != null ? r : Rf());
    }, n.getIsSomeRowsPinned = (l) => {
      var r;
      const s = n.getState().rowPinning;
      if (!l) {
        var d, f;
        return !!((d = s.top) != null && d.length || (f = s.bottom) != null && f.length);
      }
      return !!((r = s[l]) != null && r.length);
    }, n._getPinnedRows = (l, r, s) => {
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
        (r ?? []).map((g) => l.find((h) => h.id === g))
      )).filter(Boolean).map((g) => ({
        ...g,
        position: s
      }));
    }, n.getTopRows = ve(() => [n.getRowModel().rows, n.getState().rowPinning.top], (l, r) => n._getPinnedRows(l, r, "top"), xe(n.options, "debugRows")), n.getBottomRows = ve(() => [n.getRowModel().rows, n.getState().rowPinning.bottom], (l, r) => n._getPinnedRows(l, r, "bottom"), xe(n.options, "debugRows")), n.getCenterRows = ve(() => [n.getRowModel().rows, n.getState().rowPinning.top, n.getState().rowPinning.bottom], (l, r, s) => {
      const d = /* @__PURE__ */ new Set([...r ?? [], ...s ?? []]);
      return l.filter((f) => !d.has(f.id));
    }, xe(n.options, "debugRows"));
  }
}, H_ = {
  getInitialState: (n) => ({
    rowSelection: {},
    ...n
  }),
  getDefaultOptions: (n) => ({
    onRowSelectionChange: fn("rowSelection", n),
    enableRowSelection: !0,
    enableMultiRowSelection: !0,
    enableSubRowSelection: !0
    // enableGroupingRowSelection: false,
    // isAdditiveSelectEvent: (e: unknown) => !!e.metaKey,
    // isInclusiveSelectEvent: (e: unknown) => !!e.shiftKey,
  }),
  createTable: (n) => {
    n.setRowSelection = (l) => n.options.onRowSelectionChange == null ? void 0 : n.options.onRowSelectionChange(l), n.resetRowSelection = (l) => {
      var r;
      return n.setRowSelection(l ? {} : (r = n.initialState.rowSelection) != null ? r : {});
    }, n.toggleAllRowsSelected = (l) => {
      n.setRowSelection((r) => {
        l = typeof l < "u" ? l : !n.getIsAllRowsSelected();
        const s = {
          ...r
        }, d = n.getPreGroupedRowModel().flatRows;
        return l ? d.forEach((f) => {
          f.getCanSelect() && (s[f.id] = !0);
        }) : d.forEach((f) => {
          delete s[f.id];
        }), s;
      });
    }, n.toggleAllPageRowsSelected = (l) => n.setRowSelection((r) => {
      const s = typeof l < "u" ? l : !n.getIsAllPageRowsSelected(), d = {
        ...r
      };
      return n.getRowModel().rows.forEach((f) => {
        Yf(d, f.id, s, !0, n);
      }), d;
    }), n.getPreSelectedRowModel = () => n.getCoreRowModel(), n.getSelectedRowModel = ve(() => [n.getState().rowSelection, n.getCoreRowModel()], (l, r) => Object.keys(l).length ? Ef(n, r) : {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, xe(n.options, "debugTable")), n.getFilteredSelectedRowModel = ve(() => [n.getState().rowSelection, n.getFilteredRowModel()], (l, r) => Object.keys(l).length ? Ef(n, r) : {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, xe(n.options, "debugTable")), n.getGroupedSelectedRowModel = ve(() => [n.getState().rowSelection, n.getSortedRowModel()], (l, r) => Object.keys(l).length ? Ef(n, r) : {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, xe(n.options, "debugTable")), n.getIsAllRowsSelected = () => {
      const l = n.getFilteredRowModel().flatRows, {
        rowSelection: r
      } = n.getState();
      let s = !!(l.length && Object.keys(r).length);
      return s && l.some((d) => d.getCanSelect() && !r[d.id]) && (s = !1), s;
    }, n.getIsAllPageRowsSelected = () => {
      const l = n.getPaginationRowModel().flatRows.filter((d) => d.getCanSelect()), {
        rowSelection: r
      } = n.getState();
      let s = !!l.length;
      return s && l.some((d) => !r[d.id]) && (s = !1), s;
    }, n.getIsSomeRowsSelected = () => {
      var l;
      const r = Object.keys((l = n.getState().rowSelection) != null ? l : {}).length;
      return r > 0 && r < n.getFilteredRowModel().flatRows.length;
    }, n.getIsSomePageRowsSelected = () => {
      const l = n.getPaginationRowModel().flatRows;
      return n.getIsAllPageRowsSelected() ? !1 : l.filter((r) => r.getCanSelect()).some((r) => r.getIsSelected() || r.getIsSomeSelected());
    }, n.getToggleAllRowsSelectedHandler = () => (l) => {
      n.toggleAllRowsSelected(l.target.checked);
    }, n.getToggleAllPageRowsSelectedHandler = () => (l) => {
      n.toggleAllPageRowsSelected(l.target.checked);
    };
  },
  createRow: (n, l) => {
    n.toggleSelected = (r, s) => {
      const d = n.getIsSelected();
      l.setRowSelection((f) => {
        var g;
        if (r = typeof r < "u" ? r : !d, n.getCanSelect() && d === r)
          return f;
        const h = {
          ...f
        };
        return Yf(h, n.id, r, (g = s == null ? void 0 : s.selectChildren) != null ? g : !0, l), h;
      });
    }, n.getIsSelected = () => {
      const {
        rowSelection: r
      } = l.getState();
      return Cp(n, r);
    }, n.getIsSomeSelected = () => {
      const {
        rowSelection: r
      } = l.getState();
      return Pf(n, r) === "some";
    }, n.getIsAllSubRowsSelected = () => {
      const {
        rowSelection: r
      } = l.getState();
      return Pf(n, r) === "all";
    }, n.getCanSelect = () => {
      var r;
      return typeof l.options.enableRowSelection == "function" ? l.options.enableRowSelection(n) : (r = l.options.enableRowSelection) != null ? r : !0;
    }, n.getCanSelectSubRows = () => {
      var r;
      return typeof l.options.enableSubRowSelection == "function" ? l.options.enableSubRowSelection(n) : (r = l.options.enableSubRowSelection) != null ? r : !0;
    }, n.getCanMultiSelect = () => {
      var r;
      return typeof l.options.enableMultiRowSelection == "function" ? l.options.enableMultiRowSelection(n) : (r = l.options.enableMultiRowSelection) != null ? r : !0;
    }, n.getToggleSelectedHandler = () => {
      const r = n.getCanSelect();
      return (s) => {
        var d;
        r && n.toggleSelected((d = s.target) == null ? void 0 : d.checked);
      };
    };
  }
}, Yf = (n, l, r, s, d) => {
  var f;
  const g = d.getRow(l, !0);
  r ? (g.getCanMultiSelect() || Object.keys(n).forEach((h) => delete n[h]), g.getCanSelect() && (n[l] = !0)) : delete n[l], s && (f = g.subRows) != null && f.length && g.getCanSelectSubRows() && g.subRows.forEach((h) => Yf(n, h.id, r, s, d));
};
function Ef(n, l) {
  const r = n.getState().rowSelection, s = [], d = {}, f = function(g, h) {
    return g.map((x) => {
      var S;
      const _ = Cp(x, r);
      if (_ && (s.push(x), d[x.id] = x), (S = x.subRows) != null && S.length && (x = {
        ...x,
        subRows: f(x.subRows)
      }), _)
        return x;
    }).filter(Boolean);
  };
  return {
    rows: f(l.rows),
    flatRows: s,
    rowsById: d
  };
}
function Cp(n, l) {
  var r;
  return (r = l[n.id]) != null ? r : !1;
}
function Pf(n, l, r) {
  var s;
  if (!((s = n.subRows) != null && s.length)) return !1;
  let d = !0, f = !1;
  return n.subRows.forEach((g) => {
    if (!(f && !d) && (g.getCanSelect() && (Cp(g, l) ? f = !0 : d = !1), g.subRows && g.subRows.length)) {
      const h = Pf(g, l);
      h === "all" ? f = !0 : (h === "some" && (f = !0), d = !1);
    }
  }), d ? "all" : f ? "some" : !1;
}
const Xf = /([0-9]+)/gm, U_ = (n, l, r) => Sx(ca(n.getValue(r)).toLowerCase(), ca(l.getValue(r)).toLowerCase()), L_ = (n, l, r) => Sx(ca(n.getValue(r)), ca(l.getValue(r))), I_ = (n, l, r) => jp(ca(n.getValue(r)).toLowerCase(), ca(l.getValue(r)).toLowerCase()), B_ = (n, l, r) => jp(ca(n.getValue(r)), ca(l.getValue(r))), V_ = (n, l, r) => {
  const s = n.getValue(r), d = l.getValue(r);
  return s > d ? 1 : s < d ? -1 : 0;
}, q_ = (n, l, r) => jp(n.getValue(r), l.getValue(r));
function jp(n, l) {
  return n === l ? 0 : n > l ? 1 : -1;
}
function ca(n) {
  return typeof n == "number" ? isNaN(n) || n === 1 / 0 || n === -1 / 0 ? "" : String(n) : typeof n == "string" ? n : "";
}
function Sx(n, l) {
  const r = n.split(Xf).filter(Boolean), s = l.split(Xf).filter(Boolean);
  for (; r.length && s.length; ) {
    const d = r.shift(), f = s.shift(), g = parseInt(d, 10), h = parseInt(f, 10), x = [g, h].sort();
    if (isNaN(x[0])) {
      if (d > f)
        return 1;
      if (f > d)
        return -1;
      continue;
    }
    if (isNaN(x[1]))
      return isNaN(g) ? -1 : 1;
    if (g > h)
      return 1;
    if (h > g)
      return -1;
  }
  return r.length - s.length;
}
const io = {
  alphanumeric: U_,
  alphanumericCaseSensitive: L_,
  text: I_,
  textCaseSensitive: B_,
  datetime: V_,
  basic: q_
}, G_ = {
  getInitialState: (n) => ({
    sorting: [],
    ...n
  }),
  getDefaultColumnDef: () => ({
    sortingFn: "auto",
    sortUndefined: 1
  }),
  getDefaultOptions: (n) => ({
    onSortingChange: fn("sorting", n),
    isMultiSortEvent: (l) => l.shiftKey
  }),
  createColumn: (n, l) => {
    n.getAutoSortingFn = () => {
      const r = l.getFilteredRowModel().flatRows.slice(10);
      let s = !1;
      for (const d of r) {
        const f = d == null ? void 0 : d.getValue(n.id);
        if (Object.prototype.toString.call(f) === "[object Date]")
          return io.datetime;
        if (typeof f == "string" && (s = !0, f.split(Xf).length > 1))
          return io.alphanumeric;
      }
      return s ? io.text : io.basic;
    }, n.getAutoSortDir = () => {
      const r = l.getFilteredRowModel().flatRows[0];
      return typeof (r == null ? void 0 : r.getValue(n.id)) == "string" ? "asc" : "desc";
    }, n.getSortingFn = () => {
      var r, s;
      if (!n)
        throw new Error();
      return Ec(n.columnDef.sortingFn) ? n.columnDef.sortingFn : n.columnDef.sortingFn === "auto" ? n.getAutoSortingFn() : (r = (s = l.options.sortingFns) == null ? void 0 : s[n.columnDef.sortingFn]) != null ? r : io[n.columnDef.sortingFn];
    }, n.toggleSorting = (r, s) => {
      const d = n.getNextSortingOrder(), f = typeof r < "u" && r !== null;
      l.setSorting((g) => {
        const h = g == null ? void 0 : g.find((E) => E.id === n.id), x = g == null ? void 0 : g.findIndex((E) => E.id === n.id);
        let S = [], _, v = f ? r : d === "desc";
        if (g != null && g.length && n.getCanMultiSort() && s ? h ? _ = "toggle" : _ = "add" : g != null && g.length && x !== g.length - 1 ? _ = "replace" : h ? _ = "toggle" : _ = "replace", _ === "toggle" && (f || d || (_ = "remove")), _ === "add") {
          var j;
          S = [...g, {
            id: n.id,
            desc: v
          }], S.splice(0, S.length - ((j = l.options.maxMultiSortColCount) != null ? j : Number.MAX_SAFE_INTEGER));
        } else _ === "toggle" ? S = g.map((E) => E.id === n.id ? {
          ...E,
          desc: v
        } : E) : _ === "remove" ? S = g.filter((E) => E.id !== n.id) : S = [{
          id: n.id,
          desc: v
        }];
        return S;
      });
    }, n.getFirstSortDir = () => {
      var r, s;
      return ((r = (s = n.columnDef.sortDescFirst) != null ? s : l.options.sortDescFirst) != null ? r : n.getAutoSortDir() === "desc") ? "desc" : "asc";
    }, n.getNextSortingOrder = (r) => {
      var s, d;
      const f = n.getFirstSortDir(), g = n.getIsSorted();
      return g ? g !== f && ((s = l.options.enableSortingRemoval) == null || s) && // If enableSortRemove, enable in general
      (!(r && (d = l.options.enableMultiRemove) != null) || d) ? !1 : g === "desc" ? "asc" : "desc" : f;
    }, n.getCanSort = () => {
      var r, s;
      return ((r = n.columnDef.enableSorting) != null ? r : !0) && ((s = l.options.enableSorting) != null ? s : !0) && !!n.accessorFn;
    }, n.getCanMultiSort = () => {
      var r, s;
      return (r = (s = n.columnDef.enableMultiSort) != null ? s : l.options.enableMultiSort) != null ? r : !!n.accessorFn;
    }, n.getIsSorted = () => {
      var r;
      const s = (r = l.getState().sorting) == null ? void 0 : r.find((d) => d.id === n.id);
      return s ? s.desc ? "desc" : "asc" : !1;
    }, n.getSortIndex = () => {
      var r, s;
      return (r = (s = l.getState().sorting) == null ? void 0 : s.findIndex((d) => d.id === n.id)) != null ? r : -1;
    }, n.clearSorting = () => {
      l.setSorting((r) => r != null && r.length ? r.filter((s) => s.id !== n.id) : []);
    }, n.getToggleSortingHandler = () => {
      const r = n.getCanSort();
      return (s) => {
        r && (s.persist == null || s.persist(), n.toggleSorting == null || n.toggleSorting(void 0, n.getCanMultiSort() ? l.options.isMultiSortEvent == null ? void 0 : l.options.isMultiSortEvent(s) : !1));
      };
    };
  },
  createTable: (n) => {
    n.setSorting = (l) => n.options.onSortingChange == null ? void 0 : n.options.onSortingChange(l), n.resetSorting = (l) => {
      var r, s;
      n.setSorting(l ? [] : (r = (s = n.initialState) == null ? void 0 : s.sorting) != null ? r : []);
    }, n.getPreSortedRowModel = () => n.getGroupedRowModel(), n.getSortedRowModel = () => (!n._getSortedRowModel && n.options.getSortedRowModel && (n._getSortedRowModel = n.options.getSortedRowModel(n)), n.options.manualSorting || !n._getSortedRowModel ? n.getPreSortedRowModel() : n._getSortedRowModel());
  }
}, F_ = [
  u_,
  T_,
  w_,
  R_,
  f_,
  p_,
  N_,
  //depends on ColumnFaceting
  D_,
  //depends on ColumnFiltering
  G_,
  C_,
  //depends on RowSorting
  O_,
  M_,
  k_,
  H_,
  A_
];
function K_(n) {
  var l, r;
  const s = [...F_, ...(l = n._features) != null ? l : []];
  let d = {
    _features: s
  };
  const f = d._features.reduce((j, E) => Object.assign(j, E.getDefaultOptions == null ? void 0 : E.getDefaultOptions(d)), {}), g = (j) => d.options.mergeOptions ? d.options.mergeOptions(f, j) : {
    ...f,
    ...j
  };
  let x = {
    ...{},
    ...(r = n.initialState) != null ? r : {}
  };
  d._features.forEach((j) => {
    var E;
    x = (E = j.getInitialState == null ? void 0 : j.getInitialState(x)) != null ? E : x;
  });
  const S = [];
  let _ = !1;
  const v = {
    _features: s,
    options: {
      ...f,
      ...n
    },
    initialState: x,
    _queue: (j) => {
      S.push(j), _ || (_ = !0, Promise.resolve().then(() => {
        for (; S.length; )
          S.shift()();
        _ = !1;
      }).catch((E) => setTimeout(() => {
        throw E;
      })));
    },
    reset: () => {
      d.setState(d.initialState);
    },
    setOptions: (j) => {
      const E = ra(j, d.options);
      d.options = g(E);
    },
    getState: () => d.options.state,
    setState: (j) => {
      d.options.onStateChange == null || d.options.onStateChange(j);
    },
    _getRowId: (j, E, O) => {
      var R;
      return (R = d.options.getRowId == null ? void 0 : d.options.getRowId(j, E, O)) != null ? R : `${O ? [O.id, E].join(".") : E}`;
    },
    getCoreRowModel: () => (d._getCoreRowModel || (d._getCoreRowModel = d.options.getCoreRowModel(d)), d._getCoreRowModel()),
    // The final calls start at the bottom of the model,
    // expanded rows, which then work their way up
    getRowModel: () => d.getPaginationRowModel(),
    //in next version, we should just pass in the row model as the optional 2nd arg
    getRow: (j, E) => {
      let O = (E ? d.getPrePaginationRowModel() : d.getRowModel()).rowsById[j];
      if (!O && (O = d.getCoreRowModel().rowsById[j], !O))
        throw new Error();
      return O;
    },
    _getDefaultColumnDef: ve(() => [d.options.defaultColumn], (j) => {
      var E;
      return j = (E = j) != null ? E : {}, {
        header: (O) => {
          const R = O.header.column.columnDef;
          return R.accessorKey ? R.accessorKey : R.accessorFn ? R.id : null;
        },
        // footer: props => props.header.column.id,
        cell: (O) => {
          var R, k;
          return (R = (k = O.renderValue()) == null || k.toString == null ? void 0 : k.toString()) != null ? R : null;
        },
        ...d._features.reduce((O, R) => Object.assign(O, R.getDefaultColumnDef == null ? void 0 : R.getDefaultColumnDef()), {}),
        ...j
      };
    }, xe(n, "debugColumns")),
    _getColumnDefs: () => d.options.columns,
    getAllColumns: ve(() => [d._getColumnDefs()], (j) => {
      const E = function(O, R, k) {
        return k === void 0 && (k = 0), O.map((A) => {
          const Y = c_(d, A, k, R), U = A;
          return Y.columns = U.columns ? E(U.columns, Y, k + 1) : [], Y;
        });
      };
      return E(j);
    }, xe(n, "debugColumns")),
    getAllFlatColumns: ve(() => [d.getAllColumns()], (j) => j.flatMap((E) => E.getFlatColumns()), xe(n, "debugColumns")),
    _getAllFlatColumnsById: ve(() => [d.getAllFlatColumns()], (j) => j.reduce((E, O) => (E[O.id] = O, E), {}), xe(n, "debugColumns")),
    getAllLeafColumns: ve(() => [d.getAllColumns(), d._getOrderColumnsFn()], (j, E) => {
      let O = j.flatMap((R) => R.getLeafColumns());
      return E(O);
    }, xe(n, "debugColumns")),
    getColumn: (j) => d._getAllFlatColumnsById()[j]
  };
  Object.assign(d, v);
  for (let j = 0; j < d._features.length; j++) {
    const E = d._features[j];
    E == null || E.createTable == null || E.createTable(d);
  }
  return d;
}
function yo() {
  return (n) => ve(() => [n.options.data], (l) => {
    const r = {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, s = function(d, f, g) {
      f === void 0 && (f = 0);
      const h = [];
      for (let S = 0; S < d.length; S++) {
        const _ = d_(n, n._getRowId(d[S], S, g), d[S], S, f, void 0, g == null ? void 0 : g.id);
        if (r.flatRows.push(_), r.rowsById[_.id] = _, h.push(_), n.options.getSubRows) {
          var x;
          _.originalSubRows = n.options.getSubRows(d[S], S), (x = _.originalSubRows) != null && x.length && (_.subRows = s(_.originalSubRows, f + 1, _));
        }
      }
      return h;
    };
    return r.rows = s(l), r;
  }, xe(n.options, "debugTable", "getRowModel", () => n._autoResetPageIndex()));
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
function ai(n, l) {
  return n ? $_(n) ? /* @__PURE__ */ y.createElement(n, l) : n : null;
}
function $_(n) {
  return Y_(n) || typeof n == "function" || P_(n);
}
function Y_(n) {
  return typeof n == "function" && (() => {
    const l = Object.getPrototypeOf(n);
    return l.prototype && l.prototype.isReactComponent;
  })();
}
function P_(n) {
  return typeof n == "object" && typeof n.$$typeof == "symbol" && ["react.memo", "react.forward_ref"].includes(n.$$typeof.description);
}
function vo(n) {
  const l = {
    state: {},
    // Dummy state
    onStateChange: () => {
    },
    // noop
    renderFallbackValue: null,
    ...n
  }, [r] = y.useState(() => ({
    current: K_(l)
  })), [s, d] = y.useState(() => r.current.initialState);
  return r.current.setOptions((f) => ({
    ...f,
    ...n,
    state: {
      ...s,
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
const X_ = (n) => n.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(), _x = (...n) => n.filter((l, r, s) => !!l && l.trim() !== "" && s.indexOf(l) === r).join(" ").trim();
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
var Z_ = {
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
const Q_ = y.forwardRef(
  ({
    color: n = "currentColor",
    size: l = 24,
    strokeWidth: r = 2,
    absoluteStrokeWidth: s,
    className: d = "",
    children: f,
    iconNode: g,
    ...h
  }, x) => y.createElement(
    "svg",
    {
      ref: x,
      ...Z_,
      width: l,
      height: l,
      stroke: n,
      strokeWidth: s ? Number(r) * 24 / Number(l) : r,
      className: _x("lucide", d),
      ...h
    },
    [
      ...g.map(([S, _]) => y.createElement(S, _)),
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
const ot = (n, l) => {
  const r = y.forwardRef(
    ({ className: s, ...d }, f) => y.createElement(Q_, {
      ref: f,
      iconNode: l,
      className: _x(`lucide-${X_(n)}`, s),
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
const J_ = ot("Bot", [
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
const Cx = ot("Building2", [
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
const Ac = ot("ChevronLeft", [
  ["path", { d: "m15 18-6-6 6-6", key: "1wnfg3" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const zc = ot("ChevronRight", [
  ["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Tc = ot("CircleCheck", [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["path", { d: "m9 12 2 2 4-4", key: "dzmm74" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const W_ = ot("Columns3", [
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
const jx = ot("Copy", [
  ["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2", key: "17jyea" }],
  ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2", key: "zix9uf" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const xo = ot("Ellipsis", [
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
const eC = ot("Eye", [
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
const jv = ot("Info", [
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
const bo = ot("KeyRound", [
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
const wp = ot("MailPlus", [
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
const tC = ot("Network", [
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
const Rp = ot("Pencil", [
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
const Ba = ot("Plus", [
  ["path", { d: "M5 12h14", key: "1ays0h" }],
  ["path", { d: "M12 5v14", key: "s699le" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const So = ot("RefreshCw", [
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
const Wl = ot("Search", [
  ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }],
  ["path", { d: "m21 21-4.3-4.3", key: "1qie3q" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ni = ot("ShieldCheck", [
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
const Nc = ot("Trash2", [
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
const Rt = ot("TriangleAlert", [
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
const _c = ot("UserRound", [
  ["circle", { cx: "12", cy: "8", r: "5", key: "1hypcn" }],
  ["path", { d: "M20 21a8 8 0 0 0-16 0", key: "rfgkzh" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const nC = ot("X", [
  ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
  ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
]), et = "praxis-identity";
function iC(n) {
  if (!n || typeof n.locale != "string" || typeof n.hasCapability != "function" || typeof n.request != "function")
    throw new TypeError("Praxis Identity host contract is invalid");
}
const Af = {
  read: "praxis_service_workload_key.read",
  create: "praxis_service_workload_key.create",
  revoke: "praxis_service_workload_key.revoke"
};
class Ne extends Error {
  constructor(l, r) {
    super(r), this.status = l, this.code = r, this.name = "ApiFailure";
  }
}
const zf = "/praxis/management/service-workload-keys", aC = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/, lC = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,255}$/, wv = /^[a-z][a-z0-9_.:-]{0,127}$/, rC = /^[A-Za-z0-9_-]{43}$/;
class oC {
  constructor(l) {
    this.host = l;
  }
  async list(l) {
    const r = new URLSearchParams({ limit: "50" });
    l && r.set("after", l);
    const s = await this.host.request({
      audience: et,
      path: `${zf}?${r.toString()}`,
      init: { method: "GET", headers: { Accept: "application/json" } }
    });
    return sC(await Ve(s));
  }
  async rotate(l) {
    const r = await this.host.request({
      audience: et,
      path: zf,
      init: {
        method: "POST",
        headers: Rv(l.idempotencyKey),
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
    }), s = await Ve(r), d = Ev(r), f = Rx(s);
    return f.revision !== d && ji(), f;
  }
  async revoke(l) {
    const r = await this.host.request({
      audience: et,
      path: `${zf}/${encodeURIComponent(l.applicationKey)}/${encodeURIComponent(l.keyId)}/revoke`,
      init: {
        method: "POST",
        headers: Rv(l.idempotencyKey, l.expectedRevision),
        body: JSON.stringify({ reason: l.reason, confirmation: "confirmed" })
      }
    }), s = await Ve(r), d = Ev(r);
    (!Ql(s) || !Zl(s, ["application_key", "key_id", "status", "revision", "updated_at_ms"]) || s.application_key !== l.applicationKey || s.key_id !== l.keyId || s.status !== "revoked" || !Dc(s.revision) || s.revision !== d || !pc(s.updated_at_ms)) && ji();
  }
}
function Rv(n, l) {
  if (l !== void 0 && !Dc(l)) throw new Ne(400, "invalid_request");
  return {
    Accept: "application/json",
    "Content-Type": "application/json",
    "Idempotency-Key": n,
    ...l === void 0 ? {} : { "If-Match": `"${l}"` }
  };
}
function Ev(n) {
  const l = n.headers.get("ETag");
  (l === null || !/^"[1-9][0-9]*"$/.test(l)) && ji();
  const r = l.slice(1, -1), s = Number(r);
  return (!Dc(s) || String(s) !== r) && ji(), s;
}
async function Ve(n, l = 64 * 1024) {
  var d, f;
  if (!n.ok) throw await wx(n);
  if (((f = (d = n.headers.get("Content-Type")) == null ? void 0 : d.split(";", 1)[0]) == null ? void 0 : f.trim().toLowerCase()) !== "application/json") throw new Ne(502, "invalid_response");
  const s = await Ep(n, l);
  try {
    return JSON.parse(s);
  } catch {
    throw new Ne(502, "invalid_response");
  }
}
async function po(n) {
  if (!n.ok) throw await wx(n);
  if (n.status !== 204) throw new Ne(502, "invalid_response");
  if (await Ep(n, 1) !== "") throw new Ne(502, "invalid_response");
}
async function wx(n) {
  var r, s;
  let l = "request_failed";
  try {
    if (((s = (r = n.headers.get("Content-Type")) == null ? void 0 : r.split(";", 1)[0]) == null ? void 0 : s.trim().toLowerCase()) === "application/json") {
      const f = JSON.parse(await Ep(n, 8192));
      Ql(f) && Ex(f.code, 1, 128) && (l = f.code);
    }
  } catch {
  }
  return new Ne(n.status, l);
}
async function Ep(n, l) {
  const r = Number(n.headers.get("Content-Length"));
  if (Number.isFinite(r) && r > l) throw new Ne(502, "response_too_large");
  if (!n.body) return "";
  const s = n.body.getReader(), d = new TextDecoder();
  let f = 0, g = "";
  for (; ; ) {
    const { done: h, value: x } = await s.read();
    if (h) break;
    if (f += x.byteLength, f > l)
      throw await s.cancel(), new Ne(502, "response_too_large");
    g += d.decode(x, { stream: !0 });
  }
  return g + d.decode();
}
function sC(n) {
  (!Ql(n) || !(Zl(n, ["items"]) || Zl(n, ["items", "next_cursor"])) || !Array.isArray(n.items) || n.items.length > 50) && ji();
  const l = n.next_cursor;
  return l !== void 0 && !Ex(l, 1, 512) && ji(), { items: n.items.map(Rx), ...l === void 0 ? {} : { nextCursor: l } };
}
function Rx(n) {
  Ql(n) || ji();
  const l = n.status, r = n.permissions, s = ["application_key", "subject_id", "key_id", "public_key_thumbprint", "authorization_revision", "permissions", "status", "revision", "created_at_ms", "updated_at_ms", ...n.expires_at_ms === void 0 ? [] : ["expires_at_ms"]];
  return (!Zl(n, s) || !fc(n.application_key) || !fc(n.subject_id) || !fc(n.key_id) || typeof n.public_key_thumbprint != "string" || !rC.test(n.public_key_thumbprint) || typeof n.authorization_revision != "string" || !lC.test(n.authorization_revision) || l !== "active" && l !== "revoked" || !Dc(n.revision) || !Array.isArray(r) || r.length > 128 || !pc(n.created_at_ms) || !pc(n.updated_at_ms) || n.updated_at_ms < n.created_at_ms || n.expires_at_ms !== void 0 && !pc(n.expires_at_ms)) && ji(), {
    applicationKey: n.application_key,
    subjectId: n.subject_id,
    keyId: n.key_id,
    publicKeyThumbprint: n.public_key_thumbprint,
    authorizationRevision: n.authorization_revision,
    permissions: r.map(cC),
    status: l,
    revision: n.revision,
    createdAtMillis: n.created_at_ms,
    updatedAtMillis: n.updated_at_ms,
    ...n.expires_at_ms === void 0 ? {} : { expiresAtMillis: n.expires_at_ms }
  };
}
function cC(n) {
  return (!Ql(n) || !Zl(n, ["audience", "grant"]) || !fc(n.audience) || !Ql(n.grant) || !Zl(n.grant, ["resource", "action"]) || typeof n.grant.resource != "string" || !wv.test(n.grant.resource) || typeof n.grant.action != "string" || !wv.test(n.grant.action)) && ji(), { audience: n.audience, grant: { resource: n.grant.resource, action: n.grant.action } };
}
function fc(n) {
  return typeof n == "string" && aC.test(n);
}
function Ex(n, l, r) {
  return typeof n == "string" && n.length >= l && n.length <= r && !/[\u0000\r\n]/.test(n);
}
function pc(n) {
  return typeof n == "number" && Number.isSafeInteger(n) && n > 0;
}
function Dc(n) {
  return typeof n == "number" && Number.isSafeInteger(n) && n > 0;
}
function Zl(n, l) {
  return Object.keys(n).length === l.length && l.every((s) => Object.prototype.hasOwnProperty.call(n, s));
}
function Ql(n) {
  return typeof n == "object" && n !== null && !Array.isArray(n);
}
function ji() {
  throw new Ne(502, "invalid_response");
}
var uC = Object.defineProperty, Rn = (n, l) => uC(n, "name", { value: l, configurable: !0 });
// @__NO_SIDE_EFFECTS__
function dC(n, l) {
  const r = y.createContext(l);
  r.displayName = n + "Context";
  const s = /* @__PURE__ */ Rn((f) => {
    const { children: g, ...h } = f, x = y.useMemo(() => h, Object.values(h));
    return /* @__PURE__ */ u.jsx(r.Provider, { value: x, children: g });
  }, "Provider");
  s.displayName = n + "Provider";
  function d(f, g = {}) {
    const { optional: h = !1 } = g, x = y.useContext(r);
    if (x) return x;
    if (l !== void 0) return l;
    if (!h)
      throw new Error(`\`${f}\` must be used within \`${n}\``);
  }
  return Rn(d, "useContext"), [s, d];
}
Rn(dC, "createContext");
// @__NO_SIDE_EFFECTS__
function Ap(n, l = []) {
  let r = [];
  function s(f, g) {
    const h = y.createContext(g);
    h.displayName = f + "Context";
    const x = r.length;
    r = [...r, g];
    const S = /* @__PURE__ */ Rn((v) => {
      var A;
      const { scope: j, children: E, ...O } = v, R = ((A = j == null ? void 0 : j[n]) == null ? void 0 : A[x]) || h, k = y.useMemo(() => O, Object.values(O));
      return /* @__PURE__ */ u.jsx(R.Provider, { value: k, children: E });
    }, "Provider");
    S.displayName = f + "Provider";
    function _(v, j, E = {}) {
      var A;
      const { optional: O = !1 } = E, R = ((A = j == null ? void 0 : j[n]) == null ? void 0 : A[x]) || h, k = y.useContext(R);
      if (k) return k;
      if (g !== void 0) return g;
      if (!O)
        throw new Error(`\`${v}\` must be used within \`${f}\``);
    }
    return Rn(_, "useContext"), [S, _];
  }
  Rn(s, "createContext");
  const d = /* @__PURE__ */ Rn(() => {
    const f = r.map((g) => y.createContext(g));
    return /* @__PURE__ */ Rn(function(h) {
      const x = (h == null ? void 0 : h[n]) || f;
      return y.useMemo(
        () => ({ [`__scope${n}`]: { ...h, [n]: x } }),
        [h, x]
      );
    }, "useScope");
  }, "createScope");
  return d.scopeName = n, [s, Ax(d, ...l)];
}
Rn(Ap, "createContextScope");
function Ax(...n) {
  const l = n[0];
  if (n.length === 1) return l;
  const r = /* @__PURE__ */ Rn(() => {
    const s = n.map((d) => ({
      useScope: d(),
      scopeName: d.scopeName
    }));
    return /* @__PURE__ */ Rn(function(f) {
      const g = s.reduce((h, { useScope: x, scopeName: S }) => {
        const v = x(f)[`__scope${S}`];
        return { ...h, ...v };
      }, {});
      return y.useMemo(() => ({ [`__scope${l.scopeName}`]: g }), [g]);
    }, "useComposedScopes");
  }, "createScope");
  return r.scopeName = l.scopeName, r;
}
Rn(Ax, "composeContextScopes");
var fC = Object.defineProperty, zp = (n, l) => fC(n, "name", { value: l, configurable: !0 });
function Zf(n, l) {
  if (typeof n == "function")
    return n(l);
  n != null && (n.current = l);
}
zp(Zf, "setRef");
function zx(...n) {
  return (l) => {
    let r = !1;
    const s = n.map((d) => {
      const f = Zf(d, l);
      return !r && typeof f == "function" && (r = !0), f;
    });
    if (r)
      return () => {
        for (let d = 0; d < s.length; d++) {
          const f = s[d];
          typeof f == "function" ? f() : Zf(n[d], null);
        }
      };
  };
}
zp(zx, "composeRefs");
function Ri(...n) {
  return y.useCallback(zx(...n), n);
}
zp(Ri, "useComposedRefs");
var Tx = !!(typeof window < "u" && window.document && window.document.createElement), pC = Object.defineProperty, er = (n, l) => pC(n, "name", { value: l, configurable: !0 });
function ii(n, l, { checkForDefaultPrevented: r = !0 } = {}) {
  return /* @__PURE__ */ er(function(d) {
    if (n == null || n(d), r === !1 || !d || !d.defaultPrevented)
      return l == null ? void 0 : l(d);
  }, "handleEvent");
}
er(ii, "composeEventHandlers");
function gC(n) {
  var l;
  if (!Tx)
    throw new Error("Cannot access window outside of the DOM");
  return ((l = n == null ? void 0 : n.ownerDocument) == null ? void 0 : l.defaultView) ?? window;
}
er(gC, "getOwnerWindow");
function Qf(n) {
  if (!Tx)
    throw new Error("Cannot access document outside of the DOM");
  return (n == null ? void 0 : n.ownerDocument) ?? document;
}
er(Qf, "getOwnerDocument");
function Nx(n, l = !1) {
  const { activeElement: r } = Qf(n);
  if (!(r != null && r.nodeName))
    return null;
  if (Dx(r) && r.contentDocument)
    return Nx(r.contentDocument.body, l);
  if (l) {
    const s = r.getAttribute("aria-activedescendant");
    if (s) {
      const d = Qf(r).getElementById(s);
      if (d)
        return d;
    }
  }
  return r;
}
er(Nx, "getActiveElement");
function Dx(n) {
  return n.tagName === "IFRAME";
}
er(Dx, "isFrame");
var Ln = globalThis != null && globalThis.document ? y.useLayoutEffect : () => {
}, mC = Object.defineProperty, hC = (n, l) => mC(n, "name", { value: l, configurable: !0 }), yC = Fa[" useId ".trim().toString()] || (() => {
}), vC = 0;
function Cc(n) {
  const [l, r] = y.useState(yC());
  return Ln(() => {
    n || r((s) => s ?? String(vC++));
  }, [n]), n || (l ? `radix-${l}` : "");
}
hC(Cc, "useId");
var xC = Object.defineProperty, bC = (n, l) => xC(n, "name", { value: l, configurable: !0 }), Av = Fa[" useEffectEvent ".trim().toString()], zv = Fa[" useInsertionEffect ".trim().toString()];
function Ox(n) {
  if (typeof Av == "function")
    return Av(n);
  const l = y.useRef(() => {
    throw new Error("Cannot call an event handler while rendering.");
  });
  return typeof zv == "function" ? zv(() => {
    l.current = n;
  }) : Ln(() => {
    l.current = n;
  }), y.useMemo(() => ((...r) => {
    var s;
    return (s = l.current) == null ? void 0 : s.call(l, ...r);
  }), []);
}
bC(Ox, "useEffectEvent");
var SC = Object.defineProperty, _o = (n, l) => SC(n, "name", { value: l, configurable: !0 }), _C = Fa[" useInsertionEffect ".trim().toString()] || Ln;
function Mx({
  prop: n,
  defaultProp: l,
  onChange: r = /* @__PURE__ */ _o(() => {
  }, "onChange"),
  caller: s
}) {
  const [d, f, g] = kx({
    defaultProp: l,
    onChange: r
  }), h = n !== void 0, x = h ? n : d, S = y.useCallback(
    (_) => {
      var v;
      if (h) {
        const j = Hx(_) ? _(n) : _;
        j !== n && ((v = g.current) == null || v.call(g, j));
      } else
        f(_);
    },
    [h, n, f, g]
  );
  return [x, S];
}
_o(Mx, "useControllableState");
function kx({
  defaultProp: n,
  onChange: l
}) {
  const [r, s] = y.useState(n), d = y.useRef(r), f = y.useRef(l);
  return _C(() => {
    f.current = l;
  }, [l]), y.useEffect(() => {
    var g;
    d.current !== r && ((g = f.current) == null || g.call(f, r), d.current = r);
  }, [r, d]), [r, s, f];
}
_o(kx, "useUncontrolledState");
function Hx(n) {
  return typeof n == "function";
}
_o(Hx, "isFunction");
var Tv = Symbol("RADIX:SYNC_STATE");
function CC(n, l, r, s) {
  const { prop: d, defaultProp: f, onChange: g, caller: h } = l, x = d !== void 0, S = Ox(g), _ = [{ ...r, state: f }];
  s && _.push(s);
  const [v, j] = y.useReducer(
    (k, A) => {
      if (A.type === Tv)
        return { ...k, state: A.state };
      const Y = n(k, A);
      return x && !Object.is(Y.state, k.state) && S(Y.state), Y;
    },
    ..._
  ), E = v.state, O = y.useRef(E);
  y.useEffect(() => {
    O.current !== E && (O.current = E, x || S(E));
  }, [E, O, x]);
  const R = y.useMemo(() => d !== void 0 ? { ...v, state: d } : v, [v, d]);
  return y.useEffect(() => {
    x && !Object.is(d, v.state) && j({ type: Tv, state: d });
  }, [d, v.state, x]), [R, j];
}
_o(CC, "useControllableStateReducer");
var Ux = dx(), jC = Object.defineProperty, Lx = (n, l) => jC(n, "name", { value: l, configurable: !0 });
function wC(n) {
  return !(!n || {}.toString.call(n) !== "[object Function]");
}
Lx(wC, "isFunction");
function Ix(n) {
  return typeof n == "object" && n !== null && "then" in n;
}
Lx(Ix, "isPromiseLike");
var RC = Object.defineProperty, Bx = (n, l) => RC(n, "name", { value: l, configurable: !0 }), Nv = Fa[" use ".trim().toString()], EC = Symbol.for("react.lazy");
function Tp(n) {
  return n != null && typeof n == "object" && "$$typeof" in n && n.$$typeof === EC && "_payload" in n && Ix(n._payload);
}
Bx(Tp, "isLazyComponent");
function Vx(n) {
  let l = n;
  for (; Tp(l) && typeof Nv == "function"; )
    l = Nv(l._payload);
  return l;
}
Bx(Vx, "useUnwrappedLazy");
var AC = Object.defineProperty, li = (n, l) => AC(n, "name", { value: l, configurable: !0 }), Dv = Fa[" use ".trim().toString()];
// @__NO_SIDE_EFFECTS__
function Np(n) {
  const l = y.forwardRef((r, s) => {
    let { children: d, ...f } = r, g = null, h = !1;
    const x = [];
    d = Vx(d), y.Children.forEach(d, (j) => {
      var E;
      if (Kx(j)) {
        h = !0;
        const O = j;
        let R = "child" in O.props ? O.props.child : O.props.children;
        for (; Tp(R) && typeof Dv == "function"; )
          R = Dv(R._payload);
        g = TC(O, R), x.push((E = g == null ? void 0 : g.props) == null ? void 0 : E.children);
      } else
        x.push(j);
    }), g ? g = y.cloneElement(g, void 0, x) : (
      // A `Slottable` was found but it didn't resolve to a single element (e.g.
      // it wrapped multiple elements, text, or a render-prop `child` that
      // wasn't an element). Don't fall back to treating the `Slottable` wrapper
      // itself as the slot target — throw a descriptive error below instead.
      !h && y.Children.count(d) === 1 && y.isValidElement(d) && (g = d)
    );
    const S = g ? Fx(g) : void 0, _ = Ri(s, S);
    if (!g) {
      if (d || d === 0)
        throw new Error(
          h ? DC(n) : NC(n)
        );
      return d;
    }
    const v = Gx(f, g.props ?? {});
    return g.type !== y.Fragment && (v.ref = s ? _ : S), y.cloneElement(g, v);
  });
  return l.displayName = `${n}.Slot`, l;
}
li(Np, "createSlot");
var qx = Symbol.for("radix.slottable");
// @__NO_SIDE_EFFECTS__
function zC(n) {
  const l = /* @__PURE__ */ li((r) => "child" in r ? r.children(r.child) : r.children, "Slottable");
  return l.displayName = `${n}.Slottable`, l.__radixId = qx, l;
}
li(zC, "createSlottable");
var TC = /* @__PURE__ */ li((n, l) => "child" in n.props ? y.isValidElement(l) ? y.cloneElement(l, void 0, n.props.children(l.props.children)) : null : y.isValidElement(l) ? l : null, "getSlottableElementFromSlottable");
function Gx(n, l) {
  const r = { ...l };
  for (const s in l) {
    const d = n[s], f = l[s];
    /^on[A-Z]/.test(s) ? d && f ? r[s] = (...h) => {
      const x = f(...h);
      return d(...h), x;
    } : d && (r[s] = d) : s === "style" ? r[s] = { ...d, ...f } : s === "className" ? r[s] = [d, f].filter(Boolean).join(" ") : s === "aria-describedby" && (r[s] = $x(f, d));
  }
  return { ...n, ...r };
}
li(Gx, "mergeProps");
function Fx(n) {
  var s, d;
  let l = (s = Object.getOwnPropertyDescriptor(n.props, "ref")) == null ? void 0 : s.get, r = l && "isReactWarning" in l && l.isReactWarning;
  return r ? n.ref : (l = (d = Object.getOwnPropertyDescriptor(n, "ref")) == null ? void 0 : d.get, r = l && "isReactWarning" in l && l.isReactWarning, r ? n.props.ref : n.props.ref || n.ref);
}
li(Fx, "getElementRef");
function Kx(n) {
  return y.isValidElement(n) && typeof n.type == "function" && "__radixId" in n.type && n.type.__radixId === qx;
}
li(Kx, "isSlottable");
function $x(...n) {
  const l = /* @__PURE__ */ new Set();
  for (const r of n)
    if (typeof r == "string")
      for (const s of String(r).trim().split(/\s+/))
        s && l.add(s);
  return l.size > 0 ? Array.from(l).join(" ") : void 0;
}
li($x, "concatAriaDescribedby");
var NC = /* @__PURE__ */ li((n) => `${n} failed to slot onto its children. Expected a single React element child or \`Slottable\`.`, "createSlotError"), DC = /* @__PURE__ */ li((n) => `${n} failed to slot onto its \`Slottable\`. Expected \`Slottable\` to receive a single React element child.`, "createSlottableError"), OC = Object.defineProperty, MC = (n, l) => OC(n, "name", { value: l, configurable: !0 }), kC = [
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
], da = kC.reduce((n, l) => {
  const r = /* @__PURE__ */ Np(`Primitive.${l}`), s = y.forwardRef((d, f) => {
    const { asChild: g, ...h } = d, x = g ? r : l;
    return typeof window < "u" && (window[Symbol.for("radix-ui")] = !0), /* @__PURE__ */ u.jsx(x, { ...h, ref: f });
  });
  return s.displayName = `Primitive.${l}`, { ...n, [l]: s };
}, {});
function Yx(n, l) {
  n && Ux.flushSync(() => n.dispatchEvent(l));
}
MC(Yx, "dispatchDiscreteCustomEvent");
var HC = Object.defineProperty, UC = (n, l) => HC(n, "name", { value: l, configurable: !0 }), Ov = Fa[" useInsertionEffect ".trim().toString()];
function Jl(n) {
  const l = y.useRef(n);
  return typeof Ov == "function" ? Ov(() => {
    l.current = n;
  }) : Ln(() => {
    l.current = n;
  }), y.useMemo(() => ((...r) => {
    var s;
    return (s = l.current) == null ? void 0 : s.call(l, ...r);
  }), []);
}
UC(Jl, "useCallbackRef");
var LC = Object.defineProperty, vt = (n, l) => LC(n, "name", { value: l, configurable: !0 }), Jf = "dismissableLayer.update", IC = "dismissableLayer.pointerDownOutside", BC = "dismissableLayer.focusOutside", Mv, Px = y.createContext({
  layers: /* @__PURE__ */ new Set(),
  layersWithOutsidePointerEventsDisabled: /* @__PURE__ */ new Set(),
  branches: /* @__PURE__ */ new Set(),
  // Outside elements that belong to a layer's own dismiss affordance (eg, a
  // dialog overlay). Pressing them should dismiss the layer regardless of
  // whether or not they stop propagation.
  //
  // See https://github.com/radix-ui/primitives/issues/3346
  dismissableSurfaces: /* @__PURE__ */ new Set()
}), VC = /* @__PURE__ */ y.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ vt(function(l, r) {
    const {
      disableOutsidePointerEvents: s = !1,
      deferPointerDownOutside: d = !1,
      onEscapeKeyDown: f,
      onPointerDownOutside: g,
      onFocusOutside: h,
      onInteractOutside: x,
      onDismiss: S,
      ..._
    } = l, v = y.useContext(Px), [j, E] = y.useState(null), O = (j == null ? void 0 : j.ownerDocument) ?? (globalThis == null ? void 0 : globalThis.document), [, R] = y.useState({}), k = Ri(r, E), A = Array.from(v.layers), [Y] = [
      ...v.layersWithOutsidePointerEventsDisabled
    ].slice(-1), U = Y ? A.indexOf(Y) : -1, ee = j ? A.indexOf(j) : -1, z = v.layersWithOutsidePointerEventsDisabled.size > 0 || s, V = ee >= U, B = y.useRef(!1), K = Zx(
      (ue) => {
        g == null || g(ue), x == null || x(ue), ue.defaultPrevented || S == null || S();
      },
      {
        ownerDocument: O,
        deferPointerDownOutside: d,
        isDeferredPointerDownOutsideRef: B,
        dismissableSurfaces: v.dismissableSurfaces,
        shouldHandlePointerDownOutside: y.useCallback(
          (ue) => {
            if (!(ue instanceof Node))
              return !1;
            const Ee = [...v.branches].some(
              (De) => De.contains(ue)
            );
            return V && !Ee;
          },
          [v.branches, V]
        )
      }
    ), le = Qx((ue) => {
      if (d && B.current)
        return;
      const Ee = ue.target;
      [...v.branches].some((Oe) => Oe.contains(Ee)) || (h == null || h(ue), x == null || x(ue), ue.defaultPrevented || S == null || S());
    }, O), de = j ? ee === A.length - 1 : !1, ye = Jl((ue) => {
      ue.key === "Escape" && (ue.isComposing || ue.keyCode === 229 || (f == null || f(ue), !ue.defaultPrevented && S && (ue.preventDefault(), S())));
    });
    return y.useEffect(() => {
      if (de)
        return O.addEventListener("keydown", ye, { capture: !0 }), () => O.removeEventListener("keydown", ye, { capture: !0 });
    }, [O, de, ye]), y.useEffect(() => {
      if (j)
        return s && (v.layersWithOutsidePointerEventsDisabled.size === 0 && (Mv = O.body.style.pointerEvents, O.body.style.pointerEvents = "none"), v.layersWithOutsidePointerEventsDisabled.add(j)), v.layers.add(j), Wf(), () => {
          s && (v.layersWithOutsidePointerEventsDisabled.delete(j), v.layersWithOutsidePointerEventsDisabled.size === 0 && (O.body.style.pointerEvents = Mv));
        };
    }, [j, O, s, v]), y.useEffect(() => () => {
      j && (v.layers.delete(j), v.layersWithOutsidePointerEventsDisabled.delete(j), Wf());
    }, [j, v]), y.useEffect(() => {
      const ue = /* @__PURE__ */ vt(() => R({}), "handleUpdate");
      return document.addEventListener(Jf, ue), () => document.removeEventListener(Jf, ue);
    }, []), /* @__PURE__ */ u.jsx(
      da.div,
      {
        ..._,
        ref: k,
        style: {
          pointerEvents: z ? V ? "auto" : "none" : void 0,
          ...l.style
        },
        onFocusCapture: ii(l.onFocusCapture, le.onFocusCapture),
        onBlurCapture: ii(l.onBlurCapture, le.onBlurCapture),
        onPointerDownCapture: ii(
          l.onPointerDownCapture,
          K.onPointerDownCapture
        )
      }
    );
  }, "DismissableLayer")
), kv = /* @__PURE__ */ vt(() => {
}, "NOOP_CLICK_LISTENER_FOR_IOS_SAFARI_TAPS");
function Xx() {
  const n = y.useContext(Px), [l, r] = y.useState(null);
  return y.useEffect(() => {
    if (l)
      return n.dismissableSurfaces.add(l), l.addEventListener("click", kv), () => {
        n.dismissableSurfaces.delete(l), l.removeEventListener("click", kv);
      };
  }, [l, n.dismissableSurfaces]), r;
}
vt(Xx, "useDismissableLayerSurface");
var qC = /* @__PURE__ */ vt(() => !0, "IS_TRUE");
function Zx(n, l) {
  const {
    ownerDocument: r = globalThis == null ? void 0 : globalThis.document,
    deferPointerDownOutside: s = !1,
    isDeferredPointerDownOutsideRef: d,
    dismissableSurfaces: f,
    shouldHandlePointerDownOutside: g = qC
  } = l, h = Jl(n), x = y.useRef(!1), S = y.useRef(!1), _ = y.useRef(/* @__PURE__ */ new Map()), v = y.useRef((j) => {
  });
  return y.useEffect(() => {
    let j = !0;
    const E = /* @__PURE__ */ new Set();
    function O() {
      S.current = !1, d.current = !1, _.current.clear();
    }
    vt(O, "resetOutsideInteraction");
    function R() {
      return Array.from(_.current.values()).some(Boolean);
    }
    vt(R, "isOutsideInteractionIntercepted");
    function k(z) {
      if (!S.current)
        return;
      const V = z.target;
      if (V instanceof Node && [...f].some((K) => K.contains(V)) || _.current.set(z.type, !0), z.type === "click") {
        const K = window.setTimeout(() => {
          E.delete(K), S.current && v.current(z);
        }, 0);
        E.add(K);
      }
    }
    vt(k, "handleInteractionCapture");
    function A(z) {
      S.current && _.current.set(z.type, !1);
    }
    vt(A, "handleInteractionBubble");
    const Y = /* @__PURE__ */ vt((z) => {
      if (z.target && !x.current) {
        let V = function() {
          r.removeEventListener("click", v.current);
          const K = R();
          O(), K || Dp(
            IC,
            h,
            B,
            { discrete: !0 }
          );
        };
        if (vt(V, "handleAndDispatchPointerDownOutsideEvent"), !g(z.target)) {
          r.removeEventListener("click", v.current), O(), x.current = !1;
          return;
        }
        const B = { originalEvent: z };
        S.current = !0, d.current = s && z.button === 0, _.current.clear(), !s || z.button !== 0 ? V() : (r.removeEventListener("click", v.current), v.current = (K) => {
          if (K.isTrusted) {
            V();
            return;
          }
          queueMicrotask(() => {
            j && S.current && V();
          });
        }, r.addEventListener("click", v.current, { once: !0 }));
      } else
        r.removeEventListener("click", v.current), O();
      x.current = !1;
    }, "handlePointerDown"), U = [
      "pointerup",
      "mousedown",
      "mouseup",
      "touchstart",
      "touchend",
      "click"
    ];
    for (const z of U)
      r.addEventListener(z, k, !0), r.addEventListener(z, A);
    const ee = window.setTimeout(() => {
      E.delete(ee), r.addEventListener("pointerdown", Y);
    }, 0);
    return E.add(ee), () => {
      j = !1, O();
      for (const z of E)
        window.clearTimeout(z);
      r.removeEventListener("pointerdown", Y), r.removeEventListener("click", v.current);
      for (const z of U)
        r.removeEventListener(z, k, !0), r.removeEventListener(z, A);
    };
  }, [
    r,
    h,
    s,
    d,
    f,
    g
  ]), {
    // ensures we check React component tree (not just DOM tree)
    onPointerDownCapture: /* @__PURE__ */ vt(() => x.current = !0, "onPointerDownCapture")
  };
}
vt(Zx, "usePointerDownOutside");
function Qx(n, l = globalThis == null ? void 0 : globalThis.document) {
  const r = Jl(n), s = y.useRef(!1);
  return y.useEffect(() => {
    const d = /* @__PURE__ */ vt((f) => {
      f.target && !s.current && Dp(BC, r, { originalEvent: f }, {
        discrete: !1
      });
    }, "handleFocus");
    return l.addEventListener("focusin", d), () => l.removeEventListener("focusin", d);
  }, [l, r]), {
    onFocusCapture: /* @__PURE__ */ vt(() => s.current = !0, "onFocusCapture"),
    onBlurCapture: /* @__PURE__ */ vt(() => s.current = !1, "onBlurCapture")
  };
}
vt(Qx, "useFocusOutside");
function Wf() {
  const n = new CustomEvent(Jf);
  document.dispatchEvent(n);
}
vt(Wf, "dispatchUpdate");
function Dp(n, l, r, { discrete: s }) {
  const d = r.originalEvent.target, f = new CustomEvent(n, { bubbles: !1, cancelable: !0, detail: r });
  l && d.addEventListener(n, l, { once: !0 }), s ? Yx(d, f) : d.dispatchEvent(f);
}
vt(Dp, "handleAndDispatchCustomEvent");
var GC = Object.defineProperty, ht = (n, l) => GC(n, "name", { value: l, configurable: !0 }), Tf = "focusScope.autoFocusOnMount", Nf = "focusScope.autoFocusOnUnmount", Hv = { bubbles: !1, cancelable: !0 }, FC = /* @__PURE__ */ y.forwardRef(
  /* @__PURE__ */ ht(function(l, r) {
    const {
      loop: s = !1,
      trapped: d = !1,
      branches: f,
      onMountAutoFocus: g,
      onUnmountAutoFocus: h,
      ...x
    } = l, [S, _] = y.useState(null), v = Jl(g), j = Jl(h), E = y.useRef(null), O = Ri(r, _), R = y.useRef(f);
    y.useEffect(() => {
      R.current = f;
    });
    const k = y.useCallback(
      (U) => {
        if (!U)
          return !1;
        if (S != null && S.contains(U))
          return !0;
        const ee = R.current;
        return ee ? ee.some((z) => z.contains(U)) : !1;
      },
      [S]
    ), A = y.useRef({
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
      function U(B) {
        if (A.paused || !S)
          return;
        const K = B.target;
        k(K) ? E.current = K : _i(E.current, { select: !0 });
      }
      ht(U, "handleFocusIn");
      function ee(B) {
        if (A.paused || !S)
          return;
        const K = B.relatedTarget;
        K !== null && (k(K) || _i(E.current, { select: !0 }));
      }
      ht(ee, "handleFocusOut");
      function z(B) {
        if (document.activeElement === document.body && !k(E.current)) {
          for (const le of B)
            if (le.removedNodes.length > 0) {
              _i(S);
              return;
            }
        }
      }
      ht(z, "handleMutations"), document.addEventListener("focusin", U), document.addEventListener("focusout", ee);
      const V = new MutationObserver(z);
      return S && V.observe(S, { childList: !0, subtree: !0 }), () => {
        document.removeEventListener("focusin", U), document.removeEventListener("focusout", ee), V.disconnect();
      };
    }, [d, S, A.paused, k]), y.useEffect(() => {
      if (S) {
        Uv.add(A);
        const U = document.activeElement;
        if (!S.contains(U)) {
          const z = new CustomEvent(Tf, Hv);
          S.addEventListener(Tf, v), S.dispatchEvent(z), z.defaultPrevented || (tb(rb(Op(S)), { select: !0 }), document.activeElement === U && _i(S));
        }
        return () => {
          S.removeEventListener(Tf, v);
          const z = S.ownerDocument, V = CustomEvent;
          setTimeout(() => {
            const B = new V(Nf, Hv);
            S.addEventListener(Nf, j), S.dispatchEvent(B), B.defaultPrevented || _i(U ?? z.body, { select: !0 }), S.removeEventListener(Nf, j), Uv.remove(A);
          }, 0);
        };
      }
    }, [S, v, j, A]);
    const Y = y.useCallback(
      (U) => {
        if (!s && !d || A.paused || U.nativeEvent.isComposing || U.keyCode === 229)
          return;
        const ee = U.key === "Tab" && !U.altKey && !U.ctrlKey && !U.metaKey, z = document.activeElement;
        if (ee && z) {
          const V = U.currentTarget, [B, K] = nb(V);
          B && K ? !U.shiftKey && z === K ? (U.preventDefault(), s && _i(B, { select: !0 })) : U.shiftKey && z === B && (U.preventDefault(), s && _i(K, { select: !0 })) : z === V && U.preventDefault();
        }
      },
      [s, d, A.paused]
    );
    return /* @__PURE__ */ u.jsx(da.div, { tabIndex: -1, ...x, ref: O, onKeyDown: Y });
  }, "FocusScope")
), Jx = y.createContext(null);
function Wx({ registry: n, children: l }) {
  return n ? /* @__PURE__ */ u.jsx(Jx.Provider, { value: n, children: l }) : l;
}
ht(Wx, "FocusScopeBranchProvider");
function eb() {
  const [n, l] = y.useState([]), r = y.useMemo(
    () => ({
      add: /* @__PURE__ */ ht((s) => l((d) => d.includes(s) ? d : [...d, s]), "add"),
      remove: /* @__PURE__ */ ht((s) => l((d) => d.filter((f) => f !== s)), "remove")
    }),
    []
  );
  return { nodes: n, registry: r };
}
ht(eb, "useFocusScopeBranchRegistry");
function KC(n) {
  const l = y.useContext(Jx);
  y.useEffect(() => {
    if (!(!n || !l))
      return l.add(n), () => l.remove(n);
  }, [n, l]);
}
ht(KC, "useFocusScopeBranch");
function tb(n, { select: l = !1 } = {}) {
  const r = document.activeElement;
  for (const s of n)
    if (_i(s, { select: l }), document.activeElement !== r) return;
}
ht(tb, "focusFirst");
function nb(n) {
  const l = Op(n), r = ep(l, n), s = ep(l.reverse(), n);
  return [r, s];
}
ht(nb, "getTabbableEdges");
function Op(n) {
  const l = [], s = n.ownerDocument.createTreeWalker(n, NodeFilter.SHOW_ELEMENT, {
    acceptNode: /* @__PURE__ */ ht((d) => {
      const f = d.tagName === "INPUT" && d.type === "hidden";
      return d.disabled || d.hidden || f ? NodeFilter.FILTER_SKIP : d.tabIndex >= 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
    }, "acceptNode")
  });
  for (; s.nextNode(); )
    l.push(s.currentNode);
  return l;
}
ht(Op, "getTabbableCandidates");
function ep(n, l) {
  const r = typeof l.checkVisibility == "function" && l.checkVisibility({ checkVisibilityCSS: !0 });
  for (const s of n)
    if (!(r ? !s.checkVisibility({ checkVisibilityCSS: !0 }) : ib(s, { upTo: l })))
      return s;
}
ht(ep, "findVisible");
function ib(n, { upTo: l }) {
  if (getComputedStyle(n).visibility === "hidden") return !0;
  for (; n; ) {
    if (l !== void 0 && n === l) return !1;
    if (getComputedStyle(n).display === "none") return !0;
    n = n.parentElement;
  }
  return !1;
}
ht(ib, "isHidden");
function ab(n) {
  return n.tagName === "INPUT" && typeof n.select == "function";
}
ht(ab, "isSelectableInput");
function _i(n, { select: l = !1 } = {}) {
  if (n && n.focus) {
    const s = (n.ownerDocument ?? document).activeElement;
    n.focus({ preventScroll: !0 }), n !== s && ab(n) && l && n.select();
  }
}
ht(_i, "focus");
var Uv = lb();
function lb() {
  let n = [];
  return {
    add(l) {
      const r = n[0];
      l !== r && (r == null || r.pause()), n = tp(n, l), n.unshift(l);
    },
    remove(l) {
      var r;
      n = tp(n, l), (r = n[0]) == null || r.resume();
    }
  };
}
ht(lb, "createFocusScopesStack");
function tp(n, l) {
  const r = [...n], s = r.indexOf(l);
  return s !== -1 && r.splice(s, 1), r;
}
ht(tp, "arrayRemove");
function rb(n) {
  return n.filter((l) => l.tagName !== "A");
}
ht(rb, "removeLinks");
var $C = Object.defineProperty, YC = (n, l) => $C(n, "name", { value: l, configurable: !0 }), PC = /* @__PURE__ */ y.forwardRef(
  /* @__PURE__ */ YC(function(l, r) {
    var x;
    const { container: s, ...d } = l, [f, g] = y.useState(!1);
    Ln(() => g(!0), []);
    const h = s || f && ((x = globalThis == null ? void 0 : globalThis.document) == null ? void 0 : x.body);
    return h ? Ux.createPortal(/* @__PURE__ */ u.jsx(da.div, { ...d, ref: r }), h) : null;
  }, "Portal")
), XC = Object.defineProperty, wi = (n, l) => XC(n, "name", { value: l, configurable: !0 });
function ob(n, l) {
  return y.useReducer((r, s) => l[r][s] ?? r, n);
}
wi(ob, "useStateMachine");
var Mp = /* @__PURE__ */ wi((n) => {
  const { present: l, children: r } = n, s = sb(l), d = typeof r == "function" ? r({ present: s.isPresent }) : y.Children.only(r), f = cb(s.ref, ub(d));
  return typeof r == "function" || s.isPresent ? y.cloneElement(d, { ref: f }) : null;
}, "Presence");
function sb(n) {
  const [l, r] = y.useState(), s = y.useRef(null), d = y.useRef(n), f = y.useRef("none"), g = y.useRef(void 0), h = n ? "mounted" : "unmounted", [x, S] = ob(h, {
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
    x === "mounted" ? (f.current = g.current ?? Fl(s.current), g.current = void 0) : f.current = "none";
  }, [x]), Ln(() => {
    const _ = s.current, v = d.current;
    if (v !== n) {
      const E = f.current, O = Fl(_);
      n ? (g.current = O, S("MOUNT")) : O === "none" || (_ == null ? void 0 : _.display) === "none" ? S("UNMOUNT") : S(v && E !== O ? "ANIMATION_OUT" : "UNMOUNT"), d.current = n;
    }
  }, [n, S]), Ln(() => {
    if (l) {
      let _;
      const v = l.ownerDocument.defaultView ?? window, j = /* @__PURE__ */ wi((O) => {
        const k = Fl(s.current).includes(CSS.escape(O.animationName));
        if (O.target === l && k && (S("ANIMATION_END"), !d.current)) {
          const A = l.style.animationFillMode;
          l.style.animationFillMode = "forwards", _ = v.setTimeout(() => {
            l.style.animationFillMode === "forwards" && (l.style.animationFillMode = A);
          });
        }
      }, "handleAnimationEnd"), E = /* @__PURE__ */ wi((O) => {
        O.target === l && (f.current = Fl(s.current));
      }, "handleAnimationStart");
      return l.addEventListener("animationstart", E), l.addEventListener("animationcancel", j), l.addEventListener("animationend", j), () => {
        v.clearTimeout(_), l.removeEventListener("animationstart", E), l.removeEventListener("animationcancel", j), l.removeEventListener("animationend", j);
      };
    } else
      S("ANIMATION_END");
  }, [l, S]), {
    isPresent: ["mounted", "unmountSuspended"].includes(x),
    ref: y.useCallback((_) => {
      if (_) {
        const v = getComputedStyle(_);
        s.current = v, g.current = Fl(v);
      } else
        s.current = null;
      r(_);
    }, [])
  };
}
wi(sb, "usePresence");
function np(n, l) {
  if (typeof n == "function")
    return n(l);
  n != null && (n.current = l);
}
wi(np, "setRef");
function cb(...n) {
  const l = y.useRef(n);
  return l.current = n, y.useCallback((r) => {
    const s = l.current;
    let d = !1;
    const f = s.map((g) => {
      const h = np(g, r);
      return !d && typeof h == "function" && (d = !0), h;
    });
    if (d)
      return () => {
        for (let g = 0; g < f.length; g++) {
          const h = f[g];
          typeof h == "function" ? h() : np(s[g], null);
        }
      };
  }, []);
}
wi(cb, "useStableComposedRefs");
function Fl(n) {
  return (n == null ? void 0 : n.animationName) || "none";
}
wi(Fl, "getAnimationName");
function ub(n) {
  var s, d;
  let l = (s = Object.getOwnPropertyDescriptor(n.props, "ref")) == null ? void 0 : s.get, r = l && "isReactWarning" in l && l.isReactWarning;
  return r ? n.ref : (l = (d = Object.getOwnPropertyDescriptor(n, "ref")) == null ? void 0 : d.get, r = l && "isReactWarning" in l && l.isReactWarning, r ? n.props.ref : n.props.ref || n.ref);
}
wi(ub, "getElementRef");
var ZC = Object.defineProperty, kp = (n, l) => ZC(n, "name", { value: l, configurable: !0 }), nc = 0, Jn = null;
function QC(n) {
  return Hp(), n.children;
}
kp(QC, "FocusGuards");
function Hp() {
  y.useEffect(() => {
    Jn || (Jn = { start: ip(), end: ip() });
    const { start: n, end: l } = Jn;
    return document.body.firstElementChild !== n && document.body.insertAdjacentElement("afterbegin", n), document.body.lastElementChild !== l && document.body.insertAdjacentElement("beforeend", l), nc++, () => {
      nc === 1 && (Jn == null || Jn.start.remove(), Jn == null || Jn.end.remove(), Jn = null), nc = Math.max(0, nc - 1);
    };
  }, []);
}
kp(Hp, "useFocusGuards");
function ip() {
  const n = document.createElement("span");
  return n.setAttribute("data-radix-focus-guard", ""), n.tabIndex = 0, n.style.outline = "none", n.style.opacity = "0", n.style.position = "fixed", n.style.pointerEvents = "none", n;
}
kp(ip, "createFocusGuard");
var ti = function() {
  return ti = Object.assign || function(l) {
    for (var r, s = 1, d = arguments.length; s < d; s++) {
      r = arguments[s];
      for (var f in r) Object.prototype.hasOwnProperty.call(r, f) && (l[f] = r[f]);
    }
    return l;
  }, ti.apply(this, arguments);
};
function db(n, l) {
  var r = {};
  for (var s in n) Object.prototype.hasOwnProperty.call(n, s) && l.indexOf(s) < 0 && (r[s] = n[s]);
  if (n != null && typeof Object.getOwnPropertySymbols == "function")
    for (var d = 0, s = Object.getOwnPropertySymbols(n); d < s.length; d++)
      l.indexOf(s[d]) < 0 && Object.prototype.propertyIsEnumerable.call(n, s[d]) && (r[s[d]] = n[s[d]]);
  return r;
}
function JC(n, l, r) {
  if (r || arguments.length === 2) for (var s = 0, d = l.length, f; s < d; s++)
    (f || !(s in l)) && (f || (f = Array.prototype.slice.call(l, 0, s)), f[s] = l[s]);
  return n.concat(f || Array.prototype.slice.call(l));
}
var gc = "right-scroll-bar-position", mc = "width-before-scroll-bar", WC = "with-scroll-bars-hidden", ej = "--removed-body-scroll-bar-size";
function Df(n, l) {
  return typeof n == "function" ? n(l) : n && (n.current = l), n;
}
function tj(n, l) {
  var r = y.useState(function() {
    return {
      // value
      value: n,
      // last callback
      callback: l,
      // "memoized" public interface
      facade: {
        get current() {
          return r.value;
        },
        set current(s) {
          var d = r.value;
          d !== s && (r.value = s, r.callback(s, d));
        }
      }
    };
  })[0];
  return r.callback = l, r.facade;
}
var nj = typeof window < "u" ? y.useLayoutEffect : y.useEffect, Lv = /* @__PURE__ */ new WeakMap();
function ij(n, l) {
  var r = tj(null, function(s) {
    return n.forEach(function(d) {
      return Df(d, s);
    });
  });
  return nj(function() {
    var s = Lv.get(r);
    if (s) {
      var d = new Set(s), f = new Set(n), g = r.current;
      d.forEach(function(h) {
        f.has(h) || Df(h, null);
      }), f.forEach(function(h) {
        d.has(h) || Df(h, g);
      });
    }
    Lv.set(r, n);
  }, [n]), r;
}
function aj(n) {
  return n;
}
function lj(n, l) {
  l === void 0 && (l = aj);
  var r = [], s = !1, d = {
    read: function() {
      if (s)
        throw new Error("Sidecar: could not `read` from an `assigned` medium. `read` could be used only with `useMedium`.");
      return r.length ? r[r.length - 1] : n;
    },
    useMedium: function(f) {
      var g = l(f, s);
      return r.push(g), function() {
        r = r.filter(function(h) {
          return h !== g;
        });
      };
    },
    assignSyncMedium: function(f) {
      for (s = !0; r.length; ) {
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
      s = !0;
      var g = [];
      if (r.length) {
        var h = r;
        r = [], h.forEach(f), g = r;
      }
      var x = function() {
        var _ = g;
        g = [], _.forEach(f);
      }, S = function() {
        return Promise.resolve().then(x);
      };
      S(), r = {
        push: function(_) {
          g.push(_), S();
        },
        filter: function(_) {
          return g = g.filter(_), r;
        }
      };
    }
  };
  return d;
}
function rj(n) {
  n === void 0 && (n = {});
  var l = lj(null);
  return l.options = ti({ async: !0, ssr: !1 }, n), l;
}
var fb = function(n) {
  var l = n.sideCar, r = db(n, ["sideCar"]);
  if (!l)
    throw new Error("Sidecar: please provide `sideCar` property to import the right car");
  var s = l.read();
  if (!s)
    throw new Error("Sidecar medium not found");
  return y.createElement(s, ti({}, r));
};
fb.isSideCarExport = !0;
function oj(n, l) {
  return n.useMedium(l), fb;
}
var pb = rj(), Of = function() {
}, Oc = y.forwardRef(function(n, l) {
  var r = y.useRef(null), s = y.useState({
    onScrollCapture: Of,
    onWheelCapture: Of,
    onTouchMoveCapture: Of
  }), d = s[0], f = s[1], g = n.forwardProps, h = n.children, x = n.className, S = n.removeScrollBar, _ = n.enabled, v = n.shards, j = n.sideCar, E = n.noRelative, O = n.noIsolation, R = n.inert, k = n.allowPinchZoom, A = n.as, Y = A === void 0 ? "div" : A, U = n.gapMode, ee = db(n, ["forwardProps", "children", "className", "removeScrollBar", "enabled", "shards", "sideCar", "noRelative", "noIsolation", "inert", "allowPinchZoom", "as", "gapMode"]), z = j, V = ij([r, l]), B = ti(ti({}, ee), d);
  return y.createElement(
    y.Fragment,
    null,
    _ && y.createElement(z, { sideCar: pb, removeScrollBar: S, shards: v, noRelative: E, noIsolation: O, inert: R, setCallbacks: f, allowPinchZoom: !!k, lockRef: r, gapMode: U }),
    g ? y.cloneElement(y.Children.only(h), ti(ti({}, B), { ref: V })) : y.createElement(Y, ti({}, B, { className: x, ref: V }), h)
  );
});
Oc.defaultProps = {
  enabled: !0,
  removeScrollBar: !0,
  inert: !1
};
Oc.classNames = {
  fullWidth: mc,
  zeroRight: gc
};
var sj = function() {
  if (typeof __webpack_nonce__ < "u")
    return __webpack_nonce__;
};
function cj() {
  if (!document)
    return null;
  var n = document.createElement("style");
  n.type = "text/css";
  var l = sj();
  return l && n.setAttribute("nonce", l), n;
}
function uj(n, l) {
  n.styleSheet ? n.styleSheet.cssText = l : n.appendChild(document.createTextNode(l));
}
function dj(n) {
  var l = document.head || document.getElementsByTagName("head")[0];
  l.appendChild(n);
}
var fj = function() {
  var n = 0, l = null;
  return {
    add: function(r) {
      n == 0 && (l = cj()) && (uj(l, r), dj(l)), n++;
    },
    remove: function() {
      n--, !n && l && (l.parentNode && l.parentNode.removeChild(l), l = null);
    }
  };
}, pj = function() {
  var n = fj();
  return function(l, r) {
    y.useEffect(function() {
      return n.add(l), function() {
        n.remove();
      };
    }, [l && r]);
  };
}, gb = function() {
  var n = pj(), l = function(r) {
    var s = r.styles, d = r.dynamic;
    return n(s, d), null;
  };
  return l;
}, gj = {
  left: 0,
  top: 0,
  right: 0,
  gap: 0
}, Mf = function(n) {
  return parseInt(n || "", 10) || 0;
}, mj = function(n) {
  var l = window.getComputedStyle(document.body), r = l[n === "padding" ? "paddingLeft" : "marginLeft"], s = l[n === "padding" ? "paddingTop" : "marginTop"], d = l[n === "padding" ? "paddingRight" : "marginRight"];
  return [Mf(r), Mf(s), Mf(d)];
}, hj = function(n) {
  if (n === void 0 && (n = "margin"), typeof window > "u")
    return gj;
  var l = mj(n), r = document.documentElement.clientWidth, s = window.innerWidth;
  return {
    left: l[0],
    top: l[1],
    right: l[2],
    gap: Math.max(0, s - r + l[2] - l[0])
  };
}, yj = gb(), Xl = "data-scroll-locked", vj = function(n, l, r, s) {
  var d = n.left, f = n.top, g = n.right, h = n.gap;
  return r === void 0 && (r = "margin"), `
  .`.concat(WC, ` {
   overflow: hidden `).concat(s, `;
   padding-right: `).concat(h, "px ").concat(s, `;
  }
  body[`).concat(Xl, `] {
    overflow: hidden `).concat(s, `;
    overscroll-behavior: contain;
    `).concat([
    l && "position: relative ".concat(s, ";"),
    r === "margin" && `
    padding-left: `.concat(d, `px;
    padding-top: `).concat(f, `px;
    padding-right: `).concat(g, `px;
    margin-left:0;
    margin-top:0;
    margin-right: `).concat(h, "px ").concat(s, `;
    `),
    r === "padding" && "padding-right: ".concat(h, "px ").concat(s, ";")
  ].filter(Boolean).join(""), `
  }

  .`).concat(gc, ` {
    right: `).concat(h, "px ").concat(s, `;
  }

  .`).concat(mc, ` {
    margin-right: `).concat(h, "px ").concat(s, `;
  }

  .`).concat(gc, " .").concat(gc, ` {
    right: 0 `).concat(s, `;
  }

  .`).concat(mc, " .").concat(mc, ` {
    margin-right: 0 `).concat(s, `;
  }

  body[`).concat(Xl, `] {
    `).concat(ej, ": ").concat(h, `px;
  }
`);
}, Iv = function() {
  var n = parseInt(document.body.getAttribute(Xl) || "0", 10);
  return isFinite(n) ? n : 0;
}, xj = function() {
  y.useEffect(function() {
    return document.body.setAttribute(Xl, (Iv() + 1).toString()), function() {
      var n = Iv() - 1;
      n <= 0 ? document.body.removeAttribute(Xl) : document.body.setAttribute(Xl, n.toString());
    };
  }, []);
}, bj = function(n) {
  var l = n.noRelative, r = n.noImportant, s = n.gapMode, d = s === void 0 ? "margin" : s;
  xj();
  var f = y.useMemo(function() {
    return hj(d);
  }, [d]);
  return y.createElement(yj, { styles: vj(f, !l, d, r ? "" : "!important") });
}, ap = !1;
if (typeof window < "u")
  try {
    var ic = Object.defineProperty({}, "passive", {
      get: function() {
        return ap = !0, !0;
      }
    });
    window.addEventListener("test", ic, ic), window.removeEventListener("test", ic, ic);
  } catch {
    ap = !1;
  }
var Vl = ap ? { passive: !1 } : !1, Sj = function(n) {
  return n.tagName === "TEXTAREA";
}, mb = function(n, l) {
  if (!(n instanceof Element))
    return !1;
  var r = window.getComputedStyle(n);
  return (
    // not-not-scrollable
    r[l] !== "hidden" && // contains scroll inside self
    !(r.overflowY === r.overflowX && !Sj(n) && r[l] === "visible")
  );
}, _j = function(n) {
  return mb(n, "overflowY");
}, Cj = function(n) {
  return mb(n, "overflowX");
}, Bv = function(n, l) {
  var r = l.ownerDocument, s = l;
  do {
    typeof ShadowRoot < "u" && s instanceof ShadowRoot && (s = s.host);
    var d = hb(n, s);
    if (d) {
      var f = yb(n, s), g = f[1], h = f[2];
      if (g > h)
        return !0;
    }
    s = s.parentNode;
  } while (s && s !== r.body);
  return !1;
}, jj = function(n) {
  var l = n.scrollTop, r = n.scrollHeight, s = n.clientHeight;
  return [
    l,
    r,
    s
  ];
}, wj = function(n) {
  var l = n.scrollLeft, r = n.scrollWidth, s = n.clientWidth;
  return [
    l,
    r,
    s
  ];
}, hb = function(n, l) {
  return n === "v" ? _j(l) : Cj(l);
}, yb = function(n, l) {
  return n === "v" ? jj(l) : wj(l);
}, Rj = function(n, l) {
  return n === "h" && l === "rtl" ? -1 : 1;
}, Ej = function(n, l, r, s, d) {
  var f = Rj(n, window.getComputedStyle(l).direction), g = f * s, h = r.target, x = l.contains(h), S = !1, _ = g > 0, v = 0, j = 0;
  do {
    if (!h)
      break;
    var E = yb(n, h), O = E[0], R = E[1], k = E[2], A = R - k - f * O;
    (O || A) && hb(n, h) && (v += A, j += O);
    var Y = h.parentNode;
    h = Y && Y.nodeType === Node.DOCUMENT_FRAGMENT_NODE ? Y.host : Y;
  } while (
    // portaled content
    !x && h !== document.body || // self content
    x && (l.contains(h) || l === h)
  );
  return (_ && Math.abs(v) < 1 || !_ && Math.abs(j) < 1) && (S = !0), S;
}, ac = function(n) {
  return "changedTouches" in n ? [n.changedTouches[0].clientX, n.changedTouches[0].clientY] : [0, 0];
}, Vv = function(n) {
  return [n.deltaX, n.deltaY];
}, qv = function(n) {
  return n && "current" in n ? n.current : n;
}, Aj = function(n, l) {
  return n[0] === l[0] && n[1] === l[1];
}, zj = function(n) {
  return `
  .block-interactivity-`.concat(n, ` {pointer-events: none;}
  .allow-interactivity-`).concat(n, ` {pointer-events: all;}
`);
}, Tj = 0, ql = [];
function Nj(n) {
  var l = y.useRef([]), r = y.useRef([0, 0]), s = y.useRef(), d = y.useState(Tj++)[0], f = y.useState(gb)[0], g = y.useRef(n);
  y.useEffect(function() {
    g.current = n;
  }, [n]), y.useEffect(function() {
    if (n.inert) {
      document.body.classList.add("block-interactivity-".concat(d));
      var R = JC([n.lockRef.current], (n.shards || []).map(qv), !0).filter(Boolean);
      return R.forEach(function(k) {
        return k.classList.add("allow-interactivity-".concat(d));
      }), function() {
        document.body.classList.remove("block-interactivity-".concat(d)), R.forEach(function(k) {
          return k.classList.remove("allow-interactivity-".concat(d));
        });
      };
    }
  }, [n.inert, n.lockRef.current, n.shards]);
  var h = y.useCallback(function(R, k) {
    if ("touches" in R && R.touches.length === 2 || R.type === "wheel" && R.ctrlKey)
      return !g.current.allowPinchZoom;
    var A = ac(R), Y = r.current, U = "deltaX" in R ? R.deltaX : Y[0] - A[0], ee = "deltaY" in R ? R.deltaY : Y[1] - A[1], z, V = R.target, B = Math.abs(U) > Math.abs(ee) ? "h" : "v";
    if ("touches" in R && B === "h" && V.type === "range")
      return !1;
    var K = window.getSelection(), le = K && K.anchorNode, de = le ? le === V || le.contains(V) : !1;
    if (de)
      return !1;
    var ye = Bv(B, V);
    if (!ye)
      return !0;
    if (ye ? z = B : (z = B === "v" ? "h" : "v", ye = Bv(B, V)), !ye)
      return !1;
    if (!s.current && "changedTouches" in R && (U || ee) && (s.current = z), !z)
      return !0;
    var ue = s.current || z;
    return Ej(ue, k, R, ue === "h" ? U : ee);
  }, []), x = y.useCallback(function(R) {
    var k = R;
    if (!(!ql.length || ql[ql.length - 1] !== f)) {
      var A = "deltaY" in k ? Vv(k) : ac(k), Y = l.current.filter(function(z) {
        return z.name === k.type && (z.target === k.target || k.target === z.shadowParent) && Aj(z.delta, A);
      })[0];
      if (Y && Y.should) {
        k.cancelable && k.preventDefault();
        return;
      }
      if (!Y) {
        var U = (g.current.shards || []).map(qv).filter(Boolean).filter(function(z) {
          return z.contains(k.target);
        }), ee = U.length > 0 ? h(k, U[0]) : !g.current.noIsolation;
        ee && k.cancelable && k.preventDefault();
      }
    }
  }, []), S = y.useCallback(function(R, k, A, Y) {
    var U = { name: R, delta: k, target: A, should: Y, shadowParent: Dj(A) };
    l.current.push(U), setTimeout(function() {
      l.current = l.current.filter(function(ee) {
        return ee !== U;
      });
    }, 1);
  }, []), _ = y.useCallback(function(R) {
    r.current = ac(R), s.current = void 0;
  }, []), v = y.useCallback(function(R) {
    S(R.type, Vv(R), R.target, h(R, n.lockRef.current));
  }, []), j = y.useCallback(function(R) {
    S(R.type, ac(R), R.target, h(R, n.lockRef.current));
  }, []);
  y.useEffect(function() {
    return ql.push(f), n.setCallbacks({
      onScrollCapture: v,
      onWheelCapture: v,
      onTouchMoveCapture: j
    }), document.addEventListener("wheel", x, Vl), document.addEventListener("touchmove", x, Vl), document.addEventListener("touchstart", _, Vl), function() {
      ql = ql.filter(function(R) {
        return R !== f;
      }), document.removeEventListener("wheel", x, Vl), document.removeEventListener("touchmove", x, Vl), document.removeEventListener("touchstart", _, Vl);
    };
  }, []);
  var E = n.removeScrollBar, O = n.inert;
  return y.createElement(
    y.Fragment,
    null,
    O ? y.createElement(f, { styles: zj(d) }) : null,
    E ? y.createElement(bj, { noRelative: n.noRelative, gapMode: n.gapMode }) : null
  );
}
function Dj(n) {
  for (var l = null; n !== null; )
    n instanceof ShadowRoot && (l = n.host, n = n.host), n = n.parentNode;
  return l;
}
const Oj = oj(pb, Nj);
var vb = y.forwardRef(function(n, l) {
  return y.createElement(Oc, ti({}, n, { ref: l, sideCar: Oj }));
});
vb.classNames = Oc.classNames;
var Mj = Object.defineProperty, Ei = (n, l) => Mj(n, "name", { value: l, configurable: !0 }), ao = /* @__PURE__ */ new WeakMap(), lc = /* @__PURE__ */ new WeakMap(), kf = 0, Hf = /* @__PURE__ */ new Map(), kj = /* @__PURE__ */ new Set([
  //
  "link",
  "meta",
  "noscript",
  "script",
  "style",
  "template"
]), Hj = "[aria-live], [data-radix-aria-hidden-exclude]", lp = "radix-aria-hidden-exclude-mount", rp = "radix-aria-hidden-exclude-unmount";
function Uj(n) {
  n.dispatchEvent(new Event(lp, { bubbles: !0, composed: !0 }));
}
Ei(Uj, "notifyExcludedElementMounted");
function Lj(n) {
  n.dispatchEvent(
    new Event(rp, { bubbles: !0, composed: !0 })
  );
}
Ei(Lj, "notifyExcludedElementUnmounting");
function Up(n) {
  return n && (n.host || Up(n.parentNode));
}
Ei(Up, "unwrapHost");
function xb(n, l) {
  const r = /* @__PURE__ */ new Set();
  for (const s of l)
    if (n.contains(s))
      r.add(s);
    else {
      const d = Up(s);
      d && n.contains(d) && r.add(d);
    }
  return r;
}
Ei(xb, "correctTargets");
function Lp(n, l, r, s) {
  const d = xb(l, n), f = Hf.get(r) ?? /* @__PURE__ */ new WeakMap();
  Hf.set(r, f);
  const g = /* @__PURE__ */ new Set(), h = /* @__PURE__ */ new WeakSet(), x = new Set(d);
  for (const z of l.querySelectorAll(Hj))
    x.add(z);
  let S = /* @__PURE__ */ new Set(), _ = /* @__PURE__ */ new Set(), v = !1;
  return j(l, x), kf++, l.addEventListener(lp, A), l.addEventListener(rp, Y), () => {
    v = !0, l.removeEventListener(lp, A), l.removeEventListener(rp, Y);
    for (const z of g)
      O(z);
    kf--, kf || (ao = /* @__PURE__ */ new WeakMap(), lc = /* @__PURE__ */ new WeakMap(), Hf.clear());
  };
  function j(z, V) {
    S = /* @__PURE__ */ new Set(), _ = new Set(x);
    for (const B of V)
      U(B);
    ee(z), S.clear(), _.clear();
  }
  function E(z) {
    const V = z.getAttribute(s), B = s === "inert" ? V !== null : V !== null && V !== "false", K = (ao.get(z) || 0) + 1, le = (f.get(z) || 0) + 1;
    ao.set(z, K), f.set(z, le), g.add(z), K === 1 && B && lc.set(z, !0), le === 1 && z.setAttribute(r, "true"), B || z.setAttribute(s, "true");
  }
  function O(z) {
    const V = ao.get(z) - 1, B = f.get(z) - 1;
    ao.set(z, V), f.set(z, B), g.delete(z), V || (lc.has(z) || z.removeAttribute(s), lc.delete(z)), B || z.removeAttribute(r);
  }
  function R(z) {
    for (const V of x)
      if (z.contains(V))
        return !0;
    return !1;
  }
  function k(z) {
    for (const V of x)
      if (V.contains(z))
        return !0;
    return !1;
  }
  function A(z) {
    const V = z.target;
    let B = null, K = !1, le = V;
    for (; le && le !== l; ) {
      if (g.has(le)) {
        B = le;
        break;
      }
      h.has(le) && (K = !0), le = le.parentElement;
    }
    B ? (x.add(V), O(B), j(B, [V])) : K && x.add(V);
  }
  function Y(z) {
    const V = z.target;
    if (!x.has(V))
      return;
    const B = [];
    let K = V.parentElement;
    for (; K && K !== l; )
      B.push(K), K = K.parentElement;
    queueMicrotask(() => {
      if (v || V.isConnected)
        return;
      x.delete(V);
      let le = null;
      for (const de of B)
        if (de.isConnected) {
          if (R(de) || k(de))
            break;
          h.has(de) && (le = de);
        }
      if (le) {
        for (const de of g)
          le.contains(de) && O(de);
        E(le);
      }
    });
  }
  function U(z) {
    !z || S.has(z) || (S.add(z), U(z.parentNode));
  }
  function ee(z) {
    if (!(!z || _.has(z))) {
      h.add(z);
      for (const V of z.children)
        if (!kj.has(V.localName))
          if (S.has(V))
            ee(V);
          else
            try {
              E(V);
            } catch {
            }
    }
  }
}
Ei(Lp, "applyAttributeToOthers");
function Ip(n, l, r = "data-aria-hidden") {
  return Lp(n, l, r, "aria-hidden");
}
Ei(Ip, "hideOthers");
function bb(n, l, r = "data-inert-ed") {
  return Lp(n, l, r, "inert");
}
Ei(bb, "inertOthers");
function Sb() {
  return typeof HTMLElement < "u" && HTMLElement.prototype.hasOwnProperty("inert");
}
Ei(Sb, "supportsInert");
function Ij(n, l, r = "data-suppressed") {
  return (Sb() ? bb : Ip)(n, l, r);
}
Ei(Ij, "suppressOthers");
var Bj = Object.defineProperty, Kt = (n, l) => Bj(n, "name", { value: l, configurable: !0 }), Bp = "Dialog", [_b, Cb] = /* @__PURE__ */ Ap(Bp), [Vj, In] = _b(Bp), jb = /* @__PURE__ */ Kt((n) => {
  const {
    __scopeDialog: l,
    children: r,
    open: s,
    defaultOpen: d,
    onOpenChange: f,
    modal: g = !0
  } = n, h = y.useRef(null), x = y.useRef(null), { nodes: S, registry: _ } = eb(), [v, j] = Mx({
    prop: s,
    defaultProp: d ?? !1,
    onChange: f,
    caller: Bp
  }), E = Cc(), O = Cc(), [R, k] = y.useState(E), [A, Y] = y.useState(O), [U, ee] = y.useState(() => /* @__PURE__ */ new Set()), [z, V] = y.useState(0);
  return /* @__PURE__ */ u.jsx(
    Vj,
    {
      scope: l,
      triggerRef: h,
      contentRef: x,
      contentId: A || O,
      setContentId: Y,
      titleId: R || E,
      setTitleId: k,
      descriptionIds: U,
      setDescriptionIds: ee,
      titlePresent: z > 0,
      descriptionPresent: U.size > 0,
      setTitleCount: V,
      open: v,
      onOpenChange: j,
      onOpenToggle: y.useCallback(() => j((B) => !B), [j]),
      modal: g,
      branchNodes: S,
      branchRegistry: _,
      children: r
    }
  );
}, "Dialog"), qj = "DialogTrigger", Gj = /* @__PURE__ */ y.forwardRef(
  /* @__PURE__ */ Kt(function(l, r) {
    const { __scopeDialog: s, ...d } = l, f = In(qj, s), g = Ri(r, f.triggerRef);
    return /* @__PURE__ */ u.jsx(
      da.button,
      {
        type: "button",
        "aria-haspopup": "dialog",
        "aria-expanded": f.open,
        "aria-controls": f.open ? f.contentId : void 0,
        "data-state": Mc(f.open),
        ...d,
        ref: g,
        onClick: ii(l.onClick, f.onOpenToggle)
      }
    );
  }, "DialogTrigger")
), wb = "DialogPortal", [Fj, Rb] = _b(wb, {
  forceMount: void 0
}), Eb = /* @__PURE__ */ Kt((n) => {
  const { __scopeDialog: l, forceMount: r, children: s, container: d } = n, f = In(wb, l);
  return /* @__PURE__ */ u.jsx(Fj, { scope: l, forceMount: r, children: y.Children.map(s, (g) => /* @__PURE__ */ u.jsx(Mp, { present: r || f.open, children: /* @__PURE__ */ u.jsx(PC, { asChild: !0, container: d, children: g }) })) });
}, "DialogPortal"), op = "DialogOverlay", Ab = /* @__PURE__ */ y.forwardRef(
  /* @__PURE__ */ Kt(function(l, r) {
    const s = Rb(op, l.__scopeDialog), { forceMount: d = s.forceMount, ...f } = l, g = In(op, l.__scopeDialog);
    return g.modal ? /* @__PURE__ */ u.jsx(Mp, { present: d || g.open, children: /* @__PURE__ */ u.jsx($j, { ...f, ref: r }) }) : null;
  }, "DialogOverlay")
), Kj = /* @__PURE__ */ Np("DialogOverlay.RemoveScroll"), $j = /* @__PURE__ */ y.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Kt(function(l, r) {
    const { __scopeDialog: s, ...d } = l, f = In(op, s), g = Xx(), h = Ri(r, g);
    return (
      // Make sure `Content` is scrollable even when it doesn't live inside
      // `RemoveScroll` (eg. when `Overlay` and `Content` are siblings). Nested
      // layers are registered as branches and added as shards so they remain
      // scrollable too. See https://github.com/radix-ui/primitives/issues/3423
      /* @__PURE__ */ u.jsx(
        vb,
        {
          as: Kj,
          allowPinchZoom: !0,
          shards: y.useMemo(
            () => [f.contentRef, ...f.branchNodes.map((x) => ({ current: x }))],
            [f.contentRef, f.branchNodes]
          ),
          children: /* @__PURE__ */ u.jsx(
            da.div,
            {
              "data-state": Mc(f.open),
              ...d,
              ref: h,
              style: { pointerEvents: "auto", ...d.style }
            }
          )
        }
      )
    );
  }, "DialogOverlayImpl")
), go = "DialogContent", zb = /* @__PURE__ */ y.forwardRef(
  /* @__PURE__ */ Kt(function(l, r) {
    const s = Rb(go, l.__scopeDialog), { forceMount: d = s.forceMount, ...f } = l, g = In(go, l.__scopeDialog);
    return /* @__PURE__ */ u.jsx(Mp, { present: d || g.open, children: g.modal ? /* @__PURE__ */ u.jsx(Yj, { ...f, ref: r }) : /* @__PURE__ */ u.jsx(Pj, { ...f, ref: r }) });
  }, "DialogContent")
), Yj = /* @__PURE__ */ y.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Kt(function(l, r) {
    const s = In(go, l.__scopeDialog), d = y.useRef(null), f = Ri(r, s.contentRef, d);
    return y.useEffect(() => {
      const g = d.current;
      if (g) {
        const h = g.ownerDocument;
        return Ip(/* @__PURE__ */ new Set([g]), h.body);
      }
    }, []), /* @__PURE__ */ u.jsx(
      Tb,
      {
        ...l,
        ref: f,
        trapFocus: s.open,
        disableOutsidePointerEvents: s.open,
        onCloseAutoFocus: ii(l.onCloseAutoFocus, (g) => {
          var h;
          g.preventDefault(), (h = s.triggerRef.current) == null || h.focus();
        }),
        onPointerDownOutside: ii(l.onPointerDownOutside, (g) => {
          const h = g.detail.originalEvent, x = h.button === 0 && h.ctrlKey === !0;
          (h.button === 2 || x) && g.preventDefault();
        }),
        onFocusOutside: ii(
          l.onFocusOutside,
          (g) => g.preventDefault()
        )
      }
    );
  }, "DialogContentModal")
), Pj = /* @__PURE__ */ y.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Kt(function(l, r) {
    const s = In(go, l.__scopeDialog), d = y.useRef(!1), f = y.useRef(!1);
    return /* @__PURE__ */ u.jsx(
      Tb,
      {
        ...l,
        ref: r,
        trapFocus: !1,
        disableOutsidePointerEvents: !1,
        onCloseAutoFocus: (g) => {
          var h, x;
          (h = l.onCloseAutoFocus) == null || h.call(l, g), g.defaultPrevented || (d.current || (x = s.triggerRef.current) == null || x.focus(), g.preventDefault()), d.current = !1, f.current = !1;
        },
        onInteractOutside: (g) => {
          var S, _;
          (S = l.onInteractOutside) == null || S.call(l, g), g.defaultPrevented || (d.current = !0, g.detail.originalEvent.type === "pointerdown" && (f.current = !0));
          const h = g.target;
          ((_ = s.triggerRef.current) == null ? void 0 : _.contains(h)) && g.preventDefault(), g.detail.originalEvent.type === "focusin" && f.current && g.preventDefault();
        }
      }
    );
  }, "DialogContentNonModal")
), Tb = /* @__PURE__ */ y.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Kt(function(l, r) {
    const {
      __scopeDialog: s,
      trapFocus: d,
      onOpenAutoFocus: f,
      onCloseAutoFocus: g,
      "aria-describedby": h,
      children: x,
      id: S,
      ..._
    } = l, v = In(go, s);
    Hp();
    const { setContentId: j } = v;
    return Ln(() => (j(kc(S) || void 0), () => j(void 0)), [S, j]), /* @__PURE__ */ u.jsx(Wx, { registry: v.branchRegistry, children: /* @__PURE__ */ u.jsx(
      FC,
      {
        asChild: !0,
        loop: !0,
        trapped: d,
        branches: v.branchNodes,
        onMountAutoFocus: f,
        onUnmountAutoFocus: g,
        children: /* @__PURE__ */ u.jsx(
          VC,
          {
            role: "dialog",
            id: v.contentId,
            "aria-labelledby": v.titlePresent ? v.titleId : void 0,
            "aria-describedby": v.descriptionPresent ? Ob(h, ...v.descriptionIds) : h,
            "data-state": Mc(v.open),
            ..._,
            ref: r,
            deferPointerDownOutside: !0,
            onDismiss: () => v.onOpenChange(!1),
            children: x
          }
        )
      }
    ) });
  }, "DialogContentImpl")
), Nb = /* @__PURE__ */ y.forwardRef(
  /* @__PURE__ */ Kt(function(l, r) {
    const { __scopeDialog: s, id: d, ...f } = l, g = In("DialogTitle", s), { setTitleCount: h, setTitleId: x } = g;
    return Ln(() => (h((S) => S + 1), () => h((S) => S - 1)), [h]), Ln(() => (x(kc(d) || void 0), () => x(void 0)), [d, x]), /* @__PURE__ */ u.jsx(da.h2, { id: g.titleId, ...f, ref: r });
  }, "DialogTitle")
), Db = /* @__PURE__ */ y.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Kt(function(l, r) {
    const { __scopeDialog: s, id: d, ...f } = l, g = In("DialogDescription", s), { setDescriptionIds: h } = g, x = Cc(), S = kc(d) || x;
    return Ln(() => (h((_) => {
      if (_.has(S))
        return _;
      const v = new Set(_);
      return v.add(S), v;
    }), () => {
      h((_) => {
        const v = new Set(_);
        return v.delete(S), v.size === _.size ? _ : v;
      });
    }), [h, S]), /* @__PURE__ */ u.jsx(da.p, { id: S, ...f, ref: r });
  }, "DialogDescription")
), Xj = "DialogClose", Vp = /* @__PURE__ */ y.forwardRef(
  /* @__PURE__ */ Kt(function(l, r) {
    const { __scopeDialog: s, ...d } = l, f = In(Xj, s);
    return /* @__PURE__ */ u.jsx(
      da.button,
      {
        type: "button",
        ...d,
        ref: r,
        onClick: ii(l.onClick, () => f.onOpenChange(!1))
      }
    );
  }, "DialogClose")
);
function Ob(...n) {
  const l = /* @__PURE__ */ new Set();
  for (const r of n)
    if (typeof r == "string")
      for (const s of r.trim().split(/\s+/))
        s && l.add(s);
  return l.size > 0 ? Array.from(l).join(" ") : void 0;
}
Kt(Ob, "concatAriaDescribedby");
function Mc(n) {
  return n ? "open" : "closed";
}
Kt(Mc, "getState");
function kc(n) {
  return typeof n == "number" ? String(n) : n;
}
Kt(kc, "toValidId");
var Zj = Object.defineProperty, Ai = (n, l) => Zj(n, "name", { value: l, configurable: !0 }), Qj = "AlertDialog", [Jj, X2] = /* @__PURE__ */ Ap(Qj, [
  Cb
]), zi = Cb(), Wj = /* @__PURE__ */ Ai((n) => {
  const { __scopeAlertDialog: l, ...r } = n, s = zi(l);
  return /* @__PURE__ */ u.jsx(jb, { ...s, ...r, modal: !0 });
}, "AlertDialog");
y.forwardRef(
  /* @__PURE__ */ Ai(function(l, r) {
    const { __scopeAlertDialog: s, ...d } = l, f = zi(s);
    return /* @__PURE__ */ u.jsx(Gj, { ...f, ...d, ref: r });
  }, "AlertDialogTrigger")
);
var ew = /* @__PURE__ */ Ai((n) => {
  const { __scopeAlertDialog: l, ...r } = n, s = zi(l);
  return /* @__PURE__ */ u.jsx(Eb, { ...s, ...r });
}, "AlertDialogPortal"), tw = y.forwardRef(
  /* @__PURE__ */ Ai(function(l, r) {
    const { __scopeAlertDialog: s, ...d } = l, f = zi(s);
    return /* @__PURE__ */ u.jsx(Ab, { ...f, ...d, ref: r });
  }, "AlertDialogOverlay")
), nw = "AlertDialogContent", [iw, aw] = Jj(nw), lw = y.forwardRef(
  /* @__PURE__ */ Ai(function(l, r) {
    const { __scopeAlertDialog: s, children: d, ...f } = l, g = zi(s), h = y.useRef(null), x = Ri(r, h), S = y.useRef(null);
    return /* @__PURE__ */ u.jsx(iw, { scope: s, cancelRef: S, children: /* @__PURE__ */ u.jsx(
      zb,
      {
        role: "alertdialog",
        ...g,
        ...f,
        ref: x,
        onOpenAutoFocus: ii(f.onOpenAutoFocus, (_) => {
          var v;
          _.preventDefault(), (v = S.current) == null || v.focus({ preventScroll: !0 });
        }),
        onPointerDownOutside: (_) => _.preventDefault(),
        onInteractOutside: (_) => _.preventDefault(),
        children: d
      }
    ) });
  }, "AlertDialogContent")
), rw = y.forwardRef(
  /* @__PURE__ */ Ai(function(l, r) {
    const { __scopeAlertDialog: s, ...d } = l, f = zi(s);
    return /* @__PURE__ */ u.jsx(Nb, { ...f, ...d, ref: r });
  }, "AlertDialogTitle")
), ow = y.forwardRef(/* @__PURE__ */ Ai(function(l, r) {
  const { __scopeAlertDialog: s, ...d } = l, f = zi(s);
  return /* @__PURE__ */ u.jsx(Db, { ...f, ...d, ref: r });
}, "AlertDialogDescription")), sw = y.forwardRef(
  /* @__PURE__ */ Ai(function(l, r) {
    const { __scopeAlertDialog: s, ...d } = l, f = zi(s);
    return /* @__PURE__ */ u.jsx(Vp, { ...f, ...d, ref: r });
  }, "AlertDialogAction")
), cw = "AlertDialogCancel", uw = y.forwardRef(
  /* @__PURE__ */ Ai(function(l, r) {
    const { __scopeAlertDialog: s, ...d } = l, { cancelRef: f } = aw(cw, s), g = zi(s), h = Ri(r, f);
    return /* @__PURE__ */ u.jsx(Vp, { ...g, ...d, ref: h });
  }, "AlertDialogCancel")
);
const te = fx.forwardRef(
  function({ className: l = "", variant: r = "secondary", ...s }, d) {
    return /* @__PURE__ */ u.jsx("button", { ref: d, className: `pi-button pi-button--${r} ${l}`, ...s });
  }
);
function tt({ className: n = "", ...l }) {
  return /* @__PURE__ */ u.jsx("input", { className: `pi-input ${n}`, ...l });
}
function jt({ className: n = "", ...l }) {
  return /* @__PURE__ */ u.jsx("select", { className: `pi-select ${n}`, ...l });
}
function jc({ className: n = "", ...l }) {
  return /* @__PURE__ */ u.jsx("textarea", { className: `pi-textarea ${n}`, ...l });
}
function oa({ tone: n, children: l }) {
  return /* @__PURE__ */ u.jsx("span", { className: `pi-badge pi-badge--${n}`, children: l });
}
function Te({ label: n, help: l, error: r, htmlFor: s, children: d }) {
  const f = `${s}-help`, g = `${s}-error`, h = r ? g : l ? f : void 0, x = y.isValidElement(d) ? y.cloneElement(d, {
    "aria-describedby": [d.props["aria-describedby"], h].filter(Boolean).join(" ") || void 0
  }) : d;
  return /* @__PURE__ */ u.jsxs("div", { className: "pi-field", children: [
    /* @__PURE__ */ u.jsx("label", { className: "pi-label", htmlFor: s, children: n }),
    x,
    r ? /* @__PURE__ */ u.jsx("p", { className: "pi-field-error", id: g, role: "alert", children: r }) : l ? /* @__PURE__ */ u.jsx("p", { className: "pi-field-help", id: f, children: l }) : null
  ] });
}
const Ut = jb;
function Lt({ title: n, description: l, closeLabel: r, children: s, kind: d = "dialog" }) {
  return /* @__PURE__ */ u.jsxs(Eb, { children: [
    /* @__PURE__ */ u.jsx(Ab, { className: "pi-overlay" }),
    /* @__PURE__ */ u.jsxs(zb, { className: d === "drawer" ? "pi-drawer" : d === "wide" ? "pi-dialog pi-dialog--wide" : "pi-dialog", children: [
      /* @__PURE__ */ u.jsxs("div", { className: "pi-dialog-heading", children: [
        /* @__PURE__ */ u.jsxs("div", { children: [
          /* @__PURE__ */ u.jsx(Nb, { className: "pi-dialog-title", children: n }),
          l ? /* @__PURE__ */ u.jsx(Db, { className: "pi-dialog-description", children: l }) : null
        ] }),
        /* @__PURE__ */ u.jsx(Vp, { className: "pi-icon-button", "aria-label": r, children: /* @__PURE__ */ u.jsx(nC, { "aria-hidden": "true", size: 18 }) })
      ] }),
      s
    ] })
  ] });
}
const Ka = Wj, $a = uw, tr = sw;
function Ya({ title: n, description: l, children: r }) {
  return /* @__PURE__ */ u.jsxs(ew, { children: [
    /* @__PURE__ */ u.jsx(tw, { className: "pi-overlay" }),
    /* @__PURE__ */ u.jsxs(lw, { className: "pi-alert-dialog", children: [
      /* @__PURE__ */ u.jsx(rw, { className: "pi-dialog-title", children: n }),
      /* @__PURE__ */ u.jsx(ow, { className: "pi-dialog-description", children: l }),
      r
    ] })
  ] });
}
const dw = {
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
  no: "No"
}, fw = {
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
  no: "いいえ"
}, pw = {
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
  no: "否"
}, gw = {
  "en-US": dw,
  "zh-CN": pw,
  "ja-JP": fw
};
function mw(n) {
  const l = n.trim().toLowerCase();
  return l === "zh" || l.startsWith("zh-") ? "zh-CN" : l === "ja" || l.startsWith("ja-") ? "ja-JP" : "en-US";
}
function Co(n) {
  const l = mw(n), r = gw[l];
  return {
    locale: l,
    text(s, d = {}) {
      return Object.entries(d).reduce(
        (f, [g, h]) => f.replaceAll(`{${g}}`, String(h)),
        r[s]
      );
    },
    date(s) {
      return new Intl.DateTimeFormat(l, { dateStyle: "medium", timeStyle: "short" }).format(new Date(s));
    }
  };
}
const La = {
  search: "identity.users.search",
  create: "identity.users.create",
  invite: "identity.users.invite",
  resendInvitation: "identity.users.invitation_resend",
  disableImpact: "identity.users.disable_impact",
  disable: "identity.users.disable",
  enable: "identity.users.enable"
}, Mb = ["employee", "contractor", "partner_staff", "temporary"], hc = "/praxis/management/members", kb = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/, Gv = /^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/, Fv = ["id", "user_id", "name", "email", "account_type", "reporting_path", "status", "version", "created_at", "updated_at"], hw = ["given_name", "middle_name", "family_name", "name_prefix", "name_suffix", "native_name", "name_locale", "phone", "locale", "timezone", "org_id", "support_org_id", "manager_user_id", "worker_no", "worker_type", "work_status", "start_date", "end_date"];
class yw {
  constructor(l) {
    this.host = l;
  }
  async list(l = {}, r) {
    var f;
    const s = new URLSearchParams({ limit: "50" });
    l.after && s.set("after", l.after), (f = l.search) != null && f.trim() && s.set("search", l.search.trim()), l.status && s.set("status", l.status);
    const d = await this.host.request({
      audience: et,
      path: `${hc}?${s.toString()}`,
      init: { method: "GET", headers: { Accept: "application/json" }, signal: r }
    });
    return vw(await Ve(d, 512 * 1024));
  }
  async get(l, r) {
    const s = await this.host.request({
      audience: et,
      path: rc(l),
      init: { method: "GET", headers: { Accept: "application/json" }, signal: r }
    });
    return Hc(await Ve(s, 64 * 1024));
  }
  async invite(l) {
    const r = await this.host.request({
      audience: et,
      path: `${hc}/invitations`,
      init: { method: "POST", headers: $v(), body: JSON.stringify(Kv(l)) }
    });
    return bw(await Ve(r, 96 * 1024));
  }
  async create(l) {
    const r = await this.host.request({
      audience: et,
      path: hc,
      init: { method: "POST", headers: $v(), body: JSON.stringify(Kv(l)) }
    });
    return xw(await Ve(r, 96 * 1024));
  }
  async resendInvitation(l) {
    const r = await this.host.request({
      audience: et,
      path: `${rc(l)}/invitation`,
      init: { method: "POST", headers: Yv() }
    }), s = await Ve(r, 16 * 1024);
    return (!ua(s) || !mo(s, ["status", "expires_at"]) || s.status !== "sent") && ut(), { status: "sent", expiresAtMillis: wc(s.expires_at) };
  }
  async disableImpact(l) {
    const r = await this.host.request({
      audience: et,
      path: `${rc(l)}/disable-impact`,
      init: { method: "GET", headers: { Accept: "application/json" } }
    }), s = await Ve(r, 128 * 1024);
    return (!ua(s) || !mo(s, ["user_id", "profile_bindings", "active_entitlement_role_ids", "sessions_will_be_revoked", "business_facts_preserved"]) || s.user_id !== l || !ww(s.profile_bindings, 1e3) || !Rw(s.active_entitlement_role_ids, 1e3) || typeof s.sessions_will_be_revoked != "boolean" || typeof s.business_facts_preserved != "boolean") && ut(), {
      userId: l,
      profileBindingCount: s.profile_bindings.length,
      activeRoleCount: s.active_entitlement_role_ids.length,
      sessionsWillBeRevoked: s.sessions_will_be_revoked,
      businessFactsPreserved: s.business_facts_preserved
    };
  }
  async setStatus(l, r) {
    const s = await this.host.request({
      audience: et,
      path: `${rc(l)}/${r === "active" ? "enable" : "disable"}`,
      init: { method: "POST", headers: Yv() }
    });
    await po(s);
  }
}
function rc(n) {
  if (!kb.test(n)) throw new Ne(400, "invalid_request");
  return `${hc}/${encodeURIComponent(n)}`;
}
function Kv(n) {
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
function $v() {
  return new Headers({
    Accept: "application/json",
    "Content-Type": "application/json",
    "Idempotency-Key": `praxis-identity_member_${crypto.randomUUID()}`
  });
}
function Yv() {
  return new Headers({ Accept: "application/json", "Idempotency-Key": `praxis-identity_member_action_${crypto.randomUUID()}` });
}
function vw(n) {
  return (!ua(n) || !(mo(n, ["items", "page_size", "total", "has_next"]) || mo(n, ["items", "page_size", "total", "has_next", "next_id"])) || !Array.isArray(n.items) || n.items.length > 100 || !jw(n.page_size, 1, 100) || !Cw(n.total) || n.total < n.items.length || typeof n.has_next != "boolean") && ut(), (n.has_next && !jo(n.next_id) || !n.has_next && n.next_id !== void 0) && ut(), {
    items: n.items.map(Hc),
    total: n.total,
    hasNext: n.has_next,
    ...typeof n.next_id == "string" ? { nextCursor: n.next_id } : {}
  };
}
function Hc(n) {
  return (!ua(n) || !Fv.every((l) => Object.prototype.hasOwnProperty.call(n, l)) || !Object.keys(n).every((l) => Fv.includes(l) || hw.includes(l)) || !Pv(n.id) || !jo(n.user_id) || !$l(n.name, 1, 256) || !_w(n.email) || n.account_type !== "human" || !$l(n.reporting_path, 1, 2048) || n.status !== "active" && n.status !== "disabled" || !Pv(n.version)) && ut(), Sw(n), {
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
    createdAtMillis: wc(n.created_at),
    updatedAtMillis: wc(n.updated_at)
  };
}
function xw(n) {
  (!ua(n) || !Object.prototype.hasOwnProperty.call(n, "initial_password") || !Object.prototype.hasOwnProperty.call(n, "must_change_password") || typeof n.initial_password != "string" || n.initial_password.length < 1 || n.initial_password.length > 1024 || n.initial_password.includes("\0") || n.must_change_password !== !0) && ut();
  const l = Hb(n, ["initial_password", "must_change_password"]);
  return { member: Hc(l), initialPassword: n.initial_password, mustChangePassword: !0 };
}
function bw(n) {
  (!ua(n) || !Object.prototype.hasOwnProperty.call(n, "invitation")) && ut();
  const l = Object.prototype.hasOwnProperty.call(n, "delivery_error"), r = Hb(n, ["invitation", ...l ? ["delivery_error"] : []]);
  (!ua(n.invitation) || !mo(n.invitation, ["status", "expires_at"]) || n.invitation.status !== "sent" && n.invitation.status !== "failed" || l && !jo(n.delivery_error)) && ut();
  const s = n.invitation.expires_at === "" ? void 0 : wc(n.invitation.expires_at);
  return n.invitation.status === "sent" && s === void 0 && ut(), {
    member: Hc(r),
    deliveryStatus: n.invitation.status,
    ...s === void 0 ? {} : { expiresAtMillis: s },
    ...typeof n.delivery_error == "string" ? { deliveryError: n.delivery_error } : {}
  };
}
function Sw(n) {
  for (const l of ["given_name", "middle_name", "family_name", "name_prefix", "name_suffix", "native_name"])
    n[l] !== void 0 && !$l(n[l], 1, 256) && ut();
  n.name_locale !== void 0 && (typeof n.name_locale != "string" || !Gv.test(n.name_locale)) && ut(), n.phone !== void 0 && !$l(n.phone, 1, 64) && ut(), n.locale !== void 0 && (typeof n.locale != "string" || !Gv.test(n.locale)) && ut(), n.timezone !== void 0 && !$l(n.timezone, 1, 128) && ut();
  for (const l of ["org_id", "support_org_id", "manager_user_id"])
    n[l] !== void 0 && !jo(n[l]) && ut();
  n.worker_no !== void 0 && !$l(n.worker_no, 1, 128) && ut(), n.worker_type !== void 0 && !Mb.includes(n.worker_type) && ut(), n.work_status !== void 0 && !["pending", "active", "suspended", "terminated"].includes(String(n.work_status)) && ut();
  for (const l of ["start_date", "end_date"])
    n[l] !== void 0 && (typeof n[l] != "string" || !/^\d{4}-\d{2}-\d{2}$/.test(n[l])) && ut();
}
function Hb(n, l) {
  return Object.fromEntries(Object.entries(n).filter(([r]) => !l.includes(r)));
}
function wc(n) {
  (typeof n != "string" || n.length < 1 || n.length > 64) && ut();
  const l = Date.parse(n);
  return Number.isFinite(l) || ut(), l;
}
function _w(n) {
  return typeof n == "string" && n.length >= 3 && n.length <= 320 && /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(n);
}
function jo(n) {
  return typeof n == "string" && kb.test(n);
}
function $l(n, l, r) {
  return typeof n == "string" && n.length >= l && n.length <= r && !/[\u0000\r\n<>]/.test(n);
}
function Pv(n) {
  return typeof n == "number" && Number.isSafeInteger(n) && n > 0;
}
function Cw(n) {
  return typeof n == "number" && Number.isSafeInteger(n) && n >= 0;
}
function jw(n, l, r) {
  return typeof n == "number" && Number.isSafeInteger(n) && n >= l && n <= r;
}
function ww(n, l) {
  return Array.isArray(n) && n.length <= l && n.every(ua);
}
function Rw(n, l) {
  return Array.isArray(n) && n.length <= l && n.every(jo);
}
function mo(n, l) {
  return Object.keys(n).length === l.length && l.every((s) => Object.prototype.hasOwnProperty.call(n, s));
}
function ua(n) {
  return typeof n == "object" && n !== null && !Array.isArray(n);
}
function ut() {
  throw new Ne(502, "invalid_response");
}
const Yl = {
  read: "identity.organization_units.list",
  get: "identity.organization_units.get",
  create: "identity.organization_units.create",
  update: "identity.organization_units.update"
}, Ub = [
  "company",
  "division",
  "department",
  "team",
  "region",
  "store",
  "warehouse"
], Uf = "/praxis/management/organization-units/", Ew = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/, Lb = /^(?:empty|[a-f0-9]{64})$/;
class qp {
  constructor(l) {
    this.host = l;
  }
  async list(l) {
    const r = await this.host.request({
      audience: et,
      path: Uf,
      init: { method: "GET", headers: { Accept: "application/json" }, signal: l }
    }), s = await Ve(r, 512 * 1024);
    return (!Array.isArray(s) || s.length > 2e3) && sa(), s.map(Qv);
  }
  async create(l) {
    const r = `orgunit_${crypto.randomUUID().replaceAll("-", "")}`, s = Xv("organization-unit-create", "empty"), d = await this.host.request({
      audience: et,
      path: Uf,
      init: {
        method: "POST",
        headers: s.headers,
        body: JSON.stringify(zw(r, l, "active"))
      }
    });
    return Zv(d, await Ve(d, 64 * 1024), r), r;
  }
  async update(l, r) {
    var S;
    const s = `${Uf}${encodeURIComponent(l.organizationUnitId)}`, d = await this.host.request({
      audience: et,
      path: s,
      init: { method: "GET", headers: { Accept: "application/json" } }
    }), f = Qv(await Ve(d, 64 * 1024));
    if (f.organizationUnitId !== l.organizationUnitId && sa(), !Aw(l, f)) throw new Ne(409, "resource_conflict");
    const g = ((S = d.headers.get("X-Resource-Hash")) == null ? void 0 : S.trim()) ?? "";
    (!Lb.test(g) || g === "empty") && sa();
    const h = Xv("organization-unit-update", g), x = await this.host.request({
      audience: et,
      path: s,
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
    return Zv(x, await Ve(x, 64 * 1024), l.organizationUnitId), l.organizationUnitId;
  }
}
function Aw(n, l) {
  return n.databaseId === l.databaseId && n.organizationUnitId === l.organizationUnitId && n.code === l.code && n.name === l.name && n.nodeType === l.nodeType && n.parentId === l.parentId && n.path === l.path && n.depth === l.depth && n.sortOrder === l.sortOrder && n.status === l.status && n.ancestorIds.length === l.ancestorIds.length && n.ancestorIds.every((r, s) => r === l.ancestorIds[s]);
}
function Xv(n, l) {
  const r = `praxis-identity_${n}_${crypto.randomUUID()}`;
  return {
    headers: new Headers({
      Accept: "application/json",
      "Content-Type": "application/json",
      "Builder-Task-ID": `${n}.${r}`,
      "Idempotency-Key": r,
      "Expected-Schema-Hash": l
    })
  };
}
function zw(n, l, r) {
  return {
    organization_unit_id: n,
    code: l.code,
    name: l.name,
    node_type: l.nodeType,
    ...l.parentId ? { parent_id: l.parentId } : {},
    ancestor_ids: [],
    depth: 0,
    sort_order: l.sortOrder,
    status: r
  };
}
function Zv(n, l, r) {
  var d;
  const s = ((d = n.headers.get("X-Resource-Hash")) == null ? void 0 : d.trim()) ?? "";
  if ((!Lb.test(s) || s === "empty") && sa(), yc(l) && Ib(l, ["resource", "resource_hash"])) {
    (l.resource_hash !== s || !yc(l.resource) || l.resource.organization_unit_id !== r) && sa();
    return;
  }
  (!yc(l) || l.organization_unit_id !== r) && sa();
}
function Qv(n) {
  yc(n) || sa();
  const l = Object.prototype.hasOwnProperty.call(n, "parent_id"), r = ["id", "organization_unit_id", "code", "name", "node_type", ...l ? ["parent_id"] : [], "path", "ancestor_ids", "depth", "sort_order", "status"];
  return (!Ib(n, r) || !Jv(n.id) || !Lf(n.organization_unit_id) || !If(n.code, 1, 128) || !If(n.name, 1, 256) || !Ub.includes(n.node_type) || l && n.parent_id !== null && !Lf(n.parent_id) || !If(n.path, 1, 2048) || !Array.isArray(n.ancestor_ids) || n.ancestor_ids.length > 64 || !n.ancestor_ids.every(Lf) || !Jv(n.depth) || n.depth > 64 || !Tw(n.sort_order, -1e6, 1e6) || n.status !== "active" && n.status !== "disabled") && sa(), {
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
function Lf(n) {
  return typeof n == "string" && Ew.test(n);
}
function If(n, l, r) {
  return typeof n == "string" && n.length >= l && n.length <= r && !/[\u0000\r\n<>]/.test(n);
}
function Jv(n) {
  return typeof n == "number" && Number.isSafeInteger(n) && n >= 0;
}
function Tw(n, l, r) {
  return typeof n == "number" && Number.isSafeInteger(n) && n >= l && n <= r;
}
function Ib(n, l) {
  return Object.keys(n).length === l.length && l.every((s) => Object.prototype.hasOwnProperty.call(n, s));
}
function yc(n) {
  return typeof n == "object" && n !== null && !Array.isArray(n);
}
function sa() {
  throw new Ne(502, "invalid_response");
}
function Nw({ host: n }) {
  const l = y.useMemo(() => Co(n.locale), [n.locale]), r = y.useMemo(() => new yw(n), [n]), s = y.useMemo(() => new qp(n), [n]), d = n.hasCapability(La.search), f = n.hasCapability(Yl.read), g = n.hasCapability(La.invite) && f, h = n.hasCapability(La.create) && f, x = n.hasCapability(La.resendInvitation), S = n.hasCapability(La.disable) && n.hasCapability(La.disableImpact), _ = n.hasCapability(La.enable), [v, j] = y.useState("loading"), [E, O] = y.useState(), [R, k] = y.useState(), [A, Y] = y.useState({ items: [], total: 0, hasNext: !1 }), [U, ee] = y.useState([]), [z, V] = y.useState(!1), [B, K] = y.useState(""), [le, de] = y.useState(""), [ye, ue] = y.useState("all"), [Ee, De] = y.useState(), [Oe, Q] = y.useState([]), [q, Z] = y.useState(0), [se, me] = y.useState(), [Ae, He] = y.useState(), [st, b] = y.useState(), [I, P] = y.useState(), [ae, ge] = y.useState(), [Se, Ce] = y.useState(!1), [re, fe] = y.useState(), it = y.useRef(0);
  y.useEffect(() => {
    const W = ++it.current, Re = new AbortController();
    return O(void 0), d ? (j("loading"), r.list({ after: Ee, search: le, ...ye === "all" ? {} : { status: ye } }, Re.signal).then((dt) => {
      it.current !== W || Re.signal.aborted || (Y(dt), j("ready"));
    }).catch((dt) => {
      if (it.current !== W || Re.signal.aborted) return;
      const en = dt instanceof Ne ? dt : new Ne(0, "network_error");
      O(en), j(en.status === 403 ? "denied" : "error");
    }), () => Re.abort()) : (Y({ items: [], total: 0, hasNext: !1 }), j("denied"), () => Re.abort());
  }, [r, Ee, d, q, le, ye]), y.useEffect(() => {
    if (!f) {
      ee([]);
      return;
    }
    const W = new AbortController();
    return s.list(W.signal).then((Re) => {
      ee(Re.filter((dt) => dt.status === "active").sort((dt, en) => dt.path.localeCompare(en.path))), V(!1);
    }).catch(() => {
      W.signal.aborted || V(!0);
    }), () => W.abort();
  }, [f, s]);
  const It = y.useMemo(() => new Map(U.map((W) => [W.organizationUnitId, W.name])), [U]), X = (W) => me(W), _e = y.useMemo(() => [
    {
      accessorKey: "name",
      header: l.text("member"),
      cell: ({ row: W }) => /* @__PURE__ */ u.jsxs("span", { className: "pi-member-name", children: [
        /* @__PURE__ */ u.jsx("i", { "aria-hidden": "true", children: /* @__PURE__ */ u.jsx(_c, { size: 15 }) }),
        /* @__PURE__ */ u.jsxs("span", { children: [
          /* @__PURE__ */ u.jsx("strong", { children: W.original.name }),
          /* @__PURE__ */ u.jsx("small", { children: W.original.email })
        ] })
      ] })
    },
    { id: "organization", header: l.text("memberOrganization"), cell: ({ row: W }) => /* @__PURE__ */ u.jsx("span", { children: W.original.organizationId ? It.get(W.original.organizationId) ?? W.original.organizationId : l.text("notAssigned") }) },
    { id: "worker", header: l.text("memberWorkerType"), cell: ({ row: W }) => l.text(Gp(W.original.workerType)) },
    { id: "status", header: l.text("status"), cell: ({ row: W }) => /* @__PURE__ */ u.jsx(sp, { status: W.original.status, i18n: l }) },
    { accessorKey: "updatedAtMillis", header: l.text("updated"), cell: ({ getValue: W }) => /* @__PURE__ */ u.jsx("span", { className: "pi-date", children: l.date(Number(W())) }) },
    {
      id: "actions",
      header: () => /* @__PURE__ */ u.jsx("span", { className: "pi-sr-only", children: l.text("actions") }),
      cell: ({ row: W }) => /* @__PURE__ */ u.jsx(te, { variant: "ghost", className: "pi-row-action", "aria-label": `${l.text("memberDetails")}: ${W.original.name}`, onClick: (Re) => {
        Re.stopPropagation(), X(W.original);
      }, children: /* @__PURE__ */ u.jsx(xo, { "aria-hidden": "true", size: 18 }) })
    }
  ], [l, It]), J = vo({ data: A.items, columns: _e, getCoreRowModel: yo() }), ne = () => {
    De(void 0), Q([]), Z((W) => W + 1);
  }, Qe = (W) => {
    W.preventDefault(), de(B.trim()), De(void 0), Q([]);
  }, Mt = async (W) => {
    if (k(void 0), Ae === "invite") {
      const Re = await r.invite(W);
      He(void 0), me(Re.member), fe(Re.deliveryStatus === "sent" && Re.expiresAtMillis ? l.text("memberInvitationSent", { date: l.date(Re.expiresAtMillis) }) : l.text("memberInvitationFailed", { code: Re.deliveryError ?? "delivery_failed" }));
    } else {
      const Re = await r.create(W);
      He(void 0), me(void 0), b({ member: Re.member, password: Re.initialPassword });
    }
    ne();
  }, Bt = async (W) => {
    const Re = W.status === "active" ? "disabled" : "active";
    if (k(void 0), Re === "active") {
      P({ member: W, next: Re });
      return;
    }
    Ce(!0);
    try {
      const dt = await r.disableImpact(W.userId);
      P({ member: W, next: Re, impact: dt });
    } catch (dt) {
      k(vc(dt));
    } finally {
      Ce(!1);
    }
  }, Bn = async () => {
    if (I)
      try {
        await r.setStatus(I.member.userId, I.next), fe(l.text(I.next === "active" ? "memberEnabled" : "memberDisabled")), P(void 0), me(void 0), ne();
      } catch (W) {
        k(vc(W)), P(void 0);
      }
  }, zn = async () => {
    if (ae)
      try {
        const W = await r.resendInvitation(ae.userId);
        fe(l.text("memberInvitationSent", { date: l.date(W.expiresAtMillis) })), ge(void 0);
      } catch (W) {
        k(vc(W)), ge(void 0);
      }
  };
  return /* @__PURE__ */ u.jsxs("main", { className: "pi-page", lang: l.locale, children: [
    /* @__PURE__ */ u.jsxs("header", { className: "pi-page-header", children: [
      /* @__PURE__ */ u.jsxs("div", { children: [
        /* @__PURE__ */ u.jsx("p", { className: "pi-eyebrow", children: "Praxis Identity" }),
        /* @__PURE__ */ u.jsx("h1", { children: l.text("membersTitle") }),
        /* @__PURE__ */ u.jsx("p", { className: "pi-page-description", children: l.text("membersDescription") })
      ] }),
      /* @__PURE__ */ u.jsxs("div", { className: "pi-heading-actions", children: [
        /* @__PURE__ */ u.jsxs(te, { disabled: !h || z || U.length === 0, onClick: () => He("direct"), title: h ? void 0 : l.text("permissionDeniedAction"), children: [
          /* @__PURE__ */ u.jsx(Ba, { "aria-hidden": "true", size: 17 }),
          l.text("createMemberDirectly")
        ] }),
        /* @__PURE__ */ u.jsxs(te, { variant: "primary", disabled: !g || z || U.length === 0, onClick: () => He("invite"), title: g ? void 0 : l.text("permissionDeniedAction"), children: [
          /* @__PURE__ */ u.jsx(wp, { "aria-hidden": "true", size: 17 }),
          l.text("inviteMember")
        ] })
      ] })
    ] }),
    /* @__PURE__ */ u.jsxs("section", { className: "pi-authority", "aria-labelledby": "pi-member-authority-title", children: [
      /* @__PURE__ */ u.jsx(ni, { "aria-hidden": "true", size: 19 }),
      /* @__PURE__ */ u.jsxs("div", { children: [
        /* @__PURE__ */ u.jsx("h2", { id: "pi-member-authority-title", children: l.text("memberAuthorityTitle") }),
        /* @__PURE__ */ u.jsx("p", { children: l.text("memberAuthorityBody") })
      ] }),
      /* @__PURE__ */ u.jsxs("span", { className: "pi-read-only", children: [
        /* @__PURE__ */ u.jsx(_c, { "aria-hidden": "true", size: 14 }),
        l.text("humanAccountsOnly")
      ] })
    ] }),
    re ? /* @__PURE__ */ u.jsxs("div", { className: "pi-notice pi-notice--success", role: "status", children: [
      /* @__PURE__ */ u.jsx(Tc, { "aria-hidden": "true", size: 18 }),
      /* @__PURE__ */ u.jsx("span", { children: re }),
      /* @__PURE__ */ u.jsx("button", { onClick: () => fe(void 0), "aria-label": l.text("close"), children: "×" })
    ] }) : null,
    R ? /* @__PURE__ */ u.jsxs("div", { className: "pi-inline-error pi-page-error", role: "alert", children: [
      /* @__PURE__ */ u.jsx(Rt, { "aria-hidden": "true", size: 17 }),
      cp(R, l)
    ] }) : null,
    z ? /* @__PURE__ */ u.jsxs("div", { className: "pi-inline-error pi-page-error", role: "alert", children: [
      /* @__PURE__ */ u.jsx(Rt, { "aria-hidden": "true", size: 17 }),
      l.text("memberOrganizationsUnavailable")
    ] }) : null,
    /* @__PURE__ */ u.jsxs("section", { className: "pi-workspace", "aria-label": l.text("membersTitle"), children: [
      /* @__PURE__ */ u.jsxs("div", { className: "pi-toolbar", children: [
        /* @__PURE__ */ u.jsxs("form", { className: "pi-search", onSubmit: Qe, children: [
          /* @__PURE__ */ u.jsx("span", { className: "pi-sr-only", children: l.text("memberSearchLabel") }),
          /* @__PURE__ */ u.jsx(Wl, { "aria-hidden": "true", size: 16 }),
          /* @__PURE__ */ u.jsx("input", { value: B, maxLength: 256, onChange: (W) => K(W.target.value), placeholder: l.text("memberSearchPlaceholder"), "aria-label": l.text("memberSearchLabel") })
        ] }),
        /* @__PURE__ */ u.jsxs("label", { className: "pi-filter", children: [
          /* @__PURE__ */ u.jsx("span", { children: l.text("memberStatusFilter") }),
          /* @__PURE__ */ u.jsxs(jt, { value: ye, onChange: (W) => {
            ue(W.target.value), De(void 0), Q([]);
          }, children: [
            /* @__PURE__ */ u.jsx("option", { value: "all", children: l.text("allMemberStatuses") }),
            /* @__PURE__ */ u.jsx("option", { value: "active", children: l.text("active") }),
            /* @__PURE__ */ u.jsx("option", { value: "disabled", children: l.text("memberDisabledStatus") })
          ] })
        ] }),
        /* @__PURE__ */ u.jsx("span", { className: "pi-current-page", children: l.text("memberCount", { visible: A.items.length, total: A.total }) }),
        /* @__PURE__ */ u.jsxs(te, { variant: "ghost", onClick: () => Z((W) => W + 1), disabled: v === "loading", children: [
          /* @__PURE__ */ u.jsx(So, { "aria-hidden": "true", size: 16 }),
          l.text("refresh")
        ] })
      ] }),
      /* @__PURE__ */ u.jsxs("div", { className: "pi-table-region", "aria-live": "polite", "aria-busy": v === "loading", children: [
        v === "loading" ? /* @__PURE__ */ u.jsx(oc, { kind: "loading", title: l.text("membersLoading") }) : null,
        v === "denied" ? /* @__PURE__ */ u.jsx(oc, { kind: "error", title: l.text("membersForbidden") }) : null,
        v === "error" ? /* @__PURE__ */ u.jsx(oc, { kind: "error", title: cp(E, l), action: /* @__PURE__ */ u.jsx(te, { onClick: () => Z((W) => W + 1), children: l.text("retry") }) }) : null,
        v === "ready" && A.items.length === 0 ? /* @__PURE__ */ u.jsx(oc, { kind: "empty", title: le || ye !== "all" ? l.text("memberNoMatchesTitle") : l.text("memberEmptyTitle"), body: le || ye !== "all" ? l.text("memberNoMatchesBody") : l.text("memberEmptyBody"), action: !le && ye === "all" && g ? /* @__PURE__ */ u.jsx(te, { variant: "primary", onClick: () => He("invite"), children: l.text("inviteMember") }) : void 0 }) : null,
        v === "ready" && A.items.length > 0 ? /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
          /* @__PURE__ */ u.jsxs("table", { className: "pi-table", children: [
            /* @__PURE__ */ u.jsx("thead", { children: J.getHeaderGroups().map((W) => /* @__PURE__ */ u.jsx("tr", { children: W.headers.map((Re) => /* @__PURE__ */ u.jsx("th", { children: Re.isPlaceholder ? null : ai(Re.column.columnDef.header, Re.getContext()) }, Re.id)) }, W.id)) }),
            /* @__PURE__ */ u.jsx("tbody", { children: J.getRowModel().rows.map((W) => /* @__PURE__ */ u.jsx("tr", { tabIndex: 0, onClick: () => X(W.original), onKeyDown: (Re) => {
              Re.key === "Enter" && X(W.original);
            }, children: W.getVisibleCells().map((Re) => /* @__PURE__ */ u.jsx("td", { children: ai(Re.column.columnDef.cell, Re.getContext()) }, Re.id)) }, W.original.userId)) })
          ] }),
          /* @__PURE__ */ u.jsx("div", { className: "pi-mobile-list", children: A.items.map((W) => /* @__PURE__ */ u.jsxs("button", { className: "pi-mobile-card", onClick: () => X(W), children: [
            /* @__PURE__ */ u.jsxs("span", { children: [
              /* @__PURE__ */ u.jsx("strong", { children: W.name }),
              /* @__PURE__ */ u.jsx(sp, { status: W.status, i18n: l })
            ] }),
            /* @__PURE__ */ u.jsx("small", { children: W.email }),
            /* @__PURE__ */ u.jsx("small", { children: W.organizationId ? It.get(W.organizationId) ?? W.organizationId : l.text("notAssigned") })
          ] }, W.userId)) })
        ] }) : null
      ] }),
      v === "ready" && (Oe.length > 0 || A.hasNext) ? /* @__PURE__ */ u.jsxs("div", { className: "pi-pagination", children: [
        /* @__PURE__ */ u.jsx("span", { children: l.text("pageNumber", { page: Oe.length + 1 }) }),
        /* @__PURE__ */ u.jsxs("div", { children: [
          /* @__PURE__ */ u.jsxs(te, { disabled: Oe.length === 0, onClick: () => {
            const W = [...Oe];
            De(W.pop()), Q(W);
          }, children: [
            /* @__PURE__ */ u.jsx(Ac, { "aria-hidden": "true", size: 16 }),
            l.text("previousPage")
          ] }),
          /* @__PURE__ */ u.jsxs(te, { disabled: !A.hasNext || !A.nextCursor, onClick: () => {
            Q((W) => [...W, Ee]), De(A.nextCursor);
          }, children: [
            l.text("nextPage"),
            /* @__PURE__ */ u.jsx(zc, { "aria-hidden": "true", size: 16 })
          ] })
        ] })
      ] }) : null
    ] }),
    /* @__PURE__ */ u.jsx(
      Ow,
      {
        member: se,
        organizationName: se != null && se.organizationId ? It.get(se.organizationId) : void 0,
        i18n: l,
        canResend: x,
        canChangeStatus: (se == null ? void 0 : se.status) === "active" ? S : _,
        actionBusy: Se,
        onClose: () => me(void 0),
        onResend: (W) => ge(W),
        onStatus: (W) => void Bt(W)
      }
    ),
    /* @__PURE__ */ u.jsx(Dw, { mode: Ae, organizations: U, i18n: l, onClose: () => He(void 0), onSave: Mt }),
    /* @__PURE__ */ u.jsx(Mw, { value: I, i18n: l, onClose: () => P(void 0), onConfirm: () => void Bn() }),
    /* @__PURE__ */ u.jsx(kw, { member: ae, i18n: l, onClose: () => ge(void 0), onConfirm: () => void zn() }),
    /* @__PURE__ */ u.jsx(Hw, { value: st, i18n: l, onClose: () => b(void 0) })
  ] });
}
function Dw({ mode: n, organizations: l, i18n: r, onClose: s, onSave: d }) {
  const [f, g] = y.useState(() => Wv(r)), [h, x] = y.useState({}), [S, _] = y.useState(), [v, j] = y.useState(!1);
  y.useEffect(() => {
    n && (g(Wv(r)), x({}), _(void 0), j(!1));
  }, [r, n]);
  const E = (R, k) => g((A) => ({ ...A, [R]: k })), O = async (R) => {
    var A;
    R.preventDefault();
    const k = Uw(f, r);
    if (x(k), !(Object.keys(k).length > 0)) {
      j(!0), _(void 0);
      try {
        await d({ ...f, name: f.name.trim(), email: f.email.trim(), workerNumber: ((A = f.workerNumber) == null ? void 0 : A.trim()) || void 0 });
      } catch (Y) {
        _(vc(Y)), j(!1);
      }
    }
  };
  return /* @__PURE__ */ u.jsx(Ut, { open: !!n, onOpenChange: (R) => {
    !R && !v && s();
  }, children: n ? /* @__PURE__ */ u.jsx(Lt, { title: r.text(n === "invite" ? "inviteMemberTitle" : "createMemberTitle"), description: r.text(n === "invite" ? "inviteMemberDescription" : "createMemberDescription"), closeLabel: r.text("close"), children: /* @__PURE__ */ u.jsxs("form", { className: "pi-form", onSubmit: O, children: [
    n === "direct" ? /* @__PURE__ */ u.jsxs("div", { className: "pi-sensitive-note", children: [
      /* @__PURE__ */ u.jsx(bo, { "aria-hidden": "true", size: 18 }),
      /* @__PURE__ */ u.jsxs("span", { children: [
        /* @__PURE__ */ u.jsx("strong", { children: r.text("directCreateWarningTitle") }),
        /* @__PURE__ */ u.jsx("small", { children: r.text("directCreateWarningBody") })
      ] })
    ] }) : null,
    /* @__PURE__ */ u.jsxs("div", { className: "pi-form-grid", children: [
      /* @__PURE__ */ u.jsx(Te, { label: r.text("memberName"), help: r.text("memberNameHelp"), error: h.name, htmlFor: "pi-member-name", children: /* @__PURE__ */ u.jsx(tt, { id: "pi-member-name", autoFocus: !0, value: f.name, maxLength: 256, onChange: (R) => E("name", R.target.value) }) }),
      /* @__PURE__ */ u.jsx(Te, { label: r.text("memberEmail"), help: r.text("memberEmailHelp"), error: h.email, htmlFor: "pi-member-email", children: /* @__PURE__ */ u.jsx(tt, { id: "pi-member-email", type: "email", value: f.email, maxLength: 320, onChange: (R) => E("email", R.target.value) }) }),
      /* @__PURE__ */ u.jsx(Te, { label: r.text("memberOrganization"), help: r.text("memberOrganizationHelp"), error: h.organizationId, htmlFor: "pi-member-org", children: /* @__PURE__ */ u.jsxs(jt, { id: "pi-member-org", value: f.organizationId, onChange: (R) => E("organizationId", R.target.value), children: [
        /* @__PURE__ */ u.jsx("option", { value: "", children: r.text("selectOrganization") }),
        l.map((R) => /* @__PURE__ */ u.jsxs("option", { value: R.organizationUnitId, children: [
          "—".repeat(Math.min(R.depth, 6)),
          " ",
          R.name,
          " · ",
          R.code
        ] }, R.organizationUnitId))
      ] }) }),
      /* @__PURE__ */ u.jsx(Te, { label: r.text("memberWorkerType"), help: r.text("memberWorkerTypeHelp"), htmlFor: "pi-member-worker-type", children: /* @__PURE__ */ u.jsx(jt, { id: "pi-member-worker-type", value: f.workerType, onChange: (R) => E("workerType", R.target.value), children: Mb.map((R) => /* @__PURE__ */ u.jsx("option", { value: R, children: r.text(Gp(R)) }, R)) }) }),
      /* @__PURE__ */ u.jsx(Te, { label: r.text("memberWorkerNumber"), help: r.text("memberWorkerNumberHelp"), error: h.workerNumber, htmlFor: "pi-member-worker-number", children: /* @__PURE__ */ u.jsx(tt, { id: "pi-member-worker-number", value: f.workerNumber ?? "", maxLength: 128, onChange: (R) => E("workerNumber", R.target.value || void 0) }) }),
      /* @__PURE__ */ u.jsx(Te, { label: r.text("memberLocale"), help: r.text("memberLocaleHelp"), htmlFor: "pi-member-locale", children: /* @__PURE__ */ u.jsxs(jt, { id: "pi-member-locale", value: f.locale, onChange: (R) => E("locale", R.target.value), children: [
        /* @__PURE__ */ u.jsx("option", { value: "en-US", children: "English" }),
        /* @__PURE__ */ u.jsx("option", { value: "zh-CN", children: "简体中文" }),
        /* @__PURE__ */ u.jsx("option", { value: "ja-JP", children: "日本語" })
      ] }) })
    ] }),
    S ? /* @__PURE__ */ u.jsxs("div", { className: "pi-inline-error", role: "alert", children: [
      /* @__PURE__ */ u.jsx(Rt, { "aria-hidden": "true", size: 17 }),
      cp(S, r)
    ] }) : null,
    /* @__PURE__ */ u.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ u.jsx(te, { type: "button", onClick: s, disabled: v, children: r.text("cancel") }),
      /* @__PURE__ */ u.jsx(te, { type: "submit", variant: "primary", disabled: v, children: v ? r.text("savingMember") : r.text(n === "invite" ? "sendInvitation" : "createMemberDirectly") })
    ] })
  ] }) }) : null });
}
function Ow({ member: n, organizationName: l, i18n: r, canResend: s, canChangeStatus: d, actionBusy: f, onClose: g, onResend: h, onStatus: x }) {
  return /* @__PURE__ */ u.jsx(Ut, { open: !!n, onOpenChange: (S) => {
    S || g();
  }, children: n ? /* @__PURE__ */ u.jsxs(Lt, { kind: "drawer", title: n.name, description: n.email, closeLabel: r.text("close"), children: [
    /* @__PURE__ */ u.jsxs("div", { className: "pi-drawer-body", children: [
      /* @__PURE__ */ u.jsx(sp, { status: n.status, i18n: r }),
      /* @__PURE__ */ u.jsx(ia, { label: r.text("memberIdentifier"), value: n.userId, code: !0 }),
      /* @__PURE__ */ u.jsx(ia, { label: r.text("memberOrganization"), value: l ?? n.organizationId ?? r.text("notAssigned") }),
      n.organizationId ? /* @__PURE__ */ u.jsx(ia, { label: r.text("organizationIdentifier"), value: n.organizationId, code: !0 }) : null,
      /* @__PURE__ */ u.jsx(ia, { label: r.text("memberWorkerType"), value: r.text(Gp(n.workerType)) }),
      /* @__PURE__ */ u.jsx(ia, { label: r.text("memberWorkerNumber"), value: n.workerNumber ?? r.text("notAssigned"), code: !!n.workerNumber }),
      /* @__PURE__ */ u.jsx(ia, { label: r.text("memberLocale"), value: n.locale ?? r.text("notAssigned") }),
      /* @__PURE__ */ u.jsx(ia, { label: r.text("created"), value: r.date(n.createdAtMillis) }),
      /* @__PURE__ */ u.jsx(ia, { label: r.text("updated"), value: r.date(n.updatedAtMillis) })
    ] }),
    s || d ? /* @__PURE__ */ u.jsxs("div", { className: "pi-drawer-actions", children: [
      s ? /* @__PURE__ */ u.jsxs(te, { onClick: () => h(n), children: [
        /* @__PURE__ */ u.jsx(wp, { "aria-hidden": "true", size: 16 }),
        r.text("resendInvitation")
      ] }) : null,
      d ? /* @__PURE__ */ u.jsx(te, { variant: n.status === "active" ? "danger" : "primary", disabled: f, onClick: () => x(n), children: n.status === "active" ? r.text("disableMember") : r.text("enableMember") }) : null
    ] }) : null
  ] }) : null });
}
function Mw({ value: n, i18n: l, onClose: r, onConfirm: s }) {
  const d = (n == null ? void 0 : n.next) === "disabled";
  return /* @__PURE__ */ u.jsx(Ka, { open: !!n, onOpenChange: (f) => {
    f || r();
  }, children: n ? /* @__PURE__ */ u.jsxs(Ya, { title: l.text(d ? "disableMemberTitle" : "enableMemberTitle"), description: l.text(d ? "disableMemberDescription" : "enableMemberDescription"), children: [
    /* @__PURE__ */ u.jsxs("div", { className: "pi-impact-key", children: [
      /* @__PURE__ */ u.jsx(_c, { "aria-hidden": "true", size: 17 }),
      /* @__PURE__ */ u.jsx("strong", { children: n.member.name }),
      /* @__PURE__ */ u.jsx("code", { children: n.member.email }),
      n.impact ? /* @__PURE__ */ u.jsx("small", { children: l.text("disableMemberImpact", { sessions: n.impact.sessionsWillBeRevoked ? 1 : 0, roles: n.impact.activeRoleCount, profiles: n.impact.profileBindingCount }) }) : null
    ] }),
    /* @__PURE__ */ u.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ u.jsx($a, { asChild: !0, children: /* @__PURE__ */ u.jsx(te, { children: l.text("cancel") }) }),
      /* @__PURE__ */ u.jsx(tr, { asChild: !0, children: /* @__PURE__ */ u.jsx(te, { variant: d ? "danger" : "primary", onClick: s, children: l.text(d ? "disableMember" : "enableMember") }) })
    ] })
  ] }) : null });
}
function kw({ member: n, i18n: l, onClose: r, onConfirm: s }) {
  return /* @__PURE__ */ u.jsx(Ka, { open: !!n, onOpenChange: (d) => {
    d || r();
  }, children: n ? /* @__PURE__ */ u.jsxs(Ya, { title: l.text("resendInvitationTitle"), description: l.text("resendInvitationDescription"), children: [
    /* @__PURE__ */ u.jsxs("div", { className: "pi-impact-key", children: [
      /* @__PURE__ */ u.jsx(wp, { "aria-hidden": "true", size: 17 }),
      /* @__PURE__ */ u.jsx("strong", { children: n.name }),
      /* @__PURE__ */ u.jsx("code", { children: n.email }),
      /* @__PURE__ */ u.jsx("small", { children: l.text("resendInvitationImpact") })
    ] }),
    /* @__PURE__ */ u.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ u.jsx($a, { asChild: !0, children: /* @__PURE__ */ u.jsx(te, { children: l.text("cancel") }) }),
      /* @__PURE__ */ u.jsx(tr, { asChild: !0, children: /* @__PURE__ */ u.jsx(te, { variant: "primary", onClick: s, children: l.text("resendInvitation") }) })
    ] })
  ] }) : null });
}
function Hw({ value: n, i18n: l, onClose: r }) {
  const [s, d] = y.useState(!1);
  y.useEffect(() => d(!1), [n]);
  const f = async () => {
    if (n)
      try {
        await navigator.clipboard.writeText(n.password), d(!0);
      } catch {
        d(!1);
      }
  };
  return /* @__PURE__ */ u.jsx(Ut, { open: !!n, onOpenChange: (g) => {
    g || r();
  }, children: n ? /* @__PURE__ */ u.jsxs(Lt, { title: l.text("initialPasswordTitle"), description: l.text("initialPasswordDescription"), closeLabel: l.text("close"), children: [
    /* @__PURE__ */ u.jsxs("div", { className: "pi-secret-once", children: [
      /* @__PURE__ */ u.jsxs("span", { children: [
        /* @__PURE__ */ u.jsx(bo, { "aria-hidden": "true", size: 18 }),
        l.text("shownOnce")
      ] }),
      /* @__PURE__ */ u.jsx("code", { children: n.password }),
      /* @__PURE__ */ u.jsxs(te, { type: "button", onClick: () => void f(), children: [
        /* @__PURE__ */ u.jsx(jx, { "aria-hidden": "true", size: 16 }),
        l.text(s ? "copied" : "copyPassword")
      ] }),
      /* @__PURE__ */ u.jsx("small", { children: l.text("initialPasswordMember", { name: n.member.name, email: n.member.email }) })
    ] }),
    /* @__PURE__ */ u.jsx("div", { className: "pi-dialog-actions", children: /* @__PURE__ */ u.jsx(te, { variant: "primary", onClick: r, children: l.text("passwordSavedClose") }) })
  ] }) : null });
}
function ia({ label: n, value: l, code: r = !1 }) {
  return /* @__PURE__ */ u.jsxs("div", { className: "pi-definition", children: [
    /* @__PURE__ */ u.jsx("span", { className: "pi-definition-label", children: n }),
    r ? /* @__PURE__ */ u.jsx("code", { className: "pi-code", children: l }) : /* @__PURE__ */ u.jsx("span", { children: l })
  ] });
}
function sp({ status: n, i18n: l }) {
  return /* @__PURE__ */ u.jsx(oa, { tone: n === "active" ? "success" : "neutral", children: l.text(n === "active" ? "active" : "memberDisabledStatus") });
}
function oc({ kind: n, title: l, body: r, action: s }) {
  return /* @__PURE__ */ u.jsxs("div", { className: `pi-state pi-state--${n}`, role: n === "error" ? "alert" : "status", children: [
    n === "loading" ? /* @__PURE__ */ u.jsx("span", { className: "pi-spinner" }) : n === "error" ? /* @__PURE__ */ u.jsx(Rt, { "aria-hidden": "true", size: 24 }) : /* @__PURE__ */ u.jsx(_c, { "aria-hidden": "true", size: 26 }),
    /* @__PURE__ */ u.jsx("strong", { children: l }),
    r ? /* @__PURE__ */ u.jsx("p", { children: r }) : null,
    s
  ] });
}
function Wv(n) {
  return { name: "", email: "", organizationId: "", workerType: "employee", locale: n.locale };
}
function Uw(n, l) {
  const r = {};
  return ex(n.name, 1, 256) || (r.name = l.text("invalidMemberName")), (!/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(n.email.trim()) || n.email.length > 320) && (r.email = l.text("invalidMemberEmail")), n.organizationId || (r.organizationId = l.text("memberOrganizationRequired")), n.workerNumber && !ex(n.workerNumber, 1, 128) && (r.workerNumber = l.text("invalidWorkerNumber")), r;
}
function ex(n, l, r) {
  const s = n.trim();
  return s.length >= l && s.length <= r && !/[\u0000\r\n<>]/.test(s);
}
function Gp(n) {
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
function cp(n, l) {
  return n ? n.status === 401 ? l.text("memberSessionExpired") : n.status === 403 ? l.text("membersForbidden") : n.status === 404 ? l.text("memberNotFound") : n.status === 409 || n.status === 412 ? l.text("memberConflict") : l.text("genericMemberError") : l.text("genericMemberError");
}
function vc(n) {
  return n instanceof Ne ? n : new Ne(0, "network_error");
}
function Lw({ host: n }) {
  const l = y.useMemo(() => Co(n.locale), [n.locale]), r = y.useMemo(() => new qp(n), [n]), s = n.hasCapability(Yl.read), d = n.hasCapability(Yl.create), f = n.hasCapability(Yl.get) && n.hasCapability(Yl.update), [g, h] = y.useState("loading"), [x, S] = y.useState(), [_, v] = y.useState([]), [j, E] = y.useState(""), [O, R] = y.useState("all"), [k, A] = y.useState(), [Y, U] = y.useState(), [ee, z] = y.useState(), [V, B] = y.useState(), K = y.useRef(0), le = y.useRef(null), de = y.useCallback(async () => {
    const q = ++K.current;
    if (h("loading"), S(void 0), !s) {
      v([]), h("denied");
      return;
    }
    try {
      const Z = await r.list();
      if (K.current !== q) return;
      const se = Z.sort(Vb);
      return v(se), h("ready"), se;
    } catch (Z) {
      if (K.current !== q) return;
      const se = Z instanceof Ne ? Z : new Ne(0, "network_error");
      S(se), h(se.status === 403 ? "denied" : "error");
      return;
    }
  }, [r, s]);
  y.useEffect(() => (de(), () => {
    K.current += 1;
  }), [de]);
  const ye = y.useMemo(() => {
    const q = j.trim().toLocaleLowerCase(l.locale);
    return _.filter((Z) => O !== "all" && Z.status !== O ? !1 : q ? [Z.name, Z.code, Z.nodeType, Z.path].some((se) => se.toLocaleLowerCase(l.locale).includes(q)) : !0);
  }, [l.locale, _, j, O]), ue = y.useCallback((q) => A(q), []), Ee = y.useMemo(() => [
    {
      accessorKey: "name",
      header: l.text("organization"),
      cell: ({ row: q }) => /* @__PURE__ */ u.jsxs("span", { className: "pi-organization-name", style: { paddingInlineStart: `${Math.min(q.original.depth, 8) * 14}px` }, children: [
        /* @__PURE__ */ u.jsx("i", { "aria-hidden": "true" }),
        /* @__PURE__ */ u.jsxs("span", { children: [
          /* @__PURE__ */ u.jsx("strong", { children: q.original.name }),
          /* @__PURE__ */ u.jsx("small", { children: q.original.organizationUnitId })
        ] })
      ] })
    },
    { accessorKey: "code", header: l.text("organizationCode"), cell: ({ getValue: q }) => /* @__PURE__ */ u.jsx("code", { className: "pi-code", children: String(q()) }) },
    { accessorKey: "nodeType", header: l.text("organizationType") },
    { accessorKey: "path", header: l.text("organizationPath"), cell: ({ getValue: q }) => /* @__PURE__ */ u.jsx("code", { className: "pi-code pi-org-path", children: String(q()) }) },
    { id: "status", header: l.text("status"), cell: ({ row: q }) => /* @__PURE__ */ u.jsx(up, { status: q.original.status, i18n: l }) },
    {
      id: "actions",
      header: () => /* @__PURE__ */ u.jsx("span", { className: "pi-sr-only", children: l.text("actions") }),
      cell: ({ row: q }) => /* @__PURE__ */ u.jsx(te, { variant: "ghost", className: "pi-row-action", "aria-label": `${l.text("organizationDetails")}: ${q.original.name}`, onClick: (Z) => {
        Z.stopPropagation(), ue(q.original);
      }, children: /* @__PURE__ */ u.jsx(xo, { "aria-hidden": "true", size: 18 }) })
    }
  ], [l, ue]), De = vo({ data: ye, columns: Ee, getCoreRowModel: yo() }), Oe = async (q) => {
    const Z = Y ? await r.update(Y, q) : await r.create(q);
    U(void 0), B(l.text("organizationSaved"));
    const se = await de();
    A(se == null ? void 0 : se.find((me) => me.organizationUnitId === Z));
  }, Q = async () => {
    if (!ee) return;
    const q = ee.status === "active" ? "disabled" : "active";
    try {
      await r.update(ee, Bb(ee, q)), z(void 0), A(void 0), B(l.text("organizationStatusUpdated")), await de();
    } catch (Z) {
      S(Z instanceof Ne ? Z : new Ne(0, "network_error")), z(void 0);
    }
  };
  return /* @__PURE__ */ u.jsxs("main", { className: "pi-page", lang: l.locale, children: [
    /* @__PURE__ */ u.jsxs("header", { className: "pi-page-header", children: [
      /* @__PURE__ */ u.jsxs("div", { children: [
        /* @__PURE__ */ u.jsx("p", { className: "pi-eyebrow", children: "Praxis Identity" }),
        /* @__PURE__ */ u.jsx("h1", { children: l.text("organizationsTitle") }),
        /* @__PURE__ */ u.jsx("p", { className: "pi-page-description", children: l.text("organizationsDescription") })
      ] }),
      /* @__PURE__ */ u.jsxs(te, { ref: le, variant: "primary", disabled: !d, onClick: () => U(null), title: d ? void 0 : l.text("permissionDeniedAction"), children: [
        /* @__PURE__ */ u.jsx(Ba, { "aria-hidden": "true", size: 17 }),
        l.text("createOrganization")
      ] })
    ] }),
    /* @__PURE__ */ u.jsxs("section", { className: "pi-authority", "aria-labelledby": "pi-organization-authority-title", children: [
      /* @__PURE__ */ u.jsx(ni, { "aria-hidden": "true", size: 19 }),
      /* @__PURE__ */ u.jsxs("div", { children: [
        /* @__PURE__ */ u.jsx("h2", { id: "pi-organization-authority-title", children: l.text("organizationAuthorityTitle") }),
        /* @__PURE__ */ u.jsx("p", { children: l.text("organizationAuthorityBody") })
      ] }),
      /* @__PURE__ */ u.jsxs("span", { className: "pi-read-only", children: [
        /* @__PURE__ */ u.jsx(tC, { "aria-hidden": "true", size: 14 }),
        l.text("tenantScoped")
      ] })
    ] }),
    V ? /* @__PURE__ */ u.jsxs("div", { className: "pi-notice pi-notice--success", role: "status", children: [
      /* @__PURE__ */ u.jsx(Tc, { "aria-hidden": "true", size: 18 }),
      /* @__PURE__ */ u.jsx("span", { children: V }),
      /* @__PURE__ */ u.jsx("button", { onClick: () => B(void 0), "aria-label": l.text("close"), children: "×" })
    ] }) : null,
    x && g === "ready" ? /* @__PURE__ */ u.jsxs("div", { className: "pi-inline-error", role: "alert", children: [
      /* @__PURE__ */ u.jsx(Rt, { "aria-hidden": "true", size: 17 }),
      dp(x, l)
    ] }) : null,
    /* @__PURE__ */ u.jsxs("section", { className: "pi-workspace", "aria-label": l.text("organizationsTitle"), children: [
      /* @__PURE__ */ u.jsxs("div", { className: "pi-toolbar", children: [
        /* @__PURE__ */ u.jsxs("label", { className: "pi-search", children: [
          /* @__PURE__ */ u.jsx("span", { className: "pi-sr-only", children: l.text("organizationSearchLabel") }),
          /* @__PURE__ */ u.jsx(Wl, { "aria-hidden": "true", size: 16 }),
          /* @__PURE__ */ u.jsx("input", { value: j, onChange: (q) => E(q.target.value), placeholder: l.text("organizationSearchPlaceholder") })
        ] }),
        /* @__PURE__ */ u.jsxs("label", { className: "pi-filter", children: [
          /* @__PURE__ */ u.jsx("span", { children: l.text("organizationStatusFilter") }),
          /* @__PURE__ */ u.jsxs(jt, { value: O, onChange: (q) => R(q.target.value), children: [
            /* @__PURE__ */ u.jsx("option", { value: "all", children: l.text("allOrganizationStatuses") }),
            /* @__PURE__ */ u.jsx("option", { value: "active", children: l.text("active") }),
            /* @__PURE__ */ u.jsx("option", { value: "disabled", children: l.text("organizationDisabled") })
          ] })
        ] }),
        /* @__PURE__ */ u.jsxs("span", { className: "pi-current-page", children: [
          ye.length,
          " / ",
          _.length
        ] }),
        /* @__PURE__ */ u.jsxs(te, { variant: "ghost", onClick: () => void de(), disabled: g === "loading", children: [
          /* @__PURE__ */ u.jsx(So, { "aria-hidden": "true", size: 16 }),
          l.text("refresh")
        ] })
      ] }),
      /* @__PURE__ */ u.jsxs("div", { className: "pi-table-region", "aria-live": "polite", "aria-busy": g === "loading", children: [
        g === "loading" ? /* @__PURE__ */ u.jsx(lo, { kind: "loading", title: l.text("organizationLoading") }) : null,
        g === "denied" ? /* @__PURE__ */ u.jsx(lo, { kind: "error", title: l.text("organizationForbidden") }) : null,
        g === "error" ? /* @__PURE__ */ u.jsx(lo, { kind: "error", title: dp(x, l), action: /* @__PURE__ */ u.jsx(te, { onClick: () => void de(), children: l.text("retry") }) }) : null,
        g === "ready" && _.length === 0 ? /* @__PURE__ */ u.jsx(lo, { kind: "empty", title: l.text("organizationEmptyTitle"), body: l.text("organizationEmptyBody"), action: d ? /* @__PURE__ */ u.jsx(te, { variant: "primary", onClick: () => U(null), children: l.text("createOrganization") }) : void 0 }) : null,
        g === "ready" && _.length > 0 && ye.length === 0 ? /* @__PURE__ */ u.jsx(lo, { kind: "empty", title: l.text("organizationNoMatchesTitle"), body: l.text("organizationNoMatchesBody") }) : null,
        g === "ready" && ye.length > 0 ? /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
          /* @__PURE__ */ u.jsxs("table", { className: "pi-table", children: [
            /* @__PURE__ */ u.jsx("thead", { children: De.getHeaderGroups().map((q) => /* @__PURE__ */ u.jsx("tr", { children: q.headers.map((Z) => /* @__PURE__ */ u.jsx("th", { children: Z.isPlaceholder ? null : ai(Z.column.columnDef.header, Z.getContext()) }, Z.id)) }, q.id)) }),
            /* @__PURE__ */ u.jsx("tbody", { children: De.getRowModel().rows.map((q) => /* @__PURE__ */ u.jsx("tr", { tabIndex: 0, onClick: () => ue(q.original), onKeyDown: (Z) => {
              Z.key === "Enter" && ue(q.original);
            }, children: q.getVisibleCells().map((Z) => /* @__PURE__ */ u.jsx("td", { children: ai(Z.column.columnDef.cell, Z.getContext()) }, Z.id)) }, q.original.organizationUnitId)) })
          ] }),
          /* @__PURE__ */ u.jsx("div", { className: "pi-mobile-list", children: ye.map((q) => /* @__PURE__ */ u.jsxs("button", { className: "pi-mobile-card", onClick: () => ue(q), children: [
            /* @__PURE__ */ u.jsxs("span", { children: [
              /* @__PURE__ */ u.jsx("strong", { children: q.name }),
              /* @__PURE__ */ u.jsx(up, { status: q.status, i18n: l })
            ] }),
            /* @__PURE__ */ u.jsxs("small", { children: [
              q.code,
              " · ",
              q.nodeType
            ] }),
            /* @__PURE__ */ u.jsx("small", { className: "pi-code", children: q.path })
          ] }, q.organizationUnitId)) })
        ] }) : null
      ] })
    ] }),
    /* @__PURE__ */ u.jsx(
      Bw,
      {
        item: k,
        i18n: l,
        mayUpdate: f,
        onClose: () => A(void 0),
        onEdit: (q) => {
          A(void 0), U(q);
        },
        onChangeStatus: (q) => z(q)
      }
    ),
    /* @__PURE__ */ u.jsx(Iw, { open: Y !== void 0, record: Y ?? null, organizations: _, i18n: l, onOpenChange: (q) => {
      q || U(void 0);
    }, onSave: Oe }),
    /* @__PURE__ */ u.jsx(Vw, { target: ee, i18n: l, onClose: () => z(void 0), onConfirm: () => void Q() })
  ] });
}
function Iw({ open: n, record: l, organizations: r, i18n: s, onOpenChange: d, onSave: f }) {
  const [g, h] = y.useState(tx()), [x, S] = y.useState({}), [_, v] = y.useState(), [j, E] = y.useState(!1);
  y.useEffect(() => {
    n && (h(l ? Bb(l) : tx()), S({}), v(void 0), E(!1));
  }, [n, l]);
  const O = r.filter((A) => A.status === "active" && A.organizationUnitId !== (l == null ? void 0 : l.organizationUnitId) && !A.ancestorIds.includes((l == null ? void 0 : l.organizationUnitId) ?? "")), R = (A, Y) => h((U) => ({ ...U, [A]: Y })), k = async (A) => {
    A.preventDefault();
    const Y = qw(g, s);
    if (S(Y), !(Object.keys(Y).length > 0)) {
      E(!0), v(void 0);
      try {
        await f({ ...g, name: g.name.trim(), code: g.code.trim(), parentId: g.parentId || void 0 });
      } catch (U) {
        v(U instanceof Ne ? U : new Ne(0, "network_error")), E(!1);
      }
    }
  };
  return /* @__PURE__ */ u.jsx(Ut, { open: n, onOpenChange: (A) => {
    j || d(A);
  }, children: /* @__PURE__ */ u.jsx(Lt, { title: l ? s.text("editOrganizationTitle") : s.text("createOrganizationTitle"), description: s.text("organizationEditorDescription"), closeLabel: s.text("close"), children: /* @__PURE__ */ u.jsxs("form", { className: "pi-form", onSubmit: k, children: [
    /* @__PURE__ */ u.jsxs("div", { className: "pi-form-grid", children: [
      /* @__PURE__ */ u.jsx(Te, { label: s.text("organization"), help: s.text("organizationNameHelp"), error: x.name, htmlFor: "pi-org-name", children: /* @__PURE__ */ u.jsx(tt, { id: "pi-org-name", autoFocus: !0, value: g.name, maxLength: 256, "aria-invalid": !!x.name, onChange: (A) => R("name", A.target.value) }) }),
      /* @__PURE__ */ u.jsx(Te, { label: s.text("organizationCode"), help: s.text("organizationCodeHelp"), error: x.code, htmlFor: "pi-org-code", children: /* @__PURE__ */ u.jsx(tt, { id: "pi-org-code", className: "pi-code-input", value: g.code, maxLength: 128, "aria-invalid": !!x.code, onChange: (A) => R("code", A.target.value) }) }),
      /* @__PURE__ */ u.jsx(Te, { label: s.text("organizationType"), help: s.text("organizationTypeHelp"), htmlFor: "pi-org-type", children: /* @__PURE__ */ u.jsx(jt, { id: "pi-org-type", value: g.nodeType, onChange: (A) => R("nodeType", A.target.value), children: Ub.map((A) => /* @__PURE__ */ u.jsx("option", { value: A, children: A }, A)) }) }),
      /* @__PURE__ */ u.jsx(Te, { label: s.text("organizationParent"), help: s.text("organizationParentHelp"), htmlFor: "pi-org-parent", children: /* @__PURE__ */ u.jsxs(jt, { id: "pi-org-parent", value: g.parentId ?? "", onChange: (A) => R("parentId", A.target.value || void 0), children: [
        /* @__PURE__ */ u.jsx("option", { value: "", children: s.text("organizationRoot") }),
        O.sort(Vb).map((A) => /* @__PURE__ */ u.jsxs("option", { value: A.organizationUnitId, children: [
          "—".repeat(Math.min(A.depth, 6)),
          " ",
          A.name,
          " · ",
          A.code
        ] }, A.organizationUnitId))
      ] }) }),
      /* @__PURE__ */ u.jsx(Te, { label: s.text("organizationSortOrder"), help: s.text("organizationSortOrderHelp"), error: x.sortOrder, htmlFor: "pi-org-sort", children: /* @__PURE__ */ u.jsx(tt, { id: "pi-org-sort", type: "number", min: -1e6, max: 1e6, step: 1, value: g.sortOrder, "aria-invalid": !!x.sortOrder, onChange: (A) => R("sortOrder", Number(A.target.value)) }) })
    ] }),
    _ ? /* @__PURE__ */ u.jsxs("div", { className: "pi-inline-error", role: "alert", children: [
      /* @__PURE__ */ u.jsx(Rt, { "aria-hidden": "true", size: 17 }),
      dp(_, s)
    ] }) : null,
    /* @__PURE__ */ u.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ u.jsx(te, { type: "button", onClick: () => d(!1), disabled: j, children: s.text("cancel") }),
      /* @__PURE__ */ u.jsx(te, { type: "submit", variant: "primary", disabled: j, children: j ? s.text("savingOrganization") : s.text("saveOrganization") })
    ] })
  ] }) }) });
}
function Bw({ item: n, i18n: l, mayUpdate: r, onClose: s, onEdit: d, onChangeStatus: f }) {
  return /* @__PURE__ */ u.jsx(Ut, { open: !!n, onOpenChange: (g) => {
    g || s();
  }, children: n ? /* @__PURE__ */ u.jsxs(Lt, { kind: "drawer", title: n.name, description: n.code, closeLabel: l.text("close"), children: [
    /* @__PURE__ */ u.jsxs("div", { className: "pi-drawer-body", children: [
      /* @__PURE__ */ u.jsx(up, { status: n.status, i18n: l }),
      /* @__PURE__ */ u.jsx(Gl, { label: l.text("organizationIdentifier"), value: n.organizationUnitId, code: !0 }),
      /* @__PURE__ */ u.jsx(Gl, { label: l.text("organizationType"), value: n.nodeType }),
      /* @__PURE__ */ u.jsx(Gl, { label: l.text("organizationPath"), value: n.path, code: !0 }),
      /* @__PURE__ */ u.jsx(Gl, { label: l.text("organizationParent"), value: n.parentId ?? l.text("organizationRoot"), code: !!n.parentId }),
      /* @__PURE__ */ u.jsx(Gl, { label: l.text("organizationDepth"), value: String(n.depth) }),
      /* @__PURE__ */ u.jsx(Gl, { label: l.text("organizationSortOrder"), value: String(n.sortOrder) })
    ] }),
    r ? /* @__PURE__ */ u.jsxs("div", { className: "pi-drawer-actions", children: [
      /* @__PURE__ */ u.jsx(te, { onClick: () => f(n), children: n.status === "active" ? l.text("disableOrganization") : l.text("enableOrganization") }),
      /* @__PURE__ */ u.jsxs(te, { variant: "primary", onClick: () => d(n), children: [
        /* @__PURE__ */ u.jsx(Rp, { "aria-hidden": "true", size: 16 }),
        l.text("editOrganization")
      ] })
    ] }) : null
  ] }) : null });
}
function Vw({ target: n, i18n: l, onClose: r, onConfirm: s }) {
  const d = (n == null ? void 0 : n.status) === "disabled";
  return /* @__PURE__ */ u.jsx(Ka, { open: !!n, onOpenChange: (f) => {
    f || r();
  }, children: n ? /* @__PURE__ */ u.jsxs(Ya, { title: l.text(d ? "enableOrganizationTitle" : "disableOrganizationTitle"), description: l.text(d ? "enableOrganizationDescription" : "disableOrganizationDescription"), children: [
    /* @__PURE__ */ u.jsxs("div", { className: "pi-impact-key", children: [
      /* @__PURE__ */ u.jsx(Cx, { "aria-hidden": "true", size: 17 }),
      /* @__PURE__ */ u.jsx("strong", { children: n.name }),
      /* @__PURE__ */ u.jsx("code", { children: n.code }),
      /* @__PURE__ */ u.jsx("small", { children: n.path })
    ] }),
    /* @__PURE__ */ u.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ u.jsx($a, { asChild: !0, children: /* @__PURE__ */ u.jsx(te, { children: l.text("cancel") }) }),
      /* @__PURE__ */ u.jsx(tr, { asChild: !0, children: /* @__PURE__ */ u.jsx(te, { variant: d ? "primary" : "danger", onClick: s, children: l.text(d ? "enableOrganization" : "disableOrganization") }) })
    ] })
  ] }) : null });
}
function Gl({ label: n, value: l, code: r = !1 }) {
  return /* @__PURE__ */ u.jsxs("div", { className: "pi-definition", children: [
    /* @__PURE__ */ u.jsx("span", { className: "pi-definition-label", children: n }),
    r ? /* @__PURE__ */ u.jsx("code", { className: "pi-code", children: l }) : /* @__PURE__ */ u.jsx("span", { children: l })
  ] });
}
function up({ status: n, i18n: l }) {
  return /* @__PURE__ */ u.jsx(oa, { tone: n === "active" ? "success" : "neutral", children: n === "active" ? l.text("active") : l.text("organizationDisabled") });
}
function lo({ kind: n, title: l, body: r, action: s }) {
  return /* @__PURE__ */ u.jsxs("div", { className: `pi-state pi-state--${n}`, role: n === "error" ? "alert" : "status", children: [
    n === "loading" ? /* @__PURE__ */ u.jsx("span", { className: "pi-spinner" }) : n === "error" ? /* @__PURE__ */ u.jsx(Rt, { "aria-hidden": "true", size: 24 }) : /* @__PURE__ */ u.jsx(Cx, { "aria-hidden": "true", size: 26 }),
    /* @__PURE__ */ u.jsx("strong", { children: l }),
    r ? /* @__PURE__ */ u.jsx("p", { children: r }) : null,
    s
  ] });
}
function tx() {
  return { name: "", code: "", nodeType: "department", sortOrder: 100 };
}
function Bb(n, l) {
  return { name: n.name, code: n.code, nodeType: n.nodeType, parentId: n.parentId, sortOrder: n.sortOrder, ...l ? { status: l } : {} };
}
function qw(n, l) {
  const r = {}, s = n.name.trim(), d = n.code.trim();
  return (s.length < 1 || s.length > 256 || /[\u0000\r\n<>]/.test(s)) && (r.name = l.text("invalidOrganizationName")), (d.length < 1 || d.length > 128 || /[\u0000\r\n<>]/.test(d)) && (r.code = l.text("invalidOrganizationCode")), (!Number.isSafeInteger(n.sortOrder) || n.sortOrder < -1e6 || n.sortOrder > 1e6) && (r.sortOrder = l.text("invalidSortOrder")), r;
}
function Vb(n, l) {
  return n.path.localeCompare(l.path) || n.sortOrder - l.sortOrder || n.name.localeCompare(l.name);
}
function dp(n, l) {
  return n ? n.status === 401 ? l.text("organizationSessionExpired") : n.status === 403 ? l.text("organizationForbidden") : n.status === 404 ? l.text("organizationNotFound") : n.status === 409 || n.status === 412 ? l.text("organizationConflict") : l.text("genericOrganizationError") : l.text("genericOrganizationError");
}
const Hn = {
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
}, qb = ["user", "service", "business_profile", "any"], Gb = ["manual", "request_only", "system_managed"], Fb = ["normal", "elevated", "privileged"], Kb = ["all", "owner", "org", "org_child", "target_org"], xc = "/praxis/management/roles", Gw = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/, Kl = /^[a-f0-9]{64}$/, Fw = /* @__PURE__ */ new Set([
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
class Kw {
  constructor(l) {
    this.host = l;
  }
  async list(l = {}, r) {
    var f;
    const s = new URLSearchParams({ limit: "50" });
    l.after && s.set("after", l.after), (f = l.search) != null && f.trim() && s.set("search", l.search.trim());
    const d = await this.host.request({ audience: et, path: `${xc}?${s}`, init: { method: "GET", headers: { Accept: "application/json" }, signal: r } });
    return $w(await Ve(d, 512 * 1024));
  }
  async detail(l, r) {
    var f;
    const s = await this.host.request({ audience: et, path: aa(l), init: { method: "GET", headers: { Accept: "application/json" }, signal: r } }), d = (f = s.headers.get("X-Resource-Hash")) == null ? void 0 : f.trim();
    return (!d || !Kl.test(d)) && Fe(), Yw(await Ve(s, 512 * 1024), d);
  }
  async catalog(l, r) {
    const s = await this.host.request({ audience: et, path: `${xc}/permission-catalog?locale=${encodeURIComponent(l)}`, init: { method: "GET", headers: { Accept: "application/json" }, signal: r } }), d = await Ve(s, 2 * 1024 * 1024);
    return (!Array.isArray(d) || d.length > 5e3) && Fe(), d.map(Zw);
  }
  async create(l) {
    const r = await this.host.request({
      audience: et,
      path: xc,
      init: { method: "POST", headers: ro(), body: JSON.stringify({ role: nx({ ...l, permissions: [], fieldPermissions: [] }), business_reason: l.businessReason.trim() }) }
    });
    ix(await Ve(r, 128 * 1024), l.key);
  }
  async update(l, r, s) {
    const d = await this.host.request({
      audience: et,
      path: aa(l),
      init: { method: "PATCH", headers: ro(s), body: JSON.stringify({ name: r.name.trim(), description: r.description.trim(), business_reason: r.businessReason.trim() }) }
    });
    ix(await Ve(d, 128 * 1024));
  }
  async remove(l, r, s) {
    const d = await this.host.request({
      audience: et,
      path: aa(l),
      init: { method: "DELETE", headers: ro(s), body: JSON.stringify({ business_reason: r.trim() }) }
    });
    await po(d);
  }
  async grants(l, r) {
    var g;
    const s = await this.host.request({ audience: et, path: `${aa(l)}/permissions`, init: { method: "GET", headers: { Accept: "application/json" }, signal: r } }), d = (g = s.headers.get("X-Resource-Hash")) == null ? void 0 : g.trim();
    (!d || !Kl.test(d)) && Fe();
    const f = await Ve(s, 512 * 1024);
    return (!Array.isArray(f) || f.length > 2e3) && Fe(), { items: f.map(Rc), schemaHash: d };
  }
  async fields(l, r) {
    var g;
    const s = await this.host.request({ audience: et, path: `${aa(l)}/field-permissions`, init: { method: "GET", headers: { Accept: "application/json" }, signal: r } }), d = (g = s.headers.get("X-Resource-Hash")) == null ? void 0 : g.trim();
    (!d || !Kl.test(d)) && Fe();
    const f = await Ve(s, 512 * 1024);
    return (!Array.isArray(f) || f.length > 2e3) && Fe(), { items: f.map(fp), schemaHash: d };
  }
  async impact(l, r) {
    const s = await this.host.request({ audience: et, path: `${aa(l)}/impact-preview`, init: { method: "POST", headers: e2(), body: JSON.stringify({ role: nx(r) }) } });
    return Qw(await Ve(s, 256 * 1024), r.key);
  }
  async publishGrants(l, r, s, d) {
    var x;
    const f = await this.host.request({
      audience: et,
      path: `${aa(l)}/permissions`,
      init: { method: "PUT", headers: ro(d), body: JSON.stringify({ permissions: r.map(Yb), business_reason: s.trim() }) }
    }), g = (x = f.headers.get("X-Resource-Hash")) == null ? void 0 : x.trim();
    (!g || !Kl.test(g)) && Fe();
    const h = await Ve(f, 512 * 1024);
    return (!Array.isArray(h) || h.length > 2e3) && Fe(), h.map(Rc), g;
  }
  async publishFields(l, r, s, d) {
    var x;
    const f = await this.host.request({
      audience: et,
      path: `${aa(l)}/field-permissions`,
      init: { method: "PUT", headers: ro(d), body: JSON.stringify({ field_permissions: r.map(Ww), business_reason: s.trim() }) }
    }), g = (x = f.headers.get("X-Resource-Hash")) == null ? void 0 : x.trim();
    (!g || !Kl.test(g)) && Fe();
    const h = await Ve(f, 512 * 1024);
    return (!Array.isArray(h) || h.length > 2e3) && Fe(), h.map(fp), g;
  }
}
function $w(n) {
  return (!Wt(n) || !(qa(n, ["items", "page_size", "total", "has_next"]) || qa(n, ["items", "page_size", "total", "has_next", "next_id"])) || !Array.isArray(n.items) || n.items.length > 100 || !a2(n.page_size, 1, 100) || !Pb(n.total) || n.total < n.items.length || typeof n.has_next != "boolean") && Fe(), (n.has_next && !wt(n.next_id) || !n.has_next && n.next_id !== void 0) && Fe(), { items: n.items.map($b), total: n.total, hasNext: n.has_next, ...typeof n.next_id == "string" ? { nextCursor: n.next_id } : {} };
}
function $b(n) {
  (!Wt(n) || !qa(n, ["id", "role_id", "scope_type", "source_owner", "key", "label", "description", "definition", "status"]) || !i2(n.id) || !wt(n.role_id) || n.scope_type !== "global" && n.scope_type !== "tenant" || !wt(n.source_owner) || !wt(n.key) || !wn(n.label, 1, 256) || !wn(n.description, 0, 2048) || n.status !== "active" && n.status !== "disabled") && Fe();
  const l = Fp(n.definition);
  return l.key !== n.key && Fe(), {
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
function Yw(n, l) {
  (!Wt(n) || !qa(n, ["role", "definition", "permission_sets", "permission_set_groups", "guardrails", "permissions", "field_permissions", "export_rules", "menus", "members"]) || !oo(n.permission_sets, 1e3) || !oo(n.permission_set_groups, 1e3) || !oo(n.guardrails, 1e3) || !Array.isArray(n.permissions) || n.permissions.length > 2e3 || !Array.isArray(n.field_permissions) || n.field_permissions.length > 2e3 || !oo(n.export_rules, 2e3) || !oo(n.menus, 2e3) || !Array.isArray(n.members) || n.members.length > 1e4) && Fe();
  const r = $b(n.role), s = Fp(n.definition), d = n.permissions.map(Rc), f = n.field_permissions.map(fp);
  (s.key !== r.key || !t2(s.permissions, d) || !n2(s.fieldPermissions, f)) && Fe();
  const g = n.members.map(Jw);
  return {
    role: r,
    definition: s,
    schemaHash: l,
    permissionSetCount: n.permission_sets.length,
    permissionSetGroupCount: n.permission_set_groups.length,
    guardrailCount: n.guardrails.length,
    menuCount: n.menus.length,
    memberCount: g.length,
    memberUserIds: g.slice(0, 20)
  };
}
function Fp(n) {
  (!Wt(n) || !Object.keys(n).every((l) => Fw.has(l)) || !wt(n.key) || !wn(n.name, 1, 256) || n.description !== void 0 && !wn(n.description, 0, 2048) || !Array.isArray(n.permissions) || n.permissions.length > 2e3 || n.field_permissions !== void 0 && (!Array.isArray(n.field_permissions) || n.field_permissions.length > 2e3) || !qb.includes(n.audience) || !Gb.includes(n.assignment_mode) || !Fb.includes(n.risk_level)) && Fe();
  for (const l of ["reference_permissions", "export_rules", "conflict_role_keys", "grantable_role_keys", "permission_set_keys", "permission_set_group_keys", "guardrail_keys", "guardrails"])
    n[l] !== void 0 && (!Array.isArray(n[l]) || n[l].length > 2e3) && Fe();
  return n.i18n !== void 0 && !Wt(n.i18n) && Fe(), n.required_binding_key !== void 0 && !wt(n.required_binding_key) && Fe(), n.project_field_permission_override !== void 0 && typeof n.project_field_permission_override != "boolean" && Fe(), n.project_permission_override !== void 0 && typeof n.project_permission_override != "boolean" && Fe(), {
    key: n.key,
    name: n.name,
    description: typeof n.description == "string" ? n.description : "",
    permissions: n.permissions.map(Pw),
    fieldPermissions: Array.isArray(n.field_permissions) ? n.field_permissions.map(Xw) : [],
    audience: n.audience,
    assignmentMode: n.assignment_mode,
    riskLevel: n.risk_level
  };
}
function Pw(n) {
  return (!Wt(n) || !(qa(n, ["permission_key", "data_scope"]) || qa(n, ["permission_key", "data_scope", "audit_denial"])) || n.audit_denial !== void 0 && typeof n.audit_denial != "boolean") && Fe(), Rc({ role_id: "role_projection", ...n });
}
function Xw(n) {
  return (!Wt(n) || !Object.keys(n).every((l) => ["object_key", "field_key", "read", "write", "export", "masked", "reason", "audit_denial", "policies"].includes(l)) || !wt(n.object_key) || !wt(n.field_key) || typeof n.read != "boolean" || typeof n.write != "boolean" || typeof n.export != "boolean" || n.masked !== void 0 && typeof n.masked != "boolean" || n.write && !n.read) && Fe(), { resource: n.object_key, field: n.field_key, visible: n.read, editable: n.write, masked: n.masked === !0 };
}
function Rc(n) {
  return (!Wt(n) || !Object.keys(n).every((l) => ["role_id", "permission_key", "data_scope", "audit_denial"].includes(l)) || !wt(n.role_id) || !wt(n.permission_key) || !Kb.includes(n.data_scope) || n.audit_denial !== void 0 && typeof n.audit_denial != "boolean") && Fe(), { permissionKey: n.permission_key, dataScope: n.data_scope };
}
function fp(n) {
  return (!Wt(n) || !Object.keys(n).every((l) => ["resource", "field", "visible", "editable", "masked", "policies"].includes(l)) || !wt(n.resource) || !wt(n.field) || typeof n.visible != "boolean" || typeof n.editable != "boolean" || n.editable && !n.visible || n.masked !== void 0 && typeof n.masked != "boolean" || n.policies !== void 0 && (!Array.isArray(n.policies) || n.policies.length > 100)) && Fe(), { resource: n.resource, field: n.field, visible: n.visible, editable: n.editable, masked: n.masked === !0 };
}
function Zw(n) {
  const l = ["key", "module_key", "group_key", "label", "system", "resource", "resource_label", "action", "category", "description", "source_type", "source_action_key", "object_key", "scope_kind", "default_locale", "i18n", "action_label", "risk_level", "approval_required", "assurance_required", "lifecycle_status", "definition_status", "enabled", "source_kind", "source_owner", "definition_hash", "source_snapshot_hash", "action_usage_status", "grant_mode", "action_usages"];
  return (!Wt(n) || !Object.keys(n).every((r) => l.includes(r)) || !wt(n.key) || !wt(n.module_key) || !wt(n.group_key) || !wn(n.label, 1, 256) || !wn(n.resource_label, 1, 256) || !wn(n.action, 1, 128) || typeof n.enabled != "boolean" || n.enabled !== !0 || !wn(n.scope_kind, 1, 128) || !wn(n.grant_mode, 1, 128) || n.description !== void 0 && !wn(n.description, 0, 2048) || n.action_label !== void 0 && !wn(n.action_label, 0, 256) || n.action_usages !== void 0 && (!Array.isArray(n.action_usages) || n.action_usages.length > 100) || n.i18n !== void 0 && !Wt(n.i18n)) && Fe(), { key: n.key, moduleKey: n.module_key, groupKey: n.group_key, label: n.label, resourceLabel: n.resource_label, actionLabel: typeof n.action_label == "string" ? n.action_label : n.action, description: typeof n.description == "string" ? n.description : "", riskLevel: String(n.risk_level ?? "normal"), scopeKind: n.scope_kind };
}
function Qw(n, l) {
  (!Wt(n) || !qa(n, ["role_key", "affected_user_count", "profile_types", "added_permissions", "removed_permissions", "affected_objects", "affected_actions", "sensitive_fields", "high_risk_capabilities"]) || n.role_key !== l || !Pb(n.affected_user_count)) && Fe();
  const r = ["profile_types", "added_permissions", "removed_permissions", "affected_objects", "affected_actions", "sensitive_fields", "high_risk_capabilities"];
  for (const s of r) l2(n[s], 2e3) || Fe();
  return { roleKey: l, affectedUserCount: n.affected_user_count, profileTypes: n.profile_types, addedPermissions: n.added_permissions, removedPermissions: n.removed_permissions, affectedObjects: n.affected_objects, affectedActions: n.affected_actions, sensitiveFields: n.sensitive_fields, highRiskCapabilities: n.high_risk_capabilities };
}
function Jw(n) {
  return (!Wt(n) || !Object.keys(n).every((l) => ["user_id", "role_id", "binding_key", "profile_id", "source", "status", "valid_from", "valid_until", "grant_reason", "expires_at"].includes(l)) || !wt(n.user_id) || !wt(n.role_id)) && Fe(), n.user_id;
}
function nx(n) {
  return { key: n.key.trim(), name: n.name.trim(), ...n.description.trim() ? { description: n.description.trim() } : {}, permissions: n.permissions.map(Yb), ...n.fieldPermissions.length ? { field_permissions: n.fieldPermissions.map((l) => ({ object_key: l.resource, field_key: l.field, read: l.visible, write: l.editable, export: l.visible, ...l.masked ? { masked: !0 } : {} })) } : {}, audience: n.audience, assignment_mode: n.assignmentMode, risk_level: n.riskLevel };
}
function Yb(n) {
  return { permission_key: n.permissionKey, data_scope: n.dataScope };
}
function Ww(n) {
  return { resource: n.resource, field: n.field, visible: n.visible, editable: n.editable, ...n.masked ? { masked: !0 } : {} };
}
function ix(n, l) {
  const r = Fp(n);
  l && r.key !== l && Fe();
}
function aa(n) {
  if (!wt(n)) throw new Ne(400, "invalid_request");
  return `${xc}/${encodeURIComponent(n)}`;
}
function ro(n) {
  if (n !== void 0 && !Kl.test(n)) throw new Ne(400, "invalid_request");
  return new Headers({ Accept: "application/json", "Content-Type": "application/json", "Idempotency-Key": `praxis-identity_role_${crypto.randomUUID()}`, ...n ? { "Expected-Schema-Hash": n } : {} });
}
function e2() {
  return new Headers({ Accept: "application/json", "Content-Type": "application/json" });
}
function t2(n, l) {
  return JSON.stringify([...n].sort(ax)) === JSON.stringify([...l].sort(ax));
}
function n2(n, l) {
  return JSON.stringify([...n].sort(lx)) === JSON.stringify([...l].sort(lx));
}
function ax(n, l) {
  return n.permissionKey.localeCompare(l.permissionKey);
}
function lx(n, l) {
  return `${n.resource}.${n.field}`.localeCompare(`${l.resource}.${l.field}`);
}
function wt(n) {
  return typeof n == "string" && Gw.test(n);
}
function wn(n, l, r) {
  return typeof n == "string" && n.length >= l && n.length <= r && !/[\u0000\r\n<>]/.test(n);
}
function i2(n) {
  return typeof n == "number" && Number.isSafeInteger(n) && n > 0;
}
function Pb(n) {
  return typeof n == "number" && Number.isSafeInteger(n) && n >= 0;
}
function a2(n, l, r) {
  return typeof n == "number" && Number.isSafeInteger(n) && n >= l && n <= r;
}
function oo(n, l) {
  return Array.isArray(n) && n.length <= l && n.every(Wt);
}
function l2(n, l) {
  return Array.isArray(n) && n.length <= l && n.every((r) => wn(r, 1, 512));
}
function Wt(n) {
  return typeof n == "object" && n !== null && !Array.isArray(n);
}
function qa(n, l) {
  return Object.keys(n).length === l.length && l.every((s) => Object.prototype.hasOwnProperty.call(n, s));
}
function Fe() {
  throw new Ne(502, "invalid_response");
}
function r2({ host: n }) {
  const l = y.useMemo(() => Co(n.locale), [n.locale]), r = y.useMemo(() => new Kw(n), [n]), s = n.hasCapability(Hn.search), d = n.hasCapability(Hn.detail), f = n.hasCapability(Hn.create), g = n.hasCapability(Hn.update), h = n.hasCapability(Hn.remove), x = n.hasCapability(Hn.catalog) && n.hasCapability(Hn.listPermissions) && n.hasCapability(Hn.listFields), [S, _] = y.useState("loading"), [v, j] = y.useState(), [E, O] = y.useState(), [R, k] = y.useState({ items: [], total: 0, hasNext: !1 }), [A, Y] = y.useState(""), [U, ee] = y.useState(""), [z, V] = y.useState("all"), [B, K] = y.useState(), [le, de] = y.useState([]), [ye, ue] = y.useState(0), [Ee, De] = y.useState(), [Oe, Q] = y.useState(!1), [q, Z] = y.useState(), [se, me] = y.useState(), [Ae, He] = y.useState(), [st, b] = y.useState(), I = y.useRef(0);
  y.useEffect(() => {
    const X = ++I.current, _e = new AbortController();
    return s ? (_("loading"), j(void 0), r.list({ after: B, search: U }, _e.signal).then((J) => {
      !_e.signal.aborted && X === I.current && (k(J), _("ready"));
    }).catch((J) => {
      if (_e.signal.aborted || X !== I.current) return;
      const ne = Ci(J);
      j(ne), _(ne.status === 403 ? "denied" : "error");
    }), () => _e.abort()) : (_("denied"), k({ items: [], total: 0, hasNext: !1 }), () => _e.abort());
  }, [r, B, s, ye, U]);
  const P = y.useMemo(() => z === "all" ? R.items : R.items.filter((X) => X.scopeType === z), [R.items, z]), ae = async (X) => {
    if (d) {
      Q(!0), O(void 0);
      try {
        De(await r.detail(X.roleId));
      } catch (_e) {
        O(Ci(_e));
      } finally {
        Q(!1);
      }
    }
  }, ge = y.useMemo(() => [
    { id: "role", header: l.text("role"), cell: ({ row: X }) => /* @__PURE__ */ u.jsxs("span", { className: "pi-role-name", children: [
      /* @__PURE__ */ u.jsx("i", { "aria-hidden": "true", children: /* @__PURE__ */ u.jsx(ni, { size: 15 }) }),
      /* @__PURE__ */ u.jsxs("span", { children: [
        /* @__PURE__ */ u.jsx("strong", { children: X.original.label }),
        /* @__PURE__ */ u.jsx("small", { children: X.original.description || X.original.key })
      ] })
    ] }) },
    { accessorKey: "key", header: l.text("roleKey"), cell: ({ getValue: X }) => /* @__PURE__ */ u.jsx("code", { children: String(X()) }) },
    { id: "scope", header: l.text("roleScope"), cell: ({ row: X }) => l.text(X.original.scopeType === "tenant" ? "roleScopeTenant" : "roleScopeGlobal") },
    { id: "audience", header: l.text("roleAudience"), cell: ({ row: X }) => l.text(gp(X.original.audience)) },
    { id: "risk", header: l.text("roleRisk"), cell: ({ row: X }) => /* @__PURE__ */ u.jsx(oa, { tone: X.original.riskLevel === "privileged" ? "danger" : X.original.riskLevel === "elevated" ? "warning" : "neutral", children: l.text(mp(X.original.riskLevel)) }) },
    { id: "status", header: l.text("status"), cell: ({ row: X }) => /* @__PURE__ */ u.jsx(oa, { tone: X.original.status === "active" ? "success" : "neutral", children: l.text(X.original.status === "active" ? "active" : "roleDisabled") }) },
    { id: "actions", header: () => /* @__PURE__ */ u.jsx("span", { className: "pi-sr-only", children: l.text("actions") }), cell: ({ row: X }) => /* @__PURE__ */ u.jsx(te, { variant: "ghost", className: "pi-row-action", disabled: !d, "aria-label": `${l.text("roleDetails")}: ${X.original.label}`, onClick: (_e) => {
      _e.stopPropagation(), ae(X.original);
    }, children: /* @__PURE__ */ u.jsx(xo, { "aria-hidden": "true", size: 18 }) }) }
  ], [l, d]), Se = vo({ data: P, columns: ge, getCoreRowModel: yo() }), Ce = () => {
    K(void 0), de([]), ue((X) => X + 1);
  }, re = (X) => {
    X.preventDefault(), ee(A.trim()), K(void 0), de([]);
  }, fe = async (X) => {
    try {
      q ? await r.update(q.role.roleId, X, q.schemaHash) : await r.create(X), Z(void 0), De(void 0), b(l.text("roleSaved")), Ce();
    } catch (_e) {
      throw O(Ci(_e)), _e;
    }
  }, it = async (X) => {
    try {
      const _e = await r.impact(X.role.roleId, X.definition);
      He({ detail: X, impact: _e, reason: "" });
    } catch (_e) {
      O(Ci(_e));
    }
  }, It = async () => {
    if (!(!Ae || !Ia(Ae.reason)))
      try {
        await r.remove(Ae.detail.role.roleId, Ae.reason, Ae.detail.schemaHash), He(void 0), De(void 0), b(l.text("roleDisabledNotice")), Ce();
      } catch (X) {
        O(Ci(X)), He(void 0);
      }
  };
  return /* @__PURE__ */ u.jsxs("main", { className: "pi-page", lang: l.locale, children: [
    /* @__PURE__ */ u.jsxs("header", { className: "pi-page-header", children: [
      /* @__PURE__ */ u.jsxs("div", { children: [
        /* @__PURE__ */ u.jsx("p", { className: "pi-eyebrow", children: "Praxis Identity" }),
        /* @__PURE__ */ u.jsx("h1", { children: l.text("rolesTitle") }),
        /* @__PURE__ */ u.jsx("p", { className: "pi-page-description", children: l.text("rolesDescription") })
      ] }),
      /* @__PURE__ */ u.jsxs(te, { variant: "primary", disabled: !f, onClick: () => Z(null), title: f ? void 0 : l.text("permissionDeniedAction"), children: [
        /* @__PURE__ */ u.jsx(Ba, { size: 17 }),
        l.text("createRole")
      ] })
    ] }),
    /* @__PURE__ */ u.jsxs("section", { className: "pi-authority", children: [
      /* @__PURE__ */ u.jsx(ni, { size: 19 }),
      /* @__PURE__ */ u.jsxs("div", { children: [
        /* @__PURE__ */ u.jsx("h2", { children: l.text("roleAuthorityTitle") }),
        /* @__PURE__ */ u.jsx("p", { children: l.text("roleAuthorityBody") })
      ] }),
      /* @__PURE__ */ u.jsx("span", { className: "pi-read-only", children: l.text("leastPrivilege") })
    ] }),
    st ? /* @__PURE__ */ u.jsxs("div", { className: "pi-notice pi-notice--success", role: "status", children: [
      /* @__PURE__ */ u.jsx(ni, { size: 18 }),
      /* @__PURE__ */ u.jsx("span", { children: st }),
      /* @__PURE__ */ u.jsx("button", { onClick: () => b(void 0), "aria-label": l.text("close"), children: "×" })
    ] }) : null,
    E ? /* @__PURE__ */ u.jsxs("div", { className: "pi-inline-error pi-page-error", role: "alert", children: [
      /* @__PURE__ */ u.jsx(Rt, { size: 17 }),
      pp(E, l)
    ] }) : null,
    /* @__PURE__ */ u.jsxs("section", { className: "pi-workspace", children: [
      /* @__PURE__ */ u.jsxs("div", { className: "pi-toolbar", children: [
        /* @__PURE__ */ u.jsxs("form", { className: "pi-search", onSubmit: re, children: [
          /* @__PURE__ */ u.jsx(Wl, { size: 16 }),
          /* @__PURE__ */ u.jsx("input", { value: A, maxLength: 256, onChange: (X) => Y(X.target.value), placeholder: l.text("roleSearchPlaceholder"), "aria-label": l.text("roleSearchLabel") })
        ] }),
        /* @__PURE__ */ u.jsxs("label", { className: "pi-filter", children: [
          /* @__PURE__ */ u.jsx("span", { children: l.text("roleScope") }),
          /* @__PURE__ */ u.jsxs(jt, { value: z, onChange: (X) => V(X.target.value), children: [
            /* @__PURE__ */ u.jsx("option", { value: "all", children: l.text("allRoleScopes") }),
            /* @__PURE__ */ u.jsx("option", { value: "tenant", children: l.text("roleScopeTenant") }),
            /* @__PURE__ */ u.jsx("option", { value: "global", children: l.text("roleScopeGlobal") })
          ] })
        ] }),
        /* @__PURE__ */ u.jsx("span", { className: "pi-current-page", children: l.text("roleCount", { visible: P.length, total: R.total }) }),
        /* @__PURE__ */ u.jsxs(te, { variant: "ghost", onClick: () => ue((X) => X + 1), disabled: S === "loading", children: [
          /* @__PURE__ */ u.jsx(So, { size: 16 }),
          l.text("refresh")
        ] })
      ] }),
      /* @__PURE__ */ u.jsx("div", { className: "pi-table-region", "aria-busy": S === "loading", children: S === "loading" ? /* @__PURE__ */ u.jsx(uo, { title: l.text("rolesLoading") }) : S === "denied" ? /* @__PURE__ */ u.jsx(uo, { kind: "error", title: l.text("rolesForbidden") }) : S === "error" ? /* @__PURE__ */ u.jsx(uo, { kind: "error", title: v ? pp(v, l) : l.text("genericRoleError"), action: /* @__PURE__ */ u.jsx(te, { onClick: () => ue((X) => X + 1), children: l.text("retry") }) }) : P.length === 0 ? /* @__PURE__ */ u.jsx(uo, { title: U || z !== "all" ? l.text("roleNoMatchesTitle") : l.text("roleEmptyTitle"), body: U || z !== "all" ? l.text("roleNoMatchesBody") : l.text("roleEmptyBody") }) : /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
        /* @__PURE__ */ u.jsxs("table", { className: "pi-table", children: [
          /* @__PURE__ */ u.jsx("thead", { children: Se.getHeaderGroups().map((X) => /* @__PURE__ */ u.jsx("tr", { children: X.headers.map((_e) => /* @__PURE__ */ u.jsx("th", { children: ai(_e.column.columnDef.header, _e.getContext()) }, _e.id)) }, X.id)) }),
          /* @__PURE__ */ u.jsx("tbody", { children: Se.getRowModel().rows.map((X) => /* @__PURE__ */ u.jsx("tr", { tabIndex: d ? 0 : -1, onClick: () => void ae(X.original), onKeyDown: (_e) => {
            _e.key === "Enter" && ae(X.original);
          }, children: X.getVisibleCells().map((_e) => /* @__PURE__ */ u.jsx("td", { children: ai(_e.column.columnDef.cell, _e.getContext()) }, _e.id)) }, X.id)) })
        ] }),
        /* @__PURE__ */ u.jsx("div", { className: "pi-mobile-list", children: P.map((X) => /* @__PURE__ */ u.jsxs("button", { className: "pi-mobile-card", disabled: !d, onClick: () => void ae(X), children: [
          /* @__PURE__ */ u.jsxs("span", { children: [
            /* @__PURE__ */ u.jsx("strong", { children: X.label }),
            /* @__PURE__ */ u.jsx(oa, { tone: X.riskLevel === "privileged" ? "danger" : X.riskLevel === "elevated" ? "warning" : "neutral", children: l.text(mp(X.riskLevel)) })
          ] }),
          /* @__PURE__ */ u.jsx("code", { children: X.key }),
          /* @__PURE__ */ u.jsxs("small", { children: [
            l.text(X.scopeType === "tenant" ? "roleScopeTenant" : "roleScopeGlobal"),
            " · ",
            l.text(gp(X.audience))
          ] })
        ] }, X.roleId)) })
      ] }) }),
      /* @__PURE__ */ u.jsxs("footer", { className: "pi-pagination", children: [
        /* @__PURE__ */ u.jsxs(te, { variant: "ghost", disabled: S === "loading" || le.length === 0, onClick: () => {
          const X = [...le];
          K(X.pop()), de(X);
        }, children: [
          /* @__PURE__ */ u.jsx(Ac, { size: 16 }),
          l.text("previousPage")
        ] }),
        /* @__PURE__ */ u.jsxs(te, { variant: "ghost", disabled: S === "loading" || !R.hasNext || !R.nextCursor, onClick: () => {
          de((X) => [...X, B]), K(R.nextCursor);
        }, children: [
          l.text("nextPage"),
          /* @__PURE__ */ u.jsx(zc, { size: 16 })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ u.jsx(Ut, { open: !!Ee, onOpenChange: (X) => {
      X || De(void 0);
    }, children: Ee ? /* @__PURE__ */ u.jsx(Lt, { kind: "drawer", title: Ee.role.label, description: Ee.role.description || Ee.role.key, closeLabel: l.text("close"), children: /* @__PURE__ */ u.jsx(o2, { detail: Ee, i18n: l, mutable: Ee.role.scopeType === "tenant", mayUpdate: g, mayRemove: h, mayPolicy: x, onEdit: () => Z(Ee), onPolicy: () => me(Ee), onRemove: () => void it(Ee) }) }) : null }),
    Oe ? /* @__PURE__ */ u.jsx("div", { className: "pi-busy-toast", role: "status", children: l.text("roleDetailsLoading") }) : null,
    /* @__PURE__ */ u.jsx(Ut, { open: q !== void 0, onOpenChange: (X) => {
      X || Z(void 0);
    }, children: q !== void 0 ? /* @__PURE__ */ u.jsx(Lt, { title: q ? l.text("editRole") : l.text("createRole"), description: l.text("roleEditorDescription"), closeLabel: l.text("close"), children: /* @__PURE__ */ u.jsx(s2, { detail: q, i18n: l, onCancel: () => Z(void 0), onSave: fe }) }) : null }),
    /* @__PURE__ */ u.jsx(Ut, { open: !!se, onOpenChange: (X) => {
      X || me(void 0);
    }, children: se ? /* @__PURE__ */ u.jsx(Lt, { kind: "wide", title: `${se.role.label} · ${l.text("roleCapabilities")}`, description: l.text("rolePolicyDescription"), closeLabel: l.text("close"), children: /* @__PURE__ */ u.jsx(c2, { detail: se, client: r, host: n, i18n: l, mutable: se.role.scopeType === "tenant", onClose: () => me(void 0), onPublished: () => {
      me(void 0), De(void 0), b(l.text("rolePolicySaved")), Ce();
    } }) }) : null }),
    /* @__PURE__ */ u.jsx(Ka, { open: !!Ae, onOpenChange: (X) => {
      X || He(void 0);
    }, children: Ae ? /* @__PURE__ */ u.jsxs(Ya, { title: l.text("disableRoleTitle"), description: l.text("disableRoleDescription"), children: [
      /* @__PURE__ */ u.jsxs("div", { className: "pi-role-impact", children: [
        /* @__PURE__ */ u.jsx("strong", { children: Ae.detail.role.label }),
        /* @__PURE__ */ u.jsx("span", { children: l.text("roleImpactUsers", { count: Ae.impact.affectedUserCount }) }),
        /* @__PURE__ */ u.jsx("span", { children: l.text("roleImpactRisk", { count: Ae.impact.highRiskCapabilities.length }) })
      ] }),
      /* @__PURE__ */ u.jsx(Te, { label: l.text("businessReason"), htmlFor: "role-disable-reason", children: /* @__PURE__ */ u.jsx(tt, { id: "role-disable-reason", maxLength: 512, value: Ae.reason, onChange: (X) => He({ ...Ae, reason: X.target.value }) }) }),
      /* @__PURE__ */ u.jsxs("div", { className: "pi-dialog-actions", children: [
        /* @__PURE__ */ u.jsx($a, { asChild: !0, children: /* @__PURE__ */ u.jsx(te, { children: l.text("cancel") }) }),
        /* @__PURE__ */ u.jsx(tr, { asChild: !0, children: /* @__PURE__ */ u.jsxs(te, { variant: "danger", disabled: !Ia(Ae.reason), onClick: () => void It(), children: [
          /* @__PURE__ */ u.jsx(Nc, { size: 16 }),
          l.text("disableRole")
        ] }) })
      ] })
    ] }) : null })
  ] });
}
function o2({ detail: n, i18n: l, mutable: r, mayUpdate: s, mayRemove: d, mayPolicy: f, onEdit: g, onPolicy: h, onRemove: x }) {
  return /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
    /* @__PURE__ */ u.jsxs("div", { className: "pi-role-facts", children: [
      /* @__PURE__ */ u.jsx(Wn, { label: l.text("roleKey"), value: n.role.key, code: !0 }),
      /* @__PURE__ */ u.jsx(Wn, { label: l.text("roleSource"), value: n.role.sourceOwner, code: !0 }),
      /* @__PURE__ */ u.jsx(Wn, { label: l.text("roleScope"), value: l.text(n.role.scopeType === "tenant" ? "roleScopeTenant" : "roleScopeGlobal") }),
      /* @__PURE__ */ u.jsx(Wn, { label: l.text("roleAssignmentMode"), value: l.text(Xb(n.role.assignmentMode)) }),
      /* @__PURE__ */ u.jsx(Wn, { label: l.text("roleMembers"), value: String(n.memberCount) }),
      /* @__PURE__ */ u.jsx(Wn, { label: l.text("roleCapabilities"), value: String(n.definition.permissions.length) })
    ] }),
    /* @__PURE__ */ u.jsxs("div", { className: "pi-role-policy-summary", children: [
      /* @__PURE__ */ u.jsx("span", { children: l.text("roleFieldRules", { count: n.definition.fieldPermissions.length }) }),
      /* @__PURE__ */ u.jsx("span", { children: l.text("roleGovernanceLinks", { sets: n.permissionSetCount + n.permissionSetGroupCount, guardrails: n.guardrailCount, menus: n.menuCount }) }),
      r ? null : /* @__PURE__ */ u.jsx("p", { children: l.text("globalRoleReadOnly") })
    ] }),
    /* @__PURE__ */ u.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ u.jsxs(te, { disabled: !f, onClick: h, children: [
        /* @__PURE__ */ u.jsx(eC, { size: 16 }),
        l.text("manageRolePolicy")
      ] }),
      /* @__PURE__ */ u.jsxs(te, { disabled: !r || !s, onClick: g, children: [
        /* @__PURE__ */ u.jsx(Rp, { size: 16 }),
        l.text("editRole")
      ] }),
      /* @__PURE__ */ u.jsxs(te, { variant: "danger", disabled: !r || !d || n.role.status !== "active", onClick: x, children: [
        /* @__PURE__ */ u.jsx(Nc, { size: 16 }),
        l.text("disableRole")
      ] })
    ] })
  ] });
}
function s2({ detail: n, i18n: l, onCancel: r, onSave: s }) {
  const [d, f] = y.useState({ key: (n == null ? void 0 : n.definition.key) ?? "", name: (n == null ? void 0 : n.definition.name) ?? "", description: (n == null ? void 0 : n.definition.description) ?? "", audience: (n == null ? void 0 : n.definition.audience) ?? "user", assignmentMode: (n == null ? void 0 : n.definition.assignmentMode) ?? "manual", riskLevel: (n == null ? void 0 : n.definition.riskLevel) ?? "normal", businessReason: "" }), [g, h] = y.useState(!1), [x, S] = y.useState(), _ = async (v) => {
    if (v.preventDefault(), !/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(d.key) || !d.name.trim() || !Ia(d.businessReason)) {
      S(l.text("invalidRoleForm"));
      return;
    }
    h(!0), S(void 0);
    try {
      await s(d);
    } catch {
      S(l.text("genericRoleError"));
    } finally {
      h(!1);
    }
  };
  return /* @__PURE__ */ u.jsxs("form", { className: "pi-form", onSubmit: _, children: [
    /* @__PURE__ */ u.jsxs("div", { className: "pi-role-editor-grid", children: [
      /* @__PURE__ */ u.jsx(Te, { label: l.text("roleKey"), help: l.text("roleKeyHelp"), htmlFor: "role-key", children: /* @__PURE__ */ u.jsx(tt, { id: "role-key", className: "pi-code-input", disabled: !!n, maxLength: 128, value: d.key, onChange: (v) => f({ ...d, key: v.target.value }) }) }),
      /* @__PURE__ */ u.jsx(Te, { label: l.text("roleName"), htmlFor: "role-name", children: /* @__PURE__ */ u.jsx(tt, { id: "role-name", maxLength: 256, value: d.name, onChange: (v) => f({ ...d, name: v.target.value }) }) }),
      /* @__PURE__ */ u.jsx(Te, { label: l.text("roleDescription"), htmlFor: "role-description", children: /* @__PURE__ */ u.jsx(jc, { id: "role-description", maxLength: 2048, value: d.description, onChange: (v) => f({ ...d, description: v.target.value }) }) }),
      n ? null : /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
        /* @__PURE__ */ u.jsx(Te, { label: l.text("roleAudience"), htmlFor: "role-audience", children: /* @__PURE__ */ u.jsx(jt, { id: "role-audience", value: d.audience, onChange: (v) => f({ ...d, audience: v.target.value }), children: qb.map((v) => /* @__PURE__ */ u.jsx("option", { value: v, children: l.text(gp(v)) }, v)) }) }),
        /* @__PURE__ */ u.jsx(Te, { label: l.text("roleAssignmentMode"), htmlFor: "role-assignment", children: /* @__PURE__ */ u.jsx(jt, { id: "role-assignment", value: d.assignmentMode, onChange: (v) => f({ ...d, assignmentMode: v.target.value }), children: Gb.map((v) => /* @__PURE__ */ u.jsx("option", { value: v, children: l.text(Xb(v)) }, v)) }) }),
        /* @__PURE__ */ u.jsx(Te, { label: l.text("roleRisk"), htmlFor: "role-risk", children: /* @__PURE__ */ u.jsx(jt, { id: "role-risk", value: d.riskLevel, onChange: (v) => f({ ...d, riskLevel: v.target.value }), children: Fb.map((v) => /* @__PURE__ */ u.jsx("option", { value: v, children: l.text(mp(v)) }, v)) }) })
      ] }),
      /* @__PURE__ */ u.jsx(Te, { label: l.text("businessReason"), htmlFor: "role-reason", children: /* @__PURE__ */ u.jsx(tt, { id: "role-reason", maxLength: 512, value: d.businessReason, onChange: (v) => f({ ...d, businessReason: v.target.value }) }) })
    ] }),
    x ? /* @__PURE__ */ u.jsxs("div", { className: "pi-inline-error", role: "alert", children: [
      /* @__PURE__ */ u.jsx(Rt, { size: 16 }),
      x
    ] }) : null,
    /* @__PURE__ */ u.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ u.jsx(te, { type: "button", onClick: r, children: l.text("cancel") }),
      /* @__PURE__ */ u.jsx(te, { type: "submit", variant: "primary", disabled: g, children: g ? l.text("savingRole") : l.text("saveRole") })
    ] })
  ] });
}
function c2({ detail: n, client: l, host: r, i18n: s, mutable: d, onClose: f, onPublished: g }) {
  const [h, x] = y.useState([]), [S, _] = y.useState([]), [v, j] = y.useState([]), [E, O] = y.useState(n.schemaHash), [R, k] = y.useState(!0), [A, Y] = y.useState(""), [U, ee] = y.useState(""), [z, V] = y.useState(), [B, K] = y.useState(), [le, de] = y.useState(!1), [ye, ue] = y.useState(), Ee = d && r.hasCapability(Hn.publishPermissions), De = d && r.hasCapability(Hn.publishFields), Oe = r.hasCapability(Hn.impact);
  y.useEffect(() => {
    const b = new AbortController();
    return Promise.all([l.catalog(s.locale, b.signal), l.grants(n.role.roleId, b.signal), l.fields(n.role.roleId, b.signal)]).then(([I, P, ae]) => {
      x(I), _(P.items), j(ae.items), O(P.schemaHash);
    }).catch((I) => {
      b.signal.aborted || ue(Ci(I));
    }).finally(() => {
      b.signal.aborted || k(!1);
    }), () => b.abort();
  }, [l, n.role.roleId, s.locale]);
  const Q = y.useMemo(() => new Map(S.map((b) => [b.permissionKey, b.dataScope])), [S]), q = y.useMemo(() => {
    const b = A.trim().toLocaleLowerCase();
    return h.filter((I) => !b || `${I.label} ${I.description} ${I.key} ${I.moduleKey}`.toLocaleLowerCase().includes(b));
  }, [h, A]), Z = () => ({ ...n.definition, permissions: S, fieldPermissions: v }), se = async () => {
    de(!0), ue(void 0);
    try {
      V(await l.impact(n.role.roleId, Z()));
    } catch (b) {
      ue(Ci(b));
    } finally {
      de(!1);
    }
  }, me = async () => {
    if (Ia(U)) {
      de(!0), ue(void 0);
      try {
        O(await l.publishGrants(n.role.roleId, S, U, E)), g();
      } catch (b) {
        ue(Ci(b));
      } finally {
        de(!1);
      }
    }
  }, Ae = async () => {
    if (Ia(U)) {
      de(!0), ue(void 0);
      try {
        O(await l.publishFields(n.role.roleId, v, U, E)), g();
      } catch (b) {
        ue(Ci(b));
      } finally {
        de(!1);
      }
    }
  }, He = (b, I, P = "all") => {
    V(void 0), _((ae) => I ? [...ae.filter((ge) => ge.permissionKey !== b), { permissionKey: b, dataScope: P }].sort((ge, Se) => ge.permissionKey.localeCompare(Se.permissionKey)) : ae.filter((ge) => ge.permissionKey !== b));
  }, st = (b) => {
    j((I) => {
      const P = [...I];
      return (B == null ? void 0 : B.index) === void 0 ? P.push(b) : P[B.index] = b, P.sort((ae, ge) => `${ae.resource}.${ae.field}`.localeCompare(`${ge.resource}.${ge.field}`));
    }), K(void 0), V(void 0);
  };
  return /* @__PURE__ */ u.jsxs("div", { className: "pi-role-policy", children: [
    d ? null : /* @__PURE__ */ u.jsxs("div", { className: "pi-role-readonly", children: [
      /* @__PURE__ */ u.jsx(ni, { size: 16 }),
      s.text("globalRoleReadOnly")
    ] }),
    /* @__PURE__ */ u.jsxs("div", { className: "pi-role-policy-meta", children: [
      /* @__PURE__ */ u.jsx("span", { children: "Schema Hash" }),
      /* @__PURE__ */ u.jsxs("code", { title: E, children: [
        E.slice(0, 16),
        "…"
      ] })
    ] }),
    R ? /* @__PURE__ */ u.jsx(uo, { title: s.text("rolePolicyLoading") }) : /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
      /* @__PURE__ */ u.jsxs("form", { className: "pi-search pi-role-search", onSubmit: (b) => b.preventDefault(), children: [
        /* @__PURE__ */ u.jsx(Wl, { size: 16 }),
        /* @__PURE__ */ u.jsx("input", { value: A, onChange: (b) => Y(b.target.value), placeholder: s.text("capabilitySearchPlaceholder") })
      ] }),
      /* @__PURE__ */ u.jsxs("section", { className: "pi-policy-section", children: [
        /* @__PURE__ */ u.jsxs("header", { children: [
          /* @__PURE__ */ u.jsxs("div", { children: [
            /* @__PURE__ */ u.jsx("h3", { children: s.text("functionalPermissions") }),
            /* @__PURE__ */ u.jsx("p", { children: s.text("functionalPermissionsHelp") })
          ] }),
          /* @__PURE__ */ u.jsx("span", { children: s.text("selectedCapabilities", { count: S.length }) })
        ] }),
        /* @__PURE__ */ u.jsx("div", { className: "pi-permission-list", children: q.map((b) => {
          const I = Q.get(b.key);
          return /* @__PURE__ */ u.jsxs("div", { className: I ? "pi-permission-row is-selected" : "pi-permission-row", children: [
            /* @__PURE__ */ u.jsxs("label", { children: [
              /* @__PURE__ */ u.jsx("input", { type: "checkbox", disabled: !Ee, checked: !!I, onChange: (P) => He(b.key, P.target.checked) }),
              /* @__PURE__ */ u.jsxs("span", { children: [
                /* @__PURE__ */ u.jsx("strong", { children: b.label }),
                /* @__PURE__ */ u.jsx("small", { children: b.description || `${b.resourceLabel} · ${b.actionLabel}` }),
                /* @__PURE__ */ u.jsx("code", { children: b.key })
              ] })
            ] }),
            /* @__PURE__ */ u.jsx(jt, { "aria-label": `${b.key} Data Scope`, disabled: !I || !Ee, value: I ?? "all", onChange: (P) => He(b.key, !0, P.target.value), children: Kb.map((P) => /* @__PURE__ */ u.jsx("option", { value: P, children: s.text(d2(P)) }, P)) })
          ] }, b.key);
        }) })
      ] }),
      /* @__PURE__ */ u.jsxs("section", { className: "pi-policy-section", children: [
        /* @__PURE__ */ u.jsxs("header", { children: [
          /* @__PURE__ */ u.jsxs("div", { children: [
            /* @__PURE__ */ u.jsx("h3", { children: s.text("fieldPermissions") }),
            /* @__PURE__ */ u.jsx("p", { children: s.text("fieldPermissionsHelp") })
          ] }),
          /* @__PURE__ */ u.jsxs(te, { disabled: !De, onClick: () => K({ value: { resource: "", field: "", visible: !0, editable: !1, masked: !1 } }), children: [
            /* @__PURE__ */ u.jsx(Ba, { size: 15 }),
            s.text("addFieldRule")
          ] })
        ] }),
        /* @__PURE__ */ u.jsx("div", { className: "pi-field-rule-list", children: v.length ? v.map((b, I) => /* @__PURE__ */ u.jsxs("div", { children: [
          /* @__PURE__ */ u.jsxs("code", { children: [
            b.resource,
            ".",
            b.field
          ] }),
          /* @__PURE__ */ u.jsxs("span", { children: [
            b.visible ? s.text("fieldVisible") : s.text("fieldHidden"),
            " · ",
            b.editable ? s.text("fieldEditable") : s.text("fieldReadOnly"),
            b.masked ? ` · ${s.text("fieldMasked")}` : ""
          ] }),
          /* @__PURE__ */ u.jsx(te, { variant: "ghost", disabled: !De, onClick: () => K({ index: I, value: b }), children: /* @__PURE__ */ u.jsx(Rp, { size: 14 }) }),
          /* @__PURE__ */ u.jsx(te, { variant: "ghost", disabled: !De, onClick: () => {
            j((P) => P.filter((ae, ge) => ge !== I)), V(void 0);
          }, children: /* @__PURE__ */ u.jsx(Nc, { size: 14 }) })
        ] }, `${b.resource}.${b.field}`)) : /* @__PURE__ */ u.jsx("p", { children: s.text("noFieldRules") }) })
      ] })
    ] }),
    Oe ? /* @__PURE__ */ u.jsxs("section", { className: "pi-role-impact-preview", children: [
      /* @__PURE__ */ u.jsxs("header", { children: [
        /* @__PURE__ */ u.jsxs("div", { children: [
          /* @__PURE__ */ u.jsx("strong", { children: s.text("changeImpact") }),
          /* @__PURE__ */ u.jsx("span", { children: s.text("changeImpactHelp") })
        ] }),
        /* @__PURE__ */ u.jsxs(te, { disabled: R || le, onClick: () => void se(), children: [
          /* @__PURE__ */ u.jsx(ni, { size: 16 }),
          s.text(z ? "refreshImpact" : "previewImpact")
        ] })
      ] }),
      z ? /* @__PURE__ */ u.jsxs("div", { className: "pi-impact-grid", children: [
        /* @__PURE__ */ u.jsx(Wn, { label: s.text("affectedUsers"), value: String(z.affectedUserCount) }),
        /* @__PURE__ */ u.jsx(Wn, { label: s.text("addedPermissions"), value: String(z.addedPermissions.length) }),
        /* @__PURE__ */ u.jsx(Wn, { label: s.text("removedPermissions"), value: String(z.removedPermissions.length) }),
        /* @__PURE__ */ u.jsx(Wn, { label: s.text("highRiskCapabilities"), value: String(z.highRiskCapabilities.length) })
      ] }) : null
    ] }) : null,
    /* @__PURE__ */ u.jsx(Te, { label: s.text("businessReason"), htmlFor: "policy-reason", children: /* @__PURE__ */ u.jsx(tt, { id: "policy-reason", maxLength: 512, value: U, onChange: (b) => ee(b.target.value) }) }),
    ye ? /* @__PURE__ */ u.jsxs("div", { className: "pi-inline-error", role: "alert", children: [
      /* @__PURE__ */ u.jsx(Rt, { size: 16 }),
      pp(ye, s)
    ] }) : null,
    /* @__PURE__ */ u.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ u.jsx(te, { onClick: f, children: s.text("close") }),
      /* @__PURE__ */ u.jsx(te, { disabled: !De || !Ia(U) || le, onClick: () => void Ae(), children: s.text("publishFieldPermissions") }),
      /* @__PURE__ */ u.jsx(te, { variant: "primary", disabled: !Ee || !Ia(U) || le, onClick: () => void me(), children: s.text("publishCapabilities") })
    ] }),
    /* @__PURE__ */ u.jsx(Ut, { open: !!B, onOpenChange: (b) => {
      b || K(void 0);
    }, children: B ? /* @__PURE__ */ u.jsx(Lt, { title: B.index === void 0 ? s.text("addFieldRule") : s.text("editFieldRule"), closeLabel: s.text("close"), children: /* @__PURE__ */ u.jsx(u2, { initial: B.value, existing: v.filter((b, I) => I !== B.index), i18n: s, onCancel: () => K(void 0), onSave: st }) }) : null })
  ] });
}
function u2({ initial: n, existing: l, i18n: r, onCancel: s, onSave: d }) {
  const [f, g] = y.useState(n), h = l.some((S) => S.resource === f.resource.trim() && S.field === f.field.trim()), x = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(f.resource.trim()) && /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(f.field.trim()) && !h;
  return /* @__PURE__ */ u.jsxs("div", { className: "pi-form", children: [
    /* @__PURE__ */ u.jsx(Te, { label: r.text("fieldResource"), htmlFor: "field-resource", children: /* @__PURE__ */ u.jsx(tt, { id: "field-resource", className: "pi-code-input", maxLength: 128, value: f.resource, onChange: (S) => g({ ...f, resource: S.target.value }) }) }),
    /* @__PURE__ */ u.jsx(Te, { label: r.text("fieldName"), htmlFor: "field-name", error: h ? r.text("duplicateFieldRule") : void 0, children: /* @__PURE__ */ u.jsx(tt, { id: "field-name", className: "pi-code-input", maxLength: 128, value: f.field, onChange: (S) => g({ ...f, field: S.target.value }) }) }),
    /* @__PURE__ */ u.jsxs("div", { className: "pi-field-toggles", children: [
      /* @__PURE__ */ u.jsxs("label", { children: [
        /* @__PURE__ */ u.jsx("input", { type: "checkbox", checked: f.visible, onChange: (S) => g({ ...f, visible: S.target.checked, editable: S.target.checked ? f.editable : !1 }) }),
        r.text("fieldVisible")
      ] }),
      /* @__PURE__ */ u.jsxs("label", { children: [
        /* @__PURE__ */ u.jsx("input", { type: "checkbox", checked: f.editable, onChange: (S) => g({ ...f, editable: S.target.checked, visible: S.target.checked ? !0 : f.visible }) }),
        r.text("fieldEditable")
      ] }),
      /* @__PURE__ */ u.jsxs("label", { children: [
        /* @__PURE__ */ u.jsx("input", { type: "checkbox", checked: f.masked, onChange: (S) => g({ ...f, masked: S.target.checked }) }),
        r.text("fieldMasked")
      ] })
    ] }),
    /* @__PURE__ */ u.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ u.jsx(te, { onClick: s, children: r.text("cancel") }),
      /* @__PURE__ */ u.jsx(te, { variant: "primary", disabled: !x, onClick: () => d({ ...f, resource: f.resource.trim(), field: f.field.trim() }), children: r.text("saveFieldRule") })
    ] })
  ] });
}
function Wn({ label: n, value: l, code: r = !1 }) {
  return /* @__PURE__ */ u.jsxs("div", { children: [
    /* @__PURE__ */ u.jsx("span", { children: n }),
    r ? /* @__PURE__ */ u.jsx("code", { children: l }) : /* @__PURE__ */ u.jsx("strong", { children: l })
  ] });
}
function uo({ kind: n = "empty", title: l, body: r, action: s }) {
  return /* @__PURE__ */ u.jsxs("div", { className: `pi-state pi-state--${n}`, role: n === "error" ? "alert" : "status", children: [
    n === "error" ? /* @__PURE__ */ u.jsx(Rt, { size: 24 }) : /* @__PURE__ */ u.jsx(ni, { size: 26 }),
    /* @__PURE__ */ u.jsx("strong", { children: l }),
    r ? /* @__PURE__ */ u.jsx("p", { children: r }) : null,
    s
  ] });
}
function Ci(n) {
  return n instanceof Ne ? n : new Ne(0, "network_error");
}
function Ia(n) {
  const l = n.trim();
  return l.length >= 3 && l.length <= 512 && !/[<>\r\n]/.test(l);
}
function pp(n, l) {
  return n.status === 401 ? l.text("roleSessionExpired") : n.status === 403 ? l.text("rolesForbidden") : n.status === 404 ? l.text("roleNotFound") : n.status === 409 || n.status === 412 ? l.text("roleConflict") : l.text("genericRoleError");
}
function gp(n) {
  return { user: "audienceUser", service: "audienceService", business_profile: "audienceBusiness", any: "audienceAny" }[n];
}
function Xb(n) {
  return { manual: "assignmentManual", request_only: "assignmentRequest", system_managed: "assignmentSystem" }[n];
}
function mp(n) {
  return { normal: "riskNormal", elevated: "riskElevated", privileged: "riskPrivileged" }[n];
}
function d2(n) {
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
}, hp = "/praxis/management/service-accounts", Zb = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/, Qb = /^[a-f0-9]{64}$/, rx = ["id", "user_id", "name", "email", "account_type", "reporting_path", "status", "version", "created_at", "updated_at"], f2 = ["given_name", "middle_name", "family_name", "name_prefix", "name_suffix", "native_name", "name_locale", "phone", "locale", "timezone", "org_id", "support_org_id", "manager_user_id", "worker_no", "worker_type", "work_status", "start_date", "end_date"];
class p2 {
  constructor(l) {
    this.host = l;
  }
  async list(l, r) {
    var d;
    const s = new URLSearchParams({ type: l.type, limit: "50" });
    return l.after && s.set("after", l.after), (d = l.search) != null && d.trim() && s.set("search", l.search.trim()), l.status && s.set("status", l.status), m2(await Ve(await this.request(`${hp}?${s}`, { method: "GET", signal: r }), 512 * 1024));
  }
  async get(l, r) {
    return yp(await Ve(await this.request(jn(l), { method: "GET", signal: r }), 64 * 1024));
  }
  async create(l) {
    const r = `${l.accountType === "service" ? "svc" : "auto"}_${crypto.randomUUID().replaceAll("-", "")}`, s = await Ve(await this.request(hp, {
      method: "POST",
      headers: Bf("service_account_create"),
      body: JSON.stringify({ user_id: r, name: l.name.trim(), email: l.email.trim().toLocaleLowerCase("en-US"), account_type: l.accountType, org_id: l.organizationId, status: "active" })
    }), 96 * 1024);
    return yp(s);
  }
  async disableImpact(l) {
    const r = await Ve(await this.request(`${jn(l)}/disable-impact`, { method: "GET" }), 131072);
    return (!En(r) || !ho(r, ["user_id", "profile_bindings", "active_entitlement_role_ids", "sessions_will_be_revoked", "business_facts_preserved"]) || r.user_id !== l || !sc(r.profile_bindings, 1e3) || !xp(r.active_entitlement_role_ids, 1e3) || typeof r.sessions_will_be_revoked != "boolean" || typeof r.business_facts_preserved != "boolean") && xt(), { profileBindingCount: r.profile_bindings.length, activeRoleCount: r.active_entitlement_role_ids.length, sessionsWillBeRevoked: r.sessions_will_be_revoked, businessFactsPreserved: r.business_facts_preserved };
  }
  async setStatus(l, r) {
    await po(await this.request(`${jn(l)}/${r === "active" ? "enable" : "disable"}`, { method: "POST", headers: Sc("service_account_status") }));
  }
  async credentials(l) {
    const r = await Ve(await this.request(`${jn(l)}/credentials`, { method: "GET" }), 524288);
    return (!Array.isArray(r) || r.length > 256) && xt(), r.map(Jb);
  }
  async createCredential(l, r) {
    const s = await Ve(await this.request(`${jn(l)}/credentials`, {
      method: "POST",
      headers: Bf("service_credential_create"),
      body: JSON.stringify({ application_key: l, label: r.label.trim(), audiences: r.audiences, grants: r.grants, expires_at: r.expiresAt })
    }), 131072);
    return ox(s);
  }
  async rotateCredential(l, r) {
    const s = await Ve(await this.request(`${jn(l)}/credentials/${bc(r)}/rotate`, { method: "POST", headers: Sc("service_credential_rotate") }), 131072);
    return ox(s);
  }
  async revokeCredential(l, r) {
    await po(await this.request(`${jn(l)}/credentials/${bc(r)}`, { method: "DELETE", headers: Sc("service_credential_revoke") }));
  }
  async roleAssignments(l) {
    const r = await this.request(`${jn(l)}/role-assignments`, { method: "GET" }), s = await Ve(r, 512 * 1024), d = r.headers.get("X-Resource-Hash");
    return (!d || d !== "empty" && !Qb.test(d) || !Array.isArray(s) || s.length > 1e3) && xt(), { items: s.map((f) => y2(f, l)), schemaHash: d };
  }
  async assignableRoles(l) {
    const r = await Ve(await this.request(`${jn(l)}/assignable-roles`, { method: "GET" }), 1048576);
    return (!Array.isArray(r) || r.length > 1e3) && xt(), r.map(v2);
  }
  async assignRole(l, r) {
    const s = await this.request(`${jn(l)}/role-assignments`, {
      method: "POST",
      headers: g2(r.schemaHash),
      body: JSON.stringify({ role_id: r.roleId, grant_reason: r.reason.trim(), ...r.validUntil ? { valid_until: r.validUntil } : {} })
    });
    await Ve(s, 128 * 1024);
  }
  async revokeRole(l, r, s) {
    await po(await this.request(`${jn(l)}/role-assignments/${bc(r)}`, {
      method: "DELETE",
      headers: Bf("service_role_revoke"),
      body: JSON.stringify({ reason: s.trim() })
    }));
  }
  async effectiveAccess(l) {
    const r = await Ve(await this.request(`${jn(l)}/effective-access`, { method: "GET" }), 2097152);
    (!En(r) || !Uc(r, ["user_id", "known", "authorization_revision", "org_id", "support_org_id", "support_org_scope_ids", "organization_path", "business_profiles", "role_assignments", "role_keys", "permission_set_keys", "permission_set_group_keys", "guardrail_keys", "permissions", "data_access", "field_access", "reference_permissions", "export_rules", "menus"]) || r.user_id !== l || r.known !== !0 || !xp(r.role_keys, 2e3) || !sc(r.permissions, 1e4) || !sc(r.data_access, 1e4) || !sc(r.field_access, 1e4)) && xt();
    const s = r.permissions.map((d) => ((!En(d) || !An(d.key)) && xt(), d.key));
    return r.authorization_revision !== void 0 && !Ga(r.authorization_revision, 1, 256) && xt(), { ...typeof r.authorization_revision == "string" ? { authorizationRevision: r.authorization_revision } : {}, roleKeys: r.role_keys, permissionKeys: s, dataAccessCount: r.data_access.length, fieldAccessCount: r.field_access.length };
  }
  request(l, r) {
    return this.host.request({ audience: et, path: l, init: { ...r, headers: r.headers ?? { Accept: "application/json" } } });
  }
}
function jn(n) {
  return `${hp}/${bc(n)}`;
}
function bc(n) {
  if (!Zb.test(n)) throw new Ne(400, "invalid_request");
  return encodeURIComponent(n);
}
function Bf(n, l) {
  const r = Sc(n);
  return r.set("Content-Type", "application/json"), r;
}
function Sc(n) {
  return new Headers({ Accept: "application/json", "Idempotency-Key": `praxis-identity_${n}_${crypto.randomUUID()}` });
}
function g2(n) {
  if (n !== "empty" && !Qb.test(n)) throw new Ne(400, "invalid_request");
  const l = `service_role_${crypto.randomUUID()}`;
  return new Headers({ Accept: "application/json", "Content-Type": "application/json", "Builder-Task-ID": `praxis-identity.${l}`, "Idempotency-Key": l, "Expected-Schema-Hash": n });
}
function m2(n) {
  return (!En(n) || !(ho(n, ["items", "page_size", "total", "has_next"]) || ho(n, ["items", "page_size", "total", "has_next", "next_id"])) || !Array.isArray(n.items) || n.items.length > 100 || !S2(n.page_size, 1, 100) || !b2(n.total) || n.total < n.items.length || typeof n.has_next != "boolean") && xt(), (n.has_next && !An(n.next_id) || !n.has_next && n.next_id !== void 0) && xt(), { items: n.items.map(yp), total: n.total, hasNext: n.has_next, ...typeof n.next_id == "string" ? { nextCursor: n.next_id } : {} };
}
function yp(n) {
  return (!En(n) || !rx.every((l) => Object.prototype.hasOwnProperty.call(n, l)) || !Uc(n, [...rx, ...f2]) || !vp(n.id) || !An(n.user_id) || !Ga(n.name, 1, 256) || !x2(n.email) || n.account_type !== "service" && n.account_type !== "automation" || !Ga(n.reporting_path, 1, 2048) || n.status !== "active" && n.status !== "disabled" || !vp(n.version)) && xt(), n.org_id !== void 0 && !An(n.org_id) && xt(), { databaseId: n.id, userId: n.user_id, name: n.name, email: n.email, accountType: n.account_type, ...typeof n.org_id == "string" ? { organizationId: n.org_id } : {}, status: n.status, version: n.version, createdAtMillis: Pl(n.created_at), updatedAtMillis: Pl(n.updated_at) };
}
function Jb(n) {
  (!En(n) || !Uc(n, ["credential_id", "user_id", "application_key", "label", "audiences", "grants", "expires_at", "status", "last_used_at", "created_at", "updated_at"]) || !An(n.credential_id) || !An(n.user_id) || n.application_key !== n.user_id || !Ga(n.label, 1, 120) || !xp(n.audiences, 16) || n.audiences.length < 1 || !Array.isArray(n.grants) || n.grants.length < 1 || n.grants.length > 64 || n.status !== "active" && n.status !== "revoked") && xt();
  const l = n.grants.map(h2);
  return { credentialId: n.credential_id, userId: n.user_id, applicationKey: n.application_key, label: n.label, audiences: n.audiences, grants: l, expiresAtMillis: Pl(n.expires_at), status: n.status, ...n.last_used_at === void 0 ? {} : { lastUsedAtMillis: Pl(n.last_used_at) }, createdAtMillis: Pl(n.created_at), updatedAtMillis: Pl(n.updated_at) };
}
function ox(n) {
  (!En(n) || typeof n.token != "string" || n.token.length < 16 || n.token.length > 1024 || /[\u0000\r\n]/.test(n.token)) && xt();
  const l = n.token;
  return { ...Jb(Object.fromEntries(Object.entries(n).filter(([s]) => s !== "token"))), token: l };
}
function h2(n) {
  return (!En(n) || !ho(n, ["resource", "action"]) || !An(n.resource) || !An(n.action)) && xt(), { resource: n.resource, action: n.action };
}
function y2(n, l) {
  const r = ["user_id", "role_id", "binding_key", "profile_id", "source", "status", "valid_from", "valid_until", "granted_by", "grant_reason", "revoked_by", "revoked_at", "revoke_reason", "created_at", "updated_at", "expires_at"];
  (!En(n) || !Uc(n, r) || n.user_id !== l || !An(n.role_id)) && xt();
  for (const s of r.filter((d) => d !== "user_id" && d !== "role_id")) n[s] !== void 0 && !Ga(n[s], 1, 2048) && xt();
  return { userId: l, roleId: n.role_id, ...typeof n.status == "string" ? { status: n.status } : {}, ...typeof n.source == "string" ? { source: n.source } : {}, ...typeof n.valid_until == "string" ? { validUntil: n.valid_until } : {}, ...typeof n.expires_at == "string" ? { expiresAt: n.expires_at } : {}, ...typeof n.grant_reason == "string" ? { grantReason: n.grant_reason } : {} };
}
function v2(n) {
  return (!En(n) || !ho(n, ["id", "role_id", "scope_type", "source_owner", "key", "label", "description", "definition", "status"]) || !vp(n.id) || !An(n.role_id) || !An(n.key) || !Ga(n.label, 1, 256) || typeof n.description != "string" || n.description.length > 2048 || !En(n.definition) || !Ga(n.status, 1, 64)) && xt(), { roleId: n.role_id, key: n.key, label: n.label, description: n.description, status: n.status };
}
function Pl(n) {
  (typeof n != "string" || n.length < 1 || n.length > 64) && xt();
  const l = Date.parse(n);
  return Number.isFinite(l) || xt(), l;
}
function x2(n) {
  return typeof n == "string" && n.length >= 3 && n.length <= 320 && /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(n);
}
function An(n) {
  return typeof n == "string" && Zb.test(n);
}
function Ga(n, l, r) {
  return typeof n == "string" && n.length >= l && n.length <= r && !/[\u0000\r\n<>]/.test(n);
}
function vp(n) {
  return typeof n == "number" && Number.isSafeInteger(n) && n > 0;
}
function b2(n) {
  return typeof n == "number" && Number.isSafeInteger(n) && n >= 0;
}
function S2(n, l, r) {
  return typeof n == "number" && Number.isSafeInteger(n) && n >= l && n <= r;
}
function sc(n, l) {
  return Array.isArray(n) && n.length <= l && n.every(En);
}
function xp(n, l) {
  return Array.isArray(n) && n.length <= l && n.every(An);
}
function ho(n, l) {
  return Object.keys(n).length === l.length && l.every((r) => Object.prototype.hasOwnProperty.call(n, r));
}
function Uc(n, l) {
  return Object.keys(n).every((r) => l.includes(r));
}
function En(n) {
  return typeof n == "object" && n !== null && !Array.isArray(n);
}
function xt() {
  throw new Ne(502, "invalid_response");
}
const Vf = { credentials: [], assignments: [], roles: [] };
function _2({ host: n }) {
  const l = y.useMemo(() => Co(n.locale), [n.locale]), r = y.useMemo(() => new p2(n), [n]), s = y.useMemo(() => new qp(n), [n]), d = n.hasCapability(Jt.search), f = n.hasCapability(Jt.create) && n.hasCapability(Yl.read), g = n.hasCapability(Jt.credentialList), h = n.hasCapability(Jt.credentialCreate), x = n.hasCapability(Jt.credentialRotate), S = n.hasCapability(Jt.credentialRevoke), _ = n.hasCapability(Jt.roleList), v = n.hasCapability(Jt.roleAssign) && n.hasCapability(Jt.roleAssignable), j = n.hasCapability(Jt.roleRevoke), E = n.hasCapability(Jt.effectiveAccess), O = n.hasCapability(Jt.disable) && n.hasCapability(Jt.disableImpact), R = n.hasCapability(Jt.enable), [k, A] = y.useState("loading"), [Y, U] = y.useState(), [ee, z] = y.useState(), [V, B] = y.useState({ items: [], total: 0, hasNext: !1 }), [K, le] = y.useState("service"), [de, ye] = y.useState("all"), [ue, Ee] = y.useState(""), [De, Oe] = y.useState(""), [Q, q] = y.useState(), [Z, se] = y.useState([]), [me, Ae] = y.useState(0), [He, st] = y.useState([]), [b, I] = y.useState(), [P, ae] = y.useState(Vf), [ge, Se] = y.useState(!1), [Ce, re] = y.useState(!1), [fe, it] = y.useState(!1), [It, X] = y.useState(!1), [_e, J] = y.useState(), [ne, Qe] = y.useState(), [Mt, Bt] = y.useState(), [Bn, zn] = y.useState(), [W, Re] = y.useState(), [dt, en] = y.useState(), Pa = y.useRef(0);
  y.useEffect(() => {
    const $ = ++Pa.current, Ie = new AbortController();
    return U(void 0), d ? (A("loading"), r.list({ type: K, after: Q, search: De, ...de === "all" ? {} : { status: de } }, Ie.signal).then((gn) => {
      $ === Pa.current && !Ie.signal.aborted && (B(gn), A("ready"));
    }).catch((gn) => {
      if ($ !== Pa.current || Ie.signal.aborted) return;
      const ga = ei(gn);
      U(ga), A(ga.status === 403 ? "denied" : "error");
    }), () => Ie.abort()) : (A("denied"), B({ items: [], total: 0, hasNext: !1 }), () => Ie.abort());
  }, [K, r, Q, d, me, De, de]), y.useEffect(() => {
    if (!f) {
      st([]);
      return;
    }
    const $ = new AbortController();
    return s.list($.signal).then((Ie) => st(Ie.filter((gn) => gn.status === "active"))).catch(() => {
      $.signal.aborted || st([]);
    }), () => $.abort();
  }, [f, s]), y.useEffect(() => {
    if (!b) {
      ae(Vf);
      return;
    }
    let $ = !1;
    Se(!0);
    const Ie = g ? r.credentials(b.userId) : Promise.resolve([]), gn = _ ? r.roleAssignments(b.userId) : Promise.resolve({ items: [], schemaHash: void 0 }), ga = v ? r.assignableRoles(b.userId) : Promise.resolve([]), Za = E ? r.effectiveAccess(b.userId) : Promise.resolve(void 0);
    return Promise.all([Ie, gn, ga, Za]).then(([or, Qa, Bc, Ro]) => {
      $ || ae({ credentials: or, assignments: Qa.items, roles: Bc, ...Qa.schemaHash ? { schemaHash: Qa.schemaHash } : {}, ...Ro ? { effective: Ro } : {} });
    }).catch((or) => {
      $ || ae({ ...Vf, error: ei(or) });
    }).finally(() => {
      $ || Se(!1);
    }), () => {
      $ = !0;
    };
  }, [r, v, g, E, _, me, b]);
  const pn = y.useMemo(() => new Map(He.map(($) => [$.organizationUnitId, $.name])), [He]), nr = y.useMemo(() => [
    { accessorKey: "name", header: l.text("serviceAccount"), cell: ({ row: $ }) => /* @__PURE__ */ u.jsxs("span", { className: "pi-member-name", children: [
      /* @__PURE__ */ u.jsx("i", { children: /* @__PURE__ */ u.jsx(J_, { size: 15 }) }),
      /* @__PURE__ */ u.jsxs("span", { children: [
        /* @__PURE__ */ u.jsx("strong", { children: $.original.name }),
        /* @__PURE__ */ u.jsx("small", { children: $.original.email })
      ] })
    ] }) },
    { accessorKey: "accountType", header: l.text("serviceAccountType"), cell: ({ row: $ }) => l.text($.original.accountType === "service" ? "serviceAccountTypeService" : "serviceAccountTypeAutomation") },
    { id: "organization", header: l.text("memberOrganization"), cell: ({ row: $ }) => $.original.organizationId ? pn.get($.original.organizationId) ?? $.original.organizationId : l.text("notAssigned") },
    { accessorKey: "status", header: l.text("status"), cell: ({ row: $ }) => /* @__PURE__ */ u.jsx(sx, { status: $.original.status, i18n: l }) },
    { accessorKey: "updatedAtMillis", header: l.text("updated"), cell: ({ getValue: $ }) => /* @__PURE__ */ u.jsx("span", { className: "pi-date", children: l.date(Number($())) }) },
    { id: "actions", header: () => /* @__PURE__ */ u.jsx("span", { className: "pi-sr-only", children: l.text("actions") }), cell: ({ row: $ }) => /* @__PURE__ */ u.jsx(te, { variant: "ghost", className: "pi-row-action", "aria-label": l.text("serviceAccountDetails"), onClick: (Ie) => {
      Ie.stopPropagation(), I($.original);
    }, children: /* @__PURE__ */ u.jsx(xo, { size: 18 }) }) }
  ], [l, pn]), Xa = vo({ data: V.items, columns: nr, getCoreRowModel: yo() }), ir = () => Ae(($) => $ + 1), ar = () => {
    q(void 0), se([]), ir();
  }, lr = ($) => {
    $.preventDefault(), Oe(ue.trim()), q(void 0), se([]);
  }, fa = ($) => {
    le($), q(void 0), se([]), I(void 0);
  }, rr = async () => {
    if (ne)
      try {
        await r.setStatus(ne.account.userId, ne.next), en(l.text(ne.next === "active" ? "serviceAccountEnabled" : "serviceAccountDisabled")), I(void 0), Qe(void 0), ar();
      } catch ($) {
        z(ei($)), Qe(void 0);
      }
  }, Ic = async ($) => {
    const Ie = $.status === "active" ? "disabled" : "active";
    if (Ie === "active") {
      Qe({ account: $, next: Ie });
      return;
    }
    try {
      Qe({ account: $, next: Ie, impact: await r.disableImpact($.userId) });
    } catch (gn) {
      z(ei(gn));
    }
  }, pa = () => {
    ir(), en(l.text("serviceAccountUpdated"));
  };
  return /* @__PURE__ */ u.jsxs("main", { className: "pi-page", lang: l.locale, children: [
    /* @__PURE__ */ u.jsxs("header", { className: "pi-page-header", children: [
      /* @__PURE__ */ u.jsxs("div", { children: [
        /* @__PURE__ */ u.jsx("p", { className: "pi-eyebrow", children: "Praxis Identity" }),
        /* @__PURE__ */ u.jsx("h1", { children: l.text("serviceAccountsTitle") }),
        /* @__PURE__ */ u.jsx("p", { className: "pi-page-description", children: l.text("serviceAccountsDescription") })
      ] }),
      /* @__PURE__ */ u.jsxs(te, { variant: "primary", disabled: !f || He.length === 0, onClick: () => re(!0), children: [
        /* @__PURE__ */ u.jsx(Ba, { size: 17 }),
        l.text("createServiceAccount")
      ] })
    ] }),
    /* @__PURE__ */ u.jsxs("section", { className: "pi-authority", children: [
      /* @__PURE__ */ u.jsx(ni, { size: 19 }),
      /* @__PURE__ */ u.jsxs("div", { children: [
        /* @__PURE__ */ u.jsx("h2", { children: l.text("serviceAccountAuthorityTitle") }),
        /* @__PURE__ */ u.jsx("p", { children: l.text("serviceAccountAuthorityBody") })
      ] }),
      /* @__PURE__ */ u.jsxs("span", { className: "pi-read-only", children: [
        /* @__PURE__ */ u.jsx(bo, { size: 14 }),
        l.text("noHumanPassword")
      ] })
    ] }),
    dt ? /* @__PURE__ */ u.jsxs("div", { className: "pi-notice pi-notice--success", role: "status", children: [
      /* @__PURE__ */ u.jsx(Tc, { size: 18 }),
      dt,
      /* @__PURE__ */ u.jsx("button", { onClick: () => en(void 0), "aria-label": l.text("close"), children: "×" })
    ] }) : null,
    ee ? /* @__PURE__ */ u.jsxs("div", { className: "pi-inline-error pi-page-error", role: "alert", children: [
      /* @__PURE__ */ u.jsx(Rt, { size: 17 }),
      Va(ee, l)
    ] }) : null,
    /* @__PURE__ */ u.jsxs("section", { className: "pi-workspace", children: [
      /* @__PURE__ */ u.jsxs("div", { className: "pi-account-tabs", role: "tablist", "aria-label": l.text("serviceAccountType"), children: [
        /* @__PURE__ */ u.jsx("button", { role: "tab", "aria-selected": K === "service", onClick: () => fa("service"), children: l.text("serviceAccountTypeService") }),
        /* @__PURE__ */ u.jsx("button", { role: "tab", "aria-selected": K === "automation", onClick: () => fa("automation"), children: l.text("serviceAccountTypeAutomation") })
      ] }),
      /* @__PURE__ */ u.jsxs("div", { className: "pi-toolbar", children: [
        /* @__PURE__ */ u.jsxs("form", { className: "pi-search", onSubmit: lr, children: [
          /* @__PURE__ */ u.jsx(Wl, { size: 16 }),
          /* @__PURE__ */ u.jsx("input", { value: ue, maxLength: 256, onChange: ($) => Ee($.target.value), placeholder: l.text("serviceAccountSearchPlaceholder"), "aria-label": l.text("serviceAccountSearchLabel") })
        ] }),
        /* @__PURE__ */ u.jsxs("label", { className: "pi-filter", children: [
          /* @__PURE__ */ u.jsx("span", { children: l.text("status") }),
          /* @__PURE__ */ u.jsxs(jt, { value: de, onChange: ($) => {
            ye($.target.value), q(void 0), se([]);
          }, children: [
            /* @__PURE__ */ u.jsx("option", { value: "all", children: l.text("allStatuses") }),
            /* @__PURE__ */ u.jsx("option", { value: "active", children: l.text("active") }),
            /* @__PURE__ */ u.jsx("option", { value: "disabled", children: l.text("memberDisabledStatus") })
          ] })
        ] }),
        /* @__PURE__ */ u.jsx("span", { className: "pi-current-page", children: l.text("serviceAccountCount", { visible: V.items.length, total: V.total }) }),
        /* @__PURE__ */ u.jsxs(te, { variant: "ghost", onClick: ir, children: [
          /* @__PURE__ */ u.jsx(So, { size: 16 }),
          l.text("refresh")
        ] })
      ] }),
      /* @__PURE__ */ u.jsxs("div", { className: "pi-table-region", "aria-busy": k === "loading", children: [
        k === "loading" ? /* @__PURE__ */ u.jsx(so, { title: l.text("serviceAccountsLoading") }) : null,
        k === "denied" ? /* @__PURE__ */ u.jsx(so, { title: l.text("serviceAccountsForbidden"), danger: !0 }) : null,
        k === "error" ? /* @__PURE__ */ u.jsx(so, { title: Va(Y, l), danger: !0 }) : null,
        k === "ready" && V.items.length === 0 ? /* @__PURE__ */ u.jsx(so, { title: De || de !== "all" ? l.text("serviceAccountNoMatchesTitle") : l.text("serviceAccountEmptyTitle"), body: De || de !== "all" ? l.text("serviceAccountNoMatchesBody") : l.text("serviceAccountEmptyBody") }) : null,
        k === "ready" && V.items.length > 0 ? /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
          /* @__PURE__ */ u.jsxs("table", { className: "pi-table", children: [
            /* @__PURE__ */ u.jsx("thead", { children: Xa.getHeaderGroups().map(($) => /* @__PURE__ */ u.jsx("tr", { children: $.headers.map((Ie) => /* @__PURE__ */ u.jsx("th", { children: ai(Ie.column.columnDef.header, Ie.getContext()) }, Ie.id)) }, $.id)) }),
            /* @__PURE__ */ u.jsx("tbody", { children: Xa.getRowModel().rows.map(($) => /* @__PURE__ */ u.jsx("tr", { tabIndex: 0, onClick: () => I($.original), onKeyDown: (Ie) => {
              Ie.key === "Enter" && I($.original);
            }, children: $.getVisibleCells().map((Ie) => /* @__PURE__ */ u.jsx("td", { children: ai(Ie.column.columnDef.cell, Ie.getContext()) }, Ie.id)) }, $.id)) })
          ] }),
          /* @__PURE__ */ u.jsx("div", { className: "pi-card-list", children: V.items.map(($) => /* @__PURE__ */ u.jsxs("button", { className: "pi-account-card", onClick: () => I($), children: [
            /* @__PURE__ */ u.jsxs("span", { children: [
              /* @__PURE__ */ u.jsx("strong", { children: $.name }),
              /* @__PURE__ */ u.jsx("small", { children: $.email })
            ] }),
            /* @__PURE__ */ u.jsx(sx, { status: $.status, i18n: l })
          ] }, $.userId)) })
        ] }) : null
      ] }),
      /* @__PURE__ */ u.jsxs("div", { className: "pi-pagination", children: [
        /* @__PURE__ */ u.jsxs(te, { variant: "ghost", disabled: Z.length === 0, onClick: () => {
          const $ = [...Z];
          q($.pop()), se($);
        }, children: [
          /* @__PURE__ */ u.jsx(Ac, { size: 16 }),
          l.text("previousPage")
        ] }),
        /* @__PURE__ */ u.jsxs(te, { variant: "ghost", disabled: !V.hasNext || !V.nextCursor, onClick: () => {
          se(($) => [...$, Q]), q(V.nextCursor);
        }, children: [
          /* @__PURE__ */ u.jsx(zc, { size: 16 }),
          l.text("nextPage")
        ] })
      ] })
    ] }),
    /* @__PURE__ */ u.jsx(Ut, { open: b !== void 0, onOpenChange: ($) => {
      $ || I(void 0);
    }, children: /* @__PURE__ */ u.jsx(Lt, { kind: "drawer", title: (b == null ? void 0 : b.name) ?? l.text("serviceAccountDetails"), description: b == null ? void 0 : b.email, closeLabel: l.text("close"), children: b ? /* @__PURE__ */ u.jsxs("div", { className: "pi-service-drawer", children: [
      /* @__PURE__ */ u.jsxs("section", { className: "pi-detail-section", children: [
        /* @__PURE__ */ u.jsxs("div", { className: "pi-detail-grid", children: [
          /* @__PURE__ */ u.jsx(cc, { label: l.text("serviceAccountIdentifier"), value: b.userId }),
          /* @__PURE__ */ u.jsx(cc, { label: l.text("serviceAccountType"), value: l.text(b.accountType === "service" ? "serviceAccountTypeService" : "serviceAccountTypeAutomation") }),
          /* @__PURE__ */ u.jsx(cc, { label: l.text("memberOrganization"), value: b.organizationId ? pn.get(b.organizationId) ?? b.organizationId : l.text("notAssigned") }),
          /* @__PURE__ */ u.jsx(cc, { label: l.text("status"), value: l.text(b.status === "active" ? "active" : "memberDisabledStatus") })
        ] }),
        /* @__PURE__ */ u.jsx("div", { className: "pi-dialog-actions", children: /* @__PURE__ */ u.jsx(te, { variant: b.status === "active" ? "danger" : "secondary", disabled: b.status === "active" ? !O : !R, onClick: () => void Ic(b), children: l.text(b.status === "active" ? "disableServiceAccount" : "enableServiceAccount") }) })
      ] }),
      ge ? /* @__PURE__ */ u.jsx(so, { title: l.text("serviceAccountDetailsLoading") }) : P.error ? /* @__PURE__ */ u.jsxs("div", { className: "pi-inline-error", children: [
        /* @__PURE__ */ u.jsx(Rt, { size: 16 }),
        Va(P.error, l)
      ] }) : /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
        /* @__PURE__ */ u.jsxs("section", { className: "pi-detail-section", children: [
          /* @__PURE__ */ u.jsxs("div", { className: "pi-section-heading", children: [
            /* @__PURE__ */ u.jsxs("div", { children: [
              /* @__PURE__ */ u.jsx("h3", { children: l.text("serviceCredentials") }),
              /* @__PURE__ */ u.jsx("p", { children: l.text("serviceCredentialHelp") })
            ] }),
            /* @__PURE__ */ u.jsxs(te, { disabled: !h || b.status !== "active", onClick: () => it(!0), children: [
              /* @__PURE__ */ u.jsx(Ba, { size: 15 }),
              l.text("issueCredential")
            ] })
          ] }),
          P.credentials.length === 0 ? /* @__PURE__ */ u.jsx("p", { className: "pi-muted", children: l.text("noServiceCredentials") }) : /* @__PURE__ */ u.jsx("div", { className: "pi-credential-list", children: P.credentials.map(($) => /* @__PURE__ */ u.jsx(A2, { value: $, i18n: l, onRotate: x && $.status === "active" ? () => Bt($) : void 0, onRevoke: S && $.status === "active" ? () => zn($) : void 0 }, $.credentialId)) })
        ] }),
        /* @__PURE__ */ u.jsxs("section", { className: "pi-detail-section", children: [
          /* @__PURE__ */ u.jsxs("div", { className: "pi-section-heading", children: [
            /* @__PURE__ */ u.jsxs("div", { children: [
              /* @__PURE__ */ u.jsx("h3", { children: l.text("serviceRoles") }),
              /* @__PURE__ */ u.jsx("p", { children: l.text("serviceRolesHelp") })
            ] }),
            /* @__PURE__ */ u.jsxs(te, { disabled: !v || !P.schemaHash || b.status !== "active", onClick: () => X(!0), children: [
              /* @__PURE__ */ u.jsx(Ba, { size: 15 }),
              l.text("assignRole")
            ] })
          ] }),
          P.assignments.length === 0 ? /* @__PURE__ */ u.jsx("p", { className: "pi-muted", children: l.text("noServiceRoles") }) : /* @__PURE__ */ u.jsx("div", { className: "pi-role-chip-list", children: P.assignments.map(($) => /* @__PURE__ */ u.jsxs("span", { className: "pi-role-chip", children: [
            /* @__PURE__ */ u.jsxs("span", { children: [
              /* @__PURE__ */ u.jsx("strong", { children: $.roleId }),
              /* @__PURE__ */ u.jsx("small", { children: $.status ?? l.text("active") })
            ] }),
            j ? /* @__PURE__ */ u.jsx("button", { "aria-label": l.text("revokeRole"), onClick: () => Re($), children: /* @__PURE__ */ u.jsx(Nc, { size: 14 }) }) : null
          ] }, $.roleId)) })
        ] }),
        /* @__PURE__ */ u.jsxs("section", { className: "pi-detail-section", children: [
          /* @__PURE__ */ u.jsx("h3", { children: l.text("effectiveAccess") }),
          P.effective ? /* @__PURE__ */ u.jsxs("div", { className: "pi-effective-summary", children: [
            /* @__PURE__ */ u.jsx("span", { children: l.text("effectiveRoleCount", { count: P.effective.roleKeys.length }) }),
            /* @__PURE__ */ u.jsx("span", { children: l.text("effectivePermissionCount", { count: P.effective.permissionKeys.length }) }),
            /* @__PURE__ */ u.jsx("span", { children: l.text("effectiveFieldCount", { count: P.effective.fieldAccessCount }) }),
            P.effective.authorizationRevision ? /* @__PURE__ */ u.jsx("code", { children: P.effective.authorizationRevision }) : null
          ] }) : /* @__PURE__ */ u.jsx("p", { className: "pi-muted", children: l.text("effectiveAccessUnavailable") })
        ] })
      ] })
    ] }) : null }) }),
    /* @__PURE__ */ u.jsx(C2, { open: Ce, onOpenChange: re, i18n: l, organizations: He, type: K, onSave: async ($) => {
      const Ie = await r.create($);
      re(!1), fa(Ie.accountType), en(l.text("serviceAccountCreated")), ar(), I(Ie);
    } }),
    b ? /* @__PURE__ */ u.jsx(j2, { open: fe, onOpenChange: it, account: b, i18n: l, onSave: async ($) => {
      const Ie = await r.createCredential(b.userId, $);
      it(!1), J(Ie), pa();
    } }) : null,
    b ? /* @__PURE__ */ u.jsx(w2, { open: It, onOpenChange: X, roles: P.roles.filter(($) => !P.assignments.some((Ie) => Ie.roleId === $.roleId)), schemaHash: P.schemaHash, i18n: l, onSave: async ($) => {
      await r.assignRole(b.userId, $), X(!1), pa();
    } }) : null,
    /* @__PURE__ */ u.jsx(R2, { value: _e, open: _e !== void 0, onClose: () => J(void 0), i18n: l }),
    /* @__PURE__ */ u.jsx(qf, { open: ne !== void 0, title: l.text((ne == null ? void 0 : ne.next) === "active" ? "enableServiceAccountTitle" : "disableServiceAccountTitle"), description: (ne == null ? void 0 : ne.next) === "active" ? l.text("enableServiceAccountDescription") : l.text("disableServiceAccountDescription"), detail: ne != null && ne.impact ? l.text("disableServiceAccountImpact", { sessions: z2(ne.impact.sessionsWillBeRevoked, l), roles: ne.impact.activeRoleCount, profiles: ne.impact.profileBindingCount }) : void 0, action: l.text((ne == null ? void 0 : ne.next) === "active" ? "enableServiceAccount" : "disableServiceAccount"), danger: (ne == null ? void 0 : ne.next) !== "active", onCancel: () => Qe(void 0), onConfirm: () => void rr(), i18n: l }),
    /* @__PURE__ */ u.jsx(qf, { open: Mt !== void 0, title: l.text("rotateCredentialTitle"), description: l.text("rotateCredentialDescription"), action: l.text("rotateCredential"), danger: !0, onCancel: () => Bt(void 0), onConfirm: () => {
      !b || !Mt || r.rotateCredential(b.userId, Mt.credentialId).then(($) => {
        Bt(void 0), J($), pa();
      }).catch(($) => {
        Bt(void 0), z(ei($));
      });
    }, i18n: l }),
    /* @__PURE__ */ u.jsx(qf, { open: Bn !== void 0, title: l.text("revokeCredentialTitle"), description: l.text("revokeCredentialDescription"), action: l.text("revokeCredential"), danger: !0, onCancel: () => zn(void 0), onConfirm: () => {
      !b || !Bn || r.revokeCredential(b.userId, Bn.credentialId).then(() => {
        zn(void 0), pa();
      }).catch(($) => {
        zn(void 0), z(ei($));
      });
    }, i18n: l }),
    b ? /* @__PURE__ */ u.jsx(E2, { value: W, open: W !== void 0, i18n: l, onCancel: () => Re(void 0), onConfirm: async ($) => {
      W && (await r.revokeRole(b.userId, W.roleId, $), Re(void 0), pa());
    } }) : null
  ] });
}
function C2({ open: n, onOpenChange: l, organizations: r, type: s, i18n: d, onSave: f }) {
  const [g, h] = y.useState(""), [x, S] = y.useState(""), [_, v] = y.useState(s), [j, E] = y.useState(""), [O, R] = y.useState(!1), [k, A] = y.useState("");
  y.useEffect(() => {
    var U;
    n && (h(""), S(""), v(s), E(((U = r[0]) == null ? void 0 : U.organizationUnitId) ?? ""), A(""));
  }, [n, r, s]);
  const Y = async (U) => {
    if (U.preventDefault(), !Lc(g, 1, 256) || !/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(x) || !j) {
      A(d.text("invalidServiceAccountForm"));
      return;
    }
    R(!0);
    try {
      await f({ name: g.trim(), email: x.trim(), accountType: _, organizationId: j });
    } catch (ee) {
      A(Va(ei(ee), d));
    } finally {
      R(!1);
    }
  };
  return /* @__PURE__ */ u.jsx(Ut, { open: n, onOpenChange: l, children: /* @__PURE__ */ u.jsx(Lt, { title: d.text("createServiceAccountTitle"), description: d.text("createServiceAccountDescription"), closeLabel: d.text("close"), children: /* @__PURE__ */ u.jsxs("form", { className: "pi-form", onSubmit: (U) => void Y(U), children: [
    /* @__PURE__ */ u.jsx(Te, { label: d.text("serviceAccountName"), htmlFor: "service-name", children: /* @__PURE__ */ u.jsx(tt, { id: "service-name", value: g, maxLength: 256, onChange: (U) => h(U.target.value) }) }),
    /* @__PURE__ */ u.jsx(Te, { label: d.text("serviceAccountEmail"), htmlFor: "service-email", children: /* @__PURE__ */ u.jsx(tt, { id: "service-email", type: "email", value: x, maxLength: 320, onChange: (U) => S(U.target.value) }) }),
    /* @__PURE__ */ u.jsx(Te, { label: d.text("serviceAccountType"), htmlFor: "service-type", children: /* @__PURE__ */ u.jsxs(jt, { id: "service-type", value: _, onChange: (U) => v(U.target.value), children: [
      /* @__PURE__ */ u.jsx("option", { value: "service", children: d.text("serviceAccountTypeService") }),
      /* @__PURE__ */ u.jsx("option", { value: "automation", children: d.text("serviceAccountTypeAutomation") })
    ] }) }),
    /* @__PURE__ */ u.jsx(Te, { label: d.text("memberOrganization"), htmlFor: "service-org", children: /* @__PURE__ */ u.jsx(jt, { id: "service-org", value: j, onChange: (U) => E(U.target.value), children: r.map((U) => /* @__PURE__ */ u.jsx("option", { value: U.organizationUnitId, children: U.name }, U.organizationUnitId)) }) }),
    /* @__PURE__ */ u.jsxs("div", { className: "pi-warning", children: [
      /* @__PURE__ */ u.jsx(Rt, { size: 16 }),
      /* @__PURE__ */ u.jsx("span", { children: d.text("serviceAccountNoPasswordWarning") })
    ] }),
    k ? /* @__PURE__ */ u.jsx("div", { className: "pi-inline-error", children: k }) : null,
    /* @__PURE__ */ u.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ u.jsx(te, { type: "button", onClick: () => l(!1), children: d.text("cancel") }),
      /* @__PURE__ */ u.jsx(te, { type: "submit", variant: "primary", disabled: O, children: O ? d.text("savingMember") : d.text("createServiceAccount") })
    ] })
  ] }) }) });
}
function j2({ open: n, onOpenChange: l, account: r, i18n: s, onSave: d }) {
  const [f, g] = y.useState(""), [h, x] = y.useState([""]), [S, _] = y.useState([{ resource: "", action: "" }]), [v, j] = y.useState(""), [E, O] = y.useState(""), [R, k] = y.useState(!1), A = cx(new Date(Date.now() + 366 * 24 * 60 * 60 * 1e3));
  y.useEffect(() => {
    if (n) {
      const U = new Date(Date.now() + 7776e6);
      g(""), x([""]), _([{ resource: "", action: "" }]), j(cx(U)), O("");
    }
  }, [n]);
  const Y = async (U) => {
    U.preventDefault();
    const ee = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/, z = h.map((le) => le.trim()), V = S.map((le) => ({ resource: le.resource.trim(), action: le.action.trim() })), B = new Date(v), K = Date.now();
    if (!Lc(f, 1, 120) || z.length < 1 || z.length > 16 || z.some((le) => !ee.test(le)) || new Set(z).size !== z.length || V.length < 1 || V.length > 64 || V.some((le) => !ee.test(le.resource) || !ee.test(le.action)) || new Set(V.map((le) => `${le.resource}\0${le.action}`)).size !== V.length || !Number.isFinite(B.getTime()) || B.getTime() < K + 300 * 1e3 || B.getTime() > K + 366 * 24 * 60 * 60 * 1e3) {
      O(s.text("invalidServiceCredentialForm"));
      return;
    }
    k(!0);
    try {
      await d({ label: f.trim(), audiences: z, grants: V, expiresAt: B.toISOString() });
    } catch (le) {
      O(Va(ei(le), s));
    } finally {
      k(!1);
    }
  };
  return /* @__PURE__ */ u.jsx(Ut, { open: n, onOpenChange: l, children: /* @__PURE__ */ u.jsx(Lt, { kind: "wide", title: s.text("issueCredentialTitle"), description: s.text("issueCredentialDescription"), closeLabel: s.text("close"), children: /* @__PURE__ */ u.jsxs("form", { className: "pi-form", onSubmit: (U) => void Y(U), children: [
    /* @__PURE__ */ u.jsx(Te, { label: s.text("credentialLabel"), htmlFor: "credential-label", children: /* @__PURE__ */ u.jsx(tt, { id: "credential-label", value: f, maxLength: 120, onChange: (U) => g(U.target.value) }) }),
    /* @__PURE__ */ u.jsx(Te, { label: s.text("credentialApplication"), help: s.text("credentialApplicationHelp"), htmlFor: "credential-app", children: /* @__PURE__ */ u.jsx(tt, { id: "credential-app", value: r.userId, readOnly: !0 }) }),
    /* @__PURE__ */ u.jsxs("div", { className: "pi-structured-list", children: [
      /* @__PURE__ */ u.jsxs("div", { className: "pi-section-heading", children: [
        /* @__PURE__ */ u.jsx("strong", { children: s.text("credentialAudiences") }),
        /* @__PURE__ */ u.jsx(te, { type: "button", disabled: h.length >= 16, onClick: () => x((U) => [...U, ""]), children: s.text("addAudience") })
      ] }),
      h.map((U, ee) => /* @__PURE__ */ u.jsxs("div", { className: "pi-structured-row", children: [
        /* @__PURE__ */ u.jsx(tt, { "aria-label": `${s.text("credentialAudiences")} ${ee + 1}`, value: U, maxLength: 128, onChange: (z) => x((V) => V.map((B, K) => K === ee ? z.target.value : B)) }),
        /* @__PURE__ */ u.jsx(te, { type: "button", variant: "ghost", disabled: h.length === 1, onClick: () => x((z) => z.filter((V, B) => B !== ee)), children: "×" })
      ] }, ee))
    ] }),
    /* @__PURE__ */ u.jsxs("div", { className: "pi-structured-list", children: [
      /* @__PURE__ */ u.jsxs("div", { className: "pi-section-heading", children: [
        /* @__PURE__ */ u.jsx("strong", { children: s.text("credentialGrants") }),
        /* @__PURE__ */ u.jsx(te, { type: "button", disabled: S.length >= 64, onClick: () => _((U) => [...U, { resource: "", action: "" }]), children: s.text("addGrant") })
      ] }),
      S.map((U, ee) => /* @__PURE__ */ u.jsxs("div", { className: "pi-structured-row pi-grant-row", children: [
        /* @__PURE__ */ u.jsx(tt, { "aria-label": s.text("grantResource"), placeholder: s.text("grantResource"), value: U.resource, maxLength: 128, onChange: (z) => _((V) => V.map((B, K) => K === ee ? { ...B, resource: z.target.value } : B)) }),
        /* @__PURE__ */ u.jsx(tt, { "aria-label": s.text("grantAction"), placeholder: s.text("grantAction"), value: U.action, maxLength: 128, onChange: (z) => _((V) => V.map((B, K) => K === ee ? { ...B, action: z.target.value } : B)) }),
        /* @__PURE__ */ u.jsx(te, { type: "button", variant: "ghost", disabled: S.length === 1, onClick: () => _((z) => z.filter((V, B) => B !== ee)), children: "×" })
      ] }, ee))
    ] }),
    /* @__PURE__ */ u.jsx(Te, { label: s.text("credentialExpiry"), help: s.text("credentialExpiryHelp"), htmlFor: "credential-expiry", children: /* @__PURE__ */ u.jsx(tt, { id: "credential-expiry", type: "datetime-local", value: v, max: A, onChange: (U) => j(U.target.value) }) }),
    /* @__PURE__ */ u.jsxs("div", { className: "pi-warning", children: [
      /* @__PURE__ */ u.jsx(Rt, { size: 16 }),
      /* @__PURE__ */ u.jsx("span", { children: s.text("credentialExactScopeWarning") })
    ] }),
    E ? /* @__PURE__ */ u.jsx("div", { className: "pi-inline-error", children: E }) : null,
    /* @__PURE__ */ u.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ u.jsx(te, { type: "button", onClick: () => l(!1), children: s.text("cancel") }),
      /* @__PURE__ */ u.jsx(te, { type: "submit", variant: "primary", disabled: R, children: R ? s.text("savingMember") : s.text("issueCredential") })
    ] })
  ] }) }) });
}
function w2({ open: n, onOpenChange: l, roles: r, schemaHash: s, i18n: d, onSave: f }) {
  const [g, h] = y.useState(""), [x, S] = y.useState(""), [_, v] = y.useState(""), [j, E] = y.useState(""), [O, R] = y.useState(!1);
  y.useEffect(() => {
    var A;
    n && (h(((A = r[0]) == null ? void 0 : A.roleId) ?? ""), S(""), v(""), E(""));
  }, [n, r]);
  const k = async (A) => {
    if (A.preventDefault(), !g || !s || !Lc(x, 3, 512)) {
      E(d.text("invalidServiceRoleForm"));
      return;
    }
    R(!0);
    try {
      await f({ roleId: g, reason: x.trim(), schemaHash: s, ..._ ? { validUntil: new Date(_).toISOString() } : {} });
    } catch (Y) {
      E(Va(ei(Y), d));
    } finally {
      R(!1);
    }
  };
  return /* @__PURE__ */ u.jsx(Ut, { open: n, onOpenChange: l, children: /* @__PURE__ */ u.jsx(Lt, { title: d.text("assignRoleTitle"), description: d.text("assignRoleDescription"), closeLabel: d.text("close"), children: /* @__PURE__ */ u.jsxs("form", { className: "pi-form", onSubmit: (A) => void k(A), children: [
    /* @__PURE__ */ u.jsx(Te, { label: d.text("role"), htmlFor: "service-role", children: /* @__PURE__ */ u.jsx(jt, { id: "service-role", value: g, onChange: (A) => h(A.target.value), children: r.map((A) => /* @__PURE__ */ u.jsxs("option", { value: A.roleId, children: [
      A.label,
      " (",
      A.key,
      ")"
    ] }, A.roleId)) }) }),
    /* @__PURE__ */ u.jsx(Te, { label: d.text("roleValidUntil"), help: d.text("roleValidUntilHelp"), htmlFor: "service-role-until", children: /* @__PURE__ */ u.jsx(tt, { id: "service-role-until", type: "datetime-local", value: _, onChange: (A) => v(A.target.value) }) }),
    /* @__PURE__ */ u.jsx(Te, { label: d.text("businessReason"), htmlFor: "service-role-reason", children: /* @__PURE__ */ u.jsx(tt, { id: "service-role-reason", value: x, maxLength: 512, onChange: (A) => S(A.target.value) }) }),
    j ? /* @__PURE__ */ u.jsx("div", { className: "pi-inline-error", children: j }) : null,
    /* @__PURE__ */ u.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ u.jsx(te, { type: "button", onClick: () => l(!1), children: d.text("cancel") }),
      /* @__PURE__ */ u.jsx(te, { type: "submit", variant: "primary", disabled: O || r.length === 0, children: d.text("assignRole") })
    ] })
  ] }) }) });
}
function R2({ value: n, open: l, onClose: r, i18n: s }) {
  const [d, f] = y.useState(!1);
  return y.useEffect(() => {
    l || f(!1);
  }, [l]), /* @__PURE__ */ u.jsx(Ut, { open: l, onOpenChange: (g) => {
    g || r();
  }, children: /* @__PURE__ */ u.jsxs(Lt, { title: s.text("credentialSecretTitle"), description: s.text("credentialSecretDescription"), closeLabel: s.text("close"), children: [
    /* @__PURE__ */ u.jsxs("div", { className: "pi-secret-surface", children: [
      /* @__PURE__ */ u.jsx("code", { children: n == null ? void 0 : n.token }),
      /* @__PURE__ */ u.jsxs(te, { onClick: () => {
        n && navigator.clipboard.writeText(n.token).then(() => f(!0));
      }, children: [
        /* @__PURE__ */ u.jsx(jx, { size: 16 }),
        d ? s.text("copied") : s.text("copyCredential")
      ] })
    ] }),
    /* @__PURE__ */ u.jsxs("p", { className: "pi-warning", children: [
      /* @__PURE__ */ u.jsx(Rt, { size: 16 }),
      s.text("credentialSecretLostWarning")
    ] }),
    /* @__PURE__ */ u.jsx("div", { className: "pi-dialog-actions", children: /* @__PURE__ */ u.jsx(te, { variant: "primary", onClick: r, children: s.text("credentialSavedClose") }) })
  ] }) });
}
function E2({ value: n, open: l, onCancel: r, onConfirm: s, i18n: d }) {
  const [f, g] = y.useState(""), [h, x] = y.useState("");
  return y.useEffect(() => {
    l && (g(""), x(""));
  }, [l]), /* @__PURE__ */ u.jsx(Ka, { open: l, children: /* @__PURE__ */ u.jsxs(Ya, { title: d.text("revokeRoleTitle"), description: d.text("revokeRoleDescription", { role: (n == null ? void 0 : n.roleId) ?? "" }), children: [
    /* @__PURE__ */ u.jsx(Te, { label: d.text("businessReason"), htmlFor: "role-revoke-reason", children: /* @__PURE__ */ u.jsx(tt, { id: "role-revoke-reason", value: f, maxLength: 512, onChange: (S) => g(S.target.value) }) }),
    h ? /* @__PURE__ */ u.jsx("div", { className: "pi-inline-error", children: h }) : null,
    /* @__PURE__ */ u.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ u.jsx($a, { asChild: !0, children: /* @__PURE__ */ u.jsx(te, { onClick: r, children: d.text("cancel") }) }),
      /* @__PURE__ */ u.jsx(tr, { asChild: !0, children: /* @__PURE__ */ u.jsx(te, { variant: "danger", onClick: (S) => {
        if (S.preventDefault(), !Lc(f, 3, 512)) {
          x(d.text("invalidServiceRoleForm"));
          return;
        }
        s(f).catch((_) => x(Va(ei(_), d)));
      }, children: d.text("revokeRole") }) })
    ] })
  ] }) });
}
function qf({ open: n, title: l, description: r, detail: s, action: d, danger: f, onCancel: g, onConfirm: h, i18n: x }) {
  return /* @__PURE__ */ u.jsx(Ka, { open: n, children: /* @__PURE__ */ u.jsxs(Ya, { title: l, description: r, children: [
    s ? /* @__PURE__ */ u.jsx("p", { className: "pi-impact-summary", children: s }) : null,
    /* @__PURE__ */ u.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ u.jsx($a, { asChild: !0, children: /* @__PURE__ */ u.jsx(te, { onClick: g, children: x.text("cancel") }) }),
      /* @__PURE__ */ u.jsx(tr, { asChild: !0, children: /* @__PURE__ */ u.jsx(te, { variant: f ? "danger" : "primary", onClick: h, children: d }) })
    ] })
  ] }) });
}
function A2({ value: n, i18n: l, onRotate: r, onRevoke: s }) {
  const d = n.expiresAtMillis <= Date.now();
  return /* @__PURE__ */ u.jsxs("article", { className: "pi-credential-row", children: [
    /* @__PURE__ */ u.jsxs("div", { children: [
      /* @__PURE__ */ u.jsx("strong", { children: n.label }),
      /* @__PURE__ */ u.jsx("small", { children: n.credentialId })
    ] }),
    /* @__PURE__ */ u.jsxs("div", { className: "pi-credential-scope", children: [
      /* @__PURE__ */ u.jsx("span", { children: n.audiences.join(", ") }),
      /* @__PURE__ */ u.jsx("small", { children: n.grants.map((f) => `${f.resource}.${f.action}`).join(", ") })
    ] }),
    /* @__PURE__ */ u.jsx(oa, { tone: n.status === "revoked" ? "danger" : d ? "warning" : "success", children: l.text(n.status === "revoked" ? "revoked" : d ? "expired" : "active") }),
    /* @__PURE__ */ u.jsxs("div", { children: [
      /* @__PURE__ */ u.jsx(te, { variant: "ghost", disabled: !r, onClick: r, children: l.text("rotateCredential") }),
      /* @__PURE__ */ u.jsx(te, { variant: "ghost", disabled: !s, onClick: s, children: l.text("revokeCredential") })
    ] })
  ] });
}
function sx({ status: n, i18n: l }) {
  return /* @__PURE__ */ u.jsx(oa, { tone: n === "active" ? "success" : "danger", children: l.text(n === "active" ? "active" : "memberDisabledStatus") });
}
function cc({ label: n, value: l }) {
  return /* @__PURE__ */ u.jsxs("div", { className: "pi-detail-item", children: [
    /* @__PURE__ */ u.jsx("span", { children: n }),
    /* @__PURE__ */ u.jsx("strong", { children: l })
  ] });
}
function so({ title: n, body: l, danger: r }) {
  return /* @__PURE__ */ u.jsxs("div", { className: `pi-state ${r ? "pi-state--error" : ""}`, children: [
    /* @__PURE__ */ u.jsx("h3", { children: n }),
    l ? /* @__PURE__ */ u.jsx("p", { children: l }) : null
  ] });
}
function ei(n) {
  return n instanceof Ne ? n : new Ne(0, "network_error");
}
function Va(n, l) {
  return n ? n.status === 401 ? l.text("memberSessionExpired") : n.status === 403 ? l.text("serviceAccountsForbidden") : n.status === 404 ? l.text("serviceAccountNotFound") : n.status === 409 || n.status === 412 ? l.text("serviceAccountConflict") : l.text("genericServiceAccountError") : l.text("genericServiceAccountError");
}
function z2(n, l) {
  return l.text(n ? "yes" : "no");
}
function cx(n) {
  return new Date(n.getTime() - n.getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
}
function Lc(n, l, r) {
  const s = n.trim();
  return s.length >= l && s.length <= r && !/[\u0000\r\n<>]/.test(s);
}
const T2 = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/, N2 = /^[A-Za-z0-9_-]{43}$/, D2 = /(?:PRIVATE[\s_-]*KEY|BEGIN[\s_-]|OPENSSH|PKCS\s*#?8)/i;
function O2(n) {
  return T2.test(n.trim());
}
function M2(n) {
  const l = n.trim();
  if (!l) return "required";
  if (D2.test(l) || l.includes("=") || /\s/.test(l)) return "private";
  if (!N2.test(l)) return "invalid";
  try {
    const r = l.replaceAll("-", "+").replaceAll("_", "/") + "=";
    if (atob(r).length !== 32) return "invalid";
  } catch {
    return "invalid";
  }
}
function Wb(n) {
  const l = n.trim();
  return l.length >= 3 && l.length <= 512 && !/[\u0000\r\n<>&]/.test(l);
}
function k2(n, l = Date.now()) {
  if (!n) return;
  const r = new Date(n).getTime();
  return Number.isFinite(r) && r > l ? r : Number.NaN;
}
function e0(n) {
  return `${n}:${crypto.randomUUID()}`;
}
function H2({ host: n }) {
  const l = y.useMemo(() => Co(n.locale), [n.locale]), r = y.useMemo(() => new oC(n), [n]), s = n.hasCapability(Af.read), d = n.hasCapability(Af.create), f = n.hasCapability(Af.revoke), [g, h] = y.useState("loading"), [x, S] = y.useState(), [_, v] = y.useState([]), [j, E] = y.useState(), [O, R] = y.useState([void 0]), [k, A] = y.useState(0), [Y, U] = y.useState(""), [ee, z] = y.useState("all"), [V, B] = y.useState(), [K, le] = y.useState(!1), [de, ye] = y.useState(), [ue, Ee] = y.useState(), [De, Oe] = y.useState(), Q = y.useRef(0), q = y.useRef(null), Z = y.useRef(null), se = y.useRef(null), me = y.useRef(null), Ae = y.useCallback(async (J) => {
    const ne = ++Q.current;
    if (h("loading"), S(void 0), v([]), E(void 0), !s) {
      h("denied");
      return;
    }
    try {
      const Qe = await r.list(J);
      if (Q.current !== ne) return;
      v(Qe.items), E(Qe.nextCursor), h("ready");
    } catch (Qe) {
      if (Q.current !== ne) return;
      const Mt = Qe instanceof Ne ? Qe : new Ne(0, "network_error");
      S(Mt), h(Mt.status === 403 ? "denied" : "error");
    }
  }, [r, s]);
  y.useEffect(() => {
    Ae(O[k]);
  }, [O, Ae, k]);
  const He = y.useMemo(() => {
    const J = Y.trim().toLocaleLowerCase(l.locale);
    return _.filter((ne) => {
      const Qe = a0(ne);
      return ee !== "all" && Qe !== ee ? !1 : J ? [ne.applicationKey, ne.keyId, ne.subjectId, ne.publicKeyThumbprint].some((Mt) => Mt.toLocaleLowerCase(l.locale).includes(J)) : !0;
    });
  }, [l.locale, _, Y, ee]), st = y.useCallback((J) => {
    document.activeElement instanceof HTMLElement && (Z.current = document.activeElement), ye(J), le(!0);
  }, []), b = (J) => {
    le(J), J || dc(Z.current, q.current);
  }, I = y.useCallback((J, ne) => {
    se.current = ne, B(J);
  }, []), P = () => {
    B(void 0), dc(se.current, q.current);
  }, ae = (J) => {
    me.current = se.current, Ee(J), B(void 0);
  }, ge = () => {
    Ee(void 0), dc(me.current, q.current);
  }, Se = y.useCallback(() => {
    Oe(void 0), Ae(O[k]);
  }, [O, Ae, k]), Ce = y.useMemo(() => [
    Gf("applicationKey", l.text("application")),
    Gf("keyId", l.text("keyId")),
    Gf("subjectId", l.text("subject")),
    {
      id: "status",
      header: l.text("status"),
      cell: ({ row: J }) => /* @__PURE__ */ u.jsx(Kp, { item: J.original, i18n: l })
    },
    {
      accessorKey: "publicKeyThumbprint",
      header: l.text("fingerprint"),
      cell: ({ getValue: J }) => /* @__PURE__ */ u.jsx("code", { className: "pi-code pi-fingerprint", children: i0(String(J())) })
    },
    {
      id: "expires",
      header: l.text("expires"),
      cell: ({ row: J }) => /* @__PURE__ */ u.jsx("span", { className: "pi-date", children: J.original.expiresAtMillis ? l.date(J.original.expiresAtMillis) : l.text("never") })
    },
    {
      id: "actions",
      header: () => /* @__PURE__ */ u.jsx("span", { className: "pi-sr-only", children: l.text("actions") }),
      enableHiding: !1,
      cell: ({ row: J }) => /* @__PURE__ */ u.jsx(
        te,
        {
          variant: "ghost",
          className: "pi-row-action",
          "aria-label": `${l.text("details")}: ${J.original.keyId}`,
          onClick: (ne) => {
            ne.stopPropagation(), I(J.original, ne.currentTarget);
          },
          children: /* @__PURE__ */ u.jsx(xo, { "aria-hidden": "true", size: 18 })
        }
      )
    }
  ], [l, I]), [re, fe] = y.useState({ subjectId: !1 }), it = vo({ data: He, columns: Ce, state: { columnVisibility: re }, onColumnVisibilityChange: fe, getCoreRowModel: yo() }), It = _.filter($p), X = () => {
    j && (R((J) => [...J.slice(0, k + 1), j]), A((J) => J + 1), B(void 0));
  }, _e = () => {
    k !== 0 && (A((J) => J - 1), B(void 0));
  };
  return /* @__PURE__ */ u.jsxs("main", { className: "pi-page", lang: l.locale, children: [
    /* @__PURE__ */ u.jsxs("header", { className: "pi-page-header", children: [
      /* @__PURE__ */ u.jsxs("div", { children: [
        /* @__PURE__ */ u.jsx("p", { className: "pi-eyebrow", children: "Praxis Identity" }),
        /* @__PURE__ */ u.jsx("h1", { children: l.text("pageTitle") }),
        /* @__PURE__ */ u.jsx("p", { className: "pi-page-description", children: l.text("pageDescription") })
      ] }),
      /* @__PURE__ */ u.jsxs(te, { ref: q, variant: "primary", disabled: !d || It.length === 0, onClick: () => st(), title: d ? void 0 : l.text("permissionDeniedAction"), children: [
        /* @__PURE__ */ u.jsx(bo, { "aria-hidden": "true", size: 17 }),
        l.text("rotateKey")
      ] })
    ] }),
    /* @__PURE__ */ u.jsxs("section", { className: "pi-authority", "aria-labelledby": "pi-authority-title", children: [
      /* @__PURE__ */ u.jsx(ni, { "aria-hidden": "true", size: 19 }),
      /* @__PURE__ */ u.jsxs("div", { children: [
        /* @__PURE__ */ u.jsx("h2", { id: "pi-authority-title", children: l.text("authorityTitle") }),
        /* @__PURE__ */ u.jsx("p", { children: l.text("authorityBody") })
      ] }),
      /* @__PURE__ */ u.jsxs("span", { className: "pi-read-only", children: [
        /* @__PURE__ */ u.jsx(jv, { "aria-hidden": "true", size: 14 }),
        l.text("readOnly")
      ] })
    ] }),
    De ? /* @__PURE__ */ u.jsxs("div", { className: "pi-notice pi-notice--success", role: "status", children: [
      /* @__PURE__ */ u.jsx(Tc, { "aria-hidden": "true", size: 18 }),
      /* @__PURE__ */ u.jsx("span", { children: De }),
      /* @__PURE__ */ u.jsx("button", { onClick: () => Oe(void 0), "aria-label": l.text("close"), children: "×" })
    ] }) : null,
    /* @__PURE__ */ u.jsxs("section", { className: "pi-workspace", "aria-label": l.text("pageTitle"), children: [
      /* @__PURE__ */ u.jsxs("div", { className: "pi-toolbar", children: [
        /* @__PURE__ */ u.jsxs("label", { className: "pi-search", children: [
          /* @__PURE__ */ u.jsx("span", { className: "pi-sr-only", children: l.text("searchLabel") }),
          /* @__PURE__ */ u.jsx(Wl, { "aria-hidden": "true", size: 16 }),
          /* @__PURE__ */ u.jsx("input", { value: Y, onChange: (J) => U(J.target.value), placeholder: l.text("searchPlaceholder") })
        ] }),
        /* @__PURE__ */ u.jsxs("label", { className: "pi-filter", children: [
          /* @__PURE__ */ u.jsx("span", { children: l.text("statusFilter") }),
          /* @__PURE__ */ u.jsxs(jt, { value: ee, onChange: (J) => z(J.target.value), children: [
            /* @__PURE__ */ u.jsx("option", { value: "all", children: l.text("allStatuses") }),
            /* @__PURE__ */ u.jsx("option", { value: "active", children: l.text("active") }),
            /* @__PURE__ */ u.jsx("option", { value: "expired", children: l.text("expired") }),
            /* @__PURE__ */ u.jsx("option", { value: "revoked", children: l.text("revoked") })
          ] })
        ] }),
        /* @__PURE__ */ u.jsxs("details", { className: "pi-columns", children: [
          /* @__PURE__ */ u.jsxs("summary", { children: [
            /* @__PURE__ */ u.jsx(W_, { "aria-hidden": "true", size: 16 }),
            l.text("columns")
          ] }),
          /* @__PURE__ */ u.jsx("div", { className: "pi-columns-menu", children: it.getAllLeafColumns().filter((J) => J.getCanHide()).map((J) => /* @__PURE__ */ u.jsxs("label", { children: [
            /* @__PURE__ */ u.jsx("input", { type: "checkbox", checked: J.getIsVisible(), onChange: J.getToggleVisibilityHandler() }),
            V2(J.id, l)
          ] }, J.id)) })
        ] }),
        /* @__PURE__ */ u.jsxs("span", { className: "pi-current-page", children: [
          /* @__PURE__ */ u.jsx(jv, { "aria-hidden": "true", size: 14 }),
          l.text("currentPageOnly")
        ] }),
        /* @__PURE__ */ u.jsxs(te, { variant: "ghost", onClick: Se, disabled: g === "loading", children: [
          /* @__PURE__ */ u.jsx(So, { "aria-hidden": "true", size: 16 }),
          l.text("refresh")
        ] })
      ] }),
      /* @__PURE__ */ u.jsxs("div", { className: "pi-table-region", "aria-live": "polite", "aria-busy": g === "loading", children: [
        g === "loading" ? /* @__PURE__ */ u.jsx(co, { kind: "loading", title: l.text("loading") }) : null,
        g === "denied" ? /* @__PURE__ */ u.jsx(co, { kind: "error", title: l.text("forbidden") }) : null,
        g === "error" ? /* @__PURE__ */ u.jsx(co, { kind: "error", title: n0(x, l), action: /* @__PURE__ */ u.jsx(te, { onClick: Se, children: l.text("retry") }) }) : null,
        g === "ready" && _.length === 0 ? /* @__PURE__ */ u.jsx(co, { kind: "empty", title: l.text("emptyTitle"), body: l.text("emptyBody") }) : null,
        g === "ready" && _.length > 0 && He.length === 0 ? /* @__PURE__ */ u.jsx(co, { kind: "empty", title: l.text("noMatchesTitle"), body: l.text("noMatchesBody") }) : null,
        g === "ready" && He.length > 0 ? /* @__PURE__ */ u.jsxs(u.Fragment, { children: [
          /* @__PURE__ */ u.jsxs("table", { className: "pi-table", children: [
            /* @__PURE__ */ u.jsx("thead", { children: it.getHeaderGroups().map((J) => /* @__PURE__ */ u.jsx("tr", { children: J.headers.map((ne) => /* @__PURE__ */ u.jsx("th", { children: ne.isPlaceholder ? null : ai(ne.column.columnDef.header, ne.getContext()) }, ne.id)) }, J.id)) }),
            /* @__PURE__ */ u.jsx("tbody", { children: it.getRowModel().rows.map((J) => /* @__PURE__ */ u.jsx("tr", { tabIndex: 0, onClick: (ne) => I(J.original, ne.currentTarget), onKeyDown: (ne) => {
              ne.key === "Enter" && I(J.original, ne.currentTarget);
            }, children: J.getVisibleCells().map((ne) => /* @__PURE__ */ u.jsx("td", { children: ai(ne.column.columnDef.cell, ne.getContext()) }, ne.id)) }, `${J.original.applicationKey}:${J.original.keyId}`)) })
          ] }),
          /* @__PURE__ */ u.jsx("div", { className: "pi-mobile-list", children: He.map((J) => /* @__PURE__ */ u.jsx(B2, { item: J, i18n: l, onOpen: (ne) => I(J, ne) }, `${J.applicationKey}:${J.keyId}`)) })
        ] }) : null
      ] }),
      g === "ready" && _.length > 0 ? /* @__PURE__ */ u.jsxs("footer", { className: "pi-pagination", children: [
        /* @__PURE__ */ u.jsx("span", { children: l.text("visibleCount", { visible: He.length, loaded: _.length }) }),
        /* @__PURE__ */ u.jsxs("div", { children: [
          /* @__PURE__ */ u.jsxs(te, { variant: "secondary", onClick: _e, disabled: k === 0, children: [
            /* @__PURE__ */ u.jsx(Ac, { "aria-hidden": "true", size: 16 }),
            l.text("previousPage")
          ] }),
          /* @__PURE__ */ u.jsx("span", { children: l.text("pageNumber", { page: k + 1 }) }),
          /* @__PURE__ */ u.jsxs(te, { variant: "secondary", onClick: X, disabled: !j, children: [
            l.text("nextPage"),
            /* @__PURE__ */ u.jsx(zc, { "aria-hidden": "true", size: 16 })
          ] })
        ] })
      ] }) : null
    ] }),
    /* @__PURE__ */ u.jsx(
      U2,
      {
        open: K,
        onOpenChange: b,
        sources: It,
        preferred: de,
        client: r,
        i18n: l,
        onCreated: (J) => {
          le(!1), ye(void 0), B(J), Oe(l.text("rotateSuccess")), Ae(O[k]);
        }
      }
    ),
    /* @__PURE__ */ u.jsx(
      L2,
      {
        item: V,
        open: !!V,
        onOpenChange: (J) => {
          J || P();
        },
        onRotate: (J) => {
          B(void 0), st(J);
        },
        onRevoke: ae,
        mayCreate: d,
        mayRevoke: f,
        i18n: l
      }
    ),
    /* @__PURE__ */ u.jsx(
      I2,
      {
        target: ue,
        onOpenChange: (J) => {
          J || ge();
        },
        client: r,
        i18n: l,
        onRevoked: () => {
          Ee(void 0), Oe(l.text("revokeSuccess")), dc(me.current, q.current), Ae(O[k]);
        }
      }
    )
  ] });
}
function U2({ open: n, onOpenChange: l, sources: r, preferred: s, client: d, i18n: f, onCreated: g }) {
  const h = { sourceKeyId: "", newKeyId: "", publicKey: "", expiresAt: "", reason: "" }, [x, S] = y.useState(h), [_, v] = y.useState({}), [j, E] = y.useState(!1), [O, R] = y.useState(), [k, A] = y.useState("");
  y.useEffect(() => {
    if (!n) return;
    const z = s && r.some((V) => q2(V, s)) ? s : r[0];
    S({ ...h, sourceKeyId: z ? uc(z) : "" }), v({}), R(void 0), A(e0("rotate"));
  }, [n]);
  const Y = r.find((z) => uc(z) === x.sourceKeyId), U = (z, V) => S((B) => ({ ...B, [z]: V })), ee = async (z) => {
    z.preventDefault();
    const V = {};
    (!Y || !$p(Y)) && (V.sourceKeyId = f.text("sourceUnavailable")), x.newKeyId.trim() ? O2(x.newKeyId) ? Y && x.newKeyId.trim() === Y.keyId && (V.newKeyId = f.text("sameKeyId")) : V.newKeyId = f.text("invalidIdentifier") : V.newKeyId = f.text("fieldRequired");
    const B = M2(x.publicKey);
    B === "required" ? V.publicKey = f.text("fieldRequired") : B === "private" ? V.publicKey = f.text("privateKeyRejected") : B === "invalid" && (V.publicKey = f.text("invalidPublicKey"));
    const K = k2(x.expiresAt);
    if (Number.isNaN(K) && (V.expiresAt = f.text("invalidExpiry")), Wb(x.reason) || (V.reason = f.text("invalidReason")), v(V), Object.keys(V).length || !Y) return;
    E(!0), R(void 0);
    const le = {
      applicationKey: Y.applicationKey,
      sourceKeyId: Y.keyId,
      keyId: x.newKeyId.trim(),
      publicKey: x.publicKey.trim(),
      reason: x.reason.trim(),
      idempotencyKey: k,
      ...K === void 0 ? {} : { expiresAtMillis: K }
    };
    try {
      g(await d.rotate(le));
    } catch (de) {
      R(de instanceof Ne ? de : new Ne(0, "network_error"));
    } finally {
      E(!1);
    }
  };
  return /* @__PURE__ */ u.jsx(Ut, { open: n, onOpenChange: (z) => {
    j || l(z);
  }, children: /* @__PURE__ */ u.jsx(Lt, { title: f.text("rotateTitle"), description: f.text("rotateDescription"), closeLabel: f.text("close"), children: /* @__PURE__ */ u.jsxs("form", { className: "pi-form", onSubmit: ee, children: [
    O ? /* @__PURE__ */ u.jsx(t0, { failure: O, i18n: f }) : null,
    /* @__PURE__ */ u.jsx(Te, { label: f.text("sourceKey"), help: f.text("sourceKeyHelp"), error: _.sourceKeyId, htmlFor: "pi-source-key", children: /* @__PURE__ */ u.jsx(jt, { id: "pi-source-key", value: x.sourceKeyId, onChange: (z) => U("sourceKeyId", z.target.value), "aria-invalid": !!_.sourceKeyId, children: r.map((z) => /* @__PURE__ */ u.jsxs("option", { value: uc(z), children: [
      z.applicationKey,
      " · ",
      z.keyId
    ] }, uc(z))) }) }),
    /* @__PURE__ */ u.jsx(Te, { label: f.text("newKeyId"), help: f.text("newKeyIdHelp"), error: _.newKeyId, htmlFor: "pi-new-key-id", children: /* @__PURE__ */ u.jsx(tt, { id: "pi-new-key-id", value: x.newKeyId, onChange: (z) => U("newKeyId", z.target.value), autoComplete: "off", spellCheck: !1, "aria-invalid": !!_.newKeyId }) }),
    /* @__PURE__ */ u.jsx(Te, { label: f.text("publicKey"), help: f.text("publicKeyHelp"), error: _.publicKey, htmlFor: "pi-public-key", children: /* @__PURE__ */ u.jsx(jc, { id: "pi-public-key", className: "pi-code-input", value: x.publicKey, onChange: (z) => U("publicKey", z.target.value), autoComplete: "off", spellCheck: !1, rows: 3, "aria-invalid": !!_.publicKey }) }),
    /* @__PURE__ */ u.jsx(Te, { label: f.text("optionalExpiry"), error: _.expiresAt, htmlFor: "pi-expiry", children: /* @__PURE__ */ u.jsx(tt, { id: "pi-expiry", type: "datetime-local", value: x.expiresAt, onChange: (z) => U("expiresAt", z.target.value), "aria-invalid": !!_.expiresAt }) }),
    /* @__PURE__ */ u.jsx(Te, { label: f.text("operationReason"), error: _.reason, htmlFor: "pi-rotate-reason", children: /* @__PURE__ */ u.jsx(jc, { id: "pi-rotate-reason", value: x.reason, onChange: (z) => U("reason", z.target.value), placeholder: f.text("rotateReasonPlaceholder"), rows: 3, maxLength: 512, "aria-invalid": !!_.reason }) }),
    /* @__PURE__ */ u.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ u.jsx(te, { type: "button", onClick: () => l(!1), disabled: j, children: f.text("cancel") }),
      /* @__PURE__ */ u.jsx(te, { type: "submit", variant: "primary", disabled: j, children: j ? f.text("registering") : f.text("registerKey") })
    ] })
  ] }) }) });
}
function L2({ item: n, open: l, onOpenChange: r, onRotate: s, onRevoke: d, mayCreate: f, mayRevoke: g, i18n: h }) {
  return n ? /* @__PURE__ */ u.jsx(Ut, { open: l, onOpenChange: r, children: /* @__PURE__ */ u.jsxs(Lt, { kind: "drawer", title: h.text("details"), description: `${n.applicationKey} · ${n.keyId}`, closeLabel: h.text("close"), children: [
    /* @__PURE__ */ u.jsxs("div", { className: "pi-drawer-body", children: [
      /* @__PURE__ */ u.jsx(Kp, { item: n, i18n: h }),
      /* @__PURE__ */ u.jsx(la, { label: h.text("application"), value: n.applicationKey, code: !0 }),
      /* @__PURE__ */ u.jsx(la, { label: h.text("keyId"), value: n.keyId, code: !0 }),
      /* @__PURE__ */ u.jsx(la, { label: h.text("subject"), value: n.subjectId, code: !0 }),
      /* @__PURE__ */ u.jsx(la, { label: h.text("fingerprint"), value: n.publicKeyThumbprint, code: !0 }),
      /* @__PURE__ */ u.jsx(la, { label: h.text("authorizationRevision"), value: n.authorizationRevision, code: !0 }),
      /* @__PURE__ */ u.jsx(la, { label: h.text("created"), value: h.date(n.createdAtMillis) }),
      /* @__PURE__ */ u.jsx(la, { label: h.text("updated"), value: h.date(n.updatedAtMillis) }),
      /* @__PURE__ */ u.jsx(la, { label: h.text("expires"), value: n.expiresAtMillis ? h.date(n.expiresAtMillis) : h.text("never") }),
      /* @__PURE__ */ u.jsxs("div", { className: "pi-permissions", children: [
        /* @__PURE__ */ u.jsx("h3", { children: h.text("permissions") }),
        n.permissions.map((x, S) => /* @__PURE__ */ u.jsxs("div", { className: "pi-permission", children: [
          /* @__PURE__ */ u.jsx("span", { children: h.text("permissionAudience") }),
          /* @__PURE__ */ u.jsx("code", { children: x.audience }),
          /* @__PURE__ */ u.jsx("span", { children: h.text("permissionGrant") }),
          /* @__PURE__ */ u.jsxs("code", { children: [
            x.grant.resource,
            ":",
            x.grant.action
          ] })
        ] }, `${x.audience}:${x.grant.resource}:${x.grant.action}:${S}`))
      ] })
    ] }),
    /* @__PURE__ */ u.jsxs("div", { className: "pi-drawer-actions", children: [
      /* @__PURE__ */ u.jsx(te, { disabled: !f || !$p(n), onClick: () => s(n), children: h.text("rotateFrom") }),
      /* @__PURE__ */ u.jsx(te, { variant: "danger", disabled: !g || n.status !== "active", onClick: () => d(n), children: h.text("revoke") })
    ] })
  ] }) }) : null;
}
function I2({ target: n, onOpenChange: l, client: r, i18n: s, onRevoked: d }) {
  const [f, g] = y.useState(""), [h, x] = y.useState(""), [S, _] = y.useState(), [v, j] = y.useState(!1), [E, O] = y.useState("");
  if (y.useEffect(() => {
    n && (g(""), x(""), _(void 0), O(e0("revoke")));
  }, [n]), !n) return null;
  const R = async (k) => {
    if (k.preventDefault(), !Wb(f)) {
      x(s.text("invalidReason"));
      return;
    }
    x(""), _(void 0), j(!0);
    const A = {
      applicationKey: n.applicationKey,
      keyId: n.keyId,
      reason: f.trim(),
      idempotencyKey: E,
      expectedRevision: n.revision
    };
    try {
      await r.revoke(A), d();
    } catch (Y) {
      _(Y instanceof Ne ? Y : new Ne(0, "network_error"));
    } finally {
      j(!1);
    }
  };
  return /* @__PURE__ */ u.jsx(Ka, { open: !!n, onOpenChange: (k) => {
    v || l(k);
  }, children: /* @__PURE__ */ u.jsxs(Ya, { title: s.text("revokeTitle"), description: s.text("revokeDescription"), children: [
    /* @__PURE__ */ u.jsxs("div", { className: "pi-impact-key", children: [
      /* @__PURE__ */ u.jsx("code", { children: n.applicationKey }),
      /* @__PURE__ */ u.jsx("span", { children: "/" }),
      /* @__PURE__ */ u.jsx("code", { children: n.keyId }),
      /* @__PURE__ */ u.jsx("small", { children: n.publicKeyThumbprint })
    ] }),
    /* @__PURE__ */ u.jsxs("form", { className: "pi-form", onSubmit: R, children: [
      S ? /* @__PURE__ */ u.jsx(t0, { failure: S, i18n: s }) : null,
      /* @__PURE__ */ u.jsx(Te, { label: s.text("operationReason"), error: h, htmlFor: "pi-revoke-reason", children: /* @__PURE__ */ u.jsx(jc, { id: "pi-revoke-reason", value: f, onChange: (k) => g(k.target.value), placeholder: s.text("revokeReasonPlaceholder"), rows: 3, maxLength: 512, "aria-invalid": !!h }) }),
      /* @__PURE__ */ u.jsxs("div", { className: "pi-dialog-actions", children: [
        /* @__PURE__ */ u.jsx($a, { asChild: !0, children: /* @__PURE__ */ u.jsx(te, { type: "button", disabled: v, children: s.text("cancel") }) }),
        /* @__PURE__ */ u.jsx(te, { type: "submit", variant: "danger", disabled: v, children: v ? s.text("revoking") : s.text("confirmRevoke") })
      ] })
    ] })
  ] }) });
}
function t0({ failure: n, i18n: l }) {
  return /* @__PURE__ */ u.jsxs("div", { className: "pi-inline-error", role: "alert", children: [
    /* @__PURE__ */ u.jsx(Rt, { "aria-hidden": "true", size: 17 }),
    n0(n, l)
  ] });
}
function n0(n, l) {
  return n ? n.status === 401 ? l.text("sessionExpired") : n.status === 403 ? l.text("forbidden") : n.status === 404 ? l.text("notFound") : n.status === 409 ? l.text("conflict") : l.text("genericError") : l.text("genericError");
}
function co({ kind: n, title: l, body: r, action: s }) {
  return /* @__PURE__ */ u.jsxs("div", { className: `pi-state pi-state--${n}`, children: [
    n === "loading" ? /* @__PURE__ */ u.jsx("span", { className: "pi-spinner", "aria-hidden": "true" }) : n === "error" ? /* @__PURE__ */ u.jsx(Rt, { "aria-hidden": "true", size: 22 }) : /* @__PURE__ */ u.jsx(bo, { "aria-hidden": "true", size: 22 }),
    /* @__PURE__ */ u.jsx("strong", { children: l }),
    r ? /* @__PURE__ */ u.jsx("p", { children: r }) : null,
    s
  ] });
}
function Kp({ item: n, i18n: l }) {
  const r = a0(n);
  return /* @__PURE__ */ u.jsx(oa, { tone: r === "active" ? "success" : r === "expired" ? "warning" : "danger", children: l.text(r) });
}
function la({ label: n, value: l, code: r = !1 }) {
  return /* @__PURE__ */ u.jsxs("div", { className: "pi-definition", children: [
    /* @__PURE__ */ u.jsx("span", { className: "pi-definition-label", children: n }),
    /* @__PURE__ */ u.jsx("span", { className: r ? "pi-code" : void 0, children: l })
  ] });
}
function B2({ item: n, i18n: l, onOpen: r }) {
  return /* @__PURE__ */ u.jsxs("button", { className: "pi-mobile-card", onClick: (s) => r(s.currentTarget), children: [
    /* @__PURE__ */ u.jsxs("span", { children: [
      /* @__PURE__ */ u.jsx("code", { children: n.applicationKey }),
      /* @__PURE__ */ u.jsx(Kp, { item: n, i18n: l })
    ] }),
    /* @__PURE__ */ u.jsx("strong", { children: n.keyId }),
    /* @__PURE__ */ u.jsxs("small", { children: [
      l.text("fingerprint"),
      ": ",
      i0(n.publicKeyThumbprint)
    ] })
  ] });
}
function Gf(n, l) {
  return { accessorKey: n, header: l, cell: ({ getValue: r }) => /* @__PURE__ */ u.jsx("code", { className: "pi-code", children: String(r()) }) };
}
function V2(n, l) {
  const r = {
    applicationKey: "application",
    keyId: "keyId",
    subjectId: "subject",
    status: "status",
    publicKeyThumbprint: "fingerprint",
    expires: "expires"
  };
  return r[n] ? l.text(r[n]) : n;
}
function i0(n) {
  return n.length <= 18 ? n : `${n.slice(0, 9)}…${n.slice(-7)}`;
}
function a0(n) {
  return n.status === "revoked" ? "revoked" : n.expiresAtMillis !== void 0 && n.expiresAtMillis <= Date.now() ? "expired" : "active";
}
function $p(n) {
  return n.status === "active" && (n.expiresAtMillis === void 0 || n.expiresAtMillis > Date.now());
}
function uc(n) {
  return `${n.applicationKey}\0${n.keyId}`;
}
function q2(n, l) {
  return n.applicationKey === l.applicationKey && n.keyId === l.keyId;
}
function dc(n, l) {
  setTimeout(() => {
    const r = n != null && n.isConnected ? n : l != null && l.isConnected ? l : void 0;
    r == null || r.focus();
  }, 0);
}
const bp = "praxis-identity-module-v0.6.0";
let Ff = 0;
function G2(n, l) {
  return wo(n, l, /* @__PURE__ */ u.jsx(H2, { host: l }));
}
function F2(n, l) {
  return wo(n, l, /* @__PURE__ */ u.jsx(Lw, { host: l }));
}
function K2(n, l) {
  return wo(n, l, /* @__PURE__ */ u.jsx(Nw, { host: l }));
}
function $2(n, l) {
  return wo(n, l, /* @__PURE__ */ u.jsx(r2, { host: l }));
}
function Y2(n, l) {
  return wo(n, l, /* @__PURE__ */ u.jsx(_2, { host: l }));
}
function wo(n, l, r) {
  if (!(n instanceof HTMLElement)) throw new TypeError("Praxis Identity mount container is invalid");
  iC(l), P2(), Ff += 1;
  const s = a_.createRoot(n);
  s.render(r);
  let d = !0;
  return {
    unmount() {
      var f;
      d && (d = !1, s.unmount(), Ff -= 1, Ff === 0 && ((f = document.querySelector(`style[data-praxis-module="${bp}"]`)) == null || f.remove()));
    }
  };
}
function P2() {
  if (document.querySelector(`style[data-praxis-module="${bp}"]`)) return;
  const n = document.createElement("style");
  n.dataset.praxisModule = bp, n.textContent = l_, document.head.append(n);
}
var ux;
(ux = window.__PRAXIS_CONSOLE_SOURCE_MODULE_REGISTRY_V1__) == null || ux.register({
  moduleKey: "praxis-identity",
  ownerService: "praxis-identity",
  version: "0.6.0",
  exports: { mountPraxisIdentityModule: G2, mountPraxisIdentityOrganizationsModule: F2, mountPraxisIdentityMembersModule: K2, mountPraxisIdentityRolesModule: $2, mountPraxisIdentityServiceAccountsModule: Y2 }
});
export {
  K2 as mountPraxisIdentityMembersModule,
  G2 as mountPraxisIdentityModule,
  F2 as mountPraxisIdentityOrganizationsModule,
  $2 as mountPraxisIdentityRolesModule,
  Y2 as mountPraxisIdentityServiceAccountsModule
};
