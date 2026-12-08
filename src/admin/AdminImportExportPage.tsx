import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Upload,
} from 'lucide-react';
import { useCatalog } from '../hooks/useCatalog';
import type { Art, Product } from '../types/catalog';
import {
  downloadArtsTemplate,
  downloadProductsTemplate,
  exportArtsToSpreadsheet,
  exportProductsToSpreadsheet,
  parseSpreadsheetFile,
  previewArtImport,
  previewProductImport,
  type ImportApplyReport,
  type ImportPreviewSummary,
} from '../utils/spreadsheet';

type TargetEntity = 'products' | 'arts';

export function AdminImportExportPage() {
  const { data, updateProducts, updateArts } = useCatalog();
  const [target, setTarget] = useState<TargetEntity>('products');
  const [fileError, setFileError] = useState('');
  const [productPreview, setProductPreview] = useState<ImportPreviewSummary<Product> | null>(null);
  const [artPreview, setArtPreview] = useState<ImportPreviewSummary<Art> | null>(null);
  const [report, setReport] = useState<ImportApplyReport | null>(null);
  const [confirmOverwrite, setConfirmOverwrite] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileError('');
    setReport(null);
    setProductPreview(null);
    setArtPreview(null);
    setConfirmOverwrite(false);

    try {
      const rows = await parseSpreadsheetFile(file);
      if (rows.length === 0) {
        setFileError('A planilha enviada não contém linhas de dados.');
        return;
      }
      if (target === 'products') {
        setProductPreview(previewProductImport(rows, data.products, data.categories));
      } else {
        setArtPreview(previewArtImport(rows, data.arts, data.categories, data.products));
      }
    } catch (err) {
      setFileError(
        err instanceof Error ? err.message : 'Não foi possível ler a planilha (.xlsx ou .csv).'
      );
    } finally {
      e.target.value = '';
    }
  };

  const applyProductImport = () => {
    if (!productPreview) return;
    if (productPreview.updateCount > 0 && !confirmOverwrite) return;

    const validRows = productPreview.rows.filter((r) => r.action !== 'error' && r.parsed);
    const createdCount = validRows.filter((r) => r.action === 'create').length;
    const updatedCount = validRows.filter((r) => r.action === 'update').length;

    updateProducts((prev) => {
      const byCode = new Map(prev.map((p) => [p.code.trim().toUpperCase(), p]));
      validRows.forEach((row) => {
        if (row.parsed) {
          byCode.set(row.parsed.code.trim().toUpperCase(), row.parsed);
        }
      });
      return Array.from(byCode.values());
    });

    setReport({
      created: createdCount,
      updated: updatedCount,
      skipped: productPreview.errorCount,
    });
    setProductPreview(null);
  };

  const applyArtImport = () => {
    if (!artPreview) return;
    if (artPreview.updateCount > 0 && !confirmOverwrite) return;

    const validRows = artPreview.rows.filter((r) => r.action !== 'error' && r.parsed);
    const createdCount = validRows.filter((r) => r.action === 'create').length;
    const updatedCount = validRows.filter((r) => r.action === 'update').length;

    updateArts((prev) => {
      const byCode = new Map(prev.map((a) => [a.code.trim().toUpperCase(), a]));
      validRows.forEach((row) => {
        if (row.parsed) {
          byCode.set(row.parsed.code.trim().toUpperCase(), row.parsed);
        }
      });
      return Array.from(byCode.values());
    });

    setReport({
      created: createdCount,
      updated: updatedCount,
      skipped: artPreview.errorCount,
    });
    setArtPreview(null);
  };

  const activePreview = target === 'products' ? productPreview : artPreview;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="font-display text-xl font-extrabold text-slate-900">
          Importar / Exportar Catálogo
        </h2>
        <p className="mt-1 text-xs text-slate-600">
          Cadastre ou atualize produtos e artes em lote pelo Excel (<code>.xlsx</code>), Google Planilhas ou <code>.csv</code>. Registros existentes só são atualizados mediante sua confirmação.
        </p>
      </div>

      {/* Seletor Produtos vs Artes */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => {
            setTarget('products');
            setProductPreview(null);
            setArtPreview(null);
            setReport(null);
            setFileError('');
          }}
          className={`rounded-xl px-4 py-2.5 text-xs font-bold transition ${
            target === 'products'
              ? 'bg-brand-600 text-white shadow-xs'
              : 'border border-slate-200 bg-white text-slate-700'
          }`}
        >
          Planilha de Produtos
        </button>
        <button
          type="button"
          onClick={() => {
            setTarget('arts');
            setProductPreview(null);
            setArtPreview(null);
            setReport(null);
            setFileError('');
          }}
          className={`rounded-xl px-4 py-2.5 text-xs font-bold transition ${
            target === 'arts'
              ? 'bg-brand-600 text-white shadow-xs'
              : 'border border-slate-200 bg-white text-slate-700'
          }`}
        >
          Planilha de Artes
        </button>
      </div>

      {/* Passo 1 e Exportação */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="flex items-center gap-2 font-display text-base font-bold text-slate-900">
            <Download className="h-4 w-4 text-brand-600" />
            <span>1. Baixar Planilha Modelo</span>
          </h3>
          <p className="text-xs text-slate-600">
            {target === 'products'
              ? 'Inclui colunas de Código, Nome, Categoria, Subcategoria, Descrição, Preço, Preço promocional, Qtd. mínima, Disponibilidade, Destaque, Promoção, Imagens e Tags.'
              : 'Inclui Código da arte, Nome, Categoria, Subcategoria, Descrição, Imagem, Tags, Produtos compatíveis, Destaque e Ativo.'}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                target === 'products'
                  ? downloadProductsTemplate('xlsx')
                  : downloadArtsTemplate('xlsx')
              }
              className="rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-brand-700"
            >
              Modelo .XLSX (Excel)
            </button>
            <button
              type="button"
              onClick={() =>
                target === 'products'
                  ? downloadProductsTemplate('csv')
                  : downloadArtsTemplate('csv')
              }
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              Modelo .CSV
            </button>
          </div>
        </div>

        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="flex items-center gap-2 font-display text-base font-bold text-slate-900">
            <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
            <span>Exportar Catálogo Atual</span>
          </h3>
          <p className="text-xs text-slate-600">
            Exporte todos os {target === 'products' ? data.products.length : data.arts.length} registros atuais para backup ou edição rápida em planilha.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                target === 'products'
                  ? exportProductsToSpreadsheet(data.products, data.categories, 'csv')
                  : exportArtsToSpreadsheet(data.arts, data.categories, data.products, 'csv')
              }
              className="rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-500"
            >
              Exportar .CSV
            </button>
            <button
              type="button"
              onClick={() =>
                target === 'products'
                  ? exportProductsToSpreadsheet(data.products, data.categories, 'xlsx')
                  : exportArtsToSpreadsheet(data.arts, data.categories, data.products, 'xlsx')
              }
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              Exportar .XLSX
            </button>
          </div>
        </div>
      </div>

      {/* Passo 2: Enviar arquivo */}
      <div className="rounded-2xl border-2 border-dashed border-brand-200 bg-white p-6 text-center shadow-xs">
        <Upload className="mx-auto h-9 w-9 text-brand-600" />
        <h3 className="mt-2 font-display text-base font-bold text-slate-900">
          2. Enviar Planilha Preenchida (.xlsx ou .csv)
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          O sistema validará os campos obrigatórios, detectará duplicados e mostrará uma prévia antes de alterar qualquer dado.
        </p>
        <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-700">
          <Upload className="h-4 w-4" />
          <span>Selecionar Arquivo</span>
          <input
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleFileUpload}
            className="sr-only"
          />
        </label>
      </div>

      {fileError && (
        <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{fileError}</span>
        </div>
      )}

      {report && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-950">
          <div className="flex items-center gap-2 font-display text-base font-bold">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            <span>Relatório de Importação Concluída</span>
          </div>
          <ul className="mt-2 space-y-1 text-xs">
            <li>
              • Novos registros cadastrados: <strong>{report.created}</strong>
            </li>
            <li>
              • Registros existentes atualizados: <strong>{report.updated}</strong>
            </li>
            <li>
              • Linhas ignoradas por erro: <strong>{report.skipped}</strong>
            </li>
          </ul>
          <p className="mt-2 text-[11px] text-emerald-800">
            Lembre-se de clicar em &ldquo;Baixar Pacote ZIP para Publicar&rdquo; quando finalizar para atualizar seu site no GitHub Pages.
          </p>
        </div>
      )}

      {/* Prévia da Importação */}
      {activePreview && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-lg font-extrabold text-slate-900">
                Prévia da Importação
              </h3>
              <p className="text-xs text-slate-600">
                <strong className="text-emerald-700">{activePreview.createCount} novos</strong> •{' '}
                <strong className="text-amber-700">
                  {activePreview.updateCount} atualizações
                </strong>{' '}
                • <strong className="text-rose-700">{activePreview.errorCount} erros</strong>
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setProductPreview(null);
                setArtPreview(null);
              }}
              className="text-xs font-semibold text-slate-500 underline"
            >
              Cancelar prévia
            </button>
          </div>

          <div className="max-h-80 overflow-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
                <tr>
                  <th className="px-3 py-2">Linha</th>
                  <th className="px-3 py-2">Código</th>
                  <th className="px-3 py-2">Nome</th>
                  <th className="px-3 py-2">Ação</th>
                  <th className="px-3 py-2">Validação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {activePreview.rows.map((row) => (
                  <tr key={`${row.rowNumber}-${row.code}`}>
                    <td className="px-3 py-2 font-mono text-slate-400">#{row.rowNumber}</td>
                    <td className="px-3 py-2 font-mono font-bold text-slate-800">
                      {row.code || '—'}
                    </td>
                    <td className="px-3 py-2 font-semibold text-slate-800">{row.name || '—'}</td>
                    <td className="px-3 py-2">
                      {row.action === 'create' && (
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                          Novo cadastro
                        </span>
                      )}
                      {row.action === 'update' && (
                        <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                          Atualizar existente
                        </span>
                      )}
                      {row.action === 'error' && (
                        <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
                          Erro
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2 text-[11px]">
                      {row.errors.map((err, i) => (
                        <p key={i} className="font-semibold text-rose-600">
                          {err}
                        </p>
                      ))}
                      {row.warnings.map((w, i) => (
                        <p key={i} className="text-amber-700">
                          {w}
                        </p>
                      ))}
                      {row.errors.length === 0 && row.warnings.length === 0 && (
                        <span className="text-emerald-700">OK</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {activePreview.updateCount > 0 && (
            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
              <input
                type="checkbox"
                checked={confirmOverwrite}
                onChange={(e) => setConfirmOverwrite(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                <strong>Confirmação obrigatória:</strong> estou ciente de que{' '}
                <strong>{activePreview.updateCount} registro(s) existente(s)</strong> serão
                atualizados pelos dados desta planilha (nenhum outro produto será apagado).
              </span>
            </label>
          )}

          <div className="flex justify-end gap-3">
            <button
              type="button"
              disabled={
                (activePreview.createCount === 0 && activePreview.updateCount === 0) ||
                (activePreview.updateCount > 0 && !confirmOverwrite)
              }
              onClick={target === 'products' ? applyProductImport : applyArtImport}
              className="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Confirmar e Importar ({activePreview.createCount + activePreview.updateCount} válidos)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
