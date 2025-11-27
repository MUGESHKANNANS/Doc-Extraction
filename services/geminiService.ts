import { GoogleGenAI, Schema, Type } from "@google/genai";
import { ExtractedPerson } from "../types";

// Define the schema for the output to ensure Gemini returns strict JSON
const personSchema: Schema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING },
      firstName: { type: Type.STRING },
      lastName: { type: Type.STRING },
      email: { type: Type.STRING },
      relatedName: { type: Type.STRING, description: "Name of relation like father or spouse often listed next to main name" },
      dob: { type: Type.STRING, description: "Date of Birth in DD/MM/YYYY format" },
      gender: { type: Type.STRING },
      occupation: { type: Type.STRING },
      address: { type: Type.STRING, description: "Full street address line" },
      postcode: { type: Type.STRING },
      country: { type: Type.STRING },
      phoneProvider: { type: Type.STRING, description: "e.g., T-Mobile, Orange, Virgin" },
      phoneNumber: { type: Type.STRING },
      cardType: { type: Type.STRING, description: "e.g., Master Card, Visa" },
      cardNumber: { type: Type.STRING, description: "Credit card number" },
      expiryDate: { type: Type.STRING },
      cvv: { type: Type.STRING, description: "3 digit code often near card info" },
      securityCode: { type: Type.STRING, description: "Any other alphanumeric security code found" },
    },
    required: ["firstName", "lastName", "email"],
  },
};

export const extractDataFromImage = async (apiKey: string, base64Image: string): Promise<ExtractedPerson[]> => {
  const ai = new GoogleGenAI({ apiKey });

  // Clean the base64 string if it contains the data URI prefix
  const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, "");

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/png", // Assuming PNG based on screenshot, but works for generic images
              data: cleanBase64,
            },
          },
          {
            text: `Analyze this image which contains unstructured data records of people. 
            The text is cluttered and may have noise characters.
            Extract details for every person listed in the image.
            
            Look for patterns like:
            - Names (e.g., Sonal Lakhani, Teresa Ecclestone)
            - Emails (e.g., sonallakhani@...)
            - Addresses (often split across lines)
            - Dates (DOB, Expiry)
            - Credit card details (Master Card, Visa, long numbers)
            
            Return the data as a strictly valid JSON array based on the provided schema.`,
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: personSchema,
        temperature: 0.1, // Low temperature for high extraction accuracy
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No data returned from Gemini.");
    }

    const data = JSON.parse(text) as ExtractedPerson[];
    return data;
  } catch (error) {
    console.error("Gemini Extraction Error:", error);
    throw new Error("Failed to extract data. Please check your API key and try again.");
  }
};
