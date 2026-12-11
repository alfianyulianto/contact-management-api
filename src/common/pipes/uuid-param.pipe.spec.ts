import {UUIDParamPipe} from "./uuid-param.pipe";

describe("UUIDParamPipe", () => {
    it("should be defined", () => {
        expect(new UUIDParamPipe()).toBeDefined();
    });

    it("should be able to transform a valid UUID", async () => {
        const pipe = new UUIDParamPipe();
        const validUUID = "5e89a791-69f0-49b3-8e9b-db3ef6cd62eb";
        const metadata = {type: "param", metatype: String, data: "contactId"};
        await expect(pipe.transform(validUUID, metadata)).resolves.toEqual(validUUID);
    });

    it("should reject an invalid UUID", async () => {
        const pipe = new UUIDParamPipe();
        const invalidUUID = "invalid-uuid";
        const metadata = {type: "param", metatype: String, data: "contactId"};
        await expect(pipe.transform(invalidUUID, metadata)).rejects.toThrow();
    });
});
