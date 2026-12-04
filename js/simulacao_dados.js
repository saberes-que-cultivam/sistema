/* Saberes que Cultivam — gerador da SIMULAÇÃO (dados FICTÍCIOS). Baixado só quando a simulação abre (o iniciar() o carrega antes do
   js/api-demo.js). O relógio, a configuração e a faixa ficam no js/simulacao.js, que roda antes de tudo. */
(function () {
  const SQC = window.SQC || {};
  if (!SQC.SIMULACAO) return;
  const dia = SQC.SIMULACAO.dia,
    RD = SQC.SIMULACAO.DataReal || Date;
  /* 2ª parcela do TED: na simulação, chega na data prevista (só nesta página; js/dados.js não muda). Chamado a cada carga. */
  SQC.simularPlano = function () {
    SQC.dados.PARCELAS.forEach(p => {
      if (!p.recebida && p.previsao && p.previsao + '-20' <= dia) {
        p.recebida = true;
        p.data = p.previsao + '-20';
        p.doc = '(simulação)';
      }
    });
  };

  /* ---------------- gerador ---------------- */
  SQC.simular = function (base) {
    const R = SQC.regras,
      D = SQC.dados;
    let s = 20261014;
    const sorte = () => {
      s |= 0;
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const entre = (a, b) => a + Math.floor(sorte() * (b - a + 1)),
      um = l => l[Math.floor(sorte() * l.length)];
    const pd = x => new RD(x + 'T12:00:00'),
      iso = x => R.iso(x),
      mais = (x, n) => {
        const d = pd(x);
        d.setDate(d.getDate() + n);
        return iso(d);
      };
    const HOJE = dia,
      ja = x => x && x <= HOJE;
    let n = 0;
    const id = p => `${p}-sim-${++n}`;
    const db = base;

    /* equipe (fictícia) */
    const mb = (funcao, nome, vinculo, inicio, extra) =>
      Object.assign(
        {
          id: id('m'),
          funcao,
          nome,
          vinculo,
          email: `${nome.split(' ')[0].toLowerCase()}@exemplo.br`,
          telefone: '(00) 00000-0000',
          municipio: 'Apodi/RN',
          inicio,
          lgpd: true,
          arlo: 'Não',
          outra_bolsa: 'Não'
        },
        extra || {}
      );
    db.membros = db.membros
      .filter(m => m.funcao === 'coordenacao')
      .concat([
        mb('auxiliar', 'Lívia Auxiliar (fictícia)', 'IFRN Campus Apodi', '2026-10-01'),
        mb('discente', 'Caio Discente (fictício)', 'Tecnologia em Agroecologia', '2026-12-01'),
        mb('discente', 'Bruna Discente (fictícia)', 'Tecnologia em Agroecologia', '2026-12-01'),
        mb('discente', 'Davi Discente (fictício)', 'Tecnologia em Agroecologia', '2026-12-01', {
          fim: '2027-04-30',
          motivo: 'Concluiu o curso'
        }),
        mb('discente', 'Elisa Discente (fictícia)', 'Tecnologia em Agroecologia', '2027-05-01'),
        mb('formador', 'Rita Formadora (fictícia)', 'Associação parceira', '2026-11-01'),
        mb('formador', 'Paulo Formador (fictício)', 'Técnico de ATER', '2026-11-01')
      ])
      .filter(m => ja(m.inicio));
    db.membros.forEach(m => {
      if (m.fim && !ja(m.fim)) {
        delete m.fim;
        delete m.motivo;
      }
    });
    // CPF fictício (começa com 0000000, confere no dígito e não é de ninguém) e e-mail sem acento: o cadastro exige os dois
    const cpfFicticio = k => {
      const d = ('0000000' + String(k).padStart(2, '0')).split('').map(Number);
      [10, 11].forEach(p => {
        const r = (d.reduce((t, x, i) => t + x * (p - i), 0) * 10) % 11;
        d.push(r === 10 ? 0 : r);
      });
      return d.join('');
    };
    /* 30/10/2026 (homologação F5-08): o primeiro auxiliar, bolsista e formador(a) usam o e-mail do acesso de demonstração, para Meus dados (foto) ficar ligado ao cadastro */
    ['auxiliar', 'discente', 'formador'].forEach((f, k) => {
      const m = db.membros.find(x => x.funcao === f && !x.fim);
      if (m) m.email = ['auxiliar', 'equipe', 'formador'][k] + '@exemplo.br';
    });
    db.membros.forEach((m, i) => {
      m.cpf = m.cpf || cpfFicticio(i + 1);
      m.email = String(m.email || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
    });

    /* unidades de produção: implantação passo a passo, com as datas de cada passo */
    const passos = {
      u1: ['2026-08-20', '2026-09-10', '2026-10-15', '2026-11-05', '2026-11-20', '2026-12-18', '2027-01-12', '2027-01-26'],
      u2: ['2026-08-25', '2026-09-18', '2026-10-28', '2026-11-12', '2026-11-27', '2027-01-08', '2027-02-05', '2027-02-19'],
      u3: ['2026-07-20', '2026-07-22', '2026-07-24', '2026-07-27', '2026-07-29', '2026-07-31', '2026-08-03', '2026-08-05']
    }; // a de apoio (campus), pronta logo no começo
    const parceiro = {
      u1: 'Associação de agricultores do Potengi (fictícia)',
      u2: 'Cooperativa do Maciço (fictícia)',
      u3: 'Setor de produção do campus (fictício)'
    };
    db.unidades.forEach(u => {
      const p = passos[u.id];
      if (!p) return;
      D.CHECK.forEach((c, i) => {
        u[c[0]] = ja(p[i]);
      });
      if (u.funcionando) u.funcionando_em = p[7];
      if (u.parceiro_ok) u.parceiro = parceiro[u.id];
      if (u.local_ok) u.modelo = 'Microrganismos isolados';
      u.responsavel = 'Técnico responsável (fictício)';
    });
    const comeca = { u3: '2026-08-05', u1: passos.u1[7], u2: passos.u2[7] };

    /* itens das unidades (compra pela FUNCERN) */
    db.itens = [];
    [
      ['u1', passos.u1],
      ['u2', passos.u2]
    ].forEach(([u, p]) => {
      [
        ['Biorreator de 500 L com agitador', 18000, 'servicos_pj'],
        ['Estrutura coberta e bancadas', 26000, 'servicos_pj'],
        ['Caixas d’água e tubulação', 9000, 'servicos_pj'],
        ['Bomba e instalação elétrica', 7500, 'servicos_pj'],
        ['Balança e medidores', 4500, 'servicos_pj'],
        ['Material de laboratório', 5000, 'equipamentos']
      ].forEach(([descricao, valor, rubrica]) => {
        if (!ja(p[3])) return;
        const status = ja(p[5]) ? 'Entregue' : ja(p[4]) ? 'Em compras na FUNCERN' : 'Orçamento enviado';
        db.itens.push({
          id: id('i'),
          unidade: u,
          descricao,
          valor,
          rubrica,
          status,
          data: status === 'Entregue' ? p[5] : p[4] > HOJE ? p[3] : p[4]
        });
      });
    });

    /* lotes: a base do campus produz desde agosto; os polos, depois de entrar em funcionamento */
    const tiposDe = {
      u3: ['Húmus de minhoca', 'Composto orgânico', 'Biofertilizante líquido'],
      u1: ['Microrganismo isolado', 'Microrganismos eficientes (EM)', 'Bokashi'],
      u2: ['Microrganismo isolado', 'Microrganismos eficientes (EM)', 'Bokashi']
    };
    const seq = {};
    db.lotes = [];
    Object.keys(comeca).forEach(u => {
      const un = db.unidades.find(x => x.id === u);
      if (!un) return;
      for (let ini = comeca[u], k = 0; ja(ini); ini = mais(ini, entre(14, 22)), k++) {
        const tipo = tiposDe[u][k % 3],
          [pre, dias, med] = D.TIPOS[tipo],
          pronto = mais(ini, dias);
        const cod = `${un.sigla}-${pre}`;
        seq[cod] = (seq[cod] || 0) + 1;
        db.lotes.push({
          id: id('l'),
          codigo: `${cod}-${String(seq[cod]).padStart(3, '0')}`,
          unidade: u,
          tipo,
          inicio: ini,
          dias,
          qtd: med === 'L' ? entre(200, 400) : entre(250, 600),
          med,
          insumos: {
            'Húmus de minhoca': 'Esterco bovino curtido, restos de capina',
            'Composto orgânico': 'Palhada, esterco e poda triturada',
            'Biofertilizante líquido': 'Esterco fresco, melaço, cinzas, água sem cloro',
            'Microrganismo isolado': 'Cepa local isolada da mata, meio de cultura',
            'Microrganismos eficientes (EM)': 'Arroz cozido, melaço, serrapilheira',
            Bokashi: 'Farelos, carvão, EM ativado'
          }[tipo],
          responsavel: 'Equipe do polo (fictícia)',
          status: ja(pronto) ? 'Pronto' : mais(ini, 3) <= HOJE ? 'Maturando' : 'Em preparo',
          pronto_em: ja(pronto) ? pronto : null,
          obs: ''
        }); // 47: dia em que ficou pronto
      }
    });

    /* unidades produtivas acompanhadas (32 cadastros fictícios: 30 da meta e 2 que entraram no fim) */
    const mulheres = [
      'Maria',
      'Francisca',
      'Antônia',
      'Raimunda',
      'Josefa',
      'Luzia',
      'Terezinha',
      'Rita',
      'Cícera',
      'Joana',
      'Socorro',
      'Fátima',
      'Aparecida',
      'Edileuza',
      'Damiana',
      'Lúcia'
    ];
    const homens = [
      'José',
      'João',
      'Antônio',
      'Francisco',
      'Raimundo',
      'Pedro',
      'Sebastião',
      'Manoel',
      'Luiz',
      'Paulo',
      'Cícero',
      'Expedito',
      'Valdir',
      'Geraldo',
      'Damião',
      'Severino'
    ];
    const sobren = [
      'Silva',
      'Souza',
      'Oliveira',
      'Lima',
      'Pereira',
      'Costa',
      'Ferreira',
      'Almeida',
      'Nascimento',
      'Carvalho',
      'Araújo',
      'Ribeiro',
      'Gomes',
      'Barbosa',
      'Rocha',
      'Dantas'
    ];
    const RN = [
      'São Paulo do Potengi',
      'Barcelona',
      'Ruy Barbosa',
      'São Pedro',
      'Lagoa de Velhos',
      'Riachuelo',
      'Santa Maria',
      'Senador Elói de Souza'
    ];
    const CE = ['Mulungu', 'Baturité', 'Guaramiranga', 'Pacoti', 'Aratuba', 'Capistrano', 'Redenção', 'Palmácia'];
    /* 330 (decisão da coordenação): o Sertão do Apodi também tem unidades produtivas acompanhadas, atendidas pelo polo de apoio do campus */
    const AP = ['Apodi', 'Caraúbas', 'Felipe Guerra', 'Umarizal', 'Itaú', 'Severiano Melo', 'Upanema', 'Governador Dix-Sept Rosado'];
    const lugares = [
      'Assentamento Esperança',
      'Sítio Lagoa Seca',
      'Comunidade Serrote',
      'Sítio Riacho Fundo',
      'Vila Boa Vista',
      'Sítio Pau-Ferro',
      'Comunidade Quilombola Serra Verde',
      'Sítio Olho d’Água'
    ];
    /* 03/11/2026: a cultura da entrega é da lista D.CULTURAS (a da unidade produtiva continua texto) */
    const CULT_ENT = {
      Hortaliças: 'Hortaliças',
      'Milho e feijão': 'Milho e feijão',
      'Banana e macaxeira': 'Várias culturas',
      'Café sombreado': 'Café',
      Frutíferas: 'Frutíferas',
      'Hortaliças e ervas': 'Várias culturas',
      'Feijão-verde e jerimum': 'Várias culturas',
      Mandioca: 'Mandioca ou macaxeira'
    };
    const culturas = [
      'Hortaliças',
      'Milho e feijão',
      'Banana e macaxeira',
      'Café sombreado',
      'Frutíferas',
      'Hortaliças e ervas',
      'Feijão-verde e jerimum',
      'Mandioca'
    ];
    db.agricultores = [];
    const usados = new Set(),
      previstas = [];
    for (let i = 0; i < 32; i++) {
      const ap = i < 30 && i % 5 === 4 /* seis das 30 da meta ficam no Sertão do Apodi */,
        ce = !ap && i % 2 === 1,
        mulher = i % 3 !== 2;
      let nome;
      do {
        nome = `${um(mulher ? mulheres : homens)} ${um(sobren)} ${um(sobren)}`;
      } while (usados.has(nome));
      usados.add(nome);
      if (i < 30)
        previstas.push({ i, nome, mulher, ce, ap }); /* 330: as 30 da meta respondem ao diagnóstico antes de virar unidade produtiva */
      const diag = i < 30 ? mais('2026-09-15', Math.floor(i * 6.2) + entre(0, 4)) : mais('2027-06-01', i);
      if (!ja(diag)) continue;
      const kitdata = i < 30 ? mais('2026-12-05', Math.floor(i * 5.4) + entre(0, 3)) : '';
      const kit = !!kitdata && ja(kitdata),
        g0 = entre(9, 45) * 10;
      db.agricultores.push({
        id: id('a'),
        nome: `${nome} (${mulher ? 'fictícia' : 'fictício'})`,
        comunidade: um(lugares),
        municipio: um(ap ? AP : ce ? CE : RN),
        uf: ce ? 'CE' : 'RN',
        territorio: ap ? 'Sertão do Apodi/RN' : ce ? 'Maciço de Baturité/CE' : 'Potengi/RN',
        unidade: ap ? 'u3' : ce ? 'u2' : 'u1',
        culturas: um(culturas),
        area: entre(3, 30) / 10,
        diag,
        quimico: um(['Sim', 'Parcial', 'Parcial', 'Não']),
        gasto0: g0,
        kit,
        kitdata: kit ? kitdata : '',
        _mulher: mulher
      });
    }

    /* entregas de bioinsumo, respeitando lote pronto, data e saldo; depois de cada entrega, uma visita */
    const saldo = new Map(db.lotes.map(l => [l.id, l.qtd])),
      pedidos = [];
    db.agricultores.forEach(a => {
      let d = mais(a.diag, entre(12, 25));
      for (let k = 0; k < 5 && ja(d) && d <= '2027-07-20'; k++, d = mais(d, entre(30, 48))) pedidos.push({ a, d, k });
    });
    pedidos.sort((x, y) => (x.d < y.d ? -1 : 1));
    db.distribuicoes = [];
    db.visitas = [];
    const ultimaVisita = new Map();
    pedidos.forEach(({ a, d }) => {
      const qtd = entre(3, 8) * 5,
        pronto = l => mais(l.inicio, l.dias) <= d && l.status === 'Pronto' && saldo.get(l.id) >= qtd;
      const l = db.lotes.find(x => x.unidade === a.unidade && pronto(x)) || db.lotes.find(x => x.unidade === 'u3' && pronto(x));
      if (!l) return;
      saldo.set(l.id, saldo.get(l.id) - qtd);
      db.distribuicoes.push({
        id: id('d'),
        data: d,
        lote: l.id,
        agricultor: a.id,
        qtd,
        cultura: CULT_ENT[a.culturas] || 'Outra',
        area: Math.min(a.area, entre(1, 5) / 10),
        forma: um(['No solo', 'No solo', 'Foliar', 'Na cova ou sulco'])
      });
      const v = mais(d, entre(10, 24));
      if (!ja(v)) return;
      const k = (ultimaVisita.get(a.id) || 0) + 1;
      ultimaVisita.set(a.id, k);
      const gasto = Math.round(a.gasto0 * Math.max(0.35, 1 - 0.12 * k - sorte() * 0.1));
      db.visitas.push({
        id: id('v'),
        data: v,
        agricultor: a.id,
        tecnico: um(['Caio (fictício)', 'Bruna (fictícia)', 'Técnico do polo (fictício)']),
        usou: sorte() < 0.78 ? 'Sim' : sorte() < 0.7 ? 'Parcial' : 'Não',
        vigor: String(Math.min(5, 2 + Math.floor(k / 2) + entre(0, 1))),
        gasto,
        obs: um([
          'Plantas com melhor coloração depois da aplicação.',
          'Solo mais solto e úmido nos canteiros.',
          'Agricultora pediu mais biofertilizante para a próxima safra.',
          'Menos ataque de pulgão observado.',
          'Aplicação feita junto com a família; usou a dose orientada.'
        ]),
        problemas: sorte() < 0.2 ? um(['Falta de água para diluir.', 'Dúvida sobre a dose foliar.', 'Chuva logo depois da aplicação.']) : ''
      });
    });
    // o lote que esvaziou fica com saldo zero, igual à vida real
    db.agricultores.forEach(a => {
      delete a._mulher;
    });

    /* atividades: capacitações, dias de campo, reuniões e articulações */
    const ev = (tipo, data, tema, lugar, municipio, part, mulheres) => ({
      id: id('e'),
      tipo,
      data,
      tema,
      lugar,
      municipio,
      part,
      mulheres,
      link: '',
      obs: ''
    });
    const novos = [
      ev(
        'Capacitação',
        '2026-11-21',
        'Bioinsumos: o que são, segurança e boas práticas',
        'Sede da associação parceira',
        'São Paulo do Potengi/RN',
        26,
        17
      ),
      ev('Capacitação', '2026-12-12', 'Produção de biofertilizante e bokashi', 'Polo Mulungu', 'Mulungu/CE', 24, 15),
      ev(
        'Capacitação',
        '2027-02-20',
        'Microrganismos isolados: coleta, multiplicação e armazenamento',
        'Polo São Paulo do Potengi',
        'São Paulo do Potengi/RN',
        22,
        13
      ),
      ev(
        'Capacitação',
        '2027-03-20',
        'Aplicação no campo: doses, épocas e equipamentos de proteção',
        'Escola municipal',
        'Baturité/CE',
        28,
        19
      ),
      ev('Capacitação', '2027-04-17', 'Registro da produção e avaliação dos resultados', 'IFRN Campus Apodi', 'Apodi/RN', 20, 12),
      ev('Dia de campo', '2027-03-27', 'Hortaliças com bioinsumos: antes e depois', 'Sítio Lagoa Seca', 'Barcelona/RN', 34, 21),
      ev('Dia de campo', '2027-05-15', 'Café sombreado e bokashi', 'Comunidade Serrote', 'Guaramiranga/CE', 31, 18),
      ev(
        'Dia de campo',
        '2027-06-12',
        'Validação participativa dos resultados (RN)',
        'Polo São Paulo do Potengi',
        'São Paulo do Potengi/RN',
        38,
        24
      ),
      ev('Dia de campo', '2027-07-10', 'Validação participativa dos resultados (CE)', 'Polo Mulungu', 'Mulungu/CE', 36, 22),
      ev(
        'Articulação',
        '2026-10-20',
        'Reunião com a prefeitura sobre o terreno do polo',
        'Secretaria de Agricultura',
        'São Paulo do Potengi/RN',
        6,
        2
      ),
      ev('Articulação', '2027-05-28', 'Apresentação dos resultados parciais ao órgão SEAB/MDA', 'Google Meet', '', 9, 4),
      ev(
        'Participação em evento',
        '2026-11-18',
        'Seminário regional de agroecologia (exemplo)',
        'Centro de convenções',
        'Fortaleza/CE',
        3,
        2
      )
    ];
    for (let d = '2026-10-06'; d <= '2027-07-31'; d = mais(d, 28))
      novos.push(ev('Reunião', d, 'Reunião mensal da equipe', 'IFRN Campus Apodi', 'Apodi/RN', entre(5, 8), entre(2, 5)));
    // o que já passou entra; o que vem no próximo mês aparece como agendado
    const ate = mais(HOJE, 30);
    db.eventos = db.eventos
      .filter(e => e.data <= HOJE)
      .concat(novos.filter(e => e.data <= ate).map(e => (e.data > HOJE ? Object.assign(e, { part: '', mulheres: '' }) : e)));
    // participação em evento já feita e sem número: quem da equipe foi (a lista de presença não se aplica)
    db.eventos.forEach(e => {
      if (e.tipo === 'Participação em evento' && e.data <= HOJE && !e.part) {
        e.part = 2;
        e.mulheres = 1;
      }
    });
    /* 29/10/2026: cada atividade com quem registrou (como no banco): capacitação e dia de campo pelo formador(a), o resto pela coordenação */
    db.eventos.forEach(e => {
      if (!e.criado_por) e.criado_por = ['Capacitação', 'Dia de campo'].includes(e.tipo) ? 'p-form' : 'p-coord';
    });
    db.eventos.sort((x, y) => (x.data < y.data ? -1 : 1));

    /* listas de presença das capacitações e dias de campo já feitos (nomes das unidades produtivas e de outras pessoas, todos fictícios) */
    db.presencas = [];
    db.fotos = [];
    db.eventos
      .filter(e => ['Capacitação', 'Dia de campo'].includes(e.tipo) && e.data <= HOJE)
      .forEach(e => {
        const uf = (e.municipio || '').split('/')[1],
          daqui = db.agricultores.filter(a => a.uf === uf && a.diag <= e.data);
        const lista = [],
          nomes = new Set();
        daqui.slice(0, Math.min(daqui.length, e.part - 4)).forEach(a => {
          nomes.add(a.nome);
          lista.push({ nome: a.nome, comunidade: a.comunidade, municipio: `${a.municipio}/${a.uf}`, agricultor: a.id });
        });
        while (lista.length < e.part) {
          const m = sorte() < 0.62,
            nome = `${um(m ? mulheres : homens)} ${um(sobren)} (${m ? 'fictícia' : 'fictício'})`;
          if (nomes.has(nome)) continue;
          nomes.add(nome);
          lista.push({ nome, comunidade: um(lugares), municipio: e.municipio, mulher: m });
        }
        lista.forEach(x => {
          const a = x.agricultor && db.agricultores.find(y => y.id === x.agricultor);
          db.presencas.push({
            id: id('pr'),
            evento: e.id,
            nome: x.nome,
            comunidade: x.comunidade,
            municipio: x.municipio,
            mulher: x.mulher != null ? x.mulher : !!(a && mulheres.includes(a.nome.split(' ')[0])),
            agricultor: x.agricultor || null
          });
        });
        e.mulheres = db.presencas.filter(p => p.evento === e.id && p.mulher).length;
      });

    /* entregas do plano (relatórios, materiais e comunicação) */
    const en = (etapa, data, titulo) => ({ id: id('g'), etapa, data, titulo, link: 'https://exemplo.br/documento-ficticio', obs: '' });
    const ents = [
      en('3.1', '2027-01-29', 'Cartilha “Bioinsumos na agricultura familiar” (fictícia)'),
      en('1.1', '2027-03-31', 'Relatório técnico do diagnóstico territorial e produtivo'),
      en('5.2', '2027-07-23', 'Relatório de avaliação e validação participativa'),
      en('6.2', '2027-07-28', 'Relatório final de execução do TED'),
      ...[
        '2026-10-30',
        '2026-11-28',
        '2026-12-20',
        '2027-01-30',
        '2027-02-27',
        '2027-03-28',
        '2027-04-24',
        '2027-05-29',
        '2027-06-26',
        '2027-07-24'
      ].map((d, i) =>
        en(
          '6.1',
          d,
          [
            'Vídeo curto da implantação do polo',
            'Matéria no site do IFRN',
            'Série de cards para redes sociais',
            'Podcast com agricultoras',
            'Folder dos polos',
            'Vídeo da capacitação',
            'Boletim da Rede BioAF',
            'Exposição em feira regional',
            'Vídeo do dia de campo',
            'Catálogo de bioinsumos'
          ][i] + ' (fictício)'
        )
      )
    ];
    db.entregas = db.entregas.filter(g => g.data <= HOJE).concat(ents.filter(g => ja(g.data)));

    /* despesas: o desembolso do plano, mês a mês; pago o que já passou, em compras o do mês passado, solicitado o do mês */
    const resta = Object.fromEntries(D.ETAPAS.map(e => [e.id, e.q * e.v]));
    const ETAPA = {
      i01: ['6.2', '1.1', '5.2'],
      i02: ['6.2', '1.1'],
      i03: ['4.1', '1.1'],
      i04: ['4.1', '1.1', '3.2'],
      i05: ['5.1'],
      i06: ['3.2', '1.1', '4.1'],
      i07: ['4.1', '1.1', '3.2'],
      i08: ['6.1', '3.1'],
      i09: ['3.1', '6.1', '5.2'],
      i10: ['2.1'],
      i11: ['4.1', '1.1'],
      i12: ['3.3'],
      i13: ['4.1', '2.1'],
      i14: ['2.1'],
      i15: ['6.3'],
      i16: ['3.2', '4.1']
    };
    const favorecido = {
      servicos_pj: 'Empresa fornecedora (fictícia)',
      consumo: 'Comércio local (fictício)',
      equipamentos: 'Loja de equipamentos (fictícia)',
      passagens: 'Locadora / companhia (fictícia)',
      doa: 'FUNCERN'
    };
    db.despesas = [];
    let nf = 0;
    const meses = D.DESEMBOLSO.itens[0].m.length,
      [a0, m0] = D.DESEMBOLSO.inicio.split('-').map(Number);
    for (let k = 0; k < meses; k++) {
      const ym = `${a0 + Math.floor((m0 - 1 + k) / 12)}-${String(((m0 - 1 + k) % 12) + 1).padStart(2, '0')}`,
        data = `${ym}-${String(entre(8, 24)).padStart(2, '0')}`;
      if (!ja(data)) continue;
      const fimMes = iso(R.fimMes(ym)),
        status = fimMes < mais(HOJE, -20) || HOJE >= D.VIGENCIA.fim ? 'Pago' : fimMes < HOJE ? 'Em compras na FUNCERN' : 'Solicitado';
      D.DESEMBOLSO.itens.forEach(it => {
        const v0 = it.m[k];
        if (!(v0 > 0)) return;
        // bolsa: uma solicitação por bolsista ativo no mês, no nome da pessoa (é assim que a aba Equipe liga a bolsa a quem recebe)
        const fn = { i01: 'coordenacao', i02: 'auxiliar', i03: 'discente', i16: 'formador' }[it.id];
        const quem = fn ? db.membros.filter(m => m.funcao === fn && m.inicio <= data && (!m.fim || m.fim >= data)) : [];
        const partes = quem.length
          ? quem.map((m, i) => [
              m.nome,
              i < quem.length - 1
                ? Math.round((v0 / quem.length) * 100) / 100
                : Math.round((v0 - (Math.round((v0 / quem.length) * 100) / 100) * (quem.length - 1)) * 100) / 100
            ])
          : [[null, v0]];
        partes.forEach(([pessoa, v]) => {
          // cada despesa vai para uma etapa que ainda tem saldo no plano (se não couber inteira, divide em duas): nenhuma meta passa do previsto
          for (let falta = v; falta > 0.004;) {
            const etapa =
              ETAPA[it.id].find(e => resta[e] >= falta) ||
              ETAPA[it.id].find(e => resta[e] > 0.004) ||
              Object.keys(resta).find(e => resta[e] > 0.004) ||
              ETAPA[it.id][0];
            const parte = Math.round(Math.min(falta, Math.max(resta[etapa], 0) || falta) * 100) / 100;
            resta[etapa] -= parte;
            falta = Math.round((falta - parte) * 100) / 100;
            db.despesas.push({
              id: id('x'),
              data,
              etapa,
              rubrica: it.rubrica,
              item: it.id,
              descricao: `${it.nome} — ${ym.split('-').reverse().join('/')}`,
              favorecido:
                pessoa ||
                (/bolsa/.test(it.rubrica)
                  ? 'Bolsistas do projeto'
                  : it.rubrica === 'diarias' || it.rubrica === 'ajuda_custo'
                    ? 'Equipe do projeto'
                    : favorecido[it.rubrica] || 'Fornecedor (fictício)'),
              doc: status === 'Pago' ? `NF ${String(++nf).padStart(4, '0')} (fictícia)` : '',
              valor: parte,
              status
            });
          }
        });
      });
    }

    /* 23/10/2026 (pedido da coordenação): o sistema "no limite do preenchimento": todo campo que faz sentido preenchido,
       documentos anexados (atividades, biofábricas, entregas), fotos, localização das visitas e cadastro completo da equipe.
       Tudo fictício; as fotos e os PDFs são desenhados na hora pela demonstração (api-demo), só com o aviso de que são fictícios. */
    const uid = () => 'ffffffff-0000-4000-8000-' + String(++n).padStart(12, '0');
    const perto = (la, lo) => ({
      lat: +(la + (sorte() - 0.5) * 0.12).toFixed(6),
      lng: +(lo + (sorte() - 0.5) * 0.12).toFixed(6),
      precisao: entre(4, 18)
    });
    const BASE = { RN: [-5.895, -35.763], CE: [-4.303, -38.995], u3: [-5.663, -37.799] };
    db.anexos = [];
    const anexa = (tabela, registro, nome, quando) =>
      db.anexos.push({
        id: id('ax'),
        tabela,
        registro,
        caminho: `${registro}/${uid()}.pdf`,
        nome,
        criado_em: `${quando}T15:00:00.000Z`,
        atualizado_em: `${quando}T15:00:00.000Z`
      });
    db.agricultores.forEach((a, i) => {
      if (i % 3 === 2) return; /* uma em cada três fica sem ponto, como acontece em campo */
      const b = BASE[a.unidade] || BASE[a.uf] || BASE.RN;
      a.lat = +(b[0] + ((((i * 37) % 100) - 50) / 100) * 0.12).toFixed(6);
      a.lng = +(b[1] + ((((i * 53) % 100) - 50) / 100) * 0.12).toFixed(6);
      a.precisao = 5 + (i % 12);
    });
    db.unidades.forEach(u => {
      const b = BASE[u.id] || BASE[u.uf] || BASE.RN;
      Object.assign(u, perto(b[0], b[1]), { lat: +b[0].toFixed(6), lng: +b[1].toFixed(6), precisao: 6 });
      u.responsavel = u.responsavel || 'Técnico responsável (fictício)';
      u.parceiro = u.parceiro || 'IFRN Campus Apodi (apoio)';
      u.obs = u.obs || 'Área cercada, com ponto de água e energia. Acesso por estrada de terra em boas condições (fictício).';
      const d0 = (passos[u.id] || [])[0] || '2026-08-05';
      if (ja(d0)) {
        anexa('unidades', u.id, `Croqui_da_${u.sigla || 'unidade'}.pdf`, d0);
        anexa('unidades', u.id, `Termo_de_cessao_da_area_${u.sigla || ''}.pdf`, mais(d0, 10));
      }
      for (let k = 0; k < 3; k++) {
        const q = mais(d0, 20 * k + 5);
        if (ja(q))
          db.fotos.push({
            id: id('f'),
            tabela: 'unidades',
            registro: u.id,
            caminho: `unidades/${u.id}/${uid()}.jpg`,
            tirada_em: `${q}T10:00:00.000Z`,
            legenda: ['Área antes da obra', 'Estrutura montada', 'Equipe na unidade'][k] + ' (fictícia)'
          });
      }
    });
    // 44: termo de uso de dados e imagem assinado na visita do diagnóstico, fotografado e anexado; 1 em cada 7 não autoriza foto (sem sorteio, para não mudar o resto da simulação)
    db.agricultores.forEach((a, i) => {
      a.termo_em = a.diag;
      a.imagem = i % 7 === 3 ? 'Não' : 'Sim';
      anexa('agricultores', a.id, `Termo_assinado_${String(a.nome).split(' ')[0]}.pdf`, a.diag);
    });
    db.lotes.forEach(l => {
      l.obs =
        l.status === 'Pronto'
          ? um([
              'Cheiro agradável de terra, sem mau odor; temperatura estável.',
              'pH 6,8; coloração escura e uniforme.',
              'Aspecto granulado, sem fungos estranhos; pronto para uso.'
            ])
          : l.status === 'Maturando'
            ? 'Temperatura em queda; revirado na última conferência.'
            : 'Montagem da pilha conferida; umidade adequada.';
    });
    db.visitas.forEach(v => {
      const a = db.agricultores.find(x => x.id === v.agricultor) || {},
        b = (a.unidade === 'u3' && BASE.u3) || BASE[a.uf] || BASE.RN;
      Object.assign(v, perto(b[0], b[1]));
      v.problemas = v.problemas || 'Nenhum problema relatado.';
    });
    db.visitas
      .filter((v, i) => i % 4 === 0)
      .forEach(v =>
        db.fotos.push({
          id: id('f'),
          tabela: 'visitas',
          registro: v.id,
          caminho: `visitas/${v.id}/${uid()}.jpg`,
          tirada_em: `${v.data}T09:30:00.000Z`,
          legenda: 'Canteiro depois da aplicação (fictícia)'
        })
      );
    db.eventos.forEach(e => {
      if (!e.municipio) e.municipio = 'Apodi/RN';
      e.link = e.link || 'https://exemplo.br/pasta-da-atividade';
      if (e.data <= HOJE) {
        e.obs = e.obs || 'Atividade realizada conforme o planejado; lanche oferecido pela associação parceira (fictício).';
        e.resumo =
          e.resumo ||
          {
            Reunião:
              'A equipe revisou o cronograma do mês, distribuiu as visitas de monitoramento e combinou a próxima capacitação. Encaminhamentos: compra de insumos para os lotes e envio das fotos para a comunicação.',
            Articulação:
              'Apresentado o andamento do projeto. Ficou acordado o apoio da prefeitura com transporte para os dias de campo e a cessão de espaço para a próxima atividade.',
            Capacitação:
              'Parte teórica sobre segurança e boas práticas e parte prática de preparo. As participantes levaram as receitas e combinaram aplicar nos quintais na mesma semana.',
            'Dia de campo':
              'Visita às parcelas com e sem bioinsumo. As famílias compararam vigor e custo e registraram as dúvidas para a próxima visita técnica.',
            'Participação em evento':
              'A equipe apresentou o projeto em roda de conversa e trouxe contatos de outras experiências de bioinsumos na região.'
          }[e.tipo] ||
          'Atividade realizada.';
        const nomes =
          e.tipo === 'Reunião' || e.tipo === 'Articulação'
            ? [`Ata_${String(e.data.slice(5, 7))}-${e.data.slice(0, 4)}.pdf`]
            : e.tipo === 'Participação em evento'
              ? ['Relatorio_de_participacao.pdf', 'Certificado.pdf']
              : ['Lista_de_presenca_assinada.pdf', 'Relatorio_da_atividade.pdf', 'Programacao.pdf'];
        nomes.forEach((nm, k) => anexa('eventos', e.id, nm, mais(e.data, k + 1)));
        if (['Capacitação', 'Dia de campo'].includes(e.tipo))
          for (let k = 0; k < 3; k++)
            db.fotos.push({
              id: id('f'),
              tabela: 'eventos',
              registro: e.id,
              caminho: `eventos/${e.id}/${uid()}.jpg`,
              tirada_em: `${e.data}T${10 + k}:00:00.000Z`,
              legenda: ['Abertura da atividade', 'Prática em grupo', 'Foto da turma'][k] + ' (fictícia)'
            });
      }
    });
    db.entregas.forEach(g => {
      g.link = g.link || 'https://exemplo.br/documento-ficticio';
      g.obs = g.obs || 'Entregue no prazo e enviado à coordenação (fictício).';
      if (!g.arquivo) {
        g.arquivo = `${g.id}/${uid()}.pdf`;
        g.arquivo_nome =
          String(g.titulo || 'documento')
            .replace(/[“”"(),]/g, '')
            .replace(/\s+/g, '_')
            .slice(0, 80) + '.pdf';
      }
    });
    // foto de perfil fictícia: figura desenhada (não é foto de ninguém), uma cor por pessoa
    const avatarFicticio = i => {
      const C = [
        ['#D9EADB', '#2E6B44'],
        ['#F3E3C3', '#8A5A12'],
        ['#DCE6F2', '#2F5A87'],
        ['#F2DCDC', '#8C3B3B'],
        ['#E6DDF2', '#5B3F8C'],
        ['#DDEFEF', '#26706F'],
        ['#EFE6D9', '#6B4F2E'],
        ['#E2EBD5', '#4F6B26']
      ][i % 8];
      return (
        'data:image/svg+xml;charset=utf-8,' +
        encodeURIComponent(
          `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="${C[0]}"/><circle cx="32" cy="25" r="11" fill="${C[1]}"/><path d="M12 60c2-12 10-19 20-19s18 7 20 19z" fill="${C[1]}"/></svg>`
        )
      );
    };
    const ESC = ['Superior completo', 'Pós-graduação', 'Médio completo', 'Superior incompleto'];
    db.membros.forEach((m, i) => {
      const doc = m.funcao === 'discente';
      Object.assign(m, {
        siape: doc ? '' : String(1000000 + i * 137).slice(0, 7),
        suap: doc ? '2026' + String(1010010000 + i).slice(0, 10) : '',
        organizacao: m.organizacao || (m.funcao === 'formador' ? m.vinculo : 'IFRN Campus Apodi'),
        agricultor: m.agricultor || (i % 3 === 0 ? 'Sim' : 'Não'),
        atua_af: m.atua_af || 'Sim',
        zona_rural: m.zona_rural || (i % 2 ? 'Sim' : 'Não'),
        celular_internet: m.celular_internet || 'Sim',
        experiencia: m.experiencia || (doc ? 'Estudo ou estágio na área' : 'Mais de 2 anos de trabalho'),
        arlo: 'Sim',
        nascimento: m.nascimento || `19${80 + i * 3}-0${1 + (i % 9)}-1${i % 9}`,
        pis: m.pis || '000' + String(10000000 + i).slice(0, 8),
        cep: m.cep || '59700000',
        numero: m.numero || String(10 + i * 7),
        logradouro: m.logradouro || 'Rua das Flores (fictícia)',
        complemento: m.complemento || 'Casa',
        bairro: m.bairro || 'Centro',
        uf: m.uf || 'RN',
        socio: !!(i % 2),
        escolaridade: m.escolaridade || (doc ? 'Superior incompleto' : ESC[i % ESC.length]),
        raca_cor: m.raca_cor || ['Parda', 'Preta', 'Branca', 'Parda', 'Indígena', 'Parda', 'Amarela', 'Parda'][i % 8],
        renda: m.renda || 1500 + i * 250,
        pessoas_casa: m.pessoas_casa || 2 + (i % 4),
        termo_em: m.termo_em || m.inicio,
        obs: m.obs || 'Cadastro conferido pela coordenação (fictício).',
        foto: m.foto || avatarFicticio(i)
      });
      if (doc) m.suap = m.suap.slice(0, 14).padEnd(14, '0');
    });
    db.pessoas.forEach(p => {
      p.orgao = p.orgao || (p.perfil === 'Acompanhamento' ? 'SEAB/MDA' : 'IFRN Campus Apodi');
      p.cargo =
        p.cargo ||
        {
          Coordenação: 'Coordenador do projeto',
          Equipe: 'Bolsista',
          Auxiliar: 'Auxiliar administrativo',
          Formador: 'Formador(a)',
          Acompanhamento: 'Acompanhamento do TED'
        }[p.perfil] ||
        '';
    });

    /* ---------- 330: diagnóstico territorial (respostas FICTÍCIAS) ----------
         A coordenação notou que a simulação não mostrava o diagnóstico: as 30 unidades produtivas apareciam prontas, sem a história de onde
         vieram. Agora: um link por território liberado em 20/08/2026; 55 famílias respondem até 12/09 (as 30 da meta, 12 no Potengi, 12 em
         Baturité e 6 no Sertão do Apodi, e outras 25, estas com sorteio à parte, para não mexer no resto da simulação); em 14/09 a
         coordenação seleciona as 30 e diz "não" às demais, menos às duas últimas de cada território, que ainda esperam leitura. A resposta
         selecionada fica ligada à unidade produtiva assim que ela é cadastrada. Fica fora do db: a api-demo lê de SQC.SIMULACAO.diagnostico. */
    {
      let sd = 20261127;
      const sorteD = () => {
          sd |= 0;
          sd = (sd + 0x6d2b79f5) | 0;
          let t = Math.imul(sd ^ (sd >>> 15), 1 | sd);
          t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
          return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        },
        umD = l => l[Math.floor(sorteD() * l.length)],
        entreD = (a, b) => a + Math.floor(sorteD() * (b - a + 1)),
        DG = D.DIAGNOSTICO,
        TER = ['Potengi/RN', 'Maciço de Baturité/CE', 'Sertão do Apodi/RN'],
        hora = (d, h) => `${d}T${String(h).padStart(2, '0')}:${String(entreD(0, 59)).padStart(2, '0')}:00.000Z`,
        /* uma resposta completa e válida: cada pergunta visível ganha uma opção da própria lista */
        responde = (nome, mulher, territorio, municipio) => {
          const r = { territorio, municipio };
          DG.CAMPOS.forEach(c => {
            if (c.id === 'territorio' || c.id === 'municipio' || !R.diagVisivel(c, r)) return;
            const ops = (c.ops || []).filter(o => o !== c.outro && o !== c.so);
            if (c.tipo === 'aceite') r[c.id] = true;
            else if (c.tipo === 'marca') r[c.id] = sorteD() < 0.75;
            else if (c.tipo === 'tel') r[c.id] = (territorio.endsWith('CE') ? '85' : '84') + '9' + String(90000000 + entreD(0, 9999999));
            else if (c.id === 'nome') r.nome = nome;
            else if (c.id === 'comunidade') r.comunidade = umD(lugares);
            else if (c.id === 'genero') r.genero = mulher ? 'Feminino' : 'Masculino';
            else if (c.id === 'modo') r.modo = c.ops[0];
            else if (c.id === 'interesse') r.interesse = umD(['3', '4', '4', '5', '5', '5']);
            else if (c.id === 'naroca') r.naroca = entreD(1, 5);
            else if (c.id === 'gasto') r.gasto = entreD(0, 60) * 10;
            else if (c.id === 'km') r.km = entreD(2, 55);
            else if (c.tipo === 'area') {
              r.area = entreD(3, 60) / 10;
              r.area_un = DG.UNIDADES_DE_AREA[0];
            } else if (c.tipo === 'um') r[c.id] = umD(ops);
            else if (c.tipo === 'varios') {
              const q = Math.min(ops.length, c.max || 3, entreD(1, 3)),
                v = [];
              while (v.length < q) {
                const o = umD(ops);
                if (!v.includes(o)) v.push(o);
              }
              r[c.id] = ops.filter(o => v.includes(o));
            } else if (c.tipo === 'number') r[c.id] = c.min || 0;
          });
          return R.diagLimpar(r);
        },
        links = TER.filter(() => ja('2026-08-20')).map((t, i) => ({
          id: `dl-sim-${i + 1}`,
          territorio: t,
          token: ('simulacao' + i).padEnd(64, '0'),
          status: ja('2026-09-13') ? 'fechado' : 'aberto',
          expira_em: '2026-10-04T12:00:00.000Z',
          teto: 300,
          respostas: 0,
          criado_em: '2026-08-20T12:00:00.000Z',
          criado_por_nome: 'Coordenação (demonstração)'
        })),
        respostas = [],
        entra = (k, nome, mulher, territorio, municipio, selecionada, agricultor, espera) => {
          const dia0 = mais('2026-08-21', entreD(0, 22));
          if (!ja(dia0)) return;
          const limpo = responde(nome, mulher, territorio, municipio),
            quando = hora(dia0, entreD(11, 22)),
            /* as últimas respostas de cada território ainda esperam leitura */
            decidiu = ja('2026-09-14') && (selecionada || !espera),
            R0 = Object.assign({}, limpo),
            lk = links.find(l => l.territorio === territorio);
          ['nome', 'telefone', 'comunidade', 'aceite', 'aviso_versao', 'territorio', 'municipio', 'municipio_outro'].forEach(
            x => delete R0[x]
          );
          lk.respostas++;
          respostas.push({
            id: `dg-sim-${k}`,
            link: lk.id,
            origem: 'link',
            territorio,
            municipio,
            nome: limpo.nome,
            telefone: limpo.telefone,
            comunidade: limpo.comunidade || null,
            respostas: R0,
            aceite_em: quando,
            situacao: decidiu ? (selecionada ? 'Selecionado' : 'Não selecionado') : 'Recebido',
            indicado_por_nome: null,
            indicado_em: null,
            motivo_indicacao: null,
            decidido_por_nome: decidiu ? 'Coordenação (demonstração)' : null,
            decidido_em: decidiu ? '2026-09-14T15:00:00.000Z' : null,
            motivo: decidiu
              ? selecionada
                ? 'Atende aos critérios do plano de trabalho e tem interesse em produzir bioinsumos.'
                : 'As 30 vagas do plano de trabalho foram preenchidas neste ciclo.'
              : null,
            agricultor: agricultor || null,
            anonimizado_em: null,
            criado_em: quando,
            atualizado_em: decidiu ? '2026-09-14T15:00:00.000Z' : quando
          });
        };
      if (links.length) {
        let k = 0;
        previstas.forEach(pv => {
          const a = db.agricultores.find(x => x.nome.startsWith(pv.nome + ' (')),
            t = pv.ap ? 'Sertão do Apodi/RN' : pv.ce ? 'Maciço de Baturité/CE' : 'Potengi/RN';
          entra(
            ++k,
            `${pv.nome} (${pv.mulher ? 'fictícia' : 'fictício'})`,
            pv.mulher,
            t,
            a ? `${a.municipio}/${a.uf}` : umD(DG.MUNICIPIOS_DE[t]),
            true,
            a && a.id
          );
        });
        const outros = new Set(previstas.map(pv => pv.nome));
        [
          ['Potengi/RN', 9],
          ['Maciço de Baturité/CE', 8],
          ['Sertão do Apodi/RN', 8]
        ].forEach(([t, q]) => {
          for (let j = 0; j < q; j++) {
            const mulher = sorteD() < 0.6;
            let nome;
            do {
              nome = `${umD(mulher ? mulheres : homens)} ${umD(sobren)} ${umD(sobren)}`;
            } while (outros.has(nome) || usados.has(nome));
            outros.add(nome);
            entra(++k, `${nome} (${mulher ? 'fictícia' : 'fictício'})`, mulher, t, umD(DG.MUNICIPIOS_DE[t]), false, null, j >= q - 2);
          }
        });
      }
      /* 331: mais aberturas do que respostas, como acontece de verdade com formulário longo */
      links.forEach(l => (l.aberturas = Math.round(l.respostas * (1.5 + sorteD() * 0.6))));
      SQC.SIMULACAO.diagnostico = { links, respostas };
    }

    /* carimbos: cada registro "criado" na própria data (o histórico e as listas ficam na ordem certa) */
    D.TABELAS.forEach(t =>
      (db[t] || []).forEach(r => {
        const d = r.data || r.inicio || r.diag || '2026-08-01';
        r.criado_em = r.criado_em || `${d}T12:00:00.000Z`;
        r.atualizado_em = r.atualizado_em || r.criado_em;
        delete r.ex;
      })
    );
    return db;
  };
})();
