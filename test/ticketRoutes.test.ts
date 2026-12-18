import request from "supertest";
import { Request, Response, NextFunction } from "express";
import app from "../src/app";
import * as ticketController from "../src/api/v1/controllers/ticketController";

jest.mock("../src/api/v1/controllers/ticketController", () => ({
    getAllTickets: jest.fn((req, res) => res.status(200).send()),
    getTicketById: jest.fn((req, res) => res.status(200).send()),
    createTicket: jest.fn((req, res) => res.status(201).send()),
    updateTicket: jest.fn((req, res) => res.status(200).send()),
    deleteTicket: jest.fn((req, res) => res.status(200).send()),
}));

jest.mock("../src/api/v1/middleware/authenticate", () => {
    return jest.fn((req: Request, res: Response, next: NextFunction) => next());
});

jest.mock("../src/api/v1/middleware/authorize", () => {
    return jest.fn(
        (options) => (req: Request, res: Response, next: NextFunction) => next()
    );
});

describe("Ticket Routes", () => {
    afterEach(() => {
        jest.clearAllMocks();
    });

    describe("GET /api/v1/tickets", () => {
        it("should call getAllTickets controller", async () => {
            await request(app)
                .get("/api/v1/tickets")
                .set("Authorization", "Bearer mockedToken");
            expect(ticketController.getAllTickets).toHaveBeenCalled();
        });
    });

    describe("GET /api/v1/tickets/:id", () => {
        it("should call getTicketById controller", async () => {
            await request(app)
                .get("/api/v1/tickets/1")
                .set("Authorization", "Bearer mockedToken");
            expect(ticketController.getTicketById).toHaveBeenCalled();
        });
    });

    describe("POST /api/v1/tickets", () => {
        it("should call createTicket controller with valid data", async () => {
            const mockTicket = { eventId: "event-1", quantity: 2 };
            await request(app)
                .post("/api/v1/tickets")
                .set("Authorization", "Bearer mockedToken")
                .send(mockTicket);
            expect(ticketController.createTicket).toHaveBeenCalled();
        });

        it("should return 400 when required fields are missing", async () => {
            const response = await request(app)
                .post("/api/v1/tickets")
                .set("Authorization", "Bearer mockedToken")
                .send({});

            expect(response.status).toBe(400);
            expect(ticketController.createTicket).not.toHaveBeenCalled();
        });
    });

    describe("PUT /api/v1/tickets/:id", () => {
        it("should call updateTicket controller", async () => {
            const mockTicket = { quantity: 3, status: "booked" };
            await request(app)
                .put("/api/v1/tickets/1")
                .set("Authorization", "Bearer mockedToken")
                .send(mockTicket);
            expect(ticketController.updateTicket).toHaveBeenCalled();
        });
    });

    describe("DELETE /api/v1/tickets/:id", () => {
        it("should call deleteTicket controller", async () => {
            await request(app)
                .delete("/api/v1/tickets/1")
                .set("Authorization", "Bearer mockedToken");
            expect(ticketController.deleteTicket).toHaveBeenCalled();
        });
    });
});