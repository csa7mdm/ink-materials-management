import { useQuery } from '@tanstack/react-query';
import { materialsApi, transactionsApi } from '../services/api';
import { Card, Badge, StockBar, Spinner } from '../components/ui';
import { Package, AlertTriangle, ArrowUpCircle, ArrowDownCircle, TrendingDown } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';

export default function DashboardPage() {
  const { data: allMaterials, isLoading: loadingMats } = useQuery({
    queryKey: ['materials', 'all'],
    queryFn: () => materialsApi.getAll({ pageSize: 100 }),
  });

  const { data: lowStock } = useQuery({
    queryKey: ['materials', 'low-stock'],
    queryFn: materialsApi.getLowStock,
  });

  const { data: recentTx } = useQuery({
    queryKey: ['transactions', 'recent'],
    queryFn: () => transactionsApi.getAll({ pageSize: 10 }),
  });

  if (loadingMats) return <Spinner />;

  const materials = allMaterials?.items ?? [];
  const totalStock = materials.reduce((sum, m) => sum + m.currentStock, 0);
  const lowStockCount = lowStock?.length ?? 0;

  const chartData = materials.map((m) => ({
    name: m.name.length > 12 ? m.name.slice(0, 12) + '...' : m.name,
    stock: m.currentStock,
    min: m.minimumRequiredStock,
    isLow: m.isLowStock,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink-100">Dashboard</h1>
        <p className="text-sm text-ink-500 mt-1">Ink materials inventory overview</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-ink-800 rounded-lg flex items-center justify-center">
              <Package className="w-5 h-5 text-ink-400" />
            </div>
            <div>
              <p className="text-sm text-ink-500">Total Materials</p>
              <p className="text-2xl font-bold text-ink-100">{materials.length}</p>
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-ink-800 rounded-lg flex items-center justify-center">
              <ArrowUpCircle className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <p className="text-sm text-ink-500">Total Stock</p>
              <p className="text-2xl font-bold text-ink-100">{totalStock}</p>
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
              lowStockCount > 0 ? 'bg-red-900/50' : 'bg-ink-800'
            }`}>
              <AlertTriangle className={`w-5 h-5 ${lowStockCount > 0 ? 'text-red-400' : 'text-ink-400'}`} />
            </div>
            <div>
              <p className="text-sm text-ink-500">Low Stock Alerts</p>
              <p className={`text-2xl font-bold ${lowStockCount > 0 ? 'text-red-400' : 'text-ink-100'}`}>
                {lowStockCount}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-ink-800 rounded-lg flex items-center justify-center">
              <ArrowLeftRight className="w-5 h-5 text-accent" />
            </div>
            <div>
              <p className="text-sm text-ink-500">Recent Transactions</p>
              <p className="text-2xl font-bold text-ink-100">{recentTx?.totalCount ?? 0}</p>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Stock Chart */}
        <Card className="lg:col-span-2 p-5">
          <h2 className="text-base font-semibold text-ink-200 mb-4">Stock Levels</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <XAxis dataKey="name" tick={{ fill: '#829ab1', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#829ab1', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    background: '#243b53', border: '1px solid #334e68',
                    borderRadius: '8px', color: '#d9e2ec',
                  }}
                />
                <Bar dataKey="stock" radius={[4, 4, 0, 0]} name="Current Stock">
                  {chartData.map((entry, i) => (
                    <Cell key={i} fill={entry.isLow ? '#dc2626' : '#e8930c'} />
                  ))}
                </Bar>
                <Bar dataKey="min" radius={[4, 4, 0, 0]} fill="#334e68" name="Minimum Required" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Low stock warnings */}
        <Card className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingDown className="w-4 h-4 text-red-400" />
            <h2 className="text-base font-semibold text-ink-200">Low Stock Items</h2>
          </div>
          {lowStockCount === 0 ? (
            <p className="text-sm text-ink-500 py-8 text-center">All materials are sufficiently stocked.</p>
          ) : (
            <div className="space-y-3">
              {lowStock?.map((m) => (
                <Link
                  key={m.id}
                  to={`/materials`}
                  className="block p-3 bg-red-900/10 border border-red-800/30 rounded-lg hover:bg-red-900/20 transition-colors"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-ink-200">{m.name}</span>
                    <Badge variant="danger">Low</Badge>
                  </div>
                  <StockBar current={m.currentStock} minimum={m.minimumRequiredStock} />
                  <p className="text-xs text-ink-500 mt-1">
                    Min required: {m.minimumRequiredStock}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Recent Transactions */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-ink-200">Recent Transactions</h2>
          <Link to="/transactions" className="text-sm text-accent hover:text-accent-light transition-colors">
            View all
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-ink-500 border-b border-ink-800">
                <th className="pb-3 font-medium">Material</th>
                <th className="pb-3 font-medium">Type</th>
                <th className="pb-3 font-medium">Quantity</th>
                <th className="pb-3 font-medium">Date</th>
                <th className="pb-3 font-medium">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-800/50">
              {recentTx?.items.map((tx) => (
                <tr key={tx.id} className="text-ink-300">
                  <td className="py-3">{tx.materialName}</td>
                  <td className="py-3">
                    <span className={`inline-flex items-center gap-1 ${
                      tx.transactionType === 'Add' ? 'text-green-400' : 'text-red-400'
                    }`}>
                      {tx.transactionType === 'Add'
                        ? <ArrowUpCircle className="w-3.5 h-3.5" />
                        : <ArrowDownCircle className="w-3.5 h-3.5" />
                      }
                      {tx.transactionType}
                    </span>
                  </td>
                  <td className="py-3 font-mono">{tx.quantity}</td>
                  <td className="py-3 text-ink-500">
                    {format(new Date(tx.transactionDate), 'MMM dd, HH:mm')}
                  </td>
                  <td className="py-3 text-ink-500 truncate max-w-[200px]">{tx.notes || '—'}</td>
                </tr>
              ))}
              {(!recentTx || recentTx.items.length === 0) && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-ink-500">
                    No transactions recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function ArrowLeftRight({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
    </svg>
  );
}
