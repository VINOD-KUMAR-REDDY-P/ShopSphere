require("dotenv").config();

const connectDB = require("./config/db");
const User = require("./models/User");

const users = [
  {
    name: "ShopSphere Customer",
    email: "customer@shopsphere.com",
    password: "Customer@123",
    role: "customer",
    sellerStatus: "not_applicable"
  },
  {
    name: "ShopSphere Seller",
    email: "seller@shopsphere.com",
    password: "Seller@123",
    role: "seller",
    sellerStatus: "approved"
  },
  {
    name: "ShopSphere Admin",
    email: "admin@shopsphere.com",
    password: "Admin@123",
    role: "admin",
    sellerStatus: "not_applicable"
  }
];

const seedUsers = async () => {
  try {
    await connectDB();

    for (const userData of users) {
      const existingUser = await User.findOne({
        email: userData.email
      });

      if (existingUser) {
        console.log(
          `User already exists: ${userData.email}`
        );

        continue;
      }

      await User.create(userData);

      console.log(
        `Created user: ${userData.email}`
      );
    }

    console.log("Sample users created successfully!");

    process.exit(0);

  } catch (error) {
    console.error("User seeding error:", error.message);

    process.exit(1);
  }
};

seedUsers();