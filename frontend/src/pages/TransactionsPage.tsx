import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { transactionsApi, materialsApi } from '../services/api';
import { Card, Select, Spinner, EmptyState, Button } from '../components/ui';
import { ArrowLeftRight, ArrowUpCircle, ArrowDownCircle } from 'lucide-react';
import { format } from 'date-fns';

export default function TransactionsPage() {
  const [materialFilter, setMaterialFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [page, setPage] = useState(1);

  const { data: materials } = useQuery({
    queryKey: ['materials', 'list-for-filter'],
    queryFn: () => materialsApi.getAll({ pageSize: 100 }),
  });

  const { data, isLoading } = useQuery({
    queryKey: ['transactions', materialFilter, typeFilter, page],
    queryFn: () => transactionsApi.getAll({
      materialId: materialFilter ? parseInt(materialFilter) : undefined,
      type: typeFilter || undefined,
      page,
      pageSize: 25,
    }),
  });

  const totalPages = data ? Math.ceil(data.totalCount / 25) : 0;

  const materialOptions = [
    { value: '', label: 'All Materials' },
    ...(materials?.items.map((m) => ({ value: m.id.toString(), label: m.name })) ?? []),
  ];

  const typeOptions = [
    { value: '', label: 'All Types' },
    { value: 'Add', label: 'Add (Restock)' },
    { value: 'Consume', label: 'Consume (Usage)' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink-100">Transactions</h1>
        <p className="text-sm text-ink-500 mt-1">Stock change audit trail</p>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="w-56">
            <Select
              options={materialOptions}
              value={materialFilter}
              onChange={(e) => { setMaterialFilter(e.target.value); setPage(1); }}
            />
          </div>
          <div className="w-48">
            <Select
              options={typeOptions}
              value={typeFilter}
              onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}
            />
          </div>
          <span className="text-sm text-ink-500 ml-auto">
            {data?.totalCount ?? 0} transaction{(data?.totalCount ?? 0) !== 1 ? 's' : ''}
          </span>
        </div>
      </Card>

      {/* Table */}
      {isLoading ? (
        <Spinner />
      ) : !data || data.items.length === 0 ? (
        <Card>
          <EmptyState
            icon={<ArrowLeftRight className="w-12 h-12" />}
            title="No transactions found"
            description="Stock transactions will appear here as they are recorded."
          />
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-ink-500 bg-ink-900/80 border-b border-ink-800">
                  <th className="px-5 py-3 font-medium">#</th>
                  <th className="px-5 py-3 font-medium">Material</th>
                  <th className="px-5 py-3 font-medium">Type</th>
                  <th className="px-5 py-3 font-medium">Quantity</th>
                  <th className="px-5 py-3 font-medium">Date & Time</th>
                  <th className="px-5 py-3 font-medium">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-800/50">
                {data.items.map((tx) => (
                  <tr key={tx.id} className="text-ink-300 hover:bg-ink-800/30 transition-colors">
                    <td className="px-5 py-3 font-mono text-ink-500">{tx.id}</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full border border-ink-600"
                          style={{ backgroundColor: getColorHex(tx.materialColor) }}
                        />
                        <span className="font-medium text-ink-200">{tx.materialName}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium ${
                        tx.transactionType === 'Add'
                          ? 'bg-green-900/40 text-green-400'
                          : 'bg-red-900/40 text-red-400'
                      }`}>
                        {tx.transactionType === 'Add'
                          ? <ArrowUpCircle className="w-3.5 h-3.5" />
                          : <ArrowDownCircle className="w-3.5 h-3.5" />
                        }
                        {tx.transactionType}
                      </span>
                    </td>
                    <td className="px-5 py-3 font-mono font-semibold">
                      <span className={tx.transactionType === 'Add' ? 'text-green-400' : 'text-red-400'}>
                        {tx.transactionType === 'Add' ? '+' : '-'}{tx.quantity}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-ink-400">
                      {format(new Date(tx.transactionDate), 'MMM dd, yyyy HH:mm')}
                    </td>
                    <td className="px-5 py-3 text-ink-500 max-w-[250px] truncate">
                      {tx.notes || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between px-5 py-3 border-t border-ink-800">
              <span className="text-sm text-ink-500">
                Page {page} of {totalPages}
              </span>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                  Previous
                </Button>
                <Button variant="ghost" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
                  Next
                </Button>
              </div>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}

function getColorHex(color: string): string {
  const map: Record<string, string> = {
    cyan: '#00bcd4', magenta: '#e91e63', yellow: '#ffeb3b',
    black: '#212121', red: '#f44336', blue: '#2196f3',
    green: '#4caf50', white: '#fafafa',
  };
  return map[color.toLowerCase()] || '#9e9e9e';
}
