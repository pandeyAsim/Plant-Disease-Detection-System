import api from "./api";

/** Upload a leaf image and get a disease prediction back. */
export const predictDisease = async (imageFile) => {
  const formData = new FormData();
  formData.append("file", imageFile);

  const { data } = await api.post("/predict", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
};

/** Fetch the current user's prediction history. */
export const getHistory = async () => {
  const { data } = await api.get("/history");
  return data;
};

/** Delete a prediction from history by id. */
export const deletePrediction = async (id) => {
  await api.delete(`/history/${id}`);
};

/** Fetch the disease knowledge base list. */
export const getDiseases = async () => {
  const { data } = await api.get("/diseases");
  return data;
};

/** Fetch full detail for a single disease. */
export const getDiseaseById = async (id) => {
  const { data } = await api.get(`/disease/${id}`);
  return data;
};

/**
 * Fetch a random uploaded prediction image for the public landing page.
 * Unauthenticated endpoint -- returns only { image_path }, nothing about
 * who uploaded it or what it was diagnosed as.
 */
export const getRandomGalleryImage = async () => {
  const { data } = await api.get("/gallery/random-image");
  return data;
};
