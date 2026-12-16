import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  getEgyptChildren,
  getEgyptLocation,
  getEgyptAddressOptions,
  searchEgyptAddressOptions,
} from "@/lib/egyptAddresses";
import {
  resolveEgyptAddressSelection,
  toEgyptAddressFormValues,
} from "@/lib/egyptAddressForm";
import { egyptLocationsPayloadSchema } from "@/validation/egyptAddress";
import { checkoutAddressSchema } from "@/validation/checkout";

const rawDataset = JSON.parse(readFileSync(new URL("../../backend/data/egyptAdministrativeDivisions.json", import.meta.url), "utf8"));
const payload = egyptLocationsPayloadSchema.parse({
  dataset: {
    key: "EGYPT_ADMIN_TEST",
    name: "Egypt administrative divisions",
    source: rawDataset.source,
    counts: rawDataset.counts,
  },
  locations: rawDataset.locations,
});

const locations = payload.locations;

describe("Egypt hierarchical addresses", () => {
  it("loads the full official dataset", () => {
    expect(payload.dataset.counts).toEqual({
      governorate: 27,
      district: 365,
      shiyakha: 5716,
    });
    expect(locations).toHaveLength(6108);
    expect(new Set(locations.map((location) => location.id)).size).toBe(6108);
  });

  it("keeps every child linked to a valid parent level", () => {
    for (const location of locations) {
      if (!location.parentId) {
        expect(location.type).toBe("governorate");
        continue;
      }
      const parent = getEgyptLocation(locations, location.parentId);
      expect(parent).toBeDefined();
      expect(parent?.type).toBe(
        location.type === "district" ? "governorate" : "district",
      );
    }
    expect(getEgyptChildren(locations, null, "governorate")).toHaveLength(27);
  });

  it("filters children by the selected parent and searches both names", () => {
    const cairo = getEgyptAddressOptions(locations, null, "governorate", "en").find(
      (option) => option.label === "Cairo",
    );
    expect(cairo).toBeDefined();
    const districts = getEgyptAddressOptions(locations, cairo?.value ?? "", "district", "en");
    expect(districts.some((option) => option.label === "Nasr City")).toBe(true);

    const arabicCairo = getEgyptAddressOptions(locations, null, "governorate", "ar").find(
      (option) => option.label === locations.find((location) => location.id === cairo?.value)?.nameAr,
    );
    const arabicDistricts = getEgyptAddressOptions(
      locations,
      arabicCairo?.value ?? "",
      "district",
      "ar",
    );
    expect(arabicDistricts.length).toBeGreaterThan(0);
    expect(searchEgyptAddressOptions(arabicDistricts, arabicDistricts[0]?.label ?? "").length).toBeGreaterThan(0);
    expect(searchEgyptAddressOptions(districts, "Nasr City").some((option) => option.label === "Nasr City")).toBe(true);
  });

  it("clears dependent selections and produces checkout-safe names", () => {
    const governorateOnly = resolveEgyptAddressSelection(locations, {
      governorate: "Cairo",
      city: "",
      district: "",
    });
    expect(governorateOnly.governorateId).toBeTruthy();
    expect(governorateOnly.districtId).toBe("");
    expect(governorateOnly.shiyakhaId).toBe("");

    const cairoId = governorateOnly.governorateId;
    const nasrCity = getEgyptChildren(locations, cairoId, "district").find(
      (location) => location.nameEn === "Nasr City",
    );
    expect(nasrCity).toBeDefined();
    const firstShiyakha = getEgyptChildren(locations, nasrCity?.id ?? "", "shiyakha")[0];
    expect(firstShiyakha).toBeDefined();

    const full = resolveEgyptAddressSelection(locations, {
      governorate: "Cairo",
      city: "Nasr City",
      district: firstShiyakha?.nameAr ?? "",
    });
    const values = toEgyptAddressFormValues(locations, full);
    expect(values.governorate).toBe("Cairo");
    expect(values.city).toBe("Nasr City");
    expect(values.district).toBe(firstShiyakha?.nameAr);
    expect(values.district.length).toBeLessThanOrEqual(60);
    expect(
      checkoutAddressSchema.safeParse({ ...values, street: "Street 1" }).success,
    ).toBe(true);
  });

  it("matches alternate Arabic spellings and keeps same-name markaz and city distinct", () => {
    const governorates = getEgyptAddressOptions(locations, null, "governorate", "ar");
    expect(searchEgyptAddressOptions(governorates, "\u0627\u0633\u064a\u0648\u0637")[0]?.value).toBe("EG25");
    const districts = getEgyptAddressOptions(locations, "EG14", "district", "en");
    const matches = searchEgyptAddressOptions(districts, "banha");
    const markaz = matches.find((row) => row.value === "EG1402");
    expect(markaz?.label).not.toBe(matches.find((row) => row.value === "EG1401")?.label);
    const village = getEgyptChildren(locations, "EG1402", "shiyakha")[0];
    const values = toEgyptAddressFormValues(locations, {
      governorateId: "EG14", districtId: "EG1402", shiyakhaId: village.id,
    });
    expect(resolveEgyptAddressSelection(locations, values, markaz?.value)).toEqual({
      governorateId: "EG14", districtId: "EG1402", shiyakhaId: village.id,
    });
  });
});
