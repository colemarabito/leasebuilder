export interface LandlordInfo {
  name: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  phone: string;
  email: string;
  emergencyContact: string;
  emergencyPhone: string;
}

export interface PropertyInfo {
  address: string;
  city: string;
  state: string;
  zip: string;
  unitNumber: string;
  propertyType: 'apartment' | 'house' | 'duplex' | 'condo' | 'townhouse' | 'other';
  bedrooms: number;
  bathrooms: number;
  appliances: string[];
  parkingIncluded: boolean;
  parkingSpots: number;
  storageIncluded: boolean;
}

export interface TenantInfo {
  tenants: { name: string }[];
  occupants: { name: string }[];
  emergencyContact: string;
  emergencyPhone: string;
}

export interface LeaseTerms {
  leaseType: 'fixed' | 'month-to-month';
  startDate: string;
  endDate: string;
  monthlyRent: number;
  rentDueDay: number;
  gracePeriodDays: number;
  lateFeeAmount: number;
  securityDeposit: number;
  depositLocation: string;
  paymentMethods: string[];
}

export interface RulesAndPolicies {
  petsAllowed: boolean;
  petDeposit: number;
  monthlyPetRent: number;
  petRestrictions: string;
  smokingAllowed: boolean;
  smokingDetails: string;
  guestPolicy: string;
  quietHoursStart: string;
  quietHoursEnd: string;
  maintenanceResponsibility: string;
  lawnCare: 'landlord' | 'tenant';
  snowRemoval: 'landlord' | 'tenant';
  sublettingAllowed: boolean;
}

export type UtilityPayer = 'landlord' | 'tenant';

export interface Utilities {
  electric: UtilityPayer;
  gas: UtilityPayer;
  waterSewer: UtilityPayer;
  trash: UtilityPayer;
  internet: UtilityPayer;
  cable: UtilityPayer;
}

export interface OhioDisclosures {
  buildingPreYear1978: boolean;
  leadPaintKnown: boolean;
  leadPaintDisclosure: string;
  carbonMonoxideDetectors: boolean;
  moldDisclosure: string;
}

export interface AdditionalTerms {
  customClauses: string;
  moveInInspection: boolean;
  keyDetails: string;
}

export interface LeaseData {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  landlord: LandlordInfo;
  property: PropertyInfo;
  tenant: TenantInfo;
  terms: LeaseTerms;
  rules: RulesAndPolicies;
  utilities: Utilities;
  ohioDisclosures: OhioDisclosures;
  additional: AdditionalTerms;
}

export type WizardStep = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export const WIZARD_STEPS: { step: WizardStep; title: string; description: string }[] = [
  { step: 1, title: 'Landlord Info', description: 'Your contact information' },
  { step: 2, title: 'Property Info', description: 'Property details' },
  { step: 3, title: 'Tenant Info', description: 'Tenant and occupant details' },
  { step: 4, title: 'Lease Terms', description: 'Rent, dates, and deposits' },
  { step: 5, title: 'Rules & Policies', description: 'Property rules' },
  { step: 6, title: 'Utilities', description: 'Utility responsibilities' },
  { step: 7, title: 'Ohio Disclosures', description: 'Required Ohio disclosures' },
  { step: 8, title: 'Additional Terms', description: 'Custom clauses and extras' },
];

export const DEFAULT_APPLIANCES = [
  'Stove/Oven',
  'Refrigerator',
  'Dishwasher',
  'Microwave',
  'Washer',
  'Dryer',
  'Garbage Disposal',
];

export const DEFAULT_PAYMENT_METHODS = [
  'Check',
  'Money Order',
  'Bank Transfer',
  'Online Payment',
  'Cash',
];

export const PROPERTY_TYPES: { value: PropertyInfo['propertyType']; label: string }[] = [
  { value: 'apartment', label: 'Apartment' },
  { value: 'house', label: 'House' },
  { value: 'duplex', label: 'Duplex' },
  { value: 'condo', label: 'Condo' },
  { value: 'townhouse', label: 'Townhouse' },
  { value: 'other', label: 'Other' },
];
