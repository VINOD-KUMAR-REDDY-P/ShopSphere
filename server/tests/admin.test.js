
require("./setup");

const request = require("supertest");
const jwt = require("jsonwebtoken");

const app = require("../server");

const User = require("../models/User");

let adminToken;
let customerToken;
let customerId;

const createToken = (userId) => {
  return jwt.sign(
    { id: userId.toString() },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );
};

beforeEach(async () => {
  const admin = await User.create({
    name: "Test Admin",
    email: "admin-test@shopsphere.com",
    password: "AdminTest@123",
    role: "admin",
    isActive: true,
  });

  const customer = await User.create({
    name: "Test Customer",
    email: "customer-test@shopsphere.com",
    password: "CustomerTest@123",
    role: "customer",
    sellerStatus: "not_applicable",
    isActive: true,
  });

  customerId = customer._id.toString();

  adminToken = createToken(admin._id);
  customerToken = createToken(customer._id);
});

describe("ShopSphere Admin API", () => {
  test("should reject requests without a token", async () => {
    const response = await request(app)
      .get("/api/admin/dashboard");

    expect(response.statusCode).toBe(401);
  });

  test("should reject customers accessing admin dashboard", async () => {
    const response = await request(app)
      .get("/api/admin/dashboard")
      .set("Authorization", `Bearer ${customerToken}`);

    expect(response.statusCode).toBe(403);
  });

  test("should allow admins to access dashboard", async () => {
    const response = await request(app)
      .get("/api/admin/dashboard")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.stats).toBeDefined();
  });

  test("should not expose password in user list", async () => {
    const response = await request(app)
      .get("/api/admin/users")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.statusCode).toBe(200);

    const customer = response.body.users.find(
      (user) => user._id === customerId
    );

    expect(customer).toBeDefined();
    expect(customer.password).toBeUndefined();
  });

  test("should prevent admin from deactivating their own account", async () => {
    const admin = await User.findOne({
      email: "admin-test@shopsphere.com",
    });

    const response = await request(app)
      .put(`/api/admin/users/${admin._id}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        isActive: false,
      });

    expect(response.statusCode).toBe(400);
  });

  test("should reject invalid user status input", async () => {
    const response = await request(app)
      .put(`/api/admin/users/${customerId}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        isActive: "false",
      });

    expect(response.statusCode).toBe(400);
  });

  test("should deactivate a customer account", async () => {
    const response = await request(app)
      .put(`/api/admin/users/${customerId}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        isActive: false,
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.user.isActive).toBe(false);

    const followUp = await request(app)
      .get("/api/notifications")
      .set("Authorization", `Bearer ${customerToken}`);

    expect(followUp.statusCode).toBe(403);
  });
});
