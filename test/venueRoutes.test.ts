import request from "supertest";
import { Request, Response, NextFunction } from "express";
import app from "../src/app";
import * as venueController from "../src/api/v1/controllers/venueController";

jest.mock("../src/api/v1/controllers/venueController", () => ({
    getAllVenues: jest.fn((req, res) => res.status(200).send()),
    getVenueById: jest.fn((req, res) => res.status(200).send()),
    createVenue: jest.fn((req, res) => res.status(201).send()),
    updateVenue: jest.fn((req, res) => res.status(200).send()),
    deleteVenue: jest.fn((req, res) => res.status(200).send()),
}));

jest.mock("../src/api/v1/middleware/authenticate", () => {
    return jest.fn((req: Request, res: Response, next: NextFunction) => next());
});

jest.mock("../src/api/v1/middleware/authorize", () => {
    return jest.fn(
        (options) => (req: Request, res: Response, next: NextFunction) => next()
    );
});

describe("Venue Routes", () => {
    afterEach(() => {
        jest.clearAllMocks();
    });

    describe("GET /api/v1/venues", () => {
        it("should call getAllVenues controller", async () => {
            await request(app)
                .get("/api/v1/venues")
                .set("Authorization", "Bearer mockedToken");
            expect(venueController.getAllVenues).toHaveBeenCalled();
        });
    });

    describe("GET /api/v1/venues/:id", () => {
        it("should call getVenueById controller", async () => {
            await request(app)
                .get("/api/v1/venues/1")
                .set("Authorization", "Bearer mockedToken");
            expect(venueController.getVenueById).toHaveBeenCalled();
        });
    });

    describe("POST /api/v1/venues", () => {
        it("should call createVenue controller with valid data", async () => {
            const mockVenue = {
                name: "City Hall",
                address: "1 Main St",
                city: "Winnipeg",
                capacity: 200,
            };
            await request(app)
                .post("/api/v1/venues")
                .set("Authorization", "Bearer mockedToken")
                .send(mockVenue);
            expect(venueController.createVenue).toHaveBeenCalled();
        });

        it("should return 400 when required fields are missing", async () => {
            const response = await request(app)
                .post("/api/v1/venues")
                .set("Authorization", "Bearer mockedToken")
                .send({});

            expect(response.status).toBe(400);
            expect(venueController.createVenue).not.toHaveBeenCalled();
        });
    });

    describe("PUT /api/v1/venues/:id", () => {
        it("should call updateVenue controller", async () => {
            const mockVenue = {
                name: "City Hall",
                address: "1 Main St",
                city: "Winnipeg",
                capacity: 300,
            };
            await request(app)
                .put("/api/v1/venues/1")
                .set("Authorization", "Bearer mockedToken")
                .send(mockVenue);
            expect(venueController.updateVenue).toHaveBeenCalled();
        });
    });

    describe("DELETE /api/v1/venues/:id", () => {
        it("should call deleteVenue controller", async () => {
            await request(app)
                .delete("/api/v1/venues/1")
                .set("Authorization", "Bearer mockedToken");
            expect(venueController.deleteVenue).toHaveBeenCalled();
        });
    });
});