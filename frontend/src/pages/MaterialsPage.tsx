import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { materialsApi, transactionsApi, getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Button, Input, Card, Modal, Badge, StockBar, Spinner, EmptyState,
} from '../components/ui';
import type { Material, CreateMaterialRequest, UpdateMaterialRequest, CreateTransactionRequest } from '../types';
import { Plus, Search, Package, Edit2, Trash2, ArrowUpCircle, ArrowDownCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function MaterialsPage() {
  const { isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const lowStockFilter = searchParams.get('lowStock') === 'true';

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editMaterial, setEditMaterial] = useState<Material | null>(null);
  const [stockModal, setStockModal] = useState<{ material: Material; type: 'Add' | 'Consume' } | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['materials', search, page, lowStockFilter],
    queryFn: () => materialsApi.getAll({
      search: search || undefined,
      page,
      pageSize: 20,
      lowStockOnly: lowStockFilter || undefined,
    }),
  });

  const deleteMutation = useMutation({
    mutationFn: materialsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['materials'] });
      toast.success('Material deleted');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const totalPages = data ? Math.ceil(data.totalCount / 20) : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink-100">Materials</h1>
          <p className="text-sm text-ink-500 mt-1">
            {lowStockFilter ? 'Showing low stock items only' : 'Manage ink materials inventory'}
          </p>
        </div>
        {isAdmin && (
          <Button onClick={() => setShowCreateModal(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Material
          </Button>
        )}
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-500" />
            <input
              className="w-full pl-9 pr-3 py-2 bg-ink-800 border border-ink-700 rounded-lg text-sm text-ink-200 placeholder-ink-500 focus:outline-none focus:ring-2 focus:ring-accent/50"
              placeholder="Search by name or color..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          {lowStockFilter && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => { searchParams.delete('lowStock'); setSearchParams(searchParams); }}
            >
              Clear filter
            </Button>
          )}
        </div>
      </Card>

      {/* Table */}
      {isLoading ? (
        <Spinner />
      ) : !data || data.items.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Package className="w-12 h-12" />}
            title="No materials found"
            description={search ? 'Try a different search term.' : 'Add your first ink material to get started.'}
          />
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-ink-500 bg-ink-900/80 border-b border-ink-800">
                  <th className="px-5 py-3 font-medium">Name</th>
                  <th className="px-5 py-3 font-medium">Color</th>
                  <th className="px-5 py-3 font-medium">Stock Level</th>
                  <th className="px-5 py-3 font-medium">Min Required</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-800/50">
                {data.items.map((material) => (
                  <tr key={material.id} className="text-ink-300 hover:bg-ink-800/30 transition-colors">
                    <td className="px-5 py-3.5 font-medium text-ink-200">{material.name}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-4 h-4 rounded-full border border-ink-700"
                          style={{ backgroundColor: getColorHex(material.color) }}
                        />
                        {material.color}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <StockBar current={material.currentStock} minimum={material.minimumRequiredStock} />
                    </td>
                    <td className="px-5 py-3.5 font-mono text-ink-500">{material.minimumRequiredStock}</td>
                    <td className="px-5 py-3.5">
                      {material.isLowStock
                        ? <Badge variant="danger">Low Stock</Badge>
                        : <Badge variant="success">OK</Badge>
                      }
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => setStockModal({ material, type: 'Add' })}
                          className="p-1.5 text-green-400/70 hover:text-green-400 hover:bg-green-900/30 rounded transition-colors"
                          title="Add stock"
                        >
                          <ArrowUpCircle className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setStockModal({ material, type: 'Consume' })}
                          className="p-1.5 text-red-400/70 hover:text-red-400 hover:bg-red-900/30 rounded transition-colors"
                          title="Consume stock"
                        >
                          <ArrowDownCircle className="w-4 h-4" />
                        </button>
                        {isAdmin && (
                          <>
                            <button
                              onClick={() => setEditMaterial(material)}
                              className="p-1.5 text-ink-500 hover:text-ink-200 hover:bg-ink-700 rounded transition-colors"
                              title="Edit"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`Delete "${material.name}"?`)) {
                                  deleteMutation.mutate(material.id);
                                }
                              }}
                              className="p-1.5 text-ink-500 hover:text-red-400 hover:bg-red-900/30 rounded transition-colors"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-5 py-3 border-t border-ink-800">
              <span className="text-sm text-ink-500">
                Page {page} of {totalPages} ({data.totalCount} items)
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

      {/* Create Modal */}
      <MaterialFormModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        mode="create"
      />

      {/* Edit Modal */}
      {editMaterial && (
        <MaterialFormModal
          open={true}
          onClose={() => setEditMaterial(null)}
          mode="edit"
          material={editMaterial}
        />
      )}

      {/* Stock Transaction Modal */}
      {stockModal && (
        <StockTransactionModal
          open={true}
          onClose={() => setStockModal(null)}
          material={stockModal.material}
          type={stockModal.type}
        />
      )}
    </div>
  );
}

// === Material Form Modal ===
function MaterialFormModal({
  open, onClose, mode, material,
}: {
  open: boolean; onClose: () => void;
  mode: 'create' | 'edit'; material?: Material;
}) {
  const queryClient = useQueryClient();
  const [name, setName] = useState(material?.name ?? '');
  const [color, setColor] = useState(material?.color ?? '');
  const [currentStock, setCurrentStock] = useState(material?.currentStock?.toString() ?? '0');
  const [minStock, setMinStock] = useState(material?.minimumRequiredStock?.toString() ?? '10');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'create') {
        const req: CreateMaterialRequest = {
          name, color,
          currentStock: parseInt(currentStock),
          minimumRequiredStock: parseInt(minStock),
        };
        await materialsApi.create(req);
        toast.success('Material created');
      } else {
        const req: UpdateMaterialRequest = {
          name, color,
          minimumRequiredStock: parseInt(minStock),
        };
        await materialsApi.update(material!.id, req);
        toast.success('Material updated');
      }
      queryClient.invalidateQueries({ queryKey: ['materials'] });
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={mode === 'create' ? 'Add Material' : 'Edit Material'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} required placeholder="e.g., Process Cyan" />
        <Input label="Color" value={color} onChange={(e) => setColor(e.target.value)} required placeholder="e.g., Cyan, PANTONE 185 C" />
        {mode === 'create' && (
          <Input
            label="Initial Stock" type="number" min="0"
            value={currentStock} onChange={(e) => setCurrentStock(e.target.value)} required
          />
        )}
        <Input
          label="Minimum Required Stock" type="number" min="1"
          value={minStock} onChange={(e) => setMinStock(e.target.value)} required
        />
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading}>
            {mode === 'create' ? 'Create' : 'Save Changes'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

// === Stock Transaction Modal ===
function StockTransactionModal({
  open, onClose, material, type,
}: {
  open: boolean; onClose: () => void;
  material: Material; type: 'Add' | 'Consume';
}) {
  const queryClient = useQueryClient();
  const [quantity, setQuantity] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const req: CreateTransactionRequest = {
        materialId: material.id,
        quantity: parseInt(quantity),
        transactionType: type,
        notes: notes || undefined,
      };
      await transactionsApi.create(req);
      toast.success(`${type === 'Add' ? 'Added' : 'Consumed'} ${quantity} units of ${material.name}`);
      queryClient.invalidateQueries({ queryKey: ['materials'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`${type} Stock — ${material.name}`}
    >
      <div className="mb-4 p-3 bg-ink-800/50 rounded-lg">
        <div className="flex items-center justify-between text-sm">
          <span className="text-ink-400">Current Stock</span>
          <span className="font-mono font-semibold text-ink-200">{material.currentStock}</span>
        </div>
        <div className="flex items-center justify-between text-sm mt-1">
          <span className="text-ink-400">Minimum Required</span>
          <span className="font-mono text-ink-400">{material.minimumRequiredStock}</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Quantity"
          type="number"
          min="1"
          max={type === 'Consume' ? material.currentStock : undefined}
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          required
          placeholder={type === 'Consume' ? `Max: ${material.currentStock}` : 'Enter quantity'}
        />
        <Input
          label="Notes (optional)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="e.g., Received from supplier / Used for print job #1234"
        />

        {type === 'Consume' && parseInt(quantity || '0') > 0 && (
          <div className={`p-3 rounded-lg text-sm ${
            material.currentStock - parseInt(quantity) < material.minimumRequiredStock
              ? 'bg-amber-900/30 border border-amber-700/50 text-amber-400'
              : 'bg-ink-800/50 text-ink-400'
          }`}>
            Stock after: <span className="font-mono font-semibold">
              {material.currentStock - parseInt(quantity)}
            </span>
            {material.currentStock - parseInt(quantity) < material.minimumRequiredStock &&
              ' — Below minimum threshold!'
            }
          </div>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
          <Button
            type="submit"
            loading={loading}
            className={type === 'Consume' ? '!bg-red-600 hover:!bg-red-500' : ''}
          >
            {type === 'Add' ? (
              <><ArrowUpCircle className="w-4 h-4 mr-2" /> Add Stock</>
            ) : (
              <><ArrowDownCircle className="w-4 h-4 mr-2" /> Consume Stock</>
            )}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function getColorHex(color: string): string {
  const map: Record<string, string> = {
    cyan: '#00bcd4', magenta: '#e91e63', yellow: '#ffeb3b',
    black: '#212121', red: '#f44336', blue: '#2196f3',
    green: '#4caf50', white: '#fafafa', orange: '#ff9800',
    clear: '#e0e0e0',
  };
  return map[color.toLowerCase()] || '#9e9e9e';
}
