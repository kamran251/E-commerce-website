import { useState } from "react";
import { MainLayout } from "@/components/layout/MainLayout";
import { ProductCard } from "@/components/ProductCard";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from "@/components/ui/sheet";

export default function Products() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string | undefined>();
  const [sort, setSort] = useState("newest");

  // Fetch data
  const { data, isLoading } = useListProducts({ 
    page, 
    limit: 12, 
    search: search || undefined,
    category: category === "all" ? undefined : category
  });
  const { data: categories } = useListCategories();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1); // reset to first page on new search
  };

  return (
    <MainLayout>
      <div className="bg-secondary/50 py-8 border-b border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-display font-bold text-foreground">Our Products</h1>
          <p className="text-muted-foreground mt-2">Find exactly what you need with ease.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Desktop Sidebar Filters */}
          <aside className="hidden lg:block w-64 flex-shrink-0 space-y-8">
            <div>
              <h3 className="font-bold text-lg font-display mb-4 pb-2 border-b border-border">Categories</h3>
              <div className="space-y-2">
                <button
                  onClick={() => { setCategory("all"); setPage(1); }}
                  className={`block w-full text-left px-2 py-1.5 rounded-md text-sm transition-colors ${
                    !category || category === "all" ? "bg-primary/10 text-primary font-semibold" : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                  }`}
                >
                  All Products
                </button>
                {categories?.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => { setCategory(cat.slug); setPage(1); }}
                    className={`block w-full text-left px-2 py-1.5 rounded-md text-sm transition-colors ${
                      category === cat.slug ? "bg-primary/10 text-primary font-semibold" : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                    }`}
                  >
                    {cat.name} <span className="text-xs opacity-50 ml-1">({cat.productCount})</span>
                  </button>
                ))}
              </div>
            </div>
            
            {/* Can add more filters here like price range */}
          </aside>

          {/* Main Content */}
          <div className="flex-1">
            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
              <form onSubmit={handleSearch} className="relative w-full sm:max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  placeholder="Search products..." 
                  className="pl-9 rounded-full bg-secondary/50 border-transparent focus:bg-background focus:border-primary"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </form>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="outline" className="lg:hidden rounded-full flex-1 sm:flex-none">
                      <SlidersHorizontal className="w-4 h-4 mr-2" /> Filters
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left">
                    <SheetHeader>
                      <SheetTitle>Filters</SheetTitle>
                    </SheetHeader>
                    <div className="mt-6 space-y-4">
                      <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wider">Categories</h4>
                      <div className="space-y-2">
                        <button
                          onClick={() => { setCategory("all"); setPage(1); }}
                          className={`block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                            !category || category === "all" ? "bg-primary text-primary-foreground font-semibold" : "bg-secondary text-foreground"
                          }`}
                        >
                          All Products
                        </button>
                        {categories?.map((cat) => (
                          <button
                            key={cat.id}
                            onClick={() => { setCategory(cat.slug); setPage(1); }}
                            className={`block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                              category === cat.slug ? "bg-primary text-primary-foreground font-semibold" : "bg-secondary text-foreground"
                            }`}
                          >
                            {cat.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  </SheetContent>
                </Sheet>

                <Select value={sort} onValueChange={setSort}>
                  <SelectTrigger className="w-[160px] rounded-full border-border/50">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Newest Arrivals</SelectItem>
                    <SelectItem value="price-low">Price: Low to High</SelectItem>
                    <SelectItem value="price-high">Price: High to Low</SelectItem>
                    <SelectItem value="rating">Top Rated</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Product Grid */}
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map(i => (
                  <div key={i} className="h-[400px] rounded-2xl bg-secondary animate-pulse" />
                ))}
              </div>
            ) : data?.products.length === 0 ? (
              <div className="text-center py-20 px-4 rounded-3xl border-2 border-dashed border-border">
                <Search className="w-12 h-12 mx-auto text-muted-foreground/30 mb-4" />
                <h3 className="text-xl font-bold font-display text-foreground">No products found</h3>
                <p className="text-muted-foreground mt-2 mb-6">Try adjusting your search or filters to find what you're looking for.</p>
                <Button onClick={() => { setSearch(""); setCategory("all"); }} variant="outline" className="rounded-full">
                  Clear all filters
                </Button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {data?.products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {/* Pagination */}
                {data && data.totalPages > 1 && (
                  <div className="mt-12 flex justify-center items-center space-x-2">
                    <Button 
                      variant="outline" 
                      size="icon" 
                      className="rounded-full"
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                      disabled={page === 1}
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <span className="text-sm font-medium px-4">
                      Page {page} of {data.totalPages}
                    </span>
                    <Button 
                      variant="outline" 
                      size="icon" 
                      className="rounded-full"
                      onClick={() => setPage(p => Math.min(data.totalPages, p + 1))}
                      disabled={page === data.totalPages}
                    >
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
