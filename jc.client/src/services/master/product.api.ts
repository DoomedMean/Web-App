import api from '../api';
import type { CreateProductDto, Product } from '../../types/master/index';

export const productAPI = {
  getAll: async (isMasterPage: boolean = false): Promise<Product[]> => {
    const response = await api.get<Product[]>('/api/master/Product', {
      params: { isMasterPage },
    });
    return response.data;
  },

  getById: async (id: number): Promise<Product> => {
    const response = await api.get<Product>(`/api/master/Product/${id}`);
    return response.data;
  },

  create: async (data: CreateProductDto): Promise<Product> => {    
    const response = await api.post<Product>('/api/master/Product', data);
    return response.data;
  },

  update: async (id: number, data: CreateProductDto): Promise<Product> => {
    const response = await api.put<Product>(`/api/master/Product/${id}`, data);
    return response.data;
  },

  uploadImages: async (
    productId: number,
    imagesFiles?: File[],
    removedImageIDs?: number[],
    primaryImageID?: number,
    primaryNewImageIndex?: number
  ): Promise<void> => {
    const formData = new FormData();

    // Add new image files
    if (imagesFiles && imagesFiles.length > 0) {
      imagesFiles.forEach(file => {
        formData.append('ImagesFiles', file);
      });
    }

    // Add removed image IDs
    if (removedImageIDs && removedImageIDs.length > 0) {
      removedImageIDs.forEach((id, index) => {
        formData.append(`RemovedImageIDs[${index}]`, id.toString());
      });
    }

    // Add primary image settings
    if (primaryImageID !== undefined && primaryImageID !== null) {
      formData.append('PrimaryImageID', primaryImageID.toString());
    }

    if (primaryNewImageIndex !== undefined && primaryNewImageIndex !== null) {
      formData.append('PrimaryNewImageIndex', primaryNewImageIndex.toString());
    }

    await api.post(`/api/master/Product/${productId}/images`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/master/Product/${id}`);
  },

  search: async (searchTerm: string): Promise<Product[]> => {
    const response = await api.get<Product[]>(`/api/master/Product/search?term=${searchTerm}`);
    return response.data;
  },

  toggleStatus: async (id: number): Promise<Product> => {
    const response = await api.patch<Product>(`/api/master/Product/${id}/status`);
    return response.data;
  },

  GetAllListName: async (): Promise<Product[]> => {
    const response = await api.get<Product[]>('/api/master/Product/list', {});
    return response.data;
  },

  bulkUpdate: async (file: File): Promise<{ message: string }> => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post<{ message: string }>('/api/master/Product/bulk-update', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};