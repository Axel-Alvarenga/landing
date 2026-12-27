export type CustomFieldType = "TEXT" | "NUMBER" | "SELECT" | "DATE" | "CHECKBOX";

export type CustomField = {
  id: string;
  name: string;
  type: CustomFieldType;
  options: string[];
  required: boolean;
  sortOrder: number;
};

export type CustomFieldValue = {
  fieldId: string;
  value: string;
};

export type SelectedOption = {
  fieldId: string;
  fieldName: string;
  value: string;
};

export type Product = {
  id: string;
  name: string;
  price: number;
  stock: number;
  imageUrl: string | null;
  category: string | null;
  customFieldValues: CustomFieldValue[];
};

export type Store = {
  id: string;
  name: string;
  category: string;
  template: string;
  whatsapp: string;
  slug: string;
  logoUrl: string | null;
  bannerUrl?: string | null;
  description?: string | null;
  address?: string | null;
  mapsUrl?: string | null;
  businessHours?: string | null;
  instagram?: string | null;
  tiktok?: string | null;
  facebook?: string | null;
  offersDelivery?: boolean;
  offersPickup?: boolean;
  deliveryCost?: number | null;
  deliveryNote?: string | null;
  bankDetails?: string | null;
  customFields: CustomField[];
};

export type CartItem = Product & {
  quantity: number;
  cartItemId: string;
  selectedOptions: SelectedOption[];
};

export type TemplateTheme = {
  bg: string;
  text: string;
  accent: string;
  card: string;
  nav: string;
  fontClass?: string;
  radius?: string;
  cardStyle?: string;
  buttonRadius?: string;
  headingClass?: string;
  layout?: "grid" | "menu";
};
