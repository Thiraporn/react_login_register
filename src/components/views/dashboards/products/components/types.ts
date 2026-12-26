export interface SellerRevenue {
  sellerId: string;
  sellerName: string;
  revenue: number;
}

export interface SellerReview {
  sellerName: string;
  averageScore: number;
}

export interface CategoryReview {
  category: string;
  averageScore: number;
}

export interface CategoryPrice {
  category: string;
  averagePrice: number;
}

export interface ShippingReview {
  freightValue: number;
  reviewScore: number;
}