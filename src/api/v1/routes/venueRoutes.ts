import express, { Router } from "express";
import { validateRequest } from "../middleware/validate";
import { venueSchemas } from "../validations/venueValidation";
import * as venueController from "../controllers/venueController";
import authenticate from "../middleware/authenticate";
import isAuthorized from "../middleware/authorize";

const router: Router = express.Router();

router.get("/", authenticate, venueController.getAllVenues);
router.post(
    "/",
    authenticate,
    isAuthorized({ hasRole: ["admin"] }),
    validateRequest(venueSchemas.create),
    venueController.createVenue
);
router.get(
    "/:id",
    authenticate,
    validateRequest(venueSchemas.getById),
    venueController.getVenueById
);
router.put(
    "/:id",
    authenticate,
    isAuthorized({ hasRole: ["admin"] }),
    validateRequest(venueSchemas.update),
    venueController.updateVenue
);
router.delete(
    "/:id",
    authenticate,
    isAuthorized({ hasRole: ["admin"] }),
    validateRequest(venueSchemas.delete),
    venueController.deleteVenue
);

export default router;