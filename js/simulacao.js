(function() {
    const G = window, SQC = G.SQC = G.SQC || {};
    G.setTimeout(function() {
        try {
            const c = G.document.getElementById("carregando"), t = G.document.getElementById("carregando-txt");
            if (!c || c.hidden || !t) return;
            t.textContent = SQC.fila ? "Está demorando mais que o normal. Se a internet estiver fraca, aguarde um pouco; se não abrir, feche e abra de novo." : "Este navegador não conseguiu abrir o sistema. Atualize o navegador ou abra em outro, e se não resolver chame a coordenação pelo WhatsApp.";
        } catch (e) {}
    }, 25e3);
    const q = new URLSearchParams(location.search);
    if (!q.has("simulacao")) return;
    const pedido = q.get("simulacao") || "";
    const valida = x => {
        const d = new Date(x + "T12:00:00Z");
        return !isNaN(d) && d.toISOString().slice(0, 10) === x;
    };
    const dia = /^\d{4}-\d{2}-\d{2}$/.test(pedido) && valida(pedido) && pedido >= "2026-08-01" && pedido <= "2027-07-31" ? pedido : "2027-01-31";
    SQC.SIMULACAO = {
        dia: dia
    };
    SQC.CONFIG = Object.assign({}, SQC.CONFIG || {}, {
        supabaseUrl: "",
        supabaseAnonKey: "",
        semServiceWorker: true
    });
    const RD = Date, meiaNoite = new RD;
    meiaNoite.setHours(0, 0, 0, 0);
    const desloc = new RD(dia + "T00:00:00").getTime() - meiaNoite.getTime();
    class DataSimulada extends RD {
        constructor(...a) {
            if (a.length) super(...a); else super(RD.now() + desloc);
        }
        static now() {
            return RD.now() + desloc;
        }
    }
    G.Date = DataSimulada;
    const br = s => s.split("-").reverse().join("/");
    const faixa = () => {
        if (document.getElementById("sim-faixa")) return;
        const d = document.createElement("div");
        d.id = "sim-faixa";
        d.setAttribute("role", "note");
        const ir = x => `?simulacao=${x}`;
        const item = (x, rot) => x === dia ? `<span class="sim-at" aria-current="date">${rot}</span>` : `<a href="${ir(x)}">${rot}</a>`;
        d.innerHTML = `<b>Simulação com dados fictícios</b><span>Data simulada: ${br(dia)}. Nada aqui vai para o banco do projeto.</span>` + `<span class="sim-ir">Ver em: ${item("2026-10-31", "out/2026")} · ${item("2027-01-31", "jan/2027")} · ${item("2027-04-30", "abr/2027")} · ${item("2027-07-30", "fim do projeto")} · <a href="${location.pathname}">sair da simulação</a></span>`;
        document.body.prepend(d);
        const ajusta = () => document.documentElement.style.setProperty("--sim-h", getComputedStyle(d).position === "sticky" ? d.offsetHeight + "px" : "0px");
        ajusta();
        try {
            new ResizeObserver(ajusta).observe(d);
        } catch (e) {}
        addEventListener("resize", ajusta);
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", faixa); else faixa();
    SQC.SIMULACAO.DataReal = RD;
})();
