import * as ticketService from "../src/api/v1/services/ticketService";
import * as firestoreRepository from "../src/api/v1/repositories/firestoreRepository";
import { Ticket } from "../src/api/v1/models/ticketModel";

// Mock the repository module
// jest.mock replaces the entire module with an auto-mocked version
jest.mock("../src/api/v1/repositories/firestoreRepository");

describe("Ticket Service", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    // An event that allows 10 tickets, used by the capacity check
    const mockEventDoc = {
        id: "test-event-id",
        data: () => ({ maxTickets: 10 }),
    };

    it("should get all tickets successfully", async () => {
        // Arrange
        const mockSnapshot = {
            docs: [
                {
                    id: "test-ticket-id",
                    data: () => ({
                        eventId: "test-event-id",
                        userId: "test-user-id",
                        quantity: 2,
                        status: "booked",
                        createdAt: { toDate: () => new Date() },
                        updatedAt: { toDate: () => new Date() },
                    }),
                },
            ],
        };

        (firestoreRepository.getDocuments as jest.Mock).mockResolvedValue(
            mockSnapshot
        );

        // Act
        const result: Ticket[] = await ticketService.getAllTickets();

        // Assert
        expect(firestoreRepository.getDocuments).toHaveBeenCalledWith(
            "tickets"
        );
        expect(result).toHaveLength(1);
        expect(result[0].id).toBe("test-ticket-id");
        expect(result[0].quantity).toBe(2);
    });

    it("should book a ticket successfully when there is space", async () => {
        // Arrange
        const mockTicketData: {
            eventId: string;
            userId: string;
            quantity: number;
        } = {
            eventId: "test-event-id",
            userId: "test-user-id",
            quantity: 2,
        };
        const mockDocumentId: string = "test-ticket-id";

        // The capacity check reads the event, then all existing tickets
        (firestoreRepository.getDocumentById as jest.Mock).mockResolvedValue(
            mockEventDoc
        );
        (firestoreRepository.getDocuments as jest.Mock).mockResolvedValue({
            docs: [],
        });
        (firestoreRepository.createDocument as jest.Mock).mockResolvedValue(
            mockDocumentId
        );

        // Act
        const result: Ticket = await ticketService.createTicket(mockTicketData);

        // Assert
        expect(firestoreRepository.createDocument).toHaveBeenCalledWith(
            "tickets",
            expect.objectContaining({
                eventId: mockTicketData.eventId,
                quantity: mockTicketData.quantity,
                status: "booked",
                createdAt: expect.any(Date),
                updatedAt: expect.any(Date),
            })
        );
        expect(result.id).toBe(mockDocumentId);
        expect(result.status).toBe("booked");
    });

    it("should throw an error when the event is full", async () => {
        // Arrange
        const mockTicketData: {
            eventId: string;
            userId: string;
            quantity: number;
        } = {
            eventId: "test-event-id",
            userId: "test-user-id",
            quantity: 2,
        };

        // 9 tickets are already booked, so 2 more would pass the max of 10
        (firestoreRepository.getDocumentById as jest.Mock).mockResolvedValue(
            mockEventDoc
        );
        (firestoreRepository.getDocuments as jest.Mock).mockResolvedValue({
            docs: [
                {
                    id: "existing-ticket-id",
                    data: () => ({
                        eventId: "test-event-id",
                        status: "booked",
                        quantity: 9,
                    }),
                },
            ],
        });

        // Act and Assert
        await expect(
            ticketService.createTicket(mockTicketData)
        ).rejects.toThrow(
            "Not enough tickets available for event test-event-id"
        );
        expect(firestoreRepository.createDocument).not.toHaveBeenCalled();
    });

    it("should throw an error when booking a ticket for an event that does not exist", async () => {
        // Arrange
        const mockTicketData: {
            eventId: string;
            userId: string;
            quantity: number;
        } = {
            eventId: "missing-event-id",
            userId: "test-user-id",
            quantity: 2,
        };

        (firestoreRepository.getDocumentById as jest.Mock).mockResolvedValue(
            null
        );

        // Act and Assert
        await expect(
            ticketService.createTicket(mockTicketData)
        ).rejects.toThrow("Event with ID missing-event-id not found");
    });

    it("should get a ticket by ID successfully", async () => {
        // Arrange
        const mockDocumentId: string = "test-ticket-id";
        const mockDoc = {
            id: mockDocumentId,
            data: () => ({
                eventId: "test-event-id",
                userId: "test-user-id",
                quantity: 2,
                status: "booked",
                createdAt: { toDate: () => new Date() },
                updatedAt: { toDate: () => new Date() },
            }),
        };

        (firestoreRepository.getDocumentById as jest.Mock).mockResolvedValue(
            mockDoc
        );

        // Act
        const result: Ticket = await ticketService.getTicketById(
            mockDocumentId
        );

        // Assert
        expect(firestoreRepository.getDocumentById).toHaveBeenCalledWith(
            "tickets",
            mockDocumentId
        );
        expect(result.id).toBe(mockDocumentId);
        expect(result.quantity).toBe(2);
    });

    it("should throw an error when the ticket is not found", async () => {
        // Arrange
        (firestoreRepository.getDocumentById as jest.Mock).mockResolvedValue(
            null
        );

        // Act and Assert
        await expect(ticketService.getTicketById("missing-id")).rejects.toThrow(
            "Ticket with ID missing-id not found"
        );
    });

    it("should delete a ticket successfully", async () => {
        // Arrange
        const mockDocumentId: string = "test-ticket-id";
        const mockDoc = { id: mockDocumentId };

        // deleteTicket checks the document with getDocumentById (not getTicketById), so we mock the repository call
        (firestoreRepository.getDocumentById as jest.Mock).mockResolvedValue(
            mockDoc
        );
        (firestoreRepository.deleteDocument as jest.Mock).mockResolvedValue(
            undefined
        );

        // Act
        await ticketService.deleteTicket(mockDocumentId);

        // Assert
        expect(firestoreRepository.getDocumentById).toHaveBeenCalledWith(
            "tickets",
            mockDocumentId
        );
        expect(firestoreRepository.deleteDocument).toHaveBeenCalledWith(
            "tickets",
            mockDocumentId
        );
    });

    it("should update a ticket successfully", async () => {
        // Arrange
        const mockDocumentId: string = "test-ticket-id";
        const mockUpdateData: {
            quantity: number;
            status: string;
        } = {
            quantity: 3,
            status: "booked",
        };
        const mockTicket: Ticket = {
            id: mockDocumentId,
            eventId: "test-event-id",
            userId: "test-user-id",
            ...mockUpdateData,
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        // jest.spyOn creates a mock for a specific method/function on an object, in our example the ticketService
        jest.spyOn(ticketService, "getTicketById").mockResolvedValue(
            mockTicket
        );

        // A booked update runs the capacity check, so we mock the event and the existing tickets
        (firestoreRepository.getDocumentById as jest.Mock).mockResolvedValue(
            mockEventDoc
        );
        (firestoreRepository.getDocuments as jest.Mock).mockResolvedValue({
            docs: [],
        });

        // jest.Mock replaces the auto-mocked version with our specific mocked implementation
        (firestoreRepository.updateDocument as jest.Mock).mockResolvedValue(
            undefined
        );

        // Act
        const result: Ticket = await ticketService.updateTicket(
            mockDocumentId,
            mockUpdateData
        );

        // Assert
        expect(firestoreRepository.updateDocument).toHaveBeenCalledWith(
            "tickets",
            mockDocumentId,
            expect.objectContaining({
                quantity: mockUpdateData.quantity,
                updatedAt: expect.any(Date),
            })
        );
        expect(ticketService.getTicketById).toHaveBeenCalledWith(
            mockDocumentId
        );
        expect(result.quantity).toBe(mockUpdateData.quantity);
    });
});