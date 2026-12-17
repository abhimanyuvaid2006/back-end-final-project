import * as eventService from "../src/api/v1/services/eventService";
import * as firestoreRepository from "../src/api/v1/repositories/firestoreRepository";
import { Event } from "../src/api/v1/models/eventModel";

// Mock the repository module
// jest.mock replaces the entire module with an auto-mocked version
jest.mock("../src/api/v1/repositories/firestoreRepository");

describe("Event Service", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("should get all events successfully", async () => {
        // Arrange
        const mockSnapshot = {
            docs: [
                {
                    id: "test-event-id",
                    data: () => ({
                        title: "Spring Concert",
                        description: "Live music",
                        venueId: "test-venue-id",
                        date: "2030-01-01",
                        ticketPrice: 25,
                        maxTickets: 100,
                        status: "upcoming",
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
        const result: Event[] = await eventService.getAllEvents();

        // Assert
        expect(firestoreRepository.getDocuments).toHaveBeenCalledWith("events");
        expect(result).toHaveLength(1);
        expect(result[0].id).toBe("test-event-id");
        expect(result[0].title).toBe("Spring Concert");
    });

    it("should create an event successfully", async () => {
        // Arrange
        const mockEventData: {
            title: string;
            description: string;
            venueId: string;
            date: string;
            ticketPrice: number;
            maxTickets: number;
        } = {
            title: "Spring Concert",
            description: "Live music",
            venueId: "test-venue-id",
            date: "2030-01-01",
            ticketPrice: 25,
            maxTickets: 100,
        };
        const mockDocumentId: string = "test-event-id";

        // createEvent checks that the venue exists with getDocumentById
        (firestoreRepository.getDocumentById as jest.Mock).mockResolvedValue({
            id: "test-venue-id",
        });
        (firestoreRepository.createDocument as jest.Mock).mockResolvedValue(
            mockDocumentId
        );

        // Act
        const result: Event = await eventService.createEvent(mockEventData);

        // Assert
        expect(firestoreRepository.getDocumentById).toHaveBeenCalledWith(
            "venues",
            "test-venue-id"
        );
        expect(firestoreRepository.createDocument).toHaveBeenCalledWith(
            "events",
            expect.objectContaining({
                title: mockEventData.title,
                maxTickets: mockEventData.maxTickets,
                status: "upcoming",
                createdAt: expect.any(Date),
                updatedAt: expect.any(Date),
            })
        );
        expect(result.id).toBe(mockDocumentId);
        expect(result.status).toBe("upcoming");
    });

    it("should throw an error when creating an event for a venue that does not exist", async () => {
        // Arrange
        const mockEventData: {
            title: string;
            description: string;
            venueId: string;
            date: string;
            ticketPrice: number;
            maxTickets: number;
        } = {
            title: "Spring Concert",
            description: "Live music",
            venueId: "missing-venue-id",
            date: "2030-01-01",
            ticketPrice: 25,
            maxTickets: 100,
        };

        (firestoreRepository.getDocumentById as jest.Mock).mockResolvedValue(
            null
        );

        // Act and Assert
        await expect(eventService.createEvent(mockEventData)).rejects.toThrow(
            "Venue with ID missing-venue-id not found"
        );
        expect(firestoreRepository.createDocument).not.toHaveBeenCalled();
    });

    it("should get an event by ID successfully", async () => {
        // Arrange
        const mockDocumentId: string = "test-event-id";
        const mockDoc = {
            id: mockDocumentId,
            data: () => ({
                title: "Spring Concert",
                description: "Live music",
                venueId: "test-venue-id",
                date: "2030-01-01",
                ticketPrice: 25,
                maxTickets: 100,
                status: "upcoming",
                createdAt: { toDate: () => new Date() },
                updatedAt: { toDate: () => new Date() },
            }),
        };

        (firestoreRepository.getDocumentById as jest.Mock).mockResolvedValue(
            mockDoc
        );

        // Act
        const result: Event = await eventService.getEventById(mockDocumentId);

        // Assert
        expect(firestoreRepository.getDocumentById).toHaveBeenCalledWith(
            "events",
            mockDocumentId
        );
        expect(result.id).toBe(mockDocumentId);
        expect(result.title).toBe("Spring Concert");
    });

    it("should throw an error when the event is not found", async () => {
        // Arrange
        (firestoreRepository.getDocumentById as jest.Mock).mockResolvedValue(
            null
        );

        // Act and Assert
        await expect(eventService.getEventById("missing-id")).rejects.toThrow(
            "Event with ID missing-id not found"
        );
    });

    it("should delete an event successfully", async () => {
        // Arrange
        const mockDocumentId: string = "test-event-id";
        const mockDoc = { id: mockDocumentId };

        // deleteEvent checks the document with getDocumentById (not getEventById), so we mock the repository call
        (firestoreRepository.getDocumentById as jest.Mock).mockResolvedValue(
            mockDoc
        );
        (firestoreRepository.deleteDocument as jest.Mock).mockResolvedValue(
            undefined
        );

        // Act
        await eventService.deleteEvent(mockDocumentId);

        // Assert
        expect(firestoreRepository.getDocumentById).toHaveBeenCalledWith(
            "events",
            mockDocumentId
        );
        expect(firestoreRepository.deleteDocument).toHaveBeenCalledWith(
            "events",
            mockDocumentId
        );
    });

    it("should update an event successfully", async () => {
        // Arrange
        const mockDocumentId: string = "test-event-id";
        const mockUpdateData: {
            title: string;
            description: string;
            venueId: string;
            date: string;
            ticketPrice: number;
            maxTickets: number;
            status: string;
        } = {
            title: "Updated Concert",
            description: "Updated description",
            venueId: "test-venue-id",
            date: "2030-02-01",
            ticketPrice: 30,
            maxTickets: 150,
            status: "upcoming",
        };
        const mockEvent: Event = {
            id: mockDocumentId,
            ...mockUpdateData,
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        // jest.spyOn creates a mock for a specific method/function on an object, in our example the eventService
        jest.spyOn(eventService, "getEventById").mockResolvedValue(mockEvent);

        // updateEvent also checks that the venue exists with getDocumentById
        (firestoreRepository.getDocumentById as jest.Mock).mockResolvedValue({
            id: "test-venue-id",
        });

        // jest.Mock replaces the auto-mocked version with our specific mocked implementation
        (firestoreRepository.updateDocument as jest.Mock).mockResolvedValue(
            undefined
        );

        // Act
        const result: Event = await eventService.updateEvent(
            mockDocumentId,
            mockUpdateData
        );

        // Assert
        expect(firestoreRepository.updateDocument).toHaveBeenCalledWith(
            "events",
            mockDocumentId,
            expect.objectContaining({
                title: mockUpdateData.title,
                updatedAt: expect.any(Date),
            })
        );
        expect(eventService.getEventById).toHaveBeenCalledWith(mockDocumentId);
        expect(result.title).toBe(mockUpdateData.title);
    });
});