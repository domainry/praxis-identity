function jS(a, l) {
  for (var u = 0; u < l.length; u++) {
    const s = l[u];
    if (typeof s != "string" && !Array.isArray(s)) {
      for (const c in s)
        if (c !== "default" && !(c in a)) {
          const f = Object.getOwnPropertyDescriptor(s, c);
          f && Object.defineProperty(a, c, f.get ? f : {
            enumerable: !0,
            get: () => s[c]
          });
        }
    }
  }
  return Object.freeze(Object.defineProperty(a, Symbol.toStringTag, { value: "Module" }));
}
function HS(a) {
  return a && a.__esModule && Object.prototype.hasOwnProperty.call(a, "default") ? a.default : a;
}
var rd = { exports: {} }, dr = {};
/**
 * @license React
 * react-jsx-runtime.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var ov;
function US() {
  if (ov) return dr;
  ov = 1;
  var a = Symbol.for("react.transitional.element"), l = Symbol.for("react.fragment");
  function u(s, c, f) {
    var p = null;
    if (f !== void 0 && (p = "" + f), c.key !== void 0 && (p = "" + c.key), "key" in c) {
      f = {};
      for (var h in c)
        h !== "key" && (f[h] = c[h]);
    } else f = c;
    return c = f.ref, {
      $$typeof: a,
      type: s,
      key: p,
      ref: c !== void 0 ? c : null,
      props: f
    };
  }
  return dr.Fragment = l, dr.jsx = u, dr.jsxs = u, dr;
}
var uv;
function LS() {
  return uv || (uv = 1, rd.exports = US()), rd.exports;
}
var g = LS(), od = { exports: {} }, fr = {}, ud = { exports: {} }, sd = {};
/**
 * @license React
 * scheduler.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var sv;
function BS() {
  return sv || (sv = 1, (function(a) {
    function l(Q, I) {
      var $ = Q.length;
      Q.push(I);
      e: for (; 0 < $; ) {
        var ue = $ - 1 >>> 1, me = Q[ue];
        if (0 < c(me, I))
          Q[ue] = I, Q[$] = me, $ = ue;
        else break e;
      }
    }
    function u(Q) {
      return Q.length === 0 ? null : Q[0];
    }
    function s(Q) {
      if (Q.length === 0) return null;
      var I = Q[0], $ = Q.pop();
      if ($ !== I) {
        Q[0] = $;
        e: for (var ue = 0, me = Q.length, $e = me >>> 1; ue < $e; ) {
          var Fe = 2 * (ue + 1) - 1, Zt = Q[Fe], z = Fe + 1, q = Q[z];
          if (0 > c(Zt, $))
            z < me && 0 > c(q, Zt) ? (Q[ue] = q, Q[z] = $, ue = z) : (Q[ue] = Zt, Q[Fe] = $, ue = Fe);
          else if (z < me && 0 > c(q, $))
            Q[ue] = q, Q[z] = $, ue = z;
          else break e;
        }
      }
      return I;
    }
    function c(Q, I) {
      var $ = Q.sortIndex - I.sortIndex;
      return $ !== 0 ? $ : Q.id - I.id;
    }
    if (a.unstable_now = void 0, typeof performance == "object" && typeof performance.now == "function") {
      var f = performance;
      a.unstable_now = function() {
        return f.now();
      };
    } else {
      var p = Date, h = p.now();
      a.unstable_now = function() {
        return p.now() - h;
      };
    }
    var y = [], S = [], _ = 1, v = null, C = 3, D = !1, U = !1, O = !1, L = !1, N = typeof setTimeout == "function" ? setTimeout : null, Y = typeof clearTimeout == "function" ? clearTimeout : null, k = typeof setImmediate < "u" ? setImmediate : null;
    function W(Q) {
      for (var I = u(S); I !== null; ) {
        if (I.callback === null) s(S);
        else if (I.startTime <= Q)
          s(S), I.sortIndex = I.expirationTime, l(y, I);
        else break;
        I = u(S);
      }
    }
    function j(Q) {
      if (O = !1, W(Q), !U)
        if (u(y) !== null)
          U = !0, K || (K = !0, ce());
        else {
          var I = u(S);
          I !== null && De(j, I.startTime - Q);
        }
    }
    var K = !1, G = -1, X = 5, oe = -1;
    function pe() {
      return L ? !0 : !(a.unstable_now() - oe < X);
    }
    function ye() {
      if (L = !1, K) {
        var Q = a.unstable_now();
        oe = Q;
        var I = !0;
        try {
          e: {
            U = !1, O && (O = !1, Y(G), G = -1), D = !0;
            var $ = C;
            try {
              t: {
                for (W(Q), v = u(y); v !== null && !(v.expirationTime > Q && pe()); ) {
                  var ue = v.callback;
                  if (typeof ue == "function") {
                    v.callback = null, C = v.priorityLevel;
                    var me = ue(
                      v.expirationTime <= Q
                    );
                    if (Q = a.unstable_now(), typeof me == "function") {
                      v.callback = me, W(Q), I = !0;
                      break t;
                    }
                    v === u(y) && s(y), W(Q);
                  } else s(y);
                  v = u(y);
                }
                if (v !== null) I = !0;
                else {
                  var $e = u(S);
                  $e !== null && De(
                    j,
                    $e.startTime - Q
                  ), I = !1;
                }
              }
              break e;
            } finally {
              v = null, C = $, D = !1;
            }
            I = void 0;
          }
        } finally {
          I ? ce() : K = !1;
        }
      }
    }
    var ce;
    if (typeof k == "function")
      ce = function() {
        k(ye);
      };
    else if (typeof MessageChannel < "u") {
      var Ke = new MessageChannel(), Ye = Ke.port2;
      Ke.port1.onmessage = ye, ce = function() {
        Ye.postMessage(null);
      };
    } else
      ce = function() {
        N(ye, 0);
      };
    function De(Q, I) {
      G = N(function() {
        Q(a.unstable_now());
      }, I);
    }
    a.unstable_IdlePriority = 5, a.unstable_ImmediatePriority = 1, a.unstable_LowPriority = 4, a.unstable_NormalPriority = 3, a.unstable_Profiling = null, a.unstable_UserBlockingPriority = 2, a.unstable_cancelCallback = function(Q) {
      Q.callback = null;
    }, a.unstable_forceFrameRate = function(Q) {
      0 > Q || 125 < Q ? console.error(
        "forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"
      ) : X = 0 < Q ? Math.floor(1e3 / Q) : 5;
    }, a.unstable_getCurrentPriorityLevel = function() {
      return C;
    }, a.unstable_next = function(Q) {
      switch (C) {
        case 1:
        case 2:
        case 3:
          var I = 3;
          break;
        default:
          I = C;
      }
      var $ = C;
      C = I;
      try {
        return Q();
      } finally {
        C = $;
      }
    }, a.unstable_requestPaint = function() {
      L = !0;
    }, a.unstable_runWithPriority = function(Q, I) {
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
      var $ = C;
      C = Q;
      try {
        return I();
      } finally {
        C = $;
      }
    }, a.unstable_scheduleCallback = function(Q, I, $) {
      var ue = a.unstable_now();
      switch (typeof $ == "object" && $ !== null ? ($ = $.delay, $ = typeof $ == "number" && 0 < $ ? ue + $ : ue) : $ = ue, Q) {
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
      return me = $ + me, Q = {
        id: _++,
        callback: I,
        priorityLevel: Q,
        startTime: $,
        expirationTime: me,
        sortIndex: -1
      }, $ > ue ? (Q.sortIndex = $, l(S, Q), u(y) === null && Q === u(S) && (O ? (Y(G), G = -1) : O = !0, De(j, $ - ue))) : (Q.sortIndex = me, l(y, Q), U || D || (U = !0, K || (K = !0, ce()))), Q;
    }, a.unstable_shouldYield = pe, a.unstable_wrapCallback = function(Q) {
      var I = C;
      return function() {
        var $ = C;
        C = I;
        try {
          return Q.apply(this, arguments);
        } finally {
          C = $;
        }
      };
    };
  })(sd)), sd;
}
var cv;
function VS() {
  return cv || (cv = 1, ud.exports = BS()), ud.exports;
}
var cd = { exports: {} }, ge = {};
/**
 * @license React
 * react.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var dv;
function qS() {
  if (dv) return ge;
  dv = 1;
  var a = Symbol.for("react.transitional.element"), l = Symbol.for("react.portal"), u = Symbol.for("react.fragment"), s = Symbol.for("react.strict_mode"), c = Symbol.for("react.profiler"), f = Symbol.for("react.consumer"), p = Symbol.for("react.context"), h = Symbol.for("react.forward_ref"), y = Symbol.for("react.suspense"), S = Symbol.for("react.memo"), _ = Symbol.for("react.lazy"), v = Symbol.for("react.activity"), C = Symbol.for("react.view_transition"), D = Symbol.iterator;
  function U(z) {
    return z === null || typeof z != "object" ? null : (z = D && z[D] || z["@@iterator"], typeof z == "function" ? z : null);
  }
  var O = {
    isMounted: function() {
      return !1;
    },
    enqueueForceUpdate: function() {
    },
    enqueueReplaceState: function() {
    },
    enqueueSetState: function() {
    }
  }, L = Object.assign, N = {};
  function Y(z, q, ne) {
    this.props = z, this.context = q, this.refs = N, this.updater = ne || O;
  }
  Y.prototype.isReactComponent = {}, Y.prototype.setState = function(z, q) {
    if (typeof z != "object" && typeof z != "function" && z != null)
      throw Error(
        "takes an object of state variables to update or a function which returns an object of state variables."
      );
    this.updater.enqueueSetState(this, z, q, "setState");
  }, Y.prototype.forceUpdate = function(z) {
    this.updater.enqueueForceUpdate(this, z, "forceUpdate");
  };
  function k() {
  }
  k.prototype = Y.prototype;
  function W(z, q, ne) {
    this.props = z, this.context = q, this.refs = N, this.updater = ne || O;
  }
  var j = W.prototype = new k();
  j.constructor = W, L(j, Y.prototype), j.isPureReactComponent = !0;
  var K = Array.isArray;
  function G() {
  }
  var X = { H: null, A: null, T: null, S: null }, oe = Object.prototype.hasOwnProperty;
  function pe(z, q, ne) {
    var ae = ne.ref;
    return {
      $$typeof: a,
      type: z,
      key: q,
      ref: ae !== void 0 ? ae : null,
      props: ne
    };
  }
  function ye(z, q) {
    return pe(z.type, q, z.props);
  }
  function ce(z) {
    return typeof z == "object" && z !== null && z.$$typeof === a;
  }
  function Ke(z) {
    var q = { "=": "=0", ":": "=2" };
    return "$" + z.replace(/[=:]/g, function(ne) {
      return q[ne];
    });
  }
  var Ye = /\/+/g;
  function De(z, q) {
    return typeof z == "object" && z !== null && z.key != null ? Ke("" + z.key) : q.toString(36);
  }
  function Q(z) {
    switch (z.status) {
      case "fulfilled":
        return z.value;
      case "rejected":
        throw z.reason;
      default:
        switch (typeof z.status == "string" ? z.then(G, G) : (z.status = "pending", z.then(
          function(q) {
            z.status === "pending" && (z.status = "fulfilled", z.value = q);
          },
          function(q) {
            z.status === "pending" && (z.status = "rejected", z.reason = q);
          }
        )), z.status) {
          case "fulfilled":
            return z.value;
          case "rejected":
            throw z.reason;
        }
    }
    throw z;
  }
  function I(z, q, ne, ae, xe) {
    var _e = typeof z;
    (_e === "undefined" || _e === "boolean") && (z = null);
    var we = !1;
    if (z === null) we = !0;
    else
      switch (_e) {
        case "bigint":
        case "string":
        case "number":
          we = !0;
          break;
        case "object":
          switch (z.$$typeof) {
            case a:
            case l:
              we = !0;
              break;
            case _:
              return we = z._init, I(
                we(z._payload),
                q,
                ne,
                ae,
                xe
              );
          }
      }
    if (we)
      return xe = xe(z), we = ae === "" ? "." + De(z, 0) : ae, K(xe) ? (ne = "", we != null && (ne = we.replace(Ye, "$&/") + "/"), I(xe, q, ne, "", function(dt) {
        return dt;
      })) : xe != null && (ce(xe) && (xe = ye(
        xe,
        ne + (xe.key == null || z && z.key === xe.key ? "" : ("" + xe.key).replace(
          Ye,
          "$&/"
        ) + "/") + we
      )), q.push(xe)), 1;
    we = 0;
    var ee = ae === "" ? "." : ae + ":";
    if (K(z))
      for (var re = 0; re < z.length; re++)
        ae = z[re], _e = ee + De(ae, re), we += I(
          ae,
          q,
          ne,
          _e,
          xe
        );
    else if (re = U(z), typeof re == "function")
      for (z = re.call(z), re = 0; !(ae = z.next()).done; )
        ae = ae.value, _e = ee + De(ae, re++), we += I(
          ae,
          q,
          ne,
          _e,
          xe
        );
    else if (_e === "object") {
      if (typeof z.then == "function")
        return I(
          Q(z),
          q,
          ne,
          ae,
          xe
        );
      throw q = String(z), Error(
        "Objects are not valid as a React child (found: " + (q === "[object Object]" ? "object with keys {" + Object.keys(z).join(", ") + "}" : q) + "). If you meant to render a collection of children, use an array instead."
      );
    }
    return we;
  }
  function $(z, q, ne) {
    if (z == null) return z;
    var ae = [], xe = 0;
    return I(z, ae, "", "", function(_e) {
      return q.call(ne, _e, xe++);
    }), ae;
  }
  function ue(z) {
    if (z._status === -1) {
      var q = z._result, ne = q();
      ne.then(
        function(ae) {
          (z._status === 0 || z._status === -1) && (z._status = 1, z._result = ae, ne.status === void 0 && (ne.status = "fulfilled", ne.value = ae));
        },
        function(ae) {
          (z._status === 0 || z._status === -1) && (z._status = 2, z._result = ae, ne.status === void 0 && (ne.status = "rejected", ne.reason = ae));
        }
      ), z._status === -1 && (z._status = 0, z._result = ne);
    }
    if (z._status === 1) return z._result.default;
    throw z._result;
  }
  var me = typeof reportError == "function" ? reportError : function(z) {
    if (typeof window == "object" && typeof window.ErrorEvent == "function") {
      var q = new window.ErrorEvent("error", {
        bubbles: !0,
        cancelable: !0,
        message: typeof z == "object" && z !== null && typeof z.message == "string" ? String(z.message) : String(z),
        error: z
      });
      if (!window.dispatchEvent(q)) return;
    } else if (typeof process == "object" && typeof process.emit == "function") {
      process.emit("uncaughtException", z);
      return;
    }
    console.error(z);
  };
  function $e(z) {
    var q = X.T, ne = {};
    ne.types = q !== null ? q.types : null, X.T = ne;
    try {
      var ae = z(), xe = X.S;
      xe !== null && xe(ne, ae), typeof ae == "object" && ae !== null && typeof ae.then == "function" && ae.then(G, me);
    } catch (_e) {
      me(_e);
    } finally {
      q !== null && ne.types !== null && (q.types = ne.types), X.T = q;
    }
  }
  function Fe(z) {
    var q = X.T;
    if (q !== null) {
      var ne = q.types;
      ne === null ? q.types = [z] : ne.indexOf(z) === -1 && ne.push(z);
    } else $e(Fe.bind(null, z));
  }
  var Zt = {
    map: $,
    forEach: function(z, q, ne) {
      $(
        z,
        function() {
          q.apply(this, arguments);
        },
        ne
      );
    },
    count: function(z) {
      var q = 0;
      return $(z, function() {
        q++;
      }), q;
    },
    toArray: function(z) {
      return $(z, function(q) {
        return q;
      }) || [];
    },
    only: function(z) {
      if (!ce(z))
        throw Error(
          "React.Children.only expected to receive a single React element child."
        );
      return z;
    }
  };
  return ge.Activity = v, ge.Children = Zt, ge.Component = Y, ge.Fragment = u, ge.Profiler = c, ge.PureComponent = W, ge.StrictMode = s, ge.Suspense = y, ge.ViewTransition = C, ge.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = X, ge.__COMPILER_RUNTIME = {
    __proto__: null,
    c: function(z) {
      return X.H.useMemoCache(z);
    }
  }, ge.addTransitionType = Fe, ge.cache = function(z) {
    return function() {
      return z.apply(null, arguments);
    };
  }, ge.cacheSignal = function() {
    return null;
  }, ge.cloneElement = function(z, q, ne) {
    if (z == null)
      throw Error(
        "The argument must be a React element, but you passed " + z + "."
      );
    var ae = L({}, z.props), xe = z.key;
    if (q != null)
      for (_e in q.key !== void 0 && (xe = "" + q.key), q)
        !oe.call(q, _e) || _e === "key" || _e === "__self" || _e === "__source" || _e === "ref" && q.ref === void 0 || (ae[_e] = q[_e]);
    var _e = arguments.length - 2;
    if (_e === 1) ae.children = ne;
    else if (1 < _e) {
      for (var we = Array(_e), ee = 0; ee < _e; ee++)
        we[ee] = arguments[ee + 2];
      ae.children = we;
    }
    return pe(z.type, xe, ae);
  }, ge.createContext = function(z) {
    return z = {
      $$typeof: p,
      _currentValue: z,
      _currentValue2: z,
      _threadCount: 0,
      Provider: null,
      Consumer: null
    }, z.Provider = z, z.Consumer = {
      $$typeof: f,
      _context: z
    }, z;
  }, ge.createElement = function(z, q, ne) {
    var ae, xe = {}, _e = null;
    if (q != null)
      for (ae in q.key !== void 0 && (_e = "" + q.key), q)
        oe.call(q, ae) && ae !== "key" && ae !== "__self" && ae !== "__source" && (xe[ae] = q[ae]);
    var we = arguments.length - 2;
    if (we === 1) xe.children = ne;
    else if (1 < we) {
      for (var ee = Array(we), re = 0; re < we; re++)
        ee[re] = arguments[re + 2];
      xe.children = ee;
    }
    if (z && z.defaultProps)
      for (ae in we = z.defaultProps, we)
        xe[ae] === void 0 && (xe[ae] = we[ae]);
    return pe(z, _e, xe);
  }, ge.createRef = function() {
    return { current: null };
  }, ge.forwardRef = function(z) {
    return { $$typeof: h, render: z };
  }, ge.isValidElement = ce, ge.lazy = function(z) {
    return {
      $$typeof: _,
      _payload: { _status: -1, _result: z },
      _init: ue
    };
  }, ge.memo = function(z, q) {
    return {
      $$typeof: S,
      type: z,
      compare: q === void 0 ? null : q
    };
  }, ge.startTransition = $e, ge.unstable_useCacheRefresh = function() {
    return X.H.useCacheRefresh();
  }, ge.use = function(z) {
    return X.H.use(z);
  }, ge.useActionState = function(z, q, ne) {
    return X.H.useActionState(z, q, ne);
  }, ge.useCallback = function(z, q) {
    return X.H.useCallback(z, q);
  }, ge.useContext = function(z) {
    return X.H.useContext(z);
  }, ge.useDebugValue = function() {
  }, ge.useDeferredValue = function(z, q) {
    return X.H.useDeferredValue(z, q);
  }, ge.useEffect = function(z, q) {
    return X.H.useEffect(z, q);
  }, ge.useEffectEvent = function(z) {
    return X.H.useEffectEvent(z);
  }, ge.useId = function() {
    return X.H.useId();
  }, ge.useImperativeHandle = function(z, q, ne) {
    return X.H.useImperativeHandle(z, q, ne);
  }, ge.useInsertionEffect = function(z, q) {
    return X.H.useInsertionEffect(z, q);
  }, ge.useLayoutEffect = function(z, q) {
    return X.H.useLayoutEffect(z, q);
  }, ge.useMemo = function(z, q) {
    return X.H.useMemo(z, q);
  }, ge.useOptimistic = function(z, q) {
    return X.H.useOptimistic(z, q);
  }, ge.useReducer = function(z, q, ne) {
    return X.H.useReducer(z, q, ne);
  }, ge.useRef = function(z) {
    return X.H.useRef(z);
  }, ge.useState = function(z) {
    return X.H.useState(z);
  }, ge.useSyncExternalStore = function(z, q, ne) {
    return X.H.useSyncExternalStore(
      z,
      q,
      ne
    );
  }, ge.useTransition = function() {
    return X.H.useTransition();
  }, ge.version = "19.3.1", ge;
}
var fv;
function nf() {
  return fv || (fv = 1, cd.exports = qS()), cd.exports;
}
var dd = { exports: {} }, bt = {};
/**
 * @license React
 * react-dom.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var gv;
function GS() {
  if (gv) return bt;
  gv = 1;
  var a = nf();
  function l(_) {
    var v = "https://react.dev/errors/" + _;
    if (1 < arguments.length) {
      v += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var C = 2; C < arguments.length; C++)
        v += "&args[]=" + encodeURIComponent(arguments[C]);
    }
    return "Minified React error #" + _ + "; visit " + v + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function u() {
  }
  var s = {
    d: {
      f: u,
      r: function() {
        throw Error(l(522));
      },
      D: u,
      C: u,
      L: u,
      m: u,
      X: u,
      S: u,
      M: u
    },
    p: 0,
    findDOMNode: null
  }, c = Symbol.for("react.portal"), f = Symbol.for("react.recoverable"), p = Symbol.for("react.optimistic_key");
  function h(_, v, C) {
    var D = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
    return {
      $$typeof: c,
      key: D == null ? null : D === p ? p : "" + D,
      children: _,
      containerInfo: v,
      implementation: C
    };
  }
  var y = a.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  function S(_, v) {
    if (_ === "font") return "";
    if (typeof v == "string")
      return v === "use-credentials" ? v : "";
  }
  return bt.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = s, bt.browser = function(_) {
    return { $$typeof: f, _reason: _ };
  }, bt.createPortal = function(_, v) {
    var C = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
    if (!v || v.nodeType !== 1 && v.nodeType !== 9 && v.nodeType !== 11)
      throw Error(l(299));
    return h(_, v, null, C);
  }, bt.flushSync = function(_) {
    var v = y.T, C = s.p;
    try {
      if (y.T = null, s.p = 2, _) return _();
    } finally {
      y.T = v, s.p = C, s.d.f();
    }
  }, bt.preconnect = function(_, v) {
    typeof _ == "string" && (v ? (v = v.crossOrigin, v = typeof v == "string" ? v === "use-credentials" ? v : "" : void 0) : v = null, s.d.C(_, v));
  }, bt.prefetchDNS = function(_) {
    typeof _ == "string" && s.d.D(_);
  }, bt.preinit = function(_, v) {
    if (typeof _ == "string" && v && typeof v.as == "string") {
      var C = v.as, D = S(C, v.crossOrigin), U = typeof v.integrity == "string" ? v.integrity : void 0, O = typeof v.fetchPriority == "string" ? v.fetchPriority : void 0;
      C === "style" ? s.d.S(
        _,
        typeof v.precedence == "string" ? v.precedence : void 0,
        {
          crossOrigin: D,
          integrity: U,
          fetchPriority: O
        }
      ) : C === "script" && s.d.X(_, {
        crossOrigin: D,
        integrity: U,
        fetchPriority: O,
        nonce: typeof v.nonce == "string" ? v.nonce : void 0
      });
    }
  }, bt.preinitModule = function(_, v) {
    if (typeof _ == "string")
      if (typeof v == "object" && v !== null) {
        if (v.as == null || v.as === "script") {
          var C = S(
            v.as,
            v.crossOrigin
          );
          s.d.M(_, {
            crossOrigin: C,
            integrity: typeof v.integrity == "string" ? v.integrity : void 0,
            nonce: typeof v.nonce == "string" ? v.nonce : void 0,
            fetchPriority: typeof v.fetchPriority == "string" ? v.fetchPriority : void 0
          });
        }
      } else v == null && s.d.M(_);
  }, bt.preload = function(_, v) {
    if (typeof _ == "string" && typeof v == "object" && v !== null && typeof v.as == "string") {
      var C = v.as, D = S(C, v.crossOrigin);
      s.d.L(_, C, {
        crossOrigin: D,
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
  }, bt.preloadModule = function(_, v) {
    if (typeof _ == "string")
      if (v) {
        var C = S(v.as, v.crossOrigin);
        s.d.m(_, {
          as: typeof v.as == "string" && v.as !== "script" ? v.as : void 0,
          crossOrigin: C,
          integrity: typeof v.integrity == "string" ? v.integrity : void 0,
          nonce: typeof v.nonce == "string" ? v.nonce : void 0,
          fetchPriority: typeof v.fetchPriority == "string" ? v.fetchPriority : void 0
        });
      } else s.d.m(_);
  }, bt.requestFormReset = function(_) {
    s.d.r(_);
  }, bt.unstable_batchedUpdates = function(_, v) {
    return _(v);
  }, bt.useFormState = function(_, v, C) {
    return y.H.useFormState(_, v, C);
  }, bt.useFormStatus = function() {
    return y.H.useHostTransitionStatus();
  }, bt.version = "19.3.1", bt;
}
var pv;
function Jv() {
  if (pv) return dd.exports;
  pv = 1;
  function a() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(a);
      } catch (l) {
        console.error(l);
      }
  }
  return a(), dd.exports = GS(), dd.exports;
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
var mv;
function IS() {
  if (mv) return fr;
  mv = 1;
  var a = VS(), l = nf(), u = Jv();
  function s(e) {
    var t = "https://react.dev/errors/" + e;
    if (1 < arguments.length) {
      t += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var n = 2; n < arguments.length; n++)
        t += "&args[]=" + encodeURIComponent(arguments[n]);
    }
    return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function c(e) {
    return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11);
  }
  function f(e) {
    for (var t = e, n = t; n && !n.alternate; )
      t = n, (t.flags & 4098) !== 0 && (e = t.return), n = t.return;
    for (; t.return; ) t = t.return;
    return t.tag === 3 ? e : null;
  }
  function p(e) {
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
      throw Error(s(188));
  }
  function S(e) {
    var t = e.alternate;
    if (!t) {
      if (t = f(e), t === null) throw Error(s(188));
      return t !== e ? null : e;
    }
    for (var n = e, i = t; ; ) {
      var r = n.return;
      if (r === null) break;
      var o = r.alternate;
      if (o === null) {
        if (i = r.return, i !== null) {
          n = i;
          continue;
        }
        break;
      }
      if (r.child === o.child) {
        for (o = r.child; o; ) {
          if (o === n) return y(r), e;
          if (o === i) return y(r), t;
          o = o.sibling;
        }
        throw Error(s(188));
      }
      if (n.return !== i.return) n = r, i = o;
      else {
        for (var d = !1, m = r.child; m; ) {
          if (m === n) {
            d = !0, n = r, i = o;
            break;
          }
          if (m === i) {
            d = !0, i = r, n = o;
            break;
          }
          m = m.sibling;
        }
        if (!d) {
          for (m = o.child; m; ) {
            if (m === n) {
              d = !0, n = o, i = r;
              break;
            }
            if (m === i) {
              d = !0, i = o, n = r;
              break;
            }
            m = m.sibling;
          }
          if (!d) throw Error(s(189));
        }
      }
      if (n.alternate !== i) throw Error(s(190));
    }
    if (n.tag !== 3) throw Error(s(188));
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
  function v(e, t, n, i, r, o) {
    for (; e !== null; ) {
      if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && n(e, i, r, o) || (e.tag !== 22 || e.memoizedState === null) && (t || e.tag !== 5 && e.tag !== 27) && v(
        e.child,
        t,
        n,
        i,
        r,
        o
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
  function D(e) {
    var t = !1;
    for (e = e.return; e !== null && (e.tag === 4 && (t = !0), !(e.tag === 3 || e.tag === 5 || e.tag === 27)); )
      e = e.return;
    return t;
  }
  function U(e) {
    var t = [null, null], n = C(e);
    return n === null || O(
      t,
      e,
      n.child,
      { foundSelf: !1 }
    ), t;
  }
  function O(e, t, n, i) {
    for (; n !== null; ) {
      if (n === t) i.foundSelf = !0;
      else if (n.tag === 5 || n.tag === 27 || n.tag === 6) {
        if (i.foundSelf) return e[1] = n, !0;
        e[0] = n;
      } else if ((n.tag !== 22 || n.memoizedState === null) && O(
        e,
        t,
        n.child,
        i
      ))
        return !0;
      n = n.sibling;
    }
    return !1;
  }
  function L(e) {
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
  var N = null, Y = null;
  function k(e, t, n) {
    return e === n ? !0 : e === t ? (N = e, !0) : !1;
  }
  function W(e, t, n) {
    return e === n ? (Y = e, !1) : e === t ? (Y !== null && (N = e), !0) : !1;
  }
  function j(e) {
    if (e === null) return null;
    do
      e = e === null ? null : e.return;
    while (e && e.tag !== 5 && e.tag !== 27 && e.tag !== 3);
    return e || null;
  }
  function K(e, t, n) {
    for (var i = 0, r = e; r; r = n(r)) i++;
    r = 0;
    for (var o = t; o; o = n(o)) r++;
    for (; 0 < i - r; ) e = n(e), i--;
    for (; 0 < r - i; ) t = n(t), r--;
    for (; i--; ) {
      if (e === t || t !== null && e === t.alternate)
        return e;
      e = n(e), t = n(t);
    }
    return null;
  }
  var G = Object.assign, X = Symbol.for("react.element"), oe = Symbol.for("react.transitional.element"), pe = Symbol.for("react.portal"), ye = Symbol.for("react.fragment"), ce = Symbol.for("react.strict_mode"), Ke = Symbol.for("react.profiler"), Ye = Symbol.for("react.consumer"), De = Symbol.for("react.context"), Q = Symbol.for("react.forward_ref"), I = Symbol.for("react.suspense"), $ = Symbol.for("react.suspense_list"), ue = Symbol.for("react.memo"), me = Symbol.for("react.lazy"), $e = Symbol.for("react.activity"), Fe = Symbol.for("react.legacy_hidden"), Zt = Symbol.for("react.memo_cache_sentinel"), z = Symbol.for("react.view_transition"), q = Symbol.for("react.recoverable"), ne = Symbol.iterator;
  function ae(e) {
    return e === null || typeof e != "object" ? null : (e = ne && e[ne] || e["@@iterator"], typeof e == "function" ? e : null);
  }
  var xe = Symbol.for("react.client.reference");
  function _e(e) {
    if (e == null) return null;
    if (typeof e == "function")
      return e.$$typeof === xe ? null : e.displayName || e.name || null;
    if (typeof e == "string") return e;
    switch (e) {
      case ye:
        return "Fragment";
      case Ke:
        return "Profiler";
      case ce:
        return "StrictMode";
      case I:
        return "Suspense";
      case $:
        return "SuspenseList";
      case $e:
        return "Activity";
      case z:
        return "ViewTransition";
    }
    if (typeof e == "object")
      switch (e.$$typeof) {
        case pe:
          return "Portal";
        case De:
          return e.displayName || "Context";
        case Ye:
          return (e._context.displayName || "Context") + ".Consumer";
        case Q:
          var t = e.render;
          return e = e.displayName, e || (e = t.displayName || t.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
        case ue:
          return t = e.displayName || null, t !== null ? t : _e(e.type) || "Memo";
        case me:
          t = e._payload, e = e._init;
          try {
            return _e(e(t));
          } catch {
          }
      }
    return null;
  }
  var we = Array.isArray, ee = l.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, re = u.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, dt = {
    pending: !1,
    data: null,
    method: null,
    action: null
  }, sn = [], Ut = -1;
  function Rt(e) {
    return { current: e };
  }
  function Z(e) {
    0 > Ut || (e.current = sn[Ut], sn[Ut] = null, Ut--);
  }
  function ie(e, t) {
    Ut++, sn[Ut] = e.current, e.current = t;
  }
  var Je = Rt(null), Pt = Rt(null), bn = Rt(null), hi = Rt(null);
  function vi(e, t) {
    switch (ie(bn, t), ie(Pt, e), ie(Je, null), t.nodeType) {
      case 9:
      case 11:
        e = (e = t.documentElement) && (e = e.namespaceURI) ? hh(e) : 0;
        break;
      default:
        if (e = t.tagName, t = t.namespaceURI)
          t = hh(t), e = vh(t, e);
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
    Z(Je), ie(Je, e);
  }
  function F() {
    Z(Je), Z(Pt), Z(bn);
  }
  function Ce(e) {
    var t = e.memoizedState;
    t !== null && (il._currentValue = t.memoizedState, ie(hi, e)), t = Je.current;
    var n = vh(t, e.type);
    t !== n && (ie(Pt, e), ie(Je, n));
  }
  function ft(e) {
    Pt.current === e && (Z(Je), Z(Pt)), hi.current === e && (Z(hi), il._currentValue = dt);
  }
  var ra, Lf;
  function oa(e) {
    if (ra === void 0)
      try {
        throw Error();
      } catch (n) {
        var t = n.stack.trim().match(/\n( *(at )?)/);
        ra = t && t[1] || "", Lf = -1 < n.stack.indexOf(`
    at`) ? " (<anonymous>)" : -1 < n.stack.indexOf("@") ? "@unknown:0:0" : "";
      }
    return `
` + ra + e + Lf;
  }
  var Ru = !1;
  function Ou(e, t) {
    if (!e || Ru) return "";
    Ru = !0;
    var n = Error.prepareStackTrace;
    Error.prepareStackTrace = void 0;
    try {
      var i = {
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
                } catch (P) {
                  var w = P;
                }
                Reflect.construct(e, [], V);
              } else {
                try {
                  V.call();
                } catch (P) {
                  w = P;
                }
                V = !1;
                try {
                  var A = Object.getOwnPropertyDescriptor(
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
                  V && (A !== void 0 ? Object.defineProperty(e.prototype, "props", A) : delete e.prototype.props);
                }
              }
            } else {
              try {
                throw Error();
              } catch (P) {
                w = P;
              }
              (V = e()) && typeof V.catch == "function" && V.catch(function() {
              });
            }
          } catch (P) {
            if (P && w && typeof P.stack == "string")
              return [P.stack, w.stack];
          }
          return [null, null];
        }
      };
      i.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
      var r = Object.getOwnPropertyDescriptor(
        i.DetermineComponentFrameRoot,
        "name"
      );
      r && r.configurable && Object.defineProperty(
        i.DetermineComponentFrameRoot,
        "name",
        { value: "DetermineComponentFrameRoot" }
      );
      var o = i.DetermineComponentFrameRoot(), d = o[0], m = o[1];
      if (d && m) {
        var x = d.split(`
`), R = m.split(`
`);
        for (r = i = 0; i < x.length && !x[i].includes("DetermineComponentFrameRoot"); )
          i++;
        for (; r < R.length && !R[r].includes(
          "DetermineComponentFrameRoot"
        ); )
          r++;
        if (i === x.length || r === R.length)
          for (i = x.length - 1, r = R.length - 1; 1 <= i && 0 <= r && x[i] !== R[r]; )
            r--;
        for (; 1 <= i && 0 <= r; i--, r--)
          if (x[i] !== R[r]) {
            if (i !== 1 || r !== 1)
              do
                if (i--, r--, 0 > r || x[i] !== R[r]) {
                  var H = `
` + x[i].replace(" at new ", " at ");
                  return e.displayName && H.includes("<anonymous>") && (H = H.replace("<anonymous>", e.displayName)), H;
                }
              while (1 <= i && 0 <= r);
            break;
          }
      }
    } finally {
      Ru = !1, Error.prepareStackTrace = n;
    }
    return (n = e ? e.displayName || e.name : "") ? oa(n) : "";
  }
  function B0(e, t) {
    switch (e.tag) {
      case 26:
      case 27:
      case 5:
        return oa(e.type);
      case 16:
        return oa("Lazy");
      case 13:
        return e.child !== t && t !== null ? oa("Suspense Fallback") : oa("Suspense");
      case 19:
        return oa("SuspenseList");
      case 0:
      case 15:
        return Ou(e.type, !1);
      case 11:
        return Ou(e.type.render, !1);
      case 1:
        return Ou(e.type, !0);
      case 31:
        return oa("Activity");
      case 30:
        return oa("ViewTransition");
      default:
        return "";
    }
  }
  function Bf(e) {
    try {
      var t = "", n = null;
      do
        t += B0(e, n), n = e, e = e.return;
      while (e);
      return t;
    } catch (i) {
      return `
Error generating stack: ` + i.message + `
` + i.stack;
    }
  }
  var Du = Object.prototype.hasOwnProperty, Mu = a.unstable_scheduleCallback, Au = a.unstable_cancelCallback, V0 = a.unstable_shouldYield, q0 = a.unstable_requestPaint, Lt = a.unstable_now, G0 = a.unstable_getCurrentPriorityLevel, Vf = a.unstable_ImmediatePriority, qf = a.unstable_UserBlockingPriority, Cr = a.unstable_NormalPriority, I0 = a.unstable_LowPriority, Gf = a.unstable_IdlePriority, k0 = a.log, K0 = a.unstable_setDisableYieldValue, yl = null, Bt = null;
  function ua(e) {
    if (typeof k0 == "function" && K0(e), Bt && typeof Bt.setStrictMode == "function")
      try {
        Bt.setStrictMode(yl, e);
      } catch {
      }
  }
  var Vt = Math.clz32 ? Math.clz32 : X0, Y0 = Math.log, F0 = Math.LN2;
  function X0(e) {
    return e >>>= 0, e === 0 ? 32 : 31 - (Y0(e) / F0 | 0) | 0;
  }
  var Er = 256, zr = 262144, wr = 4194304;
  function ka(e) {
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
  function Tr(e, t, n) {
    var i = e.pendingLanes;
    if (i === 0) return 0;
    var r = 0, o = e.suspendedLanes, d = e.pingedLanes;
    e = e.warmLanes;
    var m = i & 134217727;
    return m !== 0 ? (i = m & ~o, i !== 0 ? r = ka(i) : (d &= m, d !== 0 ? r = ka(d) : n || (n = m & ~e, n !== 0 && (r = ka(n))))) : (m = i & ~o, m !== 0 ? r = ka(m) : d !== 0 ? r = ka(d) : n || (n = i & ~e, n !== 0 && (r = ka(n)))), r === 0 ? 0 : t !== 0 && t !== r && (t & o) === 0 && (o = r & -r, n = t & -t, o >= n || o === 32 && (n & 4194048) !== 0) ? t : r;
  }
  function bl(e, t) {
    return (e.pendingLanes & ~(e.suspendedLanes & ~e.pingedLanes) & t) === 0;
  }
  function If(e, t) {
    (t & 8) !== 0 && (t |= t & 32);
    var n = e.entangledLanes;
    if (n !== 0)
      for (e = e.entanglements, n &= t; 0 < n; ) {
        var i = 31 - Vt(n), r = 1 << i;
        t |= e[i], n &= ~r;
      }
    return t;
  }
  function Q0(e, t) {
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
  function kf() {
    var e = wr;
    return wr <<= 1, (wr & 62914560) === 0 && (wr = 4194304), e;
  }
  function Nu(e) {
    for (var t = [], n = 0; 31 > n; n++) t.push(e);
    return t;
  }
  function xl(e, t) {
    e.pendingLanes |= t, t !== 268435456 && (e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0);
  }
  function $0(e, t, n, i, r, o) {
    var d = e.pendingLanes;
    e.pendingLanes = n, e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0, e.expiredLanes &= n, e.entangledLanes &= n, e.errorRecoveryDisabledLanes &= n, e.shellSuspendCounter = 0;
    var m = e.entanglements, x = e.expirationTimes, R = e.hiddenUpdates;
    for (n = d & ~n; 0 < n; ) {
      var H = 31 - Vt(n), V = 1 << H;
      m[H] = 0, x[H] = -1;
      var w = R[H];
      if (w !== null)
        for (R[H] = null, H = 0; H < w.length; H++) {
          var A = w[H];
          A !== null && (A.lane &= -536870913);
        }
      n &= ~V;
    }
    i !== 0 && Kf(e, i, 0), o !== 0 && r === 0 && e.tag !== 0 && (e.suspendedLanes |= o & ~(d & ~t));
  }
  function Kf(e, t, n) {
    e.pendingLanes |= t, e.suspendedLanes &= ~t;
    var i = 31 - Vt(t);
    e.entangledLanes |= t, e.entanglements[i] = e.entanglements[i] | 1073741824 | n & 261930;
  }
  function Yf(e, t) {
    var n = e.entangledLanes |= t;
    for (e = e.entanglements; n; ) {
      var i = 31 - Vt(n), r = 1 << i;
      r & t | e[i] & t && (e[i] |= t), n &= ~r;
    }
  }
  function Ff(e, t) {
    var n = t & -t;
    return n = (n & 42) !== 0 ? 1 : ju(n), (n & (e.suspendedLanes | t)) !== 0 ? 0 : n;
  }
  function ju(e) {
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
  function Hu(e) {
    return e &= -e, 2 < e ? 8 < e ? (e & 134217727) !== 0 ? 32 : 268435456 : 8 : 2;
  }
  function Xf() {
    var e = re.p;
    return e !== 0 ? e : (e = window.event, e === void 0 ? 32 : ev(e.type));
  }
  function Qf(e, t) {
    var n = re.p;
    try {
      return re.p = e, t();
    } finally {
      re.p = n;
    }
  }
  var Hn = Math.random().toString(36).slice(2), gt = "__reactFiber$" + Hn, Ot = "__reactProps$" + Hn, yi = "__reactContainer$" + Hn, $f = "__reactEvents$" + Hn, Z0 = "__reactListeners$" + Hn, P0 = "__reactHandles$" + Hn, Zf = "__reactResources$" + Hn, Sl = "__reactMarker$" + Hn, Rr = "__reactLoad$" + Hn;
  function Or(e) {
    delete e[gt], delete e[Ot], delete e[Z0], delete e[P0];
  }
  function Ka(e) {
    var t;
    if (t = e[gt]) return t;
    for (var n = e.parentNode; n; ) {
      if (t = n[yi] || n[gt]) {
        if (n = t.alternate, t.child !== null || n !== null && n.child !== null)
          for (e = jh(e); e !== null; ) {
            if (n = e[gt]) return n;
            e = jh(e);
          }
        return t;
      }
      e = n, n = e.parentNode;
    }
    return null;
  }
  function bi(e) {
    if (e = e[gt] || e[yi]) {
      var t = e.tag;
      if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3)
        return e;
    }
    return null;
  }
  function _l(e) {
    var t = e.tag;
    if (t === 5 || t === 26 || t === 27 || t === 6) return e.stateNode;
    throw Error(s(33));
  }
  function xi(e) {
    var t = e[Zf];
    return t || (t = e[Zf] = { hoistableStyles: /* @__PURE__ */ new Map(), hoistableScripts: /* @__PURE__ */ new Map() }), t;
  }
  function ot(e) {
    e[Sl] = !0;
  }
  function Pf(e) {
    e[Rr] = void 0;
  }
  var Jf = /* @__PURE__ */ new Set(), Wf = {};
  function Ya(e, t) {
    Si(e, t), Si(e + "Capture", t);
  }
  function Si(e, t) {
    for (Wf[e] = t, e = 0; e < t.length; e++)
      Jf.add(t[e]);
  }
  var J0 = RegExp(
    "^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"
  ), eg = {}, tg = {};
  function W0(e) {
    return Du.call(tg, e) ? !0 : Du.call(eg, e) ? !1 : J0.test(e) ? tg[e] = !0 : (eg[e] = !0, !1);
  }
  var Me = !1;
  function ng() {
    var e = Me;
    return Me = !1, e;
  }
  function Dr(e, t, n) {
    if (W0(t))
      if (n === null) e.removeAttribute(t);
      else {
        switch (typeof n) {
          case "undefined":
          case "function":
          case "symbol":
            e.removeAttribute(t);
            return;
          case "boolean":
            var i = t.toLowerCase().slice(0, 5);
            if (i !== "data-" && i !== "aria-") {
              e.removeAttribute(t);
              return;
            }
        }
        e.setAttribute(t, n);
      }
  }
  function Mr(e, t, n) {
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
  function Un(e, t, n, i) {
    if (i === null) e.removeAttribute(n);
    else {
      switch (typeof i) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          e.removeAttribute(n);
          return;
      }
      e.setAttributeNS(t, n, i);
    }
  }
  function qt(e) {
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
  function ag(e) {
    var t = e.type;
    return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
  }
  function eb(e, t, n) {
    var i = Object.getOwnPropertyDescriptor(
      e.constructor.prototype,
      t
    );
    if (!e.hasOwnProperty(t) && typeof i < "u" && typeof i.get == "function" && typeof i.set == "function") {
      var r = i.get, o = i.set;
      return Object.defineProperty(e, t, {
        configurable: !0,
        get: function() {
          return r.call(this);
        },
        set: function(d) {
          n = "" + d, o.call(this, d);
        }
      }), Object.defineProperty(e, t, {
        enumerable: i.enumerable
      }), {
        getValue: function() {
          return n;
        },
        setValue: function(d) {
          n = "" + d;
        },
        stopTracking: function() {
          e._valueTracker = null, delete e[t];
        }
      };
    }
  }
  function Uu(e) {
    if (!e._valueTracker) {
      var t = ag(e) ? "checked" : "value";
      e._valueTracker = eb(
        e,
        t,
        "" + e[t]
      );
    }
  }
  function ig(e) {
    if (!e) return !1;
    var t = e._valueTracker;
    if (!t) return !0;
    var n = t.getValue(), i = "";
    return e && (i = ag(e) ? e.checked ? "true" : "false" : e.value), e = i, e !== n ? (t.setValue(e), !0) : !1;
  }
  var tb = /[\n"\\]/g;
  function Jt(e) {
    return e.replace(
      tb,
      function(t) {
        return "\\" + t.charCodeAt(0).toString(16) + " ";
      }
    );
  }
  function Lu(e, t, n, i, r, o, d, m) {
    e.name = "", d != null && typeof d != "function" && typeof d != "symbol" && typeof d != "boolean" ? e.type = d : e.removeAttribute("type"), t != null ? d === "number" ? (t === 0 && e.value === "" || e.value != t) && (e.value = "" + qt(t)) : e.value !== "" + qt(t) && (e.value = "" + qt(t)) : d !== "submit" && d !== "reset" || e.removeAttribute("value"), t != null ? d === "number" && e.value == t ? Bu(e, qt(e.value)) : Bu(e, qt(t)) : n != null ? Bu(e, qt(n)) : i != null && e.removeAttribute("value"), r == null && o != null && (e.defaultChecked = !!o), r != null && (e.checked = r && typeof r != "function" && typeof r != "symbol"), m != null && typeof m != "function" && typeof m != "symbol" && typeof m != "boolean" ? e.name = "" + qt(m) : e.removeAttribute("name");
  }
  function lg(e, t, n, i, r, o, d, m) {
    if (o != null && typeof o != "function" && typeof o != "symbol" && typeof o != "boolean" && (e.type = o), t != null || n != null) {
      if (!(o !== "submit" && o !== "reset" || t != null)) {
        Uu(e);
        return;
      }
      n = n != null ? "" + qt(n) : "", t = t != null ? "" + qt(t) : n, m || t === e.value || (e.value = t), e.defaultValue = t;
    }
    i = i ?? r, i = typeof i != "function" && typeof i != "symbol" && !!i, e.checked = m ? e.checked : !!i, e.defaultChecked = !!i, d != null && typeof d != "function" && typeof d != "symbol" && typeof d != "boolean" && (e.name = d), Uu(e);
  }
  function Bu(e, t) {
    e.defaultValue !== "" + t && (e.defaultValue = "" + t);
  }
  function _i(e, t, n, i) {
    if (e = e.options, t) {
      t = {};
      for (var r = 0; r < n.length; r++)
        t["$" + n[r]] = !0;
      for (n = 0; n < e.length; n++)
        r = t.hasOwnProperty("$" + e[n].value), e[n].selected !== r && (e[n].selected = r), r && i && (e[n].defaultSelected = !0);
    } else {
      for (n = "" + qt(n), t = null, r = 0; r < e.length; r++) {
        if (e[r].value === n) {
          e[r].selected = !0, i && (e[r].defaultSelected = !0);
          return;
        }
        t !== null || e[r].disabled || (t = e[r]);
      }
      t !== null && (t.selected = !0);
    }
  }
  function rg(e, t, n) {
    if (t != null && (t = "" + qt(t), t !== e.value && (e.value = t), n == null)) {
      e.defaultValue !== t && (e.defaultValue = t);
      return;
    }
    e.defaultValue = n != null ? "" + qt(n) : "";
  }
  function og(e, t, n, i) {
    if (t == null) {
      if (i != null) {
        if (n != null) throw Error(s(92));
        if (we(i)) {
          if (1 < i.length) throw Error(s(93));
          i = i[0];
        }
        n = i;
      }
      n == null && (n = ""), t = n;
    }
    n = qt(t), e.defaultValue = n, i = e.textContent, i === n && i !== "" && i !== null && (e.value = i), Uu(e);
  }
  function Ci(e, t) {
    if (t) {
      var n = e.firstChild;
      if (n && n === e.lastChild && n.nodeType === 3) {
        n.nodeValue = t;
        return;
      }
    }
    e.textContent = t;
  }
  var nb = new Set(
    "animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(
      " "
    )
  );
  function ug(e, t, n) {
    var i = t.indexOf("--") === 0;
    n == null || typeof n == "boolean" || n === "" ? i ? e.setProperty(t, "") : t === "float" ? e.cssFloat = "" : e[t] = "" : i ? e.setProperty(t, n) : typeof n != "number" || n === 0 || nb.has(t) ? t === "float" ? e.cssFloat = n : e[t] = ("" + n).trim() : e[t] = n + "px";
  }
  function sg(e, t, n) {
    if (t != null && typeof t != "object")
      throw Error(s(62));
    if (e = e.style, n != null) {
      for (var i in n)
        !n.hasOwnProperty(i) || t != null && t.hasOwnProperty(i) || (i.indexOf("--") === 0 ? e.setProperty(i, "") : i === "float" ? e.cssFloat = "" : e[i] = "", Me = !0);
      for (var r in t)
        i = t[r], t.hasOwnProperty(r) && n[r] !== i && (ug(e, r, i), Me = !0);
    } else
      for (var o in t)
        t.hasOwnProperty(o) && ug(e, o, t[o]);
  }
  function Vu(e) {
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
  var ab = /* @__PURE__ */ new Map([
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
  ]), ib = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
  function Ar(e) {
    return ib.test("" + e) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : e;
  }
  function xn() {
  }
  var qu = null;
  function Gu(e) {
    return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
  }
  var Ei = null, zi = null;
  function cg(e) {
    var t = bi(e);
    if (t && (e = t.stateNode)) {
      var n = e[Ot] || null;
      e: switch (e = t.stateNode, t.type) {
        case "input":
          if (Lu(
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
              'input[name="' + Jt(
                "" + t
              ) + '"][type="radio"]'
            ), t = 0; t < n.length; t++) {
              var i = n[t];
              if (i !== e && i.form === e.form) {
                var r = i[Ot] || null;
                if (!r) throw Error(s(90));
                Lu(
                  i,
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
            for (t = 0; t < n.length; t++)
              i = n[t], i.form === e.form && ig(i);
          }
          break e;
        case "textarea":
          rg(e, n.value, n.defaultValue);
          break e;
        case "select":
          t = n.value, t != null && _i(e, !!n.multiple, t, !1);
      }
    }
  }
  var Iu = !1;
  function dg(e, t, n) {
    if (Iu) return e(t, n);
    Iu = !0;
    try {
      var i = e(t);
      return i;
    } finally {
      if (Iu = !1, (Ei !== null || zi !== null) && (No(), Ei && (t = Ei, e = zi, zi = Ei = null, cg(t), e)))
        for (t = 0; t < e.length; t++) cg(e[t]);
    }
  }
  function Cl(e, t) {
    var n = e.stateNode;
    if (n === null) return null;
    var i = n[Ot] || null;
    if (i === null) return null;
    n = i[t];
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
        (i = !i.disabled) || (e = e.type, i = !(e === "button" || e === "input" || e === "select" || e === "textarea")), e = !i;
        break e;
      default:
        e = !1;
    }
    if (e) return null;
    if (n && typeof n != "function")
      throw Error(
        s(231, t, typeof n)
      );
    return n;
  }
  var Ln = !(typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u"), ku = !1;
  if (Ln)
    try {
      var El = {};
      Object.defineProperty(El, "passive", {
        get: function() {
          ku = !0;
        }
      }), window.addEventListener("test", El, El), window.removeEventListener("test", El, El);
    } catch {
      ku = !1;
    }
  var sa = null, Ku = null, Nr = null;
  function fg() {
    if (Nr) return Nr;
    var e, t = Ku, n = t.length, i, r = "value" in sa ? sa.value : sa.textContent, o = r.length;
    for (e = 0; e < n && t[e] === r[e]; e++) ;
    var d = n - e;
    for (i = 1; i <= d && t[n - i] === r[o - i]; i++) ;
    return Nr = r.slice(e, 1 < i ? 1 - i : void 0);
  }
  function jr(e) {
    var t = e.keyCode;
    return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
  }
  function Hr() {
    return !0;
  }
  function gg() {
    return !1;
  }
  function Ct(e) {
    function t(n, i, r, o, d) {
      this._reactName = n, this._targetInst = r, this.type = i, this.nativeEvent = o, this.target = d, this.currentTarget = null;
      for (var m in e)
        e.hasOwnProperty(m) && (n = e[m], this[m] = n ? n(o) : o[m]);
      return this.isDefaultPrevented = (o.defaultPrevented != null ? o.defaultPrevented : o.returnValue === !1) ? Hr : gg, this.isPropagationStopped = gg, this;
    }
    return G(t.prototype, {
      preventDefault: function() {
        this.defaultPrevented = !0;
        var n = this.nativeEvent;
        n && (n.preventDefault ? n.preventDefault() : typeof n.returnValue != "unknown" && (n.returnValue = !1), this.isDefaultPrevented = Hr);
      },
      stopPropagation: function() {
        var n = this.nativeEvent;
        n && (n.stopPropagation ? n.stopPropagation() : typeof n.cancelBubble != "unknown" && (n.cancelBubble = !0), this.isPropagationStopped = Hr);
      },
      persist: function() {
      },
      isPersistent: Hr
    }), t;
  }
  var ca = {
    eventPhase: 0,
    bubbles: 0,
    cancelable: 0,
    timeStamp: function(e) {
      return e.timeStamp || Date.now();
    },
    defaultPrevented: 0,
    isTrusted: 0
  }, Ur = Ct(ca), zl = G({}, ca, { view: 0, detail: 0 }), lb = Ct(zl), Yu, Fu, wl, Lr = G({}, zl, {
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
    getModifierState: Qu,
    button: 0,
    buttons: 0,
    relatedTarget: function(e) {
      return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
    },
    movementX: function(e) {
      return "movementX" in e ? e.movementX : (e !== wl && (wl && e.type === "mousemove" ? (Yu = e.screenX - wl.screenX, Fu = e.screenY - wl.screenY) : Fu = Yu = 0, wl = e), Yu);
    },
    movementY: function(e) {
      return "movementY" in e ? e.movementY : Fu;
    }
  }), pg = Ct(Lr), rb = G({}, Lr, { dataTransfer: 0 }), ob = Ct(rb), ub = G({}, zl, { relatedTarget: 0 }), Xu = Ct(ub), sb = G({}, ca, {
    animationName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), cb = Ct(sb), db = G({}, ca, {
    clipboardData: function(e) {
      return "clipboardData" in e ? e.clipboardData : window.clipboardData;
    }
  }), fb = Ct(db), gb = G({}, ca, { data: 0 }), mg = Ct(gb), pb = {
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
  }, mb = {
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
  }, hb = {
    Alt: "altKey",
    Control: "ctrlKey",
    Meta: "metaKey",
    Shift: "shiftKey"
  };
  function vb(e) {
    var t = this.nativeEvent;
    return t.getModifierState ? t.getModifierState(e) : (e = hb[e]) ? !!t[e] : !1;
  }
  function Qu() {
    return vb;
  }
  var yb = G({}, zl, {
    key: function(e) {
      if (e.key) {
        var t = pb[e.key] || e.key;
        if (t !== "Unidentified") return t;
      }
      return e.type === "keypress" ? (e = jr(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? mb[e.keyCode] || "Unidentified" : "";
    },
    code: 0,
    location: 0,
    ctrlKey: 0,
    shiftKey: 0,
    altKey: 0,
    metaKey: 0,
    repeat: 0,
    locale: 0,
    getModifierState: Qu,
    charCode: function(e) {
      return e.type === "keypress" ? jr(e) : 0;
    },
    keyCode: function(e) {
      return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
    },
    which: function(e) {
      return e.type === "keypress" ? jr(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
    }
  }), bb = Ct(yb), xb = G({}, Lr, {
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
  }), hg = Ct(xb), Sb = G({}, ca, { submitter: 0 }), _b = Ct(Sb), Cb = G({}, zl, {
    touches: 0,
    targetTouches: 0,
    changedTouches: 0,
    altKey: 0,
    metaKey: 0,
    ctrlKey: 0,
    shiftKey: 0,
    getModifierState: Qu
  }), Eb = Ct(Cb), zb = G({}, ca, {
    propertyName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), wb = Ct(zb), Tb = G({}, Lr, {
    deltaX: function(e) {
      return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
    },
    deltaY: function(e) {
      return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
    },
    deltaZ: 0,
    deltaMode: 0
  }), Rb = Ct(Tb), Ob = G({}, ca, {
    newState: 0,
    oldState: 0,
    source: 0
  }), Db = Ct(Ob), Mb = [9, 13, 27, 32], $u = Ln && "CompositionEvent" in window, Tl = null;
  Ln && "documentMode" in document && (Tl = document.documentMode);
  var Ab = Ln && "TextEvent" in window && !Tl, vg = Ln && (!$u || Tl && 8 < Tl && 11 >= Tl), yg = " ", bg = !1;
  function xg(e, t) {
    switch (e) {
      case "keyup":
        return Mb.indexOf(t.keyCode) !== -1;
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
  function Sg(e) {
    return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
  }
  var wi = !1;
  function Nb(e, t) {
    switch (e) {
      case "compositionend":
        return Sg(t);
      case "keypress":
        return t.which !== 32 ? null : (bg = !0, yg);
      case "textInput":
        return e = t.data, e === yg && bg ? null : e;
      default:
        return null;
    }
  }
  function jb(e, t) {
    if (wi)
      return e === "compositionend" || !$u && xg(e, t) ? (e = fg(), Nr = Ku = sa = null, wi = !1, e) : null;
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
        return vg && t.locale !== "ko" ? null : t.data;
      default:
        return null;
    }
  }
  var Hb = {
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
  function _g(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t === "input" ? !!Hb[e.type] : t === "textarea";
  }
  function Cg(e, t, n, i) {
    Ei ? zi ? zi.push(i) : zi = [i] : Ei = i, t = Vo(t, "onChange"), 0 < t.length && (n = new Ur(
      "onChange",
      "change",
      null,
      n,
      i
    ), e.push({ event: n, listeners: t }));
  }
  var Rl = null, Ol = null;
  function Ub(e) {
    ch(e, 0);
  }
  function Br(e) {
    var t = _l(e);
    if (ig(t)) return e;
  }
  function Eg(e, t) {
    if (e === "change") return t;
  }
  var zg = !1;
  if (Ln) {
    var Zu;
    if (Ln) {
      var Pu = "oninput" in document;
      if (!Pu) {
        var wg = document.createElement("div");
        wg.setAttribute("oninput", "return;"), Pu = typeof wg.oninput == "function";
      }
      Zu = Pu;
    } else Zu = !1;
    zg = Zu && (!document.documentMode || 9 < document.documentMode);
  }
  function Tg() {
    Rl && (Rl.detachEvent("onpropertychange", Rg), Ol = Rl = null);
  }
  function Rg(e) {
    if (e.propertyName === "value" && Br(Ol)) {
      var t = [];
      Cg(
        t,
        Ol,
        e,
        Gu(e)
      ), dg(Ub, t);
    }
  }
  function Lb(e, t, n) {
    e === "focusin" ? (Tg(), Rl = t, Ol = n, Rl.attachEvent("onpropertychange", Rg)) : e === "focusout" && Tg();
  }
  function Bb(e) {
    if (e === "selectionchange" || e === "keyup" || e === "keydown")
      return Br(Ol);
  }
  function Vb(e, t) {
    if (e === "click") return Br(t);
  }
  function qb(e, t) {
    if (e === "input" || e === "change")
      return Br(t);
  }
  function Gb(e, t) {
    return e === t && (e !== 0 || 1 / e === 1 / t) || e !== e && t !== t;
  }
  var Gt = typeof Object.is == "function" ? Object.is : Gb;
  function Dl(e, t) {
    if (Gt(e, t)) return !0;
    if (typeof e != "object" || e === null || typeof t != "object" || t === null)
      return !1;
    var n = Object.keys(e), i = Object.keys(t);
    if (n.length !== i.length) return !1;
    for (i = 0; i < n.length; i++) {
      var r = n[i];
      if (!Du.call(t, r) || !Gt(e[r], t[r]))
        return !1;
    }
    return !0;
  }
  function Ju(e) {
    if (e = e || (typeof document < "u" ? document : void 0), typeof e > "u") return null;
    try {
      return e.activeElement || e.body;
    } catch {
      return e.body;
    }
  }
  function Og(e) {
    for (; e && e.firstChild; ) e = e.firstChild;
    return e;
  }
  function Dg(e, t) {
    var n = Og(e);
    e = 0;
    for (var i; n; ) {
      if (n.nodeType === 3) {
        if (i = e + n.textContent.length, e <= t && i >= t)
          return { node: n, offset: t - e };
        e = i;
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
      n = Og(n);
    }
  }
  function Mg(e, t) {
    return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? Mg(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
  }
  function Ag(e) {
    e = e != null && e.ownerDocument != null && e.ownerDocument.defaultView != null ? e.ownerDocument.defaultView : window;
    for (var t = Ju(e.document); t instanceof e.HTMLIFrameElement; ) {
      try {
        var n = typeof t.contentWindow.location.href == "string";
      } catch {
        n = !1;
      }
      if (n) e = t.contentWindow;
      else break;
      t = Ju(e.document);
    }
    return t;
  }
  function Wu(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
  }
  var Ib = Ln && "documentMode" in document && 11 >= document.documentMode, Ti = null, es = null, Ml = null, ts = !1;
  function Ng(e, t, n) {
    var i = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
    ts || Ti == null || Ti !== Ju(i) || (i = Ti, "selectionStart" in i && Wu(i) ? i = { start: i.selectionStart, end: i.selectionEnd } : (i = (i.ownerDocument && i.ownerDocument.defaultView || window).getSelection(), i = {
      anchorNode: i.anchorNode,
      anchorOffset: i.anchorOffset,
      focusNode: i.focusNode,
      focusOffset: i.focusOffset
    }), Ml && Dl(Ml, i) || (Ml = i, i = Vo(es, "onSelect"), 0 < i.length && (t = new Ur(
      "onSelect",
      "select",
      null,
      t,
      n
    ), e.push({ event: t, listeners: i }), t.target = Ti)));
  }
  function Fa(e, t) {
    var n = {};
    return n[e.toLowerCase()] = t.toLowerCase(), n["Webkit" + e] = "webkit" + t, n["Moz" + e] = "moz" + t, n;
  }
  var Ri = {
    animationend: Fa("Animation", "AnimationEnd"),
    animationiteration: Fa("Animation", "AnimationIteration"),
    animationstart: Fa("Animation", "AnimationStart"),
    transitionrun: Fa("Transition", "TransitionRun"),
    transitionstart: Fa("Transition", "TransitionStart"),
    transitioncancel: Fa("Transition", "TransitionCancel"),
    transitionend: Fa("Transition", "TransitionEnd")
  }, ns = {}, jg = {};
  Ln && (jg = document.createElement("div").style, "AnimationEvent" in window || (delete Ri.animationend.animation, delete Ri.animationiteration.animation, delete Ri.animationstart.animation), "TransitionEvent" in window || delete Ri.transitionend.transition);
  function Xa(e) {
    if (ns[e]) return ns[e];
    if (!Ri[e]) return e;
    var t = Ri[e], n;
    for (n in t)
      if (t.hasOwnProperty(n) && n in jg)
        return ns[e] = t[n];
    return e;
  }
  var Hg = Xa("animationend"), Ug = Xa("animationiteration"), Lg = Xa("animationstart"), kb = Xa("transitionrun"), Kb = Xa("transitionstart"), Yb = Xa("transitioncancel"), Bg = Xa("transitionend"), Vg = /* @__PURE__ */ new Map(), as = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(
    " "
  );
  as.push("scrollEnd");
  function cn(e, t) {
    Vg.set(e, t), Ya(t, [e]);
  }
  var Fb = 0;
  function Bn(e, t) {
    if (e.name != null && e.name !== "auto") return e.name;
    if (t.autoName !== null) return t.autoName;
    e = pn.identifierPrefix;
    var n = Fb++;
    return e = "_" + e + "t_" + n.toString(32) + "_", t.autoName = e;
  }
  function qg(e) {
    if (e == null || typeof e == "string")
      return e;
    var t = null, n = Qi;
    if (n !== null)
      for (var i = 0; i < n.length; i++) {
        var r = e[n[i]];
        if (r != null) {
          if (r === "none") return "none";
          t = t == null ? r : t + (" " + r);
        }
      }
    return t ?? e.default;
  }
  function Vn(e, t) {
    return e = qg(e), t = qg(t), t == null ? e === "auto" ? null : e : t === "auto" ? null : t;
  }
  var Vr = typeof reportError == "function" ? reportError : function(e) {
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
  }, Wt = [], Oi = 0, is = 0;
  function qr() {
    for (var e = Oi, t = is = Oi = 0; t < e; ) {
      var n = Wt[t];
      Wt[t++] = null;
      var i = Wt[t];
      Wt[t++] = null;
      var r = Wt[t];
      Wt[t++] = null;
      var o = Wt[t];
      if (Wt[t++] = null, i !== null && r !== null) {
        var d = i.pending;
        d === null ? r.next = r : (r.next = d.next, d.next = r), i.pending = r;
      }
      o !== 0 && Gg(n, r, o);
    }
  }
  function Gr(e, t, n, i) {
    Wt[Oi++] = e, Wt[Oi++] = t, Wt[Oi++] = n, Wt[Oi++] = i, is |= i, e.lanes |= i, e = e.alternate, e !== null && (e.lanes |= i);
  }
  function ls(e, t, n, i) {
    return Gr(e, t, n, i), Ir(e);
  }
  function Qa(e, t) {
    return Gr(e, null, null, t), Ir(e);
  }
  function Gg(e, t, n) {
    e.lanes |= n;
    var i = e.alternate;
    i !== null && (i.lanes |= n);
    for (var r = !1, o = e.return; o !== null; )
      o.childLanes |= n, i = o.alternate, i !== null && (i.childLanes |= n), o.tag === 22 && (e = o.stateNode, e === null || e._visibility & 1 || (r = !0)), e = o, o = o.return;
    return e.tag === 3 ? (o = e.stateNode, r && t !== null && (r = 31 - Vt(n), e = o.hiddenUpdates, i = e[r], i === null ? e[r] = [t] : i.push(t), t.lane = n | 536870912), o) : null;
  }
  function Ir(e) {
    if (50 < Wl)
      throw Wl = 0, Ao = null, Error(s(185));
    for (var t = e.return; t !== null; )
      e = t, t = e.return;
    return e.tag === 3 ? e.stateNode : null;
  }
  var Di = {};
  function Xb(e, t, n, i) {
    this.tag = e, this.key = n, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = i, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
  }
  function Dt(e, t, n, i) {
    return new Xb(e, t, n, i);
  }
  function rs(e) {
    return e = e.prototype, !(!e || !e.isReactComponent);
  }
  function qn(e, t) {
    var n = e.alternate;
    return n === null ? (n = Dt(
      e.tag,
      t,
      e.key,
      e.mode
    ), n.elementType = e.elementType, n.type = e.type, n.stateNode = e.stateNode, n.alternate = e, e.alternate = n) : (n.pendingProps = t, n.type = e.type, n.flags = 0, n.subtreeFlags = 0, n.deletions = null), n.flags = e.flags & 1206910976, n.childLanes = e.childLanes, n.lanes = e.lanes, n.child = e.child, n.memoizedProps = e.memoizedProps, n.memoizedState = e.memoizedState, n.updateQueue = e.updateQueue, t = e.dependencies, n.dependencies = t === null ? null : { lanes: t.lanes, firstContext: t.firstContext }, n.sibling = e.sibling, n.index = e.index, n.ref = e.ref, n.refCleanup = e.refCleanup, n;
  }
  function Ig(e, t) {
    e.flags &= 1206910978;
    var n = e.alternate;
    return n === null ? (e.childLanes = 0, e.lanes = t, e.child = null, e.subtreeFlags = 0, e.memoizedProps = null, e.memoizedState = null, e.updateQueue = null, e.dependencies = null, e.stateNode = null) : (e.childLanes = n.childLanes, e.lanes = n.lanes, e.child = n.child, e.subtreeFlags = 0, e.deletions = null, e.memoizedProps = n.memoizedProps, e.memoizedState = n.memoizedState, e.updateQueue = n.updateQueue, e.type = n.type, t = n.dependencies, e.dependencies = t === null ? null : {
      lanes: t.lanes,
      firstContext: t.firstContext
    }), e;
  }
  function kr(e, t, n, i, r, o) {
    var d = 0;
    if (i = e, typeof i == "function") rs(i) && (d = 1);
    else if (typeof i == "string")
      d = SS(
        e,
        n,
        Je.current
      ) ? 26 : e === "html" || e === "head" || e === "body" ? 27 : 5;
    else
      e: switch (i) {
        case $e:
          return e = Dt(31, n, t, r), e.elementType = $e, e.lanes = o, e;
        case ye:
          return $a(n.children, r, o, t);
        case ce:
          d = 8, r |= 24;
          break;
        case Ke:
          return e = Dt(12, n, t, r | 2), e.elementType = Ke, e.lanes = o, e;
        case I:
          return e = Dt(13, n, t, r), e.elementType = I, e.lanes = o, e;
        case $:
          return e = Dt(19, n, t, r), e.elementType = $, e.lanes = o, e;
        case Fe:
        case z:
          return e = r | 32, e = Dt(30, n, t, e), e.elementType = z, e.lanes = o, e.stateNode = {
            autoName: null,
            paired: null,
            clones: null,
            ref: null
          }, e;
        default:
          if (typeof i == "object" && i !== null)
            switch (i.$$typeof) {
              case De:
                d = 10;
                break e;
              case Ye:
                d = 9;
                break e;
              case Q:
                d = 11;
                break e;
              case ue:
                d = 14;
                break e;
              case me:
                d = 16, i = null;
                break e;
            }
          d = 29, n = Error(
            s(130, e === null ? "null" : typeof e, "")
          ), i = null;
      }
    return t = Dt(d, n, t, r), t.elementType = e, t.type = i, t.lanes = o, t;
  }
  function $a(e, t, n, i) {
    return e = Dt(7, e, i, t), e.lanes = n, e;
  }
  function os(e, t, n) {
    return e = Dt(6, e, null, t), e.lanes = n, e;
  }
  function kg(e) {
    var t = Dt(18, null, null, 0);
    return t.stateNode = e, t;
  }
  function us(e, t, n) {
    return t = Dt(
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
  var Kg = /* @__PURE__ */ new WeakMap();
  function en(e, t) {
    if (typeof e == "object" && e !== null) {
      var n = Kg.get(e);
      return n !== void 0 ? n : (t = {
        value: e,
        source: t,
        stack: Bf(t)
      }, Kg.set(e, t), t);
    }
    return {
      value: e,
      source: t,
      stack: Bf(t)
    };
  }
  var Mi = [], Ai = 0, Kr = null, Al = 0, tn = [], nn = 0, da = null, Sn = 1, _n = "";
  function Gn(e, t) {
    Mi[Ai++] = Al, Mi[Ai++] = Kr, Kr = e, Al = t;
  }
  function Yg(e, t, n) {
    tn[nn++] = Sn, tn[nn++] = _n, tn[nn++] = da, da = e;
    var i = Sn;
    e = _n;
    var r = 32 - Vt(i) - 1;
    i &= ~(1 << r), n += 1;
    var o = 32 - Vt(t) + r;
    if (30 < o) {
      var d = r - r % 5;
      o = (i & (1 << d) - 1).toString(32), i >>= d, r -= d, Sn = 1 << 32 - Vt(t) + r | n << r | i, _n = o + e;
    } else
      Sn = 1 << o | n << r | i, _n = e;
  }
  function Yr(e) {
    e.return !== null && (Gn(e, 1), Yg(e, 1, 0));
  }
  function ss(e) {
    for (; e === Kr; )
      Kr = Mi[--Ai], Mi[Ai] = null, Al = Mi[--Ai], Mi[Ai] = null;
    for (; e === da; )
      da = tn[--nn], tn[nn] = null, _n = tn[--nn], tn[nn] = null, Sn = tn[--nn], tn[nn] = null;
  }
  function Fg(e, t) {
    tn[nn++] = Sn, tn[nn++] = _n, tn[nn++] = da, Sn = t.id, _n = t.overflow, da = e;
  }
  var ut = null, qe = null, Se = !1, fa = null, an = !1, cs = Error(s(519));
  function ga(e) {
    var t = Error(
      s(
        418,
        1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML",
        ""
      )
    );
    throw Nl(en(t, e)), cs;
  }
  function Xg(e) {
    var t = e.stateNode, n = e.type, i = e.memoizedProps;
    switch (t[gt] = e, t[Ot] = i, n) {
      case "dialog":
        ze("cancel", t), ze("close", t);
        break;
      case "iframe":
      case "object":
      case "embed":
        ze("load", t);
        break;
      case "video":
      case "audio":
        for (n = 0; n < tr.length; n++)
          ze(tr[n], t);
        break;
      case "source":
        ze("error", t);
        break;
      case "img":
      case "image":
      case "link":
        ze("error", t), ze("load", t);
        break;
      case "details":
        ze("toggle", t);
        break;
      case "input":
        ze("invalid", t), lg(
          t,
          i.value,
          i.defaultValue,
          i.checked,
          i.defaultChecked,
          i.type,
          i.name,
          !0
        );
        break;
      case "select":
        ze("invalid", t);
        break;
      case "textarea":
        ze("invalid", t), og(t, i.value, i.defaultValue, i.children);
    }
    n = i.children, typeof n != "string" && typeof n != "number" && typeof n != "bigint" || t.textContent === "" + n || i.suppressHydrationWarning === !0 || ph(t.textContent, n) ? (i.popover != null && (ze("beforetoggle", t), ze("toggle", t)), i.onScroll != null && ze("scroll", t), i.onScrollEnd != null && ze("scrollend", t), i.onClick != null && (t.onclick = xn), t = !0) : t = !1, t || ga(e, !0);
  }
  function Fr(e) {
    for (ut = e.return; ut; )
      switch (ut.tag) {
        case 5:
        case 31:
        case 13:
          an = !1;
          return;
        case 27:
        case 3:
          an = !0;
          return;
        default:
          ut = ut.return;
      }
  }
  function Ni(e) {
    if (e !== ut) return !1;
    if (!Se) return Fr(e), Se = !0, !1;
    var t = e.tag, n;
    if ((n = t !== 3 && t !== 27) && ((n = t === 5) && (n = e.type, n = !(n !== "form" && n !== "button") || qc(e.type, e.memoizedProps)), n = !n), n && qe && ga(e), Fr(e), t === 13) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(s(317));
      qe = Nh(e);
    } else if (t === 31) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(s(317));
      qe = Nh(e);
    } else
      t === 27 ? (t = qe, Oa(e.type) ? (e = $c, $c = null, qe = e) : qe = t) : qe = ut ? rn(e.stateNode.nextSibling) : null;
    return !0;
  }
  function Za() {
    qe = ut = null, Se = !1;
  }
  function ds() {
    var e = fa;
    return e !== null && (Nt === null ? Nt = e : Nt.push.apply(
      Nt,
      e
    ), fa = null), e;
  }
  function Nl(e) {
    fa === null ? fa = [e] : fa.push(e);
  }
  var fs = Rt(null), Pa = null, In = null;
  function pa(e, t, n) {
    ie(fs, t._currentValue), t._currentValue = n;
  }
  function kn(e) {
    e._currentValue = fs.current, Z(fs);
  }
  function Xr(e, t, n) {
    for (; e !== null; ) {
      var i = e.alternate;
      if ((e.childLanes & t) !== t ? (e.childLanes |= t, i !== null && (i.childLanes |= t)) : i !== null && (i.childLanes & t) !== t && (i.childLanes |= t), e === n) break;
      e = e.return;
    }
  }
  function gs(e, t, n, i) {
    var r = e.child;
    for (r !== null && (r.return = e); r !== null; ) {
      var o = r.dependencies;
      if (o !== null) {
        var d = r.child;
        o = o.firstContext;
        e: for (; o !== null; ) {
          var m = o;
          o = r;
          for (var x = 0; x < t.length; x++)
            if (m.context === t[x]) {
              o.lanes |= n, m = o.alternate, m !== null && (m.lanes |= n), Xr(
                o.return,
                n,
                e
              ), i || (d = null);
              break e;
            }
          o = m.next;
        }
      } else if (r.tag === 18) {
        if (d = r.return, d === null) throw Error(s(341));
        d.lanes |= n, o = d.alternate, o !== null && (o.lanes |= n), Xr(d, n, e), d = null;
      } else
        r.tag === 13 && r.memoizedState !== null && r.memoizedState.dehydrated === null ? (r.lanes |= n, d = r.alternate, d !== null && (d.lanes |= n), Xr(
          r.return,
          n,
          e
        ), d = r.child, d = d !== null ? d.sibling : null) : d = r.child;
      if (d !== null) d.return = r;
      else
        for (d = r; d !== null; ) {
          if (d === e) {
            d = null;
            break;
          }
          if (r = d.sibling, r !== null) {
            r.return = d.return, d = r;
            break;
          }
          d = d.return;
        }
      r = d;
    }
  }
  function Ja(e, t, n, i) {
    e = null;
    for (var r = t, o = !1; r !== null; ) {
      if (!o) {
        if ((r.flags & 524288) !== 0) o = !0;
        else if ((r.flags & 262144) !== 0) break;
      }
      if (r.tag === 10) {
        var d = r.alternate;
        if (d === null) throw Error(s(387));
        if (d = d.memoizedProps, d !== null) {
          var m = r.type;
          Gt(r.pendingProps.value, d.value) || (e !== null ? e.push(m) : e = [m]);
        }
      } else if (r === hi.current) {
        if (d = r.alternate, d === null) throw Error(s(387));
        d.memoizedState.memoizedState !== r.memoizedState.memoizedState && (e !== null ? e.push(il) : e = [il]);
      }
      r = r.return;
    }
    return e !== null && gs(
      t,
      e,
      n,
      i
    ), t.flags |= 262144, e !== null;
  }
  function Qr(e) {
    for (e = e.firstContext; e !== null; ) {
      if (!Gt(
        e.context._currentValue,
        e.memoizedValue
      ))
        return !0;
      e = e.next;
    }
    return !1;
  }
  function Wa(e) {
    Pa = e, In = null, e = e.dependencies, e !== null && (e.firstContext = null);
  }
  function pt(e) {
    return Qg(Pa, e);
  }
  function $r(e, t) {
    return Pa === null && Wa(e), Qg(e, t);
  }
  function Qg(e, t) {
    var n = t._currentValue;
    if (t = { context: t, memoizedValue: n, next: null }, In === null) {
      if (e === null) throw Error(s(308));
      In = t, e.dependencies = { lanes: 0, firstContext: t }, e.flags |= 524288;
    } else In = In.next = t;
    return n;
  }
  var Qb = typeof AbortController < "u" ? AbortController : function() {
    var e = [], t = this.signal = {
      aborted: !1,
      addEventListener: function(n, i) {
        e.push(i);
      }
    };
    this.abort = function() {
      t.aborted = !0, e.forEach(function(n) {
        return n();
      });
    };
  }, $b = a.unstable_scheduleCallback, Zb = a.unstable_NormalPriority, We = {
    $$typeof: De,
    Consumer: null,
    Provider: null,
    _currentValue: null,
    _currentValue2: null,
    _threadCount: 0
  };
  function ps() {
    return {
      controller: new Qb(),
      data: /* @__PURE__ */ new Map(),
      refCount: 0
    };
  }
  function jl(e) {
    e.refCount--, e.refCount === 0 && $b(Zb, function() {
      e.controller.abort();
    });
  }
  function $g(e, t) {
    if ((e.pendingLanes & 4194048) !== 0) {
      var n = e.transitionTypes;
      for (n === null && (n = e.transitionTypes = []), e = 0; e < t.length; e++) {
        var i = t[e];
        n.indexOf(i) === -1 && n.push(i);
      }
    }
  }
  var Hl = null;
  function Pb(e) {
    var t = e.transitionTypes;
    return e.transitionTypes = null, t;
  }
  var Ul = null, ms = 0, ei = 0, ji = null;
  function Jb(e, t) {
    if (Ul === null) {
      var n = Ul = [];
      ms = 0, ei = Mc(), ji = {
        status: "pending",
        value: void 0,
        then: function(i) {
          n.push(i);
        }
      };
    }
    return ms++, t.then(Zg, Zg), t;
  }
  function Zg() {
    if (--ms === 0 && (Hl = null, Ul !== null)) {
      ji !== null && (ji.status = "fulfilled");
      var e = Ul;
      Ul = null, ei = 0, ji = null;
      for (var t = 0; t < e.length; t++) (0, e[t])();
    }
  }
  function Wb(e, t) {
    var n = [], i = {
      status: "pending",
      value: null,
      reason: null,
      then: function(r) {
        n.push(r);
      }
    };
    return e.then(
      function() {
        i.status = "fulfilled", i.value = t;
        for (var r = 0; r < n.length; r++) (0, n[r])(t);
      },
      function(r) {
        for (i.status = "rejected", i.reason = r, r = 0; r < n.length; r++)
          (0, n[r])(void 0);
      }
    ), i;
  }
  var Pg = ee.S;
  ee.S = function(e, t) {
    if (km = Lt(), typeof t == "object" && t !== null && typeof t.then == "function" && Jb(e, t), Hl !== null)
      for (var n = Ji; n !== null; )
        $g(n, Hl), n = n.next;
    if (n = e.types, n !== null) {
      for (var i = Ji; i !== null; )
        $g(i, n), i = i.next;
      if (ei !== 0) {
        i = Hl, i === null && (i = Hl = []);
        for (var r = 0; r < n.length; r++) {
          var o = n[r];
          i.indexOf(o) === -1 && i.push(o);
        }
      }
    }
    Pg !== null && Pg(e, t);
  };
  var ti = Rt(null);
  function hs() {
    var e = ti.current;
    return e !== null ? e : Ve.pooledCache;
  }
  function Zr(e, t) {
    t === null ? ie(ti, ti.current) : ie(ti, t.pool);
  }
  function Jg() {
    var e = hs();
    return e === null ? null : { parent: We._currentValue, pool: e };
  }
  var Hi = Error(s(460)), vs = Error(s(474)), Pr = Error(s(542)), Jr = { then: function() {
  } };
  function Wg(e) {
    return e = e.status, e === "fulfilled" || e === "rejected";
  }
  function ep(e, t, n) {
    switch (n = e[n], n === void 0 ? e.push(t) : n !== t && (t.then(xn, xn), t = n), t.status) {
      case "fulfilled":
        return t.value;
      case "rejected":
        throw e = t.reason, np(e), e === void 0 && !("reason" in t) ? Error(s(600)) : e;
      default:
        if (typeof t.status == "string") t.then(xn, xn);
        else {
          if (e = Ve, e !== null && 100 < e.shellSuspendCounter)
            throw Error(s(482));
          e = t, e.status = "pending", e.then(
            function(i) {
              if (t.status === "pending") {
                var r = t;
                r.status = "fulfilled", r.value = i;
              }
            },
            function(i) {
              if (t.status === "pending") {
                var r = t;
                r.status = "rejected", r.reason = i;
              }
            }
          );
        }
        switch (t.status) {
          case "fulfilled":
            return t.value;
          case "rejected":
            throw e = t.reason, np(e), e;
        }
        throw ai = t, Hi;
    }
  }
  function ni(e) {
    try {
      var t = e._init;
      return t(e._payload);
    } catch (n) {
      throw n !== null && typeof n == "object" && typeof n.then == "function" ? (ai = n, Hi) : n;
    }
  }
  var ai = null;
  function tp() {
    if (ai === null) throw Error(s(459));
    var e = ai;
    return ai = null, e;
  }
  function np(e) {
    if (e === Hi || e === Pr)
      throw Error(s(483));
  }
  var Ui = null, Ll = 0;
  function Wr(e) {
    var t = Ll;
    return Ll += 1, Ui === null && (Ui = []), ep(Ui, e, t);
  }
  function ma(e, t) {
    t = t.props.ref, e.ref = t !== void 0 ? t : null;
  }
  function eo(e, t) {
    throw t.$$typeof === X ? Error(s(525)) : (e = Object.prototype.toString.call(t), Error(
      s(
        31,
        e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e
      )
    ));
  }
  function ap(e) {
    function t(T, E) {
      if (e) {
        var M = T.deletions;
        M === null ? (T.deletions = [E], T.flags |= 16) : M.push(E);
      }
    }
    function n(T, E) {
      if (!e) return null;
      for (; E !== null; )
        t(T, E), E = E.sibling;
      return null;
    }
    function i(T) {
      for (var E = /* @__PURE__ */ new Map(); T !== null; )
        T.key === null ? E.set(T.index, T) : E.set(T.key, T), T = T.sibling;
      return E;
    }
    function r(T, E) {
      return T = qn(T, E), T.index = 0, T.sibling = null, T;
    }
    function o(T, E, M) {
      return T.index = M, e ? (M = T.alternate, M !== null ? (M = M.index, M < E ? (T.flags |= 2, E) : M) : (T.flags |= 134217730, E)) : (T.flags |= 1048576, E);
    }
    function d(T) {
      return e && T.alternate === null && (T.flags |= 134217730), T;
    }
    function m(T, E, M, B) {
      return E === null || E.tag !== 6 ? (E = os(M, T.mode, B), E.return = T, E) : (E = r(E, M), E.return = T, E);
    }
    function x(T, E, M, B) {
      var J = M.type;
      return J === ye ? (T = H(
        T,
        E,
        M.props.children,
        B,
        M.key
      ), ma(T, M), T) : E !== null && (E.elementType === J || typeof J == "object" && J !== null && J.$$typeof === me && ni(J) === E.type) ? (E = r(E, M.props), ma(E, M), E.return = T, E) : (E = kr(
        M.type,
        M.key,
        M.props,
        null,
        T.mode,
        B
      ), ma(E, M), E.return = T, E);
    }
    function R(T, E, M, B) {
      return E === null || E.tag !== 4 || E.stateNode.containerInfo !== M.containerInfo || E.stateNode.implementation !== M.implementation ? (E = us(M, T.mode, B), E.return = T, E) : (E = r(E, M.children || []), E.return = T, E);
    }
    function H(T, E, M, B, J) {
      return E === null || E.tag !== 7 ? (E = $a(
        M,
        T.mode,
        B,
        J
      ), E.return = T, E) : (E = r(E, M), E.return = T, E);
    }
    function V(T, E, M) {
      if (typeof E == "string" && E !== "" || typeof E == "number" || typeof E == "bigint")
        return E = os(
          "" + E,
          T.mode,
          M
        ), E.return = T, E;
      if (typeof E == "object" && E !== null) {
        switch (E.$$typeof) {
          case oe:
            return M = kr(
              E.type,
              E.key,
              E.props,
              null,
              T.mode,
              M
            ), ma(M, E), M.return = T, M;
          case pe:
            return E = us(
              E,
              T.mode,
              M
            ), E.return = T, E;
          case me:
            return E = ni(E), V(T, E, M);
        }
        if (we(E) || ae(E))
          return E = $a(
            E,
            T.mode,
            M,
            null
          ), E.return = T, E;
        if (typeof E.then == "function")
          return V(T, Wr(E), M);
        if (E.$$typeof === De)
          return V(
            T,
            $r(T, E),
            M
          );
        eo(T, E);
      }
      return null;
    }
    function w(T, E, M, B) {
      var J = E !== null ? E.key : null;
      if (typeof M == "string" && M !== "" || typeof M == "number" || typeof M == "bigint")
        return J !== null ? null : m(T, E, "" + M, B);
      if (typeof M == "object" && M !== null) {
        switch (M.$$typeof) {
          case oe:
            return M.key === J ? x(T, E, M, B) : null;
          case pe:
            return M.key === J ? R(T, E, M, B) : null;
          case me:
            return M = ni(M), w(T, E, M, B);
        }
        if (we(M) || ae(M))
          return J !== null ? null : H(T, E, M, B, null);
        if (typeof M.then == "function")
          return w(
            T,
            E,
            Wr(M),
            B
          );
        if (M.$$typeof === De)
          return w(
            T,
            E,
            $r(T, M),
            B
          );
        eo(T, M);
      }
      return null;
    }
    function A(T, E, M, B, J) {
      if (typeof B == "string" && B !== "" || typeof B == "number" || typeof B == "bigint")
        return T = T.get(M) || null, m(E, T, "" + B, J);
      if (typeof B == "object" && B !== null) {
        switch (B.$$typeof) {
          case oe:
            return T = T.get(
              B.key === null ? M : B.key
            ) || null, x(E, T, B, J);
          case pe:
            return T = T.get(
              B.key === null ? M : B.key
            ) || null, R(E, T, B, J);
          case me:
            return B = ni(B), A(
              T,
              E,
              M,
              B,
              J
            );
        }
        if (we(B) || ae(B))
          return T = T.get(M) || null, H(E, T, B, J, null);
        if (typeof B.then == "function")
          return A(
            T,
            E,
            M,
            Wr(B),
            J
          );
        if (B.$$typeof === De)
          return A(
            T,
            E,
            M,
            $r(E, B),
            J
          );
        eo(E, B);
      }
      return null;
    }
    function P(T, E, M, B) {
      for (var J = null, Re = null, le = E, se = E = 0, nt = null; le !== null && se < M.length; se++) {
        le.index > se ? (nt = le, le = null) : nt = le.sibling;
        var Oe = w(
          T,
          le,
          M[se],
          B
        );
        if (Oe === null) {
          le === null && (le = nt);
          break;
        }
        e && le && Oe.alternate === null && t(T, le), E = o(Oe, E, se), Re === null ? J = Oe : Re.sibling = Oe, Re = Oe, le = nt;
      }
      if (se === M.length)
        return n(T, le), Se && Gn(T, se), J;
      if (le === null) {
        for (; se < M.length; se++)
          le = V(T, M[se], B), le !== null && (E = o(
            le,
            E,
            se
          ), Re === null ? J = le : Re.sibling = le, Re = le);
        return Se && Gn(T, se), J;
      }
      for (le = i(le); se < M.length; se++)
        nt = A(
          le,
          T,
          se,
          M[se],
          B
        ), nt !== null && (e && (Oe = nt.alternate, Oe !== null && le.delete(Oe.key === null ? se : Oe.key)), E = o(
          nt,
          E,
          se
        ), Re === null ? J = nt : Re.sibling = nt, Re = nt);
      return e && le.forEach(function(ja) {
        return t(T, ja);
      }), Se && Gn(T, se), J;
    }
    function te(T, E, M, B) {
      if (M == null) throw Error(s(151));
      for (var J = null, Re = null, le = E, se = E = 0, nt = null, Oe = M.next(); le !== null && !Oe.done; se++, Oe = M.next()) {
        le.index > se ? (nt = le, le = null) : nt = le.sibling;
        var ja = w(T, le, Oe.value, B);
        if (ja === null) {
          le === null && (le = nt);
          break;
        }
        e && le && ja.alternate === null && t(T, le), E = o(ja, E, se), Re === null ? J = ja : Re.sibling = ja, Re = ja, le = nt;
      }
      if (Oe.done)
        return n(T, le), Se && Gn(T, se), J;
      if (le === null) {
        for (; !Oe.done; se++, Oe = M.next())
          Oe = V(T, Oe.value, B), Oe !== null && (E = o(Oe, E, se), Re === null ? J = Oe : Re.sibling = Oe, Re = Oe);
        return Se && Gn(T, se), J;
      }
      for (le = i(le); !Oe.done; se++, Oe = M.next())
        Oe = A(le, T, se, Oe.value, B), Oe !== null && (e && (nt = Oe.alternate, nt !== null && le.delete(
          nt.key === null ? se : nt.key
        )), E = o(Oe, E, se), Re === null ? J = Oe : Re.sibling = Oe, Re = Oe);
      return e && le.forEach(function(NS) {
        return t(T, NS);
      }), Se && Gn(T, se), J;
    }
    function ve(T, E, M, B) {
      if (typeof M == "object" && M !== null && M.type === ye && M.key === null && M.props.ref === void 0 && (M = M.props.children), typeof M == "object" && M !== null) {
        switch (M.$$typeof) {
          case oe:
            e: {
              for (var J = M.key; E !== null; ) {
                if (E.key === J) {
                  if (J = M.type, J === ye) {
                    if (E.tag === 7) {
                      n(
                        T,
                        E.sibling
                      ), B = r(
                        E,
                        M.props.children
                      ), ma(B, M), B.return = T, T = B;
                      break e;
                    }
                  } else if (E.elementType === J || typeof J == "object" && J !== null && J.$$typeof === me && ni(J) === E.type) {
                    n(
                      T,
                      E.sibling
                    ), B = r(E, M.props), ma(B, M), B.return = T, T = B;
                    break e;
                  }
                  n(T, E);
                  break;
                } else t(T, E);
                E = E.sibling;
              }
              M.type === ye ? (B = $a(
                M.props.children,
                T.mode,
                B,
                M.key
              ), ma(B, M), B.return = T, T = B) : (B = kr(
                M.type,
                M.key,
                M.props,
                null,
                T.mode,
                B
              ), ma(B, M), B.return = T, T = B);
            }
            return d(T);
          case pe:
            e: {
              for (J = M.key; E !== null; ) {
                if (E.key === J)
                  if (E.tag === 4 && E.stateNode.containerInfo === M.containerInfo && E.stateNode.implementation === M.implementation) {
                    n(
                      T,
                      E.sibling
                    ), B = r(E, M.children || []), B.return = T, T = B;
                    break e;
                  } else {
                    n(T, E);
                    break;
                  }
                else t(T, E);
                E = E.sibling;
              }
              B = us(M, T.mode, B), B.return = T, T = B;
            }
            return d(T);
          case me:
            return M = ni(M), ve(
              T,
              E,
              M,
              B
            );
        }
        if (we(M))
          return P(
            T,
            E,
            M,
            B
          );
        if (ae(M)) {
          if (J = ae(M), typeof J != "function") throw Error(s(150));
          return M = J.call(M), te(
            T,
            E,
            M,
            B
          );
        }
        if (typeof M.then == "function")
          return ve(
            T,
            E,
            Wr(M),
            B
          );
        if (M.$$typeof === De)
          return ve(
            T,
            E,
            $r(T, M),
            B
          );
        eo(T, M);
      }
      return typeof M == "string" && M !== "" || typeof M == "number" || typeof M == "bigint" ? (M = "" + M, E !== null && E.tag === 6 ? (n(T, E.sibling), B = r(E, M), B.return = T, T = B) : (n(T, E), B = os(M, T.mode, B), B.return = T, T = B), d(T)) : n(T, E);
    }
    return function(T, E, M, B) {
      try {
        Ll = 0;
        var J = ve(
          T,
          E,
          M,
          B
        );
        return Ui = null, J;
      } catch (le) {
        if (le === Hi || le === Pr) throw le;
        var Re = Dt(29, le, null, T.mode);
        return Re.lanes = B, Re.return = T, Re;
      } finally {
      }
    };
  }
  var ii = ap(!0), ip = ap(!1), ha = !1;
  function ys(e) {
    e.updateQueue = {
      baseState: e.memoizedState,
      firstBaseUpdate: null,
      lastBaseUpdate: null,
      shared: { pending: null, lanes: 0, hiddenCallbacks: null },
      callbacks: null
    };
  }
  function bs(e, t) {
    e = e.updateQueue, t.updateQueue === e && (t.updateQueue = {
      baseState: e.baseState,
      firstBaseUpdate: e.firstBaseUpdate,
      lastBaseUpdate: e.lastBaseUpdate,
      shared: e.shared,
      callbacks: null
    });
  }
  function va(e) {
    return { lane: e, tag: 0, payload: null, callback: null, next: null };
  }
  function ya(e, t, n) {
    var i = e.updateQueue;
    if (i === null) return null;
    if (i = i.shared, (Ae & 2) !== 0) {
      var r = i.pending;
      return r === null ? t.next = t : (t.next = r.next, r.next = t), i.pending = t, t = Ir(e), Gg(e, null, n), t;
    }
    return Gr(e, i, t, n), Ir(e);
  }
  function Bl(e, t, n) {
    if (t = t.updateQueue, t !== null && (t = t.shared, (n & 4194048) !== 0)) {
      var i = t.lanes;
      i &= e.pendingLanes, n |= i, t.lanes = n, Yf(e, n);
    }
  }
  function xs(e, t) {
    var n = e.updateQueue, i = e.alternate;
    if (i !== null && (i = i.updateQueue, n === i)) {
      var r = null, o = null;
      if (n = n.firstBaseUpdate, n !== null) {
        do {
          var d = {
            lane: n.lane,
            tag: n.tag,
            payload: n.payload,
            callback: null,
            next: null
          };
          o === null ? r = o = d : o = o.next = d, n = n.next;
        } while (n !== null);
        o === null ? r = o = t : o = o.next = t;
      } else r = o = t;
      n = {
        baseState: i.baseState,
        firstBaseUpdate: r,
        lastBaseUpdate: o,
        shared: i.shared,
        callbacks: i.callbacks
      }, e.updateQueue = n;
      return;
    }
    e = n.lastBaseUpdate, e === null ? n.firstBaseUpdate = t : e.next = t, n.lastBaseUpdate = t;
  }
  var Ss = !1;
  function Vl() {
    if (Ss) {
      var e = ji;
      if (e !== null) throw e;
    }
  }
  function ql(e, t, n, i) {
    Ss = !1;
    var r = e.updateQueue;
    ha = !1;
    var o = r.firstBaseUpdate, d = r.lastBaseUpdate, m = r.shared.pending;
    if (m !== null) {
      r.shared.pending = null;
      var x = m, R = x.next;
      x.next = null, d === null ? o = R : d.next = R, d = x;
      var H = e.alternate;
      H !== null && (H = H.updateQueue, m = H.lastBaseUpdate, m !== d && (m === null ? H.firstBaseUpdate = R : m.next = R, H.lastBaseUpdate = x));
    }
    if (o !== null) {
      var V = r.baseState;
      d = 0, H = R = x = null, m = o;
      do {
        var w = m.lane & -536870913, A = w !== m.lane;
        if (A ? (Te & w) === w : (i & w) === w) {
          w !== 0 && w === ei && (Ss = !0), H !== null && (H = H.next = {
            lane: 0,
            tag: m.tag,
            payload: m.payload,
            callback: null,
            next: null
          });
          e: {
            var P = e, te = m;
            w = t;
            var ve = n;
            switch (te.tag) {
              case 1:
                if (P = te.payload, typeof P == "function") {
                  V = P.call(ve, V, w);
                  break e;
                }
                V = P;
                break e;
              case 3:
                P.flags = P.flags & -65537 | 128;
              case 0:
                if (P = te.payload, w = typeof P == "function" ? P.call(ve, V, w) : P, w == null) break e;
                V = G({}, V, w);
                break e;
              case 2:
                ha = !0;
            }
          }
          w = m.callback, w !== null && (e.flags |= 64, A && (e.flags |= 8192), A = r.callbacks, A === null ? r.callbacks = [w] : A.push(w));
        } else
          A = {
            lane: w,
            tag: m.tag,
            payload: m.payload,
            callback: m.callback,
            next: null
          }, H === null ? (R = H = A, x = V) : H = H.next = A, d |= w;
        if (m = m.next, m === null) {
          if (m = r.shared.pending, m === null)
            break;
          A = m, m = A.next, A.next = null, r.lastBaseUpdate = A, r.shared.pending = null;
        }
      } while (!0);
      H === null && (x = V), r.baseState = x, r.firstBaseUpdate = R, r.lastBaseUpdate = H, o === null && (r.shared.lanes = 0), za |= d, e.lanes = d, e.memoizedState = V;
    }
  }
  function lp(e, t) {
    if (typeof e != "function")
      throw Error(s(191, e));
    e.call(t);
  }
  function rp(e, t) {
    var n = e.callbacks;
    if (n !== null)
      for (e.callbacks = null, e = 0; e < n.length; e++)
        lp(n[e], t);
  }
  var ba = Rt(null), to = Rt(0);
  function op(e, t) {
    e = Qn, ie(to, e), ie(ba, t), Qn = e | t.baseLanes;
  }
  function _s() {
    ie(to, Qn), ie(ba, ba.current);
  }
  function Cs() {
    Qn = to.current, Z(ba), Z(to);
  }
  var mt = Rt(null), St = null;
  function xa(e) {
    var t = e.alternate;
    ie(ht, ht.current & 1), ie(mt, e), St === null && (t === null || ba.current !== null || t.memoizedState !== null) && (St = e);
  }
  function Es(e) {
    ie(ht, ht.current), ie(mt, e), St === null && (St = e);
  }
  function up(e) {
    e.tag === 22 ? (ie(ht, ht.current), ie(mt, e), St === null && (St = e)) : Sa();
  }
  function Sa() {
    ie(ht, ht.current), ie(mt, mt.current);
  }
  function It(e) {
    Z(mt), St === e && (St = null), Z(ht);
  }
  var ht = Rt(0);
  function Gl(e, t) {
    ie(mt, mt.current), ie(ht, t);
  }
  function zs(e) {
    Z(ht), Z(mt), St === e && (St = null);
  }
  function no(e) {
    for (var t = e; t !== null; ) {
      if (t.tag === 13) {
        var n = t.memoizedState;
        if (n !== null && (n = n.dehydrated, n === null || Xc(n) || Qc(n)))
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
  var Kn = 0, he = null, Be = null, et = null, ao = !1, Li = !1, li = !1, io = 0, Il = 0, Bi = null, ex = 0;
  function Xe() {
    throw Error(s(321));
  }
  function ws(e, t) {
    if (t === null) return !1;
    for (var n = 0; n < t.length && n < e.length; n++)
      if (!Gt(e[n], t[n])) return !1;
    return !0;
  }
  function Ts(e, t, n, i, r, o) {
    return Kn = o, he = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, ee.H = e === null || e.memoizedState === null ? Yp : Fp, li = !1, o = n(i, r), li = !1, Li && (o = cp(
      t,
      n,
      i,
      r
    )), sp(e), o;
  }
  function sp(e) {
    ee.H = fo;
    var t = Be !== null && Be.next !== null;
    if (Kn = 0, et = Be = he = null, ao = !1, Il = 0, Bi = null, t) throw Error(s(300));
    e === null || tt || (e = e.dependencies, e !== null && Qr(e) && (tt = !0));
  }
  function cp(e, t, n, i) {
    he = e;
    var r = 0;
    do {
      if (Li && (Bi = null), Il = 0, Li = !1, 25 <= r) throw Error(s(301));
      if (r += 1, et = Be = null, e.updateQueue != null) {
        var o = e.updateQueue;
        o.lastEffect = null, o.events = null, o.stores = null, o.memoCache != null && (o.memoCache.index = 0);
      }
      ee.H = ux, o = t(n, i);
    } while (Li);
    return o;
  }
  function tx() {
    var e = ee.H, t = e.useState()[0];
    return t = typeof t.then == "function" ? kl(t) : t, e = e.useState()[0], (Be !== null ? Be.memoizedState : null) !== e && (he.flags |= 1024), t;
  }
  function Rs() {
    var e = io !== 0;
    return io = 0, e;
  }
  function Os(e, t, n) {
    t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~n;
  }
  function Ds(e) {
    if (ao) {
      for (e = e.memoizedState; e !== null; ) {
        var t = e.queue;
        t !== null && (t.pending = null), e = e.next;
      }
      ao = !1;
    }
    Kn = 0, et = Be = he = null, Li = !1, Il = io = 0, Bi = null;
  }
  function Et() {
    var e = {
      memoizedState: null,
      baseState: null,
      baseQueue: null,
      queue: null,
      next: null
    };
    return et === null ? he.memoizedState = et = e : et = et.next = e, et;
  }
  function Ze() {
    if (Be === null) {
      var e = he.alternate;
      e = e !== null ? e.memoizedState : null;
    } else e = Be.next;
    var t = et === null ? he.memoizedState : et.next;
    if (t !== null)
      et = t, Be = e;
    else {
      if (e === null)
        throw he.alternate === null ? Error(s(467)) : Error(s(310));
      Be = e, e = {
        memoizedState: Be.memoizedState,
        baseState: Be.baseState,
        baseQueue: Be.baseQueue,
        queue: Be.queue,
        next: null
      }, et === null ? he.memoizedState = et = e : et = et.next = e;
    }
    return et;
  }
  function lo() {
    return { lastEffect: null, events: null, stores: null, memoCache: null };
  }
  function kl(e) {
    var t = Il;
    return Il += 1, Bi === null && (Bi = []), e = ep(Bi, e, t), t = he, (et === null ? t.memoizedState : et.next) === null && (t = t.alternate, ee.H = t === null || t.memoizedState === null ? Yp : Fp), e;
  }
  function ro(e) {
    if (e !== null && typeof e == "object") {
      if (typeof e.then == "function") return kl(e);
      if (e.$$typeof === q) return;
      if (e.$$typeof === De) return pt(e);
    }
    throw Error(s(438, String(e)));
  }
  function Ms(e) {
    var t = null, n = he.updateQueue;
    if (n !== null && (t = n.memoCache), t == null) {
      var i = he.alternate;
      i !== null && (i = i.updateQueue, i !== null && (i = i.memoCache, i != null && (t = {
        data: i.data.map(function(r) {
          return r.slice();
        }),
        index: 0
      })));
    }
    if (t == null && (t = { data: [], index: 0 }), n === null && (n = lo(), he.updateQueue = n), n.memoCache = t, n = t.data[t.index], n === void 0)
      for (n = t.data[t.index] = Array(e), i = 0; i < e; i++)
        n[i] = Zt;
    return t.index++, n;
  }
  function Yn(e, t) {
    return typeof t == "function" ? t(e) : t;
  }
  function oo(e) {
    var t = Ze();
    return As(t, Be, e);
  }
  function As(e, t, n) {
    var i = e.queue;
    if (i === null) throw Error(s(311));
    i.lastRenderedReducer = n;
    var r = e.baseQueue, o = i.pending;
    if (o !== null) {
      if (r !== null) {
        var d = r.next;
        r.next = o.next, o.next = d;
      }
      t.baseQueue = r = o, i.pending = null;
    }
    if (o = e.baseState, r === null) e.memoizedState = o;
    else {
      t = r.next;
      var m = d = null, x = null, R = t, H = !1;
      do {
        var V = R.lane & -536870913;
        if (V !== R.lane ? (Te & V) === V : (Kn & V) === V) {
          var w = R.revertLane;
          if (w === 0)
            x !== null && (x = x.next = {
              lane: 0,
              revertLane: 0,
              gesture: null,
              action: R.action,
              hasEagerState: R.hasEagerState,
              eagerState: R.eagerState,
              next: null
            }), V === ei && (H = !0);
          else if ((Kn & w) === w) {
            R = R.next, w === ei && (H = !0);
            continue;
          } else
            V = {
              lane: 0,
              revertLane: R.revertLane,
              gesture: null,
              action: R.action,
              hasEagerState: R.hasEagerState,
              eagerState: R.eagerState,
              next: null
            }, x === null ? (m = x = V, d = o) : x = x.next = V, he.lanes |= w, za |= w;
          V = R.action, li && n(o, V), o = R.hasEagerState ? R.eagerState : n(o, V);
        } else
          w = {
            lane: V,
            revertLane: R.revertLane,
            gesture: R.gesture,
            action: R.action,
            hasEagerState: R.hasEagerState,
            eagerState: R.eagerState,
            next: null
          }, x === null ? (m = x = w, d = o) : x = x.next = w, he.lanes |= V, za |= V;
        R = R.next;
      } while (R !== null && R !== t);
      if (x === null ? d = o : x.next = m, !Gt(o, e.memoizedState) && (tt = !0, H && (n = ji, n !== null)))
        throw n;
      e.memoizedState = o, e.baseState = d, e.baseQueue = x, i.lastRenderedState = o;
    }
    return r === null && (i.lanes = 0), [e.memoizedState, i.dispatch];
  }
  function Ns(e) {
    var t = Ze(), n = t.queue;
    if (n === null) throw Error(s(311));
    n.lastRenderedReducer = e;
    var i = n.dispatch, r = n.pending, o = t.memoizedState;
    if (r !== null) {
      n.pending = null;
      var d = r = r.next;
      do
        o = e(o, d.action), d = d.next;
      while (d !== r);
      Gt(o, t.memoizedState) || (tt = !0), t.memoizedState = o, t.baseQueue === null && (t.baseState = o), n.lastRenderedState = o;
    }
    return [o, i];
  }
  function dp(e, t, n) {
    var i = he, r = Ze(), o = Se;
    if (o) {
      if (n === void 0) throw Error(s(407));
      n = n();
    } else n = t();
    var d = !Gt(
      (Be || r).memoizedState,
      n
    );
    if (d && (r.memoizedState = n, tt = !0), r = r.queue, Us(pp.bind(null, i, r, e), [
      e
    ]), e = r.getSnapshot !== t || d || et !== null && (et.memoizedState.tag & 1) !== 0, Vi(
      e ? 9 : 8,
      { destroy: void 0 },
      gp.bind(null, i, r, n, t),
      null
    ), e) {
      if (i.flags |= 2048, Ve === null) throw Error(s(349));
      o || (Kn & 127) !== 0 || fp(i, t, n);
    }
    return n;
  }
  function fp(e, t, n) {
    e.flags |= 16384, e = { getSnapshot: t, value: n }, t = he.updateQueue, t === null ? (t = lo(), he.updateQueue = t, t.stores = [e]) : (n = t.stores, n === null ? t.stores = [e] : n.push(e));
  }
  function gp(e, t, n, i) {
    t.value = n, t.getSnapshot = i, mp(t) && hp(e);
  }
  function pp(e, t, n) {
    return n(function() {
      mp(t) && hp(e);
    });
  }
  function mp(e) {
    var t = e.getSnapshot;
    e = e.value;
    try {
      var n = t();
      return !Gt(e, n);
    } catch {
      return !0;
    }
  }
  function hp(e) {
    var t = Qa(e, 2);
    t !== null && jt(t, e, 2);
  }
  function js(e) {
    var t = Et();
    if (typeof e == "function") {
      var n = e;
      if (e = n(), li) {
        ua(!0);
        try {
          n();
        } finally {
          ua(!1);
        }
      }
    }
    return t.memoizedState = t.baseState = e, t.queue = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: Yn,
      lastRenderedState: e
    }, t;
  }
  function vp(e, t, n, i) {
    return e.baseState = n, As(
      e,
      Be,
      typeof i == "function" ? i : Yn
    );
  }
  function nx(e, t, n, i, r) {
    if (co(e)) throw Error(s(485));
    if (e = t.action, e !== null) {
      var o = {
        payload: r,
        action: e,
        next: null,
        isTransition: !0,
        status: "pending",
        value: null,
        reason: null,
        listeners: [],
        then: function(d) {
          o.listeners.push(d);
        }
      };
      ee.T !== null ? n(!0) : o.isTransition = !1, i(o), n = t.pending, n === null ? (o.next = t.pending = o, yp(t, o)) : (o.next = n.next, t.pending = n.next = o);
    }
  }
  function yp(e, t) {
    var n = t.action, i = t.payload, r = e.state;
    if (t.isTransition) {
      var o = ee.T, d = {};
      d.types = o !== null ? o.types : null, ee.T = d;
      try {
        var m = n(r, i), x = ee.S;
        x !== null && x(d, m), bp(e, t, m);
      } catch (R) {
        Hs(e, t, R);
      } finally {
        o !== null && d.types !== null && (o.types = d.types), ee.T = o;
      }
    } else
      try {
        o = n(r, i), bp(e, t, o);
      } catch (R) {
        Hs(e, t, R);
      }
  }
  function bp(e, t, n) {
    n !== null && typeof n == "object" && typeof n.then == "function" ? n.then(
      function(i) {
        xp(e, t, i);
      },
      function(i) {
        return Hs(e, t, i);
      }
    ) : xp(e, t, n);
  }
  function xp(e, t, n) {
    t.status = "fulfilled", t.value = n, Sp(t), e.state = n, t = e.pending, t !== null && (n = t.next, n === t ? e.pending = null : (n = n.next, t.next = n, yp(e, n)));
  }
  function Hs(e, t, n) {
    var i = e.pending;
    if (e.pending = null, i !== null) {
      i = i.next;
      do
        t.status = "rejected", t.reason = n, Sp(t), t = t.next;
      while (t !== i);
    }
    e.action = null;
  }
  function Sp(e) {
    e = e.listeners;
    for (var t = 0; t < e.length; t++) (0, e[t])();
  }
  function _p(e, t) {
    return t;
  }
  function Cp(e, t) {
    if (Se) {
      var n = Ve.formState;
      if (n !== null) {
        e: {
          var i = he;
          if (Se) {
            if (qe) {
              t: {
                for (var r = qe, o = an; r.nodeType !== 8; ) {
                  if (!o) {
                    r = null;
                    break t;
                  }
                  if (r = rn(
                    r.nextSibling
                  ), r === null) {
                    r = null;
                    break t;
                  }
                }
                o = r.data, r = o === "F!" || o === "F" ? r : null;
              }
              if (r) {
                qe = rn(
                  r.nextSibling
                ), i = r.data === "F!";
                break e;
              }
            }
            ga(i);
          }
          i = !1;
        }
        i && (t = n[0]);
      }
    }
    return n = Et(), n.memoizedState = n.baseState = t, i = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: _p,
      lastRenderedState: t
    }, n.queue = i, n = Ip.bind(
      null,
      he,
      i
    ), i.dispatch = n, i = js(!1), o = Gs.bind(
      null,
      he,
      !1,
      i.queue
    ), i = Et(), r = {
      state: t,
      dispatch: null,
      action: e,
      pending: null
    }, i.queue = r, n = nx.bind(
      null,
      he,
      r,
      o,
      n
    ), r.dispatch = n, i.memoizedState = e, [t, n, !1];
  }
  function Ep(e) {
    var t = Ze();
    return zp(t, Be, e);
  }
  function zp(e, t, n) {
    if (t = As(
      e,
      t,
      _p
    )[0], e = oo(Yn)[0], typeof t == "object" && t !== null && typeof t.then == "function")
      try {
        var i = kl(t);
      } catch (d) {
        throw d === Hi ? Pr : d;
      }
    else i = t;
    t = Ze();
    var r = t.queue, o = r.dispatch;
    return n !== t.memoizedState && (he.flags |= 2048, Vi(
      9,
      { destroy: void 0 },
      ax.bind(null, r, n),
      null
    )), [i, o, e];
  }
  function ax(e, t) {
    e.action = t;
  }
  function wp(e) {
    var t = Ze(), n = Be;
    if (n !== null)
      return zp(t, n, e);
    Ze(), t = t.memoizedState, n = Ze();
    var i = n.queue.dispatch;
    return n.memoizedState = e, [t, i, !1];
  }
  function Vi(e, t, n, i) {
    return e = { tag: e, create: n, deps: i, inst: t, next: null }, t = he.updateQueue, t === null && (t = lo(), he.updateQueue = t), n = t.lastEffect, n === null ? t.lastEffect = e.next = e : (i = n.next, n.next = e, e.next = i, t.lastEffect = e), e;
  }
  function Tp() {
    return Ze().memoizedState;
  }
  function uo(e, t, n, i) {
    var r = Et();
    he.flags |= e, r.memoizedState = Vi(
      1 | t,
      { destroy: void 0 },
      n,
      i === void 0 ? null : i
    );
  }
  function so(e, t, n, i) {
    var r = Ze();
    i = i === void 0 ? null : i;
    var o = r.memoizedState.inst;
    Be !== null && i !== null && ws(i, Be.memoizedState.deps) ? r.memoizedState = Vi(t, o, n, i) : (he.flags |= e, r.memoizedState = Vi(
      1 | t,
      o,
      n,
      i
    ));
  }
  function Rp(e, t) {
    uo(8390656, 8, e, t);
  }
  function Us(e, t) {
    so(2048, 8, e, t);
  }
  function ix(e) {
    he.flags |= 4;
    var t = he.updateQueue;
    if (t === null)
      t = lo(), he.updateQueue = t, t.events = [e];
    else {
      var n = t.events;
      n === null ? t.events = [e] : n.push(e);
    }
  }
  function Op(e) {
    var t = Ze().memoizedState;
    return ix({ ref: t, nextImpl: e }), function() {
      if ((Ae & 2) !== 0) throw Error(s(440));
      return t.impl.apply(void 0, arguments);
    };
  }
  function Dp(e, t) {
    return so(4, 2, e, t);
  }
  function Mp(e, t) {
    return so(4, 4, e, t);
  }
  function Ap(e, t) {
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
  function Np(e, t, n) {
    n = n != null ? n.concat([e]) : null, so(4, 4, Ap.bind(null, t, e), n);
  }
  function Ls() {
  }
  function jp(e, t) {
    var n = Ze();
    t = t === void 0 ? null : t;
    var i = n.memoizedState;
    return t !== null && ws(t, i[1]) ? i[0] : (n.memoizedState = [e, t], e);
  }
  function Hp(e, t) {
    var n = Ze();
    t = t === void 0 ? null : t;
    var i = n.memoizedState;
    if (t !== null && ws(t, i[1]))
      return i[0];
    if (i = e(), li) {
      ua(!0);
      try {
        e();
      } finally {
        ua(!1);
      }
    }
    return n.memoizedState = [i, t], i;
  }
  function Bs(e, t, n) {
    return n === void 0 || (Kn & 1073741824) !== 0 && (Te & 261930) === 0 ? e.memoizedState = t : (e.memoizedState = n, e = Ym(), he.lanes |= e, za |= e, n);
  }
  function Up(e, t, n, i) {
    return Gt(n, t) ? n : ba.current !== null ? (e = Bs(e, n, i), Gt(e, t) || (tt = !0), e) : (Kn & 106) === 0 || (Kn & 1073741824) !== 0 && (Te & 261930) === 0 ? (tt = !0, e.memoizedState = n) : (e = Ym(), he.lanes |= e, za |= e, t);
  }
  function Lp(e, t, n, i, r) {
    var o = re.p;
    re.p = o !== 0 && 8 > o ? o : 8;
    var d = ee.T, m = {};
    m.types = d !== null ? d.types : null, ee.T = m, Gs(e, !1, t, n);
    try {
      var x = r(), R = ee.S;
      if (R !== null && R(m, x), x !== null && typeof x == "object" && typeof x.then == "function") {
        var H = Wb(
          x,
          i
        );
        Kl(
          e,
          t,
          H,
          Ft(e)
        );
      } else
        Kl(
          e,
          t,
          i,
          Ft(e)
        );
    } catch (V) {
      Kl(
        e,
        t,
        { then: function() {
        }, status: "rejected", reason: V },
        Ft()
      );
    } finally {
      re.p = o, d !== null && m.types !== null && (d.types = m.types), ee.T = d;
    }
  }
  function lx() {
  }
  function Vs(e, t, n, i) {
    if (e.tag !== 5) throw Error(s(476));
    var r = Bp(e).queue;
    Lp(
      e,
      r,
      t,
      dt,
      n === null ? lx : function() {
        return Vp(e), n(i);
      }
    );
  }
  function Bp(e) {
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
        lastRenderedReducer: Yn,
        lastRenderedState: dt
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
        lastRenderedReducer: Yn,
        lastRenderedState: n
      },
      next: null
    }, e.memoizedState = t, e = e.alternate, e !== null && (e.memoizedState = t), t;
  }
  function Vp(e) {
    var t = Bp(e);
    t.next === null && (t = e.alternate.memoizedState), Kl(
      e,
      t.next.queue,
      {},
      Ft()
    );
  }
  function qs() {
    return pt(il);
  }
  function qp() {
    return Ze().memoizedState;
  }
  function Gp() {
    return Ze().memoizedState;
  }
  function rx(e) {
    for (var t = e.return; t !== null; ) {
      switch (t.tag) {
        case 24:
        case 3:
          var n = Ft();
          e = va(n);
          var i = ya(t, e, n);
          i !== null && (jt(i, t, n), Bl(i, t, n)), t = { cache: ps() }, e.payload = t;
          return;
      }
      t = t.return;
    }
  }
  function ox(e, t, n) {
    var i = Ft();
    n = {
      lane: i,
      revertLane: 0,
      gesture: null,
      action: n,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, co(e) ? kp(t, n) : (n = ls(e, t, n, i), n !== null && (jt(n, e, i), Kp(n, t, i)));
  }
  function Ip(e, t, n) {
    var i = Ft();
    Kl(e, t, n, i);
  }
  function Kl(e, t, n, i) {
    var r = {
      lane: i,
      revertLane: 0,
      gesture: null,
      action: n,
      hasEagerState: !1,
      eagerState: null,
      next: null
    };
    if (co(e)) kp(t, r);
    else {
      var o = e.alternate;
      if (e.lanes === 0 && (o === null || o.lanes === 0) && (o = t.lastRenderedReducer, o !== null))
        try {
          var d = t.lastRenderedState, m = o(d, n);
          if (r.hasEagerState = !0, r.eagerState = m, Gt(m, d))
            return Gr(e, t, r, 0), Ve === null && qr(), !1;
        } catch {
        } finally {
        }
      if (n = ls(e, t, r, i), n !== null)
        return jt(n, e, i), Kp(n, t, i), !0;
    }
    return !1;
  }
  function Gs(e, t, n, i) {
    if (i = {
      lane: 2,
      revertLane: Mc(),
      gesture: null,
      action: i,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, co(e)) {
      if (t) throw Error(s(479));
    } else
      t = ls(
        e,
        n,
        i,
        2
      ), t !== null && jt(t, e, 2);
  }
  function co(e) {
    var t = e.alternate;
    return e === he || t !== null && t === he;
  }
  function kp(e, t) {
    Li = ao = !0;
    var n = e.pending;
    n === null ? t.next = t : (t.next = n.next, n.next = t), e.pending = t;
  }
  function Kp(e, t, n) {
    if ((n & 4194048) !== 0) {
      var i = t.lanes;
      i &= e.pendingLanes, n |= i, t.lanes = n, Yf(e, n);
    }
  }
  var fo = {
    readContext: pt,
    use: ro,
    useCallback: Xe,
    useContext: Xe,
    useEffect: Xe,
    useImperativeHandle: Xe,
    useLayoutEffect: Xe,
    useInsertionEffect: Xe,
    useMemo: Xe,
    useReducer: Xe,
    useRef: Xe,
    useState: Xe,
    useDebugValue: Xe,
    useDeferredValue: Xe,
    useTransition: Xe,
    useSyncExternalStore: Xe,
    useId: Xe,
    useHostTransitionStatus: Xe,
    useFormState: Xe,
    useActionState: Xe,
    useOptimistic: Xe,
    useMemoCache: Xe,
    useCacheRefresh: Xe,
    useEffectEvent: Xe
  }, Yp = {
    readContext: pt,
    use: ro,
    useCallback: function(e, t) {
      return Et().memoizedState = [
        e,
        t === void 0 ? null : t
      ], e;
    },
    useContext: pt,
    useEffect: Rp,
    useImperativeHandle: function(e, t, n) {
      n = n != null ? n.concat([e]) : null, uo(
        4194308,
        4,
        Ap.bind(null, t, e),
        n
      );
    },
    useLayoutEffect: function(e, t) {
      return uo(4194308, 4, e, t);
    },
    useInsertionEffect: function(e, t) {
      uo(4, 2, e, t);
    },
    useMemo: function(e, t) {
      var n = Et();
      t = t === void 0 ? null : t;
      var i = e();
      if (li) {
        ua(!0);
        try {
          e();
        } finally {
          ua(!1);
        }
      }
      return n.memoizedState = [i, t], i;
    },
    useReducer: function(e, t, n) {
      var i = Et();
      if (n !== void 0) {
        var r = n(t);
        if (li) {
          ua(!0);
          try {
            n(t);
          } finally {
            ua(!1);
          }
        }
      } else r = t;
      return i.memoizedState = i.baseState = r, e = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: e,
        lastRenderedState: r
      }, i.queue = e, e = e.dispatch = ox.bind(
        null,
        he,
        e
      ), [i.memoizedState, e];
    },
    useRef: function(e) {
      var t = Et();
      return e = { current: e }, t.memoizedState = e;
    },
    useState: function(e) {
      e = js(e);
      var t = e.queue, n = Ip.bind(null, he, t);
      return t.dispatch = n, [e.memoizedState, n];
    },
    useDebugValue: Ls,
    useDeferredValue: function(e, t) {
      var n = Et();
      return Bs(n, e, t);
    },
    useTransition: function() {
      var e = js(!1);
      return e = Lp.bind(
        null,
        he,
        e.queue,
        !0,
        !1
      ), Et().memoizedState = e, [!1, e];
    },
    useSyncExternalStore: function(e, t, n) {
      var i = he, r = Et();
      if (Se) {
        if (n === void 0)
          throw Error(s(407));
        n = n();
      } else {
        if (n = t(), Ve === null)
          throw Error(s(349));
        (Te & 127) !== 0 || fp(i, t, n);
      }
      r.memoizedState = n;
      var o = { value: n, getSnapshot: t };
      return r.queue = o, Rp(pp.bind(null, i, o, e), [
        e
      ]), i.flags |= 2048, Vi(
        9,
        { destroy: void 0 },
        gp.bind(
          null,
          i,
          o,
          n,
          t
        ),
        null
      ), n;
    },
    useId: function() {
      var e = Et(), t = Ve.identifierPrefix;
      if (Se) {
        var n = _n, i = Sn;
        n = (i & ~(1 << 32 - Vt(i) - 1)).toString(32) + n, t = "_" + t + "R_" + n, n = io++, 0 < n && (t += "H" + n.toString(32)), t += "_";
      } else
        n = ex++, t = "_" + t + "r_" + n.toString(32) + "_";
      return e.memoizedState = t;
    },
    useHostTransitionStatus: qs,
    useFormState: Cp,
    useActionState: Cp,
    useOptimistic: function(e) {
      var t = Et();
      t.memoizedState = t.baseState = e;
      var n = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: null,
        lastRenderedState: null
      };
      return t.queue = n, t = Gs.bind(
        null,
        he,
        !0,
        n
      ), n.dispatch = t, [e, t];
    },
    useMemoCache: Ms,
    useCacheRefresh: function() {
      return Et().memoizedState = rx.bind(
        null,
        he
      );
    },
    useEffectEvent: function(e) {
      var t = Et(), n = { impl: e };
      return t.memoizedState = n, function() {
        if ((Ae & 2) !== 0)
          throw Error(s(440));
        return n.impl.apply(void 0, arguments);
      };
    }
  }, Fp = {
    readContext: pt,
    use: ro,
    useCallback: jp,
    useContext: pt,
    useEffect: Us,
    useImperativeHandle: Np,
    useInsertionEffect: Dp,
    useLayoutEffect: Mp,
    useMemo: Hp,
    useReducer: oo,
    useRef: Tp,
    useState: function() {
      return oo(Yn);
    },
    useDebugValue: Ls,
    useDeferredValue: function(e, t) {
      var n = Ze();
      return Up(
        n,
        Be.memoizedState,
        e,
        t
      );
    },
    useTransition: function() {
      var e = oo(Yn)[0], t = Ze().memoizedState;
      return [
        typeof e == "boolean" ? e : kl(e),
        t
      ];
    },
    useSyncExternalStore: dp,
    useId: qp,
    useHostTransitionStatus: qs,
    useFormState: Ep,
    useActionState: Ep,
    useOptimistic: function(e, t) {
      var n = Ze();
      return vp(n, Be, e, t);
    },
    useMemoCache: Ms,
    useCacheRefresh: Gp,
    useEffectEvent: Op
  }, ux = {
    readContext: pt,
    use: ro,
    useCallback: jp,
    useContext: pt,
    useEffect: Us,
    useImperativeHandle: Np,
    useInsertionEffect: Dp,
    useLayoutEffect: Mp,
    useMemo: Hp,
    useReducer: Ns,
    useRef: Tp,
    useState: function() {
      return Ns(Yn);
    },
    useDebugValue: Ls,
    useDeferredValue: function(e, t) {
      var n = Ze();
      return Be === null ? Bs(n, e, t) : Up(
        n,
        Be.memoizedState,
        e,
        t
      );
    },
    useTransition: function() {
      var e = Ns(Yn)[0], t = Ze().memoizedState;
      return [
        typeof e == "boolean" ? e : kl(e),
        t
      ];
    },
    useSyncExternalStore: dp,
    useId: qp,
    useHostTransitionStatus: qs,
    useFormState: wp,
    useActionState: wp,
    useOptimistic: function(e, t) {
      var n = Ze();
      return Be !== null ? vp(n, Be, e, t) : (n.baseState = e, [e, n.queue.dispatch]);
    },
    useMemoCache: Ms,
    useCacheRefresh: Gp,
    useEffectEvent: Op
  };
  function Is(e, t, n, i) {
    t = e.memoizedState, n = n(i, t), n = n == null ? t : G({}, t, n), e.memoizedState = n, e.lanes === 0 && (e.updateQueue.baseState = n);
  }
  var ks = {
    enqueueSetState: function(e, t, n) {
      e = e._reactInternals;
      var i = Ft(), r = va(i);
      r.payload = t, n != null && (r.callback = n), t = ya(e, r, i), t !== null && (jt(t, e, i), Bl(t, e, i));
    },
    enqueueReplaceState: function(e, t, n) {
      e = e._reactInternals;
      var i = Ft(), r = va(i);
      r.tag = 1, r.payload = t, n != null && (r.callback = n), t = ya(e, r, i), t !== null && (jt(t, e, i), Bl(t, e, i));
    },
    enqueueForceUpdate: function(e, t) {
      e = e._reactInternals;
      var n = Ft(), i = va(n);
      i.tag = 2, t != null && (i.callback = t), t = ya(e, i, n), t !== null && (jt(t, e, n), Bl(t, e, n));
    }
  };
  function Xp(e, t, n, i, r, o, d) {
    return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(i, o, d) : t.prototype && t.prototype.isPureReactComponent ? !Dl(n, i) || !Dl(r, o) : !0;
  }
  function Qp(e, t, n, i) {
    e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(n, i), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(n, i), t.state !== e && ks.enqueueReplaceState(t, t.state, null);
  }
  function ri(e, t) {
    var n = t;
    if ("ref" in t) {
      n = {};
      for (var i in t)
        i !== "ref" && (n[i] = t[i]);
    }
    if (e = e.defaultProps) {
      n === t && (n = G({}, n));
      for (var r in e)
        n[r] === void 0 && (n[r] = e[r]);
    }
    return n;
  }
  function $p(e) {
    Vr(e);
  }
  function Zp(e) {
    console.error(e);
  }
  function Pp(e) {
    Vr(e);
  }
  function go(e, t) {
    try {
      var n = e.onUncaughtError;
      n(t.value, { componentStack: t.stack });
    } catch (i) {
      setTimeout(function() {
        throw i;
      });
    }
  }
  function Jp(e, t, n) {
    try {
      var i = e.onCaughtError;
      i(n.value, {
        componentStack: n.stack,
        errorBoundary: t.tag === 1 ? t.stateNode : null
      });
    } catch (r) {
      setTimeout(function() {
        throw r;
      });
    }
  }
  function Ks(e, t, n) {
    return n = va(n), n.tag = 3, n.payload = { element: null }, n.callback = function() {
      go(e, t);
    }, n;
  }
  function Wp(e) {
    return e = va(e), e.tag = 3, e;
  }
  function em(e, t, n, i) {
    var r = n.type.getDerivedStateFromError;
    if (typeof r == "function") {
      var o = i.value;
      e.payload = function() {
        return r(o);
      }, e.callback = function() {
        Jp(t, n, i);
      };
    }
    var d = n.stateNode;
    d !== null && typeof d.componentDidCatch == "function" && (e.callback = function() {
      Jp(t, n, i), typeof r != "function" && (wa === null ? wa = /* @__PURE__ */ new Set([this]) : wa.add(this));
      var m = i.stack;
      this.componentDidCatch(i.value, {
        componentStack: m !== null ? m : ""
      });
    });
  }
  function sx(e, t, n, i, r) {
    if (n.flags |= 32768, i !== null && typeof i == "object" && typeof i.then == "function") {
      if (t = n.alternate, t !== null && Ja(
        t,
        n,
        r,
        !0
      ), n = mt.current, n !== null) {
        switch (n.tag) {
          case 31:
          case 13:
          case 19:
            return St === null ? jo() : n.alternate === null && Qe === 0 && (Qe = 3), n.flags &= -257, n.flags |= 65536, n.lanes = r, i === Jr ? n.flags |= 16384 : (t = n.updateQueue, t === null ? n.updateQueue = /* @__PURE__ */ new Set([i]) : t.add(i), Rc(e, i, r)), !1;
          case 22:
            return n.flags |= 65536, i === Jr ? n.flags |= 16384 : (t = n.updateQueue, t === null ? (t = {
              transitions: null,
              markerInstances: null,
              retryQueue: /* @__PURE__ */ new Set([i])
            }, n.updateQueue = t) : (n = t.retryQueue, n === null ? t.retryQueue = /* @__PURE__ */ new Set([i]) : n.add(i)), Rc(e, i, r)), !1;
        }
        throw Error(s(435, n.tag));
      }
      return Rc(e, i, r), jo(), !1;
    }
    if (Se)
      return t = mt.current, t !== null ? ((t.flags & 65536) === 0 && (t.flags |= 256), t.flags |= 65536, t.lanes = r, i !== cs && (e = Error(s(422), { cause: i }), Nl(en(e, n)))) : (i !== cs && (t = Error(s(423), {
        cause: i
      }), Nl(
        en(t, n)
      )), e = e.current.alternate, e.flags |= 65536, r &= -r, e.lanes |= r, i = en(i, n), r = Ks(
        e.stateNode,
        i,
        r
      ), xs(e, r), Qe !== 4 && (Qe = 2)), !1;
    var o = Error(s(520), { cause: i });
    if (o = en(o, n), Jl === null ? Jl = [o] : Jl.push(o), Qe !== 4 && (Qe = 2), t === null) return !0;
    i = en(i, n), n = t;
    do {
      switch (n.tag) {
        case 3:
          return n.flags |= 65536, e = r & -r, n.lanes |= e, e = Ks(n.stateNode, i, e), xs(n, e), !1;
        case 1:
          if (t = n.type, o = n.stateNode, (n.flags & 128) === 0 && (typeof t.getDerivedStateFromError == "function" || o !== null && typeof o.componentDidCatch == "function" && (wa === null || !wa.has(o))))
            return n.flags |= 65536, r &= -r, n.lanes |= r, r = Wp(r), em(
              r,
              e,
              n,
              i
            ), xs(n, r), !1;
          break;
        case 22:
          if (n.memoizedState !== null)
            return n.flags |= 65536, !1;
      }
      n = n.return;
    } while (n !== null);
    return !1;
  }
  var Ys = Error(s(461)), tt = !1;
  function it(e, t, n, i) {
    t.child = e === null ? ip(t, null, n, i) : ii(
      t,
      e.child,
      n,
      i
    );
  }
  function tm(e, t, n, i, r) {
    n = n.render;
    var o = t.ref;
    if ("ref" in i) {
      var d = {};
      for (var m in i)
        m !== "ref" && (d[m] = i[m]);
    } else d = i;
    return Wa(t), i = Ts(
      e,
      t,
      n,
      d,
      o,
      r
    ), m = Rs(), e !== null && !tt ? (Os(e, t, r), Fn(e, t, r)) : (Se && m && Yr(t), t.flags |= 1, it(e, t, i, r), t.child);
  }
  function nm(e, t, n, i, r) {
    if (e === null) {
      var o = n.type;
      return typeof o == "function" && !rs(o) && o.defaultProps === void 0 && n.compare === null ? (t.tag = 15, t.type = o, am(
        e,
        t,
        o,
        i,
        r
      )) : (e = kr(
        n.type,
        null,
        i,
        t,
        t.mode,
        r
      ), e.ref = t.ref, e.return = t, t.child = e);
    }
    if (o = e.child, !Ws(e, r)) {
      var d = o.memoizedProps;
      if (n = n.compare, n = n !== null ? n : Dl, n(d, i) && e.ref === t.ref)
        return Fn(e, t, r);
    }
    return t.flags |= 1, e = qn(o, i), e.ref = t.ref, e.return = t, t.child = e;
  }
  function am(e, t, n, i, r) {
    if (e !== null) {
      var o = e.memoizedProps;
      if (Dl(o, i) && e.ref === t.ref)
        if (tt = !1, t.pendingProps = i = o, Ws(e, r))
          (e.flags & 131072) !== 0 && (tt = !0);
        else
          return t.lanes = e.lanes, Fn(e, t, r);
    }
    return Fs(
      e,
      t,
      n,
      i,
      r
    );
  }
  function im(e, t, n, i) {
    var r = i.children, o = e !== null ? e.memoizedState : null;
    if (e === null && t.stateNode === null && (t.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), i.mode === "hidden") {
      if ((t.flags & 128) !== 0) {
        if (o = o !== null ? o.baseLanes | n : n, e !== null) {
          for (i = t.child = e.child, r = 0; i !== null; )
            r = r | i.lanes | i.childLanes, i = i.sibling;
          i = r & ~o;
        } else i = 0, t.child = null;
        return lm(
          e,
          t,
          o,
          n,
          i
        );
      }
      if ((n & 536870912) !== 0)
        t.memoizedState = { baseLanes: 0, cachePool: null }, e !== null && Zr(
          t,
          o !== null ? o.cachePool : null
        ), o !== null ? op(t, o) : _s(), up(t);
      else
        return i = t.lanes = 536870912, lm(
          e,
          t,
          o !== null ? o.baseLanes | n : n,
          n,
          i
        );
    } else
      o !== null ? (Zr(t, o.cachePool), op(t, o), Sa(), t.memoizedState = null) : (e !== null && Zr(t, null), _s(), Sa());
    return it(e, t, r, n), t.child;
  }
  function Yl(e, t) {
    return e !== null && e.tag === 22 || t.stateNode !== null || (t.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), t.sibling;
  }
  function lm(e, t, n, i, r) {
    var o = hs();
    return o = o === null ? null : { parent: We._currentValue, pool: o }, t.memoizedState = {
      baseLanes: n,
      cachePool: o
    }, e !== null && Zr(t, null), _s(), up(t), e !== null && Ja(e, t, i, !0), t.childLanes = r, null;
  }
  function po(e, t) {
    return t = mo(
      { mode: t.mode, children: t.children },
      e.mode
    ), t.ref = e.ref, e.child = t, t.return = e, t;
  }
  function rm(e, t, n) {
    return ii(t, e.child, null, n), e = po(t, t.pendingProps), e.flags |= 2, It(t), t.memoizedState = null, e;
  }
  function cx(e, t, n) {
    var i = t.pendingProps, r = (t.flags & 128) !== 0;
    if (t.flags &= -129, e === null) {
      if (Se) {
        if (i.mode === "hidden")
          return e = po(t, i), t.lanes = 536870912, e.memoizedState = { baseLanes: 0, cachePool: null }, Yl(null, e);
        if (Es(t), (e = qe) ? (e = Ah(
          e,
          an
        ), e = e !== null && e.data === "&" ? e : null, e !== null && (t.memoizedState = {
          dehydrated: e,
          treeContext: da !== null ? { id: Sn, overflow: _n } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, n = kg(e), n.return = t, t.child = n, ut = t, qe = null)) : e = null, e === null) throw ga(t);
        return t.lanes = 536870912, null;
      }
      return po(t, i);
    }
    var o = e.memoizedState;
    if (o !== null) {
      var d = o.dehydrated;
      if (Es(t), r)
        if (t.flags & 256)
          t.flags &= -257, t = rm(
            e,
            t,
            n
          );
        else if (t.memoizedState !== null)
          t.child = e.child, t.flags |= 128, t = null;
        else throw Error(s(558));
      else if (tt || Ja(e, t, n, !1), r = (n & e.childLanes) !== 0, tt || r) {
        if (ba.current === null) {
          if (i = Ve, i !== null && (d = Ff(i, n), d !== 0 && d !== o.retryLane))
            throw o.retryLane = d, Qa(e, d), jt(i, e, d), Ys;
          jo();
        }
        t = rm(
          e,
          t,
          n
        );
      } else
        e = o.treeContext, qe = rn(d.nextSibling), ut = t, Se = !0, fa = null, an = !1, e !== null && Fg(t, e), t = po(t, i), t.flags |= 134221824;
      return t;
    }
    return e = qn(e.child, {
      mode: i.mode,
      children: i.children
    }), e.ref = t.ref, t.child = e, e.return = t, e;
  }
  function qi(e, t) {
    var n = t.ref;
    if (n === null)
      e !== null && e.ref !== null && (t.flags |= 4194816);
    else {
      if (typeof n != "function" && typeof n != "object")
        throw Error(s(284));
      (e === null || e.ref !== n) && (t.flags |= 4194816);
    }
  }
  function Fs(e, t, n, i, r) {
    return Wa(t), n = Ts(
      e,
      t,
      n,
      i,
      void 0,
      r
    ), i = Rs(), e !== null && !tt ? (Os(e, t, r), Fn(e, t, r)) : (Se && i && Yr(t), t.flags |= 1, it(e, t, n, r), t.child);
  }
  function om(e, t, n, i, r, o) {
    return Wa(t), t.updateQueue = null, n = cp(
      t,
      i,
      n,
      r
    ), sp(e), i = Rs(), e !== null && !tt ? (Os(e, t, o), Fn(e, t, o)) : (Se && i && Yr(t), t.flags |= 1, it(e, t, n, o), t.child);
  }
  function um(e, t, n, i, r) {
    if (Wa(t), t.stateNode === null) {
      var o = Di, d = n.contextType;
      typeof d == "object" && d !== null && (o = pt(d)), o = new n(i, o), t.memoizedState = o.state !== null && o.state !== void 0 ? o.state : null, o.updater = ks, t.stateNode = o, o._reactInternals = t, o = t.stateNode, o.props = i, o.state = t.memoizedState, o.refs = {}, ys(t), d = n.contextType, o.context = typeof d == "object" && d !== null ? pt(d) : Di, o.state = t.memoizedState, d = n.getDerivedStateFromProps, typeof d == "function" && (Is(
        t,
        n,
        d,
        i
      ), o.state = t.memoizedState), typeof n.getDerivedStateFromProps == "function" || typeof o.getSnapshotBeforeUpdate == "function" || typeof o.UNSAFE_componentWillMount != "function" && typeof o.componentWillMount != "function" || (d = o.state, typeof o.componentWillMount == "function" && o.componentWillMount(), typeof o.UNSAFE_componentWillMount == "function" && o.UNSAFE_componentWillMount(), d !== o.state && ks.enqueueReplaceState(o, o.state, null), ql(t, i, o, r), Vl(), o.state = t.memoizedState), typeof o.componentDidMount == "function" && (t.flags |= 4194308), i = !0;
    } else if (e === null) {
      o = t.stateNode;
      var m = t.memoizedProps, x = ri(n, m);
      o.props = x;
      var R = o.context, H = n.contextType;
      d = Di, typeof H == "object" && H !== null && (d = pt(H));
      var V = n.getDerivedStateFromProps;
      H = typeof V == "function" || typeof o.getSnapshotBeforeUpdate == "function", m = t.pendingProps !== m, H || typeof o.UNSAFE_componentWillReceiveProps != "function" && typeof o.componentWillReceiveProps != "function" || (m || R !== d) && Qp(
        t,
        o,
        i,
        d
      ), ha = !1;
      var w = t.memoizedState;
      o.state = w, ql(t, i, o, r), Vl(), R = t.memoizedState, m || w !== R || ha ? (typeof V == "function" && (Is(
        t,
        n,
        V,
        i
      ), R = t.memoizedState), (x = ha || Xp(
        t,
        n,
        x,
        i,
        w,
        R,
        d
      )) ? (H || typeof o.UNSAFE_componentWillMount != "function" && typeof o.componentWillMount != "function" || (typeof o.componentWillMount == "function" && o.componentWillMount(), typeof o.UNSAFE_componentWillMount == "function" && o.UNSAFE_componentWillMount()), typeof o.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof o.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = i, t.memoizedState = R), o.props = i, o.state = R, o.context = d, i = x) : (typeof o.componentDidMount == "function" && (t.flags |= 4194308), i = !1);
    } else {
      o = t.stateNode, bs(e, t), d = t.memoizedProps, H = ri(n, d), o.props = H, V = t.pendingProps, w = o.context, R = n.contextType, x = Di, typeof R == "object" && R !== null && (x = pt(R)), m = n.getDerivedStateFromProps, (R = typeof m == "function" || typeof o.getSnapshotBeforeUpdate == "function") || typeof o.UNSAFE_componentWillReceiveProps != "function" && typeof o.componentWillReceiveProps != "function" || (d !== V || w !== x) && Qp(
        t,
        o,
        i,
        x
      ), ha = !1, w = t.memoizedState, o.state = w, ql(t, i, o, r), Vl();
      var A = t.memoizedState;
      d !== V || w !== A || ha || e !== null && e.dependencies !== null && Qr(e.dependencies) ? (typeof m == "function" && (Is(
        t,
        n,
        m,
        i
      ), A = t.memoizedState), (H = ha || Xp(
        t,
        n,
        H,
        i,
        w,
        A,
        x
      ) || e !== null && e.dependencies !== null && Qr(e.dependencies)) ? (R || typeof o.UNSAFE_componentWillUpdate != "function" && typeof o.componentWillUpdate != "function" || (typeof o.componentWillUpdate == "function" && o.componentWillUpdate(i, A, x), typeof o.UNSAFE_componentWillUpdate == "function" && o.UNSAFE_componentWillUpdate(
        i,
        A,
        x
      )), typeof o.componentDidUpdate == "function" && (t.flags |= 4), typeof o.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof o.componentDidUpdate != "function" || d === e.memoizedProps && w === e.memoizedState || (t.flags |= 4), typeof o.getSnapshotBeforeUpdate != "function" || d === e.memoizedProps && w === e.memoizedState || (t.flags |= 1024), t.memoizedProps = i, t.memoizedState = A), o.props = i, o.state = A, o.context = x, i = H) : (typeof o.componentDidUpdate != "function" || d === e.memoizedProps && w === e.memoizedState || (t.flags |= 4), typeof o.getSnapshotBeforeUpdate != "function" || d === e.memoizedProps && w === e.memoizedState || (t.flags |= 1024), i = !1);
    }
    return o = i, qi(e, t), i = (t.flags & 128) !== 0, o || i ? (o = t.stateNode, n = i && typeof n.getDerivedStateFromError != "function" ? null : o.render(), t.flags |= 1, e !== null && i ? (t.child = ii(
      t,
      e.child,
      null,
      r
    ), t.child = ii(
      t,
      null,
      n,
      r
    )) : it(e, t, n, r), t.memoizedState = o.state, e = t.child) : e = Fn(
      e,
      t,
      r
    ), e;
  }
  function sm(e, t, n, i) {
    return Za(), t.flags |= 256, it(e, t, n, i), t.child;
  }
  var Xs = {
    dehydrated: null,
    treeContext: null,
    retryLane: 0,
    hydrationErrors: null
  };
  function Qs(e) {
    return { baseLanes: e, cachePool: Jg() };
  }
  function $s(e, t, n) {
    return e = e !== null ? e.childLanes & ~n : 0, t && (e |= Yt), e;
  }
  function cm(e, t, n) {
    var i = t.pendingProps, r = !1, o = (t.flags & 128) !== 0, d;
    if ((d = o) || (d = e !== null && e.memoizedState === null ? !1 : (ht.current & 2) !== 0), d && (r = !0, t.flags &= -129), d = (t.flags & 32) !== 0, t.flags &= -33, e === null) {
      if (Se) {
        if (r ? xa(t) : Sa(), (e = qe) ? (e = Ah(
          e,
          an
        ), e = e !== null && e.data !== "&" ? e : null, e !== null && (t.memoizedState = {
          dehydrated: e,
          treeContext: da !== null ? { id: Sn, overflow: _n } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, n = kg(e), n.return = t, t.child = n, ut = t, qe = null)) : e = null, e === null) throw ga(t);
        return Qc(e) ? t.lanes = 32 : t.lanes = 536870912, null;
      }
      return o = i.children, i = i.fallback, r ? (Sa(), r = t.mode, o = mo(
        { mode: "hidden", children: o },
        r
      ), i = $a(
        i,
        r,
        n,
        null
      ), o.return = t, i.return = t, o.sibling = i, t.child = o, i = t.child, i.memoizedState = Qs(n), i.childLanes = $s(
        e,
        d,
        n
      ), t.memoizedState = Xs, Yl(null, i)) : (xa(t), Zs(t, o));
    }
    var m = e.memoizedState;
    if (m !== null) {
      var x = m.dehydrated;
      if (x !== null)
        return dx(
          e,
          t,
          o,
          d,
          i,
          x,
          m,
          n
        );
    }
    return r ? (Sa(), r = i.fallback, o = t.mode, m = e.child, x = m.sibling, i = qn(m, {
      mode: "hidden",
      children: i.children
    }), i.subtreeFlags = m.subtreeFlags & 1206910976, x !== null ? r = qn(x, r) : (r = $a(
      r,
      o,
      n,
      null
    ), r.flags |= 2), r.return = t, i.return = t, i.sibling = r, t.child = i, Yl(null, i), i = t.child, r = e.child.memoizedState, r === null ? r = Qs(n) : (o = r.cachePool, o !== null ? (m = We._currentValue, o = o.parent !== m ? { parent: m, pool: m } : o) : o = Jg(), r = {
      baseLanes: r.baseLanes | n,
      cachePool: o
    }), i.memoizedState = r, i.childLanes = $s(
      e,
      d,
      n
    ), t.memoizedState = Xs, Yl(e.child, i)) : (xa(t), n = e.child, e = n.sibling, n = qn(n, {
      mode: "visible",
      children: i.children
    }), n.return = t, n.sibling = null, e !== null && (d = t.deletions, d === null ? (t.deletions = [e], t.flags |= 16) : d.push(e)), t.child = n, t.memoizedState = null, n);
  }
  function Zs(e, t) {
    return t = mo(
      { mode: "visible", children: t },
      e.mode
    ), t.return = e, e.child = t;
  }
  function mo(e, t) {
    return e = Dt(22, e, null, t), e.lanes = 0, e;
  }
  function ho(e, t, n) {
    return ii(t, e.child, null, n), e = Zs(
      t,
      t.pendingProps.children
    ), e.flags |= 2, t.memoizedState = null, e;
  }
  function dx(e, t, n, i, r, o, d, m) {
    if (n)
      return t.flags & 256 ? (xa(t), t.flags &= -257, ho(
        e,
        t,
        m
      )) : t.memoizedState !== null ? (Sa(), t.child = e.child, t.flags |= 128, null) : (Sa(), o = r.fallback, d = t.mode, r = mo(
        { mode: "visible", children: r.children },
        d
      ), o = $a(
        o,
        d,
        m,
        null
      ), o.flags |= 2, r.return = t, o.return = t, r.sibling = o, t.child = r, ii(t, e.child, null, m), r = t.child, r.memoizedState = Qs(m), r.childLanes = $s(
        e,
        i,
        m
      ), t.memoizedState = Xs, Yl(null, r));
    if (xa(t), Qc(o)) {
      if (i = o.nextSibling && o.nextSibling.dataset, i) var x = i.dgst;
      return i = x, i !== "" && (r = Error(s(419)), r.stack = "", r.digest = i, Nl({ value: r, source: null, stack: null })), ho(
        e,
        t,
        m
      );
    }
    if (tt || Ja(e, t, m, !1), i = (m & e.childLanes) !== 0, tt || i) {
      if (ba.current !== null)
        return ho(
          e,
          t,
          m
        );
      if (i = Ve, i !== null && (r = Ff(
        i,
        m
      ), r !== 0 && r !== d.retryLane))
        throw d.retryLane = r, Qa(e, r), jt(i, e, r), Ys;
      return Xc(o) || jo(), ho(
        e,
        t,
        m
      );
    }
    return Xc(o) ? (t.flags |= 192, t.child = e.child, null) : (e = d.treeContext, qe = rn(o.nextSibling), ut = t, Se = !0, fa = null, an = !1, e !== null && Fg(t, e), t = Zs(
      t,
      r.children
    ), t.flags |= 134221824, t);
  }
  function dm(e, t, n) {
    e.lanes |= t;
    var i = e.alternate;
    i !== null && (i.lanes |= t), Xr(e.return, t, n);
  }
  function fm(e) {
    for (var t = null; e !== null; ) {
      var n = e.alternate;
      n !== null && no(n) === null && (t = e), e = e.sibling;
    }
    return t;
  }
  function vo(e, t, n, i, r, o) {
    var d = e.memoizedState;
    d === null ? e.memoizedState = {
      isBackwards: t,
      rendering: null,
      renderingStartTime: 0,
      last: i,
      tail: n,
      tailMode: r,
      treeForkCount: o
    } : (d.isBackwards = t, d.rendering = null, d.renderingStartTime = 0, d.last = i, d.tail = n, d.tailMode = r, d.treeForkCount = o);
  }
  function Ps(e) {
    var t = e.child;
    for (e.child = null; t !== null; ) {
      var n = t.sibling;
      t.sibling = e.child, e.child = t, t = n;
    }
  }
  function Js(e, t, n) {
    var i = t.pendingProps, r = i.revealOrder, o = i.tail;
    i = i.children;
    var d = ht.current;
    if (t.flags & 128)
      return Gl(t, d), null;
    var m = (d & 2) !== 0;
    if (m ? (d = d & 1 | 2, t.flags |= 128) : d &= 1, Gl(t, d), r === "backwards" && e !== null ? (Ps(e), it(e, t, i, n), Ps(e)) : it(e, t, i, n), i = Se ? Al : 0, !m && e !== null && (e.flags & 128) !== 0)
      e: for (e = t.child; e !== null; ) {
        if (e.tag === 13)
          e.memoizedState !== null && dm(e, n, t);
        else if (e.tag === 19)
          dm(e, n, t);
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
        n = fm(t.child), n === null ? (r = t.child, t.child = null) : (r = n.sibling, n.sibling = null, Ps(t)), vo(
          t,
          !0,
          r,
          null,
          o,
          i
        );
        break;
      case "unstable_legacy-backwards":
        for (n = null, r = t.child, t.child = null; r !== null; ) {
          if (e = r.alternate, e !== null && no(e) === null) {
            t.child = r;
            break;
          }
          e = r.sibling, r.sibling = n, n = r, r = e;
        }
        vo(
          t,
          !0,
          n,
          null,
          o,
          i
        );
        break;
      case "together":
        vo(
          t,
          !1,
          null,
          null,
          void 0,
          i
        );
        break;
      case "independent":
        t.memoizedState = null;
        break;
      default:
        n = fm(t.child), n === null ? (r = t.child, t.child = null) : (r = n.sibling, n.sibling = null), vo(
          t,
          !1,
          r,
          n,
          o,
          i
        );
    }
    return t.child;
  }
  function gm(e, t, n) {
    var i = t.pendingProps;
    return pa(t, t.type, i.value), it(e, t, i.children, n), t.child;
  }
  function Fn(e, t, n) {
    if (e !== null && (t.dependencies = e.dependencies), za |= t.lanes, (n & t.childLanes) === 0)
      if (e !== null) {
        if (Ja(
          e,
          t,
          n,
          !1
        ), (n & t.childLanes) === 0)
          return null;
      } else return null;
    if (e !== null && t.child !== e.child)
      throw Error(s(153));
    if (t.child !== null) {
      for (e = t.child, n = qn(e, e.pendingProps), t.child = n, n.return = t; e.sibling !== null; )
        e = e.sibling, n = n.sibling = qn(e, e.pendingProps), n.return = t;
      n.sibling = null;
    }
    return t.child;
  }
  function Ws(e, t) {
    return (e.lanes & t) !== 0 ? !0 : (e = e.dependencies, !!(e !== null && Qr(e)));
  }
  function fx(e, t, n) {
    switch (t.tag) {
      case 3:
        vi(t, t.stateNode.containerInfo), pa(t, We, e.memoizedState.cache), Za();
        break;
      case 27:
      case 5:
        Ce(t);
        break;
      case 4:
        vi(t, t.stateNode.containerInfo);
        break;
      case 10:
        pa(
          t,
          t.type,
          t.memoizedProps.value
        );
        break;
      case 31:
        if (t.memoizedState !== null)
          return t.flags |= 128, Es(t), null;
        break;
      case 13:
        var i = t.memoizedState;
        if (i !== null) {
          if (i.dehydrated !== null)
            return xa(t), t.flags |= 128, null;
          i = Ja(
            e,
            t,
            n,
            !1
          );
          var r = t.child.childLanes;
          return i || (n & r) !== 0 ? cm(e, t, n) : (xa(t), e = Fn(
            e,
            t,
            n
          ), e !== null ? e.sibling : null);
        }
        xa(t);
        break;
      case 19:
        if (t.flags & 128)
          return Js(
            e,
            t,
            n
          );
        if (r = (e.flags & 128) !== 0, i = (n & t.childLanes) !== 0, i || (Ja(
          e,
          t,
          n,
          !1
        ), i = (n & t.childLanes) !== 0), r) {
          if (i)
            return Js(
              e,
              t,
              n
            );
          t.flags |= 128;
        }
        if (r = t.memoizedState, r !== null && (r.rendering = null, r.tail = null, r.lastEffect = null), Gl(t, ht.current), i) break;
        return null;
      case 22:
        return t.lanes = 0, im(
          e,
          t,
          n,
          t.pendingProps
        );
      case 24:
        pa(t, We, e.memoizedState.cache);
    }
    return Fn(e, t, n);
  }
  function pm(e, t, n) {
    if (e !== null)
      if (e.memoizedProps !== t.pendingProps)
        tt = !0;
      else {
        if (!Ws(e, n) && (t.flags & 128) === 0)
          return tt = !1, fx(
            e,
            t,
            n
          );
        tt = (e.flags & 131072) !== 0;
      }
    else
      tt = !1, Se && (t.flags & 1048576) !== 0 && Yg(t, Al, t.index);
    switch (t.lanes = 0, t.tag) {
      case 16:
        e: {
          var i = t.pendingProps;
          if (e = ni(t.elementType), t.type = e, typeof e == "function")
            rs(e) ? (i = ri(e, i), t.tag = 1, t = um(
              null,
              t,
              e,
              i,
              n
            )) : (t.tag = 0, t = Fs(
              null,
              t,
              e,
              i,
              n
            ));
          else {
            if (e != null) {
              var r = e.$$typeof;
              if (r === Q) {
                t.tag = 11, t = tm(
                  null,
                  t,
                  e,
                  i,
                  n
                );
                break e;
              } else if (r === ue) {
                t.tag = 14, t = nm(
                  null,
                  t,
                  e,
                  i,
                  n
                );
                break e;
              } else if (r === De) {
                t.tag = 10, t.type = e, t = gm(
                  null,
                  t,
                  n
                );
                break e;
              }
            }
            throw t = _e(e) || e, Error(s(306, t, ""));
          }
        }
        return t;
      case 0:
        return Fs(
          e,
          t,
          t.type,
          t.pendingProps,
          n
        );
      case 1:
        return i = t.type, r = ri(
          i,
          t.pendingProps
        ), um(
          e,
          t,
          i,
          r,
          n
        );
      case 3:
        e: {
          if (vi(
            t,
            t.stateNode.containerInfo
          ), e === null) throw Error(s(387));
          i = t.pendingProps;
          var o = t.memoizedState;
          r = o.element, bs(e, t), ql(t, i, null, n);
          var d = t.memoizedState;
          if (i = d.cache, pa(t, We, i), i !== o.cache && gs(
            t,
            [We],
            n,
            !0
          ), Vl(), i = d.element, o.isDehydrated)
            if (o = {
              element: i,
              isDehydrated: !1,
              cache: d.cache
            }, t.updateQueue.baseState = o, t.memoizedState = o, t.flags & 256) {
              t = sm(
                e,
                t,
                i,
                n
              );
              break e;
            } else if (i !== r) {
              r = en(
                Error(s(424)),
                t
              ), Nl(r), t = sm(
                e,
                t,
                i,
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
              for (qe = rn(e.firstChild), ut = t, Se = !0, fa = null, an = !0, n = ip(
                t,
                null,
                i,
                n
              ), t.child = n; n; )
                n.flags = n.flags & -3 | 134221824, n = n.sibling;
            }
          else {
            if (Za(), i === r) {
              t = Fn(
                e,
                t,
                n
              );
              break e;
            }
            it(e, t, i, n);
          }
          t = t.child;
        }
        return t;
      case 26:
        return qi(e, t), e === null ? (n = Vh(
          t.type,
          null,
          t.pendingProps,
          null
        )) ? t.memoizedState = n : Se || (t.stateNode = yh(
          t.type,
          t.pendingProps,
          bn.current,
          t
        )) : t.memoizedState = Vh(
          t.type,
          e.memoizedProps,
          t.pendingProps,
          e.memoizedState
        ), null;
      case 27:
        return Ce(t), e === null && Se && (i = t.stateNode = Hh(
          t.type,
          t.pendingProps,
          bn.current
        ), ut = t, an = !0, r = qe, Oa(t.type) ? ($c = r, qe = rn(i.firstChild)) : qe = r), it(
          e,
          t,
          t.pendingProps.children,
          n
        ), qi(e, t), e === null && (t.flags |= 4194304), t.child;
      case 5:
        return e === null && Se && ((r = i = qe) && (i = rS(
          i,
          t.type,
          t.pendingProps,
          an
        ), i !== null ? (t.stateNode = i, ut = t, qe = rn(i.firstChild), an = !1, r = !0) : r = !1), r || ga(t)), Ce(t), r = t.type, o = t.pendingProps, d = e !== null ? e.memoizedProps : null, i = o.children, qc(r, o) ? i = null : d !== null && qc(r, d) && (t.flags |= 32), t.memoizedState !== null && (r = Ts(
          e,
          t,
          tx,
          null,
          null,
          n
        ), il._currentValue = r), qi(e, t), it(e, t, i, n), t.child;
      case 6:
        return e === null && Se && ((e = n = qe) && (n = oS(
          n,
          t.pendingProps,
          an
        ), n !== null ? (t.stateNode = n, ut = t, qe = null, e = !0) : e = !1), e || ga(t)), null;
      case 13:
        return cm(e, t, n);
      case 4:
        return vi(
          t,
          t.stateNode.containerInfo
        ), i = t.pendingProps, e === null ? t.child = ii(
          t,
          null,
          i,
          n
        ) : it(e, t, i, n), t.child;
      case 11:
        return tm(
          e,
          t,
          t.type,
          t.pendingProps,
          n
        );
      case 7:
        return i = t.pendingProps, qi(e, t), it(e, t, i, n), t.child;
      case 8:
        return it(
          e,
          t,
          t.pendingProps.children,
          n
        ), t.child;
      case 12:
        return it(
          e,
          t,
          t.pendingProps.children,
          n
        ), t.child;
      case 10:
        return gm(e, t, n);
      case 9:
        return r = t.type._context, i = t.pendingProps.children, Wa(t), r = pt(r), i = i(r), t.flags |= 1, it(e, t, i, n), t.child;
      case 14:
        return nm(
          e,
          t,
          t.type,
          t.pendingProps,
          n
        );
      case 15:
        return am(
          e,
          t,
          t.type,
          t.pendingProps,
          n
        );
      case 19:
        return Js(e, t, n);
      case 31:
        return cx(e, t, n);
      case 22:
        return im(
          e,
          t,
          n,
          t.pendingProps
        );
      case 24:
        return Wa(t), i = pt(We), e === null ? (r = hs(), r === null && (r = Ve, o = ps(), r.pooledCache = o, o.refCount++, o !== null && (r.pooledCacheLanes |= n), r = o), t.memoizedState = { parent: i, cache: r }, ys(t), pa(t, We, r)) : ((e.lanes & n) !== 0 && (bs(e, t), ql(t, null, null, n), Vl()), r = e.memoizedState, o = t.memoizedState, r.parent !== i ? (r = { parent: i, cache: i }, t.memoizedState = r, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = r), pa(t, We, i)) : (i = o.cache, pa(t, We, i), i !== r.cache && gs(
          t,
          [We],
          n,
          !0
        ))), it(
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
        }), i = t.pendingProps, i.name != null && i.name !== "auto" ? t.flags |= e === null ? 18882560 : 18874368 : Se && Yr(t), e !== null && e.memoizedProps.name !== i.name ? t.flags |= 4194816 : qi(e, t), it(e, t, i.children, n), t.child;
      case 29:
        throw t.pendingProps;
    }
    throw Error(s(156, t.tag));
  }
  function Xn(e) {
    e.flags |= 4;
  }
  function ec(e, t, n, i, r) {
    var o;
    if ((o = (e.mode & 32) !== 0) && (o = n === null ? kh(t, i) : kh(t, i) && (i.src !== n.src || i.srcSet !== n.srcSet)), o) {
      if (e.flags |= 16777216, (r & 335544128) === r)
        if (e.stateNode.complete) e.flags |= 8192;
        else if ($m()) e.flags |= 8192;
        else
          throw ai = Jr, vs;
    } else e.flags &= -16777217;
  }
  function mm(e, t) {
    if (t.type !== "stylesheet" || (t.state.loading & 4) !== 0)
      e.flags &= -16777217;
    else if (e.flags |= 16777216, !Kh(t))
      if ($m()) e.flags |= 8192;
      else
        throw ai = Jr, vs;
  }
  function yo(e, t) {
    t !== null && (e.flags |= 4), e.flags & 16384 && (t = e.tag !== 22 ? kf() : 536870912, e.lanes |= t, Yi |= t);
  }
  function Fl(e, t) {
    if (!Se)
      switch (e.tailMode) {
        case "visible":
          break;
        case "collapsed":
          for (var n = e.tail, i = null; n !== null; )
            n.alternate !== null && (i = n), n = n.sibling;
          i === null ? t || e.tail === null ? e.tail = null : e.tail.sibling = null : i.sibling = null;
          break;
        default:
          for (t = e.tail, n = null; t !== null; )
            t.alternate !== null && (n = t), t = t.sibling;
          n === null ? e.tail = null : n.sibling = null;
      }
  }
  function Ge(e) {
    var t = e.alternate !== null && e.alternate.child === e.child, n = 0, i = 0;
    if (t)
      for (var r = e.child; r !== null; )
        n |= r.lanes | r.childLanes, i |= r.subtreeFlags & 1206910976, i |= r.flags & 1206910976, r.return = e, r = r.sibling;
    else
      for (r = e.child; r !== null; )
        n |= r.lanes | r.childLanes, i |= r.subtreeFlags, i |= r.flags, r.return = e, r = r.sibling;
    return e.subtreeFlags |= i, e.childLanes = n, t;
  }
  function gx(e, t, n) {
    var i = t.pendingProps;
    switch (ss(t), t.tag) {
      case 16:
      case 15:
      case 0:
      case 11:
      case 7:
      case 8:
      case 12:
      case 9:
      case 14:
        return Ge(t), null;
      case 1:
        return Ge(t), null;
      case 3:
        return n = t.stateNode, i = null, e !== null && (i = e.memoizedState.cache), t.memoizedState.cache !== i && (t.flags |= 2048), kn(We), F(), n.pendingContext && (n.context = n.pendingContext, n.pendingContext = null), (e === null || e.child === null) && (Ni(t) ? Xn(t) : e === null || e.memoizedState.isDehydrated && (t.flags & 256) === 0 || (t.flags |= 1024, ds())), Ge(t), null;
      case 26:
        var r = t.type, o = t.memoizedState;
        return e === null ? (Xn(t), o !== null ? (Ge(t), mm(t, o)) : (Ge(t), ec(
          t,
          r,
          null,
          i,
          n
        ))) : o ? o !== e.memoizedState ? (Xn(t), Ge(t), mm(t, o)) : (Ge(t), t.flags &= -16777217) : (e = e.memoizedProps, e !== i && Xn(t), Ge(t), ec(
          t,
          r,
          e,
          i,
          n
        )), null;
      case 27:
        if (ft(t), n = bn.current, r = t.type, e !== null && t.stateNode != null)
          e.memoizedProps !== i && Xn(t);
        else {
          if (!i) {
            if (t.stateNode === null)
              throw Error(s(166));
            return Ge(t), t.subtreeFlags &= -33554433, null;
          }
          e = Je.current, Ni(t) ? Xg(t) : (e = Hh(r, i, n), t.stateNode = e, Xn(t));
        }
        return Ge(t), t.subtreeFlags &= -33554433, null;
      case 5:
        if (ft(t), r = t.type, e !== null && t.stateNode != null)
          e.memoizedProps !== i && Xn(t);
        else {
          if (!i) {
            if (t.stateNode === null)
              throw Error(s(166));
            return Ge(t), t.subtreeFlags &= -33554433, null;
          }
          if (o = Je.current, Ni(t))
            Xg(t);
          else {
            var d = ar(
              bn.current
            );
            switch (o) {
              case 1:
                o = d.createElementNS(
                  "http://www.w3.org/2000/svg",
                  r
                );
                break;
              case 2:
                o = d.createElementNS(
                  "http://www.w3.org/1998/Math/MathML",
                  r
                );
                break;
              default:
                switch (r) {
                  case "svg":
                    o = d.createElementNS(
                      "http://www.w3.org/2000/svg",
                      r
                    );
                    break;
                  case "math":
                    o = d.createElementNS(
                      "http://www.w3.org/1998/Math/MathML",
                      r
                    );
                    break;
                  case "script":
                    o = d.createElement("div"), o.innerHTML = "<script><\/script>", o = o.removeChild(
                      o.firstChild
                    );
                    break;
                  case "select":
                    o = typeof i.is == "string" ? d.createElement("select", {
                      is: i.is
                    }) : d.createElement("select"), i.multiple ? o.multiple = !0 : i.size && (o.size = i.size);
                    break;
                  default:
                    o = typeof i.is == "string" ? d.createElement(r, { is: i.is }) : d.createElement(r);
                }
            }
            o[gt] = t, o[Ot] = i;
            e: for (d = t.child; d !== null; ) {
              if (d.tag === 5 || d.tag === 6)
                o.appendChild(d.stateNode);
              else if (d.tag !== 4 && d.tag !== 27 && d.child !== null) {
                d.child.return = d, d = d.child;
                continue;
              }
              if (d === t) break e;
              for (; d.sibling === null; ) {
                if (d.return === null || d.return === t)
                  break e;
                d = d.return;
              }
              d.sibling.return = d.return, d = d.sibling;
            }
            t.stateNode = o;
            e: switch (yt(o, r, i), r) {
              case "button":
              case "input":
              case "select":
              case "textarea":
                i = !!i.autoFocus;
                break e;
              case "img":
                i = !0;
                break e;
              default:
                i = !1;
            }
            i && Xn(t);
          }
        }
        return Ge(t), t.subtreeFlags &= -33554433, ec(
          t,
          t.type,
          e === null ? null : e.memoizedProps,
          t.pendingProps,
          n
        ), null;
      case 6:
        if (e && t.stateNode != null)
          e.memoizedProps !== i && Xn(t);
        else {
          if (typeof i != "string" && t.stateNode === null)
            throw Error(s(166));
          if (e = bn.current, Ni(t)) {
            if (e = t.stateNode, n = t.memoizedProps, i = null, r = ut, r !== null)
              switch (r.tag) {
                case 27:
                case 5:
                  i = r.memoizedProps;
              }
            e[gt] = t, e = !!(e.nodeValue === n || i !== null && i.suppressHydrationWarning === !0 || ph(e.nodeValue, n)), e || ga(t, !0);
          } else
            e = ar(e).createTextNode(
              i
            ), e[gt] = t, t.stateNode = e;
        }
        return Ge(t), null;
      case 31:
        if (n = t.memoizedState, e === null || e.memoizedState !== null) {
          if (i = Ni(t), n !== null) {
            if (e === null) {
              if (!i) throw Error(s(318));
              if (e = t.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(s(557));
              e[gt] = t;
            } else
              Za(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            Ge(t), e = !1;
          } else
            n = ds(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = n), e = !0;
          if (!e)
            return t.flags & 256 ? (It(t), t) : (It(t), null);
          if ((t.flags & 128) !== 0)
            throw Error(s(558));
        }
        return Ge(t), null;
      case 13:
        if (i = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
          if (r = Ni(t), i !== null && i.dehydrated !== null) {
            if (e === null) {
              if (!r) throw Error(s(318));
              if (r = t.memoizedState, r = r !== null ? r.dehydrated : null, !r) throw Error(s(317));
              r[gt] = t;
            } else
              Za(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            Ge(t), r = !1;
          } else
            r = ds(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = r), r = !0;
          if (!r)
            return t.flags & 256 ? (It(t), t) : (It(t), null);
        }
        return It(t), (t.flags & 128) !== 0 ? (t.lanes = n, t) : (n = i !== null, e = e !== null && e.memoizedState !== null, n && (i = t.child, r = null, i.alternate !== null && i.alternate.memoizedState !== null && i.alternate.memoizedState.cachePool !== null && (r = i.alternate.memoizedState.cachePool.pool), o = null, i.memoizedState !== null && i.memoizedState.cachePool !== null && (o = i.memoizedState.cachePool.pool), o !== r && (i.flags |= 2048)), n !== e && n && (t.child.flags |= 8192), yo(t, t.updateQueue), Ge(t), null);
      case 4:
        return F(), e === null && Hc(t.stateNode.containerInfo), t.flags |= 67108864, Ge(t), null;
      case 10:
        return kn(t.type), Ge(t), null;
      case 19:
        if (zs(t), i = t.memoizedState, i === null) return Ge(t), null;
        if (r = (t.flags & 128) !== 0, o = i.rendering, o === null)
          if (r) Fl(i, !1);
          else {
            if (Qe !== 0 || e !== null && (e.flags & 128) !== 0)
              for (e = t.child; e !== null; ) {
                if (o = no(e), o !== null) {
                  for (t.flags |= 128, Fl(i, !1), e = o.updateQueue, t.updateQueue = e, yo(t, e), t.subtreeFlags = 0, e = n, n = t.child; n !== null; )
                    Ig(n, e), n = n.sibling;
                  return Gl(
                    t,
                    ht.current & 1 | 2
                  ), Se && Gn(t, i.treeForkCount), t.child;
                }
                e = e.sibling;
              }
            i.tail !== null && Lt() > Do && (t.flags |= 128, r = !0, Fl(i, !1), t.lanes = 4194304);
          }
        else {
          if (!r)
            if (e = no(o), e !== null) {
              if (t.flags |= 128, r = !0, e = e.updateQueue, t.updateQueue = e, yo(t, e), Fl(i, !0), i.tail === null && i.tailMode !== "collapsed" && i.tailMode !== "visible" && !o.alternate && !Se)
                return Ge(t), null;
            } else
              2 * Lt() - i.renderingStartTime > Do && n !== 536870912 && (t.flags |= 128, r = !0, Fl(i, !1), t.lanes = 4194304);
          i.isBackwards ? (o.sibling = t.child, t.child = o) : (e = i.last, e !== null ? e.sibling = o : t.child = o, i.last = o);
        }
        if (i.tail !== null) {
          e = i.tail;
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
          return i.rendering = e, i.tail = e.sibling, i.renderingStartTime = Lt(), e.sibling = null, o = ht.current, o = r ? o & 1 | 2 : o & 1, i.tailMode === "visible" || i.tailMode === "collapsed" || !n || Se ? Gl(t, o) : (n = o, ie(mt, t), ie(ht, n), St === null && (St = t)), Se && Gn(t, i.treeForkCount), e;
        }
        return Ge(t), null;
      case 22:
      case 23:
        return It(t), Cs(), i = t.memoizedState !== null, e !== null ? e.memoizedState !== null !== i && (t.flags |= 8192) : i && (t.flags |= 8192), i ? (n & 536870912) !== 0 && (t.flags & 128) === 0 && (Ge(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : Ge(t), n = t.updateQueue, n !== null && yo(t, n.retryQueue), n = null, e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), i = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (i = t.memoizedState.cachePool.pool), i !== n && (t.flags |= 2048), e !== null && Z(ti), null;
      case 24:
        return n = null, e !== null && (n = e.memoizedState.cache), t.memoizedState.cache !== n && (t.flags |= 2048), kn(We), Ge(t), null;
      case 25:
        return null;
      case 30:
        return t.flags |= 33554432, Ge(t), null;
    }
    throw Error(s(156, t.tag));
  }
  function px(e, t) {
    switch (ss(t), t.tag) {
      case 1:
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 3:
        return kn(We), F(), e = t.flags, (e & 65536) !== 0 && (e & 128) === 0 ? (t.flags = e & -65537 | 128, t) : null;
      case 26:
      case 27:
      case 5:
        return ft(t), null;
      case 31:
        if (t.memoizedState !== null) {
          if (It(t), t.alternate === null)
            throw Error(s(340));
          Za();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 13:
        if (It(t), e = t.memoizedState, e !== null && e.dehydrated !== null) {
          if (t.alternate === null)
            throw Error(s(340));
          Za();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 19:
        return zs(t), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, e = t.memoizedState, e !== null && (e.rendering = null, e.tail = null), t.flags |= 4, t) : null;
      case 4:
        return F(), null;
      case 10:
        return kn(t.type), null;
      case 22:
      case 23:
        return It(t), Cs(), e !== null && Z(ti), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 24:
        return kn(We), null;
      case 25:
        return null;
      default:
        return null;
    }
  }
  function hm(e, t) {
    switch (ss(t), t.tag) {
      case 3:
        kn(We), F();
        break;
      case 26:
      case 27:
      case 5:
        ft(t);
        break;
      case 4:
        F();
        break;
      case 31:
        t.memoizedState !== null && It(t);
        break;
      case 13:
        It(t);
        break;
      case 19:
        zs(t);
        break;
      case 10:
        kn(t.type);
        break;
      case 22:
      case 23:
        It(t), Cs(), e !== null && Z(ti);
        break;
      case 24:
        kn(We);
    }
  }
  function Xl(e, t) {
    try {
      var n = t.updateQueue, i = n !== null ? n.lastEffect : null;
      if (i !== null) {
        var r = i.next;
        n = r;
        do {
          if ((n.tag & e) === e) {
            i = void 0;
            var o = n.create, d = n.inst;
            i = o(), d.destroy = i;
          }
          n = n.next;
        } while (n !== r);
      }
    } catch (m) {
      He(t, t.return, m);
    }
  }
  function _a(e, t, n) {
    try {
      var i = t.updateQueue, r = i !== null ? i.lastEffect : null;
      if (r !== null) {
        var o = r.next;
        i = o;
        do {
          if ((i.tag & e) === e) {
            var d = i.inst, m = d.destroy;
            if (m !== void 0) {
              d.destroy = void 0, r = t;
              var x = n, R = m;
              try {
                R();
              } catch (H) {
                He(
                  r,
                  x,
                  H
                );
              }
            }
          }
          i = i.next;
        } while (i !== o);
      }
    } catch (H) {
      He(t, t.return, H);
    }
  }
  function vm(e) {
    var t = e.updateQueue;
    if (t !== null) {
      var n = e.stateNode;
      try {
        rp(t, n);
      } catch (i) {
        He(e, e.return, i);
      }
    }
  }
  function ym(e, t, n) {
    n.props = ri(
      e.type,
      e.memoizedProps
    ), n.state = e.memoizedState;
    try {
      n.componentWillUnmount();
    } catch (i) {
      He(e, t, i);
    }
  }
  function Cn(e, t) {
    try {
      var n = e.ref;
      if (n !== null) {
        switch (e.tag) {
          case 26:
          case 27:
          case 5:
            var i = e.stateNode;
            break;
          case 30:
            var r = e.stateNode, o = Bn(e.memoizedProps, r);
            (r.ref === null || r.ref.name !== o) && (r.ref = zh(o)), i = r.ref;
            break;
          case 7:
            if (e.stateNode === null) {
              var d = new Xt(e);
              v(
                e.child,
                !1,
                iS,
                d,
                void 0,
                void 0
              ), e.stateNode = d;
            }
            i = e.stateNode;
            break;
          default:
            i = e.stateNode;
        }
        typeof n == "function" ? e.refCleanup = n(i) : n.current = i;
      }
    } catch (m) {
      He(e, t, m);
    }
  }
  function vt(e, t) {
    var n = e.ref, i = e.refCleanup;
    if (n !== null)
      if (typeof i == "function")
        try {
          i();
        } catch (r) {
          He(e, t, r);
        } finally {
          e.refCleanup = null, e = e.alternate, e != null && (e.refCleanup = null);
        }
      else if (typeof n == "function")
        try {
          n(null);
        } catch (r) {
          He(e, t, r);
        }
      else n.current = null;
  }
  function bo(e, t) {
    if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && e.alternate === null && t !== null)
      for (var n = 0; n < t.length; n++)
        Mh(
          e.stateNode,
          t[n]
        );
  }
  function bm(e) {
    for (var t = e.return; t !== null && (nc(t) && Mh(e.stateNode, t.stateNode), !tc(t)); )
      t = t.return;
  }
  function Ql(e) {
    for (var t = e.return; t !== null && (nc(t) && lS(e.stateNode, t.stateNode), !tc(t)); )
      t = t.return;
  }
  function tc(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 27;
  }
  function nc(e) {
    return e && e.tag === 7 && e.stateNode !== null;
  }
  function ac(e) {
    var t = e.type, n = e.memoizedProps, i = e.stateNode;
    try {
      e: switch (t) {
        case "button":
        case "input":
        case "select":
        case "textarea":
          n.autoFocus && i.focus();
          break e;
        case "img":
          n.src ? i.src = n.src : n.srcSet && (i.srcset = n.srcSet);
      }
    } catch (r) {
      He(e, e.return, r);
    }
  }
  function ic(e, t, n) {
    try {
      var i = e.stateNode;
      qx(i, e.type, n, t), i[Ot] = t;
    } catch (r) {
      He(e, e.return, r);
    }
  }
  function xm(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 26 || e.tag === 27 && Oa(e.type) || e.tag === 4;
  }
  function lc(e) {
    e: for (; ; ) {
      for (; e.sibling === null; ) {
        if (e.return === null || xm(e.return)) return null;
        e = e.return;
      }
      for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18; ) {
        if (e.tag === 27 && Oa(e.type) || e.flags & 2 || e.child === null || e.tag === 4) continue e;
        e.child.return = e, e = e.child;
      }
      if (!(e.flags & 2)) return e.stateNode;
    }
  }
  function rc(e, t, n, i) {
    var r = e.tag;
    if (r === 5 || r === 6)
      r = e.stateNode, t ? (n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n).insertBefore(r, t) : (t = n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n, t.appendChild(r), n = n._reactRootContainer, n != null || t.onclick !== null || (t.onclick = xn)), bo(e, i), Me = !0;
    else if (r !== 4 && (r === 27 && (bo(e, i), i = null, Oa(e.type) && (n = e.stateNode, t = null)), e = e.child, e !== null))
      for (rc(
        e,
        t,
        n,
        i
      ), e = e.sibling; e !== null; )
        rc(
          e,
          t,
          n,
          i
        ), e = e.sibling;
  }
  function xo(e, t, n, i) {
    var r = e.tag;
    if (r === 5 || r === 6)
      r = e.stateNode, t ? n.insertBefore(r, t) : n.appendChild(r), bo(e, i), Me = !0;
    else if (r !== 4 && (r === 27 && (bo(e, i), i = null, Oa(e.type) && (n = e.stateNode)), e = e.child, e !== null))
      for (xo(
        e,
        t,
        n,
        i
      ), e = e.sibling; e !== null; )
        xo(
          e,
          t,
          n,
          i
        ), e = e.sibling;
  }
  function Sm(e) {
    var t = e.stateNode, n = e.memoizedProps;
    try {
      for (var i = e.type, r = t.attributes; r.length; )
        t.removeAttributeNode(r[0]);
      yt(t, i, n), t[gt] = e, t[Ot] = n;
    } catch (o) {
      He(e, e.return, o);
    }
  }
  var So = !1, kt = null;
  function _m(e) {
    (e.tag === 30 || (e.subtreeFlags & 33554432) !== 0) && (So = !0);
  }
  var En = null;
  function Cm() {
    var e = En;
    return En = null, e;
  }
  var Mt = 0;
  function Gi(e, t, n, i, r) {
    return Mt = 0, Em(
      e.child,
      t,
      n,
      i,
      r
    );
  }
  function Em(e, t, n, i, r) {
    for (var o = !1; e !== null; ) {
      if (e.tag === 5) {
        var d = e.stateNode;
        if (i !== null) {
          var m = kc(d);
          i.push(m), m.view && (o = !0);
        } else
          o || kc(d).view && (o = !0);
        So = !0, Ch(
          d,
          Mt === 0 ? t : t + "_" + Mt,
          n
        ), Mt++;
      } else (e.tag !== 22 || e.memoizedState === null) && (e.tag === 30 && r || Em(
        e.child,
        t,
        n,
        i,
        r
      ) && (o = !0));
      e = e.sibling;
    }
    return o;
  }
  function zn(e, t) {
    for (; e !== null; )
      e.tag === 5 ? Eh(e.stateNode, e.memoizedProps) : (e.tag !== 22 || e.memoizedState === null) && (e.tag === 30 && t || zn(
        e.child,
        t
      )), e = e.sibling;
  }
  function _o(e) {
    if ((e.subtreeFlags & 18874368) !== 0)
      for (e = e.child; e !== null; ) {
        if ((e.tag !== 22 || e.memoizedState === null) && (_o(e), e.tag === 30 && (e.flags & 18874368) !== 0 && e.stateNode.paired)) {
          var t = e.memoizedProps;
          if (t.name == null || t.name === "auto")
            throw Error(s(544));
          var n = t.name;
          t = Vn(t.default, t.share), t !== "none" && (Gi(
            e,
            n,
            t,
            null,
            !1
          ) || zn(e.child, !1));
        }
        e = e.sibling;
      }
  }
  function oc(e, t) {
    if (e.tag === 30) {
      var n = e.stateNode, i = e.memoizedProps, r = Bn(i, n), o = Vn(
        i.default,
        n.paired ? i.share : i.enter
      );
      o !== "none" ? Gi(e, r, o, null, !1) ? (_o(e), n.paired || t || $i(e, i.onEnter)) : zn(e.child, !1) : _o(e);
    } else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        oc(e, t), e = e.sibling;
    else _o(e);
  }
  function uc(e) {
    if (kt !== null && kt.size !== 0) {
      var t = kt;
      if ((e.subtreeFlags & 18874368) !== 0)
        for (e = e.child; e !== null; ) {
          if (e.tag !== 22 || e.memoizedState === null) {
            if (e.tag === 30 && (e.flags & 18874368) !== 0) {
              var n = e.memoizedProps, i = n.name;
              if (i != null && i !== "auto") {
                var r = t.get(i);
                if (r !== void 0) {
                  var o = Vn(
                    n.default,
                    n.share
                  );
                  if (o !== "none" && (Gi(
                    e,
                    i,
                    o,
                    null,
                    !1
                  ) ? (o = e.stateNode, r.paired = o, o.paired = r, $i(e, n.onShare)) : zn(e.child, !1)), t.delete(i), t.size === 0) break;
                }
              }
            }
            uc(e);
          }
          e = e.sibling;
        }
    }
  }
  function sc(e) {
    if (e.tag === 30) {
      var t = e.memoizedProps, n = Bn(t, e.stateNode), i = kt !== null ? kt.get(n) : void 0, r = Vn(
        t.default,
        i !== void 0 ? t.share : t.exit
      );
      r !== "none" && (Gi(e, n, r, null, !1) ? i !== void 0 ? (r = e.stateNode, i.paired = r, r.paired = i, kt.delete(n), $i(e, t.onShare)) : $i(e, t.onExit) : zn(e.child, !1)), kt !== null && uc(e);
    } else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        sc(e), e = e.sibling;
    else
      kt !== null && uc(e);
  }
  function zm(e) {
    for (e = e.child; e !== null; ) {
      if (e.tag === 30) {
        var t = e.memoizedProps, n = Bn(t, e.stateNode);
        t = Vn(t.default, t.update), e.flags &= -5, t !== "none" && Gi(
          e,
          n,
          t,
          e.memoizedState = [],
          !1
        );
      } else
        (e.subtreeFlags & 33554432) !== 0 && zm(e);
      e = e.sibling;
    }
  }
  function cc(e) {
    if ((e.subtreeFlags & 18874368) !== 0)
      for (e = e.child; e !== null; ) {
        if (e.tag !== 22 || e.memoizedState === null) {
          if (e.tag === 30 && (e.flags & 18874368) !== 0) {
            var t = e.stateNode;
            t.paired !== null && (t.paired = null, zn(e.child, !1));
          }
          cc(e);
        }
        e = e.sibling;
      }
  }
  function Co(e) {
    if (e.tag === 30)
      e.stateNode.paired = null, zn(e.child, !1), cc(e);
    else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        Co(e), e = e.sibling;
    else cc(e);
  }
  function wm(e) {
    for (e = e.child; e !== null; )
      e.tag === 30 ? zn(e.child, !1) : (e.subtreeFlags & 33554432) !== 0 && wm(e), e = e.sibling;
  }
  function dc(e, t, n, i, r, o, d) {
    for (var m = !1; t !== null; ) {
      if (t.tag === 5) {
        var x = t.stateNode;
        if (o !== null && Mt < o.length) {
          var R = o[Mt], H = kc(x);
          (R.view || H.view) && (m = !0);
          var V;
          if (V = (e.flags & 4) === 0)
            if (H.clip) V = !0;
            else {
              V = R.rect;
              var w = H.rect;
              V = V.y !== w.y || V.x !== w.x || V.height !== w.height || V.width !== w.width;
            }
          V && (e.flags |= 4), H.abs ? H = !R.abs : (R = R.rect, H = H.rect, H = R.height !== H.height || R.width !== H.width), H && (e.flags |= 32);
        } else e.flags |= 32;
        (e.flags & 4) !== 0 && Ch(
          x,
          Mt === 0 ? n : n + "_" + Mt,
          r
        ), m && (e.flags & 4) !== 0 || (En === null && (En = []), En.push(
          x,
          Mt === 0 ? i : i + "_" + Mt,
          t.memoizedProps
        )), Mt++;
      } else (t.tag !== 22 || t.memoizedState === null) && (t.tag === 30 && d ? e.flags |= t.flags & 32 : dc(
        e,
        t.child,
        n,
        i,
        r,
        o,
        d
      ) && (m = !0));
      t = t.sibling;
    }
    return m;
  }
  function Tm(e, t) {
    for (e = e.child; e !== null; ) {
      if (e.tag === 30) {
        var n = e.memoizedProps, i = e.stateNode, r = Bn(n, i), o = Vn(n.default, n.update), d;
        d = e.memoizedState, e.memoizedState = null, i = e;
        var m = e.child;
        Mt = 0, r = dc(
          i,
          m,
          r,
          r,
          o,
          d,
          !1
        ), (e.flags & 4) !== 0 && r && $i(e, n.onUpdate);
      } else
        (e.subtreeFlags & 33554432) !== 0 && Tm(e);
      e = e.sibling;
    }
  }
  var st = !1, Ne = !1, wn = !1, fc = !1, Rm = typeof WeakSet == "function" ? WeakSet : Set, ct = null, Tn = !1, $l = !1, Eo = !1, gc = !1;
  function mx(e, t, n) {
    if (e = e.containerInfo, Bc = ll, e = Ag(e), Wu(e)) {
      if ("selectionStart" in e)
        var i = {
          start: e.selectionStart,
          end: e.selectionEnd
        };
      else
        e: {
          i = (i = e.ownerDocument) && i.defaultView || window;
          var r = i.getSelection && i.getSelection();
          if (r && r.rangeCount !== 0) {
            i = r.anchorNode;
            var o = r.anchorOffset, d = r.focusNode;
            r = r.focusOffset;
            try {
              i.nodeType, d.nodeType;
            } catch {
              i = null;
              break e;
            }
            var m = 0, x = -1, R = -1, H = 0, V = 0, w = e, A = null;
            t: for (; ; ) {
              for (var P; w !== i || o !== 0 && w.nodeType !== 3 || (x = m + o), w !== d || r !== 0 && w.nodeType !== 3 || (R = m + r), w.nodeType === 3 && (m += w.nodeValue.length), (P = w.firstChild) !== null; )
                A = w, w = P;
              for (; ; ) {
                if (w === e) break t;
                if (A === i && ++H === o && (x = m), A === d && ++V === r && (R = m), (P = w.nextSibling) !== null) break;
                w = A, A = w.parentNode;
              }
              w = P;
            }
            i = x === -1 || R === -1 ? null : { start: x, end: R };
          } else i = null;
        }
      i = i || { start: 0, end: 0 };
    } else i = null;
    for (Vc = { focusedElem: e, selectionRange: i }, ll = !1, n = (n & 335544064) === n, ct = t, t = n ? 9270 : 1024; ct !== null; ) {
      if (e = ct, n && (i = e.deletions, i !== null))
        for (o = 0; o < i.length; o++)
          n && sc(i[o]);
      if (e.alternate === null && (e.flags & 2) !== 0)
        n && _m(e), zo(n);
      else {
        if (e.tag === 22) {
          if (i = e.alternate, e.memoizedState !== null) {
            i !== null && i.memoizedState === null && n && sc(i), zo(n);
            continue;
          } else if (i !== null && i.memoizedState !== null) {
            n && _m(e), zo(n);
            continue;
          }
        }
        i = e.child, (e.subtreeFlags & t) !== 0 && i !== null ? (i.return = e, ct = i) : (n && zm(e), zo(n));
      }
    }
    kt = null;
  }
  function zo(e) {
    for (; ct !== null; ) {
      var t = ct, n = e, i = t.alternate, r = t.flags;
      switch (t.tag) {
        case 0:
        case 11:
        case 15:
          break;
        case 1:
          if ((r & 1024) !== 0 && i !== null) {
            n = void 0, r = i.memoizedProps, i = i.memoizedState;
            var o = t.stateNode;
            try {
              var d = ri(
                t.type,
                r
              );
              n = o.getSnapshotBeforeUpdate(
                d,
                i
              ), o.__reactInternalSnapshotBeforeUpdate = n;
            } catch (m) {
              He(t, t.return, m);
            }
          }
          break;
        case 3:
          if ((r & 1024) !== 0) {
            if (i = t.stateNode.containerInfo, n = i.nodeType, n === 9)
              Fc(i);
            else if (n === 1)
              switch (i.nodeName) {
                case "HEAD":
                case "HTML":
                case "BODY":
                  Fc(i);
                  break;
                default:
                  i.textContent = "";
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
          n && i !== null && (n = Bn(
            i.memoizedProps,
            i.stateNode
          ), r = t.memoizedProps, r = Vn(r.default, r.update), r !== "none" && Gi(
            i,
            n,
            r,
            i.memoizedState = [],
            !0
          ));
          break;
        default:
          if ((r & 1024) !== 0) throw Error(s(163));
      }
      if (i = t.sibling, i !== null) {
        i.return = t.return, ct = i;
        break;
      }
      ct = t.return;
    }
  }
  function Om(e, t, n) {
    var i = n.flags;
    switch (n.tag) {
      case 0:
      case 11:
      case 15:
        Rn(e, n), i & 4 && Xl(5, n);
        break;
      case 1:
        if (Rn(e, n), i & 4)
          if (e = n.stateNode, t === null)
            try {
              e.componentDidMount();
            } catch (d) {
              He(n, n.return, d);
            }
          else {
            var r = ri(
              n.type,
              t.memoizedProps
            );
            t = t.memoizedState;
            try {
              e.componentDidUpdate(
                r,
                t,
                e.__reactInternalSnapshotBeforeUpdate
              );
            } catch (d) {
              He(
                n,
                n.return,
                d
              );
            }
          }
        i & 64 && vm(n), i & 512 && Cn(n, n.return);
        break;
      case 3:
        if (Rn(e, n), i & 64 && (e = n.updateQueue, e !== null)) {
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
            rp(e, t);
          } catch (d) {
            He(n, n.return, d);
          }
        }
        break;
      case 27:
        t === null && i & 4 && Sm(n);
      case 26:
      case 5:
        Rn(e, n), t === null && i & 4 && ac(n), i & 512 && Cn(n, n.return);
        break;
      case 12:
        Rn(e, n);
        break;
      case 31:
        Rn(e, n), i & 4 && Nm(e, n);
        break;
      case 13:
        Rn(e, n), i & 4 && jm(e, n), i & 64 && (e = n.memoizedState, e !== null && (e = e.dehydrated, e !== null && (n = Tx.bind(
          null,
          n
        ), uS(e, n))));
        break;
      case 22:
        if (i = n.memoizedState !== null || st, !i) {
          var o = t !== null && t.memoizedState !== null || Ne;
          t = st, r = Ne, st = i, (Ne = o) && !r ? (i = 2, (n.subtreeFlags & 8772) !== 0 && (i |= 1), gn(
            e,
            n,
            i
          )) : Rn(e, n), st = t, Ne = r;
        }
        break;
      case 30:
        Rn(e, n), i & 512 && Cn(n, n.return);
        break;
      case 7:
        i & 512 && Cn(n, n.return);
      default:
        Rn(e, n);
    }
  }
  function pc(e, t) {
    for (e = e.child; e !== null; )
      Dm(e, t), e = e.sibling;
  }
  function Dm(e, t) {
    switch (e.tag) {
      case 5:
      case 26:
        try {
          var n = e.stateNode;
          if (t) {
            var i = n.style;
            typeof i.setProperty == "function" ? i.setProperty("display", "none", "important") : i.display = "none";
          } else {
            var r = e.stateNode, o = e.memoizedProps.style, d = o != null && o.hasOwnProperty("display") ? o.display : null;
            r.style.display = d == null || typeof d == "boolean" ? "" : ("" + d).trim();
          }
        } catch (x) {
          He(e, e.return, x);
        }
        mc(e, t);
        break;
      case 6:
        try {
          e.stateNode.nodeValue = t ? "" : e.memoizedProps, Me = !0;
        } catch (x) {
          He(e, e.return, x);
        }
        break;
      case 18:
        try {
          var m = e.stateNode;
          t ? _h(m, !0) : _h(e.stateNode, !1);
        } catch (x) {
          He(e, e.return, x);
        }
        break;
      case 22:
      case 23:
        e.memoizedState === null && pc(e, t);
        break;
      default:
        pc(e, t);
    }
  }
  function mc(e, t) {
    if (e.subtreeFlags & 67108864)
      for (e = e.child; e !== null; ) {
        e: {
          var n = e, i = t;
          switch (n.tag) {
            case 4:
              Dm(n, i);
              break e;
            case 22:
              n.memoizedState === null && mc(n, i);
              break e;
            default:
              mc(n, i);
          }
        }
        e = e.sibling;
      }
  }
  function Mm(e) {
    var t = e.alternate;
    t !== null && (e.alternate = null, Mm(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && Or(t)), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
  }
  var Ie = null, At = !1;
  function dn(e, t, n) {
    for (n = n.child; n !== null; )
      Am(e, t, n), n = n.sibling;
  }
  function Am(e, t, n) {
    if (Bt && typeof Bt.onCommitFiberUnmount == "function")
      try {
        Bt.onCommitFiberUnmount(yl, n);
      } catch {
      }
    switch (n.tag) {
      case 26:
        Ne || vt(n, t), dn(
          e,
          t,
          n
        ), n.memoizedState ? n.memoizedState.count-- : n.stateNode && !Ne && (n = n.stateNode, n.parentNode.removeChild(n));
        break;
      case 27:
        Ne || vt(n, t), Ql(n);
        var i = Ie, r = At;
        Oa(n.type) && (Ie = n.stateNode, At = !1), dn(
          e,
          t,
          n
        ), Uh(
          n.stateNode,
          n.type,
          n.memoizedProps
        ), Ie = i, At = r;
        break;
      case 5:
        Ne || vt(n, t), Ql(n);
      case 6:
        if (n.tag === 6 && Ql(n), i = Ie, r = At, Ie = null, dn(
          e,
          t,
          n
        ), Ie = i, At = r, Ie !== null)
          if (At)
            try {
              (Ie.nodeType === 9 ? Ie.body : Ie.nodeName === "HTML" ? Ie.ownerDocument.body : Ie).removeChild(n.stateNode), Me = !0;
            } catch (o) {
              He(
                n,
                t,
                o
              );
            }
          else
            try {
              Ie.removeChild(n.stateNode), Me = !0;
            } catch (o) {
              He(
                n,
                t,
                o
              );
            }
        break;
      case 18:
        Ie !== null && (At ? (e = Ie, Sh(
          e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e,
          n.stateNode
        ), rl(e)) : Sh(Ie, n.stateNode));
        break;
      case 4:
        i = Ie, r = At, Ie = n.stateNode.containerInfo, At = !0, dn(
          e,
          t,
          n
        ), Ie = i, At = r;
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        _a(2, n, t), Ne || _a(4, n, t), dn(
          e,
          t,
          n
        );
        break;
      case 1:
        Ne || (vt(n, t), i = n.stateNode, typeof i.componentWillUnmount == "function" && ym(
          n,
          t,
          i
        )), dn(
          e,
          t,
          n
        );
        break;
      case 21:
        dn(
          e,
          t,
          n
        );
        break;
      case 22:
        Ne = (i = Ne) || n.memoizedState !== null, dn(
          e,
          t,
          n
        ), Ne = i;
        break;
      case 30:
        vt(n, t), dn(
          e,
          t,
          n
        );
        break;
      case 7:
        Ne || vt(n, t), dn(
          e,
          t,
          n
        );
        break;
      default:
        dn(
          e,
          t,
          n
        );
    }
  }
  function Nm(e, t) {
    if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null))) {
      e = e.dehydrated;
      try {
        rl(e);
      } catch (n) {
        He(t, t.return, n);
      }
    }
  }
  function jm(e, t) {
    if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null && (e = e.dehydrated, e !== null))))
      try {
        rl(e);
      } catch (n) {
        He(t, t.return, n);
      }
  }
  function hx(e) {
    switch (e.tag) {
      case 31:
      case 13:
      case 19:
        var t = e.stateNode;
        return t === null && (t = e.stateNode = new Rm()), t;
      case 22:
        return e = e.stateNode, t = e._retryCache, t === null && (t = e._retryCache = new Rm()), t;
      default:
        throw Error(s(435, e.tag));
    }
  }
  function wo(e, t) {
    var n = hx(e);
    t.forEach(function(i) {
      if (!n.has(i)) {
        n.add(i);
        var r = Rx.bind(null, e, i);
        i.then(r, r);
      }
    });
  }
  function zt(e, t, n) {
    var i = t.deletions;
    if (i !== null)
      for (var r = 0; r < i.length; r++) {
        var o = i[r], d = e, m = t, x = m;
        e: for (; x !== null; ) {
          switch (x.tag) {
            case 27:
              if (Oa(x.type)) {
                Ie = x.stateNode, At = !1;
                break e;
              }
              break;
            case 5:
              Ie = x.stateNode, At = !1;
              break e;
            case 3:
            case 4:
              Ie = x.stateNode.containerInfo, At = !0;
              break e;
          }
          x = x.return;
        }
        if (Ie === null) throw Error(s(160));
        Am(d, m, o), Ie = null, At = !1, d = o.alternate, d !== null && (d.return = null), o.return = null;
      }
    if (t.subtreeFlags & 13886)
      for (t = t.child; t !== null; )
        Hm(t, e, n), t = t.sibling;
  }
  var fn = null;
  function Hm(e, t, n) {
    var i = e.alternate, r = e.flags;
    switch (e.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        if (r & 4 && (i = e.updateQueue, i = i !== null ? i.events : null, i !== null))
          for (var o = 0; o < i.length; o++) {
            var d = i[o];
            d.ref.impl = d.nextImpl;
          }
        zt(t, e, n), wt(e), r & 4 && (_a(3, e, e.return), Xl(3, e), _a(5, e, e.return));
        break;
      case 1:
        zt(t, e, n), wt(e), r & 512 && (Ne || i === null || vt(i, i.return)), r & 64 && st && (e = e.updateQueue, e !== null && (t = e.callbacks, t !== null && (n = e.shared.hiddenCallbacks, e.shared.hiddenCallbacks = n === null ? t : n.concat(t))));
        break;
      case 26:
        if (o = fn, zt(t, e, n), wt(e), r & 512 && (Ne || i === null || vt(i, i.return)), r & 4)
          if (r = i !== null ? i.memoizedState : null, n = e.memoizedState, i === null)
            if (n === null)
              if (e.stateNode === null)
                if (st)
                  e.stateNode = yh(
                    e.type,
                    e.memoizedProps,
                    t.containerInfo,
                    e
                  );
                else {
                  e: {
                    t = e.type, n = e.memoizedProps, r = o.ownerDocument || o;
                    t: switch (t) {
                      case "title":
                        i = r.getElementsByTagName("title")[0], (!i || i[Sl] || i[gt] || i.namespaceURI === "http://www.w3.org/2000/svg" || i.hasAttribute("itemprop")) && (i = r.createElement(t), r.head.insertBefore(
                          i,
                          r.querySelector("head > title")
                        )), yt(i, t, n), i[gt] = e, ot(i), t = i;
                        break e;
                      case "link":
                        if (o = Ih(
                          "link",
                          "href",
                          r
                        ).get(t + (n.href || ""))) {
                          for (d = 0; d < o.length; d++)
                            if (i = o[d], i.getAttribute("href") === (n.href == null || n.href === "" ? null : n.href) && i.getAttribute("rel") === (n.rel == null ? null : n.rel) && i.getAttribute("title") === (n.title == null ? null : n.title) && i.getAttribute("crossorigin") === (n.crossOrigin == null ? null : n.crossOrigin)) {
                              o.splice(d, 1);
                              break t;
                            }
                        }
                        i = r.createElement(t), yt(i, t, n), r.head.appendChild(i);
                        break;
                      case "meta":
                        if (o = Ih(
                          "meta",
                          "content",
                          r
                        ).get(t + (n.content || ""))) {
                          for (d = 0; d < o.length; d++)
                            if (i = o[d], i.getAttribute("content") === (n.content == null ? null : "" + n.content) && i.getAttribute("name") === (n.name == null ? null : n.name) && i.getAttribute("property") === (n.property == null ? null : n.property) && i.getAttribute("http-equiv") === (n.httpEquiv == null ? null : n.httpEquiv) && i.getAttribute("charset") === (n.charSet == null ? null : n.charSet)) {
                              o.splice(d, 1);
                              break t;
                            }
                        }
                        i = r.createElement(t), yt(i, t, n), r.head.appendChild(i);
                        break;
                      default:
                        throw Error(s(468, t));
                    }
                    i[gt] = e, ot(i), t = i;
                  }
                  e.stateNode = t;
                }
              else
                st || Wc(o, e.type, e.stateNode);
            else
              e.stateNode = Gh(
                o,
                n,
                e.memoizedProps
              );
          else
            r !== n ? (r === null ? (t = i.stateNode, t === null || Ne || t.parentNode.removeChild(t)) : r.count--, n === null ? st || Wc(o, e.type, e.stateNode) : Gh(o, n, e.memoizedProps)) : n === null && e.stateNode !== null && ic(
              e,
              e.memoizedProps,
              i.memoizedProps
            );
        break;
      case 27:
        zt(t, e, n), wt(e), r & 512 && (Ne || i === null || vt(i, i.return)), i !== null && r & 4 && ic(
          e,
          e.memoizedProps,
          i.memoizedProps
        );
        break;
      case 5:
        if (o = wn, wn = !1, zt(t, e, n), wn = o, wt(e), r & 512 && (Ne || i === null || vt(i, i.return)), e.flags & 32) {
          t = e.stateNode;
          try {
            Ci(t, ""), Me = !0;
          } catch (H) {
            He(e, e.return, H);
          }
        }
        r & 4 && e.stateNode != null && (t = e.memoizedProps, ic(
          e,
          t,
          i !== null ? i.memoizedProps : t
        )), r & 1024 && (fc = !0);
        break;
      case 6:
        if (zt(t, e, n), wt(e), r & 4) {
          if (e.stateNode === null)
            throw Error(s(162));
          t = e.memoizedProps, n = e.stateNode;
          try {
            n.nodeValue = t, Me = !0;
          } catch (H) {
            He(e, e.return, H);
          }
        }
        break;
      case 3:
        if (Me = !1, Go = null, o = fn, fn = ir(t.containerInfo), zt(t, e, n), fn = o, wt(e), r & 4 && i !== null && i.memoizedState.isDehydrated)
          try {
            rl(t.containerInfo);
          } catch (H) {
            He(e, e.return, H);
          }
        fc && (fc = !1, Um(e)), Me = !1;
        break;
      case 4:
        r = wn, wn = st, i = ng(), o = fn, fn = ir(
          e.stateNode.containerInfo
        ), zt(t, e, n), wt(e), fn = o, Me && $l && (Eo = !0), Me = i, wn = r;
        break;
      case 12:
        zt(t, e, n), wt(e);
        break;
      case 31:
        zt(t, e, n), wt(e), r & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, wo(e, t)));
        break;
      case 13:
        zt(t, e, n), wt(e), e.child.flags & 8192 && e.memoizedState !== null != (i !== null && i.memoizedState !== null) && (Oo = Lt()), r & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, wo(e, t)));
        break;
      case 22:
        o = e.memoizedState !== null, d = i !== null && i.memoizedState !== null;
        var m = st, x = Ne, R = wn;
        st = m || o, wn = R || o, Ne = x || d, zt(t, e, n), Ne = x, wn = R, st = m, wt(e), r & 8192 && (t = e.stateNode, t._visibility = o ? t._visibility & -2 : t._visibility | 1, !o || i === null || d || st || Ne || (t = d || Ne, n = st, i = Ne, st = o || st, Ne = t, Ca(e, 2), st = n, Ne = i), !o && wn || pc(e, o)), r & 4 && (t = e.updateQueue, t !== null && (n = t.retryQueue, n !== null && (t.retryQueue = null, wo(e, n))));
        break;
      case 19:
        zt(t, e, n), wt(e), r & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, wo(e, t)));
        break;
      case 30:
        r & 512 && (Ne || i === null || vt(i, i.return)), r = ng(), o = $l, d = (n & 335544064) === n, m = e.memoizedProps, $l = d && Vn(
          m.default,
          m.update
        ) !== "none", zt(t, e, n), wt(e), d && i !== null && Me && (e.flags |= 4), $l = o, Me = r;
        break;
      case 21:
        break;
      case 7:
        r & 512 && (Ne || i === null || vt(i, i.return)), i && i.stateNode !== null && (i.stateNode._fragmentFiber = e);
      default:
        zt(t, e, n), wt(e);
    }
  }
  function wt(e) {
    var t = e.flags;
    if (t & 2) {
      try {
        for (var n, i = e.return; i !== null; ) {
          if (xm(i)) {
            n = i;
            break;
          }
          i = i.return;
        }
        i = null;
        for (var r = e.return; r !== null; ) {
          if (nc(r)) {
            var o = r.stateNode;
            i === null ? i = [o] : i.push(o);
          }
          if (tc(r)) break;
          r = r.return;
        }
        var d = i;
        if (n == null) throw Error(s(160));
        switch (n.tag) {
          case 27:
            var m = n.stateNode, x = lc(e);
            xo(
              e,
              x,
              m,
              d
            );
            break;
          case 5:
            var R = n.stateNode;
            n.flags & 32 && (Ci(R, ""), n.flags &= -33);
            var H = lc(e);
            xo(
              e,
              H,
              R,
              d
            );
            break;
          case 3:
          case 4:
            var V = n.stateNode.containerInfo, w = lc(e);
            rc(
              e,
              w,
              V,
              d
            );
            break;
          default:
            throw Error(s(161));
        }
      } catch (A) {
        He(e, e.return, A);
      }
      e.flags &= -3;
    }
    t & 4096 && (e.flags &= -4097);
  }
  function Um(e) {
    if (e.subtreeFlags & 1024)
      for (e = e.child; e !== null; ) {
        var t = e;
        Um(t), t.tag === 5 && t.flags & 1024 && (t = t.stateNode, ll = !0, t.reset(), ll = !1), e = e.sibling;
      }
  }
  function Ii(e, t) {
    if (t.subtreeFlags & 9270)
      for (t = t.child; t !== null; )
        Lm(t, e), t = t.sibling;
    else Tm(t);
  }
  function Lm(e, t) {
    var n = e.alternate;
    if (n === null) oc(e, !1);
    else
      switch (e.tag) {
        case 3:
          if (gc = Tn = !1, Cm(), Ii(t, e), !Tn && !Eo) {
            if (e = En, e !== null)
              for (var i = 0; i < e.length; i += 3) {
                n = e[i];
                var r = e[i + 1];
                Eh(n, e[i + 2]), n = n.ownerDocument.documentElement, n !== null && n.animate(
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
            )), gc = !0;
          }
          En = null;
          break;
        case 5:
          Ii(t, e);
          break;
        case 4:
          i = Tn, Tn = !1, Ii(t, e), Tn && (Eo = !0), Tn = i;
          break;
        case 22:
          e.memoizedState === null && (n.memoizedState !== null ? oc(e, !1) : Ii(t, e));
          break;
        case 30:
          i = Tn, r = Cm(), Tn = !1, Ii(t, e), Tn && (e.flags |= 4);
          var o = e.memoizedProps, d = e.stateNode;
          t = Bn(o, d), d = Bn(n.memoizedProps, d);
          var m = Vn(o.default, o.update);
          m === "none" ? t = !1 : (o = n.memoizedState, n.memoizedState = null, n = e.child, Mt = 0, t = dc(
            e,
            n,
            t,
            d,
            m,
            o,
            !0
          ), Mt !== (o === null ? 0 : o.length) && (e.flags |= 32)), (e.flags & 4) !== 0 && t ? ($i(
            e,
            e.memoizedProps.onUpdate
          ), En = r) : r !== null && (r.push.apply(r, En), En = r), Tn = (e.flags & 32) !== 0 ? !0 : i;
          break;
        default:
          Ii(t, e);
      }
  }
  function Rn(e, t) {
    if (t.subtreeFlags & 8772)
      for (t = t.child; t !== null; )
        Om(e, t.alternate, t), t = t.sibling;
  }
  function Ca(e, t) {
    for (e = e.child; e !== null; ) {
      var n = e, i = t;
      switch (n.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          _a(4, n, n.return), Ca(
            n,
            i
          );
          break;
        case 1:
          vt(n, n.return);
          var r = n.stateNode;
          typeof r.componentWillUnmount == "function" && ym(
            n,
            n.return,
            r
          ), Ca(
            n,
            i
          );
          break;
        case 27:
          (i & 2) !== 0 && Uh(
            n.stateNode,
            n.type,
            n.memoizedProps
          );
        case 5:
          vt(n, n.return), n.tag !== 5 && n.tag !== 27 || Ql(n), Ca(
            n,
            i
          );
          break;
        case 6:
          Ql(n);
          break;
        case 26:
          vt(n, n.return), r = n.stateNode, n.memoizedState !== null || r === null || Ne || r.parentNode.removeChild(r), Ca(
            n,
            i
          );
          break;
        case 22:
          n.memoizedState === null && Ca(
            n,
            i
          );
          break;
        case 30:
          vt(n, n.return), Ca(
            n,
            i
          );
          break;
        case 7:
          vt(n, n.return);
        default:
          Ca(
            n,
            i
          );
      }
      e = e.sibling;
    }
  }
  function gn(e, t, n) {
    for (n = (t.subtreeFlags & 8772) !== 0 ? n : n & -2, t = t.child; t !== null; ) {
      var i = t.alternate, r = e, o = t, d = o.flags, m = (n & 1) !== 0;
      switch (o.tag) {
        case 0:
        case 11:
        case 15:
          gn(
            r,
            o,
            n
          ), Xl(4, o);
          break;
        case 1:
          if (gn(
            r,
            o,
            n
          ), i = o, r = i.stateNode, typeof r.componentDidMount == "function")
            try {
              r.componentDidMount();
            } catch (H) {
              He(i, i.return, H);
            }
          if (i = o, r = i.updateQueue, r !== null) {
            var x = i.stateNode;
            try {
              var R = r.shared.hiddenCallbacks;
              if (R !== null)
                for (r.shared.hiddenCallbacks = null, r = 0; r < R.length; r++)
                  lp(R[r], x);
            } catch (H) {
              He(i, i.return, H);
            }
          }
          m && d & 64 && vm(o), Cn(o, o.return);
          break;
        case 27:
          (n & 2) !== 0 && Sm(o);
        case 5:
          o.tag !== 5 && o.tag !== 27 || bm(o), gn(
            r,
            o,
            n
          ), m && i === null && d & 4 && ac(o), Cn(o, o.return);
          break;
        case 6:
          bm(o);
          break;
        case 26:
          x = o.stateNode, o.memoizedState !== null || x === null || st || Wc(
            ir(x.ownerDocument),
            o.type,
            x
          ), gn(
            r,
            o,
            n
          ), m && i === null && d & 4 && ac(o), Cn(o, o.return);
          break;
        case 12:
          gn(
            r,
            o,
            n
          );
          break;
        case 31:
          gn(
            r,
            o,
            n
          ), m && d & 4 && Nm(r, o);
          break;
        case 13:
          gn(
            r,
            o,
            n
          ), m && d & 4 && jm(r, o);
          break;
        case 22:
          o.memoizedState === null && gn(
            r,
            o,
            n
          ), Cn(o, o.return);
          break;
        case 30:
          gn(
            r,
            o,
            n
          ), Cn(o, o.return);
          break;
        case 7:
          Cn(o, o.return);
        default:
          gn(
            r,
            o,
            n
          );
      }
      t = t.sibling;
    }
  }
  function hc(e, t) {
    var n = null;
    e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), e = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (e = t.memoizedState.cachePool.pool), e !== n && (e != null && e.refCount++, n != null && jl(n));
  }
  function vc(e, t) {
    e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== e && (t.refCount++, e != null && jl(e));
  }
  function ln(e, t, n, i) {
    var r = (n & 335544064) === n;
    if (t.subtreeFlags & (r ? 10262 : 10256))
      for (t = t.child; t !== null; )
        Bm(
          e,
          t,
          n,
          i
        ), t = t.sibling;
    else r && wm(t);
  }
  function Bm(e, t, n, i) {
    var r = (n & 335544064) === n;
    r && t.alternate === null && t.return !== null && t.return.alternate !== null && Co(t);
    var o = t.flags;
    switch (t.tag) {
      case 0:
      case 11:
      case 15:
        ln(
          e,
          t,
          n,
          i
        ), o & 2048 && Xl(9, t);
        break;
      case 1:
        ln(
          e,
          t,
          n,
          i
        );
        break;
      case 3:
        ln(
          e,
          t,
          n,
          i
        ), r && gc && (e = e.containerInfo, e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, e.style.viewTransitionName === "root" && (e.style.viewTransitionName = ""), e = e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "none" && (e.style.viewTransitionName = "")), o & 2048 && (o = null, t.alternate !== null && (o = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== o && (t.refCount++, o != null && jl(o)));
        break;
      case 12:
        if (o & 2048) {
          ln(
            e,
            t,
            n,
            i
          ), o = t.stateNode;
          try {
            var d = t.memoizedProps, m = d.id, x = d.onPostCommit;
            typeof x == "function" && x(
              m,
              t.alternate === null ? "mount" : "update",
              o.passiveEffectDuration,
              -0
            );
          } catch (R) {
            He(t, t.return, R);
          }
        } else
          ln(
            e,
            t,
            n,
            i
          );
        break;
      case 31:
        ln(
          e,
          t,
          n,
          i
        );
        break;
      case 13:
        ln(
          e,
          t,
          n,
          i
        );
        break;
      case 23:
        break;
      case 22:
        d = t.stateNode, m = t.alternate, t.memoizedState !== null ? (r && m !== null && m.memoizedState === null && Co(m), d._visibility & 2 ? ln(
          e,
          t,
          n,
          i
        ) : Zl(
          e,
          t
        )) : (r && m !== null && m.memoizedState !== null && Co(t), d._visibility & 2 ? ln(
          e,
          t,
          n,
          i
        ) : (d._visibility |= 2, ki(
          e,
          t,
          n,
          i,
          (t.subtreeFlags & 10256) !== 0 || !1
        ))), o & 2048 && hc(m, t);
        break;
      case 24:
        ln(
          e,
          t,
          n,
          i
        ), o & 2048 && vc(t.alternate, t);
        break;
      case 30:
        r && (o = t.alternate, o !== null && (zn(o.child, !0), zn(t.child, !0))), ln(
          e,
          t,
          n,
          i
        );
        break;
      default:
        ln(
          e,
          t,
          n,
          i
        );
    }
  }
  function ki(e, t, n, i, r) {
    for (r = r && ((t.subtreeFlags & 10256) !== 0 || !1), t = t.child; t !== null; ) {
      var o = e, d = t, m = n, x = i, R = d.flags;
      switch (d.tag) {
        case 0:
        case 11:
        case 15:
          ki(
            o,
            d,
            m,
            x,
            r
          ), Xl(8, d);
          break;
        case 23:
          break;
        case 22:
          var H = d.stateNode;
          d.memoizedState !== null ? H._visibility & 2 ? ki(
            o,
            d,
            m,
            x,
            r
          ) : Zl(
            o,
            d
          ) : (H._visibility |= 2, ki(
            o,
            d,
            m,
            x,
            r
          )), r && R & 2048 && hc(
            d.alternate,
            d
          );
          break;
        case 24:
          ki(
            o,
            d,
            m,
            x,
            r
          ), r && R & 2048 && vc(d.alternate, d);
          break;
        default:
          ki(
            o,
            d,
            m,
            x,
            r
          );
      }
      t = t.sibling;
    }
  }
  function Zl(e, t) {
    if (t.subtreeFlags & 10256)
      for (t = t.child; t !== null; ) {
        var n = e, i = t, r = i.flags;
        switch (i.tag) {
          case 22:
            Zl(n, i), r & 2048 && hc(
              i.alternate,
              i
            );
            break;
          case 24:
            Zl(n, i), r & 2048 && vc(i.alternate, i);
            break;
          default:
            Zl(n, i);
        }
        t = t.sibling;
      }
  }
  var oi = 8192;
  function ui(e, t, n) {
    if (e.subtreeFlags & oi)
      for (e = e.child; e !== null; )
        Vm(
          e,
          t,
          n
        ), e = e.sibling;
  }
  function Vm(e, t, n) {
    switch (e.tag) {
      case 26:
        ui(
          e,
          t,
          n
        ), e.flags & oi && (e.memoizedState !== null ? _S(
          n,
          fn,
          e.memoizedState,
          e.memoizedProps
        ) : (e = e.stateNode, (t & 335544128) === t && Fh(n, e)));
        break;
      case 5:
        ui(
          e,
          t,
          n
        ), e.flags & oi && (e = e.stateNode, (t & 335544128) === t && Fh(n, e));
        break;
      case 3:
      case 4:
        var i = fn;
        fn = ir(e.stateNode.containerInfo), ui(
          e,
          t,
          n
        ), fn = i;
        break;
      case 22:
        e.memoizedState === null && (i = e.alternate, i !== null && i.memoizedState !== null ? (i = oi, oi = 16777216, ui(
          e,
          t,
          n
        ), oi = i) : ui(
          e,
          t,
          n
        ));
        break;
      case 30:
        if ((e.flags & oi) !== 0 && (i = e.memoizedProps.name, i != null && i !== "auto")) {
          var r = e.stateNode;
          r.paired = null, kt === null && (kt = /* @__PURE__ */ new Map()), kt.set(i, r);
        }
        ui(
          e,
          t,
          n
        );
        break;
      default:
        ui(
          e,
          t,
          n
        );
    }
  }
  function qm(e) {
    var t = e.alternate;
    if (t !== null && (e = t.child, e !== null)) {
      t.child = null;
      do
        t = e.sibling, e.sibling = null, e = t;
      while (e !== null);
    }
  }
  function Pl(e) {
    var t = e.deletions;
    if ((e.flags & 16) !== 0) {
      if (t !== null)
        for (var n = 0; n < t.length; n++) {
          var i = t[n];
          ct = i, Im(
            i,
            e
          );
        }
      qm(e);
    }
    if (e.subtreeFlags & 10256)
      for (e = e.child; e !== null; )
        Gm(e), e = e.sibling;
  }
  function Gm(e) {
    switch (e.tag) {
      case 0:
      case 11:
      case 15:
        Pl(e), e.flags & 2048 && _a(9, e, e.return);
        break;
      case 3:
        Pl(e);
        break;
      case 12:
        Pl(e);
        break;
      case 22:
        var t = e.stateNode;
        e.memoizedState !== null && t._visibility & 2 && (e.return === null || e.return.tag !== 13) ? (t._visibility &= -3, To(e)) : Pl(e);
        break;
      default:
        Pl(e);
    }
  }
  function To(e) {
    var t = e.deletions;
    if ((e.flags & 16) !== 0) {
      if (t !== null)
        for (var n = 0; n < t.length; n++) {
          var i = t[n];
          ct = i, Im(
            i,
            e
          );
        }
      qm(e);
    }
    for (e = e.child; e !== null; ) {
      switch (t = e, t.tag) {
        case 0:
        case 11:
        case 15:
          _a(8, t, t.return), To(t);
          break;
        case 22:
          n = t.stateNode, n._visibility & 2 && (n._visibility &= -3, To(t));
          break;
        default:
          To(t);
      }
      e = e.sibling;
    }
  }
  function Im(e, t) {
    for (; ct !== null; ) {
      var n = ct;
      switch (n.tag) {
        case 0:
        case 11:
        case 15:
          _a(8, n, t);
          break;
        case 23:
        case 22:
          if (n.memoizedState !== null && n.memoizedState.cachePool !== null) {
            var i = n.memoizedState.cachePool.pool;
            i != null && i.refCount++;
          }
          break;
        case 24:
          jl(n.memoizedState.cache);
      }
      if (i = n.child, i !== null) i.return = n, ct = i;
      else
        e: for (n = e; ct !== null; ) {
          i = ct;
          var r = i.sibling, o = i.return;
          if (Mm(i), i === n) {
            ct = null;
            break e;
          }
          if (r !== null) {
            r.return = o, ct = r;
            break e;
          }
          ct = o;
        }
    }
  }
  var vx = {
    getCacheForType: function(e) {
      var t = pt(We), n = t.data.get(e);
      return n === void 0 && (n = e(), t.data.set(e, n)), n;
    },
    cacheSignal: function() {
      return pt(We).controller.signal;
    }
  }, yx = typeof WeakMap == "function" ? WeakMap : Map, Ae = 0, Ve = null, Ee = null, Te = 0, je = 0, Kt = null, Ea = !1, Ki = !1, yc = !1, Qn = 0, Qe = 0, za = 0, si = 0, Ro = 0, Yt = 0, Yi = 0, Jl = null, Nt = null, bc = !1, Oo = 0, km = 0, Do = 1 / 0, Mo = null, wa = null, ke = 0, pn = null, ci = null, On = 0, xc = 0, Sc = null, Km = null, Fi = null, Xi = null, Qi = null, Wl = 0, Ao = null;
  function Ft() {
    return (Ae & 2) !== 0 && Te !== 0 ? Te & -Te : ee.T !== null ? Mc() : Xf();
  }
  function Ym() {
    if (Yt === 0)
      if ((Te & 536870912) === 0 || Se) {
        var e = zr;
        zr <<= 1, (zr & 3932160) === 0 && (zr = 262144), Yt = e;
      } else Yt = 536870912;
    return e = mt.current, e !== null && (e.flags |= 32), Yt;
  }
  function $i(e, t) {
    if (t != null) {
      var n = e.stateNode, i = n.ref;
      i === null && (i = n.ref = zh(
        Bn(e.memoizedProps, n)
      )), Xi === null && (Xi = []), Xi.push(t.bind(null, i));
    }
  }
  function jt(e, t, n) {
    (e === Ve && (je === 2 || je === 9) || e.cancelPendingCommit !== null) && (Zi(e, 0), Ta(
      e,
      Te,
      Yt,
      !1
    )), xl(e, n), ((Ae & 2) === 0 || e !== Ve) && (e === Ve && ((Ae & 2) === 0 && (si |= n), Qe === 4 && Ta(
      e,
      Te,
      Yt,
      !1
    )), Dn(e));
  }
  function Fm(e, t, n) {
    if ((Ae & 6) !== 0) throw Error(s(327));
    var i = !n && (t & 127) === 0 && (t & e.expiredLanes) === 0 || bl(e, t), r = i ? Sx(e, t) : Cc(e, t, !0), o = i;
    do {
      if (r === 0) {
        Ki && !i && Ta(e, t, 0, !1);
        break;
      } else {
        if (n = e.current.alternate, o && !bx(n)) {
          r = Cc(e, t, !1), o = !1;
          continue;
        }
        if (r === 2) {
          if (o = t, e.errorRecoveryDisabledLanes & o)
            var d = 0;
          else
            d = e.pendingLanes & -536870913, d = d !== 0 ? d : d & 536870912 ? 536870912 : 0;
          if (d !== 0) {
            t = d;
            e: {
              var m = e;
              r = Jl;
              var x = m.current.memoizedState.isDehydrated;
              if (x && (Zi(m, d).flags |= 256), d = Cc(
                m,
                d,
                !1
              ), d !== 2 && d !== 6) {
                if (yc && !x) {
                  m.errorRecoveryDisabledLanes |= o, si |= o, r = 4;
                  break e;
                }
                o = Nt, Nt = r, o !== null && (Nt === null ? Nt = o : Nt.push.apply(
                  Nt,
                  o
                ));
              }
              r = d;
            }
            if (o = !1, r !== 2) continue;
          }
        }
        if (r === 1) {
          Zi(e, 0), Ta(e, t, 0, !0);
          break;
        }
        e: {
          switch (i = e, o = r, o) {
            case 0:
            case 1:
              throw Error(s(345));
            case 4:
              if ((t & 4194048) !== t && (t & 62914560) !== t)
                break;
            case 6:
              Ta(
                i,
                t,
                Yt,
                !Ea
              );
              break e;
            case 2:
              Nt = null;
              break;
            case 3:
            case 5:
              break;
            default:
              throw Error(s(329));
          }
          if ((t & 62914560) === t && (r = Oo + 300 - Lt(), 10 < r)) {
            if (Ta(
              i,
              t,
              Yt,
              !Ea
            ), Tr(i, 0, !0) !== 0) break e;
            On = t, i.timeoutHandle = Ic(
              Xm.bind(
                null,
                i,
                n,
                Nt,
                Mo,
                bc,
                t,
                Yt,
                si,
                Yi,
                Ea,
                o,
                "Throttled",
                -0,
                0
              ),
              r
            );
            break e;
          }
          Xm(
            i,
            n,
            Nt,
            Mo,
            bc,
            t,
            Yt,
            si,
            Yi,
            Ea,
            o,
            null,
            -0,
            0
          );
        }
      }
      break;
    } while (!0);
    Dn(e);
  }
  function Xm(e, t, n, i, r, o, d, m, x, R, H, V, w, A) {
    e.timeoutHandle = -1;
    var P = t.subtreeFlags, te = (o & 335544064) === o;
    if (V = null, (te || P & 8192 || (P & 16785408) === 16785408) && (V = {
      stylesheets: null,
      count: 0,
      imgCount: 0,
      imgBytes: 0,
      suspenseyImages: [],
      waitingForImages: !0,
      waitingForViewTransition: !1,
      unsuspend: xn
    }, kt = null, Vm(
      t,
      o,
      V
    ), te && (P = V, te = e.containerInfo, te = (te.nodeType === 9 ? te : te.ownerDocument).__reactViewTransition, te != null && (P.count++, P.waitingForViewTransition = !0, P = or.bind(P), te.finished.then(P, P))), P = (o & 62914560) === o ? Oo - Lt() : (o & 4194048) === o ? km - Lt() : 0, P = CS(
      V,
      P
    ), P !== null)) {
      On = o, e.cancelPendingCommit = P(
        th.bind(
          null,
          e,
          t,
          o,
          n,
          i,
          r,
          d,
          m,
          x,
          R,
          H,
          V,
          null,
          w,
          A
        )
      ), Ta(e, o, d, !R);
      return;
    }
    th(
      e,
      t,
      o,
      n,
      i,
      r,
      d,
      m,
      x,
      R,
      H,
      V
    );
  }
  function bx(e) {
    for (var t = e; ; ) {
      var n = t.tag;
      if ((n === 0 || n === 11 || n === 15) && t.flags & 16384 && (n = t.updateQueue, n !== null && (n = n.stores, n !== null)))
        for (var i = 0; i < n.length; i++) {
          var r = n[i], o = r.getSnapshot;
          r = r.value;
          try {
            if (!Gt(o(), r)) return !1;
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
  function Ta(e, t, n, i) {
    t = If(e, t), t &= ~Ro, t &= ~si, e.suspendedLanes |= t, e.pingedLanes &= ~t, i && (e.warmLanes |= t), i = e.expirationTimes;
    for (var r = t; 0 < r; ) {
      var o = 31 - Vt(r), d = 1 << o;
      i[o] = -1, r &= ~d;
    }
    n !== 0 && Kf(e, n, t);
  }
  function No() {
    return (Ae & 6) === 0 ? (er(0), !1) : !0;
  }
  function _c() {
    if (Ee !== null) {
      if (je === 0)
        var e = Ee.return;
      else
        e = Ee, In = Pa = null, Ds(e), Ui = null, Ll = 0, e = Ee;
      for (; e !== null; )
        hm(e.alternate, e), e = e.return;
      Ee = null;
    }
  }
  function Zi(e, t) {
    var n = e.timeoutHandle;
    return n !== -1 && (e.timeoutHandle = -1, kx(n)), n = e.cancelPendingCommit, n !== null && (e.cancelPendingCommit = null, n()), On = 0, _c(), Ve = e, Ee = n = qn(e.current, null), Te = t, je = 0, Kt = null, Ea = !1, Ki = bl(e, t), yc = !1, Yi = Yt = Ro = si = za = Qe = 0, Nt = Jl = null, bc = !1, Qn = If(e, t), qr(), n;
  }
  function Qm(e, t) {
    he = null, ee.H = fo, t === Hi || t === Pr ? (t = tp(), je = 3) : t === vs ? (t = tp(), je = 4) : je = t === Ys ? 8 : t !== null && typeof t == "object" && typeof t.then == "function" ? 6 : 1, Kt = t, Ee === null && (Qe = 1, go(
      e,
      en(t, e.current)
    ));
  }
  function $m() {
    var e = mt.current;
    return e === null ? !0 : (Te & 4194048) === Te ? St === null : (Te & 62914560) === Te || (Te & 536870912) !== 0 ? e === St : !1;
  }
  function Zm() {
    var e = ee.H;
    return ee.H = fo, e === null ? fo : e;
  }
  function Pm() {
    var e = ee.A;
    return ee.A = vx, e;
  }
  function jo() {
    Qe = 4, Ea || (Te & 4194048) !== Te && mt.current !== null || (Ki = !0), (za & 134217727) === 0 && (si & 134217727) === 0 || Ve === null || Ta(
      Ve,
      Te,
      Yt,
      !1
    );
  }
  function Cc(e, t, n) {
    var i = Ae;
    Ae |= 2;
    var r = Zm(), o = Pm();
    (Ve !== e || Te !== t) && (Mo = null, Zi(e, t)), t = !1;
    var d = Qe;
    e: do
      try {
        if (je !== 0 && Ee !== null) {
          var m = Ee, x = Kt;
          switch (je) {
            case 8:
              _c(), d = 6;
              break e;
            case 3:
            case 2:
            case 9:
            case 6:
              mt.current === null && (t = !0);
              var R = je;
              if (je = 0, Kt = null, Pi(e, m, x, R), n && Ki) {
                d = 0;
                break e;
              }
              break;
            default:
              R = je, je = 0, Kt = null, Pi(e, m, x, R);
          }
        }
        xx(), d = Qe;
        break;
      } catch (H) {
        Qm(e, H);
      }
    while (!0);
    return t && e.shellSuspendCounter++, In = Pa = null, Ae = i, ee.H = r, ee.A = o, Ee === null && (Ve = null, Te = 0, qr()), d;
  }
  function xx() {
    for (; Ee !== null; ) Jm(Ee);
  }
  function Sx(e, t) {
    var n = Ae;
    Ae |= 2;
    var i = Zm(), r = Pm();
    Ve !== e || Te !== t ? (Mo = null, Do = Lt() + 500, Zi(e, t)) : Ki = bl(
      e,
      t
    );
    e: do
      try {
        if (je !== 0 && Ee !== null) {
          t = Ee;
          var o = Kt;
          t: switch (je) {
            case 1:
              je = 0, Kt = null, Pi(e, t, o, 1);
              break;
            case 2:
            case 9:
              if (Wg(o)) {
                je = 0, Kt = null, Wm(t);
                break;
              }
              t = function() {
                je !== 2 && je !== 9 || Ve !== e || (je = 7), Dn(e);
              }, o.then(t, t);
              break e;
            case 3:
              je = 7;
              break e;
            case 4:
              je = 5;
              break e;
            case 7:
              Wg(o) ? (je = 0, Kt = null, Wm(t)) : (je = 0, Kt = null, Pi(e, t, o, 7));
              break;
            case 5:
              var d = null;
              switch (Ee.tag) {
                case 26:
                  d = Ee.memoizedState;
                case 5:
                case 27:
                  var m = Ee;
                  if (d ? Kh(d) : m.stateNode.complete) {
                    je = 0, Kt = null;
                    var x = m.sibling;
                    if (x !== null) Ee = x;
                    else {
                      var R = m.return;
                      R !== null ? (Ee = R, Ho(R)) : Ee = null;
                    }
                    break t;
                  }
              }
              je = 0, Kt = null, Pi(e, t, o, 5);
              break;
            case 6:
              je = 0, Kt = null, Pi(e, t, o, 6);
              break;
            case 8:
              _c(), Qe = 6;
              break e;
            default:
              throw Error(s(462));
          }
        }
        _x();
        break;
      } catch (H) {
        Qm(e, H);
      }
    while (!0);
    return In = Pa = null, ee.H = i, ee.A = r, Ae = n, Ee !== null ? 0 : (Ve = null, Te = 0, qr(), Qe);
  }
  function _x() {
    for (; Ee !== null && !V0(); )
      Jm(Ee);
  }
  function Jm(e) {
    var t = pm(e.alternate, e, Qn);
    e.memoizedProps = e.pendingProps, t === null ? Ho(e) : Ee = t;
  }
  function Wm(e) {
    var t = e, n = t.alternate;
    switch (t.tag) {
      case 15:
      case 0:
        t = om(
          n,
          t,
          t.pendingProps,
          t.type,
          void 0,
          Te
        );
        break;
      case 11:
        t = om(
          n,
          t,
          t.pendingProps,
          t.type.render,
          t.ref,
          Te
        );
        break;
      case 5:
        Ds(t);
        var i = t;
        i === ut && (Se ? (Fr(i), i.tag === 5 && i.stateNode != null && (qe = i.stateNode)) : (Fr(i), Se = !0));
      default:
        hm(n, t), t = Ee = Ig(t, Qn), t = pm(n, t, Qn);
    }
    e.memoizedProps = e.pendingProps, t === null ? Ho(e) : Ee = t;
  }
  function Pi(e, t, n, i) {
    In = Pa = null, Ds(t), Ui = null, Ll = 0;
    var r = t.return;
    try {
      if (sx(
        e,
        r,
        t,
        n,
        Te
      )) {
        Qe = 1, go(
          e,
          en(n, e.current)
        ), Ee = null;
        return;
      }
    } catch (o) {
      if (r !== null) throw Ee = r, o;
      Qe = 1, go(
        e,
        en(n, e.current)
      ), Ee = null;
      return;
    }
    t.flags & 32768 ? (Se || i === 1 ? e = !0 : Ki || (Te & 536870912) !== 0 ? e = !1 : (Ea = e = !0, (i === 2 || i === 9 || i === 3 || i === 6) && (i = mt.current, i !== null && i.tag === 13 && (i.flags |= 16384))), eh(t, e)) : Ho(t);
  }
  function Ho(e) {
    var t = e;
    do {
      if ((t.flags & 32768) !== 0) {
        eh(
          t,
          Ea
        );
        return;
      }
      e = t.return;
      var n = gx(
        t.alternate,
        t,
        Qn
      );
      if (n !== null) {
        Ee = n;
        return;
      }
      if (t = t.sibling, t !== null) {
        Ee = t;
        return;
      }
      Ee = t = e;
    } while (t !== null);
    Qe === 0 && (Qe = 5);
  }
  function eh(e, t) {
    do {
      var n = px(e.alternate, e);
      if (n !== null) {
        n.flags &= 32767, Ee = n;
        return;
      }
      if (n = e.return, n !== null && (n.flags |= 32768, n.subtreeFlags = 0, n.deletions = null), !t && (e = e.sibling, e !== null)) {
        Ee = e;
        return;
      }
      Ee = e = n;
    } while (e !== null);
    Qe = 6, Ee = null;
  }
  function th(e, t, n, i, r, o, d, m, x, R, H, V) {
    e.cancelPendingCommit = null;
    do
      Uo();
    while (ke !== 0);
    if ((Ae & 6) !== 0) throw Error(s(327));
    if (t !== null) {
      if (t === e.current) throw Error(s(177));
      e === Ve && (Ee = Ve = null, Te = 0), ci = t, pn = e, On = n, Sc = r, Km = i, Cx(
        e,
        t,
        n,
        d,
        m,
        x,
        V
      );
    }
  }
  function Cx(e, t, n, i, r, o, d) {
    var m = t.lanes | t.childLanes;
    if (xc = m, m |= is, $0(
      e,
      n,
      m,
      i,
      r,
      o
    ), Xi = null, (n & 335544064) === n ? (Qi = Pb(e), i = 10262) : (Qi = null, i = 10256), (t.subtreeFlags & i) !== 0 || (t.flags & i) !== 0 ? (e.callbackNode = null, e.callbackPriority = 0, Ox(Cr, function() {
      return Tc(), null;
    })) : (e.callbackNode = null, e.callbackPriority = 0), So = !1, i = (t.flags & 13878) !== 0, (t.subtreeFlags & 13878) !== 0 || i) {
      i = ee.T, ee.T = null, r = re.p, re.p = 2, o = Ae, Ae |= 4;
      try {
        mx(e, t, n);
      } finally {
        Ae = o, re.p = r, ee.T = i;
      }
    }
    ke = 1, So ? Fi = $x(
      d,
      e.containerInfo,
      Qi,
      Ec,
      zc,
      zx,
      wc,
      Tc,
      Ex
    ) : (Ec(), zc(), wc());
  }
  function Ex(e) {
    if (ke !== 0) {
      var t = pn.onRecoverableError;
      t(e, { componentStack: null });
    }
  }
  function zx() {
    ke === 3 && (ke = 0, Lm(ci, pn), ke = 4);
  }
  function Ec() {
    if (ke === 1) {
      ke = 0;
      var e = pn, t = ci, n = On, i = (t.flags & 13878) !== 0;
      if ((t.subtreeFlags & 13878) !== 0 || i) {
        i = ee.T, ee.T = null;
        var r = re.p;
        re.p = 2;
        var o = Ae;
        Ae |= 4;
        try {
          $l = Eo = !1, Hm(t, e, n), n = Vc;
          var d = Ag(e.containerInfo), m = n.focusedElem, x = n.selectionRange;
          if (d !== m && m && m.ownerDocument && Mg(
            m.ownerDocument.documentElement,
            m
          )) {
            if (x !== null && Wu(m)) {
              var R = x.start, H = x.end;
              if (H === void 0 && (H = R), "selectionStart" in m)
                m.selectionStart = R, m.selectionEnd = Math.min(
                  H,
                  m.value.length
                );
              else {
                var V = m.ownerDocument || document, w = V && V.defaultView || window;
                if (w.getSelection) {
                  var A = w.getSelection(), P = m.textContent.length, te = Math.min(x.start, P), ve = x.end === void 0 ? te : Math.min(x.end, P);
                  !A.extend && te > ve && (d = ve, ve = te, te = d);
                  var T = Dg(
                    m,
                    te
                  ), E = Dg(
                    m,
                    ve
                  );
                  if (T && E && (A.rangeCount !== 1 || A.anchorNode !== T.node || A.anchorOffset !== T.offset || A.focusNode !== E.node || A.focusOffset !== E.offset)) {
                    var M = V.createRange();
                    M.setStart(T.node, T.offset), A.removeAllRanges(), te > ve ? (A.addRange(M), A.extend(E.node, E.offset)) : (M.setEnd(E.node, E.offset), A.addRange(M));
                  }
                }
              }
            }
            for (V = [], A = m; A = A.parentNode; )
              A.nodeType === 1 && V.push({
                element: A,
                left: A.scrollLeft,
                top: A.scrollTop
              });
            for (typeof m.focus == "function" && m.focus(), m = 0; m < V.length; m++) {
              var B = V[m];
              B.element.scrollLeft = B.left, B.element.scrollTop = B.top;
            }
          }
          ll = !!Bc, Vc = Bc = null;
        } finally {
          Ae = o, re.p = r, ee.T = i;
        }
      }
      e.current = t, ke = 2;
    }
  }
  function zc() {
    if (ke === 2) {
      ke = 0;
      var e = pn, t = ci, n = (t.flags & 8772) !== 0;
      if ((t.subtreeFlags & 8772) !== 0 || n) {
        n = ee.T, ee.T = null;
        var i = re.p;
        re.p = 2;
        var r = Ae;
        Ae |= 4;
        try {
          Om(e, t.alternate, t);
        } finally {
          Ae = r, re.p = i, ee.T = n;
        }
      }
      ke = 3;
    }
  }
  function wc() {
    if (ke === 4 || ke === 3) {
      ke = 0;
      var e = Fi;
      Fi = null, q0();
      var t = pn, n = ci, i = On, r = Km, o = (i & 335544064) === i ? 10262 : 10256;
      if ((n.subtreeFlags & o) !== 0 || (n.flags & o) !== 0 ? ke = 5 : (ke = 0, ci = pn = null, nh(t, t.pendingLanes)), o = t.pendingLanes, o === 0 && (wa = null), Hu(i), n = n.stateNode, Bt && typeof Bt.onCommitFiberRoot == "function")
        try {
          Bt.onCommitFiberRoot(
            yl,
            n,
            void 0,
            (n.current.flags & 128) === 128
          );
        } catch {
        }
      if (r !== null) {
        n = ee.T, o = re.p, re.p = 2, ee.T = null;
        try {
          for (var d = t.onRecoverableError, m = 0; m < r.length; m++) {
            var x = r[m];
            d(x.value, {
              componentStack: x.stack
            });
          }
        } finally {
          ee.T = n, re.p = o;
        }
      }
      if (r = Xi, d = Qi, Qi = null, r !== null && (Xi = null, d === null && (d = []), e !== null))
        for (x = 0; x < r.length; x++)
          n = (0, r[x])(
            d
          ), n !== void 0 && e.finished.finally(n);
      (On & 3) !== 0 && Uo(), Dn(t), o = t.pendingLanes, (i & 261930) !== 0 && (o & 42) !== 0 ? t === Ao ? Wl++ : (Wl = 0, Ao = t) : (Wl = 0, Ao = null), er(0);
    }
  }
  function nh(e, t) {
    (e.pooledCacheLanes &= t) === 0 && (t = e.pooledCache, t != null && (e.pooledCache = null, jl(t)));
  }
  function Uo() {
    return Fi !== null && (Fi.skipTransition(), Fi = null), Ec(), zc(), wc(), Tc();
  }
  function Tc() {
    if (ke !== 5) return !1;
    var e = pn, t = xc;
    xc = 0;
    var n = Hu(On), i = ee.T, r = re.p;
    try {
      re.p = 32 > n ? 32 : n, ee.T = null, n = Sc, Sc = null;
      var o = pn, d = On;
      if (ke = 0, ci = pn = null, On = 0, (Ae & 6) !== 0) throw Error(s(331));
      var m = Ae;
      if (Ae |= 4, Gm(o.current), Bm(
        o,
        o.current,
        d,
        n
      ), Ae = m, er(0, !1), Bt && typeof Bt.onPostCommitFiberRoot == "function")
        try {
          Bt.onPostCommitFiberRoot(yl, o);
        } catch {
        }
      return !0;
    } finally {
      re.p = r, ee.T = i, nh(e, t);
    }
  }
  function ah(e, t, n) {
    t = en(n, t), t = Ks(e.stateNode, t, 2), e = ya(e, t, 2), e !== null && (xl(e, 2), Dn(e));
  }
  function He(e, t, n) {
    if (e.tag === 3)
      ah(e, e, n);
    else
      for (; t !== null; ) {
        if (t.tag === 3) {
          ah(
            t,
            e,
            n
          );
          break;
        } else if (t.tag === 1) {
          var i = t.stateNode;
          if (typeof t.type.getDerivedStateFromError == "function" || typeof i.componentDidCatch == "function" && (wa === null || !wa.has(i))) {
            e = en(n, e), n = Wp(2), i = ya(t, n, 2), i !== null && (em(
              n,
              i,
              t,
              e
            ), xl(i, 2), Dn(i));
            break;
          }
        }
        t = t.return;
      }
  }
  function Rc(e, t, n) {
    var i = e.pingCache;
    if (i === null) {
      i = e.pingCache = new yx();
      var r = /* @__PURE__ */ new Set();
      i.set(t, r);
    } else
      r = i.get(t), r === void 0 && (r = /* @__PURE__ */ new Set(), i.set(t, r));
    r.has(n) || (yc = !0, r.add(n), e = wx.bind(null, e, t, n), t.then(e, e));
  }
  function wx(e, t, n) {
    var i = e.pingCache;
    i !== null && i.delete(t), e.pingedLanes |= e.suspendedLanes & n, e.warmLanes &= ~n, Ve === e && (Te & n) === n && ((Qe === 4 || Qe === 3 && (Te & 62914560) === Te && 300 > Lt() - Oo) && (Ae & 2) === 0 ? Zi(e, 0) : Ro |= n, Yi === Te && (Yi = 0)), Dn(e);
  }
  function ih(e, t) {
    t === 0 && (t = kf()), e = Qa(e, t), e !== null && (xl(e, t), Dn(e));
  }
  function Tx(e) {
    var t = e.memoizedState, n = 0;
    t !== null && (n = t.retryLane), ih(e, n);
  }
  function Rx(e, t) {
    var n = 0;
    switch (e.tag) {
      case 31:
      case 13:
        var i = e.stateNode, r = e.memoizedState;
        r !== null && (n = r.retryLane);
        break;
      case 19:
        i = e.stateNode;
        break;
      case 22:
        i = e.stateNode._retryCache;
        break;
      default:
        throw Error(s(314));
    }
    i !== null && i.delete(t), ih(e, n);
  }
  function Ox(e, t) {
    return Mu(e, t);
  }
  var Ji = null, Wi = null, Oc = !1, Lo = !1, Dc = !1, Ra = 0;
  function Dn(e) {
    e !== Wi && e.next === null && (Wi === null ? Ji = Wi = e : Wi = Wi.next = e), Lo = !0, Oc || (Oc = !0, Mx());
  }
  function er(e, t) {
    if (!Dc && Lo) {
      Dc = !0;
      do
        for (var n = !1, i = Ji; i !== null; ) {
          if (e !== 0) {
            var r = i.pendingLanes;
            if (r === 0) var o = 0;
            else {
              var d = i.suspendedLanes, m = i.pingedLanes;
              o = (1 << 31 - Vt(42 | e) + 1) - 1, o &= r & ~(d & ~m), o = o & 201326741 ? o & 201326741 | 1 : o ? o | 2 : 0;
            }
            o !== 0 && (n = !0, uh(i, o));
          } else
            o = Te, o = Tr(
              i,
              i === Ve ? o : 0,
              i.cancelPendingCommit !== null || i.timeoutHandle !== -1
            ), (o & 3) === 0 || bl(i, o) || (n = !0, uh(i, o));
          i = i.next;
        }
      while (n);
      Dc = !1;
    }
  }
  function Dx() {
    lh();
  }
  function lh() {
    Lo = Oc = !1;
    var e = 0;
    Ra !== 0 && Ix() && (e = Ra);
    for (var t = Lt(), n = null, i = Ji; i !== null; ) {
      var r = i.next, o = rh(i, t);
      o === 0 ? (i.next = null, n === null ? Ji = r : n.next = r, r === null && (Wi = n)) : (n = i, (e !== 0 || (o & 3) !== 0) && (Lo = !0)), i = r;
    }
    ke !== 0 && ke !== 5 || er(e), Ra !== 0 && (Ra = 0);
  }
  function rh(e, t) {
    for (var n = e.suspendedLanes, i = e.pingedLanes, r = e.expirationTimes, o = e.pendingLanes & -62914561; 0 < o; ) {
      var d = 31 - Vt(o), m = 1 << d, x = r[d];
      x === -1 ? ((m & n) === 0 || (m & i) !== 0) && (r[d] = Q0(m, t)) : x <= t && (e.expiredLanes |= m), o &= ~m;
    }
    if (t = Ve, n = Te, n = Tr(
      e,
      e === t ? n : 0,
      e.cancelPendingCommit !== null || e.timeoutHandle !== -1
    ), i = e.callbackNode, n === 0 || e === t && (je === 2 || je === 9) || e.cancelPendingCommit !== null)
      return i !== null && i !== null && Au(i), e.callbackNode = null, e.callbackPriority = 0;
    if ((n & 3) === 0 || bl(e, n)) {
      if (t = n & -n, t === e.callbackPriority) return t;
      switch (i !== null && Au(i), Hu(n)) {
        case 2:
        case 8:
          n = qf;
          break;
        case 32:
          n = Cr;
          break;
        case 268435456:
          n = Gf;
          break;
        default:
          n = Cr;
      }
      return i = oh.bind(null, e), n = Mu(n, i), e.callbackPriority = t, e.callbackNode = n, t;
    }
    return i !== null && i !== null && Au(i), e.callbackPriority = 2, e.callbackNode = null, 2;
  }
  function oh(e, t) {
    if (ke !== 0 && ke !== 5)
      return e.callbackNode = null, e.callbackPriority = 0, null;
    var n = e.callbackNode;
    if (Uo() && e.callbackNode !== n)
      return null;
    var i = Te;
    return i = Tr(
      e,
      e === Ve ? i : 0,
      e.cancelPendingCommit !== null || e.timeoutHandle !== -1
    ), i === 0 ? null : (Fm(e, i, t), rh(e, Lt()), e.callbackNode != null && e.callbackNode === n ? oh.bind(null, e) : null);
  }
  function uh(e, t) {
    if (Uo()) return null;
    Fm(e, t, !0);
  }
  function Mx() {
    Kx(function() {
      (Ae & 6) !== 0 ? Mu(
        Vf,
        Dx
      ) : lh();
    });
  }
  function Mc() {
    if (Ra === 0) {
      var e = ei;
      e === 0 && (e = Er, Er <<= 1, (Er & 261888) === 0 && (Er = 256)), Ra = e;
    }
    return Ra;
  }
  function sh(e) {
    return e == null || typeof e == "symbol" || typeof e == "boolean" ? null : typeof e == "function" ? e : Ar(e);
  }
  function Ax(e, t, n, i, r) {
    if (t === "submit" && n && n.stateNode === r) {
      var o = sh(
        (r[Ot] || null).action
      ), d = i.submitter;
      d && (t = (t = d[Ot] || null) ? sh(t.formAction) : d.getAttribute("formAction"), t !== null && (o = t, d = null));
      var m = new Ur(
        "action",
        "action",
        null,
        i,
        r
      );
      e.push({
        event: m,
        listeners: [
          {
            instance: null,
            listener: function() {
              if (i.defaultPrevented) {
                if (Ra !== 0) {
                  var x = new FormData(r, d);
                  Vs(
                    n,
                    {
                      pending: !0,
                      data: x,
                      method: r.method,
                      action: o
                    },
                    null,
                    x
                  );
                }
              } else
                typeof o == "function" && (m.preventDefault(), x = new FormData(r, d), Vs(
                  n,
                  {
                    pending: !0,
                    data: x,
                    method: r.method,
                    action: o
                  },
                  o,
                  x
                ));
            },
            currentTarget: r
          }
        ]
      });
    }
  }
  for (var Ac = 0; Ac < as.length; Ac++) {
    var Nc = as[Ac], Nx = Nc.toLowerCase(), jx = Nc[0].toUpperCase() + Nc.slice(1);
    cn(
      Nx,
      "on" + jx
    );
  }
  cn(Hg, "onAnimationEnd"), cn(Ug, "onAnimationIteration"), cn(Lg, "onAnimationStart"), cn("dblclick", "onDoubleClick"), cn("focusin", "onFocus"), cn("focusout", "onBlur"), cn(kb, "onTransitionRun"), cn(Kb, "onTransitionStart"), cn(Yb, "onTransitionCancel"), cn(Bg, "onTransitionEnd"), Si("onMouseEnter", ["mouseout", "mouseover"]), Si("onMouseLeave", ["mouseout", "mouseover"]), Si("onPointerEnter", ["pointerout", "pointerover"]), Si("onPointerLeave", ["pointerout", "pointerover"]), Ya(
    "onChange",
    "change click focusin focusout input keydown keyup selectionchange".split(" ")
  ), Ya(
    "onSelect",
    "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(
      " "
    )
  ), Ya("onBeforeInput", [
    "compositionend",
    "keypress",
    "textInput",
    "paste"
  ]), Ya(
    "onCompositionEnd",
    "compositionend focusout keydown keypress keyup mousedown".split(" ")
  ), Ya(
    "onCompositionStart",
    "compositionstart focusout keydown keypress keyup mousedown".split(" ")
  ), Ya(
    "onCompositionUpdate",
    "compositionupdate focusout keydown keypress keyup mousedown".split(" ")
  );
  var tr = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(
    " "
  ), Hx = new Set(
    "beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(tr)
  );
  function ch(e, t) {
    t = (t & 4) !== 0;
    for (var n = 0; n < e.length; n++) {
      var i = e[n], r = i.event;
      i = i.listeners;
      e: {
        var o = void 0;
        if (t)
          for (var d = i.length - 1; 0 <= d; d--) {
            var m = i[d], x = m.instance, R = m.currentTarget;
            if (m = m.listener, x !== o && r.isPropagationStopped())
              break e;
            o = m, r.currentTarget = R;
            try {
              o(r);
            } catch (H) {
              Vr(H);
            }
            r.currentTarget = null, o = x;
          }
        else
          for (d = 0; d < i.length; d++) {
            if (m = i[d], x = m.instance, R = m.currentTarget, m = m.listener, x !== o && r.isPropagationStopped())
              break e;
            o = m, r.currentTarget = R;
            try {
              o(r);
            } catch (H) {
              Vr(H);
            }
            r.currentTarget = null, o = x;
          }
      }
    }
  }
  function ze(e, t) {
    var n = t[$f];
    n === void 0 && (n = t[$f] = /* @__PURE__ */ new Set());
    var i = e + "__bubble";
    n.has(i) || (dh(t, e, 2, !1), n.add(i));
  }
  function jc(e, t, n) {
    var i = 0;
    t && (i |= 4), dh(
      n,
      e,
      i,
      t
    );
  }
  var Bo = "_reactListening" + Math.random().toString(36).slice(2);
  function Hc(e) {
    if (!e[Bo]) {
      e[Bo] = !0, Jf.forEach(function(n) {
        n !== "selectionchange" && (Hx.has(n) || jc(n, !1, e), jc(n, !0, e));
      });
      var t = e.nodeType === 9 ? e : e.ownerDocument;
      t === null || t[Bo] || (t[Bo] = !0, jc("selectionchange", !1, t));
    }
  }
  function dh(e, t, n, i) {
    switch (ev(t)) {
      case 2:
        var r = TS;
        break;
      case 8:
        r = RS;
        break;
      default:
        r = td;
    }
    n = r.bind(
      null,
      t,
      n,
      e
    ), r = void 0, !ku || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (r = !0), i ? r !== void 0 ? e.addEventListener(t, n, {
      capture: !0,
      passive: r
    }) : e.addEventListener(t, n, !0) : r !== void 0 ? e.addEventListener(t, n, {
      passive: r
    }) : e.addEventListener(t, n, !1);
  }
  function Uc(e, t, n, i, r) {
    var o = i;
    if ((t & 1) === 0 && (t & 2) === 0 && i !== null)
      e: for (; ; ) {
        if (i === null) return;
        var d = i.tag;
        if (d === 3 || d === 4) {
          var m = i.stateNode.containerInfo;
          if (m === r) break;
          if (d === 4)
            for (d = i.return; d !== null; ) {
              var x = d.tag;
              if ((x === 3 || x === 4) && d.stateNode.containerInfo === r)
                return;
              d = d.return;
            }
          for (; m !== null; ) {
            if (d = Ka(m), d === null) return;
            if (x = d.tag, x === 5 || x === 6 || x === 26 || x === 27) {
              i = o = d;
              continue e;
            }
            m = m.parentNode;
          }
        }
        i = i.return;
      }
    dg(function() {
      var R = o, H = Gu(n), V = [];
      e: {
        var w = Vg.get(e);
        if (w !== void 0) {
          var A = Ur, P = e;
          switch (e) {
            case "keypress":
              if (jr(n) === 0) break e;
            case "keydown":
            case "keyup":
              A = bb;
              break;
            case "focusin":
              P = "focus", A = Xu;
              break;
            case "focusout":
              P = "blur", A = Xu;
              break;
            case "beforeblur":
            case "afterblur":
              A = Xu;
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
              A = pg;
              break;
            case "drag":
            case "dragend":
            case "dragenter":
            case "dragexit":
            case "dragleave":
            case "dragover":
            case "dragstart":
            case "drop":
              A = ob;
              break;
            case "touchcancel":
            case "touchend":
            case "touchmove":
            case "touchstart":
              A = Eb;
              break;
            case Hg:
            case Ug:
            case Lg:
              A = cb;
              break;
            case Bg:
              A = wb;
              break;
            case "scroll":
            case "scrollend":
              A = lb;
              break;
            case "wheel":
              A = Rb;
              break;
            case "copy":
            case "cut":
            case "paste":
              A = fb;
              break;
            case "gotpointercapture":
            case "lostpointercapture":
            case "pointercancel":
            case "pointerdown":
            case "pointermove":
            case "pointerout":
            case "pointerover":
            case "pointerup":
              A = hg;
              break;
            case "submit":
              A = _b;
              break;
            case "toggle":
            case "beforetoggle":
              A = Db;
          }
          var te = (t & 4) !== 0, ve = !te && (e === "scroll" || e === "scrollend"), T = te ? w !== null ? w + "Capture" : null : w;
          te = [];
          for (var E = R, M; E !== null; ) {
            var B = E;
            if (M = B.stateNode, B = B.tag, B !== 5 && B !== 26 && B !== 27 || M === null || T === null || (B = Cl(E, T), B != null && te.push(
              nr(E, B, M)
            )), ve) break;
            E = E.return;
          }
          0 < te.length && (w = new A(
            w,
            P,
            null,
            n,
            H
          ), V.push({ event: w, listeners: te }));
        }
      }
      if ((t & 7) === 0) {
        e: {
          if (A = e === "mouseover" || e === "pointerover", w = e === "mouseout" || e === "pointerout", A && n !== qu && (P = n.relatedTarget || n.fromElement) && (Ka(P) || P[yi]))
            break e;
          (w || A) && (P = H.window === H ? H : (A = H.ownerDocument) ? A.defaultView || A.parentWindow : window, w ? (A = n.relatedTarget || n.toElement, w = R, A = A ? Ka(A) : null, A !== null && (ve = f(A), te = A.tag, A !== ve || te !== 5 && te !== 27 && te !== 6) && (A = null)) : (w = null, A = R), w !== A && (te = pg, B = "onMouseLeave", T = "onMouseEnter", E = "mouse", (e === "pointerout" || e === "pointerover") && (te = hg, B = "onPointerLeave", T = "onPointerEnter", E = "pointer"), ve = w == null ? P : _l(w), M = A == null ? P : _l(A), P = new te(
            B,
            E + "leave",
            w,
            n,
            H
          ), P.target = ve, P.relatedTarget = M, B = null, Ka(H) === R && (te = new te(
            T,
            E + "enter",
            A,
            n,
            H
          ), te.target = M, te.relatedTarget = ve, B = te), ve = B, te = w && A ? K(
            w,
            A,
            Ux
          ) : null, w !== null && fh(
            V,
            P,
            w,
            te,
            !1
          ), A !== null && ve !== null && fh(
            V,
            ve,
            A,
            te,
            !0
          )));
        }
        e: {
          if (w = R ? _l(R) : window, A = w.nodeName && w.nodeName.toLowerCase(), A === "select" || A === "input" && w.type === "file")
            var J = Eg;
          else if (_g(w))
            if (zg)
              J = qb;
            else {
              J = Bb;
              var Re = Lb;
            }
          else
            A = w.nodeName, !A || A.toLowerCase() !== "input" || w.type !== "checkbox" && w.type !== "radio" ? R && Vu(R.elementType) && (J = Eg) : J = Vb;
          if (J && (J = J(e, R))) {
            Cg(
              V,
              J,
              n,
              H
            );
            break e;
          }
          Re && Re(e, w, R);
        }
        switch (Re = R ? _l(R) : window, e) {
          case "focusin":
            (_g(Re) || Re.contentEditable === "true") && (Ti = Re, es = R, Ml = null);
            break;
          case "focusout":
            Ml = es = Ti = null;
            break;
          case "mousedown":
            ts = !0;
            break;
          case "contextmenu":
          case "mouseup":
          case "dragend":
            ts = !1, Ng(V, n, H);
            break;
          case "selectionchange":
            if (Ib) break;
          case "keydown":
          case "keyup":
            Ng(V, n, H);
        }
        var le;
        if ($u)
          e: {
            switch (e) {
              case "compositionstart":
                var se = "onCompositionStart";
                break e;
              case "compositionend":
                se = "onCompositionEnd";
                break e;
              case "compositionupdate":
                se = "onCompositionUpdate";
                break e;
            }
            se = void 0;
          }
        else
          wi ? xg(e, n) && (se = "onCompositionEnd") : e === "keydown" && n.keyCode === 229 && (se = "onCompositionStart");
        se && (vg && n.locale !== "ko" && (wi || se !== "onCompositionStart" ? se === "onCompositionEnd" && wi && (le = fg()) : (sa = H, Ku = "value" in sa ? sa.value : sa.textContent, wi = !0)), Re = Vo(R, se), 0 < Re.length && (se = new mg(
          se,
          e,
          null,
          n,
          H
        ), V.push({ event: se, listeners: Re }), le ? se.data = le : (le = Sg(n), le !== null && (se.data = le)))), (le = Ab ? Nb(e, n) : jb(e, n)) && (se = Vo(R, "onBeforeInput"), 0 < se.length && (Re = new mg(
          "onBeforeInput",
          "beforeinput",
          null,
          n,
          H
        ), V.push({
          event: Re,
          listeners: se
        }), Re.data = le)), Ax(
          V,
          e,
          R,
          n,
          H
        );
      }
      ch(V, t);
    });
  }
  function nr(e, t, n) {
    return {
      instance: e,
      listener: t,
      currentTarget: n
    };
  }
  function Vo(e, t) {
    for (var n = t + "Capture", i = []; e !== null; ) {
      var r = e, o = r.stateNode;
      if (r = r.tag, r !== 5 && r !== 26 && r !== 27 || o === null || (r = Cl(e, n), r != null && i.unshift(
        nr(e, r, o)
      ), r = Cl(e, t), r != null && i.push(
        nr(e, r, o)
      )), e.tag === 3) return i;
      e = e.return;
    }
    return [];
  }
  function Ux(e) {
    if (e === null) return null;
    do
      e = e.return;
    while (e && e.tag !== 5 && e.tag !== 27);
    return e || null;
  }
  function fh(e, t, n, i, r) {
    for (var o = t._reactName, d = []; n !== null && n !== i; ) {
      var m = n, x = m.alternate, R = m.stateNode;
      if (m = m.tag, x !== null && x === i) break;
      m !== 5 && m !== 26 && m !== 27 || R === null || (x = R, r ? (R = Cl(n, o), R != null && d.unshift(
        nr(n, R, x)
      )) : r || (R = Cl(n, o), R != null && d.push(
        nr(n, R, x)
      ))), n = n.return;
    }
    d.length !== 0 && e.push({ event: t, listeners: d });
  }
  var Lx = /\r\n?/g, Bx = /\u0000|\uFFFD/g;
  function gh(e) {
    return (typeof e == "string" ? e : "" + e).replace(Lx, `
`).replace(Bx, "");
  }
  function ph(e, t) {
    return t = gh(t), gh(e) === t;
  }
  function Ue(e, t, n, i, r, o) {
    switch (n) {
      case "children":
        if (typeof i == "string")
          t === "body" || t === "textarea" && i === "" || Ci(e, i);
        else if (typeof i == "number" || typeof i == "bigint")
          t !== "body" && Ci(e, "" + i);
        else return;
        break;
      case "className":
        Mr(e, "class", i);
        break;
      case "tabIndex":
        Mr(e, "tabindex", i);
        break;
      case "dir":
      case "role":
      case "viewBox":
      case "width":
      case "height":
        Mr(e, n, i);
        break;
      case "style":
        sg(e, i, o);
        return;
      case "data":
        if (t !== "object") {
          Mr(e, "data", i);
          break;
        }
      case "src":
      case "href":
        if (i === "" && (t !== "a" || n !== "href")) {
          e.removeAttribute(n);
          break;
        }
        if (i == null || typeof i == "function" || typeof i == "symbol" || typeof i == "boolean") {
          e.removeAttribute(n);
          break;
        }
        i = Ar(i), e.setAttribute(n, i);
        break;
      case "action":
      case "formAction":
        if (typeof i == "function") {
          e.setAttribute(
            n,
            "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')"
          );
          break;
        } else
          typeof o == "function" && (n === "formAction" ? (t !== "input" && Ue(e, t, "name", r.name, r, null), Ue(
            e,
            t,
            "formEncType",
            r.formEncType,
            r,
            null
          ), Ue(
            e,
            t,
            "formMethod",
            r.formMethod,
            r,
            null
          ), Ue(
            e,
            t,
            "formTarget",
            r.formTarget,
            r,
            null
          )) : (Ue(e, t, "encType", r.encType, r, null), Ue(e, t, "method", r.method, r, null), Ue(e, t, "target", r.target, r, null)));
        if (i == null || typeof i == "symbol" || typeof i == "boolean") {
          e.removeAttribute(n);
          break;
        }
        i = Ar(i), e.setAttribute(n, i);
        break;
      case "onClick":
        i != null && (e.onclick = xn);
        return;
      case "onScroll":
        i != null && ze("scroll", e);
        return;
      case "onScrollEnd":
        i != null && ze("scrollend", e);
        return;
      case "dangerouslySetInnerHTML":
        if (i != null) {
          if (typeof i != "object" || !("__html" in i))
            throw Error(s(61));
          if (n = i.__html, n != null) {
            if (r.children != null) throw Error(s(60));
            (o != null ? o.__html : void 0) !== n && (e.innerHTML = n);
          }
        }
        break;
      case "multiple":
        e.multiple = i && typeof i != "function" && typeof i != "symbol";
        break;
      case "muted":
        e.muted = i && typeof i != "function" && typeof i != "symbol";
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
        if (i == null || typeof i == "function" || typeof i == "boolean" || typeof i == "symbol") {
          e.removeAttribute("xlink:href");
          break;
        }
        n = Ar(i), e.setAttributeNS(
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
        i != null && typeof i != "function" && typeof i != "symbol" ? e.setAttribute(n, i) : e.removeAttribute(n);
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
        i && typeof i != "function" && typeof i != "symbol" ? e.setAttribute(n, "") : e.removeAttribute(n);
        break;
      case "capture":
      case "download":
        i === !0 ? e.setAttribute(n, "") : i !== !1 && i != null && typeof i != "function" && typeof i != "symbol" ? e.setAttribute(n, i) : e.removeAttribute(n);
        break;
      case "cols":
      case "rows":
      case "size":
      case "span":
        i != null && typeof i != "function" && typeof i != "symbol" && !isNaN(i) && 1 <= i ? e.setAttribute(n, i) : e.removeAttribute(n);
        break;
      case "rowSpan":
      case "start":
        i == null || typeof i == "function" || typeof i == "symbol" || isNaN(i) ? e.removeAttribute(n) : e.setAttribute(n, i);
        break;
      case "popover":
        ze("beforetoggle", e), ze("toggle", e), Dr(e, "popover", i);
        break;
      case "xlinkActuate":
        Un(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:actuate",
          i
        );
        break;
      case "xlinkArcrole":
        Un(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:arcrole",
          i
        );
        break;
      case "xlinkRole":
        Un(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:role",
          i
        );
        break;
      case "xlinkShow":
        Un(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:show",
          i
        );
        break;
      case "xlinkTitle":
        Un(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:title",
          i
        );
        break;
      case "xlinkType":
        Un(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:type",
          i
        );
        break;
      case "xmlBase":
        Un(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:base",
          i
        );
        break;
      case "xmlLang":
        Un(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:lang",
          i
        );
        break;
      case "xmlSpace":
        Un(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:space",
          i
        );
        break;
      case "is":
        Dr(e, "is", i);
        break;
      case "innerText":
      case "textContent":
        return;
      default:
        if (!(2 < n.length) || n[0] !== "o" && n[0] !== "O" || n[1] !== "n" && n[1] !== "N")
          n = ab.get(n) || n, Dr(e, n, i);
        else return;
    }
    Me = !0;
  }
  function Lc(e, t, n, i, r, o) {
    switch (n) {
      case "style":
        sg(e, i, o);
        return;
      case "dangerouslySetInnerHTML":
        if (i != null) {
          if (typeof i != "object" || !("__html" in i))
            throw Error(s(61));
          if (n = i.__html, n != null) {
            if (r.children != null) throw Error(s(60));
            (o != null ? o.__html : void 0) !== n && (e.innerHTML = n);
          }
        }
        break;
      case "children":
        if (typeof i == "string") Ci(e, i);
        else if (typeof i == "number" || typeof i == "bigint")
          Ci(e, "" + i);
        else return;
        break;
      case "onScroll":
        i != null && ze("scroll", e);
        return;
      case "onScrollEnd":
        i != null && ze("scrollend", e);
        return;
      case "onClick":
        i != null && (e.onclick = xn);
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
        if (!Wf.hasOwnProperty(n))
          e: {
            if (n[0] === "o" && n[1] === "n" && (r = n.endsWith("Capture"), o = n.slice(2, r ? n.length - 7 : void 0), t = e[Ot] || null, t = t != null ? t[n] : null, typeof t == "function" && e.removeEventListener(o, t, r), typeof i == "function")) {
              typeof t != "function" && t !== null && (n in e ? e[n] = null : e.hasAttribute(n) && e.removeAttribute(n)), e.addEventListener(o, i, r);
              break e;
            }
            Me = !0, n in e ? e[n] = i : i === !0 ? e.setAttribute(n, "") : Dr(e, n, i);
          }
        return;
    }
    Me = !0;
  }
  function yt(e, t, n) {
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
        ze("error", e), ze("load", e);
        var i = !1, r = !1, o;
        for (o in n)
          if (n.hasOwnProperty(o)) {
            var d = n[o];
            if (d != null)
              switch (o) {
                case "src":
                  i = !0;
                  break;
                case "srcSet":
                  r = !0;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  throw Error(s(137, t));
                default:
                  Ue(e, t, o, d, n, null);
              }
          }
        r && Ue(e, t, "srcSet", n.srcSet, n, null), i && Ue(e, t, "src", n.src, n, null);
        return;
      case "input":
        ze("invalid", e);
        var m = o = d = r = null, x = null, R = null;
        for (i in n)
          if (n.hasOwnProperty(i)) {
            var H = n[i];
            if (H != null)
              switch (i) {
                case "name":
                  r = H;
                  break;
                case "type":
                  d = H;
                  break;
                case "checked":
                  x = H;
                  break;
                case "defaultChecked":
                  R = H;
                  break;
                case "value":
                  o = H;
                  break;
                case "defaultValue":
                  m = H;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  if (H != null)
                    throw Error(s(137, t));
                  break;
                default:
                  Ue(e, t, i, H, n, null);
              }
          }
        lg(
          e,
          o,
          m,
          x,
          R,
          d,
          r,
          !1
        );
        return;
      case "select":
        ze("invalid", e), i = d = o = null;
        for (r in n)
          if (n.hasOwnProperty(r) && (m = n[r], m != null))
            switch (r) {
              case "value":
                o = m;
                break;
              case "defaultValue":
                d = m;
                break;
              case "multiple":
                i = m;
              default:
                Ue(e, t, r, m, n, null);
            }
        t = o, n = d, e.multiple = !!i, t != null ? _i(e, !!i, t, !1) : n != null && _i(e, !!i, n, !0);
        return;
      case "textarea":
        ze("invalid", e), o = r = i = null;
        for (d in n)
          if (n.hasOwnProperty(d) && (m = n[d], m != null))
            switch (d) {
              case "value":
                i = m;
                break;
              case "defaultValue":
                r = m;
                break;
              case "children":
                o = m;
                break;
              case "dangerouslySetInnerHTML":
                if (m != null) throw Error(s(91));
                break;
              default:
                Ue(e, t, d, m, n, null);
            }
        og(e, i, r, o);
        return;
      case "option":
        for (x in n)
          if (n.hasOwnProperty(x) && (i = n[x], i != null))
            switch (x) {
              case "selected":
                e.selected = i && typeof i != "function" && typeof i != "symbol";
                break;
              default:
                Ue(e, t, x, i, n, null);
            }
        return;
      case "dialog":
        ze("beforetoggle", e), ze("toggle", e), ze("cancel", e), ze("close", e);
        break;
      case "iframe":
      case "object":
        ze("load", e);
        break;
      case "video":
      case "audio":
        for (i = 0; i < tr.length; i++)
          ze(tr[i], e);
        break;
      case "image":
        ze("error", e), ze("load", e);
        break;
      case "details":
        ze("toggle", e);
        break;
      case "embed":
      case "source":
      case "link":
        ze("error", e), ze("load", e);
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
        for (R in n)
          if (n.hasOwnProperty(R) && (i = n[R], i != null))
            switch (R) {
              case "children":
              case "dangerouslySetInnerHTML":
                throw Error(s(137, t));
              default:
                Ue(e, t, R, i, n, null);
            }
        return;
      default:
        if (Vu(t)) {
          for (H in n)
            n.hasOwnProperty(H) && (i = n[H], i !== void 0 && Lc(
              e,
              t,
              H,
              i,
              n,
              void 0
            ));
          return;
        }
    }
    for (m in n)
      n.hasOwnProperty(m) && (i = n[m], i != null && Ue(e, t, m, i, n, null));
  }
  var Vx = {};
  function qx(e, t, n, i) {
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
        var r = null, o = null, d = null, m = null, x = null, R = null, H = null;
        for (A in n) {
          var V = n[A];
          if (n.hasOwnProperty(A) && V != null)
            switch (A) {
              case "checked":
                break;
              case "value":
                break;
              case "defaultValue":
                x = V;
              default:
                i.hasOwnProperty(A) || Ue(e, t, A, null, i, V);
            }
        }
        for (var w in i) {
          var A = i[w];
          if (V = n[w], i.hasOwnProperty(w) && (A != null || V != null))
            switch (w) {
              case "type":
                A !== V && (Me = !0), o = A;
                break;
              case "name":
                A !== V && (Me = !0), r = A;
                break;
              case "checked":
                A !== V && (Me = !0), R = A;
                break;
              case "defaultChecked":
                A !== V && (Me = !0), H = A;
                break;
              case "value":
                A !== V && (Me = !0), d = A;
                break;
              case "defaultValue":
                A !== V && (Me = !0), m = A;
                break;
              case "children":
              case "dangerouslySetInnerHTML":
                if (A != null)
                  throw Error(s(137, t));
                break;
              default:
                A !== V && Ue(
                  e,
                  t,
                  w,
                  A,
                  i,
                  V
                );
            }
        }
        Lu(
          e,
          d,
          m,
          x,
          R,
          H,
          o,
          r
        );
        return;
      case "select":
        A = d = m = w = null;
        for (o in n)
          if (x = n[o], n.hasOwnProperty(o) && x != null)
            switch (o) {
              case "value":
                break;
              case "multiple":
                A = x;
              default:
                i.hasOwnProperty(o) || Ue(
                  e,
                  t,
                  o,
                  null,
                  i,
                  x
                );
            }
        for (r in i)
          if (o = i[r], x = n[r], i.hasOwnProperty(r) && (o != null || x != null))
            switch (r) {
              case "value":
                o !== x && (Me = !0), w = o;
                break;
              case "defaultValue":
                o !== x && (Me = !0), m = o;
                break;
              case "multiple":
                o !== x && (Me = !0), d = o;
              default:
                o !== x && Ue(
                  e,
                  t,
                  r,
                  o,
                  i,
                  x
                );
            }
        t = m, n = d, i = A, w != null ? _i(e, !!n, w, !1) : !!i != !!n && (t != null ? _i(e, !!n, t, !0) : _i(e, !!n, n ? [] : "", !1));
        return;
      case "textarea":
        A = w = null;
        for (m in n)
          if (r = n[m], n.hasOwnProperty(m) && r != null && !i.hasOwnProperty(m))
            switch (m) {
              case "value":
                break;
              case "children":
                break;
              default:
                Ue(e, t, m, null, i, r);
            }
        for (d in i)
          if (r = i[d], o = n[d], i.hasOwnProperty(d) && (r != null || o != null))
            switch (d) {
              case "value":
                r !== o && (Me = !0), w = r;
                break;
              case "defaultValue":
                r !== o && (Me = !0), A = r;
                break;
              case "children":
                break;
              case "dangerouslySetInnerHTML":
                if (r != null) throw Error(s(91));
                break;
              default:
                r !== o && Ue(e, t, d, r, i, o);
            }
        rg(e, w, A);
        return;
      case "option":
        for (var P in n)
          if (w = n[P], n.hasOwnProperty(P) && w != null && !i.hasOwnProperty(P))
            switch (P) {
              case "selected":
                e.selected = !1;
                break;
              default:
                Ue(
                  e,
                  t,
                  P,
                  null,
                  i,
                  w
                );
            }
        for (x in i)
          if (w = i[x], A = n[x], i.hasOwnProperty(x) && w !== A && (w != null || A != null))
            switch (x) {
              case "selected":
                w !== A && (Me = !0), e.selected = w && typeof w != "function" && typeof w != "symbol";
                break;
              default:
                Ue(
                  e,
                  t,
                  x,
                  w,
                  i,
                  A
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
        for (var te in n)
          w = n[te], n.hasOwnProperty(te) && w != null && !i.hasOwnProperty(te) && Ue(e, t, te, null, i, w);
        for (R in i)
          if (w = i[R], A = n[R], i.hasOwnProperty(R) && w !== A && (w != null || A != null))
            switch (R) {
              case "children":
              case "dangerouslySetInnerHTML":
                if (w != null)
                  throw Error(s(137, t));
                break;
              default:
                Ue(
                  e,
                  t,
                  R,
                  w,
                  i,
                  A
                );
            }
        return;
      default:
        if (Vu(t)) {
          for (var ve in n)
            w = n[ve], n.hasOwnProperty(ve) && w !== void 0 && !i.hasOwnProperty(ve) && Lc(
              e,
              t,
              ve,
              void 0,
              i,
              w
            );
          for (H in i)
            w = i[H], A = n[H], !i.hasOwnProperty(H) || w === A || w === void 0 && A === void 0 || Lc(
              e,
              t,
              H,
              w,
              i,
              A
            );
          return;
        }
    }
    for (var T in n)
      w = n[T], n.hasOwnProperty(T) && w != null && !i.hasOwnProperty(T) && Ue(e, t, T, null, i, w);
    for (V in i)
      w = i[V], A = n[V], !i.hasOwnProperty(V) || w === A || w == null && A == null || Ue(e, t, V, w, i, A);
  }
  function mh(e) {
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
  function Gx() {
    if (typeof performance.getEntriesByType == "function") {
      for (var e = 0, t = 0, n = performance.getEntriesByType("resource"), i = 0; i < n.length; i++) {
        var r = n[i], o = r.transferSize, d = r.initiatorType, m = r.duration;
        if (o && m && mh(d)) {
          for (d = 0, m = r.responseEnd, i += 1; i < n.length; i++) {
            var x = n[i], R = x.startTime;
            if (R > m) break;
            var H = x.transferSize, V = x.initiatorType;
            H && mh(V) && (x = x.responseEnd, d += H * (x < m ? 1 : (m - R) / (x - R)));
          }
          if (--i, t += 8 * (o + d) / (r.duration / 1e3), e++, 10 < e) break;
        }
      }
      if (0 < e) return t / e / 1e6;
    }
    return navigator.connection && (e = navigator.connection.downlink, typeof e == "number") ? e : 5;
  }
  var Bc = null, Vc = null;
  function ar(e) {
    return e.nodeType === 9 ? e : e.ownerDocument;
  }
  function hh(e) {
    switch (e) {
      case "http://www.w3.org/2000/svg":
        return 1;
      case "http://www.w3.org/1998/Math/MathML":
        return 2;
      default:
        return 0;
    }
  }
  function vh(e, t) {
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
  function yh(e, t, n, i) {
    return n = ar(
      n
    ).createElement(e), n[gt] = i, n[Ot] = t, yt(n, e, t), ot(n), n;
  }
  function qc(e, t) {
    return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.children == "bigint" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
  }
  var Gc = null;
  function Ix() {
    var e = window.event;
    return e && e.type === "popstate" ? e === Gc ? !1 : (Gc = e, !0) : (Gc = null, !1);
  }
  var Ic = typeof setTimeout == "function" ? setTimeout : void 0, kx = typeof clearTimeout == "function" ? clearTimeout : void 0, bh = typeof Promise == "function" ? Promise : void 0, xh = typeof requestAnimationFrame == "function" ? requestAnimationFrame : Ic, Kx = typeof queueMicrotask == "function" ? queueMicrotask : typeof bh < "u" ? function(e) {
    return bh.resolve(null).then(e).catch(Yx);
  } : Ic;
  function Yx(e) {
    setTimeout(function() {
      throw e;
    });
  }
  function Oa(e) {
    return e === "head";
  }
  function Sh(e, t) {
    var n = t, i = 0;
    do {
      var r = n.nextSibling;
      if (e.removeChild(n), r && r.nodeType === 8)
        if (n = r.data, n === "/$" || n === "/&") {
          if (i === 0) {
            e.removeChild(r), rl(t);
            return;
          }
          i--;
        } else if (n === "$" || n === "$?" || n === "$~" || n === "$!" || n === "&")
          i++;
        else if (n === "html")
          Zc(
            e.ownerDocument.documentElement
          );
        else if (n === "head") {
          n = e.ownerDocument.head, Zc(n);
          for (var o = n.firstChild; o; ) {
            var d = o.nextSibling, m = o.nodeName;
            o[Sl] || m === "SCRIPT" || m === "STYLE" || m === "LINK" && o.rel.toLowerCase() === "stylesheet" || n.removeChild(o), o = d;
          }
        } else
          n === "body" && Zc(e.ownerDocument.body);
      n = r;
    } while (n);
    rl(t);
  }
  function _h(e, t) {
    var n = e;
    e = 0;
    do {
      var i = n.nextSibling;
      if (n.nodeType === 1 ? t ? (n._stashedDisplay = n.style.display, n.style.display = "none") : (n.style.display = n._stashedDisplay || "", n.getAttribute("style") === "" && n.removeAttribute("style")) : n.nodeType === 3 && (t ? (n._stashedText = n.nodeValue, n.nodeValue = "") : n.nodeValue = n._stashedText || ""), i && i.nodeType === 8)
        if (n = i.data, n === "/$") {
          if (e === 0) break;
          e--;
        } else
          n !== "$" && n !== "$?" && n !== "$~" && n !== "$!" || e++;
      n = i;
    } while (n);
  }
  function Ch(e, t, n) {
    if (t = CSS.escape(t) !== t ? "r-" + btoa(t).replace(/=/g, "") : t, e.style.viewTransitionName = t, n != null && (e.style.viewTransitionClass = n), n = getComputedStyle(e), n.display === "inline") {
      if (t = e.getClientRects(), t.length === 1) var i = 1;
      else
        for (var r = i = 0; r < t.length; r++) {
          var o = t[r];
          0 < o.width && 0 < o.height && i++;
        }
      i === 1 && (e = e.style, e.display = t.length === 1 ? "inline-block" : "block", e.marginTop = "-" + n.paddingTop, e.marginBottom = "-" + n.paddingBottom);
    }
  }
  function Eh(e, t) {
    e = e.style, t = t.style;
    var n = t != null ? t.hasOwnProperty("viewTransitionName") ? t.viewTransitionName : t.hasOwnProperty("view-transition-name") ? t["view-transition-name"] : null : null;
    e.viewTransitionName = n == null || typeof n == "boolean" ? "" : ("" + n).trim(), n = t != null ? t.hasOwnProperty("viewTransitionClass") ? t.viewTransitionClass : t.hasOwnProperty("view-transition-class") ? t["view-transition-class"] : null : null, e.viewTransitionClass = n == null || typeof n == "boolean" ? "" : ("" + n).trim(), e.display === "inline-block" && (t == null ? e.display = e.margin = "" : (n = t.display, e.display = n == null || typeof n == "boolean" ? "" : n, n = t.margin, n != null ? e.margin = n : (n = t.hasOwnProperty("marginTop") ? t.marginTop : t["margin-top"], e.marginTop = n == null || typeof n == "boolean" ? "" : n, t = t.hasOwnProperty("marginBottom") ? t.marginBottom : t["margin-bottom"], e.marginBottom = t == null || typeof t == "boolean" ? "" : t)));
  }
  function Fx(e, t, n) {
    return n = n.ownerDocument.defaultView, {
      rect: e,
      abs: t.position === "absolute" || t.position === "fixed",
      clip: t.clipPath !== "none" || t.overflow !== "visible" || t.filter !== "none" || t.mask !== "none" || t.mask !== "none" || t.borderRadius !== "0px",
      view: 0 <= e.bottom && 0 <= e.right && e.top <= n.innerHeight && e.left <= n.innerWidth
    };
  }
  function kc(e) {
    var t = e.getBoundingClientRect(), n = getComputedStyle(e);
    return Fx(t, n, e);
  }
  function Xx(e) {
    return e.documentElement.clientHeight;
  }
  function Qx(e) {
    this.addEventListener("load", e), this.addEventListener("error", e);
  }
  function $x(e, t, n, i, r, o, d, m, x) {
    var R = t.nodeType === 9 ? t : t.ownerDocument;
    try {
      var H = R.startViewTransition({
        update: function() {
          var w = R.defaultView, A = w.navigation && w.navigation.transition, P = R.fonts.status;
          i();
          var te = [];
          if (P === "loaded" && (Xx(R), R.fonts.status === "loading" && te.push(R.fonts.ready)), P = te.length, e !== null)
            for (var ve = e.suspenseyImages, T = 0, E = 0; E < ve.length; E++) {
              var M = ve[E];
              if (!M.complete) {
                var B = M.getBoundingClientRect();
                if (0 < B.bottom && 0 < B.right && B.top < w.innerHeight && B.left < w.innerWidth) {
                  if (T += Yh(M), T > Io) {
                    te.length = P;
                    break;
                  }
                  M = new Promise(
                    Qx.bind(M)
                  ), te.push(M);
                }
              }
            }
          if (0 < te.length)
            return w = Promise.race([
              Promise.all(te),
              new Promise(function(J) {
                return setTimeout(J, 500);
              })
            ]).then(r, r), (A ? Promise.allSettled([A.finished, w]) : w).then(o, o);
          if (r(), A)
            return A.finished.then(
              o,
              o
            );
          o();
        },
        types: n
      });
      R.__reactViewTransition = H;
      var V = [];
      return H.ready.then(
        function() {
          for (var w = R.documentElement.getAnimations({
            subtree: !0
          }), A = 0; A < w.length; A++) {
            var P = w[A], te = P.effect, ve = te.pseudoElement;
            if (ve != null && ve.startsWith("::view-transition")) {
              V.push(P), P = te.getKeyframes();
              for (var T = ve = void 0, E = !0, M = 0; M < P.length; M++) {
                var B = P[M], J = B.width;
                if (ve === void 0) ve = J;
                else if (ve !== J) {
                  E = !1;
                  break;
                }
                if (J = B.height, T === void 0) T = J;
                else if (T !== J) {
                  E = !1;
                  break;
                }
                delete B.width, delete B.height, B.transform === "none" && delete B.transform;
              }
              E && ve !== void 0 && T !== void 0 && (te.setKeyframes(P), E = getComputedStyle(
                te.target,
                te.pseudoElement
              ), E.width !== ve || E.height !== T) && (E = P[0], E.width = ve, E.height = T, E = P[P.length - 1], E.width = ve, E.height = T, te.setKeyframes(P));
            }
          }
          d();
        },
        function(w) {
          R.__reactViewTransition === H && (R.__reactViewTransition = null);
          try {
            if (typeof w == "object" && w !== null)
              switch (w.name) {
                case "InvalidStateError":
                  (w.message === "View transition was skipped because document visibility state is hidden." || w.message === "Skipping view transition because document visibility state has become hidden." || w.message === "Skipping view transition because viewport size changed." || w.message === "Transition was aborted because of invalid state") && (w = null);
              }
            w !== null && x(w);
          } finally {
            i(), r(), d();
          }
        }
      ), H.finished.finally(function() {
        for (var w = 0; w < V.length; w++)
          V[w].cancel();
        R.__reactViewTransition === H && (R.__reactViewTransition = null), m();
      }), H;
    } catch {
      return i(), r(), d(), null;
    }
  }
  function di(e, t) {
    this._scope = document.documentElement, this._selector = "::view-transition-" + e + "(" + t + ")";
  }
  di.prototype.animate = function(e, t) {
    return t = typeof t == "number" ? { duration: t } : G({}, t), t.pseudoElement = this._selector, this._scope.animate(e, t);
  }, di.prototype.getAnimations = function() {
    for (var e = this._scope, t = this._selector, n = e.getAnimations({ subtree: !0 }), i = [], r = 0; r < n.length; r++) {
      var o = n[r].effect;
      o !== null && o.target === e && o.pseudoElement === t && i.push(n[r]);
    }
    return i;
  }, di.prototype.getComputedStyle = function() {
    return getComputedStyle(this._scope, this._selector);
  };
  function zh(e) {
    return {
      name: e,
      group: new di("group", e),
      imagePair: new di("image-pair", e),
      old: new di("old", e),
      new: new di("new", e)
    };
  }
  function Xt(e) {
    this._fragmentFiber = e, this._observers = this._eventListeners = null;
  }
  Xt.prototype.addEventListener = function(e, t, n) {
    var i = null, r = null;
    if (!(n != null && typeof n != "boolean" && (i = n.signal || null, i !== null && i.aborted))) {
      this._eventListeners === null && (this._eventListeners = []);
      var o = this._eventListeners;
      if (Th(o, e, t, n) === -1) {
        var d = this, m = t;
        n != null && typeof n != "boolean" && n.once === !0 && (m = function(x) {
          d.removeEventListener(
            e,
            t,
            n
          ), typeof t == "function" ? t.call(this, x) : t.handleEvent(x);
        }), i !== null && (r = d.removeEventListener.bind(
          d,
          e,
          t,
          n
        ), i.addEventListener("abort", r, { once: !0 }), r = i.removeEventListener.bind(i, "abort", r)), i = el(n), o.push({
          type: e,
          listener: t,
          optionsOrUseCapture: n,
          attachedListener: m,
          cleanup: r
        }), v(
          this._fragmentFiber.child,
          !1,
          Zx,
          e,
          m,
          i
        );
      }
      this._eventListeners = o;
    }
  };
  function Zx(e, t, n, i) {
    return L(e).addEventListener(
      t,
      n,
      i
    ), !1;
  }
  Xt.prototype.removeEventListener = function(e, t, n) {
    var i = this._eventListeners;
    if (i !== null && (t = Th(
      i,
      e,
      t,
      n
    ), t !== -1)) {
      var r = i[t];
      n = r.attachedListener;
      var o = r.cleanup;
      r = el(r.optionsOrUseCapture), v(
        this._fragmentFiber.child,
        !1,
        Px,
        e,
        n,
        r
      ), i.splice(t, 1), o !== null && o();
    }
  };
  function Px(e, t, n, i) {
    return L(e).removeEventListener(
      t,
      n,
      i
    ), !1;
  }
  function el(e) {
    return e != null && typeof e != "boolean" && (e.once === !0 || e.signal instanceof AbortSignal) ? { capture: e.capture, passive: e.passive } : e;
  }
  function wh(e) {
    return e == null ? "c=0" : typeof e == "boolean" ? "c=" + (e ? "1" : "0") : "c=" + (e.capture ? "1" : "0");
  }
  function Th(e, t, n, i) {
    if (e.length === 0) return -1;
    i = wh(i);
    for (var r = 0; r < e.length; r++) {
      var o = e[r];
      if (o.type === t && o.listener === n && wh(o.optionsOrUseCapture) === i)
        return r;
    }
    return -1;
  }
  Xt.prototype.dispatchEvent = function(e) {
    var t = C(
      this._fragmentFiber
    );
    if (t === null) return !0;
    t = L(t);
    var n = this._eventListeners;
    if (n !== null && 0 < n.length || !e.bubbles) {
      var i = t.nodeType === 9 ? t.createComment("") : document.createTextNode("");
      if (n)
        for (var r = 0; r < n.length; r++) {
          var o = n[r];
          i.addEventListener(
            o.type,
            o.attachedListener,
            el(o.optionsOrUseCapture)
          );
        }
      if (t.appendChild(i), e = i.dispatchEvent(e), n)
        for (r = 0; r < n.length; r++)
          o = n[r], i.removeEventListener(
            o.type,
            o.attachedListener,
            el(o.optionsOrUseCapture)
          );
      return t.removeChild(i), e;
    }
    return t.dispatchEvent(e);
  }, Xt.prototype.focus = function(e) {
    v(
      this._fragmentFiber.child,
      !0,
      Rh,
      e,
      void 0,
      void 0
    );
  };
  function Rh(e, t) {
    return e.tag === 6 ? !1 : (e = L(e), sS(e, t));
  }
  Xt.prototype.focusLast = function(e) {
    var t = [];
    v(
      this._fragmentFiber.child,
      !0,
      Kc,
      t,
      void 0,
      void 0
    );
    for (var n = t.length - 1; 0 <= n && !Rh(t[n], e); n--) ;
  };
  function Kc(e, t) {
    return t.push(e), !1;
  }
  Xt.prototype.blur = function() {
    var e = C(
      this._fragmentFiber
    );
    e !== null && (e = L(e), e = ar(e).activeElement, e !== null && v(
      this._fragmentFiber.child,
      !1,
      Jx,
      e,
      void 0,
      void 0
    ));
  };
  function Jx(e, t) {
    return e.tag === 6 ? !1 : (e = L(e), e === t || e.contains(t) ? (t.blur(), !0) : !1);
  }
  Xt.prototype.observeUsing = function(e) {
    this._observers === null && (this._observers = /* @__PURE__ */ new Set()), this._observers.add(e), v(
      this._fragmentFiber.child,
      !1,
      Wx,
      e,
      void 0,
      void 0
    );
  };
  function Wx(e, t) {
    return e.tag === 6 || (e = L(e), t.observe(e)), !1;
  }
  Xt.prototype.unobserveUsing = function(e) {
    var t = this._observers;
    if (t !== null && t.has(e)) {
      t.delete(e), v(
        this._fragmentFiber.child,
        !1,
        eS,
        e,
        void 0,
        void 0
      );
      for (var n = t = 0; n < mn.length; n++) {
        var i = mn[n];
        i.fragmentInstance === this && i.observer === e ? e.unobserve(i.instance) : mn[t++] = i;
      }
      mn.length = t;
    }
  };
  function eS(e, t) {
    return e.tag === 6 || (e = L(e), t.unobserve(e)), !1;
  }
  var mn = [], Yc = !1;
  function tS(e, t, n) {
    mn.push({
      fragmentInstance: e,
      observer: t,
      instance: n
    }), Yc || (Yc = !0, cS(function() {
      Yc = !1;
      var i = mn;
      mn = [];
      for (var r = 0; r < i.length; r++) {
        var o = i[r];
        o.observer.unobserve(o.instance);
      }
    }));
  }
  Xt.prototype.getClientRects = function() {
    var e = [];
    return v(
      this._fragmentFiber.child,
      !1,
      nS,
      e,
      void 0,
      void 0
    ), e;
  };
  function nS(e, t) {
    if (e.tag === 6) {
      e = e.stateNode;
      var n = e.ownerDocument.createRange();
      n.selectNodeContents(e), t.push.apply(t, n.getClientRects());
    } else
      e = L(e), t.push.apply(t, e.getClientRects());
    return !1;
  }
  Xt.prototype.getRootNode = function(e) {
    var t = C(
      this._fragmentFiber
    );
    return t === null ? this : L(t).getRootNode(e);
  }, Xt.prototype.compareDocumentPosition = function(e) {
    var t = C(
      this._fragmentFiber
    );
    if (t === null) return Node.DOCUMENT_POSITION_DISCONNECTED;
    var n = [];
    v(
      this._fragmentFiber.child,
      !1,
      Kc,
      n,
      void 0,
      void 0
    );
    var i = L(t);
    if (n.length === 0) {
      if (n = i, D(this._fragmentFiber)) {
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
      var r = i = n.compareDocumentPosition(e);
      return n === e ? r = Node.DOCUMENT_POSITION_CONTAINS : i & Node.DOCUMENT_POSITION_CONTAINED_BY && (n = U(t)[1], n === null ? r = Node.DOCUMENT_POSITION_PRECEDING : (e = L(n).compareDocumentPosition(
        e
      ), r = e === 0 || e & Node.DOCUMENT_POSITION_FOLLOWING ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING)), r |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
    }
    t = L(n[0]), r = L(n[n.length - 1]);
    var o = D(this._fragmentFiber) ? t.parentElement : i;
    if (o == null)
      return Node.DOCUMENT_POSITION_DISCONNECTED;
    i = o.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_CONTAINED_BY, o = o.compareDocumentPosition(r) & Node.DOCUMENT_POSITION_CONTAINED_BY;
    var d = t.compareDocumentPosition(e), m = r.compareDocumentPosition(e), x = d & Node.DOCUMENT_POSITION_CONTAINED_BY || m & Node.DOCUMENT_POSITION_CONTAINED_BY;
    return m = i && o && d & Node.DOCUMENT_POSITION_FOLLOWING && m & Node.DOCUMENT_POSITION_PRECEDING, t = i && t === e || o && r === e || x || m ? Node.DOCUMENT_POSITION_CONTAINED_BY : !i && t === e || !o && r === e ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : d, t & Node.DOCUMENT_POSITION_DISCONNECTED || t & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || aS(
      t,
      this._fragmentFiber,
      n[0],
      n[n.length - 1],
      e
    ) ? t : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
  };
  function aS(e, t, n, i, r) {
    var o = Ka(r);
    if (e & Node.DOCUMENT_POSITION_CONTAINED_BY) {
      if (n = !!o)
        e: {
          for (; o !== null; ) {
            if (o.tag === 7 && (o === t || o.alternate === t)) {
              n = !0;
              break e;
            }
            o = o.return;
          }
          n = !1;
        }
      return n;
    }
    if (e & Node.DOCUMENT_POSITION_CONTAINS) {
      if (o === null)
        return o = r.ownerDocument, r === o || r === o.documentElement || r === o.body;
      e: {
        for (o = t, t = C(t); o !== null; ) {
          if (!(o.tag !== 5 && o.tag !== 3 && o.tag !== 27 || o !== t && o.alternate !== t)) {
            o = !0;
            break e;
          }
          o = o.return;
        }
        o = !1;
      }
      return o;
    }
    return e & Node.DOCUMENT_POSITION_PRECEDING ? ((t = !!o) && !(t = o === n) && (t = K(
      n,
      o,
      j
    ), t === null ? t = !1 : (v(
      t,
      !0,
      k,
      o,
      n
    ), o = N, N = null, t = o !== null)), t) : e & Node.DOCUMENT_POSITION_FOLLOWING ? ((t = !!o) && !(t = o === i) && (t = K(
      i,
      o,
      j
    ), t === null ? t = !1 : (v(
      t,
      !0,
      W,
      o,
      i
    ), o = N, Y = N = null, t = o !== null)), t) : !1;
  }
  function Oh(e, t) {
    var n = e.ownerDocument.createRange();
    n.selectNodeContents(e), e = n.getBoundingClientRect(), window.scrollTo(
      window.scrollX + e.left,
      t ? window.scrollY + e.top : window.scrollY + e.bottom - window.innerHeight
    );
  }
  Xt.prototype.scrollIntoView = function(e) {
    if (typeof e == "object") throw Error(s(566));
    var t = [];
    v(
      this._fragmentFiber.child,
      !1,
      Kc,
      t,
      void 0,
      void 0
    );
    var n = e !== !1;
    if (t.length === 0) {
      var i = U(
        this._fragmentFiber
      );
      if (i = n ? i[1] || i[0] || C(this._fragmentFiber) : i[0] || i[1], i === null) return;
      if (i.tag === 6) {
        e = L(i), Oh(e, n);
        return;
      }
      if (i = L(i), i.nodeType !== 9) {
        if (i.nodeType === 11) {
          n = "host" in i ? i.host : null, n !== null && n.scrollIntoView(e);
          return;
        }
        i.scrollIntoView(e);
      }
    }
    for (i = n ? t.length - 1 : 0; i !== (n ? -1 : t.length); ) {
      var r = t[i];
      r.tag === 6 ? (r = L(r), Oh(r, n)) : L(r).scrollIntoView(e), i += n ? -1 : 1;
    }
  };
  function iS(e, t) {
    return e = L(e), Dh(e, t), !1;
  }
  function Dh(e, t) {
    e.reactFragments == null && (e.reactFragments = /* @__PURE__ */ new Set()), e.reactFragments.add(t);
  }
  function Mh(e, t) {
    var n = t._eventListeners;
    if (n !== null)
      for (var i = 0; i < n.length; i++) {
        var r = n[i];
        e.addEventListener(
          r.type,
          r.attachedListener,
          el(r.optionsOrUseCapture)
        );
      }
    e.nodeType !== 3 && (n = t._observers, n !== null && n.forEach(function(o) {
      for (var d = 0, m = 0; m < mn.length; m++) {
        var x = mn[m];
        (x.fragmentInstance !== t || x.observer !== o || x.instance !== e) && (mn[d++] = x);
      }
      mn.length = d, o.observe(e);
    }), Dh(e, t));
  }
  function lS(e, t) {
    var n = t._eventListeners;
    if (n !== null)
      for (var i = 0; i < n.length; i++) {
        var r = n[i];
        e.removeEventListener(
          r.type,
          r.attachedListener,
          el(r.optionsOrUseCapture)
        );
      }
    e.nodeType !== 3 && (n = t._observers, n !== null && n.forEach(function(o) {
      typeof o.rootMargin == "string" ? tS(
        t,
        o,
        e
      ) : o.unobserve(e);
    }), e.reactFragments != null && e.reactFragments.delete(t));
  }
  function Fc(e) {
    var t = e.firstChild;
    for (t && t.nodeType === 10 && (t = t.nextSibling); t; ) {
      var n = t;
      switch (t = t.nextSibling, n.nodeName) {
        case "HTML":
        case "HEAD":
        case "BODY":
          Fc(n), Or(n);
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
  function rS(e, t, n, i) {
    for (; e.nodeType === 1; ) {
      var r = n;
      if (e.nodeName.toLowerCase() !== t.toLowerCase()) {
        if (!i && (e.nodeName !== "INPUT" || e.type !== "hidden"))
          break;
      } else if (i) {
        if (!e[Sl])
          switch (t) {
            case "meta":
              if (!e.hasAttribute("itemprop")) break;
              return e;
            case "link":
              if (o = e.getAttribute("rel"), o === "stylesheet" && e.hasAttribute("data-precedence"))
                break;
              if (o !== r.rel || e.getAttribute("href") !== (r.href == null || r.href === "" ? null : r.href) || e.getAttribute("crossorigin") !== (r.crossOrigin == null ? null : r.crossOrigin) || e.getAttribute("title") !== (r.title == null ? null : r.title))
                break;
              return e;
            case "style":
              if (e.hasAttribute("data-precedence")) break;
              return e;
            case "script":
              if (o = e.getAttribute("src"), (o !== (r.src == null ? null : r.src) || e.getAttribute("type") !== (r.type == null ? null : r.type) || e.getAttribute("crossorigin") !== (r.crossOrigin == null ? null : r.crossOrigin)) && o && e.hasAttribute("async") && !e.hasAttribute("itemprop"))
                break;
              return e;
            default:
              return e;
          }
      } else if (t === "input" && e.type === "hidden") {
        var o = r.name == null ? null : "" + r.name;
        if (r.type === "hidden" && e.getAttribute("name") === o)
          return e;
      } else return e;
      if (e = rn(e.nextSibling), e === null) break;
    }
    return null;
  }
  function oS(e, t, n) {
    if (t === "") return null;
    for (; e.nodeType !== 3; )
      if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !n || (e = rn(e.nextSibling), e === null)) return null;
    return e;
  }
  function Ah(e, t) {
    for (; e.nodeType !== 8; )
      if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !t || (e = rn(e.nextSibling), e === null)) return null;
    return e;
  }
  function Xc(e) {
    return e.data === "$?" || e.data === "$~";
  }
  function Qc(e) {
    return e.data === "$!" || e.data === "$?" && e.ownerDocument.readyState !== "loading";
  }
  function uS(e, t) {
    var n = e.ownerDocument;
    if (e.data === "$~") e._reactRetry = t;
    else if (e.data !== "$?" || n.readyState !== "loading")
      t();
    else {
      var i = function() {
        t(), n.removeEventListener("DOMContentLoaded", i);
      };
      n.addEventListener("DOMContentLoaded", i), e._reactRetry = i;
    }
  }
  function rn(e) {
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
  var $c = null;
  function Nh(e) {
    e = e.nextSibling;
    for (var t = 0; e; ) {
      if (e.nodeType === 8) {
        var n = e.data;
        if (n === "/$" || n === "/&") {
          if (t === 0)
            return rn(e.nextSibling);
          t--;
        } else
          n !== "$" && n !== "$!" && n !== "$?" && n !== "$~" && n !== "&" || t++;
      }
      e = e.nextSibling;
    }
    return null;
  }
  function jh(e) {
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
  function sS(e, t) {
    function n() {
      i = !0;
    }
    if (e.ownerDocument.activeElement === e) return !0;
    var i = !1;
    try {
      e.ownerDocument.addEventListener("focus", n, !0), (e.focus || HTMLElement.prototype.focus).call(e, t);
    } finally {
      e.ownerDocument.removeEventListener("focus", n, !0);
    }
    return i;
  }
  function cS(e) {
    xh(function() {
      xh(function(t) {
        return e(t);
      });
    });
  }
  function Hh(e, t, n) {
    switch (t = ar(n), e) {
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
  function Uh(e, t, n) {
    for (var i in n) {
      var r = n[i];
      n.hasOwnProperty(i) && r != null && Ue(e, t, i, null, Vx, r);
    }
    n.dangerouslySetInnerHTML != null && (e.textContent = ""), e.onclick === xn && (e.onclick = null), Or(e);
  }
  function Zc(e) {
    for (var t = e.attributes; t.length; )
      e.removeAttributeNode(t[0]);
    Or(e);
  }
  var on = /* @__PURE__ */ new Map(), Lh = /* @__PURE__ */ new Set();
  function ir(e) {
    if (typeof e.getRootNode == "function") {
      var t = e.getRootNode();
      if (t.nodeType === 9 || t.nodeType === 11) return t;
    }
    return e.nodeType === 9 ? e : e.ownerDocument;
  }
  var $n = re.d;
  re.d = {
    f: dS,
    r: fS,
    D: gS,
    C: pS,
    L: mS,
    m: hS,
    X: yS,
    S: vS,
    M: bS
  };
  function dS() {
    var e = $n.f(), t = No();
    return e || t;
  }
  function fS(e) {
    var t = bi(e);
    t !== null && t.tag === 5 && t.type === "form" ? Vp(t) : $n.r(e);
  }
  var tl = typeof document > "u" ? null : document;
  function Bh(e, t, n) {
    var i = tl;
    if (i && typeof t == "string" && t) {
      var r = Jt(t);
      r = 'link[rel="' + e + '"][href="' + r + '"]', typeof n == "string" && (r += '[crossorigin="' + n + '"]'), Lh.has(r) || (Lh.add(r), e = { rel: e, crossOrigin: n, href: t }, i.querySelector(r) === null && (t = i.createElement("link"), yt(t, "link", e), ot(t), i.head.appendChild(t)));
    }
  }
  function gS(e) {
    $n.D(e), Bh("dns-prefetch", e, null);
  }
  function pS(e, t) {
    $n.C(e, t), Bh("preconnect", e, t);
  }
  function mS(e, t, n) {
    $n.L(e, t, n);
    var i = tl;
    if (i && e && t) {
      var r = 'link[rel="preload"][as="' + Jt(t) + '"]';
      t === "image" && n && n.imageSrcSet ? (r += '[imagesrcset="' + Jt(
        n.imageSrcSet
      ) + '"]', typeof n.imageSizes == "string" && (r += '[imagesizes="' + Jt(
        n.imageSizes
      ) + '"]')) : r += '[href="' + Jt(e) + '"]';
      var o = r;
      switch (t) {
        case "style":
          o = nl(e);
          break;
        case "script":
          o = al(e);
      }
      if (!(on.has(o) || (e = G(
        {
          rel: "preload",
          href: t === "image" && n && n.imageSrcSet ? void 0 : e,
          as: t
        },
        n
      ), on.set(o, e), i.querySelector(r) !== null || t === "style" && i.querySelector(lr(o)) || t === "script" && i.querySelector(rr(o))))) {
        var d = i.createElement("link");
        yt(d, "link", e), t === "style" && (d[Rr] = !0, d.onload = d.onerror = function() {
          Pf(d);
        }), ot(d), i.head.appendChild(d);
      }
    }
  }
  function hS(e, t) {
    $n.m(e, t);
    var n = tl;
    if (n && e) {
      var i = t && typeof t.as == "string" ? t.as : "script", r = 'link[rel="modulepreload"][as="' + Jt(i) + '"][href="' + Jt(e) + '"]', o = r;
      switch (i) {
        case "audioworklet":
        case "paintworklet":
        case "serviceworker":
        case "sharedworker":
        case "worker":
        case "script":
          o = al(e);
      }
      if (!on.has(o) && (e = G({ rel: "modulepreload", href: e }, t), on.set(o, e), n.querySelector(r) === null)) {
        switch (i) {
          case "audioworklet":
          case "paintworklet":
          case "serviceworker":
          case "sharedworker":
          case "worker":
          case "script":
            if (n.querySelector(rr(o)))
              return;
        }
        i = n.createElement("link"), yt(i, "link", e), ot(i), n.head.appendChild(i);
      }
    }
  }
  function vS(e, t, n) {
    $n.S(e, t, n);
    var i = tl;
    if (i && e) {
      var r = xi(i).hoistableStyles, o = nl(e);
      t = t || "default";
      var d = r.get(o);
      if (!d) {
        var m = { loading: 0, preload: null };
        if (d = i.querySelector(
          lr(o)
        ))
          m.loading = 5;
        else {
          e = G(
            { rel: "stylesheet", href: e, "data-precedence": t },
            n
          ), (n = on.get(o)) && Pc(e, n);
          var x = d = i.createElement("link");
          ot(x), yt(x, "link", e), x._p = new Promise(function(R, H) {
            x.onload = R, x.onerror = H;
          }), x.addEventListener("load", function() {
            m.loading |= 1;
          }), x.addEventListener("error", function() {
            m.loading |= 2;
          }), m.loading |= 4, qo(d, t, i);
        }
        d = {
          type: "stylesheet",
          instance: d,
          count: 1,
          state: m
        }, r.set(o, d);
      }
    }
  }
  function yS(e, t) {
    $n.X(e, t);
    var n = tl;
    if (n && e) {
      var i = xi(n).hoistableScripts, r = al(e), o = i.get(r);
      o || (o = n.querySelector(rr(r)), o || (e = G({ src: e, async: !0 }, t), (t = on.get(r)) && Jc(e, t), o = n.createElement("script"), ot(o), yt(o, "link", e), n.head.appendChild(o)), o = {
        type: "script",
        instance: o,
        count: 1,
        state: null
      }, i.set(r, o));
    }
  }
  function bS(e, t) {
    $n.M(e, t);
    var n = tl;
    if (n && e) {
      var i = xi(n).hoistableScripts, r = al(e), o = i.get(r);
      o || (o = n.querySelector(rr(r)), o || (e = G({ src: e, async: !0, type: "module" }, t), (t = on.get(r)) && Jc(e, t), o = n.createElement("script"), ot(o), yt(o, "link", e), n.head.appendChild(o)), o = {
        type: "script",
        instance: o,
        count: 1,
        state: null
      }, i.set(r, o));
    }
  }
  function Vh(e, t, n, i) {
    var r = (r = bn.current) ? ir(r) : null;
    if (!r) throw Error(s(446));
    switch (e) {
      case "meta":
      case "title":
        return null;
      case "style":
        return typeof n.precedence == "string" && typeof n.href == "string" ? (n = nl(n.href), t = xi(
          r
        ).hoistableStyles, i = t.get(n), i || (i = {
          type: "style",
          instance: null,
          count: 0,
          state: null
        }, t.set(n, i)), i) : { type: "void", instance: null, count: 0, state: null };
      case "link":
        if (n.rel === "stylesheet" && typeof n.href == "string" && typeof n.precedence == "string") {
          e = nl(n.href);
          var o = xi(
            r
          ).hoistableStyles, d = o.get(e);
          if (d || (r = r.ownerDocument || r, d = {
            type: "stylesheet",
            instance: null,
            count: 0,
            state: { loading: 0, preload: null }
          }, o.set(e, d), (o = r.querySelector(
            lr(e)
          )) ? o._p || (d.instance = o, d.state.loading = 5) : (o = on.get(e), o || (o = {
            rel: "preload",
            as: "style",
            href: n.href,
            crossOrigin: n.crossOrigin,
            integrity: n.integrity,
            media: n.media,
            hrefLang: n.hrefLang,
            referrerPolicy: n.referrerPolicy
          }, on.set(e, o)), xS(
            r,
            e,
            o,
            d.state
          ))), t && i === null)
            throw Error(s(528, ""));
          return d;
        }
        if (t && i !== null)
          throw Error(s(529, ""));
        return null;
      case "script":
        return t = n.async, n = n.src, typeof n == "string" && t && typeof t != "function" && typeof t != "symbol" ? (n = al(n), t = xi(
          r
        ).hoistableScripts, i = t.get(n), i || (i = {
          type: "script",
          instance: null,
          count: 0,
          state: null
        }, t.set(n, i)), i) : { type: "void", instance: null, count: 0, state: null };
      default:
        throw Error(s(444, e));
    }
  }
  function nl(e) {
    return 'href="' + Jt(e) + '"';
  }
  function lr(e) {
    return 'link[rel="stylesheet"][' + e + "]";
  }
  function qh(e) {
    return G({}, e, {
      "data-precedence": e.precedence,
      precedence: null
    });
  }
  function xS(e, t, n, i) {
    if (t = e.querySelector(
      'link[rel="preload"][as="style"][' + t + "]"
    )) {
      if (t[Rr] !== !0) {
        i.loading = 1;
        return;
      }
    } else
      t = e.createElement("link"), t[Rr] = !0, t.onload = t.onerror = Pf.bind(null, t), yt(t, "link", n), ot(t), e.head.appendChild(t);
    i.preload = t, t.addEventListener("load", function() {
      return i.loading |= 1;
    }), t.addEventListener("error", function() {
      return i.loading |= 2;
    });
  }
  function al(e) {
    return '[src="' + Jt(e) + '"]';
  }
  function rr(e) {
    return "script[async]" + e;
  }
  function Gh(e, t, n) {
    if (t.count++, t.instance === null)
      switch (t.type) {
        case "style":
          var i = e.querySelector(
            'style[data-href~="' + Jt(n.href) + '"]'
          );
          if (i)
            return t.instance = i, ot(i), i;
          var r = G({}, n, {
            "data-href": n.href,
            "data-precedence": n.precedence,
            href: null,
            precedence: null
          });
          return i = (e.ownerDocument || e).createElement(
            "style"
          ), ot(i), yt(i, "style", r), qo(i, n.precedence, e), t.instance = i;
        case "stylesheet":
          r = nl(n.href);
          var o = e.querySelector(
            lr(r)
          );
          if (o)
            return t.state.loading |= 4, t.instance = o, ot(o), o;
          i = qh(n), (r = on.get(r)) && Pc(i, r), o = (e.ownerDocument || e).createElement("link"), ot(o);
          var d = o;
          return d._p = new Promise(function(m, x) {
            d.onload = m, d.onerror = x;
          }), yt(o, "link", i), t.state.loading |= 4, qo(o, n.precedence, e), t.instance = o;
        case "script":
          return o = al(n.src), (r = e.querySelector(
            rr(o)
          )) ? (t.instance = r, ot(r), r) : (i = n, (r = on.get(o)) && (i = G({}, n), Jc(i, r)), e = e.ownerDocument || e, r = e.createElement("script"), ot(r), yt(r, "link", i), e.head.appendChild(r), t.instance = r);
        case "void":
          return null;
        default:
          throw Error(s(443, t.type));
      }
    else
      t.type === "stylesheet" && (t.state.loading & 4) === 0 && (i = t.instance, t.state.loading |= 4, qo(i, n.precedence, e));
    return t.instance;
  }
  function qo(e, t, n) {
    for (var i = n.querySelectorAll(
      'link[rel="stylesheet"][data-precedence],style[data-precedence]'
    ), r = i.length ? i[i.length - 1] : null, o = r, d = 0; d < i.length; d++) {
      var m = i[d];
      if (m.dataset.precedence === t) o = m;
      else if (o !== r) break;
    }
    o ? o.parentNode.insertBefore(e, o.nextSibling) : (t = n.nodeType === 9 ? n.head : n, t.insertBefore(e, t.firstChild));
  }
  function Pc(e, t) {
    e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.title == null && (e.title = t.title);
  }
  function Jc(e, t) {
    e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.integrity == null && (e.integrity = t.integrity);
  }
  var Go = null;
  function Ih(e, t, n) {
    if (Go === null) {
      var i = /* @__PURE__ */ new Map(), r = Go = /* @__PURE__ */ new Map();
      r.set(n, i);
    } else
      r = Go, i = r.get(n), i || (i = /* @__PURE__ */ new Map(), r.set(n, i));
    if (i.has(e)) return i;
    for (i.set(e, null), n = n.getElementsByTagName(e), r = 0; r < n.length; r++) {
      var o = n[r];
      if (!(o[Sl] || o[gt] || e === "link" && o.getAttribute("rel") === "stylesheet") && o.namespaceURI !== "http://www.w3.org/2000/svg") {
        var d = o.getAttribute(t) || "";
        d = e + d;
        var m = i.get(d);
        m ? m.push(o) : i.set(d, [o]);
      }
    }
    return i;
  }
  function Wc(e, t, n) {
    e = e.ownerDocument || e, e.head.insertBefore(
      n,
      t === "title" ? e.querySelector("head > title") : null
    );
  }
  function SS(e, t, n) {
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
  function kh(e, t) {
    return e === "img" && t.src != null && t.src !== "" && t.onLoad == null && t.loading !== "lazy";
  }
  function Kh(e) {
    return !(e.type === "stylesheet" && (e.state.loading & 3) === 0);
  }
  function Yh(e) {
    return (e.width || 100) * (e.height || 100) * (typeof devicePixelRatio == "number" ? devicePixelRatio : 1) * 0.25;
  }
  function Fh(e, t) {
    typeof t.decode == "function" && (e.imgCount++, t.complete || (e.imgBytes += Yh(t), e.suspenseyImages.push(t)), e = ES.bind(e), t.decode().then(e, e));
  }
  function _S(e, t, n, i) {
    if (n.type === "stylesheet" && (typeof i.media != "string" || matchMedia(i.media).matches !== !1) && (n.state.loading & 4) === 0) {
      if (n.instance === null) {
        var r = nl(i.href), o = t.querySelector(
          lr(r)
        );
        if (o) {
          t = o._p, t !== null && typeof t == "object" && typeof t.then == "function" && (e.count++, e = or.bind(e), t.then(e, e)), n.state.loading |= 4, n.instance = o, ot(o);
          return;
        }
        o = t.ownerDocument || t, i = qh(i), (r = on.get(r)) && Pc(i, r), o = o.createElement("link"), ot(o);
        var d = o;
        d._p = new Promise(function(m, x) {
          d.onload = m, d.onerror = x;
        }), yt(o, "link", i), n.instance = o;
      }
      e.stylesheets === null && (e.stylesheets = /* @__PURE__ */ new Map()), e.stylesheets.set(n, t), (t = n.state.preload) && (n.state.loading & 3) === 0 && (e.count++, n = or.bind(e), t.addEventListener("load", n), t.addEventListener("error", n));
    }
  }
  var Io = 0;
  function CS(e, t) {
    return e.stylesheets && e.count === 0 && Ko(e, e.stylesheets), 0 < e.count || 0 < e.imgCount ? function(n) {
      var i = setTimeout(function() {
        if (e.stylesheets && Ko(e, e.stylesheets), e.unsuspend) {
          var o = e.unsuspend;
          e.unsuspend = null, o();
        }
      }, 6e4 + t);
      0 < e.imgBytes && Io === 0 && (Io = 62500 * Gx());
      var r = setTimeout(
        function() {
          if (e.waitingForImages = !1, e.count === 0 && (e.stylesheets && Ko(e, e.stylesheets), e.unsuspend)) {
            var o = e.unsuspend;
            e.unsuspend = null, o();
          }
        },
        (e.imgBytes > Io ? 50 : 800) + t
      );
      return e.unsuspend = n, function() {
        e.unsuspend = null, clearTimeout(i), clearTimeout(r);
      };
    } : null;
  }
  function Xh(e) {
    if (e.count === 0 && (e.imgCount === 0 || !e.waitingForImages)) {
      if (e.stylesheets) Ko(e, e.stylesheets);
      else if (e.unsuspend) {
        var t = e.unsuspend;
        e.unsuspend = null, t();
      }
    }
  }
  function or() {
    this.count--, Xh(this);
  }
  function ES() {
    this.imgCount--, Xh(this);
  }
  var ko = null;
  function Ko(e, t) {
    e.stylesheets = null, e.unsuspend !== null && (e.count++, ko = /* @__PURE__ */ new Map(), t.forEach(zS, e), ko = null, or.call(e));
  }
  function zS(e, t) {
    if (!(t.state.loading & 4)) {
      var n = ko.get(e);
      if (n) var i = n.get(null);
      else {
        n = /* @__PURE__ */ new Map(), ko.set(e, n);
        for (var r = e.querySelectorAll(
          "link[data-precedence],style[data-precedence]"
        ), o = 0; o < r.length; o++) {
          var d = r[o];
          (d.nodeName === "LINK" || d.getAttribute("media") !== "not all") && (n.set(d.dataset.precedence, d), i = d);
        }
        i && n.set(null, i);
      }
      r = t.instance, d = r.getAttribute("data-precedence"), o = n.get(d) || i, o === i && n.set(null, r), n.set(d, r), this.count++, i = or.bind(this), r.addEventListener("load", i), r.addEventListener("error", i), o ? o.parentNode.insertBefore(r, o.nextSibling) : (e = e.nodeType === 9 ? e.head : e, e.insertBefore(r, e.firstChild)), t.state.loading |= 4;
    }
  }
  var il = {
    $$typeof: De,
    Provider: null,
    Consumer: null,
    _currentValue: dt,
    _currentValue2: dt,
    _threadCount: 0
  };
  function wS(e, t, n, i, r, o, d, m, x) {
    this.tag = 1, this.containerInfo = e, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = Nu(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = Nu(0), this.hiddenUpdates = Nu(null), this.identifierPrefix = i, this.onUncaughtError = r, this.onCaughtError = o, this.onRecoverableError = d, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = x, this.transitionTypes = null, this.incompleteTransitions = /* @__PURE__ */ new Map();
  }
  function Qh(e, t, n, i, r, o, d, m, x, R, H, V) {
    return e = new wS(
      e,
      t,
      n,
      d,
      x,
      R,
      H,
      V,
      m
    ), t = 1, o === !0 && (t |= 24), o = Dt(3, null, null, t), e.current = o, o.stateNode = e, t = ps(), t.refCount++, e.pooledCache = t, t.refCount++, o.memoizedState = {
      element: i,
      isDehydrated: n,
      cache: t
    }, ys(o), e;
  }
  function $h(e) {
    return e ? (e = Di, e) : Di;
  }
  function Zh(e, t, n, i, r, o) {
    r = $h(r), i.context === null ? i.context = r : i.pendingContext = r, i = va(t), i.payload = { element: n }, o = o === void 0 ? null : o, o !== null && (i.callback = o), n = ya(e, i, t), n !== null && (jt(n, e, t), Bl(n, e, t));
  }
  function Ph(e, t) {
    if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
      var n = e.retryLane;
      e.retryLane = n !== 0 && n < t ? n : t;
    }
  }
  function ed(e, t) {
    Ph(e, t), (e = e.alternate) && Ph(e, t);
  }
  function Jh(e) {
    if (e.tag === 13 || e.tag === 31) {
      var t = Qa(e, 67108864);
      t !== null && jt(t, e, 67108864), ed(e, 67108864);
    }
  }
  function Wh(e) {
    if (e.tag === 13 || e.tag === 31) {
      var t = Ft();
      t = ju(t);
      var n = Qa(e, t);
      n !== null && jt(n, e, t), ed(e, t);
    }
  }
  var ll = !0;
  function TS(e, t, n, i) {
    var r = ee.T;
    ee.T = null;
    var o = re.p;
    try {
      re.p = 2, td(e, t, n, i);
    } finally {
      re.p = o, ee.T = r;
    }
  }
  function RS(e, t, n, i) {
    var r = ee.T;
    ee.T = null;
    var o = re.p;
    try {
      re.p = 8, td(e, t, n, i);
    } finally {
      re.p = o, ee.T = r;
    }
  }
  function td(e, t, n, i) {
    if (ll) {
      var r = nd(i);
      if (r === null)
        Uc(
          e,
          t,
          i,
          Yo,
          n
        ), tv(e, i);
      else if (DS(
        r,
        e,
        t,
        n,
        i
      ))
        i.stopPropagation();
      else if (tv(e, i), t & 4 && -1 < OS.indexOf(e)) {
        for (; r !== null; ) {
          var o = bi(r);
          if (o !== null)
            switch (o.tag) {
              case 3:
                if (o = o.stateNode, o.current.memoizedState.isDehydrated) {
                  var d = ka(o.pendingLanes);
                  if (d !== 0) {
                    var m = o;
                    for (m.pendingLanes |= 2, m.entangledLanes |= 2; d; ) {
                      var x = 1 << 31 - Vt(d);
                      m.entanglements[1] |= x, d &= ~x;
                    }
                    Dn(o), (Ae & 6) === 0 && (Do = Lt() + 500, er(0));
                  }
                }
                break;
              case 31:
              case 13:
                m = Qa(o, 2), m !== null && jt(m, o, 2), No(), ed(o, 2);
            }
          if (o = nd(i), o === null && Uc(
            e,
            t,
            i,
            Yo,
            n
          ), o === r) break;
          r = o;
        }
        r !== null && i.stopPropagation();
      } else
        Uc(
          e,
          t,
          i,
          null,
          n
        );
    }
  }
  function nd(e) {
    return e = Gu(e), ad(e);
  }
  var Yo = null;
  function ad(e) {
    if (Yo = null, e = Ka(e), e !== null) {
      var t = f(e);
      if (t === null) e = null;
      else {
        var n = t.tag;
        if (n === 13) {
          if (e = p(t), e !== null) return e;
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
    return Yo = e, null;
  }
  function ev(e) {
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
        switch (G0()) {
          case Vf:
            return 2;
          case qf:
            return 8;
          case Cr:
          case I0:
            return 32;
          case Gf:
            return 268435456;
          default:
            return 32;
        }
      default:
        return 32;
    }
  }
  var id = !1, Da = null, Ma = null, Aa = null, ur = /* @__PURE__ */ new Map(), sr = /* @__PURE__ */ new Map(), Na = [], OS = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(
    " "
  );
  function tv(e, t) {
    switch (e) {
      case "focusin":
      case "focusout":
        Da = null;
        break;
      case "dragenter":
      case "dragleave":
        Ma = null;
        break;
      case "mouseover":
      case "mouseout":
        Aa = null;
        break;
      case "pointerover":
      case "pointerout":
        ur.delete(t.pointerId);
        break;
      case "gotpointercapture":
      case "lostpointercapture":
        sr.delete(t.pointerId);
    }
  }
  function cr(e, t, n, i, r, o) {
    return e === null || e.nativeEvent !== o ? (e = {
      blockedOn: t,
      domEventName: n,
      eventSystemFlags: i,
      nativeEvent: o,
      targetContainers: [r]
    }, t !== null && (t = bi(t), t !== null && Jh(t)), e) : (e.eventSystemFlags |= i, t = e.targetContainers, r !== null && t.indexOf(r) === -1 && t.push(r), e);
  }
  function DS(e, t, n, i, r) {
    switch (t) {
      case "focusin":
        return Da = cr(
          Da,
          e,
          t,
          n,
          i,
          r
        ), !0;
      case "dragenter":
        return Ma = cr(
          Ma,
          e,
          t,
          n,
          i,
          r
        ), !0;
      case "mouseover":
        return Aa = cr(
          Aa,
          e,
          t,
          n,
          i,
          r
        ), !0;
      case "pointerover":
        var o = r.pointerId;
        return ur.set(
          o,
          cr(
            ur.get(o) || null,
            e,
            t,
            n,
            i,
            r
          )
        ), !0;
      case "gotpointercapture":
        return o = r.pointerId, sr.set(
          o,
          cr(
            sr.get(o) || null,
            e,
            t,
            n,
            i,
            r
          )
        ), !0;
    }
    return !1;
  }
  function nv(e) {
    var t = Ka(e.target);
    if (t !== null) {
      var n = f(t);
      if (n !== null) {
        if (t = n.tag, t === 13) {
          if (t = p(n), t !== null) {
            e.blockedOn = t, Qf(e.priority, function() {
              Wh(n);
            });
            return;
          }
        } else if (t === 31) {
          if (t = h(n), t !== null) {
            e.blockedOn = t, Qf(e.priority, function() {
              Wh(n);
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
  function Fo(e) {
    if (e.blockedOn !== null) return !1;
    for (var t = e.targetContainers; 0 < t.length; ) {
      var n = nd(e.nativeEvent);
      if (n === null) {
        n = e.nativeEvent;
        var i = new n.constructor(
          n.type,
          n
        );
        qu = i, n.target.dispatchEvent(i), qu = null;
      } else
        return t = bi(n), t !== null && Jh(t), e.blockedOn = n, !1;
      t.shift();
    }
    return !0;
  }
  function av(e, t, n) {
    Fo(e) && n.delete(t);
  }
  function MS() {
    id = !1, Da !== null && Fo(Da) && (Da = null), Ma !== null && Fo(Ma) && (Ma = null), Aa !== null && Fo(Aa) && (Aa = null), ur.forEach(av), sr.forEach(av);
  }
  function Xo(e, t) {
    e.blockedOn === t && (e.blockedOn = null, id || (id = !0, a.unstable_scheduleCallback(
      a.unstable_NormalPriority,
      MS
    )));
  }
  var Qo = null;
  function iv(e) {
    Qo !== e && (Qo = e, a.unstable_scheduleCallback(
      a.unstable_NormalPriority,
      function() {
        Qo === e && (Qo = null);
        for (var t = 0; t < e.length; t += 3) {
          var n = e[t], i = e[t + 1], r = e[t + 2];
          if (typeof i != "function") {
            if (ad(i || n) === null)
              continue;
            break;
          }
          var o = bi(n);
          o !== null && (e.splice(t, 3), t -= 3, Vs(
            o,
            {
              pending: !0,
              data: r,
              method: n.method,
              action: i
            },
            i,
            r
          ));
        }
      }
    ));
  }
  function rl(e) {
    function t(x) {
      return Xo(x, e);
    }
    Da !== null && Xo(Da, e), Ma !== null && Xo(Ma, e), Aa !== null && Xo(Aa, e), ur.forEach(t), sr.forEach(t);
    for (var n = 0; n < Na.length; n++) {
      var i = Na[n];
      i.blockedOn === e && (i.blockedOn = null);
    }
    for (; 0 < Na.length && (n = Na[0], n.blockedOn === null); )
      nv(n), n.blockedOn === null && Na.shift();
    if (n = (e.ownerDocument || e).$$reactFormReplay, n != null)
      for (i = 0; i < n.length; i += 3) {
        var r = n[i], o = n[i + 1], d = r[Ot] || null;
        if (typeof o == "function")
          d || iv(n);
        else if (d) {
          var m = null;
          if (o && o.hasAttribute("formAction")) {
            if (r = o, d = o[Ot] || null)
              m = d.formAction;
            else if (ad(r) !== null) continue;
          } else m = d.action;
          typeof m == "function" ? n[i + 1] = m : (n.splice(i, 3), i -= 3), iv(n);
        }
      }
  }
  function lv() {
    function e(o) {
      o.canIntercept && o.info === "react-transition" && o.intercept({
        handler: function() {
          return new Promise(function(d) {
            return r = d;
          });
        },
        focusReset: "manual",
        scroll: "manual"
      });
    }
    function t() {
      r !== null && (r(), r = null), i || setTimeout(n, 20);
    }
    function n() {
      if (!i && !navigation.transition) {
        var o = navigation.currentEntry;
        o && o.url != null && navigation.navigate(o.url, {
          state: o.getState(),
          info: "react-transition",
          history: "replace"
        });
      }
    }
    if (typeof navigation == "object") {
      var i = !1, r = null;
      return navigation.addEventListener("navigate", e), navigation.addEventListener("navigatesuccess", t), navigation.addEventListener("navigateerror", t), setTimeout(n, 100), function() {
        i = !0, navigation.removeEventListener("navigate", e), navigation.removeEventListener("navigatesuccess", t), navigation.removeEventListener("navigateerror", t), r !== null && (r(), r = null);
      };
    }
  }
  function ld(e) {
    this._internalRoot = e;
  }
  $o.prototype.render = ld.prototype.render = function(e) {
    var t = this._internalRoot;
    if (t === null) throw Error(s(409));
    var n = t.current, i = Ft();
    Zh(n, i, e, t, null, null);
  }, $o.prototype.unmount = ld.prototype.unmount = function() {
    var e = this._internalRoot;
    if (e !== null) {
      this._internalRoot = null;
      var t = e.containerInfo;
      Zh(e.current, 2, null, e, null, null), No(), t[yi] = null;
    }
  };
  function $o(e) {
    this._internalRoot = e;
  }
  $o.prototype.unstable_scheduleHydration = function(e) {
    if (e) {
      var t = Xf();
      e = { blockedOn: null, target: e, priority: t };
      for (var n = 0; n < Na.length && t !== 0 && t < Na[n].priority; n++) ;
      Na.splice(n, 0, e), n === 0 && nv(e);
    }
  };
  var rv = l.version;
  if (rv !== "19.3.1")
    throw Error(
      s(
        527,
        rv,
        "19.3.1"
      )
    );
  re.findDOMNode = function(e) {
    var t = e._reactInternals;
    if (t === void 0)
      throw typeof e.render == "function" ? Error(s(188)) : (e = Object.keys(e).join(","), Error(s(268, e)));
    return e = S(t), e = e !== null ? _(e) : null, e = e === null ? null : e.stateNode, e;
  };
  var AS = {
    bundleType: 0,
    version: "19.3.1",
    rendererPackageName: "react-dom",
    currentDispatcherRef: ee,
    reconcilerVersion: "19.3.1"
  };
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
    var Zo = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!Zo.isDisabled && Zo.supportsFiber)
      try {
        yl = Zo.inject(
          AS
        ), Bt = Zo;
      } catch {
      }
  }
  return fr.createRoot = function(e, t) {
    if (!c(e)) throw Error(s(299));
    var n = !1, i = "", r = $p, o = Zp, d = Pp;
    return t != null && (t.unstable_strictMode === !0 && (n = !0), t.identifierPrefix !== void 0 && (i = t.identifierPrefix), t.onUncaughtError !== void 0 && (r = t.onUncaughtError), t.onCaughtError !== void 0 && (o = t.onCaughtError), t.onRecoverableError !== void 0 && (d = t.onRecoverableError)), t = Qh(
      e,
      1,
      !1,
      null,
      null,
      n,
      i,
      null,
      r,
      o,
      d,
      lv
    ), e[yi] = t.current, Hc(e), new ld(t);
  }, fr.hydrateRoot = function(e, t, n) {
    if (!c(e)) throw Error(s(299));
    var i = !1, r = "", o = $p, d = Zp, m = Pp, x = null;
    return n != null && (n.unstable_strictMode === !0 && (i = !0), n.identifierPrefix !== void 0 && (r = n.identifierPrefix), n.onUncaughtError !== void 0 && (o = n.onUncaughtError), n.onCaughtError !== void 0 && (d = n.onCaughtError), n.onRecoverableError !== void 0 && (m = n.onRecoverableError), n.formState !== void 0 && (x = n.formState)), t = Qh(
      e,
      1,
      !0,
      t,
      n ?? null,
      i,
      r,
      x,
      o,
      d,
      m,
      lv
    ), t.context = $h(null), n = t.current, i = Ft(), i = ju(i), r = va(i), r.callback = null, ya(n, r, i), n = i, t.current.lanes = n, xl(t, n), Dn(t), e[yi] = t.current, Hc(e), new $o(t);
  }, fr.version = "19.3.1", fr;
}
var hv;
function kS() {
  if (hv) return od.exports;
  hv = 1;
  function a() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(a);
      } catch (l) {
        console.error(l);
      }
  }
  return a(), od.exports = IS(), od.exports;
}
var KS = kS();
const YS = "/*! tailwindcss v4.3.5 | MIT License | https://tailwindcss.com */@layer utilities;:where(.pi-page,.pi-dialog,.pi-drawer,.pi-alert-dialog),:where(.pi-page,.pi-dialog,.pi-drawer,.pi-alert-dialog) *{box-sizing:border-box}:where(.pi-page,.pi-dialog,.pi-drawer,.pi-alert-dialog){--pi-canvas:#f5f6f8;--pi-surface:#fff;--pi-muted:#f8f9fb;--pi-text:#17191c;--pi-secondary:#60656f;--pi-tertiary:#8a9099;--pi-divider:#e2e5e9;--pi-divider-strong:#cbd0d7;--pi-action:#2457d6;--pi-action-hover:#1e49b5;--pi-selection:#eaf0ff;--pi-focus:#7ea2ff;--pi-success:#137a50;--pi-success-bg:#eaf7f1;--pi-warning:#a15c08;--pi-warning-bg:#fff5e5;--pi-danger:#b6362e;--pi-danger-bg:#fff0ef;color:var(--pi-text);font-family:Inter,-apple-system,BlinkMacSystemFont,SF Pro Text,PingFang SC,Hiragino Sans,Yu Gothic UI,Microsoft YaHei,sans-serif;font-size:14px;line-height:1.55}.pi-page{background:var(--pi-canvas);width:min(100%,1540px);min-height:100%;margin:0 auto;padding:28px}.pi-page-header{justify-content:space-between;align-items:flex-start;gap:24px;margin-bottom:20px;display:flex}.pi-page-header h1{letter-spacing:-.02em;margin:1px 0 2px;font-size:24px;font-weight:650;line-height:32px}.pi-eyebrow{color:var(--pi-action);letter-spacing:.09em;text-transform:uppercase;margin:0;font-size:11px;font-weight:700}.pi-page-description{color:var(--pi-secondary);margin:0}.pi-heading-actions{flex:none;align-items:center;gap:8px;display:flex}.pi-member-name{align-items:center;gap:9px;min-width:210px;display:inline-flex}.pi-member-name i{color:#355b9c;background:#edf2ff;border-radius:50%;justify-content:center;align-items:center;width:30px;height:30px;display:inline-flex}.pi-member-name span{min-width:0;display:grid}.pi-member-name strong,.pi-member-name small{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.pi-member-name small{color:var(--pi-secondary);font-size:12px}.pi-sensitive-note,.pi-page-error{color:var(--pi-danger);margin:0;font-size:12px}.pi-page-error{background:var(--pi-danger-bg);border-bottom:1px solid #f0c7c3;padding:9px 12px}.pi-secret-once{background:#fffaf0;border:1px solid #e6c783;border-radius:8px;gap:11px;padding:14px;display:grid}.pi-secret-once>span{color:var(--pi-warning);align-items:center;gap:7px;font-weight:650;display:inline-flex}.pi-secret-once code{overflow-wrap:anywhere;border:1px solid var(--pi-divider);background:var(--pi-surface);border-radius:6px;padding:11px;font-family:SFMono-Regular,Cascadia Code,ui-monospace,monospace}.pi-secret-once small{color:var(--pi-secondary)}.pi-authority{color:#234d9c;background:#f5f8ff;border:1px solid #dce5f9;border-radius:8px;grid-template-columns:auto 1fr auto;align-items:center;gap:12px;min-height:64px;margin-bottom:16px;padding:11px 14px;display:grid}.pi-authority h2,.pi-authority p{margin:0}.pi-authority h2{font-size:13px;font-weight:650}.pi-authority p{color:#4d638b;font-size:12px}.pi-read-only,.pi-current-page{white-space:nowrap;color:var(--pi-secondary);align-items:center;gap:5px;font-size:12px;display:inline-flex}.pi-read-only{color:#355b9c;background:#fff;border:1px solid #dce5f9;border-radius:999px;padding:4px 8px}.pi-workspace{border:1px solid var(--pi-divider);background:var(--pi-surface);border-radius:10px;overflow:visible}.pi-toolbar{border-bottom:1px solid var(--pi-divider);align-items:center;gap:10px;min-height:58px;padding-block:10px;padding-inline:12px;display:flex}.pi-search{border:1px solid var(--pi-divider-strong);max-width:460px;height:36px;color:var(--pi-tertiary);background:var(--pi-surface);border-radius:7px;flex:340px;align-items:center;gap:8px;padding:0 11px;display:flex}.pi-search:focus-within{border-color:var(--pi-action);box-shadow:0 0 0 3px #7ea2ff47}.pi-search input{width:100%;min-width:0;color:var(--pi-text);font:inherit;background:0 0;border:0;outline:0}.pi-search input::-moz-placeholder{color:var(--pi-tertiary)}.pi-search input::placeholder{color:var(--pi-tertiary)}.pi-filter{color:var(--pi-secondary);align-items:center;gap:7px;font-size:12px;display:flex}.pi-input,.pi-select,.pi-textarea{border:1px solid var(--pi-divider-strong);width:100%;color:var(--pi-text);background:var(--pi-surface);font:inherit;border-radius:7px;outline:0;transition:border-color .14s,box-shadow .14s}.pi-input,.pi-select{height:38px;padding:0 10px}.pi-filter .pi-select{width:142px;height:36px}.pi-textarea{resize:vertical;min-height:72px;padding:9px 10px}.pi-input:focus,.pi-select:focus,.pi-textarea:focus{border-color:var(--pi-action);box-shadow:0 0 0 3px #7ea2ff47}.pi-input[aria-invalid=true],.pi-select[aria-invalid=true],.pi-textarea[aria-invalid=true]{border-color:var(--pi-danger)}.pi-code-input,.pi-code{font-variant-numeric:tabular-nums;font-family:SFMono-Regular,Cascadia Code,ui-monospace,monospace}.pi-code-input{overflow-wrap:anywhere}.pi-button{cursor:pointer;white-space:nowrap;border:1px solid var(--pi-divider-strong);min-height:36px;color:var(--pi-text);background:var(--pi-surface);font:inherit;border-radius:7px;justify-content:center;align-items:center;gap:7px;padding-inline:12px;font-size:13px;font-weight:580;transition:background .14s,border-color .14s,color .14s;display:inline-flex}.pi-button:hover:not(:disabled){background:var(--pi-muted);border-color:#aeb5bf}.pi-button:focus-visible,.pi-icon-button:focus-visible,.pi-mobile-card:focus-visible,.pi-table tr:focus-visible,.pi-columns summary:focus-visible{outline-offset:2px;outline:3px solid #7ea2ffa3}.pi-button:disabled{opacity:.48;cursor:not-allowed}.pi-button--primary{border-color:var(--pi-action);color:#fff;background:var(--pi-action)}.pi-button--primary:hover:not(:disabled){border-color:var(--pi-action-hover);background:var(--pi-action-hover)}.pi-button--danger{border-color:var(--pi-danger);color:#fff;background:var(--pi-danger)}.pi-button--danger:hover:not(:disabled){background:#962a24;border-color:#962a24}.pi-button--ghost{color:var(--pi-secondary);background:0 0;border-color:#0000}.pi-columns{position:relative}.pi-columns summary{border:1px solid var(--pi-divider-strong);cursor:pointer;border-radius:7px;align-items:center;gap:7px;height:36px;padding:0 11px;font-size:13px;list-style:none;display:flex}.pi-columns summary::-webkit-details-marker{display:none}.pi-columns-menu{z-index:20;border:1px solid var(--pi-divider);background:var(--pi-surface);border-radius:8px;min-width:190px;padding:8px;display:grid;position:absolute;top:42px;right:0;box-shadow:0 12px 32px #141c2a24}.pi-columns-menu label{cursor:pointer;border-radius:5px;align-items:center;gap:8px;min-height:34px;padding:0 7px;display:flex}.pi-columns-menu label:hover{background:var(--pi-muted)}.pi-current-page{margin-left:auto}.pi-table-region{min-height:330px;overflow-x:auto}.pi-table{border-collapse:collapse;table-layout:auto;width:100%}.pi-table th{border-bottom:1px solid var(--pi-divider);height:40px;color:var(--pi-secondary);background:var(--pi-muted);text-align:left;white-space:nowrap;padding:0 14px;font-size:12px;font-weight:620}.pi-table td{vertical-align:middle;border-bottom:1px solid #edf0f3;height:52px;padding:7px 14px}.pi-table tbody tr{cursor:pointer;outline:0}.pi-table tbody tr:hover,.pi-table tbody tr:focus-visible{background:#f8faff}.pi-table tbody tr:last-child td{border-bottom:0}.pi-fingerprint{color:var(--pi-secondary);white-space:nowrap}.pi-organization-name{align-items:center;gap:9px;min-width:210px;display:inline-flex}.pi-organization-name>i{background:#fff;border:2px solid #8fa2c6;border-radius:50%;flex:none;width:8px;height:8px}.pi-organization-name strong,.pi-organization-name small{display:block}.pi-organization-name small{color:var(--pi-tertiary);margin-top:1px;font-family:SFMono-Regular,Cascadia Code,ui-monospace,monospace;font-size:11px}.pi-org-path{max-width:340px;color:var(--pi-secondary);text-overflow:ellipsis;white-space:nowrap;display:block;overflow:hidden}.pi-date{color:var(--pi-secondary);white-space:nowrap;font-variant-numeric:tabular-nums}.pi-row-action{width:34px;min-height:32px;padding:0}.pi-badge{white-space:nowrap;border-radius:999px;align-items:center;min-height:24px;padding:1px 8px;font-size:12px;font-weight:620;display:inline-flex}.pi-badge--success{color:var(--pi-success);background:var(--pi-success-bg)}.pi-badge--danger{color:var(--pi-danger);background:var(--pi-danger-bg)}.pi-badge--warning{color:var(--pi-warning);background:var(--pi-warning-bg)}.pi-badge--neutral{color:var(--pi-secondary);background:var(--pi-muted)}.pi-state{min-height:330px;color:var(--pi-secondary);text-align:center;flex-direction:column;justify-content:center;align-items:center;gap:9px;padding:48px 24px;display:flex}.pi-state strong{color:var(--pi-text);font-size:14px}.pi-state p{max-width:520px;margin:0 0 5px}.pi-state--error>svg{color:var(--pi-danger)}.pi-state--empty>svg{color:var(--pi-tertiary)}.pi-spinner{border:2px solid var(--pi-divider-strong);border-top-color:var(--pi-action);border-radius:50%;width:23px;height:23px;animation:.75s linear infinite pi-spin}@keyframes pi-spin{to{transform:rotate(360deg)}}.pi-pagination{border-top:1px solid var(--pi-divider);min-height:58px;color:var(--pi-secondary);justify-content:space-between;align-items:center;padding:10px 12px;font-size:12px;display:flex}.pi-pagination>div{align-items:center;gap:10px;display:flex}.pi-notice{color:var(--pi-success);background:var(--pi-success-bg);border:1px solid #cde9dc;border-radius:7px;grid-template-columns:auto 1fr auto;align-items:center;gap:8px;margin-bottom:12px;padding:9px 12px;display:grid}.pi-notice button{color:inherit;cursor:pointer;background:0 0;border:0;font-size:20px}.pi-overlay{z-index:1000;background:#14181f6b;animation:.15s ease-out pi-fade-in;position:fixed;top:0;right:0;bottom:0;left:0}.pi-dialog,.pi-alert-dialog{z-index:1001;border:1px solid var(--pi-divider);background:var(--pi-surface);border-radius:10px;outline:0;width:min(100vw - 32px,620px);max-height:min(820px,100vh - 40px);padding:22px;animation:.16s ease-out pi-dialog-in;position:fixed;top:50%;left:50%;overflow:auto;transform:translate(-50%,-50%);box-shadow:0 22px 70px #141b263d}.pi-alert-dialog{width:min(100vw - 32px,500px)}.pi-drawer{z-index:1001;border-left:1px solid var(--pi-divider);background:var(--pi-surface);outline:0;flex-direction:column;width:min(460px,100vw - 24px);height:100vh;animation:.18s ease-out pi-drawer-in;display:flex;position:fixed;top:0;right:0;box-shadow:-14px 0 44px #141b2626}.pi-dialog-heading{justify-content:space-between;align-items:flex-start;gap:16px;padding:0 0 16px;display:flex}.pi-drawer>.pi-dialog-heading{border-bottom:1px solid var(--pi-divider);padding:20px}.pi-dialog-title{color:var(--pi-text);margin:0;font-size:17px;font-weight:650;line-height:24px}.pi-dialog-description{color:var(--pi-secondary);margin:4px 0 0;font-size:13px;line-height:20px}.pi-icon-button{width:34px;height:34px;color:var(--pi-secondary);cursor:pointer;background:0 0;border:0;border-radius:6px;flex:none;justify-content:center;align-items:center;display:inline-flex}.pi-icon-button:hover{background:var(--pi-muted)}.pi-form{gap:16px;display:grid}.pi-form-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;display:grid}.pi-form-grid .pi-field:nth-child(4){grid-column:1/-1}.pi-field{gap:6px;display:grid}.pi-label{font-size:13px;font-weight:600}.pi-field-help,.pi-field-error{margin:0;font-size:12px;line-height:18px}.pi-field-help{color:var(--pi-secondary)}.pi-field-error{color:var(--pi-danger)}.pi-dialog-actions,.pi-drawer-actions{justify-content:flex-end;align-items:center;gap:9px;display:flex}.pi-dialog-actions{padding-top:4px}.pi-inline-error{color:var(--pi-danger);background:var(--pi-danger-bg);border:1px solid #f0cfcc;border-radius:7px;align-items:flex-start;gap:8px;padding:10px 11px;font-size:12px;display:flex}.pi-inline-error svg{flex:none;margin-top:1px}.pi-drawer-body{gap:0;padding:20px;display:grid;overflow:auto}.pi-drawer-body>.pi-badge{justify-self:start;margin-bottom:16px}.pi-definition{border-bottom:1px solid #edf0f3;grid-template-columns:138px minmax(0,1fr);gap:12px;padding:10px 0;display:grid}.pi-definition-label{color:var(--pi-secondary);font-size:12px}.pi-definition>span:last-child{overflow-wrap:anywhere;text-align:right}.pi-permissions{padding-top:20px}.pi-permissions h3{margin:0 0 9px;font-size:14px}.pi-permission{border:1px solid var(--pi-divider);background:var(--pi-muted);border-radius:7px;grid-template-columns:74px minmax(0,1fr);gap:4px 10px;margin-bottom:8px;padding:10px;font-size:12px;display:grid}.pi-permission span{color:var(--pi-secondary)}.pi-permission code{overflow-wrap:anywhere}.pi-drawer-actions{border-top:1px solid var(--pi-divider);margin-top:auto;padding:14px 20px}.pi-impact-key{background:var(--pi-danger-bg);overflow-wrap:anywhere;border:1px solid #f0cfcc;border-radius:7px;grid-template-columns:minmax(0,auto) auto minmax(0,1fr);gap:4px;margin:16px 0;padding:11px;display:grid}.pi-impact-key small{color:var(--pi-secondary);grid-column:1/-1}.pi-mobile-list{display:none}.pi-mobile-card{border:0;border-bottom:1px solid var(--pi-divider);width:100%;color:var(--pi-text);background:var(--pi-surface);text-align:left;padding:14px}.pi-mobile-card>span{justify-content:space-between;align-items:center;gap:12px;display:flex}.pi-mobile-card strong,.pi-mobile-card small{margin-top:5px;display:block}.pi-mobile-card small{color:var(--pi-secondary)}.pi-sr-only{clip:rect(0,0,0,0);white-space:nowrap;border:0;width:1px;height:1px;margin:-1px;padding:0;position:absolute;overflow:hidden}@keyframes pi-fade-in{0%{opacity:0}}@keyframes pi-dialog-in{0%{opacity:0;transform:translate(-50%,calc(8px - 50%))}}@keyframes pi-drawer-in{0%{opacity:0;transform:translate(18px)}}@media(max-width:1100px){.pi-toolbar{flex-wrap:wrap}.pi-search{max-width:none}.pi-current-page{order:4;margin-left:0;margin-right:auto}}@media(max-width:899px){.pi-page{padding:18px}.pi-page-header{align-items:stretch}.pi-page-header .pi-button{min-height:44px}.pi-authority{grid-template-columns:auto 1fr}.pi-read-only{grid-column:2;justify-self:start}.pi-toolbar{align-items:stretch}.pi-search{flex-basis:100%;height:44px}.pi-filter{flex:1}.pi-filter .pi-select{width:100%;height:44px}.pi-columns summary,.pi-toolbar>.pi-button{height:44px}.pi-current-page{flex-basis:100%}.pi-table{display:none}.pi-mobile-list{display:block}.pi-table-region,.pi-state{min-height:280px}.pi-pagination{flex-direction:column;align-items:flex-start;gap:9px}.pi-pagination>div{justify-content:space-between;width:100%}.pi-pagination .pi-button{min-height:44px}.pi-drawer{width:100vw;max-width:none}}@media(max-width:620px){.pi-heading-actions{flex-wrap:wrap;width:100%}.pi-heading-actions .pi-button{flex:auto}.pi-page{padding:14px}.pi-page-header{flex-direction:column}.pi-page-header .pi-button{width:100%}.pi-authority{align-items:start}.pi-dialog,.pi-alert-dialog{border-radius:12px 12px 0 0;width:100vw;max-height:calc(100vh - 16px);animation:.18s ease-out pi-sheet-in;top:auto;bottom:0;left:0;transform:none}.pi-definition{grid-template-columns:1fr;gap:3px}.pi-form-grid{grid-template-columns:1fr}.pi-form-grid .pi-field:nth-child(4){grid-column:auto}.pi-definition>span:last-child{text-align:left}.pi-drawer-actions{flex-direction:column}.pi-drawer-actions .pi-button{width:100%;min-height:44px}}@keyframes pi-sheet-in{0%{opacity:0;transform:translateY(18px)}}@media(prefers-reduced-motion:reduce){.pi-overlay,.pi-dialog,.pi-alert-dialog,.pi-drawer,.pi-spinner{animation:none}.pi-button,.pi-input,.pi-select,.pi-textarea{transition:none}}";
var b = nf();
const Wv = /* @__PURE__ */ HS(b), gi = /* @__PURE__ */ jS({
  __proto__: null,
  default: Wv
}, [b]);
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
function La(a, l) {
  return typeof a == "function" ? a(l) : a;
}
function $t(a, l) {
  return (u) => {
    l.setState((s) => ({
      ...s,
      [a]: La(u, s[a])
    }));
  };
}
function yu(a) {
  return a instanceof Function;
}
function FS(a) {
  return Array.isArray(a) && a.every((l) => typeof l == "number");
}
function XS(a, l) {
  const u = [], s = (c) => {
    c.forEach((f) => {
      u.push(f);
      const p = l(f);
      p != null && p.length && s(p);
    });
  };
  return s(a), u;
}
function de(a, l, u) {
  let s = [], c;
  return (f) => {
    let p;
    u.key && u.debug && (p = Date.now());
    const h = a(f);
    if (!(h.length !== s.length || h.some((_, v) => s[v] !== _)))
      return c;
    s = h;
    let S;
    if (u.key && u.debug && (S = Date.now()), c = l(...h), u == null || u.onChange == null || u.onChange(c), u.key && u.debug && u != null && u.debug()) {
      const _ = Math.round((Date.now() - p) * 100) / 100, v = Math.round((Date.now() - S) * 100) / 100, C = v / 16, D = (U, O) => {
        for (U = String(U); U.length < O; )
          U = " " + U;
        return U;
      };
      console.info(`%c⏱ ${D(v, 5)} /${D(_, 5)} ms`, `
            font-size: .6rem;
            font-weight: bold;
            color: hsl(${Math.max(0, Math.min(120 - 120 * C, 120))}deg 100% 31%);`, u == null ? void 0 : u.key);
    }
    return c;
  };
}
function fe(a, l, u, s) {
  return {
    debug: () => {
      var c;
      return (c = a == null ? void 0 : a.debugAll) != null ? c : a[l];
    },
    key: !1,
    onChange: s
  };
}
function QS(a, l, u, s) {
  const c = () => {
    var p;
    return (p = f.getValue()) != null ? p : a.options.renderFallbackValue;
  }, f = {
    id: `${l.id}_${u.id}`,
    row: l,
    column: u,
    getValue: () => l.getValue(s),
    renderValue: c,
    getContext: de(() => [a, u, l, f], (p, h, y, S) => ({
      table: p,
      column: h,
      row: y,
      cell: S,
      getValue: S.getValue,
      renderValue: S.renderValue
    }), fe(a.options, "debugCells"))
  };
  return a._features.forEach((p) => {
    p.createCell == null || p.createCell(f, u, l, a);
  }, {}), f;
}
function $S(a, l, u, s) {
  var c, f;
  const h = {
    ...a._getDefaultColumnDef(),
    ...l
  }, y = h.accessorKey;
  let S = (c = (f = h.id) != null ? f : y ? typeof String.prototype.replaceAll == "function" ? y.replaceAll(".", "_") : y.replace(/\./g, "_") : void 0) != null ? c : typeof h.header == "string" ? h.header : void 0, _;
  if (h.accessorFn ? _ = h.accessorFn : y && (y.includes(".") ? _ = (C) => {
    let D = C;
    for (const O of y.split(".")) {
      var U;
      D = (U = D) == null ? void 0 : U[O];
    }
    return D;
  } : _ = (C) => C[h.accessorKey]), !S)
    throw new Error();
  let v = {
    id: `${String(S)}`,
    accessorFn: _,
    parent: s,
    depth: u,
    columnDef: h,
    columns: [],
    getFlatColumns: de(() => [!0], () => {
      var C;
      return [v, ...(C = v.columns) == null ? void 0 : C.flatMap((D) => D.getFlatColumns())];
    }, fe(a.options, "debugColumns")),
    getLeafColumns: de(() => [a._getOrderColumnsFn()], (C) => {
      var D;
      if ((D = v.columns) != null && D.length) {
        let U = v.columns.flatMap((O) => O.getLeafColumns());
        return C(U);
      }
      return [v];
    }, fe(a.options, "debugColumns"))
  };
  for (const C of a._features)
    C.createColumn == null || C.createColumn(v, a);
  return v;
}
const _t = "debugHeaders";
function vv(a, l, u) {
  var s;
  let f = {
    id: (s = u.id) != null ? s : l.id,
    column: l,
    index: u.index,
    isPlaceholder: !!u.isPlaceholder,
    placeholderId: u.placeholderId,
    depth: u.depth,
    subHeaders: [],
    colSpan: 0,
    rowSpan: 0,
    headerGroup: null,
    getLeafHeaders: () => {
      const p = [], h = (y) => {
        y.subHeaders && y.subHeaders.length && y.subHeaders.map(h), p.push(y);
      };
      return h(f), p;
    },
    getContext: () => ({
      table: a,
      header: f,
      column: l
    })
  };
  return a._features.forEach((p) => {
    p.createHeader == null || p.createHeader(f, a);
  }), f;
}
const ZS = {
  createTable: (a) => {
    a.getHeaderGroups = de(() => [a.getAllColumns(), a.getVisibleLeafColumns(), a.getState().columnPinning.left, a.getState().columnPinning.right], (l, u, s, c) => {
      var f, p;
      const h = (f = s == null ? void 0 : s.map((v) => u.find((C) => C.id === v)).filter(Boolean)) != null ? f : [], y = (p = c == null ? void 0 : c.map((v) => u.find((C) => C.id === v)).filter(Boolean)) != null ? p : [], S = u.filter((v) => !(s != null && s.includes(v.id)) && !(c != null && c.includes(v.id)));
      return Po(l, [...h, ...S, ...y], a);
    }, fe(a.options, _t)), a.getCenterHeaderGroups = de(() => [a.getAllColumns(), a.getVisibleLeafColumns(), a.getState().columnPinning.left, a.getState().columnPinning.right], (l, u, s, c) => (u = u.filter((f) => !(s != null && s.includes(f.id)) && !(c != null && c.includes(f.id))), Po(l, u, a, "center")), fe(a.options, _t)), a.getLeftHeaderGroups = de(() => [a.getAllColumns(), a.getVisibleLeafColumns(), a.getState().columnPinning.left], (l, u, s) => {
      var c;
      const f = (c = s == null ? void 0 : s.map((p) => u.find((h) => h.id === p)).filter(Boolean)) != null ? c : [];
      return Po(l, f, a, "left");
    }, fe(a.options, _t)), a.getRightHeaderGroups = de(() => [a.getAllColumns(), a.getVisibleLeafColumns(), a.getState().columnPinning.right], (l, u, s) => {
      var c;
      const f = (c = s == null ? void 0 : s.map((p) => u.find((h) => h.id === p)).filter(Boolean)) != null ? c : [];
      return Po(l, f, a, "right");
    }, fe(a.options, _t)), a.getFooterGroups = de(() => [a.getHeaderGroups()], (l) => [...l].reverse(), fe(a.options, _t)), a.getLeftFooterGroups = de(() => [a.getLeftHeaderGroups()], (l) => [...l].reverse(), fe(a.options, _t)), a.getCenterFooterGroups = de(() => [a.getCenterHeaderGroups()], (l) => [...l].reverse(), fe(a.options, _t)), a.getRightFooterGroups = de(() => [a.getRightHeaderGroups()], (l) => [...l].reverse(), fe(a.options, _t)), a.getFlatHeaders = de(() => [a.getHeaderGroups()], (l) => l.map((u) => u.headers).flat(), fe(a.options, _t)), a.getLeftFlatHeaders = de(() => [a.getLeftHeaderGroups()], (l) => l.map((u) => u.headers).flat(), fe(a.options, _t)), a.getCenterFlatHeaders = de(() => [a.getCenterHeaderGroups()], (l) => l.map((u) => u.headers).flat(), fe(a.options, _t)), a.getRightFlatHeaders = de(() => [a.getRightHeaderGroups()], (l) => l.map((u) => u.headers).flat(), fe(a.options, _t)), a.getCenterLeafHeaders = de(() => [a.getCenterFlatHeaders()], (l) => l.filter((u) => {
      var s;
      return !((s = u.subHeaders) != null && s.length);
    }), fe(a.options, _t)), a.getLeftLeafHeaders = de(() => [a.getLeftFlatHeaders()], (l) => l.filter((u) => {
      var s;
      return !((s = u.subHeaders) != null && s.length);
    }), fe(a.options, _t)), a.getRightLeafHeaders = de(() => [a.getRightFlatHeaders()], (l) => l.filter((u) => {
      var s;
      return !((s = u.subHeaders) != null && s.length);
    }), fe(a.options, _t)), a.getLeafHeaders = de(() => [a.getLeftHeaderGroups(), a.getCenterHeaderGroups(), a.getRightHeaderGroups()], (l, u, s) => {
      var c, f, p, h, y, S;
      return [...(c = (f = l[0]) == null ? void 0 : f.headers) != null ? c : [], ...(p = (h = u[0]) == null ? void 0 : h.headers) != null ? p : [], ...(y = (S = s[0]) == null ? void 0 : S.headers) != null ? y : []].map((_) => _.getLeafHeaders()).flat();
    }, fe(a.options, _t));
  }
};
function Po(a, l, u, s) {
  var c, f;
  let p = 0;
  const h = function(C, D) {
    D === void 0 && (D = 1), p = Math.max(p, D), C.filter((U) => U.getIsVisible()).forEach((U) => {
      var O;
      (O = U.columns) != null && O.length && h(U.columns, D + 1);
    }, 0);
  };
  h(a);
  let y = [];
  const S = (C, D) => {
    const U = {
      depth: D,
      id: [s, `${D}`].filter(Boolean).join("_"),
      headers: []
    }, O = [];
    C.forEach((L) => {
      const N = [...O].reverse()[0], Y = L.column.depth === U.depth;
      let k, W = !1;
      if (Y && L.column.parent ? k = L.column.parent : (k = L.column, W = !0), N && (N == null ? void 0 : N.column) === k)
        N.subHeaders.push(L);
      else {
        const j = vv(u, k, {
          id: [s, D, k.id, L == null ? void 0 : L.id].filter(Boolean).join("_"),
          isPlaceholder: W,
          placeholderId: W ? `${O.filter((K) => K.column === k).length}` : void 0,
          depth: D,
          index: O.length
        });
        j.subHeaders.push(L), O.push(j);
      }
      U.headers.push(L), L.headerGroup = U;
    }), y.push(U), D > 0 && S(O, D - 1);
  }, _ = l.map((C, D) => vv(u, C, {
    depth: p,
    index: D
  }));
  S(_, p - 1), y.reverse();
  const v = (C) => C.filter((U) => U.column.getIsVisible()).map((U) => {
    let O = 0, L = 0, N = [0];
    U.subHeaders && U.subHeaders.length ? (N = [], v(U.subHeaders).forEach((k) => {
      let {
        colSpan: W,
        rowSpan: j
      } = k;
      O += W, N.push(j);
    })) : O = 1;
    const Y = Math.min(...N);
    return L = L + Y, U.colSpan = O, U.rowSpan = L, {
      colSpan: O,
      rowSpan: L
    };
  });
  return v((c = (f = y[0]) == null ? void 0 : f.headers) != null ? c : []), y;
}
const PS = (a, l, u, s, c, f, p) => {
  let h = {
    id: l,
    index: s,
    original: u,
    depth: c,
    parentId: p,
    _valuesCache: {},
    _uniqueValuesCache: {},
    getValue: (y) => {
      if (h._valuesCache.hasOwnProperty(y))
        return h._valuesCache[y];
      const S = a.getColumn(y);
      if (S != null && S.accessorFn)
        return h._valuesCache[y] = S.accessorFn(h.original, s), h._valuesCache[y];
    },
    getUniqueValues: (y) => {
      if (h._uniqueValuesCache.hasOwnProperty(y))
        return h._uniqueValuesCache[y];
      const S = a.getColumn(y);
      if (S != null && S.accessorFn)
        return S.columnDef.getUniqueValues ? (h._uniqueValuesCache[y] = S.columnDef.getUniqueValues(h.original, s), h._uniqueValuesCache[y]) : (h._uniqueValuesCache[y] = [h.getValue(y)], h._uniqueValuesCache[y]);
    },
    renderValue: (y) => {
      var S;
      return (S = h.getValue(y)) != null ? S : a.options.renderFallbackValue;
    },
    subRows: [],
    getLeafRows: () => XS(h.subRows, (y) => y.subRows),
    getParentRow: () => h.parentId ? a.getRow(h.parentId, !0) : void 0,
    getParentRows: () => {
      let y = [], S = h;
      for (; ; ) {
        const _ = S.getParentRow();
        if (!_) break;
        y.push(_), S = _;
      }
      return y.reverse();
    },
    getAllCells: de(() => [a.getAllLeafColumns()], (y) => y.map((S) => QS(a, h, S, S.id)), fe(a.options, "debugRows")),
    _getAllCellsByColumnId: de(() => [h.getAllCells()], (y) => y.reduce((S, _) => (S[_.column.id] = _, S), {}), fe(a.options, "debugRows"))
  };
  for (let y = 0; y < a._features.length; y++) {
    const S = a._features[y];
    S == null || S.createRow == null || S.createRow(h, a);
  }
  return h;
}, JS = {
  createColumn: (a, l) => {
    a._getFacetedRowModel = l.options.getFacetedRowModel && l.options.getFacetedRowModel(l, a.id), a.getFacetedRowModel = () => a._getFacetedRowModel ? a._getFacetedRowModel() : l.getPreFilteredRowModel(), a._getFacetedUniqueValues = l.options.getFacetedUniqueValues && l.options.getFacetedUniqueValues(l, a.id), a.getFacetedUniqueValues = () => a._getFacetedUniqueValues ? a._getFacetedUniqueValues() : /* @__PURE__ */ new Map(), a._getFacetedMinMaxValues = l.options.getFacetedMinMaxValues && l.options.getFacetedMinMaxValues(l, a.id), a.getFacetedMinMaxValues = () => {
      if (a._getFacetedMinMaxValues)
        return a._getFacetedMinMaxValues();
    };
  }
}, ey = (a, l, u) => {
  var s, c;
  const f = u == null || (s = u.toString()) == null ? void 0 : s.toLowerCase();
  return !!(!((c = a.getValue(l)) == null || (c = c.toString()) == null || (c = c.toLowerCase()) == null) && c.includes(f));
};
ey.autoRemove = (a) => hn(a);
const ty = (a, l, u) => {
  var s;
  return !!(!((s = a.getValue(l)) == null || (s = s.toString()) == null) && s.includes(u));
};
ty.autoRemove = (a) => hn(a);
const ny = (a, l, u) => {
  var s;
  return ((s = a.getValue(l)) == null || (s = s.toString()) == null ? void 0 : s.toLowerCase()) === (u == null ? void 0 : u.toLowerCase());
};
ny.autoRemove = (a) => hn(a);
const ay = (a, l, u) => {
  var s;
  return (s = a.getValue(l)) == null ? void 0 : s.includes(u);
};
ay.autoRemove = (a) => hn(a);
const iy = (a, l, u) => !u.some((s) => {
  var c;
  return !((c = a.getValue(l)) != null && c.includes(s));
});
iy.autoRemove = (a) => hn(a) || !(a != null && a.length);
const ly = (a, l, u) => u.some((s) => {
  var c;
  return (c = a.getValue(l)) == null ? void 0 : c.includes(s);
});
ly.autoRemove = (a) => hn(a) || !(a != null && a.length);
const ry = (a, l, u) => a.getValue(l) === u;
ry.autoRemove = (a) => hn(a);
const oy = (a, l, u) => a.getValue(l) == u;
oy.autoRemove = (a) => hn(a);
const af = (a, l, u) => {
  let [s, c] = u;
  const f = a.getValue(l);
  return f >= s && f <= c;
};
af.resolveFilterValue = (a) => {
  let [l, u] = a, s = typeof l != "number" ? parseFloat(l) : l, c = typeof u != "number" ? parseFloat(u) : u, f = l === null || Number.isNaN(s) ? -1 / 0 : s, p = u === null || Number.isNaN(c) ? 1 / 0 : c;
  if (f > p) {
    const h = f;
    f = p, p = h;
  }
  return [f, p];
};
af.autoRemove = (a) => hn(a) || hn(a[0]) && hn(a[1]);
const Zn = {
  includesString: ey,
  includesStringSensitive: ty,
  equalsString: ny,
  arrIncludes: ay,
  arrIncludesAll: iy,
  arrIncludesSome: ly,
  equals: ry,
  weakEquals: oy,
  inNumberRange: af
};
function hn(a) {
  return a == null || a === "";
}
const WS = {
  getDefaultColumnDef: () => ({
    filterFn: "auto"
  }),
  getInitialState: (a) => ({
    columnFilters: [],
    ...a
  }),
  getDefaultOptions: (a) => ({
    onColumnFiltersChange: $t("columnFilters", a),
    filterFromLeafRows: !1,
    maxLeafRowFilterDepth: 100
  }),
  createColumn: (a, l) => {
    a.getAutoFilterFn = () => {
      const u = l.getCoreRowModel().flatRows[0], s = u == null ? void 0 : u.getValue(a.id);
      return typeof s == "string" ? Zn.includesString : typeof s == "number" ? Zn.inNumberRange : typeof s == "boolean" || s !== null && typeof s == "object" ? Zn.equals : Array.isArray(s) ? Zn.arrIncludes : Zn.weakEquals;
    }, a.getFilterFn = () => {
      var u, s;
      return yu(a.columnDef.filterFn) ? a.columnDef.filterFn : a.columnDef.filterFn === "auto" ? a.getAutoFilterFn() : (
        // @ts-ignore
        (u = (s = l.options.filterFns) == null ? void 0 : s[a.columnDef.filterFn]) != null ? u : Zn[a.columnDef.filterFn]
      );
    }, a.getCanFilter = () => {
      var u, s, c;
      return ((u = a.columnDef.enableColumnFilter) != null ? u : !0) && ((s = l.options.enableColumnFilters) != null ? s : !0) && ((c = l.options.enableFilters) != null ? c : !0) && !!a.accessorFn;
    }, a.getIsFiltered = () => a.getFilterIndex() > -1, a.getFilterValue = () => {
      var u;
      return (u = l.getState().columnFilters) == null || (u = u.find((s) => s.id === a.id)) == null ? void 0 : u.value;
    }, a.getFilterIndex = () => {
      var u, s;
      return (u = (s = l.getState().columnFilters) == null ? void 0 : s.findIndex((c) => c.id === a.id)) != null ? u : -1;
    }, a.setFilterValue = (u) => {
      l.setColumnFilters((s) => {
        const c = a.getFilterFn(), f = s == null ? void 0 : s.find((_) => _.id === a.id), p = La(u, f ? f.value : void 0);
        if (yv(c, p, a)) {
          var h;
          return (h = s == null ? void 0 : s.filter((_) => _.id !== a.id)) != null ? h : [];
        }
        const y = {
          id: a.id,
          value: p
        };
        if (f) {
          var S;
          return (S = s == null ? void 0 : s.map((_) => _.id === a.id ? y : _)) != null ? S : [];
        }
        return s != null && s.length ? [...s, y] : [y];
      });
    };
  },
  createRow: (a, l) => {
    a.columnFilters = {}, a.columnFiltersMeta = {};
  },
  createTable: (a) => {
    a.setColumnFilters = (l) => {
      const u = a.getAllLeafColumns(), s = (c) => {
        var f;
        return (f = La(l, c)) == null ? void 0 : f.filter((p) => {
          const h = u.find((y) => y.id === p.id);
          if (h) {
            const y = h.getFilterFn();
            if (yv(y, p.value, h))
              return !1;
          }
          return !0;
        });
      };
      a.options.onColumnFiltersChange == null || a.options.onColumnFiltersChange(s);
    }, a.resetColumnFilters = (l) => {
      var u, s;
      a.setColumnFilters(l ? [] : (u = (s = a.initialState) == null ? void 0 : s.columnFilters) != null ? u : []);
    }, a.getPreFilteredRowModel = () => a.getCoreRowModel(), a.getFilteredRowModel = () => (!a._getFilteredRowModel && a.options.getFilteredRowModel && (a._getFilteredRowModel = a.options.getFilteredRowModel(a)), a.options.manualFiltering || !a._getFilteredRowModel ? a.getPreFilteredRowModel() : a._getFilteredRowModel());
  }
};
function yv(a, l, u) {
  return (a && a.autoRemove ? a.autoRemove(l, u) : !1) || typeof l > "u" || typeof l == "string" && !l;
}
const e1 = (a, l, u) => u.reduce((s, c) => {
  const f = c.getValue(a);
  return s + (typeof f == "number" ? f : 0);
}, 0), t1 = (a, l, u) => {
  let s;
  return u.forEach((c) => {
    const f = c.getValue(a);
    f != null && (s > f || s === void 0 && f >= f) && (s = f);
  }), s;
}, n1 = (a, l, u) => {
  let s;
  return u.forEach((c) => {
    const f = c.getValue(a);
    f != null && (s < f || s === void 0 && f >= f) && (s = f);
  }), s;
}, a1 = (a, l, u) => {
  let s, c;
  return u.forEach((f) => {
    const p = f.getValue(a);
    p != null && (s === void 0 ? p >= p && (s = c = p) : (s > p && (s = p), c < p && (c = p)));
  }), [s, c];
}, i1 = (a, l) => {
  let u = 0, s = 0;
  if (l.forEach((c) => {
    let f = c.getValue(a);
    f != null && (f = +f) >= f && (++u, s += f);
  }), u) return s / u;
}, l1 = (a, l) => {
  if (!l.length)
    return;
  const u = l.map((f) => f.getValue(a));
  if (!FS(u))
    return;
  if (u.length === 1)
    return u[0];
  const s = Math.floor(u.length / 2), c = u.sort((f, p) => f - p);
  return u.length % 2 !== 0 ? c[s] : (c[s - 1] + c[s]) / 2;
}, r1 = (a, l) => Array.from(new Set(l.map((u) => u.getValue(a))).values()), o1 = (a, l) => new Set(l.map((u) => u.getValue(a))).size, u1 = (a, l) => l.length, fd = {
  sum: e1,
  min: t1,
  max: n1,
  extent: a1,
  mean: i1,
  median: l1,
  unique: r1,
  uniqueCount: o1,
  count: u1
}, s1 = {
  getDefaultColumnDef: () => ({
    aggregatedCell: (a) => {
      var l, u;
      return (l = (u = a.getValue()) == null || u.toString == null ? void 0 : u.toString()) != null ? l : null;
    },
    aggregationFn: "auto"
  }),
  getInitialState: (a) => ({
    grouping: [],
    ...a
  }),
  getDefaultOptions: (a) => ({
    onGroupingChange: $t("grouping", a),
    groupedColumnMode: "reorder"
  }),
  createColumn: (a, l) => {
    a.toggleGrouping = () => {
      l.setGrouping((u) => u != null && u.includes(a.id) ? u.filter((s) => s !== a.id) : [...u ?? [], a.id]);
    }, a.getCanGroup = () => {
      var u, s;
      return ((u = a.columnDef.enableGrouping) != null ? u : !0) && ((s = l.options.enableGrouping) != null ? s : !0) && (!!a.accessorFn || !!a.columnDef.getGroupingValue);
    }, a.getIsGrouped = () => {
      var u;
      return (u = l.getState().grouping) == null ? void 0 : u.includes(a.id);
    }, a.getGroupedIndex = () => {
      var u;
      return (u = l.getState().grouping) == null ? void 0 : u.indexOf(a.id);
    }, a.getToggleGroupingHandler = () => {
      const u = a.getCanGroup();
      return () => {
        u && a.toggleGrouping();
      };
    }, a.getAutoAggregationFn = () => {
      const u = l.getCoreRowModel().flatRows[0], s = u == null ? void 0 : u.getValue(a.id);
      if (typeof s == "number")
        return fd.sum;
      if (Object.prototype.toString.call(s) === "[object Date]")
        return fd.extent;
    }, a.getAggregationFn = () => {
      var u, s;
      if (!a)
        throw new Error();
      return yu(a.columnDef.aggregationFn) ? a.columnDef.aggregationFn : a.columnDef.aggregationFn === "auto" ? a.getAutoAggregationFn() : (u = (s = l.options.aggregationFns) == null ? void 0 : s[a.columnDef.aggregationFn]) != null ? u : fd[a.columnDef.aggregationFn];
    };
  },
  createTable: (a) => {
    a.setGrouping = (l) => a.options.onGroupingChange == null ? void 0 : a.options.onGroupingChange(l), a.resetGrouping = (l) => {
      var u, s;
      a.setGrouping(l ? [] : (u = (s = a.initialState) == null ? void 0 : s.grouping) != null ? u : []);
    }, a.getPreGroupedRowModel = () => a.getFilteredRowModel(), a.getGroupedRowModel = () => (!a._getGroupedRowModel && a.options.getGroupedRowModel && (a._getGroupedRowModel = a.options.getGroupedRowModel(a)), a.options.manualGrouping || !a._getGroupedRowModel ? a.getPreGroupedRowModel() : a._getGroupedRowModel());
  },
  createRow: (a, l) => {
    a.getIsGrouped = () => !!a.groupingColumnId, a.getGroupingValue = (u) => {
      if (a._groupingValuesCache.hasOwnProperty(u))
        return a._groupingValuesCache[u];
      const s = l.getColumn(u);
      return s != null && s.columnDef.getGroupingValue ? (a._groupingValuesCache[u] = s.columnDef.getGroupingValue(a.original), a._groupingValuesCache[u]) : a.getValue(u);
    }, a._groupingValuesCache = {};
  },
  createCell: (a, l, u, s) => {
    a.getIsGrouped = () => l.getIsGrouped() && l.id === u.groupingColumnId, a.getIsPlaceholder = () => !a.getIsGrouped() && l.getIsGrouped(), a.getIsAggregated = () => {
      var c;
      return !a.getIsGrouped() && !a.getIsPlaceholder() && !!((c = u.subRows) != null && c.length);
    };
  }
};
function c1(a, l, u) {
  if (!(l != null && l.length) || !u)
    return a;
  const s = a.filter((f) => !l.includes(f.id));
  return u === "remove" ? s : [...l.map((f) => a.find((p) => p.id === f)).filter(Boolean), ...s];
}
const d1 = {
  getInitialState: (a) => ({
    columnOrder: [],
    ...a
  }),
  getDefaultOptions: (a) => ({
    onColumnOrderChange: $t("columnOrder", a)
  }),
  createColumn: (a, l) => {
    a.getIndex = de((u) => [yr(l, u)], (u) => u.findIndex((s) => s.id === a.id), fe(l.options, "debugColumns")), a.getIsFirstColumn = (u) => {
      var s;
      return ((s = yr(l, u)[0]) == null ? void 0 : s.id) === a.id;
    }, a.getIsLastColumn = (u) => {
      var s;
      const c = yr(l, u);
      return ((s = c[c.length - 1]) == null ? void 0 : s.id) === a.id;
    };
  },
  createTable: (a) => {
    a.setColumnOrder = (l) => a.options.onColumnOrderChange == null ? void 0 : a.options.onColumnOrderChange(l), a.resetColumnOrder = (l) => {
      var u;
      a.setColumnOrder(l ? [] : (u = a.initialState.columnOrder) != null ? u : []);
    }, a._getOrderColumnsFn = de(() => [a.getState().columnOrder, a.getState().grouping, a.options.groupedColumnMode], (l, u, s) => (c) => {
      let f = [];
      if (!(l != null && l.length))
        f = c;
      else {
        const p = [...l], h = [...c];
        for (; h.length && p.length; ) {
          const y = p.shift(), S = h.findIndex((_) => _.id === y);
          S > -1 && f.push(h.splice(S, 1)[0]);
        }
        f = [...f, ...h];
      }
      return c1(f, u, s);
    }, fe(a.options, "debugTable"));
  }
}, gd = () => ({
  left: [],
  right: []
}), f1 = {
  getInitialState: (a) => ({
    columnPinning: gd(),
    ...a
  }),
  getDefaultOptions: (a) => ({
    onColumnPinningChange: $t("columnPinning", a)
  }),
  createColumn: (a, l) => {
    a.pin = (u) => {
      const s = a.getLeafColumns().map((c) => c.id).filter(Boolean);
      l.setColumnPinning((c) => {
        var f, p;
        if (u === "right") {
          var h, y;
          return {
            left: ((h = c == null ? void 0 : c.left) != null ? h : []).filter((v) => !(s != null && s.includes(v))),
            right: [...((y = c == null ? void 0 : c.right) != null ? y : []).filter((v) => !(s != null && s.includes(v))), ...s]
          };
        }
        if (u === "left") {
          var S, _;
          return {
            left: [...((S = c == null ? void 0 : c.left) != null ? S : []).filter((v) => !(s != null && s.includes(v))), ...s],
            right: ((_ = c == null ? void 0 : c.right) != null ? _ : []).filter((v) => !(s != null && s.includes(v)))
          };
        }
        return {
          left: ((f = c == null ? void 0 : c.left) != null ? f : []).filter((v) => !(s != null && s.includes(v))),
          right: ((p = c == null ? void 0 : c.right) != null ? p : []).filter((v) => !(s != null && s.includes(v)))
        };
      });
    }, a.getCanPin = () => a.getLeafColumns().some((s) => {
      var c, f, p;
      return ((c = s.columnDef.enablePinning) != null ? c : !0) && ((f = (p = l.options.enableColumnPinning) != null ? p : l.options.enablePinning) != null ? f : !0);
    }), a.getIsPinned = () => {
      const u = a.getLeafColumns().map((h) => h.id), {
        left: s,
        right: c
      } = l.getState().columnPinning, f = u.some((h) => s == null ? void 0 : s.includes(h)), p = u.some((h) => c == null ? void 0 : c.includes(h));
      return f ? "left" : p ? "right" : !1;
    }, a.getPinnedIndex = () => {
      var u, s;
      const c = a.getIsPinned();
      return c ? (u = (s = l.getState().columnPinning) == null || (s = s[c]) == null ? void 0 : s.indexOf(a.id)) != null ? u : -1 : 0;
    };
  },
  createRow: (a, l) => {
    a.getCenterVisibleCells = de(() => [a._getAllVisibleCells(), l.getState().columnPinning.left, l.getState().columnPinning.right], (u, s, c) => {
      const f = [...s ?? [], ...c ?? []];
      return u.filter((p) => !f.includes(p.column.id));
    }, fe(l.options, "debugRows")), a.getLeftVisibleCells = de(() => [a._getAllVisibleCells(), l.getState().columnPinning.left], (u, s) => (s ?? []).map((f) => u.find((p) => p.column.id === f)).filter(Boolean).map((f) => ({
      ...f,
      position: "left"
    })), fe(l.options, "debugRows")), a.getRightVisibleCells = de(() => [a._getAllVisibleCells(), l.getState().columnPinning.right], (u, s) => (s ?? []).map((f) => u.find((p) => p.column.id === f)).filter(Boolean).map((f) => ({
      ...f,
      position: "right"
    })), fe(l.options, "debugRows"));
  },
  createTable: (a) => {
    a.setColumnPinning = (l) => a.options.onColumnPinningChange == null ? void 0 : a.options.onColumnPinningChange(l), a.resetColumnPinning = (l) => {
      var u, s;
      return a.setColumnPinning(l ? gd() : (u = (s = a.initialState) == null ? void 0 : s.columnPinning) != null ? u : gd());
    }, a.getIsSomeColumnsPinned = (l) => {
      var u;
      const s = a.getState().columnPinning;
      if (!l) {
        var c, f;
        return !!((c = s.left) != null && c.length || (f = s.right) != null && f.length);
      }
      return !!((u = s[l]) != null && u.length);
    }, a.getLeftLeafColumns = de(() => [a.getAllLeafColumns(), a.getState().columnPinning.left], (l, u) => (u ?? []).map((s) => l.find((c) => c.id === s)).filter(Boolean), fe(a.options, "debugColumns")), a.getRightLeafColumns = de(() => [a.getAllLeafColumns(), a.getState().columnPinning.right], (l, u) => (u ?? []).map((s) => l.find((c) => c.id === s)).filter(Boolean), fe(a.options, "debugColumns")), a.getCenterLeafColumns = de(() => [a.getAllLeafColumns(), a.getState().columnPinning.left, a.getState().columnPinning.right], (l, u, s) => {
      const c = [...u ?? [], ...s ?? []];
      return l.filter((f) => !c.includes(f.id));
    }, fe(a.options, "debugColumns"));
  }
};
function g1(a) {
  return a || (typeof document < "u" ? document : null);
}
const Jo = {
  size: 150,
  minSize: 20,
  maxSize: Number.MAX_SAFE_INTEGER
}, pd = () => ({
  startOffset: null,
  startSize: null,
  deltaOffset: null,
  deltaPercentage: null,
  isResizingColumn: !1,
  columnSizingStart: []
}), p1 = {
  getDefaultColumnDef: () => Jo,
  getInitialState: (a) => ({
    columnSizing: {},
    columnSizingInfo: pd(),
    ...a
  }),
  getDefaultOptions: (a) => ({
    columnResizeMode: "onEnd",
    columnResizeDirection: "ltr",
    onColumnSizingChange: $t("columnSizing", a),
    onColumnSizingInfoChange: $t("columnSizingInfo", a)
  }),
  createColumn: (a, l) => {
    a.getSize = () => {
      var u, s, c;
      const f = l.getState().columnSizing[a.id];
      return Math.min(Math.max((u = a.columnDef.minSize) != null ? u : Jo.minSize, (s = f ?? a.columnDef.size) != null ? s : Jo.size), (c = a.columnDef.maxSize) != null ? c : Jo.maxSize);
    }, a.getStart = de((u) => [u, yr(l, u), l.getState().columnSizing], (u, s) => s.slice(0, a.getIndex(u)).reduce((c, f) => c + f.getSize(), 0), fe(l.options, "debugColumns")), a.getAfter = de((u) => [u, yr(l, u), l.getState().columnSizing], (u, s) => s.slice(a.getIndex(u) + 1).reduce((c, f) => c + f.getSize(), 0), fe(l.options, "debugColumns")), a.resetSize = () => {
      l.setColumnSizing((u) => {
        let {
          [a.id]: s,
          ...c
        } = u;
        return c;
      });
    }, a.getCanResize = () => {
      var u, s;
      return ((u = a.columnDef.enableResizing) != null ? u : !0) && ((s = l.options.enableColumnResizing) != null ? s : !0);
    }, a.getIsResizing = () => l.getState().columnSizingInfo.isResizingColumn === a.id;
  },
  createHeader: (a, l) => {
    a.getSize = () => {
      let u = 0;
      const s = (c) => {
        if (c.subHeaders.length)
          c.subHeaders.forEach(s);
        else {
          var f;
          u += (f = c.column.getSize()) != null ? f : 0;
        }
      };
      return s(a), u;
    }, a.getStart = () => {
      if (a.index > 0) {
        const u = a.headerGroup.headers[a.index - 1];
        return u.getStart() + u.getSize();
      }
      return 0;
    }, a.getResizeHandler = (u) => {
      const s = l.getColumn(a.column.id), c = s == null ? void 0 : s.getCanResize();
      return (f) => {
        if (!s || !c || (f.persist == null || f.persist(), md(f) && f.touches && f.touches.length > 1))
          return;
        const p = a.getSize(), h = a ? a.getLeafHeaders().map((N) => [N.column.id, N.column.getSize()]) : [[s.id, s.getSize()]], y = md(f) ? Math.round(f.touches[0].clientX) : f.clientX, S = {}, _ = (N, Y) => {
          typeof Y == "number" && (l.setColumnSizingInfo((k) => {
            var W, j;
            const K = l.options.columnResizeDirection === "rtl" ? -1 : 1, G = (Y - ((W = k == null ? void 0 : k.startOffset) != null ? W : 0)) * K, X = Math.max(G / ((j = k == null ? void 0 : k.startSize) != null ? j : 0), -0.999999);
            return k.columnSizingStart.forEach((oe) => {
              let [pe, ye] = oe;
              S[pe] = Math.round(Math.max(ye + ye * X, 0) * 100) / 100;
            }), {
              ...k,
              deltaOffset: G,
              deltaPercentage: X
            };
          }), (l.options.columnResizeMode === "onChange" || N === "end") && l.setColumnSizing((k) => ({
            ...k,
            ...S
          })));
        }, v = (N) => _("move", N), C = (N) => {
          _("end", N), l.setColumnSizingInfo((Y) => ({
            ...Y,
            isResizingColumn: !1,
            startOffset: null,
            startSize: null,
            deltaOffset: null,
            deltaPercentage: null,
            columnSizingStart: []
          }));
        }, D = g1(u), U = {
          moveHandler: (N) => v(N.clientX),
          upHandler: (N) => {
            D == null || D.removeEventListener("mousemove", U.moveHandler), D == null || D.removeEventListener("mouseup", U.upHandler), C(N.clientX);
          }
        }, O = {
          moveHandler: (N) => (N.cancelable && (N.preventDefault(), N.stopPropagation()), v(N.touches[0].clientX), !1),
          upHandler: (N) => {
            var Y;
            D == null || D.removeEventListener("touchmove", O.moveHandler), D == null || D.removeEventListener("touchend", O.upHandler), N.cancelable && (N.preventDefault(), N.stopPropagation()), C((Y = N.touches[0]) == null ? void 0 : Y.clientX);
          }
        }, L = m1() ? {
          passive: !1
        } : !1;
        md(f) ? (D == null || D.addEventListener("touchmove", O.moveHandler, L), D == null || D.addEventListener("touchend", O.upHandler, L)) : (D == null || D.addEventListener("mousemove", U.moveHandler, L), D == null || D.addEventListener("mouseup", U.upHandler, L)), l.setColumnSizingInfo((N) => ({
          ...N,
          startOffset: y,
          startSize: p,
          deltaOffset: 0,
          deltaPercentage: 0,
          columnSizingStart: h,
          isResizingColumn: s.id
        }));
      };
    };
  },
  createTable: (a) => {
    a.setColumnSizing = (l) => a.options.onColumnSizingChange == null ? void 0 : a.options.onColumnSizingChange(l), a.setColumnSizingInfo = (l) => a.options.onColumnSizingInfoChange == null ? void 0 : a.options.onColumnSizingInfoChange(l), a.resetColumnSizing = (l) => {
      var u;
      a.setColumnSizing(l ? {} : (u = a.initialState.columnSizing) != null ? u : {});
    }, a.resetHeaderSizeInfo = (l) => {
      var u;
      a.setColumnSizingInfo(l ? pd() : (u = a.initialState.columnSizingInfo) != null ? u : pd());
    }, a.getTotalSize = () => {
      var l, u;
      return (l = (u = a.getHeaderGroups()[0]) == null ? void 0 : u.headers.reduce((s, c) => s + c.getSize(), 0)) != null ? l : 0;
    }, a.getLeftTotalSize = () => {
      var l, u;
      return (l = (u = a.getLeftHeaderGroups()[0]) == null ? void 0 : u.headers.reduce((s, c) => s + c.getSize(), 0)) != null ? l : 0;
    }, a.getCenterTotalSize = () => {
      var l, u;
      return (l = (u = a.getCenterHeaderGroups()[0]) == null ? void 0 : u.headers.reduce((s, c) => s + c.getSize(), 0)) != null ? l : 0;
    }, a.getRightTotalSize = () => {
      var l, u;
      return (l = (u = a.getRightHeaderGroups()[0]) == null ? void 0 : u.headers.reduce((s, c) => s + c.getSize(), 0)) != null ? l : 0;
    };
  }
};
let Wo = null;
function m1() {
  if (typeof Wo == "boolean") return Wo;
  let a = !1;
  try {
    const l = {
      get passive() {
        return a = !0, !1;
      }
    }, u = () => {
    };
    window.addEventListener("test", u, l), window.removeEventListener("test", u);
  } catch {
    a = !1;
  }
  return Wo = a, Wo;
}
function md(a) {
  return a.type === "touchstart";
}
const h1 = {
  getInitialState: (a) => ({
    columnVisibility: {},
    ...a
  }),
  getDefaultOptions: (a) => ({
    onColumnVisibilityChange: $t("columnVisibility", a)
  }),
  createColumn: (a, l) => {
    a.toggleVisibility = (u) => {
      a.getCanHide() && l.setColumnVisibility((s) => ({
        ...s,
        [a.id]: u ?? !a.getIsVisible()
      }));
    }, a.getIsVisible = () => {
      var u, s;
      const c = a.columns;
      return (u = c.length ? c.some((f) => f.getIsVisible()) : (s = l.getState().columnVisibility) == null ? void 0 : s[a.id]) != null ? u : !0;
    }, a.getCanHide = () => {
      var u, s;
      return ((u = a.columnDef.enableHiding) != null ? u : !0) && ((s = l.options.enableHiding) != null ? s : !0);
    }, a.getToggleVisibilityHandler = () => (u) => {
      a.toggleVisibility == null || a.toggleVisibility(u.target.checked);
    };
  },
  createRow: (a, l) => {
    a._getAllVisibleCells = de(() => [a.getAllCells(), l.getState().columnVisibility], (u) => u.filter((s) => s.column.getIsVisible()), fe(l.options, "debugRows")), a.getVisibleCells = de(() => [a.getLeftVisibleCells(), a.getCenterVisibleCells(), a.getRightVisibleCells()], (u, s, c) => [...u, ...s, ...c], fe(l.options, "debugRows"));
  },
  createTable: (a) => {
    const l = (u, s) => de(() => [s(), s().filter((c) => c.getIsVisible()).map((c) => c.id).join("_")], (c) => c.filter((f) => f.getIsVisible == null ? void 0 : f.getIsVisible()), fe(a.options, "debugColumns"));
    a.getVisibleFlatColumns = l("getVisibleFlatColumns", () => a.getAllFlatColumns()), a.getVisibleLeafColumns = l("getVisibleLeafColumns", () => a.getAllLeafColumns()), a.getLeftVisibleLeafColumns = l("getLeftVisibleLeafColumns", () => a.getLeftLeafColumns()), a.getRightVisibleLeafColumns = l("getRightVisibleLeafColumns", () => a.getRightLeafColumns()), a.getCenterVisibleLeafColumns = l("getCenterVisibleLeafColumns", () => a.getCenterLeafColumns()), a.setColumnVisibility = (u) => a.options.onColumnVisibilityChange == null ? void 0 : a.options.onColumnVisibilityChange(u), a.resetColumnVisibility = (u) => {
      var s;
      a.setColumnVisibility(u ? {} : (s = a.initialState.columnVisibility) != null ? s : {});
    }, a.toggleAllColumnsVisible = (u) => {
      var s;
      u = (s = u) != null ? s : !a.getIsAllColumnsVisible(), a.setColumnVisibility(a.getAllLeafColumns().reduce((c, f) => ({
        ...c,
        [f.id]: u || !(f.getCanHide != null && f.getCanHide())
      }), {}));
    }, a.getIsAllColumnsVisible = () => !a.getAllLeafColumns().some((u) => !(u.getIsVisible != null && u.getIsVisible())), a.getIsSomeColumnsVisible = () => a.getAllLeafColumns().some((u) => u.getIsVisible == null ? void 0 : u.getIsVisible()), a.getToggleAllColumnsVisibilityHandler = () => (u) => {
      var s;
      a.toggleAllColumnsVisible((s = u.target) == null ? void 0 : s.checked);
    };
  }
};
function yr(a, l) {
  return l ? l === "center" ? a.getCenterVisibleLeafColumns() : l === "left" ? a.getLeftVisibleLeafColumns() : a.getRightVisibleLeafColumns() : a.getVisibleLeafColumns();
}
const v1 = {
  createTable: (a) => {
    a._getGlobalFacetedRowModel = a.options.getFacetedRowModel && a.options.getFacetedRowModel(a, "__global__"), a.getGlobalFacetedRowModel = () => a.options.manualFiltering || !a._getGlobalFacetedRowModel ? a.getPreFilteredRowModel() : a._getGlobalFacetedRowModel(), a._getGlobalFacetedUniqueValues = a.options.getFacetedUniqueValues && a.options.getFacetedUniqueValues(a, "__global__"), a.getGlobalFacetedUniqueValues = () => a._getGlobalFacetedUniqueValues ? a._getGlobalFacetedUniqueValues() : /* @__PURE__ */ new Map(), a._getGlobalFacetedMinMaxValues = a.options.getFacetedMinMaxValues && a.options.getFacetedMinMaxValues(a, "__global__"), a.getGlobalFacetedMinMaxValues = () => {
      if (a._getGlobalFacetedMinMaxValues)
        return a._getGlobalFacetedMinMaxValues();
    };
  }
}, y1 = {
  getInitialState: (a) => ({
    globalFilter: void 0,
    ...a
  }),
  getDefaultOptions: (a) => ({
    onGlobalFilterChange: $t("globalFilter", a),
    globalFilterFn: "auto",
    getColumnCanGlobalFilter: (l) => {
      var u;
      const s = (u = a.getCoreRowModel().flatRows[0]) == null || (u = u._getAllCellsByColumnId()[l.id]) == null ? void 0 : u.getValue();
      return typeof s == "string" || typeof s == "number";
    }
  }),
  createColumn: (a, l) => {
    a.getCanGlobalFilter = () => {
      var u, s, c, f;
      return ((u = a.columnDef.enableGlobalFilter) != null ? u : !0) && ((s = l.options.enableGlobalFilter) != null ? s : !0) && ((c = l.options.enableFilters) != null ? c : !0) && ((f = l.options.getColumnCanGlobalFilter == null ? void 0 : l.options.getColumnCanGlobalFilter(a)) != null ? f : !0) && !!a.accessorFn;
    };
  },
  createTable: (a) => {
    a.getGlobalAutoFilterFn = () => Zn.includesString, a.getGlobalFilterFn = () => {
      var l, u;
      const {
        globalFilterFn: s
      } = a.options;
      return yu(s) ? s : s === "auto" ? a.getGlobalAutoFilterFn() : (l = (u = a.options.filterFns) == null ? void 0 : u[s]) != null ? l : Zn[s];
    }, a.setGlobalFilter = (l) => {
      a.options.onGlobalFilterChange == null || a.options.onGlobalFilterChange(l);
    }, a.resetGlobalFilter = (l) => {
      a.setGlobalFilter(l ? void 0 : a.initialState.globalFilter);
    };
  }
}, b1 = {
  getInitialState: (a) => ({
    expanded: {},
    ...a
  }),
  getDefaultOptions: (a) => ({
    onExpandedChange: $t("expanded", a),
    paginateExpandedRows: !0
  }),
  createTable: (a) => {
    let l = !1, u = !1;
    a._autoResetExpanded = () => {
      var s, c;
      if (!l) {
        a._queue(() => {
          l = !0;
        });
        return;
      }
      if ((s = (c = a.options.autoResetAll) != null ? c : a.options.autoResetExpanded) != null ? s : !a.options.manualExpanding) {
        if (u) return;
        u = !0, a._queue(() => {
          a.resetExpanded(), u = !1;
        });
      }
    }, a.setExpanded = (s) => a.options.onExpandedChange == null ? void 0 : a.options.onExpandedChange(s), a.toggleAllRowsExpanded = (s) => {
      s ?? !a.getIsAllRowsExpanded() ? a.setExpanded(!0) : a.setExpanded({});
    }, a.resetExpanded = (s) => {
      var c, f;
      a.setExpanded(s ? {} : (c = (f = a.initialState) == null ? void 0 : f.expanded) != null ? c : {});
    }, a.getCanSomeRowsExpand = () => a.getPrePaginationRowModel().flatRows.some((s) => s.getCanExpand()), a.getToggleAllRowsExpandedHandler = () => (s) => {
      s.persist == null || s.persist(), a.toggleAllRowsExpanded();
    }, a.getIsSomeRowsExpanded = () => {
      const s = a.getState().expanded;
      return s === !0 || Object.values(s).some(Boolean);
    }, a.getIsAllRowsExpanded = () => {
      const s = a.getState().expanded;
      return typeof s == "boolean" ? s === !0 : !(!Object.keys(s).length || a.getRowModel().flatRows.some((c) => !c.getIsExpanded()));
    }, a.getExpandedDepth = () => {
      let s = 0;
      return (a.getState().expanded === !0 ? Object.keys(a.getRowModel().rowsById) : Object.keys(a.getState().expanded)).forEach((f) => {
        const p = f.split(".");
        s = Math.max(s, p.length);
      }), s;
    }, a.getPreExpandedRowModel = () => a.getSortedRowModel(), a.getExpandedRowModel = () => (!a._getExpandedRowModel && a.options.getExpandedRowModel && (a._getExpandedRowModel = a.options.getExpandedRowModel(a)), a.options.manualExpanding || !a._getExpandedRowModel ? a.getPreExpandedRowModel() : a._getExpandedRowModel());
  },
  createRow: (a, l) => {
    a.toggleExpanded = (u) => {
      l.setExpanded((s) => {
        var c;
        const f = s === !0 ? !0 : !!(s != null && s[a.id]);
        let p = {};
        if (s === !0 ? Object.keys(l.getRowModel().rowsById).forEach((h) => {
          p[h] = !0;
        }) : p = s, u = (c = u) != null ? c : !f, !f && u)
          return {
            ...p,
            [a.id]: !0
          };
        if (f && !u) {
          const {
            [a.id]: h,
            ...y
          } = p;
          return y;
        }
        return s;
      });
    }, a.getIsExpanded = () => {
      var u;
      const s = l.getState().expanded;
      return !!((u = l.options.getIsRowExpanded == null ? void 0 : l.options.getIsRowExpanded(a)) != null ? u : s === !0 || s != null && s[a.id]);
    }, a.getCanExpand = () => {
      var u, s, c;
      return (u = l.options.getRowCanExpand == null ? void 0 : l.options.getRowCanExpand(a)) != null ? u : ((s = l.options.enableExpanding) != null ? s : !0) && !!((c = a.subRows) != null && c.length);
    }, a.getIsAllParentsExpanded = () => {
      let u = !0, s = a;
      for (; u && s.parentId; )
        s = l.getRow(s.parentId, !0), u = s.getIsExpanded();
      return u;
    }, a.getToggleExpandedHandler = () => {
      const u = a.getCanExpand();
      return () => {
        u && a.toggleExpanded();
      };
    };
  }
}, Nd = 0, jd = 10, hd = () => ({
  pageIndex: Nd,
  pageSize: jd
}), x1 = {
  getInitialState: (a) => ({
    ...a,
    pagination: {
      ...hd(),
      ...a == null ? void 0 : a.pagination
    }
  }),
  getDefaultOptions: (a) => ({
    onPaginationChange: $t("pagination", a)
  }),
  createTable: (a) => {
    let l = !1, u = !1;
    a._autoResetPageIndex = () => {
      var s, c;
      if (!l) {
        a._queue(() => {
          l = !0;
        });
        return;
      }
      if ((s = (c = a.options.autoResetAll) != null ? c : a.options.autoResetPageIndex) != null ? s : !a.options.manualPagination) {
        if (u) return;
        u = !0, a._queue(() => {
          a.resetPageIndex(), u = !1;
        });
      }
    }, a.setPagination = (s) => {
      const c = (f) => La(s, f);
      return a.options.onPaginationChange == null ? void 0 : a.options.onPaginationChange(c);
    }, a.resetPagination = (s) => {
      var c;
      a.setPagination(s ? hd() : (c = a.initialState.pagination) != null ? c : hd());
    }, a.setPageIndex = (s) => {
      a.setPagination((c) => {
        let f = La(s, c.pageIndex);
        const p = typeof a.options.pageCount > "u" || a.options.pageCount === -1 ? Number.MAX_SAFE_INTEGER : a.options.pageCount - 1;
        return f = Math.max(0, Math.min(f, p)), {
          ...c,
          pageIndex: f
        };
      });
    }, a.resetPageIndex = (s) => {
      var c, f;
      a.setPageIndex(s ? Nd : (c = (f = a.initialState) == null || (f = f.pagination) == null ? void 0 : f.pageIndex) != null ? c : Nd);
    }, a.resetPageSize = (s) => {
      var c, f;
      a.setPageSize(s ? jd : (c = (f = a.initialState) == null || (f = f.pagination) == null ? void 0 : f.pageSize) != null ? c : jd);
    }, a.setPageSize = (s) => {
      a.setPagination((c) => {
        const f = Math.max(1, La(s, c.pageSize)), p = c.pageSize * c.pageIndex, h = Math.floor(p / f);
        return {
          ...c,
          pageIndex: h,
          pageSize: f
        };
      });
    }, a.setPageCount = (s) => a.setPagination((c) => {
      var f;
      let p = La(s, (f = a.options.pageCount) != null ? f : -1);
      return typeof p == "number" && (p = Math.max(-1, p)), {
        ...c,
        pageCount: p
      };
    }), a.getPageOptions = de(() => [a.getPageCount()], (s) => {
      let c = [];
      return s && s > 0 && (c = [...new Array(s)].fill(null).map((f, p) => p)), c;
    }, fe(a.options, "debugTable")), a.getCanPreviousPage = () => a.getState().pagination.pageIndex > 0, a.getCanNextPage = () => {
      const {
        pageIndex: s
      } = a.getState().pagination, c = a.getPageCount();
      return c === -1 ? !0 : c === 0 ? !1 : s < c - 1;
    }, a.previousPage = () => a.setPageIndex((s) => s - 1), a.nextPage = () => a.setPageIndex((s) => s + 1), a.firstPage = () => a.setPageIndex(0), a.lastPage = () => a.setPageIndex(a.getPageCount() - 1), a.getPrePaginationRowModel = () => a.getExpandedRowModel(), a.getPaginationRowModel = () => (!a._getPaginationRowModel && a.options.getPaginationRowModel && (a._getPaginationRowModel = a.options.getPaginationRowModel(a)), a.options.manualPagination || !a._getPaginationRowModel ? a.getPrePaginationRowModel() : a._getPaginationRowModel()), a.getPageCount = () => {
      var s;
      return (s = a.options.pageCount) != null ? s : Math.ceil(a.getRowCount() / a.getState().pagination.pageSize);
    }, a.getRowCount = () => {
      var s;
      return (s = a.options.rowCount) != null ? s : a.getPrePaginationRowModel().rows.length;
    };
  }
}, vd = () => ({
  top: [],
  bottom: []
}), S1 = {
  getInitialState: (a) => ({
    rowPinning: vd(),
    ...a
  }),
  getDefaultOptions: (a) => ({
    onRowPinningChange: $t("rowPinning", a)
  }),
  createRow: (a, l) => {
    a.pin = (u, s, c) => {
      const f = s ? a.getLeafRows().map((y) => {
        let {
          id: S
        } = y;
        return S;
      }) : [], p = c ? a.getParentRows().map((y) => {
        let {
          id: S
        } = y;
        return S;
      }) : [], h = /* @__PURE__ */ new Set([...p, a.id, ...f]);
      l.setRowPinning((y) => {
        var S, _;
        if (u === "bottom") {
          var v, C;
          return {
            top: ((v = y == null ? void 0 : y.top) != null ? v : []).filter((O) => !(h != null && h.has(O))),
            bottom: [...((C = y == null ? void 0 : y.bottom) != null ? C : []).filter((O) => !(h != null && h.has(O))), ...Array.from(h)]
          };
        }
        if (u === "top") {
          var D, U;
          return {
            top: [...((D = y == null ? void 0 : y.top) != null ? D : []).filter((O) => !(h != null && h.has(O))), ...Array.from(h)],
            bottom: ((U = y == null ? void 0 : y.bottom) != null ? U : []).filter((O) => !(h != null && h.has(O)))
          };
        }
        return {
          top: ((S = y == null ? void 0 : y.top) != null ? S : []).filter((O) => !(h != null && h.has(O))),
          bottom: ((_ = y == null ? void 0 : y.bottom) != null ? _ : []).filter((O) => !(h != null && h.has(O)))
        };
      });
    }, a.getCanPin = () => {
      var u;
      const {
        enableRowPinning: s,
        enablePinning: c
      } = l.options;
      return typeof s == "function" ? s(a) : (u = s ?? c) != null ? u : !0;
    }, a.getIsPinned = () => {
      const u = [a.id], {
        top: s,
        bottom: c
      } = l.getState().rowPinning, f = u.some((h) => s == null ? void 0 : s.includes(h)), p = u.some((h) => c == null ? void 0 : c.includes(h));
      return f ? "top" : p ? "bottom" : !1;
    }, a.getPinnedIndex = () => {
      var u, s;
      const c = a.getIsPinned();
      if (!c) return -1;
      const f = (u = c === "top" ? l.getTopRows() : l.getBottomRows()) == null ? void 0 : u.map((p) => {
        let {
          id: h
        } = p;
        return h;
      });
      return (s = f == null ? void 0 : f.indexOf(a.id)) != null ? s : -1;
    };
  },
  createTable: (a) => {
    a.setRowPinning = (l) => a.options.onRowPinningChange == null ? void 0 : a.options.onRowPinningChange(l), a.resetRowPinning = (l) => {
      var u, s;
      return a.setRowPinning(l ? vd() : (u = (s = a.initialState) == null ? void 0 : s.rowPinning) != null ? u : vd());
    }, a.getIsSomeRowsPinned = (l) => {
      var u;
      const s = a.getState().rowPinning;
      if (!l) {
        var c, f;
        return !!((c = s.top) != null && c.length || (f = s.bottom) != null && f.length);
      }
      return !!((u = s[l]) != null && u.length);
    }, a._getPinnedRows = (l, u, s) => {
      var c;
      return ((c = a.options.keepPinnedRows) == null || c ? (
        //get all rows that are pinned even if they would not be otherwise visible
        //account for expanded parent rows, but not pagination or filtering
        (u ?? []).map((p) => {
          const h = a.getRow(p, !0);
          return h.getIsAllParentsExpanded() ? h : null;
        })
      ) : (
        //else get only visible rows that are pinned
        (u ?? []).map((p) => l.find((h) => h.id === p))
      )).filter(Boolean).map((p) => ({
        ...p,
        position: s
      }));
    }, a.getTopRows = de(() => [a.getRowModel().rows, a.getState().rowPinning.top], (l, u) => a._getPinnedRows(l, u, "top"), fe(a.options, "debugRows")), a.getBottomRows = de(() => [a.getRowModel().rows, a.getState().rowPinning.bottom], (l, u) => a._getPinnedRows(l, u, "bottom"), fe(a.options, "debugRows")), a.getCenterRows = de(() => [a.getRowModel().rows, a.getState().rowPinning.top, a.getState().rowPinning.bottom], (l, u, s) => {
      const c = /* @__PURE__ */ new Set([...u ?? [], ...s ?? []]);
      return l.filter((f) => !c.has(f.id));
    }, fe(a.options, "debugRows"));
  }
}, _1 = {
  getInitialState: (a) => ({
    rowSelection: {},
    ...a
  }),
  getDefaultOptions: (a) => ({
    onRowSelectionChange: $t("rowSelection", a),
    enableRowSelection: !0,
    enableMultiRowSelection: !0,
    enableSubRowSelection: !0
    // enableGroupingRowSelection: false,
    // isAdditiveSelectEvent: (e: unknown) => !!e.metaKey,
    // isInclusiveSelectEvent: (e: unknown) => !!e.shiftKey,
  }),
  createTable: (a) => {
    a.setRowSelection = (l) => a.options.onRowSelectionChange == null ? void 0 : a.options.onRowSelectionChange(l), a.resetRowSelection = (l) => {
      var u;
      return a.setRowSelection(l ? {} : (u = a.initialState.rowSelection) != null ? u : {});
    }, a.toggleAllRowsSelected = (l) => {
      a.setRowSelection((u) => {
        l = typeof l < "u" ? l : !a.getIsAllRowsSelected();
        const s = {
          ...u
        }, c = a.getPreGroupedRowModel().flatRows;
        return l ? c.forEach((f) => {
          f.getCanSelect() && (s[f.id] = !0);
        }) : c.forEach((f) => {
          delete s[f.id];
        }), s;
      });
    }, a.toggleAllPageRowsSelected = (l) => a.setRowSelection((u) => {
      const s = typeof l < "u" ? l : !a.getIsAllPageRowsSelected(), c = {
        ...u
      };
      return a.getRowModel().rows.forEach((f) => {
        Hd(c, f.id, s, !0, a);
      }), c;
    }), a.getPreSelectedRowModel = () => a.getCoreRowModel(), a.getSelectedRowModel = de(() => [a.getState().rowSelection, a.getCoreRowModel()], (l, u) => Object.keys(l).length ? yd(a, u) : {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, fe(a.options, "debugTable")), a.getFilteredSelectedRowModel = de(() => [a.getState().rowSelection, a.getFilteredRowModel()], (l, u) => Object.keys(l).length ? yd(a, u) : {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, fe(a.options, "debugTable")), a.getGroupedSelectedRowModel = de(() => [a.getState().rowSelection, a.getSortedRowModel()], (l, u) => Object.keys(l).length ? yd(a, u) : {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, fe(a.options, "debugTable")), a.getIsAllRowsSelected = () => {
      const l = a.getFilteredRowModel().flatRows, {
        rowSelection: u
      } = a.getState();
      let s = !!(l.length && Object.keys(u).length);
      return s && l.some((c) => c.getCanSelect() && !u[c.id]) && (s = !1), s;
    }, a.getIsAllPageRowsSelected = () => {
      const l = a.getPaginationRowModel().flatRows.filter((c) => c.getCanSelect()), {
        rowSelection: u
      } = a.getState();
      let s = !!l.length;
      return s && l.some((c) => !u[c.id]) && (s = !1), s;
    }, a.getIsSomeRowsSelected = () => {
      var l;
      const u = Object.keys((l = a.getState().rowSelection) != null ? l : {}).length;
      return u > 0 && u < a.getFilteredRowModel().flatRows.length;
    }, a.getIsSomePageRowsSelected = () => {
      const l = a.getPaginationRowModel().flatRows;
      return a.getIsAllPageRowsSelected() ? !1 : l.filter((u) => u.getCanSelect()).some((u) => u.getIsSelected() || u.getIsSomeSelected());
    }, a.getToggleAllRowsSelectedHandler = () => (l) => {
      a.toggleAllRowsSelected(l.target.checked);
    }, a.getToggleAllPageRowsSelectedHandler = () => (l) => {
      a.toggleAllPageRowsSelected(l.target.checked);
    };
  },
  createRow: (a, l) => {
    a.toggleSelected = (u, s) => {
      const c = a.getIsSelected();
      l.setRowSelection((f) => {
        var p;
        if (u = typeof u < "u" ? u : !c, a.getCanSelect() && c === u)
          return f;
        const h = {
          ...f
        };
        return Hd(h, a.id, u, (p = s == null ? void 0 : s.selectChildren) != null ? p : !0, l), h;
      });
    }, a.getIsSelected = () => {
      const {
        rowSelection: u
      } = l.getState();
      return lf(a, u);
    }, a.getIsSomeSelected = () => {
      const {
        rowSelection: u
      } = l.getState();
      return Ud(a, u) === "some";
    }, a.getIsAllSubRowsSelected = () => {
      const {
        rowSelection: u
      } = l.getState();
      return Ud(a, u) === "all";
    }, a.getCanSelect = () => {
      var u;
      return typeof l.options.enableRowSelection == "function" ? l.options.enableRowSelection(a) : (u = l.options.enableRowSelection) != null ? u : !0;
    }, a.getCanSelectSubRows = () => {
      var u;
      return typeof l.options.enableSubRowSelection == "function" ? l.options.enableSubRowSelection(a) : (u = l.options.enableSubRowSelection) != null ? u : !0;
    }, a.getCanMultiSelect = () => {
      var u;
      return typeof l.options.enableMultiRowSelection == "function" ? l.options.enableMultiRowSelection(a) : (u = l.options.enableMultiRowSelection) != null ? u : !0;
    }, a.getToggleSelectedHandler = () => {
      const u = a.getCanSelect();
      return (s) => {
        var c;
        u && a.toggleSelected((c = s.target) == null ? void 0 : c.checked);
      };
    };
  }
}, Hd = (a, l, u, s, c) => {
  var f;
  const p = c.getRow(l, !0);
  u ? (p.getCanMultiSelect() || Object.keys(a).forEach((h) => delete a[h]), p.getCanSelect() && (a[l] = !0)) : delete a[l], s && (f = p.subRows) != null && f.length && p.getCanSelectSubRows() && p.subRows.forEach((h) => Hd(a, h.id, u, s, c));
};
function yd(a, l) {
  const u = a.getState().rowSelection, s = [], c = {}, f = function(p, h) {
    return p.map((y) => {
      var S;
      const _ = lf(y, u);
      if (_ && (s.push(y), c[y.id] = y), (S = y.subRows) != null && S.length && (y = {
        ...y,
        subRows: f(y.subRows)
      }), _)
        return y;
    }).filter(Boolean);
  };
  return {
    rows: f(l.rows),
    flatRows: s,
    rowsById: c
  };
}
function lf(a, l) {
  var u;
  return (u = l[a.id]) != null ? u : !1;
}
function Ud(a, l, u) {
  var s;
  if (!((s = a.subRows) != null && s.length)) return !1;
  let c = !0, f = !1;
  return a.subRows.forEach((p) => {
    if (!(f && !c) && (p.getCanSelect() && (lf(p, l) ? f = !0 : c = !1), p.subRows && p.subRows.length)) {
      const h = Ud(p, l);
      h === "all" ? f = !0 : (h === "some" && (f = !0), c = !1);
    }
  }), c ? "all" : f ? "some" : !1;
}
const Ld = /([0-9]+)/gm, C1 = (a, l, u) => uy(qa(a.getValue(u)).toLowerCase(), qa(l.getValue(u)).toLowerCase()), E1 = (a, l, u) => uy(qa(a.getValue(u)), qa(l.getValue(u))), z1 = (a, l, u) => rf(qa(a.getValue(u)).toLowerCase(), qa(l.getValue(u)).toLowerCase()), w1 = (a, l, u) => rf(qa(a.getValue(u)), qa(l.getValue(u))), T1 = (a, l, u) => {
  const s = a.getValue(u), c = l.getValue(u);
  return s > c ? 1 : s < c ? -1 : 0;
}, R1 = (a, l, u) => rf(a.getValue(u), l.getValue(u));
function rf(a, l) {
  return a === l ? 0 : a > l ? 1 : -1;
}
function qa(a) {
  return typeof a == "number" ? isNaN(a) || a === 1 / 0 || a === -1 / 0 ? "" : String(a) : typeof a == "string" ? a : "";
}
function uy(a, l) {
  const u = a.split(Ld).filter(Boolean), s = l.split(Ld).filter(Boolean);
  for (; u.length && s.length; ) {
    const c = u.shift(), f = s.shift(), p = parseInt(c, 10), h = parseInt(f, 10), y = [p, h].sort();
    if (isNaN(y[0])) {
      if (c > f)
        return 1;
      if (f > c)
        return -1;
      continue;
    }
    if (isNaN(y[1]))
      return isNaN(p) ? -1 : 1;
    if (p > h)
      return 1;
    if (h > p)
      return -1;
  }
  return u.length - s.length;
}
const gr = {
  alphanumeric: C1,
  alphanumericCaseSensitive: E1,
  text: z1,
  textCaseSensitive: w1,
  datetime: T1,
  basic: R1
}, O1 = {
  getInitialState: (a) => ({
    sorting: [],
    ...a
  }),
  getDefaultColumnDef: () => ({
    sortingFn: "auto",
    sortUndefined: 1
  }),
  getDefaultOptions: (a) => ({
    onSortingChange: $t("sorting", a),
    isMultiSortEvent: (l) => l.shiftKey
  }),
  createColumn: (a, l) => {
    a.getAutoSortingFn = () => {
      const u = l.getFilteredRowModel().flatRows.slice(10);
      let s = !1;
      for (const c of u) {
        const f = c == null ? void 0 : c.getValue(a.id);
        if (Object.prototype.toString.call(f) === "[object Date]")
          return gr.datetime;
        if (typeof f == "string" && (s = !0, f.split(Ld).length > 1))
          return gr.alphanumeric;
      }
      return s ? gr.text : gr.basic;
    }, a.getAutoSortDir = () => {
      const u = l.getFilteredRowModel().flatRows[0];
      return typeof (u == null ? void 0 : u.getValue(a.id)) == "string" ? "asc" : "desc";
    }, a.getSortingFn = () => {
      var u, s;
      if (!a)
        throw new Error();
      return yu(a.columnDef.sortingFn) ? a.columnDef.sortingFn : a.columnDef.sortingFn === "auto" ? a.getAutoSortingFn() : (u = (s = l.options.sortingFns) == null ? void 0 : s[a.columnDef.sortingFn]) != null ? u : gr[a.columnDef.sortingFn];
    }, a.toggleSorting = (u, s) => {
      const c = a.getNextSortingOrder(), f = typeof u < "u" && u !== null;
      l.setSorting((p) => {
        const h = p == null ? void 0 : p.find((D) => D.id === a.id), y = p == null ? void 0 : p.findIndex((D) => D.id === a.id);
        let S = [], _, v = f ? u : c === "desc";
        if (p != null && p.length && a.getCanMultiSort() && s ? h ? _ = "toggle" : _ = "add" : p != null && p.length && y !== p.length - 1 ? _ = "replace" : h ? _ = "toggle" : _ = "replace", _ === "toggle" && (f || c || (_ = "remove")), _ === "add") {
          var C;
          S = [...p, {
            id: a.id,
            desc: v
          }], S.splice(0, S.length - ((C = l.options.maxMultiSortColCount) != null ? C : Number.MAX_SAFE_INTEGER));
        } else _ === "toggle" ? S = p.map((D) => D.id === a.id ? {
          ...D,
          desc: v
        } : D) : _ === "remove" ? S = p.filter((D) => D.id !== a.id) : S = [{
          id: a.id,
          desc: v
        }];
        return S;
      });
    }, a.getFirstSortDir = () => {
      var u, s;
      return ((u = (s = a.columnDef.sortDescFirst) != null ? s : l.options.sortDescFirst) != null ? u : a.getAutoSortDir() === "desc") ? "desc" : "asc";
    }, a.getNextSortingOrder = (u) => {
      var s, c;
      const f = a.getFirstSortDir(), p = a.getIsSorted();
      return p ? p !== f && ((s = l.options.enableSortingRemoval) == null || s) && // If enableSortRemove, enable in general
      (!(u && (c = l.options.enableMultiRemove) != null) || c) ? !1 : p === "desc" ? "asc" : "desc" : f;
    }, a.getCanSort = () => {
      var u, s;
      return ((u = a.columnDef.enableSorting) != null ? u : !0) && ((s = l.options.enableSorting) != null ? s : !0) && !!a.accessorFn;
    }, a.getCanMultiSort = () => {
      var u, s;
      return (u = (s = a.columnDef.enableMultiSort) != null ? s : l.options.enableMultiSort) != null ? u : !!a.accessorFn;
    }, a.getIsSorted = () => {
      var u;
      const s = (u = l.getState().sorting) == null ? void 0 : u.find((c) => c.id === a.id);
      return s ? s.desc ? "desc" : "asc" : !1;
    }, a.getSortIndex = () => {
      var u, s;
      return (u = (s = l.getState().sorting) == null ? void 0 : s.findIndex((c) => c.id === a.id)) != null ? u : -1;
    }, a.clearSorting = () => {
      l.setSorting((u) => u != null && u.length ? u.filter((s) => s.id !== a.id) : []);
    }, a.getToggleSortingHandler = () => {
      const u = a.getCanSort();
      return (s) => {
        u && (s.persist == null || s.persist(), a.toggleSorting == null || a.toggleSorting(void 0, a.getCanMultiSort() ? l.options.isMultiSortEvent == null ? void 0 : l.options.isMultiSortEvent(s) : !1));
      };
    };
  },
  createTable: (a) => {
    a.setSorting = (l) => a.options.onSortingChange == null ? void 0 : a.options.onSortingChange(l), a.resetSorting = (l) => {
      var u, s;
      a.setSorting(l ? [] : (u = (s = a.initialState) == null ? void 0 : s.sorting) != null ? u : []);
    }, a.getPreSortedRowModel = () => a.getGroupedRowModel(), a.getSortedRowModel = () => (!a._getSortedRowModel && a.options.getSortedRowModel && (a._getSortedRowModel = a.options.getSortedRowModel(a)), a.options.manualSorting || !a._getSortedRowModel ? a.getPreSortedRowModel() : a._getSortedRowModel());
  }
}, D1 = [
  ZS,
  h1,
  d1,
  f1,
  JS,
  WS,
  v1,
  //depends on ColumnFaceting
  y1,
  //depends on ColumnFiltering
  O1,
  s1,
  //depends on RowSorting
  b1,
  x1,
  S1,
  _1,
  p1
];
function M1(a) {
  var l, u;
  const s = [...D1, ...(l = a._features) != null ? l : []];
  let c = {
    _features: s
  };
  const f = c._features.reduce((C, D) => Object.assign(C, D.getDefaultOptions == null ? void 0 : D.getDefaultOptions(c)), {}), p = (C) => c.options.mergeOptions ? c.options.mergeOptions(f, C) : {
    ...f,
    ...C
  };
  let y = {
    ...{},
    ...(u = a.initialState) != null ? u : {}
  };
  c._features.forEach((C) => {
    var D;
    y = (D = C.getInitialState == null ? void 0 : C.getInitialState(y)) != null ? D : y;
  });
  const S = [];
  let _ = !1;
  const v = {
    _features: s,
    options: {
      ...f,
      ...a
    },
    initialState: y,
    _queue: (C) => {
      S.push(C), _ || (_ = !0, Promise.resolve().then(() => {
        for (; S.length; )
          S.shift()();
        _ = !1;
      }).catch((D) => setTimeout(() => {
        throw D;
      })));
    },
    reset: () => {
      c.setState(c.initialState);
    },
    setOptions: (C) => {
      const D = La(C, c.options);
      c.options = p(D);
    },
    getState: () => c.options.state,
    setState: (C) => {
      c.options.onStateChange == null || c.options.onStateChange(C);
    },
    _getRowId: (C, D, U) => {
      var O;
      return (O = c.options.getRowId == null ? void 0 : c.options.getRowId(C, D, U)) != null ? O : `${U ? [U.id, D].join(".") : D}`;
    },
    getCoreRowModel: () => (c._getCoreRowModel || (c._getCoreRowModel = c.options.getCoreRowModel(c)), c._getCoreRowModel()),
    // The final calls start at the bottom of the model,
    // expanded rows, which then work their way up
    getRowModel: () => c.getPaginationRowModel(),
    //in next version, we should just pass in the row model as the optional 2nd arg
    getRow: (C, D) => {
      let U = (D ? c.getPrePaginationRowModel() : c.getRowModel()).rowsById[C];
      if (!U && (U = c.getCoreRowModel().rowsById[C], !U))
        throw new Error();
      return U;
    },
    _getDefaultColumnDef: de(() => [c.options.defaultColumn], (C) => {
      var D;
      return C = (D = C) != null ? D : {}, {
        header: (U) => {
          const O = U.header.column.columnDef;
          return O.accessorKey ? O.accessorKey : O.accessorFn ? O.id : null;
        },
        // footer: props => props.header.column.id,
        cell: (U) => {
          var O, L;
          return (O = (L = U.renderValue()) == null || L.toString == null ? void 0 : L.toString()) != null ? O : null;
        },
        ...c._features.reduce((U, O) => Object.assign(U, O.getDefaultColumnDef == null ? void 0 : O.getDefaultColumnDef()), {}),
        ...C
      };
    }, fe(a, "debugColumns")),
    _getColumnDefs: () => c.options.columns,
    getAllColumns: de(() => [c._getColumnDefs()], (C) => {
      const D = function(U, O, L) {
        return L === void 0 && (L = 0), U.map((N) => {
          const Y = $S(c, N, L, O), k = N;
          return Y.columns = k.columns ? D(k.columns, Y, L + 1) : [], Y;
        });
      };
      return D(C);
    }, fe(a, "debugColumns")),
    getAllFlatColumns: de(() => [c.getAllColumns()], (C) => C.flatMap((D) => D.getFlatColumns()), fe(a, "debugColumns")),
    _getAllFlatColumnsById: de(() => [c.getAllFlatColumns()], (C) => C.reduce((D, U) => (D[U.id] = U, D), {}), fe(a, "debugColumns")),
    getAllLeafColumns: de(() => [c.getAllColumns(), c._getOrderColumnsFn()], (C, D) => {
      let U = C.flatMap((O) => O.getLeafColumns());
      return D(U);
    }, fe(a, "debugColumns")),
    getColumn: (C) => c._getAllFlatColumnsById()[C]
  };
  Object.assign(c, v);
  for (let C = 0; C < c._features.length; C++) {
    const D = c._features[C];
    D == null || D.createTable == null || D.createTable(c);
  }
  return c;
}
function of() {
  return (a) => de(() => [a.options.data], (l) => {
    const u = {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, s = function(c, f, p) {
      f === void 0 && (f = 0);
      const h = [];
      for (let S = 0; S < c.length; S++) {
        const _ = PS(a, a._getRowId(c[S], S, p), c[S], S, f, void 0, p == null ? void 0 : p.id);
        if (u.flatRows.push(_), u.rowsById[_.id] = _, h.push(_), a.options.getSubRows) {
          var y;
          _.originalSubRows = a.options.getSubRows(c[S], S), (y = _.originalSubRows) != null && y.length && (_.subRows = s(_.originalSubRows, f + 1, _));
        }
      }
      return h;
    };
    return u.rows = s(l), u;
  }, fe(a.options, "debugTable", "getRowModel", () => a._autoResetPageIndex()));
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
function gl(a, l) {
  return a ? A1(a) ? /* @__PURE__ */ b.createElement(a, l) : a : null;
}
function A1(a) {
  return N1(a) || typeof a == "function" || j1(a);
}
function N1(a) {
  return typeof a == "function" && (() => {
    const l = Object.getPrototypeOf(a);
    return l.prototype && l.prototype.isReactComponent;
  })();
}
function j1(a) {
  return typeof a == "object" && typeof a.$$typeof == "symbol" && ["react.memo", "react.forward_ref"].includes(a.$$typeof.description);
}
function uf(a) {
  const l = {
    state: {},
    // Dummy state
    onStateChange: () => {
    },
    // noop
    renderFallbackValue: null,
    ...a
  }, [u] = b.useState(() => ({
    current: M1(l)
  })), [s, c] = b.useState(() => u.current.initialState);
  return u.current.setOptions((f) => ({
    ...f,
    ...a,
    state: {
      ...s,
      ...a.state
    },
    // Similarly, we'll maintain both our internal state and any user-provided
    // state.
    onStateChange: (p) => {
      c(p), a.onStateChange == null || a.onStateChange(p);
    }
  })), u.current;
}
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const H1 = (a) => a.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(), sy = (...a) => a.filter((l, u, s) => !!l && l.trim() !== "" && s.indexOf(l) === u).join(" ").trim();
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
var U1 = {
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
const L1 = b.forwardRef(
  ({
    color: a = "currentColor",
    size: l = 24,
    strokeWidth: u = 2,
    absoluteStrokeWidth: s,
    className: c = "",
    children: f,
    iconNode: p,
    ...h
  }, y) => b.createElement(
    "svg",
    {
      ref: y,
      ...U1,
      width: l,
      height: l,
      stroke: a,
      strokeWidth: s ? Number(u) * 24 / Number(l) : u,
      className: sy("lucide", c),
      ...h
    },
    [
      ...p.map(([S, _]) => b.createElement(S, _)),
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
const rt = (a, l) => {
  const u = b.forwardRef(
    ({ className: s, ...c }, f) => b.createElement(L1, {
      ref: f,
      iconNode: l,
      className: sy(`lucide-${H1(a)}`, s),
      ...c
    })
  );
  return u.displayName = `${a}`, u;
};
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const cy = rt("Building2", [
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
const dy = rt("ChevronLeft", [
  ["path", { d: "m15 18-6-6 6-6", key: "1wnfg3" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const fy = rt("ChevronRight", [
  ["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const sf = rt("CircleCheck", [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["path", { d: "m9 12 2 2 4-4", key: "dzmm74" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const B1 = rt("Columns3", [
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
const V1 = rt("Copy", [
  ["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2", key: "17jyea" }],
  ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2", key: "zix9uf" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const cf = rt("Ellipsis", [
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
const bv = rt("Info", [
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
const bu = rt("KeyRound", [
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
const df = rt("MailPlus", [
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
const q1 = rt("Network", [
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
const G1 = rt("Pencil", [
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
const gy = rt("Plus", [
  ["path", { d: "M5 12h14", key: "1ays0h" }],
  ["path", { d: "M12 5v14", key: "s699le" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ff = rt("RefreshCw", [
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
const gf = rt("Search", [
  ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }],
  ["path", { d: "m21 21-4.3-4.3", key: "1qie3q" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const pf = rt("ShieldCheck", [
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
const Wn = rt("TriangleAlert", [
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
const mu = rt("UserRound", [
  ["circle", { cx: "12", cy: "8", r: "5", key: "1hypcn" }],
  ["path", { d: "M20 21a8 8 0 0 0-16 0", key: "rfgkzh" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const I1 = rt("X", [
  ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
  ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
]), Ht = "praxis-identity";
function k1(a) {
  if (!a || typeof a.locale != "string" || typeof a.hasCapability != "function" || typeof a.request != "function")
    throw new TypeError("Praxis Identity host contract is invalid");
}
const bd = {
  read: "praxis_service_workload_key.read",
  create: "praxis_service_workload_key.create",
  revoke: "praxis_service_workload_key.revoke"
};
class Le extends Error {
  constructor(l, u) {
    super(u), this.status = l, this.code = u, this.name = "ApiFailure";
  }
}
const xd = "/praxis/management/service-workload-keys", K1 = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/, Y1 = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,255}$/, xv = /^[a-z][a-z0-9_.:-]{0,127}$/, F1 = /^[A-Za-z0-9_-]{43}$/;
class X1 {
  constructor(l) {
    this.host = l;
  }
  async list(l) {
    const u = new URLSearchParams({ limit: "50" });
    l && u.set("after", l);
    const s = await this.host.request({
      audience: Ht,
      path: `${xd}?${u.toString()}`,
      init: { method: "GET", headers: { Accept: "application/json" } }
    });
    return $1(await Qt(s));
  }
  async rotate(l) {
    const u = await this.host.request({
      audience: Ht,
      path: xd,
      init: {
        method: "POST",
        headers: Sv(l.idempotencyKey),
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
    }), s = await Qt(u), c = _v(u), f = my(s);
    return f.revision !== c && ea(), f;
  }
  async revoke(l) {
    const u = await this.host.request({
      audience: Ht,
      path: `${xd}/${encodeURIComponent(l.applicationKey)}/${encodeURIComponent(l.keyId)}/revoke`,
      init: {
        method: "POST",
        headers: Sv(l.idempotencyKey, l.expectedRevision),
        body: JSON.stringify({ reason: l.reason, confirmation: "confirmed" })
      }
    }), s = await Qt(u), c = _v(u);
    (!ml(s) || !pl(s, ["application_key", "key_id", "status", "revision", "updated_at_ms"]) || s.application_key !== l.applicationKey || s.key_id !== l.keyId || s.status !== "revoked" || !xu(s.revision) || s.revision !== c || !su(s.updated_at_ms)) && ea();
  }
}
function Sv(a, l) {
  if (l !== void 0 && !xu(l)) throw new Le(400, "invalid_request");
  return {
    Accept: "application/json",
    "Content-Type": "application/json",
    "Idempotency-Key": a,
    ...l === void 0 ? {} : { "If-Match": `"${l}"` }
  };
}
function _v(a) {
  const l = a.headers.get("ETag");
  (l === null || !/^"[1-9][0-9]*"$/.test(l)) && ea();
  const u = l.slice(1, -1), s = Number(u);
  return (!xu(s) || String(s) !== u) && ea(), s;
}
async function Qt(a, l = 64 * 1024) {
  var c, f;
  if (!a.ok) throw await py(a);
  if (((f = (c = a.headers.get("Content-Type")) == null ? void 0 : c.split(";", 1)[0]) == null ? void 0 : f.trim().toLowerCase()) !== "application/json") throw new Le(502, "invalid_response");
  const s = await mf(a, l);
  try {
    return JSON.parse(s);
  } catch {
    throw new Le(502, "invalid_response");
  }
}
async function Q1(a) {
  if (!a.ok) throw await py(a);
  if (a.status !== 204) throw new Le(502, "invalid_response");
  if (await mf(a, 1) !== "") throw new Le(502, "invalid_response");
}
async function py(a) {
  var u, s;
  let l = "request_failed";
  try {
    if (((s = (u = a.headers.get("Content-Type")) == null ? void 0 : u.split(";", 1)[0]) == null ? void 0 : s.trim().toLowerCase()) === "application/json") {
      const f = JSON.parse(await mf(a, 8192));
      ml(f) && hy(f.code, 1, 128) && (l = f.code);
    }
  } catch {
  }
  return new Le(a.status, l);
}
async function mf(a, l) {
  const u = Number(a.headers.get("Content-Length"));
  if (Number.isFinite(u) && u > l) throw new Le(502, "response_too_large");
  if (!a.body) return "";
  const s = a.body.getReader(), c = new TextDecoder();
  let f = 0, p = "";
  for (; ; ) {
    const { done: h, value: y } = await s.read();
    if (h) break;
    if (f += y.byteLength, f > l)
      throw await s.cancel(), new Le(502, "response_too_large");
    p += c.decode(y, { stream: !0 });
  }
  return p + c.decode();
}
function $1(a) {
  (!ml(a) || !(pl(a, ["items"]) || pl(a, ["items", "next_cursor"])) || !Array.isArray(a.items) || a.items.length > 50) && ea();
  const l = a.next_cursor;
  return l !== void 0 && !hy(l, 1, 512) && ea(), { items: a.items.map(my), ...l === void 0 ? {} : { nextCursor: l } };
}
function my(a) {
  ml(a) || ea();
  const l = a.status, u = a.permissions, s = ["application_key", "subject_id", "key_id", "public_key_thumbprint", "authorization_revision", "permissions", "status", "revision", "created_at_ms", "updated_at_ms", ...a.expires_at_ms === void 0 ? [] : ["expires_at_ms"]];
  return (!pl(a, s) || !uu(a.application_key) || !uu(a.subject_id) || !uu(a.key_id) || typeof a.public_key_thumbprint != "string" || !F1.test(a.public_key_thumbprint) || typeof a.authorization_revision != "string" || !Y1.test(a.authorization_revision) || l !== "active" && l !== "revoked" || !xu(a.revision) || !Array.isArray(u) || u.length > 128 || !su(a.created_at_ms) || !su(a.updated_at_ms) || a.updated_at_ms < a.created_at_ms || a.expires_at_ms !== void 0 && !su(a.expires_at_ms)) && ea(), {
    applicationKey: a.application_key,
    subjectId: a.subject_id,
    keyId: a.key_id,
    publicKeyThumbprint: a.public_key_thumbprint,
    authorizationRevision: a.authorization_revision,
    permissions: u.map(Z1),
    status: l,
    revision: a.revision,
    createdAtMillis: a.created_at_ms,
    updatedAtMillis: a.updated_at_ms,
    ...a.expires_at_ms === void 0 ? {} : { expiresAtMillis: a.expires_at_ms }
  };
}
function Z1(a) {
  return (!ml(a) || !pl(a, ["audience", "grant"]) || !uu(a.audience) || !ml(a.grant) || !pl(a.grant, ["resource", "action"]) || typeof a.grant.resource != "string" || !xv.test(a.grant.resource) || typeof a.grant.action != "string" || !xv.test(a.grant.action)) && ea(), { audience: a.audience, grant: { resource: a.grant.resource, action: a.grant.action } };
}
function uu(a) {
  return typeof a == "string" && K1.test(a);
}
function hy(a, l, u) {
  return typeof a == "string" && a.length >= l && a.length <= u && !/[\u0000\r\n]/.test(a);
}
function su(a) {
  return typeof a == "number" && Number.isSafeInteger(a) && a > 0;
}
function xu(a) {
  return typeof a == "number" && Number.isSafeInteger(a) && a > 0;
}
function pl(a, l) {
  return Object.keys(a).length === l.length && l.every((s) => Object.prototype.hasOwnProperty.call(a, s));
}
function ml(a) {
  return typeof a == "object" && a !== null && !Array.isArray(a);
}
function ea() {
  throw new Le(502, "invalid_response");
}
var P1 = Object.defineProperty, un = (a, l) => P1(a, "name", { value: l, configurable: !0 });
// @__NO_SIDE_EFFECTS__
function J1(a, l) {
  const u = b.createContext(l);
  u.displayName = a + "Context";
  const s = /* @__PURE__ */ un((f) => {
    const { children: p, ...h } = f, y = b.useMemo(() => h, Object.values(h));
    return /* @__PURE__ */ g.jsx(u.Provider, { value: y, children: p });
  }, "Provider");
  s.displayName = a + "Provider";
  function c(f, p = {}) {
    const { optional: h = !1 } = p, y = b.useContext(u);
    if (y) return y;
    if (l !== void 0) return l;
    if (!h)
      throw new Error(`\`${f}\` must be used within \`${a}\``);
  }
  return un(c, "useContext"), [s, c];
}
un(J1, "createContext");
// @__NO_SIDE_EFFECTS__
function hf(a, l = []) {
  let u = [];
  function s(f, p) {
    const h = b.createContext(p);
    h.displayName = f + "Context";
    const y = u.length;
    u = [...u, p];
    const S = /* @__PURE__ */ un((v) => {
      var N;
      const { scope: C, children: D, ...U } = v, O = ((N = C == null ? void 0 : C[a]) == null ? void 0 : N[y]) || h, L = b.useMemo(() => U, Object.values(U));
      return /* @__PURE__ */ g.jsx(O.Provider, { value: L, children: D });
    }, "Provider");
    S.displayName = f + "Provider";
    function _(v, C, D = {}) {
      var N;
      const { optional: U = !1 } = D, O = ((N = C == null ? void 0 : C[a]) == null ? void 0 : N[y]) || h, L = b.useContext(O);
      if (L) return L;
      if (p !== void 0) return p;
      if (!U)
        throw new Error(`\`${v}\` must be used within \`${f}\``);
    }
    return un(_, "useContext"), [S, _];
  }
  un(s, "createContext");
  const c = /* @__PURE__ */ un(() => {
    const f = u.map((p) => b.createContext(p));
    return /* @__PURE__ */ un(function(h) {
      const y = (h == null ? void 0 : h[a]) || f;
      return b.useMemo(
        () => ({ [`__scope${a}`]: { ...h, [a]: y } }),
        [h, y]
      );
    }, "useScope");
  }, "createScope");
  return c.scopeName = a, [s, vy(c, ...l)];
}
un(hf, "createContextScope");
function vy(...a) {
  const l = a[0];
  if (a.length === 1) return l;
  const u = /* @__PURE__ */ un(() => {
    const s = a.map((c) => ({
      useScope: c(),
      scopeName: c.scopeName
    }));
    return /* @__PURE__ */ un(function(f) {
      const p = s.reduce((h, { useScope: y, scopeName: S }) => {
        const v = y(f)[`__scope${S}`];
        return { ...h, ...v };
      }, {});
      return b.useMemo(() => ({ [`__scope${l.scopeName}`]: p }), [p]);
    }, "useComposedScopes");
  }, "createScope");
  return u.scopeName = l.scopeName, u;
}
un(vy, "composeContextScopes");
var W1 = Object.defineProperty, vf = (a, l) => W1(a, "name", { value: l, configurable: !0 });
function Bd(a, l) {
  if (typeof a == "function")
    return a(l);
  a != null && (a.current = l);
}
vf(Bd, "setRef");
function yy(...a) {
  return (l) => {
    let u = !1;
    const s = a.map((c) => {
      const f = Bd(c, l);
      return !u && typeof f == "function" && (u = !0), f;
    });
    if (u)
      return () => {
        for (let c = 0; c < s.length; c++) {
          const f = s[c];
          typeof f == "function" ? f() : Bd(a[c], null);
        }
      };
  };
}
vf(yy, "composeRefs");
function na(...a) {
  return b.useCallback(yy(...a), a);
}
vf(na, "useComposedRefs");
var by = !!(typeof window < "u" && window.document && window.document.createElement), e_ = Object.defineProperty, vl = (a, l) => e_(a, "name", { value: l, configurable: !0 });
function Nn(a, l, { checkForDefaultPrevented: u = !0 } = {}) {
  return /* @__PURE__ */ vl(function(c) {
    if (a == null || a(c), u === !1 || !c || !c.defaultPrevented)
      return l == null ? void 0 : l(c);
  }, "handleEvent");
}
vl(Nn, "composeEventHandlers");
function t_(a) {
  var l;
  if (!by)
    throw new Error("Cannot access window outside of the DOM");
  return ((l = a == null ? void 0 : a.ownerDocument) == null ? void 0 : l.defaultView) ?? window;
}
vl(t_, "getOwnerWindow");
function Vd(a) {
  if (!by)
    throw new Error("Cannot access document outside of the DOM");
  return (a == null ? void 0 : a.ownerDocument) ?? document;
}
vl(Vd, "getOwnerDocument");
function xy(a, l = !1) {
  const { activeElement: u } = Vd(a);
  if (!(u != null && u.nodeName))
    return null;
  if (Sy(u) && u.contentDocument)
    return xy(u.contentDocument.body, l);
  if (l) {
    const s = u.getAttribute("aria-activedescendant");
    if (s) {
      const c = Vd(u).getElementById(s);
      if (c)
        return c;
    }
  }
  return u;
}
vl(xy, "getActiveElement");
function Sy(a) {
  return a.tagName === "IFRAME";
}
vl(Sy, "isFrame");
var vn = globalThis != null && globalThis.document ? b.useLayoutEffect : () => {
}, n_ = Object.defineProperty, a_ = (a, l) => n_(a, "name", { value: l, configurable: !0 }), i_ = gi[" useId ".trim().toString()] || (() => {
}), l_ = 0;
function hu(a) {
  const [l, u] = b.useState(i_());
  return vn(() => {
    a || u((s) => s ?? String(l_++));
  }, [a]), a || (l ? `radix-${l}` : "");
}
a_(hu, "useId");
var r_ = Object.defineProperty, o_ = (a, l) => r_(a, "name", { value: l, configurable: !0 }), Cv = gi[" useEffectEvent ".trim().toString()], Ev = gi[" useInsertionEffect ".trim().toString()];
function _y(a) {
  if (typeof Cv == "function")
    return Cv(a);
  const l = b.useRef(() => {
    throw new Error("Cannot call an event handler while rendering.");
  });
  return typeof Ev == "function" ? Ev(() => {
    l.current = a;
  }) : vn(() => {
    l.current = a;
  }), b.useMemo(() => ((...u) => {
    var s;
    return (s = l.current) == null ? void 0 : s.call(l, ...u);
  }), []);
}
o_(_y, "useEffectEvent");
var u_ = Object.defineProperty, Sr = (a, l) => u_(a, "name", { value: l, configurable: !0 }), s_ = gi[" useInsertionEffect ".trim().toString()] || vn;
function Cy({
  prop: a,
  defaultProp: l,
  onChange: u = /* @__PURE__ */ Sr(() => {
  }, "onChange"),
  caller: s
}) {
  const [c, f, p] = Ey({
    defaultProp: l,
    onChange: u
  }), h = a !== void 0, y = h ? a : c, S = b.useCallback(
    (_) => {
      var v;
      if (h) {
        const C = zy(_) ? _(a) : _;
        C !== a && ((v = p.current) == null || v.call(p, C));
      } else
        f(_);
    },
    [h, a, f, p]
  );
  return [y, S];
}
Sr(Cy, "useControllableState");
function Ey({
  defaultProp: a,
  onChange: l
}) {
  const [u, s] = b.useState(a), c = b.useRef(u), f = b.useRef(l);
  return s_(() => {
    f.current = l;
  }, [l]), b.useEffect(() => {
    var p;
    c.current !== u && ((p = f.current) == null || p.call(f, u), c.current = u);
  }, [u, c]), [u, s, f];
}
Sr(Ey, "useUncontrolledState");
function zy(a) {
  return typeof a == "function";
}
Sr(zy, "isFunction");
var zv = Symbol("RADIX:SYNC_STATE");
function c_(a, l, u, s) {
  const { prop: c, defaultProp: f, onChange: p, caller: h } = l, y = c !== void 0, S = _y(p), _ = [{ ...u, state: f }];
  s && _.push(s);
  const [v, C] = b.useReducer(
    (L, N) => {
      if (N.type === zv)
        return { ...L, state: N.state };
      const Y = a(L, N);
      return y && !Object.is(Y.state, L.state) && S(Y.state), Y;
    },
    ..._
  ), D = v.state, U = b.useRef(D);
  b.useEffect(() => {
    U.current !== D && (U.current = D, y || S(D));
  }, [D, U, y]);
  const O = b.useMemo(() => c !== void 0 ? { ...v, state: c } : v, [v, c]);
  return b.useEffect(() => {
    y && !Object.is(c, v.state) && C({ type: zv, state: c });
  }, [c, v.state, y]), [O, C];
}
Sr(c_, "useControllableStateReducer");
var wy = Jv(), d_ = Object.defineProperty, Ty = (a, l) => d_(a, "name", { value: l, configurable: !0 });
function f_(a) {
  return !(!a || {}.toString.call(a) !== "[object Function]");
}
Ty(f_, "isFunction");
function Ry(a) {
  return typeof a == "object" && a !== null && "then" in a;
}
Ty(Ry, "isPromiseLike");
var g_ = Object.defineProperty, Oy = (a, l) => g_(a, "name", { value: l, configurable: !0 }), wv = gi[" use ".trim().toString()], p_ = Symbol.for("react.lazy");
function yf(a) {
  return a != null && typeof a == "object" && "$$typeof" in a && a.$$typeof === p_ && "_payload" in a && Ry(a._payload);
}
Oy(yf, "isLazyComponent");
function Dy(a) {
  let l = a;
  for (; yf(l) && typeof wv == "function"; )
    l = wv(l._payload);
  return l;
}
Oy(Dy, "useUnwrappedLazy");
var m_ = Object.defineProperty, jn = (a, l) => m_(a, "name", { value: l, configurable: !0 }), Tv = gi[" use ".trim().toString()];
// @__NO_SIDE_EFFECTS__
function bf(a) {
  const l = b.forwardRef((u, s) => {
    let { children: c, ...f } = u, p = null, h = !1;
    const y = [];
    c = Dy(c), b.Children.forEach(c, (C) => {
      var D;
      if (jy(C)) {
        h = !0;
        const U = C;
        let O = "child" in U.props ? U.props.child : U.props.children;
        for (; yf(O) && typeof Tv == "function"; )
          O = Tv(O._payload);
        p = v_(U, O), y.push((D = p == null ? void 0 : p.props) == null ? void 0 : D.children);
      } else
        y.push(C);
    }), p ? p = b.cloneElement(p, void 0, y) : (
      // A `Slottable` was found but it didn't resolve to a single element (e.g.
      // it wrapped multiple elements, text, or a render-prop `child` that
      // wasn't an element). Don't fall back to treating the `Slottable` wrapper
      // itself as the slot target — throw a descriptive error below instead.
      !h && b.Children.count(c) === 1 && b.isValidElement(c) && (p = c)
    );
    const S = p ? Ny(p) : void 0, _ = na(s, S);
    if (!p) {
      if (c || c === 0)
        throw new Error(
          h ? b_(a) : y_(a)
        );
      return c;
    }
    const v = Ay(f, p.props ?? {});
    return p.type !== b.Fragment && (v.ref = s ? _ : S), b.cloneElement(p, v);
  });
  return l.displayName = `${a}.Slot`, l;
}
jn(bf, "createSlot");
var My = Symbol.for("radix.slottable");
// @__NO_SIDE_EFFECTS__
function h_(a) {
  const l = /* @__PURE__ */ jn((u) => "child" in u ? u.children(u.child) : u.children, "Slottable");
  return l.displayName = `${a}.Slottable`, l.__radixId = My, l;
}
jn(h_, "createSlottable");
var v_ = /* @__PURE__ */ jn((a, l) => "child" in a.props ? b.isValidElement(l) ? b.cloneElement(l, void 0, a.props.children(l.props.children)) : null : b.isValidElement(l) ? l : null, "getSlottableElementFromSlottable");
function Ay(a, l) {
  const u = { ...l };
  for (const s in l) {
    const c = a[s], f = l[s];
    /^on[A-Z]/.test(s) ? c && f ? u[s] = (...h) => {
      const y = f(...h);
      return c(...h), y;
    } : c && (u[s] = c) : s === "style" ? u[s] = { ...c, ...f } : s === "className" ? u[s] = [c, f].filter(Boolean).join(" ") : s === "aria-describedby" && (u[s] = Hy(f, c));
  }
  return { ...a, ...u };
}
jn(Ay, "mergeProps");
function Ny(a) {
  var s, c;
  let l = (s = Object.getOwnPropertyDescriptor(a.props, "ref")) == null ? void 0 : s.get, u = l && "isReactWarning" in l && l.isReactWarning;
  return u ? a.ref : (l = (c = Object.getOwnPropertyDescriptor(a, "ref")) == null ? void 0 : c.get, u = l && "isReactWarning" in l && l.isReactWarning, u ? a.props.ref : a.props.ref || a.ref);
}
jn(Ny, "getElementRef");
function jy(a) {
  return b.isValidElement(a) && typeof a.type == "function" && "__radixId" in a.type && a.type.__radixId === My;
}
jn(jy, "isSlottable");
function Hy(...a) {
  const l = /* @__PURE__ */ new Set();
  for (const u of a)
    if (typeof u == "string")
      for (const s of String(u).trim().split(/\s+/))
        s && l.add(s);
  return l.size > 0 ? Array.from(l).join(" ") : void 0;
}
jn(Hy, "concatAriaDescribedby");
var y_ = /* @__PURE__ */ jn((a) => `${a} failed to slot onto its children. Expected a single React element child or \`Slottable\`.`, "createSlotError"), b_ = /* @__PURE__ */ jn((a) => `${a} failed to slot onto its \`Slottable\`. Expected \`Slottable\` to receive a single React element child.`, "createSlottableError"), x_ = Object.defineProperty, S_ = (a, l) => x_(a, "name", { value: l, configurable: !0 }), __ = [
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
], Ia = __.reduce((a, l) => {
  const u = /* @__PURE__ */ bf(`Primitive.${l}`), s = b.forwardRef((c, f) => {
    const { asChild: p, ...h } = c, y = p ? u : l;
    return typeof window < "u" && (window[Symbol.for("radix-ui")] = !0), /* @__PURE__ */ g.jsx(y, { ...h, ref: f });
  });
  return s.displayName = `Primitive.${l}`, { ...a, [l]: s };
}, {});
function Uy(a, l) {
  a && wy.flushSync(() => a.dispatchEvent(l));
}
S_(Uy, "dispatchDiscreteCustomEvent");
var C_ = Object.defineProperty, E_ = (a, l) => C_(a, "name", { value: l, configurable: !0 }), Rv = gi[" useInsertionEffect ".trim().toString()];
function hl(a) {
  const l = b.useRef(a);
  return typeof Rv == "function" ? Rv(() => {
    l.current = a;
  }) : vn(() => {
    l.current = a;
  }), b.useMemo(() => ((...u) => {
    var s;
    return (s = l.current) == null ? void 0 : s.call(l, ...u);
  }), []);
}
E_(hl, "useCallbackRef");
var z_ = Object.defineProperty, lt = (a, l) => z_(a, "name", { value: l, configurable: !0 }), qd = "dismissableLayer.update", w_ = "dismissableLayer.pointerDownOutside", T_ = "dismissableLayer.focusOutside", Ov, Ly = b.createContext({
  layers: /* @__PURE__ */ new Set(),
  layersWithOutsidePointerEventsDisabled: /* @__PURE__ */ new Set(),
  branches: /* @__PURE__ */ new Set(),
  // Outside elements that belong to a layer's own dismiss affordance (eg, a
  // dialog overlay). Pressing them should dismiss the layer regardless of
  // whether or not they stop propagation.
  //
  // See https://github.com/radix-ui/primitives/issues/3346
  dismissableSurfaces: /* @__PURE__ */ new Set()
}), R_ = /* @__PURE__ */ b.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ lt(function(l, u) {
    const {
      disableOutsidePointerEvents: s = !1,
      deferPointerDownOutside: c = !1,
      onEscapeKeyDown: f,
      onPointerDownOutside: p,
      onFocusOutside: h,
      onInteractOutside: y,
      onDismiss: S,
      ..._
    } = l, v = b.useContext(Ly), [C, D] = b.useState(null), U = (C == null ? void 0 : C.ownerDocument) ?? (globalThis == null ? void 0 : globalThis.document), [, O] = b.useState({}), L = na(u, D), N = Array.from(v.layers), [Y] = [
      ...v.layersWithOutsidePointerEventsDisabled
    ].slice(-1), k = Y ? N.indexOf(Y) : -1, W = C ? N.indexOf(C) : -1, j = v.layersWithOutsidePointerEventsDisabled.size > 0 || s, K = W >= k, G = b.useRef(!1), X = Vy(
      (ce) => {
        p == null || p(ce), y == null || y(ce), ce.defaultPrevented || S == null || S();
      },
      {
        ownerDocument: U,
        deferPointerDownOutside: c,
        isDeferredPointerDownOutsideRef: G,
        dismissableSurfaces: v.dismissableSurfaces,
        shouldHandlePointerDownOutside: b.useCallback(
          (ce) => {
            if (!(ce instanceof Node))
              return !1;
            const Ke = [...v.branches].some(
              (Ye) => Ye.contains(ce)
            );
            return K && !Ke;
          },
          [v.branches, K]
        )
      }
    ), oe = qy((ce) => {
      if (c && G.current)
        return;
      const Ke = ce.target;
      [...v.branches].some((De) => De.contains(Ke)) || (h == null || h(ce), y == null || y(ce), ce.defaultPrevented || S == null || S());
    }, U), pe = C ? W === N.length - 1 : !1, ye = hl((ce) => {
      ce.key === "Escape" && (ce.isComposing || ce.keyCode === 229 || (f == null || f(ce), !ce.defaultPrevented && S && (ce.preventDefault(), S())));
    });
    return b.useEffect(() => {
      if (pe)
        return U.addEventListener("keydown", ye, { capture: !0 }), () => U.removeEventListener("keydown", ye, { capture: !0 });
    }, [U, pe, ye]), b.useEffect(() => {
      if (C)
        return s && (v.layersWithOutsidePointerEventsDisabled.size === 0 && (Ov = U.body.style.pointerEvents, U.body.style.pointerEvents = "none"), v.layersWithOutsidePointerEventsDisabled.add(C)), v.layers.add(C), Gd(), () => {
          s && (v.layersWithOutsidePointerEventsDisabled.delete(C), v.layersWithOutsidePointerEventsDisabled.size === 0 && (U.body.style.pointerEvents = Ov));
        };
    }, [C, U, s, v]), b.useEffect(() => () => {
      C && (v.layers.delete(C), v.layersWithOutsidePointerEventsDisabled.delete(C), Gd());
    }, [C, v]), b.useEffect(() => {
      const ce = /* @__PURE__ */ lt(() => O({}), "handleUpdate");
      return document.addEventListener(qd, ce), () => document.removeEventListener(qd, ce);
    }, []), /* @__PURE__ */ g.jsx(
      Ia.div,
      {
        ..._,
        ref: L,
        style: {
          pointerEvents: j ? K ? "auto" : "none" : void 0,
          ...l.style
        },
        onFocusCapture: Nn(l.onFocusCapture, oe.onFocusCapture),
        onBlurCapture: Nn(l.onBlurCapture, oe.onBlurCapture),
        onPointerDownCapture: Nn(
          l.onPointerDownCapture,
          X.onPointerDownCapture
        )
      }
    );
  }, "DismissableLayer")
), Dv = /* @__PURE__ */ lt(() => {
}, "NOOP_CLICK_LISTENER_FOR_IOS_SAFARI_TAPS");
function By() {
  const a = b.useContext(Ly), [l, u] = b.useState(null);
  return b.useEffect(() => {
    if (l)
      return a.dismissableSurfaces.add(l), l.addEventListener("click", Dv), () => {
        a.dismissableSurfaces.delete(l), l.removeEventListener("click", Dv);
      };
  }, [l, a.dismissableSurfaces]), u;
}
lt(By, "useDismissableLayerSurface");
var O_ = /* @__PURE__ */ lt(() => !0, "IS_TRUE");
function Vy(a, l) {
  const {
    ownerDocument: u = globalThis == null ? void 0 : globalThis.document,
    deferPointerDownOutside: s = !1,
    isDeferredPointerDownOutsideRef: c,
    dismissableSurfaces: f,
    shouldHandlePointerDownOutside: p = O_
  } = l, h = hl(a), y = b.useRef(!1), S = b.useRef(!1), _ = b.useRef(/* @__PURE__ */ new Map()), v = b.useRef((C) => {
  });
  return b.useEffect(() => {
    let C = !0;
    const D = /* @__PURE__ */ new Set();
    function U() {
      S.current = !1, c.current = !1, _.current.clear();
    }
    lt(U, "resetOutsideInteraction");
    function O() {
      return Array.from(_.current.values()).some(Boolean);
    }
    lt(O, "isOutsideInteractionIntercepted");
    function L(j) {
      if (!S.current)
        return;
      const K = j.target;
      if (K instanceof Node && [...f].some((X) => X.contains(K)) || _.current.set(j.type, !0), j.type === "click") {
        const X = window.setTimeout(() => {
          D.delete(X), S.current && v.current(j);
        }, 0);
        D.add(X);
      }
    }
    lt(L, "handleInteractionCapture");
    function N(j) {
      S.current && _.current.set(j.type, !1);
    }
    lt(N, "handleInteractionBubble");
    const Y = /* @__PURE__ */ lt((j) => {
      if (j.target && !y.current) {
        let K = function() {
          u.removeEventListener("click", v.current);
          const X = O();
          U(), X || xf(
            w_,
            h,
            G,
            { discrete: !0 }
          );
        };
        if (lt(K, "handleAndDispatchPointerDownOutsideEvent"), !p(j.target)) {
          u.removeEventListener("click", v.current), U(), y.current = !1;
          return;
        }
        const G = { originalEvent: j };
        S.current = !0, c.current = s && j.button === 0, _.current.clear(), !s || j.button !== 0 ? K() : (u.removeEventListener("click", v.current), v.current = (X) => {
          if (X.isTrusted) {
            K();
            return;
          }
          queueMicrotask(() => {
            C && S.current && K();
          });
        }, u.addEventListener("click", v.current, { once: !0 }));
      } else
        u.removeEventListener("click", v.current), U();
      y.current = !1;
    }, "handlePointerDown"), k = [
      "pointerup",
      "mousedown",
      "mouseup",
      "touchstart",
      "touchend",
      "click"
    ];
    for (const j of k)
      u.addEventListener(j, L, !0), u.addEventListener(j, N);
    const W = window.setTimeout(() => {
      D.delete(W), u.addEventListener("pointerdown", Y);
    }, 0);
    return D.add(W), () => {
      C = !1, U();
      for (const j of D)
        window.clearTimeout(j);
      u.removeEventListener("pointerdown", Y), u.removeEventListener("click", v.current);
      for (const j of k)
        u.removeEventListener(j, L, !0), u.removeEventListener(j, N);
    };
  }, [
    u,
    h,
    s,
    c,
    f,
    p
  ]), {
    // ensures we check React component tree (not just DOM tree)
    onPointerDownCapture: /* @__PURE__ */ lt(() => y.current = !0, "onPointerDownCapture")
  };
}
lt(Vy, "usePointerDownOutside");
function qy(a, l = globalThis == null ? void 0 : globalThis.document) {
  const u = hl(a), s = b.useRef(!1);
  return b.useEffect(() => {
    const c = /* @__PURE__ */ lt((f) => {
      f.target && !s.current && xf(T_, u, { originalEvent: f }, {
        discrete: !1
      });
    }, "handleFocus");
    return l.addEventListener("focusin", c), () => l.removeEventListener("focusin", c);
  }, [l, u]), {
    onFocusCapture: /* @__PURE__ */ lt(() => s.current = !0, "onFocusCapture"),
    onBlurCapture: /* @__PURE__ */ lt(() => s.current = !1, "onBlurCapture")
  };
}
lt(qy, "useFocusOutside");
function Gd() {
  const a = new CustomEvent(qd);
  document.dispatchEvent(a);
}
lt(Gd, "dispatchUpdate");
function xf(a, l, u, { discrete: s }) {
  const c = u.originalEvent.target, f = new CustomEvent(a, { bubbles: !1, cancelable: !0, detail: u });
  l && c.addEventListener(a, l, { once: !0 }), s ? Uy(c, f) : c.dispatchEvent(f);
}
lt(xf, "handleAndDispatchCustomEvent");
var D_ = Object.defineProperty, at = (a, l) => D_(a, "name", { value: l, configurable: !0 }), Sd = "focusScope.autoFocusOnMount", _d = "focusScope.autoFocusOnUnmount", Mv = { bubbles: !1, cancelable: !0 }, M_ = /* @__PURE__ */ b.forwardRef(
  /* @__PURE__ */ at(function(l, u) {
    const {
      loop: s = !1,
      trapped: c = !1,
      branches: f,
      onMountAutoFocus: p,
      onUnmountAutoFocus: h,
      ...y
    } = l, [S, _] = b.useState(null), v = hl(p), C = hl(h), D = b.useRef(null), U = na(u, _), O = b.useRef(f);
    b.useEffect(() => {
      O.current = f;
    });
    const L = b.useCallback(
      (k) => {
        if (!k)
          return !1;
        if (S != null && S.contains(k))
          return !0;
        const W = O.current;
        return W ? W.some((j) => j.contains(k)) : !1;
      },
      [S]
    ), N = b.useRef({
      paused: !1,
      pause() {
        this.paused = !0;
      },
      resume() {
        this.paused = !1;
      }
    }).current;
    b.useEffect(() => {
      if (!c)
        return;
      function k(G) {
        if (N.paused || !S)
          return;
        const X = G.target;
        L(X) ? D.current = X : Pn(D.current, { select: !0 });
      }
      at(k, "handleFocusIn");
      function W(G) {
        if (N.paused || !S)
          return;
        const X = G.relatedTarget;
        X !== null && (L(X) || Pn(D.current, { select: !0 }));
      }
      at(W, "handleFocusOut");
      function j(G) {
        if (document.activeElement === document.body && !L(D.current)) {
          for (const oe of G)
            if (oe.removedNodes.length > 0) {
              Pn(S);
              return;
            }
        }
      }
      at(j, "handleMutations"), document.addEventListener("focusin", k), document.addEventListener("focusout", W);
      const K = new MutationObserver(j);
      return S && K.observe(S, { childList: !0, subtree: !0 }), () => {
        document.removeEventListener("focusin", k), document.removeEventListener("focusout", W), K.disconnect();
      };
    }, [c, S, N.paused, L]), b.useEffect(() => {
      if (S) {
        Av.add(N);
        const k = document.activeElement;
        if (!S.contains(k)) {
          const j = new CustomEvent(Sd, Mv);
          S.addEventListener(Sd, v), S.dispatchEvent(j), j.defaultPrevented || (Ky($y(Sf(S)), { select: !0 }), document.activeElement === k && Pn(S));
        }
        return () => {
          S.removeEventListener(Sd, v);
          const j = S.ownerDocument, K = CustomEvent;
          setTimeout(() => {
            const G = new K(_d, Mv);
            S.addEventListener(_d, C), S.dispatchEvent(G), G.defaultPrevented || Pn(k ?? j.body, { select: !0 }), S.removeEventListener(_d, C), Av.remove(N);
          }, 0);
        };
      }
    }, [S, v, C, N]);
    const Y = b.useCallback(
      (k) => {
        if (!s && !c || N.paused || k.nativeEvent.isComposing || k.keyCode === 229)
          return;
        const W = k.key === "Tab" && !k.altKey && !k.ctrlKey && !k.metaKey, j = document.activeElement;
        if (W && j) {
          const K = k.currentTarget, [G, X] = Yy(K);
          G && X ? !k.shiftKey && j === X ? (k.preventDefault(), s && Pn(G, { select: !0 })) : k.shiftKey && j === G && (k.preventDefault(), s && Pn(X, { select: !0 })) : j === K && k.preventDefault();
        }
      },
      [s, c, N.paused]
    );
    return /* @__PURE__ */ g.jsx(Ia.div, { tabIndex: -1, ...y, ref: U, onKeyDown: Y });
  }, "FocusScope")
), Gy = b.createContext(null);
function Iy({ registry: a, children: l }) {
  return a ? /* @__PURE__ */ g.jsx(Gy.Provider, { value: a, children: l }) : l;
}
at(Iy, "FocusScopeBranchProvider");
function ky() {
  const [a, l] = b.useState([]), u = b.useMemo(
    () => ({
      add: /* @__PURE__ */ at((s) => l((c) => c.includes(s) ? c : [...c, s]), "add"),
      remove: /* @__PURE__ */ at((s) => l((c) => c.filter((f) => f !== s)), "remove")
    }),
    []
  );
  return { nodes: a, registry: u };
}
at(ky, "useFocusScopeBranchRegistry");
function A_(a) {
  const l = b.useContext(Gy);
  b.useEffect(() => {
    if (!(!a || !l))
      return l.add(a), () => l.remove(a);
  }, [a, l]);
}
at(A_, "useFocusScopeBranch");
function Ky(a, { select: l = !1 } = {}) {
  const u = document.activeElement;
  for (const s of a)
    if (Pn(s, { select: l }), document.activeElement !== u) return;
}
at(Ky, "focusFirst");
function Yy(a) {
  const l = Sf(a), u = Id(l, a), s = Id(l.reverse(), a);
  return [u, s];
}
at(Yy, "getTabbableEdges");
function Sf(a) {
  const l = [], s = a.ownerDocument.createTreeWalker(a, NodeFilter.SHOW_ELEMENT, {
    acceptNode: /* @__PURE__ */ at((c) => {
      const f = c.tagName === "INPUT" && c.type === "hidden";
      return c.disabled || c.hidden || f ? NodeFilter.FILTER_SKIP : c.tabIndex >= 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
    }, "acceptNode")
  });
  for (; s.nextNode(); )
    l.push(s.currentNode);
  return l;
}
at(Sf, "getTabbableCandidates");
function Id(a, l) {
  const u = typeof l.checkVisibility == "function" && l.checkVisibility({ checkVisibilityCSS: !0 });
  for (const s of a)
    if (!(u ? !s.checkVisibility({ checkVisibilityCSS: !0 }) : Fy(s, { upTo: l })))
      return s;
}
at(Id, "findVisible");
function Fy(a, { upTo: l }) {
  if (getComputedStyle(a).visibility === "hidden") return !0;
  for (; a; ) {
    if (l !== void 0 && a === l) return !1;
    if (getComputedStyle(a).display === "none") return !0;
    a = a.parentElement;
  }
  return !1;
}
at(Fy, "isHidden");
function Xy(a) {
  return a.tagName === "INPUT" && typeof a.select == "function";
}
at(Xy, "isSelectableInput");
function Pn(a, { select: l = !1 } = {}) {
  if (a && a.focus) {
    const s = (a.ownerDocument ?? document).activeElement;
    a.focus({ preventScroll: !0 }), a !== s && Xy(a) && l && a.select();
  }
}
at(Pn, "focus");
var Av = Qy();
function Qy() {
  let a = [];
  return {
    add(l) {
      const u = a[0];
      l !== u && (u == null || u.pause()), a = kd(a, l), a.unshift(l);
    },
    remove(l) {
      var u;
      a = kd(a, l), (u = a[0]) == null || u.resume();
    }
  };
}
at(Qy, "createFocusScopesStack");
function kd(a, l) {
  const u = [...a], s = u.indexOf(l);
  return s !== -1 && u.splice(s, 1), u;
}
at(kd, "arrayRemove");
function $y(a) {
  return a.filter((l) => l.tagName !== "A");
}
at($y, "removeLinks");
var N_ = Object.defineProperty, j_ = (a, l) => N_(a, "name", { value: l, configurable: !0 }), H_ = /* @__PURE__ */ b.forwardRef(
  /* @__PURE__ */ j_(function(l, u) {
    var y;
    const { container: s, ...c } = l, [f, p] = b.useState(!1);
    vn(() => p(!0), []);
    const h = s || f && ((y = globalThis == null ? void 0 : globalThis.document) == null ? void 0 : y.body);
    return h ? wy.createPortal(/* @__PURE__ */ g.jsx(Ia.div, { ...c, ref: u }), h) : null;
  }, "Portal")
), U_ = Object.defineProperty, ta = (a, l) => U_(a, "name", { value: l, configurable: !0 });
function Zy(a, l) {
  return b.useReducer((u, s) => l[u][s] ?? u, a);
}
ta(Zy, "useStateMachine");
var _f = /* @__PURE__ */ ta((a) => {
  const { present: l, children: u } = a, s = Py(l), c = typeof u == "function" ? u({ present: s.isPresent }) : b.Children.only(u), f = Jy(s.ref, Wy(c));
  return typeof u == "function" || s.isPresent ? b.cloneElement(c, { ref: f }) : null;
}, "Presence");
function Py(a) {
  const [l, u] = b.useState(), s = b.useRef(null), c = b.useRef(a), f = b.useRef("none"), p = b.useRef(void 0), h = a ? "mounted" : "unmounted", [y, S] = Zy(h, {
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
  return b.useEffect(() => {
    y === "mounted" ? (f.current = p.current ?? cl(s.current), p.current = void 0) : f.current = "none";
  }, [y]), vn(() => {
    const _ = s.current, v = c.current;
    if (v !== a) {
      const D = f.current, U = cl(_);
      a ? (p.current = U, S("MOUNT")) : U === "none" || (_ == null ? void 0 : _.display) === "none" ? S("UNMOUNT") : S(v && D !== U ? "ANIMATION_OUT" : "UNMOUNT"), c.current = a;
    }
  }, [a, S]), vn(() => {
    if (l) {
      let _;
      const v = l.ownerDocument.defaultView ?? window, C = /* @__PURE__ */ ta((U) => {
        const L = cl(s.current).includes(CSS.escape(U.animationName));
        if (U.target === l && L && (S("ANIMATION_END"), !c.current)) {
          const N = l.style.animationFillMode;
          l.style.animationFillMode = "forwards", _ = v.setTimeout(() => {
            l.style.animationFillMode === "forwards" && (l.style.animationFillMode = N);
          });
        }
      }, "handleAnimationEnd"), D = /* @__PURE__ */ ta((U) => {
        U.target === l && (f.current = cl(s.current));
      }, "handleAnimationStart");
      return l.addEventListener("animationstart", D), l.addEventListener("animationcancel", C), l.addEventListener("animationend", C), () => {
        v.clearTimeout(_), l.removeEventListener("animationstart", D), l.removeEventListener("animationcancel", C), l.removeEventListener("animationend", C);
      };
    } else
      S("ANIMATION_END");
  }, [l, S]), {
    isPresent: ["mounted", "unmountSuspended"].includes(y),
    ref: b.useCallback((_) => {
      if (_) {
        const v = getComputedStyle(_);
        s.current = v, p.current = cl(v);
      } else
        s.current = null;
      u(_);
    }, [])
  };
}
ta(Py, "usePresence");
function Kd(a, l) {
  if (typeof a == "function")
    return a(l);
  a != null && (a.current = l);
}
ta(Kd, "setRef");
function Jy(...a) {
  const l = b.useRef(a);
  return l.current = a, b.useCallback((u) => {
    const s = l.current;
    let c = !1;
    const f = s.map((p) => {
      const h = Kd(p, u);
      return !c && typeof h == "function" && (c = !0), h;
    });
    if (c)
      return () => {
        for (let p = 0; p < f.length; p++) {
          const h = f[p];
          typeof h == "function" ? h() : Kd(s[p], null);
        }
      };
  }, []);
}
ta(Jy, "useStableComposedRefs");
function cl(a) {
  return (a == null ? void 0 : a.animationName) || "none";
}
ta(cl, "getAnimationName");
function Wy(a) {
  var s, c;
  let l = (s = Object.getOwnPropertyDescriptor(a.props, "ref")) == null ? void 0 : s.get, u = l && "isReactWarning" in l && l.isReactWarning;
  return u ? a.ref : (l = (c = Object.getOwnPropertyDescriptor(a, "ref")) == null ? void 0 : c.get, u = l && "isReactWarning" in l && l.isReactWarning, u ? a.props.ref : a.props.ref || a.ref);
}
ta(Wy, "getElementRef");
var L_ = Object.defineProperty, Cf = (a, l) => L_(a, "name", { value: l, configurable: !0 }), eu = 0, Mn = null;
function B_(a) {
  return Ef(), a.children;
}
Cf(B_, "FocusGuards");
function Ef() {
  b.useEffect(() => {
    Mn || (Mn = { start: Yd(), end: Yd() });
    const { start: a, end: l } = Mn;
    return document.body.firstElementChild !== a && document.body.insertAdjacentElement("afterbegin", a), document.body.lastElementChild !== l && document.body.insertAdjacentElement("beforeend", l), eu++, () => {
      eu === 1 && (Mn == null || Mn.start.remove(), Mn == null || Mn.end.remove(), Mn = null), eu = Math.max(0, eu - 1);
    };
  }, []);
}
Cf(Ef, "useFocusGuards");
function Yd() {
  const a = document.createElement("span");
  return a.setAttribute("data-radix-focus-guard", ""), a.tabIndex = 0, a.style.outline = "none", a.style.opacity = "0", a.style.position = "fixed", a.style.pointerEvents = "none", a;
}
Cf(Yd, "createFocusGuard");
var An = function() {
  return An = Object.assign || function(l) {
    for (var u, s = 1, c = arguments.length; s < c; s++) {
      u = arguments[s];
      for (var f in u) Object.prototype.hasOwnProperty.call(u, f) && (l[f] = u[f]);
    }
    return l;
  }, An.apply(this, arguments);
};
function e0(a, l) {
  var u = {};
  for (var s in a) Object.prototype.hasOwnProperty.call(a, s) && l.indexOf(s) < 0 && (u[s] = a[s]);
  if (a != null && typeof Object.getOwnPropertySymbols == "function")
    for (var c = 0, s = Object.getOwnPropertySymbols(a); c < s.length; c++)
      l.indexOf(s[c]) < 0 && Object.prototype.propertyIsEnumerable.call(a, s[c]) && (u[s[c]] = a[s[c]]);
  return u;
}
function V_(a, l, u) {
  if (u || arguments.length === 2) for (var s = 0, c = l.length, f; s < c; s++)
    (f || !(s in l)) && (f || (f = Array.prototype.slice.call(l, 0, s)), f[s] = l[s]);
  return a.concat(f || Array.prototype.slice.call(l));
}
var cu = "right-scroll-bar-position", du = "width-before-scroll-bar", q_ = "with-scroll-bars-hidden", G_ = "--removed-body-scroll-bar-size";
function Cd(a, l) {
  return typeof a == "function" ? a(l) : a && (a.current = l), a;
}
function I_(a, l) {
  var u = b.useState(function() {
    return {
      // value
      value: a,
      // last callback
      callback: l,
      // "memoized" public interface
      facade: {
        get current() {
          return u.value;
        },
        set current(s) {
          var c = u.value;
          c !== s && (u.value = s, u.callback(s, c));
        }
      }
    };
  })[0];
  return u.callback = l, u.facade;
}
var k_ = typeof window < "u" ? b.useLayoutEffect : b.useEffect, Nv = /* @__PURE__ */ new WeakMap();
function K_(a, l) {
  var u = I_(null, function(s) {
    return a.forEach(function(c) {
      return Cd(c, s);
    });
  });
  return k_(function() {
    var s = Nv.get(u);
    if (s) {
      var c = new Set(s), f = new Set(a), p = u.current;
      c.forEach(function(h) {
        f.has(h) || Cd(h, null);
      }), f.forEach(function(h) {
        c.has(h) || Cd(h, p);
      });
    }
    Nv.set(u, a);
  }, [a]), u;
}
function Y_(a) {
  return a;
}
function F_(a, l) {
  l === void 0 && (l = Y_);
  var u = [], s = !1, c = {
    read: function() {
      if (s)
        throw new Error("Sidecar: could not `read` from an `assigned` medium. `read` could be used only with `useMedium`.");
      return u.length ? u[u.length - 1] : a;
    },
    useMedium: function(f) {
      var p = l(f, s);
      return u.push(p), function() {
        u = u.filter(function(h) {
          return h !== p;
        });
      };
    },
    assignSyncMedium: function(f) {
      for (s = !0; u.length; ) {
        var p = u;
        u = [], p.forEach(f);
      }
      u = {
        push: function(h) {
          return f(h);
        },
        filter: function() {
          return u;
        }
      };
    },
    assignMedium: function(f) {
      s = !0;
      var p = [];
      if (u.length) {
        var h = u;
        u = [], h.forEach(f), p = u;
      }
      var y = function() {
        var _ = p;
        p = [], _.forEach(f);
      }, S = function() {
        return Promise.resolve().then(y);
      };
      S(), u = {
        push: function(_) {
          p.push(_), S();
        },
        filter: function(_) {
          return p = p.filter(_), u;
        }
      };
    }
  };
  return c;
}
function X_(a) {
  a === void 0 && (a = {});
  var l = F_(null);
  return l.options = An({ async: !0, ssr: !1 }, a), l;
}
var t0 = function(a) {
  var l = a.sideCar, u = e0(a, ["sideCar"]);
  if (!l)
    throw new Error("Sidecar: please provide `sideCar` property to import the right car");
  var s = l.read();
  if (!s)
    throw new Error("Sidecar medium not found");
  return b.createElement(s, An({}, u));
};
t0.isSideCarExport = !0;
function Q_(a, l) {
  return a.useMedium(l), t0;
}
var n0 = X_(), Ed = function() {
}, Su = b.forwardRef(function(a, l) {
  var u = b.useRef(null), s = b.useState({
    onScrollCapture: Ed,
    onWheelCapture: Ed,
    onTouchMoveCapture: Ed
  }), c = s[0], f = s[1], p = a.forwardProps, h = a.children, y = a.className, S = a.removeScrollBar, _ = a.enabled, v = a.shards, C = a.sideCar, D = a.noRelative, U = a.noIsolation, O = a.inert, L = a.allowPinchZoom, N = a.as, Y = N === void 0 ? "div" : N, k = a.gapMode, W = e0(a, ["forwardProps", "children", "className", "removeScrollBar", "enabled", "shards", "sideCar", "noRelative", "noIsolation", "inert", "allowPinchZoom", "as", "gapMode"]), j = C, K = K_([u, l]), G = An(An({}, W), c);
  return b.createElement(
    b.Fragment,
    null,
    _ && b.createElement(j, { sideCar: n0, removeScrollBar: S, shards: v, noRelative: D, noIsolation: U, inert: O, setCallbacks: f, allowPinchZoom: !!L, lockRef: u, gapMode: k }),
    p ? b.cloneElement(b.Children.only(h), An(An({}, G), { ref: K })) : b.createElement(Y, An({}, G, { className: y, ref: K }), h)
  );
});
Su.defaultProps = {
  enabled: !0,
  removeScrollBar: !0,
  inert: !1
};
Su.classNames = {
  fullWidth: du,
  zeroRight: cu
};
var $_ = function() {
  if (typeof __webpack_nonce__ < "u")
    return __webpack_nonce__;
};
function Z_() {
  if (!document)
    return null;
  var a = document.createElement("style");
  a.type = "text/css";
  var l = $_();
  return l && a.setAttribute("nonce", l), a;
}
function P_(a, l) {
  a.styleSheet ? a.styleSheet.cssText = l : a.appendChild(document.createTextNode(l));
}
function J_(a) {
  var l = document.head || document.getElementsByTagName("head")[0];
  l.appendChild(a);
}
var W_ = function() {
  var a = 0, l = null;
  return {
    add: function(u) {
      a == 0 && (l = Z_()) && (P_(l, u), J_(l)), a++;
    },
    remove: function() {
      a--, !a && l && (l.parentNode && l.parentNode.removeChild(l), l = null);
    }
  };
}, eC = function() {
  var a = W_();
  return function(l, u) {
    b.useEffect(function() {
      return a.add(l), function() {
        a.remove();
      };
    }, [l && u]);
  };
}, a0 = function() {
  var a = eC(), l = function(u) {
    var s = u.styles, c = u.dynamic;
    return a(s, c), null;
  };
  return l;
}, tC = {
  left: 0,
  top: 0,
  right: 0,
  gap: 0
}, zd = function(a) {
  return parseInt(a || "", 10) || 0;
}, nC = function(a) {
  var l = window.getComputedStyle(document.body), u = l[a === "padding" ? "paddingLeft" : "marginLeft"], s = l[a === "padding" ? "paddingTop" : "marginTop"], c = l[a === "padding" ? "paddingRight" : "marginRight"];
  return [zd(u), zd(s), zd(c)];
}, aC = function(a) {
  if (a === void 0 && (a = "margin"), typeof window > "u")
    return tC;
  var l = nC(a), u = document.documentElement.clientWidth, s = window.innerWidth;
  return {
    left: l[0],
    top: l[1],
    right: l[2],
    gap: Math.max(0, s - u + l[2] - l[0])
  };
}, iC = a0(), fl = "data-scroll-locked", lC = function(a, l, u, s) {
  var c = a.left, f = a.top, p = a.right, h = a.gap;
  return u === void 0 && (u = "margin"), `
  .`.concat(q_, ` {
   overflow: hidden `).concat(s, `;
   padding-right: `).concat(h, "px ").concat(s, `;
  }
  body[`).concat(fl, `] {
    overflow: hidden `).concat(s, `;
    overscroll-behavior: contain;
    `).concat([
    l && "position: relative ".concat(s, ";"),
    u === "margin" && `
    padding-left: `.concat(c, `px;
    padding-top: `).concat(f, `px;
    padding-right: `).concat(p, `px;
    margin-left:0;
    margin-top:0;
    margin-right: `).concat(h, "px ").concat(s, `;
    `),
    u === "padding" && "padding-right: ".concat(h, "px ").concat(s, ";")
  ].filter(Boolean).join(""), `
  }

  .`).concat(cu, ` {
    right: `).concat(h, "px ").concat(s, `;
  }

  .`).concat(du, ` {
    margin-right: `).concat(h, "px ").concat(s, `;
  }

  .`).concat(cu, " .").concat(cu, ` {
    right: 0 `).concat(s, `;
  }

  .`).concat(du, " .").concat(du, ` {
    margin-right: 0 `).concat(s, `;
  }

  body[`).concat(fl, `] {
    `).concat(G_, ": ").concat(h, `px;
  }
`);
}, jv = function() {
  var a = parseInt(document.body.getAttribute(fl) || "0", 10);
  return isFinite(a) ? a : 0;
}, rC = function() {
  b.useEffect(function() {
    return document.body.setAttribute(fl, (jv() + 1).toString()), function() {
      var a = jv() - 1;
      a <= 0 ? document.body.removeAttribute(fl) : document.body.setAttribute(fl, a.toString());
    };
  }, []);
}, oC = function(a) {
  var l = a.noRelative, u = a.noImportant, s = a.gapMode, c = s === void 0 ? "margin" : s;
  rC();
  var f = b.useMemo(function() {
    return aC(c);
  }, [c]);
  return b.createElement(iC, { styles: lC(f, !l, c, u ? "" : "!important") });
}, Fd = !1;
if (typeof window < "u")
  try {
    var tu = Object.defineProperty({}, "passive", {
      get: function() {
        return Fd = !0, !0;
      }
    });
    window.addEventListener("test", tu, tu), window.removeEventListener("test", tu, tu);
  } catch {
    Fd = !1;
  }
var ol = Fd ? { passive: !1 } : !1, uC = function(a) {
  return a.tagName === "TEXTAREA";
}, i0 = function(a, l) {
  if (!(a instanceof Element))
    return !1;
  var u = window.getComputedStyle(a);
  return (
    // not-not-scrollable
    u[l] !== "hidden" && // contains scroll inside self
    !(u.overflowY === u.overflowX && !uC(a) && u[l] === "visible")
  );
}, sC = function(a) {
  return i0(a, "overflowY");
}, cC = function(a) {
  return i0(a, "overflowX");
}, Hv = function(a, l) {
  var u = l.ownerDocument, s = l;
  do {
    typeof ShadowRoot < "u" && s instanceof ShadowRoot && (s = s.host);
    var c = l0(a, s);
    if (c) {
      var f = r0(a, s), p = f[1], h = f[2];
      if (p > h)
        return !0;
    }
    s = s.parentNode;
  } while (s && s !== u.body);
  return !1;
}, dC = function(a) {
  var l = a.scrollTop, u = a.scrollHeight, s = a.clientHeight;
  return [
    l,
    u,
    s
  ];
}, fC = function(a) {
  var l = a.scrollLeft, u = a.scrollWidth, s = a.clientWidth;
  return [
    l,
    u,
    s
  ];
}, l0 = function(a, l) {
  return a === "v" ? sC(l) : cC(l);
}, r0 = function(a, l) {
  return a === "v" ? dC(l) : fC(l);
}, gC = function(a, l) {
  return a === "h" && l === "rtl" ? -1 : 1;
}, pC = function(a, l, u, s, c) {
  var f = gC(a, window.getComputedStyle(l).direction), p = f * s, h = u.target, y = l.contains(h), S = !1, _ = p > 0, v = 0, C = 0;
  do {
    if (!h)
      break;
    var D = r0(a, h), U = D[0], O = D[1], L = D[2], N = O - L - f * U;
    (U || N) && l0(a, h) && (v += N, C += U);
    var Y = h.parentNode;
    h = Y && Y.nodeType === Node.DOCUMENT_FRAGMENT_NODE ? Y.host : Y;
  } while (
    // portaled content
    !y && h !== document.body || // self content
    y && (l.contains(h) || l === h)
  );
  return (_ && Math.abs(v) < 1 || !_ && Math.abs(C) < 1) && (S = !0), S;
}, nu = function(a) {
  return "changedTouches" in a ? [a.changedTouches[0].clientX, a.changedTouches[0].clientY] : [0, 0];
}, Uv = function(a) {
  return [a.deltaX, a.deltaY];
}, Lv = function(a) {
  return a && "current" in a ? a.current : a;
}, mC = function(a, l) {
  return a[0] === l[0] && a[1] === l[1];
}, hC = function(a) {
  return `
  .block-interactivity-`.concat(a, ` {pointer-events: none;}
  .allow-interactivity-`).concat(a, ` {pointer-events: all;}
`);
}, vC = 0, ul = [];
function yC(a) {
  var l = b.useRef([]), u = b.useRef([0, 0]), s = b.useRef(), c = b.useState(vC++)[0], f = b.useState(a0)[0], p = b.useRef(a);
  b.useEffect(function() {
    p.current = a;
  }, [a]), b.useEffect(function() {
    if (a.inert) {
      document.body.classList.add("block-interactivity-".concat(c));
      var O = V_([a.lockRef.current], (a.shards || []).map(Lv), !0).filter(Boolean);
      return O.forEach(function(L) {
        return L.classList.add("allow-interactivity-".concat(c));
      }), function() {
        document.body.classList.remove("block-interactivity-".concat(c)), O.forEach(function(L) {
          return L.classList.remove("allow-interactivity-".concat(c));
        });
      };
    }
  }, [a.inert, a.lockRef.current, a.shards]);
  var h = b.useCallback(function(O, L) {
    if ("touches" in O && O.touches.length === 2 || O.type === "wheel" && O.ctrlKey)
      return !p.current.allowPinchZoom;
    var N = nu(O), Y = u.current, k = "deltaX" in O ? O.deltaX : Y[0] - N[0], W = "deltaY" in O ? O.deltaY : Y[1] - N[1], j, K = O.target, G = Math.abs(k) > Math.abs(W) ? "h" : "v";
    if ("touches" in O && G === "h" && K.type === "range")
      return !1;
    var X = window.getSelection(), oe = X && X.anchorNode, pe = oe ? oe === K || oe.contains(K) : !1;
    if (pe)
      return !1;
    var ye = Hv(G, K);
    if (!ye)
      return !0;
    if (ye ? j = G : (j = G === "v" ? "h" : "v", ye = Hv(G, K)), !ye)
      return !1;
    if (!s.current && "changedTouches" in O && (k || W) && (s.current = j), !j)
      return !0;
    var ce = s.current || j;
    return pC(ce, L, O, ce === "h" ? k : W);
  }, []), y = b.useCallback(function(O) {
    var L = O;
    if (!(!ul.length || ul[ul.length - 1] !== f)) {
      var N = "deltaY" in L ? Uv(L) : nu(L), Y = l.current.filter(function(j) {
        return j.name === L.type && (j.target === L.target || L.target === j.shadowParent) && mC(j.delta, N);
      })[0];
      if (Y && Y.should) {
        L.cancelable && L.preventDefault();
        return;
      }
      if (!Y) {
        var k = (p.current.shards || []).map(Lv).filter(Boolean).filter(function(j) {
          return j.contains(L.target);
        }), W = k.length > 0 ? h(L, k[0]) : !p.current.noIsolation;
        W && L.cancelable && L.preventDefault();
      }
    }
  }, []), S = b.useCallback(function(O, L, N, Y) {
    var k = { name: O, delta: L, target: N, should: Y, shadowParent: bC(N) };
    l.current.push(k), setTimeout(function() {
      l.current = l.current.filter(function(W) {
        return W !== k;
      });
    }, 1);
  }, []), _ = b.useCallback(function(O) {
    u.current = nu(O), s.current = void 0;
  }, []), v = b.useCallback(function(O) {
    S(O.type, Uv(O), O.target, h(O, a.lockRef.current));
  }, []), C = b.useCallback(function(O) {
    S(O.type, nu(O), O.target, h(O, a.lockRef.current));
  }, []);
  b.useEffect(function() {
    return ul.push(f), a.setCallbacks({
      onScrollCapture: v,
      onWheelCapture: v,
      onTouchMoveCapture: C
    }), document.addEventListener("wheel", y, ol), document.addEventListener("touchmove", y, ol), document.addEventListener("touchstart", _, ol), function() {
      ul = ul.filter(function(O) {
        return O !== f;
      }), document.removeEventListener("wheel", y, ol), document.removeEventListener("touchmove", y, ol), document.removeEventListener("touchstart", _, ol);
    };
  }, []);
  var D = a.removeScrollBar, U = a.inert;
  return b.createElement(
    b.Fragment,
    null,
    U ? b.createElement(f, { styles: hC(c) }) : null,
    D ? b.createElement(oC, { noRelative: a.noRelative, gapMode: a.gapMode }) : null
  );
}
function bC(a) {
  for (var l = null; a !== null; )
    a instanceof ShadowRoot && (l = a.host, a = a.host), a = a.parentNode;
  return l;
}
const xC = Q_(n0, yC);
var o0 = b.forwardRef(function(a, l) {
  return b.createElement(Su, An({}, a, { ref: l, sideCar: xC }));
});
o0.classNames = Su.classNames;
var SC = Object.defineProperty, aa = (a, l) => SC(a, "name", { value: l, configurable: !0 }), pr = /* @__PURE__ */ new WeakMap(), au = /* @__PURE__ */ new WeakMap(), wd = 0, Td = /* @__PURE__ */ new Map(), _C = /* @__PURE__ */ new Set([
  //
  "link",
  "meta",
  "noscript",
  "script",
  "style",
  "template"
]), CC = "[aria-live], [data-radix-aria-hidden-exclude]", Xd = "radix-aria-hidden-exclude-mount", Qd = "radix-aria-hidden-exclude-unmount";
function EC(a) {
  a.dispatchEvent(new Event(Xd, { bubbles: !0, composed: !0 }));
}
aa(EC, "notifyExcludedElementMounted");
function zC(a) {
  a.dispatchEvent(
    new Event(Qd, { bubbles: !0, composed: !0 })
  );
}
aa(zC, "notifyExcludedElementUnmounting");
function zf(a) {
  return a && (a.host || zf(a.parentNode));
}
aa(zf, "unwrapHost");
function u0(a, l) {
  const u = /* @__PURE__ */ new Set();
  for (const s of l)
    if (a.contains(s))
      u.add(s);
    else {
      const c = zf(s);
      c && a.contains(c) && u.add(c);
    }
  return u;
}
aa(u0, "correctTargets");
function wf(a, l, u, s) {
  const c = u0(l, a), f = Td.get(u) ?? /* @__PURE__ */ new WeakMap();
  Td.set(u, f);
  const p = /* @__PURE__ */ new Set(), h = /* @__PURE__ */ new WeakSet(), y = new Set(c);
  for (const j of l.querySelectorAll(CC))
    y.add(j);
  let S = /* @__PURE__ */ new Set(), _ = /* @__PURE__ */ new Set(), v = !1;
  return C(l, y), wd++, l.addEventListener(Xd, N), l.addEventListener(Qd, Y), () => {
    v = !0, l.removeEventListener(Xd, N), l.removeEventListener(Qd, Y);
    for (const j of p)
      U(j);
    wd--, wd || (pr = /* @__PURE__ */ new WeakMap(), au = /* @__PURE__ */ new WeakMap(), Td.clear());
  };
  function C(j, K) {
    S = /* @__PURE__ */ new Set(), _ = new Set(y);
    for (const G of K)
      k(G);
    W(j), S.clear(), _.clear();
  }
  function D(j) {
    const K = j.getAttribute(s), G = s === "inert" ? K !== null : K !== null && K !== "false", X = (pr.get(j) || 0) + 1, oe = (f.get(j) || 0) + 1;
    pr.set(j, X), f.set(j, oe), p.add(j), X === 1 && G && au.set(j, !0), oe === 1 && j.setAttribute(u, "true"), G || j.setAttribute(s, "true");
  }
  function U(j) {
    const K = pr.get(j) - 1, G = f.get(j) - 1;
    pr.set(j, K), f.set(j, G), p.delete(j), K || (au.has(j) || j.removeAttribute(s), au.delete(j)), G || j.removeAttribute(u);
  }
  function O(j) {
    for (const K of y)
      if (j.contains(K))
        return !0;
    return !1;
  }
  function L(j) {
    for (const K of y)
      if (K.contains(j))
        return !0;
    return !1;
  }
  function N(j) {
    const K = j.target;
    let G = null, X = !1, oe = K;
    for (; oe && oe !== l; ) {
      if (p.has(oe)) {
        G = oe;
        break;
      }
      h.has(oe) && (X = !0), oe = oe.parentElement;
    }
    G ? (y.add(K), U(G), C(G, [K])) : X && y.add(K);
  }
  function Y(j) {
    const K = j.target;
    if (!y.has(K))
      return;
    const G = [];
    let X = K.parentElement;
    for (; X && X !== l; )
      G.push(X), X = X.parentElement;
    queueMicrotask(() => {
      if (v || K.isConnected)
        return;
      y.delete(K);
      let oe = null;
      for (const pe of G)
        if (pe.isConnected) {
          if (O(pe) || L(pe))
            break;
          h.has(pe) && (oe = pe);
        }
      if (oe) {
        for (const pe of p)
          oe.contains(pe) && U(pe);
        D(oe);
      }
    });
  }
  function k(j) {
    !j || S.has(j) || (S.add(j), k(j.parentNode));
  }
  function W(j) {
    if (!(!j || _.has(j))) {
      h.add(j);
      for (const K of j.children)
        if (!_C.has(K.localName))
          if (S.has(K))
            W(K);
          else
            try {
              D(K);
            } catch {
            }
    }
  }
}
aa(wf, "applyAttributeToOthers");
function Tf(a, l, u = "data-aria-hidden") {
  return wf(a, l, u, "aria-hidden");
}
aa(Tf, "hideOthers");
function s0(a, l, u = "data-inert-ed") {
  return wf(a, l, u, "inert");
}
aa(s0, "inertOthers");
function c0() {
  return typeof HTMLElement < "u" && HTMLElement.prototype.hasOwnProperty("inert");
}
aa(c0, "supportsInert");
function wC(a, l, u = "data-suppressed") {
  return (c0() ? s0 : Tf)(a, l, u);
}
aa(wC, "suppressOthers");
var TC = Object.defineProperty, Tt = (a, l) => TC(a, "name", { value: l, configurable: !0 }), Rf = "Dialog", [d0, f0] = /* @__PURE__ */ hf(Rf), [RC, yn] = d0(Rf), g0 = /* @__PURE__ */ Tt((a) => {
  const {
    __scopeDialog: l,
    children: u,
    open: s,
    defaultOpen: c,
    onOpenChange: f,
    modal: p = !0
  } = a, h = b.useRef(null), y = b.useRef(null), { nodes: S, registry: _ } = ky(), [v, C] = Cy({
    prop: s,
    defaultProp: c ?? !1,
    onChange: f,
    caller: Rf
  }), D = hu(), U = hu(), [O, L] = b.useState(D), [N, Y] = b.useState(U), [k, W] = b.useState(() => /* @__PURE__ */ new Set()), [j, K] = b.useState(0);
  return /* @__PURE__ */ g.jsx(
    RC,
    {
      scope: l,
      triggerRef: h,
      contentRef: y,
      contentId: N || U,
      setContentId: Y,
      titleId: O || D,
      setTitleId: L,
      descriptionIds: k,
      setDescriptionIds: W,
      titlePresent: j > 0,
      descriptionPresent: k.size > 0,
      setTitleCount: K,
      open: v,
      onOpenChange: C,
      onOpenToggle: b.useCallback(() => C((G) => !G), [C]),
      modal: p,
      branchNodes: S,
      branchRegistry: _,
      children: u
    }
  );
}, "Dialog"), OC = "DialogTrigger", DC = /* @__PURE__ */ b.forwardRef(
  /* @__PURE__ */ Tt(function(l, u) {
    const { __scopeDialog: s, ...c } = l, f = yn(OC, s), p = na(u, f.triggerRef);
    return /* @__PURE__ */ g.jsx(
      Ia.button,
      {
        type: "button",
        "aria-haspopup": "dialog",
        "aria-expanded": f.open,
        "aria-controls": f.open ? f.contentId : void 0,
        "data-state": _u(f.open),
        ...c,
        ref: p,
        onClick: Nn(l.onClick, f.onOpenToggle)
      }
    );
  }, "DialogTrigger")
), p0 = "DialogPortal", [MC, m0] = d0(p0, {
  forceMount: void 0
}), h0 = /* @__PURE__ */ Tt((a) => {
  const { __scopeDialog: l, forceMount: u, children: s, container: c } = a, f = yn(p0, l);
  return /* @__PURE__ */ g.jsx(MC, { scope: l, forceMount: u, children: b.Children.map(s, (p) => /* @__PURE__ */ g.jsx(_f, { present: u || f.open, children: /* @__PURE__ */ g.jsx(H_, { asChild: !0, container: c, children: p }) })) });
}, "DialogPortal"), $d = "DialogOverlay", v0 = /* @__PURE__ */ b.forwardRef(
  /* @__PURE__ */ Tt(function(l, u) {
    const s = m0($d, l.__scopeDialog), { forceMount: c = s.forceMount, ...f } = l, p = yn($d, l.__scopeDialog);
    return p.modal ? /* @__PURE__ */ g.jsx(_f, { present: c || p.open, children: /* @__PURE__ */ g.jsx(NC, { ...f, ref: u }) }) : null;
  }, "DialogOverlay")
), AC = /* @__PURE__ */ bf("DialogOverlay.RemoveScroll"), NC = /* @__PURE__ */ b.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Tt(function(l, u) {
    const { __scopeDialog: s, ...c } = l, f = yn($d, s), p = By(), h = na(u, p);
    return (
      // Make sure `Content` is scrollable even when it doesn't live inside
      // `RemoveScroll` (eg. when `Overlay` and `Content` are siblings). Nested
      // layers are registered as branches and added as shards so they remain
      // scrollable too. See https://github.com/radix-ui/primitives/issues/3423
      /* @__PURE__ */ g.jsx(
        o0,
        {
          as: AC,
          allowPinchZoom: !0,
          shards: b.useMemo(
            () => [f.contentRef, ...f.branchNodes.map((y) => ({ current: y }))],
            [f.contentRef, f.branchNodes]
          ),
          children: /* @__PURE__ */ g.jsx(
            Ia.div,
            {
              "data-state": _u(f.open),
              ...c,
              ref: h,
              style: { pointerEvents: "auto", ...c.style }
            }
          )
        }
      )
    );
  }, "DialogOverlayImpl")
), br = "DialogContent", y0 = /* @__PURE__ */ b.forwardRef(
  /* @__PURE__ */ Tt(function(l, u) {
    const s = m0(br, l.__scopeDialog), { forceMount: c = s.forceMount, ...f } = l, p = yn(br, l.__scopeDialog);
    return /* @__PURE__ */ g.jsx(_f, { present: c || p.open, children: p.modal ? /* @__PURE__ */ g.jsx(jC, { ...f, ref: u }) : /* @__PURE__ */ g.jsx(HC, { ...f, ref: u }) });
  }, "DialogContent")
), jC = /* @__PURE__ */ b.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Tt(function(l, u) {
    const s = yn(br, l.__scopeDialog), c = b.useRef(null), f = na(u, s.contentRef, c);
    return b.useEffect(() => {
      const p = c.current;
      if (p) {
        const h = p.ownerDocument;
        return Tf(/* @__PURE__ */ new Set([p]), h.body);
      }
    }, []), /* @__PURE__ */ g.jsx(
      b0,
      {
        ...l,
        ref: f,
        trapFocus: s.open,
        disableOutsidePointerEvents: s.open,
        onCloseAutoFocus: Nn(l.onCloseAutoFocus, (p) => {
          var h;
          p.preventDefault(), (h = s.triggerRef.current) == null || h.focus();
        }),
        onPointerDownOutside: Nn(l.onPointerDownOutside, (p) => {
          const h = p.detail.originalEvent, y = h.button === 0 && h.ctrlKey === !0;
          (h.button === 2 || y) && p.preventDefault();
        }),
        onFocusOutside: Nn(
          l.onFocusOutside,
          (p) => p.preventDefault()
        )
      }
    );
  }, "DialogContentModal")
), HC = /* @__PURE__ */ b.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Tt(function(l, u) {
    const s = yn(br, l.__scopeDialog), c = b.useRef(!1), f = b.useRef(!1);
    return /* @__PURE__ */ g.jsx(
      b0,
      {
        ...l,
        ref: u,
        trapFocus: !1,
        disableOutsidePointerEvents: !1,
        onCloseAutoFocus: (p) => {
          var h, y;
          (h = l.onCloseAutoFocus) == null || h.call(l, p), p.defaultPrevented || (c.current || (y = s.triggerRef.current) == null || y.focus(), p.preventDefault()), c.current = !1, f.current = !1;
        },
        onInteractOutside: (p) => {
          var S, _;
          (S = l.onInteractOutside) == null || S.call(l, p), p.defaultPrevented || (c.current = !0, p.detail.originalEvent.type === "pointerdown" && (f.current = !0));
          const h = p.target;
          ((_ = s.triggerRef.current) == null ? void 0 : _.contains(h)) && p.preventDefault(), p.detail.originalEvent.type === "focusin" && f.current && p.preventDefault();
        }
      }
    );
  }, "DialogContentNonModal")
), b0 = /* @__PURE__ */ b.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Tt(function(l, u) {
    const {
      __scopeDialog: s,
      trapFocus: c,
      onOpenAutoFocus: f,
      onCloseAutoFocus: p,
      "aria-describedby": h,
      children: y,
      id: S,
      ..._
    } = l, v = yn(br, s);
    Ef();
    const { setContentId: C } = v;
    return vn(() => (C(Cu(S) || void 0), () => C(void 0)), [S, C]), /* @__PURE__ */ g.jsx(Iy, { registry: v.branchRegistry, children: /* @__PURE__ */ g.jsx(
      M_,
      {
        asChild: !0,
        loop: !0,
        trapped: c,
        branches: v.branchNodes,
        onMountAutoFocus: f,
        onUnmountAutoFocus: p,
        children: /* @__PURE__ */ g.jsx(
          R_,
          {
            role: "dialog",
            id: v.contentId,
            "aria-labelledby": v.titlePresent ? v.titleId : void 0,
            "aria-describedby": v.descriptionPresent ? _0(h, ...v.descriptionIds) : h,
            "data-state": _u(v.open),
            ..._,
            ref: u,
            deferPointerDownOutside: !0,
            onDismiss: () => v.onOpenChange(!1),
            children: y
          }
        )
      }
    ) });
  }, "DialogContentImpl")
), x0 = /* @__PURE__ */ b.forwardRef(
  /* @__PURE__ */ Tt(function(l, u) {
    const { __scopeDialog: s, id: c, ...f } = l, p = yn("DialogTitle", s), { setTitleCount: h, setTitleId: y } = p;
    return vn(() => (h((S) => S + 1), () => h((S) => S - 1)), [h]), vn(() => (y(Cu(c) || void 0), () => y(void 0)), [c, y]), /* @__PURE__ */ g.jsx(Ia.h2, { id: p.titleId, ...f, ref: u });
  }, "DialogTitle")
), S0 = /* @__PURE__ */ b.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Tt(function(l, u) {
    const { __scopeDialog: s, id: c, ...f } = l, p = yn("DialogDescription", s), { setDescriptionIds: h } = p, y = hu(), S = Cu(c) || y;
    return vn(() => (h((_) => {
      if (_.has(S))
        return _;
      const v = new Set(_);
      return v.add(S), v;
    }), () => {
      h((_) => {
        const v = new Set(_);
        return v.delete(S), v.size === _.size ? _ : v;
      });
    }), [h, S]), /* @__PURE__ */ g.jsx(Ia.p, { id: S, ...f, ref: u });
  }, "DialogDescription")
), UC = "DialogClose", Of = /* @__PURE__ */ b.forwardRef(
  /* @__PURE__ */ Tt(function(l, u) {
    const { __scopeDialog: s, ...c } = l, f = yn(UC, s);
    return /* @__PURE__ */ g.jsx(
      Ia.button,
      {
        type: "button",
        ...c,
        ref: u,
        onClick: Nn(l.onClick, () => f.onOpenChange(!1))
      }
    );
  }, "DialogClose")
);
function _0(...a) {
  const l = /* @__PURE__ */ new Set();
  for (const u of a)
    if (typeof u == "string")
      for (const s of u.trim().split(/\s+/))
        s && l.add(s);
  return l.size > 0 ? Array.from(l).join(" ") : void 0;
}
Tt(_0, "concatAriaDescribedby");
function _u(a) {
  return a ? "open" : "closed";
}
Tt(_u, "getState");
function Cu(a) {
  return typeof a == "number" ? String(a) : a;
}
Tt(Cu, "toValidId");
var LC = Object.defineProperty, ia = (a, l) => LC(a, "name", { value: l, configurable: !0 }), BC = "AlertDialog", [VC, XE] = /* @__PURE__ */ hf(BC, [
  f0
]), la = f0(), qC = /* @__PURE__ */ ia((a) => {
  const { __scopeAlertDialog: l, ...u } = a, s = la(l);
  return /* @__PURE__ */ g.jsx(g0, { ...s, ...u, modal: !0 });
}, "AlertDialog");
b.forwardRef(
  /* @__PURE__ */ ia(function(l, u) {
    const { __scopeAlertDialog: s, ...c } = l, f = la(s);
    return /* @__PURE__ */ g.jsx(DC, { ...f, ...c, ref: u });
  }, "AlertDialogTrigger")
);
var GC = /* @__PURE__ */ ia((a) => {
  const { __scopeAlertDialog: l, ...u } = a, s = la(l);
  return /* @__PURE__ */ g.jsx(h0, { ...s, ...u });
}, "AlertDialogPortal"), IC = b.forwardRef(
  /* @__PURE__ */ ia(function(l, u) {
    const { __scopeAlertDialog: s, ...c } = l, f = la(s);
    return /* @__PURE__ */ g.jsx(v0, { ...f, ...c, ref: u });
  }, "AlertDialogOverlay")
), kC = "AlertDialogContent", [KC, YC] = VC(kC), FC = b.forwardRef(
  /* @__PURE__ */ ia(function(l, u) {
    const { __scopeAlertDialog: s, children: c, ...f } = l, p = la(s), h = b.useRef(null), y = na(u, h), S = b.useRef(null);
    return /* @__PURE__ */ g.jsx(KC, { scope: s, cancelRef: S, children: /* @__PURE__ */ g.jsx(
      y0,
      {
        role: "alertdialog",
        ...p,
        ...f,
        ref: y,
        onOpenAutoFocus: Nn(f.onOpenAutoFocus, (_) => {
          var v;
          _.preventDefault(), (v = S.current) == null || v.focus({ preventScroll: !0 });
        }),
        onPointerDownOutside: (_) => _.preventDefault(),
        onInteractOutside: (_) => _.preventDefault(),
        children: c
      }
    ) });
  }, "AlertDialogContent")
), XC = b.forwardRef(
  /* @__PURE__ */ ia(function(l, u) {
    const { __scopeAlertDialog: s, ...c } = l, f = la(s);
    return /* @__PURE__ */ g.jsx(x0, { ...f, ...c, ref: u });
  }, "AlertDialogTitle")
), QC = b.forwardRef(/* @__PURE__ */ ia(function(l, u) {
  const { __scopeAlertDialog: s, ...c } = l, f = la(s);
  return /* @__PURE__ */ g.jsx(S0, { ...f, ...c, ref: u });
}, "AlertDialogDescription")), $C = b.forwardRef(
  /* @__PURE__ */ ia(function(l, u) {
    const { __scopeAlertDialog: s, ...c } = l, f = la(s);
    return /* @__PURE__ */ g.jsx(Of, { ...f, ...c, ref: u });
  }, "AlertDialogAction")
), ZC = "AlertDialogCancel", PC = b.forwardRef(
  /* @__PURE__ */ ia(function(l, u) {
    const { __scopeAlertDialog: s, ...c } = l, { cancelRef: f } = YC(ZC, s), p = la(s), h = na(u, f);
    return /* @__PURE__ */ g.jsx(Of, { ...p, ...c, ref: h });
  }, "AlertDialogCancel")
);
const be = Wv.forwardRef(
  function({ className: l = "", variant: u = "secondary", ...s }, c) {
    return /* @__PURE__ */ g.jsx("button", { ref: c, className: `pi-button pi-button--${u} ${l}`, ...s });
  }
);
function Ba({ className: a = "", ...l }) {
  return /* @__PURE__ */ g.jsx("input", { className: `pi-input ${a}`, ...l });
}
function Jn({ className: a = "", ...l }) {
  return /* @__PURE__ */ g.jsx("select", { className: `pi-select ${a}`, ...l });
}
function Zd({ className: a = "", ...l }) {
  return /* @__PURE__ */ g.jsx("textarea", { className: `pi-textarea ${a}`, ...l });
}
function Df({ tone: a, children: l }) {
  return /* @__PURE__ */ g.jsx("span", { className: `pi-badge pi-badge--${a}`, children: l });
}
function xt({ label: a, help: l, error: u, htmlFor: s, children: c }) {
  const f = `${s}-help`, p = `${s}-error`, h = u ? p : l ? f : void 0, y = b.isValidElement(c) ? b.cloneElement(c, {
    "aria-describedby": [c.props["aria-describedby"], h].filter(Boolean).join(" ") || void 0
  }) : c;
  return /* @__PURE__ */ g.jsxs("div", { className: "pi-field", children: [
    /* @__PURE__ */ g.jsx("label", { className: "pi-label", htmlFor: s, children: a }),
    y,
    u ? /* @__PURE__ */ g.jsx("p", { className: "pi-field-error", id: p, role: "alert", children: u }) : l ? /* @__PURE__ */ g.jsx("p", { className: "pi-field-help", id: f, children: l }) : null
  ] });
}
const pi = g0;
function mi({ title: a, description: l, closeLabel: u, children: s, kind: c = "dialog" }) {
  return /* @__PURE__ */ g.jsxs(h0, { children: [
    /* @__PURE__ */ g.jsx(v0, { className: "pi-overlay" }),
    /* @__PURE__ */ g.jsxs(y0, { className: c === "drawer" ? "pi-drawer" : "pi-dialog", children: [
      /* @__PURE__ */ g.jsxs("div", { className: "pi-dialog-heading", children: [
        /* @__PURE__ */ g.jsxs("div", { children: [
          /* @__PURE__ */ g.jsx(x0, { className: "pi-dialog-title", children: a }),
          l ? /* @__PURE__ */ g.jsx(S0, { className: "pi-dialog-description", children: l }) : null
        ] }),
        /* @__PURE__ */ g.jsx(Of, { className: "pi-icon-button", "aria-label": u, children: /* @__PURE__ */ g.jsx(I1, { "aria-hidden": "true", size: 18 }) })
      ] }),
      s
    ] })
  ] });
}
const Eu = qC, zu = PC, Mf = $C;
function wu({ title: a, description: l, children: u }) {
  return /* @__PURE__ */ g.jsxs(GC, { children: [
    /* @__PURE__ */ g.jsx(IC, { className: "pi-overlay" }),
    /* @__PURE__ */ g.jsxs(FC, { className: "pi-alert-dialog", children: [
      /* @__PURE__ */ g.jsx(XC, { className: "pi-dialog-title", children: a }),
      /* @__PURE__ */ g.jsx(QC, { className: "pi-dialog-description", children: l }),
      u
    ] })
  ] });
}
const JC = {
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
  memberConflict: "The member changed or this operation conflicts with its current state. Refresh before continuing."
}, WC = {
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
  memberConflict: "メンバーが変更されたか、現在の状態と操作が競合しています。更新してから続行してください。"
}, eE = {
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
  memberConflict: "成员已发生变化或操作与当前状态冲突，请刷新后继续。"
}, tE = {
  "en-US": JC,
  "zh-CN": eE,
  "ja-JP": WC
};
function nE(a) {
  const l = a.trim().toLowerCase();
  return l === "zh" || l.startsWith("zh-") ? "zh-CN" : l === "ja" || l.startsWith("ja-") ? "ja-JP" : "en-US";
}
function Af(a) {
  const l = nE(a), u = tE[l];
  return {
    locale: l,
    text(s, c = {}) {
      return Object.entries(c).reduce(
        (f, [p, h]) => f.replaceAll(`{${p}}`, String(h)),
        u[s]
      );
    },
    date(s) {
      return new Intl.DateTimeFormat(l, { dateStyle: "medium", timeStyle: "short" }).format(new Date(s));
    }
  };
}
const fi = {
  search: "identity.users.search",
  create: "identity.users.create",
  invite: "identity.users.invite",
  resendInvitation: "identity.users.invitation_resend",
  disableImpact: "identity.users.disable_impact",
  disable: "identity.users.disable",
  enable: "identity.users.enable"
}, C0 = ["employee", "contractor", "partner_staff", "temporary"], fu = "/praxis/management/members", E0 = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/, Bv = /^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/, Vv = ["id", "user_id", "name", "email", "account_type", "reporting_path", "status", "version", "created_at", "updated_at"], aE = ["given_name", "middle_name", "family_name", "name_prefix", "name_suffix", "native_name", "name_locale", "phone", "locale", "timezone", "org_id", "support_org_id", "manager_user_id", "worker_no", "worker_type", "work_status", "start_date", "end_date"];
class iE {
  constructor(l) {
    this.host = l;
  }
  async list(l = {}, u) {
    var f;
    const s = new URLSearchParams({ limit: "50" });
    l.after && s.set("after", l.after), (f = l.search) != null && f.trim() && s.set("search", l.search.trim()), l.status && s.set("status", l.status);
    const c = await this.host.request({
      audience: Ht,
      path: `${fu}?${s.toString()}`,
      init: { method: "GET", headers: { Accept: "application/json" }, signal: u }
    });
    return lE(await Qt(c, 512 * 1024));
  }
  async get(l, u) {
    const s = await this.host.request({
      audience: Ht,
      path: iu(l),
      init: { method: "GET", headers: { Accept: "application/json" }, signal: u }
    });
    return Tu(await Qt(s, 64 * 1024));
  }
  async invite(l) {
    const u = await this.host.request({
      audience: Ht,
      path: `${fu}/invitations`,
      init: { method: "POST", headers: Gv(), body: JSON.stringify(qv(l)) }
    });
    return oE(await Qt(u, 96 * 1024));
  }
  async create(l) {
    const u = await this.host.request({
      audience: Ht,
      path: fu,
      init: { method: "POST", headers: Gv(), body: JSON.stringify(qv(l)) }
    });
    return rE(await Qt(u, 96 * 1024));
  }
  async resendInvitation(l) {
    const u = await this.host.request({
      audience: Ht,
      path: `${iu(l)}/invitation`,
      init: { method: "POST", headers: Iv() }
    }), s = await Qt(u, 16 * 1024);
    return (!Ga(s) || !xr(s, ["status", "expires_at"]) || s.status !== "sent") && Pe(), { status: "sent", expiresAtMillis: vu(s.expires_at) };
  }
  async disableImpact(l) {
    const u = await this.host.request({
      audience: Ht,
      path: `${iu(l)}/disable-impact`,
      init: { method: "GET", headers: { Accept: "application/json" } }
    }), s = await Qt(u, 128 * 1024);
    return (!Ga(s) || !xr(s, ["user_id", "profile_bindings", "active_entitlement_role_ids", "sessions_will_be_revoked", "business_facts_preserved"]) || s.user_id !== l || !fE(s.profile_bindings, 1e3) || !gE(s.active_entitlement_role_ids, 1e3) || typeof s.sessions_will_be_revoked != "boolean" || typeof s.business_facts_preserved != "boolean") && Pe(), {
      userId: l,
      profileBindingCount: s.profile_bindings.length,
      activeRoleCount: s.active_entitlement_role_ids.length,
      sessionsWillBeRevoked: s.sessions_will_be_revoked,
      businessFactsPreserved: s.business_facts_preserved
    };
  }
  async setStatus(l, u) {
    const s = await this.host.request({
      audience: Ht,
      path: `${iu(l)}/${u === "active" ? "enable" : "disable"}`,
      init: { method: "POST", headers: Iv() }
    });
    await Q1(s);
  }
}
function iu(a) {
  if (!E0.test(a)) throw new Le(400, "invalid_request");
  return `${fu}/${encodeURIComponent(a)}`;
}
function qv(a) {
  var l;
  return {
    user_id: `user_${crypto.randomUUID().replaceAll("-", "")}`,
    name: a.name.trim(),
    email: a.email.trim().toLocaleLowerCase("en-US"),
    account_type: "human",
    locale: a.locale,
    org_id: a.organizationId,
    ...(l = a.workerNumber) != null && l.trim() ? { worker_no: a.workerNumber.trim() } : {},
    worker_type: a.workerType,
    status: "active"
  };
}
function Gv() {
  return new Headers({
    Accept: "application/json",
    "Content-Type": "application/json",
    "Idempotency-Key": `praxis-identity_member_${crypto.randomUUID()}`
  });
}
function Iv() {
  return new Headers({ Accept: "application/json", "Idempotency-Key": `praxis-identity_member_action_${crypto.randomUUID()}` });
}
function lE(a) {
  return (!Ga(a) || !(xr(a, ["items", "page_size", "total", "has_next"]) || xr(a, ["items", "page_size", "total", "has_next", "next_id"])) || !Array.isArray(a.items) || a.items.length > 100 || !dE(a.page_size, 1, 100) || !cE(a.total) || a.total < a.items.length || typeof a.has_next != "boolean") && Pe(), (a.has_next && !_r(a.next_id) || !a.has_next && a.next_id !== void 0) && Pe(), {
    items: a.items.map(Tu),
    total: a.total,
    hasNext: a.has_next,
    ...typeof a.next_id == "string" ? { nextCursor: a.next_id } : {}
  };
}
function Tu(a) {
  return (!Ga(a) || !Vv.every((l) => Object.prototype.hasOwnProperty.call(a, l)) || !Object.keys(a).every((l) => Vv.includes(l) || aE.includes(l)) || !kv(a.id) || !_r(a.user_id) || !dl(a.name, 1, 256) || !sE(a.email) || a.account_type !== "human" || !dl(a.reporting_path, 1, 2048) || a.status !== "active" && a.status !== "disabled" || !kv(a.version)) && Pe(), uE(a), {
    databaseId: a.id,
    userId: a.user_id,
    name: a.name,
    email: a.email,
    ...typeof a.locale == "string" ? { locale: a.locale } : {},
    ...typeof a.org_id == "string" ? { organizationId: a.org_id } : {},
    ...typeof a.manager_user_id == "string" ? { managerUserId: a.manager_user_id } : {},
    reportingPath: a.reporting_path,
    ...typeof a.worker_no == "string" ? { workerNumber: a.worker_no } : {},
    ...typeof a.worker_type == "string" ? { workerType: a.worker_type } : {},
    ...typeof a.work_status == "string" ? { workStatus: a.work_status } : {},
    status: a.status,
    version: a.version,
    createdAtMillis: vu(a.created_at),
    updatedAtMillis: vu(a.updated_at)
  };
}
function rE(a) {
  (!Ga(a) || !Object.prototype.hasOwnProperty.call(a, "initial_password") || !Object.prototype.hasOwnProperty.call(a, "must_change_password") || typeof a.initial_password != "string" || a.initial_password.length < 1 || a.initial_password.length > 1024 || a.initial_password.includes("\0") || a.must_change_password !== !0) && Pe();
  const l = z0(a, ["initial_password", "must_change_password"]);
  return { member: Tu(l), initialPassword: a.initial_password, mustChangePassword: !0 };
}
function oE(a) {
  (!Ga(a) || !Object.prototype.hasOwnProperty.call(a, "invitation")) && Pe();
  const l = Object.prototype.hasOwnProperty.call(a, "delivery_error"), u = z0(a, ["invitation", ...l ? ["delivery_error"] : []]);
  (!Ga(a.invitation) || !xr(a.invitation, ["status", "expires_at"]) || a.invitation.status !== "sent" && a.invitation.status !== "failed" || l && !_r(a.delivery_error)) && Pe();
  const s = a.invitation.expires_at === "" ? void 0 : vu(a.invitation.expires_at);
  return a.invitation.status === "sent" && s === void 0 && Pe(), {
    member: Tu(u),
    deliveryStatus: a.invitation.status,
    ...s === void 0 ? {} : { expiresAtMillis: s },
    ...typeof a.delivery_error == "string" ? { deliveryError: a.delivery_error } : {}
  };
}
function uE(a) {
  for (const l of ["given_name", "middle_name", "family_name", "name_prefix", "name_suffix", "native_name"])
    a[l] !== void 0 && !dl(a[l], 1, 256) && Pe();
  a.name_locale !== void 0 && (typeof a.name_locale != "string" || !Bv.test(a.name_locale)) && Pe(), a.phone !== void 0 && !dl(a.phone, 1, 64) && Pe(), a.locale !== void 0 && (typeof a.locale != "string" || !Bv.test(a.locale)) && Pe(), a.timezone !== void 0 && !dl(a.timezone, 1, 128) && Pe();
  for (const l of ["org_id", "support_org_id", "manager_user_id"])
    a[l] !== void 0 && !_r(a[l]) && Pe();
  a.worker_no !== void 0 && !dl(a.worker_no, 1, 128) && Pe(), a.worker_type !== void 0 && !C0.includes(a.worker_type) && Pe(), a.work_status !== void 0 && !["pending", "active", "suspended", "terminated"].includes(String(a.work_status)) && Pe();
  for (const l of ["start_date", "end_date"])
    a[l] !== void 0 && (typeof a[l] != "string" || !/^\d{4}-\d{2}-\d{2}$/.test(a[l])) && Pe();
}
function z0(a, l) {
  return Object.fromEntries(Object.entries(a).filter(([u]) => !l.includes(u)));
}
function vu(a) {
  (typeof a != "string" || a.length < 1 || a.length > 64) && Pe();
  const l = Date.parse(a);
  return Number.isFinite(l) || Pe(), l;
}
function sE(a) {
  return typeof a == "string" && a.length >= 3 && a.length <= 320 && /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(a);
}
function _r(a) {
  return typeof a == "string" && E0.test(a);
}
function dl(a, l, u) {
  return typeof a == "string" && a.length >= l && a.length <= u && !/[\u0000\r\n<>]/.test(a);
}
function kv(a) {
  return typeof a == "number" && Number.isSafeInteger(a) && a > 0;
}
function cE(a) {
  return typeof a == "number" && Number.isSafeInteger(a) && a >= 0;
}
function dE(a, l, u) {
  return typeof a == "number" && Number.isSafeInteger(a) && a >= l && a <= u;
}
function fE(a, l) {
  return Array.isArray(a) && a.length <= l && a.every(Ga);
}
function gE(a, l) {
  return Array.isArray(a) && a.length <= l && a.every(_r);
}
function xr(a, l) {
  return Object.keys(a).length === l.length && l.every((s) => Object.prototype.hasOwnProperty.call(a, s));
}
function Ga(a) {
  return typeof a == "object" && a !== null && !Array.isArray(a);
}
function Pe() {
  throw new Le(502, "invalid_response");
}
const vr = {
  read: "identity.organization_units.list",
  get: "identity.organization_units.get",
  create: "identity.organization_units.create",
  update: "identity.organization_units.update"
}, w0 = [
  "company",
  "division",
  "department",
  "team",
  "region",
  "store",
  "warehouse"
], Rd = "/praxis/management/organization-units/", pE = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/, T0 = /^(?:empty|[a-f0-9]{64})$/;
class R0 {
  constructor(l) {
    this.host = l;
  }
  async list(l) {
    const u = await this.host.request({
      audience: Ht,
      path: Rd,
      init: { method: "GET", headers: { Accept: "application/json" }, signal: l }
    }), s = await Qt(u, 512 * 1024);
    return (!Array.isArray(s) || s.length > 2e3) && Va(), s.map(Fv);
  }
  async create(l) {
    const u = `orgunit_${crypto.randomUUID().replaceAll("-", "")}`, s = Kv("organization-unit-create", "empty"), c = await this.host.request({
      audience: Ht,
      path: Rd,
      init: {
        method: "POST",
        headers: s.headers,
        body: JSON.stringify(hE(u, l, "active"))
      }
    });
    return Yv(c, await Qt(c, 64 * 1024), u), u;
  }
  async update(l, u) {
    var S;
    const s = `${Rd}${encodeURIComponent(l.organizationUnitId)}`, c = await this.host.request({
      audience: Ht,
      path: s,
      init: { method: "GET", headers: { Accept: "application/json" } }
    }), f = Fv(await Qt(c, 64 * 1024));
    if (f.organizationUnitId !== l.organizationUnitId && Va(), !mE(l, f)) throw new Le(409, "resource_conflict");
    const p = ((S = c.headers.get("X-Resource-Hash")) == null ? void 0 : S.trim()) ?? "";
    (!T0.test(p) || p === "empty") && Va();
    const h = Kv("organization-unit-update", p), y = await this.host.request({
      audience: Ht,
      path: s,
      init: {
        method: "PATCH",
        headers: h.headers,
        body: JSON.stringify({
          id: f.databaseId,
          organization_unit_id: f.organizationUnitId,
          code: u.code,
          name: u.name,
          node_type: u.nodeType,
          ...u.parentId ? { parent_id: u.parentId } : {},
          path: f.path,
          ancestor_ids: f.ancestorIds,
          depth: f.depth,
          sort_order: u.sortOrder,
          status: u.status ?? f.status
        })
      }
    });
    return Yv(y, await Qt(y, 64 * 1024), l.organizationUnitId), l.organizationUnitId;
  }
}
function mE(a, l) {
  return a.databaseId === l.databaseId && a.organizationUnitId === l.organizationUnitId && a.code === l.code && a.name === l.name && a.nodeType === l.nodeType && a.parentId === l.parentId && a.path === l.path && a.depth === l.depth && a.sortOrder === l.sortOrder && a.status === l.status && a.ancestorIds.length === l.ancestorIds.length && a.ancestorIds.every((u, s) => u === l.ancestorIds[s]);
}
function Kv(a, l) {
  const u = `praxis-identity_${a}_${crypto.randomUUID()}`;
  return {
    headers: new Headers({
      Accept: "application/json",
      "Content-Type": "application/json",
      "Builder-Task-ID": `${a}.${u}`,
      "Idempotency-Key": u,
      "Expected-Schema-Hash": l
    })
  };
}
function hE(a, l, u) {
  return {
    organization_unit_id: a,
    code: l.code,
    name: l.name,
    node_type: l.nodeType,
    ...l.parentId ? { parent_id: l.parentId } : {},
    ancestor_ids: [],
    depth: 0,
    sort_order: l.sortOrder,
    status: u
  };
}
function Yv(a, l, u) {
  var c;
  const s = ((c = a.headers.get("X-Resource-Hash")) == null ? void 0 : c.trim()) ?? "";
  if ((!T0.test(s) || s === "empty") && Va(), gu(l) && O0(l, ["resource", "resource_hash"])) {
    (l.resource_hash !== s || !gu(l.resource) || l.resource.organization_unit_id !== u) && Va();
    return;
  }
  (!gu(l) || l.organization_unit_id !== u) && Va();
}
function Fv(a) {
  gu(a) || Va();
  const l = Object.prototype.hasOwnProperty.call(a, "parent_id"), u = ["id", "organization_unit_id", "code", "name", "node_type", ...l ? ["parent_id"] : [], "path", "ancestor_ids", "depth", "sort_order", "status"];
  return (!O0(a, u) || !Xv(a.id) || !Od(a.organization_unit_id) || !Dd(a.code, 1, 128) || !Dd(a.name, 1, 256) || !w0.includes(a.node_type) || l && a.parent_id !== null && !Od(a.parent_id) || !Dd(a.path, 1, 2048) || !Array.isArray(a.ancestor_ids) || a.ancestor_ids.length > 64 || !a.ancestor_ids.every(Od) || !Xv(a.depth) || a.depth > 64 || !vE(a.sort_order, -1e6, 1e6) || a.status !== "active" && a.status !== "disabled") && Va(), {
    databaseId: a.id,
    organizationUnitId: a.organization_unit_id,
    code: a.code,
    name: a.name,
    nodeType: a.node_type,
    ...typeof a.parent_id == "string" ? { parentId: a.parent_id } : {},
    path: a.path,
    ancestorIds: [...a.ancestor_ids],
    depth: a.depth,
    sortOrder: a.sort_order,
    status: a.status
  };
}
function Od(a) {
  return typeof a == "string" && pE.test(a);
}
function Dd(a, l, u) {
  return typeof a == "string" && a.length >= l && a.length <= u && !/[\u0000\r\n<>]/.test(a);
}
function Xv(a) {
  return typeof a == "number" && Number.isSafeInteger(a) && a >= 0;
}
function vE(a, l, u) {
  return typeof a == "number" && Number.isSafeInteger(a) && a >= l && a <= u;
}
function O0(a, l) {
  return Object.keys(a).length === l.length && l.every((s) => Object.prototype.hasOwnProperty.call(a, s));
}
function gu(a) {
  return typeof a == "object" && a !== null && !Array.isArray(a);
}
function Va() {
  throw new Le(502, "invalid_response");
}
function yE({ host: a }) {
  const l = b.useMemo(() => Af(a.locale), [a.locale]), u = b.useMemo(() => new iE(a), [a]), s = b.useMemo(() => new R0(a), [a]), c = a.hasCapability(fi.search), f = a.hasCapability(vr.read), p = a.hasCapability(fi.invite) && f, h = a.hasCapability(fi.create) && f, y = a.hasCapability(fi.resendInvitation), S = a.hasCapability(fi.disable) && a.hasCapability(fi.disableImpact), _ = a.hasCapability(fi.enable), [v, C] = b.useState("loading"), [D, U] = b.useState(), [O, L] = b.useState(), [N, Y] = b.useState({ items: [], total: 0, hasNext: !1 }), [k, W] = b.useState([]), [j, K] = b.useState(!1), [G, X] = b.useState(""), [oe, pe] = b.useState(""), [ye, ce] = b.useState("all"), [Ke, Ye] = b.useState(), [De, Q] = b.useState([]), [I, $] = b.useState(0), [ue, me] = b.useState(), [$e, Fe] = b.useState(), [Zt, z] = b.useState(), [q, ne] = b.useState(), [ae, xe] = b.useState(), [_e, we] = b.useState(!1), [ee, re] = b.useState(), dt = b.useRef(0);
  b.useEffect(() => {
    const F = ++dt.current, Ce = new AbortController();
    return U(void 0), c ? (C("loading"), u.list({ after: Ke, search: oe, ...ye === "all" ? {} : { status: ye } }, Ce.signal).then((ft) => {
      dt.current !== F || Ce.signal.aborted || (Y(ft), C("ready"));
    }).catch((ft) => {
      if (dt.current !== F || Ce.signal.aborted) return;
      const ra = ft instanceof Le ? ft : new Le(0, "network_error");
      U(ra), C(ra.status === 403 ? "denied" : "error");
    }), () => Ce.abort()) : (Y({ items: [], total: 0, hasNext: !1 }), C("denied"), () => Ce.abort());
  }, [u, Ke, c, I, oe, ye]), b.useEffect(() => {
    if (!f) {
      W([]);
      return;
    }
    const F = new AbortController();
    return s.list(F.signal).then((Ce) => {
      W(Ce.filter((ft) => ft.status === "active").sort((ft, ra) => ft.path.localeCompare(ra.path))), K(!1);
    }).catch(() => {
      F.signal.aborted || K(!0);
    }), () => F.abort();
  }, [f, s]);
  const sn = b.useMemo(() => new Map(k.map((F) => [F.organizationUnitId, F.name])), [k]), Ut = (F) => me(F), Rt = b.useMemo(() => [
    {
      accessorKey: "name",
      header: l.text("member"),
      cell: ({ row: F }) => /* @__PURE__ */ g.jsxs("span", { className: "pi-member-name", children: [
        /* @__PURE__ */ g.jsx("i", { "aria-hidden": "true", children: /* @__PURE__ */ g.jsx(mu, { size: 15 }) }),
        /* @__PURE__ */ g.jsxs("span", { children: [
          /* @__PURE__ */ g.jsx("strong", { children: F.original.name }),
          /* @__PURE__ */ g.jsx("small", { children: F.original.email })
        ] })
      ] })
    },
    { id: "organization", header: l.text("memberOrganization"), cell: ({ row: F }) => /* @__PURE__ */ g.jsx("span", { children: F.original.organizationId ? sn.get(F.original.organizationId) ?? F.original.organizationId : l.text("notAssigned") }) },
    { id: "worker", header: l.text("memberWorkerType"), cell: ({ row: F }) => l.text(Nf(F.original.workerType)) },
    { id: "status", header: l.text("status"), cell: ({ row: F }) => /* @__PURE__ */ g.jsx(Pd, { status: F.original.status, i18n: l }) },
    { accessorKey: "updatedAtMillis", header: l.text("updated"), cell: ({ getValue: F }) => /* @__PURE__ */ g.jsx("span", { className: "pi-date", children: l.date(Number(F())) }) },
    {
      id: "actions",
      header: () => /* @__PURE__ */ g.jsx("span", { className: "pi-sr-only", children: l.text("actions") }),
      cell: ({ row: F }) => /* @__PURE__ */ g.jsx(be, { variant: "ghost", className: "pi-row-action", "aria-label": `${l.text("memberDetails")}: ${F.original.name}`, onClick: (Ce) => {
        Ce.stopPropagation(), Ut(F.original);
      }, children: /* @__PURE__ */ g.jsx(cf, { "aria-hidden": "true", size: 18 }) })
    }
  ], [l, sn]), Z = uf({ data: N.items, columns: Rt, getCoreRowModel: of() }), ie = () => {
    Ye(void 0), Q([]), $((F) => F + 1);
  }, Je = (F) => {
    F.preventDefault(), pe(G.trim()), Ye(void 0), Q([]);
  }, Pt = async (F) => {
    if (L(void 0), $e === "invite") {
      const Ce = await u.invite(F);
      Fe(void 0), me(Ce.member), re(Ce.deliveryStatus === "sent" && Ce.expiresAtMillis ? l.text("memberInvitationSent", { date: l.date(Ce.expiresAtMillis) }) : l.text("memberInvitationFailed", { code: Ce.deliveryError ?? "delivery_failed" }));
    } else {
      const Ce = await u.create(F);
      Fe(void 0), me(void 0), z({ member: Ce.member, password: Ce.initialPassword });
    }
    ie();
  }, bn = async (F) => {
    const Ce = F.status === "active" ? "disabled" : "active";
    if (L(void 0), Ce === "active") {
      ne({ member: F, next: Ce });
      return;
    }
    we(!0);
    try {
      const ft = await u.disableImpact(F.userId);
      ne({ member: F, next: Ce, impact: ft });
    } catch (ft) {
      L(pu(ft));
    } finally {
      we(!1);
    }
  }, hi = async () => {
    if (q)
      try {
        await u.setStatus(q.member.userId, q.next), re(l.text(q.next === "active" ? "memberEnabled" : "memberDisabled")), ne(void 0), me(void 0), ie();
      } catch (F) {
        L(pu(F)), ne(void 0);
      }
  }, vi = async () => {
    if (ae)
      try {
        const F = await u.resendInvitation(ae.userId);
        re(l.text("memberInvitationSent", { date: l.date(F.expiresAtMillis) })), xe(void 0);
      } catch (F) {
        L(pu(F)), xe(void 0);
      }
  };
  return /* @__PURE__ */ g.jsxs("main", { className: "pi-page", lang: l.locale, children: [
    /* @__PURE__ */ g.jsxs("header", { className: "pi-page-header", children: [
      /* @__PURE__ */ g.jsxs("div", { children: [
        /* @__PURE__ */ g.jsx("p", { className: "pi-eyebrow", children: "Praxis Identity" }),
        /* @__PURE__ */ g.jsx("h1", { children: l.text("membersTitle") }),
        /* @__PURE__ */ g.jsx("p", { className: "pi-page-description", children: l.text("membersDescription") })
      ] }),
      /* @__PURE__ */ g.jsxs("div", { className: "pi-heading-actions", children: [
        /* @__PURE__ */ g.jsxs(be, { disabled: !h || j || k.length === 0, onClick: () => Fe("direct"), title: h ? void 0 : l.text("permissionDeniedAction"), children: [
          /* @__PURE__ */ g.jsx(gy, { "aria-hidden": "true", size: 17 }),
          l.text("createMemberDirectly")
        ] }),
        /* @__PURE__ */ g.jsxs(be, { variant: "primary", disabled: !p || j || k.length === 0, onClick: () => Fe("invite"), title: p ? void 0 : l.text("permissionDeniedAction"), children: [
          /* @__PURE__ */ g.jsx(df, { "aria-hidden": "true", size: 17 }),
          l.text("inviteMember")
        ] })
      ] })
    ] }),
    /* @__PURE__ */ g.jsxs("section", { className: "pi-authority", "aria-labelledby": "pi-member-authority-title", children: [
      /* @__PURE__ */ g.jsx(pf, { "aria-hidden": "true", size: 19 }),
      /* @__PURE__ */ g.jsxs("div", { children: [
        /* @__PURE__ */ g.jsx("h2", { id: "pi-member-authority-title", children: l.text("memberAuthorityTitle") }),
        /* @__PURE__ */ g.jsx("p", { children: l.text("memberAuthorityBody") })
      ] }),
      /* @__PURE__ */ g.jsxs("span", { className: "pi-read-only", children: [
        /* @__PURE__ */ g.jsx(mu, { "aria-hidden": "true", size: 14 }),
        l.text("humanAccountsOnly")
      ] })
    ] }),
    ee ? /* @__PURE__ */ g.jsxs("div", { className: "pi-notice pi-notice--success", role: "status", children: [
      /* @__PURE__ */ g.jsx(sf, { "aria-hidden": "true", size: 18 }),
      /* @__PURE__ */ g.jsx("span", { children: ee }),
      /* @__PURE__ */ g.jsx("button", { onClick: () => re(void 0), "aria-label": l.text("close"), children: "×" })
    ] }) : null,
    O ? /* @__PURE__ */ g.jsxs("div", { className: "pi-inline-error pi-page-error", role: "alert", children: [
      /* @__PURE__ */ g.jsx(Wn, { "aria-hidden": "true", size: 17 }),
      Jd(O, l)
    ] }) : null,
    j ? /* @__PURE__ */ g.jsxs("div", { className: "pi-inline-error pi-page-error", role: "alert", children: [
      /* @__PURE__ */ g.jsx(Wn, { "aria-hidden": "true", size: 17 }),
      l.text("memberOrganizationsUnavailable")
    ] }) : null,
    /* @__PURE__ */ g.jsxs("section", { className: "pi-workspace", "aria-label": l.text("membersTitle"), children: [
      /* @__PURE__ */ g.jsxs("div", { className: "pi-toolbar", children: [
        /* @__PURE__ */ g.jsxs("form", { className: "pi-search", onSubmit: Je, children: [
          /* @__PURE__ */ g.jsx("span", { className: "pi-sr-only", children: l.text("memberSearchLabel") }),
          /* @__PURE__ */ g.jsx(gf, { "aria-hidden": "true", size: 16 }),
          /* @__PURE__ */ g.jsx("input", { value: G, maxLength: 256, onChange: (F) => X(F.target.value), placeholder: l.text("memberSearchPlaceholder"), "aria-label": l.text("memberSearchLabel") })
        ] }),
        /* @__PURE__ */ g.jsxs("label", { className: "pi-filter", children: [
          /* @__PURE__ */ g.jsx("span", { children: l.text("memberStatusFilter") }),
          /* @__PURE__ */ g.jsxs(Jn, { value: ye, onChange: (F) => {
            ce(F.target.value), Ye(void 0), Q([]);
          }, children: [
            /* @__PURE__ */ g.jsx("option", { value: "all", children: l.text("allMemberStatuses") }),
            /* @__PURE__ */ g.jsx("option", { value: "active", children: l.text("active") }),
            /* @__PURE__ */ g.jsx("option", { value: "disabled", children: l.text("memberDisabledStatus") })
          ] })
        ] }),
        /* @__PURE__ */ g.jsx("span", { className: "pi-current-page", children: l.text("memberCount", { visible: N.items.length, total: N.total }) }),
        /* @__PURE__ */ g.jsxs(be, { variant: "ghost", onClick: () => $((F) => F + 1), disabled: v === "loading", children: [
          /* @__PURE__ */ g.jsx(ff, { "aria-hidden": "true", size: 16 }),
          l.text("refresh")
        ] })
      ] }),
      /* @__PURE__ */ g.jsxs("div", { className: "pi-table-region", "aria-live": "polite", "aria-busy": v === "loading", children: [
        v === "loading" ? /* @__PURE__ */ g.jsx(lu, { kind: "loading", title: l.text("membersLoading") }) : null,
        v === "denied" ? /* @__PURE__ */ g.jsx(lu, { kind: "error", title: l.text("membersForbidden") }) : null,
        v === "error" ? /* @__PURE__ */ g.jsx(lu, { kind: "error", title: Jd(D, l), action: /* @__PURE__ */ g.jsx(be, { onClick: () => $((F) => F + 1), children: l.text("retry") }) }) : null,
        v === "ready" && N.items.length === 0 ? /* @__PURE__ */ g.jsx(lu, { kind: "empty", title: oe || ye !== "all" ? l.text("memberNoMatchesTitle") : l.text("memberEmptyTitle"), body: oe || ye !== "all" ? l.text("memberNoMatchesBody") : l.text("memberEmptyBody"), action: !oe && ye === "all" && p ? /* @__PURE__ */ g.jsx(be, { variant: "primary", onClick: () => Fe("invite"), children: l.text("inviteMember") }) : void 0 }) : null,
        v === "ready" && N.items.length > 0 ? /* @__PURE__ */ g.jsxs(g.Fragment, { children: [
          /* @__PURE__ */ g.jsxs("table", { className: "pi-table", children: [
            /* @__PURE__ */ g.jsx("thead", { children: Z.getHeaderGroups().map((F) => /* @__PURE__ */ g.jsx("tr", { children: F.headers.map((Ce) => /* @__PURE__ */ g.jsx("th", { children: Ce.isPlaceholder ? null : gl(Ce.column.columnDef.header, Ce.getContext()) }, Ce.id)) }, F.id)) }),
            /* @__PURE__ */ g.jsx("tbody", { children: Z.getRowModel().rows.map((F) => /* @__PURE__ */ g.jsx("tr", { tabIndex: 0, onClick: () => Ut(F.original), onKeyDown: (Ce) => {
              Ce.key === "Enter" && Ut(F.original);
            }, children: F.getVisibleCells().map((Ce) => /* @__PURE__ */ g.jsx("td", { children: gl(Ce.column.columnDef.cell, Ce.getContext()) }, Ce.id)) }, F.original.userId)) })
          ] }),
          /* @__PURE__ */ g.jsx("div", { className: "pi-mobile-list", children: N.items.map((F) => /* @__PURE__ */ g.jsxs("button", { className: "pi-mobile-card", onClick: () => Ut(F), children: [
            /* @__PURE__ */ g.jsxs("span", { children: [
              /* @__PURE__ */ g.jsx("strong", { children: F.name }),
              /* @__PURE__ */ g.jsx(Pd, { status: F.status, i18n: l })
            ] }),
            /* @__PURE__ */ g.jsx("small", { children: F.email }),
            /* @__PURE__ */ g.jsx("small", { children: F.organizationId ? sn.get(F.organizationId) ?? F.organizationId : l.text("notAssigned") })
          ] }, F.userId)) })
        ] }) : null
      ] }),
      v === "ready" && (De.length > 0 || N.hasNext) ? /* @__PURE__ */ g.jsxs("div", { className: "pi-pagination", children: [
        /* @__PURE__ */ g.jsx("span", { children: l.text("pageNumber", { page: De.length + 1 }) }),
        /* @__PURE__ */ g.jsxs("div", { children: [
          /* @__PURE__ */ g.jsxs(be, { disabled: De.length === 0, onClick: () => {
            const F = [...De];
            Ye(F.pop()), Q(F);
          }, children: [
            /* @__PURE__ */ g.jsx(dy, { "aria-hidden": "true", size: 16 }),
            l.text("previousPage")
          ] }),
          /* @__PURE__ */ g.jsxs(be, { disabled: !N.hasNext || !N.nextCursor, onClick: () => {
            Q((F) => [...F, Ke]), Ye(N.nextCursor);
          }, children: [
            l.text("nextPage"),
            /* @__PURE__ */ g.jsx(fy, { "aria-hidden": "true", size: 16 })
          ] })
        ] })
      ] }) : null
    ] }),
    /* @__PURE__ */ g.jsx(
      xE,
      {
        member: ue,
        organizationName: ue != null && ue.organizationId ? sn.get(ue.organizationId) : void 0,
        i18n: l,
        canResend: y,
        canChangeStatus: (ue == null ? void 0 : ue.status) === "active" ? S : _,
        actionBusy: _e,
        onClose: () => me(void 0),
        onResend: (F) => xe(F),
        onStatus: (F) => void bn(F)
      }
    ),
    /* @__PURE__ */ g.jsx(bE, { mode: $e, organizations: k, i18n: l, onClose: () => Fe(void 0), onSave: Pt }),
    /* @__PURE__ */ g.jsx(SE, { value: q, i18n: l, onClose: () => ne(void 0), onConfirm: () => void hi() }),
    /* @__PURE__ */ g.jsx(_E, { member: ae, i18n: l, onClose: () => xe(void 0), onConfirm: () => void vi() }),
    /* @__PURE__ */ g.jsx(CE, { value: Zt, i18n: l, onClose: () => z(void 0) })
  ] });
}
function bE({ mode: a, organizations: l, i18n: u, onClose: s, onSave: c }) {
  const [f, p] = b.useState(() => Qv(u)), [h, y] = b.useState({}), [S, _] = b.useState(), [v, C] = b.useState(!1);
  b.useEffect(() => {
    a && (p(Qv(u)), y({}), _(void 0), C(!1));
  }, [u, a]);
  const D = (O, L) => p((N) => ({ ...N, [O]: L })), U = async (O) => {
    var N;
    O.preventDefault();
    const L = EE(f, u);
    if (y(L), !(Object.keys(L).length > 0)) {
      C(!0), _(void 0);
      try {
        await c({ ...f, name: f.name.trim(), email: f.email.trim(), workerNumber: ((N = f.workerNumber) == null ? void 0 : N.trim()) || void 0 });
      } catch (Y) {
        _(pu(Y)), C(!1);
      }
    }
  };
  return /* @__PURE__ */ g.jsx(pi, { open: !!a, onOpenChange: (O) => {
    !O && !v && s();
  }, children: a ? /* @__PURE__ */ g.jsx(mi, { title: u.text(a === "invite" ? "inviteMemberTitle" : "createMemberTitle"), description: u.text(a === "invite" ? "inviteMemberDescription" : "createMemberDescription"), closeLabel: u.text("close"), children: /* @__PURE__ */ g.jsxs("form", { className: "pi-form", onSubmit: U, children: [
    a === "direct" ? /* @__PURE__ */ g.jsxs("div", { className: "pi-sensitive-note", children: [
      /* @__PURE__ */ g.jsx(bu, { "aria-hidden": "true", size: 18 }),
      /* @__PURE__ */ g.jsxs("span", { children: [
        /* @__PURE__ */ g.jsx("strong", { children: u.text("directCreateWarningTitle") }),
        /* @__PURE__ */ g.jsx("small", { children: u.text("directCreateWarningBody") })
      ] })
    ] }) : null,
    /* @__PURE__ */ g.jsxs("div", { className: "pi-form-grid", children: [
      /* @__PURE__ */ g.jsx(xt, { label: u.text("memberName"), help: u.text("memberNameHelp"), error: h.name, htmlFor: "pi-member-name", children: /* @__PURE__ */ g.jsx(Ba, { id: "pi-member-name", autoFocus: !0, value: f.name, maxLength: 256, onChange: (O) => D("name", O.target.value) }) }),
      /* @__PURE__ */ g.jsx(xt, { label: u.text("memberEmail"), help: u.text("memberEmailHelp"), error: h.email, htmlFor: "pi-member-email", children: /* @__PURE__ */ g.jsx(Ba, { id: "pi-member-email", type: "email", value: f.email, maxLength: 320, onChange: (O) => D("email", O.target.value) }) }),
      /* @__PURE__ */ g.jsx(xt, { label: u.text("memberOrganization"), help: u.text("memberOrganizationHelp"), error: h.organizationId, htmlFor: "pi-member-org", children: /* @__PURE__ */ g.jsxs(Jn, { id: "pi-member-org", value: f.organizationId, onChange: (O) => D("organizationId", O.target.value), children: [
        /* @__PURE__ */ g.jsx("option", { value: "", children: u.text("selectOrganization") }),
        l.map((O) => /* @__PURE__ */ g.jsxs("option", { value: O.organizationUnitId, children: [
          "—".repeat(Math.min(O.depth, 6)),
          " ",
          O.name,
          " · ",
          O.code
        ] }, O.organizationUnitId))
      ] }) }),
      /* @__PURE__ */ g.jsx(xt, { label: u.text("memberWorkerType"), help: u.text("memberWorkerTypeHelp"), htmlFor: "pi-member-worker-type", children: /* @__PURE__ */ g.jsx(Jn, { id: "pi-member-worker-type", value: f.workerType, onChange: (O) => D("workerType", O.target.value), children: C0.map((O) => /* @__PURE__ */ g.jsx("option", { value: O, children: u.text(Nf(O)) }, O)) }) }),
      /* @__PURE__ */ g.jsx(xt, { label: u.text("memberWorkerNumber"), help: u.text("memberWorkerNumberHelp"), error: h.workerNumber, htmlFor: "pi-member-worker-number", children: /* @__PURE__ */ g.jsx(Ba, { id: "pi-member-worker-number", value: f.workerNumber ?? "", maxLength: 128, onChange: (O) => D("workerNumber", O.target.value || void 0) }) }),
      /* @__PURE__ */ g.jsx(xt, { label: u.text("memberLocale"), help: u.text("memberLocaleHelp"), htmlFor: "pi-member-locale", children: /* @__PURE__ */ g.jsxs(Jn, { id: "pi-member-locale", value: f.locale, onChange: (O) => D("locale", O.target.value), children: [
        /* @__PURE__ */ g.jsx("option", { value: "en-US", children: "English" }),
        /* @__PURE__ */ g.jsx("option", { value: "zh-CN", children: "简体中文" }),
        /* @__PURE__ */ g.jsx("option", { value: "ja-JP", children: "日本語" })
      ] }) })
    ] }),
    S ? /* @__PURE__ */ g.jsxs("div", { className: "pi-inline-error", role: "alert", children: [
      /* @__PURE__ */ g.jsx(Wn, { "aria-hidden": "true", size: 17 }),
      Jd(S, u)
    ] }) : null,
    /* @__PURE__ */ g.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ g.jsx(be, { type: "button", onClick: s, disabled: v, children: u.text("cancel") }),
      /* @__PURE__ */ g.jsx(be, { type: "submit", variant: "primary", disabled: v, children: v ? u.text("savingMember") : u.text(a === "invite" ? "sendInvitation" : "createMemberDirectly") })
    ] })
  ] }) }) : null });
}
function xE({ member: a, organizationName: l, i18n: u, canResend: s, canChangeStatus: c, actionBusy: f, onClose: p, onResend: h, onStatus: y }) {
  return /* @__PURE__ */ g.jsx(pi, { open: !!a, onOpenChange: (S) => {
    S || p();
  }, children: a ? /* @__PURE__ */ g.jsxs(mi, { kind: "drawer", title: a.name, description: a.email, closeLabel: u.text("close"), children: [
    /* @__PURE__ */ g.jsxs("div", { className: "pi-drawer-body", children: [
      /* @__PURE__ */ g.jsx(Pd, { status: a.status, i18n: u }),
      /* @__PURE__ */ g.jsx(Ha, { label: u.text("memberIdentifier"), value: a.userId, code: !0 }),
      /* @__PURE__ */ g.jsx(Ha, { label: u.text("memberOrganization"), value: l ?? a.organizationId ?? u.text("notAssigned") }),
      a.organizationId ? /* @__PURE__ */ g.jsx(Ha, { label: u.text("organizationIdentifier"), value: a.organizationId, code: !0 }) : null,
      /* @__PURE__ */ g.jsx(Ha, { label: u.text("memberWorkerType"), value: u.text(Nf(a.workerType)) }),
      /* @__PURE__ */ g.jsx(Ha, { label: u.text("memberWorkerNumber"), value: a.workerNumber ?? u.text("notAssigned"), code: !!a.workerNumber }),
      /* @__PURE__ */ g.jsx(Ha, { label: u.text("memberLocale"), value: a.locale ?? u.text("notAssigned") }),
      /* @__PURE__ */ g.jsx(Ha, { label: u.text("created"), value: u.date(a.createdAtMillis) }),
      /* @__PURE__ */ g.jsx(Ha, { label: u.text("updated"), value: u.date(a.updatedAtMillis) })
    ] }),
    s || c ? /* @__PURE__ */ g.jsxs("div", { className: "pi-drawer-actions", children: [
      s ? /* @__PURE__ */ g.jsxs(be, { onClick: () => h(a), children: [
        /* @__PURE__ */ g.jsx(df, { "aria-hidden": "true", size: 16 }),
        u.text("resendInvitation")
      ] }) : null,
      c ? /* @__PURE__ */ g.jsx(be, { variant: a.status === "active" ? "danger" : "primary", disabled: f, onClick: () => y(a), children: a.status === "active" ? u.text("disableMember") : u.text("enableMember") }) : null
    ] }) : null
  ] }) : null });
}
function SE({ value: a, i18n: l, onClose: u, onConfirm: s }) {
  const c = (a == null ? void 0 : a.next) === "disabled";
  return /* @__PURE__ */ g.jsx(Eu, { open: !!a, onOpenChange: (f) => {
    f || u();
  }, children: a ? /* @__PURE__ */ g.jsxs(wu, { title: l.text(c ? "disableMemberTitle" : "enableMemberTitle"), description: l.text(c ? "disableMemberDescription" : "enableMemberDescription"), children: [
    /* @__PURE__ */ g.jsxs("div", { className: "pi-impact-key", children: [
      /* @__PURE__ */ g.jsx(mu, { "aria-hidden": "true", size: 17 }),
      /* @__PURE__ */ g.jsx("strong", { children: a.member.name }),
      /* @__PURE__ */ g.jsx("code", { children: a.member.email }),
      a.impact ? /* @__PURE__ */ g.jsx("small", { children: l.text("disableMemberImpact", { sessions: a.impact.sessionsWillBeRevoked ? 1 : 0, roles: a.impact.activeRoleCount, profiles: a.impact.profileBindingCount }) }) : null
    ] }),
    /* @__PURE__ */ g.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ g.jsx(zu, { asChild: !0, children: /* @__PURE__ */ g.jsx(be, { children: l.text("cancel") }) }),
      /* @__PURE__ */ g.jsx(Mf, { asChild: !0, children: /* @__PURE__ */ g.jsx(be, { variant: c ? "danger" : "primary", onClick: s, children: l.text(c ? "disableMember" : "enableMember") }) })
    ] })
  ] }) : null });
}
function _E({ member: a, i18n: l, onClose: u, onConfirm: s }) {
  return /* @__PURE__ */ g.jsx(Eu, { open: !!a, onOpenChange: (c) => {
    c || u();
  }, children: a ? /* @__PURE__ */ g.jsxs(wu, { title: l.text("resendInvitationTitle"), description: l.text("resendInvitationDescription"), children: [
    /* @__PURE__ */ g.jsxs("div", { className: "pi-impact-key", children: [
      /* @__PURE__ */ g.jsx(df, { "aria-hidden": "true", size: 17 }),
      /* @__PURE__ */ g.jsx("strong", { children: a.name }),
      /* @__PURE__ */ g.jsx("code", { children: a.email }),
      /* @__PURE__ */ g.jsx("small", { children: l.text("resendInvitationImpact") })
    ] }),
    /* @__PURE__ */ g.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ g.jsx(zu, { asChild: !0, children: /* @__PURE__ */ g.jsx(be, { children: l.text("cancel") }) }),
      /* @__PURE__ */ g.jsx(Mf, { asChild: !0, children: /* @__PURE__ */ g.jsx(be, { variant: "primary", onClick: s, children: l.text("resendInvitation") }) })
    ] })
  ] }) : null });
}
function CE({ value: a, i18n: l, onClose: u }) {
  const [s, c] = b.useState(!1);
  b.useEffect(() => c(!1), [a]);
  const f = async () => {
    if (a)
      try {
        await navigator.clipboard.writeText(a.password), c(!0);
      } catch {
        c(!1);
      }
  };
  return /* @__PURE__ */ g.jsx(pi, { open: !!a, onOpenChange: (p) => {
    p || u();
  }, children: a ? /* @__PURE__ */ g.jsxs(mi, { title: l.text("initialPasswordTitle"), description: l.text("initialPasswordDescription"), closeLabel: l.text("close"), children: [
    /* @__PURE__ */ g.jsxs("div", { className: "pi-secret-once", children: [
      /* @__PURE__ */ g.jsxs("span", { children: [
        /* @__PURE__ */ g.jsx(bu, { "aria-hidden": "true", size: 18 }),
        l.text("shownOnce")
      ] }),
      /* @__PURE__ */ g.jsx("code", { children: a.password }),
      /* @__PURE__ */ g.jsxs(be, { type: "button", onClick: () => void f(), children: [
        /* @__PURE__ */ g.jsx(V1, { "aria-hidden": "true", size: 16 }),
        l.text(s ? "copied" : "copyPassword")
      ] }),
      /* @__PURE__ */ g.jsx("small", { children: l.text("initialPasswordMember", { name: a.member.name, email: a.member.email }) })
    ] }),
    /* @__PURE__ */ g.jsx("div", { className: "pi-dialog-actions", children: /* @__PURE__ */ g.jsx(be, { variant: "primary", onClick: u, children: l.text("passwordSavedClose") }) })
  ] }) : null });
}
function Ha({ label: a, value: l, code: u = !1 }) {
  return /* @__PURE__ */ g.jsxs("div", { className: "pi-definition", children: [
    /* @__PURE__ */ g.jsx("span", { className: "pi-definition-label", children: a }),
    u ? /* @__PURE__ */ g.jsx("code", { className: "pi-code", children: l }) : /* @__PURE__ */ g.jsx("span", { children: l })
  ] });
}
function Pd({ status: a, i18n: l }) {
  return /* @__PURE__ */ g.jsx(Df, { tone: a === "active" ? "success" : "neutral", children: l.text(a === "active" ? "active" : "memberDisabledStatus") });
}
function lu({ kind: a, title: l, body: u, action: s }) {
  return /* @__PURE__ */ g.jsxs("div", { className: `pi-state pi-state--${a}`, role: a === "error" ? "alert" : "status", children: [
    a === "loading" ? /* @__PURE__ */ g.jsx("span", { className: "pi-spinner" }) : a === "error" ? /* @__PURE__ */ g.jsx(Wn, { "aria-hidden": "true", size: 24 }) : /* @__PURE__ */ g.jsx(mu, { "aria-hidden": "true", size: 26 }),
    /* @__PURE__ */ g.jsx("strong", { children: l }),
    u ? /* @__PURE__ */ g.jsx("p", { children: u }) : null,
    s
  ] });
}
function Qv(a) {
  return { name: "", email: "", organizationId: "", workerType: "employee", locale: a.locale };
}
function EE(a, l) {
  const u = {};
  return $v(a.name, 1, 256) || (u.name = l.text("invalidMemberName")), (!/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(a.email.trim()) || a.email.length > 320) && (u.email = l.text("invalidMemberEmail")), a.organizationId || (u.organizationId = l.text("memberOrganizationRequired")), a.workerNumber && !$v(a.workerNumber, 1, 128) && (u.workerNumber = l.text("invalidWorkerNumber")), u;
}
function $v(a, l, u) {
  const s = a.trim();
  return s.length >= l && s.length <= u && !/[\u0000\r\n<>]/.test(s);
}
function Nf(a) {
  switch (a) {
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
function Jd(a, l) {
  return a ? a.status === 401 ? l.text("memberSessionExpired") : a.status === 403 ? l.text("membersForbidden") : a.status === 404 ? l.text("memberNotFound") : a.status === 409 || a.status === 412 ? l.text("memberConflict") : l.text("genericMemberError") : l.text("genericMemberError");
}
function pu(a) {
  return a instanceof Le ? a : new Le(0, "network_error");
}
function zE({ host: a }) {
  const l = b.useMemo(() => Af(a.locale), [a.locale]), u = b.useMemo(() => new R0(a), [a]), s = a.hasCapability(vr.read), c = a.hasCapability(vr.create), f = a.hasCapability(vr.get) && a.hasCapability(vr.update), [p, h] = b.useState("loading"), [y, S] = b.useState(), [_, v] = b.useState([]), [C, D] = b.useState(""), [U, O] = b.useState("all"), [L, N] = b.useState(), [Y, k] = b.useState(), [W, j] = b.useState(), [K, G] = b.useState(), X = b.useRef(0), oe = b.useRef(null), pe = b.useCallback(async () => {
    const I = ++X.current;
    if (h("loading"), S(void 0), !s) {
      v([]), h("denied");
      return;
    }
    try {
      const $ = await u.list();
      if (X.current !== I) return;
      const ue = $.sort(M0);
      return v(ue), h("ready"), ue;
    } catch ($) {
      if (X.current !== I) return;
      const ue = $ instanceof Le ? $ : new Le(0, "network_error");
      S(ue), h(ue.status === 403 ? "denied" : "error");
      return;
    }
  }, [u, s]);
  b.useEffect(() => (pe(), () => {
    X.current += 1;
  }), [pe]);
  const ye = b.useMemo(() => {
    const I = C.trim().toLocaleLowerCase(l.locale);
    return _.filter(($) => U !== "all" && $.status !== U ? !1 : I ? [$.name, $.code, $.nodeType, $.path].some((ue) => ue.toLocaleLowerCase(l.locale).includes(I)) : !0);
  }, [l.locale, _, C, U]), ce = b.useCallback((I) => N(I), []), Ke = b.useMemo(() => [
    {
      accessorKey: "name",
      header: l.text("organization"),
      cell: ({ row: I }) => /* @__PURE__ */ g.jsxs("span", { className: "pi-organization-name", style: { paddingInlineStart: `${Math.min(I.original.depth, 8) * 14}px` }, children: [
        /* @__PURE__ */ g.jsx("i", { "aria-hidden": "true" }),
        /* @__PURE__ */ g.jsxs("span", { children: [
          /* @__PURE__ */ g.jsx("strong", { children: I.original.name }),
          /* @__PURE__ */ g.jsx("small", { children: I.original.organizationUnitId })
        ] })
      ] })
    },
    { accessorKey: "code", header: l.text("organizationCode"), cell: ({ getValue: I }) => /* @__PURE__ */ g.jsx("code", { className: "pi-code", children: String(I()) }) },
    { accessorKey: "nodeType", header: l.text("organizationType") },
    { accessorKey: "path", header: l.text("organizationPath"), cell: ({ getValue: I }) => /* @__PURE__ */ g.jsx("code", { className: "pi-code pi-org-path", children: String(I()) }) },
    { id: "status", header: l.text("status"), cell: ({ row: I }) => /* @__PURE__ */ g.jsx(Wd, { status: I.original.status, i18n: l }) },
    {
      id: "actions",
      header: () => /* @__PURE__ */ g.jsx("span", { className: "pi-sr-only", children: l.text("actions") }),
      cell: ({ row: I }) => /* @__PURE__ */ g.jsx(be, { variant: "ghost", className: "pi-row-action", "aria-label": `${l.text("organizationDetails")}: ${I.original.name}`, onClick: ($) => {
        $.stopPropagation(), ce(I.original);
      }, children: /* @__PURE__ */ g.jsx(cf, { "aria-hidden": "true", size: 18 }) })
    }
  ], [l, ce]), Ye = uf({ data: ye, columns: Ke, getCoreRowModel: of() }), De = async (I) => {
    const $ = Y ? await u.update(Y, I) : await u.create(I);
    k(void 0), G(l.text("organizationSaved"));
    const ue = await pe();
    N(ue == null ? void 0 : ue.find((me) => me.organizationUnitId === $));
  }, Q = async () => {
    if (!W) return;
    const I = W.status === "active" ? "disabled" : "active";
    try {
      await u.update(W, D0(W, I)), j(void 0), N(void 0), G(l.text("organizationStatusUpdated")), await pe();
    } catch ($) {
      S($ instanceof Le ? $ : new Le(0, "network_error")), j(void 0);
    }
  };
  return /* @__PURE__ */ g.jsxs("main", { className: "pi-page", lang: l.locale, children: [
    /* @__PURE__ */ g.jsxs("header", { className: "pi-page-header", children: [
      /* @__PURE__ */ g.jsxs("div", { children: [
        /* @__PURE__ */ g.jsx("p", { className: "pi-eyebrow", children: "Praxis Identity" }),
        /* @__PURE__ */ g.jsx("h1", { children: l.text("organizationsTitle") }),
        /* @__PURE__ */ g.jsx("p", { className: "pi-page-description", children: l.text("organizationsDescription") })
      ] }),
      /* @__PURE__ */ g.jsxs(be, { ref: oe, variant: "primary", disabled: !c, onClick: () => k(null), title: c ? void 0 : l.text("permissionDeniedAction"), children: [
        /* @__PURE__ */ g.jsx(gy, { "aria-hidden": "true", size: 17 }),
        l.text("createOrganization")
      ] })
    ] }),
    /* @__PURE__ */ g.jsxs("section", { className: "pi-authority", "aria-labelledby": "pi-organization-authority-title", children: [
      /* @__PURE__ */ g.jsx(pf, { "aria-hidden": "true", size: 19 }),
      /* @__PURE__ */ g.jsxs("div", { children: [
        /* @__PURE__ */ g.jsx("h2", { id: "pi-organization-authority-title", children: l.text("organizationAuthorityTitle") }),
        /* @__PURE__ */ g.jsx("p", { children: l.text("organizationAuthorityBody") })
      ] }),
      /* @__PURE__ */ g.jsxs("span", { className: "pi-read-only", children: [
        /* @__PURE__ */ g.jsx(q1, { "aria-hidden": "true", size: 14 }),
        l.text("tenantScoped")
      ] })
    ] }),
    K ? /* @__PURE__ */ g.jsxs("div", { className: "pi-notice pi-notice--success", role: "status", children: [
      /* @__PURE__ */ g.jsx(sf, { "aria-hidden": "true", size: 18 }),
      /* @__PURE__ */ g.jsx("span", { children: K }),
      /* @__PURE__ */ g.jsx("button", { onClick: () => G(void 0), "aria-label": l.text("close"), children: "×" })
    ] }) : null,
    y && p === "ready" ? /* @__PURE__ */ g.jsxs("div", { className: "pi-inline-error", role: "alert", children: [
      /* @__PURE__ */ g.jsx(Wn, { "aria-hidden": "true", size: 17 }),
      ef(y, l)
    ] }) : null,
    /* @__PURE__ */ g.jsxs("section", { className: "pi-workspace", "aria-label": l.text("organizationsTitle"), children: [
      /* @__PURE__ */ g.jsxs("div", { className: "pi-toolbar", children: [
        /* @__PURE__ */ g.jsxs("label", { className: "pi-search", children: [
          /* @__PURE__ */ g.jsx("span", { className: "pi-sr-only", children: l.text("organizationSearchLabel") }),
          /* @__PURE__ */ g.jsx(gf, { "aria-hidden": "true", size: 16 }),
          /* @__PURE__ */ g.jsx("input", { value: C, onChange: (I) => D(I.target.value), placeholder: l.text("organizationSearchPlaceholder") })
        ] }),
        /* @__PURE__ */ g.jsxs("label", { className: "pi-filter", children: [
          /* @__PURE__ */ g.jsx("span", { children: l.text("organizationStatusFilter") }),
          /* @__PURE__ */ g.jsxs(Jn, { value: U, onChange: (I) => O(I.target.value), children: [
            /* @__PURE__ */ g.jsx("option", { value: "all", children: l.text("allOrganizationStatuses") }),
            /* @__PURE__ */ g.jsx("option", { value: "active", children: l.text("active") }),
            /* @__PURE__ */ g.jsx("option", { value: "disabled", children: l.text("organizationDisabled") })
          ] })
        ] }),
        /* @__PURE__ */ g.jsxs("span", { className: "pi-current-page", children: [
          ye.length,
          " / ",
          _.length
        ] }),
        /* @__PURE__ */ g.jsxs(be, { variant: "ghost", onClick: () => void pe(), disabled: p === "loading", children: [
          /* @__PURE__ */ g.jsx(ff, { "aria-hidden": "true", size: 16 }),
          l.text("refresh")
        ] })
      ] }),
      /* @__PURE__ */ g.jsxs("div", { className: "pi-table-region", "aria-live": "polite", "aria-busy": p === "loading", children: [
        p === "loading" ? /* @__PURE__ */ g.jsx(mr, { kind: "loading", title: l.text("organizationLoading") }) : null,
        p === "denied" ? /* @__PURE__ */ g.jsx(mr, { kind: "error", title: l.text("organizationForbidden") }) : null,
        p === "error" ? /* @__PURE__ */ g.jsx(mr, { kind: "error", title: ef(y, l), action: /* @__PURE__ */ g.jsx(be, { onClick: () => void pe(), children: l.text("retry") }) }) : null,
        p === "ready" && _.length === 0 ? /* @__PURE__ */ g.jsx(mr, { kind: "empty", title: l.text("organizationEmptyTitle"), body: l.text("organizationEmptyBody"), action: c ? /* @__PURE__ */ g.jsx(be, { variant: "primary", onClick: () => k(null), children: l.text("createOrganization") }) : void 0 }) : null,
        p === "ready" && _.length > 0 && ye.length === 0 ? /* @__PURE__ */ g.jsx(mr, { kind: "empty", title: l.text("organizationNoMatchesTitle"), body: l.text("organizationNoMatchesBody") }) : null,
        p === "ready" && ye.length > 0 ? /* @__PURE__ */ g.jsxs(g.Fragment, { children: [
          /* @__PURE__ */ g.jsxs("table", { className: "pi-table", children: [
            /* @__PURE__ */ g.jsx("thead", { children: Ye.getHeaderGroups().map((I) => /* @__PURE__ */ g.jsx("tr", { children: I.headers.map(($) => /* @__PURE__ */ g.jsx("th", { children: $.isPlaceholder ? null : gl($.column.columnDef.header, $.getContext()) }, $.id)) }, I.id)) }),
            /* @__PURE__ */ g.jsx("tbody", { children: Ye.getRowModel().rows.map((I) => /* @__PURE__ */ g.jsx("tr", { tabIndex: 0, onClick: () => ce(I.original), onKeyDown: ($) => {
              $.key === "Enter" && ce(I.original);
            }, children: I.getVisibleCells().map(($) => /* @__PURE__ */ g.jsx("td", { children: gl($.column.columnDef.cell, $.getContext()) }, $.id)) }, I.original.organizationUnitId)) })
          ] }),
          /* @__PURE__ */ g.jsx("div", { className: "pi-mobile-list", children: ye.map((I) => /* @__PURE__ */ g.jsxs("button", { className: "pi-mobile-card", onClick: () => ce(I), children: [
            /* @__PURE__ */ g.jsxs("span", { children: [
              /* @__PURE__ */ g.jsx("strong", { children: I.name }),
              /* @__PURE__ */ g.jsx(Wd, { status: I.status, i18n: l })
            ] }),
            /* @__PURE__ */ g.jsxs("small", { children: [
              I.code,
              " · ",
              I.nodeType
            ] }),
            /* @__PURE__ */ g.jsx("small", { className: "pi-code", children: I.path })
          ] }, I.organizationUnitId)) })
        ] }) : null
      ] })
    ] }),
    /* @__PURE__ */ g.jsx(
      TE,
      {
        item: L,
        i18n: l,
        mayUpdate: f,
        onClose: () => N(void 0),
        onEdit: (I) => {
          N(void 0), k(I);
        },
        onChangeStatus: (I) => j(I)
      }
    ),
    /* @__PURE__ */ g.jsx(wE, { open: Y !== void 0, record: Y ?? null, organizations: _, i18n: l, onOpenChange: (I) => {
      I || k(void 0);
    }, onSave: De }),
    /* @__PURE__ */ g.jsx(RE, { target: W, i18n: l, onClose: () => j(void 0), onConfirm: () => void Q() })
  ] });
}
function wE({ open: a, record: l, organizations: u, i18n: s, onOpenChange: c, onSave: f }) {
  const [p, h] = b.useState(Zv()), [y, S] = b.useState({}), [_, v] = b.useState(), [C, D] = b.useState(!1);
  b.useEffect(() => {
    a && (h(l ? D0(l) : Zv()), S({}), v(void 0), D(!1));
  }, [a, l]);
  const U = u.filter((N) => N.status === "active" && N.organizationUnitId !== (l == null ? void 0 : l.organizationUnitId) && !N.ancestorIds.includes((l == null ? void 0 : l.organizationUnitId) ?? "")), O = (N, Y) => h((k) => ({ ...k, [N]: Y })), L = async (N) => {
    N.preventDefault();
    const Y = OE(p, s);
    if (S(Y), !(Object.keys(Y).length > 0)) {
      D(!0), v(void 0);
      try {
        await f({ ...p, name: p.name.trim(), code: p.code.trim(), parentId: p.parentId || void 0 });
      } catch (k) {
        v(k instanceof Le ? k : new Le(0, "network_error")), D(!1);
      }
    }
  };
  return /* @__PURE__ */ g.jsx(pi, { open: a, onOpenChange: (N) => {
    C || c(N);
  }, children: /* @__PURE__ */ g.jsx(mi, { title: l ? s.text("editOrganizationTitle") : s.text("createOrganizationTitle"), description: s.text("organizationEditorDescription"), closeLabel: s.text("close"), children: /* @__PURE__ */ g.jsxs("form", { className: "pi-form", onSubmit: L, children: [
    /* @__PURE__ */ g.jsxs("div", { className: "pi-form-grid", children: [
      /* @__PURE__ */ g.jsx(xt, { label: s.text("organization"), help: s.text("organizationNameHelp"), error: y.name, htmlFor: "pi-org-name", children: /* @__PURE__ */ g.jsx(Ba, { id: "pi-org-name", autoFocus: !0, value: p.name, maxLength: 256, "aria-invalid": !!y.name, onChange: (N) => O("name", N.target.value) }) }),
      /* @__PURE__ */ g.jsx(xt, { label: s.text("organizationCode"), help: s.text("organizationCodeHelp"), error: y.code, htmlFor: "pi-org-code", children: /* @__PURE__ */ g.jsx(Ba, { id: "pi-org-code", className: "pi-code-input", value: p.code, maxLength: 128, "aria-invalid": !!y.code, onChange: (N) => O("code", N.target.value) }) }),
      /* @__PURE__ */ g.jsx(xt, { label: s.text("organizationType"), help: s.text("organizationTypeHelp"), htmlFor: "pi-org-type", children: /* @__PURE__ */ g.jsx(Jn, { id: "pi-org-type", value: p.nodeType, onChange: (N) => O("nodeType", N.target.value), children: w0.map((N) => /* @__PURE__ */ g.jsx("option", { value: N, children: N }, N)) }) }),
      /* @__PURE__ */ g.jsx(xt, { label: s.text("organizationParent"), help: s.text("organizationParentHelp"), htmlFor: "pi-org-parent", children: /* @__PURE__ */ g.jsxs(Jn, { id: "pi-org-parent", value: p.parentId ?? "", onChange: (N) => O("parentId", N.target.value || void 0), children: [
        /* @__PURE__ */ g.jsx("option", { value: "", children: s.text("organizationRoot") }),
        U.sort(M0).map((N) => /* @__PURE__ */ g.jsxs("option", { value: N.organizationUnitId, children: [
          "—".repeat(Math.min(N.depth, 6)),
          " ",
          N.name,
          " · ",
          N.code
        ] }, N.organizationUnitId))
      ] }) }),
      /* @__PURE__ */ g.jsx(xt, { label: s.text("organizationSortOrder"), help: s.text("organizationSortOrderHelp"), error: y.sortOrder, htmlFor: "pi-org-sort", children: /* @__PURE__ */ g.jsx(Ba, { id: "pi-org-sort", type: "number", min: -1e6, max: 1e6, step: 1, value: p.sortOrder, "aria-invalid": !!y.sortOrder, onChange: (N) => O("sortOrder", Number(N.target.value)) }) })
    ] }),
    _ ? /* @__PURE__ */ g.jsxs("div", { className: "pi-inline-error", role: "alert", children: [
      /* @__PURE__ */ g.jsx(Wn, { "aria-hidden": "true", size: 17 }),
      ef(_, s)
    ] }) : null,
    /* @__PURE__ */ g.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ g.jsx(be, { type: "button", onClick: () => c(!1), disabled: C, children: s.text("cancel") }),
      /* @__PURE__ */ g.jsx(be, { type: "submit", variant: "primary", disabled: C, children: C ? s.text("savingOrganization") : s.text("saveOrganization") })
    ] })
  ] }) }) });
}
function TE({ item: a, i18n: l, mayUpdate: u, onClose: s, onEdit: c, onChangeStatus: f }) {
  return /* @__PURE__ */ g.jsx(pi, { open: !!a, onOpenChange: (p) => {
    p || s();
  }, children: a ? /* @__PURE__ */ g.jsxs(mi, { kind: "drawer", title: a.name, description: a.code, closeLabel: l.text("close"), children: [
    /* @__PURE__ */ g.jsxs("div", { className: "pi-drawer-body", children: [
      /* @__PURE__ */ g.jsx(Wd, { status: a.status, i18n: l }),
      /* @__PURE__ */ g.jsx(sl, { label: l.text("organizationIdentifier"), value: a.organizationUnitId, code: !0 }),
      /* @__PURE__ */ g.jsx(sl, { label: l.text("organizationType"), value: a.nodeType }),
      /* @__PURE__ */ g.jsx(sl, { label: l.text("organizationPath"), value: a.path, code: !0 }),
      /* @__PURE__ */ g.jsx(sl, { label: l.text("organizationParent"), value: a.parentId ?? l.text("organizationRoot"), code: !!a.parentId }),
      /* @__PURE__ */ g.jsx(sl, { label: l.text("organizationDepth"), value: String(a.depth) }),
      /* @__PURE__ */ g.jsx(sl, { label: l.text("organizationSortOrder"), value: String(a.sortOrder) })
    ] }),
    u ? /* @__PURE__ */ g.jsxs("div", { className: "pi-drawer-actions", children: [
      /* @__PURE__ */ g.jsx(be, { onClick: () => f(a), children: a.status === "active" ? l.text("disableOrganization") : l.text("enableOrganization") }),
      /* @__PURE__ */ g.jsxs(be, { variant: "primary", onClick: () => c(a), children: [
        /* @__PURE__ */ g.jsx(G1, { "aria-hidden": "true", size: 16 }),
        l.text("editOrganization")
      ] })
    ] }) : null
  ] }) : null });
}
function RE({ target: a, i18n: l, onClose: u, onConfirm: s }) {
  const c = (a == null ? void 0 : a.status) === "disabled";
  return /* @__PURE__ */ g.jsx(Eu, { open: !!a, onOpenChange: (f) => {
    f || u();
  }, children: a ? /* @__PURE__ */ g.jsxs(wu, { title: l.text(c ? "enableOrganizationTitle" : "disableOrganizationTitle"), description: l.text(c ? "enableOrganizationDescription" : "disableOrganizationDescription"), children: [
    /* @__PURE__ */ g.jsxs("div", { className: "pi-impact-key", children: [
      /* @__PURE__ */ g.jsx(cy, { "aria-hidden": "true", size: 17 }),
      /* @__PURE__ */ g.jsx("strong", { children: a.name }),
      /* @__PURE__ */ g.jsx("code", { children: a.code }),
      /* @__PURE__ */ g.jsx("small", { children: a.path })
    ] }),
    /* @__PURE__ */ g.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ g.jsx(zu, { asChild: !0, children: /* @__PURE__ */ g.jsx(be, { children: l.text("cancel") }) }),
      /* @__PURE__ */ g.jsx(Mf, { asChild: !0, children: /* @__PURE__ */ g.jsx(be, { variant: c ? "primary" : "danger", onClick: s, children: l.text(c ? "enableOrganization" : "disableOrganization") }) })
    ] })
  ] }) : null });
}
function sl({ label: a, value: l, code: u = !1 }) {
  return /* @__PURE__ */ g.jsxs("div", { className: "pi-definition", children: [
    /* @__PURE__ */ g.jsx("span", { className: "pi-definition-label", children: a }),
    u ? /* @__PURE__ */ g.jsx("code", { className: "pi-code", children: l }) : /* @__PURE__ */ g.jsx("span", { children: l })
  ] });
}
function Wd({ status: a, i18n: l }) {
  return /* @__PURE__ */ g.jsx(Df, { tone: a === "active" ? "success" : "neutral", children: a === "active" ? l.text("active") : l.text("organizationDisabled") });
}
function mr({ kind: a, title: l, body: u, action: s }) {
  return /* @__PURE__ */ g.jsxs("div", { className: `pi-state pi-state--${a}`, role: a === "error" ? "alert" : "status", children: [
    a === "loading" ? /* @__PURE__ */ g.jsx("span", { className: "pi-spinner" }) : a === "error" ? /* @__PURE__ */ g.jsx(Wn, { "aria-hidden": "true", size: 24 }) : /* @__PURE__ */ g.jsx(cy, { "aria-hidden": "true", size: 26 }),
    /* @__PURE__ */ g.jsx("strong", { children: l }),
    u ? /* @__PURE__ */ g.jsx("p", { children: u }) : null,
    s
  ] });
}
function Zv() {
  return { name: "", code: "", nodeType: "department", sortOrder: 100 };
}
function D0(a, l) {
  return { name: a.name, code: a.code, nodeType: a.nodeType, parentId: a.parentId, sortOrder: a.sortOrder, ...l ? { status: l } : {} };
}
function OE(a, l) {
  const u = {}, s = a.name.trim(), c = a.code.trim();
  return (s.length < 1 || s.length > 256 || /[\u0000\r\n<>]/.test(s)) && (u.name = l.text("invalidOrganizationName")), (c.length < 1 || c.length > 128 || /[\u0000\r\n<>]/.test(c)) && (u.code = l.text("invalidOrganizationCode")), (!Number.isSafeInteger(a.sortOrder) || a.sortOrder < -1e6 || a.sortOrder > 1e6) && (u.sortOrder = l.text("invalidSortOrder")), u;
}
function M0(a, l) {
  return a.path.localeCompare(l.path) || a.sortOrder - l.sortOrder || a.name.localeCompare(l.name);
}
function ef(a, l) {
  return a ? a.status === 401 ? l.text("organizationSessionExpired") : a.status === 403 ? l.text("organizationForbidden") : a.status === 404 ? l.text("organizationNotFound") : a.status === 409 || a.status === 412 ? l.text("organizationConflict") : l.text("genericOrganizationError") : l.text("genericOrganizationError");
}
const DE = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/, ME = /^[A-Za-z0-9_-]{43}$/, AE = /(?:PRIVATE[\s_-]*KEY|BEGIN[\s_-]|OPENSSH|PKCS\s*#?8)/i;
function NE(a) {
  return DE.test(a.trim());
}
function jE(a) {
  const l = a.trim();
  if (!l) return "required";
  if (AE.test(l) || l.includes("=") || /\s/.test(l)) return "private";
  if (!ME.test(l)) return "invalid";
  try {
    const u = l.replaceAll("-", "+").replaceAll("_", "/") + "=";
    if (atob(u).length !== 32) return "invalid";
  } catch {
    return "invalid";
  }
}
function A0(a) {
  const l = a.trim();
  return l.length >= 3 && l.length <= 512 && !/[\u0000\r\n<>&]/.test(l);
}
function HE(a, l = Date.now()) {
  if (!a) return;
  const u = new Date(a).getTime();
  return Number.isFinite(u) && u > l ? u : Number.NaN;
}
function N0(a) {
  return `${a}:${crypto.randomUUID()}`;
}
function UE({ host: a }) {
  const l = b.useMemo(() => Af(a.locale), [a.locale]), u = b.useMemo(() => new X1(a), [a]), s = a.hasCapability(bd.read), c = a.hasCapability(bd.create), f = a.hasCapability(bd.revoke), [p, h] = b.useState("loading"), [y, S] = b.useState(), [_, v] = b.useState([]), [C, D] = b.useState(), [U, O] = b.useState([void 0]), [L, N] = b.useState(0), [Y, k] = b.useState(""), [W, j] = b.useState("all"), [K, G] = b.useState(), [X, oe] = b.useState(!1), [pe, ye] = b.useState(), [ce, Ke] = b.useState(), [Ye, De] = b.useState(), Q = b.useRef(0), I = b.useRef(null), $ = b.useRef(null), ue = b.useRef(null), me = b.useRef(null), $e = b.useCallback(async (Z) => {
    const ie = ++Q.current;
    if (h("loading"), S(void 0), v([]), D(void 0), !s) {
      h("denied");
      return;
    }
    try {
      const Je = await u.list(Z);
      if (Q.current !== ie) return;
      v(Je.items), D(Je.nextCursor), h("ready");
    } catch (Je) {
      if (Q.current !== ie) return;
      const Pt = Je instanceof Le ? Je : new Le(0, "network_error");
      S(Pt), h(Pt.status === 403 ? "denied" : "error");
    }
  }, [u, s]);
  b.useEffect(() => {
    $e(U[L]);
  }, [U, $e, L]);
  const Fe = b.useMemo(() => {
    const Z = Y.trim().toLocaleLowerCase(l.locale);
    return _.filter((ie) => {
      const Je = L0(ie);
      return W !== "all" && Je !== W ? !1 : Z ? [ie.applicationKey, ie.keyId, ie.subjectId, ie.publicKeyThumbprint].some((Pt) => Pt.toLocaleLowerCase(l.locale).includes(Z)) : !0;
    });
  }, [l.locale, _, Y, W]), Zt = b.useCallback((Z) => {
    document.activeElement instanceof HTMLElement && ($.current = document.activeElement), ye(Z), oe(!0);
  }, []), z = (Z) => {
    oe(Z), Z || ou($.current, I.current);
  }, q = b.useCallback((Z, ie) => {
    ue.current = ie, G(Z);
  }, []), ne = () => {
    G(void 0), ou(ue.current, I.current);
  }, ae = (Z) => {
    me.current = ue.current, Ke(Z), G(void 0);
  }, xe = () => {
    Ke(void 0), ou(me.current, I.current);
  }, _e = b.useCallback(() => {
    De(void 0), $e(U[L]);
  }, [U, $e, L]), we = b.useMemo(() => [
    Md("applicationKey", l.text("application")),
    Md("keyId", l.text("keyId")),
    Md("subjectId", l.text("subject")),
    {
      id: "status",
      header: l.text("status"),
      cell: ({ row: Z }) => /* @__PURE__ */ g.jsx(jf, { item: Z.original, i18n: l })
    },
    {
      accessorKey: "publicKeyThumbprint",
      header: l.text("fingerprint"),
      cell: ({ getValue: Z }) => /* @__PURE__ */ g.jsx("code", { className: "pi-code pi-fingerprint", children: U0(String(Z())) })
    },
    {
      id: "expires",
      header: l.text("expires"),
      cell: ({ row: Z }) => /* @__PURE__ */ g.jsx("span", { className: "pi-date", children: Z.original.expiresAtMillis ? l.date(Z.original.expiresAtMillis) : l.text("never") })
    },
    {
      id: "actions",
      header: () => /* @__PURE__ */ g.jsx("span", { className: "pi-sr-only", children: l.text("actions") }),
      enableHiding: !1,
      cell: ({ row: Z }) => /* @__PURE__ */ g.jsx(
        be,
        {
          variant: "ghost",
          className: "pi-row-action",
          "aria-label": `${l.text("details")}: ${Z.original.keyId}`,
          onClick: (ie) => {
            ie.stopPropagation(), q(Z.original, ie.currentTarget);
          },
          children: /* @__PURE__ */ g.jsx(cf, { "aria-hidden": "true", size: 18 })
        }
      )
    }
  ], [l, q]), [ee, re] = b.useState({ subjectId: !1 }), dt = uf({ data: Fe, columns: we, state: { columnVisibility: ee }, onColumnVisibilityChange: re, getCoreRowModel: of() }), sn = _.filter(Hf), Ut = () => {
    C && (O((Z) => [...Z.slice(0, L + 1), C]), N((Z) => Z + 1), G(void 0));
  }, Rt = () => {
    L !== 0 && (N((Z) => Z - 1), G(void 0));
  };
  return /* @__PURE__ */ g.jsxs("main", { className: "pi-page", lang: l.locale, children: [
    /* @__PURE__ */ g.jsxs("header", { className: "pi-page-header", children: [
      /* @__PURE__ */ g.jsxs("div", { children: [
        /* @__PURE__ */ g.jsx("p", { className: "pi-eyebrow", children: "Praxis Identity" }),
        /* @__PURE__ */ g.jsx("h1", { children: l.text("pageTitle") }),
        /* @__PURE__ */ g.jsx("p", { className: "pi-page-description", children: l.text("pageDescription") })
      ] }),
      /* @__PURE__ */ g.jsxs(be, { ref: I, variant: "primary", disabled: !c || sn.length === 0, onClick: () => Zt(), title: c ? void 0 : l.text("permissionDeniedAction"), children: [
        /* @__PURE__ */ g.jsx(bu, { "aria-hidden": "true", size: 17 }),
        l.text("rotateKey")
      ] })
    ] }),
    /* @__PURE__ */ g.jsxs("section", { className: "pi-authority", "aria-labelledby": "pi-authority-title", children: [
      /* @__PURE__ */ g.jsx(pf, { "aria-hidden": "true", size: 19 }),
      /* @__PURE__ */ g.jsxs("div", { children: [
        /* @__PURE__ */ g.jsx("h2", { id: "pi-authority-title", children: l.text("authorityTitle") }),
        /* @__PURE__ */ g.jsx("p", { children: l.text("authorityBody") })
      ] }),
      /* @__PURE__ */ g.jsxs("span", { className: "pi-read-only", children: [
        /* @__PURE__ */ g.jsx(bv, { "aria-hidden": "true", size: 14 }),
        l.text("readOnly")
      ] })
    ] }),
    Ye ? /* @__PURE__ */ g.jsxs("div", { className: "pi-notice pi-notice--success", role: "status", children: [
      /* @__PURE__ */ g.jsx(sf, { "aria-hidden": "true", size: 18 }),
      /* @__PURE__ */ g.jsx("span", { children: Ye }),
      /* @__PURE__ */ g.jsx("button", { onClick: () => De(void 0), "aria-label": l.text("close"), children: "×" })
    ] }) : null,
    /* @__PURE__ */ g.jsxs("section", { className: "pi-workspace", "aria-label": l.text("pageTitle"), children: [
      /* @__PURE__ */ g.jsxs("div", { className: "pi-toolbar", children: [
        /* @__PURE__ */ g.jsxs("label", { className: "pi-search", children: [
          /* @__PURE__ */ g.jsx("span", { className: "pi-sr-only", children: l.text("searchLabel") }),
          /* @__PURE__ */ g.jsx(gf, { "aria-hidden": "true", size: 16 }),
          /* @__PURE__ */ g.jsx("input", { value: Y, onChange: (Z) => k(Z.target.value), placeholder: l.text("searchPlaceholder") })
        ] }),
        /* @__PURE__ */ g.jsxs("label", { className: "pi-filter", children: [
          /* @__PURE__ */ g.jsx("span", { children: l.text("statusFilter") }),
          /* @__PURE__ */ g.jsxs(Jn, { value: W, onChange: (Z) => j(Z.target.value), children: [
            /* @__PURE__ */ g.jsx("option", { value: "all", children: l.text("allStatuses") }),
            /* @__PURE__ */ g.jsx("option", { value: "active", children: l.text("active") }),
            /* @__PURE__ */ g.jsx("option", { value: "expired", children: l.text("expired") }),
            /* @__PURE__ */ g.jsx("option", { value: "revoked", children: l.text("revoked") })
          ] })
        ] }),
        /* @__PURE__ */ g.jsxs("details", { className: "pi-columns", children: [
          /* @__PURE__ */ g.jsxs("summary", { children: [
            /* @__PURE__ */ g.jsx(B1, { "aria-hidden": "true", size: 16 }),
            l.text("columns")
          ] }),
          /* @__PURE__ */ g.jsx("div", { className: "pi-columns-menu", children: dt.getAllLeafColumns().filter((Z) => Z.getCanHide()).map((Z) => /* @__PURE__ */ g.jsxs("label", { children: [
            /* @__PURE__ */ g.jsx("input", { type: "checkbox", checked: Z.getIsVisible(), onChange: Z.getToggleVisibilityHandler() }),
            GE(Z.id, l)
          ] }, Z.id)) })
        ] }),
        /* @__PURE__ */ g.jsxs("span", { className: "pi-current-page", children: [
          /* @__PURE__ */ g.jsx(bv, { "aria-hidden": "true", size: 14 }),
          l.text("currentPageOnly")
        ] }),
        /* @__PURE__ */ g.jsxs(be, { variant: "ghost", onClick: _e, disabled: p === "loading", children: [
          /* @__PURE__ */ g.jsx(ff, { "aria-hidden": "true", size: 16 }),
          l.text("refresh")
        ] })
      ] }),
      /* @__PURE__ */ g.jsxs("div", { className: "pi-table-region", "aria-live": "polite", "aria-busy": p === "loading", children: [
        p === "loading" ? /* @__PURE__ */ g.jsx(hr, { kind: "loading", title: l.text("loading") }) : null,
        p === "denied" ? /* @__PURE__ */ g.jsx(hr, { kind: "error", title: l.text("forbidden") }) : null,
        p === "error" ? /* @__PURE__ */ g.jsx(hr, { kind: "error", title: H0(y, l), action: /* @__PURE__ */ g.jsx(be, { onClick: _e, children: l.text("retry") }) }) : null,
        p === "ready" && _.length === 0 ? /* @__PURE__ */ g.jsx(hr, { kind: "empty", title: l.text("emptyTitle"), body: l.text("emptyBody") }) : null,
        p === "ready" && _.length > 0 && Fe.length === 0 ? /* @__PURE__ */ g.jsx(hr, { kind: "empty", title: l.text("noMatchesTitle"), body: l.text("noMatchesBody") }) : null,
        p === "ready" && Fe.length > 0 ? /* @__PURE__ */ g.jsxs(g.Fragment, { children: [
          /* @__PURE__ */ g.jsxs("table", { className: "pi-table", children: [
            /* @__PURE__ */ g.jsx("thead", { children: dt.getHeaderGroups().map((Z) => /* @__PURE__ */ g.jsx("tr", { children: Z.headers.map((ie) => /* @__PURE__ */ g.jsx("th", { children: ie.isPlaceholder ? null : gl(ie.column.columnDef.header, ie.getContext()) }, ie.id)) }, Z.id)) }),
            /* @__PURE__ */ g.jsx("tbody", { children: dt.getRowModel().rows.map((Z) => /* @__PURE__ */ g.jsx("tr", { tabIndex: 0, onClick: (ie) => q(Z.original, ie.currentTarget), onKeyDown: (ie) => {
              ie.key === "Enter" && q(Z.original, ie.currentTarget);
            }, children: Z.getVisibleCells().map((ie) => /* @__PURE__ */ g.jsx("td", { children: gl(ie.column.columnDef.cell, ie.getContext()) }, ie.id)) }, `${Z.original.applicationKey}:${Z.original.keyId}`)) })
          ] }),
          /* @__PURE__ */ g.jsx("div", { className: "pi-mobile-list", children: Fe.map((Z) => /* @__PURE__ */ g.jsx(qE, { item: Z, i18n: l, onOpen: (ie) => q(Z, ie) }, `${Z.applicationKey}:${Z.keyId}`)) })
        ] }) : null
      ] }),
      p === "ready" && _.length > 0 ? /* @__PURE__ */ g.jsxs("footer", { className: "pi-pagination", children: [
        /* @__PURE__ */ g.jsx("span", { children: l.text("visibleCount", { visible: Fe.length, loaded: _.length }) }),
        /* @__PURE__ */ g.jsxs("div", { children: [
          /* @__PURE__ */ g.jsxs(be, { variant: "secondary", onClick: Rt, disabled: L === 0, children: [
            /* @__PURE__ */ g.jsx(dy, { "aria-hidden": "true", size: 16 }),
            l.text("previousPage")
          ] }),
          /* @__PURE__ */ g.jsx("span", { children: l.text("pageNumber", { page: L + 1 }) }),
          /* @__PURE__ */ g.jsxs(be, { variant: "secondary", onClick: Ut, disabled: !C, children: [
            l.text("nextPage"),
            /* @__PURE__ */ g.jsx(fy, { "aria-hidden": "true", size: 16 })
          ] })
        ] })
      ] }) : null
    ] }),
    /* @__PURE__ */ g.jsx(
      LE,
      {
        open: X,
        onOpenChange: z,
        sources: sn,
        preferred: pe,
        client: u,
        i18n: l,
        onCreated: (Z) => {
          oe(!1), ye(void 0), G(Z), De(l.text("rotateSuccess")), $e(U[L]);
        }
      }
    ),
    /* @__PURE__ */ g.jsx(
      BE,
      {
        item: K,
        open: !!K,
        onOpenChange: (Z) => {
          Z || ne();
        },
        onRotate: (Z) => {
          G(void 0), Zt(Z);
        },
        onRevoke: ae,
        mayCreate: c,
        mayRevoke: f,
        i18n: l
      }
    ),
    /* @__PURE__ */ g.jsx(
      VE,
      {
        target: ce,
        onOpenChange: (Z) => {
          Z || xe();
        },
        client: u,
        i18n: l,
        onRevoked: () => {
          Ke(void 0), De(l.text("revokeSuccess")), ou(me.current, I.current), $e(U[L]);
        }
      }
    )
  ] });
}
function LE({ open: a, onOpenChange: l, sources: u, preferred: s, client: c, i18n: f, onCreated: p }) {
  const h = { sourceKeyId: "", newKeyId: "", publicKey: "", expiresAt: "", reason: "" }, [y, S] = b.useState(h), [_, v] = b.useState({}), [C, D] = b.useState(!1), [U, O] = b.useState(), [L, N] = b.useState("");
  b.useEffect(() => {
    if (!a) return;
    const j = s && u.some((K) => IE(K, s)) ? s : u[0];
    S({ ...h, sourceKeyId: j ? ru(j) : "" }), v({}), O(void 0), N(N0("rotate"));
  }, [a]);
  const Y = u.find((j) => ru(j) === y.sourceKeyId), k = (j, K) => S((G) => ({ ...G, [j]: K })), W = async (j) => {
    j.preventDefault();
    const K = {};
    (!Y || !Hf(Y)) && (K.sourceKeyId = f.text("sourceUnavailable")), y.newKeyId.trim() ? NE(y.newKeyId) ? Y && y.newKeyId.trim() === Y.keyId && (K.newKeyId = f.text("sameKeyId")) : K.newKeyId = f.text("invalidIdentifier") : K.newKeyId = f.text("fieldRequired");
    const G = jE(y.publicKey);
    G === "required" ? K.publicKey = f.text("fieldRequired") : G === "private" ? K.publicKey = f.text("privateKeyRejected") : G === "invalid" && (K.publicKey = f.text("invalidPublicKey"));
    const X = HE(y.expiresAt);
    if (Number.isNaN(X) && (K.expiresAt = f.text("invalidExpiry")), A0(y.reason) || (K.reason = f.text("invalidReason")), v(K), Object.keys(K).length || !Y) return;
    D(!0), O(void 0);
    const oe = {
      applicationKey: Y.applicationKey,
      sourceKeyId: Y.keyId,
      keyId: y.newKeyId.trim(),
      publicKey: y.publicKey.trim(),
      reason: y.reason.trim(),
      idempotencyKey: L,
      ...X === void 0 ? {} : { expiresAtMillis: X }
    };
    try {
      p(await c.rotate(oe));
    } catch (pe) {
      O(pe instanceof Le ? pe : new Le(0, "network_error"));
    } finally {
      D(!1);
    }
  };
  return /* @__PURE__ */ g.jsx(pi, { open: a, onOpenChange: (j) => {
    C || l(j);
  }, children: /* @__PURE__ */ g.jsx(mi, { title: f.text("rotateTitle"), description: f.text("rotateDescription"), closeLabel: f.text("close"), children: /* @__PURE__ */ g.jsxs("form", { className: "pi-form", onSubmit: W, children: [
    U ? /* @__PURE__ */ g.jsx(j0, { failure: U, i18n: f }) : null,
    /* @__PURE__ */ g.jsx(xt, { label: f.text("sourceKey"), help: f.text("sourceKeyHelp"), error: _.sourceKeyId, htmlFor: "pi-source-key", children: /* @__PURE__ */ g.jsx(Jn, { id: "pi-source-key", value: y.sourceKeyId, onChange: (j) => k("sourceKeyId", j.target.value), "aria-invalid": !!_.sourceKeyId, children: u.map((j) => /* @__PURE__ */ g.jsxs("option", { value: ru(j), children: [
      j.applicationKey,
      " · ",
      j.keyId
    ] }, ru(j))) }) }),
    /* @__PURE__ */ g.jsx(xt, { label: f.text("newKeyId"), help: f.text("newKeyIdHelp"), error: _.newKeyId, htmlFor: "pi-new-key-id", children: /* @__PURE__ */ g.jsx(Ba, { id: "pi-new-key-id", value: y.newKeyId, onChange: (j) => k("newKeyId", j.target.value), autoComplete: "off", spellCheck: !1, "aria-invalid": !!_.newKeyId }) }),
    /* @__PURE__ */ g.jsx(xt, { label: f.text("publicKey"), help: f.text("publicKeyHelp"), error: _.publicKey, htmlFor: "pi-public-key", children: /* @__PURE__ */ g.jsx(Zd, { id: "pi-public-key", className: "pi-code-input", value: y.publicKey, onChange: (j) => k("publicKey", j.target.value), autoComplete: "off", spellCheck: !1, rows: 3, "aria-invalid": !!_.publicKey }) }),
    /* @__PURE__ */ g.jsx(xt, { label: f.text("optionalExpiry"), error: _.expiresAt, htmlFor: "pi-expiry", children: /* @__PURE__ */ g.jsx(Ba, { id: "pi-expiry", type: "datetime-local", value: y.expiresAt, onChange: (j) => k("expiresAt", j.target.value), "aria-invalid": !!_.expiresAt }) }),
    /* @__PURE__ */ g.jsx(xt, { label: f.text("operationReason"), error: _.reason, htmlFor: "pi-rotate-reason", children: /* @__PURE__ */ g.jsx(Zd, { id: "pi-rotate-reason", value: y.reason, onChange: (j) => k("reason", j.target.value), placeholder: f.text("rotateReasonPlaceholder"), rows: 3, maxLength: 512, "aria-invalid": !!_.reason }) }),
    /* @__PURE__ */ g.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ g.jsx(be, { type: "button", onClick: () => l(!1), disabled: C, children: f.text("cancel") }),
      /* @__PURE__ */ g.jsx(be, { type: "submit", variant: "primary", disabled: C, children: C ? f.text("registering") : f.text("registerKey") })
    ] })
  ] }) }) });
}
function BE({ item: a, open: l, onOpenChange: u, onRotate: s, onRevoke: c, mayCreate: f, mayRevoke: p, i18n: h }) {
  return a ? /* @__PURE__ */ g.jsx(pi, { open: l, onOpenChange: u, children: /* @__PURE__ */ g.jsxs(mi, { kind: "drawer", title: h.text("details"), description: `${a.applicationKey} · ${a.keyId}`, closeLabel: h.text("close"), children: [
    /* @__PURE__ */ g.jsxs("div", { className: "pi-drawer-body", children: [
      /* @__PURE__ */ g.jsx(jf, { item: a, i18n: h }),
      /* @__PURE__ */ g.jsx(Ua, { label: h.text("application"), value: a.applicationKey, code: !0 }),
      /* @__PURE__ */ g.jsx(Ua, { label: h.text("keyId"), value: a.keyId, code: !0 }),
      /* @__PURE__ */ g.jsx(Ua, { label: h.text("subject"), value: a.subjectId, code: !0 }),
      /* @__PURE__ */ g.jsx(Ua, { label: h.text("fingerprint"), value: a.publicKeyThumbprint, code: !0 }),
      /* @__PURE__ */ g.jsx(Ua, { label: h.text("authorizationRevision"), value: a.authorizationRevision, code: !0 }),
      /* @__PURE__ */ g.jsx(Ua, { label: h.text("created"), value: h.date(a.createdAtMillis) }),
      /* @__PURE__ */ g.jsx(Ua, { label: h.text("updated"), value: h.date(a.updatedAtMillis) }),
      /* @__PURE__ */ g.jsx(Ua, { label: h.text("expires"), value: a.expiresAtMillis ? h.date(a.expiresAtMillis) : h.text("never") }),
      /* @__PURE__ */ g.jsxs("div", { className: "pi-permissions", children: [
        /* @__PURE__ */ g.jsx("h3", { children: h.text("permissions") }),
        a.permissions.map((y, S) => /* @__PURE__ */ g.jsxs("div", { className: "pi-permission", children: [
          /* @__PURE__ */ g.jsx("span", { children: h.text("permissionAudience") }),
          /* @__PURE__ */ g.jsx("code", { children: y.audience }),
          /* @__PURE__ */ g.jsx("span", { children: h.text("permissionGrant") }),
          /* @__PURE__ */ g.jsxs("code", { children: [
            y.grant.resource,
            ":",
            y.grant.action
          ] })
        ] }, `${y.audience}:${y.grant.resource}:${y.grant.action}:${S}`))
      ] })
    ] }),
    /* @__PURE__ */ g.jsxs("div", { className: "pi-drawer-actions", children: [
      /* @__PURE__ */ g.jsx(be, { disabled: !f || !Hf(a), onClick: () => s(a), children: h.text("rotateFrom") }),
      /* @__PURE__ */ g.jsx(be, { variant: "danger", disabled: !p || a.status !== "active", onClick: () => c(a), children: h.text("revoke") })
    ] })
  ] }) }) : null;
}
function VE({ target: a, onOpenChange: l, client: u, i18n: s, onRevoked: c }) {
  const [f, p] = b.useState(""), [h, y] = b.useState(""), [S, _] = b.useState(), [v, C] = b.useState(!1), [D, U] = b.useState("");
  if (b.useEffect(() => {
    a && (p(""), y(""), _(void 0), U(N0("revoke")));
  }, [a]), !a) return null;
  const O = async (L) => {
    if (L.preventDefault(), !A0(f)) {
      y(s.text("invalidReason"));
      return;
    }
    y(""), _(void 0), C(!0);
    const N = {
      applicationKey: a.applicationKey,
      keyId: a.keyId,
      reason: f.trim(),
      idempotencyKey: D,
      expectedRevision: a.revision
    };
    try {
      await u.revoke(N), c();
    } catch (Y) {
      _(Y instanceof Le ? Y : new Le(0, "network_error"));
    } finally {
      C(!1);
    }
  };
  return /* @__PURE__ */ g.jsx(Eu, { open: !!a, onOpenChange: (L) => {
    v || l(L);
  }, children: /* @__PURE__ */ g.jsxs(wu, { title: s.text("revokeTitle"), description: s.text("revokeDescription"), children: [
    /* @__PURE__ */ g.jsxs("div", { className: "pi-impact-key", children: [
      /* @__PURE__ */ g.jsx("code", { children: a.applicationKey }),
      /* @__PURE__ */ g.jsx("span", { children: "/" }),
      /* @__PURE__ */ g.jsx("code", { children: a.keyId }),
      /* @__PURE__ */ g.jsx("small", { children: a.publicKeyThumbprint })
    ] }),
    /* @__PURE__ */ g.jsxs("form", { className: "pi-form", onSubmit: O, children: [
      S ? /* @__PURE__ */ g.jsx(j0, { failure: S, i18n: s }) : null,
      /* @__PURE__ */ g.jsx(xt, { label: s.text("operationReason"), error: h, htmlFor: "pi-revoke-reason", children: /* @__PURE__ */ g.jsx(Zd, { id: "pi-revoke-reason", value: f, onChange: (L) => p(L.target.value), placeholder: s.text("revokeReasonPlaceholder"), rows: 3, maxLength: 512, "aria-invalid": !!h }) }),
      /* @__PURE__ */ g.jsxs("div", { className: "pi-dialog-actions", children: [
        /* @__PURE__ */ g.jsx(zu, { asChild: !0, children: /* @__PURE__ */ g.jsx(be, { type: "button", disabled: v, children: s.text("cancel") }) }),
        /* @__PURE__ */ g.jsx(be, { type: "submit", variant: "danger", disabled: v, children: v ? s.text("revoking") : s.text("confirmRevoke") })
      ] })
    ] })
  ] }) });
}
function j0({ failure: a, i18n: l }) {
  return /* @__PURE__ */ g.jsxs("div", { className: "pi-inline-error", role: "alert", children: [
    /* @__PURE__ */ g.jsx(Wn, { "aria-hidden": "true", size: 17 }),
    H0(a, l)
  ] });
}
function H0(a, l) {
  return a ? a.status === 401 ? l.text("sessionExpired") : a.status === 403 ? l.text("forbidden") : a.status === 404 ? l.text("notFound") : a.status === 409 ? l.text("conflict") : l.text("genericError") : l.text("genericError");
}
function hr({ kind: a, title: l, body: u, action: s }) {
  return /* @__PURE__ */ g.jsxs("div", { className: `pi-state pi-state--${a}`, children: [
    a === "loading" ? /* @__PURE__ */ g.jsx("span", { className: "pi-spinner", "aria-hidden": "true" }) : a === "error" ? /* @__PURE__ */ g.jsx(Wn, { "aria-hidden": "true", size: 22 }) : /* @__PURE__ */ g.jsx(bu, { "aria-hidden": "true", size: 22 }),
    /* @__PURE__ */ g.jsx("strong", { children: l }),
    u ? /* @__PURE__ */ g.jsx("p", { children: u }) : null,
    s
  ] });
}
function jf({ item: a, i18n: l }) {
  const u = L0(a);
  return /* @__PURE__ */ g.jsx(Df, { tone: u === "active" ? "success" : u === "expired" ? "warning" : "danger", children: l.text(u) });
}
function Ua({ label: a, value: l, code: u = !1 }) {
  return /* @__PURE__ */ g.jsxs("div", { className: "pi-definition", children: [
    /* @__PURE__ */ g.jsx("span", { className: "pi-definition-label", children: a }),
    /* @__PURE__ */ g.jsx("span", { className: u ? "pi-code" : void 0, children: l })
  ] });
}
function qE({ item: a, i18n: l, onOpen: u }) {
  return /* @__PURE__ */ g.jsxs("button", { className: "pi-mobile-card", onClick: (s) => u(s.currentTarget), children: [
    /* @__PURE__ */ g.jsxs("span", { children: [
      /* @__PURE__ */ g.jsx("code", { children: a.applicationKey }),
      /* @__PURE__ */ g.jsx(jf, { item: a, i18n: l })
    ] }),
    /* @__PURE__ */ g.jsx("strong", { children: a.keyId }),
    /* @__PURE__ */ g.jsxs("small", { children: [
      l.text("fingerprint"),
      ": ",
      U0(a.publicKeyThumbprint)
    ] })
  ] });
}
function Md(a, l) {
  return { accessorKey: a, header: l, cell: ({ getValue: u }) => /* @__PURE__ */ g.jsx("code", { className: "pi-code", children: String(u()) }) };
}
function GE(a, l) {
  const u = {
    applicationKey: "application",
    keyId: "keyId",
    subjectId: "subject",
    status: "status",
    publicKeyThumbprint: "fingerprint",
    expires: "expires"
  };
  return u[a] ? l.text(u[a]) : a;
}
function U0(a) {
  return a.length <= 18 ? a : `${a.slice(0, 9)}…${a.slice(-7)}`;
}
function L0(a) {
  return a.status === "revoked" ? "revoked" : a.expiresAtMillis !== void 0 && a.expiresAtMillis <= Date.now() ? "expired" : "active";
}
function Hf(a) {
  return a.status === "active" && (a.expiresAtMillis === void 0 || a.expiresAtMillis > Date.now());
}
function ru(a) {
  return `${a.applicationKey}\0${a.keyId}`;
}
function IE(a, l) {
  return a.applicationKey === l.applicationKey && a.keyId === l.keyId;
}
function ou(a, l) {
  setTimeout(() => {
    const u = a != null && a.isConnected ? a : l != null && l.isConnected ? l : void 0;
    u == null || u.focus();
  }, 0);
}
const tf = "praxis-identity-module-v0.4.0";
let Ad = 0;
function kE(a, l) {
  return Uf(a, l, /* @__PURE__ */ g.jsx(UE, { host: l }));
}
function KE(a, l) {
  return Uf(a, l, /* @__PURE__ */ g.jsx(zE, { host: l }));
}
function YE(a, l) {
  return Uf(a, l, /* @__PURE__ */ g.jsx(yE, { host: l }));
}
function Uf(a, l, u) {
  if (!(a instanceof HTMLElement)) throw new TypeError("Praxis Identity mount container is invalid");
  k1(l), FE(), Ad += 1;
  const s = KS.createRoot(a);
  s.render(u);
  let c = !0;
  return {
    unmount() {
      var f;
      c && (c = !1, s.unmount(), Ad -= 1, Ad === 0 && ((f = document.querySelector(`style[data-praxis-module="${tf}"]`)) == null || f.remove()));
    }
  };
}
function FE() {
  if (document.querySelector(`style[data-praxis-module="${tf}"]`)) return;
  const a = document.createElement("style");
  a.dataset.praxisModule = tf, a.textContent = YS, document.head.append(a);
}
var Pv;
(Pv = window.__PRAXIS_CONSOLE_SOURCE_MODULE_REGISTRY_V1__) == null || Pv.register({
  moduleKey: "praxis-identity",
  ownerService: "praxis-identity",
  version: "0.4.0",
  exports: { mountPraxisIdentityModule: kE, mountPraxisIdentityOrganizationsModule: KE, mountPraxisIdentityMembersModule: YE }
});
export {
  YE as mountPraxisIdentityMembersModule,
  kE as mountPraxisIdentityModule,
  KE as mountPraxisIdentityOrganizationsModule
};
