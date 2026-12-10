function W1(l, u) {
  for (var c = 0; c < u.length; c++) {
    const r = u[c];
    if (typeof r != "string" && !Array.isArray(r)) {
      for (const s in r)
        if (s !== "default" && !(s in l)) {
          const d = Object.getOwnPropertyDescriptor(r, s);
          d && Object.defineProperty(l, s, d.get ? d : {
            enumerable: !0,
            get: () => r[s]
          });
        }
    }
  }
  return Object.freeze(Object.defineProperty(l, Symbol.toStringTag, { value: "Module" }));
}
function ex(l) {
  return l && l.__esModule && Object.prototype.hasOwnProperty.call(l, "default") ? l.default : l;
}
var Ks = { exports: {} }, $i = {};
/**
 * @license React
 * react-jsx-runtime.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Tv;
function tx() {
  if (Tv) return $i;
  Tv = 1;
  var l = Symbol.for("react.transitional.element"), u = Symbol.for("react.fragment");
  function c(r, s, d) {
    var g = null;
    if (d !== void 0 && (g = "" + d), s.key !== void 0 && (g = "" + s.key), "key" in s) {
      d = {};
      for (var v in s)
        v !== "key" && (d[v] = s[v]);
    } else d = s;
    return s = d.ref, {
      $$typeof: l,
      type: r,
      key: g,
      ref: s !== void 0 ? s : null,
      props: d
    };
  }
  return $i.Fragment = u, $i.jsx = c, $i.jsxs = c, $i;
}
var Ov;
function nx() {
  return Ov || (Ov = 1, Ks.exports = tx()), Ks.exports;
}
var m = nx(), Ys = { exports: {} }, ki = {}, Xs = { exports: {} }, Qs = {};
/**
 * @license React
 * scheduler.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var wv;
function lx() {
  return wv || (wv = 1, (function(l) {
    function u(k, G) {
      var $ = k.length;
      k.push(G);
      e: for (; 0 < $; ) {
        var de = $ - 1 >>> 1, Se = k[de];
        if (0 < s(Se, G))
          k[de] = G, k[$] = Se, $ = de;
        else break e;
      }
    }
    function c(k) {
      return k.length === 0 ? null : k[0];
    }
    function r(k) {
      if (k.length === 0) return null;
      var G = k[0], $ = k.pop();
      if ($ !== G) {
        k[0] = $;
        e: for (var de = 0, Se = k.length, We = Se >>> 1; de < We; ) {
          var vt = 2 * (de + 1) - 1, cn = k[vt], z = vt + 1, K = k[z];
          if (0 > s(cn, $))
            z < Se && 0 > s(K, cn) ? (k[de] = K, k[z] = $, de = z) : (k[de] = cn, k[vt] = $, de = vt);
          else if (z < Se && 0 > s(K, $))
            k[de] = K, k[z] = $, de = z;
          else break e;
        }
      }
      return G;
    }
    function s(k, G) {
      var $ = k.sortIndex - G.sortIndex;
      return $ !== 0 ? $ : k.id - G.id;
    }
    if (l.unstable_now = void 0, typeof performance == "object" && typeof performance.now == "function") {
      var d = performance;
      l.unstable_now = function() {
        return d.now();
      };
    } else {
      var g = Date, v = g.now();
      l.unstable_now = function() {
        return g.now() - v;
      };
    }
    var y = [], b = [], C = 1, h = null, E = 3, w = !1, H = !1, j = !1, V = !1, U = typeof setTimeout == "function" ? setTimeout : null, Q = typeof clearTimeout == "function" ? clearTimeout : null, X = typeof setImmediate < "u" ? setImmediate : null;
    function W(k) {
      for (var G = c(b); G !== null; ) {
        if (G.callback === null) r(b);
        else if (G.startTime <= k)
          r(b), G.sortIndex = G.expirationTime, u(y, G);
        else break;
        G = c(b);
      }
    }
    function N(k) {
      if (j = !1, W(k), !H)
        if (c(y) !== null)
          H = !0, Y || (Y = !0, se());
        else {
          var G = c(b);
          G !== null && je(N, G.startTime - k);
        }
    }
    var Y = !1, q = -1, Z = 5, ce = -1;
    function me() {
      return V ? !0 : !(l.unstable_now() - ce < Z);
    }
    function ze() {
      if (V = !1, Y) {
        var k = l.unstable_now();
        ce = k;
        var G = !0;
        try {
          e: {
            H = !1, j && (j = !1, Q(q), q = -1), w = !0;
            var $ = E;
            try {
              t: {
                for (W(k), h = c(y); h !== null && !(h.expirationTime > k && me()); ) {
                  var de = h.callback;
                  if (typeof de == "function") {
                    h.callback = null, E = h.priorityLevel;
                    var Se = de(
                      h.expirationTime <= k
                    );
                    if (k = l.unstable_now(), typeof Se == "function") {
                      h.callback = Se, W(k), G = !0;
                      break t;
                    }
                    h === c(y) && r(y), W(k);
                  } else r(y);
                  h = c(y);
                }
                if (h !== null) G = !0;
                else {
                  var We = c(b);
                  We !== null && je(
                    N,
                    We.startTime - k
                  ), G = !1;
                }
              }
              break e;
            } finally {
              h = null, E = $, w = !1;
            }
            G = void 0;
          }
        } finally {
          G ? se() : Y = !1;
        }
      }
    }
    var se;
    if (typeof X == "function")
      se = function() {
        X(ze);
      };
    else if (typeof MessageChannel < "u") {
      var Pe = new MessageChannel(), dt = Pe.port2;
      Pe.port1.onmessage = ze, se = function() {
        dt.postMessage(null);
      };
    } else
      se = function() {
        U(ze, 0);
      };
    function je(k, G) {
      q = U(function() {
        k(l.unstable_now());
      }, G);
    }
    l.unstable_IdlePriority = 5, l.unstable_ImmediatePriority = 1, l.unstable_LowPriority = 4, l.unstable_NormalPriority = 3, l.unstable_Profiling = null, l.unstable_UserBlockingPriority = 2, l.unstable_cancelCallback = function(k) {
      k.callback = null;
    }, l.unstable_forceFrameRate = function(k) {
      0 > k || 125 < k ? console.error(
        "forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"
      ) : Z = 0 < k ? Math.floor(1e3 / k) : 5;
    }, l.unstable_getCurrentPriorityLevel = function() {
      return E;
    }, l.unstable_next = function(k) {
      switch (E) {
        case 1:
        case 2:
        case 3:
          var G = 3;
          break;
        default:
          G = E;
      }
      var $ = E;
      E = G;
      try {
        return k();
      } finally {
        E = $;
      }
    }, l.unstable_requestPaint = function() {
      V = !0;
    }, l.unstable_runWithPriority = function(k, G) {
      switch (k) {
        case 1:
        case 2:
        case 3:
        case 4:
        case 5:
          break;
        default:
          k = 3;
      }
      var $ = E;
      E = k;
      try {
        return G();
      } finally {
        E = $;
      }
    }, l.unstable_scheduleCallback = function(k, G, $) {
      var de = l.unstable_now();
      switch (typeof $ == "object" && $ !== null ? ($ = $.delay, $ = typeof $ == "number" && 0 < $ ? de + $ : de) : $ = de, k) {
        case 1:
          var Se = -1;
          break;
        case 2:
          Se = 250;
          break;
        case 5:
          Se = 1073741823;
          break;
        case 4:
          Se = 1e4;
          break;
        default:
          Se = 5e3;
      }
      return Se = $ + Se, k = {
        id: C++,
        callback: G,
        priorityLevel: k,
        startTime: $,
        expirationTime: Se,
        sortIndex: -1
      }, $ > de ? (k.sortIndex = $, u(b, k), c(y) === null && k === c(b) && (j ? (Q(q), q = -1) : j = !0, je(N, $ - de))) : (k.sortIndex = Se, u(y, k), H || w || (H = !0, Y || (Y = !0, se()))), k;
    }, l.unstable_shouldYield = me, l.unstable_wrapCallback = function(k) {
      var G = E;
      return function() {
        var $ = E;
        E = G;
        try {
          return k.apply(this, arguments);
        } finally {
          E = $;
        }
      };
    };
  })(Qs)), Qs;
}
var Dv;
function ax() {
  return Dv || (Dv = 1, Xs.exports = lx()), Xs.exports;
}
var Zs = { exports: {} }, fe = {};
/**
 * @license React
 * react.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Av;
function ix() {
  if (Av) return fe;
  Av = 1;
  var l = Symbol.for("react.transitional.element"), u = Symbol.for("react.portal"), c = Symbol.for("react.fragment"), r = Symbol.for("react.strict_mode"), s = Symbol.for("react.profiler"), d = Symbol.for("react.consumer"), g = Symbol.for("react.context"), v = Symbol.for("react.forward_ref"), y = Symbol.for("react.suspense"), b = Symbol.for("react.memo"), C = Symbol.for("react.lazy"), h = Symbol.for("react.activity"), E = Symbol.for("react.view_transition"), w = Symbol.iterator;
  function H(z) {
    return z === null || typeof z != "object" ? null : (z = w && z[w] || z["@@iterator"], typeof z == "function" ? z : null);
  }
  var j = {
    isMounted: function() {
      return !1;
    },
    enqueueForceUpdate: function() {
    },
    enqueueReplaceState: function() {
    },
    enqueueSetState: function() {
    }
  }, V = Object.assign, U = {};
  function Q(z, K, te) {
    this.props = z, this.context = K, this.refs = U, this.updater = te || j;
  }
  Q.prototype.isReactComponent = {}, Q.prototype.setState = function(z, K) {
    if (typeof z != "object" && typeof z != "function" && z != null)
      throw Error(
        "takes an object of state variables to update or a function which returns an object of state variables."
      );
    this.updater.enqueueSetState(this, z, K, "setState");
  }, Q.prototype.forceUpdate = function(z) {
    this.updater.enqueueForceUpdate(this, z, "forceUpdate");
  };
  function X() {
  }
  X.prototype = Q.prototype;
  function W(z, K, te) {
    this.props = z, this.context = K, this.refs = U, this.updater = te || j;
  }
  var N = W.prototype = new X();
  N.constructor = W, V(N, Q.prototype), N.isPureReactComponent = !0;
  var Y = Array.isArray;
  function q() {
  }
  var Z = { H: null, A: null, T: null, S: null }, ce = Object.prototype.hasOwnProperty;
  function me(z, K, te) {
    var ne = te.ref;
    return {
      $$typeof: l,
      type: z,
      key: K,
      ref: ne !== void 0 ? ne : null,
      props: te
    };
  }
  function ze(z, K) {
    return me(z.type, K, z.props);
  }
  function se(z) {
    return typeof z == "object" && z !== null && z.$$typeof === l;
  }
  function Pe(z) {
    var K = { "=": "=0", ":": "=2" };
    return "$" + z.replace(/[=:]/g, function(te) {
      return K[te];
    });
  }
  var dt = /\/+/g;
  function je(z, K) {
    return typeof z == "object" && z !== null && z.key != null ? Pe("" + z.key) : K.toString(36);
  }
  function k(z) {
    switch (z.status) {
      case "fulfilled":
        return z.value;
      case "rejected":
        throw z.reason;
      default:
        switch (typeof z.status == "string" ? z.then(q, q) : (z.status = "pending", z.then(
          function(K) {
            z.status === "pending" && (z.status = "fulfilled", z.value = K);
          },
          function(K) {
            z.status === "pending" && (z.status = "rejected", z.reason = K);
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
  function G(z, K, te, ne, Ce) {
    var _e = typeof z;
    (_e === "undefined" || _e === "boolean") && (z = null);
    var Re = !1;
    if (z === null) Re = !0;
    else
      switch (_e) {
        case "bigint":
        case "string":
        case "number":
          Re = !0;
          break;
        case "object":
          switch (z.$$typeof) {
            case l:
            case u:
              Re = !0;
              break;
            case C:
              return Re = z._init, G(
                Re(z._payload),
                K,
                te,
                ne,
                Ce
              );
          }
      }
    if (Re)
      return Ce = Ce(z), Re = ne === "" ? "." + je(z, 0) : ne, Y(Ce) ? (te = "", Re != null && (te = Re.replace(dt, "$&/") + "/"), G(Ce, K, te, "", function(Ot) {
        return Ot;
      })) : Ce != null && (se(Ce) && (Ce = ze(
        Ce,
        te + (Ce.key == null || z && z.key === Ce.key ? "" : ("" + Ce.key).replace(
          dt,
          "$&/"
        ) + "/") + Re
      )), K.push(Ce)), 1;
    Re = 0;
    var ee = ne === "" ? "." : ne + ":";
    if (Y(z))
      for (var ue = 0; ue < z.length; ue++)
        ne = z[ue], _e = ee + je(ne, ue), Re += G(
          ne,
          K,
          te,
          _e,
          Ce
        );
    else if (ue = H(z), typeof ue == "function")
      for (z = ue.call(z), ue = 0; !(ne = z.next()).done; )
        ne = ne.value, _e = ee + je(ne, ue++), Re += G(
          ne,
          K,
          te,
          _e,
          Ce
        );
    else if (_e === "object") {
      if (typeof z.then == "function")
        return G(
          k(z),
          K,
          te,
          ne,
          Ce
        );
      throw K = String(z), Error(
        "Objects are not valid as a React child (found: " + (K === "[object Object]" ? "object with keys {" + Object.keys(z).join(", ") + "}" : K) + "). If you meant to render a collection of children, use an array instead."
      );
    }
    return Re;
  }
  function $(z, K, te) {
    if (z == null) return z;
    var ne = [], Ce = 0;
    return G(z, ne, "", "", function(_e) {
      return K.call(te, _e, Ce++);
    }), ne;
  }
  function de(z) {
    if (z._status === -1) {
      var K = z._result, te = K();
      te.then(
        function(ne) {
          (z._status === 0 || z._status === -1) && (z._status = 1, z._result = ne, te.status === void 0 && (te.status = "fulfilled", te.value = ne));
        },
        function(ne) {
          (z._status === 0 || z._status === -1) && (z._status = 2, z._result = ne, te.status === void 0 && (te.status = "rejected", te.reason = ne));
        }
      ), z._status === -1 && (z._status = 0, z._result = te);
    }
    if (z._status === 1) return z._result.default;
    throw z._result;
  }
  var Se = typeof reportError == "function" ? reportError : function(z) {
    if (typeof window == "object" && typeof window.ErrorEvent == "function") {
      var K = new window.ErrorEvent("error", {
        bubbles: !0,
        cancelable: !0,
        message: typeof z == "object" && z !== null && typeof z.message == "string" ? String(z.message) : String(z),
        error: z
      });
      if (!window.dispatchEvent(K)) return;
    } else if (typeof process == "object" && typeof process.emit == "function") {
      process.emit("uncaughtException", z);
      return;
    }
    console.error(z);
  };
  function We(z) {
    var K = Z.T, te = {};
    te.types = K !== null ? K.types : null, Z.T = te;
    try {
      var ne = z(), Ce = Z.S;
      Ce !== null && Ce(te, ne), typeof ne == "object" && ne !== null && typeof ne.then == "function" && ne.then(q, Se);
    } catch (_e) {
      Se(_e);
    } finally {
      K !== null && te.types !== null && (K.types = te.types), Z.T = K;
    }
  }
  function vt(z) {
    var K = Z.T;
    if (K !== null) {
      var te = K.types;
      te === null ? K.types = [z] : te.indexOf(z) === -1 && te.push(z);
    } else We(vt.bind(null, z));
  }
  var cn = {
    map: $,
    forEach: function(z, K, te) {
      $(
        z,
        function() {
          K.apply(this, arguments);
        },
        te
      );
    },
    count: function(z) {
      var K = 0;
      return $(z, function() {
        K++;
      }), K;
    },
    toArray: function(z) {
      return $(z, function(K) {
        return K;
      }) || [];
    },
    only: function(z) {
      if (!se(z))
        throw Error(
          "React.Children.only expected to receive a single React element child."
        );
      return z;
    }
  };
  return fe.Activity = h, fe.Children = cn, fe.Component = Q, fe.Fragment = c, fe.Profiler = s, fe.PureComponent = W, fe.StrictMode = r, fe.Suspense = y, fe.ViewTransition = E, fe.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = Z, fe.__COMPILER_RUNTIME = {
    __proto__: null,
    c: function(z) {
      return Z.H.useMemoCache(z);
    }
  }, fe.addTransitionType = vt, fe.cache = function(z) {
    return function() {
      return z.apply(null, arguments);
    };
  }, fe.cacheSignal = function() {
    return null;
  }, fe.cloneElement = function(z, K, te) {
    if (z == null)
      throw Error(
        "The argument must be a React element, but you passed " + z + "."
      );
    var ne = V({}, z.props), Ce = z.key;
    if (K != null)
      for (_e in K.key !== void 0 && (Ce = "" + K.key), K)
        !ce.call(K, _e) || _e === "key" || _e === "__self" || _e === "__source" || _e === "ref" && K.ref === void 0 || (ne[_e] = K[_e]);
    var _e = arguments.length - 2;
    if (_e === 1) ne.children = te;
    else if (1 < _e) {
      for (var Re = Array(_e), ee = 0; ee < _e; ee++)
        Re[ee] = arguments[ee + 2];
      ne.children = Re;
    }
    return me(z.type, Ce, ne);
  }, fe.createContext = function(z) {
    return z = {
      $$typeof: g,
      _currentValue: z,
      _currentValue2: z,
      _threadCount: 0,
      Provider: null,
      Consumer: null
    }, z.Provider = z, z.Consumer = {
      $$typeof: d,
      _context: z
    }, z;
  }, fe.createElement = function(z, K, te) {
    var ne, Ce = {}, _e = null;
    if (K != null)
      for (ne in K.key !== void 0 && (_e = "" + K.key), K)
        ce.call(K, ne) && ne !== "key" && ne !== "__self" && ne !== "__source" && (Ce[ne] = K[ne]);
    var Re = arguments.length - 2;
    if (Re === 1) Ce.children = te;
    else if (1 < Re) {
      for (var ee = Array(Re), ue = 0; ue < Re; ue++)
        ee[ue] = arguments[ue + 2];
      Ce.children = ee;
    }
    if (z && z.defaultProps)
      for (ne in Re = z.defaultProps, Re)
        Ce[ne] === void 0 && (Ce[ne] = Re[ne]);
    return me(z, _e, Ce);
  }, fe.createRef = function() {
    return { current: null };
  }, fe.forwardRef = function(z) {
    return { $$typeof: v, render: z };
  }, fe.isValidElement = se, fe.lazy = function(z) {
    return {
      $$typeof: C,
      _payload: { _status: -1, _result: z },
      _init: de
    };
  }, fe.memo = function(z, K) {
    return {
      $$typeof: b,
      type: z,
      compare: K === void 0 ? null : K
    };
  }, fe.startTransition = We, fe.unstable_useCacheRefresh = function() {
    return Z.H.useCacheRefresh();
  }, fe.use = function(z) {
    return Z.H.use(z);
  }, fe.useActionState = function(z, K, te) {
    return Z.H.useActionState(z, K, te);
  }, fe.useCallback = function(z, K) {
    return Z.H.useCallback(z, K);
  }, fe.useContext = function(z) {
    return Z.H.useContext(z);
  }, fe.useDebugValue = function() {
  }, fe.useDeferredValue = function(z, K) {
    return Z.H.useDeferredValue(z, K);
  }, fe.useEffect = function(z, K) {
    return Z.H.useEffect(z, K);
  }, fe.useEffectEvent = function(z) {
    return Z.H.useEffectEvent(z);
  }, fe.useId = function() {
    return Z.H.useId();
  }, fe.useImperativeHandle = function(z, K, te) {
    return Z.H.useImperativeHandle(z, K, te);
  }, fe.useInsertionEffect = function(z, K) {
    return Z.H.useInsertionEffect(z, K);
  }, fe.useLayoutEffect = function(z, K) {
    return Z.H.useLayoutEffect(z, K);
  }, fe.useMemo = function(z, K) {
    return Z.H.useMemo(z, K);
  }, fe.useOptimistic = function(z, K) {
    return Z.H.useOptimistic(z, K);
  }, fe.useReducer = function(z, K, te) {
    return Z.H.useReducer(z, K, te);
  }, fe.useRef = function(z) {
    return Z.H.useRef(z);
  }, fe.useState = function(z) {
    return Z.H.useState(z);
  }, fe.useSyncExternalStore = function(z, K, te) {
    return Z.H.useSyncExternalStore(
      z,
      K,
      te
    );
  }, fe.useTransition = function() {
    return Z.H.useTransition();
  }, fe.version = "19.3.1", fe;
}
var Mv;
function Vf() {
  return Mv || (Mv = 1, Zs.exports = ix()), Zs.exports;
}
var Fs = { exports: {} }, ft = {};
/**
 * @license React
 * react-dom.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Nv;
function ux() {
  if (Nv) return ft;
  Nv = 1;
  var l = Vf();
  function u(C) {
    var h = "https://react.dev/errors/" + C;
    if (1 < arguments.length) {
      h += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var E = 2; E < arguments.length; E++)
        h += "&args[]=" + encodeURIComponent(arguments[E]);
    }
    return "Minified React error #" + C + "; visit " + h + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function c() {
  }
  var r = {
    d: {
      f: c,
      r: function() {
        throw Error(u(522));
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
  }, s = Symbol.for("react.portal"), d = Symbol.for("react.recoverable"), g = Symbol.for("react.optimistic_key");
  function v(C, h, E) {
    var w = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
    return {
      $$typeof: s,
      key: w == null ? null : w === g ? g : "" + w,
      children: C,
      containerInfo: h,
      implementation: E
    };
  }
  var y = l.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  function b(C, h) {
    if (C === "font") return "";
    if (typeof h == "string")
      return h === "use-credentials" ? h : "";
  }
  return ft.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = r, ft.browser = function(C) {
    return { $$typeof: d, _reason: C };
  }, ft.createPortal = function(C, h) {
    var E = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
    if (!h || h.nodeType !== 1 && h.nodeType !== 9 && h.nodeType !== 11)
      throw Error(u(299));
    return v(C, h, null, E);
  }, ft.flushSync = function(C) {
    var h = y.T, E = r.p;
    try {
      if (y.T = null, r.p = 2, C) return C();
    } finally {
      y.T = h, r.p = E, r.d.f();
    }
  }, ft.preconnect = function(C, h) {
    typeof C == "string" && (h ? (h = h.crossOrigin, h = typeof h == "string" ? h === "use-credentials" ? h : "" : void 0) : h = null, r.d.C(C, h));
  }, ft.prefetchDNS = function(C) {
    typeof C == "string" && r.d.D(C);
  }, ft.preinit = function(C, h) {
    if (typeof C == "string" && h && typeof h.as == "string") {
      var E = h.as, w = b(E, h.crossOrigin), H = typeof h.integrity == "string" ? h.integrity : void 0, j = typeof h.fetchPriority == "string" ? h.fetchPriority : void 0;
      E === "style" ? r.d.S(
        C,
        typeof h.precedence == "string" ? h.precedence : void 0,
        {
          crossOrigin: w,
          integrity: H,
          fetchPriority: j
        }
      ) : E === "script" && r.d.X(C, {
        crossOrigin: w,
        integrity: H,
        fetchPriority: j,
        nonce: typeof h.nonce == "string" ? h.nonce : void 0
      });
    }
  }, ft.preinitModule = function(C, h) {
    if (typeof C == "string")
      if (typeof h == "object" && h !== null) {
        if (h.as == null || h.as === "script") {
          var E = b(
            h.as,
            h.crossOrigin
          );
          r.d.M(C, {
            crossOrigin: E,
            integrity: typeof h.integrity == "string" ? h.integrity : void 0,
            nonce: typeof h.nonce == "string" ? h.nonce : void 0,
            fetchPriority: typeof h.fetchPriority == "string" ? h.fetchPriority : void 0
          });
        }
      } else h == null && r.d.M(C);
  }, ft.preload = function(C, h) {
    if (typeof C == "string" && typeof h == "object" && h !== null && typeof h.as == "string") {
      var E = h.as, w = b(E, h.crossOrigin);
      r.d.L(C, E, {
        crossOrigin: w,
        integrity: typeof h.integrity == "string" ? h.integrity : void 0,
        nonce: typeof h.nonce == "string" ? h.nonce : void 0,
        type: typeof h.type == "string" ? h.type : void 0,
        fetchPriority: typeof h.fetchPriority == "string" ? h.fetchPriority : void 0,
        referrerPolicy: typeof h.referrerPolicy == "string" ? h.referrerPolicy : void 0,
        imageSrcSet: typeof h.imageSrcSet == "string" ? h.imageSrcSet : void 0,
        imageSizes: typeof h.imageSizes == "string" ? h.imageSizes : void 0,
        media: typeof h.media == "string" ? h.media : void 0
      });
    }
  }, ft.preloadModule = function(C, h) {
    if (typeof C == "string")
      if (h) {
        var E = b(h.as, h.crossOrigin);
        r.d.m(C, {
          as: typeof h.as == "string" && h.as !== "script" ? h.as : void 0,
          crossOrigin: E,
          integrity: typeof h.integrity == "string" ? h.integrity : void 0,
          nonce: typeof h.nonce == "string" ? h.nonce : void 0,
          fetchPriority: typeof h.fetchPriority == "string" ? h.fetchPriority : void 0
        });
      } else r.d.m(C);
  }, ft.requestFormReset = function(C) {
    r.d.r(C);
  }, ft.unstable_batchedUpdates = function(C, h) {
    return C(h);
  }, ft.useFormState = function(C, h, E) {
    return y.H.useFormState(C, h, E);
  }, ft.useFormStatus = function() {
    return y.H.useHostTransitionStatus();
  }, ft.version = "19.3.1", ft;
}
var jv;
function sh() {
  if (jv) return Fs.exports;
  jv = 1;
  function l() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(l);
      } catch (u) {
        console.error(u);
      }
  }
  return l(), Fs.exports = ux(), Fs.exports;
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
var Hv;
function ox() {
  if (Hv) return ki;
  Hv = 1;
  var l = ax(), u = Vf(), c = sh();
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
  function g(e) {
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
  function y(e) {
    if (d(e) !== e)
      throw Error(r(188));
  }
  function b(e) {
    var t = e.alternate;
    if (!t) {
      if (t = d(e), t === null) throw Error(r(188));
      return t !== e ? null : e;
    }
    for (var n = e, a = t; ; ) {
      var i = n.return;
      if (i === null) break;
      var o = i.alternate;
      if (o === null) {
        if (a = i.return, a !== null) {
          n = a;
          continue;
        }
        break;
      }
      if (i.child === o.child) {
        for (o = i.child; o; ) {
          if (o === n) return y(i), e;
          if (o === a) return y(i), t;
          o = o.sibling;
        }
        throw Error(r(188));
      }
      if (n.return !== a.return) n = i, a = o;
      else {
        for (var f = !1, p = i.child; p; ) {
          if (p === n) {
            f = !0, n = i, a = o;
            break;
          }
          if (p === a) {
            f = !0, a = i, n = o;
            break;
          }
          p = p.sibling;
        }
        if (!f) {
          for (p = o.child; p; ) {
            if (p === n) {
              f = !0, n = o, a = i;
              break;
            }
            if (p === a) {
              f = !0, a = o, n = i;
              break;
            }
            p = p.sibling;
          }
          if (!f) throw Error(r(189));
        }
      }
      if (n.alternate !== a) throw Error(r(190));
    }
    if (n.tag !== 3) throw Error(r(188));
    return n.stateNode.current === n ? e : t;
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
  function h(e, t, n, a, i, o) {
    for (; e !== null; ) {
      if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && n(e, a, i, o) || (e.tag !== 22 || e.memoizedState === null) && (t || e.tag !== 5 && e.tag !== 27) && h(
        e.child,
        t,
        n,
        a,
        i,
        o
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
  function w(e) {
    var t = !1;
    for (e = e.return; e !== null && (e.tag === 4 && (t = !0), !(e.tag === 3 || e.tag === 5 || e.tag === 27)); )
      e = e.return;
    return t;
  }
  function H(e) {
    var t = [null, null], n = E(e);
    return n === null || j(
      t,
      e,
      n.child,
      { foundSelf: !1 }
    ), t;
  }
  function j(e, t, n, a) {
    for (; n !== null; ) {
      if (n === t) a.foundSelf = !0;
      else if (n.tag === 5 || n.tag === 27 || n.tag === 6) {
        if (a.foundSelf) return e[1] = n, !0;
        e[0] = n;
      } else if ((n.tag !== 22 || n.memoizedState === null) && j(
        e,
        t,
        n.child,
        a
      ))
        return !0;
      n = n.sibling;
    }
    return !1;
  }
  function V(e) {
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
  var U = null, Q = null;
  function X(e, t, n) {
    return e === n ? !0 : e === t ? (U = e, !0) : !1;
  }
  function W(e, t, n) {
    return e === n ? (Q = e, !1) : e === t ? (Q !== null && (U = e), !0) : !1;
  }
  function N(e) {
    if (e === null) return null;
    do
      e = e === null ? null : e.return;
    while (e && e.tag !== 5 && e.tag !== 27 && e.tag !== 3);
    return e || null;
  }
  function Y(e, t, n) {
    for (var a = 0, i = e; i; i = n(i)) a++;
    i = 0;
    for (var o = t; o; o = n(o)) i++;
    for (; 0 < a - i; ) e = n(e), a--;
    for (; 0 < i - a; ) t = n(t), i--;
    for (; a--; ) {
      if (e === t || t !== null && e === t.alternate)
        return e;
      e = n(e), t = n(t);
    }
    return null;
  }
  var q = Object.assign, Z = Symbol.for("react.element"), ce = Symbol.for("react.transitional.element"), me = Symbol.for("react.portal"), ze = Symbol.for("react.fragment"), se = Symbol.for("react.strict_mode"), Pe = Symbol.for("react.profiler"), dt = Symbol.for("react.consumer"), je = Symbol.for("react.context"), k = Symbol.for("react.forward_ref"), G = Symbol.for("react.suspense"), $ = Symbol.for("react.suspense_list"), de = Symbol.for("react.memo"), Se = Symbol.for("react.lazy"), We = Symbol.for("react.activity"), vt = Symbol.for("react.legacy_hidden"), cn = Symbol.for("react.memo_cache_sentinel"), z = Symbol.for("react.view_transition"), K = Symbol.for("react.recoverable"), te = Symbol.iterator;
  function ne(e) {
    return e === null || typeof e != "object" ? null : (e = te && e[te] || e["@@iterator"], typeof e == "function" ? e : null);
  }
  var Ce = Symbol.for("react.client.reference");
  function _e(e) {
    if (e == null) return null;
    if (typeof e == "function")
      return e.$$typeof === Ce ? null : e.displayName || e.name || null;
    if (typeof e == "string") return e;
    switch (e) {
      case ze:
        return "Fragment";
      case Pe:
        return "Profiler";
      case se:
        return "StrictMode";
      case G:
        return "Suspense";
      case $:
        return "SuspenseList";
      case We:
        return "Activity";
      case z:
        return "ViewTransition";
    }
    if (typeof e == "object")
      switch (e.$$typeof) {
        case me:
          return "Portal";
        case je:
          return e.displayName || "Context";
        case dt:
          return (e._context.displayName || "Context") + ".Consumer";
        case k:
          var t = e.render;
          return e = e.displayName, e || (e = t.displayName || t.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
        case de:
          return t = e.displayName || null, t !== null ? t : _e(e.type) || "Memo";
        case Se:
          t = e._payload, e = e._init;
          try {
            return _e(e(t));
          } catch {
          }
      }
    return null;
  }
  var Re = Array.isArray, ee = u.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, ue = c.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, Ot = {
    pending: !1,
    data: null,
    method: null,
    action: null
  }, na = [], $n = -1;
  function qt(e) {
    return { current: e };
  }
  function F(e) {
    0 > $n || (e.current = na[$n], na[$n] = null, $n--);
  }
  function ae(e, t) {
    $n++, na[$n] = e.current, e.current = t;
  }
  var et = qt(null), sn = qt(null), kn = qt(null), ou = qt(null);
  function ru(e, t) {
    switch (ae(kn, t), ae(sn, e), ae(et, null), t.nodeType) {
      case 9:
      case 11:
        e = (e = t.documentElement) && (e = e.namespaceURI) ? Um(e) : 0;
        break;
      default:
        if (e = t.tagName, t = t.namespaceURI)
          t = Um(t), e = Vm(t, e);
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
    F(et), ae(et, e);
  }
  function la() {
    F(et), F(sn), F(kn);
  }
  function rr(e) {
    var t = e.memoizedState;
    t !== null && (Xa._currentValue = t.memoizedState, ae(ou, e)), t = et.current;
    var n = Vm(t, e.type);
    t !== n && (ae(sn, e), ae(et, n));
  }
  function cu(e) {
    sn.current === e && (F(et), F(sn)), ou.current === e && (F(ou), Xa._currentValue = Ot);
  }
  var cr, ld;
  function Jn(e) {
    if (cr === void 0)
      try {
        throw Error();
      } catch (n) {
        var t = n.stack.trim().match(/\n( *(at )?)/);
        cr = t && t[1] || "", ld = -1 < n.stack.indexOf(`
    at`) ? " (<anonymous>)" : -1 < n.stack.indexOf("@") ? "@unknown:0:0" : "";
      }
    return `
` + cr + e + ld;
  }
  var sr = !1;
  function fr(e, t) {
    if (!e || sr) return "";
    sr = !0;
    var n = Error.prepareStackTrace;
    Error.prepareStackTrace = void 0;
    try {
      var a = {
        DetermineComponentFrameRoot: function() {
          try {
            if (t) {
              var B = function() {
                throw Error();
              };
              if (Object.defineProperty(B.prototype, "props", {
                set: function() {
                  throw Error();
                }
              }), typeof Reflect == "object" && Reflect.construct) {
                try {
                  Reflect.construct(B, []);
                } catch (I) {
                  var R = I;
                }
                Reflect.construct(e, [], B);
              } else {
                try {
                  B.call();
                } catch (I) {
                  R = I;
                }
                B = !1;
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
                  }), B = !0, new e();
                } finally {
                  B && (A !== void 0 ? Object.defineProperty(e.prototype, "props", A) : delete e.prototype.props);
                }
              }
            } else {
              try {
                throw Error();
              } catch (I) {
                R = I;
              }
              (B = e()) && typeof B.catch == "function" && B.catch(function() {
              });
            }
          } catch (I) {
            if (I && R && typeof I.stack == "string")
              return [I.stack, R.stack];
          }
          return [null, null];
        }
      };
      a.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
      var i = Object.getOwnPropertyDescriptor(
        a.DetermineComponentFrameRoot,
        "name"
      );
      i && i.configurable && Object.defineProperty(
        a.DetermineComponentFrameRoot,
        "name",
        { value: "DetermineComponentFrameRoot" }
      );
      var o = a.DetermineComponentFrameRoot(), f = o[0], p = o[1];
      if (f && p) {
        var S = f.split(`
`), O = p.split(`
`);
        for (i = a = 0; a < S.length && !S[a].includes("DetermineComponentFrameRoot"); )
          a++;
        for (; i < O.length && !O[i].includes(
          "DetermineComponentFrameRoot"
        ); )
          i++;
        if (a === S.length || i === O.length)
          for (a = S.length - 1, i = O.length - 1; 1 <= a && 0 <= i && S[a] !== O[i]; )
            i--;
        for (; 1 <= a && 0 <= i; a--, i--)
          if (S[a] !== O[i]) {
            if (a !== 1 || i !== 1)
              do
                if (a--, i--, 0 > i || S[a] !== O[i]) {
                  var M = `
` + S[a].replace(" at new ", " at ");
                  return e.displayName && M.includes("<anonymous>") && (M = M.replace("<anonymous>", e.displayName)), M;
                }
              while (1 <= a && 0 <= i);
            break;
          }
      }
    } finally {
      sr = !1, Error.prepareStackTrace = n;
    }
    return (n = e ? e.displayName || e.name : "") ? Jn(n) : "";
  }
  function l0(e, t) {
    switch (e.tag) {
      case 26:
      case 27:
      case 5:
        return Jn(e.type);
      case 16:
        return Jn("Lazy");
      case 13:
        return e.child !== t && t !== null ? Jn("Suspense Fallback") : Jn("Suspense");
      case 19:
        return Jn("SuspenseList");
      case 0:
      case 15:
        return fr(e.type, !1);
      case 11:
        return fr(e.type.render, !1);
      case 1:
        return fr(e.type, !0);
      case 31:
        return Jn("Activity");
      case 30:
        return Jn("ViewTransition");
      default:
        return "";
    }
  }
  function ad(e) {
    try {
      var t = "", n = null;
      do
        t += l0(e, n), n = e, e = e.return;
      while (e);
      return t;
    } catch (a) {
      return `
Error generating stack: ` + a.message + `
` + a.stack;
    }
  }
  var dr = Object.prototype.hasOwnProperty, gr = l.unstable_scheduleCallback, pr = l.unstable_cancelCallback, a0 = l.unstable_shouldYield, i0 = l.unstable_requestPaint, wt = l.unstable_now, u0 = l.unstable_getCurrentPriorityLevel, id = l.unstable_ImmediatePriority, ud = l.unstable_UserBlockingPriority, su = l.unstable_NormalPriority, o0 = l.unstable_LowPriority, od = l.unstable_IdlePriority, r0 = l.log, c0 = l.unstable_setDisableYieldValue, ni = null, Dt = null;
  function Pn(e) {
    if (typeof r0 == "function" && c0(e), Dt && typeof Dt.setStrictMode == "function")
      try {
        Dt.setStrictMode(ni, e);
      } catch {
      }
  }
  var At = Math.clz32 ? Math.clz32 : d0, s0 = Math.log, f0 = Math.LN2;
  function d0(e) {
    return e >>>= 0, e === 0 ? 32 : 31 - (s0(e) / f0 | 0) | 0;
  }
  var fu = 256, du = 262144, gu = 4194304;
  function Dl(e) {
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
  function pu(e, t, n) {
    var a = e.pendingLanes;
    if (a === 0) return 0;
    var i = 0, o = e.suspendedLanes, f = e.pingedLanes;
    e = e.warmLanes;
    var p = a & 134217727;
    return p !== 0 ? (a = p & ~o, a !== 0 ? i = Dl(a) : (f &= p, f !== 0 ? i = Dl(f) : n || (n = p & ~e, n !== 0 && (i = Dl(n))))) : (p = a & ~o, p !== 0 ? i = Dl(p) : f !== 0 ? i = Dl(f) : n || (n = a & ~e, n !== 0 && (i = Dl(n)))), i === 0 ? 0 : t !== 0 && t !== i && (t & o) === 0 && (o = i & -i, n = t & -t, o >= n || o === 32 && (n & 4194048) !== 0) ? t : i;
  }
  function li(e, t) {
    return (e.pendingLanes & ~(e.suspendedLanes & ~e.pingedLanes) & t) === 0;
  }
  function rd(e, t) {
    (t & 8) !== 0 && (t |= t & 32);
    var n = e.entangledLanes;
    if (n !== 0)
      for (e = e.entanglements, n &= t; 0 < n; ) {
        var a = 31 - At(n), i = 1 << a;
        t |= e[a], n &= ~i;
      }
    return t;
  }
  function g0(e, t) {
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
  function cd() {
    var e = gu;
    return gu <<= 1, (gu & 62914560) === 0 && (gu = 4194304), e;
  }
  function mr(e) {
    for (var t = [], n = 0; 31 > n; n++) t.push(e);
    return t;
  }
  function ai(e, t) {
    e.pendingLanes |= t, t !== 268435456 && (e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0);
  }
  function p0(e, t, n, a, i, o) {
    var f = e.pendingLanes;
    e.pendingLanes = n, e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0, e.expiredLanes &= n, e.entangledLanes &= n, e.errorRecoveryDisabledLanes &= n, e.shellSuspendCounter = 0;
    var p = e.entanglements, S = e.expirationTimes, O = e.hiddenUpdates;
    for (n = f & ~n; 0 < n; ) {
      var M = 31 - At(n), B = 1 << M;
      p[M] = 0, S[M] = -1;
      var R = O[M];
      if (R !== null)
        for (O[M] = null, M = 0; M < R.length; M++) {
          var A = R[M];
          A !== null && (A.lane &= -536870913);
        }
      n &= ~B;
    }
    a !== 0 && sd(e, a, 0), o !== 0 && i === 0 && e.tag !== 0 && (e.suspendedLanes |= o & ~(f & ~t));
  }
  function sd(e, t, n) {
    e.pendingLanes |= t, e.suspendedLanes &= ~t;
    var a = 31 - At(t);
    e.entangledLanes |= t, e.entanglements[a] = e.entanglements[a] | 1073741824 | n & 261930;
  }
  function fd(e, t) {
    var n = e.entangledLanes |= t;
    for (e = e.entanglements; n; ) {
      var a = 31 - At(n), i = 1 << a;
      i & t | e[a] & t && (e[a] |= t), n &= ~i;
    }
  }
  function dd(e, t) {
    var n = t & -t;
    return n = (n & 42) !== 0 ? 1 : vr(n), (n & (e.suspendedLanes | t)) !== 0 ? 0 : n;
  }
  function vr(e) {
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
  function hr(e) {
    return e &= -e, 2 < e ? 8 < e ? (e & 134217727) !== 0 ? 32 : 268435456 : 8 : 2;
  }
  function gd() {
    var e = ue.p;
    return e !== 0 ? e : (e = window.event, e === void 0 ? 32 : xv(e.type));
  }
  function pd(e, t) {
    var n = ue.p;
    try {
      return ue.p = e, t();
    } finally {
      ue.p = n;
    }
  }
  var Rn = Math.random().toString(36).slice(2), it = "__reactFiber$" + Rn, Ct = "__reactProps$" + Rn, aa = "__reactContainer$" + Rn, md = "__reactEvents$" + Rn, m0 = "__reactListeners$" + Rn, v0 = "__reactHandles$" + Rn, vd = "__reactResources$" + Rn, ii = "__reactMarker$" + Rn, mu = "__reactLoad$" + Rn;
  function vu(e) {
    delete e[it], delete e[Ct], delete e[m0], delete e[v0];
  }
  function Al(e) {
    var t;
    if (t = e[it]) return t;
    for (var n = e.parentNode; n; ) {
      if (t = n[aa] || n[it]) {
        if (n = t.alternate, t.child !== null || n !== null && n.child !== null)
          for (e = ev(e); e !== null; ) {
            if (n = e[it]) return n;
            e = ev(e);
          }
        return t;
      }
      e = n, n = e.parentNode;
    }
    return null;
  }
  function ia(e) {
    if (e = e[it] || e[aa]) {
      var t = e.tag;
      if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3)
        return e;
    }
    return null;
  }
  function ui(e) {
    var t = e.tag;
    if (t === 5 || t === 26 || t === 27 || t === 6) return e.stateNode;
    throw Error(r(33));
  }
  function ua(e) {
    var t = e[vd];
    return t || (t = e[vd] = { hoistableStyles: /* @__PURE__ */ new Map(), hoistableScripts: /* @__PURE__ */ new Map() }), t;
  }
  function tt(e) {
    e[ii] = !0;
  }
  function hd(e) {
    e[mu] = void 0;
  }
  var yd = /* @__PURE__ */ new Set(), Sd = {};
  function Ml(e, t) {
    oa(e, t), oa(e + "Capture", t);
  }
  function oa(e, t) {
    for (Sd[e] = t, e = 0; e < t.length; e++)
      yd.add(t[e]);
  }
  var h0 = RegExp(
    "^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"
  ), xd = {}, bd = {};
  function y0(e) {
    return dr.call(bd, e) ? !0 : dr.call(xd, e) ? !1 : h0.test(e) ? bd[e] = !0 : (xd[e] = !0, !1);
  }
  var Te = !1;
  function Cd() {
    var e = Te;
    return Te = !1, e;
  }
  function hu(e, t, n) {
    if (y0(t))
      if (n === null) e.removeAttribute(t);
      else {
        switch (typeof n) {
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
        e.setAttribute(t, n);
      }
  }
  function yu(e, t, n) {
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
  function Tn(e, t, n, a) {
    if (a === null) e.removeAttribute(n);
    else {
      switch (typeof a) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          e.removeAttribute(n);
          return;
      }
      e.setAttributeNS(t, n, a);
    }
  }
  function Mt(e) {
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
  function _d(e) {
    var t = e.type;
    return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
  }
  function S0(e, t, n) {
    var a = Object.getOwnPropertyDescriptor(
      e.constructor.prototype,
      t
    );
    if (!e.hasOwnProperty(t) && typeof a < "u" && typeof a.get == "function" && typeof a.set == "function") {
      var i = a.get, o = a.set;
      return Object.defineProperty(e, t, {
        configurable: !0,
        get: function() {
          return i.call(this);
        },
        set: function(f) {
          n = "" + f, o.call(this, f);
        }
      }), Object.defineProperty(e, t, {
        enumerable: a.enumerable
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
  function yr(e) {
    if (!e._valueTracker) {
      var t = _d(e) ? "checked" : "value";
      e._valueTracker = S0(
        e,
        t,
        "" + e[t]
      );
    }
  }
  function Ed(e) {
    if (!e) return !1;
    var t = e._valueTracker;
    if (!t) return !0;
    var n = t.getValue(), a = "";
    return e && (a = _d(e) ? e.checked ? "true" : "false" : e.value), e = a, e !== n ? (t.setValue(e), !0) : !1;
  }
  var x0 = /[\n"\\]/g;
  function Kt(e) {
    return e.replace(
      x0,
      function(t) {
        return "\\" + t.charCodeAt(0).toString(16) + " ";
      }
    );
  }
  function Sr(e, t, n, a, i, o, f, p) {
    e.name = "", f != null && typeof f != "function" && typeof f != "symbol" && typeof f != "boolean" ? e.type = f : e.removeAttribute("type"), t != null ? f === "number" ? (t === 0 && e.value === "" || e.value != t) && (e.value = "" + Mt(t)) : e.value !== "" + Mt(t) && (e.value = "" + Mt(t)) : f !== "submit" && f !== "reset" || e.removeAttribute("value"), t != null ? f === "number" && e.value == t ? xr(e, Mt(e.value)) : xr(e, Mt(t)) : n != null ? xr(e, Mt(n)) : a != null && e.removeAttribute("value"), i == null && o != null && (e.defaultChecked = !!o), i != null && (e.checked = i && typeof i != "function" && typeof i != "symbol"), p != null && typeof p != "function" && typeof p != "symbol" && typeof p != "boolean" ? e.name = "" + Mt(p) : e.removeAttribute("name");
  }
  function zd(e, t, n, a, i, o, f, p) {
    if (o != null && typeof o != "function" && typeof o != "symbol" && typeof o != "boolean" && (e.type = o), t != null || n != null) {
      if (!(o !== "submit" && o !== "reset" || t != null)) {
        yr(e);
        return;
      }
      n = n != null ? "" + Mt(n) : "", t = t != null ? "" + Mt(t) : n, p || t === e.value || (e.value = t), e.defaultValue = t;
    }
    a = a ?? i, a = typeof a != "function" && typeof a != "symbol" && !!a, e.checked = p ? e.checked : !!a, e.defaultChecked = !!a, f != null && typeof f != "function" && typeof f != "symbol" && typeof f != "boolean" && (e.name = f), yr(e);
  }
  function xr(e, t) {
    e.defaultValue !== "" + t && (e.defaultValue = "" + t);
  }
  function ra(e, t, n, a) {
    if (e = e.options, t) {
      t = {};
      for (var i = 0; i < n.length; i++)
        t["$" + n[i]] = !0;
      for (n = 0; n < e.length; n++)
        i = t.hasOwnProperty("$" + e[n].value), e[n].selected !== i && (e[n].selected = i), i && a && (e[n].defaultSelected = !0);
    } else {
      for (n = "" + Mt(n), t = null, i = 0; i < e.length; i++) {
        if (e[i].value === n) {
          e[i].selected = !0, a && (e[i].defaultSelected = !0);
          return;
        }
        t !== null || e[i].disabled || (t = e[i]);
      }
      t !== null && (t.selected = !0);
    }
  }
  function Rd(e, t, n) {
    if (t != null && (t = "" + Mt(t), t !== e.value && (e.value = t), n == null)) {
      e.defaultValue !== t && (e.defaultValue = t);
      return;
    }
    e.defaultValue = n != null ? "" + Mt(n) : "";
  }
  function Td(e, t, n, a) {
    if (t == null) {
      if (a != null) {
        if (n != null) throw Error(r(92));
        if (Re(a)) {
          if (1 < a.length) throw Error(r(93));
          a = a[0];
        }
        n = a;
      }
      n == null && (n = ""), t = n;
    }
    n = Mt(t), e.defaultValue = n, a = e.textContent, a === n && a !== "" && a !== null && (e.value = a), yr(e);
  }
  function ca(e, t) {
    if (t) {
      var n = e.firstChild;
      if (n && n === e.lastChild && n.nodeType === 3) {
        n.nodeValue = t;
        return;
      }
    }
    e.textContent = t;
  }
  var b0 = new Set(
    "animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(
      " "
    )
  );
  function Od(e, t, n) {
    var a = t.indexOf("--") === 0;
    n == null || typeof n == "boolean" || n === "" ? a ? e.setProperty(t, "") : t === "float" ? e.cssFloat = "" : e[t] = "" : a ? e.setProperty(t, n) : typeof n != "number" || n === 0 || b0.has(t) ? t === "float" ? e.cssFloat = n : e[t] = ("" + n).trim() : e[t] = n + "px";
  }
  function wd(e, t, n) {
    if (t != null && typeof t != "object")
      throw Error(r(62));
    if (e = e.style, n != null) {
      for (var a in n)
        !n.hasOwnProperty(a) || t != null && t.hasOwnProperty(a) || (a.indexOf("--") === 0 ? e.setProperty(a, "") : a === "float" ? e.cssFloat = "" : e[a] = "", Te = !0);
      for (var i in t)
        a = t[i], t.hasOwnProperty(i) && n[i] !== a && (Od(e, i, a), Te = !0);
    } else
      for (var o in t)
        t.hasOwnProperty(o) && Od(e, o, t[o]);
  }
  function br(e) {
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
  var C0 = /* @__PURE__ */ new Map([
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
  ]), _0 = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
  function Su(e) {
    return _0.test("" + e) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : e;
  }
  function fn() {
  }
  var Cr = null;
  function _r(e) {
    return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
  }
  var sa = null, fa = null;
  function Dd(e) {
    var t = ia(e);
    if (t && (e = t.stateNode)) {
      var n = e[Ct] || null;
      e: switch (e = t.stateNode, t.type) {
        case "input":
          if (Sr(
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
              'input[name="' + Kt(
                "" + t
              ) + '"][type="radio"]'
            ), t = 0; t < n.length; t++) {
              var a = n[t];
              if (a !== e && a.form === e.form) {
                var i = a[Ct] || null;
                if (!i) throw Error(r(90));
                Sr(
                  a,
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
              a = n[t], a.form === e.form && Ed(a);
          }
          break e;
        case "textarea":
          Rd(e, n.value, n.defaultValue);
          break e;
        case "select":
          t = n.value, t != null && ra(e, !!n.multiple, t, !1);
      }
    }
  }
  var Er = !1;
  function Ad(e, t, n) {
    if (Er) return e(t, n);
    Er = !0;
    try {
      var a = e(t);
      return a;
    } finally {
      if (Er = !1, (sa !== null || fa !== null) && (xo(), sa && (t = sa, e = fa, fa = sa = null, Dd(t), e)))
        for (t = 0; t < e.length; t++) Dd(e[t]);
    }
  }
  function oi(e, t) {
    var n = e.stateNode;
    if (n === null) return null;
    var a = n[Ct] || null;
    if (a === null) return null;
    n = a[t];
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
    if (n && typeof n != "function")
      throw Error(
        r(231, t, typeof n)
      );
    return n;
  }
  var On = !(typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u"), zr = !1;
  if (On)
    try {
      var ri = {};
      Object.defineProperty(ri, "passive", {
        get: function() {
          zr = !0;
        }
      }), window.addEventListener("test", ri, ri), window.removeEventListener("test", ri, ri);
    } catch {
      zr = !1;
    }
  var Wn = null, Rr = null, xu = null;
  function Md() {
    if (xu) return xu;
    var e, t = Rr, n = t.length, a, i = "value" in Wn ? Wn.value : Wn.textContent, o = i.length;
    for (e = 0; e < n && t[e] === i[e]; e++) ;
    var f = n - e;
    for (a = 1; a <= f && t[n - a] === i[o - a]; a++) ;
    return xu = i.slice(e, 1 < a ? 1 - a : void 0);
  }
  function bu(e) {
    var t = e.keyCode;
    return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
  }
  function Cu() {
    return !0;
  }
  function Nd() {
    return !1;
  }
  function ht(e) {
    function t(n, a, i, o, f) {
      this._reactName = n, this._targetInst = i, this.type = a, this.nativeEvent = o, this.target = f, this.currentTarget = null;
      for (var p in e)
        e.hasOwnProperty(p) && (n = e[p], this[p] = n ? n(o) : o[p]);
      return this.isDefaultPrevented = (o.defaultPrevented != null ? o.defaultPrevented : o.returnValue === !1) ? Cu : Nd, this.isPropagationStopped = Nd, this;
    }
    return q(t.prototype, {
      preventDefault: function() {
        this.defaultPrevented = !0;
        var n = this.nativeEvent;
        n && (n.preventDefault ? n.preventDefault() : typeof n.returnValue != "unknown" && (n.returnValue = !1), this.isDefaultPrevented = Cu);
      },
      stopPropagation: function() {
        var n = this.nativeEvent;
        n && (n.stopPropagation ? n.stopPropagation() : typeof n.cancelBubble != "unknown" && (n.cancelBubble = !0), this.isPropagationStopped = Cu);
      },
      persist: function() {
      },
      isPersistent: Cu
    }), t;
  }
  var el = {
    eventPhase: 0,
    bubbles: 0,
    cancelable: 0,
    timeStamp: function(e) {
      return e.timeStamp || Date.now();
    },
    defaultPrevented: 0,
    isTrusted: 0
  }, _u = ht(el), ci = q({}, el, { view: 0, detail: 0 }), E0 = ht(ci), Tr, Or, si, Eu = q({}, ci, {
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
    getModifierState: Dr,
    button: 0,
    buttons: 0,
    relatedTarget: function(e) {
      return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
    },
    movementX: function(e) {
      return "movementX" in e ? e.movementX : (e !== si && (si && e.type === "mousemove" ? (Tr = e.screenX - si.screenX, Or = e.screenY - si.screenY) : Or = Tr = 0, si = e), Tr);
    },
    movementY: function(e) {
      return "movementY" in e ? e.movementY : Or;
    }
  }), jd = ht(Eu), z0 = q({}, Eu, { dataTransfer: 0 }), R0 = ht(z0), T0 = q({}, ci, { relatedTarget: 0 }), wr = ht(T0), O0 = q({}, el, {
    animationName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), w0 = ht(O0), D0 = q({}, el, {
    clipboardData: function(e) {
      return "clipboardData" in e ? e.clipboardData : window.clipboardData;
    }
  }), A0 = ht(D0), M0 = q({}, el, { data: 0 }), Hd = ht(M0), N0 = {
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
  }, j0 = {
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
  }, H0 = {
    Alt: "altKey",
    Control: "ctrlKey",
    Meta: "metaKey",
    Shift: "shiftKey"
  };
  function U0(e) {
    var t = this.nativeEvent;
    return t.getModifierState ? t.getModifierState(e) : (e = H0[e]) ? !!t[e] : !1;
  }
  function Dr() {
    return U0;
  }
  var V0 = q({}, ci, {
    key: function(e) {
      if (e.key) {
        var t = N0[e.key] || e.key;
        if (t !== "Unidentified") return t;
      }
      return e.type === "keypress" ? (e = bu(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? j0[e.keyCode] || "Unidentified" : "";
    },
    code: 0,
    location: 0,
    ctrlKey: 0,
    shiftKey: 0,
    altKey: 0,
    metaKey: 0,
    repeat: 0,
    locale: 0,
    getModifierState: Dr,
    charCode: function(e) {
      return e.type === "keypress" ? bu(e) : 0;
    },
    keyCode: function(e) {
      return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
    },
    which: function(e) {
      return e.type === "keypress" ? bu(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
    }
  }), L0 = ht(V0), B0 = q({}, Eu, {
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
  }), Ud = ht(B0), G0 = q({}, el, { submitter: 0 }), q0 = ht(G0), K0 = q({}, ci, {
    touches: 0,
    targetTouches: 0,
    changedTouches: 0,
    altKey: 0,
    metaKey: 0,
    ctrlKey: 0,
    shiftKey: 0,
    getModifierState: Dr
  }), Y0 = ht(K0), X0 = q({}, el, {
    propertyName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), Q0 = ht(X0), Z0 = q({}, Eu, {
    deltaX: function(e) {
      return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
    },
    deltaY: function(e) {
      return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
    },
    deltaZ: 0,
    deltaMode: 0
  }), F0 = ht(Z0), I0 = q({}, el, {
    newState: 0,
    oldState: 0,
    source: 0
  }), $0 = ht(I0), k0 = [9, 13, 27, 32], Ar = On && "CompositionEvent" in window, fi = null;
  On && "documentMode" in document && (fi = document.documentMode);
  var J0 = On && "TextEvent" in window && !fi, Vd = On && (!Ar || fi && 8 < fi && 11 >= fi), Ld = " ", Bd = !1;
  function Gd(e, t) {
    switch (e) {
      case "keyup":
        return k0.indexOf(t.keyCode) !== -1;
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
  function qd(e) {
    return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
  }
  var da = !1;
  function P0(e, t) {
    switch (e) {
      case "compositionend":
        return qd(t);
      case "keypress":
        return t.which !== 32 ? null : (Bd = !0, Ld);
      case "textInput":
        return e = t.data, e === Ld && Bd ? null : e;
      default:
        return null;
    }
  }
  function W0(e, t) {
    if (da)
      return e === "compositionend" || !Ar && Gd(e, t) ? (e = Md(), xu = Rr = Wn = null, da = !1, e) : null;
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
        return Vd && t.locale !== "ko" ? null : t.data;
      default:
        return null;
    }
  }
  var eS = {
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
  function Kd(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t === "input" ? !!eS[e.type] : t === "textarea";
  }
  function Yd(e, t, n, a) {
    sa ? fa ? fa.push(a) : fa = [a] : sa = a, t = Ro(t, "onChange"), 0 < t.length && (n = new _u(
      "onChange",
      "change",
      null,
      n,
      a
    ), e.push({ event: n, listeners: t }));
  }
  var di = null, gi = null;
  function tS(e) {
    Dm(e, 0);
  }
  function zu(e) {
    var t = ui(e);
    if (Ed(t)) return e;
  }
  function Xd(e, t) {
    if (e === "change") return t;
  }
  var Qd = !1;
  if (On) {
    var Mr;
    if (On) {
      var Nr = "oninput" in document;
      if (!Nr) {
        var Zd = document.createElement("div");
        Zd.setAttribute("oninput", "return;"), Nr = typeof Zd.oninput == "function";
      }
      Mr = Nr;
    } else Mr = !1;
    Qd = Mr && (!document.documentMode || 9 < document.documentMode);
  }
  function Fd() {
    di && (di.detachEvent("onpropertychange", Id), gi = di = null);
  }
  function Id(e) {
    if (e.propertyName === "value" && zu(gi)) {
      var t = [];
      Yd(
        t,
        gi,
        e,
        _r(e)
      ), Ad(tS, t);
    }
  }
  function nS(e, t, n) {
    e === "focusin" ? (Fd(), di = t, gi = n, di.attachEvent("onpropertychange", Id)) : e === "focusout" && Fd();
  }
  function lS(e) {
    if (e === "selectionchange" || e === "keyup" || e === "keydown")
      return zu(gi);
  }
  function aS(e, t) {
    if (e === "click") return zu(t);
  }
  function iS(e, t) {
    if (e === "input" || e === "change")
      return zu(t);
  }
  function uS(e, t) {
    return e === t && (e !== 0 || 1 / e === 1 / t) || e !== e && t !== t;
  }
  var Nt = typeof Object.is == "function" ? Object.is : uS;
  function pi(e, t) {
    if (Nt(e, t)) return !0;
    if (typeof e != "object" || e === null || typeof t != "object" || t === null)
      return !1;
    var n = Object.keys(e), a = Object.keys(t);
    if (n.length !== a.length) return !1;
    for (a = 0; a < n.length; a++) {
      var i = n[a];
      if (!dr.call(t, i) || !Nt(e[i], t[i]))
        return !1;
    }
    return !0;
  }
  function jr(e) {
    if (e = e || (typeof document < "u" ? document : void 0), typeof e > "u") return null;
    try {
      return e.activeElement || e.body;
    } catch {
      return e.body;
    }
  }
  function $d(e) {
    for (; e && e.firstChild; ) e = e.firstChild;
    return e;
  }
  function kd(e, t) {
    var n = $d(e);
    e = 0;
    for (var a; n; ) {
      if (n.nodeType === 3) {
        if (a = e + n.textContent.length, e <= t && a >= t)
          return { node: n, offset: t - e };
        e = a;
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
      n = $d(n);
    }
  }
  function Jd(e, t) {
    return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? Jd(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
  }
  function Pd(e) {
    e = e != null && e.ownerDocument != null && e.ownerDocument.defaultView != null ? e.ownerDocument.defaultView : window;
    for (var t = jr(e.document); t instanceof e.HTMLIFrameElement; ) {
      try {
        var n = typeof t.contentWindow.location.href == "string";
      } catch {
        n = !1;
      }
      if (n) e = t.contentWindow;
      else break;
      t = jr(e.document);
    }
    return t;
  }
  function Hr(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
  }
  var oS = On && "documentMode" in document && 11 >= document.documentMode, ga = null, Ur = null, mi = null, Vr = !1;
  function Wd(e, t, n) {
    var a = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
    Vr || ga == null || ga !== jr(a) || (a = ga, "selectionStart" in a && Hr(a) ? a = { start: a.selectionStart, end: a.selectionEnd } : (a = (a.ownerDocument && a.ownerDocument.defaultView || window).getSelection(), a = {
      anchorNode: a.anchorNode,
      anchorOffset: a.anchorOffset,
      focusNode: a.focusNode,
      focusOffset: a.focusOffset
    }), mi && pi(mi, a) || (mi = a, a = Ro(Ur, "onSelect"), 0 < a.length && (t = new _u(
      "onSelect",
      "select",
      null,
      t,
      n
    ), e.push({ event: t, listeners: a }), t.target = ga)));
  }
  function Nl(e, t) {
    var n = {};
    return n[e.toLowerCase()] = t.toLowerCase(), n["Webkit" + e] = "webkit" + t, n["Moz" + e] = "moz" + t, n;
  }
  var pa = {
    animationend: Nl("Animation", "AnimationEnd"),
    animationiteration: Nl("Animation", "AnimationIteration"),
    animationstart: Nl("Animation", "AnimationStart"),
    transitionrun: Nl("Transition", "TransitionRun"),
    transitionstart: Nl("Transition", "TransitionStart"),
    transitioncancel: Nl("Transition", "TransitionCancel"),
    transitionend: Nl("Transition", "TransitionEnd")
  }, Lr = {}, eg = {};
  On && (eg = document.createElement("div").style, "AnimationEvent" in window || (delete pa.animationend.animation, delete pa.animationiteration.animation, delete pa.animationstart.animation), "TransitionEvent" in window || delete pa.transitionend.transition);
  function jl(e) {
    if (Lr[e]) return Lr[e];
    if (!pa[e]) return e;
    var t = pa[e], n;
    for (n in t)
      if (t.hasOwnProperty(n) && n in eg)
        return Lr[e] = t[n];
    return e;
  }
  var tg = jl("animationend"), ng = jl("animationiteration"), lg = jl("animationstart"), rS = jl("transitionrun"), cS = jl("transitionstart"), sS = jl("transitioncancel"), ag = jl("transitionend"), ig = /* @__PURE__ */ new Map(), Br = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(
    " "
  );
  Br.push("scrollEnd");
  function Pt(e, t) {
    ig.set(e, t), Ml(t, [e]);
  }
  var fS = 0;
  function wn(e, t) {
    if (e.name != null && e.name !== "auto") return e.name;
    if (t.autoName !== null) return t.autoName;
    e = nn.identifierPrefix;
    var n = fS++;
    return e = "_" + e + "t_" + n.toString(32) + "_", t.autoName = e;
  }
  function ug(e) {
    if (e == null || typeof e == "string")
      return e;
    var t = null, n = ja;
    if (n !== null)
      for (var a = 0; a < n.length; a++) {
        var i = e[n[a]];
        if (i != null) {
          if (i === "none") return "none";
          t = t == null ? i : t + (" " + i);
        }
      }
    return t ?? e.default;
  }
  function Dn(e, t) {
    return e = ug(e), t = ug(t), t == null ? e === "auto" ? null : e : t === "auto" ? null : t;
  }
  var Ru = typeof reportError == "function" ? reportError : function(e) {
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
  }, Yt = [], ma = 0, Gr = 0;
  function Tu() {
    for (var e = ma, t = Gr = ma = 0; t < e; ) {
      var n = Yt[t];
      Yt[t++] = null;
      var a = Yt[t];
      Yt[t++] = null;
      var i = Yt[t];
      Yt[t++] = null;
      var o = Yt[t];
      if (Yt[t++] = null, a !== null && i !== null) {
        var f = a.pending;
        f === null ? i.next = i : (i.next = f.next, f.next = i), a.pending = i;
      }
      o !== 0 && og(n, i, o);
    }
  }
  function Ou(e, t, n, a) {
    Yt[ma++] = e, Yt[ma++] = t, Yt[ma++] = n, Yt[ma++] = a, Gr |= a, e.lanes |= a, e = e.alternate, e !== null && (e.lanes |= a);
  }
  function qr(e, t, n, a) {
    return Ou(e, t, n, a), wu(e);
  }
  function Hl(e, t) {
    return Ou(e, null, null, t), wu(e);
  }
  function og(e, t, n) {
    e.lanes |= n;
    var a = e.alternate;
    a !== null && (a.lanes |= n);
    for (var i = !1, o = e.return; o !== null; )
      o.childLanes |= n, a = o.alternate, a !== null && (a.childLanes |= n), o.tag === 22 && (e = o.stateNode, e === null || e._visibility & 1 || (i = !0)), e = o, o = o.return;
    return e.tag === 3 ? (o = e.stateNode, i && t !== null && (i = 31 - At(n), e = o.hiddenUpdates, a = e[i], a === null ? e[i] = [t] : a.push(t), t.lane = n | 536870912), o) : null;
  }
  function wu(e) {
    if (50 < Vi)
      throw Vi = 0, So = null, Error(r(185));
    for (var t = e.return; t !== null; )
      e = t, t = e.return;
    return e.tag === 3 ? e.stateNode : null;
  }
  var va = {};
  function dS(e, t, n, a) {
    this.tag = e, this.key = n, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = a, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
  }
  function _t(e, t, n, a) {
    return new dS(e, t, n, a);
  }
  function Kr(e) {
    return e = e.prototype, !(!e || !e.isReactComponent);
  }
  function An(e, t) {
    var n = e.alternate;
    return n === null ? (n = _t(
      e.tag,
      t,
      e.key,
      e.mode
    ), n.elementType = e.elementType, n.type = e.type, n.stateNode = e.stateNode, n.alternate = e, e.alternate = n) : (n.pendingProps = t, n.type = e.type, n.flags = 0, n.subtreeFlags = 0, n.deletions = null), n.flags = e.flags & 1206910976, n.childLanes = e.childLanes, n.lanes = e.lanes, n.child = e.child, n.memoizedProps = e.memoizedProps, n.memoizedState = e.memoizedState, n.updateQueue = e.updateQueue, t = e.dependencies, n.dependencies = t === null ? null : { lanes: t.lanes, firstContext: t.firstContext }, n.sibling = e.sibling, n.index = e.index, n.ref = e.ref, n.refCleanup = e.refCleanup, n;
  }
  function rg(e, t) {
    e.flags &= 1206910978;
    var n = e.alternate;
    return n === null ? (e.childLanes = 0, e.lanes = t, e.child = null, e.subtreeFlags = 0, e.memoizedProps = null, e.memoizedState = null, e.updateQueue = null, e.dependencies = null, e.stateNode = null) : (e.childLanes = n.childLanes, e.lanes = n.lanes, e.child = n.child, e.subtreeFlags = 0, e.deletions = null, e.memoizedProps = n.memoizedProps, e.memoizedState = n.memoizedState, e.updateQueue = n.updateQueue, e.type = n.type, t = n.dependencies, e.dependencies = t === null ? null : {
      lanes: t.lanes,
      firstContext: t.firstContext
    }), e;
  }
  function Du(e, t, n, a, i, o) {
    var f = 0;
    if (a = e, typeof a == "function") Kr(a) && (f = 1);
    else if (typeof a == "string")
      f = G1(
        e,
        n,
        et.current
      ) ? 26 : e === "html" || e === "head" || e === "body" ? 27 : 5;
    else
      e: switch (a) {
        case We:
          return e = _t(31, n, t, i), e.elementType = We, e.lanes = o, e;
        case ze:
          return Ul(n.children, i, o, t);
        case se:
          f = 8, i |= 24;
          break;
        case Pe:
          return e = _t(12, n, t, i | 2), e.elementType = Pe, e.lanes = o, e;
        case G:
          return e = _t(13, n, t, i), e.elementType = G, e.lanes = o, e;
        case $:
          return e = _t(19, n, t, i), e.elementType = $, e.lanes = o, e;
        case vt:
        case z:
          return e = i | 32, e = _t(30, n, t, e), e.elementType = z, e.lanes = o, e.stateNode = {
            autoName: null,
            paired: null,
            clones: null,
            ref: null
          }, e;
        default:
          if (typeof a == "object" && a !== null)
            switch (a.$$typeof) {
              case je:
                f = 10;
                break e;
              case dt:
                f = 9;
                break e;
              case k:
                f = 11;
                break e;
              case de:
                f = 14;
                break e;
              case Se:
                f = 16, a = null;
                break e;
            }
          f = 29, n = Error(
            r(130, e === null ? "null" : typeof e, "")
          ), a = null;
      }
    return t = _t(f, n, t, i), t.elementType = e, t.type = a, t.lanes = o, t;
  }
  function Ul(e, t, n, a) {
    return e = _t(7, e, a, t), e.lanes = n, e;
  }
  function Yr(e, t, n) {
    return e = _t(6, e, null, t), e.lanes = n, e;
  }
  function cg(e) {
    var t = _t(18, null, null, 0);
    return t.stateNode = e, t;
  }
  function Xr(e, t, n) {
    return t = _t(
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
  var sg = /* @__PURE__ */ new WeakMap();
  function Xt(e, t) {
    if (typeof e == "object" && e !== null) {
      var n = sg.get(e);
      return n !== void 0 ? n : (t = {
        value: e,
        source: t,
        stack: ad(t)
      }, sg.set(e, t), t);
    }
    return {
      value: e,
      source: t,
      stack: ad(t)
    };
  }
  var ha = [], ya = 0, Au = null, vi = 0, Qt = [], Zt = 0, tl = null, dn = 1, gn = "";
  function Mn(e, t) {
    ha[ya++] = vi, ha[ya++] = Au, Au = e, vi = t;
  }
  function fg(e, t, n) {
    Qt[Zt++] = dn, Qt[Zt++] = gn, Qt[Zt++] = tl, tl = e;
    var a = dn;
    e = gn;
    var i = 32 - At(a) - 1;
    a &= ~(1 << i), n += 1;
    var o = 32 - At(t) + i;
    if (30 < o) {
      var f = i - i % 5;
      o = (a & (1 << f) - 1).toString(32), a >>= f, i -= f, dn = 1 << 32 - At(t) + i | n << i | a, gn = o + e;
    } else
      dn = 1 << o | n << i | a, gn = e;
  }
  function Mu(e) {
    e.return !== null && (Mn(e, 1), fg(e, 1, 0));
  }
  function Qr(e) {
    for (; e === Au; )
      Au = ha[--ya], ha[ya] = null, vi = ha[--ya], ha[ya] = null;
    for (; e === tl; )
      tl = Qt[--Zt], Qt[Zt] = null, gn = Qt[--Zt], Qt[Zt] = null, dn = Qt[--Zt], Qt[Zt] = null;
  }
  function dg(e, t) {
    Qt[Zt++] = dn, Qt[Zt++] = gn, Qt[Zt++] = tl, dn = t.id, gn = t.overflow, tl = e;
  }
  var nt = null, Ue = null, ve = !1, nl = null, Ft = !1, Zr = Error(r(519));
  function ll(e) {
    var t = Error(
      r(
        418,
        1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML",
        ""
      )
    );
    throw hi(Xt(t, e)), Zr;
  }
  function gg(e) {
    var t = e.stateNode, n = e.type, a = e.memoizedProps;
    switch (t[it] = e, t[Ct] = a, n) {
      case "dialog":
        ye("cancel", t), ye("close", t);
        break;
      case "iframe":
      case "object":
      case "embed":
        ye("load", t);
        break;
      case "video":
      case "audio":
        for (n = 0; n < Bi.length; n++)
          ye(Bi[n], t);
        break;
      case "source":
        ye("error", t);
        break;
      case "img":
      case "image":
      case "link":
        ye("error", t), ye("load", t);
        break;
      case "details":
        ye("toggle", t);
        break;
      case "input":
        ye("invalid", t), zd(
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
        ye("invalid", t);
        break;
      case "textarea":
        ye("invalid", t), Td(t, a.value, a.defaultValue, a.children);
    }
    n = a.children, typeof n != "string" && typeof n != "number" && typeof n != "bigint" || t.textContent === "" + n || a.suppressHydrationWarning === !0 || jm(t.textContent, n) ? (a.popover != null && (ye("beforetoggle", t), ye("toggle", t)), a.onScroll != null && ye("scroll", t), a.onScrollEnd != null && ye("scrollend", t), a.onClick != null && (t.onclick = fn), t = !0) : t = !1, t || ll(e, !0);
  }
  function Nu(e) {
    for (nt = e.return; nt; )
      switch (nt.tag) {
        case 5:
        case 31:
        case 13:
          Ft = !1;
          return;
        case 27:
        case 3:
          Ft = !0;
          return;
        default:
          nt = nt.return;
      }
  }
  function Sa(e) {
    if (e !== nt) return !1;
    if (!ve) return Nu(e), ve = !0, !1;
    var t = e.tag, n;
    if ((n = t !== 3 && t !== 27) && ((n = t === 5) && (n = e.type, n = !(n !== "form" && n !== "button") || Cs(e.type, e.memoizedProps)), n = !n), n && Ue && ll(e), Nu(e), t === 13) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(r(317));
      Ue = Wm(e);
    } else if (t === 31) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(r(317));
      Ue = Wm(e);
    } else
      t === 27 ? (t = Ue, Sl(e.type) ? (e = As, As = null, Ue = e) : Ue = t) : Ue = nt ? $t(e.stateNode.nextSibling) : null;
    return !0;
  }
  function Vl() {
    Ue = nt = null, ve = !1;
  }
  function Fr() {
    var e = nl;
    return e !== null && (Rt === null ? Rt = e : Rt.push.apply(
      Rt,
      e
    ), nl = null), e;
  }
  function hi(e) {
    nl === null ? nl = [e] : nl.push(e);
  }
  var Ir = qt(null), Ll = null, Nn = null;
  function al(e, t, n) {
    ae(Ir, t._currentValue), t._currentValue = n;
  }
  function jn(e) {
    e._currentValue = Ir.current, F(Ir);
  }
  function ju(e, t, n) {
    for (; e !== null; ) {
      var a = e.alternate;
      if ((e.childLanes & t) !== t ? (e.childLanes |= t, a !== null && (a.childLanes |= t)) : a !== null && (a.childLanes & t) !== t && (a.childLanes |= t), e === n) break;
      e = e.return;
    }
  }
  function $r(e, t, n, a) {
    var i = e.child;
    for (i !== null && (i.return = e); i !== null; ) {
      var o = i.dependencies;
      if (o !== null) {
        var f = i.child;
        o = o.firstContext;
        e: for (; o !== null; ) {
          var p = o;
          o = i;
          for (var S = 0; S < t.length; S++)
            if (p.context === t[S]) {
              o.lanes |= n, p = o.alternate, p !== null && (p.lanes |= n), ju(
                o.return,
                n,
                e
              ), a || (f = null);
              break e;
            }
          o = p.next;
        }
      } else if (i.tag === 18) {
        if (f = i.return, f === null) throw Error(r(341));
        f.lanes |= n, o = f.alternate, o !== null && (o.lanes |= n), ju(f, n, e), f = null;
      } else
        i.tag === 13 && i.memoizedState !== null && i.memoizedState.dehydrated === null ? (i.lanes |= n, f = i.alternate, f !== null && (f.lanes |= n), ju(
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
  function Bl(e, t, n, a) {
    e = null;
    for (var i = t, o = !1; i !== null; ) {
      if (!o) {
        if ((i.flags & 524288) !== 0) o = !0;
        else if ((i.flags & 262144) !== 0) break;
      }
      if (i.tag === 10) {
        var f = i.alternate;
        if (f === null) throw Error(r(387));
        if (f = f.memoizedProps, f !== null) {
          var p = i.type;
          Nt(i.pendingProps.value, f.value) || (e !== null ? e.push(p) : e = [p]);
        }
      } else if (i === ou.current) {
        if (f = i.alternate, f === null) throw Error(r(387));
        f.memoizedState.memoizedState !== i.memoizedState.memoizedState && (e !== null ? e.push(Xa) : e = [Xa]);
      }
      i = i.return;
    }
    return e !== null && $r(
      t,
      e,
      n,
      a
    ), t.flags |= 262144, e !== null;
  }
  function Hu(e) {
    for (e = e.firstContext; e !== null; ) {
      if (!Nt(
        e.context._currentValue,
        e.memoizedValue
      ))
        return !0;
      e = e.next;
    }
    return !1;
  }
  function Gl(e) {
    Ll = e, Nn = null, e = e.dependencies, e !== null && (e.firstContext = null);
  }
  function ut(e) {
    return pg(Ll, e);
  }
  function Uu(e, t) {
    return Ll === null && Gl(e), pg(e, t);
  }
  function pg(e, t) {
    var n = t._currentValue;
    if (t = { context: t, memoizedValue: n, next: null }, Nn === null) {
      if (e === null) throw Error(r(308));
      Nn = t, e.dependencies = { lanes: 0, firstContext: t }, e.flags |= 524288;
    } else Nn = Nn.next = t;
    return n;
  }
  var gS = typeof AbortController < "u" ? AbortController : function() {
    var e = [], t = this.signal = {
      aborted: !1,
      addEventListener: function(n, a) {
        e.push(a);
      }
    };
    this.abort = function() {
      t.aborted = !0, e.forEach(function(n) {
        return n();
      });
    };
  }, pS = l.unstable_scheduleCallback, mS = l.unstable_NormalPriority, Qe = {
    $$typeof: je,
    Consumer: null,
    Provider: null,
    _currentValue: null,
    _currentValue2: null,
    _threadCount: 0
  };
  function kr() {
    return {
      controller: new gS(),
      data: /* @__PURE__ */ new Map(),
      refCount: 0
    };
  }
  function yi(e) {
    e.refCount--, e.refCount === 0 && pS(mS, function() {
      e.controller.abort();
    });
  }
  function mg(e, t) {
    if ((e.pendingLanes & 4194048) !== 0) {
      var n = e.transitionTypes;
      for (n === null && (n = e.transitionTypes = []), e = 0; e < t.length; e++) {
        var a = t[e];
        n.indexOf(a) === -1 && n.push(a);
      }
    }
  }
  var Si = null;
  function vS(e) {
    var t = e.transitionTypes;
    return e.transitionTypes = null, t;
  }
  var xi = null, Jr = 0, ql = 0, xa = null;
  function hS(e, t) {
    if (xi === null) {
      var n = xi = [];
      Jr = 0, ql = gs(), xa = {
        status: "pending",
        value: void 0,
        then: function(a) {
          n.push(a);
        }
      };
    }
    return Jr++, t.then(vg, vg), t;
  }
  function vg() {
    if (--Jr === 0 && (Si = null, xi !== null)) {
      xa !== null && (xa.status = "fulfilled");
      var e = xi;
      xi = null, ql = 0, xa = null;
      for (var t = 0; t < e.length; t++) (0, e[t])();
    }
  }
  function yS(e, t) {
    var n = [], a = {
      status: "pending",
      value: null,
      reason: null,
      then: function(i) {
        n.push(i);
      }
    };
    return e.then(
      function() {
        a.status = "fulfilled", a.value = t;
        for (var i = 0; i < n.length; i++) (0, n[i])(t);
      },
      function(i) {
        for (a.status = "rejected", a.reason = i, i = 0; i < n.length; i++)
          (0, n[i])(void 0);
      }
    ), a;
  }
  var hg = ee.S;
  ee.S = function(e, t) {
    if (cm = wt(), typeof t == "object" && t !== null && typeof t.then == "function" && hS(e, t), Si !== null)
      for (var n = La; n !== null; )
        mg(n, Si), n = n.next;
    if (n = e.types, n !== null) {
      for (var a = La; a !== null; )
        mg(a, n), a = a.next;
      if (ql !== 0) {
        a = Si, a === null && (a = Si = []);
        for (var i = 0; i < n.length; i++) {
          var o = n[i];
          a.indexOf(o) === -1 && a.push(o);
        }
      }
    }
    hg !== null && hg(e, t);
  };
  var Kl = qt(null);
  function Pr() {
    var e = Kl.current;
    return e !== null ? e : He.pooledCache;
  }
  function Vu(e, t) {
    t === null ? ae(Kl, Kl.current) : ae(Kl, t.pool);
  }
  function yg() {
    var e = Pr();
    return e === null ? null : { parent: Qe._currentValue, pool: e };
  }
  var ba = Error(r(460)), Wr = Error(r(474)), Lu = Error(r(542)), Bu = { then: function() {
  } };
  function Sg(e) {
    return e = e.status, e === "fulfilled" || e === "rejected";
  }
  function xg(e, t, n) {
    switch (n = e[n], n === void 0 ? e.push(t) : n !== t && (t.then(fn, fn), t = n), t.status) {
      case "fulfilled":
        return t.value;
      case "rejected":
        throw e = t.reason, Cg(e), e === void 0 && !("reason" in t) ? Error(r(600)) : e;
      default:
        if (typeof t.status == "string") t.then(fn, fn);
        else {
          if (e = He, e !== null && 100 < e.shellSuspendCounter)
            throw Error(r(482));
          e = t, e.status = "pending", e.then(
            function(a) {
              if (t.status === "pending") {
                var i = t;
                i.status = "fulfilled", i.value = a;
              }
            },
            function(a) {
              if (t.status === "pending") {
                var i = t;
                i.status = "rejected", i.reason = a;
              }
            }
          );
        }
        switch (t.status) {
          case "fulfilled":
            return t.value;
          case "rejected":
            throw e = t.reason, Cg(e), e;
        }
        throw Xl = t, ba;
    }
  }
  function Yl(e) {
    try {
      var t = e._init;
      return t(e._payload);
    } catch (n) {
      throw n !== null && typeof n == "object" && typeof n.then == "function" ? (Xl = n, ba) : n;
    }
  }
  var Xl = null;
  function bg() {
    if (Xl === null) throw Error(r(459));
    var e = Xl;
    return Xl = null, e;
  }
  function Cg(e) {
    if (e === ba || e === Lu)
      throw Error(r(483));
  }
  var Ca = null, bi = 0;
  function Gu(e) {
    var t = bi;
    return bi += 1, Ca === null && (Ca = []), xg(Ca, e, t);
  }
  function il(e, t) {
    t = t.props.ref, e.ref = t !== void 0 ? t : null;
  }
  function qu(e, t) {
    throw t.$$typeof === Z ? Error(r(525)) : (e = Object.prototype.toString.call(t), Error(
      r(
        31,
        e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e
      )
    ));
  }
  function _g(e) {
    function t(T, _) {
      if (e) {
        var D = T.deletions;
        D === null ? (T.deletions = [_], T.flags |= 16) : D.push(_);
      }
    }
    function n(T, _) {
      if (!e) return null;
      for (; _ !== null; )
        t(T, _), _ = _.sibling;
      return null;
    }
    function a(T) {
      for (var _ = /* @__PURE__ */ new Map(); T !== null; )
        T.key === null ? _.set(T.index, T) : _.set(T.key, T), T = T.sibling;
      return _;
    }
    function i(T, _) {
      return T = An(T, _), T.index = 0, T.sibling = null, T;
    }
    function o(T, _, D) {
      return T.index = D, e ? (D = T.alternate, D !== null ? (D = D.index, D < _ ? (T.flags |= 2, _) : D) : (T.flags |= 134217730, _)) : (T.flags |= 1048576, _);
    }
    function f(T) {
      return e && T.alternate === null && (T.flags |= 134217730), T;
    }
    function p(T, _, D, L) {
      return _ === null || _.tag !== 6 ? (_ = Yr(D, T.mode, L), _.return = T, _) : (_ = i(_, D), _.return = T, _);
    }
    function S(T, _, D, L) {
      var J = D.type;
      return J === ze ? (T = M(
        T,
        _,
        D.props.children,
        L,
        D.key
      ), il(T, D), T) : _ !== null && (_.elementType === J || typeof J == "object" && J !== null && J.$$typeof === Se && Yl(J) === _.type) ? (_ = i(_, D.props), il(_, D), _.return = T, _) : (_ = Du(
        D.type,
        D.key,
        D.props,
        null,
        T.mode,
        L
      ), il(_, D), _.return = T, _);
    }
    function O(T, _, D, L) {
      return _ === null || _.tag !== 4 || _.stateNode.containerInfo !== D.containerInfo || _.stateNode.implementation !== D.implementation ? (_ = Xr(D, T.mode, L), _.return = T, _) : (_ = i(_, D.children || []), _.return = T, _);
    }
    function M(T, _, D, L, J) {
      return _ === null || _.tag !== 7 ? (_ = Ul(
        D,
        T.mode,
        L,
        J
      ), _.return = T, _) : (_ = i(_, D), _.return = T, _);
    }
    function B(T, _, D) {
      if (typeof _ == "string" && _ !== "" || typeof _ == "number" || typeof _ == "bigint")
        return _ = Yr(
          "" + _,
          T.mode,
          D
        ), _.return = T, _;
      if (typeof _ == "object" && _ !== null) {
        switch (_.$$typeof) {
          case ce:
            return D = Du(
              _.type,
              _.key,
              _.props,
              null,
              T.mode,
              D
            ), il(D, _), D.return = T, D;
          case me:
            return _ = Xr(
              _,
              T.mode,
              D
            ), _.return = T, _;
          case Se:
            return _ = Yl(_), B(T, _, D);
        }
        if (Re(_) || ne(_))
          return _ = Ul(
            _,
            T.mode,
            D,
            null
          ), _.return = T, _;
        if (typeof _.then == "function")
          return B(T, Gu(_), D);
        if (_.$$typeof === je)
          return B(
            T,
            Uu(T, _),
            D
          );
        qu(T, _);
      }
      return null;
    }
    function R(T, _, D, L) {
      var J = _ !== null ? _.key : null;
      if (typeof D == "string" && D !== "" || typeof D == "number" || typeof D == "bigint")
        return J !== null ? null : p(T, _, "" + D, L);
      if (typeof D == "object" && D !== null) {
        switch (D.$$typeof) {
          case ce:
            return D.key === J ? S(T, _, D, L) : null;
          case me:
            return D.key === J ? O(T, _, D, L) : null;
          case Se:
            return D = Yl(D), R(T, _, D, L);
        }
        if (Re(D) || ne(D))
          return J !== null ? null : M(T, _, D, L, null);
        if (typeof D.then == "function")
          return R(
            T,
            _,
            Gu(D),
            L
          );
        if (D.$$typeof === je)
          return R(
            T,
            _,
            Uu(T, D),
            L
          );
        qu(T, D);
      }
      return null;
    }
    function A(T, _, D, L, J) {
      if (typeof L == "string" && L !== "" || typeof L == "number" || typeof L == "bigint")
        return T = T.get(D) || null, p(_, T, "" + L, J);
      if (typeof L == "object" && L !== null) {
        switch (L.$$typeof) {
          case ce:
            return T = T.get(
              L.key === null ? D : L.key
            ) || null, S(_, T, L, J);
          case me:
            return T = T.get(
              L.key === null ? D : L.key
            ) || null, O(_, T, L, J);
          case Se:
            return L = Yl(L), A(
              T,
              _,
              D,
              L,
              J
            );
        }
        if (Re(L) || ne(L))
          return T = T.get(D) || null, M(_, T, L, J, null);
        if (typeof L.then == "function")
          return A(
            T,
            _,
            D,
            Gu(L),
            J
          );
        if (L.$$typeof === je)
          return A(
            T,
            _,
            D,
            Uu(_, L),
            J
          );
        qu(_, L);
      }
      return null;
    }
    function I(T, _, D, L) {
      for (var J = null, be = null, le = _, ie = _ = 0, Ie = null; le !== null && ie < D.length; ie++) {
        le.index > ie ? (Ie = le, le = null) : Ie = le.sibling;
        var Ee = R(
          T,
          le,
          D[ie],
          L
        );
        if (Ee === null) {
          le === null && (le = Ie);
          break;
        }
        e && le && Ee.alternate === null && t(T, le), _ = o(Ee, _, ie), be === null ? J = Ee : be.sibling = Ee, be = Ee, le = Ie;
      }
      if (ie === D.length)
        return n(T, le), ve && Mn(T, ie), J;
      if (le === null) {
        for (; ie < D.length; ie++)
          le = B(T, D[ie], L), le !== null && (_ = o(
            le,
            _,
            ie
          ), be === null ? J = le : be.sibling = le, be = le);
        return ve && Mn(T, ie), J;
      }
      for (le = a(le); ie < D.length; ie++)
        Ie = A(
          le,
          T,
          ie,
          D[ie],
          L
        ), Ie !== null && (e && (Ee = Ie.alternate, Ee !== null && le.delete(Ee.key === null ? ie : Ee.key)), _ = o(
          Ie,
          _,
          ie
        ), be === null ? J = Ie : be.sibling = Ie, be = Ie);
      return e && le.forEach(function(El) {
        return t(T, El);
      }), ve && Mn(T, ie), J;
    }
    function P(T, _, D, L) {
      if (D == null) throw Error(r(151));
      for (var J = null, be = null, le = _, ie = _ = 0, Ie = null, Ee = D.next(); le !== null && !Ee.done; ie++, Ee = D.next()) {
        le.index > ie ? (Ie = le, le = null) : Ie = le.sibling;
        var El = R(T, le, Ee.value, L);
        if (El === null) {
          le === null && (le = Ie);
          break;
        }
        e && le && El.alternate === null && t(T, le), _ = o(El, _, ie), be === null ? J = El : be.sibling = El, be = El, le = Ie;
      }
      if (Ee.done)
        return n(T, le), ve && Mn(T, ie), J;
      if (le === null) {
        for (; !Ee.done; ie++, Ee = D.next())
          Ee = B(T, Ee.value, L), Ee !== null && (_ = o(Ee, _, ie), be === null ? J = Ee : be.sibling = Ee, be = Ee);
        return ve && Mn(T, ie), J;
      }
      for (le = a(le); !Ee.done; ie++, Ee = D.next())
        Ee = A(le, T, ie, Ee.value, L), Ee !== null && (e && (Ie = Ee.alternate, Ie !== null && le.delete(
          Ie.key === null ? ie : Ie.key
        )), _ = o(Ee, _, ie), be === null ? J = Ee : be.sibling = Ee, be = Ee);
      return e && le.forEach(function(P1) {
        return t(T, P1);
      }), ve && Mn(T, ie), J;
    }
    function pe(T, _, D, L) {
      if (typeof D == "object" && D !== null && D.type === ze && D.key === null && D.props.ref === void 0 && (D = D.props.children), typeof D == "object" && D !== null) {
        switch (D.$$typeof) {
          case ce:
            e: {
              for (var J = D.key; _ !== null; ) {
                if (_.key === J) {
                  if (J = D.type, J === ze) {
                    if (_.tag === 7) {
                      n(
                        T,
                        _.sibling
                      ), L = i(
                        _,
                        D.props.children
                      ), il(L, D), L.return = T, T = L;
                      break e;
                    }
                  } else if (_.elementType === J || typeof J == "object" && J !== null && J.$$typeof === Se && Yl(J) === _.type) {
                    n(
                      T,
                      _.sibling
                    ), L = i(_, D.props), il(L, D), L.return = T, T = L;
                    break e;
                  }
                  n(T, _);
                  break;
                } else t(T, _);
                _ = _.sibling;
              }
              D.type === ze ? (L = Ul(
                D.props.children,
                T.mode,
                L,
                D.key
              ), il(L, D), L.return = T, T = L) : (L = Du(
                D.type,
                D.key,
                D.props,
                null,
                T.mode,
                L
              ), il(L, D), L.return = T, T = L);
            }
            return f(T);
          case me:
            e: {
              for (J = D.key; _ !== null; ) {
                if (_.key === J)
                  if (_.tag === 4 && _.stateNode.containerInfo === D.containerInfo && _.stateNode.implementation === D.implementation) {
                    n(
                      T,
                      _.sibling
                    ), L = i(_, D.children || []), L.return = T, T = L;
                    break e;
                  } else {
                    n(T, _);
                    break;
                  }
                else t(T, _);
                _ = _.sibling;
              }
              L = Xr(D, T.mode, L), L.return = T, T = L;
            }
            return f(T);
          case Se:
            return D = Yl(D), pe(
              T,
              _,
              D,
              L
            );
        }
        if (Re(D))
          return I(
            T,
            _,
            D,
            L
          );
        if (ne(D)) {
          if (J = ne(D), typeof J != "function") throw Error(r(150));
          return D = J.call(D), P(
            T,
            _,
            D,
            L
          );
        }
        if (typeof D.then == "function")
          return pe(
            T,
            _,
            Gu(D),
            L
          );
        if (D.$$typeof === je)
          return pe(
            T,
            _,
            Uu(T, D),
            L
          );
        qu(T, D);
      }
      return typeof D == "string" && D !== "" || typeof D == "number" || typeof D == "bigint" ? (D = "" + D, _ !== null && _.tag === 6 ? (n(T, _.sibling), L = i(_, D), L.return = T, T = L) : (n(T, _), L = Yr(D, T.mode, L), L.return = T, T = L), f(T)) : n(T, _);
    }
    return function(T, _, D, L) {
      try {
        bi = 0;
        var J = pe(
          T,
          _,
          D,
          L
        );
        return Ca = null, J;
      } catch (le) {
        if (le === ba || le === Lu) throw le;
        var be = _t(29, le, null, T.mode);
        return be.lanes = L, be.return = T, be;
      } finally {
      }
    };
  }
  var Ql = _g(!0), Eg = _g(!1), ul = !1;
  function ec(e) {
    e.updateQueue = {
      baseState: e.memoizedState,
      firstBaseUpdate: null,
      lastBaseUpdate: null,
      shared: { pending: null, lanes: 0, hiddenCallbacks: null },
      callbacks: null
    };
  }
  function tc(e, t) {
    e = e.updateQueue, t.updateQueue === e && (t.updateQueue = {
      baseState: e.baseState,
      firstBaseUpdate: e.firstBaseUpdate,
      lastBaseUpdate: e.lastBaseUpdate,
      shared: e.shared,
      callbacks: null
    });
  }
  function ol(e) {
    return { lane: e, tag: 0, payload: null, callback: null, next: null };
  }
  function rl(e, t, n) {
    var a = e.updateQueue;
    if (a === null) return null;
    if (a = a.shared, (Oe & 2) !== 0) {
      var i = a.pending;
      return i === null ? t.next = t : (t.next = i.next, i.next = t), a.pending = t, t = wu(e), og(e, null, n), t;
    }
    return Ou(e, a, t, n), wu(e);
  }
  function Ci(e, t, n) {
    if (t = t.updateQueue, t !== null && (t = t.shared, (n & 4194048) !== 0)) {
      var a = t.lanes;
      a &= e.pendingLanes, n |= a, t.lanes = n, fd(e, n);
    }
  }
  function nc(e, t) {
    var n = e.updateQueue, a = e.alternate;
    if (a !== null && (a = a.updateQueue, n === a)) {
      var i = null, o = null;
      if (n = n.firstBaseUpdate, n !== null) {
        do {
          var f = {
            lane: n.lane,
            tag: n.tag,
            payload: n.payload,
            callback: null,
            next: null
          };
          o === null ? i = o = f : o = o.next = f, n = n.next;
        } while (n !== null);
        o === null ? i = o = t : o = o.next = t;
      } else i = o = t;
      n = {
        baseState: a.baseState,
        firstBaseUpdate: i,
        lastBaseUpdate: o,
        shared: a.shared,
        callbacks: a.callbacks
      }, e.updateQueue = n;
      return;
    }
    e = n.lastBaseUpdate, e === null ? n.firstBaseUpdate = t : e.next = t, n.lastBaseUpdate = t;
  }
  var lc = !1;
  function _i() {
    if (lc) {
      var e = xa;
      if (e !== null) throw e;
    }
  }
  function Ei(e, t, n, a) {
    lc = !1;
    var i = e.updateQueue;
    ul = !1;
    var o = i.firstBaseUpdate, f = i.lastBaseUpdate, p = i.shared.pending;
    if (p !== null) {
      i.shared.pending = null;
      var S = p, O = S.next;
      S.next = null, f === null ? o = O : f.next = O, f = S;
      var M = e.alternate;
      M !== null && (M = M.updateQueue, p = M.lastBaseUpdate, p !== f && (p === null ? M.firstBaseUpdate = O : p.next = O, M.lastBaseUpdate = S));
    }
    if (o !== null) {
      var B = i.baseState;
      f = 0, M = O = S = null, p = o;
      do {
        var R = p.lane & -536870913, A = R !== p.lane;
        if (A ? (xe & R) === R : (a & R) === R) {
          R !== 0 && R === ql && (lc = !0), M !== null && (M = M.next = {
            lane: 0,
            tag: p.tag,
            payload: p.payload,
            callback: null,
            next: null
          });
          e: {
            var I = e, P = p;
            R = t;
            var pe = n;
            switch (P.tag) {
              case 1:
                if (I = P.payload, typeof I == "function") {
                  B = I.call(pe, B, R);
                  break e;
                }
                B = I;
                break e;
              case 3:
                I.flags = I.flags & -65537 | 128;
              case 0:
                if (I = P.payload, R = typeof I == "function" ? I.call(pe, B, R) : I, R == null) break e;
                B = q({}, B, R);
                break e;
              case 2:
                ul = !0;
            }
          }
          R = p.callback, R !== null && (e.flags |= 64, A && (e.flags |= 8192), A = i.callbacks, A === null ? i.callbacks = [R] : A.push(R));
        } else
          A = {
            lane: R,
            tag: p.tag,
            payload: p.payload,
            callback: p.callback,
            next: null
          }, M === null ? (O = M = A, S = B) : M = M.next = A, f |= R;
        if (p = p.next, p === null) {
          if (p = i.shared.pending, p === null)
            break;
          A = p, p = A.next, A.next = null, i.lastBaseUpdate = A, i.shared.pending = null;
        }
      } while (!0);
      M === null && (S = B), i.baseState = S, i.firstBaseUpdate = O, i.lastBaseUpdate = M, o === null && (i.shared.lanes = 0), ml |= f, e.lanes = f, e.memoizedState = B;
    }
  }
  function zg(e, t) {
    if (typeof e != "function")
      throw Error(r(191, e));
    e.call(t);
  }
  function Rg(e, t) {
    var n = e.callbacks;
    if (n !== null)
      for (e.callbacks = null, e = 0; e < n.length; e++)
        zg(n[e], t);
  }
  var cl = qt(null), Ku = qt(0);
  function Tg(e, t) {
    e = Bn, ae(Ku, e), ae(cl, t), Bn = e | t.baseLanes;
  }
  function ac() {
    ae(Ku, Bn), ae(cl, cl.current);
  }
  function ic() {
    Bn = Ku.current, F(cl), F(Ku);
  }
  var ot = qt(null), gt = null;
  function sl(e) {
    var t = e.alternate;
    ae(rt, rt.current & 1), ae(ot, e), gt === null && (t === null || cl.current !== null || t.memoizedState !== null) && (gt = e);
  }
  function uc(e) {
    ae(rt, rt.current), ae(ot, e), gt === null && (gt = e);
  }
  function Og(e) {
    e.tag === 22 ? (ae(rt, rt.current), ae(ot, e), gt === null && (gt = e)) : fl();
  }
  function fl() {
    ae(rt, rt.current), ae(ot, ot.current);
  }
  function jt(e) {
    F(ot), gt === e && (gt = null), F(rt);
  }
  var rt = qt(0);
  function zi(e, t) {
    ae(ot, ot.current), ae(rt, t);
  }
  function oc(e) {
    F(rt), F(ot), gt === e && (gt = null);
  }
  function Yu(e) {
    for (var t = e; t !== null; ) {
      if (t.tag === 13) {
        var n = t.memoizedState;
        if (n !== null && (n = n.dehydrated, n === null || ws(n) || Ds(n)))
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
  var Hn = 0, ge = null, Ne = null, Ze = null, Xu = !1, _a = !1, Zl = !1, Qu = 0, Ri = 0, Ea = null, SS = 0;
  function qe() {
    throw Error(r(321));
  }
  function rc(e, t) {
    if (t === null) return !1;
    for (var n = 0; n < t.length && n < e.length; n++)
      if (!Nt(e[n], t[n])) return !1;
    return !0;
  }
  function cc(e, t, n, a, i, o) {
    return Hn = o, ge = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, ee.H = e === null || e.memoizedState === null ? fp : dp, Zl = !1, o = n(a, i), Zl = !1, _a && (o = Dg(
      t,
      n,
      a,
      i
    )), wg(e), o;
  }
  function wg(e) {
    ee.H = Pu;
    var t = Ne !== null && Ne.next !== null;
    if (Hn = 0, Ze = Ne = ge = null, Xu = !1, Ri = 0, Ea = null, t) throw Error(r(300));
    e === null || Fe || (e = e.dependencies, e !== null && Hu(e) && (Fe = !0));
  }
  function Dg(e, t, n, a) {
    ge = e;
    var i = 0;
    do {
      if (_a && (Ea = null), Ri = 0, _a = !1, 25 <= i) throw Error(r(301));
      if (i += 1, Ze = Ne = null, e.updateQueue != null) {
        var o = e.updateQueue;
        o.lastEffect = null, o.events = null, o.stores = null, o.memoCache != null && (o.memoCache.index = 0);
      }
      ee.H = TS, o = t(n, a);
    } while (_a);
    return o;
  }
  function xS() {
    var e = ee.H, t = e.useState()[0];
    return t = typeof t.then == "function" ? Ti(t) : t, e = e.useState()[0], (Ne !== null ? Ne.memoizedState : null) !== e && (ge.flags |= 1024), t;
  }
  function sc() {
    var e = Qu !== 0;
    return Qu = 0, e;
  }
  function fc(e, t, n) {
    t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~n;
  }
  function dc(e) {
    if (Xu) {
      for (e = e.memoizedState; e !== null; ) {
        var t = e.queue;
        t !== null && (t.pending = null), e = e.next;
      }
      Xu = !1;
    }
    Hn = 0, Ze = Ne = ge = null, _a = !1, Ri = Qu = 0, Ea = null;
  }
  function yt() {
    var e = {
      memoizedState: null,
      baseState: null,
      baseQueue: null,
      queue: null,
      next: null
    };
    return Ze === null ? ge.memoizedState = Ze = e : Ze = Ze.next = e, Ze;
  }
  function Ye() {
    if (Ne === null) {
      var e = ge.alternate;
      e = e !== null ? e.memoizedState : null;
    } else e = Ne.next;
    var t = Ze === null ? ge.memoizedState : Ze.next;
    if (t !== null)
      Ze = t, Ne = e;
    else {
      if (e === null)
        throw ge.alternate === null ? Error(r(467)) : Error(r(310));
      Ne = e, e = {
        memoizedState: Ne.memoizedState,
        baseState: Ne.baseState,
        baseQueue: Ne.baseQueue,
        queue: Ne.queue,
        next: null
      }, Ze === null ? ge.memoizedState = Ze = e : Ze = Ze.next = e;
    }
    return Ze;
  }
  function Zu() {
    return { lastEffect: null, events: null, stores: null, memoCache: null };
  }
  function Ti(e) {
    var t = Ri;
    return Ri += 1, Ea === null && (Ea = []), e = xg(Ea, e, t), t = ge, (Ze === null ? t.memoizedState : Ze.next) === null && (t = t.alternate, ee.H = t === null || t.memoizedState === null ? fp : dp), e;
  }
  function Fu(e) {
    if (e !== null && typeof e == "object") {
      if (typeof e.then == "function") return Ti(e);
      if (e.$$typeof === K) return;
      if (e.$$typeof === je) return ut(e);
    }
    throw Error(r(438, String(e)));
  }
  function gc(e) {
    var t = null, n = ge.updateQueue;
    if (n !== null && (t = n.memoCache), t == null) {
      var a = ge.alternate;
      a !== null && (a = a.updateQueue, a !== null && (a = a.memoCache, a != null && (t = {
        data: a.data.map(function(i) {
          return i.slice();
        }),
        index: 0
      })));
    }
    if (t == null && (t = { data: [], index: 0 }), n === null && (n = Zu(), ge.updateQueue = n), n.memoCache = t, n = t.data[t.index], n === void 0)
      for (n = t.data[t.index] = Array(e), a = 0; a < e; a++)
        n[a] = cn;
    return t.index++, n;
  }
  function Un(e, t) {
    return typeof t == "function" ? t(e) : t;
  }
  function Iu(e) {
    var t = Ye();
    return pc(t, Ne, e);
  }
  function pc(e, t, n) {
    var a = e.queue;
    if (a === null) throw Error(r(311));
    a.lastRenderedReducer = n;
    var i = e.baseQueue, o = a.pending;
    if (o !== null) {
      if (i !== null) {
        var f = i.next;
        i.next = o.next, o.next = f;
      }
      t.baseQueue = i = o, a.pending = null;
    }
    if (o = e.baseState, i === null) e.memoizedState = o;
    else {
      t = i.next;
      var p = f = null, S = null, O = t, M = !1;
      do {
        var B = O.lane & -536870913;
        if (B !== O.lane ? (xe & B) === B : (Hn & B) === B) {
          var R = O.revertLane;
          if (R === 0)
            S !== null && (S = S.next = {
              lane: 0,
              revertLane: 0,
              gesture: null,
              action: O.action,
              hasEagerState: O.hasEagerState,
              eagerState: O.eagerState,
              next: null
            }), B === ql && (M = !0);
          else if ((Hn & R) === R) {
            O = O.next, R === ql && (M = !0);
            continue;
          } else
            B = {
              lane: 0,
              revertLane: O.revertLane,
              gesture: null,
              action: O.action,
              hasEagerState: O.hasEagerState,
              eagerState: O.eagerState,
              next: null
            }, S === null ? (p = S = B, f = o) : S = S.next = B, ge.lanes |= R, ml |= R;
          B = O.action, Zl && n(o, B), o = O.hasEagerState ? O.eagerState : n(o, B);
        } else
          R = {
            lane: B,
            revertLane: O.revertLane,
            gesture: O.gesture,
            action: O.action,
            hasEagerState: O.hasEagerState,
            eagerState: O.eagerState,
            next: null
          }, S === null ? (p = S = R, f = o) : S = S.next = R, ge.lanes |= B, ml |= B;
        O = O.next;
      } while (O !== null && O !== t);
      if (S === null ? f = o : S.next = p, !Nt(o, e.memoizedState) && (Fe = !0, M && (n = xa, n !== null)))
        throw n;
      e.memoizedState = o, e.baseState = f, e.baseQueue = S, a.lastRenderedState = o;
    }
    return i === null && (a.lanes = 0), [e.memoizedState, a.dispatch];
  }
  function mc(e) {
    var t = Ye(), n = t.queue;
    if (n === null) throw Error(r(311));
    n.lastRenderedReducer = e;
    var a = n.dispatch, i = n.pending, o = t.memoizedState;
    if (i !== null) {
      n.pending = null;
      var f = i = i.next;
      do
        o = e(o, f.action), f = f.next;
      while (f !== i);
      Nt(o, t.memoizedState) || (Fe = !0), t.memoizedState = o, t.baseQueue === null && (t.baseState = o), n.lastRenderedState = o;
    }
    return [o, a];
  }
  function Ag(e, t, n) {
    var a = ge, i = Ye(), o = ve;
    if (o) {
      if (n === void 0) throw Error(r(407));
      n = n();
    } else n = t();
    var f = !Nt(
      (Ne || i).memoizedState,
      n
    );
    if (f && (i.memoizedState = n, Fe = !0), i = i.queue, yc(jg.bind(null, a, i, e), [
      e
    ]), e = i.getSnapshot !== t || f || Ze !== null && (Ze.memoizedState.tag & 1) !== 0, za(
      e ? 9 : 8,
      { destroy: void 0 },
      Ng.bind(null, a, i, n, t),
      null
    ), e) {
      if (a.flags |= 2048, He === null) throw Error(r(349));
      o || (Hn & 127) !== 0 || Mg(a, t, n);
    }
    return n;
  }
  function Mg(e, t, n) {
    e.flags |= 16384, e = { getSnapshot: t, value: n }, t = ge.updateQueue, t === null ? (t = Zu(), ge.updateQueue = t, t.stores = [e]) : (n = t.stores, n === null ? t.stores = [e] : n.push(e));
  }
  function Ng(e, t, n, a) {
    t.value = n, t.getSnapshot = a, Hg(t) && Ug(e);
  }
  function jg(e, t, n) {
    return n(function() {
      Hg(t) && Ug(e);
    });
  }
  function Hg(e) {
    var t = e.getSnapshot;
    e = e.value;
    try {
      var n = t();
      return !Nt(e, n);
    } catch {
      return !0;
    }
  }
  function Ug(e) {
    var t = Hl(e, 2);
    t !== null && Tt(t, e, 2);
  }
  function vc(e) {
    var t = yt();
    if (typeof e == "function") {
      var n = e;
      if (e = n(), Zl) {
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
      lastRenderedReducer: Un,
      lastRenderedState: e
    }, t;
  }
  function Vg(e, t, n, a) {
    return e.baseState = n, pc(
      e,
      Ne,
      typeof a == "function" ? a : Un
    );
  }
  function bS(e, t, n, a, i) {
    if (Ju(e)) throw Error(r(485));
    if (e = t.action, e !== null) {
      var o = {
        payload: i,
        action: e,
        next: null,
        isTransition: !0,
        status: "pending",
        value: null,
        reason: null,
        listeners: [],
        then: function(f) {
          o.listeners.push(f);
        }
      };
      ee.T !== null ? n(!0) : o.isTransition = !1, a(o), n = t.pending, n === null ? (o.next = t.pending = o, Lg(t, o)) : (o.next = n.next, t.pending = n.next = o);
    }
  }
  function Lg(e, t) {
    var n = t.action, a = t.payload, i = e.state;
    if (t.isTransition) {
      var o = ee.T, f = {};
      f.types = o !== null ? o.types : null, ee.T = f;
      try {
        var p = n(i, a), S = ee.S;
        S !== null && S(f, p), Bg(e, t, p);
      } catch (O) {
        hc(e, t, O);
      } finally {
        o !== null && f.types !== null && (o.types = f.types), ee.T = o;
      }
    } else
      try {
        o = n(i, a), Bg(e, t, o);
      } catch (O) {
        hc(e, t, O);
      }
  }
  function Bg(e, t, n) {
    n !== null && typeof n == "object" && typeof n.then == "function" ? n.then(
      function(a) {
        Gg(e, t, a);
      },
      function(a) {
        return hc(e, t, a);
      }
    ) : Gg(e, t, n);
  }
  function Gg(e, t, n) {
    t.status = "fulfilled", t.value = n, qg(t), e.state = n, t = e.pending, t !== null && (n = t.next, n === t ? e.pending = null : (n = n.next, t.next = n, Lg(e, n)));
  }
  function hc(e, t, n) {
    var a = e.pending;
    if (e.pending = null, a !== null) {
      a = a.next;
      do
        t.status = "rejected", t.reason = n, qg(t), t = t.next;
      while (t !== a);
    }
    e.action = null;
  }
  function qg(e) {
    e = e.listeners;
    for (var t = 0; t < e.length; t++) (0, e[t])();
  }
  function Kg(e, t) {
    return t;
  }
  function Yg(e, t) {
    if (ve) {
      var n = He.formState;
      if (n !== null) {
        e: {
          var a = ge;
          if (ve) {
            if (Ue) {
              t: {
                for (var i = Ue, o = Ft; i.nodeType !== 8; ) {
                  if (!o) {
                    i = null;
                    break t;
                  }
                  if (i = $t(
                    i.nextSibling
                  ), i === null) {
                    i = null;
                    break t;
                  }
                }
                o = i.data, i = o === "F!" || o === "F" ? i : null;
              }
              if (i) {
                Ue = $t(
                  i.nextSibling
                ), a = i.data === "F!";
                break e;
              }
            }
            ll(a);
          }
          a = !1;
        }
        a && (t = n[0]);
      }
    }
    return n = yt(), n.memoizedState = n.baseState = t, a = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: Kg,
      lastRenderedState: t
    }, n.queue = a, n = rp.bind(
      null,
      ge,
      a
    ), a.dispatch = n, a = vc(!1), o = _c.bind(
      null,
      ge,
      !1,
      a.queue
    ), a = yt(), i = {
      state: t,
      dispatch: null,
      action: e,
      pending: null
    }, a.queue = i, n = bS.bind(
      null,
      ge,
      i,
      o,
      n
    ), i.dispatch = n, a.memoizedState = e, [t, n, !1];
  }
  function Xg(e) {
    var t = Ye();
    return Qg(t, Ne, e);
  }
  function Qg(e, t, n) {
    if (t = pc(
      e,
      t,
      Kg
    )[0], e = Iu(Un)[0], typeof t == "object" && t !== null && typeof t.then == "function")
      try {
        var a = Ti(t);
      } catch (f) {
        throw f === ba ? Lu : f;
      }
    else a = t;
    t = Ye();
    var i = t.queue, o = i.dispatch;
    return n !== t.memoizedState && (ge.flags |= 2048, za(
      9,
      { destroy: void 0 },
      CS.bind(null, i, n),
      null
    )), [a, o, e];
  }
  function CS(e, t) {
    e.action = t;
  }
  function Zg(e) {
    var t = Ye(), n = Ne;
    if (n !== null)
      return Qg(t, n, e);
    Ye(), t = t.memoizedState, n = Ye();
    var a = n.queue.dispatch;
    return n.memoizedState = e, [t, a, !1];
  }
  function za(e, t, n, a) {
    return e = { tag: e, create: n, deps: a, inst: t, next: null }, t = ge.updateQueue, t === null && (t = Zu(), ge.updateQueue = t), n = t.lastEffect, n === null ? t.lastEffect = e.next = e : (a = n.next, n.next = e, e.next = a, t.lastEffect = e), e;
  }
  function Fg() {
    return Ye().memoizedState;
  }
  function $u(e, t, n, a) {
    var i = yt();
    ge.flags |= e, i.memoizedState = za(
      1 | t,
      { destroy: void 0 },
      n,
      a === void 0 ? null : a
    );
  }
  function ku(e, t, n, a) {
    var i = Ye();
    a = a === void 0 ? null : a;
    var o = i.memoizedState.inst;
    Ne !== null && a !== null && rc(a, Ne.memoizedState.deps) ? i.memoizedState = za(t, o, n, a) : (ge.flags |= e, i.memoizedState = za(
      1 | t,
      o,
      n,
      a
    ));
  }
  function Ig(e, t) {
    $u(8390656, 8, e, t);
  }
  function yc(e, t) {
    ku(2048, 8, e, t);
  }
  function _S(e) {
    ge.flags |= 4;
    var t = ge.updateQueue;
    if (t === null)
      t = Zu(), ge.updateQueue = t, t.events = [e];
    else {
      var n = t.events;
      n === null ? t.events = [e] : n.push(e);
    }
  }
  function $g(e) {
    var t = Ye().memoizedState;
    return _S({ ref: t, nextImpl: e }), function() {
      if ((Oe & 2) !== 0) throw Error(r(440));
      return t.impl.apply(void 0, arguments);
    };
  }
  function kg(e, t) {
    return ku(4, 2, e, t);
  }
  function Jg(e, t) {
    return ku(4, 4, e, t);
  }
  function Pg(e, t) {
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
  function Wg(e, t, n) {
    n = n != null ? n.concat([e]) : null, ku(4, 4, Pg.bind(null, t, e), n);
  }
  function Sc() {
  }
  function ep(e, t) {
    var n = Ye();
    t = t === void 0 ? null : t;
    var a = n.memoizedState;
    return t !== null && rc(t, a[1]) ? a[0] : (n.memoizedState = [e, t], e);
  }
  function tp(e, t) {
    var n = Ye();
    t = t === void 0 ? null : t;
    var a = n.memoizedState;
    if (t !== null && rc(t, a[1]))
      return a[0];
    if (a = e(), Zl) {
      Pn(!0);
      try {
        e();
      } finally {
        Pn(!1);
      }
    }
    return n.memoizedState = [a, t], a;
  }
  function xc(e, t, n) {
    return n === void 0 || (Hn & 1073741824) !== 0 && (xe & 261930) === 0 ? e.memoizedState = t : (e.memoizedState = n, e = fm(), ge.lanes |= e, ml |= e, n);
  }
  function np(e, t, n, a) {
    return Nt(n, t) ? n : cl.current !== null ? (e = xc(e, n, a), Nt(e, t) || (Fe = !0), e) : (Hn & 106) === 0 || (Hn & 1073741824) !== 0 && (xe & 261930) === 0 ? (Fe = !0, e.memoizedState = n) : (e = fm(), ge.lanes |= e, ml |= e, t);
  }
  function lp(e, t, n, a, i) {
    var o = ue.p;
    ue.p = o !== 0 && 8 > o ? o : 8;
    var f = ee.T, p = {};
    p.types = f !== null ? f.types : null, ee.T = p, _c(e, !1, t, n);
    try {
      var S = i(), O = ee.S;
      if (O !== null && O(p, S), S !== null && typeof S == "object" && typeof S.then == "function") {
        var M = yS(
          S,
          a
        );
        Oi(
          e,
          t,
          M,
          Lt(e)
        );
      } else
        Oi(
          e,
          t,
          a,
          Lt(e)
        );
    } catch (B) {
      Oi(
        e,
        t,
        { then: function() {
        }, status: "rejected", reason: B },
        Lt()
      );
    } finally {
      ue.p = o, f !== null && p.types !== null && (f.types = p.types), ee.T = f;
    }
  }
  function ES() {
  }
  function bc(e, t, n, a) {
    if (e.tag !== 5) throw Error(r(476));
    var i = ap(e).queue;
    lp(
      e,
      i,
      t,
      Ot,
      n === null ? ES : function() {
        return ip(e), n(a);
      }
    );
  }
  function ap(e) {
    var t = e.memoizedState;
    if (t !== null) return t;
    t = {
      memoizedState: Ot,
      baseState: Ot,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: Un,
        lastRenderedState: Ot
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
        lastRenderedReducer: Un,
        lastRenderedState: n
      },
      next: null
    }, e.memoizedState = t, e = e.alternate, e !== null && (e.memoizedState = t), t;
  }
  function ip(e) {
    var t = ap(e);
    t.next === null && (t = e.alternate.memoizedState), Oi(
      e,
      t.next.queue,
      {},
      Lt()
    );
  }
  function Cc() {
    return ut(Xa);
  }
  function up() {
    return Ye().memoizedState;
  }
  function op() {
    return Ye().memoizedState;
  }
  function zS(e) {
    for (var t = e.return; t !== null; ) {
      switch (t.tag) {
        case 24:
        case 3:
          var n = Lt();
          e = ol(n);
          var a = rl(t, e, n);
          a !== null && (Tt(a, t, n), Ci(a, t, n)), t = { cache: kr() }, e.payload = t;
          return;
      }
      t = t.return;
    }
  }
  function RS(e, t, n) {
    var a = Lt();
    n = {
      lane: a,
      revertLane: 0,
      gesture: null,
      action: n,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, Ju(e) ? cp(t, n) : (n = qr(e, t, n, a), n !== null && (Tt(n, e, a), sp(n, t, a)));
  }
  function rp(e, t, n) {
    var a = Lt();
    Oi(e, t, n, a);
  }
  function Oi(e, t, n, a) {
    var i = {
      lane: a,
      revertLane: 0,
      gesture: null,
      action: n,
      hasEagerState: !1,
      eagerState: null,
      next: null
    };
    if (Ju(e)) cp(t, i);
    else {
      var o = e.alternate;
      if (e.lanes === 0 && (o === null || o.lanes === 0) && (o = t.lastRenderedReducer, o !== null))
        try {
          var f = t.lastRenderedState, p = o(f, n);
          if (i.hasEagerState = !0, i.eagerState = p, Nt(p, f))
            return Ou(e, t, i, 0), He === null && Tu(), !1;
        } catch {
        } finally {
        }
      if (n = qr(e, t, i, a), n !== null)
        return Tt(n, e, a), sp(n, t, a), !0;
    }
    return !1;
  }
  function _c(e, t, n, a) {
    if (a = {
      lane: 2,
      revertLane: gs(),
      gesture: null,
      action: a,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, Ju(e)) {
      if (t) throw Error(r(479));
    } else
      t = qr(
        e,
        n,
        a,
        2
      ), t !== null && Tt(t, e, 2);
  }
  function Ju(e) {
    var t = e.alternate;
    return e === ge || t !== null && t === ge;
  }
  function cp(e, t) {
    _a = Xu = !0;
    var n = e.pending;
    n === null ? t.next = t : (t.next = n.next, n.next = t), e.pending = t;
  }
  function sp(e, t, n) {
    if ((n & 4194048) !== 0) {
      var a = t.lanes;
      a &= e.pendingLanes, n |= a, t.lanes = n, fd(e, n);
    }
  }
  var Pu = {
    readContext: ut,
    use: Fu,
    useCallback: qe,
    useContext: qe,
    useEffect: qe,
    useImperativeHandle: qe,
    useLayoutEffect: qe,
    useInsertionEffect: qe,
    useMemo: qe,
    useReducer: qe,
    useRef: qe,
    useState: qe,
    useDebugValue: qe,
    useDeferredValue: qe,
    useTransition: qe,
    useSyncExternalStore: qe,
    useId: qe,
    useHostTransitionStatus: qe,
    useFormState: qe,
    useActionState: qe,
    useOptimistic: qe,
    useMemoCache: qe,
    useCacheRefresh: qe,
    useEffectEvent: qe
  }, fp = {
    readContext: ut,
    use: Fu,
    useCallback: function(e, t) {
      return yt().memoizedState = [
        e,
        t === void 0 ? null : t
      ], e;
    },
    useContext: ut,
    useEffect: Ig,
    useImperativeHandle: function(e, t, n) {
      n = n != null ? n.concat([e]) : null, $u(
        4194308,
        4,
        Pg.bind(null, t, e),
        n
      );
    },
    useLayoutEffect: function(e, t) {
      return $u(4194308, 4, e, t);
    },
    useInsertionEffect: function(e, t) {
      $u(4, 2, e, t);
    },
    useMemo: function(e, t) {
      var n = yt();
      t = t === void 0 ? null : t;
      var a = e();
      if (Zl) {
        Pn(!0);
        try {
          e();
        } finally {
          Pn(!1);
        }
      }
      return n.memoizedState = [a, t], a;
    },
    useReducer: function(e, t, n) {
      var a = yt();
      if (n !== void 0) {
        var i = n(t);
        if (Zl) {
          Pn(!0);
          try {
            n(t);
          } finally {
            Pn(!1);
          }
        }
      } else i = t;
      return a.memoizedState = a.baseState = i, e = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: e,
        lastRenderedState: i
      }, a.queue = e, e = e.dispatch = RS.bind(
        null,
        ge,
        e
      ), [a.memoizedState, e];
    },
    useRef: function(e) {
      var t = yt();
      return e = { current: e }, t.memoizedState = e;
    },
    useState: function(e) {
      e = vc(e);
      var t = e.queue, n = rp.bind(null, ge, t);
      return t.dispatch = n, [e.memoizedState, n];
    },
    useDebugValue: Sc,
    useDeferredValue: function(e, t) {
      var n = yt();
      return xc(n, e, t);
    },
    useTransition: function() {
      var e = vc(!1);
      return e = lp.bind(
        null,
        ge,
        e.queue,
        !0,
        !1
      ), yt().memoizedState = e, [!1, e];
    },
    useSyncExternalStore: function(e, t, n) {
      var a = ge, i = yt();
      if (ve) {
        if (n === void 0)
          throw Error(r(407));
        n = n();
      } else {
        if (n = t(), He === null)
          throw Error(r(349));
        (xe & 127) !== 0 || Mg(a, t, n);
      }
      i.memoizedState = n;
      var o = { value: n, getSnapshot: t };
      return i.queue = o, Ig(jg.bind(null, a, o, e), [
        e
      ]), a.flags |= 2048, za(
        9,
        { destroy: void 0 },
        Ng.bind(
          null,
          a,
          o,
          n,
          t
        ),
        null
      ), n;
    },
    useId: function() {
      var e = yt(), t = He.identifierPrefix;
      if (ve) {
        var n = gn, a = dn;
        n = (a & ~(1 << 32 - At(a) - 1)).toString(32) + n, t = "_" + t + "R_" + n, n = Qu++, 0 < n && (t += "H" + n.toString(32)), t += "_";
      } else
        n = SS++, t = "_" + t + "r_" + n.toString(32) + "_";
      return e.memoizedState = t;
    },
    useHostTransitionStatus: Cc,
    useFormState: Yg,
    useActionState: Yg,
    useOptimistic: function(e) {
      var t = yt();
      t.memoizedState = t.baseState = e;
      var n = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: null,
        lastRenderedState: null
      };
      return t.queue = n, t = _c.bind(
        null,
        ge,
        !0,
        n
      ), n.dispatch = t, [e, t];
    },
    useMemoCache: gc,
    useCacheRefresh: function() {
      return yt().memoizedState = zS.bind(
        null,
        ge
      );
    },
    useEffectEvent: function(e) {
      var t = yt(), n = { impl: e };
      return t.memoizedState = n, function() {
        if ((Oe & 2) !== 0)
          throw Error(r(440));
        return n.impl.apply(void 0, arguments);
      };
    }
  }, dp = {
    readContext: ut,
    use: Fu,
    useCallback: ep,
    useContext: ut,
    useEffect: yc,
    useImperativeHandle: Wg,
    useInsertionEffect: kg,
    useLayoutEffect: Jg,
    useMemo: tp,
    useReducer: Iu,
    useRef: Fg,
    useState: function() {
      return Iu(Un);
    },
    useDebugValue: Sc,
    useDeferredValue: function(e, t) {
      var n = Ye();
      return np(
        n,
        Ne.memoizedState,
        e,
        t
      );
    },
    useTransition: function() {
      var e = Iu(Un)[0], t = Ye().memoizedState;
      return [
        typeof e == "boolean" ? e : Ti(e),
        t
      ];
    },
    useSyncExternalStore: Ag,
    useId: up,
    useHostTransitionStatus: Cc,
    useFormState: Xg,
    useActionState: Xg,
    useOptimistic: function(e, t) {
      var n = Ye();
      return Vg(n, Ne, e, t);
    },
    useMemoCache: gc,
    useCacheRefresh: op,
    useEffectEvent: $g
  }, TS = {
    readContext: ut,
    use: Fu,
    useCallback: ep,
    useContext: ut,
    useEffect: yc,
    useImperativeHandle: Wg,
    useInsertionEffect: kg,
    useLayoutEffect: Jg,
    useMemo: tp,
    useReducer: mc,
    useRef: Fg,
    useState: function() {
      return mc(Un);
    },
    useDebugValue: Sc,
    useDeferredValue: function(e, t) {
      var n = Ye();
      return Ne === null ? xc(n, e, t) : np(
        n,
        Ne.memoizedState,
        e,
        t
      );
    },
    useTransition: function() {
      var e = mc(Un)[0], t = Ye().memoizedState;
      return [
        typeof e == "boolean" ? e : Ti(e),
        t
      ];
    },
    useSyncExternalStore: Ag,
    useId: up,
    useHostTransitionStatus: Cc,
    useFormState: Zg,
    useActionState: Zg,
    useOptimistic: function(e, t) {
      var n = Ye();
      return Ne !== null ? Vg(n, Ne, e, t) : (n.baseState = e, [e, n.queue.dispatch]);
    },
    useMemoCache: gc,
    useCacheRefresh: op,
    useEffectEvent: $g
  };
  function Ec(e, t, n, a) {
    t = e.memoizedState, n = n(a, t), n = n == null ? t : q({}, t, n), e.memoizedState = n, e.lanes === 0 && (e.updateQueue.baseState = n);
  }
  var zc = {
    enqueueSetState: function(e, t, n) {
      e = e._reactInternals;
      var a = Lt(), i = ol(a);
      i.payload = t, n != null && (i.callback = n), t = rl(e, i, a), t !== null && (Tt(t, e, a), Ci(t, e, a));
    },
    enqueueReplaceState: function(e, t, n) {
      e = e._reactInternals;
      var a = Lt(), i = ol(a);
      i.tag = 1, i.payload = t, n != null && (i.callback = n), t = rl(e, i, a), t !== null && (Tt(t, e, a), Ci(t, e, a));
    },
    enqueueForceUpdate: function(e, t) {
      e = e._reactInternals;
      var n = Lt(), a = ol(n);
      a.tag = 2, t != null && (a.callback = t), t = rl(e, a, n), t !== null && (Tt(t, e, n), Ci(t, e, n));
    }
  };
  function gp(e, t, n, a, i, o, f) {
    return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(a, o, f) : t.prototype && t.prototype.isPureReactComponent ? !pi(n, a) || !pi(i, o) : !0;
  }
  function pp(e, t, n, a) {
    e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(n, a), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(n, a), t.state !== e && zc.enqueueReplaceState(t, t.state, null);
  }
  function Fl(e, t) {
    var n = t;
    if ("ref" in t) {
      n = {};
      for (var a in t)
        a !== "ref" && (n[a] = t[a]);
    }
    if (e = e.defaultProps) {
      n === t && (n = q({}, n));
      for (var i in e)
        n[i] === void 0 && (n[i] = e[i]);
    }
    return n;
  }
  function mp(e) {
    Ru(e);
  }
  function vp(e) {
    console.error(e);
  }
  function hp(e) {
    Ru(e);
  }
  function Wu(e, t) {
    try {
      var n = e.onUncaughtError;
      n(t.value, { componentStack: t.stack });
    } catch (a) {
      setTimeout(function() {
        throw a;
      });
    }
  }
  function yp(e, t, n) {
    try {
      var a = e.onCaughtError;
      a(n.value, {
        componentStack: n.stack,
        errorBoundary: t.tag === 1 ? t.stateNode : null
      });
    } catch (i) {
      setTimeout(function() {
        throw i;
      });
    }
  }
  function Rc(e, t, n) {
    return n = ol(n), n.tag = 3, n.payload = { element: null }, n.callback = function() {
      Wu(e, t);
    }, n;
  }
  function Sp(e) {
    return e = ol(e), e.tag = 3, e;
  }
  function xp(e, t, n, a) {
    var i = n.type.getDerivedStateFromError;
    if (typeof i == "function") {
      var o = a.value;
      e.payload = function() {
        return i(o);
      }, e.callback = function() {
        yp(t, n, a);
      };
    }
    var f = n.stateNode;
    f !== null && typeof f.componentDidCatch == "function" && (e.callback = function() {
      yp(t, n, a), typeof i != "function" && (vl === null ? vl = /* @__PURE__ */ new Set([this]) : vl.add(this));
      var p = a.stack;
      this.componentDidCatch(a.value, {
        componentStack: p !== null ? p : ""
      });
    });
  }
  function OS(e, t, n, a, i) {
    if (n.flags |= 32768, a !== null && typeof a == "object" && typeof a.then == "function") {
      if (t = n.alternate, t !== null && Bl(
        t,
        n,
        i,
        !0
      ), n = ot.current, n !== null) {
        switch (n.tag) {
          case 31:
          case 13:
          case 19:
            return gt === null ? bo() : n.alternate === null && Ke === 0 && (Ke = 3), n.flags &= -257, n.flags |= 65536, n.lanes = i, a === Bu ? n.flags |= 16384 : (t = n.updateQueue, t === null ? n.updateQueue = /* @__PURE__ */ new Set([a]) : t.add(a), ss(e, a, i)), !1;
          case 22:
            return n.flags |= 65536, a === Bu ? n.flags |= 16384 : (t = n.updateQueue, t === null ? (t = {
              transitions: null,
              markerInstances: null,
              retryQueue: /* @__PURE__ */ new Set([a])
            }, n.updateQueue = t) : (n = t.retryQueue, n === null ? t.retryQueue = /* @__PURE__ */ new Set([a]) : n.add(a)), ss(e, a, i)), !1;
        }
        throw Error(r(435, n.tag));
      }
      return ss(e, a, i), bo(), !1;
    }
    if (ve)
      return t = ot.current, t !== null ? ((t.flags & 65536) === 0 && (t.flags |= 256), t.flags |= 65536, t.lanes = i, a !== Zr && (e = Error(r(422), { cause: a }), hi(Xt(e, n)))) : (a !== Zr && (t = Error(r(423), {
        cause: a
      }), hi(
        Xt(t, n)
      )), e = e.current.alternate, e.flags |= 65536, i &= -i, e.lanes |= i, a = Xt(a, n), i = Rc(
        e.stateNode,
        a,
        i
      ), nc(e, i), Ke !== 4 && (Ke = 2)), !1;
    var o = Error(r(520), { cause: a });
    if (o = Xt(o, n), Ui === null ? Ui = [o] : Ui.push(o), Ke !== 4 && (Ke = 2), t === null) return !0;
    a = Xt(a, n), n = t;
    do {
      switch (n.tag) {
        case 3:
          return n.flags |= 65536, e = i & -i, n.lanes |= e, e = Rc(n.stateNode, a, e), nc(n, e), !1;
        case 1:
          if (t = n.type, o = n.stateNode, (n.flags & 128) === 0 && (typeof t.getDerivedStateFromError == "function" || o !== null && typeof o.componentDidCatch == "function" && (vl === null || !vl.has(o))))
            return n.flags |= 65536, i &= -i, n.lanes |= i, i = Sp(i), xp(
              i,
              e,
              n,
              a
            ), nc(n, i), !1;
          break;
        case 22:
          if (n.memoizedState !== null)
            return n.flags |= 65536, !1;
      }
      n = n.return;
    } while (n !== null);
    return !1;
  }
  var Tc = Error(r(461)), Fe = !1;
  function ke(e, t, n, a) {
    t.child = e === null ? Eg(t, null, n, a) : Ql(
      t,
      e.child,
      n,
      a
    );
  }
  function bp(e, t, n, a, i) {
    n = n.render;
    var o = t.ref;
    if ("ref" in a) {
      var f = {};
      for (var p in a)
        p !== "ref" && (f[p] = a[p]);
    } else f = a;
    return Gl(t), a = cc(
      e,
      t,
      n,
      f,
      o,
      i
    ), p = sc(), e !== null && !Fe ? (fc(e, t, i), Vn(e, t, i)) : (ve && p && Mu(t), t.flags |= 1, ke(e, t, a, i), t.child);
  }
  function Cp(e, t, n, a, i) {
    if (e === null) {
      var o = n.type;
      return typeof o == "function" && !Kr(o) && o.defaultProps === void 0 && n.compare === null ? (t.tag = 15, t.type = o, _p(
        e,
        t,
        o,
        a,
        i
      )) : (e = Du(
        n.type,
        null,
        a,
        t,
        t.mode,
        i
      ), e.ref = t.ref, e.return = t, t.child = e);
    }
    if (o = e.child, !Hc(e, i)) {
      var f = o.memoizedProps;
      if (n = n.compare, n = n !== null ? n : pi, n(f, a) && e.ref === t.ref)
        return Vn(e, t, i);
    }
    return t.flags |= 1, e = An(o, a), e.ref = t.ref, e.return = t, t.child = e;
  }
  function _p(e, t, n, a, i) {
    if (e !== null) {
      var o = e.memoizedProps;
      if (pi(o, a) && e.ref === t.ref)
        if (Fe = !1, t.pendingProps = a = o, Hc(e, i))
          (e.flags & 131072) !== 0 && (Fe = !0);
        else
          return t.lanes = e.lanes, Vn(e, t, i);
    }
    return Oc(
      e,
      t,
      n,
      a,
      i
    );
  }
  function Ep(e, t, n, a) {
    var i = a.children, o = e !== null ? e.memoizedState : null;
    if (e === null && t.stateNode === null && (t.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), a.mode === "hidden") {
      if ((t.flags & 128) !== 0) {
        if (o = o !== null ? o.baseLanes | n : n, e !== null) {
          for (a = t.child = e.child, i = 0; a !== null; )
            i = i | a.lanes | a.childLanes, a = a.sibling;
          a = i & ~o;
        } else a = 0, t.child = null;
        return zp(
          e,
          t,
          o,
          n,
          a
        );
      }
      if ((n & 536870912) !== 0)
        t.memoizedState = { baseLanes: 0, cachePool: null }, e !== null && Vu(
          t,
          o !== null ? o.cachePool : null
        ), o !== null ? Tg(t, o) : ac(), Og(t);
      else
        return a = t.lanes = 536870912, zp(
          e,
          t,
          o !== null ? o.baseLanes | n : n,
          n,
          a
        );
    } else
      o !== null ? (Vu(t, o.cachePool), Tg(t, o), fl(), t.memoizedState = null) : (e !== null && Vu(t, null), ac(), fl());
    return ke(e, t, i, n), t.child;
  }
  function wi(e, t) {
    return e !== null && e.tag === 22 || t.stateNode !== null || (t.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), t.sibling;
  }
  function zp(e, t, n, a, i) {
    var o = Pr();
    return o = o === null ? null : { parent: Qe._currentValue, pool: o }, t.memoizedState = {
      baseLanes: n,
      cachePool: o
    }, e !== null && Vu(t, null), ac(), Og(t), e !== null && Bl(e, t, a, !0), t.childLanes = i, null;
  }
  function eo(e, t) {
    return t = to(
      { mode: t.mode, children: t.children },
      e.mode
    ), t.ref = e.ref, e.child = t, t.return = e, t;
  }
  function Rp(e, t, n) {
    return Ql(t, e.child, null, n), e = eo(t, t.pendingProps), e.flags |= 2, jt(t), t.memoizedState = null, e;
  }
  function wS(e, t, n) {
    var a = t.pendingProps, i = (t.flags & 128) !== 0;
    if (t.flags &= -129, e === null) {
      if (ve) {
        if (a.mode === "hidden")
          return e = eo(t, a), t.lanes = 536870912, e.memoizedState = { baseLanes: 0, cachePool: null }, wi(null, e);
        if (uc(t), (e = Ue) ? (e = Pm(
          e,
          Ft
        ), e = e !== null && e.data === "&" ? e : null, e !== null && (t.memoizedState = {
          dehydrated: e,
          treeContext: tl !== null ? { id: dn, overflow: gn } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, n = cg(e), n.return = t, t.child = n, nt = t, Ue = null)) : e = null, e === null) throw ll(t);
        return t.lanes = 536870912, null;
      }
      return eo(t, a);
    }
    var o = e.memoizedState;
    if (o !== null) {
      var f = o.dehydrated;
      if (uc(t), i)
        if (t.flags & 256)
          t.flags &= -257, t = Rp(
            e,
            t,
            n
          );
        else if (t.memoizedState !== null)
          t.child = e.child, t.flags |= 128, t = null;
        else throw Error(r(558));
      else if (Fe || Bl(e, t, n, !1), i = (n & e.childLanes) !== 0, Fe || i) {
        if (cl.current === null) {
          if (a = He, a !== null && (f = dd(a, n), f !== 0 && f !== o.retryLane))
            throw o.retryLane = f, Hl(e, f), Tt(a, e, f), Tc;
          bo();
        }
        t = Rp(
          e,
          t,
          n
        );
      } else
        e = o.treeContext, Ue = $t(f.nextSibling), nt = t, ve = !0, nl = null, Ft = !1, e !== null && dg(t, e), t = eo(t, a), t.flags |= 134221824;
      return t;
    }
    return e = An(e.child, {
      mode: a.mode,
      children: a.children
    }), e.ref = t.ref, t.child = e, e.return = t, e;
  }
  function Ra(e, t) {
    var n = t.ref;
    if (n === null)
      e !== null && e.ref !== null && (t.flags |= 4194816);
    else {
      if (typeof n != "function" && typeof n != "object")
        throw Error(r(284));
      (e === null || e.ref !== n) && (t.flags |= 4194816);
    }
  }
  function Oc(e, t, n, a, i) {
    return Gl(t), n = cc(
      e,
      t,
      n,
      a,
      void 0,
      i
    ), a = sc(), e !== null && !Fe ? (fc(e, t, i), Vn(e, t, i)) : (ve && a && Mu(t), t.flags |= 1, ke(e, t, n, i), t.child);
  }
  function Tp(e, t, n, a, i, o) {
    return Gl(t), t.updateQueue = null, n = Dg(
      t,
      a,
      n,
      i
    ), wg(e), a = sc(), e !== null && !Fe ? (fc(e, t, o), Vn(e, t, o)) : (ve && a && Mu(t), t.flags |= 1, ke(e, t, n, o), t.child);
  }
  function Op(e, t, n, a, i) {
    if (Gl(t), t.stateNode === null) {
      var o = va, f = n.contextType;
      typeof f == "object" && f !== null && (o = ut(f)), o = new n(a, o), t.memoizedState = o.state !== null && o.state !== void 0 ? o.state : null, o.updater = zc, t.stateNode = o, o._reactInternals = t, o = t.stateNode, o.props = a, o.state = t.memoizedState, o.refs = {}, ec(t), f = n.contextType, o.context = typeof f == "object" && f !== null ? ut(f) : va, o.state = t.memoizedState, f = n.getDerivedStateFromProps, typeof f == "function" && (Ec(
        t,
        n,
        f,
        a
      ), o.state = t.memoizedState), typeof n.getDerivedStateFromProps == "function" || typeof o.getSnapshotBeforeUpdate == "function" || typeof o.UNSAFE_componentWillMount != "function" && typeof o.componentWillMount != "function" || (f = o.state, typeof o.componentWillMount == "function" && o.componentWillMount(), typeof o.UNSAFE_componentWillMount == "function" && o.UNSAFE_componentWillMount(), f !== o.state && zc.enqueueReplaceState(o, o.state, null), Ei(t, a, o, i), _i(), o.state = t.memoizedState), typeof o.componentDidMount == "function" && (t.flags |= 4194308), a = !0;
    } else if (e === null) {
      o = t.stateNode;
      var p = t.memoizedProps, S = Fl(n, p);
      o.props = S;
      var O = o.context, M = n.contextType;
      f = va, typeof M == "object" && M !== null && (f = ut(M));
      var B = n.getDerivedStateFromProps;
      M = typeof B == "function" || typeof o.getSnapshotBeforeUpdate == "function", p = t.pendingProps !== p, M || typeof o.UNSAFE_componentWillReceiveProps != "function" && typeof o.componentWillReceiveProps != "function" || (p || O !== f) && pp(
        t,
        o,
        a,
        f
      ), ul = !1;
      var R = t.memoizedState;
      o.state = R, Ei(t, a, o, i), _i(), O = t.memoizedState, p || R !== O || ul ? (typeof B == "function" && (Ec(
        t,
        n,
        B,
        a
      ), O = t.memoizedState), (S = ul || gp(
        t,
        n,
        S,
        a,
        R,
        O,
        f
      )) ? (M || typeof o.UNSAFE_componentWillMount != "function" && typeof o.componentWillMount != "function" || (typeof o.componentWillMount == "function" && o.componentWillMount(), typeof o.UNSAFE_componentWillMount == "function" && o.UNSAFE_componentWillMount()), typeof o.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof o.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = a, t.memoizedState = O), o.props = a, o.state = O, o.context = f, a = S) : (typeof o.componentDidMount == "function" && (t.flags |= 4194308), a = !1);
    } else {
      o = t.stateNode, tc(e, t), f = t.memoizedProps, M = Fl(n, f), o.props = M, B = t.pendingProps, R = o.context, O = n.contextType, S = va, typeof O == "object" && O !== null && (S = ut(O)), p = n.getDerivedStateFromProps, (O = typeof p == "function" || typeof o.getSnapshotBeforeUpdate == "function") || typeof o.UNSAFE_componentWillReceiveProps != "function" && typeof o.componentWillReceiveProps != "function" || (f !== B || R !== S) && pp(
        t,
        o,
        a,
        S
      ), ul = !1, R = t.memoizedState, o.state = R, Ei(t, a, o, i), _i();
      var A = t.memoizedState;
      f !== B || R !== A || ul || e !== null && e.dependencies !== null && Hu(e.dependencies) ? (typeof p == "function" && (Ec(
        t,
        n,
        p,
        a
      ), A = t.memoizedState), (M = ul || gp(
        t,
        n,
        M,
        a,
        R,
        A,
        S
      ) || e !== null && e.dependencies !== null && Hu(e.dependencies)) ? (O || typeof o.UNSAFE_componentWillUpdate != "function" && typeof o.componentWillUpdate != "function" || (typeof o.componentWillUpdate == "function" && o.componentWillUpdate(a, A, S), typeof o.UNSAFE_componentWillUpdate == "function" && o.UNSAFE_componentWillUpdate(
        a,
        A,
        S
      )), typeof o.componentDidUpdate == "function" && (t.flags |= 4), typeof o.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof o.componentDidUpdate != "function" || f === e.memoizedProps && R === e.memoizedState || (t.flags |= 4), typeof o.getSnapshotBeforeUpdate != "function" || f === e.memoizedProps && R === e.memoizedState || (t.flags |= 1024), t.memoizedProps = a, t.memoizedState = A), o.props = a, o.state = A, o.context = S, a = M) : (typeof o.componentDidUpdate != "function" || f === e.memoizedProps && R === e.memoizedState || (t.flags |= 4), typeof o.getSnapshotBeforeUpdate != "function" || f === e.memoizedProps && R === e.memoizedState || (t.flags |= 1024), a = !1);
    }
    return o = a, Ra(e, t), a = (t.flags & 128) !== 0, o || a ? (o = t.stateNode, n = a && typeof n.getDerivedStateFromError != "function" ? null : o.render(), t.flags |= 1, e !== null && a ? (t.child = Ql(
      t,
      e.child,
      null,
      i
    ), t.child = Ql(
      t,
      null,
      n,
      i
    )) : ke(e, t, n, i), t.memoizedState = o.state, e = t.child) : e = Vn(
      e,
      t,
      i
    ), e;
  }
  function wp(e, t, n, a) {
    return Vl(), t.flags |= 256, ke(e, t, n, a), t.child;
  }
  var wc = {
    dehydrated: null,
    treeContext: null,
    retryLane: 0,
    hydrationErrors: null
  };
  function Dc(e) {
    return { baseLanes: e, cachePool: yg() };
  }
  function Ac(e, t, n) {
    return e = e !== null ? e.childLanes & ~n : 0, t && (e |= Vt), e;
  }
  function Dp(e, t, n) {
    var a = t.pendingProps, i = !1, o = (t.flags & 128) !== 0, f;
    if ((f = o) || (f = e !== null && e.memoizedState === null ? !1 : (rt.current & 2) !== 0), f && (i = !0, t.flags &= -129), f = (t.flags & 32) !== 0, t.flags &= -33, e === null) {
      if (ve) {
        if (i ? sl(t) : fl(), (e = Ue) ? (e = Pm(
          e,
          Ft
        ), e = e !== null && e.data !== "&" ? e : null, e !== null && (t.memoizedState = {
          dehydrated: e,
          treeContext: tl !== null ? { id: dn, overflow: gn } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, n = cg(e), n.return = t, t.child = n, nt = t, Ue = null)) : e = null, e === null) throw ll(t);
        return Ds(e) ? t.lanes = 32 : t.lanes = 536870912, null;
      }
      return o = a.children, a = a.fallback, i ? (fl(), i = t.mode, o = to(
        { mode: "hidden", children: o },
        i
      ), a = Ul(
        a,
        i,
        n,
        null
      ), o.return = t, a.return = t, o.sibling = a, t.child = o, a = t.child, a.memoizedState = Dc(n), a.childLanes = Ac(
        e,
        f,
        n
      ), t.memoizedState = wc, wi(null, a)) : (sl(t), Mc(t, o));
    }
    var p = e.memoizedState;
    if (p !== null) {
      var S = p.dehydrated;
      if (S !== null)
        return DS(
          e,
          t,
          o,
          f,
          a,
          S,
          p,
          n
        );
    }
    return i ? (fl(), i = a.fallback, o = t.mode, p = e.child, S = p.sibling, a = An(p, {
      mode: "hidden",
      children: a.children
    }), a.subtreeFlags = p.subtreeFlags & 1206910976, S !== null ? i = An(S, i) : (i = Ul(
      i,
      o,
      n,
      null
    ), i.flags |= 2), i.return = t, a.return = t, a.sibling = i, t.child = a, wi(null, a), a = t.child, i = e.child.memoizedState, i === null ? i = Dc(n) : (o = i.cachePool, o !== null ? (p = Qe._currentValue, o = o.parent !== p ? { parent: p, pool: p } : o) : o = yg(), i = {
      baseLanes: i.baseLanes | n,
      cachePool: o
    }), a.memoizedState = i, a.childLanes = Ac(
      e,
      f,
      n
    ), t.memoizedState = wc, wi(e.child, a)) : (sl(t), n = e.child, e = n.sibling, n = An(n, {
      mode: "visible",
      children: a.children
    }), n.return = t, n.sibling = null, e !== null && (f = t.deletions, f === null ? (t.deletions = [e], t.flags |= 16) : f.push(e)), t.child = n, t.memoizedState = null, n);
  }
  function Mc(e, t) {
    return t = to(
      { mode: "visible", children: t },
      e.mode
    ), t.return = e, e.child = t;
  }
  function to(e, t) {
    return e = _t(22, e, null, t), e.lanes = 0, e;
  }
  function no(e, t, n) {
    return Ql(t, e.child, null, n), e = Mc(
      t,
      t.pendingProps.children
    ), e.flags |= 2, t.memoizedState = null, e;
  }
  function DS(e, t, n, a, i, o, f, p) {
    if (n)
      return t.flags & 256 ? (sl(t), t.flags &= -257, no(
        e,
        t,
        p
      )) : t.memoizedState !== null ? (fl(), t.child = e.child, t.flags |= 128, null) : (fl(), o = i.fallback, f = t.mode, i = to(
        { mode: "visible", children: i.children },
        f
      ), o = Ul(
        o,
        f,
        p,
        null
      ), o.flags |= 2, i.return = t, o.return = t, i.sibling = o, t.child = i, Ql(t, e.child, null, p), i = t.child, i.memoizedState = Dc(p), i.childLanes = Ac(
        e,
        a,
        p
      ), t.memoizedState = wc, wi(null, i));
    if (sl(t), Ds(o)) {
      if (a = o.nextSibling && o.nextSibling.dataset, a) var S = a.dgst;
      return a = S, a !== "" && (i = Error(r(419)), i.stack = "", i.digest = a, hi({ value: i, source: null, stack: null })), no(
        e,
        t,
        p
      );
    }
    if (Fe || Bl(e, t, p, !1), a = (p & e.childLanes) !== 0, Fe || a) {
      if (cl.current !== null)
        return no(
          e,
          t,
          p
        );
      if (a = He, a !== null && (i = dd(
        a,
        p
      ), i !== 0 && i !== f.retryLane))
        throw f.retryLane = i, Hl(e, i), Tt(a, e, i), Tc;
      return ws(o) || bo(), no(
        e,
        t,
        p
      );
    }
    return ws(o) ? (t.flags |= 192, t.child = e.child, null) : (e = f.treeContext, Ue = $t(o.nextSibling), nt = t, ve = !0, nl = null, Ft = !1, e !== null && dg(t, e), t = Mc(
      t,
      i.children
    ), t.flags |= 134221824, t);
  }
  function Ap(e, t, n) {
    e.lanes |= t;
    var a = e.alternate;
    a !== null && (a.lanes |= t), ju(e.return, t, n);
  }
  function Mp(e) {
    for (var t = null; e !== null; ) {
      var n = e.alternate;
      n !== null && Yu(n) === null && (t = e), e = e.sibling;
    }
    return t;
  }
  function lo(e, t, n, a, i, o) {
    var f = e.memoizedState;
    f === null ? e.memoizedState = {
      isBackwards: t,
      rendering: null,
      renderingStartTime: 0,
      last: a,
      tail: n,
      tailMode: i,
      treeForkCount: o
    } : (f.isBackwards = t, f.rendering = null, f.renderingStartTime = 0, f.last = a, f.tail = n, f.tailMode = i, f.treeForkCount = o);
  }
  function Nc(e) {
    var t = e.child;
    for (e.child = null; t !== null; ) {
      var n = t.sibling;
      t.sibling = e.child, e.child = t, t = n;
    }
  }
  function jc(e, t, n) {
    var a = t.pendingProps, i = a.revealOrder, o = a.tail;
    a = a.children;
    var f = rt.current;
    if (t.flags & 128)
      return zi(t, f), null;
    var p = (f & 2) !== 0;
    if (p ? (f = f & 1 | 2, t.flags |= 128) : f &= 1, zi(t, f), i === "backwards" && e !== null ? (Nc(e), ke(e, t, a, n), Nc(e)) : ke(e, t, a, n), a = ve ? vi : 0, !p && e !== null && (e.flags & 128) !== 0)
      e: for (e = t.child; e !== null; ) {
        if (e.tag === 13)
          e.memoizedState !== null && Ap(e, n, t);
        else if (e.tag === 19)
          Ap(e, n, t);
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
        n = Mp(t.child), n === null ? (i = t.child, t.child = null) : (i = n.sibling, n.sibling = null, Nc(t)), lo(
          t,
          !0,
          i,
          null,
          o,
          a
        );
        break;
      case "unstable_legacy-backwards":
        for (n = null, i = t.child, t.child = null; i !== null; ) {
          if (e = i.alternate, e !== null && Yu(e) === null) {
            t.child = i;
            break;
          }
          e = i.sibling, i.sibling = n, n = i, i = e;
        }
        lo(
          t,
          !0,
          n,
          null,
          o,
          a
        );
        break;
      case "together":
        lo(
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
        n = Mp(t.child), n === null ? (i = t.child, t.child = null) : (i = n.sibling, n.sibling = null), lo(
          t,
          !1,
          i,
          n,
          o,
          a
        );
    }
    return t.child;
  }
  function Np(e, t, n) {
    var a = t.pendingProps;
    return al(t, t.type, a.value), ke(e, t, a.children, n), t.child;
  }
  function Vn(e, t, n) {
    if (e !== null && (t.dependencies = e.dependencies), ml |= t.lanes, (n & t.childLanes) === 0)
      if (e !== null) {
        if (Bl(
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
      for (e = t.child, n = An(e, e.pendingProps), t.child = n, n.return = t; e.sibling !== null; )
        e = e.sibling, n = n.sibling = An(e, e.pendingProps), n.return = t;
      n.sibling = null;
    }
    return t.child;
  }
  function Hc(e, t) {
    return (e.lanes & t) !== 0 ? !0 : (e = e.dependencies, !!(e !== null && Hu(e)));
  }
  function AS(e, t, n) {
    switch (t.tag) {
      case 3:
        ru(t, t.stateNode.containerInfo), al(t, Qe, e.memoizedState.cache), Vl();
        break;
      case 27:
      case 5:
        rr(t);
        break;
      case 4:
        ru(t, t.stateNode.containerInfo);
        break;
      case 10:
        al(
          t,
          t.type,
          t.memoizedProps.value
        );
        break;
      case 31:
        if (t.memoizedState !== null)
          return t.flags |= 128, uc(t), null;
        break;
      case 13:
        var a = t.memoizedState;
        if (a !== null) {
          if (a.dehydrated !== null)
            return sl(t), t.flags |= 128, null;
          a = Bl(
            e,
            t,
            n,
            !1
          );
          var i = t.child.childLanes;
          return a || (n & i) !== 0 ? Dp(e, t, n) : (sl(t), e = Vn(
            e,
            t,
            n
          ), e !== null ? e.sibling : null);
        }
        sl(t);
        break;
      case 19:
        if (t.flags & 128)
          return jc(
            e,
            t,
            n
          );
        if (i = (e.flags & 128) !== 0, a = (n & t.childLanes) !== 0, a || (Bl(
          e,
          t,
          n,
          !1
        ), a = (n & t.childLanes) !== 0), i) {
          if (a)
            return jc(
              e,
              t,
              n
            );
          t.flags |= 128;
        }
        if (i = t.memoizedState, i !== null && (i.rendering = null, i.tail = null, i.lastEffect = null), zi(t, rt.current), a) break;
        return null;
      case 22:
        return t.lanes = 0, Ep(
          e,
          t,
          n,
          t.pendingProps
        );
      case 24:
        al(t, Qe, e.memoizedState.cache);
    }
    return Vn(e, t, n);
  }
  function jp(e, t, n) {
    if (e !== null)
      if (e.memoizedProps !== t.pendingProps)
        Fe = !0;
      else {
        if (!Hc(e, n) && (t.flags & 128) === 0)
          return Fe = !1, AS(
            e,
            t,
            n
          );
        Fe = (e.flags & 131072) !== 0;
      }
    else
      Fe = !1, ve && (t.flags & 1048576) !== 0 && fg(t, vi, t.index);
    switch (t.lanes = 0, t.tag) {
      case 16:
        e: {
          var a = t.pendingProps;
          if (e = Yl(t.elementType), t.type = e, typeof e == "function")
            Kr(e) ? (a = Fl(e, a), t.tag = 1, t = Op(
              null,
              t,
              e,
              a,
              n
            )) : (t.tag = 0, t = Oc(
              null,
              t,
              e,
              a,
              n
            ));
          else {
            if (e != null) {
              var i = e.$$typeof;
              if (i === k) {
                t.tag = 11, t = bp(
                  null,
                  t,
                  e,
                  a,
                  n
                );
                break e;
              } else if (i === de) {
                t.tag = 14, t = Cp(
                  null,
                  t,
                  e,
                  a,
                  n
                );
                break e;
              } else if (i === je) {
                t.tag = 10, t.type = e, t = Np(
                  null,
                  t,
                  n
                );
                break e;
              }
            }
            throw t = _e(e) || e, Error(r(306, t, ""));
          }
        }
        return t;
      case 0:
        return Oc(
          e,
          t,
          t.type,
          t.pendingProps,
          n
        );
      case 1:
        return a = t.type, i = Fl(
          a,
          t.pendingProps
        ), Op(
          e,
          t,
          a,
          i,
          n
        );
      case 3:
        e: {
          if (ru(
            t,
            t.stateNode.containerInfo
          ), e === null) throw Error(r(387));
          a = t.pendingProps;
          var o = t.memoizedState;
          i = o.element, tc(e, t), Ei(t, a, null, n);
          var f = t.memoizedState;
          if (a = f.cache, al(t, Qe, a), a !== o.cache && $r(
            t,
            [Qe],
            n,
            !0
          ), _i(), a = f.element, o.isDehydrated)
            if (o = {
              element: a,
              isDehydrated: !1,
              cache: f.cache
            }, t.updateQueue.baseState = o, t.memoizedState = o, t.flags & 256) {
              t = wp(
                e,
                t,
                a,
                n
              );
              break e;
            } else if (a !== i) {
              i = Xt(
                Error(r(424)),
                t
              ), hi(i), t = wp(
                e,
                t,
                a,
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
              for (Ue = $t(e.firstChild), nt = t, ve = !0, nl = null, Ft = !0, n = Eg(
                t,
                null,
                a,
                n
              ), t.child = n; n; )
                n.flags = n.flags & -3 | 134221824, n = n.sibling;
            }
          else {
            if (Vl(), a === i) {
              t = Vn(
                e,
                t,
                n
              );
              break e;
            }
            ke(e, t, a, n);
          }
          t = t.child;
        }
        return t;
      case 26:
        return Ra(e, t), e === null ? (n = iv(
          t.type,
          null,
          t.pendingProps,
          null
        )) ? t.memoizedState = n : ve || (t.stateNode = Lm(
          t.type,
          t.pendingProps,
          kn.current,
          t
        )) : t.memoizedState = iv(
          t.type,
          e.memoizedProps,
          t.pendingProps,
          e.memoizedState
        ), null;
      case 27:
        return rr(t), e === null && ve && (a = t.stateNode = tv(
          t.type,
          t.pendingProps,
          kn.current
        ), nt = t, Ft = !0, i = Ue, Sl(t.type) ? (As = i, Ue = $t(a.firstChild)) : Ue = i), ke(
          e,
          t,
          t.pendingProps.children,
          n
        ), Ra(e, t), e === null && (t.flags |= 4194304), t.child;
      case 5:
        return e === null && ve && ((i = a = Ue) && (a = z1(
          a,
          t.type,
          t.pendingProps,
          Ft
        ), a !== null ? (t.stateNode = a, nt = t, Ue = $t(a.firstChild), Ft = !1, i = !0) : i = !1), i || ll(t)), rr(t), i = t.type, o = t.pendingProps, f = e !== null ? e.memoizedProps : null, a = o.children, Cs(i, o) ? a = null : f !== null && Cs(i, f) && (t.flags |= 32), t.memoizedState !== null && (i = cc(
          e,
          t,
          xS,
          null,
          null,
          n
        ), Xa._currentValue = i), Ra(e, t), ke(e, t, a, n), t.child;
      case 6:
        return e === null && ve && ((e = n = Ue) && (n = R1(
          n,
          t.pendingProps,
          Ft
        ), n !== null ? (t.stateNode = n, nt = t, Ue = null, e = !0) : e = !1), e || ll(t)), null;
      case 13:
        return Dp(e, t, n);
      case 4:
        return ru(
          t,
          t.stateNode.containerInfo
        ), a = t.pendingProps, e === null ? t.child = Ql(
          t,
          null,
          a,
          n
        ) : ke(e, t, a, n), t.child;
      case 11:
        return bp(
          e,
          t,
          t.type,
          t.pendingProps,
          n
        );
      case 7:
        return a = t.pendingProps, Ra(e, t), ke(e, t, a, n), t.child;
      case 8:
        return ke(
          e,
          t,
          t.pendingProps.children,
          n
        ), t.child;
      case 12:
        return ke(
          e,
          t,
          t.pendingProps.children,
          n
        ), t.child;
      case 10:
        return Np(e, t, n);
      case 9:
        return i = t.type._context, a = t.pendingProps.children, Gl(t), i = ut(i), a = a(i), t.flags |= 1, ke(e, t, a, n), t.child;
      case 14:
        return Cp(
          e,
          t,
          t.type,
          t.pendingProps,
          n
        );
      case 15:
        return _p(
          e,
          t,
          t.type,
          t.pendingProps,
          n
        );
      case 19:
        return jc(e, t, n);
      case 31:
        return wS(e, t, n);
      case 22:
        return Ep(
          e,
          t,
          n,
          t.pendingProps
        );
      case 24:
        return Gl(t), a = ut(Qe), e === null ? (i = Pr(), i === null && (i = He, o = kr(), i.pooledCache = o, o.refCount++, o !== null && (i.pooledCacheLanes |= n), i = o), t.memoizedState = { parent: a, cache: i }, ec(t), al(t, Qe, i)) : ((e.lanes & n) !== 0 && (tc(e, t), Ei(t, null, null, n), _i()), i = e.memoizedState, o = t.memoizedState, i.parent !== a ? (i = { parent: a, cache: a }, t.memoizedState = i, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = i), al(t, Qe, a)) : (a = o.cache, al(t, Qe, a), a !== i.cache && $r(
          t,
          [Qe],
          n,
          !0
        ))), ke(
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
        }), a = t.pendingProps, a.name != null && a.name !== "auto" ? t.flags |= e === null ? 18882560 : 18874368 : ve && Mu(t), e !== null && e.memoizedProps.name !== a.name ? t.flags |= 4194816 : Ra(e, t), ke(e, t, a.children, n), t.child;
      case 29:
        throw t.pendingProps;
    }
    throw Error(r(156, t.tag));
  }
  function Ln(e) {
    e.flags |= 4;
  }
  function Uc(e, t, n, a, i) {
    var o;
    if ((o = (e.mode & 32) !== 0) && (o = n === null ? cv(t, a) : cv(t, a) && (a.src !== n.src || a.srcSet !== n.srcSet)), o) {
      if (e.flags |= 16777216, (i & 335544128) === i)
        if (e.stateNode.complete) e.flags |= 8192;
        else if (mm()) e.flags |= 8192;
        else
          throw Xl = Bu, Wr;
    } else e.flags &= -16777217;
  }
  function Hp(e, t) {
    if (t.type !== "stylesheet" || (t.state.loading & 4) !== 0)
      e.flags &= -16777217;
    else if (e.flags |= 16777216, !sv(t))
      if (mm()) e.flags |= 8192;
      else
        throw Xl = Bu, Wr;
  }
  function ao(e, t) {
    t !== null && (e.flags |= 4), e.flags & 16384 && (t = e.tag !== 22 ? cd() : 536870912, e.lanes |= t, Aa |= t);
  }
  function Di(e, t) {
    if (!ve)
      switch (e.tailMode) {
        case "visible":
          break;
        case "collapsed":
          for (var n = e.tail, a = null; n !== null; )
            n.alternate !== null && (a = n), n = n.sibling;
          a === null ? t || e.tail === null ? e.tail = null : e.tail.sibling = null : a.sibling = null;
          break;
        default:
          for (t = e.tail, n = null; t !== null; )
            t.alternate !== null && (n = t), t = t.sibling;
          n === null ? e.tail = null : n.sibling = null;
      }
  }
  function Ve(e) {
    var t = e.alternate !== null && e.alternate.child === e.child, n = 0, a = 0;
    if (t)
      for (var i = e.child; i !== null; )
        n |= i.lanes | i.childLanes, a |= i.subtreeFlags & 1206910976, a |= i.flags & 1206910976, i.return = e, i = i.sibling;
    else
      for (i = e.child; i !== null; )
        n |= i.lanes | i.childLanes, a |= i.subtreeFlags, a |= i.flags, i.return = e, i = i.sibling;
    return e.subtreeFlags |= a, e.childLanes = n, t;
  }
  function MS(e, t, n) {
    var a = t.pendingProps;
    switch (Qr(t), t.tag) {
      case 16:
      case 15:
      case 0:
      case 11:
      case 7:
      case 8:
      case 12:
      case 9:
      case 14:
        return Ve(t), null;
      case 1:
        return Ve(t), null;
      case 3:
        return n = t.stateNode, a = null, e !== null && (a = e.memoizedState.cache), t.memoizedState.cache !== a && (t.flags |= 2048), jn(Qe), la(), n.pendingContext && (n.context = n.pendingContext, n.pendingContext = null), (e === null || e.child === null) && (Sa(t) ? Ln(t) : e === null || e.memoizedState.isDehydrated && (t.flags & 256) === 0 || (t.flags |= 1024, Fr())), Ve(t), null;
      case 26:
        var i = t.type, o = t.memoizedState;
        return e === null ? (Ln(t), o !== null ? (Ve(t), Hp(t, o)) : (Ve(t), Uc(
          t,
          i,
          null,
          a,
          n
        ))) : o ? o !== e.memoizedState ? (Ln(t), Ve(t), Hp(t, o)) : (Ve(t), t.flags &= -16777217) : (e = e.memoizedProps, e !== a && Ln(t), Ve(t), Uc(
          t,
          i,
          e,
          a,
          n
        )), null;
      case 27:
        if (cu(t), n = kn.current, i = t.type, e !== null && t.stateNode != null)
          e.memoizedProps !== a && Ln(t);
        else {
          if (!a) {
            if (t.stateNode === null)
              throw Error(r(166));
            return Ve(t), t.subtreeFlags &= -33554433, null;
          }
          e = et.current, Sa(t) ? gg(t) : (e = tv(i, a, n), t.stateNode = e, Ln(t));
        }
        return Ve(t), t.subtreeFlags &= -33554433, null;
      case 5:
        if (cu(t), i = t.type, e !== null && t.stateNode != null)
          e.memoizedProps !== a && Ln(t);
        else {
          if (!a) {
            if (t.stateNode === null)
              throw Error(r(166));
            return Ve(t), t.subtreeFlags &= -33554433, null;
          }
          if (o = et.current, Sa(t))
            gg(t);
          else {
            var f = qi(
              kn.current
            );
            switch (o) {
              case 1:
                o = f.createElementNS(
                  "http://www.w3.org/2000/svg",
                  i
                );
                break;
              case 2:
                o = f.createElementNS(
                  "http://www.w3.org/1998/Math/MathML",
                  i
                );
                break;
              default:
                switch (i) {
                  case "svg":
                    o = f.createElementNS(
                      "http://www.w3.org/2000/svg",
                      i
                    );
                    break;
                  case "math":
                    o = f.createElementNS(
                      "http://www.w3.org/1998/Math/MathML",
                      i
                    );
                    break;
                  case "script":
                    o = f.createElement("div"), o.innerHTML = "<script><\/script>", o = o.removeChild(
                      o.firstChild
                    );
                    break;
                  case "select":
                    o = typeof a.is == "string" ? f.createElement("select", {
                      is: a.is
                    }) : f.createElement("select"), a.multiple ? o.multiple = !0 : a.size && (o.size = a.size);
                    break;
                  default:
                    o = typeof a.is == "string" ? f.createElement(i, { is: a.is }) : f.createElement(i);
                }
            }
            o[it] = t, o[Ct] = a;
            e: for (f = t.child; f !== null; ) {
              if (f.tag === 5 || f.tag === 6)
                o.appendChild(f.stateNode);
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
            t.stateNode = o;
            e: switch (st(o, i, a), i) {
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
            a && Ln(t);
          }
        }
        return Ve(t), t.subtreeFlags &= -33554433, Uc(
          t,
          t.type,
          e === null ? null : e.memoizedProps,
          t.pendingProps,
          n
        ), null;
      case 6:
        if (e && t.stateNode != null)
          e.memoizedProps !== a && Ln(t);
        else {
          if (typeof a != "string" && t.stateNode === null)
            throw Error(r(166));
          if (e = kn.current, Sa(t)) {
            if (e = t.stateNode, n = t.memoizedProps, a = null, i = nt, i !== null)
              switch (i.tag) {
                case 27:
                case 5:
                  a = i.memoizedProps;
              }
            e[it] = t, e = !!(e.nodeValue === n || a !== null && a.suppressHydrationWarning === !0 || jm(e.nodeValue, n)), e || ll(t, !0);
          } else
            e = qi(e).createTextNode(
              a
            ), e[it] = t, t.stateNode = e;
        }
        return Ve(t), null;
      case 31:
        if (n = t.memoizedState, e === null || e.memoizedState !== null) {
          if (a = Sa(t), n !== null) {
            if (e === null) {
              if (!a) throw Error(r(318));
              if (e = t.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(r(557));
              e[it] = t;
            } else
              Vl(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            Ve(t), e = !1;
          } else
            n = Fr(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = n), e = !0;
          if (!e)
            return t.flags & 256 ? (jt(t), t) : (jt(t), null);
          if ((t.flags & 128) !== 0)
            throw Error(r(558));
        }
        return Ve(t), null;
      case 13:
        if (a = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
          if (i = Sa(t), a !== null && a.dehydrated !== null) {
            if (e === null) {
              if (!i) throw Error(r(318));
              if (i = t.memoizedState, i = i !== null ? i.dehydrated : null, !i) throw Error(r(317));
              i[it] = t;
            } else
              Vl(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            Ve(t), i = !1;
          } else
            i = Fr(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = i), i = !0;
          if (!i)
            return t.flags & 256 ? (jt(t), t) : (jt(t), null);
        }
        return jt(t), (t.flags & 128) !== 0 ? (t.lanes = n, t) : (n = a !== null, e = e !== null && e.memoizedState !== null, n && (a = t.child, i = null, a.alternate !== null && a.alternate.memoizedState !== null && a.alternate.memoizedState.cachePool !== null && (i = a.alternate.memoizedState.cachePool.pool), o = null, a.memoizedState !== null && a.memoizedState.cachePool !== null && (o = a.memoizedState.cachePool.pool), o !== i && (a.flags |= 2048)), n !== e && n && (t.child.flags |= 8192), ao(t, t.updateQueue), Ve(t), null);
      case 4:
        return la(), e === null && hs(t.stateNode.containerInfo), t.flags |= 67108864, Ve(t), null;
      case 10:
        return jn(t.type), Ve(t), null;
      case 19:
        if (oc(t), a = t.memoizedState, a === null) return Ve(t), null;
        if (i = (t.flags & 128) !== 0, o = a.rendering, o === null)
          if (i) Di(a, !1);
          else {
            if (Ke !== 0 || e !== null && (e.flags & 128) !== 0)
              for (e = t.child; e !== null; ) {
                if (o = Yu(e), o !== null) {
                  for (t.flags |= 128, Di(a, !1), e = o.updateQueue, t.updateQueue = e, ao(t, e), t.subtreeFlags = 0, e = n, n = t.child; n !== null; )
                    rg(n, e), n = n.sibling;
                  return zi(
                    t,
                    rt.current & 1 | 2
                  ), ve && Mn(t, a.treeForkCount), t.child;
                }
                e = e.sibling;
              }
            a.tail !== null && wt() > ho && (t.flags |= 128, i = !0, Di(a, !1), t.lanes = 4194304);
          }
        else {
          if (!i)
            if (e = Yu(o), e !== null) {
              if (t.flags |= 128, i = !0, e = e.updateQueue, t.updateQueue = e, ao(t, e), Di(a, !0), a.tail === null && a.tailMode !== "collapsed" && a.tailMode !== "visible" && !o.alternate && !ve)
                return Ve(t), null;
            } else
              2 * wt() - a.renderingStartTime > ho && n !== 536870912 && (t.flags |= 128, i = !0, Di(a, !1), t.lanes = 4194304);
          a.isBackwards ? (o.sibling = t.child, t.child = o) : (e = a.last, e !== null ? e.sibling = o : t.child = o, a.last = o);
        }
        if (a.tail !== null) {
          e = a.tail;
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
          return a.rendering = e, a.tail = e.sibling, a.renderingStartTime = wt(), e.sibling = null, o = rt.current, o = i ? o & 1 | 2 : o & 1, a.tailMode === "visible" || a.tailMode === "collapsed" || !n || ve ? zi(t, o) : (n = o, ae(ot, t), ae(rt, n), gt === null && (gt = t)), ve && Mn(t, a.treeForkCount), e;
        }
        return Ve(t), null;
      case 22:
      case 23:
        return jt(t), ic(), a = t.memoizedState !== null, e !== null ? e.memoizedState !== null !== a && (t.flags |= 8192) : a && (t.flags |= 8192), a ? (n & 536870912) !== 0 && (t.flags & 128) === 0 && (Ve(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : Ve(t), n = t.updateQueue, n !== null && ao(t, n.retryQueue), n = null, e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), a = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (a = t.memoizedState.cachePool.pool), a !== n && (t.flags |= 2048), e !== null && F(Kl), null;
      case 24:
        return n = null, e !== null && (n = e.memoizedState.cache), t.memoizedState.cache !== n && (t.flags |= 2048), jn(Qe), Ve(t), null;
      case 25:
        return null;
      case 30:
        return t.flags |= 33554432, Ve(t), null;
    }
    throw Error(r(156, t.tag));
  }
  function NS(e, t) {
    switch (Qr(t), t.tag) {
      case 1:
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 3:
        return jn(Qe), la(), e = t.flags, (e & 65536) !== 0 && (e & 128) === 0 ? (t.flags = e & -65537 | 128, t) : null;
      case 26:
      case 27:
      case 5:
        return cu(t), null;
      case 31:
        if (t.memoizedState !== null) {
          if (jt(t), t.alternate === null)
            throw Error(r(340));
          Vl();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 13:
        if (jt(t), e = t.memoizedState, e !== null && e.dehydrated !== null) {
          if (t.alternate === null)
            throw Error(r(340));
          Vl();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 19:
        return oc(t), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, e = t.memoizedState, e !== null && (e.rendering = null, e.tail = null), t.flags |= 4, t) : null;
      case 4:
        return la(), null;
      case 10:
        return jn(t.type), null;
      case 22:
      case 23:
        return jt(t), ic(), e !== null && F(Kl), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 24:
        return jn(Qe), null;
      case 25:
        return null;
      default:
        return null;
    }
  }
  function Up(e, t) {
    switch (Qr(t), t.tag) {
      case 3:
        jn(Qe), la();
        break;
      case 26:
      case 27:
      case 5:
        cu(t);
        break;
      case 4:
        la();
        break;
      case 31:
        t.memoizedState !== null && jt(t);
        break;
      case 13:
        jt(t);
        break;
      case 19:
        oc(t);
        break;
      case 10:
        jn(t.type);
        break;
      case 22:
      case 23:
        jt(t), ic(), e !== null && F(Kl);
        break;
      case 24:
        jn(Qe);
    }
  }
  function Ai(e, t) {
    try {
      var n = t.updateQueue, a = n !== null ? n.lastEffect : null;
      if (a !== null) {
        var i = a.next;
        n = i;
        do {
          if ((n.tag & e) === e) {
            a = void 0;
            var o = n.create, f = n.inst;
            a = o(), f.destroy = a;
          }
          n = n.next;
        } while (n !== i);
      }
    } catch (p) {
      Ae(t, t.return, p);
    }
  }
  function dl(e, t, n) {
    try {
      var a = t.updateQueue, i = a !== null ? a.lastEffect : null;
      if (i !== null) {
        var o = i.next;
        a = o;
        do {
          if ((a.tag & e) === e) {
            var f = a.inst, p = f.destroy;
            if (p !== void 0) {
              f.destroy = void 0, i = t;
              var S = n, O = p;
              try {
                O();
              } catch (M) {
                Ae(
                  i,
                  S,
                  M
                );
              }
            }
          }
          a = a.next;
        } while (a !== o);
      }
    } catch (M) {
      Ae(t, t.return, M);
    }
  }
  function Vp(e) {
    var t = e.updateQueue;
    if (t !== null) {
      var n = e.stateNode;
      try {
        Rg(t, n);
      } catch (a) {
        Ae(e, e.return, a);
      }
    }
  }
  function Lp(e, t, n) {
    n.props = Fl(
      e.type,
      e.memoizedProps
    ), n.state = e.memoizedState;
    try {
      n.componentWillUnmount();
    } catch (a) {
      Ae(e, t, a);
    }
  }
  function pn(e, t) {
    try {
      var n = e.ref;
      if (n !== null) {
        switch (e.tag) {
          case 26:
          case 27:
          case 5:
            var a = e.stateNode;
            break;
          case 30:
            var i = e.stateNode, o = wn(e.memoizedProps, i);
            (i.ref === null || i.ref.name !== o) && (i.ref = Qm(o)), a = i.ref;
            break;
          case 7:
            if (e.stateNode === null) {
              var f = new Bt(e);
              h(
                e.child,
                !1,
                _1,
                f,
                void 0,
                void 0
              ), e.stateNode = f;
            }
            a = e.stateNode;
            break;
          default:
            a = e.stateNode;
        }
        typeof n == "function" ? e.refCleanup = n(a) : n.current = a;
      }
    } catch (p) {
      Ae(e, t, p);
    }
  }
  function ct(e, t) {
    var n = e.ref, a = e.refCleanup;
    if (n !== null)
      if (typeof a == "function")
        try {
          a();
        } catch (i) {
          Ae(e, t, i);
        } finally {
          e.refCleanup = null, e = e.alternate, e != null && (e.refCleanup = null);
        }
      else if (typeof n == "function")
        try {
          n(null);
        } catch (i) {
          Ae(e, t, i);
        }
      else n.current = null;
  }
  function io(e, t) {
    if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && e.alternate === null && t !== null)
      for (var n = 0; n < t.length; n++)
        Jm(
          e.stateNode,
          t[n]
        );
  }
  function Bp(e) {
    for (var t = e.return; t !== null && (Lc(t) && Jm(e.stateNode, t.stateNode), !Vc(t)); )
      t = t.return;
  }
  function Mi(e) {
    for (var t = e.return; t !== null && (Lc(t) && E1(e.stateNode, t.stateNode), !Vc(t)); )
      t = t.return;
  }
  function Vc(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 27;
  }
  function Lc(e) {
    return e && e.tag === 7 && e.stateNode !== null;
  }
  function Bc(e) {
    var t = e.type, n = e.memoizedProps, a = e.stateNode;
    try {
      e: switch (t) {
        case "button":
        case "input":
        case "select":
        case "textarea":
          n.autoFocus && a.focus();
          break e;
        case "img":
          n.src ? a.src = n.src : n.srcSet && (a.srcset = n.srcSet);
      }
    } catch (i) {
      Ae(e, e.return, i);
    }
  }
  function Gc(e, t, n) {
    try {
      var a = e.stateNode;
      i1(a, e.type, n, t), a[Ct] = t;
    } catch (i) {
      Ae(e, e.return, i);
    }
  }
  function Gp(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 26 || e.tag === 27 && Sl(e.type) || e.tag === 4;
  }
  function qc(e) {
    e: for (; ; ) {
      for (; e.sibling === null; ) {
        if (e.return === null || Gp(e.return)) return null;
        e = e.return;
      }
      for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18; ) {
        if (e.tag === 27 && Sl(e.type) || e.flags & 2 || e.child === null || e.tag === 4) continue e;
        e.child.return = e, e = e.child;
      }
      if (!(e.flags & 2)) return e.stateNode;
    }
  }
  function Kc(e, t, n, a) {
    var i = e.tag;
    if (i === 5 || i === 6)
      i = e.stateNode, t ? (n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n).insertBefore(i, t) : (t = n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n, t.appendChild(i), n = n._reactRootContainer, n != null || t.onclick !== null || (t.onclick = fn)), io(e, a), Te = !0;
    else if (i !== 4 && (i === 27 && (io(e, a), a = null, Sl(e.type) && (n = e.stateNode, t = null)), e = e.child, e !== null))
      for (Kc(
        e,
        t,
        n,
        a
      ), e = e.sibling; e !== null; )
        Kc(
          e,
          t,
          n,
          a
        ), e = e.sibling;
  }
  function uo(e, t, n, a) {
    var i = e.tag;
    if (i === 5 || i === 6)
      i = e.stateNode, t ? n.insertBefore(i, t) : n.appendChild(i), io(e, a), Te = !0;
    else if (i !== 4 && (i === 27 && (io(e, a), a = null, Sl(e.type) && (n = e.stateNode)), e = e.child, e !== null))
      for (uo(
        e,
        t,
        n,
        a
      ), e = e.sibling; e !== null; )
        uo(
          e,
          t,
          n,
          a
        ), e = e.sibling;
  }
  function qp(e) {
    var t = e.stateNode, n = e.memoizedProps;
    try {
      for (var a = e.type, i = t.attributes; i.length; )
        t.removeAttributeNode(i[0]);
      st(t, a, n), t[it] = e, t[Ct] = n;
    } catch (o) {
      Ae(e, e.return, o);
    }
  }
  var oo = !1, Ht = null;
  function Kp(e) {
    (e.tag === 30 || (e.subtreeFlags & 33554432) !== 0) && (oo = !0);
  }
  var mn = null;
  function Yp() {
    var e = mn;
    return mn = null, e;
  }
  var Et = 0;
  function Ta(e, t, n, a, i) {
    return Et = 0, Xp(
      e.child,
      t,
      n,
      a,
      i
    );
  }
  function Xp(e, t, n, a, i) {
    for (var o = !1; e !== null; ) {
      if (e.tag === 5) {
        var f = e.stateNode;
        if (a !== null) {
          var p = zs(f);
          a.push(p), p.view && (o = !0);
        } else
          o || zs(f).view && (o = !0);
        oo = !0, Ym(
          f,
          Et === 0 ? t : t + "_" + Et,
          n
        ), Et++;
      } else (e.tag !== 22 || e.memoizedState === null) && (e.tag === 30 && i || Xp(
        e.child,
        t,
        n,
        a,
        i
      ) && (o = !0));
      e = e.sibling;
    }
    return o;
  }
  function vn(e, t) {
    for (; e !== null; )
      e.tag === 5 ? Xm(e.stateNode, e.memoizedProps) : (e.tag !== 22 || e.memoizedState === null) && (e.tag === 30 && t || vn(
        e.child,
        t
      )), e = e.sibling;
  }
  function ro(e) {
    if ((e.subtreeFlags & 18874368) !== 0)
      for (e = e.child; e !== null; ) {
        if ((e.tag !== 22 || e.memoizedState === null) && (ro(e), e.tag === 30 && (e.flags & 18874368) !== 0 && e.stateNode.paired)) {
          var t = e.memoizedProps;
          if (t.name == null || t.name === "auto")
            throw Error(r(544));
          var n = t.name;
          t = Dn(t.default, t.share), t !== "none" && (Ta(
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
  function Yc(e, t) {
    if (e.tag === 30) {
      var n = e.stateNode, a = e.memoizedProps, i = wn(a, n), o = Dn(
        a.default,
        n.paired ? a.share : a.enter
      );
      o !== "none" ? Ta(e, i, o, null, !1) ? (ro(e), n.paired || t || Ha(e, a.onEnter)) : vn(e.child, !1) : ro(e);
    } else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        Yc(e, t), e = e.sibling;
    else ro(e);
  }
  function Xc(e) {
    if (Ht !== null && Ht.size !== 0) {
      var t = Ht;
      if ((e.subtreeFlags & 18874368) !== 0)
        for (e = e.child; e !== null; ) {
          if (e.tag !== 22 || e.memoizedState === null) {
            if (e.tag === 30 && (e.flags & 18874368) !== 0) {
              var n = e.memoizedProps, a = n.name;
              if (a != null && a !== "auto") {
                var i = t.get(a);
                if (i !== void 0) {
                  var o = Dn(
                    n.default,
                    n.share
                  );
                  if (o !== "none" && (Ta(
                    e,
                    a,
                    o,
                    null,
                    !1
                  ) ? (o = e.stateNode, i.paired = o, o.paired = i, Ha(e, n.onShare)) : vn(e.child, !1)), t.delete(a), t.size === 0) break;
                }
              }
            }
            Xc(e);
          }
          e = e.sibling;
        }
    }
  }
  function Qc(e) {
    if (e.tag === 30) {
      var t = e.memoizedProps, n = wn(t, e.stateNode), a = Ht !== null ? Ht.get(n) : void 0, i = Dn(
        t.default,
        a !== void 0 ? t.share : t.exit
      );
      i !== "none" && (Ta(e, n, i, null, !1) ? a !== void 0 ? (i = e.stateNode, a.paired = i, i.paired = a, Ht.delete(n), Ha(e, t.onShare)) : Ha(e, t.onExit) : vn(e.child, !1)), Ht !== null && Xc(e);
    } else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        Qc(e), e = e.sibling;
    else
      Ht !== null && Xc(e);
  }
  function Qp(e) {
    for (e = e.child; e !== null; ) {
      if (e.tag === 30) {
        var t = e.memoizedProps, n = wn(t, e.stateNode);
        t = Dn(t.default, t.update), e.flags &= -5, t !== "none" && Ta(
          e,
          n,
          t,
          e.memoizedState = [],
          !1
        );
      } else
        (e.subtreeFlags & 33554432) !== 0 && Qp(e);
      e = e.sibling;
    }
  }
  function Zc(e) {
    if ((e.subtreeFlags & 18874368) !== 0)
      for (e = e.child; e !== null; ) {
        if (e.tag !== 22 || e.memoizedState === null) {
          if (e.tag === 30 && (e.flags & 18874368) !== 0) {
            var t = e.stateNode;
            t.paired !== null && (t.paired = null, vn(e.child, !1));
          }
          Zc(e);
        }
        e = e.sibling;
      }
  }
  function co(e) {
    if (e.tag === 30)
      e.stateNode.paired = null, vn(e.child, !1), Zc(e);
    else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        co(e), e = e.sibling;
    else Zc(e);
  }
  function Zp(e) {
    for (e = e.child; e !== null; )
      e.tag === 30 ? vn(e.child, !1) : (e.subtreeFlags & 33554432) !== 0 && Zp(e), e = e.sibling;
  }
  function Fc(e, t, n, a, i, o, f) {
    for (var p = !1; t !== null; ) {
      if (t.tag === 5) {
        var S = t.stateNode;
        if (o !== null && Et < o.length) {
          var O = o[Et], M = zs(S);
          (O.view || M.view) && (p = !0);
          var B;
          if (B = (e.flags & 4) === 0)
            if (M.clip) B = !0;
            else {
              B = O.rect;
              var R = M.rect;
              B = B.y !== R.y || B.x !== R.x || B.height !== R.height || B.width !== R.width;
            }
          B && (e.flags |= 4), M.abs ? M = !O.abs : (O = O.rect, M = M.rect, M = O.height !== M.height || O.width !== M.width), M && (e.flags |= 32);
        } else e.flags |= 32;
        (e.flags & 4) !== 0 && Ym(
          S,
          Et === 0 ? n : n + "_" + Et,
          i
        ), p && (e.flags & 4) !== 0 || (mn === null && (mn = []), mn.push(
          S,
          Et === 0 ? a : a + "_" + Et,
          t.memoizedProps
        )), Et++;
      } else (t.tag !== 22 || t.memoizedState === null) && (t.tag === 30 && f ? e.flags |= t.flags & 32 : Fc(
        e,
        t.child,
        n,
        a,
        i,
        o,
        f
      ) && (p = !0));
      t = t.sibling;
    }
    return p;
  }
  function Fp(e, t) {
    for (e = e.child; e !== null; ) {
      if (e.tag === 30) {
        var n = e.memoizedProps, a = e.stateNode, i = wn(n, a), o = Dn(n.default, n.update), f;
        f = e.memoizedState, e.memoizedState = null, a = e;
        var p = e.child;
        Et = 0, i = Fc(
          a,
          p,
          i,
          i,
          o,
          f,
          !1
        ), (e.flags & 4) !== 0 && i && Ha(e, n.onUpdate);
      } else
        (e.subtreeFlags & 33554432) !== 0 && Fp(e);
      e = e.sibling;
    }
  }
  var lt = !1, we = !1, hn = !1, Ic = !1, Ip = typeof WeakSet == "function" ? WeakSet : Set, at = null, yn = !1, Ni = !1, so = !1, $c = !1;
  function jS(e, t, n) {
    if (e = e.containerInfo, xs = Qa, e = Pd(e), Hr(e)) {
      if ("selectionStart" in e)
        var a = {
          start: e.selectionStart,
          end: e.selectionEnd
        };
      else
        e: {
          a = (a = e.ownerDocument) && a.defaultView || window;
          var i = a.getSelection && a.getSelection();
          if (i && i.rangeCount !== 0) {
            a = i.anchorNode;
            var o = i.anchorOffset, f = i.focusNode;
            i = i.focusOffset;
            try {
              a.nodeType, f.nodeType;
            } catch {
              a = null;
              break e;
            }
            var p = 0, S = -1, O = -1, M = 0, B = 0, R = e, A = null;
            t: for (; ; ) {
              for (var I; R !== a || o !== 0 && R.nodeType !== 3 || (S = p + o), R !== f || i !== 0 && R.nodeType !== 3 || (O = p + i), R.nodeType === 3 && (p += R.nodeValue.length), (I = R.firstChild) !== null; )
                A = R, R = I;
              for (; ; ) {
                if (R === e) break t;
                if (A === a && ++M === o && (S = p), A === f && ++B === i && (O = p), (I = R.nextSibling) !== null) break;
                R = A, A = R.parentNode;
              }
              R = I;
            }
            a = S === -1 || O === -1 ? null : { start: S, end: O };
          } else a = null;
        }
      a = a || { start: 0, end: 0 };
    } else a = null;
    for (bs = { focusedElem: e, selectionRange: a }, Qa = !1, n = (n & 335544064) === n, at = t, t = n ? 9270 : 1024; at !== null; ) {
      if (e = at, n && (a = e.deletions, a !== null))
        for (o = 0; o < a.length; o++)
          n && Qc(a[o]);
      if (e.alternate === null && (e.flags & 2) !== 0)
        n && Kp(e), fo(n);
      else {
        if (e.tag === 22) {
          if (a = e.alternate, e.memoizedState !== null) {
            a !== null && a.memoizedState === null && n && Qc(a), fo(n);
            continue;
          } else if (a !== null && a.memoizedState !== null) {
            n && Kp(e), fo(n);
            continue;
          }
        }
        a = e.child, (e.subtreeFlags & t) !== 0 && a !== null ? (a.return = e, at = a) : (n && Qp(e), fo(n));
      }
    }
    Ht = null;
  }
  function fo(e) {
    for (; at !== null; ) {
      var t = at, n = e, a = t.alternate, i = t.flags;
      switch (t.tag) {
        case 0:
        case 11:
        case 15:
          break;
        case 1:
          if ((i & 1024) !== 0 && a !== null) {
            n = void 0, i = a.memoizedProps, a = a.memoizedState;
            var o = t.stateNode;
            try {
              var f = Fl(
                t.type,
                i
              );
              n = o.getSnapshotBeforeUpdate(
                f,
                a
              ), o.__reactInternalSnapshotBeforeUpdate = n;
            } catch (p) {
              Ae(t, t.return, p);
            }
          }
          break;
        case 3:
          if ((i & 1024) !== 0) {
            if (a = t.stateNode.containerInfo, n = a.nodeType, n === 9)
              Os(a);
            else if (n === 1)
              switch (a.nodeName) {
                case "HEAD":
                case "HTML":
                case "BODY":
                  Os(a);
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
          n && a !== null && (n = wn(
            a.memoizedProps,
            a.stateNode
          ), i = t.memoizedProps, i = Dn(i.default, i.update), i !== "none" && Ta(
            a,
            n,
            i,
            a.memoizedState = [],
            !0
          ));
          break;
        default:
          if ((i & 1024) !== 0) throw Error(r(163));
      }
      if (a = t.sibling, a !== null) {
        a.return = t.return, at = a;
        break;
      }
      at = t.return;
    }
  }
  function $p(e, t, n) {
    var a = n.flags;
    switch (n.tag) {
      case 0:
      case 11:
      case 15:
        Sn(e, n), a & 4 && Ai(5, n);
        break;
      case 1:
        if (Sn(e, n), a & 4)
          if (e = n.stateNode, t === null)
            try {
              e.componentDidMount();
            } catch (f) {
              Ae(n, n.return, f);
            }
          else {
            var i = Fl(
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
              Ae(
                n,
                n.return,
                f
              );
            }
          }
        a & 64 && Vp(n), a & 512 && pn(n, n.return);
        break;
      case 3:
        if (Sn(e, n), a & 64 && (e = n.updateQueue, e !== null)) {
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
            Rg(e, t);
          } catch (f) {
            Ae(n, n.return, f);
          }
        }
        break;
      case 27:
        t === null && a & 4 && qp(n);
      case 26:
      case 5:
        Sn(e, n), t === null && a & 4 && Bc(n), a & 512 && pn(n, n.return);
        break;
      case 12:
        Sn(e, n);
        break;
      case 31:
        Sn(e, n), a & 4 && Wp(e, n);
        break;
      case 13:
        Sn(e, n), a & 4 && em(e, n), a & 64 && (e = n.memoizedState, e !== null && (e = e.dehydrated, e !== null && (n = ZS.bind(
          null,
          n
        ), T1(e, n))));
        break;
      case 22:
        if (a = n.memoizedState !== null || lt, !a) {
          var o = t !== null && t.memoizedState !== null || we;
          t = lt, i = we, lt = a, (we = o) && !i ? (a = 2, (n.subtreeFlags & 8772) !== 0 && (a |= 1), tn(
            e,
            n,
            a
          )) : Sn(e, n), lt = t, we = i;
        }
        break;
      case 30:
        Sn(e, n), a & 512 && pn(n, n.return);
        break;
      case 7:
        a & 512 && pn(n, n.return);
      default:
        Sn(e, n);
    }
  }
  function kc(e, t) {
    for (e = e.child; e !== null; )
      kp(e, t), e = e.sibling;
  }
  function kp(e, t) {
    switch (e.tag) {
      case 5:
      case 26:
        try {
          var n = e.stateNode;
          if (t) {
            var a = n.style;
            typeof a.setProperty == "function" ? a.setProperty("display", "none", "important") : a.display = "none";
          } else {
            var i = e.stateNode, o = e.memoizedProps.style, f = o != null && o.hasOwnProperty("display") ? o.display : null;
            i.style.display = f == null || typeof f == "boolean" ? "" : ("" + f).trim();
          }
        } catch (S) {
          Ae(e, e.return, S);
        }
        Jc(e, t);
        break;
      case 6:
        try {
          e.stateNode.nodeValue = t ? "" : e.memoizedProps, Te = !0;
        } catch (S) {
          Ae(e, e.return, S);
        }
        break;
      case 18:
        try {
          var p = e.stateNode;
          t ? Km(p, !0) : Km(e.stateNode, !1);
        } catch (S) {
          Ae(e, e.return, S);
        }
        break;
      case 22:
      case 23:
        e.memoizedState === null && kc(e, t);
        break;
      default:
        kc(e, t);
    }
  }
  function Jc(e, t) {
    if (e.subtreeFlags & 67108864)
      for (e = e.child; e !== null; ) {
        e: {
          var n = e, a = t;
          switch (n.tag) {
            case 4:
              kp(n, a);
              break e;
            case 22:
              n.memoizedState === null && Jc(n, a);
              break e;
            default:
              Jc(n, a);
          }
        }
        e = e.sibling;
      }
  }
  function Jp(e) {
    var t = e.alternate;
    t !== null && (e.alternate = null, Jp(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && vu(t)), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
  }
  var Le = null, zt = !1;
  function Wt(e, t, n) {
    for (n = n.child; n !== null; )
      Pp(e, t, n), n = n.sibling;
  }
  function Pp(e, t, n) {
    if (Dt && typeof Dt.onCommitFiberUnmount == "function")
      try {
        Dt.onCommitFiberUnmount(ni, n);
      } catch {
      }
    switch (n.tag) {
      case 26:
        we || ct(n, t), Wt(
          e,
          t,
          n
        ), n.memoizedState ? n.memoizedState.count-- : n.stateNode && !we && (n = n.stateNode, n.parentNode.removeChild(n));
        break;
      case 27:
        we || ct(n, t), Mi(n);
        var a = Le, i = zt;
        Sl(n.type) && (Le = n.stateNode, zt = !1), Wt(
          e,
          t,
          n
        ), nv(
          n.stateNode,
          n.type,
          n.memoizedProps
        ), Le = a, zt = i;
        break;
      case 5:
        we || ct(n, t), Mi(n);
      case 6:
        if (n.tag === 6 && Mi(n), a = Le, i = zt, Le = null, Wt(
          e,
          t,
          n
        ), Le = a, zt = i, Le !== null)
          if (zt)
            try {
              (Le.nodeType === 9 ? Le.body : Le.nodeName === "HTML" ? Le.ownerDocument.body : Le).removeChild(n.stateNode), Te = !0;
            } catch (o) {
              Ae(
                n,
                t,
                o
              );
            }
          else
            try {
              Le.removeChild(n.stateNode), Te = !0;
            } catch (o) {
              Ae(
                n,
                t,
                o
              );
            }
        break;
      case 18:
        Le !== null && (zt ? (e = Le, qm(
          e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e,
          n.stateNode
        ), Za(e)) : qm(Le, n.stateNode));
        break;
      case 4:
        a = Le, i = zt, Le = n.stateNode.containerInfo, zt = !0, Wt(
          e,
          t,
          n
        ), Le = a, zt = i;
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        dl(2, n, t), we || dl(4, n, t), Wt(
          e,
          t,
          n
        );
        break;
      case 1:
        we || (ct(n, t), a = n.stateNode, typeof a.componentWillUnmount == "function" && Lp(
          n,
          t,
          a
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
        we = (a = we) || n.memoizedState !== null, Wt(
          e,
          t,
          n
        ), we = a;
        break;
      case 30:
        ct(n, t), Wt(
          e,
          t,
          n
        );
        break;
      case 7:
        we || ct(n, t), Wt(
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
  function Wp(e, t) {
    if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null))) {
      e = e.dehydrated;
      try {
        Za(e);
      } catch (n) {
        Ae(t, t.return, n);
      }
    }
  }
  function em(e, t) {
    if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null && (e = e.dehydrated, e !== null))))
      try {
        Za(e);
      } catch (n) {
        Ae(t, t.return, n);
      }
  }
  function HS(e) {
    switch (e.tag) {
      case 31:
      case 13:
      case 19:
        var t = e.stateNode;
        return t === null && (t = e.stateNode = new Ip()), t;
      case 22:
        return e = e.stateNode, t = e._retryCache, t === null && (t = e._retryCache = new Ip()), t;
      default:
        throw Error(r(435, e.tag));
    }
  }
  function go(e, t) {
    var n = HS(e);
    t.forEach(function(a) {
      if (!n.has(a)) {
        n.add(a);
        var i = FS.bind(null, e, a);
        a.then(i, i);
      }
    });
  }
  function St(e, t, n) {
    var a = t.deletions;
    if (a !== null)
      for (var i = 0; i < a.length; i++) {
        var o = a[i], f = e, p = t, S = p;
        e: for (; S !== null; ) {
          switch (S.tag) {
            case 27:
              if (Sl(S.type)) {
                Le = S.stateNode, zt = !1;
                break e;
              }
              break;
            case 5:
              Le = S.stateNode, zt = !1;
              break e;
            case 3:
            case 4:
              Le = S.stateNode.containerInfo, zt = !0;
              break e;
          }
          S = S.return;
        }
        if (Le === null) throw Error(r(160));
        Pp(f, p, o), Le = null, zt = !1, f = o.alternate, f !== null && (f.return = null), o.return = null;
      }
    if (t.subtreeFlags & 13886)
      for (t = t.child; t !== null; )
        tm(t, e, n), t = t.sibling;
  }
  var en = null;
  function tm(e, t, n) {
    var a = e.alternate, i = e.flags;
    switch (e.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        if (i & 4 && (a = e.updateQueue, a = a !== null ? a.events : null, a !== null))
          for (var o = 0; o < a.length; o++) {
            var f = a[o];
            f.ref.impl = f.nextImpl;
          }
        St(t, e, n), xt(e), i & 4 && (dl(3, e, e.return), Ai(3, e), dl(5, e, e.return));
        break;
      case 1:
        St(t, e, n), xt(e), i & 512 && (we || a === null || ct(a, a.return)), i & 64 && lt && (e = e.updateQueue, e !== null && (t = e.callbacks, t !== null && (n = e.shared.hiddenCallbacks, e.shared.hiddenCallbacks = n === null ? t : n.concat(t))));
        break;
      case 26:
        if (o = en, St(t, e, n), xt(e), i & 512 && (we || a === null || ct(a, a.return)), i & 4)
          if (i = a !== null ? a.memoizedState : null, n = e.memoizedState, a === null)
            if (n === null)
              if (e.stateNode === null)
                if (lt)
                  e.stateNode = Lm(
                    e.type,
                    e.memoizedProps,
                    t.containerInfo,
                    e
                  );
                else {
                  e: {
                    t = e.type, n = e.memoizedProps, i = o.ownerDocument || o;
                    t: switch (t) {
                      case "title":
                        a = i.getElementsByTagName("title")[0], (!a || a[ii] || a[it] || a.namespaceURI === "http://www.w3.org/2000/svg" || a.hasAttribute("itemprop")) && (a = i.createElement(t), i.head.insertBefore(
                          a,
                          i.querySelector("head > title")
                        )), st(a, t, n), a[it] = e, tt(a), t = a;
                        break e;
                      case "link":
                        if (o = rv(
                          "link",
                          "href",
                          i
                        ).get(t + (n.href || ""))) {
                          for (f = 0; f < o.length; f++)
                            if (a = o[f], a.getAttribute("href") === (n.href == null || n.href === "" ? null : n.href) && a.getAttribute("rel") === (n.rel == null ? null : n.rel) && a.getAttribute("title") === (n.title == null ? null : n.title) && a.getAttribute("crossorigin") === (n.crossOrigin == null ? null : n.crossOrigin)) {
                              o.splice(f, 1);
                              break t;
                            }
                        }
                        a = i.createElement(t), st(a, t, n), i.head.appendChild(a);
                        break;
                      case "meta":
                        if (o = rv(
                          "meta",
                          "content",
                          i
                        ).get(t + (n.content || ""))) {
                          for (f = 0; f < o.length; f++)
                            if (a = o[f], a.getAttribute("content") === (n.content == null ? null : "" + n.content) && a.getAttribute("name") === (n.name == null ? null : n.name) && a.getAttribute("property") === (n.property == null ? null : n.property) && a.getAttribute("http-equiv") === (n.httpEquiv == null ? null : n.httpEquiv) && a.getAttribute("charset") === (n.charSet == null ? null : n.charSet)) {
                              o.splice(f, 1);
                              break t;
                            }
                        }
                        a = i.createElement(t), st(a, t, n), i.head.appendChild(a);
                        break;
                      default:
                        throw Error(r(468, t));
                    }
                    a[it] = e, tt(a), t = a;
                  }
                  e.stateNode = t;
                }
              else
                lt || Hs(o, e.type, e.stateNode);
            else
              e.stateNode = ov(
                o,
                n,
                e.memoizedProps
              );
          else
            i !== n ? (i === null ? (t = a.stateNode, t === null || we || t.parentNode.removeChild(t)) : i.count--, n === null ? lt || Hs(o, e.type, e.stateNode) : ov(o, n, e.memoizedProps)) : n === null && e.stateNode !== null && Gc(
              e,
              e.memoizedProps,
              a.memoizedProps
            );
        break;
      case 27:
        St(t, e, n), xt(e), i & 512 && (we || a === null || ct(a, a.return)), a !== null && i & 4 && Gc(
          e,
          e.memoizedProps,
          a.memoizedProps
        );
        break;
      case 5:
        if (o = hn, hn = !1, St(t, e, n), hn = o, xt(e), i & 512 && (we || a === null || ct(a, a.return)), e.flags & 32) {
          t = e.stateNode;
          try {
            ca(t, ""), Te = !0;
          } catch (M) {
            Ae(e, e.return, M);
          }
        }
        i & 4 && e.stateNode != null && (t = e.memoizedProps, Gc(
          e,
          t,
          a !== null ? a.memoizedProps : t
        )), i & 1024 && (Ic = !0);
        break;
      case 6:
        if (St(t, e, n), xt(e), i & 4) {
          if (e.stateNode === null)
            throw Error(r(162));
          t = e.memoizedProps, n = e.stateNode;
          try {
            n.nodeValue = t, Te = !0;
          } catch (M) {
            Ae(e, e.return, M);
          }
        }
        break;
      case 3:
        if (Te = !1, Oo = null, o = en, en = Ki(t.containerInfo), St(t, e, n), en = o, xt(e), i & 4 && a !== null && a.memoizedState.isDehydrated)
          try {
            Za(t.containerInfo);
          } catch (M) {
            Ae(e, e.return, M);
          }
        Ic && (Ic = !1, nm(e)), Te = !1;
        break;
      case 4:
        i = hn, hn = lt, a = Cd(), o = en, en = Ki(
          e.stateNode.containerInfo
        ), St(t, e, n), xt(e), en = o, Te && Ni && (so = !0), Te = a, hn = i;
        break;
      case 12:
        St(t, e, n), xt(e);
        break;
      case 31:
        St(t, e, n), xt(e), i & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, go(e, t)));
        break;
      case 13:
        St(t, e, n), xt(e), e.child.flags & 8192 && e.memoizedState !== null != (a !== null && a.memoizedState !== null) && (vo = wt()), i & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, go(e, t)));
        break;
      case 22:
        o = e.memoizedState !== null, f = a !== null && a.memoizedState !== null;
        var p = lt, S = we, O = hn;
        lt = p || o, hn = O || o, we = S || f, St(t, e, n), we = S, hn = O, lt = p, xt(e), i & 8192 && (t = e.stateNode, t._visibility = o ? t._visibility & -2 : t._visibility | 1, !o || a === null || f || lt || we || (t = f || we, n = lt, a = we, lt = o || lt, we = t, gl(e, 2), lt = n, we = a), !o && hn || kc(e, o)), i & 4 && (t = e.updateQueue, t !== null && (n = t.retryQueue, n !== null && (t.retryQueue = null, go(e, n))));
        break;
      case 19:
        St(t, e, n), xt(e), i & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, go(e, t)));
        break;
      case 30:
        i & 512 && (we || a === null || ct(a, a.return)), i = Cd(), o = Ni, f = (n & 335544064) === n, p = e.memoizedProps, Ni = f && Dn(
          p.default,
          p.update
        ) !== "none", St(t, e, n), xt(e), f && a !== null && Te && (e.flags |= 4), Ni = o, Te = i;
        break;
      case 21:
        break;
      case 7:
        i & 512 && (we || a === null || ct(a, a.return)), a && a.stateNode !== null && (a.stateNode._fragmentFiber = e);
      default:
        St(t, e, n), xt(e);
    }
  }
  function xt(e) {
    var t = e.flags;
    if (t & 2) {
      try {
        for (var n, a = e.return; a !== null; ) {
          if (Gp(a)) {
            n = a;
            break;
          }
          a = a.return;
        }
        a = null;
        for (var i = e.return; i !== null; ) {
          if (Lc(i)) {
            var o = i.stateNode;
            a === null ? a = [o] : a.push(o);
          }
          if (Vc(i)) break;
          i = i.return;
        }
        var f = a;
        if (n == null) throw Error(r(160));
        switch (n.tag) {
          case 27:
            var p = n.stateNode, S = qc(e);
            uo(
              e,
              S,
              p,
              f
            );
            break;
          case 5:
            var O = n.stateNode;
            n.flags & 32 && (ca(O, ""), n.flags &= -33);
            var M = qc(e);
            uo(
              e,
              M,
              O,
              f
            );
            break;
          case 3:
          case 4:
            var B = n.stateNode.containerInfo, R = qc(e);
            Kc(
              e,
              R,
              B,
              f
            );
            break;
          default:
            throw Error(r(161));
        }
      } catch (A) {
        Ae(e, e.return, A);
      }
      e.flags &= -3;
    }
    t & 4096 && (e.flags &= -4097);
  }
  function nm(e) {
    if (e.subtreeFlags & 1024)
      for (e = e.child; e !== null; ) {
        var t = e;
        nm(t), t.tag === 5 && t.flags & 1024 && (t = t.stateNode, Qa = !0, t.reset(), Qa = !1), e = e.sibling;
      }
  }
  function Oa(e, t) {
    if (t.subtreeFlags & 9270)
      for (t = t.child; t !== null; )
        lm(t, e), t = t.sibling;
    else Fp(t);
  }
  function lm(e, t) {
    var n = e.alternate;
    if (n === null) Yc(e, !1);
    else
      switch (e.tag) {
        case 3:
          if ($c = yn = !1, Yp(), Oa(t, e), !yn && !so) {
            if (e = mn, e !== null)
              for (var a = 0; a < e.length; a += 3) {
                n = e[a];
                var i = e[a + 1];
                Xm(n, e[a + 2]), n = n.ownerDocument.documentElement, n !== null && n.animate(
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
            )), $c = !0;
          }
          mn = null;
          break;
        case 5:
          Oa(t, e);
          break;
        case 4:
          a = yn, yn = !1, Oa(t, e), yn && (so = !0), yn = a;
          break;
        case 22:
          e.memoizedState === null && (n.memoizedState !== null ? Yc(e, !1) : Oa(t, e));
          break;
        case 30:
          a = yn, i = Yp(), yn = !1, Oa(t, e), yn && (e.flags |= 4);
          var o = e.memoizedProps, f = e.stateNode;
          t = wn(o, f), f = wn(n.memoizedProps, f);
          var p = Dn(o.default, o.update);
          p === "none" ? t = !1 : (o = n.memoizedState, n.memoizedState = null, n = e.child, Et = 0, t = Fc(
            e,
            n,
            t,
            f,
            p,
            o,
            !0
          ), Et !== (o === null ? 0 : o.length) && (e.flags |= 32)), (e.flags & 4) !== 0 && t ? (Ha(
            e,
            e.memoizedProps.onUpdate
          ), mn = i) : i !== null && (i.push.apply(i, mn), mn = i), yn = (e.flags & 32) !== 0 ? !0 : a;
          break;
        default:
          Oa(t, e);
      }
  }
  function Sn(e, t) {
    if (t.subtreeFlags & 8772)
      for (t = t.child; t !== null; )
        $p(e, t.alternate, t), t = t.sibling;
  }
  function gl(e, t) {
    for (e = e.child; e !== null; ) {
      var n = e, a = t;
      switch (n.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          dl(4, n, n.return), gl(
            n,
            a
          );
          break;
        case 1:
          ct(n, n.return);
          var i = n.stateNode;
          typeof i.componentWillUnmount == "function" && Lp(
            n,
            n.return,
            i
          ), gl(
            n,
            a
          );
          break;
        case 27:
          (a & 2) !== 0 && nv(
            n.stateNode,
            n.type,
            n.memoizedProps
          );
        case 5:
          ct(n, n.return), n.tag !== 5 && n.tag !== 27 || Mi(n), gl(
            n,
            a
          );
          break;
        case 6:
          Mi(n);
          break;
        case 26:
          ct(n, n.return), i = n.stateNode, n.memoizedState !== null || i === null || we || i.parentNode.removeChild(i), gl(
            n,
            a
          );
          break;
        case 22:
          n.memoizedState === null && gl(
            n,
            a
          );
          break;
        case 30:
          ct(n, n.return), gl(
            n,
            a
          );
          break;
        case 7:
          ct(n, n.return);
        default:
          gl(
            n,
            a
          );
      }
      e = e.sibling;
    }
  }
  function tn(e, t, n) {
    for (n = (t.subtreeFlags & 8772) !== 0 ? n : n & -2, t = t.child; t !== null; ) {
      var a = t.alternate, i = e, o = t, f = o.flags, p = (n & 1) !== 0;
      switch (o.tag) {
        case 0:
        case 11:
        case 15:
          tn(
            i,
            o,
            n
          ), Ai(4, o);
          break;
        case 1:
          if (tn(
            i,
            o,
            n
          ), a = o, i = a.stateNode, typeof i.componentDidMount == "function")
            try {
              i.componentDidMount();
            } catch (M) {
              Ae(a, a.return, M);
            }
          if (a = o, i = a.updateQueue, i !== null) {
            var S = a.stateNode;
            try {
              var O = i.shared.hiddenCallbacks;
              if (O !== null)
                for (i.shared.hiddenCallbacks = null, i = 0; i < O.length; i++)
                  zg(O[i], S);
            } catch (M) {
              Ae(a, a.return, M);
            }
          }
          p && f & 64 && Vp(o), pn(o, o.return);
          break;
        case 27:
          (n & 2) !== 0 && qp(o);
        case 5:
          o.tag !== 5 && o.tag !== 27 || Bp(o), tn(
            i,
            o,
            n
          ), p && a === null && f & 4 && Bc(o), pn(o, o.return);
          break;
        case 6:
          Bp(o);
          break;
        case 26:
          S = o.stateNode, o.memoizedState !== null || S === null || lt || Hs(
            Ki(S.ownerDocument),
            o.type,
            S
          ), tn(
            i,
            o,
            n
          ), p && a === null && f & 4 && Bc(o), pn(o, o.return);
          break;
        case 12:
          tn(
            i,
            o,
            n
          );
          break;
        case 31:
          tn(
            i,
            o,
            n
          ), p && f & 4 && Wp(i, o);
          break;
        case 13:
          tn(
            i,
            o,
            n
          ), p && f & 4 && em(i, o);
          break;
        case 22:
          o.memoizedState === null && tn(
            i,
            o,
            n
          ), pn(o, o.return);
          break;
        case 30:
          tn(
            i,
            o,
            n
          ), pn(o, o.return);
          break;
        case 7:
          pn(o, o.return);
        default:
          tn(
            i,
            o,
            n
          );
      }
      t = t.sibling;
    }
  }
  function Pc(e, t) {
    var n = null;
    e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), e = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (e = t.memoizedState.cachePool.pool), e !== n && (e != null && e.refCount++, n != null && yi(n));
  }
  function Wc(e, t) {
    e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== e && (t.refCount++, e != null && yi(e));
  }
  function It(e, t, n, a) {
    var i = (n & 335544064) === n;
    if (t.subtreeFlags & (i ? 10262 : 10256))
      for (t = t.child; t !== null; )
        am(
          e,
          t,
          n,
          a
        ), t = t.sibling;
    else i && Zp(t);
  }
  function am(e, t, n, a) {
    var i = (n & 335544064) === n;
    i && t.alternate === null && t.return !== null && t.return.alternate !== null && co(t);
    var o = t.flags;
    switch (t.tag) {
      case 0:
      case 11:
      case 15:
        It(
          e,
          t,
          n,
          a
        ), o & 2048 && Ai(9, t);
        break;
      case 1:
        It(
          e,
          t,
          n,
          a
        );
        break;
      case 3:
        It(
          e,
          t,
          n,
          a
        ), i && $c && (e = e.containerInfo, e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, e.style.viewTransitionName === "root" && (e.style.viewTransitionName = ""), e = e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "none" && (e.style.viewTransitionName = "")), o & 2048 && (o = null, t.alternate !== null && (o = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== o && (t.refCount++, o != null && yi(o)));
        break;
      case 12:
        if (o & 2048) {
          It(
            e,
            t,
            n,
            a
          ), o = t.stateNode;
          try {
            var f = t.memoizedProps, p = f.id, S = f.onPostCommit;
            typeof S == "function" && S(
              p,
              t.alternate === null ? "mount" : "update",
              o.passiveEffectDuration,
              -0
            );
          } catch (O) {
            Ae(t, t.return, O);
          }
        } else
          It(
            e,
            t,
            n,
            a
          );
        break;
      case 31:
        It(
          e,
          t,
          n,
          a
        );
        break;
      case 13:
        It(
          e,
          t,
          n,
          a
        );
        break;
      case 23:
        break;
      case 22:
        f = t.stateNode, p = t.alternate, t.memoizedState !== null ? (i && p !== null && p.memoizedState === null && co(p), f._visibility & 2 ? It(
          e,
          t,
          n,
          a
        ) : ji(
          e,
          t
        )) : (i && p !== null && p.memoizedState !== null && co(t), f._visibility & 2 ? It(
          e,
          t,
          n,
          a
        ) : (f._visibility |= 2, wa(
          e,
          t,
          n,
          a,
          (t.subtreeFlags & 10256) !== 0 || !1
        ))), o & 2048 && Pc(p, t);
        break;
      case 24:
        It(
          e,
          t,
          n,
          a
        ), o & 2048 && Wc(t.alternate, t);
        break;
      case 30:
        i && (o = t.alternate, o !== null && (vn(o.child, !0), vn(t.child, !0))), It(
          e,
          t,
          n,
          a
        );
        break;
      default:
        It(
          e,
          t,
          n,
          a
        );
    }
  }
  function wa(e, t, n, a, i) {
    for (i = i && ((t.subtreeFlags & 10256) !== 0 || !1), t = t.child; t !== null; ) {
      var o = e, f = t, p = n, S = a, O = f.flags;
      switch (f.tag) {
        case 0:
        case 11:
        case 15:
          wa(
            o,
            f,
            p,
            S,
            i
          ), Ai(8, f);
          break;
        case 23:
          break;
        case 22:
          var M = f.stateNode;
          f.memoizedState !== null ? M._visibility & 2 ? wa(
            o,
            f,
            p,
            S,
            i
          ) : ji(
            o,
            f
          ) : (M._visibility |= 2, wa(
            o,
            f,
            p,
            S,
            i
          )), i && O & 2048 && Pc(
            f.alternate,
            f
          );
          break;
        case 24:
          wa(
            o,
            f,
            p,
            S,
            i
          ), i && O & 2048 && Wc(f.alternate, f);
          break;
        default:
          wa(
            o,
            f,
            p,
            S,
            i
          );
      }
      t = t.sibling;
    }
  }
  function ji(e, t) {
    if (t.subtreeFlags & 10256)
      for (t = t.child; t !== null; ) {
        var n = e, a = t, i = a.flags;
        switch (a.tag) {
          case 22:
            ji(n, a), i & 2048 && Pc(
              a.alternate,
              a
            );
            break;
          case 24:
            ji(n, a), i & 2048 && Wc(a.alternate, a);
            break;
          default:
            ji(n, a);
        }
        t = t.sibling;
      }
  }
  var Il = 8192;
  function $l(e, t, n) {
    if (e.subtreeFlags & Il)
      for (e = e.child; e !== null; )
        im(
          e,
          t,
          n
        ), e = e.sibling;
  }
  function im(e, t, n) {
    switch (e.tag) {
      case 26:
        $l(
          e,
          t,
          n
        ), e.flags & Il && (e.memoizedState !== null ? q1(
          n,
          en,
          e.memoizedState,
          e.memoizedProps
        ) : (e = e.stateNode, (t & 335544128) === t && dv(n, e)));
        break;
      case 5:
        $l(
          e,
          t,
          n
        ), e.flags & Il && (e = e.stateNode, (t & 335544128) === t && dv(n, e));
        break;
      case 3:
      case 4:
        var a = en;
        en = Ki(e.stateNode.containerInfo), $l(
          e,
          t,
          n
        ), en = a;
        break;
      case 22:
        e.memoizedState === null && (a = e.alternate, a !== null && a.memoizedState !== null ? (a = Il, Il = 16777216, $l(
          e,
          t,
          n
        ), Il = a) : $l(
          e,
          t,
          n
        ));
        break;
      case 30:
        if ((e.flags & Il) !== 0 && (a = e.memoizedProps.name, a != null && a !== "auto")) {
          var i = e.stateNode;
          i.paired = null, Ht === null && (Ht = /* @__PURE__ */ new Map()), Ht.set(a, i);
        }
        $l(
          e,
          t,
          n
        );
        break;
      default:
        $l(
          e,
          t,
          n
        );
    }
  }
  function um(e) {
    var t = e.alternate;
    if (t !== null && (e = t.child, e !== null)) {
      t.child = null;
      do
        t = e.sibling, e.sibling = null, e = t;
      while (e !== null);
    }
  }
  function Hi(e) {
    var t = e.deletions;
    if ((e.flags & 16) !== 0) {
      if (t !== null)
        for (var n = 0; n < t.length; n++) {
          var a = t[n];
          at = a, rm(
            a,
            e
          );
        }
      um(e);
    }
    if (e.subtreeFlags & 10256)
      for (e = e.child; e !== null; )
        om(e), e = e.sibling;
  }
  function om(e) {
    switch (e.tag) {
      case 0:
      case 11:
      case 15:
        Hi(e), e.flags & 2048 && dl(9, e, e.return);
        break;
      case 3:
        Hi(e);
        break;
      case 12:
        Hi(e);
        break;
      case 22:
        var t = e.stateNode;
        e.memoizedState !== null && t._visibility & 2 && (e.return === null || e.return.tag !== 13) ? (t._visibility &= -3, po(e)) : Hi(e);
        break;
      default:
        Hi(e);
    }
  }
  function po(e) {
    var t = e.deletions;
    if ((e.flags & 16) !== 0) {
      if (t !== null)
        for (var n = 0; n < t.length; n++) {
          var a = t[n];
          at = a, rm(
            a,
            e
          );
        }
      um(e);
    }
    for (e = e.child; e !== null; ) {
      switch (t = e, t.tag) {
        case 0:
        case 11:
        case 15:
          dl(8, t, t.return), po(t);
          break;
        case 22:
          n = t.stateNode, n._visibility & 2 && (n._visibility &= -3, po(t));
          break;
        default:
          po(t);
      }
      e = e.sibling;
    }
  }
  function rm(e, t) {
    for (; at !== null; ) {
      var n = at;
      switch (n.tag) {
        case 0:
        case 11:
        case 15:
          dl(8, n, t);
          break;
        case 23:
        case 22:
          if (n.memoizedState !== null && n.memoizedState.cachePool !== null) {
            var a = n.memoizedState.cachePool.pool;
            a != null && a.refCount++;
          }
          break;
        case 24:
          yi(n.memoizedState.cache);
      }
      if (a = n.child, a !== null) a.return = n, at = a;
      else
        e: for (n = e; at !== null; ) {
          a = at;
          var i = a.sibling, o = a.return;
          if (Jp(a), a === n) {
            at = null;
            break e;
          }
          if (i !== null) {
            i.return = o, at = i;
            break e;
          }
          at = o;
        }
    }
  }
  var US = {
    getCacheForType: function(e) {
      var t = ut(Qe), n = t.data.get(e);
      return n === void 0 && (n = e(), t.data.set(e, n)), n;
    },
    cacheSignal: function() {
      return ut(Qe).controller.signal;
    }
  }, VS = typeof WeakMap == "function" ? WeakMap : Map, Oe = 0, He = null, he = null, xe = 0, De = 0, Ut = null, pl = !1, Da = !1, es = !1, Bn = 0, Ke = 0, ml = 0, kl = 0, mo = 0, Vt = 0, Aa = 0, Ui = null, Rt = null, ts = !1, vo = 0, cm = 0, ho = 1 / 0, yo = null, vl = null, Be = 0, nn = null, Jl = null, xn = 0, ns = 0, ls = null, sm = null, Ma = null, Na = null, ja = null, Vi = 0, So = null;
  function Lt() {
    return (Oe & 2) !== 0 && xe !== 0 ? xe & -xe : ee.T !== null ? gs() : gd();
  }
  function fm() {
    if (Vt === 0)
      if ((xe & 536870912) === 0 || ve) {
        var e = du;
        du <<= 1, (du & 3932160) === 0 && (du = 262144), Vt = e;
      } else Vt = 536870912;
    return e = ot.current, e !== null && (e.flags |= 32), Vt;
  }
  function Ha(e, t) {
    if (t != null) {
      var n = e.stateNode, a = n.ref;
      a === null && (a = n.ref = Qm(
        wn(e.memoizedProps, n)
      )), Na === null && (Na = []), Na.push(t.bind(null, a));
    }
  }
  function Tt(e, t, n) {
    (e === He && (De === 2 || De === 9) || e.cancelPendingCommit !== null) && (Ua(e, 0), hl(
      e,
      xe,
      Vt,
      !1
    )), ai(e, n), ((Oe & 2) === 0 || e !== He) && (e === He && ((Oe & 2) === 0 && (kl |= n), Ke === 4 && hl(
      e,
      xe,
      Vt,
      !1
    )), bn(e));
  }
  function dm(e, t, n) {
    if ((Oe & 6) !== 0) throw Error(r(327));
    var a = !n && (t & 127) === 0 && (t & e.expiredLanes) === 0 || li(e, t), i = a ? GS(e, t) : is(e, t, !0), o = a;
    do {
      if (i === 0) {
        Da && !a && hl(e, t, 0, !1);
        break;
      } else {
        if (n = e.current.alternate, o && !LS(n)) {
          i = is(e, t, !1), o = !1;
          continue;
        }
        if (i === 2) {
          if (o = t, e.errorRecoveryDisabledLanes & o)
            var f = 0;
          else
            f = e.pendingLanes & -536870913, f = f !== 0 ? f : f & 536870912 ? 536870912 : 0;
          if (f !== 0) {
            t = f;
            e: {
              var p = e;
              i = Ui;
              var S = p.current.memoizedState.isDehydrated;
              if (S && (Ua(p, f).flags |= 256), f = is(
                p,
                f,
                !1
              ), f !== 2 && f !== 6) {
                if (es && !S) {
                  p.errorRecoveryDisabledLanes |= o, kl |= o, i = 4;
                  break e;
                }
                o = Rt, Rt = i, o !== null && (Rt === null ? Rt = o : Rt.push.apply(
                  Rt,
                  o
                ));
              }
              i = f;
            }
            if (o = !1, i !== 2) continue;
          }
        }
        if (i === 1) {
          Ua(e, 0), hl(e, t, 0, !0);
          break;
        }
        e: {
          switch (a = e, o = i, o) {
            case 0:
            case 1:
              throw Error(r(345));
            case 4:
              if ((t & 4194048) !== t && (t & 62914560) !== t)
                break;
            case 6:
              hl(
                a,
                t,
                Vt,
                !pl
              );
              break e;
            case 2:
              Rt = null;
              break;
            case 3:
            case 5:
              break;
            default:
              throw Error(r(329));
          }
          if ((t & 62914560) === t && (i = vo + 300 - wt(), 10 < i)) {
            if (hl(
              a,
              t,
              Vt,
              !pl
            ), pu(a, 0, !0) !== 0) break e;
            xn = t, a.timeoutHandle = Es(
              gm.bind(
                null,
                a,
                n,
                Rt,
                yo,
                ts,
                t,
                Vt,
                kl,
                Aa,
                pl,
                o,
                "Throttled",
                -0,
                0
              ),
              i
            );
            break e;
          }
          gm(
            a,
            n,
            Rt,
            yo,
            ts,
            t,
            Vt,
            kl,
            Aa,
            pl,
            o,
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
  function gm(e, t, n, a, i, o, f, p, S, O, M, B, R, A) {
    e.timeoutHandle = -1;
    var I = t.subtreeFlags, P = (o & 335544064) === o;
    if (B = null, (P || I & 8192 || (I & 16785408) === 16785408) && (B = {
      stylesheets: null,
      count: 0,
      imgCount: 0,
      imgBytes: 0,
      suspenseyImages: [],
      waitingForImages: !0,
      waitingForViewTransition: !1,
      unsuspend: fn
    }, Ht = null, im(
      t,
      o,
      B
    ), P && (I = B, P = e.containerInfo, P = (P.nodeType === 9 ? P : P.ownerDocument).__reactViewTransition, P != null && (I.count++, I.waitingForViewTransition = !0, I = Qi.bind(I), P.finished.then(I, I))), I = (o & 62914560) === o ? vo - wt() : (o & 4194048) === o ? cm - wt() : 0, I = K1(
      B,
      I
    ), I !== null)) {
      xn = o, e.cancelPendingCommit = I(
        bm.bind(
          null,
          e,
          t,
          o,
          n,
          a,
          i,
          f,
          p,
          S,
          O,
          M,
          B,
          null,
          R,
          A
        )
      ), hl(e, o, f, !O);
      return;
    }
    bm(
      e,
      t,
      o,
      n,
      a,
      i,
      f,
      p,
      S,
      O,
      M,
      B
    );
  }
  function LS(e) {
    for (var t = e; ; ) {
      var n = t.tag;
      if ((n === 0 || n === 11 || n === 15) && t.flags & 16384 && (n = t.updateQueue, n !== null && (n = n.stores, n !== null)))
        for (var a = 0; a < n.length; a++) {
          var i = n[a], o = i.getSnapshot;
          i = i.value;
          try {
            if (!Nt(o(), i)) return !1;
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
  function hl(e, t, n, a) {
    t = rd(e, t), t &= ~mo, t &= ~kl, e.suspendedLanes |= t, e.pingedLanes &= ~t, a && (e.warmLanes |= t), a = e.expirationTimes;
    for (var i = t; 0 < i; ) {
      var o = 31 - At(i), f = 1 << o;
      a[o] = -1, i &= ~f;
    }
    n !== 0 && sd(e, n, t);
  }
  function xo() {
    return (Oe & 6) === 0 ? (Li(0), !1) : !0;
  }
  function as() {
    if (he !== null) {
      if (De === 0)
        var e = he.return;
      else
        e = he, Nn = Ll = null, dc(e), Ca = null, bi = 0, e = he;
      for (; e !== null; )
        Up(e.alternate, e), e = e.return;
      he = null;
    }
  }
  function Ua(e, t) {
    var n = e.timeoutHandle;
    return n !== -1 && (e.timeoutHandle = -1, r1(n)), n = e.cancelPendingCommit, n !== null && (e.cancelPendingCommit = null, n()), xn = 0, as(), He = e, he = n = An(e.current, null), xe = t, De = 0, Ut = null, pl = !1, Da = li(e, t), es = !1, Aa = Vt = mo = kl = ml = Ke = 0, Rt = Ui = null, ts = !1, Bn = rd(e, t), Tu(), n;
  }
  function pm(e, t) {
    ge = null, ee.H = Pu, t === ba || t === Lu ? (t = bg(), De = 3) : t === Wr ? (t = bg(), De = 4) : De = t === Tc ? 8 : t !== null && typeof t == "object" && typeof t.then == "function" ? 6 : 1, Ut = t, he === null && (Ke = 1, Wu(
      e,
      Xt(t, e.current)
    ));
  }
  function mm() {
    var e = ot.current;
    return e === null ? !0 : (xe & 4194048) === xe ? gt === null : (xe & 62914560) === xe || (xe & 536870912) !== 0 ? e === gt : !1;
  }
  function vm() {
    var e = ee.H;
    return ee.H = Pu, e === null ? Pu : e;
  }
  function hm() {
    var e = ee.A;
    return ee.A = US, e;
  }
  function bo() {
    Ke = 4, pl || (xe & 4194048) !== xe && ot.current !== null || (Da = !0), (ml & 134217727) === 0 && (kl & 134217727) === 0 || He === null || hl(
      He,
      xe,
      Vt,
      !1
    );
  }
  function is(e, t, n) {
    var a = Oe;
    Oe |= 2;
    var i = vm(), o = hm();
    (He !== e || xe !== t) && (yo = null, Ua(e, t)), t = !1;
    var f = Ke;
    e: do
      try {
        if (De !== 0 && he !== null) {
          var p = he, S = Ut;
          switch (De) {
            case 8:
              as(), f = 6;
              break e;
            case 3:
            case 2:
            case 9:
            case 6:
              ot.current === null && (t = !0);
              var O = De;
              if (De = 0, Ut = null, Va(e, p, S, O), n && Da) {
                f = 0;
                break e;
              }
              break;
            default:
              O = De, De = 0, Ut = null, Va(e, p, S, O);
          }
        }
        BS(), f = Ke;
        break;
      } catch (M) {
        pm(e, M);
      }
    while (!0);
    return t && e.shellSuspendCounter++, Nn = Ll = null, Oe = a, ee.H = i, ee.A = o, he === null && (He = null, xe = 0, Tu()), f;
  }
  function BS() {
    for (; he !== null; ) ym(he);
  }
  function GS(e, t) {
    var n = Oe;
    Oe |= 2;
    var a = vm(), i = hm();
    He !== e || xe !== t ? (yo = null, ho = wt() + 500, Ua(e, t)) : Da = li(
      e,
      t
    );
    e: do
      try {
        if (De !== 0 && he !== null) {
          t = he;
          var o = Ut;
          t: switch (De) {
            case 1:
              De = 0, Ut = null, Va(e, t, o, 1);
              break;
            case 2:
            case 9:
              if (Sg(o)) {
                De = 0, Ut = null, Sm(t);
                break;
              }
              t = function() {
                De !== 2 && De !== 9 || He !== e || (De = 7), bn(e);
              }, o.then(t, t);
              break e;
            case 3:
              De = 7;
              break e;
            case 4:
              De = 5;
              break e;
            case 7:
              Sg(o) ? (De = 0, Ut = null, Sm(t)) : (De = 0, Ut = null, Va(e, t, o, 7));
              break;
            case 5:
              var f = null;
              switch (he.tag) {
                case 26:
                  f = he.memoizedState;
                case 5:
                case 27:
                  var p = he;
                  if (f ? sv(f) : p.stateNode.complete) {
                    De = 0, Ut = null;
                    var S = p.sibling;
                    if (S !== null) he = S;
                    else {
                      var O = p.return;
                      O !== null ? (he = O, Co(O)) : he = null;
                    }
                    break t;
                  }
              }
              De = 0, Ut = null, Va(e, t, o, 5);
              break;
            case 6:
              De = 0, Ut = null, Va(e, t, o, 6);
              break;
            case 8:
              as(), Ke = 6;
              break e;
            default:
              throw Error(r(462));
          }
        }
        qS();
        break;
      } catch (M) {
        pm(e, M);
      }
    while (!0);
    return Nn = Ll = null, ee.H = a, ee.A = i, Oe = n, he !== null ? 0 : (He = null, xe = 0, Tu(), Ke);
  }
  function qS() {
    for (; he !== null && !a0(); )
      ym(he);
  }
  function ym(e) {
    var t = jp(e.alternate, e, Bn);
    e.memoizedProps = e.pendingProps, t === null ? Co(e) : he = t;
  }
  function Sm(e) {
    var t = e, n = t.alternate;
    switch (t.tag) {
      case 15:
      case 0:
        t = Tp(
          n,
          t,
          t.pendingProps,
          t.type,
          void 0,
          xe
        );
        break;
      case 11:
        t = Tp(
          n,
          t,
          t.pendingProps,
          t.type.render,
          t.ref,
          xe
        );
        break;
      case 5:
        dc(t);
        var a = t;
        a === nt && (ve ? (Nu(a), a.tag === 5 && a.stateNode != null && (Ue = a.stateNode)) : (Nu(a), ve = !0));
      default:
        Up(n, t), t = he = rg(t, Bn), t = jp(n, t, Bn);
    }
    e.memoizedProps = e.pendingProps, t === null ? Co(e) : he = t;
  }
  function Va(e, t, n, a) {
    Nn = Ll = null, dc(t), Ca = null, bi = 0;
    var i = t.return;
    try {
      if (OS(
        e,
        i,
        t,
        n,
        xe
      )) {
        Ke = 1, Wu(
          e,
          Xt(n, e.current)
        ), he = null;
        return;
      }
    } catch (o) {
      if (i !== null) throw he = i, o;
      Ke = 1, Wu(
        e,
        Xt(n, e.current)
      ), he = null;
      return;
    }
    t.flags & 32768 ? (ve || a === 1 ? e = !0 : Da || (xe & 536870912) !== 0 ? e = !1 : (pl = e = !0, (a === 2 || a === 9 || a === 3 || a === 6) && (a = ot.current, a !== null && a.tag === 13 && (a.flags |= 16384))), xm(t, e)) : Co(t);
  }
  function Co(e) {
    var t = e;
    do {
      if ((t.flags & 32768) !== 0) {
        xm(
          t,
          pl
        );
        return;
      }
      e = t.return;
      var n = MS(
        t.alternate,
        t,
        Bn
      );
      if (n !== null) {
        he = n;
        return;
      }
      if (t = t.sibling, t !== null) {
        he = t;
        return;
      }
      he = t = e;
    } while (t !== null);
    Ke === 0 && (Ke = 5);
  }
  function xm(e, t) {
    do {
      var n = NS(e.alternate, e);
      if (n !== null) {
        n.flags &= 32767, he = n;
        return;
      }
      if (n = e.return, n !== null && (n.flags |= 32768, n.subtreeFlags = 0, n.deletions = null), !t && (e = e.sibling, e !== null)) {
        he = e;
        return;
      }
      he = e = n;
    } while (e !== null);
    Ke = 6, he = null;
  }
  function bm(e, t, n, a, i, o, f, p, S, O, M, B) {
    e.cancelPendingCommit = null;
    do
      _o();
    while (Be !== 0);
    if ((Oe & 6) !== 0) throw Error(r(327));
    if (t !== null) {
      if (t === e.current) throw Error(r(177));
      e === He && (he = He = null, xe = 0), Jl = t, nn = e, xn = n, ls = i, sm = a, KS(
        e,
        t,
        n,
        f,
        p,
        S,
        B
      );
    }
  }
  function KS(e, t, n, a, i, o, f) {
    var p = t.lanes | t.childLanes;
    if (ns = p, p |= Gr, p0(
      e,
      n,
      p,
      a,
      i,
      o
    ), Na = null, (n & 335544064) === n ? (ja = vS(e), a = 10262) : (ja = null, a = 10256), (t.subtreeFlags & a) !== 0 || (t.flags & a) !== 0 ? (e.callbackNode = null, e.callbackPriority = 0, IS(su, function() {
      return cs(), null;
    })) : (e.callbackNode = null, e.callbackPriority = 0), oo = !1, a = (t.flags & 13878) !== 0, (t.subtreeFlags & 13878) !== 0 || a) {
      a = ee.T, ee.T = null, i = ue.p, ue.p = 2, o = Oe, Oe |= 4;
      try {
        jS(e, t, n);
      } finally {
        Oe = o, ue.p = i, ee.T = a;
      }
    }
    Be = 1, oo ? Ma = p1(
      f,
      e.containerInfo,
      ja,
      us,
      os,
      XS,
      rs,
      cs,
      YS
    ) : (us(), os(), rs());
  }
  function YS(e) {
    if (Be !== 0) {
      var t = nn.onRecoverableError;
      t(e, { componentStack: null });
    }
  }
  function XS() {
    Be === 3 && (Be = 0, lm(Jl, nn), Be = 4);
  }
  function us() {
    if (Be === 1) {
      Be = 0;
      var e = nn, t = Jl, n = xn, a = (t.flags & 13878) !== 0;
      if ((t.subtreeFlags & 13878) !== 0 || a) {
        a = ee.T, ee.T = null;
        var i = ue.p;
        ue.p = 2;
        var o = Oe;
        Oe |= 4;
        try {
          Ni = so = !1, tm(t, e, n), n = bs;
          var f = Pd(e.containerInfo), p = n.focusedElem, S = n.selectionRange;
          if (f !== p && p && p.ownerDocument && Jd(
            p.ownerDocument.documentElement,
            p
          )) {
            if (S !== null && Hr(p)) {
              var O = S.start, M = S.end;
              if (M === void 0 && (M = O), "selectionStart" in p)
                p.selectionStart = O, p.selectionEnd = Math.min(
                  M,
                  p.value.length
                );
              else {
                var B = p.ownerDocument || document, R = B && B.defaultView || window;
                if (R.getSelection) {
                  var A = R.getSelection(), I = p.textContent.length, P = Math.min(S.start, I), pe = S.end === void 0 ? P : Math.min(S.end, I);
                  !A.extend && P > pe && (f = pe, pe = P, P = f);
                  var T = kd(
                    p,
                    P
                  ), _ = kd(
                    p,
                    pe
                  );
                  if (T && _ && (A.rangeCount !== 1 || A.anchorNode !== T.node || A.anchorOffset !== T.offset || A.focusNode !== _.node || A.focusOffset !== _.offset)) {
                    var D = B.createRange();
                    D.setStart(T.node, T.offset), A.removeAllRanges(), P > pe ? (A.addRange(D), A.extend(_.node, _.offset)) : (D.setEnd(_.node, _.offset), A.addRange(D));
                  }
                }
              }
            }
            for (B = [], A = p; A = A.parentNode; )
              A.nodeType === 1 && B.push({
                element: A,
                left: A.scrollLeft,
                top: A.scrollTop
              });
            for (typeof p.focus == "function" && p.focus(), p = 0; p < B.length; p++) {
              var L = B[p];
              L.element.scrollLeft = L.left, L.element.scrollTop = L.top;
            }
          }
          Qa = !!xs, bs = xs = null;
        } finally {
          Oe = o, ue.p = i, ee.T = a;
        }
      }
      e.current = t, Be = 2;
    }
  }
  function os() {
    if (Be === 2) {
      Be = 0;
      var e = nn, t = Jl, n = (t.flags & 8772) !== 0;
      if ((t.subtreeFlags & 8772) !== 0 || n) {
        n = ee.T, ee.T = null;
        var a = ue.p;
        ue.p = 2;
        var i = Oe;
        Oe |= 4;
        try {
          $p(e, t.alternate, t);
        } finally {
          Oe = i, ue.p = a, ee.T = n;
        }
      }
      Be = 3;
    }
  }
  function rs() {
    if (Be === 4 || Be === 3) {
      Be = 0;
      var e = Ma;
      Ma = null, i0();
      var t = nn, n = Jl, a = xn, i = sm, o = (a & 335544064) === a ? 10262 : 10256;
      if ((n.subtreeFlags & o) !== 0 || (n.flags & o) !== 0 ? Be = 5 : (Be = 0, Jl = nn = null, Cm(t, t.pendingLanes)), o = t.pendingLanes, o === 0 && (vl = null), hr(a), n = n.stateNode, Dt && typeof Dt.onCommitFiberRoot == "function")
        try {
          Dt.onCommitFiberRoot(
            ni,
            n,
            void 0,
            (n.current.flags & 128) === 128
          );
        } catch {
        }
      if (i !== null) {
        n = ee.T, o = ue.p, ue.p = 2, ee.T = null;
        try {
          for (var f = t.onRecoverableError, p = 0; p < i.length; p++) {
            var S = i[p];
            f(S.value, {
              componentStack: S.stack
            });
          }
        } finally {
          ee.T = n, ue.p = o;
        }
      }
      if (i = Na, f = ja, ja = null, i !== null && (Na = null, f === null && (f = []), e !== null))
        for (S = 0; S < i.length; S++)
          n = (0, i[S])(
            f
          ), n !== void 0 && e.finished.finally(n);
      (xn & 3) !== 0 && _o(), bn(t), o = t.pendingLanes, (a & 261930) !== 0 && (o & 42) !== 0 ? t === So ? Vi++ : (Vi = 0, So = t) : (Vi = 0, So = null), Li(0);
    }
  }
  function Cm(e, t) {
    (e.pooledCacheLanes &= t) === 0 && (t = e.pooledCache, t != null && (e.pooledCache = null, yi(t)));
  }
  function _o() {
    return Ma !== null && (Ma.skipTransition(), Ma = null), us(), os(), rs(), cs();
  }
  function cs() {
    if (Be !== 5) return !1;
    var e = nn, t = ns;
    ns = 0;
    var n = hr(xn), a = ee.T, i = ue.p;
    try {
      ue.p = 32 > n ? 32 : n, ee.T = null, n = ls, ls = null;
      var o = nn, f = xn;
      if (Be = 0, Jl = nn = null, xn = 0, (Oe & 6) !== 0) throw Error(r(331));
      var p = Oe;
      if (Oe |= 4, om(o.current), am(
        o,
        o.current,
        f,
        n
      ), Oe = p, Li(0, !1), Dt && typeof Dt.onPostCommitFiberRoot == "function")
        try {
          Dt.onPostCommitFiberRoot(ni, o);
        } catch {
        }
      return !0;
    } finally {
      ue.p = i, ee.T = a, Cm(e, t);
    }
  }
  function _m(e, t, n) {
    t = Xt(n, t), t = Rc(e.stateNode, t, 2), e = rl(e, t, 2), e !== null && (ai(e, 2), bn(e));
  }
  function Ae(e, t, n) {
    if (e.tag === 3)
      _m(e, e, n);
    else
      for (; t !== null; ) {
        if (t.tag === 3) {
          _m(
            t,
            e,
            n
          );
          break;
        } else if (t.tag === 1) {
          var a = t.stateNode;
          if (typeof t.type.getDerivedStateFromError == "function" || typeof a.componentDidCatch == "function" && (vl === null || !vl.has(a))) {
            e = Xt(n, e), n = Sp(2), a = rl(t, n, 2), a !== null && (xp(
              n,
              a,
              t,
              e
            ), ai(a, 2), bn(a));
            break;
          }
        }
        t = t.return;
      }
  }
  function ss(e, t, n) {
    var a = e.pingCache;
    if (a === null) {
      a = e.pingCache = new VS();
      var i = /* @__PURE__ */ new Set();
      a.set(t, i);
    } else
      i = a.get(t), i === void 0 && (i = /* @__PURE__ */ new Set(), a.set(t, i));
    i.has(n) || (es = !0, i.add(n), e = QS.bind(null, e, t, n), t.then(e, e));
  }
  function QS(e, t, n) {
    var a = e.pingCache;
    a !== null && a.delete(t), e.pingedLanes |= e.suspendedLanes & n, e.warmLanes &= ~n, He === e && (xe & n) === n && ((Ke === 4 || Ke === 3 && (xe & 62914560) === xe && 300 > wt() - vo) && (Oe & 2) === 0 ? Ua(e, 0) : mo |= n, Aa === xe && (Aa = 0)), bn(e);
  }
  function Em(e, t) {
    t === 0 && (t = cd()), e = Hl(e, t), e !== null && (ai(e, t), bn(e));
  }
  function ZS(e) {
    var t = e.memoizedState, n = 0;
    t !== null && (n = t.retryLane), Em(e, n);
  }
  function FS(e, t) {
    var n = 0;
    switch (e.tag) {
      case 31:
      case 13:
        var a = e.stateNode, i = e.memoizedState;
        i !== null && (n = i.retryLane);
        break;
      case 19:
        a = e.stateNode;
        break;
      case 22:
        a = e.stateNode._retryCache;
        break;
      default:
        throw Error(r(314));
    }
    a !== null && a.delete(t), Em(e, n);
  }
  function IS(e, t) {
    return gr(e, t);
  }
  var La = null, Ba = null, fs = !1, Eo = !1, ds = !1, yl = 0;
  function bn(e) {
    e !== Ba && e.next === null && (Ba === null ? La = Ba = e : Ba = Ba.next = e), Eo = !0, fs || (fs = !0, kS());
  }
  function Li(e, t) {
    if (!ds && Eo) {
      ds = !0;
      do
        for (var n = !1, a = La; a !== null; ) {
          if (e !== 0) {
            var i = a.pendingLanes;
            if (i === 0) var o = 0;
            else {
              var f = a.suspendedLanes, p = a.pingedLanes;
              o = (1 << 31 - At(42 | e) + 1) - 1, o &= i & ~(f & ~p), o = o & 201326741 ? o & 201326741 | 1 : o ? o | 2 : 0;
            }
            o !== 0 && (n = !0, Om(a, o));
          } else
            o = xe, o = pu(
              a,
              a === He ? o : 0,
              a.cancelPendingCommit !== null || a.timeoutHandle !== -1
            ), (o & 3) === 0 || li(a, o) || (n = !0, Om(a, o));
          a = a.next;
        }
      while (n);
      ds = !1;
    }
  }
  function $S() {
    zm();
  }
  function zm() {
    Eo = fs = !1;
    var e = 0;
    yl !== 0 && o1() && (e = yl);
    for (var t = wt(), n = null, a = La; a !== null; ) {
      var i = a.next, o = Rm(a, t);
      o === 0 ? (a.next = null, n === null ? La = i : n.next = i, i === null && (Ba = n)) : (n = a, (e !== 0 || (o & 3) !== 0) && (Eo = !0)), a = i;
    }
    Be !== 0 && Be !== 5 || Li(e), yl !== 0 && (yl = 0);
  }
  function Rm(e, t) {
    for (var n = e.suspendedLanes, a = e.pingedLanes, i = e.expirationTimes, o = e.pendingLanes & -62914561; 0 < o; ) {
      var f = 31 - At(o), p = 1 << f, S = i[f];
      S === -1 ? ((p & n) === 0 || (p & a) !== 0) && (i[f] = g0(p, t)) : S <= t && (e.expiredLanes |= p), o &= ~p;
    }
    if (t = He, n = xe, n = pu(
      e,
      e === t ? n : 0,
      e.cancelPendingCommit !== null || e.timeoutHandle !== -1
    ), a = e.callbackNode, n === 0 || e === t && (De === 2 || De === 9) || e.cancelPendingCommit !== null)
      return a !== null && a !== null && pr(a), e.callbackNode = null, e.callbackPriority = 0;
    if ((n & 3) === 0 || li(e, n)) {
      if (t = n & -n, t === e.callbackPriority) return t;
      switch (a !== null && pr(a), hr(n)) {
        case 2:
        case 8:
          n = ud;
          break;
        case 32:
          n = su;
          break;
        case 268435456:
          n = od;
          break;
        default:
          n = su;
      }
      return a = Tm.bind(null, e), n = gr(n, a), e.callbackPriority = t, e.callbackNode = n, t;
    }
    return a !== null && a !== null && pr(a), e.callbackPriority = 2, e.callbackNode = null, 2;
  }
  function Tm(e, t) {
    if (Be !== 0 && Be !== 5)
      return e.callbackNode = null, e.callbackPriority = 0, null;
    var n = e.callbackNode;
    if (_o() && e.callbackNode !== n)
      return null;
    var a = xe;
    return a = pu(
      e,
      e === He ? a : 0,
      e.cancelPendingCommit !== null || e.timeoutHandle !== -1
    ), a === 0 ? null : (dm(e, a, t), Rm(e, wt()), e.callbackNode != null && e.callbackNode === n ? Tm.bind(null, e) : null);
  }
  function Om(e, t) {
    if (_o()) return null;
    dm(e, t, !0);
  }
  function kS() {
    c1(function() {
      (Oe & 6) !== 0 ? gr(
        id,
        $S
      ) : zm();
    });
  }
  function gs() {
    if (yl === 0) {
      var e = ql;
      e === 0 && (e = fu, fu <<= 1, (fu & 261888) === 0 && (fu = 256)), yl = e;
    }
    return yl;
  }
  function wm(e) {
    return e == null || typeof e == "symbol" || typeof e == "boolean" ? null : typeof e == "function" ? e : Su(e);
  }
  function JS(e, t, n, a, i) {
    if (t === "submit" && n && n.stateNode === i) {
      var o = wm(
        (i[Ct] || null).action
      ), f = a.submitter;
      f && (t = (t = f[Ct] || null) ? wm(t.formAction) : f.getAttribute("formAction"), t !== null && (o = t, f = null));
      var p = new _u(
        "action",
        "action",
        null,
        a,
        i
      );
      e.push({
        event: p,
        listeners: [
          {
            instance: null,
            listener: function() {
              if (a.defaultPrevented) {
                if (yl !== 0) {
                  var S = new FormData(i, f);
                  bc(
                    n,
                    {
                      pending: !0,
                      data: S,
                      method: i.method,
                      action: o
                    },
                    null,
                    S
                  );
                }
              } else
                typeof o == "function" && (p.preventDefault(), S = new FormData(i, f), bc(
                  n,
                  {
                    pending: !0,
                    data: S,
                    method: i.method,
                    action: o
                  },
                  o,
                  S
                ));
            },
            currentTarget: i
          }
        ]
      });
    }
  }
  for (var ps = 0; ps < Br.length; ps++) {
    var ms = Br[ps], PS = ms.toLowerCase(), WS = ms[0].toUpperCase() + ms.slice(1);
    Pt(
      PS,
      "on" + WS
    );
  }
  Pt(tg, "onAnimationEnd"), Pt(ng, "onAnimationIteration"), Pt(lg, "onAnimationStart"), Pt("dblclick", "onDoubleClick"), Pt("focusin", "onFocus"), Pt("focusout", "onBlur"), Pt(rS, "onTransitionRun"), Pt(cS, "onTransitionStart"), Pt(sS, "onTransitionCancel"), Pt(ag, "onTransitionEnd"), oa("onMouseEnter", ["mouseout", "mouseover"]), oa("onMouseLeave", ["mouseout", "mouseover"]), oa("onPointerEnter", ["pointerout", "pointerover"]), oa("onPointerLeave", ["pointerout", "pointerover"]), Ml(
    "onChange",
    "change click focusin focusout input keydown keyup selectionchange".split(" ")
  ), Ml(
    "onSelect",
    "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(
      " "
    )
  ), Ml("onBeforeInput", [
    "compositionend",
    "keypress",
    "textInput",
    "paste"
  ]), Ml(
    "onCompositionEnd",
    "compositionend focusout keydown keypress keyup mousedown".split(" ")
  ), Ml(
    "onCompositionStart",
    "compositionstart focusout keydown keypress keyup mousedown".split(" ")
  ), Ml(
    "onCompositionUpdate",
    "compositionupdate focusout keydown keypress keyup mousedown".split(" ")
  );
  var Bi = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(
    " "
  ), e1 = new Set(
    "beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(Bi)
  );
  function Dm(e, t) {
    t = (t & 4) !== 0;
    for (var n = 0; n < e.length; n++) {
      var a = e[n], i = a.event;
      a = a.listeners;
      e: {
        var o = void 0;
        if (t)
          for (var f = a.length - 1; 0 <= f; f--) {
            var p = a[f], S = p.instance, O = p.currentTarget;
            if (p = p.listener, S !== o && i.isPropagationStopped())
              break e;
            o = p, i.currentTarget = O;
            try {
              o(i);
            } catch (M) {
              Ru(M);
            }
            i.currentTarget = null, o = S;
          }
        else
          for (f = 0; f < a.length; f++) {
            if (p = a[f], S = p.instance, O = p.currentTarget, p = p.listener, S !== o && i.isPropagationStopped())
              break e;
            o = p, i.currentTarget = O;
            try {
              o(i);
            } catch (M) {
              Ru(M);
            }
            i.currentTarget = null, o = S;
          }
      }
    }
  }
  function ye(e, t) {
    var n = t[md];
    n === void 0 && (n = t[md] = /* @__PURE__ */ new Set());
    var a = e + "__bubble";
    n.has(a) || (Am(t, e, 2, !1), n.add(a));
  }
  function vs(e, t, n) {
    var a = 0;
    t && (a |= 4), Am(
      n,
      e,
      a,
      t
    );
  }
  var zo = "_reactListening" + Math.random().toString(36).slice(2);
  function hs(e) {
    if (!e[zo]) {
      e[zo] = !0, yd.forEach(function(n) {
        n !== "selectionchange" && (e1.has(n) || vs(n, !1, e), vs(n, !0, e));
      });
      var t = e.nodeType === 9 ? e : e.ownerDocument;
      t === null || t[zo] || (t[zo] = !0, vs("selectionchange", !1, t));
    }
  }
  function Am(e, t, n, a) {
    switch (xv(t)) {
      case 2:
        var i = Z1;
        break;
      case 8:
        i = F1;
        break;
      default:
        i = Vs;
    }
    n = i.bind(
      null,
      t,
      n,
      e
    ), i = void 0, !zr || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (i = !0), a ? i !== void 0 ? e.addEventListener(t, n, {
      capture: !0,
      passive: i
    }) : e.addEventListener(t, n, !0) : i !== void 0 ? e.addEventListener(t, n, {
      passive: i
    }) : e.addEventListener(t, n, !1);
  }
  function ys(e, t, n, a, i) {
    var o = a;
    if ((t & 1) === 0 && (t & 2) === 0 && a !== null)
      e: for (; ; ) {
        if (a === null) return;
        var f = a.tag;
        if (f === 3 || f === 4) {
          var p = a.stateNode.containerInfo;
          if (p === i) break;
          if (f === 4)
            for (f = a.return; f !== null; ) {
              var S = f.tag;
              if ((S === 3 || S === 4) && f.stateNode.containerInfo === i)
                return;
              f = f.return;
            }
          for (; p !== null; ) {
            if (f = Al(p), f === null) return;
            if (S = f.tag, S === 5 || S === 6 || S === 26 || S === 27) {
              a = o = f;
              continue e;
            }
            p = p.parentNode;
          }
        }
        a = a.return;
      }
    Ad(function() {
      var O = o, M = _r(n), B = [];
      e: {
        var R = ig.get(e);
        if (R !== void 0) {
          var A = _u, I = e;
          switch (e) {
            case "keypress":
              if (bu(n) === 0) break e;
            case "keydown":
            case "keyup":
              A = L0;
              break;
            case "focusin":
              I = "focus", A = wr;
              break;
            case "focusout":
              I = "blur", A = wr;
              break;
            case "beforeblur":
            case "afterblur":
              A = wr;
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
              A = jd;
              break;
            case "drag":
            case "dragend":
            case "dragenter":
            case "dragexit":
            case "dragleave":
            case "dragover":
            case "dragstart":
            case "drop":
              A = R0;
              break;
            case "touchcancel":
            case "touchend":
            case "touchmove":
            case "touchstart":
              A = Y0;
              break;
            case tg:
            case ng:
            case lg:
              A = w0;
              break;
            case ag:
              A = Q0;
              break;
            case "scroll":
            case "scrollend":
              A = E0;
              break;
            case "wheel":
              A = F0;
              break;
            case "copy":
            case "cut":
            case "paste":
              A = A0;
              break;
            case "gotpointercapture":
            case "lostpointercapture":
            case "pointercancel":
            case "pointerdown":
            case "pointermove":
            case "pointerout":
            case "pointerover":
            case "pointerup":
              A = Ud;
              break;
            case "submit":
              A = q0;
              break;
            case "toggle":
            case "beforetoggle":
              A = $0;
          }
          var P = (t & 4) !== 0, pe = !P && (e === "scroll" || e === "scrollend"), T = P ? R !== null ? R + "Capture" : null : R;
          P = [];
          for (var _ = O, D; _ !== null; ) {
            var L = _;
            if (D = L.stateNode, L = L.tag, L !== 5 && L !== 26 && L !== 27 || D === null || T === null || (L = oi(_, T), L != null && P.push(
              Gi(_, L, D)
            )), pe) break;
            _ = _.return;
          }
          0 < P.length && (R = new A(
            R,
            I,
            null,
            n,
            M
          ), B.push({ event: R, listeners: P }));
        }
      }
      if ((t & 7) === 0) {
        e: {
          if (A = e === "mouseover" || e === "pointerover", R = e === "mouseout" || e === "pointerout", A && n !== Cr && (I = n.relatedTarget || n.fromElement) && (Al(I) || I[aa]))
            break e;
          (R || A) && (I = M.window === M ? M : (A = M.ownerDocument) ? A.defaultView || A.parentWindow : window, R ? (A = n.relatedTarget || n.toElement, R = O, A = A ? Al(A) : null, A !== null && (pe = d(A), P = A.tag, A !== pe || P !== 5 && P !== 27 && P !== 6) && (A = null)) : (R = null, A = O), R !== A && (P = jd, L = "onMouseLeave", T = "onMouseEnter", _ = "mouse", (e === "pointerout" || e === "pointerover") && (P = Ud, L = "onPointerLeave", T = "onPointerEnter", _ = "pointer"), pe = R == null ? I : ui(R), D = A == null ? I : ui(A), I = new P(
            L,
            _ + "leave",
            R,
            n,
            M
          ), I.target = pe, I.relatedTarget = D, L = null, Al(M) === O && (P = new P(
            T,
            _ + "enter",
            A,
            n,
            M
          ), P.target = D, P.relatedTarget = pe, L = P), pe = L, P = R && A ? Y(
            R,
            A,
            t1
          ) : null, R !== null && Mm(
            B,
            I,
            R,
            P,
            !1
          ), A !== null && pe !== null && Mm(
            B,
            pe,
            A,
            P,
            !0
          )));
        }
        e: {
          if (R = O ? ui(O) : window, A = R.nodeName && R.nodeName.toLowerCase(), A === "select" || A === "input" && R.type === "file")
            var J = Xd;
          else if (Kd(R))
            if (Qd)
              J = iS;
            else {
              J = lS;
              var be = nS;
            }
          else
            A = R.nodeName, !A || A.toLowerCase() !== "input" || R.type !== "checkbox" && R.type !== "radio" ? O && br(O.elementType) && (J = Xd) : J = aS;
          if (J && (J = J(e, O))) {
            Yd(
              B,
              J,
              n,
              M
            );
            break e;
          }
          be && be(e, R, O);
        }
        switch (be = O ? ui(O) : window, e) {
          case "focusin":
            (Kd(be) || be.contentEditable === "true") && (ga = be, Ur = O, mi = null);
            break;
          case "focusout":
            mi = Ur = ga = null;
            break;
          case "mousedown":
            Vr = !0;
            break;
          case "contextmenu":
          case "mouseup":
          case "dragend":
            Vr = !1, Wd(B, n, M);
            break;
          case "selectionchange":
            if (oS) break;
          case "keydown":
          case "keyup":
            Wd(B, n, M);
        }
        var le;
        if (Ar)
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
          da ? Gd(e, n) && (ie = "onCompositionEnd") : e === "keydown" && n.keyCode === 229 && (ie = "onCompositionStart");
        ie && (Vd && n.locale !== "ko" && (da || ie !== "onCompositionStart" ? ie === "onCompositionEnd" && da && (le = Md()) : (Wn = M, Rr = "value" in Wn ? Wn.value : Wn.textContent, da = !0)), be = Ro(O, ie), 0 < be.length && (ie = new Hd(
          ie,
          e,
          null,
          n,
          M
        ), B.push({ event: ie, listeners: be }), le ? ie.data = le : (le = qd(n), le !== null && (ie.data = le)))), (le = J0 ? P0(e, n) : W0(e, n)) && (ie = Ro(O, "onBeforeInput"), 0 < ie.length && (be = new Hd(
          "onBeforeInput",
          "beforeinput",
          null,
          n,
          M
        ), B.push({
          event: be,
          listeners: ie
        }), be.data = le)), JS(
          B,
          e,
          O,
          n,
          M
        );
      }
      Dm(B, t);
    });
  }
  function Gi(e, t, n) {
    return {
      instance: e,
      listener: t,
      currentTarget: n
    };
  }
  function Ro(e, t) {
    for (var n = t + "Capture", a = []; e !== null; ) {
      var i = e, o = i.stateNode;
      if (i = i.tag, i !== 5 && i !== 26 && i !== 27 || o === null || (i = oi(e, n), i != null && a.unshift(
        Gi(e, i, o)
      ), i = oi(e, t), i != null && a.push(
        Gi(e, i, o)
      )), e.tag === 3) return a;
      e = e.return;
    }
    return [];
  }
  function t1(e) {
    if (e === null) return null;
    do
      e = e.return;
    while (e && e.tag !== 5 && e.tag !== 27);
    return e || null;
  }
  function Mm(e, t, n, a, i) {
    for (var o = t._reactName, f = []; n !== null && n !== a; ) {
      var p = n, S = p.alternate, O = p.stateNode;
      if (p = p.tag, S !== null && S === a) break;
      p !== 5 && p !== 26 && p !== 27 || O === null || (S = O, i ? (O = oi(n, o), O != null && f.unshift(
        Gi(n, O, S)
      )) : i || (O = oi(n, o), O != null && f.push(
        Gi(n, O, S)
      ))), n = n.return;
    }
    f.length !== 0 && e.push({ event: t, listeners: f });
  }
  var n1 = /\r\n?/g, l1 = /\u0000|\uFFFD/g;
  function Nm(e) {
    return (typeof e == "string" ? e : "" + e).replace(n1, `
`).replace(l1, "");
  }
  function jm(e, t) {
    return t = Nm(t), Nm(e) === t;
  }
  function Me(e, t, n, a, i, o) {
    switch (n) {
      case "children":
        if (typeof a == "string")
          t === "body" || t === "textarea" && a === "" || ca(e, a);
        else if (typeof a == "number" || typeof a == "bigint")
          t !== "body" && ca(e, "" + a);
        else return;
        break;
      case "className":
        yu(e, "class", a);
        break;
      case "tabIndex":
        yu(e, "tabindex", a);
        break;
      case "dir":
      case "role":
      case "viewBox":
      case "width":
      case "height":
        yu(e, n, a);
        break;
      case "style":
        wd(e, a, o);
        return;
      case "data":
        if (t !== "object") {
          yu(e, "data", a);
          break;
        }
      case "src":
      case "href":
        if (a === "" && (t !== "a" || n !== "href")) {
          e.removeAttribute(n);
          break;
        }
        if (a == null || typeof a == "function" || typeof a == "symbol" || typeof a == "boolean") {
          e.removeAttribute(n);
          break;
        }
        a = Su(a), e.setAttribute(n, a);
        break;
      case "action":
      case "formAction":
        if (typeof a == "function") {
          e.setAttribute(
            n,
            "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')"
          );
          break;
        } else
          typeof o == "function" && (n === "formAction" ? (t !== "input" && Me(e, t, "name", i.name, i, null), Me(
            e,
            t,
            "formEncType",
            i.formEncType,
            i,
            null
          ), Me(
            e,
            t,
            "formMethod",
            i.formMethod,
            i,
            null
          ), Me(
            e,
            t,
            "formTarget",
            i.formTarget,
            i,
            null
          )) : (Me(e, t, "encType", i.encType, i, null), Me(e, t, "method", i.method, i, null), Me(e, t, "target", i.target, i, null)));
        if (a == null || typeof a == "symbol" || typeof a == "boolean") {
          e.removeAttribute(n);
          break;
        }
        a = Su(a), e.setAttribute(n, a);
        break;
      case "onClick":
        a != null && (e.onclick = fn);
        return;
      case "onScroll":
        a != null && ye("scroll", e);
        return;
      case "onScrollEnd":
        a != null && ye("scrollend", e);
        return;
      case "dangerouslySetInnerHTML":
        if (a != null) {
          if (typeof a != "object" || !("__html" in a))
            throw Error(r(61));
          if (n = a.__html, n != null) {
            if (i.children != null) throw Error(r(60));
            (o != null ? o.__html : void 0) !== n && (e.innerHTML = n);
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
        n = Su(a), e.setAttributeNS(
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
        a != null && typeof a != "function" && typeof a != "symbol" ? e.setAttribute(n, a) : e.removeAttribute(n);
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
        a && typeof a != "function" && typeof a != "symbol" ? e.setAttribute(n, "") : e.removeAttribute(n);
        break;
      case "capture":
      case "download":
        a === !0 ? e.setAttribute(n, "") : a !== !1 && a != null && typeof a != "function" && typeof a != "symbol" ? e.setAttribute(n, a) : e.removeAttribute(n);
        break;
      case "cols":
      case "rows":
      case "size":
      case "span":
        a != null && typeof a != "function" && typeof a != "symbol" && !isNaN(a) && 1 <= a ? e.setAttribute(n, a) : e.removeAttribute(n);
        break;
      case "rowSpan":
      case "start":
        a == null || typeof a == "function" || typeof a == "symbol" || isNaN(a) ? e.removeAttribute(n) : e.setAttribute(n, a);
        break;
      case "popover":
        ye("beforetoggle", e), ye("toggle", e), hu(e, "popover", a);
        break;
      case "xlinkActuate":
        Tn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:actuate",
          a
        );
        break;
      case "xlinkArcrole":
        Tn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:arcrole",
          a
        );
        break;
      case "xlinkRole":
        Tn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:role",
          a
        );
        break;
      case "xlinkShow":
        Tn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:show",
          a
        );
        break;
      case "xlinkTitle":
        Tn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:title",
          a
        );
        break;
      case "xlinkType":
        Tn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:type",
          a
        );
        break;
      case "xmlBase":
        Tn(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:base",
          a
        );
        break;
      case "xmlLang":
        Tn(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:lang",
          a
        );
        break;
      case "xmlSpace":
        Tn(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:space",
          a
        );
        break;
      case "is":
        hu(e, "is", a);
        break;
      case "innerText":
      case "textContent":
        return;
      default:
        if (!(2 < n.length) || n[0] !== "o" && n[0] !== "O" || n[1] !== "n" && n[1] !== "N")
          n = C0.get(n) || n, hu(e, n, a);
        else return;
    }
    Te = !0;
  }
  function Ss(e, t, n, a, i, o) {
    switch (n) {
      case "style":
        wd(e, a, o);
        return;
      case "dangerouslySetInnerHTML":
        if (a != null) {
          if (typeof a != "object" || !("__html" in a))
            throw Error(r(61));
          if (n = a.__html, n != null) {
            if (i.children != null) throw Error(r(60));
            (o != null ? o.__html : void 0) !== n && (e.innerHTML = n);
          }
        }
        break;
      case "children":
        if (typeof a == "string") ca(e, a);
        else if (typeof a == "number" || typeof a == "bigint")
          ca(e, "" + a);
        else return;
        break;
      case "onScroll":
        a != null && ye("scroll", e);
        return;
      case "onScrollEnd":
        a != null && ye("scrollend", e);
        return;
      case "onClick":
        a != null && (e.onclick = fn);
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
        if (!Sd.hasOwnProperty(n))
          e: {
            if (n[0] === "o" && n[1] === "n" && (i = n.endsWith("Capture"), o = n.slice(2, i ? n.length - 7 : void 0), t = e[Ct] || null, t = t != null ? t[n] : null, typeof t == "function" && e.removeEventListener(o, t, i), typeof a == "function")) {
              typeof t != "function" && t !== null && (n in e ? e[n] = null : e.hasAttribute(n) && e.removeAttribute(n)), e.addEventListener(o, a, i);
              break e;
            }
            Te = !0, n in e ? e[n] = a : a === !0 ? e.setAttribute(n, "") : hu(e, n, a);
          }
        return;
    }
    Te = !0;
  }
  function st(e, t, n) {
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
        ye("error", e), ye("load", e);
        var a = !1, i = !1, o;
        for (o in n)
          if (n.hasOwnProperty(o)) {
            var f = n[o];
            if (f != null)
              switch (o) {
                case "src":
                  a = !0;
                  break;
                case "srcSet":
                  i = !0;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  throw Error(r(137, t));
                default:
                  Me(e, t, o, f, n, null);
              }
          }
        i && Me(e, t, "srcSet", n.srcSet, n, null), a && Me(e, t, "src", n.src, n, null);
        return;
      case "input":
        ye("invalid", e);
        var p = o = f = i = null, S = null, O = null;
        for (a in n)
          if (n.hasOwnProperty(a)) {
            var M = n[a];
            if (M != null)
              switch (a) {
                case "name":
                  i = M;
                  break;
                case "type":
                  f = M;
                  break;
                case "checked":
                  S = M;
                  break;
                case "defaultChecked":
                  O = M;
                  break;
                case "value":
                  o = M;
                  break;
                case "defaultValue":
                  p = M;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  if (M != null)
                    throw Error(r(137, t));
                  break;
                default:
                  Me(e, t, a, M, n, null);
              }
          }
        zd(
          e,
          o,
          p,
          S,
          O,
          f,
          i,
          !1
        );
        return;
      case "select":
        ye("invalid", e), a = f = o = null;
        for (i in n)
          if (n.hasOwnProperty(i) && (p = n[i], p != null))
            switch (i) {
              case "value":
                o = p;
                break;
              case "defaultValue":
                f = p;
                break;
              case "multiple":
                a = p;
              default:
                Me(e, t, i, p, n, null);
            }
        t = o, n = f, e.multiple = !!a, t != null ? ra(e, !!a, t, !1) : n != null && ra(e, !!a, n, !0);
        return;
      case "textarea":
        ye("invalid", e), o = i = a = null;
        for (f in n)
          if (n.hasOwnProperty(f) && (p = n[f], p != null))
            switch (f) {
              case "value":
                a = p;
                break;
              case "defaultValue":
                i = p;
                break;
              case "children":
                o = p;
                break;
              case "dangerouslySetInnerHTML":
                if (p != null) throw Error(r(91));
                break;
              default:
                Me(e, t, f, p, n, null);
            }
        Td(e, a, i, o);
        return;
      case "option":
        for (S in n)
          if (n.hasOwnProperty(S) && (a = n[S], a != null))
            switch (S) {
              case "selected":
                e.selected = a && typeof a != "function" && typeof a != "symbol";
                break;
              default:
                Me(e, t, S, a, n, null);
            }
        return;
      case "dialog":
        ye("beforetoggle", e), ye("toggle", e), ye("cancel", e), ye("close", e);
        break;
      case "iframe":
      case "object":
        ye("load", e);
        break;
      case "video":
      case "audio":
        for (a = 0; a < Bi.length; a++)
          ye(Bi[a], e);
        break;
      case "image":
        ye("error", e), ye("load", e);
        break;
      case "details":
        ye("toggle", e);
        break;
      case "embed":
      case "source":
      case "link":
        ye("error", e), ye("load", e);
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
        for (O in n)
          if (n.hasOwnProperty(O) && (a = n[O], a != null))
            switch (O) {
              case "children":
              case "dangerouslySetInnerHTML":
                throw Error(r(137, t));
              default:
                Me(e, t, O, a, n, null);
            }
        return;
      default:
        if (br(t)) {
          for (M in n)
            n.hasOwnProperty(M) && (a = n[M], a !== void 0 && Ss(
              e,
              t,
              M,
              a,
              n,
              void 0
            ));
          return;
        }
    }
    for (p in n)
      n.hasOwnProperty(p) && (a = n[p], a != null && Me(e, t, p, a, n, null));
  }
  var a1 = {};
  function i1(e, t, n, a) {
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
        var i = null, o = null, f = null, p = null, S = null, O = null, M = null;
        for (A in n) {
          var B = n[A];
          if (n.hasOwnProperty(A) && B != null)
            switch (A) {
              case "checked":
                break;
              case "value":
                break;
              case "defaultValue":
                S = B;
              default:
                a.hasOwnProperty(A) || Me(e, t, A, null, a, B);
            }
        }
        for (var R in a) {
          var A = a[R];
          if (B = n[R], a.hasOwnProperty(R) && (A != null || B != null))
            switch (R) {
              case "type":
                A !== B && (Te = !0), o = A;
                break;
              case "name":
                A !== B && (Te = !0), i = A;
                break;
              case "checked":
                A !== B && (Te = !0), O = A;
                break;
              case "defaultChecked":
                A !== B && (Te = !0), M = A;
                break;
              case "value":
                A !== B && (Te = !0), f = A;
                break;
              case "defaultValue":
                A !== B && (Te = !0), p = A;
                break;
              case "children":
              case "dangerouslySetInnerHTML":
                if (A != null)
                  throw Error(r(137, t));
                break;
              default:
                A !== B && Me(
                  e,
                  t,
                  R,
                  A,
                  a,
                  B
                );
            }
        }
        Sr(
          e,
          f,
          p,
          S,
          O,
          M,
          o,
          i
        );
        return;
      case "select":
        A = f = p = R = null;
        for (o in n)
          if (S = n[o], n.hasOwnProperty(o) && S != null)
            switch (o) {
              case "value":
                break;
              case "multiple":
                A = S;
              default:
                a.hasOwnProperty(o) || Me(
                  e,
                  t,
                  o,
                  null,
                  a,
                  S
                );
            }
        for (i in a)
          if (o = a[i], S = n[i], a.hasOwnProperty(i) && (o != null || S != null))
            switch (i) {
              case "value":
                o !== S && (Te = !0), R = o;
                break;
              case "defaultValue":
                o !== S && (Te = !0), p = o;
                break;
              case "multiple":
                o !== S && (Te = !0), f = o;
              default:
                o !== S && Me(
                  e,
                  t,
                  i,
                  o,
                  a,
                  S
                );
            }
        t = p, n = f, a = A, R != null ? ra(e, !!n, R, !1) : !!a != !!n && (t != null ? ra(e, !!n, t, !0) : ra(e, !!n, n ? [] : "", !1));
        return;
      case "textarea":
        A = R = null;
        for (p in n)
          if (i = n[p], n.hasOwnProperty(p) && i != null && !a.hasOwnProperty(p))
            switch (p) {
              case "value":
                break;
              case "children":
                break;
              default:
                Me(e, t, p, null, a, i);
            }
        for (f in a)
          if (i = a[f], o = n[f], a.hasOwnProperty(f) && (i != null || o != null))
            switch (f) {
              case "value":
                i !== o && (Te = !0), R = i;
                break;
              case "defaultValue":
                i !== o && (Te = !0), A = i;
                break;
              case "children":
                break;
              case "dangerouslySetInnerHTML":
                if (i != null) throw Error(r(91));
                break;
              default:
                i !== o && Me(e, t, f, i, a, o);
            }
        Rd(e, R, A);
        return;
      case "option":
        for (var I in n)
          if (R = n[I], n.hasOwnProperty(I) && R != null && !a.hasOwnProperty(I))
            switch (I) {
              case "selected":
                e.selected = !1;
                break;
              default:
                Me(
                  e,
                  t,
                  I,
                  null,
                  a,
                  R
                );
            }
        for (S in a)
          if (R = a[S], A = n[S], a.hasOwnProperty(S) && R !== A && (R != null || A != null))
            switch (S) {
              case "selected":
                R !== A && (Te = !0), e.selected = R && typeof R != "function" && typeof R != "symbol";
                break;
              default:
                Me(
                  e,
                  t,
                  S,
                  R,
                  a,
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
        for (var P in n)
          R = n[P], n.hasOwnProperty(P) && R != null && !a.hasOwnProperty(P) && Me(e, t, P, null, a, R);
        for (O in a)
          if (R = a[O], A = n[O], a.hasOwnProperty(O) && R !== A && (R != null || A != null))
            switch (O) {
              case "children":
              case "dangerouslySetInnerHTML":
                if (R != null)
                  throw Error(r(137, t));
                break;
              default:
                Me(
                  e,
                  t,
                  O,
                  R,
                  a,
                  A
                );
            }
        return;
      default:
        if (br(t)) {
          for (var pe in n)
            R = n[pe], n.hasOwnProperty(pe) && R !== void 0 && !a.hasOwnProperty(pe) && Ss(
              e,
              t,
              pe,
              void 0,
              a,
              R
            );
          for (M in a)
            R = a[M], A = n[M], !a.hasOwnProperty(M) || R === A || R === void 0 && A === void 0 || Ss(
              e,
              t,
              M,
              R,
              a,
              A
            );
          return;
        }
    }
    for (var T in n)
      R = n[T], n.hasOwnProperty(T) && R != null && !a.hasOwnProperty(T) && Me(e, t, T, null, a, R);
    for (B in a)
      R = a[B], A = n[B], !a.hasOwnProperty(B) || R === A || R == null && A == null || Me(e, t, B, R, a, A);
  }
  function Hm(e) {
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
  function u1() {
    if (typeof performance.getEntriesByType == "function") {
      for (var e = 0, t = 0, n = performance.getEntriesByType("resource"), a = 0; a < n.length; a++) {
        var i = n[a], o = i.transferSize, f = i.initiatorType, p = i.duration;
        if (o && p && Hm(f)) {
          for (f = 0, p = i.responseEnd, a += 1; a < n.length; a++) {
            var S = n[a], O = S.startTime;
            if (O > p) break;
            var M = S.transferSize, B = S.initiatorType;
            M && Hm(B) && (S = S.responseEnd, f += M * (S < p ? 1 : (p - O) / (S - O)));
          }
          if (--a, t += 8 * (o + f) / (i.duration / 1e3), e++, 10 < e) break;
        }
      }
      if (0 < e) return t / e / 1e6;
    }
    return navigator.connection && (e = navigator.connection.downlink, typeof e == "number") ? e : 5;
  }
  var xs = null, bs = null;
  function qi(e) {
    return e.nodeType === 9 ? e : e.ownerDocument;
  }
  function Um(e) {
    switch (e) {
      case "http://www.w3.org/2000/svg":
        return 1;
      case "http://www.w3.org/1998/Math/MathML":
        return 2;
      default:
        return 0;
    }
  }
  function Vm(e, t) {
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
  function Lm(e, t, n, a) {
    return n = qi(
      n
    ).createElement(e), n[it] = a, n[Ct] = t, st(n, e, t), tt(n), n;
  }
  function Cs(e, t) {
    return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.children == "bigint" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
  }
  var _s = null;
  function o1() {
    var e = window.event;
    return e && e.type === "popstate" ? e === _s ? !1 : (_s = e, !0) : (_s = null, !1);
  }
  var Es = typeof setTimeout == "function" ? setTimeout : void 0, r1 = typeof clearTimeout == "function" ? clearTimeout : void 0, Bm = typeof Promise == "function" ? Promise : void 0, Gm = typeof requestAnimationFrame == "function" ? requestAnimationFrame : Es, c1 = typeof queueMicrotask == "function" ? queueMicrotask : typeof Bm < "u" ? function(e) {
    return Bm.resolve(null).then(e).catch(s1);
  } : Es;
  function s1(e) {
    setTimeout(function() {
      throw e;
    });
  }
  function Sl(e) {
    return e === "head";
  }
  function qm(e, t) {
    var n = t, a = 0;
    do {
      var i = n.nextSibling;
      if (e.removeChild(n), i && i.nodeType === 8)
        if (n = i.data, n === "/$" || n === "/&") {
          if (a === 0) {
            e.removeChild(i), Za(t);
            return;
          }
          a--;
        } else if (n === "$" || n === "$?" || n === "$~" || n === "$!" || n === "&")
          a++;
        else if (n === "html")
          Ms(
            e.ownerDocument.documentElement
          );
        else if (n === "head") {
          n = e.ownerDocument.head, Ms(n);
          for (var o = n.firstChild; o; ) {
            var f = o.nextSibling, p = o.nodeName;
            o[ii] || p === "SCRIPT" || p === "STYLE" || p === "LINK" && o.rel.toLowerCase() === "stylesheet" || n.removeChild(o), o = f;
          }
        } else
          n === "body" && Ms(e.ownerDocument.body);
      n = i;
    } while (n);
    Za(t);
  }
  function Km(e, t) {
    var n = e;
    e = 0;
    do {
      var a = n.nextSibling;
      if (n.nodeType === 1 ? t ? (n._stashedDisplay = n.style.display, n.style.display = "none") : (n.style.display = n._stashedDisplay || "", n.getAttribute("style") === "" && n.removeAttribute("style")) : n.nodeType === 3 && (t ? (n._stashedText = n.nodeValue, n.nodeValue = "") : n.nodeValue = n._stashedText || ""), a && a.nodeType === 8)
        if (n = a.data, n === "/$") {
          if (e === 0) break;
          e--;
        } else
          n !== "$" && n !== "$?" && n !== "$~" && n !== "$!" || e++;
      n = a;
    } while (n);
  }
  function Ym(e, t, n) {
    if (t = CSS.escape(t) !== t ? "r-" + btoa(t).replace(/=/g, "") : t, e.style.viewTransitionName = t, n != null && (e.style.viewTransitionClass = n), n = getComputedStyle(e), n.display === "inline") {
      if (t = e.getClientRects(), t.length === 1) var a = 1;
      else
        for (var i = a = 0; i < t.length; i++) {
          var o = t[i];
          0 < o.width && 0 < o.height && a++;
        }
      a === 1 && (e = e.style, e.display = t.length === 1 ? "inline-block" : "block", e.marginTop = "-" + n.paddingTop, e.marginBottom = "-" + n.paddingBottom);
    }
  }
  function Xm(e, t) {
    e = e.style, t = t.style;
    var n = t != null ? t.hasOwnProperty("viewTransitionName") ? t.viewTransitionName : t.hasOwnProperty("view-transition-name") ? t["view-transition-name"] : null : null;
    e.viewTransitionName = n == null || typeof n == "boolean" ? "" : ("" + n).trim(), n = t != null ? t.hasOwnProperty("viewTransitionClass") ? t.viewTransitionClass : t.hasOwnProperty("view-transition-class") ? t["view-transition-class"] : null : null, e.viewTransitionClass = n == null || typeof n == "boolean" ? "" : ("" + n).trim(), e.display === "inline-block" && (t == null ? e.display = e.margin = "" : (n = t.display, e.display = n == null || typeof n == "boolean" ? "" : n, n = t.margin, n != null ? e.margin = n : (n = t.hasOwnProperty("marginTop") ? t.marginTop : t["margin-top"], e.marginTop = n == null || typeof n == "boolean" ? "" : n, t = t.hasOwnProperty("marginBottom") ? t.marginBottom : t["margin-bottom"], e.marginBottom = t == null || typeof t == "boolean" ? "" : t)));
  }
  function f1(e, t, n) {
    return n = n.ownerDocument.defaultView, {
      rect: e,
      abs: t.position === "absolute" || t.position === "fixed",
      clip: t.clipPath !== "none" || t.overflow !== "visible" || t.filter !== "none" || t.mask !== "none" || t.mask !== "none" || t.borderRadius !== "0px",
      view: 0 <= e.bottom && 0 <= e.right && e.top <= n.innerHeight && e.left <= n.innerWidth
    };
  }
  function zs(e) {
    var t = e.getBoundingClientRect(), n = getComputedStyle(e);
    return f1(t, n, e);
  }
  function d1(e) {
    return e.documentElement.clientHeight;
  }
  function g1(e) {
    this.addEventListener("load", e), this.addEventListener("error", e);
  }
  function p1(e, t, n, a, i, o, f, p, S) {
    var O = t.nodeType === 9 ? t : t.ownerDocument;
    try {
      var M = O.startViewTransition({
        update: function() {
          var R = O.defaultView, A = R.navigation && R.navigation.transition, I = O.fonts.status;
          a();
          var P = [];
          if (I === "loaded" && (d1(O), O.fonts.status === "loading" && P.push(O.fonts.ready)), I = P.length, e !== null)
            for (var pe = e.suspenseyImages, T = 0, _ = 0; _ < pe.length; _++) {
              var D = pe[_];
              if (!D.complete) {
                var L = D.getBoundingClientRect();
                if (0 < L.bottom && 0 < L.right && L.top < R.innerHeight && L.left < R.innerWidth) {
                  if (T += fv(D), T > wo) {
                    P.length = I;
                    break;
                  }
                  D = new Promise(
                    g1.bind(D)
                  ), P.push(D);
                }
              }
            }
          if (0 < P.length)
            return R = Promise.race([
              Promise.all(P),
              new Promise(function(J) {
                return setTimeout(J, 500);
              })
            ]).then(i, i), (A ? Promise.allSettled([A.finished, R]) : R).then(o, o);
          if (i(), A)
            return A.finished.then(
              o,
              o
            );
          o();
        },
        types: n
      });
      O.__reactViewTransition = M;
      var B = [];
      return M.ready.then(
        function() {
          for (var R = O.documentElement.getAnimations({
            subtree: !0
          }), A = 0; A < R.length; A++) {
            var I = R[A], P = I.effect, pe = P.pseudoElement;
            if (pe != null && pe.startsWith("::view-transition")) {
              B.push(I), I = P.getKeyframes();
              for (var T = pe = void 0, _ = !0, D = 0; D < I.length; D++) {
                var L = I[D], J = L.width;
                if (pe === void 0) pe = J;
                else if (pe !== J) {
                  _ = !1;
                  break;
                }
                if (J = L.height, T === void 0) T = J;
                else if (T !== J) {
                  _ = !1;
                  break;
                }
                delete L.width, delete L.height, L.transform === "none" && delete L.transform;
              }
              _ && pe !== void 0 && T !== void 0 && (P.setKeyframes(I), _ = getComputedStyle(
                P.target,
                P.pseudoElement
              ), _.width !== pe || _.height !== T) && (_ = I[0], _.width = pe, _.height = T, _ = I[I.length - 1], _.width = pe, _.height = T, P.setKeyframes(I));
            }
          }
          f();
        },
        function(R) {
          O.__reactViewTransition === M && (O.__reactViewTransition = null);
          try {
            if (typeof R == "object" && R !== null)
              switch (R.name) {
                case "InvalidStateError":
                  (R.message === "View transition was skipped because document visibility state is hidden." || R.message === "Skipping view transition because document visibility state has become hidden." || R.message === "Skipping view transition because viewport size changed." || R.message === "Transition was aborted because of invalid state") && (R = null);
              }
            R !== null && S(R);
          } finally {
            a(), i(), f();
          }
        }
      ), M.finished.finally(function() {
        for (var R = 0; R < B.length; R++)
          B[R].cancel();
        O.__reactViewTransition === M && (O.__reactViewTransition = null), p();
      }), M;
    } catch {
      return a(), i(), f(), null;
    }
  }
  function Pl(e, t) {
    this._scope = document.documentElement, this._selector = "::view-transition-" + e + "(" + t + ")";
  }
  Pl.prototype.animate = function(e, t) {
    return t = typeof t == "number" ? { duration: t } : q({}, t), t.pseudoElement = this._selector, this._scope.animate(e, t);
  }, Pl.prototype.getAnimations = function() {
    for (var e = this._scope, t = this._selector, n = e.getAnimations({ subtree: !0 }), a = [], i = 0; i < n.length; i++) {
      var o = n[i].effect;
      o !== null && o.target === e && o.pseudoElement === t && a.push(n[i]);
    }
    return a;
  }, Pl.prototype.getComputedStyle = function() {
    return getComputedStyle(this._scope, this._selector);
  };
  function Qm(e) {
    return {
      name: e,
      group: new Pl("group", e),
      imagePair: new Pl("image-pair", e),
      old: new Pl("old", e),
      new: new Pl("new", e)
    };
  }
  function Bt(e) {
    this._fragmentFiber = e, this._observers = this._eventListeners = null;
  }
  Bt.prototype.addEventListener = function(e, t, n) {
    var a = null, i = null;
    if (!(n != null && typeof n != "boolean" && (a = n.signal || null, a !== null && a.aborted))) {
      this._eventListeners === null && (this._eventListeners = []);
      var o = this._eventListeners;
      if (Fm(o, e, t, n) === -1) {
        var f = this, p = t;
        n != null && typeof n != "boolean" && n.once === !0 && (p = function(S) {
          f.removeEventListener(
            e,
            t,
            n
          ), typeof t == "function" ? t.call(this, S) : t.handleEvent(S);
        }), a !== null && (i = f.removeEventListener.bind(
          f,
          e,
          t,
          n
        ), a.addEventListener("abort", i, { once: !0 }), i = a.removeEventListener.bind(a, "abort", i)), a = Ga(n), o.push({
          type: e,
          listener: t,
          optionsOrUseCapture: n,
          attachedListener: p,
          cleanup: i
        }), h(
          this._fragmentFiber.child,
          !1,
          m1,
          e,
          p,
          a
        );
      }
      this._eventListeners = o;
    }
  };
  function m1(e, t, n, a) {
    return V(e).addEventListener(
      t,
      n,
      a
    ), !1;
  }
  Bt.prototype.removeEventListener = function(e, t, n) {
    var a = this._eventListeners;
    if (a !== null && (t = Fm(
      a,
      e,
      t,
      n
    ), t !== -1)) {
      var i = a[t];
      n = i.attachedListener;
      var o = i.cleanup;
      i = Ga(i.optionsOrUseCapture), h(
        this._fragmentFiber.child,
        !1,
        v1,
        e,
        n,
        i
      ), a.splice(t, 1), o !== null && o();
    }
  };
  function v1(e, t, n, a) {
    return V(e).removeEventListener(
      t,
      n,
      a
    ), !1;
  }
  function Ga(e) {
    return e != null && typeof e != "boolean" && (e.once === !0 || e.signal instanceof AbortSignal) ? { capture: e.capture, passive: e.passive } : e;
  }
  function Zm(e) {
    return e == null ? "c=0" : typeof e == "boolean" ? "c=" + (e ? "1" : "0") : "c=" + (e.capture ? "1" : "0");
  }
  function Fm(e, t, n, a) {
    if (e.length === 0) return -1;
    a = Zm(a);
    for (var i = 0; i < e.length; i++) {
      var o = e[i];
      if (o.type === t && o.listener === n && Zm(o.optionsOrUseCapture) === a)
        return i;
    }
    return -1;
  }
  Bt.prototype.dispatchEvent = function(e) {
    var t = E(
      this._fragmentFiber
    );
    if (t === null) return !0;
    t = V(t);
    var n = this._eventListeners;
    if (n !== null && 0 < n.length || !e.bubbles) {
      var a = t.nodeType === 9 ? t.createComment("") : document.createTextNode("");
      if (n)
        for (var i = 0; i < n.length; i++) {
          var o = n[i];
          a.addEventListener(
            o.type,
            o.attachedListener,
            Ga(o.optionsOrUseCapture)
          );
        }
      if (t.appendChild(a), e = a.dispatchEvent(e), n)
        for (i = 0; i < n.length; i++)
          o = n[i], a.removeEventListener(
            o.type,
            o.attachedListener,
            Ga(o.optionsOrUseCapture)
          );
      return t.removeChild(a), e;
    }
    return t.dispatchEvent(e);
  }, Bt.prototype.focus = function(e) {
    h(
      this._fragmentFiber.child,
      !0,
      Im,
      e,
      void 0,
      void 0
    );
  };
  function Im(e, t) {
    return e.tag === 6 ? !1 : (e = V(e), O1(e, t));
  }
  Bt.prototype.focusLast = function(e) {
    var t = [];
    h(
      this._fragmentFiber.child,
      !0,
      Rs,
      t,
      void 0,
      void 0
    );
    for (var n = t.length - 1; 0 <= n && !Im(t[n], e); n--) ;
  };
  function Rs(e, t) {
    return t.push(e), !1;
  }
  Bt.prototype.blur = function() {
    var e = E(
      this._fragmentFiber
    );
    e !== null && (e = V(e), e = qi(e).activeElement, e !== null && h(
      this._fragmentFiber.child,
      !1,
      h1,
      e,
      void 0,
      void 0
    ));
  };
  function h1(e, t) {
    return e.tag === 6 ? !1 : (e = V(e), e === t || e.contains(t) ? (t.blur(), !0) : !1);
  }
  Bt.prototype.observeUsing = function(e) {
    this._observers === null && (this._observers = /* @__PURE__ */ new Set()), this._observers.add(e), h(
      this._fragmentFiber.child,
      !1,
      y1,
      e,
      void 0,
      void 0
    );
  };
  function y1(e, t) {
    return e.tag === 6 || (e = V(e), t.observe(e)), !1;
  }
  Bt.prototype.unobserveUsing = function(e) {
    var t = this._observers;
    if (t !== null && t.has(e)) {
      t.delete(e), h(
        this._fragmentFiber.child,
        !1,
        S1,
        e,
        void 0,
        void 0
      );
      for (var n = t = 0; n < ln.length; n++) {
        var a = ln[n];
        a.fragmentInstance === this && a.observer === e ? e.unobserve(a.instance) : ln[t++] = a;
      }
      ln.length = t;
    }
  };
  function S1(e, t) {
    return e.tag === 6 || (e = V(e), t.unobserve(e)), !1;
  }
  var ln = [], Ts = !1;
  function x1(e, t, n) {
    ln.push({
      fragmentInstance: e,
      observer: t,
      instance: n
    }), Ts || (Ts = !0, w1(function() {
      Ts = !1;
      var a = ln;
      ln = [];
      for (var i = 0; i < a.length; i++) {
        var o = a[i];
        o.observer.unobserve(o.instance);
      }
    }));
  }
  Bt.prototype.getClientRects = function() {
    var e = [];
    return h(
      this._fragmentFiber.child,
      !1,
      b1,
      e,
      void 0,
      void 0
    ), e;
  };
  function b1(e, t) {
    if (e.tag === 6) {
      e = e.stateNode;
      var n = e.ownerDocument.createRange();
      n.selectNodeContents(e), t.push.apply(t, n.getClientRects());
    } else
      e = V(e), t.push.apply(t, e.getClientRects());
    return !1;
  }
  Bt.prototype.getRootNode = function(e) {
    var t = E(
      this._fragmentFiber
    );
    return t === null ? this : V(t).getRootNode(e);
  }, Bt.prototype.compareDocumentPosition = function(e) {
    var t = E(
      this._fragmentFiber
    );
    if (t === null) return Node.DOCUMENT_POSITION_DISCONNECTED;
    var n = [];
    h(
      this._fragmentFiber.child,
      !1,
      Rs,
      n,
      void 0,
      void 0
    );
    var a = V(t);
    if (n.length === 0) {
      if (n = a, w(this._fragmentFiber)) {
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
      var i = a = n.compareDocumentPosition(e);
      return n === e ? i = Node.DOCUMENT_POSITION_CONTAINS : a & Node.DOCUMENT_POSITION_CONTAINED_BY && (n = H(t)[1], n === null ? i = Node.DOCUMENT_POSITION_PRECEDING : (e = V(n).compareDocumentPosition(
        e
      ), i = e === 0 || e & Node.DOCUMENT_POSITION_FOLLOWING ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING)), i |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
    }
    t = V(n[0]), i = V(n[n.length - 1]);
    var o = w(this._fragmentFiber) ? t.parentElement : a;
    if (o == null)
      return Node.DOCUMENT_POSITION_DISCONNECTED;
    a = o.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_CONTAINED_BY, o = o.compareDocumentPosition(i) & Node.DOCUMENT_POSITION_CONTAINED_BY;
    var f = t.compareDocumentPosition(e), p = i.compareDocumentPosition(e), S = f & Node.DOCUMENT_POSITION_CONTAINED_BY || p & Node.DOCUMENT_POSITION_CONTAINED_BY;
    return p = a && o && f & Node.DOCUMENT_POSITION_FOLLOWING && p & Node.DOCUMENT_POSITION_PRECEDING, t = a && t === e || o && i === e || S || p ? Node.DOCUMENT_POSITION_CONTAINED_BY : !a && t === e || !o && i === e ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : f, t & Node.DOCUMENT_POSITION_DISCONNECTED || t & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || C1(
      t,
      this._fragmentFiber,
      n[0],
      n[n.length - 1],
      e
    ) ? t : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
  };
  function C1(e, t, n, a, i) {
    var o = Al(i);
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
        return o = i.ownerDocument, i === o || i === o.documentElement || i === o.body;
      e: {
        for (o = t, t = E(t); o !== null; ) {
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
    return e & Node.DOCUMENT_POSITION_PRECEDING ? ((t = !!o) && !(t = o === n) && (t = Y(
      n,
      o,
      N
    ), t === null ? t = !1 : (h(
      t,
      !0,
      X,
      o,
      n
    ), o = U, U = null, t = o !== null)), t) : e & Node.DOCUMENT_POSITION_FOLLOWING ? ((t = !!o) && !(t = o === a) && (t = Y(
      a,
      o,
      N
    ), t === null ? t = !1 : (h(
      t,
      !0,
      W,
      o,
      a
    ), o = U, Q = U = null, t = o !== null)), t) : !1;
  }
  function $m(e, t) {
    var n = e.ownerDocument.createRange();
    n.selectNodeContents(e), e = n.getBoundingClientRect(), window.scrollTo(
      window.scrollX + e.left,
      t ? window.scrollY + e.top : window.scrollY + e.bottom - window.innerHeight
    );
  }
  Bt.prototype.scrollIntoView = function(e) {
    if (typeof e == "object") throw Error(r(566));
    var t = [];
    h(
      this._fragmentFiber.child,
      !1,
      Rs,
      t,
      void 0,
      void 0
    );
    var n = e !== !1;
    if (t.length === 0) {
      var a = H(
        this._fragmentFiber
      );
      if (a = n ? a[1] || a[0] || E(this._fragmentFiber) : a[0] || a[1], a === null) return;
      if (a.tag === 6) {
        e = V(a), $m(e, n);
        return;
      }
      if (a = V(a), a.nodeType !== 9) {
        if (a.nodeType === 11) {
          n = "host" in a ? a.host : null, n !== null && n.scrollIntoView(e);
          return;
        }
        a.scrollIntoView(e);
      }
    }
    for (a = n ? t.length - 1 : 0; a !== (n ? -1 : t.length); ) {
      var i = t[a];
      i.tag === 6 ? (i = V(i), $m(i, n)) : V(i).scrollIntoView(e), a += n ? -1 : 1;
    }
  };
  function _1(e, t) {
    return e = V(e), km(e, t), !1;
  }
  function km(e, t) {
    e.reactFragments == null && (e.reactFragments = /* @__PURE__ */ new Set()), e.reactFragments.add(t);
  }
  function Jm(e, t) {
    var n = t._eventListeners;
    if (n !== null)
      for (var a = 0; a < n.length; a++) {
        var i = n[a];
        e.addEventListener(
          i.type,
          i.attachedListener,
          Ga(i.optionsOrUseCapture)
        );
      }
    e.nodeType !== 3 && (n = t._observers, n !== null && n.forEach(function(o) {
      for (var f = 0, p = 0; p < ln.length; p++) {
        var S = ln[p];
        (S.fragmentInstance !== t || S.observer !== o || S.instance !== e) && (ln[f++] = S);
      }
      ln.length = f, o.observe(e);
    }), km(e, t));
  }
  function E1(e, t) {
    var n = t._eventListeners;
    if (n !== null)
      for (var a = 0; a < n.length; a++) {
        var i = n[a];
        e.removeEventListener(
          i.type,
          i.attachedListener,
          Ga(i.optionsOrUseCapture)
        );
      }
    e.nodeType !== 3 && (n = t._observers, n !== null && n.forEach(function(o) {
      typeof o.rootMargin == "string" ? x1(
        t,
        o,
        e
      ) : o.unobserve(e);
    }), e.reactFragments != null && e.reactFragments.delete(t));
  }
  function Os(e) {
    var t = e.firstChild;
    for (t && t.nodeType === 10 && (t = t.nextSibling); t; ) {
      var n = t;
      switch (t = t.nextSibling, n.nodeName) {
        case "HTML":
        case "HEAD":
        case "BODY":
          Os(n), vu(n);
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
  function z1(e, t, n, a) {
    for (; e.nodeType === 1; ) {
      var i = n;
      if (e.nodeName.toLowerCase() !== t.toLowerCase()) {
        if (!a && (e.nodeName !== "INPUT" || e.type !== "hidden"))
          break;
      } else if (a) {
        if (!e[ii])
          switch (t) {
            case "meta":
              if (!e.hasAttribute("itemprop")) break;
              return e;
            case "link":
              if (o = e.getAttribute("rel"), o === "stylesheet" && e.hasAttribute("data-precedence"))
                break;
              if (o !== i.rel || e.getAttribute("href") !== (i.href == null || i.href === "" ? null : i.href) || e.getAttribute("crossorigin") !== (i.crossOrigin == null ? null : i.crossOrigin) || e.getAttribute("title") !== (i.title == null ? null : i.title))
                break;
              return e;
            case "style":
              if (e.hasAttribute("data-precedence")) break;
              return e;
            case "script":
              if (o = e.getAttribute("src"), (o !== (i.src == null ? null : i.src) || e.getAttribute("type") !== (i.type == null ? null : i.type) || e.getAttribute("crossorigin") !== (i.crossOrigin == null ? null : i.crossOrigin)) && o && e.hasAttribute("async") && !e.hasAttribute("itemprop"))
                break;
              return e;
            default:
              return e;
          }
      } else if (t === "input" && e.type === "hidden") {
        var o = i.name == null ? null : "" + i.name;
        if (i.type === "hidden" && e.getAttribute("name") === o)
          return e;
      } else return e;
      if (e = $t(e.nextSibling), e === null) break;
    }
    return null;
  }
  function R1(e, t, n) {
    if (t === "") return null;
    for (; e.nodeType !== 3; )
      if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !n || (e = $t(e.nextSibling), e === null)) return null;
    return e;
  }
  function Pm(e, t) {
    for (; e.nodeType !== 8; )
      if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !t || (e = $t(e.nextSibling), e === null)) return null;
    return e;
  }
  function ws(e) {
    return e.data === "$?" || e.data === "$~";
  }
  function Ds(e) {
    return e.data === "$!" || e.data === "$?" && e.ownerDocument.readyState !== "loading";
  }
  function T1(e, t) {
    var n = e.ownerDocument;
    if (e.data === "$~") e._reactRetry = t;
    else if (e.data !== "$?" || n.readyState !== "loading")
      t();
    else {
      var a = function() {
        t(), n.removeEventListener("DOMContentLoaded", a);
      };
      n.addEventListener("DOMContentLoaded", a), e._reactRetry = a;
    }
  }
  function $t(e) {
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
  var As = null;
  function Wm(e) {
    e = e.nextSibling;
    for (var t = 0; e; ) {
      if (e.nodeType === 8) {
        var n = e.data;
        if (n === "/$" || n === "/&") {
          if (t === 0)
            return $t(e.nextSibling);
          t--;
        } else
          n !== "$" && n !== "$!" && n !== "$?" && n !== "$~" && n !== "&" || t++;
      }
      e = e.nextSibling;
    }
    return null;
  }
  function ev(e) {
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
  function O1(e, t) {
    function n() {
      a = !0;
    }
    if (e.ownerDocument.activeElement === e) return !0;
    var a = !1;
    try {
      e.ownerDocument.addEventListener("focus", n, !0), (e.focus || HTMLElement.prototype.focus).call(e, t);
    } finally {
      e.ownerDocument.removeEventListener("focus", n, !0);
    }
    return a;
  }
  function w1(e) {
    Gm(function() {
      Gm(function(t) {
        return e(t);
      });
    });
  }
  function tv(e, t, n) {
    switch (t = qi(n), e) {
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
  function nv(e, t, n) {
    for (var a in n) {
      var i = n[a];
      n.hasOwnProperty(a) && i != null && Me(e, t, a, null, a1, i);
    }
    n.dangerouslySetInnerHTML != null && (e.textContent = ""), e.onclick === fn && (e.onclick = null), vu(e);
  }
  function Ms(e) {
    for (var t = e.attributes; t.length; )
      e.removeAttributeNode(t[0]);
    vu(e);
  }
  var kt = /* @__PURE__ */ new Map(), lv = /* @__PURE__ */ new Set();
  function Ki(e) {
    if (typeof e.getRootNode == "function") {
      var t = e.getRootNode();
      if (t.nodeType === 9 || t.nodeType === 11) return t;
    }
    return e.nodeType === 9 ? e : e.ownerDocument;
  }
  var Gn = ue.d;
  ue.d = {
    f: D1,
    r: A1,
    D: M1,
    C: N1,
    L: j1,
    m: H1,
    X: V1,
    S: U1,
    M: L1
  };
  function D1() {
    var e = Gn.f(), t = xo();
    return e || t;
  }
  function A1(e) {
    var t = ia(e);
    t !== null && t.tag === 5 && t.type === "form" ? ip(t) : Gn.r(e);
  }
  var qa = typeof document > "u" ? null : document;
  function av(e, t, n) {
    var a = qa;
    if (a && typeof t == "string" && t) {
      var i = Kt(t);
      i = 'link[rel="' + e + '"][href="' + i + '"]', typeof n == "string" && (i += '[crossorigin="' + n + '"]'), lv.has(i) || (lv.add(i), e = { rel: e, crossOrigin: n, href: t }, a.querySelector(i) === null && (t = a.createElement("link"), st(t, "link", e), tt(t), a.head.appendChild(t)));
    }
  }
  function M1(e) {
    Gn.D(e), av("dns-prefetch", e, null);
  }
  function N1(e, t) {
    Gn.C(e, t), av("preconnect", e, t);
  }
  function j1(e, t, n) {
    Gn.L(e, t, n);
    var a = qa;
    if (a && e && t) {
      var i = 'link[rel="preload"][as="' + Kt(t) + '"]';
      t === "image" && n && n.imageSrcSet ? (i += '[imagesrcset="' + Kt(
        n.imageSrcSet
      ) + '"]', typeof n.imageSizes == "string" && (i += '[imagesizes="' + Kt(
        n.imageSizes
      ) + '"]')) : i += '[href="' + Kt(e) + '"]';
      var o = i;
      switch (t) {
        case "style":
          o = Ka(e);
          break;
        case "script":
          o = Ya(e);
      }
      if (!(kt.has(o) || (e = q(
        {
          rel: "preload",
          href: t === "image" && n && n.imageSrcSet ? void 0 : e,
          as: t
        },
        n
      ), kt.set(o, e), a.querySelector(i) !== null || t === "style" && a.querySelector(Yi(o)) || t === "script" && a.querySelector(Xi(o))))) {
        var f = a.createElement("link");
        st(f, "link", e), t === "style" && (f[mu] = !0, f.onload = f.onerror = function() {
          hd(f);
        }), tt(f), a.head.appendChild(f);
      }
    }
  }
  function H1(e, t) {
    Gn.m(e, t);
    var n = qa;
    if (n && e) {
      var a = t && typeof t.as == "string" ? t.as : "script", i = 'link[rel="modulepreload"][as="' + Kt(a) + '"][href="' + Kt(e) + '"]', o = i;
      switch (a) {
        case "audioworklet":
        case "paintworklet":
        case "serviceworker":
        case "sharedworker":
        case "worker":
        case "script":
          o = Ya(e);
      }
      if (!kt.has(o) && (e = q({ rel: "modulepreload", href: e }, t), kt.set(o, e), n.querySelector(i) === null)) {
        switch (a) {
          case "audioworklet":
          case "paintworklet":
          case "serviceworker":
          case "sharedworker":
          case "worker":
          case "script":
            if (n.querySelector(Xi(o)))
              return;
        }
        a = n.createElement("link"), st(a, "link", e), tt(a), n.head.appendChild(a);
      }
    }
  }
  function U1(e, t, n) {
    Gn.S(e, t, n);
    var a = qa;
    if (a && e) {
      var i = ua(a).hoistableStyles, o = Ka(e);
      t = t || "default";
      var f = i.get(o);
      if (!f) {
        var p = { loading: 0, preload: null };
        if (f = a.querySelector(
          Yi(o)
        ))
          p.loading = 5;
        else {
          e = q(
            { rel: "stylesheet", href: e, "data-precedence": t },
            n
          ), (n = kt.get(o)) && Ns(e, n);
          var S = f = a.createElement("link");
          tt(S), st(S, "link", e), S._p = new Promise(function(O, M) {
            S.onload = O, S.onerror = M;
          }), S.addEventListener("load", function() {
            p.loading |= 1;
          }), S.addEventListener("error", function() {
            p.loading |= 2;
          }), p.loading |= 4, To(f, t, a);
        }
        f = {
          type: "stylesheet",
          instance: f,
          count: 1,
          state: p
        }, i.set(o, f);
      }
    }
  }
  function V1(e, t) {
    Gn.X(e, t);
    var n = qa;
    if (n && e) {
      var a = ua(n).hoistableScripts, i = Ya(e), o = a.get(i);
      o || (o = n.querySelector(Xi(i)), o || (e = q({ src: e, async: !0 }, t), (t = kt.get(i)) && js(e, t), o = n.createElement("script"), tt(o), st(o, "link", e), n.head.appendChild(o)), o = {
        type: "script",
        instance: o,
        count: 1,
        state: null
      }, a.set(i, o));
    }
  }
  function L1(e, t) {
    Gn.M(e, t);
    var n = qa;
    if (n && e) {
      var a = ua(n).hoistableScripts, i = Ya(e), o = a.get(i);
      o || (o = n.querySelector(Xi(i)), o || (e = q({ src: e, async: !0, type: "module" }, t), (t = kt.get(i)) && js(e, t), o = n.createElement("script"), tt(o), st(o, "link", e), n.head.appendChild(o)), o = {
        type: "script",
        instance: o,
        count: 1,
        state: null
      }, a.set(i, o));
    }
  }
  function iv(e, t, n, a) {
    var i = (i = kn.current) ? Ki(i) : null;
    if (!i) throw Error(r(446));
    switch (e) {
      case "meta":
      case "title":
        return null;
      case "style":
        return typeof n.precedence == "string" && typeof n.href == "string" ? (n = Ka(n.href), t = ua(
          i
        ).hoistableStyles, a = t.get(n), a || (a = {
          type: "style",
          instance: null,
          count: 0,
          state: null
        }, t.set(n, a)), a) : { type: "void", instance: null, count: 0, state: null };
      case "link":
        if (n.rel === "stylesheet" && typeof n.href == "string" && typeof n.precedence == "string") {
          e = Ka(n.href);
          var o = ua(
            i
          ).hoistableStyles, f = o.get(e);
          if (f || (i = i.ownerDocument || i, f = {
            type: "stylesheet",
            instance: null,
            count: 0,
            state: { loading: 0, preload: null }
          }, o.set(e, f), (o = i.querySelector(
            Yi(e)
          )) ? o._p || (f.instance = o, f.state.loading = 5) : (o = kt.get(e), o || (o = {
            rel: "preload",
            as: "style",
            href: n.href,
            crossOrigin: n.crossOrigin,
            integrity: n.integrity,
            media: n.media,
            hrefLang: n.hrefLang,
            referrerPolicy: n.referrerPolicy
          }, kt.set(e, o)), B1(
            i,
            e,
            o,
            f.state
          ))), t && a === null)
            throw Error(r(528, ""));
          return f;
        }
        if (t && a !== null)
          throw Error(r(529, ""));
        return null;
      case "script":
        return t = n.async, n = n.src, typeof n == "string" && t && typeof t != "function" && typeof t != "symbol" ? (n = Ya(n), t = ua(
          i
        ).hoistableScripts, a = t.get(n), a || (a = {
          type: "script",
          instance: null,
          count: 0,
          state: null
        }, t.set(n, a)), a) : { type: "void", instance: null, count: 0, state: null };
      default:
        throw Error(r(444, e));
    }
  }
  function Ka(e) {
    return 'href="' + Kt(e) + '"';
  }
  function Yi(e) {
    return 'link[rel="stylesheet"][' + e + "]";
  }
  function uv(e) {
    return q({}, e, {
      "data-precedence": e.precedence,
      precedence: null
    });
  }
  function B1(e, t, n, a) {
    if (t = e.querySelector(
      'link[rel="preload"][as="style"][' + t + "]"
    )) {
      if (t[mu] !== !0) {
        a.loading = 1;
        return;
      }
    } else
      t = e.createElement("link"), t[mu] = !0, t.onload = t.onerror = hd.bind(null, t), st(t, "link", n), tt(t), e.head.appendChild(t);
    a.preload = t, t.addEventListener("load", function() {
      return a.loading |= 1;
    }), t.addEventListener("error", function() {
      return a.loading |= 2;
    });
  }
  function Ya(e) {
    return '[src="' + Kt(e) + '"]';
  }
  function Xi(e) {
    return "script[async]" + e;
  }
  function ov(e, t, n) {
    if (t.count++, t.instance === null)
      switch (t.type) {
        case "style":
          var a = e.querySelector(
            'style[data-href~="' + Kt(n.href) + '"]'
          );
          if (a)
            return t.instance = a, tt(a), a;
          var i = q({}, n, {
            "data-href": n.href,
            "data-precedence": n.precedence,
            href: null,
            precedence: null
          });
          return a = (e.ownerDocument || e).createElement(
            "style"
          ), tt(a), st(a, "style", i), To(a, n.precedence, e), t.instance = a;
        case "stylesheet":
          i = Ka(n.href);
          var o = e.querySelector(
            Yi(i)
          );
          if (o)
            return t.state.loading |= 4, t.instance = o, tt(o), o;
          a = uv(n), (i = kt.get(i)) && Ns(a, i), o = (e.ownerDocument || e).createElement("link"), tt(o);
          var f = o;
          return f._p = new Promise(function(p, S) {
            f.onload = p, f.onerror = S;
          }), st(o, "link", a), t.state.loading |= 4, To(o, n.precedence, e), t.instance = o;
        case "script":
          return o = Ya(n.src), (i = e.querySelector(
            Xi(o)
          )) ? (t.instance = i, tt(i), i) : (a = n, (i = kt.get(o)) && (a = q({}, n), js(a, i)), e = e.ownerDocument || e, i = e.createElement("script"), tt(i), st(i, "link", a), e.head.appendChild(i), t.instance = i);
        case "void":
          return null;
        default:
          throw Error(r(443, t.type));
      }
    else
      t.type === "stylesheet" && (t.state.loading & 4) === 0 && (a = t.instance, t.state.loading |= 4, To(a, n.precedence, e));
    return t.instance;
  }
  function To(e, t, n) {
    for (var a = n.querySelectorAll(
      'link[rel="stylesheet"][data-precedence],style[data-precedence]'
    ), i = a.length ? a[a.length - 1] : null, o = i, f = 0; f < a.length; f++) {
      var p = a[f];
      if (p.dataset.precedence === t) o = p;
      else if (o !== i) break;
    }
    o ? o.parentNode.insertBefore(e, o.nextSibling) : (t = n.nodeType === 9 ? n.head : n, t.insertBefore(e, t.firstChild));
  }
  function Ns(e, t) {
    e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.title == null && (e.title = t.title);
  }
  function js(e, t) {
    e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.integrity == null && (e.integrity = t.integrity);
  }
  var Oo = null;
  function rv(e, t, n) {
    if (Oo === null) {
      var a = /* @__PURE__ */ new Map(), i = Oo = /* @__PURE__ */ new Map();
      i.set(n, a);
    } else
      i = Oo, a = i.get(n), a || (a = /* @__PURE__ */ new Map(), i.set(n, a));
    if (a.has(e)) return a;
    for (a.set(e, null), n = n.getElementsByTagName(e), i = 0; i < n.length; i++) {
      var o = n[i];
      if (!(o[ii] || o[it] || e === "link" && o.getAttribute("rel") === "stylesheet") && o.namespaceURI !== "http://www.w3.org/2000/svg") {
        var f = o.getAttribute(t) || "";
        f = e + f;
        var p = a.get(f);
        p ? p.push(o) : a.set(f, [o]);
      }
    }
    return a;
  }
  function Hs(e, t, n) {
    e = e.ownerDocument || e, e.head.insertBefore(
      n,
      t === "title" ? e.querySelector("head > title") : null
    );
  }
  function G1(e, t, n) {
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
  function cv(e, t) {
    return e === "img" && t.src != null && t.src !== "" && t.onLoad == null && t.loading !== "lazy";
  }
  function sv(e) {
    return !(e.type === "stylesheet" && (e.state.loading & 3) === 0);
  }
  function fv(e) {
    return (e.width || 100) * (e.height || 100) * (typeof devicePixelRatio == "number" ? devicePixelRatio : 1) * 0.25;
  }
  function dv(e, t) {
    typeof t.decode == "function" && (e.imgCount++, t.complete || (e.imgBytes += fv(t), e.suspenseyImages.push(t)), e = Y1.bind(e), t.decode().then(e, e));
  }
  function q1(e, t, n, a) {
    if (n.type === "stylesheet" && (typeof a.media != "string" || matchMedia(a.media).matches !== !1) && (n.state.loading & 4) === 0) {
      if (n.instance === null) {
        var i = Ka(a.href), o = t.querySelector(
          Yi(i)
        );
        if (o) {
          t = o._p, t !== null && typeof t == "object" && typeof t.then == "function" && (e.count++, e = Qi.bind(e), t.then(e, e)), n.state.loading |= 4, n.instance = o, tt(o);
          return;
        }
        o = t.ownerDocument || t, a = uv(a), (i = kt.get(i)) && Ns(a, i), o = o.createElement("link"), tt(o);
        var f = o;
        f._p = new Promise(function(p, S) {
          f.onload = p, f.onerror = S;
        }), st(o, "link", a), n.instance = o;
      }
      e.stylesheets === null && (e.stylesheets = /* @__PURE__ */ new Map()), e.stylesheets.set(n, t), (t = n.state.preload) && (n.state.loading & 3) === 0 && (e.count++, n = Qi.bind(e), t.addEventListener("load", n), t.addEventListener("error", n));
    }
  }
  var wo = 0;
  function K1(e, t) {
    return e.stylesheets && e.count === 0 && Ao(e, e.stylesheets), 0 < e.count || 0 < e.imgCount ? function(n) {
      var a = setTimeout(function() {
        if (e.stylesheets && Ao(e, e.stylesheets), e.unsuspend) {
          var o = e.unsuspend;
          e.unsuspend = null, o();
        }
      }, 6e4 + t);
      0 < e.imgBytes && wo === 0 && (wo = 62500 * u1());
      var i = setTimeout(
        function() {
          if (e.waitingForImages = !1, e.count === 0 && (e.stylesheets && Ao(e, e.stylesheets), e.unsuspend)) {
            var o = e.unsuspend;
            e.unsuspend = null, o();
          }
        },
        (e.imgBytes > wo ? 50 : 800) + t
      );
      return e.unsuspend = n, function() {
        e.unsuspend = null, clearTimeout(a), clearTimeout(i);
      };
    } : null;
  }
  function gv(e) {
    if (e.count === 0 && (e.imgCount === 0 || !e.waitingForImages)) {
      if (e.stylesheets) Ao(e, e.stylesheets);
      else if (e.unsuspend) {
        var t = e.unsuspend;
        e.unsuspend = null, t();
      }
    }
  }
  function Qi() {
    this.count--, gv(this);
  }
  function Y1() {
    this.imgCount--, gv(this);
  }
  var Do = null;
  function Ao(e, t) {
    e.stylesheets = null, e.unsuspend !== null && (e.count++, Do = /* @__PURE__ */ new Map(), t.forEach(X1, e), Do = null, Qi.call(e));
  }
  function X1(e, t) {
    if (!(t.state.loading & 4)) {
      var n = Do.get(e);
      if (n) var a = n.get(null);
      else {
        n = /* @__PURE__ */ new Map(), Do.set(e, n);
        for (var i = e.querySelectorAll(
          "link[data-precedence],style[data-precedence]"
        ), o = 0; o < i.length; o++) {
          var f = i[o];
          (f.nodeName === "LINK" || f.getAttribute("media") !== "not all") && (n.set(f.dataset.precedence, f), a = f);
        }
        a && n.set(null, a);
      }
      i = t.instance, f = i.getAttribute("data-precedence"), o = n.get(f) || a, o === a && n.set(null, i), n.set(f, i), this.count++, a = Qi.bind(this), i.addEventListener("load", a), i.addEventListener("error", a), o ? o.parentNode.insertBefore(i, o.nextSibling) : (e = e.nodeType === 9 ? e.head : e, e.insertBefore(i, e.firstChild)), t.state.loading |= 4;
    }
  }
  var Xa = {
    $$typeof: je,
    Provider: null,
    Consumer: null,
    _currentValue: Ot,
    _currentValue2: Ot,
    _threadCount: 0
  };
  function Q1(e, t, n, a, i, o, f, p, S) {
    this.tag = 1, this.containerInfo = e, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = mr(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = mr(0), this.hiddenUpdates = mr(null), this.identifierPrefix = a, this.onUncaughtError = i, this.onCaughtError = o, this.onRecoverableError = f, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = S, this.transitionTypes = null, this.incompleteTransitions = /* @__PURE__ */ new Map();
  }
  function pv(e, t, n, a, i, o, f, p, S, O, M, B) {
    return e = new Q1(
      e,
      t,
      n,
      f,
      S,
      O,
      M,
      B,
      p
    ), t = 1, o === !0 && (t |= 24), o = _t(3, null, null, t), e.current = o, o.stateNode = e, t = kr(), t.refCount++, e.pooledCache = t, t.refCount++, o.memoizedState = {
      element: a,
      isDehydrated: n,
      cache: t
    }, ec(o), e;
  }
  function mv(e) {
    return e ? (e = va, e) : va;
  }
  function vv(e, t, n, a, i, o) {
    i = mv(i), a.context === null ? a.context = i : a.pendingContext = i, a = ol(t), a.payload = { element: n }, o = o === void 0 ? null : o, o !== null && (a.callback = o), n = rl(e, a, t), n !== null && (Tt(n, e, t), Ci(n, e, t));
  }
  function hv(e, t) {
    if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
      var n = e.retryLane;
      e.retryLane = n !== 0 && n < t ? n : t;
    }
  }
  function Us(e, t) {
    hv(e, t), (e = e.alternate) && hv(e, t);
  }
  function yv(e) {
    if (e.tag === 13 || e.tag === 31) {
      var t = Hl(e, 67108864);
      t !== null && Tt(t, e, 67108864), Us(e, 67108864);
    }
  }
  function Sv(e) {
    if (e.tag === 13 || e.tag === 31) {
      var t = Lt();
      t = vr(t);
      var n = Hl(e, t);
      n !== null && Tt(n, e, t), Us(e, t);
    }
  }
  var Qa = !0;
  function Z1(e, t, n, a) {
    var i = ee.T;
    ee.T = null;
    var o = ue.p;
    try {
      ue.p = 2, Vs(e, t, n, a);
    } finally {
      ue.p = o, ee.T = i;
    }
  }
  function F1(e, t, n, a) {
    var i = ee.T;
    ee.T = null;
    var o = ue.p;
    try {
      ue.p = 8, Vs(e, t, n, a);
    } finally {
      ue.p = o, ee.T = i;
    }
  }
  function Vs(e, t, n, a) {
    if (Qa) {
      var i = Ls(a);
      if (i === null)
        ys(
          e,
          t,
          a,
          Mo,
          n
        ), bv(e, a);
      else if ($1(
        i,
        e,
        t,
        n,
        a
      ))
        a.stopPropagation();
      else if (bv(e, a), t & 4 && -1 < I1.indexOf(e)) {
        for (; i !== null; ) {
          var o = ia(i);
          if (o !== null)
            switch (o.tag) {
              case 3:
                if (o = o.stateNode, o.current.memoizedState.isDehydrated) {
                  var f = Dl(o.pendingLanes);
                  if (f !== 0) {
                    var p = o;
                    for (p.pendingLanes |= 2, p.entangledLanes |= 2; f; ) {
                      var S = 1 << 31 - At(f);
                      p.entanglements[1] |= S, f &= ~S;
                    }
                    bn(o), (Oe & 6) === 0 && (ho = wt() + 500, Li(0));
                  }
                }
                break;
              case 31:
              case 13:
                p = Hl(o, 2), p !== null && Tt(p, o, 2), xo(), Us(o, 2);
            }
          if (o = Ls(a), o === null && ys(
            e,
            t,
            a,
            Mo,
            n
          ), o === i) break;
          i = o;
        }
        i !== null && a.stopPropagation();
      } else
        ys(
          e,
          t,
          a,
          null,
          n
        );
    }
  }
  function Ls(e) {
    return e = _r(e), Bs(e);
  }
  var Mo = null;
  function Bs(e) {
    if (Mo = null, e = Al(e), e !== null) {
      var t = d(e);
      if (t === null) e = null;
      else {
        var n = t.tag;
        if (n === 13) {
          if (e = g(t), e !== null) return e;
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
    return Mo = e, null;
  }
  function xv(e) {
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
        switch (u0()) {
          case id:
            return 2;
          case ud:
            return 8;
          case su:
          case o0:
            return 32;
          case od:
            return 268435456;
          default:
            return 32;
        }
      default:
        return 32;
    }
  }
  var Gs = !1, xl = null, bl = null, Cl = null, Zi = /* @__PURE__ */ new Map(), Fi = /* @__PURE__ */ new Map(), _l = [], I1 = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(
    " "
  );
  function bv(e, t) {
    switch (e) {
      case "focusin":
      case "focusout":
        xl = null;
        break;
      case "dragenter":
      case "dragleave":
        bl = null;
        break;
      case "mouseover":
      case "mouseout":
        Cl = null;
        break;
      case "pointerover":
      case "pointerout":
        Zi.delete(t.pointerId);
        break;
      case "gotpointercapture":
      case "lostpointercapture":
        Fi.delete(t.pointerId);
    }
  }
  function Ii(e, t, n, a, i, o) {
    return e === null || e.nativeEvent !== o ? (e = {
      blockedOn: t,
      domEventName: n,
      eventSystemFlags: a,
      nativeEvent: o,
      targetContainers: [i]
    }, t !== null && (t = ia(t), t !== null && yv(t)), e) : (e.eventSystemFlags |= a, t = e.targetContainers, i !== null && t.indexOf(i) === -1 && t.push(i), e);
  }
  function $1(e, t, n, a, i) {
    switch (t) {
      case "focusin":
        return xl = Ii(
          xl,
          e,
          t,
          n,
          a,
          i
        ), !0;
      case "dragenter":
        return bl = Ii(
          bl,
          e,
          t,
          n,
          a,
          i
        ), !0;
      case "mouseover":
        return Cl = Ii(
          Cl,
          e,
          t,
          n,
          a,
          i
        ), !0;
      case "pointerover":
        var o = i.pointerId;
        return Zi.set(
          o,
          Ii(
            Zi.get(o) || null,
            e,
            t,
            n,
            a,
            i
          )
        ), !0;
      case "gotpointercapture":
        return o = i.pointerId, Fi.set(
          o,
          Ii(
            Fi.get(o) || null,
            e,
            t,
            n,
            a,
            i
          )
        ), !0;
    }
    return !1;
  }
  function Cv(e) {
    var t = Al(e.target);
    if (t !== null) {
      var n = d(t);
      if (n !== null) {
        if (t = n.tag, t === 13) {
          if (t = g(n), t !== null) {
            e.blockedOn = t, pd(e.priority, function() {
              Sv(n);
            });
            return;
          }
        } else if (t === 31) {
          if (t = v(n), t !== null) {
            e.blockedOn = t, pd(e.priority, function() {
              Sv(n);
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
  function No(e) {
    if (e.blockedOn !== null) return !1;
    for (var t = e.targetContainers; 0 < t.length; ) {
      var n = Ls(e.nativeEvent);
      if (n === null) {
        n = e.nativeEvent;
        var a = new n.constructor(
          n.type,
          n
        );
        Cr = a, n.target.dispatchEvent(a), Cr = null;
      } else
        return t = ia(n), t !== null && yv(t), e.blockedOn = n, !1;
      t.shift();
    }
    return !0;
  }
  function _v(e, t, n) {
    No(e) && n.delete(t);
  }
  function k1() {
    Gs = !1, xl !== null && No(xl) && (xl = null), bl !== null && No(bl) && (bl = null), Cl !== null && No(Cl) && (Cl = null), Zi.forEach(_v), Fi.forEach(_v);
  }
  function jo(e, t) {
    e.blockedOn === t && (e.blockedOn = null, Gs || (Gs = !0, l.unstable_scheduleCallback(
      l.unstable_NormalPriority,
      k1
    )));
  }
  var Ho = null;
  function Ev(e) {
    Ho !== e && (Ho = e, l.unstable_scheduleCallback(
      l.unstable_NormalPriority,
      function() {
        Ho === e && (Ho = null);
        for (var t = 0; t < e.length; t += 3) {
          var n = e[t], a = e[t + 1], i = e[t + 2];
          if (typeof a != "function") {
            if (Bs(a || n) === null)
              continue;
            break;
          }
          var o = ia(n);
          o !== null && (e.splice(t, 3), t -= 3, bc(
            o,
            {
              pending: !0,
              data: i,
              method: n.method,
              action: a
            },
            a,
            i
          ));
        }
      }
    ));
  }
  function Za(e) {
    function t(S) {
      return jo(S, e);
    }
    xl !== null && jo(xl, e), bl !== null && jo(bl, e), Cl !== null && jo(Cl, e), Zi.forEach(t), Fi.forEach(t);
    for (var n = 0; n < _l.length; n++) {
      var a = _l[n];
      a.blockedOn === e && (a.blockedOn = null);
    }
    for (; 0 < _l.length && (n = _l[0], n.blockedOn === null); )
      Cv(n), n.blockedOn === null && _l.shift();
    if (n = (e.ownerDocument || e).$$reactFormReplay, n != null)
      for (a = 0; a < n.length; a += 3) {
        var i = n[a], o = n[a + 1], f = i[Ct] || null;
        if (typeof o == "function")
          f || Ev(n);
        else if (f) {
          var p = null;
          if (o && o.hasAttribute("formAction")) {
            if (i = o, f = o[Ct] || null)
              p = f.formAction;
            else if (Bs(i) !== null) continue;
          } else p = f.action;
          typeof p == "function" ? n[a + 1] = p : (n.splice(a, 3), a -= 3), Ev(n);
        }
      }
  }
  function zv() {
    function e(o) {
      o.canIntercept && o.info === "react-transition" && o.intercept({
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
      i !== null && (i(), i = null), a || setTimeout(n, 20);
    }
    function n() {
      if (!a && !navigation.transition) {
        var o = navigation.currentEntry;
        o && o.url != null && navigation.navigate(o.url, {
          state: o.getState(),
          info: "react-transition",
          history: "replace"
        });
      }
    }
    if (typeof navigation == "object") {
      var a = !1, i = null;
      return navigation.addEventListener("navigate", e), navigation.addEventListener("navigatesuccess", t), navigation.addEventListener("navigateerror", t), setTimeout(n, 100), function() {
        a = !0, navigation.removeEventListener("navigate", e), navigation.removeEventListener("navigatesuccess", t), navigation.removeEventListener("navigateerror", t), i !== null && (i(), i = null);
      };
    }
  }
  function qs(e) {
    this._internalRoot = e;
  }
  Uo.prototype.render = qs.prototype.render = function(e) {
    var t = this._internalRoot;
    if (t === null) throw Error(r(409));
    var n = t.current, a = Lt();
    vv(n, a, e, t, null, null);
  }, Uo.prototype.unmount = qs.prototype.unmount = function() {
    var e = this._internalRoot;
    if (e !== null) {
      this._internalRoot = null;
      var t = e.containerInfo;
      vv(e.current, 2, null, e, null, null), xo(), t[aa] = null;
    }
  };
  function Uo(e) {
    this._internalRoot = e;
  }
  Uo.prototype.unstable_scheduleHydration = function(e) {
    if (e) {
      var t = gd();
      e = { blockedOn: null, target: e, priority: t };
      for (var n = 0; n < _l.length && t !== 0 && t < _l[n].priority; n++) ;
      _l.splice(n, 0, e), n === 0 && Cv(e);
    }
  };
  var Rv = u.version;
  if (Rv !== "19.3.1")
    throw Error(
      r(
        527,
        Rv,
        "19.3.1"
      )
    );
  ue.findDOMNode = function(e) {
    var t = e._reactInternals;
    if (t === void 0)
      throw typeof e.render == "function" ? Error(r(188)) : (e = Object.keys(e).join(","), Error(r(268, e)));
    return e = b(t), e = e !== null ? C(e) : null, e = e === null ? null : e.stateNode, e;
  };
  var J1 = {
    bundleType: 0,
    version: "19.3.1",
    rendererPackageName: "react-dom",
    currentDispatcherRef: ee,
    reconcilerVersion: "19.3.1"
  };
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
    var Vo = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!Vo.isDisabled && Vo.supportsFiber)
      try {
        ni = Vo.inject(
          J1
        ), Dt = Vo;
      } catch {
      }
  }
  return ki.createRoot = function(e, t) {
    if (!s(e)) throw Error(r(299));
    var n = !1, a = "", i = mp, o = vp, f = hp;
    return t != null && (t.unstable_strictMode === !0 && (n = !0), t.identifierPrefix !== void 0 && (a = t.identifierPrefix), t.onUncaughtError !== void 0 && (i = t.onUncaughtError), t.onCaughtError !== void 0 && (o = t.onCaughtError), t.onRecoverableError !== void 0 && (f = t.onRecoverableError)), t = pv(
      e,
      1,
      !1,
      null,
      null,
      n,
      a,
      null,
      i,
      o,
      f,
      zv
    ), e[aa] = t.current, hs(e), new qs(t);
  }, ki.hydrateRoot = function(e, t, n) {
    if (!s(e)) throw Error(r(299));
    var a = !1, i = "", o = mp, f = vp, p = hp, S = null;
    return n != null && (n.unstable_strictMode === !0 && (a = !0), n.identifierPrefix !== void 0 && (i = n.identifierPrefix), n.onUncaughtError !== void 0 && (o = n.onUncaughtError), n.onCaughtError !== void 0 && (f = n.onCaughtError), n.onRecoverableError !== void 0 && (p = n.onRecoverableError), n.formState !== void 0 && (S = n.formState)), t = pv(
      e,
      1,
      !0,
      t,
      n ?? null,
      a,
      i,
      S,
      o,
      f,
      p,
      zv
    ), t.context = mv(null), n = t.current, a = Lt(), a = vr(a), i = ol(a), i.callback = null, rl(n, i, a), n = a, t.current.lanes = n, ai(t, n), bn(t), e[aa] = t.current, hs(e), new Uo(t);
  }, ki.version = "19.3.1", ki;
}
var Uv;
function rx() {
  if (Uv) return Ys.exports;
  Uv = 1;
  function l() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(l);
      } catch (u) {
        console.error(u);
      }
  }
  return l(), Ys.exports = ox(), Ys.exports;
}
var cx = rx();
const sx = "/*! tailwindcss v4.3.5 | MIT License | https://tailwindcss.com */@layer utilities;:where(.pi-page,.pi-dialog,.pi-drawer,.pi-alert-dialog),:where(.pi-page,.pi-dialog,.pi-drawer,.pi-alert-dialog) *{box-sizing:border-box}:where(.pi-page,.pi-dialog,.pi-drawer,.pi-alert-dialog){--pi-canvas:#f5f6f8;--pi-surface:#fff;--pi-muted:#f8f9fb;--pi-text:#17191c;--pi-secondary:#60656f;--pi-tertiary:#8a9099;--pi-divider:#e2e5e9;--pi-divider-strong:#cbd0d7;--pi-action:#2457d6;--pi-action-hover:#1e49b5;--pi-selection:#eaf0ff;--pi-focus:#7ea2ff;--pi-success:#137a50;--pi-success-bg:#eaf7f1;--pi-warning:#a15c08;--pi-warning-bg:#fff5e5;--pi-danger:#b6362e;--pi-danger-bg:#fff0ef;color:var(--pi-text);font-family:Inter,-apple-system,BlinkMacSystemFont,SF Pro Text,PingFang SC,Hiragino Sans,Yu Gothic UI,Microsoft YaHei,sans-serif;font-size:14px;line-height:1.55}.pi-page{background:var(--pi-canvas);width:min(100%,1540px);min-height:100%;margin:0 auto;padding:28px}.pi-page-header{justify-content:space-between;align-items:flex-start;gap:24px;margin-bottom:20px;display:flex}.pi-page-header h1{letter-spacing:-.02em;margin:1px 0 2px;font-size:24px;font-weight:650;line-height:32px}.pi-eyebrow{color:var(--pi-action);letter-spacing:.09em;text-transform:uppercase;margin:0;font-size:11px;font-weight:700}.pi-page-description{color:var(--pi-secondary);margin:0}.pi-authority{color:#234d9c;background:#f5f8ff;border:1px solid #dce5f9;border-radius:8px;grid-template-columns:auto 1fr auto;align-items:center;gap:12px;min-height:64px;margin-bottom:16px;padding:11px 14px;display:grid}.pi-authority h2,.pi-authority p{margin:0}.pi-authority h2{font-size:13px;font-weight:650}.pi-authority p{color:#4d638b;font-size:12px}.pi-read-only,.pi-current-page{white-space:nowrap;color:var(--pi-secondary);align-items:center;gap:5px;font-size:12px;display:inline-flex}.pi-read-only{color:#355b9c;background:#fff;border:1px solid #dce5f9;border-radius:999px;padding:4px 8px}.pi-workspace{border:1px solid var(--pi-divider);background:var(--pi-surface);border-radius:10px;overflow:visible}.pi-toolbar{border-bottom:1px solid var(--pi-divider);align-items:center;gap:10px;min-height:58px;padding-block:10px;padding-inline:12px;display:flex}.pi-search{border:1px solid var(--pi-divider-strong);max-width:460px;height:36px;color:var(--pi-tertiary);background:var(--pi-surface);border-radius:7px;flex:340px;align-items:center;gap:8px;padding:0 11px;display:flex}.pi-search:focus-within{border-color:var(--pi-action);box-shadow:0 0 0 3px #7ea2ff47}.pi-search input{width:100%;min-width:0;color:var(--pi-text);font:inherit;background:0 0;border:0;outline:0}.pi-search input::-moz-placeholder{color:var(--pi-tertiary)}.pi-search input::placeholder{color:var(--pi-tertiary)}.pi-filter{color:var(--pi-secondary);align-items:center;gap:7px;font-size:12px;display:flex}.pi-input,.pi-select,.pi-textarea{border:1px solid var(--pi-divider-strong);width:100%;color:var(--pi-text);background:var(--pi-surface);font:inherit;border-radius:7px;outline:0;transition:border-color .14s,box-shadow .14s}.pi-input,.pi-select{height:38px;padding:0 10px}.pi-filter .pi-select{width:142px;height:36px}.pi-textarea{resize:vertical;min-height:72px;padding:9px 10px}.pi-input:focus,.pi-select:focus,.pi-textarea:focus{border-color:var(--pi-action);box-shadow:0 0 0 3px #7ea2ff47}.pi-input[aria-invalid=true],.pi-select[aria-invalid=true],.pi-textarea[aria-invalid=true]{border-color:var(--pi-danger)}.pi-code-input,.pi-code{font-variant-numeric:tabular-nums;font-family:SFMono-Regular,Cascadia Code,ui-monospace,monospace}.pi-code-input{overflow-wrap:anywhere}.pi-button{cursor:pointer;white-space:nowrap;border:1px solid var(--pi-divider-strong);min-height:36px;color:var(--pi-text);background:var(--pi-surface);font:inherit;border-radius:7px;justify-content:center;align-items:center;gap:7px;padding-inline:12px;font-size:13px;font-weight:580;transition:background .14s,border-color .14s,color .14s;display:inline-flex}.pi-button:hover:not(:disabled){background:var(--pi-muted);border-color:#aeb5bf}.pi-button:focus-visible,.pi-icon-button:focus-visible,.pi-mobile-card:focus-visible,.pi-table tr:focus-visible,.pi-columns summary:focus-visible{outline-offset:2px;outline:3px solid #7ea2ffa3}.pi-button:disabled{opacity:.48;cursor:not-allowed}.pi-button--primary{border-color:var(--pi-action);color:#fff;background:var(--pi-action)}.pi-button--primary:hover:not(:disabled){border-color:var(--pi-action-hover);background:var(--pi-action-hover)}.pi-button--danger{border-color:var(--pi-danger);color:#fff;background:var(--pi-danger)}.pi-button--danger:hover:not(:disabled){background:#962a24;border-color:#962a24}.pi-button--ghost{color:var(--pi-secondary);background:0 0;border-color:#0000}.pi-columns{position:relative}.pi-columns summary{border:1px solid var(--pi-divider-strong);cursor:pointer;border-radius:7px;align-items:center;gap:7px;height:36px;padding:0 11px;font-size:13px;list-style:none;display:flex}.pi-columns summary::-webkit-details-marker{display:none}.pi-columns-menu{z-index:20;border:1px solid var(--pi-divider);background:var(--pi-surface);border-radius:8px;min-width:190px;padding:8px;display:grid;position:absolute;top:42px;right:0;box-shadow:0 12px 32px #141c2a24}.pi-columns-menu label{cursor:pointer;border-radius:5px;align-items:center;gap:8px;min-height:34px;padding:0 7px;display:flex}.pi-columns-menu label:hover{background:var(--pi-muted)}.pi-current-page{margin-left:auto}.pi-table-region{min-height:330px;overflow-x:auto}.pi-table{border-collapse:collapse;table-layout:auto;width:100%}.pi-table th{border-bottom:1px solid var(--pi-divider);height:40px;color:var(--pi-secondary);background:var(--pi-muted);text-align:left;white-space:nowrap;padding:0 14px;font-size:12px;font-weight:620}.pi-table td{vertical-align:middle;border-bottom:1px solid #edf0f3;height:52px;padding:7px 14px}.pi-table tbody tr{cursor:pointer;outline:0}.pi-table tbody tr:hover,.pi-table tbody tr:focus-visible{background:#f8faff}.pi-table tbody tr:last-child td{border-bottom:0}.pi-fingerprint{color:var(--pi-secondary);white-space:nowrap}.pi-organization-name{align-items:center;gap:9px;min-width:210px;display:inline-flex}.pi-organization-name>i{background:#fff;border:2px solid #8fa2c6;border-radius:50%;flex:none;width:8px;height:8px}.pi-organization-name strong,.pi-organization-name small{display:block}.pi-organization-name small{color:var(--pi-tertiary);margin-top:1px;font-family:SFMono-Regular,Cascadia Code,ui-monospace,monospace;font-size:11px}.pi-org-path{max-width:340px;color:var(--pi-secondary);text-overflow:ellipsis;white-space:nowrap;display:block;overflow:hidden}.pi-date{color:var(--pi-secondary);white-space:nowrap;font-variant-numeric:tabular-nums}.pi-row-action{width:34px;min-height:32px;padding:0}.pi-badge{white-space:nowrap;border-radius:999px;align-items:center;min-height:24px;padding:1px 8px;font-size:12px;font-weight:620;display:inline-flex}.pi-badge--success{color:var(--pi-success);background:var(--pi-success-bg)}.pi-badge--danger{color:var(--pi-danger);background:var(--pi-danger-bg)}.pi-badge--warning{color:var(--pi-warning);background:var(--pi-warning-bg)}.pi-badge--neutral{color:var(--pi-secondary);background:var(--pi-muted)}.pi-state{min-height:330px;color:var(--pi-secondary);text-align:center;flex-direction:column;justify-content:center;align-items:center;gap:9px;padding:48px 24px;display:flex}.pi-state strong{color:var(--pi-text);font-size:14px}.pi-state p{max-width:520px;margin:0 0 5px}.pi-state--error>svg{color:var(--pi-danger)}.pi-state--empty>svg{color:var(--pi-tertiary)}.pi-spinner{border:2px solid var(--pi-divider-strong);border-top-color:var(--pi-action);border-radius:50%;width:23px;height:23px;animation:.75s linear infinite pi-spin}@keyframes pi-spin{to{transform:rotate(360deg)}}.pi-pagination{border-top:1px solid var(--pi-divider);min-height:58px;color:var(--pi-secondary);justify-content:space-between;align-items:center;padding:10px 12px;font-size:12px;display:flex}.pi-pagination>div{align-items:center;gap:10px;display:flex}.pi-notice{color:var(--pi-success);background:var(--pi-success-bg);border:1px solid #cde9dc;border-radius:7px;grid-template-columns:auto 1fr auto;align-items:center;gap:8px;margin-bottom:12px;padding:9px 12px;display:grid}.pi-notice button{color:inherit;cursor:pointer;background:0 0;border:0;font-size:20px}.pi-overlay{z-index:1000;background:#14181f6b;animation:.15s ease-out pi-fade-in;position:fixed;top:0;right:0;bottom:0;left:0}.pi-dialog,.pi-alert-dialog{z-index:1001;border:1px solid var(--pi-divider);background:var(--pi-surface);border-radius:10px;outline:0;width:min(100vw - 32px,620px);max-height:min(820px,100vh - 40px);padding:22px;animation:.16s ease-out pi-dialog-in;position:fixed;top:50%;left:50%;overflow:auto;transform:translate(-50%,-50%);box-shadow:0 22px 70px #141b263d}.pi-alert-dialog{width:min(100vw - 32px,500px)}.pi-drawer{z-index:1001;border-left:1px solid var(--pi-divider);background:var(--pi-surface);outline:0;flex-direction:column;width:min(460px,100vw - 24px);height:100vh;animation:.18s ease-out pi-drawer-in;display:flex;position:fixed;top:0;right:0;box-shadow:-14px 0 44px #141b2626}.pi-dialog-heading{justify-content:space-between;align-items:flex-start;gap:16px;padding:0 0 16px;display:flex}.pi-drawer>.pi-dialog-heading{border-bottom:1px solid var(--pi-divider);padding:20px}.pi-dialog-title{color:var(--pi-text);margin:0;font-size:17px;font-weight:650;line-height:24px}.pi-dialog-description{color:var(--pi-secondary);margin:4px 0 0;font-size:13px;line-height:20px}.pi-icon-button{width:34px;height:34px;color:var(--pi-secondary);cursor:pointer;background:0 0;border:0;border-radius:6px;flex:none;justify-content:center;align-items:center;display:inline-flex}.pi-icon-button:hover{background:var(--pi-muted)}.pi-form{gap:16px;display:grid}.pi-form-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;display:grid}.pi-form-grid .pi-field:nth-child(4){grid-column:1/-1}.pi-field{gap:6px;display:grid}.pi-label{font-size:13px;font-weight:600}.pi-field-help,.pi-field-error{margin:0;font-size:12px;line-height:18px}.pi-field-help{color:var(--pi-secondary)}.pi-field-error{color:var(--pi-danger)}.pi-dialog-actions,.pi-drawer-actions{justify-content:flex-end;align-items:center;gap:9px;display:flex}.pi-dialog-actions{padding-top:4px}.pi-inline-error{color:var(--pi-danger);background:var(--pi-danger-bg);border:1px solid #f0cfcc;border-radius:7px;align-items:flex-start;gap:8px;padding:10px 11px;font-size:12px;display:flex}.pi-inline-error svg{flex:none;margin-top:1px}.pi-drawer-body{gap:0;padding:20px;display:grid;overflow:auto}.pi-drawer-body>.pi-badge{justify-self:start;margin-bottom:16px}.pi-definition{border-bottom:1px solid #edf0f3;grid-template-columns:138px minmax(0,1fr);gap:12px;padding:10px 0;display:grid}.pi-definition-label{color:var(--pi-secondary);font-size:12px}.pi-definition>span:last-child{overflow-wrap:anywhere;text-align:right}.pi-permissions{padding-top:20px}.pi-permissions h3{margin:0 0 9px;font-size:14px}.pi-permission{border:1px solid var(--pi-divider);background:var(--pi-muted);border-radius:7px;grid-template-columns:74px minmax(0,1fr);gap:4px 10px;margin-bottom:8px;padding:10px;font-size:12px;display:grid}.pi-permission span{color:var(--pi-secondary)}.pi-permission code{overflow-wrap:anywhere}.pi-drawer-actions{border-top:1px solid var(--pi-divider);margin-top:auto;padding:14px 20px}.pi-impact-key{background:var(--pi-danger-bg);overflow-wrap:anywhere;border:1px solid #f0cfcc;border-radius:7px;grid-template-columns:minmax(0,auto) auto minmax(0,1fr);gap:4px;margin:16px 0;padding:11px;display:grid}.pi-impact-key small{color:var(--pi-secondary);grid-column:1/-1}.pi-mobile-list{display:none}.pi-mobile-card{border:0;border-bottom:1px solid var(--pi-divider);width:100%;color:var(--pi-text);background:var(--pi-surface);text-align:left;padding:14px}.pi-mobile-card>span{justify-content:space-between;align-items:center;gap:12px;display:flex}.pi-mobile-card strong,.pi-mobile-card small{margin-top:5px;display:block}.pi-mobile-card small{color:var(--pi-secondary)}.pi-sr-only{clip:rect(0,0,0,0);white-space:nowrap;border:0;width:1px;height:1px;margin:-1px;padding:0;position:absolute;overflow:hidden}@keyframes pi-fade-in{0%{opacity:0}}@keyframes pi-dialog-in{0%{opacity:0;transform:translate(-50%,calc(8px - 50%))}}@keyframes pi-drawer-in{0%{opacity:0;transform:translate(18px)}}@media(max-width:1100px){.pi-toolbar{flex-wrap:wrap}.pi-search{max-width:none}.pi-current-page{order:4;margin-left:0;margin-right:auto}}@media(max-width:899px){.pi-page{padding:18px}.pi-page-header{align-items:stretch}.pi-page-header .pi-button{min-height:44px}.pi-authority{grid-template-columns:auto 1fr}.pi-read-only{grid-column:2;justify-self:start}.pi-toolbar{align-items:stretch}.pi-search{flex-basis:100%;height:44px}.pi-filter{flex:1}.pi-filter .pi-select{width:100%;height:44px}.pi-columns summary,.pi-toolbar>.pi-button{height:44px}.pi-current-page{flex-basis:100%}.pi-table{display:none}.pi-mobile-list{display:block}.pi-table-region,.pi-state{min-height:280px}.pi-pagination{flex-direction:column;align-items:flex-start;gap:9px}.pi-pagination>div{justify-content:space-between;width:100%}.pi-pagination .pi-button{min-height:44px}.pi-drawer{width:100vw;max-width:none}}@media(max-width:620px){.pi-page{padding:14px}.pi-page-header{flex-direction:column}.pi-page-header .pi-button{width:100%}.pi-authority{align-items:start}.pi-dialog,.pi-alert-dialog{border-radius:12px 12px 0 0;width:100vw;max-height:calc(100vh - 16px);animation:.18s ease-out pi-sheet-in;top:auto;bottom:0;left:0;transform:none}.pi-definition{grid-template-columns:1fr;gap:3px}.pi-form-grid{grid-template-columns:1fr}.pi-form-grid .pi-field:nth-child(4){grid-column:auto}.pi-definition>span:last-child{text-align:left}.pi-drawer-actions{flex-direction:column}.pi-drawer-actions .pi-button{width:100%;min-height:44px}}@keyframes pi-sheet-in{0%{opacity:0;transform:translateY(18px)}}@media(prefers-reduced-motion:reduce){.pi-overlay,.pi-dialog,.pi-alert-dialog,.pi-drawer,.pi-spinner{animation:none}.pi-button,.pi-input,.pi-select,.pi-textarea{transition:none}}";
var x = Vf();
const fh = /* @__PURE__ */ ex(x), ta = /* @__PURE__ */ W1({
  __proto__: null,
  default: fh
}, [x]);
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
function Rl(l, u) {
  return typeof l == "function" ? l(u) : l;
}
function Gt(l, u) {
  return (c) => {
    u.setState((r) => ({
      ...r,
      [l]: Rl(c, r[l])
    }));
  };
}
function tr(l) {
  return l instanceof Function;
}
function fx(l) {
  return Array.isArray(l) && l.every((u) => typeof u == "number");
}
function dx(l, u) {
  const c = [], r = (s) => {
    s.forEach((d) => {
      c.push(d);
      const g = u(d);
      g != null && g.length && r(g);
    });
  };
  return r(l), c;
}
function oe(l, u, c) {
  let r = [], s;
  return (d) => {
    let g;
    c.key && c.debug && (g = Date.now());
    const v = l(d);
    if (!(v.length !== r.length || v.some((C, h) => r[h] !== C)))
      return s;
    r = v;
    let b;
    if (c.key && c.debug && (b = Date.now()), s = u(...v), c == null || c.onChange == null || c.onChange(s), c.key && c.debug && c != null && c.debug()) {
      const C = Math.round((Date.now() - g) * 100) / 100, h = Math.round((Date.now() - b) * 100) / 100, E = h / 16, w = (H, j) => {
        for (H = String(H); H.length < j; )
          H = " " + H;
        return H;
      };
      console.info(`%c⏱ ${w(h, 5)} /${w(C, 5)} ms`, `
            font-size: .6rem;
            font-weight: bold;
            color: hsl(${Math.max(0, Math.min(120 - 120 * E, 120))}deg 100% 31%);`, c == null ? void 0 : c.key);
    }
    return s;
  };
}
function re(l, u, c, r) {
  return {
    debug: () => {
      var s;
      return (s = l == null ? void 0 : l.debugAll) != null ? s : l[u];
    },
    key: !1,
    onChange: r
  };
}
function gx(l, u, c, r) {
  const s = () => {
    var g;
    return (g = d.getValue()) != null ? g : l.options.renderFallbackValue;
  }, d = {
    id: `${u.id}_${c.id}`,
    row: u,
    column: c,
    getValue: () => u.getValue(r),
    renderValue: s,
    getContext: oe(() => [l, c, u, d], (g, v, y, b) => ({
      table: g,
      column: v,
      row: y,
      cell: b,
      getValue: b.getValue,
      renderValue: b.renderValue
    }), re(l.options, "debugCells"))
  };
  return l._features.forEach((g) => {
    g.createCell == null || g.createCell(d, c, u, l);
  }, {}), d;
}
function px(l, u, c, r) {
  var s, d;
  const v = {
    ...l._getDefaultColumnDef(),
    ...u
  }, y = v.accessorKey;
  let b = (s = (d = v.id) != null ? d : y ? typeof String.prototype.replaceAll == "function" ? y.replaceAll(".", "_") : y.replace(/\./g, "_") : void 0) != null ? s : typeof v.header == "string" ? v.header : void 0, C;
  if (v.accessorFn ? C = v.accessorFn : y && (y.includes(".") ? C = (E) => {
    let w = E;
    for (const j of y.split(".")) {
      var H;
      w = (H = w) == null ? void 0 : H[j];
    }
    return w;
  } : C = (E) => E[v.accessorKey]), !b)
    throw new Error();
  let h = {
    id: `${String(b)}`,
    accessorFn: C,
    parent: r,
    depth: c,
    columnDef: v,
    columns: [],
    getFlatColumns: oe(() => [!0], () => {
      var E;
      return [h, ...(E = h.columns) == null ? void 0 : E.flatMap((w) => w.getFlatColumns())];
    }, re(l.options, "debugColumns")),
    getLeafColumns: oe(() => [l._getOrderColumnsFn()], (E) => {
      var w;
      if ((w = h.columns) != null && w.length) {
        let H = h.columns.flatMap((j) => j.getLeafColumns());
        return E(H);
      }
      return [h];
    }, re(l.options, "debugColumns"))
  };
  for (const E of l._features)
    E.createColumn == null || E.createColumn(h, l);
  return h;
}
const pt = "debugHeaders";
function Vv(l, u, c) {
  var r;
  let d = {
    id: (r = c.id) != null ? r : u.id,
    column: u,
    index: c.index,
    isPlaceholder: !!c.isPlaceholder,
    placeholderId: c.placeholderId,
    depth: c.depth,
    subHeaders: [],
    colSpan: 0,
    rowSpan: 0,
    headerGroup: null,
    getLeafHeaders: () => {
      const g = [], v = (y) => {
        y.subHeaders && y.subHeaders.length && y.subHeaders.map(v), g.push(y);
      };
      return v(d), g;
    },
    getContext: () => ({
      table: l,
      header: d,
      column: u
    })
  };
  return l._features.forEach((g) => {
    g.createHeader == null || g.createHeader(d, l);
  }), d;
}
const mx = {
  createTable: (l) => {
    l.getHeaderGroups = oe(() => [l.getAllColumns(), l.getVisibleLeafColumns(), l.getState().columnPinning.left, l.getState().columnPinning.right], (u, c, r, s) => {
      var d, g;
      const v = (d = r == null ? void 0 : r.map((h) => c.find((E) => E.id === h)).filter(Boolean)) != null ? d : [], y = (g = s == null ? void 0 : s.map((h) => c.find((E) => E.id === h)).filter(Boolean)) != null ? g : [], b = c.filter((h) => !(r != null && r.includes(h.id)) && !(s != null && s.includes(h.id)));
      return Lo(u, [...v, ...b, ...y], l);
    }, re(l.options, pt)), l.getCenterHeaderGroups = oe(() => [l.getAllColumns(), l.getVisibleLeafColumns(), l.getState().columnPinning.left, l.getState().columnPinning.right], (u, c, r, s) => (c = c.filter((d) => !(r != null && r.includes(d.id)) && !(s != null && s.includes(d.id))), Lo(u, c, l, "center")), re(l.options, pt)), l.getLeftHeaderGroups = oe(() => [l.getAllColumns(), l.getVisibleLeafColumns(), l.getState().columnPinning.left], (u, c, r) => {
      var s;
      const d = (s = r == null ? void 0 : r.map((g) => c.find((v) => v.id === g)).filter(Boolean)) != null ? s : [];
      return Lo(u, d, l, "left");
    }, re(l.options, pt)), l.getRightHeaderGroups = oe(() => [l.getAllColumns(), l.getVisibleLeafColumns(), l.getState().columnPinning.right], (u, c, r) => {
      var s;
      const d = (s = r == null ? void 0 : r.map((g) => c.find((v) => v.id === g)).filter(Boolean)) != null ? s : [];
      return Lo(u, d, l, "right");
    }, re(l.options, pt)), l.getFooterGroups = oe(() => [l.getHeaderGroups()], (u) => [...u].reverse(), re(l.options, pt)), l.getLeftFooterGroups = oe(() => [l.getLeftHeaderGroups()], (u) => [...u].reverse(), re(l.options, pt)), l.getCenterFooterGroups = oe(() => [l.getCenterHeaderGroups()], (u) => [...u].reverse(), re(l.options, pt)), l.getRightFooterGroups = oe(() => [l.getRightHeaderGroups()], (u) => [...u].reverse(), re(l.options, pt)), l.getFlatHeaders = oe(() => [l.getHeaderGroups()], (u) => u.map((c) => c.headers).flat(), re(l.options, pt)), l.getLeftFlatHeaders = oe(() => [l.getLeftHeaderGroups()], (u) => u.map((c) => c.headers).flat(), re(l.options, pt)), l.getCenterFlatHeaders = oe(() => [l.getCenterHeaderGroups()], (u) => u.map((c) => c.headers).flat(), re(l.options, pt)), l.getRightFlatHeaders = oe(() => [l.getRightHeaderGroups()], (u) => u.map((c) => c.headers).flat(), re(l.options, pt)), l.getCenterLeafHeaders = oe(() => [l.getCenterFlatHeaders()], (u) => u.filter((c) => {
      var r;
      return !((r = c.subHeaders) != null && r.length);
    }), re(l.options, pt)), l.getLeftLeafHeaders = oe(() => [l.getLeftFlatHeaders()], (u) => u.filter((c) => {
      var r;
      return !((r = c.subHeaders) != null && r.length);
    }), re(l.options, pt)), l.getRightLeafHeaders = oe(() => [l.getRightFlatHeaders()], (u) => u.filter((c) => {
      var r;
      return !((r = c.subHeaders) != null && r.length);
    }), re(l.options, pt)), l.getLeafHeaders = oe(() => [l.getLeftHeaderGroups(), l.getCenterHeaderGroups(), l.getRightHeaderGroups()], (u, c, r) => {
      var s, d, g, v, y, b;
      return [...(s = (d = u[0]) == null ? void 0 : d.headers) != null ? s : [], ...(g = (v = c[0]) == null ? void 0 : v.headers) != null ? g : [], ...(y = (b = r[0]) == null ? void 0 : b.headers) != null ? y : []].map((C) => C.getLeafHeaders()).flat();
    }, re(l.options, pt));
  }
};
function Lo(l, u, c, r) {
  var s, d;
  let g = 0;
  const v = function(E, w) {
    w === void 0 && (w = 1), g = Math.max(g, w), E.filter((H) => H.getIsVisible()).forEach((H) => {
      var j;
      (j = H.columns) != null && j.length && v(H.columns, w + 1);
    }, 0);
  };
  v(l);
  let y = [];
  const b = (E, w) => {
    const H = {
      depth: w,
      id: [r, `${w}`].filter(Boolean).join("_"),
      headers: []
    }, j = [];
    E.forEach((V) => {
      const U = [...j].reverse()[0], Q = V.column.depth === H.depth;
      let X, W = !1;
      if (Q && V.column.parent ? X = V.column.parent : (X = V.column, W = !0), U && (U == null ? void 0 : U.column) === X)
        U.subHeaders.push(V);
      else {
        const N = Vv(c, X, {
          id: [r, w, X.id, V == null ? void 0 : V.id].filter(Boolean).join("_"),
          isPlaceholder: W,
          placeholderId: W ? `${j.filter((Y) => Y.column === X).length}` : void 0,
          depth: w,
          index: j.length
        });
        N.subHeaders.push(V), j.push(N);
      }
      H.headers.push(V), V.headerGroup = H;
    }), y.push(H), w > 0 && b(j, w - 1);
  }, C = u.map((E, w) => Vv(c, E, {
    depth: g,
    index: w
  }));
  b(C, g - 1), y.reverse();
  const h = (E) => E.filter((H) => H.column.getIsVisible()).map((H) => {
    let j = 0, V = 0, U = [0];
    H.subHeaders && H.subHeaders.length ? (U = [], h(H.subHeaders).forEach((X) => {
      let {
        colSpan: W,
        rowSpan: N
      } = X;
      j += W, U.push(N);
    })) : j = 1;
    const Q = Math.min(...U);
    return V = V + Q, H.colSpan = j, H.rowSpan = V, {
      colSpan: j,
      rowSpan: V
    };
  });
  return h((s = (d = y[0]) == null ? void 0 : d.headers) != null ? s : []), y;
}
const vx = (l, u, c, r, s, d, g) => {
  let v = {
    id: u,
    index: r,
    original: c,
    depth: s,
    parentId: g,
    _valuesCache: {},
    _uniqueValuesCache: {},
    getValue: (y) => {
      if (v._valuesCache.hasOwnProperty(y))
        return v._valuesCache[y];
      const b = l.getColumn(y);
      if (b != null && b.accessorFn)
        return v._valuesCache[y] = b.accessorFn(v.original, r), v._valuesCache[y];
    },
    getUniqueValues: (y) => {
      if (v._uniqueValuesCache.hasOwnProperty(y))
        return v._uniqueValuesCache[y];
      const b = l.getColumn(y);
      if (b != null && b.accessorFn)
        return b.columnDef.getUniqueValues ? (v._uniqueValuesCache[y] = b.columnDef.getUniqueValues(v.original, r), v._uniqueValuesCache[y]) : (v._uniqueValuesCache[y] = [v.getValue(y)], v._uniqueValuesCache[y]);
    },
    renderValue: (y) => {
      var b;
      return (b = v.getValue(y)) != null ? b : l.options.renderFallbackValue;
    },
    subRows: [],
    getLeafRows: () => dx(v.subRows, (y) => y.subRows),
    getParentRow: () => v.parentId ? l.getRow(v.parentId, !0) : void 0,
    getParentRows: () => {
      let y = [], b = v;
      for (; ; ) {
        const C = b.getParentRow();
        if (!C) break;
        y.push(C), b = C;
      }
      return y.reverse();
    },
    getAllCells: oe(() => [l.getAllLeafColumns()], (y) => y.map((b) => gx(l, v, b, b.id)), re(l.options, "debugRows")),
    _getAllCellsByColumnId: oe(() => [v.getAllCells()], (y) => y.reduce((b, C) => (b[C.column.id] = C, b), {}), re(l.options, "debugRows"))
  };
  for (let y = 0; y < l._features.length; y++) {
    const b = l._features[y];
    b == null || b.createRow == null || b.createRow(v, l);
  }
  return v;
}, hx = {
  createColumn: (l, u) => {
    l._getFacetedRowModel = u.options.getFacetedRowModel && u.options.getFacetedRowModel(u, l.id), l.getFacetedRowModel = () => l._getFacetedRowModel ? l._getFacetedRowModel() : u.getPreFilteredRowModel(), l._getFacetedUniqueValues = u.options.getFacetedUniqueValues && u.options.getFacetedUniqueValues(u, l.id), l.getFacetedUniqueValues = () => l._getFacetedUniqueValues ? l._getFacetedUniqueValues() : /* @__PURE__ */ new Map(), l._getFacetedMinMaxValues = u.options.getFacetedMinMaxValues && u.options.getFacetedMinMaxValues(u, l.id), l.getFacetedMinMaxValues = () => {
      if (l._getFacetedMinMaxValues)
        return l._getFacetedMinMaxValues();
    };
  }
}, dh = (l, u, c) => {
  var r, s;
  const d = c == null || (r = c.toString()) == null ? void 0 : r.toLowerCase();
  return !!(!((s = l.getValue(u)) == null || (s = s.toString()) == null || (s = s.toLowerCase()) == null) && s.includes(d));
};
dh.autoRemove = (l) => un(l);
const gh = (l, u, c) => {
  var r;
  return !!(!((r = l.getValue(u)) == null || (r = r.toString()) == null) && r.includes(c));
};
gh.autoRemove = (l) => un(l);
const ph = (l, u, c) => {
  var r;
  return ((r = l.getValue(u)) == null || (r = r.toString()) == null ? void 0 : r.toLowerCase()) === (c == null ? void 0 : c.toLowerCase());
};
ph.autoRemove = (l) => un(l);
const mh = (l, u, c) => {
  var r;
  return (r = l.getValue(u)) == null ? void 0 : r.includes(c);
};
mh.autoRemove = (l) => un(l);
const vh = (l, u, c) => !c.some((r) => {
  var s;
  return !((s = l.getValue(u)) != null && s.includes(r));
});
vh.autoRemove = (l) => un(l) || !(l != null && l.length);
const hh = (l, u, c) => c.some((r) => {
  var s;
  return (s = l.getValue(u)) == null ? void 0 : s.includes(r);
});
hh.autoRemove = (l) => un(l) || !(l != null && l.length);
const yh = (l, u, c) => l.getValue(u) === c;
yh.autoRemove = (l) => un(l);
const Sh = (l, u, c) => l.getValue(u) == c;
Sh.autoRemove = (l) => un(l);
const Lf = (l, u, c) => {
  let [r, s] = c;
  const d = l.getValue(u);
  return d >= r && d <= s;
};
Lf.resolveFilterValue = (l) => {
  let [u, c] = l, r = typeof u != "number" ? parseFloat(u) : u, s = typeof c != "number" ? parseFloat(c) : c, d = u === null || Number.isNaN(r) ? -1 / 0 : r, g = c === null || Number.isNaN(s) ? 1 / 0 : s;
  if (d > g) {
    const v = d;
    d = g, g = v;
  }
  return [d, g];
};
Lf.autoRemove = (l) => un(l) || un(l[0]) && un(l[1]);
const qn = {
  includesString: dh,
  includesStringSensitive: gh,
  equalsString: ph,
  arrIncludes: mh,
  arrIncludesAll: vh,
  arrIncludesSome: hh,
  equals: yh,
  weakEquals: Sh,
  inNumberRange: Lf
};
function un(l) {
  return l == null || l === "";
}
const yx = {
  getDefaultColumnDef: () => ({
    filterFn: "auto"
  }),
  getInitialState: (l) => ({
    columnFilters: [],
    ...l
  }),
  getDefaultOptions: (l) => ({
    onColumnFiltersChange: Gt("columnFilters", l),
    filterFromLeafRows: !1,
    maxLeafRowFilterDepth: 100
  }),
  createColumn: (l, u) => {
    l.getAutoFilterFn = () => {
      const c = u.getCoreRowModel().flatRows[0], r = c == null ? void 0 : c.getValue(l.id);
      return typeof r == "string" ? qn.includesString : typeof r == "number" ? qn.inNumberRange : typeof r == "boolean" || r !== null && typeof r == "object" ? qn.equals : Array.isArray(r) ? qn.arrIncludes : qn.weakEquals;
    }, l.getFilterFn = () => {
      var c, r;
      return tr(l.columnDef.filterFn) ? l.columnDef.filterFn : l.columnDef.filterFn === "auto" ? l.getAutoFilterFn() : (
        // @ts-ignore
        (c = (r = u.options.filterFns) == null ? void 0 : r[l.columnDef.filterFn]) != null ? c : qn[l.columnDef.filterFn]
      );
    }, l.getCanFilter = () => {
      var c, r, s;
      return ((c = l.columnDef.enableColumnFilter) != null ? c : !0) && ((r = u.options.enableColumnFilters) != null ? r : !0) && ((s = u.options.enableFilters) != null ? s : !0) && !!l.accessorFn;
    }, l.getIsFiltered = () => l.getFilterIndex() > -1, l.getFilterValue = () => {
      var c;
      return (c = u.getState().columnFilters) == null || (c = c.find((r) => r.id === l.id)) == null ? void 0 : c.value;
    }, l.getFilterIndex = () => {
      var c, r;
      return (c = (r = u.getState().columnFilters) == null ? void 0 : r.findIndex((s) => s.id === l.id)) != null ? c : -1;
    }, l.setFilterValue = (c) => {
      u.setColumnFilters((r) => {
        const s = l.getFilterFn(), d = r == null ? void 0 : r.find((C) => C.id === l.id), g = Rl(c, d ? d.value : void 0);
        if (Lv(s, g, l)) {
          var v;
          return (v = r == null ? void 0 : r.filter((C) => C.id !== l.id)) != null ? v : [];
        }
        const y = {
          id: l.id,
          value: g
        };
        if (d) {
          var b;
          return (b = r == null ? void 0 : r.map((C) => C.id === l.id ? y : C)) != null ? b : [];
        }
        return r != null && r.length ? [...r, y] : [y];
      });
    };
  },
  createRow: (l, u) => {
    l.columnFilters = {}, l.columnFiltersMeta = {};
  },
  createTable: (l) => {
    l.setColumnFilters = (u) => {
      const c = l.getAllLeafColumns(), r = (s) => {
        var d;
        return (d = Rl(u, s)) == null ? void 0 : d.filter((g) => {
          const v = c.find((y) => y.id === g.id);
          if (v) {
            const y = v.getFilterFn();
            if (Lv(y, g.value, v))
              return !1;
          }
          return !0;
        });
      };
      l.options.onColumnFiltersChange == null || l.options.onColumnFiltersChange(r);
    }, l.resetColumnFilters = (u) => {
      var c, r;
      l.setColumnFilters(u ? [] : (c = (r = l.initialState) == null ? void 0 : r.columnFilters) != null ? c : []);
    }, l.getPreFilteredRowModel = () => l.getCoreRowModel(), l.getFilteredRowModel = () => (!l._getFilteredRowModel && l.options.getFilteredRowModel && (l._getFilteredRowModel = l.options.getFilteredRowModel(l)), l.options.manualFiltering || !l._getFilteredRowModel ? l.getPreFilteredRowModel() : l._getFilteredRowModel());
  }
};
function Lv(l, u, c) {
  return (l && l.autoRemove ? l.autoRemove(u, c) : !1) || typeof u > "u" || typeof u == "string" && !u;
}
const Sx = (l, u, c) => c.reduce((r, s) => {
  const d = s.getValue(l);
  return r + (typeof d == "number" ? d : 0);
}, 0), xx = (l, u, c) => {
  let r;
  return c.forEach((s) => {
    const d = s.getValue(l);
    d != null && (r > d || r === void 0 && d >= d) && (r = d);
  }), r;
}, bx = (l, u, c) => {
  let r;
  return c.forEach((s) => {
    const d = s.getValue(l);
    d != null && (r < d || r === void 0 && d >= d) && (r = d);
  }), r;
}, Cx = (l, u, c) => {
  let r, s;
  return c.forEach((d) => {
    const g = d.getValue(l);
    g != null && (r === void 0 ? g >= g && (r = s = g) : (r > g && (r = g), s < g && (s = g)));
  }), [r, s];
}, _x = (l, u) => {
  let c = 0, r = 0;
  if (u.forEach((s) => {
    let d = s.getValue(l);
    d != null && (d = +d) >= d && (++c, r += d);
  }), c) return r / c;
}, Ex = (l, u) => {
  if (!u.length)
    return;
  const c = u.map((d) => d.getValue(l));
  if (!fx(c))
    return;
  if (c.length === 1)
    return c[0];
  const r = Math.floor(c.length / 2), s = c.sort((d, g) => d - g);
  return c.length % 2 !== 0 ? s[r] : (s[r - 1] + s[r]) / 2;
}, zx = (l, u) => Array.from(new Set(u.map((c) => c.getValue(l))).values()), Rx = (l, u) => new Set(u.map((c) => c.getValue(l))).size, Tx = (l, u) => u.length, Is = {
  sum: Sx,
  min: xx,
  max: bx,
  extent: Cx,
  mean: _x,
  median: Ex,
  unique: zx,
  uniqueCount: Rx,
  count: Tx
}, Ox = {
  getDefaultColumnDef: () => ({
    aggregatedCell: (l) => {
      var u, c;
      return (u = (c = l.getValue()) == null || c.toString == null ? void 0 : c.toString()) != null ? u : null;
    },
    aggregationFn: "auto"
  }),
  getInitialState: (l) => ({
    grouping: [],
    ...l
  }),
  getDefaultOptions: (l) => ({
    onGroupingChange: Gt("grouping", l),
    groupedColumnMode: "reorder"
  }),
  createColumn: (l, u) => {
    l.toggleGrouping = () => {
      u.setGrouping((c) => c != null && c.includes(l.id) ? c.filter((r) => r !== l.id) : [...c ?? [], l.id]);
    }, l.getCanGroup = () => {
      var c, r;
      return ((c = l.columnDef.enableGrouping) != null ? c : !0) && ((r = u.options.enableGrouping) != null ? r : !0) && (!!l.accessorFn || !!l.columnDef.getGroupingValue);
    }, l.getIsGrouped = () => {
      var c;
      return (c = u.getState().grouping) == null ? void 0 : c.includes(l.id);
    }, l.getGroupedIndex = () => {
      var c;
      return (c = u.getState().grouping) == null ? void 0 : c.indexOf(l.id);
    }, l.getToggleGroupingHandler = () => {
      const c = l.getCanGroup();
      return () => {
        c && l.toggleGrouping();
      };
    }, l.getAutoAggregationFn = () => {
      const c = u.getCoreRowModel().flatRows[0], r = c == null ? void 0 : c.getValue(l.id);
      if (typeof r == "number")
        return Is.sum;
      if (Object.prototype.toString.call(r) === "[object Date]")
        return Is.extent;
    }, l.getAggregationFn = () => {
      var c, r;
      if (!l)
        throw new Error();
      return tr(l.columnDef.aggregationFn) ? l.columnDef.aggregationFn : l.columnDef.aggregationFn === "auto" ? l.getAutoAggregationFn() : (c = (r = u.options.aggregationFns) == null ? void 0 : r[l.columnDef.aggregationFn]) != null ? c : Is[l.columnDef.aggregationFn];
    };
  },
  createTable: (l) => {
    l.setGrouping = (u) => l.options.onGroupingChange == null ? void 0 : l.options.onGroupingChange(u), l.resetGrouping = (u) => {
      var c, r;
      l.setGrouping(u ? [] : (c = (r = l.initialState) == null ? void 0 : r.grouping) != null ? c : []);
    }, l.getPreGroupedRowModel = () => l.getFilteredRowModel(), l.getGroupedRowModel = () => (!l._getGroupedRowModel && l.options.getGroupedRowModel && (l._getGroupedRowModel = l.options.getGroupedRowModel(l)), l.options.manualGrouping || !l._getGroupedRowModel ? l.getPreGroupedRowModel() : l._getGroupedRowModel());
  },
  createRow: (l, u) => {
    l.getIsGrouped = () => !!l.groupingColumnId, l.getGroupingValue = (c) => {
      if (l._groupingValuesCache.hasOwnProperty(c))
        return l._groupingValuesCache[c];
      const r = u.getColumn(c);
      return r != null && r.columnDef.getGroupingValue ? (l._groupingValuesCache[c] = r.columnDef.getGroupingValue(l.original), l._groupingValuesCache[c]) : l.getValue(c);
    }, l._groupingValuesCache = {};
  },
  createCell: (l, u, c, r) => {
    l.getIsGrouped = () => u.getIsGrouped() && u.id === c.groupingColumnId, l.getIsPlaceholder = () => !l.getIsGrouped() && u.getIsGrouped(), l.getIsAggregated = () => {
      var s;
      return !l.getIsGrouped() && !l.getIsPlaceholder() && !!((s = c.subRows) != null && s.length);
    };
  }
};
function wx(l, u, c) {
  if (!(u != null && u.length) || !c)
    return l;
  const r = l.filter((d) => !u.includes(d.id));
  return c === "remove" ? r : [...u.map((d) => l.find((g) => g.id === d)).filter(Boolean), ...r];
}
const Dx = {
  getInitialState: (l) => ({
    columnOrder: [],
    ...l
  }),
  getDefaultOptions: (l) => ({
    onColumnOrderChange: Gt("columnOrder", l)
  }),
  createColumn: (l, u) => {
    l.getIndex = oe((c) => [tu(u, c)], (c) => c.findIndex((r) => r.id === l.id), re(u.options, "debugColumns")), l.getIsFirstColumn = (c) => {
      var r;
      return ((r = tu(u, c)[0]) == null ? void 0 : r.id) === l.id;
    }, l.getIsLastColumn = (c) => {
      var r;
      const s = tu(u, c);
      return ((r = s[s.length - 1]) == null ? void 0 : r.id) === l.id;
    };
  },
  createTable: (l) => {
    l.setColumnOrder = (u) => l.options.onColumnOrderChange == null ? void 0 : l.options.onColumnOrderChange(u), l.resetColumnOrder = (u) => {
      var c;
      l.setColumnOrder(u ? [] : (c = l.initialState.columnOrder) != null ? c : []);
    }, l._getOrderColumnsFn = oe(() => [l.getState().columnOrder, l.getState().grouping, l.options.groupedColumnMode], (u, c, r) => (s) => {
      let d = [];
      if (!(u != null && u.length))
        d = s;
      else {
        const g = [...u], v = [...s];
        for (; v.length && g.length; ) {
          const y = g.shift(), b = v.findIndex((C) => C.id === y);
          b > -1 && d.push(v.splice(b, 1)[0]);
        }
        d = [...d, ...v];
      }
      return wx(d, c, r);
    }, re(l.options, "debugTable"));
  }
}, $s = () => ({
  left: [],
  right: []
}), Ax = {
  getInitialState: (l) => ({
    columnPinning: $s(),
    ...l
  }),
  getDefaultOptions: (l) => ({
    onColumnPinningChange: Gt("columnPinning", l)
  }),
  createColumn: (l, u) => {
    l.pin = (c) => {
      const r = l.getLeafColumns().map((s) => s.id).filter(Boolean);
      u.setColumnPinning((s) => {
        var d, g;
        if (c === "right") {
          var v, y;
          return {
            left: ((v = s == null ? void 0 : s.left) != null ? v : []).filter((h) => !(r != null && r.includes(h))),
            right: [...((y = s == null ? void 0 : s.right) != null ? y : []).filter((h) => !(r != null && r.includes(h))), ...r]
          };
        }
        if (c === "left") {
          var b, C;
          return {
            left: [...((b = s == null ? void 0 : s.left) != null ? b : []).filter((h) => !(r != null && r.includes(h))), ...r],
            right: ((C = s == null ? void 0 : s.right) != null ? C : []).filter((h) => !(r != null && r.includes(h)))
          };
        }
        return {
          left: ((d = s == null ? void 0 : s.left) != null ? d : []).filter((h) => !(r != null && r.includes(h))),
          right: ((g = s == null ? void 0 : s.right) != null ? g : []).filter((h) => !(r != null && r.includes(h)))
        };
      });
    }, l.getCanPin = () => l.getLeafColumns().some((r) => {
      var s, d, g;
      return ((s = r.columnDef.enablePinning) != null ? s : !0) && ((d = (g = u.options.enableColumnPinning) != null ? g : u.options.enablePinning) != null ? d : !0);
    }), l.getIsPinned = () => {
      const c = l.getLeafColumns().map((v) => v.id), {
        left: r,
        right: s
      } = u.getState().columnPinning, d = c.some((v) => r == null ? void 0 : r.includes(v)), g = c.some((v) => s == null ? void 0 : s.includes(v));
      return d ? "left" : g ? "right" : !1;
    }, l.getPinnedIndex = () => {
      var c, r;
      const s = l.getIsPinned();
      return s ? (c = (r = u.getState().columnPinning) == null || (r = r[s]) == null ? void 0 : r.indexOf(l.id)) != null ? c : -1 : 0;
    };
  },
  createRow: (l, u) => {
    l.getCenterVisibleCells = oe(() => [l._getAllVisibleCells(), u.getState().columnPinning.left, u.getState().columnPinning.right], (c, r, s) => {
      const d = [...r ?? [], ...s ?? []];
      return c.filter((g) => !d.includes(g.column.id));
    }, re(u.options, "debugRows")), l.getLeftVisibleCells = oe(() => [l._getAllVisibleCells(), u.getState().columnPinning.left], (c, r) => (r ?? []).map((d) => c.find((g) => g.column.id === d)).filter(Boolean).map((d) => ({
      ...d,
      position: "left"
    })), re(u.options, "debugRows")), l.getRightVisibleCells = oe(() => [l._getAllVisibleCells(), u.getState().columnPinning.right], (c, r) => (r ?? []).map((d) => c.find((g) => g.column.id === d)).filter(Boolean).map((d) => ({
      ...d,
      position: "right"
    })), re(u.options, "debugRows"));
  },
  createTable: (l) => {
    l.setColumnPinning = (u) => l.options.onColumnPinningChange == null ? void 0 : l.options.onColumnPinningChange(u), l.resetColumnPinning = (u) => {
      var c, r;
      return l.setColumnPinning(u ? $s() : (c = (r = l.initialState) == null ? void 0 : r.columnPinning) != null ? c : $s());
    }, l.getIsSomeColumnsPinned = (u) => {
      var c;
      const r = l.getState().columnPinning;
      if (!u) {
        var s, d;
        return !!((s = r.left) != null && s.length || (d = r.right) != null && d.length);
      }
      return !!((c = r[u]) != null && c.length);
    }, l.getLeftLeafColumns = oe(() => [l.getAllLeafColumns(), l.getState().columnPinning.left], (u, c) => (c ?? []).map((r) => u.find((s) => s.id === r)).filter(Boolean), re(l.options, "debugColumns")), l.getRightLeafColumns = oe(() => [l.getAllLeafColumns(), l.getState().columnPinning.right], (u, c) => (c ?? []).map((r) => u.find((s) => s.id === r)).filter(Boolean), re(l.options, "debugColumns")), l.getCenterLeafColumns = oe(() => [l.getAllLeafColumns(), l.getState().columnPinning.left, l.getState().columnPinning.right], (u, c, r) => {
      const s = [...c ?? [], ...r ?? []];
      return u.filter((d) => !s.includes(d.id));
    }, re(l.options, "debugColumns"));
  }
};
function Mx(l) {
  return l || (typeof document < "u" ? document : null);
}
const Bo = {
  size: 150,
  minSize: 20,
  maxSize: Number.MAX_SAFE_INTEGER
}, ks = () => ({
  startOffset: null,
  startSize: null,
  deltaOffset: null,
  deltaPercentage: null,
  isResizingColumn: !1,
  columnSizingStart: []
}), Nx = {
  getDefaultColumnDef: () => Bo,
  getInitialState: (l) => ({
    columnSizing: {},
    columnSizingInfo: ks(),
    ...l
  }),
  getDefaultOptions: (l) => ({
    columnResizeMode: "onEnd",
    columnResizeDirection: "ltr",
    onColumnSizingChange: Gt("columnSizing", l),
    onColumnSizingInfoChange: Gt("columnSizingInfo", l)
  }),
  createColumn: (l, u) => {
    l.getSize = () => {
      var c, r, s;
      const d = u.getState().columnSizing[l.id];
      return Math.min(Math.max((c = l.columnDef.minSize) != null ? c : Bo.minSize, (r = d ?? l.columnDef.size) != null ? r : Bo.size), (s = l.columnDef.maxSize) != null ? s : Bo.maxSize);
    }, l.getStart = oe((c) => [c, tu(u, c), u.getState().columnSizing], (c, r) => r.slice(0, l.getIndex(c)).reduce((s, d) => s + d.getSize(), 0), re(u.options, "debugColumns")), l.getAfter = oe((c) => [c, tu(u, c), u.getState().columnSizing], (c, r) => r.slice(l.getIndex(c) + 1).reduce((s, d) => s + d.getSize(), 0), re(u.options, "debugColumns")), l.resetSize = () => {
      u.setColumnSizing((c) => {
        let {
          [l.id]: r,
          ...s
        } = c;
        return s;
      });
    }, l.getCanResize = () => {
      var c, r;
      return ((c = l.columnDef.enableResizing) != null ? c : !0) && ((r = u.options.enableColumnResizing) != null ? r : !0);
    }, l.getIsResizing = () => u.getState().columnSizingInfo.isResizingColumn === l.id;
  },
  createHeader: (l, u) => {
    l.getSize = () => {
      let c = 0;
      const r = (s) => {
        if (s.subHeaders.length)
          s.subHeaders.forEach(r);
        else {
          var d;
          c += (d = s.column.getSize()) != null ? d : 0;
        }
      };
      return r(l), c;
    }, l.getStart = () => {
      if (l.index > 0) {
        const c = l.headerGroup.headers[l.index - 1];
        return c.getStart() + c.getSize();
      }
      return 0;
    }, l.getResizeHandler = (c) => {
      const r = u.getColumn(l.column.id), s = r == null ? void 0 : r.getCanResize();
      return (d) => {
        if (!r || !s || (d.persist == null || d.persist(), Js(d) && d.touches && d.touches.length > 1))
          return;
        const g = l.getSize(), v = l ? l.getLeafHeaders().map((U) => [U.column.id, U.column.getSize()]) : [[r.id, r.getSize()]], y = Js(d) ? Math.round(d.touches[0].clientX) : d.clientX, b = {}, C = (U, Q) => {
          typeof Q == "number" && (u.setColumnSizingInfo((X) => {
            var W, N;
            const Y = u.options.columnResizeDirection === "rtl" ? -1 : 1, q = (Q - ((W = X == null ? void 0 : X.startOffset) != null ? W : 0)) * Y, Z = Math.max(q / ((N = X == null ? void 0 : X.startSize) != null ? N : 0), -0.999999);
            return X.columnSizingStart.forEach((ce) => {
              let [me, ze] = ce;
              b[me] = Math.round(Math.max(ze + ze * Z, 0) * 100) / 100;
            }), {
              ...X,
              deltaOffset: q,
              deltaPercentage: Z
            };
          }), (u.options.columnResizeMode === "onChange" || U === "end") && u.setColumnSizing((X) => ({
            ...X,
            ...b
          })));
        }, h = (U) => C("move", U), E = (U) => {
          C("end", U), u.setColumnSizingInfo((Q) => ({
            ...Q,
            isResizingColumn: !1,
            startOffset: null,
            startSize: null,
            deltaOffset: null,
            deltaPercentage: null,
            columnSizingStart: []
          }));
        }, w = Mx(c), H = {
          moveHandler: (U) => h(U.clientX),
          upHandler: (U) => {
            w == null || w.removeEventListener("mousemove", H.moveHandler), w == null || w.removeEventListener("mouseup", H.upHandler), E(U.clientX);
          }
        }, j = {
          moveHandler: (U) => (U.cancelable && (U.preventDefault(), U.stopPropagation()), h(U.touches[0].clientX), !1),
          upHandler: (U) => {
            var Q;
            w == null || w.removeEventListener("touchmove", j.moveHandler), w == null || w.removeEventListener("touchend", j.upHandler), U.cancelable && (U.preventDefault(), U.stopPropagation()), E((Q = U.touches[0]) == null ? void 0 : Q.clientX);
          }
        }, V = jx() ? {
          passive: !1
        } : !1;
        Js(d) ? (w == null || w.addEventListener("touchmove", j.moveHandler, V), w == null || w.addEventListener("touchend", j.upHandler, V)) : (w == null || w.addEventListener("mousemove", H.moveHandler, V), w == null || w.addEventListener("mouseup", H.upHandler, V)), u.setColumnSizingInfo((U) => ({
          ...U,
          startOffset: y,
          startSize: g,
          deltaOffset: 0,
          deltaPercentage: 0,
          columnSizingStart: v,
          isResizingColumn: r.id
        }));
      };
    };
  },
  createTable: (l) => {
    l.setColumnSizing = (u) => l.options.onColumnSizingChange == null ? void 0 : l.options.onColumnSizingChange(u), l.setColumnSizingInfo = (u) => l.options.onColumnSizingInfoChange == null ? void 0 : l.options.onColumnSizingInfoChange(u), l.resetColumnSizing = (u) => {
      var c;
      l.setColumnSizing(u ? {} : (c = l.initialState.columnSizing) != null ? c : {});
    }, l.resetHeaderSizeInfo = (u) => {
      var c;
      l.setColumnSizingInfo(u ? ks() : (c = l.initialState.columnSizingInfo) != null ? c : ks());
    }, l.getTotalSize = () => {
      var u, c;
      return (u = (c = l.getHeaderGroups()[0]) == null ? void 0 : c.headers.reduce((r, s) => r + s.getSize(), 0)) != null ? u : 0;
    }, l.getLeftTotalSize = () => {
      var u, c;
      return (u = (c = l.getLeftHeaderGroups()[0]) == null ? void 0 : c.headers.reduce((r, s) => r + s.getSize(), 0)) != null ? u : 0;
    }, l.getCenterTotalSize = () => {
      var u, c;
      return (u = (c = l.getCenterHeaderGroups()[0]) == null ? void 0 : c.headers.reduce((r, s) => r + s.getSize(), 0)) != null ? u : 0;
    }, l.getRightTotalSize = () => {
      var u, c;
      return (u = (c = l.getRightHeaderGroups()[0]) == null ? void 0 : c.headers.reduce((r, s) => r + s.getSize(), 0)) != null ? u : 0;
    };
  }
};
let Go = null;
function jx() {
  if (typeof Go == "boolean") return Go;
  let l = !1;
  try {
    const u = {
      get passive() {
        return l = !0, !1;
      }
    }, c = () => {
    };
    window.addEventListener("test", c, u), window.removeEventListener("test", c);
  } catch {
    l = !1;
  }
  return Go = l, Go;
}
function Js(l) {
  return l.type === "touchstart";
}
const Hx = {
  getInitialState: (l) => ({
    columnVisibility: {},
    ...l
  }),
  getDefaultOptions: (l) => ({
    onColumnVisibilityChange: Gt("columnVisibility", l)
  }),
  createColumn: (l, u) => {
    l.toggleVisibility = (c) => {
      l.getCanHide() && u.setColumnVisibility((r) => ({
        ...r,
        [l.id]: c ?? !l.getIsVisible()
      }));
    }, l.getIsVisible = () => {
      var c, r;
      const s = l.columns;
      return (c = s.length ? s.some((d) => d.getIsVisible()) : (r = u.getState().columnVisibility) == null ? void 0 : r[l.id]) != null ? c : !0;
    }, l.getCanHide = () => {
      var c, r;
      return ((c = l.columnDef.enableHiding) != null ? c : !0) && ((r = u.options.enableHiding) != null ? r : !0);
    }, l.getToggleVisibilityHandler = () => (c) => {
      l.toggleVisibility == null || l.toggleVisibility(c.target.checked);
    };
  },
  createRow: (l, u) => {
    l._getAllVisibleCells = oe(() => [l.getAllCells(), u.getState().columnVisibility], (c) => c.filter((r) => r.column.getIsVisible()), re(u.options, "debugRows")), l.getVisibleCells = oe(() => [l.getLeftVisibleCells(), l.getCenterVisibleCells(), l.getRightVisibleCells()], (c, r, s) => [...c, ...r, ...s], re(u.options, "debugRows"));
  },
  createTable: (l) => {
    const u = (c, r) => oe(() => [r(), r().filter((s) => s.getIsVisible()).map((s) => s.id).join("_")], (s) => s.filter((d) => d.getIsVisible == null ? void 0 : d.getIsVisible()), re(l.options, "debugColumns"));
    l.getVisibleFlatColumns = u("getVisibleFlatColumns", () => l.getAllFlatColumns()), l.getVisibleLeafColumns = u("getVisibleLeafColumns", () => l.getAllLeafColumns()), l.getLeftVisibleLeafColumns = u("getLeftVisibleLeafColumns", () => l.getLeftLeafColumns()), l.getRightVisibleLeafColumns = u("getRightVisibleLeafColumns", () => l.getRightLeafColumns()), l.getCenterVisibleLeafColumns = u("getCenterVisibleLeafColumns", () => l.getCenterLeafColumns()), l.setColumnVisibility = (c) => l.options.onColumnVisibilityChange == null ? void 0 : l.options.onColumnVisibilityChange(c), l.resetColumnVisibility = (c) => {
      var r;
      l.setColumnVisibility(c ? {} : (r = l.initialState.columnVisibility) != null ? r : {});
    }, l.toggleAllColumnsVisible = (c) => {
      var r;
      c = (r = c) != null ? r : !l.getIsAllColumnsVisible(), l.setColumnVisibility(l.getAllLeafColumns().reduce((s, d) => ({
        ...s,
        [d.id]: c || !(d.getCanHide != null && d.getCanHide())
      }), {}));
    }, l.getIsAllColumnsVisible = () => !l.getAllLeafColumns().some((c) => !(c.getIsVisible != null && c.getIsVisible())), l.getIsSomeColumnsVisible = () => l.getAllLeafColumns().some((c) => c.getIsVisible == null ? void 0 : c.getIsVisible()), l.getToggleAllColumnsVisibilityHandler = () => (c) => {
      var r;
      l.toggleAllColumnsVisible((r = c.target) == null ? void 0 : r.checked);
    };
  }
};
function tu(l, u) {
  return u ? u === "center" ? l.getCenterVisibleLeafColumns() : u === "left" ? l.getLeftVisibleLeafColumns() : l.getRightVisibleLeafColumns() : l.getVisibleLeafColumns();
}
const Ux = {
  createTable: (l) => {
    l._getGlobalFacetedRowModel = l.options.getFacetedRowModel && l.options.getFacetedRowModel(l, "__global__"), l.getGlobalFacetedRowModel = () => l.options.manualFiltering || !l._getGlobalFacetedRowModel ? l.getPreFilteredRowModel() : l._getGlobalFacetedRowModel(), l._getGlobalFacetedUniqueValues = l.options.getFacetedUniqueValues && l.options.getFacetedUniqueValues(l, "__global__"), l.getGlobalFacetedUniqueValues = () => l._getGlobalFacetedUniqueValues ? l._getGlobalFacetedUniqueValues() : /* @__PURE__ */ new Map(), l._getGlobalFacetedMinMaxValues = l.options.getFacetedMinMaxValues && l.options.getFacetedMinMaxValues(l, "__global__"), l.getGlobalFacetedMinMaxValues = () => {
      if (l._getGlobalFacetedMinMaxValues)
        return l._getGlobalFacetedMinMaxValues();
    };
  }
}, Vx = {
  getInitialState: (l) => ({
    globalFilter: void 0,
    ...l
  }),
  getDefaultOptions: (l) => ({
    onGlobalFilterChange: Gt("globalFilter", l),
    globalFilterFn: "auto",
    getColumnCanGlobalFilter: (u) => {
      var c;
      const r = (c = l.getCoreRowModel().flatRows[0]) == null || (c = c._getAllCellsByColumnId()[u.id]) == null ? void 0 : c.getValue();
      return typeof r == "string" || typeof r == "number";
    }
  }),
  createColumn: (l, u) => {
    l.getCanGlobalFilter = () => {
      var c, r, s, d;
      return ((c = l.columnDef.enableGlobalFilter) != null ? c : !0) && ((r = u.options.enableGlobalFilter) != null ? r : !0) && ((s = u.options.enableFilters) != null ? s : !0) && ((d = u.options.getColumnCanGlobalFilter == null ? void 0 : u.options.getColumnCanGlobalFilter(l)) != null ? d : !0) && !!l.accessorFn;
    };
  },
  createTable: (l) => {
    l.getGlobalAutoFilterFn = () => qn.includesString, l.getGlobalFilterFn = () => {
      var u, c;
      const {
        globalFilterFn: r
      } = l.options;
      return tr(r) ? r : r === "auto" ? l.getGlobalAutoFilterFn() : (u = (c = l.options.filterFns) == null ? void 0 : c[r]) != null ? u : qn[r];
    }, l.setGlobalFilter = (u) => {
      l.options.onGlobalFilterChange == null || l.options.onGlobalFilterChange(u);
    }, l.resetGlobalFilter = (u) => {
      l.setGlobalFilter(u ? void 0 : l.initialState.globalFilter);
    };
  }
}, Lx = {
  getInitialState: (l) => ({
    expanded: {},
    ...l
  }),
  getDefaultOptions: (l) => ({
    onExpandedChange: Gt("expanded", l),
    paginateExpandedRows: !0
  }),
  createTable: (l) => {
    let u = !1, c = !1;
    l._autoResetExpanded = () => {
      var r, s;
      if (!u) {
        l._queue(() => {
          u = !0;
        });
        return;
      }
      if ((r = (s = l.options.autoResetAll) != null ? s : l.options.autoResetExpanded) != null ? r : !l.options.manualExpanding) {
        if (c) return;
        c = !0, l._queue(() => {
          l.resetExpanded(), c = !1;
        });
      }
    }, l.setExpanded = (r) => l.options.onExpandedChange == null ? void 0 : l.options.onExpandedChange(r), l.toggleAllRowsExpanded = (r) => {
      r ?? !l.getIsAllRowsExpanded() ? l.setExpanded(!0) : l.setExpanded({});
    }, l.resetExpanded = (r) => {
      var s, d;
      l.setExpanded(r ? {} : (s = (d = l.initialState) == null ? void 0 : d.expanded) != null ? s : {});
    }, l.getCanSomeRowsExpand = () => l.getPrePaginationRowModel().flatRows.some((r) => r.getCanExpand()), l.getToggleAllRowsExpandedHandler = () => (r) => {
      r.persist == null || r.persist(), l.toggleAllRowsExpanded();
    }, l.getIsSomeRowsExpanded = () => {
      const r = l.getState().expanded;
      return r === !0 || Object.values(r).some(Boolean);
    }, l.getIsAllRowsExpanded = () => {
      const r = l.getState().expanded;
      return typeof r == "boolean" ? r === !0 : !(!Object.keys(r).length || l.getRowModel().flatRows.some((s) => !s.getIsExpanded()));
    }, l.getExpandedDepth = () => {
      let r = 0;
      return (l.getState().expanded === !0 ? Object.keys(l.getRowModel().rowsById) : Object.keys(l.getState().expanded)).forEach((d) => {
        const g = d.split(".");
        r = Math.max(r, g.length);
      }), r;
    }, l.getPreExpandedRowModel = () => l.getSortedRowModel(), l.getExpandedRowModel = () => (!l._getExpandedRowModel && l.options.getExpandedRowModel && (l._getExpandedRowModel = l.options.getExpandedRowModel(l)), l.options.manualExpanding || !l._getExpandedRowModel ? l.getPreExpandedRowModel() : l._getExpandedRowModel());
  },
  createRow: (l, u) => {
    l.toggleExpanded = (c) => {
      u.setExpanded((r) => {
        var s;
        const d = r === !0 ? !0 : !!(r != null && r[l.id]);
        let g = {};
        if (r === !0 ? Object.keys(u.getRowModel().rowsById).forEach((v) => {
          g[v] = !0;
        }) : g = r, c = (s = c) != null ? s : !d, !d && c)
          return {
            ...g,
            [l.id]: !0
          };
        if (d && !c) {
          const {
            [l.id]: v,
            ...y
          } = g;
          return y;
        }
        return r;
      });
    }, l.getIsExpanded = () => {
      var c;
      const r = u.getState().expanded;
      return !!((c = u.options.getIsRowExpanded == null ? void 0 : u.options.getIsRowExpanded(l)) != null ? c : r === !0 || r != null && r[l.id]);
    }, l.getCanExpand = () => {
      var c, r, s;
      return (c = u.options.getRowCanExpand == null ? void 0 : u.options.getRowCanExpand(l)) != null ? c : ((r = u.options.enableExpanding) != null ? r : !0) && !!((s = l.subRows) != null && s.length);
    }, l.getIsAllParentsExpanded = () => {
      let c = !0, r = l;
      for (; c && r.parentId; )
        r = u.getRow(r.parentId, !0), c = r.getIsExpanded();
      return c;
    }, l.getToggleExpandedHandler = () => {
      const c = l.getCanExpand();
      return () => {
        c && l.toggleExpanded();
      };
    };
  }
}, vf = 0, hf = 10, Ps = () => ({
  pageIndex: vf,
  pageSize: hf
}), Bx = {
  getInitialState: (l) => ({
    ...l,
    pagination: {
      ...Ps(),
      ...l == null ? void 0 : l.pagination
    }
  }),
  getDefaultOptions: (l) => ({
    onPaginationChange: Gt("pagination", l)
  }),
  createTable: (l) => {
    let u = !1, c = !1;
    l._autoResetPageIndex = () => {
      var r, s;
      if (!u) {
        l._queue(() => {
          u = !0;
        });
        return;
      }
      if ((r = (s = l.options.autoResetAll) != null ? s : l.options.autoResetPageIndex) != null ? r : !l.options.manualPagination) {
        if (c) return;
        c = !0, l._queue(() => {
          l.resetPageIndex(), c = !1;
        });
      }
    }, l.setPagination = (r) => {
      const s = (d) => Rl(r, d);
      return l.options.onPaginationChange == null ? void 0 : l.options.onPaginationChange(s);
    }, l.resetPagination = (r) => {
      var s;
      l.setPagination(r ? Ps() : (s = l.initialState.pagination) != null ? s : Ps());
    }, l.setPageIndex = (r) => {
      l.setPagination((s) => {
        let d = Rl(r, s.pageIndex);
        const g = typeof l.options.pageCount > "u" || l.options.pageCount === -1 ? Number.MAX_SAFE_INTEGER : l.options.pageCount - 1;
        return d = Math.max(0, Math.min(d, g)), {
          ...s,
          pageIndex: d
        };
      });
    }, l.resetPageIndex = (r) => {
      var s, d;
      l.setPageIndex(r ? vf : (s = (d = l.initialState) == null || (d = d.pagination) == null ? void 0 : d.pageIndex) != null ? s : vf);
    }, l.resetPageSize = (r) => {
      var s, d;
      l.setPageSize(r ? hf : (s = (d = l.initialState) == null || (d = d.pagination) == null ? void 0 : d.pageSize) != null ? s : hf);
    }, l.setPageSize = (r) => {
      l.setPagination((s) => {
        const d = Math.max(1, Rl(r, s.pageSize)), g = s.pageSize * s.pageIndex, v = Math.floor(g / d);
        return {
          ...s,
          pageIndex: v,
          pageSize: d
        };
      });
    }, l.setPageCount = (r) => l.setPagination((s) => {
      var d;
      let g = Rl(r, (d = l.options.pageCount) != null ? d : -1);
      return typeof g == "number" && (g = Math.max(-1, g)), {
        ...s,
        pageCount: g
      };
    }), l.getPageOptions = oe(() => [l.getPageCount()], (r) => {
      let s = [];
      return r && r > 0 && (s = [...new Array(r)].fill(null).map((d, g) => g)), s;
    }, re(l.options, "debugTable")), l.getCanPreviousPage = () => l.getState().pagination.pageIndex > 0, l.getCanNextPage = () => {
      const {
        pageIndex: r
      } = l.getState().pagination, s = l.getPageCount();
      return s === -1 ? !0 : s === 0 ? !1 : r < s - 1;
    }, l.previousPage = () => l.setPageIndex((r) => r - 1), l.nextPage = () => l.setPageIndex((r) => r + 1), l.firstPage = () => l.setPageIndex(0), l.lastPage = () => l.setPageIndex(l.getPageCount() - 1), l.getPrePaginationRowModel = () => l.getExpandedRowModel(), l.getPaginationRowModel = () => (!l._getPaginationRowModel && l.options.getPaginationRowModel && (l._getPaginationRowModel = l.options.getPaginationRowModel(l)), l.options.manualPagination || !l._getPaginationRowModel ? l.getPrePaginationRowModel() : l._getPaginationRowModel()), l.getPageCount = () => {
      var r;
      return (r = l.options.pageCount) != null ? r : Math.ceil(l.getRowCount() / l.getState().pagination.pageSize);
    }, l.getRowCount = () => {
      var r;
      return (r = l.options.rowCount) != null ? r : l.getPrePaginationRowModel().rows.length;
    };
  }
}, Ws = () => ({
  top: [],
  bottom: []
}), Gx = {
  getInitialState: (l) => ({
    rowPinning: Ws(),
    ...l
  }),
  getDefaultOptions: (l) => ({
    onRowPinningChange: Gt("rowPinning", l)
  }),
  createRow: (l, u) => {
    l.pin = (c, r, s) => {
      const d = r ? l.getLeafRows().map((y) => {
        let {
          id: b
        } = y;
        return b;
      }) : [], g = s ? l.getParentRows().map((y) => {
        let {
          id: b
        } = y;
        return b;
      }) : [], v = /* @__PURE__ */ new Set([...g, l.id, ...d]);
      u.setRowPinning((y) => {
        var b, C;
        if (c === "bottom") {
          var h, E;
          return {
            top: ((h = y == null ? void 0 : y.top) != null ? h : []).filter((j) => !(v != null && v.has(j))),
            bottom: [...((E = y == null ? void 0 : y.bottom) != null ? E : []).filter((j) => !(v != null && v.has(j))), ...Array.from(v)]
          };
        }
        if (c === "top") {
          var w, H;
          return {
            top: [...((w = y == null ? void 0 : y.top) != null ? w : []).filter((j) => !(v != null && v.has(j))), ...Array.from(v)],
            bottom: ((H = y == null ? void 0 : y.bottom) != null ? H : []).filter((j) => !(v != null && v.has(j)))
          };
        }
        return {
          top: ((b = y == null ? void 0 : y.top) != null ? b : []).filter((j) => !(v != null && v.has(j))),
          bottom: ((C = y == null ? void 0 : y.bottom) != null ? C : []).filter((j) => !(v != null && v.has(j)))
        };
      });
    }, l.getCanPin = () => {
      var c;
      const {
        enableRowPinning: r,
        enablePinning: s
      } = u.options;
      return typeof r == "function" ? r(l) : (c = r ?? s) != null ? c : !0;
    }, l.getIsPinned = () => {
      const c = [l.id], {
        top: r,
        bottom: s
      } = u.getState().rowPinning, d = c.some((v) => r == null ? void 0 : r.includes(v)), g = c.some((v) => s == null ? void 0 : s.includes(v));
      return d ? "top" : g ? "bottom" : !1;
    }, l.getPinnedIndex = () => {
      var c, r;
      const s = l.getIsPinned();
      if (!s) return -1;
      const d = (c = s === "top" ? u.getTopRows() : u.getBottomRows()) == null ? void 0 : c.map((g) => {
        let {
          id: v
        } = g;
        return v;
      });
      return (r = d == null ? void 0 : d.indexOf(l.id)) != null ? r : -1;
    };
  },
  createTable: (l) => {
    l.setRowPinning = (u) => l.options.onRowPinningChange == null ? void 0 : l.options.onRowPinningChange(u), l.resetRowPinning = (u) => {
      var c, r;
      return l.setRowPinning(u ? Ws() : (c = (r = l.initialState) == null ? void 0 : r.rowPinning) != null ? c : Ws());
    }, l.getIsSomeRowsPinned = (u) => {
      var c;
      const r = l.getState().rowPinning;
      if (!u) {
        var s, d;
        return !!((s = r.top) != null && s.length || (d = r.bottom) != null && d.length);
      }
      return !!((c = r[u]) != null && c.length);
    }, l._getPinnedRows = (u, c, r) => {
      var s;
      return ((s = l.options.keepPinnedRows) == null || s ? (
        //get all rows that are pinned even if they would not be otherwise visible
        //account for expanded parent rows, but not pagination or filtering
        (c ?? []).map((g) => {
          const v = l.getRow(g, !0);
          return v.getIsAllParentsExpanded() ? v : null;
        })
      ) : (
        //else get only visible rows that are pinned
        (c ?? []).map((g) => u.find((v) => v.id === g))
      )).filter(Boolean).map((g) => ({
        ...g,
        position: r
      }));
    }, l.getTopRows = oe(() => [l.getRowModel().rows, l.getState().rowPinning.top], (u, c) => l._getPinnedRows(u, c, "top"), re(l.options, "debugRows")), l.getBottomRows = oe(() => [l.getRowModel().rows, l.getState().rowPinning.bottom], (u, c) => l._getPinnedRows(u, c, "bottom"), re(l.options, "debugRows")), l.getCenterRows = oe(() => [l.getRowModel().rows, l.getState().rowPinning.top, l.getState().rowPinning.bottom], (u, c, r) => {
      const s = /* @__PURE__ */ new Set([...c ?? [], ...r ?? []]);
      return u.filter((d) => !s.has(d.id));
    }, re(l.options, "debugRows"));
  }
}, qx = {
  getInitialState: (l) => ({
    rowSelection: {},
    ...l
  }),
  getDefaultOptions: (l) => ({
    onRowSelectionChange: Gt("rowSelection", l),
    enableRowSelection: !0,
    enableMultiRowSelection: !0,
    enableSubRowSelection: !0
    // enableGroupingRowSelection: false,
    // isAdditiveSelectEvent: (e: unknown) => !!e.metaKey,
    // isInclusiveSelectEvent: (e: unknown) => !!e.shiftKey,
  }),
  createTable: (l) => {
    l.setRowSelection = (u) => l.options.onRowSelectionChange == null ? void 0 : l.options.onRowSelectionChange(u), l.resetRowSelection = (u) => {
      var c;
      return l.setRowSelection(u ? {} : (c = l.initialState.rowSelection) != null ? c : {});
    }, l.toggleAllRowsSelected = (u) => {
      l.setRowSelection((c) => {
        u = typeof u < "u" ? u : !l.getIsAllRowsSelected();
        const r = {
          ...c
        }, s = l.getPreGroupedRowModel().flatRows;
        return u ? s.forEach((d) => {
          d.getCanSelect() && (r[d.id] = !0);
        }) : s.forEach((d) => {
          delete r[d.id];
        }), r;
      });
    }, l.toggleAllPageRowsSelected = (u) => l.setRowSelection((c) => {
      const r = typeof u < "u" ? u : !l.getIsAllPageRowsSelected(), s = {
        ...c
      };
      return l.getRowModel().rows.forEach((d) => {
        yf(s, d.id, r, !0, l);
      }), s;
    }), l.getPreSelectedRowModel = () => l.getCoreRowModel(), l.getSelectedRowModel = oe(() => [l.getState().rowSelection, l.getCoreRowModel()], (u, c) => Object.keys(u).length ? ef(l, c) : {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, re(l.options, "debugTable")), l.getFilteredSelectedRowModel = oe(() => [l.getState().rowSelection, l.getFilteredRowModel()], (u, c) => Object.keys(u).length ? ef(l, c) : {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, re(l.options, "debugTable")), l.getGroupedSelectedRowModel = oe(() => [l.getState().rowSelection, l.getSortedRowModel()], (u, c) => Object.keys(u).length ? ef(l, c) : {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, re(l.options, "debugTable")), l.getIsAllRowsSelected = () => {
      const u = l.getFilteredRowModel().flatRows, {
        rowSelection: c
      } = l.getState();
      let r = !!(u.length && Object.keys(c).length);
      return r && u.some((s) => s.getCanSelect() && !c[s.id]) && (r = !1), r;
    }, l.getIsAllPageRowsSelected = () => {
      const u = l.getPaginationRowModel().flatRows.filter((s) => s.getCanSelect()), {
        rowSelection: c
      } = l.getState();
      let r = !!u.length;
      return r && u.some((s) => !c[s.id]) && (r = !1), r;
    }, l.getIsSomeRowsSelected = () => {
      var u;
      const c = Object.keys((u = l.getState().rowSelection) != null ? u : {}).length;
      return c > 0 && c < l.getFilteredRowModel().flatRows.length;
    }, l.getIsSomePageRowsSelected = () => {
      const u = l.getPaginationRowModel().flatRows;
      return l.getIsAllPageRowsSelected() ? !1 : u.filter((c) => c.getCanSelect()).some((c) => c.getIsSelected() || c.getIsSomeSelected());
    }, l.getToggleAllRowsSelectedHandler = () => (u) => {
      l.toggleAllRowsSelected(u.target.checked);
    }, l.getToggleAllPageRowsSelectedHandler = () => (u) => {
      l.toggleAllPageRowsSelected(u.target.checked);
    };
  },
  createRow: (l, u) => {
    l.toggleSelected = (c, r) => {
      const s = l.getIsSelected();
      u.setRowSelection((d) => {
        var g;
        if (c = typeof c < "u" ? c : !s, l.getCanSelect() && s === c)
          return d;
        const v = {
          ...d
        };
        return yf(v, l.id, c, (g = r == null ? void 0 : r.selectChildren) != null ? g : !0, u), v;
      });
    }, l.getIsSelected = () => {
      const {
        rowSelection: c
      } = u.getState();
      return Bf(l, c);
    }, l.getIsSomeSelected = () => {
      const {
        rowSelection: c
      } = u.getState();
      return Sf(l, c) === "some";
    }, l.getIsAllSubRowsSelected = () => {
      const {
        rowSelection: c
      } = u.getState();
      return Sf(l, c) === "all";
    }, l.getCanSelect = () => {
      var c;
      return typeof u.options.enableRowSelection == "function" ? u.options.enableRowSelection(l) : (c = u.options.enableRowSelection) != null ? c : !0;
    }, l.getCanSelectSubRows = () => {
      var c;
      return typeof u.options.enableSubRowSelection == "function" ? u.options.enableSubRowSelection(l) : (c = u.options.enableSubRowSelection) != null ? c : !0;
    }, l.getCanMultiSelect = () => {
      var c;
      return typeof u.options.enableMultiRowSelection == "function" ? u.options.enableMultiRowSelection(l) : (c = u.options.enableMultiRowSelection) != null ? c : !0;
    }, l.getToggleSelectedHandler = () => {
      const c = l.getCanSelect();
      return (r) => {
        var s;
        c && l.toggleSelected((s = r.target) == null ? void 0 : s.checked);
      };
    };
  }
}, yf = (l, u, c, r, s) => {
  var d;
  const g = s.getRow(u, !0);
  c ? (g.getCanMultiSelect() || Object.keys(l).forEach((v) => delete l[v]), g.getCanSelect() && (l[u] = !0)) : delete l[u], r && (d = g.subRows) != null && d.length && g.getCanSelectSubRows() && g.subRows.forEach((v) => yf(l, v.id, c, r, s));
};
function ef(l, u) {
  const c = l.getState().rowSelection, r = [], s = {}, d = function(g, v) {
    return g.map((y) => {
      var b;
      const C = Bf(y, c);
      if (C && (r.push(y), s[y.id] = y), (b = y.subRows) != null && b.length && (y = {
        ...y,
        subRows: d(y.subRows)
      }), C)
        return y;
    }).filter(Boolean);
  };
  return {
    rows: d(u.rows),
    flatRows: r,
    rowsById: s
  };
}
function Bf(l, u) {
  var c;
  return (c = u[l.id]) != null ? c : !1;
}
function Sf(l, u, c) {
  var r;
  if (!((r = l.subRows) != null && r.length)) return !1;
  let s = !0, d = !1;
  return l.subRows.forEach((g) => {
    if (!(d && !s) && (g.getCanSelect() && (Bf(g, u) ? d = !0 : s = !1), g.subRows && g.subRows.length)) {
      const v = Sf(g, u);
      v === "all" ? d = !0 : (v === "some" && (d = !0), s = !1);
    }
  }), s ? "all" : d ? "some" : !1;
}
const xf = /([0-9]+)/gm, Kx = (l, u, c) => xh(Ol(l.getValue(c)).toLowerCase(), Ol(u.getValue(c)).toLowerCase()), Yx = (l, u, c) => xh(Ol(l.getValue(c)), Ol(u.getValue(c))), Xx = (l, u, c) => Gf(Ol(l.getValue(c)).toLowerCase(), Ol(u.getValue(c)).toLowerCase()), Qx = (l, u, c) => Gf(Ol(l.getValue(c)), Ol(u.getValue(c))), Zx = (l, u, c) => {
  const r = l.getValue(c), s = u.getValue(c);
  return r > s ? 1 : r < s ? -1 : 0;
}, Fx = (l, u, c) => Gf(l.getValue(c), u.getValue(c));
function Gf(l, u) {
  return l === u ? 0 : l > u ? 1 : -1;
}
function Ol(l) {
  return typeof l == "number" ? isNaN(l) || l === 1 / 0 || l === -1 / 0 ? "" : String(l) : typeof l == "string" ? l : "";
}
function xh(l, u) {
  const c = l.split(xf).filter(Boolean), r = u.split(xf).filter(Boolean);
  for (; c.length && r.length; ) {
    const s = c.shift(), d = r.shift(), g = parseInt(s, 10), v = parseInt(d, 10), y = [g, v].sort();
    if (isNaN(y[0])) {
      if (s > d)
        return 1;
      if (d > s)
        return -1;
      continue;
    }
    if (isNaN(y[1]))
      return isNaN(g) ? -1 : 1;
    if (g > v)
      return 1;
    if (v > g)
      return -1;
  }
  return c.length - r.length;
}
const Ji = {
  alphanumeric: Kx,
  alphanumericCaseSensitive: Yx,
  text: Xx,
  textCaseSensitive: Qx,
  datetime: Zx,
  basic: Fx
}, Ix = {
  getInitialState: (l) => ({
    sorting: [],
    ...l
  }),
  getDefaultColumnDef: () => ({
    sortingFn: "auto",
    sortUndefined: 1
  }),
  getDefaultOptions: (l) => ({
    onSortingChange: Gt("sorting", l),
    isMultiSortEvent: (u) => u.shiftKey
  }),
  createColumn: (l, u) => {
    l.getAutoSortingFn = () => {
      const c = u.getFilteredRowModel().flatRows.slice(10);
      let r = !1;
      for (const s of c) {
        const d = s == null ? void 0 : s.getValue(l.id);
        if (Object.prototype.toString.call(d) === "[object Date]")
          return Ji.datetime;
        if (typeof d == "string" && (r = !0, d.split(xf).length > 1))
          return Ji.alphanumeric;
      }
      return r ? Ji.text : Ji.basic;
    }, l.getAutoSortDir = () => {
      const c = u.getFilteredRowModel().flatRows[0];
      return typeof (c == null ? void 0 : c.getValue(l.id)) == "string" ? "asc" : "desc";
    }, l.getSortingFn = () => {
      var c, r;
      if (!l)
        throw new Error();
      return tr(l.columnDef.sortingFn) ? l.columnDef.sortingFn : l.columnDef.sortingFn === "auto" ? l.getAutoSortingFn() : (c = (r = u.options.sortingFns) == null ? void 0 : r[l.columnDef.sortingFn]) != null ? c : Ji[l.columnDef.sortingFn];
    }, l.toggleSorting = (c, r) => {
      const s = l.getNextSortingOrder(), d = typeof c < "u" && c !== null;
      u.setSorting((g) => {
        const v = g == null ? void 0 : g.find((w) => w.id === l.id), y = g == null ? void 0 : g.findIndex((w) => w.id === l.id);
        let b = [], C, h = d ? c : s === "desc";
        if (g != null && g.length && l.getCanMultiSort() && r ? v ? C = "toggle" : C = "add" : g != null && g.length && y !== g.length - 1 ? C = "replace" : v ? C = "toggle" : C = "replace", C === "toggle" && (d || s || (C = "remove")), C === "add") {
          var E;
          b = [...g, {
            id: l.id,
            desc: h
          }], b.splice(0, b.length - ((E = u.options.maxMultiSortColCount) != null ? E : Number.MAX_SAFE_INTEGER));
        } else C === "toggle" ? b = g.map((w) => w.id === l.id ? {
          ...w,
          desc: h
        } : w) : C === "remove" ? b = g.filter((w) => w.id !== l.id) : b = [{
          id: l.id,
          desc: h
        }];
        return b;
      });
    }, l.getFirstSortDir = () => {
      var c, r;
      return ((c = (r = l.columnDef.sortDescFirst) != null ? r : u.options.sortDescFirst) != null ? c : l.getAutoSortDir() === "desc") ? "desc" : "asc";
    }, l.getNextSortingOrder = (c) => {
      var r, s;
      const d = l.getFirstSortDir(), g = l.getIsSorted();
      return g ? g !== d && ((r = u.options.enableSortingRemoval) == null || r) && // If enableSortRemove, enable in general
      (!(c && (s = u.options.enableMultiRemove) != null) || s) ? !1 : g === "desc" ? "asc" : "desc" : d;
    }, l.getCanSort = () => {
      var c, r;
      return ((c = l.columnDef.enableSorting) != null ? c : !0) && ((r = u.options.enableSorting) != null ? r : !0) && !!l.accessorFn;
    }, l.getCanMultiSort = () => {
      var c, r;
      return (c = (r = l.columnDef.enableMultiSort) != null ? r : u.options.enableMultiSort) != null ? c : !!l.accessorFn;
    }, l.getIsSorted = () => {
      var c;
      const r = (c = u.getState().sorting) == null ? void 0 : c.find((s) => s.id === l.id);
      return r ? r.desc ? "desc" : "asc" : !1;
    }, l.getSortIndex = () => {
      var c, r;
      return (c = (r = u.getState().sorting) == null ? void 0 : r.findIndex((s) => s.id === l.id)) != null ? c : -1;
    }, l.clearSorting = () => {
      u.setSorting((c) => c != null && c.length ? c.filter((r) => r.id !== l.id) : []);
    }, l.getToggleSortingHandler = () => {
      const c = l.getCanSort();
      return (r) => {
        c && (r.persist == null || r.persist(), l.toggleSorting == null || l.toggleSorting(void 0, l.getCanMultiSort() ? u.options.isMultiSortEvent == null ? void 0 : u.options.isMultiSortEvent(r) : !1));
      };
    };
  },
  createTable: (l) => {
    l.setSorting = (u) => l.options.onSortingChange == null ? void 0 : l.options.onSortingChange(u), l.resetSorting = (u) => {
      var c, r;
      l.setSorting(u ? [] : (c = (r = l.initialState) == null ? void 0 : r.sorting) != null ? c : []);
    }, l.getPreSortedRowModel = () => l.getGroupedRowModel(), l.getSortedRowModel = () => (!l._getSortedRowModel && l.options.getSortedRowModel && (l._getSortedRowModel = l.options.getSortedRowModel(l)), l.options.manualSorting || !l._getSortedRowModel ? l.getPreSortedRowModel() : l._getSortedRowModel());
  }
}, $x = [
  mx,
  Hx,
  Dx,
  Ax,
  hx,
  yx,
  Ux,
  //depends on ColumnFaceting
  Vx,
  //depends on ColumnFiltering
  Ix,
  Ox,
  //depends on RowSorting
  Lx,
  Bx,
  Gx,
  qx,
  Nx
];
function kx(l) {
  var u, c;
  const r = [...$x, ...(u = l._features) != null ? u : []];
  let s = {
    _features: r
  };
  const d = s._features.reduce((E, w) => Object.assign(E, w.getDefaultOptions == null ? void 0 : w.getDefaultOptions(s)), {}), g = (E) => s.options.mergeOptions ? s.options.mergeOptions(d, E) : {
    ...d,
    ...E
  };
  let y = {
    ...{},
    ...(c = l.initialState) != null ? c : {}
  };
  s._features.forEach((E) => {
    var w;
    y = (w = E.getInitialState == null ? void 0 : E.getInitialState(y)) != null ? w : y;
  });
  const b = [];
  let C = !1;
  const h = {
    _features: r,
    options: {
      ...d,
      ...l
    },
    initialState: y,
    _queue: (E) => {
      b.push(E), C || (C = !0, Promise.resolve().then(() => {
        for (; b.length; )
          b.shift()();
        C = !1;
      }).catch((w) => setTimeout(() => {
        throw w;
      })));
    },
    reset: () => {
      s.setState(s.initialState);
    },
    setOptions: (E) => {
      const w = Rl(E, s.options);
      s.options = g(w);
    },
    getState: () => s.options.state,
    setState: (E) => {
      s.options.onStateChange == null || s.options.onStateChange(E);
    },
    _getRowId: (E, w, H) => {
      var j;
      return (j = s.options.getRowId == null ? void 0 : s.options.getRowId(E, w, H)) != null ? j : `${H ? [H.id, w].join(".") : w}`;
    },
    getCoreRowModel: () => (s._getCoreRowModel || (s._getCoreRowModel = s.options.getCoreRowModel(s)), s._getCoreRowModel()),
    // The final calls start at the bottom of the model,
    // expanded rows, which then work their way up
    getRowModel: () => s.getPaginationRowModel(),
    //in next version, we should just pass in the row model as the optional 2nd arg
    getRow: (E, w) => {
      let H = (w ? s.getPrePaginationRowModel() : s.getRowModel()).rowsById[E];
      if (!H && (H = s.getCoreRowModel().rowsById[E], !H))
        throw new Error();
      return H;
    },
    _getDefaultColumnDef: oe(() => [s.options.defaultColumn], (E) => {
      var w;
      return E = (w = E) != null ? w : {}, {
        header: (H) => {
          const j = H.header.column.columnDef;
          return j.accessorKey ? j.accessorKey : j.accessorFn ? j.id : null;
        },
        // footer: props => props.header.column.id,
        cell: (H) => {
          var j, V;
          return (j = (V = H.renderValue()) == null || V.toString == null ? void 0 : V.toString()) != null ? j : null;
        },
        ...s._features.reduce((H, j) => Object.assign(H, j.getDefaultColumnDef == null ? void 0 : j.getDefaultColumnDef()), {}),
        ...E
      };
    }, re(l, "debugColumns")),
    _getColumnDefs: () => s.options.columns,
    getAllColumns: oe(() => [s._getColumnDefs()], (E) => {
      const w = function(H, j, V) {
        return V === void 0 && (V = 0), H.map((U) => {
          const Q = px(s, U, V, j), X = U;
          return Q.columns = X.columns ? w(X.columns, Q, V + 1) : [], Q;
        });
      };
      return w(E);
    }, re(l, "debugColumns")),
    getAllFlatColumns: oe(() => [s.getAllColumns()], (E) => E.flatMap((w) => w.getFlatColumns()), re(l, "debugColumns")),
    _getAllFlatColumnsById: oe(() => [s.getAllFlatColumns()], (E) => E.reduce((w, H) => (w[H.id] = H, w), {}), re(l, "debugColumns")),
    getAllLeafColumns: oe(() => [s.getAllColumns(), s._getOrderColumnsFn()], (E, w) => {
      let H = E.flatMap((j) => j.getLeafColumns());
      return w(H);
    }, re(l, "debugColumns")),
    getColumn: (E) => s._getAllFlatColumnsById()[E]
  };
  Object.assign(s, h);
  for (let E = 0; E < s._features.length; E++) {
    const w = s._features[E];
    w == null || w.createTable == null || w.createTable(s);
  }
  return s;
}
function bh() {
  return (l) => oe(() => [l.options.data], (u) => {
    const c = {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, r = function(s, d, g) {
      d === void 0 && (d = 0);
      const v = [];
      for (let b = 0; b < s.length; b++) {
        const C = vx(l, l._getRowId(s[b], b, g), s[b], b, d, void 0, g == null ? void 0 : g.id);
        if (c.flatRows.push(C), c.rowsById[C.id] = C, v.push(C), l.options.getSubRows) {
          var y;
          C.originalSubRows = l.options.getSubRows(s[b], b), (y = C.originalSubRows) != null && y.length && (C.subRows = r(C.originalSubRows, d + 1, C));
        }
      }
      return v;
    };
    return c.rows = r(u), c;
  }, re(l.options, "debugTable", "getRowModel", () => l._autoResetPageIndex()));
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
function Wo(l, u) {
  return l ? Jx(l) ? /* @__PURE__ */ x.createElement(l, u) : l : null;
}
function Jx(l) {
  return Px(l) || typeof l == "function" || Wx(l);
}
function Px(l) {
  return typeof l == "function" && (() => {
    const u = Object.getPrototypeOf(l);
    return u.prototype && u.prototype.isReactComponent;
  })();
}
function Wx(l) {
  return typeof l == "object" && typeof l.$$typeof == "symbol" && ["react.memo", "react.forward_ref"].includes(l.$$typeof.description);
}
function Ch(l) {
  const u = {
    state: {},
    // Dummy state
    onStateChange: () => {
    },
    // noop
    renderFallbackValue: null,
    ...l
  }, [c] = x.useState(() => ({
    current: kx(u)
  })), [r, s] = x.useState(() => c.current.initialState);
  return c.current.setOptions((d) => ({
    ...d,
    ...l,
    state: {
      ...r,
      ...l.state
    },
    // Similarly, we'll maintain both our internal state and any user-provided
    // state.
    onStateChange: (g) => {
      s(g), l.onStateChange == null || l.onStateChange(g);
    }
  })), c.current;
}
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const eb = (l) => l.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(), _h = (...l) => l.filter((u, c, r) => !!u && u.trim() !== "" && r.indexOf(u) === c).join(" ").trim();
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
var tb = {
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
const nb = x.forwardRef(
  ({
    color: l = "currentColor",
    size: u = 24,
    strokeWidth: c = 2,
    absoluteStrokeWidth: r,
    className: s = "",
    children: d,
    iconNode: g,
    ...v
  }, y) => x.createElement(
    "svg",
    {
      ref: y,
      ...tb,
      width: u,
      height: u,
      stroke: l,
      strokeWidth: r ? Number(c) * 24 / Number(u) : c,
      className: _h("lucide", s),
      ...v
    },
    [
      ...g.map(([b, C]) => x.createElement(b, C)),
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
const mt = (l, u) => {
  const c = x.forwardRef(
    ({ className: r, ...s }, d) => x.createElement(nb, {
      ref: d,
      iconNode: u,
      className: _h(`lucide-${eb(l)}`, r),
      ...s
    })
  );
  return c.displayName = `${l}`, c;
};
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Eh = mt("Building2", [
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
const lb = mt("ChevronLeft", [
  ["path", { d: "m15 18-6-6 6-6", key: "1wnfg3" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ab = mt("ChevronRight", [
  ["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const zh = mt("CircleCheck", [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["path", { d: "m9 12 2 2 4-4", key: "dzmm74" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ib = mt("Columns3", [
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
const Rh = mt("Ellipsis", [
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
const Bv = mt("Info", [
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
const Th = mt("KeyRound", [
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
const ub = mt("Network", [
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
const ob = mt("Pencil", [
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
const rb = mt("Plus", [
  ["path", { d: "M5 12h14", key: "1ays0h" }],
  ["path", { d: "M12 5v14", key: "s699le" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Oh = mt("RefreshCw", [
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
const wh = mt("Search", [
  ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }],
  ["path", { d: "m21 21-4.3-4.3", key: "1qie3q" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Dh = mt("ShieldCheck", [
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
const iu = mt("TriangleAlert", [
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
const cb = mt("X", [
  ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
  ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
]), Wl = "praxis-identity";
function sb(l) {
  if (!l || typeof l.locale != "string" || typeof l.hasCapability != "function" || typeof l.request != "function")
    throw new TypeError("Praxis Identity host contract is invalid");
}
const tf = {
  read: "praxis_service_workload_key.read",
  create: "praxis_service_workload_key.create",
  revoke: "praxis_service_workload_key.revoke"
};
class Xe extends Error {
  constructor(u, c) {
    super(c), this.status = u, this.code = c, this.name = "ApiFailure";
  }
}
const nf = "/praxis/management/service-workload-keys", fb = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/, db = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,255}$/, Gv = /^[a-z][a-z0-9_.:-]{0,127}$/, gb = /^[A-Za-z0-9_-]{43}$/;
class pb {
  constructor(u) {
    this.host = u;
  }
  async list(u) {
    const c = new URLSearchParams({ limit: "50" });
    u && c.set("after", u);
    const r = await this.host.request({
      audience: Wl,
      path: `${nf}?${c.toString()}`,
      init: { method: "GET", headers: { Accept: "application/json" } }
    });
    return vb(await ea(r));
  }
  async rotate(u) {
    const c = await this.host.request({
      audience: Wl,
      path: nf,
      init: {
        method: "POST",
        headers: qv(u.idempotencyKey),
        body: JSON.stringify({
          application_key: u.applicationKey,
          source_key_id: u.sourceKeyId,
          key_id: u.keyId,
          public_key: u.publicKey,
          ...u.expiresAtMillis === void 0 ? {} : { expires_at_ms: u.expiresAtMillis },
          reason: u.reason,
          confirmation: "confirmed"
        })
      }
    }), r = await ea(c), s = Kv(c), d = Mh(r);
    return d.revision !== s && Yn(), d;
  }
  async revoke(u) {
    const c = await this.host.request({
      audience: Wl,
      path: `${nf}/${encodeURIComponent(u.applicationKey)}/${encodeURIComponent(u.keyId)}/revoke`,
      init: {
        method: "POST",
        headers: qv(u.idempotencyKey, u.expectedRevision),
        body: JSON.stringify({ reason: u.reason, confirmation: "confirmed" })
      }
    }), r = await ea(c), s = Kv(c);
    (!Wa(r) || !Pa(r, ["application_key", "key_id", "status", "revision", "updated_at_ms"]) || r.application_key !== u.applicationKey || r.key_id !== u.keyId || r.status !== "revoked" || !nr(r.revision) || r.revision !== s || !$o(r.updated_at_ms)) && Yn();
  }
}
function qv(l, u) {
  if (u !== void 0 && !nr(u)) throw new Xe(400, "invalid_request");
  return {
    Accept: "application/json",
    "Content-Type": "application/json",
    "Idempotency-Key": l,
    ...u === void 0 ? {} : { "If-Match": `"${u}"` }
  };
}
function Kv(l) {
  const u = l.headers.get("ETag");
  (u === null || !/^"[1-9][0-9]*"$/.test(u)) && Yn();
  const c = u.slice(1, -1), r = Number(c);
  return (!nr(r) || String(r) !== c) && Yn(), r;
}
async function ea(l, u = 64 * 1024) {
  var s, d;
  if (!l.ok) throw await mb(l);
  if (((d = (s = l.headers.get("Content-Type")) == null ? void 0 : s.split(";", 1)[0]) == null ? void 0 : d.trim().toLowerCase()) !== "application/json") throw new Xe(502, "invalid_response");
  const r = await Ah(l, u);
  try {
    return JSON.parse(r);
  } catch {
    throw new Xe(502, "invalid_response");
  }
}
async function mb(l) {
  var c, r;
  let u = "request_failed";
  try {
    if (((r = (c = l.headers.get("Content-Type")) == null ? void 0 : c.split(";", 1)[0]) == null ? void 0 : r.trim().toLowerCase()) === "application/json") {
      const d = JSON.parse(await Ah(l, 8192));
      Wa(d) && Nh(d.code, 1, 128) && (u = d.code);
    }
  } catch {
  }
  return new Xe(l.status, u);
}
async function Ah(l, u) {
  const c = Number(l.headers.get("Content-Length"));
  if (Number.isFinite(c) && c > u) throw new Xe(502, "response_too_large");
  if (!l.body) return "";
  const r = l.body.getReader(), s = new TextDecoder();
  let d = 0, g = "";
  for (; ; ) {
    const { done: v, value: y } = await r.read();
    if (v) break;
    if (d += y.byteLength, d > u)
      throw await r.cancel(), new Xe(502, "response_too_large");
    g += s.decode(y, { stream: !0 });
  }
  return g + s.decode();
}
function vb(l) {
  (!Wa(l) || !(Pa(l, ["items"]) || Pa(l, ["items", "next_cursor"])) || !Array.isArray(l.items) || l.items.length > 50) && Yn();
  const u = l.next_cursor;
  return u !== void 0 && !Nh(u, 1, 512) && Yn(), { items: l.items.map(Mh), ...u === void 0 ? {} : { nextCursor: u } };
}
function Mh(l) {
  Wa(l) || Yn();
  const u = l.status, c = l.permissions, r = ["application_key", "subject_id", "key_id", "public_key_thumbprint", "authorization_revision", "permissions", "status", "revision", "created_at_ms", "updated_at_ms", ...l.expires_at_ms === void 0 ? [] : ["expires_at_ms"]];
  return (!Pa(l, r) || !Io(l.application_key) || !Io(l.subject_id) || !Io(l.key_id) || typeof l.public_key_thumbprint != "string" || !gb.test(l.public_key_thumbprint) || typeof l.authorization_revision != "string" || !db.test(l.authorization_revision) || u !== "active" && u !== "revoked" || !nr(l.revision) || !Array.isArray(c) || c.length > 128 || !$o(l.created_at_ms) || !$o(l.updated_at_ms) || l.updated_at_ms < l.created_at_ms || l.expires_at_ms !== void 0 && !$o(l.expires_at_ms)) && Yn(), {
    applicationKey: l.application_key,
    subjectId: l.subject_id,
    keyId: l.key_id,
    publicKeyThumbprint: l.public_key_thumbprint,
    authorizationRevision: l.authorization_revision,
    permissions: c.map(hb),
    status: u,
    revision: l.revision,
    createdAtMillis: l.created_at_ms,
    updatedAtMillis: l.updated_at_ms,
    ...l.expires_at_ms === void 0 ? {} : { expiresAtMillis: l.expires_at_ms }
  };
}
function hb(l) {
  return (!Wa(l) || !Pa(l, ["audience", "grant"]) || !Io(l.audience) || !Wa(l.grant) || !Pa(l.grant, ["resource", "action"]) || typeof l.grant.resource != "string" || !Gv.test(l.grant.resource) || typeof l.grant.action != "string" || !Gv.test(l.grant.action)) && Yn(), { audience: l.audience, grant: { resource: l.grant.resource, action: l.grant.action } };
}
function Io(l) {
  return typeof l == "string" && fb.test(l);
}
function Nh(l, u, c) {
  return typeof l == "string" && l.length >= u && l.length <= c && !/[\u0000\r\n]/.test(l);
}
function $o(l) {
  return typeof l == "number" && Number.isSafeInteger(l) && l > 0;
}
function nr(l) {
  return typeof l == "number" && Number.isSafeInteger(l) && l > 0;
}
function Pa(l, u) {
  return Object.keys(l).length === u.length && u.every((r) => Object.prototype.hasOwnProperty.call(l, r));
}
function Wa(l) {
  return typeof l == "object" && l !== null && !Array.isArray(l);
}
function Yn() {
  throw new Xe(502, "invalid_response");
}
var yb = Object.defineProperty, Jt = (l, u) => yb(l, "name", { value: u, configurable: !0 });
// @__NO_SIDE_EFFECTS__
function Sb(l, u) {
  const c = x.createContext(u);
  c.displayName = l + "Context";
  const r = /* @__PURE__ */ Jt((d) => {
    const { children: g, ...v } = d, y = x.useMemo(() => v, Object.values(v));
    return /* @__PURE__ */ m.jsx(c.Provider, { value: y, children: g });
  }, "Provider");
  r.displayName = l + "Provider";
  function s(d, g = {}) {
    const { optional: v = !1 } = g, y = x.useContext(c);
    if (y) return y;
    if (u !== void 0) return u;
    if (!v)
      throw new Error(`\`${d}\` must be used within \`${l}\``);
  }
  return Jt(s, "useContext"), [r, s];
}
Jt(Sb, "createContext");
// @__NO_SIDE_EFFECTS__
function qf(l, u = []) {
  let c = [];
  function r(d, g) {
    const v = x.createContext(g);
    v.displayName = d + "Context";
    const y = c.length;
    c = [...c, g];
    const b = /* @__PURE__ */ Jt((h) => {
      var U;
      const { scope: E, children: w, ...H } = h, j = ((U = E == null ? void 0 : E[l]) == null ? void 0 : U[y]) || v, V = x.useMemo(() => H, Object.values(H));
      return /* @__PURE__ */ m.jsx(j.Provider, { value: V, children: w });
    }, "Provider");
    b.displayName = d + "Provider";
    function C(h, E, w = {}) {
      var U;
      const { optional: H = !1 } = w, j = ((U = E == null ? void 0 : E[l]) == null ? void 0 : U[y]) || v, V = x.useContext(j);
      if (V) return V;
      if (g !== void 0) return g;
      if (!H)
        throw new Error(`\`${h}\` must be used within \`${d}\``);
    }
    return Jt(C, "useContext"), [b, C];
  }
  Jt(r, "createContext");
  const s = /* @__PURE__ */ Jt(() => {
    const d = c.map((g) => x.createContext(g));
    return /* @__PURE__ */ Jt(function(v) {
      const y = (v == null ? void 0 : v[l]) || d;
      return x.useMemo(
        () => ({ [`__scope${l}`]: { ...v, [l]: y } }),
        [v, y]
      );
    }, "useScope");
  }, "createScope");
  return s.scopeName = l, [r, jh(s, ...u)];
}
Jt(qf, "createContextScope");
function jh(...l) {
  const u = l[0];
  if (l.length === 1) return u;
  const c = /* @__PURE__ */ Jt(() => {
    const r = l.map((s) => ({
      useScope: s(),
      scopeName: s.scopeName
    }));
    return /* @__PURE__ */ Jt(function(d) {
      const g = r.reduce((v, { useScope: y, scopeName: b }) => {
        const h = y(d)[`__scope${b}`];
        return { ...v, ...h };
      }, {});
      return x.useMemo(() => ({ [`__scope${u.scopeName}`]: g }), [g]);
    }, "useComposedScopes");
  }, "createScope");
  return c.scopeName = u.scopeName, c;
}
Jt(jh, "composeContextScopes");
var xb = Object.defineProperty, Kf = (l, u) => xb(l, "name", { value: u, configurable: !0 });
function bf(l, u) {
  if (typeof l == "function")
    return l(u);
  l != null && (l.current = u);
}
Kf(bf, "setRef");
function Hh(...l) {
  return (u) => {
    let c = !1;
    const r = l.map((s) => {
      const d = bf(s, u);
      return !c && typeof d == "function" && (c = !0), d;
    });
    if (c)
      return () => {
        for (let s = 0; s < r.length; s++) {
          const d = r[s];
          typeof d == "function" ? d() : bf(l[s], null);
        }
      };
  };
}
Kf(Hh, "composeRefs");
function Qn(...l) {
  return x.useCallback(Hh(...l), l);
}
Kf(Qn, "useComposedRefs");
var Uh = !!(typeof window < "u" && window.document && window.document.createElement), bb = Object.defineProperty, ti = (l, u) => bb(l, "name", { value: u, configurable: !0 });
function En(l, u, { checkForDefaultPrevented: c = !0 } = {}) {
  return /* @__PURE__ */ ti(function(s) {
    if (l == null || l(s), c === !1 || !s || !s.defaultPrevented)
      return u == null ? void 0 : u(s);
  }, "handleEvent");
}
ti(En, "composeEventHandlers");
function Cb(l) {
  var u;
  if (!Uh)
    throw new Error("Cannot access window outside of the DOM");
  return ((u = l == null ? void 0 : l.ownerDocument) == null ? void 0 : u.defaultView) ?? window;
}
ti(Cb, "getOwnerWindow");
function Cf(l) {
  if (!Uh)
    throw new Error("Cannot access document outside of the DOM");
  return (l == null ? void 0 : l.ownerDocument) ?? document;
}
ti(Cf, "getOwnerDocument");
function Vh(l, u = !1) {
  const { activeElement: c } = Cf(l);
  if (!(c != null && c.nodeName))
    return null;
  if (Lh(c) && c.contentDocument)
    return Vh(c.contentDocument.body, u);
  if (u) {
    const r = c.getAttribute("aria-activedescendant");
    if (r) {
      const s = Cf(c).getElementById(r);
      if (s)
        return s;
    }
  }
  return c;
}
ti(Vh, "getActiveElement");
function Lh(l) {
  return l.tagName === "IFRAME";
}
ti(Lh, "isFrame");
var on = globalThis != null && globalThis.document ? x.useLayoutEffect : () => {
}, _b = Object.defineProperty, Eb = (l, u) => _b(l, "name", { value: u, configurable: !0 }), zb = ta[" useId ".trim().toString()] || (() => {
}), Rb = 0;
function er(l) {
  const [u, c] = x.useState(zb());
  return on(() => {
    l || c((r) => r ?? String(Rb++));
  }, [l]), l || (u ? `radix-${u}` : "");
}
Eb(er, "useId");
var Tb = Object.defineProperty, Ob = (l, u) => Tb(l, "name", { value: u, configurable: !0 }), Yv = ta[" useEffectEvent ".trim().toString()], Xv = ta[" useInsertionEffect ".trim().toString()];
function Bh(l) {
  if (typeof Yv == "function")
    return Yv(l);
  const u = x.useRef(() => {
    throw new Error("Cannot call an event handler while rendering.");
  });
  return typeof Xv == "function" ? Xv(() => {
    u.current = l;
  }) : on(() => {
    u.current = l;
  }), x.useMemo(() => ((...c) => {
    var r;
    return (r = u.current) == null ? void 0 : r.call(u, ...c);
  }), []);
}
Ob(Bh, "useEffectEvent");
var wb = Object.defineProperty, uu = (l, u) => wb(l, "name", { value: u, configurable: !0 }), Db = ta[" useInsertionEffect ".trim().toString()] || on;
function Gh({
  prop: l,
  defaultProp: u,
  onChange: c = /* @__PURE__ */ uu(() => {
  }, "onChange"),
  caller: r
}) {
  const [s, d, g] = qh({
    defaultProp: u,
    onChange: c
  }), v = l !== void 0, y = v ? l : s, b = x.useCallback(
    (C) => {
      var h;
      if (v) {
        const E = Kh(C) ? C(l) : C;
        E !== l && ((h = g.current) == null || h.call(g, E));
      } else
        d(C);
    },
    [v, l, d, g]
  );
  return [y, b];
}
uu(Gh, "useControllableState");
function qh({
  defaultProp: l,
  onChange: u
}) {
  const [c, r] = x.useState(l), s = x.useRef(c), d = x.useRef(u);
  return Db(() => {
    d.current = u;
  }, [u]), x.useEffect(() => {
    var g;
    s.current !== c && ((g = d.current) == null || g.call(d, c), s.current = c);
  }, [c, s]), [c, r, d];
}
uu(qh, "useUncontrolledState");
function Kh(l) {
  return typeof l == "function";
}
uu(Kh, "isFunction");
var Qv = Symbol("RADIX:SYNC_STATE");
function Ab(l, u, c, r) {
  const { prop: s, defaultProp: d, onChange: g, caller: v } = u, y = s !== void 0, b = Bh(g), C = [{ ...c, state: d }];
  r && C.push(r);
  const [h, E] = x.useReducer(
    (V, U) => {
      if (U.type === Qv)
        return { ...V, state: U.state };
      const Q = l(V, U);
      return y && !Object.is(Q.state, V.state) && b(Q.state), Q;
    },
    ...C
  ), w = h.state, H = x.useRef(w);
  x.useEffect(() => {
    H.current !== w && (H.current = w, y || b(w));
  }, [w, H, y]);
  const j = x.useMemo(() => s !== void 0 ? { ...h, state: s } : h, [h, s]);
  return x.useEffect(() => {
    y && !Object.is(s, h.state) && E({ type: Qv, state: s });
  }, [s, h.state, y]), [j, E];
}
uu(Ab, "useControllableStateReducer");
var Yh = sh(), Mb = Object.defineProperty, Xh = (l, u) => Mb(l, "name", { value: u, configurable: !0 });
function Nb(l) {
  return !(!l || {}.toString.call(l) !== "[object Function]");
}
Xh(Nb, "isFunction");
function Qh(l) {
  return typeof l == "object" && l !== null && "then" in l;
}
Xh(Qh, "isPromiseLike");
var jb = Object.defineProperty, Zh = (l, u) => jb(l, "name", { value: u, configurable: !0 }), Zv = ta[" use ".trim().toString()], Hb = Symbol.for("react.lazy");
function Yf(l) {
  return l != null && typeof l == "object" && "$$typeof" in l && l.$$typeof === Hb && "_payload" in l && Qh(l._payload);
}
Zh(Yf, "isLazyComponent");
function Fh(l) {
  let u = l;
  for (; Yf(u) && typeof Zv == "function"; )
    u = Zv(u._payload);
  return u;
}
Zh(Fh, "useUnwrappedLazy");
var Ub = Object.defineProperty, zn = (l, u) => Ub(l, "name", { value: u, configurable: !0 }), Fv = ta[" use ".trim().toString()];
// @__NO_SIDE_EFFECTS__
function Xf(l) {
  const u = x.forwardRef((c, r) => {
    let { children: s, ...d } = c, g = null, v = !1;
    const y = [];
    s = Fh(s), x.Children.forEach(s, (E) => {
      var w;
      if (Jh(E)) {
        v = !0;
        const H = E;
        let j = "child" in H.props ? H.props.child : H.props.children;
        for (; Yf(j) && typeof Fv == "function"; )
          j = Fv(j._payload);
        g = Lb(H, j), y.push((w = g == null ? void 0 : g.props) == null ? void 0 : w.children);
      } else
        y.push(E);
    }), g ? g = x.cloneElement(g, void 0, y) : (
      // A `Slottable` was found but it didn't resolve to a single element (e.g.
      // it wrapped multiple elements, text, or a render-prop `child` that
      // wasn't an element). Don't fall back to treating the `Slottable` wrapper
      // itself as the slot target — throw a descriptive error below instead.
      !v && x.Children.count(s) === 1 && x.isValidElement(s) && (g = s)
    );
    const b = g ? kh(g) : void 0, C = Qn(r, b);
    if (!g) {
      if (s || s === 0)
        throw new Error(
          v ? Gb(l) : Bb(l)
        );
      return s;
    }
    const h = $h(d, g.props ?? {});
    return g.type !== x.Fragment && (h.ref = r ? C : b), x.cloneElement(g, h);
  });
  return u.displayName = `${l}.Slot`, u;
}
zn(Xf, "createSlot");
var Ih = Symbol.for("radix.slottable");
// @__NO_SIDE_EFFECTS__
function Vb(l) {
  const u = /* @__PURE__ */ zn((c) => "child" in c ? c.children(c.child) : c.children, "Slottable");
  return u.displayName = `${l}.Slottable`, u.__radixId = Ih, u;
}
zn(Vb, "createSlottable");
var Lb = /* @__PURE__ */ zn((l, u) => "child" in l.props ? x.isValidElement(u) ? x.cloneElement(u, void 0, l.props.children(u.props.children)) : null : x.isValidElement(u) ? u : null, "getSlottableElementFromSlottable");
function $h(l, u) {
  const c = { ...u };
  for (const r in u) {
    const s = l[r], d = u[r];
    /^on[A-Z]/.test(r) ? s && d ? c[r] = (...v) => {
      const y = d(...v);
      return s(...v), y;
    } : s && (c[r] = s) : r === "style" ? c[r] = { ...s, ...d } : r === "className" ? c[r] = [s, d].filter(Boolean).join(" ") : r === "aria-describedby" && (c[r] = Ph(d, s));
  }
  return { ...l, ...c };
}
zn($h, "mergeProps");
function kh(l) {
  var r, s;
  let u = (r = Object.getOwnPropertyDescriptor(l.props, "ref")) == null ? void 0 : r.get, c = u && "isReactWarning" in u && u.isReactWarning;
  return c ? l.ref : (u = (s = Object.getOwnPropertyDescriptor(l, "ref")) == null ? void 0 : s.get, c = u && "isReactWarning" in u && u.isReactWarning, c ? l.props.ref : l.props.ref || l.ref);
}
zn(kh, "getElementRef");
function Jh(l) {
  return x.isValidElement(l) && typeof l.type == "function" && "__radixId" in l.type && l.type.__radixId === Ih;
}
zn(Jh, "isSlottable");
function Ph(...l) {
  const u = /* @__PURE__ */ new Set();
  for (const c of l)
    if (typeof c == "string")
      for (const r of String(c).trim().split(/\s+/))
        r && u.add(r);
  return u.size > 0 ? Array.from(u).join(" ") : void 0;
}
zn(Ph, "concatAriaDescribedby");
var Bb = /* @__PURE__ */ zn((l) => `${l} failed to slot onto its children. Expected a single React element child or \`Slottable\`.`, "createSlotError"), Gb = /* @__PURE__ */ zn((l) => `${l} failed to slot onto its \`Slottable\`. Expected \`Slottable\` to receive a single React element child.`, "createSlottableError"), qb = Object.defineProperty, Kb = (l, u) => qb(l, "name", { value: u, configurable: !0 }), Yb = [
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
], wl = Yb.reduce((l, u) => {
  const c = /* @__PURE__ */ Xf(`Primitive.${u}`), r = x.forwardRef((s, d) => {
    const { asChild: g, ...v } = s, y = g ? c : u;
    return typeof window < "u" && (window[Symbol.for("radix-ui")] = !0), /* @__PURE__ */ m.jsx(y, { ...v, ref: d });
  });
  return r.displayName = `Primitive.${u}`, { ...l, [u]: r };
}, {});
function Wh(l, u) {
  l && Yh.flushSync(() => l.dispatchEvent(u));
}
Kb(Wh, "dispatchDiscreteCustomEvent");
var Xb = Object.defineProperty, Qb = (l, u) => Xb(l, "name", { value: u, configurable: !0 }), Iv = ta[" useInsertionEffect ".trim().toString()];
function ei(l) {
  const u = x.useRef(l);
  return typeof Iv == "function" ? Iv(() => {
    u.current = l;
  }) : on(() => {
    u.current = l;
  }), x.useMemo(() => ((...c) => {
    var r;
    return (r = u.current) == null ? void 0 : r.call(u, ...c);
  }), []);
}
Qb(ei, "useCallbackRef");
var Zb = Object.defineProperty, Je = (l, u) => Zb(l, "name", { value: u, configurable: !0 }), _f = "dismissableLayer.update", Fb = "dismissableLayer.pointerDownOutside", Ib = "dismissableLayer.focusOutside", $v, ey = x.createContext({
  layers: /* @__PURE__ */ new Set(),
  layersWithOutsidePointerEventsDisabled: /* @__PURE__ */ new Set(),
  branches: /* @__PURE__ */ new Set(),
  // Outside elements that belong to a layer's own dismiss affordance (eg, a
  // dialog overlay). Pressing them should dismiss the layer regardless of
  // whether or not they stop propagation.
  //
  // See https://github.com/radix-ui/primitives/issues/3346
  dismissableSurfaces: /* @__PURE__ */ new Set()
}), $b = /* @__PURE__ */ x.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Je(function(u, c) {
    const {
      disableOutsidePointerEvents: r = !1,
      deferPointerDownOutside: s = !1,
      onEscapeKeyDown: d,
      onPointerDownOutside: g,
      onFocusOutside: v,
      onInteractOutside: y,
      onDismiss: b,
      ...C
    } = u, h = x.useContext(ey), [E, w] = x.useState(null), H = (E == null ? void 0 : E.ownerDocument) ?? (globalThis == null ? void 0 : globalThis.document), [, j] = x.useState({}), V = Qn(c, w), U = Array.from(h.layers), [Q] = [
      ...h.layersWithOutsidePointerEventsDisabled
    ].slice(-1), X = Q ? U.indexOf(Q) : -1, W = E ? U.indexOf(E) : -1, N = h.layersWithOutsidePointerEventsDisabled.size > 0 || r, Y = W >= X, q = x.useRef(!1), Z = ny(
      (se) => {
        g == null || g(se), y == null || y(se), se.defaultPrevented || b == null || b();
      },
      {
        ownerDocument: H,
        deferPointerDownOutside: s,
        isDeferredPointerDownOutsideRef: q,
        dismissableSurfaces: h.dismissableSurfaces,
        shouldHandlePointerDownOutside: x.useCallback(
          (se) => {
            if (!(se instanceof Node))
              return !1;
            const Pe = [...h.branches].some(
              (dt) => dt.contains(se)
            );
            return Y && !Pe;
          },
          [h.branches, Y]
        )
      }
    ), ce = ly((se) => {
      if (s && q.current)
        return;
      const Pe = se.target;
      [...h.branches].some((je) => je.contains(Pe)) || (v == null || v(se), y == null || y(se), se.defaultPrevented || b == null || b());
    }, H), me = E ? W === U.length - 1 : !1, ze = ei((se) => {
      se.key === "Escape" && (se.isComposing || se.keyCode === 229 || (d == null || d(se), !se.defaultPrevented && b && (se.preventDefault(), b())));
    });
    return x.useEffect(() => {
      if (me)
        return H.addEventListener("keydown", ze, { capture: !0 }), () => H.removeEventListener("keydown", ze, { capture: !0 });
    }, [H, me, ze]), x.useEffect(() => {
      if (E)
        return r && (h.layersWithOutsidePointerEventsDisabled.size === 0 && ($v = H.body.style.pointerEvents, H.body.style.pointerEvents = "none"), h.layersWithOutsidePointerEventsDisabled.add(E)), h.layers.add(E), Ef(), () => {
          r && (h.layersWithOutsidePointerEventsDisabled.delete(E), h.layersWithOutsidePointerEventsDisabled.size === 0 && (H.body.style.pointerEvents = $v));
        };
    }, [E, H, r, h]), x.useEffect(() => () => {
      E && (h.layers.delete(E), h.layersWithOutsidePointerEventsDisabled.delete(E), Ef());
    }, [E, h]), x.useEffect(() => {
      const se = /* @__PURE__ */ Je(() => j({}), "handleUpdate");
      return document.addEventListener(_f, se), () => document.removeEventListener(_f, se);
    }, []), /* @__PURE__ */ m.jsx(
      wl.div,
      {
        ...C,
        ref: V,
        style: {
          pointerEvents: N ? Y ? "auto" : "none" : void 0,
          ...u.style
        },
        onFocusCapture: En(u.onFocusCapture, ce.onFocusCapture),
        onBlurCapture: En(u.onBlurCapture, ce.onBlurCapture),
        onPointerDownCapture: En(
          u.onPointerDownCapture,
          Z.onPointerDownCapture
        )
      }
    );
  }, "DismissableLayer")
), kv = /* @__PURE__ */ Je(() => {
}, "NOOP_CLICK_LISTENER_FOR_IOS_SAFARI_TAPS");
function ty() {
  const l = x.useContext(ey), [u, c] = x.useState(null);
  return x.useEffect(() => {
    if (u)
      return l.dismissableSurfaces.add(u), u.addEventListener("click", kv), () => {
        l.dismissableSurfaces.delete(u), u.removeEventListener("click", kv);
      };
  }, [u, l.dismissableSurfaces]), c;
}
Je(ty, "useDismissableLayerSurface");
var kb = /* @__PURE__ */ Je(() => !0, "IS_TRUE");
function ny(l, u) {
  const {
    ownerDocument: c = globalThis == null ? void 0 : globalThis.document,
    deferPointerDownOutside: r = !1,
    isDeferredPointerDownOutsideRef: s,
    dismissableSurfaces: d,
    shouldHandlePointerDownOutside: g = kb
  } = u, v = ei(l), y = x.useRef(!1), b = x.useRef(!1), C = x.useRef(/* @__PURE__ */ new Map()), h = x.useRef((E) => {
  });
  return x.useEffect(() => {
    let E = !0;
    const w = /* @__PURE__ */ new Set();
    function H() {
      b.current = !1, s.current = !1, C.current.clear();
    }
    Je(H, "resetOutsideInteraction");
    function j() {
      return Array.from(C.current.values()).some(Boolean);
    }
    Je(j, "isOutsideInteractionIntercepted");
    function V(N) {
      if (!b.current)
        return;
      const Y = N.target;
      if (Y instanceof Node && [...d].some((Z) => Z.contains(Y)) || C.current.set(N.type, !0), N.type === "click") {
        const Z = window.setTimeout(() => {
          w.delete(Z), b.current && h.current(N);
        }, 0);
        w.add(Z);
      }
    }
    Je(V, "handleInteractionCapture");
    function U(N) {
      b.current && C.current.set(N.type, !1);
    }
    Je(U, "handleInteractionBubble");
    const Q = /* @__PURE__ */ Je((N) => {
      if (N.target && !y.current) {
        let Y = function() {
          c.removeEventListener("click", h.current);
          const Z = j();
          H(), Z || Qf(
            Fb,
            v,
            q,
            { discrete: !0 }
          );
        };
        if (Je(Y, "handleAndDispatchPointerDownOutsideEvent"), !g(N.target)) {
          c.removeEventListener("click", h.current), H(), y.current = !1;
          return;
        }
        const q = { originalEvent: N };
        b.current = !0, s.current = r && N.button === 0, C.current.clear(), !r || N.button !== 0 ? Y() : (c.removeEventListener("click", h.current), h.current = (Z) => {
          if (Z.isTrusted) {
            Y();
            return;
          }
          queueMicrotask(() => {
            E && b.current && Y();
          });
        }, c.addEventListener("click", h.current, { once: !0 }));
      } else
        c.removeEventListener("click", h.current), H();
      y.current = !1;
    }, "handlePointerDown"), X = [
      "pointerup",
      "mousedown",
      "mouseup",
      "touchstart",
      "touchend",
      "click"
    ];
    for (const N of X)
      c.addEventListener(N, V, !0), c.addEventListener(N, U);
    const W = window.setTimeout(() => {
      w.delete(W), c.addEventListener("pointerdown", Q);
    }, 0);
    return w.add(W), () => {
      E = !1, H();
      for (const N of w)
        window.clearTimeout(N);
      c.removeEventListener("pointerdown", Q), c.removeEventListener("click", h.current);
      for (const N of X)
        c.removeEventListener(N, V, !0), c.removeEventListener(N, U);
    };
  }, [
    c,
    v,
    r,
    s,
    d,
    g
  ]), {
    // ensures we check React component tree (not just DOM tree)
    onPointerDownCapture: /* @__PURE__ */ Je(() => y.current = !0, "onPointerDownCapture")
  };
}
Je(ny, "usePointerDownOutside");
function ly(l, u = globalThis == null ? void 0 : globalThis.document) {
  const c = ei(l), r = x.useRef(!1);
  return x.useEffect(() => {
    const s = /* @__PURE__ */ Je((d) => {
      d.target && !r.current && Qf(Ib, c, { originalEvent: d }, {
        discrete: !1
      });
    }, "handleFocus");
    return u.addEventListener("focusin", s), () => u.removeEventListener("focusin", s);
  }, [u, c]), {
    onFocusCapture: /* @__PURE__ */ Je(() => r.current = !0, "onFocusCapture"),
    onBlurCapture: /* @__PURE__ */ Je(() => r.current = !1, "onBlurCapture")
  };
}
Je(ly, "useFocusOutside");
function Ef() {
  const l = new CustomEvent(_f);
  document.dispatchEvent(l);
}
Je(Ef, "dispatchUpdate");
function Qf(l, u, c, { discrete: r }) {
  const s = c.originalEvent.target, d = new CustomEvent(l, { bubbles: !1, cancelable: !0, detail: c });
  u && s.addEventListener(l, u, { once: !0 }), r ? Wh(s, d) : s.dispatchEvent(d);
}
Je(Qf, "handleAndDispatchCustomEvent");
var Jb = Object.defineProperty, $e = (l, u) => Jb(l, "name", { value: u, configurable: !0 }), lf = "focusScope.autoFocusOnMount", af = "focusScope.autoFocusOnUnmount", Jv = { bubbles: !1, cancelable: !0 }, Pb = /* @__PURE__ */ x.forwardRef(
  /* @__PURE__ */ $e(function(u, c) {
    const {
      loop: r = !1,
      trapped: s = !1,
      branches: d,
      onMountAutoFocus: g,
      onUnmountAutoFocus: v,
      ...y
    } = u, [b, C] = x.useState(null), h = ei(g), E = ei(v), w = x.useRef(null), H = Qn(c, C), j = x.useRef(d);
    x.useEffect(() => {
      j.current = d;
    });
    const V = x.useCallback(
      (X) => {
        if (!X)
          return !1;
        if (b != null && b.contains(X))
          return !0;
        const W = j.current;
        return W ? W.some((N) => N.contains(X)) : !1;
      },
      [b]
    ), U = x.useRef({
      paused: !1,
      pause() {
        this.paused = !0;
      },
      resume() {
        this.paused = !1;
      }
    }).current;
    x.useEffect(() => {
      if (!s)
        return;
      function X(q) {
        if (U.paused || !b)
          return;
        const Z = q.target;
        V(Z) ? w.current = Z : Kn(w.current, { select: !0 });
      }
      $e(X, "handleFocusIn");
      function W(q) {
        if (U.paused || !b)
          return;
        const Z = q.relatedTarget;
        Z !== null && (V(Z) || Kn(w.current, { select: !0 }));
      }
      $e(W, "handleFocusOut");
      function N(q) {
        if (document.activeElement === document.body && !V(w.current)) {
          for (const ce of q)
            if (ce.removedNodes.length > 0) {
              Kn(b);
              return;
            }
        }
      }
      $e(N, "handleMutations"), document.addEventListener("focusin", X), document.addEventListener("focusout", W);
      const Y = new MutationObserver(N);
      return b && Y.observe(b, { childList: !0, subtree: !0 }), () => {
        document.removeEventListener("focusin", X), document.removeEventListener("focusout", W), Y.disconnect();
      };
    }, [s, b, U.paused, V]), x.useEffect(() => {
      if (b) {
        Pv.add(U);
        const X = document.activeElement;
        if (!b.contains(X)) {
          const N = new CustomEvent(lf, Jv);
          b.addEventListener(lf, h), b.dispatchEvent(N), N.defaultPrevented || (oy(dy(Zf(b)), { select: !0 }), document.activeElement === X && Kn(b));
        }
        return () => {
          b.removeEventListener(lf, h);
          const N = b.ownerDocument, Y = CustomEvent;
          setTimeout(() => {
            const q = new Y(af, Jv);
            b.addEventListener(af, E), b.dispatchEvent(q), q.defaultPrevented || Kn(X ?? N.body, { select: !0 }), b.removeEventListener(af, E), Pv.remove(U);
          }, 0);
        };
      }
    }, [b, h, E, U]);
    const Q = x.useCallback(
      (X) => {
        if (!r && !s || U.paused || X.nativeEvent.isComposing || X.keyCode === 229)
          return;
        const W = X.key === "Tab" && !X.altKey && !X.ctrlKey && !X.metaKey, N = document.activeElement;
        if (W && N) {
          const Y = X.currentTarget, [q, Z] = ry(Y);
          q && Z ? !X.shiftKey && N === Z ? (X.preventDefault(), r && Kn(q, { select: !0 })) : X.shiftKey && N === q && (X.preventDefault(), r && Kn(Z, { select: !0 })) : N === Y && X.preventDefault();
        }
      },
      [r, s, U.paused]
    );
    return /* @__PURE__ */ m.jsx(wl.div, { tabIndex: -1, ...y, ref: H, onKeyDown: Q });
  }, "FocusScope")
), ay = x.createContext(null);
function iy({ registry: l, children: u }) {
  return l ? /* @__PURE__ */ m.jsx(ay.Provider, { value: l, children: u }) : u;
}
$e(iy, "FocusScopeBranchProvider");
function uy() {
  const [l, u] = x.useState([]), c = x.useMemo(
    () => ({
      add: /* @__PURE__ */ $e((r) => u((s) => s.includes(r) ? s : [...s, r]), "add"),
      remove: /* @__PURE__ */ $e((r) => u((s) => s.filter((d) => d !== r)), "remove")
    }),
    []
  );
  return { nodes: l, registry: c };
}
$e(uy, "useFocusScopeBranchRegistry");
function Wb(l) {
  const u = x.useContext(ay);
  x.useEffect(() => {
    if (!(!l || !u))
      return u.add(l), () => u.remove(l);
  }, [l, u]);
}
$e(Wb, "useFocusScopeBranch");
function oy(l, { select: u = !1 } = {}) {
  const c = document.activeElement;
  for (const r of l)
    if (Kn(r, { select: u }), document.activeElement !== c) return;
}
$e(oy, "focusFirst");
function ry(l) {
  const u = Zf(l), c = zf(u, l), r = zf(u.reverse(), l);
  return [c, r];
}
$e(ry, "getTabbableEdges");
function Zf(l) {
  const u = [], r = l.ownerDocument.createTreeWalker(l, NodeFilter.SHOW_ELEMENT, {
    acceptNode: /* @__PURE__ */ $e((s) => {
      const d = s.tagName === "INPUT" && s.type === "hidden";
      return s.disabled || s.hidden || d ? NodeFilter.FILTER_SKIP : s.tabIndex >= 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
    }, "acceptNode")
  });
  for (; r.nextNode(); )
    u.push(r.currentNode);
  return u;
}
$e(Zf, "getTabbableCandidates");
function zf(l, u) {
  const c = typeof u.checkVisibility == "function" && u.checkVisibility({ checkVisibilityCSS: !0 });
  for (const r of l)
    if (!(c ? !r.checkVisibility({ checkVisibilityCSS: !0 }) : cy(r, { upTo: u })))
      return r;
}
$e(zf, "findVisible");
function cy(l, { upTo: u }) {
  if (getComputedStyle(l).visibility === "hidden") return !0;
  for (; l; ) {
    if (u !== void 0 && l === u) return !1;
    if (getComputedStyle(l).display === "none") return !0;
    l = l.parentElement;
  }
  return !1;
}
$e(cy, "isHidden");
function sy(l) {
  return l.tagName === "INPUT" && typeof l.select == "function";
}
$e(sy, "isSelectableInput");
function Kn(l, { select: u = !1 } = {}) {
  if (l && l.focus) {
    const r = (l.ownerDocument ?? document).activeElement;
    l.focus({ preventScroll: !0 }), l !== r && sy(l) && u && l.select();
  }
}
$e(Kn, "focus");
var Pv = fy();
function fy() {
  let l = [];
  return {
    add(u) {
      const c = l[0];
      u !== c && (c == null || c.pause()), l = Rf(l, u), l.unshift(u);
    },
    remove(u) {
      var c;
      l = Rf(l, u), (c = l[0]) == null || c.resume();
    }
  };
}
$e(fy, "createFocusScopesStack");
function Rf(l, u) {
  const c = [...l], r = c.indexOf(u);
  return r !== -1 && c.splice(r, 1), c;
}
$e(Rf, "arrayRemove");
function dy(l) {
  return l.filter((u) => u.tagName !== "A");
}
$e(dy, "removeLinks");
var eC = Object.defineProperty, tC = (l, u) => eC(l, "name", { value: u, configurable: !0 }), nC = /* @__PURE__ */ x.forwardRef(
  /* @__PURE__ */ tC(function(u, c) {
    var y;
    const { container: r, ...s } = u, [d, g] = x.useState(!1);
    on(() => g(!0), []);
    const v = r || d && ((y = globalThis == null ? void 0 : globalThis.document) == null ? void 0 : y.body);
    return v ? Yh.createPortal(/* @__PURE__ */ m.jsx(wl.div, { ...s, ref: c }), v) : null;
  }, "Portal")
), lC = Object.defineProperty, Xn = (l, u) => lC(l, "name", { value: u, configurable: !0 });
function gy(l, u) {
  return x.useReducer((c, r) => u[c][r] ?? c, l);
}
Xn(gy, "useStateMachine");
var Ff = /* @__PURE__ */ Xn((l) => {
  const { present: u, children: c } = l, r = py(u), s = typeof c == "function" ? c({ present: r.isPresent }) : x.Children.only(c), d = my(r.ref, vy(s));
  return typeof c == "function" || r.isPresent ? x.cloneElement(s, { ref: d }) : null;
}, "Presence");
function py(l) {
  const [u, c] = x.useState(), r = x.useRef(null), s = x.useRef(l), d = x.useRef("none"), g = x.useRef(void 0), v = l ? "mounted" : "unmounted", [y, b] = gy(v, {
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
  return x.useEffect(() => {
    y === "mounted" ? (d.current = g.current ?? ka(r.current), g.current = void 0) : d.current = "none";
  }, [y]), on(() => {
    const C = r.current, h = s.current;
    if (h !== l) {
      const w = d.current, H = ka(C);
      l ? (g.current = H, b("MOUNT")) : H === "none" || (C == null ? void 0 : C.display) === "none" ? b("UNMOUNT") : b(h && w !== H ? "ANIMATION_OUT" : "UNMOUNT"), s.current = l;
    }
  }, [l, b]), on(() => {
    if (u) {
      let C;
      const h = u.ownerDocument.defaultView ?? window, E = /* @__PURE__ */ Xn((H) => {
        const V = ka(r.current).includes(CSS.escape(H.animationName));
        if (H.target === u && V && (b("ANIMATION_END"), !s.current)) {
          const U = u.style.animationFillMode;
          u.style.animationFillMode = "forwards", C = h.setTimeout(() => {
            u.style.animationFillMode === "forwards" && (u.style.animationFillMode = U);
          });
        }
      }, "handleAnimationEnd"), w = /* @__PURE__ */ Xn((H) => {
        H.target === u && (d.current = ka(r.current));
      }, "handleAnimationStart");
      return u.addEventListener("animationstart", w), u.addEventListener("animationcancel", E), u.addEventListener("animationend", E), () => {
        h.clearTimeout(C), u.removeEventListener("animationstart", w), u.removeEventListener("animationcancel", E), u.removeEventListener("animationend", E);
      };
    } else
      b("ANIMATION_END");
  }, [u, b]), {
    isPresent: ["mounted", "unmountSuspended"].includes(y),
    ref: x.useCallback((C) => {
      if (C) {
        const h = getComputedStyle(C);
        r.current = h, g.current = ka(h);
      } else
        r.current = null;
      c(C);
    }, [])
  };
}
Xn(py, "usePresence");
function Tf(l, u) {
  if (typeof l == "function")
    return l(u);
  l != null && (l.current = u);
}
Xn(Tf, "setRef");
function my(...l) {
  const u = x.useRef(l);
  return u.current = l, x.useCallback((c) => {
    const r = u.current;
    let s = !1;
    const d = r.map((g) => {
      const v = Tf(g, c);
      return !s && typeof v == "function" && (s = !0), v;
    });
    if (s)
      return () => {
        for (let g = 0; g < d.length; g++) {
          const v = d[g];
          typeof v == "function" ? v() : Tf(r[g], null);
        }
      };
  }, []);
}
Xn(my, "useStableComposedRefs");
function ka(l) {
  return (l == null ? void 0 : l.animationName) || "none";
}
Xn(ka, "getAnimationName");
function vy(l) {
  var r, s;
  let u = (r = Object.getOwnPropertyDescriptor(l.props, "ref")) == null ? void 0 : r.get, c = u && "isReactWarning" in u && u.isReactWarning;
  return c ? l.ref : (u = (s = Object.getOwnPropertyDescriptor(l, "ref")) == null ? void 0 : s.get, c = u && "isReactWarning" in u && u.isReactWarning, c ? l.props.ref : l.props.ref || l.ref);
}
Xn(vy, "getElementRef");
var aC = Object.defineProperty, If = (l, u) => aC(l, "name", { value: u, configurable: !0 }), qo = 0, Cn = null;
function iC(l) {
  return $f(), l.children;
}
If(iC, "FocusGuards");
function $f() {
  x.useEffect(() => {
    Cn || (Cn = { start: Of(), end: Of() });
    const { start: l, end: u } = Cn;
    return document.body.firstElementChild !== l && document.body.insertAdjacentElement("afterbegin", l), document.body.lastElementChild !== u && document.body.insertAdjacentElement("beforeend", u), qo++, () => {
      qo === 1 && (Cn == null || Cn.start.remove(), Cn == null || Cn.end.remove(), Cn = null), qo = Math.max(0, qo - 1);
    };
  }, []);
}
If($f, "useFocusGuards");
function Of() {
  const l = document.createElement("span");
  return l.setAttribute("data-radix-focus-guard", ""), l.tabIndex = 0, l.style.outline = "none", l.style.opacity = "0", l.style.position = "fixed", l.style.pointerEvents = "none", l;
}
If(Of, "createFocusGuard");
var _n = function() {
  return _n = Object.assign || function(u) {
    for (var c, r = 1, s = arguments.length; r < s; r++) {
      c = arguments[r];
      for (var d in c) Object.prototype.hasOwnProperty.call(c, d) && (u[d] = c[d]);
    }
    return u;
  }, _n.apply(this, arguments);
};
function hy(l, u) {
  var c = {};
  for (var r in l) Object.prototype.hasOwnProperty.call(l, r) && u.indexOf(r) < 0 && (c[r] = l[r]);
  if (l != null && typeof Object.getOwnPropertySymbols == "function")
    for (var s = 0, r = Object.getOwnPropertySymbols(l); s < r.length; s++)
      u.indexOf(r[s]) < 0 && Object.prototype.propertyIsEnumerable.call(l, r[s]) && (c[r[s]] = l[r[s]]);
  return c;
}
function uC(l, u, c) {
  if (c || arguments.length === 2) for (var r = 0, s = u.length, d; r < s; r++)
    (d || !(r in u)) && (d || (d = Array.prototype.slice.call(u, 0, r)), d[r] = u[r]);
  return l.concat(d || Array.prototype.slice.call(u));
}
var ko = "right-scroll-bar-position", Jo = "width-before-scroll-bar", oC = "with-scroll-bars-hidden", rC = "--removed-body-scroll-bar-size";
function uf(l, u) {
  return typeof l == "function" ? l(u) : l && (l.current = u), l;
}
function cC(l, u) {
  var c = x.useState(function() {
    return {
      // value
      value: l,
      // last callback
      callback: u,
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
  return c.callback = u, c.facade;
}
var sC = typeof window < "u" ? x.useLayoutEffect : x.useEffect, Wv = /* @__PURE__ */ new WeakMap();
function fC(l, u) {
  var c = cC(null, function(r) {
    return l.forEach(function(s) {
      return uf(s, r);
    });
  });
  return sC(function() {
    var r = Wv.get(c);
    if (r) {
      var s = new Set(r), d = new Set(l), g = c.current;
      s.forEach(function(v) {
        d.has(v) || uf(v, null);
      }), d.forEach(function(v) {
        s.has(v) || uf(v, g);
      });
    }
    Wv.set(c, l);
  }, [l]), c;
}
function dC(l) {
  return l;
}
function gC(l, u) {
  u === void 0 && (u = dC);
  var c = [], r = !1, s = {
    read: function() {
      if (r)
        throw new Error("Sidecar: could not `read` from an `assigned` medium. `read` could be used only with `useMedium`.");
      return c.length ? c[c.length - 1] : l;
    },
    useMedium: function(d) {
      var g = u(d, r);
      return c.push(g), function() {
        c = c.filter(function(v) {
          return v !== g;
        });
      };
    },
    assignSyncMedium: function(d) {
      for (r = !0; c.length; ) {
        var g = c;
        c = [], g.forEach(d);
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
      var g = [];
      if (c.length) {
        var v = c;
        c = [], v.forEach(d), g = c;
      }
      var y = function() {
        var C = g;
        g = [], C.forEach(d);
      }, b = function() {
        return Promise.resolve().then(y);
      };
      b(), c = {
        push: function(C) {
          g.push(C), b();
        },
        filter: function(C) {
          return g = g.filter(C), c;
        }
      };
    }
  };
  return s;
}
function pC(l) {
  l === void 0 && (l = {});
  var u = gC(null);
  return u.options = _n({ async: !0, ssr: !1 }, l), u;
}
var yy = function(l) {
  var u = l.sideCar, c = hy(l, ["sideCar"]);
  if (!u)
    throw new Error("Sidecar: please provide `sideCar` property to import the right car");
  var r = u.read();
  if (!r)
    throw new Error("Sidecar medium not found");
  return x.createElement(r, _n({}, c));
};
yy.isSideCarExport = !0;
function mC(l, u) {
  return l.useMedium(u), yy;
}
var Sy = pC(), of = function() {
}, lr = x.forwardRef(function(l, u) {
  var c = x.useRef(null), r = x.useState({
    onScrollCapture: of,
    onWheelCapture: of,
    onTouchMoveCapture: of
  }), s = r[0], d = r[1], g = l.forwardProps, v = l.children, y = l.className, b = l.removeScrollBar, C = l.enabled, h = l.shards, E = l.sideCar, w = l.noRelative, H = l.noIsolation, j = l.inert, V = l.allowPinchZoom, U = l.as, Q = U === void 0 ? "div" : U, X = l.gapMode, W = hy(l, ["forwardProps", "children", "className", "removeScrollBar", "enabled", "shards", "sideCar", "noRelative", "noIsolation", "inert", "allowPinchZoom", "as", "gapMode"]), N = E, Y = fC([c, u]), q = _n(_n({}, W), s);
  return x.createElement(
    x.Fragment,
    null,
    C && x.createElement(N, { sideCar: Sy, removeScrollBar: b, shards: h, noRelative: w, noIsolation: H, inert: j, setCallbacks: d, allowPinchZoom: !!V, lockRef: c, gapMode: X }),
    g ? x.cloneElement(x.Children.only(v), _n(_n({}, q), { ref: Y })) : x.createElement(Q, _n({}, q, { className: y, ref: Y }), v)
  );
});
lr.defaultProps = {
  enabled: !0,
  removeScrollBar: !0,
  inert: !1
};
lr.classNames = {
  fullWidth: Jo,
  zeroRight: ko
};
var vC = function() {
  if (typeof __webpack_nonce__ < "u")
    return __webpack_nonce__;
};
function hC() {
  if (!document)
    return null;
  var l = document.createElement("style");
  l.type = "text/css";
  var u = vC();
  return u && l.setAttribute("nonce", u), l;
}
function yC(l, u) {
  l.styleSheet ? l.styleSheet.cssText = u : l.appendChild(document.createTextNode(u));
}
function SC(l) {
  var u = document.head || document.getElementsByTagName("head")[0];
  u.appendChild(l);
}
var xC = function() {
  var l = 0, u = null;
  return {
    add: function(c) {
      l == 0 && (u = hC()) && (yC(u, c), SC(u)), l++;
    },
    remove: function() {
      l--, !l && u && (u.parentNode && u.parentNode.removeChild(u), u = null);
    }
  };
}, bC = function() {
  var l = xC();
  return function(u, c) {
    x.useEffect(function() {
      return l.add(u), function() {
        l.remove();
      };
    }, [u && c]);
  };
}, xy = function() {
  var l = bC(), u = function(c) {
    var r = c.styles, s = c.dynamic;
    return l(r, s), null;
  };
  return u;
}, CC = {
  left: 0,
  top: 0,
  right: 0,
  gap: 0
}, rf = function(l) {
  return parseInt(l || "", 10) || 0;
}, _C = function(l) {
  var u = window.getComputedStyle(document.body), c = u[l === "padding" ? "paddingLeft" : "marginLeft"], r = u[l === "padding" ? "paddingTop" : "marginTop"], s = u[l === "padding" ? "paddingRight" : "marginRight"];
  return [rf(c), rf(r), rf(s)];
}, EC = function(l) {
  if (l === void 0 && (l = "margin"), typeof window > "u")
    return CC;
  var u = _C(l), c = document.documentElement.clientWidth, r = window.innerWidth;
  return {
    left: u[0],
    top: u[1],
    right: u[2],
    gap: Math.max(0, r - c + u[2] - u[0])
  };
}, zC = xy(), Ja = "data-scroll-locked", RC = function(l, u, c, r) {
  var s = l.left, d = l.top, g = l.right, v = l.gap;
  return c === void 0 && (c = "margin"), `
  .`.concat(oC, ` {
   overflow: hidden `).concat(r, `;
   padding-right: `).concat(v, "px ").concat(r, `;
  }
  body[`).concat(Ja, `] {
    overflow: hidden `).concat(r, `;
    overscroll-behavior: contain;
    `).concat([
    u && "position: relative ".concat(r, ";"),
    c === "margin" && `
    padding-left: `.concat(s, `px;
    padding-top: `).concat(d, `px;
    padding-right: `).concat(g, `px;
    margin-left:0;
    margin-top:0;
    margin-right: `).concat(v, "px ").concat(r, `;
    `),
    c === "padding" && "padding-right: ".concat(v, "px ").concat(r, ";")
  ].filter(Boolean).join(""), `
  }

  .`).concat(ko, ` {
    right: `).concat(v, "px ").concat(r, `;
  }

  .`).concat(Jo, ` {
    margin-right: `).concat(v, "px ").concat(r, `;
  }

  .`).concat(ko, " .").concat(ko, ` {
    right: 0 `).concat(r, `;
  }

  .`).concat(Jo, " .").concat(Jo, ` {
    margin-right: 0 `).concat(r, `;
  }

  body[`).concat(Ja, `] {
    `).concat(rC, ": ").concat(v, `px;
  }
`);
}, eh = function() {
  var l = parseInt(document.body.getAttribute(Ja) || "0", 10);
  return isFinite(l) ? l : 0;
}, TC = function() {
  x.useEffect(function() {
    return document.body.setAttribute(Ja, (eh() + 1).toString()), function() {
      var l = eh() - 1;
      l <= 0 ? document.body.removeAttribute(Ja) : document.body.setAttribute(Ja, l.toString());
    };
  }, []);
}, OC = function(l) {
  var u = l.noRelative, c = l.noImportant, r = l.gapMode, s = r === void 0 ? "margin" : r;
  TC();
  var d = x.useMemo(function() {
    return EC(s);
  }, [s]);
  return x.createElement(zC, { styles: RC(d, !u, s, c ? "" : "!important") });
}, wf = !1;
if (typeof window < "u")
  try {
    var Ko = Object.defineProperty({}, "passive", {
      get: function() {
        return wf = !0, !0;
      }
    });
    window.addEventListener("test", Ko, Ko), window.removeEventListener("test", Ko, Ko);
  } catch {
    wf = !1;
  }
var Fa = wf ? { passive: !1 } : !1, wC = function(l) {
  return l.tagName === "TEXTAREA";
}, by = function(l, u) {
  if (!(l instanceof Element))
    return !1;
  var c = window.getComputedStyle(l);
  return (
    // not-not-scrollable
    c[u] !== "hidden" && // contains scroll inside self
    !(c.overflowY === c.overflowX && !wC(l) && c[u] === "visible")
  );
}, DC = function(l) {
  return by(l, "overflowY");
}, AC = function(l) {
  return by(l, "overflowX");
}, th = function(l, u) {
  var c = u.ownerDocument, r = u;
  do {
    typeof ShadowRoot < "u" && r instanceof ShadowRoot && (r = r.host);
    var s = Cy(l, r);
    if (s) {
      var d = _y(l, r), g = d[1], v = d[2];
      if (g > v)
        return !0;
    }
    r = r.parentNode;
  } while (r && r !== c.body);
  return !1;
}, MC = function(l) {
  var u = l.scrollTop, c = l.scrollHeight, r = l.clientHeight;
  return [
    u,
    c,
    r
  ];
}, NC = function(l) {
  var u = l.scrollLeft, c = l.scrollWidth, r = l.clientWidth;
  return [
    u,
    c,
    r
  ];
}, Cy = function(l, u) {
  return l === "v" ? DC(u) : AC(u);
}, _y = function(l, u) {
  return l === "v" ? MC(u) : NC(u);
}, jC = function(l, u) {
  return l === "h" && u === "rtl" ? -1 : 1;
}, HC = function(l, u, c, r, s) {
  var d = jC(l, window.getComputedStyle(u).direction), g = d * r, v = c.target, y = u.contains(v), b = !1, C = g > 0, h = 0, E = 0;
  do {
    if (!v)
      break;
    var w = _y(l, v), H = w[0], j = w[1], V = w[2], U = j - V - d * H;
    (H || U) && Cy(l, v) && (h += U, E += H);
    var Q = v.parentNode;
    v = Q && Q.nodeType === Node.DOCUMENT_FRAGMENT_NODE ? Q.host : Q;
  } while (
    // portaled content
    !y && v !== document.body || // self content
    y && (u.contains(v) || u === v)
  );
  return (C && Math.abs(h) < 1 || !C && Math.abs(E) < 1) && (b = !0), b;
}, Yo = function(l) {
  return "changedTouches" in l ? [l.changedTouches[0].clientX, l.changedTouches[0].clientY] : [0, 0];
}, nh = function(l) {
  return [l.deltaX, l.deltaY];
}, lh = function(l) {
  return l && "current" in l ? l.current : l;
}, UC = function(l, u) {
  return l[0] === u[0] && l[1] === u[1];
}, VC = function(l) {
  return `
  .block-interactivity-`.concat(l, ` {pointer-events: none;}
  .allow-interactivity-`).concat(l, ` {pointer-events: all;}
`);
}, LC = 0, Ia = [];
function BC(l) {
  var u = x.useRef([]), c = x.useRef([0, 0]), r = x.useRef(), s = x.useState(LC++)[0], d = x.useState(xy)[0], g = x.useRef(l);
  x.useEffect(function() {
    g.current = l;
  }, [l]), x.useEffect(function() {
    if (l.inert) {
      document.body.classList.add("block-interactivity-".concat(s));
      var j = uC([l.lockRef.current], (l.shards || []).map(lh), !0).filter(Boolean);
      return j.forEach(function(V) {
        return V.classList.add("allow-interactivity-".concat(s));
      }), function() {
        document.body.classList.remove("block-interactivity-".concat(s)), j.forEach(function(V) {
          return V.classList.remove("allow-interactivity-".concat(s));
        });
      };
    }
  }, [l.inert, l.lockRef.current, l.shards]);
  var v = x.useCallback(function(j, V) {
    if ("touches" in j && j.touches.length === 2 || j.type === "wheel" && j.ctrlKey)
      return !g.current.allowPinchZoom;
    var U = Yo(j), Q = c.current, X = "deltaX" in j ? j.deltaX : Q[0] - U[0], W = "deltaY" in j ? j.deltaY : Q[1] - U[1], N, Y = j.target, q = Math.abs(X) > Math.abs(W) ? "h" : "v";
    if ("touches" in j && q === "h" && Y.type === "range")
      return !1;
    var Z = window.getSelection(), ce = Z && Z.anchorNode, me = ce ? ce === Y || ce.contains(Y) : !1;
    if (me)
      return !1;
    var ze = th(q, Y);
    if (!ze)
      return !0;
    if (ze ? N = q : (N = q === "v" ? "h" : "v", ze = th(q, Y)), !ze)
      return !1;
    if (!r.current && "changedTouches" in j && (X || W) && (r.current = N), !N)
      return !0;
    var se = r.current || N;
    return HC(se, V, j, se === "h" ? X : W);
  }, []), y = x.useCallback(function(j) {
    var V = j;
    if (!(!Ia.length || Ia[Ia.length - 1] !== d)) {
      var U = "deltaY" in V ? nh(V) : Yo(V), Q = u.current.filter(function(N) {
        return N.name === V.type && (N.target === V.target || V.target === N.shadowParent) && UC(N.delta, U);
      })[0];
      if (Q && Q.should) {
        V.cancelable && V.preventDefault();
        return;
      }
      if (!Q) {
        var X = (g.current.shards || []).map(lh).filter(Boolean).filter(function(N) {
          return N.contains(V.target);
        }), W = X.length > 0 ? v(V, X[0]) : !g.current.noIsolation;
        W && V.cancelable && V.preventDefault();
      }
    }
  }, []), b = x.useCallback(function(j, V, U, Q) {
    var X = { name: j, delta: V, target: U, should: Q, shadowParent: GC(U) };
    u.current.push(X), setTimeout(function() {
      u.current = u.current.filter(function(W) {
        return W !== X;
      });
    }, 1);
  }, []), C = x.useCallback(function(j) {
    c.current = Yo(j), r.current = void 0;
  }, []), h = x.useCallback(function(j) {
    b(j.type, nh(j), j.target, v(j, l.lockRef.current));
  }, []), E = x.useCallback(function(j) {
    b(j.type, Yo(j), j.target, v(j, l.lockRef.current));
  }, []);
  x.useEffect(function() {
    return Ia.push(d), l.setCallbacks({
      onScrollCapture: h,
      onWheelCapture: h,
      onTouchMoveCapture: E
    }), document.addEventListener("wheel", y, Fa), document.addEventListener("touchmove", y, Fa), document.addEventListener("touchstart", C, Fa), function() {
      Ia = Ia.filter(function(j) {
        return j !== d;
      }), document.removeEventListener("wheel", y, Fa), document.removeEventListener("touchmove", y, Fa), document.removeEventListener("touchstart", C, Fa);
    };
  }, []);
  var w = l.removeScrollBar, H = l.inert;
  return x.createElement(
    x.Fragment,
    null,
    H ? x.createElement(d, { styles: VC(s) }) : null,
    w ? x.createElement(OC, { noRelative: l.noRelative, gapMode: l.gapMode }) : null
  );
}
function GC(l) {
  for (var u = null; l !== null; )
    l instanceof ShadowRoot && (u = l.host, l = l.host), l = l.parentNode;
  return u;
}
const qC = mC(Sy, BC);
var Ey = x.forwardRef(function(l, u) {
  return x.createElement(lr, _n({}, l, { ref: u, sideCar: qC }));
});
Ey.classNames = lr.classNames;
var KC = Object.defineProperty, Zn = (l, u) => KC(l, "name", { value: u, configurable: !0 }), Pi = /* @__PURE__ */ new WeakMap(), Xo = /* @__PURE__ */ new WeakMap(), cf = 0, sf = /* @__PURE__ */ new Map(), YC = /* @__PURE__ */ new Set([
  //
  "link",
  "meta",
  "noscript",
  "script",
  "style",
  "template"
]), XC = "[aria-live], [data-radix-aria-hidden-exclude]", Df = "radix-aria-hidden-exclude-mount", Af = "radix-aria-hidden-exclude-unmount";
function QC(l) {
  l.dispatchEvent(new Event(Df, { bubbles: !0, composed: !0 }));
}
Zn(QC, "notifyExcludedElementMounted");
function ZC(l) {
  l.dispatchEvent(
    new Event(Af, { bubbles: !0, composed: !0 })
  );
}
Zn(ZC, "notifyExcludedElementUnmounting");
function kf(l) {
  return l && (l.host || kf(l.parentNode));
}
Zn(kf, "unwrapHost");
function zy(l, u) {
  const c = /* @__PURE__ */ new Set();
  for (const r of u)
    if (l.contains(r))
      c.add(r);
    else {
      const s = kf(r);
      s && l.contains(s) && c.add(s);
    }
  return c;
}
Zn(zy, "correctTargets");
function Jf(l, u, c, r) {
  const s = zy(u, l), d = sf.get(c) ?? /* @__PURE__ */ new WeakMap();
  sf.set(c, d);
  const g = /* @__PURE__ */ new Set(), v = /* @__PURE__ */ new WeakSet(), y = new Set(s);
  for (const N of u.querySelectorAll(XC))
    y.add(N);
  let b = /* @__PURE__ */ new Set(), C = /* @__PURE__ */ new Set(), h = !1;
  return E(u, y), cf++, u.addEventListener(Df, U), u.addEventListener(Af, Q), () => {
    h = !0, u.removeEventListener(Df, U), u.removeEventListener(Af, Q);
    for (const N of g)
      H(N);
    cf--, cf || (Pi = /* @__PURE__ */ new WeakMap(), Xo = /* @__PURE__ */ new WeakMap(), sf.clear());
  };
  function E(N, Y) {
    b = /* @__PURE__ */ new Set(), C = new Set(y);
    for (const q of Y)
      X(q);
    W(N), b.clear(), C.clear();
  }
  function w(N) {
    const Y = N.getAttribute(r), q = r === "inert" ? Y !== null : Y !== null && Y !== "false", Z = (Pi.get(N) || 0) + 1, ce = (d.get(N) || 0) + 1;
    Pi.set(N, Z), d.set(N, ce), g.add(N), Z === 1 && q && Xo.set(N, !0), ce === 1 && N.setAttribute(c, "true"), q || N.setAttribute(r, "true");
  }
  function H(N) {
    const Y = Pi.get(N) - 1, q = d.get(N) - 1;
    Pi.set(N, Y), d.set(N, q), g.delete(N), Y || (Xo.has(N) || N.removeAttribute(r), Xo.delete(N)), q || N.removeAttribute(c);
  }
  function j(N) {
    for (const Y of y)
      if (N.contains(Y))
        return !0;
    return !1;
  }
  function V(N) {
    for (const Y of y)
      if (Y.contains(N))
        return !0;
    return !1;
  }
  function U(N) {
    const Y = N.target;
    let q = null, Z = !1, ce = Y;
    for (; ce && ce !== u; ) {
      if (g.has(ce)) {
        q = ce;
        break;
      }
      v.has(ce) && (Z = !0), ce = ce.parentElement;
    }
    q ? (y.add(Y), H(q), E(q, [Y])) : Z && y.add(Y);
  }
  function Q(N) {
    const Y = N.target;
    if (!y.has(Y))
      return;
    const q = [];
    let Z = Y.parentElement;
    for (; Z && Z !== u; )
      q.push(Z), Z = Z.parentElement;
    queueMicrotask(() => {
      if (h || Y.isConnected)
        return;
      y.delete(Y);
      let ce = null;
      for (const me of q)
        if (me.isConnected) {
          if (j(me) || V(me))
            break;
          v.has(me) && (ce = me);
        }
      if (ce) {
        for (const me of g)
          ce.contains(me) && H(me);
        w(ce);
      }
    });
  }
  function X(N) {
    !N || b.has(N) || (b.add(N), X(N.parentNode));
  }
  function W(N) {
    if (!(!N || C.has(N))) {
      v.add(N);
      for (const Y of N.children)
        if (!YC.has(Y.localName))
          if (b.has(Y))
            W(Y);
          else
            try {
              w(Y);
            } catch {
            }
    }
  }
}
Zn(Jf, "applyAttributeToOthers");
function Pf(l, u, c = "data-aria-hidden") {
  return Jf(l, u, c, "aria-hidden");
}
Zn(Pf, "hideOthers");
function Ry(l, u, c = "data-inert-ed") {
  return Jf(l, u, c, "inert");
}
Zn(Ry, "inertOthers");
function Ty() {
  return typeof HTMLElement < "u" && HTMLElement.prototype.hasOwnProperty("inert");
}
Zn(Ty, "supportsInert");
function FC(l, u, c = "data-suppressed") {
  return (Ty() ? Ry : Pf)(l, u, c);
}
Zn(FC, "suppressOthers");
var IC = Object.defineProperty, bt = (l, u) => IC(l, "name", { value: u, configurable: !0 }), Wf = "Dialog", [Oy, wy] = /* @__PURE__ */ qf(Wf), [$C, rn] = Oy(Wf), Dy = /* @__PURE__ */ bt((l) => {
  const {
    __scopeDialog: u,
    children: c,
    open: r,
    defaultOpen: s,
    onOpenChange: d,
    modal: g = !0
  } = l, v = x.useRef(null), y = x.useRef(null), { nodes: b, registry: C } = uy(), [h, E] = Gh({
    prop: r,
    defaultProp: s ?? !1,
    onChange: d,
    caller: Wf
  }), w = er(), H = er(), [j, V] = x.useState(w), [U, Q] = x.useState(H), [X, W] = x.useState(() => /* @__PURE__ */ new Set()), [N, Y] = x.useState(0);
  return /* @__PURE__ */ m.jsx(
    $C,
    {
      scope: u,
      triggerRef: v,
      contentRef: y,
      contentId: U || H,
      setContentId: Q,
      titleId: j || w,
      setTitleId: V,
      descriptionIds: X,
      setDescriptionIds: W,
      titlePresent: N > 0,
      descriptionPresent: X.size > 0,
      setTitleCount: Y,
      open: h,
      onOpenChange: E,
      onOpenToggle: x.useCallback(() => E((q) => !q), [E]),
      modal: g,
      branchNodes: b,
      branchRegistry: C,
      children: c
    }
  );
}, "Dialog"), kC = "DialogTrigger", JC = /* @__PURE__ */ x.forwardRef(
  /* @__PURE__ */ bt(function(u, c) {
    const { __scopeDialog: r, ...s } = u, d = rn(kC, r), g = Qn(c, d.triggerRef);
    return /* @__PURE__ */ m.jsx(
      wl.button,
      {
        type: "button",
        "aria-haspopup": "dialog",
        "aria-expanded": d.open,
        "aria-controls": d.open ? d.contentId : void 0,
        "data-state": ar(d.open),
        ...s,
        ref: g,
        onClick: En(u.onClick, d.onOpenToggle)
      }
    );
  }, "DialogTrigger")
), Ay = "DialogPortal", [PC, My] = Oy(Ay, {
  forceMount: void 0
}), Ny = /* @__PURE__ */ bt((l) => {
  const { __scopeDialog: u, forceMount: c, children: r, container: s } = l, d = rn(Ay, u);
  return /* @__PURE__ */ m.jsx(PC, { scope: u, forceMount: c, children: x.Children.map(r, (g) => /* @__PURE__ */ m.jsx(Ff, { present: c || d.open, children: /* @__PURE__ */ m.jsx(nC, { asChild: !0, container: s, children: g }) })) });
}, "DialogPortal"), Mf = "DialogOverlay", jy = /* @__PURE__ */ x.forwardRef(
  /* @__PURE__ */ bt(function(u, c) {
    const r = My(Mf, u.__scopeDialog), { forceMount: s = r.forceMount, ...d } = u, g = rn(Mf, u.__scopeDialog);
    return g.modal ? /* @__PURE__ */ m.jsx(Ff, { present: s || g.open, children: /* @__PURE__ */ m.jsx(e_, { ...d, ref: c }) }) : null;
  }, "DialogOverlay")
), WC = /* @__PURE__ */ Xf("DialogOverlay.RemoveScroll"), e_ = /* @__PURE__ */ x.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ bt(function(u, c) {
    const { __scopeDialog: r, ...s } = u, d = rn(Mf, r), g = ty(), v = Qn(c, g);
    return (
      // Make sure `Content` is scrollable even when it doesn't live inside
      // `RemoveScroll` (eg. when `Overlay` and `Content` are siblings). Nested
      // layers are registered as branches and added as shards so they remain
      // scrollable too. See https://github.com/radix-ui/primitives/issues/3423
      /* @__PURE__ */ m.jsx(
        Ey,
        {
          as: WC,
          allowPinchZoom: !0,
          shards: x.useMemo(
            () => [d.contentRef, ...d.branchNodes.map((y) => ({ current: y }))],
            [d.contentRef, d.branchNodes]
          ),
          children: /* @__PURE__ */ m.jsx(
            wl.div,
            {
              "data-state": ar(d.open),
              ...s,
              ref: v,
              style: { pointerEvents: "auto", ...s.style }
            }
          )
        }
      )
    );
  }, "DialogOverlayImpl")
), lu = "DialogContent", Hy = /* @__PURE__ */ x.forwardRef(
  /* @__PURE__ */ bt(function(u, c) {
    const r = My(lu, u.__scopeDialog), { forceMount: s = r.forceMount, ...d } = u, g = rn(lu, u.__scopeDialog);
    return /* @__PURE__ */ m.jsx(Ff, { present: s || g.open, children: g.modal ? /* @__PURE__ */ m.jsx(t_, { ...d, ref: c }) : /* @__PURE__ */ m.jsx(n_, { ...d, ref: c }) });
  }, "DialogContent")
), t_ = /* @__PURE__ */ x.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ bt(function(u, c) {
    const r = rn(lu, u.__scopeDialog), s = x.useRef(null), d = Qn(c, r.contentRef, s);
    return x.useEffect(() => {
      const g = s.current;
      if (g) {
        const v = g.ownerDocument;
        return Pf(/* @__PURE__ */ new Set([g]), v.body);
      }
    }, []), /* @__PURE__ */ m.jsx(
      Uy,
      {
        ...u,
        ref: d,
        trapFocus: r.open,
        disableOutsidePointerEvents: r.open,
        onCloseAutoFocus: En(u.onCloseAutoFocus, (g) => {
          var v;
          g.preventDefault(), (v = r.triggerRef.current) == null || v.focus();
        }),
        onPointerDownOutside: En(u.onPointerDownOutside, (g) => {
          const v = g.detail.originalEvent, y = v.button === 0 && v.ctrlKey === !0;
          (v.button === 2 || y) && g.preventDefault();
        }),
        onFocusOutside: En(
          u.onFocusOutside,
          (g) => g.preventDefault()
        )
      }
    );
  }, "DialogContentModal")
), n_ = /* @__PURE__ */ x.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ bt(function(u, c) {
    const r = rn(lu, u.__scopeDialog), s = x.useRef(!1), d = x.useRef(!1);
    return /* @__PURE__ */ m.jsx(
      Uy,
      {
        ...u,
        ref: c,
        trapFocus: !1,
        disableOutsidePointerEvents: !1,
        onCloseAutoFocus: (g) => {
          var v, y;
          (v = u.onCloseAutoFocus) == null || v.call(u, g), g.defaultPrevented || (s.current || (y = r.triggerRef.current) == null || y.focus(), g.preventDefault()), s.current = !1, d.current = !1;
        },
        onInteractOutside: (g) => {
          var b, C;
          (b = u.onInteractOutside) == null || b.call(u, g), g.defaultPrevented || (s.current = !0, g.detail.originalEvent.type === "pointerdown" && (d.current = !0));
          const v = g.target;
          ((C = r.triggerRef.current) == null ? void 0 : C.contains(v)) && g.preventDefault(), g.detail.originalEvent.type === "focusin" && d.current && g.preventDefault();
        }
      }
    );
  }, "DialogContentNonModal")
), Uy = /* @__PURE__ */ x.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ bt(function(u, c) {
    const {
      __scopeDialog: r,
      trapFocus: s,
      onOpenAutoFocus: d,
      onCloseAutoFocus: g,
      "aria-describedby": v,
      children: y,
      id: b,
      ...C
    } = u, h = rn(lu, r);
    $f();
    const { setContentId: E } = h;
    return on(() => (E(ir(b) || void 0), () => E(void 0)), [b, E]), /* @__PURE__ */ m.jsx(iy, { registry: h.branchRegistry, children: /* @__PURE__ */ m.jsx(
      Pb,
      {
        asChild: !0,
        loop: !0,
        trapped: s,
        branches: h.branchNodes,
        onMountAutoFocus: d,
        onUnmountAutoFocus: g,
        children: /* @__PURE__ */ m.jsx(
          $b,
          {
            role: "dialog",
            id: h.contentId,
            "aria-labelledby": h.titlePresent ? h.titleId : void 0,
            "aria-describedby": h.descriptionPresent ? By(v, ...h.descriptionIds) : v,
            "data-state": ar(h.open),
            ...C,
            ref: c,
            deferPointerDownOutside: !0,
            onDismiss: () => h.onOpenChange(!1),
            children: y
          }
        )
      }
    ) });
  }, "DialogContentImpl")
), Vy = /* @__PURE__ */ x.forwardRef(
  /* @__PURE__ */ bt(function(u, c) {
    const { __scopeDialog: r, id: s, ...d } = u, g = rn("DialogTitle", r), { setTitleCount: v, setTitleId: y } = g;
    return on(() => (v((b) => b + 1), () => v((b) => b - 1)), [v]), on(() => (y(ir(s) || void 0), () => y(void 0)), [s, y]), /* @__PURE__ */ m.jsx(wl.h2, { id: g.titleId, ...d, ref: c });
  }, "DialogTitle")
), Ly = /* @__PURE__ */ x.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ bt(function(u, c) {
    const { __scopeDialog: r, id: s, ...d } = u, g = rn("DialogDescription", r), { setDescriptionIds: v } = g, y = er(), b = ir(s) || y;
    return on(() => (v((C) => {
      if (C.has(b))
        return C;
      const h = new Set(C);
      return h.add(b), h;
    }), () => {
      v((C) => {
        const h = new Set(C);
        return h.delete(b), h.size === C.size ? C : h;
      });
    }), [v, b]), /* @__PURE__ */ m.jsx(wl.p, { id: b, ...d, ref: c });
  }, "DialogDescription")
), l_ = "DialogClose", ed = /* @__PURE__ */ x.forwardRef(
  /* @__PURE__ */ bt(function(u, c) {
    const { __scopeDialog: r, ...s } = u, d = rn(l_, r);
    return /* @__PURE__ */ m.jsx(
      wl.button,
      {
        type: "button",
        ...s,
        ref: c,
        onClick: En(u.onClick, () => d.onOpenChange(!1))
      }
    );
  }, "DialogClose")
);
function By(...l) {
  const u = /* @__PURE__ */ new Set();
  for (const c of l)
    if (typeof c == "string")
      for (const r of c.trim().split(/\s+/))
        r && u.add(r);
  return u.size > 0 ? Array.from(u).join(" ") : void 0;
}
bt(By, "concatAriaDescribedby");
function ar(l) {
  return l ? "open" : "closed";
}
bt(ar, "getState");
function ir(l) {
  return typeof l == "number" ? String(l) : l;
}
bt(ir, "toValidId");
var a_ = Object.defineProperty, Fn = (l, u) => a_(l, "name", { value: u, configurable: !0 }), i_ = "AlertDialog", [u_, J_] = /* @__PURE__ */ qf(i_, [
  wy
]), In = wy(), o_ = /* @__PURE__ */ Fn((l) => {
  const { __scopeAlertDialog: u, ...c } = l, r = In(u);
  return /* @__PURE__ */ m.jsx(Dy, { ...r, ...c, modal: !0 });
}, "AlertDialog");
x.forwardRef(
  /* @__PURE__ */ Fn(function(u, c) {
    const { __scopeAlertDialog: r, ...s } = u, d = In(r);
    return /* @__PURE__ */ m.jsx(JC, { ...d, ...s, ref: c });
  }, "AlertDialogTrigger")
);
var r_ = /* @__PURE__ */ Fn((l) => {
  const { __scopeAlertDialog: u, ...c } = l, r = In(u);
  return /* @__PURE__ */ m.jsx(Ny, { ...r, ...c });
}, "AlertDialogPortal"), c_ = x.forwardRef(
  /* @__PURE__ */ Fn(function(u, c) {
    const { __scopeAlertDialog: r, ...s } = u, d = In(r);
    return /* @__PURE__ */ m.jsx(jy, { ...d, ...s, ref: c });
  }, "AlertDialogOverlay")
), s_ = "AlertDialogContent", [f_, d_] = u_(s_), g_ = x.forwardRef(
  /* @__PURE__ */ Fn(function(u, c) {
    const { __scopeAlertDialog: r, children: s, ...d } = u, g = In(r), v = x.useRef(null), y = Qn(c, v), b = x.useRef(null);
    return /* @__PURE__ */ m.jsx(f_, { scope: r, cancelRef: b, children: /* @__PURE__ */ m.jsx(
      Hy,
      {
        role: "alertdialog",
        ...g,
        ...d,
        ref: y,
        onOpenAutoFocus: En(d.onOpenAutoFocus, (C) => {
          var h;
          C.preventDefault(), (h = b.current) == null || h.focus({ preventScroll: !0 });
        }),
        onPointerDownOutside: (C) => C.preventDefault(),
        onInteractOutside: (C) => C.preventDefault(),
        children: s
      }
    ) });
  }, "AlertDialogContent")
), p_ = x.forwardRef(
  /* @__PURE__ */ Fn(function(u, c) {
    const { __scopeAlertDialog: r, ...s } = u, d = In(r);
    return /* @__PURE__ */ m.jsx(Vy, { ...d, ...s, ref: c });
  }, "AlertDialogTitle")
), m_ = x.forwardRef(/* @__PURE__ */ Fn(function(u, c) {
  const { __scopeAlertDialog: r, ...s } = u, d = In(r);
  return /* @__PURE__ */ m.jsx(Ly, { ...d, ...s, ref: c });
}, "AlertDialogDescription")), v_ = x.forwardRef(
  /* @__PURE__ */ Fn(function(u, c) {
    const { __scopeAlertDialog: r, ...s } = u, d = In(r);
    return /* @__PURE__ */ m.jsx(ed, { ...d, ...s, ref: c });
  }, "AlertDialogAction")
), h_ = "AlertDialogCancel", y_ = x.forwardRef(
  /* @__PURE__ */ Fn(function(u, c) {
    const { __scopeAlertDialog: r, ...s } = u, { cancelRef: d } = d_(h_, r), g = In(r), v = Qn(c, d);
    return /* @__PURE__ */ m.jsx(ed, { ...g, ...s, ref: v });
  }, "AlertDialogCancel")
);
const Ge = fh.forwardRef(
  function({ className: u = "", variant: c = "secondary", ...r }, s) {
    return /* @__PURE__ */ m.jsx("button", { ref: s, className: `pi-button pi-button--${c} ${u}`, ...r });
  }
);
function nu({ className: l = "", ...u }) {
  return /* @__PURE__ */ m.jsx("input", { className: `pi-input ${l}`, ...u });
}
function au({ className: l = "", ...u }) {
  return /* @__PURE__ */ m.jsx("select", { className: `pi-select ${l}`, ...u });
}
function Nf({ className: l = "", ...u }) {
  return /* @__PURE__ */ m.jsx("textarea", { className: `pi-textarea ${l}`, ...u });
}
function Gy({ tone: l, children: u }) {
  return /* @__PURE__ */ m.jsx("span", { className: `pi-badge pi-badge--${l}`, children: u });
}
function an({ label: l, help: u, error: c, htmlFor: r, children: s }) {
  const d = `${r}-help`, g = `${r}-error`, v = c ? g : u ? d : void 0, y = x.isValidElement(s) ? x.cloneElement(s, {
    "aria-describedby": [s.props["aria-describedby"], v].filter(Boolean).join(" ") || void 0
  }) : s;
  return /* @__PURE__ */ m.jsxs("div", { className: "pi-field", children: [
    /* @__PURE__ */ m.jsx("label", { className: "pi-label", htmlFor: r, children: l }),
    y,
    c ? /* @__PURE__ */ m.jsx("p", { className: "pi-field-error", id: g, role: "alert", children: c }) : u ? /* @__PURE__ */ m.jsx("p", { className: "pi-field-help", id: d, children: u }) : null
  ] });
}
const ur = Dy;
function or({ title: l, description: u, closeLabel: c, children: r, kind: s = "dialog" }) {
  return /* @__PURE__ */ m.jsxs(Ny, { children: [
    /* @__PURE__ */ m.jsx(jy, { className: "pi-overlay" }),
    /* @__PURE__ */ m.jsxs(Hy, { className: s === "drawer" ? "pi-drawer" : "pi-dialog", children: [
      /* @__PURE__ */ m.jsxs("div", { className: "pi-dialog-heading", children: [
        /* @__PURE__ */ m.jsxs("div", { children: [
          /* @__PURE__ */ m.jsx(Vy, { className: "pi-dialog-title", children: l }),
          u ? /* @__PURE__ */ m.jsx(Ly, { className: "pi-dialog-description", children: u }) : null
        ] }),
        /* @__PURE__ */ m.jsx(ed, { className: "pi-icon-button", "aria-label": c, children: /* @__PURE__ */ m.jsx(cb, { "aria-hidden": "true", size: 18 }) })
      ] }),
      r
    ] })
  ] });
}
const qy = o_, Ky = y_, S_ = v_;
function Yy({ title: l, description: u, children: c }) {
  return /* @__PURE__ */ m.jsxs(r_, { children: [
    /* @__PURE__ */ m.jsx(c_, { className: "pi-overlay" }),
    /* @__PURE__ */ m.jsxs(g_, { className: "pi-alert-dialog", children: [
      /* @__PURE__ */ m.jsx(p_, { className: "pi-dialog-title", children: l }),
      /* @__PURE__ */ m.jsx(m_, { className: "pi-dialog-description", children: u }),
      c
    ] })
  ] });
}
const x_ = {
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
  organizationConflict: "The organization changed or this update conflicts with its current hierarchy. Refresh before continuing."
}, b_ = {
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
  organizationConflict: "組織が変更されたか、階層の更新が競合しています。更新してから続行してください。"
}, C_ = {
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
  organizationConflict: "组织已发生变化或层级更新冲突，请刷新后继续。"
}, __ = {
  "en-US": x_,
  "zh-CN": C_,
  "ja-JP": b_
};
function E_(l) {
  const u = l.trim().toLowerCase();
  return u === "zh" || u.startsWith("zh-") ? "zh-CN" : u === "ja" || u.startsWith("ja-") ? "ja-JP" : "en-US";
}
function Xy(l) {
  const u = E_(l), c = __[u];
  return {
    locale: u,
    text(r, s = {}) {
      return Object.entries(s).reduce(
        (d, [g, v]) => d.replaceAll(`{${g}}`, String(v)),
        c[r]
      );
    },
    date(r) {
      return new Intl.DateTimeFormat(u, { dateStyle: "medium", timeStyle: "short" }).format(new Date(r));
    }
  };
}
const Qo = {
  read: "identity.organization_units.list",
  get: "identity.organization_units.get",
  create: "identity.organization_units.create",
  update: "identity.organization_units.update"
}, Qy = [
  "company",
  "division",
  "department",
  "team",
  "region",
  "store",
  "warehouse"
], ff = "/praxis/management/organization-units/", z_ = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/, Zy = /^(?:empty|[a-f0-9]{64})$/;
class R_ {
  constructor(u) {
    this.host = u;
  }
  async list(u) {
    const c = await this.host.request({
      audience: Wl,
      path: ff,
      init: { method: "GET", headers: { Accept: "application/json" }, signal: u }
    }), r = await ea(c, 512 * 1024);
    return (!Array.isArray(r) || r.length > 2e3) && Tl(), r.map(uh);
  }
  async create(u) {
    const c = `orgunit_${crypto.randomUUID().replaceAll("-", "")}`, r = ah("organization-unit-create", "empty"), s = await this.host.request({
      audience: Wl,
      path: ff,
      init: {
        method: "POST",
        headers: r.headers,
        body: JSON.stringify(O_(c, u, "active"))
      }
    });
    return ih(s, await ea(s, 64 * 1024), c), c;
  }
  async update(u, c) {
    var b;
    const r = `${ff}${encodeURIComponent(u.organizationUnitId)}`, s = await this.host.request({
      audience: Wl,
      path: r,
      init: { method: "GET", headers: { Accept: "application/json" } }
    }), d = uh(await ea(s, 64 * 1024));
    if (d.organizationUnitId !== u.organizationUnitId && Tl(), !T_(u, d)) throw new Xe(409, "resource_conflict");
    const g = ((b = s.headers.get("X-Resource-Hash")) == null ? void 0 : b.trim()) ?? "";
    (!Zy.test(g) || g === "empty") && Tl();
    const v = ah("organization-unit-update", g), y = await this.host.request({
      audience: Wl,
      path: r,
      init: {
        method: "PATCH",
        headers: v.headers,
        body: JSON.stringify({
          id: d.databaseId,
          organization_unit_id: d.organizationUnitId,
          code: c.code,
          name: c.name,
          node_type: c.nodeType,
          ...c.parentId ? { parent_id: c.parentId } : {},
          path: d.path,
          ancestor_ids: d.ancestorIds,
          depth: d.depth,
          sort_order: c.sortOrder,
          status: c.status ?? d.status
        })
      }
    });
    return ih(y, await ea(y, 64 * 1024), u.organizationUnitId), u.organizationUnitId;
  }
}
function T_(l, u) {
  return l.databaseId === u.databaseId && l.organizationUnitId === u.organizationUnitId && l.code === u.code && l.name === u.name && l.nodeType === u.nodeType && l.parentId === u.parentId && l.path === u.path && l.depth === u.depth && l.sortOrder === u.sortOrder && l.status === u.status && l.ancestorIds.length === u.ancestorIds.length && l.ancestorIds.every((c, r) => c === u.ancestorIds[r]);
}
function ah(l, u) {
  const c = `praxis-identity_${l}_${crypto.randomUUID()}`;
  return {
    headers: new Headers({
      Accept: "application/json",
      "Content-Type": "application/json",
      "Builder-Task-ID": `${l}.${c}`,
      "Idempotency-Key": c,
      "Expected-Schema-Hash": u
    })
  };
}
function O_(l, u, c) {
  return {
    organization_unit_id: l,
    code: u.code,
    name: u.name,
    node_type: u.nodeType,
    ...u.parentId ? { parent_id: u.parentId } : {},
    ancestor_ids: [],
    depth: 0,
    sort_order: u.sortOrder,
    status: c
  };
}
function ih(l, u, c) {
  var s;
  const r = ((s = l.headers.get("X-Resource-Hash")) == null ? void 0 : s.trim()) ?? "";
  if ((!Zy.test(r) || r === "empty") && Tl(), Po(u) && Fy(u, ["resource", "resource_hash"])) {
    (u.resource_hash !== r || !Po(u.resource) || u.resource.organization_unit_id !== c) && Tl();
    return;
  }
  (!Po(u) || u.organization_unit_id !== c) && Tl();
}
function uh(l) {
  Po(l) || Tl();
  const u = Object.prototype.hasOwnProperty.call(l, "parent_id"), c = ["id", "organization_unit_id", "code", "name", "node_type", ...u ? ["parent_id"] : [], "path", "ancestor_ids", "depth", "sort_order", "status"];
  return (!Fy(l, c) || !oh(l.id) || !df(l.organization_unit_id) || !gf(l.code, 1, 128) || !gf(l.name, 1, 256) || !Qy.includes(l.node_type) || u && l.parent_id !== null && !df(l.parent_id) || !gf(l.path, 1, 2048) || !Array.isArray(l.ancestor_ids) || l.ancestor_ids.length > 64 || !l.ancestor_ids.every(df) || !oh(l.depth) || l.depth > 64 || !w_(l.sort_order, -1e6, 1e6) || l.status !== "active" && l.status !== "disabled") && Tl(), {
    databaseId: l.id,
    organizationUnitId: l.organization_unit_id,
    code: l.code,
    name: l.name,
    nodeType: l.node_type,
    ...typeof l.parent_id == "string" ? { parentId: l.parent_id } : {},
    path: l.path,
    ancestorIds: [...l.ancestor_ids],
    depth: l.depth,
    sortOrder: l.sort_order,
    status: l.status
  };
}
function df(l) {
  return typeof l == "string" && z_.test(l);
}
function gf(l, u, c) {
  return typeof l == "string" && l.length >= u && l.length <= c && !/[\u0000\r\n<>]/.test(l);
}
function oh(l) {
  return typeof l == "number" && Number.isSafeInteger(l) && l >= 0;
}
function w_(l, u, c) {
  return typeof l == "number" && Number.isSafeInteger(l) && l >= u && l <= c;
}
function Fy(l, u) {
  return Object.keys(l).length === u.length && u.every((r) => Object.prototype.hasOwnProperty.call(l, r));
}
function Po(l) {
  return typeof l == "object" && l !== null && !Array.isArray(l);
}
function Tl() {
  throw new Xe(502, "invalid_response");
}
function D_({ host: l }) {
  const u = x.useMemo(() => Xy(l.locale), [l.locale]), c = x.useMemo(() => new R_(l), [l]), r = l.hasCapability(Qo.read), s = l.hasCapability(Qo.create), d = l.hasCapability(Qo.get) && l.hasCapability(Qo.update), [g, v] = x.useState("loading"), [y, b] = x.useState(), [C, h] = x.useState([]), [E, w] = x.useState(""), [H, j] = x.useState("all"), [V, U] = x.useState(), [Q, X] = x.useState(), [W, N] = x.useState(), [Y, q] = x.useState(), Z = x.useRef(0), ce = x.useRef(null), me = x.useCallback(async () => {
    const G = ++Z.current;
    if (v("loading"), b(void 0), !r) {
      h([]), v("denied");
      return;
    }
    try {
      const $ = await c.list();
      if (Z.current !== G) return;
      const de = $.sort($y);
      return h(de), v("ready"), de;
    } catch ($) {
      if (Z.current !== G) return;
      const de = $ instanceof Xe ? $ : new Xe(0, "network_error");
      b(de), v(de.status === 403 ? "denied" : "error");
      return;
    }
  }, [c, r]);
  x.useEffect(() => (me(), () => {
    Z.current += 1;
  }), [me]);
  const ze = x.useMemo(() => {
    const G = E.trim().toLocaleLowerCase(u.locale);
    return C.filter(($) => H !== "all" && $.status !== H ? !1 : G ? [$.name, $.code, $.nodeType, $.path].some((de) => de.toLocaleLowerCase(u.locale).includes(G)) : !0);
  }, [u.locale, C, E, H]), se = x.useCallback((G) => U(G), []), Pe = x.useMemo(() => [
    {
      accessorKey: "name",
      header: u.text("organization"),
      cell: ({ row: G }) => /* @__PURE__ */ m.jsxs("span", { className: "pi-organization-name", style: { paddingInlineStart: `${Math.min(G.original.depth, 8) * 14}px` }, children: [
        /* @__PURE__ */ m.jsx("i", { "aria-hidden": "true" }),
        /* @__PURE__ */ m.jsxs("span", { children: [
          /* @__PURE__ */ m.jsx("strong", { children: G.original.name }),
          /* @__PURE__ */ m.jsx("small", { children: G.original.organizationUnitId })
        ] })
      ] })
    },
    { accessorKey: "code", header: u.text("organizationCode"), cell: ({ getValue: G }) => /* @__PURE__ */ m.jsx("code", { className: "pi-code", children: String(G()) }) },
    { accessorKey: "nodeType", header: u.text("organizationType") },
    { accessorKey: "path", header: u.text("organizationPath"), cell: ({ getValue: G }) => /* @__PURE__ */ m.jsx("code", { className: "pi-code pi-org-path", children: String(G()) }) },
    { id: "status", header: u.text("status"), cell: ({ row: G }) => /* @__PURE__ */ m.jsx(jf, { status: G.original.status, i18n: u }) },
    {
      id: "actions",
      header: () => /* @__PURE__ */ m.jsx("span", { className: "pi-sr-only", children: u.text("actions") }),
      cell: ({ row: G }) => /* @__PURE__ */ m.jsx(Ge, { variant: "ghost", className: "pi-row-action", "aria-label": `${u.text("organizationDetails")}: ${G.original.name}`, onClick: ($) => {
        $.stopPropagation(), se(G.original);
      }, children: /* @__PURE__ */ m.jsx(Rh, { "aria-hidden": "true", size: 18 }) })
    }
  ], [u, se]), dt = Ch({ data: ze, columns: Pe, getCoreRowModel: bh() }), je = async (G) => {
    const $ = Q ? await c.update(Q, G) : await c.create(G);
    X(void 0), q(u.text("organizationSaved"));
    const de = await me();
    U(de == null ? void 0 : de.find((Se) => Se.organizationUnitId === $));
  }, k = async () => {
    if (!W) return;
    const G = W.status === "active" ? "disabled" : "active";
    try {
      await c.update(W, Iy(W, G)), N(void 0), U(void 0), q(u.text("organizationStatusUpdated")), await me();
    } catch ($) {
      b($ instanceof Xe ? $ : new Xe(0, "network_error")), N(void 0);
    }
  };
  return /* @__PURE__ */ m.jsxs("main", { className: "pi-page", lang: u.locale, children: [
    /* @__PURE__ */ m.jsxs("header", { className: "pi-page-header", children: [
      /* @__PURE__ */ m.jsxs("div", { children: [
        /* @__PURE__ */ m.jsx("p", { className: "pi-eyebrow", children: "Praxis Identity" }),
        /* @__PURE__ */ m.jsx("h1", { children: u.text("organizationsTitle") }),
        /* @__PURE__ */ m.jsx("p", { className: "pi-page-description", children: u.text("organizationsDescription") })
      ] }),
      /* @__PURE__ */ m.jsxs(Ge, { ref: ce, variant: "primary", disabled: !s, onClick: () => X(null), title: s ? void 0 : u.text("permissionDeniedAction"), children: [
        /* @__PURE__ */ m.jsx(rb, { "aria-hidden": "true", size: 17 }),
        u.text("createOrganization")
      ] })
    ] }),
    /* @__PURE__ */ m.jsxs("section", { className: "pi-authority", "aria-labelledby": "pi-organization-authority-title", children: [
      /* @__PURE__ */ m.jsx(Dh, { "aria-hidden": "true", size: 19 }),
      /* @__PURE__ */ m.jsxs("div", { children: [
        /* @__PURE__ */ m.jsx("h2", { id: "pi-organization-authority-title", children: u.text("organizationAuthorityTitle") }),
        /* @__PURE__ */ m.jsx("p", { children: u.text("organizationAuthorityBody") })
      ] }),
      /* @__PURE__ */ m.jsxs("span", { className: "pi-read-only", children: [
        /* @__PURE__ */ m.jsx(ub, { "aria-hidden": "true", size: 14 }),
        u.text("tenantScoped")
      ] })
    ] }),
    Y ? /* @__PURE__ */ m.jsxs("div", { className: "pi-notice pi-notice--success", role: "status", children: [
      /* @__PURE__ */ m.jsx(zh, { "aria-hidden": "true", size: 18 }),
      /* @__PURE__ */ m.jsx("span", { children: Y }),
      /* @__PURE__ */ m.jsx("button", { onClick: () => q(void 0), "aria-label": u.text("close"), children: "×" })
    ] }) : null,
    y && g === "ready" ? /* @__PURE__ */ m.jsxs("div", { className: "pi-inline-error", role: "alert", children: [
      /* @__PURE__ */ m.jsx(iu, { "aria-hidden": "true", size: 17 }),
      Hf(y, u)
    ] }) : null,
    /* @__PURE__ */ m.jsxs("section", { className: "pi-workspace", "aria-label": u.text("organizationsTitle"), children: [
      /* @__PURE__ */ m.jsxs("div", { className: "pi-toolbar", children: [
        /* @__PURE__ */ m.jsxs("label", { className: "pi-search", children: [
          /* @__PURE__ */ m.jsx("span", { className: "pi-sr-only", children: u.text("organizationSearchLabel") }),
          /* @__PURE__ */ m.jsx(wh, { "aria-hidden": "true", size: 16 }),
          /* @__PURE__ */ m.jsx("input", { value: E, onChange: (G) => w(G.target.value), placeholder: u.text("organizationSearchPlaceholder") })
        ] }),
        /* @__PURE__ */ m.jsxs("label", { className: "pi-filter", children: [
          /* @__PURE__ */ m.jsx("span", { children: u.text("organizationStatusFilter") }),
          /* @__PURE__ */ m.jsxs(au, { value: H, onChange: (G) => j(G.target.value), children: [
            /* @__PURE__ */ m.jsx("option", { value: "all", children: u.text("allOrganizationStatuses") }),
            /* @__PURE__ */ m.jsx("option", { value: "active", children: u.text("active") }),
            /* @__PURE__ */ m.jsx("option", { value: "disabled", children: u.text("organizationDisabled") })
          ] })
        ] }),
        /* @__PURE__ */ m.jsxs("span", { className: "pi-current-page", children: [
          ze.length,
          " / ",
          C.length
        ] }),
        /* @__PURE__ */ m.jsxs(Ge, { variant: "ghost", onClick: () => void me(), disabled: g === "loading", children: [
          /* @__PURE__ */ m.jsx(Oh, { "aria-hidden": "true", size: 16 }),
          u.text("refresh")
        ] })
      ] }),
      /* @__PURE__ */ m.jsxs("div", { className: "pi-table-region", "aria-live": "polite", "aria-busy": g === "loading", children: [
        g === "loading" ? /* @__PURE__ */ m.jsx(Wi, { kind: "loading", title: u.text("organizationLoading") }) : null,
        g === "denied" ? /* @__PURE__ */ m.jsx(Wi, { kind: "error", title: u.text("organizationForbidden") }) : null,
        g === "error" ? /* @__PURE__ */ m.jsx(Wi, { kind: "error", title: Hf(y, u), action: /* @__PURE__ */ m.jsx(Ge, { onClick: () => void me(), children: u.text("retry") }) }) : null,
        g === "ready" && C.length === 0 ? /* @__PURE__ */ m.jsx(Wi, { kind: "empty", title: u.text("organizationEmptyTitle"), body: u.text("organizationEmptyBody"), action: s ? /* @__PURE__ */ m.jsx(Ge, { variant: "primary", onClick: () => X(null), children: u.text("createOrganization") }) : void 0 }) : null,
        g === "ready" && C.length > 0 && ze.length === 0 ? /* @__PURE__ */ m.jsx(Wi, { kind: "empty", title: u.text("organizationNoMatchesTitle"), body: u.text("organizationNoMatchesBody") }) : null,
        g === "ready" && ze.length > 0 ? /* @__PURE__ */ m.jsxs(m.Fragment, { children: [
          /* @__PURE__ */ m.jsxs("table", { className: "pi-table", children: [
            /* @__PURE__ */ m.jsx("thead", { children: dt.getHeaderGroups().map((G) => /* @__PURE__ */ m.jsx("tr", { children: G.headers.map(($) => /* @__PURE__ */ m.jsx("th", { children: $.isPlaceholder ? null : Wo($.column.columnDef.header, $.getContext()) }, $.id)) }, G.id)) }),
            /* @__PURE__ */ m.jsx("tbody", { children: dt.getRowModel().rows.map((G) => /* @__PURE__ */ m.jsx("tr", { tabIndex: 0, onClick: () => se(G.original), onKeyDown: ($) => {
              $.key === "Enter" && se(G.original);
            }, children: G.getVisibleCells().map(($) => /* @__PURE__ */ m.jsx("td", { children: Wo($.column.columnDef.cell, $.getContext()) }, $.id)) }, G.original.organizationUnitId)) })
          ] }),
          /* @__PURE__ */ m.jsx("div", { className: "pi-mobile-list", children: ze.map((G) => /* @__PURE__ */ m.jsxs("button", { className: "pi-mobile-card", onClick: () => se(G), children: [
            /* @__PURE__ */ m.jsxs("span", { children: [
              /* @__PURE__ */ m.jsx("strong", { children: G.name }),
              /* @__PURE__ */ m.jsx(jf, { status: G.status, i18n: u })
            ] }),
            /* @__PURE__ */ m.jsxs("small", { children: [
              G.code,
              " · ",
              G.nodeType
            ] }),
            /* @__PURE__ */ m.jsx("small", { className: "pi-code", children: G.path })
          ] }, G.organizationUnitId)) })
        ] }) : null
      ] })
    ] }),
    /* @__PURE__ */ m.jsx(
      M_,
      {
        item: V,
        i18n: u,
        mayUpdate: d,
        onClose: () => U(void 0),
        onEdit: (G) => {
          U(void 0), X(G);
        },
        onChangeStatus: (G) => N(G)
      }
    ),
    /* @__PURE__ */ m.jsx(A_, { open: Q !== void 0, record: Q ?? null, organizations: C, i18n: u, onOpenChange: (G) => {
      G || X(void 0);
    }, onSave: je }),
    /* @__PURE__ */ m.jsx(N_, { target: W, i18n: u, onClose: () => N(void 0), onConfirm: () => void k() })
  ] });
}
function A_({ open: l, record: u, organizations: c, i18n: r, onOpenChange: s, onSave: d }) {
  const [g, v] = x.useState(rh()), [y, b] = x.useState({}), [C, h] = x.useState(), [E, w] = x.useState(!1);
  x.useEffect(() => {
    l && (v(u ? Iy(u) : rh()), b({}), h(void 0), w(!1));
  }, [l, u]);
  const H = c.filter((U) => U.status === "active" && U.organizationUnitId !== (u == null ? void 0 : u.organizationUnitId) && !U.ancestorIds.includes((u == null ? void 0 : u.organizationUnitId) ?? "")), j = (U, Q) => v((X) => ({ ...X, [U]: Q })), V = async (U) => {
    U.preventDefault();
    const Q = j_(g, r);
    if (b(Q), !(Object.keys(Q).length > 0)) {
      w(!0), h(void 0);
      try {
        await d({ ...g, name: g.name.trim(), code: g.code.trim(), parentId: g.parentId || void 0 });
      } catch (X) {
        h(X instanceof Xe ? X : new Xe(0, "network_error")), w(!1);
      }
    }
  };
  return /* @__PURE__ */ m.jsx(ur, { open: l, onOpenChange: (U) => {
    E || s(U);
  }, children: /* @__PURE__ */ m.jsx(or, { title: u ? r.text("editOrganizationTitle") : r.text("createOrganizationTitle"), description: r.text("organizationEditorDescription"), closeLabel: r.text("close"), children: /* @__PURE__ */ m.jsxs("form", { className: "pi-form", onSubmit: V, children: [
    /* @__PURE__ */ m.jsxs("div", { className: "pi-form-grid", children: [
      /* @__PURE__ */ m.jsx(an, { label: r.text("organization"), help: r.text("organizationNameHelp"), error: y.name, htmlFor: "pi-org-name", children: /* @__PURE__ */ m.jsx(nu, { id: "pi-org-name", autoFocus: !0, value: g.name, maxLength: 256, "aria-invalid": !!y.name, onChange: (U) => j("name", U.target.value) }) }),
      /* @__PURE__ */ m.jsx(an, { label: r.text("organizationCode"), help: r.text("organizationCodeHelp"), error: y.code, htmlFor: "pi-org-code", children: /* @__PURE__ */ m.jsx(nu, { id: "pi-org-code", className: "pi-code-input", value: g.code, maxLength: 128, "aria-invalid": !!y.code, onChange: (U) => j("code", U.target.value) }) }),
      /* @__PURE__ */ m.jsx(an, { label: r.text("organizationType"), help: r.text("organizationTypeHelp"), htmlFor: "pi-org-type", children: /* @__PURE__ */ m.jsx(au, { id: "pi-org-type", value: g.nodeType, onChange: (U) => j("nodeType", U.target.value), children: Qy.map((U) => /* @__PURE__ */ m.jsx("option", { value: U, children: U }, U)) }) }),
      /* @__PURE__ */ m.jsx(an, { label: r.text("organizationParent"), help: r.text("organizationParentHelp"), htmlFor: "pi-org-parent", children: /* @__PURE__ */ m.jsxs(au, { id: "pi-org-parent", value: g.parentId ?? "", onChange: (U) => j("parentId", U.target.value || void 0), children: [
        /* @__PURE__ */ m.jsx("option", { value: "", children: r.text("organizationRoot") }),
        H.sort($y).map((U) => /* @__PURE__ */ m.jsxs("option", { value: U.organizationUnitId, children: [
          "—".repeat(Math.min(U.depth, 6)),
          " ",
          U.name,
          " · ",
          U.code
        ] }, U.organizationUnitId))
      ] }) }),
      /* @__PURE__ */ m.jsx(an, { label: r.text("organizationSortOrder"), help: r.text("organizationSortOrderHelp"), error: y.sortOrder, htmlFor: "pi-org-sort", children: /* @__PURE__ */ m.jsx(nu, { id: "pi-org-sort", type: "number", min: -1e6, max: 1e6, step: 1, value: g.sortOrder, "aria-invalid": !!y.sortOrder, onChange: (U) => j("sortOrder", Number(U.target.value)) }) })
    ] }),
    C ? /* @__PURE__ */ m.jsxs("div", { className: "pi-inline-error", role: "alert", children: [
      /* @__PURE__ */ m.jsx(iu, { "aria-hidden": "true", size: 17 }),
      Hf(C, r)
    ] }) : null,
    /* @__PURE__ */ m.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ m.jsx(Ge, { type: "button", onClick: () => s(!1), disabled: E, children: r.text("cancel") }),
      /* @__PURE__ */ m.jsx(Ge, { type: "submit", variant: "primary", disabled: E, children: E ? r.text("savingOrganization") : r.text("saveOrganization") })
    ] })
  ] }) }) });
}
function M_({ item: l, i18n: u, mayUpdate: c, onClose: r, onEdit: s, onChangeStatus: d }) {
  return /* @__PURE__ */ m.jsx(ur, { open: !!l, onOpenChange: (g) => {
    g || r();
  }, children: l ? /* @__PURE__ */ m.jsxs(or, { kind: "drawer", title: l.name, description: l.code, closeLabel: u.text("close"), children: [
    /* @__PURE__ */ m.jsxs("div", { className: "pi-drawer-body", children: [
      /* @__PURE__ */ m.jsx(jf, { status: l.status, i18n: u }),
      /* @__PURE__ */ m.jsx($a, { label: u.text("organizationIdentifier"), value: l.organizationUnitId, code: !0 }),
      /* @__PURE__ */ m.jsx($a, { label: u.text("organizationType"), value: l.nodeType }),
      /* @__PURE__ */ m.jsx($a, { label: u.text("organizationPath"), value: l.path, code: !0 }),
      /* @__PURE__ */ m.jsx($a, { label: u.text("organizationParent"), value: l.parentId ?? u.text("organizationRoot"), code: !!l.parentId }),
      /* @__PURE__ */ m.jsx($a, { label: u.text("organizationDepth"), value: String(l.depth) }),
      /* @__PURE__ */ m.jsx($a, { label: u.text("organizationSortOrder"), value: String(l.sortOrder) })
    ] }),
    c ? /* @__PURE__ */ m.jsxs("div", { className: "pi-drawer-actions", children: [
      /* @__PURE__ */ m.jsx(Ge, { onClick: () => d(l), children: l.status === "active" ? u.text("disableOrganization") : u.text("enableOrganization") }),
      /* @__PURE__ */ m.jsxs(Ge, { variant: "primary", onClick: () => s(l), children: [
        /* @__PURE__ */ m.jsx(ob, { "aria-hidden": "true", size: 16 }),
        u.text("editOrganization")
      ] })
    ] }) : null
  ] }) : null });
}
function N_({ target: l, i18n: u, onClose: c, onConfirm: r }) {
  const s = (l == null ? void 0 : l.status) === "disabled";
  return /* @__PURE__ */ m.jsx(qy, { open: !!l, onOpenChange: (d) => {
    d || c();
  }, children: l ? /* @__PURE__ */ m.jsxs(Yy, { title: u.text(s ? "enableOrganizationTitle" : "disableOrganizationTitle"), description: u.text(s ? "enableOrganizationDescription" : "disableOrganizationDescription"), children: [
    /* @__PURE__ */ m.jsxs("div", { className: "pi-impact-key", children: [
      /* @__PURE__ */ m.jsx(Eh, { "aria-hidden": "true", size: 17 }),
      /* @__PURE__ */ m.jsx("strong", { children: l.name }),
      /* @__PURE__ */ m.jsx("code", { children: l.code }),
      /* @__PURE__ */ m.jsx("small", { children: l.path })
    ] }),
    /* @__PURE__ */ m.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ m.jsx(Ky, { asChild: !0, children: /* @__PURE__ */ m.jsx(Ge, { children: u.text("cancel") }) }),
      /* @__PURE__ */ m.jsx(S_, { asChild: !0, children: /* @__PURE__ */ m.jsx(Ge, { variant: s ? "primary" : "danger", onClick: r, children: u.text(s ? "enableOrganization" : "disableOrganization") }) })
    ] })
  ] }) : null });
}
function $a({ label: l, value: u, code: c = !1 }) {
  return /* @__PURE__ */ m.jsxs("div", { className: "pi-definition", children: [
    /* @__PURE__ */ m.jsx("span", { className: "pi-definition-label", children: l }),
    c ? /* @__PURE__ */ m.jsx("code", { className: "pi-code", children: u }) : /* @__PURE__ */ m.jsx("span", { children: u })
  ] });
}
function jf({ status: l, i18n: u }) {
  return /* @__PURE__ */ m.jsx(Gy, { tone: l === "active" ? "success" : "neutral", children: l === "active" ? u.text("active") : u.text("organizationDisabled") });
}
function Wi({ kind: l, title: u, body: c, action: r }) {
  return /* @__PURE__ */ m.jsxs("div", { className: `pi-state pi-state--${l}`, role: l === "error" ? "alert" : "status", children: [
    l === "loading" ? /* @__PURE__ */ m.jsx("span", { className: "pi-spinner" }) : l === "error" ? /* @__PURE__ */ m.jsx(iu, { "aria-hidden": "true", size: 24 }) : /* @__PURE__ */ m.jsx(Eh, { "aria-hidden": "true", size: 26 }),
    /* @__PURE__ */ m.jsx("strong", { children: u }),
    c ? /* @__PURE__ */ m.jsx("p", { children: c }) : null,
    r
  ] });
}
function rh() {
  return { name: "", code: "", nodeType: "department", sortOrder: 100 };
}
function Iy(l, u) {
  return { name: l.name, code: l.code, nodeType: l.nodeType, parentId: l.parentId, sortOrder: l.sortOrder, ...u ? { status: u } : {} };
}
function j_(l, u) {
  const c = {}, r = l.name.trim(), s = l.code.trim();
  return (r.length < 1 || r.length > 256 || /[\u0000\r\n<>]/.test(r)) && (c.name = u.text("invalidOrganizationName")), (s.length < 1 || s.length > 128 || /[\u0000\r\n<>]/.test(s)) && (c.code = u.text("invalidOrganizationCode")), (!Number.isSafeInteger(l.sortOrder) || l.sortOrder < -1e6 || l.sortOrder > 1e6) && (c.sortOrder = u.text("invalidSortOrder")), c;
}
function $y(l, u) {
  return l.path.localeCompare(u.path) || l.sortOrder - u.sortOrder || l.name.localeCompare(u.name);
}
function Hf(l, u) {
  return l ? l.status === 401 ? u.text("organizationSessionExpired") : l.status === 403 ? u.text("organizationForbidden") : l.status === 404 ? u.text("organizationNotFound") : l.status === 409 || l.status === 412 ? u.text("organizationConflict") : u.text("genericOrganizationError") : u.text("genericOrganizationError");
}
const H_ = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/, U_ = /^[A-Za-z0-9_-]{43}$/, V_ = /(?:PRIVATE[\s_-]*KEY|BEGIN[\s_-]|OPENSSH|PKCS\s*#?8)/i;
function L_(l) {
  return H_.test(l.trim());
}
function B_(l) {
  const u = l.trim();
  if (!u) return "required";
  if (V_.test(u) || u.includes("=") || /\s/.test(u)) return "private";
  if (!U_.test(u)) return "invalid";
  try {
    const c = u.replaceAll("-", "+").replaceAll("_", "/") + "=";
    if (atob(c).length !== 32) return "invalid";
  } catch {
    return "invalid";
  }
}
function ky(l) {
  const u = l.trim();
  return u.length >= 3 && u.length <= 512 && !/[\u0000\r\n<>&]/.test(u);
}
function G_(l, u = Date.now()) {
  if (!l) return;
  const c = new Date(l).getTime();
  return Number.isFinite(c) && c > u ? c : Number.NaN;
}
function Jy(l) {
  return `${l}:${crypto.randomUUID()}`;
}
function q_({ host: l }) {
  const u = x.useMemo(() => Xy(l.locale), [l.locale]), c = x.useMemo(() => new pb(l), [l]), r = l.hasCapability(tf.read), s = l.hasCapability(tf.create), d = l.hasCapability(tf.revoke), [g, v] = x.useState("loading"), [y, b] = x.useState(), [C, h] = x.useState([]), [E, w] = x.useState(), [H, j] = x.useState([void 0]), [V, U] = x.useState(0), [Q, X] = x.useState(""), [W, N] = x.useState("all"), [Y, q] = x.useState(), [Z, ce] = x.useState(!1), [me, ze] = x.useState(), [se, Pe] = x.useState(), [dt, je] = x.useState(), k = x.useRef(0), G = x.useRef(null), $ = x.useRef(null), de = x.useRef(null), Se = x.useRef(null), We = x.useCallback(async (F) => {
    const ae = ++k.current;
    if (v("loading"), b(void 0), h([]), w(void 0), !r) {
      v("denied");
      return;
    }
    try {
      const et = await c.list(F);
      if (k.current !== ae) return;
      h(et.items), w(et.nextCursor), v("ready");
    } catch (et) {
      if (k.current !== ae) return;
      const sn = et instanceof Xe ? et : new Xe(0, "network_error");
      b(sn), v(sn.status === 403 ? "denied" : "error");
    }
  }, [c, r]);
  x.useEffect(() => {
    We(H[V]);
  }, [H, We, V]);
  const vt = x.useMemo(() => {
    const F = Q.trim().toLocaleLowerCase(u.locale);
    return C.filter((ae) => {
      const et = t0(ae);
      return W !== "all" && et !== W ? !1 : F ? [ae.applicationKey, ae.keyId, ae.subjectId, ae.publicKeyThumbprint].some((sn) => sn.toLocaleLowerCase(u.locale).includes(F)) : !0;
    });
  }, [u.locale, C, Q, W]), cn = x.useCallback((F) => {
    document.activeElement instanceof HTMLElement && ($.current = document.activeElement), ze(F), ce(!0);
  }, []), z = (F) => {
    ce(F), F || Fo($.current, G.current);
  }, K = x.useCallback((F, ae) => {
    de.current = ae, q(F);
  }, []), te = () => {
    q(void 0), Fo(de.current, G.current);
  }, ne = (F) => {
    Se.current = de.current, Pe(F), q(void 0);
  }, Ce = () => {
    Pe(void 0), Fo(Se.current, G.current);
  }, _e = x.useCallback(() => {
    je(void 0), We(H[V]);
  }, [H, We, V]), Re = x.useMemo(() => [
    pf("applicationKey", u.text("application")),
    pf("keyId", u.text("keyId")),
    pf("subjectId", u.text("subject")),
    {
      id: "status",
      header: u.text("status"),
      cell: ({ row: F }) => /* @__PURE__ */ m.jsx(td, { item: F.original, i18n: u })
    },
    {
      accessorKey: "publicKeyThumbprint",
      header: u.text("fingerprint"),
      cell: ({ getValue: F }) => /* @__PURE__ */ m.jsx("code", { className: "pi-code pi-fingerprint", children: e0(String(F())) })
    },
    {
      id: "expires",
      header: u.text("expires"),
      cell: ({ row: F }) => /* @__PURE__ */ m.jsx("span", { className: "pi-date", children: F.original.expiresAtMillis ? u.date(F.original.expiresAtMillis) : u.text("never") })
    },
    {
      id: "actions",
      header: () => /* @__PURE__ */ m.jsx("span", { className: "pi-sr-only", children: u.text("actions") }),
      enableHiding: !1,
      cell: ({ row: F }) => /* @__PURE__ */ m.jsx(
        Ge,
        {
          variant: "ghost",
          className: "pi-row-action",
          "aria-label": `${u.text("details")}: ${F.original.keyId}`,
          onClick: (ae) => {
            ae.stopPropagation(), K(F.original, ae.currentTarget);
          },
          children: /* @__PURE__ */ m.jsx(Rh, { "aria-hidden": "true", size: 18 })
        }
      )
    }
  ], [u, K]), [ee, ue] = x.useState({ subjectId: !1 }), Ot = Ch({ data: vt, columns: Re, state: { columnVisibility: ee }, onColumnVisibilityChange: ue, getCoreRowModel: bh() }), na = C.filter(nd), $n = () => {
    E && (j((F) => [...F.slice(0, V + 1), E]), U((F) => F + 1), q(void 0));
  }, qt = () => {
    V !== 0 && (U((F) => F - 1), q(void 0));
  };
  return /* @__PURE__ */ m.jsxs("main", { className: "pi-page", lang: u.locale, children: [
    /* @__PURE__ */ m.jsxs("header", { className: "pi-page-header", children: [
      /* @__PURE__ */ m.jsxs("div", { children: [
        /* @__PURE__ */ m.jsx("p", { className: "pi-eyebrow", children: "Praxis Identity" }),
        /* @__PURE__ */ m.jsx("h1", { children: u.text("pageTitle") }),
        /* @__PURE__ */ m.jsx("p", { className: "pi-page-description", children: u.text("pageDescription") })
      ] }),
      /* @__PURE__ */ m.jsxs(Ge, { ref: G, variant: "primary", disabled: !s || na.length === 0, onClick: () => cn(), title: s ? void 0 : u.text("permissionDeniedAction"), children: [
        /* @__PURE__ */ m.jsx(Th, { "aria-hidden": "true", size: 17 }),
        u.text("rotateKey")
      ] })
    ] }),
    /* @__PURE__ */ m.jsxs("section", { className: "pi-authority", "aria-labelledby": "pi-authority-title", children: [
      /* @__PURE__ */ m.jsx(Dh, { "aria-hidden": "true", size: 19 }),
      /* @__PURE__ */ m.jsxs("div", { children: [
        /* @__PURE__ */ m.jsx("h2", { id: "pi-authority-title", children: u.text("authorityTitle") }),
        /* @__PURE__ */ m.jsx("p", { children: u.text("authorityBody") })
      ] }),
      /* @__PURE__ */ m.jsxs("span", { className: "pi-read-only", children: [
        /* @__PURE__ */ m.jsx(Bv, { "aria-hidden": "true", size: 14 }),
        u.text("readOnly")
      ] })
    ] }),
    dt ? /* @__PURE__ */ m.jsxs("div", { className: "pi-notice pi-notice--success", role: "status", children: [
      /* @__PURE__ */ m.jsx(zh, { "aria-hidden": "true", size: 18 }),
      /* @__PURE__ */ m.jsx("span", { children: dt }),
      /* @__PURE__ */ m.jsx("button", { onClick: () => je(void 0), "aria-label": u.text("close"), children: "×" })
    ] }) : null,
    /* @__PURE__ */ m.jsxs("section", { className: "pi-workspace", "aria-label": u.text("pageTitle"), children: [
      /* @__PURE__ */ m.jsxs("div", { className: "pi-toolbar", children: [
        /* @__PURE__ */ m.jsxs("label", { className: "pi-search", children: [
          /* @__PURE__ */ m.jsx("span", { className: "pi-sr-only", children: u.text("searchLabel") }),
          /* @__PURE__ */ m.jsx(wh, { "aria-hidden": "true", size: 16 }),
          /* @__PURE__ */ m.jsx("input", { value: Q, onChange: (F) => X(F.target.value), placeholder: u.text("searchPlaceholder") })
        ] }),
        /* @__PURE__ */ m.jsxs("label", { className: "pi-filter", children: [
          /* @__PURE__ */ m.jsx("span", { children: u.text("statusFilter") }),
          /* @__PURE__ */ m.jsxs(au, { value: W, onChange: (F) => N(F.target.value), children: [
            /* @__PURE__ */ m.jsx("option", { value: "all", children: u.text("allStatuses") }),
            /* @__PURE__ */ m.jsx("option", { value: "active", children: u.text("active") }),
            /* @__PURE__ */ m.jsx("option", { value: "expired", children: u.text("expired") }),
            /* @__PURE__ */ m.jsx("option", { value: "revoked", children: u.text("revoked") })
          ] })
        ] }),
        /* @__PURE__ */ m.jsxs("details", { className: "pi-columns", children: [
          /* @__PURE__ */ m.jsxs("summary", { children: [
            /* @__PURE__ */ m.jsx(ib, { "aria-hidden": "true", size: 16 }),
            u.text("columns")
          ] }),
          /* @__PURE__ */ m.jsx("div", { className: "pi-columns-menu", children: Ot.getAllLeafColumns().filter((F) => F.getCanHide()).map((F) => /* @__PURE__ */ m.jsxs("label", { children: [
            /* @__PURE__ */ m.jsx("input", { type: "checkbox", checked: F.getIsVisible(), onChange: F.getToggleVisibilityHandler() }),
            Z_(F.id, u)
          ] }, F.id)) })
        ] }),
        /* @__PURE__ */ m.jsxs("span", { className: "pi-current-page", children: [
          /* @__PURE__ */ m.jsx(Bv, { "aria-hidden": "true", size: 14 }),
          u.text("currentPageOnly")
        ] }),
        /* @__PURE__ */ m.jsxs(Ge, { variant: "ghost", onClick: _e, disabled: g === "loading", children: [
          /* @__PURE__ */ m.jsx(Oh, { "aria-hidden": "true", size: 16 }),
          u.text("refresh")
        ] })
      ] }),
      /* @__PURE__ */ m.jsxs("div", { className: "pi-table-region", "aria-live": "polite", "aria-busy": g === "loading", children: [
        g === "loading" ? /* @__PURE__ */ m.jsx(eu, { kind: "loading", title: u.text("loading") }) : null,
        g === "denied" ? /* @__PURE__ */ m.jsx(eu, { kind: "error", title: u.text("forbidden") }) : null,
        g === "error" ? /* @__PURE__ */ m.jsx(eu, { kind: "error", title: Wy(y, u), action: /* @__PURE__ */ m.jsx(Ge, { onClick: _e, children: u.text("retry") }) }) : null,
        g === "ready" && C.length === 0 ? /* @__PURE__ */ m.jsx(eu, { kind: "empty", title: u.text("emptyTitle"), body: u.text("emptyBody") }) : null,
        g === "ready" && C.length > 0 && vt.length === 0 ? /* @__PURE__ */ m.jsx(eu, { kind: "empty", title: u.text("noMatchesTitle"), body: u.text("noMatchesBody") }) : null,
        g === "ready" && vt.length > 0 ? /* @__PURE__ */ m.jsxs(m.Fragment, { children: [
          /* @__PURE__ */ m.jsxs("table", { className: "pi-table", children: [
            /* @__PURE__ */ m.jsx("thead", { children: Ot.getHeaderGroups().map((F) => /* @__PURE__ */ m.jsx("tr", { children: F.headers.map((ae) => /* @__PURE__ */ m.jsx("th", { children: ae.isPlaceholder ? null : Wo(ae.column.columnDef.header, ae.getContext()) }, ae.id)) }, F.id)) }),
            /* @__PURE__ */ m.jsx("tbody", { children: Ot.getRowModel().rows.map((F) => /* @__PURE__ */ m.jsx("tr", { tabIndex: 0, onClick: (ae) => K(F.original, ae.currentTarget), onKeyDown: (ae) => {
              ae.key === "Enter" && K(F.original, ae.currentTarget);
            }, children: F.getVisibleCells().map((ae) => /* @__PURE__ */ m.jsx("td", { children: Wo(ae.column.columnDef.cell, ae.getContext()) }, ae.id)) }, `${F.original.applicationKey}:${F.original.keyId}`)) })
          ] }),
          /* @__PURE__ */ m.jsx("div", { className: "pi-mobile-list", children: vt.map((F) => /* @__PURE__ */ m.jsx(Q_, { item: F, i18n: u, onOpen: (ae) => K(F, ae) }, `${F.applicationKey}:${F.keyId}`)) })
        ] }) : null
      ] }),
      g === "ready" && C.length > 0 ? /* @__PURE__ */ m.jsxs("footer", { className: "pi-pagination", children: [
        /* @__PURE__ */ m.jsx("span", { children: u.text("visibleCount", { visible: vt.length, loaded: C.length }) }),
        /* @__PURE__ */ m.jsxs("div", { children: [
          /* @__PURE__ */ m.jsxs(Ge, { variant: "secondary", onClick: qt, disabled: V === 0, children: [
            /* @__PURE__ */ m.jsx(lb, { "aria-hidden": "true", size: 16 }),
            u.text("previousPage")
          ] }),
          /* @__PURE__ */ m.jsx("span", { children: u.text("pageNumber", { page: V + 1 }) }),
          /* @__PURE__ */ m.jsxs(Ge, { variant: "secondary", onClick: $n, disabled: !E, children: [
            u.text("nextPage"),
            /* @__PURE__ */ m.jsx(ab, { "aria-hidden": "true", size: 16 })
          ] })
        ] })
      ] }) : null
    ] }),
    /* @__PURE__ */ m.jsx(
      K_,
      {
        open: Z,
        onOpenChange: z,
        sources: na,
        preferred: me,
        client: c,
        i18n: u,
        onCreated: (F) => {
          ce(!1), ze(void 0), q(F), je(u.text("rotateSuccess")), We(H[V]);
        }
      }
    ),
    /* @__PURE__ */ m.jsx(
      Y_,
      {
        item: Y,
        open: !!Y,
        onOpenChange: (F) => {
          F || te();
        },
        onRotate: (F) => {
          q(void 0), cn(F);
        },
        onRevoke: ne,
        mayCreate: s,
        mayRevoke: d,
        i18n: u
      }
    ),
    /* @__PURE__ */ m.jsx(
      X_,
      {
        target: se,
        onOpenChange: (F) => {
          F || Ce();
        },
        client: c,
        i18n: u,
        onRevoked: () => {
          Pe(void 0), je(u.text("revokeSuccess")), Fo(Se.current, G.current), We(H[V]);
        }
      }
    )
  ] });
}
function K_({ open: l, onOpenChange: u, sources: c, preferred: r, client: s, i18n: d, onCreated: g }) {
  const v = { sourceKeyId: "", newKeyId: "", publicKey: "", expiresAt: "", reason: "" }, [y, b] = x.useState(v), [C, h] = x.useState({}), [E, w] = x.useState(!1), [H, j] = x.useState(), [V, U] = x.useState("");
  x.useEffect(() => {
    if (!l) return;
    const N = r && c.some((Y) => F_(Y, r)) ? r : c[0];
    b({ ...v, sourceKeyId: N ? Zo(N) : "" }), h({}), j(void 0), U(Jy("rotate"));
  }, [l]);
  const Q = c.find((N) => Zo(N) === y.sourceKeyId), X = (N, Y) => b((q) => ({ ...q, [N]: Y })), W = async (N) => {
    N.preventDefault();
    const Y = {};
    (!Q || !nd(Q)) && (Y.sourceKeyId = d.text("sourceUnavailable")), y.newKeyId.trim() ? L_(y.newKeyId) ? Q && y.newKeyId.trim() === Q.keyId && (Y.newKeyId = d.text("sameKeyId")) : Y.newKeyId = d.text("invalidIdentifier") : Y.newKeyId = d.text("fieldRequired");
    const q = B_(y.publicKey);
    q === "required" ? Y.publicKey = d.text("fieldRequired") : q === "private" ? Y.publicKey = d.text("privateKeyRejected") : q === "invalid" && (Y.publicKey = d.text("invalidPublicKey"));
    const Z = G_(y.expiresAt);
    if (Number.isNaN(Z) && (Y.expiresAt = d.text("invalidExpiry")), ky(y.reason) || (Y.reason = d.text("invalidReason")), h(Y), Object.keys(Y).length || !Q) return;
    w(!0), j(void 0);
    const ce = {
      applicationKey: Q.applicationKey,
      sourceKeyId: Q.keyId,
      keyId: y.newKeyId.trim(),
      publicKey: y.publicKey.trim(),
      reason: y.reason.trim(),
      idempotencyKey: V,
      ...Z === void 0 ? {} : { expiresAtMillis: Z }
    };
    try {
      g(await s.rotate(ce));
    } catch (me) {
      j(me instanceof Xe ? me : new Xe(0, "network_error"));
    } finally {
      w(!1);
    }
  };
  return /* @__PURE__ */ m.jsx(ur, { open: l, onOpenChange: (N) => {
    E || u(N);
  }, children: /* @__PURE__ */ m.jsx(or, { title: d.text("rotateTitle"), description: d.text("rotateDescription"), closeLabel: d.text("close"), children: /* @__PURE__ */ m.jsxs("form", { className: "pi-form", onSubmit: W, children: [
    H ? /* @__PURE__ */ m.jsx(Py, { failure: H, i18n: d }) : null,
    /* @__PURE__ */ m.jsx(an, { label: d.text("sourceKey"), help: d.text("sourceKeyHelp"), error: C.sourceKeyId, htmlFor: "pi-source-key", children: /* @__PURE__ */ m.jsx(au, { id: "pi-source-key", value: y.sourceKeyId, onChange: (N) => X("sourceKeyId", N.target.value), "aria-invalid": !!C.sourceKeyId, children: c.map((N) => /* @__PURE__ */ m.jsxs("option", { value: Zo(N), children: [
      N.applicationKey,
      " · ",
      N.keyId
    ] }, Zo(N))) }) }),
    /* @__PURE__ */ m.jsx(an, { label: d.text("newKeyId"), help: d.text("newKeyIdHelp"), error: C.newKeyId, htmlFor: "pi-new-key-id", children: /* @__PURE__ */ m.jsx(nu, { id: "pi-new-key-id", value: y.newKeyId, onChange: (N) => X("newKeyId", N.target.value), autoComplete: "off", spellCheck: !1, "aria-invalid": !!C.newKeyId }) }),
    /* @__PURE__ */ m.jsx(an, { label: d.text("publicKey"), help: d.text("publicKeyHelp"), error: C.publicKey, htmlFor: "pi-public-key", children: /* @__PURE__ */ m.jsx(Nf, { id: "pi-public-key", className: "pi-code-input", value: y.publicKey, onChange: (N) => X("publicKey", N.target.value), autoComplete: "off", spellCheck: !1, rows: 3, "aria-invalid": !!C.publicKey }) }),
    /* @__PURE__ */ m.jsx(an, { label: d.text("optionalExpiry"), error: C.expiresAt, htmlFor: "pi-expiry", children: /* @__PURE__ */ m.jsx(nu, { id: "pi-expiry", type: "datetime-local", value: y.expiresAt, onChange: (N) => X("expiresAt", N.target.value), "aria-invalid": !!C.expiresAt }) }),
    /* @__PURE__ */ m.jsx(an, { label: d.text("operationReason"), error: C.reason, htmlFor: "pi-rotate-reason", children: /* @__PURE__ */ m.jsx(Nf, { id: "pi-rotate-reason", value: y.reason, onChange: (N) => X("reason", N.target.value), placeholder: d.text("rotateReasonPlaceholder"), rows: 3, maxLength: 512, "aria-invalid": !!C.reason }) }),
    /* @__PURE__ */ m.jsxs("div", { className: "pi-dialog-actions", children: [
      /* @__PURE__ */ m.jsx(Ge, { type: "button", onClick: () => u(!1), disabled: E, children: d.text("cancel") }),
      /* @__PURE__ */ m.jsx(Ge, { type: "submit", variant: "primary", disabled: E, children: E ? d.text("registering") : d.text("registerKey") })
    ] })
  ] }) }) });
}
function Y_({ item: l, open: u, onOpenChange: c, onRotate: r, onRevoke: s, mayCreate: d, mayRevoke: g, i18n: v }) {
  return l ? /* @__PURE__ */ m.jsx(ur, { open: u, onOpenChange: c, children: /* @__PURE__ */ m.jsxs(or, { kind: "drawer", title: v.text("details"), description: `${l.applicationKey} · ${l.keyId}`, closeLabel: v.text("close"), children: [
    /* @__PURE__ */ m.jsxs("div", { className: "pi-drawer-body", children: [
      /* @__PURE__ */ m.jsx(td, { item: l, i18n: v }),
      /* @__PURE__ */ m.jsx(zl, { label: v.text("application"), value: l.applicationKey, code: !0 }),
      /* @__PURE__ */ m.jsx(zl, { label: v.text("keyId"), value: l.keyId, code: !0 }),
      /* @__PURE__ */ m.jsx(zl, { label: v.text("subject"), value: l.subjectId, code: !0 }),
      /* @__PURE__ */ m.jsx(zl, { label: v.text("fingerprint"), value: l.publicKeyThumbprint, code: !0 }),
      /* @__PURE__ */ m.jsx(zl, { label: v.text("authorizationRevision"), value: l.authorizationRevision, code: !0 }),
      /* @__PURE__ */ m.jsx(zl, { label: v.text("created"), value: v.date(l.createdAtMillis) }),
      /* @__PURE__ */ m.jsx(zl, { label: v.text("updated"), value: v.date(l.updatedAtMillis) }),
      /* @__PURE__ */ m.jsx(zl, { label: v.text("expires"), value: l.expiresAtMillis ? v.date(l.expiresAtMillis) : v.text("never") }),
      /* @__PURE__ */ m.jsxs("div", { className: "pi-permissions", children: [
        /* @__PURE__ */ m.jsx("h3", { children: v.text("permissions") }),
        l.permissions.map((y, b) => /* @__PURE__ */ m.jsxs("div", { className: "pi-permission", children: [
          /* @__PURE__ */ m.jsx("span", { children: v.text("permissionAudience") }),
          /* @__PURE__ */ m.jsx("code", { children: y.audience }),
          /* @__PURE__ */ m.jsx("span", { children: v.text("permissionGrant") }),
          /* @__PURE__ */ m.jsxs("code", { children: [
            y.grant.resource,
            ":",
            y.grant.action
          ] })
        ] }, `${y.audience}:${y.grant.resource}:${y.grant.action}:${b}`))
      ] })
    ] }),
    /* @__PURE__ */ m.jsxs("div", { className: "pi-drawer-actions", children: [
      /* @__PURE__ */ m.jsx(Ge, { disabled: !d || !nd(l), onClick: () => r(l), children: v.text("rotateFrom") }),
      /* @__PURE__ */ m.jsx(Ge, { variant: "danger", disabled: !g || l.status !== "active", onClick: () => s(l), children: v.text("revoke") })
    ] })
  ] }) }) : null;
}
function X_({ target: l, onOpenChange: u, client: c, i18n: r, onRevoked: s }) {
  const [d, g] = x.useState(""), [v, y] = x.useState(""), [b, C] = x.useState(), [h, E] = x.useState(!1), [w, H] = x.useState("");
  if (x.useEffect(() => {
    l && (g(""), y(""), C(void 0), H(Jy("revoke")));
  }, [l]), !l) return null;
  const j = async (V) => {
    if (V.preventDefault(), !ky(d)) {
      y(r.text("invalidReason"));
      return;
    }
    y(""), C(void 0), E(!0);
    const U = {
      applicationKey: l.applicationKey,
      keyId: l.keyId,
      reason: d.trim(),
      idempotencyKey: w,
      expectedRevision: l.revision
    };
    try {
      await c.revoke(U), s();
    } catch (Q) {
      C(Q instanceof Xe ? Q : new Xe(0, "network_error"));
    } finally {
      E(!1);
    }
  };
  return /* @__PURE__ */ m.jsx(qy, { open: !!l, onOpenChange: (V) => {
    h || u(V);
  }, children: /* @__PURE__ */ m.jsxs(Yy, { title: r.text("revokeTitle"), description: r.text("revokeDescription"), children: [
    /* @__PURE__ */ m.jsxs("div", { className: "pi-impact-key", children: [
      /* @__PURE__ */ m.jsx("code", { children: l.applicationKey }),
      /* @__PURE__ */ m.jsx("span", { children: "/" }),
      /* @__PURE__ */ m.jsx("code", { children: l.keyId }),
      /* @__PURE__ */ m.jsx("small", { children: l.publicKeyThumbprint })
    ] }),
    /* @__PURE__ */ m.jsxs("form", { className: "pi-form", onSubmit: j, children: [
      b ? /* @__PURE__ */ m.jsx(Py, { failure: b, i18n: r }) : null,
      /* @__PURE__ */ m.jsx(an, { label: r.text("operationReason"), error: v, htmlFor: "pi-revoke-reason", children: /* @__PURE__ */ m.jsx(Nf, { id: "pi-revoke-reason", value: d, onChange: (V) => g(V.target.value), placeholder: r.text("revokeReasonPlaceholder"), rows: 3, maxLength: 512, "aria-invalid": !!v }) }),
      /* @__PURE__ */ m.jsxs("div", { className: "pi-dialog-actions", children: [
        /* @__PURE__ */ m.jsx(Ky, { asChild: !0, children: /* @__PURE__ */ m.jsx(Ge, { type: "button", disabled: h, children: r.text("cancel") }) }),
        /* @__PURE__ */ m.jsx(Ge, { type: "submit", variant: "danger", disabled: h, children: h ? r.text("revoking") : r.text("confirmRevoke") })
      ] })
    ] })
  ] }) });
}
function Py({ failure: l, i18n: u }) {
  return /* @__PURE__ */ m.jsxs("div", { className: "pi-inline-error", role: "alert", children: [
    /* @__PURE__ */ m.jsx(iu, { "aria-hidden": "true", size: 17 }),
    Wy(l, u)
  ] });
}
function Wy(l, u) {
  return l ? l.status === 401 ? u.text("sessionExpired") : l.status === 403 ? u.text("forbidden") : l.status === 404 ? u.text("notFound") : l.status === 409 ? u.text("conflict") : u.text("genericError") : u.text("genericError");
}
function eu({ kind: l, title: u, body: c, action: r }) {
  return /* @__PURE__ */ m.jsxs("div", { className: `pi-state pi-state--${l}`, children: [
    l === "loading" ? /* @__PURE__ */ m.jsx("span", { className: "pi-spinner", "aria-hidden": "true" }) : l === "error" ? /* @__PURE__ */ m.jsx(iu, { "aria-hidden": "true", size: 22 }) : /* @__PURE__ */ m.jsx(Th, { "aria-hidden": "true", size: 22 }),
    /* @__PURE__ */ m.jsx("strong", { children: u }),
    c ? /* @__PURE__ */ m.jsx("p", { children: c }) : null,
    r
  ] });
}
function td({ item: l, i18n: u }) {
  const c = t0(l);
  return /* @__PURE__ */ m.jsx(Gy, { tone: c === "active" ? "success" : c === "expired" ? "warning" : "danger", children: u.text(c) });
}
function zl({ label: l, value: u, code: c = !1 }) {
  return /* @__PURE__ */ m.jsxs("div", { className: "pi-definition", children: [
    /* @__PURE__ */ m.jsx("span", { className: "pi-definition-label", children: l }),
    /* @__PURE__ */ m.jsx("span", { className: c ? "pi-code" : void 0, children: u })
  ] });
}
function Q_({ item: l, i18n: u, onOpen: c }) {
  return /* @__PURE__ */ m.jsxs("button", { className: "pi-mobile-card", onClick: (r) => c(r.currentTarget), children: [
    /* @__PURE__ */ m.jsxs("span", { children: [
      /* @__PURE__ */ m.jsx("code", { children: l.applicationKey }),
      /* @__PURE__ */ m.jsx(td, { item: l, i18n: u })
    ] }),
    /* @__PURE__ */ m.jsx("strong", { children: l.keyId }),
    /* @__PURE__ */ m.jsxs("small", { children: [
      u.text("fingerprint"),
      ": ",
      e0(l.publicKeyThumbprint)
    ] })
  ] });
}
function pf(l, u) {
  return { accessorKey: l, header: u, cell: ({ getValue: c }) => /* @__PURE__ */ m.jsx("code", { className: "pi-code", children: String(c()) }) };
}
function Z_(l, u) {
  const c = {
    applicationKey: "application",
    keyId: "keyId",
    subjectId: "subject",
    status: "status",
    publicKeyThumbprint: "fingerprint",
    expires: "expires"
  };
  return c[l] ? u.text(c[l]) : l;
}
function e0(l) {
  return l.length <= 18 ? l : `${l.slice(0, 9)}…${l.slice(-7)}`;
}
function t0(l) {
  return l.status === "revoked" ? "revoked" : l.expiresAtMillis !== void 0 && l.expiresAtMillis <= Date.now() ? "expired" : "active";
}
function nd(l) {
  return l.status === "active" && (l.expiresAtMillis === void 0 || l.expiresAtMillis > Date.now());
}
function Zo(l) {
  return `${l.applicationKey}\0${l.keyId}`;
}
function F_(l, u) {
  return l.applicationKey === u.applicationKey && l.keyId === u.keyId;
}
function Fo(l, u) {
  setTimeout(() => {
    const c = l != null && l.isConnected ? l : u != null && u.isConnected ? u : void 0;
    c == null || c.focus();
  }, 0);
}
const Uf = "praxis-identity-module-v0.3.0";
let mf = 0;
function I_(l, u) {
  return n0(l, u, /* @__PURE__ */ m.jsx(q_, { host: u }));
}
function $_(l, u) {
  return n0(l, u, /* @__PURE__ */ m.jsx(D_, { host: u }));
}
function n0(l, u, c) {
  if (!(l instanceof HTMLElement)) throw new TypeError("Praxis Identity mount container is invalid");
  sb(u), k_(), mf += 1;
  const r = cx.createRoot(l);
  r.render(c);
  let s = !0;
  return {
    unmount() {
      var d;
      s && (s = !1, r.unmount(), mf -= 1, mf === 0 && ((d = document.querySelector(`style[data-praxis-module="${Uf}"]`)) == null || d.remove()));
    }
  };
}
function k_() {
  if (document.querySelector(`style[data-praxis-module="${Uf}"]`)) return;
  const l = document.createElement("style");
  l.dataset.praxisModule = Uf, l.textContent = sx, document.head.append(l);
}
var ch;
(ch = window.__PRAXIS_CONSOLE_SOURCE_MODULE_REGISTRY_V1__) == null || ch.register({
  moduleKey: "praxis-identity",
  ownerService: "praxis-identity",
  version: "0.3.0",
  exports: { mountPraxisIdentityModule: I_, mountPraxisIdentityOrganizationsModule: $_ }
});
export {
  I_ as mountPraxisIdentityModule,
  $_ as mountPraxisIdentityOrganizationsModule
};
