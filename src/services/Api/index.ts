import axios from 'axios';
import ConfigSettings from '../../preference/ConfigSettings';
import type { LoginResponse, Recipe, RecipeSummary, RecipesResponse } from './types';

const api = axios.create({
  baseURL: ConfigSettings.baseUrl,
  timeout: 10000,
});

export const getRecipes = async (skip: number): Promise<RecipesResponse> => {
  const response = await api.get<RecipesResponse>('/recipes', {
    params: { delay: 3000, limit: 10, skip, select: 'name,image,cuisine,rating' },
  });
  return response.data;
};

export const getRecipe = async (id: number): Promise<Recipe> => {
  const response = await api.get<Recipe>(`/recipes/${id}`, { params: { delay: 3000 } });
  return response.data;
};

export const addRecipe = async (
  name: string,
  cuisine: string,
): Promise<RecipeSummary> => {
  const response = await api.post<RecipeSummary>(
    '/recipes/add',
    { name, cuisine },
    { params: { delay: 3000 } },
  );
  return response.data;
};

export const loginUser = async (
  username: string,
  password: string,
): Promise<LoginResponse> => {
  const response = await api.post<LoginResponse>('/auth/login', { username, password });
  return response.data;
};

export const getApiErrorStatus = (error: unknown): number | undefined => {
  if (!axios.isAxiosError(error)) return undefined;
  return error.response?.status;
};
