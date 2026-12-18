export interface AuthorizationOptions {
    hasRole: Array<"admin" | "organizer" | "attendee">;
    allowSameUser?: boolean;
}