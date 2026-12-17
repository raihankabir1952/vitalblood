import districtsJson from "@/data/districts.json";
import upazilasJson from "@/data/upazilas.json";

export const districts =
  districtsJson.find(
    (item) => item.type === "table" && item.name === "districts"
  )?.data || [];

export const upazilas =
  upazilasJson.find(
    (item) => item.type === "table" && item.name === "upazilas"
  )?.data || [];

// Get upazilas that belong to the selected district
export const getUpazilasByDistrict = (districtId) => {
  if (!districtId) return [];
  return upazilas.filter((upazila) => upazila.district_id === districtId);
};
