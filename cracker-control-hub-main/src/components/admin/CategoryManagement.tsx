import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Plus, Search, Filter, Trash2, Package, Sparkles } from 'lucide-react';

interface Category {
  id: number;
  name: string;
  description: string;
  enabled: boolean;
  createdAt: Date;
}

export const CategoryManagement = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState('newest');
  const [editingCategoryId, setEditingCategoryId] = useState<number | null>(null);
  
  // Form states
  const [categoryName, setCategoryName] = useState('');
  const [categoryDescription, setCategoryDescription] = useState('');

  const handleSaveCategory = () => {
    if (!categoryName.trim()) return;

    if (editingCategoryId) {
      // Edit existing category
      setCategories(prev => 
        prev.map(category => 
          category.id === editingCategoryId 
            ? { ...category, name: categoryName.trim(), description: categoryDescription.trim() }
            : category
        )
      );
      setEditingCategoryId(null);
    } else {
      // Add new category
      const newCategory: Category = {
        id: Date.now(),
        name: categoryName.trim(),
        description: categoryDescription.trim(),
        enabled: true,
        createdAt: new Date()
      };
      setCategories(prev => [...prev, newCategory]);
    }
    
    // Reset form
    setCategoryName('');
    setCategoryDescription('');
    setIsDialogOpen(false);
  };

  const handleEditCategory = (category: Category) => {
    setEditingCategoryId(category.id);
    setCategoryName(category.name);
    setCategoryDescription(category.description);
    setIsDialogOpen(true);
  };

  const handleDeleteCategory = (id: number) => {
    setCategories(prev => prev.filter(category => category.id !== id));
  };

  const handleToggleEnabled = (id: number) => {
    setCategories(prev => 
      prev.map(category => 
        category.id === id ? { ...category, enabled: !category.enabled } : category
      )
    );
  };

  // Filter and sort categories
  const filteredAndSortedCategories = categories
    .filter(category => 
      category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      category.description.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      switch (sortOrder) {
        case 'az':
          return a.name.localeCompare(b.name);
        case 'za':
          return b.name.localeCompare(a.name);
        case 'oldest':
          return a.createdAt.getTime() - b.createdAt.getTime();
        case 'newest':
        default:
          return b.createdAt.getTime() - a.createdAt.getTime();
      }
    });

  return (
    <Card className="border-0 shadow-festive">
      <CardHeader>
        <CardTitle className="text-xl font-bold text-gradient flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5" />
            <span>📦 Category Management</span>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) {
              setEditingCategoryId(null);
              setCategoryName('');
              setCategoryDescription('');
            }
          }}>
            <DialogTrigger asChild>
              <Button className="flex items-center space-x-2 bg-accent hover:bg-accent/90 text-white">
                <Plus className="w-4 h-4" />
                <span className="text-white">Add Category</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>{editingCategoryId ? 'Edit Category' : 'Add New Category'}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="categoryName">Category Name</Label>
                  <Input
                    id="categoryName"
                    value={categoryName}
                    onChange={(e) => setCategoryName(e.target.value)}
                    placeholder="Enter category name"
                  />
                </div>

                <div>
                  <Label htmlFor="categoryDescription">Description</Label>
                  <Input
                    id="categoryDescription"
                    value={categoryDescription}
                    onChange={(e) => setCategoryDescription(e.target.value)}
                    placeholder="Enter description (optional)"
                  />
                </div>

                <Button 
                  onClick={handleSaveCategory}
                  disabled={!categoryName.trim()}
                  className="w-full"
                >
                  {editingCategoryId ? 'Update Category' : 'Save Category'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Search and Filter Controls */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Search categories..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <Select value={sortOrder} onValueChange={setSortOrder}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="oldest">Oldest First</SelectItem>
                <SelectItem value="az">Alphabetical (A-Z)</SelectItem>
                <SelectItem value="za">Alphabetical (Z-A)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Categories List */}
        {filteredAndSortedCategories.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No categories found. Click "Add Category" to get started.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredAndSortedCategories.map((category) => (
              <div
                key={category.id}
                className="flex items-center justify-between p-4 border rounded-lg bg-background/50"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 mb-2">
                    <h4 className="font-medium text-foreground">{category.name}</h4>
                    <Switch
                      checked={category.enabled}
                      onCheckedChange={() => handleToggleEnabled(category.id)}
                    />
                    <Badge variant={category.enabled ? "default" : "secondary"}>
                      {category.enabled ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  {category.description && (
                    <p className="text-sm text-muted-foreground mb-1">
                      {category.description}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Created {category.createdAt.toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center space-x-2 flex-shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEditCategory(category)}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDeleteCategory(category.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};