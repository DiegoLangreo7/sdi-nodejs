/*!
 * JavaScript Cookie v2.1.4
 * https://github.com/js-cookie/js-cookie
 * Copyright 2006, 2015 Klaus Hartl & Fagner Brack
 * Released under the MIT license
 */
(function (factory) {
    var registered = false;

    if (typeof define === 'function' && define.amd) {
        define(factory);
        registered = true;
    }

    if (typeof exports === 'object') {
        module.exports = factory();
        registered = true;
    }

    if (!registered) {
        var OldCookies = window.Cookies;
        var api = window.Cookies = factory();
        api.noConflict = function () {
            window.Cookies = OldCookies;
            return api;
        };
    }
}(function () {
    function extend() {
        var result = {};
        for (var i = 0; i < arguments.length; i++) {
            var attrs = arguments[i];
            for (var key in attrs) {
                result[key] = attrs[key];
            }
        }
        return result;
    }

    function init(converter) {
        function api(key, value, attributes) {
            // Escritura
            if (arguments.length > 1) {
                attributes = extend({ path: '/' }, api.defaults, attributes);

                if (typeof attributes.expires === 'number') {
                    var expires = new Date();
                    expires.setTime(expires.getTime() + attributes.expires * 864e5);
                    attributes.expires = expires.toUTCString();
                }

                try {
                    var json = JSON.stringify(value);
                    if (/^[\{\[]/.test(json)) value = json;
                } catch (e) {}

                value = converter.write
                    ? converter.write(value, key)
                    : encodeURIComponent(String(value)).replace(
                        /%(23|24|26|2B|3A|3C|3E|3D|2F|3F|40|5B|5D|5E|60|7B|7D|7C)/g,
                        decodeURIComponent
                    );

                key = encodeURIComponent(String(key))
                    .replace(/%(23|24|26|2B|5E|60|7C)/g, decodeURIComponent)
                    .replace(/[\(\)]/g, escape);

                var stringified = key + '=' + value;
                for (var attrName in attributes) {
                    if (!attributes[attrName]) continue;
                    stringified += '; ' + attrName;
                    if (attributes[attrName] !== true) {
                        stringified += '=' + attributes[attrName];
                    }
                }

                return document.cookie = stringified;
            }

            // Lectura
            var result = {};
            var cookies = document.cookie ? document.cookie.split('; ') : [];
            var rdecode = /(%[0-9A-Z]{2})+/g;

            for (var i = 0; i < cookies.length; i++) {
                var parts = cookies[i].split('=');
                var name = parts[0].replace(rdecode, decodeURIComponent);
                var cookie = parts.slice(1).join('=');

                if (cookie.charAt(0) === '"') {
                    cookie = cookie.slice(1, -1);
                }

                try {
                    cookie = converter.read
                        ? converter.read(cookie, name)
                        : converter(cookie, name) || cookie.replace(rdecode, decodeURIComponent);

                    if (this.json) {
                        try {
                            cookie = JSON.parse(cookie);
                        } catch (e) {}
                    }

                    if (key === name) return cookie;
                    if (!key) result[name] = cookie;
                } catch (e) {}
            }

            return key ? undefined : result;
        }

        api.set = api;
        api.get = function (key) {
            return api.call(api, key);
        };
        api.getJSON = function () {
            return api.apply({ json: true }, [].slice.call(arguments));
        };
        api.defaults = {};
        api.remove = function (key, attributes) {
            api(key, '', extend(attributes, { expires: -1 }));
        };
        api.withConverter = init;

        return api;
    }

    return init(function () {});
}));