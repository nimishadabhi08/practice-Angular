export class TrackingRequest {
    public id: string;
    public timezone: string;

    constructor(
        _id: number,
        _timezone: number
    ) {
        this.id = _id.toString();
        this.timezone = _timezone.toString();
    }
}
