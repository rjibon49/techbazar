// ==========================================
// Product Information Row
// ==========================================

export interface ProductInformationRow {
  key: string;

  label: string;

  value: string;
}

// ==========================================
// Product Category Information
// ==========================================

export interface ProductInformationCategory {
  id: number;

  name: string;

  href: string | null;
}

// ==========================================
// Product Information Model
// ==========================================

export interface ProductInformationData {
  descriptionHtml: string;

  shortDescriptionHtml: string;

  specifications:
    ProductInformationRow[];

  additionalInformation:
    ProductInformationRow[];

  categories:
    ProductInformationCategory[];

  isPasswordProtected: boolean;
}