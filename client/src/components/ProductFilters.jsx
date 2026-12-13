function ProductFilters({
  categories,
  selectedCategory,
  setSelectedCategory,
  maxPrice,
  setMaxPrice,
  sort,
  setSort,
}) {
  return (
    <div className="rounded-lg border bg-white p-4">
      <h2 className="mb-4 text-lg font-semibold">Filters</h2>

      <div className="mb-5">
        <label className="mb-2 block text-sm font-medium">
          Category
        </label>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="w-full rounded-md border p-2"
        >
          <option value="all">All Categories</option>

          {categories.map((category) => (
            <option
              key={category._id}
              value={category._id}
            >
              {category.name}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-5">
        <label className="mb-2 block text-sm font-medium">
          Maximum Price (₹)
        </label>

        <input
          type="number"
          min="0"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          placeholder="Enter maximum price"
          className="w-full rounded-md border p-2"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium">
          Sort Products
        </label>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="w-full rounded-md border p-2"
        >
          <option value="newest">Newest First</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
          <option value="name">Name: A to Z</option>
        </select>
      </div>
    </div>
  );
}

export default ProductFilters;