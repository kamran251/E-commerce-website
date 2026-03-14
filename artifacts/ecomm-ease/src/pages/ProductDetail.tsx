import { useState } from "react";
import { useRoute } from "wouter";
import { MainLayout } from "@/components/layout/MainLayout";
import { useGetProduct } from "@workspace/api-client-react";
import { useCart } from "@/hooks/use-cart";
import { Button } from "@/components/ui/button";
import { Star, Minus, Plus, ShoppingCart, ArrowLeft, ShieldCheck, Truck, RotateCcw } from "lucide-react";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProductDetail() {
  const [, params] = useRoute("/products/:id");
  const productId = parseInt(params?.id || "0");
  
  const { data: product, isLoading, isError } = useGetProduct(productId);
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);

  if (isLoading) {
    return (
      <MainLayout>
        <div className="max-w-7xl mx-auto px-4 py-12 w-full grid grid-cols-1 md:grid-cols-2 gap-12">
          <Skeleton className="aspect-square rounded-3xl" />
          <div className="space-y-6 pt-8">
            <Skeleton className="h-8 w-1/4" />
            <Skeleton className="h-12 w-3/4" />
            <Skeleton className="h-8 w-1/3" />
            <Skeleton className="h-24 w-full" />
            <div className="flex gap-4 pt-8">
              <Skeleton className="h-14 w-32 rounded-full" />
              <Skeleton className="h-14 flex-1 rounded-full" />
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (isError || !product) {
    return (
      <MainLayout>
        <div className="flex flex-col items-center justify-center py-32 px-4 text-center">
          <h2 className="text-2xl font-bold font-display mb-4">Product not found</h2>
          <p className="text-muted-foreground mb-8">The product you are looking for doesn't exist or has been removed.</p>
          <Link href="/products">
            <Button className="rounded-full px-8">Back to Shop</Button>
          </Link>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="bg-secondary/30">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/products" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Products
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
          
          {/* Image Gallery */}
          <div className="rounded-3xl overflow-hidden bg-secondary border border-border/50 shadow-sm">
            <img 
              src={product.imageUrl} 
              alt={product.name} 
              className="w-full h-full object-cover aspect-square"
            />
          </div>

          {/* Product Info */}
          <div className="flex flex-col">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-semibold text-primary uppercase tracking-wider">{product.categoryName || 'General'}</span>
              <div className="flex items-center gap-1 bg-secondary px-3 py-1 rounded-full text-sm font-medium">
                <Star className="w-4 h-4 fill-primary text-primary" />
                <span>{product.rating.toFixed(1)}</span>
                <span className="text-muted-foreground ml-1">({product.reviewCount} reviews)</span>
              </div>
            </div>
            
            <h1 className="text-4xl lg:text-5xl font-display font-extrabold text-foreground leading-tight tracking-tight mb-4">
              {product.name}
            </h1>
            
            <div className="flex items-end gap-4 mb-6 pb-6 border-b border-border">
              <span className="text-4xl font-display font-bold text-foreground">
                ${product.price.toFixed(2)}
              </span>
              {product.originalPrice && (
                <span className="text-xl text-muted-foreground line-through mb-1">
                  ${product.originalPrice.toFixed(2)}
                </span>
              )}
              {product.stock < 10 && product.stock > 0 && (
                <span className="text-sm font-medium text-destructive mb-2 ml-auto bg-destructive/10 px-3 py-1 rounded-full">
                  Only {product.stock} left!
                </span>
              )}
            </div>

            <p className="text-base lg:text-lg text-muted-foreground leading-relaxed mb-8">
              {product.description}
            </p>

            {/* Actions */}
            <div className="mt-auto space-y-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex items-center justify-between bg-secondary rounded-full p-2 w-full sm:w-32 border border-border">
                  <button 
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-background text-foreground transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="font-semibold text-lg w-8 text-center">{quantity}</span>
                  <button 
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-background text-foreground transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                
                <Button 
                  size="lg" 
                  className="flex-1 rounded-full h-14 text-lg font-bold shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all hover:-translate-y-1"
                  disabled={product.stock === 0}
                  onClick={() => addToCart(product, quantity)}
                >
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  {product.stock === 0 ? "Out of Stock" : "Add to Cart"}
                </Button>
              </div>

              {/* Guarantees */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 mt-6 border-t border-border">
                <div className="flex flex-col items-center text-center p-4 bg-secondary/30 rounded-2xl">
                  <Truck className="w-6 h-6 text-primary mb-2" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-foreground">Free Shipping</span>
                  <span className="text-xs text-muted-foreground mt-1">Orders over $50</span>
                </div>
                <div className="flex flex-col items-center text-center p-4 bg-secondary/30 rounded-2xl">
                  <RotateCcw className="w-6 h-6 text-primary mb-2" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-foreground">30-Day Returns</span>
                  <span className="text-xs text-muted-foreground mt-1">Hassle-free process</span>
                </div>
                <div className="flex flex-col items-center text-center p-4 bg-secondary/30 rounded-2xl">
                  <ShieldCheck className="w-6 h-6 text-primary mb-2" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-foreground">Secure Payment</span>
                  <span className="text-xs text-muted-foreground mt-1">100% encrypted</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </MainLayout>
  );
}
