import React, { useState, useEffect } from 'react';
import { GenericService } from '../../services/genericService';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '../ui/table';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from '../ui/dialog';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '../ui/select';
import { Wallet, Plus, Search, Calendar, Landmark, ReceiptText, Trash2, Pencil } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { Badge } from '../ui/badge';

export function Expenses() {
  const [expenses, setExpenses] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<any>(null);
  
  const [formData, setFormData] = useState({
    title: '',
    amount: 0,
    type: 'kira',
    date: new Date().toISOString().split('T')[0],
    notes: ''
  });

  useEffect(() => {
    const unsubExpenses = GenericService.subscribe('expenses', (data) => setExpenses(data));
    return () => unsubExpenses();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || formData.amount <= 0) {
      toast.error('Lütfen başlık ve tutar girin.');
      return;
    }

    try {
      if (editingExpense) {
        await GenericService.update('expenses', editingExpense.id, formData);
        toast.success('Gider güncellendi.');
      } else {
        await GenericService.add('expenses', formData);
        toast.success('Gider eklendi.');
      }
      setIsDialogOpen(false);
      resetForm();
    } catch (error) {
      toast.error('Bir hata oluştu.');
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      amount: 0,
      type: 'kira',
      date: new Date().toISOString().split('T')[0],
      notes: ''
    });
    setEditingExpense(null);
  };

  const handleEdit = (expense: any) => {
    setEditingExpense(expense);
    setFormData({
      title: expense.title,
      amount: expense.amount,
      type: expense.type,
      date: expense.date ? expense.date.split('T')[0] : new Date().toISOString().split('T')[0],
      notes: expense.notes || ''
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!id) {
      toast.error('ID bulunamadı.');
      return;
    }

    try {
      await GenericService.delete('expenses', id);
      toast.success('Gider silindi.');
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Silinirken bir hata oluştu.');
    }
  };

  const expenseTypes = [
    { label: 'Kira', value: 'kira' },
    { label: 'Elektrik', value: 'elektrik' },
    { label: 'Su', value: 'su' },
    { label: 'Personel', value: 'personel' },
    { label: 'Paketleme', value: 'paketleme' },
    { label: 'Reklam', value: 'reklam' },
    { label: 'Ulaşım', value: 'ulasim' },
    { label: 'Diğer', value: 'diger' },
  ];

  const filteredExpenses = expenses.filter(e => 
    e.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-bakery-dark italic">Giderler</h2>
          <p className="text-bakery-muted font-bold tracking-widest uppercase text-xs">İşletme masraflarınızı takip ederek net kârınızı görün.</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger render={<Button className="bg-red-600 hover:bg-red-700 text-white rounded-[20px] sm:rounded-[24px] shadow-2xl shadow-red-600/10 gap-2 sm:gap-4 px-4 sm:px-8 py-3 sm:py-6 h-11 sm:h-auto font-bold text-[10px] sm:text-xs uppercase tracking-[0.2em] transition-all hover:scale-105 active:scale-95" />}>
            <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
            Gider Ekle
          </DialogTrigger>
          <DialogContent className="sm:max-w-md rounded-[32px] glass border-white/60 p-10 max-h-[90vh] overflow-y-auto">
            <form onSubmit={handleSubmit} className="space-y-8">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold text-bakery-dark italic">{editingExpense ? 'Gideri Düzenle' : 'Yeni Gider Kaydı'}</DialogTitle>
                <DialogDescription className="text-bakery-muted font-medium">
                  Gider türünü ve tutarını girin.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-bakery-muted ml-1">Gider Başlığı *</label>
                  <Input 
                    value={formData.title} 
                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Örn: Mayıs Ayı Kirası"
                    className="rounded-2xl border-white/40 h-12 bg-white/20 backdrop-blur-sm focus:bg-white/40 font-bold"
                  />
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-bakery-muted ml-1">Tutar (₺) *</label>
                    <Input 
                      type="number"
                      value={formData.amount} 
                      onChange={e => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
                      className="rounded-2xl border-white/40 h-12 bg-white/20 backdrop-blur-sm focus:bg-white/40 font-bold text-center"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-bakery-muted ml-1">Gider Türü</label>
                    <Select 
                      value={formData.type} 
                      onValueChange={val => setFormData({ ...formData, type: val })}
                    >
                      <SelectTrigger className="rounded-2xl border-white/40 h-12 bg-white/20 backdrop-blur-sm focus:bg-white/40 font-bold">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="glass rounded-xl overflow-hidden mt-1">
                        {expenseTypes.map(t => (
                          <SelectItem key={t.value} value={t.value} className="font-bold text-bakery-dark">{t.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-bakery-muted ml-1">Tarih</label>
                  <Input 
                    type="date"
                    value={formData.date} 
                    onChange={e => setFormData({ ...formData, date: e.target.value })}
                    className="rounded-2xl border-white/40 h-12 bg-white/20 backdrop-blur-sm focus:bg-white/40 font-bold"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-bakery-muted ml-1">Notlar</label>
                  <Input 
                    value={formData.notes} 
                    onChange={e => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="..."
                    className="rounded-2xl border-white/40 h-12 bg-white/20 backdrop-blur-sm focus:bg-white/40 font-bold"
                  />
                </div>
              </div>

              <DialogFooter className="gap-3 pt-6 border-t border-white/20">
                <Button type="button" variant="ghost" onClick={() => setIsDialogOpen(false)} className="rounded-2xl font-bold h-12 px-8">İptal</Button>
                <Button type="submit" className="bg-red-600 hover:bg-red-700 text-white rounded-2xl font-bold h-12 px-12 shadow-xl shadow-red-500/20 text-lg">Kaydet</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="p-6 border-b border-white/40 bg-white/10 flex items-center justify-between">
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-bakery-muted" />
            <Input 
              placeholder="Gider ara..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-12 rounded-2xl border-white/40 bg-white/20 backdrop-blur-sm focus:bg-white/40 h-11 font-bold italic text-sm"
            />
          </div>
        </div>
        <div className="p-0 sm:p-4 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent border-white/20">
                <TableHead className="text-xs font-bold uppercase tracking-widest text-bakery-muted min-w-[150px]">Açıklama</TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-widest text-bakery-muted">Türü</TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-widest text-bakery-muted">Tutar</TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-widest text-bakery-muted min-w-[100px]">Tarih</TableHead>
                <TableHead className="text-right text-xs font-bold uppercase tracking-widest text-bakery-muted">İşlemler</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredExpenses.length > 0 ? (
                filteredExpenses.map((e) => (
                  <TableRow key={e.id} className="group hover:bg-white/30 border-white/10 transition-all duration-300">
                    <TableCell>
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-red-500/10 flex items-center justify-center text-red-600 border border-red-500/20 shadow-sm group-hover:scale-110 transition-transform shrink-0">
                          <ReceiptText className="w-5 h-5 sm:w-6 sm:h-6" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-bakery-dark italic text-sm sm:text-base leading-tight truncate">{e.title}</p>
                          <p className="text-[10px] text-bakery-muted font-bold uppercase tracking-widest opacity-60 mt-1 truncate">{e.notes || 'Not yok'}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="rounded-2xl bg-white/40 text-bakery-muted border-white/60 shadow-sm font-bold text-[10px] uppercase tracking-widest px-3 py-1 capitalize">
                        {e.type}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="font-bold text-bakery-dark italic text-lg tabular-nums">₺{e.amount?.toFixed(2)}</span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 opacity-60">
                        <Calendar className="w-3.5 h-3.5 text-bakery-muted" />
                        <span className="text-[10px] text-bakery-muted font-bold uppercase tracking-widest">
                          {e.date ? format(new Date(e.date), 'd MMM yyyy', { locale: tr }) : '-'}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-3">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={(evt) => {
                            evt.stopPropagation();
                            handleEdit(e);
                          }} 
                          className="hover:bg-bakery-brown/10 text-bakery-brown rounded-xl h-10 w-10 border border-transparent hover:border-bakery-brown/20 transition-all shadow-sm"
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          type="button"
                          onClick={(evt) => {
                            evt.preventDefault();
                            evt.stopPropagation();
                            handleDelete(e.id);
                          }} 
                          className="hover:bg-red-50 text-red-600 rounded-xl h-10 w-10 border border-transparent hover:border-red-100 transition-all shadow-sm bg-white/50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="h-64 text-center">
                    <div className="flex flex-col items-center justify-center text-bakery-muted space-y-4">
                      <div className="w-20 h-20 bg-white/20 rounded-[32px] flex items-center justify-center backdrop-blur-md border border-white/40">
                        <Wallet className="w-10 h-10 opacity-40" />
                      </div>
                      <p className="font-bold italic">Henüz gider kaydı bulunmuyor.</p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
