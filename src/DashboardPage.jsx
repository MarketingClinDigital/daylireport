import { useState } from 'react';

const createInitialProjects = () =>
  Array.from({ length: 3 }, () => ({ projeto: '', andou: '', pct: '' }));

const getTodayISO = () => new Date().toISOString().slice(0, 10);

const createInitialState = (kpiConfig) => {
  const kpiValues = {};
  kpiConfig.forEach((field) => {
    kpiValues[field.id] = '';
  });

  return {
    meta: {
      data: getTodayISO(),
      responsavel: '',
      time: '',
    },
    highlights: '',
    kpiValues,
    kpiNotes: '',
    projRows: createInitialProjects(),
    bloqueios: '',
    apoio: '',
    decisoes: '',
    agenda: '',
    plano: '',
    notas: '',
  };
};

const csvEscape = (value) => {
  if (value == null) return '';
  const coerced = String(value).replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  return /[",\n;]/.test(coerced) ? `"${coerced.replace(/"/g, '""')}"` : coerced;
};

const downloadBlob = (filename, mime, content) => {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  setTimeout(() => {
    URL.revokeObjectURL(url);
    anchor.remove();
  }, 0);
};

const buildCsv = (data, options) => {
  const {
    kpiConfig,
    highlightsCsvLabel,
    kpiPrefix,
    kpiNotesCsvLabel,
  } = options;
  const lines = [];
  const push = (label, value) => lines.push(`${csvEscape(label)};${csvEscape(value)}`);

  push('Data', data.meta.data);
  push('Responsável', data.meta.responsavel);
  push('Área/Time', data.meta.time);

  lines.push('');
  push(highlightsCsvLabel, data.highlights);

  lines.push('');
  kpiConfig.forEach((field) => {
    const label = field.csvLabel || field.label;
    push(`${kpiPrefix} ${label}`, data.kpiValues[field.id]);
  });
  push(kpiNotesCsvLabel, data.kpiNotes);

  lines.push('');
  lines.push('3) Projetos;O que andou;% progresso');
  data.projRows.forEach((row) => {
    lines.push(
      `${csvEscape(row.projeto)};${csvEscape(row.andou)};${csvEscape(row.pct)}`
    );
  });

  lines.push('');
  push('4) Bloqueios / Riscos', data.bloqueios);
  push('Apoio da liderança', data.apoio);

  lines.push('');
  push('5) Decisões Tomadas', data.decisoes);

  lines.push('');
  push('6) Agenda + Interações', data.agenda);

  lines.push('');
  push('7) Plano do Dia Seguinte', data.plano);

  lines.push('');
  push('8) Notas / Observações', data.notas);

  return lines.join('\n');
};

const buildXls = (data, options) => {
  const {
    kpiConfig,
    highlightsCsvLabel,
    kpiNotesCsvLabel,
    kpiPrefix,
  } = options;
  const escHtml = (value = '') =>
    String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const row = (cells, header = false) =>
    `<tr>${cells
      .map((cell) => (header ? `<th>${escHtml(cell)}</th>` : `<td>${escHtml(cell)}</td>`))
      .join('')}</tr>`;

  return `
    <html>
      <head><meta charset="utf-8" /></head>
      <body>
        <table border="1">
          ${row(['Campo', 'Valor'], true)}
          ${row(['Data', data.meta.data])}
          ${row(['Responsável', data.meta.responsavel])}
          ${row(['Área/Time', data.meta.time])}
          ${row([highlightsCsvLabel, data.highlights])}
          ${kpiConfig
            .map((field) =>
              row(
                [`${kpiPrefix} ${field.csvLabel || field.label}`, data.kpiValues[field.id]]
              )
            )
            .join('')}
          ${row([kpiNotesCsvLabel, data.kpiNotes])}
        </table>
        <br/>
        <table border="1">
          ${row(['Projetos Prioritários', 'O que andou', '%'], true)}
          ${data.projRows
            .map((proj) => row([proj.projeto, proj.andou, proj.pct]))
            .join('')}
        </table>
        <br/>
        <table border="1">
          ${row(['4) Bloqueios / Riscos', data.bloqueios])}
          ${row(['Apoio da liderança', data.apoio])}
          ${row(['5) Decisões Tomadas', data.decisoes])}
          ${row(['6) Agenda + Interações', data.agenda])}
          ${row(['7) Plano do Dia Seguinte', data.plano])}
          ${row(['8) Notas / Observações', data.notas])}
        </table>
      </body>
    </html>
  `;
};

export default function DashboardPage({
  title,
  filePrefix,
  highlightsTitle,
  highlightsPlaceholder,
  highlightsFootnote,
  kpiSectionTitle,
  kpiSubtitle,
  kpiConfig,
  kpiNotesLabel,
  kpiNotesPlaceholder,
  highlightsCsvLabel,
  kpiPrefix,
  kpiNotesCsvLabel,
  footnoteText,
}) {
  const [data, setData] = useState(() => createInitialState(kpiConfig));

  const updateMeta = (key) => (event) =>
    setData((prev) => ({
      ...prev,
      meta: {
        ...prev.meta,
        [key]: event.target.value,
      },
    }));

  const updateField = (key) => (event) =>
    setData((prev) => ({
      ...prev,
      [key]: event.target.value,
    }));

  const updateProject = (index, key) => (event) => {
    const value = event.target.value;
    setData((prev) => {
      const projRows = prev.projRows.map((proj, idx) =>
        idx === index ? { ...proj, [key]: value } : proj
      );
      return { ...prev, projRows };
    });
  };

  const updateKpi = (id) => (event) => {
    const value = event.target.value;
    setData((prev) => ({
      ...prev,
      kpiValues: {
        ...prev.kpiValues,
        [id]: value,
      },
    }));
  };

  const handleDownloadCsv = () => {
    const csv = buildCsv(data, {
      kpiConfig,
      highlightsCsvLabel,
      kpiPrefix,
      kpiNotesCsvLabel,
    });
    const dt = (data.meta.data || getTodayISO()).replaceAll('-', '');
    downloadBlob(`${filePrefix}-${dt}.csv`, 'text/csv;charset=utf-8', csv);
  };

  const handleDownloadXls = () => {
    const xls = buildXls(data, {
      kpiConfig,
      highlightsCsvLabel,
      kpiNotesCsvLabel,
      kpiPrefix,
    });
    const dt = (data.meta.data || getTodayISO()).replaceAll('-', '');
    downloadBlob(
      `${filePrefix}-${dt}.xls`,
      'application/vnd.ms-excel;charset=utf-8',
      xls
    );
  };

  const handleClear = () => {
    if (!window.confirm('Limpar todos os campos?')) {
      return;
    }
    setData(createInitialState(kpiConfig));
  };

  return (
    <div className="wrap">
      <header className="header">
        <div className="title">{title}</div>
        <div className="toolbar">
          <button className="primary" type="button" onClick={handleDownloadCsv}>
            Baixar planilha .CSV
          </button>
          <button type="button" onClick={handleDownloadXls}>
            Baixar planilha excel.XLS
          </button>
          <button type="button" onClick={handleClear}>
            Limpar tudo
          </button>
        </div>
      </header>

      <div className="grid">
        <section className="card">
          <h3>Metadados</h3>
          <div className="row">
            <div style={{ flex: 1, minWidth: '220px' }}>
              <label htmlFor="metaData">Data</label>
              <input
                id="metaData"
                type="date"
                value={data.meta.data}
                onChange={updateMeta('data')}
              />
            </div>
            <div style={{ flex: 2, minWidth: '260px' }}>
              <label htmlFor="metaResp">Responsável</label>
              <input
                id="metaResp"
                type="text"
                placeholder="Seu nome"
                value={data.meta.responsavel}
                onChange={updateMeta('responsavel')}
              />
            </div>
            <div style={{ flex: 2, minWidth: '260px' }}>
              <label htmlFor="metaTime">Área/Time</label>
              <input
                id="metaTime"
                type="text"
                placeholder="Ex.: Marketing / Growth"
                value={data.meta.time}
                onChange={updateMeta('time')}
              />
            </div>
          </div>
        </section>

        <section className="card">
          <h3>{highlightsTitle}</h3>
          <textarea
            id="highlights"
            placeholder={highlightsPlaceholder}
            value={data.highlights}
            onChange={updateField('highlights')}
          />
          {highlightsFootnote ? (
            <div className="footnote">{highlightsFootnote}</div>
          ) : null}
        </section>

        <section className="card">
          <h3>{kpiSectionTitle}</h3>
          {kpiSubtitle ? (
            <div className="muted" style={{ marginBottom: '8px' }}>
              {kpiSubtitle}
            </div>
          ) : null}
          <div className="kpi">
            {kpiConfig.map((field) => (
              <div key={field.id}>
                <label htmlFor={field.id}>{field.label}</label>
                <input
                  id={field.id}
                  type={field.type ?? 'text'}
                  value={data.kpiValues[field.id]}
                  placeholder={field.placeholder}
                  onChange={updateKpi(field.id)}
                  {...(field.min != null ? { min: field.min } : {})}
                  {...(field.max != null ? { max: field.max } : {})}
                  {...(field.step != null ? { step: field.step } : {})}
                />
              </div>
            ))}
          </div>
          <div style={{ marginTop: '10px' }}>
            <label htmlFor="kpiNotes">{kpiNotesLabel}</label>
            <textarea
              id="kpiNotes"
              placeholder={kpiNotesPlaceholder}
              value={data.kpiNotes}
              onChange={updateField('kpiNotes')}
            />
          </div>
        </section>

        <section className="card">
          <h3>3) Status dos Projetos Prioritários (Top 3)</h3>
          <table className="table" id="tblProjetos">
            <thead>
              <tr>
                <th style={{ width: '34%' }}>Projeto</th>
                <th>O que andou</th>
                <th className="pct">% progresso</th>
              </tr>
            </thead>
            <tbody>
              {data.projRows.map((row, index) => (
                <tr key={index}>
                  <td>
                    <input
                      type="text"
                      placeholder={`Projeto ${index + 1}`}
                      value={row.projeto}
                      onChange={updateProject(index, 'projeto')}
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      placeholder="Resumo do avanço"
                      value={row.andou}
                      onChange={updateProject(index, 'andou')}
                    />
                  </td>
                  <td>
                    <input
                      className="num"
                      type="number"
                      min="0"
                      max="100"
                      step="1"
                      placeholder="%"
                      value={row.pct}
                      onChange={updateProject(index, 'pct')}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="card half">
          <h3>4) Bloqueios / Riscos</h3>
          <textarea
            id="bloqueios"
            placeholder="Fatos objetivos — impacto e necessidade de suporte"
            value={data.bloqueios}
            onChange={updateField('bloqueios')}
          />
        </section>
        <section className="card half">
          <h3>Apoio necessário da liderança</h3>
          <textarea
            id="apoio"
            placeholder="O que destrava? Quem decide? Pra quando?"
            value={data.apoio}
            onChange={updateField('apoio')}
          />
        </section>

        <section className="card">
          <h3>5) Decisões Tomadas</h3>
          <textarea
            id="decisoes"
            placeholder="Decisões relevantes (internas/externas) + racional"
            value={data.decisoes}
            onChange={updateField('decisoes')}
          />
        </section>

        <section className="card">
          <h3>6) Agenda do Dia + Principais Interações</h3>
          <textarea
            id="agenda"
            placeholder="Reuniões que movimentam resultado/estratégia. Quais você promoveu ou participou?"
            value={data.agenda}
            onChange={updateField('agenda')}
          />
        </section>

        <section className="card">
          <h3>7) Plano do Dia Seguinte – Top 3 Prioridades</h3>
          <textarea
            id="plano"
            placeholder="Direto ao ponto. O que está planejado para o dia seguinte?"
            value={data.plano}
            onChange={updateField('plano')}
          />
        </section>

        <section className="card">
          <h3>8) Notas / Observações</h3>
          <textarea
            id="notas"
            placeholder="Contexto adicional que agrega."
            value={data.notas}
            onChange={updateField('notas')}
          />
        </section>
      </div>

      <div className="footnote">{footnoteText}</div>
    </div>
  );
}
