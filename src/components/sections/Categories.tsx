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
import { Plus, Pencil, Trash2, Search, Layers } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';

export function Categories() {
  const [categories, setCategories] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<any>(null);
  const [formData, setFormData] = useState({ name: '', description: '' });

  useEffect(() => {
    const unsubscribe = GenericService.subscribe('categories', (data) => {
      setCategories(data);
    });
    return () => unsubscribe();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) {
      toast.error('Lütfen bir kategori adı girin.');
      return;
    }

    try {
      if (editingCategory) {
        await GenericService.update('categories', editingCategory.id, formData);
        toast.success('Kategori güncellendi.');
      } else {
        await GenericService.add('categories', formData);
        toast.success('Kategori eklendi.');
      }
      setIsDialogOpen(false);
      setFormData({ name: '', description: '' });
      setEditingCategory(null);
    } catch (error) {
      toast.error('Bir hata oluştu.');
    }
  };

  const handleEdit = (category: any) => {
    setEditingCategory(category);
    setFormData({ name: category.name, description: category.description || '' });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!id) {
      toast.error('ID bulunamadı.');
      return;
    }

    try {
      await GenericService.delete('categories', id);
      toast.success('Kategori silindi.');
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Silinirken bir hata oluştu.');
    }
  };

  const filteredCategories = categories.filter(cat => 
    cat.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-bakery-dark italic">Kategoriler</h2>
          <p className="text-bakery-muted font-bold tracking-widest uppercase text-[10px] opacity-60">Sınıflandırma & Gruplama</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) {
            setEditingCategory(null);
            setFormData({ name: '', description: '' });
          }
        }}>
          <DialogTrigger render={<Button className="bg-bakery-dark hover:bg-black text-white rounded-[20px] sm:rounded-[24px] shadow-2xl shadow-bakery-dark/10 gap-2 sm:gap-4 px-4 sm:px-8 py-3 sm:py-6 h-11 sm:h-auto font-bold text-[10px] sm:text-xs uppercase tracking-[0.2em] transition-all hover:scale-105 active:scale-95" />}>
            <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
            Kategori Ekle
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px] rounded-[32px] glass border-white/60 p-10">
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold text-bakery-dark italic">{editingCategory ? 'Kategoriyi Düzenle' : 'Yeni Kategori'}</DialogTitle>
                <DialogDescription className="text-bakery-muted font-medium">
                  Kategori bilgilerini aşağıya girin.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-6 py-8">
                <div className="grid gap-2">
                  <label htmlFor="name" className="text-xs font-bold uppercase tracking-widest text-bakery-muted ml-1">Kategori Adı</label>
                  <Input 
                    id="name" 
                    value={formData.name} 
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Örn: Süt Ürünleri" 
                    className="rounded-2xl border-white/40 h-12 bg-white/20 backdrop-blur-sm focus:bg-white/40 font-bold"
                  />
                </div>
                <div className="grid gap-2">
                  <label htmlFor="description" className="text-xs font-bold uppercase tracking-widest text-bakery-muted ml-1">Açıklama</label>
                  <Input 
                    id="description" 
                    value={formData.description} 
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Kısa bir açıklama..." 
                    className="rounded-2xl border-white/40 h-12 bg-white/20 backdrop-blur-sm focus:bg-white/40 font-bold"
                  />
                </div>
              </div>
              <DialogFooter className="gap-3">
                <Button type="button" variant="ghost" onClick={() => setIsDialogOpen(false)} className="rounded-2xl font-bold h-12 px-6">İptal</Button>
                <Button type="submit" className="bg-bakery-brown hover:bg-bakery-dark text-white rounded-2xl font-bold h-12 px-8 shadow-lg shadow-bakery-brown/20">Kaydet</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="p-6 border-b border-white/40 bg-white/10">
          <div className="relative max-w-sm">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-bakery-muted" />
            <Input 
              placeholder="Kategori ara..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-12 rounded-2xl border-white/40 bg-white/20 backdrop-blur-sm focus:bg-white/40 h-11 font-bold italic text-sm"
            />
          </div>
        </div>
        <div className="p-4">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent border-white/20">
                <TableHead className="w-[100px] text-xs font-bold uppercase tracking-widest text-bakery-muted">İkon</TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-widest text-bakery-muted">Kategori Adı</TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-widest text-bakery-muted">Açıklama</TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-widest text-bakery-muted">Eklenme Tarihi</TableHead>
                <TableHead className="text-right text-xs font-bold uppercase tracking-widest text-bakery-muted">İşlemler</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCategories.length > 0 ? (
                filteredCategories.map((category) => (
                  <TableRow key={category.id} className="group hover:bg-white/30 border-white/10 transition-all duration-300">
                    <TableCell>
                      <div className="w-12 h-12 rounded-2xl bg-bakery-brown/10 flex items-center justify-center text-bakery-brown group-hover:scale-110 transition-transform shadow-inner">
                        <Layers className="w-6 h-6" />
                      </div>
                    </TableCell>
                    <TableCell className="font-bold text-bakery-dark italic">{category.name}</TableCell>
                    <TableCell className="text-bakery-muted font-medium text-sm">{category.description || '-'}</TableCell>
                    <TableCell className="text-bakery-muted/60 text-[10px] font-bold uppercase tracking-widest">
                      {category.createdAt ? format(category.createdAt.toDate(), 'd MMMM yyyy HH:mm', { locale: tr }) : '-'}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-3">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEdit(category);
                          }} 
                          className="hover:bg-bakery-brown/10 text-bakery-brown rounded-xl h-10 w-10 transition-all shadow-sm border border-transparent hover:border-bakery-brown/20"
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleDelete(category.id);
                          }} 
                          className="hover:bg-red-50 text-red-600 rounded-xl h-10 w-10 transition-all shadow-sm border border-transparent hover:border-red-100 bg-white/50"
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
                        <Layers className="w-10 h-10 opacity-40" />
                      </div>
                      <p className="font-bold italic">Henüz kategori bulunmuyor.</p>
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
