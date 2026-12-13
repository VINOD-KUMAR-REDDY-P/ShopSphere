import { useEffect, useMemo, useState } from "react";
import {
  fetchProducts,
  fetchCategories,
} from "../services/productService";

import ProductCard from "../components/ProductCard";
import ProductFilters from "../components/ProductFilters";

function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("newest");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError("");

        const [productData, categoryData] = await Promise.all([
          fetchProducts(),
          fetchCategories(),
        ]);

        setProducts(productData);
        setCategories(categoryData);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load products. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    // Search by product name or description.
    if (search.trim()) {
      const keyword = search.toLowerCase();

      result = result.filter((product) => {
        const name = product.name || product.title || "";
        const description = product.description || "";

        return (
          name.toLowerCase().includes(keyword) ||
          description.toLowerCase().includes(keyword)
        );
      });
    }

    // Category filtering.
    if (selectedCategory !== "all") {
      result = result.filter((product) => {
        const productCategory =
          product.category?._id || product.category;

        return String(productCategory) === String(selectedCategory);
      });
    }

    // Maximum price filtering.
    if (maxPrice !== "" && Number(maxPrice) >= 0) {
      result = result.filter(
        (product) => Number(product.price) <= Number(maxPrice)
      );
    }

    // Sorting.
    if (sort === "price-low") {
      result.sort((a, b) => a.price - b.price);
    } else if (sort === "price-high") {
      result.sort((a, b) => b.price - a.price);
    } else if (sort === "name") {
      result.sort((a, b) =>
        (a.name || a.title || "").localeCompare(
          b.name || b.title || ""
        )
      );
    } else if (sort === "newest") {
      result.sort(
        (a, b) =>
          new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      );
    }

    return result;
  }, [products, search, selectedCategory, maxPrice, sort]);

  if (loading) {
    return (
      <div className="py-20 text-center text-gray-600">
        Loading products...
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-20 text-center text-red-600">
        {error}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <section className="bg-blue-700 px-6 py-12 text-center text-white">
        <h1 className="text-3xl font-bold md:text-4xl">
          Welcome to ShopSphere
        </h1>

        <p className="mt-3 text-blue-100">
          Discover products from multiple trusted sellers.
        </p>

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search for products..."
          className="mt-6 w-full max-w-xl rounded-md bg-white px-4 py-3 text-gray-800 outline-none"
        />
      </section>

      <main className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-800">
            Explore Products
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            {filteredProducts.length} products found
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
          <aside>
            <ProductFilters
              categories={categories}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              maxPrice={maxPrice}
              setMaxPrice={setMaxPrice}
              sort={sort}
              setSort={setSort}
            />
          </aside>

          <section className="md:col-span-3">
            {filteredProducts.length === 0 ? (
              <div className="rounded-lg border bg-white p-10 text-center text-gray-500">
                No products found. Try changing your search or filters.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product._id}
                    product={product}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default Home; 