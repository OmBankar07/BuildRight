import { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { Calculator, Download, History, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { SkeletonRow } from '../shared/Skeleton';

export default function CustomerEstimator() {
  const { register, handleSubmit } = useForm({
    defaultValues: { projectType: 'residential', area: 1000, floors: 1, quality: 'standard' },
  });
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  const loadHistory = useCallback(() => {
    setHistoryLoading(true);
    api.get('/estimator/history', { params: { limit: 5 } })
      .then(({ data }) => setHistory(data.data))
      .catch(() => {})
      .finally(() => setHistoryLoading(false));
  }, []);

  useEffect(() => { loadHistory(); }, [loadHistory]);

  const onSubmit = (data) => {
    // Calculate locally (same logic as the public AIEstimator page)
    const QUALITY_MULTIPLIER = { standard: 1, premium: 1.25, luxury: 1.6 };
    const mult = QUALITY_MULTIPLIER[data.quality] || 1;
    const totalArea = Number(data.area) * Number(data.floors);

    const cementBags = Math.round(totalArea * 0.4 * mult);
    const steelKg = Math.round(totalArea * 4 * mult);
    const bricks = Math.round(totalArea * 8 * mult);
    const sandCft = Math.round(totalArea * 1.2 * mult);
    const tilesSqft = Math.round(totalArea * 0.9 * mult);
    const paintLtr = Math.round(totalArea * 0.12 * mult);

    const costs = {
      cement: cementBags * 380,
      steel: steelKg * 65,
      bricks: bricks * 9,
      sand: sandCft * 55,
      tiles: tilesSqft * 75,
      paint: paintLtr * 280,
    };
    const total = Object.values(costs).reduce((a, b) => a + b, 0);

    setResult({
      input: data,
      totalArea,
      materials: [
        { name: 'Cement', qty: `${cementBags} bags`, cost: costs.cement },
        { name: 'Steel', qty: `${steelKg} kg`, cost: costs.steel },
        { name: 'Bricks', qty: `${bricks} units`, cost: costs.bricks },
        { name: 'Sand', qty: `${sandCft} cft`, cost: costs.sand },
        { name: 'Tiles', qty: `${tilesSqft} sqft`, cost: costs.tiles },
        { name: 'Paint', qty: `${paintLtr} litres`, cost: costs.paint },
      ],
      total,
    });
    toast.success('Estimate generated!');
  };

  const downloadPDF = async () => {
    if (!result) return;
    try {
      const res = await api.post(
        '/estimator/pdf',
        { input: result.input, materials: result.materials, total: result.total, totalArea: result.totalArea },
        { responseType: 'blob' }
      );
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'BuildRight-Estimate.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
      loadHistory();
    } catch {
      toast.error('Failed to download PDF');
    }
  };

  const deleteHistoryItem = async (id) => {
    setHistory((prev) => prev.filter((h) => h._id !== id));
    try {
      await api.delete(`/estimator/history/${id}`);
    } catch {
      toast.error('Could not remove estimate');
      loadHistory();
    }
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-display font-bold text-navy-900">AI Material Estimator</h1>

      <div className="grid lg:grid-cols-3 gap-6">
        <form onSubmit={handleSubmit(onSubmit)} className="lg:col-span-1 bg-white rounded-xl2 shadow-card p-5 space-y-4 h-fit">
          <div className="flex items-center gap-2 mb-2">
            <Calculator className="w-4 h-4 text-accent-500" />
            <h2 className="font-semibold text-navy-900 text-sm">Project Details</h2>
          </div>

          <div>
            <label className="text-xs font-semibold text-navy-500 mb-1 block">Project Type</label>
            <select {...register('projectType')} className="w-full border border-navy-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500">
              <option value="residential">Residential</option>
              <option value="commercial">Commercial</option>
              <option value="industrial">Industrial</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-navy-500 mb-1 block">Built-up Area (sqft)</label>
            <input type="number" min="100" {...register('area')} className="w-full border border-navy-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500" />
          </div>

          <div>
            <label className="text-xs font-semibold text-navy-500 mb-1 block">Floors</label>
            <input type="number" min="1" {...register('floors')} className="w-full border border-navy-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500" />
          </div>

          <div>
            <label className="text-xs font-semibold text-navy-500 mb-1 block">Quality</label>
            <select {...register('quality')} className="w-full border border-navy-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500">
              <option value="standard">Standard</option>
              <option value="premium">Premium</option>
              <option value="luxury">Luxury</option>
            </select>
          </div>

          <button type="submit" className="btn-primary w-full justify-center !shadow-none !py-2.5 text-sm">
            Calculate
          </button>
        </form>

        <div className="lg:col-span-2 space-y-5">
          {result ? (
            <div className="bg-white rounded-xl2 shadow-card p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-navy-900">Estimate Result</h2>
                <button onClick={downloadPDF} className="btn-secondary !shadow-none !py-2 !px-3 text-sm">
                  <Download className="w-4 h-4" /> PDF
                </button>
              </div>
              <p className="text-xs text-navy-400 mb-4">Area: {result.totalArea} sqft</p>
              <div className="space-y-2">
                {result.materials.map((m) => (
                  <div key={m.name} className="flex justify-between bg-navy-50 rounded-lg px-3 py-2.5 text-sm">
                    <span className="text-navy-900 font-medium">{m.name}</span>
                    <span className="text-navy-500">{m.qty}</span>
                    <span className="text-accent-600 font-semibold">₹{m.cost.toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between mt-4 p-3 bg-accent-50 rounded-lg font-semibold text-navy-900">
                <span>Total</span>
                <span>₹{result.total.toLocaleString('en-IN')}</span>
              </div>
            </div>
          ) : (
            <div className="bg-navy-50 rounded-xl2 border-2 border-dashed border-navy-200 p-12 text-center">
              <Calculator className="w-10 h-10 text-navy-300 mx-auto mb-3" />
              <p className="text-navy-500 text-sm">Fill in your project details to generate an estimate.</p>
            </div>
          )}

          <div className="bg-white rounded-xl2 shadow-card p-5">
            <div className="flex items-center gap-2 mb-3">
              <History className="w-4 h-4 text-accent-500" />
              <h3 className="font-semibold text-navy-900 text-sm">Recent Estimates</h3>
            </div>
            {historyLoading && (
              <div className="space-y-2">{Array.from({ length: 3 }).map((_, i) => <SkeletonRow key={i} cols={1} />)}</div>
            )}
            {!historyLoading && history.length === 0 && (
              <p className="text-xs text-navy-400">Download a PDF estimate to save it here for next time.</p>
            )}
            {!historyLoading && history.length > 0 && (
              <div className="space-y-2">
                {history.map((h) => (
                  <div key={h._id} className="flex items-center justify-between border border-navy-100 rounded-lg px-3 py-2.5">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-navy-900 capitalize truncate">{h.projectType || 'Project'} · {h.area || '—'} sqft</p>
                      <p className="text-xs text-navy-400 mt-0.5">{new Date(h.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm font-semibold text-accent-600">₹{(h.totalCost || 0).toLocaleString('en-IN')}</span>
                      <button onClick={() => deleteHistoryItem(h._id)} className="text-navy-300 hover:text-red-500">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
