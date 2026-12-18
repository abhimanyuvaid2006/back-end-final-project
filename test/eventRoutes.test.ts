import request from "supertest";
import { Request, Response, NextFunction } from "express";
import app from "../src/app";
import * as eventController from "../src/api/v1/controllers/eventController";

jest.mock("../src/api/v1/controllers/eventController", () => ({
    getAllEvents: jest.fn((req, res) => res.status(200).send()),
    getEventById: jest.fn((req, res) => res.status(200).send()),
    createEvent: jest.fn((req, res) => res.status(201).send()),
    updateEvent: jest.fn((req, res) => res.status(200).send()),
    deleteEvent: jest.fn((req, res) => res.status(200).send()),
}));

jest.mock("../src/api/v1/middleware/authenticate", () => {
    return jest.fn((req: Request, res: Response, next: NextFunction) => next());
});

jest.mock("../src/api/v1/middleware/authorize", () => {
    return jest.fn(
        (options) => (req: Request, res: Response, next: NextFunction) => next()
    );
});

describe("Event Routes", () => {
    afterEach(() => {
        jest.clearAllMocks();
    });

    describe("GET /api/v1/events", () => {
        it("should call getAllEvents controller", async () => {
            await request(app)
                .get("/api/v1/events")
                .set("Authorization", "Bearer mockedToken");
            expect(eventController.getAllEvents).toHaveBeenCalled();
        });
    });

    describe("GET /api/v1/events/:id", () => {
        it("should call getEventById controller", async () => {
            await request(app)
                .get("/api/v1/events/1")
                .set("Authorization", "Bearer mockedToken");
            expect(eventController.getEventById).toHaveBeenCalled();
        });
    });

    describe("POST /api/v1/events", () => {
        it("should call createEvent controller with valid data", async () => {
            const mockEvent = {
                title: "Spring Concert",
                description: "Live music",
                venueId: "venue-1",
                date: "2030-01-01",
                ticketPrice: 25,
                maxTickets: 100,
            };
            await request(app)
                .post("/api/v1/events")
                .set("Authorization", "Bearer mockedToken")
                .send(mockEvent);
            expect(eventController.createEvent).toHaveBeenCalled();
        });

        it("should return 400 when required fields are missing", async () => {
            const response = await request(app)
                .post("/api/v1/events")
                .set("Authorization", "Bearer mockedToken")
                .send({});

            expect(response.status).toBe(400);
            expect(eventController.createEvent).not.toHaveBeenCalled();
        });
    });

    describe("PUT /api/v1/events/:id", () => {
        it("should call updateEvent controller", async () => {
            const mockEvent = {
                title: "Updated Concert",
                description: "Live music",
                venueId: "venue-1",
                date: "2030-01-01",
                ticketPrice: 30,
                maxTickets: 150,
                status: "upcoming",
            };
            await request(app)
                .put("/api/v1/events/1")
                .set("Authorization", "Bearer mockedToken")
                .send(mockEvent);
            expect(eventController.updateEvent).toHaveBeenCalled();
        });
    });

    describe("DELETE /api/v1/events/:id", () => {
        it("should call deleteEvent controller", async () => {
            await request(app)
                .delete("/api/v1/events/1")
                .set("Authorization", "Bearer mockedToken");
            expect(eventController.deleteEvent).toHaveBeenCalled();
        });
    });
});