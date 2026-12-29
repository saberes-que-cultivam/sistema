const VERSAO = "sqc-v464";

const V = VERSAO.replace("sqc-v", "");

const ARQUIVOS = [ "./", "index.html", "css/app.css?v=" + V, "js/config.js?v=" + V, "js/simulacao.js?v=" + V, "js/tudo.js?v=" + V, "assets/icon-192.png", "assets/icone.svg", "manifest.webmanifest" ];

const LIBS = "sqc-bibliotecas-1";

const LIB_ARQ = [ "js/vendor/jspdf-4.2.1.umd.min.js", "js/vendor/qrcode-generator-2.0.4.js" ];

const baixarLibs = () => caches.open(LIBS).then(c => Promise.all(LIB_ARQ.map(a => {
    const u = new URL(a, self.registration.scope).href;
    return c.match(u).then(r => r || fetch(u, {
        cache: "no-cache",
        signal: AbortSignal.timeout ? AbortSignal.timeout(3e4) : undefined
    }).then(x => x.ok ? c.put(u, x) : null));
})).then(() => c.keys().then(ks => Promise.all(ks.filter(k => !LIB_ARQ.some(a => k.url.endsWith("/" + a))).map(k => c.delete(k)))))).catch(() => {});

self.addEventListener("install", e => e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS.map(u => new Request(u, {
    cache: "no-cache"
}))).then(() => c.match("index.html")).then(r => r.text()).then(t => {
    if (!t.includes("?v=" + V)) {
        return caches.delete(VERSAO).then(() => {
            throw new Error("página de outra versão");
        });
    }
})).then(() => self.skipWaiting())));

self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO && k !== LIBS).map(k => caches.delete(k)))).then(() => self.clients.claim())));

let libsPedidas = false;

self.addEventListener("fetch", e => {
    if (libsPedidas || e.request.method !== "GET") return;
    libsPedidas = true;
    e.waitUntil(baixarLibs());
});

const desta = req => {
    const q = new URL(req.url).searchParams.get("v");
    return q === null || q === V;
};

const guardar = (req, r) => {
    if (r && (r.ok || r.type === "opaque") && desta(req)) {
        const c = r.clone();
        caches.open(VERSAO).then(x => x.put(req, c));
    }
    return r;
};

const comPrazo = (req, ms) => new Promise((ok, falha) => {
    let feito = false;
    const t = setTimeout(() => caches.match(req).then(r => {
        if (r && !feito) {
            feito = true;
            ok(r);
        }
    }), ms);
    fetch(req).then(r => {
        clearTimeout(t);
        if (feito) return;
        if (r.ok) {
            feito = true;
            ok(r);
            return;
        }
        caches.match(req).then(g => g || caches.match("index.html")).then(g => {
            if (!feito) {
                feito = true;
                ok(g || r);
            }
        });
    }).catch(() => {
        clearTimeout(t);
        caches.match(req).then(r => {
            if (!feito) {
                feito = true;
                r ? ok(r) : falha();
            }
        });
    });
});

self.addEventListener("fetch", e => {
    if (e.request.method !== "GET") return;
    const u = new URL(e.request.url);
    const proprio = u.origin === location.origin;
    if (!proprio) return;
    if (proprio && u.pathname.includes("/manuais/")) return;
    if (proprio && u.pathname.includes("/js/vendor/ocr-")) return;
    if (LIB_ARQ.some(a => u.pathname.endsWith("/" + a))) {
        const chave = u.origin + u.pathname;
        e.respondWith(caches.open(LIBS).then(c => c.match(chave).then(r => r || fetch(e.request).then(x => {
            if (x.ok) c.put(chave, x.clone());
            return x;
        }))));
        return;
    }
    if (e.request.mode === "navigate") {
        e.respondWith(comPrazo(e.request, 1500).catch(() => caches.match("index.html")));
        return;
    }
    const req = e.request;
    let acabou;
    const busca = new Promise(ok => {
        acabou = ok;
    });
    e.respondWith(caches.match(req).then(r => {
        if (r) {
            acabou();
            return r;
        }
        return new Promise(ok => {
            let feito = false;
            const fim = x => {
                if (!feito && x) {
                    feito = true;
                    ok(x);
                }
            };
            const t = u.search ? setTimeout(() => caches.match(req, {
                ignoreSearch: true
            }).then(fim), 6e3) : 0;
            fetch(req).then(x => {
                clearTimeout(t);
                if (x.ok || x.type === "opaque") {
                    guardar(req, x);
                    fim(x);
                    return;
                }
                return caches.match(req, {
                    ignoreSearch: true
                }).then(g => {
                    if (!feito) {
                        feito = true;
                        ok(g || x);
                    }
                });
            }).catch(() => {
                clearTimeout(t);
                return caches.match(req, {
                    ignoreSearch: true
                }).then(x => {
                    if (!feito) {
                        feito = true;
                        ok(x || Response.error());
                    }
                });
            }).finally(acabou);
        });
    }).catch(() => {
        acabou();
        return Response.error();
    }));
    e.waitUntil(busca);
});

self.addEventListener("push", e => {
    let d = {};
    try {
        d = e.data ? e.data.json() : {};
    } catch (x) {
        d = {
            corpo: e.data ? e.data.text() : ""
        };
    }
    e.waitUntil(self.clients.matchAll({
        type: "window",
        includeUncontrolled: true
    }).then(L => L.forEach(c => c.postMessage({
        chegouAviso: true
    }))).catch(() => {}));
    e.waitUntil(self.registration.showNotification(String(d.titulo || "Saberes que Cultivam").slice(0, 80), {
        body: String(d.corpo || "").slice(0, 240),
        icon: "assets/icon-192.png",
        badge: "assets/icon-192.png",
        lang: "pt-BR",
        tag: d.id ? String(d.id) : undefined,
        data: {
            aba: /^[a-z]{2,20}$/.test(d.aba || "") ? d.aba : ""
        }
    }));
});

self.addEventListener("notificationclick", e => {
    e.notification.close();
    const aba = (e.notification.data || {}).aba || "";
    e.waitUntil(self.clients.matchAll({
        type: "window",
        includeUncontrolled: true
    }).then(L => {
        const c = L.find(x => x.url.startsWith(self.registration.scope));
        if (c) {
            if (aba) c.postMessage({
                irAba: aba
            });
            return c.focus();
        }
        return self.clients.openWindow(new URL("./" + (aba ? "#" + aba : ""), self.registration.scope).href);
    }));
});
