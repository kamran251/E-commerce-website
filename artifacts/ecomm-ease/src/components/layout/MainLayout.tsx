import React from "react";
import { Link, useLocation } from "wouter";
import { useCart } from "@/hooks/use-cart";
import { ShoppingCart, Search, Menu, User, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";

export function MainLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { totalItems } = useCart();

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/products", label: "Shop" },
    { href: "/orders", label: "Orders" },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-50 glass">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 flex-shrink-0">
              <img src={`${import.meta.env.BASE_URL}images/logo.png`} alt="Ecomm-ease" className="w-10 h-10 object-contain" />
              <span className="font-display font-bold text-2xl tracking-tight hidden sm:block">
                Ecomm<span className="text-primary">-ease</span>
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex space-x-8">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-sm font-semibold transition-colors hover:text-primary ${
                    location === link.href ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Actions */}
            <div className="flex items-center space-x-2 sm:space-x-4">
              <Button variant="ghost" size="icon" className="hidden sm:flex rounded-full">
                <Search className="w-5 h-5" />
              </Button>
              
              <Link href="/cart">
                <Button variant="ghost" size="icon" className="relative rounded-full hover:bg-primary/10 hover:text-primary">
                  <ShoppingCart className="w-5 h-5" />
                  {totalItems > 0 && (
                    <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-[10px] bg-primary text-primary-foreground border-2 border-background">
                      {totalItems}
                    </Badge>
                  )}
                </Button>
              </Link>
              
              <Link href="/admin">
                <Button variant="outline" size="sm" className="hidden sm:flex rounded-full gap-2 border-border/50">
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Admin</span>
                </Button>
              </Link>

              {/* Mobile Menu */}
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="md:hidden">
                    <Menu className="w-6 h-6" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-[300px] sm:w-[400px]">
                  <nav className="flex flex-col space-y-6 mt-8">
                    {navLinks.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        className={`text-lg font-semibold ${
                          location === link.href ? "text-primary" : "text-foreground"
                        }`}
                      >
                        {link.label}
                      </Link>
                    ))}
                    <div className="h-px bg-border my-4" />
                    <Link href="/admin" className="text-lg font-semibold text-foreground flex items-center gap-2">
                      <LayoutDashboard className="w-5 h-5" /> Admin Dashboard
                    </Link>
                  </nav>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-grow flex flex-col">
        {children}
      </main>

      <footer className="bg-foreground text-background py-12 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4 opacity-90 hover:opacity-100 transition-opacity">
               <span className="font-display font-bold text-2xl tracking-tight">
                Ecomm<span className="text-primary">-ease</span>
              </span>
            </Link>
            <p className="text-muted/60 text-sm max-w-sm leading-relaxed">
              Your premium destination for modern essentials. We curate the best products so you can shop with ease and confidence.
            </p>
          </div>
          <div>
            <h4 className="font-bold text-lg mb-4 font-display">Shop</h4>
            <ul className="space-y-2 text-sm text-muted/60">
              <li><Link href="/products" className="hover:text-primary transition-colors">All Products</Link></li>
              <li><Link href="/products?category=new" className="hover:text-primary transition-colors">New Arrivals</Link></li>
              <li><Link href="/products?category=sale" className="hover:text-primary transition-colors">Sale</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-lg mb-4 font-display">Support</h4>
            <ul className="space-y-2 text-sm text-muted/60">
              <li><a href="#" className="hover:text-primary transition-colors">FAQ</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Shipping & Returns</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Contact Us</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-8 border-t border-muted/20 text-sm text-muted/40 text-center">
          © {new Date().getFullYear()} Ecomm-ease. All rights reserved. Built with Replit.
        </div>
      </footer>
    </div>
  );
}
