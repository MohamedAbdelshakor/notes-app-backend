const request = require("supertest");
const jwt = require("jsonwebtoken");

process.env.JWT_SECRET = "test-secret";

jest.mock("../models/Note", () => {
  const Note = jest.fn().mockImplementation((data) => ({
    ...data,
    _id: "note123",
  }));

  Note.find = jest.fn();
  Note.findOne = jest.fn();
  Note.create = jest.fn();
  Note.findByIdAndUpdate = jest.fn();
  Note.findByIdAndDelete = jest.fn();
  Note.countDocuments = jest.fn();

  return Note;
});

jest.mock("../models/User", () => {
  const User = jest.fn();
  User.findById = jest.fn();
  return User;
});

jest.mock("../config/db", () => jest.fn().mockResolvedValue(true));

const app = require("../app");
const Note = require("../models/Note");
const User = require("../models/User");

const token = jwt.sign({ id: "user123" }, "test-secret");

describe("Notes API", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    User.findById = jest.fn().mockReturnValue({
      select: jest.fn().mockResolvedValue({
        _id: "user123",
        name: "Test User",
      }),
    });
  });

  describe("GET /notes", () => {
    test("should return notes list", async () => {
      const mockNotes = [
        { _id: "note1", title: "Note 1", content: "Content 1" },
        { _id: "note2", title: "Note 2", content: "Content 2" },
      ];

      Note.find.mockReturnValue({
        sort: jest.fn().mockReturnValue({
          skip: jest.fn().mockReturnValue({
            limit: jest.fn().mockResolvedValue(mockNotes),
          }),
        }),
      });
      Note.countDocuments.mockResolvedValue(2);

      const res = await request(app)
        .get("/notes")
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.notes).toHaveLength(2);
      expect(res.body.total).toBe(2);
    });

    test("should return 401 without token", async () => {
      const res = await request(app).get("/notes");
      expect(res.status).toBe(401);
    });
  });

  describe("POST /notes", () => {
    test("should create a new note", async () => {
      const newNote = {
        _id: "note123",
        title: "Test Note",
        content: "Test Content",
        category: "General",
        userId: "user123",
      };
      Note.create.mockResolvedValue(newNote);

      const res = await request(app)
        .post("/notes")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "Test Note", content: "Test Content" });

      expect(res.status).toBe(201);
      expect(res.body.title).toBe("Test Note");
    });

    test("should return 400 if title or content missing", async () => {
      const res = await request(app)
        .post("/notes")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "Test Note" });

      expect(res.status).toBe(400);
      expect(res.body.message).toBe("Title and content are required");
    });
  });

  describe("GET /notes/:id", () => {
    test("should return a single note", async () => {
      const mockNote = {
        _id: "note123",
        title: "Test Note",
        content: "Test Content",
        userId: "user123",
      };
      Note.findOne.mockResolvedValue(mockNote);

      const res = await request(app)
        .get("/notes/note123")
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.title).toBe("Test Note");
    });

    test("should return 404 if note not found", async () => {
      Note.findOne.mockResolvedValue(null);

      const res = await request(app)
        .get("/notes/nonexistent")
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(404);
    });
  });

  describe("PATCH /notes/:id", () => {
    test("should update a note", async () => {
      Note.findOne.mockResolvedValue({
        _id: "note123",
        userId: "user123",
      });
      Note.findByIdAndUpdate.mockResolvedValue({
        _id: "note123",
        title: "Updated Title",
        content: "Updated Content",
      });

      const res = await request(app)
        .patch("/notes/note123")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "Updated Title" });

      expect(res.status).toBe(200);
      expect(res.body.title).toBe("Updated Title");
    });

    test("should return 404 if note not found", async () => {
      Note.findOne.mockResolvedValue(null);

      const res = await request(app)
        .patch("/notes/nonexistent")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "Updated" });

      expect(res.status).toBe(404);
    });
  });

  describe("DELETE /notes/:id", () => {
    test("should delete a note", async () => {
      Note.findOne.mockResolvedValue({
        _id: "note123",
        userId: "user123",
      });
      Note.findByIdAndDelete.mockResolvedValue(true);

      const res = await request(app)
        .delete("/notes/note123")
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.message).toBe("Note deleted");
    });

    test("should return 404 if note not found", async () => {
      Note.findOne.mockResolvedValue(null);

      const res = await request(app)
        .delete("/notes/nonexistent")
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(404);
    });
  });
});
