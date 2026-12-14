import { expect, it } from "vitest";
import { formatPhone, isEmail, normalizePhone } from "./validate";

it("normalizes Kazakhstan phone numbers", () => {
  expect(normalizePhone("+7 777 100 66 67")).toBe("+77771006667");
  expect(normalizePhone("8 (777) 100-66-67")).toBe("+77771006667");
  expect(normalizePhone("77771006667")).toBe("+77771006667");
  expect(normalizePhone("+7 777 100 66")).toBeNull();
  expect(normalizePhone("+1 202 555 0100")).toBeNull();
  expect(normalizePhone("+7 111 111 11 11")).toBeNull(); // user test 13.12.2026: a KZ number starts with 7 after +7
});

it("formats the phone field as it's typed or pasted", () => {
  expect(["+7 ", "+7 7", "+7 7771", "+7 777 100 66 671", "87771006667", "8 (777) 100-66-67", "7771006667", "+77771006667", ""].map(formatPhone)).toEqual([
    "",
    "+7 7",
    "+7 777 1",
    "+7 777 100 66 67",
    "+7 777 100 66 67",
    "+7 777 100 66 67",
    "+7 777 100 66 67",
    "+7 777 100 66 67",
    "",
  ]);
  expect(normalizePhone(formatPhone("87771006667"))).toBe("+77771006667");
});

it("checks an e-mail looks like one", () => {
  expect(["zakaz@tulpan.org", "a.b+c@mail.kz"].every(isEmail)).toBe(true);
  expect(["", "zakaz", "zakaz@tulpan", "zakaz@tulpan.o", "a b@mail.kz", "@mail.kz"].some(isEmail)).toBe(false);
});
