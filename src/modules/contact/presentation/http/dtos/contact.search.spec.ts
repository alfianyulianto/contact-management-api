import {ContactSearch} from "./contact.search";
import {plainToInstance} from "class-transformer";

describe("ContactSearch", () => {
    it("should be defined", () => {
        expect(new ContactSearch()).toBeDefined();
    });

    it("transforms string page and per_page to numbers", () => {
        const result = plainToInstance(ContactSearch, {
            page: "3",
            per_page: "20",
        });

        expect(result.page).toBe(3);
        expect(typeof result.page).toBe("number");
        expect(result.per_page).toBe(20);
        expect(typeof result.per_page).toBe("number");
    });
});


