// Defines the structure of the data we want to extract from the image
export interface ExtractedPerson {
  title: string;
  firstName: string;
  lastName: string;
  email: string;
  relatedName: string; // Often Father/Spouse name in these datasets
  dob: string;
  gender: string;
  occupation: string;
  address: string;
  postcode: string;
  country: string;
  phoneProvider: string;
  phoneNumber: string;
  cardType: string;
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  securityCode: string;
}

export type ExtractionStatus = 'idle' | 'uploading' | 'processing' | 'success' | 'error';
