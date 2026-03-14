import { MainLayout } from "@/components/layout/MainLayout";
import { useCart } from "@/hooks/use-cart";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight } from "lucide-react";
import { Separator } from "@/components/ui/separator";

export default function Cart() {
  const { items, updateQuantity, removeFromCart, subtotal, totalItems } = useCart();
  
  const shipping = subtotal > 50 ? 0 : 10;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  return (
    <MainLayout>
      <div className="bg-secondary/30 py-8 border-b border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-display font-bold text-foreground">Shopping Cart</h1>
          <p className="text-muted-foreground mt-2">{totalItems} items in your cart</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {items.length === 0 ? (
          <div className="text-center py-24 bg-card border border-border/50 rounded-3xl shadow-sm">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6 text-primary">
              <ShoppingBag className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-bold font-display text-foreground mb-4">Your cart is empty</h2>
            <p className="text-muted-foreground mb-8 max-w-md mx-auto">Looks like you haven't added anything to your cart yet. Discover our latest products.</p>
            <Link href="/products">
              <Button size="lg" className="rounded-full px-8 h-14 text-base font-bold shadow-lg shadow-primary/20">
                Start Shopping
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            
            {/* Cart Items */}
            <div className="lg:col-span-8 space-y-6">
              {items.map((item) => (
                <div key={item.product.id} className="flex flex-col sm:flex-row items-start sm:items-center gap-6 p-6 bg-card border border-border/50 rounded-3xl shadow-sm hover:shadow-md transition-shadow">
                  <Link href={`/products/${item.product.id}`} className="w-full sm:w-32 h-32 flex-shrink-0 bg-secondary rounded-2xl overflow-hidden">
                    <img 
                      src={item.product.imageUrl} 
                      alt={item.product.name} 
                      className="w-full h-full object-cover"
                    />
                  </Link>
                  
                  <div className="flex-1 flex flex-col sm:flex-row justify-between w-full">
                    <div className="mb-4 sm:mb-0">
                      <Link href={`/products/${item.product.id}`}>
                        <h3 className="font-display font-bold text-lg hover:text-primary transition-colors line-clamp-2">
                          {item.product.name}
                        </h3>
                      </Link>
                      <p className="text-sm text-muted-foreground mt-1">{item.product.categoryName}</p>
                      <div className="font-display font-bold text-lg text-foreground mt-2">
                        ${item.product.price.toFixed(2)}
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between sm:flex-col sm:items-end gap-4">
                      <div className="flex items-center bg-secondary rounded-full p-1 border border-border">
                        <button 
                          onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                          className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-background text-foreground transition-colors"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-semibold text-sm w-8 text-center">{item.quantity}</span>
                        <button 
                          onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                          className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-background text-foreground transition-colors"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      
                      <button 
                        onClick={() => removeFromCart(item.product.id)}
                        className="text-muted-foreground hover:text-destructive transition-colors text-sm flex items-center font-medium"
                      >
                        <Trash2 className="w-4 h-4 mr-1.5" /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-4">
              <div className="bg-secondary/30 border border-border/50 rounded-3xl p-8 sticky top-28">
                <h3 className="font-display font-bold text-xl mb-6">Order Summary</h3>
                
                <div className="space-y-4 text-sm">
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
                    <span className="font-display font-extrabold text-2xl text-foreground">
                      ${total.toFixed(2)}
                    </span>
                  </div>
                </div>
                
                <Link href="/checkout">
                  <Button className="w-full mt-8 rounded-full h-14 text-base font-bold shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-1 transition-all group">
                    Proceed to Checkout <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
                
                <div className="mt-6 text-center">
                  <Link href="/products" className="text-sm text-muted-foreground hover:text-foreground font-medium transition-colors">
                    Continue Shopping
                  </Link>
                </div>
              </div>
            </div>
            
          </div>
        )}
      </div>
    </MainLayout>
  );
}
