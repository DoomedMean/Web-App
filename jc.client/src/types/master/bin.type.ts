export interface Bin {
  binID: number;
  binName: string;
  locationID: number;
  locationCode: string;
  locationName: string;
  description?: string;
  isActive: boolean;
}

export interface BinRequest {
  page: number;
  pageSize: number;
  searchTerm?: string | null;
  locationID?: number | null;
  status?: string | null;
}