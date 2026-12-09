function h1(a, o) {
  for (var c = 0; c < o.length; c++) {
    const r = o[c];
    if (typeof r != "string" && !Array.isArray(r)) {
      for (const s in r)
        if (s !== "default" && !(s in a)) {
          const d = Object.getOwnPropertyDescriptor(r, s);
          d && Object.defineProperty(a, s, d.get ? d : {
            enumerable: !0,
            get: () => r[s]
          });
        }
    }
  }
  return Object.freeze(Object.defineProperty(a, Symbol.toStringTag, { value: "Module" }));
}
function y1(a) {
  return a && a.__esModule && Object.prototype.hasOwnProperty.call(a, "default") ? a.default : a;
}
var Ts = { exports: {} }, Yi = {};
/**
 * @license React
 * react-jsx-runtime.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var rm;
function S1() {
  if (rm) return Yi;
  rm = 1;
  var a = Symbol.for("react.transitional.element"), o = Symbol.for("react.fragment");
  function c(r, s, d) {
    var p = null;
    if (d !== void 0 && (p = "" + d), s.key !== void 0 && (p = "" + s.key), "key" in s) {
      d = {};
      for (var v in s)
        v !== "key" && (d[v] = s[v]);
    } else d = s;
    return s = d.ref, {
      $$typeof: a,
      type: r,
      key: p,
      ref: s !== void 0 ? s : null,
      props: d
    };
  }
  return Yi.Fragment = o, Yi.jsx = c, Yi.jsxs = c, Yi;
}
var cm;
function b1() {
  return cm || (cm = 1, Ts.exports = S1()), Ts.exports;
}
var x = b1(), Os = { exports: {} }, Ki = {}, ws = { exports: {} }, As = {};
/**
 * @license React
 * scheduler.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var sm;
function x1() {
  return sm || (sm = 1, (function(a) {
    function o($, le) {
      var ae = $.length;
      $.push(le);
      e: for (; 0 < ae; ) {
        var Te = ae - 1 >>> 1, xe = $[Te];
        if (0 < s(xe, le))
          $[Te] = le, $[ae] = xe, ae = Te;
        else break e;
      }
    }
    function c($) {
      return $.length === 0 ? null : $[0];
    }
    function r($) {
      if ($.length === 0) return null;
      var le = $[0], ae = $.pop();
      if (ae !== le) {
        $[0] = ae;
        e: for (var Te = 0, xe = $.length, ke = xe >>> 1; Te < ke; ) {
          var dt = 2 * (Te + 1) - 1, rn = $[dt], R = dt + 1, G = $[R];
          if (0 > s(rn, ae))
            R < xe && 0 > s(G, rn) ? ($[Te] = G, $[R] = ae, Te = R) : ($[Te] = rn, $[dt] = ae, Te = dt);
          else if (R < xe && 0 > s(G, ae))
            $[Te] = G, $[R] = ae, Te = R;
          else break e;
        }
      }
      return le;
    }
    function s($, le) {
      var ae = $.sortIndex - le.sortIndex;
      return ae !== 0 ? ae : $.id - le.id;
    }
    if (a.unstable_now = void 0, typeof performance == "object" && typeof performance.now == "function") {
      var d = performance;
      a.unstable_now = function() {
        return d.now();
      };
    } else {
      var p = Date, v = p.now();
      a.unstable_now = function() {
        return p.now() - v;
      };
    }
    var h = [], S = [], b = 1, m = null, _ = 3, D = !1, j = !1, H = !1, U = !1, B = typeof setTimeout == "function" ? setTimeout : null, Z = typeof clearTimeout == "function" ? clearTimeout : null, K = typeof setImmediate < "u" ? setImmediate : null;
    function P($) {
      for (var le = c(S); le !== null; ) {
        if (le.callback === null) r(S);
        else if (le.startTime <= $)
          r(S), le.sortIndex = le.expirationTime, o(h, le);
        else break;
        le = c(S);
      }
    }
    function N($) {
      if (H = !1, P($), !j)
        if (c(h) !== null)
          j = !0, Y || (Y = !0, ge());
        else {
          var le = c(S);
          le !== null && Ve(N, le.startTime - $);
        }
    }
    var Y = !1, q = -1, F = 5, se = -1;
    function Ee() {
      return U ? !0 : !(a.unstable_now() - se < F);
    }
    function Ne() {
      if (U = !1, Y) {
        var $ = a.unstable_now();
        se = $;
        var le = !0;
        try {
          e: {
            j = !1, H && (H = !1, Z(q), q = -1), D = !0;
            var ae = _;
            try {
              t: {
                for (P($), m = c(h); m !== null && !(m.expirationTime > $ && Ee()); ) {
                  var Te = m.callback;
                  if (typeof Te == "function") {
                    m.callback = null, _ = m.priorityLevel;
                    var xe = Te(
                      m.expirationTime <= $
                    );
                    if ($ = a.unstable_now(), typeof xe == "function") {
                      m.callback = xe, P($), le = !0;
                      break t;
                    }
                    m === c(h) && r(h), P($);
                  } else r(h);
                  m = c(h);
                }
                if (m !== null) le = !0;
                else {
                  var ke = c(S);
                  ke !== null && Ve(
                    N,
                    ke.startTime - $
                  ), le = !1;
                }
              }
              break e;
            } finally {
              m = null, _ = ae, D = !1;
            }
            le = void 0;
          }
        } finally {
          le ? ge() : Y = !1;
        }
      }
    }
    var ge;
    if (typeof K == "function")
      ge = function() {
        K(Ne);
      };
    else if (typeof MessageChannel < "u") {
      var ct = new MessageChannel(), _t = ct.port2;
      ct.port1.onmessage = Ne, ge = function() {
        _t.postMessage(null);
      };
    } else
      ge = function() {
        B(Ne, 0);
      };
    function Ve($, le) {
      q = B(function() {
        $(a.unstable_now());
      }, le);
    }
    a.unstable_IdlePriority = 5, a.unstable_ImmediatePriority = 1, a.unstable_LowPriority = 4, a.unstable_NormalPriority = 3, a.unstable_Profiling = null, a.unstable_UserBlockingPriority = 2, a.unstable_cancelCallback = function($) {
      $.callback = null;
    }, a.unstable_forceFrameRate = function($) {
      0 > $ || 125 < $ ? console.error(
        "forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"
      ) : F = 0 < $ ? Math.floor(1e3 / $) : 5;
    }, a.unstable_getCurrentPriorityLevel = function() {
      return _;
    }, a.unstable_next = function($) {
      switch (_) {
        case 1:
        case 2:
        case 3:
          var le = 3;
          break;
        default:
          le = _;
      }
      var ae = _;
      _ = le;
      try {
        return $();
      } finally {
        _ = ae;
      }
    }, a.unstable_requestPaint = function() {
      U = !0;
    }, a.unstable_runWithPriority = function($, le) {
      switch ($) {
        case 1:
        case 2:
        case 3:
        case 4:
        case 5:
          break;
        default:
          $ = 3;
      }
      var ae = _;
      _ = $;
      try {
        return le();
      } finally {
        _ = ae;
      }
    }, a.unstable_scheduleCallback = function($, le, ae) {
      var Te = a.unstable_now();
      switch (typeof ae == "object" && ae !== null ? (ae = ae.delay, ae = typeof ae == "number" && 0 < ae ? Te + ae : Te) : ae = Te, $) {
        case 1:
          var xe = -1;
          break;
        case 2:
          xe = 250;
          break;
        case 5:
          xe = 1073741823;
          break;
        case 4:
          xe = 1e4;
          break;
        default:
          xe = 5e3;
      }
      return xe = ae + xe, $ = {
        id: b++,
        callback: le,
        priorityLevel: $,
        startTime: ae,
        expirationTime: xe,
        sortIndex: -1
      }, ae > Te ? ($.sortIndex = ae, o(S, $), c(h) === null && $ === c(S) && (H ? (Z(q), q = -1) : H = !0, Ve(N, ae - Te))) : ($.sortIndex = xe, o(h, $), j || D || (j = !0, Y || (Y = !0, ge()))), $;
    }, a.unstable_shouldYield = Ee, a.unstable_wrapCallback = function($) {
      var le = _;
      return function() {
        var ae = _;
        _ = le;
        try {
          return $.apply(this, arguments);
        } finally {
          _ = ae;
        }
      };
    };
  })(As)), As;
}
var fm;
function C1() {
  return fm || (fm = 1, ws.exports = x1()), ws.exports;
}
var Ds = { exports: {} }, ce = {};
/**
 * @license React
 * react.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var dm;
function E1() {
  if (dm) return ce;
  dm = 1;
  var a = Symbol.for("react.transitional.element"), o = Symbol.for("react.portal"), c = Symbol.for("react.fragment"), r = Symbol.for("react.strict_mode"), s = Symbol.for("react.profiler"), d = Symbol.for("react.consumer"), p = Symbol.for("react.context"), v = Symbol.for("react.forward_ref"), h = Symbol.for("react.suspense"), S = Symbol.for("react.memo"), b = Symbol.for("react.lazy"), m = Symbol.for("react.activity"), _ = Symbol.for("react.view_transition"), D = Symbol.iterator;
  function j(R) {
    return R === null || typeof R != "object" ? null : (R = D && R[D] || R["@@iterator"], typeof R == "function" ? R : null);
  }
  var H = {
    isMounted: function() {
      return !1;
    },
    enqueueForceUpdate: function() {
    },
    enqueueReplaceState: function() {
    },
    enqueueSetState: function() {
    }
  }, U = Object.assign, B = {};
  function Z(R, G, W) {
    this.props = R, this.context = G, this.refs = B, this.updater = W || H;
  }
  Z.prototype.isReactComponent = {}, Z.prototype.setState = function(R, G) {
    if (typeof R != "object" && typeof R != "function" && R != null)
      throw Error(
        "takes an object of state variables to update or a function which returns an object of state variables."
      );
    this.updater.enqueueSetState(this, R, G, "setState");
  }, Z.prototype.forceUpdate = function(R) {
    this.updater.enqueueForceUpdate(this, R, "forceUpdate");
  };
  function K() {
  }
  K.prototype = Z.prototype;
  function P(R, G, W) {
    this.props = R, this.context = G, this.refs = B, this.updater = W || H;
  }
  var N = P.prototype = new K();
  N.constructor = P, U(N, Z.prototype), N.isPureReactComponent = !0;
  var Y = Array.isArray;
  function q() {
  }
  var F = { H: null, A: null, T: null, S: null }, se = Object.prototype.hasOwnProperty;
  function Ee(R, G, W) {
    var ee = W.ref;
    return {
      $$typeof: a,
      type: R,
      key: G,
      ref: ee !== void 0 ? ee : null,
      props: W
    };
  }
  function Ne(R, G) {
    return Ee(R.type, G, R.props);
  }
  function ge(R) {
    return typeof R == "object" && R !== null && R.$$typeof === a;
  }
  function ct(R) {
    var G = { "=": "=0", ":": "=2" };
    return "$" + R.replace(/[=:]/g, function(W) {
      return G[W];
    });
  }
  var _t = /\/+/g;
  function Ve(R, G) {
    return typeof R == "object" && R !== null && R.key != null ? ct("" + R.key) : G.toString(36);
  }
  function $(R) {
    switch (R.status) {
      case "fulfilled":
        return R.value;
      case "rejected":
        throw R.reason;
      default:
        switch (typeof R.status == "string" ? R.then(q, q) : (R.status = "pending", R.then(
          function(G) {
            R.status === "pending" && (R.status = "fulfilled", R.value = G);
          },
          function(G) {
            R.status === "pending" && (R.status = "rejected", R.reason = G);
          }
        )), R.status) {
          case "fulfilled":
            return R.value;
          case "rejected":
            throw R.reason;
        }
    }
    throw R;
  }
  function le(R, G, W, ee, Se) {
    var be = typeof R;
    (be === "undefined" || be === "boolean") && (R = null);
    var _e = !1;
    if (R === null) _e = !0;
    else
      switch (be) {
        case "bigint":
        case "string":
        case "number":
          _e = !0;
          break;
        case "object":
          switch (R.$$typeof) {
            case a:
            case o:
              _e = !0;
              break;
            case b:
              return _e = R._init, le(
                _e(R._payload),
                G,
                W,
                ee,
                Se
              );
          }
      }
    if (_e)
      return Se = Se(R), _e = ee === "" ? "." + Ve(R, 0) : ee, Y(Se) ? (W = "", _e != null && (W = _e.replace(_t, "$&/") + "/"), le(Se, G, W, "", function(Rt) {
        return Rt;
      })) : Se != null && (ge(Se) && (Se = Ne(
        Se,
        W + (Se.key == null || R && R.key === Se.key ? "" : ("" + Se.key).replace(
          _t,
          "$&/"
        ) + "/") + _e
      )), G.push(Se)), 1;
    _e = 0;
    var J = ee === "" ? "." : ee + ":";
    if (Y(R))
      for (var ue = 0; ue < R.length; ue++)
        ee = R[ue], be = J + Ve(ee, ue), _e += le(
          ee,
          G,
          W,
          be,
          Se
        );
    else if (ue = j(R), typeof ue == "function")
      for (R = ue.call(R), ue = 0; !(ee = R.next()).done; )
        ee = ee.value, be = J + Ve(ee, ue++), _e += le(
          ee,
          G,
          W,
          be,
          Se
        );
    else if (be === "object") {
      if (typeof R.then == "function")
        return le(
          $(R),
          G,
          W,
          ee,
          Se
        );
      throw G = String(R), Error(
        "Objects are not valid as a React child (found: " + (G === "[object Object]" ? "object with keys {" + Object.keys(R).join(", ") + "}" : G) + "). If you meant to render a collection of children, use an array instead."
      );
    }
    return _e;
  }
  function ae(R, G, W) {
    if (R == null) return R;
    var ee = [], Se = 0;
    return le(R, ee, "", "", function(be) {
      return G.call(W, be, Se++);
    }), ee;
  }
  function Te(R) {
    if (R._status === -1) {
      var G = R._result, W = G();
      W.then(
        function(ee) {
          (R._status === 0 || R._status === -1) && (R._status = 1, R._result = ee, W.status === void 0 && (W.status = "fulfilled", W.value = ee));
        },
        function(ee) {
          (R._status === 0 || R._status === -1) && (R._status = 2, R._result = ee, W.status === void 0 && (W.status = "rejected", W.reason = ee));
        }
      ), R._status === -1 && (R._status = 0, R._result = W);
    }
    if (R._status === 1) return R._result.default;
    throw R._result;
  }
  var xe = typeof reportError == "function" ? reportError : function(R) {
    if (typeof window == "object" && typeof window.ErrorEvent == "function") {
      var G = new window.ErrorEvent("error", {
        bubbles: !0,
        cancelable: !0,
        message: typeof R == "object" && R !== null && typeof R.message == "string" ? String(R.message) : String(R),
        error: R
      });
      if (!window.dispatchEvent(G)) return;
    } else if (typeof process == "object" && typeof process.emit == "function") {
      process.emit("uncaughtException", R);
      return;
    }
    console.error(R);
  };
  function ke(R) {
    var G = F.T, W = {};
    W.types = G !== null ? G.types : null, F.T = W;
    try {
      var ee = R(), Se = F.S;
      Se !== null && Se(W, ee), typeof ee == "object" && ee !== null && typeof ee.then == "function" && ee.then(q, xe);
    } catch (be) {
      xe(be);
    } finally {
      G !== null && W.types !== null && (G.types = W.types), F.T = G;
    }
  }
  function dt(R) {
    var G = F.T;
    if (G !== null) {
      var W = G.types;
      W === null ? G.types = [R] : W.indexOf(R) === -1 && W.push(R);
    } else ke(dt.bind(null, R));
  }
  var rn = {
    map: ae,
    forEach: function(R, G, W) {
      ae(
        R,
        function() {
          G.apply(this, arguments);
        },
        W
      );
    },
    count: function(R) {
      var G = 0;
      return ae(R, function() {
        G++;
      }), G;
    },
    toArray: function(R) {
      return ae(R, function(G) {
        return G;
      }) || [];
    },
    only: function(R) {
      if (!ge(R))
        throw Error(
          "React.Children.only expected to receive a single React element child."
        );
      return R;
    }
  };
  return ce.Activity = m, ce.Children = rn, ce.Component = Z, ce.Fragment = c, ce.Profiler = s, ce.PureComponent = P, ce.StrictMode = r, ce.Suspense = h, ce.ViewTransition = _, ce.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = F, ce.__COMPILER_RUNTIME = {
    __proto__: null,
    c: function(R) {
      return F.H.useMemoCache(R);
    }
  }, ce.addTransitionType = dt, ce.cache = function(R) {
    return function() {
      return R.apply(null, arguments);
    };
  }, ce.cacheSignal = function() {
    return null;
  }, ce.cloneElement = function(R, G, W) {
    if (R == null)
      throw Error(
        "The argument must be a React element, but you passed " + R + "."
      );
    var ee = U({}, R.props), Se = R.key;
    if (G != null)
      for (be in G.key !== void 0 && (Se = "" + G.key), G)
        !se.call(G, be) || be === "key" || be === "__self" || be === "__source" || be === "ref" && G.ref === void 0 || (ee[be] = G[be]);
    var be = arguments.length - 2;
    if (be === 1) ee.children = W;
    else if (1 < be) {
      for (var _e = Array(be), J = 0; J < be; J++)
        _e[J] = arguments[J + 2];
      ee.children = _e;
    }
    return Ee(R.type, Se, ee);
  }, ce.createContext = function(R) {
    return R = {
      $$typeof: p,
      _currentValue: R,
      _currentValue2: R,
      _threadCount: 0,
      Provider: null,
      Consumer: null
    }, R.Provider = R, R.Consumer = {
      $$typeof: d,
      _context: R
    }, R;
  }, ce.createElement = function(R, G, W) {
    var ee, Se = {}, be = null;
    if (G != null)
      for (ee in G.key !== void 0 && (be = "" + G.key), G)
        se.call(G, ee) && ee !== "key" && ee !== "__self" && ee !== "__source" && (Se[ee] = G[ee]);
    var _e = arguments.length - 2;
    if (_e === 1) Se.children = W;
    else if (1 < _e) {
      for (var J = Array(_e), ue = 0; ue < _e; ue++)
        J[ue] = arguments[ue + 2];
      Se.children = J;
    }
    if (R && R.defaultProps)
      for (ee in _e = R.defaultProps, _e)
        Se[ee] === void 0 && (Se[ee] = _e[ee]);
    return Ee(R, be, Se);
  }, ce.createRef = function() {
    return { current: null };
  }, ce.forwardRef = function(R) {
    return { $$typeof: v, render: R };
  }, ce.isValidElement = ge, ce.lazy = function(R) {
    return {
      $$typeof: b,
      _payload: { _status: -1, _result: R },
      _init: Te
    };
  }, ce.memo = function(R, G) {
    return {
      $$typeof: S,
      type: R,
      compare: G === void 0 ? null : G
    };
  }, ce.startTransition = ke, ce.unstable_useCacheRefresh = function() {
    return F.H.useCacheRefresh();
  }, ce.use = function(R) {
    return F.H.use(R);
  }, ce.useActionState = function(R, G, W) {
    return F.H.useActionState(R, G, W);
  }, ce.useCallback = function(R, G) {
    return F.H.useCallback(R, G);
  }, ce.useContext = function(R) {
    return F.H.useContext(R);
  }, ce.useDebugValue = function() {
  }, ce.useDeferredValue = function(R, G) {
    return F.H.useDeferredValue(R, G);
  }, ce.useEffect = function(R, G) {
    return F.H.useEffect(R, G);
  }, ce.useEffectEvent = function(R) {
    return F.H.useEffectEvent(R);
  }, ce.useId = function() {
    return F.H.useId();
  }, ce.useImperativeHandle = function(R, G, W) {
    return F.H.useImperativeHandle(R, G, W);
  }, ce.useInsertionEffect = function(R, G) {
    return F.H.useInsertionEffect(R, G);
  }, ce.useLayoutEffect = function(R, G) {
    return F.H.useLayoutEffect(R, G);
  }, ce.useMemo = function(R, G) {
    return F.H.useMemo(R, G);
  }, ce.useOptimistic = function(R, G) {
    return F.H.useOptimistic(R, G);
  }, ce.useReducer = function(R, G, W) {
    return F.H.useReducer(R, G, W);
  }, ce.useRef = function(R) {
    return F.H.useRef(R);
  }, ce.useState = function(R) {
    return F.H.useState(R);
  }, ce.useSyncExternalStore = function(R, G, W) {
    return F.H.useSyncExternalStore(
      R,
      G,
      W
    );
  }, ce.useTransition = function() {
    return F.H.useTransition();
  }, ce.version = "19.3.1", ce;
}
var gm;
function yf() {
  return gm || (gm = 1, Ds.exports = E1()), Ds.exports;
}
var zs = { exports: {} }, rt = {};
/**
 * @license React
 * react-dom.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var pm;
function _1() {
  if (pm) return rt;
  pm = 1;
  var a = yf();
  function o(b) {
    var m = "https://react.dev/errors/" + b;
    if (1 < arguments.length) {
      m += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var _ = 2; _ < arguments.length; _++)
        m += "&args[]=" + encodeURIComponent(arguments[_]);
    }
    return "Minified React error #" + b + "; visit " + m + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function c() {
  }
  var r = {
    d: {
      f: c,
      r: function() {
        throw Error(o(522));
      },
      D: c,
      C: c,
      L: c,
      m: c,
      X: c,
      S: c,
      M: c
    },
    p: 0,
    findDOMNode: null
  }, s = Symbol.for("react.portal"), d = Symbol.for("react.recoverable"), p = Symbol.for("react.optimistic_key");
  function v(b, m, _) {
    var D = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
    return {
      $$typeof: s,
      key: D == null ? null : D === p ? p : "" + D,
      children: b,
      containerInfo: m,
      implementation: _
    };
  }
  var h = a.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  function S(b, m) {
    if (b === "font") return "";
    if (typeof m == "string")
      return m === "use-credentials" ? m : "";
  }
  return rt.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = r, rt.browser = function(b) {
    return { $$typeof: d, _reason: b };
  }, rt.createPortal = function(b, m) {
    var _ = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
    if (!m || m.nodeType !== 1 && m.nodeType !== 9 && m.nodeType !== 11)
      throw Error(o(299));
    return v(b, m, null, _);
  }, rt.flushSync = function(b) {
    var m = h.T, _ = r.p;
    try {
      if (h.T = null, r.p = 2, b) return b();
    } finally {
      h.T = m, r.p = _, r.d.f();
    }
  }, rt.preconnect = function(b, m) {
    typeof b == "string" && (m ? (m = m.crossOrigin, m = typeof m == "string" ? m === "use-credentials" ? m : "" : void 0) : m = null, r.d.C(b, m));
  }, rt.prefetchDNS = function(b) {
    typeof b == "string" && r.d.D(b);
  }, rt.preinit = function(b, m) {
    if (typeof b == "string" && m && typeof m.as == "string") {
      var _ = m.as, D = S(_, m.crossOrigin), j = typeof m.integrity == "string" ? m.integrity : void 0, H = typeof m.fetchPriority == "string" ? m.fetchPriority : void 0;
      _ === "style" ? r.d.S(
        b,
        typeof m.precedence == "string" ? m.precedence : void 0,
        {
          crossOrigin: D,
          integrity: j,
          fetchPriority: H
        }
      ) : _ === "script" && r.d.X(b, {
        crossOrigin: D,
        integrity: j,
        fetchPriority: H,
        nonce: typeof m.nonce == "string" ? m.nonce : void 0
      });
    }
  }, rt.preinitModule = function(b, m) {
    if (typeof b == "string")
      if (typeof m == "object" && m !== null) {
        if (m.as == null || m.as === "script") {
          var _ = S(
            m.as,
            m.crossOrigin
          );
          r.d.M(b, {
            crossOrigin: _,
            integrity: typeof m.integrity == "string" ? m.integrity : void 0,
            nonce: typeof m.nonce == "string" ? m.nonce : void 0,
            fetchPriority: typeof m.fetchPriority == "string" ? m.fetchPriority : void 0
          });
        }
      } else m == null && r.d.M(b);
  }, rt.preload = function(b, m) {
    if (typeof b == "string" && typeof m == "object" && m !== null && typeof m.as == "string") {
      var _ = m.as, D = S(_, m.crossOrigin);
      r.d.L(b, _, {
        crossOrigin: D,
        integrity: typeof m.integrity == "string" ? m.integrity : void 0,
        nonce: typeof m.nonce == "string" ? m.nonce : void 0,
        type: typeof m.type == "string" ? m.type : void 0,
        fetchPriority: typeof m.fetchPriority == "string" ? m.fetchPriority : void 0,
        referrerPolicy: typeof m.referrerPolicy == "string" ? m.referrerPolicy : void 0,
        imageSrcSet: typeof m.imageSrcSet == "string" ? m.imageSrcSet : void 0,
        imageSizes: typeof m.imageSizes == "string" ? m.imageSizes : void 0,
        media: typeof m.media == "string" ? m.media : void 0
      });
    }
  }, rt.preloadModule = function(b, m) {
    if (typeof b == "string")
      if (m) {
        var _ = S(m.as, m.crossOrigin);
        r.d.m(b, {
          as: typeof m.as == "string" && m.as !== "script" ? m.as : void 0,
          crossOrigin: _,
          integrity: typeof m.integrity == "string" ? m.integrity : void 0,
          nonce: typeof m.nonce == "string" ? m.nonce : void 0,
          fetchPriority: typeof m.fetchPriority == "string" ? m.fetchPriority : void 0
        });
      } else r.d.m(b);
  }, rt.requestFormReset = function(b) {
    r.d.r(b);
  }, rt.unstable_batchedUpdates = function(b, m) {
    return b(m);
  }, rt.useFormState = function(b, m, _) {
    return h.H.useFormState(b, m, _);
  }, rt.useFormStatus = function() {
    return h.H.useHostTransitionStatus();
  }, rt.version = "19.3.1", rt;
}
var vm;
function Ym() {
  if (vm) return zs.exports;
  vm = 1;
  function a() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(a);
      } catch (o) {
        console.error(o);
      }
  }
  return a(), zs.exports = _1(), zs.exports;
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
var mm;
function R1() {
  if (mm) return Ki;
  mm = 1;
  var a = C1(), o = yf(), c = Ym();
  function r(e) {
    var t = "https://react.dev/errors/" + e;
    if (1 < arguments.length) {
      t += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var n = 2; n < arguments.length; n++)
        t += "&args[]=" + encodeURIComponent(arguments[n]);
    }
    return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function s(e) {
    return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11);
  }
  function d(e) {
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
  function v(e) {
    if (e.tag === 31) {
      var t = e.memoizedState;
      if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
    }
    return null;
  }
  function h(e) {
    if (d(e) !== e)
      throw Error(r(188));
  }
  function S(e) {
    var t = e.alternate;
    if (!t) {
      if (t = d(e), t === null) throw Error(r(188));
      return t !== e ? null : e;
    }
    for (var n = e, l = t; ; ) {
      var i = n.return;
      if (i === null) break;
      var u = i.alternate;
      if (u === null) {
        if (l = i.return, l !== null) {
          n = l;
          continue;
        }
        break;
      }
      if (i.child === u.child) {
        for (u = i.child; u; ) {
          if (u === n) return h(i), e;
          if (u === l) return h(i), t;
          u = u.sibling;
        }
        throw Error(r(188));
      }
      if (n.return !== l.return) n = i, l = u;
      else {
        for (var f = !1, g = i.child; g; ) {
          if (g === n) {
            f = !0, n = i, l = u;
            break;
          }
          if (g === l) {
            f = !0, l = i, n = u;
            break;
          }
          g = g.sibling;
        }
        if (!f) {
          for (g = u.child; g; ) {
            if (g === n) {
              f = !0, n = u, l = i;
              break;
            }
            if (g === l) {
              f = !0, l = u, n = i;
              break;
            }
            g = g.sibling;
          }
          if (!f) throw Error(r(189));
        }
      }
      if (n.alternate !== l) throw Error(r(190));
    }
    if (n.tag !== 3) throw Error(r(188));
    return n.stateNode.current === n ? e : t;
  }
  function b(e) {
    var t = e.tag;
    if (t === 5 || t === 26 || t === 27 || t === 6) return e;
    for (e = e.child; e !== null; ) {
      if (t = b(e), t !== null) return t;
      e = e.sibling;
    }
    return null;
  }
  function m(e, t, n, l, i, u) {
    for (; e !== null; ) {
      if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && n(e, l, i, u) || (e.tag !== 22 || e.memoizedState === null) && (t || e.tag !== 5 && e.tag !== 27) && m(
        e.child,
        t,
        n,
        l,
        i,
        u
      ))
        return !0;
      e = e.sibling;
    }
    return !1;
  }
  function _(e) {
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
  function j(e) {
    var t = [null, null], n = _(e);
    return n === null || H(
      t,
      e,
      n.child,
      { foundSelf: !1 }
    ), t;
  }
  function H(e, t, n, l) {
    for (; n !== null; ) {
      if (n === t) l.foundSelf = !0;
      else if (n.tag === 5 || n.tag === 27 || n.tag === 6) {
        if (l.foundSelf) return e[1] = n, !0;
        e[0] = n;
      } else if ((n.tag !== 22 || n.memoizedState === null) && H(
        e,
        t,
        n.child,
        l
      ))
        return !0;
      n = n.sibling;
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
        throw Error(r(559));
    }
  }
  var B = null, Z = null;
  function K(e, t, n) {
    return e === n ? !0 : e === t ? (B = e, !0) : !1;
  }
  function P(e, t, n) {
    return e === n ? (Z = e, !1) : e === t ? (Z !== null && (B = e), !0) : !1;
  }
  function N(e) {
    if (e === null) return null;
    do
      e = e === null ? null : e.return;
    while (e && e.tag !== 5 && e.tag !== 27 && e.tag !== 3);
    return e || null;
  }
  function Y(e, t, n) {
    for (var l = 0, i = e; i; i = n(i)) l++;
    i = 0;
    for (var u = t; u; u = n(u)) i++;
    for (; 0 < l - i; ) e = n(e), l--;
    for (; 0 < i - l; ) t = n(t), i--;
    for (; l--; ) {
      if (e === t || t !== null && e === t.alternate)
        return e;
      e = n(e), t = n(t);
    }
    return null;
  }
  var q = Object.assign, F = Symbol.for("react.element"), se = Symbol.for("react.transitional.element"), Ee = Symbol.for("react.portal"), Ne = Symbol.for("react.fragment"), ge = Symbol.for("react.strict_mode"), ct = Symbol.for("react.profiler"), _t = Symbol.for("react.consumer"), Ve = Symbol.for("react.context"), $ = Symbol.for("react.forward_ref"), le = Symbol.for("react.suspense"), ae = Symbol.for("react.suspense_list"), Te = Symbol.for("react.memo"), xe = Symbol.for("react.lazy"), ke = Symbol.for("react.activity"), dt = Symbol.for("react.legacy_hidden"), rn = Symbol.for("react.memo_cache_sentinel"), R = Symbol.for("react.view_transition"), G = Symbol.for("react.recoverable"), W = Symbol.iterator;
  function ee(e) {
    return e === null || typeof e != "object" ? null : (e = W && e[W] || e["@@iterator"], typeof e == "function" ? e : null);
  }
  var Se = Symbol.for("react.client.reference");
  function be(e) {
    if (e == null) return null;
    if (typeof e == "function")
      return e.$$typeof === Se ? null : e.displayName || e.name || null;
    if (typeof e == "string") return e;
    switch (e) {
      case Ne:
        return "Fragment";
      case ct:
        return "Profiler";
      case ge:
        return "StrictMode";
      case le:
        return "Suspense";
      case ae:
        return "SuspenseList";
      case ke:
        return "Activity";
      case R:
        return "ViewTransition";
    }
    if (typeof e == "object")
      switch (e.$$typeof) {
        case Ee:
          return "Portal";
        case Ve:
          return e.displayName || "Context";
        case _t:
          return (e._context.displayName || "Context") + ".Consumer";
        case $:
          var t = e.render;
          return e = e.displayName, e || (e = t.displayName || t.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
        case Te:
          return t = e.displayName || null, t !== null ? t : be(e.type) || "Memo";
        case xe:
          t = e._payload, e = e._init;
          try {
            return be(e(t));
          } catch {
          }
      }
    return null;
  }
  var _e = Array.isArray, J = o.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, ue = c.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, Rt = {
    pending: !1,
    data: null,
    method: null,
    action: null
  }, Jl = [], Fn = -1;
  function Bt(e) {
    return { current: e };
  }
  function X(e) {
    0 > Fn || (e.current = Jl[Fn], Jl[Fn] = null, Fn--);
  }
  function ne(e, t) {
    Fn++, Jl[Fn] = e.current, e.current = t;
  }
  var Je = Bt(null), cn = Bt(null), $n = Bt(null), Pi = Bt(null);
  function Wi(e, t) {
    switch (ne($n, t), ne(cn, e), ne(Je, null), t.nodeType) {
      case 9:
      case 11:
        e = (e = t.documentElement) && (e = e.namespaceURI) ? hv(e) : 0;
        break;
      default:
        if (e = t.tagName, t = t.namespaceURI)
          t = hv(t), e = yv(t, e);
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
    X(Je), ne(Je, e);
  }
  function Pl() {
    X(Je), X(cn), X($n);
  }
  function Zo(e) {
    var t = e.memoizedState;
    t !== null && (Ba._currentValue = t.memoizedState, ne(Pi, e)), t = Je.current;
    var n = yv(t, e.type);
    t !== n && (ne(cn, e), ne(Je, n));
  }
  function eu(e) {
    cn.current === e && (X(Je), X(cn)), Pi.current === e && (X(Pi), Ba._currentValue = Rt);
  }
  var Fo, Lf;
  function In(e) {
    if (Fo === void 0)
      try {
        throw Error();
      } catch (n) {
        var t = n.stack.trim().match(/\n( *(at )?)/);
        Fo = t && t[1] || "", Lf = -1 < n.stack.indexOf(`
    at`) ? " (<anonymous>)" : -1 < n.stack.indexOf("@") ? "@unknown:0:0" : "";
      }
    return `
` + Fo + e + Lf;
  }
  var $o = !1;
  function Io(e, t) {
    if (!e || $o) return "";
    $o = !0;
    var n = Error.prepareStackTrace;
    Error.prepareStackTrace = void 0;
    try {
      var l = {
        DetermineComponentFrameRoot: function() {
          try {
            if (t) {
              var L = function() {
                throw Error();
              };
              if (Object.defineProperty(L.prototype, "props", {
                set: function() {
                  throw Error();
                }
              }), typeof Reflect == "object" && Reflect.construct) {
                try {
                  Reflect.construct(L, []);
                } catch (Q) {
                  var T = Q;
                }
                Reflect.construct(e, [], L);
              } else {
                try {
                  L.call();
                } catch (Q) {
                  T = Q;
                }
                L = !1;
                try {
                  var z = Object.getOwnPropertyDescriptor(
                    e.prototype,
                    "props"
                  );
                  Object.defineProperty(e.prototype, "props", {
                    configurable: !0,
                    set: function() {
                      throw Error();
                    }
                  }), L = !0, new e();
                } finally {
                  L && (z !== void 0 ? Object.defineProperty(e.prototype, "props", z) : delete e.prototype.props);
                }
              }
            } else {
              try {
                throw Error();
              } catch (Q) {
                T = Q;
              }
              (L = e()) && typeof L.catch == "function" && L.catch(function() {
              });
            }
          } catch (Q) {
            if (Q && T && typeof Q.stack == "string")
              return [Q.stack, T.stack];
          }
          return [null, null];
        }
      };
      l.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
      var i = Object.getOwnPropertyDescriptor(
        l.DetermineComponentFrameRoot,
        "name"
      );
      i && i.configurable && Object.defineProperty(
        l.DetermineComponentFrameRoot,
        "name",
        { value: "DetermineComponentFrameRoot" }
      );
      var u = l.DetermineComponentFrameRoot(), f = u[0], g = u[1];
      if (f && g) {
        var y = f.split(`
`), w = g.split(`
`);
        for (i = l = 0; l < y.length && !y[l].includes("DetermineComponentFrameRoot"); )
          l++;
        for (; i < w.length && !w[i].includes(
          "DetermineComponentFrameRoot"
        ); )
          i++;
        if (l === y.length || i === w.length)
          for (l = y.length - 1, i = w.length - 1; 1 <= l && 0 <= i && y[l] !== w[i]; )
            i--;
        for (; 1 <= l && 0 <= i; l--, i--)
          if (y[l] !== w[i]) {
            if (l !== 1 || i !== 1)
              do
                if (l--, i--, 0 > i || y[l] !== w[i]) {
                  var M = `
` + y[l].replace(" at new ", " at ");
                  return e.displayName && M.includes("<anonymous>") && (M = M.replace("<anonymous>", e.displayName)), M;
                }
              while (1 <= l && 0 <= i);
            break;
          }
      }
    } finally {
      $o = !1, Error.prepareStackTrace = n;
    }
    return (n = e ? e.displayName || e.name : "") ? In(n) : "";
  }
  function xy(e, t) {
    switch (e.tag) {
      case 26:
      case 27:
      case 5:
        return In(e.type);
      case 16:
        return In("Lazy");
      case 13:
        return e.child !== t && t !== null ? In("Suspense Fallback") : In("Suspense");
      case 19:
        return In("SuspenseList");
      case 0:
      case 15:
        return Io(e.type, !1);
      case 11:
        return Io(e.type.render, !1);
      case 1:
        return Io(e.type, !0);
      case 31:
        return In("Activity");
      case 30:
        return In("ViewTransition");
      default:
        return "";
    }
  }
  function Bf(e) {
    try {
      var t = "", n = null;
      do
        t += xy(e, n), n = e, e = e.return;
      while (e);
      return t;
    } catch (l) {
      return `
Error generating stack: ` + l.message + `
` + l.stack;
    }
  }
  var ko = Object.prototype.hasOwnProperty, Jo = a.unstable_scheduleCallback, Po = a.unstable_cancelCallback, Cy = a.unstable_shouldYield, Ey = a.unstable_requestPaint, Tt = a.unstable_now, _y = a.unstable_getCurrentPriorityLevel, Gf = a.unstable_ImmediatePriority, qf = a.unstable_UserBlockingPriority, tu = a.unstable_NormalPriority, Ry = a.unstable_LowPriority, Yf = a.unstable_IdlePriority, Ty = a.log, Oy = a.unstable_setDisableYieldValue, Ia = null, Ot = null;
  function kn(e) {
    if (typeof Ty == "function" && Oy(e), Ot && typeof Ot.setStrictMode == "function")
      try {
        Ot.setStrictMode(Ia, e);
      } catch {
      }
  }
  var wt = Math.clz32 ? Math.clz32 : Dy, wy = Math.log, Ay = Math.LN2;
  function Dy(e) {
    return e >>>= 0, e === 0 ? 32 : 31 - (wy(e) / Ay | 0) | 0;
  }
  var nu = 256, lu = 262144, au = 4194304;
  function Ol(e) {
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
  function iu(e, t, n) {
    var l = e.pendingLanes;
    if (l === 0) return 0;
    var i = 0, u = e.suspendedLanes, f = e.pingedLanes;
    e = e.warmLanes;
    var g = l & 134217727;
    return g !== 0 ? (l = g & ~u, l !== 0 ? i = Ol(l) : (f &= g, f !== 0 ? i = Ol(f) : n || (n = g & ~e, n !== 0 && (i = Ol(n))))) : (g = l & ~u, g !== 0 ? i = Ol(g) : f !== 0 ? i = Ol(f) : n || (n = l & ~e, n !== 0 && (i = Ol(n)))), i === 0 ? 0 : t !== 0 && t !== i && (t & u) === 0 && (u = i & -i, n = t & -t, u >= n || u === 32 && (n & 4194048) !== 0) ? t : i;
  }
  function ka(e, t) {
    return (e.pendingLanes & ~(e.suspendedLanes & ~e.pingedLanes) & t) === 0;
  }
  function Kf(e, t) {
    (t & 8) !== 0 && (t |= t & 32);
    var n = e.entangledLanes;
    if (n !== 0)
      for (e = e.entanglements, n &= t; 0 < n; ) {
        var l = 31 - wt(n), i = 1 << l;
        t |= e[l], n &= ~i;
      }
    return t;
  }
  function zy(e, t) {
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
  function Xf() {
    var e = au;
    return au <<= 1, (au & 62914560) === 0 && (au = 4194304), e;
  }
  function Wo(e) {
    for (var t = [], n = 0; 31 > n; n++) t.push(e);
    return t;
  }
  function Ja(e, t) {
    e.pendingLanes |= t, t !== 268435456 && (e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0);
  }
  function My(e, t, n, l, i, u) {
    var f = e.pendingLanes;
    e.pendingLanes = n, e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0, e.expiredLanes &= n, e.entangledLanes &= n, e.errorRecoveryDisabledLanes &= n, e.shellSuspendCounter = 0;
    var g = e.entanglements, y = e.expirationTimes, w = e.hiddenUpdates;
    for (n = f & ~n; 0 < n; ) {
      var M = 31 - wt(n), L = 1 << M;
      g[M] = 0, y[M] = -1;
      var T = w[M];
      if (T !== null)
        for (w[M] = null, M = 0; M < T.length; M++) {
          var z = T[M];
          z !== null && (z.lane &= -536870913);
        }
      n &= ~L;
    }
    l !== 0 && Qf(e, l, 0), u !== 0 && i === 0 && e.tag !== 0 && (e.suspendedLanes |= u & ~(f & ~t));
  }
  function Qf(e, t, n) {
    e.pendingLanes |= t, e.suspendedLanes &= ~t;
    var l = 31 - wt(t);
    e.entangledLanes |= t, e.entanglements[l] = e.entanglements[l] | 1073741824 | n & 261930;
  }
  function Zf(e, t) {
    var n = e.entangledLanes |= t;
    for (e = e.entanglements; n; ) {
      var l = 31 - wt(n), i = 1 << l;
      i & t | e[l] & t && (e[l] |= t), n &= ~i;
    }
  }
  function Ff(e, t) {
    var n = t & -t;
    return n = (n & 42) !== 0 ? 1 : er(n), (n & (e.suspendedLanes | t)) !== 0 ? 0 : n;
  }
  function er(e) {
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
  function tr(e) {
    return e &= -e, 2 < e ? 8 < e ? (e & 134217727) !== 0 ? 32 : 268435456 : 8 : 2;
  }
  function $f() {
    var e = ue.p;
    return e !== 0 ? e : (e = window.event, e === void 0 ? 32 : tm(e.type));
  }
  function If(e, t) {
    var n = ue.p;
    try {
      return ue.p = e, t();
    } finally {
      ue.p = n;
    }
  }
  var Rn = Math.random().toString(36).slice(2), nt = "__reactFiber$" + Rn, yt = "__reactProps$" + Rn, Wl = "__reactContainer$" + Rn, kf = "__reactEvents$" + Rn, Ny = "__reactListeners$" + Rn, jy = "__reactHandles$" + Rn, Jf = "__reactResources$" + Rn, Pa = "__reactMarker$" + Rn, uu = "__reactLoad$" + Rn;
  function ou(e) {
    delete e[nt], delete e[yt], delete e[Ny], delete e[jy];
  }
  function wl(e) {
    var t;
    if (t = e[nt]) return t;
    for (var n = e.parentNode; n; ) {
      if (t = n[Wl] || n[nt]) {
        if (n = t.alternate, t.child !== null || n !== null && n.child !== null)
          for (e = Hv(e); e !== null; ) {
            if (n = e[nt]) return n;
            e = Hv(e);
          }
        return t;
      }
      e = n, n = e.parentNode;
    }
    return null;
  }
  function ea(e) {
    if (e = e[nt] || e[Wl]) {
      var t = e.tag;
      if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3)
        return e;
    }
    return null;
  }
  function Wa(e) {
    var t = e.tag;
    if (t === 5 || t === 26 || t === 27 || t === 6) return e.stateNode;
    throw Error(r(33));
  }
  function ta(e) {
    var t = e[Jf];
    return t || (t = e[Jf] = { hoistableStyles: /* @__PURE__ */ new Map(), hoistableScripts: /* @__PURE__ */ new Map() }), t;
  }
  function Pe(e) {
    e[Pa] = !0;
  }
  function Pf(e) {
    e[uu] = void 0;
  }
  var Wf = /* @__PURE__ */ new Set(), ed = {};
  function Al(e, t) {
    na(e, t), na(e + "Capture", t);
  }
  function na(e, t) {
    for (ed[e] = t, e = 0; e < t.length; e++)
      Wf.add(t[e]);
  }
  var Hy = RegExp(
    "^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"
  ), td = {}, nd = {};
  function Uy(e) {
    return ko.call(nd, e) ? !0 : ko.call(td, e) ? !1 : Hy.test(e) ? nd[e] = !0 : (td[e] = !0, !1);
  }
  var Re = !1;
  function ld() {
    var e = Re;
    return Re = !1, e;
  }
  function ru(e, t, n) {
    if (Uy(t))
      if (n === null) e.removeAttribute(t);
      else {
        switch (typeof n) {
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
        e.setAttribute(t, n);
      }
  }
  function cu(e, t, n) {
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
  function Tn(e, t, n, l) {
    if (l === null) e.removeAttribute(n);
    else {
      switch (typeof l) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          e.removeAttribute(n);
          return;
      }
      e.setAttributeNS(t, n, l);
    }
  }
  function At(e) {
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
  function ad(e) {
    var t = e.type;
    return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
  }
  function Vy(e, t, n) {
    var l = Object.getOwnPropertyDescriptor(
      e.constructor.prototype,
      t
    );
    if (!e.hasOwnProperty(t) && typeof l < "u" && typeof l.get == "function" && typeof l.set == "function") {
      var i = l.get, u = l.set;
      return Object.defineProperty(e, t, {
        configurable: !0,
        get: function() {
          return i.call(this);
        },
        set: function(f) {
          n = "" + f, u.call(this, f);
        }
      }), Object.defineProperty(e, t, {
        enumerable: l.enumerable
      }), {
        getValue: function() {
          return n;
        },
        setValue: function(f) {
          n = "" + f;
        },
        stopTracking: function() {
          e._valueTracker = null, delete e[t];
        }
      };
    }
  }
  function nr(e) {
    if (!e._valueTracker) {
      var t = ad(e) ? "checked" : "value";
      e._valueTracker = Vy(
        e,
        t,
        "" + e[t]
      );
    }
  }
  function id(e) {
    if (!e) return !1;
    var t = e._valueTracker;
    if (!t) return !0;
    var n = t.getValue(), l = "";
    return e && (l = ad(e) ? e.checked ? "true" : "false" : e.value), e = l, e !== n ? (t.setValue(e), !0) : !1;
  }
  var Ly = /[\n"\\]/g;
  function Gt(e) {
    return e.replace(
      Ly,
      function(t) {
        return "\\" + t.charCodeAt(0).toString(16) + " ";
      }
    );
  }
  function lr(e, t, n, l, i, u, f, g) {
    e.name = "", f != null && typeof f != "function" && typeof f != "symbol" && typeof f != "boolean" ? e.type = f : e.removeAttribute("type"), t != null ? f === "number" ? (t === 0 && e.value === "" || e.value != t) && (e.value = "" + At(t)) : e.value !== "" + At(t) && (e.value = "" + At(t)) : f !== "submit" && f !== "reset" || e.removeAttribute("value"), t != null ? f === "number" && e.value == t ? ar(e, At(e.value)) : ar(e, At(t)) : n != null ? ar(e, At(n)) : l != null && e.removeAttribute("value"), i == null && u != null && (e.defaultChecked = !!u), i != null && (e.checked = i && typeof i != "function" && typeof i != "symbol"), g != null && typeof g != "function" && typeof g != "symbol" && typeof g != "boolean" ? e.name = "" + At(g) : e.removeAttribute("name");
  }
  function ud(e, t, n, l, i, u, f, g) {
    if (u != null && typeof u != "function" && typeof u != "symbol" && typeof u != "boolean" && (e.type = u), t != null || n != null) {
      if (!(u !== "submit" && u !== "reset" || t != null)) {
        nr(e);
        return;
      }
      n = n != null ? "" + At(n) : "", t = t != null ? "" + At(t) : n, g || t === e.value || (e.value = t), e.defaultValue = t;
    }
    l = l ?? i, l = typeof l != "function" && typeof l != "symbol" && !!l, e.checked = g ? e.checked : !!l, e.defaultChecked = !!l, f != null && typeof f != "function" && typeof f != "symbol" && typeof f != "boolean" && (e.name = f), nr(e);
  }
  function ar(e, t) {
    e.defaultValue !== "" + t && (e.defaultValue = "" + t);
  }
  function la(e, t, n, l) {
    if (e = e.options, t) {
      t = {};
      for (var i = 0; i < n.length; i++)
        t["$" + n[i]] = !0;
      for (n = 0; n < e.length; n++)
        i = t.hasOwnProperty("$" + e[n].value), e[n].selected !== i && (e[n].selected = i), i && l && (e[n].defaultSelected = !0);
    } else {
      for (n = "" + At(n), t = null, i = 0; i < e.length; i++) {
        if (e[i].value === n) {
          e[i].selected = !0, l && (e[i].defaultSelected = !0);
          return;
        }
        t !== null || e[i].disabled || (t = e[i]);
      }
      t !== null && (t.selected = !0);
    }
  }
  function od(e, t, n) {
    if (t != null && (t = "" + At(t), t !== e.value && (e.value = t), n == null)) {
      e.defaultValue !== t && (e.defaultValue = t);
      return;
    }
    e.defaultValue = n != null ? "" + At(n) : "";
  }
  function rd(e, t, n, l) {
    if (t == null) {
      if (l != null) {
        if (n != null) throw Error(r(92));
        if (_e(l)) {
          if (1 < l.length) throw Error(r(93));
          l = l[0];
        }
        n = l;
      }
      n == null && (n = ""), t = n;
    }
    n = At(t), e.defaultValue = n, l = e.textContent, l === n && l !== "" && l !== null && (e.value = l), nr(e);
  }
  function aa(e, t) {
    if (t) {
      var n = e.firstChild;
      if (n && n === e.lastChild && n.nodeType === 3) {
        n.nodeValue = t;
        return;
      }
    }
    e.textContent = t;
  }
  var By = new Set(
    "animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(
      " "
    )
  );
  function cd(e, t, n) {
    var l = t.indexOf("--") === 0;
    n == null || typeof n == "boolean" || n === "" ? l ? e.setProperty(t, "") : t === "float" ? e.cssFloat = "" : e[t] = "" : l ? e.setProperty(t, n) : typeof n != "number" || n === 0 || By.has(t) ? t === "float" ? e.cssFloat = n : e[t] = ("" + n).trim() : e[t] = n + "px";
  }
  function sd(e, t, n) {
    if (t != null && typeof t != "object")
      throw Error(r(62));
    if (e = e.style, n != null) {
      for (var l in n)
        !n.hasOwnProperty(l) || t != null && t.hasOwnProperty(l) || (l.indexOf("--") === 0 ? e.setProperty(l, "") : l === "float" ? e.cssFloat = "" : e[l] = "", Re = !0);
      for (var i in t)
        l = t[i], t.hasOwnProperty(i) && n[i] !== l && (cd(e, i, l), Re = !0);
    } else
      for (var u in t)
        t.hasOwnProperty(u) && cd(e, u, t[u]);
  }
  function ir(e) {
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
  var Gy = /* @__PURE__ */ new Map([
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
  ]), qy = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
  function su(e) {
    return qy.test("" + e) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : e;
  }
  function sn() {
  }
  var ur = null;
  function or(e) {
    return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
  }
  var ia = null, ua = null;
  function fd(e) {
    var t = ea(e);
    if (t && (e = t.stateNode)) {
      var n = e[yt] || null;
      e: switch (e = t.stateNode, t.type) {
        case "input":
          if (lr(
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
              'input[name="' + Gt(
                "" + t
              ) + '"][type="radio"]'
            ), t = 0; t < n.length; t++) {
              var l = n[t];
              if (l !== e && l.form === e.form) {
                var i = l[yt] || null;
                if (!i) throw Error(r(90));
                lr(
                  l,
                  i.value,
                  i.defaultValue,
                  i.defaultValue,
                  i.checked,
                  i.defaultChecked,
                  i.type,
                  i.name
                );
              }
            }
            for (t = 0; t < n.length; t++)
              l = n[t], l.form === e.form && id(l);
          }
          break e;
        case "textarea":
          od(e, n.value, n.defaultValue);
          break e;
        case "select":
          t = n.value, t != null && la(e, !!n.multiple, t, !1);
      }
    }
  }
  var rr = !1;
  function dd(e, t, n) {
    if (rr) return e(t, n);
    rr = !0;
    try {
      var l = e(t);
      return l;
    } finally {
      if (rr = !1, (ia !== null || ua !== null) && (so(), ia && (t = ia, e = ua, ua = ia = null, fd(t), e)))
        for (t = 0; t < e.length; t++) fd(e[t]);
    }
  }
  function ei(e, t) {
    var n = e.stateNode;
    if (n === null) return null;
    var l = n[yt] || null;
    if (l === null) return null;
    n = l[t];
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
    if (n && typeof n != "function")
      throw Error(
        r(231, t, typeof n)
      );
    return n;
  }
  var On = !(typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u"), cr = !1;
  if (On)
    try {
      var ti = {};
      Object.defineProperty(ti, "passive", {
        get: function() {
          cr = !0;
        }
      }), window.addEventListener("test", ti, ti), window.removeEventListener("test", ti, ti);
    } catch {
      cr = !1;
    }
  var Jn = null, sr = null, fu = null;
  function gd() {
    if (fu) return fu;
    var e, t = sr, n = t.length, l, i = "value" in Jn ? Jn.value : Jn.textContent, u = i.length;
    for (e = 0; e < n && t[e] === i[e]; e++) ;
    var f = n - e;
    for (l = 1; l <= f && t[n - l] === i[u - l]; l++) ;
    return fu = i.slice(e, 1 < l ? 1 - l : void 0);
  }
  function du(e) {
    var t = e.keyCode;
    return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
  }
  function gu() {
    return !0;
  }
  function pd() {
    return !1;
  }
  function gt(e) {
    function t(n, l, i, u, f) {
      this._reactName = n, this._targetInst = i, this.type = l, this.nativeEvent = u, this.target = f, this.currentTarget = null;
      for (var g in e)
        e.hasOwnProperty(g) && (n = e[g], this[g] = n ? n(u) : u[g]);
      return this.isDefaultPrevented = (u.defaultPrevented != null ? u.defaultPrevented : u.returnValue === !1) ? gu : pd, this.isPropagationStopped = pd, this;
    }
    return q(t.prototype, {
      preventDefault: function() {
        this.defaultPrevented = !0;
        var n = this.nativeEvent;
        n && (n.preventDefault ? n.preventDefault() : typeof n.returnValue != "unknown" && (n.returnValue = !1), this.isDefaultPrevented = gu);
      },
      stopPropagation: function() {
        var n = this.nativeEvent;
        n && (n.stopPropagation ? n.stopPropagation() : typeof n.cancelBubble != "unknown" && (n.cancelBubble = !0), this.isPropagationStopped = gu);
      },
      persist: function() {
      },
      isPersistent: gu
    }), t;
  }
  var Pn = {
    eventPhase: 0,
    bubbles: 0,
    cancelable: 0,
    timeStamp: function(e) {
      return e.timeStamp || Date.now();
    },
    defaultPrevented: 0,
    isTrusted: 0
  }, pu = gt(Pn), ni = q({}, Pn, { view: 0, detail: 0 }), Yy = gt(ni), fr, dr, li, vu = q({}, ni, {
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
    getModifierState: pr,
    button: 0,
    buttons: 0,
    relatedTarget: function(e) {
      return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
    },
    movementX: function(e) {
      return "movementX" in e ? e.movementX : (e !== li && (li && e.type === "mousemove" ? (fr = e.screenX - li.screenX, dr = e.screenY - li.screenY) : dr = fr = 0, li = e), fr);
    },
    movementY: function(e) {
      return "movementY" in e ? e.movementY : dr;
    }
  }), vd = gt(vu), Ky = q({}, vu, { dataTransfer: 0 }), Xy = gt(Ky), Qy = q({}, ni, { relatedTarget: 0 }), gr = gt(Qy), Zy = q({}, Pn, {
    animationName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), Fy = gt(Zy), $y = q({}, Pn, {
    clipboardData: function(e) {
      return "clipboardData" in e ? e.clipboardData : window.clipboardData;
    }
  }), Iy = gt($y), ky = q({}, Pn, { data: 0 }), md = gt(ky), Jy = {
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
  }, Py = {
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
  }, Wy = {
    Alt: "altKey",
    Control: "ctrlKey",
    Meta: "metaKey",
    Shift: "shiftKey"
  };
  function e0(e) {
    var t = this.nativeEvent;
    return t.getModifierState ? t.getModifierState(e) : (e = Wy[e]) ? !!t[e] : !1;
  }
  function pr() {
    return e0;
  }
  var t0 = q({}, ni, {
    key: function(e) {
      if (e.key) {
        var t = Jy[e.key] || e.key;
        if (t !== "Unidentified") return t;
      }
      return e.type === "keypress" ? (e = du(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? Py[e.keyCode] || "Unidentified" : "";
    },
    code: 0,
    location: 0,
    ctrlKey: 0,
    shiftKey: 0,
    altKey: 0,
    metaKey: 0,
    repeat: 0,
    locale: 0,
    getModifierState: pr,
    charCode: function(e) {
      return e.type === "keypress" ? du(e) : 0;
    },
    keyCode: function(e) {
      return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
    },
    which: function(e) {
      return e.type === "keypress" ? du(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
    }
  }), n0 = gt(t0), l0 = q({}, vu, {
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
  }), hd = gt(l0), a0 = q({}, Pn, { submitter: 0 }), i0 = gt(a0), u0 = q({}, ni, {
    touches: 0,
    targetTouches: 0,
    changedTouches: 0,
    altKey: 0,
    metaKey: 0,
    ctrlKey: 0,
    shiftKey: 0,
    getModifierState: pr
  }), o0 = gt(u0), r0 = q({}, Pn, {
    propertyName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), c0 = gt(r0), s0 = q({}, vu, {
    deltaX: function(e) {
      return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
    },
    deltaY: function(e) {
      return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
    },
    deltaZ: 0,
    deltaMode: 0
  }), f0 = gt(s0), d0 = q({}, Pn, {
    newState: 0,
    oldState: 0,
    source: 0
  }), g0 = gt(d0), p0 = [9, 13, 27, 32], vr = On && "CompositionEvent" in window, ai = null;
  On && "documentMode" in document && (ai = document.documentMode);
  var v0 = On && "TextEvent" in window && !ai, yd = On && (!vr || ai && 8 < ai && 11 >= ai), Sd = " ", bd = !1;
  function xd(e, t) {
    switch (e) {
      case "keyup":
        return p0.indexOf(t.keyCode) !== -1;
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
  function Cd(e) {
    return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
  }
  var oa = !1;
  function m0(e, t) {
    switch (e) {
      case "compositionend":
        return Cd(t);
      case "keypress":
        return t.which !== 32 ? null : (bd = !0, Sd);
      case "textInput":
        return e = t.data, e === Sd && bd ? null : e;
      default:
        return null;
    }
  }
  function h0(e, t) {
    if (oa)
      return e === "compositionend" || !vr && xd(e, t) ? (e = gd(), fu = sr = Jn = null, oa = !1, e) : null;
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
        return yd && t.locale !== "ko" ? null : t.data;
      default:
        return null;
    }
  }
  var y0 = {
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
  function Ed(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t === "input" ? !!y0[e.type] : t === "textarea";
  }
  function _d(e, t, n, l) {
    ia ? ua ? ua.push(l) : ua = [l] : ia = l, t = ho(t, "onChange"), 0 < t.length && (n = new pu(
      "onChange",
      "change",
      null,
      n,
      l
    ), e.push({ event: n, listeners: t }));
  }
  var ii = null, ui = null;
  function S0(e) {
    fv(e, 0);
  }
  function mu(e) {
    var t = Wa(e);
    if (id(t)) return e;
  }
  function Rd(e, t) {
    if (e === "change") return t;
  }
  var Td = !1;
  if (On) {
    var mr;
    if (On) {
      var hr = "oninput" in document;
      if (!hr) {
        var Od = document.createElement("div");
        Od.setAttribute("oninput", "return;"), hr = typeof Od.oninput == "function";
      }
      mr = hr;
    } else mr = !1;
    Td = mr && (!document.documentMode || 9 < document.documentMode);
  }
  function wd() {
    ii && (ii.detachEvent("onpropertychange", Ad), ui = ii = null);
  }
  function Ad(e) {
    if (e.propertyName === "value" && mu(ui)) {
      var t = [];
      _d(
        t,
        ui,
        e,
        or(e)
      ), dd(S0, t);
    }
  }
  function b0(e, t, n) {
    e === "focusin" ? (wd(), ii = t, ui = n, ii.attachEvent("onpropertychange", Ad)) : e === "focusout" && wd();
  }
  function x0(e) {
    if (e === "selectionchange" || e === "keyup" || e === "keydown")
      return mu(ui);
  }
  function C0(e, t) {
    if (e === "click") return mu(t);
  }
  function E0(e, t) {
    if (e === "input" || e === "change")
      return mu(t);
  }
  function _0(e, t) {
    return e === t && (e !== 0 || 1 / e === 1 / t) || e !== e && t !== t;
  }
  var Dt = typeof Object.is == "function" ? Object.is : _0;
  function oi(e, t) {
    if (Dt(e, t)) return !0;
    if (typeof e != "object" || e === null || typeof t != "object" || t === null)
      return !1;
    var n = Object.keys(e), l = Object.keys(t);
    if (n.length !== l.length) return !1;
    for (l = 0; l < n.length; l++) {
      var i = n[l];
      if (!ko.call(t, i) || !Dt(e[i], t[i]))
        return !1;
    }
    return !0;
  }
  function yr(e) {
    if (e = e || (typeof document < "u" ? document : void 0), typeof e > "u") return null;
    try {
      return e.activeElement || e.body;
    } catch {
      return e.body;
    }
  }
  function Dd(e) {
    for (; e && e.firstChild; ) e = e.firstChild;
    return e;
  }
  function zd(e, t) {
    var n = Dd(e);
    e = 0;
    for (var l; n; ) {
      if (n.nodeType === 3) {
        if (l = e + n.textContent.length, e <= t && l >= t)
          return { node: n, offset: t - e };
        e = l;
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
      n = Dd(n);
    }
  }
  function Md(e, t) {
    return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? Md(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
  }
  function Nd(e) {
    e = e != null && e.ownerDocument != null && e.ownerDocument.defaultView != null ? e.ownerDocument.defaultView : window;
    for (var t = yr(e.document); t instanceof e.HTMLIFrameElement; ) {
      try {
        var n = typeof t.contentWindow.location.href == "string";
      } catch {
        n = !1;
      }
      if (n) e = t.contentWindow;
      else break;
      t = yr(e.document);
    }
    return t;
  }
  function Sr(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
  }
  var R0 = On && "documentMode" in document && 11 >= document.documentMode, ra = null, br = null, ri = null, xr = !1;
  function jd(e, t, n) {
    var l = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
    xr || ra == null || ra !== yr(l) || (l = ra, "selectionStart" in l && Sr(l) ? l = { start: l.selectionStart, end: l.selectionEnd } : (l = (l.ownerDocument && l.ownerDocument.defaultView || window).getSelection(), l = {
      anchorNode: l.anchorNode,
      anchorOffset: l.anchorOffset,
      focusNode: l.focusNode,
      focusOffset: l.focusOffset
    }), ri && oi(ri, l) || (ri = l, l = ho(br, "onSelect"), 0 < l.length && (t = new pu(
      "onSelect",
      "select",
      null,
      t,
      n
    ), e.push({ event: t, listeners: l }), t.target = ra)));
  }
  function Dl(e, t) {
    var n = {};
    return n[e.toLowerCase()] = t.toLowerCase(), n["Webkit" + e] = "webkit" + t, n["Moz" + e] = "moz" + t, n;
  }
  var ca = {
    animationend: Dl("Animation", "AnimationEnd"),
    animationiteration: Dl("Animation", "AnimationIteration"),
    animationstart: Dl("Animation", "AnimationStart"),
    transitionrun: Dl("Transition", "TransitionRun"),
    transitionstart: Dl("Transition", "TransitionStart"),
    transitioncancel: Dl("Transition", "TransitionCancel"),
    transitionend: Dl("Transition", "TransitionEnd")
  }, Cr = {}, Hd = {};
  On && (Hd = document.createElement("div").style, "AnimationEvent" in window || (delete ca.animationend.animation, delete ca.animationiteration.animation, delete ca.animationstart.animation), "TransitionEvent" in window || delete ca.transitionend.transition);
  function zl(e) {
    if (Cr[e]) return Cr[e];
    if (!ca[e]) return e;
    var t = ca[e], n;
    for (n in t)
      if (t.hasOwnProperty(n) && n in Hd)
        return Cr[e] = t[n];
    return e;
  }
  var Ud = zl("animationend"), Vd = zl("animationiteration"), Ld = zl("animationstart"), T0 = zl("transitionrun"), O0 = zl("transitionstart"), w0 = zl("transitioncancel"), Bd = zl("transitionend"), Gd = /* @__PURE__ */ new Map(), Er = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(
    " "
  );
  Er.push("scrollEnd");
  function Pt(e, t) {
    Gd.set(e, t), Al(t, [e]);
  }
  var A0 = 0;
  function wn(e, t) {
    if (e.name != null && e.name !== "auto") return e.name;
    if (t.autoName !== null) return t.autoName;
    e = nn.identifierPrefix;
    var n = A0++;
    return e = "_" + e + "t_" + n.toString(32) + "_", t.autoName = e;
  }
  function qd(e) {
    if (e == null || typeof e == "string")
      return e;
    var t = null, n = Aa;
    if (n !== null)
      for (var l = 0; l < n.length; l++) {
        var i = e[n[l]];
        if (i != null) {
          if (i === "none") return "none";
          t = t == null ? i : t + (" " + i);
        }
      }
    return t ?? e.default;
  }
  function An(e, t) {
    return e = qd(e), t = qd(t), t == null ? e === "auto" ? null : e : t === "auto" ? null : t;
  }
  var hu = typeof reportError == "function" ? reportError : function(e) {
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
  }, qt = [], sa = 0, _r = 0;
  function yu() {
    for (var e = sa, t = _r = sa = 0; t < e; ) {
      var n = qt[t];
      qt[t++] = null;
      var l = qt[t];
      qt[t++] = null;
      var i = qt[t];
      qt[t++] = null;
      var u = qt[t];
      if (qt[t++] = null, l !== null && i !== null) {
        var f = l.pending;
        f === null ? i.next = i : (i.next = f.next, f.next = i), l.pending = i;
      }
      u !== 0 && Yd(n, i, u);
    }
  }
  function Su(e, t, n, l) {
    qt[sa++] = e, qt[sa++] = t, qt[sa++] = n, qt[sa++] = l, _r |= l, e.lanes |= l, e = e.alternate, e !== null && (e.lanes |= l);
  }
  function Rr(e, t, n, l) {
    return Su(e, t, n, l), bu(e);
  }
  function Ml(e, t) {
    return Su(e, null, null, t), bu(e);
  }
  function Yd(e, t, n) {
    e.lanes |= n;
    var l = e.alternate;
    l !== null && (l.lanes |= n);
    for (var i = !1, u = e.return; u !== null; )
      u.childLanes |= n, l = u.alternate, l !== null && (l.childLanes |= n), u.tag === 22 && (e = u.stateNode, e === null || e._visibility & 1 || (i = !0)), e = u, u = u.return;
    return e.tag === 3 ? (u = e.stateNode, i && t !== null && (i = 31 - wt(n), e = u.hiddenUpdates, l = e[i], l === null ? e[i] = [t] : l.push(t), t.lane = n | 536870912), u) : null;
  }
  function bu(e) {
    if (50 < Di)
      throw Di = 0, co = null, Error(r(185));
    for (var t = e.return; t !== null; )
      e = t, t = e.return;
    return e.tag === 3 ? e.stateNode : null;
  }
  var fa = {};
  function D0(e, t, n, l) {
    this.tag = e, this.key = n, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = l, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
  }
  function St(e, t, n, l) {
    return new D0(e, t, n, l);
  }
  function Tr(e) {
    return e = e.prototype, !(!e || !e.isReactComponent);
  }
  function Dn(e, t) {
    var n = e.alternate;
    return n === null ? (n = St(
      e.tag,
      t,
      e.key,
      e.mode
    ), n.elementType = e.elementType, n.type = e.type, n.stateNode = e.stateNode, n.alternate = e, e.alternate = n) : (n.pendingProps = t, n.type = e.type, n.flags = 0, n.subtreeFlags = 0, n.deletions = null), n.flags = e.flags & 1206910976, n.childLanes = e.childLanes, n.lanes = e.lanes, n.child = e.child, n.memoizedProps = e.memoizedProps, n.memoizedState = e.memoizedState, n.updateQueue = e.updateQueue, t = e.dependencies, n.dependencies = t === null ? null : { lanes: t.lanes, firstContext: t.firstContext }, n.sibling = e.sibling, n.index = e.index, n.ref = e.ref, n.refCleanup = e.refCleanup, n;
  }
  function Kd(e, t) {
    e.flags &= 1206910978;
    var n = e.alternate;
    return n === null ? (e.childLanes = 0, e.lanes = t, e.child = null, e.subtreeFlags = 0, e.memoizedProps = null, e.memoizedState = null, e.updateQueue = null, e.dependencies = null, e.stateNode = null) : (e.childLanes = n.childLanes, e.lanes = n.lanes, e.child = n.child, e.subtreeFlags = 0, e.deletions = null, e.memoizedProps = n.memoizedProps, e.memoizedState = n.memoizedState, e.updateQueue = n.updateQueue, e.type = n.type, t = n.dependencies, e.dependencies = t === null ? null : {
      lanes: t.lanes,
      firstContext: t.firstContext
    }), e;
  }
  function xu(e, t, n, l, i, u) {
    var f = 0;
    if (l = e, typeof l == "function") Tr(l) && (f = 1);
    else if (typeof l == "string")
      f = a1(
        e,
        n,
        Je.current
      ) ? 26 : e === "html" || e === "head" || e === "body" ? 27 : 5;
    else
      e: switch (l) {
        case ke:
          return e = St(31, n, t, i), e.elementType = ke, e.lanes = u, e;
        case Ne:
          return Nl(n.children, i, u, t);
        case ge:
          f = 8, i |= 24;
          break;
        case ct:
          return e = St(12, n, t, i | 2), e.elementType = ct, e.lanes = u, e;
        case le:
          return e = St(13, n, t, i), e.elementType = le, e.lanes = u, e;
        case ae:
          return e = St(19, n, t, i), e.elementType = ae, e.lanes = u, e;
        case dt:
        case R:
          return e = i | 32, e = St(30, n, t, e), e.elementType = R, e.lanes = u, e.stateNode = {
            autoName: null,
            paired: null,
            clones: null,
            ref: null
          }, e;
        default:
          if (typeof l == "object" && l !== null)
            switch (l.$$typeof) {
              case Ve:
                f = 10;
                break e;
              case _t:
                f = 9;
                break e;
              case $:
                f = 11;
                break e;
              case Te:
                f = 14;
                break e;
              case xe:
                f = 16, l = null;
                break e;
            }
          f = 29, n = Error(
            r(130, e === null ? "null" : typeof e, "")
          ), l = null;
      }
    return t = St(f, n, t, i), t.elementType = e, t.type = l, t.lanes = u, t;
  }
  function Nl(e, t, n, l) {
    return e = St(7, e, l, t), e.lanes = n, e;
  }
  function Or(e, t, n) {
    return e = St(6, e, null, t), e.lanes = n, e;
  }
  function Xd(e) {
    var t = St(18, null, null, 0);
    return t.stateNode = e, t;
  }
  function wr(e, t, n) {
    return t = St(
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
  var Qd = /* @__PURE__ */ new WeakMap();
  function Yt(e, t) {
    if (typeof e == "object" && e !== null) {
      var n = Qd.get(e);
      return n !== void 0 ? n : (t = {
        value: e,
        source: t,
        stack: Bf(t)
      }, Qd.set(e, t), t);
    }
    return {
      value: e,
      source: t,
      stack: Bf(t)
    };
  }
  var da = [], ga = 0, Cu = null, ci = 0, Kt = [], Xt = 0, Wn = null, fn = 1, dn = "";
  function zn(e, t) {
    da[ga++] = ci, da[ga++] = Cu, Cu = e, ci = t;
  }
  function Zd(e, t, n) {
    Kt[Xt++] = fn, Kt[Xt++] = dn, Kt[Xt++] = Wn, Wn = e;
    var l = fn;
    e = dn;
    var i = 32 - wt(l) - 1;
    l &= ~(1 << i), n += 1;
    var u = 32 - wt(t) + i;
    if (30 < u) {
      var f = i - i % 5;
      u = (l & (1 << f) - 1).toString(32), l >>= f, i -= f, fn = 1 << 32 - wt(t) + i | n << i | l, dn = u + e;
    } else
      fn = 1 << u | n << i | l, dn = e;
  }
  function Eu(e) {
    e.return !== null && (zn(e, 1), Zd(e, 1, 0));
  }
  function Ar(e) {
    for (; e === Cu; )
      Cu = da[--ga], da[ga] = null, ci = da[--ga], da[ga] = null;
    for (; e === Wn; )
      Wn = Kt[--Xt], Kt[Xt] = null, dn = Kt[--Xt], Kt[Xt] = null, fn = Kt[--Xt], Kt[Xt] = null;
  }
  function Fd(e, t) {
    Kt[Xt++] = fn, Kt[Xt++] = dn, Kt[Xt++] = Wn, fn = t.id, dn = t.overflow, Wn = e;
  }
  var We = null, He = null, pe = !1, el = null, Qt = !1, Dr = Error(r(519));
  function tl(e) {
    var t = Error(
      r(
        418,
        1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML",
        ""
      )
    );
    throw si(Yt(t, e)), Dr;
  }
  function $d(e) {
    var t = e.stateNode, n = e.type, l = e.memoizedProps;
    switch (t[nt] = e, t[yt] = l, n) {
      case "dialog":
        me("cancel", t), me("close", t);
        break;
      case "iframe":
      case "object":
      case "embed":
        me("load", t);
        break;
      case "video":
      case "audio":
        for (n = 0; n < Mi.length; n++)
          me(Mi[n], t);
        break;
      case "source":
        me("error", t);
        break;
      case "img":
      case "image":
      case "link":
        me("error", t), me("load", t);
        break;
      case "details":
        me("toggle", t);
        break;
      case "input":
        me("invalid", t), ud(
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
        me("invalid", t);
        break;
      case "textarea":
        me("invalid", t), rd(t, l.value, l.defaultValue, l.children);
    }
    n = l.children, typeof n != "string" && typeof n != "number" && typeof n != "bigint" || t.textContent === "" + n || l.suppressHydrationWarning === !0 || vv(t.textContent, n) ? (l.popover != null && (me("beforetoggle", t), me("toggle", t)), l.onScroll != null && me("scroll", t), l.onScrollEnd != null && me("scrollend", t), l.onClick != null && (t.onclick = sn), t = !0) : t = !1, t || tl(e, !0);
  }
  function _u(e) {
    for (We = e.return; We; )
      switch (We.tag) {
        case 5:
        case 31:
        case 13:
          Qt = !1;
          return;
        case 27:
        case 3:
          Qt = !0;
          return;
        default:
          We = We.return;
      }
  }
  function pa(e) {
    if (e !== We) return !1;
    if (!pe) return _u(e), pe = !0, !1;
    var t = e.tag, n;
    if ((n = t !== 3 && t !== 27) && ((n = t === 5) && (n = e.type, n = !(n !== "form" && n !== "button") || us(e.type, e.memoizedProps)), n = !n), n && He && tl(e), _u(e), t === 13) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(r(317));
      He = jv(e);
    } else if (t === 31) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(r(317));
      He = jv(e);
    } else
      t === 27 ? (t = He, hl(e.type) ? (e = vs, vs = null, He = e) : He = t) : He = We ? Ft(e.stateNode.nextSibling) : null;
    return !0;
  }
  function jl() {
    He = We = null, pe = !1;
  }
  function zr() {
    var e = el;
    return e !== null && (Ct === null ? Ct = e : Ct.push.apply(
      Ct,
      e
    ), el = null), e;
  }
  function si(e) {
    el === null ? el = [e] : el.push(e);
  }
  var Mr = Bt(null), Hl = null, Mn = null;
  function nl(e, t, n) {
    ne(Mr, t._currentValue), t._currentValue = n;
  }
  function Nn(e) {
    e._currentValue = Mr.current, X(Mr);
  }
  function Ru(e, t, n) {
    for (; e !== null; ) {
      var l = e.alternate;
      if ((e.childLanes & t) !== t ? (e.childLanes |= t, l !== null && (l.childLanes |= t)) : l !== null && (l.childLanes & t) !== t && (l.childLanes |= t), e === n) break;
      e = e.return;
    }
  }
  function Nr(e, t, n, l) {
    var i = e.child;
    for (i !== null && (i.return = e); i !== null; ) {
      var u = i.dependencies;
      if (u !== null) {
        var f = i.child;
        u = u.firstContext;
        e: for (; u !== null; ) {
          var g = u;
          u = i;
          for (var y = 0; y < t.length; y++)
            if (g.context === t[y]) {
              u.lanes |= n, g = u.alternate, g !== null && (g.lanes |= n), Ru(
                u.return,
                n,
                e
              ), l || (f = null);
              break e;
            }
          u = g.next;
        }
      } else if (i.tag === 18) {
        if (f = i.return, f === null) throw Error(r(341));
        f.lanes |= n, u = f.alternate, u !== null && (u.lanes |= n), Ru(f, n, e), f = null;
      } else
        i.tag === 13 && i.memoizedState !== null && i.memoizedState.dehydrated === null ? (i.lanes |= n, f = i.alternate, f !== null && (f.lanes |= n), Ru(
          i.return,
          n,
          e
        ), f = i.child, f = f !== null ? f.sibling : null) : f = i.child;
      if (f !== null) f.return = i;
      else
        for (f = i; f !== null; ) {
          if (f === e) {
            f = null;
            break;
          }
          if (i = f.sibling, i !== null) {
            i.return = f.return, f = i;
            break;
          }
          f = f.return;
        }
      i = f;
    }
  }
  function Ul(e, t, n, l) {
    e = null;
    for (var i = t, u = !1; i !== null; ) {
      if (!u) {
        if ((i.flags & 524288) !== 0) u = !0;
        else if ((i.flags & 262144) !== 0) break;
      }
      if (i.tag === 10) {
        var f = i.alternate;
        if (f === null) throw Error(r(387));
        if (f = f.memoizedProps, f !== null) {
          var g = i.type;
          Dt(i.pendingProps.value, f.value) || (e !== null ? e.push(g) : e = [g]);
        }
      } else if (i === Pi.current) {
        if (f = i.alternate, f === null) throw Error(r(387));
        f.memoizedState.memoizedState !== i.memoizedState.memoizedState && (e !== null ? e.push(Ba) : e = [Ba]);
      }
      i = i.return;
    }
    return e !== null && Nr(
      t,
      e,
      n,
      l
    ), t.flags |= 262144, e !== null;
  }
  function Tu(e) {
    for (e = e.firstContext; e !== null; ) {
      if (!Dt(
        e.context._currentValue,
        e.memoizedValue
      ))
        return !0;
      e = e.next;
    }
    return !1;
  }
  function Vl(e) {
    Hl = e, Mn = null, e = e.dependencies, e !== null && (e.firstContext = null);
  }
  function lt(e) {
    return Id(Hl, e);
  }
  function Ou(e, t) {
    return Hl === null && Vl(e), Id(e, t);
  }
  function Id(e, t) {
    var n = t._currentValue;
    if (t = { context: t, memoizedValue: n, next: null }, Mn === null) {
      if (e === null) throw Error(r(308));
      Mn = t, e.dependencies = { lanes: 0, firstContext: t }, e.flags |= 524288;
    } else Mn = Mn.next = t;
    return n;
  }
  var z0 = typeof AbortController < "u" ? AbortController : function() {
    var e = [], t = this.signal = {
      aborted: !1,
      addEventListener: function(n, l) {
        e.push(l);
      }
    };
    this.abort = function() {
      t.aborted = !0, e.forEach(function(n) {
        return n();
      });
    };
  }, M0 = a.unstable_scheduleCallback, N0 = a.unstable_NormalPriority, Ke = {
    $$typeof: Ve,
    Consumer: null,
    Provider: null,
    _currentValue: null,
    _currentValue2: null,
    _threadCount: 0
  };
  function jr() {
    return {
      controller: new z0(),
      data: /* @__PURE__ */ new Map(),
      refCount: 0
    };
  }
  function fi(e) {
    e.refCount--, e.refCount === 0 && M0(N0, function() {
      e.controller.abort();
    });
  }
  function kd(e, t) {
    if ((e.pendingLanes & 4194048) !== 0) {
      var n = e.transitionTypes;
      for (n === null && (n = e.transitionTypes = []), e = 0; e < t.length; e++) {
        var l = t[e];
        n.indexOf(l) === -1 && n.push(l);
      }
    }
  }
  var di = null;
  function j0(e) {
    var t = e.transitionTypes;
    return e.transitionTypes = null, t;
  }
  var gi = null, Hr = 0, Ll = 0, va = null;
  function H0(e, t) {
    if (gi === null) {
      var n = gi = [];
      Hr = 0, Ll = Jc(), va = {
        status: "pending",
        value: void 0,
        then: function(l) {
          n.push(l);
        }
      };
    }
    return Hr++, t.then(Jd, Jd), t;
  }
  function Jd() {
    if (--Hr === 0 && (di = null, gi !== null)) {
      va !== null && (va.status = "fulfilled");
      var e = gi;
      gi = null, Ll = 0, va = null;
      for (var t = 0; t < e.length; t++) (0, e[t])();
    }
  }
  function U0(e, t) {
    var n = [], l = {
      status: "pending",
      value: null,
      reason: null,
      then: function(i) {
        n.push(i);
      }
    };
    return e.then(
      function() {
        l.status = "fulfilled", l.value = t;
        for (var i = 0; i < n.length; i++) (0, n[i])(t);
      },
      function(i) {
        for (l.status = "rejected", l.reason = i, i = 0; i < n.length; i++)
          (0, n[i])(void 0);
      }
    ), l;
  }
  var Pd = J.S;
  J.S = function(e, t) {
    if (Xp = Tt(), typeof t == "object" && t !== null && typeof t.then == "function" && H0(e, t), di !== null)
      for (var n = Na; n !== null; )
        kd(n, di), n = n.next;
    if (n = e.types, n !== null) {
      for (var l = Na; l !== null; )
        kd(l, n), l = l.next;
      if (Ll !== 0) {
        l = di, l === null && (l = di = []);
        for (var i = 0; i < n.length; i++) {
          var u = n[i];
          l.indexOf(u) === -1 && l.push(u);
        }
      }
    }
    Pd !== null && Pd(e, t);
  };
  var Bl = Bt(null);
  function Ur() {
    var e = Bl.current;
    return e !== null ? e : je.pooledCache;
  }
  function wu(e, t) {
    t === null ? ne(Bl, Bl.current) : ne(Bl, t.pool);
  }
  function Wd() {
    var e = Ur();
    return e === null ? null : { parent: Ke._currentValue, pool: e };
  }
  var ma = Error(r(460)), Vr = Error(r(474)), Au = Error(r(542)), Du = { then: function() {
  } };
  function eg(e) {
    return e = e.status, e === "fulfilled" || e === "rejected";
  }
  function tg(e, t, n) {
    switch (n = e[n], n === void 0 ? e.push(t) : n !== t && (t.then(sn, sn), t = n), t.status) {
      case "fulfilled":
        return t.value;
      case "rejected":
        throw e = t.reason, lg(e), e === void 0 && !("reason" in t) ? Error(r(600)) : e;
      default:
        if (typeof t.status == "string") t.then(sn, sn);
        else {
          if (e = je, e !== null && 100 < e.shellSuspendCounter)
            throw Error(r(482));
          e = t, e.status = "pending", e.then(
            function(l) {
              if (t.status === "pending") {
                var i = t;
                i.status = "fulfilled", i.value = l;
              }
            },
            function(l) {
              if (t.status === "pending") {
                var i = t;
                i.status = "rejected", i.reason = l;
              }
            }
          );
        }
        switch (t.status) {
          case "fulfilled":
            return t.value;
          case "rejected":
            throw e = t.reason, lg(e), e;
        }
        throw ql = t, ma;
    }
  }
  function Gl(e) {
    try {
      var t = e._init;
      return t(e._payload);
    } catch (n) {
      throw n !== null && typeof n == "object" && typeof n.then == "function" ? (ql = n, ma) : n;
    }
  }
  var ql = null;
  function ng() {
    if (ql === null) throw Error(r(459));
    var e = ql;
    return ql = null, e;
  }
  function lg(e) {
    if (e === ma || e === Au)
      throw Error(r(483));
  }
  var ha = null, pi = 0;
  function zu(e) {
    var t = pi;
    return pi += 1, ha === null && (ha = []), tg(ha, e, t);
  }
  function ll(e, t) {
    t = t.props.ref, e.ref = t !== void 0 ? t : null;
  }
  function Mu(e, t) {
    throw t.$$typeof === F ? Error(r(525)) : (e = Object.prototype.toString.call(t), Error(
      r(
        31,
        e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e
      )
    ));
  }
  function ag(e) {
    function t(O, E) {
      if (e) {
        var A = O.deletions;
        A === null ? (O.deletions = [E], O.flags |= 16) : A.push(E);
      }
    }
    function n(O, E) {
      if (!e) return null;
      for (; E !== null; )
        t(O, E), E = E.sibling;
      return null;
    }
    function l(O) {
      for (var E = /* @__PURE__ */ new Map(); O !== null; )
        O.key === null ? E.set(O.index, O) : E.set(O.key, O), O = O.sibling;
      return E;
    }
    function i(O, E) {
      return O = Dn(O, E), O.index = 0, O.sibling = null, O;
    }
    function u(O, E, A) {
      return O.index = A, e ? (A = O.alternate, A !== null ? (A = A.index, A < E ? (O.flags |= 2, E) : A) : (O.flags |= 134217730, E)) : (O.flags |= 1048576, E);
    }
    function f(O) {
      return e && O.alternate === null && (O.flags |= 134217730), O;
    }
    function g(O, E, A, V) {
      return E === null || E.tag !== 6 ? (E = Or(A, O.mode, V), E.return = O, E) : (E = i(E, A), E.return = O, E);
    }
    function y(O, E, A, V) {
      var I = A.type;
      return I === Ne ? (O = M(
        O,
        E,
        A.props.children,
        V,
        A.key
      ), ll(O, A), O) : E !== null && (E.elementType === I || typeof I == "object" && I !== null && I.$$typeof === xe && Gl(I) === E.type) ? (E = i(E, A.props), ll(E, A), E.return = O, E) : (E = xu(
        A.type,
        A.key,
        A.props,
        null,
        O.mode,
        V
      ), ll(E, A), E.return = O, E);
    }
    function w(O, E, A, V) {
      return E === null || E.tag !== 4 || E.stateNode.containerInfo !== A.containerInfo || E.stateNode.implementation !== A.implementation ? (E = wr(A, O.mode, V), E.return = O, E) : (E = i(E, A.children || []), E.return = O, E);
    }
    function M(O, E, A, V, I) {
      return E === null || E.tag !== 7 ? (E = Nl(
        A,
        O.mode,
        V,
        I
      ), E.return = O, E) : (E = i(E, A), E.return = O, E);
    }
    function L(O, E, A) {
      if (typeof E == "string" && E !== "" || typeof E == "number" || typeof E == "bigint")
        return E = Or(
          "" + E,
          O.mode,
          A
        ), E.return = O, E;
      if (typeof E == "object" && E !== null) {
        switch (E.$$typeof) {
          case se:
            return A = xu(
              E.type,
              E.key,
              E.props,
              null,
              O.mode,
              A
            ), ll(A, E), A.return = O, A;
          case Ee:
            return E = wr(
              E,
              O.mode,
              A
            ), E.return = O, E;
          case xe:
            return E = Gl(E), L(O, E, A);
        }
        if (_e(E) || ee(E))
          return E = Nl(
            E,
            O.mode,
            A,
            null
          ), E.return = O, E;
        if (typeof E.then == "function")
          return L(O, zu(E), A);
        if (E.$$typeof === Ve)
          return L(
            O,
            Ou(O, E),
            A
          );
        Mu(O, E);
      }
      return null;
    }
    function T(O, E, A, V) {
      var I = E !== null ? E.key : null;
      if (typeof A == "string" && A !== "" || typeof A == "number" || typeof A == "bigint")
        return I !== null ? null : g(O, E, "" + A, V);
      if (typeof A == "object" && A !== null) {
        switch (A.$$typeof) {
          case se:
            return A.key === I ? y(O, E, A, V) : null;
          case Ee:
            return A.key === I ? w(O, E, A, V) : null;
          case xe:
            return A = Gl(A), T(O, E, A, V);
        }
        if (_e(A) || ee(A))
          return I !== null ? null : M(O, E, A, V, null);
        if (typeof A.then == "function")
          return T(
            O,
            E,
            zu(A),
            V
          );
        if (A.$$typeof === Ve)
          return T(
            O,
            E,
            Ou(O, A),
            V
          );
        Mu(O, A);
      }
      return null;
    }
    function z(O, E, A, V, I) {
      if (typeof V == "string" && V !== "" || typeof V == "number" || typeof V == "bigint")
        return O = O.get(A) || null, g(E, O, "" + V, I);
      if (typeof V == "object" && V !== null) {
        switch (V.$$typeof) {
          case se:
            return O = O.get(
              V.key === null ? A : V.key
            ) || null, y(E, O, V, I);
          case Ee:
            return O = O.get(
              V.key === null ? A : V.key
            ) || null, w(E, O, V, I);
          case xe:
            return V = Gl(V), z(
              O,
              E,
              A,
              V,
              I
            );
        }
        if (_e(V) || ee(V))
          return O = O.get(A) || null, M(E, O, V, I, null);
        if (typeof V.then == "function")
          return z(
            O,
            E,
            A,
            zu(V),
            I
          );
        if (V.$$typeof === Ve)
          return z(
            O,
            E,
            A,
            Ou(E, V),
            I
          );
        Mu(E, V);
      }
      return null;
    }
    function Q(O, E, A, V) {
      for (var I = null, ye = null, te = E, ie = E = 0, Ze = null; te !== null && ie < A.length; ie++) {
        te.index > ie ? (Ze = te, te = null) : Ze = te.sibling;
        var Ce = T(
          O,
          te,
          A[ie],
          V
        );
        if (Ce === null) {
          te === null && (te = Ze);
          break;
        }
        e && te && Ce.alternate === null && t(O, te), E = u(Ce, E, ie), ye === null ? I = Ce : ye.sibling = Ce, ye = Ce, te = Ze;
      }
      if (ie === A.length)
        return n(O, te), pe && zn(O, ie), I;
      if (te === null) {
        for (; ie < A.length; ie++)
          te = L(O, A[ie], V), te !== null && (E = u(
            te,
            E,
            ie
          ), ye === null ? I = te : ye.sibling = te, ye = te);
        return pe && zn(O, ie), I;
      }
      for (te = l(te); ie < A.length; ie++)
        Ze = z(
          te,
          O,
          ie,
          A[ie],
          V
        ), Ze !== null && (e && (Ce = Ze.alternate, Ce !== null && te.delete(Ce.key === null ? ie : Ce.key)), E = u(
          Ze,
          E,
          ie
        ), ye === null ? I = Ze : ye.sibling = Ze, ye = Ze);
      return e && te.forEach(function(Cl) {
        return t(O, Cl);
      }), pe && zn(O, ie), I;
    }
    function k(O, E, A, V) {
      if (A == null) throw Error(r(151));
      for (var I = null, ye = null, te = E, ie = E = 0, Ze = null, Ce = A.next(); te !== null && !Ce.done; ie++, Ce = A.next()) {
        te.index > ie ? (Ze = te, te = null) : Ze = te.sibling;
        var Cl = T(O, te, Ce.value, V);
        if (Cl === null) {
          te === null && (te = Ze);
          break;
        }
        e && te && Cl.alternate === null && t(O, te), E = u(Cl, E, ie), ye === null ? I = Cl : ye.sibling = Cl, ye = Cl, te = Ze;
      }
      if (Ce.done)
        return n(O, te), pe && zn(O, ie), I;
      if (te === null) {
        for (; !Ce.done; ie++, Ce = A.next())
          Ce = L(O, Ce.value, V), Ce !== null && (E = u(Ce, E, ie), ye === null ? I = Ce : ye.sibling = Ce, ye = Ce);
        return pe && zn(O, ie), I;
      }
      for (te = l(te); !Ce.done; ie++, Ce = A.next())
        Ce = z(te, O, ie, Ce.value, V), Ce !== null && (e && (Ze = Ce.alternate, Ze !== null && te.delete(
          Ze.key === null ? ie : Ze.key
        )), E = u(Ce, E, ie), ye === null ? I = Ce : ye.sibling = Ce, ye = Ce);
      return e && te.forEach(function(m1) {
        return t(O, m1);
      }), pe && zn(O, ie), I;
    }
    function de(O, E, A, V) {
      if (typeof A == "object" && A !== null && A.type === Ne && A.key === null && A.props.ref === void 0 && (A = A.props.children), typeof A == "object" && A !== null) {
        switch (A.$$typeof) {
          case se:
            e: {
              for (var I = A.key; E !== null; ) {
                if (E.key === I) {
                  if (I = A.type, I === Ne) {
                    if (E.tag === 7) {
                      n(
                        O,
                        E.sibling
                      ), V = i(
                        E,
                        A.props.children
                      ), ll(V, A), V.return = O, O = V;
                      break e;
                    }
                  } else if (E.elementType === I || typeof I == "object" && I !== null && I.$$typeof === xe && Gl(I) === E.type) {
                    n(
                      O,
                      E.sibling
                    ), V = i(E, A.props), ll(V, A), V.return = O, O = V;
                    break e;
                  }
                  n(O, E);
                  break;
                } else t(O, E);
                E = E.sibling;
              }
              A.type === Ne ? (V = Nl(
                A.props.children,
                O.mode,
                V,
                A.key
              ), ll(V, A), V.return = O, O = V) : (V = xu(
                A.type,
                A.key,
                A.props,
                null,
                O.mode,
                V
              ), ll(V, A), V.return = O, O = V);
            }
            return f(O);
          case Ee:
            e: {
              for (I = A.key; E !== null; ) {
                if (E.key === I)
                  if (E.tag === 4 && E.stateNode.containerInfo === A.containerInfo && E.stateNode.implementation === A.implementation) {
                    n(
                      O,
                      E.sibling
                    ), V = i(E, A.children || []), V.return = O, O = V;
                    break e;
                  } else {
                    n(O, E);
                    break;
                  }
                else t(O, E);
                E = E.sibling;
              }
              V = wr(A, O.mode, V), V.return = O, O = V;
            }
            return f(O);
          case xe:
            return A = Gl(A), de(
              O,
              E,
              A,
              V
            );
        }
        if (_e(A))
          return Q(
            O,
            E,
            A,
            V
          );
        if (ee(A)) {
          if (I = ee(A), typeof I != "function") throw Error(r(150));
          return A = I.call(A), k(
            O,
            E,
            A,
            V
          );
        }
        if (typeof A.then == "function")
          return de(
            O,
            E,
            zu(A),
            V
          );
        if (A.$$typeof === Ve)
          return de(
            O,
            E,
            Ou(O, A),
            V
          );
        Mu(O, A);
      }
      return typeof A == "string" && A !== "" || typeof A == "number" || typeof A == "bigint" ? (A = "" + A, E !== null && E.tag === 6 ? (n(O, E.sibling), V = i(E, A), V.return = O, O = V) : (n(O, E), V = Or(A, O.mode, V), V.return = O, O = V), f(O)) : n(O, E);
    }
    return function(O, E, A, V) {
      try {
        pi = 0;
        var I = de(
          O,
          E,
          A,
          V
        );
        return ha = null, I;
      } catch (te) {
        if (te === ma || te === Au) throw te;
        var ye = St(29, te, null, O.mode);
        return ye.lanes = V, ye.return = O, ye;
      } finally {
      }
    };
  }
  var Yl = ag(!0), ig = ag(!1), al = !1;
  function Lr(e) {
    e.updateQueue = {
      baseState: e.memoizedState,
      firstBaseUpdate: null,
      lastBaseUpdate: null,
      shared: { pending: null, lanes: 0, hiddenCallbacks: null },
      callbacks: null
    };
  }
  function Br(e, t) {
    e = e.updateQueue, t.updateQueue === e && (t.updateQueue = {
      baseState: e.baseState,
      firstBaseUpdate: e.firstBaseUpdate,
      lastBaseUpdate: e.lastBaseUpdate,
      shared: e.shared,
      callbacks: null
    });
  }
  function il(e) {
    return { lane: e, tag: 0, payload: null, callback: null, next: null };
  }
  function ul(e, t, n) {
    var l = e.updateQueue;
    if (l === null) return null;
    if (l = l.shared, (Oe & 2) !== 0) {
      var i = l.pending;
      return i === null ? t.next = t : (t.next = i.next, i.next = t), l.pending = t, t = bu(e), Yd(e, null, n), t;
    }
    return Su(e, l, t, n), bu(e);
  }
  function vi(e, t, n) {
    if (t = t.updateQueue, t !== null && (t = t.shared, (n & 4194048) !== 0)) {
      var l = t.lanes;
      l &= e.pendingLanes, n |= l, t.lanes = n, Zf(e, n);
    }
  }
  function Gr(e, t) {
    var n = e.updateQueue, l = e.alternate;
    if (l !== null && (l = l.updateQueue, n === l)) {
      var i = null, u = null;
      if (n = n.firstBaseUpdate, n !== null) {
        do {
          var f = {
            lane: n.lane,
            tag: n.tag,
            payload: n.payload,
            callback: null,
            next: null
          };
          u === null ? i = u = f : u = u.next = f, n = n.next;
        } while (n !== null);
        u === null ? i = u = t : u = u.next = t;
      } else i = u = t;
      n = {
        baseState: l.baseState,
        firstBaseUpdate: i,
        lastBaseUpdate: u,
        shared: l.shared,
        callbacks: l.callbacks
      }, e.updateQueue = n;
      return;
    }
    e = n.lastBaseUpdate, e === null ? n.firstBaseUpdate = t : e.next = t, n.lastBaseUpdate = t;
  }
  var qr = !1;
  function mi() {
    if (qr) {
      var e = va;
      if (e !== null) throw e;
    }
  }
  function hi(e, t, n, l) {
    qr = !1;
    var i = e.updateQueue;
    al = !1;
    var u = i.firstBaseUpdate, f = i.lastBaseUpdate, g = i.shared.pending;
    if (g !== null) {
      i.shared.pending = null;
      var y = g, w = y.next;
      y.next = null, f === null ? u = w : f.next = w, f = y;
      var M = e.alternate;
      M !== null && (M = M.updateQueue, g = M.lastBaseUpdate, g !== f && (g === null ? M.firstBaseUpdate = w : g.next = w, M.lastBaseUpdate = y));
    }
    if (u !== null) {
      var L = i.baseState;
      f = 0, M = w = y = null, g = u;
      do {
        var T = g.lane & -536870913, z = T !== g.lane;
        if (z ? (he & T) === T : (l & T) === T) {
          T !== 0 && T === Ll && (qr = !0), M !== null && (M = M.next = {
            lane: 0,
            tag: g.tag,
            payload: g.payload,
            callback: null,
            next: null
          });
          e: {
            var Q = e, k = g;
            T = t;
            var de = n;
            switch (k.tag) {
              case 1:
                if (Q = k.payload, typeof Q == "function") {
                  L = Q.call(de, L, T);
                  break e;
                }
                L = Q;
                break e;
              case 3:
                Q.flags = Q.flags & -65537 | 128;
              case 0:
                if (Q = k.payload, T = typeof Q == "function" ? Q.call(de, L, T) : Q, T == null) break e;
                L = q({}, L, T);
                break e;
              case 2:
                al = !0;
            }
          }
          T = g.callback, T !== null && (e.flags |= 64, z && (e.flags |= 8192), z = i.callbacks, z === null ? i.callbacks = [T] : z.push(T));
        } else
          z = {
            lane: T,
            tag: g.tag,
            payload: g.payload,
            callback: g.callback,
            next: null
          }, M === null ? (w = M = z, y = L) : M = M.next = z, f |= T;
        if (g = g.next, g === null) {
          if (g = i.shared.pending, g === null)
            break;
          z = g, g = z.next, z.next = null, i.lastBaseUpdate = z, i.shared.pending = null;
        }
      } while (!0);
      M === null && (y = L), i.baseState = y, i.firstBaseUpdate = w, i.lastBaseUpdate = M, u === null && (i.shared.lanes = 0), gl |= f, e.lanes = f, e.memoizedState = L;
    }
  }
  function ug(e, t) {
    if (typeof e != "function")
      throw Error(r(191, e));
    e.call(t);
  }
  function og(e, t) {
    var n = e.callbacks;
    if (n !== null)
      for (e.callbacks = null, e = 0; e < n.length; e++)
        ug(n[e], t);
  }
  var ol = Bt(null), Nu = Bt(0);
  function rg(e, t) {
    e = Ln, ne(Nu, e), ne(ol, t), Ln = e | t.baseLanes;
  }
  function Yr() {
    ne(Nu, Ln), ne(ol, ol.current);
  }
  function Kr() {
    Ln = Nu.current, X(ol), X(Nu);
  }
  var at = Bt(null), st = null;
  function rl(e) {
    var t = e.alternate;
    ne(it, it.current & 1), ne(at, e), st === null && (t === null || ol.current !== null || t.memoizedState !== null) && (st = e);
  }
  function Xr(e) {
    ne(it, it.current), ne(at, e), st === null && (st = e);
  }
  function cg(e) {
    e.tag === 22 ? (ne(it, it.current), ne(at, e), st === null && (st = e)) : cl();
  }
  function cl() {
    ne(it, it.current), ne(at, at.current);
  }
  function zt(e) {
    X(at), st === e && (st = null), X(it);
  }
  var it = Bt(0);
  function yi(e, t) {
    ne(at, at.current), ne(it, t);
  }
  function Qr(e) {
    X(it), X(at), st === e && (st = null);
  }
  function ju(e) {
    for (var t = e; t !== null; ) {
      if (t.tag === 13) {
        var n = t.memoizedState;
        if (n !== null && (n = n.dehydrated, n === null || gs(n) || ps(n)))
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
  var jn = 0, fe = null, Me = null, Xe = null, Hu = !1, ya = !1, Kl = !1, Uu = 0, Si = 0, Sa = null, V0 = 0;
  function Ge() {
    throw Error(r(321));
  }
  function Zr(e, t) {
    if (t === null) return !1;
    for (var n = 0; n < t.length && n < e.length; n++)
      if (!Dt(e[n], t[n])) return !1;
    return !0;
  }
  function Fr(e, t, n, l, i, u) {
    return jn = u, fe = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, J.H = e === null || e.memoizedState === null ? Zg : Fg, Kl = !1, u = n(l, i), Kl = !1, ya && (u = fg(
      t,
      n,
      l,
      i
    )), sg(e), u;
  }
  function sg(e) {
    J.H = Ku;
    var t = Me !== null && Me.next !== null;
    if (jn = 0, Xe = Me = fe = null, Hu = !1, Si = 0, Sa = null, t) throw Error(r(300));
    e === null || Qe || (e = e.dependencies, e !== null && Tu(e) && (Qe = !0));
  }
  function fg(e, t, n, l) {
    fe = e;
    var i = 0;
    do {
      if (ya && (Sa = null), Si = 0, ya = !1, 25 <= i) throw Error(r(301));
      if (i += 1, Xe = Me = null, e.updateQueue != null) {
        var u = e.updateQueue;
        u.lastEffect = null, u.events = null, u.stores = null, u.memoCache != null && (u.memoCache.index = 0);
      }
      J.H = Q0, u = t(n, l);
    } while (ya);
    return u;
  }
  function L0() {
    var e = J.H, t = e.useState()[0];
    return t = typeof t.then == "function" ? bi(t) : t, e = e.useState()[0], (Me !== null ? Me.memoizedState : null) !== e && (fe.flags |= 1024), t;
  }
  function $r() {
    var e = Uu !== 0;
    return Uu = 0, e;
  }
  function Ir(e, t, n) {
    t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~n;
  }
  function kr(e) {
    if (Hu) {
      for (e = e.memoizedState; e !== null; ) {
        var t = e.queue;
        t !== null && (t.pending = null), e = e.next;
      }
      Hu = !1;
    }
    jn = 0, Xe = Me = fe = null, ya = !1, Si = Uu = 0, Sa = null;
  }
  function pt() {
    var e = {
      memoizedState: null,
      baseState: null,
      baseQueue: null,
      queue: null,
      next: null
    };
    return Xe === null ? fe.memoizedState = Xe = e : Xe = Xe.next = e, Xe;
  }
  function Ye() {
    if (Me === null) {
      var e = fe.alternate;
      e = e !== null ? e.memoizedState : null;
    } else e = Me.next;
    var t = Xe === null ? fe.memoizedState : Xe.next;
    if (t !== null)
      Xe = t, Me = e;
    else {
      if (e === null)
        throw fe.alternate === null ? Error(r(467)) : Error(r(310));
      Me = e, e = {
        memoizedState: Me.memoizedState,
        baseState: Me.baseState,
        baseQueue: Me.baseQueue,
        queue: Me.queue,
        next: null
      }, Xe === null ? fe.memoizedState = Xe = e : Xe = Xe.next = e;
    }
    return Xe;
  }
  function Vu() {
    return { lastEffect: null, events: null, stores: null, memoCache: null };
  }
  function bi(e) {
    var t = Si;
    return Si += 1, Sa === null && (Sa = []), e = tg(Sa, e, t), t = fe, (Xe === null ? t.memoizedState : Xe.next) === null && (t = t.alternate, J.H = t === null || t.memoizedState === null ? Zg : Fg), e;
  }
  function Lu(e) {
    if (e !== null && typeof e == "object") {
      if (typeof e.then == "function") return bi(e);
      if (e.$$typeof === G) return;
      if (e.$$typeof === Ve) return lt(e);
    }
    throw Error(r(438, String(e)));
  }
  function Jr(e) {
    var t = null, n = fe.updateQueue;
    if (n !== null && (t = n.memoCache), t == null) {
      var l = fe.alternate;
      l !== null && (l = l.updateQueue, l !== null && (l = l.memoCache, l != null && (t = {
        data: l.data.map(function(i) {
          return i.slice();
        }),
        index: 0
      })));
    }
    if (t == null && (t = { data: [], index: 0 }), n === null && (n = Vu(), fe.updateQueue = n), n.memoCache = t, n = t.data[t.index], n === void 0)
      for (n = t.data[t.index] = Array(e), l = 0; l < e; l++)
        n[l] = rn;
    return t.index++, n;
  }
  function Hn(e, t) {
    return typeof t == "function" ? t(e) : t;
  }
  function Bu(e) {
    var t = Ye();
    return Pr(t, Me, e);
  }
  function Pr(e, t, n) {
    var l = e.queue;
    if (l === null) throw Error(r(311));
    l.lastRenderedReducer = n;
    var i = e.baseQueue, u = l.pending;
    if (u !== null) {
      if (i !== null) {
        var f = i.next;
        i.next = u.next, u.next = f;
      }
      t.baseQueue = i = u, l.pending = null;
    }
    if (u = e.baseState, i === null) e.memoizedState = u;
    else {
      t = i.next;
      var g = f = null, y = null, w = t, M = !1;
      do {
        var L = w.lane & -536870913;
        if (L !== w.lane ? (he & L) === L : (jn & L) === L) {
          var T = w.revertLane;
          if (T === 0)
            y !== null && (y = y.next = {
              lane: 0,
              revertLane: 0,
              gesture: null,
              action: w.action,
              hasEagerState: w.hasEagerState,
              eagerState: w.eagerState,
              next: null
            }), L === Ll && (M = !0);
          else if ((jn & T) === T) {
            w = w.next, T === Ll && (M = !0);
            continue;
          } else
            L = {
              lane: 0,
              revertLane: w.revertLane,
              gesture: null,
              action: w.action,
              hasEagerState: w.hasEagerState,
              eagerState: w.eagerState,
              next: null
            }, y === null ? (g = y = L, f = u) : y = y.next = L, fe.lanes |= T, gl |= T;
          L = w.action, Kl && n(u, L), u = w.hasEagerState ? w.eagerState : n(u, L);
        } else
          T = {
            lane: L,
            revertLane: w.revertLane,
            gesture: w.gesture,
            action: w.action,
            hasEagerState: w.hasEagerState,
            eagerState: w.eagerState,
            next: null
          }, y === null ? (g = y = T, f = u) : y = y.next = T, fe.lanes |= L, gl |= L;
        w = w.next;
      } while (w !== null && w !== t);
      if (y === null ? f = u : y.next = g, !Dt(u, e.memoizedState) && (Qe = !0, M && (n = va, n !== null)))
        throw n;
      e.memoizedState = u, e.baseState = f, e.baseQueue = y, l.lastRenderedState = u;
    }
    return i === null && (l.lanes = 0), [e.memoizedState, l.dispatch];
  }
  function Wr(e) {
    var t = Ye(), n = t.queue;
    if (n === null) throw Error(r(311));
    n.lastRenderedReducer = e;
    var l = n.dispatch, i = n.pending, u = t.memoizedState;
    if (i !== null) {
      n.pending = null;
      var f = i = i.next;
      do
        u = e(u, f.action), f = f.next;
      while (f !== i);
      Dt(u, t.memoizedState) || (Qe = !0), t.memoizedState = u, t.baseQueue === null && (t.baseState = u), n.lastRenderedState = u;
    }
    return [u, l];
  }
  function dg(e, t, n) {
    var l = fe, i = Ye(), u = pe;
    if (u) {
      if (n === void 0) throw Error(r(407));
      n = n();
    } else n = t();
    var f = !Dt(
      (Me || i).memoizedState,
      n
    );
    if (f && (i.memoizedState = n, Qe = !0), i = i.queue, nc(vg.bind(null, l, i, e), [
      e
    ]), e = i.getSnapshot !== t || f || Xe !== null && (Xe.memoizedState.tag & 1) !== 0, ba(
      e ? 9 : 8,
      { destroy: void 0 },
      pg.bind(null, l, i, n, t),
      null
    ), e) {
      if (l.flags |= 2048, je === null) throw Error(r(349));
      u || (jn & 127) !== 0 || gg(l, t, n);
    }
    return n;
  }
  function gg(e, t, n) {
    e.flags |= 16384, e = { getSnapshot: t, value: n }, t = fe.updateQueue, t === null ? (t = Vu(), fe.updateQueue = t, t.stores = [e]) : (n = t.stores, n === null ? t.stores = [e] : n.push(e));
  }
  function pg(e, t, n, l) {
    t.value = n, t.getSnapshot = l, mg(t) && hg(e);
  }
  function vg(e, t, n) {
    return n(function() {
      mg(t) && hg(e);
    });
  }
  function mg(e) {
    var t = e.getSnapshot;
    e = e.value;
    try {
      var n = t();
      return !Dt(e, n);
    } catch {
      return !0;
    }
  }
  function hg(e) {
    var t = Ml(e, 2);
    t !== null && Et(t, e, 2);
  }
  function ec(e) {
    var t = pt();
    if (typeof e == "function") {
      var n = e;
      if (e = n(), Kl) {
        kn(!0);
        try {
          n();
        } finally {
          kn(!1);
        }
      }
    }
    return t.memoizedState = t.baseState = e, t.queue = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: Hn,
      lastRenderedState: e
    }, t;
  }
  function yg(e, t, n, l) {
    return e.baseState = n, Pr(
      e,
      Me,
      typeof l == "function" ? l : Hn
    );
  }
  function B0(e, t, n, l, i) {
    if (Yu(e)) throw Error(r(485));
    if (e = t.action, e !== null) {
      var u = {
        payload: i,
        action: e,
        next: null,
        isTransition: !0,
        status: "pending",
        value: null,
        reason: null,
        listeners: [],
        then: function(f) {
          u.listeners.push(f);
        }
      };
      J.T !== null ? n(!0) : u.isTransition = !1, l(u), n = t.pending, n === null ? (u.next = t.pending = u, Sg(t, u)) : (u.next = n.next, t.pending = n.next = u);
    }
  }
  function Sg(e, t) {
    var n = t.action, l = t.payload, i = e.state;
    if (t.isTransition) {
      var u = J.T, f = {};
      f.types = u !== null ? u.types : null, J.T = f;
      try {
        var g = n(i, l), y = J.S;
        y !== null && y(f, g), bg(e, t, g);
      } catch (w) {
        tc(e, t, w);
      } finally {
        u !== null && f.types !== null && (u.types = f.types), J.T = u;
      }
    } else
      try {
        u = n(i, l), bg(e, t, u);
      } catch (w) {
        tc(e, t, w);
      }
  }
  function bg(e, t, n) {
    n !== null && typeof n == "object" && typeof n.then == "function" ? n.then(
      function(l) {
        xg(e, t, l);
      },
      function(l) {
        return tc(e, t, l);
      }
    ) : xg(e, t, n);
  }
  function xg(e, t, n) {
    t.status = "fulfilled", t.value = n, Cg(t), e.state = n, t = e.pending, t !== null && (n = t.next, n === t ? e.pending = null : (n = n.next, t.next = n, Sg(e, n)));
  }
  function tc(e, t, n) {
    var l = e.pending;
    if (e.pending = null, l !== null) {
      l = l.next;
      do
        t.status = "rejected", t.reason = n, Cg(t), t = t.next;
      while (t !== l);
    }
    e.action = null;
  }
  function Cg(e) {
    e = e.listeners;
    for (var t = 0; t < e.length; t++) (0, e[t])();
  }
  function Eg(e, t) {
    return t;
  }
  function _g(e, t) {
    if (pe) {
      var n = je.formState;
      if (n !== null) {
        e: {
          var l = fe;
          if (pe) {
            if (He) {
              t: {
                for (var i = He, u = Qt; i.nodeType !== 8; ) {
                  if (!u) {
                    i = null;
                    break t;
                  }
                  if (i = Ft(
                    i.nextSibling
                  ), i === null) {
                    i = null;
                    break t;
                  }
                }
                u = i.data, i = u === "F!" || u === "F" ? i : null;
              }
              if (i) {
                He = Ft(
                  i.nextSibling
                ), l = i.data === "F!";
                break e;
              }
            }
            tl(l);
          }
          l = !1;
        }
        l && (t = n[0]);
      }
    }
    return n = pt(), n.memoizedState = n.baseState = t, l = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: Eg,
      lastRenderedState: t
    }, n.queue = l, n = Kg.bind(
      null,
      fe,
      l
    ), l.dispatch = n, l = ec(!1), u = oc.bind(
      null,
      fe,
      !1,
      l.queue
    ), l = pt(), i = {
      state: t,
      dispatch: null,
      action: e,
      pending: null
    }, l.queue = i, n = B0.bind(
      null,
      fe,
      i,
      u,
      n
    ), i.dispatch = n, l.memoizedState = e, [t, n, !1];
  }
  function Rg(e) {
    var t = Ye();
    return Tg(t, Me, e);
  }
  function Tg(e, t, n) {
    if (t = Pr(
      e,
      t,
      Eg
    )[0], e = Bu(Hn)[0], typeof t == "object" && t !== null && typeof t.then == "function")
      try {
        var l = bi(t);
      } catch (f) {
        throw f === ma ? Au : f;
      }
    else l = t;
    t = Ye();
    var i = t.queue, u = i.dispatch;
    return n !== t.memoizedState && (fe.flags |= 2048, ba(
      9,
      { destroy: void 0 },
      G0.bind(null, i, n),
      null
    )), [l, u, e];
  }
  function G0(e, t) {
    e.action = t;
  }
  function Og(e) {
    var t = Ye(), n = Me;
    if (n !== null)
      return Tg(t, n, e);
    Ye(), t = t.memoizedState, n = Ye();
    var l = n.queue.dispatch;
    return n.memoizedState = e, [t, l, !1];
  }
  function ba(e, t, n, l) {
    return e = { tag: e, create: n, deps: l, inst: t, next: null }, t = fe.updateQueue, t === null && (t = Vu(), fe.updateQueue = t), n = t.lastEffect, n === null ? t.lastEffect = e.next = e : (l = n.next, n.next = e, e.next = l, t.lastEffect = e), e;
  }
  function wg() {
    return Ye().memoizedState;
  }
  function Gu(e, t, n, l) {
    var i = pt();
    fe.flags |= e, i.memoizedState = ba(
      1 | t,
      { destroy: void 0 },
      n,
      l === void 0 ? null : l
    );
  }
  function qu(e, t, n, l) {
    var i = Ye();
    l = l === void 0 ? null : l;
    var u = i.memoizedState.inst;
    Me !== null && l !== null && Zr(l, Me.memoizedState.deps) ? i.memoizedState = ba(t, u, n, l) : (fe.flags |= e, i.memoizedState = ba(
      1 | t,
      u,
      n,
      l
    ));
  }
  function Ag(e, t) {
    Gu(8390656, 8, e, t);
  }
  function nc(e, t) {
    qu(2048, 8, e, t);
  }
  function q0(e) {
    fe.flags |= 4;
    var t = fe.updateQueue;
    if (t === null)
      t = Vu(), fe.updateQueue = t, t.events = [e];
    else {
      var n = t.events;
      n === null ? t.events = [e] : n.push(e);
    }
  }
  function Dg(e) {
    var t = Ye().memoizedState;
    return q0({ ref: t, nextImpl: e }), function() {
      if ((Oe & 2) !== 0) throw Error(r(440));
      return t.impl.apply(void 0, arguments);
    };
  }
  function zg(e, t) {
    return qu(4, 2, e, t);
  }
  function Mg(e, t) {
    return qu(4, 4, e, t);
  }
  function Ng(e, t) {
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
  function jg(e, t, n) {
    n = n != null ? n.concat([e]) : null, qu(4, 4, Ng.bind(null, t, e), n);
  }
  function lc() {
  }
  function Hg(e, t) {
    var n = Ye();
    t = t === void 0 ? null : t;
    var l = n.memoizedState;
    return t !== null && Zr(t, l[1]) ? l[0] : (n.memoizedState = [e, t], e);
  }
  function Ug(e, t) {
    var n = Ye();
    t = t === void 0 ? null : t;
    var l = n.memoizedState;
    if (t !== null && Zr(t, l[1]))
      return l[0];
    if (l = e(), Kl) {
      kn(!0);
      try {
        e();
      } finally {
        kn(!1);
      }
    }
    return n.memoizedState = [l, t], l;
  }
  function ac(e, t, n) {
    return n === void 0 || (jn & 1073741824) !== 0 && (he & 261930) === 0 ? e.memoizedState = t : (e.memoizedState = n, e = Zp(), fe.lanes |= e, gl |= e, n);
  }
  function Vg(e, t, n, l) {
    return Dt(n, t) ? n : ol.current !== null ? (e = ac(e, n, l), Dt(e, t) || (Qe = !0), e) : (jn & 106) === 0 || (jn & 1073741824) !== 0 && (he & 261930) === 0 ? (Qe = !0, e.memoizedState = n) : (e = Zp(), fe.lanes |= e, gl |= e, t);
  }
  function Lg(e, t, n, l, i) {
    var u = ue.p;
    ue.p = u !== 0 && 8 > u ? u : 8;
    var f = J.T, g = {};
    g.types = f !== null ? f.types : null, J.T = g, oc(e, !1, t, n);
    try {
      var y = i(), w = J.S;
      if (w !== null && w(g, y), y !== null && typeof y == "object" && typeof y.then == "function") {
        var M = U0(
          y,
          l
        );
        xi(
          e,
          t,
          M,
          Ht(e)
        );
      } else
        xi(
          e,
          t,
          l,
          Ht(e)
        );
    } catch (L) {
      xi(
        e,
        t,
        { then: function() {
        }, status: "rejected", reason: L },
        Ht()
      );
    } finally {
      ue.p = u, f !== null && g.types !== null && (f.types = g.types), J.T = f;
    }
  }
  function Y0() {
  }
  function ic(e, t, n, l) {
    if (e.tag !== 5) throw Error(r(476));
    var i = Bg(e).queue;
    Lg(
      e,
      i,
      t,
      Rt,
      n === null ? Y0 : function() {
        return Gg(e), n(l);
      }
    );
  }
  function Bg(e) {
    var t = e.memoizedState;
    if (t !== null) return t;
    t = {
      memoizedState: Rt,
      baseState: Rt,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: Hn,
        lastRenderedState: Rt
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
        lastRenderedReducer: Hn,
        lastRenderedState: n
      },
      next: null
    }, e.memoizedState = t, e = e.alternate, e !== null && (e.memoizedState = t), t;
  }
  function Gg(e) {
    var t = Bg(e);
    t.next === null && (t = e.alternate.memoizedState), xi(
      e,
      t.next.queue,
      {},
      Ht()
    );
  }
  function uc() {
    return lt(Ba);
  }
  function qg() {
    return Ye().memoizedState;
  }
  function Yg() {
    return Ye().memoizedState;
  }
  function K0(e) {
    for (var t = e.return; t !== null; ) {
      switch (t.tag) {
        case 24:
        case 3:
          var n = Ht();
          e = il(n);
          var l = ul(t, e, n);
          l !== null && (Et(l, t, n), vi(l, t, n)), t = { cache: jr() }, e.payload = t;
          return;
      }
      t = t.return;
    }
  }
  function X0(e, t, n) {
    var l = Ht();
    n = {
      lane: l,
      revertLane: 0,
      gesture: null,
      action: n,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, Yu(e) ? Xg(t, n) : (n = Rr(e, t, n, l), n !== null && (Et(n, e, l), Qg(n, t, l)));
  }
  function Kg(e, t, n) {
    var l = Ht();
    xi(e, t, n, l);
  }
  function xi(e, t, n, l) {
    var i = {
      lane: l,
      revertLane: 0,
      gesture: null,
      action: n,
      hasEagerState: !1,
      eagerState: null,
      next: null
    };
    if (Yu(e)) Xg(t, i);
    else {
      var u = e.alternate;
      if (e.lanes === 0 && (u === null || u.lanes === 0) && (u = t.lastRenderedReducer, u !== null))
        try {
          var f = t.lastRenderedState, g = u(f, n);
          if (i.hasEagerState = !0, i.eagerState = g, Dt(g, f))
            return Su(e, t, i, 0), je === null && yu(), !1;
        } catch {
        } finally {
        }
      if (n = Rr(e, t, i, l), n !== null)
        return Et(n, e, l), Qg(n, t, l), !0;
    }
    return !1;
  }
  function oc(e, t, n, l) {
    if (l = {
      lane: 2,
      revertLane: Jc(),
      gesture: null,
      action: l,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, Yu(e)) {
      if (t) throw Error(r(479));
    } else
      t = Rr(
        e,
        n,
        l,
        2
      ), t !== null && Et(t, e, 2);
  }
  function Yu(e) {
    var t = e.alternate;
    return e === fe || t !== null && t === fe;
  }
  function Xg(e, t) {
    ya = Hu = !0;
    var n = e.pending;
    n === null ? t.next = t : (t.next = n.next, n.next = t), e.pending = t;
  }
  function Qg(e, t, n) {
    if ((n & 4194048) !== 0) {
      var l = t.lanes;
      l &= e.pendingLanes, n |= l, t.lanes = n, Zf(e, n);
    }
  }
  var Ku = {
    readContext: lt,
    use: Lu,
    useCallback: Ge,
    useContext: Ge,
    useEffect: Ge,
    useImperativeHandle: Ge,
    useLayoutEffect: Ge,
    useInsertionEffect: Ge,
    useMemo: Ge,
    useReducer: Ge,
    useRef: Ge,
    useState: Ge,
    useDebugValue: Ge,
    useDeferredValue: Ge,
    useTransition: Ge,
    useSyncExternalStore: Ge,
    useId: Ge,
    useHostTransitionStatus: Ge,
    useFormState: Ge,
    useActionState: Ge,
    useOptimistic: Ge,
    useMemoCache: Ge,
    useCacheRefresh: Ge,
    useEffectEvent: Ge
  }, Zg = {
    readContext: lt,
    use: Lu,
    useCallback: function(e, t) {
      return pt().memoizedState = [
        e,
        t === void 0 ? null : t
      ], e;
    },
    useContext: lt,
    useEffect: Ag,
    useImperativeHandle: function(e, t, n) {
      n = n != null ? n.concat([e]) : null, Gu(
        4194308,
        4,
        Ng.bind(null, t, e),
        n
      );
    },
    useLayoutEffect: function(e, t) {
      return Gu(4194308, 4, e, t);
    },
    useInsertionEffect: function(e, t) {
      Gu(4, 2, e, t);
    },
    useMemo: function(e, t) {
      var n = pt();
      t = t === void 0 ? null : t;
      var l = e();
      if (Kl) {
        kn(!0);
        try {
          e();
        } finally {
          kn(!1);
        }
      }
      return n.memoizedState = [l, t], l;
    },
    useReducer: function(e, t, n) {
      var l = pt();
      if (n !== void 0) {
        var i = n(t);
        if (Kl) {
          kn(!0);
          try {
            n(t);
          } finally {
            kn(!1);
          }
        }
      } else i = t;
      return l.memoizedState = l.baseState = i, e = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: e,
        lastRenderedState: i
      }, l.queue = e, e = e.dispatch = X0.bind(
        null,
        fe,
        e
      ), [l.memoizedState, e];
    },
    useRef: function(e) {
      var t = pt();
      return e = { current: e }, t.memoizedState = e;
    },
    useState: function(e) {
      e = ec(e);
      var t = e.queue, n = Kg.bind(null, fe, t);
      return t.dispatch = n, [e.memoizedState, n];
    },
    useDebugValue: lc,
    useDeferredValue: function(e, t) {
      var n = pt();
      return ac(n, e, t);
    },
    useTransition: function() {
      var e = ec(!1);
      return e = Lg.bind(
        null,
        fe,
        e.queue,
        !0,
        !1
      ), pt().memoizedState = e, [!1, e];
    },
    useSyncExternalStore: function(e, t, n) {
      var l = fe, i = pt();
      if (pe) {
        if (n === void 0)
          throw Error(r(407));
        n = n();
      } else {
        if (n = t(), je === null)
          throw Error(r(349));
        (he & 127) !== 0 || gg(l, t, n);
      }
      i.memoizedState = n;
      var u = { value: n, getSnapshot: t };
      return i.queue = u, Ag(vg.bind(null, l, u, e), [
        e
      ]), l.flags |= 2048, ba(
        9,
        { destroy: void 0 },
        pg.bind(
          null,
          l,
          u,
          n,
          t
        ),
        null
      ), n;
    },
    useId: function() {
      var e = pt(), t = je.identifierPrefix;
      if (pe) {
        var n = dn, l = fn;
        n = (l & ~(1 << 32 - wt(l) - 1)).toString(32) + n, t = "_" + t + "R_" + n, n = Uu++, 0 < n && (t += "H" + n.toString(32)), t += "_";
      } else
        n = V0++, t = "_" + t + "r_" + n.toString(32) + "_";
      return e.memoizedState = t;
    },
    useHostTransitionStatus: uc,
    useFormState: _g,
    useActionState: _g,
    useOptimistic: function(e) {
      var t = pt();
      t.memoizedState = t.baseState = e;
      var n = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: null,
        lastRenderedState: null
      };
      return t.queue = n, t = oc.bind(
        null,
        fe,
        !0,
        n
      ), n.dispatch = t, [e, t];
    },
    useMemoCache: Jr,
    useCacheRefresh: function() {
      return pt().memoizedState = K0.bind(
        null,
        fe
      );
    },
    useEffectEvent: function(e) {
      var t = pt(), n = { impl: e };
      return t.memoizedState = n, function() {
        if ((Oe & 2) !== 0)
          throw Error(r(440));
        return n.impl.apply(void 0, arguments);
      };
    }
  }, Fg = {
    readContext: lt,
    use: Lu,
    useCallback: Hg,
    useContext: lt,
    useEffect: nc,
    useImperativeHandle: jg,
    useInsertionEffect: zg,
    useLayoutEffect: Mg,
    useMemo: Ug,
    useReducer: Bu,
    useRef: wg,
    useState: function() {
      return Bu(Hn);
    },
    useDebugValue: lc,
    useDeferredValue: function(e, t) {
      var n = Ye();
      return Vg(
        n,
        Me.memoizedState,
        e,
        t
      );
    },
    useTransition: function() {
      var e = Bu(Hn)[0], t = Ye().memoizedState;
      return [
        typeof e == "boolean" ? e : bi(e),
        t
      ];
    },
    useSyncExternalStore: dg,
    useId: qg,
    useHostTransitionStatus: uc,
    useFormState: Rg,
    useActionState: Rg,
    useOptimistic: function(e, t) {
      var n = Ye();
      return yg(n, Me, e, t);
    },
    useMemoCache: Jr,
    useCacheRefresh: Yg,
    useEffectEvent: Dg
  }, Q0 = {
    readContext: lt,
    use: Lu,
    useCallback: Hg,
    useContext: lt,
    useEffect: nc,
    useImperativeHandle: jg,
    useInsertionEffect: zg,
    useLayoutEffect: Mg,
    useMemo: Ug,
    useReducer: Wr,
    useRef: wg,
    useState: function() {
      return Wr(Hn);
    },
    useDebugValue: lc,
    useDeferredValue: function(e, t) {
      var n = Ye();
      return Me === null ? ac(n, e, t) : Vg(
        n,
        Me.memoizedState,
        e,
        t
      );
    },
    useTransition: function() {
      var e = Wr(Hn)[0], t = Ye().memoizedState;
      return [
        typeof e == "boolean" ? e : bi(e),
        t
      ];
    },
    useSyncExternalStore: dg,
    useId: qg,
    useHostTransitionStatus: uc,
    useFormState: Og,
    useActionState: Og,
    useOptimistic: function(e, t) {
      var n = Ye();
      return Me !== null ? yg(n, Me, e, t) : (n.baseState = e, [e, n.queue.dispatch]);
    },
    useMemoCache: Jr,
    useCacheRefresh: Yg,
    useEffectEvent: Dg
  };
  function rc(e, t, n, l) {
    t = e.memoizedState, n = n(l, t), n = n == null ? t : q({}, t, n), e.memoizedState = n, e.lanes === 0 && (e.updateQueue.baseState = n);
  }
  var cc = {
    enqueueSetState: function(e, t, n) {
      e = e._reactInternals;
      var l = Ht(), i = il(l);
      i.payload = t, n != null && (i.callback = n), t = ul(e, i, l), t !== null && (Et(t, e, l), vi(t, e, l));
    },
    enqueueReplaceState: function(e, t, n) {
      e = e._reactInternals;
      var l = Ht(), i = il(l);
      i.tag = 1, i.payload = t, n != null && (i.callback = n), t = ul(e, i, l), t !== null && (Et(t, e, l), vi(t, e, l));
    },
    enqueueForceUpdate: function(e, t) {
      e = e._reactInternals;
      var n = Ht(), l = il(n);
      l.tag = 2, t != null && (l.callback = t), t = ul(e, l, n), t !== null && (Et(t, e, n), vi(t, e, n));
    }
  };
  function $g(e, t, n, l, i, u, f) {
    return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(l, u, f) : t.prototype && t.prototype.isPureReactComponent ? !oi(n, l) || !oi(i, u) : !0;
  }
  function Ig(e, t, n, l) {
    e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(n, l), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(n, l), t.state !== e && cc.enqueueReplaceState(t, t.state, null);
  }
  function Xl(e, t) {
    var n = t;
    if ("ref" in t) {
      n = {};
      for (var l in t)
        l !== "ref" && (n[l] = t[l]);
    }
    if (e = e.defaultProps) {
      n === t && (n = q({}, n));
      for (var i in e)
        n[i] === void 0 && (n[i] = e[i]);
    }
    return n;
  }
  function kg(e) {
    hu(e);
  }
  function Jg(e) {
    console.error(e);
  }
  function Pg(e) {
    hu(e);
  }
  function Xu(e, t) {
    try {
      var n = e.onUncaughtError;
      n(t.value, { componentStack: t.stack });
    } catch (l) {
      setTimeout(function() {
        throw l;
      });
    }
  }
  function Wg(e, t, n) {
    try {
      var l = e.onCaughtError;
      l(n.value, {
        componentStack: n.stack,
        errorBoundary: t.tag === 1 ? t.stateNode : null
      });
    } catch (i) {
      setTimeout(function() {
        throw i;
      });
    }
  }
  function sc(e, t, n) {
    return n = il(n), n.tag = 3, n.payload = { element: null }, n.callback = function() {
      Xu(e, t);
    }, n;
  }
  function ep(e) {
    return e = il(e), e.tag = 3, e;
  }
  function tp(e, t, n, l) {
    var i = n.type.getDerivedStateFromError;
    if (typeof i == "function") {
      var u = l.value;
      e.payload = function() {
        return i(u);
      }, e.callback = function() {
        Wg(t, n, l);
      };
    }
    var f = n.stateNode;
    f !== null && typeof f.componentDidCatch == "function" && (e.callback = function() {
      Wg(t, n, l), typeof i != "function" && (pl === null ? pl = /* @__PURE__ */ new Set([this]) : pl.add(this));
      var g = l.stack;
      this.componentDidCatch(l.value, {
        componentStack: g !== null ? g : ""
      });
    });
  }
  function Z0(e, t, n, l, i) {
    if (n.flags |= 32768, l !== null && typeof l == "object" && typeof l.then == "function") {
      if (t = n.alternate, t !== null && Ul(
        t,
        n,
        i,
        !0
      ), n = at.current, n !== null) {
        switch (n.tag) {
          case 31:
          case 13:
          case 19:
            return st === null ? fo() : n.alternate === null && qe === 0 && (qe = 3), n.flags &= -257, n.flags |= 65536, n.lanes = i, l === Du ? n.flags |= 16384 : (t = n.updateQueue, t === null ? n.updateQueue = /* @__PURE__ */ new Set([l]) : t.add(l), $c(e, l, i)), !1;
          case 22:
            return n.flags |= 65536, l === Du ? n.flags |= 16384 : (t = n.updateQueue, t === null ? (t = {
              transitions: null,
              markerInstances: null,
              retryQueue: /* @__PURE__ */ new Set([l])
            }, n.updateQueue = t) : (n = t.retryQueue, n === null ? t.retryQueue = /* @__PURE__ */ new Set([l]) : n.add(l)), $c(e, l, i)), !1;
        }
        throw Error(r(435, n.tag));
      }
      return $c(e, l, i), fo(), !1;
    }
    if (pe)
      return t = at.current, t !== null ? ((t.flags & 65536) === 0 && (t.flags |= 256), t.flags |= 65536, t.lanes = i, l !== Dr && (e = Error(r(422), { cause: l }), si(Yt(e, n)))) : (l !== Dr && (t = Error(r(423), {
        cause: l
      }), si(
        Yt(t, n)
      )), e = e.current.alternate, e.flags |= 65536, i &= -i, e.lanes |= i, l = Yt(l, n), i = sc(
        e.stateNode,
        l,
        i
      ), Gr(e, i), qe !== 4 && (qe = 2)), !1;
    var u = Error(r(520), { cause: l });
    if (u = Yt(u, n), Ai === null ? Ai = [u] : Ai.push(u), qe !== 4 && (qe = 2), t === null) return !0;
    l = Yt(l, n), n = t;
    do {
      switch (n.tag) {
        case 3:
          return n.flags |= 65536, e = i & -i, n.lanes |= e, e = sc(n.stateNode, l, e), Gr(n, e), !1;
        case 1:
          if (t = n.type, u = n.stateNode, (n.flags & 128) === 0 && (typeof t.getDerivedStateFromError == "function" || u !== null && typeof u.componentDidCatch == "function" && (pl === null || !pl.has(u))))
            return n.flags |= 65536, i &= -i, n.lanes |= i, i = ep(i), tp(
              i,
              e,
              n,
              l
            ), Gr(n, i), !1;
          break;
        case 22:
          if (n.memoizedState !== null)
            return n.flags |= 65536, !1;
      }
      n = n.return;
    } while (n !== null);
    return !1;
  }
  var fc = Error(r(461)), Qe = !1;
  function $e(e, t, n, l) {
    t.child = e === null ? ig(t, null, n, l) : Yl(
      t,
      e.child,
      n,
      l
    );
  }
  function np(e, t, n, l, i) {
    n = n.render;
    var u = t.ref;
    if ("ref" in l) {
      var f = {};
      for (var g in l)
        g !== "ref" && (f[g] = l[g]);
    } else f = l;
    return Vl(t), l = Fr(
      e,
      t,
      n,
      f,
      u,
      i
    ), g = $r(), e !== null && !Qe ? (Ir(e, t, i), Un(e, t, i)) : (pe && g && Eu(t), t.flags |= 1, $e(e, t, l, i), t.child);
  }
  function lp(e, t, n, l, i) {
    if (e === null) {
      var u = n.type;
      return typeof u == "function" && !Tr(u) && u.defaultProps === void 0 && n.compare === null ? (t.tag = 15, t.type = u, ap(
        e,
        t,
        u,
        l,
        i
      )) : (e = xu(
        n.type,
        null,
        l,
        t,
        t.mode,
        i
      ), e.ref = t.ref, e.return = t, t.child = e);
    }
    if (u = e.child, !Sc(e, i)) {
      var f = u.memoizedProps;
      if (n = n.compare, n = n !== null ? n : oi, n(f, l) && e.ref === t.ref)
        return Un(e, t, i);
    }
    return t.flags |= 1, e = Dn(u, l), e.ref = t.ref, e.return = t, t.child = e;
  }
  function ap(e, t, n, l, i) {
    if (e !== null) {
      var u = e.memoizedProps;
      if (oi(u, l) && e.ref === t.ref)
        if (Qe = !1, t.pendingProps = l = u, Sc(e, i))
          (e.flags & 131072) !== 0 && (Qe = !0);
        else
          return t.lanes = e.lanes, Un(e, t, i);
    }
    return dc(
      e,
      t,
      n,
      l,
      i
    );
  }
  function ip(e, t, n, l) {
    var i = l.children, u = e !== null ? e.memoizedState : null;
    if (e === null && t.stateNode === null && (t.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), l.mode === "hidden") {
      if ((t.flags & 128) !== 0) {
        if (u = u !== null ? u.baseLanes | n : n, e !== null) {
          for (l = t.child = e.child, i = 0; l !== null; )
            i = i | l.lanes | l.childLanes, l = l.sibling;
          l = i & ~u;
        } else l = 0, t.child = null;
        return up(
          e,
          t,
          u,
          n,
          l
        );
      }
      if ((n & 536870912) !== 0)
        t.memoizedState = { baseLanes: 0, cachePool: null }, e !== null && wu(
          t,
          u !== null ? u.cachePool : null
        ), u !== null ? rg(t, u) : Yr(), cg(t);
      else
        return l = t.lanes = 536870912, up(
          e,
          t,
          u !== null ? u.baseLanes | n : n,
          n,
          l
        );
    } else
      u !== null ? (wu(t, u.cachePool), rg(t, u), cl(), t.memoizedState = null) : (e !== null && wu(t, null), Yr(), cl());
    return $e(e, t, i, n), t.child;
  }
  function Ci(e, t) {
    return e !== null && e.tag === 22 || t.stateNode !== null || (t.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), t.sibling;
  }
  function up(e, t, n, l, i) {
    var u = Ur();
    return u = u === null ? null : { parent: Ke._currentValue, pool: u }, t.memoizedState = {
      baseLanes: n,
      cachePool: u
    }, e !== null && wu(t, null), Yr(), cg(t), e !== null && Ul(e, t, l, !0), t.childLanes = i, null;
  }
  function Qu(e, t) {
    return t = Zu(
      { mode: t.mode, children: t.children },
      e.mode
    ), t.ref = e.ref, e.child = t, t.return = e, t;
  }
  function op(e, t, n) {
    return Yl(t, e.child, null, n), e = Qu(t, t.pendingProps), e.flags |= 2, zt(t), t.memoizedState = null, e;
  }
  function F0(e, t, n) {
    var l = t.pendingProps, i = (t.flags & 128) !== 0;
    if (t.flags &= -129, e === null) {
      if (pe) {
        if (l.mode === "hidden")
          return e = Qu(t, l), t.lanes = 536870912, e.memoizedState = { baseLanes: 0, cachePool: null }, Ci(null, e);
        if (Xr(t), (e = He) ? (e = Nv(
          e,
          Qt
        ), e = e !== null && e.data === "&" ? e : null, e !== null && (t.memoizedState = {
          dehydrated: e,
          treeContext: Wn !== null ? { id: fn, overflow: dn } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, n = Xd(e), n.return = t, t.child = n, We = t, He = null)) : e = null, e === null) throw tl(t);
        return t.lanes = 536870912, null;
      }
      return Qu(t, l);
    }
    var u = e.memoizedState;
    if (u !== null) {
      var f = u.dehydrated;
      if (Xr(t), i)
        if (t.flags & 256)
          t.flags &= -257, t = op(
            e,
            t,
            n
          );
        else if (t.memoizedState !== null)
          t.child = e.child, t.flags |= 128, t = null;
        else throw Error(r(558));
      else if (Qe || Ul(e, t, n, !1), i = (n & e.childLanes) !== 0, Qe || i) {
        if (ol.current === null) {
          if (l = je, l !== null && (f = Ff(l, n), f !== 0 && f !== u.retryLane))
            throw u.retryLane = f, Ml(e, f), Et(l, e, f), fc;
          fo();
        }
        t = op(
          e,
          t,
          n
        );
      } else
        e = u.treeContext, He = Ft(f.nextSibling), We = t, pe = !0, el = null, Qt = !1, e !== null && Fd(t, e), t = Qu(t, l), t.flags |= 134221824;
      return t;
    }
    return e = Dn(e.child, {
      mode: l.mode,
      children: l.children
    }), e.ref = t.ref, t.child = e, e.return = t, e;
  }
  function xa(e, t) {
    var n = t.ref;
    if (n === null)
      e !== null && e.ref !== null && (t.flags |= 4194816);
    else {
      if (typeof n != "function" && typeof n != "object")
        throw Error(r(284));
      (e === null || e.ref !== n) && (t.flags |= 4194816);
    }
  }
  function dc(e, t, n, l, i) {
    return Vl(t), n = Fr(
      e,
      t,
      n,
      l,
      void 0,
      i
    ), l = $r(), e !== null && !Qe ? (Ir(e, t, i), Un(e, t, i)) : (pe && l && Eu(t), t.flags |= 1, $e(e, t, n, i), t.child);
  }
  function rp(e, t, n, l, i, u) {
    return Vl(t), t.updateQueue = null, n = fg(
      t,
      l,
      n,
      i
    ), sg(e), l = $r(), e !== null && !Qe ? (Ir(e, t, u), Un(e, t, u)) : (pe && l && Eu(t), t.flags |= 1, $e(e, t, n, u), t.child);
  }
  function cp(e, t, n, l, i) {
    if (Vl(t), t.stateNode === null) {
      var u = fa, f = n.contextType;
      typeof f == "object" && f !== null && (u = lt(f)), u = new n(l, u), t.memoizedState = u.state !== null && u.state !== void 0 ? u.state : null, u.updater = cc, t.stateNode = u, u._reactInternals = t, u = t.stateNode, u.props = l, u.state = t.memoizedState, u.refs = {}, Lr(t), f = n.contextType, u.context = typeof f == "object" && f !== null ? lt(f) : fa, u.state = t.memoizedState, f = n.getDerivedStateFromProps, typeof f == "function" && (rc(
        t,
        n,
        f,
        l
      ), u.state = t.memoizedState), typeof n.getDerivedStateFromProps == "function" || typeof u.getSnapshotBeforeUpdate == "function" || typeof u.UNSAFE_componentWillMount != "function" && typeof u.componentWillMount != "function" || (f = u.state, typeof u.componentWillMount == "function" && u.componentWillMount(), typeof u.UNSAFE_componentWillMount == "function" && u.UNSAFE_componentWillMount(), f !== u.state && cc.enqueueReplaceState(u, u.state, null), hi(t, l, u, i), mi(), u.state = t.memoizedState), typeof u.componentDidMount == "function" && (t.flags |= 4194308), l = !0;
    } else if (e === null) {
      u = t.stateNode;
      var g = t.memoizedProps, y = Xl(n, g);
      u.props = y;
      var w = u.context, M = n.contextType;
      f = fa, typeof M == "object" && M !== null && (f = lt(M));
      var L = n.getDerivedStateFromProps;
      M = typeof L == "function" || typeof u.getSnapshotBeforeUpdate == "function", g = t.pendingProps !== g, M || typeof u.UNSAFE_componentWillReceiveProps != "function" && typeof u.componentWillReceiveProps != "function" || (g || w !== f) && Ig(
        t,
        u,
        l,
        f
      ), al = !1;
      var T = t.memoizedState;
      u.state = T, hi(t, l, u, i), mi(), w = t.memoizedState, g || T !== w || al ? (typeof L == "function" && (rc(
        t,
        n,
        L,
        l
      ), w = t.memoizedState), (y = al || $g(
        t,
        n,
        y,
        l,
        T,
        w,
        f
      )) ? (M || typeof u.UNSAFE_componentWillMount != "function" && typeof u.componentWillMount != "function" || (typeof u.componentWillMount == "function" && u.componentWillMount(), typeof u.UNSAFE_componentWillMount == "function" && u.UNSAFE_componentWillMount()), typeof u.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof u.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = l, t.memoizedState = w), u.props = l, u.state = w, u.context = f, l = y) : (typeof u.componentDidMount == "function" && (t.flags |= 4194308), l = !1);
    } else {
      u = t.stateNode, Br(e, t), f = t.memoizedProps, M = Xl(n, f), u.props = M, L = t.pendingProps, T = u.context, w = n.contextType, y = fa, typeof w == "object" && w !== null && (y = lt(w)), g = n.getDerivedStateFromProps, (w = typeof g == "function" || typeof u.getSnapshotBeforeUpdate == "function") || typeof u.UNSAFE_componentWillReceiveProps != "function" && typeof u.componentWillReceiveProps != "function" || (f !== L || T !== y) && Ig(
        t,
        u,
        l,
        y
      ), al = !1, T = t.memoizedState, u.state = T, hi(t, l, u, i), mi();
      var z = t.memoizedState;
      f !== L || T !== z || al || e !== null && e.dependencies !== null && Tu(e.dependencies) ? (typeof g == "function" && (rc(
        t,
        n,
        g,
        l
      ), z = t.memoizedState), (M = al || $g(
        t,
        n,
        M,
        l,
        T,
        z,
        y
      ) || e !== null && e.dependencies !== null && Tu(e.dependencies)) ? (w || typeof u.UNSAFE_componentWillUpdate != "function" && typeof u.componentWillUpdate != "function" || (typeof u.componentWillUpdate == "function" && u.componentWillUpdate(l, z, y), typeof u.UNSAFE_componentWillUpdate == "function" && u.UNSAFE_componentWillUpdate(
        l,
        z,
        y
      )), typeof u.componentDidUpdate == "function" && (t.flags |= 4), typeof u.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof u.componentDidUpdate != "function" || f === e.memoizedProps && T === e.memoizedState || (t.flags |= 4), typeof u.getSnapshotBeforeUpdate != "function" || f === e.memoizedProps && T === e.memoizedState || (t.flags |= 1024), t.memoizedProps = l, t.memoizedState = z), u.props = l, u.state = z, u.context = y, l = M) : (typeof u.componentDidUpdate != "function" || f === e.memoizedProps && T === e.memoizedState || (t.flags |= 4), typeof u.getSnapshotBeforeUpdate != "function" || f === e.memoizedProps && T === e.memoizedState || (t.flags |= 1024), l = !1);
    }
    return u = l, xa(e, t), l = (t.flags & 128) !== 0, u || l ? (u = t.stateNode, n = l && typeof n.getDerivedStateFromError != "function" ? null : u.render(), t.flags |= 1, e !== null && l ? (t.child = Yl(
      t,
      e.child,
      null,
      i
    ), t.child = Yl(
      t,
      null,
      n,
      i
    )) : $e(e, t, n, i), t.memoizedState = u.state, e = t.child) : e = Un(
      e,
      t,
      i
    ), e;
  }
  function sp(e, t, n, l) {
    return jl(), t.flags |= 256, $e(e, t, n, l), t.child;
  }
  var gc = {
    dehydrated: null,
    treeContext: null,
    retryLane: 0,
    hydrationErrors: null
  };
  function pc(e) {
    return { baseLanes: e, cachePool: Wd() };
  }
  function vc(e, t, n) {
    return e = e !== null ? e.childLanes & ~n : 0, t && (e |= jt), e;
  }
  function fp(e, t, n) {
    var l = t.pendingProps, i = !1, u = (t.flags & 128) !== 0, f;
    if ((f = u) || (f = e !== null && e.memoizedState === null ? !1 : (it.current & 2) !== 0), f && (i = !0, t.flags &= -129), f = (t.flags & 32) !== 0, t.flags &= -33, e === null) {
      if (pe) {
        if (i ? rl(t) : cl(), (e = He) ? (e = Nv(
          e,
          Qt
        ), e = e !== null && e.data !== "&" ? e : null, e !== null && (t.memoizedState = {
          dehydrated: e,
          treeContext: Wn !== null ? { id: fn, overflow: dn } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, n = Xd(e), n.return = t, t.child = n, We = t, He = null)) : e = null, e === null) throw tl(t);
        return ps(e) ? t.lanes = 32 : t.lanes = 536870912, null;
      }
      return u = l.children, l = l.fallback, i ? (cl(), i = t.mode, u = Zu(
        { mode: "hidden", children: u },
        i
      ), l = Nl(
        l,
        i,
        n,
        null
      ), u.return = t, l.return = t, u.sibling = l, t.child = u, l = t.child, l.memoizedState = pc(n), l.childLanes = vc(
        e,
        f,
        n
      ), t.memoizedState = gc, Ci(null, l)) : (rl(t), mc(t, u));
    }
    var g = e.memoizedState;
    if (g !== null) {
      var y = g.dehydrated;
      if (y !== null)
        return $0(
          e,
          t,
          u,
          f,
          l,
          y,
          g,
          n
        );
    }
    return i ? (cl(), i = l.fallback, u = t.mode, g = e.child, y = g.sibling, l = Dn(g, {
      mode: "hidden",
      children: l.children
    }), l.subtreeFlags = g.subtreeFlags & 1206910976, y !== null ? i = Dn(y, i) : (i = Nl(
      i,
      u,
      n,
      null
    ), i.flags |= 2), i.return = t, l.return = t, l.sibling = i, t.child = l, Ci(null, l), l = t.child, i = e.child.memoizedState, i === null ? i = pc(n) : (u = i.cachePool, u !== null ? (g = Ke._currentValue, u = u.parent !== g ? { parent: g, pool: g } : u) : u = Wd(), i = {
      baseLanes: i.baseLanes | n,
      cachePool: u
    }), l.memoizedState = i, l.childLanes = vc(
      e,
      f,
      n
    ), t.memoizedState = gc, Ci(e.child, l)) : (rl(t), n = e.child, e = n.sibling, n = Dn(n, {
      mode: "visible",
      children: l.children
    }), n.return = t, n.sibling = null, e !== null && (f = t.deletions, f === null ? (t.deletions = [e], t.flags |= 16) : f.push(e)), t.child = n, t.memoizedState = null, n);
  }
  function mc(e, t) {
    return t = Zu(
      { mode: "visible", children: t },
      e.mode
    ), t.return = e, e.child = t;
  }
  function Zu(e, t) {
    return e = St(22, e, null, t), e.lanes = 0, e;
  }
  function Fu(e, t, n) {
    return Yl(t, e.child, null, n), e = mc(
      t,
      t.pendingProps.children
    ), e.flags |= 2, t.memoizedState = null, e;
  }
  function $0(e, t, n, l, i, u, f, g) {
    if (n)
      return t.flags & 256 ? (rl(t), t.flags &= -257, Fu(
        e,
        t,
        g
      )) : t.memoizedState !== null ? (cl(), t.child = e.child, t.flags |= 128, null) : (cl(), u = i.fallback, f = t.mode, i = Zu(
        { mode: "visible", children: i.children },
        f
      ), u = Nl(
        u,
        f,
        g,
        null
      ), u.flags |= 2, i.return = t, u.return = t, i.sibling = u, t.child = i, Yl(t, e.child, null, g), i = t.child, i.memoizedState = pc(g), i.childLanes = vc(
        e,
        l,
        g
      ), t.memoizedState = gc, Ci(null, i));
    if (rl(t), ps(u)) {
      if (l = u.nextSibling && u.nextSibling.dataset, l) var y = l.dgst;
      return l = y, l !== "" && (i = Error(r(419)), i.stack = "", i.digest = l, si({ value: i, source: null, stack: null })), Fu(
        e,
        t,
        g
      );
    }
    if (Qe || Ul(e, t, g, !1), l = (g & e.childLanes) !== 0, Qe || l) {
      if (ol.current !== null)
        return Fu(
          e,
          t,
          g
        );
      if (l = je, l !== null && (i = Ff(
        l,
        g
      ), i !== 0 && i !== f.retryLane))
        throw f.retryLane = i, Ml(e, i), Et(l, e, i), fc;
      return gs(u) || fo(), Fu(
        e,
        t,
        g
      );
    }
    return gs(u) ? (t.flags |= 192, t.child = e.child, null) : (e = f.treeContext, He = Ft(u.nextSibling), We = t, pe = !0, el = null, Qt = !1, e !== null && Fd(t, e), t = mc(
      t,
      i.children
    ), t.flags |= 134221824, t);
  }
  function dp(e, t, n) {
    e.lanes |= t;
    var l = e.alternate;
    l !== null && (l.lanes |= t), Ru(e.return, t, n);
  }
  function gp(e) {
    for (var t = null; e !== null; ) {
      var n = e.alternate;
      n !== null && ju(n) === null && (t = e), e = e.sibling;
    }
    return t;
  }
  function $u(e, t, n, l, i, u) {
    var f = e.memoizedState;
    f === null ? e.memoizedState = {
      isBackwards: t,
      rendering: null,
      renderingStartTime: 0,
      last: l,
      tail: n,
      tailMode: i,
      treeForkCount: u
    } : (f.isBackwards = t, f.rendering = null, f.renderingStartTime = 0, f.last = l, f.tail = n, f.tailMode = i, f.treeForkCount = u);
  }
  function hc(e) {
    var t = e.child;
    for (e.child = null; t !== null; ) {
      var n = t.sibling;
      t.sibling = e.child, e.child = t, t = n;
    }
  }
  function yc(e, t, n) {
    var l = t.pendingProps, i = l.revealOrder, u = l.tail;
    l = l.children;
    var f = it.current;
    if (t.flags & 128)
      return yi(t, f), null;
    var g = (f & 2) !== 0;
    if (g ? (f = f & 1 | 2, t.flags |= 128) : f &= 1, yi(t, f), i === "backwards" && e !== null ? (hc(e), $e(e, t, l, n), hc(e)) : $e(e, t, l, n), l = pe ? ci : 0, !g && e !== null && (e.flags & 128) !== 0)
      e: for (e = t.child; e !== null; ) {
        if (e.tag === 13)
          e.memoizedState !== null && dp(e, n, t);
        else if (e.tag === 19)
          dp(e, n, t);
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
    switch (i) {
      case "backwards":
        n = gp(t.child), n === null ? (i = t.child, t.child = null) : (i = n.sibling, n.sibling = null, hc(t)), $u(
          t,
          !0,
          i,
          null,
          u,
          l
        );
        break;
      case "unstable_legacy-backwards":
        for (n = null, i = t.child, t.child = null; i !== null; ) {
          if (e = i.alternate, e !== null && ju(e) === null) {
            t.child = i;
            break;
          }
          e = i.sibling, i.sibling = n, n = i, i = e;
        }
        $u(
          t,
          !0,
          n,
          null,
          u,
          l
        );
        break;
      case "together":
        $u(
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
        n = gp(t.child), n === null ? (i = t.child, t.child = null) : (i = n.sibling, n.sibling = null), $u(
          t,
          !1,
          i,
          n,
          u,
          l
        );
    }
    return t.child;
  }
  function pp(e, t, n) {
    var l = t.pendingProps;
    return nl(t, t.type, l.value), $e(e, t, l.children, n), t.child;
  }
  function Un(e, t, n) {
    if (e !== null && (t.dependencies = e.dependencies), gl |= t.lanes, (n & t.childLanes) === 0)
      if (e !== null) {
        if (Ul(
          e,
          t,
          n,
          !1
        ), (n & t.childLanes) === 0)
          return null;
      } else return null;
    if (e !== null && t.child !== e.child)
      throw Error(r(153));
    if (t.child !== null) {
      for (e = t.child, n = Dn(e, e.pendingProps), t.child = n, n.return = t; e.sibling !== null; )
        e = e.sibling, n = n.sibling = Dn(e, e.pendingProps), n.return = t;
      n.sibling = null;
    }
    return t.child;
  }
  function Sc(e, t) {
    return (e.lanes & t) !== 0 ? !0 : (e = e.dependencies, !!(e !== null && Tu(e)));
  }
  function I0(e, t, n) {
    switch (t.tag) {
      case 3:
        Wi(t, t.stateNode.containerInfo), nl(t, Ke, e.memoizedState.cache), jl();
        break;
      case 27:
      case 5:
        Zo(t);
        break;
      case 4:
        Wi(t, t.stateNode.containerInfo);
        break;
      case 10:
        nl(
          t,
          t.type,
          t.memoizedProps.value
        );
        break;
      case 31:
        if (t.memoizedState !== null)
          return t.flags |= 128, Xr(t), null;
        break;
      case 13:
        var l = t.memoizedState;
        if (l !== null) {
          if (l.dehydrated !== null)
            return rl(t), t.flags |= 128, null;
          l = Ul(
            e,
            t,
            n,
            !1
          );
          var i = t.child.childLanes;
          return l || (n & i) !== 0 ? fp(e, t, n) : (rl(t), e = Un(
            e,
            t,
            n
          ), e !== null ? e.sibling : null);
        }
        rl(t);
        break;
      case 19:
        if (t.flags & 128)
          return yc(
            e,
            t,
            n
          );
        if (i = (e.flags & 128) !== 0, l = (n & t.childLanes) !== 0, l || (Ul(
          e,
          t,
          n,
          !1
        ), l = (n & t.childLanes) !== 0), i) {
          if (l)
            return yc(
              e,
              t,
              n
            );
          t.flags |= 128;
        }
        if (i = t.memoizedState, i !== null && (i.rendering = null, i.tail = null, i.lastEffect = null), yi(t, it.current), l) break;
        return null;
      case 22:
        return t.lanes = 0, ip(
          e,
          t,
          n,
          t.pendingProps
        );
      case 24:
        nl(t, Ke, e.memoizedState.cache);
    }
    return Un(e, t, n);
  }
  function vp(e, t, n) {
    if (e !== null)
      if (e.memoizedProps !== t.pendingProps)
        Qe = !0;
      else {
        if (!Sc(e, n) && (t.flags & 128) === 0)
          return Qe = !1, I0(
            e,
            t,
            n
          );
        Qe = (e.flags & 131072) !== 0;
      }
    else
      Qe = !1, pe && (t.flags & 1048576) !== 0 && Zd(t, ci, t.index);
    switch (t.lanes = 0, t.tag) {
      case 16:
        e: {
          var l = t.pendingProps;
          if (e = Gl(t.elementType), t.type = e, typeof e == "function")
            Tr(e) ? (l = Xl(e, l), t.tag = 1, t = cp(
              null,
              t,
              e,
              l,
              n
            )) : (t.tag = 0, t = dc(
              null,
              t,
              e,
              l,
              n
            ));
          else {
            if (e != null) {
              var i = e.$$typeof;
              if (i === $) {
                t.tag = 11, t = np(
                  null,
                  t,
                  e,
                  l,
                  n
                );
                break e;
              } else if (i === Te) {
                t.tag = 14, t = lp(
                  null,
                  t,
                  e,
                  l,
                  n
                );
                break e;
              } else if (i === Ve) {
                t.tag = 10, t.type = e, t = pp(
                  null,
                  t,
                  n
                );
                break e;
              }
            }
            throw t = be(e) || e, Error(r(306, t, ""));
          }
        }
        return t;
      case 0:
        return dc(
          e,
          t,
          t.type,
          t.pendingProps,
          n
        );
      case 1:
        return l = t.type, i = Xl(
          l,
          t.pendingProps
        ), cp(
          e,
          t,
          l,
          i,
          n
        );
      case 3:
        e: {
          if (Wi(
            t,
            t.stateNode.containerInfo
          ), e === null) throw Error(r(387));
          l = t.pendingProps;
          var u = t.memoizedState;
          i = u.element, Br(e, t), hi(t, l, null, n);
          var f = t.memoizedState;
          if (l = f.cache, nl(t, Ke, l), l !== u.cache && Nr(
            t,
            [Ke],
            n,
            !0
          ), mi(), l = f.element, u.isDehydrated)
            if (u = {
              element: l,
              isDehydrated: !1,
              cache: f.cache
            }, t.updateQueue.baseState = u, t.memoizedState = u, t.flags & 256) {
              t = sp(
                e,
                t,
                l,
                n
              );
              break e;
            } else if (l !== i) {
              i = Yt(
                Error(r(424)),
                t
              ), si(i), t = sp(
                e,
                t,
                l,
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
              for (He = Ft(e.firstChild), We = t, pe = !0, el = null, Qt = !0, n = ig(
                t,
                null,
                l,
                n
              ), t.child = n; n; )
                n.flags = n.flags & -3 | 134221824, n = n.sibling;
            }
          else {
            if (jl(), l === i) {
              t = Un(
                e,
                t,
                n
              );
              break e;
            }
            $e(e, t, l, n);
          }
          t = t.child;
        }
        return t;
      case 26:
        return xa(e, t), e === null ? (n = Gv(
          t.type,
          null,
          t.pendingProps,
          null
        )) ? t.memoizedState = n : pe || (t.stateNode = Sv(
          t.type,
          t.pendingProps,
          $n.current,
          t
        )) : t.memoizedState = Gv(
          t.type,
          e.memoizedProps,
          t.pendingProps,
          e.memoizedState
        ), null;
      case 27:
        return Zo(t), e === null && pe && (l = t.stateNode = Uv(
          t.type,
          t.pendingProps,
          $n.current
        ), We = t, Qt = !0, i = He, hl(t.type) ? (vs = i, He = Ft(l.firstChild)) : He = i), $e(
          e,
          t,
          t.pendingProps.children,
          n
        ), xa(e, t), e === null && (t.flags |= 4194304), t.child;
      case 5:
        return e === null && pe && ((i = l = He) && (l = KS(
          l,
          t.type,
          t.pendingProps,
          Qt
        ), l !== null ? (t.stateNode = l, We = t, He = Ft(l.firstChild), Qt = !1, i = !0) : i = !1), i || tl(t)), Zo(t), i = t.type, u = t.pendingProps, f = e !== null ? e.memoizedProps : null, l = u.children, us(i, u) ? l = null : f !== null && us(i, f) && (t.flags |= 32), t.memoizedState !== null && (i = Fr(
          e,
          t,
          L0,
          null,
          null,
          n
        ), Ba._currentValue = i), xa(e, t), $e(e, t, l, n), t.child;
      case 6:
        return e === null && pe && ((e = n = He) && (n = XS(
          n,
          t.pendingProps,
          Qt
        ), n !== null ? (t.stateNode = n, We = t, He = null, e = !0) : e = !1), e || tl(t)), null;
      case 13:
        return fp(e, t, n);
      case 4:
        return Wi(
          t,
          t.stateNode.containerInfo
        ), l = t.pendingProps, e === null ? t.child = Yl(
          t,
          null,
          l,
          n
        ) : $e(e, t, l, n), t.child;
      case 11:
        return np(
          e,
          t,
          t.type,
          t.pendingProps,
          n
        );
      case 7:
        return l = t.pendingProps, xa(e, t), $e(e, t, l, n), t.child;
      case 8:
        return $e(
          e,
          t,
          t.pendingProps.children,
          n
        ), t.child;
      case 12:
        return $e(
          e,
          t,
          t.pendingProps.children,
          n
        ), t.child;
      case 10:
        return pp(e, t, n);
      case 9:
        return i = t.type._context, l = t.pendingProps.children, Vl(t), i = lt(i), l = l(i), t.flags |= 1, $e(e, t, l, n), t.child;
      case 14:
        return lp(
          e,
          t,
          t.type,
          t.pendingProps,
          n
        );
      case 15:
        return ap(
          e,
          t,
          t.type,
          t.pendingProps,
          n
        );
      case 19:
        return yc(e, t, n);
      case 31:
        return F0(e, t, n);
      case 22:
        return ip(
          e,
          t,
          n,
          t.pendingProps
        );
      case 24:
        return Vl(t), l = lt(Ke), e === null ? (i = Ur(), i === null && (i = je, u = jr(), i.pooledCache = u, u.refCount++, u !== null && (i.pooledCacheLanes |= n), i = u), t.memoizedState = { parent: l, cache: i }, Lr(t), nl(t, Ke, i)) : ((e.lanes & n) !== 0 && (Br(e, t), hi(t, null, null, n), mi()), i = e.memoizedState, u = t.memoizedState, i.parent !== l ? (i = { parent: l, cache: l }, t.memoizedState = i, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = i), nl(t, Ke, l)) : (l = u.cache, nl(t, Ke, l), l !== i.cache && Nr(
          t,
          [Ke],
          n,
          !0
        ))), $e(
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
        }), l = t.pendingProps, l.name != null && l.name !== "auto" ? t.flags |= e === null ? 18882560 : 18874368 : pe && Eu(t), e !== null && e.memoizedProps.name !== l.name ? t.flags |= 4194816 : xa(e, t), $e(e, t, l.children, n), t.child;
      case 29:
        throw t.pendingProps;
    }
    throw Error(r(156, t.tag));
  }
  function Vn(e) {
    e.flags |= 4;
  }
  function bc(e, t, n, l, i) {
    var u;
    if ((u = (e.mode & 32) !== 0) && (u = n === null ? Xv(t, l) : Xv(t, l) && (l.src !== n.src || l.srcSet !== n.srcSet)), u) {
      if (e.flags |= 16777216, (i & 335544128) === i)
        if (e.stateNode.complete) e.flags |= 8192;
        else if (kp()) e.flags |= 8192;
        else
          throw ql = Du, Vr;
    } else e.flags &= -16777217;
  }
  function mp(e, t) {
    if (t.type !== "stylesheet" || (t.state.loading & 4) !== 0)
      e.flags &= -16777217;
    else if (e.flags |= 16777216, !Qv(t))
      if (kp()) e.flags |= 8192;
      else
        throw ql = Du, Vr;
  }
  function Iu(e, t) {
    t !== null && (e.flags |= 4), e.flags & 16384 && (t = e.tag !== 22 ? Xf() : 536870912, e.lanes |= t, Ta |= t);
  }
  function Ei(e, t) {
    if (!pe)
      switch (e.tailMode) {
        case "visible":
          break;
        case "collapsed":
          for (var n = e.tail, l = null; n !== null; )
            n.alternate !== null && (l = n), n = n.sibling;
          l === null ? t || e.tail === null ? e.tail = null : e.tail.sibling = null : l.sibling = null;
          break;
        default:
          for (t = e.tail, n = null; t !== null; )
            t.alternate !== null && (n = t), t = t.sibling;
          n === null ? e.tail = null : n.sibling = null;
      }
  }
  function Ue(e) {
    var t = e.alternate !== null && e.alternate.child === e.child, n = 0, l = 0;
    if (t)
      for (var i = e.child; i !== null; )
        n |= i.lanes | i.childLanes, l |= i.subtreeFlags & 1206910976, l |= i.flags & 1206910976, i.return = e, i = i.sibling;
    else
      for (i = e.child; i !== null; )
        n |= i.lanes | i.childLanes, l |= i.subtreeFlags, l |= i.flags, i.return = e, i = i.sibling;
    return e.subtreeFlags |= l, e.childLanes = n, t;
  }
  function k0(e, t, n) {
    var l = t.pendingProps;
    switch (Ar(t), t.tag) {
      case 16:
      case 15:
      case 0:
      case 11:
      case 7:
      case 8:
      case 12:
      case 9:
      case 14:
        return Ue(t), null;
      case 1:
        return Ue(t), null;
      case 3:
        return n = t.stateNode, l = null, e !== null && (l = e.memoizedState.cache), t.memoizedState.cache !== l && (t.flags |= 2048), Nn(Ke), Pl(), n.pendingContext && (n.context = n.pendingContext, n.pendingContext = null), (e === null || e.child === null) && (pa(t) ? Vn(t) : e === null || e.memoizedState.isDehydrated && (t.flags & 256) === 0 || (t.flags |= 1024, zr())), Ue(t), null;
      case 26:
        var i = t.type, u = t.memoizedState;
        return e === null ? (Vn(t), u !== null ? (Ue(t), mp(t, u)) : (Ue(t), bc(
          t,
          i,
          null,
          l,
          n
        ))) : u ? u !== e.memoizedState ? (Vn(t), Ue(t), mp(t, u)) : (Ue(t), t.flags &= -16777217) : (e = e.memoizedProps, e !== l && Vn(t), Ue(t), bc(
          t,
          i,
          e,
          l,
          n
        )), null;
      case 27:
        if (eu(t), n = $n.current, i = t.type, e !== null && t.stateNode != null)
          e.memoizedProps !== l && Vn(t);
        else {
          if (!l) {
            if (t.stateNode === null)
              throw Error(r(166));
            return Ue(t), t.subtreeFlags &= -33554433, null;
          }
          e = Je.current, pa(t) ? $d(t) : (e = Uv(i, l, n), t.stateNode = e, Vn(t));
        }
        return Ue(t), t.subtreeFlags &= -33554433, null;
      case 5:
        if (eu(t), i = t.type, e !== null && t.stateNode != null)
          e.memoizedProps !== l && Vn(t);
        else {
          if (!l) {
            if (t.stateNode === null)
              throw Error(r(166));
            return Ue(t), t.subtreeFlags &= -33554433, null;
          }
          if (u = Je.current, pa(t))
            $d(t);
          else {
            var f = ji(
              $n.current
            );
            switch (u) {
              case 1:
                u = f.createElementNS(
                  "http://www.w3.org/2000/svg",
                  i
                );
                break;
              case 2:
                u = f.createElementNS(
                  "http://www.w3.org/1998/Math/MathML",
                  i
                );
                break;
              default:
                switch (i) {
                  case "svg":
                    u = f.createElementNS(
                      "http://www.w3.org/2000/svg",
                      i
                    );
                    break;
                  case "math":
                    u = f.createElementNS(
                      "http://www.w3.org/1998/Math/MathML",
                      i
                    );
                    break;
                  case "script":
                    u = f.createElement("div"), u.innerHTML = "<script><\/script>", u = u.removeChild(
                      u.firstChild
                    );
                    break;
                  case "select":
                    u = typeof l.is == "string" ? f.createElement("select", {
                      is: l.is
                    }) : f.createElement("select"), l.multiple ? u.multiple = !0 : l.size && (u.size = l.size);
                    break;
                  default:
                    u = typeof l.is == "string" ? f.createElement(i, { is: l.is }) : f.createElement(i);
                }
            }
            u[nt] = t, u[yt] = l;
            e: for (f = t.child; f !== null; ) {
              if (f.tag === 5 || f.tag === 6)
                u.appendChild(f.stateNode);
              else if (f.tag !== 4 && f.tag !== 27 && f.child !== null) {
                f.child.return = f, f = f.child;
                continue;
              }
              if (f === t) break e;
              for (; f.sibling === null; ) {
                if (f.return === null || f.return === t)
                  break e;
                f = f.return;
              }
              f.sibling.return = f.return, f = f.sibling;
            }
            t.stateNode = u;
            e: switch (ot(u, i, l), i) {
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
            l && Vn(t);
          }
        }
        return Ue(t), t.subtreeFlags &= -33554433, bc(
          t,
          t.type,
          e === null ? null : e.memoizedProps,
          t.pendingProps,
          n
        ), null;
      case 6:
        if (e && t.stateNode != null)
          e.memoizedProps !== l && Vn(t);
        else {
          if (typeof l != "string" && t.stateNode === null)
            throw Error(r(166));
          if (e = $n.current, pa(t)) {
            if (e = t.stateNode, n = t.memoizedProps, l = null, i = We, i !== null)
              switch (i.tag) {
                case 27:
                case 5:
                  l = i.memoizedProps;
              }
            e[nt] = t, e = !!(e.nodeValue === n || l !== null && l.suppressHydrationWarning === !0 || vv(e.nodeValue, n)), e || tl(t, !0);
          } else
            e = ji(e).createTextNode(
              l
            ), e[nt] = t, t.stateNode = e;
        }
        return Ue(t), null;
      case 31:
        if (n = t.memoizedState, e === null || e.memoizedState !== null) {
          if (l = pa(t), n !== null) {
            if (e === null) {
              if (!l) throw Error(r(318));
              if (e = t.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(r(557));
              e[nt] = t;
            } else
              jl(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            Ue(t), e = !1;
          } else
            n = zr(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = n), e = !0;
          if (!e)
            return t.flags & 256 ? (zt(t), t) : (zt(t), null);
          if ((t.flags & 128) !== 0)
            throw Error(r(558));
        }
        return Ue(t), null;
      case 13:
        if (l = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
          if (i = pa(t), l !== null && l.dehydrated !== null) {
            if (e === null) {
              if (!i) throw Error(r(318));
              if (i = t.memoizedState, i = i !== null ? i.dehydrated : null, !i) throw Error(r(317));
              i[nt] = t;
            } else
              jl(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            Ue(t), i = !1;
          } else
            i = zr(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = i), i = !0;
          if (!i)
            return t.flags & 256 ? (zt(t), t) : (zt(t), null);
        }
        return zt(t), (t.flags & 128) !== 0 ? (t.lanes = n, t) : (n = l !== null, e = e !== null && e.memoizedState !== null, n && (l = t.child, i = null, l.alternate !== null && l.alternate.memoizedState !== null && l.alternate.memoizedState.cachePool !== null && (i = l.alternate.memoizedState.cachePool.pool), u = null, l.memoizedState !== null && l.memoizedState.cachePool !== null && (u = l.memoizedState.cachePool.pool), u !== i && (l.flags |= 2048)), n !== e && n && (t.child.flags |= 8192), Iu(t, t.updateQueue), Ue(t), null);
      case 4:
        return Pl(), e === null && ts(t.stateNode.containerInfo), t.flags |= 67108864, Ue(t), null;
      case 10:
        return Nn(t.type), Ue(t), null;
      case 19:
        if (Qr(t), l = t.memoizedState, l === null) return Ue(t), null;
        if (i = (t.flags & 128) !== 0, u = l.rendering, u === null)
          if (i) Ei(l, !1);
          else {
            if (qe !== 0 || e !== null && (e.flags & 128) !== 0)
              for (e = t.child; e !== null; ) {
                if (u = ju(e), u !== null) {
                  for (t.flags |= 128, Ei(l, !1), e = u.updateQueue, t.updateQueue = e, Iu(t, e), t.subtreeFlags = 0, e = n, n = t.child; n !== null; )
                    Kd(n, e), n = n.sibling;
                  return yi(
                    t,
                    it.current & 1 | 2
                  ), pe && zn(t, l.treeForkCount), t.child;
                }
                e = e.sibling;
              }
            l.tail !== null && Tt() > oo && (t.flags |= 128, i = !0, Ei(l, !1), t.lanes = 4194304);
          }
        else {
          if (!i)
            if (e = ju(u), e !== null) {
              if (t.flags |= 128, i = !0, e = e.updateQueue, t.updateQueue = e, Iu(t, e), Ei(l, !0), l.tail === null && l.tailMode !== "collapsed" && l.tailMode !== "visible" && !u.alternate && !pe)
                return Ue(t), null;
            } else
              2 * Tt() - l.renderingStartTime > oo && n !== 536870912 && (t.flags |= 128, i = !0, Ei(l, !1), t.lanes = 4194304);
          l.isBackwards ? (u.sibling = t.child, t.child = u) : (e = l.last, e !== null ? e.sibling = u : t.child = u, l.last = u);
        }
        if (l.tail !== null) {
          e = l.tail;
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
          return l.rendering = e, l.tail = e.sibling, l.renderingStartTime = Tt(), e.sibling = null, u = it.current, u = i ? u & 1 | 2 : u & 1, l.tailMode === "visible" || l.tailMode === "collapsed" || !n || pe ? yi(t, u) : (n = u, ne(at, t), ne(it, n), st === null && (st = t)), pe && zn(t, l.treeForkCount), e;
        }
        return Ue(t), null;
      case 22:
      case 23:
        return zt(t), Kr(), l = t.memoizedState !== null, e !== null ? e.memoizedState !== null !== l && (t.flags |= 8192) : l && (t.flags |= 8192), l ? (n & 536870912) !== 0 && (t.flags & 128) === 0 && (Ue(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : Ue(t), n = t.updateQueue, n !== null && Iu(t, n.retryQueue), n = null, e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), l = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (l = t.memoizedState.cachePool.pool), l !== n && (t.flags |= 2048), e !== null && X(Bl), null;
      case 24:
        return n = null, e !== null && (n = e.memoizedState.cache), t.memoizedState.cache !== n && (t.flags |= 2048), Nn(Ke), Ue(t), null;
      case 25:
        return null;
      case 30:
        return t.flags |= 33554432, Ue(t), null;
    }
    throw Error(r(156, t.tag));
  }
  function J0(e, t) {
    switch (Ar(t), t.tag) {
      case 1:
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 3:
        return Nn(Ke), Pl(), e = t.flags, (e & 65536) !== 0 && (e & 128) === 0 ? (t.flags = e & -65537 | 128, t) : null;
      case 26:
      case 27:
      case 5:
        return eu(t), null;
      case 31:
        if (t.memoizedState !== null) {
          if (zt(t), t.alternate === null)
            throw Error(r(340));
          jl();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 13:
        if (zt(t), e = t.memoizedState, e !== null && e.dehydrated !== null) {
          if (t.alternate === null)
            throw Error(r(340));
          jl();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 19:
        return Qr(t), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, e = t.memoizedState, e !== null && (e.rendering = null, e.tail = null), t.flags |= 4, t) : null;
      case 4:
        return Pl(), null;
      case 10:
        return Nn(t.type), null;
      case 22:
      case 23:
        return zt(t), Kr(), e !== null && X(Bl), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 24:
        return Nn(Ke), null;
      case 25:
        return null;
      default:
        return null;
    }
  }
  function hp(e, t) {
    switch (Ar(t), t.tag) {
      case 3:
        Nn(Ke), Pl();
        break;
      case 26:
      case 27:
      case 5:
        eu(t);
        break;
      case 4:
        Pl();
        break;
      case 31:
        t.memoizedState !== null && zt(t);
        break;
      case 13:
        zt(t);
        break;
      case 19:
        Qr(t);
        break;
      case 10:
        Nn(t.type);
        break;
      case 22:
      case 23:
        zt(t), Kr(), e !== null && X(Bl);
        break;
      case 24:
        Nn(Ke);
    }
  }
  function _i(e, t) {
    try {
      var n = t.updateQueue, l = n !== null ? n.lastEffect : null;
      if (l !== null) {
        var i = l.next;
        n = i;
        do {
          if ((n.tag & e) === e) {
            l = void 0;
            var u = n.create, f = n.inst;
            l = u(), f.destroy = l;
          }
          n = n.next;
        } while (n !== i);
      }
    } catch (g) {
      De(t, t.return, g);
    }
  }
  function sl(e, t, n) {
    try {
      var l = t.updateQueue, i = l !== null ? l.lastEffect : null;
      if (i !== null) {
        var u = i.next;
        l = u;
        do {
          if ((l.tag & e) === e) {
            var f = l.inst, g = f.destroy;
            if (g !== void 0) {
              f.destroy = void 0, i = t;
              var y = n, w = g;
              try {
                w();
              } catch (M) {
                De(
                  i,
                  y,
                  M
                );
              }
            }
          }
          l = l.next;
        } while (l !== u);
      }
    } catch (M) {
      De(t, t.return, M);
    }
  }
  function yp(e) {
    var t = e.updateQueue;
    if (t !== null) {
      var n = e.stateNode;
      try {
        og(t, n);
      } catch (l) {
        De(e, e.return, l);
      }
    }
  }
  function Sp(e, t, n) {
    n.props = Xl(
      e.type,
      e.memoizedProps
    ), n.state = e.memoizedState;
    try {
      n.componentWillUnmount();
    } catch (l) {
      De(e, t, l);
    }
  }
  function gn(e, t) {
    try {
      var n = e.ref;
      if (n !== null) {
        switch (e.tag) {
          case 26:
          case 27:
          case 5:
            var l = e.stateNode;
            break;
          case 30:
            var i = e.stateNode, u = wn(e.memoizedProps, i);
            (i.ref === null || i.ref.name !== u) && (i.ref = Tv(u)), l = i.ref;
            break;
          case 7:
            if (e.stateNode === null) {
              var f = new Ut(e);
              m(
                e.child,
                !1,
                qS,
                f,
                void 0,
                void 0
              ), e.stateNode = f;
            }
            l = e.stateNode;
            break;
          default:
            l = e.stateNode;
        }
        typeof n == "function" ? e.refCleanup = n(l) : n.current = l;
      }
    } catch (g) {
      De(e, t, g);
    }
  }
  function ut(e, t) {
    var n = e.ref, l = e.refCleanup;
    if (n !== null)
      if (typeof l == "function")
        try {
          l();
        } catch (i) {
          De(e, t, i);
        } finally {
          e.refCleanup = null, e = e.alternate, e != null && (e.refCleanup = null);
        }
      else if (typeof n == "function")
        try {
          n(null);
        } catch (i) {
          De(e, t, i);
        }
      else n.current = null;
  }
  function ku(e, t) {
    if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && e.alternate === null && t !== null)
      for (var n = 0; n < t.length; n++)
        Mv(
          e.stateNode,
          t[n]
        );
  }
  function bp(e) {
    for (var t = e.return; t !== null && (Cc(t) && Mv(e.stateNode, t.stateNode), !xc(t)); )
      t = t.return;
  }
  function Ri(e) {
    for (var t = e.return; t !== null && (Cc(t) && YS(e.stateNode, t.stateNode), !xc(t)); )
      t = t.return;
  }
  function xc(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 27;
  }
  function Cc(e) {
    return e && e.tag === 7 && e.stateNode !== null;
  }
  function Ec(e) {
    var t = e.type, n = e.memoizedProps, l = e.stateNode;
    try {
      e: switch (t) {
        case "button":
        case "input":
        case "select":
        case "textarea":
          n.autoFocus && l.focus();
          break e;
        case "img":
          n.src ? l.src = n.src : n.srcSet && (l.srcset = n.srcSet);
      }
    } catch (i) {
      De(e, e.return, i);
    }
  }
  function _c(e, t, n) {
    try {
      var l = e.stateNode;
      ES(l, e.type, n, t), l[yt] = t;
    } catch (i) {
      De(e, e.return, i);
    }
  }
  function xp(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 26 || e.tag === 27 && hl(e.type) || e.tag === 4;
  }
  function Rc(e) {
    e: for (; ; ) {
      for (; e.sibling === null; ) {
        if (e.return === null || xp(e.return)) return null;
        e = e.return;
      }
      for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18; ) {
        if (e.tag === 27 && hl(e.type) || e.flags & 2 || e.child === null || e.tag === 4) continue e;
        e.child.return = e, e = e.child;
      }
      if (!(e.flags & 2)) return e.stateNode;
    }
  }
  function Tc(e, t, n, l) {
    var i = e.tag;
    if (i === 5 || i === 6)
      i = e.stateNode, t ? (n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n).insertBefore(i, t) : (t = n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n, t.appendChild(i), n = n._reactRootContainer, n != null || t.onclick !== null || (t.onclick = sn)), ku(e, l), Re = !0;
    else if (i !== 4 && (i === 27 && (ku(e, l), l = null, hl(e.type) && (n = e.stateNode, t = null)), e = e.child, e !== null))
      for (Tc(
        e,
        t,
        n,
        l
      ), e = e.sibling; e !== null; )
        Tc(
          e,
          t,
          n,
          l
        ), e = e.sibling;
  }
  function Ju(e, t, n, l) {
    var i = e.tag;
    if (i === 5 || i === 6)
      i = e.stateNode, t ? n.insertBefore(i, t) : n.appendChild(i), ku(e, l), Re = !0;
    else if (i !== 4 && (i === 27 && (ku(e, l), l = null, hl(e.type) && (n = e.stateNode)), e = e.child, e !== null))
      for (Ju(
        e,
        t,
        n,
        l
      ), e = e.sibling; e !== null; )
        Ju(
          e,
          t,
          n,
          l
        ), e = e.sibling;
  }
  function Cp(e) {
    var t = e.stateNode, n = e.memoizedProps;
    try {
      for (var l = e.type, i = t.attributes; i.length; )
        t.removeAttributeNode(i[0]);
      ot(t, l, n), t[nt] = e, t[yt] = n;
    } catch (u) {
      De(e, e.return, u);
    }
  }
  var Pu = !1, Mt = null;
  function Ep(e) {
    (e.tag === 30 || (e.subtreeFlags & 33554432) !== 0) && (Pu = !0);
  }
  var pn = null;
  function _p() {
    var e = pn;
    return pn = null, e;
  }
  var bt = 0;
  function Ca(e, t, n, l, i) {
    return bt = 0, Rp(
      e.child,
      t,
      n,
      l,
      i
    );
  }
  function Rp(e, t, n, l, i) {
    for (var u = !1; e !== null; ) {
      if (e.tag === 5) {
        var f = e.stateNode;
        if (l !== null) {
          var g = cs(f);
          l.push(g), g.view && (u = !0);
        } else
          u || cs(f).view && (u = !0);
        Pu = !0, _v(
          f,
          bt === 0 ? t : t + "_" + bt,
          n
        ), bt++;
      } else (e.tag !== 22 || e.memoizedState === null) && (e.tag === 30 && i || Rp(
        e.child,
        t,
        n,
        l,
        i
      ) && (u = !0));
      e = e.sibling;
    }
    return u;
  }
  function vn(e, t) {
    for (; e !== null; )
      e.tag === 5 ? Rv(e.stateNode, e.memoizedProps) : (e.tag !== 22 || e.memoizedState === null) && (e.tag === 30 && t || vn(
        e.child,
        t
      )), e = e.sibling;
  }
  function Wu(e) {
    if ((e.subtreeFlags & 18874368) !== 0)
      for (e = e.child; e !== null; ) {
        if ((e.tag !== 22 || e.memoizedState === null) && (Wu(e), e.tag === 30 && (e.flags & 18874368) !== 0 && e.stateNode.paired)) {
          var t = e.memoizedProps;
          if (t.name == null || t.name === "auto")
            throw Error(r(544));
          var n = t.name;
          t = An(t.default, t.share), t !== "none" && (Ca(
            e,
            n,
            t,
            null,
            !1
          ) || vn(e.child, !1));
        }
        e = e.sibling;
      }
  }
  function Oc(e, t) {
    if (e.tag === 30) {
      var n = e.stateNode, l = e.memoizedProps, i = wn(l, n), u = An(
        l.default,
        n.paired ? l.share : l.enter
      );
      u !== "none" ? Ca(e, i, u, null, !1) ? (Wu(e), n.paired || t || Da(e, l.onEnter)) : vn(e.child, !1) : Wu(e);
    } else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        Oc(e, t), e = e.sibling;
    else Wu(e);
  }
  function wc(e) {
    if (Mt !== null && Mt.size !== 0) {
      var t = Mt;
      if ((e.subtreeFlags & 18874368) !== 0)
        for (e = e.child; e !== null; ) {
          if (e.tag !== 22 || e.memoizedState === null) {
            if (e.tag === 30 && (e.flags & 18874368) !== 0) {
              var n = e.memoizedProps, l = n.name;
              if (l != null && l !== "auto") {
                var i = t.get(l);
                if (i !== void 0) {
                  var u = An(
                    n.default,
                    n.share
                  );
                  if (u !== "none" && (Ca(
                    e,
                    l,
                    u,
                    null,
                    !1
                  ) ? (u = e.stateNode, i.paired = u, u.paired = i, Da(e, n.onShare)) : vn(e.child, !1)), t.delete(l), t.size === 0) break;
                }
              }
            }
            wc(e);
          }
          e = e.sibling;
        }
    }
  }
  function Ac(e) {
    if (e.tag === 30) {
      var t = e.memoizedProps, n = wn(t, e.stateNode), l = Mt !== null ? Mt.get(n) : void 0, i = An(
        t.default,
        l !== void 0 ? t.share : t.exit
      );
      i !== "none" && (Ca(e, n, i, null, !1) ? l !== void 0 ? (i = e.stateNode, l.paired = i, i.paired = l, Mt.delete(n), Da(e, t.onShare)) : Da(e, t.onExit) : vn(e.child, !1)), Mt !== null && wc(e);
    } else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        Ac(e), e = e.sibling;
    else
      Mt !== null && wc(e);
  }
  function Tp(e) {
    for (e = e.child; e !== null; ) {
      if (e.tag === 30) {
        var t = e.memoizedProps, n = wn(t, e.stateNode);
        t = An(t.default, t.update), e.flags &= -5, t !== "none" && Ca(
          e,
          n,
          t,
          e.memoizedState = [],
          !1
        );
      } else
        (e.subtreeFlags & 33554432) !== 0 && Tp(e);
      e = e.sibling;
    }
  }
  function Dc(e) {
    if ((e.subtreeFlags & 18874368) !== 0)
      for (e = e.child; e !== null; ) {
        if (e.tag !== 22 || e.memoizedState === null) {
          if (e.tag === 30 && (e.flags & 18874368) !== 0) {
            var t = e.stateNode;
            t.paired !== null && (t.paired = null, vn(e.child, !1));
          }
          Dc(e);
        }
        e = e.sibling;
      }
  }
  function eo(e) {
    if (e.tag === 30)
      e.stateNode.paired = null, vn(e.child, !1), Dc(e);
    else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        eo(e), e = e.sibling;
    else Dc(e);
  }
  function Op(e) {
    for (e = e.child; e !== null; )
      e.tag === 30 ? vn(e.child, !1) : (e.subtreeFlags & 33554432) !== 0 && Op(e), e = e.sibling;
  }
  function zc(e, t, n, l, i, u, f) {
    for (var g = !1; t !== null; ) {
      if (t.tag === 5) {
        var y = t.stateNode;
        if (u !== null && bt < u.length) {
          var w = u[bt], M = cs(y);
          (w.view || M.view) && (g = !0);
          var L;
          if (L = (e.flags & 4) === 0)
            if (M.clip) L = !0;
            else {
              L = w.rect;
              var T = M.rect;
              L = L.y !== T.y || L.x !== T.x || L.height !== T.height || L.width !== T.width;
            }
          L && (e.flags |= 4), M.abs ? M = !w.abs : (w = w.rect, M = M.rect, M = w.height !== M.height || w.width !== M.width), M && (e.flags |= 32);
        } else e.flags |= 32;
        (e.flags & 4) !== 0 && _v(
          y,
          bt === 0 ? n : n + "_" + bt,
          i
        ), g && (e.flags & 4) !== 0 || (pn === null && (pn = []), pn.push(
          y,
          bt === 0 ? l : l + "_" + bt,
          t.memoizedProps
        )), bt++;
      } else (t.tag !== 22 || t.memoizedState === null) && (t.tag === 30 && f ? e.flags |= t.flags & 32 : zc(
        e,
        t.child,
        n,
        l,
        i,
        u,
        f
      ) && (g = !0));
      t = t.sibling;
    }
    return g;
  }
  function wp(e, t) {
    for (e = e.child; e !== null; ) {
      if (e.tag === 30) {
        var n = e.memoizedProps, l = e.stateNode, i = wn(n, l), u = An(n.default, n.update), f;
        f = e.memoizedState, e.memoizedState = null, l = e;
        var g = e.child;
        bt = 0, i = zc(
          l,
          g,
          i,
          i,
          u,
          f,
          !1
        ), (e.flags & 4) !== 0 && i && Da(e, n.onUpdate);
      } else
        (e.subtreeFlags & 33554432) !== 0 && wp(e);
      e = e.sibling;
    }
  }
  var et = !1, we = !1, mn = !1, Mc = !1, Ap = typeof WeakSet == "function" ? WeakSet : Set, tt = null, hn = !1, Ti = !1, to = !1, Nc = !1;
  function P0(e, t, n) {
    if (e = e.containerInfo, as = Ga, e = Nd(e), Sr(e)) {
      if ("selectionStart" in e)
        var l = {
          start: e.selectionStart,
          end: e.selectionEnd
        };
      else
        e: {
          l = (l = e.ownerDocument) && l.defaultView || window;
          var i = l.getSelection && l.getSelection();
          if (i && i.rangeCount !== 0) {
            l = i.anchorNode;
            var u = i.anchorOffset, f = i.focusNode;
            i = i.focusOffset;
            try {
              l.nodeType, f.nodeType;
            } catch {
              l = null;
              break e;
            }
            var g = 0, y = -1, w = -1, M = 0, L = 0, T = e, z = null;
            t: for (; ; ) {
              for (var Q; T !== l || u !== 0 && T.nodeType !== 3 || (y = g + u), T !== f || i !== 0 && T.nodeType !== 3 || (w = g + i), T.nodeType === 3 && (g += T.nodeValue.length), (Q = T.firstChild) !== null; )
                z = T, T = Q;
              for (; ; ) {
                if (T === e) break t;
                if (z === l && ++M === u && (y = g), z === f && ++L === i && (w = g), (Q = T.nextSibling) !== null) break;
                T = z, z = T.parentNode;
              }
              T = Q;
            }
            l = y === -1 || w === -1 ? null : { start: y, end: w };
          } else l = null;
        }
      l = l || { start: 0, end: 0 };
    } else l = null;
    for (is = { focusedElem: e, selectionRange: l }, Ga = !1, n = (n & 335544064) === n, tt = t, t = n ? 9270 : 1024; tt !== null; ) {
      if (e = tt, n && (l = e.deletions, l !== null))
        for (u = 0; u < l.length; u++)
          n && Ac(l[u]);
      if (e.alternate === null && (e.flags & 2) !== 0)
        n && Ep(e), no(n);
      else {
        if (e.tag === 22) {
          if (l = e.alternate, e.memoizedState !== null) {
            l !== null && l.memoizedState === null && n && Ac(l), no(n);
            continue;
          } else if (l !== null && l.memoizedState !== null) {
            n && Ep(e), no(n);
            continue;
          }
        }
        l = e.child, (e.subtreeFlags & t) !== 0 && l !== null ? (l.return = e, tt = l) : (n && Tp(e), no(n));
      }
    }
    Mt = null;
  }
  function no(e) {
    for (; tt !== null; ) {
      var t = tt, n = e, l = t.alternate, i = t.flags;
      switch (t.tag) {
        case 0:
        case 11:
        case 15:
          break;
        case 1:
          if ((i & 1024) !== 0 && l !== null) {
            n = void 0, i = l.memoizedProps, l = l.memoizedState;
            var u = t.stateNode;
            try {
              var f = Xl(
                t.type,
                i
              );
              n = u.getSnapshotBeforeUpdate(
                f,
                l
              ), u.__reactInternalSnapshotBeforeUpdate = n;
            } catch (g) {
              De(t, t.return, g);
            }
          }
          break;
        case 3:
          if ((i & 1024) !== 0) {
            if (l = t.stateNode.containerInfo, n = l.nodeType, n === 9)
              ds(l);
            else if (n === 1)
              switch (l.nodeName) {
                case "HEAD":
                case "HTML":
                case "BODY":
                  ds(l);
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
          n && l !== null && (n = wn(
            l.memoizedProps,
            l.stateNode
          ), i = t.memoizedProps, i = An(i.default, i.update), i !== "none" && Ca(
            l,
            n,
            i,
            l.memoizedState = [],
            !0
          ));
          break;
        default:
          if ((i & 1024) !== 0) throw Error(r(163));
      }
      if (l = t.sibling, l !== null) {
        l.return = t.return, tt = l;
        break;
      }
      tt = t.return;
    }
  }
  function Dp(e, t, n) {
    var l = n.flags;
    switch (n.tag) {
      case 0:
      case 11:
      case 15:
        yn(e, n), l & 4 && _i(5, n);
        break;
      case 1:
        if (yn(e, n), l & 4)
          if (e = n.stateNode, t === null)
            try {
              e.componentDidMount();
            } catch (f) {
              De(n, n.return, f);
            }
          else {
            var i = Xl(
              n.type,
              t.memoizedProps
            );
            t = t.memoizedState;
            try {
              e.componentDidUpdate(
                i,
                t,
                e.__reactInternalSnapshotBeforeUpdate
              );
            } catch (f) {
              De(
                n,
                n.return,
                f
              );
            }
          }
        l & 64 && yp(n), l & 512 && gn(n, n.return);
        break;
      case 3:
        if (yn(e, n), l & 64 && (e = n.updateQueue, e !== null)) {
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
            og(e, t);
          } catch (f) {
            De(n, n.return, f);
          }
        }
        break;
      case 27:
        t === null && l & 4 && Cp(n);
      case 26:
      case 5:
        yn(e, n), t === null && l & 4 && Ec(n), l & 512 && gn(n, n.return);
        break;
      case 12:
        yn(e, n);
        break;
      case 31:
        yn(e, n), l & 4 && jp(e, n);
        break;
      case 13:
        yn(e, n), l & 4 && Hp(e, n), l & 64 && (e = n.memoizedState, e !== null && (e = e.dehydrated, e !== null && (n = sS.bind(
          null,
          n
        ), QS(e, n))));
        break;
      case 22:
        if (l = n.memoizedState !== null || et, !l) {
          var u = t !== null && t.memoizedState !== null || we;
          t = et, i = we, et = l, (we = u) && !i ? (l = 2, (n.subtreeFlags & 8772) !== 0 && (l |= 1), tn(
            e,
            n,
            l
          )) : yn(e, n), et = t, we = i;
        }
        break;
      case 30:
        yn(e, n), l & 512 && gn(n, n.return);
        break;
      case 7:
        l & 512 && gn(n, n.return);
      default:
        yn(e, n);
    }
  }
  function jc(e, t) {
    for (e = e.child; e !== null; )
      zp(e, t), e = e.sibling;
  }
  function zp(e, t) {
    switch (e.tag) {
      case 5:
      case 26:
        try {
          var n = e.stateNode;
          if (t) {
            var l = n.style;
            typeof l.setProperty == "function" ? l.setProperty("display", "none", "important") : l.display = "none";
          } else {
            var i = e.stateNode, u = e.memoizedProps.style, f = u != null && u.hasOwnProperty("display") ? u.display : null;
            i.style.display = f == null || typeof f == "boolean" ? "" : ("" + f).trim();
          }
        } catch (y) {
          De(e, e.return, y);
        }
        Hc(e, t);
        break;
      case 6:
        try {
          e.stateNode.nodeValue = t ? "" : e.memoizedProps, Re = !0;
        } catch (y) {
          De(e, e.return, y);
        }
        break;
      case 18:
        try {
          var g = e.stateNode;
          t ? Ev(g, !0) : Ev(e.stateNode, !1);
        } catch (y) {
          De(e, e.return, y);
        }
        break;
      case 22:
      case 23:
        e.memoizedState === null && jc(e, t);
        break;
      default:
        jc(e, t);
    }
  }
  function Hc(e, t) {
    if (e.subtreeFlags & 67108864)
      for (e = e.child; e !== null; ) {
        e: {
          var n = e, l = t;
          switch (n.tag) {
            case 4:
              zp(n, l);
              break e;
            case 22:
              n.memoizedState === null && Hc(n, l);
              break e;
            default:
              Hc(n, l);
          }
        }
        e = e.sibling;
      }
  }
  function Mp(e) {
    var t = e.alternate;
    t !== null && (e.alternate = null, Mp(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && ou(t)), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
  }
  var Le = null, xt = !1;
  function Wt(e, t, n) {
    for (n = n.child; n !== null; )
      Np(e, t, n), n = n.sibling;
  }
  function Np(e, t, n) {
    if (Ot && typeof Ot.onCommitFiberUnmount == "function")
      try {
        Ot.onCommitFiberUnmount(Ia, n);
      } catch {
      }
    switch (n.tag) {
      case 26:
        we || ut(n, t), Wt(
          e,
          t,
          n
        ), n.memoizedState ? n.memoizedState.count-- : n.stateNode && !we && (n = n.stateNode, n.parentNode.removeChild(n));
        break;
      case 27:
        we || ut(n, t), Ri(n);
        var l = Le, i = xt;
        hl(n.type) && (Le = n.stateNode, xt = !1), Wt(
          e,
          t,
          n
        ), Vv(
          n.stateNode,
          n.type,
          n.memoizedProps
        ), Le = l, xt = i;
        break;
      case 5:
        we || ut(n, t), Ri(n);
      case 6:
        if (n.tag === 6 && Ri(n), l = Le, i = xt, Le = null, Wt(
          e,
          t,
          n
        ), Le = l, xt = i, Le !== null)
          if (xt)
            try {
              (Le.nodeType === 9 ? Le.body : Le.nodeName === "HTML" ? Le.ownerDocument.body : Le).removeChild(n.stateNode), Re = !0;
            } catch (u) {
              De(
                n,
                t,
                u
              );
            }
          else
            try {
              Le.removeChild(n.stateNode), Re = !0;
            } catch (u) {
              De(
                n,
                t,
                u
              );
            }
        break;
      case 18:
        Le !== null && (xt ? (e = Le, Cv(
          e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e,
          n.stateNode
        ), qa(e)) : Cv(Le, n.stateNode));
        break;
      case 4:
        l = Le, i = xt, Le = n.stateNode.containerInfo, xt = !0, Wt(
          e,
          t,
          n
        ), Le = l, xt = i;
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        sl(2, n, t), we || sl(4, n, t), Wt(
          e,
          t,
          n
        );
        break;
      case 1:
        we || (ut(n, t), l = n.stateNode, typeof l.componentWillUnmount == "function" && Sp(
          n,
          t,
          l
        )), Wt(
          e,
          t,
          n
        );
        break;
      case 21:
        Wt(
          e,
          t,
          n
        );
        break;
      case 22:
        we = (l = we) || n.memoizedState !== null, Wt(
          e,
          t,
          n
        ), we = l;
        break;
      case 30:
        ut(n, t), Wt(
          e,
          t,
          n
        );
        break;
      case 7:
        we || ut(n, t), Wt(
          e,
          t,
          n
        );
        break;
      default:
        Wt(
          e,
          t,
          n
        );
    }
  }
  function jp(e, t) {
    if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null))) {
      e = e.dehydrated;
      try {
        qa(e);
      } catch (n) {
        De(t, t.return, n);
      }
    }
  }
  function Hp(e, t) {
    if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null && (e = e.dehydrated, e !== null))))
      try {
        qa(e);
      } catch (n) {
        De(t, t.return, n);
      }
  }
  function W0(e) {
    switch (e.tag) {
      case 31:
      case 13:
      case 19:
        var t = e.stateNode;
        return t === null && (t = e.stateNode = new Ap()), t;
      case 22:
        return e = e.stateNode, t = e._retryCache, t === null && (t = e._retryCache = new Ap()), t;
      default:
        throw Error(r(435, e.tag));
    }
  }
  function lo(e, t) {
    var n = W0(e);
    t.forEach(function(l) {
      if (!n.has(l)) {
        n.add(l);
        var i = fS.bind(null, e, l);
        l.then(i, i);
      }
    });
  }
  function vt(e, t, n) {
    var l = t.deletions;
    if (l !== null)
      for (var i = 0; i < l.length; i++) {
        var u = l[i], f = e, g = t, y = g;
        e: for (; y !== null; ) {
          switch (y.tag) {
            case 27:
              if (hl(y.type)) {
                Le = y.stateNode, xt = !1;
                break e;
              }
              break;
            case 5:
              Le = y.stateNode, xt = !1;
              break e;
            case 3:
            case 4:
              Le = y.stateNode.containerInfo, xt = !0;
              break e;
          }
          y = y.return;
        }
        if (Le === null) throw Error(r(160));
        Np(f, g, u), Le = null, xt = !1, f = u.alternate, f !== null && (f.return = null), u.return = null;
      }
    if (t.subtreeFlags & 13886)
      for (t = t.child; t !== null; )
        Up(t, e, n), t = t.sibling;
  }
  var en = null;
  function Up(e, t, n) {
    var l = e.alternate, i = e.flags;
    switch (e.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        if (i & 4 && (l = e.updateQueue, l = l !== null ? l.events : null, l !== null))
          for (var u = 0; u < l.length; u++) {
            var f = l[u];
            f.ref.impl = f.nextImpl;
          }
        vt(t, e, n), mt(e), i & 4 && (sl(3, e, e.return), _i(3, e), sl(5, e, e.return));
        break;
      case 1:
        vt(t, e, n), mt(e), i & 512 && (we || l === null || ut(l, l.return)), i & 64 && et && (e = e.updateQueue, e !== null && (t = e.callbacks, t !== null && (n = e.shared.hiddenCallbacks, e.shared.hiddenCallbacks = n === null ? t : n.concat(t))));
        break;
      case 26:
        if (u = en, vt(t, e, n), mt(e), i & 512 && (we || l === null || ut(l, l.return)), i & 4)
          if (i = l !== null ? l.memoizedState : null, n = e.memoizedState, l === null)
            if (n === null)
              if (e.stateNode === null)
                if (et)
                  e.stateNode = Sv(
                    e.type,
                    e.memoizedProps,
                    t.containerInfo,
                    e
                  );
                else {
                  e: {
                    t = e.type, n = e.memoizedProps, i = u.ownerDocument || u;
                    t: switch (t) {
                      case "title":
                        l = i.getElementsByTagName("title")[0], (!l || l[Pa] || l[nt] || l.namespaceURI === "http://www.w3.org/2000/svg" || l.hasAttribute("itemprop")) && (l = i.createElement(t), i.head.insertBefore(
                          l,
                          i.querySelector("head > title")
                        )), ot(l, t, n), l[nt] = e, Pe(l), t = l;
                        break e;
                      case "link":
                        if (u = Kv(
                          "link",
                          "href",
                          i
                        ).get(t + (n.href || ""))) {
                          for (f = 0; f < u.length; f++)
                            if (l = u[f], l.getAttribute("href") === (n.href == null || n.href === "" ? null : n.href) && l.getAttribute("rel") === (n.rel == null ? null : n.rel) && l.getAttribute("title") === (n.title == null ? null : n.title) && l.getAttribute("crossorigin") === (n.crossOrigin == null ? null : n.crossOrigin)) {
                              u.splice(f, 1);
                              break t;
                            }
                        }
                        l = i.createElement(t), ot(l, t, n), i.head.appendChild(l);
                        break;
                      case "meta":
                        if (u = Kv(
                          "meta",
                          "content",
                          i
                        ).get(t + (n.content || ""))) {
                          for (f = 0; f < u.length; f++)
                            if (l = u[f], l.getAttribute("content") === (n.content == null ? null : "" + n.content) && l.getAttribute("name") === (n.name == null ? null : n.name) && l.getAttribute("property") === (n.property == null ? null : n.property) && l.getAttribute("http-equiv") === (n.httpEquiv == null ? null : n.httpEquiv) && l.getAttribute("charset") === (n.charSet == null ? null : n.charSet)) {
                              u.splice(f, 1);
                              break t;
                            }
                        }
                        l = i.createElement(t), ot(l, t, n), i.head.appendChild(l);
                        break;
                      default:
                        throw Error(r(468, t));
                    }
                    l[nt] = e, Pe(l), t = l;
                  }
                  e.stateNode = t;
                }
              else
                et || Ss(u, e.type, e.stateNode);
            else
              e.stateNode = Yv(
                u,
                n,
                e.memoizedProps
              );
          else
            i !== n ? (i === null ? (t = l.stateNode, t === null || we || t.parentNode.removeChild(t)) : i.count--, n === null ? et || Ss(u, e.type, e.stateNode) : Yv(u, n, e.memoizedProps)) : n === null && e.stateNode !== null && _c(
              e,
              e.memoizedProps,
              l.memoizedProps
            );
        break;
      case 27:
        vt(t, e, n), mt(e), i & 512 && (we || l === null || ut(l, l.return)), l !== null && i & 4 && _c(
          e,
          e.memoizedProps,
          l.memoizedProps
        );
        break;
      case 5:
        if (u = mn, mn = !1, vt(t, e, n), mn = u, mt(e), i & 512 && (we || l === null || ut(l, l.return)), e.flags & 32) {
          t = e.stateNode;
          try {
            aa(t, ""), Re = !0;
          } catch (M) {
            De(e, e.return, M);
          }
        }
        i & 4 && e.stateNode != null && (t = e.memoizedProps, _c(
          e,
          t,
          l !== null ? l.memoizedProps : t
        )), i & 1024 && (Mc = !0);
        break;
      case 6:
        if (vt(t, e, n), mt(e), i & 4) {
          if (e.stateNode === null)
            throw Error(r(162));
          t = e.memoizedProps, n = e.stateNode;
          try {
            n.nodeValue = t, Re = !0;
          } catch (M) {
            De(e, e.return, M);
          }
        }
        break;
      case 3:
        if (Re = !1, So = null, u = en, en = Hi(t.containerInfo), vt(t, e, n), en = u, mt(e), i & 4 && l !== null && l.memoizedState.isDehydrated)
          try {
            qa(t.containerInfo);
          } catch (M) {
            De(e, e.return, M);
          }
        Mc && (Mc = !1, Vp(e)), Re = !1;
        break;
      case 4:
        i = mn, mn = et, l = ld(), u = en, en = Hi(
          e.stateNode.containerInfo
        ), vt(t, e, n), mt(e), en = u, Re && Ti && (to = !0), Re = l, mn = i;
        break;
      case 12:
        vt(t, e, n), mt(e);
        break;
      case 31:
        vt(t, e, n), mt(e), i & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, lo(e, t)));
        break;
      case 13:
        vt(t, e, n), mt(e), e.child.flags & 8192 && e.memoizedState !== null != (l !== null && l.memoizedState !== null) && (uo = Tt()), i & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, lo(e, t)));
        break;
      case 22:
        u = e.memoizedState !== null, f = l !== null && l.memoizedState !== null;
        var g = et, y = we, w = mn;
        et = g || u, mn = w || u, we = y || f, vt(t, e, n), we = y, mn = w, et = g, mt(e), i & 8192 && (t = e.stateNode, t._visibility = u ? t._visibility & -2 : t._visibility | 1, !u || l === null || f || et || we || (t = f || we, n = et, l = we, et = u || et, we = t, fl(e, 2), et = n, we = l), !u && mn || jc(e, u)), i & 4 && (t = e.updateQueue, t !== null && (n = t.retryQueue, n !== null && (t.retryQueue = null, lo(e, n))));
        break;
      case 19:
        vt(t, e, n), mt(e), i & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, lo(e, t)));
        break;
      case 30:
        i & 512 && (we || l === null || ut(l, l.return)), i = ld(), u = Ti, f = (n & 335544064) === n, g = e.memoizedProps, Ti = f && An(
          g.default,
          g.update
        ) !== "none", vt(t, e, n), mt(e), f && l !== null && Re && (e.flags |= 4), Ti = u, Re = i;
        break;
      case 21:
        break;
      case 7:
        i & 512 && (we || l === null || ut(l, l.return)), l && l.stateNode !== null && (l.stateNode._fragmentFiber = e);
      default:
        vt(t, e, n), mt(e);
    }
  }
  function mt(e) {
    var t = e.flags;
    if (t & 2) {
      try {
        for (var n, l = e.return; l !== null; ) {
          if (xp(l)) {
            n = l;
            break;
          }
          l = l.return;
        }
        l = null;
        for (var i = e.return; i !== null; ) {
          if (Cc(i)) {
            var u = i.stateNode;
            l === null ? l = [u] : l.push(u);
          }
          if (xc(i)) break;
          i = i.return;
        }
        var f = l;
        if (n == null) throw Error(r(160));
        switch (n.tag) {
          case 27:
            var g = n.stateNode, y = Rc(e);
            Ju(
              e,
              y,
              g,
              f
            );
            break;
          case 5:
            var w = n.stateNode;
            n.flags & 32 && (aa(w, ""), n.flags &= -33);
            var M = Rc(e);
            Ju(
              e,
              M,
              w,
              f
            );
            break;
          case 3:
          case 4:
            var L = n.stateNode.containerInfo, T = Rc(e);
            Tc(
              e,
              T,
              L,
              f
            );
            break;
          default:
            throw Error(r(161));
        }
      } catch (z) {
        De(e, e.return, z);
      }
      e.flags &= -3;
    }
    t & 4096 && (e.flags &= -4097);
  }
  function Vp(e) {
    if (e.subtreeFlags & 1024)
      for (e = e.child; e !== null; ) {
        var t = e;
        Vp(t), t.tag === 5 && t.flags & 1024 && (t = t.stateNode, Ga = !0, t.reset(), Ga = !1), e = e.sibling;
      }
  }
  function Ea(e, t) {
    if (t.subtreeFlags & 9270)
      for (t = t.child; t !== null; )
        Lp(t, e), t = t.sibling;
    else wp(t);
  }
  function Lp(e, t) {
    var n = e.alternate;
    if (n === null) Oc(e, !1);
    else
      switch (e.tag) {
        case 3:
          if (Nc = hn = !1, _p(), Ea(t, e), !hn && !to) {
            if (e = pn, e !== null)
              for (var l = 0; l < e.length; l += 3) {
                n = e[l];
                var i = e[l + 1];
                Rv(n, e[l + 2]), n = n.ownerDocument.documentElement, n !== null && n.animate(
                  { opacity: [0, 0], pointerEvents: ["none", "none"] },
                  {
                    duration: 0,
                    fill: "forwards",
                    pseudoElement: "::view-transition-group(" + i + ")"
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
            )), Nc = !0;
          }
          pn = null;
          break;
        case 5:
          Ea(t, e);
          break;
        case 4:
          l = hn, hn = !1, Ea(t, e), hn && (to = !0), hn = l;
          break;
        case 22:
          e.memoizedState === null && (n.memoizedState !== null ? Oc(e, !1) : Ea(t, e));
          break;
        case 30:
          l = hn, i = _p(), hn = !1, Ea(t, e), hn && (e.flags |= 4);
          var u = e.memoizedProps, f = e.stateNode;
          t = wn(u, f), f = wn(n.memoizedProps, f);
          var g = An(u.default, u.update);
          g === "none" ? t = !1 : (u = n.memoizedState, n.memoizedState = null, n = e.child, bt = 0, t = zc(
            e,
            n,
            t,
            f,
            g,
            u,
            !0
          ), bt !== (u === null ? 0 : u.length) && (e.flags |= 32)), (e.flags & 4) !== 0 && t ? (Da(
            e,
            e.memoizedProps.onUpdate
          ), pn = i) : i !== null && (i.push.apply(i, pn), pn = i), hn = (e.flags & 32) !== 0 ? !0 : l;
          break;
        default:
          Ea(t, e);
      }
  }
  function yn(e, t) {
    if (t.subtreeFlags & 8772)
      for (t = t.child; t !== null; )
        Dp(e, t.alternate, t), t = t.sibling;
  }
  function fl(e, t) {
    for (e = e.child; e !== null; ) {
      var n = e, l = t;
      switch (n.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          sl(4, n, n.return), fl(
            n,
            l
          );
          break;
        case 1:
          ut(n, n.return);
          var i = n.stateNode;
          typeof i.componentWillUnmount == "function" && Sp(
            n,
            n.return,
            i
          ), fl(
            n,
            l
          );
          break;
        case 27:
          (l & 2) !== 0 && Vv(
            n.stateNode,
            n.type,
            n.memoizedProps
          );
        case 5:
          ut(n, n.return), n.tag !== 5 && n.tag !== 27 || Ri(n), fl(
            n,
            l
          );
          break;
        case 6:
          Ri(n);
          break;
        case 26:
          ut(n, n.return), i = n.stateNode, n.memoizedState !== null || i === null || we || i.parentNode.removeChild(i), fl(
            n,
            l
          );
          break;
        case 22:
          n.memoizedState === null && fl(
            n,
            l
          );
          break;
        case 30:
          ut(n, n.return), fl(
            n,
            l
          );
          break;
        case 7:
          ut(n, n.return);
        default:
          fl(
            n,
            l
          );
      }
      e = e.sibling;
    }
  }
  function tn(e, t, n) {
    for (n = (t.subtreeFlags & 8772) !== 0 ? n : n & -2, t = t.child; t !== null; ) {
      var l = t.alternate, i = e, u = t, f = u.flags, g = (n & 1) !== 0;
      switch (u.tag) {
        case 0:
        case 11:
        case 15:
          tn(
            i,
            u,
            n
          ), _i(4, u);
          break;
        case 1:
          if (tn(
            i,
            u,
            n
          ), l = u, i = l.stateNode, typeof i.componentDidMount == "function")
            try {
              i.componentDidMount();
            } catch (M) {
              De(l, l.return, M);
            }
          if (l = u, i = l.updateQueue, i !== null) {
            var y = l.stateNode;
            try {
              var w = i.shared.hiddenCallbacks;
              if (w !== null)
                for (i.shared.hiddenCallbacks = null, i = 0; i < w.length; i++)
                  ug(w[i], y);
            } catch (M) {
              De(l, l.return, M);
            }
          }
          g && f & 64 && yp(u), gn(u, u.return);
          break;
        case 27:
          (n & 2) !== 0 && Cp(u);
        case 5:
          u.tag !== 5 && u.tag !== 27 || bp(u), tn(
            i,
            u,
            n
          ), g && l === null && f & 4 && Ec(u), gn(u, u.return);
          break;
        case 6:
          bp(u);
          break;
        case 26:
          y = u.stateNode, u.memoizedState !== null || y === null || et || Ss(
            Hi(y.ownerDocument),
            u.type,
            y
          ), tn(
            i,
            u,
            n
          ), g && l === null && f & 4 && Ec(u), gn(u, u.return);
          break;
        case 12:
          tn(
            i,
            u,
            n
          );
          break;
        case 31:
          tn(
            i,
            u,
            n
          ), g && f & 4 && jp(i, u);
          break;
        case 13:
          tn(
            i,
            u,
            n
          ), g && f & 4 && Hp(i, u);
          break;
        case 22:
          u.memoizedState === null && tn(
            i,
            u,
            n
          ), gn(u, u.return);
          break;
        case 30:
          tn(
            i,
            u,
            n
          ), gn(u, u.return);
          break;
        case 7:
          gn(u, u.return);
        default:
          tn(
            i,
            u,
            n
          );
      }
      t = t.sibling;
    }
  }
  function Uc(e, t) {
    var n = null;
    e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), e = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (e = t.memoizedState.cachePool.pool), e !== n && (e != null && e.refCount++, n != null && fi(n));
  }
  function Vc(e, t) {
    e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== e && (t.refCount++, e != null && fi(e));
  }
  function Zt(e, t, n, l) {
    var i = (n & 335544064) === n;
    if (t.subtreeFlags & (i ? 10262 : 10256))
      for (t = t.child; t !== null; )
        Bp(
          e,
          t,
          n,
          l
        ), t = t.sibling;
    else i && Op(t);
  }
  function Bp(e, t, n, l) {
    var i = (n & 335544064) === n;
    i && t.alternate === null && t.return !== null && t.return.alternate !== null && eo(t);
    var u = t.flags;
    switch (t.tag) {
      case 0:
      case 11:
      case 15:
        Zt(
          e,
          t,
          n,
          l
        ), u & 2048 && _i(9, t);
        break;
      case 1:
        Zt(
          e,
          t,
          n,
          l
        );
        break;
      case 3:
        Zt(
          e,
          t,
          n,
          l
        ), i && Nc && (e = e.containerInfo, e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, e.style.viewTransitionName === "root" && (e.style.viewTransitionName = ""), e = e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "none" && (e.style.viewTransitionName = "")), u & 2048 && (u = null, t.alternate !== null && (u = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== u && (t.refCount++, u != null && fi(u)));
        break;
      case 12:
        if (u & 2048) {
          Zt(
            e,
            t,
            n,
            l
          ), u = t.stateNode;
          try {
            var f = t.memoizedProps, g = f.id, y = f.onPostCommit;
            typeof y == "function" && y(
              g,
              t.alternate === null ? "mount" : "update",
              u.passiveEffectDuration,
              -0
            );
          } catch (w) {
            De(t, t.return, w);
          }
        } else
          Zt(
            e,
            t,
            n,
            l
          );
        break;
      case 31:
        Zt(
          e,
          t,
          n,
          l
        );
        break;
      case 13:
        Zt(
          e,
          t,
          n,
          l
        );
        break;
      case 23:
        break;
      case 22:
        f = t.stateNode, g = t.alternate, t.memoizedState !== null ? (i && g !== null && g.memoizedState === null && eo(g), f._visibility & 2 ? Zt(
          e,
          t,
          n,
          l
        ) : Oi(
          e,
          t
        )) : (i && g !== null && g.memoizedState !== null && eo(t), f._visibility & 2 ? Zt(
          e,
          t,
          n,
          l
        ) : (f._visibility |= 2, _a(
          e,
          t,
          n,
          l,
          (t.subtreeFlags & 10256) !== 0 || !1
        ))), u & 2048 && Uc(g, t);
        break;
      case 24:
        Zt(
          e,
          t,
          n,
          l
        ), u & 2048 && Vc(t.alternate, t);
        break;
      case 30:
        i && (u = t.alternate, u !== null && (vn(u.child, !0), vn(t.child, !0))), Zt(
          e,
          t,
          n,
          l
        );
        break;
      default:
        Zt(
          e,
          t,
          n,
          l
        );
    }
  }
  function _a(e, t, n, l, i) {
    for (i = i && ((t.subtreeFlags & 10256) !== 0 || !1), t = t.child; t !== null; ) {
      var u = e, f = t, g = n, y = l, w = f.flags;
      switch (f.tag) {
        case 0:
        case 11:
        case 15:
          _a(
            u,
            f,
            g,
            y,
            i
          ), _i(8, f);
          break;
        case 23:
          break;
        case 22:
          var M = f.stateNode;
          f.memoizedState !== null ? M._visibility & 2 ? _a(
            u,
            f,
            g,
            y,
            i
          ) : Oi(
            u,
            f
          ) : (M._visibility |= 2, _a(
            u,
            f,
            g,
            y,
            i
          )), i && w & 2048 && Uc(
            f.alternate,
            f
          );
          break;
        case 24:
          _a(
            u,
            f,
            g,
            y,
            i
          ), i && w & 2048 && Vc(f.alternate, f);
          break;
        default:
          _a(
            u,
            f,
            g,
            y,
            i
          );
      }
      t = t.sibling;
    }
  }
  function Oi(e, t) {
    if (t.subtreeFlags & 10256)
      for (t = t.child; t !== null; ) {
        var n = e, l = t, i = l.flags;
        switch (l.tag) {
          case 22:
            Oi(n, l), i & 2048 && Uc(
              l.alternate,
              l
            );
            break;
          case 24:
            Oi(n, l), i & 2048 && Vc(l.alternate, l);
            break;
          default:
            Oi(n, l);
        }
        t = t.sibling;
      }
  }
  var Ql = 8192;
  function Zl(e, t, n) {
    if (e.subtreeFlags & Ql)
      for (e = e.child; e !== null; )
        Gp(
          e,
          t,
          n
        ), e = e.sibling;
  }
  function Gp(e, t, n) {
    switch (e.tag) {
      case 26:
        Zl(
          e,
          t,
          n
        ), e.flags & Ql && (e.memoizedState !== null ? i1(
          n,
          en,
          e.memoizedState,
          e.memoizedProps
        ) : (e = e.stateNode, (t & 335544128) === t && Fv(n, e)));
        break;
      case 5:
        Zl(
          e,
          t,
          n
        ), e.flags & Ql && (e = e.stateNode, (t & 335544128) === t && Fv(n, e));
        break;
      case 3:
      case 4:
        var l = en;
        en = Hi(e.stateNode.containerInfo), Zl(
          e,
          t,
          n
        ), en = l;
        break;
      case 22:
        e.memoizedState === null && (l = e.alternate, l !== null && l.memoizedState !== null ? (l = Ql, Ql = 16777216, Zl(
          e,
          t,
          n
        ), Ql = l) : Zl(
          e,
          t,
          n
        ));
        break;
      case 30:
        if ((e.flags & Ql) !== 0 && (l = e.memoizedProps.name, l != null && l !== "auto")) {
          var i = e.stateNode;
          i.paired = null, Mt === null && (Mt = /* @__PURE__ */ new Map()), Mt.set(l, i);
        }
        Zl(
          e,
          t,
          n
        );
        break;
      default:
        Zl(
          e,
          t,
          n
        );
    }
  }
  function qp(e) {
    var t = e.alternate;
    if (t !== null && (e = t.child, e !== null)) {
      t.child = null;
      do
        t = e.sibling, e.sibling = null, e = t;
      while (e !== null);
    }
  }
  function wi(e) {
    var t = e.deletions;
    if ((e.flags & 16) !== 0) {
      if (t !== null)
        for (var n = 0; n < t.length; n++) {
          var l = t[n];
          tt = l, Kp(
            l,
            e
          );
        }
      qp(e);
    }
    if (e.subtreeFlags & 10256)
      for (e = e.child; e !== null; )
        Yp(e), e = e.sibling;
  }
  function Yp(e) {
    switch (e.tag) {
      case 0:
      case 11:
      case 15:
        wi(e), e.flags & 2048 && sl(9, e, e.return);
        break;
      case 3:
        wi(e);
        break;
      case 12:
        wi(e);
        break;
      case 22:
        var t = e.stateNode;
        e.memoizedState !== null && t._visibility & 2 && (e.return === null || e.return.tag !== 13) ? (t._visibility &= -3, ao(e)) : wi(e);
        break;
      default:
        wi(e);
    }
  }
  function ao(e) {
    var t = e.deletions;
    if ((e.flags & 16) !== 0) {
      if (t !== null)
        for (var n = 0; n < t.length; n++) {
          var l = t[n];
          tt = l, Kp(
            l,
            e
          );
        }
      qp(e);
    }
    for (e = e.child; e !== null; ) {
      switch (t = e, t.tag) {
        case 0:
        case 11:
        case 15:
          sl(8, t, t.return), ao(t);
          break;
        case 22:
          n = t.stateNode, n._visibility & 2 && (n._visibility &= -3, ao(t));
          break;
        default:
          ao(t);
      }
      e = e.sibling;
    }
  }
  function Kp(e, t) {
    for (; tt !== null; ) {
      var n = tt;
      switch (n.tag) {
        case 0:
        case 11:
        case 15:
          sl(8, n, t);
          break;
        case 23:
        case 22:
          if (n.memoizedState !== null && n.memoizedState.cachePool !== null) {
            var l = n.memoizedState.cachePool.pool;
            l != null && l.refCount++;
          }
          break;
        case 24:
          fi(n.memoizedState.cache);
      }
      if (l = n.child, l !== null) l.return = n, tt = l;
      else
        e: for (n = e; tt !== null; ) {
          l = tt;
          var i = l.sibling, u = l.return;
          if (Mp(l), l === n) {
            tt = null;
            break e;
          }
          if (i !== null) {
            i.return = u, tt = i;
            break e;
          }
          tt = u;
        }
    }
  }
  var eS = {
    getCacheForType: function(e) {
      var t = lt(Ke), n = t.data.get(e);
      return n === void 0 && (n = e(), t.data.set(e, n)), n;
    },
    cacheSignal: function() {
      return lt(Ke).controller.signal;
    }
  }, tS = typeof WeakMap == "function" ? WeakMap : Map, Oe = 0, je = null, ve = null, he = 0, Ae = 0, Nt = null, dl = !1, Ra = !1, Lc = !1, Ln = 0, qe = 0, gl = 0, Fl = 0, io = 0, jt = 0, Ta = 0, Ai = null, Ct = null, Bc = !1, uo = 0, Xp = 0, oo = 1 / 0, ro = null, pl = null, Be = 0, nn = null, $l = null, Sn = 0, Gc = 0, qc = null, Qp = null, Oa = null, wa = null, Aa = null, Di = 0, co = null;
  function Ht() {
    return (Oe & 2) !== 0 && he !== 0 ? he & -he : J.T !== null ? Jc() : $f();
  }
  function Zp() {
    if (jt === 0)
      if ((he & 536870912) === 0 || pe) {
        var e = lu;
        lu <<= 1, (lu & 3932160) === 0 && (lu = 262144), jt = e;
      } else jt = 536870912;
    return e = at.current, e !== null && (e.flags |= 32), jt;
  }
  function Da(e, t) {
    if (t != null) {
      var n = e.stateNode, l = n.ref;
      l === null && (l = n.ref = Tv(
        wn(e.memoizedProps, n)
      )), wa === null && (wa = []), wa.push(t.bind(null, l));
    }
  }
  function Et(e, t, n) {
    (e === je && (Ae === 2 || Ae === 9) || e.cancelPendingCommit !== null) && (za(e, 0), vl(
      e,
      he,
      jt,
      !1
    )), Ja(e, n), ((Oe & 2) === 0 || e !== je) && (e === je && ((Oe & 2) === 0 && (Fl |= n), qe === 4 && vl(
      e,
      he,
      jt,
      !1
    )), bn(e));
  }
  function Fp(e, t, n) {
    if ((Oe & 6) !== 0) throw Error(r(327));
    var l = !n && (t & 127) === 0 && (t & e.expiredLanes) === 0 || ka(e, t), i = l ? aS(e, t) : Kc(e, t, !0), u = l;
    do {
      if (i === 0) {
        Ra && !l && vl(e, t, 0, !1);
        break;
      } else {
        if (n = e.current.alternate, u && !nS(n)) {
          i = Kc(e, t, !1), u = !1;
          continue;
        }
        if (i === 2) {
          if (u = t, e.errorRecoveryDisabledLanes & u)
            var f = 0;
          else
            f = e.pendingLanes & -536870913, f = f !== 0 ? f : f & 536870912 ? 536870912 : 0;
          if (f !== 0) {
            t = f;
            e: {
              var g = e;
              i = Ai;
              var y = g.current.memoizedState.isDehydrated;
              if (y && (za(g, f).flags |= 256), f = Kc(
                g,
                f,
                !1
              ), f !== 2 && f !== 6) {
                if (Lc && !y) {
                  g.errorRecoveryDisabledLanes |= u, Fl |= u, i = 4;
                  break e;
                }
                u = Ct, Ct = i, u !== null && (Ct === null ? Ct = u : Ct.push.apply(
                  Ct,
                  u
                ));
              }
              i = f;
            }
            if (u = !1, i !== 2) continue;
          }
        }
        if (i === 1) {
          za(e, 0), vl(e, t, 0, !0);
          break;
        }
        e: {
          switch (l = e, u = i, u) {
            case 0:
            case 1:
              throw Error(r(345));
            case 4:
              if ((t & 4194048) !== t && (t & 62914560) !== t)
                break;
            case 6:
              vl(
                l,
                t,
                jt,
                !dl
              );
              break e;
            case 2:
              Ct = null;
              break;
            case 3:
            case 5:
              break;
            default:
              throw Error(r(329));
          }
          if ((t & 62914560) === t && (i = uo + 300 - Tt(), 10 < i)) {
            if (vl(
              l,
              t,
              jt,
              !dl
            ), iu(l, 0, !0) !== 0) break e;
            Sn = t, l.timeoutHandle = rs(
              $p.bind(
                null,
                l,
                n,
                Ct,
                ro,
                Bc,
                t,
                jt,
                Fl,
                Ta,
                dl,
                u,
                "Throttled",
                -0,
                0
              ),
              i
            );
            break e;
          }
          $p(
            l,
            n,
            Ct,
            ro,
            Bc,
            t,
            jt,
            Fl,
            Ta,
            dl,
            u,
            null,
            -0,
            0
          );
        }
      }
      break;
    } while (!0);
    bn(e);
  }
  function $p(e, t, n, l, i, u, f, g, y, w, M, L, T, z) {
    e.timeoutHandle = -1;
    var Q = t.subtreeFlags, k = (u & 335544064) === u;
    if (L = null, (k || Q & 8192 || (Q & 16785408) === 16785408) && (L = {
      stylesheets: null,
      count: 0,
      imgCount: 0,
      imgBytes: 0,
      suspenseyImages: [],
      waitingForImages: !0,
      waitingForViewTransition: !1,
      unsuspend: sn
    }, Mt = null, Gp(
      t,
      u,
      L
    ), k && (Q = L, k = e.containerInfo, k = (k.nodeType === 9 ? k : k.ownerDocument).__reactViewTransition, k != null && (Q.count++, Q.waitingForViewTransition = !0, Q = Li.bind(Q), k.finished.then(Q, Q))), Q = (u & 62914560) === u ? uo - Tt() : (u & 4194048) === u ? Xp - Tt() : 0, Q = u1(
      L,
      Q
    ), Q !== null)) {
      Sn = u, e.cancelPendingCommit = Q(
        nv.bind(
          null,
          e,
          t,
          u,
          n,
          l,
          i,
          f,
          g,
          y,
          w,
          M,
          L,
          null,
          T,
          z
        )
      ), vl(e, u, f, !w);
      return;
    }
    nv(
      e,
      t,
      u,
      n,
      l,
      i,
      f,
      g,
      y,
      w,
      M,
      L
    );
  }
  function nS(e) {
    for (var t = e; ; ) {
      var n = t.tag;
      if ((n === 0 || n === 11 || n === 15) && t.flags & 16384 && (n = t.updateQueue, n !== null && (n = n.stores, n !== null)))
        for (var l = 0; l < n.length; l++) {
          var i = n[l], u = i.getSnapshot;
          i = i.value;
          try {
            if (!Dt(u(), i)) return !1;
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
  function vl(e, t, n, l) {
    t = Kf(e, t), t &= ~io, t &= ~Fl, e.suspendedLanes |= t, e.pingedLanes &= ~t, l && (e.warmLanes |= t), l = e.expirationTimes;
    for (var i = t; 0 < i; ) {
      var u = 31 - wt(i), f = 1 << u;
      l[u] = -1, i &= ~f;
    }
    n !== 0 && Qf(e, n, t);
  }
  function so() {
    return (Oe & 6) === 0 ? (zi(0), !1) : !0;
  }
  function Yc() {
    if (ve !== null) {
      if (Ae === 0)
        var e = ve.return;
      else
        e = ve, Mn = Hl = null, kr(e), ha = null, pi = 0, e = ve;
      for (; e !== null; )
        hp(e.alternate, e), e = e.return;
      ve = null;
    }
  }
  function za(e, t) {
    var n = e.timeoutHandle;
    return n !== -1 && (e.timeoutHandle = -1, TS(n)), n = e.cancelPendingCommit, n !== null && (e.cancelPendingCommit = null, n()), Sn = 0, Yc(), je = e, ve = n = Dn(e.current, null), he = t, Ae = 0, Nt = null, dl = !1, Ra = ka(e, t), Lc = !1, Ta = jt = io = Fl = gl = qe = 0, Ct = Ai = null, Bc = !1, Ln = Kf(e, t), yu(), n;
  }
  function Ip(e, t) {
    fe = null, J.H = Ku, t === ma || t === Au ? (t = ng(), Ae = 3) : t === Vr ? (t = ng(), Ae = 4) : Ae = t === fc ? 8 : t !== null && typeof t == "object" && typeof t.then == "function" ? 6 : 1, Nt = t, ve === null && (qe = 1, Xu(
      e,
      Yt(t, e.current)
    ));
  }
  function kp() {
    var e = at.current;
    return e === null ? !0 : (he & 4194048) === he ? st === null : (he & 62914560) === he || (he & 536870912) !== 0 ? e === st : !1;
  }
  function Jp() {
    var e = J.H;
    return J.H = Ku, e === null ? Ku : e;
  }
  function Pp() {
    var e = J.A;
    return J.A = eS, e;
  }
  function fo() {
    qe = 4, dl || (he & 4194048) !== he && at.current !== null || (Ra = !0), (gl & 134217727) === 0 && (Fl & 134217727) === 0 || je === null || vl(
      je,
      he,
      jt,
      !1
    );
  }
  function Kc(e, t, n) {
    var l = Oe;
    Oe |= 2;
    var i = Jp(), u = Pp();
    (je !== e || he !== t) && (ro = null, za(e, t)), t = !1;
    var f = qe;
    e: do
      try {
        if (Ae !== 0 && ve !== null) {
          var g = ve, y = Nt;
          switch (Ae) {
            case 8:
              Yc(), f = 6;
              break e;
            case 3:
            case 2:
            case 9:
            case 6:
              at.current === null && (t = !0);
              var w = Ae;
              if (Ae = 0, Nt = null, Ma(e, g, y, w), n && Ra) {
                f = 0;
                break e;
              }
              break;
            default:
              w = Ae, Ae = 0, Nt = null, Ma(e, g, y, w);
          }
        }
        lS(), f = qe;
        break;
      } catch (M) {
        Ip(e, M);
      }
    while (!0);
    return t && e.shellSuspendCounter++, Mn = Hl = null, Oe = l, J.H = i, J.A = u, ve === null && (je = null, he = 0, yu()), f;
  }
  function lS() {
    for (; ve !== null; ) Wp(ve);
  }
  function aS(e, t) {
    var n = Oe;
    Oe |= 2;
    var l = Jp(), i = Pp();
    je !== e || he !== t ? (ro = null, oo = Tt() + 500, za(e, t)) : Ra = ka(
      e,
      t
    );
    e: do
      try {
        if (Ae !== 0 && ve !== null) {
          t = ve;
          var u = Nt;
          t: switch (Ae) {
            case 1:
              Ae = 0, Nt = null, Ma(e, t, u, 1);
              break;
            case 2:
            case 9:
              if (eg(u)) {
                Ae = 0, Nt = null, ev(t);
                break;
              }
              t = function() {
                Ae !== 2 && Ae !== 9 || je !== e || (Ae = 7), bn(e);
              }, u.then(t, t);
              break e;
            case 3:
              Ae = 7;
              break e;
            case 4:
              Ae = 5;
              break e;
            case 7:
              eg(u) ? (Ae = 0, Nt = null, ev(t)) : (Ae = 0, Nt = null, Ma(e, t, u, 7));
              break;
            case 5:
              var f = null;
              switch (ve.tag) {
                case 26:
                  f = ve.memoizedState;
                case 5:
                case 27:
                  var g = ve;
                  if (f ? Qv(f) : g.stateNode.complete) {
                    Ae = 0, Nt = null;
                    var y = g.sibling;
                    if (y !== null) ve = y;
                    else {
                      var w = g.return;
                      w !== null ? (ve = w, go(w)) : ve = null;
                    }
                    break t;
                  }
              }
              Ae = 0, Nt = null, Ma(e, t, u, 5);
              break;
            case 6:
              Ae = 0, Nt = null, Ma(e, t, u, 6);
              break;
            case 8:
              Yc(), qe = 6;
              break e;
            default:
              throw Error(r(462));
          }
        }
        iS();
        break;
      } catch (M) {
        Ip(e, M);
      }
    while (!0);
    return Mn = Hl = null, J.H = l, J.A = i, Oe = n, ve !== null ? 0 : (je = null, he = 0, yu(), qe);
  }
  function iS() {
    for (; ve !== null && !Cy(); )
      Wp(ve);
  }
  function Wp(e) {
    var t = vp(e.alternate, e, Ln);
    e.memoizedProps = e.pendingProps, t === null ? go(e) : ve = t;
  }
  function ev(e) {
    var t = e, n = t.alternate;
    switch (t.tag) {
      case 15:
      case 0:
        t = rp(
          n,
          t,
          t.pendingProps,
          t.type,
          void 0,
          he
        );
        break;
      case 11:
        t = rp(
          n,
          t,
          t.pendingProps,
          t.type.render,
          t.ref,
          he
        );
        break;
      case 5:
        kr(t);
        var l = t;
        l === We && (pe ? (_u(l), l.tag === 5 && l.stateNode != null && (He = l.stateNode)) : (_u(l), pe = !0));
      default:
        hp(n, t), t = ve = Kd(t, Ln), t = vp(n, t, Ln);
    }
    e.memoizedProps = e.pendingProps, t === null ? go(e) : ve = t;
  }
  function Ma(e, t, n, l) {
    Mn = Hl = null, kr(t), ha = null, pi = 0;
    var i = t.return;
    try {
      if (Z0(
        e,
        i,
        t,
        n,
        he
      )) {
        qe = 1, Xu(
          e,
          Yt(n, e.current)
        ), ve = null;
        return;
      }
    } catch (u) {
      if (i !== null) throw ve = i, u;
      qe = 1, Xu(
        e,
        Yt(n, e.current)
      ), ve = null;
      return;
    }
    t.flags & 32768 ? (pe || l === 1 ? e = !0 : Ra || (he & 536870912) !== 0 ? e = !1 : (dl = e = !0, (l === 2 || l === 9 || l === 3 || l === 6) && (l = at.current, l !== null && l.tag === 13 && (l.flags |= 16384))), tv(t, e)) : go(t);
  }
  function go(e) {
    var t = e;
    do {
      if ((t.flags & 32768) !== 0) {
        tv(
          t,
          dl
        );
        return;
      }
      e = t.return;
      var n = k0(
        t.alternate,
        t,
        Ln
      );
      if (n !== null) {
        ve = n;
        return;
      }
      if (t = t.sibling, t !== null) {
        ve = t;
        return;
      }
      ve = t = e;
    } while (t !== null);
    qe === 0 && (qe = 5);
  }
  function tv(e, t) {
    do {
      var n = J0(e.alternate, e);
      if (n !== null) {
        n.flags &= 32767, ve = n;
        return;
      }
      if (n = e.return, n !== null && (n.flags |= 32768, n.subtreeFlags = 0, n.deletions = null), !t && (e = e.sibling, e !== null)) {
        ve = e;
        return;
      }
      ve = e = n;
    } while (e !== null);
    qe = 6, ve = null;
  }
  function nv(e, t, n, l, i, u, f, g, y, w, M, L) {
    e.cancelPendingCommit = null;
    do
      po();
    while (Be !== 0);
    if ((Oe & 6) !== 0) throw Error(r(327));
    if (t !== null) {
      if (t === e.current) throw Error(r(177));
      e === je && (ve = je = null, he = 0), $l = t, nn = e, Sn = n, qc = i, Qp = l, uS(
        e,
        t,
        n,
        f,
        g,
        y,
        L
      );
    }
  }
  function uS(e, t, n, l, i, u, f) {
    var g = t.lanes | t.childLanes;
    if (Gc = g, g |= _r, My(
      e,
      n,
      g,
      l,
      i,
      u
    ), wa = null, (n & 335544064) === n ? (Aa = j0(e), l = 10262) : (Aa = null, l = 10256), (t.subtreeFlags & l) !== 0 || (t.flags & l) !== 0 ? (e.callbackNode = null, e.callbackPriority = 0, dS(tu, function() {
      return Fc(), null;
    })) : (e.callbackNode = null, e.callbackPriority = 0), Pu = !1, l = (t.flags & 13878) !== 0, (t.subtreeFlags & 13878) !== 0 || l) {
      l = J.T, J.T = null, i = ue.p, ue.p = 2, u = Oe, Oe |= 4;
      try {
        P0(e, t, n);
      } finally {
        Oe = u, ue.p = i, J.T = l;
      }
    }
    Be = 1, Pu ? Oa = MS(
      f,
      e.containerInfo,
      Aa,
      Xc,
      Qc,
      rS,
      Zc,
      Fc,
      oS
    ) : (Xc(), Qc(), Zc());
  }
  function oS(e) {
    if (Be !== 0) {
      var t = nn.onRecoverableError;
      t(e, { componentStack: null });
    }
  }
  function rS() {
    Be === 3 && (Be = 0, Lp($l, nn), Be = 4);
  }
  function Xc() {
    if (Be === 1) {
      Be = 0;
      var e = nn, t = $l, n = Sn, l = (t.flags & 13878) !== 0;
      if ((t.subtreeFlags & 13878) !== 0 || l) {
        l = J.T, J.T = null;
        var i = ue.p;
        ue.p = 2;
        var u = Oe;
        Oe |= 4;
        try {
          Ti = to = !1, Up(t, e, n), n = is;
          var f = Nd(e.containerInfo), g = n.focusedElem, y = n.selectionRange;
          if (f !== g && g && g.ownerDocument && Md(
            g.ownerDocument.documentElement,
            g
          )) {
            if (y !== null && Sr(g)) {
              var w = y.start, M = y.end;
              if (M === void 0 && (M = w), "selectionStart" in g)
                g.selectionStart = w, g.selectionEnd = Math.min(
                  M,
                  g.value.length
                );
              else {
                var L = g.ownerDocument || document, T = L && L.defaultView || window;
                if (T.getSelection) {
                  var z = T.getSelection(), Q = g.textContent.length, k = Math.min(y.start, Q), de = y.end === void 0 ? k : Math.min(y.end, Q);
                  !z.extend && k > de && (f = de, de = k, k = f);
                  var O = zd(
                    g,
                    k
                  ), E = zd(
                    g,
                    de
                  );
                  if (O && E && (z.rangeCount !== 1 || z.anchorNode !== O.node || z.anchorOffset !== O.offset || z.focusNode !== E.node || z.focusOffset !== E.offset)) {
                    var A = L.createRange();
                    A.setStart(O.node, O.offset), z.removeAllRanges(), k > de ? (z.addRange(A), z.extend(E.node, E.offset)) : (A.setEnd(E.node, E.offset), z.addRange(A));
                  }
                }
              }
            }
            for (L = [], z = g; z = z.parentNode; )
              z.nodeType === 1 && L.push({
                element: z,
                left: z.scrollLeft,
                top: z.scrollTop
              });
            for (typeof g.focus == "function" && g.focus(), g = 0; g < L.length; g++) {
              var V = L[g];
              V.element.scrollLeft = V.left, V.element.scrollTop = V.top;
            }
          }
          Ga = !!as, is = as = null;
        } finally {
          Oe = u, ue.p = i, J.T = l;
        }
      }
      e.current = t, Be = 2;
    }
  }
  function Qc() {
    if (Be === 2) {
      Be = 0;
      var e = nn, t = $l, n = (t.flags & 8772) !== 0;
      if ((t.subtreeFlags & 8772) !== 0 || n) {
        n = J.T, J.T = null;
        var l = ue.p;
        ue.p = 2;
        var i = Oe;
        Oe |= 4;
        try {
          Dp(e, t.alternate, t);
        } finally {
          Oe = i, ue.p = l, J.T = n;
        }
      }
      Be = 3;
    }
  }
  function Zc() {
    if (Be === 4 || Be === 3) {
      Be = 0;
      var e = Oa;
      Oa = null, Ey();
      var t = nn, n = $l, l = Sn, i = Qp, u = (l & 335544064) === l ? 10262 : 10256;
      if ((n.subtreeFlags & u) !== 0 || (n.flags & u) !== 0 ? Be = 5 : (Be = 0, $l = nn = null, lv(t, t.pendingLanes)), u = t.pendingLanes, u === 0 && (pl = null), tr(l), n = n.stateNode, Ot && typeof Ot.onCommitFiberRoot == "function")
        try {
          Ot.onCommitFiberRoot(
            Ia,
            n,
            void 0,
            (n.current.flags & 128) === 128
          );
        } catch {
        }
      if (i !== null) {
        n = J.T, u = ue.p, ue.p = 2, J.T = null;
        try {
          for (var f = t.onRecoverableError, g = 0; g < i.length; g++) {
            var y = i[g];
            f(y.value, {
              componentStack: y.stack
            });
          }
        } finally {
          J.T = n, ue.p = u;
        }
      }
      if (i = wa, f = Aa, Aa = null, i !== null && (wa = null, f === null && (f = []), e !== null))
        for (y = 0; y < i.length; y++)
          n = (0, i[y])(
            f
          ), n !== void 0 && e.finished.finally(n);
      (Sn & 3) !== 0 && po(), bn(t), u = t.pendingLanes, (l & 261930) !== 0 && (u & 42) !== 0 ? t === co ? Di++ : (Di = 0, co = t) : (Di = 0, co = null), zi(0);
    }
  }
  function lv(e, t) {
    (e.pooledCacheLanes &= t) === 0 && (t = e.pooledCache, t != null && (e.pooledCache = null, fi(t)));
  }
  function po() {
    return Oa !== null && (Oa.skipTransition(), Oa = null), Xc(), Qc(), Zc(), Fc();
  }
  function Fc() {
    if (Be !== 5) return !1;
    var e = nn, t = Gc;
    Gc = 0;
    var n = tr(Sn), l = J.T, i = ue.p;
    try {
      ue.p = 32 > n ? 32 : n, J.T = null, n = qc, qc = null;
      var u = nn, f = Sn;
      if (Be = 0, $l = nn = null, Sn = 0, (Oe & 6) !== 0) throw Error(r(331));
      var g = Oe;
      if (Oe |= 4, Yp(u.current), Bp(
        u,
        u.current,
        f,
        n
      ), Oe = g, zi(0, !1), Ot && typeof Ot.onPostCommitFiberRoot == "function")
        try {
          Ot.onPostCommitFiberRoot(Ia, u);
        } catch {
        }
      return !0;
    } finally {
      ue.p = i, J.T = l, lv(e, t);
    }
  }
  function av(e, t, n) {
    t = Yt(n, t), t = sc(e.stateNode, t, 2), e = ul(e, t, 2), e !== null && (Ja(e, 2), bn(e));
  }
  function De(e, t, n) {
    if (e.tag === 3)
      av(e, e, n);
    else
      for (; t !== null; ) {
        if (t.tag === 3) {
          av(
            t,
            e,
            n
          );
          break;
        } else if (t.tag === 1) {
          var l = t.stateNode;
          if (typeof t.type.getDerivedStateFromError == "function" || typeof l.componentDidCatch == "function" && (pl === null || !pl.has(l))) {
            e = Yt(n, e), n = ep(2), l = ul(t, n, 2), l !== null && (tp(
              n,
              l,
              t,
              e
            ), Ja(l, 2), bn(l));
            break;
          }
        }
        t = t.return;
      }
  }
  function $c(e, t, n) {
    var l = e.pingCache;
    if (l === null) {
      l = e.pingCache = new tS();
      var i = /* @__PURE__ */ new Set();
      l.set(t, i);
    } else
      i = l.get(t), i === void 0 && (i = /* @__PURE__ */ new Set(), l.set(t, i));
    i.has(n) || (Lc = !0, i.add(n), e = cS.bind(null, e, t, n), t.then(e, e));
  }
  function cS(e, t, n) {
    var l = e.pingCache;
    l !== null && l.delete(t), e.pingedLanes |= e.suspendedLanes & n, e.warmLanes &= ~n, je === e && (he & n) === n && ((qe === 4 || qe === 3 && (he & 62914560) === he && 300 > Tt() - uo) && (Oe & 2) === 0 ? za(e, 0) : io |= n, Ta === he && (Ta = 0)), bn(e);
  }
  function iv(e, t) {
    t === 0 && (t = Xf()), e = Ml(e, t), e !== null && (Ja(e, t), bn(e));
  }
  function sS(e) {
    var t = e.memoizedState, n = 0;
    t !== null && (n = t.retryLane), iv(e, n);
  }
  function fS(e, t) {
    var n = 0;
    switch (e.tag) {
      case 31:
      case 13:
        var l = e.stateNode, i = e.memoizedState;
        i !== null && (n = i.retryLane);
        break;
      case 19:
        l = e.stateNode;
        break;
      case 22:
        l = e.stateNode._retryCache;
        break;
      default:
        throw Error(r(314));
    }
    l !== null && l.delete(t), iv(e, n);
  }
  function dS(e, t) {
    return Jo(e, t);
  }
  var Na = null, ja = null, Ic = !1, vo = !1, kc = !1, ml = 0;
  function bn(e) {
    e !== ja && e.next === null && (ja === null ? Na = ja = e : ja = ja.next = e), vo = !0, Ic || (Ic = !0, pS());
  }
  function zi(e, t) {
    if (!kc && vo) {
      kc = !0;
      do
        for (var n = !1, l = Na; l !== null; ) {
          if (e !== 0) {
            var i = l.pendingLanes;
            if (i === 0) var u = 0;
            else {
              var f = l.suspendedLanes, g = l.pingedLanes;
              u = (1 << 31 - wt(42 | e) + 1) - 1, u &= i & ~(f & ~g), u = u & 201326741 ? u & 201326741 | 1 : u ? u | 2 : 0;
            }
            u !== 0 && (n = !0, cv(l, u));
          } else
            u = he, u = iu(
              l,
              l === je ? u : 0,
              l.cancelPendingCommit !== null || l.timeoutHandle !== -1
            ), (u & 3) === 0 || ka(l, u) || (n = !0, cv(l, u));
          l = l.next;
        }
      while (n);
      kc = !1;
    }
  }
  function gS() {
    uv();
  }
  function uv() {
    vo = Ic = !1;
    var e = 0;
    ml !== 0 && RS() && (e = ml);
    for (var t = Tt(), n = null, l = Na; l !== null; ) {
      var i = l.next, u = ov(l, t);
      u === 0 ? (l.next = null, n === null ? Na = i : n.next = i, i === null && (ja = n)) : (n = l, (e !== 0 || (u & 3) !== 0) && (vo = !0)), l = i;
    }
    Be !== 0 && Be !== 5 || zi(e), ml !== 0 && (ml = 0);
  }
  function ov(e, t) {
    for (var n = e.suspendedLanes, l = e.pingedLanes, i = e.expirationTimes, u = e.pendingLanes & -62914561; 0 < u; ) {
      var f = 31 - wt(u), g = 1 << f, y = i[f];
      y === -1 ? ((g & n) === 0 || (g & l) !== 0) && (i[f] = zy(g, t)) : y <= t && (e.expiredLanes |= g), u &= ~g;
    }
    if (t = je, n = he, n = iu(
      e,
      e === t ? n : 0,
      e.cancelPendingCommit !== null || e.timeoutHandle !== -1
    ), l = e.callbackNode, n === 0 || e === t && (Ae === 2 || Ae === 9) || e.cancelPendingCommit !== null)
      return l !== null && l !== null && Po(l), e.callbackNode = null, e.callbackPriority = 0;
    if ((n & 3) === 0 || ka(e, n)) {
      if (t = n & -n, t === e.callbackPriority) return t;
      switch (l !== null && Po(l), tr(n)) {
        case 2:
        case 8:
          n = qf;
          break;
        case 32:
          n = tu;
          break;
        case 268435456:
          n = Yf;
          break;
        default:
          n = tu;
      }
      return l = rv.bind(null, e), n = Jo(n, l), e.callbackPriority = t, e.callbackNode = n, t;
    }
    return l !== null && l !== null && Po(l), e.callbackPriority = 2, e.callbackNode = null, 2;
  }
  function rv(e, t) {
    if (Be !== 0 && Be !== 5)
      return e.callbackNode = null, e.callbackPriority = 0, null;
    var n = e.callbackNode;
    if (po() && e.callbackNode !== n)
      return null;
    var l = he;
    return l = iu(
      e,
      e === je ? l : 0,
      e.cancelPendingCommit !== null || e.timeoutHandle !== -1
    ), l === 0 ? null : (Fp(e, l, t), ov(e, Tt()), e.callbackNode != null && e.callbackNode === n ? rv.bind(null, e) : null);
  }
  function cv(e, t) {
    if (po()) return null;
    Fp(e, t, !0);
  }
  function pS() {
    OS(function() {
      (Oe & 6) !== 0 ? Jo(
        Gf,
        gS
      ) : uv();
    });
  }
  function Jc() {
    if (ml === 0) {
      var e = Ll;
      e === 0 && (e = nu, nu <<= 1, (nu & 261888) === 0 && (nu = 256)), ml = e;
    }
    return ml;
  }
  function sv(e) {
    return e == null || typeof e == "symbol" || typeof e == "boolean" ? null : typeof e == "function" ? e : su(e);
  }
  function vS(e, t, n, l, i) {
    if (t === "submit" && n && n.stateNode === i) {
      var u = sv(
        (i[yt] || null).action
      ), f = l.submitter;
      f && (t = (t = f[yt] || null) ? sv(t.formAction) : f.getAttribute("formAction"), t !== null && (u = t, f = null));
      var g = new pu(
        "action",
        "action",
        null,
        l,
        i
      );
      e.push({
        event: g,
        listeners: [
          {
            instance: null,
            listener: function() {
              if (l.defaultPrevented) {
                if (ml !== 0) {
                  var y = new FormData(i, f);
                  ic(
                    n,
                    {
                      pending: !0,
                      data: y,
                      method: i.method,
                      action: u
                    },
                    null,
                    y
                  );
                }
              } else
                typeof u == "function" && (g.preventDefault(), y = new FormData(i, f), ic(
                  n,
                  {
                    pending: !0,
                    data: y,
                    method: i.method,
                    action: u
                  },
                  u,
                  y
                ));
            },
            currentTarget: i
          }
        ]
      });
    }
  }
  for (var Pc = 0; Pc < Er.length; Pc++) {
    var Wc = Er[Pc], mS = Wc.toLowerCase(), hS = Wc[0].toUpperCase() + Wc.slice(1);
    Pt(
      mS,
      "on" + hS
    );
  }
  Pt(Ud, "onAnimationEnd"), Pt(Vd, "onAnimationIteration"), Pt(Ld, "onAnimationStart"), Pt("dblclick", "onDoubleClick"), Pt("focusin", "onFocus"), Pt("focusout", "onBlur"), Pt(T0, "onTransitionRun"), Pt(O0, "onTransitionStart"), Pt(w0, "onTransitionCancel"), Pt(Bd, "onTransitionEnd"), na("onMouseEnter", ["mouseout", "mouseover"]), na("onMouseLeave", ["mouseout", "mouseover"]), na("onPointerEnter", ["pointerout", "pointerover"]), na("onPointerLeave", ["pointerout", "pointerover"]), Al(
    "onChange",
    "change click focusin focusout input keydown keyup selectionchange".split(" ")
  ), Al(
    "onSelect",
    "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(
      " "
    )
  ), Al("onBeforeInput", [
    "compositionend",
    "keypress",
    "textInput",
    "paste"
  ]), Al(
    "onCompositionEnd",
    "compositionend focusout keydown keypress keyup mousedown".split(" ")
  ), Al(
    "onCompositionStart",
    "compositionstart focusout keydown keypress keyup mousedown".split(" ")
  ), Al(
    "onCompositionUpdate",
    "compositionupdate focusout keydown keypress keyup mousedown".split(" ")
  );
  var Mi = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(
    " "
  ), yS = new Set(
    "beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(Mi)
  );
  function fv(e, t) {
    t = (t & 4) !== 0;
    for (var n = 0; n < e.length; n++) {
      var l = e[n], i = l.event;
      l = l.listeners;
      e: {
        var u = void 0;
        if (t)
          for (var f = l.length - 1; 0 <= f; f--) {
            var g = l[f], y = g.instance, w = g.currentTarget;
            if (g = g.listener, y !== u && i.isPropagationStopped())
              break e;
            u = g, i.currentTarget = w;
            try {
              u(i);
            } catch (M) {
              hu(M);
            }
            i.currentTarget = null, u = y;
          }
        else
          for (f = 0; f < l.length; f++) {
            if (g = l[f], y = g.instance, w = g.currentTarget, g = g.listener, y !== u && i.isPropagationStopped())
              break e;
            u = g, i.currentTarget = w;
            try {
              u(i);
            } catch (M) {
              hu(M);
            }
            i.currentTarget = null, u = y;
          }
      }
    }
  }
  function me(e, t) {
    var n = t[kf];
    n === void 0 && (n = t[kf] = /* @__PURE__ */ new Set());
    var l = e + "__bubble";
    n.has(l) || (dv(t, e, 2, !1), n.add(l));
  }
  function es(e, t, n) {
    var l = 0;
    t && (l |= 4), dv(
      n,
      e,
      l,
      t
    );
  }
  var mo = "_reactListening" + Math.random().toString(36).slice(2);
  function ts(e) {
    if (!e[mo]) {
      e[mo] = !0, Wf.forEach(function(n) {
        n !== "selectionchange" && (yS.has(n) || es(n, !1, e), es(n, !0, e));
      });
      var t = e.nodeType === 9 ? e : e.ownerDocument;
      t === null || t[mo] || (t[mo] = !0, es("selectionchange", !1, t));
    }
  }
  function dv(e, t, n, l) {
    switch (tm(t)) {
      case 2:
        var i = s1;
        break;
      case 8:
        i = f1;
        break;
      default:
        i = xs;
    }
    n = i.bind(
      null,
      t,
      n,
      e
    ), i = void 0, !cr || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (i = !0), l ? i !== void 0 ? e.addEventListener(t, n, {
      capture: !0,
      passive: i
    }) : e.addEventListener(t, n, !0) : i !== void 0 ? e.addEventListener(t, n, {
      passive: i
    }) : e.addEventListener(t, n, !1);
  }
  function ns(e, t, n, l, i) {
    var u = l;
    if ((t & 1) === 0 && (t & 2) === 0 && l !== null)
      e: for (; ; ) {
        if (l === null) return;
        var f = l.tag;
        if (f === 3 || f === 4) {
          var g = l.stateNode.containerInfo;
          if (g === i) break;
          if (f === 4)
            for (f = l.return; f !== null; ) {
              var y = f.tag;
              if ((y === 3 || y === 4) && f.stateNode.containerInfo === i)
                return;
              f = f.return;
            }
          for (; g !== null; ) {
            if (f = wl(g), f === null) return;
            if (y = f.tag, y === 5 || y === 6 || y === 26 || y === 27) {
              l = u = f;
              continue e;
            }
            g = g.parentNode;
          }
        }
        l = l.return;
      }
    dd(function() {
      var w = u, M = or(n), L = [];
      e: {
        var T = Gd.get(e);
        if (T !== void 0) {
          var z = pu, Q = e;
          switch (e) {
            case "keypress":
              if (du(n) === 0) break e;
            case "keydown":
            case "keyup":
              z = n0;
              break;
            case "focusin":
              Q = "focus", z = gr;
              break;
            case "focusout":
              Q = "blur", z = gr;
              break;
            case "beforeblur":
            case "afterblur":
              z = gr;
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
              z = vd;
              break;
            case "drag":
            case "dragend":
            case "dragenter":
            case "dragexit":
            case "dragleave":
            case "dragover":
            case "dragstart":
            case "drop":
              z = Xy;
              break;
            case "touchcancel":
            case "touchend":
            case "touchmove":
            case "touchstart":
              z = o0;
              break;
            case Ud:
            case Vd:
            case Ld:
              z = Fy;
              break;
            case Bd:
              z = c0;
              break;
            case "scroll":
            case "scrollend":
              z = Yy;
              break;
            case "wheel":
              z = f0;
              break;
            case "copy":
            case "cut":
            case "paste":
              z = Iy;
              break;
            case "gotpointercapture":
            case "lostpointercapture":
            case "pointercancel":
            case "pointerdown":
            case "pointermove":
            case "pointerout":
            case "pointerover":
            case "pointerup":
              z = hd;
              break;
            case "submit":
              z = i0;
              break;
            case "toggle":
            case "beforetoggle":
              z = g0;
          }
          var k = (t & 4) !== 0, de = !k && (e === "scroll" || e === "scrollend"), O = k ? T !== null ? T + "Capture" : null : T;
          k = [];
          for (var E = w, A; E !== null; ) {
            var V = E;
            if (A = V.stateNode, V = V.tag, V !== 5 && V !== 26 && V !== 27 || A === null || O === null || (V = ei(E, O), V != null && k.push(
              Ni(E, V, A)
            )), de) break;
            E = E.return;
          }
          0 < k.length && (T = new z(
            T,
            Q,
            null,
            n,
            M
          ), L.push({ event: T, listeners: k }));
        }
      }
      if ((t & 7) === 0) {
        e: {
          if (z = e === "mouseover" || e === "pointerover", T = e === "mouseout" || e === "pointerout", z && n !== ur && (Q = n.relatedTarget || n.fromElement) && (wl(Q) || Q[Wl]))
            break e;
          (T || z) && (Q = M.window === M ? M : (z = M.ownerDocument) ? z.defaultView || z.parentWindow : window, T ? (z = n.relatedTarget || n.toElement, T = w, z = z ? wl(z) : null, z !== null && (de = d(z), k = z.tag, z !== de || k !== 5 && k !== 27 && k !== 6) && (z = null)) : (T = null, z = w), T !== z && (k = vd, V = "onMouseLeave", O = "onMouseEnter", E = "mouse", (e === "pointerout" || e === "pointerover") && (k = hd, V = "onPointerLeave", O = "onPointerEnter", E = "pointer"), de = T == null ? Q : Wa(T), A = z == null ? Q : Wa(z), Q = new k(
            V,
            E + "leave",
            T,
            n,
            M
          ), Q.target = de, Q.relatedTarget = A, V = null, wl(M) === w && (k = new k(
            O,
            E + "enter",
            z,
            n,
            M
          ), k.target = A, k.relatedTarget = de, V = k), de = V, k = T && z ? Y(
            T,
            z,
            SS
          ) : null, T !== null && gv(
            L,
            Q,
            T,
            k,
            !1
          ), z !== null && de !== null && gv(
            L,
            de,
            z,
            k,
            !0
          )));
        }
        e: {
          if (T = w ? Wa(w) : window, z = T.nodeName && T.nodeName.toLowerCase(), z === "select" || z === "input" && T.type === "file")
            var I = Rd;
          else if (Ed(T))
            if (Td)
              I = E0;
            else {
              I = x0;
              var ye = b0;
            }
          else
            z = T.nodeName, !z || z.toLowerCase() !== "input" || T.type !== "checkbox" && T.type !== "radio" ? w && ir(w.elementType) && (I = Rd) : I = C0;
          if (I && (I = I(e, w))) {
            _d(
              L,
              I,
              n,
              M
            );
            break e;
          }
          ye && ye(e, T, w);
        }
        switch (ye = w ? Wa(w) : window, e) {
          case "focusin":
            (Ed(ye) || ye.contentEditable === "true") && (ra = ye, br = w, ri = null);
            break;
          case "focusout":
            ri = br = ra = null;
            break;
          case "mousedown":
            xr = !0;
            break;
          case "contextmenu":
          case "mouseup":
          case "dragend":
            xr = !1, jd(L, n, M);
            break;
          case "selectionchange":
            if (R0) break;
          case "keydown":
          case "keyup":
            jd(L, n, M);
        }
        var te;
        if (vr)
          e: {
            switch (e) {
              case "compositionstart":
                var ie = "onCompositionStart";
                break e;
              case "compositionend":
                ie = "onCompositionEnd";
                break e;
              case "compositionupdate":
                ie = "onCompositionUpdate";
                break e;
            }
            ie = void 0;
          }
        else
          oa ? xd(e, n) && (ie = "onCompositionEnd") : e === "keydown" && n.keyCode === 229 && (ie = "onCompositionStart");
        ie && (yd && n.locale !== "ko" && (oa || ie !== "onCompositionStart" ? ie === "onCompositionEnd" && oa && (te = gd()) : (Jn = M, sr = "value" in Jn ? Jn.value : Jn.textContent, oa = !0)), ye = ho(w, ie), 0 < ye.length && (ie = new md(
          ie,
          e,
          null,
          n,
          M
        ), L.push({ event: ie, listeners: ye }), te ? ie.data = te : (te = Cd(n), te !== null && (ie.data = te)))), (te = v0 ? m0(e, n) : h0(e, n)) && (ie = ho(w, "onBeforeInput"), 0 < ie.length && (ye = new md(
          "onBeforeInput",
          "beforeinput",
          null,
          n,
          M
        ), L.push({
          event: ye,
          listeners: ie
        }), ye.data = te)), vS(
          L,
          e,
          w,
          n,
          M
        );
      }
      fv(L, t);
    });
  }
  function Ni(e, t, n) {
    return {
      instance: e,
      listener: t,
      currentTarget: n
    };
  }
  function ho(e, t) {
    for (var n = t + "Capture", l = []; e !== null; ) {
      var i = e, u = i.stateNode;
      if (i = i.tag, i !== 5 && i !== 26 && i !== 27 || u === null || (i = ei(e, n), i != null && l.unshift(
        Ni(e, i, u)
      ), i = ei(e, t), i != null && l.push(
        Ni(e, i, u)
      )), e.tag === 3) return l;
      e = e.return;
    }
    return [];
  }
  function SS(e) {
    if (e === null) return null;
    do
      e = e.return;
    while (e && e.tag !== 5 && e.tag !== 27);
    return e || null;
  }
  function gv(e, t, n, l, i) {
    for (var u = t._reactName, f = []; n !== null && n !== l; ) {
      var g = n, y = g.alternate, w = g.stateNode;
      if (g = g.tag, y !== null && y === l) break;
      g !== 5 && g !== 26 && g !== 27 || w === null || (y = w, i ? (w = ei(n, u), w != null && f.unshift(
        Ni(n, w, y)
      )) : i || (w = ei(n, u), w != null && f.push(
        Ni(n, w, y)
      ))), n = n.return;
    }
    f.length !== 0 && e.push({ event: t, listeners: f });
  }
  var bS = /\r\n?/g, xS = /\u0000|\uFFFD/g;
  function pv(e) {
    return (typeof e == "string" ? e : "" + e).replace(bS, `
`).replace(xS, "");
  }
  function vv(e, t) {
    return t = pv(t), pv(e) === t;
  }
  function ze(e, t, n, l, i, u) {
    switch (n) {
      case "children":
        if (typeof l == "string")
          t === "body" || t === "textarea" && l === "" || aa(e, l);
        else if (typeof l == "number" || typeof l == "bigint")
          t !== "body" && aa(e, "" + l);
        else return;
        break;
      case "className":
        cu(e, "class", l);
        break;
      case "tabIndex":
        cu(e, "tabindex", l);
        break;
      case "dir":
      case "role":
      case "viewBox":
      case "width":
      case "height":
        cu(e, n, l);
        break;
      case "style":
        sd(e, l, u);
        return;
      case "data":
        if (t !== "object") {
          cu(e, "data", l);
          break;
        }
      case "src":
      case "href":
        if (l === "" && (t !== "a" || n !== "href")) {
          e.removeAttribute(n);
          break;
        }
        if (l == null || typeof l == "function" || typeof l == "symbol" || typeof l == "boolean") {
          e.removeAttribute(n);
          break;
        }
        l = su(l), e.setAttribute(n, l);
        break;
      case "action":
      case "formAction":
        if (typeof l == "function") {
          e.setAttribute(
            n,
            "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')"
          );
          break;
        } else
          typeof u == "function" && (n === "formAction" ? (t !== "input" && ze(e, t, "name", i.name, i, null), ze(
            e,
            t,
            "formEncType",
            i.formEncType,
            i,
            null
          ), ze(
            e,
            t,
            "formMethod",
            i.formMethod,
            i,
            null
          ), ze(
            e,
            t,
            "formTarget",
            i.formTarget,
            i,
            null
          )) : (ze(e, t, "encType", i.encType, i, null), ze(e, t, "method", i.method, i, null), ze(e, t, "target", i.target, i, null)));
        if (l == null || typeof l == "symbol" || typeof l == "boolean") {
          e.removeAttribute(n);
          break;
        }
        l = su(l), e.setAttribute(n, l);
        break;
      case "onClick":
        l != null && (e.onclick = sn);
        return;
      case "onScroll":
        l != null && me("scroll", e);
        return;
      case "onScrollEnd":
        l != null && me("scrollend", e);
        return;
      case "dangerouslySetInnerHTML":
        if (l != null) {
          if (typeof l != "object" || !("__html" in l))
            throw Error(r(61));
          if (n = l.__html, n != null) {
            if (i.children != null) throw Error(r(60));
            (u != null ? u.__html : void 0) !== n && (e.innerHTML = n);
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
        n = su(l), e.setAttributeNS(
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
        l != null && typeof l != "function" && typeof l != "symbol" ? e.setAttribute(n, l) : e.removeAttribute(n);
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
        l && typeof l != "function" && typeof l != "symbol" ? e.setAttribute(n, "") : e.removeAttribute(n);
        break;
      case "capture":
      case "download":
        l === !0 ? e.setAttribute(n, "") : l !== !1 && l != null && typeof l != "function" && typeof l != "symbol" ? e.setAttribute(n, l) : e.removeAttribute(n);
        break;
      case "cols":
      case "rows":
      case "size":
      case "span":
        l != null && typeof l != "function" && typeof l != "symbol" && !isNaN(l) && 1 <= l ? e.setAttribute(n, l) : e.removeAttribute(n);
        break;
      case "rowSpan":
      case "start":
        l == null || typeof l == "function" || typeof l == "symbol" || isNaN(l) ? e.removeAttribute(n) : e.setAttribute(n, l);
        break;
      case "popover":
        me("beforetoggle", e), me("toggle", e), ru(e, "popover", l);
        break;
      case "xlinkActuate":
        Tn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:actuate",
          l
        );
        break;
      case "xlinkArcrole":
        Tn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:arcrole",
          l
        );
        break;
      case "xlinkRole":
        Tn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:role",
          l
        );
        break;
      case "xlinkShow":
        Tn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:show",
          l
        );
        break;
      case "xlinkTitle":
        Tn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:title",
          l
        );
        break;
      case "xlinkType":
        Tn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:type",
          l
        );
        break;
      case "xmlBase":
        Tn(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:base",
          l
        );
        break;
      case "xmlLang":
        Tn(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:lang",
          l
        );
        break;
      case "xmlSpace":
        Tn(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:space",
          l
        );
        break;
      case "is":
        ru(e, "is", l);
        break;
      case "innerText":
      case "textContent":
        return;
      default:
        if (!(2 < n.length) || n[0] !== "o" && n[0] !== "O" || n[1] !== "n" && n[1] !== "N")
          n = Gy.get(n) || n, ru(e, n, l);
        else return;
    }
    Re = !0;
  }
  function ls(e, t, n, l, i, u) {
    switch (n) {
      case "style":
        sd(e, l, u);
        return;
      case "dangerouslySetInnerHTML":
        if (l != null) {
          if (typeof l != "object" || !("__html" in l))
            throw Error(r(61));
          if (n = l.__html, n != null) {
            if (i.children != null) throw Error(r(60));
            (u != null ? u.__html : void 0) !== n && (e.innerHTML = n);
          }
        }
        break;
      case "children":
        if (typeof l == "string") aa(e, l);
        else if (typeof l == "number" || typeof l == "bigint")
          aa(e, "" + l);
        else return;
        break;
      case "onScroll":
        l != null && me("scroll", e);
        return;
      case "onScrollEnd":
        l != null && me("scrollend", e);
        return;
      case "onClick":
        l != null && (e.onclick = sn);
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
        if (!ed.hasOwnProperty(n))
          e: {
            if (n[0] === "o" && n[1] === "n" && (i = n.endsWith("Capture"), u = n.slice(2, i ? n.length - 7 : void 0), t = e[yt] || null, t = t != null ? t[n] : null, typeof t == "function" && e.removeEventListener(u, t, i), typeof l == "function")) {
              typeof t != "function" && t !== null && (n in e ? e[n] = null : e.hasAttribute(n) && e.removeAttribute(n)), e.addEventListener(u, l, i);
              break e;
            }
            Re = !0, n in e ? e[n] = l : l === !0 ? e.setAttribute(n, "") : ru(e, n, l);
          }
        return;
    }
    Re = !0;
  }
  function ot(e, t, n) {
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
        me("error", e), me("load", e);
        var l = !1, i = !1, u;
        for (u in n)
          if (n.hasOwnProperty(u)) {
            var f = n[u];
            if (f != null)
              switch (u) {
                case "src":
                  l = !0;
                  break;
                case "srcSet":
                  i = !0;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  throw Error(r(137, t));
                default:
                  ze(e, t, u, f, n, null);
              }
          }
        i && ze(e, t, "srcSet", n.srcSet, n, null), l && ze(e, t, "src", n.src, n, null);
        return;
      case "input":
        me("invalid", e);
        var g = u = f = i = null, y = null, w = null;
        for (l in n)
          if (n.hasOwnProperty(l)) {
            var M = n[l];
            if (M != null)
              switch (l) {
                case "name":
                  i = M;
                  break;
                case "type":
                  f = M;
                  break;
                case "checked":
                  y = M;
                  break;
                case "defaultChecked":
                  w = M;
                  break;
                case "value":
                  u = M;
                  break;
                case "defaultValue":
                  g = M;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  if (M != null)
                    throw Error(r(137, t));
                  break;
                default:
                  ze(e, t, l, M, n, null);
              }
          }
        ud(
          e,
          u,
          g,
          y,
          w,
          f,
          i,
          !1
        );
        return;
      case "select":
        me("invalid", e), l = f = u = null;
        for (i in n)
          if (n.hasOwnProperty(i) && (g = n[i], g != null))
            switch (i) {
              case "value":
                u = g;
                break;
              case "defaultValue":
                f = g;
                break;
              case "multiple":
                l = g;
              default:
                ze(e, t, i, g, n, null);
            }
        t = u, n = f, e.multiple = !!l, t != null ? la(e, !!l, t, !1) : n != null && la(e, !!l, n, !0);
        return;
      case "textarea":
        me("invalid", e), u = i = l = null;
        for (f in n)
          if (n.hasOwnProperty(f) && (g = n[f], g != null))
            switch (f) {
              case "value":
                l = g;
                break;
              case "defaultValue":
                i = g;
                break;
              case "children":
                u = g;
                break;
              case "dangerouslySetInnerHTML":
                if (g != null) throw Error(r(91));
                break;
              default:
                ze(e, t, f, g, n, null);
            }
        rd(e, l, i, u);
        return;
      case "option":
        for (y in n)
          if (n.hasOwnProperty(y) && (l = n[y], l != null))
            switch (y) {
              case "selected":
                e.selected = l && typeof l != "function" && typeof l != "symbol";
                break;
              default:
                ze(e, t, y, l, n, null);
            }
        return;
      case "dialog":
        me("beforetoggle", e), me("toggle", e), me("cancel", e), me("close", e);
        break;
      case "iframe":
      case "object":
        me("load", e);
        break;
      case "video":
      case "audio":
        for (l = 0; l < Mi.length; l++)
          me(Mi[l], e);
        break;
      case "image":
        me("error", e), me("load", e);
        break;
      case "details":
        me("toggle", e);
        break;
      case "embed":
      case "source":
      case "link":
        me("error", e), me("load", e);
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
        for (w in n)
          if (n.hasOwnProperty(w) && (l = n[w], l != null))
            switch (w) {
              case "children":
              case "dangerouslySetInnerHTML":
                throw Error(r(137, t));
              default:
                ze(e, t, w, l, n, null);
            }
        return;
      default:
        if (ir(t)) {
          for (M in n)
            n.hasOwnProperty(M) && (l = n[M], l !== void 0 && ls(
              e,
              t,
              M,
              l,
              n,
              void 0
            ));
          return;
        }
    }
    for (g in n)
      n.hasOwnProperty(g) && (l = n[g], l != null && ze(e, t, g, l, n, null));
  }
  var CS = {};
  function ES(e, t, n, l) {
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
        var i = null, u = null, f = null, g = null, y = null, w = null, M = null;
        for (z in n) {
          var L = n[z];
          if (n.hasOwnProperty(z) && L != null)
            switch (z) {
              case "checked":
                break;
              case "value":
                break;
              case "defaultValue":
                y = L;
              default:
                l.hasOwnProperty(z) || ze(e, t, z, null, l, L);
            }
        }
        for (var T in l) {
          var z = l[T];
          if (L = n[T], l.hasOwnProperty(T) && (z != null || L != null))
            switch (T) {
              case "type":
                z !== L && (Re = !0), u = z;
                break;
              case "name":
                z !== L && (Re = !0), i = z;
                break;
              case "checked":
                z !== L && (Re = !0), w = z;
                break;
              case "defaultChecked":
                z !== L && (Re = !0), M = z;
                break;
              case "value":
                z !== L && (Re = !0), f = z;
                break;
              case "defaultValue":
                z !== L && (Re = !0), g = z;
                break;
              case "children":
              case "dangerouslySetInnerHTML":
                if (z != null)
                  throw Error(r(137, t));
                break;
              default:
                z !== L && ze(
                  e,
                  t,
                  T,
                  z,
                  l,
                  L
                );
            }
        }
        lr(
          e,
          f,
          g,
          y,
          w,
          M,
          u,
          i
        );
        return;
      case "select":
        z = f = g = T = null;
        for (u in n)
          if (y = n[u], n.hasOwnProperty(u) && y != null)
            switch (u) {
              case "value":
                break;
              case "multiple":
                z = y;
              default:
                l.hasOwnProperty(u) || ze(
                  e,
                  t,
                  u,
                  null,
                  l,
                  y
                );
            }
        for (i in l)
          if (u = l[i], y = n[i], l.hasOwnProperty(i) && (u != null || y != null))
            switch (i) {
              case "value":
                u !== y && (Re = !0), T = u;
                break;
              case "defaultValue":
                u !== y && (Re = !0), g = u;
                break;
              case "multiple":
                u !== y && (Re = !0), f = u;
              default:
                u !== y && ze(
                  e,
                  t,
                  i,
                  u,
                  l,
                  y
                );
            }
        t = g, n = f, l = z, T != null ? la(e, !!n, T, !1) : !!l != !!n && (t != null ? la(e, !!n, t, !0) : la(e, !!n, n ? [] : "", !1));
        return;
      case "textarea":
        z = T = null;
        for (g in n)
          if (i = n[g], n.hasOwnProperty(g) && i != null && !l.hasOwnProperty(g))
            switch (g) {
              case "value":
                break;
              case "children":
                break;
              default:
                ze(e, t, g, null, l, i);
            }
        for (f in l)
          if (i = l[f], u = n[f], l.hasOwnProperty(f) && (i != null || u != null))
            switch (f) {
              case "value":
                i !== u && (Re = !0), T = i;
                break;
              case "defaultValue":
                i !== u && (Re = !0), z = i;
                break;
              case "children":
                break;
              case "dangerouslySetInnerHTML":
                if (i != null) throw Error(r(91));
                break;
              default:
                i !== u && ze(e, t, f, i, l, u);
            }
        od(e, T, z);
        return;
      case "option":
        for (var Q in n)
          if (T = n[Q], n.hasOwnProperty(Q) && T != null && !l.hasOwnProperty(Q))
            switch (Q) {
              case "selected":
                e.selected = !1;
                break;
              default:
                ze(
                  e,
                  t,
                  Q,
                  null,
                  l,
                  T
                );
            }
        for (y in l)
          if (T = l[y], z = n[y], l.hasOwnProperty(y) && T !== z && (T != null || z != null))
            switch (y) {
              case "selected":
                T !== z && (Re = !0), e.selected = T && typeof T != "function" && typeof T != "symbol";
                break;
              default:
                ze(
                  e,
                  t,
                  y,
                  T,
                  l,
                  z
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
        for (var k in n)
          T = n[k], n.hasOwnProperty(k) && T != null && !l.hasOwnProperty(k) && ze(e, t, k, null, l, T);
        for (w in l)
          if (T = l[w], z = n[w], l.hasOwnProperty(w) && T !== z && (T != null || z != null))
            switch (w) {
              case "children":
              case "dangerouslySetInnerHTML":
                if (T != null)
                  throw Error(r(137, t));
                break;
              default:
                ze(
                  e,
                  t,
                  w,
                  T,
                  l,
                  z
                );
            }
        return;
      default:
        if (ir(t)) {
          for (var de in n)
            T = n[de], n.hasOwnProperty(de) && T !== void 0 && !l.hasOwnProperty(de) && ls(
              e,
              t,
              de,
              void 0,
              l,
              T
            );
          for (M in l)
            T = l[M], z = n[M], !l.hasOwnProperty(M) || T === z || T === void 0 && z === void 0 || ls(
              e,
              t,
              M,
              T,
              l,
              z
            );
          return;
        }
    }
    for (var O in n)
      T = n[O], n.hasOwnProperty(O) && T != null && !l.hasOwnProperty(O) && ze(e, t, O, null, l, T);
    for (L in l)
      T = l[L], z = n[L], !l.hasOwnProperty(L) || T === z || T == null && z == null || ze(e, t, L, T, l, z);
  }
  function mv(e) {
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
  function _S() {
    if (typeof performance.getEntriesByType == "function") {
      for (var e = 0, t = 0, n = performance.getEntriesByType("resource"), l = 0; l < n.length; l++) {
        var i = n[l], u = i.transferSize, f = i.initiatorType, g = i.duration;
        if (u && g && mv(f)) {
          for (f = 0, g = i.responseEnd, l += 1; l < n.length; l++) {
            var y = n[l], w = y.startTime;
            if (w > g) break;
            var M = y.transferSize, L = y.initiatorType;
            M && mv(L) && (y = y.responseEnd, f += M * (y < g ? 1 : (g - w) / (y - w)));
          }
          if (--l, t += 8 * (u + f) / (i.duration / 1e3), e++, 10 < e) break;
        }
      }
      if (0 < e) return t / e / 1e6;
    }
    return navigator.connection && (e = navigator.connection.downlink, typeof e == "number") ? e : 5;
  }
  var as = null, is = null;
  function ji(e) {
    return e.nodeType === 9 ? e : e.ownerDocument;
  }
  function hv(e) {
    switch (e) {
      case "http://www.w3.org/2000/svg":
        return 1;
      case "http://www.w3.org/1998/Math/MathML":
        return 2;
      default:
        return 0;
    }
  }
  function yv(e, t) {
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
  function Sv(e, t, n, l) {
    return n = ji(
      n
    ).createElement(e), n[nt] = l, n[yt] = t, ot(n, e, t), Pe(n), n;
  }
  function us(e, t) {
    return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.children == "bigint" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
  }
  var os = null;
  function RS() {
    var e = window.event;
    return e && e.type === "popstate" ? e === os ? !1 : (os = e, !0) : (os = null, !1);
  }
  var rs = typeof setTimeout == "function" ? setTimeout : void 0, TS = typeof clearTimeout == "function" ? clearTimeout : void 0, bv = typeof Promise == "function" ? Promise : void 0, xv = typeof requestAnimationFrame == "function" ? requestAnimationFrame : rs, OS = typeof queueMicrotask == "function" ? queueMicrotask : typeof bv < "u" ? function(e) {
    return bv.resolve(null).then(e).catch(wS);
  } : rs;
  function wS(e) {
    setTimeout(function() {
      throw e;
    });
  }
  function hl(e) {
    return e === "head";
  }
  function Cv(e, t) {
    var n = t, l = 0;
    do {
      var i = n.nextSibling;
      if (e.removeChild(n), i && i.nodeType === 8)
        if (n = i.data, n === "/$" || n === "/&") {
          if (l === 0) {
            e.removeChild(i), qa(t);
            return;
          }
          l--;
        } else if (n === "$" || n === "$?" || n === "$~" || n === "$!" || n === "&")
          l++;
        else if (n === "html")
          ms(
            e.ownerDocument.documentElement
          );
        else if (n === "head") {
          n = e.ownerDocument.head, ms(n);
          for (var u = n.firstChild; u; ) {
            var f = u.nextSibling, g = u.nodeName;
            u[Pa] || g === "SCRIPT" || g === "STYLE" || g === "LINK" && u.rel.toLowerCase() === "stylesheet" || n.removeChild(u), u = f;
          }
        } else
          n === "body" && ms(e.ownerDocument.body);
      n = i;
    } while (n);
    qa(t);
  }
  function Ev(e, t) {
    var n = e;
    e = 0;
    do {
      var l = n.nextSibling;
      if (n.nodeType === 1 ? t ? (n._stashedDisplay = n.style.display, n.style.display = "none") : (n.style.display = n._stashedDisplay || "", n.getAttribute("style") === "" && n.removeAttribute("style")) : n.nodeType === 3 && (t ? (n._stashedText = n.nodeValue, n.nodeValue = "") : n.nodeValue = n._stashedText || ""), l && l.nodeType === 8)
        if (n = l.data, n === "/$") {
          if (e === 0) break;
          e--;
        } else
          n !== "$" && n !== "$?" && n !== "$~" && n !== "$!" || e++;
      n = l;
    } while (n);
  }
  function _v(e, t, n) {
    if (t = CSS.escape(t) !== t ? "r-" + btoa(t).replace(/=/g, "") : t, e.style.viewTransitionName = t, n != null && (e.style.viewTransitionClass = n), n = getComputedStyle(e), n.display === "inline") {
      if (t = e.getClientRects(), t.length === 1) var l = 1;
      else
        for (var i = l = 0; i < t.length; i++) {
          var u = t[i];
          0 < u.width && 0 < u.height && l++;
        }
      l === 1 && (e = e.style, e.display = t.length === 1 ? "inline-block" : "block", e.marginTop = "-" + n.paddingTop, e.marginBottom = "-" + n.paddingBottom);
    }
  }
  function Rv(e, t) {
    e = e.style, t = t.style;
    var n = t != null ? t.hasOwnProperty("viewTransitionName") ? t.viewTransitionName : t.hasOwnProperty("view-transition-name") ? t["view-transition-name"] : null : null;
    e.viewTransitionName = n == null || typeof n == "boolean" ? "" : ("" + n).trim(), n = t != null ? t.hasOwnProperty("viewTransitionClass") ? t.viewTransitionClass : t.hasOwnProperty("view-transition-class") ? t["view-transition-class"] : null : null, e.viewTransitionClass = n == null || typeof n == "boolean" ? "" : ("" + n).trim(), e.display === "inline-block" && (t == null ? e.display = e.margin = "" : (n = t.display, e.display = n == null || typeof n == "boolean" ? "" : n, n = t.margin, n != null ? e.margin = n : (n = t.hasOwnProperty("marginTop") ? t.marginTop : t["margin-top"], e.marginTop = n == null || typeof n == "boolean" ? "" : n, t = t.hasOwnProperty("marginBottom") ? t.marginBottom : t["margin-bottom"], e.marginBottom = t == null || typeof t == "boolean" ? "" : t)));
  }
  function AS(e, t, n) {
    return n = n.ownerDocument.defaultView, {
      rect: e,
      abs: t.position === "absolute" || t.position === "fixed",
      clip: t.clipPath !== "none" || t.overflow !== "visible" || t.filter !== "none" || t.mask !== "none" || t.mask !== "none" || t.borderRadius !== "0px",
      view: 0 <= e.bottom && 0 <= e.right && e.top <= n.innerHeight && e.left <= n.innerWidth
    };
  }
  function cs(e) {
    var t = e.getBoundingClientRect(), n = getComputedStyle(e);
    return AS(t, n, e);
  }
  function DS(e) {
    return e.documentElement.clientHeight;
  }
  function zS(e) {
    this.addEventListener("load", e), this.addEventListener("error", e);
  }
  function MS(e, t, n, l, i, u, f, g, y) {
    var w = t.nodeType === 9 ? t : t.ownerDocument;
    try {
      var M = w.startViewTransition({
        update: function() {
          var T = w.defaultView, z = T.navigation && T.navigation.transition, Q = w.fonts.status;
          l();
          var k = [];
          if (Q === "loaded" && (DS(w), w.fonts.status === "loading" && k.push(w.fonts.ready)), Q = k.length, e !== null)
            for (var de = e.suspenseyImages, O = 0, E = 0; E < de.length; E++) {
              var A = de[E];
              if (!A.complete) {
                var V = A.getBoundingClientRect();
                if (0 < V.bottom && 0 < V.right && V.top < T.innerHeight && V.left < T.innerWidth) {
                  if (O += Zv(A), O > bo) {
                    k.length = Q;
                    break;
                  }
                  A = new Promise(
                    zS.bind(A)
                  ), k.push(A);
                }
              }
            }
          if (0 < k.length)
            return T = Promise.race([
              Promise.all(k),
              new Promise(function(I) {
                return setTimeout(I, 500);
              })
            ]).then(i, i), (z ? Promise.allSettled([z.finished, T]) : T).then(u, u);
          if (i(), z)
            return z.finished.then(
              u,
              u
            );
          u();
        },
        types: n
      });
      w.__reactViewTransition = M;
      var L = [];
      return M.ready.then(
        function() {
          for (var T = w.documentElement.getAnimations({
            subtree: !0
          }), z = 0; z < T.length; z++) {
            var Q = T[z], k = Q.effect, de = k.pseudoElement;
            if (de != null && de.startsWith("::view-transition")) {
              L.push(Q), Q = k.getKeyframes();
              for (var O = de = void 0, E = !0, A = 0; A < Q.length; A++) {
                var V = Q[A], I = V.width;
                if (de === void 0) de = I;
                else if (de !== I) {
                  E = !1;
                  break;
                }
                if (I = V.height, O === void 0) O = I;
                else if (O !== I) {
                  E = !1;
                  break;
                }
                delete V.width, delete V.height, V.transform === "none" && delete V.transform;
              }
              E && de !== void 0 && O !== void 0 && (k.setKeyframes(Q), E = getComputedStyle(
                k.target,
                k.pseudoElement
              ), E.width !== de || E.height !== O) && (E = Q[0], E.width = de, E.height = O, E = Q[Q.length - 1], E.width = de, E.height = O, k.setKeyframes(Q));
            }
          }
          f();
        },
        function(T) {
          w.__reactViewTransition === M && (w.__reactViewTransition = null);
          try {
            if (typeof T == "object" && T !== null)
              switch (T.name) {
                case "InvalidStateError":
                  (T.message === "View transition was skipped because document visibility state is hidden." || T.message === "Skipping view transition because document visibility state has become hidden." || T.message === "Skipping view transition because viewport size changed." || T.message === "Transition was aborted because of invalid state") && (T = null);
              }
            T !== null && y(T);
          } finally {
            l(), i(), f();
          }
        }
      ), M.finished.finally(function() {
        for (var T = 0; T < L.length; T++)
          L[T].cancel();
        w.__reactViewTransition === M && (w.__reactViewTransition = null), g();
      }), M;
    } catch {
      return l(), i(), f(), null;
    }
  }
  function Il(e, t) {
    this._scope = document.documentElement, this._selector = "::view-transition-" + e + "(" + t + ")";
  }
  Il.prototype.animate = function(e, t) {
    return t = typeof t == "number" ? { duration: t } : q({}, t), t.pseudoElement = this._selector, this._scope.animate(e, t);
  }, Il.prototype.getAnimations = function() {
    for (var e = this._scope, t = this._selector, n = e.getAnimations({ subtree: !0 }), l = [], i = 0; i < n.length; i++) {
      var u = n[i].effect;
      u !== null && u.target === e && u.pseudoElement === t && l.push(n[i]);
    }
    return l;
  }, Il.prototype.getComputedStyle = function() {
    return getComputedStyle(this._scope, this._selector);
  };
  function Tv(e) {
    return {
      name: e,
      group: new Il("group", e),
      imagePair: new Il("image-pair", e),
      old: new Il("old", e),
      new: new Il("new", e)
    };
  }
  function Ut(e) {
    this._fragmentFiber = e, this._observers = this._eventListeners = null;
  }
  Ut.prototype.addEventListener = function(e, t, n) {
    var l = null, i = null;
    if (!(n != null && typeof n != "boolean" && (l = n.signal || null, l !== null && l.aborted))) {
      this._eventListeners === null && (this._eventListeners = []);
      var u = this._eventListeners;
      if (wv(u, e, t, n) === -1) {
        var f = this, g = t;
        n != null && typeof n != "boolean" && n.once === !0 && (g = function(y) {
          f.removeEventListener(
            e,
            t,
            n
          ), typeof t == "function" ? t.call(this, y) : t.handleEvent(y);
        }), l !== null && (i = f.removeEventListener.bind(
          f,
          e,
          t,
          n
        ), l.addEventListener("abort", i, { once: !0 }), i = l.removeEventListener.bind(l, "abort", i)), l = Ha(n), u.push({
          type: e,
          listener: t,
          optionsOrUseCapture: n,
          attachedListener: g,
          cleanup: i
        }), m(
          this._fragmentFiber.child,
          !1,
          NS,
          e,
          g,
          l
        );
      }
      this._eventListeners = u;
    }
  };
  function NS(e, t, n, l) {
    return U(e).addEventListener(
      t,
      n,
      l
    ), !1;
  }
  Ut.prototype.removeEventListener = function(e, t, n) {
    var l = this._eventListeners;
    if (l !== null && (t = wv(
      l,
      e,
      t,
      n
    ), t !== -1)) {
      var i = l[t];
      n = i.attachedListener;
      var u = i.cleanup;
      i = Ha(i.optionsOrUseCapture), m(
        this._fragmentFiber.child,
        !1,
        jS,
        e,
        n,
        i
      ), l.splice(t, 1), u !== null && u();
    }
  };
  function jS(e, t, n, l) {
    return U(e).removeEventListener(
      t,
      n,
      l
    ), !1;
  }
  function Ha(e) {
    return e != null && typeof e != "boolean" && (e.once === !0 || e.signal instanceof AbortSignal) ? { capture: e.capture, passive: e.passive } : e;
  }
  function Ov(e) {
    return e == null ? "c=0" : typeof e == "boolean" ? "c=" + (e ? "1" : "0") : "c=" + (e.capture ? "1" : "0");
  }
  function wv(e, t, n, l) {
    if (e.length === 0) return -1;
    l = Ov(l);
    for (var i = 0; i < e.length; i++) {
      var u = e[i];
      if (u.type === t && u.listener === n && Ov(u.optionsOrUseCapture) === l)
        return i;
    }
    return -1;
  }
  Ut.prototype.dispatchEvent = function(e) {
    var t = _(
      this._fragmentFiber
    );
    if (t === null) return !0;
    t = U(t);
    var n = this._eventListeners;
    if (n !== null && 0 < n.length || !e.bubbles) {
      var l = t.nodeType === 9 ? t.createComment("") : document.createTextNode("");
      if (n)
        for (var i = 0; i < n.length; i++) {
          var u = n[i];
          l.addEventListener(
            u.type,
            u.attachedListener,
            Ha(u.optionsOrUseCapture)
          );
        }
      if (t.appendChild(l), e = l.dispatchEvent(e), n)
        for (i = 0; i < n.length; i++)
          u = n[i], l.removeEventListener(
            u.type,
            u.attachedListener,
            Ha(u.optionsOrUseCapture)
          );
      return t.removeChild(l), e;
    }
    return t.dispatchEvent(e);
  }, Ut.prototype.focus = function(e) {
    m(
      this._fragmentFiber.child,
      !0,
      Av,
      e,
      void 0,
      void 0
    );
  };
  function Av(e, t) {
    return e.tag === 6 ? !1 : (e = U(e), ZS(e, t));
  }
  Ut.prototype.focusLast = function(e) {
    var t = [];
    m(
      this._fragmentFiber.child,
      !0,
      ss,
      t,
      void 0,
      void 0
    );
    for (var n = t.length - 1; 0 <= n && !Av(t[n], e); n--) ;
  };
  function ss(e, t) {
    return t.push(e), !1;
  }
  Ut.prototype.blur = function() {
    var e = _(
      this._fragmentFiber
    );
    e !== null && (e = U(e), e = ji(e).activeElement, e !== null && m(
      this._fragmentFiber.child,
      !1,
      HS,
      e,
      void 0,
      void 0
    ));
  };
  function HS(e, t) {
    return e.tag === 6 ? !1 : (e = U(e), e === t || e.contains(t) ? (t.blur(), !0) : !1);
  }
  Ut.prototype.observeUsing = function(e) {
    this._observers === null && (this._observers = /* @__PURE__ */ new Set()), this._observers.add(e), m(
      this._fragmentFiber.child,
      !1,
      US,
      e,
      void 0,
      void 0
    );
  };
  function US(e, t) {
    return e.tag === 6 || (e = U(e), t.observe(e)), !1;
  }
  Ut.prototype.unobserveUsing = function(e) {
    var t = this._observers;
    if (t !== null && t.has(e)) {
      t.delete(e), m(
        this._fragmentFiber.child,
        !1,
        VS,
        e,
        void 0,
        void 0
      );
      for (var n = t = 0; n < ln.length; n++) {
        var l = ln[n];
        l.fragmentInstance === this && l.observer === e ? e.unobserve(l.instance) : ln[t++] = l;
      }
      ln.length = t;
    }
  };
  function VS(e, t) {
    return e.tag === 6 || (e = U(e), t.unobserve(e)), !1;
  }
  var ln = [], fs = !1;
  function LS(e, t, n) {
    ln.push({
      fragmentInstance: e,
      observer: t,
      instance: n
    }), fs || (fs = !0, FS(function() {
      fs = !1;
      var l = ln;
      ln = [];
      for (var i = 0; i < l.length; i++) {
        var u = l[i];
        u.observer.unobserve(u.instance);
      }
    }));
  }
  Ut.prototype.getClientRects = function() {
    var e = [];
    return m(
      this._fragmentFiber.child,
      !1,
      BS,
      e,
      void 0,
      void 0
    ), e;
  };
  function BS(e, t) {
    if (e.tag === 6) {
      e = e.stateNode;
      var n = e.ownerDocument.createRange();
      n.selectNodeContents(e), t.push.apply(t, n.getClientRects());
    } else
      e = U(e), t.push.apply(t, e.getClientRects());
    return !1;
  }
  Ut.prototype.getRootNode = function(e) {
    var t = _(
      this._fragmentFiber
    );
    return t === null ? this : U(t).getRootNode(e);
  }, Ut.prototype.compareDocumentPosition = function(e) {
    var t = _(
      this._fragmentFiber
    );
    if (t === null) return Node.DOCUMENT_POSITION_DISCONNECTED;
    var n = [];
    m(
      this._fragmentFiber.child,
      !1,
      ss,
      n,
      void 0,
      void 0
    );
    var l = U(t);
    if (n.length === 0) {
      if (n = l, D(this._fragmentFiber)) {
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
      var i = l = n.compareDocumentPosition(e);
      return n === e ? i = Node.DOCUMENT_POSITION_CONTAINS : l & Node.DOCUMENT_POSITION_CONTAINED_BY && (n = j(t)[1], n === null ? i = Node.DOCUMENT_POSITION_PRECEDING : (e = U(n).compareDocumentPosition(
        e
      ), i = e === 0 || e & Node.DOCUMENT_POSITION_FOLLOWING ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING)), i |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
    }
    t = U(n[0]), i = U(n[n.length - 1]);
    var u = D(this._fragmentFiber) ? t.parentElement : l;
    if (u == null)
      return Node.DOCUMENT_POSITION_DISCONNECTED;
    l = u.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_CONTAINED_BY, u = u.compareDocumentPosition(i) & Node.DOCUMENT_POSITION_CONTAINED_BY;
    var f = t.compareDocumentPosition(e), g = i.compareDocumentPosition(e), y = f & Node.DOCUMENT_POSITION_CONTAINED_BY || g & Node.DOCUMENT_POSITION_CONTAINED_BY;
    return g = l && u && f & Node.DOCUMENT_POSITION_FOLLOWING && g & Node.DOCUMENT_POSITION_PRECEDING, t = l && t === e || u && i === e || y || g ? Node.DOCUMENT_POSITION_CONTAINED_BY : !l && t === e || !u && i === e ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : f, t & Node.DOCUMENT_POSITION_DISCONNECTED || t & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || GS(
      t,
      this._fragmentFiber,
      n[0],
      n[n.length - 1],
      e
    ) ? t : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
  };
  function GS(e, t, n, l, i) {
    var u = wl(i);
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
        return u = i.ownerDocument, i === u || i === u.documentElement || i === u.body;
      e: {
        for (u = t, t = _(t); u !== null; ) {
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
    return e & Node.DOCUMENT_POSITION_PRECEDING ? ((t = !!u) && !(t = u === n) && (t = Y(
      n,
      u,
      N
    ), t === null ? t = !1 : (m(
      t,
      !0,
      K,
      u,
      n
    ), u = B, B = null, t = u !== null)), t) : e & Node.DOCUMENT_POSITION_FOLLOWING ? ((t = !!u) && !(t = u === l) && (t = Y(
      l,
      u,
      N
    ), t === null ? t = !1 : (m(
      t,
      !0,
      P,
      u,
      l
    ), u = B, Z = B = null, t = u !== null)), t) : !1;
  }
  function Dv(e, t) {
    var n = e.ownerDocument.createRange();
    n.selectNodeContents(e), e = n.getBoundingClientRect(), window.scrollTo(
      window.scrollX + e.left,
      t ? window.scrollY + e.top : window.scrollY + e.bottom - window.innerHeight
    );
  }
  Ut.prototype.scrollIntoView = function(e) {
    if (typeof e == "object") throw Error(r(566));
    var t = [];
    m(
      this._fragmentFiber.child,
      !1,
      ss,
      t,
      void 0,
      void 0
    );
    var n = e !== !1;
    if (t.length === 0) {
      var l = j(
        this._fragmentFiber
      );
      if (l = n ? l[1] || l[0] || _(this._fragmentFiber) : l[0] || l[1], l === null) return;
      if (l.tag === 6) {
        e = U(l), Dv(e, n);
        return;
      }
      if (l = U(l), l.nodeType !== 9) {
        if (l.nodeType === 11) {
          n = "host" in l ? l.host : null, n !== null && n.scrollIntoView(e);
          return;
        }
        l.scrollIntoView(e);
      }
    }
    for (l = n ? t.length - 1 : 0; l !== (n ? -1 : t.length); ) {
      var i = t[l];
      i.tag === 6 ? (i = U(i), Dv(i, n)) : U(i).scrollIntoView(e), l += n ? -1 : 1;
    }
  };
  function qS(e, t) {
    return e = U(e), zv(e, t), !1;
  }
  function zv(e, t) {
    e.reactFragments == null && (e.reactFragments = /* @__PURE__ */ new Set()), e.reactFragments.add(t);
  }
  function Mv(e, t) {
    var n = t._eventListeners;
    if (n !== null)
      for (var l = 0; l < n.length; l++) {
        var i = n[l];
        e.addEventListener(
          i.type,
          i.attachedListener,
          Ha(i.optionsOrUseCapture)
        );
      }
    e.nodeType !== 3 && (n = t._observers, n !== null && n.forEach(function(u) {
      for (var f = 0, g = 0; g < ln.length; g++) {
        var y = ln[g];
        (y.fragmentInstance !== t || y.observer !== u || y.instance !== e) && (ln[f++] = y);
      }
      ln.length = f, u.observe(e);
    }), zv(e, t));
  }
  function YS(e, t) {
    var n = t._eventListeners;
    if (n !== null)
      for (var l = 0; l < n.length; l++) {
        var i = n[l];
        e.removeEventListener(
          i.type,
          i.attachedListener,
          Ha(i.optionsOrUseCapture)
        );
      }
    e.nodeType !== 3 && (n = t._observers, n !== null && n.forEach(function(u) {
      typeof u.rootMargin == "string" ? LS(
        t,
        u,
        e
      ) : u.unobserve(e);
    }), e.reactFragments != null && e.reactFragments.delete(t));
  }
  function ds(e) {
    var t = e.firstChild;
    for (t && t.nodeType === 10 && (t = t.nextSibling); t; ) {
      var n = t;
      switch (t = t.nextSibling, n.nodeName) {
        case "HTML":
        case "HEAD":
        case "BODY":
          ds(n), ou(n);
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
  function KS(e, t, n, l) {
    for (; e.nodeType === 1; ) {
      var i = n;
      if (e.nodeName.toLowerCase() !== t.toLowerCase()) {
        if (!l && (e.nodeName !== "INPUT" || e.type !== "hidden"))
          break;
      } else if (l) {
        if (!e[Pa])
          switch (t) {
            case "meta":
              if (!e.hasAttribute("itemprop")) break;
              return e;
            case "link":
              if (u = e.getAttribute("rel"), u === "stylesheet" && e.hasAttribute("data-precedence"))
                break;
              if (u !== i.rel || e.getAttribute("href") !== (i.href == null || i.href === "" ? null : i.href) || e.getAttribute("crossorigin") !== (i.crossOrigin == null ? null : i.crossOrigin) || e.getAttribute("title") !== (i.title == null ? null : i.title))
                break;
              return e;
            case "style":
              if (e.hasAttribute("data-precedence")) break;
              return e;
            case "script":
              if (u = e.getAttribute("src"), (u !== (i.src == null ? null : i.src) || e.getAttribute("type") !== (i.type == null ? null : i.type) || e.getAttribute("crossorigin") !== (i.crossOrigin == null ? null : i.crossOrigin)) && u && e.hasAttribute("async") && !e.hasAttribute("itemprop"))
                break;
              return e;
            default:
              return e;
          }
      } else if (t === "input" && e.type === "hidden") {
        var u = i.name == null ? null : "" + i.name;
        if (i.type === "hidden" && e.getAttribute("name") === u)
          return e;
      } else return e;
      if (e = Ft(e.nextSibling), e === null) break;
    }
    return null;
  }
  function XS(e, t, n) {
    if (t === "") return null;
    for (; e.nodeType !== 3; )
      if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !n || (e = Ft(e.nextSibling), e === null)) return null;
    return e;
  }
  function Nv(e, t) {
    for (; e.nodeType !== 8; )
      if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !t || (e = Ft(e.nextSibling), e === null)) return null;
    return e;
  }
  function gs(e) {
    return e.data === "$?" || e.data === "$~";
  }
  function ps(e) {
    return e.data === "$!" || e.data === "$?" && e.ownerDocument.readyState !== "loading";
  }
  function QS(e, t) {
    var n = e.ownerDocument;
    if (e.data === "$~") e._reactRetry = t;
    else if (e.data !== "$?" || n.readyState !== "loading")
      t();
    else {
      var l = function() {
        t(), n.removeEventListener("DOMContentLoaded", l);
      };
      n.addEventListener("DOMContentLoaded", l), e._reactRetry = l;
    }
  }
  function Ft(e) {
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
  var vs = null;
  function jv(e) {
    e = e.nextSibling;
    for (var t = 0; e; ) {
      if (e.nodeType === 8) {
        var n = e.data;
        if (n === "/$" || n === "/&") {
          if (t === 0)
            return Ft(e.nextSibling);
          t--;
        } else
          n !== "$" && n !== "$!" && n !== "$?" && n !== "$~" && n !== "&" || t++;
      }
      e = e.nextSibling;
    }
    return null;
  }
  function Hv(e) {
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
  function ZS(e, t) {
    function n() {
      l = !0;
    }
    if (e.ownerDocument.activeElement === e) return !0;
    var l = !1;
    try {
      e.ownerDocument.addEventListener("focus", n, !0), (e.focus || HTMLElement.prototype.focus).call(e, t);
    } finally {
      e.ownerDocument.removeEventListener("focus", n, !0);
    }
    return l;
  }
  function FS(e) {
    xv(function() {
      xv(function(t) {
        return e(t);
      });
    });
  }
  function Uv(e, t, n) {
    switch (t = ji(n), e) {
      case "html":
        if (e = t.documentElement, !e) throw Error(r(452));
        return e;
      case "head":
        if (e = t.head, !e) throw Error(r(453));
        return e;
      case "body":
        if (e = t.body, !e) throw Error(r(454));
        return e;
      default:
        throw Error(r(451));
    }
  }
  function Vv(e, t, n) {
    for (var l in n) {
      var i = n[l];
      n.hasOwnProperty(l) && i != null && ze(e, t, l, null, CS, i);
    }
    n.dangerouslySetInnerHTML != null && (e.textContent = ""), e.onclick === sn && (e.onclick = null), ou(e);
  }
  function ms(e) {
    for (var t = e.attributes; t.length; )
      e.removeAttributeNode(t[0]);
    ou(e);
  }
  var $t = /* @__PURE__ */ new Map(), Lv = /* @__PURE__ */ new Set();
  function Hi(e) {
    if (typeof e.getRootNode == "function") {
      var t = e.getRootNode();
      if (t.nodeType === 9 || t.nodeType === 11) return t;
    }
    return e.nodeType === 9 ? e : e.ownerDocument;
  }
  var Bn = ue.d;
  ue.d = {
    f: $S,
    r: IS,
    D: kS,
    C: JS,
    L: PS,
    m: WS,
    X: t1,
    S: e1,
    M: n1
  };
  function $S() {
    var e = Bn.f(), t = so();
    return e || t;
  }
  function IS(e) {
    var t = ea(e);
    t !== null && t.tag === 5 && t.type === "form" ? Gg(t) : Bn.r(e);
  }
  var Ua = typeof document > "u" ? null : document;
  function Bv(e, t, n) {
    var l = Ua;
    if (l && typeof t == "string" && t) {
      var i = Gt(t);
      i = 'link[rel="' + e + '"][href="' + i + '"]', typeof n == "string" && (i += '[crossorigin="' + n + '"]'), Lv.has(i) || (Lv.add(i), e = { rel: e, crossOrigin: n, href: t }, l.querySelector(i) === null && (t = l.createElement("link"), ot(t, "link", e), Pe(t), l.head.appendChild(t)));
    }
  }
  function kS(e) {
    Bn.D(e), Bv("dns-prefetch", e, null);
  }
  function JS(e, t) {
    Bn.C(e, t), Bv("preconnect", e, t);
  }
  function PS(e, t, n) {
    Bn.L(e, t, n);
    var l = Ua;
    if (l && e && t) {
      var i = 'link[rel="preload"][as="' + Gt(t) + '"]';
      t === "image" && n && n.imageSrcSet ? (i += '[imagesrcset="' + Gt(
        n.imageSrcSet
      ) + '"]', typeof n.imageSizes == "string" && (i += '[imagesizes="' + Gt(
        n.imageSizes
      ) + '"]')) : i += '[href="' + Gt(e) + '"]';
      var u = i;
      switch (t) {
        case "style":
          u = Va(e);
          break;
        case "script":
          u = La(e);
      }
      if (!($t.has(u) || (e = q(
        {
          rel: "preload",
          href: t === "image" && n && n.imageSrcSet ? void 0 : e,
          as: t
        },
        n
      ), $t.set(u, e), l.querySelector(i) !== null || t === "style" && l.querySelector(Ui(u)) || t === "script" && l.querySelector(Vi(u))))) {
        var f = l.createElement("link");
        ot(f, "link", e), t === "style" && (f[uu] = !0, f.onload = f.onerror = function() {
          Pf(f);
        }), Pe(f), l.head.appendChild(f);
      }
    }
  }
  function WS(e, t) {
    Bn.m(e, t);
    var n = Ua;
    if (n && e) {
      var l = t && typeof t.as == "string" ? t.as : "script", i = 'link[rel="modulepreload"][as="' + Gt(l) + '"][href="' + Gt(e) + '"]', u = i;
      switch (l) {
        case "audioworklet":
        case "paintworklet":
        case "serviceworker":
        case "sharedworker":
        case "worker":
        case "script":
          u = La(e);
      }
      if (!$t.has(u) && (e = q({ rel: "modulepreload", href: e }, t), $t.set(u, e), n.querySelector(i) === null)) {
        switch (l) {
          case "audioworklet":
          case "paintworklet":
          case "serviceworker":
          case "sharedworker":
          case "worker":
          case "script":
            if (n.querySelector(Vi(u)))
              return;
        }
        l = n.createElement("link"), ot(l, "link", e), Pe(l), n.head.appendChild(l);
      }
    }
  }
  function e1(e, t, n) {
    Bn.S(e, t, n);
    var l = Ua;
    if (l && e) {
      var i = ta(l).hoistableStyles, u = Va(e);
      t = t || "default";
      var f = i.get(u);
      if (!f) {
        var g = { loading: 0, preload: null };
        if (f = l.querySelector(
          Ui(u)
        ))
          g.loading = 5;
        else {
          e = q(
            { rel: "stylesheet", href: e, "data-precedence": t },
            n
          ), (n = $t.get(u)) && hs(e, n);
          var y = f = l.createElement("link");
          Pe(y), ot(y, "link", e), y._p = new Promise(function(w, M) {
            y.onload = w, y.onerror = M;
          }), y.addEventListener("load", function() {
            g.loading |= 1;
          }), y.addEventListener("error", function() {
            g.loading |= 2;
          }), g.loading |= 4, yo(f, t, l);
        }
        f = {
          type: "stylesheet",
          instance: f,
          count: 1,
          state: g
        }, i.set(u, f);
      }
    }
  }
  function t1(e, t) {
    Bn.X(e, t);
    var n = Ua;
    if (n && e) {
      var l = ta(n).hoistableScripts, i = La(e), u = l.get(i);
      u || (u = n.querySelector(Vi(i)), u || (e = q({ src: e, async: !0 }, t), (t = $t.get(i)) && ys(e, t), u = n.createElement("script"), Pe(u), ot(u, "link", e), n.head.appendChild(u)), u = {
        type: "script",
        instance: u,
        count: 1,
        state: null
      }, l.set(i, u));
    }
  }
  function n1(e, t) {
    Bn.M(e, t);
    var n = Ua;
    if (n && e) {
      var l = ta(n).hoistableScripts, i = La(e), u = l.get(i);
      u || (u = n.querySelector(Vi(i)), u || (e = q({ src: e, async: !0, type: "module" }, t), (t = $t.get(i)) && ys(e, t), u = n.createElement("script"), Pe(u), ot(u, "link", e), n.head.appendChild(u)), u = {
        type: "script",
        instance: u,
        count: 1,
        state: null
      }, l.set(i, u));
    }
  }
  function Gv(e, t, n, l) {
    var i = (i = $n.current) ? Hi(i) : null;
    if (!i) throw Error(r(446));
    switch (e) {
      case "meta":
      case "title":
        return null;
      case "style":
        return typeof n.precedence == "string" && typeof n.href == "string" ? (n = Va(n.href), t = ta(
          i
        ).hoistableStyles, l = t.get(n), l || (l = {
          type: "style",
          instance: null,
          count: 0,
          state: null
        }, t.set(n, l)), l) : { type: "void", instance: null, count: 0, state: null };
      case "link":
        if (n.rel === "stylesheet" && typeof n.href == "string" && typeof n.precedence == "string") {
          e = Va(n.href);
          var u = ta(
            i
          ).hoistableStyles, f = u.get(e);
          if (f || (i = i.ownerDocument || i, f = {
            type: "stylesheet",
            instance: null,
            count: 0,
            state: { loading: 0, preload: null }
          }, u.set(e, f), (u = i.querySelector(
            Ui(e)
          )) ? u._p || (f.instance = u, f.state.loading = 5) : (u = $t.get(e), u || (u = {
            rel: "preload",
            as: "style",
            href: n.href,
            crossOrigin: n.crossOrigin,
            integrity: n.integrity,
            media: n.media,
            hrefLang: n.hrefLang,
            referrerPolicy: n.referrerPolicy
          }, $t.set(e, u)), l1(
            i,
            e,
            u,
            f.state
          ))), t && l === null)
            throw Error(r(528, ""));
          return f;
        }
        if (t && l !== null)
          throw Error(r(529, ""));
        return null;
      case "script":
        return t = n.async, n = n.src, typeof n == "string" && t && typeof t != "function" && typeof t != "symbol" ? (n = La(n), t = ta(
          i
        ).hoistableScripts, l = t.get(n), l || (l = {
          type: "script",
          instance: null,
          count: 0,
          state: null
        }, t.set(n, l)), l) : { type: "void", instance: null, count: 0, state: null };
      default:
        throw Error(r(444, e));
    }
  }
  function Va(e) {
    return 'href="' + Gt(e) + '"';
  }
  function Ui(e) {
    return 'link[rel="stylesheet"][' + e + "]";
  }
  function qv(e) {
    return q({}, e, {
      "data-precedence": e.precedence,
      precedence: null
    });
  }
  function l1(e, t, n, l) {
    if (t = e.querySelector(
      'link[rel="preload"][as="style"][' + t + "]"
    )) {
      if (t[uu] !== !0) {
        l.loading = 1;
        return;
      }
    } else
      t = e.createElement("link"), t[uu] = !0, t.onload = t.onerror = Pf.bind(null, t), ot(t, "link", n), Pe(t), e.head.appendChild(t);
    l.preload = t, t.addEventListener("load", function() {
      return l.loading |= 1;
    }), t.addEventListener("error", function() {
      return l.loading |= 2;
    });
  }
  function La(e) {
    return '[src="' + Gt(e) + '"]';
  }
  function Vi(e) {
    return "script[async]" + e;
  }
  function Yv(e, t, n) {
    if (t.count++, t.instance === null)
      switch (t.type) {
        case "style":
          var l = e.querySelector(
            'style[data-href~="' + Gt(n.href) + '"]'
          );
          if (l)
            return t.instance = l, Pe(l), l;
          var i = q({}, n, {
            "data-href": n.href,
            "data-precedence": n.precedence,
            href: null,
            precedence: null
          });
          return l = (e.ownerDocument || e).createElement(
            "style"
          ), Pe(l), ot(l, "style", i), yo(l, n.precedence, e), t.instance = l;
        case "stylesheet":
          i = Va(n.href);
          var u = e.querySelector(
            Ui(i)
          );
          if (u)
            return t.state.loading |= 4, t.instance = u, Pe(u), u;
          l = qv(n), (i = $t.get(i)) && hs(l, i), u = (e.ownerDocument || e).createElement("link"), Pe(u);
          var f = u;
          return f._p = new Promise(function(g, y) {
            f.onload = g, f.onerror = y;
          }), ot(u, "link", l), t.state.loading |= 4, yo(u, n.precedence, e), t.instance = u;
        case "script":
          return u = La(n.src), (i = e.querySelector(
            Vi(u)
          )) ? (t.instance = i, Pe(i), i) : (l = n, (i = $t.get(u)) && (l = q({}, n), ys(l, i)), e = e.ownerDocument || e, i = e.createElement("script"), Pe(i), ot(i, "link", l), e.head.appendChild(i), t.instance = i);
        case "void":
          return null;
        default:
          throw Error(r(443, t.type));
      }
    else
      t.type === "stylesheet" && (t.state.loading & 4) === 0 && (l = t.instance, t.state.loading |= 4, yo(l, n.precedence, e));
    return t.instance;
  }
  function yo(e, t, n) {
    for (var l = n.querySelectorAll(
      'link[rel="stylesheet"][data-precedence],style[data-precedence]'
    ), i = l.length ? l[l.length - 1] : null, u = i, f = 0; f < l.length; f++) {
      var g = l[f];
      if (g.dataset.precedence === t) u = g;
      else if (u !== i) break;
    }
    u ? u.parentNode.insertBefore(e, u.nextSibling) : (t = n.nodeType === 9 ? n.head : n, t.insertBefore(e, t.firstChild));
  }
  function hs(e, t) {
    e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.title == null && (e.title = t.title);
  }
  function ys(e, t) {
    e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.integrity == null && (e.integrity = t.integrity);
  }
  var So = null;
  function Kv(e, t, n) {
    if (So === null) {
      var l = /* @__PURE__ */ new Map(), i = So = /* @__PURE__ */ new Map();
      i.set(n, l);
    } else
      i = So, l = i.get(n), l || (l = /* @__PURE__ */ new Map(), i.set(n, l));
    if (l.has(e)) return l;
    for (l.set(e, null), n = n.getElementsByTagName(e), i = 0; i < n.length; i++) {
      var u = n[i];
      if (!(u[Pa] || u[nt] || e === "link" && u.getAttribute("rel") === "stylesheet") && u.namespaceURI !== "http://www.w3.org/2000/svg") {
        var f = u.getAttribute(t) || "";
        f = e + f;
        var g = l.get(f);
        g ? g.push(u) : l.set(f, [u]);
      }
    }
    return l;
  }
  function Ss(e, t, n) {
    e = e.ownerDocument || e, e.head.insertBefore(
      n,
      t === "title" ? e.querySelector("head > title") : null
    );
  }
  function a1(e, t, n) {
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
  function Xv(e, t) {
    return e === "img" && t.src != null && t.src !== "" && t.onLoad == null && t.loading !== "lazy";
  }
  function Qv(e) {
    return !(e.type === "stylesheet" && (e.state.loading & 3) === 0);
  }
  function Zv(e) {
    return (e.width || 100) * (e.height || 100) * (typeof devicePixelRatio == "number" ? devicePixelRatio : 1) * 0.25;
  }
  function Fv(e, t) {
    typeof t.decode == "function" && (e.imgCount++, t.complete || (e.imgBytes += Zv(t), e.suspenseyImages.push(t)), e = o1.bind(e), t.decode().then(e, e));
  }
  function i1(e, t, n, l) {
    if (n.type === "stylesheet" && (typeof l.media != "string" || matchMedia(l.media).matches !== !1) && (n.state.loading & 4) === 0) {
      if (n.instance === null) {
        var i = Va(l.href), u = t.querySelector(
          Ui(i)
        );
        if (u) {
          t = u._p, t !== null && typeof t == "object" && typeof t.then == "function" && (e.count++, e = Li.bind(e), t.then(e, e)), n.state.loading |= 4, n.instance = u, Pe(u);
          return;
        }
        u = t.ownerDocument || t, l = qv(l), (i = $t.get(i)) && hs(l, i), u = u.createElement("link"), Pe(u);
        var f = u;
        f._p = new Promise(function(g, y) {
          f.onload = g, f.onerror = y;
        }), ot(u, "link", l), n.instance = u;
      }
      e.stylesheets === null && (e.stylesheets = /* @__PURE__ */ new Map()), e.stylesheets.set(n, t), (t = n.state.preload) && (n.state.loading & 3) === 0 && (e.count++, n = Li.bind(e), t.addEventListener("load", n), t.addEventListener("error", n));
    }
  }
  var bo = 0;
  function u1(e, t) {
    return e.stylesheets && e.count === 0 && Co(e, e.stylesheets), 0 < e.count || 0 < e.imgCount ? function(n) {
      var l = setTimeout(function() {
        if (e.stylesheets && Co(e, e.stylesheets), e.unsuspend) {
          var u = e.unsuspend;
          e.unsuspend = null, u();
        }
      }, 6e4 + t);
      0 < e.imgBytes && bo === 0 && (bo = 62500 * _S());
      var i = setTimeout(
        function() {
          if (e.waitingForImages = !1, e.count === 0 && (e.stylesheets && Co(e, e.stylesheets), e.unsuspend)) {
            var u = e.unsuspend;
            e.unsuspend = null, u();
          }
        },
        (e.imgBytes > bo ? 50 : 800) + t
      );
      return e.unsuspend = n, function() {
        e.unsuspend = null, clearTimeout(l), clearTimeout(i);
      };
    } : null;
  }
  function $v(e) {
    if (e.count === 0 && (e.imgCount === 0 || !e.waitingForImages)) {
      if (e.stylesheets) Co(e, e.stylesheets);
      else if (e.unsuspend) {
        var t = e.unsuspend;
        e.unsuspend = null, t();
      }
    }
  }
  function Li() {
    this.count--, $v(this);
  }
  function o1() {
    this.imgCount--, $v(this);
  }
  var xo = null;
  function Co(e, t) {
    e.stylesheets = null, e.unsuspend !== null && (e.count++, xo = /* @__PURE__ */ new Map(), t.forEach(r1, e), xo = null, Li.call(e));
  }
  function r1(e, t) {
    if (!(t.state.loading & 4)) {
      var n = xo.get(e);
      if (n) var l = n.get(null);
      else {
        n = /* @__PURE__ */ new Map(), xo.set(e, n);
        for (var i = e.querySelectorAll(
          "link[data-precedence],style[data-precedence]"
        ), u = 0; u < i.length; u++) {
          var f = i[u];
          (f.nodeName === "LINK" || f.getAttribute("media") !== "not all") && (n.set(f.dataset.precedence, f), l = f);
        }
        l && n.set(null, l);
      }
      i = t.instance, f = i.getAttribute("data-precedence"), u = n.get(f) || l, u === l && n.set(null, i), n.set(f, i), this.count++, l = Li.bind(this), i.addEventListener("load", l), i.addEventListener("error", l), u ? u.parentNode.insertBefore(i, u.nextSibling) : (e = e.nodeType === 9 ? e.head : e, e.insertBefore(i, e.firstChild)), t.state.loading |= 4;
    }
  }
  var Ba = {
    $$typeof: Ve,
    Provider: null,
    Consumer: null,
    _currentValue: Rt,
    _currentValue2: Rt,
    _threadCount: 0
  };
  function c1(e, t, n, l, i, u, f, g, y) {
    this.tag = 1, this.containerInfo = e, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = Wo(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = Wo(0), this.hiddenUpdates = Wo(null), this.identifierPrefix = l, this.onUncaughtError = i, this.onCaughtError = u, this.onRecoverableError = f, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = y, this.transitionTypes = null, this.incompleteTransitions = /* @__PURE__ */ new Map();
  }
  function Iv(e, t, n, l, i, u, f, g, y, w, M, L) {
    return e = new c1(
      e,
      t,
      n,
      f,
      y,
      w,
      M,
      L,
      g
    ), t = 1, u === !0 && (t |= 24), u = St(3, null, null, t), e.current = u, u.stateNode = e, t = jr(), t.refCount++, e.pooledCache = t, t.refCount++, u.memoizedState = {
      element: l,
      isDehydrated: n,
      cache: t
    }, Lr(u), e;
  }
  function kv(e) {
    return e ? (e = fa, e) : fa;
  }
  function Jv(e, t, n, l, i, u) {
    i = kv(i), l.context === null ? l.context = i : l.pendingContext = i, l = il(t), l.payload = { element: n }, u = u === void 0 ? null : u, u !== null && (l.callback = u), n = ul(e, l, t), n !== null && (Et(n, e, t), vi(n, e, t));
  }
  function Pv(e, t) {
    if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
      var n = e.retryLane;
      e.retryLane = n !== 0 && n < t ? n : t;
    }
  }
  function bs(e, t) {
    Pv(e, t), (e = e.alternate) && Pv(e, t);
  }
  function Wv(e) {
    if (e.tag === 13 || e.tag === 31) {
      var t = Ml(e, 67108864);
      t !== null && Et(t, e, 67108864), bs(e, 67108864);
    }
  }
  function em(e) {
    if (e.tag === 13 || e.tag === 31) {
      var t = Ht();
      t = er(t);
      var n = Ml(e, t);
      n !== null && Et(n, e, t), bs(e, t);
    }
  }
  var Ga = !0;
  function s1(e, t, n, l) {
    var i = J.T;
    J.T = null;
    var u = ue.p;
    try {
      ue.p = 2, xs(e, t, n, l);
    } finally {
      ue.p = u, J.T = i;
    }
  }
  function f1(e, t, n, l) {
    var i = J.T;
    J.T = null;
    var u = ue.p;
    try {
      ue.p = 8, xs(e, t, n, l);
    } finally {
      ue.p = u, J.T = i;
    }
  }
  function xs(e, t, n, l) {
    if (Ga) {
      var i = Cs(l);
      if (i === null)
        ns(
          e,
          t,
          l,
          Eo,
          n
        ), nm(e, l);
      else if (g1(
        i,
        e,
        t,
        n,
        l
      ))
        l.stopPropagation();
      else if (nm(e, l), t & 4 && -1 < d1.indexOf(e)) {
        for (; i !== null; ) {
          var u = ea(i);
          if (u !== null)
            switch (u.tag) {
              case 3:
                if (u = u.stateNode, u.current.memoizedState.isDehydrated) {
                  var f = Ol(u.pendingLanes);
                  if (f !== 0) {
                    var g = u;
                    for (g.pendingLanes |= 2, g.entangledLanes |= 2; f; ) {
                      var y = 1 << 31 - wt(f);
                      g.entanglements[1] |= y, f &= ~y;
                    }
                    bn(u), (Oe & 6) === 0 && (oo = Tt() + 500, zi(0));
                  }
                }
                break;
              case 31:
              case 13:
                g = Ml(u, 2), g !== null && Et(g, u, 2), so(), bs(u, 2);
            }
          if (u = Cs(l), u === null && ns(
            e,
            t,
            l,
            Eo,
            n
          ), u === i) break;
          i = u;
        }
        i !== null && l.stopPropagation();
      } else
        ns(
          e,
          t,
          l,
          null,
          n
        );
    }
  }
  function Cs(e) {
    return e = or(e), Es(e);
  }
  var Eo = null;
  function Es(e) {
    if (Eo = null, e = wl(e), e !== null) {
      var t = d(e);
      if (t === null) e = null;
      else {
        var n = t.tag;
        if (n === 13) {
          if (e = p(t), e !== null) return e;
          e = null;
        } else if (n === 31) {
          if (e = v(t), e !== null) return e;
          e = null;
        } else if (n === 3) {
          if (t.stateNode.current.memoizedState.isDehydrated)
            return t.tag === 3 ? t.stateNode.containerInfo : null;
          e = null;
        } else t !== e && (e = null);
      }
    }
    return Eo = e, null;
  }
  function tm(e) {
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
        switch (_y()) {
          case Gf:
            return 2;
          case qf:
            return 8;
          case tu:
          case Ry:
            return 32;
          case Yf:
            return 268435456;
          default:
            return 32;
        }
      default:
        return 32;
    }
  }
  var _s = !1, yl = null, Sl = null, bl = null, Bi = /* @__PURE__ */ new Map(), Gi = /* @__PURE__ */ new Map(), xl = [], d1 = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(
    " "
  );
  function nm(e, t) {
    switch (e) {
      case "focusin":
      case "focusout":
        yl = null;
        break;
      case "dragenter":
      case "dragleave":
        Sl = null;
        break;
      case "mouseover":
      case "mouseout":
        bl = null;
        break;
      case "pointerover":
      case "pointerout":
        Bi.delete(t.pointerId);
        break;
      case "gotpointercapture":
      case "lostpointercapture":
        Gi.delete(t.pointerId);
    }
  }
  function qi(e, t, n, l, i, u) {
    return e === null || e.nativeEvent !== u ? (e = {
      blockedOn: t,
      domEventName: n,
      eventSystemFlags: l,
      nativeEvent: u,
      targetContainers: [i]
    }, t !== null && (t = ea(t), t !== null && Wv(t)), e) : (e.eventSystemFlags |= l, t = e.targetContainers, i !== null && t.indexOf(i) === -1 && t.push(i), e);
  }
  function g1(e, t, n, l, i) {
    switch (t) {
      case "focusin":
        return yl = qi(
          yl,
          e,
          t,
          n,
          l,
          i
        ), !0;
      case "dragenter":
        return Sl = qi(
          Sl,
          e,
          t,
          n,
          l,
          i
        ), !0;
      case "mouseover":
        return bl = qi(
          bl,
          e,
          t,
          n,
          l,
          i
        ), !0;
      case "pointerover":
        var u = i.pointerId;
        return Bi.set(
          u,
          qi(
            Bi.get(u) || null,
            e,
            t,
            n,
            l,
            i
          )
        ), !0;
      case "gotpointercapture":
        return u = i.pointerId, Gi.set(
          u,
          qi(
            Gi.get(u) || null,
            e,
            t,
            n,
            l,
            i
          )
        ), !0;
    }
    return !1;
  }
  function lm(e) {
    var t = wl(e.target);
    if (t !== null) {
      var n = d(t);
      if (n !== null) {
        if (t = n.tag, t === 13) {
          if (t = p(n), t !== null) {
            e.blockedOn = t, If(e.priority, function() {
              em(n);
            });
            return;
          }
        } else if (t === 31) {
          if (t = v(n), t !== null) {
            e.blockedOn = t, If(e.priority, function() {
              em(n);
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
  function _o(e) {
    if (e.blockedOn !== null) return !1;
    for (var t = e.targetContainers; 0 < t.length; ) {
      var n = Cs(e.nativeEvent);
      if (n === null) {
        n = e.nativeEvent;
        var l = new n.constructor(
          n.type,
          n
        );
        ur = l, n.target.dispatchEvent(l), ur = null;
      } else
        return t = ea(n), t !== null && Wv(t), e.blockedOn = n, !1;
      t.shift();
    }
    return !0;
  }
  function am(e, t, n) {
    _o(e) && n.delete(t);
  }
  function p1() {
    _s = !1, yl !== null && _o(yl) && (yl = null), Sl !== null && _o(Sl) && (Sl = null), bl !== null && _o(bl) && (bl = null), Bi.forEach(am), Gi.forEach(am);
  }
  function Ro(e, t) {
    e.blockedOn === t && (e.blockedOn = null, _s || (_s = !0, a.unstable_scheduleCallback(
      a.unstable_NormalPriority,
      p1
    )));
  }
  var To = null;
  function im(e) {
    To !== e && (To = e, a.unstable_scheduleCallback(
      a.unstable_NormalPriority,
      function() {
        To === e && (To = null);
        for (var t = 0; t < e.length; t += 3) {
          var n = e[t], l = e[t + 1], i = e[t + 2];
          if (typeof l != "function") {
            if (Es(l || n) === null)
              continue;
            break;
          }
          var u = ea(n);
          u !== null && (e.splice(t, 3), t -= 3, ic(
            u,
            {
              pending: !0,
              data: i,
              method: n.method,
              action: l
            },
            l,
            i
          ));
        }
      }
    ));
  }
  function qa(e) {
    function t(y) {
      return Ro(y, e);
    }
    yl !== null && Ro(yl, e), Sl !== null && Ro(Sl, e), bl !== null && Ro(bl, e), Bi.forEach(t), Gi.forEach(t);
    for (var n = 0; n < xl.length; n++) {
      var l = xl[n];
      l.blockedOn === e && (l.blockedOn = null);
    }
    for (; 0 < xl.length && (n = xl[0], n.blockedOn === null); )
      lm(n), n.blockedOn === null && xl.shift();
    if (n = (e.ownerDocument || e).$$reactFormReplay, n != null)
      for (l = 0; l < n.length; l += 3) {
        var i = n[l], u = n[l + 1], f = i[yt] || null;
        if (typeof u == "function")
          f || im(n);
        else if (f) {
          var g = null;
          if (u && u.hasAttribute("formAction")) {
            if (i = u, f = u[yt] || null)
              g = f.formAction;
            else if (Es(i) !== null) continue;
          } else g = f.action;
          typeof g == "function" ? n[l + 1] = g : (n.splice(l, 3), l -= 3), im(n);
        }
      }
  }
  function um() {
    function e(u) {
      u.canIntercept && u.info === "react-transition" && u.intercept({
        handler: function() {
          return new Promise(function(f) {
            return i = f;
          });
        },
        focusReset: "manual",
        scroll: "manual"
      });
    }
    function t() {
      i !== null && (i(), i = null), l || setTimeout(n, 20);
    }
    function n() {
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
      var l = !1, i = null;
      return navigation.addEventListener("navigate", e), navigation.addEventListener("navigatesuccess", t), navigation.addEventListener("navigateerror", t), setTimeout(n, 100), function() {
        l = !0, navigation.removeEventListener("navigate", e), navigation.removeEventListener("navigatesuccess", t), navigation.removeEventListener("navigateerror", t), i !== null && (i(), i = null);
      };
    }
  }
  function Rs(e) {
    this._internalRoot = e;
  }
  Oo.prototype.render = Rs.prototype.render = function(e) {
    var t = this._internalRoot;
    if (t === null) throw Error(r(409));
    var n = t.current, l = Ht();
    Jv(n, l, e, t, null, null);
  }, Oo.prototype.unmount = Rs.prototype.unmount = function() {
    var e = this._internalRoot;
    if (e !== null) {
      this._internalRoot = null;
      var t = e.containerInfo;
      Jv(e.current, 2, null, e, null, null), so(), t[Wl] = null;
    }
  };
  function Oo(e) {
    this._internalRoot = e;
  }
  Oo.prototype.unstable_scheduleHydration = function(e) {
    if (e) {
      var t = $f();
      e = { blockedOn: null, target: e, priority: t };
      for (var n = 0; n < xl.length && t !== 0 && t < xl[n].priority; n++) ;
      xl.splice(n, 0, e), n === 0 && lm(e);
    }
  };
  var om = o.version;
  if (om !== "19.3.1")
    throw Error(
      r(
        527,
        om,
        "19.3.1"
      )
    );
  ue.findDOMNode = function(e) {
    var t = e._reactInternals;
    if (t === void 0)
      throw typeof e.render == "function" ? Error(r(188)) : (e = Object.keys(e).join(","), Error(r(268, e)));
    return e = S(t), e = e !== null ? b(e) : null, e = e === null ? null : e.stateNode, e;
  };
  var v1 = {
    bundleType: 0,
    version: "19.3.1",
    rendererPackageName: "react-dom",
    currentDispatcherRef: J,
    reconcilerVersion: "19.3.1"
  };
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
    var wo = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!wo.isDisabled && wo.supportsFiber)
      try {
        Ia = wo.inject(
          v1
        ), Ot = wo;
      } catch {
      }
  }
  return Ki.createRoot = function(e, t) {
    if (!s(e)) throw Error(r(299));
    var n = !1, l = "", i = kg, u = Jg, f = Pg;
    return t != null && (t.unstable_strictMode === !0 && (n = !0), t.identifierPrefix !== void 0 && (l = t.identifierPrefix), t.onUncaughtError !== void 0 && (i = t.onUncaughtError), t.onCaughtError !== void 0 && (u = t.onCaughtError), t.onRecoverableError !== void 0 && (f = t.onRecoverableError)), t = Iv(
      e,
      1,
      !1,
      null,
      null,
      n,
      l,
      null,
      i,
      u,
      f,
      um
    ), e[Wl] = t.current, ts(e), new Rs(t);
  }, Ki.hydrateRoot = function(e, t, n) {
    if (!s(e)) throw Error(r(299));
    var l = !1, i = "", u = kg, f = Jg, g = Pg, y = null;
    return n != null && (n.unstable_strictMode === !0 && (l = !0), n.identifierPrefix !== void 0 && (i = n.identifierPrefix), n.onUncaughtError !== void 0 && (u = n.onUncaughtError), n.onCaughtError !== void 0 && (f = n.onCaughtError), n.onRecoverableError !== void 0 && (g = n.onRecoverableError), n.formState !== void 0 && (y = n.formState)), t = Iv(
      e,
      1,
      !0,
      t,
      n ?? null,
      l,
      i,
      y,
      u,
      f,
      g,
      um
    ), t.context = kv(null), n = t.current, l = Ht(), l = er(l), i = il(l), i.callback = null, ul(n, i, l), n = l, t.current.lanes = n, Ja(t, n), bn(t), e[Wl] = t.current, ts(e), new Oo(t);
  }, Ki.version = "19.3.1", Ki;
}
var hm;
function T1() {
  if (hm) return Os.exports;
  hm = 1;
  function a() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(a);
      } catch (o) {
        console.error(o);
      }
  }
  return a(), Os.exports = R1(), Os.exports;
}
var O1 = T1();
const w1 = "/*! tailwindcss v4.3.5 | MIT License | https://tailwindcss.com */@layer utilities;:where(.pi-page,.pi-dialog,.pi-drawer,.pi-alert-dialog),:where(.pi-page,.pi-dialog,.pi-drawer,.pi-alert-dialog) *{box-sizing:border-box}:where(.pi-page,.pi-dialog,.pi-drawer,.pi-alert-dialog){--pi-canvas:#f5f6f8;--pi-surface:#fff;--pi-muted:#f8f9fb;--pi-text:#17191c;--pi-secondary:#60656f;--pi-tertiary:#8a9099;--pi-divider:#e2e5e9;--pi-divider-strong:#cbd0d7;--pi-action:#2457d6;--pi-action-hover:#1e49b5;--pi-selection:#eaf0ff;--pi-focus:#7ea2ff;--pi-success:#137a50;--pi-success-bg:#eaf7f1;--pi-warning:#a15c08;--pi-warning-bg:#fff5e5;--pi-danger:#b6362e;--pi-danger-bg:#fff0ef;color:var(--pi-text);font-family:Inter,-apple-system,BlinkMacSystemFont,SF Pro Text,PingFang SC,Hiragino Sans,Yu Gothic UI,Microsoft YaHei,sans-serif;font-size:14px;line-height:1.55}.pi-page{background:var(--pi-canvas);width:min(100%,1540px);min-height:100%;margin:0 auto;padding:28px}.pi-page-header{justify-content:space-between;align-items:flex-start;gap:24px;margin-bottom:20px;display:flex}.pi-page-header h1{letter-spacing:-.02em;margin:1px 0 2px;font-size:24px;font-weight:650;line-height:32px}.pi-eyebrow{color:var(--pi-action);letter-spacing:.09em;text-transform:uppercase;margin:0;font-size:11px;font-weight:700}.pi-page-description{color:var(--pi-secondary);margin:0}.pi-authority{color:#234d9c;background:#f5f8ff;border:1px solid #dce5f9;border-radius:8px;grid-template-columns:auto 1fr auto;align-items:center;gap:12px;min-height:64px;margin-bottom:16px;padding:11px 14px;display:grid}.pi-authority h2,.pi-authority p{margin:0}.pi-authority h2{font-size:13px;font-weight:650}.pi-authority p{color:#4d638b;font-size:12px}.pi-read-only,.pi-current-page{white-space:nowrap;color:var(--pi-secondary);align-items:center;gap:5px;font-size:12px;display:inline-flex}.pi-read-only{color:#355b9c;background:#fff;border:1px solid #dce5f9;border-radius:999px;padding:4px 8px}.pi-workspace{border:1px solid var(--pi-divider);background:var(--pi-surface);border-radius:10px;overflow:visible}.pi-toolbar{border-bottom:1px solid var(--pi-divider);align-items:center;gap:10px;min-height:58px;padding-block:10px;padding-inline:12px;display:flex}.pi-search{border:1px solid var(--pi-divider-strong);max-width:460px;height:36px;color:var(--pi-tertiary);background:var(--pi-surface);border-radius:7px;flex:340px;align-items:center;gap:8px;padding:0 11px;display:flex}.pi-search:focus-within{border-color:var(--pi-action);box-shadow:0 0 0 3px #7ea2ff47}.pi-search input{width:100%;min-width:0;color:var(--pi-text);font:inherit;background:0 0;border:0;outline:0}.pi-search input::-moz-placeholder{color:var(--pi-tertiary)}.pi-search input::placeholder{color:var(--pi-tertiary)}.pi-filter{color:var(--pi-secondary);align-items:center;gap:7px;font-size:12px;display:flex}.pi-input,.pi-select,.pi-textarea{border:1px solid var(--pi-divider-strong);width:100%;color:var(--pi-text);background:var(--pi-surface);font:inherit;border-radius:7px;outline:0;transition:border-color .14s,box-shadow .14s}.pi-input,.pi-select{height:38px;padding:0 10px}.pi-filter .pi-select{width:142px;height:36px}.pi-textarea{resize:vertical;min-height:72px;padding:9px 10px}.pi-input:focus,.pi-select:focus,.pi-textarea:focus{border-color:var(--pi-action);box-shadow:0 0 0 3px #7ea2ff47}.pi-input[aria-invalid=true],.pi-select[aria-invalid=true],.pi-textarea[aria-invalid=true]{border-color:var(--pi-danger)}.pi-code-input,.pi-code{font-variant-numeric:tabular-nums;font-family:SFMono-Regular,Cascadia Code,ui-monospace,monospace}.pi-code-input{overflow-wrap:anywhere}.pi-button{cursor:pointer;white-space:nowrap;border:1px solid var(--pi-divider-strong);min-height:36px;color:var(--pi-text);background:var(--pi-surface);font:inherit;border-radius:7px;justify-content:center;align-items:center;gap:7px;padding-inline:12px;font-size:13px;font-weight:580;transition:background .14s,border-color .14s,color .14s;display:inline-flex}.pi-button:hover:not(:disabled){background:var(--pi-muted);border-color:#aeb5bf}.pi-button:focus-visible,.pi-icon-button:focus-visible,.pi-mobile-card:focus-visible,.pi-table tr:focus-visible,.pi-columns summary:focus-visible{outline-offset:2px;outline:3px solid #7ea2ffa3}.pi-button:disabled{opacity:.48;cursor:not-allowed}.pi-button--primary{border-color:var(--pi-action);color:#fff;background:var(--pi-action)}.pi-button--primary:hover:not(:disabled){border-color:var(--pi-action-hover);background:var(--pi-action-hover)}.pi-button--danger{border-color:var(--pi-danger);color:#fff;background:var(--pi-danger)}.pi-button--danger:hover:not(:disabled){background:#962a24;border-color:#962a24}.pi-button--ghost{color:var(--pi-secondary);background:0 0;border-color:#0000}.pi-columns{position:relative}.pi-columns summary{border:1px solid var(--pi-divider-strong);cursor:pointer;border-radius:7px;align-items:center;gap:7px;height:36px;padding:0 11px;font-size:13px;list-style:none;display:flex}.pi-columns summary::-webkit-details-marker{display:none}.pi-columns-menu{z-index:20;border:1px solid var(--pi-divider);background:var(--pi-surface);border-radius:8px;min-width:190px;padding:8px;display:grid;position:absolute;top:42px;right:0;box-shadow:0 12px 32px #141c2a24}.pi-columns-menu label{cursor:pointer;border-radius:5px;align-items:center;gap:8px;min-height:34px;padding:0 7px;display:flex}.pi-columns-menu label:hover{background:var(--pi-muted)}.pi-current-page{margin-left:auto}.pi-table-region{min-height:330px;overflow-x:auto}.pi-table{border-collapse:collapse;table-layout:auto;width:100%}.pi-table th{border-bottom:1px solid var(--pi-divider);height:40px;color:var(--pi-secondary);background:var(--pi-muted);text-align:left;white-space:nowrap;padding:0 14px;font-size:12px;font-weight:620}.pi-table td{vertical-align:middle;border-bottom:1px solid #edf0f3;height:52px;padding:7px 14px}.pi-table tbody tr{cursor:pointer;outline:0}.pi-table tbody tr:hover,.pi-table tbody tr:focus-visible{background:#f8faff}.pi-table tbody tr:last-child td{border-bottom:0}.pi-fingerprint{color:var(--pi-secondary);white-space:nowrap}.pi-date{color:var(--pi-secondary);white-space:nowrap;font-variant-numeric:tabular-nums}.pi-row-action{width:34px;min-height:32px;padding:0}.pi-badge{white-space:nowrap;border-radius:999px;align-items:center;min-height:24px;padding:1px 8px;font-size:12px;font-weight:620;display:inline-flex}.pi-badge--success{color:var(--pi-success);background:var(--pi-success-bg)}.pi-badge--danger{color:var(--pi-danger);background:var(--pi-danger-bg)}.pi-badge--warning{color:var(--pi-warning);background:var(--pi-warning-bg)}.pi-badge--neutral{color:var(--pi-secondary);background:var(--pi-muted)}.pi-state{min-height:330px;color:var(--pi-secondary);text-align:center;flex-direction:column;justify-content:center;align-items:center;gap:9px;padding:48px 24px;display:flex}.pi-state strong{color:var(--pi-text);font-size:14px}.pi-state p{max-width:520px;margin:0 0 5px}.pi-state--error>svg{color:var(--pi-danger)}.pi-state--empty>svg{color:var(--pi-tertiary)}.pi-spinner{border:2px solid var(--pi-divider-strong);border-top-color:var(--pi-action);border-radius:50%;width:23px;height:23px;animation:.75s linear infinite pi-spin}@keyframes pi-spin{to{transform:rotate(360deg)}}.pi-pagination{border-top:1px solid var(--pi-divider);min-height:58px;color:var(--pi-secondary);justify-content:space-between;align-items:center;padding:10px 12px;font-size:12px;display:flex}.pi-pagination>div{align-items:center;gap:10px;display:flex}.pi-notice{color:var(--pi-success);background:var(--pi-success-bg);border:1px solid #cde9dc;border-radius:7px;grid-template-columns:auto 1fr auto;align-items:center;gap:8px;margin-bottom:12px;padding:9px 12px;display:grid}.pi-notice button{color:inherit;cursor:pointer;background:0 0;border:0;font-size:20px}.pi-overlay{z-index:1000;background:#14181f6b;animation:.15s ease-out pi-fade-in;position:fixed;top:0;right:0;bottom:0;left:0}.pi-dialog,.pi-alert-dialog{z-index:1001;border:1px solid var(--pi-divider);background:var(--pi-surface);border-radius:10px;outline:0;width:min(100vw - 32px,620px);max-height:min(820px,100vh - 40px);padding:22px;animation:.16s ease-out pi-dialog-in;position:fixed;top:50%;left:50%;overflow:auto;transform:translate(-50%,-50%);box-shadow:0 22px 70px #141b263d}.pi-alert-dialog{width:min(100vw - 32px,500px)}.pi-drawer{z-index:1001;border-left:1px solid var(--pi-divider);background:var(--pi-surface);outline:0;flex-direction:column;width:min(460px,100vw - 24px);height:100vh;animation:.18s ease-out pi-drawer-in;display:flex;position:fixed;top:0;right:0;box-shadow:-14px 0 44px #141b2626}.pi-dialog-heading{justify-content:space-between;align-items:flex-start;gap:16px;padding:0 0 16px;display:flex}.pi-drawer>.pi-dialog-heading{border-bottom:1px solid var(--pi-divider);padding:20px}.pi-dialog-title{color:var(--pi-text);margin:0;font-size:17px;font-weight:650;line-height:24px}.pi-dialog-description{color:var(--pi-secondary);margin:4px 0 0;font-size:13px;line-height:20px}.pi-icon-button{width:34px;height:34px;color:var(--pi-secondary);cursor:pointer;background:0 0;border:0;border-radius:6px;flex:none;justify-content:center;align-items:center;display:inline-flex}.pi-icon-button:hover{background:var(--pi-muted)}.pi-form{gap:16px;display:grid}.pi-field{gap:6px;display:grid}.pi-label{font-size:13px;font-weight:600}.pi-field-help,.pi-field-error{margin:0;font-size:12px;line-height:18px}.pi-field-help{color:var(--pi-secondary)}.pi-field-error{color:var(--pi-danger)}.pi-dialog-actions,.pi-drawer-actions{justify-content:flex-end;align-items:center;gap:9px;display:flex}.pi-dialog-actions{padding-top:4px}.pi-inline-error{color:var(--pi-danger);background:var(--pi-danger-bg);border:1px solid #f0cfcc;border-radius:7px;align-items:flex-start;gap:8px;padding:10px 11px;font-size:12px;display:flex}.pi-inline-error svg{flex:none;margin-top:1px}.pi-drawer-body{gap:0;padding:20px;display:grid;overflow:auto}.pi-drawer-body>.pi-badge{justify-self:start;margin-bottom:16px}.pi-definition{border-bottom:1px solid #edf0f3;grid-template-columns:138px minmax(0,1fr);gap:12px;padding:10px 0;display:grid}.pi-definition-label{color:var(--pi-secondary);font-size:12px}.pi-definition>span:last-child{overflow-wrap:anywhere;text-align:right}.pi-permissions{padding-top:20px}.pi-permissions h3{margin:0 0 9px;font-size:14px}.pi-permission{border:1px solid var(--pi-divider);background:var(--pi-muted);border-radius:7px;grid-template-columns:74px minmax(0,1fr);gap:4px 10px;margin-bottom:8px;padding:10px;font-size:12px;display:grid}.pi-permission span{color:var(--pi-secondary)}.pi-permission code{overflow-wrap:anywhere}.pi-drawer-actions{border-top:1px solid var(--pi-divider);margin-top:auto;padding:14px 20px}.pi-impact-key{background:var(--pi-danger-bg);overflow-wrap:anywhere;border:1px solid #f0cfcc;border-radius:7px;grid-template-columns:minmax(0,auto) auto minmax(0,1fr);gap:4px;margin:16px 0;padding:11px;display:grid}.pi-impact-key small{color:var(--pi-secondary);grid-column:1/-1}.pi-mobile-list{display:none}.pi-mobile-card{border:0;border-bottom:1px solid var(--pi-divider);width:100%;color:var(--pi-text);background:var(--pi-surface);text-align:left;padding:14px}.pi-mobile-card>span{justify-content:space-between;align-items:center;gap:12px;display:flex}.pi-mobile-card strong,.pi-mobile-card small{margin-top:5px;display:block}.pi-mobile-card small{color:var(--pi-secondary)}.pi-sr-only{clip:rect(0,0,0,0);white-space:nowrap;border:0;width:1px;height:1px;margin:-1px;padding:0;position:absolute;overflow:hidden}@keyframes pi-fade-in{0%{opacity:0}}@keyframes pi-dialog-in{0%{opacity:0;transform:translate(-50%,calc(8px - 50%))}}@keyframes pi-drawer-in{0%{opacity:0;transform:translate(18px)}}@media(max-width:1100px){.pi-toolbar{flex-wrap:wrap}.pi-search{max-width:none}.pi-current-page{order:4;margin-left:0;margin-right:auto}}@media(max-width:899px){.pi-page{padding:18px}.pi-page-header{align-items:stretch}.pi-page-header .pi-button{min-height:44px}.pi-authority{grid-template-columns:auto 1fr}.pi-read-only{grid-column:2;justify-self:start}.pi-toolbar{align-items:stretch}.pi-search{flex-basis:100%;height:44px}.pi-filter{flex:1}.pi-filter .pi-select{width:100%;height:44px}.pi-columns summary,.pi-toolbar>.pi-button{height:44px}.pi-current-page{flex-basis:100%}.pi-table{display:none}.pi-mobile-list{display:block}.pi-table-region,.pi-state{min-height:280px}.pi-pagination{flex-direction:column;align-items:flex-start;gap:9px}.pi-pagination>div{justify-content:space-between;width:100%}.pi-pagination .pi-button{min-height:44px}.pi-drawer{width:100vw;max-width:none}}@media(max-width:620px){.pi-page{padding:14px}.pi-page-header{flex-direction:column}.pi-page-header .pi-button{width:100%}.pi-authority{align-items:start}.pi-dialog,.pi-alert-dialog{border-radius:12px 12px 0 0;width:100vw;max-height:calc(100vh - 16px);animation:.18s ease-out pi-sheet-in;top:auto;bottom:0;left:0;transform:none}.pi-definition{grid-template-columns:1fr;gap:3px}.pi-definition>span:last-child{text-align:left}.pi-drawer-actions{flex-direction:column}.pi-drawer-actions .pi-button{width:100%;min-height:44px}}@keyframes pi-sheet-in{0%{opacity:0;transform:translateY(18px)}}@media(prefers-reduced-motion:reduce){.pi-overlay,.pi-dialog,.pi-alert-dialog,.pi-drawer,.pi-spinner{animation:none}.pi-button,.pi-input,.pi-select,.pi-textarea{transition:none}}";
var C = yf();
const Km = /* @__PURE__ */ y1(C), kl = /* @__PURE__ */ h1({
  __proto__: null,
  default: Km
}, [C]);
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
function _l(a, o) {
  return typeof a == "function" ? a(o) : a;
}
function Vt(a, o) {
  return (c) => {
    o.setState((r) => ({
      ...r,
      [a]: _l(c, r[a])
    }));
  };
}
function Yo(a) {
  return a instanceof Function;
}
function A1(a) {
  return Array.isArray(a) && a.every((o) => typeof o == "number");
}
function D1(a, o) {
  const c = [], r = (s) => {
    s.forEach((d) => {
      c.push(d);
      const p = o(d);
      p != null && p.length && r(p);
    });
  };
  return r(a), c;
}
function oe(a, o, c) {
  let r = [], s;
  return (d) => {
    let p;
    c.key && c.debug && (p = Date.now());
    const v = a(d);
    if (!(v.length !== r.length || v.some((b, m) => r[m] !== b)))
      return s;
    r = v;
    let S;
    if (c.key && c.debug && (S = Date.now()), s = o(...v), c == null || c.onChange == null || c.onChange(s), c.key && c.debug && c != null && c.debug()) {
      const b = Math.round((Date.now() - p) * 100) / 100, m = Math.round((Date.now() - S) * 100) / 100, _ = m / 16, D = (j, H) => {
        for (j = String(j); j.length < H; )
          j = " " + j;
        return j;
      };
      console.info(`%c⏱ ${D(m, 5)} /${D(b, 5)} ms`, `
            font-size: .6rem;
            font-weight: bold;
            color: hsl(${Math.max(0, Math.min(120 - 120 * _, 120))}deg 100% 31%);`, c == null ? void 0 : c.key);
    }
    return s;
  };
}
function re(a, o, c, r) {
  return {
    debug: () => {
      var s;
      return (s = a == null ? void 0 : a.debugAll) != null ? s : a[o];
    },
    key: !1,
    onChange: r
  };
}
function z1(a, o, c, r) {
  const s = () => {
    var p;
    return (p = d.getValue()) != null ? p : a.options.renderFallbackValue;
  }, d = {
    id: `${o.id}_${c.id}`,
    row: o,
    column: c,
    getValue: () => o.getValue(r),
    renderValue: s,
    getContext: oe(() => [a, c, o, d], (p, v, h, S) => ({
      table: p,
      column: v,
      row: h,
      cell: S,
      getValue: S.getValue,
      renderValue: S.renderValue
    }), re(a.options, "debugCells"))
  };
  return a._features.forEach((p) => {
    p.createCell == null || p.createCell(d, c, o, a);
  }, {}), d;
}
function M1(a, o, c, r) {
  var s, d;
  const v = {
    ...a._getDefaultColumnDef(),
    ...o
  }, h = v.accessorKey;
  let S = (s = (d = v.id) != null ? d : h ? typeof String.prototype.replaceAll == "function" ? h.replaceAll(".", "_") : h.replace(/\./g, "_") : void 0) != null ? s : typeof v.header == "string" ? v.header : void 0, b;
  if (v.accessorFn ? b = v.accessorFn : h && (h.includes(".") ? b = (_) => {
    let D = _;
    for (const H of h.split(".")) {
      var j;
      D = (j = D) == null ? void 0 : j[H];
    }
    return D;
  } : b = (_) => _[v.accessorKey]), !S)
    throw new Error();
  let m = {
    id: `${String(S)}`,
    accessorFn: b,
    parent: r,
    depth: c,
    columnDef: v,
    columns: [],
    getFlatColumns: oe(() => [!0], () => {
      var _;
      return [m, ...(_ = m.columns) == null ? void 0 : _.flatMap((D) => D.getFlatColumns())];
    }, re(a.options, "debugColumns")),
    getLeafColumns: oe(() => [a._getOrderColumnsFn()], (_) => {
      var D;
      if ((D = m.columns) != null && D.length) {
        let j = m.columns.flatMap((H) => H.getLeafColumns());
        return _(j);
      }
      return [m];
    }, re(a.options, "debugColumns"))
  };
  for (const _ of a._features)
    _.createColumn == null || _.createColumn(m, a);
  return m;
}
const ft = "debugHeaders";
function ym(a, o, c) {
  var r;
  let d = {
    id: (r = c.id) != null ? r : o.id,
    column: o,
    index: c.index,
    isPlaceholder: !!c.isPlaceholder,
    placeholderId: c.placeholderId,
    depth: c.depth,
    subHeaders: [],
    colSpan: 0,
    rowSpan: 0,
    headerGroup: null,
    getLeafHeaders: () => {
      const p = [], v = (h) => {
        h.subHeaders && h.subHeaders.length && h.subHeaders.map(v), p.push(h);
      };
      return v(d), p;
    },
    getContext: () => ({
      table: a,
      header: d,
      column: o
    })
  };
  return a._features.forEach((p) => {
    p.createHeader == null || p.createHeader(d, a);
  }), d;
}
const N1 = {
  createTable: (a) => {
    a.getHeaderGroups = oe(() => [a.getAllColumns(), a.getVisibleLeafColumns(), a.getState().columnPinning.left, a.getState().columnPinning.right], (o, c, r, s) => {
      var d, p;
      const v = (d = r == null ? void 0 : r.map((m) => c.find((_) => _.id === m)).filter(Boolean)) != null ? d : [], h = (p = s == null ? void 0 : s.map((m) => c.find((_) => _.id === m)).filter(Boolean)) != null ? p : [], S = c.filter((m) => !(r != null && r.includes(m.id)) && !(s != null && s.includes(m.id)));
      return Ao(o, [...v, ...S, ...h], a);
    }, re(a.options, ft)), a.getCenterHeaderGroups = oe(() => [a.getAllColumns(), a.getVisibleLeafColumns(), a.getState().columnPinning.left, a.getState().columnPinning.right], (o, c, r, s) => (c = c.filter((d) => !(r != null && r.includes(d.id)) && !(s != null && s.includes(d.id))), Ao(o, c, a, "center")), re(a.options, ft)), a.getLeftHeaderGroups = oe(() => [a.getAllColumns(), a.getVisibleLeafColumns(), a.getState().columnPinning.left], (o, c, r) => {
      var s;
      const d = (s = r == null ? void 0 : r.map((p) => c.find((v) => v.id === p)).filter(Boolean)) != null ? s : [];
      return Ao(o, d, a, "left");
    }, re(a.options, ft)), a.getRightHeaderGroups = oe(() => [a.getAllColumns(), a.getVisibleLeafColumns(), a.getState().columnPinning.right], (o, c, r) => {
      var s;
      const d = (s = r == null ? void 0 : r.map((p) => c.find((v) => v.id === p)).filter(Boolean)) != null ? s : [];
      return Ao(o, d, a, "right");
    }, re(a.options, ft)), a.getFooterGroups = oe(() => [a.getHeaderGroups()], (o) => [...o].reverse(), re(a.options, ft)), a.getLeftFooterGroups = oe(() => [a.getLeftHeaderGroups()], (o) => [...o].reverse(), re(a.options, ft)), a.getCenterFooterGroups = oe(() => [a.getCenterHeaderGroups()], (o) => [...o].reverse(), re(a.options, ft)), a.getRightFooterGroups = oe(() => [a.getRightHeaderGroups()], (o) => [...o].reverse(), re(a.options, ft)), a.getFlatHeaders = oe(() => [a.getHeaderGroups()], (o) => o.map((c) => c.headers).flat(), re(a.options, ft)), a.getLeftFlatHeaders = oe(() => [a.getLeftHeaderGroups()], (o) => o.map((c) => c.headers).flat(), re(a.options, ft)), a.getCenterFlatHeaders = oe(() => [a.getCenterHeaderGroups()], (o) => o.map((c) => c.headers).flat(), re(a.options, ft)), a.getRightFlatHeaders = oe(() => [a.getRightHeaderGroups()], (o) => o.map((c) => c.headers).flat(), re(a.options, ft)), a.getCenterLeafHeaders = oe(() => [a.getCenterFlatHeaders()], (o) => o.filter((c) => {
      var r;
      return !((r = c.subHeaders) != null && r.length);
    }), re(a.options, ft)), a.getLeftLeafHeaders = oe(() => [a.getLeftFlatHeaders()], (o) => o.filter((c) => {
      var r;
      return !((r = c.subHeaders) != null && r.length);
    }), re(a.options, ft)), a.getRightLeafHeaders = oe(() => [a.getRightFlatHeaders()], (o) => o.filter((c) => {
      var r;
      return !((r = c.subHeaders) != null && r.length);
    }), re(a.options, ft)), a.getLeafHeaders = oe(() => [a.getLeftHeaderGroups(), a.getCenterHeaderGroups(), a.getRightHeaderGroups()], (o, c, r) => {
      var s, d, p, v, h, S;
      return [...(s = (d = o[0]) == null ? void 0 : d.headers) != null ? s : [], ...(p = (v = c[0]) == null ? void 0 : v.headers) != null ? p : [], ...(h = (S = r[0]) == null ? void 0 : S.headers) != null ? h : []].map((b) => b.getLeafHeaders()).flat();
    }, re(a.options, ft));
  }
};
function Ao(a, o, c, r) {
  var s, d;
  let p = 0;
  const v = function(_, D) {
    D === void 0 && (D = 1), p = Math.max(p, D), _.filter((j) => j.getIsVisible()).forEach((j) => {
      var H;
      (H = j.columns) != null && H.length && v(j.columns, D + 1);
    }, 0);
  };
  v(a);
  let h = [];
  const S = (_, D) => {
    const j = {
      depth: D,
      id: [r, `${D}`].filter(Boolean).join("_"),
      headers: []
    }, H = [];
    _.forEach((U) => {
      const B = [...H].reverse()[0], Z = U.column.depth === j.depth;
      let K, P = !1;
      if (Z && U.column.parent ? K = U.column.parent : (K = U.column, P = !0), B && (B == null ? void 0 : B.column) === K)
        B.subHeaders.push(U);
      else {
        const N = ym(c, K, {
          id: [r, D, K.id, U == null ? void 0 : U.id].filter(Boolean).join("_"),
          isPlaceholder: P,
          placeholderId: P ? `${H.filter((Y) => Y.column === K).length}` : void 0,
          depth: D,
          index: H.length
        });
        N.subHeaders.push(U), H.push(N);
      }
      j.headers.push(U), U.headerGroup = j;
    }), h.push(j), D > 0 && S(H, D - 1);
  }, b = o.map((_, D) => ym(c, _, {
    depth: p,
    index: D
  }));
  S(b, p - 1), h.reverse();
  const m = (_) => _.filter((j) => j.column.getIsVisible()).map((j) => {
    let H = 0, U = 0, B = [0];
    j.subHeaders && j.subHeaders.length ? (B = [], m(j.subHeaders).forEach((K) => {
      let {
        colSpan: P,
        rowSpan: N
      } = K;
      H += P, B.push(N);
    })) : H = 1;
    const Z = Math.min(...B);
    return U = U + Z, j.colSpan = H, j.rowSpan = U, {
      colSpan: H,
      rowSpan: U
    };
  });
  return m((s = (d = h[0]) == null ? void 0 : d.headers) != null ? s : []), h;
}
const j1 = (a, o, c, r, s, d, p) => {
  let v = {
    id: o,
    index: r,
    original: c,
    depth: s,
    parentId: p,
    _valuesCache: {},
    _uniqueValuesCache: {},
    getValue: (h) => {
      if (v._valuesCache.hasOwnProperty(h))
        return v._valuesCache[h];
      const S = a.getColumn(h);
      if (S != null && S.accessorFn)
        return v._valuesCache[h] = S.accessorFn(v.original, r), v._valuesCache[h];
    },
    getUniqueValues: (h) => {
      if (v._uniqueValuesCache.hasOwnProperty(h))
        return v._uniqueValuesCache[h];
      const S = a.getColumn(h);
      if (S != null && S.accessorFn)
        return S.columnDef.getUniqueValues ? (v._uniqueValuesCache[h] = S.columnDef.getUniqueValues(v.original, r), v._uniqueValuesCache[h]) : (v._uniqueValuesCache[h] = [v.getValue(h)], v._uniqueValuesCache[h]);
    },
    renderValue: (h) => {
      var S;
      return (S = v.getValue(h)) != null ? S : a.options.renderFallbackValue;
    },
    subRows: [],
    getLeafRows: () => D1(v.subRows, (h) => h.subRows),
    getParentRow: () => v.parentId ? a.getRow(v.parentId, !0) : void 0,
    getParentRows: () => {
      let h = [], S = v;
      for (; ; ) {
        const b = S.getParentRow();
        if (!b) break;
        h.push(b), S = b;
      }
      return h.reverse();
    },
    getAllCells: oe(() => [a.getAllLeafColumns()], (h) => h.map((S) => z1(a, v, S, S.id)), re(a.options, "debugRows")),
    _getAllCellsByColumnId: oe(() => [v.getAllCells()], (h) => h.reduce((S, b) => (S[b.column.id] = b, S), {}), re(a.options, "debugRows"))
  };
  for (let h = 0; h < a._features.length; h++) {
    const S = a._features[h];
    S == null || S.createRow == null || S.createRow(v, a);
  }
  return v;
}, H1 = {
  createColumn: (a, o) => {
    a._getFacetedRowModel = o.options.getFacetedRowModel && o.options.getFacetedRowModel(o, a.id), a.getFacetedRowModel = () => a._getFacetedRowModel ? a._getFacetedRowModel() : o.getPreFilteredRowModel(), a._getFacetedUniqueValues = o.options.getFacetedUniqueValues && o.options.getFacetedUniqueValues(o, a.id), a.getFacetedUniqueValues = () => a._getFacetedUniqueValues ? a._getFacetedUniqueValues() : /* @__PURE__ */ new Map(), a._getFacetedMinMaxValues = o.options.getFacetedMinMaxValues && o.options.getFacetedMinMaxValues(o, a.id), a.getFacetedMinMaxValues = () => {
      if (a._getFacetedMinMaxValues)
        return a._getFacetedMinMaxValues();
    };
  }
}, Xm = (a, o, c) => {
  var r, s;
  const d = c == null || (r = c.toString()) == null ? void 0 : r.toLowerCase();
  return !!(!((s = a.getValue(o)) == null || (s = s.toString()) == null || (s = s.toLowerCase()) == null) && s.includes(d));
};
Xm.autoRemove = (a) => an(a);
const Qm = (a, o, c) => {
  var r;
  return !!(!((r = a.getValue(o)) == null || (r = r.toString()) == null) && r.includes(c));
};
Qm.autoRemove = (a) => an(a);
const Zm = (a, o, c) => {
  var r;
  return ((r = a.getValue(o)) == null || (r = r.toString()) == null ? void 0 : r.toLowerCase()) === (c == null ? void 0 : c.toLowerCase());
};
Zm.autoRemove = (a) => an(a);
const Fm = (a, o, c) => {
  var r;
  return (r = a.getValue(o)) == null ? void 0 : r.includes(c);
};
Fm.autoRemove = (a) => an(a);
const $m = (a, o, c) => !c.some((r) => {
  var s;
  return !((s = a.getValue(o)) != null && s.includes(r));
});
$m.autoRemove = (a) => an(a) || !(a != null && a.length);
const Im = (a, o, c) => c.some((r) => {
  var s;
  return (s = a.getValue(o)) == null ? void 0 : s.includes(r);
});
Im.autoRemove = (a) => an(a) || !(a != null && a.length);
const km = (a, o, c) => a.getValue(o) === c;
km.autoRemove = (a) => an(a);
const Jm = (a, o, c) => a.getValue(o) == c;
Jm.autoRemove = (a) => an(a);
const Sf = (a, o, c) => {
  let [r, s] = c;
  const d = a.getValue(o);
  return d >= r && d <= s;
};
Sf.resolveFilterValue = (a) => {
  let [o, c] = a, r = typeof o != "number" ? parseFloat(o) : o, s = typeof c != "number" ? parseFloat(c) : c, d = o === null || Number.isNaN(r) ? -1 / 0 : r, p = c === null || Number.isNaN(s) ? 1 / 0 : s;
  if (d > p) {
    const v = d;
    d = p, p = v;
  }
  return [d, p];
};
Sf.autoRemove = (a) => an(a) || an(a[0]) && an(a[1]);
const Gn = {
  includesString: Xm,
  includesStringSensitive: Qm,
  equalsString: Zm,
  arrIncludes: Fm,
  arrIncludesAll: $m,
  arrIncludesSome: Im,
  equals: km,
  weakEquals: Jm,
  inNumberRange: Sf
};
function an(a) {
  return a == null || a === "";
}
const U1 = {
  getDefaultColumnDef: () => ({
    filterFn: "auto"
  }),
  getInitialState: (a) => ({
    columnFilters: [],
    ...a
  }),
  getDefaultOptions: (a) => ({
    onColumnFiltersChange: Vt("columnFilters", a),
    filterFromLeafRows: !1,
    maxLeafRowFilterDepth: 100
  }),
  createColumn: (a, o) => {
    a.getAutoFilterFn = () => {
      const c = o.getCoreRowModel().flatRows[0], r = c == null ? void 0 : c.getValue(a.id);
      return typeof r == "string" ? Gn.includesString : typeof r == "number" ? Gn.inNumberRange : typeof r == "boolean" || r !== null && typeof r == "object" ? Gn.equals : Array.isArray(r) ? Gn.arrIncludes : Gn.weakEquals;
    }, a.getFilterFn = () => {
      var c, r;
      return Yo(a.columnDef.filterFn) ? a.columnDef.filterFn : a.columnDef.filterFn === "auto" ? a.getAutoFilterFn() : (
        // @ts-ignore
        (c = (r = o.options.filterFns) == null ? void 0 : r[a.columnDef.filterFn]) != null ? c : Gn[a.columnDef.filterFn]
      );
    }, a.getCanFilter = () => {
      var c, r, s;
      return ((c = a.columnDef.enableColumnFilter) != null ? c : !0) && ((r = o.options.enableColumnFilters) != null ? r : !0) && ((s = o.options.enableFilters) != null ? s : !0) && !!a.accessorFn;
    }, a.getIsFiltered = () => a.getFilterIndex() > -1, a.getFilterValue = () => {
      var c;
      return (c = o.getState().columnFilters) == null || (c = c.find((r) => r.id === a.id)) == null ? void 0 : c.value;
    }, a.getFilterIndex = () => {
      var c, r;
      return (c = (r = o.getState().columnFilters) == null ? void 0 : r.findIndex((s) => s.id === a.id)) != null ? c : -1;
    }, a.setFilterValue = (c) => {
      o.setColumnFilters((r) => {
        const s = a.getFilterFn(), d = r == null ? void 0 : r.find((b) => b.id === a.id), p = _l(c, d ? d.value : void 0);
        if (Sm(s, p, a)) {
          var v;
          return (v = r == null ? void 0 : r.filter((b) => b.id !== a.id)) != null ? v : [];
        }
        const h = {
          id: a.id,
          value: p
        };
        if (d) {
          var S;
          return (S = r == null ? void 0 : r.map((b) => b.id === a.id ? h : b)) != null ? S : [];
        }
        return r != null && r.length ? [...r, h] : [h];
      });
    };
  },
  createRow: (a, o) => {
    a.columnFilters = {}, a.columnFiltersMeta = {};
  },
  createTable: (a) => {
    a.setColumnFilters = (o) => {
      const c = a.getAllLeafColumns(), r = (s) => {
        var d;
        return (d = _l(o, s)) == null ? void 0 : d.filter((p) => {
          const v = c.find((h) => h.id === p.id);
          if (v) {
            const h = v.getFilterFn();
            if (Sm(h, p.value, v))
              return !1;
          }
          return !0;
        });
      };
      a.options.onColumnFiltersChange == null || a.options.onColumnFiltersChange(r);
    }, a.resetColumnFilters = (o) => {
      var c, r;
      a.setColumnFilters(o ? [] : (c = (r = a.initialState) == null ? void 0 : r.columnFilters) != null ? c : []);
    }, a.getPreFilteredRowModel = () => a.getCoreRowModel(), a.getFilteredRowModel = () => (!a._getFilteredRowModel && a.options.getFilteredRowModel && (a._getFilteredRowModel = a.options.getFilteredRowModel(a)), a.options.manualFiltering || !a._getFilteredRowModel ? a.getPreFilteredRowModel() : a._getFilteredRowModel());
  }
};
function Sm(a, o, c) {
  return (a && a.autoRemove ? a.autoRemove(o, c) : !1) || typeof o > "u" || typeof o == "string" && !o;
}
const V1 = (a, o, c) => c.reduce((r, s) => {
  const d = s.getValue(a);
  return r + (typeof d == "number" ? d : 0);
}, 0), L1 = (a, o, c) => {
  let r;
  return c.forEach((s) => {
    const d = s.getValue(a);
    d != null && (r > d || r === void 0 && d >= d) && (r = d);
  }), r;
}, B1 = (a, o, c) => {
  let r;
  return c.forEach((s) => {
    const d = s.getValue(a);
    d != null && (r < d || r === void 0 && d >= d) && (r = d);
  }), r;
}, G1 = (a, o, c) => {
  let r, s;
  return c.forEach((d) => {
    const p = d.getValue(a);
    p != null && (r === void 0 ? p >= p && (r = s = p) : (r > p && (r = p), s < p && (s = p)));
  }), [r, s];
}, q1 = (a, o) => {
  let c = 0, r = 0;
  if (o.forEach((s) => {
    let d = s.getValue(a);
    d != null && (d = +d) >= d && (++c, r += d);
  }), c) return r / c;
}, Y1 = (a, o) => {
  if (!o.length)
    return;
  const c = o.map((d) => d.getValue(a));
  if (!A1(c))
    return;
  if (c.length === 1)
    return c[0];
  const r = Math.floor(c.length / 2), s = c.sort((d, p) => d - p);
  return c.length % 2 !== 0 ? s[r] : (s[r - 1] + s[r]) / 2;
}, K1 = (a, o) => Array.from(new Set(o.map((c) => c.getValue(a))).values()), X1 = (a, o) => new Set(o.map((c) => c.getValue(a))).size, Q1 = (a, o) => o.length, Ms = {
  sum: V1,
  min: L1,
  max: B1,
  extent: G1,
  mean: q1,
  median: Y1,
  unique: K1,
  uniqueCount: X1,
  count: Q1
}, Z1 = {
  getDefaultColumnDef: () => ({
    aggregatedCell: (a) => {
      var o, c;
      return (o = (c = a.getValue()) == null || c.toString == null ? void 0 : c.toString()) != null ? o : null;
    },
    aggregationFn: "auto"
  }),
  getInitialState: (a) => ({
    grouping: [],
    ...a
  }),
  getDefaultOptions: (a) => ({
    onGroupingChange: Vt("grouping", a),
    groupedColumnMode: "reorder"
  }),
  createColumn: (a, o) => {
    a.toggleGrouping = () => {
      o.setGrouping((c) => c != null && c.includes(a.id) ? c.filter((r) => r !== a.id) : [...c ?? [], a.id]);
    }, a.getCanGroup = () => {
      var c, r;
      return ((c = a.columnDef.enableGrouping) != null ? c : !0) && ((r = o.options.enableGrouping) != null ? r : !0) && (!!a.accessorFn || !!a.columnDef.getGroupingValue);
    }, a.getIsGrouped = () => {
      var c;
      return (c = o.getState().grouping) == null ? void 0 : c.includes(a.id);
    }, a.getGroupedIndex = () => {
      var c;
      return (c = o.getState().grouping) == null ? void 0 : c.indexOf(a.id);
    }, a.getToggleGroupingHandler = () => {
      const c = a.getCanGroup();
      return () => {
        c && a.toggleGrouping();
      };
    }, a.getAutoAggregationFn = () => {
      const c = o.getCoreRowModel().flatRows[0], r = c == null ? void 0 : c.getValue(a.id);
      if (typeof r == "number")
        return Ms.sum;
      if (Object.prototype.toString.call(r) === "[object Date]")
        return Ms.extent;
    }, a.getAggregationFn = () => {
      var c, r;
      if (!a)
        throw new Error();
      return Yo(a.columnDef.aggregationFn) ? a.columnDef.aggregationFn : a.columnDef.aggregationFn === "auto" ? a.getAutoAggregationFn() : (c = (r = o.options.aggregationFns) == null ? void 0 : r[a.columnDef.aggregationFn]) != null ? c : Ms[a.columnDef.aggregationFn];
    };
  },
  createTable: (a) => {
    a.setGrouping = (o) => a.options.onGroupingChange == null ? void 0 : a.options.onGroupingChange(o), a.resetGrouping = (o) => {
      var c, r;
      a.setGrouping(o ? [] : (c = (r = a.initialState) == null ? void 0 : r.grouping) != null ? c : []);
    }, a.getPreGroupedRowModel = () => a.getFilteredRowModel(), a.getGroupedRowModel = () => (!a._getGroupedRowModel && a.options.getGroupedRowModel && (a._getGroupedRowModel = a.options.getGroupedRowModel(a)), a.options.manualGrouping || !a._getGroupedRowModel ? a.getPreGroupedRowModel() : a._getGroupedRowModel());
  },
  createRow: (a, o) => {
    a.getIsGrouped = () => !!a.groupingColumnId, a.getGroupingValue = (c) => {
      if (a._groupingValuesCache.hasOwnProperty(c))
        return a._groupingValuesCache[c];
      const r = o.getColumn(c);
      return r != null && r.columnDef.getGroupingValue ? (a._groupingValuesCache[c] = r.columnDef.getGroupingValue(a.original), a._groupingValuesCache[c]) : a.getValue(c);
    }, a._groupingValuesCache = {};
  },
  createCell: (a, o, c, r) => {
    a.getIsGrouped = () => o.getIsGrouped() && o.id === c.groupingColumnId, a.getIsPlaceholder = () => !a.getIsGrouped() && o.getIsGrouped(), a.getIsAggregated = () => {
      var s;
      return !a.getIsGrouped() && !a.getIsPlaceholder() && !!((s = c.subRows) != null && s.length);
    };
  }
};
function F1(a, o, c) {
  if (!(o != null && o.length) || !c)
    return a;
  const r = a.filter((d) => !o.includes(d.id));
  return c === "remove" ? r : [...o.map((d) => a.find((p) => p.id === d)).filter(Boolean), ...r];
}
const $1 = {
  getInitialState: (a) => ({
    columnOrder: [],
    ...a
  }),
  getDefaultOptions: (a) => ({
    onColumnOrderChange: Vt("columnOrder", a)
  }),
  createColumn: (a, o) => {
    a.getIndex = oe((c) => [Fi(o, c)], (c) => c.findIndex((r) => r.id === a.id), re(o.options, "debugColumns")), a.getIsFirstColumn = (c) => {
      var r;
      return ((r = Fi(o, c)[0]) == null ? void 0 : r.id) === a.id;
    }, a.getIsLastColumn = (c) => {
      var r;
      const s = Fi(o, c);
      return ((r = s[s.length - 1]) == null ? void 0 : r.id) === a.id;
    };
  },
  createTable: (a) => {
    a.setColumnOrder = (o) => a.options.onColumnOrderChange == null ? void 0 : a.options.onColumnOrderChange(o), a.resetColumnOrder = (o) => {
      var c;
      a.setColumnOrder(o ? [] : (c = a.initialState.columnOrder) != null ? c : []);
    }, a._getOrderColumnsFn = oe(() => [a.getState().columnOrder, a.getState().grouping, a.options.groupedColumnMode], (o, c, r) => (s) => {
      let d = [];
      if (!(o != null && o.length))
        d = s;
      else {
        const p = [...o], v = [...s];
        for (; v.length && p.length; ) {
          const h = p.shift(), S = v.findIndex((b) => b.id === h);
          S > -1 && d.push(v.splice(S, 1)[0]);
        }
        d = [...d, ...v];
      }
      return F1(d, c, r);
    }, re(a.options, "debugTable"));
  }
}, Ns = () => ({
  left: [],
  right: []
}), I1 = {
  getInitialState: (a) => ({
    columnPinning: Ns(),
    ...a
  }),
  getDefaultOptions: (a) => ({
    onColumnPinningChange: Vt("columnPinning", a)
  }),
  createColumn: (a, o) => {
    a.pin = (c) => {
      const r = a.getLeafColumns().map((s) => s.id).filter(Boolean);
      o.setColumnPinning((s) => {
        var d, p;
        if (c === "right") {
          var v, h;
          return {
            left: ((v = s == null ? void 0 : s.left) != null ? v : []).filter((m) => !(r != null && r.includes(m))),
            right: [...((h = s == null ? void 0 : s.right) != null ? h : []).filter((m) => !(r != null && r.includes(m))), ...r]
          };
        }
        if (c === "left") {
          var S, b;
          return {
            left: [...((S = s == null ? void 0 : s.left) != null ? S : []).filter((m) => !(r != null && r.includes(m))), ...r],
            right: ((b = s == null ? void 0 : s.right) != null ? b : []).filter((m) => !(r != null && r.includes(m)))
          };
        }
        return {
          left: ((d = s == null ? void 0 : s.left) != null ? d : []).filter((m) => !(r != null && r.includes(m))),
          right: ((p = s == null ? void 0 : s.right) != null ? p : []).filter((m) => !(r != null && r.includes(m)))
        };
      });
    }, a.getCanPin = () => a.getLeafColumns().some((r) => {
      var s, d, p;
      return ((s = r.columnDef.enablePinning) != null ? s : !0) && ((d = (p = o.options.enableColumnPinning) != null ? p : o.options.enablePinning) != null ? d : !0);
    }), a.getIsPinned = () => {
      const c = a.getLeafColumns().map((v) => v.id), {
        left: r,
        right: s
      } = o.getState().columnPinning, d = c.some((v) => r == null ? void 0 : r.includes(v)), p = c.some((v) => s == null ? void 0 : s.includes(v));
      return d ? "left" : p ? "right" : !1;
    }, a.getPinnedIndex = () => {
      var c, r;
      const s = a.getIsPinned();
      return s ? (c = (r = o.getState().columnPinning) == null || (r = r[s]) == null ? void 0 : r.indexOf(a.id)) != null ? c : -1 : 0;
    };
  },
  createRow: (a, o) => {
    a.getCenterVisibleCells = oe(() => [a._getAllVisibleCells(), o.getState().columnPinning.left, o.getState().columnPinning.right], (c, r, s) => {
      const d = [...r ?? [], ...s ?? []];
      return c.filter((p) => !d.includes(p.column.id));
    }, re(o.options, "debugRows")), a.getLeftVisibleCells = oe(() => [a._getAllVisibleCells(), o.getState().columnPinning.left], (c, r) => (r ?? []).map((d) => c.find((p) => p.column.id === d)).filter(Boolean).map((d) => ({
      ...d,
      position: "left"
    })), re(o.options, "debugRows")), a.getRightVisibleCells = oe(() => [a._getAllVisibleCells(), o.getState().columnPinning.right], (c, r) => (r ?? []).map((d) => c.find((p) => p.column.id === d)).filter(Boolean).map((d) => ({
      ...d,
      position: "right"
    })), re(o.options, "debugRows"));
  },
  createTable: (a) => {
    a.setColumnPinning = (o) => a.options.onColumnPinningChange == null ? void 0 : a.options.onColumnPinningChange(o), a.resetColumnPinning = (o) => {
      var c, r;
      return a.setColumnPinning(o ? Ns() : (c = (r = a.initialState) == null ? void 0 : r.columnPinning) != null ? c : Ns());
    }, a.getIsSomeColumnsPinned = (o) => {
      var c;
      const r = a.getState().columnPinning;
      if (!o) {
        var s, d;
        return !!((s = r.left) != null && s.length || (d = r.right) != null && d.length);
      }
      return !!((c = r[o]) != null && c.length);
    }, a.getLeftLeafColumns = oe(() => [a.getAllLeafColumns(), a.getState().columnPinning.left], (o, c) => (c ?? []).map((r) => o.find((s) => s.id === r)).filter(Boolean), re(a.options, "debugColumns")), a.getRightLeafColumns = oe(() => [a.getAllLeafColumns(), a.getState().columnPinning.right], (o, c) => (c ?? []).map((r) => o.find((s) => s.id === r)).filter(Boolean), re(a.options, "debugColumns")), a.getCenterLeafColumns = oe(() => [a.getAllLeafColumns(), a.getState().columnPinning.left, a.getState().columnPinning.right], (o, c, r) => {
      const s = [...c ?? [], ...r ?? []];
      return o.filter((d) => !s.includes(d.id));
    }, re(a.options, "debugColumns"));
  }
};
function k1(a) {
  return a || (typeof document < "u" ? document : null);
}
const Do = {
  size: 150,
  minSize: 20,
  maxSize: Number.MAX_SAFE_INTEGER
}, js = () => ({
  startOffset: null,
  startSize: null,
  deltaOffset: null,
  deltaPercentage: null,
  isResizingColumn: !1,
  columnSizingStart: []
}), J1 = {
  getDefaultColumnDef: () => Do,
  getInitialState: (a) => ({
    columnSizing: {},
    columnSizingInfo: js(),
    ...a
  }),
  getDefaultOptions: (a) => ({
    columnResizeMode: "onEnd",
    columnResizeDirection: "ltr",
    onColumnSizingChange: Vt("columnSizing", a),
    onColumnSizingInfoChange: Vt("columnSizingInfo", a)
  }),
  createColumn: (a, o) => {
    a.getSize = () => {
      var c, r, s;
      const d = o.getState().columnSizing[a.id];
      return Math.min(Math.max((c = a.columnDef.minSize) != null ? c : Do.minSize, (r = d ?? a.columnDef.size) != null ? r : Do.size), (s = a.columnDef.maxSize) != null ? s : Do.maxSize);
    }, a.getStart = oe((c) => [c, Fi(o, c), o.getState().columnSizing], (c, r) => r.slice(0, a.getIndex(c)).reduce((s, d) => s + d.getSize(), 0), re(o.options, "debugColumns")), a.getAfter = oe((c) => [c, Fi(o, c), o.getState().columnSizing], (c, r) => r.slice(a.getIndex(c) + 1).reduce((s, d) => s + d.getSize(), 0), re(o.options, "debugColumns")), a.resetSize = () => {
      o.setColumnSizing((c) => {
        let {
          [a.id]: r,
          ...s
        } = c;
        return s;
      });
    }, a.getCanResize = () => {
      var c, r;
      return ((c = a.columnDef.enableResizing) != null ? c : !0) && ((r = o.options.enableColumnResizing) != null ? r : !0);
    }, a.getIsResizing = () => o.getState().columnSizingInfo.isResizingColumn === a.id;
  },
  createHeader: (a, o) => {
    a.getSize = () => {
      let c = 0;
      const r = (s) => {
        if (s.subHeaders.length)
          s.subHeaders.forEach(r);
        else {
          var d;
          c += (d = s.column.getSize()) != null ? d : 0;
        }
      };
      return r(a), c;
    }, a.getStart = () => {
      if (a.index > 0) {
        const c = a.headerGroup.headers[a.index - 1];
        return c.getStart() + c.getSize();
      }
      return 0;
    }, a.getResizeHandler = (c) => {
      const r = o.getColumn(a.column.id), s = r == null ? void 0 : r.getCanResize();
      return (d) => {
        if (!r || !s || (d.persist == null || d.persist(), Hs(d) && d.touches && d.touches.length > 1))
          return;
        const p = a.getSize(), v = a ? a.getLeafHeaders().map((B) => [B.column.id, B.column.getSize()]) : [[r.id, r.getSize()]], h = Hs(d) ? Math.round(d.touches[0].clientX) : d.clientX, S = {}, b = (B, Z) => {
          typeof Z == "number" && (o.setColumnSizingInfo((K) => {
            var P, N;
            const Y = o.options.columnResizeDirection === "rtl" ? -1 : 1, q = (Z - ((P = K == null ? void 0 : K.startOffset) != null ? P : 0)) * Y, F = Math.max(q / ((N = K == null ? void 0 : K.startSize) != null ? N : 0), -0.999999);
            return K.columnSizingStart.forEach((se) => {
              let [Ee, Ne] = se;
              S[Ee] = Math.round(Math.max(Ne + Ne * F, 0) * 100) / 100;
            }), {
              ...K,
              deltaOffset: q,
              deltaPercentage: F
            };
          }), (o.options.columnResizeMode === "onChange" || B === "end") && o.setColumnSizing((K) => ({
            ...K,
            ...S
          })));
        }, m = (B) => b("move", B), _ = (B) => {
          b("end", B), o.setColumnSizingInfo((Z) => ({
            ...Z,
            isResizingColumn: !1,
            startOffset: null,
            startSize: null,
            deltaOffset: null,
            deltaPercentage: null,
            columnSizingStart: []
          }));
        }, D = k1(c), j = {
          moveHandler: (B) => m(B.clientX),
          upHandler: (B) => {
            D == null || D.removeEventListener("mousemove", j.moveHandler), D == null || D.removeEventListener("mouseup", j.upHandler), _(B.clientX);
          }
        }, H = {
          moveHandler: (B) => (B.cancelable && (B.preventDefault(), B.stopPropagation()), m(B.touches[0].clientX), !1),
          upHandler: (B) => {
            var Z;
            D == null || D.removeEventListener("touchmove", H.moveHandler), D == null || D.removeEventListener("touchend", H.upHandler), B.cancelable && (B.preventDefault(), B.stopPropagation()), _((Z = B.touches[0]) == null ? void 0 : Z.clientX);
          }
        }, U = P1() ? {
          passive: !1
        } : !1;
        Hs(d) ? (D == null || D.addEventListener("touchmove", H.moveHandler, U), D == null || D.addEventListener("touchend", H.upHandler, U)) : (D == null || D.addEventListener("mousemove", j.moveHandler, U), D == null || D.addEventListener("mouseup", j.upHandler, U)), o.setColumnSizingInfo((B) => ({
          ...B,
          startOffset: h,
          startSize: p,
          deltaOffset: 0,
          deltaPercentage: 0,
          columnSizingStart: v,
          isResizingColumn: r.id
        }));
      };
    };
  },
  createTable: (a) => {
    a.setColumnSizing = (o) => a.options.onColumnSizingChange == null ? void 0 : a.options.onColumnSizingChange(o), a.setColumnSizingInfo = (o) => a.options.onColumnSizingInfoChange == null ? void 0 : a.options.onColumnSizingInfoChange(o), a.resetColumnSizing = (o) => {
      var c;
      a.setColumnSizing(o ? {} : (c = a.initialState.columnSizing) != null ? c : {});
    }, a.resetHeaderSizeInfo = (o) => {
      var c;
      a.setColumnSizingInfo(o ? js() : (c = a.initialState.columnSizingInfo) != null ? c : js());
    }, a.getTotalSize = () => {
      var o, c;
      return (o = (c = a.getHeaderGroups()[0]) == null ? void 0 : c.headers.reduce((r, s) => r + s.getSize(), 0)) != null ? o : 0;
    }, a.getLeftTotalSize = () => {
      var o, c;
      return (o = (c = a.getLeftHeaderGroups()[0]) == null ? void 0 : c.headers.reduce((r, s) => r + s.getSize(), 0)) != null ? o : 0;
    }, a.getCenterTotalSize = () => {
      var o, c;
      return (o = (c = a.getCenterHeaderGroups()[0]) == null ? void 0 : c.headers.reduce((r, s) => r + s.getSize(), 0)) != null ? o : 0;
    }, a.getRightTotalSize = () => {
      var o, c;
      return (o = (c = a.getRightHeaderGroups()[0]) == null ? void 0 : c.headers.reduce((r, s) => r + s.getSize(), 0)) != null ? o : 0;
    };
  }
};
let zo = null;
function P1() {
  if (typeof zo == "boolean") return zo;
  let a = !1;
  try {
    const o = {
      get passive() {
        return a = !0, !1;
      }
    }, c = () => {
    };
    window.addEventListener("test", c, o), window.removeEventListener("test", c);
  } catch {
    a = !1;
  }
  return zo = a, zo;
}
function Hs(a) {
  return a.type === "touchstart";
}
const W1 = {
  getInitialState: (a) => ({
    columnVisibility: {},
    ...a
  }),
  getDefaultOptions: (a) => ({
    onColumnVisibilityChange: Vt("columnVisibility", a)
  }),
  createColumn: (a, o) => {
    a.toggleVisibility = (c) => {
      a.getCanHide() && o.setColumnVisibility((r) => ({
        ...r,
        [a.id]: c ?? !a.getIsVisible()
      }));
    }, a.getIsVisible = () => {
      var c, r;
      const s = a.columns;
      return (c = s.length ? s.some((d) => d.getIsVisible()) : (r = o.getState().columnVisibility) == null ? void 0 : r[a.id]) != null ? c : !0;
    }, a.getCanHide = () => {
      var c, r;
      return ((c = a.columnDef.enableHiding) != null ? c : !0) && ((r = o.options.enableHiding) != null ? r : !0);
    }, a.getToggleVisibilityHandler = () => (c) => {
      a.toggleVisibility == null || a.toggleVisibility(c.target.checked);
    };
  },
  createRow: (a, o) => {
    a._getAllVisibleCells = oe(() => [a.getAllCells(), o.getState().columnVisibility], (c) => c.filter((r) => r.column.getIsVisible()), re(o.options, "debugRows")), a.getVisibleCells = oe(() => [a.getLeftVisibleCells(), a.getCenterVisibleCells(), a.getRightVisibleCells()], (c, r, s) => [...c, ...r, ...s], re(o.options, "debugRows"));
  },
  createTable: (a) => {
    const o = (c, r) => oe(() => [r(), r().filter((s) => s.getIsVisible()).map((s) => s.id).join("_")], (s) => s.filter((d) => d.getIsVisible == null ? void 0 : d.getIsVisible()), re(a.options, "debugColumns"));
    a.getVisibleFlatColumns = o("getVisibleFlatColumns", () => a.getAllFlatColumns()), a.getVisibleLeafColumns = o("getVisibleLeafColumns", () => a.getAllLeafColumns()), a.getLeftVisibleLeafColumns = o("getLeftVisibleLeafColumns", () => a.getLeftLeafColumns()), a.getRightVisibleLeafColumns = o("getRightVisibleLeafColumns", () => a.getRightLeafColumns()), a.getCenterVisibleLeafColumns = o("getCenterVisibleLeafColumns", () => a.getCenterLeafColumns()), a.setColumnVisibility = (c) => a.options.onColumnVisibilityChange == null ? void 0 : a.options.onColumnVisibilityChange(c), a.resetColumnVisibility = (c) => {
      var r;
      a.setColumnVisibility(c ? {} : (r = a.initialState.columnVisibility) != null ? r : {});
    }, a.toggleAllColumnsVisible = (c) => {
      var r;
      c = (r = c) != null ? r : !a.getIsAllColumnsVisible(), a.setColumnVisibility(a.getAllLeafColumns().reduce((s, d) => ({
        ...s,
        [d.id]: c || !(d.getCanHide != null && d.getCanHide())
      }), {}));
    }, a.getIsAllColumnsVisible = () => !a.getAllLeafColumns().some((c) => !(c.getIsVisible != null && c.getIsVisible())), a.getIsSomeColumnsVisible = () => a.getAllLeafColumns().some((c) => c.getIsVisible == null ? void 0 : c.getIsVisible()), a.getToggleAllColumnsVisibilityHandler = () => (c) => {
      var r;
      a.toggleAllColumnsVisible((r = c.target) == null ? void 0 : r.checked);
    };
  }
};
function Fi(a, o) {
  return o ? o === "center" ? a.getCenterVisibleLeafColumns() : o === "left" ? a.getLeftVisibleLeafColumns() : a.getRightVisibleLeafColumns() : a.getVisibleLeafColumns();
}
const eb = {
  createTable: (a) => {
    a._getGlobalFacetedRowModel = a.options.getFacetedRowModel && a.options.getFacetedRowModel(a, "__global__"), a.getGlobalFacetedRowModel = () => a.options.manualFiltering || !a._getGlobalFacetedRowModel ? a.getPreFilteredRowModel() : a._getGlobalFacetedRowModel(), a._getGlobalFacetedUniqueValues = a.options.getFacetedUniqueValues && a.options.getFacetedUniqueValues(a, "__global__"), a.getGlobalFacetedUniqueValues = () => a._getGlobalFacetedUniqueValues ? a._getGlobalFacetedUniqueValues() : /* @__PURE__ */ new Map(), a._getGlobalFacetedMinMaxValues = a.options.getFacetedMinMaxValues && a.options.getFacetedMinMaxValues(a, "__global__"), a.getGlobalFacetedMinMaxValues = () => {
      if (a._getGlobalFacetedMinMaxValues)
        return a._getGlobalFacetedMinMaxValues();
    };
  }
}, tb = {
  getInitialState: (a) => ({
    globalFilter: void 0,
    ...a
  }),
  getDefaultOptions: (a) => ({
    onGlobalFilterChange: Vt("globalFilter", a),
    globalFilterFn: "auto",
    getColumnCanGlobalFilter: (o) => {
      var c;
      const r = (c = a.getCoreRowModel().flatRows[0]) == null || (c = c._getAllCellsByColumnId()[o.id]) == null ? void 0 : c.getValue();
      return typeof r == "string" || typeof r == "number";
    }
  }),
  createColumn: (a, o) => {
    a.getCanGlobalFilter = () => {
      var c, r, s, d;
      return ((c = a.columnDef.enableGlobalFilter) != null ? c : !0) && ((r = o.options.enableGlobalFilter) != null ? r : !0) && ((s = o.options.enableFilters) != null ? s : !0) && ((d = o.options.getColumnCanGlobalFilter == null ? void 0 : o.options.getColumnCanGlobalFilter(a)) != null ? d : !0) && !!a.accessorFn;
    };
  },
  createTable: (a) => {
    a.getGlobalAutoFilterFn = () => Gn.includesString, a.getGlobalFilterFn = () => {
      var o, c;
      const {
        globalFilterFn: r
      } = a.options;
      return Yo(r) ? r : r === "auto" ? a.getGlobalAutoFilterFn() : (o = (c = a.options.filterFns) == null ? void 0 : c[r]) != null ? o : Gn[r];
    }, a.setGlobalFilter = (o) => {
      a.options.onGlobalFilterChange == null || a.options.onGlobalFilterChange(o);
    }, a.resetGlobalFilter = (o) => {
      a.setGlobalFilter(o ? void 0 : a.initialState.globalFilter);
    };
  }
}, nb = {
  getInitialState: (a) => ({
    expanded: {},
    ...a
  }),
  getDefaultOptions: (a) => ({
    onExpandedChange: Vt("expanded", a),
    paginateExpandedRows: !0
  }),
  createTable: (a) => {
    let o = !1, c = !1;
    a._autoResetExpanded = () => {
      var r, s;
      if (!o) {
        a._queue(() => {
          o = !0;
        });
        return;
      }
      if ((r = (s = a.options.autoResetAll) != null ? s : a.options.autoResetExpanded) != null ? r : !a.options.manualExpanding) {
        if (c) return;
        c = !0, a._queue(() => {
          a.resetExpanded(), c = !1;
        });
      }
    }, a.setExpanded = (r) => a.options.onExpandedChange == null ? void 0 : a.options.onExpandedChange(r), a.toggleAllRowsExpanded = (r) => {
      r ?? !a.getIsAllRowsExpanded() ? a.setExpanded(!0) : a.setExpanded({});
    }, a.resetExpanded = (r) => {
      var s, d;
      a.setExpanded(r ? {} : (s = (d = a.initialState) == null ? void 0 : d.expanded) != null ? s : {});
    }, a.getCanSomeRowsExpand = () => a.getPrePaginationRowModel().flatRows.some((r) => r.getCanExpand()), a.getToggleAllRowsExpandedHandler = () => (r) => {
      r.persist == null || r.persist(), a.toggleAllRowsExpanded();
    }, a.getIsSomeRowsExpanded = () => {
      const r = a.getState().expanded;
      return r === !0 || Object.values(r).some(Boolean);
    }, a.getIsAllRowsExpanded = () => {
      const r = a.getState().expanded;
      return typeof r == "boolean" ? r === !0 : !(!Object.keys(r).length || a.getRowModel().flatRows.some((s) => !s.getIsExpanded()));
    }, a.getExpandedDepth = () => {
      let r = 0;
      return (a.getState().expanded === !0 ? Object.keys(a.getRowModel().rowsById) : Object.keys(a.getState().expanded)).forEach((d) => {
        const p = d.split(".");
        r = Math.max(r, p.length);
      }), r;
    }, a.getPreExpandedRowModel = () => a.getSortedRowModel(), a.getExpandedRowModel = () => (!a._getExpandedRowModel && a.options.getExpandedRowModel && (a._getExpandedRowModel = a.options.getExpandedRowModel(a)), a.options.manualExpanding || !a._getExpandedRowModel ? a.getPreExpandedRowModel() : a._getExpandedRowModel());
  },
  createRow: (a, o) => {
    a.toggleExpanded = (c) => {
      o.setExpanded((r) => {
        var s;
        const d = r === !0 ? !0 : !!(r != null && r[a.id]);
        let p = {};
        if (r === !0 ? Object.keys(o.getRowModel().rowsById).forEach((v) => {
          p[v] = !0;
        }) : p = r, c = (s = c) != null ? s : !d, !d && c)
          return {
            ...p,
            [a.id]: !0
          };
        if (d && !c) {
          const {
            [a.id]: v,
            ...h
          } = p;
          return h;
        }
        return r;
      });
    }, a.getIsExpanded = () => {
      var c;
      const r = o.getState().expanded;
      return !!((c = o.options.getIsRowExpanded == null ? void 0 : o.options.getIsRowExpanded(a)) != null ? c : r === !0 || r != null && r[a.id]);
    }, a.getCanExpand = () => {
      var c, r, s;
      return (c = o.options.getRowCanExpand == null ? void 0 : o.options.getRowCanExpand(a)) != null ? c : ((r = o.options.enableExpanding) != null ? r : !0) && !!((s = a.subRows) != null && s.length);
    }, a.getIsAllParentsExpanded = () => {
      let c = !0, r = a;
      for (; c && r.parentId; )
        r = o.getRow(r.parentId, !0), c = r.getIsExpanded();
      return c;
    }, a.getToggleExpandedHandler = () => {
      const c = a.getCanExpand();
      return () => {
        c && a.toggleExpanded();
      };
    };
  }
}, Ps = 0, Ws = 10, Us = () => ({
  pageIndex: Ps,
  pageSize: Ws
}), lb = {
  getInitialState: (a) => ({
    ...a,
    pagination: {
      ...Us(),
      ...a == null ? void 0 : a.pagination
    }
  }),
  getDefaultOptions: (a) => ({
    onPaginationChange: Vt("pagination", a)
  }),
  createTable: (a) => {
    let o = !1, c = !1;
    a._autoResetPageIndex = () => {
      var r, s;
      if (!o) {
        a._queue(() => {
          o = !0;
        });
        return;
      }
      if ((r = (s = a.options.autoResetAll) != null ? s : a.options.autoResetPageIndex) != null ? r : !a.options.manualPagination) {
        if (c) return;
        c = !0, a._queue(() => {
          a.resetPageIndex(), c = !1;
        });
      }
    }, a.setPagination = (r) => {
      const s = (d) => _l(r, d);
      return a.options.onPaginationChange == null ? void 0 : a.options.onPaginationChange(s);
    }, a.resetPagination = (r) => {
      var s;
      a.setPagination(r ? Us() : (s = a.initialState.pagination) != null ? s : Us());
    }, a.setPageIndex = (r) => {
      a.setPagination((s) => {
        let d = _l(r, s.pageIndex);
        const p = typeof a.options.pageCount > "u" || a.options.pageCount === -1 ? Number.MAX_SAFE_INTEGER : a.options.pageCount - 1;
        return d = Math.max(0, Math.min(d, p)), {
          ...s,
          pageIndex: d
        };
      });
    }, a.resetPageIndex = (r) => {
      var s, d;
      a.setPageIndex(r ? Ps : (s = (d = a.initialState) == null || (d = d.pagination) == null ? void 0 : d.pageIndex) != null ? s : Ps);
    }, a.resetPageSize = (r) => {
      var s, d;
      a.setPageSize(r ? Ws : (s = (d = a.initialState) == null || (d = d.pagination) == null ? void 0 : d.pageSize) != null ? s : Ws);
    }, a.setPageSize = (r) => {
      a.setPagination((s) => {
        const d = Math.max(1, _l(r, s.pageSize)), p = s.pageSize * s.pageIndex, v = Math.floor(p / d);
        return {
          ...s,
          pageIndex: v,
          pageSize: d
        };
      });
    }, a.setPageCount = (r) => a.setPagination((s) => {
      var d;
      let p = _l(r, (d = a.options.pageCount) != null ? d : -1);
      return typeof p == "number" && (p = Math.max(-1, p)), {
        ...s,
        pageCount: p
      };
    }), a.getPageOptions = oe(() => [a.getPageCount()], (r) => {
      let s = [];
      return r && r > 0 && (s = [...new Array(r)].fill(null).map((d, p) => p)), s;
    }, re(a.options, "debugTable")), a.getCanPreviousPage = () => a.getState().pagination.pageIndex > 0, a.getCanNextPage = () => {
      const {
        pageIndex: r
      } = a.getState().pagination, s = a.getPageCount();
      return s === -1 ? !0 : s === 0 ? !1 : r < s - 1;
    }, a.previousPage = () => a.setPageIndex((r) => r - 1), a.nextPage = () => a.setPageIndex((r) => r + 1), a.firstPage = () => a.setPageIndex(0), a.lastPage = () => a.setPageIndex(a.getPageCount() - 1), a.getPrePaginationRowModel = () => a.getExpandedRowModel(), a.getPaginationRowModel = () => (!a._getPaginationRowModel && a.options.getPaginationRowModel && (a._getPaginationRowModel = a.options.getPaginationRowModel(a)), a.options.manualPagination || !a._getPaginationRowModel ? a.getPrePaginationRowModel() : a._getPaginationRowModel()), a.getPageCount = () => {
      var r;
      return (r = a.options.pageCount) != null ? r : Math.ceil(a.getRowCount() / a.getState().pagination.pageSize);
    }, a.getRowCount = () => {
      var r;
      return (r = a.options.rowCount) != null ? r : a.getPrePaginationRowModel().rows.length;
    };
  }
}, Vs = () => ({
  top: [],
  bottom: []
}), ab = {
  getInitialState: (a) => ({
    rowPinning: Vs(),
    ...a
  }),
  getDefaultOptions: (a) => ({
    onRowPinningChange: Vt("rowPinning", a)
  }),
  createRow: (a, o) => {
    a.pin = (c, r, s) => {
      const d = r ? a.getLeafRows().map((h) => {
        let {
          id: S
        } = h;
        return S;
      }) : [], p = s ? a.getParentRows().map((h) => {
        let {
          id: S
        } = h;
        return S;
      }) : [], v = /* @__PURE__ */ new Set([...p, a.id, ...d]);
      o.setRowPinning((h) => {
        var S, b;
        if (c === "bottom") {
          var m, _;
          return {
            top: ((m = h == null ? void 0 : h.top) != null ? m : []).filter((H) => !(v != null && v.has(H))),
            bottom: [...((_ = h == null ? void 0 : h.bottom) != null ? _ : []).filter((H) => !(v != null && v.has(H))), ...Array.from(v)]
          };
        }
        if (c === "top") {
          var D, j;
          return {
            top: [...((D = h == null ? void 0 : h.top) != null ? D : []).filter((H) => !(v != null && v.has(H))), ...Array.from(v)],
            bottom: ((j = h == null ? void 0 : h.bottom) != null ? j : []).filter((H) => !(v != null && v.has(H)))
          };
        }
        return {
          top: ((S = h == null ? void 0 : h.top) != null ? S : []).filter((H) => !(v != null && v.has(H))),
          bottom: ((b = h == null ? void 0 : h.bottom) != null ? b : []).filter((H) => !(v != null && v.has(H)))
        };
      });
    }, a.getCanPin = () => {
      var c;
      const {
        enableRowPinning: r,
        enablePinning: s
      } = o.options;
      return typeof r == "function" ? r(a) : (c = r ?? s) != null ? c : !0;
    }, a.getIsPinned = () => {
      const c = [a.id], {
        top: r,
        bottom: s
      } = o.getState().rowPinning, d = c.some((v) => r == null ? void 0 : r.includes(v)), p = c.some((v) => s == null ? void 0 : s.includes(v));
      return d ? "top" : p ? "bottom" : !1;
    }, a.getPinnedIndex = () => {
      var c, r;
      const s = a.getIsPinned();
      if (!s) return -1;
      const d = (c = s === "top" ? o.getTopRows() : o.getBottomRows()) == null ? void 0 : c.map((p) => {
        let {
          id: v
        } = p;
        return v;
      });
      return (r = d == null ? void 0 : d.indexOf(a.id)) != null ? r : -1;
    };
  },
  createTable: (a) => {
    a.setRowPinning = (o) => a.options.onRowPinningChange == null ? void 0 : a.options.onRowPinningChange(o), a.resetRowPinning = (o) => {
      var c, r;
      return a.setRowPinning(o ? Vs() : (c = (r = a.initialState) == null ? void 0 : r.rowPinning) != null ? c : Vs());
    }, a.getIsSomeRowsPinned = (o) => {
      var c;
      const r = a.getState().rowPinning;
      if (!o) {
        var s, d;
        return !!((s = r.top) != null && s.length || (d = r.bottom) != null && d.length);
      }
      return !!((c = r[o]) != null && c.length);
    }, a._getPinnedRows = (o, c, r) => {
      var s;
      return ((s = a.options.keepPinnedRows) == null || s ? (
        //get all rows that are pinned even if they would not be otherwise visible
        //account for expanded parent rows, but not pagination or filtering
        (c ?? []).map((p) => {
          const v = a.getRow(p, !0);
          return v.getIsAllParentsExpanded() ? v : null;
        })
      ) : (
        //else get only visible rows that are pinned
        (c ?? []).map((p) => o.find((v) => v.id === p))
      )).filter(Boolean).map((p) => ({
        ...p,
        position: r
      }));
    }, a.getTopRows = oe(() => [a.getRowModel().rows, a.getState().rowPinning.top], (o, c) => a._getPinnedRows(o, c, "top"), re(a.options, "debugRows")), a.getBottomRows = oe(() => [a.getRowModel().rows, a.getState().rowPinning.bottom], (o, c) => a._getPinnedRows(o, c, "bottom"), re(a.options, "debugRows")), a.getCenterRows = oe(() => [a.getRowModel().rows, a.getState().rowPinning.top, a.getState().rowPinning.bottom], (o, c, r) => {
      const s = /* @__PURE__ */ new Set([...c ?? [], ...r ?? []]);
      return o.filter((d) => !s.has(d.id));
    }, re(a.options, "debugRows"));
  }
}, ib = {
  getInitialState: (a) => ({
    rowSelection: {},
    ...a
  }),
  getDefaultOptions: (a) => ({
    onRowSelectionChange: Vt("rowSelection", a),
    enableRowSelection: !0,
    enableMultiRowSelection: !0,
    enableSubRowSelection: !0
    // enableGroupingRowSelection: false,
    // isAdditiveSelectEvent: (e: unknown) => !!e.metaKey,
    // isInclusiveSelectEvent: (e: unknown) => !!e.shiftKey,
  }),
  createTable: (a) => {
    a.setRowSelection = (o) => a.options.onRowSelectionChange == null ? void 0 : a.options.onRowSelectionChange(o), a.resetRowSelection = (o) => {
      var c;
      return a.setRowSelection(o ? {} : (c = a.initialState.rowSelection) != null ? c : {});
    }, a.toggleAllRowsSelected = (o) => {
      a.setRowSelection((c) => {
        o = typeof o < "u" ? o : !a.getIsAllRowsSelected();
        const r = {
          ...c
        }, s = a.getPreGroupedRowModel().flatRows;
        return o ? s.forEach((d) => {
          d.getCanSelect() && (r[d.id] = !0);
        }) : s.forEach((d) => {
          delete r[d.id];
        }), r;
      });
    }, a.toggleAllPageRowsSelected = (o) => a.setRowSelection((c) => {
      const r = typeof o < "u" ? o : !a.getIsAllPageRowsSelected(), s = {
        ...c
      };
      return a.getRowModel().rows.forEach((d) => {
        ef(s, d.id, r, !0, a);
      }), s;
    }), a.getPreSelectedRowModel = () => a.getCoreRowModel(), a.getSelectedRowModel = oe(() => [a.getState().rowSelection, a.getCoreRowModel()], (o, c) => Object.keys(o).length ? Ls(a, c) : {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, re(a.options, "debugTable")), a.getFilteredSelectedRowModel = oe(() => [a.getState().rowSelection, a.getFilteredRowModel()], (o, c) => Object.keys(o).length ? Ls(a, c) : {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, re(a.options, "debugTable")), a.getGroupedSelectedRowModel = oe(() => [a.getState().rowSelection, a.getSortedRowModel()], (o, c) => Object.keys(o).length ? Ls(a, c) : {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, re(a.options, "debugTable")), a.getIsAllRowsSelected = () => {
      const o = a.getFilteredRowModel().flatRows, {
        rowSelection: c
      } = a.getState();
      let r = !!(o.length && Object.keys(c).length);
      return r && o.some((s) => s.getCanSelect() && !c[s.id]) && (r = !1), r;
    }, a.getIsAllPageRowsSelected = () => {
      const o = a.getPaginationRowModel().flatRows.filter((s) => s.getCanSelect()), {
        rowSelection: c
      } = a.getState();
      let r = !!o.length;
      return r && o.some((s) => !c[s.id]) && (r = !1), r;
    }, a.getIsSomeRowsSelected = () => {
      var o;
      const c = Object.keys((o = a.getState().rowSelection) != null ? o : {}).length;
      return c > 0 && c < a.getFilteredRowModel().flatRows.length;
    }, a.getIsSomePageRowsSelected = () => {
      const o = a.getPaginationRowModel().flatRows;
      return a.getIsAllPageRowsSelected() ? !1 : o.filter((c) => c.getCanSelect()).some((c) => c.getIsSelected() || c.getIsSomeSelected());
    }, a.getToggleAllRowsSelectedHandler = () => (o) => {
      a.toggleAllRowsSelected(o.target.checked);
    }, a.getToggleAllPageRowsSelectedHandler = () => (o) => {
      a.toggleAllPageRowsSelected(o.target.checked);
    };
  },
  createRow: (a, o) => {
    a.toggleSelected = (c, r) => {
      const s = a.getIsSelected();
      o.setRowSelection((d) => {
        var p;
        if (c = typeof c < "u" ? c : !s, a.getCanSelect() && s === c)
          return d;
        const v = {
          ...d
        };
        return ef(v, a.id, c, (p = r == null ? void 0 : r.selectChildren) != null ? p : !0, o), v;
      });
    }, a.getIsSelected = () => {
      const {
        rowSelection: c
      } = o.getState();
      return bf(a, c);
    }, a.getIsSomeSelected = () => {
      const {
        rowSelection: c
      } = o.getState();
      return tf(a, c) === "some";
    }, a.getIsAllSubRowsSelected = () => {
      const {
        rowSelection: c
      } = o.getState();
      return tf(a, c) === "all";
    }, a.getCanSelect = () => {
      var c;
      return typeof o.options.enableRowSelection == "function" ? o.options.enableRowSelection(a) : (c = o.options.enableRowSelection) != null ? c : !0;
    }, a.getCanSelectSubRows = () => {
      var c;
      return typeof o.options.enableSubRowSelection == "function" ? o.options.enableSubRowSelection(a) : (c = o.options.enableSubRowSelection) != null ? c : !0;
    }, a.getCanMultiSelect = () => {
      var c;
      return typeof o.options.enableMultiRowSelection == "function" ? o.options.enableMultiRowSelection(a) : (c = o.options.enableMultiRowSelection) != null ? c : !0;
    }, a.getToggleSelectedHandler = () => {
      const c = a.getCanSelect();
      return (r) => {
        var s;
        c && a.toggleSelected((s = r.target) == null ? void 0 : s.checked);
      };
    };
  }
}, ef = (a, o, c, r, s) => {
  var d;
  const p = s.getRow(o, !0);
  c ? (p.getCanMultiSelect() || Object.keys(a).forEach((v) => delete a[v]), p.getCanSelect() && (a[o] = !0)) : delete a[o], r && (d = p.subRows) != null && d.length && p.getCanSelectSubRows() && p.subRows.forEach((v) => ef(a, v.id, c, r, s));
};
function Ls(a, o) {
  const c = a.getState().rowSelection, r = [], s = {}, d = function(p, v) {
    return p.map((h) => {
      var S;
      const b = bf(h, c);
      if (b && (r.push(h), s[h.id] = h), (S = h.subRows) != null && S.length && (h = {
        ...h,
        subRows: d(h.subRows)
      }), b)
        return h;
    }).filter(Boolean);
  };
  return {
    rows: d(o.rows),
    flatRows: r,
    rowsById: s
  };
}
function bf(a, o) {
  var c;
  return (c = o[a.id]) != null ? c : !1;
}
function tf(a, o, c) {
  var r;
  if (!((r = a.subRows) != null && r.length)) return !1;
  let s = !0, d = !1;
  return a.subRows.forEach((p) => {
    if (!(d && !s) && (p.getCanSelect() && (bf(p, o) ? d = !0 : s = !1), p.subRows && p.subRows.length)) {
      const v = tf(p, o);
      v === "all" ? d = !0 : (v === "some" && (d = !0), s = !1);
    }
  }), s ? "all" : d ? "some" : !1;
}
const nf = /([0-9]+)/gm, ub = (a, o, c) => Pm(Rl(a.getValue(c)).toLowerCase(), Rl(o.getValue(c)).toLowerCase()), ob = (a, o, c) => Pm(Rl(a.getValue(c)), Rl(o.getValue(c))), rb = (a, o, c) => xf(Rl(a.getValue(c)).toLowerCase(), Rl(o.getValue(c)).toLowerCase()), cb = (a, o, c) => xf(Rl(a.getValue(c)), Rl(o.getValue(c))), sb = (a, o, c) => {
  const r = a.getValue(c), s = o.getValue(c);
  return r > s ? 1 : r < s ? -1 : 0;
}, fb = (a, o, c) => xf(a.getValue(c), o.getValue(c));
function xf(a, o) {
  return a === o ? 0 : a > o ? 1 : -1;
}
function Rl(a) {
  return typeof a == "number" ? isNaN(a) || a === 1 / 0 || a === -1 / 0 ? "" : String(a) : typeof a == "string" ? a : "";
}
function Pm(a, o) {
  const c = a.split(nf).filter(Boolean), r = o.split(nf).filter(Boolean);
  for (; c.length && r.length; ) {
    const s = c.shift(), d = r.shift(), p = parseInt(s, 10), v = parseInt(d, 10), h = [p, v].sort();
    if (isNaN(h[0])) {
      if (s > d)
        return 1;
      if (d > s)
        return -1;
      continue;
    }
    if (isNaN(h[1]))
      return isNaN(p) ? -1 : 1;
    if (p > v)
      return 1;
    if (v > p)
      return -1;
  }
  return c.length - r.length;
}
const Xi = {
  alphanumeric: ub,
  alphanumericCaseSensitive: ob,
  text: rb,
  textCaseSensitive: cb,
  datetime: sb,
  basic: fb
}, db = {
  getInitialState: (a) => ({
    sorting: [],
    ...a
  }),
  getDefaultColumnDef: () => ({
    sortingFn: "auto",
    sortUndefined: 1
  }),
  getDefaultOptions: (a) => ({
    onSortingChange: Vt("sorting", a),
    isMultiSortEvent: (o) => o.shiftKey
  }),
  createColumn: (a, o) => {
    a.getAutoSortingFn = () => {
      const c = o.getFilteredRowModel().flatRows.slice(10);
      let r = !1;
      for (const s of c) {
        const d = s == null ? void 0 : s.getValue(a.id);
        if (Object.prototype.toString.call(d) === "[object Date]")
          return Xi.datetime;
        if (typeof d == "string" && (r = !0, d.split(nf).length > 1))
          return Xi.alphanumeric;
      }
      return r ? Xi.text : Xi.basic;
    }, a.getAutoSortDir = () => {
      const c = o.getFilteredRowModel().flatRows[0];
      return typeof (c == null ? void 0 : c.getValue(a.id)) == "string" ? "asc" : "desc";
    }, a.getSortingFn = () => {
      var c, r;
      if (!a)
        throw new Error();
      return Yo(a.columnDef.sortingFn) ? a.columnDef.sortingFn : a.columnDef.sortingFn === "auto" ? a.getAutoSortingFn() : (c = (r = o.options.sortingFns) == null ? void 0 : r[a.columnDef.sortingFn]) != null ? c : Xi[a.columnDef.sortingFn];
    }, a.toggleSorting = (c, r) => {
      const s = a.getNextSortingOrder(), d = typeof c < "u" && c !== null;
      o.setSorting((p) => {
        const v = p == null ? void 0 : p.find((D) => D.id === a.id), h = p == null ? void 0 : p.findIndex((D) => D.id === a.id);
        let S = [], b, m = d ? c : s === "desc";
        if (p != null && p.length && a.getCanMultiSort() && r ? v ? b = "toggle" : b = "add" : p != null && p.length && h !== p.length - 1 ? b = "replace" : v ? b = "toggle" : b = "replace", b === "toggle" && (d || s || (b = "remove")), b === "add") {
          var _;
          S = [...p, {
            id: a.id,
            desc: m
          }], S.splice(0, S.length - ((_ = o.options.maxMultiSortColCount) != null ? _ : Number.MAX_SAFE_INTEGER));
        } else b === "toggle" ? S = p.map((D) => D.id === a.id ? {
          ...D,
          desc: m
        } : D) : b === "remove" ? S = p.filter((D) => D.id !== a.id) : S = [{
          id: a.id,
          desc: m
        }];
        return S;
      });
    }, a.getFirstSortDir = () => {
      var c, r;
      return ((c = (r = a.columnDef.sortDescFirst) != null ? r : o.options.sortDescFirst) != null ? c : a.getAutoSortDir() === "desc") ? "desc" : "asc";
    }, a.getNextSortingOrder = (c) => {
      var r, s;
      const d = a.getFirstSortDir(), p = a.getIsSorted();
      return p ? p !== d && ((r = o.options.enableSortingRemoval) == null || r) && // If enableSortRemove, enable in general
      (!(c && (s = o.options.enableMultiRemove) != null) || s) ? !1 : p === "desc" ? "asc" : "desc" : d;
    }, a.getCanSort = () => {
      var c, r;
      return ((c = a.columnDef.enableSorting) != null ? c : !0) && ((r = o.options.enableSorting) != null ? r : !0) && !!a.accessorFn;
    }, a.getCanMultiSort = () => {
      var c, r;
      return (c = (r = a.columnDef.enableMultiSort) != null ? r : o.options.enableMultiSort) != null ? c : !!a.accessorFn;
    }, a.getIsSorted = () => {
      var c;
      const r = (c = o.getState().sorting) == null ? void 0 : c.find((s) => s.id === a.id);
      return r ? r.desc ? "desc" : "asc" : !1;
    }, a.getSortIndex = () => {
      var c, r;
      return (c = (r = o.getState().sorting) == null ? void 0 : r.findIndex((s) => s.id === a.id)) != null ? c : -1;
    }, a.clearSorting = () => {
      o.setSorting((c) => c != null && c.length ? c.filter((r) => r.id !== a.id) : []);
    }, a.getToggleSortingHandler = () => {
      const c = a.getCanSort();
      return (r) => {
        c && (r.persist == null || r.persist(), a.toggleSorting == null || a.toggleSorting(void 0, a.getCanMultiSort() ? o.options.isMultiSortEvent == null ? void 0 : o.options.isMultiSortEvent(r) : !1));
      };
    };
  },
  createTable: (a) => {
    a.setSorting = (o) => a.options.onSortingChange == null ? void 0 : a.options.onSortingChange(o), a.resetSorting = (o) => {
      var c, r;
      a.setSorting(o ? [] : (c = (r = a.initialState) == null ? void 0 : r.sorting) != null ? c : []);
    }, a.getPreSortedRowModel = () => a.getGroupedRowModel(), a.getSortedRowModel = () => (!a._getSortedRowModel && a.options.getSortedRowModel && (a._getSortedRowModel = a.options.getSortedRowModel(a)), a.options.manualSorting || !a._getSortedRowModel ? a.getPreSortedRowModel() : a._getSortedRowModel());
  }
}, gb = [
  N1,
  W1,
  $1,
  I1,
  H1,
  U1,
  eb,
  //depends on ColumnFaceting
  tb,
  //depends on ColumnFiltering
  db,
  Z1,
  //depends on RowSorting
  nb,
  lb,
  ab,
  ib,
  J1
];
function pb(a) {
  var o, c;
  const r = [...gb, ...(o = a._features) != null ? o : []];
  let s = {
    _features: r
  };
  const d = s._features.reduce((_, D) => Object.assign(_, D.getDefaultOptions == null ? void 0 : D.getDefaultOptions(s)), {}), p = (_) => s.options.mergeOptions ? s.options.mergeOptions(d, _) : {
    ...d,
    ..._
  };
  let h = {
    ...{},
    ...(c = a.initialState) != null ? c : {}
  };
  s._features.forEach((_) => {
    var D;
    h = (D = _.getInitialState == null ? void 0 : _.getInitialState(h)) != null ? D : h;
  });
  const S = [];
  let b = !1;
  const m = {
    _features: r,
    options: {
      ...d,
      ...a
    },
    initialState: h,
    _queue: (_) => {
      S.push(_), b || (b = !0, Promise.resolve().then(() => {
        for (; S.length; )
          S.shift()();
        b = !1;
      }).catch((D) => setTimeout(() => {
        throw D;
      })));
    },
    reset: () => {
      s.setState(s.initialState);
    },
    setOptions: (_) => {
      const D = _l(_, s.options);
      s.options = p(D);
    },
    getState: () => s.options.state,
    setState: (_) => {
      s.options.onStateChange == null || s.options.onStateChange(_);
    },
    _getRowId: (_, D, j) => {
      var H;
      return (H = s.options.getRowId == null ? void 0 : s.options.getRowId(_, D, j)) != null ? H : `${j ? [j.id, D].join(".") : D}`;
    },
    getCoreRowModel: () => (s._getCoreRowModel || (s._getCoreRowModel = s.options.getCoreRowModel(s)), s._getCoreRowModel()),
    // The final calls start at the bottom of the model,
    // expanded rows, which then work their way up
    getRowModel: () => s.getPaginationRowModel(),
    //in next version, we should just pass in the row model as the optional 2nd arg
    getRow: (_, D) => {
      let j = (D ? s.getPrePaginationRowModel() : s.getRowModel()).rowsById[_];
      if (!j && (j = s.getCoreRowModel().rowsById[_], !j))
        throw new Error();
      return j;
    },
    _getDefaultColumnDef: oe(() => [s.options.defaultColumn], (_) => {
      var D;
      return _ = (D = _) != null ? D : {}, {
        header: (j) => {
          const H = j.header.column.columnDef;
          return H.accessorKey ? H.accessorKey : H.accessorFn ? H.id : null;
        },
        // footer: props => props.header.column.id,
        cell: (j) => {
          var H, U;
          return (H = (U = j.renderValue()) == null || U.toString == null ? void 0 : U.toString()) != null ? H : null;
        },
        ...s._features.reduce((j, H) => Object.assign(j, H.getDefaultColumnDef == null ? void 0 : H.getDefaultColumnDef()), {}),
        ..._
      };
    }, re(a, "debugColumns")),
    _getColumnDefs: () => s.options.columns,
    getAllColumns: oe(() => [s._getColumnDefs()], (_) => {
      const D = function(j, H, U) {
        return U === void 0 && (U = 0), j.map((B) => {
          const Z = M1(s, B, U, H), K = B;
          return Z.columns = K.columns ? D(K.columns, Z, U + 1) : [], Z;
        });
      };
      return D(_);
    }, re(a, "debugColumns")),
    getAllFlatColumns: oe(() => [s.getAllColumns()], (_) => _.flatMap((D) => D.getFlatColumns()), re(a, "debugColumns")),
    _getAllFlatColumnsById: oe(() => [s.getAllFlatColumns()], (_) => _.reduce((D, j) => (D[j.id] = j, D), {}), re(a, "debugColumns")),
    getAllLeafColumns: oe(() => [s.getAllColumns(), s._getOrderColumnsFn()], (_, D) => {
      let j = _.flatMap((H) => H.getLeafColumns());
      return D(j);
    }, re(a, "debugColumns")),
    getColumn: (_) => s._getAllFlatColumnsById()[_]
  };
  Object.assign(s, m);
  for (let _ = 0; _ < s._features.length; _++) {
    const D = s._features[_];
    D == null || D.createTable == null || D.createTable(s);
  }
  return s;
}
function vb() {
  return (a) => oe(() => [a.options.data], (o) => {
    const c = {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, r = function(s, d, p) {
      d === void 0 && (d = 0);
      const v = [];
      for (let S = 0; S < s.length; S++) {
        const b = j1(a, a._getRowId(s[S], S, p), s[S], S, d, void 0, p == null ? void 0 : p.id);
        if (c.flatRows.push(b), c.rowsById[b.id] = b, v.push(b), a.options.getSubRows) {
          var h;
          b.originalSubRows = a.options.getSubRows(s[S], S), (h = b.originalSubRows) != null && h.length && (b.subRows = r(b.originalSubRows, d + 1, b));
        }
      }
      return v;
    };
    return c.rows = r(o), c;
  }, re(a.options, "debugTable", "getRowModel", () => a._autoResetPageIndex()));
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
function bm(a, o) {
  return a ? mb(a) ? /* @__PURE__ */ C.createElement(a, o) : a : null;
}
function mb(a) {
  return hb(a) || typeof a == "function" || yb(a);
}
function hb(a) {
  return typeof a == "function" && (() => {
    const o = Object.getPrototypeOf(a);
    return o.prototype && o.prototype.isReactComponent;
  })();
}
function yb(a) {
  return typeof a == "object" && typeof a.$$typeof == "symbol" && ["react.memo", "react.forward_ref"].includes(a.$$typeof.description);
}
function Sb(a) {
  const o = {
    state: {},
    // Dummy state
    onStateChange: () => {
    },
    // noop
    renderFallbackValue: null,
    ...a
  }, [c] = C.useState(() => ({
    current: pb(o)
  })), [r, s] = C.useState(() => c.current.initialState);
  return c.current.setOptions((d) => ({
    ...d,
    ...a,
    state: {
      ...r,
      ...a.state
    },
    // Similarly, we'll maintain both our internal state and any user-provided
    // state.
    onStateChange: (p) => {
      s(p), a.onStateChange == null || a.onStateChange(p);
    }
  })), c.current;
}
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const bb = (a) => a.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(), Wm = (...a) => a.filter((o, c, r) => !!o && o.trim() !== "" && r.indexOf(o) === c).join(" ").trim();
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
var xb = {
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
const Cb = C.forwardRef(
  ({
    color: a = "currentColor",
    size: o = 24,
    strokeWidth: c = 2,
    absoluteStrokeWidth: r,
    className: s = "",
    children: d,
    iconNode: p,
    ...v
  }, h) => C.createElement(
    "svg",
    {
      ref: h,
      ...xb,
      width: o,
      height: o,
      stroke: a,
      strokeWidth: r ? Number(c) * 24 / Number(o) : c,
      className: Wm("lucide", s),
      ...v
    },
    [
      ...p.map(([S, b]) => C.createElement(S, b)),
      ...Array.isArray(d) ? d : [d]
    ]
  )
);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Jt = (a, o) => {
  const c = C.forwardRef(
    ({ className: r, ...s }, d) => C.createElement(Cb, {
      ref: d,
      iconNode: o,
      className: Wm(`lucide-${bb(a)}`, r),
      ...s
    })
  );
  return c.displayName = `${a}`, c;
};
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Eb = Jt("ChevronLeft", [
  ["path", { d: "m15 18-6-6 6-6", key: "1wnfg3" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const _b = Jt("ChevronRight", [
  ["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Rb = Jt("CircleCheck", [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["path", { d: "m9 12 2 2 4-4", key: "dzmm74" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Tb = Jt("Columns3", [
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
const Ob = Jt("Ellipsis", [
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
const xm = Jt("Info", [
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
const eh = Jt("KeyRound", [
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
const wb = Jt("RefreshCw", [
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
const Ab = Jt("Search", [
  ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }],
  ["path", { d: "m21 21-4.3-4.3", key: "1qie3q" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Db = Jt("ShieldCheck", [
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
const th = Jt("TriangleAlert", [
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
const zb = Jt("X", [
  ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
  ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
]), Bs = "praxis-identity";
function Mb(a) {
  if (!a || typeof a.locale != "string" || typeof a.hasCapability != "function" || typeof a.request != "function")
    throw new TypeError("Praxis Identity host contract is invalid");
}
const Gs = {
  read: "praxis_service_workload_key.read",
  create: "praxis_service_workload_key.create",
  revoke: "praxis_service_workload_key.revoke"
};
class Lt extends Error {
  constructor(o, c) {
    super(c), this.status = o, this.code = c, this.name = "ApiFailure";
  }
}
const qs = "/praxis/management/service-workload-keys", Nb = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/, jb = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,255}$/, Cm = /^[a-z][a-z0-9_.:-]{0,127}$/, Hb = /^[A-Za-z0-9_-]{43}$/;
class Ub {
  constructor(o) {
    this.host = o;
  }
  async list(o) {
    const c = new URLSearchParams({ limit: "50" });
    o && c.set("after", o);
    const r = await this.host.request({
      audience: Bs,
      path: `${qs}?${c.toString()}`,
      init: { method: "GET", headers: { Accept: "application/json" } }
    });
    return Vb(await _m(r));
  }
  async rotate(o) {
    const c = await this.host.request({
      audience: Bs,
      path: qs,
      init: {
        method: "POST",
        headers: Em(o.idempotencyKey),
        body: JSON.stringify({
          application_key: o.applicationKey,
          source_key_id: o.sourceKeyId,
          key_id: o.keyId,
          public_key: o.publicKey,
          ...o.expiresAtMillis === void 0 ? {} : { expires_at_ms: o.expiresAtMillis },
          reason: o.reason,
          confirmation: "confirmed"
        })
      }
    });
    return ah(await _m(c));
  }
  async revoke(o) {
    const c = await this.host.request({
      audience: Bs,
      path: `${qs}/${encodeURIComponent(o.applicationKey)}/${encodeURIComponent(o.keyId)}/revoke`,
      init: {
        method: "POST",
        headers: Em(o.idempotencyKey),
        body: JSON.stringify({ reason: o.reason, confirmation: "confirmed" })
      }
    });
    if (!c.ok) throw await nh(c);
    if (c.status !== 204) throw new Lt(502, "invalid_response");
  }
}
function Em(a) {
  return {
    Accept: "application/json",
    "Content-Type": "application/json",
    "Idempotency-Key": a
  };
}
async function _m(a) {
  var r, s;
  if (!a.ok) throw await nh(a);
  if (((s = (r = a.headers.get("Content-Type")) == null ? void 0 : r.split(";", 1)[0]) == null ? void 0 : s.trim().toLowerCase()) !== "application/json") throw new Lt(502, "invalid_response");
  const c = await lh(a, 64 * 1024);
  try {
    return JSON.parse(c);
  } catch {
    throw new Lt(502, "invalid_response");
  }
}
async function nh(a) {
  var c, r;
  let o = "request_failed";
  try {
    if (((r = (c = a.headers.get("Content-Type")) == null ? void 0 : c.split(";", 1)[0]) == null ? void 0 : r.trim().toLowerCase()) === "application/json") {
      const d = JSON.parse(await lh(a, 8192));
      $i(d) && ih(d.code, 1, 128) && (o = d.code);
    }
  } catch {
  }
  return new Lt(a.status, o);
}
async function lh(a, o) {
  const c = Number(a.headers.get("Content-Length"));
  if (Number.isFinite(c) && c > o) throw new Lt(502, "response_too_large");
  if (!a.body) return "";
  const r = a.body.getReader(), s = new TextDecoder();
  let d = 0, p = "";
  for (; ; ) {
    const { done: v, value: h } = await r.read();
    if (v) break;
    if (d += h.byteLength, d > o)
      throw await r.cancel(), new Lt(502, "response_too_large");
    p += s.decode(h, { stream: !0 });
  }
  return p + s.decode();
}
function Vb(a) {
  (!$i(a) || !Array.isArray(a.items) || a.items.length > 50) && Ii();
  const o = a.next_cursor;
  return o !== void 0 && !ih(o, 1, 512) && Ii(), { items: a.items.map(ah), ...o === void 0 ? {} : { nextCursor: o } };
}
function ah(a) {
  $i(a) || Ii();
  const o = a.status, c = a.permissions;
  return (!Lo(a.application_key) || !Lo(a.subject_id) || !Lo(a.key_id) || typeof a.public_key_thumbprint != "string" || !Hb.test(a.public_key_thumbprint) || typeof a.authorization_revision != "string" || !jb.test(a.authorization_revision) || o !== "active" && o !== "revoked" || !Array.isArray(c) || c.length > 128 || !Ys(a.created_at_ms) || !Ys(a.updated_at_ms) || a.updated_at_ms < a.created_at_ms || a.expires_at_ms !== void 0 && !Ys(a.expires_at_ms)) && Ii(), {
    applicationKey: a.application_key,
    subjectId: a.subject_id,
    keyId: a.key_id,
    publicKeyThumbprint: a.public_key_thumbprint,
    authorizationRevision: a.authorization_revision,
    permissions: c.map(Lb),
    status: o,
    createdAtMillis: a.created_at_ms,
    updatedAtMillis: a.updated_at_ms,
    ...a.expires_at_ms === void 0 ? {} : { expiresAtMillis: a.expires_at_ms }
  };
}
function Lb(a) {
  return (!$i(a) || !Lo(a.audience) || !$i(a.grant) || typeof a.grant.resource != "string" || !Cm.test(a.grant.resource) || typeof a.grant.action != "string" || !Cm.test(a.grant.action)) && Ii(), { audience: a.audience, grant: { resource: a.grant.resource, action: a.grant.action } };
}
function Lo(a) {
  return typeof a == "string" && Nb.test(a);
}
function ih(a, o, c) {
  return typeof a == "string" && a.length >= o && a.length <= c && !/[\u0000\r\n]/.test(a);
}
function Ys(a) {
  return typeof a == "number" && Number.isSafeInteger(a) && a > 0;
}
function $i(a) {
  return typeof a == "object" && a !== null && !Array.isArray(a);
}
function Ii() {
  throw new Lt(502, "invalid_response");
}
var Bb = Object.defineProperty, kt = (a, o) => Bb(a, "name", { value: o, configurable: !0 });
// @__NO_SIDE_EFFECTS__
function Gb(a, o) {
  const c = C.createContext(o);
  c.displayName = a + "Context";
  const r = /* @__PURE__ */ kt((d) => {
    const { children: p, ...v } = d, h = C.useMemo(() => v, Object.values(v));
    return /* @__PURE__ */ x.jsx(c.Provider, { value: h, children: p });
  }, "Provider");
  r.displayName = a + "Provider";
  function s(d, p = {}) {
    const { optional: v = !1 } = p, h = C.useContext(c);
    if (h) return h;
    if (o !== void 0) return o;
    if (!v)
      throw new Error(`\`${d}\` must be used within \`${a}\``);
  }
  return kt(s, "useContext"), [r, s];
}
kt(Gb, "createContext");
// @__NO_SIDE_EFFECTS__
function Cf(a, o = []) {
  let c = [];
  function r(d, p) {
    const v = C.createContext(p);
    v.displayName = d + "Context";
    const h = c.length;
    c = [...c, p];
    const S = /* @__PURE__ */ kt((m) => {
      var B;
      const { scope: _, children: D, ...j } = m, H = ((B = _ == null ? void 0 : _[a]) == null ? void 0 : B[h]) || v, U = C.useMemo(() => j, Object.values(j));
      return /* @__PURE__ */ x.jsx(H.Provider, { value: U, children: D });
    }, "Provider");
    S.displayName = d + "Provider";
    function b(m, _, D = {}) {
      var B;
      const { optional: j = !1 } = D, H = ((B = _ == null ? void 0 : _[a]) == null ? void 0 : B[h]) || v, U = C.useContext(H);
      if (U) return U;
      if (p !== void 0) return p;
      if (!j)
        throw new Error(`\`${m}\` must be used within \`${d}\``);
    }
    return kt(b, "useContext"), [S, b];
  }
  kt(r, "createContext");
  const s = /* @__PURE__ */ kt(() => {
    const d = c.map((p) => C.createContext(p));
    return /* @__PURE__ */ kt(function(v) {
      const h = (v == null ? void 0 : v[a]) || d;
      return C.useMemo(
        () => ({ [`__scope${a}`]: { ...v, [a]: h } }),
        [v, h]
      );
    }, "useScope");
  }, "createScope");
  return s.scopeName = a, [r, uh(s, ...o)];
}
kt(Cf, "createContextScope");
function uh(...a) {
  const o = a[0];
  if (a.length === 1) return o;
  const c = /* @__PURE__ */ kt(() => {
    const r = a.map((s) => ({
      useScope: s(),
      scopeName: s.scopeName
    }));
    return /* @__PURE__ */ kt(function(d) {
      const p = r.reduce((v, { useScope: h, scopeName: S }) => {
        const m = h(d)[`__scope${S}`];
        return { ...v, ...m };
      }, {});
      return C.useMemo(() => ({ [`__scope${o.scopeName}`]: p }), [p]);
    }, "useComposedScopes");
  }, "createScope");
  return c.scopeName = o.scopeName, c;
}
kt(uh, "composeContextScopes");
var qb = Object.defineProperty, Ef = (a, o) => qb(a, "name", { value: o, configurable: !0 });
function lf(a, o) {
  if (typeof a == "function")
    return a(o);
  a != null && (a.current = o);
}
Ef(lf, "setRef");
function oh(...a) {
  return (o) => {
    let c = !1;
    const r = a.map((s) => {
      const d = lf(s, o);
      return !c && typeof d == "function" && (c = !0), d;
    });
    if (c)
      return () => {
        for (let s = 0; s < r.length; s++) {
          const d = r[s];
          typeof d == "function" ? d() : lf(a[s], null);
        }
      };
  };
}
Ef(oh, "composeRefs");
function Kn(...a) {
  return C.useCallback(oh(...a), a);
}
Ef(Kn, "useComposedRefs");
var rh = !!(typeof window < "u" && window.document && window.document.createElement), Yb = Object.defineProperty, $a = (a, o) => Yb(a, "name", { value: o, configurable: !0 });
function En(a, o, { checkForDefaultPrevented: c = !0 } = {}) {
  return /* @__PURE__ */ $a(function(s) {
    if (a == null || a(s), c === !1 || !s || !s.defaultPrevented)
      return o == null ? void 0 : o(s);
  }, "handleEvent");
}
$a(En, "composeEventHandlers");
function Kb(a) {
  var o;
  if (!rh)
    throw new Error("Cannot access window outside of the DOM");
  return ((o = a == null ? void 0 : a.ownerDocument) == null ? void 0 : o.defaultView) ?? window;
}
$a(Kb, "getOwnerWindow");
function af(a) {
  if (!rh)
    throw new Error("Cannot access document outside of the DOM");
  return (a == null ? void 0 : a.ownerDocument) ?? document;
}
$a(af, "getOwnerDocument");
function ch(a, o = !1) {
  const { activeElement: c } = af(a);
  if (!(c != null && c.nodeName))
    return null;
  if (sh(c) && c.contentDocument)
    return ch(c.contentDocument.body, o);
  if (o) {
    const r = c.getAttribute("aria-activedescendant");
    if (r) {
      const s = af(c).getElementById(r);
      if (s)
        return s;
    }
  }
  return c;
}
$a(ch, "getActiveElement");
function sh(a) {
  return a.tagName === "IFRAME";
}
$a(sh, "isFrame");
var un = globalThis != null && globalThis.document ? C.useLayoutEffect : () => {
}, Xb = Object.defineProperty, Qb = (a, o) => Xb(a, "name", { value: o, configurable: !0 }), Zb = kl[" useId ".trim().toString()] || (() => {
}), Fb = 0;
function qo(a) {
  const [o, c] = C.useState(Zb());
  return un(() => {
    a || c((r) => r ?? String(Fb++));
  }, [a]), a || (o ? `radix-${o}` : "");
}
Qb(qo, "useId");
var $b = Object.defineProperty, Ib = (a, o) => $b(a, "name", { value: o, configurable: !0 }), Rm = kl[" useEffectEvent ".trim().toString()], Tm = kl[" useInsertionEffect ".trim().toString()];
function fh(a) {
  if (typeof Rm == "function")
    return Rm(a);
  const o = C.useRef(() => {
    throw new Error("Cannot call an event handler while rendering.");
  });
  return typeof Tm == "function" ? Tm(() => {
    o.current = a;
  }) : un(() => {
    o.current = a;
  }), C.useMemo(() => ((...c) => {
    var r;
    return (r = o.current) == null ? void 0 : r.call(o, ...c);
  }), []);
}
Ib(fh, "useEffectEvent");
var kb = Object.defineProperty, Ji = (a, o) => kb(a, "name", { value: o, configurable: !0 }), Jb = kl[" useInsertionEffect ".trim().toString()] || un;
function dh({
  prop: a,
  defaultProp: o,
  onChange: c = /* @__PURE__ */ Ji(() => {
  }, "onChange"),
  caller: r
}) {
  const [s, d, p] = gh({
    defaultProp: o,
    onChange: c
  }), v = a !== void 0, h = v ? a : s, S = C.useCallback(
    (b) => {
      var m;
      if (v) {
        const _ = ph(b) ? b(a) : b;
        _ !== a && ((m = p.current) == null || m.call(p, _));
      } else
        d(b);
    },
    [v, a, d, p]
  );
  return [h, S];
}
Ji(dh, "useControllableState");
function gh({
  defaultProp: a,
  onChange: o
}) {
  const [c, r] = C.useState(a), s = C.useRef(c), d = C.useRef(o);
  return Jb(() => {
    d.current = o;
  }, [o]), C.useEffect(() => {
    var p;
    s.current !== c && ((p = d.current) == null || p.call(d, c), s.current = c);
  }, [c, s]), [c, r, d];
}
Ji(gh, "useUncontrolledState");
function ph(a) {
  return typeof a == "function";
}
Ji(ph, "isFunction");
var Om = Symbol("RADIX:SYNC_STATE");
function Pb(a, o, c, r) {
  const { prop: s, defaultProp: d, onChange: p, caller: v } = o, h = s !== void 0, S = fh(p), b = [{ ...c, state: d }];
  r && b.push(r);
  const [m, _] = C.useReducer(
    (U, B) => {
      if (B.type === Om)
        return { ...U, state: B.state };
      const Z = a(U, B);
      return h && !Object.is(Z.state, U.state) && S(Z.state), Z;
    },
    ...b
  ), D = m.state, j = C.useRef(D);
  C.useEffect(() => {
    j.current !== D && (j.current = D, h || S(D));
  }, [D, j, h]);
  const H = C.useMemo(() => s !== void 0 ? { ...m, state: s } : m, [m, s]);
  return C.useEffect(() => {
    h && !Object.is(s, m.state) && _({ type: Om, state: s });
  }, [s, m.state, h]), [H, _];
}
Ji(Pb, "useControllableStateReducer");
var vh = Ym(), Wb = Object.defineProperty, mh = (a, o) => Wb(a, "name", { value: o, configurable: !0 });
function ex(a) {
  return !(!a || {}.toString.call(a) !== "[object Function]");
}
mh(ex, "isFunction");
function hh(a) {
  return typeof a == "object" && a !== null && "then" in a;
}
mh(hh, "isPromiseLike");
var tx = Object.defineProperty, yh = (a, o) => tx(a, "name", { value: o, configurable: !0 }), wm = kl[" use ".trim().toString()], nx = Symbol.for("react.lazy");
function _f(a) {
  return a != null && typeof a == "object" && "$$typeof" in a && a.$$typeof === nx && "_payload" in a && hh(a._payload);
}
yh(_f, "isLazyComponent");
function Sh(a) {
  let o = a;
  for (; _f(o) && typeof wm == "function"; )
    o = wm(o._payload);
  return o;
}
yh(Sh, "useUnwrappedLazy");
var lx = Object.defineProperty, _n = (a, o) => lx(a, "name", { value: o, configurable: !0 }), Am = kl[" use ".trim().toString()];
// @__NO_SIDE_EFFECTS__
function Rf(a) {
  const o = C.forwardRef((c, r) => {
    let { children: s, ...d } = c, p = null, v = !1;
    const h = [];
    s = Sh(s), C.Children.forEach(s, (_) => {
      var D;
      if (Eh(_)) {
        v = !0;
        const j = _;
        let H = "child" in j.props ? j.props.child : j.props.children;
        for (; _f(H) && typeof Am == "function"; )
          H = Am(H._payload);
        p = ix(j, H), h.push((D = p == null ? void 0 : p.props) == null ? void 0 : D.children);
      } else
        h.push(_);
    }), p ? p = C.cloneElement(p, void 0, h) : (
      // A `Slottable` was found but it didn't resolve to a single element (e.g.
      // it wrapped multiple elements, text, or a render-prop `child` that
      // wasn't an element). Don't fall back to treating the `Slottable` wrapper
      // itself as the slot target — throw a descriptive error below instead.
      !v && C.Children.count(s) === 1 && C.isValidElement(s) && (p = s)
    );
    const S = p ? Ch(p) : void 0, b = Kn(r, S);
    if (!p) {
      if (s || s === 0)
        throw new Error(
          v ? ox(a) : ux(a)
        );
      return s;
    }
    const m = xh(d, p.props ?? {});
    return p.type !== C.Fragment && (m.ref = r ? b : S), C.cloneElement(p, m);
  });
  return o.displayName = `${a}.Slot`, o;
}
_n(Rf, "createSlot");
var bh = Symbol.for("radix.slottable");
// @__NO_SIDE_EFFECTS__
function ax(a) {
  const o = /* @__PURE__ */ _n((c) => "child" in c ? c.children(c.child) : c.children, "Slottable");
  return o.displayName = `${a}.Slottable`, o.__radixId = bh, o;
}
_n(ax, "createSlottable");
var ix = /* @__PURE__ */ _n((a, o) => "child" in a.props ? C.isValidElement(o) ? C.cloneElement(o, void 0, a.props.children(o.props.children)) : null : C.isValidElement(o) ? o : null, "getSlottableElementFromSlottable");
function xh(a, o) {
  const c = { ...o };
  for (const r in o) {
    const s = a[r], d = o[r];
    /^on[A-Z]/.test(r) ? s && d ? c[r] = (...v) => {
      const h = d(...v);
      return s(...v), h;
    } : s && (c[r] = s) : r === "style" ? c[r] = { ...s, ...d } : r === "className" ? c[r] = [s, d].filter(Boolean).join(" ") : r === "aria-describedby" && (c[r] = _h(d, s));
  }
  return { ...a, ...c };
}
_n(xh, "mergeProps");
function Ch(a) {
  var r, s;
  let o = (r = Object.getOwnPropertyDescriptor(a.props, "ref")) == null ? void 0 : r.get, c = o && "isReactWarning" in o && o.isReactWarning;
  return c ? a.ref : (o = (s = Object.getOwnPropertyDescriptor(a, "ref")) == null ? void 0 : s.get, c = o && "isReactWarning" in o && o.isReactWarning, c ? a.props.ref : a.props.ref || a.ref);
}
_n(Ch, "getElementRef");
function Eh(a) {
  return C.isValidElement(a) && typeof a.type == "function" && "__radixId" in a.type && a.type.__radixId === bh;
}
_n(Eh, "isSlottable");
function _h(...a) {
  const o = /* @__PURE__ */ new Set();
  for (const c of a)
    if (typeof c == "string")
      for (const r of String(c).trim().split(/\s+/))
        r && o.add(r);
  return o.size > 0 ? Array.from(o).join(" ") : void 0;
}
_n(_h, "concatAriaDescribedby");
var ux = /* @__PURE__ */ _n((a) => `${a} failed to slot onto its children. Expected a single React element child or \`Slottable\`.`, "createSlotError"), ox = /* @__PURE__ */ _n((a) => `${a} failed to slot onto its \`Slottable\`. Expected \`Slottable\` to receive a single React element child.`, "createSlottableError"), rx = Object.defineProperty, cx = (a, o) => rx(a, "name", { value: o, configurable: !0 }), sx = [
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
], Tl = sx.reduce((a, o) => {
  const c = /* @__PURE__ */ Rf(`Primitive.${o}`), r = C.forwardRef((s, d) => {
    const { asChild: p, ...v } = s, h = p ? c : o;
    return typeof window < "u" && (window[Symbol.for("radix-ui")] = !0), /* @__PURE__ */ x.jsx(h, { ...v, ref: d });
  });
  return r.displayName = `Primitive.${o}`, { ...a, [o]: r };
}, {});
function Rh(a, o) {
  a && vh.flushSync(() => a.dispatchEvent(o));
}
cx(Rh, "dispatchDiscreteCustomEvent");
var fx = Object.defineProperty, dx = (a, o) => fx(a, "name", { value: o, configurable: !0 }), Dm = kl[" useInsertionEffect ".trim().toString()];
function Fa(a) {
  const o = C.useRef(a);
  return typeof Dm == "function" ? Dm(() => {
    o.current = a;
  }) : un(() => {
    o.current = a;
  }), C.useMemo(() => ((...c) => {
    var r;
    return (r = o.current) == null ? void 0 : r.call(o, ...c);
  }), []);
}
dx(Fa, "useCallbackRef");
var gx = Object.defineProperty, Ie = (a, o) => gx(a, "name", { value: o, configurable: !0 }), uf = "dismissableLayer.update", px = "dismissableLayer.pointerDownOutside", vx = "dismissableLayer.focusOutside", zm, Th = C.createContext({
  layers: /* @__PURE__ */ new Set(),
  layersWithOutsidePointerEventsDisabled: /* @__PURE__ */ new Set(),
  branches: /* @__PURE__ */ new Set(),
  // Outside elements that belong to a layer's own dismiss affordance (eg, a
  // dialog overlay). Pressing them should dismiss the layer regardless of
  // whether or not they stop propagation.
  //
  // See https://github.com/radix-ui/primitives/issues/3346
  dismissableSurfaces: /* @__PURE__ */ new Set()
}), mx = /* @__PURE__ */ C.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Ie(function(o, c) {
    const {
      disableOutsidePointerEvents: r = !1,
      deferPointerDownOutside: s = !1,
      onEscapeKeyDown: d,
      onPointerDownOutside: p,
      onFocusOutside: v,
      onInteractOutside: h,
      onDismiss: S,
      ...b
    } = o, m = C.useContext(Th), [_, D] = C.useState(null), j = (_ == null ? void 0 : _.ownerDocument) ?? (globalThis == null ? void 0 : globalThis.document), [, H] = C.useState({}), U = Kn(c, D), B = Array.from(m.layers), [Z] = [
      ...m.layersWithOutsidePointerEventsDisabled
    ].slice(-1), K = Z ? B.indexOf(Z) : -1, P = _ ? B.indexOf(_) : -1, N = m.layersWithOutsidePointerEventsDisabled.size > 0 || r, Y = P >= K, q = C.useRef(!1), F = wh(
      (ge) => {
        p == null || p(ge), h == null || h(ge), ge.defaultPrevented || S == null || S();
      },
      {
        ownerDocument: j,
        deferPointerDownOutside: s,
        isDeferredPointerDownOutsideRef: q,
        dismissableSurfaces: m.dismissableSurfaces,
        shouldHandlePointerDownOutside: C.useCallback(
          (ge) => {
            if (!(ge instanceof Node))
              return !1;
            const ct = [...m.branches].some(
              (_t) => _t.contains(ge)
            );
            return Y && !ct;
          },
          [m.branches, Y]
        )
      }
    ), se = Ah((ge) => {
      if (s && q.current)
        return;
      const ct = ge.target;
      [...m.branches].some((Ve) => Ve.contains(ct)) || (v == null || v(ge), h == null || h(ge), ge.defaultPrevented || S == null || S());
    }, j), Ee = _ ? P === B.length - 1 : !1, Ne = Fa((ge) => {
      ge.key === "Escape" && (ge.isComposing || ge.keyCode === 229 || (d == null || d(ge), !ge.defaultPrevented && S && (ge.preventDefault(), S())));
    });
    return C.useEffect(() => {
      if (Ee)
        return j.addEventListener("keydown", Ne, { capture: !0 }), () => j.removeEventListener("keydown", Ne, { capture: !0 });
    }, [j, Ee, Ne]), C.useEffect(() => {
      if (_)
        return r && (m.layersWithOutsidePointerEventsDisabled.size === 0 && (zm = j.body.style.pointerEvents, j.body.style.pointerEvents = "none"), m.layersWithOutsidePointerEventsDisabled.add(_)), m.layers.add(_), of(), () => {
          r && (m.layersWithOutsidePointerEventsDisabled.delete(_), m.layersWithOutsidePointerEventsDisabled.size === 0 && (j.body.style.pointerEvents = zm));
        };
    }, [_, j, r, m]), C.useEffect(() => () => {
      _ && (m.layers.delete(_), m.layersWithOutsidePointerEventsDisabled.delete(_), of());
    }, [_, m]), C.useEffect(() => {
      const ge = /* @__PURE__ */ Ie(() => H({}), "handleUpdate");
      return document.addEventListener(uf, ge), () => document.removeEventListener(uf, ge);
    }, []), /* @__PURE__ */ x.jsx(
      Tl.div,
      {
        ...b,
        ref: U,
        style: {
          pointerEvents: N ? Y ? "auto" : "none" : void 0,
          ...o.style
        },
        onFocusCapture: En(o.onFocusCapture, se.onFocusCapture),
        onBlurCapture: En(o.onBlurCapture, se.onBlurCapture),
        onPointerDownCapture: En(
          o.onPointerDownCapture,
          F.onPointerDownCapture
        )
      }
    );
  }, "DismissableLayer")
), Mm = /* @__PURE__ */ Ie(() => {
}, "NOOP_CLICK_LISTENER_FOR_IOS_SAFARI_TAPS");
function Oh() {
  const a = C.useContext(Th), [o, c] = C.useState(null);
  return C.useEffect(() => {
    if (o)
      return a.dismissableSurfaces.add(o), o.addEventListener("click", Mm), () => {
        a.dismissableSurfaces.delete(o), o.removeEventListener("click", Mm);
      };
  }, [o, a.dismissableSurfaces]), c;
}
Ie(Oh, "useDismissableLayerSurface");
var hx = /* @__PURE__ */ Ie(() => !0, "IS_TRUE");
function wh(a, o) {
  const {
    ownerDocument: c = globalThis == null ? void 0 : globalThis.document,
    deferPointerDownOutside: r = !1,
    isDeferredPointerDownOutsideRef: s,
    dismissableSurfaces: d,
    shouldHandlePointerDownOutside: p = hx
  } = o, v = Fa(a), h = C.useRef(!1), S = C.useRef(!1), b = C.useRef(/* @__PURE__ */ new Map()), m = C.useRef((_) => {
  });
  return C.useEffect(() => {
    let _ = !0;
    const D = /* @__PURE__ */ new Set();
    function j() {
      S.current = !1, s.current = !1, b.current.clear();
    }
    Ie(j, "resetOutsideInteraction");
    function H() {
      return Array.from(b.current.values()).some(Boolean);
    }
    Ie(H, "isOutsideInteractionIntercepted");
    function U(N) {
      if (!S.current)
        return;
      const Y = N.target;
      if (Y instanceof Node && [...d].some((F) => F.contains(Y)) || b.current.set(N.type, !0), N.type === "click") {
        const F = window.setTimeout(() => {
          D.delete(F), S.current && m.current(N);
        }, 0);
        D.add(F);
      }
    }
    Ie(U, "handleInteractionCapture");
    function B(N) {
      S.current && b.current.set(N.type, !1);
    }
    Ie(B, "handleInteractionBubble");
    const Z = /* @__PURE__ */ Ie((N) => {
      if (N.target && !h.current) {
        let Y = function() {
          c.removeEventListener("click", m.current);
          const F = H();
          j(), F || Tf(
            px,
            v,
            q,
            { discrete: !0 }
          );
        };
        if (Ie(Y, "handleAndDispatchPointerDownOutsideEvent"), !p(N.target)) {
          c.removeEventListener("click", m.current), j(), h.current = !1;
          return;
        }
        const q = { originalEvent: N };
        S.current = !0, s.current = r && N.button === 0, b.current.clear(), !r || N.button !== 0 ? Y() : (c.removeEventListener("click", m.current), m.current = (F) => {
          if (F.isTrusted) {
            Y();
            return;
          }
          queueMicrotask(() => {
            _ && S.current && Y();
          });
        }, c.addEventListener("click", m.current, { once: !0 }));
      } else
        c.removeEventListener("click", m.current), j();
      h.current = !1;
    }, "handlePointerDown"), K = [
      "pointerup",
      "mousedown",
      "mouseup",
      "touchstart",
      "touchend",
      "click"
    ];
    for (const N of K)
      c.addEventListener(N, U, !0), c.addEventListener(N, B);
    const P = window.setTimeout(() => {
      D.delete(P), c.addEventListener("pointerdown", Z);
    }, 0);
    return D.add(P), () => {
      _ = !1, j();
      for (const N of D)
        window.clearTimeout(N);
      c.removeEventListener("pointerdown", Z), c.removeEventListener("click", m.current);
      for (const N of K)
        c.removeEventListener(N, U, !0), c.removeEventListener(N, B);
    };
  }, [
    c,
    v,
    r,
    s,
    d,
    p
  ]), {
    // ensures we check React component tree (not just DOM tree)
    onPointerDownCapture: /* @__PURE__ */ Ie(() => h.current = !0, "onPointerDownCapture")
  };
}
Ie(wh, "usePointerDownOutside");
function Ah(a, o = globalThis == null ? void 0 : globalThis.document) {
  const c = Fa(a), r = C.useRef(!1);
  return C.useEffect(() => {
    const s = /* @__PURE__ */ Ie((d) => {
      d.target && !r.current && Tf(vx, c, { originalEvent: d }, {
        discrete: !1
      });
    }, "handleFocus");
    return o.addEventListener("focusin", s), () => o.removeEventListener("focusin", s);
  }, [o, c]), {
    onFocusCapture: /* @__PURE__ */ Ie(() => r.current = !0, "onFocusCapture"),
    onBlurCapture: /* @__PURE__ */ Ie(() => r.current = !1, "onBlurCapture")
  };
}
Ie(Ah, "useFocusOutside");
function of() {
  const a = new CustomEvent(uf);
  document.dispatchEvent(a);
}
Ie(of, "dispatchUpdate");
function Tf(a, o, c, { discrete: r }) {
  const s = c.originalEvent.target, d = new CustomEvent(a, { bubbles: !1, cancelable: !0, detail: c });
  o && s.addEventListener(a, o, { once: !0 }), r ? Rh(s, d) : s.dispatchEvent(d);
}
Ie(Tf, "handleAndDispatchCustomEvent");
var yx = Object.defineProperty, Fe = (a, o) => yx(a, "name", { value: o, configurable: !0 }), Ks = "focusScope.autoFocusOnMount", Xs = "focusScope.autoFocusOnUnmount", Nm = { bubbles: !1, cancelable: !0 }, Sx = /* @__PURE__ */ C.forwardRef(
  /* @__PURE__ */ Fe(function(o, c) {
    const {
      loop: r = !1,
      trapped: s = !1,
      branches: d,
      onMountAutoFocus: p,
      onUnmountAutoFocus: v,
      ...h
    } = o, [S, b] = C.useState(null), m = Fa(p), _ = Fa(v), D = C.useRef(null), j = Kn(c, b), H = C.useRef(d);
    C.useEffect(() => {
      H.current = d;
    });
    const U = C.useCallback(
      (K) => {
        if (!K)
          return !1;
        if (S != null && S.contains(K))
          return !0;
        const P = H.current;
        return P ? P.some((N) => N.contains(K)) : !1;
      },
      [S]
    ), B = C.useRef({
      paused: !1,
      pause() {
        this.paused = !0;
      },
      resume() {
        this.paused = !1;
      }
    }).current;
    C.useEffect(() => {
      if (!s)
        return;
      function K(q) {
        if (B.paused || !S)
          return;
        const F = q.target;
        U(F) ? D.current = F : qn(D.current, { select: !0 });
      }
      Fe(K, "handleFocusIn");
      function P(q) {
        if (B.paused || !S)
          return;
        const F = q.relatedTarget;
        F !== null && (U(F) || qn(D.current, { select: !0 }));
      }
      Fe(P, "handleFocusOut");
      function N(q) {
        if (document.activeElement === document.body && !U(D.current)) {
          for (const se of q)
            if (se.removedNodes.length > 0) {
              qn(S);
              return;
            }
        }
      }
      Fe(N, "handleMutations"), document.addEventListener("focusin", K), document.addEventListener("focusout", P);
      const Y = new MutationObserver(N);
      return S && Y.observe(S, { childList: !0, subtree: !0 }), () => {
        document.removeEventListener("focusin", K), document.removeEventListener("focusout", P), Y.disconnect();
      };
    }, [s, S, B.paused, U]), C.useEffect(() => {
      if (S) {
        jm.add(B);
        const K = document.activeElement;
        if (!S.contains(K)) {
          const N = new CustomEvent(Ks, Nm);
          S.addEventListener(Ks, m), S.dispatchEvent(N), N.defaultPrevented || (Nh(Lh(Of(S)), { select: !0 }), document.activeElement === K && qn(S));
        }
        return () => {
          S.removeEventListener(Ks, m);
          const N = S.ownerDocument, Y = CustomEvent;
          setTimeout(() => {
            const q = new Y(Xs, Nm);
            S.addEventListener(Xs, _), S.dispatchEvent(q), q.defaultPrevented || qn(K ?? N.body, { select: !0 }), S.removeEventListener(Xs, _), jm.remove(B);
          }, 0);
        };
      }
    }, [S, m, _, B]);
    const Z = C.useCallback(
      (K) => {
        if (!r && !s || B.paused || K.nativeEvent.isComposing || K.keyCode === 229)
          return;
        const P = K.key === "Tab" && !K.altKey && !K.ctrlKey && !K.metaKey, N = document.activeElement;
        if (P && N) {
          const Y = K.currentTarget, [q, F] = jh(Y);
          q && F ? !K.shiftKey && N === F ? (K.preventDefault(), r && qn(q, { select: !0 })) : K.shiftKey && N === q && (K.preventDefault(), r && qn(F, { select: !0 })) : N === Y && K.preventDefault();
        }
      },
      [r, s, B.paused]
    );
    return /* @__PURE__ */ x.jsx(Tl.div, { tabIndex: -1, ...h, ref: j, onKeyDown: Z });
  }, "FocusScope")
), Dh = C.createContext(null);
function zh({ registry: a, children: o }) {
  return a ? /* @__PURE__ */ x.jsx(Dh.Provider, { value: a, children: o }) : o;
}
Fe(zh, "FocusScopeBranchProvider");
function Mh() {
  const [a, o] = C.useState([]), c = C.useMemo(
    () => ({
      add: /* @__PURE__ */ Fe((r) => o((s) => s.includes(r) ? s : [...s, r]), "add"),
      remove: /* @__PURE__ */ Fe((r) => o((s) => s.filter((d) => d !== r)), "remove")
    }),
    []
  );
  return { nodes: a, registry: c };
}
Fe(Mh, "useFocusScopeBranchRegistry");
function bx(a) {
  const o = C.useContext(Dh);
  C.useEffect(() => {
    if (!(!a || !o))
      return o.add(a), () => o.remove(a);
  }, [a, o]);
}
Fe(bx, "useFocusScopeBranch");
function Nh(a, { select: o = !1 } = {}) {
  const c = document.activeElement;
  for (const r of a)
    if (qn(r, { select: o }), document.activeElement !== c) return;
}
Fe(Nh, "focusFirst");
function jh(a) {
  const o = Of(a), c = rf(o, a), r = rf(o.reverse(), a);
  return [c, r];
}
Fe(jh, "getTabbableEdges");
function Of(a) {
  const o = [], r = a.ownerDocument.createTreeWalker(a, NodeFilter.SHOW_ELEMENT, {
    acceptNode: /* @__PURE__ */ Fe((s) => {
      const d = s.tagName === "INPUT" && s.type === "hidden";
      return s.disabled || s.hidden || d ? NodeFilter.FILTER_SKIP : s.tabIndex >= 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
    }, "acceptNode")
  });
  for (; r.nextNode(); )
    o.push(r.currentNode);
  return o;
}
Fe(Of, "getTabbableCandidates");
function rf(a, o) {
  const c = typeof o.checkVisibility == "function" && o.checkVisibility({ checkVisibilityCSS: !0 });
  for (const r of a)
    if (!(c ? !r.checkVisibility({ checkVisibilityCSS: !0 }) : Hh(r, { upTo: o })))
      return r;
}
Fe(rf, "findVisible");
function Hh(a, { upTo: o }) {
  if (getComputedStyle(a).visibility === "hidden") return !0;
  for (; a; ) {
    if (o !== void 0 && a === o) return !1;
    if (getComputedStyle(a).display === "none") return !0;
    a = a.parentElement;
  }
  return !1;
}
Fe(Hh, "isHidden");
function Uh(a) {
  return a.tagName === "INPUT" && typeof a.select == "function";
}
Fe(Uh, "isSelectableInput");
function qn(a, { select: o = !1 } = {}) {
  if (a && a.focus) {
    const r = (a.ownerDocument ?? document).activeElement;
    a.focus({ preventScroll: !0 }), a !== r && Uh(a) && o && a.select();
  }
}
Fe(qn, "focus");
var jm = Vh();
function Vh() {
  let a = [];
  return {
    add(o) {
      const c = a[0];
      o !== c && (c == null || c.pause()), a = cf(a, o), a.unshift(o);
    },
    remove(o) {
      var c;
      a = cf(a, o), (c = a[0]) == null || c.resume();
    }
  };
}
Fe(Vh, "createFocusScopesStack");
function cf(a, o) {
  const c = [...a], r = c.indexOf(o);
  return r !== -1 && c.splice(r, 1), c;
}
Fe(cf, "arrayRemove");
function Lh(a) {
  return a.filter((o) => o.tagName !== "A");
}
Fe(Lh, "removeLinks");
var xx = Object.defineProperty, Cx = (a, o) => xx(a, "name", { value: o, configurable: !0 }), Ex = /* @__PURE__ */ C.forwardRef(
  /* @__PURE__ */ Cx(function(o, c) {
    var h;
    const { container: r, ...s } = o, [d, p] = C.useState(!1);
    un(() => p(!0), []);
    const v = r || d && ((h = globalThis == null ? void 0 : globalThis.document) == null ? void 0 : h.body);
    return v ? vh.createPortal(/* @__PURE__ */ x.jsx(Tl.div, { ...s, ref: c }), v) : null;
  }, "Portal")
), _x = Object.defineProperty, Yn = (a, o) => _x(a, "name", { value: o, configurable: !0 });
function Bh(a, o) {
  return C.useReducer((c, r) => o[c][r] ?? c, a);
}
Yn(Bh, "useStateMachine");
var wf = /* @__PURE__ */ Yn((a) => {
  const { present: o, children: c } = a, r = Gh(o), s = typeof c == "function" ? c({ present: r.isPresent }) : C.Children.only(c), d = qh(r.ref, Yh(s));
  return typeof c == "function" || r.isPresent ? C.cloneElement(s, { ref: d }) : null;
}, "Presence");
function Gh(a) {
  const [o, c] = C.useState(), r = C.useRef(null), s = C.useRef(a), d = C.useRef("none"), p = C.useRef(void 0), v = a ? "mounted" : "unmounted", [h, S] = Bh(v, {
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
  return C.useEffect(() => {
    h === "mounted" ? (d.current = p.current ?? Xa(r.current), p.current = void 0) : d.current = "none";
  }, [h]), un(() => {
    const b = r.current, m = s.current;
    if (m !== a) {
      const D = d.current, j = Xa(b);
      a ? (p.current = j, S("MOUNT")) : j === "none" || (b == null ? void 0 : b.display) === "none" ? S("UNMOUNT") : S(m && D !== j ? "ANIMATION_OUT" : "UNMOUNT"), s.current = a;
    }
  }, [a, S]), un(() => {
    if (o) {
      let b;
      const m = o.ownerDocument.defaultView ?? window, _ = /* @__PURE__ */ Yn((j) => {
        const U = Xa(r.current).includes(CSS.escape(j.animationName));
        if (j.target === o && U && (S("ANIMATION_END"), !s.current)) {
          const B = o.style.animationFillMode;
          o.style.animationFillMode = "forwards", b = m.setTimeout(() => {
            o.style.animationFillMode === "forwards" && (o.style.animationFillMode = B);
          });
        }
      }, "handleAnimationEnd"), D = /* @__PURE__ */ Yn((j) => {
        j.target === o && (d.current = Xa(r.current));
      }, "handleAnimationStart");
      return o.addEventListener("animationstart", D), o.addEventListener("animationcancel", _), o.addEventListener("animationend", _), () => {
        m.clearTimeout(b), o.removeEventListener("animationstart", D), o.removeEventListener("animationcancel", _), o.removeEventListener("animationend", _);
      };
    } else
      S("ANIMATION_END");
  }, [o, S]), {
    isPresent: ["mounted", "unmountSuspended"].includes(h),
    ref: C.useCallback((b) => {
      if (b) {
        const m = getComputedStyle(b);
        r.current = m, p.current = Xa(m);
      } else
        r.current = null;
      c(b);
    }, [])
  };
}
Yn(Gh, "usePresence");
function sf(a, o) {
  if (typeof a == "function")
    return a(o);
  a != null && (a.current = o);
}
Yn(sf, "setRef");
function qh(...a) {
  const o = C.useRef(a);
  return o.current = a, C.useCallback((c) => {
    const r = o.current;
    let s = !1;
    const d = r.map((p) => {
      const v = sf(p, c);
      return !s && typeof v == "function" && (s = !0), v;
    });
    if (s)
      return () => {
        for (let p = 0; p < d.length; p++) {
          const v = d[p];
          typeof v == "function" ? v() : sf(r[p], null);
        }
      };
  }, []);
}
Yn(qh, "useStableComposedRefs");
function Xa(a) {
  return (a == null ? void 0 : a.animationName) || "none";
}
Yn(Xa, "getAnimationName");
function Yh(a) {
  var r, s;
  let o = (r = Object.getOwnPropertyDescriptor(a.props, "ref")) == null ? void 0 : r.get, c = o && "isReactWarning" in o && o.isReactWarning;
  return c ? a.ref : (o = (s = Object.getOwnPropertyDescriptor(a, "ref")) == null ? void 0 : s.get, c = o && "isReactWarning" in o && o.isReactWarning, c ? a.props.ref : a.props.ref || a.ref);
}
Yn(Yh, "getElementRef");
var Rx = Object.defineProperty, Af = (a, o) => Rx(a, "name", { value: o, configurable: !0 }), Mo = 0, xn = null;
function Tx(a) {
  return Df(), a.children;
}
Af(Tx, "FocusGuards");
function Df() {
  C.useEffect(() => {
    xn || (xn = { start: ff(), end: ff() });
    const { start: a, end: o } = xn;
    return document.body.firstElementChild !== a && document.body.insertAdjacentElement("afterbegin", a), document.body.lastElementChild !== o && document.body.insertAdjacentElement("beforeend", o), Mo++, () => {
      Mo === 1 && (xn == null || xn.start.remove(), xn == null || xn.end.remove(), xn = null), Mo = Math.max(0, Mo - 1);
    };
  }, []);
}
Af(Df, "useFocusGuards");
function ff() {
  const a = document.createElement("span");
  return a.setAttribute("data-radix-focus-guard", ""), a.tabIndex = 0, a.style.outline = "none", a.style.opacity = "0", a.style.position = "fixed", a.style.pointerEvents = "none", a;
}
Af(ff, "createFocusGuard");
var Cn = function() {
  return Cn = Object.assign || function(o) {
    for (var c, r = 1, s = arguments.length; r < s; r++) {
      c = arguments[r];
      for (var d in c) Object.prototype.hasOwnProperty.call(c, d) && (o[d] = c[d]);
    }
    return o;
  }, Cn.apply(this, arguments);
};
function Kh(a, o) {
  var c = {};
  for (var r in a) Object.prototype.hasOwnProperty.call(a, r) && o.indexOf(r) < 0 && (c[r] = a[r]);
  if (a != null && typeof Object.getOwnPropertySymbols == "function")
    for (var s = 0, r = Object.getOwnPropertySymbols(a); s < r.length; s++)
      o.indexOf(r[s]) < 0 && Object.prototype.propertyIsEnumerable.call(a, r[s]) && (c[r[s]] = a[r[s]]);
  return c;
}
function Ox(a, o, c) {
  if (c || arguments.length === 2) for (var r = 0, s = o.length, d; r < s; r++)
    (d || !(r in o)) && (d || (d = Array.prototype.slice.call(o, 0, r)), d[r] = o[r]);
  return a.concat(d || Array.prototype.slice.call(o));
}
var Bo = "right-scroll-bar-position", Go = "width-before-scroll-bar", wx = "with-scroll-bars-hidden", Ax = "--removed-body-scroll-bar-size";
function Qs(a, o) {
  return typeof a == "function" ? a(o) : a && (a.current = o), a;
}
function Dx(a, o) {
  var c = C.useState(function() {
    return {
      // value
      value: a,
      // last callback
      callback: o,
      // "memoized" public interface
      facade: {
        get current() {
          return c.value;
        },
        set current(r) {
          var s = c.value;
          s !== r && (c.value = r, c.callback(r, s));
        }
      }
    };
  })[0];
  return c.callback = o, c.facade;
}
var zx = typeof window < "u" ? C.useLayoutEffect : C.useEffect, Hm = /* @__PURE__ */ new WeakMap();
function Mx(a, o) {
  var c = Dx(null, function(r) {
    return a.forEach(function(s) {
      return Qs(s, r);
    });
  });
  return zx(function() {
    var r = Hm.get(c);
    if (r) {
      var s = new Set(r), d = new Set(a), p = c.current;
      s.forEach(function(v) {
        d.has(v) || Qs(v, null);
      }), d.forEach(function(v) {
        s.has(v) || Qs(v, p);
      });
    }
    Hm.set(c, a);
  }, [a]), c;
}
function Nx(a) {
  return a;
}
function jx(a, o) {
  o === void 0 && (o = Nx);
  var c = [], r = !1, s = {
    read: function() {
      if (r)
        throw new Error("Sidecar: could not `read` from an `assigned` medium. `read` could be used only with `useMedium`.");
      return c.length ? c[c.length - 1] : a;
    },
    useMedium: function(d) {
      var p = o(d, r);
      return c.push(p), function() {
        c = c.filter(function(v) {
          return v !== p;
        });
      };
    },
    assignSyncMedium: function(d) {
      for (r = !0; c.length; ) {
        var p = c;
        c = [], p.forEach(d);
      }
      c = {
        push: function(v) {
          return d(v);
        },
        filter: function() {
          return c;
        }
      };
    },
    assignMedium: function(d) {
      r = !0;
      var p = [];
      if (c.length) {
        var v = c;
        c = [], v.forEach(d), p = c;
      }
      var h = function() {
        var b = p;
        p = [], b.forEach(d);
      }, S = function() {
        return Promise.resolve().then(h);
      };
      S(), c = {
        push: function(b) {
          p.push(b), S();
        },
        filter: function(b) {
          return p = p.filter(b), c;
        }
      };
    }
  };
  return s;
}
function Hx(a) {
  a === void 0 && (a = {});
  var o = jx(null);
  return o.options = Cn({ async: !0, ssr: !1 }, a), o;
}
var Xh = function(a) {
  var o = a.sideCar, c = Kh(a, ["sideCar"]);
  if (!o)
    throw new Error("Sidecar: please provide `sideCar` property to import the right car");
  var r = o.read();
  if (!r)
    throw new Error("Sidecar medium not found");
  return C.createElement(r, Cn({}, c));
};
Xh.isSideCarExport = !0;
function Ux(a, o) {
  return a.useMedium(o), Xh;
}
var Qh = Hx(), Zs = function() {
}, Ko = C.forwardRef(function(a, o) {
  var c = C.useRef(null), r = C.useState({
    onScrollCapture: Zs,
    onWheelCapture: Zs,
    onTouchMoveCapture: Zs
  }), s = r[0], d = r[1], p = a.forwardProps, v = a.children, h = a.className, S = a.removeScrollBar, b = a.enabled, m = a.shards, _ = a.sideCar, D = a.noRelative, j = a.noIsolation, H = a.inert, U = a.allowPinchZoom, B = a.as, Z = B === void 0 ? "div" : B, K = a.gapMode, P = Kh(a, ["forwardProps", "children", "className", "removeScrollBar", "enabled", "shards", "sideCar", "noRelative", "noIsolation", "inert", "allowPinchZoom", "as", "gapMode"]), N = _, Y = Mx([c, o]), q = Cn(Cn({}, P), s);
  return C.createElement(
    C.Fragment,
    null,
    b && C.createElement(N, { sideCar: Qh, removeScrollBar: S, shards: m, noRelative: D, noIsolation: j, inert: H, setCallbacks: d, allowPinchZoom: !!U, lockRef: c, gapMode: K }),
    p ? C.cloneElement(C.Children.only(v), Cn(Cn({}, q), { ref: Y })) : C.createElement(Z, Cn({}, q, { className: h, ref: Y }), v)
  );
});
Ko.defaultProps = {
  enabled: !0,
  removeScrollBar: !0,
  inert: !1
};
Ko.classNames = {
  fullWidth: Go,
  zeroRight: Bo
};
var Vx = function() {
  if (typeof __webpack_nonce__ < "u")
    return __webpack_nonce__;
};
function Lx() {
  if (!document)
    return null;
  var a = document.createElement("style");
  a.type = "text/css";
  var o = Vx();
  return o && a.setAttribute("nonce", o), a;
}
function Bx(a, o) {
  a.styleSheet ? a.styleSheet.cssText = o : a.appendChild(document.createTextNode(o));
}
function Gx(a) {
  var o = document.head || document.getElementsByTagName("head")[0];
  o.appendChild(a);
}
var qx = function() {
  var a = 0, o = null;
  return {
    add: function(c) {
      a == 0 && (o = Lx()) && (Bx(o, c), Gx(o)), a++;
    },
    remove: function() {
      a--, !a && o && (o.parentNode && o.parentNode.removeChild(o), o = null);
    }
  };
}, Yx = function() {
  var a = qx();
  return function(o, c) {
    C.useEffect(function() {
      return a.add(o), function() {
        a.remove();
      };
    }, [o && c]);
  };
}, Zh = function() {
  var a = Yx(), o = function(c) {
    var r = c.styles, s = c.dynamic;
    return a(r, s), null;
  };
  return o;
}, Kx = {
  left: 0,
  top: 0,
  right: 0,
  gap: 0
}, Fs = function(a) {
  return parseInt(a || "", 10) || 0;
}, Xx = function(a) {
  var o = window.getComputedStyle(document.body), c = o[a === "padding" ? "paddingLeft" : "marginLeft"], r = o[a === "padding" ? "paddingTop" : "marginTop"], s = o[a === "padding" ? "paddingRight" : "marginRight"];
  return [Fs(c), Fs(r), Fs(s)];
}, Qx = function(a) {
  if (a === void 0 && (a = "margin"), typeof window > "u")
    return Kx;
  var o = Xx(a), c = document.documentElement.clientWidth, r = window.innerWidth;
  return {
    left: o[0],
    top: o[1],
    right: o[2],
    gap: Math.max(0, r - c + o[2] - o[0])
  };
}, Zx = Zh(), Za = "data-scroll-locked", Fx = function(a, o, c, r) {
  var s = a.left, d = a.top, p = a.right, v = a.gap;
  return c === void 0 && (c = "margin"), `
  .`.concat(wx, ` {
   overflow: hidden `).concat(r, `;
   padding-right: `).concat(v, "px ").concat(r, `;
  }
  body[`).concat(Za, `] {
    overflow: hidden `).concat(r, `;
    overscroll-behavior: contain;
    `).concat([
    o && "position: relative ".concat(r, ";"),
    c === "margin" && `
    padding-left: `.concat(s, `px;
    padding-top: `).concat(d, `px;
    padding-right: `).concat(p, `px;
    margin-left:0;
    margin-top:0;
    margin-right: `).concat(v, "px ").concat(r, `;
    `),
    c === "padding" && "padding-right: ".concat(v, "px ").concat(r, ";")
  ].filter(Boolean).join(""), `
  }
  
  .`).concat(Bo, ` {
    right: `).concat(v, "px ").concat(r, `;
  }
  
  .`).concat(Go, ` {
    margin-right: `).concat(v, "px ").concat(r, `;
  }
  
  .`).concat(Bo, " .").concat(Bo, ` {
    right: 0 `).concat(r, `;
  }
  
  .`).concat(Go, " .").concat(Go, ` {
    margin-right: 0 `).concat(r, `;
  }
  
  body[`).concat(Za, `] {
    `).concat(Ax, ": ").concat(v, `px;
  }
`);
}, Um = function() {
  var a = parseInt(document.body.getAttribute(Za) || "0", 10);
  return isFinite(a) ? a : 0;
}, $x = function() {
  C.useEffect(function() {
    return document.body.setAttribute(Za, (Um() + 1).toString()), function() {
      var a = Um() - 1;
      a <= 0 ? document.body.removeAttribute(Za) : document.body.setAttribute(Za, a.toString());
    };
  }, []);
}, Ix = function(a) {
  var o = a.noRelative, c = a.noImportant, r = a.gapMode, s = r === void 0 ? "margin" : r;
  $x();
  var d = C.useMemo(function() {
    return Qx(s);
  }, [s]);
  return C.createElement(Zx, { styles: Fx(d, !o, s, c ? "" : "!important") });
}, df = !1;
if (typeof window < "u")
  try {
    var No = Object.defineProperty({}, "passive", {
      get: function() {
        return df = !0, !0;
      }
    });
    window.addEventListener("test", No, No), window.removeEventListener("test", No, No);
  } catch {
    df = !1;
  }
var Ya = df ? { passive: !1 } : !1, kx = function(a) {
  return a.tagName === "TEXTAREA";
}, Fh = function(a, o) {
  if (!(a instanceof Element))
    return !1;
  var c = window.getComputedStyle(a);
  return (
    // not-not-scrollable
    c[o] !== "hidden" && // contains scroll inside self
    !(c.overflowY === c.overflowX && !kx(a) && c[o] === "visible")
  );
}, Jx = function(a) {
  return Fh(a, "overflowY");
}, Px = function(a) {
  return Fh(a, "overflowX");
}, Vm = function(a, o) {
  var c = o.ownerDocument, r = o;
  do {
    typeof ShadowRoot < "u" && r instanceof ShadowRoot && (r = r.host);
    var s = $h(a, r);
    if (s) {
      var d = Ih(a, r), p = d[1], v = d[2];
      if (p > v)
        return !0;
    }
    r = r.parentNode;
  } while (r && r !== c.body);
  return !1;
}, Wx = function(a) {
  var o = a.scrollTop, c = a.scrollHeight, r = a.clientHeight;
  return [
    o,
    c,
    r
  ];
}, eC = function(a) {
  var o = a.scrollLeft, c = a.scrollWidth, r = a.clientWidth;
  return [
    o,
    c,
    r
  ];
}, $h = function(a, o) {
  return a === "v" ? Jx(o) : Px(o);
}, Ih = function(a, o) {
  return a === "v" ? Wx(o) : eC(o);
}, tC = function(a, o) {
  return a === "h" && o === "rtl" ? -1 : 1;
}, nC = function(a, o, c, r, s) {
  var d = tC(a, window.getComputedStyle(o).direction), p = d * r, v = c.target, h = o.contains(v), S = !1, b = p > 0, m = 0, _ = 0;
  do {
    if (!v)
      break;
    var D = Ih(a, v), j = D[0], H = D[1], U = D[2], B = H - U - d * j;
    (j || B) && $h(a, v) && (m += B, _ += j);
    var Z = v.parentNode;
    v = Z && Z.nodeType === Node.DOCUMENT_FRAGMENT_NODE ? Z.host : Z;
  } while (
    // portaled content
    !h && v !== document.body || // self content
    h && (o.contains(v) || o === v)
  );
  return (b && Math.abs(m) < 1 || !b && Math.abs(_) < 1) && (S = !0), S;
}, jo = function(a) {
  return "changedTouches" in a ? [a.changedTouches[0].clientX, a.changedTouches[0].clientY] : [0, 0];
}, Lm = function(a) {
  return [a.deltaX, a.deltaY];
}, Bm = function(a) {
  return a && "current" in a ? a.current : a;
}, lC = function(a, o) {
  return a[0] === o[0] && a[1] === o[1];
}, aC = function(a) {
  return `
  .block-interactivity-`.concat(a, ` {pointer-events: none;}
  .allow-interactivity-`).concat(a, ` {pointer-events: all;}
`);
}, iC = 0, Ka = [];
function uC(a) {
  var o = C.useRef([]), c = C.useRef([0, 0]), r = C.useRef(), s = C.useState(iC++)[0], d = C.useState(Zh)[0], p = C.useRef(a);
  C.useEffect(function() {
    p.current = a;
  }, [a]), C.useEffect(function() {
    if (a.inert) {
      document.body.classList.add("block-interactivity-".concat(s));
      var H = Ox([a.lockRef.current], (a.shards || []).map(Bm), !0).filter(Boolean);
      return H.forEach(function(U) {
        return U.classList.add("allow-interactivity-".concat(s));
      }), function() {
        document.body.classList.remove("block-interactivity-".concat(s)), H.forEach(function(U) {
          return U.classList.remove("allow-interactivity-".concat(s));
        });
      };
    }
  }, [a.inert, a.lockRef.current, a.shards]);
  var v = C.useCallback(function(H, U) {
    if ("touches" in H && H.touches.length === 2 || H.type === "wheel" && H.ctrlKey)
      return !p.current.allowPinchZoom;
    var B = jo(H), Z = c.current, K = "deltaX" in H ? H.deltaX : Z[0] - B[0], P = "deltaY" in H ? H.deltaY : Z[1] - B[1], N, Y = H.target, q = Math.abs(K) > Math.abs(P) ? "h" : "v";
    if ("touches" in H && q === "h" && Y.type === "range")
      return !1;
    var F = window.getSelection(), se = F && F.anchorNode, Ee = se ? se === Y || se.contains(Y) : !1;
    if (Ee)
      return !1;
    var Ne = Vm(q, Y);
    if (!Ne)
      return !0;
    if (Ne ? N = q : (N = q === "v" ? "h" : "v", Ne = Vm(q, Y)), !Ne)
      return !1;
    if (!r.current && "changedTouches" in H && (K || P) && (r.current = N), !N)
      return !0;
    var ge = r.current || N;
    return nC(ge, U, H, ge === "h" ? K : P);
  }, []), h = C.useCallback(function(H) {
    var U = H;
    if (!(!Ka.length || Ka[Ka.length - 1] !== d)) {
      var B = "deltaY" in U ? Lm(U) : jo(U), Z = o.current.filter(function(N) {
        return N.name === U.type && (N.target === U.target || U.target === N.shadowParent) && lC(N.delta, B);
      })[0];
      if (Z && Z.should) {
        U.cancelable && U.preventDefault();
        return;
      }
      if (!Z) {
        var K = (p.current.shards || []).map(Bm).filter(Boolean).filter(function(N) {
          return N.contains(U.target);
        }), P = K.length > 0 ? v(U, K[0]) : !p.current.noIsolation;
        P && U.cancelable && U.preventDefault();
      }
    }
  }, []), S = C.useCallback(function(H, U, B, Z) {
    var K = { name: H, delta: U, target: B, should: Z, shadowParent: oC(B) };
    o.current.push(K), setTimeout(function() {
      o.current = o.current.filter(function(P) {
        return P !== K;
      });
    }, 1);
  }, []), b = C.useCallback(function(H) {
    c.current = jo(H), r.current = void 0;
  }, []), m = C.useCallback(function(H) {
    S(H.type, Lm(H), H.target, v(H, a.lockRef.current));
  }, []), _ = C.useCallback(function(H) {
    S(H.type, jo(H), H.target, v(H, a.lockRef.current));
  }, []);
  C.useEffect(function() {
    return Ka.push(d), a.setCallbacks({
      onScrollCapture: m,
      onWheelCapture: m,
      onTouchMoveCapture: _
    }), document.addEventListener("wheel", h, Ya), document.addEventListener("touchmove", h, Ya), document.addEventListener("touchstart", b, Ya), function() {
      Ka = Ka.filter(function(H) {
        return H !== d;
      }), document.removeEventListener("wheel", h, Ya), document.removeEventListener("touchmove", h, Ya), document.removeEventListener("touchstart", b, Ya);
    };
  }, []);
  var D = a.removeScrollBar, j = a.inert;
  return C.createElement(
    C.Fragment,
    null,
    j ? C.createElement(d, { styles: aC(s) }) : null,
    D ? C.createElement(Ix, { noRelative: a.noRelative, gapMode: a.gapMode }) : null
  );
}
function oC(a) {
  for (var o = null; a !== null; )
    a instanceof ShadowRoot && (o = a.host, a = a.host), a = a.parentNode;
  return o;
}
const rC = Ux(Qh, uC);
var kh = C.forwardRef(function(a, o) {
  return C.createElement(Ko, Cn({}, a, { ref: o, sideCar: rC }));
});
kh.classNames = Ko.classNames;
var cC = Object.defineProperty, Xn = (a, o) => cC(a, "name", { value: o, configurable: !0 }), Qi = /* @__PURE__ */ new WeakMap(), Ho = /* @__PURE__ */ new WeakMap(), $s = 0, Is = /* @__PURE__ */ new Map(), sC = /* @__PURE__ */ new Set([
  //
  "link",
  "meta",
  "noscript",
  "script",
  "style",
  "template"
]), fC = "[aria-live], [data-radix-aria-hidden-exclude]", gf = "radix-aria-hidden-exclude-mount", pf = "radix-aria-hidden-exclude-unmount";
function dC(a) {
  a.dispatchEvent(new Event(gf, { bubbles: !0, composed: !0 }));
}
Xn(dC, "notifyExcludedElementMounted");
function gC(a) {
  a.dispatchEvent(
    new Event(pf, { bubbles: !0, composed: !0 })
  );
}
Xn(gC, "notifyExcludedElementUnmounting");
function zf(a) {
  return a && (a.host || zf(a.parentNode));
}
Xn(zf, "unwrapHost");
function Jh(a, o) {
  const c = /* @__PURE__ */ new Set();
  for (const r of o)
    if (a.contains(r))
      c.add(r);
    else {
      const s = zf(r);
      s && a.contains(s) && c.add(s);
    }
  return c;
}
Xn(Jh, "correctTargets");
function Mf(a, o, c, r) {
  const s = Jh(o, a), d = Is.get(c) ?? /* @__PURE__ */ new WeakMap();
  Is.set(c, d);
  const p = /* @__PURE__ */ new Set(), v = /* @__PURE__ */ new WeakSet(), h = new Set(s);
  for (const N of o.querySelectorAll(fC))
    h.add(N);
  let S = /* @__PURE__ */ new Set(), b = /* @__PURE__ */ new Set(), m = !1;
  return _(o, h), $s++, o.addEventListener(gf, B), o.addEventListener(pf, Z), () => {
    m = !0, o.removeEventListener(gf, B), o.removeEventListener(pf, Z);
    for (const N of p)
      j(N);
    $s--, $s || (Qi = /* @__PURE__ */ new WeakMap(), Ho = /* @__PURE__ */ new WeakMap(), Is.clear());
  };
  function _(N, Y) {
    S = /* @__PURE__ */ new Set(), b = new Set(h);
    for (const q of Y)
      K(q);
    P(N), S.clear(), b.clear();
  }
  function D(N) {
    const Y = N.getAttribute(r), q = r === "inert" ? Y !== null : Y !== null && Y !== "false", F = (Qi.get(N) || 0) + 1, se = (d.get(N) || 0) + 1;
    Qi.set(N, F), d.set(N, se), p.add(N), F === 1 && q && Ho.set(N, !0), se === 1 && N.setAttribute(c, "true"), q || N.setAttribute(r, "true");
  }
  function j(N) {
    const Y = Qi.get(N) - 1, q = d.get(N) - 1;
    Qi.set(N, Y), d.set(N, q), p.delete(N), Y || (Ho.has(N) || N.removeAttribute(r), Ho.delete(N)), q || N.removeAttribute(c);
  }
  function H(N) {
    for (const Y of h)
      if (N.contains(Y))
        return !0;
    return !1;
  }
  function U(N) {
    for (const Y of h)
      if (Y.contains(N))
        return !0;
    return !1;
  }
  function B(N) {
    const Y = N.target;
    let q = null, F = !1, se = Y;
    for (; se && se !== o; ) {
      if (p.has(se)) {
        q = se;
        break;
      }
      v.has(se) && (F = !0), se = se.parentElement;
    }
    q ? (h.add(Y), j(q), _(q, [Y])) : F && h.add(Y);
  }
  function Z(N) {
    const Y = N.target;
    if (!h.has(Y))
      return;
    const q = [];
    let F = Y.parentElement;
    for (; F && F !== o; )
      q.push(F), F = F.parentElement;
    queueMicrotask(() => {
      if (m || Y.isConnected)
        return;
      h.delete(Y);
      let se = null;
      for (const Ee of q)
        if (Ee.isConnected) {
          if (H(Ee) || U(Ee))
            break;
          v.has(Ee) && (se = Ee);
        }
      if (se) {
        for (const Ee of p)
          se.contains(Ee) && j(Ee);
        D(se);
      }
    });
  }
  function K(N) {
    !N || S.has(N) || (S.add(N), K(N.parentNode));
  }
  function P(N) {
    if (!(!N || b.has(N))) {
      v.add(N);
      for (const Y of N.children)
        if (!sC.has(Y.localName))
          if (S.has(Y))
            P(Y);
          else
            try {
              D(Y);
            } catch {
            }
    }
  }
}
Xn(Mf, "applyAttributeToOthers");
function Nf(a, o, c = "data-aria-hidden") {
  return Mf(a, o, c, "aria-hidden");
}
Xn(Nf, "hideOthers");
function Ph(a, o, c = "data-inert-ed") {
  return Mf(a, o, c, "inert");
}
Xn(Ph, "inertOthers");
function Wh() {
  return typeof HTMLElement < "u" && HTMLElement.prototype.hasOwnProperty("inert");
}
Xn(Wh, "supportsInert");
function pC(a, o, c = "data-suppressed") {
  return (Wh() ? Ph : Nf)(a, o, c);
}
Xn(pC, "suppressOthers");
var vC = Object.defineProperty, ht = (a, o) => vC(a, "name", { value: o, configurable: !0 }), jf = "Dialog", [ey, ty] = /* @__PURE__ */ Cf(jf), [mC, on] = ey(jf), ny = /* @__PURE__ */ ht((a) => {
  const {
    __scopeDialog: o,
    children: c,
    open: r,
    defaultOpen: s,
    onOpenChange: d,
    modal: p = !0
  } = a, v = C.useRef(null), h = C.useRef(null), { nodes: S, registry: b } = Mh(), [m, _] = dh({
    prop: r,
    defaultProp: s ?? !1,
    onChange: d,
    caller: jf
  }), D = qo(), j = qo(), [H, U] = C.useState(D), [B, Z] = C.useState(j), [K, P] = C.useState(() => /* @__PURE__ */ new Set()), [N, Y] = C.useState(0);
  return /* @__PURE__ */ x.jsx(
    mC,
    {
      scope: o,
      triggerRef: v,
      contentRef: h,
      contentId: B || j,
      setContentId: Z,
      titleId: H || D,
      setTitleId: U,
      descriptionIds: K,
      setDescriptionIds: P,
      titlePresent: N > 0,
      descriptionPresent: K.size > 0,
      setTitleCount: Y,
      open: m,
      onOpenChange: _,
      onOpenToggle: C.useCallback(() => _((q) => !q), [_]),
      modal: p,
      branchNodes: S,
      branchRegistry: b,
      children: c
    }
  );
}, "Dialog"), hC = "DialogTrigger", yC = /* @__PURE__ */ C.forwardRef(
  /* @__PURE__ */ ht(function(o, c) {
    const { __scopeDialog: r, ...s } = o, d = on(hC, r), p = Kn(c, d.triggerRef);
    return /* @__PURE__ */ x.jsx(
      Tl.button,
      {
        type: "button",
        "aria-haspopup": "dialog",
        "aria-expanded": d.open,
        "aria-controls": d.open ? d.contentId : void 0,
        "data-state": Xo(d.open),
        ...s,
        ref: p,
        onClick: En(o.onClick, d.onOpenToggle)
      }
    );
  }, "DialogTrigger")
), ly = "DialogPortal", [SC, ay] = ey(ly, {
  forceMount: void 0
}), iy = /* @__PURE__ */ ht((a) => {
  const { __scopeDialog: o, forceMount: c, children: r, container: s } = a, d = on(ly, o);
  return /* @__PURE__ */ x.jsx(SC, { scope: o, forceMount: c, children: C.Children.map(r, (p) => /* @__PURE__ */ x.jsx(wf, { present: c || d.open, children: /* @__PURE__ */ x.jsx(Ex, { asChild: !0, container: s, children: p }) })) });
}, "DialogPortal"), vf = "DialogOverlay", uy = /* @__PURE__ */ C.forwardRef(
  /* @__PURE__ */ ht(function(o, c) {
    const r = ay(vf, o.__scopeDialog), { forceMount: s = r.forceMount, ...d } = o, p = on(vf, o.__scopeDialog);
    return p.modal ? /* @__PURE__ */ x.jsx(wf, { present: s || p.open, children: /* @__PURE__ */ x.jsx(xC, { ...d, ref: c }) }) : null;
  }, "DialogOverlay")
), bC = /* @__PURE__ */ Rf("DialogOverlay.RemoveScroll"), xC = /* @__PURE__ */ C.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ ht(function(o, c) {
    const { __scopeDialog: r, ...s } = o, d = on(vf, r), p = Oh(), v = Kn(c, p);
    return (
      // Make sure `Content` is scrollable even when it doesn't live inside
      // `RemoveScroll` (eg. when `Overlay` and `Content` are siblings). Nested
      // layers are registered as branches and added as shards so they remain
      // scrollable too. See https://github.com/radix-ui/primitives/issues/3423
      /* @__PURE__ */ x.jsx(
        kh,
        {
          as: bC,
          allowPinchZoom: !0,
          shards: C.useMemo(
            () => [d.contentRef, ...d.branchNodes.map((h) => ({ current: h }))],
            [d.contentRef, d.branchNodes]
          ),
          children: /* @__PURE__ */ x.jsx(
            Tl.div,
            {
              "data-state": Xo(d.open),
              ...s,
              ref: v,
              style: { pointerEvents: "auto", ...s.style }
            }
          )
        }
      )
    );
  }, "DialogOverlayImpl")
), ki = "DialogContent", oy = /* @__PURE__ */ C.forwardRef(
  /* @__PURE__ */ ht(function(o, c) {
    const r = ay(ki, o.__scopeDialog), { forceMount: s = r.forceMount, ...d } = o, p = on(ki, o.__scopeDialog);
    return /* @__PURE__ */ x.jsx(wf, { present: s || p.open, children: p.modal ? /* @__PURE__ */ x.jsx(CC, { ...d, ref: c }) : /* @__PURE__ */ x.jsx(EC, { ...d, ref: c }) });
  }, "DialogContent")
), CC = /* @__PURE__ */ C.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ ht(function(o, c) {
    const r = on(ki, o.__scopeDialog), s = C.useRef(null), d = Kn(c, r.contentRef, s);
    return C.useEffect(() => {
      const p = s.current;
      if (p) {
        const v = p.ownerDocument;
        return Nf(/* @__PURE__ */ new Set([p]), v.body);
      }
    }, []), /* @__PURE__ */ x.jsx(
      ry,
      {
        ...o,
        ref: d,
        trapFocus: r.open,
        disableOutsidePointerEvents: r.open,
        onCloseAutoFocus: En(o.onCloseAutoFocus, (p) => {
          var v;
          p.preventDefault(), (v = r.triggerRef.current) == null || v.focus();
        }),
        onPointerDownOutside: En(o.onPointerDownOutside, (p) => {
          const v = p.detail.originalEvent, h = v.button === 0 && v.ctrlKey === !0;
          (v.button === 2 || h) && p.preventDefault();
        }),
        onFocusOutside: En(
          o.onFocusOutside,
          (p) => p.preventDefault()
        )
      }
    );
  }, "DialogContentModal")
), EC = /* @__PURE__ */ C.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ ht(function(o, c) {
    const r = on(ki, o.__scopeDialog), s = C.useRef(!1), d = C.useRef(!1);
    return /* @__PURE__ */ x.jsx(
      ry,
      {
        ...o,
        ref: c,
        trapFocus: !1,
        disableOutsidePointerEvents: !1,
        onCloseAutoFocus: (p) => {
          var v, h;
          (v = o.onCloseAutoFocus) == null || v.call(o, p), p.defaultPrevented || (s.current || (h = r.triggerRef.current) == null || h.focus(), p.preventDefault()), s.current = !1, d.current = !1;
        },
        onInteractOutside: (p) => {
          var S, b;
          (S = o.onInteractOutside) == null || S.call(o, p), p.defaultPrevented || (s.current = !0, p.detail.originalEvent.type === "pointerdown" && (d.current = !0));
          const v = p.target;
          ((b = r.triggerRef.current) == null ? void 0 : b.contains(v)) && p.preventDefault(), p.detail.originalEvent.type === "focusin" && d.current && p.preventDefault();
        }
      }
    );
  }, "DialogContentNonModal")
), ry = /* @__PURE__ */ C.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ ht(function(o, c) {
    const {
      __scopeDialog: r,
      trapFocus: s,
      onOpenAutoFocus: d,
      onCloseAutoFocus: p,
      "aria-describedby": v,
      children: h,
      id: S,
      ...b
    } = o, m = on(ki, r);
    Df();
    const { setContentId: _ } = m;
    return un(() => (_(Qo(S) || void 0), () => _(void 0)), [S, _]), /* @__PURE__ */ x.jsx(zh, { registry: m.branchRegistry, children: /* @__PURE__ */ x.jsx(
      Sx,
      {
        asChild: !0,
        loop: !0,
        trapped: s,
        branches: m.branchNodes,
        onMountAutoFocus: d,
        onUnmountAutoFocus: p,
        children: /* @__PURE__ */ x.jsx(
          mx,
          {
            role: "dialog",
            id: m.contentId,
            "aria-labelledby": m.titlePresent ? m.titleId : void 0,
            "aria-describedby": m.descriptionPresent ? fy(v, ...m.descriptionIds) : v,
            "data-state": Xo(m.open),
            ...b,
            ref: c,
            deferPointerDownOutside: !0,
            onDismiss: () => m.onOpenChange(!1),
            children: h
          }
        )
      }
    ) });
  }, "DialogContentImpl")
), cy = /* @__PURE__ */ C.forwardRef(
  /* @__PURE__ */ ht(function(o, c) {
    const { __scopeDialog: r, id: s, ...d } = o, p = on("DialogTitle", r), { setTitleCount: v, setTitleId: h } = p;
    return un(() => (v((S) => S + 1), () => v((S) => S - 1)), [v]), un(() => (h(Qo(s) || void 0), () => h(void 0)), [s, h]), /* @__PURE__ */ x.jsx(Tl.h2, { id: p.titleId, ...d, ref: c });
  }, "DialogTitle")
), sy = /* @__PURE__ */ C.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ ht(function(o, c) {
    const { __scopeDialog: r, id: s, ...d } = o, p = on("DialogDescription", r), { setDescriptionIds: v } = p, h = qo(), S = Qo(s) || h;
    return un(() => (v((b) => {
      if (b.has(S))
        return b;
      const m = new Set(b);
      return m.add(S), m;
    }), () => {
      v((b) => {
        const m = new Set(b);
        return m.delete(S), m.size === b.size ? b : m;
      });
    }), [v, S]), /* @__PURE__ */ x.jsx(Tl.p, { id: S, ...d, ref: c });
  }, "DialogDescription")
), _C = "DialogClose", Hf = /* @__PURE__ */ C.forwardRef(
  /* @__PURE__ */ ht(function(o, c) {
    const { __scopeDialog: r, ...s } = o, d = on(_C, r);
    return /* @__PURE__ */ x.jsx(
      Tl.button,
      {
        type: "button",
        ...s,
        ref: c,
        onClick: En(o.onClick, () => d.onOpenChange(!1))
      }
    );
  }, "DialogClose")
);
function fy(...a) {
  const o = /* @__PURE__ */ new Set();
  for (const c of a)
    if (typeof c == "string")
      for (const r of c.trim().split(/\s+/))
        r && o.add(r);
  return o.size > 0 ? Array.from(o).join(" ") : void 0;
}
ht(fy, "concatAriaDescribedby");
function Xo(a) {
  return a ? "open" : "closed";
}
ht(Xo, "getState");
function Qo(a) {
  return typeof a == "number" ? String(a) : a;
}
ht(Qo, "toValidId");
var RC = Object.defineProperty, Qn = (a, o) => RC(a, "name", { value: o, configurable: !0 }), TC = "AlertDialog", [OC, sE] = /* @__PURE__ */ Cf(TC, [
  ty
]), Zn = ty(), wC = /* @__PURE__ */ Qn((a) => {
  const { __scopeAlertDialog: o, ...c } = a, r = Zn(o);
  return /* @__PURE__ */ x.jsx(ny, { ...r, ...c, modal: !0 });
}, "AlertDialog");
C.forwardRef(
  /* @__PURE__ */ Qn(function(o, c) {
    const { __scopeAlertDialog: r, ...s } = o, d = Zn(r);
    return /* @__PURE__ */ x.jsx(yC, { ...d, ...s, ref: c });
  }, "AlertDialogTrigger")
);
var AC = /* @__PURE__ */ Qn((a) => {
  const { __scopeAlertDialog: o, ...c } = a, r = Zn(o);
  return /* @__PURE__ */ x.jsx(iy, { ...r, ...c });
}, "AlertDialogPortal"), DC = C.forwardRef(
  /* @__PURE__ */ Qn(function(o, c) {
    const { __scopeAlertDialog: r, ...s } = o, d = Zn(r);
    return /* @__PURE__ */ x.jsx(uy, { ...d, ...s, ref: c });
  }, "AlertDialogOverlay")
), zC = "AlertDialogContent", [MC, NC] = OC(zC), jC = C.forwardRef(
  /* @__PURE__ */ Qn(function(o, c) {
    const { __scopeAlertDialog: r, children: s, ...d } = o, p = Zn(r), v = C.useRef(null), h = Kn(c, v), S = C.useRef(null);
    return /* @__PURE__ */ x.jsx(MC, { scope: r, cancelRef: S, children: /* @__PURE__ */ x.jsx(
      oy,
      {
        role: "alertdialog",
        ...p,
        ...d,
        ref: h,
        onOpenAutoFocus: En(d.onOpenAutoFocus, (b) => {
          var m;
          b.preventDefault(), (m = S.current) == null || m.focus({ preventScroll: !0 });
        }),
        onPointerDownOutside: (b) => b.preventDefault(),
        onInteractOutside: (b) => b.preventDefault(),
        children: s
      }
    ) });
  }, "AlertDialogContent")
), HC = C.forwardRef(
  /* @__PURE__ */ Qn(function(o, c) {
    const { __scopeAlertDialog: r, ...s } = o, d = Zn(r);
    return /* @__PURE__ */ x.jsx(cy, { ...d, ...s, ref: c });
  }, "AlertDialogTitle")
), UC = C.forwardRef(/* @__PURE__ */ Qn(function(o, c) {
  const { __scopeAlertDialog: r, ...s } = o, d = Zn(r);
  return /* @__PURE__ */ x.jsx(sy, { ...d, ...s, ref: c });
}, "AlertDialogDescription"));
C.forwardRef(
  /* @__PURE__ */ Qn(function(o, c) {
    const { __scopeAlertDialog: r, ...s } = o, d = Zn(r);
    return /* @__PURE__ */ x.jsx(Hf, { ...d, ...s, ref: c });
  }, "AlertDialogAction")
);
var VC = "AlertDialogCancel", LC = C.forwardRef(
  /* @__PURE__ */ Qn(function(o, c) {
    const { __scopeAlertDialog: r, ...s } = o, { cancelRef: d } = NC(VC, r), p = Zn(r), v = Kn(c, d);
    return /* @__PURE__ */ x.jsx(Hf, { ...p, ...s, ref: v });
  }, "AlertDialogCancel")
);
const It = Km.forwardRef(
  function({ className: o = "", variant: c = "secondary", ...r }, s) {
    return /* @__PURE__ */ x.jsx("button", { ref: s, className: `pi-button pi-button--${c} ${o}`, ...r });
  }
);
function Gm({ className: a = "", ...o }) {
  return /* @__PURE__ */ x.jsx("input", { className: `pi-input ${a}`, ...o });
}
function dy({ className: a = "", ...o }) {
  return /* @__PURE__ */ x.jsx("select", { className: `pi-select ${a}`, ...o });
}
function mf({ className: a = "", ...o }) {
  return /* @__PURE__ */ x.jsx("textarea", { className: `pi-textarea ${a}`, ...o });
}
function BC({ tone: a, children: o }) {
  return /* @__PURE__ */ x.jsx("span", { className: `pi-badge pi-badge--${a}`, children: o });
}
function Qa({ label: a, help: o, error: c, htmlFor: r, children: s }) {
  const d = `${r}-help`, p = `${r}-error`, v = c ? p : o ? d : void 0, h = C.isValidElement(s) ? C.cloneElement(s, {
    "aria-describedby": [s.props["aria-describedby"], v].filter(Boolean).join(" ") || void 0
  }) : s;
  return /* @__PURE__ */ x.jsxs("div", { className: "pi-field", children: [
    /* @__PURE__ */ x.jsx("label", { className: "pi-label", htmlFor: r, children: a }),
    h,
    c ? /* @__PURE__ */ x.jsx("p", { className: "pi-field-error", id: p, role: "alert", children: c }) : o ? /* @__PURE__ */ x.jsx("p", { className: "pi-field-help", id: d, children: o }) : null
  ] });
}
const gy = ny;
function py({ title: a, description: o, closeLabel: c, children: r, kind: s = "dialog" }) {
  return /* @__PURE__ */ x.jsxs(iy, { children: [
    /* @__PURE__ */ x.jsx(uy, { className: "pi-overlay" }),
    /* @__PURE__ */ x.jsxs(oy, { className: s === "drawer" ? "pi-drawer" : "pi-dialog", children: [
      /* @__PURE__ */ x.jsxs("div", { className: "pi-dialog-heading", children: [
        /* @__PURE__ */ x.jsxs("div", { children: [
          /* @__PURE__ */ x.jsx(cy, { className: "pi-dialog-title", children: a }),
          o ? /* @__PURE__ */ x.jsx(sy, { className: "pi-dialog-description", children: o }) : null
        ] }),
        /* @__PURE__ */ x.jsx(Hf, { className: "pi-icon-button", "aria-label": c, children: /* @__PURE__ */ x.jsx(zb, { "aria-hidden": "true", size: 18 }) })
      ] }),
      r
    ] })
  ] });
}
const GC = wC, qC = LC;
function YC({ title: a, description: o, children: c }) {
  return /* @__PURE__ */ x.jsxs(AC, { children: [
    /* @__PURE__ */ x.jsx(DC, { className: "pi-overlay" }),
    /* @__PURE__ */ x.jsxs(jC, { className: "pi-alert-dialog", children: [
      /* @__PURE__ */ x.jsx(HC, { className: "pi-dialog-title", children: a }),
      /* @__PURE__ */ x.jsx(UC, { className: "pi-dialog-description", children: o }),
      c
    ] })
  ] });
}
const KC = {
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
  sourceUnavailable: "Select an active, unexpired source key."
}, XC = {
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
  sourceUnavailable: "有効で期限切れでない元のキーを選択してください。"
}, QC = {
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
  sourceUnavailable: "请选择有效且未过期的来源密钥。"
}, ZC = {
  "en-US": KC,
  "zh-CN": QC,
  "ja-JP": XC
};
function FC(a) {
  const o = a.trim().toLowerCase();
  return o === "zh" || o.startsWith("zh-") ? "zh-CN" : o === "ja" || o.startsWith("ja-") ? "ja-JP" : "en-US";
}
function $C(a) {
  const o = FC(a), c = ZC[o];
  return {
    locale: o,
    text(r, s = {}) {
      return Object.entries(s).reduce(
        (d, [p, v]) => d.replaceAll(`{${p}}`, String(v)),
        c[r]
      );
    },
    date(r) {
      return new Intl.DateTimeFormat(o, { dateStyle: "medium", timeStyle: "short" }).format(new Date(r));
    }
  };
}
const IC = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/, kC = /^[A-Za-z0-9_-]{43}$/, JC = /(?:PRIVATE[\s_-]*KEY|BEGIN[\s_-]|OPENSSH|PKCS\s*#?8)/i;
function PC(a) {
  return IC.test(a.trim());
}
function WC(a) {
  const o = a.trim();
  if (!o) return "required";
  if (JC.test(o) || o.includes("=") || /\s/.test(o)) return "private";
  if (!kC.test(o)) return "invalid";
  try {
    const c = o.replaceAll("-", "+").replaceAll("_", "/") + "=";
    if (atob(c).length !== 32) return "invalid";
  } catch {
    return "invalid";
  }
}
function vy(a) {
  const o = a.trim();
  return o.length >= 3 && o.length <= 512 && !/[\u0000\r\n<>&]/.test(o);
}
function eE(a, o = Date.now()) {
  if (!a) return;
  const c = new Date(a).getTime();
  return Number.isFinite(c) && c > o ? c : Number.NaN;
}
function my(a) {
  return `${a}:${crypto.randomUUID()}`;
}
function tE({ host: a }) {
  const o = C.useMemo(() => $C(a.locale), [a.locale]), c = C.useMemo(() => new Ub(a), [a]), r = a.hasCapability(Gs.read), s = a.hasCapability(Gs.create), d = a.hasCapability(Gs.revoke), [p, v] = C.useState("loading"), [h, S] = C.useState(), [b, m] = C.useState([]), [_, D] = C.useState(), [j, H] = C.useState([void 0]), [U, B] = C.useState(0), [Z, K] = C.useState(""), [P, N] = C.useState("all"), [Y, q] = C.useState(), [F, se] = C.useState(!1), [Ee, Ne] = C.useState(), [ge, ct] = C.useState(), [_t, Ve] = C.useState(), $ = C.useRef(0), le = C.useRef(null), ae = C.useRef(null), Te = C.useRef(null), xe = C.useRef(null), ke = C.useCallback(async (X) => {
    const ne = ++$.current;
    if (v("loading"), S(void 0), m([]), D(void 0), !r) {
      v("denied");
      return;
    }
    try {
      const Je = await c.list(X);
      if ($.current !== ne) return;
      m(Je.items), D(Je.nextCursor), v("ready");
    } catch (Je) {
      if ($.current !== ne) return;
      const cn = Je instanceof Lt ? Je : new Lt(0, "network_error");
      S(cn), v(cn.status === 403 ? "denied" : "error");
    }
  }, [c, r]);
  C.useEffect(() => {
    ke(j[U]);
  }, [j, ke, U]);
  const dt = C.useMemo(() => {
    const X = Z.trim().toLocaleLowerCase(o.locale);
    return b.filter((ne) => {
      const Je = by(ne);
      return P !== "all" && Je !== P ? !1 : X ? [ne.applicationKey, ne.keyId, ne.subjectId, ne.publicKeyThumbprint].some((cn) => cn.toLocaleLowerCase(o.locale).includes(X)) : !0;
    });
  }, [o.locale, b, Z, P]), rn = C.useCallback((X) => {
    document.activeElement instanceof HTMLElement && (ae.current = document.activeElement), Ne(X), se(!0);
  }, []), R = (X) => {
    se(X), X || Vo(ae.current, le.current);
  }, G = C.useCallback((X, ne) => {
    Te.current = ne, q(X);
  }, []), W = () => {
    q(void 0), Vo(Te.current, le.current);
  }, ee = (X) => {
    xe.current = Te.current, ct(X), q(void 0);
  }, Se = () => {
    ct(void 0), Vo(xe.current, le.current);
  }, be = C.useCallback(() => {
    Ve(void 0), ke(j[U]);
  }, [j, ke, U]), _e = C.useMemo(() => [
    ks("applicationKey", o.text("application")),
    ks("keyId", o.text("keyId")),
    ks("subjectId", o.text("subject")),
    {
      id: "status",
      header: o.text("status"),
      cell: ({ row: X }) => /* @__PURE__ */ x.jsx(Uf, { item: X.original, i18n: o })
    },
    {
      accessorKey: "publicKeyThumbprint",
      header: o.text("fingerprint"),
      cell: ({ getValue: X }) => /* @__PURE__ */ x.jsx("code", { className: "pi-code pi-fingerprint", children: Sy(String(X())) })
    },
    {
      id: "expires",
      header: o.text("expires"),
      cell: ({ row: X }) => /* @__PURE__ */ x.jsx("span", { className: "pi-date", children: X.original.expiresAtMillis ? o.date(X.original.expiresAtMillis) : o.text("never") })
    },
    {
      id: "actions",
      header: () => /* @__PURE__ */ x.jsx("span", { className: "pi-sr-only", children: o.text("actions") }),
      enableHiding: !1,
      cell: ({ row: X }) => /* @__PURE__ */ x.jsx(
        It,
        {
          variant: "ghost",
          className: "pi-row-action",
          "aria-label": `${o.text("details")}: ${X.original.keyId}`,
          onClick: (ne) => {
            ne.stopPropagation(), G(X.original, ne.currentTarget);
          },
          children: /* @__PURE__ */ x.jsx(Ob, { "aria-hidden": "true", size: 18 })
        }
      )
    }
  ], [o, G]), [J, ue] = C.useState({ subjectId: !1 }), Rt = Sb({ data: dt, columns: _e, state: { columnVisibility: J }, onColumnVisibilityChange: ue, getCoreRowModel: vb() }), Jl = b.filter(Vf), Fn = () => {
    _ && (H((X) => [...X.slice(0, U + 1), _]), B((X) => X + 1), q(void 0));
  }, Bt = () => {
    U !== 0 && (B((X) => X - 1), q(void 0));
  };
  return /* @__PURE__ */ x.jsxs("main", { className: "pi-page", lang: o.locale, children: [
    /* @__PURE__ */ x.jsxs("header", { className: "pi-page-header", children: [
      /* @__PURE__ */ x.jsxs("div", { children: [
        /* @__PURE__ */ x.jsx("p", { className: "pi-eyebrow", children: "Praxis Identity" }),
        /* @__PURE__ */ x.jsx("h1", { children: o.text("pageTitle") }),
        /* @__PURE__ */ x.jsx("p", { className: "pi-page-description", children: o.text("pageDescription") })
      ] }),
      /* @__PURE__ */ x.jsxs(It, { ref: le, variant: "primary", disabled: !s || Jl.length === 0, onClick: () => rn(), title: s ? void 0 : o.text("permissionDeniedAction"), children: [
        /* @__PURE__ */ x.jsx(eh, { "aria-hidden": "true", size: 17 }),
        o.text("rotateKey")
      ] })
    ] }),
    /* @__PURE__ */ x.jsxs("section", { className: "pi-authority", "aria-labelledby": "pi-authority-title", children: [
      /* @__PURE__ */ x.jsx(Db, { "aria-hidden": "true", size: 19 }),
      /* @__PURE__ */ x.jsxs("div", { children: [
        /* @__PURE__ */ x.jsx("h2", { id: "pi-authority-title", children: o.text("authorityTitle") }),
        /* @__PURE__ */ x.jsx("p", { children: o.text("authorityBody") })
      ] }),
      /* @__PURE__ */ x.jsxs("span", { className: "pi-read-only", children: [
        /* @__PURE__ */ x.jsx(xm, { "aria-hidden": "true", size: 14 }),
        o.text("readOnly")
      ] })
    ] }),
    _t ? /* @__PURE__ */ x.jsxs("div", { className: "pi-notice pi-notice--success", role: "status", children: [
      /* @__PURE__ */ x.jsx(Rb, { "aria-hidden": "true", size: 18 }),
      /* @__PURE__ */ x.jsx("span", { children: _t }),
      /* @__PURE__ */ x.jsx("button", { onClick: () => Ve(void 0), "aria-label": o.text("close"), children: "×" })
    ] }) : null,
    /* @__PURE__ */ x.jsxs("section", { className: "pi-workspace", "aria-label": o.text("pageTitle"), children: [
      /* @__PURE__ */ x.jsxs("div", { className: "pi-toolbar", children: [
        /* @__PURE__ */ x.jsxs("label", { className: "pi-search", children: [
          /* @__PURE__ */ x.jsx("span", { className: "pi-sr-only", children: o.text("searchLabel") }),
          /* @__PURE__ */ x.jsx(Ab, { "aria-hidden": "true", size: 16 }),
          /* @__PURE__ */ x.jsx("input", { value: Z, onChange: (X) => K(X.target.value), placeholder: o.text("searchPlaceholder") })
        ] }),
        /* @__PURE__ */ x.jsxs("label", { className: "pi-filter", children: [
          /* @__PURE__ */ x.jsx("span", { children: o.text("statusFilter") }),
          /* @__PURE__ */ x.jsxs(dy, { value: P, onChange: (X) => N(X.target.value), children: [
            /* @__PURE__ */ x.jsx("option", { value: "all", children: o.text("allStatuses") }),
            /* @__PURE__ */ x.jsx("option", { value: "active", children: o.text("active") }),
            /* @__PURE__ */ x.jsx("option", { value: "expired", children: o.text("expired") }),
            /* @__PURE__ */ x.jsx("option", { value: "revoked", children: o.text("revoked") })
          ] })
        ] }),
        /* @__PURE__ */ x.jsxs("details", { className: "pi-columns", children: [
          /* @__PURE__ */ x.jsxs("summary", { children: [
            /* @__PURE__ */ x.jsx(Tb, { "aria-hidden": "true", size: 16 }),
            o.text("columns")
          ] }),
          /* @__PURE__ */ x.jsx("div", { className: "pi-columns-menu", children: Rt.getAllLeafColumns().filter((X) => X.getCanHide()).map((X) => /* @__PURE__ */ x.jsxs("label", { children: [
            /* @__PURE__ */ x.jsx("input", { type: "checkbox", checked: X.getIsVisible(), onChange: X.getToggleVisibilityHandler() }),
            uE(X.id, o)
          ] }, X.id)) })
        ] }),
        /* @__PURE__ */ x.jsxs("span", { className: "pi-current-page", children: [
          /* @__PURE__ */ x.jsx(xm, { "aria-hidden": "true", size: 14 }),
          o.text("currentPageOnly")
        ] }),
        /* @__PURE__ */ x.jsxs(It, { variant: "ghost", onClick: be, disabled: p === "loading", children: [
          /* @__PURE__ */ x.jsx(wb, { "aria-hidden": "true", size: 16 }),
          o.text("refresh")
        ] })
      ] }),
      /* @__PURE__ */ x.jsxs("div", { className: "pi-table-region", "aria-live": "polite", "aria-busy": p === "loading", children: [
        p === "loading" ? /* @__PURE__ */ x.jsx(Zi, { kind: "loading", title: o.text("loading") }) : null,
        p === "denied" ? /* @__PURE__ */ x.jsx(Zi, { kind: "error", title: o.text("forbidden") }) : null,
        p === "error" ? /* @__PURE__ */ x.jsx(Zi, { kind: "error", title: yy(h, o), action: /* @__PURE__ */ x.jsx(It, { onClick: be, children: o.text("retry") }) }) : null,
        p === "ready" && b.length === 0 ? /* @__PURE__ */ x.jsx(Zi, { kind: "empty", title: o.text("emptyTitle"), body: o.text("emptyBody") }) : null,
        p === "ready" && b.length > 0 && dt.length === 0 ? /* @__PURE__ */ x.jsx(Zi, { kind: "empty", title: o.text("noMatchesTitle"), body: o.text("noMatchesBody") }) : null,
        p === "ready" && dt.length > 0 ? /* @__PURE__ */ x.jsxs(x.Fragment, { children: [
          /* @__PURE__ */ x.jsxs("table", { className: "pi-table", children: [
            /* @__PURE__ */ x.jsx("thead", { children: Rt.getHeaderGroups().map((X) => /* @__PURE__ */ x.jsx("tr", { children: X.headers.map((ne) => /* @__PURE__ */ x.jsx("th", { children: ne.isPlaceholder ? null : bm(ne.column.columnDef.header, ne.getContext()) }, ne.id)) }, X.id)) }),
            /* @__PURE__ */ x.jsx("tbody", { children: Rt.getRowModel().rows.map((X) => /* @__PURE__ */ x.jsx("tr", { tabIndex: 0, onClick: (ne) => G(X.original, ne.currentTarget), onKeyDown: (ne) => {
              ne.key === "Enter" && G(X.original, ne.currentTarget);
            }, children: X.getVisibleCells().map((ne) => /* @__PURE__ */ x.jsx("td", { children: bm(ne.column.columnDef.cell, ne.getContext()) }, ne.id)) }, `${X.original.applicationKey}:${X.original.keyId}`)) })
          ] }),
          /* @__PURE__ */ x.jsx("div", { className: "pi-mobile-list", children: dt.map((X) => /* @__PURE__ */ x.jsx(iE, { item: X, i18n: o, onOpen: (ne) => G(X, ne) }, `${X.applicationKey}:${X.keyId}`)) })
        ] }) : null
      ] }),
      p === "ready" && b.length > 0 ? /* @__PURE__ */ x.jsxs("footer", { className: "pi-pagination", children: [
        /* @__PURE__ */ x.jsx("span", { children: o.text("visibleCount", { visible: dt.length, loaded: b.length }) }),
        /* @__PURE__ */ x.jsxs("div", { children: [
          /* @__PURE__ */ x.jsxs(It, { variant: "secondary", onClick: Bt, disabled: U === 0, children: [
            /* @__PURE__ */ x.jsx(Eb, { "aria-hidden": "true", size: 16 }),
            o.text("previousPage")
          ] }),
          /* @__PURE__ */ x.jsx("span", { children: o.text("pageNumber", { page: U + 1 }) }),
          /* @__PURE__ */ x.jsxs(It, { variant: "secondary", onClick: Fn, disabled: !_, children: [
            o.text("nextPage"),
            /* @__PURE__ */ x.jsx(_b, { "aria-hidden": "true", size: 16 })
          ] })
        ] })
      ] }) : null
    ] }),
    /* @__PURE__ */ x.jsx(
      nE,
      {
        open: F,
        onOpenChange: R,
        sources: Jl,
        preferred: Ee,
        client: c,
        i18n: o,
        onCreated: (X) => {
          se(!1), Ne(void 0), q(X), Ve(o.text("rotateSuccess")), ke(j[U]);
        }
      }
    ),
    /* @__PURE__ */ x.jsx(
      lE,
      {
        item: Y,
        open: !!Y,
        onOpenChange: (X) => {
          X || W();
        },
        onRotate: (X) => {
          q(void 0), rn(X);
        },
        onRevoke: ee,
        mayCreate: s,
        mayRevoke: d,
        i18n: o
      }
    ),
    /* @__PURE__ */ x.jsx(
      aE,
      {
        target: ge,
        onOpenChange: (X) => {
          X || Se();
        },
        client: c,
        i18n: o,
        onRevoked: () => {
          ct(void 0), Ve(o.text("revokeSuccess")), Vo(xe.current, le.current), ke(j[U]);
        }
      }
    )
  ] });
}
function nE({ open: a, onOpenChange: o, sources: c, preferred: r, client: s, i18n: d, onCreated: p }) {
  const v = { sourceKeyId: "", newKeyId: "", publicKey: "", expiresAt: "", reason: "" }, [h, S] = C.useState(v), [b, m] = C.useState({}), [_, D] = C.useState(!1), [j, H] = C.useState(), [U, B] = C.useState("");
  C.useEffect(() => {
    if (!a) return;
    const N = r && c.some((Y) => oE(Y, r)) ? r : c[0];
    S({ ...v, sourceKeyId: N ? Uo(N) : "" }), m({}), H(void 0), B(my("rotate"));
  }, [a]);
  const Z = c.find((N) => Uo(N) === h.sourceKeyId), K = (N, Y) => S((q) => ({ ...q, [N]: Y })), P = async (N) => {
    N.preventDefault();
    const Y = {};
    (!Z || !Vf(Z)) && (Y.sourceKeyId = d.text("sourceUnavailable")), h.newKeyId.trim() ? PC(h.newKeyId) ? Z && h.newKeyId.trim() === Z.keyId && (Y.newKeyId = d.text("sameKeyId")) : Y.newKeyId = d.text("invalidIdentifier") : Y.newKeyId = d.text("fieldRequired");
    const q = WC(h.publicKey);
    q === "required" ? Y.publicKey = d.text("fieldRequired") : q === "private" ? Y.publicKey = d.text("privateKeyRejected") : q === "invalid" && (Y.publicKey = d.text("invalidPublicKey"));
    const F = eE(h.expiresAt);
    if (Number.isNaN(F) && (Y.expiresAt = d.text("invalidExpiry")), vy(h.reason) || (Y.reason = d.text("invalidReason")), m(Y), Object.keys(Y).length || !Z) return;
    D(!0), H(void 0);
    const se = {
      applicationKey: Z.applicationKey,
      sourceKeyId: Z.keyId,
      keyId: h.newKeyId.trim(),
      publicKey: h.publicKey.trim(),
      reason: h.reason.trim(),
      idempotencyKey: U,
      ...F === void 0 ? {} : { expiresAtMillis: F }
    };
    try {
      p(await s.rotate(se));
    } catch (Ee) {
      H(Ee instanceof Lt ? Ee : new Lt(0, "network_error"));
    } finally {
      D(!1);
    }
  };
  return /* @__PURE__ */ x.jsx(gy, { open: a, onOpenChange: (N) => {
    _ || o(N);
  }, children: /* @__PURE__ */ x.jsx(py, { title: d.text("rotateTitle"), description: d.text("rotateDescription"), closeLabel: d.text("close"), children: /* @__PURE__ */ x.jsxs("form", { className: "pi-form", onSubmit: P, children: [
    j ? /* @__PURE__ */ x.jsx(hy, { failure: j, i18n: d }) : null,
    /* @__PURE__ */ x.jsx(Qa, { label: d.text("sourceKey"), help: d.text("sourceKeyHelp"), error: b.sourceKeyId, htmlFor: "pi-source-key", children: /* @__PURE__ */ x.jsx(dy, { id: "pi-source-key", value: h.sourceKeyId, onChange: (N) => K("sourceKeyId", N.target.value), "aria-invalid": !!b.sourceKeyId, children: c.map((N) => /* @__PURE__ */ x.jsxs("option", { value: Uo(N), children: [
      N.applicationKey,
      " · ",
      N.keyId
    ] }, Uo(N))) }) }),
    /* @__PURE__ */ x.jsx(Qa, { label: d.text("newKeyId"), help: d.text("newKeyIdHelp"), error: b.newKeyId, htmlFor: "pi-new-key-id", children: /* @__PURE__ */ x.jsx(Gm, { id: "pi-new-key-id", value: h.newKeyId, onChange: (N) => K("newKeyId", N.target.value), autoComplete: "off", spellCheck: !1, "aria-invalid": !!b.newKeyId }) }),
    /* @__PURE__ */ x.jsx(Qa, { label: d.text("publicKey"), help: d.text("publicKeyHelp"), error: b.publicKey, htmlFor: "pi-public-key", children: /* @__PURE__ */ x.jsx(mf, { id: "pi-public-key", className: "pi-code-input", value: h.publicKey, onChange: (N) => K("publicKey", N.target.value), autoComplete: "off", spellCheck: !1, rows: 3, "aria-invalid": !!b.publicKey }) }),
    /* @__PURE__ */ x.jsx(Qa, { label: d.text("optionalExpiry"), error: b.expiresAt, htmlFor: "pi-expiry", children: /* @__PURE__ */ x.jsx(Gm, { id: "pi-expiry", type: "datetime-local", value: h.expiresAt, onChange: (N) => K("expiresAt", N.target.value), "aria-invalid": !!b.expiresAt }) }),
    /* @__PURE__ */ x.jsx(Qa, { label: d.text("operationReason"), error: b.reason, htmlFor: "pi-rotate-reason", children: /* @__PURE__ */ x.jsx(mf, { id: "pi-rotate-reason", value: h.reason, onChange: (N) => K("reason", N.target.value), placeholder: d.text("rotateReasonPlaceholder"), rows: 3, maxLength: 512, "aria-invalid": !!b.reason }) }),
    /* @__PURE__ */ x.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ x.jsx(It, { type: "button", onClick: () => o(!1), disabled: _, children: d.text("cancel") }),
      /* @__PURE__ */ x.jsx(It, { type: "submit", variant: "primary", disabled: _, children: _ ? d.text("registering") : d.text("registerKey") })
    ] })
  ] }) }) });
}
function lE({ item: a, open: o, onOpenChange: c, onRotate: r, onRevoke: s, mayCreate: d, mayRevoke: p, i18n: v }) {
  return a ? /* @__PURE__ */ x.jsx(gy, { open: o, onOpenChange: c, children: /* @__PURE__ */ x.jsxs(py, { kind: "drawer", title: v.text("details"), description: `${a.applicationKey} · ${a.keyId}`, closeLabel: v.text("close"), children: [
    /* @__PURE__ */ x.jsxs("div", { className: "pi-drawer-body", children: [
      /* @__PURE__ */ x.jsx(Uf, { item: a, i18n: v }),
      /* @__PURE__ */ x.jsx(El, { label: v.text("application"), value: a.applicationKey, code: !0 }),
      /* @__PURE__ */ x.jsx(El, { label: v.text("keyId"), value: a.keyId, code: !0 }),
      /* @__PURE__ */ x.jsx(El, { label: v.text("subject"), value: a.subjectId, code: !0 }),
      /* @__PURE__ */ x.jsx(El, { label: v.text("fingerprint"), value: a.publicKeyThumbprint, code: !0 }),
      /* @__PURE__ */ x.jsx(El, { label: v.text("authorizationRevision"), value: a.authorizationRevision, code: !0 }),
      /* @__PURE__ */ x.jsx(El, { label: v.text("created"), value: v.date(a.createdAtMillis) }),
      /* @__PURE__ */ x.jsx(El, { label: v.text("updated"), value: v.date(a.updatedAtMillis) }),
      /* @__PURE__ */ x.jsx(El, { label: v.text("expires"), value: a.expiresAtMillis ? v.date(a.expiresAtMillis) : v.text("never") }),
      /* @__PURE__ */ x.jsxs("div", { className: "pi-permissions", children: [
        /* @__PURE__ */ x.jsx("h3", { children: v.text("permissions") }),
        a.permissions.map((h, S) => /* @__PURE__ */ x.jsxs("div", { className: "pi-permission", children: [
          /* @__PURE__ */ x.jsx("span", { children: v.text("permissionAudience") }),
          /* @__PURE__ */ x.jsx("code", { children: h.audience }),
          /* @__PURE__ */ x.jsx("span", { children: v.text("permissionGrant") }),
          /* @__PURE__ */ x.jsxs("code", { children: [
            h.grant.resource,
            ":",
            h.grant.action
          ] })
        ] }, `${h.audience}:${h.grant.resource}:${h.grant.action}:${S}`))
      ] })
    ] }),
    /* @__PURE__ */ x.jsxs("div", { className: "pi-drawer-actions", children: [
      /* @__PURE__ */ x.jsx(It, { disabled: !d || !Vf(a), onClick: () => r(a), children: v.text("rotateFrom") }),
      /* @__PURE__ */ x.jsx(It, { variant: "danger", disabled: !p || a.status !== "active", onClick: () => s(a), children: v.text("revoke") })
    ] })
  ] }) }) : null;
}
function aE({ target: a, onOpenChange: o, client: c, i18n: r, onRevoked: s }) {
  const [d, p] = C.useState(""), [v, h] = C.useState(""), [S, b] = C.useState(), [m, _] = C.useState(!1), [D, j] = C.useState("");
  if (C.useEffect(() => {
    a && (p(""), h(""), b(void 0), j(my("revoke")));
  }, [a]), !a) return null;
  const H = async (U) => {
    if (U.preventDefault(), !vy(d)) {
      h(r.text("invalidReason"));
      return;
    }
    h(""), b(void 0), _(!0);
    const B = {
      applicationKey: a.applicationKey,
      keyId: a.keyId,
      reason: d.trim(),
      idempotencyKey: D
    };
    try {
      await c.revoke(B), s();
    } catch (Z) {
      b(Z instanceof Lt ? Z : new Lt(0, "network_error"));
    } finally {
      _(!1);
    }
  };
  return /* @__PURE__ */ x.jsx(GC, { open: !!a, onOpenChange: (U) => {
    m || o(U);
  }, children: /* @__PURE__ */ x.jsxs(YC, { title: r.text("revokeTitle"), description: r.text("revokeDescription"), children: [
    /* @__PURE__ */ x.jsxs("div", { className: "pi-impact-key", children: [
      /* @__PURE__ */ x.jsx("code", { children: a.applicationKey }),
      /* @__PURE__ */ x.jsx("span", { children: "/" }),
      /* @__PURE__ */ x.jsx("code", { children: a.keyId }),
      /* @__PURE__ */ x.jsx("small", { children: a.publicKeyThumbprint })
    ] }),
    /* @__PURE__ */ x.jsxs("form", { className: "pi-form", onSubmit: H, children: [
      S ? /* @__PURE__ */ x.jsx(hy, { failure: S, i18n: r }) : null,
      /* @__PURE__ */ x.jsx(Qa, { label: r.text("operationReason"), error: v, htmlFor: "pi-revoke-reason", children: /* @__PURE__ */ x.jsx(mf, { id: "pi-revoke-reason", value: d, onChange: (U) => p(U.target.value), placeholder: r.text("revokeReasonPlaceholder"), rows: 3, maxLength: 512, "aria-invalid": !!v }) }),
      /* @__PURE__ */ x.jsxs("div", { className: "pi-dialog-actions", children: [
        /* @__PURE__ */ x.jsx(qC, { asChild: !0, children: /* @__PURE__ */ x.jsx(It, { type: "button", disabled: m, children: r.text("cancel") }) }),
        /* @__PURE__ */ x.jsx(It, { type: "submit", variant: "danger", disabled: m, children: m ? r.text("revoking") : r.text("confirmRevoke") })
      ] })
    ] })
  ] }) });
}
function hy({ failure: a, i18n: o }) {
  return /* @__PURE__ */ x.jsxs("div", { className: "pi-inline-error", role: "alert", children: [
    /* @__PURE__ */ x.jsx(th, { "aria-hidden": "true", size: 17 }),
    yy(a, o)
  ] });
}
function yy(a, o) {
  return a ? a.status === 401 ? o.text("sessionExpired") : a.status === 403 ? o.text("forbidden") : a.status === 404 ? o.text("notFound") : a.status === 409 ? o.text("conflict") : o.text("genericError") : o.text("genericError");
}
function Zi({ kind: a, title: o, body: c, action: r }) {
  return /* @__PURE__ */ x.jsxs("div", { className: `pi-state pi-state--${a}`, children: [
    a === "loading" ? /* @__PURE__ */ x.jsx("span", { className: "pi-spinner", "aria-hidden": "true" }) : a === "error" ? /* @__PURE__ */ x.jsx(th, { "aria-hidden": "true", size: 22 }) : /* @__PURE__ */ x.jsx(eh, { "aria-hidden": "true", size: 22 }),
    /* @__PURE__ */ x.jsx("strong", { children: o }),
    c ? /* @__PURE__ */ x.jsx("p", { children: c }) : null,
    r
  ] });
}
function Uf({ item: a, i18n: o }) {
  const c = by(a);
  return /* @__PURE__ */ x.jsx(BC, { tone: c === "active" ? "success" : c === "expired" ? "warning" : "danger", children: o.text(c) });
}
function El({ label: a, value: o, code: c = !1 }) {
  return /* @__PURE__ */ x.jsxs("div", { className: "pi-definition", children: [
    /* @__PURE__ */ x.jsx("span", { className: "pi-definition-label", children: a }),
    /* @__PURE__ */ x.jsx("span", { className: c ? "pi-code" : void 0, children: o })
  ] });
}
function iE({ item: a, i18n: o, onOpen: c }) {
  return /* @__PURE__ */ x.jsxs("button", { className: "pi-mobile-card", onClick: (r) => c(r.currentTarget), children: [
    /* @__PURE__ */ x.jsxs("span", { children: [
      /* @__PURE__ */ x.jsx("code", { children: a.applicationKey }),
      /* @__PURE__ */ x.jsx(Uf, { item: a, i18n: o })
    ] }),
    /* @__PURE__ */ x.jsx("strong", { children: a.keyId }),
    /* @__PURE__ */ x.jsxs("small", { children: [
      o.text("fingerprint"),
      ": ",
      Sy(a.publicKeyThumbprint)
    ] })
  ] });
}
function ks(a, o) {
  return { accessorKey: a, header: o, cell: ({ getValue: c }) => /* @__PURE__ */ x.jsx("code", { className: "pi-code", children: String(c()) }) };
}
function uE(a, o) {
  const c = {
    applicationKey: "application",
    keyId: "keyId",
    subjectId: "subject",
    status: "status",
    publicKeyThumbprint: "fingerprint",
    expires: "expires"
  };
  return c[a] ? o.text(c[a]) : a;
}
function Sy(a) {
  return a.length <= 18 ? a : `${a.slice(0, 9)}…${a.slice(-7)}`;
}
function by(a) {
  return a.status === "revoked" ? "revoked" : a.expiresAtMillis !== void 0 && a.expiresAtMillis <= Date.now() ? "expired" : "active";
}
function Vf(a) {
  return a.status === "active" && (a.expiresAtMillis === void 0 || a.expiresAtMillis > Date.now());
}
function Uo(a) {
  return `${a.applicationKey}\0${a.keyId}`;
}
function oE(a, o) {
  return a.applicationKey === o.applicationKey && a.keyId === o.keyId;
}
function Vo(a, o) {
  setTimeout(() => {
    const c = a != null && a.isConnected ? a : o != null && o.isConnected ? o : void 0;
    c == null || c.focus();
  }, 0);
}
const hf = "praxis-identity-module-v0.1.0";
let Js = 0;
function rE(a, o) {
  if (!(a instanceof HTMLElement)) throw new TypeError("Praxis Identity mount container is invalid");
  Mb(o), cE(), Js += 1;
  const c = O1.createRoot(a);
  c.render(/* @__PURE__ */ x.jsx(tE, { host: o }));
  let r = !0;
  return {
    unmount() {
      var s;
      r && (r = !1, c.unmount(), Js -= 1, Js === 0 && ((s = document.querySelector(`style[data-praxis-module="${hf}"]`)) == null || s.remove()));
    }
  };
}
function cE() {
  if (document.querySelector(`style[data-praxis-module="${hf}"]`)) return;
  const a = document.createElement("style");
  a.dataset.praxisModule = hf, a.textContent = w1, document.head.append(a);
}
var qm;
(qm = window.__PRAXIS_CONSOLE_SOURCE_MODULE_REGISTRY_V1__) == null || qm.register({
  moduleKey: "praxis-identity",
  ownerService: "praxis-identity",
  version: "0.1.0",
  exports: { mountPraxisIdentityModule: rE }
});
export {
  rE as mountPraxisIdentityModule
};
