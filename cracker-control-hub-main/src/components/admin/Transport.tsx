
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Truck, 
  Plus, 
  Search, 
  Filter, 
  Eye, 
  Edit3, 
  MapPin, 
  Package,
  Phone,
  User,
  Calendar,
  CreditCard,
  CheckCircle,
  Clock,
  AlertCircle,
  Trash2
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getDistrictNames, getPickupPoints } from '@/data/tamilNaduDistricts';

interface DeliveryBreakdown {
  id: string;
  destination: string;
  routeName: string;
  packagesAssigned: number;
  customerName: string;
  district: string;
  pickupPoint: string;
  dropPoint: string;
  chargesAmount: number;
  paymentMethod: string;
  paymentStatus: 'Paid' | 'Unpaid';
}

interface TransportOrder {
  id: string;
  orderId: string;
  vehicleName: string;
  vehicleNumber: string;
  driverName: string;
  driverContact: string;
  cleanerContact: string;
  district: string;
  pickupPoint: string;
  dropOffPoints: string[];
  paymentMethod: string;
  paymentStatus: 'Paid' | 'Unpaid';
  status: 'Pending' | 'Packaged' | 'In Transit' | 'Delivered';
  totalCartons: number;
  deliveries: DeliveryBreakdown[];
  createdDate: string;
  totalPackages: number;
}

// Initialize with localStorage data if available
const getStoredOrders = (): TransportOrder[] => {
  try {
    const stored = localStorage.getItem('crackers_craze_transport_orders');
    return stored ? JSON.parse(stored) : [
      {
        id: '1',
        orderId: 'TRN001',
        vehicleName: 'Mini Truck',
        vehicleNumber: 'TN01AB1234',
        driverName: 'Rajesh Kumar',
        driverContact: '9876543210',
        cleanerContact: '9876543211',
        district: 'Chennai',
        pickupPoint: 'Koyambedu',
        dropOffPoints: ['T. Nagar', 'Adyar'],
        paymentMethod: 'Card',
        paymentStatus: 'Paid',
        status: 'In Transit',
        totalCartons: 50,
        deliveries: [
          {
            id: '1',
            destination: 'Chennai',
            routeName: 'Chennai Route',
            packagesAssigned: 25,
            customerName: 'Priya Sharma',
            district: 'Chennai',
            pickupPoint: 'Koyambedu',
            dropPoint: 'T. Nagar',
            chargesAmount: 1500,
            paymentMethod: 'Card',
            paymentStatus: 'Paid'
          }
        ],
        createdDate: '2024-01-15',
        totalPackages: 25
      }
    ];
  } catch {
    return [];
  }
};

export const Transport = () => {
  const { toast } = useToast();
  const [orders, setOrders] = useState<TransportOrder[]>(getStoredOrders());

  // Save to localStorage whenever orders change
  const saveOrders = (newOrders: TransportOrder[]) => {
    setOrders(newOrders);
    localStorage.setItem('crackers_craze_transport_orders', JSON.stringify(newOrders));
  };

  // Form states
  const [isAddingOrder, setIsAddingOrder] = useState(false);
  const [isEditingOrder, setIsEditingOrder] = useState(false);
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
  const [vehicleName, setVehicleName] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [driverName, setDriverName] = useState('');
  const [driverContact, setDriverContact] = useState('');
  const [cleanerContact, setCleanerContact] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedPickupPoint, setSelectedPickupPoint] = useState('');
  const [selectedDropOffPoints, setSelectedDropOffPoints] = useState<string[]>([]);
  const [totalCartons, setTotalCartons] = useState(0);

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [paymentFilter, setPaymentFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const vehicleTypes = ['Van', 'Mini Truck', 'Lorry', 'Pickup', 'Container'];
  const dropOffPoints = ['T. Nagar', 'Adyar', 'Velachery', 'Tambaram', 'Anna Nagar', 'Porur', 'OMR', 'ECR', 'Chrompet', 'Guindy'];
  const districts = getDistrictNames();

  // Delivery breakdown functions removed as per requirements

  const validateForm = () => {
    // Basic required fields
    if (!vehicleName.trim() || !vehicleNumber.trim() || !driverName.trim() || !driverContact.trim() || !cleanerContact.trim() || !selectedDistrict.trim() || !selectedPickupPoint.trim() || selectedDropOffPoints.length === 0) {
      toast({
        title: "Validation Error",
        description: "Please fill all required fields",
        variant: "destructive"
      });
      return false;
    }

    // Validate driver contact
    if (!/^\d{10}$/.test(driverContact.trim())) {
      toast({
        title: "Validation Error",
        description: "Driver contact must be a 10-digit number",
        variant: "destructive"
      });
      return false;
    }

    // Check total cartons
    if (totalCartons <= 0) {
      toast({
        title: "Validation Error",
        description: "Total cartons must be greater than 0",
        variant: "destructive"
      });
      return false;
    }

    // Delivery breakdown validations removed per requirements
    return true;
  };

  const resetForm = () => {
    setVehicleName('');
    setVehicleNumber('');
    setDriverName('');
    setDriverContact('');
    setCleanerContact('');
    setSelectedDistrict('');
    setSelectedPickupPoint('');
    setSelectedDropOffPoints([]);
    setTotalCartons(0);
    setEditingOrderId(null);
  };

  const submitOrder = () => {
    if (!validateForm()) return;

    const totalPackages = totalCartons;
    
    if (isEditingOrder && editingOrderId) {
      // Update existing order
      const updatedOrders = orders.map(order => 
        order.id === editingOrderId ? {
          ...order,
          vehicleName,
          vehicleNumber,
          driverName,
          driverContact,
          cleanerContact,
          district: selectedDistrict,
          pickupPoint: selectedPickupPoint,
          dropOffPoints: selectedDropOffPoints,
          totalCartons,
          deliveries: [],
          totalPackages
        } : order
      );
      saveOrders(updatedOrders);
      toast({
        title: "Success",
        description: "Transport order updated successfully!"
      });
    } else {
      // Create new order
      const newOrder: TransportOrder = {
        id: Date.now().toString(),
        orderId: `TRN${String(orders.length + 1).padStart(3, '0')}`,
        vehicleName,
        vehicleNumber,
        driverName,
        driverContact,
        cleanerContact,
        district: selectedDistrict,
        pickupPoint: selectedPickupPoint,
        dropOffPoints: selectedDropOffPoints,
        paymentMethod: 'Cash',
        paymentStatus: 'Unpaid',
        status: 'Pending',
        totalCartons,
        deliveries: [],
        createdDate: new Date().toISOString().split('T')[0],
        totalPackages
      };
      saveOrders([...orders, newOrder]);
      toast({
        title: "Success",
        description: `Transport order ${newOrder.orderId} created successfully!`
      });
    }

    resetForm();
    setIsAddingOrder(false);
    setIsEditingOrder(false);
  };

  const editOrder = (order: TransportOrder) => {
    setVehicleName(order.vehicleName);
    setVehicleNumber(order.vehicleNumber);
    setDriverName(order.driverName);
    setDriverContact(order.driverContact);
    setCleanerContact(order.cleanerContact);
    setSelectedDistrict(order.district);
    setSelectedPickupPoint(order.pickupPoint);
    setSelectedDropOffPoints(order.dropOffPoints || []);
    setTotalCartons(order.totalCartons);
    setEditingOrderId(order.id);
    setIsEditingOrder(true);
    setIsAddingOrder(true);
  };

  const deleteOrder = (orderId: string) => {
    const updatedOrders = orders.filter(order => order.id !== orderId);
    saveOrders(updatedOrders);
    toast({
      title: "Success",
      description: "Transport order deleted successfully!"
    });
  };

  const updateOrderStatus = (orderId: string, newStatus: 'Pending' | 'Packaged' | 'In Transit' | 'Delivered') => {
    const updatedOrders = orders.map(order => 
      order.id === orderId ? { ...order, status: newStatus } : order
    );
    saveOrders(updatedOrders);
    toast({
      title: "Status Updated",
      description: `Order status changed to ${newStatus}`
    });
  };

  const updatePaymentStatus = (orderId: string, deliveryId: string, paymentStatus: 'Paid' | 'Unpaid') => {
    const updatedOrders = orders.map(order => 
      order.id === orderId ? {
        ...order,
        deliveries: order.deliveries.map(delivery =>
          delivery.id === deliveryId ? { ...delivery, paymentStatus } : delivery
        )
      } : order
    );
    saveOrders(updatedOrders);
    toast({
      title: "Payment Status Updated",
      description: `Payment marked as ${paymentStatus}`
    });
  };

  // Filter orders
  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.orderId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.driverName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || order.status === statusFilter;
    
    // Fix payment filtering logic
    let matchesPayment = true;
    if (paymentFilter === 'Paid') {
      matchesPayment = order.deliveries.every(d => d.paymentStatus === 'Paid');
    } else if (paymentFilter === 'Unpaid') {
      matchesPayment = order.deliveries.some(d => d.paymentStatus === 'Unpaid');
    }
    // If paymentFilter is 'All', matchesPayment remains true
    
    return matchesSearch && matchesStatus && matchesPayment;
  });

  // Pagination
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
  const paginatedOrders = filteredOrders.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getStatusBadge = (status: string) => {
    const variants = {
      'Pending': 'bg-orange-100 text-orange-800',
      'Packaged': 'bg-blue-100 text-blue-800',
      'In Transit': 'bg-yellow-100 text-yellow-800',
      'Delivered': 'bg-green-100 text-green-800'
    };
    return variants[status as keyof typeof variants] || 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Pending': return <AlertCircle className="w-4 h-4" />;
      case 'Packaged': return <Package className="w-4 h-4" />;
      case 'In Transit': return <Clock className="w-4 h-4" />;
      case 'Delivered': return <CheckCircle className="w-4 h-4" />;
      default: return <AlertCircle className="w-4 h-4" />;
    }
  };

  return (
    <ScrollArea className="h-full">
      <div className="flex flex-col bg-gradient-to-br from-orange-50 to-red-50">
      {/* Header */}
      <div className="flex-shrink-0 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white p-3 sm:p-6 shadow-lg border-l-4 border-orange-500">
        <div className="flex items-center space-x-3">
          <div className="p-2 sm:p-3 bg-orange-100 rounded-lg">
            <Truck className="w-6 h-6 sm:w-8 sm:h-8 text-orange-600" />
          </div>
          <div>
            <h1 className="text-lg sm:text-2xl font-bold text-gray-800">🚛 Transport Management</h1>
            <p className="text-xs sm:text-base text-gray-600">Manage deliveries, vehicles & tracking</p>
          </div>
        </div>
        
        <Button 
          onClick={() => {
            resetForm();
            setIsAddingOrder(true);
          }}
          className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded-lg flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add Transporter</span>
        </Button>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-auto p-3 sm:p-6 space-y-4 sm:space-y-6">
        {/* Search and Filters */}
        <div className="bg-white p-3 sm:p-4 rounded-lg shadow-md">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
              <Input
                placeholder="Search orders, drivers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2"
            >
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Packaged">Packaged</option>
              <option value="In Transit">In Transit</option>
              <option value="Delivered">Delivered</option>
            </select>

            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2"
            >
              <option value="All">All Payments</option>
              <option value="Paid">Paid</option>
              <option value="Unpaid">Unpaid</option>
            </select>

            <select
              value={itemsPerPage}
              onChange={(e) => setItemsPerPage(Number(e.target.value))}
              className="border border-gray-300 rounded-md px-3 py-2"
            >
              <option value={10}>10 per page</option>
              <option value={25}>25 per page</option>
              <option value={50}>50 per page</option>
            </select>
          </div>
        </div>

        {/* Orders Table */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-orange-50">
                <TableHead>Order ID</TableHead>
                <TableHead>Driver Name</TableHead>
                <TableHead>Vehicle No.</TableHead>
                <TableHead>Route Name</TableHead>
                <TableHead>Packages</TableHead>
                <TableHead>Payment Status</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedOrders.map((order) => (
                <TableRow key={order.id} className="hover:bg-orange-25">
                  <TableCell className="font-medium">{order.orderId}</TableCell>
                  <TableCell>{order.driverName}</TableCell>
                  <TableCell>{order.vehicleNumber}</TableCell>
                  <TableCell>{order.deliveries[0]?.routeName || 'Multiple Routes'}</TableCell>
                  <TableCell>{order.totalPackages}</TableCell>
                  <TableCell>
                    <Badge className={order.deliveries.every(d => d.paymentStatus === 'Paid') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                      {order.deliveries.every(d => d.paymentStatus === 'Paid') ? 'Paid' : 'Unpaid'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(order.status)}
                      <Badge className={getStatusBadge(order.status)}>
                        {order.status}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell>{order.createdDate}</TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            <Eye className="w-4 h-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>Order Details - {order.orderId}</DialogTitle>
                          </DialogHeader>
                          <OrderDetailsModal 
                            order={order}
                            onStatusUpdate={updateOrderStatus}
                            onPaymentUpdate={updatePaymentStatus}
                          />
                        </DialogContent>
                      </Dialog>
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => editOrder(order)}
                        className="border-orange-300 text-orange-600 hover:bg-orange-50"
                      >
                        <Edit3 className="w-4 h-4" />
                      </Button>
                      
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-red-300 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Transport Order</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete order {order.orderId}? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => deleteOrder(order.id)}>
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          
          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center p-4 border-t">
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>
                <span className="px-3 py-1 text-sm">
                  Page {currentPage} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Create/Edit Order Modal */}
      <Dialog open={isAddingOrder} onOpenChange={setIsAddingOrder}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {isEditingOrder ? 'Edit Transporter' : 'Add Transporter'}
            </DialogTitle>
          </DialogHeader>
          <CreateOrderForm 
            vehicleName={vehicleName}
            setVehicleName={setVehicleName}
            vehicleNumber={vehicleNumber}
            setVehicleNumber={setVehicleNumber}
            driverName={driverName}
            setDriverName={setDriverName}
            driverContact={driverContact}
            setDriverContact={setDriverContact}
            cleanerContact={cleanerContact}
            setCleanerContact={setCleanerContact}
            selectedDistrict={selectedDistrict}
            setSelectedDistrict={setSelectedDistrict}
            selectedPickupPoint={selectedPickupPoint}
            setSelectedPickupPoint={setSelectedPickupPoint}
            selectedDropOffPoints={selectedDropOffPoints}
            setSelectedDropOffPoints={setSelectedDropOffPoints}
            totalCartons={totalCartons}
            setTotalCartons={setTotalCartons}
            submitOrder={submitOrder}
            vehicleTypes={vehicleTypes}
            dropOffPoints={dropOffPoints}
            districts={districts}
            isEditing={isEditingOrder}
          />
        </DialogContent>
      </Dialog>
      </div>
    </ScrollArea>
  );
};

// Order Details Modal Component
const OrderDetailsModal = ({ order, onStatusUpdate, onPaymentUpdate }: {
  order: TransportOrder;
  onStatusUpdate: (orderId: string, status: 'Pending' | 'Packaged' | 'In Transit' | 'Delivered') => void;
  onPaymentUpdate: (orderId: string, deliveryId: string, paymentStatus: 'Paid' | 'Unpaid') => void;
}) => {
  return (
    <div className="space-y-6">
      {/* Vehicle Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-orange-50 rounded-lg">
        <div>
          <h3 className="font-semibold text-gray-700 mb-2">Vehicle Details</h3>
          <p><strong>Name:</strong> {order.vehicleName}</p>
          <p><strong>Number:</strong> {order.vehicleNumber}</p>
          <p><strong>Total Cartons:</strong> {order.totalCartons}</p>
        </div>
        <div>
          <h3 className="font-semibold text-gray-700 mb-2">Driver Details</h3>
          <p><strong>Name:</strong> {order.driverName}</p>
          <p><strong>Contact:</strong> {order.driverContact}</p>
          <div className="mt-2">
            <label className="block text-sm font-medium mb-1">Status:</label>
            <select
              value={order.status}
              onChange={(e) => onStatusUpdate(order.id, e.target.value as any)}
              className="border border-gray-300 rounded px-2 py-1"
            >
              <option value="Pending">Pending</option>
              <option value="Packaged">Packaged</option>
              <option value="In Transit">In Transit</option>
              <option value="Delivered">Delivered</option>
            </select>
          </div>
        </div>
      </div>

      {/* Deliveries */}
      <div>
        <h3 className="font-semibold text-gray-700 mb-4">Delivery Details</h3>
        {order.deliveries.map((delivery, index) => (
          <div key={delivery.id} className="border rounded-lg p-4 mb-4 bg-white">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <p><strong>Customer:</strong> {delivery.customerName}</p>
                <p><strong>District:</strong> {delivery.district}</p>
                <p><strong>Route:</strong> {delivery.routeName}</p>
              </div>
              <div>
                <p><strong>Pickup:</strong> {delivery.pickupPoint}</p>
                <p><strong>Drop Point:</strong> {delivery.dropPoint}</p>
                <p><strong>Packages:</strong> {delivery.packagesAssigned}</p>
              </div>
              <div>
                <p><strong>Amount:</strong> ₹{delivery.chargesAmount}</p>
                <p><strong>Method:</strong> {delivery.paymentMethod}</p>
                <div className="mt-2">
                  <label className="block text-sm font-medium mb-1">Payment:</label>
                  <select
                    value={delivery.paymentStatus}
                    onChange={(e) => onPaymentUpdate(order.id, delivery.id, e.target.value as any)}
                    className="border border-gray-300 rounded px-2 py-1"
                  >
                    <option value="Unpaid">Unpaid</option>
                    <option value="Paid">Paid</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Create Order Form Component with Enhanced Number Input
const CreateOrderForm = ({ ...props }: any) => {
  // Enhanced number input handler with proper manual typing support
  const handleNumberInputChange = (value: string, setter: (value: number) => void) => {
    // Handle empty string - set to 0
    if (value === '' || value === '0') {
      setter(0);
      return;
    }
    
    // Remove any non-digit characters
    const cleanValue = value.replace(/\D/g, '');
    
    // If clean value is empty after removing non-digits, set to 0
    if (cleanValue === '') {
      setter(0);
      return;
    }
    
    // Convert to number and update
    const numValue = parseInt(cleanValue, 10);
    if (!isNaN(numValue)) {
      setter(numValue);
    }
  };

  // Handle focus - select all text for easy replacement
  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.select();
  };

  // Handle key events for better UX
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, setter: (value: number) => void) => {
    // Allow backspace, delete, tab, escape, enter, and arrow keys
    if ([8, 9, 27, 13, 46, 37, 38, 39, 40].includes(e.keyCode) ||
        // Allow Ctrl+A, Ctrl+C, Ctrl+V, Ctrl+X
        (e.keyCode === 65 && e.ctrlKey) ||
        (e.keyCode === 67 && e.ctrlKey) ||
        (e.keyCode === 86 && e.ctrlKey) ||
        (e.keyCode === 88 && e.ctrlKey)) {
      return;
    }
    
    // Ensure that it's a number
    if ((e.shiftKey || (e.keyCode < 48 || e.keyCode > 57)) && (e.keyCode < 96 || e.keyCode > 105)) {
      e.preventDefault();
    }
    
    // Special handling for backspace on selected text or empty field
    if (e.keyCode === 8) {
      const input = e.target as HTMLInputElement;
      if (input.selectionStart === 0 && input.selectionEnd === input.value.length) {
        e.preventDefault();
        setter(0);
        setTimeout(() => {
          input.value = '';
        }, 0);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Vehicle Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Vehicle Name <span className="text-red-500">*</span></label>
          <Input
            value={props.vehicleName}
            onChange={(e) => props.setVehicleName(e.target.value)}
            placeholder="Vehicle name"
            className="focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            required
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Vehicle Number <span className="text-red-500">*</span></label>
          <Input
            value={props.vehicleNumber}
            onChange={(e) => props.setVehicleNumber(e.target.value)}
            placeholder="TN01AB1234"
            className="focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Driver Name <span className="text-red-500">*</span></label>
          <Input
            value={props.driverName}
            onChange={(e) => props.setDriverName(e.target.value)}
            placeholder="Driver name"
            className="focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Driver Contact No <span className="text-red-500">*</span></label>
          <Input
            value={props.driverContact}
            onChange={(e) => props.setDriverContact(e.target.value)}
            placeholder="10-digit mobile number"
            pattern="[0-9]{10}"
            maxLength={10}
            className="focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Cleaner Contact No <span className="text-red-500">*</span></label>
          <Input
            value={props.cleanerContact}
            onChange={(e) => props.setCleanerContact(e.target.value)}
            placeholder="10-digit mobile number"
            pattern="[0-9]{10}"
            maxLength={10}
            className="focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">District <span className="text-red-500">*</span></label>
          <select
            value={props.selectedDistrict}
            onChange={(e) => {
              props.setSelectedDistrict(e.target.value);
              props.setSelectedPickupPoint(''); // Reset pickup point when district changes
            }}
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            required
          >
            <option value="">Select District</option>
            {props.districts.map((district: string) => (
              <option key={district} value={district}>{district}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Pickup Point <span className="text-red-500">*</span></label>
          <select
            value={props.selectedPickupPoint}
            onChange={(e) => props.setSelectedPickupPoint(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            disabled={!props.selectedDistrict}
            required
          >
            <option value="">Select Pickup Point</option>
            {props.selectedDistrict && getPickupPoints(props.selectedDistrict).map((point: string) => (
              <option key={point} value={point}>{point}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Drop Off Points <span className="text-red-500">*</span></label>
          <div className="border border-gray-300 rounded-md px-3 py-2 max-h-32 overflow-y-auto bg-white">
            {props.dropOffPoints.map((point: string) => (
              <label key={point} className="flex items-center space-x-2 py-1">
                <input
                  type="checkbox"
                  checked={props.selectedDropOffPoints.includes(point)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      props.setSelectedDropOffPoints([...props.selectedDropOffPoints, point]);
                    } else {
                      props.setSelectedDropOffPoints(props.selectedDropOffPoints.filter((p: string) => p !== point));
                    }
                  }}
                  className="form-checkbox h-4 w-4 text-orange-600"
                />
                <span className="text-sm">{point}</span>
              </label>
            ))}
          </div>
          <p className="text-xs text-gray-500 mt-1">Select one or more drop-off points</p>
        </div>

      </div>

      {/* Delivery breakdown removed as per requirements */}

      {/* Submit Button */}
      <div className="flex justify-end space-x-4 pt-4 border-t">
        <Button
          onClick={() => {
            props.setVehicleName('');
            props.setVehicleNumber('');
            props.setDriverName('');
            props.setDriverContact('');
            props.setCleanerContact('');
            props.setSelectedDistrict('');
            props.setSelectedPickupPoint('');
            props.setSelectedDropOffPoints([]);
            props.setTotalCartons(0);
          }}
          variant="outline"
          className="border-gray-300 text-gray-600 hover:bg-gray-50"
        >
          Reset Form
        </Button>
        <Button
          onClick={props.submitOrder}
          className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2"
        >
          {props.isEditing ? 'Update Transport Order' : 'Create Transport Order'}
        </Button>
      </div>
    </div>
  );
};
