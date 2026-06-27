const request = require("supertest");
const jwt = require("jsonwebtoken");

process.env.JWT_SECRET = "test-secret";

jest.mock("../models/User", () => {
  const mockUser = {
    _id: "user123",
    name: "Test User",
    email: "test@example.com",
    profileImage: "",
    matchPassword: jest.fn(),
  };

  const User = jest.fn().mockImplementation((data) => ({
    ...data,
    _id: "user123",
    save: jest.fn(),
    matchPassword: jest.fn(),
  }));

  User.findOne = jest.fn();
  User.create = jest.fn();
  User.findByIdAndUpdate = jest.fn();

  return User;
});

jest.mock("../config/db", () => jest.fn().mockResolvedValue(true));

const app = require("../app");
const User = require("../models/User");

describe("Auth API", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("POST /auth/register", () => {
    test("should register a new user", async () => {
      User.findOne.mockResolvedValue(null);
      User.create.mockResolvedValue({
        _id: "user123",
        name: "Test User",
        email: "test@example.com",
        profileImage: "",
      });

      const res = await request(app).post("/auth/register").send({
        name: "Test User",
        email: "test@example.com",
        password: "123456",
      });

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty("token");
      expect(res.body.name).toBe("Test User");
      expect(res.body.email).toBe("test@example.com");
    });

    test("should return 400 if fields are missing", async () => {
      const res = await request(app)
        .post("/auth/register")
        .send({ name: "Test" });

      expect(res.status).toBe(400);
      expect(res.body.message).toBe("Please fill all fields");
    });

    test("should return 400 if user already exists", async () => {
      User.findOne.mockResolvedValue({ email: "test@example.com" });

      const res = await request(app).post("/auth/register").send({
        name: "Test User",
        email: "test@example.com",
        password: "123456",
      });

      expect(res.status).toBe(400);
      expect(res.body.message).toBe("User already exists");
    });
  });

  describe("POST /auth/login", () => {
    test("should login with valid credentials", async () => {
      const mockUser = {
        _id: "user123",
        name: "Test User",
        email: "test@example.com",
        profileImage: "",
        matchPassword: jest.fn().mockResolvedValue(true),
      };
      User.findOne.mockResolvedValue(mockUser);

      const res = await request(app).post("/auth/login").send({
        email: "test@example.com",
        password: "123456",
      });

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty("token");
      expect(res.body.email).toBe("test@example.com");
    });

    test("should return 401 with invalid credentials", async () => {
      User.findOne.mockResolvedValue(null);

      const res = await request(app).post("/auth/login").send({
        email: "wrong@example.com",
        password: "wrong",
      });

      expect(res.status).toBe(401);
      expect(res.body.message).toBe("Invalid email or password");
    });
  });

  describe("GET /auth/me", () => {
    test("should return 401 without token", async () => {
      const res = await request(app).get("/auth/me");
      expect(res.status).toBe(401);
    });

    test("should return user data with valid token", async () => {
      const token = jwt.sign({ id: "user123" }, "test-secret");
      const mockUser = {
        _id: "user123",
        name: "Test User",
        email: "test@example.com",
        profileImage: "",
        select: jest.fn().mockReturnThis(),
      };

      User.findById = jest.fn().mockReturnValue({
        select: jest.fn().mockResolvedValue(mockUser),
      });

      const res = await request(app)
        .get("/auth/me")
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.name).toBe("Test User");
    });
  });
});
