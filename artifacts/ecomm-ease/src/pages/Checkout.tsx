import { useState } from "react";
import { MainLayout } from "@/components/layout/MainLayout";
import { useCart } from "@/hooks/use-cart";
import { useCreateOrder } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useLocation } from "wouter";
import { CheckCircle2, Loader2, ArrowLeft } from "lucide-react";
import { Link } from "wouter";

export default function Checkout() {
  const { items, subtotal, clearCart } = useCart();
  const [, setLocation] = useLocation();
  const createOrder = useCreateOrder();
  const [isSuccess, setIsSuccess] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    address: "",
    city: "",
    zip: "",
  });

  const shipping = subtotal > 50 ? 0 : 10;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    try {
      await createOrder.mutateAsync({
        data: {
          customerName: formData.name,
          customerEmail: formData.email,
          customerAddress: `${formData.address}, ${formData.city} ${formData.zip}`,
          items: items.map(item => ({
            productId: item.product.id,
            quantity: item.quantity
          }))
        }
      });
      setIsSuccess(true);
      clearCart();
    } catch (error) {
      console.error("Failed to place order", error);
    }
  };

  if (isSuccess) {
    return (
      <MainLayout>
        <div className="flex-1 flex flex-col items-center justify-center py-32 px-4 text-center">
          <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-8 mx-auto animate-in zoom-in duration-500">
            <CheckCircle2 className="w-12 h-12" />
          </div>
          <h1 className="text-4xl font-display font-extrabold text-foreground mb-4">Order Confirmed!</h1>
          <p className="text-lg text-muted-foreground mb-10 max-w-md mx-auto">
            Thank you for shopping with Ecomm-ease. Your order has been placed successfully and is being processed.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link href="/orders">
              <Button size="lg" className="rounded-full px-8 h-14 font-bold shadow-lg shadow-primary/20">
                View Orders
              </Button>
            </Link>
            <Link href="/products">
              <Button variant="outline" size="lg" className="rounded-full px-8 h-14 font-bold">
                Continue Shopping
              </Button>
            </Link>
          </div>
        </div>
      </MainLayout>
    );
  }

  // Redirect to cart if empty
  if (items.length === 0) {
    setLocation("/cart");
    return null;
  }

  return (
    <MainLayout>
      <div className="bg-secondary/30 py-6 border-b border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
           <Link href="/cart" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground transition-colors mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" /> Return to Cart
          </Link>
          <h1 className="text-3xl font-display font-bold text-foreground">Checkout</h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20">
          
          {/* Checkout Form */}
          <div className="lg:col-span-7">
            <div className="bg-card border border-border/50 rounded-3xl p-8 shadow-sm">
              <h2 className="text-2xl font-display font-bold mb-6 border-b border-border pb-4">Shipping Information</h2>
              <form id="checkout-form" onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-muted-foreground">Full Name</Label>
                  <Input 
                    id="name" 
                    required 
                    value={formData.name}
                    onChange={(e) => setFormData(p => ({...p, name: e.target.value}))}
                    className="h-12 rounded-xl bg-secondary/30 border-border focus:bg-background focus:ring-2 focus:ring-primary/20" 
                    placeholder="John Doe" 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-muted-foreground">Email Address</Label>
                  <Input 
                    id="email" 
                    type="email" 
                    required 
                    value={formData.email}
                    onChange={(e) => setFormData(p => ({...p, email: e.target.value}))}
                    className="h-12 rounded-xl bg-secondary/30 border-border focus:bg-background focus:ring-2 focus:ring-primary/20" 
                    placeholder="john@example.com" 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address" className="text-muted-foreground">Street Address</Label>
                  <Input 
                    id="address" 
                    required 
                    value={formData.address}
                    onChange={(e) => setFormData(p => ({...p, address: e.target.value}))}
                    className="h-12 rounded-xl bg-secondary/30 border-border focus:bg-background focus:ring-2 focus:ring-primary/20" 
                    placeholder="123 Main St, Apt 4B" 
                  />
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="city" className="text-muted-foreground">City</Label>
                    <Input 
                      id="city" 
                      required 
                      value={formData.city}
                      onChange={(e) => setFormData(p => ({...p, city: e.target.value}))}
                      className="h-12 rounded-xl bg-secondary/30 border-border focus:bg-background focus:ring-2 focus:ring-primary/20" 
                      placeholder="New York" 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="zip" className="text-muted-foreground">ZIP Code</Label>
                    <Input 
                      id="zip" 
                      required 
                      value={formData.zip}
                      onChange={(e) => setFormData(p => ({...p, zip: e.target.value}))}
                      className="h-12 rounded-xl bg-secondary/30 border-border focus:bg-background focus:ring-2 focus:ring-primary/20" 
                      placeholder="10001" 
                    />
                  </div>
                </div>

                <div className="pt-6 mt-8 border-t border-border">
                  <h2 className="text-2xl font-display font-bold mb-6">Payment</h2>
                  <div className="p-4 bg-secondary/50 rounded-xl border border-border text-center text-muted-foreground text-sm">
                    This is a demo store. No actual payment processing is implemented. Click Place Order to complete.
                  </div>
                </div>
              </form>
            </div>
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-5">
            <div className="bg-secondary/20 border border-border/50 rounded-3xl p-8 sticky top-28">
              <h3 className="font-display font-bold text-xl mb-6">Order Summary</h3>
              
              <div className="space-y-4 mb-6 max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar">
                {items.map((item) => (
                  <div key={item.product.id} className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-lg bg-card border border-border/50 overflow-hidden flex-shrink-0 relative">
                      <img src={item.product.imageUrl} alt={item.product.name} className="w-full h-full object-cover" />
                      <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <h4 className="text-sm font-semibold truncate">{item.product.name}</h4>
                      <p className="text-xs text-muted-foreground mt-0.5">${item.product.price.toFixed(2)} each</p>
                    </div>
                    <div className="font-medium text-sm">
                      ${(item.product.price * item.quantity).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
              
              <Separator className="bg-border mb-6" />

              <div className="space-y-3 text-sm mb-6">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span className="text-foreground font-medium">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Shipping</span>
                  <span className="text-foreground font-medium">{shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Estimated Tax</span>
                  <span className="text-foreground font-medium">${tax.toFixed(2)}</span>
                </div>
                
                <Separator className="my-4 bg-border" />
                
                <div className="flex justify-between items-center">
                  <span className="font-bold text-base">Total</span>
                  <span className="font-display font-extrabold text-3xl text-foreground">
                    ${total.toFixed(2)}
                  </span>
                </div>
              </div>

              <Button 
                type="submit" 
                form="checkout-form"
                disabled={createOrder.isPending}
                className="w-full rounded-full h-14 text-base font-bold shadow-lg shadow-primary/20 hover:shadow-xl transition-all"
              >
                {createOrder.isPending ? (
                  <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Processing...</>
                ) : (
                  `Place Order - $${total.toFixed(2)}`
                )}
              </Button>
            </div>
          </div>
          
        </div>
      </div>
    </MainLayout>
  );
}
