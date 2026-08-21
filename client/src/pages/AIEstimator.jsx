import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Calculator, Download, Sparkles, IndianRupee } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHero from '../components/common/PageHero';
import api from '../services/api';

// Simple per-sqft material coefficients by quality tier (illustrative, tune to real industry rates)
const QUALITY_MULTIPLIER = { standard: 1, premium: 1.25, luxury: 1.6 };

function calculateEstimate({ area, floors, quality }) {
  const totalArea = Number(area) * Number(floors);
  const mult = QUALITY_MULTIPLIER[quality] || 1;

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

  return {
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
  };
}

export default function AIEstimator() {
  const { register, handleSubmit } = useForm({
    defaultValues: { projectType: 'residential', area: 1000, floors: 1, quality: 'standard', budget: '' },
  });
  const [result, setResult] = useState(null);

  const onSubmit = (data) => {
    const estimate = calculateEstimate(data);
    setResult({ ...estimate, input: data });
    toast.success('Estimate generated!');
  };

  const handleDownload = async () => {
    if (!result) return;
    try {
      const res = await api.post('/estimator/pdf', result, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'BuildRight-Estimate.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch {
      toast.error('PDF export requires the backend estimator service to be running.');
    }
  };

  return (
    <div>
      <PageHero
        eyebrow="AI Material Estimator"
        titleLine1="ESTIMATE SMARTER."
        titleLine2="BUILD CONFIDENTLY."
        description="Enter your project details and instantly get an AI-powered estimate of materials and total cost."
        bgImage="https://images.unsplash.com/photo-1503387762-592deb58ef4e?q=80&w=1600&auto=format&fit=crop"
      />

      <section className="container-app -mt-16 relative z-20 pb-20 grid lg:grid-cols-5 gap-6">
        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="lg:col-span-2 bg-white rounded-xl2 shadow-card-hover p-6 space-y-4 h-fit">
          <div className="flex items-center gap-2 mb-2">
            <div className="icon-badge !mb-0 !mx-0 w-10 h-10"><Calculator className="w-5 h-5" /></div>
            <h3 className="font-display font-bold text-navy-900">Project Details</h3>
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
            <input type="number" min="100" {...register('area', { required: true, min: 100 })} className="w-full border border-navy-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500" />
          </div>

          <div>
            <label className="text-xs font-semibold text-navy-500 mb-1 block">Number of Floors</label>
            <input type="number" min="1" {...register('floors', { required: true, min: 1 })} className="w-full border border-navy-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500" />
          </div>

          <div>
            <label className="text-xs font-semibold text-navy-500 mb-1 block">Material Quality</label>
            <select {...register('quality')} className="w-full border border-navy-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500">
              <option value="standard">Standard</option>
              <option value="premium">Premium</option>
              <option value="luxury">Luxury</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-navy-500 mb-1 block">Budget (optional, ₹)</label>
            <input type="number" {...register('budget')} placeholder="e.g. 2500000" className="w-full border border-navy-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500" />
          </div>

          <button type="submit" className="btn-primary w-full justify-center !shadow-none">
            <Sparkles className="w-4 h-4" /> CALCULATE ESTIMATE
          </button>
        </form>

        {/* Results */}
        <div className="lg:col-span-3 bg-navy-900 rounded-xl2 shadow-card-hover p-6 text-white">
          {!result ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16 text-navy-300">
              <Calculator className="w-10 h-10 text-accent-500 mb-4" />
              <p>Fill in your project details to generate an instant material estimate.</p>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="eyebrow mb-1">Estimate Result</p>
                  <p className="text-sm text-navy-300">Built-up area: {result.totalArea.toLocaleString()} sqft</p>
                </div>
                <button onClick={handleDownload} className="btn-secondary !py-2 !px-4 text-sm">
                  <Download className="w-4 h-4" /> PDF
                </button>
              </div>
              <div className="space-y-2 mb-6">
                {result.materials.map((m) => (
                  <div key={m.name} className="flex items-center justify-between bg-white/5 rounded-lg px-4 py-3">
                    <div>
                      <p className="font-medium text-sm">{m.name}</p>
                      <p className="text-xs text-navy-400">{m.qty}</p>
                    </div>
                    <p className="font-semibold text-accent-500">₹{m.cost.toLocaleString('en-IN')}</p>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between bg-accent-500 rounded-lg px-4 py-4">
                <p className="font-semibold flex items-center gap-1"><IndianRupee className="w-4 h-4" /> Total Estimated Cost</p>
                <p className="font-display font-bold text-xl">₹{result.total.toLocaleString('en-IN')}</p>
              </div>
              <p className="text-[11px] text-navy-400 mt-4">
                * Estimate based on standard regional rates. Actual pricing may vary based on supplier, location, and market conditions.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
