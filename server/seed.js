require("dotenv").config();

const connectDB = require("./config/db");

const Category = require("./models/Category");
const Product = require("./models/Product");

const categories = require("./data/categories");
const products = require("./data/products");

const importData = async () => {
  try {
    await connectDB();

    // Insert categories
    for (const category of categories) {
      await Category.findOneAndUpdate(
        { slug: category.slug },
        category,
        {
          upsert: true,
          new: true,
          setDefaultsOnInsert: true
        }
      );
    }

    console.log("Categories imported successfully!");

    // Retrieve categories
    const savedCategories = await Category.find();

    const categoryMap = {};

    savedCategories.forEach((category) => {
      categoryMap[category.slug] = category._id;
    });

    // Insert products
    for (const product of products) {
      const { categorySlug, ...productData } = product;

      const categoryId = categoryMap[categorySlug];

      if (!categoryId) {
        throw new Error(
          `Category not found: ${categorySlug}`
        );
      }

      await Product.findOneAndUpdate(
        { slug: product.slug },
        {
          ...productData,
          category: categoryId
        },
        {
          upsert: true,
          new: true,
          setDefaultsOnInsert: true
        }
      );
    }

    console.log("Products imported successfully!");
    console.log("ShopSphere database is ready!");

    process.exit(0);

  } catch (error) {
    console.error("Seed Error:", error.message);
    process.exit(1);
  }
};

importData();