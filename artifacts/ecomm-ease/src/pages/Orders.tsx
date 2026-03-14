import { MainLayout } from "@/components/layout/MainLayout";
import { useListOrders } from "@workspace/api-client-react";
import { format } from "date-fns";
import { Package, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Orders() {
  const { data, isLoading } = useListOrders();

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'delivered': return "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800";
      case 'shipped': return "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800";
      case 'processing': return "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800";
      case 'cancelled': return "bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800";
      default: return "bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700";
    }
  };

  return (
    <MainLayout>
      <div className="bg-secondary/30 py-8 border-b border-border/50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-display font-bold text-foreground">Your Orders</h1>
          <p className="text-muted-foreground mt-2">Track and manage your recent purchases.</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {isLoading ? (
          <div className="space-y-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-40 bg-secondary animate-pulse rounded-3xl" />
            ))}
          </div>
        ) : !data || data.orders.length === 0 ? (
          <div className="text-center py-20 bg-card rounded-3xl border border-border/50 shadow-sm">
            <Package className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
            <h3 className="text-xl font-bold font-display text-foreground">No orders yet</h3>
            <p className="text-muted-foreground mt-2">When you place an order, it will appear here.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {data.orders.map((order) => (
              <div key={order.id} className="bg-card border border-border/50 rounded-3xl shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                {/* Header */}
                <div className="bg-secondary/50 p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border/50">
                  <div className="flex flex-wrap gap-x-8 gap-y-4 text-sm">
                    <div>
                      <p className="text-muted-foreground font-medium mb-0.5">Order Number</p>
                      <p className="font-bold text-foreground">#{order.id.toString().padStart(6, '0')}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground font-medium mb-0.5">Date Placed</p>
                      <p className="font-medium text-foreground">{format(new Date(order.createdAt), "MMM d, yyyy")}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground font-medium mb-0.5">Total Amount</p>
                      <p className="font-bold text-foreground">${order.totalAmount.toFixed(2)}</p>
                    </div>
                  </div>
                  <div>
                    <Badge variant="outline" className={`capitalize px-3 py-1 text-xs font-bold ${getStatusColor(order.status)}`}>
                      {order.status}
                    </Badge>
                  </div>
                </div>

                {/* Items */}
                <div className="p-6">
                  <div className="space-y-4">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex items-center gap-4">
                        <div className="w-16 h-16 bg-secondary rounded-xl overflow-hidden border border-border flex-shrink-0">
                          <img src={item.productImage} alt={item.productName} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-sm truncate text-foreground">{item.productName}</h4>
                          <p className="text-xs text-muted-foreground mt-1">Qty: {item.quantity}</p>
                        </div>
                        <div className="font-medium text-sm">
                          ${(item.price * item.quantity).toFixed(2)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* Footer Action */}
                <div className="p-4 bg-secondary/20 border-t border-border/50 flex justify-end">
                  <button className="text-sm font-semibold text-primary flex items-center hover:underline">
                    View Details <ChevronRight className="w-4 h-4 ml-1" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
