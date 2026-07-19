import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Search, 
  Eye, 
  Trash2, 
  Package,
  User,
  Phone,
  MapPin,
  Calendar,
  CreditCard,
  FileText,
  Truck,
  AlertCircle,
  Sparkles,
  Download,
  Mail,
  ShoppingCart,
  ArrowLeft
} from 'lucide-react';
import { exportOrdersOnlyToExcel } from '@/utils/excelExport';
import { useToast } from '@/hooks/use-toast';

interface NewOrdersProps {
  highlightId?: string | number;
}

interface Order {
  id: string;
  date: string;
  customerName: string;
  contactNumber: string;
  transportationStatus: string;
  assignedBy: string;
  paymentStatus: string;
  receiptNo: string;
  boxNumber: string;
  shippingAmount: number;
  shopName: string;
  orderNumber: string;
  products: { name: string; quantity: number; price: number }[];
  totalCost: number;
  buyerEmail: string;
  buyerAddress: string;
  deliveryPoint: string;
  paymentMethod: string;
  remark: string;
  orderStatus: string;
  registeredDate: string;
}

export const NewOrders = ({ highlightId }: NewOrdersProps) => {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isViewingDetail, setIsViewingDetail] = useState(false);

  const [orders, setOrders] = useState<Order[]>([
    {
      id: 'ORD001',
      date: '2024-01-15',
      customerName: 'Rahul Sharma',
      contactNumber: '+91 98765 43210',
      transportationStatus: 'Pending',
      assignedBy: 'Sparkle Fireworks',
      paymentStatus: 'Paid',
      receiptNo: 'RCP001',
      boxNumber: '1',
      shippingAmount: 150,
      shopName: 'Sparkle Fireworks',
      orderNumber: 'ORD001',
      products: [
        { name: 'Premium Sparklers', quantity: 5, price: 200 },
        { name: 'Flower Pots', quantity: 3, price: 150 }
      ],
      totalCost: 1150,
      buyerEmail: 'rahul@email.com',
      buyerAddress: '123 MG Road, Mumbai, Maharashtra 400001',
      deliveryPoint: 'Home Delivery',
      paymentMethod: 'UPI',
      remark: 'Handle with care - fragile items',
      orderStatus: 'Not Yet Called',
      registeredDate: '2024-01-10'
    },
    {
      id: 'ORD002',
      date: '2024-01-14',
      customerName: 'Priya Patel',
      contactNumber: '+91 87654 32109',
      transportationStatus: 'Packaged',
      assignedBy: 'Diwali Delights',
      paymentStatus: 'Unpaid',
      receiptNo: 'RCP002',
      boxNumber: '2',
      shippingAmount: 200,
      shopName: 'Diwali Delights',
      orderNumber: 'ORD002',
      products: [
        { name: 'Rocket Items', quantity: 10, price: 300 },
        { name: 'Chakkar Crackers', quantity: 5, price: 250 }
      ],
      totalCost: 3250,
      buyerEmail: 'priya@email.com',
      buyerAddress: '456 Park Street, Delhi, NCR 110001',
      deliveryPoint: 'Shop Pickup',
      paymentMethod: 'Cash on Delivery',
      remark: 'Customer prefers evening delivery',
      orderStatus: 'Called',
      registeredDate: '2024-01-08'
    },
    {
      id: 'ORD003',
      date: '2024-01-13',
      customerName: 'Amit Patel',
      contactNumber: '+91 76543 21098',
      transportationStatus: 'Delivered',
      assignedBy: 'Festival Fireworks',
      paymentStatus: 'Paid',
      receiptNo: 'RCP003',
      boxNumber: '3',
      shippingAmount: 120,
      shopName: 'Festival Fireworks',
      orderNumber: 'ORD003',
      products: [
        { name: 'Ground Spinners', quantity: 8, price: 180 },
        { name: 'Aerial Shots', quantity: 4, price: 400 }
      ],
      totalCost: 2040,
      buyerEmail: 'amit@hotmail.com',
      buyerAddress: '789 Garden Road, Pune, Maharashtra 411001',
      deliveryPoint: 'Home Delivery',
      paymentMethod: 'Credit Card',
      remark: 'Special occasion - anniversary celebration',
      orderStatus: 'Confirmed',
      registeredDate: '2024-01-05'
    }
  ]);

  // Handle highlighting when highlightId is provided
  useEffect(() => {
    if (highlightId) {
      const element = document.getElementById(`order-${highlightId}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        element.classList.add('ring-2', 'ring-orange-500', 'ring-opacity-75');
        setTimeout(() => {
          element.classList.remove('ring-2', 'ring-orange-500', 'ring-opacity-75');
        }, 3000);
      }
    }
  }, [highlightId]);

  const filteredOrders = orders.filter(order =>
    order.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.assignedBy.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.contactNumber.includes(searchTerm)
  );

  const handleDeleteOrder = (orderId: string) => {
    if (window.confirm('Are you sure you want to delete this order?')) {
      setOrders(orders.filter(order => order.id !== orderId));
      toast({
        title: "Success",
        description: "Order deleted successfully!"
      });
    }
  };

  const updateOrderStatus = (orderId: string, newStatus: string) => {
    setOrders(orders.map(order => 
      order.id === orderId ? { ...order, orderStatus: newStatus } : order
    ));
    toast({
      title: "Status Updated",
      description: `Order status changed to "${newStatus}"`
    });
  };

  const getOrderStatusColor = (status: string) => {
    switch (status) {
      case 'Called': return 'bg-blue-100 text-blue-800';
      case 'Not Yet Called': return 'bg-orange-100 text-orange-800';
      case 'Confirmed': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleExportToExcel = () => {
    exportOrdersOnlyToExcel(orders);
    toast({
      title: "Success",
      description: "Orders data exported to Excel successfully!"
    });
  };

  const handleViewDetail = (order: Order) => {
    setSelectedOrder(order);
    setIsViewingDetail(true);
  };

  // Calculate customer aggregates for detail view
  const getCustomerStats = (customerName: string) => {
    const customerOrders = orders.filter(o => o.customerName === customerName);
    const totalOrders = customerOrders.length;
    const totalAmountSpent = customerOrders.reduce((sum, o) => sum + o.totalCost, 0);
    return { totalOrders, totalAmountSpent };
  };

  return (
    <ScrollArea className="h-full">
      <div className="space-y-4 sm:space-y-6 animate-fade-in p-3 sm:p-6">
      {/* Header */}
      <div className="gradient-warm rounded-lg p-3 sm:p-6 border border-border">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Package className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-xl sm:text-3xl font-bold text-gradient">Order Management 📦</h1>
              <p className="text-muted-foreground text-xs sm:text-base">Track and manage all customer orders</p>
            </div>
          </div>
          <Button
            onClick={handleExportToExcel}
            size="sm"
            className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white w-full sm:w-auto"
          >
            <Download className="w-4 h-4" />
            Download as Excel
          </Button>
        </div>
      </div>

      {/* Search */}
      <Card className="border-border/50">
        <CardContent className="p-3 sm:p-6">
          <div className="flex items-center space-x-2">
            <Search className="w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Search by customer name, order ID, vendor, or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1"
            />
          </div>
        </CardContent>
      </Card>

      {/* Orders Table - Minimal List View */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="w-5 h-5" />
            Orders List ({filteredOrders.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Mobile Card View */}
          <div className="block sm:hidden space-y-3">
            {filteredOrders.map((order) => (
              <div
                key={order.id}
                id={`order-${order.id}`}
                className="border rounded-lg p-3 space-y-2 bg-background"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-muted-foreground" />
                    <span className="font-medium text-sm">{order.customerName}</span>
                  </div>
                  <Badge className={`text-xs ${getOrderStatusColor(order.orderStatus)}`}>{order.orderStatus}</Badge>
                </div>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Phone className="w-3 h-3" />
                  {order.contactNumber}
                </div>
                <div className="text-xs text-muted-foreground">
                  <span className="font-medium">Vendor:</span> {order.assignedBy}
                </div>
                <div className="text-xs text-muted-foreground">
                  <span className="font-medium">Products:</span>{' '}
                  {order.products.map(p => p.name).join(', ')}
                </div>
                <div className="flex items-center justify-between pt-2 border-t">
                  <Select
                    value={order.orderStatus}
                    onValueChange={(value) => updateOrderStatus(order.id, value)}
                  >
                    <SelectTrigger className="w-32 h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Called">Called</SelectItem>
                      <SelectItem value="Not Yet Called">Not Yet Called</SelectItem>
                      <SelectItem value="Confirmed">Confirmed</SelectItem>
                    </SelectContent>
                  </Select>
                  <div className="flex gap-1">
                    <Button variant="outline" size="sm" className="h-8 w-8 p-0" onClick={() => handleViewDetail(order)}>
                      <Eye className="w-3.5 h-3.5" />
                    </Button>
                    <Button variant="outline" size="sm" className="h-8 w-8 p-0 hover:bg-destructive hover:text-white" onClick={() => handleDeleteOrder(order.id)}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table View */}
          <div className="hidden sm:block overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer Name</TableHead>
                  <TableHead>Mobile Number</TableHead>
                  <TableHead>Vendor</TableHead>
                  <TableHead>Ordered Product</TableHead>
                  <TableHead>Order Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.map((order) => (
                  <TableRow
                    key={order.id}
                    id={`order-desktop-${order.id}`}
                    className="hover:bg-muted/50 cursor-pointer"
                  >
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-muted-foreground" />
                        <span className="font-medium">{order.customerName}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Phone className="w-4 h-4 text-muted-foreground" />
                        {order.contactNumber}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm">{order.assignedBy}</span>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {order.products.map((p, idx) => (
                          <span key={idx}>
                            {p.name}{idx < order.products.length - 1 ? ', ' : ''}
                          </span>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={order.orderStatus}
                        onValueChange={(value) => updateOrderStatus(order.id, value)}
                      >
                        <SelectTrigger className="w-36">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Called">Called</SelectItem>
                          <SelectItem value="Not Yet Called">Not Yet Called</SelectItem>
                          <SelectItem value="Confirmed">Confirmed</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" onClick={() => handleViewDetail(order)} className="hover:bg-primary hover:text-white">
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => handleDeleteOrder(order.id)} className="hover:bg-destructive hover:text-white">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {filteredOrders.length === 0 && (
            <div className="text-center py-8">
              <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-lg font-medium text-muted-foreground">No orders found</p>
              <p className="text-sm text-muted-foreground">Try adjusting your search criteria</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Detailed Customer & Order View Dialog */}
      <Dialog open={isViewingDetail} onOpenChange={setIsViewingDetail}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="w-5 h-5" />
              Customer & Order Details - {selectedOrder?.id}
            </DialogTitle>
          </DialogHeader>
          
          {selectedOrder && (
            <div className="space-y-6">
              {/* Customer Information */}
              <Card className="border-border/50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <User className="w-5 h-5" />
                    Customer Information
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Customer Name</label>
                        <p className="font-medium">{selectedOrder.customerName}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Mobile Number</label>
                        <p className="font-medium flex items-center gap-1">
                          <Phone className="w-4 h-4 text-muted-foreground" />
                          {selectedOrder.contactNumber}
                        </p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Email</label>
                        <p className="font-medium flex items-center gap-1">
                          <Mail className="w-4 h-4 text-muted-foreground" />
                          {selectedOrder.buyerEmail}
                        </p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Vendor</label>
                        <p className="font-medium">{selectedOrder.assignedBy}</p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Registered Date</label>
                        <p className="font-medium flex items-center gap-1">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          {selectedOrder.registeredDate}
                        </p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Total Orders</label>
                        <p className="font-bold text-lg text-primary">
                          {getCustomerStats(selectedOrder.customerName).totalOrders}
                        </p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Total Amount Spent</label>
                        <p className="font-bold text-lg text-green-600">
                          ₹{getCustomerStats(selectedOrder.customerName).totalAmountSpent}
                        </p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Current Status</label>
                        <Badge className={getOrderStatusColor(selectedOrder.orderStatus)}>
                          {selectedOrder.orderStatus}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Products Ordered */}
              <Card className="border-border/50">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <ShoppingCart className="w-5 h-5" />
                    Ordered Products
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Product Name</TableHead>
                        <TableHead>Quantity</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>Total</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedOrder.products.map((product, index) => (
                        <TableRow key={index}>
                          <TableCell className="font-medium">{product.name}</TableCell>
                          <TableCell>{product.quantity}</TableCell>
                          <TableCell>₹{product.price}</TableCell>
                          <TableCell className="font-medium">₹{product.quantity * product.price}</TableCell>
                        </TableRow>
                      ))}
                      <TableRow className="bg-muted/30">
                        <TableCell colSpan={3} className="font-bold text-right">Grand Total:</TableCell>
                        <TableCell className="font-bold text-primary">₹{selectedOrder.totalCost}</TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              {/* Actions */}
              <Card className="border-border/50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Sparkles className="w-5 h-5" />
                    Actions
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-3">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">Update Status:</span>
                      <Select 
                        value={selectedOrder.orderStatus} 
                        onValueChange={(value) => {
                          updateOrderStatus(selectedOrder.id, value);
                          setSelectedOrder({ ...selectedOrder, orderStatus: value });
                        }}
                      >
                        <SelectTrigger className="w-40">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Called">Called</SelectItem>
                          <SelectItem value="Not Yet Called">Not Yet Called</SelectItem>
                          <SelectItem value="Confirmed">Confirmed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(`tel:${selectedOrder.contactNumber.replace(/\s/g, '')}`, '_self')}
                      className="border-green-300 text-green-600 hover:bg-green-50"
                    >
                      <Phone className="w-4 h-4 mr-1" />
                      Contact Customer
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(`mailto:${selectedOrder.buyerEmail}`, '_self')}
                      className="border-blue-300 text-blue-600 hover:bg-blue-50"
                    >
                      <Mail className="w-4 h-4 mr-1" />
                      Email Customer
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Additional Order Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="border-border/50">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <CreditCard className="w-5 h-5" />
                      Payment Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Payment Method</label>
                      <p className="font-medium">{selectedOrder.paymentMethod}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Payment Status</label>
                      <Badge className={selectedOrder.paymentStatus === 'Paid' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                        {selectedOrder.paymentStatus}
                      </Badge>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Shipping Amount</label>
                      <p className="font-medium">₹{selectedOrder.shippingAmount}</p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-border/50">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <FileText className="w-5 h-5" />
                      Additional Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Delivery Address</label>
                      <p className="font-medium">{selectedOrder.buyerAddress}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Delivery Point</label>
                      <p className="font-medium">{selectedOrder.deliveryPoint}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Remark</label>
                      <p className="font-medium">{selectedOrder.remark}</p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Delete Button */}
              <div className="flex justify-end pt-4 border-t">
                <Button
                  variant="destructive"
                  onClick={() => {
                    handleDeleteOrder(selectedOrder.id);
                    setIsViewingDetail(false);
                  }}
                  className="flex items-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete Order
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
      </div>
    </ScrollArea>
  );
};
