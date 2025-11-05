import { BrowserRouter, NavLink, Route, Routes } from 'react-router-dom';
import DashboardPage from './DashboardPage.jsx';

const footnoteText =
  'Exporta sem depender de internet. O .XLS usa um truque de compatibilidade (tabela HTML) que abre bem no Excel/Numbers.';

const marketingProps = {
  title: 'DAILY REPORT (Assíncrono)',
  filePrefix: 'daily-report',
  highlightsTitle: '1) Highlights do Dia (Top 3)',
  highlightsPlaceholder:
    'Principais aprendizados, wins, entregas críticas, movimentos estratégicos (bullets ou frases curtas)',
  highlightsFootnote: 'Dica: 3 bullets matadores > 10 medianos.',
  kpiSectionTitle: '2) Números-Chave do Dia (input / output)',
  kpiSubtitle: 'Indicadores essenciais por área',
  kpiConfig: [
    {
      id: 'mqls',
      label: 'Marketing — MQLs',
      type: 'number',
      min: 0,
      step: 1,
      placeholder: 'Ex.: 12',
      csvLabel: 'MQLs',
    },
    {
      id: 'cac',
      label: 'Marketing — CAC (R$)',
      type: 'number',
      min: 0,
      step: 0.01,
      placeholder: 'Ex.: 37,50',
      csvLabel: 'CAC (R$)',
    },
    {
      id: 'cpl',
      label: 'Marketing — Custo por Lead (R$)',
      type: 'number',
      min: 0,
      step: 0.01,
      placeholder: 'Ex.: 5,80',
      csvLabel: 'Custo por Lead (R$)',
    },
    {
      id: 'campanhas',
      label: 'Marketing — Campanhas ativas',
      type: 'number',
      min: 0,
      step: 1,
      placeholder: 'Ex.: 7',
      csvLabel: 'Campanhas ativas',
    },
  ],
  kpiNotesLabel: 'KPIs do dia — principais',
  kpiNotesPlaceholder:
    'Outros KPIs essenciais (taxa de conversão, CTR, receita do dia, etc.)',
  highlightsCsvLabel: '1) Highlights (Top 3)',
  kpiPrefix: '2)',
  kpiNotesCsvLabel: '2) KPIs do dia',
  footnoteText,
};

const geralProps = {
  title: 'DAILY REPORT (Geral)',
  filePrefix: 'daily-report-geral',
  highlightsTitle: '1) Highlights do Dia (Top 3)',
  highlightsPlaceholder:
    'Principais resultados, aprendizados e movimentos estratégicos (bullets ou frases curtas)',
  highlightsFootnote: 'Dica: priorize fatos com impacto direto em resultado.',
  kpiSectionTitle: '2) Resultados-Chave por Área',
  kpiSubtitle: 'Personalize os indicadores mais críticos para cada squad/tribo',
  kpiConfig: [
    {
      id: 'salesLeads',
      label: 'Vendas — Leads ativos',
      type: 'number',
      min: 0,
      step: 1,
      placeholder: 'Ex.: 24',
      csvLabel: 'Vendas — Leads ativos',
    },
    {
      id: 'salesReunioes',
      label: 'Vendas — Reuniões realizadas',
      type: 'number',
      min: 0,
      step: 1,
      placeholder: 'Ex.: 5',
      csvLabel: 'Vendas — Reuniões realizadas',
    },
    {
      id: 'salesPropostas',
      label: 'Vendas — Propostas enviadas',
      type: 'number',
      min: 0,
      step: 1,
      placeholder: 'Ex.: 3',
      csvLabel: 'Vendas — Propostas enviadas',
    },
    {
      id: 'salesVendas',
      label: 'Vendas — Vendas fechadas',
      type: 'number',
      min: 0,
      step: 1,
      placeholder: 'Ex.: 1',
      csvLabel: 'Vendas — Vendas fechadas',
    },
    {
      id: 'opsDashboards',
      label: 'Sales Ops — Dashboards atualizados',
      type: 'number',
      min: 0,
      step: 1,
      placeholder: 'Ex.: 2',
      csvLabel: 'Sales Ops — Dashboards atualizados',
    },
    {
      id: 'opsAnalises',
      label: 'Sales Ops — Análises rodadas',
      type: 'number',
      min: 0,
      step: 1,
      placeholder: 'Ex.: 1',
      csvLabel: 'Sales Ops — Análises rodadas',
    },
    {
      id: 'opsEntregas',
      label: 'Sales Ops — Entregas de dados',
      type: 'number',
      min: 0,
      step: 1,
      placeholder: 'Ex.: 4',
      csvLabel: 'Sales Ops — Entregas de dados',
    },
    {
      id: 'csNps',
      label: 'CS — NPS',
      type: 'number',
      min: 0,
      max: 100,
      step: 1,
      placeholder: 'Ex.: 78',
      csvLabel: 'CS — NPS',
    },
    {
      id: 'csChurn',
      label: 'CS — Churn signal',
      type: 'text',
      placeholder: 'Ex.: 2 contas em risco',
      csvLabel: 'CS — Churn signal',
    },
    {
      id: 'csAtivacoes',
      label: 'CS — Ativações',
      type: 'number',
      min: 0,
      step: 1,
      placeholder: 'Ex.: 3',
      csvLabel: 'CS — Ativações',
    },
    {
      id: 'csHealth',
      label: 'CS — Health assessment',
      type: 'text',
      placeholder: 'Ex.: 60% da base em verde',
      csvLabel: 'CS — Health assessment',
    },
  ],
  kpiNotesLabel: 'Resultados complementares',
  kpiNotesPlaceholder:
    'Outros KPIs essenciais (produto, financeiro, operações, tecnologia, etc.)',
  highlightsCsvLabel: '1) Highlights (Top 3)',
  kpiPrefix: '2)',
  kpiNotesCsvLabel: '2) Resultados do dia',
  footnoteText,
};

const navLinks = [
  { to: '/', label: 'Marketing' },
  { to: '/geral', label: 'Geral' },
];

export default function App() {
  return (
    <BrowserRouter>
      <div className="wrap">
        <nav className="top-nav">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                isActive ? 'nav-link nav-link-active' : 'nav-link'
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </div>

      <Routes>
        <Route path="/" element={<DashboardPage {...marketingProps} />} />
        <Route path="/geral" element={<DashboardPage {...geralProps} />} />
        <Route path="*" element={<DashboardPage {...marketingProps} />} />
      </Routes>
    </BrowserRouter>
  );
}
