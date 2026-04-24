export interface RetrievePackageInput {
    lockerId: string;
    pickupCode: string;
}

export interface RetrievePackageOutput {
    packageId: string;
    trackingId: string;
    recipientId: string;
    retrievedAt: Date;
    storageDays: number;
    totalCharge: number;
}
