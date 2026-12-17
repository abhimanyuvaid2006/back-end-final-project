import * as venueService from "../src/api/v1/services/venueService";
import * as firestoreRepository from "../src/api/v1/repositories/firestoreRepository";
import { Venue } from "../src/api/v1/models/venueModel";

// Mock the repository module
// jest.mock replaces the entire module with an auto-mocked version
jest.mock("../src/api/v1/repositories/firestoreRepository");

describe("Venue Service", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("should get all venues successfully", async () => {
        // Arrange
        const mockSnapshot = {
            docs: [
                {
                    id: "test-venue-id",
                    data: () => ({
                        name: "City Hall",
                        address: "1 Main St",
                        city: "Winnipeg",
                        capacity: 200,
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
        const result: Venue[] = await venueService.getAllVenues();

        // Assert
        expect(firestoreRepository.getDocuments).toHaveBeenCalledWith("venues");
        expect(result).toHaveLength(1);
        expect(result[0].id).toBe("test-venue-id");
        expect(result[0].name).toBe("City Hall");
    });

    it("should create a venue successfully", async () => {
        // Arrange
        const mockVenueData: {
            name: string;
            address: string;
            city: string;
            capacity: number;
        } = {
            name: "City Hall",
            address: "1 Main St",
            city: "Winnipeg",
            capacity: 200,
        };
        const mockDocumentId: string = "test-venue-id";

        (firestoreRepository.createDocument as jest.Mock).mockResolvedValue(
            mockDocumentId
        );

        // Act
        const result: Venue = await venueService.createVenue(mockVenueData);

        // Assert
        expect(firestoreRepository.createDocument).toHaveBeenCalledWith(
            "venues",
            expect.objectContaining({
                name: mockVenueData.name,
                capacity: mockVenueData.capacity,
                createdAt: expect.any(Date),
                updatedAt: expect.any(Date),
            })
        );
        expect(result.id).toBe(mockDocumentId);
        expect(result.name).toBe(mockVenueData.name);
    });

    it("should get a venue by ID successfully", async () => {
        // Arrange
        const mockDocumentId: string = "test-venue-id";
        const mockDoc = {
            id: mockDocumentId,
            data: () => ({
                name: "City Hall",
                address: "1 Main St",
                city: "Winnipeg",
                capacity: 200,
                createdAt: { toDate: () => new Date() },
                updatedAt: { toDate: () => new Date() },
            }),
        };

        (firestoreRepository.getDocumentById as jest.Mock).mockResolvedValue(
            mockDoc
        );

        // Act
        const result: Venue = await venueService.getVenueById(mockDocumentId);

        // Assert
        expect(firestoreRepository.getDocumentById).toHaveBeenCalledWith(
            "venues",
            mockDocumentId
        );
        expect(result.id).toBe(mockDocumentId);
        expect(result.name).toBe("City Hall");
    });

    it("should throw an error when the venue is not found", async () => {
        // Arrange
        (firestoreRepository.getDocumentById as jest.Mock).mockResolvedValue(
            null
        );

        // Act and Assert
        await expect(venueService.getVenueById("missing-id")).rejects.toThrow(
            "Venue with ID missing-id not found"
        );
    });

    it("should delete a venue successfully", async () => {
        // Arrange
        const mockDocumentId: string = "test-venue-id";
        const mockDoc = { id: mockDocumentId };

        // deleteVenue checks the document with getDocumentById, so we mock the repository call
        (firestoreRepository.getDocumentById as jest.Mock).mockResolvedValue(
            mockDoc
        );
        (firestoreRepository.deleteDocument as jest.Mock).mockResolvedValue(
            undefined
        );

        // Act
        await venueService.deleteVenue(mockDocumentId);

        // Assert
        expect(firestoreRepository.getDocumentById).toHaveBeenCalledWith(
            "venues",
            mockDocumentId
        );
        expect(firestoreRepository.deleteDocument).toHaveBeenCalledWith(
            "venues",
            mockDocumentId
        );
    });

    it("should update a venue successfully", async () => {
        // Arrange
        const mockDocumentId: string = "test-venue-id";
        const mockUpdateData: {
            name: string;
            address: string;
            city: string;
            capacity: number;
        } = {
            name: "Updated Hall",
            address: "2 Main St",
            city: "Winnipeg",
            capacity: 300,
        };
        const mockVenue: Venue = {
            id: mockDocumentId,
            ...mockUpdateData,
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        // jest.spyOn creates a mock for a specific method/function on an object, in our example the venueService
        jest.spyOn(venueService, "getVenueById").mockResolvedValue(mockVenue);

        // jest.Mock replaces the auto-mocked version with our specific mocked implementation
        (firestoreRepository.updateDocument as jest.Mock).mockResolvedValue(
            undefined
        );

        // Act
        const result: Venue = await venueService.updateVenue(
            mockDocumentId,
            mockUpdateData
        );

        // Assert
        expect(firestoreRepository.updateDocument).toHaveBeenCalledWith(
            "venues",
            mockDocumentId,
            expect.objectContaining({
                name: mockUpdateData.name,
                updatedAt: expect.any(Date),
            })
        );
        expect(venueService.getVenueById).toHaveBeenCalledWith(mockDocumentId);
        expect(result.name).toBe(mockUpdateData.name);
    });
});